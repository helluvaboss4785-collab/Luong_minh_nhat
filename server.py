import asyncio
import hashlib
import importlib.util
import io
import os
import re
import subprocess
import threading
import time
import unicodedata
import urllib.parse
from pathlib import Path

_ESPEAK_DIR = Path(r"C:\Program Files\eSpeak NG")
if _ESPEAK_DIR.is_dir():
    os.environ["PATH"] = str(_ESPEAK_DIR) + os.pathsep + os.environ.get("PATH", "")
    _espeak_dll = _ESPEAK_DIR / "libespeak-ng.dll"
    if _espeak_dll.is_file() and not os.environ.get("PHONEMIZER_ESPEAK_LIBRARY"):
        os.environ["PHONEMIZER_ESPEAK_LIBRARY"] = str(_espeak_dll)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
import httpx
import uvicorn

APP_DIR = Path(__file__).resolve().parent
HTML_FILE = APP_DIR / "Phòng Tập Vai.html"
SETUP_HTML_FILE = APP_DIR / "thiet-lap.html"
PROMPT_HTML_FILE = APP_DIR / "doi-thoai.html"
NO_CACHE_HEADERS = {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "Expires": "0",
}

ALLOWED_MODELS = {
    "pho-tiny": "mad1999/pho-whisper-tiny-ct2",
    "pho-small": "mad1999/pho-whisper-small-ct2",
    "pho-medium": "mad1999/pho-whisper-medium-ct2",
}
DEFAULT_KEY = os.environ.get("PTV_STT_KEY", "pho-small")
if DEFAULT_KEY not in ALLOWED_MODELS:
    DEFAULT_KEY = "pho-small"

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-TTS-Engine", "X-TTS-Cache", "X-VieNeu-Status", "X-Speaker-Sim", "X-Target-Hz"],
)

_lock = threading.Lock()
_model = None
_model_key = DEFAULT_KEY
_loading = False
_error = None
_tts_cache: dict[str, bytes] = {}
_TTS_CACHE_MAX = 200
_VOICES_DIR = APP_DIR / "voices_cache"
_LINES_CACHE_DIR = _VOICES_DIR / "lines"
_voice_profiles: dict[str, dict] = {}
_voice_synth_cache: dict[tuple, bytes] = {}
_VOICE_SYNTH_CACHE_MAX = 120

_vn_lock = threading.Lock()
_vn_infer_lock = threading.Lock()
_vn_ready_event = threading.Event()
_vn_tts = None
_vn_loading = False
_vn_error = None
_vn_installed = importlib.util.find_spec("vieneu") is not None
_vn_ref_cache: dict[str, dict] = {}
_vn_synth_cache: dict[tuple, bytes] = {}
_VN_SYNTH_CACHE_MAX = 120


def _wav_digest(path: Path) -> str:
    return hashlib.blake2b(path.read_bytes(), digest_size=8).hexdigest()


def _line_cache_key(safe_k: str, ref_digest: str, clean_text: str, emotion: str, use_emotion: bool) -> str:
    payload = f"{ref_digest}|{clean_text}|{emotion if use_emotion else 'std'}|{1 if use_emotion else 0}".encode("utf-8")
    h = hashlib.blake2b(payload, digest_size=10).hexdigest()
    return f"{safe_k}_{h}"


def _clear_voice_line_caches(safe_k: str):
    stale_vn = [ck for ck in _vn_synth_cache if ck[0] == safe_k]
    for ck in stale_vn:
        _vn_synth_cache.pop(ck, None)
    if _LINES_CACHE_DIR.is_dir():
        prefix = f"{safe_k}_"
        for f in _LINES_CACHE_DIR.glob(f"{prefix}*.wav"):
            try:
                f.unlink()
            except OSError:
                pass


def _load_vieneu():
    global _vn_tts, _vn_loading, _vn_error, _vn_installed
    if not _vn_installed:
        with _vn_lock:
            _vn_error = "Gói vieneu chưa được cài đặt."
            _vn_loading = False
            _vn_ready_event.set()
        return
    with _vn_lock:
        if _vn_tts is not None or _vn_loading:
            return
        _vn_loading = True
        _vn_error = None
        _vn_ready_event.clear()
    try:
        from vieneu import Vieneu
        tts_obj = Vieneu()
        with _vn_lock:
            _vn_tts = tts_obj
            _vn_loading = False
        sr = int(getattr(tts_obj, "sample_rate", 48000) or 48000)
        print(f"VIENEU_READY class={type(tts_obj).__name__} sr={sr}", flush=True)
    except Exception as e:
        with _vn_lock:
            _vn_error = str(e)
            _vn_loading = False
        print(f"VIENEU_ERROR {e}", flush=True)
    finally:
        _vn_ready_event.set()


def _ensure_vieneu_ready(wait_sec: float = 90.0):
    with _vn_lock:
        if _vn_tts is not None:
            return _vn_tts
        should_start = _vn_installed and not _vn_loading and _vn_error is None
    if should_start:
        threading.Thread(target=_load_vieneu, daemon=True).start()
    if _vn_installed:
        _vn_ready_event.wait(timeout=max(0.5, float(wait_sec)))
    with _vn_lock:
        return _vn_tts


