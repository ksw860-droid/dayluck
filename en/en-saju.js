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
  var STEM_R = ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'];
  var BR_K = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var BR_R = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var EL_K = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['Year', 'Month', 'Day', 'Hour'];
  var POS_S = ['Year Branch', 'Month Branch', 'Day Branch', 'Hour Branch'];
  var HOURS_JA = ['Zi hour (23:30–01:29)', 'Chou hour (01:30–03:29)', 'Yin hour (03:30–05:29)', 'Mao hour (05:30–07:29)', 'Chen hour (07:30–09:29)', 'Si hour (09:30–11:29)', 'Wu hour (11:30–13:29)', 'Wei hour (13:30–15:29)', 'Shen hour (15:30–17:29)', 'You hour (17:30–19:29)', 'Xu hour (19:30–21:29)', 'Hai hour (21:30–23:29)'];
  var SIGNS_JA = [[119, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'], [520, 'Taurus'], [621, 'Gemini'], [722, 'Cancer'], [822, 'Leo'], [922, 'Virgo'], [1022, 'Libra'], [1121, 'Scorpio'], [1221, 'Sagittarius'], [1231, 'Capricorn']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, 'Main Qi'], [8, 'Residual Qi']], [[5, 'Main Qi'], [9, 'Middle Qi'], [7, 'Residual Qi']], [[0, 'Main Qi'], [2, 'Middle Qi'], [4, 'Residual Qi']], [[1, 'Main Qi'], [0, 'Residual Qi']],
    [[4, 'Main Qi'], [9, 'Middle Qi'], [1, 'Residual Qi']], [[2, 'Main Qi'], [6, 'Middle Qi'], [4, 'Residual Qi']], [[3, 'Main Qi'], [5, 'Middle Qi'], [2, 'Residual Qi']], [[5, 'Main Qi'], [1, 'Middle Qi'], [3, 'Residual Qi']],
    [[6, 'Main Qi'], [8, 'Middle Qi'], [4, 'Residual Qi']], [[7, 'Main Qi'], [6, 'Residual Qi']], [[4, 'Main Qi'], [3, 'Middle Qi'], [7, 'Residual Qi']], [[8, 'Main Qi'], [0, 'Middle Qi'], [4, 'Residual Qi']]
  ];
  var UNSEONG_JA = ['Birth', 'Bath', 'Cap', 'Prosper', 'Peak', 'Decline', 'Illness', 'Death', 'Tomb', 'Sever', 'Conceive', 'Nurture'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['Friend', 'Rob Wealth'], ['Eating God', 'Hurting Officer'], ['Indirect Wealth', 'Direct Wealth'], ['Seven Killings', 'Direct Officer'], ['Indirect Resource', 'Direct Resource']];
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
    'Jia is a tall tree reaching straight for the sky. A natural starter with a strong sense of responsibility, you prefer to carve your own path rather than watch for others\' approval. Learning to bend without breaking helps you grow taller for longer.',
    'Yi is a flower or vine that bends in the wind but never snaps. Your strengths are adaptability and sensitivity, and you have a knack for finding a way among people. Your lesson: don\'t lose your own will while fitting in.',
    'Bing is the sun shining in the sky. Bright and direct, you have a gift for drawing people in. Your heat rises quickly, so keep the warmth going all the way to the finish.',
    'Ding is a candle flame lighting the dark. Gentle and deeply focused, you notice small changes. Don\'t hold things in — putting them into words will ease your mind.',
    'Wu is a vast mountain. Steady and trusted, you rarely waver. Keep the door open to new opinions so you don\'t come across as stubborn.',
    'Ji is the paddy soil that nurtures crops. Practical and generous, you look after people well. You tend to bottle up worries, so set clear boundaries.',
    'Geng is hard ore and iron. Quick to decide and loyal, you see right and wrong clearly. Softening the end of your sentences just a little will win you more followers.',
    'Xin is a carefully polished gem. Sharp in perception and demanding of quality. The key is not to be too hard on yourself.',
    'Ren is the great river and sea. Your thinking is broad and you can read the flow. Pick one destination so your energy doesn\'t scatter in all directions.',
    'Gui is spring rain and morning dew. Intuitive and empathetic, you seep quietly into people\'s hearts. You sink into emotions easily, so sunlight and movement are your power.'
  ];
  var DAY_BRIEF = ['A tall tree reaching straight up — initiative and responsibility', 'Supple flowers and vines — adaptability and sensitivity', 'The sun in the sky — brightness and candor', 'A lamp in the dark — gentleness and focus', 'A vast mountain — steady reliability', 'Soil that nurtures crops — practicality and warmth', 'Hard iron — decisiveness and loyalty', 'A polished gem — sensibility and precision', 'Great river and sea — wisdom and openness', 'Spring rain and morning dew — intuition and empathy'];

  var LACK = [
    ['Initiative', 'A morning walk, a houseplant, green', 'East'],
    ['Expression and passion', 'Sunlight, saying your ideas aloud, red', 'South'],
    ['Stability and center', 'Regular meals, tidying up, yellow · beige', 'Center (the heart of home or office)'],
    ['Decision and follow-through', 'Finishing loose ends, letting go of things, white', 'West'],
    ['Flexibility and rest', 'Good sleep, reading and reflection, black · navy', 'North']
  ];

  var STR_JA = { '신강': 'Strong', '중화신강': 'Fair-Strong', '중화': 'Balanced', '중화신약': 'Fair-Weak', '신약': 'Weak' };
  var STR_TEXT = {
    '신강': 'A strong chart with solid inborn energy. You have the drive to cut your own path, and you will see the best results when that energy goes outward — expression, business, money. Just beware of trusting your strength too much and charging alone: it can clash with others and run you into the ground.',
    '중화신강': 'A chart with ease and near balance. You can choose when to push and when to pull back, so you stay steady even at big moments.',
    '중화': 'A balanced chart with the five elements in good order. Free of extremes and highly adaptable, you handle whatever current comes your way.',
    '중화신약': 'A chart with slightly soft energy that still keeps its balance. Rather than forcing expansion, big rewards come when you build steadily through preparation and cooperation.',
    '신약': 'A gentle, delicate chart with soft energy. Support from others and learning become great strengths; you shine when you tend to your inner foundations instead of forcing expansion.'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['Peers · Self-reliance', 'Output · Expression', 'Wealth · Money', 'Officer · Duty', 'Resource · Learning'];
  var TODAY_JA = [
    ['A day when initiative and independence stir. Don\'t carry it all alone — joining forces with peers brings better results.', 'A day when feelings come across straight. Self-assertion tends to rise, though, so hear the other person out to the end for good luck.', 'A day when the purse strings loosen easily. Keep notes on split bills and loans.', 'Plenty of energy — and therefore a tendency to overdo it. Keep exercise at about 80% of your usual.', 'More is gained by dividing roles than by competing. Move first today and the flow follows.'],
    ['Ideas and expression shine. Jot down whatever comes to mind right away.', 'Words land well today. One bright remark can close the distance between two people.', 'A flash of inspiration can become a seed of income. Watch out for impulse buys, though.', 'A day to move in good spirits. Just mind not to talk or eat too much.', 'Good for proposals, plans, and posting. When reporting to a boss, lead with the conclusion.'],
    ['Practical sense sharpens. Reviewing wasted money and time turns up small gains.', 'Planning something together gets the conversation going. Suggest a concrete date.', 'Income and spending are easy to see today. Perfect for reviewing fixed costs.', 'Greed creeps in easily. Keep appetite moderate and rest first.', 'A day to impress with numbers. Check estimates and invoices without missing a thing.'],
    ['Duties come first today. Finishing them one by one in order builds trust.', 'A good day for serious talk. Keeping promises creates a sense of security.', 'Obligatory expenses stand out. Check taxes, insurance, and bills.', 'Tension runs high. Drop your shoulders and rest early.', 'A day to be evaluated. Reports, updates, and consultations deserve care. Good for exams and presentations too.'],
    ['Study and recharge accelerate. Hints roll in from reading and conversations.', 'Kindness is easy to feel. Accepting care openly deepens the bond.', 'A day for learning and preparing rather than earning right away — it pays off later. Double-check documents.', 'A good day to care for body and mind. Sleep early and recharge fully.', 'Great for studying, certifications, and preparing materials. Ask a senior or expert for advice.']
  ];
  var AREA_NAMES = ['Overall', 'Love', 'Money', 'Health', 'Work'];

  var YEAR_JA = [
    'A year when allies and rivals both multiply. In the first half, the urge to go independent or take on something new grows stronger; in the second half, draw a clear line between people and money. Put partnership terms in writing. Raise one thing under your own name and it will leave a lasting harvest.',
    'A year to show your colors to the world. Making things and showing them brings a response. Try several in the first half and narrow down to what reacts well in the second. Words and writing bring chances — but the mouth can also invite trouble.',
    'A good year to harvest real results. Income avenues widen while spending swells. Focus on plans and budgets in the first half, and on collecting payment in the second. Encounters increase this year too.',
    'A year when position and responsibility tend to shift. Moments of evaluation — promotion, exams, a change of affiliation — are likely. Prepare in the first half, prove yourself in the second. Pushing too hard leaves you short of breath, so decide your rest days in advance.',
    'A year rich in learning and support. Progress comes in study, certification, contracts, and housing. Solidify the basics in the first half and they will find a place to shine in the second. When you overthink, a small action restores your balance.'
  ];

  var MONTH_TXT = {
    '비견': 'A month to keep your own pace. Decide shared costs and roles in advance for peace of mind.',
    '겁재': 'A month when unexpected expenses appear. Review fixed costs and stay prepared.',
    '식신': 'A month when your strengths turn into income. Show people what you have made.',
    '상관': 'A month when ideas that break the mold hit the mark. Don\'t let words run ahead of action.',
    '편재': 'A month when money and chances move in big swings. Don\'t get greedy — try small.',
    '정재': 'A month to build steadily. Reviewing expenses firms up your gains.',
    '편관': 'Pressure runs high and so do results. Narrow your priorities down to one.',
    '정관': 'A month of trust and evaluation. Check documents, contracts, and promises thoroughly.',
    '편인': 'A month when thoughts tend to swell. Test them with small experiments.',
    '정인': 'A month of learning and support. Thank the people who have looked after you.'
  };
  var SS_JA = { '비견': 'Friend', '겁재': 'Rob Wealth', '식신': 'Eating God', '상관': 'Hurting Officer', '편재': 'Indirect Wealth', '정재': 'Direct Wealth', '편관': 'Seven Killings', '정관': 'Direct Officer', '편인': 'Indirect Resource', '정인': 'Direct Resource' };
  var DW_TXT = {
    '비견': 'A decade when independence grows. Good for going solo or raising your own flag.',
    '겁재': 'A decade of competition and change. See who your real allies are and your wealth is protected.',
    '식신': 'A decade when talent and expression bloom. What you keep making becomes an asset.',
    '상관': 'A decade for breaking the frame. Words and ideas bring fame — watch for friction.',
    '편재': 'A decade when chances and range expand. Big income and big spending arrive together.',
    '정재': 'A decade of steady accumulation. Home, assets, and savings solidify.',
    '편관': 'A decade of pressure and high stakes. Responsibility grows, but real ability remains.',
    '정관': 'A decade when honor and status rise. Discipline and trust are your greatest weapons.',
    '편인': 'A decade when intuition and expertise deepen. Best when you read change ahead and prepare.',
    '정인': 'A decade of learning and support. Favorable for study, certifications, and steady growth.'
  };
  var TERM_JA = { '소한': 'Minor Cold', '입춘': 'Start of Spring', '경칩': 'Awakening of Insects', '청명': 'Pure Brightness', '입하': 'Start of Summer', '망종': 'Grain in Ear', '소서': 'Minor Heat', '입추': 'Start of Autumn', '백로': 'White Dew', '한로': 'Cold Dew', '입동': 'Start of Winter', '대설': 'Major Snow' };

  var SINSAL_JA = {
    '도화살': ['Peach Blossom Star', 'Attractive charm and expressive power. You shine where eyes gather — stage, content, sales.'],
    '역마살': ['Traveling Horse Star', 'The energy of movement and change. A good match for travel, trade, logistics, and business trips.'],
    '화개살': ['Canopy Star', 'The energy of scholarship, art, and introspection. You stand out in fields you can dig deep into alone.'],
    '천을귀인': ['Heavenly Nobleman', 'The energy of a benefactor who reaches out in trouble — a lucky star that opens roads in crisis.'],
    '문창귀인': ['Academic Star', 'Talent for documents, exams, expression, and planning. You produce results through writing and speech.'],
    '홍염살': ['Red Charm Star', 'Glamorous charm and sensibility. A strength in acting, music, design, service — anywhere sensibility matters.'],
    '양인살': ['Goat Blade Star', 'A blade-sharp drive and pride. Channeled into a specialty — law, medicine, manufacturing, sport — it becomes great power.'],
    '백호대살': ['White Tiger Star', 'Explosive force and a competitive streak. You shine under pressure, so safety, health, and taming your words are the keys.'],
    '괴강살': ['Leader Star', 'Charisma and decisiveness — the air of one who decides big things alone. Don\'t let concessions come late and read as cold.']
  };
  var POS_MAP = { '년지': 'Year Branch', '월지': 'Month Branch', '일지': 'Day Branch', '시지': 'Hour Branch', '년주': 'Year', '월주': 'Month', '일주': 'Day', '시주': 'Hour' };

  var GUIDE = [
    { color: 'Green · Teal (#3fbf7f)', dir: 'East', time: 'Morning 5–9 am', job: 'Education · Publishing · Planning · Textiles · Farming · Pharmacy', habit: 'A morning walk, stretching, tending plants, starting something new', food: 'Leafy greens, sour foods, green tea, nuts', people: 'Mentors, teachers, colleagues; groups where you learn together' },
    { color: 'Red · Vermilion · Purple (#ff4d5e)', dir: 'South', time: 'Noon 11 am–1 pm', job: 'Broadcasting · PR · Marketing · Lighting · Dining · Fashion · Art', habit: 'Sunbathing, putting thoughts into words and writing, meeting people', food: 'Grilled food, spices, chili, red vegetables', people: 'People who share your expression, lively gatherings' },
    { color: 'Yellow · Ochre · Beige (#d9a441)', dir: 'Center (the heart of home or office)', time: 'Afternoon 1–3 pm', job: 'Real estate · Construction · Agriculture · Brokerage · Distribution · Supply · Public service', habit: 'Regular meals, tidying up, mediating between people', food: 'Grains (rice, wheat), root vegetables, pumpkin, jujube', people: 'Family, old friends, a stable community' },
    { color: 'White · Silver · Gray (#d8d8e0)', dir: 'West', time: 'Evening 5–7 pm', job: 'Finance · Machinery · Law · Precision · Sports · Weapons · Coffee', habit: 'Finishing loose ends, letting go of things, speaking clearly', food: 'White vegetables (radish, pear, onion), spicy food, cold water', people: 'Disciplined collaboration, candid advisors' },
    { color: 'Black · Navy · Blue (#4a9bff)', dir: 'North', time: 'Night 9 pm–1 am', job: 'Distribution · Trade · Transport · Fisheries · Consulting · Knowledge · AI', habit: 'Enough sleep, reading and meditation, moving flexibly with the flow', food: 'Seaweed, black beans, fish; keep salt moderate', people: 'People you can talk deeply with, quiet rest' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['Morning (5:00–12:00)', 'Afternoon (12:00–18:00)', 'Evening (18:00–22:00)', 'Night (22:00–6:00)'];
  var TB_TXT = [
    'A time when strength returns — solo deep work goes smoothly.',
    'A time for expression and talk — good for calls, presentations, sales.',
    'A time when money and practical matters move — good for payments, settlement, checking contracts.',
    'A time for discipline and duty — good for reports, deadlines, official plans.',
    'A time for learning and rest — good for study, reading, recovery.'
  ];
  var NICK = ['Quietly Passionate Doer', 'Easy-Going Peacemaker', 'Wave-Riding Challenger', 'Patient Harvester', 'Sun That Lights Others', 'Thoughtful Strategist', 'Loyal Craftsman', 'Clear-Minded Guide'];

  var PAIR_JA = [
    'A light, friendly bond between similar temperaments. You understand each other without words, though neither of you gives in easily in an argument. Split the roles and you make a superb team.',
    'You care for them, lead them, pour energy into the bond. So the giver doesn\'t burn out, say your thanks out loud to each other.',
    'You lead the relationship and turn it into something real. The attraction is clear, and making plans together brings out power. The secret to lasting is not forcing them into your way.',
    'They stimulate you and help you grow. As long as respect remains, they are a strong ally — but piled-up criticisms become a burden. Clear small hurts as they come.',
    'They support you. Being near them feels safe, and you learn a lot. For every bit you lean on them, return thanks in words.'
  ];
  var COMP_JA = ['Same Energy (peer)', 'Output (produces)', 'Wealth (puts to use)', 'Officer (disciplines)', 'Resource (supports)'];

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
    if (a === b) { L.push('Same branch'); off += 4; }
    if (isYukhap(a, b)) { L.push('Six Harmony'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('Three Harmony'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('Clash'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('Punishment'); off -= 8; }
    if (isPa(a, b)) { L.push('Break'); off -= 6; }
    if (isHae(a, b)) { L.push('Harm'); off -= 4; }
    if (!L.length) L.push('No special harmony or clash');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ Copied' : '⚠ Could not copy'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>Could not load the calculation engine. Please reload the page.</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : 'Birth time unknown';
    var gTxt = opt.gender === 'M' ? 'Male' : opt.gender === 'F' ? 'Female' : 'Not selected';
    var nameTxt = opt.name ? esc(opt.name) + '' : 'You';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">SAJU REPORT · Korean Fortune (Four Pillars)</div>' +
      '<h3>' + nameTxt + ' — Four Pillars Chart</h3>' +
      '<p class="meta"><b>' + ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '</b> · born ' + esc(hTxt) + ' · ' + gTxt + ' · ' + age + ' yrs<br>' +
      'Zodiac branch <b>' + BR_K[P[0][2]] + ' year (' + BR_R[P[0][2]] + ') zodiac</b> · Star sign <b>' + zodiacJa(ch.o) + '</b> · Today\'s pillar <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>Day Master</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + ' · ' + EL_K[dEl] + ' energy</small></div>' +
      '<div><span>Day Pillar</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + ' · ' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>Chart strength</span><b>' + (STR_JA[st.type] || st.type) + '</b><small>Day Master energy ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">Your Day Master is "' + DAY_BRIEF[dStem] + '". With this energy as the axis, we read the five elements and the flow of 2027.</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">Stem</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? 'Day Master' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">Branch</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">Hidden</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>Four Pillars Chart <span class="pr-tag gold">' + cols + ' pillars · ' + cols * 2 + ' chars</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">The Year pillar changes at the Start of Spring, and the Month pillar at each solar term (calculated precisely from the sun\'s longitude). Under each stem is its Ten Gods relation, under each branch its Twelve Stages, and the hidden stems are the qi within that branch (Main · Middle · Residual).</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? 'Yang energy is strong: you act first and show it outwardly. Pausing for a beat before deciding cuts down mistakes.' : yin > yang + 1 ? 'Yin energy is strong: you watch, hold it in, then act. When thoughts drag on, start with a small action.' : 'Yin and Yang are well balanced — you know both when to step out and when to wait.';
    var daySec = '<div class="pr-sec"><h3>Day Master Personality <span class="pr-tag gold">' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + EL_K[dEl] + ' energy</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">Yin-Yang: Yang ' + yang + ' · Yin ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + ' energy is strongest. ' + lows.map(function (i) { return EL_K[i] + ' is ' + (p[i] > 0.3 ? 'slightly low' : 'barely present in the chart') + '. ' + LACK[i][0] + ' — worth building up consciously. ' + LACK[i][1] + ' helps most; the favorable direction is ' + LACK[i][2] + '.'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>Five Elements Balance <span class="pr-tag gold">' + EL_K[hi] + ' strongest</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">The amount of Wood · Fire · Earth · Metal · Water is scored by the weight of stems, branches, and hidden stems (total ' + (Math.round(st.total * 10) / 10) + ').</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>Chart Strength &amp; Favorable Element <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' · Day Master energy ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>Day Master strength</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      '<span class="ja-chip on">Yongsin: ' + EL_K[yong.yong] + '</span>' +
      '<span class="ja-chip on">Support: ' + EL_K[yong.hui] + '</span>' +
      '<span class="ja-chip">Avoid: ' + EL_K[yong.gi] + '</span></div>' +
      '<p class="sub" style="margin:0;line-height:1.75">Your favorable element (Yongsin) is "' + EL_K[yong.yong] + '" energy — the energy that pushes your luck forward when you put it to use. ' + EL_K[yong.hui] + ' energy supports it as your Supporting Element, while ' + EL_K[yong.gi] + ' energy, when strong, upsets the balance, so keep it modest. ' +
      (yong.strong ? 'Your Day Master runs strong, so the more you turn your favorable energy outward, the more luck circulates.' : 'Your Day Master is on the soft side, so the more you take in your favorable energy to balance, the steadier your luck becomes.') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>2027 Ding Wei (Fire Goat) Year <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">The 2027 pillar is Ding Wei. For your Day Master, Wei (Goat) is your "' + unseong(dStem, 7) + '". Note: the year turns at the Start of Spring (around February 4, 2027).</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + ' Month</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ Best</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">Solar term: ' + esc(termJa) + ' · Money ' + m.cats[0] + ' / Love ' + m.cats[1] + ' / Health ' + m.cats[2] + ' / Work ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>2027 Monthly Mini Forecast <span class="pr-tag gold">12 months</span></h3><p class="sub" style="margin-top:0">Each month, from one solar term to the next, is scored by how well its Ten God matches your favorable element (out of 100).</p>' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '–' + d.age1 + ' yrs</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">You are here</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>10-Year Luck Cycles <span class="pr-tag gold">' + (dw.fwd ? 'Forward' : 'Backward') + ' · starts at ' + dw.startAge + ' yrs</span></h3>' +
      '<p class="sub" style="margin-top:0">Big ten-year waves of luck. High scores mark the moments to take your shot; low scores are for gathering strength.' + (dw.assumed ? ' Note: gender was not selected, so it is calculated as male.' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + ': ' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' · now' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' · ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>Today\'s Fortune <span class="pr-tag gold">' + todayKey + ' · ' + todayGz + ' day · ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> pts</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">Luck by Time of Day</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">Luck-Boosting Tips (Yongsin: ' + EL_K[yong.yong] + ')</h3>' +
      '<div class="ja-advice">' +
      '<div>Lucky color<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>Favorable direction<b>' + esc(yg.dir) + '</b></div>' +
      '<div>Best hours<b>' + esc(yg.time) + '</b></div>' +
      '<div>Lucky numbers<b>' + luckNums + '</b></div>' +
      '<div>Good-fit work<b>' + esc(yg.job) + '</b></div>' +
      '<div>Habit<b>' + esc(yg.habit) + '</b></div>' +
      '<div>Food<b>' + esc(yg.food) + '</b></div>' +
      '<div>People<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">Keep in check: too much ' + EL_K[yong.gi] + ' energy (overusing ' + esc(gi.color.split(' (')[0]) + ', long stays toward ' + esc(gi.dir) + ', too much ' + esc(gi.food) + ', impulse buys, late-night caffeine).</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join(' · ');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + ' sits here</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">No notable stars — a plain, straightforward chart.</p>';
    var sinsalSec = '<div class="pr-sec"><h3>Stars in Your Chart <span class="pr-tag gold">' + sins.length + ' stars</span></h3>' + sinsHtml + '<p class="ja-note">Read these stars as hints about your strengths — they do not decide good or bad fortune.</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['Overall', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['Love', 'Money', 'Money', 'Career', 'People', 'Study'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? 'The strongest tailwind. If you have been hesitating, today is the day to take a step.' : tScore >= 75 ? 'A smooth flow. Finishing just one thing on your list lifts your satisfaction.' : tScore >= 65 ? 'A calm flow. Keep your usual pace and the harvest is plenty.' : tScore >= 55 ? 'A day to rest a little and reset. Don\'t overreach; do small things with care.' : 'A day that moves slowly. Don\'t force it — use it to prepare for tomorrow.';
    var conclusion = tScore + ' pts · Grade ' + grade + '. ' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027 looks like "' + YEAR_JA[yrRel].split('. ')[0] + '". Lucky color: ' + yg.color.split(' (')[0] + '; lucky numbers: ' + luckNums + '. Today, be mindful of ' + EL_K[yong.hui] + ' energy and try just one of these: ' + LACK[lows[0]][1].split(', ')[0] + ' — just one is enough.';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ Overall Fortune Report · Your Day</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 pts</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">"' + nick + '" — ' + EL_K[dEl] + ' Day Master · ' + (STR_JA[st.type] || st.type) + ' chart</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">Luck Balance Across 7 Areas</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">Note: the Overall Fortune Report is an entertainment score calculated from today\'s pillar and your Day Master and favorable element. For big decisions, trust your own judgment.</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【Hongwol Saju DayLuck · Four Pillars】\n' +
      (opt.name ? opt.name + ' — Four Pillars Chart\n' : '') +
      ch.o.y + '/' + ch.o.m + '/' + ch.o.d + ' · Day Master ' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + (STR_JA[st.type] || st.type) + '\n' +
      'Five elements: ' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      'Yongsin: ' + EL_K[yong.yong] + ' / Support: ' + EL_K[yong.hui] + '\n' +
      '2027 Ding Wei: ' + YEAR_JA[yrRel].split('. ')[0] + '.\n' +
      'Today\'s fortune ' + tScore + ' pts (' + grade + ') "' + nick + '": ' + TODAY_JA[tiRel][0] + '\n' +
      'Lucky color: ' + yg.color.split(' (')[0] + ' / Lucky numbers: ' + luckNums + '\n' +
      '👉 https://dayluck.net/en/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Copy result</button></div>' +
      '<p class="ja-note" style="text-align:center">Readings are for entertainment and reference. Your birth date is saved only in this browser on this device.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Could not load the calculation engine.</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : 'You';
    var nameB = opt.pname ? esc(opt.pname) + '' : 'Your match';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', 'Perfect Match'] : score >= 78 ? ['A', 'Great Match'] : score >= 68 ? ['B', 'Good Match'] : score >= 58 ? ['C', 'Fair Match'] : ['D', 'Slow-Bloom Match'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'Your match fills the ' + fill.join(' · ') + ' energy you lack. ' : '') + (give.length ? 'You can give your match the ' + give.join(' · ') + ' energy they lack. ' : '') + (!fill.length && !give.length ? 'You are not configured to cover each other\'s gaps directly, but habits you build together become your foundation.' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('Heart bond', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('Element balance', fillScore) + axis('Zodiac branches', brScore) + axis('Daily rhythm', flowScore) + axis('Overall match', score);

    var advice = score >= 85 ? 'A strongly fated pairing just to have met. Don\'t hold back too much — meeting them as your true self deepens the bond.'
      : score >= 72 ? 'A match easy to keep long-term. The more you find their differences interesting, the more comfortable it gets.'
      : score >= 60 ? 'A match with lots of room to grow. Talk and small kept promises bring you closer.'
      : 'Your tempo and values differ quite a bit. Confirming "what you each like" before clashes turns differences into strengths.';

    var html = '<div class="ja-hero-card"><div class="k">MATCH REPORT · Compatibility</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '/' + A.o.m + '/' + A.o.d + ' born / ' + B.o.y + '/' + B.o.m + '/' + B.o.d + ' born<br>' +
      'Two Day Masters: <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b> and <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b> · Relation: ' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em> pts</em></div><div class="ttl">Grade <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">You</div><div class="nm">' + nameA + '</div><div class="day">Day Master <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b><br>' + DAY_BRIEF[A.dayStem] + '<br>Zodiac branch <b>' + BR_K[A.P[0][2]] + ' year</b> · ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">Your match</div><div class="nm">' + nameB + '</div><div class="day">Day Master <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b><br>' + DAY_BRIEF[B.dayStem] + '<br>Zodiac branch <b>' + BR_K[B.P[0][2]] + ' year</b> · ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>Balance of the Match <span class="pr-tag gold">5 axes</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>Between Your Day Masters <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">Your Day Master: ' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">Their Day Master: ' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>Complementary Elements</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + ' energy<b>You ' + (Math.round(pa[i] * 10) / 10) + ' / Them ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>Bond of the Branches</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>Birth-year branches (' + BR_K[A.P[0][2]] + ' and ' + BR_K[B.P[0][2]] + ')</b>: ' + brYear.labels.join(' · ') + ' — ' + (brYear.hasHap ? 'A bond that draws you together and supports you both.' : brYear.hasChung ? 'There is a tendency to clash, but learning the differences is rewarding.' : brYear.offset > 0 ? 'A combination that calms and harmonizes easily.' : 'No special harmony or clash — how you treat each other day to day brings you close.') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>Birth-day branches (' + BR_K[A.P[2][2]] + ' and ' + BR_K[B.P[2][2]] + ')</b>: ' + brDay.labels.join(' · ') + ' — ' + (brDay.hasHap ? 'An easy daily rhythm — a relationship that naturally leans on each other.' : brDay.hasChung ? 'Life tempos can differ, so setting rules for giving way brings peace of mind.' : brDay.offset > 0 ? 'A good pairing: being together feels calm.' : 'You spark each other; accepting each other\'s individuality makes it last.') + '</p></div>' +

      '<div class="pr-sec"><h3>Advice for You Two</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'A strongly fated pair. Don\'t hold back too much — the more you meet as your true self, the deeper it grows.' : score >= 66 ? 'A match easy to keep long-term. The more you find their differences interesting, the more comfortable it gets.' : 'Your tempo and values differ quite a bit. Confirming "what you each like" before clashes turns differences into strengths.') + ' ' + (fill.length || give.length ? 'Element-wise, ' + (fill.length ? 'their ' + fill.join(' · ') + ' energy' : '') + (give.length ? (fill.length ? ', and your ' + give.join(' · ') + ' energy' : 'your ' + give.join(' · ') + ' energy') : '') + ' could be exactly what saves the day.' : '') + '</p>' +
      '<p class="ja-note">Note: the compatibility reading is an entertainment guide calculated from birth year, month, and day (and birth time). Your match\'s birth time is not used.</p></div>';

    var text = '【Hongwol Saju DayLuck · Compatibility】\n' + (opt.name || 'You') + ' × ' + (opt.pname || 'Your match') + '\n' +
      'Match score ' + score + ' pts (' + rank[0] + ' · ' + rank[1] + ')\n' +
      'Day Master: ' + STEM_K[A.dayStem] + ' and ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      'Birth-year branches: ' + brYear.labels.join(' · ') + ' / Birth day: ' + brDay.labels.join(' · ') + '\n' +
      advice + '\n👉 https://dayluck.net/en/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Copy result</button></div>' +
      '<p class="ja-note" style="text-align:center">Readings are for entertainment and reference.</p>';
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
