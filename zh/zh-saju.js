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
  var STEM_R = ['陽木', '陰木', '陽火', '陰火', '陽土', '陰土', '陽金', '陰金', '陽水', '陰水'];
  var BR_K = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BR_R = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
  var EL_K = ['木', '火', '土', '金', '水'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['年柱', '月柱', '日柱', '時柱'];
  var POS_S = ['年支', '月支', '日支', '時支'];
  var HOURS_JA = ['子時（23:30～01:29）', '丑時（01:30～03:29）', '寅時（03:30～05:29）', '卯時（05:30～07:29）', '辰時（07:30～09:29）', '巳時（09:30～11:29）', '午時（11:30～13:29）', '未時（13:30～15:29）', '申時（15:30～17:29）', '酉時（17:30～19:29）', '戌時（19:30～21:29）', '亥時（21:30～23:29）'];
  var SIGNS_JA = [[119, '摩羯座'], [218, '水瓶座'], [320, '雙魚座'], [419, '牡羊座'], [520, '金牛座'], [621, '雙子座'], [722, '巨蟹座'], [822, '獅子座'], [922, '處女座'], [1022, '天秤座'], [1121, '天蠍座'], [1221, '射手座'], [1231, '摩羯座']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, '本氣'], [8, '餘氣']], [[5, '本氣'], [9, '中氣'], [7, '餘氣']], [[0, '本氣'], [2, '中氣'], [4, '餘氣']], [[1, '本氣'], [0, '餘氣']],
    [[4, '本氣'], [9, '中氣'], [1, '餘氣']], [[2, '本氣'], [6, '中氣'], [4, '餘氣']], [[3, '本氣'], [5, '中氣'], [2, '餘氣']], [[5, '本氣'], [1, '中氣'], [3, '餘氣']],
    [[6, '本氣'], [8, '中氣'], [4, '餘氣']], [[7, '本氣'], [6, '餘氣']], [[4, '本氣'], [3, '中氣'], [7, '餘氣']], [[8, '本氣'], [0, '中氣'], [4, '餘氣']]
  ];
  var UNSEONG_JA = ['長生', '沐浴', '冠帶', '建祿', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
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
    '甲是筆直向天生長的大樹。有開創力與責任感，不習慣看人臉色，屬於自己開路的類型。學會適時彎腰，反而能長得更高更久。',
    '乙是迎風搖曳卻折不斷的花草與藤蔓。強項是適應力與細膩，很會在人與人之間找到出路。課題是別太迎合別人而失去自己的主見。',
    '丙是照亮天空的太陽。明亮直率，有吸引人的力量。熱度來得快，所以把溫度維持到收尾很重要。',
    '丁是照亮黑暗的燭火。溫柔而專注力深，對細微變化很敏感。別把心事悶在心裡，說出口會輕鬆許多。',
    '戊是遼闊的大山。穩重可靠，很少動搖。為了不讓人覺得固執，請常把接受新意見的門打開。',
    '己是孕育作物的稻田之土。務實又有包容力，很會替人著想。容易把擔心往肚裡吞，記得先設好界線。',
    '庚是堅硬的礦石與鋼鐵。決斷快、重情義，是非分明。只要說話收尾柔和一點，追隨的人就會變多。',
    '辛是細心琢磨過的寶石。感覺敏銳、重視完成度。別對自己太嚴苛，這點很重要。',
    '壬是大河與大海。思路寬廣，很會看潮流。為了不四處分散，幫自己定下一個目的地吧。',
    '癸是春雨與朝露。直覺與共感力出色，靜靜地滲入人心。容易沉入情緒裡，曬太陽、動動身體就是你的力量。'
  ];
  var DAY_BRIEF = ['筆直伸展的大樹 — 開創力與責任之氣', '柔韌的花草 — 適應力與細膩', '天空的太陽 — 明亮與直率', '照亮黑暗的燈火 — 溫柔與專注', '遼闊的大山 — 沉穩可靠', '孕育作物的土 — 務實與包容', '堅硬的鋼鐵 — 決斷與義氣', '琢磨過的寶石 — 感性與完成度', '大河與大海 — 智慧與包容', '春雨與朝露 — 直覺與共感'];

  var LACK = [
    ['行動力', '晨間散步、養盆綠植、綠色', '東'],
    ['表達與熱情', '曬太陽、把想法說出口、紅色', '南'],
    ['穩定與重心', '規律飲食、整理收納、黃色・米色', '中央（住家或職場的中心）'],
    ['決斷與收尾', '把未完成的事收尾、斷捨離、白色', '西'],
    ['柔軟與休息', '好好睡覺、閱讀與內省、黑色・深藍', '北']
  ];

  var STR_JA = { '신강': '身強', '중화신강': '中和偏強', '중화': '中和', '중화신약': '中和偏弱', '신약': '身弱' };
  var STR_TEXT = {
    '신강': '天生元氣紮實的身強命盤。有自己開路、往前推進的力量，把氣用在對外的事業（表達、生意、財務）上成果會更大。不過太相信力氣而獨走容易和周圍衝突，也容易操勞過度，要多留意。',
    '중화신강': '氣息從容、接近均衡的命盤。何時該進、何時該退能自己選擇，所以即使面對大場面也很穩定。',
    '중화': '五行均衡協調的中和命盤。沒有偏頗、適應環境的能力高，無論什麼潮流來都能應付自如。',
    '중화신약': '氣息稍柔，但均衡仍保持的命盤。比起勉強擴張，靠準備與合作慢慢累積時，會有很大的收穫。',
    '신약': '氣息柔軟細膩的身弱命盤。周圍的幫助與學習會成為很大的力量，比起勉強擴張，整理內在時最能發光。'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['比劫（同儕・自立之氣）', '食傷（表達・靈感之氣）', '財星（金錢・成果之氣）', '官星（責任・規則之氣）', '印星（學習・支持之氣）'];
  var TODAY_JA = [
    ['主導權與自立心升起的日子。別一個人扛，和同伴合力成果會更好。', '心意能直接傳達的日子。只是自我主張容易變強，把對方的話聽到最後才吉利。', '錢包容易鬆開的日子。分帳、借貸的紀錄要勤勞一點。', '精力充沛。也因此容易逞強，運動保持平時的八成就好。', '與其競爭，不如分工合作更能出成果。今天自己先動起來，運勢就會跟上。'],
    ['靈感與表達力亮眼的日子。想到什麼馬上記下來吧。', '話語特別能傳到的日子。一句開朗的話就能拉近兩人的距離。', '靈感會變成收入種子的日子。但要小心衝動購物。', '心情舒暢、行動順的日子。只要注意別說太多、吃太多。', '適合提案、企劃、發文的日子。對上司報告時結論先說、簡潔有力最好。'],
    ['現實感特別敏銳的日子。檢視金錢與時間的浪費，會發現一點小收益。', '一起規劃什麼會聊得很起勁。適合提出具體的約會計畫。', '收入與支出容易看清楚的日子。正適合檢視固定開銷。', '容易變得貪心。食慾適可而止，優先休息。', '能用數據展示成果的日子。估價單、請款單的確認別遺漏。'],
    ['該做的事先上場的日子。照順序一件件完成，信賴就會慢慢累積。', '適合談正經事的日子。守約的態度會帶來安心感。', '義務性的支出容易浮現的日子。確認稅金、保險、帳單金額。', '容易緊張的日子。放鬆肩膀，早點休息。', '被評價的日子。報告、聯絡、商量都要仔細。也適合考試與簡報。'],
    ['學習與充電加速的日子。從閱讀或請教別人那裡，會滾來不少提示。', '容易感受到溫柔的日子。坦率地撒嬌，關係會更深。', '比起馬上賺錢，先學習準備會對日後有幫助的日子。文件要多確認。', '調養身體與心情的好日子。早點睡，好好充電。', '適合讀書、考證照、整理資料。聽聽前輩或專家的建議吧。']
  ];
  var AREA_NAMES = ['總體', '戀愛', '財運', '健康', '事業'];

  var YEAR_JA = [
    '盟友與對手都會增加的年份。上半年想獨立或挑戰新事物的念頭會變強，下半年把人和錢的界線劃清楚才吉利。合作事業要把條件寫成書面。培養一件能以自己的名義立起旗幟的事，會留下實際成果。',
    '把個人特色向外展現的年份。做出來給人看就會有反應。上半年多試幾種，下半年收斂到反應好的那些。言語和文字會帶來機會，但嘴巴也可能招禍。',
    '收成實際成果的好年份。收入管道會變寬，但支出也會膨脹。上半年著重計畫與預算，下半年著重回款。也是相遇機會增加的年份。',
    '立場與責任容易變動的年份。升遷、考試、所屬單位變動等被評價的場面容易出現。上半年是準備，下半年是證明。太勉強會喘不過氣，先決定好休息的日子。',
    '學習與助力都很豐富的年份。學業、證照、契約、住家方面會有進展。上半年打好基礎，下半年就有能派上用場的地方。想太多時，用一個小行動來平衡。'
  ];

  var MONTH_TXT = {
    '비견': '守住自己步調的月份。共同開銷與分工先講好會更安心。',
    '겁재': '容易有意外支出的月份。檢視固定開銷，做好準備。',
    '식신': '個人特色能變成收入的月份。把做出來的東西給人看看吧。',
    '상관': '打破框架的想法會命中的月份。小心別讓話跑在行動前面。',
    '편재': '金錢與機會大幅流動的月份。別貪心，小幅嘗試。',
    '정재': '一步一步累積的月份。透過檢視支出讓成果更穩固。',
    '편관': '壓力偏強、成果也偏大。把優先順序收斂成一個。',
    '정관': '信賴與評價的月份。文件、契約、約定都要確認周全。',
    '편인': '想法容易膨脹的月份。用小小的實驗來驗證。',
    '정인': '學習與支持的月份。向照顧過你的人表達感謝。'
  };
  var SS_JA = { '비견': '比肩', '겁재': '劫財', '식신': '食神', '상관': '傷官', '편재': '偏財', '정재': '正財', '편관': '偏官', '정관': '正官', '편인': '偏印', '정인': '印綬' };
  var DW_TXT = {
    '비견': '自立心成長的十年。適合獨立或立起自己招牌的挑戰。',
    '겁재': '競爭與變化的十年。看清誰是真正的同伴，財富就能守住。',
    '식신': '才能與表達綻放的十年。持續做出來的東西會成為財產。',
    '상관': '打破框架的十年。用言語與想法揚名，同時注意摩擦。',
    '편재': '機會與行動範圍擴大的十年。大筆收入與支出同時到來。',
    '정재': '穩健累積的十年。家庭、財產、儲蓄都會鞏固下來。',
    '편관': '壓力與勝負的十年。責任會增加，但實力會留下來。',
    '정관': '名譽與地位上升的十年。紀律與信賴是最大的武器。',
    '편인': '直覺與專業加深的十年。能預讀變化、提前準備最好。',
    '정인': '學習與助力的十年。對讀書、證照、穩定的成長有利。'
  };
  var TERM_JA = { '소한': '小寒', '입춘': '立春', '경칩': '驚蟄', '청명': '清明', '입하': '立夏', '망종': '芒種', '소서': '小暑', '입추': '立秋', '백로': '白露', '한로': '寒露', '입동': '立冬', '대설': '大雪' };

  var SINSAL_JA = {
    '도화살': ['桃花煞', '吸引人的魅力與表達力。在舞台、內容、業務等能聚集目光的場合特別有力量。'],
    '역마살': ['驛馬煞', '移動與變化之氣。與旅行、貿易、物流、出差等需要奔走的行業相合。'],
    '화개살': ['華蓋煞', '學問、藝術、內省之氣。在需要一個人深入鑽研的領域會嶄露頭角。'],
    '천을귀인': ['天乙貴人', '在困難時伸出援手的貴人之氣。是能在危機中開路的福星。'],
    '문창귀인': ['文昌貴人', '文件、考試、表達、企劃的才能。容易用文字與言語做出成果。'],
    '홍염살': ['紅艷煞', '華麗的魅力與感性。在表演、音樂、設計、服務等重視感性的場合會成為強項。'],
    '양인살': ['羊刃煞', '如刀刃般銳利的推進力與自尊心。用在法務、醫療、製造、運動等專業領域加以控制，會成為很大的力量。'],
    '백호대살': ['白虎大煞', '硬闖的爆發力與勝負氣質。在壓力大的現場能發揮，所以要靠安全與健康管理、以及調整說話的力度。'],
    '괴강살': ['魁罡煞', '領袖魅力與決斷力。適合獨自決定大事的立場。注意別讓讓步來得太慢，顯得冷淡。']
  };
  var POS_MAP = { '년지': '年支', '월지': '月支', '일지': '日支', '시지': '時支', '년주': '年柱', '월주': '月柱', '일주': '日柱', '시주': '時柱' };

  var GUIDE = [
    { color: '綠色・青綠 (#3fbf7f)', dir: '東', time: '早晨 5～9點', job: '教育・出版・企劃・纖維・農林・藥局', habit: '晨間散步、伸展、照料盆栽、開始新事物', food: '青菜、帶酸味的食物、綠茶、堅果', people: '前輩・老師・同事的人脈、能一起學習的聚會' },
    { color: '紅色・朱紅・紫色 (#ff4d5e)', dir: '南', time: '中午 11～13點', job: '廣播・公關・行銷・照明・餐飲・時尚・藝術', habit: '曬太陽、用言語和文字表達想法、與人見面', food: '烤物、香料、辛香料、紅色蔬菜', people: '能分享表達的人、有活力的聚會' },
    { color: '黃色・土黃・米色 (#d9a441)', dir: '中央（住家或職場的中心）', time: '下午 13～15點', job: '不動產・建設・農業・仲介・物流・供應・行政', habit: '規律飲食、整理收納、居中協調', food: '穀物（米・麥）、根莖類、南瓜、紅棗', people: '家人・老朋友・穩定的社群' },
    { color: '白色・銀色・灰色 (#d8d8e0)', dir: '西', time: '傍晚 17～19點', job: '金融・機械・法務・精密・運動・武器・咖啡', habit: '把未完成的事做完、斷捨離、把話說清楚', food: '白色蔬菜（白蘿蔔・梨・洋蔥）、辣味、冷水', people: '有紀律的合作、坦率的建言者' },
    { color: '黑色・深藍・藍色 (#4a9bff)', dir: '北', time: '夜晚 21點～翌日1點', job: '物流・貿易・運輸・水產・諮詢・知識・AI', habit: '充足睡眠、閱讀・冥想、順著潮流靈活調整', food: '海藻、黑豆、魚、鹹味適可而止', people: '能談深入的人、安靜的休息' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['上午（5:00～12:00）', '下午（12:00～18:00）', '傍晚（18:00～22:00）', '夜晚（22:00～6:00）'];
  var TB_TXT = [
    '力量回到自己身上的時間 — 一個人專注做事很有效率。',
    '表達與對話熱絡的時間 — 適合聯絡、發表、業務。',
    '金錢與實務運轉的時間 — 適合付款、結算、確認契約。',
    '紀律與責任的時間 — 適合報告、截止日、正式行程。',
    '學習與休息的時間 — 適合讀書、進修、恢復。'
  ];
  var NICK = ['沉靜熱情的實踐家', '通風良好的協調者', '乘浪而上的挑戰者', '默默結果的收穫家', '照亮眾人的太陽', '深思熟慮的策略家', '專一守護的職人', '澄澈智慧的引路人'];

  var PAIR_JA = [
    '彼此氣質相近，像朋友一樣輕鬆的關係。不用說出口也能相通，但吵架時兩人都比較難讓步。分工合作會是最棒的團隊。',
    '你關心對方、拉著對方走、投入能量的關係。為了不讓付出的一方累壞，彼此要把感謝說出口。',
    '你主導關係，並把它實際成形的關係。彼此吸引很明顯，一起立計畫會很有力量。不勉強對方照自己的方式做，是長久相處的祕訣。',
    '對方刺激你、讓你成長的關係。在彼此尊重的前提下是可靠的盟友，但指正累積多了會變成負擔。寂寞或不滿要當下小聲地解開。',
    '對方支持你的關係。待在身邊很安心，也能學到很多。受到多少依靠，就把感謝說出口回報。'
  ];
  var COMP_JA = ['比和（同氣）', '食傷（生出的關係）', '財星（發揮的關係）', '官星（約束的關係）', '印星（支持的關係）'];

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
    if (a === b) { L.push('相同地支'); off += 4; }
    if (isYukhap(a, b)) { L.push('六合'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('三合'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('沖'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('刑'); off -= 8; }
    if (isPa(a, b)) { L.push('破'); off -= 6; }
    if (isHae(a, b)) { L.push('害'); off -= 4; }
    if (!L.length) L.push('無特殊合沖');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ 已複製' : '⚠ 無法複製'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>計算引擎載入失敗。請重新整理頁面。</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : '出生時辰不明';
    var gTxt = opt.gender === 'M' ? '男性' : opt.gender === 'F' ? '女性' : '未選性別';
    var nameTxt = opt.name ? esc(opt.name) + '' : '你';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">SAJU REPORT · 韓國式運勢（四柱八字）</div>' +
      '<h3>' + nameTxt + ' 的命盤</h3>' +
      '<p class="meta"><b>' + ch.o.y + '年' + ch.o.m + '月' + ch.o.d + '日</b> 出生 ・ ' + esc(hTxt) + ' ・ ' + gTxt + ' ・ ' + age + '歲<br>' +
      '十二支 <b>' + BR_K[P[0][2]] + '年（屬' + BR_R[P[0][2]] + '）</b> ・ 星座 <b>' + zodiacJa(ch.o) + '</b> ・ 今日干支 <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>日主</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + '・' + EL_K[dEl] + '之氣</small></div>' +
      '<div><span>日柱干支</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + '・' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>命盤強度</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>日主之氣 ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">日主是「' + DAY_BRIEF[dStem] + '」。以這股氣為軸，解讀五行與2027年的流勢。</p>' +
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
    var jangRow = '<tr><td class="rowh">藏干</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>命盤（四柱） <span class="pr-tag gold">' + cols + '柱・' + cols * 2 + '字</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">年柱以立春、月柱以節氣（由太陽黃經精密計算）為分界。天干下方為十神，地支下方為十二長生，藏干是該地支所藏之氣（本氣・中氣・餘氣）。</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? '陽氣強，屬於先動起來、表現於外的類型。決定前先停一拍，失誤就會減少。' : yin > yang + 1 ? '陰氣強，屬於先觀察、醞釀後才行動的類型。想法拖長時，從小行動開始試試。' : '陰陽平衡，兼具該出手與該等待的時刻。';
    var daySec = '<div class="pr-sec"><h3>日主性格 <span class="pr-tag gold">' + STEM_K[dStem] + '（' + STEM_R[dStem] + '）・' + EL_K[dEl] + '之氣</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">陰陽：陽 ' + yang + ' ・ 陰 ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + '之氣最強。' + lows.map(function (i) { return EL_K[i] + '是' + (p[i] > 0.3 ? '略偏少' : '在命盤中幾乎沒有出現') + '。' + LACK[i][0] + '有意識地補足它就會順遂。' + LACK[i][1] + '會成為助力，方位是' + LACK[i][2] + '。'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>五行平衡 <span class="pr-tag gold">' + EL_K[hi] + '最強</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">將木・火・土・金・水之氣的量，以天干・地支・藏干的權重數值化（合計 ' + (Math.round(st.total * 10) / 10) + '）。</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>命盤強度與用神 <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' ・ 日主之氣 ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>日主強度</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">用神：' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">喜神：' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">忌神：' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">用神是「' + EL_K[yong.yong] + '」之氣。是推動你運勢、該好好運用的能量。' + EL_K[yong.hui] + '之氣是支持它的喜神，' + EL_K[yong.gi] + '之氣太強容易失衡，所以要節制。' +
      (yong.strong ? '日主之氣偏強，所以把用神之氣向外發揮得越多，運勢越轉得動。' : '日主之氣偏弱，所以越多引入用神之氣來調整，運勢越穩定。') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>2027年 丁未年運勢 <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">2027年的干支是 丁未。未（羊）從你的日主來看，相當於「' + unseong(dStem, 7) + '」。※ 年份的轉換以立春（約2027年2月4日）起算。</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + '月</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ 推薦</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">節氣：' + esc(termJa) + ' ・ 財運 ' + m.cats[0] + ' ／ 戀愛 ' + m.cats[1] + ' ／ 健康 ' + m.cats[2] + ' ／ 事業 ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>2027年月別運勢小評 <span class="pr-tag gold">12個月</span></h3><p class="sub" style="margin-top:0">從每月節氣到下一個節氣，以十神與用神的相性評分（滿分100分）。</p>' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '～' + d.age1 + '歲</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">就在現在</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>十年大運 <span class="pr-tag gold">' + (dw.fwd ? '順行' : '逆行') + ' ・ 起始 ' + dw.startAge + '歲</span></h3>' +
      '<p class="sub" style="margin-top:0">每十年循環一次的運勢大浪。分數高的時期是勝負關鍵，分數低的時期是蓄力的時候。' + (dw.assumed ? ' ※ 未選性別，以男性計算。' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + '：' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' ・ 現在' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' ・ ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>今日運勢 <span class="pr-tag gold">' + todayKey + ' ・ ' + todayGz + '之日 ・ ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> 分</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">各時段運氣</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">開運建議（用神：' + EL_K[yong.yong] + '）</h3>' +
      '<div class="ja-advice">' +
      '<div>幸運色<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>吉方位<b>' + esc(yg.dir) + '</b></div>' +
      '<div>好時辰<b>' + esc(yg.time) + '</b></div>' +
      '<div>幸運數字<b>' + luckNums + '</b></div>' +
      '<div>適合的工作<b>' + esc(yg.job) + '</b></div>' +
      '<div>習慣<b>' + esc(yg.habit) + '</b></div>' +
      '<div>食物<b>' + esc(yg.food) + '</b></div>' +
      '<div>人際緣分<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">想節制的事：' + EL_K[yong.gi] + '之氣攝取過多（' + esc(gi.color.split(' (')[0]) + ' 用太多、' + esc(gi.dir) + ' 久待、' + esc(gi.food) + ' 吃太多、衝動購物・深夜咖啡因）。</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join('・');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + '所帶</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">沒有明顯的神煞，是單純、少稜角的命盤。</p>';
    var sinsalSec = '<div class="pr-sec"><h3>命盤中的神煞 <span class="pr-tag gold">' + sins.length + '個</span></h3>' + sinsHtml + '<p class="ja-note">神煞請當成「強項的提示」來讀，並不是決定吉凶的東西。</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['總體運', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['戀愛運', '財運', '健康運', '事業運', '人際運', '學習運'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? '最好的順風。猶豫的事要踏出一步，就是今天。' : tScore >= 75 ? '順暢的流勢。只要完成一件該做的事，滿足感就會提升。' : tScore >= 65 ? '平穩的流勢。守住平常的步調，收穫就足夠。' : tScore >= 55 ? '稍微休息調整的一天。別貪心，小事仔細做。' : '慢慢來的一天。別勉強，用來為明天做準備。';
    var conclusion = tScore + '分・等級' + grade + '。' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027年是「' + YEAR_JA[yrRel].split('。')[0] + '」。幸運色是' + yg.color.split(' (')[0] + '，幸運數字是' + luckNums + '。今天有意識地運用' + EL_K[yong.hui] + '之氣，' + LACK[lows[0]][1].split('、')[0] + '，挑一項來實踐看看吧。';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ 總體運報告 ・ 你的今天</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 分</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">「' + nick + '」 — ' + EL_K[dEl] + '的日主・' + (STR_JA[st.type] || st.type) + '的命盤</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">7大領域運勢平衡</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">※ 總體運報告是依今日干支與你的日主・用神算出的娛樂用分數。重大決定請依自己的判斷。</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【紅月命理 DayLuck・四柱八字】\n' +
      (opt.name ? opt.name + ' 的命盤\n' : '') +
      ch.o.y + '年' + ch.o.m + '月' + ch.o.d + '日 ・ 日主 ' + STEM_K[dStem] + '（' + STEM_R[dStem] + '） ・ ' + (STR_JA[st.type] || st.type) + '\n' +
      '五行：' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      '用神：' + EL_K[yong.yong] + ' ／ 喜神：' + EL_K[yong.hui] + '\n' +
      '2027年 丁未年：' + YEAR_JA[yrRel].split('。')[0] + '。\n' +
      '今日運勢 ' + tScore + '分（' + grade + '）「' + nick + '」：' + TODAY_JA[tiRel][0] + '\n' +
      '幸運色：' + yg.color.split(' (')[0] + ' ／ 幸運數字：' + luckNums + '\n' +
      '👉 https://dayluck.net/zh/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 複製結果</button></div>' +
      '<p class="ja-note" style="text-align:center">占卜結果僅供娛樂與參考。生日只會存在這台裝置的瀏覽器中。</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>計算引擎載入失敗。</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : '你';
    var nameB = opt.pname ? esc(opt.pname) + '' : '對方';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', '天作之合'] : score >= 78 ? ['A', '非常契合'] : score >= 68 ? ['B', '契合良好'] : score >= 58 ? ['C', '還不錯的契合'] : ['D', '慢慢培養的契合'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? '對方能補足你所缺的' + fill.join('・') + '之氣。 ' : '') + (give.length ? '你能把對方所缺的' + give.join('・') + '之氣帶給對方。 ' : '') + (!fill.length && !give.length ? '彼此不是直接互補不足的配置，但一起建立的生活習慣會成為兩人的基礎。' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('心靈契合度', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('五行互補', fillScore) + axis('十二支緣分', brScore) + axis('日常節奏', flowScore) + axis('綜合契合度', score);

    var advice = score >= 85 ? '光是能相遇就是緣分很深的組合。不用太客氣，用真實的自己相處，關係會更深。'
      : score >= 72 ? '能自在相處、長久走下去的組合。越能覺得對方的不同很有趣，就越舒服。'
      : score >= 60 ? '成長空間很大的組合。透過溝通和小小約定的累積，兩人會更靠近。'
      : '節奏與價值觀的差異偏大。在衝突前先確認彼此「喜歡什麼」，差異就會變成強項。';

    var html = '<div class="ja-hero-card"><div class="k">MATCH REPORT · 契合度診斷</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '年' + A.o.m + '月' + A.o.d + '日出生 ／ ' + B.o.y + '年' + B.o.m + '月' + B.o.d + '日出生<br>' +
      '兩人的日主：<b>' + STEM_K[A.dayStem] + '（' + STEM_R[A.dayStem] + '）</b> 與 <b>' + STEM_K[B.dayStem] + '（' + STEM_R[B.dayStem] + '）</b> ・ 關係：' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em>分</em></div><div class="ttl">等級 <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">你</div><div class="nm">' + nameA + '</div><div class="day">日主 <b>' + STEM_K[A.dayStem] + '（' + STEM_R[A.dayStem] + '）</b><br>' + DAY_BRIEF[A.dayStem] + '<br>十二支 <b>' + BR_K[A.P[0][2]] + '年</b> ・ ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">對方</div><div class="nm">' + nameB + '</div><div class="day">日主 <b>' + STEM_K[B.dayStem] + '（' + STEM_R[B.dayStem] + '）</b><br>' + DAY_BRIEF[B.dayStem] + '<br>十二支 <b>' + BR_K[B.P[0][2]] + '年</b> ・ ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>契合度平衡 <span class="pr-tag gold">5軸</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>日主之間的關係 <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">你的日主：' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">對方的日主：' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>五行互補</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + '之氣<b>你 ' + (Math.round(pa[i] * 10) / 10) + ' ／ 對方 ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>十二支緣分</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>出生年的十二支（' + BR_K[A.P[0][2]] + ' 和 ' + BR_K[B.P[0][2]] + '）</b>：' + brYear.labels.join('・') + ' — ' + (brYear.hasHap ? '彼此吸引、互相支持的緣分。' : brYear.hasChung ? '有容易衝突的一面，但越了解差異就越有收穫。' : brYear.offset > 0 ? '容易溫和協調的組合。' : '沒有特別的合或沖，靠日常的相處方式就能大幅拉近。') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>出生日的十二支（' + BR_K[A.P[2][2]] + ' 和 ' + BR_K[B.P[2][2]] + '）</b>：' + brDay.labels.join('・') + ' — ' + (brDay.hasHap ? '日常節奏容易合拍，能自然依偎的關係。' : brDay.hasChung ? '生活步調容易有落差，訂好互相讓步的規則會更安心。' : brDay.offset > 0 ? '在一起很安定、很相合的排列。' : '彼此刺激的部分，只要互相認可個性就能長久。') + '</p></div>' +

      '<div class="pr-sec"><h3>給兩人的建議</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? '緣分很深的組合。不用太客氣，用真實的自己相處，關係會越深。' : score >= 66 ? '能自在相處、長久走下去的組合。越能覺得對方的不同很有趣，就越舒服。' : '節奏與價值觀的差異偏大。在衝突前先確認彼此「喜歡什麼」，差異就會變成強項。') + ' ' + (fill.length || give.length ? '從五行來看，' + (fill.length ? '對方的' + fill.join('・') + '之氣' : '') + (give.length ? (fill.length ? '、你的' + give.join('・') + '之氣' : '你的' + give.join('・') + '之氣') : '') + '會有被拯救的場面。' : '') + '</p>' +
      '<p class="ja-note">※ 契合度診斷是依出生年・月・日（與出生時辰）算出的娛樂參考。沒有使用對方的出生時辰。</p></div>';

    var text = '【紅月命理 DayLuck・契合度診斷】\n' + (opt.name || '你') + ' × ' + (opt.pname || '對方') + '\n' +
      '契合分數 ' + score + '分（' + rank[0] + '・' + rank[1] + '）\n' +
      '日主：' + STEM_K[A.dayStem] + ' 和 ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      '出生年的十二支：' + brYear.labels.join('・') + ' ／ 出生日：' + brDay.labels.join('・') + '\n' +
      advice + '\n👉 https://dayluck.net/zh/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 複製結果</button></div>' +
      '<p class="ja-note" style="text-align:center">占卜結果僅供娛樂與參考。</p>';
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
