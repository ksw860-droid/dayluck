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
    { id: 'husky', name: 'Husky Siberia', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: 'Sahabat yang bisa diandalkan, menyembunyikan kesetiaan di balik mata yang tajam',
      pros: ['Kesetiaan mendalam: begitu kamu membuka hati, mereka kamu jaga di sisimu sampai akhir', 'Kecerdikan dan pertimbangan untuk menemukan jalan bahkan di atas es', 'Keberanian yang membuat matamu makin jernih makin sulit keadaannya'],
      twist: 'Kebalikan dari kesan dingin — si manis yang ekornya tak berhenti bergoyang di depan orang yang dicintainya', match: 'Golden Retriever', caution: 'Rubah Fennec',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'Serigala', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: 'Karisma yang tenang dan berkehendak kuat. Setia sampai akhir pada kelompoknya sendiri',
      pros: ['Kepemimpinan sunyi yang membaca arah sebelum kawanan', 'Penilaian tenang yang melihat aliran alih-alih berdiri di tengah', 'Menyimpan lama hubungan yang dibangun dengan hati-hati'],
      twist: 'Menyukai waktu sendiri, namun menunggu suara kawan lebih dari siapa pun', match: 'Akita', caution: 'Rubah Merah',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'Golden Retriever', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'Pesona seperti matahari yang melembutkan udara hanya dengan kehadirannya',
      pros: ['Kehangatan yang membuat orang asing pun santai secara alami', 'Kepedulian yang tak bisa membiarkan siapa pun dalam kesusahan', 'Hati lugas yang memperhatikan kebahagiaan kecil dan merayakannya'],
      twist: 'Lembut pada semua orang, tapi diam-diam paling posesif', match: 'Shiba Inu', caution: 'Macan Kumbang',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'Rubah Fennec', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: 'Strategawan kecil yang telinga besarnya tak pernah melewatkan peluang',
      pros: ['Pendengaran halus yang menyimak saksama dan selalu selangkah di depan', 'Kesenjangan antara badan mungil dan keputusan berani', 'Pesona polos dan kecerdikan yang membuat orang nyaman'],
      twist: 'Terlihat santai, tapi sebenarnya menghitung masa depan dengan cermat', match: 'Pomeranian', caution: 'Singa',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: 'Shiba Inu', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: 'Pasangan bangga yang menjaga ritmenya sendiri',
      pros: ['Kekuatan batin yang menghargai keyakinan pribadi di atas persetujuan orang', 'Ketenangan yang mengenal kebersihan dan kesederhanaan', 'Kesetiaan yang tak goyah sekali diputuskan'],
      twist: 'Dingin di luar, tapi tsundere yang entah bagaimana sudah berada di sisi orang yang disukainya', match: 'Golden Retriever', caution: 'Macan Kumbang',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'Macan Kumbang', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: 'Keindahan penyendiri yang melebur ke dalam gelap. Sekali memutuskan, tak ada yang bisa menghentikannya',
      pros: ['Fokus luar biasa saat diarahkan ke satu titik', 'Keberanian membuka jalan yang tak dilalui siapa pun, sendirian', 'Pesona misterius yang terasa lewat kehadiran, bukan kata'],
      twist: 'Sulit didekati, tapi menempel mengejutkan di depan orang yang dipercaya', match: 'Singa Putih', caution: 'Shiba Inu',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'Macan Tutul Salju', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: 'Keindahan mulia yang hidup di pegunungan bersalju. Diam-diam, tapi pasti, membidik sasaran',
      pros: ['Mata strategawan yang mengamati keadaan dari tempat tinggi', 'Keluwesan tersembunyi di dalam ketenangan', 'Kebaikan yang begitu setia hingga nyaris canggung'],
      twist: 'Terlihat dingin, tapi sebenarnya paling kesepian', match: 'Rubah Arktik', caution: 'Macan Kumbang',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'Kucing Maine Coon', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: 'Kehadiran yang bisa diandalkan dengan wibawa besar dan hati luas',
      pros: ['Tenang berwibawa, dan dermawan', 'Peduli dan melindungi yang lemah', 'Berpikiran terbuka hingga tak mengurus hal remeh'],
      twist: 'Di balik wajah raja yang dingin, menanti keluarga pulang dengan tak sabar', match: 'Kucing Persia', caution: 'Cheetah',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'Rubah Arktik', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: 'Pencari yang luar biasa halus muncul dari padang salju putih',
      pros: ['Kepekaan dan pengamatan halus yang bersinar di tempat sunyi', 'Rasa ingin tahu untuk menggali satu hal dalam-dalam', 'Jiwa lentur yang tak mau kalah oleh dingin'],
      twist: 'Tampak tak terjangkau, tapi melesat dengan gembira polos di depan yang dicintainya', match: 'Macan Tutul Salju', caution: 'Singa',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'Berang-berang', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: 'Penyembuh ceria yang berputar-putar di air',
      pros: ['Kelucuan alami yang melunakkan ruangan', 'Kerja sama yang menggandeng teman dan menikmati hal bersama', 'Rasa ingin tahu tanpa batas dan dorongan melompat ke apa pun'],
      twist: 'Selalu terlihat ceria, tapi ingin menggenggam tangan seseorang saat cemas', match: 'Anjing Laut Harpa', caution: 'Elang',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'Panda Merah', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'Perfeksionis berdarah panas yang tak terduga dari bulunya yang mengembang',
      pros: ['Gairah dan ketelitian untuk yang dicintainya', 'Ketenangan ritme sendiri saat tidur siang di pepohonan', 'Pesona agak konyol yang membuat yang melihatnya tersenyum'],
      twist: 'Santai, tapi bekerja lebih keras dari siapa pun untuk yang dicintainya', match: 'Tanuki', caution: 'Beruang Hitam Asia',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'Capybara', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: 'Ahli penyembuhan seperti mata air, tak tergoyahkan apa pun',
      pros: ['Toleransi luar biasa yang bisa hidup damai dengan siapa pun', 'Kestabilan yang menjaga ritmenya bahkan saat dikejar', 'Kehadiran yang menenangkan ruangan hanya dengan berada dekat'],
      twist: 'Terlihat santai, tapi membaca perasaan orang lain sampai detail', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'Macan Benggala', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'Kehadiran dominan yang membuat semua menoleh hanya dengan satu auman',
      pros: ['Dorongan luar biasa yang menerjang maju sekali memutuskan', 'Keberanian dan pesona saat dibutuhkan', 'Rasa kewajiban kuat untuk melindungi kawan dari bahaya'],
      twist: 'Terlihat kuat, tapi meminta kasih sayang dengan patut saat menginginkannya', match: 'Singa', caution: 'Serigala',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'Border Collie', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: 'Cerdik sekali, dan penjaga yang agak perfeksionis',
      pros: ['Meramalkan apa yang dirasakan orang dan bergerak sigap', 'Pemecahan masalah yang menemukan cara terbaik dalam situasi apa pun', 'Terlihat mudah bosan, tapi sebenarnya sangat tulus'],
      twist: 'Selalu tampak bertenaga penuh, tapi kadang ingin bersandar pada seseorang', match: 'Golden Retriever', caution: 'Macan Kumbang',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'Singa', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: 'Gaya dan keberanian pantas singgasana. Akan melakukan apa saja untuk kawan',
      pros: ['Kehadiran yang memerintah dan sifat pemimpin yang menyeret semua orang ikut', 'Bangga dan menepati kata', 'Skala untuk tak pernah menyerah pada mimpi besar'],
      twist: 'Kuat dan keren, tapi wajahnya melunak saat dipuji', match: 'Singa Putih', caution: 'Serigala',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'Cheetah', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: 'Penantang gagah, elok, dan berdisiplin yang membelah angin',
      pros: ['Kecepatan dan eksekusi yang berlari lurus ke tujuan', 'Selera halus dan gaya yang kuat', 'Mentalitas yang mengubah rivalitas menjadi energi'],
      twist: 'Terlihat percaya diri, tapi lebih gugup dari siapa pun sebelum pertandingan besar', match: 'Macan Kumbang', caution: 'Capybara',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'Alpaka', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'Kelembutan meleleh seperti awan mengembang',
      pros: ['Rasa aman halus yang diam-diam membalut hati', 'Sifat damai dan lembut yang tak menyukai konflik', 'Juga diam-diam menyimpan inti keras kepala yang kuat'],
      twist: 'Terlihat santai, tapi sekali memutuskan, keras kepala yang tak mau bergeser', match: 'Domba', caution: 'Singa',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'Kucing Persia', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: 'Mulia seperti bangsawan, kehadiran menawan yang dipuja diam-diam',
      pros: ['Sopan santun berkelas dan selera halus', 'Mata sunyi seperti orang yang membaca hati', 'Sekali lekat, si manis yang menempel ke mana pun kamu pergi'],
      twist: 'Bersikap dingin, tapi sebenarnya paling kesepian', match: 'Kucing Maine Coon', caution: 'Cheetah',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'Elang', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: 'Raja dengan visi dan ketegasan luar biasa, mengintai mangsa dari langit',
      pros: ['Pandangan gambaran besar yang mengamati segalanya dari ketinggian', 'Ketegasan tajam yang tak goyah sekali memutuskan', 'Jiwa tangguh yang juga bertahan dalam kesendirian'],
      twist: 'Terlihat keren dan jauh, tapi menginginkan kebahagiaan kawan lebih dari siapa pun', match: 'Alap-alap', caution: 'Capybara',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'Anjing Laut Harpa', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'Penghuni salju dengan mata bulat penuh kenyamanan meleleh',
      pros: ['Pesona bulat dan lembut yang menyembuhkan yang melihatnya', 'Ritme santai yang cocok di mana saja', 'Kelembutan yang begitu lembut hingga membuat menangis'],
      twist: 'Terlihat melamun, tapi lebih peka pada rasa sakit orang lain dari siapa pun', match: 'Berang-berang', caution: 'Elang',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'Rusa', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: 'Elok seperti peri hutan, dengan kekuatan tersembunyi yang menyentuh',
      pros: ['Keindahan ramping dan kelincahan', 'Waspada awalnya, tapi setia pada yang dipercaya', 'Sikap lembut yang menyatu alami di tempat mana pun'],
      twist: 'Terlihat penurut, tapi berkehendak kuat menakjubkan', match: 'Kelinci', caution: 'Macan Benggala',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'Panda', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: 'Keseimbangan sempurna hitam dan putih. Kenyamanan alami yang membuat bahagia hanya dengan melihat',
      pros: ['Aura yang begitu dicintai hingga apa pun terasa bisa dimaafkan', 'Jenius menikmati kebahagiaan — makan dan tidur', 'Pencinta damai yang tak menyukai konflik'],
      twist: 'Terlihat santai, tapi menuntaskan saat penting', match: 'Capybara', caution: 'Cheetah',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'Corgi', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: 'Kepercayaan diri besar di kaki pendek. Pemimpin penerjang yang menerjang ke pelukanmu dengan senyum manis',
      pros: ['Cerah dan ramah — cepat dekat dengan siapa pun', 'Keberanian yang tak menyusut walau di badan mungil', 'Pesona agak riang'],
      twist: 'Selalu tersenyum, tapi diam-diam tak mau kalah dan bekerja keras', match: 'Shiba Inu', caution: 'Macan Kumbang',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'Beruang Hitam Asia', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: 'Sekutu hutan yang mantap. Biasanya tenang, tapi serius soal yang dilindungi',
      pros: ['Cinta kuat dan melindungi untuk keluarga dan kawan', 'Sedalam hutan, menampung rasa sakit orang lain', 'Keberanian dan kekuatan saat dibutuhkan'],
      twist: 'Terlihat santai, tapi punya hati yang sangat halus', match: 'Beruang Kutub', caution: 'Serigala',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'Burung Hantu Elang', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: 'Filsuf terpelajar yang menyalakan kebijaksanaan dalam sunyi malam',
      pros: ['Kecerdasan mendalam yang melihat inti segala sesuatu', 'Menyukai jam malam untuk berpikir sendiri', 'Pendengar baik yang membalut kepedulian orang lain'],
      twist: 'Terlihat tenang, tapi canggung mengejutkan', match: 'Kura-kura', caution: 'Cheetah',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'Lumba-lumba', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: 'Yang populer berenang bebas di laut, cerdas sekaligus cerah',
      pros: ['Keterampilan sosial yang terhubung dengan siapa pun seketika', 'Rasa ingin tahu intelektual dan belajar cepat', 'Kebaikan yang ikut bergembira atas kegembiraan orang seperti miliknya sendiri'],
      twist: 'Selalu cerah dan populer, tapi juga perlu waktu sendiri', match: 'Penguin', caution: 'Elang',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'Koala', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: 'Penyembuh lembut pencinta damai yang tidur siang di pepohonan',
      pros: ['Rasa waktu yang santai yang melonggarkan semua orang di sekitar', 'Ketenangan ritme sendiri yang menjaga jarak sehat dari stres', 'Jujur dan dicintai semua orang, persis seperti tampaknya'],
      twist: 'Terlihat malas, tapi menyerap diri luar biasa pada yang dicintainya', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'Penguin', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: 'Berjalan terhuyung di es, tapi pembangun tim penuh kasih sayang',
      pros: ['Menghargai kawan — ikatan tak tergoyahkan dan kerja sama', 'Keluwesan beradaptasi dengan lingkungan apa pun', 'Serius, tulus, dan agak canggung'],
      twist: 'Terlihat penuh pesona, tapi sebenarnya tegas soal sopan santun dan batas', match: 'Lumba-lumba', caution: 'Serigala',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'Kelinci', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'Telinga mengembang yang menangkap kabar dari entah mana — ahli dicintai',
      pros: ['Antena halus yang memperhatikan bahkan perubahan kecil', 'Kekuatan menenangkan semua orang dengan gerakan menggemaskan', 'Ketangkasan dan kekuatan lompat luar biasa'],
      twist: 'Terlihat lembut, tapi berkehendak kuat dan tak mau kalah', match: 'Rusa', caution: 'Macan Benggala',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'Pug', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'Wajah berkerut dengan pesona yang membuat ketagihan. Pembuat suasana yang membuat semua tersenyum',
      pros: ['Kelucuan unik yang membuat tersenyum hanya dengan melihat', 'Keterampilan sosial yang duduk alami di pusat keramaian', 'Pencinta makanan yang peka pada yang lezat'],
      twist: 'Selalu terlihat mengantuk, tapi lebih peka pada perasaan dari siapa pun', match: 'Pomeranian', caution: 'Singa',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'Pomeranian', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'Idola ceria yang terbungkus bulu seperti awan mengembang',
      pros: ['Cerah dan lincah — pembuat suasana yang mengisi energi semua di sekitar', 'Si manis yang menyebarkan pesona dengan badan mungil', 'Keterampilan sosial berteman dengan siapa pun cepat'],
      twist: 'Terlihat manis, tapi bangga dan tak mau kalah', match: 'Rubah Fennec', caution: 'Macan Kumbang',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'Bichon Frise', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: 'Si manja dengan kelucuan seperti permen kapas',
      pros: ['Kekuatan pesona mengembang yang melelehkan semua di sekitar', 'Suka bersama orang — sifat penuh kasih yang mendalam', 'Cerah dan cepat pulih'],
      twist: 'Terlihat hanya manis, tapi mampu dengan selera kuat', match: 'Pomeranian', caution: 'Macan Kumbang',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'Samoyed', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: 'Senyum putih tulus sebagai ciri khas. Malaikat salju yang berada di sisi siapa pun',
      pros: ['Kekuatan mencerahkan ruangan dengan senyum yang tak pernah pudar', 'Pengabdian yang condong ke samping orang dan menghargai keluarga', 'Lembut dan baik hati, persis seperti tampaknya'],
      twist: 'Di balik senyum, sebenarnya cenderung menyimpan kekhawatiran sendiri', match: 'Beruang Kutub', caution: 'Macan Kumbang',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'Rubah Merah', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'Si nakal berbulu oranye dengan banyak kecerdikan dan pesona',
      pros: ['Kecerdikan dan ketajaman yang tak pernah melewatkan peluang', 'Pesona agak misterius dan memikat', 'Fokus begitu kuat hingga mendekati kelicikan'],
      twist: 'Terlihat nakal, tapi sebenarnya lebih memikirkan orang lain dari siapa pun', match: 'Tanuki', caution: 'Singa',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'Macan Putih', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: 'Keindahan mulia dan jauh bersinar terang dalam bulu putih',
      pros: ['Keanggunan dan kehadiran yang menjaga orang lain tetap berjarak', 'Fokus tajam yang tak pernah membiarkan sasaran lolos', 'Hati penyendiri yang tak mau membengkokkan keyakinannya'],
      twist: 'Terlihat dingin, tapi manis tak terbatas pada yang dipercaya', match: 'Singa', caution: 'Serigala',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'Russian Blue', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: 'Bangsawan misterius dan lembut dengan cahaya sunyi di bulu perak',
      pros: ['Sikap tenang, teduh, dan udara halus', 'Agak waspada — hati-hati soal pada siapa membuka diri', 'Sekali lekat, diam-diam tetap dekat dengan setia'],
      twist: 'Terlihat dingin, tapi diam-diam menyimpan keinginan dimanja', match: 'Kucing Persia', caution: 'Cheetah',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'Scottish Fold', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: 'Telinga terlipat yang lucu — gumpalan kenyamanan yang lembut dan santai',
      pros: ['Menyembuhkan yang melihat dengan mata bulat dan pose santai', 'Pandai bergabung dalam kelompok — ringan dan kooperatif', 'Pandai bersantai di tempat sunyi'],
      twist: 'Terlihat lembut, tapi cukup teliti dalam jalan sendiri', match: 'Kucing Persia', caution: 'Serigala',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: 'Kucing Oren Belang', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'Pesona setebal itu hingga menggemaskan. Favorit dermawan yang dicintai semua',
      pros: ['Karakter endearing dan ramah', 'Berani, tak tahu malu, agak berhati besar', 'Suka makan — ahli menikmati kebahagiaan'],
      twist: 'Terlihat santai, tapi tajam dalam mengamati', match: 'Shiba Inu', caution: 'Cheetah',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: 'Babi Hoki', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'Dewa keberuntungan yang dicintai semua. Memanggil kebahagiaan dengan senyum dan makanan',
      pros: ['Penuh pesona — mencerahkan ruangan hanya dengan berada di sana', 'Pencinta makanan yang tahu luar-dalam soal yang lezat', 'Tak tahu malu dan tanpa beban — optimis yang ceria'],
      twist: 'Terlihat santai, tapi punya rasa uang yang mantap', match: 'Panda', caution: 'Serigala',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'Quokka', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: 'Senyum paling bahagia di dunia. Malaikat yang melelehkan hati',
      pros: ['Pesona polos yang tersenyum tanpa pertahanan pada siapa pun', 'Ingin tahu, cepat melompat ke hal baru', 'Fotogenik dan sangat menggemaskan'],
      twist: 'Selalu tersenyum, tapi peka dan kesepian', match: 'Koala', caution: 'Serigala',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'Meerkat', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'Tim pengawas dengan kerja sama luar biasa dan sifat kepo',
      pros: ['Rasa kewajiban yang selalu mengawasi keselamatan kawan', 'Mata pengamatan tajam yang memindai dari sikap tegak', 'Ikatan kuat yang menghargai keluarga dan tim'],
      twist: 'Tegang mengawasi semua orang, tapi sebenarnya hanya ingin merasa aman', match: 'Tanuki', caution: 'Elang',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'Tanuki', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: 'Mudah percaya dan mudah ditipu — favorit kampung yang polos',
      pros: ['Hati polos yang memercayai orang, dan toleransi hangat', 'Kekuatan menenangkan ruangan dengan sikap santai', 'Praktis mengejutkan, dengan banyak kebijaksanaan hidup'],
      twist: 'Terlihat santai, tapi lebih peka pada rasa sakit orang lain dari siapa pun', match: 'Rakun', caution: 'Serigala',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'Rakun', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'Pencinta makanan yang nakal. Tuan rapi yang menangani apa pun dengan bersih',
      pros: ['Tangan gesit yang mengerjakan apa pun dengan rapi', 'Ingin tahu, menantang hal baru satu demi satu', 'Sifat agak jenaka yang mencerahkan ruangan'],
      twist: 'Terlihat jenaka, tapi sangat peka dan pekerja keras', match: 'Tanuki', caution: 'Singa',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'Tupai', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: 'Pekerja kecil yang rajin mengumpulkan kacang',
      pros: ['Kemantapan yang pandai menabung sedikit demi sedikit', 'Bergerak gesit dengan banyak pesona dan kelincahan', 'Manajemen krisis mantap, tak pernah tergelincir'],
      twist: 'Sesibuk apa pun, sebenarnya suka secangkir teh yang pelan', match: 'Kelinci', caution: 'Serigala',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'Beruang Kutub', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: 'Berdiri di tanah ber-es — putih tulus, toleransi berhati besar',
      pros: ['Besar dan lembut — rasa aman karena dilindungi', 'Kesabaran yang tak mau kalah dari lingkungan keras', 'Berpikiran terbuka dan tak rewel soal detail'],
      twist: 'Terlihat besar dan tangguh, tapi sebenarnya bayi besar', match: 'Samoyed', caution: 'Singa',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: 'Kuda', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: 'Pembuat suasana kebebasan dan gairah yang berpacu melintasi daratan',
      pros: ['Dorongan maju kuat, penuh aksi', 'Karisma energik yang menarik orang ikut', 'Lugas dan tulus — menyegarkan'],
      twist: 'Terlihat seperti jiwa bebas, tapi benar-benar berbakti pada yang dicintainya', match: 'Lumba-lumba', caution: 'Kura-kura',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'Domba', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'Lembut seperti bulu mengembang — jiwa lembut yang dicintai semua',
      pros: ['Lembut dan baik hati, tak menyukai konflik', 'Kerja sama yang menunjukkan kekuatannya bersama kawan', 'Pesona agak cemas'],
      twist: 'Terlihat penurut, tapi mencengkeram kuat pada yang dicintainya', match: 'Alpaka', caution: 'Singa',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'Alap-alap', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: 'Bintang kecepatan dengan pukulan sekali habis, menyelam di 300 km/jam',
      pros: ['Ketegasan dan kecepatan menerjang lurus tanpa ragu', 'Mata tajam yang menilai mangsa dari tempat tinggi', 'Fokus tinggi dan estetika keren'],
      twist: 'Berpose keren, tapi jenaka di depan kawan', match: 'Elang', caution: 'Capybara',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'Merak', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: 'Bintang menawan dan bangga yang membentangkan bulunya untuk memukau',
      pros: ['Aura menawan dan selera yang mencuri perhatian', 'Daya tampil yang bersinar lebih terang saat dipuji', 'Kebanggaan tinggi dan pandai berekspresi'],
      twist: 'Terlihat penuh percaya diri, tapi kempis tanpa pujian', match: 'Flamingo', caution: 'Serigala',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'Flamingo', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'Berdiri di kaki merah muda panjang — anggun dan bergaya, bunga dari kawanan',
      pros: ['Suka hidup berkelompok — sosial dan cerah', 'Gaya anggun dan selera luar biasa', 'Keseimbangan berdiri satu kaki = ketangkasan'],
      twist: 'Bergaya dan menawan, tapi teman peduli yang memikirkan orang lain', match: 'Merak', caution: 'Serigala',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'Bebek', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'Mendayung di air tenang — santai dan dicintai, seorang penyembuh',
      pros: ['Ringan dan kooperatif dengan siapa pun', 'Tenang di atas air, tapi mendayung keras di bawah — pekerja keras', 'Pesona agak linglung'],
      twist: 'Terlihat santai, tapi mampu dan berkehendak kuat', match: 'Penguin', caution: 'Singa',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'Nuri', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'Pembuat suasana lincah yang mencerahkan ruangan dengan bulu warna-warni dan celotehan',
      pros: ['Pembicara baik yang mencerahkan sekitarnya', 'Belajar gaya meniru yang menghafal kata persis', 'Pesona warna-warni dan individualistis'],
      twist: 'Terlihat banyak bicara, tapi juga menghargai waktu berpikir sendiri', match: 'Merak', caution: 'Serigala',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'Kura-kura', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'Lambat tapi tak pernah mundur selangkah. Simbol panjang umur dan kebijaksanaan',
      pros: ['Kestabilan yang tak pernah terburu-buru atau panik, menjaga ritmenya', 'Kebijaksanaan tenang yang berpikir jangka panjang', 'Ritme sendiri sampai taraf keras kepala'],
      twist: 'Terlihat lambat, tapi kekuatannya di garis akhir terjamin', match: 'Capybara', caution: 'Cheetah',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'Paus Orca', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: 'Disebut raja laut — bangsawan hitam-putih penuh kecerdasan dan karisma',
      pros: ['Kecerdasan tinggi dan sosialitas yang berburu bersama', 'Penilaian tegas dan jelas', 'Karisma yang memimpin kawanan'],
      twist: 'Raja laut yang keren pun jenaka di depan kawan', match: 'Lumba-lumba', caution: 'Serigala',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'Anjing Laut Berbulu', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: 'Anak gesit dan ingin tahu yang bergerak bebas antara laut dan darat',
      pros: ['Sisi cerdas dan praktis yang memutar bola di hidungnya', 'Dorongan jiwa bebas berenang sigap di laut', 'Sebundel gerakan memikat'],
      twist: 'Terlihat ceria, tapi bayi besar yang kesepian', match: 'Berang-berang', caution: 'Elang',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'Singa Putih', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: 'Raja bangsawan seperti bayangan dengan surai putih berkibar',
      pros: ['Kehadiran mengagumkan dan sikap pemimpin', 'Bangga dan kuat mempertahankan keyakinan', 'Hati hangat yang melindungi kawan'],
      twist: 'Kuat dan gagah, tapi paling kesepian dan mendambakan kasih', match: 'Singa', caution: 'Serigala',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'Macan Siberia', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: 'Macan terkuat dalam sejarah, menguasai dingin yang getir',
      pros: ['Ketangguhan dan vitalitas luar biasa melawan salju lebat', 'Kemandirian menjaga wilayah luas sendirian', 'Kegigihan tak kenal lelah yang tak membiarkan mangsa lolos'],
      twist: 'Bahkan binatang tak kenal takut pun menempel mengejutkan di depan kawan', match: 'Macan Putih', caution: 'Serigala',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: 'Akita', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: 'Terkenal sebagai Hachiko — anjing Jepang berwibawa penuh kesetiaan',
      pros: ['Kesetiaan mendalam yang mengabdi pada tuan pilihan seumur hidup', 'Sikap mantap, tenang, dan berwibawa', 'Keberanian dan kewajiban melindungi keluarga'],
      twist: 'Terlihat keren dan pendiam, tapi sangat penyayang dan ingin dimanja', match: 'Shiba Inu', caution: 'Macan Kumbang',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'Yak', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: 'Pekerja tangguh dan lembut yang menahan dingin dataran tinggi',
      pros: ['Kesabaran dan stamina untuk berdiri teguh di lingkungan apa pun', 'Pengabdian bekerja diam-diam untuk orang lain', 'Ringan dan tak menyukai konflik'],
      twist: 'Terlihat lamban, tapi sangat halus dan baik hati', match: 'Domba', caution: 'Singa',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: 'Angsa', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: 'Meluncur anggun di danau — simbol keindahan halus',
      pros: ['Gerakan anggun dan keindahan elok', 'Pekerja keras yang mendayung kencang di bawah permukaan', 'Setia, menghargai ikatan sekali terbentuk'],
      twist: 'Terlihat anggun, tapi bekerja lebih keras di bawah air dari siapa pun', match: 'Merak', caution: 'Serigala',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'Axolotl', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'Insang mengembang penuh pesona — penyembuh seperti anak abadi',
      pros: ['Kelucuan aneh yang membuat tersenyum hanya dengan melihat', 'Hati polos yang tak pernah lupa keajaiban kanak-kanak', 'Rasa ingin tahu yang tertarik pada segalanya'],
      twist: 'Terlihat polos, tapi punya ketangguhan untuk tumbuh kembali penuh', match: 'Kelinci', caution: 'Elang',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'Chinchilla', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: 'Bulu terlembut di dunia — putri kecil yang rapi',
      pros: ['Hati yang lembut dan halus seperti bulunya', 'Suka kebersihan, merapikan diri dengan mandi debu', 'Gesit, melompat-lompat di tempat tinggi'],
      twist: 'Dihargai seperti putri, tapi sebenarnya sabar', match: 'Kelinci', caution: 'Serigala',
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
    var eyeLb = f.edge >= 0.62 ? 'Mata tajam' : f.edge >= 0.42 ? 'Mata cerdas' : 'Mata lembut';
    var auraLb = f.bright >= 0.58 ? 'Menawan dan jernih' : f.bright <= 0.30 ? 'Dalam dan tenang' : 'Samar tersenyum';
    var energyLb = energy >= 72 ? 'Energi meluap' : energy >= 55 ? 'Kekuatan mantap secukupnya' : 'Tenang dan teduh';
    return [{ key: 'Mata', lb: eyeLb, v: eye }, { key: 'Nuansa', lb: auraLb, v: aura }, { key: 'Energi', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: 'Air', key: 'Tenang', color: '#6fb2ff', tip: 'Nuansa navy-hitam pekat dan ekspresi tenang; kebiasaan bernapas pelan seperti air' },
    geum: { label: 'Logam', key: 'Ketegasan', color: '#e3e3ea', tip: 'Aksen putih-perak dan kesan tegas; kebiasaan mengakhiri kalimat dengan rapi' },
    hwa: { label: 'Api', key: 'Gairah', color: '#ff7b7b', tip: 'Aksen merah-oranye dan senyum cerah; mengisi ulang tenaga di bawah sinar matahari' },
    to: { label: 'Tanah', key: 'Kestabilan', color: '#e0b05a', tip: 'Nuansa krem-cokelat dan senyum nyaman; makan teratur dan jalan kaki' },
    mok: { label: 'Kayu', key: 'Pertumbuhan', color: '#5fcf96', tip: 'Aksen hijau-mint dan ekspresi alami; menjaga tanaman hijau tetap dekat' }
  };
  var TYPES = {
    su: { name: 'Keras di dalam, lembut di luar', line: 'Seperti air yang menggenang tenang — tenang di permukaan, dengan kekuatan keras tersembunyi di dalam.' },
    geum: { name: 'Terobosan Tegas', line: 'Seperti logam bermata tajam — berjalan lurus di jalan yang diyakini.' },
    hwa: { name: 'Gairah Bersinar', line: 'Seperti api terang yang menyala — menghangatkan sekitarnya.' },
    to: { name: 'Lembut dan Dapat Dipercaya', line: 'Seperti bumi yang luas — tipe yang dipercaya dan membawa kedamaian di sampingnya.' },
    mok: { name: 'Inspirasi Bertumbuh', line: 'Seperti pohon yang tumbuh lurus — lambat tapi tak patah, selalu memanjang ke atas.' }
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
    var firstLine = e1.label + ' ' + e1.key + ' dan ' + e2.label + ' ' + e2.key + ' bercampur menjadi kesan "' + ty.name + '"';
    var firstNote = ty.line + ' ' + e1.label + ' adalah dasar, dan ' + e2.label + ' menambah satu garis.';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: 'Kekayaan & Uang', v: jaemul }, { key: 'Keberuntungan penolong', v: gwiin }, { key: 'Popularitas & pesona', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = 'Wajah bagian atas: cerah dan terbuka — energi dahi yang jernih berarti pikiran cepat dan cukup cerdik menemukan jalan lebih awal.';
    else if (f.top < 0.3) sang = 'Wajah bagian atas: tertutup tenang — dahi yang tenang, lebih dalam dari tampaknya, orang yang bersinar lebih banyak di paruh kedua.';
    else sang = 'Wajah bagian atas: seimbang baik — pikiran dan kehendak seimbang, bertumbuh mantap sesuai ritmenya.';

    if (e >= 0.60 && c >= 0.15) jung = 'Garis mata dan tengah wajah tajam dan jelas — cepat menilai, tegas memutuskan.';
    else if (e >= 0.40) jung = 'Tengah wajah mantap dan mata tenang — memberi kepercayaan orang yang mau mendengarmu.';
    else jung = 'Mata lembut dengan tengah wajah lebar — memberi rasa aman dan toleransi.';

    if (f.bot >= 0.48 && warm > 0.15) ha = 'Bagian bawah wajah hangat dan mulut lembut — walau tak banyak kata, kehangatan sampai pada orang lain.';
    else if (f.bot < 0.3) ha = 'Bagian bawah wajah terkencang rapi — tak cepat menunjukkan perasaan, tapi sekali dikatakan ketulusannya bertahan lama.';
    else ha = 'Bagian bawah wajah menopang baik — hal selesai rapi, dan janji ditepati.';

    var early;
    if (f.top >= f.bot + 0.03) early = 'Alur yang membuka sigap — cepat beradaptasi dengan tempat baru dan menemukan dunianya lebih awal.';
    else if (f.top < f.bot - 0.05) early = 'Alur yang mekar perlahan — pengalaman waktu asing menjadi fondasi mantap kemudian.';
    else early = 'Alur yang tumbuh merata — menumpuk dasar sesuai ritmenya tanpa gejolak besar.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = 'Alur saat kemampuan tampak lewat garis — penilaian dan dorongan hidup, menetapkan kedudukan dengan mantap.';
    else if (b >= 0.55) middle = 'Alur yang menyebar terang — orang dan peluang berkumpul; waktu baik untuk membuat namamu dikenal.';
    else middle = 'Alur yang menumpuk tenang — kemantapan dan kepercayaan menjadi senjata terbesar.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'Alur santai dan hangat — orang berkumpul dekat, dan kehangatan kembali sebanyak yang diberikan.';
    else if (b < 0.35) late = 'Alur dalam yang matang perlahan — kedalaman batin yang disimpan di masa muda bersinar diam-diam.';
    else late = 'Alur tenang dan stabil — jaga ritmemu tanpa dipaksakan, kamu menikmati lama dan baik.';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: 'Bagian atas · energi dahi', text: sang }, { key: 'Mata · tengah wajah', text: jung }, { key: 'Mulut · bagian bawah wajah', text: ha }],
      life: [{ key: 'Tahun-tahun awal', text: early }, { key: 'Tahun-tahun tengah', text: middle }, { key: 'Tahun-tahun akhir', text: late }],
      tip: e1.tip + '.' + (k1 === 'geum' || k1 === 'su' ? 'Senyum sedikit membuatnya makin beruntung.' : 'Menjaga kontak mata sedikit lebih lama menambah kesan baik.'),
      animalLine: 'Aliran qi nya adalah ' + e1.label + ' ' + e1.key + ', dan bagian akhir bergema dengan kehadiran ' + m.main.name + '.'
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
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">Iklan</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 Tes Wajah Hewan · Hasil analisis foto</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="Foto yang kamu pilih"></div><span class="an-side-cap">Fotomu</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">Tingkat kesinkronan <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">Hewanmu</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">3 kekuatan hewan ini</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ Pesona celah</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Poin fisiognomi <span class="an-sec-sub">Nilai analisis foto</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Pasangan baik · Hewan yang perlu diwaspadai</div><div class="an-pair">' +
          '<div class="good"><span>💛 Pasangan baik</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ Waspadai</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">3 hewan terdekat</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 Bacaan dari fisiognomi tradisional</div>' +
          '<div class="an-gwan-type"><span class="k">Kesan pertama · Tipe energi</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">Tiga keberuntungan fisiognomi <span>Berdasarkan analisis foto</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">Poin kesan per area <span>Atas · Tengah · Bawah</span></div>' + parts +
          '<div class="an-gwan-h">Alur tahun awal, tengah, dan akhir</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 Satu tip keberuntungan dari fisiognomi</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' Bacaan hiburan yang meminjam istilah fisiognomi tradisional.</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 Simpan gambar kartu hasil</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 Salin &amp; bagikan hasil</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">Coba foto lain</button>' +
        '</div>' +
        '<p class="an-disclaimer">Ramalan dan fisiognomi hanya untuk hiburan dan referensi; fotomu tidak pernah meninggalkan perangkat ini.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 Bulan Merah Saju DayLuck · Tes Wajah Hewan\n' +
      'Hewan yang hidup di dalam diriku adalah [' + sp.name + ']' + sp.emoji + ' (tingkat kesinkronan ' + m.sync + '%)\n' +
      '"' + sp.tagline + '"\n' +
      '🔮 Fisiognomi satu baris: ' + g.firstLine + '\n' +
      '👉 Dari 62 hewan, mana yang paling mirip kamu? https://dayluck.net/id/#animal';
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
    ctx.fillText('Bulan Merah Saju · Tes Wajah Hewan', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/id', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('Fotomu', px + pw / 2, 668);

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
    ctx.fillText('Hewanmu', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('Tingkat kesinkronan ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 Fisiognomi satu baris', W / 2, gy);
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
    ctx.fillText('Bulan Merah Saju · dayluck.net/id', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('Tes Wajah Hewan & fisiognomi untuk hiburan', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ Tersalin! Tempel di mana saja'); else { try { G.prompt('Tekan lama untuk menyalin teks di bawah', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 Membuat kartu…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ Gambar kartu hasil tersimpan!'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ Menyimpan tampaknya sulit. Tekan lama untuk menyimpan gambar'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ Tidak dapat menyimpan gambar'); }
    };
    img.onerror = function () { flash(btn, '⚠ Tidak dapat menyimpan gambar'); };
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
    if (!okType) { alert('Hanya berkas gambar yang bisa dipilih (JPG · PNG · WEBP)'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('Tidak dapat memuat foto. Silakan coba foto lain.'); };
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
    var texts = ['Menganalisis mata, kontur, nuansa, dan warna…', 'Menganalisis mata…', 'Menganalisis kontur dan nuansa…', 'Menganalisis warna…', 'Mencari hewan yang paling mirip kamu…'];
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
        if (typeof G.save === 'function') { try { G.save('Tes Wajah Hewan', '[' + m.main.name + ']' + m.main.emoji + ' tingkat kesinkronan ' + m.sync + '% · ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>Tidak dapat menganalisis foto. Silakan coba foto lain.</p></div>';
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
      '<h2>Tes Wajah Hewan · Hewan yang mirip kamu</h2>' +
      '<p class="sub">Satu foto sudah cukup. Dari ' + SPECIES.length + ' hewan yang dipilih dengan cermat, kami dengan senang hati menunjukkan yang paling mirip kamu, ditambah bacaan <b>fisiognomi</b>.</p>' +
      '<div class="an-privacy">🔒 Fotomu tidak disimpan atau dikirim ke server — hanya dianalisis di perangkat ini.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>Seret foto ke sini, atau tekan tombol di bawah</b>' +
          '<p class="sub" style="margin:2px 0 0">Potret menghadap depan paling bagus · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 Pilih foto</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 Ambil dengan kamera</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="Pratinjau foto yang dipilih"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">Menganalisis mata, kontur, nuansa, dan warna…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 Cara fotomu ditangani</h3><p class="sub" style="margin:0">Fotomu hanya diproses di perangkat ini sebagai Canvas 64×64 piksel dan tidak pernah dikirim ke server. Gambar kartu hasil hanya disimpan ke perangkatmu saat kamu menekan tombol.</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
