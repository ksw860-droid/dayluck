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
    { id: 'husky', name: 'Siberian Husky', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: 'Teman yang boleh dipercayai menyembunyikan kesetiaan di sebalik mata yang tajam',
      pros: ['Kesetiaan yang mendalam: sebaik sahaja anda membuka hati anda, anda menyimpannya di sisi anda hingga akhir', 'Kebijaksanaan dan pertimbangan yang cepat untuk mencari jalan walaupun di atas ais', 'Keberanian yang menjadikan mata anda lebih jelas semakin sukar'],
      twist: 'Kebalikan daripada kesan dingin — kekasih yang ekornya tidak akan berhenti di sekeliling seseorang yang mereka cintai', match: 'Golden Retriever', caution: 'Fennec Fox',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'Serigala', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: 'Karisma yang tenang dan kuat. Setia hingga ke akhirnya kepada bangsa sendiri',
      pros: ['Kepimpinan yang tenang yang membaca arahan sebelum pek melakukannya', 'Penghakiman yang tenang yang melihat aliran daripada berdiri di tengah', 'Harta untuk masa yang lama hubungan yang dibina dengan berhati-hati'],
      twist: 'Suka masa bersendirian, namun menunggu suara sahabat lebih daripada sesiapa', match: 'Akita', caution: 'Rubah Merah',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'Golden Retriever', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'Seorang pawang seperti matahari yang melembutkan udara hanya dengan berada di sana',
      pros: ['Kemesraan yang membuatkan orang yang tidak dikenali berehat secara semula jadi', 'Penyayang yang tidak boleh meninggalkan seseorang dalam kesusahan sendirian', 'Hati yang lurus yang melihat kebahagiaan kecil dan meraikannya'],
      twist: 'Lembut kepada semua orang, namun secara rahsia adalah yang paling posesif daripada semua', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'Fennec Fox', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: 'Seorang ahli strategi kecil yang telinganya besar tidak pernah melepaskan peluang',
      pros: ['Pendengaran yang baik yang mendengar dengan teliti dan kekal selangkah ke hadapan', 'Jurang antara badan kecil dan keputusan berani', 'Daya tarikan dan kecerdasan yang tidak bersalah yang membuatkan orang selesa'],
      twist: 'Nampak riang, tetapi sebenarnya mengira masa depan dengan teliti', match: 'Pomeranian', caution: 'Singa',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: 'Shiba Inu', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: 'Rakan kongsi yang membanggakan yang mengekalkan rentak mereka sendiri',
      pros: ['Kekuatan dalaman yang mementingkan keyakinan peribadi daripada persetujuan orang lain', 'Ketenangan yang mengenal kebersihan dan kesederhanaan', 'Kesetiaan yang tidak goyah setelah diputuskan'],
      twist: 'Sejuk di luar, namun seorang tsundere yang entah bagaimana berakhir di sebelah yang mereka suka', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'Black Panther', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: 'Kecantikan tunggal yang meleleh ke dalam kegelapan. Setelah diputuskan, tiada siapa boleh menghalang mereka',
      pros: ['Tumpuan luar biasa apabila ditetapkan pada satu titik', 'Keberanian memotong jalan tiada siapa berjalan sendirian', 'Pesona misteri dirasai melalui kehadiran dan bukannya kata-kata'],
      twist: 'Sukar untuk didekati, namun menghairankan melekat di hadapan seseorang yang mereka percayai', match: 'Singa Putih', caution: 'Shiba Inu',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'Snow Leopard', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: 'Kecantikan mulia yang tinggal di pergunungan bersalji. Diam-diam, namun pasti, mengambil matlamat',
      pros: ['Mata ahli strategi meninjau keadaan dari tempat yang tinggi', 'Ketangkasan lembut tersembunyi di dalam keheningan', 'Kebaikan begitu setia sehingga bersempadan dengan kekok'],
      twist: 'Nampak sejuk, namun sebenarnya yang paling sunyi', match: 'Rubah Artik', caution: 'Black Panther',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'Maine Coon', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: 'Kehadiran yang boleh dipercayai dengan maruah besar dan hati yang besar',
      pros: ['Tenang dengan kehadiran, dan pemurah', 'Menjaga dan melindungi yang lemah', 'Berfikiran terbuka cukup untuk tidak berpeluh perkara kecil'],
      twist: 'Di sebalik wajah raja yang sejuk, tidak sabar menunggu keluarga pulang', match: 'Kucing Parsi', caution: 'Cheetah',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'Rubah Artik', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: 'Seorang pencari yang sangat halus muncul dari padang salji putih',
      pros: ['Kepekaan dan pemerhatian halus yang bersinar di tempat yang sunyi', 'Rasa ingin tahu untuk menggali satu perkara secara mendalam', 'Semangat kenyal yang tidak akan kalah dengan kesejukan'],
      twist: 'Nampak di luar jangkauan, namun tergesa-gesa dengan kegembiraan yang tidak bersalah sebelum apa yang mereka suka', match: 'Snow Leopard', caution: 'Singa',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'memerang', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: 'Seorang penyembuh riang berputar dalam bulatan di dalam air',
      pros: ['Kecomelan semula jadi yang memudahkan bilik', 'Kerjasama yang membawa rakan-rakan dan menikmati sesuatu bersama-sama', 'Rasa ingin tahu yang tidak terbatas dan dorongan untuk melompat pada apa-apa sahaja'],
      twist: 'Sentiasa kelihatan ceria, namun mahu memegang tangan seseorang apabila cemas', match: 'Meterai kecapi', caution: 'Helang',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'Panda Merah', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'Seorang perfeksionis berdarah panas yang anda tidak akan meneka dari rupa gebu',
      pros: ['Keghairahan dan ketelitian untuk apa yang mereka suka', 'Kemudahan tidur siang di atas pokok', 'Azimat yang sedikit bodoh yang membuatkan penonton tersenyum'],
      twist: 'Santai, namun bekerja lebih keras daripada sesiapa pun untuk apa yang mereka suka', match: 'Tanuki', caution: 'Beruang Hitam Asia',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'Kapibara', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: 'Seorang ahli penyembuhan seperti mata air, tidak tergoyahkan oleh apa-apa',
      pros: ['Toleransi luar biasa yang boleh hidup aman dengan sesiapa sahaja', 'Kestabilan yang mengekalkan rentaknya walaupun tergesa-gesa', 'Kehadiran yang menenangkan bilik hanya dengan berada berdekatan'],
      twist: 'Nampak riang, namun membaca perasaan orang lain dengan terperinci', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'Harimau Bengal', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'Kehadiran yang mendominasi semua orang berpaling kepada satu raungan',
      pros: ['Pemanduan luar biasa yang mengenakan caj di hadapan setelah diputuskan', 'Saraf dan glamor apabila ia dikira', 'Rasa tanggungjawab yang kuat untuk melindungi sahabat daripada bahaya'],
      twist: 'Nampak kuat, namun meminta kasih sayang dengan betul apabila mereka menginginkannya', match: 'Singa', caution: 'Serigala',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'Collie Sempadan', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: 'Sangat cerdik, dan penjaga yang sedikit perfeksionis',
      pros: ['Meramalkan apa yang orang rasa dan bergerak pantas', 'Penyelesaian masalah yang mencari jalan terbaik dalam apa jua keadaan', 'Nampak mudah bosan, namun sebenarnya sangat ikhlas'],
      twist: 'Sentiasa melihat kuasa penuh, namun kadangkala mahu bersandar pada seseorang', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'Singa', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: 'Gaya dan keberanian sesuai untuk takhta. Akan melakukan apa sahaja untuk sahabat',
      pros: ['Kehadiran yang memerintah dan sifat pemimpin yang menarik semua orang', 'Bangga dan benar dengan kata-kata mereka', 'Skala untuk tidak pernah melepaskan impian besar'],
      twist: 'Kuat dan sejuk, namun wajah mereka rileks apabila dipuji', match: 'Singa Putih', caution: 'Serigala',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'Cheetah', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: 'Seorang pencabar yang gagah, cantik, berdisiplin membelah angin',
      pros: ['Kepantasan dan perlaksanaan perlumbaan lurus ke gawang', 'Rasa halus dan rasa gaya yang kuat', 'Mentaliti yang mengubah persaingan menjadi tenaga'],
      twist: 'Nampak yakin, namun lebih gementar daripada sesiapa sebelum perlawanan besar', match: 'Black Panther', caution: 'Kapibara',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'Alpaca', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'Kelembutan yang mencair seperti awan yang gebu',
      pros: ['Rasa aman yang lembut yang menyelimuti hati', 'Sifat damai dan lembut yang tidak suka konflik', 'Juga diam-diam menyembunyikan teras yang degil dan kuat'],
      twist: 'Nampak santai, namun pernah membuat keputusan, seorang yang degil yang tidak akan berganjak', match: 'biri-biri', caution: 'Singa',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'Kucing Parsi', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: 'Mulia seperti diraja, kehadiran yang cantik diam-diam dipuja',
      pros: ['Adab berkelas dan rasa halus', 'Mata yang tenang seperti orang yang membaca hati', 'Setelah terikat, kekasih yang tetap dekat ke mana sahaja anda pergi'],
      twist: 'Bertindak menyendiri, namun sebenarnya yang paling sunyi daripada semua', match: 'Maine Coon', caution: 'Cheetah',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'Helang', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: 'Seorang raja yang mempunyai penglihatan dan ketegasan yang luar biasa, mengintai mangsa dari langit',
      pros: ['Pemandangan bergambar besar yang meninjau segala-galanya dari atas', 'Ketegasan yang tajam yang tidak goyah setelah membuat keputusan', 'Semangat tegar yang mengharungi kesendirian juga'],
      twist: 'Nampak cool dan menyendiri, namun mendambakan kebahagiaan sahabat lebih daripada sesiapa pun', match: 'Elang peregrine', caution: 'Kapibara',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'Meterai kecapi', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'Penghuni salji dengan mata bulat yang penuh dengan keselesaan yang mencair',
      pros: ['Pesona bulat dan lembut yang menyembuhkan mereka yang melihat', 'Rentak santai yang sesuai di mana-mana sahaja', 'Kelembutan yang begitu lembut sehingga mengalirkan air mata'],
      twist: 'Kelihatan termenung, namun lebih sensitif terhadap kesakitan orang lain daripada sesiapa pun', match: 'memerang', caution: 'Helang',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'Rusa', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: 'Cantik seperti sprite hutan, dengan kekuatan tersembunyi yang menyentuh hati',
      pros: ['Kecantikan langsing dan ketangkasan yang cepat', 'Berwaspada pada mulanya, namun setia kepada orang yang mereka percayai', 'Adab lembut yang menggabungkan secara semula jadi ke dalam mana-mana suasana'],
      twist: 'Nampak lemah lembut, namun sangat kuat semangatnya', match: 'Arnab', caution: 'Harimau Bengal',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'Panda', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: 'Keseimbangan indah hitam dan putih. Keselesaan semulajadi yang membuatkan anda gembira hanya dengan melihat',
      pros: ['Aura yang sangat disayangi sehinggakan apa-apa kelihatan boleh dimaafkan', 'Seorang yang jenius dalam menikmati kebahagiaan — makan dan tidur', 'Pencinta kedamaian yang tidak suka konflik'],
      twist: 'Nampak santai, namun memberikan hasil apabila ia penting', match: 'Kapibara', caution: 'Cheetah',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'Corgi', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: 'Keyakinan besar pada kaki pendek. Seorang pemimpin pertuduhan yang menyerbu ke dalam pelukan anda dengan senyuman comel',
      pros: ['Cerah dan mesra — rapat dengan sesiapa sahaja', 'Keberanian yang tidak menyusut walau berbadan kecil', 'Pesona yang sedikit pening'],
      twist: 'Sentiasa tersenyum, namun diam-diam seorang pecundang yang bekerja keras', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'Beruang Hitam Asia', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: 'Sekutu hutan yang mantap. Biasanya tenang, tetapi serius tentang apa yang mereka lindungi',
      pros: ['Kasih sayang yang kuat dan melindungi untuk keluarga dan sahabat', 'Jauh sedalam hutan, menanggung kesakitan orang lain', 'Saraf dan kuasa apabila ia dikira'],
      twist: 'Nampak santai, namun mempunyai hati yang sangat halus', match: 'Beruang Kutub', caution: 'Serigala',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'Burung Hantu Helang', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: 'Seorang ahli falsafah yang terpelajar menerangi kebijaksanaan di malam yang hening',
      pros: ['Akal yang mendalam yang melihat intipati sesuatu', 'Suka waktu lewat malam untuk berfikir menyendiri', 'Pendengar yang baik yang dengan lembut membungkus kebimbangan orang lain'],
      twist: 'Nampak tersusun, namun kekok yang menghairankan', match: 'penyu', caution: 'Cheetah',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'ikan lumba-lumba', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: 'Yang popular berlumba bebas melalui laut, bahagian yang sama pintar dan cerah',
      pros: ['Kemahiran sosial yang berhubung dengan sesiapa sahaja dengan serta-merta', 'Rasa ingin tahu intelek dan pembelajaran pantas', 'Kebaikan yang bergembira dalam kegembiraan orang lain seolah-olah ia adalah milik mereka sendiri'],
      twist: 'Sentiasa cerah dan popular, namun memerlukan masa bersendirian juga', match: 'Penguin', caution: 'Helang',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'Koala', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: 'Seorang penyembuh yang lembut dan cintakan kedamaian sedang tidur siang di pepohonan',
      pros: ['Rasa masa yang santai yang melonggarkan semua orang di sekeliling', 'Kemudahan kendiri yang menjaga jarak yang sihat daripada tekanan', 'Jujur dan disayangi oleh semua orang, sama seperti mereka kelihatan'],
      twist: 'Nampak malas, namun menyerap diri mereka dengan luar biasa dalam apa yang mereka suka', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'Penguin', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: 'Melayang di atas ais, namun merupakan pembina pasukan yang sangat penyayang',
      pros: ['Menghargai sahabat — ikatan dan kerjasama yang tidak tergoyahkan', 'Fleksibiliti untuk menyesuaikan diri dengan mana-mana persekitaran', 'Serius, ikhlas, dan sedikit kekok'],
      twist: 'Nampak penuh pesona, namun sebenarnya tegas tentang adab dan batas', match: 'ikan lumba-lumba', caution: 'Serigala',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'Arnab', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'Telinga gebu yang menangkap khabar angin dari suatu tempat — pakar dalam disayangi',
      pros: ['Antena halus yang perasan walaupun perubahan kecil', 'Kuasa untuk menenangkan semua orang dengan gerak isyarat yang comel', 'Kepantasan dan kuasa melompat yang menakjubkan'],
      twist: 'Nampak lembut, namun mempunyai kemahuan yang kuat dan tidak suka kalah', match: 'Rusa', caution: 'Harimau Bengal',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'Pug', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'Wajah berkerut dengan daya tarikan yang ketagihan. Seorang pembuat mood yang membuat semua orang tersenyum',
      pros: ['Kecomelan unik yang membuatkan anda tersenyum melihat sahaja', 'Kemahiran sosial yang berada secara semula jadi di tengah-tengah orang ramai', 'Seorang penggemar makanan yang sensitif terhadap perkara yang lazat'],
      twist: 'Sentiasa kelihatan mengantuk, namun lebih sensitif terhadap perasaan daripada sesiapa pun', match: 'Pomeranian', caution: 'Singa',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'Pomeranian', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'Idola berbuih dibaluti bulu gebu seperti awan',
      pros: ['Cerah dan meriah — pembuat mood yang memberi tenaga kepada semua orang di sekeliling', 'Seorang kekasih yang menyebarkan pesona dengan tubuh yang mungil', 'Kemahiran sosial untuk berkawan dengan sesiapa sahaja dengan cepat'],
      twist: 'Nampak comel, namun bangga dan tidak suka kalah', match: 'Fennec Fox', caution: 'Black Panther',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'Bichon Frize', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: 'Sayang yang manja dengan kecomelan gula-gula kapas',
      pros: ['Kuasa pesona gebu mencairkan semua orang di sekeliling', 'Suka bersama orang ramai — sifat penyayang yang mendalam', 'Cerah dan cepat bangkit semula'],
      twist: 'Kelihatan hanya comel, namun mampu dengan pilihan yang kuat', match: 'Pomeranian', caution: 'Black Panther',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'Samoyed', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: 'Senyuman putih tulen tanda dagangan. Malaikat salji yang tinggal di sisi sesiapa sahaja',
      pros: ['Kuasa untuk menceriakan bilik dengan senyuman yang tidak pernah pudar', 'Bakti yang bersandar di samping orang dan harta keluarga', 'Lembut dan baik hati, persis seperti yang mereka lihat'],
      twist: 'Di sebalik senyuman, sebenarnya cenderung menyimpan kerisauan seorang diri', match: 'Beruang Kutub', caution: 'Black Panther',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'Rubah Merah', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'Seorang imp dengan bulu oren dan banyak kecerdasan dan daya tarikan',
      pros: ['Kebijaksanaan dan ketajaman yang tidak pernah melepaskan peluang', 'Agak misteri, daya tarikan yang menarik', 'Fokus begitu sengit sehingga bersempadan dengan licik'],
      twist: 'Nampak nakal, namun sebenarnya memikirkan orang lain lebih daripada sesiapa', match: 'Tanuki', caution: 'Singa',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'Harimau Putih', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: 'Kecantikan yang mulia dan menyendiri bersinar terang dalam bulu putih',
      pros: ['Keanggunan dan kehadiran yang menghalang orang lain', 'Fokus tajam yang tidak pernah membiarkan sasaran melarikan diri', 'Hati yang keseorangan yang tidak akan membengkokkan kepercayaannya'],
      twist: 'Nampak dingin, namun manis tanpa henti kepada mereka yang mereka percayai', match: 'Singa', caution: 'Serigala',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'Biru Rusia', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: 'Seorang bangsawan yang misterius dan lembut dengan cahaya tenang dalam bulu perak',
      pros: ['Udara yang tenang, tersusun dan halus', 'Sedikit berhati-hati — berhati-hati tentang siapa yang mereka buka', 'Setelah melekat, diam-diam tetap dekat dengan pengabdian'],
      twist: 'Nampak dingin, namun diam-diam menyembunyikan hasrat untuk dikaruniakan', match: 'Kucing Parsi', caution: 'Cheetah',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'Lipat Scotland', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: 'Telinga berlipat yang comel — gumpalan keselesaan yang lembut dan santai',
      pros: ['Menyembuhkan penonton dengan mata bulat dan pose santai', 'Pandai menyertai kumpulan — lembut dan bekerjasama', 'Pandai berehat di tempat yang sunyi'],
      twist: 'Kelihatan lembut, namun jenis pergi-saya-sendiri-cara yang agak teliti', match: 'Kucing Parsi', caution: 'Serigala',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: 'Tabby Jingga', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'Pesona sangat tidak tahu malu ia comel. Kegemaran yang murah hati disayangi oleh semua',
      pros: ['Perwatakan yang menawan, peramah', 'Berani, berkulit tebal, agak berjiwa besar', 'Suka makan — mahir dalam menikmati kebahagiaan'],
      twist: 'Nampak santai, namun tajam dalam pemerhatian', match: 'Shiba Inu', caution: 'Cheetah',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: 'Babi Bertuah', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'Dewa tuah yang disayangi oleh semua orang. Panggilan kebahagiaan dengan senyuman dan makanan',
      pros: ['Penuh pesona — mencerahkan bilik hanya dengan berada di sana', 'Seorang penggemar makanan yang tahu perkara yang lazat dari dalam', 'Berkulit tebal dan riang — optimis yang ceria'],
      twist: 'Nampak santai, namun mempunyai rasa wang yang kukuh', match: 'Panda', caution: 'Serigala',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'Quokka', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: 'Senyuman yang kelihatan paling gembira di dunia. Malaikat yang mencairkan hati',
      pros: ['Pesona tulen yang tersenyum tanpa pertahanan kepada sesiapa sahaja', 'Ingin tahu, cepat melompat pada sesuatu yang baru', 'Fotogenik dan sangat disukai'],
      twist: 'Sentiasa tersenyum, namun sensitif dan sunyi', match: 'Koala', caution: 'Serigala',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'Meerkat', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'Pasukan peninjau dengan kerja berpasukan yang hebat dan coretan penyibuk',
      pros: ['Rasa kewajipan yang sentiasa menjaga keselamatan sahabat', 'Pemerhatian tajam mengimbas mata dari pendirian tegak', 'Ikatan kuat yang menghargai keluarga dan pasukan'],
      twist: 'Memerhatikan semua orang, namun benar-benar mahu berasa selamat', match: 'Tanuki', caution: 'Helang',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'Tanuki', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: 'Percaya dan mudah diperdaya — kegemaran kejiranan yang berhati murni',
      pros: ['Hati yang murni yang mempercayai orang, dan toleransi yang hangat', 'Kuasa untuk menenangkan bilik dengan galas yang santai', 'Sangat berguna, dengan banyak kebijaksanaan hidup'],
      twist: 'Nampak santai, namun lebih sensitif terhadap kesakitan orang lain daripada sesiapa pun', match: 'Raccoon', caution: 'Serigala',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'Raccoon', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'Penggemar makanan nakal. Tuan yang tampan yang mengendalikan apa sahaja dengan kemas',
      pros: ['Tangan lincah yang melakukan apa sahaja dengan kemas', 'Ingin tahu, mencabar perkara baru satu demi satu', 'Sifat yang sedikit suka bermain yang menceriakan bilik'],
      twist: 'Nampak suka bermain, namun sangat sensitif dan rajin', match: 'Tanuki', caution: 'Singa',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'Tupai', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: 'Seorang pekerja keras kecil yang rajin mengumpul kacang',
      pros: ['Kemantapan pandai menyimpan sedikit demi sedikit', 'Berlari dengan penuh daya tarikan dan ketangkasan', 'Pengurusan krisis yang mantap, tidak pernah tergelincir'],
      twist: 'Walaupun sibuk, sebenarnya suka secawan teh perlahan', match: 'Arnab', caution: 'Serigala',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'Beruang Kutub', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: 'Berdiri di atas tanah berais — putih bersih, bertolak ansur',
      pros: ['Besar dan lembut — keselamatan dilindungi', 'Kesabaran yang tidak akan kalah kepada persekitaran yang keras', 'Berfikiran terbuka dan tidak cerewet tentang butiran'],
      twist: 'Nampak besar dan lasak, namun sebenarnya bayi besar', match: 'Samoyed', caution: 'Singa',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: 'kuda', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: 'Pembuat mood kebebasan dan keghairahan merentasi bumi',
      pros: ['Pandu ke hadapan yang kuat, penuh aksi', 'Karisma bertenaga yang menarik orang ramai', 'Lurus dan ikhlas — menyegarkan'],
      twist: 'Nampak seperti jiwa yang bebas, namun benar-benar setia kepada orang yang mereka cintai', match: 'ikan lumba-lumba', caution: 'penyu',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'biri-biri', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'Lembut seperti bulu gebu — jiwa yang lembut dicintai oleh semua orang',
      pros: ['Lemah lembut dan baik, tidak suka konflik', 'Kerjasama yang menunjukkan kuasanya dengan sahabat', 'Pesona yang sedikit cemas'],
      twist: 'Nampak lemah lembut, namun mendalami apa yang mereka suka', match: 'Alpaca', caution: 'Singa',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'Elang peregrine', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: 'Bintang kelajuan KO sekali langgar menyelam pada 300 km/j',
      pros: ['Ketegasan dan kelajuan mengecas terus tanpa teragak-agak', 'Mata tajam mengukur mangsa dari tempat tinggi', 'Fokus tinggi dan estetika sejuk'],
      twist: 'Menunjukkan pose yang sejuk, namun suka bermain di hadapan teman', match: 'Helang', caution: 'Kapibara',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'Merak', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: 'Bintang yang cantik dan bangga melebarkan bulunya untuk mempesonakan',
      pros: ['Aura dan rasa yang menarik perhatian', 'Kuasa prestasi yang lebih bersinar apabila dipuji', 'Kebanggaan dan kemahiran yang tinggi dalam ekspresi diri'],
      twist: 'Nampak penuh keyakinan, namun mengempis tanpa pujian', match: 'Flamingo', caution: 'Serigala',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'Flamingo', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'Berdiri di atas kaki merah jambu yang panjang - anggun dan bergaya, bunga kawanan',
      pros: ['Suka hidup dalam kumpulan — sosial dan cerah', 'Gaya anggun dan rasa yang luar biasa', 'Imbangan berdiri sebelah kaki = ketangkasan'],
      twist: 'Bergaya dan cantik, namun rakan yang prihatin yang memikirkan orang lain', match: 'Merak', caution: 'Serigala',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'Itik', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'Mengayuh di atas air yang tenang — santai dan disayangi, penyembuh',
      pros: ['Lembut dan bekerjasama dengan semua orang', 'Tenang di atas air, namun mendayung keras di bawahnya — seorang pekerja keras', 'Pesona yang agak berselerak'],
      twist: 'Nampak santai, namun berkebolehan dan kuat semangat', match: 'Penguin', caution: 'Singa',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'burung kakak tua', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'Bilik penerang suasana yang meriah dengan bulu berwarna-warni dan celoteh',
      pros: ['Seorang yang pandai bercakap yang menceriakan orang sekeliling', 'Pembelajaran gaya mimikri yang mengingati perkataan dengan tepat', 'Warna-warni, daya tarikan individualistik'],
      twist: 'Nampak cerewet, namun juga menghargai masa untuk berfikir sendirian', match: 'Merak', caution: 'Serigala',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'penyu', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'Perlahan tetapi tidak pernah berundur. Simbol umur panjang dan kebijaksanaan',
      pros: ['Kestabilan yang tidak pernah tergesa-gesa atau panik, mengekalkan rentaknya sendiri', 'Kebijaksanaan tenang yang berfikir dalam jangka masa panjang', 'Melangkah sendiri hingga kedegilan'],
      twist: 'Nampak perlahan, namun kekuatannya di garisan penamat terjamin', match: 'Kapibara', caution: 'Cheetah',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'Orca', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: 'Digelar raja laut - seorang bangsawan hitam-putih yang berakal dan berkarisma',
      pros: ['Kecerdasan dan sosialiti tinggi yang memburu secara bekerjasama', 'Penghakiman yang jelas dan tegas', 'Karisma yang memimpin pod'],
      twist: 'Raja laut yang sejuk juga suka bermain di hadapan teman', match: 'ikan lumba-lumba', caution: 'Serigala',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'Meterai Bulu', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: 'Seorang kanak-kanak yang lincah dan ingin tahu bergerak bebas antara laut dan darat',
      pros: ['Bahagian pintar dan berguna yang memutar bola di hidungnya', 'Pemanduan bersemangat bebas berenang pantas melalui laut', 'Sekumpulan gerak isyarat yang menawan'],
      twist: 'Nampak ceria, namun bayi besar yang sunyi', match: 'memerang', caution: 'Helang',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'Singa Putih', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: 'Raja bangsawan hantu dengan surai putih mengalir',
      pros: ['Kehadiran yang mengagumkan dan sikap pemimpin', 'Bangga dan kuat dalam menegakkan akidah', 'Hati yang hangat yang melindungi sahabat'],
      twist: 'Kuat dan gagah, namun lebih sunyi daripada sesiapa dan mendambakan kasih sayang', match: 'Singa', caution: 'Serigala',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'Harimau Siberia', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: 'Harimau terkuat dalam sejarah, menguasai kesejukan',
      pros: ['Keliatan dan daya hidup yang luar biasa yang menentang salji tebal', 'Kemerdekaan menjaga wilayah yang luas sahaja', 'Kegigihan gigih yang tidak pernah membiarkan mangsa melarikan diri'],
      twist: 'Malah seekor binatang yang tidak kenal takut sangat menghairankan melekat di hadapan sahabat', match: 'Harimau Putih', caution: 'Serigala',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: 'Akita', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: 'Terkenal sebagai Hachiko — anjing Jepun yang gah dan penuh kesetiaan',
      pros: ['Kesetiaan mendalam yang berkhidmat kepada tuan yang dipilih seumur hidup', 'Galas yang mantap, tersusun, bermaruah', 'Keberanian dan tanggungjawab dalam melindungi keluarga'],
      twist: 'Kelihatan sejuk dan pendiam, namun sangat penyayang dan ingin menjadi bayi', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'Yak', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: 'Seorang pekerja yang tabah dan lembut menahan kesejukan tanah tinggi',
      pros: ['Kesabaran dan stamina untuk berdiri teguh dalam apa jua persekitaran', 'Bakti bekerja dengan senyap untuk orang lain', 'Ringan dan tidak suka konflik'],
      twist: 'Nampak selamba, namun sangat halus dan baik', match: 'biri-biri', caution: 'Singa',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: 'Swan', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: 'Meluncur dengan anggun merentasi tasik — simbol keindahan yang halus',
      pros: ['Pergerakan anggun dan kecantikan yang elegan', 'Seorang pekerja keras mendayung dengan marah di bawah permukaan', 'Berbakti, menghargai ikatan yang pernah terjalin'],
      twist: 'Nampak anggun, namun bekerja lebih keras di dalam air daripada sesiapa pun', match: 'Merak', caution: 'Serigala',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'Axolotl', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'Insang gebu penuh pesona — penyembuh seperti anak abadi',
      pros: ['Kecomelan luar biasa yang membuatkan anda tersenyum melihat sahaja', 'Hati yang suci yang tidak pernah melupakan keajaiban kanak-kanak', 'Rasa ingin tahu berminat dalam segala-galanya'],
      twist: 'Nampak tidak bersalah, namun mempunyai ketangguhan untuk menjana semula sepenuhnya', match: 'Arnab', caution: 'Helang',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'Chinchilla', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: 'Bulu paling lembut di dunia — seorang puteri kecil yang kemas',
      pros: ['Hati yang lembut dan halus seperti kotnya yang gebu', 'Sukakan kebersihan, mengemas dengan mandi habuk', 'Tangkas, melompat di sekitar tempat tinggi'],
      twist: 'Dihargai seperti seorang puteri, namun sebenarnya sabar', match: 'Arnab', caution: 'Serigala',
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
    var eyeLb = f.edge >= 0.62 ? 'Mata tajam' : f.edge >= 0.42 ? 'Mata yang cerdas' : 'Mata lembut';
    var auraLb = f.bright >= 0.58 ? 'Cantik dan jelas' : f.bright <= 0.30 ? 'Dalam dan tenang' : 'Samar-samar baik hati';
    var energyLb = energy >= 72 ? 'Tenaga yang melimpah' : energy >= 55 ? 'Kuasa stabil sederhana' : 'Tersusun senyap';
    return [{ key: 'Mata', lb: eyeLb, v: eye }, { key: 'Getaran', lb: auraLb, v: aura }, { key: 'Tenaga', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: 'air', key: 'Tenang', color: '#6fb2ff', tip: 'Nada hitam laut dalam dan ekspresi yang tersusun; tabiat bernafas perlahan-lahan seperti air' },
    geum: { label: 'logam', key: 'Ketegasan', color: '#e3e3ea', tip: 'Aksen putih-perak dan kesan yang tajam; kebiasaan mengakhiri ayat dengan bersih' },
    hwa: { label: 'kebakaran', key: 'Keghairahan', color: '#ff7b7b', tip: 'Aksen merah-oren dan senyuman cerah; mengecas semula dalam cahaya matahari' },
    to: { label: 'Bumi', key: 'Kestabilan', color: '#e0b05a', tip: 'Nada coklat kuning air dan senyuman yang selesa; makan biasa dan berjalan-jalan' },
    mok: { label: 'kayu', key: 'Pertumbuhan', color: '#5fcf96', tip: 'Aksen pudina hijau dan ekspresi semula jadi; menjaga kehijauan dekat' }
  };
  var TYPES = {
    su: { name: 'Tegar-dalam, Lembut-luar', line: 'Seperti air yang bertakung secara senyap - tenang di permukaan, dengan kekuatan keras tersembunyi di dalamnya.' },
    geum: { name: 'Kejayaan Menentukan', line: 'Seperti logam bermata tajam — berjalan terus mengikut jalan yang mereka percayai.' },
    hwa: { name: 'Semangat Bercahaya', line: 'Seperti api yang menyala terang — menerangi orang sekeliling dengan hangat.' },
    to: { name: 'Lembut dan Boleh Dipercayai', line: 'Seperti bumi yang luas — jenis yang boleh dipercayai yang membawa kedamaian di sebelah mereka.' },
    mok: { name: 'Inspirasi yang Berkembang', line: 'Seperti pokok yang tumbuh lurus — perlahan-lahan tetapi tidak pernah patah, sentiasa mencapai ke atas.' }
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
    var firstLine = e1.label + '\'s ' + e1.key + ' dan ' + e2.label + '\'s ' + e2.key + ' bercampur menjadi "' + ty.name + '"kesan';
    var firstNote = ty.line + ' ' + e1.label + ' tenaga adalah asas, dan ' + e2.label + ' tenaga menambah satu baris.';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: 'Kekayaan & Wang', v: jaemul }, { key: 'Nasib dermawan', v: gwiin }, { key: 'Populariti & daya tarikan', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = 'Muka atas: cerah dan terbuka — tenaga dahi yang jelas bermakna pemikiran cepat dan kepandaian untuk mencari laluan seseorang lebih awal.';
    else if (f.top < 0.3) sang = 'Muka atas: tertutup senyap — dahi yang tenang, bahagian dalam lebih dalam daripada yang kelihatan, kembang lambat yang lebih bersinar pada separuh masa kedua.';
    else sang = 'Muka atas: seimbang — pemikiran dan kehendak dalam keseimbangan yang baik, berkembang dengan mantap mengikut rentak mereka sendiri.';

    if (e >= 0.60 && c >= 0.15) jung = 'Garis mata dan bahagian tengah muka tajam dan jelas — cepat menilai, tajam dalam membuat keputusan.';
    else if (e >= 0.40) jung = 'Bahagian tengah muka stabil dan matanya senyap — memberikan kepercayaan seseorang yang mendengar anda.';
    else jung = 'Mata lembut dengan pertengahan muka yang luas — memberikan rasa selamat dan toleransi.';

    if (f.bot >= 0.48 && warm > 0.15) ha = 'Bahagian bawah muka hangat dan mulut lembut — walaupun tanpa banyak perkataan, kemesraan sampai kepada orang lain.';
    else if (f.bot < 0.3) ha = 'Bahagian bawah muka diketatkan dengan tajam — tidak cepat menunjukkan perasaan, tetapi apabila diberitahu, keikhlasan berpanjangan.';
    else ha = 'Muka bahagian bawah menyokong dengan baik — perkara selesai dengan bersih, dan janji ditepati.';

    var early;
    if (f.top >= f.bot + 0.03) early = 'Aliran pembukaan yang pantas — menyesuaikan diri dengan cepat ke tempat baharu dan mencari dunia mereka sendiri lebih awal.';
    else if (f.top < f.bot - 0.05) early = 'Aliran yang berkembang perlahan — pengalaman masa yang tidak biasa menjadi asas yang kukuh kemudiannya.';
    else early = 'Aliran yang berkembang sekata — menyusun asas mengikut rentak mereka sendiri tanpa pergolakan besar.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = 'Aliran di mana kebolehan ditunjukkan sebagai garis — pertimbangan dan pemacu menjadi hidup, dengan tegas menetapkan pendirian seseorang.';
    else if (b >= 0.55) middle = 'Aliran penyebaran yang terang — orang ramai dan peluang berkumpul; masa yang baik untuk membuat nama anda dikenali.';
    else middle = 'Aliran bertindan secara senyap — keteguhan dan kepercayaan menjadi senjata terhebat.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'Aliran kemudahan dan kehangatan — orang ramai berkumpul dekat, dan kehangatan kembali sebanyak yang diberikan.';
    else if (b < 0.35) late = 'Aliran yang dalam dan perlahan-matang — kedalaman dalaman yang disimpan dalam masa muda terpancar secara senyap-senyap.';
    else late = 'Aliran yang tenang dan stabil — kekalkan irama anda sendiri tanpa memaksanya, dan anda menikmatinya dengan baik.';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: 'Muka atas · tenaga dahi', text: sang }, { key: 'Mata · tengah muka', text: jung }, { key: 'Mulut · bahagian bawah muka', text: ha }],
      life: [{ key: 'Tahun-tahun awal', text: early }, { key: 'Tahun pertengahan', text: middle }, { key: 'Tahun-tahun kemudian', text: late }],
      tip: e1.tip + '.' + (k1 === 'geum' || k1 === 'su' ? 'Senyuman sedikit menjadikannya lebih bertuah.' : 'Menahan pandangan mata sedikit lebih lama meningkatkan kesan yang baik.'),
      animalLine: 'Aliran qi ialah ' + e1.label + '\'s ' + e1.key + ', dan yang rapat bergema dengan ' + m.main.name + 'kehadiran.'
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
        '<div class="an-kicker">🐾 Ujian Muka Haiwan · Hasil analisis foto</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="Foto yang anda pilih"></div><span class="an-side-cap">Foto anda</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">Kadar penyegerakan <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">Padanan haiwan anda</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">3 kekuatan haiwan ini</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ Celah celah</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Titik bacaan muka <span class="an-sec-sub">Nilai analisis foto</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Rakan kongsi yang baik · Haiwan untuk ditonton</div><div class="an-pair">' +
          '<div class="good"><span>💛 Rakan kongsi yang baik</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ Berhati-hati dengan</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">3 haiwan paling dekat teratas</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 Membaca daripada bacaan muka tradisional</div>' +
          '<div class="an-gwan-type"><span class="k">Tanggapan pertama · Jenis tenaga</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">Tiga keberuntungan membaca muka <span>Berdasarkan analisis foto</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">Mata teraan mengikut kawasan <span>Atas · Tengah · Muka bawah</span></div>' + parts +
          '<div class="an-gwan-h">Aliran tahun awal, pertengahan dan kemudian</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 Satu petua tuah daripada membaca muka</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' Bacaan hiburan yang meminjam istilah bacaan muka tradisional.</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 Simpan imej kad hasil</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 Salin & kongsi hasil</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">Cuba foto lain</button>' +
        '</div>' +
        '<p class="an-disclaimer">Meramal nasib dan membaca muka adalah untuk hiburan dan rujukan; foto anda tidak pernah meninggalkan peranti ini.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 Hongwol Saju DayLuck · Ujian Muka Haiwan\n' +
      'Haiwan yang hidup dalam diri saya ialah [' + sp.name + ']' + sp.emoji + ' (kadar penyegerakan ' + m.sync + '%)\n' +
      '"' + sp.tagline + '"\n' +
      '🔮 Bacaan muka dalam satu baris: ' + g.firstLine + '\n' +
      '👉 Daripada 62 haiwan, yang manakah paling mirip dengan anda? https://dayluck.net/ms/#animal';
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
    ctx.fillText('Hongwol Saju · Ujian Muka Haiwan', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/ms', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('foto anda', px + pw / 2, 668);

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
    ctx.fillText('Perlawanan haiwan anda', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('Kadar penyegerakan ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 Bacaan muka dalam satu baris', W / 2, gy);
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
    ctx.fillText('Hongwol Saju · dayluck.net/ms', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('Ujian Muka Haiwan & bacaan muka untuk hiburan', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ Disalin! Tampal di mana-mana sahaja'); else { try { G.prompt('Tekan lama untuk menyalin teks di bawah', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 Mencipta kad…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ Kad keputusan disimpan!'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ Menyimpan nampaknya sukar. Tekan lama untuk menyimpan imej'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ Tidak dapat menyimpan imej'); }
    };
    img.onerror = function () { flash(btn, '⚠ Tidak dapat menyimpan imej'); };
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
    if (!okType) { alert('Hanya fail imej boleh dipilih (JPG · PNG · WEBP)'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('Tidak dapat memuatkan foto. Sila cuba yang lain.'); };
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
    var texts = ['Menganalisis mata, kontur, getaran dan ton…', 'Menganalisis mata…', 'Menganalisis kontur dan getaran…', 'Menganalisis nada…', 'Mencari haiwan terdekat anda…'];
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
        if (typeof G.save === 'function') { try { G.save('Ujian Muka Haiwan', '[' + m.main.name + ']' + m.main.emoji + ' kadar penyegerakan ' + m.sync + '% · ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>Tidak dapat menganalisis foto. Sila cuba yang lain.</p></div>';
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
      '<h2>Ujian Muka Haiwan · Haiwan yang kelihatan seperti anda</h2>' +
      '<p class="sub">Satu foto sudah memadai. Daripada ' + SPECIES.length + ' haiwan yang dipilih dengan teliti, kami dengan senang hati akan menunjukkan haiwan yang paling mirip dengan anda, ditambah dengan <b>membaca muka</b>.</p>' +
      '<div class="an-privacy">🔒 Foto anda tidak disimpan atau dihantar ke pelayan — ia dianalisis hanya pada peranti ini.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>Seret foto ke sini atau tekan butang di bawah</b>' +
          '<p class="sub" style="margin:2px 0 0">Potret menghadap ke hadapan berfungsi paling baik · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 Pilih foto</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 Ambil dengan kamera</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="Pratonton foto yang dipilih"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">Menganalisis mata, kontur, getaran dan ton…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 Cara foto anda dikendalikan</h3><p class="sub" style="margin:0">Foto anda hanya diproses pada peranti ini sebagai piksel 64×64 Canvas dan tidak pernah dihantar ke pelayan. Imej kad hasil disimpan pada peranti anda hanya apabila anda menekan butang.</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
