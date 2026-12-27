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
  var STEM_K = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEM_R = ['きのえ', 'きのと', 'ひのえ', 'ひのと', 'つちのえ', 'つちのと', 'かのえ', 'かのと', 'みずのえ', 'みずのと'];
  var BR_K = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BR_R = ['ね', 'うし', 'とら', 'う', 'たつ', 'み', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'いのしし'];
  var EL_K = ['木', '火', '土', '金', '水'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['年柱', '月柱', '日柱', '時柱'];
  var POS_S = ['年支', '月支', '日支', '時支'];
  var HOURS_JA = ['子の刻（23:30〜01:29）', '丑の刻（01:30〜03:29）', '寅の刻（03:30〜05:29）', '卯の刻（05:30〜07:29）', '辰の刻（07:30〜09:29）', '巳の刻（09:30〜11:29）', '午の刻（11:30〜13:29）', '未の刻（13:30〜15:29）', '申の刻（15:30〜17:29）', '酉の刻（17:30〜19:29）', '戌の刻（19:30〜21:29）', '亥の刻（21:30〜23:29）'];
  var SIGNS_JA = [[119, '山羊座'], [218, '水瓶座'], [320, '魚座'], [419, '牡羊座'], [520, '牡牛座'], [621, '双子座'], [722, '蟹座'], [822, '獅子座'], [922, '乙女座'], [1022, '天秤座'], [1121, '蠍座'], [1221, '射手座'], [1231, '山羊座']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, '正気'], [8, '余気']], [[5, '正気'], [9, '中気'], [7, '余気']], [[0, '正気'], [2, '中気'], [4, '余気']], [[1, '正気'], [0, '余気']],
    [[4, '正気'], [9, '中気'], [1, '余気']], [[2, '正気'], [6, '中気'], [4, '余気']], [[3, '正気'], [5, '中気'], [2, '余気']], [[5, '正気'], [1, '中気'], [3, '余気']],
    [[6, '正気'], [8, '中気'], [4, '余気']], [[7, '正気'], [6, '余気']], [[4, '正気'], [3, '中気'], [7, '余気']], [[8, '正気'], [0, '中気'], [4, '余気']]
  ];
  var UNSEONG_JA = ['長生', '沐浴', '冠帯', '建禄', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['比肩', '劫財'], ['食神', '傷官'], ['偏財', '正財'], ['偏官', '正官'], ['偏印', '印綬']];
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
    '甲はまっすぐ天へ伸びる大樹。始める力と責任感があり、人の下で顔色をうかがうより、自分で道を切り開くタイプです。折れることを学ぶと、より長く大きく育ちます。',
    '乙は風になびけど折れない草花やつる。適応力と繊細さが持ち味で、人の間に入って道を見つけるのがうまい人です。周りに合わせすぎて自分の意志をなくさないことが課題です。',
    '丙は空に輝く太陽。明るく率直で、人を引き寄せる力があります。熱が早く上がるぶん、仕上げまで温度を保つことが大切です。',
    '丁は闇を照らすろうそくの灯。やさしく集中力が深く、小さな変化によく気づきます。内にため込まず言葉にして放つと、ぐっと楽になります。',
    '戊は広大な山。どっしりとしていて信頼され、めったに揺らぎません。頑固に見えないよう、新しい意見を受け入れる扉を開けておきましょう。',
    '己は作物を育てる田んぼの土。現実的で包容力があり、人をよく気遣います。心配をため込みやすいので、線引きを決めておきましょう。',
    '庚は固い原石や鉄。決断が速く義に厚く、善悪がはっきりしています。言葉の終わりを少しやわらげるだけで、ついてくる人が増えます。',
    '辛は丹念に磨かれた宝石。感覚が鋭く完成度を重んじます。自分に厳しくなりすぎないことが大切です。',
    '壬は大きな川と海。発想の幅が広く、流れを読む目があります。あちこちに散らばらないよう、目的地をひとつ決めておきましょう。',
    '癸は春の雨や朝露。直感と共感にすぐれ、静かにしみ込みます。感情に沈みやすいので、日の光と体を動かすことが力になります。'
  ];
  var DAY_BRIEF = ['まっすぐ伸びる大樹 — 始める力と責任の気', 'しなやかな草花 — 適応と繊細さ', '空の太陽 — 明るさと率直さ', '闇を照らす灯 — やさしさと集中力', '広大な山 — どっしりとした信頼', '作物を育てる土 — 現実性と包容力', '固い鉄 — 決断と義理', '磨かれた宝石 — 感性と完成度', '大きな川と海 — 知恵と包容', '春の雨と朝露 — 直感と共感'];

  var LACK = [
    ['始める力', '朝の散歩、観葉植物を育てる、グリーン', '東'],
    ['表現と情熱', '日光浴、考えを声に出す、赤', '南'],
    ['安定と中心', '規則正しい食事、整理整頓、黄・ベージュ', '真ん中（家や職場の中心）'],
    ['決断と仕上げ', 'やり残しを片づける、物を手放す、白', '西'],
    ['柔軟さと休息', 'しっかり睡眠、読書と内省、黒・ネイビー', '北']
  ];

  var STR_JA = { '신강': '身強', '중화신강': '中和身強', '중화': '中和', '중화신약': '中和身弱', '신약': '身弱' };
  var STR_TEXT = {
    '신강': '生まれ持った気がしっかりした身強の命式です。自分で道を切り開いて押し進める力があり、気を外へ使う仕事（表現・事業・財）で成果が大きくなります。ただし力を過信して独走すると周囲とぶつかり、体を酷使しやすいので注意。',
    '중화신강': '気がゆとりを持ち、均衡に近い命式です。押すときと引くときを自分で選べるので、大きな勝負どころでも安定しています。',
    '중화': '五行がバランスよく整った中和の命式です。片寄りがなく環境への適応力が高いので、どんな流れが来てもそつなくこなせます。',
    '중화신약': '気はやややわらかめですが、均衡は保たれた命式です。無理な拡大より、準備と協力で積み上げるときに大きな実りが訪れます。',
    '신약': '気がやわらかく繊細な身弱の命式です。周囲の助けと学びが大きな力になり、無理な拡大より内実を整えるときに輝きます。'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['比劫（仲間・自立の気）', '食傷（表現・ひらめきの気）', '財星（お金・実りの気）', '官星（責任・ルールの気）', '印星（学び・支えの気）'];
  var TODAY_JA = [
    ['主導権と自立心がわく日。ひとりで抱え込まず、仲間と力を合わせると結果が伸びます。', '気持ちがまっすぐ伝わる日。ただ自己主張が強くなりがちなので、相手の話を最後まで聞くのが吉。', 'つい財布のひもが緩みやすい日。割り勘や貸し借りの記録はこまめに。', '気力は十分。そのぶん無理をしやすいので、運動はいつもの八割で。', '競い合うより、役割を分けて取り組むと成果が出ます。今日は自分から動くと流れが来ます。'],
    ['アイデアと表現力がさえる日。思いついたことはすぐメモしておきましょう。', '言葉がよく届く日。明るいひと言が二人の距離を縮めます。', 'ひらめきが収入のタネになる日。でも衝動買いにはご注意。', '気分よく動ける日。しゃべりすぎ・食べすぎだけ気をつけて。', '提案や企画、発信に良い日。上司には結論から簡潔に伝えると◎。'],
    ['現実感覚が冴える日。お金と時間のムダを点検すると、ささやかな利益が見つかります。', '一緒に何かを計画すると話がはずみます。具体的なデートの約束を。', '収入と支出が目に見えやすい日。固定費の見直しにぴったり。', 'つい欲張りになりがち。食欲はほどほどに、休息を優先して。', '数字で成果をアピールできる日。見積もりや請求の確認を漏れなく。'],
    ['やるべきことが先に来る日。順番どおりひとつずつ片づけると、信頼が積み上がります。', 'まじめな話ができそうな日。約束を守る姿勢が安心感につながります。', '義務的な出費が見えやすい日。税金・保険・請求額を確認しましょう。', '気が張りやすい日。肩の力を抜いて、早めに休みましょう。', '評価される日。報告・連絡・相談を丁寧に。試験やプレゼンにも向きます。'],
    ['学びと充電に拍車がかかる日。読書や相談から、ヒントが転がり込んできます。', 'やさしさを感じやすい日。素直に甘えると関係が深まります。', 'すぐに稼ぐより、学んで備えると後でいきる日。書類の確認を。', '体調と心を整えるのに良い日。早めに寝て、しっかり充電を。', '勉強・資格・資料作りに◎。先輩や専門家のアドバイスを聞いてみて。']
  ];
  var AREA_NAMES = ['総合', '恋愛', '金運', '健康', '仕事'];

  var YEAR_JA = [
    '味方と競争相手が増える年。上期は独立や新しい挑戦への思いが強まり、下期は人とお金の境界をはっきりさせると吉。共同事業は条件を書面に残してください。自分の名で旗を立てられることを一つ育てると、実りが残ります。',
    '持ち味を外へ出していく年。つくって見せることが反応になります。上期はいくつか試し、下期は反応の良いものに絞りましょう。言葉と文章がチャンスを呼ぶぶん、口は災いのもとにも。',
    '現実の成果を刈り取るのに良い年。収入の道が広がる一方、出費もふくらみます。上期は計画と予算、下期は回収に力を。出会いの機会も増える年です。',
    '立場と責任が変わりやすい年。昇進・試験・所属の変化など、評価される場面が訪れやすいでしょう。上期は準備、下期は証明のとき。無理をすると息切れするので、先に休む日を決めておきましょう。',
    '学びと助けに恵まれる年。勉強・資格・契約・住まいのことで前進があります。上期に基礎を固めると、下期に生かせる場所ができます。考えすぎたら、小さな行動でバランスを。'
  ];

  var MONTH_TXT = {
    '비견': '自分のペースを守る月。共同の出費や役割は先に決めておくと安心。',
    '겁재': '予想外の出費が出やすい月。固定費を見直して、備えを。',
    '식신': '持ち味が収入につながる月。つくったものを人に見せてみて。',
    '상관': '型を破る発想が当たる月。言葉だけが先走らないように。',
    '편재': 'お金とチャンスが大きく動く月。欲張らず小さく試して。',
    '정재': 'コツコツ積み上げる月。支出の見直しで実りを固めて。',
    '편관': 'プレッシャーは強め、成果も大きめ。優先順位を一つにしぼって。',
    '정관': '信頼と評価の月。書類・契約・お約束の確認を抜かりなく。',
    '편인': '考えがふくらみやすい月。小さな実験で確かめて。',
    '정인': '学びと支えの月。お世話になった人へ感謝を伝えて。'
  };
  var SS_JA = { '비견': '比肩', '겁재': '劫財', '식신': '食神', '상관': '傷官', '편재': '偏財', '정재': '正財', '편관': '偏官', '정관': '正官', '편인': '偏印', '정인': '印綬' };
  var DW_TXT = {
    '비견': '自立心が育つ10年。独立や自分の看板を掲げる挑戦に良し。',
    '겁재': '競争と変化の10年。仲間を見極めれば財が守られます。',
    '식신': '才能と表現が花開く10年。作り続けたものが財産に。',
    '상관': '枠を破る10年。言葉と発想で名を上げる一方、摩擦に注意。',
    '편재': 'チャンスと行動範囲が広がる10年。大きな収入と出費が同時に。',
    '정재': '堅実に積み上げる10年。家庭・財産・貯蓄が固まります。',
    '편관': 'プレッシャーと勝負の10年。責任は増すが実力が残る。',
    '정관': '名誉と地位が上がる10年。規律と信頼が最大の武器。',
    '편인': '直感と専門性が深まる10年。変化を先読みして備える良さ。',
    '정인': '学びと助けの10年。勉強・資格・安定した成長に有利。'
  };
  var TERM_JA = { '소한': '小寒', '입춘': '立春', '경칩': '啓蟄', '청명': '清明', '입하': '立夏', '망종': '芒種', '소서': '小暑', '입추': '立秋', '백로': '白露', '한로': '寒露', '입동': '立冬', '대설': '大雪' };

  var SINSAL_JA = {
    '도화살': ['桃花殺（とうかさつ）', '人を惹きつける魅力と表現力。舞台・コンテンツ・営業など、視線を集める場で力が出ます。'],
    '역마살': ['驛馬殺（えきばさつ）', '移動と変化の気。旅行・貿易・流通・出張など、動き回る仕事と相性が良いです。'],
    '화개살': ['華蓋殺（かがいさつ）', '学問・芸術・内省の気。ひとりで深く掘り下げる分野で頭角を現します。'],
    '천을귀인': ['天乙貴人（てんおつきじん）', '困ったときに手を差し伸べる貴人の気。危機で道を開く福星です。'],
    '문창귀인': ['文昌貴人（ぶんしょうきじん）', '書類・試験・表現・企画の才能。文章と話し言葉で成果を出しやすいです。'],
    '홍염살': ['紅艶殺（こうえんさつ）', '華やかな魅力と感性。演技・音楽・デザイン・サービスなど感性が大事な場で強みになります。'],
    '양인살': ['羊刃殺（ようじんさつ）', '刃のような鋭い推進力と自尊心。法務・医療・製造・スポーツなど専門性で制御すると大きな力に。'],
    '백호대살': ['白虎大殺（びゃっこたいさつ）', '押し切る爆発力と勝負気質。プレッシャーの大きい現場で力が出るので、安全・健康管理と言葉の強さの調整がカギ。'],
    '괴강살': ['魁罡殺（かいごうさつ）', 'カリスマと決断力。大ごとをひとりで決める立場の気。譲歩が遅れて冷たく見えないように。']
  };
  var POS_MAP = { '년지': '年支', '월지': '月支', '일지': '日支', '시지': '時支', '년주': '年柱', '월주': '月柱', '일주': '日柱', '시주': '時柱' };

  var GUIDE = [
    { color: 'グリーン・青緑 (#3fbf7f)', dir: '東', time: '朝 5〜9時', job: '教育・出版・企画・繊維・農林・薬局', habit: '朝の散歩、ストレッチ、観葉植物の手入れ、新しいことを始める', food: '青菜、酸味のあるもの、緑茶、ナッツ', people: '先輩・師匠・同僚のネットワーク、一緒に学べる集まり' },
    { color: 'レッド・朱赤・紫 (#ff4d5e)', dir: '南', time: '昼 11〜13時', job: '放送・広報・マーケティング・照明・飲食・ファッション・芸術', habit: '日光浴、考えを言葉と文章で表す、人に会う', food: '焼き物、スパイス、香辛料、赤い野菜', people: '表現を分かち合える人、活気ある集まり' },
    { color: 'イエロー・黄土・ベージュ (#d9a441)', dir: '中央（家や職場の中心）', time: '午後 13〜15時', job: '不動産・建設・農業・仲介・流通・供給・行政', habit: '規則正しい食事、整理整頓、間に入って調整する', food: '穀物（米・麦）、根菜、かぼちゃ、なつめ', people: '家族・昔からの友人・安定した共同体' },
    { color: 'ホワイト・シルバー・グレー (#d8d8e0)', dir: '西', time: '夕方 17〜19時', job: '金融・機械・法務・精密・スポーツ・武器・コーヒー', habit: 'やり残しを終わらせる、物を手放す、はっきり伝える', food: '白い野菜（大根・梨・玉ねぎ）、辛味、冷たい水', people: '規律ある協業、率直な助言者' },
    { color: 'ブラック・ネイビー・ブルー (#4a9bff)', dir: '北', time: '夜 21〜翌1時', job: '流通・貿易・運輸・水産・相談・知識・AI', habit: '十分な睡眠、読書・瞑想、流れに合わせて柔軟に', food: '海藻、黒豆、魚、塩味はほどほどに', people: '深い話ができる人、静かな休憩' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['午前（5:00〜12:00）', '午後（12:00〜18:00）', '夕方（18:00〜22:00）', '夜（22:00〜6:00）'];
  var TB_TXT = [
    '自分に力が戻る時間 — ひとりで集中する作業がはかどります。',
    '表現と対話が弾む時間 — 連絡・発表・営業に良し。',
    'お金と実務が動く時間 — 決済・精算・契約の確認に良し。',
    '規律と責任の時間 — 報告・締め切り・公式の予定に良し。',
    '学びと休息の時間 — 勉強・読書・回復に良し。'
  ];
  var NICK = ['静かな情熱の実務家', '風通しのよい調整役', '波に乗る挑戦者', 'コツコツ実らせる収穫家', '人を照らす太陽', '思慮深い戦略家', '一途に守る職人', '澄んだ知性の案内人'];

  var PAIR_JA = [
    'お互い似た気質で、友だちのように気楽な関係。言葉にしなくても通じ合えますが、ケンカのときは二人とも譲りにくいかも。役割を分けると最高のチームになります。',
    'あなたが相手を気にかけ、引っ張り、エネルギーを注ぐ関係。与える側が疲れないよう、感謝を言葉にして伝え合いましょう。',
    'あなたが関係をリードし、現実的に形にしていく関係。惹かれ合いははっきりしていて、一緒に計画を立てると力が出ます。相手を自分のやり方に合わせようとしないのが長続きの秘けつ。',
    '相手があなたを刺激し、成長させる関係。敬意があるうちは心強い味方ですが、指摘が積み重なると負担に。寂しさや不満はそのつど小さく解いておきましょう。',
    '相手があなたを支えてくれる関係。そばにいると安心でき、学べることも多いです。頼るぶんだけ、感謝を言葉にして返しましょう。'
  ];
  var COMP_JA = ['比和（同じ気）', '食傷（生み出す関係）', '財星（活かす関係）', '官星（律する関係）', '印星（支える関係）'];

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
    if (a === b) { L.push('同じ十二支'); off += 4; }
    if (isYukhap(a, b)) { L.push('六合（りくごう）'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('三合（さんごう）'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('冲（ちゅう）'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('刑（けい）'); off -= 8; }
    if (isPa(a, b)) { L.push('破（は）'); off -= 6; }
    if (isHae(a, b)) { L.push('害（がい）'); off -= 4; }
    if (!L.length) L.push('特別な合・冲はなし');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ コピーしました' : '⚠ コピーできませんでした'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>計算エンジンを読み込めませんでした。ページを読み直してください。</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : '誕生時刻は不明';
    var gTxt = opt.gender === 'M' ? '男性' : opt.gender === 'F' ? '女性' : '性別未選択';
    var nameTxt = opt.name ? esc(opt.name) + 'さん' : 'あなた';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">SAJU REPORT · 韓国式サジュ（四柱推命）</div>' +
      '<h3>' + nameTxt + 'の命式</h3>' +
      '<p class="meta"><b>' + ch.o.y + '年' + ch.o.m + '月' + ch.o.d + '日</b> 生まれ ・ ' + esc(hTxt) + ' ・ ' + gTxt + ' ・ ' + age + '歳<br>' +
      '十二支 <b>' + BR_K[P[0][2]] + '年（' + BR_R[P[0][2]] + 'どし）</b> ・ 星座 <b>' + zodiacJa(ch.o) + '</b> ・ 今日の干支 <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>日主（にっしゅ）</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + '・' + EL_K[dEl] + 'の気</small></div>' +
      '<div><span>日柱の干支</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + '・' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>命式の強さ</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>日主の気 ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">日主は「' + DAY_BRIEF[dStem] + '」。この気を軸に、五行と2027年の流れを読み解きます。</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">天干</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? '日主' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">地支</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">蔵干</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>命式（四柱） <span class="pr-tag gold">' + cols + '柱・' + cols * 2 + '文字</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">年柱の切り替わりは立春、月柱は節入り（太陽黄経から精密計算）で求めています。天干の下は通変星（十神）、地支の下は十二運星、蔵干はその地支に宿る気（正気・中気・余気）です。</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? '陽の気が強く、まず動いて表に出すタイプ。決める前に一拍おくと、ミスが減ります。' : yin > yang + 1 ? '陰の気が強く、よく見て抱えてから動くタイプ。考えが長引くときは、小さな行動から始めてみて。' : '陰と陽のバランスが取れていて、出るときと待つときを併せ持ちます。';
    var daySec = '<div class="pr-sec"><h3>日主の性格 <span class="pr-tag gold">' + STEM_K[dStem] + '（' + STEM_R[dStem] + '）・' + EL_K[dEl] + 'の気</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">陰陽：陽 ' + yang + ' ・ 陰 ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + 'の気が最も強く出ています。' + lows.map(function (i) { return EL_K[i] + 'は' + (p[i] > 0.3 ? 'やや少なめ' : '命式にほとんど現れていません') + '。' + LACK[i][0] + 'を意識して補うと吉。' + LACK[i][1] + 'が助けになり、方角は' + LACK[i][2] + 'です。'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>五行バランス <span class="pr-tag gold">' + EL_K[hi] + 'が最も強い</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">木・火・土・金・水の気の量を、天干・地支・蔵干の重みで数値化しました（合計 ' + (Math.round(st.total * 10) / 10) + '）。</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>命式の強さと用神 <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' ・ 日主の気 ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>日主の強さ</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">用神：' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">喜神：' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">忌神：' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">用神は「' + EL_K[yong.yong] + '」の気。あなたの運を後押しする使いどころのエネルギーです。' + EL_K[yong.hui] + 'の気はそれを支える喜神、' + EL_K[yong.gi] + 'の気は強く出るとバランスを崩しやすいので控えめに。' +
      (yong.strong ? '日主の気が強めなので、用神の気を外へ活かすほど運が回ります。' : '日主の気がやや控えめなので、用神の気を取り入れて整えるほど運が安定します。') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>2027年 丁未（ひのとひつじ）年の運勢 <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">2027年の干支は 丁未。未（ひつじ）はあなたの日主から見て「' + unseong(dStem, 7) + '」にあたります。※ 年の切り替わりは立春（2027年2月4日ごろ）からとみます。</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + '月</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ おすすめ</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">節入り：' + esc(termJa) + ' ・ 金運 ' + m.cats[0] + ' ／ 恋愛 ' + m.cats[1] + ' ／ 健康 ' + m.cats[2] + ' ／ 仕事 ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>2027年 月別ミニ運勢 <span class="pr-tag gold">12か月</span></h3><p class="sub" style="margin-top:0">月ごとの節入りから次の節入りまでを、十神と用神との相性で採点しました（100点満点）。</p>' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '〜' + d.age1 + '歳</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">いまここ</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>10年大運 <span class="pr-tag gold">' + (dw.fwd ? '順行' : '逆行') + ' ・ 開始 ' + dw.startAge + '歳</span></h3>' +
      '<p class="sub" style="margin-top:0">10年ごとに巡る運の大きな波。得点が高い時期は勝負どころ、低めの時期は力を蓄えるときです。' + (dw.assumed ? ' ※ 性別が未選択のため、男性として計算しています。' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + '：' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' ・ いま' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' ・ ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>今日の運勢 <span class="pr-tag gold">' + todayKey + ' ・ ' + todayGz + 'の日 ・ ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> 点</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">時間帯別の運気</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">開運アドバイス（用神：' + EL_K[yong.yong] + '）</h3>' +
      '<div class="ja-advice">' +
      '<div>ラッキーカラー<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>吉方位<b>' + esc(yg.dir) + '</b></div>' +
      '<div>良い時間<b>' + esc(yg.time) + '</b></div>' +
      '<div>ラッキーナンバー<b>' + luckNums + '</b></div>' +
      '<div>相性のよい仕事<b>' + esc(yg.job) + '</b></div>' +
      '<div>習慣<b>' + esc(yg.habit) + '</b></div>' +
      '<div>食べ物<b>' + esc(yg.food) + '</b></div>' +
      '<div>人との縁<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">控えたいこと：' + EL_K[yong.gi] + 'の気の取りすぎ（' + esc(gi.color.split(' (')[0]) + ' の使いすぎ、' + esc(gi.dir) + ' での長時間の滞在、' + esc(gi.food) + ' の食べすぎ、衝動買い・夜遅いカフェイン）。</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join('・');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + 'に宿る</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">目立つ神殺はない、素直でクセの少ない命式です。</p>';
    var sinsalSec = '<div class="pr-sec"><h3>命式に宿る神殺 <span class="pr-tag gold">' + sins.length + '個</span></h3>' + sinsHtml + '<p class="ja-note">神殺は「強みのヒント」として読んでください。吉凶を決めるものではありません。</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['総合運', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['恋愛運', '金運', '健康運', '仕事運', '対人運', '学び運'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? '最高の追い風。迷っていたことに一歩踏み出すなら今日です。' : tScore >= 75 ? '順調な流れ。やるべきことを一つ終えるだけで満足度が上がる日。' : tScore >= 65 ? '落ち着いた流れ。いつものペースを守れば十分に実りがあります。' : tScore >= 55 ? '少し休んで整える日。欲張らず、小さなことを丁寧に。' : 'のんびり向く日。無理をせず、明日への準備にあてて。';
    var conclusion = tScore + '点・グレード' + grade + '。' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027年は「' + YEAR_JA[yrRel].split('。')[0] + '」。ラッキーカラーは' + yg.color.split(' (')[0] + '、ラッキーナンバーは' + luckNums + '。今日は' + EL_K[yong.hui] + 'の気を意識して、' + LACK[lows[0]][1].split('、')[0] + 'を一つだけ実践してみましょう。';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ 総合運レポート ・ あなたの今日</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 点</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">「' + nick + '」 — ' + EL_K[dEl] + 'の日主・' + (STR_JA[st.type] || st.type) + 'の命式</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">7分野の運気バランス</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">※ 総合運レポートは、今日の干支とあなたの日主・用神から算出した娯楽用のスコアです。大事な決断は自分自身の判断で。</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【紅月サジュ DayLuck・四柱推命】\n' +
      (opt.name ? opt.name + 'さんの命式\n' : '') +
      ch.o.y + '年' + ch.o.m + '月' + ch.o.d + '日 ・ 日主 ' + STEM_K[dStem] + '（' + STEM_R[dStem] + '） ・ ' + (STR_JA[st.type] || st.type) + '\n' +
      '五行：' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      '用神：' + EL_K[yong.yong] + ' ／ 喜神：' + EL_K[yong.hui] + '\n' +
      '2027年 丁未年：' + YEAR_JA[yrRel].split('。')[0] + '。\n' +
      '今日の運勢 ' + tScore + '点（' + grade + '）「' + nick + '」：' + TODAY_JA[tiRel][0] + '\n' +
      'ラッキーカラー：' + yg.color.split(' (')[0] + ' ／ ラッキーナンバー：' + luckNums + '\n' +
      '👉 https://dayluck.net/ja/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 結果をコピー</button></div>' +
      '<p class="ja-note" style="text-align:center">占い結果は娯楽・参考のためのものです。生年月日はこの端末のブラウザにのみ保存されます。</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>計算エンジンを読み込めませんでした。</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + 'さん' : 'あなた';
    var nameB = opt.pname ? esc(opt.pname) + 'さん' : 'お相手';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', '相性抜群'] : score >= 78 ? ['A', 'とても良い相性'] : score >= 68 ? ['B', '良い相性'] : score >= 58 ? ['C', 'まずまずの相性'] : ['D', 'じっくり育てる相性'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'お相手はあなたに足りない' + fill.join('・') + 'の気を補ってくれます。 ' : '') + (give.length ? 'あなたはお相手に足りない' + give.join('・') + 'の気を渡せます。 ' : '') + (!fill.length && !give.length ? 'お互いの不足を直接埋め合う配置ではありませんが、一緒につくる習慣が二人の土台になります。' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('心の相性', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('五行の補い合い', fillScore) + axis('十二支のご縁', brScore) + axis('日常のリズム', flowScore) + axis('総合相性', score);

    var advice = score >= 85 ? '出会えたこと自体がご縁の強い組み合わせ。遠慮しすぎず、素の自分でぶつかると関係が深まります。'
      : score >= 72 ? '自然体で長く続けられる相性。相手の違いを面白がれると、もっと居心地よくなります。'
      : score >= 60 ? '伸びしろの大きな相性。話し合いと小さな約束の積み重ねが二人を近づけます。'
      : 'テンポや価値観の違いが大きめ。ぶつかる前に「何が好きか」を確かめ合うと、違いが強みに変わります。';

    var html = '<div class="ja-hero-card"><div class="k">MATCH REPORT · 相性診断</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '年' + A.o.m + '月' + A.o.d + '日 生まれ ／ ' + B.o.y + '年' + B.o.m + '月' + B.o.d + '日 生まれ<br>' +
      '二人の日主：<b>' + STEM_K[A.dayStem] + '（' + STEM_R[A.dayStem] + '）</b> と <b>' + STEM_K[B.dayStem] + '（' + STEM_R[B.dayStem] + '）</b> ・ 関係：' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em>点</em></div><div class="ttl">グレード <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">あなた</div><div class="nm">' + nameA + '</div><div class="day">日主 <b>' + STEM_K[A.dayStem] + '（' + STEM_R[A.dayStem] + '）</b><br>' + DAY_BRIEF[A.dayStem] + '<br>十二支 <b>' + BR_K[A.P[0][2]] + '年</b> ・ ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">お相手</div><div class="nm">' + nameB + '</div><div class="day">日主 <b>' + STEM_K[B.dayStem] + '（' + STEM_R[B.dayStem] + '）</b><br>' + DAY_BRIEF[B.dayStem] + '<br>十二支 <b>' + BR_K[B.P[0][2]] + '年</b> ・ ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>相性のバランス <span class="pr-tag gold">5軸</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>日主どうしの関係 <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">あなたの日主：' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">お相手の日主：' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>五行の補い合い</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + 'の気<b>あなた ' + (Math.round(pa[i] * 10) / 10) + ' ／ お相手 ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>十二支のご縁</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>生まれ年の十二支（' + BR_K[A.P[0][2]] + ' と ' + BR_K[B.P[0][2]] + '）</b>：' + brYear.labels.join('・') + ' — ' + (brYear.hasHap ? '引き合い、支え合うご縁があります。' : brYear.hasChung ? 'ぶつかりやすい面もありますが、違いを知るほど学びになります。' : brYear.offset > 0 ? '穏やかに調和しやすい組み合わせです。' : '特別な合・冲はなく、日々の接し方次第でぐっと近づけます。') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>生まれ日の十二支（' + BR_K[A.P[2][2]] + ' と ' + BR_K[B.P[2][2]] + '）</b>：' + brDay.labels.join('・') + ' — ' + (brDay.hasHap ? '日常の息が合いやすく、自然に寄り添える関係です。' : brDay.hasChung ? '生活のテンポに差が出やすいので、譲り合いのルールを決めると安心。' : brDay.offset > 0 ? '一緒にいると落ち着く、相性のよい並びです。' : '刺激し合うぶん、お互いの個性を認め合うと長続きします。') + '</p></div>' +

      '<div class="pr-sec"><h3>二人へのアドバイス</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'ご縁の強い組み合わせ。遠慮しすぎず、素の自分でぶつかるほど関係が深まります。' : score >= 66 ? '自然体で長く続けられる相性。相手の違いを面白がれると、もっと居心地よくなります。' : 'テンポや価値観の違いが大きめ。ぶつかる前に「何が好きか」を確かめ合うと、違いが強みに変わります。') + ' ' + (fill.length || give.length ? '五行の面では、' + (fill.length ? 'お相手の' + fill.join('・') + 'の気に' : '') + (give.length ? (fill.length ? '、あなたの' + give.join('・') + 'の気に' : 'あなたの' + give.join('・') + 'の気に') : '') + '救われる場面がありそうです。' : '') + '</p>' +
      '<p class="ja-note">※ 相性診断は生まれた年・月・日（と誕生時刻）から算出した娯楽用の目安です。お相手の誕生時刻は使用していません。</p></div>';

    var text = '【紅月サジュ DayLuck・相性診断】\n' + (opt.name || 'あなた') + ' × ' + (opt.pname || 'お相手') + '\n' +
      '相性スコア ' + score + '点（' + rank[0] + '・' + rank[1] + '）\n' +
      '日主：' + STEM_K[A.dayStem] + ' と ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      '生まれ年の十二支：' + brYear.labels.join('・') + ' ／ 生まれ日：' + brDay.labels.join('・') + '\n' +
      advice + '\n👉 https://dayluck.net/ja/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 結果をコピー</button></div>' +
      '<p class="ja-note" style="text-align:center">占い結果は娯楽・参考のためのものです。</p>';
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
