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
  var STEM_R = ['Kayu Yang', 'Kayu Yin', 'Api Yang', 'Api Yin', 'Tanah Yang', 'Tanah Yin', 'Logam Yang', 'Logam Yin', 'Air Yang', 'Air Yin'];
  var BR_K = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var BR_R = ['Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular', 'Kuda', 'Kambing', 'Monyet', 'Ayam', 'Anjing', 'Babi'];
  var EL_K = ['Kayu', 'Api', 'Tanah', 'Logam', 'Air'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['Tahun', 'Bulan', 'Hari', 'Jam'];
  var POS_S = ['Cabang Tahun', 'Cabang Bulan', 'Cabang Hari', 'Cabang Jam'];
  var HOURS_JA = ['Jam Zi (23:30–01:29)', 'Jam Chou (01:30–03:29)', 'Jam Yin (03:30–05:29)', 'Jam Mao (05:30–07:29)', 'Jam Chen (07:30–09:29)', 'Jam Si (09:30–11:29)', 'Jam Wu (11:30–13:29)', 'Jam Wei (13:30–15:29)', 'Jam Shen (15:30–17:29)', 'Jam You (17:30–19:29)', 'Jam Xu (19:30–21:29)', 'Jam Hai (21:30–23:29)'];
  var SIGNS_JA = [[119, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'], [520, 'Taurus'], [621, 'Gemini'], [722, 'Cancer'], [822, 'Leo'], [922, 'Virgo'], [1022, 'Libra'], [1121, 'Scorpio'], [1221, 'Sagittarius'], [1231, 'Capricorn']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, 'Qi Utama'], [8, 'Qi Sisa']], [[5, 'Qi Utama'], [9, 'Qi Tengah'], [7, 'Qi Sisa']], [[0, 'Qi Utama'], [2, 'Qi Tengah'], [4, 'Qi Sisa']], [[1, 'Qi Utama'], [0, 'Qi Sisa']],
    [[4, 'Qi Utama'], [9, 'Qi Tengah'], [1, 'Qi Sisa']], [[2, 'Qi Utama'], [6, 'Qi Tengah'], [4, 'Qi Sisa']], [[3, 'Qi Utama'], [5, 'Qi Tengah'], [2, 'Qi Sisa']], [[5, 'Qi Utama'], [1, 'Qi Tengah'], [3, 'Qi Sisa']],
    [[6, 'Qi Utama'], [8, 'Qi Tengah'], [4, 'Qi Sisa']], [[7, 'Qi Utama'], [6, 'Qi Sisa']], [[4, 'Qi Utama'], [3, 'Qi Tengah'], [7, 'Qi Sisa']], [[8, 'Qi Utama'], [0, 'Qi Tengah'], [4, 'Qi Sisa']]
  ];
  var UNSEONG_JA = ['Kelahiran', 'Mandi', 'Kedewasaan', 'Memimpin', 'Puncak', 'Kemunduran', 'Sakit', 'Kematian', 'Makam', 'Kepunahan', 'Kekandungan', 'Pemeliharaan'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['Sejawat', 'Perampas Harta'], ['Dewa Rezeki', 'Penantang Bakat'], ['Harta Tak Langsung', 'Harta Langsung'], ['Tujuh Pembunuhan', 'Pejabat Langsung'], ['Sumber Tak Langsung', 'Sumber Langsung']];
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
    'Jia adalah pohon tinggi yang menjulang lurus ke langit. Pelopor alami dengan rasa tanggung jawab yang kuat, kamu lebih suka membuka jalan sendiri daripada menunggu pengakuan orang. Belajar melentur tanpa patah akan membuatmu tumbuh tinggi lebih lama.',
    'Yi adalah bunga atau sulur yang melentur diterpa angin namun tak pernah putus. Kekuatanmu adalah keluwesan dan kepekaan, dan kamu pandai menemukan jalan di antara orang banyak. Pelajaranmu: jangan kehilangan kehendak sendiri saat menyatu.',
    'Bing adalah matahari yang bersinar di langit. Terang dan lugas, kamu punya bakat menarik orang. Panasmu cepat naik, jadi jaga kehangatannya sampai akhir.',
    'Ding adalah nyala lilin yang menerangi kegelapan. Lembut dan sangat terfokus, kamu melihat perubahan-perubahan kecil. Jangan pendam — mengucapkannya akan melegakan pikiranmu.',
    'Wu adalah gunung yang luas. Mantap dan dipercaya, kamu jarang goyah. Biarkan pintu terbuka untuk pendapat baru agar tidak terkesan keras kepala.',
    'Ji adalah tanah sawah yang memelihara tanaman. Praktis dan dermawan, kamu merawat orang lain dengan baik. Kamu cenderung memendam kekhawatiran, jadi tetapkan batas yang jelas.',
    'Geng adalah bijih keras dan besi. Cepat memutuskan dan setia, kamu melihat benar-salah dengan jelas. Melembutkan sedikit ujung kalimatmu akan mendatangkan lebih banyak pengikut.',
    'Xin adalah permata yang dipoles rapi. Tajam dalam mengamati dan menuntut kualitas. Kuncinya, jangan terlalu keras pada diri sendiri.',
    'Ren adalah sungai besar dan lautan. Pikiranmu luas dan kamu bisa membaca arusnya. Pilih satu tujuan agar energimu tidak tersebar ke segala arah.',
    'Gui adalah hujan musim semi dan embun pagi. Intuitif dan empatik, kamu meresap pelan ke dalam hati orang. Kamu mudah tenggelam dalam emosi, jadi sinar matahari dan gerakan adalah kekuatanmu.'
  ];
  var DAY_BRIEF = ['Pohon tinggi yang menjulang lurus — inisiatif dan tanggung jawab', 'Bunga dan sulur yang lentur — keluwesan dan kepekaan', 'Matahari di langit — kecerahan dan keterbukaan', 'Pelita dalam gelap — kelembutan dan fokus', 'Gunung luas — kekokohan yang dapat diandalkan', 'Tanah pemelihara tanaman — kepraktisan dan kehangatan', 'Besi keras — ketegasan dan kesetiaan', 'Permata terpoles — kepekaan dan presisi', 'Sungai besar dan laut — kebijaksanaan dan keterbukaan', 'Hujan musim semi dan embun pagi — intuisi dan empati'];

  var LACK = [
    ['Inisiatif', 'Jalan pagi, tanaman hias, hijau', 'Timur'],
    ['Ekspresi dan gairah', 'Cahaya matahari, mengucapkan ide, merah', 'Selatan'],
    ['Kestabilan dan pusat', 'Makan teratur, merapikan, kuning · krem', 'Pusat (tengah rumah atau kantor)'],
    ['Keputusan dan ketuntasan', 'Menyelesaikan yang tertunda, melepas barang, putih', 'Barat'],
    ['Keluwesan dan istirahat', 'Tidur cukup, membaca dan merenung, hitam · navy', 'Utara']
  ];

  var STR_JA = { '신강': 'Kuat', '중화신강': 'Cukup Kuat', '중화': 'Seimbang', '중화신약': 'Cukup Lemah', '신약': 'Lemah' };
  var STR_TEXT = {
    '신강': 'Kartu yang kuat dengan energi bawaan yang kokoh. Kamu punya dorongan untuk membuka jalan sendiri, dan hasil terbaik muncul saat energi itu mengalir keluar — ekspresi, usaha, uang. Hanya waspadai terlalu percaya pada kekuatan sendiri lalu maju sendirian: itu bisa berbenturan dengan orang lain dan membuatmu kehabisan tenaga.',
    '중화신강': 'Kartu dengan energi yang nyaman dan hampir seimbang. Kamu bisa memilih kapan maju dan kapan menahan diri, jadi tetap mantap bahkan di momen besar.',
    '중화': 'Kartu yang seimbang dengan lima elemen tertata baik. Bebas dari hal ekstrem dan sangat luwes, kamu mampu menghadapi arus apa pun.',
    '중화신약': 'Kartu dengan energi agak lembek namun tetap menjaga keseimbangan. Daripada memaksakan ekspansi, imbalan besar datang saat kamu membangun dengan tekun lewat persiapan dan kerja sama.',
    '신약': 'Kartu yang lembut dan halus dengan energi lunak. Dukungan orang lain dan belajar menjadi kekuatan besar; kamu bersinar saat merawat fondasi batin daripada memaksakan ekspansi.'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['Sebaya · Kemandirian', 'Produksi · Ekspresi', 'Kekayaan · Uang', 'Pejabat · Kewajiban', 'Sumber · Belajar'];
  var TODAY_JA = [
    ['Hari ketika inisiatif dan kemandirian bangkit. Jangan memikul semuanya sendiri — bergabung dengan teman sebaya memberi hasil lebih baik.', 'Hari ketika perasaan tersampaikan lugas. Namun sifat memaksakan diri cenderung naik, jadi dengarkan lawan bicara sampai habis agar beruntung.', 'Hari ketika tali dompet mudah mengendur. Catat patungan dan utang piutang.', 'Energi melimpah — karena itu cenderung berlebihan. Jaga olahraga sekitar 80% dari biasanya.', 'Membagi peran lebih menguntungkan daripada bersaing. Hari ini melangkah lebih dulu, alurnya akan mengikuti.'],
    ['Ide dan ekspresi bersinar. Tuliskan apa pun yang terlintas saat itu juga.', 'Kata-kata hari ini berbobot. Satu ucapan cemerlang bisa memperpendek jarak dua orang.', 'Kilatan inspirasi bisa menjadi benih penghasilan. Namun waspadai belanja impulsif.', 'Hari untuk bergerak dengan semangat. Sekadar jaga agar tidak terlalu banyak bicara atau makan.', 'Bagus untuk usulan, rencana, dan posting. Saat melapor ke atasan, mulai dari kesimpulan.'],
    ['Rasa praktis makin tajam. Meninjau uang dan waktu yang terbuang akan menemukan untung kecil.', 'Merencanakan sesuatu bersama akan menghidupkan percakapan. Usulkan tanggal yang konkret.', 'Pemasukan dan pengeluaran mudah terlihat hari ini. Sempurna untuk meninjau biaya tetap.', 'Ketamakan mudah menyusup. Jaga nafsu makan tetap wajar dan istirahat lebih dulu.', 'Hari untuk memukau dengan angka. Periksa penawaran dan faktur tanpa melewatkan apa pun.'],
    ['Kewajiban jadi prioritas hari ini. Menuntaskannya satu per satu secara berurutan membangun kepercayaan.', 'Hari baik untuk pembicaraan serius. Menepati janji menciptakan rasa aman.', 'Pengeluaran wajib menonjol. Periksa pajak, asuransi, dan tagihan.', 'Ketegangan tinggi. Turunkan bahu dan istirahat lebih awal.', 'Hari untuk dinilai. Laporan, pembaruan, dan konsultasi perlu ditangani cermat. Bagus juga untuk ujian dan presentasi.'],
    ['Belajar dan mengisi ulang energi melaju cepat. Petunjuk berdatangan dari bacaan dan percakapan.', 'Kebaikan mudah dirasakan. Menerima kepedulian secara terbuka memperdalam ikatan.', 'Hari untuk belajar dan bersiap daripada langsung mencari uang — itu berbuah kemudian. Periksa dokumen dua kali.', 'Hari baik untuk merawat badan dan batin. Tidur lebih awal dan isi ulang tenaga sepenuhnya.', 'Sangat bagus untuk belajar, sertifikasi, dan menyiapkan bahan. Mintalah nasihat senior atau ahli.']
  ];
  var AREA_NAMES = ['Keseluruhan', 'Asmara', 'Keuangan', 'Kesehatan', 'Karier'];

  var YEAR_JA = [
    'Tahun ketika sekutu dan rival sama-sama bertambah. Pada paruh pertama, hasrat mandiri atau memulai hal baru menguat; pada paruh kedua, tarik garis jelas antara orang dan uang. Tulis syarat kerja sama secara tertulis. Rawat satu hal atas namamu sendiri dan itu akan meninggalkan panen yang bertahan lama.',
    'Tahun untuk menunjukkan warna dirimu kepada dunia. Membuat karya lalu memperlihatkannya akan mendapat respons. Coba beberapa hal di paruh pertama dan saring yang paling disambut di paruh kedua. Kata dan tulisan mendatangkan peluang — tetapi mulut juga bisa mendatangkan masalah.',
    'Tahun baik untuk menuai hasil nyata. Jalur pemasukan melebar sementara pengeluaran ikut membesar. Fokus pada rencana dan anggaran di paruh pertama, dan pada penagihan di paruh kedua. Perjumpaan juga bertambah tahun ini.',
    'Tahun ketika posisi dan tanggung jawab cenderung bergeser. Momen penilaian — promosi, ujian, perubahan tempat kerja — kemungkinan muncul. Bersiap di paruh pertama, buktikan diri di paruh kedua. Memaksa terlalu keras membuat napas tersengal, jadi tetapkan hari libur lebih dulu.',
    'Tahun yang kaya belajar dan dukungan. Kemajuan datang dalam studi, sertifikasi, kontrak, dan rumah. Kokohkan dasar di paruh pertama dan itu akan mendapat tempat bersinar di paruh kedua. Saat terlalu banyak berpikir, satu tindakan kecil memulihkan keseimbanganmu.'
  ];

  var MONTH_TXT = {
    '비견': 'Bulan untuk menjaga ritme sendiri. Tetapkan lebih dulu biaya bersama dan pembagian peran agar tenang.',
    '겁재': 'Bulan ketika pengeluaran tak terduga muncul. Tinjau biaya tetap dan tetap bersiap.',
    '식신': 'Bulan ketika kekuatanmu berubah menjadi pemasukan. Tunjukkan pada orang apa yang sudah kamu buat.',
    '상관': 'Bulan ketika ide yang memecah kebiasaan tepat sasaran. Jangan biarkan kata mendahului perbuatan.',
    '편재': 'Bulan ketika uang dan peluang bergerak naik turun dengan hebat. Jangan serakah — coba dalam skala kecil.',
    '정재': 'Bulan untuk menumpuk dengan mantap. Meninjau pengeluaran memperkuat keuntunganmu.',
    '편관': 'Tekanan tinggi dan hasil pun tinggi. Ciutkan prioritas menjadi satu.',
    '정관': 'Bulan kepercayaan dan penilaian. Periksa dokumen, kontrak, dan janji dengan saksama.',
    '편인': 'Bulan ketika pikiran cenderung membesar. Uji dengan eksperimen kecil.',
    '정인': 'Bulan belajar dan dukungan. Berterima kasihlah kepada orang yang telah merawatmu.'
  };
  var SS_JA = { '비견': 'Sejawat', '겁재': 'Perampas Harta', '식신': 'Dewa Rezeki', '상관': 'Penantang Bakat', '편재': 'Harta Tak Langsung', '정재': 'Harta Langsung', '편관': 'Tujuh Pembunuhan', '정관': 'Pejabat Langsung', '편인': 'Sumber Tak Langsung', '정인': 'Sumber Langsung' };
  var DW_TXT = {
    '비견': 'Dasawarsa kemandirian bertumbuh. Bagus untuk berjalan sendiri atau mengibarkan bendera sendiri.',
    '겁재': 'Dasawarsa kompetisi dan perubahan. Kenali siapa sekutumu yang sejati maka hartamu terjaga.',
    '식신': 'Dasawarsa bakat dan ekspresi mekar. Yang terus kamu buat akan menjadi aset.',
    '상관': 'Dasawarsa memecah bingkai. Kata dan ide mendatangkan ketenaran — waspadai gesekan.',
    '편재': 'Dasawarsa peluang dan jangkauan melebar. Pemasukan besar dan pengeluaran besar datang bersamaan.',
    '정재': 'Dasawarsa akumulasi yang mantap. Rumah, aset, dan tabungan menguat.',
    '편관': 'Dasawarsa tekanan dan taruhan tinggi. Tanggung jawab bertambah, tetapi kemampuan nyata tetap ada.',
    '정관': 'Dasawarsa kehormatan dan status naik. Disiplin dan kepercayaan adalah senjata terbesarmu.',
    '편인': 'Dasawarsa intuisi dan keahlian makin dalam. Terbaik ketika kamu membaca perubahan lebih dulu dan bersiap.',
    '정인': 'Dasawarsa belajar dan dukungan. Kondusif untuk studi, sertifikasi, dan pertumbuhan yang stabil.'
  };
  var TERM_JA = { '소한': 'Xiaohan (Dingin Kecil)', '입춘': 'Lichun (Awal Musim Semi)', '경칩': 'Jingzhe (Serangga Terbangun)', '청명': 'Qingming (Cerah Bersih)', '입하': 'Lixia (Awal Musim Panas)', '망종': 'Mangzhong (Biji Terisi)', '소서': 'Xiaoshu (Panas Kecil)', '입추': 'Liqiu (Awal Musim Gugur)', '백로': 'Bailu (Embun Putih)', '한로': 'Hanlu (Embun Dingin)', '입동': 'Lidong (Awal Musim Dingin)', '대설': 'Daxue (Salju Besar)' };

  var SINSAL_JA = {
    '도화살': ['Bintang Bunga Persik', 'Pesona dan daya ekspresi. Kamu bersinar di tempat tatapan berkumpul — panggung, konten, penjualan.'],
    '역마살': ['Bintang Kuda Perjalanan', 'Energi gerak dan perubahan. Cocok untuk perjalanan, perdagangan, logistik, dan dinas luar.'],
    '화개살': ['Bintang Kanopi', 'Energi ilmu, seni, dan perenungan. Kamu menonjol di bidang yang bisa kamu geluti mendalam sendirian.'],
    '천을귀인': ['Bangsawan Langit', 'Energi penolong yang mengulurkan tangan saat kesulitan — bintang keberuntungan yang membuka jalan di masa krisis.'],
    '문창귀인': ['Bintang Keilmuan', 'Bakat untuk dokumen, ujian, ekspresi, dan perencanaan. Kamu menghasilkan lewat tulisan dan ucapan.'],
    '홍염살': ['Bintang Pesona Merah', 'Pesona memikat dan kepekaan rasa. Kuat di akting, musik, desain, layanan — di mana pun kepekaan dibutuhkan.'],
    '양인살': ['Bintang Bilah Kambing', 'Dorongan dan kebanggaan setajam bilah. Disalurkan ke keahlian khusus — hukum, kedokteran, industri, olahraga — menjadi kekuatan besar.'],
    '백호대살': ['Bintang Macan Putih', 'Kekuatan ledakan dan jiwa bersaing. Kamu bersinar di bawah tekanan, jadi keselamatan, kesehatan, dan menahan kata adalah kuncinya.'],
    '괴강살': ['Bintang Pemimpin', 'Karisma dan ketegasan — wibawa orang yang memutuskan hal besar sendiri. Jangan biarkan konsesi datang terlambat hingga terkesan dingin.']
  };
  var POS_MAP = { '년지': 'Cabang Tahun', '월지': 'Cabang Bulan', '일지': 'Cabang Hari', '시지': 'Cabang Jam', '년주': 'Tahun', '월주': 'Bulan', '일주': 'Hari', '시주': 'Jam' };

  var GUIDE = [
    { color: 'Hijau · Toska (#3fbf7f)', dir: 'Timur', time: 'Pagi 5–9', job: 'Pendidikan · Penerbitan · Perencanaan · Tekstil · Pertanian · Farmasi', habit: 'Jalan pagi, peregangan, merawat tanaman, memulai hal baru', food: 'Sayuran hijau, makanan asam, teh hijau, kacang-kacangan', people: 'Mentor, guru, rekan; kelompok tempat belajar bersama' },
    { color: 'Merah · Merah Tua · Ungu (#ff4d5e)', dir: 'Selatan', time: 'Siang 11–13', job: 'Penyiaran · PR · Pemasaran · Pencahayaan · Kuliner · Mode · Seni', habit: 'Berjemur, menuangkan pikiran ke kata dan tulisan, bertemu orang', food: 'Makanan bakar, rempah, cabai, sayur merah', people: 'Orang yang berbagi ekspresi denganmu, pertemuan yang hidup' },
    { color: 'Kuning · Oker · Krem (#d9a441)', dir: 'Pusat (tengah rumah atau kantor)', time: 'Siang 13–15', job: 'Properti · Konstruksi · Pertanian · Perantara · Distribusi · Pasokan · Layanan publik', habit: 'Makan teratur, merapikan, menengahi antarorang', food: 'Biji-bijian (beras, gandum), umbi, labu, kurma merah', people: 'Keluarga, kawan lama, komunitas yang stabil' },
    { color: 'Putih · Perak · Abu-abu (#d8d8e0)', dir: 'Barat', time: 'Sore 17–19', job: 'Keuangan · Mesin · Hukum · Presisi · Olahraga · Senjata · Kopi', habit: 'Menyelesaikan yang tertunda, melepas barang, berbicara jelas', food: 'Sayur putih (lobak, pir, bawang), makanan pedas, air dingin', people: 'Kerja sama berdisiplin, penasihat yang blak-blakan' },
    { color: 'Hitam · Navy · Biru (#4a9bff)', dir: 'Utara', time: 'Malam 21–01', job: 'Distribusi · Perdagangan · Transportasi · Perikanan · Konsultasi · Pengetahuan · AI', habit: 'Tidur cukup, membaca dan meditasi, bergerak luwes mengikuti arus', food: 'Rumput laut, kacang hitam, ikan; jaga asin tetap wajar', people: 'Orang yang bisa diajak bicara mendalam, istirahat yang tenang' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['Pagi (5:00–12:00)', 'Siang (12:00–18:00)', 'Sore (18:00–22:00)', 'Malam (22:00–6:00)'];
  var TB_TXT = [
    'Saat tenaga kembali pulih — kerja mendalam sendirian berjalan lancar.',
    'Saat untuk berekspresi dan bicara — bagus untuk telepon, presentasi, penjualan.',
    'Saat uang dan urusan praktis bergerak — bagus untuk pembayaran, penyelesaian rekening, pemeriksaan kontrak.',
    'Saat disiplin dan kewajiban — bagus untuk laporan, tenggat, rencana resmi.',
    'Saat belajar dan istirahat — bagus untuk studi, bacaan, pemulihan.'
  ];
  var NICK = ['Pekerja Pendiam yang Bergairah', 'Pendamai yang Santai', 'Penantang Penunggang Gelombang', 'Penuai yang Sabar', 'Matahari yang Menerangi Sesama', 'Strategawan yang Bijak', 'Perajin yang Setia', 'Pemandu yang Jernih'];

  var PAIR_JA = [
    'Ikatan ringan dan ramah antara dua pribadi yang mirip. Kalian saling paham tanpa kata, meski saat berdebat tak ada yang mau mengalah. Bagi peran dan kalian jadi tim yang hebat.',
    'Kamu merawat, memimpin, dan mencurahkan energi pada hubungan ini. Agar yang memberi tidak kehabisan tenaga, ucapkan terima kasih dengan lantang kepada satu sama lain.',
    'Kamu memimpin hubungan ini dan mengubahnya menjadi nyata. Daya tariknya jelas, dan merencanakan sesuatu bersama memunculkan kekuatan. Rahasia awetnya adalah tidak memaksakan kehendakmu.',
    'Mereka menggugahmu dan membantumu bertumbuh. Selama rasa hormat tetap ada, mereka sekutu kuat — tetapi kritik yang menumpuk menjadi beban. Selesaikan rasa kecil hati begitu muncul.',
    'Mereka menopangmu. Dekat dengan mereka terasa aman, dan kamu banyak belajar. Sebanyak apa kamu bersandar, sebanyak itu balas dengan ucapan terima kasih.'
  ];
  var COMP_JA = ['Energi Sama (sebaya)', 'Keluaran (menghasilkan)', 'Kekayaan (menggunakan)', 'Pejabat (mendisiplinkan)', 'Sumber (menopang)'];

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
    if (a === b) { L.push('Cabang sama'); off += 4; }
    if (isYukhap(a, b)) { L.push('Enam Harmoni'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('Tiga Harmoni'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('Bentrok'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('Hukuman'); off -= 8; }
    if (isPa(a, b)) { L.push('Rusak'); off -= 6; }
    if (isHae(a, b)) { L.push('Merusak'); off -= 4; }
    if (!L.length) L.push('Tidak ada harmoni atau bentrok khusus');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ Tersalin' : '⚠ Gagal menyalin'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>Mesin hitung tidak dapat dimuat. Silakan muat ulang halaman.</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : 'Jam lahir tidak diketahui';
    var gTxt = opt.gender === 'M' ? 'Laki-laki' : opt.gender === 'F' ? 'Perempuan' : 'Belum dipilih';
    var nameTxt = opt.name ? esc(opt.name) + '' : 'Kamu';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">LAPORAN SAJU · Ramalan Korea (Empat Pilar)</div>' +
      '<h3>' + nameTxt + ' — Bagan Empat Pilar</h3>' +
      '<p class="meta"><b>' + ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '</b> · lahir ' + esc(hTxt) + ' · ' + gTxt + ' · ' + age + ' tahun<br>' +
      'Cabang shio <b>' + BR_K[P[0][2]] + ' tahun (' + BR_R[P[0][2]] + ') shio</b> · Zodiak <b>' + zodiacJa(ch.o) + '</b> · Pilar hari ini <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>Penguasa Hari</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + ' · ' + EL_K[dEl] + ' energi</small></div>' +
      '<div><span>Pilar Hari</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + ' · ' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>Kekuatan kartu</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>Energi Penguasa Hari ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">Penguasa Harimu adalah "' + DAY_BRIEF[dStem] + '". Dengan energi ini sebagai poros, kami membaca lima elemen dan alur tahun 2027.</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">Batang</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? 'Penguasa Hari' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">Cabang</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">Tersembunyi</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>Bagan Empat Pilar <span class="pr-tag gold">' + cols + ' pilar · ' + cols * 2 + ' huruf</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">Pilar Tahun berganti pada Lichun (Awal Musim Semi), dan Pilar Bulan berganti pada setiap terma surya (dihitung tepat dari bujur Matahari). Di bawah tiap batang ada hubungan Sepuluh Dewa, di bawah tiap cabang ada 12 Tahap Kehidupan, dan batang tersembunyi adalah qi di dalam cabang itu (Qi Utama · Tengah · Sisa).</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? 'Energi Yang kuat: kamu bertindak lebih dulu dan menunjukkannya ke luar. Berhenti sejenak sebelum memutuskan mengurangi kesalahan.' : yin > yang + 1 ? 'Energi Yin kuat: kamu mengamati, menahan di dalam, baru bertindak. Saat pikiran berlarut, mulailah dengan tindakan kecil.' : 'Yin dan Yang seimbang baik — kamu tahu kapan maju dan kapan menunggu.';
    var daySec = '<div class="pr-sec"><h3>Kepribadian Penguasa Hari <span class="pr-tag gold">' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + EL_K[dEl] + ' energi</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">Yin-Yang: Yang ' + yang + ' · Yin ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + ' energi terkuat. ' + lows.map(function (i) { return EL_K[i] + ' sedang ' + (p[i] > 0.3 ? 'sedikit kurang' : 'hampir tidak ada di kartu') + '. ' + LACK[i][0] + ' — layak dibangun dengan sadar. ' + LACK[i][1] + ' paling membantu; arah yang menguntungkan adalah ' + LACK[i][2] + '.'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>Keseimbangan Lima Elemen <span class="pr-tag gold">' + EL_K[hi] + ' terkuat</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">Jumlah Kayu · Api · Tanah · Logam · Air dinilai menurut bobot batang, cabang, dan batang tersembunyi (total ' + (Math.round(st.total * 10) / 10) + ').</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>Kekuatan Kartu &amp; Elemen Menguntungkan <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' · Energi Penguasa Hari ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>Kekuatan Penguasa Hari</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">Elemenberguna (Yongsin): ' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">Penopang: ' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">Hindari: ' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">Elemen menguntungkanmu (Yongsin) adalah energi "' + EL_K[yong.yong] + '" — energi yang mendorong keberuntunganmu maju saat kamu memanfaatkannya. ' + EL_K[yong.hui] + ' energi menopangnya sebagai Elemen Penopang, sementara ' + EL_K[yong.gi] + ' energi, saat kuat, mengganggu keseimbangan, jadi jaga tetap wajar. ' +
      (yong.strong ? 'Penguasa Harimu kuat, jadi makin kamu mengarahkan energi menguntungkanmu ke luar, makin lapang alur keberuntunganmu.' : 'Penguasa Harimu cenderung lemah, jadi makin kamu menyerap energi menguntungkanmu untuk menyeimbangkan, makin mantap keberuntunganmu.') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>Tahun 2027 Ding Wei (Kambing Api) <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">Pilar 2027 adalah Ding Wei. Bagi Penguasa Harimu, Wei (Kambing) adalah "' + unseong(dStem, 7) + '". Catatan: tahun berganti pada Lichun (sekitar 4 Februari 2027).</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + ' Bulan</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ Terbaik</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">Terma surya: ' + esc(termJa) + ' · Keuangan ' + m.cats[0] + ' / Asmara ' + m.cats[1] + ' / Kesehatan ' + m.cats[2] + ' / Karier ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>Prakiraan Mini 12 Bulan 2027 <span class="pr-tag gold">12 bulan</span></h3><p class="sub" style="margin-top:0">Setiap bulan, dari satu terma surya ke berikutnya, dinilai menurut kesesuaian Sepuluh Dewa-nya dengan elemen menguntungkanmu (dari 100).</p>' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '–' + d.age1 + ' tahun</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">Kamu di sini</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>Siklus Keberuntungan 10 Tahun <span class="pr-tag gold">' + (dw.fwd ? 'Maju' : 'Mundur') + ' · mulai usia ' + dw.startAge + ' tahun</span></h3>' +
      '<p class="sub" style="margin-top:0">Gelombang besar keberuntungan sepuluh tahunan. Skor tinggi menandai saat untuk mengambil kesempatan; skor rendah untuk mengumpulkan tenaga.' + (dw.assumed ? ' Catatan: jenis kelamin belum dipilih, sehingga dihitung sebagai laki-laki.' : '') + '</p>' + dwRows + '</div>';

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
    var todaySec = '<div class="pr-sec"><h3>Keberuntungan Hari Ini <span class="pr-tag gold">' + todayKey + ' · ' + todayGz + ' hari · ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> poin</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">Keberuntungan menurut Waktu</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">Tips Meningkatkan Keberuntungan (Yongsin: ' + EL_K[yong.yong] + ')</h3>' +
      '<div class="ja-advice">' +
      '<div>Warna hoki<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>Arah baik<b>' + esc(yg.dir) + '</b></div>' +
      '<div>Jam terbaik<b>' + esc(yg.time) + '</b></div>' +
      '<div>Angka hoki<b>' + luckNums + '</b></div>' +
      '<div>Pekerjaan cocok<b>' + esc(yg.job) + '</b></div>' +
      '<div>Kebiasaan<b>' + esc(yg.habit) + '</b></div>' +
      '<div>Makanan<b>' + esc(yg.food) + '</b></div>' +
      '<div>Orang yang cocok<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">Jaga jangan berlebihan: terlalu banyak energi ' + EL_K[yong.gi] + ' (berlebihan memakai ' + esc(gi.color.split(' (')[0]) + ', berlama-lama ke arah ' + esc(gi.dir) + ', terlalu banyak ' + esc(gi.food) + ', belanja impulsif, kafein dini hari).</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join(' · ');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + ' ada di sini</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">Tidak ada bintang menonjol — kartu yang biasa dan lugas.</p>';
    var sinsalSec = '<div class="pr-sec"><h3>Bintang-bintang di Kartumu <span class="pr-tag gold">' + sins.length + ' bintang</span></h3>' + sinsHtml + '<p class="ja-note">Bacalah bintang-bintang ini sebagai petunjuk kekuatanmu — bintang tidak menentukan baik atau buruknya nasib.</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['Keseluruhan', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['Asmara', 'Keuangan', 'Keuangan', 'Karier', 'Hubungan', 'Belajar'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? 'Angin tailwind terkuat. Jika kamu ragu, hari ini saatnya melangkah.' : tScore >= 75 ? 'Aliran yang lancar. Sekadar menuntaskan satu hal di daftarmu sudah menaikkan kepuasan.' : tScore >= 65 ? 'Aliran yang tenang. Jaga ritme biasa dan panennya sudah melimpah.' : tScore >= 55 ? 'Hari untuk beristirahat sedikit dan mengatur ulang. Jangan menjangkau terlalu jauh; kerjakan hal kecil dengan cermat.' : 'Hari yang bergerak lambat. Jangan dipaksakan — pakai untuk menyiapkan hari esok.';
    var conclusion = tScore + ' poin · Nilai ' + grade + '. ' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027 tampak seperti "' + YEAR_JA[yrRel].split('. ')[0] + '". Warna hoki: ' + yg.color.split(' (')[0] + '; angka hoki: ' + luckNums + '. Hari ini perhatikan energi ' + EL_K[yong.hui] + ' dan coba salah satu ini: ' + LACK[lows[0]][1].split(', ')[0] + ' — satu saja sudah cukup.';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ Laporan Keberuntungan Menyeluruh · Harimu</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 poin</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">"' + nick + '" — ' + EL_K[dEl] + ' Penguasa Hari · ' + (STR_JA[st.type] || st.type) + ' kartu</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">Keseimbangan Keberuntungan di 7 Bidang</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">Catatan: Laporan Keberuntungan Menyeluruh adalah skor hiburan yang dihitung dari pilar hari ini serta Penguasa Hari dan elemen menguntungkanmu. Untuk keputusan besar, percayalah pada pertimbanganmu sendiri.</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【Bulan Merah Saju DayLuck · Empat Pilar】\n' +
      (opt.name ? opt.name + ' — Bagan Empat Pilar\n' : '') +
      ch.o.y + '/' + ch.o.m + '/' + ch.o.d + ' · Penguasa Hari ' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + (STR_JA[st.type] || st.type) + '\n' +
      'Lima elemen: ' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      'Yongsin: ' + EL_K[yong.yong] + ' / Penopang: ' + EL_K[yong.hui] + '\n' +
      '2027 Ding Wei: ' + YEAR_JA[yrRel].split('. ')[0] + '.\n' +
      'Keberuntungan hari ini ' + tScore + ' poin (' + grade + ') "' + nick + '": ' + TODAY_JA[tiRel][0] + '\n' +
      'Warna hoki: ' + yg.color.split(' (')[0] + ' / Angka hoki: ' + luckNums + '\n' +
      '👉 https://dayluck.net/id/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Salin hasil</button></div>' +
      '<p class="ja-note" style="text-align:center">Hasil hanya untuk hiburan dan referensi. Tanggal lahirmu hanya disimpan di peramban ini pada perangkatmu.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Mesin hitung tidak dapat dimuat.</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : 'Kamu';
    var nameB = opt.pname ? esc(opt.pname) + '' : 'Skor kecocokanmu';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', 'Sangat Cocok'] : score >= 78 ? ['A', 'Cocok Sekali'] : score >= 68 ? ['B', 'Cocok'] : score >= 58 ? ['C', 'Cukup Cocok'] : ['D', 'Cocok yang Mekar Kemudian'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'Pasanganmu mengisi energi ' + fill.join(' · ') + ' yang kurang padamu. ' : '') + (give.length ? 'Kamu bisa memberi pasanganmu energi ' + give.join(' · ') + ' yang kurang pada mereka. ' : '') + (!fill.length && !give.length ? 'Kalian tidak terkonfigurasi untuk saling menutupi kekurangan secara langsung, tapi kebiasaan yang dibangun bersama menjadi fondasi.' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('Ikatan hati', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('Keseimbangan elemen', fillScore) + axis('Cabang shio', brScore) + axis('Ritme sehari-hari', flowScore) + axis('Keseluruhan', score);

    var advice = score >= 85 ? 'Pasangan yang benar-benar ditakdirkan untuk bertemu. Jangan terlalu menahan diri — bertemulah sebagai dirimu yang sebenarnya untuk memperdalam ikatan.'
      : score >= 72 ? 'Hubungan yang mudah dipertahankan jangka panjang. Makin kamu menganggap perbedaan mereka menarik, makin nyaman.'
      : score >= 60 ? 'Hubungan yang masih punya banyak ruang untuk tumbuh. Bicara dan menepati janji kecil mendekatkan kalian.'
      : 'Ritme dan nilaimu cukup berbeda. Memastikan "apa yang masing-masing suka" sebelum berselisih mengubah perbedaan menjadi kekuatan.';

    var html = '<div class="ja-hero-card"><div class="k">LAPORAN KECOCOKAN · Kompatibilitas</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '/' + A.o.m + '/' + A.o.d + ' lahir / ' + B.o.y + '/' + B.o.m + '/' + B.o.d + ' lahir<br>' +
      'Dua Penguasa Hari: <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b> dan <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b> · Hubungan: ' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em> poin</em></div><div class="ttl">Nilai <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">Kamu</div><div class="nm">' + nameA + '</div><div class="day">Penguasa Hari <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b><br>' + DAY_BRIEF[A.dayStem] + '<br>Cabang shio <b>' + BR_K[A.P[0][2]] + ' tahun</b> · ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">Pasanganmu</div><div class="nm">' + nameB + '</div><div class="day">Penguasa Hari <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b><br>' + DAY_BRIEF[B.dayStem] + '<br>Cabang shio <b>' + BR_K[B.P[0][2]] + ' tahun</b> · ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>Keseimbangan Hubungan <span class="pr-tag gold">5 sumbu</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>Antara Dua Penguasa Hari <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">Penguasa Harimu: ' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">Penguasa Hari mereka: ' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>Elemen Saling Melengkapi</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + ' energi<b>Kamu ' + (Math.round(pa[i] * 10) / 10) + ' / Mereka ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>Ikatan Cabang</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>Cabang tahun lahir (' + BR_K[A.P[0][2]] + ' dan ' + BR_K[B.P[0][2]] + ')</b>: ' + brYear.labels.join(' · ') + ' — ' + (brYear.hasHap ? 'Ikatan yang menarik kalian bersama dan menopang keduanya.' : brYear.hasChung ? 'Ada kecenderungan bentrok, tetapi mempelajari perbedaannya berharga.' : brYear.offset > 0 ? 'Kombinasi yang mudah menenangkan dan menyelaraskan.' : 'Tidak ada harmoni atau bentrok khusus — cara kalian saling memperlakukan sehari-hari yang mendekatkan.') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>Cabang hari lahir (' + BR_K[A.P[2][2]] + ' dan ' + BR_K[B.P[2][2]] + ')</b>: ' + brDay.labels.join(' · ') + ' — ' + (brDay.hasHap ? 'Ritme harian yang nyaman — hubungan yang alamiah saling bersandar.' : brDay.hasChung ? 'Ritme hidup bisa berbeda, jadi menetapkan aturan saling mengalah memberi ketenangan.' : brDay.offset > 0 ? 'Pasangan yang baik: bersama terasa tenang.' : 'Kalian menyulut satu sama lain; menerima keunikan masing-masing membuatnya bertahan.') + '</p></div>' +

      '<div class="pr-sec"><h3>Saran untuk Kalian Berdua</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'Pasangan yang ditakdirkan kuat. Jangan terlalu menahan diri — makin sering bertemu sebagai diri yang sebenarnya, ikatannya makin dalam.' : score >= 66 ? 'Hubungan yang mudah dipertahankan jangka panjang. Makin kamu menganggap perbedaan mereka menarik, makin nyaman.' : 'Ritme dan nilaimu cukup berbeda. Memastikan "apa yang masing-masing suka" sebelum berselisih mengubah perbedaan menjadi kekuatan.') + ' ' + (fill.length || give.length ? 'Secara elemen, ' + (fill.length ? ' milik mereka ' + fill.join(' · ') + ' energi' : '') + (give.length ? (fill.length ? ', dan ' + give.join(' · ') + ' energi' : ' milikmu ' + give.join(' · ') + ' energi') : '') + ' bisa jadi justru penyelamatnya.' : '') + '</p>' +
      '<p class="ja-note">Catatan: bacaan kecocokan adalah panduan hiburan yang dihitung dari tahun, bulan, dan hari lahir (serta jam lahir). Jam lahir pasanganmu tidak digunakan.</p></div>';

    var text = '【Bulan Merah Saju DayLuck · Kecocokan】\n' + (opt.name || 'Kamu') + ' × ' + (opt.pname || 'Skor kecocokanmu') + '\n' +
      'Skor kecocokan ' + score + ' poin (' + rank[0] + ' · ' + rank[1] + ')\n' +
      'Penguasa Hari: ' + STEM_K[A.dayStem] + ' dan ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      'Cabang tahun lahir: ' + brYear.labels.join(' · ') + ' / Hari lahir: ' + brDay.labels.join(' · ') + '\n' +
      advice + '\n👉 https://dayluck.net/id/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Salin hasil</button></div>' +
      '<p class="ja-note" style="text-align:center">Hasil hanya untuk hiburan dan referensi.</p>';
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
