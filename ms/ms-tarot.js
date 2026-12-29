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
    { id: 'all', label: 'Keseluruhannya', q: 'Apakah aliran yang paling saya perlukan sekarang?' },
    { id: 'love', label: 'Cinta & Reuni', q: 'Bagaimanakah aliran cinta dan hubungan?' },
    { id: 'money', label: 'Wang & Kekayaan', q: 'Bagaimanakah aliran wang dan hasil?' },
    { id: 'work', label: 'Kerja & Laluan', q: 'Apakah hala tuju kerja yang harus diambil?' },
    { id: 'people', label: 'Perhubungan', q: 'Bagaimanakah hubungan saya?' }
  ];
  var POS = [
    { name: 'Lalu · Latar Belakang', short: 'lalu', hint: 'Bagaimana ini bermula dan aliran sehingga kini' },
    { name: 'Sekarang · Teras', short: 'Hadir', hint: 'Tenaga di pusat sekarang' },
    { name: 'Masa Depan · Nasihat', short: 'masa depan', hint: 'Ke mana arah tuju dan perkara yang perlu dilakukan' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    'kebakaran': { color: 'Merah · Vermilion', time: '11 pagi–1 petang', txt: 'Pandu · Momentum · Keputusan' },
    'air': { color: 'Tentera Laut · Teal', time: '9–11 malam', txt: 'Emosi · Intuisi · Perhubungan' },
    'Angin': { color: 'Biru langit · Kuning pucat', time: '7–9 pagi', txt: 'Pemikiran · Dialog · Maklumat' },
    'Bumi': { color: 'Hijau · Pasir', time: '1–3 petang', txt: 'Realiti · Wang · Kestabilan' }
  };

  var TAROT = [
    {
      id: 0, name: 'Si Bodoh', en: 'The Fool', elem: 'Angin', astro: 'Uranus', glyph: '✧',
      up: {
        kw: ['Permulaan baru', 'tidak bersalah', 'Pengembaraan', 'Kebebasan'],
        sym: 'Seorang pemuda melangkah ke tepi tebing. Si Bodoh bukan kejahilan, tetapi keberanian untuk melangkah keluar sambil mengetahui anda belum tahu. Kerana bagasi adalah minimum, lompatannya boleh menjadi ringan.',
        now: 'Ketepikan bingkai biasa anda buat masa ini dan buka diri untuk mencuba sesuatu buat kali pertama. Daripada menunggu rancangan yang sempurna, bermula dari kecil membuka nasib anda.',
        t: { all: 'Cadangan yang tidak dijangka atau persekitaran baharu datang kepada anda. Keringanan "jom cuba dulu" adalah kuncinya.', love: 'Sambungan baru, atau permulaan baru dalam perhubungan. Ikut pengiraan flutter over. Dengan seseorang yang mungkin bertahan lama, temu janji dengan perasaan pertemuan pertama anda.', money: 'Penyemaian kecil, atau pintu kepada usaha sampingan baharu, kelihatan. Jangan bertaruh besar sekaligus — cuba dengan jumlah yang anda mampu kalah.', work: 'Suasana projek baharu, pertukaran pekerjaan atau pembelajaran baharu. Walaupun pengalaman anda kelihatan nipis, keghairahan untuk belajar menarik minat orang ramai.', people: 'Pintu kepada kenalan baru terbuka. Lupakan umur dan status dan bercakap dengan mudah.' },
        warn: 'Dorongan dan kekurangan persediaan. Tidak melihat bahagian bawah tebing tidak menjadikannya selamat.',
        tip: 'Pilih satu "langkah kecil" yang telah anda tangguhkan dan lakukannya hari ini.'
      },
      rev: {
        kw: ['Teragak-agak', 'Kecerobohan', 'Hilang arah', 'Takut'],
        sym: 'Si Bodoh yang terbalik mempunyai dua muka: beku dengan punggung ke tebing, atau melompat dengan mata tertutup. Sudah tiba masanya untuk belajar "tanggungjawab," nama lain kebebasan.',
        now: 'Jika anda tidak dapat melangkah keluar, tuliskan wajah sebenar ketakutan anda. Atau jika anda mengecaj secara melulu, berhenti dan semak syaratnya.',
        t: { all: 'Rancangan tergelincir dan hati dan tindakan tidak dapat dicapai. Perlahan dan selaraskan semula — itulah langkah seterusnya.', love: 'Dorongan yang terlalu kuat menjadi beban kepada mereka. Tunggu langkah mereka dan tunjukkan keikhlasan anda sedikit demi sedikit.', money: 'Berhati-hati dengan pembelian impulsif atau perbelanjaan yang tidak dirancang. Mengharapkan bahawa "ia akan berjaya" adalah terlarang.', work: 'Merayau tak tentu arah, sibuk saja. Tulis keutamaan anda pada satu baris sebelum anda mula.', people: 'Teguran ringan mencetuskan salah faham — semak di mana letaknya garis jenaka.' },
        warn: 'Menangguhkan keputusan, atau melompat masuk tanpa menyemak.',
        tip: 'Jika anda mesti membuat keputusan sekarang, tidur di atasnya dan pada waktu pagi pilih hanya satu tindakan kecil yang boleh anda ubah.'
      }
    },
    {
      id: 1, name: 'Ahli Sihir', en: 'The Magician', elem: 'Angin', astro: 'Merkuri', glyph: '∞',
      up: {
        kw: ['Perlaksanaan', 'Fokus', 'Bakat', 'Perancangan'],
        sym: 'Ahli Sihir menunjukkan sebelah tangan ke langit, satu ke bumi. Di atas meja terdapat semua empat elemen - api, air, angin, bumi. Kad ini menyatakan "apa yang anda perlukan sudah ada di tangan anda."',
        now: 'Pilih salah satu bakat anda dan berikan bentuk yang boleh dilihat. Daripada menunggu sijil atau syarat yang sempurna, anda menang dengan bermula dengan alatan yang anda ada.',
        t: { all: 'Apabila kata-kata dan tindakan menunjukkan cara yang sama, hasil akan menyusul. Sangat bagus untuk ceramah, rancangan dan jualan.', love: 'Hari apabila perasaan bercampur dengan baik. Letakkan hati anda dengan kata-kata dan jangkau dahulu.', money: 'Idea untuk mengubah bakat menjadi permukaan wang. Kemas anggaran, harga unit dan tanda harga hari ini.', work: 'Sesuai untuk pembentangan, rancangan dan rundingan. Sediakan bahan anda dan pimpin dahulu.', people: 'Kata-kata anda mengumpulkan orang. Pastikan penerangan ringkas dan contoh jelas.' },
        warn: 'Kata-kata mendahului tindakan, atau terlalu yakin membuatkan anda tergesa-gesa.',
        tip: 'Pilih satu perkara yang boleh anda tunjukkan kepada pelanggan atau rakan sekerja sekarang, dan mulakannya hari ini.'
      },
      rev: {
        kw: ['berselerak', 'Terlalu yakin', 'Semua bercakap', 'Teragak-agak'],
        sym: 'Ahli silap mata terbalik mengingati mantra itu tetapi tangannya telah berhenti, atau menggunakan kekerasan ke arah yang salah. Ia bukan kekurangan bakat — sudah tiba masanya untuk mempersempit kepada satu perkara.',
        now: 'Melakukan ini dan itu sekaligus tidak menyelesaikan apa-apa. Simpan satu perkara sahaja hari ini dan ketepikan selebihnya.',
        t: { all: 'Banyak rancangan, tetapi pelaksanaan tidak dapat dikekalkan. Penyelesaian kecil lebih penting daripada kata-kata besar.', love: 'Perhatikan jurang antara perkataan dan perbuatan. Sahkan janji sekali lagi.', money: 'Berhati-hati dengan janji kaya. Buat matematik dua kali dan belanja sekali.', work: 'Masa apabila kesilapan dokumen atau kontrak mudah dikesan. Semak mereka sekali lagi sebelum menyerahkan.', people: 'Untuk mengelakkan salah faham, katakan perkara yang jujur secara langsung, walaupun ringkas.' },
        warn: 'Tersebar dan terlalu yakin — satu perkara pada satu masa.',
        tip: 'Letakkan pemasa 30 minit pada satu perkara yang anda lakukan dan selesaikannya hingga tamat.'
      }
    },
    {
      id: 2, name: 'Imam Besar', en: 'The High Priestess', elem: 'air', astro: 'Bulan', glyph: '☽',
      up: {
        kw: ['Intuisi', 'Rahsia', 'senyap', 'Dunia dalaman'],
        sym: 'Imam Besar duduk di antara dua tiang di belakang tabir. Dia tahu tanpa bercakap. Seperti cahaya bulan di atas air, jawapannya terletak di tempat yang sunyi di luar kebisingan.',
        now: 'Jangan tergesa-gesa - perhatikan. Perasaan yang berlegar di hati anda lebih penting daripada maklumat yang boleh dilihat.',
        t: { all: 'Maklumat belum muncul, dan cerapan disimpan di dalam, adalah kuncinya. Lebih senyap anda menonton, lebih banyak anda melihat.', love: 'Mereka berkomunikasi melalui suasana dan bukannya perkataan. Jangan paksa — mundur sedikit dan baca isi hati mereka.', money: 'Daripada bergerak besar, ia adalah masa untuk menyimpan secara senyap dan menilai dengan bijak. Jangan memutuskan cadangan seseorang sahaja.', work: 'Kuasa untuk membaca di sebalik data dan nombor keluar. Jangan tergesa-gesa menjawab — kumpulkan maklumat dahulu.', people: 'Memainkan pendengar memperdalam kepercayaan. Simpan rahsia.' },
        warn: 'Terlalu berfikir sehingga anda tidak boleh bergerak, atau ragu-ragu sehingga anda menutup hati anda.',
        tip: 'Ketepikan hanya 10 minit tenang untuk diri sendiri hari ini dan catat gerak hati yang muncul.'
      },
      rev: {
        kw: ['Risau yang dipinjam', 'Lampiran', 'Rahsia bocor', 'Kebimbangan'],
        sym: 'Imam Besar terbalik: intuisi telah ditukar dengan kebimbangan. Jangan biarkan perkara ghaib menarik anda ke sekeliling — ini adalah petunjuk untuk meletakkan kaki anda kembali ke tanah.',
        now: 'Adakah anda meniup senario terburuk dalam kepala anda? Tulis fakta dan imaginasi secara berasingan.',
        t: { all: 'Menyembunyikan sesuatu atau menganggap boleh menjadi benih kebimbangan. Membuka diri memudahkan fikiran anda.', love: 'Jangan terlalu membaca sikap mereka. Lepaskan kebimbangan yang belum anda sahkan.', money: 'Dapatkan jelas tentang perbelanjaan rahsia atau perbelanjaan yang tidak jelas. Menjadikannya kelihatan membawa ketenangan fikiran.', work: 'Semakan maklumat menjadi ceroboh. Jangan tunggang khabar angin — semak sumber utama.', people: 'Masa di mana rahsia mudah bocor. Pilih siapa yang mendengar perkara penting.' },
        warn: 'Kebimbangan yang dipinjam dan andaian yang tidak berasas.',
        tip: 'Beritahu satu perkara yang ada dalam fikiran anda kepada seseorang yang anda percayai.'
      }
    },
    {
      id: 3, name: 'Permaisuri', en: 'The Empress', elem: 'Bumi', astro: 'Zuhrah', glyph: '♀',
      up: {
        kw: ['Kelimpahan', 'Memupuk', 'Menuai', 'Kecantikan'],
        sym: 'Permaisuri duduk tenang di tengah ladang gandum. Dia tahu bagaimana untuk menyemai, menyiram, dan menunggu untuk menuai. Kad kelimpahan yang memberi dan menerima beredar secara semula jadi.',
        now: 'Jangan tergesa-gesa — pemupukan nilai. Kebaikan dan kepekaan anda menarik orang dan wang.',
        t: { all: 'Hari yang tenang. Kemas persekitaran anda supaya selesa dan nasib anda akan terbuka lagi.', love: 'Cinta yang hangat dan menyelubungi menjadi daya tarikan anda. Kata-kata yang baik, masakan di rumah, dan masa bersama menyuburkan ikatan.', money: 'Musim menuai. Masa untuk berseronok sambil mencari cara untuk berjimat. Cuma jangan keterlaluan dengan kemewahan.', work: 'Berkembang, mengajar dan kerja kreatif mengeluarkan kuasa anda. Memupuk benih dengan pandangan yang panjang.', people: 'Menjadi penyayang menarik orang. Hanya berhati-hati kerana memberi terlalu banyak.' },
        warn: 'Keterlaluan dan menjadi terlalu pasif.',
        tip: 'Pilih satu perkara yang menggembirakan deria hari ini - bunga atau teh kegemaran - dan bawa ia ke hari anda.'
      },
      rev: {
        kw: ['Terlalu mengasuh', 'Roda berputar', 'Pengorbanan diri', 'Stagnasi'],
        sym: 'Maharani terbalik memberi terlalu banyak dan mengosongkan dirinya, atau tidak dapat menerima hasil tuaian dengan baik. Mengisi diri anda dahulu adalah jalan pintas untuk mengisi orang di sekeliling anda.',
        now: 'Adakah anda bekerja terlalu keras untuk orang lain? Tempah masa untuk diri sendiri dahulu hari ini.',
        t: { all: 'Penjagaan cenderung menjadi sia-sia. Jangan terlalu membayangkan perasaan mereka — sahkan dengan teliti.', love: 'Adakah anda telah mencurahkan terlalu banyak cinta dan menjadi letih? Jaga diri sendiri dulu barulah hubungan tu sebati.', money: 'Terlalu murah hati dan dompet menjadi ringan. Tetapkan belanjawan bulan ini.', work: 'Blok kreatif. Berjalan-jalan atau mandi mengendurkan badan dan idea kembali.', people: 'Mengawasi terlalu banyak menjadi kacau ganggu. Kebaikan mengawasi juga penting.' },
        warn: 'Pengorbanan diri dan terlalu banyak membawa.',
        tip: 'Buat satu "permintaan" seseorang hari ini. Diharapkan juga merupakan satu bentuk cinta.'
      }
    },
    {
      id: 4, name: 'Maharaja', en: 'The Emperor', elem: 'kebakaran', astro: 'Aries', glyph: '♈',
      up: {
        kw: ['Pesanan', 'Tanggungjawab', 'Kepimpinan', 'Kestabilan'],
        sym: 'Maharaja duduk teguh di atas takhtanya, memerintah negeri dengan kehendak dan peraturan yang kuat. Kad yang membina kepercayaan dengan tidak terpengaruh oleh emosi dan menepati janji dan perintah.',
        now: 'Masa untuk membuat rancangan, menetapkan peraturan, dan bergerak. Kepimpinan anda diuji, dan keputusan mengikuti.',
        t: { all: 'Hari apabila bergerak selangkah demi selangkah menyelesaikan sesuatu. Tetapkan keutamaan pada waktu pagi.', love: 'Hari di mana keikhlasan dirasai. Momen yang baik untuk bercakap tentang masa depan.', money: 'Hari apabila pengurusan wang adalah tajam. Menyemak kos tetap dan kontrak menambah ketenangan fikiran.', work: 'Hari untuk dinilai dalam kedudukan yang bertanggungjawab. Laporan: kesimpulan dahulu, ringkas.', people: 'Diharapkan, namun agak sukar untuk didekati. Jangan lupa senyum.' },
        warn: 'Tidak fleksibel dan menolak.',
        tip: 'Tulis hanya tiga tugasan di atas kertas, susunkannya mengikut kepentingan, dan selesaikan yang pertama.'
      },
      rev: {
        kw: ['Soleh diri sendiri', 'Kawalan', 'tidak bertanggungjawab', 'Tekanan'],
        sym: 'Maharaja terbalik mengawal terlalu banyak, atau ketakutan bergantung kepada orang lain dan lari daripada tanggungjawab. Sudah tiba masanya untuk belajar di mana kepunyaan kuasa.',
        now: 'Adakah anda memutuskan bagaimana orang lain juga harus melakukan sesuatu? Pilih satu perkara yang boleh anda lepaskan dan serahkan.',
        t: { all: 'Menolak secara paksa mengundang tolak balik. Beri laluan di mana anda sepatutnya.', love: 'Berhati-hati dengan sikap atas ke bawah dan sifat memiliki. Hormati kebebasan mereka dan simpulan itu longgar.', money: 'Jangan tergesa-gesa membuat keputusan besar. Sahkan syarat di atas kertas dahulu.', work: 'Hubungan dengan tokoh pihak berkuasa mungkin salah. Susun fakta dan bertenang.', people: 'Jangan berkeras untuk menjadi betul. Mula-mula dengar orang lain keluar.' },
        warn: 'Kawalan dan tidak bertanggungjawab — semakin anda melepaskan kuasa, semakin banyak kuasa itu kembali.',
        tip: 'Putuskan satu perkara untuk "serahkan kepada seseorang" hari ini, dan perhatikan perkara itu tanpa terlalu risau tentang hasilnya.'
      }
    },
    {
      id: 5, name: 'Hierophant', en: 'The Hierophant', elem: 'Bumi', astro: 'Taurus', glyph: '♉',
      up: {
        kw: ['Tradisi', 'Pembelajaran', 'Bimbingan', 'Amanah'],
        sym: 'Hierophant berdiri di hadapan kuil mengajar. Dia menjaga dan mewariskan kebijaksanaan dan adat resam - juga kad mentor dan belajar.',
        now: 'Jangan risau sendirian — rujuk seseorang yang berpengalaman. Mengikut bentuk yang betul adalah cara terpendek sekarang.',
        t: { all: 'Hari apabila nasihat daripada orang tua atau pakar membantu. Kesanggupan merendah diri untuk belajar mengundang tuah.', love: 'Masa apabila hubungan itu cenderung ke arah yang serius dan jujur. Sahkan nilai yang dikongsi.', money: 'Cara yang mantap adalah bertuah. Jadikan insurans, sistem dan institusi sebagai sekutu anda.', work: 'Pensijilan, latihan, prosedur tradisional membantu. Cuba tiru cara orang senior.', people: 'Hubungan dengan orang tua semakin meluas. Nilai budi bahasa dan kesyukuran.' },
        warn: 'Menjadi terlalu tegar, atau mengikut orang lain dengan lemah lembut.',
        tip: 'Tanya senior atau pakar yang dipercayai tentang hanya satu perkara yang mengganggu anda.'
      },
      rev: {
        kw: ['Belenggu', 'Formalisme', 'Pemberontakan', 'Lakukan dengan cara anda sendiri'],
        sym: 'Hierophant terbalik berasa lemas dengan peraturan, atau mahu memecahkan acuan dan pergi ke jalan mereka sendiri. Apa yang penting ialah bertanya lagi: untuk apa anda menyimpan ini?',
        now: 'Adakah anda mengikutinya hanya kerana "selalu begitu"? Semak sama ada peraturan itu benar-benar diperlukan untuk anda.',
        t: { all: 'Masa untuk mencuba cara anda sendiri tanpa terikat dengan bentuk. Tetapi jangan lupa budi bahasa.', love: 'Adakah anda terikat dengan mata orang lain atau nilai lama? Jadikan kebahagiaan anda berdua sebagai standard.', money: 'Masa untuk menyemak sama ada apa yang anda terus bayar adalah benar-benar perlu. Membatalkan adalah pilihan juga.', work: 'Jika anda mempersoalkan cara lama, mula-mula cadangkan sedikit penambahbaikan.', people: 'Hargai hubungan hati berbanding peraturan.' },
        warn: 'Menderhaka hanya untuk memberontak, dan hilang adab.',
        tip: 'Hentikan satu perkara hari ini yang "telah menjadi kebiasaan tetapi anda tidak dapat menjelaskan mengapa anda melakukannya."'
      }
    },
    {
      id: 6, name: 'Yang Dikasihi', en: 'The Lovers', elem: 'Angin', astro: 'Gemini', glyph: '♊',
      up: {
        kw: ['Cinta', 'Pilihan', 'Harmoni', 'Sambungan'],
        sym: 'The Lovers menunjukkan dua figura dan seorang malaikat. Ia menyatakan kegembiraan hati bertemu, dan pada masa yang sama keputusan penting — "yang mana satu untuk dipilih." Kuncinya adalah jujur pada hati anda.',
        now: 'Pilih apa yang benar-benar menarik hati anda. Hubungan manusia semakin mendalam apabila anda menghadapinya dengan lebih jujur.',
        t: { all: 'Hari apabila hubungan dengan orang lain menjadi kekuatan. Untuk pilihan penting, paksi "adakah saya suka" menghalang anda daripada goyah.', love: 'Hari apabila ikatan semakin mendalam. Masa yang baik untuk pengakuan atau jemputan tarikh. Katakan perasaan anda dengan jelas.', money: 'Masa yang baik untuk bercakap mengenai wang kongsi atau rancangan bersama. Keadilan itu bertuah.', work: 'Hari apabila kerja berpasukan bersinar. Berpasangan dengan pasangan yang serasi mengeluarkan kuasa.', people: 'Lebih banyak anda membuka hati anda, lebih ramai orang yang anda memahami antara satu sama lain.' },
        warn: 'Keragu-raguan lahir dari kebaikan. Tentukan apa yang perlu diputuskan.',
        tip: 'Hantar seseorang yang penting satu talian hari ini — "terima kasih" atau "Saya mahu berjumpa dengan awak."'
      },
      rev: {
        kw: ['Terkebil-kebil', 'salah jajaran', 'Ketidakharmonian', 'Godaan'],
        sym: 'Kekasih terbalik. Anda tidak boleh memilih dan berdiam diri, atau hati dan tindakan anda tidak selari dan anda merindui satu sama lain. Petunjuk untuk melihat semula perkara yang benar-benar penting.',
        now: 'Adakah mata anda tertarik kepada terlalu banyak daya tarikan? Tentukan satu dan hati anda menjadi ringan.',
        t: { all: 'Menangguhkan pilihan membuat keadaan kusut. Jujurlah dengan perasaan anda sekarang.', love: 'Salah faham dan nyaris-nyaris berlaku dengan mudah. Daripada meneka, sahkan dengan kata-kata.', money: 'Berhati-hati berbelanja untuk penampilan atau kewajipan sosial. "Semua orang membelinya" bukan alasan.', work: 'Masa apabila hubungan perlu disesuaikan. Bincangkan perselisihan faham lebih awal.', people: 'Adakah anda terlalu bertimbang rasa untuk mengatakan apa yang anda fikirkan sebenarnya? Langkah kecil tidak mengapa.' },
        warn: 'Goyah hati, dan memilih dengan melayang.',
        tip: 'Jika anda teragak-agak, tulis "di mana saya mahu berada setahun dari sekarang" untuk setiap pilihan dan bandingkan.'
      }
    },
    {
      id: 7, name: 'Kereta', en: 'The Chariot', elem: 'air', astro: 'Kanser', glyph: '♋',
      up: {
        kw: ['Maju', 'Kemenangan', 'akan', 'Terobosan'],
        sym: 'Sebuah kereta kuda memandu dua sphinx. Malah kuasa yang menarik jalan bertentangan dikumpulkan ke satu arah dengan kehendak. Kad untuk menetapkan matlamat dan bergerak tanpa goyah.',
        now: 'Tetapkan satu matlamat dan bergerak terus ke arahnya. Kehendak yang tidak tergoyahkan membuka jalan.',
        t: { all: 'Hari momentum. Membawa apa yang anda putuskan sehingga akhir membawa rasa pencapaian yang besar.', love: 'Apabila anda bergerak dahulu, hubungan itu berkembang. Tarik pelan tarikh ke hadapan dengan berani.', money: 'Dengan tujuan yang jelas — matlamat simpanan, dana perjalanan — wang terkumpul.', work: 'Anda bersinar dalam persaingan dan pertandingan. Juga hari yang kuat menentang tarikh akhir.', people: 'Masa apabila anda memimpin jalan. Tetapi perhatikan rentak di sekeliling anda.' },
        warn: 'Bergegas terlalu pantas dan hilang pandangan dari sekeliling.',
        tip: 'Tentukan satu perkara untuk "selesaikan hari ini" dan jelaskannya tanpa melihat ke tepi.'
      },
      rev: {
        kw: ['Roda berputar', 'Ketidaksabaran', 'Pusing balik', 'Kepenatan'],
        sym: 'Kereta kuda terbalik. Anda menggunakan kekerasan tetapi memutarkan roda anda, atau tidak pasti ke arah mana. Masa untuk melonggarkan tampuk dan semak semula kursus anda.',
        now: 'Apabila usaha tidak menggerakkan sesuatu, ubah arah kekuatan anda. Berehat adalah sebahagian daripada bergerak ke hadapan juga.',
        t: { all: 'Bergegas membawa anda jauh. Berhenti dan semak semula rancangan itu.', love: 'Menolak serangan balik. Tinggalkan ruang untuk menunggu masa mereka.', money: 'Masa apabila membeli secara terdorong membawa penyesalan. Hentikan pembelian selama 24 jam.', work: 'Adakah anda membawa terlalu banyak sekaligus? Lepaskan satu perkara atau serahkan kepada seseorang.', people: 'Memaksa pendapat anda mengundang tolak balik. Bengkok di mana anda boleh.' },
        warn: 'Roda berputar dan berjalan terlalu laju.',
        tip: 'Jadualkan 10 minit untuk tidak melakukan apa-apa hari ini dan biarkan brek berhenti.'
      }
    },
    {
      id: 8, name: 'kekuatan', en: 'Strength', elem: 'kebakaran', astro: 'Leo', glyph: '♌',
      up: {
        kw: ['keberanian', 'Kesabaran', 'Kelembutan', 'Mengatasi'],
        sym: 'Seorang wanita mengusap lembut mulut singa. Dia menjinakkan kuasa bukan dengan kekerasan tetapi dengan kasih sayang dan kesabaran. Ia memberitahu kita bahawa kekuatan sebenar terletak pada kelembutan.',
        now: 'Jangan tergesa-gesa, jangan berputus asa. Kebaikan dan ketekunan membuka ikatan yang paling sukar.',
        t: { all: 'Tenang dan sabar itu beruntung. Walaupun pada saat-saat yang menggembirakan anda, satu nafas dalam membawa anda melalui.', love: 'Lebih daripada menolak keras, cinta menyelubungi melintasi. Terimalah juga kelemahan mereka.', money: 'Daripada pertaruhan besar, simpanan tetap menunjukkan kuasanya. Kesabaran bertukar menjadi tuaian.', work: 'Malah kerja keras terbuka apabila anda bergerak selangkah demi selangkah. Jangan berputus asa dan anda baik-baik saja.', people: 'Kelembutan membuat orang tenang. Berikan orang lain kebaikan menunggu.' },
        warn: 'Jangan emosi — tetapi jangan terlalu bertahan.',
        tip: 'Jika sesuatu membuat anda marah hari ini, bukannya kemarahan, nyatakan dengan kata-kata "apa yang sebenarnya saya mahu mereka lakukan."'
      },
      rev: {
        kw: ['Hilang keyakinan', 'Kebimbangan', 'beremosi', 'pemalu'],
        sym: 'Kekuatan terbalik. Digoncang oleh singa, anda telah hilang keyakinan. Masa untuk mengingati kekuatan lembut yang tertidur di dalam diri anda.',
        now: 'Adakah anda berfikir "Saya tidak boleh melakukannya"? Tumpukan kejayaan kecil satu demi satu dan anda akan baik-baik saja.',
        t: { all: 'Kebimbangan dan kerengsaan menunjukkan dengan mudah. Seimbangkan fikiran anda dengan nafas dalam dan tidur.', love: 'Apabila harga diri merosot, kata-kata mereka terasa berat. Jadilah diri sendiri, pada saiz sebenar anda.', money: 'Adakah anda membeli sesuatu kerana bimbang? Fikirkan sekali lagi sama ada anda benar-benar memerlukannya.', work: 'Tekanan cenderung menguras keyakinan anda. Tulis apa yang telah anda capai.', people: 'Hubungan di mana anda boleh menunjukkan kelemahan menjadi sokongan anda. Anda tidak perlu berpura-pura kuat.' },
        warn: 'Bertahan melepasi had anda dan meledak.',
        tip: 'Tulis tiga perkara yang anda puji tentang diri anda dalam buku nota hari ini.'
      }
    },
    {
      id: 9, name: 'The Hermit', en: 'The Hermit', elem: 'Bumi', astro: 'Virgo', glyph: '♍',
      up: {
        kw: ['Muhasabah diri', 'mencari', 'kebijaksanaan', 'Kesendirian'],
        sym: 'The Hermit mengangkat tanglung di puncak gunung. Meninggalkan orang ramai, dia mencari kebenaran dengan cahaya di dalam dirinya sahaja. Masa yang tenang bertukar menjadi hikmah yang mendalam.',
        now: 'Nilai masa sahaja. Berhenti untuk berfikir menyalakan langkah seterusnya.',
        t: { all: 'Hari yang baik untuk melihat diri anda semula secara senyap. Jawapannya bukan di luar tetapi di dalam.', love: 'Berundur untuk memikirkan perkara juga. Sebaik sahaja hati anda disusun, berdepan dengan mereka menggerakkan hubungan ke hadapan.', money: 'Masa untuk menyemak perbelanjaan secara senyap-senyap. Lepaskan apa yang tidak perlu dan anda lihat apa yang anda perlukan.', work: 'Hari untuk memberi tumpuan kepada penyelidikan, analisis, penyediaan. Kerja mendalam solo berjalan lancar.', people: 'Tidak mengapa untuk mengambil lebih banyak masa bersendirian. Tidak perlu memaksa diri ke perhimpunan.' },
        warn: 'Jangan bawa terlalu banyak bersendirian — minta bantuan apabila diperlukan.',
        tip: 'Letakkan telefon anda selama 10 minit hari ini dan tulis perkara yang anda mahukan.'
      },
      rev: {
        kw: ['Pengasingan', 'Pengeluaran', 'Kedegilan', 'Hilang'],
        sym: 'Pertapa terbalik. Masa yang tenang telah bertukar menjadi pengasingan, atau anda tidak dapat mendengar suara orang lain lagi. Hidupkan lampu tanglung ke arah seseorang untuk seketika.',
        now: 'Adakah anda terlalu risau sendirian? Memberitahu seseorang yang anda percayai menghilangkan kabus.',
        t: { all: 'Terlalu berfikir dan buntu. Hanya menghirup udara luar mengubah perasaan anda.', love: 'Adakah anda hanya menunggu mesej, hanya mengelak? Hantar satu baris, walau bagaimanapun pendek.', money: 'Menyimpan terlalu jauh menjadi tekanan. Berbelanja di mana anda sepatutnya.', work: 'Jangan pegang semuanya — tanya dan sahkan. Apabila tangan anda terhenti, minta bantuan.', people: 'Menutup hati hanya menambah kesunyian. Ambil satu langkah kecil ke arah seseorang.' },
        warn: 'Pengasingan dan berdiri diam daripada terlalu berfikir.',
        tip: 'Hantar seseorang "apa khabar?" hari ini.'
      }
    },
    {
      id: 10, name: 'Roda Nasib', en: 'Wheel of Fortune', elem: 'kebakaran', astro: 'Musytari', glyph: '☸',
      up: {
        kw: ['Titik perubahan', 'Kebetulan bertuah', 'Semoga berjaya', 'Berubah'],
        sym: 'Roda hebat yang terus berputar. Nasib berpusing-pusing. Sekarang roda berada di sisi anda dan angin ekor bertiup dengan mudah.',
        now: 'Naiki arus. Kebetulan dan pertemuan yang tidak dijangka membawa peluang seterusnya.',
        t: { all: 'Berita baik atau peluang bertiup dari tempat yang tidak dijangka. Kekalkan antena anda.', love: 'Masa yang diberkati dengan peluang pertemuan semula dan hubungan yang tidak dijangka. Keluar berjalan-jalan.', money: 'Suasana pendapatan tambahan atau keuntungan yang tidak dijangka. Tetapi jangan berayun dengan setiap tinggi dan rendah — gunakannya secara berterusan.', work: 'Hari apabila titik pusingan cenderung tiba. Pertimbangkan tawaran baharu secara positif.', people: 'Jaringan sambungan anda melebar. Hargai ikatan yang anda temui.' },
        warn: 'Jangan lalai hanya kerana alirannya bagus.',
        tip: 'Letakkan satu perkara yang anda ingin tarik ke dalam satu ayat dan catatkan hari ini.'
      },
      rev: {
        kw: ['Stagnasi', 'Tersalah jangka', 'Pergolakan', 'Semakan'],
        sym: 'Roda Nasib terbalik. Roda berjalan ke belakang dan perkara tidak berjalan lancar. Jangan berkecil hati — kebijaksanaan anda dalam menunggu aliran berpusing diuji.',
        now: 'Perkara yang tidak berjalan lancar hanya bermakna masa tidak sesuai. Jangan tergesa-gesa - sudah tiba masanya untuk menyediakan.',
        t: { all: 'Hari apabila rancangan mudah tergelincir. Kekalkan sedikit margin mental untuk mengendalikan perubahan.', love: 'Nyaris berlaku dengan mudah. Bertimbang rasa dengan keadaan mereka dan tunggu.', money: 'Perbelanjaan yang tidak dijangka cenderung bertimbun. Semak persiapan anda.', work: 'Cerita berubah lagi dan lagi. Sahkan perubahan secara bertulis.', people: 'Salah faham yang tidak dijangka timbul dengan mudah — jangan biarkan perkara penting hanya untuk kata-kata sahaja.' },
        warn: 'Bergegas melawan arus.',
        tip: 'Jangan fikir tentang "apa yang saya mahu berlaku" hari ini — fokus pada satu sahaja "apa yang boleh saya lakukan sekarang."'
      }
    },
    {
      id: 11, name: 'Keadilan', en: 'Justice', elem: 'Angin', astro: 'Libra', glyph: '♎',
      up: {
        kw: ['Keadilan', 'Tanggungjawab', 'Baki', 'Keputusan'],
        sym: 'Dewi Keadilan memegang pedang di sebelah tangan dan sisik di tangan yang lain. Dia menilai berdasarkan fakta dan alasan, bukan emosi. Tema ialah keseimbangan antara apa yang diberi dan diterima.',
        now: 'Hakim dengan adil. Buat janji dan kontrak dengan jelas; nilaikan kebenaran daripada keuntungan.',
        t: { all: 'Hari apabila keadaan menjadi sesuai dengan alasan. Sentiasa sahkan dokumen dan kontrak terlebih dahulu.', love: 'Hari apabila keseimbangan antara memberi dan menerima. Tengok balik sama ada berat sebelah.', money: 'Sesuai untuk mengimbangi buku. Susun resit atau rancang pembayaran balik.', work: 'Penilaian dijalankan secara adil. Bentangkan hasil anda dengan betul.', people: 'Pendirian neutral membina kepercayaan. Jangan mengambil mana-mana pihak dan kekal adil.' },
        warn: 'Jangan terlalu tegas — ingat mereka mempunyai keadaan mereka sendiri.',
        tip: 'Kembalikan satu kebaikan yang anda terima pada masa lalu hari ini.'
      },
      rev: {
        kw: ['Tidak adil', 'berat sebelah', 'samar-samar', 'Beralih kesalahan'],
        sym: 'Keadilan terbalik. Petua skala — pandangan anda berat sebelah, atau anda mengelak daripada membuat keputusan. Petunjuk untuk kembali kepada fakta.',
        now: 'Adakah anda berlembut dengan diri sendiri? Berdiri di kasut mereka dan anda akan melihat apa yang anda tidak dapat sebelum ini.',
        t: { all: 'Jangan membuat keputusan tentang emosi — sahkan fakta dahulu.', love: 'Semak sama ada andaian berat sebelah atau hubungan yang tidak adil.', money: 'Semak kontrak dan syarat pembayaran sekali lagi. Janji samar membiak masalah.', work: 'Apabila tidak berpuas hati dengan penilaian, kumpulkan bukti dan katakan dengan tenang.', people: 'Jangan menyertai pilih kasih atau gosip. Kekal adil.' },
        warn: 'Lari dari tanggungjawab, atau menolaknya kepada orang lain.',
        tip: 'Sejujurnya akui satu perkara yang anda silap hari ini. Hanya itu mengubah angin.'
      }
    },
    {
      id: 12, name: 'Lelaki yang Digantung', en: 'The Hanged Man', elem: 'air', astro: 'Neptun', glyph: '⧗',
      up: {
        kw: ['Ubah perspektif', 'Tunggu', 'Pengorbanan', 'Realisasi'],
        sym: 'Seorang lelaki melepak terbalik namun wajahnya tenang. Membalikkan dunia yang kelihatan mendedahkan kebenaran lain. Menunggu juga merupakan tindakan yang baik.',
        now: 'Jangan bergerak sekarang — ubah perspektif anda. Melepasi kesabaran, pandangan baru menanti.',
        t: { all: 'Cuba yang bertentangan dengan apa yang biasa anda lakukan dan anda akan menemui sesuatu yang tidak dijangka.', love: 'Berfikir dari sisi mereka menunjukkan mengapa anda terus merindui satu sama lain. Jangan tergesa-gesa - tunggu.', money: 'Masa untuk bertahan daripada melabur. Tidak berbelanja dan menonton juga merupakan pilihan yang bijak.', work: 'Apabila tersekat, balikkan pemikiran anda. Rehat adalah strategi penting juga.', people: 'Bayangkan bagaimana perasaan mereka. Petunjuk terletak pada pendapat yang berbeza.' },
        warn: 'Pastikan kesabaran tidak berubah menjadi penangguhan yang jelas.',
        tip: 'Dalam perjalanan pulang hari ini, ambil laluan yang sedikit berbeza.'
      },
      rev: {
        kw: ['Berdiri diam', 'Pengorbanan yang sia-sia', 'Lampiran', 'Ketidaksabaran'],
        sym: 'Lelaki Gantung terbalik. Penantian sudah hilang ertinya dan hanya tinggal rasa tidak sabar dan rasa pengorbanan. Petunjuk yang melepaskan membolehkan anda bergerak semula.',
        now: 'Adakah anda meneruskan kesabaran yang tidak membawa pulangan? Lepaskan satu penetapan dan jalan terbuka.',
        t: { all: 'Daripada bergelut di tempat yang sama, melangkah pergi seketika adalah bertuah.', love: 'Semak sama ada anda hanya menunggu mereka berubah, hanya menahan diri sendiri.', money: 'Jangan bazirkan wang untuk memulihkan apa yang anda alami. Tetap tenang.', work: 'Jika tangan anda terhenti, ubah susunan atau kaedah kerja anda.', people: 'Bertimbang rasa terhadap semua orang memang memenatkan. Cuba luahkan perasaan anda sebenarnya.' },
        warn: 'Kesabaran yang tidak dihargai, dan membuat alasan untuk tidak bergerak.',
        tip: 'Putuskan satu perkara untuk dilepaskan hari ini, dan biarkan ia pergi.'
      }
    },
    {
      id: 13, name: 'Kematian', en: 'Death', elem: 'air', astro: 'Scorpio', glyph: '♏',
      up: {
        kw: ['Berakhir', 'Kelahiran semula', 'Transformasi', 'Penutupan'],
        sym: 'Kematian dalam perisai hitam menunggang. Ia kelihatan menakutkan, tetapi ini adalah musim sejuk yang menamatkan yang lama dan membolehkan kehidupan baru bercambah. Pengakhiran adalah tanda permulaan.',
        now: 'Hentikan apa yang sepatutnya berakhir. Selepas melepaskan, musim baru bermula.',
        t: { all: 'Hari yang baik untuk penutupan. Mengurangkan, berhenti melanggan, menetapkan semula tabiat menyesuaikan nasib anda.', love: 'Masa untuk mengubati sakit hubungan lama. Melepaskan perasaan yang berlarutan memberi ruang untuk hubungan baru.', money: 'Masa yang sesuai untuk membatalkan kos tetap atau kontrak yang tidak perlu yang anda teruskan.', work: 'Masa untuk meninggalkan cara lama dan beralih kepada yang baru.', people: 'Biarkan ikatan yang pudar berjalan semula jadi. Hubungan yang anda perlukan sekarang akan kekal.' },
        warn: 'Takut perubahan dan bertahan membawa kepada genangan.',
        tip: 'Pilih satu perkara yang anda tidak gunakan atau tidak simpan, dan buang atau batalkannya hari ini.'
      },
      rev: {
        kw: ['Penentangan terhadap perubahan', 'Keterikatan yang berlarutan', 'Stagnasi', 'Malam permulaan baru'],
        sym: 'Kematian terbalik. Apabila tiba masanya untuk berubah, anda masih berpaut. Semakin anda menentang, semakin sukar. Mula berubah, walaupun dengan cara yang kecil.',
        now: 'Adakah anda masih tidak dapat melepaskan "apa yang sudah berakhir"? Ambil satu langkah ke hadapan.',
        t: { all: 'Berpegang kepada cara lama memerlukan jalan yang panjang. Cuba pilihan baharu.', love: 'Adakah anda mengheret bayang-bayang cinta masa lalu? Hargai perasaan anda sekarang.', money: 'Masa untuk menyemak perbelanjaan yang anda tidak mahu ubah. Mulakan dengan perubahan kecil.', work: 'Cuba untuk menghentikan perubahan adalah memenatkan. Mula-mula cuba satu kaedah baru.', people: 'Adakah anda memaksa diri anda kerana anda tidak mahu hubungan itu berubah?' },
        warn: 'Penentangan terhadap perubahan dan keterikatan dengan masa lalu.',
        tip: 'Berhenti melihat kembali foto atau mesej lama sekali hari ini dan fokus pada siapa anda sekarang.'
      }
    },
    {
      id: 14, name: 'Kesederhanaan', en: 'Temperance', elem: 'kebakaran', astro: 'Sagittarius', glyph: '♐',
      up: {
        kw: ['Harmoni', 'Kesederhanaan', 'Penyembuhan', 'Baki'],
        sym: 'Malaikat menuangkan air di antara dua cawan. Dari satu cawan ke cawan yang lain, perlahan-lahan dan tanpa henti. Ia menyatakan keajaiban pengadunan dalam sukatan sehingga keseluruhannya menjadi licin.',
        now: 'Jangan melampau — bertujuan untuk kesederhanaan. Keseimbangan menyesuaikan minda dan badan.',
        t: { all: 'Hari untuk menghabiskan ketenangan dan kedamaian. Menikmati perkara yang baik sedikit demi sedikit menambahkan kebahagiaan.', love: 'Hari apabila cinta lembut tumbuh. Melaraskan rentak satu sama lain menjadikan jarak yang selesa.', money: 'Imbangan pendapatan dan perbelanjaan adalah bertuah. Bukan sekadar menyimpan — melabur dalam diri anda secara sederhana juga.', work: 'Mengambil peranan pengantara membawa kuasa anda. Satukan beberapa pendapat dengan baik.', people: 'Peranan menghubungkan orang ramai bersinar. Satu kata hati.' },
        warn: 'Jangan paksa diri anda untuk memadankan terlalu banyak — nilaikan langkah anda sendiri juga.',
        tip: 'Teguk perlahan-lahan minuman hangat hari ini dan tenangkan pernafasan anda.'
      },
      rev: {
        kw: ['berat sebelah', 'Ketidaksabaran', 'Lebihan', 'Tidak seimbang'],
        sym: 'Temperance yang terbalik. Bias menyelinap masuk dan fikiran dan badan menjadi tidak seimbang. Petunjuk untuk kembali ke tempat sederhana.',
        now: 'Terlalu banyak kerja, terlalu banyak bermain, terlalu risau... ada yang tidak seimbang? Bawa balik.',
        t: { all: 'Hari apabila emosi berubah secara meluas. Tenangkan nafas anda sebelum bercakap.', love: 'Adakah perasaan anda terlalu panas atau terlalu sejuk? Jadilah diri anda pada saiz sebenar anda.', money: 'Masa apabila anda cenderung untuk berbelanja atau menyimpan. Tetapkan belanjawan dan bahagikannya.', work: 'Kerja berlebihan cenderung menimbulkan keletihan. Rehat dengan sengaja.', people: 'Adakah anda letih kerana terlalu memadankan orang lain? Perasaan anda sendiri juga penting.' },
        warn: 'Ketidakseimbangan dan lebihan.',
        tip: 'Potong satu "berlebihan" hari ini dan berehat lebih awal.'
      }
    },
    {
      id: 15, name: 'Syaitan', en: 'The Devil', elem: 'Bumi', astro: 'Capricorn', glyph: '♑',
      up: {
        kw: ['Lampiran', 'Godaan', 'Ikatan', 'kebijaksanaan'],
        sym: 'Dua sosok yang dirantai dengan Iblis. Rantai itu dikatakan longgar — diikat dengan tangan mereka sendiri supaya tidak terlepas. Temanya ialah melihat keinginan dan pergantungan, dan belajar menggunakannya dengan baik.',
        now: 'Masa untuk melihat apa yang anda ingin berhenti tetapi tidak boleh, dan keterikatan yang anda ingin lepaskan. Walaupun begitu, anda sentiasa bebas.',
        t: { all: 'Hari apabila anda mudah menyerah kepada godaan atau pergantungan. Tonton alkohol, gula-gula dan terlalu banyak masa telefon.', love: 'Keterikatan yang kuat atau sifat memiliki cenderung muncul. Jangan kelirukan cinta dengan kawalan.', money: 'Berhati-hati dengan pembelian impulsif, peminjaman dan tawaran seperti perjudian.', work: 'Jalan lurus melalui jalan mudah atau jalan pintas. Berhati-hati dalam berurusan dengan bos dan pelanggan.', people: 'Jangan terlalu bergantung, jangan biarkan mereka terlalu bergantung. Jaga jarak yang sihat.' },
        warn: 'Dilemparkan oleh keinginan dan kehilangan diri anda yang sebenar.',
        tip: 'Tulis satu "mahu berhenti tetapi tidak boleh" hari ini, dan sediakan satu perkara yang menyeronokkan untuk menggantikannya.'
      },
      rev: {
        kw: ['Lepaskan', 'Mengatasi', 'Kebangkitan', 'Melepaskan'],
        sym: 'Syaitan yang terbalik. Peluang untuk terlepas dari rantaian dan bebas daripada ikatan dan pergantungan. Apa yang anda tidak boleh lepaskan selama ini akhirnya boleh dilepaskan.',
        now: 'Masa untuk dibebaskan dari apa yang mengikat anda. Anda lebih bebas daripada yang anda fikirkan.',
        t: { all: 'Hari untuk melepaskan keterikatan dan berasa lebih ringan. Anda boleh melangkah ke arah diri baharu.', love: 'Terlepas dari ikatan berat, hubungan itu menjadi sihat. Sambungan baharu juga boleh dilakukan.', money: 'Peluang baik untuk mengurangkan perbelanjaan membazir dan membeli-belah bergantung. Menyimpan menjadi menyeronokkan.', work: 'Ketahanan terhadap perkara yang tidak baik akan pudar dan anda boleh menghadapinya secara positif.', people: 'Bebas daripada kekusutan, anda boleh memilih hanya hubungan yang selesa.' },
        warn: 'Pada saat dibebaskan, kekal berjaga-jaga dan lindungi diri anda.',
        tip: 'Nyatakan satu perkara yang anda rasa bersedia untuk melepaskannya, dan beritahu seseorang hari ini.'
      }
    },
    {
      id: 16, name: 'Menara', en: 'The Tower', elem: 'kebakaran', astro: 'Marikh', glyph: '⚡',
      up: {
        kw: ['Runtuh', 'Perubahan mendadak', 'Kebangkitan', 'Kelahiran semula'],
        sym: 'Sebuah menara disambar petir, mahkotanya terbang. Keruntuhan secara tiba-tiba adalah menakutkan, tetapi ia juga merupakan peristiwa yang memecahkan bahagian asas yang tidak stabil dan meninggalkan apa yang nyata.',
        now: 'Peristiwa yang tidak dijangka mungkin menggoyahkan rancangan anda. Apa yang runtuh tidak stabil pada mulanya. Ia adalah peluang untuk membina semula.',
        t: { all: 'Hari apabila perkara yang tidak dijangka berlaku dengan mudah. Jangan panik — semak fakta dahulu dan bertenang.', love: 'Perasaan atau masalah yang tersembunyi mungkin terbongkar. Bina semula hubungan melalui dialog.', money: 'Perbelanjaan atau ulasan mengejut cenderung datang. Semak persiapan anda.', work: 'Masa apabila perubahan tentu saja atau masalah berlaku dengan mudah. Respons yang tenang mewujudkan kepercayaan.', people: 'Masa di mana salah faham timbul. Bercakap jujur mengeratkan ikatan.' },
        warn: 'Jangan panik, dan jangan memutuskan sesuatu berdasarkan emosi yang berlalu.',
        tip: 'Sandarkan dokumen dan data penting hari ini.'
      },
      rev: {
        kw: ['Terhindar', 'Persediaan', 'Keruntuhan kecil', 'Semakan'],
        sym: 'Menara terbalik. Runtuh dielakkan, atau hanya goncangan kecil. Lepaskan perkara lama yang anda pegang dan anda mengelakkan kerosakan besar.',
        now: 'Sebelum keruntuhan besar, tampalkan perkara itu sedikit demi sedikit. Semakan sekarang memudahkannya kemudian.',
        t: { all: 'Jangan terlepas ketidakselesaan kecil; berlakon awal memang bertuah.', love: 'Perbaiki air mata kecil dalam hubungan awal. Luangkan masa untuk bercakap.', money: 'Semak awal sebarang perbelanjaan atau kontrak yang dirasakan berisiko.', work: 'Rujuk dan laporkan awal, sebelum masalah berkembang.', people: 'Membersihkan salah faham kecil lebih awal membawa ketenangan fikiran.' },
        warn: 'Menangguhkan ulasan itu.',
        tip: 'Kosongkan satu perkara yang berada di fikiran anda awal hari ini.'
      }
    },
    {
      id: 17, name: 'Bintang', en: 'The Star', elem: 'Angin', astro: 'Aquarius', glyph: '✦',
      up: {
        kw: ['Harapan', 'Penyembuhan', 'Inspirasi', 'Berharap'],
        sym: 'Di bawah bintang besar yang bersinar di langit malam, seorang wanita telanjang menuangkan air ke bumi. Ia menyatakan harapan yang tenang dan penyembuhan selepas ribut. Keinginan anda telah sampai ke alam semesta.',
        now: 'Terus berharap. Selepas ribut, langit sentiasa cerah. Impian dan hasrat anda sudah mula bergerak.',
        t: { all: 'Hari apabila tanda-tanda terang menunjukkan. Tulis impian dan matlamat anda di atas kertas.', love: 'Tanda menghampiri cinta ideal anda. Buka dan tunjukkan diri anda yang sebenar kepada mereka.', money: 'Masa apabila keinginan menjadi kenyataan dengan mudah. Rancang dengan hati yang positif.', work: 'Hari di mana ilham mudah turun. Catatkan kilatan cerapan.', people: 'Kebaikan anda menyembuhkan orang. Pesona semula jadi anda bersinar.' },
        warn: 'Tidak berpuas hati dengan hanya berharap — ambil tindakan langkah demi langkah.',
        tip: 'Lihatlah ke langit malam atau mainkan lagu kegemaran hari ini dan ucapkan satu hasrat dengan kuat.'
      },
      rev: {
        kw: ['Kekecewaan', 'Berputus asa', 'Kebimbangan', 'Menuntut semula harapan'],
        sym: 'Bintang terbalik. Cahaya harapan telah mendung dan anda hampir berputus asa pada impian. Tetapi bintang itu belum padam. Ingat keinginan anda sekali lagi.',
        now: 'Adakah anda berfikir "ianya mustahil juga"? Nyalakan lagi pelita kecil harapan.',
        t: { all: 'Kebimbangan tentang permukaan masa depan dengan mudah. Menulis perasaan anda menjadikannya lebih ringan.', love: 'Masa apabila jurang antara ideal dan realiti menyusahkan anda. Lihatlah kelebihan mereka.', money: 'Kebimbangan tentang wang masa depan datang dengan mudah. Mula-mula masukkan keadaan semasa anda ke dalam angka.', work: 'Apabila motivasi rendah, tetapkan satu matlamat kecil dan rasai perasaan untuk mencapainya.', people: 'Terlalu banyak mengharapkan membuat kekecewaan lebih besar. Terima perkara seadanya.' },
        warn: 'Putus harapan dan menyalahkan diri sendiri.',
        tip: 'Ingat satu perkara yang anda suka, atau satu tempat yang anda suka, dan beritahu seseorang tentang perkara itu hari ini.'
      }
    },
    {
      id: 18, name: 'Bulan', en: 'The Moon', elem: 'air', astro: 'Pisces', glyph: '☾',
      up: {
        kw: ['Kebimbangan', 'Ilusi', 'Separa sedar', 'Intuisi'],
        sym: 'Jalan di mana dua ekor anjing melolong di bawah cahaya bulan. Malam apabila perkara-perkara ghaib goyah dan kebimbangan atau ilusi timbul dengan mudah. Namun cahaya bulan menerangi alam bawah sedar anda.',
        now: 'Masa apabila kebimbangan yang tidak kelihatan menggegarkan anda. Pisahkan imaginasi daripada realiti dan bersandar pada kata-kata seseorang yang anda percayai.',
        t: { all: 'Hari apabila maklumat dan khabar angin yang samar-samar mengelirukan anda dengan mudah. Tonton andaian dan semak fakta.', love: 'Masa apabila tidak melihat perasaan mereka membuat anda cemas. Jangan simpulkan dengan meneka — semak terus.', money: 'Berhati-hati dengan perbelanjaan tersembunyi dan tawaran wang yang teduh. Berhati-hatilah.', work: 'Masa apabila maklumat menjadi kusut. Jangan langkau pengesahan; simpan perkara penting dalam penulisan.', people: 'Walaupun anda merasakan jarak, ia mungkin tidak nyata. Tanya dengan jelas.' },
        warn: 'Jangan ditelan oleh kebimbangan, dan jangan membuat keputusan besar pada larut malam.',
        tip: 'Sebelum tidur malam ini, ingat tiga perkara baik dari hari ini, kemudian tidur.'
      },
      rev: {
        kw: ['Kabus hilang', 'Kebenaran', 'Lepaskan', 'ketenangan jiwa'],
        sym: 'Bulan terbalik. Kabus kebimbangan hilang dan kebenaran muncul. Apa yang menyesatkan anda menjadi jelas, dan hati anda menjadi tenang.',
        now: 'Masa yang keruh menjadi jelas. Semuanya baik sekarang.',
        t: { all: 'Hari apabila perkara yang tidak jelas menjadi jelas. Maju ke hadapan dengan penuh keyakinan.', love: 'Hubungan yang tidak jelas mungkin menjadi jelas. Bercakap dengan jujur membawa kepada arah yang meyakinkan.', money: 'Gambar penuh perbelanjaan atau kontrak yang tidak diketahui muncul. Masa yang baik untuk mengemas.', work: 'Jawapan kepada apa yang anda ragu-ragu muncul dan menyebelahi anda. Yakinlah.', people: 'Tanda bahawa salah faham jelas dan hati semakin dekat. Kongsi perasaan anda secara jujur.' },
        warn: 'Jangan biarkan kelonggaran membuat anda melangkau pengesahan.',
        tip: 'Ingat satu "Saya bimbang tetapi tidak apa-apa" hari ini dan rendam dalam kelegaan.'
      }
    },
    {
      id: 19, name: 'Matahari', en: 'The Sun', elem: 'kebakaran', astro: 'Matahari', glyph: '☀',
      up: {
        kw: ['Kejayaan', 'kegembiraan', 'Daya hidup', 'Kebenaran'],
        sym: 'Di bawah matahari yang hebat, seorang kanak-kanak menunggang kuda putih dengan gembira. Segala-galanya terungkap — kad yang penuh dengan kegembiraan dan kecergasan yang bersinar.',
        now: 'Hati yang cerah dan positif memanggil nasib. Yakin dan biarkan bersinar anda sendiri.',
        t: { all: 'Tiupan ekor terbaik. Habiskan hari ini dengan ceria dan nasib yang tidak dijangka datang.', love: 'Hari yang diberkati dengan tarikh yang menyeronokkan atau pertemuan baru. Senyuman cerah menggandakan daya tarikan anda.', money: 'Berita wang gembira nampaknya — pendapatan atau hadiah.', work: 'Hari apabila usaha anda diiktiraf dan anda boleh mempersembahkan hasil anda dengan bangga.', people: 'Kecerahan anda menerangi orang di sekeliling anda. Hari apabila populariti berkumpul.' },
        warn: 'Jangan terbawa-bawa dan lupa perhatikan orang di sekeliling anda.',
        tip: 'Rendam di bawah cahaya matahari atau berjalan-jalan sebentar di luar hari ini untuk mengecas semula.'
      },
      rev: {
        kw: ['mendung', 'Penafian diri', 'Kepenatan', 'Menuntut semula kegembiraan'],
        sym: 'Matahari terbalik. Awan menutupi cahaya anda sekarang dan kemudian. Tetapi matahari benar-benar masih ada. Petunjuk untuk mendapatkan semula kilauan anda.',
        now: 'Adakah anda berfikir "seseorang seperti saya"? Ingat cahaya dalam diri anda sekali lagi.',
        t: { all: 'Masa ketika motivasi rendah dan mood tenggelam. Jangan paksa - mulakan dengan apa yang anda suka.', love: 'Masa apabila anda tidak boleh berasa yakin dengan daya tarikan anda. Langkah anda sendiri baik.', money: 'Pandangan optimis adalah terlarang. Semak nombor dengan betul.', work: 'Walaupun pengiktirafan atau pujian tidak seperti yang diharapkan, jangan tergesa-gesa. Keupayaan anda semakin meningkat.', people: 'Jangan terlalu risau tentang mata orang lain; pilih tempat di mana anda boleh menjadi diri anda sendiri.' },
        warn: 'Tidak terlalu yakin atau sebaliknya menafikan diri. Cari keseimbangan.',
        tip: 'Tengok ke langit atau pakai sesuatu yang cerah hari ini untuk menaikkan mood anda.'
      }
    },
    {
      id: 20, name: 'Penghakiman', en: 'Judgement', elem: 'kebakaran', astro: 'Pluto', glyph: '⚜',
      up: {
        kw: ['Kebangkitan', 'Kelahiran semula', 'Selesaikan', 'Panggilan itu'],
        sym: 'Orang ramai bangkit menjawab sangkakala malaikat. Pengalaman lalu disepadukan dengan makna, dan anda terjaga dengan misi baharu. Titik perubahan yang hebat dalam hidup anda.',
        now: 'Imbas kembali masa lalu dan ambil pengajaran daripadanya. Peluang untuk menyedarkan misi anda dan perkara yang anda benar-benar mahu lakukan.',
        t: { all: 'Hari yang baik untuk keputusan penting. Selesaikan masa lalu dan ambil langkah baharu.', love: 'Masa untuk melihat hubungan semula. Gunakan pengalaman lepas ke arah ikatan yang lebih baik.', money: 'Masa yang baik untuk memulakan cara baharu menguruskan wang isi rumah, belajar daripada kesilapan lalu.', work: 'Masa titik perubahan. Peluang untuk mengambil misi atau peranan baharu.', people: 'Hubungan yang lalu mungkin bersambung semula. Menghubungi rakan lama membawa hasil yang baik.' },
        warn: 'Jangan terperangkap dengan masa lalu — lihat ke hadapan.',
        tip: 'Nyatakan satu perkara yang anda mahu ubah dalam hidup anda hari ini.'
      },
      rev: {
        kw: ['Kritikan diri', 'Berlengah-lengah', 'Berpaut pada masa lalu', 'Bersedia untuk mencuba lagi'],
        sym: 'Penghakiman terbalik. Anda terlalu menyalahkan diri sendiri, atau tidak boleh melepaskan kegagalan masa lalu. Masa untuk berhenti menilai apa yang telah berakhir dan memaafkan diri sendiri.',
        now: 'Bertenang terhadap kritikan diri. Masa lalu sudah berakhir. Anda boleh mula semula hari ini.',
        t: { all: 'Masa di mana penyesalan masa lalu terlintas di fikiran anda. Letakkan perhatian anda pada apa yang boleh anda lakukan sekarang.', love: 'Adakah anda mengheret cinta lama atau putus cinta? Tinggalkan ruang untuk pertemuan baru.', money: 'Untuk mengelak daripada mengulangi kesilapan lalu, gunakan pelajaran dan bertenang.', work: 'Jangan berputus asa berkata "sudah terlambat" — mulakan dengan apa yang boleh anda lakukan.', people: 'Lepaskan dendam lama dan hubungan mula bergerak.' },
        warn: 'Terlalu menyalahkan diri sendiri, dan berpaut pada masa lalu.',
        tip: 'Untuk memaafkan diri sendiri, katakan dengan kuat hari ini: "Pada masa itu, itu sahaja yang boleh saya lakukan."'
      }
    },
    {
      id: 21, name: 'Dunia', en: 'The World', elem: 'Bumi', astro: 'Zuhal', glyph: '♁',
      up: {
        kw: ['penyiapan', 'Pencapaian', 'Integrasi', 'Kebebasan'],
        sym: 'Seorang figura menari dalam kalungan laurel. Semua elemen bergabung menjadi satu dan kitaran hebat selesai. Kad di mana usaha anda membuahkan hasil dan dunia anda semakin luas.',
        now: 'Masa apabila kerja panjang selesai. Dengan keyakinan, teruskan ke peringkat seterusnya.',
        t: { all: 'Hari apabila segalanya selesai dan berjaya dengan mudah. Matlamat projek penting dilihat.', love: 'Masa apabila hubungan semakin mendalam dan bergerak ke peringkat seterusnya. Hari yang baik untuk langkah besar — cadangan, bergerak bersama.', money: 'Ganjaran untuk mencapai matlamat mungkin datang. Melabur dalam perjalanan atau pembelajaran juga bertuah.', work: 'Hari apabila satu kerja terbentuk dan menutup satu bab. Fikirkan langkah seterusnya.', people: 'Anda boleh bertemu orang dengan pandangan yang luas, dan dunia anda semakin luas.' },
        warn: 'Jangan berhenti belajar kerana berpuas hati dengan penyelesaian.',
        tip: 'Lihat kembali apa yang telah anda capai dan berikan diri anda ganjaran hari ini.'
      },
      rev: {
        kw: ['Belum selesai', 'Stagnasi', 'Luaskan pandangan anda', 'Satu tolak lagi'],
        sym: 'Dunia terbalik. Hampir selesai, tetapi hanya satu langkah. Luaskan pandangan anda dan tukar sudut anda, dan jalan untuk selesai muncul.',
        now: 'Matlamat sudah di depan mata. Jangan tergesa-gesa — selesaikan bahagian yang tinggal dengan berhati-hati.',
        t: { all: 'Penyiapan hampir tetapi penamat menjadi ceroboh. Lakukan pemeriksaan akhir dengan betul.', love: 'Masa apabila hampir-hampir timbul dalam hubungan. Lihatlah mereka dengan hati yang luas.', money: 'Pastikan perbelanjaan besar sederhana. Semak semula rancangan itu.', work: 'Periksa dengan teliti bahawa kerja penutupan tidak mempunyai jurang.', people: 'Melebarkan pandangan anda menjadikan anda lebih baik dalam memilih dan mengekalkan orang.' },
        warn: 'Ketidaksabaran dan kemasan yang ceroboh.',
        tip: 'Selesaikan satu perkara yang dihentikan "selangkah lagi" hari ini.'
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
  function dirLabel(rev) { return rev ? 'Terbalik' : 'tegak'; }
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
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('Nombor berturut-turut (' + nums.join(' · ') + ') — cerita bergerak pantas dan kesimpulannya sudah dekat.');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? 'Ketiga-tiga sekata — alirannya menuju kestabilan dan ketenteraman.' : 'Ketiga-tiga ganjil — tenaga perubahan dan gerakan adalah kuat.');
    if (nums.indexOf(0) >= 0) out.push('Includes The Fool (0) — benih permulaan baru datang bersama.');
    if (nums.indexOf(10) >= 0) out.push('Termasuk Wheel of Fortune (10) — arus titik pusing sedang dimainkan.');
    if (nums.indexOf(21) >= 0) out.push('Includes The World (21) — penyempurnaan dan pemenuhan kitaran datang bersamanya.');
    if (!out.length) out.push('Nombor ' + nums.join(' · ') + ' — setiap kad bernombor menyimpan bakinya di tempatnya sendiri.');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = 'Aliran yang bermula dengan [' + c1.card.name + ' ' + dirLabel(c1.rev) + '] dalam kedudukan Dahulu, kini di [' + c2.card.name + ' ' + dirLabel(c2.rev) + '] — tenaga teras "' + s2.kw[0] + '" — menuju ke Masa Depan ke arah [' + c3.card.name + ' ' + dirLabel(c3.rev) + '] — tenaga teras "' + s3.kw[0] + '] — perkataan "' + s1.kw[0] + '"adalah kunci dari masa lalu; pusat sekarang ialah "' + s2.kw[0] + '", dan nasihat di hadapan ialah "' + s3.kw[0] + '".';
    var dirTxt;
    if (revCount === 0) dirTxt = 'Ketiga-tiga tegak — masa apabila tenaga mengalir keluar dengan baik. Keputusan dan tindakan mengikut agak lancar.';
    else if (revCount === 3) dirTxt = 'Ketiga-tiga terbalik — masa apabila aliran bertukar ke dalam. Perlahankan dan letakkan tenaga anda untuk menyusun dan membina semula.';
    else if (revCount === 1) dirTxt = 'tegak ' + upCount + ' · 1 terbalik — aliran utama lancar. Hanya berhenti sebentar untuk menyemak kedudukan (atau topik) kad terbalik.';
    else dirTxt = '1 tegak · 2 terbalik — aliran brek. Daripada meneruskan, letakkan arah dan perasaan anda terlebih dahulu.';
    var elemTxt;
    if (es.allSame) elemTxt = 'Ketiga-tiga berkongsi ' + es.top + ' unsur (' + ELEM[es.top].txt + '). Satu daya tertumpu dalam satu arah - ' + es.top + 'Lukiskan kekuatannya, dan jika ia melampaui batas, bawa unsur-unsur lain menjadi seimbang.';
    else if (es.order.length === 2) elemTxt = es.top + ' elemen membawa dengan ' + es.cnt[es.top] + ' kad, manakala ' + es.second + ' menambah satu kad untuk mengimbangi. ' + es.top + ' (' + ELEM[es.top].txt + ') ialah aliran pusat, dan ' + es.second + ' (' + ELEM[es.second].txt + ') mengisi apa yang tiada.';
    else elemTxt = 'Ketiga-tiganya tersebar ' + es.order.join(' · ') + ' elemen. Dengan beberapa elemen bergerak serentak, adalah penting untuk tidak tamak dan menetapkan satu keutamaan.';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + ' kad · ' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '[' + c3.card.name + ' ' + dirLabel(c3.rev) + '] ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '[' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '] ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '"' + s1.kw[0] + '" → "' + s2.kw[0] + '" → "' + s3.kw[0] + '"dalam susunan itu. ' + tp.label + ' tema condong ke arah ' + (revCount <= 1 ? 'maju dan menuai' : 'semakan dan pemulihan') + '.';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return 'Dipilih <b>3 / 3</b> — mendedahkan kad…';
    var q = topicById(state.topic).q;
    return 'Soalan: <b>' + esc(q) + '</b><br>Dipilih <b>' + n + ' / 3</b> · ' + (n + 1) + ' kedudukan kad: <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + ' kad" ' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + ' kad · ' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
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
    h += '<p class="tr-meta">' + (idx + 1) + ' kad · ' + POS[idx].name + ' · ' + ROMAN[c.id] + ' ' + esc(c.en) + ' · Elemen: ' + esc(c.elem) + ' · Planet yang memerintah: ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 Bacaan mendalam bagi simbol</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 Digunakan pada situasi anda sekarang</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + ' membaca</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ Berhati-hati untuk</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ Nasihat praktikal</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>Lihat bacaan untuk tema lain juga (Keseluruhan · Cinta · Wang · Kerja · Perhubungan)</ringkasan><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">BACAAN 3 KAD · ' + esc(combined.topic.label) + '</span>';
    h += '<h3>Bacaan gabungan tiga kad</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 Aliran tenaga merentas tiga kad</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 Gabungan elemen</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 Corak nombor</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 Imbangan tegak dan terbalik</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + ' keputusan</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ Perkara yang perlu anda lakukan sekarang</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ Perkara yang perlu dielakkan</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 Warna & masa bertuah hari ini</b><p>Unsur bertuah <b>' + esc(combined.luck.elem) + '</b> — warna <b>' + esc(combined.luck.color) + '</b> · masa <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">Tarot bacaan adalah untuk hiburan dan rujukan. Untuk keputusan besar, bergantung pada pakar atau pertimbangan anda sendiri.</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 3-Kad Anda Tarot Sebarkan <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">Soalan: ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">Bacaan mendalam bagi setiap kad</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 Lukis semula</button><button type="button" data-tr-action="share">📋 Salin & kongsi hasil</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 Hongwol Saju DayLuck · 3-Kad Tarot Spread [' + combined.topic.label + ']');
    lines.push('soalan: ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + ' kad · ' + POS[i].name + ' — ' + p.card.name + ' (' + dirLabel(p.rev) + ') / ' + s.kw.join(', '));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— Keputusan: ' + combined.oneLine);
    lines.push('✅ Wajib buat: ' + combined.must);
    lines.push('⚠️ Perkara yang perlu dielakkan: ' + combined.avoid);
    lines.push(' ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/ms/#tarot');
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
    if (typeof G.save === 'function') { try { G.save('Tarot · ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? ' ' : ''); }).join(' → ') + ' · ' + side(state.picked[2]).kw[0]); } catch (e) { } }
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
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = '';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('', text); }, function () { showModal('', text); });
    } else showModal('', text);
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