def _select_best_reference_segment(pcm, sr: int = 24000, target_sec: float = 7.6):
    """Pick the cleanest continuous voiced speech window (<= target_sec) for VieNeu-TTS."""
    import numpy as np

    target_samples = int(sr * target_sec)
    if pcm.size <= target_samples:
        return pcm.astype(np.float32)

    win = target_samples
    step = max(sr // 2, 1)
    frame_len = max(1, int(sr * 0.04))
    best_score = -1e9
    best_start = 0

    for start in range(0, pcm.size - win + 1, step):
        seg = pcm[start:start + win]
        n_frames = seg.size // frame_len
        if n_frames < 5:
            continue
        frames = seg[:n_frames * frame_len].reshape(n_frames, frame_len)
        rms = np.sqrt(np.mean(frames * frames, axis=1))
        voiced_mask = (rms >= 0.025) & (rms <= 0.85)
        voiced_ratio = float(np.mean(voiced_mask))
        clip_ratio = float(np.mean(rms > 0.85))
        if voiced_ratio < 0.20:
            score = voiced_ratio - clip_ratio * 2.0
        else:
            v_rms = rms[voiced_mask]
            mean_v = float(np.mean(v_rms))
            cv = float(np.std(v_rms) / (mean_v + 1e-5))
            # Reward high voiced speech coverage, moderate consistent energy, no clipping
            score = voiced_ratio * 2.5 - clip_ratio * 3.0 - min(0.8, cv * 0.35) + min(0.35, mean_v)
        if score > best_score:
            best_score = score
            best_start = start

    best = pcm[best_start:best_start + win].copy().astype(np.float32)
    peak = float(np.max(np.abs(best))) if best.size else 0.0
    if peak > 0.01:
        best = best * min(4.0, 0.90 / peak)
    return best


def _save_reference_wav(safe_k: str, raw_bytes: bytes) -> tuple[Path, str]:
    import numpy as np
    from scipy.io import wavfile

    _VOICES_DIR.mkdir(parents=True, exist_ok=True)
    pcm, sr = _decode_pcm_24k(raw_bytes, max_sec=60.0)
    pcm = _select_best_reference_segment(pcm, sr=sr, target_sec=7.6)
    pcm16 = np.clip(pcm * 32767.0, -32768, 32767).astype(np.int16)
    wav_path = _VOICES_DIR / f"{safe_k}.wav"
    wavfile.write(wav_path, sr, pcm16)

    ref_text = ""
    txt_path = _VOICES_DIR / f"{safe_k}.txt"
    if _model is not None:
        try:
            segments, _ = _model.transcribe(
                str(wav_path),
                language="vi",
                beam_size=1,
                best_of=1,
                temperature=0.0,
                without_timestamps=True,
                vad_filter=False,
                condition_on_previous_text=False,
            )
            ref_text = " ".join(s.text.strip() for s in segments if s.text and s.text.strip()).strip()
            if ref_text:
                txt_path.write_text(ref_text, encoding="utf-8")
        except Exception:
            ref_text = ""
    elif txt_path.is_file():
        try:
            txt_path.unlink()
        except OSError:
            pass

    _vn_ref_cache.pop(safe_k, None)
    vn_npz = _VOICES_DIR / f"{safe_k}_vn.npz"
    if vn_npz.is_file():
        try:
            vn_npz.unlink()
        except OSError:
            pass
    _clear_voice_line_caches(safe_k)
    return wav_path, ref_text


def _enroll_vieneu_voice(safe_k: str, wav_path: Path, force: bool = False) -> dict:
    import numpy as np

    if not wav_path.is_file():
        raise FileNotFoundError(f"Chưa có file giọng mẫu: {wav_path.name}")
    digest = _wav_digest(wav_path)

    if not force:
        cached = _vn_ref_cache.get(safe_k)
        if cached and cached.get("ref_digest") == digest:
            return cached
        npz_path = _VOICES_DIR / f"{safe_k}_vn.npz"
        if npz_path.is_file():
            try:
                d = np.load(npz_path, allow_pickle=False)
                saved_digest = str(d["ref_digest"].item() if d["ref_digest"].ndim == 0 else d["ref_digest"])
                if saved_digest == digest:
                    has_codes = bool(int(d["has_codes"].item() if d["has_codes"].ndim == 0 else d["has_codes"]))
                    ref_dict = {
                        "speaker_emb": np.asarray(d["speaker_emb"], dtype=np.float32),
                        "codes": np.asarray(d["ref_codes"], dtype=np.int64) if has_codes else None,
                        "ref_digest": digest,
                    }
                    _vn_ref_cache[safe_k] = ref_dict
                    return ref_dict
            except Exception:
                pass

    with _vn_lock:
        tts_obj = _vn_tts
    if tts_obj is None:
        raise RuntimeError("VieNeu-TTS chưa sẵn sàng.")

    with _vn_infer_lock:
        speaker_emb, ref_codes = tts_obj.encode_reference(str(wav_path), denoise=True)
        if speaker_emb is None:
            raise RuntimeError("Không trích được speaker embedding từ file giọng mẫu.")
        emb_arr = np.asarray(speaker_emb, dtype=np.float32)
        codes_arr = None if ref_codes is None else np.asarray(ref_codes, dtype=np.int64)
        ref_dict = {
            "speaker_emb": emb_arr,
            "codes": codes_arr,
            "ref_digest": digest,
        }
        _VOICES_DIR.mkdir(parents=True, exist_ok=True)
        npz_path = _VOICES_DIR / f"{safe_k}_vn.npz"
        np.savez_compressed(
            npz_path,
            speaker_emb=emb_arr,
            ref_codes=codes_arr if codes_arr is not None else np.zeros((0,), dtype=np.int64),
            has_codes=np.int32(1 if codes_arr is not None else 0),
            ref_digest=np.array(digest),
        )
        _vn_ref_cache[safe_k] = ref_dict
        return ref_dict


def _prepare_vieneu_text(raw_text: str, use_emotion: bool) -> tuple[str, str]:
    """Strip stage directions (...) so they are never read aloud, returning (clean_text, cues_str)."""
    raw = str(raw_text or "").strip()
    cues = " ".join(m.strip() for m in re.findall(r"\(([^)]*)\)", raw) if m.strip())
    clean = re.sub(r"\([^)]*\)", " ", raw)
    clean = clean.replace("…", "... ")
    clean = re.sub(r"\.{3,}", "... ", clean)
    clean = re.sub(r"[—–]+", ", ", clean)
    clean = re.sub(r"\s+([,.!?])", r"\1", clean)
    clean = re.sub(r"\s{2,}", " ", clean).strip()
    return clean, cues


def _emotion_decode_params(emotion: str, cues: str, use_emotion: bool) -> tuple[float, float, float, float]:
    """Return (temperature, silence_p, top_p, vol_scale) calibrated by character emotion & stage cues."""
    if not use_emotion:
        return 0.76, 0.15, 0.94, 0.98
    low = f"{emotion or ''} {cues or ''}".lower()
    if re.search(r"hốt hoảng|sợ hãi|kinh hãi|rối loạn|căng thẳng tột độ|thở hổn hển|rú lên|líu lưỡi", low):
        return 0.86, 0.09, 0.95, 1.00
    if re.search(r"cấp bách|nôn nóng|khẩn thiết|giận vì thương|trách móc|lật đật|gấp gáp|bồn chồn|dò hỏi|bất an", low):
        return 0.83, 0.11, 0.94, 1.00
    if re.search(r"trầm uất|ân hận|căm phẫn|uất ức|nóng ruột", low):
        return 0.80, 0.15, 0.94, 0.98
    if re.search(r"bề trên|uy nghiêm|chất vấn", low):
        return 0.70, 0.14, 0.92, 0.99
    if re.search(r"lo âu, tỉnh táo|hạ giọng|dè dặt, lo lắng", low):
        return 0.74, 0.17, 0.93, 0.86
    if re.search(r"xót xa|bất bình|van lơn|tha thiết|đau đáu", low):
        return 0.80, 0.16, 0.94, 0.96
    if re.search(r"cố trấn tĩnh|quả quyết|cương quyết|khí phách|dứt khoát|xẵng|gắt|giận|quát", low):
        return 0.70, 0.15, 0.92, 0.98
    if re.search(r"đau đớn|tuyệt vọng|thất vọng|bất lực|nghẹn ngào|thở dài|trầm tĩnh|kính trọng|trầm lắng|kìm nén|lạnh lùng|buồn rầu", low):
        return 0.68, 0.25, 0.92, 0.86
    return 0.76, 0.15, 0.94, 0.98


def _cosine_sim(a, b) -> float:
    import numpy as np

    va = np.asarray(a, dtype=np.float32).reshape(-1)
    vb = np.asarray(b, dtype=np.float32).reshape(-1)
    na = float(np.linalg.norm(va))
    nb = float(np.linalg.norm(vb))
    if na < 1e-8 or nb < 1e-8 or va.size != vb.size:
        return 0.0
    return float(np.dot(va, vb) / (na * nb))


def _verify_audio_quality(arr, sr: int, text: str, tts_obj, ref_emb) -> tuple[bool, float, str]:
    import numpy as np

    if arr.size < int(sr * 0.35):
        return False, 0.0, "too_short"
    if not np.all(np.isfinite(arr)):
        return False, 0.0, "non_finite"
    rms = float(np.sqrt(np.mean(arr * arr)))
    if rms < 0.008:
        return False, 0.0, "too_quiet"
    dur = float(arr.size) / float(sr)
    max_dur = max(4.5, len(text) * 0.28 + 3.2)
    if dur > max_dur:
        return False, 0.0, "too_long"

    sim = 1.0
    if ref_emb is not None and hasattr(tts_obj, "engine") and hasattr(tts_obj.engine, "extract_speaker_emb"):
        out_emb = tts_obj.engine.extract_speaker_emb(arr, sr=sr)
        sim = _cosine_sim(ref_emb, out_emb)
        min_sim = 0.50 if dur >= 1.2 else 0.36
        if sim < min_sim:
            return False, sim, f"low_sim({sim:.3f})"
    return True, sim, "ok"


def _vieneu_synthesize_wav(
    safe_k: str,
    wav_path: Path,
    raw_text: str,
    emotion: str,
    use_emotion: bool,
    rate: float = 1.0,
) -> tuple[bytes, float, str]:
    import numpy as np
    from scipy.io import wavfile

    with _vn_lock:
        tts_obj = _vn_tts
    if tts_obj is None:
        raise RuntimeError("VieNeu-TTS chưa sẵn sàng.")

    clean_text, cues = _prepare_vieneu_text(raw_text, use_emotion)
    if not clean_text:
        raise ValueError("Lời thoại sau khi bỏ chỉ dẫn sân khấu bị trống.")

    ref_dict = _enroll_vieneu_voice(safe_k, wav_path, force=False)
    ref_emb = ref_dict.get("speaker_emb")
    ref_digest = ref_dict.get("ref_digest") or _wav_digest(wav_path)
    sr = int(getattr(tts_obj, "sample_rate", 48000) or 48000)

    ck = _line_cache_key(safe_k, ref_digest, clean_text, emotion, use_emotion)
    ram_key = (safe_k, ck)
    cached_ram = _vn_synth_cache.get(ram_key)
    if cached_ram:
        return cached_ram[0], cached_ram[1], "hit"

    _LINES_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    disk_path = _LINES_CACHE_DIR / f"{ck}.wav"
    if disk_path.is_file() and disk_path.stat().st_size > 1000:
        wav_bytes = disk_path.read_bytes()
        sim = 0.0
        try:
            dsr, darr = wavfile.read(io.BytesIO(wav_bytes))
            af = darr.astype(np.float32) / 32768.0
            if ref_emb is not None and hasattr(tts_obj, "engine") and hasattr(tts_obj.engine, "extract_speaker_emb"):
                sim = _cosine_sim(ref_emb, tts_obj.engine.extract_speaker_emb(af, sr=dsr))
        except Exception:
            sim = 0.0
        if len(_vn_synth_cache) >= _VN_SYNTH_CACHE_MAX:
            _vn_synth_cache.pop(next(iter(_vn_synth_cache)))
        _vn_synth_cache[ram_key] = (wav_bytes, sim)
        return wav_bytes, sim, "disk-hit"

    base_temp, silence_p, top_p, vol_scale = _emotion_decode_params(emotion, cues, use_emotion)
    best_arr = None
    best_sim = -1.0
    best_reason = "no_audio"
    best_healthy = False

    with _vn_infer_lock:
        for attempt in range(3):
            if attempt == 0:
                temp, top_k, rep_pen = base_temp, 25, 1.20
            else:
                temp = max(0.54, base_temp - 0.12 * attempt)
                top_k = 18
                rep_pen = 1.24
            audio = tts_obj.infer(
                text=clean_text,
                voice=ref_dict,
                temperature=temp,
                top_k=top_k,
                top_p=top_p,
                silence_p=silence_p,
                repetition_penalty=rep_pen,
                denoise=False,
            )
            arr = np.asarray(audio, dtype=np.float32).reshape(-1)
            healthy, sim, reason = _verify_audio_quality(arr, sr, clean_text, tts_obj, ref_emb)
            # Track best healthy take (or best overall if none met threshold yet)
            if (healthy and not best_healthy) or (healthy == best_healthy and sim > best_sim):
                best_arr = arr
                best_sim = sim
                best_reason = reason
                best_healthy = healthy
            if healthy:
                break
            print(f"VIENEU_RETRY key={safe_k} attempt={attempt + 1} reason={reason} sim={sim:.3f}", flush=True)

    if best_arr is None or best_arr.size < 256:
        raise RuntimeError(f"VieNeu-TTS không tạo được âm thanh hợp lệ ({best_reason}).")

    peak = float(np.max(np.abs(best_arr)))
    if peak > 0.92:
        best_arr = best_arr * (0.92 / peak)
    elif 1e-4 < peak < 0.35:
        best_arr = best_arr * min(3.0, 0.78 / peak)
    if vol_scale != 1.0:
        best_arr = best_arr * float(vol_scale)
    pcm16 = np.clip(best_arr * 32767.0, -32768, 32767).astype(np.int16)
    buf = io.BytesIO()
    wavfile.write(buf, sr, pcm16)
    wav_bytes = buf.getvalue()

    if best_healthy:
        try:
            disk_path.write_bytes(wav_bytes)
        except OSError:
            pass
    if len(_vn_synth_cache) >= _VN_SYNTH_CACHE_MAX:
        _vn_synth_cache.pop(next(iter(_vn_synth_cache)))
    _vn_synth_cache[ram_key] = (wav_bytes, best_sim)
    return wav_bytes, best_sim, "miss"


def _safe_key(k: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]", "_", (k or "default").strip())
    return s[:80] or "default"


def _decode_pcm_24k(raw_bytes: bytes, max_sec: float = 60.0):
    """Decode any audio format (mp3/wav/m4a/ogg/webm/aac/flac) to mono float32 PCM @ 24kHz."""
    import av
    import numpy as np

    target_sr = 24000
    container = av.open(io.BytesIO(raw_bytes))
    audio_streams = [s for s in container.streams if s.type == "audio"]
    if not audio_streams:
        container.close()
        raise ValueError("File không có luồng âm thanh.")
    resampler = av.AudioResampler(format="s16", layout="mono", rate=target_sr)
    chunks = []
    for frame in container.decode(audio_streams[0]):
        for rf in resampler.resample(frame):
            chunks.append(rf.to_ndarray().reshape(-1))
    for rf in resampler.resample(None):
        chunks.append(rf.to_ndarray().reshape(-1))
    container.close()
    if not chunks:
        raise ValueError("Không giải mã được dữ liệu âm thanh.")
    pcm = np.concatenate(chunks).astype(np.float32) / 32768.0
    if pcm.size < 256:
        raise ValueError("Đoạn âm thanh quá ngắn.")

    # Trim leading/trailing silence
    peak = float(np.max(np.abs(pcm)))
    if peak > 0:
        thr = max(0.008, peak * 0.03)
        active = np.where(np.abs(pcm) > thr)[0]
        if active.size > 0:
            pad = int(target_sr * 0.12)
            pcm = pcm[max(0, int(active[0]) - pad):min(pcm.size, int(active[-1]) + pad)]
    max_samples = int(target_sr * max_sec)
    if pcm.size > max_samples:
        pcm = pcm[:max_samples]
    peak2 = float(np.max(np.abs(pcm))) if pcm.size else 0.0
    if peak2 > 0.01:
        pcm = pcm * min(4.0, 0.90 / peak2)
    return pcm.astype(np.float32), target_sr


def _cepstral_log_envelope(y, sr: int, n_fft: int = 1024, hop: int = 256, order: int = 24):
    import numpy as np
    from scipy.signal import stft

    if y.size < n_fft:
        return np.zeros(n_fft // 2 + 1, dtype=np.float32)
    _, _, Z = stft(y, fs=sr, nperseg=n_fft, noverlap=n_fft - hop, window="hann")
    mag = np.abs(Z)
    frame_rms = np.sqrt(np.mean(mag ** 2, axis=0))
    thr = max(1e-4, float(np.percentile(frame_rms, 45)) if frame_rms.size else 1e-4)
    voiced = mag[:, frame_rms >= thr]
    if voiced.shape[1] == 0:
        voiced = mag
    log_mag = np.log(np.mean(voiced, axis=1) + 1e-5)
    # Smooth cepstral lifter (keep low quefrencies representing vocal tract formants F1-F4)
    cep = np.fft.irfft(log_mag, n=n_fft)
    lifter = np.zeros(n_fft, dtype=np.float32)
    lifter[0] = 1.0
    k = max(4, min(order, n_fft // 2 - 1))
    lifter[1:k] = 1.0
    lifter[-k + 1:] = 1.0
    smooth = np.real(np.fft.rfft(cep * lifter, n=n_fft))[:n_fft // 2 + 1]
    return smooth.astype(np.float32)


def _estimate_f0_and_profile(pcm, sr: int = 24000) -> dict:
    import numpy as np

    win = 2048
    step = 1024
    min_lag = max(1, int(sr / 340))
    max_lag = min(win - 1, int(sr / 75))
    pitches = []
    max_off = max(0, min(pcm.size - win, sr * 15))
    for off in range(0, max_off, step):
        seg = pcm[off:off + win]
        if float(np.sqrt(np.mean(seg * seg))) < 0.015:
            continue
        seg0 = seg - float(np.mean(seg))
        ac = np.correlate(seg0, seg0, mode="full")[win - 1:]
        if ac[0] <= 1e-8:
            continue
        ac = ac / ac[0]
        region = ac[min_lag:max_lag + 1]
        if region.size == 0:
            continue
        rel = int(np.argmax(region))
        corr = float(region[rel])
        if corr > 0.50:
            lag = min_lag + rel
            pitches.append(sr / lag)
        if len(pitches) >= 60:
            break

    # Active speaking ratio for learned speaking pace
    env_step = max(1, int(sr * 0.05))
    active = 0
    total = 0
    for off in range(0, min(pcm.size, sr * 20) - env_step + 1, env_step):
        seg = pcm[off:off + env_step]
        total += 1
        if float(np.sqrt(np.mean(seg * seg))) > 0.015:
            active += 1
    active_ratio = (active / total) if total else 0.6
    pace_rate = float(np.clip(0.88 + active_ratio * 0.34, 0.86, 1.16))

    if pitches:
        hz = float(np.median(pitches))
        f0_std = float(np.std(pitches))
    else:
        hz = 195.0
        f0_std = 20.0
    sex = "f" if hz >= 165.0 else "m"
    ref_env = _cepstral_log_envelope(pcm, sr)
    dur = float(pcm.size) / float(sr)
    pace_label = "nhịp nhanh" if pace_rate >= 1.07 else ("nhịp chậm rãi" if pace_rate <= 0.94 else "nhịp vừa phải")
    expr_label = ", ngữ điệu giàu biến hóa" if f0_std >= 35.0 else ""
    profile_text = f"{'Giọng nữ' if sex == 'f' else 'Giọng nam'} ~{round(hz)} Hz • {pace_label}{expr_label} (mô hình cục bộ)"
    return {
        "hz": round(hz, 1),
        "f0_std": round(f0_std, 1),
        "sex": sex,
        "pace_rate": round(pace_rate, 3),
        "dur": round(dur, 2),
        "ref_env": ref_env,
        "profile_text": profile_text,
    }


def _phase_vocoder_stretch(y, stretch: float, n_fft: int = 1024, hop: int = 256):
    import numpy as np
    from scipy.signal import stft, istft

    if y.size < n_fft or abs(stretch - 1.0) < 0.02:
        return y
    rate = 1.0 / stretch  # >1 speeds up, <1 slows down
    _, _, Z = stft(y, nperseg=n_fft, noverlap=n_fft - hop, window="hann")
    n_bins, n_frames = Z.shape
    if n_frames < 2:
        return y
    time_steps = np.arange(0, n_frames - 1, rate, dtype=np.float32)
    if time_steps.size < 2:
        return y
    omega = 2.0 * np.pi * hop * np.arange(n_bins, dtype=np.float32) / float(n_fft)
    phase_acc = np.angle(Z[:, 0]).astype(np.float64)
    out = np.empty((n_bins, time_steps.size), dtype=np.complex64)
    for k, t in enumerate(time_steps):
        i0 = int(t)
        frac = float(t - i0)
        z0 = Z[:, i0]
        z1 = Z[:, min(i0 + 1, n_frames - 1)]
        mag = (1.0 - frac) * np.abs(z0) + frac * np.abs(z1)
        out[:, k] = mag * np.exp(1j * phase_acc)
        dp = np.angle(z1) - np.angle(z0) - omega
        dp = dp - 2.0 * np.pi * np.round(dp / (2.0 * np.pi))
        phase_acc = phase_acc + omega + dp
    _, y_out = istft(out, nperseg=n_fft, noverlap=n_fft - hop, window="hann")
    y_out = np.nan_to_num(y_out.astype(np.float32), nan=0.0, posinf=0.0, neginf=0.0)
    return y_out


def _pitch_and_speed_transform(y, sr: int, pitch_ratio: float, speed_ratio: float):
    import numpy as np

    pr = float(np.clip(pitch_ratio, 0.55, 1.48))
    sp = float(np.clip(speed_ratio, 0.72, 1.45))
    if y.size < 1024 or (abs(pr - 1.0) < 0.025 and abs(sp - 1.0) < 0.025):
        return y
    # Time-stretch so after resampling by 1/pr the total duration matches 1/sp
    stretch = float(np.clip(pr / sp, 0.45, 2.25))
    ys = _phase_vocoder_stretch(y, stretch)
    if ys.size < 64:
        return y
    new_len = max(64, int(round(ys.size / pr)))
    if new_len == ys.size:
        return ys
    x_old = np.linspace(0.0, 1.0, ys.size, dtype=np.float32)
    x_new = np.linspace(0.0, 1.0, new_len, dtype=np.float32)
    return np.interp(x_new, x_old, ys).astype(np.float32)


def _transfer_timbre_envelope(y, sr: int, ref_env, strength: float = 0.62, n_fft: int = 1024, hop: int = 256):
    import numpy as np
    from scipy.signal import stft, istft

    if y.size < n_fft or ref_env is None or len(ref_env) != n_fft // 2 + 1:
        return y
    src_env = _cepstral_log_envelope(y, sr, n_fft=n_fft, hop=hop)
    freqs = np.linspace(0.0, sr / 2.0, n_fft // 2 + 1, dtype=np.float32)
    # Taper transfer smoothly so sub-bass rumble & high-frequency hiss stay clean
    taper = np.ones_like(freqs)
    low_m = freqs < 120.0
    taper[low_m] = np.clip((freqs[low_m] - 60.0) / 60.0, 0.0, 1.0)
    high_m = freqs > 5200.0
    taper[high_m] = np.clip((6800.0 - freqs[high_m]) / 1600.0, 0.0, 1.0)
    delta = np.clip((ref_env - src_env) * strength, -0.85, 0.85) * taper
    gain_curve = np.exp(delta).astype(np.float32)[:, None]
    _, _, Z = stft(y, fs=sr, nperseg=n_fft, noverlap=n_fft - hop, window="hann")
    _, y_out = istft(Z * gain_curve, fs=sr, nperseg=n_fft, noverlap=n_fft - hop, window="hann")
    y_out = np.nan_to_num(y_out[:y.size].astype(np.float32), nan=0.0, posinf=0.0, neginf=0.0)
    peak = float(np.max(np.abs(y_out))) if y_out.size else 0.0
    if peak > 1e-4:
        y_out = y_out * (0.88 / peak)
    return y_out


def _save_voice_profile(safe_k: str, prof: dict):
    import numpy as np

    _VOICES_DIR.mkdir(parents=True, exist_ok=True)
    path = _VOICES_DIR / f"{safe_k}.npz"
    np.savez_compressed(
        path,
        hz=np.float32(prof["hz"]),
        f0_std=np.float32(prof["f0_std"]),
        sex=np.array(prof["sex"]),
        pace_rate=np.float32(prof["pace_rate"]),
        dur=np.float32(prof["dur"]),
        ref_env=prof["ref_env"].astype(np.float32),
        profile_text=np.array(prof["profile_text"]),
    )
    _voice_profiles[safe_k] = prof
    stale = [ck for ck in _voice_synth_cache if ck[0] == safe_k]
    for ck in stale:
        _voice_synth_cache.pop(ck, None)


def _load_voice_profile(safe_k: str):
    import numpy as np

    if safe_k in _voice_profiles:
        return _voice_profiles[safe_k]
    path = _VOICES_DIR / f"{safe_k}.npz"
    if not path.is_file():
        return None
    try:
        d = np.load(path, allow_pickle=False)
        prof = {
            "hz": float(d["hz"]),
            "f0_std": float(d["f0_std"]),
            "sex": str(d["sex"].item() if d["sex"].ndim == 0 else d["sex"]),
            "pace_rate": float(d["pace_rate"]),
            "dur": float(d["dur"]),
            "ref_env": d["ref_env"].astype(np.float32),
            "profile_text": str(d["profile_text"].item() if d["profile_text"].ndim == 0 else d["profile_text"]),
        }
        _voice_profiles[safe_k] = prof
        return prof
    except Exception:
        return None


def _split_vi_clauses(text: str, max_len: int = 140) -> list[str]:
    clean = re.sub(r"\s+", " ", (text or "")).strip()
    if not clean:
        return []
    sents = re.findall(r"[^.!?…\n]+[.!?…]*", clean) or [clean]
    out = []
    for s in sents:
        t = s.strip()
        while len(t) > max_len:
            cut = t.rfind(",", 0, max_len)
            if cut < 35:
                cut = t.rfind(" ", 0, max_len)
            if cut < 20:
                cut = max_len
            out.append(t[:cut + 1].strip())
            t = t[cut + 1:].strip()
        if t:
            out.append(t)
    return out


async def _fetch_vi_tts_mp3(client: httpx.AsyncClient, chunk: str) -> bytes:
    cached = _tts_cache.get(chunk)
    if cached:
        return cached
    url = "https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=" + urllib.parse.quote(chunk)
    r = await client.get(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"})
    if r.status_code != 200 or not r.content:
        raise RuntimeError(f"Không tải được giọng nền tiếng Việt (HTTP {r.status_code}).")
    if len(_tts_cache) >= _TTS_CACHE_MAX:
        _tts_cache.pop(next(iter(_tts_cache)))
    _tts_cache[chunk] = r.content
    return r.content


@app.post("/api/voice/learn")
async def voice_learn(request: Request):
    key = _safe_key(request.headers.get("x-voice-key", "default"))
    enroll_now = (
        request.headers.get("x-enroll-now", "").strip() in ("1", "true", "yes")
        or request.query_params.get("enroll", "").strip() in ("1", "true", "yes")
    )
    raw = await request.body()
    if not raw or len(raw) < 400:
        return JSONResponse({"ok": False, "error": "File âm thanh/video trống hoặc quá ngắn."}, status_code=400)
    try:
        pcm, sr = await asyncio.to_thread(_decode_pcm_24k, raw, 60.0)
        prof = _estimate_f0_and_profile(pcm, sr)
        _save_voice_profile(key, prof)
        wav_path, ref_text = await asyncio.to_thread(_save_reference_wav, key, raw)

        vieneu_enrolled = False
        enroll_error = ""
        if _vn_tts is not None or enroll_now:
            tts_obj = await asyncio.to_thread(_ensure_vieneu_ready, 90.0) if _vn_tts is None else _vn_tts
            if tts_obj is not None:
                try:
                    await asyncio.to_thread(_enroll_vieneu_voice, key, wav_path, True)
                    vieneu_enrolled = True
                except Exception as ee:
                    enroll_error = str(ee)
            else:
                enroll_error = _vn_error or "VieNeu-TTS chưa sẵn sàng."

        return {
            "ok": True,
            "voice_key": key,
            "hz": prof["hz"],
            "f0_std": prof["f0_std"],
            "sex": prof["sex"],
            "pace_rate": prof["pace_rate"],
            "dur": prof["dur"],
            "profile_text": prof["profile_text"],
            "ref_text": ref_text,
            "vieneu_ready": _vn_tts is not None,
            "vieneu_enrolled": vieneu_enrolled,
            "enroll_error": enroll_error,
        }
    except Exception as e:
        return JSONResponse({"ok": False, "error": f"Không học được chất giọng từ file: {e}"}, status_code=400)


@app.post("/api/voice/speak")
async def voice_speak(request: Request):
    import base64
    import numpy as np
    from scipy.io import wavfile

    try:
        body = await request.json()
    except Exception:
        body = {}
    key = _safe_key(str(body.get("voice_key") or "default"))
    text = str(body.get("text") or "").strip()
    raw_text = str(body.get("raw_text") or text).strip()
    if not text and not raw_text:
        return JSONResponse({"ok": False, "error": "Lời thoại trống."}, status_code=400)
    rate = float(body.get("rate") or 1.0)
    pitch = float(body.get("pitch") or 1.0)
    emotion = str(body.get("emotion") or "")
    use_emotion = bool(body.get("use_emotion", True))
    strict_vieneu = bool(body.get("strict_vieneu", True))

    prof = _load_voice_profile(key)
    ref_b64 = body.get("ref_audio_b64")
    ref_wav_path = _VOICES_DIR / f"{key}.wav"
    if (prof is None or not ref_wav_path.is_file()) and ref_b64:
        try:
            raw_ref = base64.b64decode(ref_b64)
            if prof is None:
                pcm_ref, sr_ref = await asyncio.to_thread(_decode_pcm_24k, raw_ref, 60.0)
                prof = _estimate_f0_and_profile(pcm_ref, sr_ref)
                _save_voice_profile(key, prof)
            if not ref_wav_path.is_file():
                ref_wav_path, _ = await asyncio.to_thread(_save_reference_wav, key, raw_ref)
        except Exception as e:
            return JSONResponse({"ok": False, "error": f"Không phân tích được file giọng mẫu: {e}"}, status_code=400)

    # Chế độ strict VieNeu-TTS: TUYỆT ĐỐI KHÔNG rơi về Google Translate hay giọng AI lạ!
    if strict_vieneu:
        if not ref_wav_path.is_file():
            return JSONResponse(
                {"ok": False, "error": f"Chưa có file giọng mẫu cho vai '{key}' trên máy chủ.", "strict_vieneu": True},
                status_code=404,
            )
        tts_obj = _vn_tts if _vn_tts is not None else await asyncio.to_thread(_ensure_vieneu_ready, 90.0)
        if tts_obj is None:
            return JSONResponse(
                {
                    "ok": False,
                    "error": _vn_error or "VieNeu-TTS chưa sẵn sàng trên máy chủ (đã chặn giọng AI lạ).",
                    "strict_vieneu": True,
                },
                status_code=503,
            )
        try:
            wav_bytes, sim, cache_state = await asyncio.to_thread(
                _vieneu_synthesize_wav, key, ref_wav_path, raw_text, emotion, use_emotion, rate
            )
            return Response(
                wav_bytes,
                media_type="audio/wav",
                headers={
                    "X-TTS-Engine": "vieneu",
                    "X-TTS-Cache": cache_state,
                    "X-VieNeu-Status": "ready",
                    "X-Speaker-Sim": f"{sim:.3f}",
                },
            )
        except Exception as e:
            return JSONResponse(
                {"ok": False, "error": f"Lỗi nhân bản VieNeu-TTS: {e}", "strict_vieneu": True},
                status_code=500,
            )

    # Chỉ chạy đường DSP cũ nếu client truyền rõ strict_vieneu=False
    vn_status = "ready" if _vn_tts is not None else ("loading" if _vn_loading else ("error" if _vn_error else "disabled"))
    if prof is None:
        return JSONResponse({"ok": False, "error": "Chưa có mô hình giọng mẫu trên máy chủ."}, status_code=404)

    cache_key = (key, text, round(rate, 2), round(pitch, 2), emotion, use_emotion)
    cached_wav = _voice_synth_cache.get(cache_key)
    if cached_wav:
        return Response(cached_wav, media_type="audio/wav", headers={"X-TTS-Engine": "local-voice-transfer", "X-TTS-Cache": "hit", "X-VieNeu-Status": vn_status})

    clauses = _split_vi_clauses(text, max_len=140)
    if not clauses:
        return JSONResponse({"ok": False, "error": "Lời thoại trống."}, status_code=400)

    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
            mp3_list = []
            for cl in clauses:
                mp3_list.append(await _fetch_vi_tts_mp3(client, cl))
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=502)

    try:
        sr = 24000
        out_parts = []
        src_hz_est = None
        target_hz = float(prof.get("hz") or 195.0)
        base_pace = float(prof.get("pace_rate") or 1.0)
        ref_env = prof.get("ref_env")

        for idx, (cl, mp3_bytes) in enumerate(zip(clauses, mp3_list)):
            pcm_c, sr = _decode_pcm_24k(mp3_bytes, max_sec=20.0)
            if src_hz_est is None:
                src_prof = _estimate_f0_and_profile(pcm_c, sr)
                src_hz_est = float(src_prof.get("hz") or 215.0)
                if src_hz_est < 110.0 or src_hz_est > 320.0:
                    src_hz_est = 215.0

            c_pitch = (target_hz / src_hz_est) * pitch
            c_speed = base_pace * rate
            if use_emotion:
                tr = cl.strip()
                if tr.endswith("?"):
                    c_pitch *= 1.05
                elif tr.endswith("!"):
                    c_pitch *= 1.04
                    c_speed *= 1.04
                elif tr.endswith("...") or tr.endswith("…"):
                    c_pitch *= 0.95
                    c_speed *= 0.94

            shifted = _pitch_and_speed_transform(pcm_c, sr, c_pitch, c_speed)
            colored = _transfer_timbre_envelope(shifted, sr, ref_env, strength=0.62)
            out_parts.append(colored)

            if idx < len(clauses) - 1:
                tr = cl.strip()
                gap_ms = 300 if (tr.endswith("...") or tr.endswith("…")) else (180 if tr.endswith("!") else (160 if tr.endswith("?") else 135))
                if not use_emotion:
                    gap_ms = 110
                out_parts.append(np.zeros(int(sr * gap_ms / 1000.0), dtype=np.float32))

        merged = np.concatenate(out_parts) if out_parts else np.zeros(1, dtype=np.float32)
        peak = float(np.max(np.abs(merged))) if merged.size else 0.0
        if peak > 1e-4:
            merged = merged * (0.90 / peak)
        pcm16 = np.clip(merged * 32767.0, -32768, 32767).astype(np.int16)
        buf = io.BytesIO()
        wavfile.write(buf, sr, pcm16)
        wav_bytes = buf.getvalue()

        if len(_voice_synth_cache) >= _VOICE_SYNTH_CACHE_MAX:
            _voice_synth_cache.pop(next(iter(_voice_synth_cache)))
        _voice_synth_cache[cache_key] = wav_bytes
        return Response(
            wav_bytes,
            media_type="audio/wav",
            headers={
                "X-TTS-Engine": "local-voice-transfer",
                "X-Target-Hz": str(round(target_hz)),
                "X-TTS-Cache": "miss",
                "X-VieNeu-Status": vn_status,
            },
        )
    except Exception as e:
        return JSONResponse({"ok": False, "error": f"Lỗi tổng hợp giọng cục bộ: {e}"}, status_code=500)


def _parse_el_error(resp: httpx.Response) -> tuple[str, str]:
    try:
        j = resp.json()
        d = j.get("detail")
        if isinstance(d, dict):
            return str(d.get("status") or ""), str(d.get("message") or j)
        if isinstance(d, str):
            return "", d
    except Exception:
        pass
    return "", (resp.text or f"HTTP {resp.status_code}")[:300]


def _normalize_audio_for_clone(raw_bytes: bytes, max_sec: float = 45.0) -> bytes:
    """Decode any uploaded audio format to clean 24kHz mono 16-bit PCM WAV for ElevenLabs cloning."""
    if not raw_bytes:
        return raw_bytes
    try:
        import av
        import numpy as np
        from scipy.io import wavfile

        target_sr = 24000
        container = av.open(io.BytesIO(raw_bytes))
        audio_streams = [s for s in container.streams if s.type == "audio"]
        if not audio_streams:
            return raw_bytes
        resampler = av.AudioResampler(format="s16", layout="mono", rate=target_sr)
        chunks = []
        for frame in container.decode(audio_streams[0]):
            for rf in resampler.resample(frame):
                arr = rf.to_ndarray()
                chunks.append(arr.reshape(-1))
        for rf in resampler.resample(None):
            chunks.append(rf.to_ndarray().reshape(-1))
        container.close()
        if not chunks:
            return raw_bytes
        pcm = np.concatenate(chunks).astype(np.int16)
        if pcm.size < target_sr // 4:
            return raw_bytes

        # Trim leading/trailing silence
        abs_pcm = np.abs(pcm.astype(np.float32))
        peak = float(np.max(abs_pcm)) if abs_pcm.size else 0.0
        if peak > 0:
            thr = max(120.0, peak * 0.03)
            active = np.where(abs_pcm > thr)[0]
            if active.size > 0:
                pad = int(target_sr * 0.15)
                start = max(0, int(active[0]) - pad)
                end = min(pcm.size, int(active[-1]) + pad)
                pcm = pcm[start:end]

        # Cap max length
        max_samples = int(target_sr * max_sec)
        if pcm.size > max_samples:
            pcm = pcm[:max_samples]

        # Gentle normalization to ~0.92 peak
        peak2 = float(np.max(np.abs(pcm.astype(np.float32)))) if pcm.size else 0.0
        if peak2 > 200.0:
            gain = min(4.0, (32767.0 * 0.90) / peak2)
            pcm = np.clip(pcm.astype(np.float32) * gain, -32768, 32767).astype(np.int16)

        buf = io.BytesIO()
        wavfile.write(buf, target_sr, pcm)
        return buf.getvalue()
    except Exception:
        return raw_bytes


@app.get("/api/el/status")
async def el_status(request: Request):
    key = (request.headers.get("xi-api-key") or "").strip()
    if not key:
        return JSONResponse({"ok": False, "status": "missing_key", "message": "Chưa có ElevenLabs API Key."}, status_code=400)
    headers = {"xi-api-key": key}
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            r_sub = await client.get("https://api.elevenlabs.io/v1/user/subscription", headers=headers)
            r_v = await client.get("https://api.elevenlabs.io/v1/voices", headers=headers)

            sub = r_sub.json() if r_sub.status_code == 200 else None
            sub_st, sub_msg = _parse_el_error(r_sub) if r_sub.status_code != 200 else ("", "")

            voices = []
            if r_v.status_code == 200:
                for v in (r_v.json().get("voices") or []):
                    voices.append({
                        "voice_id": v.get("voice_id", ""),
                        "name": v.get("name", ""),
                        "category": v.get("category", ""),
                    })
                if sub is None:
                    # Key bị giới hạn quyền (không bật user_read), nhưng vẫn đọc được danh sách giọng!
                    if sub_st == "invalid_api_key":
                        return JSONResponse({"ok": False, "status": sub_st, "message": sub_msg}, status_code=r_sub.status_code)
                    return {
                        "ok": True,
                        "tier": "restricted_key",
                        "character_count": 0,
                        "character_limit": 0,
                        "can_use_instant_voice_cloning": True,
                        "voice_slots_used": 0,
                        "voice_limit": 0,
                        "voices": voices,
                        "note": "Key không có quyền đọc gói cước (user_read), nhưng vẫn đọc được danh sách giọng.",
                    }
            elif sub is None:
                v_st, v_msg = _parse_el_error(r_v)
                return JSONResponse(
                    {"ok": False, "status": sub_st or v_st, "message": sub_msg or v_msg},
                    status_code=r_sub.status_code or r_v.status_code,
                )

        return {
            "ok": True,
            "tier": sub.get("tier", ""),
            "character_count": sub.get("character_count", 0),
            "character_limit": sub.get("character_limit", 0),
            "can_use_instant_voice_cloning": bool(sub.get("can_use_instant_voice_cloning", False)),
            "voice_slots_used": sub.get("voice_slots_used", 0),
            "voice_limit": sub.get("voice_limit", 0),
            "voices": voices,
        }
    except Exception as e:
        return JSONResponse({"ok": False, "status": "network", "message": f"Lỗi kết nối ElevenLabs: {e}"}, status_code=502)


@app.post("/api/el/voices/add")
async def el_voices_add(request: Request):
    key = (request.headers.get("xi-api-key") or "").strip()
    if not key:
        return JSONResponse({"detail": {"status": "missing_key", "message": "Chưa có ElevenLabs API Key."}}, status_code=400)
    raw_name = urllib.parse.unquote(request.headers.get("x-voice-name", "PTV_AI"))[:60].strip() or "PTV_AI"
    raw_audio = await request.body()
    if not raw_audio or len(raw_audio) < 400:
        return JSONResponse({"detail": {"status": "invalid_audio", "message": "File âm thanh trống hoặc quá ngắn."}}, status_code=400)
    wav_bytes = _normalize_audio_for_clone(raw_audio)
    upload_name = "sample.wav" if wav_bytes[:4] == b"RIFF" else (urllib.parse.unquote(request.headers.get("x-voice-filename", "sample.mp3")) or "sample.mp3")
    mime = "audio/wav" if upload_name.lower().endswith(".wav") else "audio/mpeg"
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            r = await client.post(
                "https://api.elevenlabs.io/v1/voices/add",
                headers={"xi-api-key": key},
                data={"name": raw_name, "remove_background_noise": "true"},
                files={"files": (upload_name, wav_bytes, mime)},
            )
        if r.status_code != 200:
            st, msg = _parse_el_error(r)
            return JSONResponse({"detail": {"status": st, "message": msg}}, status_code=r.status_code)
        return r.json()
    except Exception as e:
        return JSONResponse({"detail": {"status": "network", "message": f"Lỗi tải file giọng lên ElevenLabs: {e}"}}, status_code=502)


@app.post("/api/el/tts/{voice_id}")
async def el_tts(voice_id: str, request: Request):
    key = (request.headers.get("xi-api-key") or "").strip()
    if not key:
        return JSONResponse({"detail": {"status": "missing_key", "message": "Chưa có ElevenLabs API Key."}}, status_code=400)
    try:
        body = await request.json()
    except Exception:
        body = {}
    text = str(body.get("text") or "").strip()
    if not text:
        return JSONResponse({"detail": {"status": "empty_text", "message": "Lời thoại trống."}}, status_code=400)
    payload = {
        "text": text,
        "model_id": body.get("model_id") or "eleven_multilingual_v2",
        "voice_settings": body.get("voice_settings") or {
            "stability": 0.45,
            "similarity_boost": 0.88,
            "style": 0.55,
            "use_speaker_boost": True,
        },
    }
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            r = await client.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{urllib.parse.quote(voice_id, safe='')}",
                headers={
                    "xi-api-key": key,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg",
                },
                json=payload,
            )
        if r.status_code != 200 or not r.content:
            st, msg = _parse_el_error(r)
            return JSONResponse({"detail": {"status": st, "message": msg}}, status_code=r.status_code or 502)
        return Response(r.content, media_type="audio/mpeg", headers={"X-TTS-Engine": "elevenlabs"})
    except Exception as e:
        return JSONResponse({"detail": {"status": "network", "message": f"Lỗi đọc giọng ElevenLabs: {e}"}}, status_code=502)

HALLUCINATIONS = (
    "cảm ơn các bạn đã theo dõi",
    "cảm ơn bạn đã xem",
    "hãy subscribe",
    "đăng ký kênh",
    "subtitles by",
    "amara.org",
    "thank you for watching",
)


def _load_model(key: str):
    global _model, _model_key, _loading, _error
    repo = ALLOWED_MODELS.get(key, ALLOWED_MODELS["pho-small"])
    with _lock:
        if _model is not None and _model_key == key:
            return
        _loading = True
        _error = None
        _model_key = key
        _model = None
    try:
        from faster_whisper import WhisperModel
        threads = max(4, min(8, os.cpu_count() or 8))
        m = WhisperModel(repo, device="cpu", compute_type="int8", cpu_threads=threads)
        with _lock:
            if _model_key == key:
                _model = m
                _loading = False
        print(f"STT_READY key={key} repo={repo}", flush=True)
    except Exception as e:
        with _lock:
            _error = str(e)
            _loading = False
        print(f"STT_ERROR {e}", flush=True)


@app.on_event("startup")
def on_startup():
    threading.Thread(target=_load_model, args=(DEFAULT_KEY,), daemon=True).start()
    threading.Thread(target=_load_vieneu, daemon=True).start()


@app.get("/")
@app.get("/san-khau")
@app.get("/stage")
def index():
    return FileResponse(
        HTML_FILE,
        media_type="text/html; charset=utf-8",
        headers=NO_CACHE_HEADERS,
    )


@app.get("/thiet-lap")
@app.get("/setup")
def setup_page():
    return FileResponse(
        SETUP_HTML_FILE,
        media_type="text/html; charset=utf-8",
        headers=NO_CACHE_HEADERS,
    )


@app.get("/doi-thoai")
@app.get("/prompt")
def prompt_page():
    return FileResponse(
        PROMPT_HTML_FILE,
        media_type="text/html; charset=utf-8",
        headers=NO_CACHE_HEADERS,
    )


@app.get("/api/stt/status")
def stt_status():
    return {
        "available": True,
        "ready": _model is not None,
        "loading": _loading,
        "error": _error,
        "model_key": _model_key,
        "model": ALLOWED_MODELS.get(_model_key, _model_key),
    }


@app.post("/api/stt/model")
async def stt_set_model(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    key = (body.get("model_key") or "").strip()
    if key not in ALLOWED_MODELS:
        return JSONResponse({"error": "Mô hình không hợp lệ."}, status_code=400)
    if _model is not None and _model_key == key:
        return stt_status()
    threading.Thread(target=_load_model, args=(key,), daemon=True).start()
    return stt_status()


def _strip_accents(s: str) -> str:
    s = s.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


def _fix_proper_names(text: str, names: list[str]) -> str:
    tokens = re.findall(r"\w+|\W+", text)
    word_idx = [i for i, t in enumerate(tokens) if re.match(r"^\w+$", t)]
    word_base = [_strip_accents(tokens[i]) for i in word_idx]
    for name in names:
        n_words = [w for w in re.findall(r"\w+", name) if w]
        if len(n_words) < 2:
            continue
        n_base = [_strip_accents(w) for w in n_words]
        k = len(n_base)
        for pos in range(len(word_base) - k + 1):
            if word_base[pos:pos + k] == n_base:
                for j, nw in enumerate(n_words):
                    tokens[word_idx[pos + j]] = nw
    return "".join(tokens)


def _fix_vi_confusions(text: str) -> str:
    # Sửa các lỗi nhầm âm cuối rất phổ biến của mic laptop ("ăn" -> "anh") trong ngữ cảnh đồ ăn rõ ràng
    rules = [
        (r"(?i)\b(đồ gì|gì để|món gì|cái gì để|đồ|món)\s+anh\b", r"\1 ăn"),
        (r"(?i)\b(chưa|muốn|thèm|đi|mời)\s+anh(\s+(cơm|gì|chưa|không|nhé|nha|đi|với))\b", r"\1 ăn\2"),
        (r"(?i)\b(có gì)\s+(để\s+)?anh(\s+không|\s+chưa)?\b", r"\1 \2ăn\3"),
    ]
    out = text
    for pat, rep in rules:
        out = re.sub(pat, rep, out)
    out = re.sub(r"\s{2,}", " ", out).strip()
    return out


@app.post("/api/stt")
async def stt_transcribe(request: Request):
    if _model is None:
        if not _loading and _error is None:
            threading.Thread(target=_load_model, args=(_model_key,), daemon=True).start()
        return JSONResponse(
            {"text": "", "loading": _loading, "error": _error or f"Đang tải mô hình nhận giọng nói tiếng Việt ({_model_key})…"},
            status_code=503,
        )
    data = await request.body()
    if not data or len(data) < 1000:
        return {"text": ""}
    raw_names = request.headers.get("x-stt-names", "")
    try:
        names = [n.strip() for n in urllib.parse.unquote(raw_names).split("|") if n.strip()]
    except Exception:
        names = []
    try:
        is_fast = (_model_key in ("pho-tiny", "pho-small"))
        segments, _ = _model.transcribe(
            io.BytesIO(data),
            language="vi",
            beam_size=1 if is_fast else 2,
            best_of=1,
            temperature=0.0,
            without_timestamps=True,
            vad_filter=False,
            no_speech_threshold=0.65,
            condition_on_previous_text=False,
        )
        text = " ".join(s.text.strip() for s in segments if s.text and s.text.strip()).strip()
        low = text.lower()
        if not text or re.fullmatch(r"[\W_]+", text) or any(h in low for h in HALLUCINATIONS):
            return {"text": ""}
        text = _fix_vi_confusions(text)
        if names:
            text = _fix_proper_names(text, names)
        if text:
            text = text[0].upper() + text[1:]
        return {"text": text}
    except Exception as e:
        return JSONResponse({"text": "", "error": str(e)}, status_code=500)


@app.get("/api/tts/vi")
async def tts_vi_proxy(q: str = ""):
    text = (q or "").strip()
    if not text or len(text) > 220:
        return JSONResponse({"error": "Nội dung đọc không hợp lệ (1–220 ký tự)."}, status_code=400)
    cached = _tts_cache.get(text)
    if cached:
        return Response(cached, media_type="audio/mpeg", headers={"X-TTS-Cache": "hit"})
    url = "https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=" + urllib.parse.quote(text)
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            r = await client.get(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"})
        if r.status_code != 200 or not r.content:
            return JSONResponse({"error": f"Không tải được giọng đọc (HTTP {r.status_code})."}, status_code=502)
        if len(_tts_cache) >= _TTS_CACHE_MAX:
            _tts_cache.pop(next(iter(_tts_cache)))
        _tts_cache[text] = r.content
        return Response(r.content, media_type="audio/mpeg", headers={"X-TTS-Cache": "miss"})
    except Exception as e:
        return JSONResponse({"error": f"Lỗi kết nối TTS: {e}"}, status_code=502)


@app.get("/api/voice/profiles")
def voice_profiles():
    profiles = []
    if _VOICES_DIR.is_dir():
        for wav_path in sorted(_VOICES_DIR.glob("*.wav")):
            k = wav_path.stem
            npz_path = _VOICES_DIR / f"{k}_vn.npz"
            cached_lines = len(list(_LINES_CACHE_DIR.glob(f"{k}_*.wav"))) if _LINES_CACHE_DIR.is_dir() else 0
            profiles.append({
                "voice_key": k,
                "has_wav": True,
                "vieneu_enrolled": npz_path.is_file() or (k in _vn_ref_cache),
                "cached_lines": cached_lines,
            })
    return {
        "ok": True,
        "vieneu_ready": _vn_tts is not None,
        "profiles": profiles,
    }


@app.post("/api/voice/pretrain-script")
async def voice_pretrain_script(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    items = body.get("items") or []
    if not isinstance(items, list) or not items:
        return JSONResponse({"ok": False, "error": "Danh sách câu thoại trống."}, status_code=400)

    tts_obj = _vn_tts if _vn_tts is not None else await asyncio.to_thread(_ensure_vieneu_ready, 90.0)
    if tts_obj is None:
        return JSONResponse({"ok": False, "error": _vn_error or "VieNeu-TTS chưa sẵn sàng."}, status_code=503)

    trained = 0
    cached = 0
    skipped = 0
    results = []
    for item in items:
        if not isinstance(item, dict):
            skipped += 1
            continue
        key = _safe_key(str(item.get("voice_key") or ""))
        raw_text = str(item.get("raw_text") or item.get("text") or "").strip()
        emotion = str(item.get("emotion") or "")
        use_emotion = bool(item.get("use_emotion", True))
        rate = float(item.get("rate") or 1.0)
        wav_path = _VOICES_DIR / f"{key}.wav"
        if not key or not raw_text or not wav_path.is_file():
            skipped += 1
            results.append({"voice_key": key, "text": raw_text[:60], "ok": False, "cache": "skip", "sim": 0.0, "error": "missing_ref"})
            continue
        try:
            _, sim, cache_state = await asyncio.to_thread(
                _vieneu_synthesize_wav, key, wav_path, raw_text, emotion, use_emotion, rate
            )
            if cache_state in ("hit", "disk-hit"):
                cached += 1
            else:
                trained += 1
            results.append({"voice_key": key, "text": raw_text[:60], "ok": True, "cache": cache_state, "sim": round(sim, 3)})
        except Exception as e:
            results.append({"voice_key": key, "text": raw_text[:60], "ok": False, "cache": "error", "sim": 0.0, "error": str(e)})
    return {
        "ok": True,
        "total": len(items),
        "trained": trained,
        "cached": cached,
        "skipped": skipped,
        "results": results,
    }


@app.get("/api/health")
def api_health():
    bat_file = APP_DIR / "Chạy Phòng Tập Vai.bat"
    return {
        "ok": True,
        "server": "phong-tap-vai",
        "vieneu_ready": _vn_tts is not None,
        "vieneu_loading": _vn_loading,
        "vieneu_error": _vn_error,
        "stt_ready": _model is not None,
        "stt_loading": _loading,
        "bat_exists": bat_file.is_file(),
        "bat_path": str(bat_file),
    }


@app.post("/api/server/run-bat")
def api_server_run_bat(request: Request):
    origin = (request.headers.get("origin") or "").strip().lower()
    allowed_origins = {"", "null", "http://localhost:8765", "http://127.0.0.1:8765"}
    if origin not in allowed_origins:
        return JSONResponse({"ok": False, "error": "Origin không được phép."}, status_code=403)

    bat_file = APP_DIR / "Chạy Phòng Tập Vai.bat"
    launcher_ps = APP_DIR / "launch_bat.ps1"
    if not bat_file.is_file() or not launcher_ps.is_file():
        return JSONResponse(
            {"ok": False, "error": "Không tìm thấy Chạy Phòng Tập Vai.bat hoặc launch_bat.ps1."},
            status_code=404,
        )

    creation_flags = (
        getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        | getattr(subprocess, "DETACHED_PROCESS", 0)
    )
    subprocess.Popen(
        [
            "powershell.exe",
            "-NoProfile",
            "-WindowStyle",
            "Hidden",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            str(launcher_ps),
            "-DelaySec",
            "2",
        ],
        cwd=str(APP_DIR),
        creationflags=creation_flags,
        close_fds=True,
    )

    def _delayed_exit():
        time.sleep(0.35)
        os._exit(0)

    threading.Thread(target=_delayed_exit, daemon=True).start()
    return {"ok": True, "restarting": True, "bat_path": str(bat_file)}


@app.get("/api/voice/status")
def voice_status():
    return {
        "available": True,
        "vieneu_installed": _vn_installed,
        "vieneu_ready": _vn_tts is not None,
        "vieneu_loading": _vn_loading,
        "vieneu_error": _vn_error,
        "engine": "vieneu" if _vn_tts is not None else "local-voice-transfer",
    }


@app.get("/{path:path}")
def static_file(path: str):
    target = (APP_DIR / path).resolve()
    if not str(target).startswith(str(APP_DIR)) or not target.is_file():
        return Response("Not found", status_code=404)
    headers = NO_CACHE_HEADERS if target.suffix.lower() in {".html", ".js", ".css"} else None
    return FileResponse(target, headers=headers)


if __name__ == "__main__":
    print("READY http://localhost:8765/", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=8765, log_level="info")
