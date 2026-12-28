/*!
 * ja-tarot.js — DayLuck 日本語版 タロット占い（大アルカナ22枚・3枚スプレッド）
 *  · テーマ5種 · 正位置/逆位置 · 過去・現在・未来の3枚引き · 3枚の組み合わせ総合リーディング
 *  · カード別の深掘り解釈（象徴・いまの状況・テーマ別・注意点・実践アドバイス）・もう一度引く・結果コピー
 *  ※ 娯楽・参考用のコンテンツです。
 */
(function () {
  'use strict';
  var G = (typeof window !== 'undefined') ? window : {};
  var DOC = (typeof document !== 'undefined') ? document : null;

  var TOPICS = [
    { id: 'all', label: 'Tổng quan', q: 'Dòng chảy nào tôi cần nhất lúc này?' },
    { id: 'love', label: 'Tình duyên & Đoàn tụ', q: 'Dòng chảy tình yêu và kết nối ra sao?' },
    { id: 'money', label: 'Tiền bạc & Tài lộc', q: 'Dòng chảy tiền bạc và thành quả thế nào?' },
    { id: 'work', label: 'Công việc & Con đường', q: 'Công việc nên đi theo hướng nào?' },
    { id: 'people', label: 'Các mối quan hệ', q: 'Các mối quan hệ của tôi đang thế nào?' }
  ];
  var POS = [
    { name: 'Quá khứ · Nền tảng', short: 'Quá khứ', hint: 'Khởi đầu thế nào và dòng chảy đến nay' },
    { name: 'Hiện tại · Cốt lõi', short: 'Hiện tại', hint: 'Năng lượng ở trung tâm ngay lúc này' },
    { name: 'Tương lai · Lời khuyên', short: 'Tương lai', hint: 'Mọi thứ đang hướng về đâu và nên làm gì' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    'Lửa': { color: 'Đỏ · Đỏ son', time: '11 giờ–13 giờ', txt: 'Ý chí · Động lực · Quyết định' },
    'Nước': { color: 'Xanh navy · Xanh ngọc', time: '21–23 giờ', txt: 'Cảm xúc · Trực giác · Quan hệ' },
    'Gió': { color: 'Xanh da trời · Vàng nhạt', time: '7–9 giờ', txt: 'Tư duy · Đối thoại · Thông tin' },
    'Đất': { color: 'Xanh lá · Màu cát', time: '13–15 giờ', txt: 'Thực tế · Tiền bạc · Ổn định' }
  };

  var TAROT = [
    {
      id: 0, name: 'Kẻ Khờ', en: 'The Fool', elem: 'Gió', astro: 'Thiên Vương tinh', glyph: '✧',
      up: {
        kw: ['Khởi đầu mới', 'Ngây thơ trong sáng', 'Phiêu lưu', 'Tự do'],
        sym: 'Một chàng trai trẻ bước đến mép vực. Kẻ Khờ không phải là sự thiếu hiểu biết, mà là lòng can đảm bước ra dù biết mình chưa biết gì. Vì hành lý nhẹ tênh, cú nhảy có thể thật thanh thoát.',
        now: 'Tạm gác khuôn khổ quen thuộc và mở lòng thử điều gì đó lần đầu tiên. Thay vì chờ một kế hoạch hoàn hảo, bắt đầu từ việc nhỏ sẽ mở ra vận may.',
        t: { all: 'Một lời đề nghị bất ngờ hay môi trường mới đến với bạn. Sự nhẹ nhõm của "cứ thử trước đã" chính là chìa khóa.', love: 'Một kết nối mới, hay khởi đầu tươi mới trong mối quan hệ. Hãy theo trái tim hơn là tính toán. Với người có thể đi lâu dài, hãy hẹn hò với cảm giác của lần gặp đầu tiên.', money: 'Một lần gieo hạt nhỏ, hay cánh cửa cho một việc làm thêm mới hé mở. Đừng đặt cược lớn ngay — hãy thử bằng số tiền bạn chấp nhận mất được.', work: 'Không khí của một dự án mới, sự thay đổi công việc hay việc học mới. Dù kinh nghiệm còn mỏng, tinh thần ham học vẫn thu hút người khác.', people: 'Một cánh cửa quen biết mới mở ra. Hãy quên tuổi tác và địa vị, cứ trò chuyện thật tự nhiên.' },
        warn: 'Bốc đồng và thiếu chuẩn bị. Không thấy đáy vực không có nghĩa là an toàn.',
        tip: 'Chọn một "bước nhỏ" bạn đã trì hoãn và làm ngay hôm nay.'
      },
      rev: {
        kw: ['Do dự', 'Liều lĩnh', 'Mất phương hướng', 'Sợ hãi'],
        sym: 'Kẻ Khờ ngược có hai bộ mặt: đông cứng quay lưng với vực thẳm, hoặc nhảy xuống với đôi mắt nhắm nghiền. Đã đến lúc học "trách nhiệm", tên gọi khác của tự do.',
        now: 'Nếu không bước ra được, hãy viết ra bộ mặt thật của nỗi sợ. Còn nếu đang lao đi liều lĩnh, hãy dừng lại và kiểm tra điều khoản.',
        t: { all: 'Kế hoạch trượt, tâm và hành động lệch nhịp. Hãy chậm lại và sắp xếp chúng thẳng hàng — đó là bước tiếp theo.', love: 'Một cú đẩy quá mạnh sẽ thành gánh nặng cho họ. Hãy chờ theo nhịp của họ và thể hiện chân thành từng chút một.', money: 'Coi chừng mua sắm bốc đồng hay chi tiêu ngoài kế hoạch. Nghĩ rằng "kiểu gì cũng ổn" là điều cấm kỵ.', work: 'Lang thang không phương hướng, chỉ bận rộn. Hãy viết ưu tiên của bạn ra một dòng trước khi bắt đầu.', people: 'Một câu nói đùa nhẹ có thể châm ngòi hiểu lầm — hãy xem ranh giới của câu đùa nằm ở đâu.' },
        warn: 'Trì hoãn quyết định, hoặc lao vào mà không kiểm tra.',
        tip: 'Nếu buộc phải quyết ngay, hãy ngủ một đêm, sáng mai chọn lấy một hành động nhỏ mà bạn có thể thay đổi.'
      }
    },
    {
      id: 1, name: 'Pháp Sư', en: 'The Magician', elem: 'Gió', astro: 'Thủy tinh', glyph: '∞',
      up: {
        kw: ['Thực thi', 'Tập trung', 'Tài năng', 'Lập kế hoạch'],
        sym: 'Pháp Sư chỉ một tay lên trời, một tay xuống đất. Trên bàn là đủ bốn nguyên tố — lửa, nước, gió, đất. Lá bài này nói rằng "thứ bạn cần đã nằm trong tay bạn".',
        now: 'Chọn một tài năng của bạn và cho nó một hình hài nhìn thấy được. Thay vì chờ chứng chỉ hay điều kiện hoàn hảo, bạn thắng bằng cách bắt đầu với những công cụ đang có.',
        t: { all: 'Khi lời nói và hành động cùng hướng, kết quả sẽ đến. Đặc biệt tốt cho đàm phán, lập kế hoạch và bán hàng.', love: 'Ngày mà cảm xúc truyền đạt tốt. Hãy đưa trái tim vào lời nói và chủ động liên lạc trước.', money: 'Một ý tưởng biến tài năng thành tiền xuất hiện. Hôm nay hãy sắp xếp báo giá, đơn giá và nhãn giá.', work: 'Thuận cho thuyết trình, lập kế hoạch và đàm phán. Hãy chuẩn bị tài liệu và dẫn dắt trước.', people: 'Lời nói của bạn tập hợp mọi người. Hãy giải thích ngắn gọn và ví dụ rõ ràng.' },
        warn: 'Lời nói chạy trước hành động, hoặc tự tin quá mức khiến bạn vội vàng.',
        tip: 'Chọn một thứ bạn có thể cho khách hàng hay đồng nghiệp xem ngay lúc này và bắt đầu hôm nay.'
      },
      rev: {
        kw: ['Phân tán', 'Tự tin quá mức', 'Chỉ nói suông', 'Do dự'],
        sym: 'Pháp Sư ngược nhớ câu chú nhưng đôi tay đã dừng lại, hoặc dùng sức mạnh sai hướng. Không phải thiếu tài năng — đã đến lúc thu gọn về một việc.',
        now: 'Làm cái này cái kia cùng lúc thì chẳng xong việc nào. Hôm nay chỉ giữ một việc và gác phần còn lại sang một bên.',
        t: { all: 'Nhiều kế hoạch nhưng thực thi không theo kịp. Một sự hoàn thành nhỏ quan trọng hơn những lời lẽ hoa mỹ.', love: 'Coi chừng khoảng cách giữa lời nói và việc làm. Hãy xác nhận lời hứa thêm một lần.', money: 'Cẩn thận với lời hứa làm giàu nhanh. Hãy tính hai lần và chi một lần.', work: 'Thời điểm dễ phát hiện lỗi trong giấy tờ hay hợp đồng. Hãy xem lại một lần nữa trước khi nộp.', people: 'Để tránh hiểu lầm, hãy nói thẳng điều chân thành, dù ngắn gọn.' },
        warn: 'Phân tán và tự tin quá mức — mỗi lần một việc thôi.',
        tip: 'Đặt hẹn giờ 30 phút cho một việc bạn đang làm và hoàn thành nó đến cuối.'
      }
    },
    {
      id: 2, name: 'Nữ Tư Tế', en: 'The High Priestess', elem: 'Nước', astro: 'Mặt Trăng', glyph: '☽',
      up: {
        kw: ['Trực giác', 'Bí mật', 'Tĩnh lặng', 'Thế giới nội tâm'],
        sym: 'Nữ Tư Tế ngồi giữa hai cây cột sau tấm màn. Bà biết mà không cần nói. Như ánh trăng trên mặt nước, câu trả lời nằm ở một nơi yên tĩnh ngoài mọi ồn ào.',
        now: 'Đừng vội — hãy quan sát. Cảm giác còn đọng lại trong lòng bạn quan trọng hơn thông tin nhìn thấy được.',
        t: { all: 'Thông tin chưa lộ ra và những thấu cảm giữ bên trong chính là chìa khóa. Bạn càng lặng lẽ quan sát, bạn càng thấy nhiều.', love: 'Họ giao tiếp bằng bầu không khí hơn là lời nói. Đừng ép buộc — hãy lùi lại một chút và đọc trái tim họ.', money: 'Thay vì những nước đi lớn, đây là lúc tiết kiệm âm thầm và phán đoán khôn ngoan. Đừng chỉ dựa vào lời khuyên của người khác mà quyết.', work: 'Sức mạnh đọc ra điều ẩn sau dữ liệu và con số xuất hiện. Đừng vội trả lời — hãy thu thập thông tin trước.', people: 'Đóng vai người lắng nghe sẽ làm sâu thêm niềm tin. Hãy giữ bí mật.' },
        warn: 'Suy nghĩ quá nhiều đến mức không nhúc nhích được, hoặc nghi ngờ đến mức khép lòng lại.',
        tip: 'Hôm nay dành riêng 10 phút tĩnh lặng cho bản thân và ghi lại trực giác hiện lên.'
      },
      rev: {
        kw: ['Lo lắng vay mượn', 'Bám víu', 'Lộ bí mật', 'Lo âu'],
        sym: 'Nữ Tư Tế ngược: trực giác đã bị đổi lấy sự lo âu. Đừng để những điều không thấy được kéo bạn đi — đây là dấu hiệu cần đặt chân trở lại mặt đất.',
        now: 'Bạn có đang phóng đại kịch bản xấu nhất trong đầu không? Hãy viết sự thật và trí tưởng tượng tách riêng ra.',
        t: { all: 'Che giấu hay phỏng đoán có thể thành hạt giống của lo lắng. Cởi mở sẽ làm nhẹ lòng.', love: 'Đừng đọc quá nhiều vào thái độ của họ. Hãy buông bỏ những lo lắng chưa được xác nhận.', money: 'Hãy làm rõ các khoản chi bí mật hoặc mơ hồ. Nhìn thấy rõ sẽ mang lại an tâm.', work: 'Việc kiểm tra thông tin dễ cẩu thả. Đừng nghe theo tin đồn — hãy kiểm tra nguồn gốc trực tiếp.', people: 'Thời điểm bí mật dễ lộ. Hãy chọn người được nghe những điều quan trọng.' },
        warn: 'Lo lắng vay mượn và những phỏng đoán vô căn cứ.',
        tip: 'Hãy kể một điều đang nặng lòng cho một người bạn tin tưởng.'
      }
    },
    {
      id: 3, name: 'Hoàng Hậu', en: 'The Empress', elem: 'Đất', astro: 'Kim tinh', glyph: '♀',
      up: {
        kw: ['Sung túc', 'Nuôi dưỡng', 'Thu hoạch', 'Sắc đẹp'],
        sym: 'Hoàng Hậu ngồi thư thái giữa cánh đồng lúa mì. Bà biết cách gieo, tưới và chờ thu hoạch. Lá bài của sự sung túc, nơi cho và nhận lưu chuyển một cách tự nhiên.',
        now: 'Đừng vội — hãy trân trọng việc nuôi dưỡng. Lòng tốt và sự tinh tế của bạn thu hút người và tiền.',
        t: { all: 'Ngày bình yên. Dọn dẹp xung quanh cho thoải mái là vận may mở rộng thêm.', love: 'Tình yêu ấm áp, bao bọc trở thành sức hút của bạn. Lời nói dịu dàng, bữa cơm nhà và thời gian bên nhau nuôi dưỡng tình cảm.', money: 'Mùa thu hoạch. Thời điểm tận hưởng đồng thời tìm cách tiết kiệm. Chỉ cần đừng quá đà trong xa hoa.', work: 'Nuôi dưỡng, giảng dạy và công việc sáng tạo bộc lộ sức mạnh của bạn. Hãy nuôi những hạt giống với tầm nhìn dài hạn.', people: 'Sự chu đáo thu hút người khác. Chỉ cần coi chừng cho đi quá nhiều.' },
        warn: 'Tận hưởng quá độ và quá thụ động.',
        tip: 'Hôm nay chọn một thứ làm vui các giác quan — một loài hoa hay chén trà yêu thích — và đưa nó vào ngày của bạn.'
      },
      rev: {
        kw: ['Chăm sóc quá mức', 'Giậm chân tại chỗ', 'Hy sinh bản thân', 'Trì trệ'],
        sym: 'Hoàng Hậu ngược cho đi quá nhiều rồi tự làm cạn mình, hoặc không thể đón nhận thu hoạch cho đủ. Làm đầy mình trước là con đường ngắn nhất để làm đầy những người quanh bạn.',
        now: 'Bạn có đang làm việc quá sức vì người khác không? Hôm nay hãy đặt lịch cho bản thân trước.',
        t: { all: 'Sự chăm sóc dễ bị lãng phí. Đừng tưởng tượng quá xa cảm xúc của họ — hãy xác nhận cẩn thận.', love: 'Bạn có đã trao đi quá nhiều yêu thương và thấy mệt không? Hãy chăm sóc bản thân trước, mối quan hệ sẽ ổn định.', money: 'Quá hào phóng thì ví sẽ nhẹ đi. Hãy đặt ngân sách cho tháng này.', work: 'Bí ý tưởng. Một cuộc đi bộ hay tắm nước nóng sẽ làm thân thể giãn ra và ý tưởng quay lại.', people: 'Quản quá nhiều việc thành phiền hà. Lòng tốt của việc âm thầm dõi theo cũng quan trọng.' },
        warn: 'Hy sinh bản thân và gánh vác quá nhiều.',
        tip: 'Hôm nay hãy "nhờ" ai đó một việc. Được người khác dựa vào cũng là một dạng yêu thương.'
      }
    },
    {
      id: 4, name: 'Hoàng Đế', en: 'The Emperor', elem: 'Lửa', astro: 'Bạch Dương', glyph: '♈',
      up: {
        kw: ['Trật tự', 'Trách nhiệm', 'Lãnh đạo', 'Ổn định'],
        sym: 'Hoàng Đế ngồi vững trên ngai, cai trị vùng đất bằng ý chí mạnh mẽ và quy tắc. Lá bài tạo dựng niềm tin nhờ không bị cảm xúc lay chuyển và giữ trọn lời hứa cùng trật tự.',
        now: 'Thời điểm lập kế hoạch, đặt quy tắc và hành động. Năng lực lãnh đạo của bạn được thử thách và có kết quả.',
        t: { all: 'Ngày mà đi từng bước sẽ xong việc. Hãy đặt ưu tiên vào buổi sáng.', love: 'Ngày cảm nhận được sự chân thành. Thời điểm tốt để nói về tương lai.', money: 'Ngày quản lý tiền bạc sắc sảo. Rà soát chi phí cố định và hợp đồng giúp thêm an tâm.', work: 'Ngày được đánh giá ở vị trí có trách nhiệm. Báo cáo: kết luận trước, ngắn gọn.', people: 'Được tin cậy nhưng hơi khó đến gần. Đừng quên nở nụ cười.' },
        warn: 'Cứng nhắc và áp đặt.',
        tip: 'Hãy viết đúng ba việc ra giấy, xếp theo mức quan trọng và hoàn thành việc đầu tiên.'
      },
      rev: {
        kw: ['Tự cho mình là đúng', 'Kiểm soát', 'Vô trách nhiệm', 'Áp lực'],
        sym: 'Hoàng Đế ngược kiểm soát quá mức, hoặc sợ dựa vào người khác mà trốn tránh trách nhiệm. Đã đến lúc học xem sức mạnh nên được đặt ở đâu.',
        now: 'Bạn có đang quyết định cách người khác phải làm việc không? Hãy chọn một việc có thể buông ra và giao lại.',
        t: { all: 'Ép bằng sức mạnh sẽ đón lại phản kháng. Hãy nhường ở chỗ nên nhường.', love: 'Coi chừng thái độ áp đặt từ trên xuống và tính chiếm hữu. Tôn trọng sự tự do của họ thì nút thắt sẽ lỏng ra.', money: 'Đừng vội đưa ra quyết định lớn. Hãy xác nhận điều khoản trên giấy trước.', work: 'Quan hệ với người có chức quyền có thể chạm trái ý. Hãy sắp xếp sự thật và giữ bình tĩnh.', people: 'Đừng khăng khăng mình đúng. Hãy nghe người kia nói hết trước.' },
        warn: 'Kiểm soát và vô trách nhiệm — bạn càng buông bỏ quyền lực, nó càng quay về.',
        tip: 'Hôm nay chọn một việc để "giao cho người khác" và dõi theo mà không lo lắng quá về kết quả.'
      }
    },
    {
      id: 5, name: 'Giáo Hoàng', en: 'The Hierophant', elem: 'Đất', astro: 'Kim Ngưu', glyph: '♉',
      up: {
        kw: ['Truyền thống', 'Học hỏi', 'Dẫn dắt', 'Tin cậy'],
        sym: 'Giáo Hoàng đứng trước ngôi đền mà giảng dạy. Ngài canh giữ và truyền lại những trí tuệ, phong tục truyền đời — cũng là lá bài của người thầy và việc học.',
        now: 'Đừng âm thầm lo lắng một mình — hãy hỏi người có kinh nghiệm. Đi theo khuôn khổ đúng đắn là con đường ngắn nhất lúc này.',
        t: { all: 'Ngày mà lời khuyên của người lớn tuổi hay chuyên gia có ích. Lòng khiêm tốn muốn học hỏi sẽ đón vận may.', love: 'Thời điểm mối quan hệ nghiêng về sự nghiêm túc và chân thành. Hãy xác nhận những giá trị chung.', money: 'Con đường vững chãi mang lại may mắn. Hãy biến bảo hiểm, hệ thống và thiết chế thành đồng minh.', work: 'Chứng chỉ, đào tạo và quy trình truyền thống sẽ hỗ trợ. Hãy thử bắt chước cách làm của người đi trước.', people: 'Mối liên kết với người lớn tuổi mở rộng. Hãy coi trọng lễ nghĩa và lòng biết ơn.' },
        warn: 'Quá cứng nhắc, hoặc quá ngoan ngoãn làm theo người khác.',
        tip: 'Hãy hỏi một người đi trước hay chuyên gia mà bạn tin cậy về đúng một điều đang làm bạn băn khoăn.'
      },
      rev: {
        kw: ['Xiềng xích', 'Hình thức', 'Nổi loạn', 'Làm theo cách của mình'],
        sym: 'Giáo Hoàng ngược cảm thấy ngột ngạt vì quy tắc, hoặc muốn phá khuôn mẫu và đi con đường riêng. Điều quan trọng là hỏi lại: bạn đang giữ điều này vì cái gì?',
        now: 'Bạn có đang làm theo chỉ vì "từ xưa vẫn thế" không? Hãy xem quy tắc đó có thật sự cần cho bạn không.',
        t: { all: 'Thời điểm thử cách của riêng bạn mà không bị trói vào hình thức. Nhưng đừng quên lễ nghĩa.', love: 'Bạn có đang bị ánh mắt người khác hay giá trị cũ trói buộc không? Hãy lấy hạnh phúc của hai bạn làm chuẩn.', money: 'Thời điểm rà soát xem thứ bạn trả tiền đều đặn có thực sự cần thiết không. Hủy cũng là một lựa chọn.', work: 'Nếu bạn đặt dấu hỏi cho cách làm cũ, hãy đề xuất trước một cải tiến nhỏ.', people: 'Hãy trân trọng sự gắn kết của trái tim hơn là quy tắc.' },
        warn: 'Nổi loạn chỉ để nổi loạn, và mất đi phép lịch sự.',
        tip: 'Hôm nay dừng một việc "đã thành thói quen nhưng không giải thích được vì sao mình làm".'
      }
    },
    {
      id: 6, name: 'Đôi Tình Nhân', en: 'The Lovers', elem: 'Gió', astro: 'Song Tử', glyph: '♊',
      up: {
        kw: ['Tình yêu', 'Lựa chọn', 'Hòa hợp', 'Kết nối'],
        sym: 'Đôi Tình Nhân cho thấy hai nhân vật và một thiên thần. Lá bài thể hiện niềm vui khi hai trái tim gặp nhau, đồng thời là một quyết định quan trọng — "chọn người nào". Chìa khóa là sống thật với trái tim mình.',
        now: 'Hãy chọn điều thực sự hút trái tim bạn. Mối quan hệ giữa người với người càng sâu khi bạn đối diện chân thành.',
        t: { all: 'Ngày mà sự kết nối với người khác trở thành sức mạnh. Với lựa chọn quan trọng, trục "mình có thích không" giúp bạn không dao động.', love: 'Ngày mối gắn kết sâu hơn. Thời điểm tốt cho lời tỏ tình hay lời mời hẹn hò. Hãy nói cảm xúc của bạn một cách giản dị.', money: 'Thời điểm tốt để bàn về tiền chung hay kế hoạch chung. Sự công bằng mang lại may mắn.', work: 'Ngày làm việc nhóm tỏa sáng. Ghép cặp với người hợp sẽ bật ra sức mạnh.', people: 'Bạn càng mở lòng, càng nhiều người hiểu nhau.' },
        warn: 'Sự do dự sinh ra từ lòng tốt. Hãy quyết những điều cần quyết.',
        tip: 'Hôm nay hãy gửi cho một người quan trọng một dòng — "cảm ơn" hoặc "mình muốn gặp bạn".'
      },
      rev: {
        kw: ['Dao động', 'Lệch nhịp', 'Bất hòa', 'Cám dỗ'],
        sym: 'Đôi Tình Nhân ngược. Bạn không chọn được nên đứng yên, hoặc trái tim và hành động lệch nhau mà bỏ lỡ nhau. Đây là dấu hiệu cần nhìn lại điều thực sự quan trọng.',
        now: 'Ánh mắt bạn có đang bị cuốn theo quá nhiều sức hút không? Chọn một điều thôi là lòng sẽ nhẹ đi.',
        t: { all: 'Trì hoãn lựa chọn sẽ làm mọi thứ rối thêm. Hãy thành thật với cảm xúc hiện tại.', love: 'Hiểu lầm và trượt nhau dễ xảy ra. Thay vì đoán, hãy xác nhận bằng lời.', money: 'Coi chừng chi tiêu cho vẻ bề ngoài hay trách nhiệm xã giao. "Ai cũng mua" không phải là lý do.', work: 'Thời điểm các mối quan hệ cần điều chỉnh. Hãy bàn sớm những bất đồng.', people: 'Bạn có đang quá ý tứ đến mức không nói được điều thực sự nghĩ không? Bước nhỏ cũng được.' },
        warn: 'Sự dao động của trái tim, và chọn theo quán tính.',
        tip: 'Nếu đang do dự, hãy viết ra "một năm nữa mình muốn ở đâu" cho từng lựa chọn rồi so sánh.'
      }
    },
    {
      id: 7, name: 'Cỗ Xe', en: 'The Chariot', elem: 'Nước', astro: 'Cự Giải', glyph: '♋',
      up: {
        kw: ['Tiến lên', 'Chiến thắng', 'Ý chí', 'Đột phá'],
        sym: 'Cỗ xe do hai nhân sư kéo. Ngay cả những lực kéo ngược chiều nhau cũng được ý chí gom về một hướng. Lá bài để đặt mục tiêu và tiến thẳng không dao động.',
        now: 'Đặt một mục tiêu và đi thẳng tới đó. Ý chí không lay chuyển mở ra con đường.',
        t: { all: 'Ngày của đà tiến. Theo đuổi điều đã quyết đến cùng mang lại cảm giác thành tựu lớn.', love: 'Khi bạn tiến trước, mối quan hệ sẽ tiến triển. Hãy mạnh dạn đẩy kế hoạch hẹn hò lên sớm.', money: 'Với mục tiêu rõ ràng — quỹ tiết kiệm, quỹ du lịch — tiền sẽ tụ lại.', work: 'Bạn tỏa sáng trong cạnh tranh và cuộc thi. Cũng là ngày vững vàng trước hạn chót.', people: 'Những lúc bạn dẫn đầu. Nhưng hãy để ý nhịp độ của những người quanh mình.' },
        warn: 'Chạy quá nhanh đến mức quên nhìn xung quanh.',
        tip: 'Hãy quyết một việc "xong trong hôm nay" và dứt điểm, không nhìn ngả khác.'
      },
      rev: {
        kw: ['Giậm chân tại chỗ', 'Sốt ruột', 'Chuyển hướng', 'Mệt mỏi'],
        sym: 'Cỗ Xe ngược. Bạn đang dùng sức nhưng bánh xe quay tại chỗ, hoặc không chắc nên đi hướng nào. Đã đến lúc nới dây cương và xem lại lộ trình.',
        now: 'Khi nỗ lực không đưa mọi thứ tiến lên, hãy đổi hướng sức lực. Nghỉ ngơi cũng là một phần của việc tiến tới.',
        t: { all: 'Vội vàng sẽ dẫn bạn đi đường vòng. Hãy dừng lại và xem xét kế hoạch.', love: 'Ép mạnh sẽ phản tác dụng. Hãy để dành chỗ cho thời điểm của họ.', money: 'Thời điểm mua bốc đồng dễ mang lại hối tiếc. Hãy hoãn việc mua lại 24 giờ.', work: 'Bạn có đang gánh quá nhiều thứ cùng lúc không? Hãy buông một thứ hoặc giao cho người khác.', people: 'Ép ý kiến của mình sẽ đón lại phản kháng. Hãy uyển chuyển ở chỗ có thể.' },
        warn: 'Giậm chân tại chỗ và đi quá nhanh.',
        tip: 'Hôm nay xếp 10 phút không làm gì để bộ phanh được nghỉ.'
      }
    },
    {
      id: 8, name: 'Sức Mạnh', en: 'Strength', elem: 'Lửa', astro: 'Sư Tử', glyph: '♌',
      up: {
        kw: ['Can đảm', 'Kiên nhẫn', 'Dịu dàng', 'Vượt qua'],
        sym: 'Người phụ nữ nhẹ nhàng vuốt miệng sư tử. Cô thuần hóa sức mạnh không bằng vũ lực mà bằng tình yêu thương và sự kiên nhẫn. Lá bài dạy rằng sức mạnh đích thực nằm trong sự dịu dàng.',
        now: 'Đừng vội, đừng bỏ cuộc. Lòng tốt và sự bền bỉ tháo gỡ những nút thắt khó nhất.',
        t: { all: 'Điềm tĩnh và kiên nhẫn mang lại may mắn. Kể cả trong lúc lòng xao động, một hơi thở sâu đưa bạn đi qua.', love: 'Hơn là đẩy mạnh, tình yêu bao bọc truyền đạt được. Hãy chấp nhận cả điểm yếu của họ.', money: 'Thay vì đặt cược lớn, tiết kiệm đều đặn cho thấy sức mạnh. Kiên nhẫn biến thành thu hoạch.', work: 'Ngay cả việc khó cũng mở ra khi bạn đi từng bước. Không bỏ cuộc là ổn.', people: 'Sự dịu dàng làm người khác thấy dễ chịu. Hãy tặng người khác lòng tốt của sự chờ đợi.' },
        warn: 'Đừng cảm tính — nhưng cũng đừng chịu đựng quá mức.',
        tip: 'Nếu hôm nay có điều gì làm bạn nổi giận, thay vì tức giận, hãy nói thành lời "điều mình thực sự muốn họ làm".'
      },
      rev: {
        kw: ['Mất tự tin', 'Lo âu', 'Cảm tính', 'Nhút nhát'],
        sym: 'Sức Mạnh ngược. Bị con sư tử làm lung lay, bạn đã mất tự tin. Đã đến lúc nhớ lại sức mạnh dịu dàng đang ngủ yên trong bạn.',
        now: 'Bạn có đang nghĩ "mình không làm được" không? Hãy xếp từng thành công nhỏ lại với nhau là ổn.',
        t: { all: 'Lo âu và bực bội dễ lộ ra. Hãy cân bằng tâm trí bằng hơi thở sâu và giấc ngủ.', love: 'Khi giá trị bản thân xuống thấp, lời nói của họ nghe nặng trĩu. Cứ là chính mình, ở đúng kích thước của bạn.', money: 'Bạn có đang mua đồ vì lo âu không? Hãy nghĩ thêm một lần xem bạn có thực sự cần nó.', work: 'Áp lực dễ làm hao mòn tự tin. Hãy viết ra những gì bạn đã làm được.', people: 'Mối quan hệ nơi bạn có thể thể hiện sự yếu mềm sẽ trở thành chỗ dựa. Không cần phải giả vờ mạnh mẽ.' },
        warn: 'Chịu đựng quá giới hạn rồi bùng nổ.',
        tip: 'Hôm nay hãy viết ba điều bạn khen chính mình vào sổ.'
      }
    },
    {
      id: 9, name: 'Ẩn Sĩ', en: 'The Hermit', elem: 'Đất', astro: 'Xử Nữ', glyph: '♍',
      up: {
        kw: ['Nội quán', 'Tìm kiếm', 'Trí tuệ', 'Cô độc'],
        sym: 'Ẩn Sĩ giơ cao chiếc đèn lồng trên đỉnh núi. Rời khỏi đám đông, ông tìm chân lý bằng ánh sáng bên trong chính mình. Thời gian tĩnh lặng biến thành trí tuệ sâu sắc.',
        now: 'Hãy trân trọng thời gian một mình. Dừng lại suy nghĩ sẽ thắp sáng bước tiếp theo.',
        t: { all: 'Ngày tốt để lặng lẽ nhìn lại mình. Câu trả lời không ở bên ngoài mà ở bên trong.', love: 'Lùi lại để suy nghĩ cũng quan trọng. Khi lòng đã rõ ràng, đối diện họ sẽ đưa mối quan hệ tiến lên.', money: 'Thời điểm lặng lẽ rà soát chi tiêu. Buông bỏ thứ không cần thiết sẽ thấy điều mình thực sự cần.', work: 'Ngày tập trung cho nghiên cứu, phân tích, chuẩn bị. Làm việc sâu một mình trôi chảy.', people: 'Dành thêm thời gian một mình cũng tốt. Không cần ép mình vào các buổi tụ tập.' },
        warn: 'Đừng gánh quá nhiều một mình — hãy nhờ giúp khi cần.',
        tip: 'Hôm nay đặt điện thoại xuống 10 phút và viết ra điều bạn thực sự muốn.'
      },
      rev: {
        kw: ['Cô lập', 'Thu mình', 'Bướng bỉnh', 'Lạc lối'],
        sym: 'Ẩn Sĩ ngược. Thời gian tĩnh lặng đã biến thành cô lập, hoặc bạn không còn nghe được tiếng nói của người khác. Hãy hướng ánh đèn lồng về phía ai đó một lúc.',
        now: 'Bạn có đang lo lắng quá nhiều một mình không? Kể cho một người tin cậy sẽ làm tan sương mù.',
        t: { all: 'Suy nghĩ quá nhiều và bế tắc. Chỉ cần hít thở không khí ngoài trời đã đổi khác cảm giác.', love: 'Bạn có đang chỉ chờ tin nhắn, chỉ tránh né không? Hãy gửi một dòng, dù ngắn đến đâu.', money: 'Tiết kiệm quá đà thành căng thẳng. Hãy chi ở chỗ nên chi.', work: 'Đừng giữ hết — hãy hỏi và xác nhận. Khi đôi tay khựng lại, hãy nhờ giúp.', people: 'Khép lòng chỉ thêm cô đơn. Hãy tiến một bước nhỏ về phía ai đó.' },
        warn: 'Cô lập và đứng yên vì suy nghĩ quá nhiều.',
        tip: 'Hôm nay hãy gửi cho ai đó một câu "bạn có khỏe không?".'
      }
    },
    {
      id: 10, name: 'Bánh Xe Vận Mệnh', en: 'Wheel of Fortune', elem: 'Lửa', astro: 'Mộc tinh', glyph: '☸',
      up: {
        kw: ['Bước ngoặt', 'Tình cờ may mắn', 'Vận may', 'Thay đổi'],
        sym: 'Một bánh xe lớn không ngừng quay. Định mệnh xoay vòng vòng. Lúc này bánh xe đứng về phía bạn và gió thuận thổi dễ dàng.',
        now: 'Hãy cưỡi theo dòng chảy. Những trùng hợp và cuộc gặp bất ngờ sẽ mang đến cơ hội tiếp theo.',
        t: { all: 'Tin tốt hay cơ hội thổi đến từ những nơi không ngờ. Hãy dựng ăng-ten lên.', love: 'Thời điểm được ban phước với những cuộc hội ngộ tình cờ và kết nối bất ngờ. Hãy ra ngoài đi dạo.', money: 'Không khí thu nhập thêm hoặc khoản lời bất ngờ. Nhưng đừng đu theo từng đợt lên xuống — hãy dùng nó đều đặn.', work: 'Ngày mà những bước ngoặt dễ đến. Hãy cân nhắc tích cực những lời đề nghị mới.', people: 'Mạng lưới kết nối của bạn mở rộng. Hãy trân trọng những mối duyên bạn gặp.' },
        warn: 'Đừng lơ là chỉ vì dòng chảy tốt.',
        tip: 'Hôm nay hãy gói một điều bạn muốn thu hút vào một câu và ghi lại.'
      },
      rev: {
        kw: ['Trì trệ', 'Lệch thời điểm', 'Biến động', 'Xem xét lại'],
        sym: 'Bánh Xe Vận Mệnh ngược. Bánh xe quay ngược và mọi thứ không dễ thuận theo ý bạn. Đừng nản — sự khôn ngoan trong lúc chờ dòng chảy đổi chiều đang được thử thách.',
        now: 'Mọi thứ không thuận chỉ có nghĩa là thời điểm chưa đúng. Đừng vội — đây là lúc chuẩn bị.',
        t: { all: 'Ngày kế hoạch dễ trượt. Hãy giữ khoảng dư trong đầu để xử lý thay đổi.', love: 'Trượt nhau dễ xảy ra. Hãy thấu hiểu hoàn cảnh của họ và chờ đợi.', money: 'Chi phí bất ngờ dễ chồng chất. Hãy xem lại sự chuẩn bị của bạn.', work: 'Mọi chuyện thay đổi liên tục. Hãy xác nhận thay đổi bằng văn bản.', people: 'Hiểu lầm bất ngờ dễ nảy sinh — đừng chỉ nói miệng những điều quan trọng.' },
        warn: 'Vội vàng đi ngược dòng chảy.',
        tip: 'Hôm nay đừng nghĩ về "điều mình muốn xảy ra" — hãy tập trung vào đúng một "điều mình có thể làm bây giờ".'
      }
    },
    {
      id: 11, name: 'Công Lý', en: 'Justice', elem: 'Gió', astro: 'Thiên Bình', glyph: '♎',
      up: {
        kw: ['Công bằng', 'Trách nhiệm', 'Cân bằng', 'Quyết định'],
        sym: 'Nữ thần Công Lý một tay cầm gươm, một tay cầm cán cân. Bà phán xét bằng sự thật và lý trí, không bằng cảm xúc. Chủ đề là sự cân bằng giữa cho đi và nhận lại.',
        now: 'Hãy phán xét công bằng. Làm rõ lời hứa và hợp đồng; coi trọng sự đúng đắn hơn là lợi lộc.',
        t: { all: 'Ngày mọi thứ vào khuôn khổ nhờ giữ lý trí. Hãy luôn xác nhận giấy tờ và hợp đồng trước.', love: 'Ngày mà sự cân bằng giữa cho và nhận quan trọng. Hãy nhìn lại xem có một chiều không.', money: 'Rất hợp để cân đối sổ sách. Hãy sắp xếp hóa đơn hoặc lên kế hoạch trả nợ.', work: 'Sự đánh giá được thực hiện công bằng. Hãy trình bày thành quả của bạn đàng hoàng.', people: 'Thái độ trung lập tạo dựng niềm tin. Đừng đứng về phe nào, cứ giữ công bằng.' },
        warn: 'Đừng quá nghiêm khắc — hãy nhớ họ cũng có hoàn cảnh riêng.',
        tip: 'Hôm nay hãy đền đáp một lòng tốt bạn đã nhận trong quá khứ.'
      },
      rev: {
        kw: ['Bất công', 'Thiên lệch', 'Mơ hồ', 'Đổ lỗi'],
        sym: 'Công Lý ngược. Cán cân nghiêng — góc nhìn của bạn bị lệch, hoặc bạn đang né tránh một quyết định. Đây là dấu hiệu cần quay về sự thật.',
        now: 'Bạn có đang dễ dãi với chính mình không? Hãy đặt mình vào vị trí họ, bạn sẽ thấy điều trước đây không thấy.',
        t: { all: 'Đừng quyết theo cảm xúc — hãy xác minh sự thật trước.', love: 'Hãy xem đó là phỏng đoán một chiều, hay một mối quan hệ không công bằng.', money: 'Hãy kiểm tra điều khoản hợp đồng và thanh toán thêm một lần. Lời hứa mơ hồ sinh ra rắc rối.', work: 'Khi không hài lòng với đánh giá, hãy thu thập bằng chứng và nói bình tĩnh.', people: 'Đừng nhập bọn thiên vị hay buôn chuyện. Hãy giữ công bằng.' },
        warn: 'Trốn tránh trách nhiệm, hoặc đẩy sang người khác.',
        tip: 'Hôm nay hãy thừa nhận thật thà một điều bạn đã sai. Chỉ thế thôi cũng đổi chiều gió.'
      }
    },
    {
      id: 12, name: 'Người Treo Ngược', en: 'The Hanged Man', elem: 'Nước', astro: 'Hải Vương tinh', glyph: '⧗',
      up: {
        kw: ['Đổi góc nhìn', 'Chờ đợi', 'Hy sinh', 'Giác ngộ'],
        sym: 'Một người treo ngược đầu nhưng gương mặt bình thản. Lật ngược thế giới hữu hình sẽ lộ ra một sự thật khác. Chờ đợi cũng là một hành động đẹp.',
        now: 'Đừng cử động lúc này — hãy đổi góc nhìn. Qua sự kiên nhẫn, một góc nhìn mới đang chờ.',
        t: { all: 'Hãy thử điều ngược lại với thường ngày và bạn sẽ thấy điều bất ngờ.', love: 'Nghĩ từ phía họ sẽ thấy vì sao hai bạn cứ trượt nhau. Đừng vội — hãy chờ đợi.', money: 'Thời điểm nên chịu đựng hơn là đầu tư. Không chi tiêu mà quan sát cũng là lựa chọn khôn ngoan.', work: 'Khi bế tắc, hãy lật lại cách nghĩ. Nghỉ ngơi cũng là chiến lược quan trọng.', people: 'Hãy tưởng tượng họ cảm thấy thế nào. Manh mối nằm trong những ý kiến khác biệt.' },
        warn: 'Hãy chắc rằng sự kiên nhẫn không biến thành trì hoãn đơn thuần.',
        tip: 'Hôm nay trên đường về nhà, hãy đi một lối hơi khác.'
      },
      rev: {
        kw: ['Đứng yên', 'Hy sinh vô ích', 'Bám víu', 'Sốt ruột'],
        sym: 'Người Treo Ngược ngược. Chờ đợi đã mất ý nghĩa, chỉ còn lại sự sốt ruột và cảm giác hy sinh. Dấu hiệu rằng buông ra sẽ giúp bạn đi tiếp.',
        now: 'Bạn có đang tiếp tục kiên nhẫn mà không có hồi đáp không? Hãy buông một nỗi cố chấp, con đường sẽ mở.',
        t: { all: 'Thay vì vật lộn ở cùng một chỗ, rời đi một lúc sẽ may mắn hơn.', love: 'Hãy xem bạn có đang chỉ chờ họ thay đổi, còn mình thì chỉ chịu đựng không.', money: 'Đừng đổ tiền để bù lại những gì đã chịu đựng. Hãy bình tĩnh.', work: 'Nếu đôi tay đang dừng lại, hãy đổi thứ tự hoặc cách làm việc.', people: 'Chiều lòng tất cả mọi người thật mệt. Hãy thử nói cảm xúc thật của mình.' },
        warn: 'Kiên nhẫn không được đền đáp, và việc viện cớ để không hành động.',
        tip: 'Hôm nay quyết một điều để buông bỏ, và buông nó ra.'
      }
    },
    {
      id: 13, name: 'Tử Thần', en: 'Death', elem: 'Nước', astro: 'Bọ Cạp', glyph: '♏',
      up: {
        kw: ['Kết thúc', 'Tái sinh', 'Chuyển hóa', 'Khép lại'],
        sym: 'Tử Thần trong bộ giáp đen cưỡi ngựa đi tới. Trông đáng sợ, nhưng đây là mùa đông kết thúc cái cũ và để sự sống mới nảy mầm. Kết thúc là dấu hiệu của một khởi đầu.',
        now: 'Hãy chấm dứt điều cần chấm dứt. Sau khi buông bỏ, một mùa mới bắt đầu.',
        t: { all: 'Ngày tốt cho việc khép lại. Dọn đồ, hủy đăng ký, đặt lại thói quen sẽ chỉnh vận may.', love: 'Thời điểm chữa lành nỗi đau từ những mối quan hệ cũ. Buông cảm xúc còn vương để mở chỗ cho những gắn kết mới.', money: 'Thời điểm tốt để hủy những chi phí cố định không cần thiết hay hợp đồng bạn đã duy trì mãi.', work: 'Đã đến lúc bỏ cách cũ và chuyển sang cách mới.', people: 'Hãy để những mối duyên đang nhạt dần đi theo lẽ tự nhiên. Những mối quan hệ bạn cần bây giờ sẽ ở lại.' },
        warn: 'Sợ thay đổi mà bám giữ dẫn đến trì trệ.',
        tip: 'Hôm nay chọn một thứ bạn không dùng hay không còn giữ thì vứt đi hoặc hủy đăng ký.'
      },
      rev: {
        kw: ['Kháng cự thay đổi', 'Bám víu còn vương', 'Trì trệ', 'Đêm trước khởi đầu mới'],
        sym: 'Tử Thần ngược. Khi đã đến lúc thay đổi, bạn vẫn còn bám víu. Càng kháng cự càng khó. Hãy bắt đầu thay đổi, dù chỉ một chút.',
        now: 'Bạn vẫn chưa thể buông "điều đã kết thúc" sao? Hãy tiến một bước về phía trước.',
        t: { all: 'Bám vào cách cũ sẽ đi đường dài hơn. Hãy thử những lựa chọn mới.', love: 'Bạn có đang kéo theo bóng tối của tình yêu cũ không? Hãy tôn trọng cảm xúc hiện tại của mình.', money: 'Thời điểm rà soát những khoản chi bạn không muốn thay đổi. Hãy bắt đầu bằng một thay đổi nhỏ.', work: 'Cố ngăn thay đổi thật mệt mỏi. Hãy thử trước một phương pháp mới.', people: 'Bạn có đang ép bản thân vì không muốn mối quan hệ thay đổi không?' },
        warn: 'Kháng cự thay đổi và bám lấy quá khứ.',
        tip: 'Hôm nay thử một lần đừng nhìn lại ảnh hay tin nhắn cũ, và tập trung vào con người bạn bây giờ.'
      }
    },
    {
      id: 14, name: 'Tiết Chế', en: 'Temperance', elem: 'Lửa', astro: 'Nhân Mã', glyph: '♐',
      up: {
        kw: ['Hòa hợp', 'Chừng mực', 'Chữa lành', 'Cân bằng'],
        sym: 'Một thiên thần rót nước giữa hai chiếc cốc. Từ cốc này sang cốc kia, chậm rãi và không ngừng nghỉ. Lá bài thể hiện phép lạ của việc pha trộn có chừng mực cho đến khi tổng thể trở nên hài hòa.',
        now: 'Đừng đi đến cực đoan — hãy hướng tới chừng mực. Cân bằng điều chỉnh cả tâm lẫn thân.',
        t: { all: 'Ngày tiêu dùng bình tĩnh, yên bình. Tận hưởng những điều tốt đẹp từng chút một sẽ thêm hạnh phúc.', love: 'Ngày tình yêu dịu dàng lớn lên. Điều chỉnh theo nhịp của nhau tạo ra khoảng cách dễ chịu.', money: 'Cân bằng thu chi mang lại may mắn. Không chỉ tiết kiệm — hãy đầu tư có chừng mực vào chính mình nữa.', work: 'Đảm nhận vai trò người hòa giải bộc lộ sức mạnh của bạn. Hãy gom nhiều ý kiến lại cho tốt.', people: 'Vai trò kết nối mọi người tỏa sáng. Một lời chân thành từ trái tim.' },
        warn: 'Đừng ép mình phải chiều theo quá mức — hãy coi trọng cả nhịp của riêng bạn.',
        tip: 'Hôm nay hãy nhấp từng ngụm chậm một đồ uống ấm và ổn định nhịp thở.'
      },
      rev: {
        kw: ['Thiên lệch', 'Sốt ruột', 'Quá độ', 'Mất cân bằng'],
        sym: 'Tiết Chế ngược. Thiên lệch len vào làm tâm và thân mất cân bằng. Dấu hiệu cần quay về chỗ chừng mực.',
        now: 'Quá nhiều việc, quá nhiều chơi, quá nhiều lo lắng… có gì mất cân bằng không? Hãy đưa nó về lại.',
        t: { all: 'Ngày cảm xúc dao động mạnh. Hãy ổn định hơi thở trước khi nói.', love: 'Tình cảm của bạn đang quá nóng hay quá lạnh? Hãy là chính mình ở đúng kích thước.', money: 'Thời điểm nghiêng về chi tiêu hay tiết kiệm. Hãy đặt ngân sách và chia phần.', work: 'Làm việc quá sức dễ chồng chất mệt mỏi. Hãy nghỉ ngơi có chủ đích.', people: 'Bạn có đang mệt vì chiều theo người khác quá nhiều không? Cảm xúc của bạn cũng quan trọng.' },
        warn: 'Mất cân bằng và quá độ.',
        tip: 'Hôm nay cắt một điều "quá đà" và nghỉ sớm đúng bằng khoảng đó.'
      }
    },
    {
      id: 15, name: 'Ác Quỷ', en: 'The Devil', elem: 'Đất', astro: 'Ma Kết', glyph: '♑',
      up: {
        kw: ['Bám víu', 'Cám dỗ', 'Trói buộc', 'Trí tuệ'],
        sym: 'Hai nhân vật bị xích lỏng lẻo cùng Ác Quỷ. Người ta nói sợi xích rất lỏng — chính tay họ tự trói mình để không tuột ra. Chủ đề là nhận ra dục vọng và sự phụ thuộc, và học cách dùng chúng cho tốt.',
        now: 'Thời điểm nhận ra điều bạn muốn bỏ mà không bỏ được, và sự bám víu bạn muốn buông. Dù vậy, bạn luôn tự do.',
        t: { all: 'Ngày bạn dễ nhượng bộ trước cám dỗ hay sự phụ thuộc. Hãy để ý rượu bia, đồ ngọt và thời gian dùng điện thoại quá nhiều.', love: 'Sự bám víu hay chiếm hữu mạnh dễ lộ ra. Đừng nhầm yêu thương với kiểm soát.', money: 'Coi chừng mua sắm bốc đồng, vay mượn và những lời mời mang tính cờ bạc.', work: 'Con đường ngay thẳng hơn là đường tắt hay lối tắt. Hãy cẩn thận trong giao dịch với cấp trên và khách hàng.', people: 'Đừng phụ thuộc quá nhiều, cũng đừng để họ phụ thuộc quá nhiều. Hãy giữ khoảng cách lành mạnh.' },
        warn: 'Bị dục vọng xoay vòng mà đánh mất con người thật của mình.',
        tip: 'Hôm nay hãy viết ra một điều "muốn bỏ mà không bỏ được", và chuẩn bị một điều vui để thay thế.'
      },
      rev: {
        kw: ['Giải phóng', 'Vượt qua', 'Tỉnh thức', 'Buông bỏ'],
        sym: 'Ác Quỷ ngược. Cơ hội tuột khỏi sợi xích và thoát khỏi bám víu, phụ thuộc. Điều bấy lâu không thể buông cuối cùng đã có thể được giải thoát.',
        now: 'Thời điểm được giải phóng khỏi điều trói buộc bạn. Bạn tự do hơn bạn tưởng.',
        t: { all: 'Ngày buông bỏ bám víu và thấy nhẹ nhõm. Bạn có thể tiến tới một con người mới.', love: 'Thoát khỏi sự bám víu nặng nề, mối quan hệ trở nên lành mạnh. Kết nối mới cũng có thể.', money: 'Cơ hội tốt để cắt chi tiêu lãng phí và mua sắm phụ thuộc. Tiết kiệm trở nên thú vị.', work: 'Kháng cự với điều mình kém mờ đi và bạn có thể đối mặt tích cực.', people: 'Thoát khỏi ràng buộc vòng vo, bạn có thể chọn những mối quan hệ chỉ còn thoải mái.' },
        warn: 'Ngay lúc giải thoát, hãy giữ cảnh giác và bảo vệ chính mình.',
        tip: 'Hôm nay hãy nói thành lời một điều bạn thấy sẵn sàng buông, và kể cho ai đó.'
      }
    },
    {
      id: 16, name: 'Tòa Tháp', en: 'The Tower', elem: 'Lửa', astro: 'Hỏa tinh', glyph: '⚡',
      up: {
        kw: ['Sụp đổ', 'Thay đổi đột ngột', 'Tỉnh thức', 'Tái sinh'],
        sym: 'Một tòa tháp bị sét đánh, vương miện văng ra. Sự sụp đổ đột ngột thật đáng sợ, nhưng đó cũng là biến cố phá những phần không vững của nền móng và để lại những gì là thật.',
        now: 'Một biến cố bất ngờ có thể làm lung lay kế hoạch của bạn. Thứ sụp đổ vốn đã không vững từ đầu. Đây là cơ hội để xây lại.',
        t: { all: 'Ngày điều bất ngờ dễ xảy ra. Đừng hoảng — hãy kiểm tra sự thật trước và giữ bình tĩnh.', love: 'Cảm xúc hay vấn đề bị giấu kín có thể lộ ra. Hãy xây lại mối quan hệ qua đối thoại.', money: 'Chi phí đột ngột hay việc rà soát dễ đến. Hãy kiểm tra sự chuẩn bị.', work: 'Thời điểm đổi đường hay rắc rối dễ xảy ra. Phản ứng bình tĩnh tạo dựng niềm tin.', people: 'Thời điểm hiểu lầm nổi lên mặt nước. Nói chuyện chân thành làm sâu thêm gắn kết.' },
        warn: 'Đừng hoảng loạn, và đừng quyết điều gì theo cảm xúc nhất thời.',
        tip: 'Hôm nay hãy sao lưu giấy tờ và dữ liệu quan trọng.'
      },
      rev: {
        kw: ['Tránh được', 'Chuẩn bị', 'Sụp đổ nhỏ', 'Xem xét lại'],
        sym: 'Tòa Tháp ngược. Sự sụp đổ được tránh khỏi, hoặc chỉ là một chấn động nhỏ. Hãy buông thứ cũ bạn đã bám lấy thì sẽ ngăn được tổn thất lớn.',
        now: 'Trước một đổ vỡ lớn, hãy vá từng chút một. Rà soát bây giờ sẽ dễ dàng hơn về sau.',
        t: { all: 'Đừng bỏ qua những khó chịu nhỏ; hành động sớm sẽ may mắn.', love: 'Hãy vá sớm những rạn nhỏ trong mối quan hệ. Dành thời gian để nói chuyện.', money: 'Hãy xem lại sớm mọi khoản chi hay hợp đồng có cảm giác mạo hiểm.', work: 'Hãy hỏi ý và báo cáo sớm, trước khi vấn đề lớn dần.', people: 'Làm rõ sớm những hiểu lầm nhỏ mang lại an tâm.' },
        warn: 'Trì hoãn việc rà soát.',
        tip: 'Hôm nay hãy xử lý sớm một điều đang làm bạn bận lòng.'
      }
    },
    {
      id: 17, name: 'Ngôi Sao', en: 'The Star', elem: 'Gió', astro: 'Bảo Bình', glyph: '✦',
      up: {
        kw: ['Hy vọng', 'Chữa lành', 'Cảm hứng', 'Ước nguyện'],
        sym: 'Dưới một ngôi sao lớn sáng giữa trời đêm, một người phụ nữ trần rót nước xuống mặt đất. Lá bài thể hiện hy vọng lặng lẽ và sự chữa lành sau cơn bão. Ước nguyện của bạn đã chạm tới vũ trụ.',
        now: 'Hãy tiếp tục hy vọng. Sau cơn bão bầu trời luôn quang đãng. Ước mơ và mong ước của bạn đã bắt đầu chuyển động.',
        t: { all: 'Ngày xuất hiện những dấu hiệu tươi sáng. Hãy viết ước mơ và mục tiêu ra giấy.', love: 'Dấu hiệu đang đến gần tình yêu lý tưởng. Hãy cởi mở và cho họ thấy con người thật của bạn.', money: 'Thời điểm ước nguyện dễ thành hiện thực. Hãy lập kế hoạch với trái tim tích cực.', work: 'Ngày cảm hứng dễ giáng xuống. Hãy ghi lại những tia sáng bất chợt.', people: 'Lòng tốt của bạn chữa lành cho người khác. Sức hút tự nhiên của bạn tỏa sáng.' },
        warn: 'Đừng chỉ ước mà thỏa mãn — hãy hành động từng bước.',
        tip: 'Hôm nay hãy ngắm bầu trời đêm hay bật một bài hát yêu thích và nói thành tiếng một ước nguyện.'
      },
      rev: {
        kw: ['Thất vọng', 'Bỏ cuộc', 'Lo âu', 'Gỡ lại hy vọng'],
        sym: 'Ngôi Sao ngược. Ánh sáng hy vọng bị mây che và bạn đang gần bỏ cuộc với một ước mơ. Nhưng ngôi sao chưa tắt. Hãy nhớ lại ước nguyện của mình thêm một lần.',
        now: 'Bạn có đang nghĩ "kiểu gì cũng không thể" không? Hãy thắp lại ngọn đèn hy vọng nhỏ.',
        t: { all: 'Lo lắng về tương lai dễ nổi lên. Viết cảm xúc ra giấy sẽ làm nhẹ đi.', love: 'Thời điểm khoảng cách giữa lý tưởng và thực tế làm bạn bận lòng. Hãy nhìn vào điểm tốt của họ.', money: 'Lo lắng về tiền bạc tương lai dễ xuất hiện. Trước tiên hãy đưa hoàn cảnh hiện tại thành con số.', work: 'Khi động lực thấp, hãy đặt một mục tiêu nhỏ và cảm nhận cảm giác đạt được nó.', people: 'Kỳ vọng quá nhiều làm thất vọng lớn hơn. Hãy chấp nhận mọi thứ như nó đang là.' },
        warn: 'Mất hy vọng và tự trách mình.',
        tip: 'Hãy nhớ một điều bạn yêu thích, hoặc một nơi bạn yêu thích, và kể cho ai đó hôm nay.'
      }
    },
    {
      id: 18, name: 'Mặt Trăng', en: 'The Moon', elem: 'Nước', astro: 'Song Ngư', glyph: '☾',
      up: {
        kw: ['Lo âu', 'Ảo ảnh', 'Tiềm thức', 'Trực giác'],
        sym: 'Con đường nơi hai chú chó hú dưới ánh trăng. Đêm mà những điều không thấy được chao đảo, lo âu hay ảo ảnh dễ nảy sinh. Tuy vậy ánh trăng vẫn đang soi sáng tiềm thức của bạn.',
        now: 'Thời điểm lo âu vô hình lay động bạn. Hãy tách trí tưởng tượng khỏi thực tế và dựa vào lời nói của một người bạn tin cậy.',
        t: { all: 'Ngày thông tin mơ hồ và tin đồn dễ dắt bạn đi sai. Hãy để ý những phỏng đoán và kiểm tra sự thật.', love: 'Thời điểm không thấy được cảm xúc của họ khiến bạn lo. Đừng kết luận bằng cách đoán — hãy hỏi trực tiếp.', money: 'Coi chừng các khoản chi ẩn giấu và đề nghị tiền bạc mờ ám. Hãy thận trọng.', work: 'Thời điểm thông tin rối rắm. Đừng bỏ qua việc xác nhận; hãy giữ điều quan trọng bằng văn bản.', people: 'Dù có thấy khoảng cách, điều đó có thể không có thật. Hãy hỏi thẳng.' },
        warn: 'Đừng để lo âu nuốt chửng, và đừng đưa ra quyết định lớn vào đêm khuya.',
        tip: 'Trước khi ngủ tối nay, hãy nhớ ba điều tốt đẹp trong ngày rồi hãy ngủ.'
      },
      rev: {
        kw: ['Sương tan', 'Sự thật', 'Giải phóng', 'An tâm'],
        sym: 'Mặt Trăng ngược. Sương mù của lo âu tan biến và sự thật hiện ra. Điều từng dẫn bạn đi sai trở nên rõ ràng, lòng bạn lắng xuống.',
        now: 'Thời điểm điều mù mờ trở nên rõ ràng. Giờ thì ổn rồi.',
        t: { all: 'Ngày những điều chưa rõ được làm sáng tỏ. Hãy tiến lên với tự tin.', love: 'Một mối quan hệ mơ hồ có thể trở nên rõ ràng. Nói chuyện chân thành dẫn đến hướng đi yên tâm.', money: 'Bức tranh đầy đủ về các khoản chi hay hợp đồng chưa rõ hiện ra. Thời điểm tốt để sắp xếp lại.', work: 'Câu trả lời cho điều bạn đã do dự xuất hiện và đứng về phía bạn. Hãy tự tin.', people: 'Dấu hiệu hiểu lầm tan biến và trái tim xích lại gần nhau. Hãy chia sẻ cảm xúc chân thành.' },
        warn: 'Đừng để sự thư giãn khiến bạn bỏ qua xác nhận.',
        tip: 'Hôm nay hãy nhớ một điều "mình đã lo nhưng rồi vẫn ổn" và tận hưởng cảm giác nhẹ nhõm.'
      }
    },
    {
      id: 19, name: 'Mặt Trời', en: 'The Sun', elem: 'Lửa', astro: 'Mặt Trời', glyph: '☀',
      up: {
        kw: ['Thành công', 'Niềm vui', 'Sức sống', 'Sự thật'],
        sym: 'Dưới một mặt trời lớn, một đứa trẻ cưỡi ngựa trắng trong niềm hân hoan. Mọi thứ ra ánh sáng — lá bài đầy niềm vui rạng rỡ và sức sống.',
        now: 'Trái tim tươi sáng, tích cực gọi vận may. Hãy tự tin và để ánh sáng của bạn tỏa rạng.',
        t: { all: 'Thuận gió tốt nhất. Hãy sống vui vẻ cả ngày và vận may bất ngờ sẽ thổi vào.', love: 'Ngày được ban phước một buổi hẹn thú vị hay cuộc gặp mới. Nụ cười rạng rỡ làm sức hút của bạn gấp đôi.', money: 'Tin vui về tiền bạc có vẻ sắp đến — thu nhập hay một món quà.', work: 'Ngày nỗ lực của bạn được ghi nhận và bạn có thể trình bày thành quả với niềm tự hào.', people: 'Sự tươi sáng của bạn chiếu sáng những người quanh bạn. Ngày mà sự yêu mến tụ lại.' },
        warn: 'Đừng đắm chìm đến mức quên để ý những người quanh bạn.',
        tip: 'Hôm nay hãy phơi nắng một chút hay đi bộ ngắn ngoài trời để nạp lại.'
      },
      rev: {
        kw: ['U ám', 'Tự phủ định', 'Mệt mỏi', 'Gỡ lại niềm vui'],
        sym: 'Mặt Trời ngược. Mây đôi khi che ánh sáng của bạn. Nhưng mặt trời thực sự vẫn ở đó. Dấu hiệu để gỡ lại ánh sáng của mình.',
        now: 'Bạn có đang nghĩ "người như mình thì sao được" không? Hãy nhớ lại ánh sáng bên trong bạn một lần nữa.',
        t: { all: 'Thời điểm động lực thấp và tâm trạng chùng xuống. Đừng ép — hãy bắt đầu từ điều bạn yêu thích.', love: 'Thời điểm bạn không thấy tự tin vào sức hút của mình. Nhịp của riêng bạn cũng tốt.', money: 'Những triển vọng lạc quan quá mức là điều cấm kỵ. Hãy kiểm tra các con số cho đúng.', work: 'Dù sự ghi nhận hay lời khen không được như kỳ vọng, hãy đừng vội. Năng lực của bạn đang lớn dần.', people: 'Đừng lo quá nhiều về ánh mắt người khác; hãy chọn nơi bạn được là chính mình.' },
        warn: 'Đừng tự tin quá mức, cũng đừng tự phủ định. Hãy tìm sự cân bằng.',
        tip: 'Hôm nay hãy ngước nhìn bầu trời hoặc mặc đồ sáng màu để nhấc tâm trạng lên.'
      }
    },
    {
      id: 20, name: 'Phán Xét', en: 'Judgement', elem: 'Lửa', astro: 'Diêm Vương tinh', glyph: '⚜',
      up: {
        kw: ['Tỉnh thức', 'Tái sinh', 'Quyết tâm', 'Tiếng gọi'],
        sym: 'Mọi người đứng dậy đáp lại tiếng kèn thiên thần. Kinh nghiệm quá khứ được hợp nhất với ý nghĩa, và bạn thức tỉnh với một sứ mệnh mới. Một bước ngoặt lớn trong đời bạn.',
        now: 'Hãy nhìn lại quá khứ và rút ra bài học. Cơ hội thức tỉnh với sứ mệnh và điều bạn thực sự muốn làm.',
        t: { all: 'Ngày tốt cho một quyết định quan trọng. Hãy sắp xếp quá khứ và bước sang bước mới.', love: 'Thời điểm nhìn lại mối quan hệ. Hãy dùng kinh nghiệm quá khứ hướng tới một gắn kết tốt đẹp hơn.', money: 'Thời điểm tốt để bắt đầu cách quản lý tiền trong nhà mới, học từ sai lầm cũ.', work: 'Thời điểm bước ngoặt. Cơ hội đảm nhận sứ mệnh hay vai trò mới.', people: 'Những mối duyên cũ có thể nối lại. Chủ động liên lạc với bạn cũ mang lại kết quả tốt.' },
        warn: 'Đừng bị quá khứ giam lại — hãy nhìn về phía trước.',
        tip: 'Hôm nay hãy nói thành lời một điều bạn muốn thay đổi trong cuộc sống.'
      },
      rev: {
        kw: ['Tự phê bình', 'Trì hoãn', 'Bám lấy quá khứ', 'Chuẩn bị thử lại'],
        sym: 'Phán Xét ngược. Bạn tự trách mình quá mức, hoặc không thể buông những thất bại cũ. Đã đến lúc ngừng phán xét điều đã qua và tha thứ cho bản thân.',
        now: 'Hãy nhẹ tay với sự tự phê bình. Quá khứ đã qua rồi. Hôm nay bạn có thể bắt đầu lại.',
        t: { all: 'Thời điểm những hối tiếc cũ lướt qua tâm trí. Hãy hướng sự chú ý vào điều bạn có thể làm bây giờ.', love: 'Bạn có đang kéo theo một mối tình hay cuộc chia tay cũ không? Hãy để chỗ cho một cuộc gặp mới.', money: 'Để không lặp lại sai lầm cũ, hãy dùng bài học và giữ bình tĩnh.', work: 'Đừng bỏ cuộc bằng câu "muộn quá rồi" — hãy bắt đầu từ điều bạn làm được.', people: 'Hãy buông mối oán cũ thì mối quan hệ bắt đầu chuyển động.' },
        warn: 'Tự trách quá nhiều, và bám lấy quá khứ.',
        tip: 'Để tha thứ cho mình, hôm nay hãy nói thành tiếng: "Lúc đó, mình chỉ làm được đến thế."'
      }
    },
    {
      id: 21, name: 'Thế Giới', en: 'The World', elem: 'Đất', astro: 'Thổ tinh', glyph: '♁',
      up: {
        kw: ['Hoàn thành', 'Thành tựu', 'Hợp nhất', 'Tự do'],
        sym: 'Một nhân vật khiêu vũ trong vòng hoa nguyệt quế. Mọi nguyên tố hòa vào làm một và một chu kỳ lớn hoàn tất. Lá bài nơi nỗ lực của bạn kết trái và thế giới của bạn mở rộng.',
        now: 'Thời điểm công việc lâu dài hoàn tất. Với tự tin, hãy chuyển sang giai đoạn kế tiếp.',
        t: { all: 'Ngày mọi thứ dễ hoàn thành và thành công. Mục tiêu của một dự án quan trọng hiện ra.', love: 'Thời điểm mối quan hệ sâu đậm và bước sang giai đoạn mới. Ngày tốt cho một bước lớn — lời cầu hôn, về ở chung.', money: 'Phần thưởng cho việc đạt mục tiêu có thể đến. Đầu tư vào du lịch hay học tập cũng may mắn.', work: 'Ngày một phần công việc thành hình và khép lại một chương. Hãy nghĩ về bước tiếp theo.', people: 'Bạn có thể gặp những người tầm nhìn rộng, và thế giới của bạn mở rộng.' },
        warn: 'Đừng vì thỏa mãn với hoàn thành mà ngừng học.',
        tip: 'Hôm nay hãy nhìn lại những gì bạn đã làm được và tự thưởng cho mình.'
      },
      rev: {
        kw: ['Chưa hoàn tất', 'Trì trệ', 'Mở rộng tầm nhìn', 'Thêm một cú đẩy nữa'],
        sym: 'Thế Giới ngược. Gần hoàn tất nhưng còn thiếu một bước. Hãy mở rộng tầm nhìn và đổi góc độ, con đường tới hoàn thành sẽ xuất hiện.',
        now: 'Mục tiêu đã trong tầm mắt. Đừng vội — hãy hoàn thành phần còn lại cẩn thận.',
        t: { all: 'Hoàn thành đã cận kề nhưng khâu cuối dễ cẩu thả. Hãy kiểm tra lần cuối cho đàng hoàng.', love: 'Thời điểm trượt nhau dễ xảy ra trong mối quan hệ. Hãy nhìn họ bằng trái tim rộng mở.', money: 'Hãy giữ các khoản chi lớn ở mức vừa phải. Hãy xem lại kế hoạch.', work: 'Hãy kiểm tra kỹ để công việc khép lại không có lỗ hổng.', people: 'Mở rộng tầm nhìn giúp bạn chọn và giữ người tốt hơn.' },
        warn: 'Sốt ruột và kết thúc cẩu thả.',
        tip: 'Hôm nay hoàn thành một việc đã dừng ở "một bước cuối".'
      }
    }
  ];

  /* ── 関数 ─────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return TOPICS[0]; }
  function shuffleDeck() {
    var d = TAROT.map(function (c) { return c; });
    for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t; }
    return d;
  }
  function dirLabel(rev) { return rev ? 'Ngược' : 'Xuôi'; }
  function side(pick) { return pick.rev ? pick.card.rev : pick.card.up; }
  function elementStats(picks) {
    var cnt = {}, order = [], i, e;
    for (i = 0; i < picks.length; i++) { e = picks[i].card.elem; if (!cnt[e]) { cnt[e] = 0; order.push(e); } cnt[e]++; }
    var sorted = order.slice().sort(function (a, b) { return cnt[b] - cnt[a]; });
    return { cnt: cnt, order: order, top: sorted[0], second: sorted[1] || '', allSame: order.length === 1 };
  }
  function numberPattern(picks) {
    var nums = picks.map(function (p) { return p.card.id; }).sort(function (a, b) { return a - b; });
    var out = [];
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('Số liên tiếp (' + nums.join(' · ') + ') — câu chuyện chuyển nhanh và kết luận đã gần kề.');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? 'Cả ba đều chẵn — dòng chảy hướng về sự ổn định và trật tự.' : 'Cả ba đều lẻ — năng lượng thay đổi và chuyển động mạnh.');
    if (nums.indexOf(0) >= 0) out.push('Có Kẻ Khờ (0) — hạt giống của một khởi đầu mới đi cùng.');
    if (nums.indexOf(10) >= 0) out.push('Có Bánh Xe Vận Mệnh (10) — một dòng chảy của những bước ngoặt đang vận hành.');
    if (nums.indexOf(21) >= 0) out.push('Có Thế Giới (21) — sự hoàn tất và viên mãn của một chu kỳ đi kèm.');
    if (!out.length) out.push('Các số ' + nums.join(' · ') + ' — mỗi lá bài mang số của mình đều giữ cân bằng ở vị trí riêng.');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = 'Dòng chảy bắt đầu với [' + c1.card.name + ' ' + dirLabel(c1.rev) + '] ở vị trí Quá khứ, nay là [' + c2.card.name + ' ' + dirLabel(c2.rev) + '] — năng lượng cốt lõi của "' + s2.kw[0] + '" — hướng về Tương lai tới [' + c3.card.name + ' ' + dirLabel(c3.rev) + '] — năng lượng cốt lõi của "' + s3.kw[0] + '] — từ khóa "' + s1.kw[0] + '" là chìa khóa từ quá khứ; trung tâm hiện tại là "' + s2.kw[0] + '", và lời khuyên phía trước là "' + s3.kw[0] + '".';
    var dirTxt;
    if (revCount === 0) dirTxt = 'Cả ba lá đều xuôi — thời điểm năng lượng chảy ra ngoài tốt. Quyết định và hành động diễn ra tương đối suôn sẻ.';
    else if (revCount === 3) dirTxt = 'Cả ba lá đều ngược — thời điểm dòng chảy quay vào trong. Hãy chậm lại và dồn năng lượng vào việc sắp xếp, xây lại.';
    else if (revCount === 1) dirTxt = 'Xuôi ' + upCount + ' · 1 ngược — dòng chảy chính vẫn suôn sẻ. Chỉ dừng một chút để kiểm tra vị trí (hoặc chủ đề) của lá ngược.';
    else dirTxt = '1 xuôi · 2 ngược — dòng chảy đang hãm. Thay vì cố vượt qua, hãy sắp xếp phương hướng và cảm xúc trước.';
    var elemTxt;
    if (es.allSame) elemTxt = 'Cả ba cùng mang nguyên tố ' + es.top + ' (' + ELEM[es.top].txt + '). Một lực tập trung về một hướng — ' + es.top + 'Hãy dùng thế mạnh của nó, và nếu đi quá xa thì đưa các nguyên tố khác vào cân bằng.';
    else if (es.order.length === 2) elemTxt = es.top + ' nguyên tố dẫn đầu với ' + es.cnt[es.top] + ' lá, còn ' + es.second + ' thêm một lá để cân bằng. ' + es.top + ' (' + ELEM[es.top].txt + ') là dòng chảy trung tâm, và ' + es.second + ' (' + ELEM[es.second].txt + ') bù vào chỗ còn thiếu.';
    else elemTxt = 'Cả ba trải rộng trên ' + es.order.join(' · ') + ' nguyên tố. Với nhiều nguyên tố cùng vận động, điều quan trọng là đừng tham và đặt ra một ưu tiên.';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + ' lá · ' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '[' + c3.card.name + ' ' + dirLabel(c3.rev) + '] ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '[' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '] ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '"' + s1.kw[0] + '" → "' + s2.kw[0] + '" → "' + s3.kw[0] + '" theo thứ tự đó. ' + tp.label + ' chủ đề nghiêng về ' + (revCount <= 1 ? 'tiến lên và thu hoạch' : 'xem lại và chuyển hướng') + '.';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return 'Đã chọn <b>3 / 3</b> — đang mở các lá bài…';
    var q = topicById(state.topic).q;
    return 'Câu hỏi: <b>' + esc(q) + '</b><br>Đã chọn <b>' + n + ' / 3</b> · ' + (n + 1) + ' vị trí lá: <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + ' lá" ' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + ' lá · ' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
      '<div class="tc-flip" data-tr-flip="' + idx + '"><div class="tc-inner"><div class="tc-face tc-back"><span class="moon">☾</span></div>' +
      '<div class="tc-face tc-front' + (rev ? ' rev' : '') + '"><div class="tc-art"><span class="tc-num">' + ROMAN[c.id] + '</span><span class="tc-glyph">' + c.glyph + '</span><span class="tc-cname">' + esc(c.name) + '</span></div></div></div></div>' +
      '<div class="tr-cardtitle">' + esc(c.name) + ' <span>' + dirLabel(rev) + ' · ' + esc(c.elem) + '</span></div>' +
      '<span class="tc-dir ' + (rev ? 'rev' : 'up') + '">' + (rev ? '↺ Ngược' : '↑ Xuôi') + '</span></div>';
  }
  function depthHTML(pick, idx, topicId) {
    var c = pick.card, s = side(pick), rev = pick.rev, tp = topicById(topicId);
    var otherTopics = TOPICS.filter(function (t) { return t.id !== tp.id; });
    var h = '<div class="tr-depth">';
    h += '<div class="tr-depth-head"><span class="tr-idx">' + (idx + 1) + '</span><h3>' + esc(c.name) + ' <span class="tr-poslabel">' + dirLabel(rev) + '</span></h3></div>';
    h += '<p class="tr-meta">' + (idx + 1) + ' lá · ' + POS[idx].name + ' · ' + ROMAN[c.id] + ' ' + esc(c.en) + ' · Nguyên tố: ' + esc(c.elem) + ' · Hành tinh chi phối: ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 Đọc sâu biểu tượng</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 Áp dụng vào hoàn cảnh hiện tại của bạn</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + ' đọc</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ Coi chừng</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ Lời khuyên thực tế</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>Xem bài đọc cho các chủ đề khác nữa (Tổng quan · Tình duyên · Tài lộc · Công việc · Quan hệ)</summary><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">BÀI ĐỌC 3 LÁ · ' + esc(combined.topic.label) + '</span>';
    h += '<h3>Bài đọc tổng hợp ba lá bài</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 Dòng chảy năng lượng qua ba lá</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 Tổ hợp nguyên tố</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 Mẫu con số</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 Cân bằng xuôi và ngược</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + ' phán quyết</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ Điều bạn phải làm ngay</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ Điều nên tránh</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 Màu sắc & giờ may mắn hôm nay</b><p>Nguyên tố may mắn <b>' + esc(combined.luck.elem) + '</b> — màu <b>' + esc(combined.luck.color) + '</b> · giờ <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">Bài tarot chỉ để giải trí và tham khảo. Với quyết định lớn, hãy dựa vào chuyên gia hoặc phán đoán của chính bạn.</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 Trải bài Tarot 3 lá của bạn <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">Câu hỏi: ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">Đọc sâu từng lá bài</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 Rút lại</button><button type="button" data-tr-action="share">📋 Sao chép &amp; chia sẻ kết quả</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 Hồng Nguyệt Saju DayLuck · Trải bài Tarot 3 lá [' + combined.topic.label + ']');
    lines.push('Câu hỏi: ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + ' lá · ' + POS[i].name + ' — ' + p.card.name + ' (' + dirLabel(p.rev) + ') / ' + s.kw.join(', '));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— Phán quyết: ' + combined.oneLine);
    lines.push('✅ Phải làm: ' + combined.must);
    lines.push('⚠️ Nên tránh: ' + combined.avoid);
    lines.push('🍀 Màu sắc & giờ may mắn: ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/vi/#tarot');
    return lines.join('\n');
  }

  /* ── 画面描画・操作 ─────────────────────────────────── */
  function $(id) { return DOC ? DOC.getElementById(id) : null; }
  function renderTopics() { var el = $('tr-topics'); if (el) el.innerHTML = topicChipsHTML(); }
  function renderDeck() { var el = $('tr-deck'); if (el) el.innerHTML = deckHTML(); var pr = $('tr-progress'); if (pr) pr.innerHTML = progressHTML(); }
  function paintDeckButtons() {
    var el = $('tr-deck'); if (!el) return;
    var btns = el.querySelectorAll('.tr-card-btn');
    for (var i = 0; i < btns.length; i++) {
      var idx = Number(btns[i].getAttribute('data-tr-slot'));
      var picked = state.picked.some(function (p) { return p.slot === idx; });
      if (picked) btns[i].classList.add('picked');
      btns[i].disabled = picked || state.picked.length >= 3;
    }
    var pr = $('tr-progress'); if (pr) pr.innerHTML = progressHTML();
  }
  function reveal() {
    var res = $('tr-result'); if (!res) return;
    res.innerHTML = resultHTML();
    state.revealed = true;
    paintDeckButtons();
    var flips = res.querySelectorAll('.tc-flip');
    for (var i = 0; i < flips.length; i++) { (function (el, idx) { setTimeout(function () { el.classList.add('flipped'); }, 120 + idx * 300); })(flips[i], i); }
    if (typeof G.syncAdSlots === 'function') { try { G.syncAdSlots('play'); } catch (e) { } }
    if (typeof G.save === 'function') { try { G.save('Tarot · ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? ' (Ngược)' : ''); }).join(' → ') + ' · ' + side(state.picked[2]).kw[0]); } catch (e) { } }
    try { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }
  function pickSlot(slotIdx) {
    if (state.revealed || state.picked.length >= 3) return;
    if (state.picked.some(function (p) { return p.slot === slotIdx; })) return;
    var card = state.deck[slotIdx];
    if (!card) return;
    state.picked.push({ slot: slotIdx, card: card, rev: Math.random() < 0.5 });
    paintDeckButtons();
    if (state.picked.length === 3) setTimeout(reveal, 420);
  }
  function reset() {
    state.deck = shuffleDeck(); state.picked = []; state.revealed = false;
    var res = $('tr-result'); if (res) res.innerHTML = '';
    renderDeck();
    var d = $('tr-deck'); if (d) { try { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { } }
  }
  function setTopic(id) { state.topic = id; renderTopics(); renderDeck(); var res = $('tr-result'); if (res) res.innerHTML = ''; state.picked = []; state.revealed = false; }
  function showModal(title, text) {
    var old = DOC.getElementById('tr-modal'); if (old) old.parentNode.removeChild(old);
    var d = DOC.createElement('div'); d.id = 'tr-modal'; d.className = 'dl-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '</p></div><button type="button" class="dl-modal-close">Đóng</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = 'Hồng Nguyệt Saju DayLuck · Tarot 3 lá';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('Đã sao chép', text); }, function () { showModal('Sao chép kết quả', text); });
    } else showModal('Sao chép kết quả', text);
  }
  function bind() {
    var topicsEl = $('tr-topics'); if (topicsEl) topicsEl.addEventListener('click', function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-topic]') : null; if (b) setTopic(b.getAttribute('data-tr-topic')); });
    var deckEl = $('tr-deck'); if (deckEl) deckEl.addEventListener('click', function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-slot]') : null; if (b && !b.disabled) pickSlot(Number(b.getAttribute('data-tr-slot'))); });
    var resEl = $('tr-result'); if (resEl) resEl.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-action]') : null; if (!b) return;
      var act = b.getAttribute('data-tr-action');
      if (act === 'again') reset(); else if (act === 'share') shareResult();
    });
  }
  function init() {
    if (!DOC || state.inited) return; state.inited = true;
    if (!state.deck.length) state.deck = shuffleDeck();
    renderTopics(); renderDeck(); bind();
  }
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }

  G.DAYLUCK_JA_TAROT = { version: '1.0', cards: TAROT, topics: TOPICS, init: init, reset: reset, setTopic: setTopic, pickSlot: pickSlot, _state: state, _combined: buildCombined, _resultText: resultText };
})();
