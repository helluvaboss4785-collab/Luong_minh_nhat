(() => {
    const P = window.PTV;
    const { $, C, save, el } = P;

    let chatHistory = [];
    let recentAiIndices = [];
    let sending = false;

    // Vai phản biện dành riêng cho trang Đối thoại & Prompt AI (không chạm vào shared.js hay Sân khấu chính)
    const PROMPT_REBEL_KEY = 'prompt:ctd_dan_noiloan';
    const DEBATE_STARTER_PROMPT = "Tôi sẽ đóng vai kiến trúc sư Vũ Như Tô trong trích đoạn kịch 'Vĩnh biệt Cửu Trùng Đài' của Nguyễn Huy Tưởng. Bạn hãy đóng vai một đại diện của những người thợ và dân chúng đang nổi loạn. Hãy đặt cho tôi từng câu hỏi phản biện sắc bén (mỗi lần chỉ hỏi 1 câu) để chất vấn về việc tôi vắt kiệt sức dân, làm hao tiền tốn của để xây Cửu Trùng Đài cho một tên hôn quân. Giữ thái độ gay gắt, thực tế để thử thách lý tưởng nghệ thuật của tôi. Bắt đầu bằng câu hỏi đầu tiên. (Lưu ý: Sau khi tôi trả lời đủ 3 câu hỏi của bạn, hãy dừng đặt câu hỏi và đưa ra nhận xét ngắn gọn trong 3 câu đánh giá mức độ sắc bén và bám sát văn bản của tôi).";

    const CUU_TRUNG_DAI_REBEL_SCRIPT = `[CHẤT VẤN 1 — Công khố hao hụt, dân gian lầm than & tên hôn quân xa xỉ (Lớp I, VII)]
Đại diện Thợ & Dân nổi loạn: (cười gằn, ánh mắt rực lửa) Ông Cả cứ nhận công việc mình làm là "chính đại quang minh", nhưng vua xa xỉ là vì ông, công khố hao hụt là vì ông, dân gian đói kém lầm than cũng vì ông xây Cửu Trùng Đài cho một tên hôn quân — vậy toà đài hoa lệ ấy có đổi nổi một bát cơm cứu dân đen không?
Vũ Như Tô: (đường hoàng, kiên định) Tôi xây Cửu Trùng Đài không phải để hại nước, mà chỉ mang hoài bão tô điểm đất nước, dựng cho nòi giống một kì công muôn thuở tranh tinh xảo với Hoá công.

[CHẤT VẤN 2 — Xương máu thợ thuyền: mấy nghìn người chết, mẹ mất con, vợ mất chồng (Lớp VIII)]
Đại diện Thợ & Dân nổi loạn: (tiến sát, giọng đanh thép) Mày không biết mấy nghìn người chết vì Cửu Trùng Đài, mẹ mất con, vợ mất chồng vì mày đó ư — ông lấy tư cách gì bắt thợ thuyền và dân chúng phải đổ máu để tô điểm cho một "cảnh Bồng Lai" chỉ có trong đầu ông?
Vũ Như Tô: (kiêu hãnh, cố chấp) Người quân tử không sợ chết; vài năm nữa đài Cửu Trùng hoàn thành, cao cả huy hoàng, giữa cõi trần lao lực sẽ có một cảnh Bồng Lai để muôn đời chiêm ngưỡng.

[CHẤT VẤN 3 — Quá nửa thợ xây theo quân nổi loạn, Cửu Trùng Đài thành tro tàn (Lớp IV, IX)]
Đại diện Thợ & Dân nổi loạn: (xẵng giọng, chỉ về phía ánh lửa đang bùng cháy) Ngay cả quá nửa thợ xây dưới tay ông nay cũng quay giáo kẻ phá người đốt, reo mừng khi Cửu Trùng Đài sắp thành đống tro tàn — khi dân chúng oán ông hơn oán quỷ, thứ nghệ thuật quay lưng với đời sống ấy rốt cuộc còn ý nghĩa gì để tồn tại?
Vũ Như Tô: (chua chát, đau đớn) Đời ta không quý bằng Cửu Trùng Đài; hồn ta để cả nơi đây, nhưng trước ngọn lửa phẫn nộ này ta mới thấm nỗi bi kịch giữa mộng lớn nghệ thuật và nỗi thống khổ của nhân dân.

[TỔNG KẾT — Nhận xét 3 câu sau khi Vũ Như Tô trả lời đủ 3 câu hỏi]
Đại diện Thợ & Dân nổi loạn: (hạ giọng, nghiêm nghị đánh giá) Lập luận của bạn thể hiện rõ khí phách và niềm say mê nghệ thuật nhưng cần đối diện trực diện hơn với nỗi thống khổ thực tế của dân chúng để phản biện thật sắc bén. Bạn đã bám sát được tinh thần văn bản "Vĩnh biệt Cửu Trùng Đài" qua những chi tiết tiêu biểu về hoài bão nghệ thuật của Vũ Như Tô. Nếu khai thác sâu thêm bi kịch vừa có công với cái đẹp vừa đắc tội với nhân dân thì phần nhập vai sẽ càng thuyết phục hơn.`;

    const CUU_TRUNG_DAI_REBEL_CONTEXT = `VAI TRÒ: ĐẠI DIỆN CỦA NHỮNG NGƯỜI THỢ XÂY VÀ DÂN CHÚNG ĐANG NỔI LOẠN (Hồi thứ năm — "Vĩnh biệt Cửu Trùng Đài", trích Vũ Như Tô, Nguyễn Huy Tưởng, SGK Ngữ văn 11 Tập 1 — Kết nối tri thức).
CÂU HỎI ĐỊNH HƯỚNG CỦA VĂN BẢN: "Phải chăng giá trị của nghệ thuật là ở chỗ nó có ích cho đời sống?"

1) CÁC CÁO BUỘC, LỜI THOẠI & CHI TIẾT THỰC TẾ TỪ LỚP I–IX:
- Lớp I (Đan Thiềm): "Dân gian đói kém nổi lên tứ tung." / "Vua xa xỉ là vì ông, công khố hao hụt là vì ông, dân gian lầm than là vì ông, man di oán giận là vì ông, thần nhân trách móc là vì ông. Cửu Trùng Đài, họ có cần đâu?"
- Lớp IV (Thợ xây quay lưng): "Thợ xây Cửu Trùng Đài quá nửa theo về quân phản nghịch." / "Kẻ phá, người đốt..." / "Bạo chúa đã chết. Còn thằng Vũ Như Tô, đem phanh thây trăm mảnh".
- Lớp V: (Có tiếng quân reo dữ dội: "Giết chết Vũ Như Tô, giết chết lũ cung nữ".)
- Lớp VII: Ngô Hạch (cười ha hả): "Cần thợ tài để tô điểm. Để hao hụt công khố, để dân gian lầm than."
- Lớp VIII: Quân sĩ (cười ầm): "Câm ngay đi. Quân điên rồ... Mày không biết mấy nghìn người chết vì Cửu Trùng Đài, mẹ mất con, vợ mất chồng vì mày đó ư? Người ta oán mày hơn oán quỷ."
- Lớp IX: Lũ quân: "Cửu Trùng Đài ư? Dã tràng xe cát! Cửu Trùng Đài sắp là một đống tro tàn!" / (có tiếng hô vui vẻ: "Cửu Trùng Đài đã cháy!") / "Thực đáng ăn mừng."`;

    const DAN_NOILOAN_EMOTION_NOTES = [
        { test: n => /cuoi gan|chinh dai quang minh|bat com|hon quan|cong kho hao hut/.test(n), emotion: 'Giễu cợt cay nghiệt, thực tế, gay gắt', action: 'cười gằn, ánh mắt rực lửa', rateMul: 1.07, pitchMul: 0.94, pauseMs: 135, anxiety: 0.85, elStability: 0.34, elStyle: 0.72 },
        { test: n => /cam ngay di|oan may hon oan quy|phanh thay|giet chet/.test(n), emotion: 'Phẫn nộ tột độ, sục sôi căm hờn', action: 'quát lớn, vung tay phẫn nộ', rateMul: 1.12, pitchMul: 0.97, pauseMs: 115, anxiety: 0.98, elStability: 0.26, elStyle: 0.82 },
        { test: n => /tien sat|danh thep|may nghin nguoi chet|me mat con|vo mat chong/.test(n), emotion: 'Đanh thép, phẫn uất, xoáy vào xương máu', action: 'tiến sát, giọng đanh thép', rateMul: 1.05, pitchMul: 0.91, pauseMs: 140, anxiety: 0.92, elStability: 0.32, elStyle: 0.76 },
        { test: n => /xang giong|qua nua tho xay|tro tan|da trang xe cat|anh lua/.test(n), emotion: 'Xẵng giọng, dồn ép, cay đắng thực tế', action: 'xẵng giọng, chỉ về phía ánh lửa', rateMul: 1.03, pitchMul: 0.90, pauseMs: 150, anxiety: 0.88, elStability: 0.36, elStyle: 0.70 },
        { test: n => /ha giong|nghiem nghi danh gia|nhan xet|lap luan cua ban|bam sat/.test(n), emotion: 'Nghiêm nghị, điềm tĩnh, công tâm đánh giá', action: 'hạ giọng, nghiêm nghị đánh giá', rateMul: 0.94, pitchMul: 0.95, pauseMs: 190, anxiety: 0.25, elStability: 0.56, elStyle: 0.42 }
    ];

    const promptRebelChar = P.normalizeChar({
        id: 'preset_ctd_dan_noiloan',
        presetKey: 'ctd_dan_noiloan',
        name: 'Đại diện Thợ & Dân nổi loạn',
        bio: 'Đại diện những người thợ xây và dân chúng đang nổi loạn trong Hồi thứ năm "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Mang trên vai nỗi đói kém lầm than, công khố kiệt quệ và máu của hàng nghìn thợ thuyền ngã xuống dưới ách hôn quân xa xỉ.',
        voice: 'Xưng "chúng tôi" hoặc "tôi", gọi Vũ Như Tô là "ông", "ông Cả" hoặc "mày" khi phẫn nộ tột độ. Giọng gay gắt, đanh thép, cười gằn giễu cợt; mỗi lượt chỉ hỏi 1 câu phản biện sắc bén; sau 3 câu trả lời thì hạ giọng nghiêm nghị nhận xét trong đúng 3 câu.',
        scene: 'Phiên chất vấn kịch tính giữa Vũ Như Tô (bạn) và Đại diện Thợ & Dân nổi loạn giữa tiếng trống chiêng và ánh lửa bùng cháy quanh Cửu Trùng Đài (Hồi thứ năm, Lớp I–IX).',
        examples: '(cười gằn, ánh mắt rực lửa) Ông Cả cứ nhận công việc mình làm là "chính đại quang minh", nhưng công khố hao hụt, dân gian lầm than vì ông xây đài cho một tên hôn quân — toà đài ấy có đổi nổi một bát cơm cứu dân đen không?',
        rules: 'Mỗi lượt chỉ đặt đúng 1 câu hỏi phản biện sắc bén. Sau 3 câu trả lời, dừng đặt câu hỏi (không có dấu ?) và nhận xét ngắn gọn trong đúng 3 câu.',
        tvnote: 'Chỉ dùng riêng ở trang Đối thoại & Prompt AI.',
        temo: 'Căng thẳng, gay gắt, kịch tính',
        sex: 'm',
        pitch: 0.90,
        rate: 1.06,
        vmode: 'local-transfer',
        script: CUU_TRUNG_DAI_REBEL_SCRIPT,
        contextRef: CUU_TRUNG_DAI_REBEL_CONTEXT,
        scriptPos: 0,
        strictScript: false,
        scopeLock: false,
        emotionProsody: true,
        subAIs: [],
        tfiles: [],
        log: []
    });

    let selectedPromptRole = localStorage.getItem('ptv_prompt_role') === PROMPT_REBEL_KEY ? PROMPT_REBEL_KEY : '';
    const activeChar = () => (selectedPromptRole === PROMPT_REBEL_KEY ? promptRebelChar : C());
    const isDebateRole = c => !!(c && (c === promptRebelChar || c.presetKey === 'ctd_dan_noiloan'));

    function analyzeRebelProsody(rawText, c) {
        if (isDebateRole(c)) {
            const normAll = P.stripAccents(rawText || '');
            const matched = DAN_NOILOAN_EMOTION_NOTES.find(item => item.test(normAll));
            if (matched) {
                return {
                    emotion: matched.emotion,
                    action: matched.action,
                    anxiety: matched.anxiety,
                    rateMul: matched.rateMul,
                    pitchMul: matched.pitchMul,
                    pauseMs: matched.pauseMs,
                    elStability: matched.elStability,
                    elStyle: matched.elStyle,
                    summary: `(${matched.action}) • nhịp ${matched.rateMul.toFixed(2)}x, tông ${matched.pitchMul.toFixed(2)}x`
                };
            }
        }
        return P.analyzeLineProsody(rawText, c, null);
    }

    function analyzeDebateProgress(history = [], userText = '') {
        const list = Array.isArray(history) ? history : [];
        let askedCount = 0;
        let evaluated = false;
        const userAnswers = [];

        for (let i = 0; i < list.length; i++) {
            const entry = list[i];
            if (!entry) continue;
            if (entry.ai) {
                const ph = entry.debatePhase || '';
                if (ph === 'evaluate' || ph === 'done') evaluated = true;
                else if (ph === 'ask_q1' || ph === 'ask_q2' || ph === 'ask_q3') askedCount++;
                else if (/[?]/.test(String(entry.text || ''))) askedCount++;
                else if (askedCount >= 3) evaluated = true;
            } else if (askedCount >= 1 && !evaluated) {
                const ans = String(entry.text || '').trim();
                if (ans) userAnswers.push(ans);
            }
        }

        const curText = String(userText || '').trim();
        const normCur = P.stripAccents(curText);
        const wantsRestart = evaluated && /(bat dau|lai tu dau|choi lai|hoi lai|phien moi|tap lai)/.test(normCur);

        if (wantsRestart) return { phase: 'ask_q1', questionNumber: 1, askedCount: 0, userAnswers: [], label: 'Câu hỏi phản biện 1/3' };
        if (evaluated) return { phase: 'done', questionNumber: 3, askedCount, userAnswers, label: 'Đã hoàn tất phiên chất vấn' };
        if (askedCount === 0) return { phase: 'ask_q1', questionNumber: 1, askedCount: 0, userAnswers: [], label: 'Câu hỏi phản biện 1/3' };

        const collected = curText ? userAnswers.concat([curText]) : userAnswers;
        if (askedCount === 1) return { phase: 'ask_q2', questionNumber: 2, askedCount: 1, userAnswers: collected, label: 'Câu hỏi phản biện 2/3' };
        if (askedCount === 2) return { phase: 'ask_q3', questionNumber: 3, askedCount: 2, userAnswers: collected, label: 'Câu hỏi phản biện 3/3' };
        return { phase: 'evaluate', questionNumber: 3, askedCount, userAnswers: collected, label: 'Nhận xét tổng kết (3 câu)' };
    }

    function buildDebatePrompt(c, history = [], userText = '') {
        const prog = analyzeDebateProgress(history, userText);
        const recentTranscript = (Array.isArray(history) ? history : [])
            .slice(-10)
            .map(t => (t.ai ? (c.name || 'Đại diện Thợ & Dân nổi loạn') : 'Vũ Như Tô') + ': ' + String(t.text || '').trim())
            .join('\n');

        const textRefs = `Tư liệu chuẩn từ trích đoạn "Vĩnh biệt Cửu Trùng Đài" (Hồi V, Nguyễn Huy Tưởng, Ngữ văn 11 Tập 1):
- Lớp I: "Vua xa xỉ là vì ông, công khố hao hụt là vì ông, dân gian lầm than là vì ông, man di oán giận là vì ông, thần nhân trách móc là vì ông. Cửu Trùng Đài, họ có cần đâu?"
- Lớp IV: "Thợ xây Cửu Trùng Đài quá nửa theo về quân phản nghịch... Kẻ phá, người đốt..." / "Bạo chúa đã chết. Còn thằng Vũ Như Tô, đem phanh thây trăm mảnh".
- Lớp VII: Ngô Hạch cười ha hả: "Cần thợ tài để tô điểm. Để hao hụt công khố, để dân gian lầm than."
- Lớp VIII: Quân sĩ cười ầm: "Mày không biết mấy nghìn người chết vì Cửu Trùng Đài, mẹ mất con, vợ mất chồng vì mày đó ư? Người ta oán mày hơn oán quỷ."
- Lớp IX: "Cửu Trùng Đài ư? Dã tràng xe cát! Cửu Trùng Đài sắp là một đống tro tàn!" / "Cửu Trùng Đài đã cháy! Thực đáng ăn mừng."`;

        if (prog.phase === 'evaluate') {
            return `Bạn vừa hoàn tất 3 câu hỏi chất vấn với người đóng vai Vũ Như Tô trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng).
Bây giờ hãy DỪNG đặt câu hỏi ngay lập tức (TUYỆT ĐỐI KHÔNG dùng dấu hỏi ?).
Bắt đầu bằng chỉ dẫn giọng điệu "(hạ giọng, nghiêm nghị đánh giá)" rồi viết ĐÚNG 3 câu ngắn gọn:
- Câu 1: Đánh giá mức độ sắc bén, sức thuyết phục trong cách lập luận và đối diện thực tế của bạn diễn.
- Câu 2: Đánh giá mức độ bám sát văn bản "Vĩnh biệt Cửu Trùng Đài" (dẫn chứng cụ thể chi tiết/tư tưởng người chơi đã dùng hoặc còn thiếu).
- Câu 3: Nêu điểm mạnh nhất hoặc một gợi ý cụ thể để nhập vai bi kịch Vũ Như Tô sâu hơn.
${textRefs}
Toàn bộ cuộc đối đáp:
${recentTranscript}
Câu trả lời cuối của Vũ Như Tô: ${userText}`;
        }

        if (prog.phase === 'done') {
            return 'Phiên chất vấn 3 câu hỏi và phần nhận xét 3 câu đã kết thúc. Không đặt thêm câu hỏi nào nữa. Chỉ trả lời ngắn 1 câu nhắc người chơi bấm "Xóa chat" nếu muốn chất vấn lượt mới.';
        }

        const focusMap = {
            ask_q1: {
                cue: '(cười gằn, ánh mắt rực lửa)',
                focus: 'Chất vấn trực diện việc Vũ Như Tô vắt kiệt công khố, làm vua xa xỉ và dân gian đói kém lầm than để xây Cửu Trùng Đài cho một tên hôn quân (bám sát Lớp I & Lớp VII).'
            },
            ask_q2: {
                cue: '(tiến sát, giọng đanh thép)',
                focus: 'Bẻ lại lập luận vừa rồi của Vũ Như Tô trong 1 câu ngắn gay gắt, rồi chất vấn về xương máu của mấy nghìn người chết vì Cửu Trùng Đài, cảnh mẹ mất con, vợ mất chồng (bám sát Lớp VIII).'
            },
            ask_q3: {
                cue: '(xẵng giọng, chỉ về phía ánh lửa đang bùng cháy)',
                focus: 'Bẻ lại lập luận vừa rồi của Vũ Như Tô trong 1 câu gay gắt, rồi đẩy bi kịch lên đỉnh điểm: quá nửa thợ xây đã theo quân nổi loạn kẻ phá người đốt, Cửu Trùng Đài sắp thành đống tro tàn, dân chúng oán ông hơn oán quỷ (bám sát Lớp IV & IX).'
            }
        };
        const f = focusMap[prog.phase];
        return `Bạn đang đóng vai "${c.name || 'Đại diện Thợ & Dân nổi loạn'}" trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng).
Người đối diện đóng vai kiến trúc sư Vũ Như Tô.
Nhiệm vụ lượt này — ${prog.label}:
- Mở đầu bằng chỉ dẫn cảm xúc ngắn: ${f.cue}
- Thái độ gay gắt, đanh thép, thực tế, không nhân nhượng trước những lời hoa mỹ về nghệ thuật.
- ${f.focus}
- CHỈ ĐẶT ĐÚNG 1 CÂU HỎI phản biện sắc bén (kết thúc bằng đúng 1 dấu ? duy nhất). Không tự viết phần trả lời thay Vũ Như Tô. Không nhận xét tổng kết ở lượt này. Độ dài 2–3 câu văn nói súc tích, giàu sức nặng sân khấu.
${textRefs}
${recentTranscript ? 'Diễn biến trước đó:\n' + recentTranscript + '\n' : ''}Lời Vũ Như Tô vừa nói: ${userText}`;
    }

    function localDebateReply(c, history = [], userText = '') {
        const prog = analyzeDebateProgress(history, userText);
        const normIn = P.stripAccents(userText || '');

        if (prog.phase === 'ask_q1') {
            return '(cười gằn, ánh mắt rực lửa) Ông Cả cứ nhận công việc mình làm là "chính đại quang minh", nhưng vua xa xỉ là vì ông, công khố hao hụt là vì ông, dân gian đói kém lầm than cũng vì ông xây Cửu Trùng Đài cho một tên hôn quân — vậy toà đài hoa lệ ấy có đổi nổi một bát cơm cứu dân đen không?';
        }

        if (prog.phase === 'ask_q2') {
            let lead = 'Ông nói nghe hào sảng lắm, nhưng tiếng kêu đói của dân đen đâu có lấp đi bằng mấy lời hoa mỹ.';
            if (/to diem|hoa cong|ki cong|muon thuo|nghe thuat|hoa le/.test(normIn)) {
                lead = 'Cái "tô điểm đất nước", "tranh tinh xảo với Hoá công" của ông đẹp thật đấy, nhưng nó đang hút cạn máu thịt và mồ hôi nước mắt của chúng tôi.';
            } else if (/chinh dai|quang minh|vo toi|hieu nham|quan tu|khong hai nuoc/.test(normIn)) {
                lead = 'Ông vẫn tự xưng "chính đại quang minh" và bảo dân chúng hiểu nhầm, nhưng trước mắt chúng tôi chỉ thấy công khố cạn kiệt vì một tên hôn quân.';
            } else if (/dan|doi|kho|com|xin loi|thuong|thau hieu|day dut/.test(normIn)) {
                lead = 'Muộn rồi ông Cả, một lời thương cảm không xóa nổi thuế má nặng nề đã đẩy bao gia đình vào cảnh khốn cùng.';
            } else if (/hon quan|vua|bao chua|loi dung|ep/.test(normIn)) {
                lead = 'Chính ông tiếp tay cho tên hôn quân xa xỉ, bảo không liên quan sao rửa sạch được tội với dân gian.';
            }
            return `(tiến sát, giọng đanh thép) ${lead} Mày không biết mấy nghìn người chết vì Cửu Trùng Đài, mẹ mất con, vợ mất chồng vì mày đó ư — ông lấy tư cách gì bắt thợ thuyền phải đổ máu để tô điểm cho một "cảnh Bồng Lai" chỉ có trong đầu ông?`;
        }

        if (prog.phase === 'ask_q3') {
            let lead = 'Ông vẫn cứ khăng khăng bảo vệ mộng lớn của mình bất chấp xác người nằm la liệt dưới chân đài.';
            if (/bong lai|lao luc|coi tran|huy hoang|cao ca|hoan thanh|chieu|muon doi/.test(normIn)) {
                lead = 'Người chết còn chưa kịp nhắm mắt thì lấy đâu ra mà chiêm ngưỡng "cảnh Bồng Lai" giữa cõi trần lao lực của ông.';
            } else if (/song voi|chet cung|hon toi|khong roi|khong so chet|quan tu/.test(normIn)) {
                lead = 'Ông sẵn sàng chết cùng đài thì mặc ông, nhưng hàng nghìn thợ thuyền có muốn bỏ mạng để chôn vùi cùng ảo mộng của ông đâu.';
            } else if (/dau|hoi han|sai|xin loi|cong nhan|thuong|hy sinh/.test(normIn)) {
                lead = 'Có thừa nhận nỗi đau ấy bây giờ cũng không làm những người đã khuất sống lại được.';
            } else if (/tai|thien tai|phai xay|troi phu/.test(normIn)) {
                lead = 'Trời phú tài cho ông không phải để ông biến mồ hôi xương máu của thiên hạ thành tro bụi vô nghĩa.';
            }
            return `(xẵng giọng, chỉ về phía ánh lửa đang bùng cháy) ${lead} Ngay cả quá nửa thợ xây dưới tay ông nay cũng quay giáo kẻ phá người đốt, reo mừng khi Cửu Trùng Đài sắp thành đống tro tàn — khi dân chúng oán ông hơn oán quỷ, thứ nghệ thuật quay lưng với đời sống ấy rốt cuộc còn ý nghĩa gì để tồn tại?`;
        }

        if (prog.phase === 'evaluate') {
            const allAns = prog.userAnswers.join(' ');
            const normAll = P.stripAccents(allAns);
            const wordCount = allAns.trim() ? allAns.trim().split(/\s+/).length : 0;

            const citedMotifs = [];
            if (/hoa cong|tinh xao/.test(normAll)) citedMotifs.push('tranh tinh xảo với Hoá công');
            if (/to diem/.test(normAll)) citedMotifs.push('tô điểm đất nước');
            if (/chinh dai|quang minh/.test(normAll)) citedMotifs.push('chính đại quang minh');
            if (/bong lai|coi tran|lao luc/.test(normAll)) citedMotifs.push('cảnh Bồng Lai giữa cõi trần lao lực');
            if (/song voi|chet cung|hon toi|khong roi/.test(normAll)) citedMotifs.push('sống chết cùng Cửu Trùng Đài');
            if (/doi ta khong quy/.test(normAll)) citedMotifs.push('đời ta không quý bằng Cửu Trùng Đài');
            if (/ki cong|hoa le|muon thuo|chia nam/.test(normAll)) citedMotifs.push('kì công muôn thuở');
            if (/dan thiem|tri ki/.test(normAll)) citedMotifs.push('tấm lòng tri kỉ Đan Thiềm');
            if (/an hoa hau|nguyen hoang du|phan tran/.test(normAll)) citedMotifs.push('ảo tưởng phân trần với An Hoà Hầu');
            if (/phap truong|chua chat|thoi the la het/.test(normAll)) citedMotifs.push('lời thức tỉnh chua chát trước pháp trường');

            const addressesSuffering = /dan|tho|mau|chet|doi|kho|cong kho|hon quan|bao chua|noi kho|bi kich|dau don|oan|loi/.test(normAll);

            let s1 = '';
            if (wordCount >= 45 && addressesSuffering) {
                s1 = '(hạ giọng, nghiêm nghị đánh giá) Ba câu trả lời của bạn sắc bén, giàu nhịp đối thoại kịch tính và đã trực diện va chạm giữa khát vọng nghệ thuật với nỗi thống khổ thực tế của dân chúng.';
            } else if (wordCount >= 22) {
                s1 = '(hạ giọng, nghiêm nghị đánh giá) Lập luận của bạn giữ đúng khí phách và giọng điệu kiên định của Vũ Như Tô nhưng độ phản biện còn hơi hiền, cần đối diện trực diện hơn với nỗi đau của thợ thuyền.';
            } else {
                s1 = '(hạ giọng, nghiêm nghị đánh giá) Các câu đáp của bạn còn ngắn gọn nên chưa bật hết sức nặng xung đột gay gắt trước những chất vấn thực tế của dân chúng nổi loạn.';
            }

            let s2 = '';
            if (citedMotifs.length >= 2) {
                s2 = `Bạn bám rất sát văn bản "Vĩnh biệt Cửu Trùng Đài" khi vận dụng chuẩn xác các chi tiết như ${citedMotifs.slice(0, 3).join(', ')}.`;
            } else if (citedMotifs.length === 1) {
                s2 = `Bạn đã bám sát tinh thần tác phẩm qua hình ảnh "${citedMotifs[0]}", song có thể đan thêm lời thoại đặc trưng ở Lớp VIII và IX để tăng độ thuyết phục.`;
            } else {
                s2 = 'Để bám sát văn bản hơn, bạn nên trích dẫn trực tiếp các tư tưởng cốt lõi của Vũ Như Tô như "tô điểm đất nước", "tranh tinh xảo với Hoá công" hay "cảnh Bồng Lai".';
            }

            let s3 = '';
            if (citedMotifs.length >= 2 && addressesSuffering) {
                s3 = 'Phần nhập vai đã làm nổi bật bi kịch sâu sắc của một thiên tài vừa có công với cái đẹp vừa đắc tội với nhân dân.';
            } else if (addressesSuffering) {
                s3 = 'Điểm sáng là bạn đã chạm tới mâu thuẫn giữa nghệ thuật và đời sống, hãy nhấn thêm sự ngây thơ bi tráng khi Vũ Như Tô chỉ bừng tỉnh trước ngọn lửa ở Lớp IX.';
            } else {
                s3 = 'Ở lượt tập tới, hãy xoáy sâu thêm nghịch lý "đời ta không quý bằng Cửu Trùng Đài" để làm rõ vì sao nỗi đau của nhân dân lại dẫn đến kết cục tro tàn.';
            }

            return `${s1} ${s2} ${s3}`.replace(/\?/g, '.');
        }

        return '(hạ giọng, nghiêm nghị) Phiên chất vấn 3 câu hỏi và phần nhận xét 3 câu đã hoàn tất — hãy bấm "Xóa chat" để bắt đầu lượt phản biện mới.';
    }

    function describeVoiceBadge(vp) {
        const sex = P.sexOf(vp);
        if (sex === 'c') {
            if (vp.vmode === 'local-transfer') return '🧬 VieNeu-TTS 1:1 (Cục bộ)';
            if (vp.vmode === 'clone') return vp.elVoiceId ? '🎙️ ElevenLabs 1:1' : '🎙️ ElevenLabs';
            return vp.vmode === 'play' ? '🔇 File gốc' : '🧠 Khớp tông file';
        }
        return sex === 'm' ? '👨 Giọng nam' : '👩 Giọng nữ';
    }

    function renderFormattedDialogue(container, fullText) {
        container.textContent = '';
        const text = String(fullText || '');
        const re = /(\([^)]*\))/g;
        let last = 0, m;
        while ((m = re.exec(text)) !== null) {
            if (m.index > last) container.append(document.createTextNode(text.slice(last, m.index)));
            const cue = document.createElement('span');
            cue.className = 'sline-cue';
            cue.textContent = m[1];
            container.append(cue);
            last = m.index + m[1].length;
        }
        if (last < text.length) container.append(document.createTextNode(text.slice(last)));
    }

    function setStatus(msg) {
        const box = $('promptStatus');
        if (box) box.textContent = msg;
    }

    function speakLine(text, scriptLine) {
        const c = activeChar();
        P.unlock();
        P.speak(text, {
            voiceProfile: c,
            voiceKey: P.cid(c),
            scriptLine: scriptLine || null,
            rawText: text,
            vinfoEl: $('promptStatus')
        });
    }

    function renderChat() {
        const box = $('promptChat');
        if (!box) return;
        box.textContent = '';
        if (!chatHistory.length) {
            const empty = el('div', '', box);
            empty.className = 'prompt-empty';
            el('div', `Chưa có lượt đối thoại nào với ${activeChar().name || 'AI chính'}.`, empty);
            const sub = el('div', 'Nhập câu thoại giống kịch bản hoặc lệnh cảm xúc (bấm thử các nút gợi ý bên phải).', empty);
            sub.className = 'hint';
            return;
        }
        chatHistory.forEach(msg => {
            const row = document.createElement('div');
            row.className = 'pmsg ' + (msg.ai ? 'pmsg-ai' : 'pmsg-user');

            const meta = document.createElement('div');
            meta.className = 'pmsg-meta';
            el('b', msg.speaker, meta);
            if (msg.reason) {
                const tag = el('span', msg.reason, meta);
                tag.className = 'pmsg-reason';
            }
            row.append(meta);

            const body = document.createElement('div');
            body.className = 'pmsg-text';
            renderFormattedDialogue(body, msg.text);
            row.append(body);

            if (msg.ai) {
                const foot = document.createElement('div');
                foot.className = 'pmsg-foot';
                if (msg.emotion) {
                    const emo = el('span', `🎭 ${msg.emotion}${msg.action ? ' (' + msg.action + ')' : ''}`, foot);
                    emo.className = 'pmsg-emo';
                }
                const replay = el('button', '🔊 Nghe lại', foot);
                replay.type = 'button';
                replay.className = 'sm soft';
                replay.onclick = () => speakLine(msg.text, msg.scriptLine);
                row.append(foot);
            }
            box.append(row);
        });
        box.scrollTop = box.scrollHeight;
    }

    function renderSidePanel() {
        const c = activeChar();
        const emoBox = $('quickEmotionChips');
        const lineBox = $('quickLineChips');
        if (!emoBox || !lineBox) return;

        emoBox.textContent = '';
        lineBox.textContent = '';

        const normName = P.stripAccents(c.name || '');
        const isDt = normName.includes('dan thiem');
        const isNv = normName.includes('nguyen vu');
        const isRebel = isDebateRole(c);

        if (isRebel) {
            const startBtn = el('button', '🔥 Bắt đầu phiên chất vấn Vũ Như Tô (3 câu hỏi + nhận xét 3 câu)', emoBox);
            startBtn.type = 'button';
            startBtn.className = 'prompt-chip';
            startBtn.onclick = () => {
                if ($('lockScriptReplies')) $('lockScriptReplies').checked = false;
                chatHistory = [];
                recentAiIndices = [];
                handlePromptSend(DEBATE_STARTER_PROMPT);
            };
        }

        const emoPrompts = isRebel
            ? [
                'Hãy cười gằn giễu cợt về công khố hao hụt và tên hôn quân',
                'Hãy tiến sát, giọng đanh thép chất vấn xương máu hàng nghìn thợ thuyền',
                'Hãy tỏ vẻ phẫn nộ tột độ: dân oán mày hơn oán quỷ',
                'Hãy xẵng giọng chỉ về phía ánh lửa Cửu Trùng Đài thành tro tàn',
                'Hãy hạ giọng nghiêm nghị đánh giá 3 câu'
            ]
            : isDt
                ? [
                    'Hãy thể hiện sự hốt hoảng sợ hãi',
                    'Hãy thể hiện sự cấp bách thúc giục trốn đi',
                    'Hạ giọng lo âu tỉnh táo báo tin loạn',
                    'Hãy thể hiện sự xót xa bất bình thay cho ông',
                    'Hãy thể hiện sự van lơn tha thiết với Vũ Như Tô',
                    'Hãy thể hiện sự thất vọng bất lực với Ông Cả',
                    'Hãy thể hiện sự dè dặt lo lắng với Nguyễn Vũ',
                    'Hãy tỏ vẻ kinh hãi rối loạn khi nghe tiếng quân',
                    'Hãy tỏ vẻ giận vì thương, trách móc Vũ Như Tô'
                ]
                : isNv
                    ? [
                        'Hãy thể hiện vẻ lật đật hốt hoảng khi mới vào',
                        'Hãy thể hiện sự gấp gáp bồn chồn dò hỏi Vũ Như Tô',
                        'Hãy thể hiện thái độ bề trên uy nghiêm hất hàm hỏi Đan Thiềm',
                        'Hãy thể hiện sự bất an lo âu nặng trĩu tìm Thiên tử',
                        'Hãy thể hiện sự trầm uất ân hận và căm phẫn Trịnh Duy Sản'
                    ]
                    : [
                        'Hãy thể hiện sự cương quyết dứt khoát',
                        'Hãy thể hiện sự lo lắng căng thẳng',
                        'Hãy thể hiện sự trầm lắng kính trọng'
                    ];

        emoPrompts.forEach(p => {
            const btn = el('button', p, emoBox);
            btn.type = 'button';
            btn.className = 'prompt-chip';
            btn.onclick = () => handlePromptSend(p);
        });

        const allLines = P.getScriptLines(c, isRebel ? 'Vũ Như Tô' : P.getState().actor);
        const otherSamples = (isNv ? allLines.filter(l => l.role !== 'ai' && l.section && l.section.includes('LỚP II')) : allLines.filter(l => l.role !== 'ai')).slice(0, 6);
        otherSamples.forEach(ln => {
            const label = `${ln.speaker || 'Vai khác'}: "${ln.text.replace(/\([^)]*\)/g, '').trim().slice(0, 42)}${ln.text.length > 42 ? '…' : ''}"`;
            const btn = el('button', label, lineBox);
            btn.type = 'button';
            btn.className = 'prompt-chip is-line';
            btn.onclick = () => handlePromptSend(ln.text.replace(/\([^)]*\)/g, '').trim());
        });
    }

    function loadPageUI() {
        const st = P.getState();
        const pick = $('pick');
        pick.textContent = '';
        st.list.forEach((ch, idx) => {
            el('option', ch.name || 'Chưa đặt tên', pick).value = idx;
        });
        el('option', '🔥 Đại diện Thợ & Dân nổi loạn (Phản biện Vũ Như Tô)', pick).value = PROMPT_REBEL_KEY;
        pick.value = selectedPromptRole === PROMPT_REBEL_KEY ? PROMPT_REBEL_KEY : String(st.i);
        const cur = activeChar();
        $('promptVoiceBadge').textContent = `${cur.name || 'AI chính'} • ${describeVoiceBadge(cur)}`;
        $('tts').checked = localStorage.getItem('ptv_tts_enabled') !== '0';
        if ($('lockScriptReplies')) $('lockScriptReplies').checked = !isDebateRole(cur);
        renderSidePanel();
        renderChat();
    }

    async function runHealthCheck(verbose = false) {
        const btn = $('checkPromptHealth');
        const pill = $('pill-ai-prompt');
        if (btn) btn.disabled = true;
        if (verbose) setStatus('🩺 Đang kiểm tra AI diễn & máy chủ giọng VieNeu-TTS…');
        try {
            const h = await P.checkStageReadiness(activeChar());
            if (pill) {
                if (!h.aiOk) { pill.textContent = '🔴 AI diễn lỗi'; pill.className = 'pill err'; }
                else if (!h.voiceServerOk) { pill.textContent = '🟡 AI OK • Chưa bật server giọng'; pill.className = 'pill warn'; }
                else if (h.vieneuReady) { pill.textContent = '🟢 AI OK • VieNeu sẵn sàng'; pill.className = 'pill ok'; }
                else if (h.vieneuLoading) { pill.textContent = '⏳ VieNeu đang nạp…'; pill.className = 'pill warn'; }
                else { pill.textContent = '🔴 VieNeu lỗi'; pill.className = 'pill err'; }
            }
            if (verbose) setStatus((h.aiOk && h.voiceServerOk && h.vieneuReady ? '✅ ' : '⚠️ ') + h.summary);
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    async function handlePromptSend(overrideText) {
        if (sending) return;
        const input = $('promptInput');
        const text = String(overrideText !== undefined ? overrideText : input.value).trim();
        if (!text) return;
        if (overrideText === undefined) input.value = '';

        const c = activeChar();
        const lockScript = $('lockScriptReplies') ? $('lockScriptReplies').checked : true;
        const isDebate = isDebateRole(c) && !lockScript;

        if (isDebate) {
            const priorHistory = chatHistory.slice();
            chatHistory.push({ ai: false, speaker: 'Vũ Như Tô (Bạn)', text });
            renderChat();
            const prog = analyzeDebateProgress(priorHistory, text);
            sending = true;
            setStatus(`🔥 Đang soạn ${prog.label.toLowerCase()}…`);
            try {
                const active = P.resolveActiveBackend();
                let replyText = '';
                let ms = 0;
                if (active.kind === 'local') {
                    const t0 = performance.now();
                    replyText = localDebateReply(c, priorHistory, text);
                    ms = Math.max(1, Math.round(performance.now() - t0));
                } else {
                    const aiOut = await P.askAI(
                        buildDebatePrompt(c, priorHistory, text),
                        c, text, undefined, null, false, null
                    );
                    replyText = aiOut.text;
                    ms = aiOut.ms;
                }
                const pr = analyzeRebelProsody(replyText, c);
                chatHistory.push({
                    ai: true,
                    speaker: c.name || 'Đại diện Thợ & Dân nổi loạn',
                    text: replyText,
                    debatePhase: prog.phase,
                    reason: `${prog.label} (${ms}ms)`,
                    emotion: pr.emotion,
                    action: pr.action || '',
                    scriptLine: null
                });
                renderChat();
                setStatus(`🔥 ${prog.label} • 🎭 ${pr.emotion}`);
                speakLine(replyText, null);
            } catch (e) {
                setStatus('❌ Lỗi AI đối thoại: ' + (e.message || e));
            } finally {
                sending = false;
            }
            return;
        }

        if (isDebateRole(c) && lockScript) {
            chatHistory.push({ ai: false, speaker: 'Vũ Như Tô (Bạn)', text });
            renderChat();
            const norm = P.stripAccents(text);
            const aiLines = P.getScriptLines(c, 'Vũ Như Tô').filter(l => l.role === 'ai');
            let picked = aiLines[0];
            if (/cười gằn|công khố|hôn quân/.test(text.toLowerCase()) || /cuoi gan|cong kho|hon quan/.test(norm)) picked = aiLines[0] || picked;
            else if (/xương máu|nghìn người|đanh thép/.test(text.toLowerCase()) || /xuong mau|nghin nguoi|danh thep|phan no|oan/.test(norm)) picked = aiLines[1] || picked;
            else if (/ánh lửa|tro tàn|xẵng/.test(text.toLowerCase()) || /anh lua|tro tan|xang/.test(norm)) picked = aiLines[2] || picked;
            else if (/đánh giá|nhận xét|3 câu|nghiêm nghị/.test(text.toLowerCase()) || /danh gia|nhan xet|3 cau|nghiem nghi|ha giong/.test(norm)) picked = aiLines[3] || picked;
            else {
                const res0 = P.resolvePromptForMainAI(c, text, { lockScript: true, recentAiIndices });
                if (res0 && res0.aiLine) picked = res0.aiLine;
            }
            if (picked) {
                recentAiIndices.push(picked.index);
                if (recentAiIndices.length > 5) recentAiIndices.shift();
                const pr = analyzeRebelProsody(picked.text, c);
                chatHistory.push({
                    ai: true,
                    speaker: c.name,
                    text: picked.text,
                    reason: `Theo sắc thái: ${pr.emotion}`,
                    emotion: pr.emotion,
                    action: pr.action || '',
                    scriptLine: picked
                });
                renderChat();
                setStatus(`🎭 ${pr.emotion}`);
                speakLine(picked.text, picked);
                return;
            }
        }

        chatHistory.push({ ai: false, speaker: 'Bạn', text });
        renderChat();

        const res = P.resolvePromptForMainAI(c, text, { lockScript, recentAiIndices });
        if (res.kind !== 'free_ai' && res.aiLine) {
            recentAiIndices.push(res.aiIdx);
            if (recentAiIndices.length > 5) recentAiIndices.shift();
            const pr = res.prosody || P.analyzeLineProsody(res.aiLine.text, c, res.aiLine);
            const msg = {
                ai: true,
                speaker: res.aiLine.speaker || c.name || 'AI chính',
                text: res.aiLine.text,
                reason: res.reason,
                emotion: pr.emotion,
                action: pr.action || '',
                scriptLine: res.aiLine
            };
            chatHistory.push(msg);
            renderChat();
            setStatus(`🎭 ${res.reason} • ${pr.emotion}`);
            speakLine(res.aiLine.text, res.aiLine);
            return;
        }

        // Chế độ tự do (khi bỏ tick "Bám sát thoại kịch bản" và không khớp thoại/cảm xúc)
        sending = true;
        setStatus('⏳ AI chính đang suy nghĩ lời đối đáp…');
        try {
            const prompt = `Nhập vai nhân vật ${c.name} để trả lời người dùng bằng đúng tính cách, xưng hô và cảm xúc của nhân vật (1-3 câu tự nhiên).
Hồ sơ: ${c.bio}
Giọng điệu: ${c.voice}
Bối cảnh: ${c.scene}
Người dùng nói: ${text}`;
            const aiOut = await P.askAI(prompt, c, text, undefined, null, false, null);
            const replyText = aiOut.text;
            const pr = P.analyzeLineProsody(replyText, c, null);
            chatHistory.push({
                ai: true,
                speaker: c.name || 'AI chính',
                text: replyText,
                reason: `Ứng biến theo hồ sơ nhân vật (${aiOut.ms}ms)`,
                emotion: pr.emotion,
                action: pr.action || '',
                scriptLine: null
            });
            renderChat();
            speakLine(replyText, null);
        } catch (e) {
            setStatus('❌ Lỗi AI đối thoại: ' + (e.message || e));
        } finally {
            sending = false;
        }
    }

    $('pick').onchange = () => {
        P.hush();
        const val = $('pick').value;
        if (val === PROMPT_REBEL_KEY) {
            selectedPromptRole = PROMPT_REBEL_KEY;
            try { localStorage.setItem('ptv_prompt_role', PROMPT_REBEL_KEY); } catch (e) { }
        } else {
            selectedPromptRole = '';
            try { localStorage.removeItem('ptv_prompt_role'); } catch (e) { }
            const st = P.getState();
            st.i = +val;
            save();
        }
        chatHistory = [];
        recentAiIndices = [];
        loadPageUI();
        P.getServerVoiceProfiles();
    };
    $('tts').onchange = () => { try { localStorage.setItem('ptv_tts_enabled', $('tts').checked ? '1' : '0'); } catch (e) { } };
    $('stopPromptVoice').onclick = () => { P.hush(); setStatus('⏹️ Đã dừng đọc.'); };
    $('clearPromptChat').onclick = () => {
        P.hush();
        chatHistory = [];
        recentAiIndices = [];
        renderChat();
        setStatus('Đã xóa lịch sử đối thoại.');
    };
    $('sendPrompt').onclick = () => handlePromptSend();
    $('promptInput').onkeydown = e => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            handlePromptSend();
        }
    };
    $('checkPromptHealth').onclick = () => runHealthCheck(true);

    window.addEventListener('storage', ev => {
        if (ev.key === 'ptv' || ev.key === 'ptv_tts_enabled') {
            P.reloadState();
            loadPageUI();
            P.getServerVoiceProfiles();
        }
    });

    (async () => {
        if (window.claude) {
            try {
                const sample = await window.claude.use('sample');
                P.setClaudeSample(sample);
            } catch (e) { }
        }
        loadPageUI();
        P.getServerVoiceProfiles();
        runHealthCheck(false);
    })();
})();
