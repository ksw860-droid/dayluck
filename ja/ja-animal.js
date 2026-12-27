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
    { id: 'husky', name: 'シベリアンハスキー', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: '鋭い目つきの奥に、忠誠心を秘めた頼もしい相棒',
      pros: ['一度心を許した相手は最後までそばに置く義理の深さ', '氷の上でも道を見つける機転と判断力', 'つらいときほど瞳が澄んでいく大胆さ'],
      twist: '冷たい印象とは裏腹に、好きな人の前ではしっぽが止まらない甘え上手', match: 'ゴールデンレトリバー', caution: 'フェネック',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'オオカミ', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: '静かで芯の強いカリスマ。身内は最後まで守り抜く義理派',
      pros: ['群れより先に方向を読む、静かなリーダーシップ', '真ん中に立つより流れを見抜く冷静な判断力', '手間をかけて築いた関係を長く大切にする'],
      twist: 'ひとりの時間を愛するけれど、本当は仲間の声を誰よりも待っている', match: '秋田犬', caution: 'アカギツネ',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'ゴールデンレトリバー', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'いるだけで空気がやわらぐ、太陽のような人たらし',
      pros: ['初対面の人とも自然に打ち解けるあたたかさ', '困っている人を放っておけない面倒見の良さ', '小さな幸せに気づいて喜べる素直な心'],
      twist: '誰にでも優しいのに、実はいちばん独占欲が強いのはひそかな本音', match: '柴犬', caution: 'クロヒョウ',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'フェネック', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: '大きな耳でチャンスを逃さない、小柄な策士',
      pros: ['周りの声をよく聞き、先回りできる耳の良さ', '小さな体で大胆な決断をするギャップ', '人を和ませるあどけなさと機転'],
      twist: '自由気ままに見えて、実はしっかり先のことを計算している', match: 'ポメラニアン', caution: 'ライオン',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: '柴犬', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: '自分のペースを守る、誇り高き和の相棒',
      pros: ['人の顔色より自分の信念を大切にする芯の強さ', '清潔感と節度をわきまえた落ち着き', '一度決めたらブレない忠誠心'],
      twist: 'クールなのに、好きな人にはいつのまにか寄り添っているツンデレ', match: 'ゴールデンレトリバー', caution: 'クロヒョウ',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'クロヒョウ', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: '闇に溶ける孤高の美。一度決めたら誰にも止められない',
      pros: ['一点に集中したときの並外れた集中力', '人のいない道をひとりで切り開く勇気', '言葉より気配で伝わる神秘的な魅力'],
      twist: '近寄りがたいのに、信頼した相手の前では意外と甘えた', match: 'ホワイトライオン', caution: '柴犬',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'ユキヒョウ', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: '雪の山に住む気高き美獣。静かに、しかし確実に狙いを定める',
      pros: ['高い場所から状況を見晴らす戦略眼', '静けさのなかに秘めたしなやかな瞬発力', '不器用なほど一途なやさしさ'],
      twist: 'つめたく見えて、実は誰よりも寂しがり屋', match: 'ホッキョクギツネ', caution: 'クロヒョウ',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'メインクーン', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: '堂々とした風格のなかに、大きな愛を抱えた頼れる存在',
      pros: ['存在感のある落ち着きと包容力', '面倒見がよく、弱いものを守る正義感', '細かいことは気にしないおおらかさ'],
      twist: 'クールな王者の顔の裏で、家族の帰りを待ちわびている', match: 'ペルシャ猫', caution: 'チーター',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'ホッキョクギツネ', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: '真っ白な雪原から現れる、とびきり上品な探究者',
      pros: ['静かな環境でこそ輝く、繊細な感性と観察力', 'ひとつのことを深く掘り下げる探究心', '寒さにも負けない、しなやかな精神力'],
      twist: '高嶺の花に見えて、好きなものの前では駆け寄る無邪気さ', match: 'ユキヒョウ', caution: 'ライオン',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'カワウソ', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: '水の中でくるくる回る、自由気ままな癒やし役',
      pros: ['場をなごませる天然の愛嬌', '仲のよい人とは手を取って一緒に楽しむ協調性', '好奇心旺盛で、なんにでも飛びつく行動力'],
      twist: 'いつもご機嫌に見えて、不安なときは誰かの手を握りたい', match: 'タテゴトアザラシ', caution: 'ワシ',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'レッサーパンダ', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'ふわふわの見た目からは想像できない、熱いこだわり派',
      pros: ['好きなことへの情熱と徹底ぶり', '木の上で昼寝するマイペースさ', '見ている人を笑顔にする、ちょっと間の抜けた愛嬌'],
      twist: 'のんびり屋なのに、好きなことのためなら誰より頑張る', match: 'タヌキ', caution: 'ツキノワグマ',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'カピバラ', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: '何が起きても動じない、泉のような癒やしの巨匠',
      pros: ['どんな相手とも平和に過ごせる並外れた包容力', '急かされても自分のペースを保つ安定感', '近くにいるだけで周囲を落ち着かせる存在感'],
      twist: 'マイペースに見えて、実は周りの気持ちを細かく察している', match: 'パンダ', caution: 'チーター',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'ベンガルトラ', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'ひとたび吼えれば誰もが振り向く、存在感あふれる支配者',
      pros: ['決めたら迷わず突き進む圧倒的な行動力', 'ここぞというときの度胸と華やかさ', '仲間を危険から守る強い責任感'],
      twist: '強そうに見えて、実は甘えたいときはちゃんと甘える', match: 'ライオン', caution: 'オオカミ',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'ボーダーコリー', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: '頭の回転が速すぎる、ちょっぴり完璧主義の世話焼き',
      pros: ['人の気持ちを先読みし、てきぱき動ける機転', 'どんな状況でも最善を探す問題解決力', '飽きっぽく見えて、実はとても誠実'],
      twist: 'いつも能力全開に見えて、本当は誰かに甘えたいときがある', match: 'ゴールデンレトリバー', caution: 'クロヒョウ',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'ライオン', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: '王座にふさわしい風格と勇気。仲間のためなら何でもする',
      pros: ['堂々とした存在感とみんなを引っ張るリーダー気質', '誇り高く、約束を守る男気', '大きな夢を諦めないスケールの大きさ'],
      twist: '強くてカッコいいのに、褒められると実は顔がゆるむ', match: 'ホワイトライオン', caution: 'オオカミ',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'チーター', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: '颯爽と風を切る、美しくもストイックな挑戦者',
      pros: ['目標へまっしぐらに走るスピードと実行力', '洗練された美意識とスタイルの良さ', '競争心をエネルギーに変えるメンタル'],
      twist: '強気に見えて、実は勝負の前は誰より緊張している', match: 'クロヒョウ', caution: 'カピバラ',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'アルパカ', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'ふわふわの雲のような、とろけるやさしさの持ち主',
      pros: ['人の心をそっと包む、ふんわりした安心感', '争いを好まない平和主義と穏やかさ', '実は頑固な芯の強さも隠し持っている'],
      twist: 'おっとりに見えて、実は一度決めたら譲らない頑固者', match: 'ヒツジ', caution: 'ライオン',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'ペルシャ猫', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: '王族のように気高く、静かに愛されるゴージャスな存在',
      pros: ['高級感のある振る舞いと上品な美意識', '人の心を読むような、静かな観察眼', '一度懐くと、どこまでも寄り添う甘え上手'],
      twist: 'ツンとしているのに、実は誰より寂しがり屋', match: 'メインクーン', caution: 'チーター',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'ワシ', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: '大空から獲物を見据える、圧倒的な視野と決断力の王',
      pros: ['高い視点から全体を見渡す大局観', 'ひとたび決めたらぶれない鋭い決断力', '孤独にも耐える強靭な精神力'],
      twist: 'クールで孤高に見えて、実は仲間の幸せを誰よりも願っている', match: 'ハヤブサ', caution: 'カピバラ',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'タテゴトアザラシ', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'まんまるの瞳に、とろけるような癒やしをたたえた雪の住人',
      pros: ['見る人を癒やす、まるくてやわらかな愛敬', 'のんびり屋のマイペースで、どんな場所にもなじむ', '涙もろいほど優しい感受性'],
      twist: 'ぽやっとしているようで、人の心の痛みには誰より敏感', match: 'カワウソ', caution: 'ワシ',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'シカ', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: '森の妖精のように可憐で、けなげな強さを秘めた存在',
      pros: ['すらりと伸びた美しさと、とっさの俊敏さ', '警戒心が強いぶん、信じた相手には一途', '物腰やわらかく、どんな場にも自然になじむ'],
      twist: 'おとなしく見えて、実は驚くほど芯が強い', match: 'ウサギ', caution: 'ベンガルトラ',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'パンダ', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: '白と黒の絶妙なバランス。見ているだけで幸せになる天然の癒やし',
      pros: ['何をしても許されそうな、抜群の愛されオーラ', 'ゴロゴロ食べて眠る、幸せを満喫する天才', '争いを嫌う平和主義者'],
      twist: 'のんびりしているように見えて、実はやるときはやる', match: 'カピバラ', caution: 'チーター',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'コーギー', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: '短い足に大きな自信。にかわいく懐に飛び込む切り込み隊長',
      pros: ['明るさと人懐っこさで、誰とでもすぐ仲良くなれる', '小さな体でも物おじしない勇気', 'ちょっぴりお調子者な愛嬌'],
      twist: 'いつも笑顔なのに、実は負けず嫌いの努力家', match: '柴犬', caution: 'クロヒョウ',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'ツキノワグマ', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: '森のどっしりした味方。普段は穏やか、でも守るものには本気',
      pros: ['家族や仲間を守る、力強い包容力', '森のように懐深く、人の痛みを受け止める', 'いざというときの度胸と迫力'],
      twist: 'のんびり屋に見えて、実はとても繊細な心の持ち主', match: 'ホッキョクグマ', caution: 'オオカミ',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'ワシミミズク', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: '夜の静けさに知恵を灯す、物知りな哲学者',
      pros: ['物事の本質を見抜く深い知性', '夜更けにひとり考える、思索の時間を愛する', '聞き上手で、悩みをそっと包み込む'],
      twist: '落ち着いて見えて、実は意外とおっちょこちょい', match: 'カメ', caution: 'チーター',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'イルカ', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: '海を自由に駆ける、知性と陽気さを併せ持つ人気者',
      pros: ['誰とでもすぐ心を通わせる対人スキル', '知的好奇心と学ぶスピードの速さ', '人の喜びをわがことのように喜べる優しさ'],
      twist: 'いつも明るくて人気者でも、実はひとりになりたい時間がある', match: 'ペンギン', caution: 'ワシ',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'コアラ', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: '木の上でうたた寝する、まったり平和主義の癒やし系',
      pros: ['ゆったりした時間感覚で、周りまでほぐす力', 'ストレスとうまく距離を取るマイペースさ', '見た目どおり、誰からも愛される素直さ'],
      twist: 'なまけものに見えて、好きなことには驚くほど没頭する', match: 'パンダ', caution: 'チーター',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'ペンギン', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: '氷の上をよちよち歩く、実は情に厚い結束力の担当',
      pros: ['仲間を大切にする、ゆるぎない絆と協調性', 'どんな環境にも順応するしなやかさ', '真面目で誠実な、ちょっと不器用なところ'],
      twist: '愛嬌たっぷりに見えて、実は礼儀とけじめにしっかりした人', match: 'イルカ', caution: 'オオカミ',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'ウサギ', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'ふわふわの耳でどこかのうわさを聞きつける、愛され上手',
      pros: ['小さな変化にも気づく、繊細なアンテナ', 'かわいらしい所作で周囲を和ませる力', '驚くべき瞬発力とジャンプ力'],
      twist: 'おとなしそうに見えて、実は芯が強く負けず嫌い', match: 'シカ', caution: 'ベンガルトラ',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'パグ', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'しわしわの顔にクセになる愛嬌。みんなを笑顔にするムードメーカー',
      pros: ['見ているだけで笑顔になる、独特の愛らしさ', '人の輪の中心に自然といられる社交性', '食いしん坊で、美味しいものに敏感'],
      twist: 'いつも眠そうに見えて、実は誰より人の気持ちに敏感', match: 'ポメラニアン', caution: 'ライオン',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'ポメラニアン', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'ふわふわの雲のような毛に包まれた、元気いっぱいのアイドル',
      pros: ['明るく元気で、周りまで元気にするムードメーカー', '小さな体で愛嬌を振りまく甘え上手', 'どんな人ともすぐ仲良くなれる社交性'],
      twist: 'かわいらしく見えて、実はプライドの高い負けず嫌い', match: 'フェネック', caution: 'クロヒョウ',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'ビションフリーゼ', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: '真っ白な綿菓子のような愛らしさの、甘えん坊の寵児',
      pros: ['ふわふわの愛嬌で周囲をメロメロにする力', '人といることが好きな、愛情深い性格', '明るくて切り替えが早い前向きさ'],
      twist: 'かわいいだけに見えて、実はしっかり者でこだわりも強い', match: 'ポメラニアン', caution: 'クロヒョウ',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'サモエド', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: '真っ白な笑顔がトレードマーク。誰にでも寄り添うスノーエンジェル',
      pros: ['いつも笑顔を絶やさない、場を明るくする力', '人に寄り添い、家族を大切にする献身性', '見た目どおりの、やわらかく優しい心'],
      twist: '笑顔の陰で、実はひとりで悩みを抱え込みやすい', match: 'ホッキョクグマ', caution: 'クロヒョウ',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'アカギツネ', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'オレンジの毛並みが映える、機転と魅力にあふれた小悪魔',
      pros: ['とっさの機転と抜け目なさで、チャンスを逃さない', 'どこかミステリアスで、人を惹きつける魅力', 'ひとつのことに集中する狡猾なまでの集中力'],
      twist: 'いたずら好きに見えて、実は誰よりも相手を思いやっている', match: 'タヌキ', caution: 'ライオン',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'ホワイトタイガー', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: '白い毛並みに凛と輝く、高貴で孤高の美獣',
      pros: ['他を寄せ付けない気品と存在感', '狙った獲物を逃さない鋭い集中力', '信念を曲げない孤高の心'],
      twist: '冷たく見えて、実は信頼した相手にはとことん甘い', match: 'ライオン', caution: 'オオカミ',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'ロシアンブルー', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: '銀色の毛並みに静かな光を宿す、神秘的で穏やかな貴公子',
      pros: ['静かで落ち着いた佇まいと上品な雰囲気', '警戒心がやや強めで、心を許す相手を選ぶ慎重さ', '一度懐くと、静かに寄り添い続ける一途さ'],
      twist: 'つめたく見えて、実は甘えたい気持ちをこっそり隠している', match: 'ペルシャ猫', caution: 'チーター',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'スコティッシュフォールド', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: '折れた耳が愛らしい、穏やかでマイペースな癒やしの塊',
      pros: ['丸い瞳とのんびりした佇まいで、見る人を癒やす', '人の輪に入るのが得意な、温和で協調的な性格', '静かな場所でくつろぐのが上手'],
      twist: 'おとなしく見えて、実はかなりのマイペース主義者', match: 'ペルシャ猫', caution: 'オオカミ',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: '茶トラ', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'ふてぶてしいほど愛嬌たっぷり。みんなに愛されるおおらかな人気者',
      pros: ['どこか愛嬌のある、人懐っこい人柄', '大胆で図太い、ちょっぴり太っ腹なところ', '食べることを愛する、幸せを満喫する達人'],
      twist: 'のんびり屋に見えて、実は観察力が鋭い', match: '柴犬', caution: 'チーター',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: '福ブタ', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'みんなから愛される福の神。笑顔とごはんで幸せを呼び込む',
      pros: ['愛嬌たっぷりで、いるだけで場を明るくする', '食いしん坊で、美味しいものを知り尽くす', '図太くてくよくよしない楽天家'],
      twist: 'のんびりに見えて、実はお金の感覚がしっかりしている', match: 'パンダ', caution: 'オオカミ',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'クオッカ', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: '世界一幸せそうな笑顔の持ち主。みんなの心を解かす天使',
      pros: ['誰にでも無防備に笑いかける、純粋な愛嬌', '好奇心旺盛で、新しいものにすぐ飛びつく', '写真に映える、とびきりの愛されキャラ'],
      twist: 'いつも笑っているけど、実は繊細で寂しがり屋', match: 'コアラ', caution: 'オオカミ',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'ミーアキャット', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'みんなで見張る、チームワーク抜群の世話焼きルックアウト',
      pros: ['仲間の安全をいつも気にかける責任感', '直立して周囲を見渡す、鋭い観察眼', '家族やチームを大切にする結束力'],
      twist: 'ピリピリしてみんなを見張るけれど、本当は安心したいだけ', match: 'タヌキ', caution: 'ワシ',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'タヌキ', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: '人を疑わず、ころっと騙されちゃう純心なご近所の人気者',
      pros: ['人を信じる純粋な心と、温かい包容力', 'のんびりした佇まいで周囲を和ませる力', '意外なほど器用で、暮らしの知恵が豊富'],
      twist: 'のんびり屋に見えて、実は誰よりも人の痛みに敏感', match: 'アライグマ', caution: 'オオカミ',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'アライグマ', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'いたずら好きな食いしん坊。器用に何でもこなす小粋な達人',
      pros: ['手先が器用で、なんでも器用にこなす', '好奇心旺盛で、新しいことにどんどん挑戦', '場を明るくする、ちょっとおちゃめな性格'],
      twist: 'おちゃめに見えて、実はとても繊細で努力家', match: 'タヌキ', caution: 'ライオン',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'リス', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: '木の実をせっせと集める、小さな体の働き者',
      pros: ['コツコツ貯めるのが得意な堅実さ', 'ちょこちょこ動き回る、愛嬌たっぷりの身軽さ', '危機管理がしっかりしていて、抜かりない'],
      twist: 'せわしなく動いているけれど、実はゆっくりお茶する時間が好き', match: 'ウサギ', caution: 'オオカミ',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'ホッキョクグマ', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: '氷の大地に立つ、純白の大きな包容力',
      pros: ['大きくてやさしい、守ってくれる安心感', '厳しい環境にも負けない忍耐強さ', 'おおらかで、細かいことを気にしない'],
      twist: 'どっしり強そうに見えて、実はとても甘えん坊', match: 'サモエド', caution: 'ライオン',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: '馬', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: '颯爽と大地を駆ける、自由と情熱のムードメーカー',
      pros: ['前へ進む力が強く、行動力にあふれる', '人を引っ張るエネルギッシュな魅力', 'まっすぐで裏表のない爽快さ'],
      twist: '自由人に見えて、実は大好きな人にはとことん一途', match: 'イルカ', caution: 'カメ',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'ヒツジ', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'ふわふわの毛のようにやわらかい、みんなに愛される優しい人',
      pros: ['争いを好まない、穏やかで優しい性格', '仲間と一緒にいると力を発揮する協調性', 'ちょっぴり心配性な愛嬌'],
      twist: 'おとなしく見えて、実は自分の好きなことには我を張る', match: 'アルパカ', caution: 'ライオン',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'ハヤブサ', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: '時速300キロで急降下する、一撃必殺のスピードスター',
      pros: ['迷わず一直線に突き進む決断力とスピード', '高い場所から獲物を見定める鋭い観察眼', '集中力の高さとクールな美学'],
      twist: 'かっこよく決めているけれど、実は仲間の前ではおちゃめ', match: 'ワシ', caution: 'カピバラ',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'クジャク', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: '羽を広げて魅せる、華やかで誇り高いスター',
      pros: ['人目を惹きつける華やかなオーラと美意識', '褒められるとさらに輝くパフォーマンス力', 'プライドの高さと自己表現のうまさ'],
      twist: '自信満々に見えて、実は褒められないとへこむ一面も', match: 'フラミンゴ', caution: 'オオカミ',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'フラミンゴ', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'ピンク色の長い脚で立つ、優雅でおしゃれな集団の華',
      pros: ['群れで暮らすのが大好きな、社交的で明るい性格', '優雅なスタイルと抜群の美意識', '片足で立つバランス感覚＝器用さ'],
      twist: 'おしゃれで華やかだけど、実は友達思いの面倒見役', match: 'クジャク', caution: 'オオカミ',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'アヒル', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'のんびり水面を泳ぐ、マイペースで愛される癒やし役',
      pros: ['穏やかで、みんなと仲良くできる協調性', '水の上は静かでも、足は一生懸命動かす努力家', 'どこか間の抜けた愛嬌'],
      twist: 'のんびりに見えて、実はしっかり者で芯が強い', match: 'ペンギン', caution: 'ライオン',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'オウム', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'カラフルな羽とおしゃべりで場を彩る、元気なムードメーカー',
      pros: ['話し上手で、周りを明るくする社交性', '人の言葉をそっくり覚える、真似上手な学習力', 'カラフルで個性的な魅力'],
      twist: 'おしゃべりに見えて、実はひとりで考える時間も大切にしている', match: 'クジャク', caution: 'オオカミ',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'カメ', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'のんびり、でも一歩も引かない。長寿と知恵のシンボル',
      pros: ['急がず慌てず、自分のペースを守る安定感', '長い目で物事を考える、落ち着いた知恵', '頑固なくらいのマイペースぶり'],
      twist: 'のろく見えて、実はゴール前での勝負強さは折り紙付き', match: 'カピバラ', caution: 'チーター',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'シャチ', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: '海の王者と呼ばれる、知性とカリスマを併せ持つ白黒の貴公子',
      pros: ['仲間と協力して狩りをする高い知性と社会性', '白黒はっきりした、迷いのない判断力', '群れを率いるカリスマ性'],
      twist: 'クールな海の王者も、仲間の前ではおちゃめな一面も', match: 'イルカ', caution: 'オオカミ',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'オットセイ', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: '海と陸を自由に行き来する、好奇心いっぱいのすばしっこい子',
      pros: ['鼻先でボールを回す、賢くて器用な一面', '海を颯爽と泳ぐ、自由闊達な行動力', '愛嬌たっぷりのしぐさ'],
      twist: '快活に見えて、実は甘えん坊で寂しがり屋', match: 'カワウソ', caution: 'ワシ',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'ホワイトライオン', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: '白いたてがみをなびかせる、幻の高貴な王者',
      pros: ['神々しいまでの存在感とリーダーの風格', '誇り高く、信念を貫く強さ', '仲間を守る温かい心'],
      twist: '強くて凛々しいのに、実は誰より寂しがりで甘えたい', match: 'ライオン', caution: 'オオカミ',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'シベリアトラ', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: '極寒の地を制する、史上最大級の勇猛なトラ',
      pros: ['大雪にも負けない、圧倒的なタフさと生命力', 'ひとりで広大な縄張りを守る独立心', '獲物を逃さない執念深いまでの粘り強さ'],
      twist: '恐れ知らずの猛獣も、仲間の前では意外と甘えん坊', match: 'ホワイトタイガー', caution: 'オオカミ',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: '秋田犬', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: '忠犬ハチ公で有名な、忠誠心あふれる堂々たる和の大型犬',
      pros: ['一度決めた主人には一生尽くす深い忠誠心', 'どっしり落ち着いた、風格のある佇まい', '家族を守る勇敢さと責任感'],
      twist: 'クールで無口に見えて、実は愛情深く甘えたい', match: '柴犬', caution: 'クロヒョウ',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'ヤク', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: '高地の寒さに耐える、たくましく穏やかな働き者',
      pros: ['どんな環境でもどっしり構える忍耐力と持久力', '人のために黙々と働く献身性', '穏やかで争いを好まない性格'],
      twist: 'のっそりに見えて、実はとても繊細で優しい', match: 'ヒツジ', caution: 'ライオン',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: '白鳥', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: '湖面を優雅に滑る、気品あふれる美の象徴',
      pros: ['優雅な所作と、気品あふれる美しさ', '水面下で必死に足を動かす、努力家な一面', '一途で、一度結んだ絆を大切にする'],
      twist: '優雅に見えて、実は水面下で誰より努力している', match: 'クジャク', caution: 'オオカミ',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'ウーパールーパー', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'ふわふわのエラが愛嬌たっぷりの、永遠の子どものような癒やし系',
      pros: ['見ているだけで笑顔になる、不思議な愛嬌', '童心を忘れないピュアな心', 'なんにでも興味を持つ好奇心'],
      twist: 'あどけない顔をしているけれど、実はしっかり再生するタフさの持ち主', match: 'ウサギ', caution: 'ワシ',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'チンチラ', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: '世界一やわらかい毛並みの、きれい好きな小さなお姫様',
      pros: ['ふわふわの毛並みのように、やさしくきめ細やかな心', '砂浴びで身だしなみを整える、きれい好きな性格', '高いところを跳び回る俊敏さ'],
      twist: 'お姫様のように大切にされていても、実は忍耐強い', match: 'ウサギ', caution: 'オオカミ',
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
    var eyeLb = f.edge >= 0.62 ? '鋭い目つき' : f.edge >= 0.42 ? '知的な目つき' : 'やわらかい目つき';
    var auraLb = f.bright >= 0.58 ? '華やかで澄んだ' : f.bright <= 0.30 ? '深く落ち着いた' : 'ほんのりやさしい';
    var energyLb = energy >= 72 ? 'あふれるエネルギー' : energy >= 55 ? 'ほどよく安定した力' : '静かに落ち着いた';
    return [{ key: '目つき', lb: eyeLb, v: eye }, { key: '雰囲気', lb: auraLb, v: aura }, { key: 'エネルギー', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: '水（すい）', key: '冷静さ', color: '#6fb2ff', tip: '深いネイビー・ブラック系と落ち着いた表情、水のようにゆっくり呼吸する習慣' },
    geum: { label: '金（ごん）', key: '決断力', color: '#e3e3ea', tip: 'ホワイト・シルバーの差し色とくっきりした印象、言葉の終わりをすっきり結ぶ習慣' },
    hwa: { label: '火（か）', key: '情熱', color: '#ff7b7b', tip: '赤・オレンジの差し色と明るい笑顔、日の光の下で気をチャージすること' },
    to: { label: '土（ど）', key: '安定感', color: '#e0b05a', tip: 'ベージュ・ブラウン系と心地よい微笑み、規則正しい食事と散歩' },
    mok: { label: '木（もく）', key: '成長力', color: '#5fcf96', tip: 'グリーン・ミントの差し色と自然な表情、緑を身近に置くこと' }
  };
  var TYPES = {
    su: { name: '外柔内剛型', line: '静かにたたえる水のように、外は穏やかでも内に固い力を秘めた印象です。' },
    geum: { name: '決断突破型', line: '線のはっきりした金属のように、信じる道をまっすぐ進む印象です。' },
    hwa: { name: '情熱発散型', line: '明るく燃える火のように、周りをあたたかく照らす印象です。' },
    to: { name: '温和信頼型', line: '広い大地のように、そばにいると心が安らぐ信頼型の印象です。' },
    mok: { name: '成長ひらめき型', line: 'まっすぐ伸びる木のように、ゆっくりでも折れずに伸びていく印象です。' }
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
    var firstLine = e1.label + 'の' + e1.key + 'と' + e2.label + 'の' + e2.key + 'が混ざった「' + ty.name + '」の印象';
    var firstNote = ty.line + ' ' + e1.label + 'の気が土台となり、' + e2.label + 'の気が一筋の線を加えています。';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: '金運・財運', v: jaemul }, { key: '貴人運', v: gwiin }, { key: '人気・魅力運', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = '上停が明るく開けた印象 — 額の気が澄んでいて思考が速く、早くから自分の道を見つける聡明さがあります。';
    else if (f.top < 0.3) sang = '上停は静かに覆われた印象 — 額が穏やかで、見た目より内面が深く、後半に輝きを増す大器晩成型。';
    else sang = '上停がバランスよく収まった印象 — 思考と意志の均衡がよく、自分のペースでじっくり育てていきます。';

    if (e >= 0.60 && c >= 0.15) jung = '瞳と中停の線が鋭くくっきりしていて、判断が速く決断が明快な印象です。';
    else if (e >= 0.40) jung = '中停が安定し、瞳が静かで、相手の話を最後まで聞ける信頼感を与えます。';
    else jung = '目元がやわらかく中停が広めで、安心感と包容力を与える印象です。';

    if (f.bot >= 0.48 && warm > 0.15) ha = '下停があたたかく口元もやわらかめ — 多くを語らなくても周りに温もりが伝わる印象です。';
    else if (f.bot < 0.3) ha = '下停がきりっと引きしまった印象 — 感情をすぐには出さないけれど、一度に伝えると真心が長く残ります。';
    else ha = '下停がほどよく支えてくれる印象 — 物事の締めくくりがきれいで、約束を守る力があります。';

    var early;
    if (f.top >= f.bot + 0.03) early = 'さわやかに開ける流れ — 新しい環境にも素早くなじみ、自分の世界を早く見つけます。';
    else if (f.top < f.bot - 0.05) early = 'ゆっくり花開く流れ — 不慣れだった頃の経験が、後になるほど固い礎になります。';
    else early = '均等に育つ流れ — 大きな波乱なく、自分のペースで基礎を積み上げます。';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = '実力が線になって表れる流れ — 判断力と推進力が生き、自分の立ち位置をはっきり固めます。';
    else if (b >= 0.55) middle = '明るく広がる流れ — 人と機会が集まり、名前を知らせるのに良い時期です。';
    else middle = '静かに積み上げる流れ — コツコツさと信頼が最大の武器になります。';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'ゆとりと温もりの流れ — そばに人が集まり、与えた分だけ温もりが返ってきます。';
    else if (b < 0.35) late = '深くじっくり熟成する流れ — 若い頃に蓄えた内面が静かに光を放ちます。';
    else late = '穏やかで安定した流れ — 無理せず自分のリズムを守れば、長く健やかに楽しめます。';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: '上停・額の気', text: sang }, { key: '瞳・中停', text: jung }, { key: '口元・下停', text: ha }],
      life: [{ key: '初年', text: early }, { key: '中年', text: middle }, { key: '晩年', text: late }],
      tip: e1.tip + '。' + (k1 === 'geum' || k1 === 'su' ? '表情は少し微笑むくらいにするとさらに吉。' : '視線を長めに合わせると良い印象が増します。'),
      animalLine: '気の流れは' + e1.label + 'の' + e1.key + '、結びは' + m.main.name + 'の気配と響き合っています。'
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
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">広告</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 動物顔診断 ・ 写真分析の結果</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="選んだあなたの写真"></div><span class="an-side-cap">あなたの写真</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">シンクロ率 <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">似ている動物</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">この動物の長所 3つ</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ ギャップ萌え</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">観相ポイント分析 <span class="an-sec-sub">写真の分析値</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">相性のよい相棒・要注意の動物</div><div class="an-pair">' +
          '<div class="good"><span>💛 相性のよい相棒</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ 要注意の動物</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">似ている動物 TOP 3</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 伝統観相の観点からの読み</div>' +
          '<div class="an-gwan-type"><span class="k">第一印象・気の型</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">観相の三大福 <span>写真分析値ベース</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">部位別の印象ポイント <span>上停・中停・下停</span></div>' + parts +
          '<div class="an-gwan-h">初年・中年・晩年の流れ</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 観相からひとこと開運アドバイス</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' 伝統観相の表現を借りた娯楽・参考用の読みです。</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 結果カードの画像を保存</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 結果をコピー・シェア</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">ほかの写真で試す</button>' +
        '</div>' +
        '<p class="an-disclaimer">占い・観相は娯楽と参考のためのもので、写真はこの端末の外へ出ません。</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 紅月サジュ DayLuck ・ 動物顔診断\n' +
      'わたしの中に住む動物は【' + sp.name + '】' + sp.emoji + '（シンクロ率 ' + m.sync + '%）\n' +
      '「' + sp.tagline + '」\n' +
      '🔮 観相ひとこと：' + g.firstLine + '\n' +
      '👉 62種の動物から、あなたに一番似ている動物は？ https://dayluck.net/ja/#animal';
  }

  /* ── 結果カード画像（Canvas 1080×1350） ───────────────────────── */
  function hexRgb(hex) { var h = String(hex || '#888888').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawCover(ctx, img, x, y, w, h) { var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; var sr = w / h, ir = iw / ih, sx = 0, sy = 0, sw = iw, sh = ih; if (ir > sr) { sw = ih * sr; sx = (iw - sw) / 2; } else { sh = iw / sr; sy = (ih - sh) / 2; } ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
  function wrapLines(ctx, text, maxW) { var lines = [], line = '', i, ch; for (i = 0; i < text.length; i++) { ch = text.charAt(i); if (ch === '\n') { lines.push(line); line = ''; continue; } if (ctx.measureText(line + ch).width > maxW && line.length) { lines.push(line); line = ch; } else line += ch; } if (line.length) lines.push(line); return lines; }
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
    ctx.fillText('紅月サジュ ・ 動物顔診断', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/ja', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('あなたの写真', px + pw / 2, 668);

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
    ctx.fillText('似ている動物', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('シンクロ率 ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 観相のひとこと', W / 2, gy);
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
    ctx.fillText('紅月サジュ ・ dayluck.net/ja', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('娯楽のための動物顔診断・観相読み', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ コピーしました！貼り付けてね'); else { try { G.prompt('下の文を長押しでコピーしてください', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 カード作成中…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ 結果カードを保存しました！'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ 保存が難しいようです。長押しで写真保存してね'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ 画像を保存できませんでした'); }
    };
    img.onerror = function () { flash(btn, '⚠ 画像を保存できませんでした'); };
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
    if (!okType) { alert('画像ファイルのみ選べます（JPG・PNG・WEBP）'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('写真を読み込めませんでした。別の写真でもう一度お試しください。'); };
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
    var texts = ['目つき・輪郭・雰囲気・色合いを分析中…', '目つきを分析中…', '輪郭・雰囲気を分析中…', '色合いを分析中…', '似ている動物を探しています…'];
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
        if (typeof G.save === 'function') { try { G.save('動物顔診断', '【' + m.main.name + '】' + m.main.emoji + ' シンクロ率 ' + m.sync + '% ・ ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>写真を分析できませんでした。別の写真でもう一度お試しください。</p></div>';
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
      '<h2>動物顔診断 ・ あなたに似ている動物</h2>' +
      '<p class="sub">写真は1枚でOK。厳選した' + SPECIES.length + '種の動物から、あなたに一番似ている動物と<b>観相の読み</b>まで、楽しくお伝えします。</p>' +
      '<div class="an-privacy">🔒 選んだ写真はサーバーに保存・送信されず、この端末の中だけで分析します。</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>写真をここにドラッグするか、下のボタンを押してください</b>' +
          '<p class="sub" style="margin:2px 0 0">正面の顔写真だとよく当たります ・ JPG ・ PNG ・ WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 写真を選ぶ</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 カメラで撮る</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="選んだ写真のプレビュー"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">目つき・輪郭・雰囲気・色合いを分析中…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 写真のあつかいについて</h3><p class="sub" style="margin:0">選んだ写真は 64×64 ピクセルの Canvas でこの端末の中だけ処理され、サーバーには送られません。結果カードの画像も、ボタンを押したときだけ端末に保存されます。</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
