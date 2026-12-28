/*!
 * ja-saju.js — DayLuck 日本語版「韓国式サジュ（四柱推命）」「相性診断」レンダラー
 *  · 計算エンジンは ../../saju-pro.js (window.SajuPro) の pillars / chart / strength / yongshen /
 *    sinsal / months2027 / daewoon / timeBlocks をそのまま共有して、結果表示だけを日本語化。
 *  · 命式(四柱)・蔵干・十二運星・通変星(十神)・五行バランス・日主の性格・強さと用神
 *    ・2027年 丁未年の運勢・2027年月別ミニ運勢・10年大運・今日の運勢・神殺・総合運レポート
 *  · 相性診断: 二人の日主関係・五行の補完・十二支の相性・総合スコア
 *  ※ 娯楽・参考用の占いコンテンツです。
 */
(function () {
  'use strict';
  var G = (typeof window !== 'undefined') ? window : {};
  var DOC = (typeof document !== 'undefined') ? document : null;

  /* ── 基礎データ ─────────────────────────────────────────────── */
  var STEM_K = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var STEM_R = ['Dương Mộc', 'Âm Mộc', 'Dương Hỏa', 'Âm Hỏa', 'Dương Thổ', 'Âm Thổ', 'Dương Kim', 'Âm Kim', 'Dương Thủy', 'Âm Thủy'];
  var BR_K = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var BR_R = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  var EL_K = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['Năm', 'Tháng', 'Ngày', 'Giờ'];
  var POS_S = ['Chi năm', 'Chi tháng', 'Chi ngày', 'Chi giờ'];
  var HOURS_JA = ['Giờ Tý (23:30–01:29)', 'Giờ Sửu (01:30–03:29)', 'Giờ Dần (03:30–05:29)', 'Giờ Mão (05:30–07:29)', 'Giờ Thìn (07:30–09:29)', 'Giờ Tỵ (09:30–11:29)', 'Giờ Ngọ (11:30–13:29)', 'Giờ Mùi (13:30–15:29)', 'Giờ Thân (15:30–17:29)', 'Giờ Dậu (17:30–19:29)', 'Giờ Tuất (19:30–21:29)', 'Giờ Hợi (21:30–23:29)'];
  var SIGNS_JA = [[119, 'Ma Kết'], [218, 'Bảo Bình'], [320, 'Song Ngư'], [419, 'Bạch Dương'], [520, 'Kim Ngưu'], [621, 'Song Tử'], [722, 'Cự Giải'], [822, 'Sư Tử'], [922, 'Xử Nữ'], [1022, 'Thiên Bình'], [1121, 'Bọ Cạp'], [1221, 'Nhân Mã'], [1231, 'Ma Kết']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, 'Bản khí'], [8, 'Dư khí']], [[5, 'Bản khí'], [9, 'Trung khí'], [7, 'Dư khí']], [[0, 'Bản khí'], [2, 'Trung khí'], [4, 'Dư khí']], [[1, 'Bản khí'], [0, 'Dư khí']],
    [[4, 'Bản khí'], [9, 'Trung khí'], [1, 'Dư khí']], [[2, 'Bản khí'], [6, 'Trung khí'], [4, 'Dư khí']], [[3, 'Bản khí'], [5, 'Trung khí'], [2, 'Dư khí']], [[5, 'Bản khí'], [1, 'Trung khí'], [3, 'Dư khí']],
    [[6, 'Bản khí'], [8, 'Trung khí'], [4, 'Dư khí']], [[7, 'Bản khí'], [6, 'Dư khí']], [[4, 'Bản khí'], [3, 'Trung khí'], [7, 'Dư khí']], [[8, 'Bản khí'], [0, 'Trung khí'], [4, 'Dư khí']]
  ];
  var UNSEONG_JA = ['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vương', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['Tỷ Kiên', 'Kiếp Tài'], ['Thực Thần', 'Thương Quan'], ['Thiên Tài', 'Chính Tài'], ['Thất Sát', 'Chính Quan'], ['Thiên Ấn', 'Chính Ấn']];
    return names[rel][same ? 0 : 1];
  }
  function relation(a, b) { return mod(Math.floor(b / 2) - Math.floor(a / 2), 5); }
  function dayIdx(o) { return mod(54 + Math.round((Date.UTC(o.y, o.m - 1, o.d) - Date.UTC(2000, 0, 1)) / 864e5), 60); }
  function todayObj() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
  function dateKey(t) { return t.y + '-' + String(t.m).padStart(2, '0') + '-' + String(t.d).padStart(2, '0'); }
  function ageAt(o, t) { var a = t.y - o.y; if (t.m < o.m || (t.m === o.m && t.d < o.d)) a--; return a; }
  function zodiacJa(o) { var md = o.m * 100 + o.d, i; for (i = 0; i < SIGNS_JA.length; i++) if (md <= SIGNS_JA[i][0]) return SIGNS_JA[i][1]; return SIGNS_JA[SIGNS_JA.length - 1]; }

  /* ── 日本語テキスト ───────────────────────────────────────── */
  var DAY_JA = [
    'Giáp là cây cao vươn thẳng tới tận trời. Người khởi xướng bẩm sinh với tinh thần trách nhiệm mạnh, bạn thích tự mở đường hơn là chờ người khác công nhận. Học cách mềm dẻo mà không gãy sẽ giúp bạn vươn cao được lâu hơn.',
    'Ất là hoa hay dây leo uốn theo gió mà chẳng bao giờ đứt. Thế mạnh của bạn là khả năng thích ứng và sự tinh tế, bạn có tài tìm ra lối đi giữa lòng người. Bài học là: đừng đánh mất ý chí của mình khi hòa nhập.',
    'Bính là mặt trời chiếu giữa bầu trời. Rực rỡ và thẳng thắn, bạn có tài thu hút người khác. Sức nóng của bạn dâng lên nhanh, nên hãy giữ hơi ấm ấy đi đến tận cùng.',
    'Đinh là ngọn nến thắp sáng bóng đêm. Dịu dàng và tập trung sâu sắc, bạn nhận ra cả những thay đổi nhỏ. Đừng nén trong lòng — nói ra thành lời sẽ nhẹ nhõm hơn.',
    'Mậu là ngọn núi rộng lớn. Vững vàng và đáng tin, bạn hiếm khi dao động. Hãy mở lòng với ý kiến mới để đừng bị xem là cố chấp.',
    'Kỷ là đất ruộng nuôi cây. Thực tế và hào phóng, bạn chăm lo cho người khác rất chu đáo. Bạn hay ôm nỗi lo trong lòng, nên hãy đặt ra ranh giới rõ ràng.',
    'Canh là quặng cứng và sắt. Quyết đoán nhanh và trung thành, bạn phân biệt đúng sai rõ ràng. Làm dịu đi một chút ở cuối câu nói sẽ giúp bạn có thêm nhiều người theo.',
    'Tân là viên ngọc được mài giũa kỹ càng. Nhạy bén trong quan sát và khắt khe về chất lượng. Chìa khóa là đừng quá nghiêm khắc với chính mình.',
    'Nhâm là sông lớn và biển cả. Tư duy rộng mở và biết đọc dòng chảy. Hãy chọn một đích đến để năng lượng không tản ra khắp nơi.',
    'Quý là mưa xuân và sương sớm. Trực giác tốt và giàu đồng cảm, bạn thấm nhẹ vào lòng người. Bạn dễ chìm vào cảm xúc, nên ánh nắng và vận động là sức mạnh của bạn.'
  ];
  var DAY_BRIEF = ['Cây cao vươn thẳng — chủ động và trách nhiệm', 'Hoa và dây leo mềm mại — thích ứng và tinh tế', 'Mặt trời giữa bầu trời — rạng rỡ và thẳng thắn', 'Ngọn đèn trong đêm — dịu dàng và tập trung', 'Ngọn núi rộng lớn — vững vàng đáng tin', 'Đất nuôi cây — thực tế và ấm áp', 'Sắt cứng — quyết đoán và trung thành', 'Viên ngọc được mài giũa — tinh tế và chính xác', 'Sông lớn biển cả — thông thái và rộng mở', 'Mưa xuân sương sớm — trực giác và đồng cảm'];

  var LACK = [
    ['Chủ động', 'Đi dạo buổi sáng, cây cảnh trong nhà, màu xanh lá', 'Phương Đông'],
    ['Thể hiện và đam mê', 'Ánh nắng, nói ý tưởng thành lời, màu đỏ', 'Phương Nam'],
    ['Ổn định và trung tâm', 'Ăn uống điều độ, dọn dẹp, màu vàng · be', 'Trung tâm (giữa nhà hoặc văn phòng)'],
    ['Quyết định và theo đến cùng', 'Hoàn tất việc còn dở, buông bỏ đồ đạc, màu trắng', 'Phương Tây'],
    ['Linh hoạt và nghỉ ngơi', 'Ngủ đủ, đọc sách và chiêm nghiệm, màu đen · xanh navy', 'Phương Bắc']
  ];

  var STR_JA = { '신강': 'Vượng', '중화신강': 'Khá vượng', '중화': 'Cân bằng', '중화신약': 'Khá nhược', '신약': 'Nhược' };
  var STR_TEXT = {
    '신강': 'Lá số mạnh với nội lực bẩm sinh vững chắc. Bạn có sức bật để tự mở đường, và kết quả đẹp nhất đến khi năng lượng đó hướng ra ngoài — thể hiện, kinh doanh, tiền bạc. Chỉ cần đừng quá tin vào sức mình mà lao đi một mình: dễ xung đột với người khác và đuối sức.',
    '중화신강': 'Lá số có độ dễ chịu, gần cân bằng. Bạn biết khi nào nên tiến, khi nào nên lùi, nên vẫn vững vàng ngay cả ở những thời khắc lớn.',
    '중화': 'Lá số cân bằng với ngũ hành hài hòa. Không cực đoan và rất linh hoạt, bạn ứng phó được với mọi dòng chảy.',
    '중화신약': 'Lá số có năng lượng hơi mềm nhưng vẫn giữ được cân bằng. Thay vì ép mở rộng, phần thưởng lớn đến khi bạn tích lũy bền bỉ qua chuẩn bị và hợp tác.',
    '신약': 'Lá số dịu dàng, mảnh mai với năng lượng mềm. Sự nâng đỡ của người khác và việc học trở thành sức mạnh lớn; bạn tỏa sáng khi vun bồi nền tảng bên trong thay vì ép mở rộng.'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['Đồng hành · Tự lực', 'Sản xuất · Thể hiện', 'Tài lộc · Tiền bạc', 'Quan chức · Trách nhiệm', 'Ấn tinh · Học vấn'];
  var TODAY_JA = [
    ['Ngày khí chủ động và độc lập trỗi dậy. Đừng gánh một mình — hợp sức với bạn bè sẽ có kết quả tốt hơn.', 'Ngày cảm xúc thể hiện thẳng thắn. Tuy vậy tính tự khẳng định dễ tăng, nên hãy nghe người kia nói hết lời để gặp may.', 'Ngày hầu bao dễ mở. Hãy ghi chú các khoản chia tiền và vay mượn.', 'Năng lượng dồi dào — nên dễ làm quá sức. Giữ vận động ở khoảng 80% như thường lệ.', 'Chia vai còn lợi hơn tranh đua. Hôm nay tiến trước một bước thì dòng chảy sẽ theo sau.'],
    ['Ý tưởng và sự thể hiện tỏa sáng. Có ý gì hãy ghi lại ngay.', 'Lời nói hôm nay dễ có trọng lượng. Một câu nói hay có thể rút ngắn khoảng cách giữa hai người.', 'Tia cảm hứng có thể trở thành hạt giống thu nhập. Tuy vậy hãy coi chừng mua sắm bốc đồng.', 'Ngày nên hành động trong tinh thần phấn chấn. Chỉ lưu ý đừng nói hay ăn quá nhiều.', 'Tốt cho đề xuất, lập kế hoạch và đăng bài. Khi báo cáo cấp trên, hãy nói kết luận trước.'],
    ['Óc thực tế sắc bén hơn. Rà soát tiền và thời gian lãng phí sẽ thấy được khoản lời nhỏ.', 'Cùng nhau lên kế hoạch sẽ khơi được câu chuyện. Hãy đề nghị một ngày cụ thể.', 'Thu nhập và chi tiêu hôm nay dễ nhìn rõ. Rất hợp để rà soát chi phí cố định.', 'Lòng tham dễ len vào. Hãy giữ chừng mực trong ăn uống và nghỉ ngơi trước đã.', 'Ngày gây ấn tượng bằng con số. Kiểm tra báo giá và hóa đơn không sót một chi tiết.'],
    ['Nghĩa vụ lên hàng đầu hôm nay. Hoàn thành lần lượt từng việc sẽ tạo dựng niềm tin.', 'Ngày tốt cho một cuộc nói chuyện nghiêm túc. Giữ lời hứa mang lại cảm giác an tâm.', 'Các khoản chi bắt buộc nổi bật. Hãy kiểm tra thuế, bảo hiểm và hóa đơn.', 'Căng thẳng cao. Hãy thả lỏng vai và nghỉ sớm.', 'Ngày dễ được đánh giá. Báo cáo, cập nhật và tư vấn cần chỉn chu. Cũng tốt cho thi cử và thuyết trình.'],
    ['Học tập và nạp lại năng lượng tăng tốc. Gợi ý đến từ việc đọc và trò chuyện.', 'Dễ cảm nhận được sự tử tế. Đón nhận sự quan tâm một cách cởi mở sẽ làm bền chặt tình cảm.', 'Ngày nên học và chuẩn bị hơn là kiếm ngay — về sau sẽ được đền đáp. Hãy kiểm tra giấy tờ kỹ lưỡng.', 'Ngày tốt để chăm sóc thân và tâm. Ngủ sớm và nạp đầy năng lượng.', 'Rất hợp để học, lấy chứng chỉ và chuẩn bị tài liệu. Hãy hỏi ý kiến người đi trước hoặc chuyên gia.']
  ];
  var AREA_NAMES = ['Tổng quan', 'Tình duyên', 'Tài lộc', 'Sức khỏe', 'Công việc'];

  var YEAR_JA = [
    'Năm mà cả đồng minh lẫn đối thủ đều gia tăng. Nửa đầu năm, ý muốn tự lập hay bắt đầu việc mới lớn dần; nửa cuối hãy vạch rõ ranh giới giữa người và tiền. Hãy ghi điều khoản hợp tác ra giấy trắng mực đen. Nuôi dưỡng một việc dưới chính tên mình sẽ để lại mùa gặt lâu dài.',
    'Năm để thể hiện màu sắc của mình với thế giới. Làm ra sản phẩm rồi cho người xem sẽ có phản hồi. Nửa đầu thử nhiều thứ, nửa cuối thu hẹp về thứ được đón nhận. Lời nói và chữ viết mang đến cơ hội — nhưng cái miệng cũng dễ rước rắc rối.',
    'Năm tốt để thu hoạch thành quả thực tế. Các kênh thu nhập mở rộng còn chi tiêu cũng phình to. Nửa đầu tập trung vào kế hoạch và ngân sách, nửa cuối tập trung thu tiền. Gặp gỡ cũng gia tăng trong năm nay.',
    'Năm vị trí và trách nhiệm dễ thay đổi. Những thời khắc bị đánh giá — thăng chức, thi cử, thay đổi nơi làm — dễ xuất hiện. Nửa đầu chuẩn bị, nửa cuối chứng minh. Đẩy quá sức sẽ hụt hơi, nên hãy định sẵn ngày nghỉ.',
    'Năm giàu học hỏi và được nâng đỡ. Tiến bộ đến ở học tập, chứng chỉ, hợp đồng và nhà cửa. Nửa đầu củng cố nền tảng, nửa cuối sẽ có chỗ tỏa sáng. Khi suy nghĩ quá nhiều, một hành động nhỏ sẽ lấy lại cân bằng.'
  ];

  var MONTH_TXT = {
    '비견': 'Tháng giữ nhịp của riêng mình. Hãy thống nhất trước chi phí chung và phân vai để an tâm.',
    '겁재': 'Tháng xuất hiện khoản chi bất ngờ. Rà soát chi phí cố định và luôn chuẩn bị sẵn.',
    '식신': 'Tháng thế mạnh chuyển thành thu nhập. Hãy cho người ta thấy thứ bạn làm ra.',
    '상관': 'Tháng ý tưởng phá khuôn mẫu đánh trúng đích. Đừng để lời nói chạy trước hành động.',
    '편재': 'Tháng tiền và cơ hội biến động lớn. Đừng tham — hãy thử nhỏ.',
    '정재': 'Tháng tích lũy đều đặn. Rà soát chi tiêu sẽ làm phần lời vững hơn.',
    '편관': 'Áp lực cao và thành quả cũng cao. Hãy thu gọn ưu tiên xuống còn một.',
    '정관': 'Tháng tin tưởng và đánh giá. Hãy kiểm tra kỹ giấy tờ, hợp đồng và lời hứa.',
    '편인': 'Tháng suy nghĩ dễ phình to. Hãy thử bằng những thí nghiệm nhỏ.',
    '정인': 'Tháng học hỏi và nâng đỡ. Hãy cảm ơn những người đã chăm lo cho bạn.'
  };
  var SS_JA = { '비견': 'Tỷ Kiên', '겁재': 'Kiếp Tài', '식신': 'Thực Thần', '상관': 'Thương Quan', '편재': 'Thiên Tài', '정재': 'Chính Tài', '편관': 'Thất Sát', '정관': 'Chính Quan', '편인': 'Thiên Ấn', '정인': 'Chính Ấn' };
  var DW_TXT = {
    '비견': 'Đại vận độc lập lớn dần. Tốt để đi một mình hoặc dựng cờ riêng.',
    '겁재': 'Đại vận cạnh tranh và biến đổi. Biết ai là đồng minh thật thì tài sản được bảo toàn.',
    '식신': 'Đại vận tài năng và sự thể hiện nở rộ. Thứ bạn kiên trì làm sẽ trở thành tài sản.',
    '상관': 'Đại vận phá khung. Lời nói và ý tưởng mang lại danh tiếng — coi chừng va chạm.',
    '편재': 'Đại vận cơ hội và tầm với mở rộng. Thu nhập lớn và chi tiêu lớn cùng đến.',
    '정재': 'Đại vận tích lũy vững chắc. Nhà cửa, tài sản và tiết kiệm ổn định.',
    '편관': 'Đại vận áp lực và đặt cược lớn. Trách nhiệm tăng nhưng năng lực thật vẫn còn.',
    '정관': 'Đại vận danh dự và địa vị thăng tiến. Kỷ luật và chữ tín là vũ khí lớn nhất.',
    '편인': 'Đại vận trực giác và chuyên môn sâu hơn. Hợp khi đọc trước thay đổi và chuẩn bị.',
    '정인': 'Đại vận học hỏi và nâng đỡ. Thuận cho học tập, chứng chỉ và tăng trưởng đều.'
  };
  var TERM_JA = { '소한': 'Tiểu Hàn', '입춘': 'Lập Xuân', '경칩': 'Kinh Trập', '청명': 'Thanh Minh', '입하': 'Lập Hạ', '망종': 'Mang Chủng', '소서': 'Tiểu Thử', '입추': 'Lập Thu', '백로': 'Bạch Lộ', '한로': 'Hàn Lộ', '입동': 'Lập Đông', '대설': 'Đại Tuyết' };

  var SINSAL_JA = {
    '도화살': ['Đào Hoa tinh', 'Sức hút và khả năng thể hiện. Bạn tỏa sáng nơi ánh mắt hội tụ — sân khấu, nội dung, bán hàng.'],
    '역마살': ['Dịch Mã tinh', 'Năng lượng di chuyển và thay đổi. Hợp với du lịch, thương mại, logistics và công tác.'],
    '화개살': ['Hoa Cái tinh', 'Năng lượng học thuật, nghệ thuật và nội tâm. Bạn nổi bật ở lĩnh vực có thể tự mình đào sâu.'],
    '천을귀인': ['Thiên Ất quý nhân', 'Năng lượng quý nhân ra tay khi hoạn nạn — sao may mắn mở đường trong lúc nguy khốn.'],
    '문창귀인': ['Văn Xương tinh', 'Tài năng giấy tờ, thi cử, diễn đạt và lập kế hoạch. Bạn tạo kết quả bằng chữ viết và lời nói.'],
    '홍염살': ['Hồng Diễm tinh', 'Sức hút rực rỡ và óc cảm thụ. Mạnh ở diễn xuất, âm nhạc, thiết kế, dịch vụ — nơi cần sự tinh tế.'],
    '양인살': ['Dương Nhẫn tinh', 'Ý chí và lòng tự hào sắc như dao. Đưa vào chuyên môn — luật, y, sản xuất, thể thao — sẽ thành sức mạnh lớn.'],
    '백호대살': ['Bạch Hổ tinh', 'Sức mạnh bùng nổ và tính cạnh tranh. Bạn tỏa sáng dưới áp lực, nên an toàn, sức khỏe và tiết chế lời nói là chìa khóa.'],
    '괴강살': ['Lãnh Đạo tinh', 'Uy lực và sự quyết đoán — khí chất của người tự quyết việc lớn. Đừng để sự nhượng bộ đến muộn mà bị hiểu là lạnh lùng.']
  };
  var POS_MAP = { '년지': 'Chi năm', '월지': 'Chi tháng', '일지': 'Chi ngày', '시지': 'Chi giờ', '년주': 'Năm', '월주': 'Tháng', '일주': 'Ngày', '시주': 'Giờ' };

  var GUIDE = [
    { color: 'Xanh lá · Xanh ngọc (#3fbf7f)', dir: 'Phương Đông', time: 'Sáng 5–9 giờ', job: 'Giáo dục · Xuất bản · Lập kế hoạch · Dệt may · Nông nghiệp · Dược phẩm', habit: 'Đi dạo buổi sáng, giãn cơ, chăm cây, bắt đầu việc mới', food: 'Rau lá xanh, đồ chua, trà xanh, các loại hạt', people: 'Người dẫn dắt, thầy cô, đồng nghiệp; nhóm cùng học' },
    { color: 'Đỏ · Đỏ son · Tím (#ff4d5e)', dir: 'Phương Nam', time: 'Trưa 11–13 giờ', job: 'Phát thanh · PR · Marketing · Chiếu sáng · Ẩm thực · Thời trang · Nghệ thuật', habit: 'Tắm nắng, đưa suy nghĩ thành lời và viết ra, gặp gỡ mọi người', food: 'Đồ nướng, gia vị, ớt, rau quả đỏ', people: 'Người cùng tần số thể hiện với bạn, những buổi tụ tập sôi nổi' },
    { color: 'Vàng · Vàng đất · Be (#d9a441)', dir: 'Trung tâm (giữa nhà hoặc văn phòng)', time: 'Chiều 13–15 giờ', job: 'Bất động sản · Xây dựng · Nông nghiệp · Môi giới · Phân phối · Cung ứng · Công vụ', habit: 'Ăn uống điều độ, dọn dẹp, hòa giải giữa người với người', food: 'Ngũ cốc (gạo, lúa mì), củ, bí, táo tàu', people: 'Gia đình, bạn cũ, một cộng đồng ổn định' },
    { color: 'Trắng · Bạc · Xám (#d8d8e0)', dir: 'Phương Tây', time: 'Tối 17–19 giờ', job: 'Tài chính · Máy móc · Luật · Chính xác · Thể thao · Vũ khí · Cà phê', habit: 'Hoàn tất việc còn dở, buông bỏ đồ đạc, nói rõ ràng', food: 'Rau củ trắng (củ cải, lê, hành), đồ cay, nước lạnh', people: 'Hợp tác có kỷ luật, cố vấn thẳng thắn' },
    { color: 'Đen · Xanh navy · Xanh dương (#4a9bff)', dir: 'Phương Bắc', time: 'Đêm 21 giờ–1 giờ', job: 'Phân phối · Thương mại · Vận tải · Thủy sản · Tư vấn · Tri thức · AI', habit: 'Ngủ đủ, đọc và thiền, linh hoạt theo dòng chảy', food: 'Rong biển, đậu đen, cá; giữ muối vừa phải', people: 'Người có thể trò chuyện sâu sắc, nghỉ ngơi yên tĩnh' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['Sáng (5:00–12:00)', 'Chiều (12:00–18:00)', 'Tối (18:00–22:00)', 'Đêm (22:00–6:00)'];
  var TB_TXT = [
    'Thời điểm sức lực hồi phục — làm việc sâu một mình trôi chảy.',
    'Thời điểm thể hiện và nói năng — tốt cho gọi điện, thuyết trình, bán hàng.',
    'Thời điểm tiền bạc và việc thực tế chuyển động — tốt cho thanh toán, quyết toán, kiểm tra hợp đồng.',
    'Thời điểm kỷ luật và nghĩa vụ — tốt cho báo cáo, hạn chót, kế hoạch chính thức.',
    'Thời điểm học tập và nghỉ ngơi — tốt cho học, đọc và hồi phục.'
  ];
  var NICK = ['Người làm âm thầm mà nồng nhiệt', 'Người hòa giải dễ tính', 'Kẻ thách thức cưỡi sóng', 'Người gặt hái kiên nhẫn', 'Mặt trời soi sáng người khác', 'Nhà chiến lược sâu sắc', 'Nghệ nhân trung thành', 'Người dẫn đường sáng suốt'];

  var PAIR_JA = [
    'Mối quan hệ nhẹ nhàng, thân thiện giữa hai tính cách tương đồng. Hai bạn hiểu nhau không cần lời, nhưng khi cãi thì không ai chịu nhường. Phân vai rõ ràng thì sẽ thành một đội tuyệt vời.',
    'Bạn chăm sóc, dẫn dắt và dồn năng lượng vào mối quan hệ. Để người cho đi không kiệt sức, hãy nói lời cảm ơn thành tiếng với nhau.',
    'Bạn dẫn dắt mối quan hệ và biến nó thành sự thật. Sức hút rất rõ, cùng nhau lên kế hoạch sẽ bật ra sức mạnh. Bí quyết bền lâu là đừng ép họ theo ý mình.',
    'Họ kích thích và giúp bạn trưởng thành. Chừng nào còn sự tôn trọng thì họ là đồng minh mạnh — nhưng những lời chê chồng chất sẽ thành gánh nặng. Cứ nói rõ nỗi tổn thương nhỏ ngay khi phát sinh.',
    'Họ nâng đỡ bạn. Ở gần họ thấy an toàn và học được nhiều. Dựa vào họ bao nhiêu thì trả ơn bằng lời bấy nhiêu.'
  ];
  var COMP_JA = ['Cùng khí (ngang vai)', 'Sinh xuất (tiết ra)', 'Tài tinh (sử dụng)', 'Quan tinh (kỷ luật)', 'Ấn tinh (nâng đỡ)'];

  /* ── 地支の相性 ─────────────────────────────────────────── */
  function isYukhap(a, b) { var p = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]; return a !== b && p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isSamhap(a, b) { var g = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]]; return a !== b && g.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isHyeong(a, b) {
    var tri = [[2, 5, 8], [1, 10, 7]], i;
    for (i = 0; i < tri.length; i++) if (tri[i].indexOf(a) >= 0 && tri[i].indexOf(b) >= 0 && a !== b) return true;
    if ((a === 0 && b === 3) || (a === 3 && b === 0)) return true;
    if (a === b && [4, 6, 9, 11].indexOf(a) >= 0) return true;
    return false;
  }
  function isPa(a, b) { var p = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]]; return p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isHae(a, b) { var p = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]; return p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function branchRelJa(a, b) {
    var L = [], off = 0, hap = false, chung = false;
    if (a === b) { L.push('Cùng chi'); off += 4; }
    if (isYukhap(a, b)) { L.push('Lục Hợp'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('Tam Hợp'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('Xung'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('Hình'); off -= 8; }
    if (isPa(a, b)) { L.push('Phá'); off -= 6; }
    if (isHae(a, b)) { L.push('Hại'); off -= 4; }
    if (!L.length) L.push('Không hợp cũng không xung');
    return { labels: L, offset: off, hasHap: hap, hasChung: chung };
  }

  /* ── 小物 ─────────────────────────────────────────────── */
  function elbar(label, v, max, color) {
    var pct = max > 0 ? Math.round(v / max * 100) : 0;
    return '<div class="ja-elbar"><span style="color:' + color + ';font-weight:700">' + label + '</span><span class="mt"><i style="width:' + pct + '%;background:' + color + '"></i></span><b>' + (Math.round(v * 10) / 10) + '</b></div>';
  }
  function axis(label, v) {
    return '<div class="ja-axis"><span>' + label + '</span><span class="mt"><i style="width:' + v + '%"></i></span><b>' + v + '</b></div>';
  }
  function copyText(txt, btn) {
    function done(ok) {
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ Đã sao chép' : '⚠ Không thể sao chép'; setTimeout(function () { btn.textContent = old; }, 2400); }
    }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
    } else done(false);
  }

  /* ════════════════════════════════════════════════════════
     四柱推命レポート
     ════════════════════════════════════════════════════════ */
  function buildSaju(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Không tải được bộ tính toán. Vui lòng tải lại trang.</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : 'Không rõ giờ sinh';
    var gTxt = opt.gender === 'M' ? 'Nam' : opt.gender === 'F' ? 'Nữ' : 'Chưa chọn';
    var nameTxt = opt.name ? esc(opt.name) + '' : 'Bạn';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">BÁO CÁO SAJU · Vận mệnh Hàn Quốc (Tứ Trụ)</div>' +
      '<h3>' + nameTxt + ' — Biểu đồ Tứ Trụ</h3>' +
      '<p class="meta"><b>' + ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '</b> · sinh ngày ' + esc(hTxt) + ' · ' + gTxt + ' · ' + age + ' tuổi<br>' +
      'Chi con giáp <b>' + BR_K[P[0][2]] + ' năm (' + BR_R[P[0][2]] + ') tuổi con giáp</b> · Cung hoàng đạo <b>' + zodiacJa(ch.o) + '</b> · Trụ hôm nay <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>Nhật Chủ</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + ' · ' + EL_K[dEl] + ' năng lượng</small></div>' +
      '<div><span>Trụ ngày</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + ' · ' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>Sức lá số</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>Năng lượng Nhật Chủ ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">Nhật Chủ của bạn là "' + DAY_BRIEF[dStem] + '". Lấy năng lượng này làm trục, chúng tôi đọc ngũ hành và vận trình năm 2027.</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">Can</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? 'Nhật Chủ' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">Chi</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">Tàng</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>Biểu đồ Tứ Trụ <span class="pr-tag gold">' + cols + ' trụ · ' + cols * 2 + ' chữ</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">Trụ Năm đổi tại Lập Xuân, Trụ Tháng đổi theo từng tiết khí (tính chính xác theo kinh độ Mặt Trời). Dưới mỗi Can là quan hệ Thập Thần, dưới mỗi Chi là 12 vận Trường Sinh, còn tàng can là khí ẩn bên trong Chi (Bản khí · Trung khí · Dư khí).</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? 'Năng lượng Dương mạnh: bạn hành động trước và thể hiện ra ngoài. Dừng lại một nhịp trước khi quyết định sẽ giảm bớt sai sót.' : yin > yang + 1 ? 'Năng lượng Âm mạnh: bạn quan sát, kìm trong lòng rồi mới hành động. Khi suy nghĩ kéo dài, hãy bắt đầu bằng một việc nhỏ.' : 'Âm Dương cân bằng tốt — bạn biết cả lúc nên bước ra và lúc nên chờ đợi.';
    var daySec = '<div class="pr-sec"><h3>Tính cách Nhật Chủ <span class="pr-tag gold">' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + EL_K[dEl] + ' năng lượng</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">Âm-Dương: Dương ' + yang + ' · Âm ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + ' năng lượng mạnh nhất. ' + lows.map(function (i) { return EL_K[i] + ' đang ' + (p[i] > 0.3 ? 'thiếu nhẹ' : 'gần như không có trong lá số') + '. ' + LACK[i][0] + ' — nên chủ động bồi đắp. ' + LACK[i][1] + ' trợ lực nhất; phương hợp là ' + LACK[i][2] + '.'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>Cân bằng Ngũ Hành <span class="pr-tag gold">' + EL_K[hi] + ' mạnh nhất</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">Mức Mộc · Hỏa · Thổ · Kim · Thủy được tính theo trọng số của Can, Chi và tàng can (tổng ' + (Math.round(st.total * 10) / 10) + ').</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>Sức lá số &amp; Dụng thần <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' · Năng lượng Nhật Chủ ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>Sức Nhật Chủ</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">Dụng thần: ' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">Hỗ trợ: ' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">Kỵ: ' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">Dụng thần của bạn là năng lượng "' + EL_K[yong.yong] + '" — năng lượng đẩy vận may về phía trước khi bạn biết dùng nó. ' + EL_K[yong.hui] + ' năng lượng hỗ trợ nó như Hỷ thần, còn ' + EL_K[yong.gi] + ' năng lượng khi mạnh lên sẽ phá cân bằng, nên hãy giữ chừng mực. ' +
      (yong.strong ? 'Nhật Chủ của bạn vượng, nên càng hướng năng lượng có lợi ra bên ngoài thì vận may càng lưu chuyển.' : 'Nhật Chủ của bạn nghiêng về nhược, nên càng tiếp nhận năng lượng có lợi để cân bằng thì vận càng ổn định.') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>Năm 2027 Đinh Mùi (Hỏa Dê) <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">Trụ 2027 là Đinh Mùi. Với Nhật Chủ của bạn, Mùi (Dê) là "' + unseong(dStem, 7) + '". Lưu ý: năm đổi tại Lập Xuân (khoảng 4 tháng 2 năm 2027).</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + ' Tháng</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ Tốt nhất</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">Tiết khí: ' + esc(termJa) + ' · Tài ' + m.cats[0] + ' / Tình ' + m.cats[1] + ' / Sức khỏe ' + m.cats[2] + ' / Công việc ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>Dự báo mini 12 tháng năm 2027 <span class="pr-tag gold">12 tháng</span></h3><p class="sub" style="margin-top:0">Mỗi tháng, từ tiết khí này đến tiết khí sau, được chấm điểm theo mức Thập Thần phù hợp với dụng thần của bạn (trên 100).</p>' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '–' + d.age1 + ' tuổi</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">Bạn đang ở đây</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>Đại vận 10 năm <span class="pr-tag gold">' + (dw.fwd ? 'Thuận' : 'Nghịch') + ' · bắt đầu từ ' + dw.startAge + ' tuổi</span></h3>' +
      '<p class="sub" style="margin-top:0">Những đợt sóng vận mệnh lớn kéo dài 10 năm. Điểm cao là lúc nên ra tay; điểm thấp là lúc tích cóp sức.' + (dw.assumed ? ' Lưu ý: chưa chọn giới tính nên được tính theo Nam.' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + ': ' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' · hiện tại' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' · ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>Vận hạn hôm nay <span class="pr-tag gold">' + todayKey + ' · ' + todayGz + ' ngày · ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> điểm</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">Vận theo khung giờ</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">Gợi ý cải vận (Dụng thần: ' + EL_K[yong.yong] + ')</h3>' +
      '<div class="ja-advice">' +
      '<div>Màu may mắn<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>Phương hợp<b>' + esc(yg.dir) + '</b></div>' +
      '<div>Giờ tốt<b>' + esc(yg.time) + '</b></div>' +
      '<div>Số may mắn<b>' + luckNums + '</b></div>' +
      '<div>Công việc hợp<b>' + esc(yg.job) + '</b></div>' +
      '<div>Thói quen<b>' + esc(yg.habit) + '</b></div>' +
      '<div>Món ăn<b>' + esc(yg.food) + '</b></div>' +
      '<div>Người hợp<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">Cần tiết chế: quá nhiều năng lượng ' + EL_K[yong.gi] + ' (dùng quá mức ' + esc(gi.color.split(' (')[0]) + ', ở lâu về phía ' + esc(gi.dir) + ', quá nhiều ' + esc(gi.food) + ', mua sắm bốc đồng, caffeine đêm khuya).</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join(' · ');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + ' nằm ở đây</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">Không có sao nổi bật — lá số bình thường, ngay thẳng.</p>';
    var sinsalSec = '<div class="pr-sec"><h3>Các sao trong lá số <span class="pr-tag gold">' + sins.length + ' sao</span></h3>' + sinsHtml + '<p class="ja-note">Hãy đọc những ngôi sao này như gợi ý về thế mạnh — chúng không quyết định tốt hay xấu.</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['Tổng quan', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['Tình duyên', 'Tài lộc', 'Tài lộc', 'Sự nghiệp', 'Quan hệ', 'Học tập'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? 'Thuận gió mạnh nhất. Nếu bạn đang do dự, hôm nay là ngày nên tiến một bước.' : tScore >= 75 ? 'Dòng chảy suôn sẻ. Chỉ cần hoàn thành một việc trong danh sách là mức hài lòng đã lên.' : tScore >= 65 ? 'Dòng chảy bình yên. Giữ nhịp thường lệ là thu hoạch đã đủ đầy.' : tScore >= 55 ? 'Ngày nên nghỉ ngơi một chút và nạp lại. Đừng với quá xa; làm việc nhỏ thật cẩn thận.' : 'Ngày trôi chậm. Đừng ép — hãy dùng nó để chuẩn bị cho ngày mai.';
    var conclusion = tScore + ' điểm · Xếp loại ' + grade + '. ' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027 có vẻ như "' + YEAR_JA[yrRel].split('. ')[0] + '". Màu may mắn: ' + yg.color.split(' (')[0] + '; số may mắn: ' + luckNums + '. Hôm nay hãy lưu ý năng lượng ' + EL_K[yong.hui] + ' và thử một trong những việc này: ' + LACK[lows[0]][1].split(', ')[0] + ' — thử một việc là đủ.';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ Báo cáo Tổng vận · Ngày của bạn</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 điểm</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">"' + nick + '" — ' + EL_K[dEl] + ' Nhật Chủ · ' + (STR_JA[st.type] || st.type) + ' lá số</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">Cân bằng vận trên 7 lĩnh vực</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">Lưu ý: Báo cáo Tổng vận là điểm giải trí tính từ trụ hôm nay cùng Nhật Chủ và dụng thần của bạn. Với những quyết định lớn, hãy tin vào phán đoán của chính bạn.</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【Hồng Nguyệt Saju DayLuck · Tứ Trụ】\n' +
      (opt.name ? opt.name + ' — Biểu đồ Tứ Trụ\n' : '') +
      ch.o.y + '/' + ch.o.m + '/' + ch.o.d + ' · Nhật Chủ ' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + (STR_JA[st.type] || st.type) + '\n' +
      'Ngũ hành: ' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      'Dụng thần: ' + EL_K[yong.yong] + ' / Hỗ trợ: ' + EL_K[yong.hui] + '\n' +
      '2027 Đinh Mùi: ' + YEAR_JA[yrRel].split('. ')[0] + '.\n' +
      'Vận hôm nay ' + tScore + ' điểm (' + grade + ') "' + nick + '": ' + TODAY_JA[tiRel][0] + '\n' +
      'Màu may mắn: ' + yg.color.split(' (')[0] + ' / Số may mắn: ' + luckNums + '\n' +
      '👉 https://dayluck.net/vi/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Sao chép kết quả</button></div>' +
      '<p class="ja-note" style="text-align:center">Kết quả chỉ để giải trí và tham khảo. Ngày sinh được lưu chỉ trong trình duyệt này trên thiết bị của bạn.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Không tải được bộ tính toán.</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : 'Bạn';
    var nameB = opt.pname ? esc(opt.pname) + '' : 'Điểm hợp của bạn';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', 'Hợp tuyệt đối'] : score >= 78 ? ['A', 'Rất hợp'] : score >= 68 ? ['B', 'Hợp'] : score >= 58 ? ['C', 'Tạm hợp'] : ['D', 'Hợp nở muộn'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'Mẫu người hợp của bạn bù năng lượng ' + fill.join(' · ') + ' mà bạn thiếu. ' : '') + (give.length ? 'Bạn có thể tặng cho người ấy năng lượng ' + give.join(' · ') + ' mà họ thiếu. ' : '') + (!fill.length && !give.length ? 'Hai bạn không được thiết lập để bù trực tiếp chỗ thiếu của nhau, nhưng những thói quen cùng xây sẽ thành nền móng.' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('Kết nối trái tim', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('Cân bằng ngũ hành', fillScore) + axis('Chi con giáp', brScore) + axis('Nhịp sống hằng ngày', flowScore) + axis('Tổng hợp', score);

    var advice = score >= 85 ? 'Cặp đôi có duyên gặp được nhau đã là rất quý. Đừng giữ kẽ quá — đến với nhau bằng con người thật sẽ làm tình cảm sâu đậm hơn.'
      : score >= 72 ? 'Mối quan hệ dễ duy trì lâu dài. Càng thấy khác biệt thú vị thì càng thoải mái.'
      : score >= 60 ? 'Mối quan hệ còn nhiều đất để lớn lên. Trò chuyện và giữ những lời hứa nhỏ sẽ kéo hai bạn lại gần nhau.'
      : 'Nhịp độ và giá trị sống khá khác nhau. Xác nhận trước "mỗi người thích gì" khi có va chạm sẽ biến khác biệt thành sức mạnh.';

    var html = '<div class="ja-hero-card"><div class="k">BÁO CÁO HỢP TUỔI · Tương hợp</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '/' + A.o.m + '/' + A.o.d + ' sinh / ' + B.o.y + '/' + B.o.m + '/' + B.o.d + ' sinh<br>' +
      'Hai Nhật Chủ: <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b> và <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b> · Quan hệ: ' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em> điểm</em></div><div class="ttl">Xếp loại <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">Bạn</div><div class="nm">' + nameA + '</div><div class="day">Nhật Chủ <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b><br>' + DAY_BRIEF[A.dayStem] + '<br>Chi con giáp <b>' + BR_K[A.P[0][2]] + ' năm</b> · ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">Người ấy</div><div class="nm">' + nameB + '</div><div class="day">Nhật Chủ <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b><br>' + DAY_BRIEF[B.dayStem] + '<br>Chi con giáp <b>' + BR_K[B.P[0][2]] + ' năm</b> · ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>Cân bằng của mối quan hệ <span class="pr-tag gold">5 trục</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>Giữa hai Nhật Chủ <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">Nhật Chủ của bạn: ' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">Nhật Chủ của người ấy: ' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>Ngũ hành bổ trợ</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + ' năng lượng<b>Bạn ' + (Math.round(pa[i] * 10) / 10) + ' / Người ấy ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>Duyên của các Chi</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>Chi năm sinh (' + BR_K[A.P[0][2]] + ' và ' + BR_K[B.P[0][2]] + ')</b>: ' + brYear.labels.join(' · ') + ' — ' + (brYear.hasHap ? 'Một mối duyên kéo hai bạn lại gần và nâng đỡ cả hai.' : brYear.hasChung ? 'Có xu hướng xung khắc, nhưng học được sự khác biệt thì rất đáng giá.' : brYear.offset > 0 ? 'Một sự kết hợp dễ làm dịu và hài hòa.' : 'Không hợp cũng không xung đặc biệt — cách đối xử hằng ngày sẽ làm hai bạn gần nhau.') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>Chi ngày sinh (' + BR_K[A.P[2][2]] + ' và ' + BR_K[B.P[2][2]] + ')</b>: ' + brDay.labels.join(' · ') + ' — ' + (brDay.hasHap ? 'Có nhịp sống dễ chịu — mối quan hệ tự nhiên nương vào nhau.' : brDay.hasChung ? 'Nhịp sống có thể khác nhau, nên đặt ra quy tắc nhường nhau sẽ an tâm.' : brDay.offset > 0 ? 'Một cặp đôi tốt: ở bên nhau thấy bình yên.' : 'Hai bạn bật lửa cho nhau; chấp nhận cá tính của nhau sẽ giúp đi dài.') + '</p></div>' +

      '<div class="pr-sec"><h3>Lời khuyên cho hai bạn</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'Cặp đôi có duyên sâu. Đừng giữ kẽ quá — càng gặp nhau bằng con người thật, tình cảm càng sâu đậm.' : score >= 66 ? 'Mối quan hệ dễ duy trì lâu dài. Càng thấy khác biệt thú vị thì càng thoải mái.' : 'Nhịp độ và giá trị sống khá khác nhau. Xác nhận trước "mỗi người thích gì" khi có va chạm sẽ biến khác biệt thành sức mạnh.') + ' ' + (fill.length || give.length ? 'Về ngũ hành, ' + (fill.length ? ' của họ ' + fill.join(' · ') + ' năng lượng' : '') + (give.length ? (fill.length ? ', và ' + give.join(' · ') + ' năng lượng' : ' của bạn ' + give.join(' · ') + ' năng lượng') : '') + ' có thể chính là thứ cứu cánh.' : '') + '</p>' +
      '<p class="ja-note">Lưu ý: Đọc hợp tuổi chỉ là chỉ dẫn giải trí tính từ năm, tháng, ngày (và giờ) sinh. Giờ sinh của người ấy không được dùng.</p></div>';

    var text = '【Hồng Nguyệt Saju DayLuck · Hợp tuổi】\n' + (opt.name || 'Bạn') + ' × ' + (opt.pname || 'Điểm hợp của bạn') + '\n' +
      'Điểm hợp ' + score + ' điểm (' + rank[0] + ' · ' + rank[1] + ')\n' +
      'Nhật Chủ: ' + STEM_K[A.dayStem] + ' và ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      'Chi năm sinh: ' + brYear.labels.join(' · ') + ' / Ngày sinh: ' + brDay.labels.join(' · ') + '\n' +
      advice + '\n👉 https://dayluck.net/vi/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Sao chép kết quả</button></div>' +
      '<p class="ja-note" style="text-align:center">Kết quả chỉ để giải trí và tham khảo.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  G.SajuJa = {
    version: '1.0',
    mountSaju: mountSaju,
    mountMatch: mountMatch,
    buildSaju: buildSaju,
    buildMatch: buildMatch
  };
})();
