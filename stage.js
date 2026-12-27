(() => {
    const P = window.PTV;
    const { $, tts, C, save, el } = P;

    let d = null, ctl = null, busy = false, listening = false, wantMic = false, sr = null, srTimer = null;
    let micUsingClaude = false, lang = 'vi', timer = null;
    let pendingInterim = '', netErrCount = 0;
    let micStream = null, micSrc = null, micAnalyser = null, micBuf = null, micRaf = 0;
    let localSttAvailable = false, localSttReady = false, sttBusy = false;
    let vadProc = null, vadGain = null, vadSpeaking = false, vadChunks = [], vadPreRoll = [], vadLastVoice = 0, vadStartAt = 0;
    let lastMicUrl = null, replayAudio = null;

    // Live script runner state
    let speakingScriptIdx = -1;
    let speakingProgress = 0;

    // Stage mode: 'human' (Tập với người diễn) | 'auto' (Tự trình diễn) | 'cue' (Bấm Space - Chỉ AI chính)
    const _savedStageMode = localStorage.getItem('ptv_stage_mode');
    let stageMode = (_savedStageMode === 'auto' || _savedStageMode === 'cue') ? _savedStageMode : 'human';
    let autoPlaying = false;
    let autoPaused = false;
    let autoGen = 0;
    let autoGapTimer = null;
    let autoCurrentIdx = -1;
    let autoCurrentSpeaker = '';
    let cueBusy = false;
    let cueGen = 0;
    let lastSpaceAt = 0;

    // Stage subtitle toggle (default OFF) & expand/fullscreen state
    let showAiSub = localStorage.getItem('ptv_show_ai_sub') === '1';
    let stageExpanded = false;
    let stageUsedNativeFullscreen = false;
    let stageResizeSync = null;

    function syncAiSubUI() {
        const sub = $('sub');
        if (sub) sub.hidden = !showAiSub;
        const btn = $('toggleSub');
        if (btn) {
            btn.classList.toggle('is-on', showAiSub);
            btn.setAttribute('aria-pressed', String(showAiSub));
            btn.title = showAiSub
                ? 'Đang bật hiện lời thoại AI — bấm để tắt'
                : 'Đang tắt hiện lời thoại AI — bấm để bật';
        }
    }

    function syncStageExpandUI() {
        const box = $('box');
        if (box) box.classList.toggle('is-expanded', stageExpanded);
        if (document.body) document.body.classList.toggle('stage-expanded', stageExpanded);
        const btn = $('expandStage');
        if (btn) {
            btn.textContent = stageExpanded ? '🗗 Thu nhỏ' : '⛶ Phóng to';
            btn.setAttribute('aria-pressed', String(stageExpanded));
            btn.title = stageExpanded
                ? 'Thu nhỏ màn hình AI diễn chính (phím F hoặc Esc)'
                : 'Phóng to màn hình AI diễn chính (phím F, nhấn F hoặc Esc để thu nhỏ)';
        }
        requestAnimationFrame(() => {
            if (typeof stageResizeSync === 'function') stageResizeSync();
        });
    }

    function setStageExpanded(expand) {
        const box = $('box');
        stageExpanded = !!expand;
        syncStageExpandUI();
        if (!box) return;
        if (stageExpanded) {
            const reqFs = box.requestFullscreen || box.webkitRequestFullscreen;
            if (typeof reqFs === 'function') {
                try {
                    const p = reqFs.call(box);
                    if (p && typeof p.catch === 'function') p.catch(() => { });
                } catch (e) { }
            }
        } else {
            const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
            if (fsEl === box) {
                const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
                if (typeof exitFs === 'function') {
                    try {
                        const p = exitFs.call(document);
                        if (p && typeof p.catch === 'function') p.catch(() => { });
                    } catch (e) { }
                }
            }
            stageUsedNativeFullscreen = false;
        }
    }

    function autoGapMs() {
        const raw = parseFloat($('autoGap') ? $('autoGap').value : (localStorage.getItem('ptv_auto_gap') || '0.7'));
        const sec = isFinite(raw) ? Math.max(0.2, Math.min(2.5, raw)) : 0.7;
        return Math.round(sec * 1000);
    }

    function updateAutoGapUI() {
        const elR = $('autoGap'), elV = $('autoGapVal');
        if (!elR || !elV) return;
        const sec = Math.max(0.2, Math.min(2.5, parseFloat(elR.value) || 0.7));
        const tag = sec <= 0.4 ? 'Nhanh' : sec <= 0.9 ? 'Tự nhiên' : sec <= 1.5 ? 'Vừa' : 'Chậm';
        elV.textContent = sec.toFixed(1) + 's (' + tag + ')';
    }

    function describeVoiceBadge(vp) {
        const sex = P.sexOf(vp);
        if (sex === 'c') {
            if (vp.vmode === 'local-transfer') return '🧬 VieNeu-TTS 1:1 (Cục bộ)';
            if (vp.vmode === 'clone') return vp.elVoiceId ? '🎙️ Nhân bản 1:1 (ElevenLabs)' : '🎙️ ElevenLabs (chờ nhân bản)';
            return vp.vmode === 'play' ? '🔇 File gốc' : '🧠 Khớp tông file';
        }
        return sex === 'm' ? '👨 Giọng nam' : '👩 Giọng nữ';
    }

    function renderAutoCastBar() {
        const box = $('autoCastBar');
        if (!box) return;
        const c = C();
        box.textContent = '';
        const lines = P.getScriptLines(c, P.getState().actor);
        const seen = new Map();

        // Luôn hiển thị AI chính trước
        const mainKey = P.stripAccents(c.name || 'ai');
        seen.set(mainKey, { name: c.name || 'AI chính', kind: 'main', role: 'ai', profile: c });

        // Thêm các vai từ kịch bản
        lines.forEach(ln => {
            const sp = (ln.speaker || '').trim();
            if (!sp) return;
            const k = P.stripAccents(sp);
            if (seen.has(k)) return;
            const res = P.resolveVoiceProfileForLine(c, ln);
            seen.set(k, { name: sp, kind: res.kind, role: ln.role, profile: res.profile });
        });

        // Thêm các AI phụ đã thiết lập nhưng chưa xuất hiện trong kịch bản
        (Array.isArray(c.subAIs) ? c.subAIs : []).forEach(sub => {
            const sp = (sub.name || '').trim();
            if (!sp) return;
            const k = P.stripAccents(sp);
            if (!seen.has(k)) seen.set(k, { name: sp, kind: 'sub', role: 'other', profile: sub });
        });

        seen.forEach(item => {
            const pill = el('span', '', box);
            pill.className = 'cast-pill ' + (item.kind === 'main' ? 'is-main' : item.role === 'actor' ? 'is-sub-actor' : 'is-sub-other');
            const roleLbl = item.kind === 'main' ? 'AI chính' : item.kind === 'sub' ? 'AI phụ' : 'Dùng AI chính';
            pill.textContent = `${item.name} • ${roleLbl} (${describeVoiceBadge(item.profile)})`;
        });
    }

    function syncAutoControlsUI() {
        const startBtn = $('autoStart');
        const stopBtn = $('autoStop');
        const stepBtn = $('autoStep');
        if (!startBtn) return;
        if (autoPlaying && !autoPaused) {
            startBtn.textContent = '⏸️ Tạm dừng';
            stopBtn.disabled = false;
            stepBtn.disabled = true;
        } else if (autoPlaying && autoPaused) {
            startBtn.textContent = '▶️ Tiếp tục diễn';
            stopBtn.disabled = false;
            stepBtn.disabled = false;
        } else {
            startBtn.textContent = '▶️ Bắt đầu tự trình diễn';
            stopBtn.disabled = true;
            stepBtn.disabled = false;
        }
    }

    function stopAutoPlay(resetToInterrupted = false) {
        autoGen++;
        clearTimeout(autoGapTimer);
        autoGapTimer = null;
        if (resetToInterrupted && autoCurrentIdx >= 0 && autoPlaying) {
            C().scriptPos = autoCurrentIdx;
            save();
        }
        autoPlaying = false;
        autoPaused = false;
        autoCurrentIdx = -1;
        autoCurrentSpeaker = '';
        P.hush();
        speakingScriptIdx = -1;
        speakingProgress = 0;
        syncAutoControlsUI();
        renderScriptPanel();
    }

    function pauseAutoPlay() {
        if (!autoPlaying || autoPaused) return;
        autoGen++;
        clearTimeout(autoGapTimer);
        autoGapTimer = null;
        if (autoCurrentIdx >= 0) {
            C().scriptPos = autoCurrentIdx;
            save();
        }
        autoPaused = true;
        P.hush();
        speakingScriptIdx = -1;
        speakingProgress = 0;
        syncAutoControlsUI();
        renderScriptPanel(autoCurrentIdx >= 0 ? autoCurrentIdx : undefined);
        status('⏸️ Đã tạm dừng tự trình diễn. Bấm "▶️ Tiếp tục diễn" để diễn tiếp.');
    }

    async function runStageHealthCheck(verbose = false) {
        const btn = $('checkStageHealth');
        const banner = $('autoHealthBanner');
        const pill = $('pill-ai-stage');
        if (btn) btn.disabled = true;
        if (verbose) status('🩺 Đang kiểm tra AI diễn & máy chủ giọng VieNeu-TTS…');
        try {
            const h = await P.checkStageReadiness(C());
            if (pill) {
                if (!h.aiOk) {
                    pill.textContent = '🔴 AI diễn lỗi';
                    pill.className = 'pill err';
                } else if (!h.voiceServerOk) {
                    pill.textContent = '🟡 AI OK • Chưa bật server giọng';
                    pill.className = 'pill warn';
                } else if (h.vieneuReady) {
                    pill.textContent = `🟢 AI OK • VieNeu sẵn sàng`;
                    pill.className = 'pill ok';
                } else if (h.vieneuLoading) {
                    pill.textContent = '⏳ AI OK • VieNeu đang nạp…';
                    pill.className = 'pill warn';
                } else {
                    pill.textContent = '🔴 VieNeu lỗi';
                    pill.className = 'pill err';
                }
            }
            if (banner) {
                banner.textContent = (h.aiOk && h.voiceServerOk && h.vieneuReady ? '✅ ' : '⚠️ ') + h.summary;
            }
            if ($('cueHealthBanner')) {
                $('cueHealthBanner').textContent = (h.aiOk && h.voiceServerOk && h.vieneuReady ? '✅ ' : '⚠️ ') + h.summary;
            }
            if (verbose) {
                status((h.aiOk && h.voiceServerOk && h.vieneuReady ? '✅ ' : '⚠️ ') + h.summary);
            }
            updateRunBatBtnState(h.voiceServerOk);
            return h;
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    async function runAutoTurn(singleStep = false) {
        const c = C();
        const lines = P.getScriptLines(c, P.getState().actor);
        if (!lines.length) {
            autoPlaying = false;
            autoPaused = false;
            syncAutoControlsUI();
            status('⚠️ Chưa có kịch bản lời thoại. Hãy vào Thiết lập để soạn hoặc nạp kịch bản trước.');
            return;
        }
        // Tự động bật "Đọc to" khi người dùng bấm Tự trình diễn để tránh tắt tiếng ngoài ý muốn
        if ($('tts') && !$('tts').checked) {
            $('tts').checked = true;
            try { localStorage.setItem('ptv_tts_enabled', '1'); } catch (e) { }
        }
        let pos = Number.isInteger(c.scriptPos) ? c.scriptPos : 0;
        if (pos < 0) pos = 0;
        if (pos >= lines.length) {
            if (singleStep) {
                pos = 0;
                c.scriptPos = 0;
            } else {
                autoPlaying = false;
                autoPaused = false;
                autoCurrentIdx = -1;
                autoCurrentSpeaker = '';
                syncAutoControlsUI();
                renderScriptPanel();
                status('🎬 Đã hoàn thành toàn bộ phần tự trình diễn!');
                return;
            }
        }

        const idx = pos;
        const ln = lines[idx];
        const resolved = P.resolveVoiceProfileForLine(c, ln);
        const speakerLabel = ln.speaker || resolved.label;
        const pros = c.emotionProsody !== false ? P.analyzeLineProsody(ln.text, resolved.profile, ln) : null;
        const emoTxt = pros ? ` • 🎭 ${pros.emotion}${pros.action ? ' (' + pros.action + ')' : ''}` : '';
        const kindTag = resolved.kind === 'main' ? 'AI chính' : resolved.kind === 'sub' ? 'AI phụ' : 'AI chính';

        // Kiểm tra máy chủ giọng VieNeu-TTS trước khi tự trình diễn để tuyệt đối không tua lời thoại im lặng
        if (P.sexOf(resolved.profile) === 'c' && (resolved.profile.vmode || 'local-transfer') === 'local-transfer') {
            const vst = await P.checkLocalVoiceStatus();
            if (!vst || !vst.available) {
                autoPlaying = false;
                autoPaused = false;
                autoCurrentIdx = -1;
                autoCurrentSpeaker = '';
                syncAutoControlsUI();
                renderScriptPanel(idx);
                const errMsg = '❌ Không kết nối được máy chủ VieNeu-TTS tại http://127.0.0.1:8765 — đã dừng tự trình diễn để tránh tua lời thoại không tiếng. Hãy chạy "Chạy Phòng Tập Vai.bat"!';
                if ($('autoHealthBanner')) $('autoHealthBanner').textContent = errMsg;
                status(errMsg);
                P.showToast(errMsg);
                return;
            }
        }

        const gen = ++autoGen;
        clearTimeout(autoGapTimer);
        autoGapTimer = null;
        if (!singleStep) {
            autoPlaying = true;
            autoPaused = false;
        }
        syncAutoControlsUI();

        autoCurrentIdx = idx;
        autoCurrentSpeaker = speakerLabel;
        const logEntry = { ai: true, speaker: speakerLabel, role: ln.role, kind: resolved.kind, text: ln.text };
        c.log.push(logEntry);
        c.scriptPos = idx + 1;
        save();
        draw();

        speakingScriptIdx = idx;
        speakingProgress = 0;
        renderScriptPanel(idx);
        status(`🎬 [${kindTag}] ${speakerLabel} đang chuẩn bị & diễn${emoTxt}`);

        P.unlock();
        // Tải trước câu thoại kế tiếp trong nền để Tự trình diễn mượt hơn
        if (!singleStep && idx + 1 < lines.length) {
            const nextLn = lines[idx + 1];
            const nextRes = P.resolveVoiceProfileForLine(c, nextLn);
            P.prefetchLocalVoiceLine(nextLn.text, nextRes.profile, nextRes.voiceKey, nextLn);
            P.prefetchElevenLabsLine(nextLn.text, nextRes.profile, nextRes.voiceKey, nextLn);
        }
        P.speak(ln.text, {
            voiceProfile: resolved.profile,
            voiceKey: resolved.voiceKey,
            scriptLine: ln,
            rawText: ln.text,
            onStart: () => {
                if (gen !== autoGen) return;
                speakingScriptIdx = idx;
                speakingProgress = 0.02;
                renderScriptPanel(idx);
            },
            onProgress: r => {
                if (gen !== autoGen) return;
                updateActiveScriptProgress(r);
            },
            onEnd: res => {
                if (gen !== autoGen) return;
                speakingScriptIdx = -1;
                speakingProgress = 0;
                autoCurrentIdx = -1;
                autoCurrentSpeaker = '';

                // CHỐNG TUA NHANH KHÔNG TIẾNG: nếu câu thoại không phát được âm thanh thật thì DỪNG NGAY tại chỗ!
                if (res && res.ok === false && !res.aborted) {
                    c.scriptPos = idx;
                    const lastLog = c.log[c.log.length - 1];
                    if (lastLog === logEntry) c.log.pop();
                    autoPlaying = false;
                    autoPaused = false;
                    save();
                    draw();
                    syncAutoControlsUI();
                    renderScriptPanel(idx);
                    status(`❌ Đã dừng tự trình diễn để tránh tua lời thoại không tiếng: ${res.error || 'Không phát được âm thanh.'}`);
                    return;
                }

                renderScriptPanel();
                if (!singleStep && autoPlaying && !autoPaused) {
                    if (c.scriptPos < lines.length) {
                        status(`⏭️ Chuẩn bị chuyển sang lời thoại kế tiếp…`);
                        autoGapTimer = setTimeout(() => {
                            if (gen === autoGen && autoPlaying && !autoPaused) runAutoTurn(false);
                        }, autoGapMs());
                    } else {
                        autoPlaying = false;
                        autoPaused = false;
                        syncAutoControlsUI();
                        status('🎬 Đã hoàn thành toàn bộ phần tự trình diễn!');
                    }
                } else {
                    syncAutoControlsUI();
                }
            }
        });
    }

    function updateHumanRoleNote() {
        const note = $('humanRoleNote');
        if (!note) return;
        const c = C();
        const subs = Array.isArray(c.subAIs) ? c.subAIs : [];
        if (subs.length) {
            const subNames = subs.map(s => s.name).filter(Boolean).join(', ');
            note.textContent = `⭐ AI chính (${c.name}) đối thoại với bạn • 👥 Các vai phụ (${subNames}) ở chế độ này do người thật nói.`;
        } else {
            note.textContent = '';
        }
    }

    function renderCueControlsUI() {
        const badge = $('cueVoiceBadge');
        const prev = $('cuePreview');
        const nextBtn = $('cueNext');
        const stopBtn = $('cueStop');
        if (!prev || !nextBtn) return;

        const c = C();
        const info = P.findNextMainAiLine(c);
        if (badge) {
            badge.textContent = `⭐ ${c.name || 'AI chính'} (${describeVoiceBadge(c)})`;
        }
        prev.textContent = '';
        if (!info.totalAi) {
            const meta = el('div', '⚠️ Kịch bản hiện chưa có lời thoại nào của AI chính.', prev);
            meta.className = 'cue-preview-meta';
            nextBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = !P.talking() && !cueBusy;
            return;
        }
        if (info.done) {
            const meta = el('div', `🎬 Đã hoàn thành toàn bộ ${info.totalAi}/${info.totalAi} câu của ${c.name || 'AI chính'}!`, prev);
            meta.className = 'cue-preview-meta';
            const txt = el('div', 'Bấm "↺ Về câu AI chính đầu tiên" để chạy lại từ đầu.', prev);
            txt.className = 'cue-preview-text';
            nextBtn.disabled = true;
            nextBtn.textContent = `✓ Xong ${info.totalAi}/${info.totalAi} câu AI chính`;
            if (stopBtn) stopBtn.disabled = !P.talking() && !cueBusy;
            return;
        }
        const ln = info.nextLine;
        const pros = c.emotionProsody !== false ? P.analyzeLineProsody(ln.text, c, ln) : null;
        const emoLabel = pros ? ` • 🎭 ${pros.emotion}${pros.action ? ' (' + pros.action + ')' : ''}` : '';
        const meta = el('div', `Sắp đọc câu ${info.ordinal}/${info.totalAi} — ${c.name || 'AI chính'}${emoLabel}`, prev);
        meta.className = 'cue-preview-meta';
        const txt = el('div', ln.text, prev);
        txt.className = 'cue-preview-text';
        nextBtn.disabled = cueBusy || P.talking();
        nextBtn.textContent = `▶️ Đọc câu ${info.ordinal}/${info.totalAi}`;
        if (stopBtn) stopBtn.disabled = !P.talking() && !cueBusy;
    }

    async function runCueMainAiTurn() {
        if (cueBusy) return;
        if (P.talking()) {
            status('🔊 AI chính đang nói câu hiện tại — chờ nói xong hoặc bấm ⏹️ Dừng đọc.');
            return;
        }
        const c = C();
        const info = P.findNextMainAiLine(c);
        if (!info.totalAi) {
            status('⚠️ Kịch bản chưa có lời thoại của AI chính. Hãy vào Thiết lập để kiểm tra tên vai AI chính.');
            return;
        }
        if (info.done) {
            status(`🎬 Đã hoàn thành toàn bộ ${info.totalAi}/${info.totalAi} câu của ${c.name || 'AI chính'}. Bấm "↺ Về câu AI chính đầu tiên" để tập lại.`);
            renderCueControlsUI();
            return;
        }
        // Tự động bật "Đọc to" khi người dùng bấm Space
        if ($('tts') && !$('tts').checked) {
            $('tts').checked = true;
            try { localStorage.setItem('ptv_tts_enabled', '1'); } catch (e) { }
        }
        // Kiểm tra máy chủ giọng VieNeu-TTS trước để tránh bỏ qua câu im lặng
        if (P.sexOf(c) === 'c' && (c.vmode || 'local-transfer') === 'local-transfer') {
            const vst = await P.checkLocalVoiceStatus();
            if (!vst || !vst.available) {
                const errMsg = '❌ Không kết nối được máy chủ VieNeu-TTS tại http://127.0.0.1:8765 — hãy chạy "Chạy Phòng Tập Vai.bat"!';
                if ($('cueHealthBanner')) $('cueHealthBanner').textContent = errMsg;
                status(errMsg);
                P.showToast(errMsg);
                return;
            }
        }

        const gen = ++cueGen;
        cueBusy = true;
        const prevPos = Number.isInteger(c.scriptPos) ? c.scriptPos : 0;
        const idx = info.nextIdx;
        const ln = info.nextLine;
        const speakerLabel = ln.speaker || c.name || 'AI chính';
        const pros = c.emotionProsody !== false ? P.analyzeLineProsody(ln.text, c, ln) : null;
        const emoTxt = pros ? ` • 🎭 ${pros.emotion}${pros.action ? ' (' + pros.action + ')' : ''}` : '';

        const logEntry = { ai: true, speaker: speakerLabel, role: 'ai', kind: 'main', text: ln.text };
        c.log.push(logEntry);
        c.scriptPos = idx + 1;
        save();
        draw();

        speakingScriptIdx = idx;
        speakingProgress = 0;
        renderScriptPanel(idx);
        renderCueControlsUI();
        status(`⭐ [${info.ordinal}/${info.totalAi}] ${speakerLabel} đang diễn${emoTxt}`);

        P.unlock();
        if (info.afterLine) {
            P.prefetchLocalVoiceLine(info.afterLine.text, c, P.cid(c), info.afterLine);
            P.prefetchElevenLabsLine(info.afterLine.text, c, P.cid(c), info.afterLine);
        }

        P.speak(ln.text, {
            voiceProfile: c,
            voiceKey: P.cid(c),
            scriptLine: ln,
            rawText: ln.text,
            onStart: () => {
                if (gen !== cueGen) return;
                speakingScriptIdx = idx;
                speakingProgress = 0.02;
                renderScriptPanel(idx);
                renderCueControlsUI();
            },
            onProgress: r => {
                if (gen !== cueGen) return;
                updateActiveScriptProgress(r);
            },
            onEnd: res => {
                if (gen !== cueGen) return;
                cueBusy = false;
                speakingScriptIdx = -1;
                speakingProgress = 0;
                if (res && res.ok === false && !res.aborted) {
                    c.scriptPos = prevPos;
                    if (c.log[c.log.length - 1] === logEntry) c.log.pop();
                    save();
                    draw();
                    renderScriptPanel(idx);
                    renderCueControlsUI();
                    status(`❌ Không phát được câu ${info.ordinal}/${info.totalAi} của ${speakerLabel}: ${res.error || 'Lỗi âm thanh.'}`);
                    return;
                }
                renderScriptPanel();
                renderCueControlsUI();
                const after = P.findNextMainAiLine(c);
                if (after.done) {
                    status(`🎬 Đã hoàn thành toàn bộ ${info.totalAi}/${info.totalAi} câu của ${speakerLabel}!`);
                } else {
                    status(`✅ Đã xong câu ${info.ordinal}/${info.totalAi} của ${speakerLabel}.`);
                }
            }
        });
    }

    function setStageMode(mode) {
        const nextMode = mode === 'auto' ? 'auto' : mode === 'cue' ? 'cue' : 'human';
        if (nextMode !== stageMode) {
            if (wantMic) stopAllMic(false);
            stopAutoPlay(false);
            cueGen++;
            cueBusy = false;
            halt();
            stageMode = nextMode;
            try { localStorage.setItem('ptv_stage_mode', stageMode); } catch (e) { }
        }
        const isHuman = stageMode === 'human';
        const isAuto = stageMode === 'auto';
        const isCue = stageMode === 'cue';
        if ($('modeHuman')) {
            $('modeHuman').classList.toggle('active', isHuman);
            $('modeHuman').setAttribute('aria-selected', isHuman);
            $('modeAuto').classList.toggle('active', isAuto);
            $('modeAuto').setAttribute('aria-selected', isAuto);
            if ($('modeCue')) {
                $('modeCue').classList.toggle('active', isCue);
                $('modeCue').setAttribute('aria-selected', isCue);
            }
            $('humanControls').hidden = !isHuman;
            $('autoControls').hidden = !isAuto;
            if ($('cueControls')) $('cueControls').hidden = !isCue;
        }
        updateHumanRoleNote();
        renderAutoCastBar();
        syncAutoControlsUI();
        renderCueControlsUI();
        renderScriptPanel();
    }

    window.addEventListener('error', ev => {
        try { const st = $('status'); if (st) st.textContent = '⚠️ Lỗi giao diện: ' + (ev.message || 'Unknown'); } catch (e) { }
    });

    const status = t => { const st = $('status'); if (st) st.textContent = t; };
    const deaf = () => busy || P.talking() || Date.now() - P.getLastTalk() < 700;

    function updateReplyDelayUI() {
        const elR = $('replyDelay'), elV = $('replyDelayVal');
        if (!elR || !elV) return;
        const sec = Math.max(0.2, Math.min(4, parseFloat(elR.value) || 1));
        const tag = sec <= 0.5 ? 'Rất nhanh' : sec <= 0.9 ? 'Nhanh' : sec <= 1.4 ? 'Bình thường' : sec <= 2.2 ? 'Chậm' : 'Rất chậm';
        elV.textContent = sec.toFixed(1) + 's (' + tag + ')';
    }

    function replyDelayMs() {
        const v = parseFloat($('replyDelay') ? $('replyDelay').value : (localStorage.getItem('ptv_reply_delay') || '1'));
        const sec = isFinite(v) ? Math.max(0.2, Math.min(4, v)) : 1;
        return Math.round(sec * 1000);
    }

    function updateStageAIPill() {
        const pill = $('pill-ai-stage');
        if (!pill) return;
        const metrics = P.loadAIMetrics();
        const active = P.resolveActiveBackend();
        const rec = metrics.history[0] || metrics.lastCheck;
        if (rec) {
            const msTxt = rec.ms < 1000 ? rec.ms + 'ms' : (rec.ms / 1000).toFixed(2) + 's';
            if (rec.ok && rec.status === 'active') {
                pill.textContent = `🟢 ${active.label.split(' ')[0]} • ${msTxt}`;
                pill.className = 'pill ok';
            } else if (rec.ok) {
                pill.textContent = `🟡 Cục bộ • ${msTxt}`;
                pill.className = 'pill warn';
            } else {
                pill.textContent = '🔴 AI lỗi — Bấm kiểm tra';
                pill.className = 'pill err';
            }
        } else {
            pill.textContent = active.kind === 'local' ? '🟡 AI cục bộ' : `🤖 ${active.label}`;
            pill.className = 'pill';
        }
    }

    // ===========================
    // RIGHT-SIDE LIVE SCRIPT PANEL
    // ===========================
    function renderFormattedDialogue(container, fullText) {
        container.textContent = '';
        const text = String(fullText || '');
        const re = /(\([^)]*\))/g;
        let last = 0, m;
        while ((m = re.exec(text)) !== null) {
            if (m.index > last) {
                container.append(document.createTextNode(text.slice(last, m.index)));
            }
            const cue = document.createElement('span');
            cue.className = 'sline-cue';
            cue.textContent = m[1];
            container.append(cue);
            last = m.index + m[1].length;
        }
        if (last < text.length) {
            container.append(document.createTextNode(text.slice(last)));
        }
    }

    function renderScriptTextWithProgress(container, fullText, ratio) {
        container.textContent = '';
        if (ratio <= 0 || ratio >= 1) {
            renderFormattedDialogue(container, fullText);
            return;
        }
        const cut = Math.max(1, Math.min(fullText.length, Math.round(fullText.length * ratio)));
        const spokenSpan = document.createElement('span');
        spokenSpan.className = 'sline-spoken';
        renderFormattedDialogue(spokenSpan, fullText.slice(0, cut));
        const restSpan = document.createElement('span');
        renderFormattedDialogue(restSpan, fullText.slice(cut));
        container.append(spokenSpan, restSpan);
    }

    function renderScriptPanel(scrollTargetIdx) {
        const c = C();
        const body = $('scriptBody');
        const controls = $('scriptControls');
        const progPill = $('scriptProgress');
        const lines = P.getScriptLines(c, P.getState().actor);

        body.textContent = '';

        // Nếu chưa có kịch bản mẫu thì để trống không
        if (!lines.length) {
            controls.hidden = true;
            progPill.hidden = true;
            return;
        }

        controls.hidden = false;
        progPill.hidden = false;
        $('strictScriptStage').checked = c.strictScript !== false;

        let pos = Number.isInteger(c.scriptPos) ? c.scriptPos : 0;
        if (pos < 0) pos = 0;
        if (pos > lines.length) pos = lines.length;

        const activeIdx = speakingScriptIdx >= 0 ? speakingScriptIdx : (pos < lines.length ? pos : -1);
        const activeLine = activeIdx >= 0 ? lines[activeIdx] : null;
        if (activeLine) {
            const who = activeLine.speaker || (activeLine.role === 'ai' ? (c.name || 'AI') : (P.getState().actor || 'Bạn'));
            progPill.textContent = speakingScriptIdx >= 0 ? `🔊 Đang thoại: ${who}` : `🎭 Lượt: ${who}`;
        } else {
            progPill.textContent = '✓ Hoàn thành kịch bản';
        }

        const nextBtn = $('playNextScriptLine');
        const cueInfo = stageMode === 'cue' ? P.findNextMainAiLine(c) : null;
        if (stageMode === 'auto') {
            if (pos < lines.length) {
                const nxt = lines[pos];
                nextBtn.textContent = `⏭️ Diễn: ${nxt.speaker || 'AI'}`;
                nextBtn.disabled = busy || (autoPlaying && !autoPaused);
            } else {
                nextBtn.textContent = '✓ Xong kịch bản';
                nextBtn.disabled = true;
            }
        } else if (stageMode === 'cue') {
            if (cueInfo && !cueInfo.done) {
                nextBtn.textContent = `▶️ AI chính (${cueInfo.ordinal}/${cueInfo.totalAi})`;
                nextBtn.disabled = busy || cueBusy;
            } else {
                nextBtn.textContent = '✓ Hết lượt AI chính';
                nextBtn.disabled = true;
            }
        } else {
            const upcoming = P.planNextScriptTurn(c, '');
            if (upcoming.expectedAiLine) {
                const nextWho = upcoming.expectedAiLine.speaker || c.name || 'AI';
                nextBtn.textContent = `▶️ AI đọc: ${nextWho}`;
                nextBtn.disabled = busy;
            } else {
                nextBtn.textContent = '✓ Hết lượt AI';
                nextBtn.disabled = true;
            }
        }

        let targetEl = null;
        let lastSection = '';
        lines.forEach((ln, idx) => {
            if (ln.section && ln.section !== lastSection) {
                lastSection = ln.section;
                const secBanner = el('div', '🎭 ' + ln.section, body);
                secBanner.className = 'sline-section';
            }
            const isSpeaking = idx === speakingScriptIdx;
            const isCueSkip = stageMode === 'cue' && ln.role !== 'ai';
            const isDone = !isSpeaking && idx < pos;
            const isNext = !isSpeaking && (stageMode === 'cue' ? (cueInfo && idx === cueInfo.nextIdx) : idx === pos);

            const speakerLabel = ln.speaker
                ? ln.speaker
                : (ln.role === 'ai' ? (c.name || 'AI') : ln.role === 'actor' ? (P.getState().actor || 'Bạn') : 'Thoại');
            const resolved = P.resolveVoiceProfileForLine(c, ln);

            const item = document.createElement('div');
            item.className = 'sline'
                + (ln.role === 'ai' ? ' role-ai' : ln.role === 'actor' ? ' role-actor' : ln.role === 'other' ? ' role-other' : '')
                + (isCueSkip ? ' cue-skip' : '')
                + (isSpeaking ? ' speaking active-turn' : isDone ? ' done' : isNext ? ' next active-turn' : '');
            item.dataset.idx = idx;
            item.title = 'Bấm để chuyển tới lời thoại này của ' + speakerLabel;

            const top = document.createElement('div');
            top.className = 'sline-top';
            const left = document.createElement('div');
            left.className = 'sline-left';

            const sp = el('span', speakerLabel, left);
            sp.className = 'sline-speaker';

            const roleTagText = stageMode === 'auto'
                ? (resolved.kind === 'main' ? 'AI chính' : resolved.kind === 'sub' ? 'AI phụ' : 'AI chính')
                : stageMode === 'cue'
                    ? (ln.role === 'ai' ? 'AI chính' : 'Vai khác (bỏ qua)')
                    : (ln.role === 'ai' ? 'AI chính' : ln.role === 'actor' ? 'Bạn diễn' : ln.role === 'other' ? 'Người diễn (vai phụ)' : '');
            if (roleTagText) {
                const rtag = el('span', roleTagText, left);
                rtag.className = 'sline-role-tag';
            }
            top.append(left);

            if (isSpeaking) {
                const st = el('span', stageMode === 'auto' ? '🔊 Đang diễn' : '🔊 Đang thoại', top);
                st.className = 'sline-state st-speaking';
            } else if (isNext) {
                const nextLabel = stageMode === 'auto'
                    ? `🎬 Sắp diễn (${resolved.kind === 'sub' ? 'AI phụ' : 'AI chính'})`
                    : stageMode === 'cue'
                        ? '👉 Đến lượt AI chính'
                        : (ln.role === 'actor' ? '🎤 Đến lượt bạn' : ln.role === 'other' ? '🎤 Người diễn (vai phụ)' : '👉 Đến lượt AI');
                const st = el('span', nextLabel, top);
                st.className = 'sline-state st-next' + (ln.role === 'actor' ? ' is-actor' : ln.role === 'ai' ? ' is-ai' : ' is-other');
            } else if (isDone) {
                const st = el('span', '✓ Đã thoại', top);
                st.className = 'sline-state st-done';
            }
            item.append(top);

            const txt = el('div', '', item);
            txt.className = 'sline-text';
            if (isSpeaking) {
                renderScriptTextWithProgress(txt, ln.text, speakingProgress);
                const prog = el('div', '', item);
                prog.className = 'sline-prog';
                const bar = el('i', '', prog);
                bar.style.width = Math.round(speakingProgress * 100) + '%';
            } else {
                renderFormattedDialogue(txt, ln.text);
            }

            item.onclick = () => {
                if (busy) return;
                cueGen++;
                cueBusy = false;
                P.hush();
                speakingScriptIdx = -1;
                speakingProgress = 0;
                c.scriptPos = idx;
                save();
                renderScriptPanel(idx);
                renderCueControlsUI();
                status(`📌 Đã chuyển mốc tới lời thoại của ${speakerLabel}.`);
            };

            body.appendChild(item);

            if (scrollTargetIdx === idx || (scrollTargetIdx === undefined && (isSpeaking || isNext))) {
                targetEl = item;
            }
        });

        if (targetEl && $('autoScrollScript').checked) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    function updateActiveScriptProgress(ratio) {
        speakingProgress = Math.max(0, Math.min(1, ratio || 0));
        if (speakingScriptIdx < 0) return;
        const item = $('scriptBody').querySelector(`.sline[data-idx="${speakingScriptIdx}"]`);
        if (!item) return;
        const bar = item.querySelector('.sline-prog i');
        if (bar) bar.style.width = Math.round(speakingProgress * 100) + '%';
        const txt = item.querySelector('.sline-text');
        const lines = P.getScriptLines(C(), P.getState().actor);
        if (txt && lines[speakingScriptIdx]) {
            renderScriptTextWithProgress(txt, lines[speakingScriptIdx].text, speakingProgress);
        }
    }

    function speakWithScriptTracking(text, matchedIdx) {
        const hasLine = Number.isInteger(matchedIdx) && matchedIdx >= 0;
        const lines = P.getScriptLines(C(), P.getState().actor);
        const scriptLine = hasLine ? lines[matchedIdx] : null;
        speakingScriptIdx = hasLine ? matchedIdx : -1;
        speakingProgress = 0;
        if (hasLine) renderScriptPanel(matchedIdx);

        P.speak(text, {
            voiceProfile: C(),
            voiceKey: P.cid(C()),
            scriptLine,
            rawText: text,
            onStart: () => {
                if (hasLine) {
                    speakingScriptIdx = matchedIdx;
                    speakingProgress = 0.02;
                    renderScriptPanel(matchedIdx);
                }
            },
            onProgress: r => {
                if (hasLine) updateActiveScriptProgress(r);
            },
            onEnd: () => {
                const wasIdx = speakingScriptIdx;
                speakingScriptIdx = -1;
                speakingProgress = 0;
                if (wasIdx >= 0) renderScriptPanel();
                if (wantMic && !busy) status('🎙️ Mic đang bật — Đến lượt bạn nói…');
            }
        });
    }

    function resolveSpokenScriptIdx(plan, aiReply, strict) {
        if (!plan || !plan.hasScript || plan.finished || plan.expectedAiIdx < 0) return -1;
        if (strict) return plan.expectedAiIdx;
        // Trong chế độ linh hoạt: kiểm tra xem AI có khớp câu kế tiếp gần đó hơn không
        let bestIdx = plan.expectedAiIdx;
        let bestSc = P.textOverlapScore(aiReply, plan.lines[plan.expectedAiIdx].text);
        const end = Math.min(plan.lines.length, plan.expectedAiIdx + 3);
        for (let i = plan.expectedAiIdx + 1; i < end; i++) {
            const ln = plan.lines[i];
            if (ln.role === 'actor') continue;
            const sc = P.textOverlapScore(aiReply, ln.text);
            if (sc > bestSc + 0.25) { bestSc = sc; bestIdx = i; }
        }
        return bestIdx;
    }

    // ===========================
    // LOG & CHARACTER LOADING
    // ===========================
    function draw() {
        const log = $('log');
        log.textContent = '';
        let last = '';
        const c = C();
        const entries = Array.isArray(c.log) ? c.log : (c.log = []);
        entries.forEach(t => {
            const p = el('div', '', log);
            const rCls = t.role === 'actor' ? ' role-actor' : t.role === 'other' ? ' role-other' : t.role === 'ai' ? ' role-ai' : '';
            p.className = 'turn' + (t.ai ? ' ai' : '') + rCls;
            const speaker = t.speaker || (t.ai ? c.name : (P.getState().actor || 'Bạn'));
            el('b', speaker, p);
            el('span', t.text, p);
            if (t.ai) {
                last = t.text;
                if (stageMode !== 'auto') {
                    const r = el('div', '', p);
                    el('button', 'Đúng vai', r).onclick = () => {
                        c.examples = ((c.examples || '') + '\n' + t.text.replace(/\n/g, ' ')).trim();
                        save();
                        status('✅ Đã lưu câu thoại đúng vai vào dữ liệu huấn luyện.');
                    };
                    el('button', 'Lệch vai', r).onclick = () => {
                        c.tvnote = ((c.tvnote || '') + '\nTránh trả lời kiểu "' + t.text.slice(0, 120) + '"').trim();
                        save();
                        status('📝 Đã ghi chú câu lệch vai vào trang Thiết lập & Huấn luyện AI.');
                    };
                }
            }
        });
        const sub = $('sub');
        if (sub) {
            sub.textContent = last;
            sub.hidden = !showAiSub;
        }
        log.scrollTop = log.scrollHeight;
    }

    function loadStageUI() {
        const st = P.getState();
        $('pick').textContent = '';
        st.list.forEach((c, i) => {
            el('option', c.name || 'Chưa đặt tên', $('pick')).value = i;
        });
        $('pick').value = st.i;
        const ab = $('actorBadge');
        if (st.actor && st.actor.trim()) {
            ab.textContent = '👤 Bạn: ' + st.actor.trim();
            ab.hidden = false;
        } else {
            ab.hidden = true;
        }
        $('tts').checked = localStorage.getItem('ptv_tts_enabled') !== '0';
        $('sttmode').value = localStorage.getItem('ptv_stt_mode') || 'pho-small';
        $('confirmSend').checked = localStorage.getItem('ptv_confirm_send') === '1';
        $('replyDelay').value = localStorage.getItem('ptv_reply_delay') || '1';
        if ($('autoGap')) {
            $('autoGap').value = localStorage.getItem('ptv_auto_gap') || '0.7';
            updateAutoGapUI();
        }
        updateReplyDelayUI();
        updateStageAIPill();
        setStageMode(stageMode);
        syncAiSubUI();
        syncStageExpandUI();
        draw();
    }

    function halt() {
        if (ctl) ctl.abort();
        clearTimeout(timer);
        stopReplayMic();
        if (autoPlaying) {
            stopAutoPlay(true);
            return;
        }
        cueGen++;
        cueBusy = false;
        P.hush();
        speakingScriptIdx = -1;
        speakingProgress = 0;
        renderCueControlsUI();
        renderScriptPanel();
    }

    // ===========================
    // SEND & SCRIPT-LOCKED AI PROMPT
    // ===========================
    async function send(fromVoice) {
        const isFromVoice = fromVoice === true;
        clearTimeout(timer);
        const text = $('line').value.trim();
        if (!text || busy) return;
        P.hush();
        P.unlock();

        const c = C();
        const plan = P.planNextScriptTurn(c, text);
        // Nếu sau lượt người vừa nói vẫn còn một lượt người khác (vai phụ / bạn diễn) trước khi đến AI chính -> chờ người thật nói tiếp
        if (plan.hasScript && plan.waitingForNextHuman) {
            const matchedLn = plan.actorMatchedIdx >= 0 ? plan.lines[plan.actorMatchedIdx] : null;
            const humanSpeaker = matchedLn ? (matchedLn.speaker || P.getState().actor || 'Bạn') : (P.getState().actor || 'Bạn');
            c.log.push({ ai: false, speaker: humanSpeaker, role: matchedLn ? matchedLn.role : 'actor', text });
            c.scriptPos = plan.nextHumanIdx;
            $('line').value = '';
            save();
            draw();
            renderScriptPanel(plan.nextHumanIdx);
            status(`🎤 Đã ghi nhận thoại của ${humanSpeaker} — Đến lượt người diễn: ${plan.nextHumanLine.speaker || 'Bạn diễn'}`);
            return;
        }
        // Nếu câu diễn viên khớp một dòng trong kịch bản, cập nhật mốc ngay để khán giả thấy tiến độ
        if (plan.hasScript && plan.actorMatchedIdx >= 0) {
            c.scriptPos = plan.actorMatchedIdx + 1;
            renderScriptPanel(plan.actorMatchedIdx + 1);
        }

        const matchedHumanLn = plan.actorMatchedIdx >= 0 ? plan.lines[plan.actorMatchedIdx] : null;
        const mine = { speaker: matchedHumanLn ? (matchedHumanLn.speaker || P.getState().actor || 'Bạn') : (P.getState().actor || 'Bạn'), role: matchedHumanLn ? matchedHumanLn.role : 'actor', text };
        const reply = { ai: true, speaker: c.name, role: 'ai', text: '…' };
        c.log.push(mine, reply);
        $('line').value = '';
        busy = true;
        draw();
        renderScriptPanel();
        ctl = new AbortController();

        const trainCtx = P.buildTrainingContext(c, text);
        const scriptCtx = P.buildScriptSequencePrompt(c, plan);
        const scopeNote = c.scopeLock && c.contextRef && c.contextRef.trim()
            ? '\nQUY TẮC KHÓA PHẠM VI: CHỈ tập trung diễn và đối thoại theo kịch bản chính (ví dụ Lớp I và Lớp II). Phần tư liệu bối cảnh các lớp khác CHỈ để hiểu cảm xúc, động cơ và điều chỉnh âm điệu — TUYỆT ĐỐI KHÔNG diễn, KHÔNG đọc thoại hay nhảy sang các lớp đó.'
            : '';
        const prompt = `Bạn đang đối diễn bằng giọng nói với diễn viên thật. Nhập vai nhân vật dưới đây, học kỹ cách nói, ngữ cảnh, nhịp điệu và cảm xúc từ dữ liệu huấn luyện để đối đáp thật tự nhiên. Chỉ trả lời lời thoại tiếp theo của nhân vật (không ghi tên nhân vật ở đầu câu; đặt sắc thái cảm xúc/hành động ngắn trong ngoặc đơn như "(thở hổn hển)", "(van lơn)", "(thất vọng)", "(xẵng)" để hệ thống tự điều chỉnh âm điệu giọng nói cho chuẩn), 1 đến 3 câu như văn nói, bằng tiếng Việt trừ khi hồ sơ yêu cầu khác. Lời diễn viên có thể được nhận từ giọng nói nên có lỗi chính tả. Nếu họ nói "dừng diễn" hoặc có vẻ thật sự gặp nguy hiểm hay khủng hoảng, hãy thoát vai và trả lời chân thành.${scopeNote}
Tên: ${c.name}
Hồ sơ: ${c.bio}
Giọng điệu: ${c.voice}
Cảnh: ${c.scene}
${scriptCtx ? '\n' + scriptCtx + '\n' : ''}
Dữ liệu huấn luyện ngữ cảnh & cảm xúc:
${trainCtx || '(Chưa có dữ liệu bổ sung)'}
Bạn diễn: ${P.getState().actor}
Diễn biến:
${c.log.slice(0, -1).slice(-30).map(t => (t.ai ? c.name : 'Diễn viên') + ': ' + t.text).join('\n')}`;

        try {
            const res = await P.askAI(
                prompt, c, text, ctl.signal,
                ({ text: part }) => { reply.text = part; if (C() === c) draw(); },
                isFromVoice, plan
            );
            const out = res.text;
            reply.text = out;
            updateStageAIPill();

            let matchedIdx = -1;
            if (C() === c && c.log.includes(reply)) {
                matchedIdx = resolveSpokenScriptIdx(plan, out, c.strictScript !== false);
                if (matchedIdx >= 0) {
                    c.scriptPos = matchedIdx + 1;
                }
                const speedMsg = res.ms < 1000 ? `${res.ms}ms` : `${(res.ms / 1000).toFixed(2)}s`;
                const pros = c.emotionProsody !== false ? P.analyzeLineProsody(out, c, matchedIdx >= 0 ? plan.lines[matchedIdx] : null) : null;
                const emoTxt = pros ? ` • 🎭 ${pros.emotion}${pros.action ? ' (' + pros.action + ')' : ''}` : '';
                if (matchedIdx >= 0 && plan.lines.length) {
                    const who = plan.lines[matchedIdx].speaker || c.name;
                    status(`⚡ AI phản hồi (${speedMsg}) — Thoại của ${who}${emoTxt}`);
                } else if (plan.hasScript && plan.finished) {
                    status(c.scopeLock
                        ? '🎬 Đã hoàn thành phạm vi Lớp I–II. Bấm "Về đầu kịch bản" để tập lại.'
                        : `🎬 Đã hoàn thành kịch bản! AI đang ứng biến tiếp (${speedMsg}).`);
                } else {
                    status(`⚡ AI phản hồi trong ${speedMsg}${emoTxt}.`);
                }
                speakWithScriptTracking(out, matchedIdx);
            }
        } catch (e) {
            updateStageAIPill();
            if (e && e.name === 'AbortError') {
                c.log = c.log.filter(t => t !== mine && t !== reply);
            } else {
                c.log = c.log.filter(t => t !== mine && t !== reply);
                $('line').value = text;
                status(e.code === 'rate_limited'
                    ? 'Đang quá nhiều lượt, đợi một lát rồi gửi lại.'
                    : e.code === 'not_granted'
                        ? 'Bạn chưa cho phép trang dùng Claude.'
                        : (e.message || 'Chưa có câu trả lời. Bấm Gửi để thử lại.'));
            }
        }
        busy = false;
        save();
        draw();
        renderScriptPanel();
    }

    function playNextScriptLine() {
        if (stageMode === 'auto') {
            if (!autoPlaying || autoPaused) runAutoTurn(true);
            return;
        }
        if (stageMode === 'cue') {
            runCueMainAiTurn();
            return;
        }
        if (busy) return;
        const c = C();
        const plan = P.planNextScriptTurn(c, '');
        if (!plan.hasScript || !plan.expectedAiLine) {
            status('🎬 Đã hết câu thoại của nhân vật AI trong kịch bản. Bấm "Về đầu kịch bản" để diễn lại.');
            return;
        }
        P.hush();
        P.unlock();
        const idx = plan.expectedAiIdx;
        const text = plan.expectedAiLine.text;
        const pros = c.emotionProsody !== false ? P.analyzeLineProsody(text, c, plan.expectedAiLine) : null;
        const emoTxt = pros ? ` • 🎭 ${pros.emotion}${pros.action ? ' (' + pros.action + ')' : ''}` : '';
        c.log.push({ ai: true, speaker: plan.expectedAiLine.speaker || c.name, role: plan.expectedAiLine.role, text });
        c.scriptPos = idx + 1;
        save();
        draw();
        status(`▶️ Đang đọc thoại của ${plan.expectedAiLine.speaker || c.name}${emoTxt}`);
        speakWithScriptTracking(text, idx);
    }

    // ===========================
    // MICROPHONE / LOCAL STT / GEMINI AUDIO
    // ===========================
    const mic = $('mic');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    function syncMicUI() {
        mic.classList.toggle('on', wantMic);
        mic.setAttribute('aria-pressed', wantMic);
        mic.textContent = wantMic ? '🔴 Mic đang bật — Bấm để tắt' : '🎙️ Bật mic nói chuyện với AI';
        $('micmeter').hidden = !wantMic;
        if (!wantMic) $('micfill').style.width = '0%';
    }

    async function checkLocalStt() {
        const st = await P.checkLocalSttStatus();
        localSttAvailable = !!st.available;
        localSttReady = !!st.ready;
        return localSttAvailable;
    }

    function stopReplayMic() {
        if (replayAudio) {
            try { replayAudio.onended = replayAudio.onerror = null; replayAudio.pause(); replayAudio.currentTime = 0; } catch (e) { }
            replayAudio = null;
        }
        const btn = $('stopReplayMic');
        if (btn) btn.hidden = true;
    }

    async function encodeWav16k(chunks, inRate) {
        let total = 0;
        for (const c of chunks) total += c.length;
        const merged = new Float32Array(total);
        let pos = 0;
        for (const c of chunks) { merged.set(c, pos); pos += c.length; }
        const outRate = 16000;
        let samples;
        const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (OAC && total > 0) {
            try {
                const outLen = Math.max(1, Math.ceil((total / inRate) * outRate));
                const oac = new OAC(1, outLen, outRate);
                const ab = oac.createBuffer(1, total, inRate);
                ab.copyToChannel(merged, 0);
                const src = oac.createBufferSource();
                src.buffer = ab;
                const hp = oac.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 85;
                src.connect(hp);
                hp.connect(oac.destination);
                src.start(0);
                const rendered = await oac.startRendering();
                samples = rendered.getChannelData(0);
            } catch (e) { samples = null; }
        }
        if (!samples) {
            const ratio = inRate / outRate, outLen = Math.floor(total / ratio);
            samples = new Float32Array(outLen);
            for (let i = 0; i < outLen; i++) {
                const s0 = Math.floor(i * ratio), s1 = Math.min(total, Math.max(s0 + 1, Math.floor((i + 1) * ratio)));
                let sum = 0;
                for (let j = s0; j < s1; j++) sum += merged[j];
                samples[i] = sum / (s1 - s0);
            }
        }
        let peak = 0;
        for (let i = 0; i < samples.length; i++) { const a = Math.abs(samples[i]); if (a > peak) peak = a; }
        const gain = peak > 0.008 ? Math.min(4.5, 0.88 / peak) : 1;
        const buf = new ArrayBuffer(44 + samples.length * 2), dv = new DataView(buf);
        const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
        ws(0, 'RIFF'); dv.setUint32(4, 36 + samples.length * 2, true); ws(8, 'WAVE');
        ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
        dv.setUint16(22, 1, true); dv.setUint32(24, outRate, true); dv.setUint32(28, outRate * 2, true);
        dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
        ws(36, 'data'); dv.setUint32(40, samples.length * 2, true);
        let o = 44;
        for (let i = 0; i < samples.length; i++) {
            const s = Math.max(-1, Math.min(1, samples[i] * gain));
            dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
            o += 2;
        }
        return new Blob([buf], { type: 'audio/wav' });
    }

    function blobToBase64(blob) {
        return new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(String(fr.result || '').split(',')[1] || '');
            fr.onerror = () => rej(fr.error);
            fr.readAsDataURL(blob);
        });
    }

    async function handleGeminiAudioTurn(wav) {
        const key = (localStorage.getItem('ptv_ai_key') || '').trim();
        if (!key || !key.startsWith('AIza')) {
            status('⚠️ Để dùng "Gemini nghe trực tiếp", hãy dán Google Gemini API Key (AIza...) trong trang Thiết lập & Huấn luyện AI.');
            return;
        }
        const c = C();
        const plan = P.planNextScriptTurn(c, '');
        const scriptCtx = P.buildScriptSequencePrompt(c, plan);
        const trainCtx = P.buildTrainingContext(c, '');
        const b64 = await blobToBase64(wav);
        const m = (localStorage.getItem('ptv_ai_model') || '').trim() || 'gemini-2.5-flash';
        const scopeNote = c.scopeLock && c.contextRef && c.contextRef.trim()
            ? '\nQUY TẮC KHÓA PHẠM VI: CHỈ tập trung diễn và đối thoại trong phạm vi kịch bản chính (Lớp I và Lớp II). Các lớp tham khảo (Lớp III–IX) chỉ dùng để hiểu tâm lý và chọn âm điệu, TUYỆT ĐỐI KHÔNG diễn hay nhảy sang.'
            : '';
        const prompt = `Bạn vừa nghe đoạn ghi âm giọng nói tiếng Việt của bạn diễn (${P.getState().actor || 'Diễn viên'}).
Hãy làm đúng 2 việc và trả về JSON hợp lệ dạng {"heard":"...","reply":"..."}:
1) "heard": chép lại thật chính xác lời bạn diễn vừa nói bằng tiếng Việt chuẩn dấu thanh, bám sát tên nhân vật (${c.name}) và ngữ cảnh. Nếu chỉ là tiếng ồn/không có lời nói, để chuỗi rỗng "".
2) "reply": nhập vai nhân vật ${c.name} để đáp lại 1-3 câu tự nhiên như văn nói (đặt chỉ dẫn cảm xúc ngắn trong ngoặc để hệ thống điều chỉnh âm điệu giọng nói cho chuẩn).${scopeNote}
Hồ sơ nhân vật: ${c.bio}
Giọng điệu: ${c.voice}
Cảnh: ${c.scene}
${scriptCtx ? '\n' + scriptCtx + '\n' : ''}
Dữ liệu huấn luyện: ${trainCtx || '(không có)'}
Diễn biến gần đây:
${c.log.slice(-12).map(t => (t.ai ? c.name : (P.getState().actor || 'Diễn viên')) + ': ' + t.text).join('\n')}`;
        busy = true;
        status('✨ Gemini đang nghe trực tiếp giọng nói của bạn…');
        const t0 = performance.now();
        try {
            const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(key), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'audio/wav', data: b64 } }] }],
                    generationConfig: { responseMimeType: 'application/json' }
                })
            });
            const ms = Math.round(performance.now() - t0);
            if (!res.ok) throw new Error('Gemini API lỗi (HTTP ' + res.status + ')');
            const j = await res.json();
            const raw = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts
                ? j.candidates[0].content.parts.map(p => p.text || '').join('').trim() : '';
            const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, ''));
            const heard = (parsed.heard || '').trim(), rep = (parsed.reply || '').trim();
            P.recordAIMetric({ ok: true, status: 'active', provider: 'Google Gemini Audio', model: m, ms, source: 'live' });
            updateStageAIPill();
            if (!heard) {
                status('🎙️ Mic đang bật — Chưa nghe rõ lời nói, bạn nói lại nhé.');
                return;
            }
            if ($('confirmSend').checked) {
                $('line').value = heard;
                status('✏️ Đã nghe: "' + heard + '" — chỉnh lại nếu cần rồi bấm Gửi lời thoại.');
                return;
            }
            const refinedPlan = P.planNextScriptTurn(c, heard);
            if (refinedPlan.waitingForNextHuman) {
                const matchedLn = refinedPlan.actorMatchedIdx >= 0 ? refinedPlan.lines[refinedPlan.actorMatchedIdx] : null;
                const humanSpeaker = matchedLn ? (matchedLn.speaker || P.getState().actor || 'Bạn') : (P.getState().actor || 'Bạn');
                c.log.push({ ai: false, speaker: humanSpeaker, role: matchedLn ? matchedLn.role : 'actor', text: heard });
                c.scriptPos = refinedPlan.nextHumanIdx;
                save();
                draw();
                renderScriptPanel(refinedPlan.nextHumanIdx);
                status(`🎤 Đã ghi nhận thoại của ${humanSpeaker} — Đến lượt người diễn: ${refinedPlan.nextHumanLine.speaker || 'Bạn diễn'}`);
                return;
            }
            const matchedIdx = resolveSpokenScriptIdx(refinedPlan, rep, c.strictScript !== false);
            if (matchedIdx >= 0) c.scriptPos = matchedIdx + 1;
            else if (refinedPlan.actorMatchedIdx >= 0) c.scriptPos = refinedPlan.actorMatchedIdx + 1;

            const matchedLn = refinedPlan.actorMatchedIdx >= 0 ? refinedPlan.lines[refinedPlan.actorMatchedIdx] : null;
            c.log.push({ ai: false, speaker: matchedLn ? (matchedLn.speaker || P.getState().actor || 'Bạn') : (P.getState().actor || 'Bạn'), role: matchedLn ? matchedLn.role : 'actor', text: heard }, { ai: true, speaker: c.name, role: 'ai', text: rep || '…' });
            save();
            draw();
            renderScriptPanel();
            if (rep) {
                const who = matchedIdx >= 0 && refinedPlan.lines[matchedIdx] ? (refinedPlan.lines[matchedIdx].speaker || c.name) : '';
                status(`⚡ Gemini phản hồi (${(ms / 1000).toFixed(2)}s)` + (who ? ` — Thoại của ${who}` : ''));
                speakWithScriptTracking(rep, matchedIdx);
            }
        } catch (e) {
            P.recordAIMetric({ ok: false, status: 'error', provider: 'Google Gemini Audio', model: m, ms: Math.round(performance.now() - t0), source: 'live', detail: e.message });
            updateStageAIPill();
            status('Lỗi Gemini nghe trực tiếp: ' + (e.message || e));
        } finally {
            busy = false;
            renderScriptPanel();
        }
    }

    async function transcribeLocalChunks(chunks, sampleRate) {
        if (!chunks.length || sttBusy) return;
        sttBusy = true;
        status('🎙️ Đang nhận diện lời bạn nói…');
        try {
            const wav = await encodeWav16k(chunks, sampleRate);
            stopReplayMic();
            if (lastMicUrl) { try { URL.revokeObjectURL(lastMicUrl); } catch (e) { } }
            lastMicUrl = URL.createObjectURL(wav);
            $('replayMic').hidden = false;

            if ($('sttmode').value === 'gemini-audio') {
                await handleGeminiAudioTurn(wav);
                return;
            }
            const sttNames = [C().name, P.getState().actor].filter(Boolean).join('|');
            const r = await fetch(P.apiUrl('/api/stt'), {
                method: 'POST',
                headers: { 'Content-Type': 'audio/wav', 'X-STT-Names': encodeURIComponent(sttNames) },
                body: wav
            });
            const j = await r.json().catch(() => ({}));
            if (r.status === 503) {
                status('⏳ ' + (j.error || 'Đang tải mô hình nhận giọng nói tiếng Việt, vui lòng chờ chút rồi nói lại…'));
                return;
            }
            if (!r.ok) {
                status('Lỗi nhận diện giọng nói: ' + (j.error || ('HTTP ' + r.status)));
                return;
            }
            const txt = (j.text || '').trim();
            if (txt) {
                $('line').value = ($('line').value + ' ' + txt).trim();
                if ($('confirmSend').checked) {
                    status('✏️ Đã nghe: "' + txt + '" — bạn có thể sửa chữ trong ô rồi bấm Gửi lời thoại.');
                    $('line').focus();
                } else {
                    status('🎙️ Nghe được: "' + txt + '"');
                    await send(true);
                }
            } else if (wantMic && !busy && !P.talking()) {
                status('🎙️ Mic đang bật — Cứ nói tự nhiên, tôi vẫn đang nghe…');
            }
        } catch (e) {
            status('Không kết nối được bộ nhận giọng nói cục bộ. Hãy đảm bảo máy chủ cục bộ đang chạy.');
        } finally {
            sttBusy = false;
        }
    }

    function attachLocalVad() {
        const ac = P.getActx();
        if (!ac || !micSrc || vadProc) return;
        vadSpeaking = false; vadChunks = []; vadPreRoll = [];
        vadProc = ac.createScriptProcessor(4096, 1, 1);
        vadGain = ac.createGain();
        vadGain.gain.value = 0;
        vadProc.onaudioprocess = ev => {
            if (!wantMic) return;
            const inp = ev.inputBuffer.getChannelData(0);
            if (deaf() || sttBusy) {
                vadSpeaking = false; vadChunks = []; vadPreRoll = [];
                return;
            }
            let s = 0;
            for (let i = 0; i < inp.length; i++) s += inp[i] * inp[i];
            const rms = Math.sqrt(s / inp.length);
            const copy = new Float32Array(inp);
            const now = Date.now();
            if (rms > 0.015) {
                if (!vadSpeaking) {
                    vadSpeaking = true;
                    vadStartAt = now;
                    vadChunks = vadPreRoll.slice();
                    status('🎙️ Đang nghe giọng bạn…');
                }
                vadLastVoice = now;
                vadChunks.push(copy);
            } else if (vadSpeaking) {
                vadChunks.push(copy);
                if (now - vadLastVoice >= replyDelayMs() || now - vadStartAt >= 18000) {
                    const seg = vadChunks;
                    const durMs = now - vadStartAt;
                    vadSpeaking = false; vadChunks = []; vadPreRoll = [];
                    if (durMs >= 350) transcribeLocalChunks(seg, ac.sampleRate);
                    else if (wantMic && !busy && !P.talking()) status('🎙️ Mic đang bật — Cứ nói tự nhiên…');
                }
            } else {
                vadPreRoll.push(copy);
                if (vadPreRoll.length > 6) vadPreRoll.shift();
            }
        };
        micSrc.connect(vadProc);
        vadProc.connect(vadGain);
        vadGain.connect(ac.destination);
    }

    async function startMicStream(useLocalVad) {
        if (micStream) {
            if (useLocalVad && !vadProc) attachLocalVad();
            return true;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            status('Trình duyệt không hỗ trợ truy cập Micro.');
            return false;
        }
        try {
            micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
            const ac = P.getActx();
            if (ac) {
                micSrc = ac.createMediaStreamSource(micStream);
                micAnalyser = ac.createAnalyser();
                micAnalyser.fftSize = 256;
                micBuf = new Uint8Array(micAnalyser.fftSize);
                micSrc.connect(micAnalyser);
                const drawLvl = () => {
                    if (!wantMic || !micAnalyser || !micBuf) return;
                    micAnalyser.getByteTimeDomainData(micBuf);
                    let s = 0;
                    for (let i = 0; i < micBuf.length; i++) { const v = (micBuf[i] - 128) / 128; s += v * v; }
                    const pct = Math.min(100, Math.round(Math.sqrt(s / micBuf.length) * 320));
                    $('micfill').style.width = pct + '%';
                    micRaf = requestAnimationFrame(drawLvl);
                };
                drawLvl();
                if (useLocalVad) attachLocalVad();
            }
            return true;
        } catch (e) {
            status('Không truy cập được micro (' + (e.name || e.message) + '). Hãy cho phép quyền Micro trên trình duyệt rồi thử lại.');
            return false;
        }
    }

    function stopMicStream(flushVad) {
        const ac = P.getActx();
        const pendingSeg = flushVad && vadSpeaking && vadChunks.length ? vadChunks.slice() : null;
        vadSpeaking = false; vadChunks = []; vadPreRoll = [];
        cancelAnimationFrame(micRaf); micRaf = 0;
        if (vadProc) { try { vadProc.onaudioprocess = null; vadProc.disconnect(); } catch (e) { } vadProc = null; }
        if (vadGain) { try { vadGain.disconnect(); } catch (e) { } vadGain = null; }
        if (micSrc) { try { micSrc.disconnect(); } catch (e) { } micSrc = null; }
        if (micAnalyser) { try { micAnalyser.disconnect(); } catch (e) { } micAnalyser = null; }
        if (micStream) { try { micStream.getTracks().forEach(t => t.stop()); } catch (e) { } micStream = null; }
        $('micfill').style.width = '0%';
        if (pendingSeg && ac) transcribeLocalChunks(pendingSeg, ac.sampleRate);
    }

    function flushVoiceAndSend() {
        clearTimeout(timer);
        if (pendingInterim) {
            $('line').value = ($('line').value + ' ' + pendingInterim).trim();
            pendingInterim = '';
        }
        if ($('line').value.trim() && !busy) send(true);
    }

    function startWebMic() {
        if (!SR || !wantMic) return;
        clearTimeout(srTimer);
        try {
            if (sr) { try { sr.onend = sr.onerror = sr.onresult = sr.onstart = null; sr.abort(); } catch (e) { } }
            const r = new SR();
            r.lang = 'vi-VN';
            r.continuous = true;
            r.interimResults = true;
            r.maxAlternatives = 1;
            r.onstart = () => {
                listening = true;
                syncMicUI();
                if (!busy && !P.talking() && !pendingInterim) {
                    status(location.protocol === 'file:'
                        ? '🎙️ Mic đang bật (lưu ý: nên mở qua http://localhost:8765/ để nhận giọng nói ổn định nhất).'
                        : '🎙️ Mic đang bật — Cứ nói tự nhiên, ngừng ~1 giây nhân vật sẽ tự trả lời.');
                }
            };
            r.onspeechstart = () => { if (!deaf()) status('🎙️ Đang nghe giọng bạn…'); };
            r.onresult = e => {
                if (deaf()) return;
                netErrCount = 0;
                let interim = '', finalTxt = '';
                for (let i = e.resultIndex; i < e.results.length; i++) {
                    const res = e.results[i];
                    const txt = res[0] ? res[0].transcript : '';
                    if (res.isFinal) finalTxt += ' ' + txt;
                    else interim += txt;
                }
                if (finalTxt.trim()) {
                    pendingInterim = '';
                    $('line').value = ($('line').value + ' ' + finalTxt.trim()).trim();
                    status('🎙️ Đã nghe: "' + $('line').value + '" — chuẩn bị trả lời…');
                    clearTimeout(timer);
                    timer = setTimeout(flushVoiceAndSend, replyDelayMs());
                } else if (interim.trim()) {
                    pendingInterim = interim.trim();
                    status('🎙️ Nghe được: ' + pendingInterim);
                    clearTimeout(timer);
                    timer = setTimeout(flushVoiceAndSend, Math.round(replyDelayMs() * 1.4));
                }
            };
            r.onerror = e => {
                const err = e && e.error;
                if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
                    wantMic = false; listening = false; clearTimeout(srTimer); stopMicStream(); syncMicUI();
                    status('Không mở được micro (' + err + '). Hãy cho phép quyền Micro trên thanh địa chỉ rồi thử lại.');
                    return;
                }
                if (err === 'network') {
                    netErrCount++;
                    if (netErrCount >= 2) {
                        status('⚠️ Trình duyệt báo lỗi mạng khi nhận diện giọng nói. Hãy mở qua http://localhost:8765/ để dùng PhoWhisper cục bộ.');
                    }
                    return;
                }
                if (err === 'language-not-supported') status('Trình duyệt không hỗ trợ nhận giọng tiếng Việt (vi-VN).');
            };
            r.onend = () => {
                listening = false;
                if ((pendingInterim || $('line').value.trim()) && !busy && !deaf()) {
                    clearTimeout(timer);
                    timer = setTimeout(flushVoiceAndSend, 250);
                }
                if (wantMic) {
                    clearTimeout(srTimer);
                    const delay = netErrCount >= 2 ? 2500 : 250;
                    srTimer = setTimeout(() => { if (wantMic && !listening) startWebMic(); }, delay);
                } else {
                    syncMicUI();
                }
            };
            sr = r;
            r.start();
        } catch (e) {
            if (wantMic) {
                clearTimeout(srTimer);
                srTimer = setTimeout(() => { if (wantMic && !listening) startWebMic(); }, 500);
            }
        }
    }

    function stopAllMic(sendPending) {
        wantMic = false;
        clearTimeout(srTimer);
        clearTimeout(timer);
        listening = false;
        stopMicStream(sendPending && localSttAvailable);
        if (micUsingClaude && d) {
            try { d.stop().then(() => { if (sendPending) flushVoiceAndSend(); }); } catch (e) { }
        } else {
            if (sr) { try { sr.onend = sr.onerror = null; sr.stop(); } catch (e) { } sr = null; }
            if (sendPending && !localSttAvailable) flushVoiceAndSend();
        }
        syncMicUI();
        if (!sendPending || (!localSttAvailable && !$('line').value.trim())) {
            status('Đã tắt mic. Bấm lại nút mic bất cứ lúc nào để nói chuyện tiếp.');
        }
    }

    // ===========================
    // EVENT BINDINGS
    // ===========================
    $('pick').onchange = () => {
        halt();
        const st = P.getState();
        st.i = +$('pick').value;
        const cur = C();
        if (cur && cur.presetKey === 'ctd_danthiem' && (!st.actor || P.stripAccents(st.actor).includes('dan thiem'))) {
            st.actor = 'Vũ Như Tô';
        } else if (cur && cur.presetKey === 'ctd_vunhuto' && (!st.actor || P.stripAccents(st.actor).includes('vu nhu to'))) {
            st.actor = 'Đan Thiềm';
        } else if (cur && cur.presetKey === 'ctd_nguyenvu' && (!st.actor || P.stripAccents(st.actor).includes('nguyen vu'))) {
            st.actor = 'Vũ Như Tô';
        }
        save();
        loadStageUI();
        P.getServerVoiceProfiles();
    };

    $('send').onclick = () => send(false);
    $('stop').onclick = halt;
    $('line').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(false); } };

    (() => {
        const b = $('reset'), label = b.textContent;
        let t;
        b.onclick = () => {
            if (b.textContent === label) {
                b.textContent = 'Bấm lần nữa để xác nhận';
                t = setTimeout(() => { b.textContent = label; }, 3000);
            } else {
                clearTimeout(t);
                b.textContent = label;
                halt();
                C().log = [];
                C().scriptPos = 0;
                save();
                draw();
                renderScriptPanel(0);
                status('↺ Đã đặt lại buổi diễn và đưa kịch bản về đầu.');
            }
        };
    })();

    // Mode Switcher & Self-Performance bindings
    if ($('modeHuman')) $('modeHuman').onclick = () => setStageMode('human');
    if ($('modeAuto')) $('modeAuto').onclick = () => setStageMode('auto');
    if ($('modeCue')) $('modeCue').onclick = () => setStageMode('cue');
    if ($('cueNext')) $('cueNext').onclick = () => runCueMainAiTurn();
    if ($('cueStop')) {
        $('cueStop').onclick = () => {
            cueGen++;
            cueBusy = false;
            P.hush();
            speakingScriptIdx = -1;
            speakingProgress = 0;
            renderCueControlsUI();
            renderScriptPanel();
            status('⏹️ Đã dừng đọc lời thoại AI chính.');
        };
    }
    if ($('cueRestart')) {
        $('cueRestart').onclick = () => {
            cueGen++;
            cueBusy = false;
            P.hush();
            speakingScriptIdx = -1;
            speakingProgress = 0;
            C().scriptPos = 0;
            save();
            renderCueControlsUI();
            renderScriptPanel(0);
            status('↺ Đã đưa về câu thoại đầu tiên của AI chính.');
        };
    }
    window.addEventListener('keydown', e => {
        if (stageMode !== 'cue') return;
        if (!(e.code === 'Space' || e.key === ' ')) return;
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        const t = document.activeElement;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
        e.preventDefault();
        const now = Date.now();
        if (now - lastSpaceAt < 450) return;
        lastSpaceAt = now;
        runCueMainAiTurn();
    });
    if ($('autoStart')) {
        $('autoStart').onclick = () => {
            if (autoPlaying && !autoPaused) pauseAutoPlay();
            else runAutoTurn(false);
        };
    }
    if ($('autoStep')) {
        $('autoStep').onclick = () => {
            if (!autoPlaying || autoPaused) runAutoTurn(true);
        };
    }
    if ($('autoStop')) {
        $('autoStop').onclick = () => {
            stopAutoPlay(true);
            status('⏹️ Đã dừng phần tự trình diễn.');
        };
    }
    if ($('autoRestart')) {
        $('autoRestart').onclick = () => {
            stopAutoPlay(false);
            C().log = [];
            C().scriptPos = 0;
            save();
            draw();
            renderScriptPanel(0);
            runAutoTurn(false);
        };
    }
    if ($('autoGap')) {
        $('autoGap').oninput = () => {
            updateAutoGapUI();
            try { localStorage.setItem('ptv_auto_gap', $('autoGap').value); } catch (e) { }
        };
    }

    $('playNextScriptLine').onclick = playNextScriptLine;
    $('resetScriptPos').onclick = () => {
        stopAutoPlay(false);
        halt();
        C().scriptPos = 0;
        save();
        renderCueControlsUI();
        renderScriptPanel(0);
        status('↺ Đã đưa kịch bản về đầu.');
    };
    $('strictScriptStage').onchange = () => {
        C().strictScript = $('strictScriptStage').checked;
        save();
        status(C().strictScript ? '🔒 Đã bật chế độ bám sát lời thoại & trình tự kịch bản.' : '🔓 Đã chuyển sang chế độ ứng biến linh hoạt theo kịch bản.');
    };

    $('tts').onchange = () => { try { localStorage.setItem('ptv_tts_enabled', $('tts').checked ? '1' : '0'); } catch (e) { } };
    $('confirmSend').onchange = () => { try { localStorage.setItem('ptv_confirm_send', $('confirmSend').checked ? '1' : '0'); } catch (e) { } };
    $('replyDelay').oninput = () => {
        updateReplyDelayUI();
        try { localStorage.setItem('ptv_reply_delay', $('replyDelay').value); } catch (e) { }
    };

    $('replayMic').onclick = () => {
        if (!lastMicUrl) return;
        P.hush();
        const a = new Audio(lastMicUrl);
        replayAudio = a;
        $('stopReplayMic').hidden = false;
        a.onended = a.onerror = () => { if (replayAudio === a) stopReplayMic(); };
        a.play().catch(() => { if (replayAudio === a) stopReplayMic(); });
    };
    $('stopReplayMic').onclick = () => { stopReplayMic(); status('⏹️ Đã dừng phát đoạn âm thanh nghe lại.'); };

    $('sttmode').onchange = async () => {
        const v = $('sttmode').value;
        try { localStorage.setItem('ptv_stt_mode', v); } catch (e) { }
        if (v === 'gemini-audio') {
            const key = (localStorage.getItem('ptv_ai_key') || '').trim();
            if (!key || !key.startsWith('AIza')) {
                status('✨ Đã chọn "Gemini nghe trực tiếp". Hãy dán Gemini API Key (AIza...) trong trang Thiết lập & Huấn luyện AI.');
            } else {
                status('✨ Đã chuyển sang chế độ Gemini nghe trực tiếp giọng nói + đối đáp!');
            }
            return;
        }
        if (localSttAvailable) {
            const label = v === 'pho-tiny' ? 'PhoWhisper Tiny (siêu nhanh)' : v === 'pho-medium' ? 'PhoWhisper Medium (chính xác cao)' : 'PhoWhisper Small (nhanh)';
            status('⏳ Đang chuyển mô hình cục bộ sang ' + label + '…');
            try {
                const r = await fetch(P.apiUrl('/api/stt/model'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model_key: v }) });
                const j = await r.json();
                localSttReady = !!j.ready;
                if (localSttReady) status('✅ Đã sẵn sàng mô hình ' + label + '!');
                else {
                    const poll = setInterval(async () => {
                        await checkLocalStt();
                        if (localSttReady) { clearInterval(poll); status('✅ Đã tải xong mô hình ' + label + '!'); }
                    }, 2000);
                }
            } catch (e) { }
        }
    };

    mic.onclick = async () => {
        if (wantMic) { stopAllMic(true); return; }
        P.hush();
        P.unlock();
        pendingInterim = '';
        netErrCount = 0;
        if (micUsingClaude && d) {
            wantMic = true;
            syncMicUI();
            try {
                await d.start(lang ? { language: lang } : undefined);
                status('🎙️ Mic đang luôn bật — Cứ nói tự nhiên, ngừng một chút nhân vật sẽ đáp.');
            } catch (e) {
                if (e.code === 'unavailable' && lang) { lang = null; wantMic = false; syncMicUI(); status('Bấm mic lần nữa để thử ngôn ngữ mặc định.'); }
                else { wantMic = false; syncMicUI(); status('Không mở được mic. Hãy kiểm tra quyền micro của trình duyệt.'); }
            }
            return;
        }
        await checkLocalStt();
        const useGeminiAudio = $('sttmode').value === 'gemini-audio';
        if (localSttAvailable || useGeminiAudio) {
            wantMic = true;
            listening = true;
            syncMicUI();
            const ok = await startMicStream(true);
            if (!ok) { wantMic = false; listening = false; syncMicUI(); return; }
            status(useGeminiAudio
                ? '✨ Mic đang bật (Gemini nghe trực tiếp + đối đáp). Cứ nói tự nhiên!'
                : localSttReady
                    ? '🎙️ Mic đang bật (PhoWhisper tiếng Việt cục bộ). Cứ nói tự nhiên, ngừng một chút nhân vật sẽ đáp!'
                    : '🎙️ Mic đang bật — Đang nạp mô hình nhận giọng tiếng Việt (vài giây)…');
            return;
        }
        if (!SR) {
            status('Trình duyệt này chưa hỗ trợ nhận diện giọng nói trực tiếp. Hãy chạy "Chạy Phòng Tập Vai.bat" hoặc dùng Chrome/Edge.');
            return;
        }
        wantMic = true;
        syncMicUI();
        const ok = await startMicStream(false);
        if (!ok) { wantMic = false; syncMicUI(); return; }
        startWebMic();
    };

    // Đồng bộ trực tiếp nếu người dùng mở song song trang Thiết lập ở tab khác
    window.addEventListener('storage', ev => {
        if (ev.key === 'ptv_show_ai_sub') {
            showAiSub = localStorage.getItem('ptv_show_ai_sub') === '1';
            syncAiSubUI();
            return;
        }
        if (ev.key === 'ptv' || ev.key === 'ptv_ai_metrics' || ev.key === 'ptv_ai_provider' || ev.key === 'ptv_tts_enabled' || ev.key === 'ptv_stt_mode' || ev.key === 'ptv_reply_delay') {
            P.reloadState();
            loadStageUI();
            P.getServerVoiceProfiles();
        }
    });

    setInterval(() => {
        if (P.talking()) P.setLastTalk(Date.now());
        if (stageMode === 'auto') {
            $('badge').textContent = autoPlaying && !autoPaused
                ? (autoCurrentSpeaker ? `🎬 ${autoCurrentSpeaker}` : '🎬 Tự trình diễn')
                : autoPaused ? '⏸️ Tạm dừng' : 'Sẵn sàng';
        } else if (stageMode === 'cue') {
            $('badge').textContent = P.talking() ? `🔊 ${C().name || 'AI chính'}` : 'Chỉ AI chính';
        } else {
            $('badge').textContent = busy ? 'Đang nghĩ…' : P.talking() ? 'Đang nói' : wantMic ? 'Đang nghe bạn' : 'Sẵn sàng';
        }
    }, 200);

    // ===========================
    // LAUNCHER: CHẠY PHÒNG TẬP VAI.BAT
    // ===========================
    let batPollTimer = null;
    let batFallbackTimer = null;
    let batLastPath = '';

    function inferBatPath(serverPath) {
        if (serverPath && typeof serverPath === 'string' && serverPath.trim()) {
            batLastPath = serverPath.trim();
            return batLastPath;
        }
        if (batLastPath) return batLastPath;
        if (location.protocol === 'file:') {
            try {
                let p = decodeURIComponent(location.pathname || '');
                if (/^\/[a-zA-Z]:/.test(p)) p = p.slice(1);
                const dir = p.replace(/\/[^/]*$/, '').replace(/\//g, '\\');
                if (dir) return dir + '\\Chạy Phòng Tập Vai.bat';
            } catch (e) { }
        }
        return 'Chạy Phòng Tập Vai.bat';
    }

    function formatBatCmd(path) {
        return '"' + String(path || 'Chạy Phòng Tập Vai.bat') + '"';
    }

    function updateRunBatBtnState(isRunning) {
        const btn = $('runBatBtn');
        if (!btn) return;
        btn.classList.toggle('is-running', !!isRunning);
        if (isRunning) {
            btn.textContent = '🟢 Chạy Phòng Tập Vai.bat';
            btn.title = 'Máy chủ cục bộ đang chạy (localhost:8765). Bấm để mở hoặc khởi động lại "Chạy Phòng Tập Vai.bat".';
        } else {
            btn.textContent = '🚀 Chạy Phòng Tập Vai.bat';
            btn.title = 'Khởi chạy "Chạy Phòng Tập Vai.bat" để bật máy chủ cục bộ (localhost:8765, PhoWhisper & VieNeu-TTS)';
        }
    }

    async function pingLocalServerHealth(timeoutMs = 1800) {
        const ctl = new AbortController();
        const tid = setTimeout(() => ctl.abort(), timeoutMs);
        try {
            const r = await fetch(P.apiUrl('/api/health'), { cache: 'no-store', signal: ctl.signal });
            clearTimeout(tid);
            if (!r.ok) return { ok: false, data: null };
            const data = await r.json();
            if (data && data.bat_path) batLastPath = data.bat_path;
            return { ok: true, data };
        } catch (e) {
            clearTimeout(tid);
            return { ok: false, data: null };
        }
    }

    function clearBatTimers() {
        if (batPollTimer) { clearTimeout(batPollTimer); batPollTimer = null; }
        if (batFallbackTimer) { clearTimeout(batFallbackTimer); batFallbackTimer = null; }
    }

    function triggerBatProtocol() {
        const a = document.createElement('a');
        a.href = 'phongtapvai://start';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { try { a.remove(); } catch (e) { } }, 100);
    }

    function pollServerUntilOnline({ waitFirstMs = 0, maxWaitMs = 25000, onTick, onReady, onTimeout } = {}) {
        clearTimeout(batPollTimer);
        batPollTimer = null;
        const startAt = Date.now();
        const tick = async () => {
            const res = await pingLocalServerHealth(1600);
            if (res.ok) {
                clearBatTimers();
                updateRunBatBtnState(true);
                if (typeof onReady === 'function') onReady(res.data);
                runStageHealthCheck(true);
                checkLocalStt();
                return;
            }
            const elapsed = Date.now() - startAt;
            if (elapsed >= maxWaitMs) {
                batPollTimer = null;
                if (typeof onTimeout === 'function') onTimeout();
                return;
            }
            if (typeof onTick === 'function') onTick(elapsed);
            batPollTimer = setTimeout(tick, 1000);
        };
        if (waitFirstMs > 0) batPollTimer = setTimeout(tick, waitFirstMs);
        else tick();
    }

    function closeBatModal() {
        const modal = $('batLauncherModal');
        if (modal) modal.hidden = true;
    }

    function addModalBtn(parent, label, cls, onClick) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls || 'sm soft';
        b.textContent = label;
        b.onclick = onClick;
        parent.appendChild(b);
        return b;
    }

    async function restartServerViaBat() {
        const btn = $('runBatBtn');
        if (btn) btn.disabled = true;
        openBatModal('restarting', {});
        status('🔄 Đang gửi yêu cầu khởi động lại bằng "Chạy Phòng Tập Vai.bat"…');
        try {
            const r = await fetch(P.apiUrl('/api/server/run-bat'), { method: 'POST' });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.ok) {
                openBatModal('fallback', {
                    note: 'Không khởi động lại được qua API: ' + (j.error || ('HTTP ' + r.status))
                });
                status('⚠️ Không khởi động lại được qua API cục bộ.');
                return;
            }
            if (j.bat_path) batLastPath = j.bat_path;
            updateRunBatBtnState(false);
            pollServerUntilOnline({
                waitFirstMs: 2500,
                maxWaitMs: 30000,
                onReady: data => {
                    openBatModal('running', { data, restarted: true });
                    status('✅ Đã khởi động lại "Chạy Phòng Tập Vai.bat" thành công!');
                    P.showToast('Đã khởi động lại máy chủ cục bộ!');
                },
                onTimeout: () => {
                    openBatModal('fallback', {
                        note: 'Đã yêu cầu khởi động lại nhưng chưa thấy máy chủ phản hồi sau 30 giây. Bạn có thể chạy thủ công file bên dưới.'
                    });
                    status('⚠️ Chưa thấy máy chủ cục bộ phản hồi sau khi khởi động lại.');
                }
            });
        } catch (e) {
            openBatModal('fallback', {
                note: 'Lỗi kết nối khi yêu cầu khởi động lại: ' + (e.message || e)
            });
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    function openBatModal(mode, info = {}) {
        const modal = $('batLauncherModal');
        const title = $('batModalTitle');
        const desc = $('batModalDesc');
        const cmdText = $('batCmdText');
        const actions = $('batModalActions');
        if (!modal || !title || !desc || !actions) return;

        const batPath = inferBatPath(info.data && info.data.bat_path);
        if (cmdText) cmdText.textContent = formatBatCmd(batPath);
        desc.textContent = '';
        actions.textContent = '';

        const addP = (txt, cls) => {
            const p = document.createElement('p');
            if (cls) p.className = cls;
            p.textContent = txt;
            desc.appendChild(p);
            return p;
        };

        if (mode === 'running') {
            const data = info.data || {};
            title.textContent = info.restarted ? '✅ Đã khởi động lại Phòng Tập Vai.bat' : '🟢 Máy chủ cục bộ đang chạy';
            const vnState = data.vieneu_ready ? 'Sẵn sàng' : (data.vieneu_loading ? 'Đang nạp…' : 'Chưa sẵn sàng');
            const sttState = data.stt_ready ? 'Sẵn sàng' : (data.stt_loading ? 'Đang nạp…' : 'Chưa sẵn sàng');
            addP(`Trạng thái localhost:8765 — VieNeu-TTS: ${vnState} • PhoWhisper STT: ${sttState}.`, 'bat-note ok');
            if (location.protocol === 'file:') {
                addP('Bạn đang mở trang bằng đường dẫn file://. Hãy mở http://localhost:8765/ để dùng đầy đủ mic PhoWhisper cục bộ & giọng đọc VieNeu-TTS.');
                addModalBtn(actions, '🌐 Mở http://localhost:8765/', 'main sm', () => {
                    window.location.href = 'http://localhost:8765/';
                });
            } else {
                addP('Trang hiện đã kết nối trực tiếp với http://localhost:8765/. Bạn có thể khởi động lại "Chạy Phòng Tập Vai.bat" bất cứ lúc nào nếu cần nạp lại máy chủ.');
            }
            addModalBtn(actions, '🔄 Khởi động lại "Chạy Phòng Tập Vai.bat"', 'sm', restartServerViaBat);
            addModalBtn(actions, 'Đóng', 'sm soft', closeBatModal);
        } else if (mode === 'restarting') {
            title.textContent = '🔄 Đang khởi động lại…';
            addP('Đang giải phóng cổng 8765 và chạy lại "Chạy Phòng Tập Vai.bat". Hộp thoại sẽ tự cập nhật ngay khi máy chủ sẵn sàng.');
        } else if (mode === 'launching') {
            title.textContent = '🚀 Đang gọi "Chạy Phòng Tập Vai.bat"…';
            addP('Trình duyệt đang kích hoạt giao thức phongtapvai://start để mở file batch cục bộ. Nếu có hộp thoại xác nhận của trình duyệt, hãy bấm "Mở".');
        } else {
            title.textContent = '🚀 Khởi chạy "Chạy Phòng Tập Vai.bat"';
            if (info.note) addP(info.note, 'bat-note');
            addP('Chưa phát hiện máy chủ cục bộ phản hồi sau khi kích hoạt. Bạn làm theo 1 trong 2 cách sau:');
            const ol = document.createElement('ol');
            ol.className = 'bat-steps';
            const li1 = document.createElement('li');
            li1.textContent = 'Nếu trình duyệt vừa hiện hộp thoại hỏi mở ứng dụng (phongtapvai://), hãy bấm "Mở" (và tích "Luôn cho phép" để lần sau chạy ngay).';
            const li2 = document.createElement('li');
            li2.textContent = 'Nếu chưa có hộp thoại nào, hãy chạy 1 lần file "Cài nút chạy từ trình duyệt.bat" trong thư mục Tap Vai, hoặc chạy trực tiếp lệnh bên dưới.';
            ol.append(li1, li2);
            desc.appendChild(ol);
            addModalBtn(actions, '🔁 Thử kích hoạt lại', 'main sm', () => {
                triggerBatProtocol();
                status('🚀 Đã gửi lại tín hiệu mở "Chạy Phòng Tập Vai.bat"…');
                pollServerUntilOnline({
                    maxWaitMs: 25000,
                    onReady: data => {
                        openBatModal('running', { data });
                        status('✅ Máy chủ cục bộ đã khởi động xong!');
                        P.showToast('Máy chủ cục bộ đã sẵn sàng!');
                    }
                });
            });
            addModalBtn(actions, '🩺 Kiểm tra kết nối', 'sm', async () => {
                const res = await pingLocalServerHealth(2000);
                if (res.ok) {
                    updateRunBatBtnState(true);
                    openBatModal('running', { data: res.data });
                    runStageHealthCheck(true);
                    checkLocalStt();
                } else {
                    P.showToast('Chưa thấy máy chủ localhost:8765 hoạt động.');
                }
            });
            addModalBtn(actions, 'Đóng', 'sm soft', closeBatModal);
        }

        modal.hidden = false;
    }

    async function handleRunBatClick() {
        const btn = $('runBatBtn');
        if (btn) btn.disabled = true;
        try {
            const health = await pingLocalServerHealth(1600);
            if (health.ok) {
                updateRunBatBtnState(true);
                openBatModal('running', { data: health.data });
                return;
            }
            updateRunBatBtnState(false);
            clearBatTimers();
            triggerBatProtocol();
            status('🚀 Đang khởi chạy "Chạy Phòng Tập Vai.bat"…');
            batFallbackTimer = setTimeout(() => {
                openBatModal('fallback', {});
            }, 3500);
            pollServerUntilOnline({
                waitFirstMs: 800,
                maxWaitMs: 25000,
                onReady: data => {
                    openBatModal('running', { data });
                    status('✅ "Chạy Phòng Tập Vai.bat" đã khởi động máy chủ thành công!');
                    P.showToast('Đã kết nối localhost:8765!');
                },
                onTimeout: () => {
                    const modal = $('batLauncherModal');
                    if (modal && modal.hidden) openBatModal('fallback', {});
                }
            });
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    if ($('runBatBtn')) $('runBatBtn').onclick = handleRunBatClick;
    if ($('batModalClose')) $('batModalClose').onclick = closeBatModal;
    if ($('batLauncherModal')) {
        $('batLauncherModal').addEventListener('click', ev => {
            if (ev.target === $('batLauncherModal')) closeBatModal();
        });
    }
    if ($('toggleSub')) {
        $('toggleSub').onclick = () => {
            showAiSub = !showAiSub;
            try { localStorage.setItem('ptv_show_ai_sub', showAiSub ? '1' : '0'); } catch (e) { }
            syncAiSubUI();
            $('toggleSub').blur();
        };
    }
    if ($('expandStage')) {
        $('expandStage').onclick = () => {
            setStageExpanded(!stageExpanded);
            $('expandStage').blur();
        };
    }
    const onFsChange = () => {
        const box = $('box');
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl === box) {
            stageUsedNativeFullscreen = true;
            stageExpanded = true;
            syncStageExpandUI();
        } else if (stageUsedNativeFullscreen) {
            stageUsedNativeFullscreen = false;
            if (stageExpanded) {
                stageExpanded = false;
                syncStageExpandUI();
            }
        }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    window.addEventListener('keydown', ev => {
        if (ev.key === 'Escape') {
            if ($('batLauncherModal') && !$('batLauncherModal').hidden) {
                closeBatModal();
            } else if (stageExpanded) {
                setStageExpanded(false);
            }
            return;
        }
        if (ev.code === 'KeyF' || ev.key === 'f' || ev.key === 'F') {
            if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey) return;
            if ($('batLauncherModal') && !$('batLauncherModal').hidden) return;
            const t = document.activeElement;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
            ev.preventDefault();
            setStageExpanded(!stageExpanded);
        }
    });
    if ($('batCopyCmd')) {
        $('batCopyCmd').onclick = async () => {
            const text = $('batCmdText') ? $('batCmdText').textContent : formatBatCmd(inferBatPath());
            try {
                await navigator.clipboard.writeText(text);
                P.showToast('Đã sao chép lệnh chạy "Chạy Phòng Tập Vai.bat"!');
            } catch (e) {
                const ta = document.createElement('textarea');
                ta.value = text;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); P.showToast('Đã sao chép lệnh!'); } catch (e2) { }
                ta.remove();
            }
        };
    }

    if ($('checkStageHealth')) $('checkStageHealth').onclick = () => runStageHealthCheck(true);

    loadStageUI();
    P.getServerVoiceProfiles();
    runStageHealthCheck(false);

    (async () => {
        if (window.claude) {
            try {
                const sample = await window.claude.use('sample');
                P.setClaudeSample(sample);
                d = await window.claude.use('dictation');
                updateStageAIPill();
                if (d) {
                    micUsingClaude = true;
                    d.onPartial(({ text }) => { if (!deaf() && text) { clearTimeout(timer); status('🎙️ Mic đang bật — Đang nghe: ' + text); } });
                    d.onFinal(({ text }) => { if (deaf()) return; $('line').value = ($('line').value + ' ' + text.trim()).trim(); clearTimeout(timer); timer = setTimeout(() => send(true), 1500); });
                    d.onState(({ state }) => {
                        listening = state !== 'idle';
                        if (state === 'idle' && wantMic) {
                            clearTimeout(srTimer);
                            srTimer = setTimeout(() => { if (wantMic && !listening) d.start(lang ? { language: lang } : undefined).catch(() => { }); }, 300);
                        }
                        syncMicUI();
                    });
                }
            } catch (e) { }
        }
        if (!micUsingClaude) {
            const hasLocal = await checkLocalStt();
            if (hasLocal) {
                status(localSttReady
                    ? '✅ Sẵn sàng (nhận giọng nói tiếng Việt cục bộ)! Bấm 🎙️ để bật mic nói chuyện với nhân vật.'
                    : '✅ Sẵn sàng! Đang nạp bộ nhận giọng nói tiếng Việt cục bộ… Bạn có thể bấm 🎙️ bật mic ngay.');
            } else {
                status(SR
                    ? 'Sẵn sàng! Bấm nút 🎙️ ở trên để bật mic nói chuyện bất cứ lúc nào.'
                    : 'Trình duyệt hiện tại không hỗ trợ mic trực tiếp. Hãy chạy "Chạy Phòng Tập Vai.bat" để dùng nhận giọng nói cục bộ.');
            }
        }
    })();

    // ===========================
    // 3D STAGE (THREE.JS)
    // ===========================
    try {
        window.createImageBitmap = undefined;
        const T = THREE, cv = $('cv'), R = new T.WebGLRenderer({ canvas: cv, antialias: true });
        R.setPixelRatio(Math.min(devicePixelRatio, 2));
        R.outputEncoding = T.sRGBEncoding;
        R.toneMapping = T.ACESFilmicToneMapping;
        R.toneMappingExposure = 0.92;
        R.shadowMap.enabled = true;
        R.shadowMap.type = T.PCFSoftShadowMap;

        const scene = new T.Scene();
        scene.background = new T.Color(0x0d1226);
        scene.fog = new T.FogExp2(0x0d1226, 0.085);

        const cam = new T.PerspectiveCamera(30, 1, 0.1, 60);
        cam.position.set(0, 1.44, 3.65);
        cam.lookAt(0, 1.24, 0);

        scene.add(new T.HemisphereLight(0xaac4f2, 0x1d131a, 0.55));
        const keyLight = new T.SpotLight(0xffcb8c, 1.15, 18, 0.52, 0.72);
        keyLight.position.set(2.2, 3.5, 3.0);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        scene.add(keyLight);

        const rimBlue = new T.DirectionalLight(0x5292f5, 0.85);
        rimBlue.position.set(-2.6, 2.4, -1.8);
        scene.add(rimBlue);

        const warmFill = new T.PointLight(0xff9c5c, 0.45, 7);
        warmFill.position.set(1.4, 1.55, 1.2);
        scene.add(warmFill);

        const faceLight = new T.PointLight(0xffe0cc, 0.32, 3.8);
        faceLight.position.set(0.2, 1.62, 1.35);
        scene.add(faceLight);

        const std = (color, opts = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.65, metalness: 0.02 }, opts));
        function addM(geo, material, x, y, z, parent, rx = 0, ry = 0, rz = 0) {
            const m = new T.Mesh(geo, material);
            m.position.set(x, y, z);
            if (rx || ry || rz) m.rotation.set(rx, ry, rz);
            m.castShadow = true;
            parent.add(m);
            return m;
        }

        const stageWood = std(0x47281e, { roughness: 0.58 });
        const stageGold = std(0xd9a75a, { roughness: 0.35, metalness: 0.65 });
        const base = addM(new T.CylinderGeometry(1.55, 1.68, 0.14, 48), stageWood, 0, -0.07, 0, scene);
        base.receiveShadow = true;
        addM(new T.TorusGeometry(1.56, 0.022, 16, 72), stageGold, 0, 0.0, 0, scene, Math.PI / 2);

        const bgGroup = new T.Group();
        bgGroup.position.set(0, 0, -1.65);
        scene.add(bgGroup);
        const woodMat = std(0x281611, { roughness: 0.75 });
        const paperBlue = new T.MeshBasicMaterial({ color: 0x3b76d6, transparent: true, opacity: 0.34 });
        const paperWarm = new T.MeshBasicMaterial({ color: 0xe68d3e, transparent: true, opacity: 0.22 });

        [-1.35, 0, 1.35].forEach((px, idx) => {
            const panel = new T.Group();
            panel.position.set(px, 1.55, idx === 1 ? -0.18 : 0);
            if (idx === 0) panel.rotation.y = 0.28;
            if (idx === 2) panel.rotation.y = -0.28;
            addM(new T.BoxGeometry(1.26, 3.2, 0.08), woodMat, 0, 0, -0.04, panel);
            const glow = new T.Mesh(new T.PlaneGeometry(1.06, 2.7), idx === 0 ? paperBlue : paperWarm);
            glow.position.set(0, 0.05, 0.005);
            panel.add(glow);
            for (let vx = -0.36; vx <= 0.37; vx += 0.36) {
                addM(new T.BoxGeometry(0.032, 2.75, 0.04), woodMat, vx, 0.05, 0.02, panel);
            }
            for (let hy = -1.0; hy <= 1.15; hy += 0.42) {
                addM(new T.BoxGeometry(1.12, 0.032, 0.04), woodMat, 0, hy, 0.02, panel);
            }
            bgGroup.add(panel);
        });

        [-1.95, 1.95].forEach((lx, i) => {
            const lm = new T.MeshBasicMaterial({ color: i === 0 ? 0xffae52 : 0xffc878, transparent: true, opacity: 0.72 });
            const orb = new T.Mesh(new T.SphereGeometry(0.11, 20, 16), lm);
            orb.position.set(lx, 1.9 + i * 0.22, -1.15);
            scene.add(orb);
            const halo = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), new T.MeshBasicMaterial({ color: 0xffa64d, transparent: true, opacity: 0.14 }));
            halo.position.copy(orb.position);
            scene.add(halo);
        });

        const moteCount = 46;
        const motePos = new Float32Array(moteCount * 3);
        const moteSpeed = [];
        for (let i = 0; i < moteCount; i++) {
            motePos[i * 3] = (Math.random() - 0.5) * 4.4;
            motePos[i * 3 + 1] = Math.random() * 2.8 + 0.1;
            motePos[i * 3 + 2] = (Math.random() - 0.5) * 2.2 - 0.4;
            moteSpeed.push(0.08 + Math.random() * 0.16);
        }
        const moteGeo = new T.BufferGeometry();
        moteGeo.setAttribute('position', new T.BufferAttribute(motePos, 3));
        const motes = new T.Points(moteGeo, new T.PointsMaterial({ color: 0xffd78c, size: 0.036, transparent: true, opacity: 0.7, depthWrite: false }));
        scene.add(motes);

        const holder = new T.Group();
        scene.add(holder);
        const doll = new T.Group();
        holder.add(doll);

        const skinMat = std(0xf2cfb6, { roughness: 0.54, metalness: 0.01 });
        const blushMat = new T.MeshBasicMaterial({ color: 0xe27b79, transparent: true, opacity: 0.26, depthWrite: false });
        const hairTexCv = document.createElement('canvas');
        hairTexCv.width = 256; hairTexCv.height = 256;
        const hctx = hairTexCv.getContext('2d');
        hctx.fillStyle = '#181520'; hctx.fillRect(0, 0, 256, 256);
        for (let x = 0; x < 256; x += 2) {
            const v = 16 + Math.floor(18 * (0.5 + 0.5 * Math.sin(x * 0.45) * Math.cos(x * 0.13 + 0.8)));
            hctx.fillStyle = `rgb(${v},${v - 1},${v + 7})`;
            hctx.fillRect(x, 0, 2, 256);
        }
        const hairTex = new T.CanvasTexture(hairTexCv);
        hairTex.wrapS = hairTex.wrapT = T.RepeatWrapping;
        hairTex.repeat.set(3, 1);
        const hairMat = std(0x1b1824, { map: hairTex, bumpMap: hairTex, bumpScale: 0.008, roughness: 0.56, metalness: 0.05 });
        const innerRobeMat = std(0xe5d3b3, { roughness: 0.78 });
        const aquaMat = std(0x3ca6b3, { roughness: 0.58, transparent: true, opacity: 0.94, side: T.DoubleSide });
        const aquaDeepMat = std(0x227885, { roughness: 0.52, side: T.DoubleSide });
        const sashMat = std(0x1d6873, { roughness: 0.46 });
        const silverMat = std(0xd8e0ea, { roughness: 0.24, metalness: 0.85 });
        const jadeMat = std(0x52d4bf, { roughness: 0.22, metalness: 0.15 });
        const lipMat = std(0xc96265, { roughness: 0.38 });
        const eyeWhiteMat = std(0xfbf7f4, { roughness: 0.25 });
        const irisMat = std(0x241614, { roughness: 0.12, metalness: 0.1 });
        const glintMat = new T.MeshBasicMaterial({ color: 0xffffff });
        const browMat = std(0x261a1d, { roughness: 0.65 });

        const bodyGroup = new T.Group();
        doll.add(bodyGroup);

        const innerSkirt = addM(new T.CylinderGeometry(0.15, 0.46, 0.98, 40, 1, false), innerRobeMat, 0, 0.51, 0, bodyGroup);
        innerSkirt.receiveShadow = true;

        const outerSkirt = addM(new T.CylinderGeometry(0.165, 0.51, 0.94, 44, 6, true), aquaMat, 0, 0.52, 0, bodyGroup);
        outerSkirt.scale.set(1.03, 1, 0.94);

        const sp = outerSkirt.geometry.attributes.position;
        for (let i = 0; i < sp.count; i++) {
            const vx = sp.getX(i), vy = sp.getY(i), vz = sp.getZ(i);
            const ang = Math.atan2(vz, vx);
            const tBottom = Math.max(0, (0.47 - vy) / 0.94);
            const wave = 1 + Math.sin(ang * 9) * 0.045 * tBottom;
            sp.setX(i, vx * wave);
            sp.setZ(i, vz * wave);
        }
        outerSkirt.geometry.computeVertexNormals();

        const torso = addM(new T.CylinderGeometry(0.165, 0.145, 0.44, 32), innerRobeMat, 0, 1.15, 0, bodyGroup);
        torso.scale.set(1.06, 1, 0.82);

        const upperAqua = addM(new T.CylinderGeometry(0.17, 0.155, 0.42, 32), aquaMat, 0, 1.15, 0.005, bodyGroup);
        upperAqua.scale.set(1.09, 1, 0.86);
        const collarRim = addM(new T.TorusGeometry(0.115, 0.016, 12, 28, Math.PI * 1.15), innerRobeMat, 0, 1.352, 0.015, bodyGroup, Math.PI * 0.56, 0, -Math.PI * 0.075);
        collarRim.scale.set(1.02, 0.92, 0.9);
        const trimL = new T.TubeGeometry(new T.CatmullRomCurve3([
            new T.Vector3(-0.088, 1.355, 0.068),
            new T.Vector3(-0.052, 1.28, 0.126),
            new T.Vector3(0.018, 1.18, 0.139)
        ]), 14, 0.011, 8, false);
        addM(trimL, aquaDeepMat, 0, 0, 0, bodyGroup);
        const trimR = new T.TubeGeometry(new T.CatmullRomCurve3([
            new T.Vector3(0.088, 1.355, 0.068),
            new T.Vector3(0.052, 1.28, 0.126),
            new T.Vector3(-0.018, 1.18, 0.139)
        ]), 14, 0.011, 8, false);
        addM(trimR, aquaDeepMat, 0, 0, 0, bodyGroup);

        const sash = addM(new T.TorusGeometry(0.162, 0.036, 16, 40), sashMat, 0, 0.98, 0, bodyGroup, Math.PI / 2);
        sash.scale.set(1.04, 0.84, 1.35);
        addM(new T.TorusGeometry(0.03, 0.008, 12, 24), stageGold, 0, 0.98, 0.152, bodyGroup);
        addM(new T.SphereGeometry(0.019, 16, 12), jadeMat, 0, 0.98, 0.156, bodyGroup);

        const ribbonGroup = new T.Group();
        ribbonGroup.position.set(0, 0.96, 0.145);
        bodyGroup.add(ribbonGroup);
        addM(new T.BoxGeometry(0.042, 0.56, 0.009), sashMat, -0.038, -0.28, 0.025, ribbonGroup, -0.06, 0, -0.09);
        addM(new T.BoxGeometry(0.042, 0.62, 0.009), aquaDeepMat, 0.038, -0.31, 0.02, ribbonGroup, -0.04, 0, 0.08);

        const arms = [];
        [-1, 1].forEach(s => {
            const armPivot = new T.Group();
            armPivot.position.set(s * 0.19, 1.30, 0.01);
            bodyGroup.add(armPivot);
            addM(new T.SphereGeometry(0.068, 20, 16), aquaMat, 0, -0.005, 0, armPivot);
            const sleeve = addM(new T.CylinderGeometry(0.064, 0.112, 0.44, 24, 1, false), aquaMat, s * 0.072, -0.21, 0.035, armPivot, -0.20, 0, s * 0.28);
            sleeve.scale.set(1.0, 1.0, 0.85);
            addM(new T.CylinderGeometry(0.043, 0.047, 0.12, 20), innerRobeMat, s * 0.12, -0.38, 0.085, armPivot, -0.28, 0, s * 0.32);
            const hand = addM(new T.SphereGeometry(0.038, 16, 14), skinMat, s * 0.142, -0.445, 0.112, armPivot);
            hand.scale.set(0.88, 1.15, 0.65);
            const drape = addM(new T.ConeGeometry(0.092, 0.32, 18, 1, true), aquaMat, s * 0.092, -0.35, 0.025, armPivot, 0.05, 0, s * 0.12);
            drape.scale.set(0.95, 1, 0.55);
            armPivot.userData = { side: s, baseZ: 0 };
            arms.push(armPivot);
        });

        addM(new T.CylinderGeometry(0.054, 0.066, 0.20, 24), skinMat, 0, 1.41, 0.005, bodyGroup);

        const head = new T.Group();
        head.position.set(0, 1.60, 0.01);
        bodyGroup.add(head);

        const face = addM(new T.SphereGeometry(0.185, 36, 28), skinMat, 0, 0, 0.005, head);
        face.scale.set(0.94, 1.08, 0.96);

        [-1, 1].forEach(s => {
            const ear = addM(new T.SphereGeometry(0.031, 14, 12), skinMat, s * 0.168, -0.018, 0.002, head);
            ear.scale.set(0.45, 1.08, 0.68);
        });

        const noseBridge = addM(new T.SphereGeometry(0.016, 16, 12), skinMat, 0, -0.022, 0.174, head);
        noseBridge.scale.set(0.75, 1.35, 0.78);

        [-1, 1].forEach(s => {
            const bl = new T.Mesh(new T.CircleGeometry(0.036, 20), blushMat);
            bl.position.set(s * 0.092, -0.038, 0.157);
            bl.rotation.y = s * 0.48;
            head.add(bl);
        });

        const eyelids = [];
        [-1, 1].forEach(s => {
            const eye = new T.Group();
            eye.position.set(s * 0.064, 0.024, 0.161);
            eye.rotation.y = s * 0.34;
            head.add(eye);

            const sclera = new T.Mesh(new T.SphereGeometry(0.030, 18, 14), eyeWhiteMat);
            sclera.scale.set(1.1, 0.72, 0.32);
            eye.add(sclera);

            const iris = new T.Mesh(new T.SphereGeometry(0.020, 18, 14), irisMat);
            iris.position.set(0, -0.002, 0.0075);
            iris.scale.set(0.95, 1.0, 0.32);
            eye.add(iris);

            const gl1 = new T.Mesh(new T.SphereGeometry(0.0058, 10, 8), glintMat);
            gl1.position.set(0.006, 0.006, 0.0145);
            eye.add(gl1);
            const gl2 = new T.Mesh(new T.SphereGeometry(0.0028, 8, 6), glintMat);
            gl2.position.set(-0.006, -0.005, 0.014);
            eye.add(gl2);

            const lash = new T.Mesh(new T.TorusGeometry(0.030, 0.0038, 8, 18, Math.PI * 0.85), browMat);
            lash.position.set(0, 0.003, 0.008);
            lash.rotation.set(0, 0, Math.PI * 0.075);
            lash.scale.set(1.1, 0.72, 0.45);
            eye.add(lash);

            const lid = new T.Mesh(new T.SphereGeometry(0.032, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), skinMat);
            lid.position.set(0, 0.004, 0.004);
            lid.scale.set(1.12, 0.74, 0.46);
            lid.rotation.x = -0.95;
            eye.add(lid);
            eyelids.push(lid);
        });

        const brows = [];
        [-1, 1].forEach(s => {
            const bCurve = new T.CatmullRomCurve3([
                new T.Vector3(s * 0.035, 0.068, 0.168),
                new T.Vector3(s * 0.066, 0.078, 0.162),
                new T.Vector3(s * 0.095, 0.069, 0.146)
            ]);
            const br = new T.Mesh(new T.TubeGeometry(bCurve, 12, 0.0042, 8, false), browMat);
            head.add(br);
            br.userData = { side: s, baseY: 0, baseRZ: 0 };
            brows.push(br);
        });

        const mouth = addM(new T.SphereGeometry(0.029, 20, 14), lipMat, 0, -0.086, 0.165, head);
        mouth.scale.set(1.12, 0.25, 0.26);

        const hairTopGeo = new T.SphereGeometry(0.198, 48, 30, 0, Math.PI * 2, 0, Math.PI * 0.51);
        const htp = hairTopGeo.attributes.position;
        for (let i = 0; i < htp.count; i++) {
            let vx = htp.getX(i), vy = htp.getY(i), vz = htp.getZ(i);
            const ax = Math.abs(vx);
            const ang = Math.atan2(vz, vx);
            const partGroove = -0.011 * Math.exp(-(vx * vx) / 0.0012) * Math.max(0, vy / 0.198);
            const sidePuff = 0.014 * Math.exp(-Math.pow((ax - 0.095) / 0.065, 2)) * Math.max(0, (vy + 0.04) / 0.22);
            const strandRipple = Math.sin(ang * 18) * 0.0028 * (1 - Math.abs(vy) / 0.22);
            const r = Math.hypot(vx, vy, vz) || 1;
            const scaleR = (r + partGroove + sidePuff + strandRipple) / r;
            vx *= scaleR; vy *= scaleR; vz *= scaleR;
            if (vz > 0.08 && vy < 0.05) {
                vy += 0.012 * Math.exp(-(vx * vx) / 0.004) - 0.008 * Math.min(1, ax / 0.14);
            }
            htp.setXYZ(i, vx, vy, vz);
        }
        hairTopGeo.computeVertexNormals();
        const hairTop = addM(hairTopGeo, hairMat, 0, 0.024, -0.016, head, -0.56);
        hairTop.scale.set(1.02, 1.11, 1.04);

        const hairBackCap = addM(new T.SphereGeometry(0.194, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat, 0, 0.004, -0.034, head, -1.35);
        hairBackCap.scale.set(1.01, 1.05, 1.04);

        const underGeo = new T.SphereGeometry(0.192, 48, 30, Math.PI / 2 + 0.78, Math.PI * 2 - 1.56, Math.PI * 0.18, Math.PI * 0.62);
        const ugp = underGeo.attributes.position;
        for (let i = 0; i < ugp.count; i++) {
            const ux = ugp.getX(i), uy = ugp.getY(i), uz = ugp.getZ(i);
            const ang = Math.atan2(uz, ux);
            const r = Math.hypot(ux, uy, uz) || 1;
            const k = (r + Math.sin(ang * 18) * 0.0026) / r;
            ugp.setXYZ(i, ux * k, uy * k, uz * k);
        }
        underGeo.computeVertexNormals();
        const underHair = addM(underGeo, hairMat, 0, 0.004, -0.006, head);
        underHair.scale.set(1.0, 1.06, 1.0);

        [-1, 1].forEach(s => {
            const sideGeo = new T.CylinderGeometry(0.052, 0.07, 0.42, 20, 6, false);
            const sgp = sideGeo.attributes.position;
            for (let i = 0; i < sgp.count; i++) {
                const gx = sgp.getX(i), gz = sgp.getZ(i);
                const k = 1 + Math.sin(Math.atan2(gz, gx) * 8) * 0.06;
                sgp.setX(i, gx * k); sgp.setZ(i, gz * k);
            }
            sideGeo.computeVertexNormals();
            const sidePanel = addM(sideGeo, hairMat, s * 0.158, -0.16, -0.035, head, 0.02, 0, s * 0.03);
            sidePanel.scale.set(0.72, 1, 0.9);
        });

        const bun = addM(new T.SphereGeometry(0.078, 24, 18), hairMat, 0, 0.152, -0.132, head);
        bun.scale.set(1.18, 0.84, 0.86);
        addM(new T.CylinderGeometry(0.0045, 0.007, 0.30, 12), silverMat, 0.012, 0.158, -0.132, head, 0.04, 0, Math.PI * 0.45);
        addM(new T.SphereGeometry(0.019, 16, 12), jadeMat, -0.118, 0.178, -0.128, head);
        const tassel = addM(new T.CylinderGeometry(0.004, 0.010, 0.085, 12), silverMat, -0.122, 0.115, -0.128, head);

        const backHairGroup = new T.Group();
        backHairGroup.position.set(0, 0.012, -0.120);
        head.add(backHairGroup);
        const hairCrownJoin = addM(new T.SphereGeometry(0.172, 28, 18), hairMat, 0, -0.015, -0.01, backHairGroup);
        hairCrownJoin.scale.set(1.06, 0.76, 0.60);
        const backHairGeo = new T.CylinderGeometry(0.170, 0.232, 0.98, 40, 8, false);
        const bhp = backHairGeo.attributes.position;
        for (let i = 0; i < bhp.count; i++) {
            const bx = bhp.getX(i), by = bhp.getY(i), bz = bhp.getZ(i);
            const ang = Math.atan2(bz, bx);
            const tLen = Math.max(0, (0.49 - by) / 0.98);
            const lockWave = 1 + Math.sin(ang * 12) * 0.045 * (0.35 + 0.65 * tLen);
            const gentleSway = Math.sin(tLen * Math.PI * 1.5) * 0.014;
            bhp.setXYZ(i, bx * lockWave, by, bz * lockWave + gentleSway);
        }
        backHairGeo.computeVertexNormals();
        const mainBackHair = addM(backHairGeo, hairMat, 0, -0.49, -0.032, backHairGroup, 0.06);
        mainBackHair.scale.set(1.06, 1, 0.46);

        const tendrils = [];
        [-1, 1].forEach(s => {
            const tg = new T.Group();
            head.add(tg);
            const tCurve = new T.CatmullRomCurve3([
                new T.Vector3(s * 0.142, 0.095, -0.018),
                new T.Vector3(s * 0.162, 0.012, 0.032),
                new T.Vector3(s * 0.158, -0.11, 0.052),
                new T.Vector3(s * 0.146, -0.25, 0.038),
                new T.Vector3(s * 0.155, -0.36, 0.018)
            ]);
            const lockMesh = new T.Mesh(new T.TubeGeometry(tCurve, 20, 0.015, 10, false), hairMat);
            lockMesh.castShadow = true;
            tg.add(lockMesh);
            tg.userData = { side: s };
            tendrils.push(tg);
        });

        let model = null, mixer = null, mouths = [];
        function useDoll() { if (model) holder.remove(model); model = mixer = null; mouths = []; doll.visible = true; }
        $('doll').onclick = useDoll;
        $('load').onclick = () => $('file').click();
        $('file').onchange = async e => {
            const f = e.target.files[0]; e.target.value = ''; if (!f) return;
            const fail = () => status('Không mở được model này. Hãy dùng file .glb không nén Draco.');
            status('Đang mở model…');
            try {
                new T.GLTFLoader().parse(await f.arrayBuffer(), '', g => {
                    useDoll(); doll.visible = false; model = new T.Group(); const m = g.scene; model.add(m);
                    let box = new T.Box3().setFromObject(m);
                    m.scale.multiplyScalar(1.9 / (box.max.y - box.min.y || 1));
                    box.setFromObject(m);
                    const mid = box.getCenter(new T.Vector3());
                    m.position.x -= mid.x; m.position.z -= mid.z; m.position.y -= box.min.y;
                    m.traverse(o => {
                        o.castShadow = true;
                        for (const [k, i] of Object.entries(o.morphTargetDictionary || {})) {
                            if (/jawopen|mouthopen|viseme_aa|^aa$|^a$/i.test(k)) mouths.push([o, i]);
                        }
                    });
                    if (g.animations.length) {
                        mixer = new T.AnimationMixer(m);
                        mixer.clipAction(g.animations.find(a => /idle/i.test(a.name)) || g.animations[0]).play();
                    }
                    holder.add(model);
                    status('Đã đưa model lên sân khấu.');
                }, fail);
            } catch (x) { fail(); }
        };

        let px = null;
        cv.onpointerdown = e => { px = e.clientX; cv.setPointerCapture(e.pointerId); };
        cv.onpointermove = e => { if (px !== null) { holder.rotation.y += (e.clientX - px) * 0.01; px = e.clientX; } };
        cv.onpointerup = cv.onpointercancel = () => { px = null; };
        const syncRendererSize = () => {
            const w = cv.clientWidth, h = cv.clientHeight;
            if (!w || !h) return;
            R.setSize(w, h, false);
            cam.aspect = w / h;
            cam.updateProjectionMatrix();
        };
        stageResizeSync = syncRendererSize;
        new ResizeObserver(syncRendererSize).observe(cv);

        const clock = new T.Clock(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let nextBlink = 2.6, blinkProg = -1;

        (function loop() {
            requestAnimationFrame(loop);
            const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime, on = P.talking(), lvl = P.audioLevel();
            const open = on ? (lvl > 0 ? lvl : Math.abs(Math.sin(t * 11.5)) * (0.65 + 0.35 * Math.sin(t * 5.2))) : 0;

            mouth.scale.y = 0.24 + open * 0.72;
            mouth.scale.x = 1.18 - open * 0.14;
            mouths.forEach(([o, i]) => { o.morphTargetInfluences[i] = open; });

            if (!calm) {
                if (t >= nextBlink && blinkProg < 0) blinkProg = 0;
                let lidRot = -0.95;
                if (blinkProg >= 0) {
                    blinkProg += dt * 7.5;
                    const k = blinkProg <= 1 ? blinkProg : Math.max(0, 2 - blinkProg);
                    lidRot = -0.95 + k * 1.1;
                    if (blinkProg >= 2) { blinkProg = -1; nextBlink = t + 2.8 + Math.random() * 2.8; }
                }
                eyelids.forEach(l => { l.rotation.x = lidRot; });
            }

            const pros = P.getLastProsody();
            const anx = (on && pros && pros.anxiety > 0) ? pros.anxiety : 0;

            brows.forEach(b => {
                b.position.y = b.userData.baseY + anx * 0.012 + (on ? open * 0.008 : Math.sin(t * 0.9) * 0.002);
                b.rotation.z = b.userData.baseRZ - b.userData.side * anx * 0.20 + (on ? b.userData.side * open * 0.05 : 0);
            });

            head.rotation.x = on ? Math.sin(t * (4.2 + anx * 1.4)) * (0.055 + anx * 0.02) : (calm ? 0 : Math.sin(t * 0.7) * 0.018);
            head.rotation.y = calm ? 0 : Math.sin(t * (0.45 + anx * 0.95)) * (0.075 + anx * 0.06);
            head.rotation.z = calm ? 0 : Math.sin(t * (0.8 + anx * 0.7)) * (0.032 + anx * 0.03);

            if (!calm) {
                const brFreq = 1.65 + anx * 2.4;
                const brAmp = 0.008 + anx * 0.006;
                bodyGroup.scale.y = 1 + Math.sin(t * brFreq) * brAmp;
                holder.position.y = Math.sin(t * brFreq) * brAmp;
                ribbonGroup.rotation.x = 0.03 + Math.sin(t * 1.4) * 0.04;
                ribbonGroup.rotation.z = Math.sin(t * 1.1) * 0.035;
                backHairGroup.rotation.x = 0.02 + Math.sin(t * 1.3) * 0.025;
                tassel.rotation.z = Math.sin(t * (2.1 + anx * 1.2)) * (0.14 + anx * 0.08);
                tendrils.forEach(tg => { tg.rotation.z = tg.userData.side * (0.02 + Math.sin(t * 1.5 + tg.userData.side) * 0.035); });
                arms.forEach(a => {
                    const s = a.userData.side;
                    const pleadLift = anx >= 0.75 ? -0.14 * anx : 0;
                    a.rotation.z = on ? s * (0.04 + open * 0.08 + anx * 0.04) : s * Math.sin(t * 1.2 + s) * 0.022;
                    a.rotation.x = on ? (-0.06 - open * 0.08 + pleadLift) : (-0.02 + Math.sin(t * 1.0) * 0.015);
                });
                const mp = moteGeo.attributes.position;
                for (let i = 0; i < moteCount; i++) {
                    let my = mp.getY(i) + moteSpeed[i] * dt;
                    if (my > 2.95) my = 0.08;
                    mp.setY(i, my);
                }
                mp.needsUpdate = true;
            }

            if (mixer) mixer.update(dt);
            R.render(scene, cam);
        })();
    } catch (e) {
        const sub = $('sub');
        if (sub) {
            sub.hidden = false;
            sub.textContent = 'Không dựng được sân khấu 3D trên thiết bị này. Phần đối thoại vẫn dùng được.';
        }
    }
})();
