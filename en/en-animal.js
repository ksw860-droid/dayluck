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
      tagline: 'A reliable companion hiding loyalty behind sharp eyes',
      pros: ['Deep loyalty: once you open your heart, you keep them by your side to the end', 'Quick wit and judgment to find a path even on ice', 'The boldness that makes your eyes clearer the harder things get'],
      twist: 'The opposite of a cold impression — a sweetheart whose tail won\'t stop around someone they love', match: 'Golden Retriever', caution: 'Fennec Fox',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'Wolf', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: 'A quiet, strong-willed charisma. Loyal to the end to their own people',
      pros: ['Quiet leadership that reads the direction before the pack does', 'Calm judgment that sees the flow rather than standing in the middle', 'Treasures for a long time the relationships built with care'],
      twist: 'Loves time alone, yet waits for the voices of companions more than anyone', match: 'Akita', caution: 'Red Fox',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'Golden Retriever', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'A charmer like the sun who softens the air just by being there',
      pros: ['Warmth that makes even strangers relax naturally', 'Caring that can\'t leave someone in trouble alone', 'A straightforward heart that notices small happiness and celebrates it'],
      twist: 'Gentle to everyone, yet secretly the most possessive of all', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'Fennec Fox', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: 'A small strategist whose big ears never miss a chance',
      pros: ['Fine hearing that listens closely and stays a step ahead', 'The gap between a small body and bold decisions', 'An innocent charm and wit that puts people at ease'],
      twist: 'Looks carefree, but actually calculates the future carefully', match: 'Pomeranian', caution: 'Lion',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: 'Shiba Inu', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: 'A proud partner who keeps their own pace',
      pros: ['Inner strength that values personal conviction over others\' approval', 'A calmness that knows cleanliness and moderation', 'Loyalty that doesn\'t waver once decided'],
      twist: 'Cool on the outside, yet a tsundere who has somehow ended up beside the one they like', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'Black Panther', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: 'A lone beauty that melts into darkness. Once decided, no one can stop them',
      pros: ['Extraordinary focus when fixed on one point', 'The courage to cut a road no one walks alone', 'A mysterious charm felt through presence rather than words'],
      twist: 'Hard to approach, yet surprisingly clingy in front of someone they trust', match: 'White Lion', caution: 'Shiba Inu',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'Snow Leopard', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: 'A noble beauty living in snowy mountains. Quietly, yet surely, takes aim',
      pros: ['A strategist\'s eye surveying the situation from high ground', 'Supple agility hidden inside the stillness', 'Kindness so devoted it borders on clumsy'],
      twist: 'Looks cold, yet actually the loneliest of all', match: 'Arctic Fox', caution: 'Black Panther',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'Maine Coon', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: 'A reliable presence with grand dignity and a big heart',
      pros: ['Calm with presence, and generous', 'Caring and protective of the weak', 'Open-minded enough not to sweat the small stuff'],
      twist: 'Behind the cool king\'s face, eagerly waiting for the family to come home', match: 'Persian Cat', caution: 'Cheetah',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'Arctic Fox', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: 'An exceptionally refined seeker appearing from the white snowfield',
      pros: ['Delicate sensibility and observation that shine in quiet places', 'The curiosity to dig one thing down deep', 'A supple spirit that won\'t lose to the cold'],
      twist: 'Seems out of reach, yet rushes over with innocent joy before what they love', match: 'Snow Leopard', caution: 'Lion',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'Otter', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: 'A carefree healer spinning in circles in the water',
      pros: ['Natural cuteness that eases the room', 'Cooperation that takes friends by the hand and enjoys things together', 'Boundless curiosity and the drive to jump at anything'],
      twist: 'Always looks cheerful, yet wants to hold someone\'s hand when anxious', match: 'Harp Seal', caution: 'Eagle',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'Red Panda', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'A hot-blooded perfectionist you wouldn\'t guess from the fluffy look',
      pros: ['Passion and thoroughness for what they love', 'The self-paced ease of napping in the trees', 'A slightly goofy charm that makes onlookers smile'],
      twist: 'Laid-back, yet works harder than anyone for what they love', match: 'Tanuki', caution: 'Asian Black Bear',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'Capybara', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: 'A master of healing like a spring, unshaken by anything',
      pros: ['Extraordinary tolerance that can live peacefully with anyone', 'Stability that keeps its pace even when rushed', 'A presence that calms the room just by being nearby'],
      twist: 'Looks carefree, yet reads others\' feelings in fine detail', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'Bengal Tiger', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'A dominating presence everyone turns to at a single roar',
      pros: ['Overwhelming drive that charges ahead once decided', 'Nerve and glamour when it counts', 'A strong sense of duty to shield companions from danger'],
      twist: 'Looks strong, yet asks for affection properly when they want it', match: 'Lion', caution: 'Wolf',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'Border Collie', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: 'So quick-witted, and a slightly perfectionist caretaker',
      pros: ['Foresees what people feel and moves briskly', 'Problem-solving that finds the best way in any situation', 'Looks easily bored, yet is actually very sincere'],
      twist: 'Always looks at full power, yet sometimes wants to lean on someone', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'Lion', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: 'Style and courage fit for a throne. Will do anything for companions',
      pros: ['A commanding presence and a leader\'s nature that pulls everyone along', 'Proud and true to their word', 'The scale to never give up a big dream'],
      twist: 'Strong and cool, yet their face relaxes when praised', match: 'White Lion', caution: 'Wolf',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'Cheetah', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: 'A dashing, beautiful, disciplined challenger cutting through the wind',
      pros: ['Speed and execution that race straight for the goal', 'Refined taste and a strong sense of style', 'A mentality that turns rivalry into energy'],
      twist: 'Looks confident, yet is more nervous than anyone before a big match', match: 'Black Panther', caution: 'Capybara',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'Alpaca', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'Melting gentleness like a fluffy cloud',
      pros: ['A soft sense of security that quietly wraps around the heart', 'A peaceable, gentle nature that dislikes conflict', 'Also secretly hides a stubborn, strong core'],
      twist: 'Looks easygoing, yet once decided, a stubborn one who won\'t budge', match: 'Sheep', caution: 'Lion',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'Persian Cat', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: 'Noble like royalty, a gorgeous presence quietly adored',
      pros: ['Classy manners and refined taste', 'A quiet eye like one who reads hearts', 'Once attached, a sweetheart who stays close wherever you go'],
      twist: 'Acts aloof, yet actually the loneliest of all', match: 'Maine Coon', caution: 'Cheetah',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'Eagle', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: 'A king of overwhelming vision and decisiveness, eyeing prey from the sky',
      pros: ['A big-picture view surveying everything from high above', 'Sharp decisiveness that doesn\'t waver once decided', 'A tough spirit that endures solitude too'],
      twist: 'Looks cool and aloof, yet wishes for companions\' happiness more than anyone', match: 'Falcon', caution: 'Capybara',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'Harp Seal', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'A snow-dweller with round eyes full of melting comfort',
      pros: ['A round, soft charm that heals those who look', 'A laid-back pace that fits in anywhere', 'A tenderness so soft it brings tears'],
      twist: 'Looks dreamy, yet more sensitive to others\' pain than anyone', match: 'Otter', caution: 'Eagle',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'Deer', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: 'Lovely like a forest sprite, with a touching hidden strength',
      pros: ['Slender beauty and quick agility', 'Wary at first, yet devoted to those they trust', 'Gentle manners that blend naturally into any setting'],
      twist: 'Looks meek, yet astonishingly strong-willed', match: 'Rabbit', caution: 'Bengal Tiger',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'Panda', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: 'An exquisite balance of black and white. Natural comfort that makes you happy just by looking',
      pros: ['An aura so loved that anything seems forgivable', 'A genius at savoring happiness — eating and sleeping', 'A peace-lover who dislikes conflict'],
      twist: 'Looks laid-back, yet delivers when it matters', match: 'Capybara', caution: 'Cheetah',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'Corgi', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: 'Big confidence in short legs. A charge leader who charges into your arms with a cute grin',
      pros: ['Bright and friendly — quickly close with anyone', 'Courage that doesn\'t shrink even in a small body', 'A slightly giddy charm'],
      twist: 'Always smiling, yet secretly a sore loser who works hard', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'Asian Black Bear', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: 'A steady forest ally. Usually calm, but serious about what they protect',
      pros: ['Strong, protective love for family and companions', 'Deep as the forest, taking in others\' pain', 'Nerve and power when it counts'],
      twist: 'Looks laid-back, yet has a very delicate heart', match: 'Polar Bear', caution: 'Wolf',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'Eagle Owl', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: 'A learned philosopher lighting wisdom in the quiet of night',
      pros: ['Deep intellect that sees the essence of things', 'Loves the late-night hours of solitary thought', 'A good listener who gently wraps others\' worries'],
      twist: 'Looks composed, yet surprisingly clumsy', match: 'Turtle', caution: 'Cheetah',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'Dolphin', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: 'A popular one racing freely through the sea, equal parts smart and sunny',
      pros: ['Social skill that connects with anyone instantly', 'Intellectual curiosity and fast learning', 'Kindness that rejoices in others\' joy as if it were their own'],
      twist: 'Always bright and popular, yet needs time alone too', match: 'Penguin', caution: 'Eagle',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'Koala', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: 'A mellow, peace-loving healer napping in the trees',
      pros: ['A relaxed sense of time that loosens everyone around', 'A self-paced ease that keeps a healthy distance from stress', 'Honest and loved by all, just as they look'],
      twist: 'Looks lazy, yet absorbs themselves amazingly in what they love', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'Penguin', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: 'Waddles on the ice, yet is a deeply affectionate team-builder',
      pros: ['Values companions — unshakable bonds and cooperation', 'Flexibility to adapt to any environment', 'Serious, sincere, and a little clumsy'],
      twist: 'Looks full of charm, yet is actually firm about manners and boundaries', match: 'Dolphin', caution: 'Wolf',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'Rabbit', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'Fluffy ears that catch rumors from somewhere — an expert at being loved',
      pros: ['A delicate antenna that notices even small changes', 'The power to soothe everyone with adorable gestures', 'Amazing quickness and jumping power'],
      twist: 'Looks gentle, yet has a strong will and hates to lose', match: 'Deer', caution: 'Bengal Tiger',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'Pug', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'A wrinkly face with addictive charm. A mood-maker who makes everyone smile',
      pros: ['A unique cuteness that makes you smile just looking', 'Social skill that sits naturally at the center of a crowd', 'A foodie sensitive to delicious things'],
      twist: 'Always looks sleepy, yet more sensitive to feelings than anyone', match: 'Pomeranian', caution: 'Lion',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'Pomeranian', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'A bubbly idol wrapped in fluffy cloud-like fur',
      pros: ['Bright and lively — a mood-maker who energizes everyone around', 'A sweetheart spreading charm with a tiny body', 'Social skill to befriend anyone quickly'],
      twist: 'Looks cute, yet proud and hates to lose', match: 'Fennec Fox', caution: 'Black Panther',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'Bichon Frise', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: 'A spoiled darling with cotton-candy cuteness',
      pros: ['The power of fluffy charm to melt everyone around', 'Loves being with people — a deeply affectionate nature', 'Bright and quick to bounce back'],
      twist: 'Looks only cute, yet is capable with strong preferences', match: 'Pomeranian', caution: 'Black Panther',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'Samoyed', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: 'A trademark pure-white smile. A snow angel who stays by anyone\'s side',
      pros: ['The power to brighten a room with a smile that never fades', 'Devotion that leans in beside people and treasures family', 'Soft and kind-hearted, exactly as they look'],
      twist: 'Behind the smile, actually tends to hold worries alone', match: 'Polar Bear', caution: 'Black Panther',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'Red Fox', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'An imp with orange fur and plenty of wit and charm',
      pros: ['Quick wits and sharpness that never miss a chance', 'Somewhat mysterious, appealing charm', 'Focus so intense it borders on cunning'],
      twist: 'Looks mischievous, yet actually thinks of others more than anyone', match: 'Tanuki', caution: 'Lion',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'White Tiger', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: 'A noble, aloof beauty shining bright in white fur',
      pros: ['Elegance and presence that keeps others at bay', 'Sharp focus that never lets the target escape', 'A lone heart that won\'t bend its beliefs'],
      twist: 'Looks cold, yet endlessly sweet to those they trust', match: 'Lion', caution: 'Wolf',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'Russian Blue', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: 'A mysterious, gentle nobleman with quiet light in silver fur',
      pros: ['Quiet, composed bearing and refined air', 'A little wary — careful about whom they open up to', 'Once attached, quietly stays close with devotion'],
      twist: 'Looks cold, yet secretly hides a wish to be babied', match: 'Persian Cat', caution: 'Cheetah',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'Scottish Fold', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: 'Cute folded ears — a gentle, easygoing lump of comfort',
      pros: ['Heals viewers with round eyes and a relaxed pose', 'Good at joining a group — mild and cooperative', 'Good at relaxing in quiet places'],
      twist: 'Looks gentle, yet a fairly thorough go-my-own-way type', match: 'Persian Cat', caution: 'Wolf',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: 'Orange Tabby', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'Charm so shameless it\'s adorable. A generous favorite loved by all',
      pros: ['Endearing, friendly character', 'Bold, thick-skinned, a bit big-hearted', 'Loves eating — a master at savoring happiness'],
      twist: 'Looks laid-back, yet sharp in observation', match: 'Shiba Inu', caution: 'Cheetah',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: 'Lucky Pig', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'A god of luck loved by all. Calls in happiness with smiles and meals',
      pros: ['Full of charm — brightens a room just by being there', 'A foodie who knows delicious things inside out', 'Thick-skinned and carefree — a cheerful optimist'],
      twist: 'Looks relaxed, yet has a solid sense of money', match: 'Panda', caution: 'Wolf',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'Quokka', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: 'The happiest-looking smile in the world. An angel who melts hearts',
      pros: ['Pure charm that smiles defenselessly at anyone', 'Curious, quick to leap at anything new', 'Photogenic and supremely lovable'],
      twist: 'Always smiling, yet sensitive and lonely', match: 'Koala', caution: 'Wolf',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'Meerkat', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'A team of lookouts with superb teamwork and a busybody streak',
      pros: ['A sense of duty that always watches over companions\' safety', 'A sharp observation eye scanning from an upright stance', 'Strong bonds that treasure family and team'],
      twist: 'On edge watching everyone, yet really just wants to feel safe', match: 'Tanuki', caution: 'Eagle',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'Tanuki', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: 'Trusting and easily fooled — a pure-hearted neighborhood favorite',
      pros: ['A pure heart that trusts people, and warm tolerance', 'The power to soothe the room with a relaxed bearing', 'Surprisingly handy, with plenty of life wisdom'],
      twist: 'Looks laid-back, yet more sensitive to others\' pain than anyone', match: 'Raccoon', caution: 'Wolf',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'Raccoon', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'A mischievous foodie. A dapper master who handles anything neatly',
      pros: ['Nimble hands that do anything neatly', 'Curious, challenging new things one after another', 'A slightly playful nature that brightens the room'],
      twist: 'Looks playful, yet very sensitive and hardworking', match: 'Tanuki', caution: 'Lion',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'Squirrel', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: 'A tiny hard worker diligently gathering nuts',
      pros: ['Steadiness good at saving bit by bit', 'Darting about with loads of charm and agility', 'Solid crisis management, never a slip'],
      twist: 'Busy as they are, actually love a slow cup of tea', match: 'Rabbit', caution: 'Wolf',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'Polar Bear', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: 'Standing on the icy land — pure-white, big-hearted tolerance',
      pros: ['Big and gentle — the security of being protected', 'Patience that won\'t lose to harsh environments', 'Open-minded and not fussy about details'],
      twist: 'Looks big and tough, yet actually a big baby', match: 'Samoyed', caution: 'Lion',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: 'Horse', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: 'A mood-maker of freedom and passion galloping across the land',
      pros: ['Strong forward drive, full of action', 'Energetic charisma that pulls people along', 'Straightforward and sincere — refreshing'],
      twist: 'Looks like a free spirit, yet utterly devoted to those they love', match: 'Dolphin', caution: 'Turtle',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'Sheep', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'Soft as fluffy fur — a gentle soul loved by everyone',
      pros: ['Gentle and kind, dislikes conflict', 'Cooperation that shows its power with companions', 'A slightly anxious charm'],
      twist: 'Looks meek, yet digs in on what they love', match: 'Alpaca', caution: 'Lion',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'Falcon', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: 'A one-hit-KO speed star diving at 300 km/h',
      pros: ['Decisiveness and speed charging straight without hesitation', 'A sharp eye sizing up prey from high places', 'High focus and cool aesthetics'],
      twist: 'Strikes a cool pose, yet is playful in front of companions', match: 'Eagle', caution: 'Capybara',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'Peacock', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: 'A gorgeous, proud star spreading its feathers to dazzle',
      pros: ['A gorgeous aura and taste that catches the eye', 'Performance power that shines brighter when praised', 'High pride and skill at self-expression'],
      twist: 'Looks full of confidence, yet deflates without praise', match: 'Flamingo', caution: 'Wolf',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'Flamingo', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'Standing on long pink legs — graceful and stylish, the flower of the flock',
      pros: ['Loves living in a flock — social and bright', 'Graceful style and outstanding taste', 'The balance of standing on one leg = dexterity'],
      twist: 'Stylish and gorgeous, yet a caring friend who thinks of others', match: 'Peacock', caution: 'Wolf',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'Duck', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'Paddling on the calm water — easygoing and loved, a healer',
      pros: ['Mild and cooperative with everyone', 'Calm above the water, yet paddling hard underneath — a hard worker', 'A somewhat scatterbrained charm'],
      twist: 'Looks laid-back, yet is capable and strong-willed', match: 'Penguin', caution: 'Lion',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'Parrot', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'A lively mood-maker brightening rooms with colorful feathers and chatter',
      pros: ['A good talker who brightens those around', 'Mimicry-style learning that remembers words exactly', 'Colorful, individualistic charm'],
      twist: 'Looks talkative, yet also values time to think alone', match: 'Peacock', caution: 'Wolf',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'Turtle', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'Slow but never steps back. A symbol of longevity and wisdom',
      pros: ['Stability that never hurries or panics, keeping its own pace', 'Calm wisdom that thinks in the long term', 'Self-paced to the point of stubbornness'],
      twist: 'Looks slow, yet its strength at the finish line is guaranteed', match: 'Capybara', caution: 'Cheetah',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'Orca', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: 'Called the king of the sea — a black-and-white nobleman of intellect and charisma',
      pros: ['High intelligence and sociality that hunt cooperatively', 'Clear-cut, decisive judgment', 'Charisma that leads the pod'],
      twist: 'The cool sea king is playful in front of companions too', match: 'Dolphin', caution: 'Wolf',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'Fur Seal', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: 'A nimble, curious kid moving freely between sea and land',
      pros: ['A smart, handy side that spins a ball on its nose', 'Free-spirited drive swimming briskly through the sea', 'A bundle of charming gestures'],
      twist: 'Looks cheerful, yet a big baby who gets lonely', match: 'Otter', caution: 'Eagle',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'White Lion', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: 'A phantom noble king with white mane flowing',
      pros: ['Awe-inspiring presence and a leader\'s bearing', 'Proud and strong in upholding beliefs', 'A warm heart that protects companions'],
      twist: 'Strong and gallant, yet lonelier than anyone and craving affection', match: 'Lion', caution: 'Wolf',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'Siberian Tiger', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: 'The mightiest tiger in history, ruling the bitter cold',
      pros: ['Overwhelming toughness and vitality that defies heavy snow', 'Independence guarding a vast territory alone', 'Tenacious persistence that never lets prey escape'],
      twist: 'Even a fearless beast is surprisingly clingy before companions', match: 'White Tiger', caution: 'Wolf',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: 'Akita', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: 'Famous as Hachiko — a stately Japanese dog full of loyalty',
      pros: ['Deep loyalty that serves the chosen master for life', 'A steady, composed, dignified bearing', 'Bravery and duty in protecting family'],
      twist: 'Looks cool and silent, yet deeply loving and wanting to be babied', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'Yak', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: 'A robust, gentle worker enduring the cold of the highlands',
      pros: ['Patience and stamina to stand firm in any environment', 'Devotion working quietly for others', 'Mild and dislikes conflict'],
      twist: 'Looks sluggish, yet very delicate and kind', match: 'Sheep', caution: 'Lion',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: 'Swan', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: 'Gliding gracefully across the lake — a symbol of refined beauty',
      pros: ['Graceful movements and elegant beauty', 'A hard worker paddling furiously beneath the surface', 'Devoted, cherishing the bond once formed'],
      twist: 'Looks graceful, yet works harder underwater than anyone', match: 'Peacock', caution: 'Wolf',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'Axolotl', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'Fluffy gills full of charm — a healer like an eternal child',
      pros: ['An uncanny cuteness that makes you smile just looking', 'A pure heart that never forgets childlike wonder', 'Curiosity interested in everything'],
      twist: 'Looks innocent, yet has the toughness to regenerate fully', match: 'Rabbit', caution: 'Eagle',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'Chinchilla', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: 'The softest fur in the world — a neat little princess',
      pros: ['A gentle, fine heart like its fluffy coat', 'Loves cleanliness, tidying up with dust baths', 'Agile, leaping around high places'],
      twist: 'Treasured like a princess, yet actually patient', match: 'Rabbit', caution: 'Wolf',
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
    var eyeLb = f.edge >= 0.62 ? 'Sharp eyes' : f.edge >= 0.42 ? 'Intelligent eyes' : 'Soft eyes';
    var auraLb = f.bright >= 0.58 ? 'Gorgeous and clear' : f.bright <= 0.30 ? 'Deep and calm' : 'Faintly kind';
    var energyLb = energy >= 72 ? 'Overflowing energy' : energy >= 55 ? 'Moderately steady power' : 'Quietly composed';
    return [{ key: 'Eyes', lb: eyeLb, v: eye }, { key: 'Vibe', lb: auraLb, v: aura }, { key: 'Energy', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: 'Water', key: 'Calm', color: '#6fb2ff', tip: 'Deep navy-black tones and a composed expression; a habit of breathing slowly like water' },
    geum: { label: 'Metal', key: 'Decisiveness', color: '#e3e3ea', tip: 'White-silver accents and a crisp impression; a habit of ending sentences cleanly' },
    hwa: { label: 'Fire', key: 'Passion', color: '#ff7b7b', tip: 'Red-orange accents and a bright smile; recharging in sunlight' },
    to: { label: 'Earth', key: 'Stability', color: '#e0b05a', tip: 'Beige-brown tones and a comfortable smile; regular meals and walks' },
    mok: { label: 'Wood', key: 'Growth', color: '#5fcf96', tip: 'Green-mint accents and a natural expression; keeping greenery close' }
  };
  var TYPES = {
    su: { name: 'Tough-inside, Soft-outside', line: 'Like quietly pooled water — calm on the surface, with a hard strength hidden inside.' },
    geum: { name: 'Decisive Breakthrough', line: 'Like sharp-edged metal — walking straight down the path they believe in.' },
    hwa: { name: 'Radiant Passion', line: 'Like a bright burning fire — warmly lighting up those around.' },
    to: { name: 'Mild and Trustworthy', line: 'Like the broad earth — a trustworthy type who brings peace beside them.' },
    mok: { name: 'Growing Inspiration', line: 'Like a tree growing straight — slowly but never breaking, always reaching up.' }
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
    var firstLine = e1.label + '\'s ' + e1.key + ' and ' + e2.label + '\'s ' + e2.key + ' mixed into a "' + ty.name + '" impression';
    var firstNote = ty.line + ' ' + e1.label + ' energy is the base, and ' + e2.label + ' energy adds a single line.';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: 'Wealth & Money', v: jaemul }, { key: 'Benefactor luck', v: gwiin }, { key: 'Popularity & charm', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = 'Upper face: bright and open — a clear forehead energy means quick thinking and the cleverness to find one\'s path early.';
    else if (f.top < 0.3) sang = 'Upper face: quietly covered — a calm forehead, deeper inside than they appear, a late bloomer who shines more in the second half.';
    else sang = 'Upper face: well balanced — thought and will in good balance, growing steadily at their own pace.';

    if (e >= 0.60 && c >= 0.15) jung = 'The lines of the eyes and mid-face are sharp and clear — quick to judge, crisp in decision.';
    else if (e >= 0.40) jung = 'The mid-face is stable and the eyes are quiet — giving the trustworthiness of someone who hears you out.';
    else jung = 'Soft eyes with a broad mid-face — giving a sense of security and tolerance.';

    if (f.bot >= 0.48 && warm > 0.15) ha = 'The lower face is warm and the mouth soft — even without many words, warmth reaches others.';
    else if (f.bot < 0.3) ha = 'The lower face is crisply tightened — not quick to show feelings, but once told, sincerity lingers long.';
    else ha = 'The lower face supports well — things are finished cleanly, and promises are kept.';

    var early;
    if (f.top >= f.bot + 0.03) early = 'A briskly opening flow — adapts quickly to new places and finds their own world early.';
    else if (f.top < f.bot - 0.05) early = 'A slowly blooming flow — the experience of unfamiliar times becomes a solid foundation later.';
    else early = 'An evenly growing flow — stacking basics at their own pace without big upheaval.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = 'A flow where ability shows as lines — judgment and drive come alive, firmly fixing one\'s standing.';
    else if (b >= 0.55) middle = 'A brightly spreading flow — people and chances gather; a good time to make your name known.';
    else middle = 'A quietly stacking flow — steadiness and trust become the greatest weapons.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'A flow of ease and warmth — people gather near, and warmth returns as much as given.';
    else if (b < 0.35) late = 'A deep, slow-ripening flow — inner depths stored in youth quietly radiate.';
    else late = 'A calm, stable flow — keep your own rhythm without forcing it, and you enjoy long and well.';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: 'Upper face · forehead energy', text: sang }, { key: 'Eyes · mid-face', text: jung }, { key: 'Mouth · lower face', text: ha }],
      life: [{ key: 'Early years', text: early }, { key: 'Middle years', text: middle }, { key: 'Later years', text: late }],
      tip: e1.tip + '.' + (k1 === 'geum' || k1 === 'su' ? 'A slight smile makes it even luckier.' : 'Holding eye contact a bit longer increases a good impression.'),
      animalLine: 'The flow of qi is ' + e1.label + '\'s ' + e1.key + ', and the close resonates with ' + m.main.name + '\'s presence.'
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
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">Ad</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 Animal Face Test · Photo analysis result</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="The photo you chose"></div><span class="an-side-cap">Your photo</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">Sync rate <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">Your animal match</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">3 strengths of this animal</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ Gap charm</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Face-reading points <span class="an-sec-sub">Photo analysis values</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Good partner · Animal to watch</div><div class="an-pair">' +
          '<div class="good"><span>💛 Good partner</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ Watch out for</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Top 3 closest animals</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 Reading from traditional face-reading</div>' +
          '<div class="an-gwan-type"><span class="k">First impression · Energy type</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">Three fortunes of face-reading <span>Based on photo analysis</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">Impression points by area <span>Upper · Middle · Lower face</span></div>' + parts +
          '<div class="an-gwan-h">Flow of early, middle and later years</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 One luck tip from face-reading</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' An entertainment reading borrowing traditional face-reading terms.</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 Save result card image</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 Copy &amp; share result</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">Try another photo</button>' +
        '</div>' +
        '<p class="an-disclaimer">Fortune-telling and face-reading are for entertainment and reference; your photo never leaves this device.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 Hongwol Saju DayLuck · Animal Face Test\n' +
      'The animal living inside me is [' + sp.name + ']' + sp.emoji + ' (sync rate ' + m.sync + '%)\n' +
      '"' + sp.tagline + '"\n' +
      '🔮 Face-reading in a line: ' + g.firstLine + '\n' +
      '👉 Out of 62 animals, which one looks most like you? https://dayluck.net/en/#animal';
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
    ctx.fillText('Hongwol Saju · Animal Face Test', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/en', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('Your photo', px + pw / 2, 668);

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
    ctx.fillText('Your animal match', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('Sync rate ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 Face-reading in a line', W / 2, gy);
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
    ctx.fillText('Hongwol Saju · dayluck.net/en', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('Animal Face Test & face-reading for entertainment', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ Copied! Paste it anywhere'); else { try { G.prompt('Long-press to copy the text below', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 Creating card…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ Result card saved!'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ Saving seems tricky. Long-press to save the image'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ Could not save the image'); }
    };
    img.onerror = function () { flash(btn, '⚠ Could not save the image'); };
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
    if (!okType) { alert('Only image files can be chosen (JPG · PNG · WEBP)'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('Could not load the photo. Please try another one.'); };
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
    var texts = ['Analyzing eyes, contour, vibe and tones…', 'Analyzing eyes…', 'Analyzing contour and vibe…', 'Analyzing tones…', 'Searching for your closest animal…'];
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
        if (typeof G.save === 'function') { try { G.save('Animal Face Test', '[' + m.main.name + ']' + m.main.emoji + ' sync rate ' + m.sync + '% · ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>Could not analyze the photo. Please try another one.</p></div>';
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
      '<h2>Animal Face Test · The animal that looks like you</h2>' +
      '<p class="sub">One photo is enough. Out of ' + SPECIES.length + ' carefully chosen animals, we\'ll happily show the one that looks most like you, plus a <b>face-reading</b> take.</p>' +
      '<div class="an-privacy">🔒 Your photo is not stored or sent to a server — it is analyzed only on this device.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>Drag a photo here, or press the button below</b>' +
          '<p class="sub" style="margin:2px 0 0">A front-facing portrait works best · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 Choose a photo</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 Take with camera</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="Preview of the chosen photo"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">Analyzing eyes, contour, vibe and tones…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 How your photo is handled</h3><p class="sub" style="margin:0">Your photo is processed only on this device as a 64×64 pixel Canvas and is never sent to a server. The result card image is saved to your device only when you press the button.</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
