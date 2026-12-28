/*!
 * ja-animal.js — DayLuck 日本語版「動物顔診断」
 *  · 100% クライアントサイド: 選んだ写真はサーバーに送信・保存されず、ブラウザの中だけで解析。
 *  · 64×64 Canvas で顔の明るさ・コントラスト・色温度・彩度・エッジ・上下左右のバランス・縦横比を抽出
 *    → 決定論的マッチング（同じ写真＝いつも同じ動物・同じ順位・同じシンクロ率）。
 *  · 韓国版 animal.js と同じ特徴量抽出・同じ種ごとの特徴ベクトルを共有し、日本語の62種データで表示。
 *  · 観相ポイント（観相学の言い回しを使った娯楽向け読み）・結果カード画像保存・コピー・シェア。
 */
(function () {
  'use strict';
  var G = typeof window !== 'undefined' ? window : {};
  var DOC = typeof document !== 'undefined' ? document : null;

  function $(id) { return DOC.getElementById(id); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function c01(v) { return clamp(v, 0, 1); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  /* ── 動物62種データ（特徴ベクトル v は韓国版150種と共通: [明るさ, コントラスト, 暖かさ, 彩度, エッジ, 上下均衡, 左右均衡, 縦横比]）── */
  var SPECIES = [
    { id: 'husky', name: 'Chó Husky Siberia', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: 'Người bạn đồng hành đáng tin, giấu lòng trung thành sau đôi mắt sắc lạnh',
      pros: ['Lòng trung thành sâu sắc: một khi đã mở lòng, bạn giữ họ bên mình đến phút cuối', 'Sự nhanh trí và phán đoán tìm ra lối đi ngay cả trên băng', 'Sự gan dạ khiến đôi mắt càng trong hơn lúc mọi thứ càng khó'],
      twist: 'Trái ngược với ấn tượng lạnh lùng — một người ngọt ngào mà cái đuôi không ngừng vẫy trước người mình yêu', match: 'Chó Golden Retriever', caution: 'Cáo Fennec',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'Sói xám', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: 'Khí chất quyến rũ trầm lặng, ý chí mạnh mẽ. Trung thành đến cùng với người của mình',
      pros: ['Khả năng dẫn dắt lặng lẽ, đọc hướng đi trước cả bầy', 'Phán đoán điềm tĩnh nhìn ra dòng chảy thay vì đứng giữa', 'Nâng niu lâu dài những mối quan hệ được xây bằng sự chăm chút'],
      twist: 'Yêu thời gian một mình, nhưng chờ tiếng gọi của bạn đồng hành hơn ai hết', match: 'Chó Akita', caution: 'Cáo đỏ',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'Chó Golden Retriever', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'Một người cuốn hút như ánh mặt trời, chỉ cần ở đó là không khí dịu lại',
      pros: ['Hơi ấm khiến cả người lạ cũng thấy thư giãn tự nhiên', 'Sự quan tâm không thể bỏ mặc ai đang gặp khó khăn', 'Trái tim chân chất nhận ra những niềm vui nhỏ và mừng cho nó'],
      twist: 'Dịu dàng với mọi người, nhưng thầm kín lại chiếm hữu nhất', match: 'Chó Shiba Inu', caution: 'Báo đen',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'Cáo Fennec', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: 'Nhà chiến lược nhỏ mà đôi tai lớn không bao giờ bỏ lỡ cơ hội',
      pros: ['Thính giác tinh tế lắng nghe kỹ càng và luôn đi trước một bước', 'Nghịch lý giữa thân hình nhỏ và những quyết định táo bạo', 'Sức hút ngây thơ và sự dí dỏm khiến người khác thấy dễ chịu'],
      twist: 'Trông vô tư, nhưng thực ra tính rất kỹ cho tương lai', match: 'Chó Pomeranian', caution: 'Sư tử',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: 'Chó Shiba Inu', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: 'Bạn đồng hành kiêu hãnh giữ nhịp của riêng mình',
      pros: ['Sức mạnh nội tâm coi trọng chính kiến hơn là sự tán thành của người khác', 'Sự điềm tĩnh biết đến sạch sẽ và chừng mực', 'Lòng trung thành không dao động một khi đã quyết'],
      twist: 'Ngoài lạnh trong nóng — một người ngại ngùng mà chẳng hiểu sao lại đã ngồi bên cạnh người mình thích', match: 'Chó Golden Retriever', caution: 'Báo đen',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'Báo đen', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: 'Vẻ đẹp đơn độc hòa vào bóng tối. Một khi đã quyết, không ai cản nổi',
      pros: ['Sự tập trung phi thường khi dồn vào một điểm', 'Lòng can đảm mở một con đường không ai đi, một mình', 'Sức hút bí ẩn cảm nhận qua sự hiện diện hơn là lời nói'],
      twist: 'Khó đến gần, nhưng trước người tin cậy lại bám lấy bất ngờ', match: 'Sư tử trắng', caution: 'Chó Shiba Inu',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'Báo tuyết', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: 'Vẻ đẹp cao quý sống giữa núi tuyết. Lặng lẽ nhưng chắc chắn, nhắm đúng mục tiêu',
      pros: ['Con mắt chiến lược quan sát tình hình từ điểm cao', 'Sự nhanh nhẹn mềm dẻo ẩn trong tĩnh lặng', 'Lòng tốt tận tụy đến mức hơi vụng về'],
      twist: 'Trông lạnh lùng, nhưng thực ra là người cô đơn nhất', match: 'Cáo Bắc Cực', caution: 'Báo đen',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'Mèo Maine Coon', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: 'Sự hiện diện đáng tin với phong thái cao quý và trái tim rộng lớn',
      pros: ['Điềm tĩnh mà có uy, và hào phóng', 'Chăm sóc và che chở cho kẻ yếu', 'Rộng lượng đến mức chẳng bận tâm chuyện nhỏ nhặt'],
      twist: 'Sau gương mặt của vị vua lạnh lùng là niềm mong ngóng cả nhà quay về', match: 'Mèo Ba Tư', caution: 'Báo săn',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'Cáo Bắc Cực', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: 'Kẻ tìm kiếm tinh tế xuất sắc xuất hiện từ cánh đồng tuyết trắng',
      pros: ['Cảm quan và sự quan sát tinh tế tỏa sáng ở những nơi yên ắng', 'Sự tò mò đào sâu đến cùng một điều', 'Tinh thần mềm dẻo không chịu thua cái lạnh'],
      twist: 'Trông như chẳng với tới, nhưng lại lao tới với niềm vui ngây thơ trước thứ mình yêu', match: 'Báo tuyết', caution: 'Sư tử',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'Rái cá', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: 'Người chữa lành vô tư quay vòng vòng trong nước',
      pros: ['Vẻ đáng yêu tự nhiên làm cả căn phòng dịu lại', 'Sự hợp tác nắm tay bạn bè và cùng vui chơi', 'Sự tò mò vô bờ và thích lao vào bất cứ điều gì'],
      twist: 'Lúc nào cũng trông vui vẻ, nhưng khi lo lắng lại muốn nắm tay ai đó', match: 'Hải cẩu Greenland', caution: 'Đại bàng',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'Gấu trúc đỏ', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'Kẻ cầu toàn nóng máu mà trông bộ lông xù thì không ai đoán ra',
      pros: ['Đam mê và sự kỹ lưỡng với thứ mình yêu', 'Sự thư thái đúng nhịp khi ngủ trưa trên cây', 'Vẻ hơi ngố ngố khiến người nhìn phải mỉm cười'],
      twist: 'Trông thong thả, nhưng làm chăm hơn ai hết cho thứ mình thích', match: 'Lửng Tanuki', caution: 'Gấu ngựa châu Á',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'Capybara', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: 'Bậc thầy chữa lành như suối nguồn, không gì làm xao động',
      pros: ['Sức chịu đựng phi thường có thể sống hòa bình với bất kỳ ai', 'Sự ổn định giữ đúng nhịp kể cả khi bị giục', 'Sự hiện diện chỉ cần ở gần là làm căn phòng dịu lại'],
      twist: 'Trông vô tư, nhưng đọc cảm xúc người khác đến từng chi tiết', match: 'Gấu trúc', caution: 'Báo săn',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'Hổ Bengal', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'Sự hiện diện áp đảo khiến mọi người quay lại chỉ với một tiếng gầm',
      pros: ['Động lực mãnh liệt lao về phía trước một khi đã quyết', 'Bản lĩnh và sự lóa mắt đúng lúc cần thiết', 'Tinh thần trách nhiệm mạnh mẽ che chắn bạn đồng hành khỏi nguy hiểm'],
      twist: 'Trông mạnh mẽ, nhưng khi muốn thì đòi hỏi sự yêu thương rất đàng hoàng', match: 'Sư tử', caution: 'Sói xám',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'Chó Border Collie', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: 'Nhanh trí đến vậy, và một người chăm sóc hơi cầu toàn',
      pros: ['Đoán trước người khác cảm thấy gì và hành động nhanh gọn', 'Khả năng giải quyết vấn đề tìm ra cách tốt nhất trong mọi tình huống', 'Trông dễ chán, nhưng thực ra rất chân thành'],
      twist: 'Lúc nào cũng như chạy hết công suất, nhưng đôi khi cũng muốn dựa vào ai đó', match: 'Chó Golden Retriever', caution: 'Báo đen',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'Sư tử', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: 'Phong thái và lòng can đảm xứng tầm ngai vàng. Sẵn sàng làm mọi thứ vì bạn đồng hành',
      pros: ['Sự hiện diện chỉ huy và khí chất người dẫn đầu kéo mọi người đi theo', 'Kiêu hãnh và giữ trọn lời nói', 'Tầm vóc không bao giờ từ bỏ một giấc mơ lớn'],
      twist: 'Mạnh mẽ và ngầu, nhưng khi được khen gương mặt liền dịu lại', match: 'Sư tử trắng', caution: 'Sói xám',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'Báo săn', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: 'Kẻ thách thức phong trần, đẹp và kỷ luật, xé gió lao đi',
      pros: ['Tốc độ và khả năng thực thi lao thẳng tới mục tiêu', 'Gu thẩm mỹ tinh tế và phong cách mạnh mẽ', 'Tinh thần biến sự cạnh tranh thành năng lượng'],
      twist: 'Trông tự tin, nhưng trước trận đấu lớn lại hồi hộp hơn ai hết', match: 'Báo đen', caution: 'Capybara',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'Alpaca', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'Sự dịu dàng tan chảy như áng mây xù',
      pros: ['Cảm giác an toàn mềm mại lặng lẽ quấn quanh trái tim', 'Bản tính hiền hòa, ôn dịu ghét xung đột', 'Cũng thầm giấu một cốt lõi bướng bỉnh, mạnh mẽ'],
      twist: 'Trông dễ tính, nhưng một khi đã quyết thì bướng không chịu nhúc nhích', match: 'Cừu', caution: 'Sư tử',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'Mèo Ba Tư', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: 'Cao quý như vương tộc, sự hiện diện lộng lẫy được thầm ngưỡng mộ',
      pros: ['Cung cách thanh lịch và gu thẩm mỹ tinh tế', 'Ánh mắt lặng lẽ như người đọc được trái tim', 'Một khi đã thân, em ngọt ngào đi đâu cũng ở sát bên'],
      twist: 'Tỏ ra xa cách, nhưng thực ra là người cô đơn nhất', match: 'Mèo Maine Coon', caution: 'Báo săn',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'Đại bàng', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: 'Vị vua của tầm nhìn bao trùm và sự quyết đoán, nhìn con mồi từ bầu trời',
      pros: ['Góc nhìn toàn cảnh quan sát mọi thứ từ trên cao', 'Sự quyết đoán sắc bén không dao động một khi đã quyết', 'Tinh thần kiên cường chịu được cả sự cô độc'],
      twist: 'Trông lạnh lùng xa cách, nhưng lại mong hạnh phúc cho bạn đồng hành hơn ai hết', match: 'Chim ưng', caution: 'Capybara',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'Hải cẩu Greenland', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'Kẻ sống nơi tuyết trắng với đôi mắt tròn đầy sự an ủi tan chảy',
      pros: ['Sức hút tròn trịa, mềm mại chữa lành những ai nhìn vào', 'Nhịp sống thong thả hợp ở đâu cũng được', 'Sự dịu dàng đến mức làm người ta rưng rưng'],
      twist: 'Trông mơ màng, nhưng nhạy cảm với nỗi đau của người khác hơn ai hết', match: 'Rái cá', caution: 'Đại bàng',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'Hươu', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: 'Đáng yêu như tinh linh rừng, với sức mạnh ẩn giấu cảm động',
      pros: ['Vẻ đẹp thanh mảnh và sự nhanh nhẹn', 'Cảnh giác lúc đầu, nhưng hết lòng với người mình tin', 'Cử chỉ dịu dàng hòa tự nhiên vào bất kỳ đâu'],
      twist: 'Trông hiền lành, nhưng ý chí mạnh mẽ đến kinh ngạc', match: 'Thỏ', caution: 'Hổ Bengal',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'Gấu trúc', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: 'Sự cân bằng tinh tế giữa đen và trắng. Cảm giác dễ chịu tự nhiên khiến chỉ nhìn thôi đã thấy vui',
      pros: ['Một hào quang được yêu mến đến mức mọi lỗi đều có thể được tha thứ', 'Thiên tài tận hưởng hạnh phúc — ăn và ngủ', 'Người yêu hòa bình ghét xung đột'],
      twist: 'Trông thong thả, nhưng đúng lúc quan trọng thì làm tròn việc', match: 'Capybara', caution: 'Báo săn',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'Chó Corgi', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: 'Tự tin lớn trong đôi chân ngắn. Người dẫn đầu lao vào vòng tay bạn với nụ cười ngọt ngào',
      pros: ['Tươi sáng và thân thiện — nhanh chóng thân thiết với bất kỳ ai', 'Lòng can đảm không co lại ngay cả trong thân hình nhỏ bé', 'Vẻ hơi lon ton ngộ nghĩnh'],
      twist: 'Lúc nào cũng cười, nhưng thầm là kẻ ghét thua và chăm chỉ', match: 'Chó Shiba Inu', caution: 'Báo đen',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'Gấu ngựa châu Á', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: 'Bạn đồng hành vững chãi của rừng. Thường điềm tĩnh, nhưng nghiêm túc với điều mình bảo vệ',
      pros: ['Tình yêu mạnh mẽ, che chở cho gia đình và bạn đồng hành', 'Sâu thẳm như rừng, đón nhận nỗi đau của người khác', 'Bản lĩnh và sức mạnh đúng lúc cần'],
      twist: 'Trông thong thả, nhưng có trái tim rất mong manh', match: 'Gấu Bắc Cực', caution: 'Sói xám',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'Cú đại bàng', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: 'Vị triết gia uyên bác thắp sáng trí tuệ trong sự tĩnh lặng của đêm',
      pros: ['Trí tuệ sâu sắc nhìn ra bản chất sự việc', 'Yêu những giờ đêm khuya suy nghĩ một mình', 'Người lắng nghe tốt, dịu dàng ôm lấy nỗi lo của người khác'],
      twist: 'Trông bình tĩnh, nhưng vụng về bất ngờ', match: 'Rùa', caution: 'Báo săn',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'Cá heo', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: 'Người nổi tiếng bơi tự do khắp biển, vừa thông minh vừa tươi sáng',
      pros: ['Kỹ năng xã hội kết nối với bất kỳ ai ngay lập tức', 'Sự tò mò trí tuệ và học hỏi nhanh', 'Lòng tốt vui mừng với niềm vui của người khác như của chính mình'],
      twist: 'Lúc nào cũng tươi sáng và được yêu mến, nhưng cũng cần thời gian một mình', match: 'Chim cánh cụt', caution: 'Đại bàng',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'Gấu túi Koala', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: 'Người chữa lành hiền hòa, yêu hòa bình, ngủ trưa trên cây',
      pros: ['Cảm giác thời gian thư thái làm mọi người quanh mình cũng lỏng ra', 'Sự thong thả đúng nhịp giữ khoảng cách lành mạnh với căng thẳng', 'Chân thật và được mọi người yêu mến, đúng như vẻ ngoài'],
      twist: 'Trông lười biếng, nhưng lại đắm mình phi thường vào thứ mình yêu', match: 'Gấu trúc', caution: 'Báo săn',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'Chim cánh cụt', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: 'Lạch bạch trên băng, nhưng là người xây dựng tập thể giàu tình cảm sâu sắc',
      pros: ['Coi trọng bạn đồng hành — gắn kết không lay chuyển và sự hợp tác', 'Sự linh hoạt thích ứng với mọi môi trường', 'Nghiêm túc, chân thành và hơi vụng về'],
      twist: 'Trông đầy sức hút, nhưng thực ra nghiêm khắc về lễ nghĩa và ranh giới', match: 'Cá heo', caution: 'Sói xám',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'Thỏ', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'Đôi tai xù hứng tin đồn từ đâu đó — chuyên gia trong việc được yêu',
      pros: ['Chiếc ăng-ten tinh tế nhận ra cả thay đổi nhỏ', 'Sức mạnh làm dịu tất cả mọi người bằng những cử chỉ đáng yêu', 'Độ nhanh nhẹn và sức bật đáng kinh ngạc'],
      twist: 'Trông dịu dàng, nhưng ý chí mạnh mẽ và rất ghét thua', match: 'Hươu', caution: 'Hổ Bengal',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'Chó Pug', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'Gương mặt nhăn nheo với sức hút gây nghiện. Người tạo không khí khiến ai cũng cười',
      pros: ['Vẻ đáng yêu độc đáo khiến chỉ nhìn là mỉm cười', 'Kỹ năng xã hội ngồi tự nhiên ở trung tâm đám đông', 'Kẻ mê ăn nhạy cảm với những món ngon'],
      twist: 'Lúc nào cũng buồn ngủ, nhưng nhạy cảm với cảm xúc hơn ai hết', match: 'Chó Pomeranian', caution: 'Sư tử',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'Chó Pomeranian', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'Thần tượng rực rỡ quấn trong bộ lông mây xù',
      pros: ['Tươi sáng và hoạt bát — người tạo không khí tiếp năng lượng cho mọi người quanh mình', 'Người ngọt ngào lan tỏa sức hút bằng thân hình nhỏ xíu', 'Kỹ năng xã hội kết bạn với bất kỳ ai thật nhanh'],
      twist: 'Trông đáng yêu, nhưng kiêu hãnh và ghét thua', match: 'Cáo Fennec', caution: 'Báo đen',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'Chó Bichon Frise', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: 'Em cưng được nuông chiều với vẻ đáng yêu như kẹo bông',
      pros: ['Sức mạnh của vẻ xù xì cuốn hút làm tan chảy mọi người xung quanh', 'Thích ở bên người khác — bản tính giàu tình cảm sâu sắc', 'Tươi sáng và nhanh chóng lấy lại tinh thần'],
      twist: 'Chỉ trông đáng yêu, nhưng rất có năng lực và gu riêng mạnh mẽ', match: 'Chó Pomeranian', caution: 'Báo đen',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'Chó Samoyed', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: 'Nụ cười trắng tinh đặc trưng. Thiên thần tuyết ở bên cạnh bất kỳ ai',
      pros: ['Sức mạnh làm bừng sáng cả căn phòng bằng nụ cười không bao giờ tắt', 'Sự tận tụy nghiêng về phía mọi người và trân trọng gia đình', 'Mềm mại và nhân hậu, đúng như vẻ ngoài'],
      twist: 'Sau nụ cười, thực ra hay ôm nỗi lo một mình', match: 'Gấu Bắc Cực', caution: 'Báo đen',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'Cáo đỏ', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'Tinh quái với bộ lông cam và đầy dí dỏm lẫn sức hút',
      pros: ['Sự nhanh trí và sắc bén không bao giờ bỏ lỡ cơ hội', 'Sức hút hơi bí ẩn, lôi cuốn', 'Sự tập trung mạnh đến mức nghiêng về xảo quyệt'],
      twist: 'Trông tinh nghịch, nhưng thực ra nghĩ cho người khác hơn ai hết', match: 'Lửng Tanuki', caution: 'Sư tử',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'Hổ trắng', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: 'Vẻ đẹp cao quý, lạnh lùng tỏa sáng trong bộ lông trắng',
      pros: ['Sự thanh lịch và hiện diện khiến người khác phải giữ khoảng cách', 'Sự tập trung sắc bén không bao giờ để mục tiêu trốn thoát', 'Trái tim đơn độc không chịu bẻ cong niềm tin của mình'],
      twist: 'Trông lạnh lùng, nhưng ngọt ngào vô tận với người mình tin', match: 'Sư tử', caution: 'Sói xám',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'Mèo Russian Blue', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: 'Quý ông bí ẩn, dịu dàng với ánh sáng lặng lẽ trong bộ lông bạc',
      pros: ['Phong thái trầm tĩnh, điềm đạm và khí chất thanh lịch', 'Hơi cảnh giác — cẩn thận trong việc mở lòng với ai', 'Một khi đã thân, lặng lẽ ở bên với sự tận tụy'],
      twist: 'Trông lạnh lùng, nhưng thầm giấu mong muốn được cưng chiều', match: 'Mèo Ba Tư', caution: 'Báo săn',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'Mèo Scottish Fold', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: 'Đôi tai gấp đáng yêu — một cục an ủi dịu dàng, dễ tính',
      pros: ['Chữa lành người nhìn bằng đôi mắt tròn và dáng vẻ thư thái', 'Giỏi hòa nhập nhóm — ôn hòa và hợp tác', 'Giỏi thư giãn ở những nơi yên tĩnh'],
      twist: 'Trông dịu dàng, nhưng là kiểu khá quyết đi con đường riêng', match: 'Mèo Ba Tư', caution: 'Sói xám',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: 'Mèo mướp cam', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'Sức hút trơ trẽn đến mức đáng yêu. Em cưng hào phóng được tất cả yêu mến',
      pros: ['Tính cách đáng mến, thân thiện', 'Táo bạo, mặt dày, hơi rộng lượng', 'Mê ăn — bậc thầy tận hưởng hạnh phúc'],
      twist: 'Trông thong thả, nhưng sắc sảo trong quan sát', match: 'Chó Shiba Inu', caution: 'Báo săn',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: 'Heo may mắn', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'Thần may mắn được tất cả yêu mến. Gọi hạnh phúc đến bằng nụ cười và bữa ăn',
      pros: ['Đầy sức hút — chỉ cần ở đó là làm bừng sáng cả căn phòng', 'Kẻ mê ăn hiểu tường tận những món ngon', 'Mặt dày và vô tư — người lạc quan vui vẻ'],
      twist: 'Trông thư thái, nhưng có cảm giác tiền bạc vững chắc', match: 'Gấu trúc', caution: 'Sói xám',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'Quokka', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: 'Nụ cười trông hạnh phúc nhất thế giới. Thiên thần làm tan chảy trái tim',
      pros: ['Sức hút trong sáng cười không phòng vệ với bất kỳ ai', 'Tò mò, nhanh chóng lao vào bất cứ thứ gì mới', 'Lên hình đẹp và vô cùng đáng yêu'],
      twist: 'Lúc nào cũng cười, nhưng nhạy cảm và cô đơn', match: 'Gấu túi Koala', caution: 'Sói xám',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'Meerkat', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'Một đội quan sát có tinh thần đồng đội tuyệt vời và tính hay tọc mạch',
      pros: ['Tinh thần trách nhiệm luôn trông chừng sự an toàn của bạn đồng hành', 'Con mắt quan sát sắc bén quét từ tư thế đứng thẳng', 'Mối gắn kết bền chặt coi trọng gia đình và đội nhóm'],
      twist: 'Căng thẳng quan sát mọi người, nhưng thật ra chỉ muốn cảm thấy an toàn', match: 'Lửng Tanuki', caution: 'Đại bàng',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'Lửng Tanuki', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: 'Dễ tin và dễ bị lừa — em cưng trong sáng của cả xóm',
      pros: ['Trái tim trong sáng tin vào con người, và lòng bao dung ấm áp', 'Sức mạnh làm dịu cả căn phòng bằng phong thái thư thái', 'Khéo léo bất ngờ, với nhiều khôn ngoan của cuộc sống'],
      twist: 'Trông thong thả, nhưng nhạy cảm với nỗi đau của người khác hơn ai hết', match: 'Gấu mèo Mỹ', caution: 'Sói xám',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'Gấu mèo Mỹ', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'Kẻ mê ăn tinh nghịch. Bậc thầy gọn gàng xử lý mọi thứ ngăn nắp',
      pros: ['Đôi tay nhanh nhẹn làm mọi thứ gọn ghẽ', 'Tò mò, thử thách những điều mới lần lượt', 'Bản tính hơi tinh nghịch làm bừng sáng căn phòng'],
      twist: 'Trông tinh nghịch, nhưng rất nhạy cảm và chăm chỉ', match: 'Lửng Tanuki', caution: 'Sư tử',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'Sóc', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: 'Người thợ nhỏ bé chăm chỉ cặm cụi nhặt hạt',
      pros: ['Sự bền bỉ giỏi tiết kiệm từng chút một', 'Chạy nhảy loanh quanh với đầy sức hút và sự nhanh nhẹn', 'Xử lý khủng hoảng vững vàng, không bao giờ sơ suất'],
      twist: 'Bận rộn đến vậy, nhưng thật ra lại thích một chén trà chậm rãi', match: 'Thỏ', caution: 'Sói xám',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'Gấu Bắc Cực', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: 'Đứng trên vùng đất băng — trắng tinh, tấm lòng bao dung rộng lớn',
      pros: ['To lớn và dịu dàng — cảm giác an toàn được che chở', 'Sự kiên nhẫn không chịu thua môi trường khắc nghiệt', 'Rộng lượng và không câu nệ tiểu tiết'],
      twist: 'Trông to lớn, cứng cỏi, nhưng thực ra là em bé to xác', match: 'Chó Samoyed', caution: 'Sư tử',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: 'Ngựa', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: 'Người tạo không khí của tự do và đam mê phi nước đại khắp đất liền',
      pros: ['Động lực tiến tới mạnh mẽ, tràn đầy hành động', 'Sức hút tràn đầy năng lượng kéo mọi người đi theo', 'Thẳng thắn và chân thành — mát lành'],
      twist: 'Trông như kẻ yêu tự do, nhưng hết lòng vì người mình yêu', match: 'Cá heo', caution: 'Rùa',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'Cừu', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'Mềm mại như bộ lông xù — tâm hồn dịu dàng được mọi người yêu mến',
      pros: ['Dịu dàng và tốt bụng, ghét xung đột', 'Sự hợp tác cho thấy sức mạnh khi có bạn đồng hành', 'Sức hút hơi lo lắng'],
      twist: 'Trông hiền lành, nhưng cắm rễ vào điều mình yêu', match: 'Alpaca', caution: 'Sư tử',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'Chim ưng', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: 'Ngôi sao tốc độ một đòn hạ gục, lao xuống với vận tốc 300 km/h',
      pros: ['Sự quyết đoán và tốc độ lao thẳng không chút do dự', 'Con mắt sắc bén đánh giá con mồi từ nơi cao', 'Sự tập trung cao và óc thẩm mỹ ngầu'],
      twist: 'Tạo dáng ngầu, nhưng tinh nghịch trước bạn đồng hành', match: 'Đại bàng', caution: 'Capybara',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'Công', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: 'Ngôi sao lộng lẫy, kiêu hãnh xòe đuôi làm lóa mắt',
      pros: ['Hào quang lộng lẫy và gu thẩm mỹ bắt mắt', 'Sức mạnh trình diễn tỏa sáng rực rỡ hơn khi được khen', 'Lòng kiêu hãnh cao và tài thể hiện bản thân'],
      twist: 'Trông đầy tự tin, nhưng không có lời khen là xẹp xuống', match: 'Hồng hạc', caution: 'Sói xám',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'Hồng hạc', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'Đứng trên đôi chân hồng dài — duyên dáng, sành điệu, đóa hoa của đàn',
      pros: ['Thích sống bầy đàn — giỏi giao tiếp và tươi sáng', 'Phong cách duyên dáng và gu thẩm mỹ xuất sắc', 'Sự cân bằng khi đứng một chân = sự khéo léo'],
      twist: 'Sành điệu và lộng lẫy, nhưng là người bạn chu đáo biết nghĩ cho người khác', match: 'Công', caution: 'Sói xám',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'Vịt', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'Bơi trên mặt nước yên ả — dễ tính, đáng yêu, một người chữa lành',
      pros: ['Ôn hòa và hợp tác với mọi người', 'Điềm tĩnh trên mặt nước, nhưng dưới nước chèo vất vả — người chăm chỉ', 'Sức hút hơi đãng trí'],
      twist: 'Trông thong thả, nhưng có năng lực và ý chí mạnh mẽ', match: 'Chim cánh cụt', caution: 'Sư tử',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'Vẹt', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'Người tạo không khí sống động làm bừng sáng căn phòng bằng bộ lông rực rỡ và tiếng ríu rít',
      pros: ['Người nói chuyện khéo làm những người quanh mình tươi vui', 'Kiểu học bắt chước nhớ từng chữ chính xác', 'Sức hút đầy màu sắc, cá tính'],
      twist: 'Trông nói nhiều, nhưng cũng coi trọng thời gian suy nghĩ một mình', match: 'Công', caution: 'Sói xám',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'Rùa', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'Chậm mà không bao giờ lùi. Biểu tượng của trường thọ và trí tuệ',
      pros: ['Sự ổn định không bao giờ vội vàng hay hoảng hốt, giữ đúng nhịp của mình', 'Trí tuệ điềm tĩnh nghĩ xa về lâu dài', 'Giữ nhịp riêng đến mức bướng bỉnh'],
      twist: 'Trông chậm chạp, nhưng sức mạnh ở vạch đích thì được bảo đảm', match: 'Capybara', caution: 'Báo săn',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'Cá voi sát thủ', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: 'Được gọi là vua của biển — quý tộc đen trắng đầy trí tuệ và sức hút',
      pros: ['Trí thông minh cao và tính xã hội đi săn hợp tác', 'Phán đoán dứt khoát, rõ ràng', 'Sức hút dẫn dắt cả đàn'],
      twist: 'Vua biển ngầu cũng tinh nghịch trước bạn đồng hành', match: 'Cá heo', caution: 'Sói xám',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'Hải cẩu lông', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: 'Đứa trẻ nhanh nhẹn, tò mò di chuyển tự do giữa biển và đất liền',
      pros: ['Vẻ thông minh, khéo léo xoay bóng trên mũi', 'Động lực tự do bơi nhanh nhẹn khắp biển', 'Một chùm cử chỉ đáng yêu'],
      twist: 'Trông vui vẻ, nhưng là em bé to xác hay cô đơn', match: 'Rái cá', caution: 'Đại bàng',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'Sư tử trắng', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: 'Vị vua quý tộc như ảo ảnh với bờm trắng tung bay',
      pros: ['Sự hiện diện đáng kính nể và phong thái người dẫn đầu', 'Kiêu hãnh và mạnh mẽ trong việc giữ vững niềm tin', 'Trái tim ấm áp bảo vệ bạn đồng hành'],
      twist: 'Mạnh mẽ và oai hùng, nhưng cô đơn hơn ai hết và khát khao yêu thương', match: 'Sư tử', caution: 'Sói xám',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'Hổ Siberia', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: 'Con hổ hùng mạnh nhất lịch sử, cai trị vùng giá lạnh khắc nghiệt',
      pros: ['Sự dẻo dai và sức sống áp đảo bất chấp tuyết dày', 'Sự độc lập một mình canh giữ lãnh thổ rộng lớn', 'Sự kiên trì bền bỉ không bao giờ để con mồi trốn thoát'],
      twist: 'Ngay cả mãnh thú không biết sợ cũng bám lấy bất ngờ trước bạn đồng hành', match: 'Hổ trắng', caution: 'Sói xám',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: 'Chó Akita', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: 'Nổi tiếng là Hachiko — chú chó Nhật trang nghiêm đầy lòng trung thành',
      pros: ['Lòng trung thành sâu sắc phụng sự người chủ đã chọn suốt đời', 'Phong thái vững chãi, điềm tĩnh, đĩnh đạc', 'Lòng dũng cảm và bổn phận trong việc bảo vệ gia đình'],
      twist: 'Trông ngầu và ít nói, nhưng yêu thương sâu đậm và muốn được cưng chiều', match: 'Chó Shiba Inu', caution: 'Báo đen',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'Bò Tây Tạng', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: 'Người thợ khỏe mạnh, dịu dàng chịu đựng cái lạnh của vùng cao nguyên',
      pros: ['Sự kiên nhẫn và sức bền đứng vững trong mọi môi trường', 'Sự tận tụy lặng lẽ làm việc cho người khác', 'Ôn hòa và ghét xung đột'],
      twist: 'Trông chậm chạp, nhưng rất tinh tế và tốt bụng', match: 'Cừu', caution: 'Sư tử',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: 'Thiên nga', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: 'Lướt duyên dáng trên mặt hồ — biểu tượng của vẻ đẹp tinh tế',
      pros: ['Chuyển động duyên dáng và vẻ đẹp thanh lịch', 'Người chăm chỉ chèo vất vả dưới mặt nước', 'Hết lòng, nâng niu mối gắn kết một khi đã hình thành'],
      twist: 'Trông duyên dáng, nhưng dưới nước làm việc chăm hơn ai hết', match: 'Công', caution: 'Sói xám',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'Axolotl', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'Đôi mang xù đầy sức hút — người chữa lành như đứa trẻ vĩnh cửu',
      pros: ['Vẻ đáng yêu kỳ lạ khiến chỉ nhìn là mỉm cười', 'Trái tim trong sáng không bao giờ quên sự kỳ diệu của trẻ thơ', 'Sự tò mò hứng thú với mọi thứ'],
      twist: 'Trông ngây thơ, nhưng có sự bền bỉ để tái sinh hoàn toàn', match: 'Thỏ', caution: 'Đại bàng',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'Chinchilla', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: 'Bộ lông mềm nhất thế giới — cô công chúa nhỏ gọn gàng',
      pros: ['Trái tim dịu dàng, tinh tế như bộ lông xù', 'Yêu sạch sẽ, dọn dẹp bằng tắm bụi', 'Nhanh nhẹn, nhảy nhót quanh những nơi cao'],
      twist: 'Được quý như công chúa, nhưng thực ra rất kiên nhẫn', match: 'Thỏ', caution: 'Sói xám',
      v: [0.612, 0.175, 0.514, 0.11, 0.454, 0.496, 0.489, 0.58] }
  ];


  /* ── 画像特徴量の抽出（64×64 Canvas・韓国版と同じ式） ─────────────── */
  var FK = ['bright', 'contrast', 'warmth', 'sat', 'edge', 'vert', 'horz', 'aspect'];
  var FW = [1, 1, 1, 0.9, 1, 0.7, 0.6, 0.7];
  var FS = [0.22, 0.13, 0.045, 0.11, 0.30, 0.12, 0.10, 0.18];
  var FWS = FW.reduce(function (a, b) { return a + b; }, 0);

  function extractFeatures(img) {
    var cv = DOC.createElement('canvas');
    cv.width = 64; cv.height = 64;
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    var W = img.naturalWidth || img.width || 64;
    var H = img.naturalHeight || img.height || 64;
    var sq = Math.min(W, H), sx = (W - sq) / 2, sy = (H - sq) / 2;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 64, 64);
    ctx.drawImage(img, sx, sy, sq, sq, 0, 0, 64, 64);
    var d = ctx.getImageData(0, 0, 64, 64).data;
    var N = 4096, lum = new Float32Array(N);
    var sumL = 0, sumR = 0, sumG = 0, sumB = 0, sumSat = 0, i, x, y;
    for (i = 0; i < N; i++) {
      var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      var l = 0.299 * r + 0.587 * g + 0.114 * b;
      lum[i] = l; sumL += l; sumR += r; sumG += g; sumB += b;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      sumSat += (mx - mn) / 255;
    }
    var mean = sumL / N, vr = 0;
    for (i = 0; i < N; i++) { var dl = lum[i] - mean; vr += dl * dl; }
    var std = Math.sqrt(vr / N);
    var gs = 0, gc = 0;
    for (y = 1; y < 63; y++) {
      for (x = 1; x < 63; x++) {
        var p = y * 64 + x;
        var gx = (lum[p - 64 + 1] + 2 * lum[p + 1] + lum[p + 64 + 1]) - (lum[p - 64 - 1] + 2 * lum[p - 1] + lum[p + 64 - 1]);
        var gy = (lum[p + 64 - 1] + 2 * lum[p + 64] + lum[p + 64 + 1]) - (lum[p - 64 - 1] + 2 * lum[p - 64] + lum[p - 64 + 1]);
        gs += Math.sqrt(gx * gx + gy * gy); gc++;
      }
    }
    var edgeRaw = gc ? gs / gc : 0;
    var edge = c01(edgeRaw / 255 * 1.6);
    var topS = 0, midS = 0, botS = 0, leftS = 0, rightS = 0;
    for (y = 0; y < 64; y++) {
      for (x = 0; x < 64; x++) {
        var v = lum[y * 64 + x];
        if (y < 21) topS += v; else if (y > 42) botS += v; else midS += v;
        if (x < 21) leftS += v; else if (x > 42) rightS += v;
      }
    }
    var top = topS / (64 * 21), bot = botS / (64 * 21), mid = midS / (64 * 22), left = leftS / (64 * 21), right = rightS / (64 * 21);
    var ratio = W / H;
    var aspect = c01((Math.log(ratio) / Math.LN2 + 1.5) / 3);
    var h = 2166136261;
    for (i = 0; i < N; i += 7) {
      var q = ((d[i * 4] >> 4) << 8) | ((d[i * 4 + 1] >> 4) << 4) | (d[i * 4 + 2] >> 4);
      h ^= q; h = Math.imul(h, 16777619);
    }
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h >>>= 0;
    return {
      bright: mean / 255, contrast: std / 255,
      warmth: ((sumR - sumB) / N / 255 + 1) / 2,
      sat: sumSat / N, edge: edge,
      vert: ((top - bot) / 255 + 1) / 2,
      horz: ((left - right) / 255 + 1) / 2,
      aspect: aspect,
      top: top / 255, mid: mid / 255, bot: bot / 255,
      width: W, height: H, hash: h
    };
  }

  /* ── 決定論的マッチング（韓国版と同じ式） ───────────────────────── */
  function matchSpecies(f) {
    var arr = SPECIES.map(function (sp) {
      var d = 0;
      for (var i = 0; i < 8; i++) { var dd = (f[FK[i]] - sp.v[i]) / FS[i]; d += FW[i] * dd * dd; }
      return { sp: sp, d: Math.sqrt(d / FWS) };
    });
    arr.sort(function (a, b) { return a.d - b.d || (a.sp.id < b.sp.id ? -1 : 1); });
    var bucket = f.hash % 100;
    var rank = bucket < 42 ? 0 : bucket < 68 ? 1 : bucket < 86 ? 2 : 3;
    var main = arr[rank];
    var top3 = [main];
    for (var i = 0; i < arr.length && top3.length < 3; i++) { if (arr[i].sp.id !== main.sp.id) top3.push(arr[i]); }
    var sync = 97 - Math.min(11, main.d * 8) - rank * 2 + ((f.hash >>> 8) % 4) - 1;
    sync = clamp(Math.round(sync), 82, 97);
    return { ranked: arr, pickIndex: rank, main: main.sp, dist: main.d, sync: sync, top3: top3.map(function (x) { return { sp: x.sp, d: x.d }; }) };
  }

  /* ── 観相ポイント ─────────────────────────────────────────────── */
  function pointBars(f) {
    var eye = clamp(Math.round(35 + f.edge * 62), 35, 99);
    var aura = clamp(Math.round(38 + (f.bright * 0.45 + c01((f.warmth - 0.495) / 0.045) * 0.20 + (1 - c01(Math.abs(f.vert - 0.5) * 4)) * 0.35) * 60), 35, 99);
    var energy = clamp(Math.round(35 + (c01(f.contrast / 0.30) * 0.55 + c01(f.sat / 0.22) * 0.45) * 64), 35, 99);
    var eyeLb = f.edge >= 0.62 ? 'Mắt sắc' : f.edge >= 0.42 ? 'Mắt thông minh' : 'Mắt dịu dàng';
    var auraLb = f.bright >= 0.58 ? 'Rực rỡ và trong trẻo' : f.bright <= 0.30 ? 'Sâu lắng và điềm tĩnh' : 'Dịu dàng thoáng nét tốt bụng';
    var energyLb = energy >= 72 ? 'Năng lượng tràn đầy' : energy >= 55 ? 'Sức mạnh vững vàng vừa phải' : 'Lặng lẽ điềm đạm';
    return [{ key: 'Đôi mắt', lb: eyeLb, v: eye }, { key: 'Khí chất', lb: auraLb, v: aura }, { key: 'Năng lượng', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: 'Thủy', key: 'Điềm tĩnh', color: '#6fb2ff', tip: 'Sắc xanh navy-đen và vẻ mặt điềm đạm; thói quen hít thở chậm như nước' },
    geum: { label: 'Kim', key: 'Quyết đoán', color: '#e3e3ea', tip: 'Điểm nhấn bạc-trắng và ấn tượng dứt khoát; thói quen kết thúc câu gọn gàng' },
    hwa: { label: 'Hỏa', key: 'Đam mê', color: '#ff7b7b', tip: 'Điểm nhấn đỏ-cam và nụ cười tươi; nạp lại năng lượng dưới ánh nắng' },
    to: { label: 'Thổ', key: 'Ổn định', color: '#e0b05a', tip: 'Tông màu be-nâu và nụ cười dễ chịu; ăn uống điều độ và đi dạo' },
    mok: { label: 'Mộc', key: 'Tăng trưởng', color: '#5fcf96', tip: 'Điểm nhấn xanh lá-bạc hà và vẻ mặt tự nhiên; giữ cây xanh gần bên' }
  };
  var TYPES = {
    su: { name: 'Cứng bên trong, mềm bên ngoài', line: 'Như nước lặng đọng — phẳng lặng trên bề mặt, ẩn bên trong một sức mạnh rắn rỏi.' },
    geum: { name: 'Đột phá dứt khoát', line: 'Như kim loại sắc cạnh — đi thẳng con đường mình tin.' },
    hwa: { name: 'Đam mê rực rỡ', line: 'Như ngọn lửa sáng cháy — sưởi ấm những người quanh mình.' },
    to: { name: 'Hiền hòa và đáng tin', line: 'Như đất mẹ rộng lớn — kiểu người đáng tin mang lại bình yên bên cạnh.' },
    mok: { name: 'Cảm hứng lớn lên', line: 'Như cây vươn thẳng — chậm nhưng không gãy, luôn vươn lên.' }
  };

  function buildGwan(f, m) {
    var b = f.bright, c = f.contrast, w = f.warmth, s = f.sat, e = f.edge, v = f.vert, horiz = f.horz, a = f.aspect;
    var warm = c01((w - 0.495) / 0.045);
    var cool = c01((0.505 - w) / 0.045);
    var bal = 1 - c01((Math.abs(v - 0.5) + Math.abs(horiz - 0.5)) * 4);
    var sc = {
      su: 0.45 * cool + 0.30 * (1 - b) + 0.25 * c01(c / 0.25),
      hwa: 0.42 * b + 0.36 * warm + 0.22 * c01(s / 0.22),
      geum: 0.55 * e + 0.30 * c01(c / 0.25) + 0.15 * cool,
      to: 0.40 * (1 - c01(c / 0.24)) + 0.35 * (1 - e) + 0.25 * bal,
      mok: 0.40 * c01((0.5 - a) / 0.35) + 0.30 * b + 0.30 * (1 - e)
    };
    var order = Object.keys(sc).sort(function (p, q) { return sc[q] - sc[p] || (p < q ? -1 : 1); });
    var k1 = order[0], k2 = order[1];
    var e1 = ELM[k1], e2 = ELM[k2], ty = TYPES[k1];
    var firstLine = e1.label + ' – ' + e1.key + ' kết hợp với ' + e2.label + ' – ' + e2.key + ' hòa thành ấn tượng "' + ty.name + '"';
    var firstNote = ty.line + ' ' + e1.label + ' là nền tảng, còn ' + e2.label + ' góp thêm một nét.';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: 'Tài lộc & Tiền bạc', v: jaemul }, { key: 'Vận quý nhân', v: gwiin }, { key: 'Độ phổ biến & sức hút', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = 'Phần trên gương mặt: sáng và rộng mở — khí trán trong rõ nghĩa là tư duy nhanh và đủ khôn ngoan tìm ra lối sớm.';
    else if (f.top < 0.3) sang = 'Phần trên gương mặt: lặng lẽ che kín — trán điềm tĩnh, bên trong sâu hơn vẻ ngoài, người phát muộn về sau càng tỏa sáng.';
    else sang = 'Phần trên gương mặt: cân bằng tốt — tư duy và ý chí cân đối, lớn lên đều đặn theo nhịp riêng.';

    if (e >= 0.60 && c >= 0.15) jung = 'Đường nét của mắt và phần giữa gương mặt sắc rõ — phán đoán nhanh, quyết định dứt khoát.';
    else if (e >= 0.40) jung = 'Phần giữa gương mặt vững và đôi mắt lặng — mang lại sự đáng tin của người biết nghe bạn nói.';
    else jung = 'Mắt dịu dàng với phần giữa gương mặt rộng — mang lại cảm giác an toàn và bao dung.';

    if (f.bot >= 0.48 && warm > 0.15) ha = 'Phần dưới gương mặt ấm áp và miệng mềm — dù không nói nhiều, hơi ấm vẫn tới được người khác.';
    else if (f.bot < 0.3) ha = 'Phần dưới gương mặt gọn chắc — không nhanh bộc lộ cảm xúc, nhưng một khi đã nói ra thì sự chân thành đọng lại lâu.';
    else ha = 'Phần dưới gương mặt nâng đỡ tốt — mọi việc kết thúc gọn ghẽ và giữ đúng lời hứa.';

    var early;
    if (f.top >= f.bot + 0.03) early = 'Dòng chảy mở nhanh — thích ứng nhanh với nơi mới và sớm tìm được thế giới của riêng mình.';
    else if (f.top < f.bot - 0.05) early = 'Dòng chảy nở chậm — trải nghiệm thời xa lạ về sau trở thành nền tảng vững chắc.';
    else early = 'Dòng chảy lớn đều — xếp nền tảng theo nhịp riêng mà không có biến động lớn.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = 'Dòng chảy năng lực hiện qua đường nét — phán đoán và động lực bừng lên, khẳng định vững chỗ đứng.';
    else if (b >= 0.55) middle = 'Dòng chảy lan tỏa rộng rãi — người và cơ hội tụ lại; thời điểm tốt để làm tên tuổi được biết đến.';
    else middle = 'Dòng chảy tích cóp lặng lẽ — sự vững vàng và chữ tín trở thành vũ khí lớn nhất.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'Dòng chảy dễ chịu và ấm áp — người ta tụ đến gần, hơi ấm quay lại đúng bằng lượng đã cho đi.';
    else if (b < 0.35) late = 'Dòng chảy sâu lắng, chín dần — chiều sâu nội tâm tích lũy thời trẻ lặng lẽ tỏa sáng.';
    else late = 'Dòng chảy điềm tĩnh, ổn định — giữ nhịp riêng mà không ép buộc, bạn hưởng lâu dài và viên mãn.';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: 'Phần trên · khí trán', text: sang }, { key: 'Mắt · phần giữa gương mặt', text: jung }, { key: 'Miệng · phần dưới gương mặt', text: ha }],
      life: [{ key: 'Những năm đầu', text: early }, { key: 'Những năm giữa', text: middle }, { key: 'Những năm sau', text: late }],
      tip: e1.tip + '.' + (k1 === 'geum' || k1 === 'su' ? 'Một nụ cười nhẹ còn may mắn hơn nữa.' : 'Giữ ánh mắt lâu hơn một chút sẽ tăng thiện cảm.'),
      animalLine: 'Dòng chảy khí là ' + e1.label + ' – ' + e1.key + ', còn phần kết hòa hợp với khí chất của ' + m.main.name + '.'
    };
  }

  /* ── 結果HTML ─────────────────────────────────────────────────── */
  function barsHTML(items, mode) {
    return items.map(function (it) {
      var lb = mode === 'point' ? '<span class="lb">' + esc(it.key) + '<small>' + esc(it.lb) + '</small></span>' : '<span class="lb">' + esc(it.key) + '</span>';
      return '<div class="an-bar">' + lb + '<span class="mt"><i style="width:' + it.v + '%"></i></span><b class="sc">' + it.v + '</b></div>';
    }).join('');
  }

  function buildResultHTML(m, f, g, photoUrl) {
    var sp = m.main;
    var bars = pointBars(f);
    var top3 = m.top3.map(function (t, i) {
      return '<li' + (i === 0 ? ' class="first"' : '') + '><span class="rk">' + (i + 1) + '</span><span class="em">' + t.sp.emoji + '</span><b>' + esc(t.sp.name) + '</b><em>' + Math.max(82, m.sync - i * 4 - (i ? 1 : 0)) + '%</em></li>';
    }).join('');
    var pros = sp.pros.map(function (p, i) { return '<li><b>' + (i + 1) + '</b>' + esc(p) + '</li>'; }).join('');
    var parts = g.parts.map(function (p) { return '<div class="an-part"><b>' + esc(p.key) + '</b><p>' + esc(p.text) + '</p></div>'; }).join('');
    var life = g.life.map(function (p) { return '<div><b>' + esc(p.key) + '</b><span>' + esc(p.text) + '</span></div>'; }).join('');
    var ad = '';
    try {
      ad = (typeof G.DAYLUCK_AD_SLOT === 'function') ? G.DAYLUCK_AD_SLOT('animal-result-banner', 'animal')
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">Quảng cáo</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 Tày mặt động vật · Kết quả phân tích ảnh</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="Ảnh bạn đã chọn"></div><span class="an-side-cap">Ảnh của bạn</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">Độ đồng bộ <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">Con vật của bạn</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">3 thế mạnh của con vật này</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ Nét hút bất ngờ</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Điểm tướng số <span class="an-sec-sub">Giá trị phân tích ảnh</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Bạn đời hợp · Con vật nên đề phòng</div><div class="an-pair">' +
          '<div class="good"><span>💛 Bạn đời hợp</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ Nên đề phòng</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">3 con vật giống bạn nhất</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 Đọc theo tướng số phương Đông</div>' +
          '<div class="an-gwan-type"><span class="k">Ấn tượng đầu · Kiểu năng lượng</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">Ba vận trong tướng số <span>Dựa trên phân tích ảnh</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">Điểm ấn tượng theo vùng <span>Phần trên · giữa · dưới</span></div>' + parts +
          '<div class="an-gwan-h">Dòng chảy sớm, giữa và muộn đời</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 Một gợi ý may mắn từ tướng số</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' Một bài đọc giải trí mượn thuật ngữ tướng số truyền thống.</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 Lưu ảnh thẻ kết quả</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 Sao chép &amp; chia sẻ kết quả</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">Thử ảnh khác</button>' +
        '</div>' +
        '<p class="an-disclaimer">Bói toán và tướng số chỉ để giải trí và tham khảo; ảnh của bạn không bao giờ rời khỏi thiết bị này.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 Hồng Nguyệt Saju DayLuck · Tày mặt động vật\n' +
      'Con vật sống bên trong tôi là [' + sp.name + ']' + sp.emoji + ' (độ đồng bộ ' + m.sync + '%)\n' +
      '"' + sp.tagline + '"\n' +
      '🔮 Tướng số một dòng: ' + g.firstLine + '\n' +
      '👉 Trong 62 con vật, con nào giống bạn nhất? https://dayluck.net/vi/#animal';
  }

  /* ── 結果カード画像（Canvas 1080×1350） ───────────────────────── */
  function hexRgb(hex) { var h = String(hex || '#888888').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawCover(ctx, img, x, y, w, h) { var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; var sr = w / h, ir = iw / ih, sx = 0, sy = 0, sw = iw, sh = ih; if (ir > sr) { sw = ih * sr; sx = (iw - sw) / 2; } else { sh = iw / sr; sy = (ih - sh) / 2; } ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
  function wrapLines(ctx, text, maxW) { var lines = [], line = '', i, ch; for (i = 0; i < text.length; i++) { ch = text.charAt(i); if (ch === '\n') { lines.push(line); line = ''; continue; } if (ctx.measureText(line + ch).width > maxW && line.length) { var sp = line.lastIndexOf(' '); if (sp > 0 && ch !== ' ') { lines.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { lines.push(line); line = (ch === ' ') ? '' : ch; } } else line += ch; } if (line.length) lines.push(line); return lines; }
  function fitFont(ctx, text, weight, size, family, maxW, minSize) { var s = size; while (s > minSize) { ctx.font = weight + ' ' + s + 'px ' + family; if (ctx.measureText(text).width <= maxW) break; s -= 2; } return s; }

  function buildCardCanvas(photoImg, m, f, g) {
    var W = 1080, H = 1350;
    var cv = DOC.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var sp = m.main;
    var JP = '"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif';
    var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#15090f'); bg.addColorStop(0.55, '#0f0a0e'); bg.addColorStop(1, '#070608');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var gl = ctx.createRadialGradient(W, 0, 0, W, 0, 640);
    gl.addColorStop(0, 'rgba(255,47,85,0.34)'); gl.addColorStop(1, 'rgba(255,47,85,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    var gl2 = ctx.createRadialGradient(0, H, 0, 0, H, 620);
    gl2.addColorStop(0, rgba(sp.c2, 0.20)); gl2.addColorStop(1, rgba(sp.c2, 0));
    ctx.fillStyle = gl2; ctx.fillRect(0, 0, W, H);

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd479'; ctx.font = '900 34px ' + JP; ctx.textAlign = 'left';
    ctx.fillText('Hồng Nguyệt Saju · Tày mặt động vật', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/vi', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('Ảnh của bạn', px + pw / 2, 668);

    var cx = 770, cy = 360, R = 152;
    var bg2 = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    bg2.addColorStop(0, sp.c1); bg2.addColorStop(1, sp.c2);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = bg2; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
    ctx.font = '150px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(sp.emoji, cx, cy + 8);
    ctx.textBaseline = 'alphabetic';
    ctx.font = '900 64px ' + JP; ctx.fillStyle = '#ffd479'; ctx.textAlign = 'center';
    ctx.fillText('→', 592, 380);
    ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('Con vật của bạn', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('Độ đồng bộ ' + m.sync + '%', W / 2, 842);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(140, 872); ctx.lineTo(W - 140, 872); ctx.stroke();

    ctx.fillStyle = '#f5f3f4'; ctx.font = '800 44px ' + JP;
    var tl = wrapLines(ctx, '“' + sp.tagline + '”', 900);
    if (tl.length > 3) { tl = tl.slice(0, 3); tl[2] = tl[2].slice(0, -1) + '…”'; }
    var ty0 = 934;
    tl.forEach(function (line, i) { ctx.fillText(line, W / 2, ty0 + i * 58); });
    var afterTag = ty0 + (tl.length - 1) * 58;

    var gy = afterTag + 66;
    ctx.fillStyle = '#ffb86b'; ctx.font = '800 30px ' + JP;
    ctx.fillText('🔮 Tướng số một dòng', W / 2, gy);
    ctx.fillStyle = '#ffe7b0'; ctx.font = '700 34px ' + JP;
    var glines = wrapLines(ctx, g.firstLine, 940);
    if (glines.length > 2) { glines = glines.slice(0, 2); glines[1] = glines[1].slice(0, -1) + '…'; }
    glines.forEach(function (line, i) { ctx.fillText(line, W / 2, gy + 48 + i * 46); });
    var afterGwan = gy + 48 + (glines.length - 1) * 46;

    var top3line = 'TOP 3  ' + m.top3.map(function (t, i) { return (i + 1) + '. ' + t.sp.name; }).join('  ·  ');
    ctx.fillStyle = '#b8b2ba';
    var ts = fitFont(ctx, top3line, '700', 28, JP, 920, 18);
    ctx.font = '700 ' + ts + 'px ' + JP;
    ctx.fillText(top3line, W / 2, Math.min(afterGwan + 66, 1272));

    ctx.fillStyle = '#ffd479'; ctx.font = '800 28px ' + JP;
    ctx.fillText('Hồng Nguyệt Saju · dayluck.net/vi', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('Tày mặt động vật & tướng số để giải trí', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ Đã sao chép! Dán ở đâu cũng được'); else { try { G.prompt('Nhấn giữ để sao chép đoạn văn bên dưới', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 Đang tạo thẻ…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ Đã lưu ảnh thẻ kết quả!'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ Lưu có vẻ khó. Hãy nhấn giữ để lưu ảnh'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ Không thể lưu ảnh'); }
    };
    img.onerror = function () { flash(btn, '⚠ Không thể lưu ảnh'); };
    img.src = L.url;
  }
  function clearTimers() { state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); state.timers = []; }
  function reset() {
    state.token++; clearTimers(); state.last = null;
    var r = $('an-result'), idle = $('an-idle'), wrap = $('an-preview-wrap'), drop = $('an-drop');
    if (r) r.innerHTML = '';
    if (wrap) wrap.hidden = true;
    if (idle) idle.hidden = false;
    if (drop) drop.classList.remove('dragover');
    var f1 = $('an-file'), f2 = $('an-cam'), pv = $('an-preview');
    if (f1) f1.value = ''; if (f2) f2.value = '';
    if (pv) pv.removeAttribute('src');
    var root = $('animal'); if (root) { try { root.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } }
  }
  function handleFile(file) {
    if (!file) return;
    var okType = (file.type && /^image\//.test(file.type)) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name || '');
    if (!okType) { alert('Chỉ có thể chọn tệp ảnh (JPG · PNG · WEBP)'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('Không tải được ảnh. Vui lòng thử ảnh khác.'); };
    img.src = url;
  }
  function startScan(img, url, token) {
    var idle = $('an-idle'), wrap = $('an-preview-wrap'), pv = $('an-preview'), frame = $('an-frame');
    var scan = $('an-scan'), stx = $('an-scan-text'), fill = $('an-scan-fill'), res = $('an-result');
    if (idle) idle.hidden = true;
    if (wrap) wrap.hidden = false;
    if (pv) pv.src = url;
    if (res) res.innerHTML = '';
    if (frame) frame.classList.add('scanning');
    if (scan) scan.hidden = false;
    if (fill) fill.style.width = '0%';
    var texts = ['Đang phân tích mắt, đường nét, khí chất và tông màu…', 'Đang phân tích mắt…', 'Đang phân tích đường nét và khí chất…', 'Đang phân tích tông màu…', 'Đang tìm con vật giống bạn nhất…'];
    if (stx) stx.textContent = texts[0];
    var steps = [[0, 1, 50], [300, 2, 62], [560, 3, 76], [820, 4, 90]];
    steps.forEach(function (s) { state.timers.push(setTimeout(function () { if (token !== state.token) return; if (stx) stx.textContent = texts[s[1]]; if (fill) fill.style.width = s[2] + '%'; }, s[0])); });
    state.timers.push(setTimeout(function () {
      if (token !== state.token) return;
      try {
        var f = extractFeatures(img);
        var m = matchSpecies(f);
        var g = buildGwan(f, m);
        state.last = { m: m, f: f, g: g, url: url };
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (fill) fill.style.width = '100%';
        if (res) res.innerHTML = buildResultHTML(m, f, g, url);
        try { if (typeof G.syncAdSlots === 'function') G.syncAdSlots('animal'); } catch (e) { }
        try { if (res) res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
        if (typeof G.save === 'function') { try { G.save('Tày mặt động vật', '[' + m.main.name + ']' + m.main.emoji + ' độ đồng bộ ' + m.sync + '% · ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>Không phân tích được ảnh. Vui lòng thử ảnh khác.</p></div>';
      }
    }, 1250));
  }

  function bind() {
    var root = $('animal'); if (!root) return;
    var f1 = $('an-file'), f2 = $('an-cam'), drop = $('an-drop');
    function onPick(ev) { var file = ev.target.files && ev.target.files[0]; handleFile(file); ev.target.value = ''; }
    if (f1) f1.addEventListener('change', onPick);
    if (f2) f2.addEventListener('change', onPick);
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (evn) { drop.addEventListener(evn, function (ev) { ev.preventDefault(); ev.stopPropagation(); drop.classList.add('dragover'); }); });
      ['dragleave', 'dragend'].forEach(function (evn) { drop.addEventListener(evn, function (ev) { ev.preventDefault(); ev.stopPropagation(); drop.classList.remove('dragover'); }); });
      drop.addEventListener('drop', function (ev) { ev.preventDefault(); ev.stopPropagation(); drop.classList.remove('dragover'); var dt = ev.dataTransfer; if (dt && dt.files && dt.files.length) handleFile(dt.files[0]); });
    }
    root.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-an-act]') : null; if (!b) return;
      var act = b.getAttribute('data-an-act');
      if (act === 'again') reset();
      else if (act === 'share') { if (state.last) copyShare(shareText(state.last.m, state.last.f, state.last.g), b); }
      else if (act === 'save') saveImage(b);
    });
  }

  function init() {
    if (state.mounted || !DOC) return;
    var root = $('animal'); if (!root) return;
    state.mounted = true;
    root.innerHTML = '' +
      '<h2>Tày mặt động vật · Con vật giống bạn</h2>' +
      '<p class="sub">Một tấm ảnh là đủ. Trong số ' + SPECIES.length + ' con vật được chọn lọc kỹ, chúng tôi sẽ vui vẻ chỉ ra con vật giống bạn nhất, kèm một góc nhìn <b>tướng số</b>.</p>' +
      '<div class="an-privacy">🔒 Ảnh của bạn không được lưu hay gửi lên máy chủ — nó chỉ được phân tích trên thiết bị này.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>Kéo ảnh vào đây, hoặc nhấn nút bên dưới</b>' +
          '<p class="sub" style="margin:2px 0 0">Ảnh chân dung chính diện là tốt nhất · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 Chọn ảnh</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 Chụp bằng camera</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="Xem trước ảnh đã chọn"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">Đang phân tích mắt, đường nét, khí chất và tông màu…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 Cách ảnh của bạn được xử lý</h3><p class="sub" style="margin:0">Ảnh của bạn chỉ được xử lý trên thiết bị này dưới dạng Canvas 64×64 pixel và không bao giờ được gửi lên máy chủ. Ảnh thẻ kết quả chỉ được lưu vào thiết bị khi bạn nhấn nút.</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
