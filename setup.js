(() => {
    const P = window.PTV;
    const { $, tts, ONLINE_VI_F, C, save, cid, el } = P;
    const PROFILE_FIELDS = ['name', 'bio', 'voice', 'scene', 'examples'];
    let prevUrl = null, trainVidUrl = null, checkingAI = false;
    let activeRoleTab = 'main';
    let activeSubIdx = 0;
    let voiceTarget = 'main';

    function getSubAIs() {
        const c = C();
        if (!Array.isArray(c.subAIs)) c.subAIs = [];
        return c.subAIs;
    }

    function getActiveSub() {
        const subs = getSubAIs();
        if (!subs.length) return null;
        if (activeSubIdx < 0 || activeSubIdx >= subs.length) activeSubIdx = 0;
        return subs[activeSubIdx];
    }

    function getActiveVoiceTarget() {
        const c = C();
        if (voiceTarget === 'sub') {
            const sub = getActiveSub();
            if (sub) {
                return { vp: sub, voiceKey: P.subId(sub), label: `👥 AI phụ — ${sub.name || 'Chưa đặt tên'}`, isSub: true };
            }
            voiceTarget = 'main';
        }
        return { vp: c, voiceKey: cid(c), label: `⭐ AI chính — ${c.name || 'Chưa đặt tên'}`, isSub: false };
    }

    function updateRangeLabels() {
        const p = +($('pitch').value || 1);
        const r = +($('rate').value || 1);
        $('pitchVal').textContent = p.toFixed(1);
        $('rateVal').textContent = r.toFixed(1) + 'x';
        const sec = Math.max(0.2, Math.min(4, parseFloat($('replyDelay').value) || 1));
        const tag = sec <= 0.5 ? 'Rất nhanh' : sec <= 0.9 ? 'Nhanh' : sec <= 1.4 ? 'Bình thường' : sec <= 2.2 ? 'Chậm' : 'Rất chậm';
        $('replyDelayVal').textContent = sec.toFixed(1) + 's (' + tag + ')';
    }

    function syncRoleTabsUI() {
        const subs = getSubAIs();
        if ($('subAiCountPill')) {
            $('subAiCountPill').textContent = subs.length + ' AI phụ';
            $('subAiCountPill').className = 'pill' + (subs.length ? ' ok' : '');
        }
        if ($('tabMainProfile')) {
            const isMain = activeRoleTab === 'main';
            $('tabMainProfile').classList.toggle('active', isMain);
            $('tabMainProfile').setAttribute('aria-selected', isMain);
            $('tabSubProfile').classList.toggle('active', !isMain);
            $('tabSubProfile').setAttribute('aria-selected', !isMain);
            $('mainProfilePane').hidden = !isMain;
            $('subProfilePane').hidden = isMain;
        }
        if ($('subAiChips')) {
            const wrap = $('subAiSummaryWrap');
            const box = $('subAiChips');
            box.textContent = '';
            if (!subs.length) {
                if (wrap) wrap.hidden = true;
            } else {
                if (wrap) wrap.hidden = false;
                subs.forEach((s, idx) => {
                    const chip = el('button', `👥 ${s.name || 'Vai phụ'} (${P.sexOf(s) === 'c' ? '📁 File giọng' : P.sexOf(s) === 'm' ? '👨 Nam' : '👩 Nữ'})`, box);
                    chip.type = 'button';
                    chip.className = 'sub-chip';
                    chip.title = 'Bấm để chỉnh hồ sơ & giọng cho AI phụ này';
                    chip.onclick = () => {
                        activeRoleTab = 'sub';
                        activeSubIdx = idx;
                        voiceTarget = 'sub';
                        renderSubAIForm();
                        syncVoiceTargetUI();
                    };
                });
            }
        }
    }

    function renderSubAIForm() {
        const subs = getSubAIs();
        syncRoleTabsUI();
        if (!$('subPick')) return;
        const pick = $('subPick');
        const vpick = $('voiceSubPick');
        pick.textContent = '';
        if (vpick) vpick.textContent = '';
        subs.forEach((s, idx) => {
            const label = s.name || `Vai phụ #${idx + 1}`;
            el('option', label, pick).value = idx;
            if (vpick) el('option', label, vpick).value = idx;
        });
        const cur = getActiveSub();
        $('subEmptyHint').hidden = subs.length > 0;
        $('subFormFields').hidden = !cur;
        $('subDel').disabled = !cur;
        if (cur) {
            pick.value = activeSubIdx;
            if (vpick) vpick.value = activeSubIdx;
            $('subName').value = cur.name || '';
            $('subEmo').value = cur.temo || '';
            $('subBio').value = cur.bio || '';
            $('subVoice').value = cur.voice || '';
            $('subScene').value = cur.scene || '';
        }
    }

    function syncVoiceTargetUI() {
        const subs = getSubAIs();
        const t = getActiveVoiceTarget();
        if ($('vtMain')) {
            $('vtMain').textContent = `⭐ Giọng AI chính: ${C().name || 'Chính'}`;
            $('vtMain').classList.toggle('main', !t.isSub);
            $('vtMain').classList.toggle('soft', t.isSub);
        }
        if ($('vtSub')) {
            $('vtSub').textContent = `👥 Giọng AI phụ (${subs.length})`;
            $('vtSub').classList.toggle('main', t.isSub);
            $('vtSub').classList.toggle('soft', !t.isSub);
        }
        if ($('voiceSubPick')) {
            $('voiceSubPick').hidden = !t.isSub || !subs.length;
            if (t.isSub && subs.length) $('voiceSubPick').value = activeSubIdx;
        }
        if ($('voiceTargetBanner')) {
            $('voiceTargetBanner').textContent = 'Đang chỉnh giọng cho: ' + t.label + (t.isSub ? ' (dùng khi Tự trình diễn)' : ' (dùng đối thoại với người thật & vai chính khi Tự trình diễn)');
            $('voiceTargetBanner').className = 'voice-target-banner' + (t.isSub ? ' is-sub' : ' is-main');
        }
        $('pitch').value = t.vp.pitch || 1;
        $('rate').value = t.vp.rate || 1;
        updateRangeLabels();
        voices();
        renderVoiceFileUI();
    }

    function updateScriptCounters() {
        const c = C();
        const lines = P.getScriptLines(c, P.getState().actor);
        $('scriptCountBadge').textContent = lines.length + ' câu thoại';
        $('pill-script').textContent = '📜 ' + lines.length + ' câu kịch bản';
        $('pill-script').className = 'pill' + (lines.length ? ' ok' : '');
        $('clearScript').hidden = !(c.script && c.script.trim());
        $('tfToEditor').hidden = !(Array.isArray(c.tfiles) && c.tfiles.length > 0);
    }

    function voices() {
        const { vp } = getActiveVoiceTarget();
        const s = $('vn');
        s.textContent = '';
        el('option', 'Tự chọn giọng tiếng Việt', s).value = '';
        el('option', '👩 Giọng nữ tiếng Việt (Trực tuyến - Chuẩn nữ)', s).value = ONLINE_VI_F;
        (tts ? tts.getVoices() : []).slice().sort((a, b) => {
            const av = a.lang.toLowerCase().startsWith('vi') ? 1 : 0;
            const bv = b.lang.toLowerCase().startsWith('vi') ? 1 : 0;
            if (bv !== av) return bv - av;
            return P.voiceScore(b) - P.voiceScore(a);
        }).forEach(v => {
            const g = P.guessVoiceGender(v);
            const tag = g === 'f' ? ' [Nữ]' : g === 'm' ? ' [Nam]' : '';
            el('option', v.name + ' (' + v.lang + ')' + tag, s).value = v.name;
        });
        s.value = vp.vn || '';
        ['f', 'm', 'c'].forEach(x => {
            const on = P.sexOf(vp) === x;
            $('s' + x).classList.toggle('main', on);
            $('s' + x).setAttribute('aria-pressed', on);
        });
    }

    function populateElVoiceDropdown(selectedId) {
        const sel = $('elVoicePick');
        if (!sel) return;
        sel.textContent = '';
        el('option', '— Tự động nhân bản từ file đã tải —', sel).value = '';
        let list = [];
        try { list = JSON.parse(localStorage.getItem('ptv_el_voices') || '[]'); } catch (e) { }
        if (!Array.isArray(list)) list = [];
        list.forEach(v => {
            if (!v || !v.voice_id) return;
            const tag = v.category === 'cloned' ? ' [Đã nhân bản]' : v.category === 'premade' ? ' [Có sẵn]' : '';
            el('option', (v.name || v.voice_id) + tag, sel).value = v.voice_id;
        });
        if (selectedId && !list.some(v => v && v.voice_id === selectedId)) {
            el('option', `Giọng đã liên kết (${selectedId.slice(0, 8)}…)`, sel).value = selectedId;
        }
        sel.value = selectedId || '';
    }

    async function renderVoiceFileUI() {
        const { vp, voiceKey } = getActiveVoiceTarget();
        const rec = await P.getVoiceFile(voiceKey);
        const box = $('vfile-box'), fn = $('vfname'), clr = $('vclr'), pv = $('vprev'), mw = $('vmode-wrap'), kw = $('vkey-wrap');
        const hasKey = !!(localStorage.getItem('ptv_el_key') || '').trim();
        const mode = vp.vmode || 'local-transfer';
        $('vmode').value = mode;
        $('vkey').value = localStorage.getItem('ptv_el_key') || '';
        populateElVoiceDropdown(vp.elVoiceId || '');
        if ($('recloneEl')) $('recloneEl').hidden = !(vp.elVoiceId && rec && rec.blob);
        if (prevUrl) { try { URL.revokeObjectURL(prevUrl); } catch (e) { } prevUrl = null; }
        const clonedBadge = vp.elVoiceId ? ` • 🎙️ Đã liên kết ElevenLabs (${vp.elVoiceId.slice(0, 8)}…)` : '';
        if (rec && rec.blob) {
            box.classList.add('has-file');
            clr.hidden = false; mw.hidden = false; kw.hidden = mode !== 'clone';
            if ($('trainCurrentVoice')) $('trainCurrentVoice').hidden = mode !== 'local-transfer';
            const meta = vp.vmeta;
            const detail = meta
                ? (meta.profileText
                    ? ` (${meta.dur ? meta.dur.toFixed(1) + 's • ' : ''}${meta.profileText})`
                    : (meta.dur ? ' (' + meta.dur.toFixed(1) + 's' + (meta.hz ? ' • ' + (meta.sex === 'f' ? 'Giọng nữ' : 'Giọng nam') + ' ~' + meta.hz + ' Hz' : '') + ')' : ''))
                : '';
            fn.textContent = '✅ Đã nạp: ' + rec.name + detail + clonedBadge;
            prevUrl = URL.createObjectURL(rec.blob);
            pv.src = prevUrl; pv.hidden = false;
        } else {
            box.classList.toggle('has-file', !!vp.elVoiceId);
            clr.hidden = true;
            if ($('trainCurrentVoice')) $('trainCurrentVoice').hidden = true;
            mw.hidden = !(mode === 'clone' || vp.elVoiceId);
            kw.hidden = mode !== 'clone';
            pv.hidden = true; pv.removeAttribute('src');
            fn.textContent = vp.elVoiceId
                ? '✅ Đang dùng giọng ElevenLabs đã liên kết' + clonedBadge
                : 'Hỗ trợ .mp3, .wav, .m4a, .ogg, .webm… (tự lưu riêng cho từng AI chính / AI phụ)';
        }
    }

    async function renderTrainUI() {
        const c = C(), vidKey = 'vid_' + cid(c), vrec = await P.getVoiceFile(vidKey);
        const tvbox = $('tvbox'), tvname = $('tvname'), tvclr = $('tvclr'), tvid = $('tvid');
        if (trainVidUrl) { try { URL.revokeObjectURL(trainVidUrl); } catch (e) { } trainVidUrl = null; }
        if (vrec && vrec.blob) {
            tvbox.classList.add('has-file');
            tvclr.hidden = false;
            if ($('tvCloneVoice')) $('tvCloneVoice').hidden = false;
            const m = c.tvmeta || {};
            const detail = (m.dur ? ' (' + m.dur.toFixed(1) + 's)' : '') + (m.summary ? ' • ' + m.summary : '');
            tvname.textContent = '✅ Đã chèn video: ' + vrec.name + detail;
            trainVidUrl = URL.createObjectURL(vrec.blob);
            tvid.src = trainVidUrl; tvid.hidden = false;
        } else {
            tvbox.classList.remove('has-file');
            tvclr.hidden = true; tvid.hidden = true; tvid.removeAttribute('src');
            if ($('tvCloneVoice')) $('tvCloneVoice').hidden = true;
            tvname.textContent = 'Chèn video nhân vật trò chuyện (.mp4, .webm, .mov…) để AI học nhịp điệu và sắc thái cảm xúc.';
        }

        const files = Array.isArray(c.tfiles) ? c.tfiles : [];
        const tfbox = $('tfbox'), tflist = $('tflist'), tfclr = $('tfclr'), tfprev = $('tfprev');
        tflist.textContent = '';
        tfbox.classList.toggle('has-file', files.length > 0);
        tfclr.hidden = !files.length;
        files.forEach((f, idx) => {
            const row = el('div', '', tflist);
            row.className = 'titem';
            el('span', '📄 ' + f.name + ' (' + f.lines + ' dòng)', row);
            const rm = el('button', '×', row);
            rm.type = 'button';
            rm.title = 'Xóa file này';
            rm.onclick = () => {
                c.tfiles.splice(idx, 1);
                c.scriptPos = 0;
                save();
                renderTrainUI();
            };
        });
        if (files.length) {
            tfprev.hidden = false;
            tfprev.textContent = files.map(f => '[' + f.name + ']\n' + f.text.split('\n').slice(0, 6).join('\n')).join('\n\n');
        } else {
            tfprev.hidden = true;
            tfprev.textContent = '';
        }

        $('scriptText').value = c.script || '';
        $('strictScript').checked = c.strictScript !== false;
        if ($('contextRef')) $('contextRef').value = c.contextRef || '';
        if ($('scopeLock')) $('scopeLock').checked = c.scopeLock !== false && !!((c.contextRef || '').trim() || c.scopeLock);
        if ($('emotionProsody')) $('emotionProsody').checked = c.emotionProsody !== false;
        $('temo').value = c.temo || '';
        $('tvnote').value = c.tvnote || '';
        updateScriptCounters();

        const scriptLines = P.getScriptLines(c, P.getState().actor).length;
        const sum = [];
        if (scriptLines) sum.push(scriptLines + ' câu kịch bản diễn theo trình tự');
        if (c.contextRef && c.contextRef.trim()) sum.push(c.scopeLock !== false ? 'bối cảnh tham khảo (chỉ học cảm xúc, không diễn)' : 'bối cảnh tham khảo');
        if (c.emotionProsody !== false) sum.push('tự điều chỉnh âm điệu theo cảm xúc');
        if (vrec && vrec.blob) sum.push('1 video mẫu');
        if (files.length) sum.push(files.length + ' file thoại');
        if (c.temo) sum.push('cảm xúc: ' + c.temo);
        $('tinfo').textContent = sum.length
            ? '🧠 AI sẽ học và diễn theo: ' + sum.join(' • ')
            : 'Chưa có kịch bản hay video mẫu. Bạn có thể soạn kịch bản ở trên hoặc để trống để diễn tự do.';
    }

    function loadAISettings() {
        const cfg = P.getAIConfig();
        $('aiprovider').value = cfg.provider;
        $('aikey').value = cfg.key;
        $('aimodel').value = cfg.model;
        $('aiurl').value = cfg.url;
        $('aikey-wrap').hidden = cfg.provider === 'local';
        $('aiurl-wrap').hidden = cfg.provider !== 'openai';

        const active = P.resolveActiveBackend();
        let info = '';
        if (active.kind === 'claude') info = '✅ Đang kết nối AI trực tiếp qua claude.ai.';
        else if (active.kind === 'gemini') info = '✅ Đang cấu hình Google Gemini API (' + active.model + '). Bấm "Kiểm tra AI ngay" để xác thực kết nối & tốc độ.';
        else if (active.kind === 'openai') info = '✅ Đang cấu hình OpenAI-compatible API (' + active.model + '). Bấm "Kiểm tra AI ngay" để xác thực kết nối & tốc độ.';
        else info = '✅ Đang chạy chế độ đối diễn cục bộ (không cần API Key). Muốn AI ứng biến linh hoạt hơn, chọn Gemini/OpenAI và nhập API Key ở trên.';
        $('aiinfo').textContent = info;
    }

    function renderDiagnosticsUI(latestResult) {
        const metrics = P.loadAIMetrics();
        const rec = latestResult || metrics.lastCheck || metrics.history[0] || null;
        const active = P.resolveActiveBackend();

        if (!rec) {
            $('diagStatus').textContent = '⚪ Chưa kiểm tra';
            $('diagProvider').textContent = active.label + ' • ' + active.model;
            $('diagSpeed').textContent = '—';
            $('diagRating').textContent = 'Bấm "Kiểm tra AI ngay"';
            $('pill-ai').textContent = '🤖 Chưa kiểm tra AI';
            $('pill-ai').className = 'pill';
        } else {
            const sp = P.classifySpeed(rec.ms);
            if (rec.ok && rec.status === 'active') {
                $('diagStatus').textContent = '🟢 Đang hoạt động';
                $('pill-ai').textContent = '🟢 AI hoạt động • ' + (rec.ms < 1000 ? rec.ms + 'ms' : (rec.ms / 1000).toFixed(2) + 's');
                $('pill-ai').className = 'pill ok';
            } else if (rec.ok) {
                $('diagStatus').textContent = rec.status === 'local_fallback' ? '🟡 Chạy cục bộ (thiếu key)' : '🟢 Cục bộ sẵn sàng';
                $('pill-ai').textContent = '🟡 AI cục bộ • ' + rec.ms + 'ms';
                $('pill-ai').className = 'pill warn';
            } else {
                $('diagStatus').textContent = '🔴 Không hoạt động';
                $('pill-ai').textContent = '🔴 AI lỗi kết nối';
                $('pill-ai').className = 'pill err';
            }
            $('diagProvider').textContent = (rec.provider || active.label) + (rec.model ? ' • ' + rec.model : '');
            $('diagSpeed').textContent = P.formatLatency(rec.ms);
            $('diagRating').textContent = rec.ok
                ? sp.text + (rec.delayMs ? ' (+' + (rec.delayMs / 1000).toFixed(1) + 's nhịp trễ)' : '')
                : 'Không nhận được phản hồi';
            if (rec.detail) {
                const when = rec.at ? new Date(rec.at).toLocaleTimeString('vi-VN') : '';
                $('diagDetail').textContent = (when ? '[' + when + '] ' : '') + rec.detail;
            }
        }

        const okHist = metrics.history.filter(h => h && h.ok && isFinite(h.ms));
        if (okHist.length) {
            const avg = Math.round(okHist.reduce((s, h) => s + h.ms, 0) / okHist.length);
            $('diagAvg').textContent = P.formatLatency(avg);
        } else {
            $('diagAvg').textContent = '—';
        }

        const histBox = $('diagHistory');
        histBox.textContent = '';
        metrics.history.slice(0, 8).forEach(h => {
            const tag = h.source === 'live' ? 'Diễn' : 'Test';
            const t = h.at ? new Date(h.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
            const chip = el('span', `${h.ok ? '●' : '✕'} ${tag} ${h.ms}ms (${t})`, histBox);
            chip.className = 'diag-chip ' + (h.ok ? 'ok' : 'err');
        });
        if ($('resetDiag')) {
            $('resetDiag').disabled = checkingAI || (!metrics.lastCheck && !metrics.history.length);
        }
    }

    async function refreshSttDiagnostic() {
        const st = await P.checkLocalSttStatus();
        if (st.available && st.ready) {
            $('diagStt').textContent = `🎙️ STT (${st.model_key}) sẵn sàng • ${st.ms || 0}ms`;
        } else if (st.available && st.loading) {
            $('diagStt').textContent = `⏳ STT (${st.model_key}) đang nạp mô hình…`;
        } else {
            $('diagStt').textContent = '⚪ STT cục bộ: ' + (st.error || 'chưa chạy');
        }
    }

    let localVoicePollTimer = null;
    async function refreshLocalVoiceStatus() {
        const box = $('localVoiceStatus');
        if (!box) return;
        clearTimeout(localVoicePollTimer);
        localVoicePollTimer = null;
        const st = await P.checkLocalVoiceStatus();
        if (!st || !st.available) {
            box.textContent = '⚪ VieNeu-TTS cục bộ: ' + ((st && st.vieneu_error) || 'chưa kết nối máy chủ http://127.0.0.1:8765 — hãy chạy "Chạy Phòng Tập Vai.bat".');
            return;
        }
        if (st.vieneu_ready) {
            box.textContent = '✅ VieNeu-TTS v3 Turbo (48 kHz) đã sẵn sàng — nhân bản giọng thật 1:1 miễn phí ngay trên máy bạn!';
        } else if (st.vieneu_loading) {
            box.textContent = '⏳ VieNeu-TTS đang nạp mô hình trong nền (tạm dùng bộ tái tạo cục bộ dự phòng khi chưa nạp xong)…';
            localVoicePollTimer = setTimeout(refreshLocalVoiceStatus, 3000);
        } else if (st.vieneu_error) {
            box.textContent = '⚠️ VieNeu-TTS chưa khả dụng (' + st.vieneu_error + ') — đang dùng bộ tái tạo giọng cục bộ dự phòng.';
        } else {
            box.textContent = 'ℹ️ Đang dùng bộ tái tạo giọng cục bộ (DSP).';
        }
    }

    async function runAICheck(times = 1) {
        if (checkingAI) return;
        checkingAI = true;
        $('checkAI').disabled = true;
        $('benchAI').disabled = true;
        if ($('resetDiag')) $('resetDiag').disabled = true;
        $('diagStatus').textContent = '⏳ Đang kiểm tra…';
        $('diagDetail').textContent = times > 1
            ? `Đang gửi ${times} lượt kiểm tra liên tiếp để đo tốc độ trung bình của AI…`
            : 'Đang gửi tín hiệu kiểm tra đến AI và đo thời gian trả lời…';
        try {
            let last = null;
            const samples = [];
            for (let i = 0; i < times; i++) {
                if (times > 1) $('diagDetail').textContent = `Đang đo lượt ${i + 1} / ${times}…`;
                last = await P.checkAIHealthAndSpeed();
                samples.push(last);
                renderDiagnosticsUI(last);
                if (!last.ok) break;
            }
            if (times > 1 && samples.length > 1) {
                const okSamples = samples.filter(s => s.ok);
                if (okSamples.length) {
                    const avg = Math.round(okSamples.reduce((s, x) => s + x.ms, 0) / okSamples.length);
                    const min = Math.min(...okSamples.map(x => x.ms));
                    const max = Math.max(...okSamples.map(x => x.ms));
                    $('diagDetail').textContent =
                        `Hoàn thành đo ${okSamples.length}/${times} lượt thành công.\n` +
                        `• Trung bình: ${P.formatLatency(avg)} (${P.classifySpeed(avg).text})\n` +
                        `• Nhanh nhất: ${min} ms  |  Chậm nhất: ${max} ms`;
                }
            }
            await refreshSttDiagnostic();
        } finally {
            checkingAI = false;
            $('checkAI').disabled = false;
            $('benchAI').disabled = false;
            const m = P.loadAIMetrics();
            if ($('resetDiag')) $('resetDiag').disabled = !m.lastCheck && !m.history.length;
        }
    }

    function syncCtdPresetHighlight() {
        const c = C() || {};
        const pk = c.presetKey || '';
        const nm = P.stripAccents(c.name || '');
        const active = pk === 'ctd_danthiem' ? 'danthiem'
            : pk === 'ctd_vunhuto' ? 'vunhuto'
            : pk === 'ctd_nguyenvu' ? 'nguyenvu'
            : nm.includes('dan thiem') ? 'danthiem'
            : nm.includes('vu nhu to') ? 'vunhuto'
            : nm.includes('nguyen vu') ? 'nguyenvu'
            : '';
        [['loadCtdDanThiem', 'danthiem'], ['loadCtdVuNhuTo', 'vunhuto'], ['loadCtdNguyenVu', 'nguyenvu']].forEach(([id, key]) => {
            const btn = $(id);
            if (!btn) return;
            const on = active === key;
            btn.classList.toggle('main', on);
            btn.classList.toggle('soft', !on);
            btn.setAttribute('aria-pressed', on);
        });
    }

    function loadCharacterToForm() {
        const st = P.getState();
        $('pick').textContent = '';
        st.list.forEach((c, i) => {
            el('option', c.name || 'Chưa đặt tên', $('pick')).value = i;
        });
        $('pick').value = st.i;
        PROFILE_FIELDS.forEach(k => { $(k).value = C()[k] || ''; });
        $('actor').value = st.actor || '';
        $('tts').checked = localStorage.getItem('ptv_tts_enabled') !== '0';
        $('sttmode').value = localStorage.getItem('ptv_stt_mode') || 'pho-small';
        $('confirmSend').checked = localStorage.getItem('ptv_confirm_send') === '1';
        $('replyDelay').value = localStorage.getItem('ptv_reply_delay') || '1';
        renderSubAIForm();
        syncVoiceTargetUI();
        syncCtdPresetHighlight();
        renderTrainUI();
        loadAISettings();
        renderDiagnosticsUI();
    }

    // ===========================
    // EVENT BINDINGS
    // ===========================
    PROFILE_FIELDS.forEach(k => {
        $(k).oninput = () => {
            C()[k] = $(k).value;
            if (k === 'name') {
                const opt = $('pick').options[P.getState().i];
                if (opt) opt.textContent = $(k).value || 'Chưa đặt tên';
                syncVoiceTargetUI();
                syncCtdPresetHighlight();
            }
            save();
        };
    });

    // Role Tabs (AI chính / AI phụ) & Sub-AI bindings
    if ($('tabMainProfile')) {
        $('tabMainProfile').onclick = () => {
            activeRoleTab = 'main';
            voiceTarget = 'main';
            syncRoleTabsUI();
            syncVoiceTargetUI();
        };
    }
    if ($('tabSubProfile')) {
        $('tabSubProfile').onclick = () => {
            activeRoleTab = 'sub';
            if (getSubAIs().length) voiceTarget = 'sub';
            renderSubAIForm();
            syncVoiceTargetUI();
        };
    }
    if ($('subPick')) {
        $('subPick').onchange = () => {
            activeSubIdx = +$('subPick').value;
            voiceTarget = 'sub';
            renderSubAIForm();
            syncVoiceTargetUI();
        };
    }
    if ($('subNew')) {
        $('subNew').onclick = () => {
            const subs = getSubAIs();
            subs.push(P.createEmptySubAI(`Vai phụ ${subs.length + 1}`));
            activeSubIdx = subs.length - 1;
            activeRoleTab = 'sub';
            voiceTarget = 'sub';
            save();
            renderSubAIForm();
            syncVoiceTargetUI();
            P.showToast('Đã thêm một vai AI phụ mới.');
        };
    }
    if ($('subExtract')) {
        $('subExtract').onclick = () => {
            const res = P.extractMissingSubAIsFromScript(C(), { enrichExisting: true, forceEnrich: true });
            const totalChanged = res.added + res.enriched;
            if (totalChanged > 0) {
                activeSubIdx = Math.min(activeSubIdx, Math.max(0, getSubAIs().length - 1));
                activeRoleTab = 'sub';
                voiceTarget = 'sub';
                renderSubAIForm();
                syncVoiceTargetUI();
                P.showToast(`✨ Đã quét kịch bản và điền đầy đủ hồ sơ cảm xúc cho: ${res.names.join(', ')}.`);
            } else {
                P.showToast('Tất cả vai phụ đã có đủ hồ sơ từ kịch bản.');
            }
        };
    }
    if ($('subDel')) {
        const b = $('subDel'), label = b.textContent;
        let t;
        b.onclick = () => {
            const subs = getSubAIs();
            if (!subs.length) return;
            if (b.textContent === label) {
                b.textContent = 'Bấm lại để xóa';
                t = setTimeout(() => { b.textContent = label; }, 3000);
            } else {
                clearTimeout(t);
                b.textContent = label;
                const dead = subs[activeSubIdx];
                if (dead && dead.id) P.delVoiceFile(dead.id);
                subs.splice(activeSubIdx, 1);
                activeSubIdx = Math.max(0, activeSubIdx - 1);
                if (!subs.length) voiceTarget = 'main';
                save();
                renderSubAIForm();
                syncVoiceTargetUI();
                P.showToast('Đã xóa vai AI phụ.');
            }
        };
    }
    [['subName', 'name'], ['subEmo', 'temo'], ['subBio', 'bio'], ['subVoice', 'voice'], ['subScene', 'scene']].forEach(([elId, key]) => {
        if (!$(elId)) return;
        const ev = elId === 'subEmo' ? 'onchange' : 'oninput';
        $(elId)[ev] = () => {
            const sub = getActiveSub();
            if (!sub) return;
            sub[key] = $(elId).value;
            save();
            if (key === 'name') {
                const label = sub.name || `Vai phụ #${activeSubIdx + 1}`;
                if ($('subPick').options[activeSubIdx]) $('subPick').options[activeSubIdx].textContent = label;
                if ($('voiceSubPick') && $('voiceSubPick').options[activeSubIdx]) $('voiceSubPick').options[activeSubIdx].textContent = label;
                syncRoleTabsUI();
                if (voiceTarget === 'sub' && $('voiceTargetBanner')) {
                    $('voiceTargetBanner').textContent = `Đang chỉnh giọng cho: 👥 AI phụ — ${label} (dùng khi Tự trình diễn)`;
                }
            }
        };
    });

    // Voice target switcher (AI chính / AI phụ)
    if ($('vtMain')) {
        $('vtMain').onclick = () => {
            P.hush();
            voiceTarget = 'main';
            syncVoiceTargetUI();
        };
    }
    if ($('vtSub')) {
        $('vtSub').onclick = () => {
            P.hush();
            if (!getSubAIs().length) {
                activeRoleTab = 'sub';
                syncRoleTabsUI();
                P.showToast('Chưa có AI phụ nào — hãy bấm "Quét vai từ kịch bản" hoặc "Thêm AI phụ" ở mục 1.');
                return;
            }
            voiceTarget = 'sub';
            syncVoiceTargetUI();
        };
    }
    if ($('voiceSubPick')) {
        $('voiceSubPick').onchange = () => {
            P.hush();
            activeSubIdx = +$('voiceSubPick').value;
            voiceTarget = 'sub';
            if ($('subPick')) $('subPick').value = activeSubIdx;
            renderSubAIForm();
            syncVoiceTargetUI();
        };
    }

    $('actor').oninput = () => {
        P.getState().actor = $('actor').value;
        save();
    };

    $('pick').onchange = () => {
        P.hush();
        const st = P.getState();
        st.i = +$('pick').value;
        activeSubIdx = 0;
        voiceTarget = 'main';
        activeRoleTab = 'main';
        const cur = C();
        if (cur && cur.presetKey === 'ctd_danthiem' && (!st.actor || P.stripAccents(st.actor).includes('dan thiem'))) {
            st.actor = 'Vũ Như Tô';
        } else if (cur && cur.presetKey === 'ctd_vunhuto' && (!st.actor || P.stripAccents(st.actor).includes('vu nhu to'))) {
            st.actor = 'Đan Thiềm';
        } else if (cur && cur.presetKey === 'ctd_nguyenvu' && (!st.actor || P.stripAccents(st.actor).includes('nguyen vu'))) {
            st.actor = 'Vũ Như Tô';
        }
        save();
        loadCharacterToForm();
    };

    $('new').onclick = () => {
        P.hush();
        const st = P.getState();
        st.list.push(P.createEmptyChar());
        st.i = st.list.length - 1;
        save();
        loadCharacterToForm();
        P.showToast('Đã thêm nhân vật mới.');
    };

    (() => {
        const b = $('del'), label = b.textContent;
        let t;
        b.onclick = () => {
            if (b.textContent === label) {
                b.textContent = 'Bấm lại để xóa';
                t = setTimeout(() => { b.textContent = label; }, 3000);
            } else {
                clearTimeout(t);
                b.textContent = label;
                const st = P.getState();
                if (st.list.length > 1) {
                    const dead = st.list[st.i];
                    if (dead && dead.id) {
                        P.delVoiceFile(dead.id);
                        P.delVoiceFile('vid_' + dead.id);
                    }
                    if (dead && Array.isArray(dead.subAIs)) {
                        dead.subAIs.forEach(s => { if (s && s.id) P.delVoiceFile(s.id); });
                    }
                    st.list.splice(st.i, 1);
                    st.i = 0;
                    activeSubIdx = 0;
                    voiceTarget = 'main';
                    save();
                    loadCharacterToForm();
                    P.showToast('Đã xóa nhân vật.');
                } else {
                    P.showToast('Cần giữ lại ít nhất một nhân vật.');
                }
            }
        };
    })();

    // Script editor & training bindings
    $('scriptText').oninput = () => {
        C().script = $('scriptText').value;
        const total = P.getScriptLines(C(), P.getState().actor).length;
        if (C().scriptPos > total) C().scriptPos = 0;
        save();
        updateScriptCounters();
    };

    $('strictScript').onchange = () => {
        C().strictScript = $('strictScript').checked;
        save();
    };

    if ($('contextRef')) {
        $('contextRef').oninput = () => {
            C().contextRef = $('contextRef').value;
            save();
            renderTrainUI();
        };
    }

    if ($('scopeLock')) {
        $('scopeLock').onchange = () => {
            C().scopeLock = $('scopeLock').checked;
            save();
            renderTrainUI();
        };
    }

    if ($('emotionProsody')) {
        $('emotionProsody').onchange = () => {
            C().emotionProsody = $('emotionProsody').checked;
            save();
            renderTrainUI();
        };
    }

    if ($('loadCtdDanThiem')) {
        $('loadCtdDanThiem').onclick = () => {
            P.hush();
            P.applyCuuTrungDaiToChar(C(), 'danthiem');
            loadCharacterToForm();
            P.showToast('✅ Đã nạp kịch bản Cửu Trùng Đài (Lớp I–II) vai Đan Thiềm + bối cảnh Lớp III–IX (giữ nguyên giọng đã học).');
        };
    }

    if ($('loadCtdVuNhuTo')) {
        $('loadCtdVuNhuTo').onclick = () => {
            P.hush();
            P.applyCuuTrungDaiToChar(C(), 'vunhuto');
            loadCharacterToForm();
            P.showToast('✅ Đã nạp kịch bản Cửu Trùng Đài (Lớp I–II) vai Vũ Như Tô + bối cảnh Lớp III–IX (giữ nguyên giọng đã học).');
        };
    }

    if ($('loadCtdNguyenVu')) {
        $('loadCtdNguyenVu').onclick = () => {
            P.hush();
            P.applyCuuTrungDaiToChar(C(), 'nguyenvu');
            loadCharacterToForm();
            P.showToast('✅ Đã nạp kịch bản Cửu Trùng Đài (Lớp II) vai Nguyễn Vũ + bối cảnh Lớp III–IX (giữ nguyên giọng đã học).');
        };
    }

    $('clearScript').onclick = () => {
        C().script = '';
        C().scriptPos = 0;
        save();
        renderTrainUI();
        P.showToast('Đã xóa kịch bản đã soạn.');
    };

    $('tfToEditor').onclick = () => {
        const c = C();
        const files = Array.isArray(c.tfiles) ? c.tfiles : [];
        if (!files.length) return;
        const merged = files.map(f => f.text).join('\n');
        c.script = ((c.script || '').trim() ? c.script.trim() + '\n' : '') + merged;
        c.tfiles = [];
        c.scriptPos = 0;
        save();
        renderTrainUI();
        P.showToast('Đã gộp nội dung file vào ô soạn kịch bản để bạn dễ sắp xếp chỉnh sửa.');
    };

    $('tvup').onclick = () => $('tvfile').click();
    $('tvfile').onchange = async e => {
        const f = e.target.files[0];
        e.target.value = '';
        if (!f) return;
        $('tvname').textContent = 'Đang nạp và phân tích nhịp điệu, cảm xúc từ video…';
        const id = 'vid_' + cid(C());
        await P.saveVoiceFile(id, f);
        const pros = await P.analyzeVideoProsody(f);
        C().tvmeta = { name: f.name, dur: pros ? pros.dur : 0, summary: pros ? pros.summary : '' };
        save();
        await renderTrainUI();
        P.showToast('Đã nạp video mẫu "' + f.name + '".');
    };
    $('tvid').onloadedmetadata = () => {
        if (C().tvmeta && !C().tvmeta.dur && isFinite($('tvid').duration)) {
            C().tvmeta.dur = $('tvid').duration;
            save();
            const m = C().tvmeta;
            $('tvname').textContent = '✅ Đã chèn video: ' + m.name + ' (' + m.dur.toFixed(1) + 's)' + (m.summary ? ' • ' + m.summary : '');
        }
    };
    $('tvclr').onclick = async () => {
        await P.delVoiceFile('vid_' + cid(C()));
        C().tvmeta = null;
        save();
        await renderTrainUI();
        P.showToast('Đã xóa video đoạn thoại mẫu.');
    };
    if ($('tvCloneVoice')) {
        $('tvCloneVoice').onclick = async () => {
            const c = C();
            const vrec = await P.getVoiceFile('vid_' + cid(c));
            if (!vrec || !vrec.blob) { P.showToast('Chưa có video huấn luyện để tách giọng.'); return; }
            const btn = $('tvCloneVoice');
            btn.disabled = true;
            $('vinfo').textContent = `⏳ Đang tách âm thanh & nhân bản giọng 1:1 VieNeu-TTS từ video "${vrec.name}"…`;
            try {
                await P.saveVoiceFile(cid(c), vrec.blob);
                c.sex = 'c';
                c.vmode = 'local-transfer';
                const learned = await P.learnVoiceOnServer(cid(c), vrec.blob, vrec.name, true);
                if (learned && learned.ok) {
                    c.vmeta = Object.assign({}, c.vmeta || {}, {
                        hz: learned.hz, sex: learned.sex, paceRate: learned.pace_rate, dur: learned.dur, profileText: learned.profile_text
                    });
                    save();
                    voiceTarget = 'main';
                    syncVoiceTargetUI();
                    $('vinfo').textContent = learned.vieneu_enrolled
                        ? `✅ Đã nhân bản giọng 1:1 VieNeu-TTS từ video "${vrec.name}" cho ${c.name}! (${learned.profile_text})`
                        : `⚠️ Đã lưu file giọng từ video nhưng VieNeu-TTS chưa nạp xong: ${learned.enroll_error || 'đang tải…'}`;
                    P.showToast('✅ Đã tách & nhân bản giọng từ video cho ' + (c.name || 'AI chính') + '!');
                } else {
                    save();
                    voiceTarget = 'main';
                    syncVoiceTargetUI();
                    $('vinfo').textContent = '⚠️ Không kết nối được máy chủ VieNeu-TTS. Hãy mở bằng "Chạy Phòng Tập Vai.bat".';
                }
            } finally {
                btn.disabled = false;
            }
        };
    }
    if ($('trainCurrentVoice')) {
        $('trainCurrentVoice').onclick = async () => {
            const { vp, voiceKey, label } = getActiveVoiceTarget();
            const rec = await P.getVoiceFile(voiceKey);
            if (!rec || !rec.blob) { P.showToast('Chưa có file giọng để huấn luyện.'); return; }
            const btn = $('trainCurrentVoice');
            btn.disabled = true;
            if ($('trainProgress')) $('trainProgress').textContent = `⏳ Đang đăng ký & khóa giọng VieNeu-TTS cho ${label}…`;
            try {
                vp.sex = 'c';
                vp.vmode = 'local-transfer';
                const learned = await P.learnVoiceOnServer(voiceKey, rec.blob, rec.name, true);
                if (learned && learned.ok && learned.vieneu_enrolled) {
                    vp.vmeta = Object.assign({}, vp.vmeta || {}, {
                        hz: learned.hz, sex: learned.sex, paceRate: learned.pace_rate, dur: learned.dur, profileText: learned.profile_text
                    });
                    save();
                    await renderVoiceFileUI();
                    if ($('trainProgress')) $('trainProgress').textContent = `✅ Đã huấn luyện xong giọng VieNeu-TTS 1:1 cho ${label}! (${learned.profile_text})`;
                    P.showToast(`✅ Đã khóa giọng VieNeu-TTS cho ${label}!`);
                } else {
                    if ($('trainProgress')) $('trainProgress').textContent = `⚠️ Chưa huấn luyện được: ${(learned && learned.enroll_error) || 'kiểm tra server đang chạy.'}`;
                }
            } finally {
                btn.disabled = false;
            }
        };
    }
    if ($('trainAllScript')) {
        $('trainAllScript').onclick = async () => {
            const btn = $('trainAllScript');
            btn.disabled = true;
            const prog = $('trainProgress');
            if (prog) prog.textContent = '⏳ Đang bắt đầu nhân bản dàn vai & huấn luyện toàn bộ câu thoại qua VieNeu-TTS…';
            try {
                const res = await P.pretrainScriptVoicesOnServer(C(), msg => { if (prog) prog.textContent = msg; });
                if (!res || !res.ok) {
                    if (prog) prog.textContent = '⚠️ ' + ((res && res.error) || 'Không thể huấn luyện toàn bộ kịch bản.');
                    return;
                }
                const summary = `✅ Hoàn tất! Đã nhân bản ${res.sync.enrolled} vai • Tổng hợp mới ${res.trained} câu • Sẵn cache ${res.cached} câu • Bỏ qua ${res.skipped} • Lỗi ${res.failed}.`;
                if (prog) prog.textContent = summary;
                P.showToast(summary);
                await renderVoiceFileUI();
            } finally {
                btn.disabled = false;
            }
        };
    }

    $('tfup').onclick = () => $('tffile').click();
    $('tffile').onchange = async e => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (!picked.length) return;
        if (!Array.isArray(C().tfiles)) C().tfiles = [];
        let added = 0;
        for (const f of picked) {
            try {
                const parsed = await P.parseDialogueFile(f);
                if (!parsed.lines) { P.showToast('File "' + f.name + '" không có nội dung thoại.'); continue; }
                const ex = C().tfiles.findIndex(x => x.name === parsed.name);
                if (ex >= 0) C().tfiles[ex] = parsed; else C().tfiles.push(parsed);
                added++;
            } catch (err) {
                P.showToast('Lỗi đọc "' + f.name + '": ' + (err.message || err));
            }
        }
        if (added) {
            C().scriptPos = 0;
            save();
            await renderTrainUI();
            P.showToast('Đã nạp ' + added + ' file thoại vào kịch bản.');
        }
    };
    $('tfclr').onclick = () => {
        C().tfiles = [];
        C().scriptPos = 0;
        save();
        renderTrainUI();
        P.showToast('Đã xóa tất cả file thoại.');
    };
    $('temo').onchange = () => { C().temo = $('temo').value; save(); renderTrainUI(); };
    $('tvnote').oninput = () => { C().tvnote = $('tvnote').value; save(); };

    // Voice & Mic bindings (áp dụng cho AI chính hoặc AI phụ đang chọn)
    ['vn', 'pitch', 'rate'].forEach(k => {
        const handler = () => {
            const { vp } = getActiveVoiceTarget();
            vp[k] = $(k).value;
            if (k === 'vn' && $(k).value) {
                if ($(k).value === ONLINE_VI_F) vp.sex = 'f';
                else {
                    const v = (tts ? tts.getVoices() : []).find(x => x.name === $(k).value);
                    const g = v ? P.guessVoiceGender(v) : '';
                    if (g) vp.sex = g; else if (vp.sex === 'c') vp.sex = 'f';
                }
                voices();
            }
            updateRangeLabels();
            syncRoleTabsUI();
            save();
        };
        $(k).onchange = handler;
        if (k !== 'vn') $(k).oninput = handler;
    });

    ['f', 'm'].forEach(x => {
        $('s' + x).onclick = () => {
            const { vp, voiceKey } = getActiveVoiceTarget();
            vp.sex = x;
            vp.vn = '';
            vp.pitch = 1;
            $('pitch').value = 1;
            updateRangeLabels();
            save();
            voices();
            syncRoleTabsUI();
            $('tts').checked = true;
            try { localStorage.setItem('ptv_tts_enabled', '1'); } catch (e) { }
            P.unlock();
            P.speak(x === 'm' ? 'Đây là giọng nam của ' + (vp.name || 'nhân vật') + '.' : 'Đây là giọng nữ của ' + (vp.name || 'nhân vật') + '.', { forceSound: true, voiceProfile: vp, voiceKey });
        };
    });

    $('sc').onclick = async () => {
        const { vp, voiceKey } = getActiveVoiceTarget();
        const rec = await P.getVoiceFile(voiceKey);
        if (!rec || !rec.blob) { $('vfile').click(); return; }
        vp.sex = 'c';
        save();
        voices();
        syncRoleTabsUI();
        $('tts').checked = true;
        try { localStorage.setItem('ptv_tts_enabled', '1'); } catch (e) { }
        P.unlock();
        P.speak('Xin chào, tôi là ' + (vp.name || 'nhân vật') + '. Ta bắt đầu nhé.', { forceSound: true, voiceProfile: vp, voiceKey });
    };

    $('vup').onclick = () => $('vfile').click();
    $('vfile').onchange = async e => {
        const f = e.target.files[0];
        e.target.value = '';
        if (!f) return;
        const { vp, voiceKey, label } = getActiveVoiceTarget();
        $('vfname').textContent = 'Đang nạp và phân tích file giọng nói…';
        await P.saveVoiceFile(voiceKey, f);
        const meta = await P.analyzeVoiceFile(f);
        vp.vmeta = meta;
        vp.elVoiceId = '';
        vp.sex = 'c';
        const hasKey = !!(localStorage.getItem('ptv_el_key') || '').trim();
        if (!(hasKey && vp.vmode === 'clone')) vp.vmode = 'local-transfer';
        save();
        voices();
        syncRoleTabsUI();
        await renderVoiceFileUI();
        $('tts').checked = true;
        P.unlock();
        if (vp.vmode === 'local-transfer') {
            $('vinfo').textContent = '⏳ Đang trích mô hình & đăng ký giọng nhân bản 1:1 VieNeu-TTS từ "' + f.name + '"…';
            const learned = await P.learnVoiceOnServer(voiceKey, f, f.name, true);
            if (learned && learned.ok) {
                vp.vmeta = Object.assign({}, vp.vmeta || {}, {
                    hz: learned.hz,
                    sex: learned.sex,
                    paceRate: learned.pace_rate,
                    dur: learned.dur,
                    profileText: learned.profile_text
                });
                save();
                await renderVoiceFileUI();
                $('vinfo').textContent = learned.vieneu_enrolled
                    ? '✅ Đã nhân bản & khóa giọng 1:1 VieNeu-TTS (' + label + ') — ' + learned.profile_text + '. Bấm "🔊 Nghe thử giọng" để nghe AI nói đúng giọng thật!'
                    : '✅ Đã lưu file giọng "' + f.name + '" cho ' + label + ' (' + learned.profile_text + '). VieNeu-TTS đang nạp — bấm "🧬 Huấn luyện giọng AI này" sau ít giây.';
            } else {
                $('vinfo').textContent = 'Đã nạp "' + f.name + '" cho ' + label + (meta && meta.profileText ? ' (' + meta.profileText + ')' : '') + '. Hãy mở ứng dụng qua "Chạy Phòng Tập Vai.bat" để dùng bộ tái tạo chất giọng cục bộ miễn phí!';
            }
        } else {
            $('vinfo').textContent = 'Đã nạp file "' + f.name + '" cho ' + label + '. Bấm "🔊 Nghe thử giọng" để nhân bản trên ElevenLabs!';
        }
    };

    $('vclr').onclick = async () => {
        P.hush();
        const { vp, voiceKey } = getActiveVoiceTarget();
        await P.delVoiceFile(voiceKey);
        vp.vmeta = null;
        vp.elVoiceId = '';
        if (vp.sex === 'c') vp.sex = 'f';
        save();
        voices();
        syncRoleTabsUI();
        await renderVoiceFileUI();
        $('vinfo').textContent = 'Đã xóa file giọng nói của ' + (vp.name || 'nhân vật') + '.';
    };

    $('vmode').onchange = () => {
        const { vp } = getActiveVoiceTarget();
        vp.vmode = $('vmode').value;
        $('vkey-wrap').hidden = vp.vmode !== 'clone';
        save();
    };
    $('vkey').oninput = () => {
        const key = $('vkey').value.trim();
        try { localStorage.setItem('ptv_el_key', key); } catch (e) { }
        if (key) {
            const { vp } = getActiveVoiceTarget();
            if (vp.vmode !== 'clone') {
                vp.vmode = 'clone';
                $('vmode').value = 'clone';
                $('vkey-wrap').hidden = false;
                save();
            }
        }
    };
    if ($('checkElKey')) {
        $('checkElKey').onclick = async () => {
            const key = $('vkey').value.trim();
            if ($('elStatus')) $('elStatus').textContent = '⏳ Đang kiểm tra tài khoản ElevenLabs và tải danh sách giọng…';
            $('checkElKey').disabled = true;
            try {
                const res = await P.checkElevenLabsAccount(key);
                if (!res.ok) {
                    if ($('elStatus')) $('elStatus').textContent = '❌ ' + res.message;
                    P.showToast('❌ ' + res.message);
                } else {
                    const left = Math.max(0, (res.character_limit || 0) - (res.character_count || 0));
                    const cloneTxt = res.can_use_instant_voice_cloning ? '✅ Hỗ trợ nhân bản từ file' : '⚠️ Gói hiện tại CHƯA bật nhân bản từ file (chỉ dùng giọng có sẵn)';
                    const quotaTxt = res.tier === 'restricted_key' ? (res.note || 'Key giới hạn quyền') : `Gói: ${res.tier || 'free'} • Còn ${left.toLocaleString('vi-VN')} ký tự`;
                    const msg = `✅ Kết nối thành công (${quotaTxt}) • ${cloneTxt} • ${(res.voices || []).length} giọng.`;
                    if ($('elStatus')) $('elStatus').textContent = msg;
                    populateElVoiceDropdown(getActiveVoiceTarget().vp.elVoiceId || '');
                    P.showToast('✅ Đã kiểm tra ElevenLabs API Key!');
                }
            } finally {
                $('checkElKey').disabled = false;
            }
        };
    }
    if ($('switchAllLocal')) {
        $('switchAllLocal').onclick = async () => {
            P.hush();
            P.switchAllVoicesToLocalTransfer(true);
            voices();
            syncRoleTabsUI();
            await renderVoiceFileUI();
            if ($('elStatus')) $('elStatus').textContent = '';
            $('vinfo').textContent = '✅ Đã chuyển AI chính & toàn bộ AI phụ sang chế độ học giọng cục bộ miễn phí (không cần ElevenLabs Key). Bấm "🔊 Nghe thử giọng" để dùng ngay!';
            P.showToast('✅ Đã chuyển sang chế độ học giọng cục bộ miễn phí (không cần ElevenLabs Key)!');
        };
    }
    if ($('recloneEl')) {
        $('recloneEl').onclick = async () => {
            const { vp, voiceKey } = getActiveVoiceTarget();
            vp.elVoiceId = '';
            save();
            await renderVoiceFileUI();
            const rec = await P.getVoiceFile(voiceKey);
            if (rec && rec.blob) {
                P.showToast('🔄 Đã đặt lại — bấm "🔊 Nghe thử giọng" để nhân bản lại từ file.');
            }
        };
    }
    if ($('clearElCache')) {
        $('clearElCache').onclick = async () => {
            const n = await P.clearElevenLabsCache();
            P.showToast(`🧹 Đã xóa ${n} câu thoại ElevenLabs trong cache.`);
        };
    }
    if ($('elVoicePick')) {
        $('elVoicePick').onchange = async () => {
            const { vp } = getActiveVoiceTarget();
            vp.elVoiceId = $('elVoicePick').value || '';
            if (vp.elVoiceId) {
                vp.sex = 'c';
                vp.vmode = 'clone';
            }
            save();
            voices();
            syncRoleTabsUI();
            await renderVoiceFileUI();
            P.showToast(vp.elVoiceId ? '✅ Đã gắn giọng ElevenLabs có sẵn cho ' + (vp.name || 'nhân vật') + '.' : 'Đã chuyển lại sang tự động nhân bản từ file đã tải.');
        };
    }
    $('vprev').onplay = () => { if (tts && (tts.speaking || tts.pending)) tts.cancel(); P.stopAudio(true); };
    $('test').onclick = () => {
        const { vp, voiceKey } = getActiveVoiceTarget();
        $('tts').checked = true;
        try { localStorage.setItem('ptv_tts_enabled', '1'); } catch (e) { }
        P.unlock();
        P.speak('Xin chào, tôi là ' + (vp.name || 'nhân vật AI') + '. Ta bắt đầu nhé.', { forceSound: true, voiceProfile: vp, voiceKey });
    };
    $('stopVoice').onclick = () => P.hush();
    $('tts').onchange = () => { try { localStorage.setItem('ptv_tts_enabled', $('tts').checked ? '1' : '0'); } catch (e) { } };

    $('sttmode').onchange = async () => {
        const v = $('sttmode').value;
        try { localStorage.setItem('ptv_stt_mode', v); } catch (e) { }
        if (v !== 'gemini-audio') {
            try {
                await fetch(P.apiUrl('/api/stt/model'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model_key: v }) });
                refreshSttDiagnostic();
            } catch (e) { }
        }
        P.showToast('Đã lưu chế độ nhận giọng nói.');
    };

    $('replyDelay').oninput = () => {
        updateRangeLabels();
        try { localStorage.setItem('ptv_reply_delay', $('replyDelay').value); } catch (e) { }
    };

    $('confirmSend').onchange = () => {
        try { localStorage.setItem('ptv_confirm_send', $('confirmSend').checked ? '1' : '0'); } catch (e) { }
    };

    // AI Connection & Diagnostics bindings
    ['aiprovider', 'aikey', 'aimodel', 'aiurl'].forEach(id => {
        const ev = id === 'aiprovider' ? 'onchange' : 'oninput';
        $(id)[ev] = () => {
            try {
                localStorage.setItem('ptv_ai_provider', $('aiprovider').value);
                localStorage.setItem('ptv_ai_key', $('aikey').value.trim());
                localStorage.setItem('ptv_ai_model', $('aimodel').value.trim());
                localStorage.setItem('ptv_ai_url', $('aiurl').value.trim());
            } catch (e) { }
            loadAISettings();
        };
    });

    $('checkAI').onclick = () => runAICheck(1);
    $('benchAI').onclick = () => runAICheck(3);
    $('resetDiag').onclick = () => {
        if (checkingAI) return;
        P.clearAIMetrics();
        $('diagDetail').textContent = 'Bấm "🔍 Kiểm tra AI ngay" để xác nhận AI có đang hoạt động không và đo tốc độ phản hồi thực tế (ms / giây).';
        renderDiagnosticsUI(null);
        P.showToast('Đã xóa lịch sử kiểm tra tốc độ AI.');
    };

    // Sync across tabs if Stage page updates state/metrics
    window.addEventListener('storage', ev => {
        if (ev.key === 'ptv') { P.reloadState(); loadCharacterToForm(); }
        if (ev.key === 'ptv_ai_metrics') renderDiagnosticsUI();
    });

    if (tts) tts.onvoiceschanged = voices;

    (async () => {
        if (window.claude) {
            try {
                const sample = await window.claude.use('sample');
                P.setClaudeSample(sample);
            } catch (e) { }
        }
        loadCharacterToForm();
        refreshSttDiagnostic();
        refreshLocalVoiceStatus();
        P.getServerVoiceProfiles();
    })();
})();
