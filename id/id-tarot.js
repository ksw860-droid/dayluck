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
    { id: 'all', label: 'Keseluruhan', q: 'Aliran apa yang paling kubutuhkan sekarang?' },
    { id: 'love', label: 'Asmara & Rujuk', q: 'Bagaimana aliran cinta dan hubungan?' },
    { id: 'money', label: 'Uang & Kekayaan', q: 'Bagaimana aliran uang dan hasil?' },
    { id: 'work', label: 'Karier & Jalan Hidup', q: 'Ke mana arah yang harus diambil pekerjaan?' },
    { id: 'people', label: 'Hubungan', q: 'Bagaimana hubunganku berjalan?' }
  ];
  var POS = [
    { name: 'Masa Lalu · Latar', short: 'Masa Lalu', hint: 'Bagaimana ini bermula dan alurnya sampai kini' },
    { name: 'Masa Kini · Inti', short: 'Masa Kini', hint: 'Energi di pusat saat ini' },
    { name: 'Masa Depan · Nasihat', short: 'Masa Depan', hint: 'Ke mana arahnya dan apa yang harus dilakukan' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    'Api': { color: 'Merah · Merah Tua', time: '11–13', txt: 'Dorongan · Momentum · Keputusan' },
    'Air': { color: 'Navy · Toska', time: '21–23', txt: 'Emosi · Intuisi · Hubungan' },
    'Angin': { color: 'Biru langit · Kuning pucat', time: '7–9', txt: 'Pikiran · Dialog · Informasi' },
    'Tanah': { color: 'Hijau · Pasir', time: '13–15', txt: 'Realitas · Uang · Kestabilan' }
  };

  var TAROT = [
    {
      id: 0, name: 'Sang Bodoh', en: 'The Fool', elem: 'Angin', astro: 'Uranus', glyph: '✧',
      up: {
        kw: ['Permulaan baru', 'Ketulusan', 'Petualangan', 'Kebebasan'],
        sym: 'Seorang pemuda melangkah ke tepi jurang. Sang Bodoh bukan kebodohan, melainkan keberanian melangkah meski tahu belum banyak tahu. Karena barang bawaannya sedikit, lompatannya bisa ringan.',
        now: 'Kesampingkan dulu kerangka biasamu dan bukalah diri untuk mencoba sesuatu untuk pertama kali. Daripada menunggu rencana sempurna, memulai dari hal kecil membuka keberuntunganmu.',
        t: { all: 'Usulan tak terduga atau lingkungan baru datang padamu. Keringanan "coba dulu saja" adalah kuncinya.', love: 'Koneksi baru, atau awal segar dalam hubungan. Ikuti getaran hati daripada perhitungan. Dengan orang yang mungkin bertahan lama, berkencanlah dengan perasaan pertemuan pertama.', money: 'Satu taburan kecil, atau pintu usaha sampingan baru mulai terlihat. Jangan bertaruh besar sekaligus — coba dengan jumlah yang siap kamu relakan.', work: 'Nuansa proyek baru, pindah kerja, atau pembelajaran baru. Meski pengalamanmu tampak tipis, semangat belajar menarik orang.', people: 'Pintu kenalan baru terbuka. Lupakan usia dan status, ngobrol saja dengan santai.' },
        warn: 'Impulsif dan kurang persiapan. Tidak melihat dasar jurang bukan berarti aman.',
        tip: 'Pilih satu "langkah kecil" yang kamu tunda dan lakukan hari ini.'
      },
      rev: {
        kw: ['Keraguan', 'Kecerobohan', 'Kehilangan arah', 'Ketakutan'],
        sym: 'Sang Bodoh terbalik punya dua wajah: membeku membelakangi jurang, atau melompat dengan mata terpejam. Saatnya mempelajari "tanggung jawab", nama lain dari kebebasan.',
        now: 'Jika tak bisa melangkah, tuliskan wajah asli ketakutanmu. Atau jika sedang melaju sembrono, berhenti dan periksa syaratnya.',
        t: { all: 'Rencana meleset dan hati serta tindakan tidak sejalan. Perlambat dan sejajarkan kembali — itulah langkah berikutnya.', love: 'Dorongan yang terlalu kuat menjadi beban bagi mereka. Tunggu ritme mereka dan tunjukkan ketulusan sedikit demi sedikit.', money: 'Waspadai belanja impulsif atau pengeluaran tak terencana. Berharap "nanti aman sendiri" itu terlarang.', work: 'Berjalan tanpa arah, hanya sibuk. Tulis prioritasmu dalam satu baris sebelum mulai.', people: 'Ucapan ringan memicu salah paham — periksa di mana batas sebuah candaan.' },
        warn: 'Menunda keputusan, atau menerjang tanpa memeriksa.',
        tip: 'Jika harus memutuskan sekarang, tidurkan semalam dan pagi harinya pilih satu tindakan kecil yang bisa kamu ubah.'
      }
    },
    {
      id: 1, name: 'Sang Pesulap', en: 'The Magician', elem: 'Angin', astro: 'Merkurius', glyph: '∞',
      up: {
        kw: ['Eksekusi', 'Fokus', 'Bakat', 'Perencanaan'],
        sym: 'Sang Pesulap menunjuk satu tangan ke langit, satu ke bumi. Di meja ada empat elemen — api, air, angin, tanah. Kartu ini berkata "yang kamu butuhkan sudah ada di tanganmu".',
        now: 'Pilih satu bakatmu dan beri bentuk yang terlihat. Daripada menunggu sertifikat atau kondisi sempurna, kamu menang dengan memulai memakai alat yang ada.',
        t: { all: 'Saat kata dan perbuatan menunjuk arah yang sama, hasil menyusul. Terutama bagus untuk negosiasi, perencanaan, dan penjualan.', love: 'Hari ketika perasaan tersampaikan baik. Taruh hatimu ke dalam kata dan hubungi lebih dulu.', money: 'Ide mengubah bakat menjadi uang muncul. Hari ini rapikan penawaran, harga satuan, dan label harga.', work: 'Kondusif untuk presentasi, rencana, dan negosiasi. Siapkan bahannya dan ambil inisiatif lebih dulu.', people: 'Kata-katamu mengumpulkan orang. Jaga penjelasan tetap singkat dan contoh jelas.' },
        warn: 'Kata mendahului perbuatan, atau terlalu percaya diri membuatmu terburu-buru.',
        tip: 'Pilih satu hal yang bisa kamu tunjukkan ke klien atau rekan sekarang, dan mulai hari ini.'
      },
      rev: {
        kw: ['Tersebar', 'Terlalu Percaya Diri', 'Bicara Saja', 'Keraguan'],
        sym: 'Sang Pesulap terbalik ingat mantranya tetapi tangannya berhenti, atau memakai kekuatan ke arah yang salah. Ini bukan kurang bakat — saatnya mempersempit ke satu hal.',
        now: 'Mengerjakan ini-itu bersamaan tidak menuntaskan apa pun. Hari ini simpan satu hal saja dan kesampingkan sisanya.',
        t: { all: 'Banyak rencana, tetapi eksekusi tak mengejar. Penyelesaian kecil lebih penting daripada kata besar.', love: 'Waspadai jurang antara kata dan perbuatan. Pastikan janji sekali lagi.', money: 'Hati-hati dengan janji cepat kaya. Hirunglah dua kali dan belanjalah sekali.', work: 'Saat kesalahan dokumen atau kontrak mudah terlihat. Periksa ulang sebelum menyerahkan.', people: 'Untuk mencegah salah paham, ucapkan hal jujur secara langsung, walau singkat.' },
        warn: 'Tersebar dan terlalu percaya diri — satu hal dulu.',
        tip: 'Pasang pengatur waktu 30 menit untuk satu hal yang sedang kamu kerjakan dan selesaikan sampai tuntas.'
      }
    },
    {
      id: 2, name: 'Sang Pendeta Wanita', en: 'The High Priestess', elem: 'Air', astro: 'Bulan', glyph: '☽',
      up: {
        kw: ['Intuisi', 'Rahasia', 'Keheningan', 'Dunia batin'],
        sym: 'Sang Pendeta Wanita duduk di antara dua pilar di balik tabir. Ia tahu tanpa bicara. Seperti cahaya bulan di atas air, jawabannya ada di tempat tenang di luar keramaian.',
        now: 'Jangan terburu-buru — amati. Perasaan yang menetap di hatimu lebih penting daripada informasi yang terlihat.',
        t: { all: 'Informasi yang belum tersingkap dan wawasan yang tersimpan di dalam adalah kuncinya. Makin tenang kamu mengamati, makin banyak yang kamu lihat.', love: 'Mereka berkomunikasi lewat suasana daripada kata. Jangan memaksa — mundur sedikit dan bacalah hati mereka.', money: 'Daripada langkah besar, ini saat menabung dengan tenang dan menilai dengan bijak. Jangan memutuskan hanya atas saran orang.', work: 'Kemampuan membaca di balik data dan angka muncul. Jangan buru-buru menjawab — kumpulkan informasi dulu.', people: 'Berperan sebagai pendengar memperdalam kepercayaan. Simpan rahasia.' },
        warn: 'Terlalu banyak berpikir hingga tak bisa bergerak, atau ragu hingga menutup hati.',
        tip: 'Hari ini sisihkan 10 menit hening untuk dirimu dan catat intuisi yang muncul.'
      },
      rev: {
        kw: ['Kekhawatiran pinjaman', 'Keterikatan', 'Rahasia bocor', 'Kecemasan'],
        sym: 'Sang Pendeta Wanita terbalik: intuisi tertukar dengan kecemasan. Jangan biarkan hal tak terlihat menarikmu ke sana-kemari — ini isyarat untuk menapakkan kaki kembali di tanah.',
        now: 'Apakah kamu membesar-besarkan skenario terburuk di kepalamu? Tuliskan fakta dan imajinasi secara terpisah.',
        t: { all: 'Menyembunyikan sesuatu atau menduga-duga bisa menjadi benih kegelisahan. Membuka diri melegakan pikiran.', love: 'Jangan membaca terlalu jauh sikap mereka. Lepaskan kecemasan yang belum terkonfirmasi.', money: 'Perjelas pengeluaran rahasia atau pengeluaran yang kabur. Melihatnya dengan jelas membawa ketenangan.', work: 'Pemeriksaan informasi jadi lalai. Jangan ikut kabar burung — periksa sumber aslinya.', people: 'Saat rahasia mudah bocor. Pilih siapa yang boleh mendengar hal penting.' },
        warn: 'Kekhawatiran pinjaman dan dugaan tanpa dasar.',
        tip: 'Ceritakan satu hal yang mengganjal pada orang yang kamu percaya.'
      }
    },
    {
      id: 3, name: 'Sang Permaisuri', en: 'The Empress', elem: 'Tanah', astro: 'Venus', glyph: '♀',
      up: {
        kw: ['Kelimpahan', 'Pemeliharaan', 'Panen', 'Keindahan'],
        sym: 'Sang Permaisuri duduk nyaman di antara ladang gandum. Ia tahu cara menabur, menyiram, dan menunggu panen. Kartu kelimpahan di mana memberi dan menerima beredar secara alami.',
        now: 'Jangan terburu-buru — hargai pemeliharaan. Kebaikan dan kepekaanmu menarik orang dan uang.',
        t: { all: 'Hari yang tenang. Rapikan sekeliling agar nyaman dan keberuntunganmu terbuka lebih lebar.', love: 'Cinta yang hangat dan membalut menjadi pesonamu. Kata lembut, masakan rumah, dan waktu bersama menyuburkan ikatan.', money: 'Musim panen. Saat untuk menikmati sambil mencari cara menabung. Sekadar jangan berlebihan dalam kemewahan.', work: 'Bertumbuh, mengajar, dan karya kreatif memunculkan kekuatanmu. Rawat benih dengan pandangan jangka panjang.', people: 'Kepedulian menarik orang. Sekadar waspadai memberi terlalu banyak.' },
        warn: 'Berlebihan menikmati dan terlalu pasif.',
        tip: 'Hari ini pilih satu hal yang menyenangkan indra — bunga atau teh favorit — dan bawa ke harimu.'
      },
      rev: {
        kw: ['Merawat Berlebihan', 'Jalan di Tempat', 'Pengorbanan Diri', 'Kemandekan'],
        sym: 'Sang Permaisuri terbalik memberi terlalu banyak hingga mengosongkan diri, atau tak bisa menerima panen dengan baik. Mengisi dirimu lebih dulu adalah jalan pintas untuk mengisi orang di sekitarmu.',
        now: 'Apakah kamu bekerja terlalu keras untuk orang lain? Hari ini pesan waktu untuk dirimu lebih dulu.',
        t: { all: 'Kepedulian cenderung terbuang. Jangan membayangkan perasaan mereka berlebihan — pastikan dengan hati-hati.', love: 'Apakah kamu mencurahkan terlalu banyak cinta hingga lelah? Rawat dirimu dulu dan hubungan akan stabil.', money: 'Terlalu dermawan membuat dompet tipis. Tetapkan anggaran bulan ini.', work: 'Buntu kreatif. Jalan kaki atau berendam melonggarkan badan dan ide kembali.', people: 'Mengawasi terlalu banyak menjadi mengganggu. Kebaikan untuk mengawasi diam-diam juga penting.' },
        warn: 'Pengorbanan diri dan memikul terlalu banyak.',
        tip: 'Hari ini ajukan satu "permintaan" pada seseorang. Diandalkan juga salah satu bentuk cinta.'
      }
    },
    {
      id: 4, name: 'Sang Kaisar', en: 'The Emperor', elem: 'Api', astro: 'Aries', glyph: '♈',
      up: {
        kw: ['Ketertiban', 'Tanggung Jawab', 'Kepemimpinan', 'Kestabilan'],
        sym: 'Sang Kaisar duduk mantap di singgasana, memerintah negeri dengan kehendak kuat dan aturan. Kartu yang membangun kepercayaan dengan tidak terombang-ambing emosi serta menepati janji dan ketertiban.',
        now: 'Saat untuk membuat rencana, menetapkan aturan, dan bergerak. Kepemimpinanmu diuji dan hasil menyusul.',
        t: { all: 'Hari ketika bergerak selangkah demi selangkah menuntaskan hal. Tetapkan prioritas di pagi hari.', love: 'Hari ketika ketulusan terasa. Momen baik untuk membicarakan masa depan.', money: 'Hari ketika pengelolaan uang tajam. Meninjau biaya tetap dan kontrak menambah ketenangan.', work: 'Hari untuk dinilai di posisi bertanggung jawab. Laporan: kesimpulan dulu, singkat.', people: 'Diandalkan, namun agak sulit didekati. Jangan lupa tersenyum.' },
        warn: 'Kaku dan memaksakan.',
        tip: 'Tulis tepat tiga tugas di kertas, urutkan menurut kepentingan, dan selesaikan yang pertama.'
      },
      rev: {
        kw: ['Merasa Paling Benar', 'Kendali', 'Tidak Bertanggung Jawab', 'Tekanan'],
        sym: 'Sang Kaisar terbalik mengendalikan terlalu banyak, atau takut bergantung lalu lari dari tanggung jawab. Saatnya belajar di mana kekuatan seharusnya ditempatkan.',
        now: 'Apakah kamu juga mengatur bagaimana orang lain harus bekerja? Pilih satu hal yang bisa kamu lepas dan serahkan.',
        t: { all: 'Memaksa dengan kekuatan mengundang perlawanan. Mengalahlah di tempat yang semestinya.', love: 'Waspadai sikap dari atas ke bawah dan rasa memiliki. Hormati kebebasan mereka dan simpulnya akan longgar.', money: 'Jangan buru-buru mengambil keputusan besar. Pastikan syarat di kertas lebih dulu.', work: 'Hubungan dengan orang berwenang mungkin bersinggungan. Rapikan faktanya dan tetap tenang.', people: 'Jangan bersikeras paling benar. Dengarkan lawan bicara dulu.' },
        warn: 'Kendali dan ketidakbertanggungjawaban — makin kamu melepas kuasa, makin ia kembali.',
        tip: 'Hari ini putuskan satu hal untuk "diserahkan pada orang lain" dan awasi tanpa terlalu khawatir hasilnya.'
      }
    },
    {
      id: 5, name: 'Sang Paus', en: 'The Hierophant', elem: 'Tanah', astro: 'Taurus', glyph: '♉',
      up: {
        kw: ['Tradisi', 'Pembelajaran', 'Bimbingan', 'Kepercayaan'],
        sym: 'Sang Paus berdiri di depan kuil sambil mengajar. Ia menjaga dan mewariskan kebijaksanaan serta adat turun-temurun — juga kartu mentor dan studi.',
        now: 'Jangan gelisah sendirian — tanyalah orang berpengalaman. Mengikuti tata cara yang benar adalah jalan terpendek sekarang.',
        t: { all: 'Hari ketika nasihat orang tua atau ahli membantu. Kerendahan hati untuk belajar mengundang keberuntungan.', love: 'Saat hubungan cenderung serius dan jujur. Pastikan nilai-nilai bersama.', money: 'Jalan yang mantap beruntung. Jadikan asuransi, sistem, dan lembaga sebagai sekutumu.', work: 'Sertifikasi, pelatihan, prosedur tradisional membantu. Coba meniru cara senior.', people: 'Ikatan dengan orang tua meluas. Hargai kesopanan dan rasa syukur.' },
        warn: 'Terlalu kaku, atau terlalu patuh mengikuti orang lain.',
        tip: 'Tanyakan pada senior atau ahli yang kamu percaya tentang satu hal yang mengganggumu.'
      },
      rev: {
        kw: ['Belenggu', 'Formalitas', 'Pemberontakan', 'Jalan Sendiri'],
        sym: 'Sang Paus terbalik merasa sesak oleh aturan, atau ingin memecah kebiasaan dan menempuh jalan sendiri. Yang penting adalah bertanya lagi: untuk apa kamu mempertahankan ini?',
        now: 'Apakah kamu mengikutinya hanya karena "dari dulu begitu"? Periksa apakah aturan itu sungguh perlu bagimu.',
        t: { all: 'Saat mencoba caramu sendiri tanpa terikat formalitas. Tapi jangan lupakan kesopanan.', love: 'Apakah kamu terikat pandangan orang atau nilai lama? Jadikan kebahagiaan kalian berdua sebagai patokan.', money: 'Saat meninjau apakah yang terus kamu bayar benar-benar perlu. Membatalkan juga pilihan.', work: 'Jika kamu mempertanyakan cara lama, usulkan dulu perbaikan kecil.', people: 'Hargai ikatan hati lebih dari aturan.' },
        warn: 'Memberontak demi memberontak, dan kehilangan sopan santun.',
        tip: 'Hari ini hentikan satu hal yang "sudah jadi kebiasaan tapi tak bisa kamu jelaskan kenapa".'
      }
    },
    {
      id: 6, name: 'Sang Kekasih', en: 'The Lovers', elem: 'Angin', astro: 'Gemini', glyph: '♊',
      up: {
        kw: ['Cinta', 'Pilihan', 'Harmoni', 'Koneksi'],
        sym: 'Sang Kekasih memperlihatkan dua sosok dan seorang malaikat. Kartu ini mengungkapkan kegembiraan dua hati bertemu, sekaligus keputusan penting — "memilih yang mana". Kuncinya adalah jujur pada hatimu.',
        now: 'Pilih apa yang benar-benar menarik hatimu. Hubungan antarorang makin dalam makin jujur kamu menghadapinya.',
        t: { all: 'Hari ketika koneksi dengan orang menjadi kekuatan. Untuk pilihan penting, poros "apakah aku suka" menjagamu tak goyah.', love: 'Hari ketika ikatan mendalam. Waktu yang baik untuk mengungkapkan perasaan atau mengajak kencan. Katakan perasaanmu dengan lugas.', money: 'Waktu yang baik untuk membicarakan uang bersama atau rencana bersama. Keadilan beruntung.', work: 'Hari ketika kerja tim bersinar. Berpasangan dengan rekan yang cocok memunculkan kekuatan.', people: 'Makin kamu membuka hati, makin banyak orang saling memahami.' },
        warn: 'Keraguan yang lahir dari kebaikan. Putuskan apa yang perlu diputuskan.',
        tip: 'Hari ini kirim satu baris pada orang penting — "terima kasih" atau "aku ingin bertemu".'
      },
      rev: {
        kw: ['Bimbang', 'Tidak Seirama', 'Ketidakharmonisan', 'Godaan'],
        sym: 'Sang Kekasih terbalik. Kamu tak bisa memilih dan berdiri diam, atau hati dan perbuatanmu tak selaras hingga saling melewatkan. Isyarat untuk melihat lagi apa yang sungguh penting.',
        now: 'Apakah matamu tertarik pada terlalu banyak pesona? Putuskan satu dan hatimu akan ringan.',
        t: { all: 'Menunda pilihan membuat semuanya kusut. Jujurlah dengan perasaanmu sekarang.', love: 'Salah paham dan nyaris bertemu mudah terjadi. Daripada menduga, pastikan dengan kata.', money: 'Waspadai pengeluaran demi penampilan atau kewajiban sosial. "Semua orang juga beli" bukan alasan.', work: 'Saat hubungan perlu penyesuaian. Bicarakan perbedaan lebih awal.', people: 'Apakah kamu terlalu mempertimbangkan perasaan sampai tak bisa mengatakan pikiranmu? Langkah kecil pun cukup.' },
        warn: 'Keraguan hati, dan memilih karena terbawa arus.',
        tip: 'Jika ragu, tuliskan "setahun lagi aku ingin ada di mana" untuk tiap pilihan lalu bandingkan.'
      }
    },
    {
      id: 7, name: 'Kereta Perang', en: 'The Chariot', elem: 'Air', astro: 'Cancer', glyph: '♋',
      up: {
        kw: ['Maju', 'Kemenangan', 'Kehendak', 'Terobosan'],
        sym: 'Kereta yang ditarik dua sphinx. Bahkan kekuatan yang menarik ke arah berlawanan dikumpulkan ke satu arah oleh kehendak. Kartu untuk menetapkan satu tujuan dan bergerak tanpa goyah.',
        now: 'Tetapkan satu tujuan dan berjalan lurus ke sana. Kehendak yang tak tergoyahkan membuka jalan.',
        t: { all: 'Hari momentum. Menuntaskan apa yang sudah kamu putuskan membawa rasa pencapaian besar.', love: 'Saat kamu melangkah lebih dulu, hubungan pun maju. Majukan rencana kencan dengan berani.', money: 'Dengan tujuan jelas — target tabungan, dana perjalanan — uang berkumpul.', work: 'Kamu bersinar dalam kompetisi dan lomba. Juga hari yang kuat menghadapi tenggat.', people: 'Saat-saat kamu memimpin jalan. Tapi perhatikan ritme di sekelilingmu.' },
        warn: 'Terlalu cepat hingga kehilangan pandangan sekitar.',
        tip: 'Putuskan satu hal untuk "selesai hari ini" dan tuntaskan tanpa menoleh.'
      },
      rev: {
        kw: ['Jalan di Tempat', 'Tergesa-gesa', 'Berbalik Arah', 'Kelelahan'],
        sym: 'Kereta Perang terbalik. Kamu memakai tenaga tetapi roda berputar di tempat, atau tak yakin arahnya. Saatnya melonggarkan tali kendali dan meninjau rute.',
        now: 'Saat usaha tidak menggerakkan apa-apa, ubah arah tenagamu. Istirahat juga bagian dari maju.',
        t: { all: 'Terburu-buru membawamu lewat jalan memutar. Berhenti dan tinjau rencanamu.', love: 'Memaksa berbalik menjadi bumerang. Beri ruang untuk menunggu waktu mereka.', money: 'Saat belanja impulsif menimbulkan penyesalan. Tunda pembelian 24 jam.', work: 'Apakah kamu memikul terlalu banyak sekaligus? Lepaskan satu atau serahkan pada orang lain.', people: 'Memaksakan pendapatmu mengundang perlawanan. Melenturlah di tempat yang bisa.' },
        warn: 'Berputar di tempat dan bergerak terlalu cepat.',
        tip: 'Hari ini jadwalkan 10 menit tidak melakukan apa-apa dan biarkan rem merehatkan diri.'
      }
    },
    {
      id: 8, name: 'Kekuatan', en: 'Strength', elem: 'Api', astro: 'Leo', glyph: '♌',
      up: {
        kw: ['Keberanian', 'Kesabaran', 'Kelembutan', 'Mengatasi'],
        sym: 'Seorang wanita lembut membelai mulut singa. Ia menjinakkan kekuatan bukan dengan paksaan melainkan kasih dan kesabaran. Kartu ini mengajarkan kekuatan sejati ada dalam kelembutan.',
        now: 'Jangan terburu-buru, jangan menyerah. Kebaikan dan kegigihan melepas simpul tersulit.',
        t: { all: 'Tenang dan sabar beruntung. Bahkan di momen yang menggetarkan, satu napas dalam mengantarmu melewatinya.', love: 'Lebih daripada mendesak, cinta yang membalut lebih tersampaikan. Terima kelemahan mereka juga.', money: 'Daripada taruhan besar, menabung mantap menunjukkan kekuatannya. Kesabaran berubah menjadi panen.', work: 'Bahkan kerja keras terbuka saat kamu melangkah selangkah demi selangkah. Asal tak menyerah, aman.', people: 'Kelembutan membuat orang nyaman. Beri orang lain kebaikan berupa kesabaran menunggu.' },
        warn: 'Jangan terbawa emosi — tapi jangan juga menahan berlebihan.',
        tip: 'Jika hari ini ada yang membuatmu marah, daripada marah, ucapkan "apa yang sebenarnya kuinginkan mereka lakukan".'
      },
      rev: {
        kw: ['Hilang Kepercayaan Diri', 'Kecemasan', 'Emosional', 'Pemalu'],
        sym: 'Kekuatan terbalik. Tergoncang oleh singa, kamu kehilangan kepercayaan diri. Saatnya mengingat kembali kekuatan lembut yang tertidur dalam dirimu.',
        now: 'Apakah kamu berpikir "aku tak bisa"? Tumpuk keberhasilan kecil satu per satu, nanti aman.',
        t: { all: 'Kecemasan dan jengkel mudah tampak. Seimbangkan pikirmu dengan napas dalam dan tidur.', love: 'Saat harga diri menurun, kata-kata mereka terasa berat. Jadilah dirimu sendiri, pada ukuranmu yang wajar.', money: 'Apakah kamu membeli barang karena cemas? Pikirkan sekali lagi apakah benar-benar perlu.', work: 'Tekanan cenderung menguras kepercayaan dirimu. Tulis apa yang sudah berhasil kamu lakukan.', people: 'Hubungan tempat kamu boleh menunjukkan kelemahan menjadi penopangmu. Tak perlu berpura-pura kuat.' },
        warn: 'Menahan sampai melewati batas lalu meledak.',
        tip: 'Hari ini tulis tiga hal yang kamu puji dari dirimu di buku catatan.'
      }
    },
    {
      id: 9, name: 'Sang Pertapa', en: 'The Hermit', elem: 'Tanah', astro: 'Virgo', glyph: '♍',
      up: {
        kw: ['Introspeksi', 'Pencarian', 'Kebijaksanaan', 'Kesendirian'],
        sym: 'Sang Pertapa mengangkat lentera di puncak gunung. Meninggalkan keramaian, ia mencari kebenaran hanya dengan cahaya di dalam dirinya. Waktu sunyi berubah menjadi kebijaksanaan mendalam.',
        now: 'Hargai waktu sendiri. Berhenti untuk berpikir menerangi langkah berikutnya.',
        t: { all: 'Hari baik untuk meninjau diri dengan tenang. Jawabannya bukan di luar melainkan di dalam.', love: 'Mundur untuk berpikir juga penting. Setelah hati tertata, menghadapi mereka memajukan hubungan.', money: 'Saat meninjau pengeluaran dengan tenang. Lepaskan yang tak perlu dan kamu melihat apa yang sungguh kamu butuhkan.', work: 'Hari untuk fokus pada riset, analisis, persiapan. Kerja mendalam sendirian berjalan baik.', people: 'Tidak apa-apa mengambil lebih banyak waktu sendiri. Tak perlu memaksakan diri ke pertemuan.' },
        warn: 'Jangan memikul terlalu banyak sendirian — mintalah bantuan saat perlu.',
        tip: 'Hari ini letakkan ponsel selama 10 menit dan tuliskan apa yang benar-benar kamu inginkan.'
      },
      rev: {
        kw: ['Keterisolasian', 'Menarik Diri', 'Keras Kepala', 'Tersesat'],
        sym: 'Sang Pertapa terbalik. Waktu sunyi berubah menjadi keterisolasian, atau kamu tak lagi mendengar suara orang lain. Arahkan cahaya lentera ke seseorang untuk sementara.',
        now: 'Apakah kamu terlalu banyak khawatir sendirian? Bercerita pada orang yang dipercaya memecah kabut.',
        t: { all: 'Terlalu banyak berpikir hingga macet. Sekadar menghirup udara luar mengubah rasamu.', love: 'Apakah kamu hanya menunggu pesan, hanya menghindar? Kirim satu baris, walau singkat.', money: 'Menabung berlebihan menjadi stres. Belanjalah di tempat yang semestinya.', work: 'Jangan memegang semuanya — tanya dan pastikan. Saat tangan macet, minta bantuan.', people: 'Menutup hati hanya menambah kesepian. Ambil satu langkah kecil mendekati seseorang.' },
        warn: 'Keterisolasian dan diam akibat terlalu banyak berpikir.',
        tip: 'Hari ini kirim satu "apa kabar?" pada seseorang.'
      }
    },
    {
      id: 10, name: 'Roda Keberuntungan', en: 'Wheel of Fortune', elem: 'Api', astro: 'Yupiter', glyph: '☸',
      up: {
        kw: ['Titik balik', 'Kebetulan beruntung', 'Keberuntungan', 'Perubahan'],
        sym: 'Sebuah roda besar yang terus berputar. Takdir berputar-putar. Saat ini roda berpihak padamu dan angin buritan bertiup dengan mudah.',
        now: 'Ikuti alurnya. Kebetulan dan perjumpaan tak terduga membawa peluang berikutnya.',
        t: { all: 'Kabar baik atau peluang berhembus dari tempat tak terduga. Pasang antenamu.', love: 'Saat yang diberkahi reuni kebetulan dan koneksi tak terduga. Keluar dan berjalan-jalan.', money: 'Nuansa pemasukan tambahan atau keuntungan tak terduga. Tapi jangan berayun mengikuti tiap naik-turun — pakai dengan mantap.', work: 'Hari ketika titik balik mudah datang. Pertimbangkan tawaran baru secara positif.', people: 'Jaring koneksimu melebar. Hargai ikatan yang kamu jumpai.' },
        warn: 'Jangan lengah hanya karena alurnya baik.',
        tip: 'Hari ini rangkum satu hal yang ingin kamu tarik dalam satu kalimat dan catat.'
      },
      rev: {
        kw: ['Kemandekan', 'Salah Waktu', 'Gejolak', 'Tinjauan'],
        sym: 'Roda Keberuntungan terbalik. Roda berputar mundur dan segalanya tak mudah berpihak. Jangan murung — kebijaksanaanmu dalam menunggu alur berbalik sedang diuji.',
        now: 'Segalanya tak lancar hanya berarti waktunya belum tepat. Jangan buru-buru — ini saat bersiap.',
        t: { all: 'Hari ketika rencana mudah meleset. Simpan ruang mental untuk menangani perubahan.', love: 'Nyaris bertemu mudah terjadi. Pertimbangkan keadaan mereka dan tunggu.', money: 'Pengeluaran tak terduga cenderung menumpuk. Tinjau persiapanmu.', work: 'Cerita berubah berulang kali. Pastikan perubahan secara tertulis.', people: 'Salah paham tak terduga mudah muncul — jangan biarkan hal penting hanya diucapkan.' },
        warn: 'Terburu-buru melawan alur.',
        tip: 'Hari ini jangan memikirkan "apa yang kuingin terjadi" — fokus pada satu hal saja: "apa yang bisa kulakukan sekarang".'
      }
    },
    {
      id: 11, name: 'Keadilan', en: 'Justice', elem: 'Angin', astro: 'Libra', glyph: '♎',
      up: {
        kw: ['Keadilan', 'Tanggung Jawab', 'Keseimbangan', 'Keputusan'],
        sym: 'Dewi Keadilan memegang pedang di satu tangan dan timbangan di tangan lain. Ia menilai berdasarkan fakta dan akal, bukan emosi. Temanya adalah keseimbangan antara yang diberi dan yang diterima.',
        now: 'Nilailah dengan adil. Buat janji dan kontrak jelas; hargai kebenaran lebih dari keuntungan.',
        t: { all: 'Hari ketika segala sesuatu pada tempatnya karena berpegang pada akal. Selalu pastikan dokumen dan kontrak lebih dulu.', love: 'Hari ketika keseimbangan memberi dan menerima penting. Tinjau apakah selama ini sepihak.', money: 'Sempurna untuk menyeimbangkan pembukuan. Rapikan kuitansi atau rencanakan pelunasan.', work: 'Penilaian berjalan adil. Sajikan hasilmu dengan patut.', people: 'Sikap netral membangun kepercayaan. Jangan berpihak, tetap adil.' },
        warn: 'Jangan terlalu keras — ingat mereka punya keadaan masing-masing.',
        tip: 'Hari ini balas satu kebaikan yang pernah kamu terima di masa lalu.'
      },
      rev: {
        kw: ['Tidak Adil', 'Berat Sebelah', 'Kabur', 'Melempar Kesalahan'],
        sym: 'Keadilan terbalik. Timbangan condong — pandanganmu berat sebelah, atau kamu menghindari keputusan. Isyarat untuk kembali ke fakta.',
        now: 'Apakah kamu longgar pada diri sendiri? Berdirilah di posisi mereka dan kamu melihat yang tadinya tak terlihat.',
        t: { all: 'Jangan memutuskan karena emosi — verifikasi fakta lebih dulu.', love: 'Periksa apakah itu dugaan sepihak, atau hubungan yang tidak adil.', money: 'Periksa syarat kontrak dan pembayaran sekali lagi. Janji yang kabur melahirkan masalah.', work: 'Saat tidak puas dengan penilaian, kumpulkan bukti dan katakan dengan tenang.', people: 'Jangan ikut pilih kasih atau gosip. Tetap adil.' },
        warn: 'Lari dari tanggung jawab, atau mendorongnya ke orang lain.',
        tip: 'Hari ini akui dengan jujur satu hal yang kamu salahi. Sekadar itu sudah mengubah arah angin.'
      }
    },
    {
      id: 12, name: 'Orang yang Digantung', en: 'The Hanged Man', elem: 'Air', astro: 'Neptunus', glyph: '⧗',
      up: {
        kw: ['Ubah Sudut Pandang', 'Menunggu', 'Pengorbanan', 'Kesadaran'],
        sym: 'Seorang pria tergantung terbalik namun wajahnya tenang. Membalik dunia yang terlihat mengungkap kebenaran lain. Menunggu juga tindakan yang baik.',
        now: 'Jangan bergerak sekarang — ubah sudut pandangmu. Setelah kesabaran, pandangan baru menanti.',
        t: { all: 'Coba hal kebalikan dari kebiasaanmu dan kamu akan menemukan hal tak terduga.', love: 'Berpikir dari sisi mereka menunjukkan kenapa kalian saling melewatkan. Jangan buru-buru — tunggu.', money: 'Saat menahan lebih daripada berinvestasi. Tidak berbelanja dan mengamati juga pilihan cerdas.', work: 'Saat macet, balik pola pikirmu. Istirahat juga strategi penting.', people: 'Bayangkan perasaan mereka. Petunjuk ada pada perbedaan pendapat.' },
        warn: 'Pastikan kesabaran tidak berubah menjadi penundaan biasa.',
        tip: 'Hari ini di perjalanan pulang, ambil rute yang sedikit berbeda.'
      },
      rev: {
        kw: ['Diam di Tempat', 'Pengorbanan Sia-sia', 'Keterikatan', 'Tergesa-gesa'],
        sym: 'Orang yang Digantung terbalik. Menunggu kehilangan makna dan hanya tersisa kegelisahan serta rasa berkorban. Isyarat bahwa melepaskan membuatmu bisa bergerak lagi.',
        now: 'Apakah kamu melanjutkan kesabaran yang tak berbalas? Lepaskan satu obsesi dan jalannya terbuka.',
        t: { all: 'Daripada bergulat di tempat yang sama, pergi sejenak lebih beruntung.', love: 'Periksa apakah kamu hanya menunggu mereka berubah, sementara kamu hanya bertahan.', money: 'Jangan membuang uang untuk mengembalikan yang sudah kamu tahan. Tetap tenang.', work: 'Jika tanganmu berhenti, ubah urutan atau cara kerjamu.', people: 'Mempertimbangkan semua orang itu melelahkan. Coba katakan perasaanmu yang sebenarnya.' },
        warn: 'Kesabaran tanpa imbalan, dan alasan untuk tidak bergerak.',
        tip: 'Hari ini putuskan satu hal untuk dilepas, dan lepaskanlah.'
      }
    },
    {
      id: 13, name: 'Kematian', en: 'Death', elem: 'Air', astro: 'Scorpio', glyph: '♏',
      up: {
        kw: ['Akhir', 'Kelahiran Kembali', 'Transformasi', 'Penutupan'],
        sym: 'Kematian berzirah hitam menunggang kuda. Tampak menakutkan, tetapi ini musim dingin yang mengakhiri yang lama dan membiarkan kehidupan baru bersemi. Akhir adalah tanda sebuah permulaan.',
        now: 'Akhiri apa yang harus berakhir. Setelah melepas, musim baru dimulai.',
        t: { all: 'Hari baik untuk penutupan. Merapikan barang, berhenti berlangganan, mengatur ulang kebiasaan menyetel keberuntunganmu.', love: 'Saat menyembuhkan luka hubungan lama. Melepas perasaan yang tertinggal memberi ruang bagi ikatan baru.', money: 'Waktu baik untuk membatalkan biaya tetap yang tak perlu atau kontrak yang sudah lama kamu pertahankan.', work: 'Saatnya meninggalkan cara lama dan beralih ke yang baru.', people: 'Biarkan ikatan yang memudar berjalan wajar. Hubungan yang kamu butuhkan sekarang akan bertahan.' },
        warn: 'Takut perubahan dan bertahan menahan menyebabkan kemandekan.',
        tip: 'Hari ini pilih satu barang yang tak terpakai atau tak terawat, lalu buang atau batalkan langganannya.'
      },
      rev: {
        kw: ['Menolak Perubahan', 'Keterikatan yang Tertinggal', 'Kemandekan', 'Malam Sebelum Awal Baru'],
        sym: 'Kematian terbalik. Saatnya berubah, kamu masih mencengkeram. Makin dilawan makin sulit. Mulailah berubah, walau sedikit.',
        now: 'Apakah kamu belum bisa melepas "yang sudah berakhir"? Ambil satu langkah maju.',
        t: { all: 'Berpegang pada cara lama menempuh jalan panjang. Coba opsi baru.', love: 'Apakah kamu menyeret bayangan cinta lama? Hormati perasaanmu sekarang.', money: 'Saat meninjau pengeluaran yang tak ingin kamu ubah. Mulai dari perubahan kecil.', work: 'Mencoba menghentikan perubahan itu melelahkan. Coba dulu satu cara baru.', people: 'Apakah kamu memaksa diri karena tak ingin hubungan berubah?' },
        warn: 'Menolak perubahan dan terikat pada masa lalu.',
        tip: 'Hari ini untuk sekali jangan menoleh lagi ke foto atau pesan lama, dan fokus pada dirimu sekarang.'
      }
    },
    {
      id: 14, name: 'Kesederhanaan', en: 'Temperance', elem: 'Api', astro: 'Sagittarius', glyph: '♐',
      up: {
        kw: ['Harmoni', 'Kesederhanaan', 'Penyembuhan', 'Keseimbangan'],
        sym: 'Seorang malaikat menuangkan air antara dua cangkir. Dari cangkir satu ke yang lain, pelan dan tanpa henti. Kartu ini mengungkapkan keajaiban memadukan secara terukur hingga keseluruhan menjadi selaras.',
        now: 'Jangan sampai ekstrem — tuju kesederhanaan. Keseimbangan menyetel badan dan batin.',
        t: { all: 'Hari yang tenang dan damai. Menikmati hal baik sedikit demi sedikit menambah kebahagiaan.', love: 'Hari ketika cinta lembut bertumbuh. Menyesuaikan ritme satu sama lain menciptakan jarak yang nyaman.', money: 'Keseimbangan pemasukan dan pengeluaran beruntung. Bukan hanya menabung — berinvestasi pada diri dengan terukur juga.', work: 'Mengambil peran penengah memunculkan kekuatanmu. Satukan beberapa pendapat dengan baik.', people: 'Peran menghubungkan orang bersinar. Satu kata tulus.' },
        warn: 'Jangan memaksa diri terlalu menyesuaikan — hargai ritmemu sendiri juga.',
        tip: 'Hari ini hirup pelan-pelan minuman hangat dan tenangkan napasmu.'
      },
      rev: {
        kw: ['Berat Sebelah', 'Tergesa-gesa', 'Berlebihan', 'Tidak Seimbang'],
        sym: 'Kesederhanaan terbalik. Ketimpangan menyusup dan batin serta badan tak seimbang. Isyarat untuk kembali ke tempat yang terukur.',
        now: 'Terlalu banyak kerja, terlalu banyak main, terlalu banyak khawatir… ada yang tak seimbang? Kembalikan.',
        t: { all: 'Hari ketika emosi berayun lebar. Tenangkan napas sebelum bicara.', love: 'Apakah rasamu terlalu panas atau terlalu dingin? Jadilah dirimu pada ukuran wajar.', money: 'Saat kamu cenderung ke belanja atau menabung. Tetapkan anggaran dan bagi.', work: 'Bekerja berlebihan cenderung menumpuk lelah. Istirahat dengan sengaja.', people: 'Apakah kamu lelah karena terlalu menyesuaikan dengan orang lain? Perasaanmu sendiri juga penting.' },
        warn: 'Ketidakseimbangan dan berlebihan.',
        tip: 'Hari ini potong satu "kelebihan" dan istirahat lebih awal sebesar itu.'
      }
    },
    {
      id: 15, name: 'Iblis', en: 'The Devil', elem: 'Tanah', astro: 'Capricorn', glyph: '♑',
      up: {
        kw: ['Keterikatan', 'Godaan', 'Perbudakan', 'Kebijaksanaan'],
        sym: 'Dua sosok dirantai longgar bersama Iblis. Konon rantainya longgar — diikat oleh tangan mereka sendiri agar tak terlepas. Temanya menyadari keinginan dan ketergantungan, lalu belajar memakainya dengan baik.',
        now: 'Saat menyadari apa yang ingin kamu hentikan tapi tak bisa, dan keterikatan yang ingin kamu lepas. Walau begitu, kamu selalu bebas.',
        t: { all: 'Hari ketika kamu mudah menyerah pada godaan atau ketergantungan. Waspadai alkohol, manisan, dan waktu ponsel berlebihan.', love: 'Keterikatan kuat atau rasa memiliki cenderung muncul. Jangan menukar cinta dengan kendali.', money: 'Waspadai belanja impulsif, utang, dan tawaran bernuansa judi.', work: 'Jalan lurus lebih daripada jalan mudah atau jalan pintas. Hati-hati dalam berurusan dengan atasan dan klien.', people: 'Jangan bergantung berlebihan, jangan biarkan mereka bergantung berlebihan. Jaga jarak yang sehat.' },
        warn: 'Diombang-ambingkan keinginan hingga kehilangan diri yang sejati.',
        tip: 'Hari ini tulis satu "ingin berhenti tapi tak bisa", dan siapkan satu hal seru sebagai penggantinya.'
      },
      rev: {
        kw: ['Pelepasan', 'Mengatasi', 'Kebangkitan', 'Melepaskan'],
        sym: 'Iblis terbalik. Kesempatan lolos dari rantai dan bebas dari keterikatan serta ketergantungan. Yang selama ini tak bisa dilepas akhirnya dapat dibebaskan.',
        now: 'Saat terlepas dari yang mengikatmu. Kamu lebih bebas daripada yang kamu kira.',
        t: { all: 'Hari melepas keterikatan dan merasa ringan. Kamu bisa melangkah ke diri yang baru.', love: 'Lepas dari keterikatan berat, hubungan berubah sehat. Koneksi baru juga mungkin.', money: 'Kesempatan baik memotong pengeluaran mubazir dan belanja ketergantungan. Menabung jadi menyenangkan.', work: 'Penolakan terhadap hal yang kamu lemah memudar dan kamu bisa menghadapinya positif.', people: 'Bebas dari belitan berbelit, kamu bisa memilih hanya hubungan yang nyaman.' },
        warn: 'Pada saat pelepasan, tetap waspada dan lindungi dirimu.',
        tip: 'Hari ini ucapkan satu hal yang kamu rasa siap dilepas, dan ceritakan pada seseorang.'
      }
    },
    {
      id: 16, name: 'Menara', en: 'The Tower', elem: 'Api', astro: 'Mars', glyph: '⚡',
      up: {
        kw: ['Runtuhnya', 'Perubahan Mendadak', 'Kebangkitan', 'Kelahiran Kembali'],
        sym: 'Sebuah menara tersambar kilat, mahkotanya terlempar. Runtuh mendadak menakutkan, tapi itu juga peristiwa yang memecah bagian tak stabil dari fondasi dan meninggalkan yang sungguh nyata.',
        now: 'Peristiwa tak terduga mungkin menggoyang rencanamu. Yang runtuh memang tidak stabil sejak awal. Ini kesempatan membangun ulang.',
        t: { all: 'Hari ketika hal tak terduga mudah terjadi. Jangan panik — periksa fakta dulu dan tetap tenang.', love: 'Perasaan atau masalah tersembunyi mungkin tersingkap. Bangun ulang hubungan lewat dialog.', money: 'Pengeluaran mendadak atau tinjauan cenderung datang. Periksa persiapanmu.', work: 'Saat perubahan arah atau masalah mudah terjadi. Respons yang tenang menciptakan kepercayaan.', people: 'Saat salah paham muncul ke permukaan. Bicara jujur memperdalam ikatan.' },
        warn: 'Jangan panik, dan jangan memutuskan apa pun karena emosi sesaat.',
        tip: 'Hari ini cadangkan dokumen dan data penting.'
      },
      rev: {
        kw: ['Terhindar', 'Persiapan', 'Runtuh Kecil', 'Tinjauan'],
        sym: 'Menara terbalik. Keruntuhan terhindar, atau hanya goncangan kecil. Lepaskan hal lama yang kamu cengkeram dan kamu mencegah kerusakan besar.',
        now: 'Sebelum keruntuhan besar, tambal sedikit demi sedikit. Meninjau sekarang memudahkan nanti.',
        t: { all: 'Jangan lewatkan ketidaknyamanan kecil; bertindak lebih awal beruntung.', love: 'Tambal lebih awal robekan kecil dalam hubungan. Luangkan waktu bicara.', money: 'Tinjau lebih awal pengeluaran atau kontrak yang terasa berisiko.', work: 'Tanya dan laporkan lebih awal, sebelum masalah membesar.', people: 'Memperjelas salah paham kecil lebih awal membawa ketenangan.' },
        warn: 'Menunda tinjauan.',
        tip: 'Hari ini tuntaskan lebih awal satu hal yang mengganjal pikiranmu.'
      }
    },
    {
      id: 17, name: 'Bintang', en: 'The Star', elem: 'Angin', astro: 'Aquarius', glyph: '✦',
      up: {
        kw: ['Harapan', 'Penyembuhan', 'Inspirasi', 'Keinginan'],
        sym: 'Di bawah bintang besar yang bersinar di langit malam, seorang wanita telanjang menuangkan air ke bumi. Kartu ini mengungkapkan harapan sunyi dan penyembuhan setelah badai. Keinginanmu telah sampai ke semesta.',
        now: 'Terus berharap. Setelah badai langit selalu cerah. Mimpi dan keinginanmu sudah mulai bergerak.',
        t: { all: 'Hari ketika tanda terang muncul. Tulis mimpi dan tujuanmu di kertas.', love: 'Isyarat mendekati cinta idealmu. Bukalah diri dan tunjukkan dirimu yang sejati pada mereka.', money: 'Saat keinginan mudah terkabul. Rencanakan dengan hati yang positif.', work: 'Hari ketika inspirasi mudah turun. Catat kilatan wawasan.', people: 'Kebaikanmu menyembuhkan orang. Pesona alami mu bersinar.' },
        warn: 'Jangan puas hanya berkeinginan — ambil tindakan selangkah demi selangkah.',
        tip: 'Hari ini pandang langit malam atau putar lagu favorit dan ucapkan satu keinginan dengan lantang.'
      },
      rev: {
        kw: ['Kekecewaan', 'Menyerah', 'Kecemasan', 'Merebut Harapan'],
        sym: 'Bintang terbalik. Cahaya harapan mendung dan kamu hampir menyerah pada mimpi. Tapi bintangnya belum padam. Ingat kembali keinginanmu sekali lagi.',
        now: 'Apakah kamu berpikir "mustahil"? Nyalakan lagi pelita harapan kecil.',
        t: { all: 'Kekhawatiran tentang masa depan mudah muncul. Menulis perasaanmu melegakan.', love: 'Saat jarak antara ideal dan kenyataan mengganggu. Lihat sisi baik mereka.', money: 'Khawatir soal uang masa depan mudah muncul. Pertama ubah keadaanmu sekarang menjadi angka.', work: 'Saat motivasi rendah, tetapkan satu tujuan kecil dan rasakan pencapaiannya.', people: 'Harapan berlebihan membuat kekecewaan lebih besar. Terima apa adanya.' },
        warn: 'Kehilangan harapan dan menyalahkan diri.',
        tip: 'Hari ini ingat satu hal yang kamu cintai, atau satu tempat yang kamu cintai, dan ceritakan pada seseorang.'
      }
    },
    {
      id: 18, name: 'Bulan', en: 'The Moon', elem: 'Air', astro: 'Pisces', glyph: '☾',
      up: {
        kw: ['Kecemasan', 'Ilusi', 'Bawah Sadar', 'Intuisi'],
        sym: 'Jalan tempat dua anjing melolong di bawah cahaya bulan. Malam ketika hal tak terlihat bergetar dan kecemasan atau ilusi mudah muncul. Tapi cahaya bulan sedang menerangi bawah sadarmu.',
        now: 'Saat kecemasan tak terlihat menggoncangmu. Pisahkan imajinasi dari kenyataan dan sandarkan pada kata orang yang kamu percaya.',
        t: { all: 'Hari ketika informasi kabur dan kabar burung mudah menyesatkanmu. Waspadai dugaan dan periksa fakta.', love: 'Saat tak melihat perasaan mereka membuatmu cemas. Jangan menyimpulkan dengan menduga — tanya langsung.', money: 'Waspadai pengeluaran tersembunyi dan tawaran uang yang mencurigakan. Berhati-hatilah.', work: 'Saat informasi kusut. Jangan lewati konfirmasi; simpan hal penting secara tertulis.', people: 'Walau kamu merasa ada jarak, itu mungkin tak nyata. Tanya dengan lugas.' },
        warn: 'Jangan ditelan kecemasan, dan jangan ambil keputusan besar tengah malam.',
        tip: 'Sebelum tidur malam ini, ingat tiga hal baik hari ini, lalu tidurlah.'
      },
      rev: {
        kw: ['Kabut Menghilang', 'Kebenaran', 'Pelepasan', 'Ketenangan'],
        sym: 'Bulan terbalik. Kabut kecemasan menyingkir dan kebenaran mulai terlihat. Yang tadinya menyesatkanmu menjadi jelas, dan hatimu tenang.',
        now: 'Saat yang suram menjadi jelas. Sekarang aman.',
        t: { all: 'Hari ketika hal yang belum jelas mencerah. Maju dengan percaya diri.', love: 'Hubungan yang kabur mungkin menjadi jelas. Bicara jujur menuju arah yang menenangkan.', money: 'Gambaran lengkap pengeluaran atau kontrak tak diketahui mulai terlihat. Waktu baik untuk merapikan.', work: 'Jawaban atas keragu-raguanmu muncul dan berpihak padamu. Percaya diri.', people: 'Isyarat salah paham hilang dan hati semakin dekat. Bagikan perasaan jujurmu.' },
        warn: 'Jangan biarkan relaksasi membuatmu melewatkan konfirmasi.',
        tip: 'Hari ini ingat satu "aku khawatir tapi ternyata aman" dan nikmati kelegaannya.'
      }
    },
    {
      id: 19, name: 'Matahari', en: 'The Sun', elem: 'Api', astro: 'Matahari', glyph: '☀',
      up: {
        kw: ['Keberhasilan', 'Sukacita', 'Vitalitas', 'Kebenaran'],
        sym: 'Di bawah matahari besar, seorang anak menunggang kuda putih dengan riang. Segala sesuatu muncul ke cahaya — kartu penuh sukacita dan vitalitas yang bersinar.',
        now: 'Hati yang cerah dan positif memanggil keberuntungan. Percaya diri dan biarkan sinarmu bersinar.',
        t: { all: 'Angin tailwind terbaik. Jalani hari dengan ceria dan keberuntungan tak terduga bertiup masuk.', love: 'Hari yang diberkahi kencan seru atau perjumpaan baru. Senyum cerah menggandakan pesonamu.', money: 'Kabar uang bahagia tampaknya mungkin — pemasukan atau hadiah.', work: 'Hari ketika usahamu diakui dan kamu bisa mempersembahkan hasilmu dengan bangga.', people: 'Keceriaanmu menerangi sekitar. Hari ketika popularitas berkumpul.' },
        warn: 'Jangan hanyut sampai lupa memperhatikan orang di sekitarmu.',
        tip: 'Hari ini berjemur sebentar atau berjalan singkat di luar untuk mengisi ulang tenaga.'
      },
      rev: {
        kw: ['Mendung', 'Menyangkal Diri', 'Kelelahan', 'Merebut Kembali Sukacita'],
        sym: 'Matahari terbalik. Awan sesekali menutupi sinarmu. Tapi mataharinya sungguh masih ada. Isyarat untuk merebut kembali cahayamu.',
        now: 'Apakah kamu berpikir "orang sepertiku"? Ingat lagi cahaya di dalam dirimu.',
        t: { all: 'Saat motivasi rendah dan suasana hati turun. Jangan dipaksakan — mulai dari yang kamu sukai.', love: 'Saat kamu tak merasa percaya diri pada pesonamu. Ritmemu sendiri pun tak apa.', money: 'Pandangan terlalu optimis terlarang. Periksa angkanya dengan benar.', work: 'Walau pengakuan atau pujian tak sebesar harapan, jangan terburu-buru. Kemampuanmu bertumbuh.', people: 'Jangan terlalu khawatir pandangan orang; pilih tempat di mana kamu bisa jadi dirimu.' },
        warn: 'Jangan terlalu percaya diri maupun menyangkal diri. Temukan keseimbangan.',
        tip: 'Hari ini pandang langit atau pakai sesuatu yang cerah untuk mengangkat suasana hatimu.'
      }
    },
    {
      id: 20, name: 'Penghakiman', en: 'Judgement', elem: 'Api', astro: 'Pluto', glyph: '⚜',
      up: {
        kw: ['Kebangkitan', 'Kelahiran Kembali', 'Ketetapan Hati', 'Panggilan'],
        sym: 'Orang-orang bangkit menyahut terompet malaikat. Pengalaman lalu terpadu dengan makna, dan kamu terbangun pada misi baru. Titik balik besar dalam hidupmu.',
        now: 'Tinjau masa lalu dan ambil pelajarannya. Kesempatan terbangun pada misi dan apa yang sungguh ingin kamu lakukan.',
        t: { all: 'Hari baik untuk keputusan penting. Rapikan masa lalu dan ambil langkah baru.', love: 'Saat meninjau hubungan lagi. Gunakan pengalaman lalu untuk ikatan yang lebih baik.', money: 'Waktu baik untuk memulai cara baru mengelola uang rumah tangga, belajar dari kesalahan lalu.', work: 'Saat titik balik. Kesempatan memikul misi atau peran baru.', people: 'Ikatan lama mungkin tersambung lagi. Menghubungi kawan lama memberi hasil baik.' },
        warn: 'Jangan terkurung masa lalu — pandang ke depan.',
        tip: 'Hari ini ucapkan satu hal yang ingin kamu ubah dalam hidupmu.'
      },
      rev: {
        kw: ['Mengkritik Diri', 'Menunda-nunda', 'Berpegang pada Masa Lalu', 'Bersiap Mencoba Lagi'],
        sym: 'Penghakiman terbalik. Kamu terlalu menyalahkan diri, atau tak bisa melepas kegagalan lalu. Saatnya berhenti menghakimi yang sudah berakhir dan memaafkan diri.',
        now: 'Bersikap lembutlah pada kritik diri. Masa lalu sudah selesai. Hari ini kamu bisa mulai lagi.',
        t: { all: 'Saat penyesalan lama menyeberangi pikiran. Arahkan perhatian ke apa yang bisa kamu lakukan sekarang.', love: 'Apakah kamu menyeret cinta atau perpisahan lama? Beri ruang untuk perjumpaan baru.', money: 'Agar tak mengulang kesalahan lalu, pakai pelajarannya dan tetap tenang.', work: 'Jangan menyerah dengan kata "sudah terlambat" — mulai dari yang bisa kamu lakukan.', people: 'Lepaskan dendam lama dan hubungan mulai bergerak.' },
        warn: 'Terlalu menyalahkan diri, dan berpegang pada masa lalu.',
        tip: 'Untuk memaafkan diri, hari ini ucapkan lantang: "Saat itu, itu yang terbaik yang bisa kulakukan."'
      }
    },
    {
      id: 21, name: 'Dunia', en: 'The World', elem: 'Tanah', astro: 'Saturnus', glyph: '♁',
      up: {
        kw: ['Penyelesaian', 'Pencapaian', 'Integrasi', 'Kebebasan'],
        sym: 'Seorang sosok menari dalam karangan laurel. Semua elemen terpadu menjadi satu dan satu siklus besar selesai. Kartu tempat usahamu berbuah dan duniamu melebar.',
        now: 'Saat pekerjaan panjang selesai. Dengan percaya diri, lanjut ke tahap berikutnya.',
        t: { all: 'Hari ketika hal selesai dan berhasil dengan mudah. Tujuan proyek penting mulai terlihat.', love: 'Saat hubungan mendalam dan beralih ke tahap berikutnya. Hari baik untuk langkah besar — lamaran, tinggal bersama.', money: 'Imbalan karena mencapai tujuan mungkin datang. Berinvestasi pada perjalanan atau belajar juga beruntung.', work: 'Hari ketika satu bagian pekerjaan terbentuk dan menutup satu bab. Pikirkan langkah berikutnya.', people: 'Kamu bisa bertemu orang berpandangan luas, dan duniamu melebar.' },
        warn: 'Jangan berhenti belajar karena puas dengan penyelesaian.',
        tip: 'Hari ini tinjau apa yang sudah kamu capai dan beri dirimu hadiah.'
      },
      rev: {
        kw: ['Belum Selesai', 'Kemandekan', 'Lebarkan Pandangan', 'Satu Dorongan Lagi'],
        sym: 'Dunia terbalik. Hampir selesai, namun selangkah lagi. Lebarkan pandangan dan ubah sudutmu, jalan menuju penyelesaian akan tampak.',
        now: 'Tujuannya sudah terlihat. Jangan buru-buru — selesaikan bagian tersisa dengan cermat.',
        t: { all: 'Penyelesaian dekat tapi bagian akhir jadi lalai. Lakukan pemeriksaan terakhir dengan benar.', love: 'Saat nyaris bertemu muncul dalam hubungan. Pandang mereka dengan hati luas.', money: 'Jaga pengeluaran besar tetap wajar. Tinjau rencananya.', work: 'Periksa saksama agar pekerjaan penutupan tidak bercelah.', people: 'Melebarkan pandangan membuatmu lebih baik memilih dan menjaga orang.' },
        warn: 'Tergesa-gesa dan penyelesaian yang lalai.',
        tip: 'Hari ini selesaikan satu hal yang berhenti "selangkah lagi".'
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
  function dirLabel(rev) { return rev ? 'Terbalik' : 'Tegak'; }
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
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('Angka berurutan (' + nums.join(' · ') + ') — cerita bergerak cepat dan kesimpulan sudah dekat.');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? 'Ketiganya genap — alur menuju kestabilan dan ketertiban.' : 'Ketiganya ganjil — energi perubahan dan gerak kuat.');
    if (nums.indexOf(0) >= 0) out.push('Ada Sang Bodoh (0) — benih permulaan baru menyertai.');
    if (nums.indexOf(10) >= 0) out.push('Ada Roda Keberuntungan (10) — arus titik balik sedang bekerja.');
    if (nums.indexOf(21) >= 0) out.push('Ada Dunia (21) — penyelesaian dan pemenuhan satu siklus menyertainya.');
    if (!out.length) out.push('Angka ' + nums.join(' · ') + ' — tiap kartu bernomor memegang keseimbangannya di tempatnya sendiri.');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = 'Alur yang dimulai dengan [' + c1.card.name + ' ' + dirLabel(c1.rev) + '] di posisi Masa Lalu, kini di [' + c2.card.name + ' ' + dirLabel(c2.rev) + '] — energi inti dari "' + s2.kw[0] + '" — menuju Masa Depan ke [' + c3.card.name + ' ' + dirLabel(c3.rev) + '] — energi inti dari "' + s3.kw[0] + '] — kata "' + s1.kw[0] + '" adalah kunci dari masa lalu; pusatnya sekarang "' + s2.kw[0] + '", dan nasihat di depan "' + s3.kw[0] + '".';
    var dirTxt;
    if (revCount === 0) dirTxt = 'Ketiganya tegak — saat energi mengalir keluar dengan baik. Keputusan dan tindakan berjalan relatif lancar.';
    else if (revCount === 3) dirTxt = 'Ketiganya terbalik — saat alur berputar ke dalam. Perlambat dan curahkan energi untuk merapikan dan membangun kembali.';
    else if (revCount === 1) dirTxt = 'Tegak ' + upCount + ' · 1 terbalik — alur utama lancar. Sekadar berhenti sebentar untuk memeriksa posisi (atau tema) kartu terbalik.';
    else dirTxt = '1 tegak · 2 terbalik — alur sedang mengerem. Daripada menerobos, rapikan arah dan perasaanmu dulu.';
    var elemTxt;
    if (es.allSame) elemTxt = 'Ketiganya berbagi elemen ' + es.top + ' (' + ELEM[es.top].txt + '). Satu kekuatan terpusat ke satu arah — ' + es.top + 'Manfaatkan kekuatannya, dan jika terlalu jauh, seimbangkan dengan elemen lain.';
    else if (es.order.length === 2) elemTxt = es.top + ' elemen memimpin dengan ' + es.cnt[es.top] + ' kartu, sementara ' + es.second + ' menambah satu kartu untuk keseimbangan. ' + es.top + ' (' + ELEM[es.top].txt + ') adalah alur pusat, dan ' + es.second + ' (' + ELEM[es.second].txt + ') mengisi yang kurang.';
    else elemTxt = 'Ketiganya tersebar di ' + es.order.join(' · ') + ' elemen. Dengan beberapa elemen bergerak sekaligus, yang penting jangan serakah dan tetapkan satu prioritas.';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + ' kartu · ' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '[' + c3.card.name + ' ' + dirLabel(c3.rev) + '] ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '[' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '] ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '"' + s1.kw[0] + '" → "' + s2.kw[0] + '" → "' + s3.kw[0] + '" dalam urutan itu. ' + tp.label + ' tema cenderung ke ' + (revCount <= 1 ? 'maju dan panen' : 'tinjau dan berbalik arah') + '.';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return 'Dipilih <b>3 / 3</b> — membuka kartu-kartunya…';
    var q = topicById(state.topic).q;
    return 'Pertanyaan: <b>' + esc(q) + '</b><br>Dipilih <b>' + n + ' / 3</b> · ' + (n + 1) + ' posisi kartu: <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + ' kartu" ' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + ' kartu · ' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
      '<div class="tc-flip" data-tr-flip="' + idx + '"><div class="tc-inner"><div class="tc-face tc-back"><span class="moon">☾</span></div>' +
      '<div class="tc-face tc-front' + (rev ? ' rev' : '') + '"><div class="tc-art"><span class="tc-num">' + ROMAN[c.id] + '</span><span class="tc-glyph">' + c.glyph + '</span><span class="tc-cname">' + esc(c.name) + '</span></div></div></div></div>' +
      '<div class="tr-cardtitle">' + esc(c.name) + ' <span>' + dirLabel(rev) + ' · ' + esc(c.elem) + '</span></div>' +
      '<span class="tc-dir ' + (rev ? 'rev' : 'up') + '">' + (rev ? '↺ Terbalik' : '↑ Tegak') + '</span></div>';
  }
  function depthHTML(pick, idx, topicId) {
    var c = pick.card, s = side(pick), rev = pick.rev, tp = topicById(topicId);
    var otherTopics = TOPICS.filter(function (t) { return t.id !== tp.id; });
    var h = '<div class="tr-depth">';
    h += '<div class="tr-depth-head"><span class="tr-idx">' + (idx + 1) + '</span><h3>' + esc(c.name) + ' <span class="tr-poslabel">' + dirLabel(rev) + '</span></h3></div>';
    h += '<p class="tr-meta">' + (idx + 1) + ' kartu · ' + POS[idx].name + ' · ' + ROMAN[c.id] + ' ' + esc(c.en) + ' · Elemen: ' + esc(c.elem) + ' · Planet penguasa: ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 Bacaan mendalam lambang</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 Diterapkan pada keadaanmu sekarang</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + ' bacaan</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ Yang perlu diwaspadai</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ Nasihat praktis</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>Lihat bacaan untuk tema lain juga (Keseluruhan · Asmara · Keuangan · Karier · Hubungan)</summary><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">BACAAN 3 KARTU · ' + esc(combined.topic.label) + '</span>';
    h += '<h3>Bacaan gabungan tiga kartu</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 Alur energi di tiga kartu</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 Kombinasi elemen</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 Pola angka</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 Keseimbangan tegak dan terbalik</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + ' putusan</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ Yang harus kamu lakukan sekarang</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ Yang harus dihindari</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 Warna & waktu hoki hari ini</b><p>Elemen hoki <b>' + esc(combined.luck.elem) + '</b> — warna <b>' + esc(combined.luck.color) + '</b> · jam <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">Bacaan tarot hanya untuk hiburan dan referensi. Untuk keputusan besar, andalkan ahlinya atau pertimbanganmu sendiri.</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 Tebaran Tarot 3 Kartumu <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">Pertanyaan: ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">Bacaan mendalam tiap kartu</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 Kocok ulang</button><button type="button" data-tr-action="share">📋 Salin &amp; bagikan hasil</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 Bulan Merah Saju DayLuck · Tebaran Tarot 3 Kartu [' + combined.topic.label + ']');
    lines.push('Pertanyaan: ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + ' kartu · ' + POS[i].name + ' — ' + p.card.name + ' (' + dirLabel(p.rev) + ') / ' + s.kw.join(', '));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— Putusan: ' + combined.oneLine);
    lines.push('✅ Harus dilakukan: ' + combined.must);
    lines.push('⚠️ Hindari: ' + combined.avoid);
    lines.push('🍀 Warna & waktu hoki: ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/id/#tarot');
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
    if (typeof G.save === 'function') { try { G.save('Tarot · ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? ' (Terbalik)' : ''); }).join(' → ') + ' · ' + side(state.picked[2]).kw[0]); } catch (e) { } }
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
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '</p></div><button type="button" class="dl-modal-close">Tutup</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = 'Bulan Merah Saju DayLuck · Tarot 3 Kartu';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('Tersalin', text); }, function () { showModal('Salin hasil', text); });
    } else showModal('Salin hasil', text);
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
