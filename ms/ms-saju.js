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
  var STEM_K = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var STEM_R = ['Yang Kayu', 'Yin Kayu', 'Yang Api', 'Yin Api', 'Yang Tanah', 'Yin Tanah', 'Yang Logam', 'Yin Logam', 'Yang Air', 'Yin Air'];
  var BR_K = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var BR_R = ['Tikus', 'Lembu', 'Harimau', 'Arnab', 'Naga', 'Ular', 'Kuda', 'Kambing', 'Monyet', 'Ayam Jantan', 'Anjing', 'Babi'];
  var EL_K = ['Kayu', 'Api', 'Tanah', 'Logam', 'Air'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['Tahun', 'Bulan', 'Hari', 'Jam'];
  var POS_S = ['Cawangan Tahun', 'Cawangan Bulan', 'Cawangan Hari', 'Cawangan Jam'];
  var HOURS_JA = ['Jam Zi (23:30–01:29)', 'Jam Chou (01:30–03:29)', 'Jam Yin (03:30–05:29)', 'Jam Mao (05:30–07:29)', 'Jam Chen (07:30–09:29)', 'Jam Si (09:30–11:29)', 'Jam Wu (11:30–13:29)', 'Jam Wei (13:30–15:29)', 'Jam Shen (15:30–17:29)', 'Jam You (17:30–19:29)', 'Jam Xu (19:30–21:29)', 'Jam Hai (21:30–23:29)'];
  var SIGNS_JA = [[119, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'], [520, 'Taurus'], [621, 'Gemini'], [722, 'Cancer'], [822, 'Leo'], [922, 'Virgo'], [1022, 'Libra'], [1121, 'Scorpio'], [1221, 'Sagittarius'], [1231, 'Capricorn']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, 'Qi Utama'], [8, 'Qi Baki']], [[5, 'Qi Utama'], [9, 'Qi Tengah'], [7, 'Qi Baki']], [[0, 'Qi Utama'], [2, 'Qi Tengah'], [4, 'Qi Baki']], [[1, 'Qi Utama'], [0, 'Qi Baki']],
    [[4, 'Qi Utama'], [9, 'Qi Tengah'], [1, 'Qi Baki']], [[2, 'Qi Utama'], [6, 'Qi Tengah'], [4, 'Qi Baki']], [[3, 'Qi Utama'], [5, 'Qi Tengah'], [2, 'Qi Baki']], [[5, 'Qi Utama'], [1, 'Qi Tengah'], [3, 'Qi Baki']],
    [[6, 'Qi Utama'], [8, 'Qi Tengah'], [4, 'Qi Baki']], [[7, 'Qi Utama'], [6, 'Qi Baki']], [[4, 'Qi Utama'], [3, 'Qi Tengah'], [7, 'Qi Baki']], [[8, 'Qi Utama'], [0, 'Qi Tengah'], [4, 'Qi Baki']]
  ];
  var UNSEONG_JA = ['Kelahiran', 'Mandian', 'Topi', 'Makmur', 'Puncak', 'Merosot', 'Penyakit', 'Kematian', 'Makam', 'Putus', 'Hamil', 'Asuhan'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['Rakan Sejawat', 'Rampas Kekayaan'], ['Dewa Makan', 'Pegawai Melukai'], ['Kekayaan Tidak Langsung', 'Kekayaan Langsung'], ['Tujuh Pembunuhan', 'Pegawai Langsung'], ['Sumber Tidak Langsung', 'Sumber Langsung']];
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
    'Jia ialah pokok tinggi yang menjangkau langit. Seorang pemula semula jadi dengan rasa tanggungjawab yang kuat, anda lebih suka mengukir jalan anda sendiri daripada melihat untuk kelulusan orang lain. Belajar membongkok tanpa patah membantu anda menjadi lebih tinggi lebih lama.',
    'Yi ialah bunga atau pokok anggur yang melengkung ditiup angin tetapi tidak pernah patah. Kekuatan anda ialah kebolehsuaian dan kepekaan, dan anda mempunyai kebolehan untuk mencari jalan dalam kalangan orang. Pengajaran anda: jangan kehilangan kehendak anda sendiri semasa menyesuaikan diri.',
    'Bing adalah matahari yang bersinar di langit. Cerah dan langsung, anda mempunyai hadiah untuk menarik orang masuk. Panas anda meningkat dengan cepat, jadi teruskan kehangatan sehingga ke penamat.',
    'Ding adalah nyalaan lilin yang menerangi kegelapan. Lembut dan memberi tumpuan yang mendalam, anda melihat perubahan kecil. Jangan pegang perkara-perkara - meletakkannya dengan kata-kata akan menenangkan fikiran anda.',
    'Wu adalah gunung yang luas. Mantap dan dipercayai, anda jarang goyah. Pastikan pintu terbuka kepada pendapat baharu supaya anda tidak kelihatan degil.',
    'Ji ialah tanah padi yang menyuburkan tanaman. Praktikal dan murah hati, anda menjaga orang dengan baik. Anda cenderung untuk menyimpan kebimbangan, jadi tetapkan sempadan yang jelas.',
    'Geng adalah bijih keras dan besi. Cepat membuat keputusan dan setia, anda nampak betul dan salah dengan jelas. Melembutkan hujung ayat anda sedikit sahaja akan memenangi lebih ramai pengikut anda.',
    'Xin ialah permata yang digilap dengan teliti. Tajam dalam persepsi dan menuntut kualiti. Kuncinya adalah jangan terlalu keras pada diri sendiri.',
    'Ren ialah sungai dan laut yang hebat. Pemikiran anda luas dan anda boleh membaca alirannya. Pilih satu destinasi supaya tenaga anda tidak berselerak ke semua arah.',
    'Gui ialah hujan musim bunga dan embun pagi. Intuitif dan empati, anda meresap senyap ke dalam hati orang. Anda tenggelam dalam emosi dengan mudah, jadi cahaya matahari dan pergerakan adalah kuasa anda.'
  ];
  var DAY_BRIEF = ['Pokok tinggi menjangkau lurus ke atas — inisiatif dan tanggungjawab', 'Bunga dan pokok anggur yang lembut — kebolehsuaian dan kepekaan', 'Matahari di langit — terang dan terang', 'Lampu dalam kegelapan — kelembutan dan tumpuan', 'Gunung yang luas — kebolehpercayaan yang mantap', 'Tanah yang memupuk tanaman — kepraktisan dan kehangatan', 'Besi keras — ketegasan dan kesetiaan', 'Permata yang digilap — kepekaan dan ketepatan', 'Sungai dan laut yang besar - kebijaksanaan dan keterbukaan', 'Hujan musim bunga dan embun pagi — gerak hati dan empati'];

  var LACK = [
    ['Inisiatif', 'Berjalan pagi, tumbuhan rumah, hijau', 'timur'],
    ['Ekspresi dan semangat', 'Cahaya matahari, sebut idea anda dengan kuat, merah', 'Selatan'],
    ['Kestabilan dan pusat', 'Makan biasa, mengemas, kuning · kuning air', 'Pusat (nadi rumah atau pejabat)'],
    ['Keputusan dan tindakan susulan', 'Menyelesaikan hujung yang longgar, melepaskan sesuatu, putih', 'Barat'],
    ['Fleksibiliti dan rehat', 'Selamat tidur, membaca dan renungan, hitam · navy', 'Utara']
  ];

  var STR_JA = { '신강': 'kuat', '중화신강': 'Adil-Kuat', '중화': 'Seimbang', '중화신약': 'Adil-Lemah', '신약': 'Lemah' };
  var STR_TEXT = {
    '신강': 'Carta yang kukuh dengan tenaga lahir yang kukuh. Anda mempunyai dorongan untuk memotong laluan anda sendiri, dan anda akan melihat hasil terbaik apabila tenaga itu pergi ke luar — ekspresi, perniagaan, wang. Hanya berhati-hati dengan terlalu mempercayai kekuatan anda dan mengecas sahaja: ia boleh bertembung dengan orang lain dan menjatuhkan anda ke tanah.',
    '중화신강': 'Carta dengan mudah dan hampir seimbang. Anda boleh memilih bila hendak menolak dan bila hendak berundur, supaya anda kekal stabil walaupun pada detik-detik besar.',
    '중화': 'Carta yang seimbang dengan lima elemen dalam susunan yang baik. Bebas daripada keterlaluan dan sangat mudah menyesuaikan diri, anda mengendalikan apa sahaja arus yang menghampiri anda.',
    '중화신약': 'Carta dengan tenaga lembut sedikit yang masih mengekalkan keseimbangannya. Daripada memaksa pengembangan, ganjaran besar datang apabila anda membina secara berterusan melalui persediaan dan kerjasama.',
    '신약': 'Carta yang lembut dan halus dengan tenaga lembut. Sokongan daripada orang lain dan pembelajaran menjadi kekuatan yang hebat; anda bersinar apabila anda cenderung kepada asas dalaman anda dan bukannya memaksa pengembangan.'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['Rakan sebaya · Berdikari', 'Output · Ungkapan', 'Kekayaan · Wang', 'Pegawai · Bertugas', 'Sumber · Pembelajaran'];
  var TODAY_JA = [
    ['Hari apabila inisiatif dan kemerdekaan berkocak. Jangan bawa semuanya bersendirian — bergabung tenaga dengan rakan sebaya membawa hasil yang lebih baik.', 'Hari apabila perasaan datang secara langsung. Penegasan diri cenderung meningkat, jadi dengarkan orang lain itu hingga akhir untuk nasib baik.', 'Hari apabila tali dompet mudah longgar. Simpan nota mengenai bil berpecah dan pinjaman.', 'Banyak tenaga - dan oleh itu kecenderungan untuk berlebihan. Kekalkan senaman pada kira-kira 80% daripada kebiasaan anda.', 'Lebih banyak yang diperoleh dengan membahagikan peranan daripada bersaing. Bergerak dahulu hari ini dan alirannya mengikuti.'],
    ['Idea dan ekspresi bersinar. Catat apa sahaja yang terlintas di fikiran dengan segera.', 'Perkataan mendarat dengan baik hari ini. Satu teguran terang boleh merapatkan jarak antara dua orang.', 'Sekejap inspirasi boleh menjadi benih pendapatan. Berhati-hati untuk pembelian impuls, walaupun.', 'Hari untuk bergerak dengan semangat yang baik. Ingatlah untuk tidak bercakap atau makan terlalu banyak.', 'Baik untuk cadangan, rancangan dan siaran. Apabila melaporkan kepada bos, bawa dengan kesimpulan.'],
    ['Rasa praktikal menajamkan. Mengkaji wang dan masa yang terbuang menghasilkan keuntungan kecil.', 'Merancang sesuatu bersama-sama melancarkan perbualan. Cadangkan tarikh konkrit.', 'Pendapatan dan perbelanjaan mudah dilihat hari ini. Sesuai untuk menyemak kos tetap.', 'Ketamakan menyelinap masuk dengan mudah. Pastikan selera makan sederhana dan berehat dahulu.', 'Hari untuk menarik perhatian dengan nombor. Semak anggaran dan invois tanpa kehilangan apa-apa.'],
    ['Tugas diutamakan hari ini. Menyelesaikannya satu persatu supaya membina kepercayaan.', 'Hari yang baik untuk bercakap serius. Menepati janji mewujudkan rasa selamat.', 'Perbelanjaan wajib terserlah. Semak cukai, insurans dan bil.', 'Ketegangan memuncak. Turunkan bahu anda dan berehat awal.', 'Hari untuk dinilai. Laporan, kemas kini dan perundingan patut diberi perhatian. Baik untuk peperiksaan dan pembentangan juga.'],
    ['Belajar dan cas semula dipercepatkan. Petua bermula daripada pembacaan dan perbualan.', 'Kebaikan mudah dirasai. Menerima penjagaan secara terbuka memperdalam ikatan.', 'Satu hari untuk belajar dan membuat persediaan dan bukannya memperoleh pendapatan serta-merta — ia membuahkan hasil kemudian. Semak semula dokumen.', 'Hari yang baik untuk menjaga badan dan minda. Tidur awal dan cas semula sepenuhnya.', 'Hebat untuk belajar, pensijilan dan menyediakan bahan. Minta nasihat senior atau pakar.']
  ];
  var AREA_NAMES = ['Keseluruhannya', 'Cinta', 'Wang', 'Kesihatan', 'Kerja'];

  var YEAR_JA = [
    'Tahun apabila sekutu dan saingan kedua-duanya berlipat ganda. Pada separuh masa pertama, keinginan untuk berdikari atau mengambil sesuatu yang baharu semakin kuat; pada separuh masa kedua, lukiskan garis yang jelas antara orang dan wang. Letakkan syarat perkongsian secara bertulis. Naikkan satu perkara di bawah nama anda sendiri dan ia akan meninggalkan tuaian yang kekal.',
    'Setahun untuk menunjukkan warna anda kepada dunia. Membuat sesuatu dan menunjukkannya membawa tindak balas. Cuba beberapa dalam separuh masa pertama dan sempitkan kepada apa yang bertindak balas dengan baik pada separuh masa kedua. Perkataan dan tulisan membawa peluang — tetapi mulut juga boleh mengundang masalah.',
    'Tahun yang baik untuk menuai hasil sebenar. Jalan pendapatan semakin luas manakala perbelanjaan semakin melambung. Fokus pada rancangan dan belanjawan pada separuh pertama, dan pada mengutip bayaran pada separuh kedua. Pertemuan meningkat tahun ini juga.',
    'Tahun apabila kedudukan dan tanggungjawab cenderung beralih. Detik-detik penilaian — kenaikan pangkat, peperiksaan, pertukaran gabungan — berkemungkinan besar. Bersedia pada separuh masa pertama, buktikan diri anda pada separuh masa kedua. Menolak terlalu kuat menyebabkan anda sesak nafas, jadi tentukan hari rehat anda lebih awal.',
    'Tahun yang kaya dengan pembelajaran dan sokongan. Kemajuan datang dalam pengajian, pensijilan, kontrak dan perumahan. Teguhkan asas pada separuh masa pertama dan mereka akan mendapat tempat untuk bersinar pada separuh masa kedua. Apabila anda terlalu berfikir, tindakan kecil memulihkan keseimbangan anda.'
  ];

  var MONTH_TXT = {
    '비견': 'Sebulan untuk mengekalkan rentak anda sendiri. Tentukan kos dan peranan yang dikongsi lebih awal untuk ketenangan fikiran.',
    '겁재': 'Bulan apabila perbelanjaan yang tidak dijangka muncul. Semak kos tetap dan kekal bersedia.',
    '식신': 'Bulan apabila kekuatan anda bertukar menjadi pendapatan. Tunjukkan kepada orang apa yang telah anda buat.',
    '상관': 'Sebulan apabila idea-idea yang memecahkan acuan mencapai sasaran. Jangan biarkan kata-kata mendahului tindakan.',
    '편재': 'Bulan apabila wang dan peluang bergerak dengan pesat. Jangan tamak - cuba kecil.',
    '정재': 'Sebulan untuk membina secara berterusan. Mengkaji perbelanjaan meningkatkan keuntungan anda.',
    '편관': 'Tekanan berjalan tinggi dan begitu juga hasil. Kecilkan keutamaan anda kepada satu.',
    '정관': 'Bulan amanah dan penilaian. Semak dokumen, kontrak dan janji dengan teliti.',
    '편인': 'Bulan apabila pemikiran cenderung membengkak. Uji mereka dengan eksperimen kecil.',
    '정인': 'Sebulan pembelajaran dan sokongan. Terima kasih kepada orang yang telah menjaga anda.'
  };
  var SS_JA = { '비견': 'Rakan Sejawat', '겁재': 'Rampas Kekayaan', '식신': 'Dewa Makan', '상관': 'Pegawai Melukai', '편재': 'Kekayaan Tidak Langsung', '정재': 'Kekayaan Langsung', '편관': 'Tujuh Pembunuhan', '정관': 'Pegawai Langsung', '편인': 'Sumber Tidak Langsung', '정인': 'Sumber Langsung' };
  var DW_TXT = {
    '비견': 'Satu dekad ketika kemerdekaan berkembang. Baik untuk pergi solo atau menaikkan bendera anda sendiri.',
    '겁재': 'Satu dekad persaingan dan perubahan. Lihat siapa sekutu sebenar anda dan kekayaan anda dilindungi.',
    '식신': 'Satu dekad apabila bakat dan ekspresi berkembang. Apa yang anda terus buat menjadi aset.',
    '상관': 'Satu dekad untuk memecahkan bingkai. Perkataan dan idea membawa kemasyhuran — perhatikan geseran.',
    '편재': 'Satu dekad apabila peluang dan julat berkembang. Pendapatan besar dan perbelanjaan besar tiba bersama.',
    '정재': 'Satu dekad pengumpulan yang mantap. Rumah, aset dan simpanan bertambah kukuh.',
    '편관': 'Satu dekad tekanan dan taruhan tinggi. Tanggungjawab bertambah, tetapi keupayaan sebenar kekal.',
    '정관': 'Satu dekad apabila kehormatan dan status meningkat. Disiplin dan amanah adalah senjata terhebat anda.',
    '편인': 'Satu dekad apabila intuisi dan kepakaran semakin mendalam. Terbaik apabila anda membaca, ubah dan bersedia.',
    '정인': 'Satu dekad pembelajaran dan sokongan. Sesuai untuk pengajian, pensijilan dan pertumbuhan yang stabil.'
  };
  var TERM_JA = { '소한': 'Sejuk Kecil', '입춘': 'Awal Musim Bunga', '경칩': 'Kebangkitan Serangga', '청명': 'Kecerahan Tulen', '입하': 'Permulaan Musim Panas', '망종': 'Bijirin dalam Telinga', '소서': 'Haba Kecil', '입추': 'Permulaan Musim Gugur', '백로': 'Embun Putih', '한로': 'Embun Sejuk', '입동': 'Permulaan Musim Sejuk', '대설': 'Salji Utama' };

  var SINSAL_JA = {
    '도화살': ['Peach Blossom Star', 'Daya tarikan yang menarik dan daya ekspresif. Anda bersinar di mana mata berkumpul — pentas, kandungan, jualan.'],
    '역마살': ['Bintang Kuda Kembara', 'Tenaga pergerakan dan perubahan. Padanan yang sesuai untuk perjalanan, perdagangan, logistik dan perjalanan perniagaan.'],
    '화개살': ['Bintang Kanopi', 'Tenaga kesarjanaan, seni, dan introspeksi. Anda menonjol dalam bidang yang anda boleh gali sendirian.'],
    '천을귀인': ['Bangsawan Syurga', 'Tenaga seorang dermawan yang menghulurkan tangan dalam masalah — bintang bertuah yang membuka jalan dalam krisis.'],
    '문창귀인': ['Bintang Akademik', 'Bakat untuk dokumen, peperiksaan, ekspresi dan perancangan. Anda menghasilkan hasil melalui tulisan dan ucapan.'],
    '홍염살': ['Bintang Pesona Merah', 'Daya tarikan dan kepekaan yang glamor. Kekuatan dalam lakonan, muzik, reka bentuk, perkhidmatan — di mana-mana sahaja kepekaan penting.'],
    '양인살': ['Bintang Bilah Kambing', 'Pemacuan yang tajam dan kebanggaan. Disalurkan ke dalam kepakaran — undang-undang, perubatan, pembuatan, sukan — ia menjadi kuasa besar.'],
    '백호대살': ['Bintang Harimau Putih', 'Daya letupan dan rentak kompetitif. Anda bersinar di bawah tekanan, jadi keselamatan, kesihatan, dan menjinakkan kata-kata anda adalah kuncinya.'],
    '괴강살': ['Bintang Pemimpin', 'Karisma dan ketegasan — sifat seseorang yang memutuskan perkara besar sahaja. Jangan biarkan konsesi datang lewat dan dibaca sebagai sejuk.']
  };
  var POS_MAP = { '년지': 'Cawangan Tahun', '월지': 'Cawangan Bulan', '일지': 'Cawangan Hari', '시지': 'Cawangan Jam', '년주': 'Tahun', '월주': 'Bulan', '일주': 'Hari', '시주': 'Jam' };

  var GUIDE = [
    { color: 'Hijau · Teal (#3fbf7f)', dir: 'timur', time: 'Pagi 5–9 pagi', job: 'Pendidikan · Penerbitan · Perancangan · Tekstil · Pertanian · Farmasi', habit: 'Berjalan pagi, meregang, menjaga tumbuhan, memulakan sesuatu yang baru', food: 'Sayur-sayuran berdaun, makanan masam, teh hijau, kacang', people: 'Mentor, guru, rakan sekerja; kumpulan tempat anda belajar bersama' },
    { color: 'Merah · Vermilion · Ungu (#ff4d5e)', dir: 'Selatan', time: 'Tengah hari 11 pagi–1 petang', job: 'Penyiaran · PR · Pemasaran · Pencahayaan · Makan · Fesyen · Seni', habit: 'Berjemur, meletakkan fikiran dalam kata-kata dan menulis, bertemu orang', food: 'Makanan bakar, rempah ratus, cili, sayur merah', people: 'Orang yang berkongsi ekspresi anda, perhimpunan yang meriah' },
    { color: 'Kuning · Oker · Beige (#d9a441)', dir: 'Pusat (nadi rumah atau pejabat)', time: 'Petang 1–3 petang', job: 'Hartanah · Pembinaan · Pertanian · Pembrokeran · Pengagihan · Bekalan · Perkhidmatan awam', habit: 'Makan biasa, mengemas, perantara antara orang', food: 'Bijirin (beras, gandum), sayur-sayuran akar, labu, jujube', people: 'Keluarga, kawan lama, komuniti yang stabil' },
    { color: 'Putih · Perak · Kelabu (#d8d8e0)', dir: 'Barat', time: 'Petang 5–7 malam', job: 'Kewangan · Jentera · Undang-undang · Ketepatan · Sukan · Senjata · Kopi', habit: 'Menyelesaikan perkara yang longgar, melepaskan sesuatu, bercakap dengan jelas', food: 'Sayuran putih (lobak, pir, bawang), makanan pedas, air sejuk', people: 'Kerjasama yang berdisiplin, penasihat yang jujur' },
    { color: 'Hitam · Tentera Laut · Biru (#4a9bff)', dir: 'Utara', time: 'Malam 9 malam–1 pagi', job: 'Pengedaran · Perdagangan · Pengangkutan · Perikanan · Perundingan · Pengetahuan · AI', habit: 'Tidur yang cukup, membaca dan meditasi, bergerak secara fleksibel mengikut aliran', food: 'Rumpai laut, kacang hitam, ikan; pastikan garam sederhana', people: 'Orang yang anda boleh bercakap dengan mendalam, berehat dengan tenang' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['Pagi (5:00–12:00)', 'Petang (12:00–18:00)', 'Petang (18:00–22:00)', 'Malam (22:00–6:00)'];
  var TB_TXT = [
    'Masa apabila kekuatan kembali - kerja mendalam solo berjalan lancar.',
    'Masa untuk bersuara dan bercakap — sesuai untuk panggilan, pembentangan, jualan.',
    'Masa apabila wang dan perkara praktikal bergerak — baik untuk pembayaran, penyelesaian, menyemak kontrak.',
    'Masa untuk disiplin dan tugas — baik untuk laporan, tarikh akhir, rancangan rasmi.',
    'Masa untuk belajar dan berehat — baik untuk belajar, membaca, pemulihan.'
  ];
  var NICK = ['Pelaku Ghairah Senyap', 'Pendamai yang Mudah Berbaik sangka', 'Pencabar Menunggang Ombak', 'Penuai Pesakit', 'Matahari Yang Menerangi Orang Lain', 'Ahli Strategi yang Bijaksana', 'Tukang Setia', 'Panduan Berfikiran Jelas'];

  var PAIR_JA = [
    'Ikatan yang ringan dan mesra antara perangai yang serupa. Anda memahami satu sama lain tanpa kata-kata, walaupun anda berdua tidak mudah mengalah dalam pertengkaran. Pisahkan peranan dan anda jadikan pasukan yang hebat.',
    'Anda menjaga mereka, memimpin mereka, mencurahkan tenaga ke dalam ikatan. Jadi pemberi tidak terbakar, ucapkan terima kasih anda dengan kuat antara satu sama lain.',
    'Anda memimpin perhubungan dan mengubahnya menjadi sesuatu yang nyata. Tarikan itu jelas, dan membuat rancangan bersama-sama mengeluarkan kuasa. Rahsia untuk berkekalan adalah tidak memaksa mereka mengikut cara anda.',
    'Mereka merangsang anda dan membantu anda berkembang. Selagi rasa hormat masih ada, mereka adalah sekutu yang kuat — tetapi kritikan yang bertimbun menjadi beban. Jelas sakit kecil apabila ia datang.',
    'Mereka menyokong anda. Berada di dekat mereka berasa selamat, dan anda belajar banyak perkara. Untuk setiap sedikit anda bersandar pada mereka, balas terima kasih dengan kata-kata.'
  ];
  var COMP_JA = ['Tenaga yang sama (rakan sebaya)', 'Output (menghasilkan)', 'Kekayaan (digunakan)', 'Pegawai (disiplin)', 'Sumber (sokongan)'];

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
    if (a === b) { L.push('Cawangan yang sama'); off += 4; }
    if (isYukhap(a, b)) { L.push('Enam Harmoni'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('Tiga Harmoni'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('Pertembungan'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('Hukuman'); off -= 8; }
    if (isPa(a, b)) { L.push('Rehat'); off -= 6; }
    if (isHae(a, b)) { L.push('Kemudaratan'); off -= 4; }
    if (!L.length) L.push('Tiada keharmonian atau pertembungan istimewa');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ Disalin' : '⚠ Tidak dapat menyalin'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>Tidak dapat memuatkan enjin pengiraan. Sila muat semula halaman.</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : 'Masa lahir tidak diketahui';
    var gTxt = opt.gender === 'M' ? 'jantan' : opt.gender === 'F' ? 'perempuan' : 'Tidak dipilih';
    var nameTxt = opt.name ? esc(opt.name) + '' : 'awak';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">LAPORAN SAJU · Rejeki Korea (Empat Tiang)</div>' +
      '<h3>' + nameTxt + ' — Empat Tiang Carta</h3>' +
      '<p class="meta"><b>' + ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '</b> · dilahirkan ' + esc(hTxt) + ' · ' + gTxt + ' · ' + age + ' thn<br>' +
      'Cawangan zodiak <b>' + BR_K[P[0][2]] + ' tahun (' + BR_R[P[0][2]] + ') zodiak</b> · Tanda bintang <b>' + zodiacJa(ch.o) + '</b> · Tiang hari ini <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>Guru Hari</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + ' · ' + EL_K[dEl] + ' tenaga</small></div>' +
      '<div><span>Tiang Hari</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + ' · ' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>Kekuatan carta</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>Day Master tenaga ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">Day Master anda ialah "' + DAY_BRIEF[dStem] + '". Dengan tenaga ini sebagai paksi, kita membaca lima elemen dan aliran 2027.</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">Batang</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? 'Guru Hari' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">Cawangan</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">Tersembunyi</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>Empat Tiang Carta <span class="pr-tag gold">' + cols + ' tiang · ' + cols * 2 + ' aksara</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">Tiang Tahun berubah pada Awal Musim Bunga, dan tiang Bulan pada setiap musim suria (dikira tepat dari longitud matahari). Di bawah setiap batang adalah hubungan Sepuluh Dewanya, di bawah setiap cabangnya Dua Belas Peringkatnya, dan batang tersembunyi ialah qi dalam cawangan itu (Utama · Tengah · Sisa).</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? 'Tenaga Yang kuat: anda bertindak dahulu dan tunjukkan secara zahir. Berhenti seketika sebelum membuat keputusan mengurangkan kesilapan.' : yin > yang + 1 ? 'Tenaga Yin kuat: anda menonton, tahan, kemudian bertindak. Apabila pemikiran berlarutan, mulakan dengan tindakan kecil.' : 'Yin dan Yang seimbang — anda tahu bila perlu melangkah keluar dan bila perlu menunggu.';
    var daySec = '<div class="pr-sec"><h3>Day Master Personaliti <span class="pr-tag gold">' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + EL_K[dEl] + ' tenaga</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">Yin-Yang: Yang ' + yang + ' · Yin ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + ' tenaga paling kuat. ' + lows.map(function (i) { return EL_K[i] + ' ialah ' + (p[i] > 0.3 ? 'rendah sedikit' : 'hampir tidak terdapat dalam carta') + '. ' + LACK[i][0] + ' - bernilai dibina secara sedar. ' + LACK[i][1] + ' paling membantu; arah yang baik ialah ' + LACK[i][2] + '.'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>Lima Elemen Baki <span class="pr-tag gold">' + EL_K[hi] + ' paling kuat</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">Jumlah Kayu · Api · Tanah · Logam · Air dijaringkan mengikut berat batang, dahan dan batang tersembunyi (jumlah ' + (Math.round(st.total * 10) / 10) + ').</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>Kekuatan Carta & Elemen Menguntungkan <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' · Day Master tenaga ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>Day Master kekuatan</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">Elemenberguse (Yongsin):' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">Sokongan: ' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">Elakkan: ' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">Elemen yang digemari anda (Yongsin) ialah "' + EL_K[yong.yong] + '" tenaga — tenaga yang mendorong nasib anda ke hadapan apabila anda menggunakannya. ' + EL_K[yong.hui] + ' tenaga menyokongnya sebagai Elemen Penyokong anda, manakala ' + EL_K[yong.gi] + ' tenaga, apabila kuat, mengganggu keseimbangan, jadi pastikan ia sederhana. ' +
      (yong.strong ? 'Day Master anda berjalan dengan kuat, jadi semakin banyak anda memalingkan tenaga anda ke luar, semakin banyak nasib beredar.' : 'Day Master anda berada di bahagian lembut, jadi semakin banyak anda mengambil tenaga yang baik untuk mengimbangi, semakin mantap nasib anda.') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>2027 Ding Wei (Kambing Api) Tahun <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">Tiang 2027 ialah Ding Wei. Untuk Day Master anda, Wei (Kambing) adalah " anda' + unseong(dStem, 7) + '". Nota: tahun bertukar pada Awal Musim Bunga (sekitar 4 Februari 2027).</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + ' Bulan</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ Terbaik</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">Istilah solar: ' + esc(termJa) + ' · Wang ' + m.cats[0] + ' / Cinta ' + m.cats[1] + ' / Kesihatan ' + m.cats[2] + ' / Kerja ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>Ramalan Mini Bulanan 2027 <span class="pr-tag gold">12 bulan</span></h3><p class="sub" style="margin-top:0">Setiap bulan, dari satu musim suria ke seterusnya, dijaringkan oleh kesempurnaan Sepuluh Tuhannya sepadan dengan elemen yang anda sukai (daripada elemen yang menguntungkan anda).' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '–' + d.age1 + ' thn</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">Anda di sini</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>Kitaran Nasib 10 Tahun <span class="pr-tag gold">' + (dw.fwd ? 'ke hadapan' : 'ke belakang') + ' · bermula pada ' + dw.startAge + ' thn</span></h3>' +
      '<p class="sub" style="margin-top:0">Gelombang tuah sepuluh tahun yang besar. Markah tinggi menandakan detik-detik untuk mengambil pukulan anda; markah rendah adalah untuk mengumpul kekuatan.' + (dw.assumed ? ' Nota: jantina tidak dipilih, jadi ia dikira sebagai lelaki.' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + ': ' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' · sekarang' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' · ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>Rezeki Hari Ini <span class="pr-tag gold">' + todayKey + ' · ' + todayGz + ' hari · ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> mata</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">Tuah mengikut Masa dalam Hari</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">Petua Meningkatkan Nasib (Yongsin: ' + EL_K[yong.yong] + ')</h3>' +
      '<div class="ja-advice">' +
      '<div>Warna bertuah<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>Arah yang menguntungkan<b>' + esc(yg.dir) + '</b></div>' +
      '<div>Waktu terbaik<b>' + esc(yg.time) + '</b></div>' +
      '<div>Nombor bertuah<b>' + luckNums + '</b></div>' +
      '<div>Kerja yang sesuai<b>' + esc(yg.job) + '</b></div>' +
      '<div>Tabiat<b>' + esc(yg.habit) + '</b></div>' +
      '<div>Makanan<b>' + esc(yg.food) + '</b></div>' +
      '<div>Orang<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">Pastikan: terlalu banyak ' + EL_K[yong.gi] + ' tenaga (berlebihan ' + esc(gi.color.split(' (')[0]) + ', lama tinggal ke arah ' + esc(gi.dir) + ', terlalu banyak ' + esc(gi.food) + ', pembelian impuls, kafein lewat malam).</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join(' · ');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + ' duduk di sini</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">Tiada bintang yang ketara — carta yang jelas dan jelas.</p>';
    var sinsalSec = '<div class="pr-sec"><h3>Bintang dalam Carta Anda <span class="pr-tag gold">' + sins.length + ' bintang</span></h3>' + sinsHtml + '<p class="ja-note">Baca bintang ini sebagai petunjuk tentang kekuatan anda — mereka tidak menentukan nasib baik atau buruk.</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['Keseluruhannya', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['Cinta', 'Wang', 'Wang', 'Kerjaya', 'Orang ramai', 'Belajar'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? 'Angin ekor yang paling kuat. Jika anda teragak-agak, hari ini adalah hari untuk mengambil langkah.' : tScore >= 75 ? 'Aliran yang lancar. Menyelesaikan hanya satu perkara dalam senarai anda meningkatkan kepuasan anda.' : tScore >= 65 ? 'Aliran yang tenang. Kekalkan rentak biasa anda dan hasil tuaian adalah banyak.' : tScore >= 55 ? 'Sehari untuk berehat sedikit dan set semula. Jangan melampaui batas; lakukan perkara kecil dengan berhati-hati.' : 'Hari yang bergerak perlahan. Jangan paksa — gunakannya untuk persediaan esok.';
    var conclusion = tScore + ' mata · Gred ' + grade + '. ' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027 kelihatan seperti "' + YEAR_JA[yrRel].split('. ')[0] + '". Warna bertuah: ' + yg.color.split(' (')[0] + '; nombor bertuah: ' + luckNums + '. Hari ini, berhati-hatilah ' + EL_K[yong.hui] + ' tenaga dan cuba hanya salah satu daripada ini: ' + LACK[lows[0]][1].split(', ')[0] + ' - cukup satu sahaja.';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ Laporan Nasib Keseluruhan · Hari Anda</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 mata</em><span class="gred">' + grade + '</span></div>' +
      '<div class="nick">"' + nick + '" — ' + EL_K[dEl] + 'Guru Hari ·' + (STR_JA[st.type] || st.type) + ' carta</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">Imbangan Nasib Merentasi 7 Kawasan</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">Nota: Laporan Keberuntungan Keseluruhan ialah skor hiburan yang dikira daripada tonggak hari ini dan Day Master dan elemen anda yang menguntungkan. Untuk keputusan besar, percayai pertimbangan anda sendiri.</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【Hongwol Saju DayLuck · Empat Tiang】\n' +
      (opt.name ? opt.name + ' — Empat Tiang Carta\n' : '') +
      ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '· Guru Hari' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + (STR_JA[st.type] || st.type) + '\n' +
      'Lima elemen: ' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      'Yongsin: ' + EL_K[yong.yong] + ' / Sokongan: ' + EL_K[yong.hui] + '\n' +
      '2027 Ding Wei: ' + YEAR_JA[yrRel].split('. ')[0] + '.\n' +
      'Rezeki hari ini ' + tScore + ' mata (' + grade + ') "' + nick + '": ' + TODAY_JA[tiRel][0] + '\n' +
      'Warna bertuah: ' + yg.color.split(' (')[0] + ' / Nombor bertuah: ' + luckNums + '\n' +
      '👉 https://dayluck.net/ms/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Salin hasil</button></div>' +
      '<p class="ja-note" style="text-align:center">Bacaan adalah untuk hiburan dan rujukan. Tarikh lahir anda hanya disimpan dalam penyemak imbas ini pada peranti ini.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Tidak dapat memuatkan enjin pengiraan.</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : 'awak';
    var nameB = opt.pname ? esc(opt.pname) + '' : 'Perlawanan anda';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', 'Padanan Sempurna'] : score >= 78 ? ['A', 'Perlawanan Hebat'] : score >= 68 ? ['B', 'Padanan yang baik'] : score >= 58 ? ['C', 'Perlawanan Adil'] : ['D', 'Padanan Slow-Bloom'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'Perlawanan anda mengisi ' + fill.join(' · ') + ' tenaga yang anda kurang. ' : '') + (give.length ? 'Anda boleh memberikan perlawanan anda ' + give.join(' · ') + ' tenaga yang mereka kurang. ' : '') + (!fill.length && !give.length ? 'Anda tidak dikonfigurasikan untuk menutup jurang antara satu sama lain secara langsung, tetapi tabiat yang anda bina bersama menjadi asas anda.' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('Ikatan hati', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('Keseimbangan unsur', fillScore) + axis('Cawangan zodiak', brScore) + axis('Irama harian', flowScore) + axis('Perlawanan keseluruhan', score);

    var advice = score >= 85 ? 'Pasangan yang ditakdirkan kuat hanya untuk bertemu. Jangan terlalu menahan diri — berjumpa dengan mereka kerana diri anda yang sebenar mengeratkan ikatan.'
      : score >= 72 ? 'Perlawanan yang mudah disimpan untuk jangka masa panjang. Semakin anda mendapati perbezaan mereka menarik, semakin selesa ia.'
      : score >= 60 ? 'Perlawanan dengan banyak ruang untuk berkembang. Cakap dan janji kecil yang ditepati membawa anda lebih dekat.'
      : 'Tempo dan nilai anda agak berbeza. Mengesahkan "apa yang anda masing-masing suka" sebelum pertembungan mengubah perbezaan menjadi kekuatan.';

    var html = '<div class="ja-hero-card"><div class="k">LAPORAN PERLAWANAN · Keserasian</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '/' + A.o.m + '/' + A.o.d + ' dilahirkan / ' + B.o.y + '/' + B.o.m + '/' + B.o.d + ' dilahirkan<br>' +
      'Sarjana Dua Hari: <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b> dan <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b> · Perkaitan: ' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em> mata</em></div><div class="ttl">Gred <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">Anda</div><div class="nm">' + nameA + '</div><div class="day">Day Master <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b><br>' + DAY_BRIEF[A.dayStem] + '<br>Cawangan zodiak <b>' + BR_K[A.P[0][2]] + ' tahun</b> · ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">Perlawanan anda</div><div class="nm">' + nameB + '</div><div class="day">Day Master <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b><br>' + DAY_BRIEF[B.dayStem] + '<br>Cawangan zodiak <b>' + BR_K[B.P[0][2]] + ' tahun</b> · ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>Baki Perlawanan <span class="pr-tag gold">5 paksi</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>Antara Sarjana Hari Anda <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">Day Master anda: ' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">Day Master mereka: ' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>Elemen Pelengkap</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + ' tenaga<b>Anda ' + (Math.round(pa[i] * 10) / 10) + ' / Mereka ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>Ikatan Cawangan</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>Cawangan tahun lahir (' + BR_K[A.P[0][2]] + ' dan ' + BR_K[B.P[0][2]] + ')</b>: ' + brYear.labels.join(' · ') + ' — ' + (brYear.hasHap ? 'Ikatan yang menyatukan anda dan menyokong anda berdua.' : brYear.hasChung ? 'Terdapat kecenderungan untuk bertembung, tetapi mempelajari perbezaan adalah bermanfaat.' : brYear.offset > 0 ? 'Gabungan yang menenangkan dan mengharmonikan dengan mudah.' : 'Tiada keharmonian atau pertembungan istimewa — cara anda memperlakukan antara satu sama lain hari demi hari membawa anda rapat.') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>Cawangan hari lahir (' + BR_K[A.P[2][2]] + ' dan ' + BR_K[B.P[2][2]] + ')</b>: ' + brDay.labels.join(' · ') + ' — ' + (brDay.hasHap ? 'Irama harian yang mudah — perhubungan yang secara semula jadi bersandar pada satu sama lain.' : brDay.hasChung ? 'Tempoh hidup mungkin berbeza, jadi menetapkan peraturan untuk memberi laluan membawa ketenangan fikiran.' : brDay.offset > 0 ? 'Gandingan yang baik: bersama berasa tenang.' : 'Anda mencetuskan satu sama lain; menerima keperibadian masing-masing menjadikannya kekal.') + '</p></div>' +

      '<div class="pr-sec"><h3>Nasihat untuk Anda Dua</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'Pasangan yang sangat ditakdirkan. Jangan terlalu menahan diri — semakin anda bertemu sebagai diri anda yang sebenar, semakin mendalam ia berkembang.' : score >= 66 ? 'Perlawanan yang mudah disimpan untuk jangka masa panjang. Semakin anda mendapati perbezaan mereka menarik, semakin selesa ia.' : 'Tempo dan nilai anda agak berbeza. Mengesahkan "apa yang anda masing-masing suka" sebelum pertembungan mengubah perbezaan menjadi kekuatan.') + ' ' + (fill.length || give.length ? 'Dari segi unsur, ' + (fill.length ? 'mereka ' + fill.join(' · ') + ' tenaga' : '') + (give.length ? (fill.length ? ', dan anda ' + give.join(' · ') + ' tenaga' : 'awak ' + give.join(' · ') + ' tenaga') : '') + ' boleh jadi apa yang menyelamatkan hari itu.' : '') + '</p>' +
      '<p class="ja-note">Nota: bacaan keserasian ialah panduan hiburan yang dikira dari tahun lahir, bulan dan hari (dan masa lahir). Masa lahir perlawanan anda tidak digunakan.</p></div>';

    var text = '【Hongwol Saju DayLuck · Keserasian】\n' + (opt.name || 'awak') + ' × ' + (opt.pname || 'Perlawanan anda') + '\n' +
      'Skor perlawanan ' + score + ' mata (' + rank[0] + ' · ' + rank[1] + ')\n' +
      'Guru Hari:' + STEM_K[A.dayStem] + ' dan ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      'Cawangan tahun lahir: ' + brYear.labels.join(' · ') + ' / hari lahir: ' + brDay.labels.join(' · ') + '\n' +
      advice + '\n👉 https://dayluck.net/ms/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Salin hasil</button></div>' +
      '<p class="ja-note" style="text-align:center">Bacaan adalah untuk hiburan dan rujukan.</p>';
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
