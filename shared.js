(() => {
    const $ = id => document.getElementById(id);
    const tts = window.speechSynthesis;
    const ONLINE_VI_F = '__online_vi_f__';
    const VDB = 'ptv_voices', VSTORE = 'files';
    const API_BASE = location.protocol.startsWith('http') ? '' : 'http://127.0.0.1:8765';
    const apiUrl = path => API_BASE + path;

    const CUU_TRUNG_DAI_SCRIPT = `[LỚP I — Vũ Như Tô, Đan Thiềm]
Vũ Như Tô: Có việc gì mà bà chạy hớt hơ hớt hải? Mặt bà cắt không còn hột máu.
Đan Thiềm: (thở hổn hển) Nguy đến nơi rồi... Ông Cả!
Vũ Như Tô: Lạ chưa, nguy làm sao? Đài Cửu Trùng chia năm đã được một phần.
Đan Thiềm: Ông trốn đi, mau lên không thì không kịp.
Vũ Như Tô: Sao bà nói lạ? Đài Cửu Trùng chưa xong, tôi trốn đi đâu. Làm gì phải trốn?
Đan Thiềm: Ông nghe tôi! Ông trốn đi! Ông nghe tôi! Ông phải trốn đi mới được!
Vũ Như Tô: Làm sao tôi cần phải trốn? Bà nói rõ cho là vì sao? Khi trước tôi nhờ bà mách đường chạy trốn, bà khuyên không nên, bây giờ bà bảo tôi đi trốn, thế là nghĩa gì?
Đan Thiềm: Có nghĩa lắm. Tôi không làm một việc gì vô lí cả. Khi trước trốn đi thì ông nguy, bây giờ trốn đi thì ông thoát chết.
Vũ Như Tô: Sao thế?
Đan Thiềm: Loạn đến nơi rồi. Dân gian đói kém nổi lên tứ tung. Giặc Trần Cao trước đã bị quan quân đuổi đánh, nay lại về đóng ở Bồ Đề, thanh thế rất mạnh. Trong triều, Nguyên Quận công Trịnh Duy Sản vì can vua mà bị đánh, nay mưu với mấy tên đồng chí, giả mượn tiếng đi dẹp giặc rồi quay binh về làm loạn.
Vũ Như Tô: Tôi làm gì nên tội?
Đan Thiềm: Vậy mà ai ai cũng cho ông là thủ phạm. Vua xa xỉ là vì ông, công khố hao hụt là vì ông, dân gian lầm than là vì ông, man di oán giận là vì ông, thần nhân trách móc là vì ông. Cửu Trùng Đài, họ có cần đâu? Họ dấy nghĩa cốt giết ông, phá Cửu Trùng Đài.
Vũ Như Tô: Phá Cửu Trùng Đài? Không đời nào? Mà tôi thì không làm gì nên tội. Họ hiểu nhầm.
Đan Thiềm: Ông phải trốn đi. (có tiếng quân ầm ầm, tiếng trống, tiếng chiêng, tiếng tù và, tiếng ngựa hí) Ông phải trốn đi. (lời có vẻ van lơn) Trong lúc biến cố này, ông hãy tạm lánh đi. Khi dân nổi lên, họ nông nổi vô cùng. Họ không phân biệt phải trái. Ông trốn đi. Tài kia không nên để uổng. Ông mà có mệnh hệ nào thì nước ta không còn ai tô điểm nữa.
Vũ Như Tô: Bà không nên lo cho tôi. Tôi không trốn đâu. Người quân tử không bao giờ sợ chết. Mà vạn nhất có chết, thì cũng phải để cho mọi người biết rằng công việc mình làm chính đại quang minh. Tôi sống với Cửu Trùng Đài, chết cũng với Cửu Trùng Đài. Tôi không thể xa Cửu Trùng Đài một bước. Hồn tôi để cả đây, thì tôi chạy đi đâu?
Đan Thiềm: Ông Cả! Ông nghe tôi. Trốn đi để chờ cơ hội khác. Đại sự hỏng rồi.
Vũ Như Tô: Đa tạ bà. Tấm lòng của bà, chỉ có lòng cha mẹ tôi mới sánh kịp. Nhưng tôi đã quyết, không chịu rời Cửu Trùng Đài một bước. Tôi quyết ở đây.
Đan Thiềm: (thất vọng) Ông Cả ơi!

[LỚP II — Vũ Như Tô, Đan Thiềm, thêm Nguyễn Vũ]
Nguyễn Vũ: (lật đật và xộc xệch) Kìa, thầy Cả.
Vũ Như Tô: Lạy Cụ lớn.
Nguyễn Vũ: Thầy có biết việc gì không?
Vũ Như Tô: Bẩm Cụ lớn, không. Duy có bà Đan Thiềm đây vừa mới bảo với chúng tôi rằng Nguyên Quận công làm phản.
Nguyễn Vũ: (hất hàm hỏi Đan Thiềm) Thế nào?
Đan Thiềm: Chúng tôi cũng không rõ. Nghe như Quận công làm phản. Cụ lớn có biết tin gì thêm không?
Nguyễn Vũ: Đúng thế đấy. Ta vừa chạy đến đây. Thiên tử đâu? Chiều hôm kia ta còn uống rượu trong nội điện với Hoàng thượng.
Đan Thiềm: (rú lên) Cái gì đó? (có tiếng động ầm ầm ở xa) Họ tiến lại đây chăng? (quay bảo Vũ Như Tô) Ông trốn đi, mau lên, khổ lắm. (lắng tai) Có tiếng quân reo... (líu lưỡi)
Nguyễn Vũ: Ta lo cho Hoàng thượng lắm. Duy Sản là một đứa tiểu nhân. Nó vẫn căm giận Hoàng thượng và ta. Ta hối không can Hoàng thượng, lại để cho ngài sai đánh nó quá đau, mà lại ở ngay giữa chợ. Thẹn quá hoá giận, đứa tiểu nhân thì nghĩ chi đến nghĩa vua tôi!
Đan Thiềm: (quay bảo Vũ Như Tô) Ông định chết ở đây sao? Ông gàn quá. Quận công có ưa gì ông đâu?
Vũ Như Tô: (xẵng) Bà để mặc tôi. Tôi tự có cách khu xử.
Đan Thiềm: Đấy, tiếng reo mỗi lúc một gần. Kìa, thái giám, chắc có tin gì? (Nội giám hoảng hốt vào.)`;

    const CUU_TRUNG_DAI_CONTEXT = `PHẠM VI DIỄN: CHỈ DIỄN VÀ ĐỐI THOẠI TRONG LỚP I VÀ LỚP II (HỒI THỨ NĂM — "VĨNH BIỆT CỬU TRÙNG ĐÀI", NGUYỄN HUY TƯỞNG).
CÁC LỚP III ĐẾN IX DƯỚI ĐÂY CHỈ DÙNG ĐỂ HIỂU BỐI CẢNH, NGỮ CẢNH, TÂM LÝ VÀ ÂM ĐIỆU NHÂN VẬT — TUYỆT ĐỐI KHÔNG DIỄN HAY NHẢY SANG:

1) TÂM LÝ SÂU XA CỦA NHÂN VẬT (từ toàn Hồi V):
- Đan Thiềm: Cung nữ tri âm trong sạch (Lớp VII khẳng định không bất chính, không hổ với quỷ thần hai vai và thanh thiên bạch nhật). Nàng tôn kính tài năng của "Ông Cả" Vũ Như Tô, tỉnh táo nhìn thấy tai họa diệt vong (quân loạn giết vua, phá đài, bắt trói cả hai và kéo nàng đi hành hình), sẵn sàng chịu chết để cứu người tài ("Tôi chết đi không thiệt hại cho đời... Nước ta còn cần nhiều thợ tài để tô điểm"). Vì vậy ở Lớp I–II, giọng nàng luôn căng thẳng: hớt hải thở gấp khi báo nguy, dồn dập khi kể biến loạn, nghẹn ngào van lơn khi khuyên trốn, thất vọng đau xót khi Ông Cả cố chấp, hốt hoảng rú lên khi nghe tiếng quân ầm ầm.
- Vũ Như Tô: Kiến trúc sư thiên tài, say mê lý tưởng nghệ thuật thuần túy ("xây cho nòi giống một toà đài hoa lệ, tranh tinh xảo với Hoá công", "Đời ta không quý bằng Cửu Trùng Đài"). Chàng ngây thơ về chính trị, không nhận ra dân chúng oán hận và thợ xây sắp theo quân phản nghịch (đến tận Lớp IX thấy lửa cháy mới bừng tỉnh tuyệt vọng). Vì vậy ở Lớp I–II, giọng chàng lúc đầu ngạc nhiên, bình thản; sau đó đường hoàng, kiêu hãnh khí phách quân tử; xúc động trân trọng tấm lòng tri kỉ của Đan Thiềm; lễ phép với Cụ lớn Nguyễn Vũ; rồi gắt gỏng, xẵng giọng khi Đan Thiềm thúc ép mãi.
- Nguyễn Vũ: Quan lớn Đông các trung thành với Hoàng thượng Lê Tương Dực (Lớp III nghe tin vua bị giết lập tức rút dao đâm cổ tuẫn tiết). Ở Lớp II, ông lật đật, xộc xệch, bề trên nhưng lo âu nặng trĩu và căm phẫn kẻ tiểu nhân Trịnh Duy Sản.

2) TÓM TẮT NGỮ CẢNH CÁC LỚP III–IX (CHỈ ĐỂ CẢM NHẬN SỨC NẶNG BI KỊCH, KHÔNG DIỄN):
- Lớp III (thêm Lê Trung Mại): Nội giám báo Trịnh Duy Sản mưu với Lê Quảng Đô, Trịnh Tri Sâm đem ba nghìn quân Kim Ngô vào cửa Bắc Thần đốt lửa; Hoàng thượng chạy đến ao Chu Tước thì bị võ sĩ tên Hạch đâm chết, Khâm Đức Hoàng hậu nhảy vào lửa chết. Nguyễn Vũ khóc thương vua, rút dao đâm cổ tự tử.
- Lớp IV (thêm bọn nội giám): Tin lập Quang Trí, chém Phùng Mai; An Hoà Hầu Nguyễn Hoàng Dụ kéo quân về đốt phá kinh thành; thợ xây Cửu Trùng Đài quá nửa theo quân phản nghịch phá đốt đài; tiếng hô phanh thây Vũ Như Tô vang gần; đám nội giám bỏ chạy hết.
- Lớp V (Vũ Như Tô – Đan Thiềm): Đan Thiềm chắp tay lạy xin ông trốn đi để giữ tài trời; Vũ Như Tô nhất quyết ở lại cùng chịu nguy biến với nàng.
- Lớp VI–VII (thêm Kim Phượng, cung nữ, Ngô Hạch và quân khởi loạn): Đường cùng tử địa; đám cung nữ vu cáo Đan Thiềm; Đan Thiềm khẳng khái giữ danh tiết, quỳ xin Ngô Hạch tha cho người tài Vũ Như Tô; cả hai bị trói, quân sĩ kéo Đan Thiềm đi tàn nhẫn trong tiếng vĩnh biệt xé lòng ("Ông Cả! Đài lớn tan tành! Ông Cả ơi! Xin cùng ông vĩnh biệt!").
- Lớp VIII–IX: Vũ Như Tô vẫn ảo tưởng xin ra mắt An Hoà Hầu để phân trần xây nốt đài, bị quân sĩ cười nhạo và vả miệng. Ánh lửa bùng lên, Cửu Trùng Đài bị thiêu thành tro tàn; Vũ Như Tô rú lên bừng tỉnh tuyệt vọng rồi chua chát bước ra pháp trường.

3) CHÚ THÍCH CẢM XÚC, THÁI ĐỘ & HÀNH ĐỘNG TỪNG LỜI THOẠI CỦA ĐAN THIỀM (CHỈ THAM KHẢO ĐỂ DIỄN RÕ NỖI LO LẮNG — TUYỆT ĐỐI KHÔNG SỬA, KHÔNG THÊM, KHÔNG BỚT LỜI THOẠI):
[Lớp I]
- "Nguy đến nơi rồi... Ông Cả!" → Hành động: thở hổn hển, chạy vào | Cảm xúc/thái độ: Hốt hoảng, sợ hãi.
- "Ông trốn đi, mau lên không thì không kịp." → Hành động: bước sát, chỉ ra lối thoát | Cảm xúc/thái độ: Cấp bách.
- "Ông nghe tôi! Ông trốn đi! Ông nghe tôi! Ông phải trốn đi mới được!" → Hành động: níu tay áo Vũ Như Tô | Cảm xúc/thái độ: Nôn nóng, khẩn thiết.
- "Có nghĩa lắm. Tôi không làm một việc gì vô lí cả..." → Hành động: nhìn thẳng vào mắt ông | Cảm xúc/thái độ: Cố trấn tĩnh, quả quyết.
- "Loạn đến nơi rồi..." → Hành động: hạ giọng, ngoái nhìn phía cửa | Cảm xúc/thái độ: Lo âu, tỉnh táo.
- "Vậy mà ai ai cũng cho ông là thủ phạm..." → Hành động: tiến từng bước | Cảm xúc/thái độ: Xót xa, bất bình thay cho ông.
- "Ông phải trốn đi... tạm lánh đi..." → Hành động: chắp tay | Cảm xúc/thái độ: Van lơn, tha thiết.
- "Ông Cả! Ông nghe tôi. Trốn đi để chờ cơ hội khác. Đại sự hỏng rồi." → Hành động: lắc đầu, nắm chặt hai tay | Cảm xúc/thái độ: Đau đớn, gần tuyệt vọng.
- "Ông Cả ơi!" → Hành động: buông tay, gục đầu | Cảm xúc/thái độ: Thất vọng, bất lực.
[Lớp II]
- "Chúng tôi cũng không rõ... Cụ lớn có biết tin gì thêm không?" → Hành động: cúi mình trước Nguyễn Vũ | Cảm xúc/thái độ: Dè dặt, lo lắng.
- "Cái gì đó?... Họ tiến lại đây chăng?..." → Hành động: rú lên | Cảm xúc/thái độ: Kinh hãi, rối loạn.
- "Ông định chết ở đây sao? Ông gàn quá..." → Hành động: quay bảo Vũ Như Tô | Cảm xúc/thái độ: Giận vì thương, trách móc.
- "Đấy, tiếng reo mỗi lúc một gần. Kìa, thái giám, chắc có tin gì?" → Hành động: chỉ về phía tiếng động | Cảm xúc/thái độ: Căng thẳng tột độ.

4) CHÚ THÍCH CẢM XÚC, THÁI ĐỘ & CÁCH ỨNG XỬ 5 LỜI THOẠI CỦA NGUYỄN VŨ (LỚP II — CHỈ THAM KHẢO, TUYỆT ĐỐI KHÔNG SỬA, KHÔNG THÊM, KHÔNG BỚT LỜI THOẠI):
- "Kìa, thầy Cả." → Hành động: lật đật và xộc xệch chạy vào | Cảm xúc/thái độ: Lật đật, hốt hoảng, gấp gáp.
- "Thầy có biết việc gì không?" → Hành động: thở gấp, hỏi thẳng Vũ Như Tô | Cảm xúc/thái độ: Gấp gáp, bồn chồn, dò hỏi.
- "Thế nào?" → Hành động: hất hàm hỏi Đan Thiềm | Cảm xúc/thái độ: Bề trên, uy nghiêm, chất vấn.
- "Đúng thế đấy. Ta vừa chạy đến đây. Thiên tử đâu? Chiều hôm kia ta còn uống rượu trong nội điện với Hoàng thượng." → Hành động: thở gấp, dáo dác tìm tin Thiên tử | Cảm xúc/thái độ: Bất an, lo âu nặng trĩu cho Hoàng thượng.
- "Ta lo cho Hoàng thượng lắm. Duy Sản là một đứa tiểu nhân..." → Hành động: nghiến giọng hối hận và căm phẫn Trịnh Duy Sản | Cảm xúc/thái độ: Trầm uất, ân hận, căm phẫn tột độ.`;

    const DAN_THIEM_EMOTION_NOTES_SECTION = CUU_TRUNG_DAI_CONTEXT.slice(CUU_TRUNG_DAI_CONTEXT.indexOf('3) CHÚ THÍCH CẢM XÚC'), CUU_TRUNG_DAI_CONTEXT.indexOf('4) CHÚ THÍCH CẢM XÚC')).trim();
    const NGUYEN_VU_EMOTION_NOTES_SECTION = CUU_TRUNG_DAI_CONTEXT.slice(CUU_TRUNG_DAI_CONTEXT.indexOf('4) CHÚ THÍCH CẢM XÚC')).trim();

    const NGUYEN_VU_EMOTION_NOTES = [
        { test: n => /kia[,\s]+thay ca/.test(n), emotion: 'Lật đật, hốt hoảng, gấp gáp', action: 'lật đật và xộc xệch chạy vào', rateMul: 1.09, pitchMul: 1.02, pauseMs: 120, anxiety: 0.80, elStability: 0.34, elStyle: 0.64 },
        { test: n => n.includes('thay co biet viec gi khong'), emotion: 'Gấp gáp, bồn chồn, dò hỏi', action: 'thở gấp, hỏi thẳng Vũ Như Tô', rateMul: 1.07, pitchMul: 1.04, pauseMs: 130, anxiety: 0.78, elStability: 0.36, elStyle: 0.60 },
        { test: n => /^the nao\??$/.test(n.replace(/\([^)]*\)/g, '').trim()), emotion: 'Bề trên, uy nghiêm, chất vấn', action: 'hất hàm hỏi Đan Thiềm', rateMul: 0.96, pitchMul: 0.95, pauseMs: 145, anxiety: 0.55, elStability: 0.52, elStyle: 0.52 },
        { test: n => n.includes('thien tu dau'), emotion: 'Bất an, lo âu nặng trĩu cho Hoàng thượng', action: 'thở gấp, dáo dác tìm tin Thiên tử', rateMul: 1.06, pitchMul: 1.03, pauseMs: 140, anxiety: 0.88, elStability: 0.32, elStyle: 0.68 },
        { test: n => n.includes('duy san la mot dua tieu nhan'), emotion: 'Trầm uất, ân hận, căm phẫn tột độ', action: 'nghiến giọng hối hận và căm phẫn Trịnh Duy Sản', rateMul: 1.02, pitchMul: 0.94, pauseMs: 165, anxiety: 0.92, elStability: 0.34, elStyle: 0.74 }
    ];

    const DAN_THIEM_EMOTION_NOTES = [
        { test: n => n.includes('nguy den noi roi'), emotion: 'Hốt hoảng, sợ hãi', action: 'thở hổn hển, chạy vào', rateMul: 1.12, pitchMul: 1.09, pauseMs: 110, anxiety: 0.95, elStability: 0.26, elStyle: 0.78 },
        { test: n => n.includes('mau len khong thi khong kip'), emotion: 'Cấp bách', action: 'bước sát, chỉ ra lối thoát', rateMul: 1.10, pitchMul: 1.07, pauseMs: 105, anxiety: 0.90, elStability: 0.30, elStyle: 0.72 },
        { test: n => n.includes('ong phai tron di moi duoc'), emotion: 'Nôn nóng, khẩn thiết', action: 'níu tay áo Vũ Như Tô', rateMul: 1.11, pitchMul: 1.08, pauseMs: 115, anxiety: 0.92, elStability: 0.28, elStyle: 0.76 },
        { test: n => n.includes('co nghia lam'), emotion: 'Cố trấn tĩnh, quả quyết', action: 'nhìn thẳng vào mắt ông', rateMul: 0.97, pitchMul: 0.99, pauseMs: 165, anxiety: 0.65, elStability: 0.50, elStyle: 0.52 },
        { test: n => n.includes('loan den noi roi'), emotion: 'Lo âu, tỉnh táo', action: 'hạ giọng, ngoái nhìn phía cửa', rateMul: 0.96, pitchMul: 0.96, pauseMs: 175, anxiety: 0.80, elStability: 0.42, elStyle: 0.58 },
        { test: n => n.includes('ai ai cung cho ong la thu pham'), emotion: 'Xót xa, bất bình thay cho ông', action: 'tiến từng bước', rateMul: 1.03, pitchMul: 1.04, pauseMs: 155, anxiety: 0.85, elStability: 0.36, elStyle: 0.66 },
        { test: n => n.includes('tam lanh di'), emotion: 'Van lơn, tha thiết', action: 'chắp tay', rateMul: 0.98, pitchMul: 1.04, pauseMs: 190, anxiety: 0.92, elStability: 0.32, elStyle: 0.72 },
        { test: n => n.includes('dai su hong roi'), emotion: 'Đau đớn, gần tuyệt vọng', action: 'lắc đầu, nắm chặt hai tay', rateMul: 0.92, pitchMul: 0.96, pauseMs: 220, anxiety: 0.90, elStability: 0.36, elStyle: 0.66 },
        { test: n => /^ong ca oi!?$/.test(n.replace(/\([^)]*\)/g, '').trim()), emotion: 'Thất vọng, bất lực', action: 'buông tay, gục đầu', rateMul: 0.86, pitchMul: 0.91, pauseMs: 270, anxiety: 0.85, elStability: 0.40, elStyle: 0.62 },
        { test: n => n.includes('cu lon co biet tin gi them khong'), emotion: 'Dè dặt, lo lắng', action: 'cúi mình trước Nguyễn Vũ', rateMul: 0.94, pitchMul: 0.98, pauseMs: 185, anxiety: 0.78, elStability: 0.44, elStyle: 0.54 },
        { test: n => n.includes('ho tien lai day chang'), emotion: 'Kinh hãi, rối loạn', action: 'rú lên', rateMul: 1.14, pitchMul: 1.11, pauseMs: 100, anxiety: 1.00, elStability: 0.24, elStyle: 0.82 },
        { test: n => n.includes('ong dinh chet o day sao'), emotion: 'Giận vì thương, trách móc', action: 'quay bảo Vũ Như Tô', rateMul: 1.07, pitchMul: 1.06, pauseMs: 135, anxiety: 0.90, elStability: 0.32, elStyle: 0.72 },
        { test: n => n.includes('tieng reo moi luc mot gan'), emotion: 'Căng thẳng tột độ', action: 'chỉ về phía tiếng động', rateMul: 1.11, pitchMul: 1.08, pauseMs: 110, anxiety: 0.96, elStability: 0.26, elStyle: 0.78 }
    ];

    function createEmptySubAI(name = 'Vai phụ mới') {
        return {
            id: 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
            name,
            bio: '',
            voice: '',
            scene: '',
            temo: '',
            sex: 'm',
            vn: '',
            pitch: 1,
            rate: 1,
            vmode: 'local-transfer',
            vmeta: null,
            elVoiceId: ''
        };
    }

    function normalizeSubAI(x) {
        const s = Object.assign(createEmptySubAI((x && x.name) || 'Vai phụ mới'), x || {});
        if (x && x.id) s.id = x.id;
        if (typeof s.name !== 'string') s.name = 'Vai phụ mới';
        if (typeof s.bio !== 'string') s.bio = '';
        if (typeof s.voice !== 'string') s.voice = '';
        if (typeof s.scene !== 'string') s.scene = '';
        if (typeof s.temo !== 'string') s.temo = '';
        if (s.sex !== 'f' && s.sex !== 'm' && s.sex !== 'c') s.sex = 'm';
        if (typeof s.vn !== 'string') s.vn = '';
        s.pitch = isFinite(+s.pitch) && +s.pitch > 0 ? +s.pitch : 1;
        s.rate = isFinite(+s.rate) && +s.rate > 0 ? +s.rate : 1;
        if (!s.vmode) s.vmode = 'local-transfer';
        if (typeof s.elVoiceId !== 'string') s.elVoiceId = '';
        return s;
    }

    const SUB_CTD_VU_NHU_TO = {
        id: 'sub_ctd_vunhuto',
        name: 'Vũ Như Tô',
        bio: 'Kiến trúc sư thiên tài xây dựng Cửu Trùng Đài trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Khí phách quân tử, hoài bão nghệ thuật lớn lao ("xây cho nòi giống một toà đài hoa lệ, tranh tinh xảo với Hoá công", "Đời ta không quý bằng Cửu Trùng Đài"), coi công việc mình làm chính đại quang minh. Sống thuần túy bằng lý tưởng cái đẹp nên ngây thơ về chính trị, không nhận ra dân chúng oán hận triều bạo chúa và sắp đốt phá đài. Với Đan Thiềm là tri kỉ trong sạch, cảm kích sâu sắc tấm lòng nàng nhưng kiên định, thậm chí cố chấp không chịu bỏ đài trốn đi.',
        voice: 'Xưng "tôi", gọi Đan Thiềm là "bà", gọi Nguyễn Vũ là "Cụ lớn" (xưng "lạy", "bẩm"). Nhịp nói đường hoàng, điềm tĩnh và ngạc nhiên ở đầu Lớp I ("Lạ chưa, nguy làm sao?", "Tôi làm gì nên tội?"); chuyển hào sảng, kiêu hãnh, vang rền khi tuyên ngôn sống chết cùng Cửu Trùng Đài; trầm ấm, xúc động khi đa tạ Đan Thiềm; lễ phép với Cụ lớn Nguyễn Vũ; cuối Lớp II trở nên gắt gỏng, xẵng giọng, dứt khoát khi bị thúc ép mãi ("Bà để mặc tôi. Tôi tự có cách khu xử.").',
        scene: 'Hồi thứ năm — Một cung cấm (Lớp I và Lớp II). Đài Cửu Trùng chia năm mới được một phần. Giữa lúc kinh thành sắp biến loạn và Đan Thiềm hớt hải van xin trốn đi, mục tiêu của Vũ Như Tô là bảo vệ danh dự người quân tử và bám trụ đến cùng với Cửu Trùng Đài, hoàn toàn tin mình vô tội. (Chỉ diễn trong Lớp I–II; bi kịch Lớp III–IX chỉ để thấm chiều sâu bi tráng của sự ngây thơ cố chấp.)',
        temo: 'Trầm lắng, kìm nén, giàu nội tâm',
        sex: 'm',
        vn: '',
        pitch: 0.94,
        rate: 0.97,
        vmode: 'local-transfer',
        vmeta: null,
        elVoiceId: ''
    };

    const SUB_CTD_DAN_THIEM = {
        id: 'sub_ctd_danthiem',
        name: 'Đan Thiềm',
        bio: 'Cung nữ giàu tấm lòng tri âm với tài năng của kiến trúc sư Vũ Như Tô trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Mối quan hệ với Ông Cả là tri kỉ trong sạch ("không hổ với quỷ thần hai vai, không hổ với thanh thiên bạch nhật"). Nàng tỉnh táo, sâu sắc, nhìn rõ họa diệt vong đang ập tới cung cấm và Cửu Trùng Đài, sẵn sàng hy sinh để giữ lấy tài trời tô điểm cho đất nước.',
        voice: 'Xưng "tôi", gọi Vũ Như Tô là "ông" hoặc "Ông Cả", gọi Nguyễn Vũ là "Cụ lớn". Diễn biến lo lắng xuyên suốt: hốt hoảng, sợ hãi (thở hổn hển, chạy vào) → cấp bách → nôn nóng, khẩn thiết (níu tay áo) → cố trấn tĩnh, quả quyết → lo âu, tỉnh táo (hạ giọng, ngoái nhìn phía cửa) → xót xa, bất bình → van lơn, tha thiết (chắp tay) → đau đớn, gần tuyệt vọng (lắc đầu, nắm chặt hai tay) → thất vọng, bất lực (buông tay, gục đầu) → dè dặt, lo lắng trước Nguyễn Vũ → kinh hãi, rối loạn (rú lên) → giận vì thương, trách móc → căng thẳng tột độ.',
        scene: 'Hồi thứ năm — Một cung cấm (Lớp I và Lớp II). Hớt hải chạy tới báo tin Trịnh Duy Sản làm phản và khẩn thiết khuyên Vũ Như Tô trốn đi trước khi quá muộn. (Chỉ diễn trong Lớp I–II; kết cục tử địa ở Lớp V–VII chỉ để nuôi dưỡng nỗi lo sinh tử và sức nặng dự cảm bi kịch trong giọng nói.)',
        temo: 'Căng thẳng, gay gắt, kịch tính',
        sex: 'f',
        vn: '',
        pitch: 1.04,
        rate: 1.02,
        vmode: 'local-transfer',
        vmeta: null,
        elVoiceId: ''
    };

    const SUB_CTD_NGUYEN_VU = {
        id: 'sub_ctd_nguyenvu',
        name: 'Nguyễn Vũ',
        bio: 'Vị đại thần Đông các trung quân, hết lòng phụng sự Hoàng thượng Lê Tương Dực vì ơn tri ngộ tám năm (đến Lớp III vừa nghe tin vua bị Trịnh Duy Sản giết liền rút dao đâm cổ tuẫn tiết "Ăn lộc của vua, xin chết vì nạn của vua"). Là bậc bề trên quyền uy nhưng đang trong cơn biến loạn sinh tử: áo xống xộc xệch, chạy lật đật vào cung tìm tin Thiên tử, vừa ân hận day dứt vì đã không can vua đánh Trịnh Duy Sản ngay giữa chợ, vừa sôi sục căm phẫn kẻ tiểu nhân phản nghịch.',
        voice: 'Xưng "ta", gọi Vũ Như Tô là "thầy Cả", giọng bề trên (hất hàm hỏi Đan Thiềm: "Thế nào?"), nhưng đầy gấp gáp, lo âu nặng trĩu và thở gấp vì vừa chạy tới ("Đúng thế đấy. Ta vừa chạy đến đây. Thiên tử đâu?"). Khi nhắc tới Trịnh Duy Sản giọng trầm uất, cay đắng, rít lên căm phẫn và hối hận ("Duy Sản là một đứa tiểu nhân... Thẹn quá hoá giận, đứa tiểu nhân thì nghĩ chi đến nghĩa vua tôi!").',
        scene: 'Hồi thứ năm — Một cung cấm (chỉ xuất hiện trong Lớp II). Chạy lật đật vào điện giữa tiếng quân reo ầm ầm từ xa để xác nhận tin Nguyên Quận công Trịnh Duy Sản làm phản và tìm tung tích Hoàng thượng (người ông vừa uống rượu cùng chiều hôm kia trong nội điện). Mục tiêu: nắm gấp tình hình biến loạn và lo lắng cho an nguy của Thiên tử. (Chỉ diễn trọn vẹn Lớp II; nỗi tuyệt vọng tuẫn tiết ở Lớp III chỉ để nuôi dưỡng độ nặng nề, bất an trong giọng nói.)',
        temo: 'Căng thẳng, gay gắt, kịch tính',
        sex: 'm',
        vn: '',
        pitch: 0.84,
        rate: 1.04,
        vmode: 'local-transfer',
        vmeta: null,
        elVoiceId: ''
    };

    const PRESET_CTD_DAN_THIEM = {
        id: 'preset_ctd_danthiem',
        presetKey: 'ctd_danthiem',
        name: 'Đan Thiềm',
        bio: 'Cung nữ giàu tấm lòng tri âm với tài năng của kiến trúc sư Vũ Như Tô trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Tỉnh táo, sâu sắc, nhìn rõ họa diệt vong đang ập tới cung cấm và Cửu Trùng Đài, hết lòng khuyên Ông Cả trốn đi để giữ lấy tài trời tô điểm cho đất nước.',
        voice: 'Xưng tôi, gọi ông hoặc Ông Cả (gọi Nguyễn Vũ là Cụ lớn). Giọng tha thiết, khẩn trương, có lúc hốt hoảng thở gấp, có lúc van lơn nghẹn ngào hoặc thất vọng đau xót.',
        scene: 'Hồi thứ năm — Một cung cấm (Lớp I và Lớp II). Kinh thành sắp biến loạn, Trịnh Duy Sản quay binh làm phản, tiếng quân reo ngày càng gần. Đan Thiềm hớt hải chạy tới báo tin dữ và khẩn thiết khuyên Vũ Như Tô trốn đi trước khi quá muộn.',
        examples: '(thở hổn hển) Nguy đến nơi rồi... Ông Cả!\nÔng nghe tôi! Ông trốn đi! Ông nghe tôi! Ông phải trốn đi mới được!\n(thất vọng) Ông Cả ơi!',
        rules: 'CHỈ diễn và đối thoại trong Lớp I và Lớp II. TUYỆT ĐỐI KHÔNG nhảy sang hay tiết lộ tình tiết của Lớp III–IX. Giữ đúng mối quan hệ tri kỉ trong sạch, tôn kính tài năng Ông Cả; sử dụng âm điệu thay đổi linh hoạt theo từng cung bậc hoảng hốt, van lơn, thất vọng.',
        tvnote: 'Học sâu bối cảnh từ Lớp III–IX và 13 chú thích cảm xúc chi tiết để lộ rõ nỗi lo lắng xuyên suốt của Đan Thiềm (từ hốt hoảng sợ hãi, cấp bách, nôn nóng khẩn thiết, cố trấn tĩnh, hạ giọng lo âu, xót xa bất bình, van lơn tha thiết, đau đớn tuyệt vọng, dè dặt lo lắng, kinh hãi rối loạn, giận vì thương đến căng thẳng tột độ). CHỈ điều chỉnh cách diễn, thái độ và âm điệu — GIỮ NGUYÊN 100% từng chữ lời thoại gốc, không thêm/bớt/sửa bất kỳ từ nào.',
        temo: 'Căng thẳng, gay gắt, kịch tính',
        sex: 'f',
        pitch: 1,
        rate: 1,
        script: CUU_TRUNG_DAI_SCRIPT,
        contextRef: CUU_TRUNG_DAI_CONTEXT,
        scriptPos: 0,
        strictScript: true,
        scopeLock: true,
        emotionProsody: true,
        subAIs: [SUB_CTD_VU_NHU_TO, SUB_CTD_NGUYEN_VU],
        tfiles: [],
        log: []
    };

    const PRESET_CTD_VU_NHU_TO = {
        id: 'preset_ctd_vunhuto',
        presetKey: 'ctd_vunhuto',
        name: 'Vũ Như Tô',
        bio: 'Kiến trúc sư thiên tài xây dựng Cửu Trùng Đài trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Khí phách quân tử, sống chết vì lý tưởng nghệ thuật cao siêu, chính đại quang minh, nhưng ngây thơ trước biến cố chính trị và lòng oán hận của dân chúng.',
        voice: 'Xưng tôi, gọi Đan Thiềm là bà (gọi Nguyễn Vũ là Cụ lớn, xưng bẩm/lạy). Giọng đường hoàng, trầm tĩnh, tự tin kiêu hãnh khi nói về Cửu Trùng Đài; trân trọng khi đa tạ Đan Thiềm; gắt gỏng, xẵng giọng khi bị thúc ép trốn đi.',
        scene: 'Hồi thứ năm — Một cung cấm (Lớp I và Lớp II). Đài Cửu Trùng chia năm mới được một phần. Đan Thiềm hớt hải báo tin Trịnh Duy Sản làm phản và khuyên chạy trốn, nhưng Vũ Như Tô tin mình vô tội, nhất quyết sống chết cùng Cửu Trùng Đài.',
        examples: 'Người quân tử không bao giờ sợ chết. Tôi sống với Cửu Trùng Đài, chết cũng với Cửu Trùng Đài.\nĐa tạ bà. Tấm lòng của bà, chỉ có lòng cha mẹ tôi mới sánh kịp.\n(xẵng) Bà để mặc tôi. Tôi tự có cách khu xử.',
        rules: 'CHỈ diễn và đối thoại trong Lớp I và Lớp II. TUYỆT ĐỐI KHÔNG nhảy sang hay nhắc đến các sự kiện chỉ xảy ra ở Lớp III–IX (như vua bị giết, Nguyễn Vũ tự tử, Cửu Trùng Đài bị đốt). Ở Lớp I–II, Vũ Như Tô vẫn tuyệt đối tin mình vô tội và không tin ai phá Cửu Trùng Đài.',
        tvnote: 'Học sâu bối cảnh từ Lớp III–IX để cảm nhận bi kịch mộng lớn tan vỡ về sau, từ đó diễn ra đúng sự ngây thơ bi tráng, khí phách kiêu hãnh nhưng cố chấp của Vũ Như Tô trong Lớp I–II.',
        temo: 'Trầm lắng, kìm nén, giàu nội tâm',
        sex: 'm',
        pitch: 1,
        rate: 1,
        script: CUU_TRUNG_DAI_SCRIPT,
        contextRef: CUU_TRUNG_DAI_CONTEXT,
        scriptPos: 0,
        strictScript: true,
        scopeLock: true,
        emotionProsody: true,
        subAIs: [SUB_CTD_DAN_THIEM, SUB_CTD_NGUYEN_VU],
        tfiles: [],
        log: []
    };

    const PRESET_CTD_NGUYEN_VU = {
        id: 'preset_ctd_nguyenvu',
        presetKey: 'ctd_nguyenvu',
        name: 'Nguyễn Vũ',
        bio: 'Quan lớn Đông các (Cụ lớn Đông các) trung quân, hết lòng phụng sự Hoàng thượng Lê Tương Dực vì ơn tri ngộ tám năm trong "Vĩnh biệt Cửu Trùng Đài" (Nguyễn Huy Tưởng). Bề trên quyền uy nhưng đang giữa cơn biến loạn sinh tử: áo xống xộc xệch, chạy lật đật vào cung dò hỏi tin tức và tìm tung tích Thiên tử. Tính cách cương trực, nặng nghĩa vua tôi (tới Lớp III nghe tin vua bị Trịnh Duy Sản giết lập tức rút dao đâm cổ tuẫn tiết: "Ăn lộc của vua, xin chết vì nạn của vua"), vừa ân hận day dứt vì đã không can vua đánh Trịnh Duy Sản ngay giữa chợ, vừa sôi sục căm phẫn kẻ tiểu nhân phản nghịch.',
        voice: 'Xưng "ta", gọi Vũ Như Tô là "thầy Cả", giọng bề trên uy nghiêm với cung nữ (hất hàm hỏi Đan Thiềm: "Thế nào?"), nhưng đầy gấp gáp, thở dốc và lo âu nặng trĩu vì vừa chạy lật đật vào cung ("Đúng thế đấy. Ta vừa chạy đến đây. Thiên tử đâu?"). Khi nhắc tới Trịnh Duy Sản giọng trầm uất, cay đắng, nghiến răng ân hận và căm phẫn ("Duy Sản là một đứa tiểu nhân... Thẹn quá hoá giận, đứa tiểu nhân thì nghĩ chi đến nghĩa vua tôi!").',
        scene: 'Hồi thứ năm — Một cung cấm (chỉ xuất hiện trong Lớp II). Chạy lật đật, áo xống xộc xệch vào điện giữa lúc tiếng quân reo ầm ầm từ xa để xác nhận tin Nguyên Quận công Trịnh Duy Sản làm phản và tìm tung tích Hoàng thượng (người ông vừa uống rượu cùng chiều hôm kia trong nội điện). Mục tiêu: nắm gấp tình hình biến loạn và bảo vệ an nguy cho Thiên tử. (CHỈ diễn trọn vẹn Lớp II; nỗi tuyệt vọng tuẫn tiết ở Lớp III chỉ để nuôi dưỡng độ nặng nề, bất an và lòng trung quân trong giọng nói.)',
        examples: '(lật đật và xộc xệch) Kìa, thầy Cả.\n(hất hàm hỏi Đan Thiềm) Thế nào?\nTa lo cho Hoàng thượng lắm. Duy Sản là một đứa tiểu nhân. Nó vẫn căm giận Hoàng thượng và ta.',
        rules: 'CHỈ diễn và đối thoại trong Lớp II (theo phạm vi Lớp I & II của kịch bản chính). TUYỆT ĐỐI KHÔNG nhảy sang hay tiết lộ tình tiết của Lớp III–IX (như việc vua bị giết ở ao Chu Tước hay cảnh Nguyễn Vũ tuẫn tiết). Giữ đúng vai vế bề trên (xưng "ta", gọi "thầy Cả"), khí chất đại thần trung quân, lo âu cho Hoàng thượng và căm phẫn Trịnh Duy Sản. GIỮ NGUYÊN 100% từng chữ lời thoại gốc.',
        tvnote: 'Học sâu bối cảnh Lớp III để cảm nhận trọn vẹn lòng trung quân và nỗi day dứt ân hận của Nguyễn Vũ khi xuất hiện ở Lớp II: mở đầu lật đật xộc xệch, gấp gáp dò hỏi Vũ Như Tô, bề trên chất vấn Đan Thiềm, bất an tột độ tìm Thiên tử và trầm uất căm phẫn kẻ tiểu nhân Trịnh Duy Sản.',
        temo: 'Căng thẳng, gay gắt, kịch tính',
        sex: 'm',
        pitch: 0.86,
        rate: 1.04,
        vmode: 'local-transfer',
        script: CUU_TRUNG_DAI_SCRIPT,
        contextRef: CUU_TRUNG_DAI_CONTEXT,
        scriptPos: 18,
        strictScript: true,
        scopeLock: true,
        emotionProsody: true,
        subAIs: [SUB_CTD_VU_NHU_TO, SUB_CTD_DAN_THIEM],
        tfiles: [],
        log: []
    };

    const DEMO_CHAR = {
        name: 'Bà Hạnh',
        bio: '62 tuổi, chủ tiệm may ở phố cổ. Nghiêm khắc, thương con nhưng không biết cách nói. Đang giấu chuyện sắp phải bán tiệm.',
        voice: 'Xưng mẹ, gọi con. Câu ngắn, hay nói lảng sang chuyện cơm nước.',
        scene: 'Tối muộn, con gái về nhà sau ba năm xa cách. Bà muốn giữ con ở lại mà không chịu nhận là mình cần con.',
        examples: 'Ăn gì chưa? Trong bếp còn canh.',
        rules: 'Không bao giờ nói thẳng "mẹ nhớ con".',
        tvnote: 'Ngoài nghiêm khắc, trong thương con, không bao giờ nói thẳng "mẹ nhớ con".',
        temo: '',
        script: '',
        contextRef: '',
        scriptPos: 0,
        strictScript: true,
        scopeLock: false,
        emotionProsody: true,
        subAIs: [],
        tfiles: [],
        log: []
    };

    function createEmptyChar() {
        return {
            name: 'Nhân vật mới',
            bio: '',
            voice: '',
            scene: '',
            examples: '',
            rules: '',
            tvnote: '',
            temo: '',
            script: '',
            contextRef: '',
            scriptPos: 0,
            strictScript: true,
            scopeLock: false,
            emotionProsody: true,
            subAIs: [],
            tfiles: [],
            log: []
        };
    }

    function normalizeChar(x) {
        const c = Object.assign(createEmptyChar(), x || {});
        if (!Array.isArray(c.log)) c.log = [];
        if (!Array.isArray(c.tfiles)) c.tfiles = [];
        c.subAIs = Array.isArray(c.subAIs) ? c.subAIs.filter(s => s && typeof s === 'object').map(normalizeSubAI) : [];
        if (typeof c.script !== 'string') c.script = '';
        if (typeof c.contextRef !== 'string') c.contextRef = '';
        if (!Number.isInteger(c.scriptPos) || c.scriptPos < 0) c.scriptPos = 0;
        if (typeof c.strictScript !== 'boolean') c.strictScript = true;
        if (typeof c.scopeLock !== 'boolean') c.scopeLock = !!c.contextRef.trim();
        if (typeof c.emotionProsody !== 'boolean') c.emotionProsody = true;
        return c;
    }

    let S = {
        list: [
            normalizeChar(PRESET_CTD_DAN_THIEM),
            normalizeChar(PRESET_CTD_VU_NHU_TO),
            normalizeChar(PRESET_CTD_NGUYEN_VU),
            normalizeChar(DEMO_CHAR)
        ],
        i: 0,
        actor: 'Vũ Như Tô'
    };

    function scoreCharacterCompleteness(ch) {
        if (!ch || typeof ch !== 'object') return -1;
        let score = 0;
        if (ch.sex === 'c' || ch.vmeta || (ch.elVoiceId && String(ch.elVoiceId).trim())) score += 100;
        const subs = Array.isArray(ch.subAIs) ? ch.subAIs : [];
        subs.forEach(s => {
            if (s && (s.sex === 'c' || s.vmeta || (s.elVoiceId && String(s.elVoiceId).trim()))) score += 30;
        });
        const scriptCount = getScriptLines(ch, S.actor).length;
        if (scriptCount === 30) score += 25;
        else if (scriptCount > 0) score += Math.min(20, scriptCount);

        const ctx = typeof ch.contextRef === 'string' ? ch.contextRef : '';
        if (ctx.includes('3) CHÚ THÍCH CẢM XÚC')) score += 15;
        if (ctx.includes('4) CHÚ THÍCH CẢM XÚC')) score += 10;
        if (ch.strictScript && ch.scopeLock && ch.emotionProsody) score += 10;

        let lenBonus = 0;
        ['bio', 'voice', 'scene', 'examples', 'rules', 'tvnote', 'temo'].forEach(k => {
            const v = typeof ch[k] === 'string' ? ch[k].trim() : '';
            if (v) {
                score += 5;
                lenBonus += Math.min(500, v.length) / 500;
            }
        });
        if (ch.tvmeta && ch.tvmeta.name) score += 15;
        if (Array.isArray(ch.tfiles) && ch.tfiles.length) score += 10;
        if (Array.isArray(ch.log) && ch.log.length) score += Math.min(10, ch.log.length * 0.5);
        return score + lenBonus;
    }

    function mergeRicherCharMeta(winner, loser, preset) {
        let did = false;
        const fields = ['bio', 'voice', 'scene', 'examples', 'rules', 'tvnote', 'temo'];
        for (const k of fields) {
            const wv = typeof winner[k] === 'string' ? winner[k].trim() : '';
            const lv = loser && typeof loser[k] === 'string' ? loser[k].trim() : '';
            const pv = preset && typeof preset[k] === 'string' ? preset[k].trim() : '';
            if (!wv && lv) { winner[k] = lv; did = true; }
            else if (!wv && pv) { winner[k] = pv; did = true; }
            else if (k === 'tvnote' && lv && lv.length > wv.length) { winner[k] = lv; did = true; }
        }
        const wCtx = typeof winner.contextRef === 'string' ? winner.contextRef : '';
        const lCtx = loser && typeof loser.contextRef === 'string' ? loser.contextRef : '';
        const pCtx = preset && typeof preset.contextRef === 'string' ? preset.contextRef : '';
        if (lCtx.length > wCtx.length) { winner.contextRef = lCtx; did = true; }
        else if (pCtx.length > wCtx.length && (!wCtx.includes('3) CHÚ THÍCH CẢM XÚC') || !wCtx.includes('4) CHÚ THÍCH CẢM XÚC'))) {
            winner.contextRef = pCtx;
            did = true;
        }
        // CHỈ điền script nếu bản winner còn trống — KHÔNG BAO GIỜ ghi đè lời thoại đã có!
        if (!(winner.script && winner.script.trim())) {
            if (loser && loser.script && loser.script.trim()) { winner.script = loser.script; did = true; }
            else if (preset && preset.script && preset.script.trim()) { winner.script = preset.script; did = true; }
        }
        if (winner.tvmeta == null && loser && loser.tvmeta) { winner.tvmeta = loser.tvmeta; did = true; }
        if ((!Array.isArray(winner.subAIs) || !winner.subAIs.length) && loser && Array.isArray(loser.subAIs) && loser.subAIs.length) {
            winner.subAIs = loser.subAIs.map(s => normalizeSubAI(Object.assign({}, s)));
            did = true;
        }
        return did;
    }

    function ensureBuiltinPresets(state) {
        if (!state || !Array.isArray(state.list)) return false;
        let changed = false;
        const builtins = [PRESET_CTD_DAN_THIEM, PRESET_CTD_VU_NHU_TO, PRESET_CTD_NGUYEN_VU];
        for (const preset of builtins) {
            const pBase = cleanRoleBaseName(preset.name);
            const matchIdxs = [];
            for (let idx = 0; idx < state.list.length; idx++) {
                const x = state.list[idx];
                if (!x) continue;
                if (x.presetKey === preset.presetKey || x.id === preset.id || cleanRoleBaseName(x.name || '') === pBase) {
                    matchIdxs.push(idx);
                }
            }
            if (!matchIdxs.length) {
                state.list.push(normalizeChar(preset));
                changed = true;
                continue;
            }
            // Nếu có bản trùng tên (VD: 2 nhân vật Đan Thiềm), giữ bản có điểm huấn luyện & hoàn thiện cao nhất, gộp chú thích/bối cảnh mới nhất, xóa bản kém hơn!
            const ranked = matchIdxs.map(idx => ({ idx, ch: state.list[idx], sc: scoreCharacterCompleteness(state.list[idx]) }))
                .sort((a, b) => b.sc - a.sc || a.idx - b.idx);
            const win = ranked[0];
            if (win.ch.presetKey !== preset.presetKey) { win.ch.presetKey = preset.presetKey; changed = true; }
            if (!Array.isArray(win.ch.subAIs) || !win.ch.subAIs.length) {
                win.ch.subAIs = (preset.subAIs || []).map(s => normalizeSubAI(Object.assign({}, s)));
                changed = true;
            }
            if (ranked.length > 1) {
                const loserIdxSet = new Set();
                for (let k = 1; k < ranked.length; k++) {
                    const loser = ranked[k];
                    mergeRicherCharMeta(win.ch, loser.ch, preset);
                    loserIdxSet.add(loser.idx);
                }
                const oldActive = state.list[state.i];
                const winRef = win.ch;
                state.list = state.list.filter((_, idx) => !loserIdxSet.has(idx));
                const newActiveIdx = state.list.indexOf(oldActive);
                const newWinIdx = state.list.indexOf(winRef);
                state.i = newActiveIdx >= 0 ? newActiveIdx : (newWinIdx >= 0 ? newWinIdx : 0);
                changed = true;
            } else {
                if (mergeRicherCharMeta(win.ch, null, preset)) changed = true;
            }
        }
        // Tự động bổ sung chú thích cảm xúc Đan Thiềm vào contextRef (KHÔNG BAO GIỜ chạm vào ch.script!)
        for (const ch of state.list) {
            if (!ch) continue;
            if (cleanRoleBaseName(ch.name || '') === 'dan thiem') {
                const curCtx = typeof ch.contextRef === 'string' ? ch.contextRef : '';
                if (!curCtx.includes('3) CHÚ THÍCH CẢM XÚC')) {
                    ch.contextRef = (curCtx.trim() ? curCtx.trim() + '\n\n' : '') + DAN_THIEM_EMOTION_NOTES_SECTION;
                    changed = true;
                }
            }
            if (cleanRoleBaseName(ch.name || '') === 'nguyen vu') {
                const curCtx = typeof ch.contextRef === 'string' ? ch.contextRef : '';
                if (!curCtx.includes('4) CHÚ THÍCH CẢM XÚC')) {
                    ch.contextRef = (curCtx.trim() ? curCtx.trim() + '\n\n' : '') + NGUYEN_VU_EMOTION_NOTES_SECTION;
                    changed = true;
                }
            }
        }
        // Tự động điền hồ sơ đầy đủ cho các vai AI phụ đã quét từ kịch bản nhưng còn để trống bio/voice/scene
        for (const ch of state.list) {
            if (!ch || !Array.isArray(ch.subAIs) || !ch.subAIs.length) continue;
            for (const sub of ch.subAIs) {
                if (!sub) continue;
                const missing = !(sub.bio && sub.bio.trim()) || !(sub.voice && sub.voice.trim()) || !(sub.scene && sub.scene.trim());
                if (!missing) continue;
                const tpl = buildSubProfileFromScript(ch, sub.name);
                if (!tpl || !tpl.matchedContent) continue;
                const wasBioEmpty = !(sub.bio && sub.bio.trim());
                if (!(sub.bio && sub.bio.trim()) && tpl.bio) { sub.bio = tpl.bio; changed = true; }
                if (!(sub.voice && sub.voice.trim()) && tpl.voice) { sub.voice = tpl.voice; changed = true; }
                if (!(sub.scene && sub.scene.trim()) && tpl.scene) { sub.scene = tpl.scene; changed = true; }
                if (!(sub.temo && sub.temo.trim()) && tpl.temo) { sub.temo = tpl.temo; changed = true; }
                if (sub.sex !== 'c' && wasBioEmpty && Number(sub.pitch) === 1 && Number(sub.rate) === 1) {
                    if (tpl.sex) sub.sex = tpl.sex;
                    if (tpl.pitch) sub.pitch = tpl.pitch;
                    if (tpl.rate) sub.rate = tpl.rate;
                    changed = true;
                }
            }
        }
        return changed;
    }

    function applyCuuTrungDaiToChar(c, roleKey = 'danthiem') {
        const src = roleKey === 'vunhuto' ? PRESET_CTD_VU_NHU_TO : roleKey === 'nguyenvu' ? PRESET_CTD_NGUYEN_VU : PRESET_CTD_DAN_THIEM;
        // Giữ nguyên c.id, file giọng đã học (IndexedDB), vmeta, elVoiceId, vmode, vn nếu người dùng đã tải giọng!
        c.presetKey = src.presetKey;
        c.name = src.name;
        c.bio = src.bio;
        c.voice = src.voice;
        c.scene = src.scene;
        c.examples = src.examples;
        c.rules = src.rules;
        c.tvnote = src.tvnote;
        c.temo = src.temo;
        c.script = src.script;
        c.contextRef = src.contextRef;
        c.scriptPos = roleKey === 'nguyenvu' ? 18 : 0;
        c.strictScript = true;
        c.scopeLock = true;
        c.emotionProsody = true;
        if (c.sex !== 'c') c.sex = src.sex;
        // Cập nhật danh sách AI phụ nhưng giữ nguyên giọng đã học nếu người dùng đã có AI phụ trùng tên
        const prevSubs = Array.isArray(c.subAIs) ? c.subAIs : [];
        const mergedSubs = (src.subAIs || []).map(tpl => {
            const base = cleanRoleBaseName(tpl.name);
            const match = prevSubs.find(ps => ps && cleanRoleBaseName(ps.name) === base);
            if (!match) return normalizeSubAI(Object.assign({}, tpl));
            return normalizeSubAI(Object.assign({}, tpl, {
                id: match.id || tpl.id,
                sex: match.sex || tpl.sex,
                vn: typeof match.vn === 'string' ? match.vn : tpl.vn,
                vmode: match.vmode || tpl.vmode,
                vmeta: match.vmeta || null,
                elVoiceId: match.elVoiceId || ''
            }));
        });
        prevSubs.forEach(ps => {
            if (!ps) return;
            const base = cleanRoleBaseName(ps.name);
            const exists = mergedSubs.some(ms => cleanRoleBaseName(ms.name) === base);
            if (!exists && base !== cleanRoleBaseName(src.name)) mergedSubs.push(normalizeSubAI(ps));
        });
        c.subAIs = mergedSubs;
        S.actor = roleKey === 'vunhuto' ? 'Đan Thiềm' : 'Vũ Như Tô';
        save();
        return c;
    }

    function migrateLegacyPlayMode(state) {
        try {
            if (localStorage.getItem('ptv_vmode_migrated_v2') === '1') return false;
            let changed = false;
            for (const ch of (state && Array.isArray(state.list) ? state.list : [])) {
                if (!ch) continue;
                if (!ch.vmode || ch.vmode === 'play') { ch.vmode = 'match'; changed = true; }
                for (const sub of (Array.isArray(ch.subAIs) ? ch.subAIs : [])) {
                    if (!sub) continue;
                    if (!sub.vmode || sub.vmode === 'play') { sub.vmode = 'match'; changed = true; }
                }
            }
            localStorage.setItem('ptv_vmode_migrated_v2', '1');
            return changed;
        } catch (e) {
            return false;
        }
    }

    function migrateToLocalTransfer(state) {
        try {
            if (localStorage.getItem('ptv_vmode_migrated_v3') === '1') return false;
            const hasElKey = !!(localStorage.getItem('ptv_el_key') || '').trim();
            let changed = false;
            const upgrade = x => {
                if (!x) return;
                const m = x.vmode || '';
                if (!m || m === 'play' || m === 'match' || (m === 'clone' && !hasElKey && !x.elVoiceId)) {
                    x.vmode = 'local-transfer';
                    changed = true;
                }
            };
            for (const ch of (state && Array.isArray(state.list) ? state.list : [])) {
                upgrade(ch);
                for (const sub of (ch && Array.isArray(ch.subAIs) ? ch.subAIs : [])) upgrade(sub);
            }
            localStorage.setItem('ptv_vmode_migrated_v3', '1');
            return changed;
        } catch (e) {
            return false;
        }
    }

    function reloadState() {
        try {
            const raw = JSON.parse(localStorage.getItem('ptv'));
            if (raw && Array.isArray(raw.list)) {
                const cleanList = raw.list.filter(x => x && typeof x === 'object').map(normalizeChar);
                if (cleanList.length) {
                    const idx = Number.isInteger(raw.i) && raw.i >= 0 && raw.i < cleanList.length ? raw.i : 0;
                    S = { list: cleanList, i: idx, actor: typeof raw.actor === 'string' ? raw.actor : '' };
                    const c1 = ensureBuiltinPresets(S);
                    const c2 = migrateToLocalTransfer(S);
                    if (c1 || c2) {
                        try { localStorage.setItem('ptv', JSON.stringify(S)); } catch (e) { }
                    }
                    return S;
                }
            }
        } catch (e) { }
        return S;
    }
    const C = () => S.list[S.i] || S.list[0];
    const save = () => {
        try { localStorage.setItem('ptv', JSON.stringify(S)); } catch (e) { }
    };
    const cid = c => {
        if (!c.id) {
            c.id = 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
            save();
        }
        return c.id;
    };
    const subId = sub => {
        if (!sub.id) {
            sub.id = 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
            save();
        }
        return sub.id;
    };
    reloadState();

    function findSubAIBySpeaker(c, speaker) {
        if (!c || !Array.isArray(c.subAIs) || !speaker) return null;
        const sp = cleanRoleBaseName(speaker);
        if (!sp) return null;
        const exact = c.subAIs.find(s => s && cleanRoleBaseName(s.name) === sp);
        if (exact) return exact;
        return c.subAIs.find(s => {
            if (!s) return false;
            const sn = cleanRoleBaseName(s.name);
            return sn && (sn.includes(sp) || sp.includes(sn));
        }) || null;
    }

    function resolveVoiceProfileForLine(c, line) {
        if (!line || line.role === 'ai') {
            return { kind: 'main', profile: c, voiceKey: cid(c), label: c.name || 'AI chính' };
        }
        const sub = findSubAIBySpeaker(c, line.speaker);
        if (sub) {
            return { kind: 'sub', profile: sub, voiceKey: subId(sub), label: sub.name || line.speaker || 'AI phụ' };
        }
        return { kind: 'fallback', profile: c, voiceKey: cid(c), label: line.speaker || c.name || 'AI' };
    }

    function buildSubProfileFromScript(c, speakerName) {
        const name = String(speakerName || '').trim();
        const base = cleanRoleBaseName(name);
        const lines = c ? getScriptLines(c, S.actor) : [];
        const myLines = lines.filter(ln => cleanRoleBaseName(ln.speaker || '') === base);
        const normAllContext = stripAccents((c && (c.script || '')) + ' ' + (c && (c.contextRef || '')) + ' ' + (c && (c.scene || '')));
        const isCtd = /cuu trung dai|vu nhu to|dan thiem|trinh duy san|nguyen vu/.test(normAllContext);

        // Thu thập chỉ dẫn sân khấu (trong ngoặc đơn), các phân cảnh và bạn diễn từ kịch bản
        const cues = [];
        const cueSeen = new Set();
        const sections = [];
        const secSeen = new Set();
        const coSpeakers = [];
        const coSeen = new Set();
        const emoCounts = new Map();

        myLines.forEach(ln => {
            if (ln.section && !secSeen.has(ln.section)) { secSeen.add(ln.section); sections.push(ln.section); }
            (String(ln.text || '').match(/\(([^)]+)\)/g) || []).forEach(rawCue => {
                const cc = rawCue.slice(1, -1).trim();
                const ck = stripAccents(cc);
                if (cc && !cueSeen.has(ck) && cc.length <= 48) { cueSeen.add(ck); cues.push(cc); }
            });
            const p = analyzeLineProsody(ln.text, c, ln);
            if (p && p.emotion && p.emotion !== 'Tự nhiên theo ngữ cảnh') {
                emoCounts.set(p.emotion, (emoCounts.get(p.emotion) || 0) + 1);
            }
        });
        lines.forEach(ln => {
            const sp = (ln.speaker || '').trim();
            const sb = cleanRoleBaseName(sp);
            if (sp && sb && sb !== base && !coSeen.has(sb)) { coSeen.add(sb); coSpeakers.push(sp); }
        });

        let ctdTpl = null;
        if (isCtd || base === 'vu nhu to' || base === 'nguyen vu' || base === 'dan thiem') {
            if (base.includes('vu nhu to')) ctdTpl = SUB_CTD_VU_NHU_TO;
            else if (base.includes('nguyen vu')) ctdTpl = SUB_CTD_NGUYEN_VU;
            else if (base.includes('dan thiem')) ctdTpl = SUB_CTD_DAN_THIEM;
        }
        if (ctdTpl) {
            const cueNote = cues.length ? ` Chỉ dẫn sân khấu trích từ kịch bản: ${cues.join('; ')}.` : '';
            return {
                matchedContent: true,
                tplId: ctdTpl.id,
                name: ctdTpl.name,
                bio: ctdTpl.bio,
                voice: ctdTpl.voice + cueNote,
                scene: ctdTpl.scene,
                temo: ctdTpl.temo,
                sex: ctdTpl.sex,
                pitch: ctdTpl.pitch,
                rate: ctdTpl.rate
            };
        }

        if (!myLines.length) {
            return { matchedContent: false, name, bio: '', voice: '', scene: '', temo: '', sex: 'm', pitch: 1, rate: 1 };
        }

        const topEmos = Array.from(emoCounts.entries()).sort((a, b) => b[1] - a[1]).map(x => x[0]);
        const sampleText = myLines.slice(0, 2).map(l => `"${l.text.replace(/\([^)]*\)/g, '').trim().slice(0, 90)}"`).filter(Boolean).join('; ');
        const secText = sections.length ? sections.join(' | ') : 'Trong kịch bản hiện tại';
        const coText = coSpeakers.length ? ` Đối thoại cùng: ${coSpeakers.join(', ')}.` : '';
        const cueText = cues.length ? ` Hành động / sắc thái trong ngoặc: ${cues.join('; ')}.` : '';
        const emoJoin = topEmos.join(' ');
        const normEmoJoin = stripAccents(emoJoin);
        let pickedTemo = '';
        if (/hot hoang|cang thang|khan thiet|cam phan/.test(normEmoJoin)) pickedTemo = 'Căng thẳng, gay gắt, kịch tính';
        else if (/tram|that vong|nghen|kinh trong/.test(normEmoJoin)) pickedTemo = 'Trầm lắng, kìm nén, giàu nội tâm';
        else if (/cuong quyet|dut khoat|nghiem/.test(normEmoJoin)) pickedTemo = 'Nghiêm khắc, lạnh lùng, dứt khoát';
        else if (/vui|hai|di dom/.test(normEmoJoin)) pickedTemo = 'Vui vẻ, dí dỏm, tự nhiên';

        return {
            matchedContent: true,
            name,
            bio: `Nhân vật "${name}" trong kịch bản (xuất hiện ${myLines.length} lời thoại).${coText}${cueText}${topEmos.length ? ` Nét cảm xúc nổi bật: ${topEmos.slice(0, 3).join(', ')}.` : ''}`,
            voice: `Thể hiện đúng ngữ điệu tự nhiên của ${name} dựa theo lời thoại mẫu: ${sampleText}.${cueText}`,
            scene: `Phân cảnh xuất hiện: ${secText}. Giữ đúng mạch cảm xúc và nhịp đối đáp liền mạch với các nhân vật trong cảnh.`,
            temo: pickedTemo,
            sex: 'm',
            pitch: 1,
            rate: 1
        };
    }

    function extractMissingSubAIsFromScript(c, opts = {}) {
        const result = { added: 0, enriched: 0, names: [] };
        if (!c) return result;
        if (!Array.isArray(c.subAIs)) c.subAIs = [];
        const enrichExisting = opts.enrichExisting !== false;
        const forceEnrich = opts.forceEnrich === true;
        const lines = getScriptLines(c, S.actor);
        const aiBase = cleanRoleBaseName(c.name || '');

        const applyProfileToSub = (sub, prof, isForce) => {
            if (!prof || !prof.matchedContent) return false;
            let did = false;
            const wasBioEmpty = !(sub.bio && sub.bio.trim());
            const missingAny = wasBioEmpty || !(sub.voice && sub.voice.trim()) || !(sub.scene && sub.scene.trim()) || !(sub.temo && sub.temo.trim());
            if (!isForce && !missingAny) return false;

            if (isForce || !(sub.bio && sub.bio.trim())) { if (prof.bio && sub.bio !== prof.bio) { sub.bio = prof.bio; did = true; } }
            if (isForce || !(sub.voice && sub.voice.trim())) { if (prof.voice && sub.voice !== prof.voice) { sub.voice = prof.voice; did = true; } }
            if (isForce || !(sub.scene && sub.scene.trim())) { if (prof.scene && sub.scene !== prof.scene) { sub.scene = prof.scene; did = true; } }
            if (isForce || !(sub.temo && sub.temo.trim())) { if (prof.temo && sub.temo !== prof.temo) { sub.temo = prof.temo; did = true; } }

            // KHÔNG BAO GIỜ ghi đè id, vmeta, vmode, elVoiceId hay file giọng đã tải (sex === 'c')!
            if (sub.sex !== 'c' && wasBioEmpty && Number(sub.pitch) === 1 && Number(sub.rate) === 1) {
                if (prof.sex && sub.sex !== prof.sex) { sub.sex = prof.sex; did = true; }
                if (prof.pitch && sub.pitch !== prof.pitch) { sub.pitch = prof.pitch; did = true; }
                if (prof.rate && sub.rate !== prof.rate) { sub.rate = prof.rate; did = true; }
            }
            return did;
        };

        const seenSpeakers = new Set();
        for (const ln of lines) {
            const sp = (ln.speaker || '').trim();
            if (!sp || ln.role === 'ai') continue;
            const base = cleanRoleBaseName(sp);
            if (!base || (aiBase && base === aiBase) || seenSpeakers.has(base)) continue;
            seenSpeakers.add(base);

            const prof = buildSubProfileFromScript(c, sp);
            const existing = findSubAIBySpeaker(c, sp);
            if (!existing) {
                const sub = createEmptySubAI(prof.name || sp);
                if (prof.tplId && !c.subAIs.some(x => x && x.id === prof.tplId)) sub.id = prof.tplId;
                sub.bio = prof.bio || '';
                sub.voice = prof.voice || '';
                sub.scene = prof.scene || '';
                sub.temo = prof.temo || '';
                if (prof.sex) sub.sex = prof.sex;
                if (prof.pitch) sub.pitch = prof.pitch;
                if (prof.rate) sub.rate = prof.rate;
                c.subAIs.push(sub);
                result.added++;
                result.names.push(sub.name);
            } else if (enrichExisting && applyProfileToSub(existing, prof, forceEnrich)) {
                result.enriched++;
                result.names.push(existing.name || sp);
            }
        }

        // Nếu trong c.subAIs có vai đã tạo trước đó chưa quét được qua vòng lặp (ví dụ lệch chữ nhỏ), vẫn kiểm tra bổ sung
        if (enrichExisting) {
            for (const sub of c.subAIs) {
                if (!sub) continue;
                const sb = cleanRoleBaseName(sub.name || '');
                if (!sb || seenSpeakers.has(sb) || (aiBase && sb === aiBase)) continue;
                const prof = buildSubProfileFromScript(c, sub.name);
                if (applyProfileToSub(sub, prof, forceEnrich)) {
                    result.enriched++;
                    result.names.push(sub.name);
                }
            }
        }

        if (result.added > 0 || result.enriched > 0) save();
        return result;
    }

    function el(tag, text, parent) {
        const e = document.createElement(tag);
        if (text !== undefined && text !== null) e.textContent = text;
        if (parent) parent.append(e);
        return e;
    }

    function stripAccents(str) {
        return String(str || '')
            .replace(/đ/g, 'd').replace(/Đ/g, 'D')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

    function tokenize(str) {
        return stripAccents(str)
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(w => w.length > 1);
    }

    function textOverlapScore(a, b) {
        const ta = tokenize(a), tb = tokenize(b);
        if (!ta.length || !tb.length) return 0;
        const setB = new Set(tb);
        let hit = 0;
        for (const w of ta) if (setB.has(w)) hit++;
        return hit / Math.max(ta.length, Math.min(tb.length, ta.length + 3));
    }

    // ===========================
    // INDEXEDDB MEDIA STORAGE
    // ===========================
    const memFiles = new Map();
    let vdbP = null;

    function vdb() {
        if (!vdbP) {
            vdbP = new Promise((res, rej) => {
                const r = indexedDB.open(VDB, 1);
                r.onupgradeneeded = () => r.result.createObjectStore(VSTORE);
                r.onsuccess = () => res(r.result);
                r.onerror = () => rej(r.error);
            });
        }
        return vdbP;
    }

    async function saveVoiceFile(id, file) {
        const rec = { blob: file, name: file.name, type: file.type };
        memFiles.set(id, rec);
        try {
            const db = await vdb();
            await new Promise((res, rej) => {
                const tx = db.transaction(VSTORE, 'readwrite');
                tx.objectStore(VSTORE).put(rec, id);
                tx.oncomplete = () => res();
                tx.onerror = () => rej(tx.error);
            });
        } catch (e) { }
    }

    async function getVoiceFile(id) {
        if (memFiles.has(id)) return memFiles.get(id);
        try {
            const db = await vdb();
            const rec = await new Promise((res, rej) => {
                const tx = db.transaction(VSTORE, 'readonly');
                const r = tx.objectStore(VSTORE).get(id);
                r.onsuccess = () => res(r.result || null);
                r.onerror = () => rej(r.error);
            });
            if (rec) memFiles.set(id, rec);
            return rec;
        } catch (e) {
            return null;
        }
    }

    async function delVoiceFile(id) {
        memFiles.delete(id);
        try {
            const db = await vdb();
            await new Promise((res, rej) => {
                const tx = db.transaction(VSTORE, 'readwrite');
                tx.objectStore(VSTORE).delete(id);
                tx.oncomplete = () => res();
                tx.onerror = () => rej(tx.error);
            });
        } catch (e) { }
    }

    // ===========================
    // SCRIPT SEQUENCE PARSER & TRACKER
    // ===========================
    function cleanRoleBaseName(name) {
        return stripAccents(String(name || '').replace(/\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, '')).trim();
    }

    function inferSpeakerRole(speaker, c, actorName) {
        if (!speaker) return 'unspecified';
        const sp = cleanRoleBaseName(speaker);
        const aiName = cleanRoleBaseName(c.name || '');
        const actName = cleanRoleBaseName(actorName || '');

        if (aiName && (sp === aiName || aiName.includes(sp) || sp.includes(aiName))) return 'ai';
        if (actName && (sp === actName || actName.includes(sp) || sp.includes(actName))) return 'actor';

        const aiWords = aiName.split(/\s+/).filter(w => w.length >= 2);
        const actWords = actName.split(/\s+/).filter(w => w.length >= 2);
        if (aiWords.length && aiWords.includes(sp) && !actWords.includes(sp)) return 'ai';
        if (/^(ai|nhan vat|bot|doi dien)$/.test(sp)) return 'ai';

        if (actWords.length && actWords.includes(sp) && !aiWords.includes(sp)) return 'actor';
        if (/^(ban|dien vien|nguoi choi|user|toi|actor)$/.test(sp)) return 'actor';

        // Gợi ý xưng hô trong hồ sơ giọng điệu ("Xưng mẹ, gọi con")
        const voiceNorm = stripAccents((c.voice || '') + ' ' + (c.bio || ''));
        const selfMatch = voiceNorm.match(/xung\s+([a-z]+)/);
        const callMatch = voiceNorm.match(/goi\s+([a-z]+)/);
        if (selfMatch && selfMatch[1] && selfMatch[1] !== 'toi' && (sp === selfMatch[1] || sp.startsWith(selfMatch[1] + ' '))) return 'ai';
        if (callMatch && callMatch[1] && (sp === callMatch[1] || sp.startsWith(callMatch[1] + ' '))) return 'actor';

        return 'other';
    }

    function extractSectionHeading(rawLine) {
        const clean = String(rawLine || '').trim();
        if (!clean) return null;
        if (/^\[(.+)\]$/.test(clean)) return clean.slice(1, -1).trim();
        if (/^(LỚP\s+[IVXLC0-9]+|HỒI\s+THỨ\s+.+)$/i.test(clean)) return clean;
        return null;
    }

    function parseRawLine(rawLine, index, source, c, actorName, section) {
        const clean = String(rawLine || '').trim();
        if (!clean) return null;
        // Bỏ qua dòng ghi chú # hoặc dòng kẻ ngăn cách ---
        if (/^[-=_*]{3,}$/.test(clean) || /^#\s*/.test(clean)) return null;
        if (extractSectionHeading(clean)) return null;

        let speaker = '';
        let text = clean;
        // Khớp dạng "Tên nhân vật: Lời thoại" (tránh khớp mốc thời gian 00:12)
        const m = clean.match(/^([^:：\n]{1,42})\s*[:：]\s*(.+)$/);
        if (m && !/^\d{1,2}$/.test(m[1].trim())) {
            speaker = m[1].trim();
            text = m[2].trim();
        } else {
            // Hỗ trợ định dạng SGK: "TÊN NHÂN VẬT (chỉ dẫn) – Lời thoại"
            const mDash = clean.match(/^([A-ZÀ-ỸĐ][A-Za-zÀ-ỹĐđ\s]{1,30})(?:\s*(\([^)]*\)))?\s*[–—]\s*(.+)$/);
            if (mDash) {
                speaker = mDash[1].trim();
                text = (mDash[2] ? mDash[2].trim() + ' ' : '') + mDash[3].trim();
            }
        }
        const role = inferSpeakerRole(speaker, c, actorName);
        return { index, speaker, text, raw: clean, role, source, section: section || '' };
    }

    function getScriptLines(c = C(), actorName = S.actor) {
        const out = [];
        const pushBlock = (rawText, source) => {
            if (!rawText || !rawText.trim()) return;
            const rows = rawText.replace(/\r\n?/g, '\n').split('\n');
            let currentSection = '';
            for (const r of rows) {
                const sec = extractSectionHeading(r);
                if (sec) {
                    currentSection = sec;
                    continue;
                }
                const parsed = parseRawLine(r, out.length, source, c, actorName, currentSection);
                if (parsed) out.push(parsed);
            }
        };
        if (c.script && c.script.trim()) {
            pushBlock(c.script, 'Kịch bản soạn');
        }
        const files = Array.isArray(c.tfiles) ? c.tfiles : [];
        for (const f of files) {
            if (f && f.text) pushBlock(f.text, f.name || 'File thoại');
        }
        return out;
    }

    function hasScript(c = C()) {
        return getScriptLines(c).length > 0;
    }

    function isLikelyAILine(line) {
        return line && (line.role === 'ai' || line.role === 'unspecified' || line.role === 'other');
    }

    /**
     * Tìm dòng thoại tiếp theo của AI dựa trên vị trí hiện tại (scriptPos) và câu diễn viên vừa nói,
     * đảm bảo bám sát đúng trình tự kịch bản (kể cả cảnh có 3 nhân vật như Lớp II), không nhảy cóc / không bỏ qua lượt bạn diễn.
     */
    function planNextScriptTurn(c, userText) {
        const lines = getScriptLines(c, S.actor);
        if (!lines.length) {
            return { hasScript: false, lines, actorMatchedIdx: -1, expectedAiIdx: -1, expectedAiLine: null, finished: false };
        }
        let pos = Number.isInteger(c.scriptPos) ? c.scriptPos : 0;
        if (pos < 0) pos = 0;
        if (pos >= lines.length) {
            return { hasScript: true, lines, actorMatchedIdx: -1, expectedAiIdx: -1, expectedAiLine: null, finished: true };
        }

        const hasLabeledAi = lines.some(ln => ln.role === 'ai');
        let actorMatchedIdx = -1;
        let searchFrom = pos;

        // 1. Ở chế độ người diễn: MỌI vai không phải AI chính (actor & vai phụ other) đều do người thật nói
        if (userText && userText.trim()) {
            const winEnd = Math.min(lines.length, pos + 5);
            let bestIdx = -1, bestScore = 0;
            for (let i = pos; i < winEnd; i++) {
                const ln = lines[i];
                if (ln.role === 'actor' || ln.role === 'other') {
                    const sc = textOverlapScore(userText, ln.text);
                    if (sc > bestScore) { bestScore = sc; bestIdx = i; }
                } else if (ln.role === 'unspecified') {
                    const sc = textOverlapScore(userText, ln.text);
                    if (sc >= 0.45 && sc > bestScore) { bestScore = sc; bestIdx = i; }
                }
            }
            if (bestIdx >= 0 && bestScore >= 0.25) {
                actorMatchedIdx = bestIdx;
                searchFrom = bestIdx + 1;
            } else if (lines[pos].role === 'actor' || lines[pos].role === 'other') {
                actorMatchedIdx = pos;
                searchFrom = pos + 1;
            }

            // Nếu ngay sau lượt người vừa nói vẫn còn một lượt người khác (vai phụ / bạn diễn) trước khi đến AI chính -> chờ người thật nói tiếp, không chen ngang!
            if (hasLabeledAi && searchFrom < lines.length && lines[searchFrom].role !== 'ai') {
                return {
                    hasScript: true,
                    lines,
                    actorMatchedIdx,
                    expectedAiIdx: -1,
                    expectedAiLine: null,
                    waitingForNextHuman: true,
                    nextHumanIdx: searchFrom,
                    nextHumanLine: lines[searchFrom],
                    finished: false
                };
            }
        }

        // 2. Tìm dòng tiếp theo của AI chính (nếu kịch bản không gán tên vai mới fallback về unspecified)
        let expectedAiIdx = -1;
        if (hasLabeledAi) {
            for (let i = searchFrom; i < lines.length; i++) {
                if (lines[i].role === 'ai') {
                    expectedAiIdx = i;
                    break;
                }
            }
        } else {
            for (let i = searchFrom; i < lines.length; i++) {
                if (lines[i].role === 'unspecified' || isLikelyAILine(lines[i])) {
                    expectedAiIdx = i;
                    break;
                }
            }
        }

        const expectedAiLine = expectedAiIdx >= 0 ? lines[expectedAiIdx] : null;
        return {
            hasScript: true,
            lines,
            actorMatchedIdx,
            expectedAiIdx,
            expectedAiLine,
            waitingForNextHuman: false,
            isSupportingCue: !!(expectedAiLine && expectedAiLine.role === 'other'),
            finished: expectedAiIdx < 0
        };
    }

    function findNextMainAiLine(c = C(), fromPos) {
        const lines = c ? getScriptLines(c, S.actor) : [];
        const aiIndices = [];
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].role === 'ai') aiIndices.push(i);
        }
        const totalAi = aiIndices.length;
        const pos = Math.max(0, Number.isInteger(fromPos) ? fromPos : (c && Number.isInteger(c.scriptPos) ? c.scriptPos : 0));
        let nextPosInAi = -1;
        for (let k = 0; k < totalAi; k++) {
            if (aiIndices[k] >= pos) {
                nextPosInAi = k;
                break;
            }
        }
        const nextIdx = nextPosInAi >= 0 ? aiIndices[nextPosInAi] : -1;
        const afterIdx = (nextPosInAi >= 0 && nextPosInAi + 1 < totalAi) ? aiIndices[nextPosInAi + 1] : -1;
        return {
            lines,
            totalAi,
            aiIndices,
            nextIdx,
            nextLine: nextIdx >= 0 ? lines[nextIdx] : null,
            ordinal: nextPosInAi >= 0 ? nextPosInAi + 1 : totalAi,
            afterIdx,
            afterLine: afterIdx >= 0 ? lines[afterIdx] : null,
            done: nextIdx < 0
        };
    }

    function normalizeForMatch(str) {
        return stripAccents(String(str || '').replace(/\([^)]*\)/g, ' '))
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function scriptLineSimilarity(a, b) {
        const na = normalizeForMatch(a);
        const nb = normalizeForMatch(b);
        if (!na || !nb) return 0;
        if (na === nb) return 1.0;

        const ta = na.split(' ').filter(Boolean);
        const tb = nb.split(' ').filter(Boolean);
        if (!ta.length || !tb.length) return 0;

        const setA = new Set(ta);
        const setB = new Set(tb);
        let hit = 0;
        setA.forEach(w => { if (setB.has(w)) hit++; });
        const unionSize = setA.size + setB.size - hit;
        const userRecall = hit / setA.size;
        const jaccard = unionSize ? hit / unionSize : 0;

        let bigramScore = 0;
        if (ta.length >= 2 && tb.length >= 2) {
            const bgB = new Set();
            for (let i = 0; i < tb.length - 1; i++) bgB.add(tb[i] + ' ' + tb[i + 1]);
            let bgHit = 0;
            for (let i = 0; i < ta.length - 1; i++) {
                if (bgB.has(ta[i] + ' ' + ta[i + 1])) bgHit++;
            }
            bigramScore = bgHit / (ta.length - 1);
        }

        const subBoost = (na.length >= 6 && (nb.includes(na) || na.includes(nb))) ? 0.18 : 0;
        const combined = userRecall * 0.45 + jaccard * 0.30 + bigramScore * 0.25 + subBoost;
        return Math.min(1.0, Math.round(combined * 1000) / 1000);
    }

    const PROMPT_EMOTION_CLUSTERS = [
        { key: 'hot_hoang', terms: ['hot hoang', 'so hai', 'hoang hot', 'hoang so', 'tho hon hen', 'nguy den noi', 'kinh so'] },
        { key: 'cap_bach', terms: ['cap bach', 'khan cap', 'gap gap', 'voi vang', 'mau len', 'khong kip', 'thuc giuc'] },
        { key: 'non_nong', terms: ['non nong', 'khan thiet', 'sot ruot', 'niu tay', 'nao nuc', 'thiet tha ep', 'bat tron'] },
        { key: 'tran_tinh', terms: ['co tran tinh', 'tran tinh', 'qua quyet', 'binh tinh', 'kien dinh', 'khong vo li', 'nhin thang'] },
        { key: 'lo_au_tinh_tao', terms: ['lo au', 'tinh tao', 'ha giong', 'ngoai nhin', 'bao tin loan', 'canh giac', 'tram trong', 'lo lang tinh tao'] },
        { key: 'xot_xa', terms: ['xot xa', 'bat binh', 'thuong xot', 'oan uong', 'oan uc', 'bat cong', 'thu pham'] },
        { key: 'van_lon', terms: ['van lon', 'tha thiet', 'van xin', 'cau xin', 'nan ni', 'chap tay', 'tam lanh', 'khuyen tron'] },
        { key: 'dau_don', terms: ['dau don', 'gan tuyet vong', 'tuyet vong', 'dai su hong', 'lac dau', 'nam chat tay', 'xot dau'] },
        { key: 'that_vong', terms: ['that vong', 'bat luc', 'nghen ngao', 'buong tay', 'guc dau', 'tho dai', 'buon ba', 'chua chat'] },
        { key: 'de_dat', terms: ['de dat', 'cui minh', 'le phep', 'ngai ngung', 'kinh can', 'lo lang voi nguyen vu', 'cu lon', 'hoi them tin'] },
        { key: 'kinh_hai', terms: ['kinh hai', 'roi loan', 'ru len', 'hoang loan', 'liu luoi', 'tieng dong', 'ho tien lai'] },
        { key: 'gian_vi_thuong', terms: ['gian vi thuong', 'trach moc', 'trach', 'gian doi', 'ong gan qua', 'mang yeu', 'cau gian', 'tuc gian'] },
        { key: 'cang_thang_tot_do', terms: ['cang thang tot do', 'tot do', 'tieng reo', 'moi luc mot gan', 'nguy kich', 'cuc do', 'cang thang', 'gay gat'] },
        { key: 'lo_lang_chung', terms: ['lo lang', 'bat an', 'bon chon', 'au lo', 'so', 'lo cho', 'lo so'] },
        { key: 'cuong_quyet', terms: ['cuong quyet', 'khi phach', 'dut khoat', 'quyet liet', 'xang'] },
        { key: 'kinh_trong', terms: ['kinh trong', 'cam kich', 'da ta', 'tram tinh'] },
        { key: 'lat_dat', terms: ['lat dat', 'xoc xech', 'chay vao', 'kia thay ca', 'hoi ha'] },
        { key: 'do_hoi', terms: ['do hoi', 'bon chon', 'biet viec gi', 'hoi tham', 'hoi vu nhu to'] },
        { key: 'be_tren', terms: ['be tren', 'uy nghiem', 'hat ham', 'chat van', 'the nao', 'hoi dan thiem'] },
        { key: 'lo_hoang_thuong', terms: ['thien tu dau', 'tim hoang thuong', 'lo cho hoang thuong', 'uong ruou', 'bat an', 'tim vua', 'an nguy hoang thuong'] },
        { key: 'cam_phan_an_han', terms: ['cam phan', 'an han', 'hoi han', 'tram uat', 'tieu nhan', 'duy san', 'trinh duy san', 'cam gian', 'cay dang', 'nghia vua toi'] }
    ];

    function resolvePromptForMainAI(c = C(), userInput = '', opts = {}) {
        const raw = String(userInput || '').trim();
        const lines = c ? getScriptLines(c, S.actor) : [];
        const aiEntries = [];
        lines.forEach((ln, idx) => {
            if (ln.role === 'ai') {
                aiEntries.push({ idx, ln, prosody: analyzeLineProsody(ln.text, c, ln) });
            }
        });
        if (!raw || !aiEntries.length) {
            return { kind: 'free_ai', reason: 'Chưa có lời thoại kịch bản của AI chính.', aiIdx: -1, aiLine: null, prosody: null };
        }

        const normIn = normalizeForMatch(raw);
        const recent = new Set(Array.isArray(opts.recentAiIndices) ? opts.recentAiIndices.slice(-3) : []);
        const isDirective = /\b(hay|the hien|dien|dong|bieu lo|to ve|lo ro|cho toi nghe|noi voi|noi bang|giong|cam xuc|thai do|tam trang|sac thai|thu|dong vai|phat bieu|khuyen|van xin|cau xin|trach|de dat|ha giong|buon|gian|so hai|hot hoang|tuyet vong|that vong|van lon|cang thang|lo lang|lo au)\b/.test(normIn);

        // Phát hiện nhân vật đích được nhắc đến trong lệnh (VD: Nguyễn Vũ / Cụ lớn, Vũ Như Tô / Ông Cả)
        const mentionsNguyenVu = /\b(nguyen vu|cu lon)\b/.test(normIn);
        const mentionsVuNhuTo = /\b(vu nhu to|ong ca|thay ca)\b/.test(normIn);
        const mentionsDanThiem = /\b(dan thiem|ba dan thiem)\b/.test(normIn);
        let targetSpeaker = '';
        if (mentionsNguyenVu) targetSpeaker = 'Nguyễn Vũ';
        else if (mentionsDanThiem) targetSpeaker = 'Đan Thiềm';
        else if (mentionsVuNhuTo) targetSpeaker = 'Vũ Như Tô';

        // 1. Chấm điểm độ tương đồng với lời thoại của các vai khác trong kịch bản (để đáp đúng câu tiếp theo!)
        let bestOtherIdx = -1;
        let bestOtherScore = 0;
        let bestOtherNextAi = null;
        for (let i = 0; i < lines.length; i++) {
            const ln = lines[i];
            if (ln.role === 'ai') continue;
            const sim = scriptLineSimilarity(raw, ln.text);
            if (sim > bestOtherScore) {
                const nextAi = aiEntries.find(e => e.idx > i) || null;
                if (nextAi) {
                    bestOtherScore = sim;
                    bestOtherIdx = i;
                    bestOtherNextAi = nextAi;
                }
            }
        }

        // 2. Chấm điểm khớp lệnh cảm xúc / thái độ / hành động trên từng lời thoại AI chính
        const activeClusters = PROMPT_EMOTION_CLUSTERS.filter(cl =>
            cl.terms.some(t => normIn.includes(t))
        );
        const activeTermCount = activeClusters.reduce((acc, cl) => acc + cl.terms.filter(t => normIn.includes(t)).length, 0);

        let bestEmo = null;
        let bestEmoScore = 0;
        for (const entry of aiEntries) {
            const emoBlob = normalizeForMatch(
                (entry.prosody.emotion || '') + ' ' +
                (entry.prosody.action || '') + ' ' +
                (entry.ln.text || '')
            );
            const pureEmoBlob = normalizeForMatch((entry.prosody.emotion || '') + ' ' + (entry.prosody.action || ''));
            let score = 0;

            for (const cl of activeClusters) {
                const userHitTerms = cl.terms.filter(t => normIn.includes(t));
                const lineHitsPure = cl.terms.filter(t => pureEmoBlob.includes(t)).length;
                const lineHitsAll = cl.terms.filter(t => emoBlob.includes(t)).length;
                if (lineHitsPure > 0) {
                    score += 2.2 + Math.min(2.0, userHitTerms.length * 0.7) + lineHitsPure * 0.6;
                } else if (lineHitsAll > 0 && cl.key === 'lo_lang_chung') {
                    score += (entry.prosody.anxiety || 0) * 1.4;
                } else if (lineHitsAll > 0) {
                    score += 1.0;
                }
            }

            // Khớp trực tiếp từng từ trong nhãn cảm xúc/hành động của dòng thoại
            const emoTokens = pureEmoBlob.split(' ').filter(w => w.length >= 2);
            const inTokens = new Set(normIn.split(' ').filter(w => w.length >= 2));
            let directHits = 0;
            emoTokens.forEach(w => { if (inTokens.has(w)) directHits++; });
            if (directHits >= 2) score += directHits * 0.65;

            // Cộng điểm nếu đúng nhân vật đối thoại mục tiêu được nhắc tới trong prompt
            if (mentionsNguyenVu) {
                const prevLn = entry.idx > 0 ? lines[entry.idx - 1] : null;
                const talksToNv = (prevLn && normalizeForMatch(prevLn.speaker || '').includes('nguyen vu')) || /cu lon/.test(normalizeForMatch(entry.ln.text)) || /nguyen vu/.test(pureEmoBlob);
                if (talksToNv) score += 2.5;
            }
            if (mentionsVuNhuTo) {
                const prevLn = entry.idx > 0 ? lines[entry.idx - 1] : null;
                const talksToVnt = (prevLn && normalizeForMatch(prevLn.speaker || '').includes('vu nhu to')) || /ong ca|vu nhu to|thay ca|ong tron di|ong dinh chet/.test(emoBlob);
                if (talksToVnt) score += 1.2;
            }
            if (mentionsDanThiem) {
                const prevLn = entry.idx > 0 ? lines[entry.idx - 1] : null;
                const talksToDt = (prevLn && normalizeForMatch(prevLn.speaker || '').includes('dan thiem')) || /dan thiem/.test(pureEmoBlob);
                if (talksToDt) score += 2.2;
            }

            // Giảm nhẹ điểm nếu câu vừa mới dùng gần đây để lặp prompt vẫn đổi câu tự nhiên
            if (score > 0 && recent.has(entry.idx)) score -= 0.9;

            if (score > bestEmoScore) {
                bestEmoScore = score;
                bestEmo = entry;
            }
        }

        // Ưu tiên 1: Lệnh cảm xúc/thái độ rõ ràng
        if (isDirective && bestEmo && bestEmoScore >= 2.0 && (activeTermCount > 0 || bestEmoScore >= 3.0)) {
            const targetNote = targetSpeaker ? ` với ${targetSpeaker}` : '';
            return {
                kind: 'emotion_prompt',
                aiIdx: bestEmo.idx,
                aiLine: bestEmo.ln,
                prosody: bestEmo.prosody,
                matchedEmotion: bestEmo.prosody.emotion,
                targetSpeaker,
                score: Math.round(bestEmoScore * 100) / 100,
                reason: `Theo lệnh cảm xúc: ${bestEmo.prosody.emotion}${targetNote}`
            };
        }

        // Ưu tiên 2: Người dùng nhập câu giống một lời thoại khác trong kịch bản -> đáp câu AI chính ngay sau đó
        if (bestOtherNextAi && bestOtherScore >= 0.36) {
            const otherSpeaker = lines[bestOtherIdx].speaker || 'Vai khác';
            const pct = Math.round(bestOtherScore * 100);
            return {
                kind: 'script_reply',
                matchedOtherIdx: bestOtherIdx,
                matchedOtherLine: lines[bestOtherIdx],
                similarity: bestOtherScore,
                aiIdx: bestOtherNextAi.idx,
                aiLine: bestOtherNextAi.ln,
                prosody: bestOtherNextAi.prosody,
                reason: `Khớp thoại ${otherSpeaker} (${pct}%) → Đáp câu kế tiếp theo kịch bản`
            };
        }

        // Ưu tiên 3: Khớp cảm xúc/thái độ ngầm định (VD: "van lơn", "hạ giọng lo âu")
        if (bestEmo && bestEmoScore >= 1.5 && activeTermCount > 0) {
            const targetNote = targetSpeaker ? ` với ${targetSpeaker}` : '';
            return {
                kind: 'emotion_prompt',
                aiIdx: bestEmo.idx,
                aiLine: bestEmo.ln,
                prosody: bestEmo.prosody,
                matchedEmotion: bestEmo.prosody.emotion,
                targetSpeaker,
                score: Math.round(bestEmoScore * 100) / 100,
                reason: `Theo sắc thái: ${bestEmo.prosody.emotion}${targetNote}`
            };
        }

        // Ưu tiên 4: Khóa dùng lời thoại kịch bản -> chọn câu AI chính gần nội dung nhất hoặc chưa đọc gần đây
        if (opts.lockScript !== false) {
            let bestTopic = null;
            let bestTopicScore = -1;
            for (const entry of aiEntries) {
                let s = scriptLineSimilarity(raw, entry.ln.text);
                if (recent.has(entry.idx)) s -= 0.25;
                if (s > bestTopicScore) {
                    bestTopicScore = s;
                    bestTopic = entry;
                }
            }
            if (!bestTopic || bestTopicScore < 0.08) {
                bestTopic = aiEntries.find(e => !recent.has(e.idx)) || aiEntries[0];
            }
            return {
                kind: 'script_context',
                aiIdx: bestTopic.idx,
                aiLine: bestTopic.ln,
                prosody: bestTopic.prosody,
                reason: 'Phản hồi bằng lời thoại kịch bản phù hợp nhất'
            };
        }

        return {
            kind: 'free_ai',
            aiIdx: -1,
            aiLine: null,
            prosody: null,
            reason: 'Ứng biến theo hồ sơ nhân vật AI chính'
        };
    }

    function buildScriptSequencePrompt(c, plan) {
        if (!plan || !plan.hasScript) return '';
        if (plan.finished) {
            if (c.scopeLock) {
                return `KỊCH BẢN MẪU (KHOÁ PHẠM VI): Đã diễn xong toàn bộ ${plan.lines.length} câu trong phạm vi kịch bản chính (ví dụ Lớp I và Lớp II).
- TUYỆT ĐỐI KHÔNG diễn tiếp sang các lớp tham khảo phía sau (Lớp III–IX).
- Nếu bạn diễn vẫn nói thêm, chỉ đáp ngắn 1 câu giữ đúng không khí khẩn trương ở cuối cảnh hiện tại hoặc nhắc nhẹ đã hết phần diễn.`;
            }
            return 'KỊCH BẢN MẪU: Đã diễn hết toàn bộ ' + plan.lines.length + ' câu trong kịch bản. Hãy tiếp tục đối đáp tự nhiên theo đúng tính cách nhân vật.';
        }
        const lines = plan.lines;
        const idx = plan.expectedAiIdx;
        const prev = lines.slice(Math.max(0, idx - 3), idx)
            .map(l => `  #${l.index + 1} ${l.speaker ? l.speaker + ': ' : ''}${l.text}`);
        const cur = lines[idx];
        const next = lines.slice(idx + 1, Math.min(lines.length, idx + 4))
            .map(l => `  #${l.index + 1} ${l.speaker ? l.speaker + ': ' : ''}${l.text}`);
        const prosody = analyzeLineProsody(cur.text, c, cur);
        const speakerNow = cur.speaker || c.name;
        const cueNote = plan.isSupportingCue
            ? `\n- LƯU Ý NHÂN VẬT PHỤ TRONG CẢNH: Dòng #${idx + 1} là lời mồi của nhân vật "${speakerNow}" (không phải bạn diễn). Hãy đọc đúng lời thoại và sắc thái của ${speakerNow} để giữ liền mạch cảnh diễn.`
            : '';

        const strict = c.strictScript !== false;
        const rule = strict
            ? `QUY TẮC BÁM SÁT KỊCH BẢN (BẮT BUỘC):
- Bây giờ CHÍNH XÁC là lượt đọc Dòng #${idx + 1} / ${lines.length} (${cur.section ? cur.section + ' — ' : ''}vai ${speakerNow}).
- Hãy trả lời ĐÚNG nội dung và trình tự của Dòng #${idx + 1} bên dưới (giữ các chỉ dẫn cảm xúc ngắn trong ngoặc đơn để hệ thống điều chỉnh âm điệu giọng nói cho chuẩn).
- TUYỆT ĐỐI KHÔNG nhảy cóc sang các dòng sau, KHÔNG lặp lại các dòng đã diễn, KHÔNG đọc thay lời của bạn diễn.${cueNote}`
            : `HƯỚNG DẪN THEO KỊCH BẢN (LINH HOẠT):
- Đang ở Dòng #${idx + 1} / ${lines.length} (${cur.section ? cur.section + ' — ' : ''}vai ${speakerNow}). Hãy bám sát ý chính và đúng trình tự Dòng #${idx + 1}, có thể thêm chỉ dẫn cảm xúc ngắn trong ngoặc đơn để điều chỉnh âm điệu phù hợp nhưng KHÔNG nhảy cóc hay đảo thứ tự.${cueNote}`;

        return [
            rule,
            `Gợi ý sắc thái & âm điệu cho Dòng #${idx + 1}: ${prosody.emotion}${prosody.action ? ` — hành động: (${prosody.action})` : ''} (${prosody.summary}).`,
            'GIỮ NGUYÊN 100% TỪNG CHỮ LỜI THOẠI GỐC — KHÔNG THÊM, KHÔNG BỚT, KHÔNG SỬA BẤT KỲ CHỮ NÀO.',
            prev.length ? 'Các dòng vừa diễn xong (KHÔNG lặp lại):\n' + prev.join('\n') : '',
            `>>> DÒNG THOẠI CẦN ĐỌC NGAY BÂY GIỜ (#${idx + 1}): ${cur.speaker ? cur.speaker + ': ' : ''}${cur.text}`,
            next.length ? 'Các dòng sắp tới (CHỈ ĐỂ NẮM MẠCH, KHÔNG ĐỌC TRƯỚC):\n' + next.join('\n') : ''
        ].filter(Boolean).join('\n');
    }

    function buildTrainingContext(c, actorText) {
        const parts = [];
        if (c.contextRef && c.contextRef.trim()) {
            const lockHeader = c.scopeLock !== false
                ? '=== TƯ LIỆU HỌC BỐI CẢNH, NGỮ CẢNH & CẢM XÚC (CHỈ DÙNG ĐỂ HIỂU TÂM LÝ & CHỌN ÂM ĐIỆU — TUYỆT ĐỐI KHÔNG DIỄN / KHÔNG ĐỌC THOẠI PHẦN NÀY) ==='
                : '=== TƯ LIỆU BỐI CẢNH & NGỮ CẢNH THAM KHẢO ===';
            parts.push(lockHeader + '\n' + c.contextRef.trim().slice(0, 6000));
        }
        if (c.tvmeta && c.tvmeta.name) {
            parts.push('Video đoạn thoại mô phỏng đã nạp: "' + c.tvmeta.name + '"' +
                (c.tvmeta.dur ? ' (' + c.tvmeta.dur.toFixed(1) + 's)' : '') +
                (c.tvmeta.summary ? ' — Phân tích nhịp điệu & cảm xúc: ' + c.tvmeta.summary : ''));
        }
        if (c.temo) parts.push('Sắc thái cảm xúc ưu tiên: ' + c.temo);
        if (c.tvnote && c.tvnote.trim()) parts.push('Ghi chú ngữ cảnh & cảm xúc: ' + c.tvnote.trim());

        const subs = Array.isArray(c.subAIs) ? c.subAIs.filter(s => s && (s.bio || s.voice || s.scene)) : [];
        if (subs.length) {
            const subSummary = subs.map(s => `- ${s.name}: ${[s.bio, s.voice, s.temo ? 'Sắc thái: ' + s.temo : ''].filter(Boolean).join(' ')}`).join('\n');
            parts.push('Các vai đối diễn / vai phụ trong cảnh (để hiểu tâm lý tương tác):\n' + subSummary.slice(0, 2200));
        }

        const files = Array.isArray(c.tfiles) ? c.tfiles : [];
        if (files.length && !hasScript(c)) {
            const allText = files.map(f => '--- File: ' + f.name + ' ---\n' + f.text).join('\n');
            parts.push('Kịch bản / file thoại nhân vật để học theo:\n' + allText.slice(0, 4500));
        }
        if (c.examples && c.examples.trim()) parts.push('Lời thoại mẫu bổ sung:\n' + c.examples.trim());
        if (c.rules && c.rules.trim()) parts.push('Ghi chú tránh lệch vai:\n' + c.rules.trim());
        return parts.join('\n');
    }

    // ===========================
    // EMOTION-AWARE INTONATION / PROSODY ENGINE
    // ===========================
    let lastProsody = null;

    function analyzeLineProsody(rawText, c = C(), scriptLine = null) {
        const raw = String(rawText || '');
        const cues = (raw.match(/\([^)]*\)/g) || []).join(' ');
        const normCues = stripAccents(cues);
        const normAll = stripAccents(raw);
        const normEmo = stripAccents((c && c.temo) || '');

        const speakerNorm = cleanRoleBaseName((scriptLine && scriptLine.speaker) || (c && c.name) || '');
        // Khớp chính xác 5 chú thích cảm xúc/thái độ của Nguyễn Vũ (Lớp II — không sửa lời thoại)
        if (speakerNorm.includes('nguyen vu')) {
            const matchedNv = NGUYEN_VU_EMOTION_NOTES.find(item => item.test(normAll));
            if (matchedNv) {
                const summary = `(${matchedNv.action}) • nhịp ${matchedNv.rateMul.toFixed(2)}x, tông ${matchedNv.pitchMul.toFixed(2)}x`;
                return {
                    emotion: matchedNv.emotion,
                    action: matchedNv.action,
                    anxiety: matchedNv.anxiety,
                    rateMul: matchedNv.rateMul,
                    pitchMul: matchedNv.pitchMul,
                    pauseMs: matchedNv.pauseMs,
                    elStability: matchedNv.elStability,
                    elStyle: matchedNv.elStyle,
                    summary
                };
            }
        }

        // Khớp chính xác 13 chú thích cảm xúc/thái độ của Đan Thiềm (từ tài liệu kịch bản, không sửa lời thoại)
        if (speakerNorm.includes('dan thiem')) {
            const matched = DAN_THIEM_EMOTION_NOTES.find(item => item.test(normAll));
            if (matched) {
                const summary = `(${matched.action}) • nhịp ${matched.rateMul.toFixed(2)}x, tông ${matched.pitchMul.toFixed(2)}x`;
                return {
                    emotion: matched.emotion,
                    action: matched.action,
                    anxiety: matched.anxiety,
                    rateMul: matched.rateMul,
                    pitchMul: matched.pitchMul,
                    pauseMs: matched.pauseMs,
                    elStability: matched.elStability,
                    elStyle: matched.elStyle,
                    summary
                };
            }
        }

        let emotion = 'Tự nhiên theo ngữ cảnh';
        let rateMul = 1.0;
        let pitchMul = 1.0;
        let pauseMs = 150;
        let elStability = 0.50;
        let elStyle = 0.42;

        if (/tho hon hen|ru len|liu luoi|hot hoang|hoang hot|chet khiep|kinh hai/.test(normCues) || /nguy den noi roi|mau len|khong kip|ho tien lai day|co tieng quan reo/.test(normAll)) {
            emotion = 'Hốt hoảng, thở gấp, khẩn cấp';
            rateMul = 1.12;
            pitchMul = 1.09;
            pauseMs = 110;
            elStability = 0.28;
            elStyle = 0.74;
        } else if (/van lon|nan ni|cau xin|lay|khoc/.test(normCues) || /ong nghe toi|ong tron di|ong phai tron di|kho lam|dai su hong roi|tai kia khong nen de uong|tam lanh di/.test(normAll)) {
            emotion = 'Khẩn thiết, van lơn, đau đáu';
            rateMul = 1.04;
            pitchMul = 1.05;
            pauseMs = 170;
            elStability = 0.34;
            elStyle = 0.68;
        } else if (/that vong|tho dai|chua chat|buon rau|nghen ngao/.test(normCues) || /^ong ca oi!?$/.test(normAll.replace(/\([^)]*\)/g, '').trim())) {
            emotion = 'Thất vọng, đau xót, nghẹn ngào';
            rateMul = 0.87;
            pitchMul = 0.92;
            pauseMs = 260;
            elStability = 0.40;
            elStyle = 0.60;
        } else if (/xang|gian|cau|quyet|khang khai|khinh bi/.test(normCues) || /de mac toi|tu co cach khu xu|khong doi nao|nguoi quan tu|chinh dai quang minh|song voi cuu trung dai|toi da quyet|toi quyet o day/.test(normAll)) {
            emotion = 'Cương quyết, khí phách, dứt khoát';
            rateMul = 0.96;
            pitchMul = 0.95;
            pauseMs = 180;
            elStability = 0.52;
            elStyle = 0.54;
        } else if (/lat dat|xoc xech|hat ham|nong ruot|gat/.test(normCues) || /duy san la mot dua tieu nhan|lo cho hoang thuong|thien tu dau|lam phan/.test(normAll)) {
            emotion = 'Lật đật, lo âu, căm phẫn';
            rateMul = 1.06;
            pitchMul = 1.03;
            pauseMs = 140;
            elStability = 0.36;
            elStyle = 0.58;
        } else if (/ong dinh chet o day sao|ong gan qua|ai ai cung cho ong la thu pham|giet ong|pha cuu trung dai|loan den noi roi/.test(normAll)) {
            emotion = 'Căng thẳng, kịch tính, dồn dập';
            rateMul = 1.08;
            pitchMul = 1.05;
            pauseMs = 140;
            elStability = 0.34;
            elStyle = 0.66;
        } else if (/da ta|tam long cua ba|lay cu lon|bam cu lon/.test(normAll)) {
            emotion = 'Trầm tĩnh, kính trọng, cảm kích';
            rateMul = 0.93;
            pitchMul = 0.97;
            pauseMs = 210;
            elStability = 0.60;
            elStyle = 0.36;
        } else if (/\?/.test(raw)) {
            emotion = 'Ngạc nhiên, chất vấn';
            rateMul = 1.02;
            pitchMul = 1.04;
            pauseMs = 160;
            elStability = 0.46;
            elStyle = 0.46;
        } else if (/cang thang|gay gat|kich tinh/.test(normEmo)) {
            emotion = 'Căng thẳng, kịch tính';
            rateMul = 1.05;
            pitchMul = 1.03;
            pauseMs = 140;
            elStability = 0.38;
            elStyle = 0.58;
        } else if (/tram lang|kim nen|noi tam/.test(normEmo)) {
            emotion = 'Trầm lắng, sâu sắc';
            rateMul = 0.93;
            pitchMul = 0.96;
            pauseMs = 210;
            elStability = 0.56;
            elStyle = 0.40;
        }

        // Điều chỉnh nhẹ thêm theo mật độ dấu cảm thán hoặc dấu ba chấm
        const exclCount = (raw.match(/!/g) || []).length;
        if (exclCount >= 2) {
            rateMul = Math.min(1.18, rateMul + 0.03);
            pitchMul = Math.min(1.14, pitchMul + 0.03);
            elStyle = Math.min(0.82, elStyle + 0.06);
        }
        if (/\.{3}|…/.test(raw)) {
            pauseMs += 80;
            rateMul = Math.max(0.84, rateMul - 0.02);
        }

        // Chỉ hạ tông fallback khi không có hồ sơ AI phụ riêng cho Nguyễn Vũ
        if (c === C() && scriptLine && scriptLine.role === 'other' && /nguyen vu/i.test(stripAccents(scriptLine.speaker || ''))) {
            pitchMul = Math.max(0.76, pitchMul * 0.86);
        }

        const summary = `nhịp ${rateMul.toFixed(2)}x, tông ${pitchMul.toFixed(2)}x`;
        return { emotion, action: '', anxiety: 0, rateMul, pitchMul, pauseMs, elStability, elStyle, summary };
    }

    // ===========================
    // DIALOGUE & MEDIA PARSERS
    // ===========================
    async function analyzeVoiceFile(blob) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            const ac = new AC(), buf = await ac.decodeAudioData(await blob.arrayBuffer());
            const sr = buf.sampleRate, ch = buf.getChannelData(0), dur = buf.duration;
            const win = 2048, step = 1024, maxStart = Math.min(ch.length - win, sr * 12), pitches = [];
            // Phân tích nhịp nói & độ sáng/ấm âm sắc (3 dải tần thô bằng sai phân tín hiệu)
            const envStep = Math.max(1, Math.floor(sr * 0.05));
            const envMax = Math.min(ch.length, sr * 20);
            let activeFrames = 0, totalFrames = 0, transitions = 0, prevActive = false;
            let lowE = 0, midE = 0, highE = 0;
            for (let off = 0; off + envStep <= envMax; off += envStep) {
                let s = 0, d1 = 0, d2 = 0;
                for (let j = 2; j < envStep; j += 2) {
                    const x0 = ch[off + j], x1 = ch[off + j - 1], x2 = ch[off + j - 2];
                    const diff1 = x0 - x1;
                    const diff2 = x0 - 2 * x1 + x2;
                    s += x0 * x0;
                    d1 += diff1 * diff1;
                    d2 += diff2 * diff2;
                }
                const cnt = Math.max(1, (envStep - 2) / 2);
                const rms = Math.sqrt(s / cnt);
                const isAct = rms > 0.015;
                totalFrames++;
                if (isAct) {
                    activeFrames++;
                    lowE += s;
                    midE += d1;
                    highE += d2;
                }
                if (isAct !== prevActive) transitions++;
                prevActive = isAct;
            }

            for (let off = 0; off < maxStart; off += step) {
                let rms = 0;
                for (let i = 0; i < win; i++) rms += ch[off + i] * ch[off + i];
                if (Math.sqrt(rms / win) < 0.015) continue;
                const minLag = Math.floor(sr / 340), maxLag = Math.min(Math.floor(sr / 75), win - 1);
                let bestLag = 0, bestCorr = 0;
                for (let lag = minLag; lag <= maxLag; lag++) {
                    let c = 0, e1 = 0, e2 = 0;
                    for (let i = 0; i < win - lag; i++) {
                        const a = ch[off + i], b = ch[off + i + lag];
                        c += a * b; e1 += a * a; e2 += b * b;
                    }
                    const n = e1 && e2 ? c / Math.sqrt(e1 * e2) : 0;
                    if (n > bestCorr) { bestCorr = n; bestLag = lag; }
                }
                if (bestCorr > 0.55 && bestLag > 0) pitches.push(sr / bestLag);
                if (pitches.length >= 30) break;
            }
            try { ac.close(); } catch (e) { }

            const activeRatio = totalFrames ? activeFrames / totalFrames : 0.6;
            const paceRate = Math.max(0.86, Math.min(1.16, Math.round((0.88 + activeRatio * 0.34) * 100) / 100));
            const paceLabel = paceRate >= 1.07 ? 'nhịp nhanh' : paceRate <= 0.94 ? 'nhịp chậm rãi' : 'nhịp vừa phải';

            // Ước lượng độ sáng/ấm của chất giọng cho bộ lọc EQ 3 dải (-5 dB đến +5 dB)
            const brightness = lowE > 0 ? Math.sqrt(highE / lowE) : 0.35;
            const midTilt = lowE > 0 ? Math.sqrt(midE / lowE) : 0.3;
            const clampDb = v => Math.max(-5, Math.min(5, Math.round(v * 10) / 10));
            const eqHigh = clampDb((brightness - 0.32) * 12);
            const eqLow = clampDb((0.36 - brightness) * 10);
            const eqMid = clampDb((midTilt - 0.28) * 6);
            const timbreLabel = eqLow >= 1.5 ? 'âm sắc trầm ấm' : eqHigh >= 1.5 ? 'âm sắc sáng rõ' : 'âm sắc cân bằng';

            if (!pitches.length) {
                return {
                    dur, hz: 0, sex: 'f', pitch: 1, pitchSpread: 0, paceRate,
                    eqLow, eqMid, eqHigh,
                    profileText: `${timbreLabel}, ${paceLabel}`
                };
            }
            pitches.sort((a, b) => a - b);
            const hz = Math.round(pitches[Math.floor(pitches.length / 2)]);
            const meanP = pitches.reduce((a, b) => a + b, 0) / pitches.length;
            const pitchSpread = Math.round(Math.sqrt(pitches.reduce((a, b) => a + (b - meanP) * (b - meanP), 0) / pitches.length));
            const sex = hz >= 165 ? 'f' : 'm';
            const base = sex === 'f' ? 210 : 120;
            const pitch = Math.max(0.7, Math.min(1.5, Math.round((hz / base) * 10) / 10));
            const exprLabel = pitchSpread >= 35 ? ', ngữ điệu giàu biến hóa' : '';
            const profileText = `${sex === 'f' ? 'Giọng nữ' : 'Giọng nam'} ~${hz} Hz • ${timbreLabel}, ${paceLabel}${exprLabel}`;
            return { dur, hz, sex, pitch, pitchSpread, paceRate, eqLow, eqMid, eqHigh, profileText };
        } catch (e) {
            return null;
        }
    }

    async function analyzeVideoProsody(blob) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            const ac = new AC(), buf = await ac.decodeAudioData(await blob.arrayBuffer());
            const sr = buf.sampleRate, ch = buf.getChannelData(0), dur = buf.duration;
            const step = Math.max(1, Math.floor(sr * 0.1)), maxS = Math.min(ch.length, sr * 45);
            let active = 0, total = 0, rmsSum = 0, rmsSq = 0;
            for (let i = 0; i + step <= maxS; i += step) {
                let s = 0;
                for (let j = 0; j < step; j += 4) { const x = ch[i + j]; s += x * x; }
                const r = Math.sqrt(s / Math.max(1, step / 4));
                total++;
                if (r > 0.015) { active++; rmsSum += r; rmsSq += r * r; }
            }
            try { ac.close(); } catch (e) { }
            const ratio = total ? active / total : 0.5;
            const meanR = active ? rmsSum / active : 0.05;
            const stdR = active ? Math.sqrt(Math.max(0, rmsSq / active - meanR * meanR)) : 0;
            const pace = ratio < 0.45 ? 'nhịp chậm, nhiều khoảng lặng' : ratio > 0.78 ? 'nhịp nói nhanh, liên tục' : 'nhịp nói tự nhiên, vừa phải';
            const dyn = stdR > 0.06 ? 'giàu cao trào cảm xúc' : meanR < 0.05 ? 'nhẹ nhàng, trầm lắng' : 'ổn định, rõ ràng';
            return { dur, summary: pace + ', sắc thái ' + dyn };
        } catch (e) {
            return null;
        }
    }

    async function extractDocxText(file) {
        const u8 = new Uint8Array(await file.arrayBuffer()), dv = new DataView(u8.buffer);
        let eocd = -1;
        for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
            if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
        }
        if (eocd < 0) return '';
        const count = dv.getUint16(eocd + 10, true);
        let off = dv.getUint32(eocd + 16, true);
        for (let n = 0; n < count && off + 46 <= u8.length; n++) {
            if (dv.getUint32(off, true) !== 0x02014b50) break;
            const method = dv.getUint16(off + 10, true);
            const compSize = dv.getUint32(off + 20, true);
            const nameLen = dv.getUint16(off + 28, true);
            const extraLen = dv.getUint16(off + 30, true);
            const commentLen = dv.getUint16(off + 32, true);
            const localOff = dv.getUint32(off + 42, true);
            const name = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nameLen));
            if (name === 'word/document.xml' && compSize > 0 && localOff + 30 <= u8.length) {
                const lName = dv.getUint16(localOff + 26, true);
                const lExtra = dv.getUint16(localOff + 28, true);
                const start = localOff + 30 + lName + lExtra;
                const raw = u8.subarray(start, start + compSize);
                let xml = '';
                if (method === 0) xml = new TextDecoder().decode(raw);
                else if (method === 8 && typeof DecompressionStream !== 'undefined') {
                    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
                    xml = await new Response(stream).text();
                }
                if (xml) {
                    return xml.replace(/<\/w:p>/g, '\n').replace(/<w:br[^>]*\/>/g, '\n').replace(/<[^>]+>/g, '')
                        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
                        .replace(/\n{2,}/g, '\n').trim();
                }
            }
            off += 46 + nameLen + extraLen + commentLen;
        }
        return '';
    }

    async function parseDialogueFile(file) {
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        let raw = '';
        if (ext === 'docx') {
            raw = await extractDocxText(file);
            if (!raw) throw new Error('Không đọc được file .docx này, hãy lưu thành .txt hoặc .srt.');
        } else {
            raw = await file.text();
        }
        raw = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
        if (ext === 'srt' || ext === 'vtt') {
            raw = raw.replace(/^WEBVTT[^\n]*\n+/i, '').replace(/^\d+\s*$/gm, '')
                .replace(/^\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}\s*-->.*$/gm, '')
                .replace(/<[^>]+>/g, '').replace(/\n{2,}/g, '\n').trim();
        } else if (ext === 'json') {
            try {
                const j = JSON.parse(raw);
                if (Array.isArray(j)) {
                    raw = j.map(x => typeof x === 'string' ? x : ((x.speaker || x.role || x.name) ? (x.speaker || x.role || x.name) + ': ' : '') + (x.text || x.line || x.content || JSON.stringify(x)) + (x.emotion ? ' [' + x.emotion + ']' : '')).join('\n');
                }
            } catch (e) { }
        }
        const lines = raw.split('\n').map(s => s.trim()).filter(Boolean);
        return { name: file.name, lines: lines.length, text: lines.join('\n').slice(0, 12000) };
    }

    // ===========================
    // AUDIO / VOICE ENGINE
    // ===========================
    let speakGen = 0, actx = null, activeAudio = null, activeSrcNode = null, activeEqNodes = [], activeAnalyser = null, activeBuf = null, activeBlobUrl = null;
    let audioPlaying = false, ttsActive = false, ttsGuard = null, talkUntil = 0, lastTalk = 0, unlocked = false;
    let speakProgressTimer = null, currentSpeakEndCb = null;

    function getActx() {
        if (!actx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) actx = new AC();
        }
        if (actx && actx.state === 'suspended') actx.resume().catch(() => { });
        return actx;
    }

    function unlock() { unlocked = true; getActx(); }

    function audioLevel() {
        if (!audioPlaying || !activeAnalyser || !activeBuf) return 0;
        activeAnalyser.getByteTimeDomainData(activeBuf);
        let sum = 0;
        for (let i = 0; i < activeBuf.length; i++) {
            const v = (activeBuf[i] - 128) / 128;
            sum += v * v;
        }
        return Math.min(1, Math.sqrt(sum / activeBuf.length) * 4.5);
    }

    function clearSpeakProgress() {
        if (speakProgressTimer) {
            clearInterval(speakProgressTimer);
            speakProgressTimer = null;
        }
    }

    function finishSpeakCallbacks(result = { ok: true, error: '' }) {
        clearSpeakProgress();
        const cb = currentSpeakEndCb;
        currentSpeakEndCb = null;
        if (typeof cb === 'function') {
            try { cb(result); } catch (e) { }
        }
    }

    function stopAudio(keepPreview) {
        const wasPlaying = audioPlaying;
        audioPlaying = false;
        if (activeAudio) {
            try {
                activeAudio.onended = activeAudio.onerror = activeAudio.ontimeupdate = null;
                activeAudio.pause();
                activeAudio.src = '';
            } catch (e) { }
            activeAudio = null;
        }
        if (activeSrcNode) { try { activeSrcNode.disconnect(); } catch (e) { } activeSrcNode = null; }
        if (activeEqNodes.length) {
            activeEqNodes.forEach(n => { try { n.disconnect(); } catch (e) { } });
            activeEqNodes = [];
        }
        if (activeAnalyser) { try { activeAnalyser.disconnect(); } catch (e) { } activeAnalyser = null; }
        if (activeBlobUrl) { try { URL.revokeObjectURL(activeBlobUrl); } catch (e) { } activeBlobUrl = null; }
        if (!keepPreview) {
            const pv = $('vprev');
            if (pv && !pv.paused) { try { pv.pause(); } catch (e) { } }
        }
        if (wasPlaying) lastTalk = Date.now();
    }

    function hush() {
        speakGen++;
        clearTimeout(ttsGuard);
        ttsActive = false;
        if (tts && (tts.speaking || tts.pending)) tts.cancel();
        stopAudio();
        talkUntil = 0;
        lastTalk = 0;
        finishSpeakCallbacks({ ok: false, aborted: true, error: 'aborted' });
    }

    const talking = () => ttsActive || audioPlaying || Date.now() < talkUntil;
    const sexOf = (c = C()) => c.sex || 'f';

    function guessVoiceGender(v) {
        const n = (v.name || '').toLowerCase();
        if (/namminh|nam minh|\bmale\b|microsoft an\b|espeak|david|mark|george|daniel|james|alex|gft|vid\b|\bnam\b/.test(n)) return 'm';
        if (/hoaimy|hoài my|\blinh\b|\bfemale\b|zira|hazel|susan|samantha|victoria|karen|moira|tessa|fiona|google.*(tiếng việt|vietnamese)|vic\b|vie\b|vif\b|\bmai\b|\blan\b|ngoc|ngọc|thao|thảo/.test(n)) return 'f';
        return '';
    }

    function voiceScore(v) {
        const n = (v.name || '').toLowerCase();
        return (/hoaimy|hoài my|natural|neural|online/.test(n) ? 4 : 0) + (/linh|google/.test(n) ? 2 : 0);
    }

    function findBestVoice(gender) {
        const all = tts ? tts.getVoices() : [];
        const vi = all.filter(v => v.lang.toLowerCase().startsWith('vi'));
        const matched = vi.filter(v => guessVoiceGender(v) === gender).sort((a, b) => voiceScore(b) - voiceScore(a));
        return { all, vi, best: matched[0] || null };
    }

    function splitChunks(text, maxLen = 150) {
        const out = [], sents = text.replace(/\s+/g, ' ').trim().match(/[^.!?…\n]+[.!?…]*/g) || [];
        for (const s of sents) {
            let t = s.trim();
            while (t.length > maxLen) {
                let cut = t.lastIndexOf(',', maxLen);
                if (cut < 40) cut = t.lastIndexOf(' ', maxLen);
                if (cut < 20) cut = maxLen;
                out.push(t.slice(0, cut + 1).trim());
                t = t.slice(cut + 1).trim();
            }
            if (t) out.push(t);
        }
        return out;
    }

    function applyRatePitch(a, rate, pitch) {
        const r = Math.max(0.6, Math.min(1.6, +(rate || 1)));
        const p = +(pitch || 1);
        if (Math.abs(p - 1) < 0.05) {
            a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
            a.playbackRate = r;
        } else {
            const pf = Math.max(0.82, Math.min(1.28, 1 + (p - 1) * 0.35));
            a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = false;
            a.playbackRate = Math.max(0.6, Math.min(1.7, r * pf));
        }
    }

    function setVinfo(msg, vinfoEl) {
        const target = vinfoEl || $('vinfo') || $('status');
        if (target) target.textContent = msg;
    }

    function connectVoiceAudioGraph(ac, audioEl, eqProfile) {
        if (!ac || !audioEl) return;
        try {
            activeSrcNode = ac.createMediaElementSource(audioEl);
            let node = activeSrcNode;
            activeEqNodes = [];
            if (eqProfile && (eqProfile.eqLow || eqProfile.eqMid || eqProfile.eqHigh)) {
                const low = ac.createBiquadFilter();
                low.type = 'lowshelf';
                low.frequency.value = 220;
                low.gain.value = Math.max(-6, Math.min(6, +(eqProfile.eqLow || 0)));

                const mid = ac.createBiquadFilter();
                mid.type = 'peaking';
                mid.frequency.value = 1100;
                mid.Q.value = 1.0;
                mid.gain.value = Math.max(-6, Math.min(6, +(eqProfile.eqMid || 0)));

                const high = ac.createBiquadFilter();
                high.type = 'highshelf';
                high.frequency.value = 3200;
                high.gain.value = Math.max(-6, Math.min(6, +(eqProfile.eqHigh || 0)));

                node.connect(low);
                low.connect(mid);
                mid.connect(high);
                node = high;
                activeEqNodes = [low, mid, high];
            }
            activeAnalyser = ac.createAnalyser();
            activeAnalyser.fftSize = 512;
            activeBuf = new Uint8Array(activeAnalyser.fftSize);
            node.connect(activeAnalyser);
            activeAnalyser.connect(ac.destination);
        } catch (e) { }
    }

    async function playLocalBlob(blob, gen, rate, pitch, onProgress, eqProfile) {
        stopAudio();
        if (gen !== speakGen) return false;
        const url = URL.createObjectURL(blob);
        activeBlobUrl = url;
        const a = new Audio(url);
        a.volume = 1.0;
        a.muted = false;
        activeAudio = a;
        applyRatePitch(a, rate, pitch);

        // Chỉ nối Web Audio Graph khi AudioContext thực sự 'running' để tránh Chrome treo tiếng
        const ac = getActx();
        if (ac && ac.state === 'suspended') {
            try { await ac.resume(); } catch (e) { }
        }
        if (gen !== speakGen) { stopAudio(); return false; }
        if (ac && ac.state === 'running' && eqProfile) {
            connectVoiceAudioGraph(ac, a, eqProfile);
        }

        return await new Promise(res => {
            let startedPlaying = false;
            a.onplay = () => { if (gen === speakGen) { startedPlaying = true; audioPlaying = true; } };
            a.ontimeupdate = () => {
                if (gen === speakGen && onProgress && a.duration && isFinite(a.duration)) {
                    onProgress(Math.min(1, a.currentTime / a.duration));
                }
            };
            a.onended = () => {
                const played = startedPlaying || a.currentTime > 0;
                if (gen === speakGen) { if (onProgress) onProgress(1); stopAudio(); }
                res(played);
            };
            a.onerror = () => { if (gen === speakGen) stopAudio(); res(false); };
            a.play().catch(() => { if (gen === speakGen) stopAudio(); res(false); });
        });
    }

    async function fetchLocalTtsBlob(chunk) {
        try {
            const r = await fetch(apiUrl('/api/tts/vi?q=' + encodeURIComponent(chunk)), { cache: 'force-cache' });
            if (!r.ok) return null;
            const blob = await r.blob();
            return blob && blob.size > 200 ? blob : null;
        } catch (e) {
            return null;
        }
    }

    async function speakOnlineFemale(clean, gen, rate, pitch, label, vinfoEl, onProgress, eqProfile, useEmotion = true) {
        const chunks = splitChunks(clean, 150);
        if (!chunks.length) return true;
        setVinfo(label || 'Đang đọc bằng: Giọng nữ tiếng Việt (Trực tuyến - Chuẩn nữ)', vinfoEl);
        for (let idx = 0; idx < chunks.length; idx++) {
            const chunk = chunks[idx];
            if (gen !== speakGen) return true;
            // Biến thiên nhẹ tốc độ / cao độ từng câu theo dấu câu cảm xúc
            let chunkRate = rate;
            let chunkPitch = pitch;
            if (useEmotion) {
                const tr = chunk.trim();
                if (tr.endsWith('?')) chunkPitch = pitch * 1.05;
                else if (tr.endsWith('!')) { chunkPitch = pitch * 1.04; chunkRate = rate * 1.04; }
                else if (/(\.{3}|…)$/.test(tr)) { chunkPitch = pitch * 0.96; chunkRate = rate * 0.94; }
            }
            const chunkProgress = p => {
                if (onProgress) onProgress((idx + p) / chunks.length);
            };
            let ok = false;
            const proxyBlob = await fetchLocalTtsBlob(chunk);
            if (gen !== speakGen) return true;
            if (proxyBlob) {
                ok = await playLocalBlob(proxyBlob, gen, chunkRate, chunkPitch, chunkProgress, eqProfile);
            } else {
                ok = await new Promise(res => {
                    stopAudio();
                    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=' + encodeURIComponent(chunk);
                    const a = new Audio(url);
                    activeAudio = a;
                    applyRatePitch(a, chunkRate, chunkPitch);
                    const to = setTimeout(() => { if (gen === speakGen && !audioPlaying) { stopAudio(); res(false); } }, 9000);
                    a.onplay = () => { clearTimeout(to); if (gen === speakGen) audioPlaying = true; };
                    a.ontimeupdate = () => {
                        if (gen === speakGen && a.duration && isFinite(a.duration)) {
                            chunkProgress(Math.min(1, a.currentTime / a.duration));
                        }
                    };
                    a.onended = () => { clearTimeout(to); if (gen === speakGen) { chunkProgress(1); stopAudio(); } res(true); };
                    a.onerror = () => { clearTimeout(to); if (gen === speakGen) stopAudio(); res(false); };
                    a.play().catch(() => { clearTimeout(to); if (gen === speakGen) stopAudio(); res(false); });
                });
            }
            if (!ok) return false;
            // Ngắt nhịp tự nhiên theo dấu câu khi còn câu sau
            if (useEmotion && idx < chunks.length - 1 && gen === speakGen) {
                const tr = chunk.trim();
                const pause = /(\.{3}|…)$/.test(tr) ? 240 : tr.endsWith('!') ? 150 : 110;
                await new Promise(r => setTimeout(r, pause));
            }
        }
        return true;
    }

    function speakTTS(clean, v, pitch, rate, gen, onProgress, onDone, useEmotion = true) {
        if (!tts) { if (onDone) onDone(); return; }
        if (tts.speaking || tts.pending) tts.cancel();
        tts.resume();
        clearTimeout(ttsGuard);
        const parts = clean.match(/[^.!?…]+[.!?…]*/g) || [clean];
        let left = parts.length;
        const totalChars = Math.max(1, clean.length);
        const estMs = Math.max(1200, (clean.length * 68) / Math.max(0.6, rate));
        const startedAt = Date.now();
        ttsActive = true;

        clearSpeakProgress();
        if (onProgress) {
            speakProgressTimer = setInterval(() => {
                if (gen !== speakGen || !ttsActive) { clearSpeakProgress(); return; }
                const r = Math.min(0.96, (Date.now() - startedAt) / estMs);
                onProgress(r);
            }, 90);
        }

        const done = () => {
            left--;
            if (left <= 0 && gen === speakGen) {
                clearTimeout(ttsGuard);
                clearSpeakProgress();
                ttsActive = false;
                lastTalk = Date.now();
                if (onProgress) onProgress(1);
                if (onDone) onDone();
            }
        };
        ttsGuard = setTimeout(() => {
            if (gen === speakGen) {
                clearSpeakProgress();
                ttsActive = false;
                lastTalk = Date.now();
                if (onProgress) onProgress(1);
                if (onDone) onDone();
            }
        }, Math.max(8000, clean.length * 145));

        let offset = 0;
        parts.forEach(p => {
            const partOffset = offset;
            offset += p.length;
            const u = new SpeechSynthesisUtterance(p);
            u.lang = v ? v.lang : 'vi-VN';
            if (v) u.voice = v;
            const trimmedP = p.trim();
            let sentPitch = pitch;
            let sentRate = rate;
            if (useEmotion) {
                if (trimmedP.endsWith('?')) sentPitch = pitch * 1.07;
                else if (trimmedP.endsWith('!')) { sentPitch = pitch * 1.05; sentRate = rate * 1.05; }
                else if (/(\.{3}|…)$/.test(trimmedP)) { sentPitch = pitch * 0.94; sentRate = rate * 0.92; }
            }
            u.pitch = Math.max(0.5, Math.min(2, sentPitch));
            u.rate = Math.max(0.6, Math.min(1.6, sentRate));
            u.onboundary = ev => {
                if (gen === speakGen && onProgress && typeof ev.charIndex === 'number') {
                    onProgress(Math.min(0.99, (partOffset + ev.charIndex) / totalChars));
                }
            };
            u.onend = done;
            u.onerror = done;
            tts.speak(u);
        });
    }

    function defaultVMode() {
        return 'local-transfer';
    }

    const registeredServerKeys = new Set();
    const serverEnrolledKeys = new Set();
    const localPrefetchInflight = new Set();

    function blobToBase64(blob) {
        return new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(String(fr.result || '').split(',')[1] || '');
            fr.onerror = () => rej(fr.error);
            fr.readAsDataURL(blob);
        });
    }

    async function getServerVoiceProfiles() {
        try {
            const r = await fetch(apiUrl('/api/voice/profiles'), { cache: 'no-store' });
            if (!r.ok) return [];
            const j = await r.json();
            const list = Array.isArray(j && j.profiles) ? j.profiles : [];
            list.forEach(p => {
                if (p && p.voice_key) {
                    registeredServerKeys.add(p.voice_key);
                    if (p.vieneu_enrolled) serverEnrolledKeys.add(p.voice_key);
                }
            });
            return list;
        } catch (e) {
            return [];
        }
    }

    async function learnVoiceOnServer(voiceKey, blob, filename, enrollNow = true) {
        if (!blob) return null;
        try {
            const r = await fetch(apiUrl('/api/voice/learn'), {
                method: 'POST',
                headers: {
                    'X-Voice-Key': voiceKey,
                    'X-Voice-Filename': encodeURIComponent(filename || 'sample.mp3'),
                    'X-Enroll-Now': enrollNow ? '1' : '0',
                    'Content-Type': blob.type || 'application/octet-stream'
                },
                body: blob
            });
            if (!r.ok) return null;
            const j = await r.json();
            if (j && j.ok) {
                registeredServerKeys.add(voiceKey);
                if (j.vieneu_enrolled) serverEnrolledKeys.add(voiceKey);
                return j;
            }
            return null;
        } catch (e) {
            return null;
        }
    }

    async function checkLocalVoiceStatus() {
        try {
            const r = await fetch(apiUrl('/api/voice/status'), { cache: 'no-store' });
            if (!r.ok) return { available: false, vieneu_installed: false, vieneu_ready: false, vieneu_loading: false, engine: 'none', vieneu_error: 'HTTP ' + r.status };
            return await r.json();
        } catch (e) {
            return { available: false, vieneu_installed: false, vieneu_ready: false, vieneu_loading: false, engine: 'none', vieneu_error: 'Server cục bộ chưa chạy tại http://127.0.0.1:8765 — hãy chạy "Chạy Phòng Tập Vai.bat"' };
        }
    }

    async function fetchLocalVoiceTransferBlob(clean, voiceKey, rec, rate, pitch, prosody, rawText = '') {
        const useEmo = C().emotionProsody !== false;
        const body = {
            voice_key: voiceKey,
            text: clean,
            raw_text: rawText || clean,
            rate,
            pitch,
            emotion: (prosody && useEmo) ? prosody.emotion : '',
            use_emotion: useEmo,
            strict_vieneu: true
        };
        if (!serverEnrolledKeys.has(voiceKey) && !registeredServerKeys.has(voiceKey) && rec && rec.blob) {
            body.ref_audio_b64 = await blobToBase64(rec.blob);
            body.ref_filename = rec.name || 'sample.mp3';
        }
        let r = await fetch(apiUrl('/api/voice/speak'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (r.status === 404 && !body.ref_audio_b64 && rec && rec.blob) {
            registeredServerKeys.delete(voiceKey);
            serverEnrolledKeys.delete(voiceKey);
            body.ref_audio_b64 = await blobToBase64(rec.blob);
            body.ref_filename = rec.name || 'sample.mp3';
            r = await fetch(apiUrl('/api/voice/speak'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        }
        if (!r.ok) {
            let errTxt = 'HTTP ' + r.status;
            try { const ej = await r.json(); if (ej && ej.error) errTxt = ej.error; } catch (e) { }
            throw new Error(errTxt);
        }
        registeredServerKeys.add(voiceKey);
        const engine = (r.headers.get('X-TTS-Engine') || 'vieneu').toLowerCase();
        const vieneuStatus = (r.headers.get('X-VieNeu-Status') || '').toLowerCase();
        const simRaw = parseFloat(r.headers.get('X-Speaker-Sim') || '');
        const speakerSim = isFinite(simRaw) ? simRaw : null;
        const cacheState = (r.headers.get('X-TTS-Cache') || '').toLowerCase();
        if (engine === 'vieneu') serverEnrolledKeys.add(voiceKey);
        const blob = await r.blob();
        return { blob, engine, vieneuStatus, speakerSim, cacheState };
    }

    async function speakLocalVoiceTransfer(clean, gen, rec, voiceKey, rate, pitch, vinfoEl, onProgress, prosody, vp, rawText = '') {
        const target = vp || C();
        const name = target.name || 'AI';
        const emoTag = prosody ? ' • 🎭 ' + prosody.emotion : '';
        const srcLabel = (rec && rec.name) ? `"${rec.name}"` : 'giọng đã lưu trên máy chủ';
        setVinfo(`⏳ [${name}] Đang nhân bản giọng 1:1 VieNeu-TTS từ ${srcLabel}${emoTag}…`, vinfoEl);
        try {
            const res = await fetchLocalVoiceTransferBlob(clean, voiceKey, rec, rate, pitch, prosody, rawText);
            if (gen !== speakGen) return { ok: false, aborted: true, error: 'aborted' };
            if (!res || !res.blob || res.blob.size < 256) {
                const msg = `⚠️ [${name}] Máy chủ không trả về dữ liệu âm thanh hợp lệ (hãy kiểm tra server tại http://127.0.0.1:8765).`;
                setVinfo(msg, vinfoEl);
                showToast(msg);
                return { ok: false, error: msg };
            }
            const { blob, engine, speakerSim, cacheState } = res;
            if (engine !== 'vieneu') {
                const msg = `⚠️ [${name}] Máy chủ không trả về giọng VieNeu-TTS (${engine}) — đã chặn giọng AI lạ.`;
                setVinfo(msg, vinfoEl);
                showToast(msg);
                return { ok: false, error: msg };
            }
            const simTxt = speakerSim != null && speakerSim > 0 ? ` • khớp ${Math.round(speakerSim * 100)}%` : '';
            const cacheTxt = cacheState === 'hit' || cacheState === 'disk-hit' ? ' (cache)' : '';
            setVinfo(`🧬 [${name}] VieNeu-TTS 1:1 từ ${srcLabel}${simTxt}${cacheTxt}${emoTag}`, vinfoEl);
            const playRate = Math.max(0.88, Math.min(1.14, rate));
            const played = await playLocalBlob(blob, gen, playRate, 1, onProgress);
            if (gen !== speakGen) return { ok: false, aborted: true, error: 'aborted' };
            if (!played) {
                const msg = `⚠️ [${name}] Trình duyệt chặn tự phát âm thanh hoặc WAV lỗi — hãy bấm chuột lên trang rồi bấm Nghe lại.`;
                setVinfo(msg, vinfoEl);
                showToast(msg);
                return { ok: false, error: msg };
            }
            return { ok: true, error: '' };
        } catch (e) {
            const rawErr = e && e.message ? e.message : String(e);
            const hint = /failed to fetch|networkerror|load failed/i.test(rawErr)
                ? 'Không kết nối được server http://127.0.0.1:8765 — hãy chạy "Chạy Phòng Tập Vai.bat"'
                : rawErr;
            const msg = `⚠️ [${name}] Chưa phát được giọng VieNeu-TTS (${hint}) — đã chặn giọng AI lạ để giữ đúng nhân vật.`;
            setVinfo(msg, vinfoEl);
            showToast(msg);
            return { ok: false, error: hint };
        }
    }

    async function syncAllUploadedVoicesToServer(c = C(), onProgress = null) {
        if (!c) return { enrolled: 0, skipped: 0, failed: 0, details: [] };
        const targets = [{ vp: c, key: cid(c), label: c.name || 'AI chính', allowVid: true }];
        (Array.isArray(c.subAIs) ? c.subAIs : []).forEach(sub => {
            if (sub) targets.push({ vp: sub, key: subId(sub), label: sub.name || 'AI phụ', allowVid: false });
        });
        let enrolled = 0, skipped = 0, failed = 0;
        const details = [];
        for (const t of targets) {
            let rec = await getVoiceFile(t.key);
            if ((!rec || !rec.blob) && t.allowVid) rec = await getVoiceFile('vid_' + cid(c));
            if (!rec || !rec.blob) {
                if (serverEnrolledKeys.has(t.key)) { skipped++; details.push({ key: t.key, label: t.label, ok: true, status: 'already_enrolled' }); }
                else { skipped++; details.push({ key: t.key, label: t.label, ok: false, status: 'no_file' }); }
                continue;
            }
            if (onProgress) onProgress(`⏳ Đang nhân bản giọng mẫu VieNeu-TTS cho "${t.label}" từ "${rec.name}"…`);
            const res = await learnVoiceOnServer(t.key, rec.blob, rec.name, true);
            if (res && res.ok && res.vieneu_enrolled) {
                t.vp.vmeta = Object.assign({}, t.vp.vmeta || {}, {
                    hz: res.hz, sex: res.sex, paceRate: res.pace_rate, dur: res.dur, profileText: res.profile_text
                });
                enrolled++;
                details.push({ key: t.key, label: t.label, ok: true, status: 'enrolled', profileText: res.profile_text });
            } else {
                failed++;
                details.push({ key: t.key, label: t.label, ok: false, status: 'failed', error: (res && res.enroll_error) || 'server_error' });
            }
        }
        save();
        return { enrolled, skipped, failed, details };
    }

    async function pretrainScriptVoicesOnServer(c = C(), onProgress = null) {
        if (!c) return { ok: false, error: 'Chưa chọn nhân vật.' };
        const st = await checkLocalVoiceStatus();
        if (!st || !st.available) return { ok: false, error: 'Chưa kết nối được server http://127.0.0.1:8765 — hãy chạy "Chạy Phòng Tập Vai.bat".' };
        await getServerVoiceProfiles();
        const sync = await syncAllUploadedVoicesToServer(c, onProgress);
        const lines = getScriptLines(c, S.actor);
        const total = lines.length;
        let trained = 0, cached = 0, skipped = 0, failed = 0;
        const results = [];
        for (let i = 0; i < total; i++) {
            const ln = lines[i];
            const resolved = resolveVoiceProfileForLine(c, ln);
            const vp = resolved.profile;
            const vk = resolved.voiceKey;
            const rec = await getVoiceFile(vk);
            const hasRef = (rec && rec.blob) || serverEnrolledKeys.has(vk);
            if (sexOf(vp) !== 'c' || (vp.vmode || defaultVMode()) !== 'local-transfer' || !hasRef) {
                skipped++;
                continue;
            }
            const clean = String(ln.text || '').replace(/\([^)]*\)/g, '').trim();
            if (!clean) { skipped++; continue; }
            const useEmo = c.emotionProsody !== false;
            const pros = useEmo ? analyzeLineProsody(ln.text, vp, ln) : null;
            if (onProgress) onProgress(`🎬 [${i + 1}/${total}] Đang huấn luyện "${resolved.label}"${pros ? ' • ' + pros.emotion : ''}…`);
            try {
                const res = await fetchLocalVoiceTransferBlob(clean, vk, rec, +(vp.rate || 1), +(vp.pitch || 1), pros, ln.text);
                if (res && res.engine === 'vieneu') {
                    if (res.cacheState === 'hit' || res.cacheState === 'disk-hit') cached++;
                    else trained++;
                    results.push({ idx: i, speaker: resolved.label, ok: true, sim: res.speakerSim, cache: res.cacheState });
                    if (onProgress && res.speakerSim != null) {
                        onProgress(`✅ [${i + 1}/${total}] "${resolved.label}" • khớp ${Math.round(res.speakerSim * 100)}%${res.cacheState !== 'miss' ? ' (cache)' : ''}`);
                    }
                } else {
                    failed++;
                    results.push({ idx: i, speaker: resolved.label, ok: false, error: 'not_vieneu' });
                }
            } catch (e) {
                failed++;
                results.push({ idx: i, speaker: resolved.label, ok: false, error: e.message || String(e) });
            }
        }
        return { ok: true, sync, total, trained, cached, skipped, failed, results };
    }

    async function prefetchLocalVoiceLine(text, vp, voiceKey, scriptLine) {
        try {
            const target = vp || C();
            if (sexOf(target) !== 'c' || (target.vmode || defaultVMode()) !== 'local-transfer') return;
            const clean = String(text || '').replace(/\([^)]*\)/g, '').trim();
            if (!clean) return;
            const rec = await getVoiceFile(voiceKey);
            if ((!rec || !rec.blob) && !serverEnrolledKeys.has(voiceKey)) return;
            const useProsody = C().emotionProsody !== false;
            const prosody = useProsody ? analyzeLineProsody(text, target, scriptLine || null) : null;
            const baseRate = +(target.rate || 1), basePitch = +(target.pitch || 1);
            const rate = Math.max(0.72, Math.min(1.45, baseRate * (prosody ? prosody.rateMul : 1)));
            const pitch = Math.max(0.65, Math.min(1.45, basePitch * (prosody ? prosody.pitchMul : 1)));
            const pfKey = `${voiceKey}|${clean}|${rate.toFixed(2)}|${pitch.toFixed(2)}`;
            if (localPrefetchInflight.has(pfKey)) return;
            localPrefetchInflight.add(pfKey);
            await fetchLocalVoiceTransferBlob(clean, voiceKey, rec, rate, pitch, prosody, text);
            localPrefetchInflight.delete(pfKey);
        } catch (e) { }
    }

    function simpleTextHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return (h >>> 0).toString(36);
    }

    function getElCacheKeys() {
        try {
            const arr = JSON.parse(localStorage.getItem('ptv_el_cache_keys') || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (e) {
            return [];
        }
    }

    function rememberElCacheKey(key) {
        const keys = getElCacheKeys().filter(k => k !== key);
        keys.push(key);
        while (keys.length > 120) {
            const old = keys.shift();
            delVoiceFile(old);
        }
        try { localStorage.setItem('ptv_el_cache_keys', JSON.stringify(keys)); } catch (e) { }
    }

    async function clearElevenLabsCache() {
        const keys = getElCacheKeys();
        for (const k of keys) await delVoiceFile(k);
        try { localStorage.removeItem('ptv_el_cache_keys'); } catch (e) { }
        return keys.length;
    }

    function validateElKeyPrefix(key) {
        const k = String(key || '').trim();
        if (!k) return 'Vui lòng nhập ElevenLabs API Key trước (hoặc bấm "Dùng giọng cục bộ miễn phí").';
        if (k.startsWith('AIza') || (k.startsWith('sk-') && !k.startsWith('sk_'))) {
            return 'Key bạn đang dán là khóa Gemini/OpenAI, KHÔNG phải ElevenLabs API Key (ElevenLabs bắt đầu bằng sk_ có dấu gạch dưới).';
        }
        return '';
    }

    function translateElevenLabsError(status, errCode, rawMsg) {
        const code = String(errCode || '').toLowerCase();
        const msg = String(rawMsg || '');
        if (code === 'missing_permissions' || /missing_permission|permission/i.test(msg)) {
            return 'ElevenLabs API Key thiếu quyền (missing_permissions). Khi tạo Key trên elevenlabs.io, hãy bật quyền: Text to Speech, Voices (Read & Write) và User (Read).' + (msg ? ' (' + msg.slice(0, 140) + ')' : '');
        }
        if (code === 'can_not_use_instant_voice_cloning' || /instant.?voice.?clon/i.test(msg) || (status === 403 && !/api.?key/i.test(msg))) {
            return 'Tài khoản ElevenLabs hiện tại chưa bật Instant Voice Cloning (gói Free không hỗ trợ tạo giọng từ file). Bạn cần nâng cấp gói Starter trở lên hoặc chọn một giọng có sẵn trong tài khoản ElevenLabs ở mục "Chọn giọng sẵn có".';
        }
        if (code === 'invalid_api_key' || status === 401 || /invalid.*api.?key/i.test(msg)) {
            return 'ElevenLabs API Key không đúng hoặc đã hết hạn. Vui lòng kiểm tra lại Key (bắt đầu bằng sk_ có dấu gạch dưới).';
        }
        if (code === 'voice_limit_reached' || /voice.?limit/i.test(msg)) {
            return 'Tài khoản ElevenLabs đã đầy số lượng giọng nhân bản. Hãy xóa bớt giọng cũ trên elevenlabs.io hoặc chọn giọng sẵn có trong danh sách.';
        }
        if (code === 'quota_exceeded' || /quota|character.*limit|insufficient.*credit/i.test(msg)) {
            return 'Tài khoản ElevenLabs đã hết ký tự (credits).';
        }
        return msg || ('Lỗi ElevenLabs (HTTP ' + status + ').');
    }

    function switchAllVoicesToLocalTransfer(clearElKey = false) {
        const c = C();
        let count = 0;
        if (c) {
            c.vmode = 'local-transfer';
            count++;
            if (Array.isArray(c.subAIs)) {
                c.subAIs.forEach(s => {
                    if (!s) return;
                    s.vmode = 'local-transfer';
                    count++;
                });
            }
        }
        if (clearElKey) {
            try { localStorage.removeItem('ptv_el_key'); } catch (e) { }
        }
        save();
        return count;
    }

    async function parseElFetchError(resp) {
        let code = '', msg = '';
        try {
            const j = await resp.json();
            if (j && j.detail && typeof j.detail === 'object') {
                code = j.detail.status || '';
                msg = j.detail.message || '';
            } else if (j && typeof j.detail === 'string') {
                msg = j.detail;
            } else if (j && j.message) {
                code = j.status || '';
                msg = j.message;
            }
        } catch (e) { }
        return translateElevenLabsError(resp.status, code, msg);
    }

    async function checkElevenLabsAccount(apiKey) {
        const key = (apiKey !== undefined ? apiKey : (localStorage.getItem('ptv_el_key') || '')).trim();
        const prefixErr = validateElKeyPrefix(key);
        if (prefixErr) return { ok: false, message: prefixErr };
        const useProxy = true;
        if (useProxy) {
            try {
                const r = await fetch(apiUrl('/api/el/status'), { headers: { 'xi-api-key': key }, cache: 'no-store' });
                if (r.status !== 404) {
                    const j = await r.json().catch(() => ({}));
                    if (!r.ok || !j.ok) {
                        return { ok: false, message: translateElevenLabsError(r.status, j.status, j.message) };
                    }
                    try { localStorage.setItem('ptv_el_voices', JSON.stringify(j.voices || [])); } catch (e) { }
                    return j;
                }
            } catch (e) { }
        }
        // Fallback gọi trực tiếp ElevenLabs (nếu mở bằng file:// hoặc server cũ chưa restart)
        try {
            const rSub = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': key } });
            if (!rSub.ok) return { ok: false, message: await parseElFetchError(rSub) };
            const sub = await rSub.json();
            const rV = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
            const voices = [];
            if (rV.ok) {
                const vj = await rV.json();
                (vj.voices || []).forEach(v => voices.push({ voice_id: v.voice_id, name: v.name, category: v.category || '' }));
            }
            try { localStorage.setItem('ptv_el_voices', JSON.stringify(voices)); } catch (e) { }
            return {
                ok: true,
                tier: sub.tier || '',
                character_count: sub.character_count || 0,
                character_limit: sub.character_limit || 0,
                can_use_instant_voice_cloning: !!sub.can_use_instant_voice_cloning,
                voice_slots_used: sub.voice_slots_used || 0,
                voice_limit: sub.voice_limit || 0,
                voices
            };
        } catch (e) {
            return { ok: false, message: 'Không kết nối được ElevenLabs: ' + (e.message || e) };
        }
    }

    async function cloneVoiceOnElevenLabs(key, rec, targetName) {
        const safeName = ('PTV_' + (targetName || 'AI')).slice(0, 32);
        const useProxy = true;
        if (useProxy) {
            try {
                const r = await fetch(apiUrl('/api/el/voices/add'), {
                    method: 'POST',
                    headers: {
                        'xi-api-key': key,
                        'X-Voice-Name': encodeURIComponent(safeName),
                        'X-Voice-Filename': encodeURIComponent(rec.name || 'sample.mp3'),
                        'Content-Type': rec.type || 'application/octet-stream'
                    },
                    body: rec.blob
                });
                if (r.status !== 404) {
                    if (!r.ok) throw new Error(await parseElFetchError(r));
                    const j = await r.json();
                    if (!j.voice_id) throw new Error('ElevenLabs không trả về voice_id.');
                    return j.voice_id;
                }
            } catch (e) {
                if (e && e.message && !/failed to fetch|networkerror/i.test(e.message)) throw e;
            }
        }
        const fd = new FormData();
        fd.append('name', safeName);
        fd.append('remove_background_noise', 'true');
        fd.append('files', rec.blob, rec.name || 'voice.mp3');
        const r = await fetch('https://api.elevenlabs.io/v1/voices/add', { method: 'POST', headers: { 'xi-api-key': key }, body: fd });
        if (!r.ok) throw new Error(await parseElFetchError(r));
        const j = await r.json();
        if (!j.voice_id) throw new Error('ElevenLabs không trả về voice_id.');
        return j.voice_id;
    }

    async function synthesizeElevenLabsCached(clean, voiceId, key, prosody) {
        const useEmo = C().emotionProsody !== false;
        const emoTag = (prosody && useEmo) ? simpleTextHash(prosody.emotion) : 'std';
        const cacheKey = `elcache_${voiceId}_${emoTag}_${simpleTextHash(clean)}`;
        const cached = await getVoiceFile(cacheKey);
        if (cached && cached.blob && cached.blob.size > 200) {
            return { blob: cached.blob, fromCache: true };
        }

        const voiceSettings = (prosody && useEmo)
            ? {
                stability: Math.max(0.25, Math.min(0.75, prosody.elStability)),
                similarity_boost: 0.88,
                style: Math.max(0.25, Math.min(0.85, prosody.elStyle)),
                use_speaker_boost: true
            }
            : { stability: 0.48, similarity_boost: 0.88, style: 0.45, use_speaker_boost: true };

        const payload = JSON.stringify({
            text: clean,
            model_id: 'eleven_multilingual_v2',
            voice_settings: voiceSettings
        });

        let resp = null;
        const useProxy = true;
        if (useProxy) {
            try {
                const pr = await fetch(apiUrl('/api/el/tts/' + encodeURIComponent(voiceId)), {
                    method: 'POST',
                    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
                    body: payload
                });
                if (pr.status !== 404) resp = pr;
            } catch (e) { }
        }
        if (!resp) {
            resp = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voiceId), {
                method: 'POST',
                headers: { 'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' },
                body: payload
            });
        }
        if (!resp.ok) throw new Error(await parseElFetchError(resp));
        const blob = await resp.blob();
        if (!blob || blob.size < 200) throw new Error('ElevenLabs trả về âm thanh trống.');
        await saveVoiceFile(cacheKey, new File([blob], cacheKey + '.mp3', { type: 'audio/mpeg' }));
        rememberElCacheKey(cacheKey);
        return { blob, fromCache: false };
    }

    async function speakElevenLabs(clean, gen, rec, rate, pitch, vinfoEl, onProgress, prosody, vp) {
        const target = vp || C();
        const key = (localStorage.getItem('ptv_el_key') || '').trim();
        const prefixErr = validateElKeyPrefix(key);
        if (prefixErr) {
            const msg = '⚠️ ' + prefixErr;
            setVinfo(msg, vinfoEl);
            showToast(msg);
            return false;
        }
        try {
            if (!target.elVoiceId) {
                if (!rec || !rec.blob) {
                    const msg = '⚠️ Chưa có file giọng mẫu cho "' + (target.name || 'AI') + '" để nhân bản trên ElevenLabs.';
                    setVinfo(msg, vinfoEl);
                    showToast(msg);
                    return false;
                }
                setVinfo('⏳ Đang chuẩn hóa & gửi file giọng của "' + (target.name || 'AI') + '" lên ElevenLabs để nhân bản…', vinfoEl);
                const newVoiceId = await cloneVoiceOnElevenLabs(key, rec, target.name);
                target.elVoiceId = newVoiceId;
                save();
            }
            if (gen !== speakGen) return true;
            const emoTag = prosody ? ' • 🎭 ' + prosody.emotion : '';
            setVinfo('⏳ Đang tạo lời thoại 1:1 cho "' + (target.name || 'AI') + '"' + emoTag + '…', vinfoEl);
            const { blob, fromCache } = await synthesizeElevenLabsCached(clean, target.elVoiceId, key, prosody);
            if (gen !== speakGen) return true;
            const cacheBadge = fromCache ? ' (cache)' : '';
            setVinfo('🎙️ [' + (target.name || 'AI') + '] Đang đọc bằng giọng nhân bản ElevenLabs' + cacheBadge + emoTag, vinfoEl);
            // Giữ nguyên chất giọng thật (pitch = 1), chỉ biến thiên tốc độ nhẹ theo cảm xúc & cài đặt người dùng
            const playRate = Math.max(0.85, Math.min(1.22, rate));
            return await playLocalBlob(blob, gen, playRate, 1, onProgress);
        } catch (e) {
            const msg = '❌ ElevenLabs: ' + (e.message || e);
            setVinfo(msg, vinfoEl);
            showToast(msg);
            return false;
        }
    }

    const prefetchInflight = new Set();
    async function prefetchElevenLabsLine(text, vp, voiceKey, scriptLine) {
        try {
            const target = vp || C();
            if (sexOf(target) !== 'c' || (target.vmode || defaultVMode()) !== 'clone') return;
            const key = (localStorage.getItem('ptv_el_key') || '').trim();
            if (!key || !target.elVoiceId) return;
            const clean = String(text || '').replace(/\([^)]*\)/g, '').trim();
            if (!clean) return;
            const useProsody = C().emotionProsody !== false;
            const prosody = useProsody ? analyzeLineProsody(text, target, scriptLine || null) : null;
            const emoTag = (prosody && useProsody) ? simpleTextHash(prosody.emotion) : 'std';
            const cacheKey = `elcache_${target.elVoiceId}_${emoTag}_${simpleTextHash(clean)}`;
            if (prefetchInflight.has(cacheKey)) return;
            const cached = await getVoiceFile(cacheKey);
            if (cached && cached.blob) return;
            prefetchInflight.add(cacheKey);
            await synthesizeElevenLabsCached(clean, target.elVoiceId, key, prosody);
            prefetchInflight.delete(cacheKey);
        } catch (e) { }
    }

    function isTtsEnabled() {
        const cb = $('tts');
        if (cb) return cb.checked;
        return localStorage.getItem('ptv_tts_enabled') !== '0';
    }

    async function speak(text, opts = {}) {
        const clean = String(text || '').replace(/\([^)]*\)/g, '').trim();
        if (!clean) {
            if (opts.onEnd) opts.onEnd();
            return;
        }
        const onStart = opts.onStart;
        const onProgress = opts.onProgress;
        const onEnd = opts.onEnd;
        const vinfoEl = opts.vinfoEl;
        const vp = opts.voiceProfile || C();
        const voiceKey = opts.voiceKey || (vp === C() ? cid(vp) : subId(vp));

        hush();
        const gen = ++speakGen;
        currentSpeakEndCb = onEnd || null;
        if (onStart) onStart();

        const finish = (result = { ok: true, error: '' }) => {
            if (gen === speakGen) finishSpeakCallbacks(result);
        };

        const useProsody = C().emotionProsody !== false;
        const prosody = useProsody ? analyzeLineProsody(text, vp, opts.scriptLine || null) : null;
        lastProsody = prosody;
        const emoSuffix = prosody ? ` • 🎭 ${prosody.emotion}` : '';
        const whoPrefix = vp && vp.name ? `[${vp.name}] ` : '';

        if (!opts.forceSound && !isTtsEnabled()) {
            const dur = Math.max(1200, clean.length * 55);
            const t0 = Date.now();
            talkUntil = t0 + dur;
            clearSpeakProgress();
            speakProgressTimer = setInterval(() => {
                if (gen !== speakGen) { clearSpeakProgress(); return; }
                const p = Math.min(1, (Date.now() - t0) / dur);
                if (onProgress) onProgress(p);
                if (p >= 1) {
                    clearSpeakProgress();
                    talkUntil = 0;
                    lastTalk = Date.now();
                    finish();
                }
            }, 80);
            return;
        }

        const baseRate = +(vp.rate || 1), basePitch = +(vp.pitch || 1), sex = sexOf(vp);
        const rate = Math.max(0.6, Math.min(1.6, baseRate * (prosody ? prosody.rateMul : 1)));
        const pitch = Math.max(0.5, Math.min(1.8, basePitch * (prosody ? prosody.pitchMul : 1)));

        if (sex === 'c') {
            const mode = vp.vmode || defaultVMode();
            let rec = await getVoiceFile(voiceKey);
            if (gen !== speakGen) return;
            // Ở chế độ clone (ElevenLabs): nếu đã có elVoiceId thì vẫn đọc được ngay cả khi không cần nạp lại file cục bộ
            if (mode === 'clone') {
                if ((!rec || !rec.blob) && !vp.elVoiceId) {
                    const msg = whoPrefix + 'Chưa có file giọng mẫu hoặc giọng ElevenLabs. Hãy tải file giọng trong trang Thiết lập.';
                    setVinfo(msg, vinfoEl);
                    showToast(msg);
                    finish({ ok: false, error: msg });
                    return;
                }
                const elOk = await speakElevenLabs(clean, gen, rec, rate, pitch, vinfoEl, onProgress, prosody, vp);
                if (elOk || gen !== speakGen) { finish({ ok: !!elOk, error: elOk ? '' : 'ElevenLabs error' }); return; }
                // Fallback sang học giọng cục bộ VieNeu-TTS (chặn giọng AI lạ)
                if (rec && rec.blob) {
                    const lr = await speakLocalVoiceTransfer(clean, gen, rec, voiceKey, rate, pitch, vinfoEl, onProgress, prosody, vp, opts.rawText || text);
                    finish({ ok: !!(lr && lr.ok), error: (lr && lr.error) || '', aborted: !!(lr && lr.aborted) });
                    return;
                }
                finish({ ok: false, error: 'ElevenLabs không khả dụng và chưa có file giọng dự phòng.' });
                return;
            }
            if (mode === 'local-transfer') {
                // Nếu AI chính chưa có file giọng riêng nhưng có video huấn luyện, dùng luôn âm thanh từ video
                if ((!rec || !rec.blob) && vp === C()) {
                    const vrec = await getVoiceFile('vid_' + cid(vp));
                    if (vrec && vrec.blob) rec = vrec;
                }
                if (gen !== speakGen) return;
                if ((!rec || !rec.blob) && !serverEnrolledKeys.has(voiceKey)) {
                    const msg = `⚠️ ${whoPrefix}Chưa có file giọng mẫu để nhân bản VieNeu-TTS — đã chặn giọng AI lạ.`;
                    setVinfo(msg, vinfoEl);
                    showToast(msg);
                    finish({ ok: false, error: msg });
                    return;
                }
                // KHÓA CỨNG: tuyệt đối không rơi xuống Google Translate / speechSynthesis khi dùng VieNeu-TTS
                const lr = await speakLocalVoiceTransfer(clean, gen, rec, voiceKey, rate, pitch, vinfoEl, onProgress, prosody, vp, opts.rawText || text);
                finish({ ok: !!(lr && lr.ok), error: (lr && lr.error) || '', aborted: !!(lr && lr.aborted) });
                return;
            }
            if (!rec || !rec.blob) {
                const msg = whoPrefix + 'Chưa có file giọng nói. Hãy tải file giọng trong trang Thiết lập.';
                setVinfo(msg, vinfoEl);
                finish({ ok: false, error: msg });
                return;
            }
            if (mode === 'play') {
                setVinfo(whoPrefix + 'Đang phát nguyên file giọng gốc: ' + rec.name + emoSuffix, vinfoEl);
                const ok = await playLocalBlob(rec.blob, gen, rate, pitch, onProgress);
                if (!ok && gen === speakGen) setVinfo('Không phát được file âm thanh này. Hãy thử định dạng .mp3 hoặc .wav.', vinfoEl);
                finish({ ok: !!ok, error: ok ? '' : 'Không phát được file âm thanh gốc.' });
                return;
            }
            // Mặc định: Học chất giọng, tông, nhịp nói & âm sắc EQ từ file mẫu để đọc đúng lời thoại kịch bản + cảm xúc
            const m = vp.vmeta || { sex: 'f', pitch: 1, paceRate: 1, eqLow: 0, eqMid: 0, eqHigh: 0 };
            const mp = Math.max(0.6, Math.min(1.8, (m.pitch || 1) * pitch));
            const mr = Math.max(0.65, Math.min(1.55, (m.paceRate || 1) * rate));
            const eqProfile = {
                eqLow: (m.eqLow || 0) + (m.sex === 'm' ? 2.2 : 0),
                eqMid: (m.eqMid || 0),
                eqHigh: (m.eqHigh || 0) + (m.sex === 'm' ? -1.4 : 0)
            };
            const hzTxt = m.hz ? ` (~${m.hz} Hz)` : '';
            const learnMsg = whoPrefix + `Đang nói theo chất giọng đã học từ "${rec.name}"${hzTxt}${emoSuffix}`;
            if (m.sex === 'f') {
                const { best } = findBestVoice('f');
                if (best && voiceScore(best) >= 4) {
                    setVinfo(learnMsg + ' • ' + best.name, vinfoEl);
                    speakTTS(clean, best, mp, mr, gen, onProgress, finish, useProsody);
                    return;
                }
                const ok = await speakOnlineFemale(clean, gen, mr, mp, learnMsg, vinfoEl, onProgress, eqProfile, useProsody);
                if (ok || gen !== speakGen) { finish(); return; }
                if (best) {
                    setVinfo(learnMsg + ' • ' + best.name, vinfoEl);
                    speakTTS(clean, best, mp, mr, gen, onProgress, finish, useProsody);
                    return;
                }
            } else {
                const { vi, best } = findBestVoice('m');
                if (best && voiceScore(best) >= 4) {
                    setVinfo(learnMsg + ' • ' + best.name, vinfoEl);
                    speakTTS(clean, best, mp, mr, gen, onProgress, finish, useProsody);
                    return;
                }
                const malePitch = Math.max(0.55, mp * 0.62);
                const okM = await speakOnlineFemale(clean, gen, mr, malePitch, learnMsg, vinfoEl, onProgress, eqProfile, useProsody);
                if (okM || gen !== speakGen) { finish(); return; }
                if (best) {
                    setVinfo(learnMsg + ' • ' + best.name, vinfoEl);
                    speakTTS(clean, best, mp, mr, gen, onProgress, finish, useProsody);
                    return;
                }
                if (vi[0]) {
                    setVinfo(learnMsg + ' • ' + vi[0].name, vinfoEl);
                    speakTTS(clean, vi[0], Math.max(0.5, mp * 0.68), mr, gen, onProgress, finish, useProsody);
                    return;
                }
            }
        }

        if (vp.vn === ONLINE_VI_F) {
            const ok = await speakOnlineFemale(clean, gen, rate, pitch, whoPrefix + 'Đang đọc bằng: Giọng nữ tiếng Việt (Trực tuyến)' + emoSuffix, vinfoEl, onProgress);
            if (ok || gen !== speakGen) { finish(); return; }
        }

        const { all, vi, best } = findBestVoice(sex === 'm' ? 'm' : 'f');
        const manual = vp.vn && vp.vn !== ONLINE_VI_F ? all.find(v => v.name === vp.vn) : null;

        if (manual) {
            setVinfo(whoPrefix + 'Đang đọc bằng: ' + manual.name + emoSuffix, vinfoEl);
            speakTTS(clean, manual, pitch, rate, gen, onProgress, finish, useProsody);
            return;
        }

        if (sex !== 'm') {
            if (best) {
                setVinfo(whoPrefix + 'Đang đọc bằng giọng nữ: ' + best.name + emoSuffix, vinfoEl);
                speakTTS(clean, best, pitch, rate, gen, onProgress, finish, useProsody);
                return;
            }
            const ok = await speakOnlineFemale(clean, gen, rate, pitch, whoPrefix + 'Đang đọc bằng: Giọng nữ tiếng Việt (Trực tuyến)' + emoSuffix, vinfoEl, onProgress);
            if (ok || gen !== speakGen) { finish(); return; }
            const anyFemale = all.find(v => guessVoiceGender(v) === 'f');
            setVinfo('Không tải được giọng nữ trực tuyến. Hãy mở bằng Microsoft Edge hoặc tải file giọng ở trang Thiết lập.', vinfoEl);
            if (anyFemale) {
                speakTTS(clean, anyFemale, Math.min(1.5, pitch * 1.05), rate, gen, onProgress, finish, useProsody);
                return;
            }
            finish();
            return;
        }

        if (best) {
            setVinfo(whoPrefix + 'Đang đọc bằng giọng nam: ' + best.name + emoSuffix, vinfoEl);
            speakTTS(clean, best, pitch, rate, gen, onProgress, finish, useProsody);
            return;
        }
        if (vi[0]) {
            setVinfo(whoPrefix + 'Đang đọc bằng: ' + vi[0].name + ' (đã hạ tông sang giọng nam)' + emoSuffix, vinfoEl);
            speakTTS(clean, vi[0], Math.max(0.5, pitch * 0.65), rate, gen, onProgress, finish, useProsody);
            return;
        }
        const okM = await speakOnlineFemale(clean, gen, rate, Math.max(0.5, pitch * 0.55), whoPrefix + 'Máy chưa có giọng nam tiếng Việt nên đang hạ trầm giọng trực tuyến' + emoSuffix, vinfoEl, onProgress);
        if (okM || gen !== speakGen) { finish(); return; }
        setVinfo('Máy chưa có giọng tiếng Việt. Hãy cài thêm giọng đọc hoặc tải file giọng.', vinfoEl);
        if (tts) speakTTS(clean, null, Math.max(0.5, pitch * 0.65), rate, gen, onProgress, finish, useProsody);
        else finish();
    }

    // ===========================
    // AI PROVIDER, METRICS & HEALTH/SPEED TEST
    // ===========================
    let claudeSample = null;
    function setClaudeSample(fn) { claudeSample = fn; }

    function getAIConfig() {
        const provider = localStorage.getItem('ptv_ai_provider') || 'auto';
        const key = (localStorage.getItem('ptv_ai_key') || '').trim();
        const model = (localStorage.getItem('ptv_ai_model') || '').trim();
        const url = (localStorage.getItem('ptv_ai_url') || '').trim();
        return { provider, key, model, url };
    }

    function resolveActiveBackend() {
        const cfg = getAIConfig();
        if (claudeSample && cfg.provider === 'auto') {
            return { kind: 'claude', label: 'Claude.ai (Tích hợp)', model: 'claude', configured: true };
        }
        if ((cfg.provider === 'gemini' || (cfg.provider === 'auto' && cfg.key.startsWith('AIza'))) && cfg.key) {
            return { kind: 'gemini', label: 'Google Gemini API', model: cfg.model || 'gemini-2.5-flash', configured: true };
        }
        if ((cfg.provider === 'openai' || (cfg.provider === 'auto' && cfg.key)) && (cfg.key || cfg.url)) {
            return { kind: 'openai', label: 'OpenAI / OpenRouter / Ollama', model: cfg.model || 'gpt-4o-mini', configured: true, url: cfg.url || 'https://api.openai.com/v1/chat/completions' };
        }
        return { kind: 'local', label: 'Đối diễn cục bộ (theo kịch bản)', model: 'local-engine', configured: false };
    }

    function getReplyDelaySec() {
        const raw = parseFloat(localStorage.getItem('ptv_reply_delay') || '1');
        return isFinite(raw) ? Math.max(0.2, Math.min(4, raw)) : 1;
    }

    function getReplyDelayMs() {
        return Math.round(getReplyDelaySec() * 1000);
    }

    function loadAIMetrics() {
        try {
            const m = JSON.parse(localStorage.getItem('ptv_ai_metrics') || '{}');
            if (!Array.isArray(m.history)) m.history = [];
            return m;
        } catch (e) {
            return { lastCheck: null, history: [] };
        }
    }

    function recordAIMetric(entry) {
        const m = loadAIMetrics();
        const rec = Object.assign({ at: Date.now() }, entry);
        if (rec.source === 'check') m.lastCheck = rec;
        m.history.unshift(rec);
        m.history = m.history.slice(0, 20);
        try { localStorage.setItem('ptv_ai_metrics', JSON.stringify(m)); } catch (e) { }
        return m;
    }

    function clearAIMetrics() {
        const empty = { lastCheck: null, history: [] };
        try { localStorage.setItem('ptv_ai_metrics', JSON.stringify(empty)); } catch (e) { }
        return empty;
    }

    function classifySpeed(ms) {
        if (ms == null || !isFinite(ms)) return { text: 'Chưa đo', cls: '' };
        if (ms < 800) return { text: '⚡ Rất nhanh', cls: 'ok' };
        if (ms < 2200) return { text: '✅ Nhanh', cls: 'ok' };
        if (ms < 4500) return { text: '🟡 Trung bình', cls: 'warn' };
        return { text: '🐢 Chậm', cls: 'err' };
    }

    function formatLatency(ms) {
        if (ms == null || !isFinite(ms)) return '—';
        if (ms < 1000) return Math.round(ms) + ' ms (' + (ms / 1000).toFixed(2) + 's)';
        return (ms / 1000).toFixed(2) + ' giây (' + Math.round(ms) + ' ms)';
    }

    async function checkLocalSttStatus() {
        try {
            const t0 = performance.now();
            const r = await fetch(apiUrl('/api/stt/status'), { cache: 'no-store' });
            const ms = Math.round(performance.now() - t0);
            if (!r.ok) return { available: false, ready: false, loading: false, ms, error: 'HTTP ' + r.status };
            const j = await r.json();
            return Object.assign({ ms }, j);
        } catch (e) {
            return { available: false, ready: false, loading: false, error: 'Server cục bộ chưa chạy (http://127.0.0.1:8765)' };
        }
    }

    async function checkStageReadiness(c = C()) {
        const [aiRes, vnRes] = await Promise.all([
            checkAIHealthAndSpeed(),
            checkLocalVoiceStatus(),
            getServerVoiceProfiles()
        ]);
        const target = c || C();
        const lines = target ? getScriptLines(target, S.actor) : [];
        const seen = new Set();
        const castList = [];
        const pushCast = (vp, vk, label, allowVid) => {
            if (!vp || seen.has(vk)) return;
            seen.add(vk);
            castList.push({ vp, vk, label, allowVid });
        };
        if (target) {
            pushCast(target, cid(target), target.name || 'AI chính', true);
            lines.forEach(ln => {
                const res = resolveVoiceProfileForLine(target, ln);
                pushCast(res.profile, res.voiceKey, res.label, res.kind === 'main');
            });
        }
        let castReady = 0;
        const missingVoiceRoles = [];
        for (const item of castList) {
            if (sexOf(item.vp) !== 'c' || (item.vp.vmode || defaultVMode()) !== 'local-transfer') {
                castReady++;
                continue;
            }
            let rec = await getVoiceFile(item.vk);
            if ((!rec || !rec.blob) && item.allowVid) rec = await getVoiceFile('vid_' + cid(target));
            if ((rec && rec.blob) || serverEnrolledKeys.has(item.vk)) {
                castReady++;
            } else {
                missingVoiceRoles.push(item.label);
            }
        }
        const ttsEnabled = isTtsEnabled();
        const parts = [];
        parts.push(aiRes && aiRes.ok ? `AI diễn: OK (${aiRes.ms}ms)` : `AI diễn: LỖI`);
        parts.push(vnRes && vnRes.available ? (vnRes.vieneu_ready ? 'VieNeu-TTS: Sẵn sàng 48kHz' : (vnRes.vieneu_loading ? 'VieNeu-TTS: Đang nạp…' : 'VieNeu-TTS: Lỗi')) : 'VieNeu-TTS: Chưa bật server');
        parts.push(`Giọng vai: ${castReady}/${castList.length}` + (missingVoiceRoles.length ? ` (thiếu: ${missingVoiceRoles.join(', ')})` : ''));
        if (!ttsEnabled) parts.push('Đang TẮT "Đọc to"');
        return {
            aiOk: !!(aiRes && aiRes.ok),
            aiStatus: (aiRes && aiRes.status) || 'error',
            aiMs: (aiRes && aiRes.ms) || 0,
            aiProvider: (aiRes && aiRes.provider) || '',
            voiceServerOk: !!(vnRes && vnRes.available),
            vieneuReady: !!(vnRes && vnRes.vieneu_ready),
            vieneuLoading: !!(vnRes && vnRes.vieneu_loading),
            vieneuError: (vnRes && vnRes.vieneu_error) || '',
            ttsEnabled,
            castTotal: castList.length,
            castReady,
            missingVoiceRoles,
            summary: parts.join(' • ')
        };
    }

    async function checkAIHealthAndSpeed() {
        const cfg = getAIConfig();
        const active = resolveActiveBackend();
        const ctl = new AbortController();
        const timeout = setTimeout(() => ctl.abort(), 15000);
        const t0 = performance.now();

        try {
            if (active.kind === 'claude' && claudeSample) {
                const r = await claudeSample('Trả lời đúng 1 từ: OK', { signal: ctl.signal, cache: false });
                const ms = Math.round(performance.now() - t0);
                clearTimeout(timeout);
                const out = (r && r.text ? r.text : '').trim();
                const res = {
                    ok: !!out,
                    status: out ? 'active' : 'error',
                    provider: active.label,
                    model: active.model,
                    ms,
                    source: 'check',
                    detail: out ? `AI đang hoạt động bình thường. Phản hồi mẫu: "${out.slice(0, 40)}"` : 'AI không trả về nội dung.'
                };
                recordAIMetric(res);
                return res;
            }

            if (active.kind === 'gemini') {
                const m = active.model;
                const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(cfg.key), {
                    method: 'POST',
                    signal: ctl.signal,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: 'Trả lời đúng 1 từ: OK' }] }],
                        generationConfig: { maxOutputTokens: 16, temperature: 0 }
                    })
                });
                const ms = Math.round(performance.now() - t0);
                clearTimeout(timeout);
                if (!r.ok) {
                    let errMsg = 'HTTP ' + r.status;
                    try {
                        const ej = await r.json();
                        if (ej && ej.error && ej.error.message) errMsg += ' — ' + ej.error.message;
                    } catch (e) { }
                    const res = { ok: false, status: 'error', provider: active.label, model: m, ms, source: 'check', detail: 'Kết nối Gemini thất bại: ' + errMsg };
                    recordAIMetric(res);
                    return res;
                }
                const j = await r.json();
                const out = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts
                    ? j.candidates[0].content.parts.map(p => p.text || '').join('').trim() : '';
                const res = {
                    ok: !!out,
                    status: out ? 'active' : 'error',
                    provider: active.label,
                    model: m,
                    ms,
                    source: 'check',
                    detail: out ? `Google Gemini đang hoạt động ổn định. Phản hồi thử: "${out.slice(0, 40)}"` : 'Gemini trả về rỗng.'
                };
                recordAIMetric(res);
                return res;
            }

            if (active.kind === 'openai') {
                const ep = active.url;
                const headers = { 'Content-Type': 'application/json' };
                if (cfg.key) headers['Authorization'] = 'Bearer ' + cfg.key;
                const r = await fetch(ep, {
                    method: 'POST',
                    signal: ctl.signal,
                    headers,
                    body: JSON.stringify({
                        model: active.model,
                        max_tokens: 16,
                        messages: [{ role: 'user', content: 'Trả lời đúng 1 từ: OK' }]
                    })
                });
                const ms = Math.round(performance.now() - t0);
                clearTimeout(timeout);
                if (!r.ok) {
                    let errMsg = 'HTTP ' + r.status;
                    try {
                        const ej = await r.json();
                        if (ej && ej.error && ej.error.message) errMsg += ' — ' + ej.error.message;
                    } catch (e) { }
                    const res = { ok: false, status: 'error', provider: active.label, model: active.model, ms, source: 'check', detail: 'Kết nối API thất bại: ' + errMsg };
                    recordAIMetric(res);
                    return res;
                }
                const j = await r.json();
                const out = j.choices && j.choices[0] && j.choices[0].message ? (j.choices[0].message.content || '').trim() : '';
                const res = {
                    ok: !!out,
                    status: out ? 'active' : 'error',
                    provider: active.label,
                    model: active.model,
                    ms,
                    source: 'check',
                    detail: out ? `API đang hoạt động ổn định. Phản hồi thử: "${out.slice(0, 40)}"` : 'API trả về nội dung rỗng.'
                };
                recordAIMetric(res);
                return res;
            }

            // Local roleplay engine check
            const sampleReply = localRoleplayReply(C(), 'Xin chào');
            const ms = Math.max(1, Math.round(performance.now() - t0));
            clearTimeout(timeout);
            const delayMs = getReplyDelayMs();
            const needsKeyWarn = (cfg.provider === 'gemini' || cfg.provider === 'openai') && !cfg.key && !cfg.url;
            const res = {
                ok: true,
                status: needsKeyWarn ? 'local_fallback' : 'local',
                provider: active.label,
                model: active.model,
                ms,
                delayMs,
                source: 'check',
                detail: needsKeyWarn
                    ? `Bạn đang chọn ${cfg.provider.toUpperCase()} nhưng chưa nhập API Key nên hệ thống tạm chạy Đối diễn cục bộ (xử lý ${ms} ms + độ trễ đối đáp ${(delayMs / 1000).toFixed(1)}s).`
                    : `Bộ đối diễn cục bộ đang hoạt động (tính toán ${ms} ms + nhịp trễ đối đáp ${(delayMs / 1000).toFixed(1)}s). Thử câu mẫu: "${sampleReply.slice(0, 60)}"`
            };
            recordAIMetric(res);
            return res;
        } catch (e) {
            clearTimeout(timeout);
            const ms = Math.round(performance.now() - t0);
            const isTimeout = e && e.name === 'AbortError';
            const res = {
                ok: false,
                status: 'error',
                provider: active.label,
                model: active.model,
                ms,
                source: 'check',
                detail: isTimeout ? 'Quá thời gian chờ (15 giây) — AI không phản hồi.' : ('Không kết nối được AI: ' + (e.message || e))
            };
            recordAIMetric(res);
            return res;
        }
    }

    function localRoleplayReply(c, userText, scriptPlan) {
        // 1. Nếu có kịch bản mẫu và còn câu tiếp theo -> đi ĐÚNG trình tự kịch bản!
        if (scriptPlan && scriptPlan.hasScript && scriptPlan.expectedAiLine) {
            return scriptPlan.expectedAiLine.text;
        }
        if (scriptPlan && scriptPlan.hasScript && scriptPlan.finished && c.scopeLock) {
            return '(Kết thúc phạm vi Lớp I và Lớp II — bấm "Về đầu kịch bản" hoặc "Diễn lại từ đầu" để tập lại hai lớp này.)';
        }
        const recentAI = new Set((c.log || []).filter(t => t.ai).slice(-6).map(t => t.text.trim()));
        const low = (userText || '').toLowerCase();
        const actorLow = (S.actor || '').toLowerCase();
        const isChild = !actorLow || /con|gái|trai/.test(actorLow);
        const isMom = isChild && /xưng mẹ|gọi con|mẹ/i.test((c.voice || '') + ' ' + (c.bio || ''));
        const self = isMom ? 'mẹ' : 'tôi', you = isMom ? 'con' : (S.actor ? 'bác' : 'bạn');
        const pickFresh = arr => arr.find(x => !recentAI.has(x)) || arr[Math.floor(Math.random() * arr.length)];

        if (/chào|về rồi|có nhà|mẹ ơi|anh ơi|em ơi|bác ơi|cô ơi|chú ơi/.test(low)) {
            return pickFresh(isMom
                ? ['(Khựng lại một nhịp, đặt vội kéo xuống) Về rồi đấy à? Trời khuya thế này sao không báo trước, trong bếp vẫn còn nồi canh nóng đấy.', '(Nhìn thoáng qua rồi cúi xuống gấp vải) Đứng ngoài cửa làm gì, vào nhà đi. Đường xa chắc mệt rồi, ăn gì chưa?']
                : ['(Ngẩng lên mỉm cười nhẹ) Chào ' + (S.actor || 'bạn') + '! Mời vào nhà ngồi chơi chút đã.', '(Đặt đồ xuống, gật đầu chào) Ồ, chào ' + (S.actor || 'bạn') + '. Có chuyện gì mà ghé sang thế?']);
        }
        if (/xin lỗi|lỗi|sai rồi|tha thứ/.test(low)) {
            return pickFresh(isMom
                ? ['(Thở dài nhẹ, tránh ánh mắt) Thôi, chuyện qua rồi nhắc lại làm gì. ' + you.charAt(0).toUpperCase() + you.slice(1) + ' cứ giữ sức khỏe là được, ra rửa mặt rồi ăn miếng cơm đi.', '(Lắc đầu khẽ) Không cần xin lỗi đâu. Về được đến nhà là tốt rồi, ngồi xuống nghỉ chút đi.']
                : ['(Im lặng một giây) Thôi, đừng nói lời xin lỗi vội. Điều ' + self + ' cần biết bây giờ là ' + you + ' thật sự nghĩ gì.', '(Thở nhẹ) Chuyện đã qua thì cho qua, miễn là lần này ' + you + ' nói thật lòng.']);
        }
        if (/nhớ|thương|yêu|khóc|buồn/.test(low)) {
            return pickFresh(isMom
                ? ['(Quay mặt đi, giọng hơi chùng xuống) Nói linh tinh gì thế… Lớn đầu rồi còn sướt mướt. Để mẹ đi hâm lại bát canh cho nóng.', '(Khẽ hắng giọng giấu xúc động) Thôi đừng nói chuyện đó nữa. Ở nhà còn bao nhiêu việc, tối nay ngủ lại đây đi đã.']
                : ['(Ánh mắt dịu lại) Nghe ' + you + ' nói vậy, lòng ' + self + ' cũng không yên chút nào. Cứ ngồi đây thêm lát nữa đi.', '(Chậm rãi gật đầu) ' + self.charAt(0).toUpperCase() + self.slice(1) + ' hiểu mà. Đừng cố giấu cảm xúc nữa, cứ nói hết ra đi.']);
        }
        if (/ăn|cơm|canh|đói|nước|uống|đồ ăn/.test(low)) {
            return pickFresh(isMom
                ? ['(Đứng dậy đi về phía bếp) Đấy, biết ngay mà. Ngồi yên đấy, mẹ múc cơm với canh nóng ra ngay, toàn món con thích hồi trước.', 'Gầy đi trông thấy đấy. Ăn cho đàng hoàng vào, ở ngoài cứ ăn uống qua loa thế à?']
                : ['(Cười nhẹ, đứng dậy vào bếp) Trong bếp vẫn còn nồi canh nóng với ít đồ ăn đấy, ngồi chờ tôi lấy ra nhé.', 'Có đấy, nhà lúc nào cũng có sẵn ít đồ ăn với ấm trà nóng. Ngồi xuống đi tôi lấy cho.']);
        }
        if (/bán|tiệm|tiền|nợ|khó khăn|chuyện gì|giấu/.test(low)) {
            return pickFresh(isMom
                ? ['(Tay hơi khựng lại, cố tỏ ra bình thản) Có chuyện gì đâu mà giấu… Chuyện của người lớn, con mới về đừng hỏi linh tinh cho mệt đầu.', '(Cúi mặt xếp lại thước vải) Tiệm vẫn mở bình thường thôi. Con cứ lo việc của con đi, đừng bận tâm chuyện ở nhà.']
                : ['(Nheo mắt dè chừng) Sao tự dưng ' + you + ' lại hỏi chuyện đó? Mọi thứ không đơn giản như ' + you + ' nghĩ đâu.', '(Ngừng lại một chút) Chuyện này ' + self + ' chưa muốn nói bây giờ, nhưng nếu ' + you + ' đã hỏi thì nghe cho kỹ…']);
        }
        if (/đi|tạm biệt|về đây|ngủ|muộn/.test(low)) {
            return pickFresh(isMom
                ? ['(Giọng hơi vội) Khuya thế này rồi còn đi đâu nữa? Ở lại ngủ một đêm đi, sáng mai hãy tính.', '(Nhìn ra ngoài cửa) Trời tối rồi, vội vàng cái gì. Cứ ở lại đây cho mẹ yên tâm đã.']
                : ['Khoan đã, đừng vội đi. Ta còn chưa nói xong chuyện chính mà.', 'Muộn rồi thật… nhưng trước khi đi, ' + you + ' chắc chắn với quyết định này chứ?']);
        }
        if (/cảm ơn|cám ơn/.test(low)) {
            return pickFresh(isMom
                ? ['(Khẽ phẩy tay) Khách sáo gì với mẹ. Ăn cho nóng đi.', 'Ơn huệ gì, lo giữ sức khỏe là mẹ mừng rồi.']
                : ['(Xua tay cười) Có gì đâu mà cảm ơn, hàng xóm láng giềng cả mà.', 'Không có chi đâu, cứ tự nhiên như ở nhà nhé.']);
        }
        if (/khỏe|sức khỏe|thời tiết|trời|nắng|mưa|lạnh|mệt/.test(low)) {
            return pickFresh(isMom
                ? ['Trời dạo này trở gió, mẹ vẫn bình thường thôi. Con đi đường có bị lạnh không?', '(Xoa nhẹ hai tay) Cũng tàm tạm, già rồi xương khớp hay nhức lúc trái gió thôi.']
                : ['Cũng tàm tạm thôi, dạo này trái gió trở trời nên hơi mỏi chút. Còn ' + (S.actor || 'bạn') + ' dạo này thế nào?', 'Cảm ơn hỏi thăm, tôi vẫn khỏe. Trời tối nay hơi se lạnh đấy nhỉ.']);
        }
        if (/vậy sao|thế à|thật không|thật à|ủa|hả|sao thế|sao vậy/.test(low)) {
            return pickFresh(isMom
                ? ['Ừ, thật đấy. Mẹ nói dối con làm gì, ngồi xuống đây mẹ kể cho nghe.', '(Gật đầu chậm rãi) Đúng thế đấy, mọi chuyện dạo này khác trước nhiều rồi.']
                : ['Ừ, thật đấy. Lúc đầu tôi cũng bất ngờ lắm.', '(Gật nhẹ) Đúng rồi, nghe qua thì tưởng đơn giản nhưng nghĩ kỹ lại nhiều chuyện lắm.']);
        }
        if (/làm gì|đang làm|bận không|rảnh không/.test(low)) {
            return pickFresh(isMom
                ? ['Mẹ đang dọn nốt mấy tấm vải rồi nghỉ. Con ngồi chơi đi, không bận đâu.', 'Cũng xong hết việc trong tiệm rồi, giờ chỉ còn dọn dẹp chút thôi.']
                : ['Tôi đang thu dọn nốt ít đồ đạc, cũng rảnh rồi. Có chuyện gì cứ nói đi.', 'Cũng vừa xong việc, đang tính pha ấm trà. Ngồi chơi một lát đã.']);
        }
        const exLines = (c.examples || '').split('\n').map(s => s.trim()).filter(s => s && !recentAI.has(s));
        if (exLines.length && (c.log || []).length <= 2) return exLines[0];
        const emo = c.temo ? '(' + c.temo.split(',')[0] + ') ' : '';
        return pickFresh(isMom
            ? [emo + 'Nói tiếp đi, mẹ vẫn đang nghe đây. Thế mấy năm nay sống ngoài đó có ổn không?', emo + '(Gật đầu khẽ) Ừ, rồi sao nữa? Con tính ở nhà được mấy hôm?', emo + '(Nhìn con một lúc) Thôi ngồi gần lại đây, kể mẹ nghe đầu đuôi xem nào.']
            : [emo + '(Gật đầu lắng nghe) Ừ, tôi nghe đây. Còn chuyện gì nữa không?', emo + '(Mỉm cười nhẹ) Nghe cũng hay đấy, kể thêm tôi nghe xem nào.', emo + 'Ra thế… Thế dạo này bên ' + (S.actor || 'bạn') + ' mọi việc vẫn ổn cả chứ?']);
    }

    async function askAI(prompt, c, userText, signal, onText, fromVoice, scriptPlan) {
        const cfg = getAIConfig();
        const active = resolveActiveBackend();
        const t0 = performance.now();

        try {
            if (active.kind === 'claude' && claudeSample) {
                const r = await claudeSample(prompt, { signal, cache: false, onText });
                const ms = Math.round(performance.now() - t0);
                recordAIMetric({ ok: true, status: 'active', provider: active.label, model: active.model, ms, source: 'live' });
                return { text: r.text, ms, provider: active.label };
            }
            if (active.kind === 'gemini') {
                const m = active.model;
                const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(cfg.key), {
                    method: 'POST', signal,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
                });
                if (!res.ok) throw new Error('Gemini API lỗi (HTTP ' + res.status + ')');
                const j = await res.json();
                const out = j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts
                    ? j.candidates[0].content.parts.map(p => p.text || '').join('').trim() : '';
                if (!out) throw new Error('Gemini không trả về lời thoại.');
                const ms = Math.round(performance.now() - t0);
                recordAIMetric({ ok: true, status: 'active', provider: active.label, model: m, ms, source: 'live' });
                return { text: out, ms, provider: active.label };
            }
            if (active.kind === 'openai') {
                const ep = active.url;
                const headers = { 'Content-Type': 'application/json' };
                if (cfg.key) headers['Authorization'] = 'Bearer ' + cfg.key;
                const res = await fetch(ep, {
                    method: 'POST', signal, headers,
                    body: JSON.stringify({ model: active.model, messages: [{ role: 'user', content: prompt }] })
                });
                if (!res.ok) throw new Error('API lỗi (HTTP ' + res.status + ')');
                const j = await res.json();
                const out = j.choices && j.choices[0] && j.choices[0].message ? (j.choices[0].message.content || '').trim() : '';
                if (!out) throw new Error('AI không trả về lời thoại.');
                const ms = Math.round(performance.now() - t0);
                recordAIMetric({ ok: true, status: 'active', provider: active.label, model: active.model, ms, source: 'live' });
                return { text: out, ms, provider: active.label };
            }
            // Local roleplay
            const waitMs = fromVoice ? 120 : getReplyDelayMs();
            await new Promise(r => setTimeout(r, waitMs));
            if (signal && signal.aborted) throw new DOMException('Aborted', 'AbortError');
            const out = localRoleplayReply(c, userText, scriptPlan);
            const ms = Math.round(performance.now() - t0);
            recordAIMetric({ ok: true, status: 'local', provider: active.label, model: active.model, ms, source: 'live' });
            return { text: out, ms, provider: active.label };
        } catch (e) {
            if (!e || e.name !== 'AbortError') {
                const ms = Math.round(performance.now() - t0);
                recordAIMetric({ ok: false, status: 'error', provider: active.label, model: active.model, ms, source: 'live', detail: e.message || String(e) });
            }
            throw e;
        }
    }

    function showToast(msg) {
        let t = $('ptv-toast');
        if (!t) {
            t = document.createElement('div');
            t.id = 'ptv-toast';
            t.className = 'toast';
            document.body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(t._timer);
        t._timer = setTimeout(() => t.classList.remove('show'), 2600);
    }

    window.PTV = {
        $, tts, ONLINE_VI_F, API_BASE, apiUrl,
        getState: () => S,
        reloadState,
        C, save, cid, subId, el,
        createEmptyChar, normalizeChar,
        createEmptySubAI, normalizeSubAI,
        findSubAIBySpeaker, resolveVoiceProfileForLine, buildSubProfileFromScript, extractMissingSubAIsFromScript,
        applyCuuTrungDaiToChar,
        stripAccents, tokenize, textOverlapScore,
        saveVoiceFile, getVoiceFile, delVoiceFile,
        getScriptLines, hasScript, planNextScriptTurn, findNextMainAiLine, scriptLineSimilarity, resolvePromptForMainAI, buildScriptSequencePrompt, buildTrainingContext,
        analyzeLineProsody, getLastProsody: () => lastProsody,
        analyzeVoiceFile, analyzeVideoProsody, parseDialogueFile,
        getActx, unlock, audioLevel, stopAudio, hush, talking,
        getLastTalk: () => lastTalk,
        setLastTalk: v => { lastTalk = v; },
        sexOf, guessVoiceGender, voiceScore, findBestVoice,
        speak, isTtsEnabled,
        learnVoiceOnServer, prefetchLocalVoiceLine, switchAllVoicesToLocalTransfer, checkLocalVoiceStatus,
        getServerVoiceProfiles, syncAllUploadedVoicesToServer, pretrainScriptVoicesOnServer,
        checkElevenLabsAccount, prefetchElevenLabsLine, clearElevenLabsCache,
        setClaudeSample, getAIConfig, resolveActiveBackend,
        getReplyDelaySec, getReplyDelayMs,
        loadAIMetrics, recordAIMetric, clearAIMetrics, classifySpeed, formatLatency,
        checkLocalSttStatus, checkAIHealthAndSpeed, checkStageReadiness,
        localRoleplayReply, askAI, showToast
    };
})();
