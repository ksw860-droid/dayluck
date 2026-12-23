/*!
 * saju-pro.js — 홍월 사주 DayLuck 정밀 사주 리포트 엔진 (v1.0 · 2026-12-23)
 *  · 절기 보정 만세력(태양황경 계산) → 4주 8자
 *  · 십성 · 지장간 · 12운성 · 신살(도화/역마/화개/천을귀인/문창귀인/홍염/양인/백호/괴강)
 *  · 신강/신약 + 용신·희신·기신 개운 처방
 *  · 2027 정미년(丁未) 12개월 운세 · 10년 대운 · 오늘의 시간대별 운세
 *  · 정밀 궁합(겉궁합·속궁합·4영역 점수)
 *  · 프리미엄 잠금/무료 1건 체험/단건 결제 안내 UI (프론트 localStorage 기반)
 *
 *  ※ 이 파일은 재미·참고용 운세 콘텐츠를 위한 간이 명리 계산기입니다.
 *    실제 결제(PG) 연동 전에는 클라이언트 잠금만으로 완전한 보호가 되지 않습니다.
 */
(function () {
  'use strict';
  var G = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : this);

  /* ════════════════════════════════════════════════════════
     0. 기초 상수 · 유틸
     ════════════════════════════════════════════════════════ */
  var STEM = '갑을병정무기경신임계';
  var BR = '자축인묘진사오미신유술해';
  var STEM_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BR_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ANI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var EL = ['목(木)', '화(火)', '토(土)', '금(金)', '수(水)'];
  var EL_S = ['목', '화', '토', '금', '수'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]; /* 지지 오행: 자수 축토 인목 묘목 진토 사화 오화 미토 신금 유금 술토 해수 */
  var SS = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];
  var HOURS_L = ['자시 (23:30~01:29)', '축시 (01:30~03:29)', '인시 (03:30~05:29)', '묘시 (05:30~07:29)', '진시 (07:30~09:29)', '사시 (09:30~11:29)', '오시 (11:30~13:29)', '미시 (13:30~15:29)', '신시 (15:30~17:29)', '유시 (17:30~19:29)', '술시 (19:30~21:29)', '해시 (21:30~23:29)'];
  var SIGNS = [['염소자리', 119, '흙'], ['물병자리', 218, '공기'], ['물고기자리', 320, '물'], ['양자리', 419, '불'], ['황소자리', 520, '흙'], ['쌍둥이자리', 621, '공기'], ['게자리', 722, '물'], ['사자자리', 822, '불'], ['처녀자리', 922, '흙'], ['천칭자리', 1022, '공기'], ['전갈자리', 1121, '물'], ['사수자리', 1221, '불'], ['염소자리', 1231, '흙']];

  function mod(n, m) { return ((n % m) + m) % m; }
  function pad(n) { return String(n).length < 2 ? '0' + n : String(n); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ════════════════════════════════════════════════════════
     1. 절기(24절기 중 12절) → 정밀 만세력
     ════════════════════════════════════════════════════════ */
  var TERM_NAMES = ['소한', '입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설'];
  var TERM_DEG = [285, 315, 345, 15, 45, 75, 105, 135, 165, 195, 225, 255];
  var TERM_BR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]; /* 소한=축월 … 대설=자월 */
  var TERM_CACHE = {};

  /* 태양의 겉보기 황경(도) — Meeus 저정밀 급수 (오차 약 0.01°) */
  function sunLong(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var Mr = M * Math.PI / 180;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr) + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) + 0.000289 * Math.sin(3 * Mr);
    var om = 125.04 - 1934.136 * T;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(om * Math.PI / 180), 360);
  }
  function termMs(year, deg) {
    var guess = mod(deg - 280, 360) / 0.9856473;
    var jd0 = Date.UTC(year, 0, 1) / 86400000 + 2440587.5 + guess;
    function f(jd) { return mod(sunLong(jd) - deg + 180, 360) - 180; }
    var lo = jd0 - 14, hi = jd0 + 14, i = 0;
    while (f(lo) > 0 && i++ < 30) lo -= 4;
    i = 0;
    while (f(hi) < 0 && i++ < 30) hi += 4;
    for (i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
    return (lo - 2440587.5) * 86400000;
  }
  function termsOfYear(y) {
    if (TERM_CACHE[y]) return TERM_CACHE[y];
    var out = [], i;
    for (i = 0; i < 12; i++) out.push({ name: TERM_NAMES[i], deg: TERM_DEG[i], b: TERM_BR[i], ms: termMs(y, TERM_DEG[i]) });
    out.sort(function (a, b) { return a.ms - b.ms; });
    TERM_CACHE[y] = out;
    return out;
  }
  function termsAround(ms) {
    var ky = new Date(ms + 9 * 3600000).getUTCFullYear();
    var a = [].concat(termsOfYear(ky - 1), termsOfYear(ky), termsOfYear(ky + 1));
    a.sort(function (x, y) { return x.ms - y.ms; });
    return a;
  }
  function dayIdx(o) { return mod(54 + Math.round((Date.UTC(o.y, o.m - 1, o.d) - Date.UTC(2000, 0, 1)) / 864e5), 60); }
  function birthMs(o, h) {
    var hh = 12, mm = 0;
    if (h !== '' && h !== null && h !== undefined) {
      var hi = Number(h), t = hi * 2 + 0.5;
      hh = Math.floor(t); mm = (hi === 0) ? 30 : 30;
    }
    return Date.UTC(o.y, o.m - 1, o.d, hh, mm) - 9 * 3600000;
  }
  /* 기존 홍월 사주 pillars(o,h) 와 같은 형식: [['년주',stem,branch], ...] */
  function pillars(o, h) {
    var ms = birthMs(o, h);
    var arr = termsAround(ms);
    var last = arr[0], next = arr[arr.length - 1], i;
    for (i = 0; i < arr.length; i++) { if (arr[i].ms <= ms) last = arr[i]; else { next = arr[i]; break; } }
    var ky = new Date(ms + 9 * 3600000).getUTCFullYear();
    var ip = null, ty = termsOfYear(ky);
    for (i = 0; i < ty.length; i++) if (ty[i].name === '입춘') ip = ty[i];
    var yy = (ms < ip.ms) ? ky - 1 : ky;
    var ys = mod(yy - 4, 10), yb = mod(yy - 4, 12);
    var mb = last.b;
    var mStem = mod((ys % 5) * 2 + 2 + mod(mb - 2, 12), 10);
    var di = dayIdx(o);
    var P = [['년주', ys, yb], ['월주', mStem, mb], ['일주', di % 10, di % 12]];
    if (h !== '' && h !== null && h !== undefined) P.push(['시주', mod(((di % 10) % 5) * 2 + Number(h), 10), Number(h)]);
    return P;
  }

  /* ════════════════════════════════════════════════════════
     2. 십성 · 지장간 · 12운성 · 신살 기준표
     ════════════════════════════════════════════════════════ */
  /* 지장간: [천간 index, 사령일수, 여기/중기/정기] — 통설(연해자평 계열) 표 */
  var JANG = [
    [[8, 10, '여기'], [9, 20, '정기']],                         /* 자: 임, 계 */
    [[9, 9, '여기'], [7, 3, '중기'], [5, 18, '정기']],           /* 축: 계, 신, 기 */
    [[4, 7, '여기'], [2, 7, '중기'], [0, 16, '정기']],           /* 인: 무, 병, 갑 */
    [[0, 10, '여기'], [1, 20, '정기']],                         /* 묘: 갑, 을 */
    [[1, 9, '여기'], [9, 3, '중기'], [4, 18, '정기']],           /* 진: 을, 계, 무 */
    [[4, 7, '여기'], [6, 7, '중기'], [2, 16, '정기']],           /* 사: 무, 경, 병 */
    [[2, 10, '여기'], [5, 9, '중기'], [3, 11, '정기']],          /* 오: 병, 기, 정 */
    [[3, 9, '여기'], [1, 3, '중기'], [5, 18, '정기']],           /* 미: 정, 을, 기 */
    [[4, 7, '여기'], [8, 7, '중기'], [6, 16, '정기']],           /* 신: 무, 임, 경 */
    [[6, 10, '여기'], [7, 20, '정기']],                         /* 유: 경, 신 */
    [[7, 9, '여기'], [3, 3, '중기'], [4, 18, '정기']],           /* 술: 신, 정, 무 */
    [[4, 7, '여기'], [0, 7, '중기'], [8, 16, '정기']]            /* 해: 무, 갑, 임 */
  ];
  var TIER_W = { '여기': 0.3, '중기': 0.5, '정기': 1.0 };
  function jangMain(b) { var j = JANG[b]; return j[j.length - 1][0]; }
  function mainEl(b) { return Math.floor(jangMain(b) / 2); }

  /* 십성: relation 0=비겁 1=식상 2=재성 3=관성 4=인성, 같은 음양=편(0)·다른 음양=정(1) */
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    return SS[rel][same ? 0 : 1];
  }
  /* 12운성: 양간 순행·음간 역행 (화토동법) */
  var UNSEONG = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]; /* 갑해 을오 병인 정유 무인 기유 경사 신자 임신 계묘 */
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }

  /* 삼합국: 화=인오술, 수=신자진, 금=사유축, 목=해묘미 */
  var SAM_GROUP = { 2: '화', 6: '화', 10: '화', 8: '수', 0: '수', 4: '수', 5: '금', 9: '금', 1: '금', 11: '목', 3: '목', 7: '목' };
  var DOHWA = { '화': 3, '수': 9, '금': 6, '목': 0 };   /* 도화: 인오술→묘, 신자진→유, 사유축→오, 해묘미→자 */
  var YEOKMA = { '화': 8, '수': 2, '금': 11, '목': 5 };  /* 역마: 인오술→신, 신자진→인, 사유축→해, 해묘미→사 */
  var HWAGAE = { '화': 10, '수': 4, '금': 1, '목': 7 };  /* 화개: 인오술→술, 신자진→진, 사유축→축, 해묘미→미 */
  var CHEONEUL = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]]; /* 천을귀인(일간 기준) */
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3]; /* 문창귀인(일간 기준) */
  var HONGYEOM = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8]; /* 홍염살 통설: 갑오 을오 병인 정미 무진 기진 경술 신유 임자 계신 */
  var YANGIN = [3, -1, 6, -1, 6, -1, 9, -1, 0, -1]; /* 양인살(양간): 갑묘 병오 무오 경유 임자 */
  var BAEKHO = { '0,4': 1, '1,7': 1, '2,10': 1, '3,1': 1, '4,4': 1, '8,10': 1, '9,1': 1 }; /* 갑진 을미 병술 정축 무진 임술 계축 */
  var GWEGWANG = { '6,4': 1, '6,10': 1, '8,4': 1, '8,10': 1, '4,10': 1 }; /* 경진 경술 임진 임술 무술 */

  var SINSAL_DESC = {
    '도화살': '사람을 끄는 매력과 표현력. 무대·콘텐츠·영업처럼 시선을 받는 자리에서 힘이 됩니다.',
    '역마살': '이동과 변화의 기운. 여행·무역·유통·출장처럼 발로 뛰는 일과 잘 맞습니다.',
    '화개살': '학문·예술·성찰의 기운. 혼자 깊이 파고드는 분야에서 두각을 보입니다.',
    '천을귀인': '어려울 때 손을 건네는 귀인의 기운. 위기에서 길을 열어 주는 복성(福星)입니다.',
    '문창귀인': '문서·시험·표현·기획의 재능. 글과 말로 성과를 내기 좋습니다.',
    '홍염살': '화사한 매력과 감성. 연기·음악·디자인·서비스처럼 감각이 중요한 자리에서 강점이 됩니다.',
    '양인살': '칼처럼 날카로운 추진력과 자존심. 법무·의료·제조·스포츠처럼 전문성으로 다스리면 큰 힘이 됩니다.',
    '백호대살': '밀어붙이는 폭발력과 승부 기질. 압박이 큰 현장에서 힘이 드러나니, 안전·건강 관리와 말의 세기 조절이 열쇠입니다.',
    '괴강살': '카리스마와 결단력. 큰일을 혼자 결정하는 자리의 기운입니다. 타협이 늦어 차갑게 보이지 않게 하세요.'
  };
  var SINSAL_HAN = { '도화살': '桃花煞', '역마살': '驛馬煞', '화개살': '華蓋煞', '천을귀인': '天乙貴人', '문창귀인': '文昌貴人', '홍염살': '紅艶煞', '양인살': '羊刃煞', '백호대살': '白虎大殺', '괴강살': '魁罡煞' };

  function sinsal(ch) {
    var out = [], P = ch.P, i, hits = {};
    var posName = P.map(function (r) { return r[0].replace('주', '지'); });
    function add(name, pos) {
      if (!hits[name]) hits[name] = {};
      hits[name][pos] = 1;
    }
    var brs = P.map(function (r) { return r[2]; });
    /* 삼합 기반: 년지·일지 기준 */
    [brs[0], brs[2]].forEach(function (ref) {
      var g = SAM_GROUP[ref];
      brs.forEach(function (b, i2) { if (b === DOHWA[g]) add('도화살', posName[i2]); });
      brs.forEach(function (b, i2) { if (b === YEOKMA[g]) add('역마살', posName[i2]); });
      brs.forEach(function (b, i2) { if (b === HWAGAE[g]) add('화개살', posName[i2]); });
    });
    /* 일간 기준 */
    var ds = ch.dayStem;
    brs.forEach(function (b, i2) { if (CHEONEUL[ds].indexOf(b) >= 0) add('천을귀인', posName[i2]); });
    brs.forEach(function (b, i2) { if (b === MUNCHANG[ds]) add('문창귀인', posName[i2]); });
    brs.forEach(function (b, i2) { if (b === HONGYEOM[ds]) add('홍염살', posName[i2]); });
    if (YANGIN[ds] >= 0) brs.forEach(function (b, i2) { if (b === YANGIN[ds]) add('양인살', posName[i2]); });
    /* 기둥 간지 조합 */
    P.forEach(function (r, i2) {
      var k = r[1] + ',' + r[2];
      if (BAEKHO[k]) add('백호대살', r[0]);
      if (GWEGWANG[k]) add('괴강살', r[0]);
    });
    ['도화살', '역마살', '화개살', '천을귀인', '문창귀인', '홍염살', '양인살', '백호대살', '괴강살'].forEach(function (n) {
      if (hits[n]) out.push({ name: n, han: SINSAL_HAN[n], pos: Object.keys(hits[n]), desc: SINSAL_DESC[n] });
    });
    return out;
  }

  /* 관성·재성 등 상수 텍스트 */
  var SS_TEXT = {
    '비견': '자립심과 주관이 강합니다. 혼자서도 해내는 힘, 동료와의 선의의 경쟁심이 무기입니다. 고집과 재물 분산은 주의하세요.',
    '겁재': '승부욕과 추진력이 넘칩니다. 함께 나누는 힘이 크지만 과한 경쟁과 지출은 발목을 잡습니다.',
    '식신': '표현력·창의력·연구심, 편안한 식복이 따릅니다. 꾸준히 만들어 내는 재능이 가장 큰 자산입니다.',
    '상관': '재치와 말재주, 기발한 아이디어로 판을 바꿉니다. 말이 앞서지 않게 한 박자만 늦추면 완벽합니다.',
    '편재': '사업 감각과 활동 반경이 넓고 기회를 잡는 눈이 있습니다. 과소비와 분산만 막으면 큰 그릇입니다.',
    '정재': '현실 감각과 성실한 축적. 관리와 저축의 달인입니다. 지나친 안정 지향만 내려놓으세요.',
    '편관': '결단력·책임감·위기 돌파력. 압박 속에서 강해집니다. 과로와 스트레스 관리는 필수입니다.',
    '정관': '규율·성실·신뢰로 사회적 역할과 명예를 얻습니다. 융통성을 조금 더하면 더 넓어집니다.',
    '편인': '직관과 독창성, 남다른 시각의 전문가 기운입니다. 생각이 많아지는 만큼 실행을 늘리세요.',
    '정인': '학구적이고 포용력이 깊습니다. 안정적인 배움과 자격, 보호의 기운이 따릅니다. 미루는 습관만 조심하세요.'
  };

  function chartOf(aStr, h) {
    var p = String(aStr).split('-').map(Number);
    var o = { y: p[0], m: p[1], d: p[2] };
    var P = pillars(o, h || '');
    return { o: o, h: (h || ''), P: P, dayStem: P[2][1], dayBranch: P[2][2], di: dayIdx(o) };
  }

  /* ════════════════════════════════════════════════════════
     3. 오행 가중치 · 신강/신약 · 용신
     ════════════════════════════════════════════════════════ */
  function presence(ch) {
    var p = [0, 0, 0, 0, 0], self = 0, total = 0, otherSelf = 0, otherTotal = 0;
    var dE = Math.floor(ch.dayStem / 2);
    function isSelf(el) { return el === dE || el === (dE + 4) % 5; }
    ch.P.forEach(function (r, i) {
      var se = Math.floor(r[1] / 2);
      p[se] += 1; total += 1;
      if (i !== 1 && i !== 2) { otherTotal += 1; if (isSelf(se)) otherSelf += 1; }
      var mult = (i === 1) ? 1.5 : (i === 2) ? 1.15 : 1.0;
      JANG[r[2]].forEach(function (jg) {
        var w = TIER_W[jg[2]] * mult, e = Math.floor(jg[0] / 2);
        p[e] += w; total += w;
        if (i !== 1 && i !== 2) { otherTotal += w; if (isSelf(e)) otherSelf += w; }
      });
    });
    return { p: p, total: total, self: p[dE] + p[(dE + 4) % 5], other: total - (p[dE] + p[(dE + 4) % 5]), otherSelf: otherSelf, otherTotal: otherTotal };
  }
  function strength(ch) {
    var pr = presence(ch), dE = Math.floor(ch.dayStem / 2);
    var ratio = Math.round(pr.self / pr.total * 100);
    var type = ratio >= 62 ? '신강' : ratio >= 53 ? '중화신강' : ratio >= 45 ? '중화' : ratio >= 38 ? '중화신약' : '신약';
    var helpEls = [dE, (dE + 4) % 5];
    var deukL = helpEls.indexOf(mainEl(ch.P[1][2])) >= 0;
    var deukJ = helpEls.indexOf(mainEl(ch.dayBranch)) >= 0;
    var deukS = pr.otherTotal > 0 && (pr.otherSelf / pr.otherTotal) >= 0.5;
    return { p: pr.p, total: pr.total, self: pr.self, ratio: ratio, type: type, dE: dE, deukL: deukL, deukJ: deukJ, deukS: deukS };
  }
  var STRENGTH_TEXT = {
    '신강': '타고난 기운이 단단한 신강 사주입니다. 스스로 판을 짜고 밀어붙이는 힘이 좋아, 기운을 밖으로 쓰는 일(표현·사업·재물)에서 성과가 큽니다. 다만 힘을 과신해 독주하면 주변과 부딪치고 몸을 혹사하기 쉽습니다.',
    '중화신강': '기운이 넉넉하면서 균형에 가까운 사주입니다. 밀어붙일 때와 물러설 때를 스스로 고를 수 있어 큰 승부처에서 안정적입니다.',
    '중화': '오행이 고르게 잡힌 중화 사주입니다. 한쪽으로 치우치지 않아 환경 적응력이 좋고, 어떤 흐름이 와도 무난하게 소화합니다.',
    '중화신약': '기운이 조금 여린 편이나 균형은 지킨 사주입니다. 무리한 확장보다 준비와 협력으로 쌓을 때 큰 결실이 옵니다.',
    '신약': '기운이 부드럽고 섬세한 신약 사주입니다. 주변의 도움과 배움이 큰 힘이 되며, 무리한 확장보다 내실을 다질 때 빛이 납니다.'
  };
  function yongshen(ch, st) {
    var dE = st.dE, p = st.p, idx = { self: dE, output: (dE + 1) % 5, wealth: (dE + 2) % 5, officer: (dE + 3) % 5, resource: (dE + 4) % 5 };
    var strong = st.ratio >= 50, yong, hui, gi;
    if (strong) {
      var c = [idx.officer, idx.output, idx.wealth].sort(function (a, b) { return p[a] - p[b]; });
      yong = c[0]; hui = (yong + 4) % 5;
      gi = (p[idx.self] >= p[idx.resource]) ? idx.self : idx.resource;
    } else {
      var c2 = [idx.resource, idx.self].sort(function (a, b) { return p[a] - p[b]; });
      yong = c2[0]; hui = c2[1];
      gi = (p[idx.officer] >= p[idx.wealth]) ? idx.officer : idx.wealth;
    }
    return { yong: yong, hui: hui, gi: gi, strong: strong, idx: idx };
  }
  var ELEM_GUIDE = [
    { color: '청록·초록 (#3fbf7f)', dir: '동쪽', time: '아침 05~09시', job: '교육·출판·기획·섬유·농림·약국', habit: '아침 산책, 스트레칭, 화분 돌보기, 새 일 시작', food: '푸른 잎채소, 신맛 나는 음식, 녹차, 견과', people: '선배·스승·동료 네트워크, 함께 배우는 모임' },
    { color: '빨강·주홍·자주 (#ff4d5e)', dir: '남쪽', time: '한낮 11~13시', job: '방송·홍보·마케팅·조명·요식·패션·예술', habit: '햇볕 쬐기, 생각을 말과 글로 표현, 사람 만나기', food: '구운 음식, 매콤한 양념, 향신료, 붉은 채소', people: '표현을 나눌 사람, 활기찬 모임' },
    { color: '노랑·황토·베이지 (#d9a441)', dir: '가운데(집·직장의 중심)', time: '오후 13~15시', job: '부동산·건설·농업·중개·유통·공급·행정', habit: '규칙적인 식사, 정리정돈, 중간에서 조율하기', food: '곡식(쌀·보리), 뿌리채소, 단호박, 대추', people: '가족·오래된 친구·안정된 공동체' },
    { color: '흰색·은색·회색 (#d8d8e0)', dir: '서쪽', time: '저녁 17~19시', job: '금융·기계·법무·정밀·스포츠·무기·커피', habit: '할 일 끝맺기, 물건 비우기, 명확하게 말하기', food: '흰 채소(무·배·양파), 매운맛, 시원한 물', people: '규율 있는 협업·단호한 조언자' },
    { color: '검정·남색·파랑 (#4a9bff)', dir: '북쪽', time: '밤 21~01시', job: '유통·무역·운송·수산·상담·지식·AI', habit: '충분한 잠, 독서·명상, 흐름 따라 유연하게', food: '해조류, 검은콩, 생선, 짠맛(적당히)', people: '깊은 대화를 나눌 사람, 조용한 휴식' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];

  /* ════════════════════════════════════════════════════════
     4. 2027 정미년 월별 · 대운 · 오늘 시간대
     ════════════════════════════════════════════════════════ */
  var SS_BASE = { '비견': 60, '겁재': 55, '식신': 74, '상관': 67, '편재': 72, '정재': 70, '편관': 57, '정관': 75, '편인': 59, '정인': 72 };
  var SS_CATS = { /* [재물, 연애, 건강, 사업] */
    '비견': [55, 55, 70, 62], '겁재': [45, 50, 62, 55], '식신': [66, 72, 75, 70], '상관': [60, 68, 62, 66], '편재': [78, 68, 62, 64],
    '정재': [76, 62, 68, 68], '편관': [52, 55, 58, 64], '정관': [62, 66, 70, 78], '편인': [52, 50, 62, 60], '정인': [60, 62, 74, 70]
  };
  var M_TEXT = {
    '비견': { money: '내 몫을 챙기는 달. 동업·공동 지출의 비율을 미리 정해 두세요.', love: '서로 고집이 맞설 수 있어요. 한 번 더 듣는 여유가 관계를 지켜 줍니다.', health: '기운은 좋지만 무리하면 탈이 납니다. 수면과 스트레칭을 챙기세요.', work: '혼자 해낼 일에 집중하기 좋은 달. 경쟁자보다 내 속도를 보세요.', tip: '큰 지출은 하루 미루고, 내 이름으로 남는 일에 시간을 쓰세요.' },
    '겁재': { money: '예상 밖의 지출이 생기기 쉬워요. 고정비부터 점검하는 달.', love: '질투나 비교가 올라올 수 있어요. 확인하지 않은 추측은 힘을 빼세요.', health: '과로와 과음 주의. 휴식 시간을 캘린더에 먼저 적어 두세요.', work: '경쟁이 붙는 달, 계약과 조건은 글로 남기면 안전합니다.', tip: '빌려주기·보증·충동 구매는 멈추고 숫자를 다시 보세요.' },
    '식신': { money: '재능이 소득으로 이어지는 달. 만든 것을 세상에 보여 주세요.', love: '편안한 표현이 통하는 달. 함께 먹고 웃는 시간이 관계를 키웁니다.', health: '식복과 컨디션이 함께 오릅니다. 다만 과식은 조절하세요.', work: '꾸준히 만들어 온 결과가 드러나는 달. 시작한 것을 이어 가세요.', tip: '하나를 끝내고 공유하면 예상치 못한 기회가 붙습니다.' },
    '상관': { money: '아이디어가 돈이 되는 달. 다만 말보다 계약서가 안전합니다.', love: '재치가 매력이 되지만 말이 앞서면 다툼이 됩니다. 한 박자 쉬어 말하세요.', health: '에너지는 넘치나 잠이 부족해지기 쉬워요. 늦은 밤 카페인은 줄이세요.', work: '틀을 바꾸는 제안이 먹히는 달. 말투만 다듬으면 평가가 달라집니다.', tip: '문제를 발견하면 해결책과 함께 말하세요. 그 한 줄이 평가를 바꿉니다.' },
    '편재': { money: '큰 재물이 움직이는 달. 기회가 많지만 분산과 과욕에 주의.', love: '인기가 따르는 달. 진심인 사람에게 시간을 주는 것이 관계를 지킵니다.', health: '활동량이 늘며 지치기 쉬워요. 수분과 휴식을 미리 챙기세요.', work: '새 거래·새 시장의 문이 열리는 달. 작게 시험하고 키우세요.', tip: '벌기 전에 잃어도 되는 금액을 먼저 정해 두세요.' },
    '정재': { money: '꾸준한 수입과 저축이 쌓이는 달. 고정 지출 정리로 결실을 굳히세요.', love: '현실적인 약속이 관계를 안정시킵니다. 작은 약속을 지키는 게 최고.', health: '규칙적인 생활이 약이 되는 달. 식사·수면 시간을 고정하세요.', work: '맡은 일을 정확히 해내는 달. 서류와 마감을 꼼꼼히 챙기세요.', tip: '수입의 10%를 자동이체로 먼저 떼어 두면 운이 길게 갑니다.' },
    '편관': { money: '지출이 늘기 쉬워요. 지키는 것이 곧 버는 달.', love: '긴장감이 감정으로 번지기 쉬워요. 짧게라도 솔직히 말해 주세요.', health: '과로·수면 부족·스트레스 주의. 운동은 가볍게, 잠은 넉넉히.', work: '압박이 크지만 성과도 큰 달. 우선순위 하나만 잡고 밀고 가세요.', tip: '결정 전에 한 사람의 의견을 더 들어 보세요.' },
    '정관': { money: '안정적 흐름. 급한 투자보다 정리와 계획이 복을 부릅니다.', love: '신뢰와 예의가 빛나는 달. 진지한 만남·약속에 좋습니다.', health: '생활 리듬을 지키면 컨디션 좋은 달. 정기 검진에 좋은 시기.', work: '승진·인정·합격의 기운. 공식적인 자리에서 정면승부하세요.', tip: '규칙을 지키는 쪽이 이깁니다. 서류·자격·계약 확인을 빠뜨리지 마세요.' },
    '편인': { money: '생각만 많아지기 좋은 달. 작은 실험을 현금으로 확인하세요.', love: '마음이 예민해지기 쉬워요. 혼자 결론 내지 말고 물어보세요.', health: '수면이 얕아지거나 머리가 무거울 수 있어요. 햇볕과 산책이 약입니다.', work: '배움·자격·연구에 좋은 달. 새 도구를 하나 익히기 좋습니다.', tip: '아이디어는 노트에 적고, 하루 한 개만 실행으로 옮기세요.' },
    '정인': { money: '도움·후원·문서 덕이 있는 달. 좋은 정보를 꼼꼼히 챙기세요.', love: '배려와 안정감이 매력이 됩니다. 고마움을 말로 표현해 보세요.', health: '회복과 보양에 좋은 달. 잘 먹고 잘 쉬는 게 최고의 개운입니다.', work: '자격·학습·문서운이 좋습니다. 시험·면접·발표에 좋은 시기.', tip: '도와주는 사람에게 반드시 감사를 전하세요. 인연이 다음 기회를 부릅니다.' }
  };
  var DW_TEXT = {
    '비견': '내 주관이 서는 10년. 독립·자기 사업에 도전하기 좋습니다.', '겁재': '경쟁과 변화의 10년. 함께할 동료를 가려야 재물이 지켜집니다.',
    '식신': '재능과 표현이 꽃피는 10년. 꾸준히 만들어 낸 것이 자산이 됩니다.', '상관': '틀을 깨는 10년. 말과 창의력으로 이름을 얻되 관계의 마찰을 조심하세요.',
    '편재': '기회와 활동 반경이 넓어지는 10년. 큰 수익과 큰 지출이 함께 옵니다.', '정재': '안정적으로 쌓아 가는 10년. 가정·재산·저축이 단단해집니다.',
    '편관': '압박과 승부의 10년. 책임이 커지는 대신 실력이 남습니다.', '정관': '명예와 자리가 오르는 10년. 규율과 신뢰가 가장 큰 무기입니다.',
    '편인': '직관과 전문성이 깊어지는 10년. 변화를 읽고 미리 준비하기 좋습니다.', '정인': '배움과 보살핌의 10년. 공부·자격·안정적 성장에 유리합니다.'
  };
  var PERIOD_BASE = [60, 72, 70, 62, 72];
  var PERIOD_TEXT = [
    '내 힘이 돌아오는 시간 — 혼자 집중하는 일이 잘 풀립니다.',
    '표현과 소통이 잘 되는 시간 — 연락·발표·영업에 좋습니다.',
    '돈과 실무가 움직이는 시간 — 결제·정산·계약 확인에 좋습니다.',
    '규율과 책임이 따르는 시간 — 보고·마감·공식 일정에 좋습니다.',
    '배움과 휴식의 시간 — 공부·독서·회복에 좋습니다.'
  ];
  var TODAY_KEY = [['주관', '집중', '독립'], ['표현', '영감', '소통'], ['실속', '결실', '관리'], ['책임', '질서', '승진'], ['배움', '회복', '직관']];

  function ganjiIndex(s, b) { for (var i = s; i < 60; i += 10) if (i % 12 === b) return i; return 0; }

  function months2027(ch, yong) {
    var out = [], T27 = termsOfYear(2027), i;
    for (i = 0; i < 12; i++) {
      var m = i + 1, b = TERM_BR[i], yy = (m === 1) ? 2026 : 2027, ys = mod(yy - 4, 10);
      var s = mod((ys % 5) * 2 + 2 + mod(b - 2, 12), 10);
      var ss = sipsung(ch.dayStem, s);
      var eS = Math.floor(s / 2), eB = BEL[b], adj = 0;
      if (yong.yong === eS) adj += 6; else if (yong.hui === eS) adj += 3; else if (yong.gi === eS) adj -= 6;
      if (yong.yong === eB) adj += 8; else if (yong.hui === eB) adj += 4; else if (yong.gi === eB) adj -= 8;
      var v = hash(ch.o.y + '-' + ch.o.m + '-' + ch.o.d + '|' + ch.dayStem + '|2027|' + m) % 9 - 4;
      var score = clamp(Math.round(SS_BASE[ss] + adj + v), 30, 96);
      var cats = SS_CATS[ss];
      var cAt = function (x, k) { return clamp(Math.round(x + adj * 0.5 + (hash(ch.dayStem + 'c' + m + '-' + k) % 7 - 3)), 20, 99); };
      var td = new Date(T27[i].ms + 9 * 3600000);
      out.push({ m: m, s: s, b: b, ss: ss, score: score, cats: [cAt(cats[0], 0), cAt(cats[1], 1), cAt(cats[2], 2), cAt(cats[3], 3)], term: TERM_NAMES[i] + ' ' + (td.getUTCMonth() + 1) + '.' + td.getUTCDate() });
    }
    return out;
  }
  function bandOf(score) { return score >= 80 ? '기회의 달' : score >= 70 ? '순조로운 달' : score >= 60 ? '무난한 달' : score >= 50 ? '균형의 달' : '신중한 달'; }
  function gradeOf(score) { return score >= 78 ? ['황금기', 'g-old'] : score >= 68 ? ['도약기', 'g-up'] : score >= 58 ? ['안정기', 'g-ok'] : ['조심기', 'g-care']; }

  function daewoon(ch, h, gender, yong) {
    var ms = birthMs(ch.o, (h == null) ? '' : String(h));
    var arr = termsAround(ms), prev = arr[0], next = arr[arr.length - 1], i;
    for (i = 0; i < arr.length; i++) { if (arr[i].ms <= ms) prev = arr[i]; else { next = arr[i]; break; } }
    var yStem = ch.P[0][1];
    var g = gender, assumed = false;
    if (g !== 'M' && g !== 'F') { g = 'M'; assumed = true; }
    var yangYear = (yStem % 2 === 0);
    var fwd = yangYear ? (g === 'M') : (g === 'F');
    var days = fwd ? (next.ms - ms) / 86400000 : (ms - prev.ms) / 86400000;
    var startAge = Math.round(days / 3 * 10) / 10;
    var baseIdx = ganjiIndex(ch.P[1][1], ch.P[1][2]);
    var list = [], k;
    for (k = 1; k <= 8; k++) {
      var idx = mod(baseIdx + (fwd ? k : -k), 60), s = idx % 10, b = idx % 12;
      var ss = sipsung(ch.dayStem, s), eS = Math.floor(s / 2), eB = BEL[b], adj = 0;
      if (yong.yong === eS) adj += 8; else if (yong.hui === eS) adj += 4; else if (yong.gi === eS) adj -= 8;
      if (yong.yong === eB) adj += 8; else if (yong.hui === eB) adj += 4; else if (yong.gi === eB) adj -= 8;
      var v = hash(ch.dayStem + 'dw' + idx) % 9 - 4;
      var score = clamp(Math.round(SS_BASE[ss] + adj + v), 25, 96);
      var age0 = Math.floor(startAge) + (k - 1) * 10;
      list.push({ k: k, s: s, b: b, ss: ss, score: score, age0: age0, age1: age0 + 9 });
    }
    var sorted = list.slice().sort(function (a, b) { return b.score - a.score; });
    return { fwd: fwd, assumed: assumed, gender: g, days: Math.round(days * 10) / 10, startAge: startAge, list: list, best: sorted[0], worst: sorted[sorted.length - 1], term: fwd ? next : prev };
  }

  function todayObj() { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), hh: d.getHours(), mm: d.getMinutes() }; }
  function timeBlocks(ch, yong) {
    var t = todayObj(), td = dayIdx(t), tStem = td % 10;
    var defs = [['오전', '05:00~12:00', 2, 5, 12], ['오후', '12:00~18:00', 6, 12, 18], ['저녁', '18:00~22:00', 9, 18, 22], ['밤', '22:00~06:00', 0, 22, 29]];
    var cur = 3, i;
    for (i = 0; i < 4; i++) { var hh = t.hh; if (i < 3) { if (hh >= defs[i][3] && hh < defs[i][4]) cur = i; } else { if (hh >= 22 || hh < 5) cur = 3; } }
    var list = [];
    for (i = 0; i < 4; i++) {
      var d = defs[i], hStem = mod((tStem % 5) * 2 + d[2], 10);
      var rel = mod(Math.floor(hStem / 2) - Math.floor(ch.dayStem / 2), 5);
      var eS = Math.floor(hStem / 2), eB = BEL[d[2]], adj = 0;
      if (yong.yong === eS) adj += 6; else if (yong.hui === eS) adj += 3; else if (yong.gi === eS) adj -= 6;
      if (yong.yong === eB) adj += 6; else if (yong.hui === eB) adj += 3; else if (yong.gi === eB) adj -= 6;
      var v = hash('tb' + ch.dayStem + t.y + t.m + t.d + i) % 9 - 4;
      list.push({ name: d[0], range: d[1], score: clamp(Math.round(PERIOD_BASE[rel] + adj + v), 30, 96), rel: rel, ss: sipsung(ch.dayStem, hStem), text: PERIOD_TEXT[rel], cur: i === cur });
    }
    var g = ELEM_GUIDE[yong.gi], y = ELEM_GUIDE[yong.yong];
    return {
      dateKey: t.y + '-' + pad(t.m) + '-' + pad(t.d), list: list, cur: cur,
      luck: {
        num: LUCKY_NUM[yong.yong][0] + ' · ' + LUCKY_NUM[yong.hui][1],
        color: y.color, dir: y.dir, time: y.time,
        avoid: EL_S[yong.gi] + ' 기운 — ' + g.color.split(' ')[0] + ' 과다, ' + g.dir + ' 쪽 장시간 체류, ' + g.food + ' 과다, 충동 결제·늦은 밤 카페인'
      }
    };
  }
  function todayRel(ch) { var t = todayObj(); var ti = dayIdx(t); return mod(Math.floor((ti % 10) / 2) - Math.floor(ch.dayStem / 2), 5); }

  /* ════════════════════════════════════════════════════════
     5. 궁합 분석 도우미
     ════════════════════════════════════════════════════════ */
  function zodiac(o) { var md = o.m * 100 + o.d; for (var i = 0; i < SIGNS.length; i++) if (md <= SIGNS[i][1]) return SIGNS[i]; return SIGNS[SIGNS.length - 1]; }
  function animalOf(o) { return mod((o.m < 2 || (o.m === 2 && o.d < 4) ? o.y - 1 : o.y) - 4, 12); }
  function isYukhap(a, b) { var p = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]; return a !== b && p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isSamhap(a, b) { var g = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]]; return a !== b && g.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isHyeong(a, b) {
    var tri = [[2, 5, 8], [1, 10, 7]];
    for (var i = 0; i < tri.length; i++) if (tri[i].indexOf(a) >= 0 && tri[i].indexOf(b) >= 0 && a !== b) return true;
    if ((a === 0 && b === 3) || (a === 3 && b === 0)) return true;
    if (a === b && [4, 6, 9, 11].indexOf(a) >= 0) return true;
    return false;
  }
  function isPa(a, b) { var p = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]]; return p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function isHae(a, b) { var p = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]; return p.some(function (x) { return x.indexOf(a) >= 0 && x.indexOf(b) >= 0; }); }
  function branchRel(a, b) {
    var L = [], off = 0, hap = false, chung = false;
    if (a === b) { L.push('같은 지지'); off += 4; }
    if (isYukhap(a, b)) { L.push('육합'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('삼합'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('충(沖)'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('형(刑)'); off -= 8; }
    if (isPa(a, b)) { L.push('파(破)'); off -= 6; }
    if (isHae(a, b)) { L.push('해(害)'); off -= 4; }
    if (!L.length) L.push('특별한 합충 없음');
    return { labels: L, offset: off, hasHap: hap, hasChung: chung };
  }
  var PAIR_TEXT = [
    '서로 비슷한 기질이라 친구처럼 편합니다. 말하지 않아도 통하는 대신, 다툴 때는 양보가 늦어질 수 있어요. 역할을 나누면 최고의 팀이 됩니다.',
    '한쪽이 다른 쪽을 살피고 이끌며 에너지를 주는 사이입니다. 베푸는 쪽이 지치지 않게 고마움을 말로 자주 표현하세요.',
    '현실을 챙기는 쪽과 그 결과를 누리는 쪽이 만나 생활력이 좋습니다. 통제처럼 느껴지지 않게 결정은 함께 하세요.',
    '서로 다른 기준이 긴장을 만들지만, 그 긴장이 성장의 연료가 됩니다. 규칙과 약속을 글로 정해 두면 오래갑니다.',
    '한쪽이 다른 쪽에게 든든한 버팀목이 됩니다. 받는 쪽은 고마움을 표현하고, 주는 쪽은 과한 희생을 조심하세요.'
  ];
  var COMP_REL_NAME = ['비견(같은 결)', '식상(내가 살리는 관계)', '재성(내가 다루는 관계)', '관성(나를 다스리는 관계)', '인성(나를 살리는 관계)'];

  /* ════════════════════════════════════════════════════════
     6. HTML 조립 — 정밀 리포트
     ════════════════════════════════════════════════════════ */
  var ITEM_META = {
    'total': ['월령 · 오늘의 기운', '오늘의 기운 정밀 사주 리포트'],
    'match': ['연리 · 두 사람의 운명', '두 사람의 정밀 궁합 리포트'],
    'love': ['홍연 · 붉은 실의 사랑', '사랑 정밀 사주 리포트'],
    'money': ['금맥 · 재물의 길', '재물 정밀 사주 리포트'],
    'health': ['청명 · 몸과 마음', '건강 정밀 사주 리포트'],
    'work': ['등룡 · 사업의 기세', '사업 정밀 사주 리포트']
  };
  var DAY_BRIEF = ['곧게 뻗는 큰 나무 — 시작과 책임의 기운', '바람에 눕되 꺾이지 않는 화초 — 적응과 섬세함', '하늘의 해 — 밝음과 솔직함', '어둠을 밝히는 촛불 — 다정함과 집중력', '넓은 산 — 듬직함과 신뢰', '곡식을 기르는 밭 — 현실과 포용', '단단한 쇠 — 결단과 의리', '다듬은 보석 — 감각과 완성도', '큰 강과 바다 — 지혜와 포용', '봄비와 이슬 — 직관과 공감'];

  function elCls(stem) { return 'el' + Math.floor(stem / 2); }
  function stName(s) { return STEM[s] + STEM_H[s]; }
  function brName(b) { return BR[b] + BR_H[b]; }

  function heroHTML(title, meta) {
    return '<div class="pr-hero"><div class="pr-kicker">PREMIUM REPORT · 정밀 사주 리포트</div><h2 class="pr-title">' + esc(title) + '</h2><p class="pr-meta">' + esc(meta) + '</p></div>';
  }

  function pillarPreview(ch) {
    var h = '';
    h += '<div class="pr-tablewrap"><table class="pr-table"><tr><th></th>';
    ch.P.forEach(function (r) { h += '<th>' + r[0] + '</th>'; });
    h += '</tr><tr><td class="rowh">천간</td>';
    ch.P.forEach(function (r, i) {
      h += '<td><b class="big ' + elCls(r[1]) + '">' + STEM[r[1]] + '</b><span class="pr-ss">' + (i === 2 ? '일간(나)' : sipsung(ch.dayStem, r[1])) + '</span></td>';
    });
    h += '</tr><tr><td class="rowh">지지</td>';
    ch.P.forEach(function (r) {
      h += '<td><b class="big ' + elCls(jangMain(r[2])) + '">' + BR[r[2]] + '</b><span class="pr-ss">' + sipsung(ch.dayStem, jangMain(r[2])) + '</span></td>';
    });
    h += '</tr><tr><td class="rowh">12운성</td>';
    ch.P.forEach(function (r) { h += '<td><span style="font-size:12px">' + unseong(ch.dayStem, r[2]) + '</span></td>'; });
    h += '</tr></table></div>';
    return h;
  }

  function ssDist(ch) {
    var c = {}, P = ch.P;
    function add(n) { c[n] = (c[n] || 0) + 1; }
    P.forEach(function (r, i) { if (i !== 2) add(sipsung(ch.dayStem, r[1])); add(sipsung(ch.dayStem, jangMain(r[2]))); });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).map(function (k) { return { n: k, c: c[k] }; });
  }

  function freePreviewSingle(ch, yong, st) {
    var dist = ssDist(ch), tr = todayRel(ch), keys = TODAY_KEY[tr];
    var h = '';
    h += '<div class="pr-sec"><h3>① 사주 한눈에 <span class="pr-tag">무료 공개</span></h3>';
    h += pillarPreview(ch);
    h += '<p class="pr-note">일간 <b>' + stName(ch.dayStem) + '</b> — ' + DAY_BRIEF[ch.dayStem] + '. 사주 안에서 두드러진 십성은 <b>' + dist.slice(0, 2).map(function (x) { return x.n; }).join('·') + '</b>입니다.</p>';
    h += '<div class="pr-chips"><span class="pr-chip on">오늘의 기운 · ' + ['비겁', '식상', '재성', '관성', '인성'][tr] + ' 계열</span><span class="pr-chip">행운 키워드</span>' + keys.map(function (k) { return '<span class="pr-chip on">' + k + '</span>'; }).join('') + '</div>';
    h += '<p class="pr-note">아래 정밀 리포트는 <b>십성·지장간·12운성·신살 · 신강/신약과 용신 처방 · 2027년 12개월 월별 운세 · 10년 대운 · 오늘의 시간대별 운세</b>를 담고 있습니다.</p></div>';
    return h;
  }

  /* ② 십성·지장간·12운성·신살 */
  function secSipsung(ch) {
    var h = '<div class="pr-sec"><h3>② 십성 · 지장간 · 12운성 · 신살 상세 <span class="pr-tag gold">정밀</span></h3>';
    h += '<div class="pr-tablewrap"><table class="pr-table"><tr><th></th>';
    ch.P.forEach(function (r) { h += '<th>' + r[0] + '</th>'; });
    h += '</tr><tr><td class="rowh">천간 십성</td>';
    ch.P.forEach(function (r, i) { h += '<td>' + (i === 2 ? '나(일간)' : (STEM[r[1]] + ' · ' + sipsung(ch.dayStem, r[1]))) + '</td>'; });
    h += '</tr><tr><td class="rowh">지지 십성</td>';
    ch.P.forEach(function (r) { h += '<td>' + BR[r[2]] + ' · ' + sipsung(ch.dayStem, jangMain(r[2])) + '</td>'; });
    h += '</tr><tr><td class="rowh">지장간<br>(여기·중기·정기)</td>';
    ch.P.forEach(function (r) {
      var parts = JANG[r[2]].map(function (jg) { return STEM[jg[0]] + '(' + sipsung(ch.dayStem, jg[0]) + ')'; });
      h += '<td><span style="font-size:10.5px;line-height:1.5">' + parts.join('<br>') + '</span></td>';
    });
    h += '</tr><tr><td class="rowh">12운성</td>';
    ch.P.forEach(function (r) { h += '<td>' + unseong(ch.dayStem, r[2]) + '</td>'; });
    h += '</tr></table></div>';

    var dist = ssDist(ch);
    h += '<h3 style="margin-top:14px">십성 분포와 해석</h3><div class="pr-chips">' + dist.map(function (x) { return '<span class="pr-chip' + (x.c >= 2 ? ' on' : '') + '">' + x.n + ' × ' + x.c + '</span>'; }).join('') + '</div>';
    dist.slice(0, 2).forEach(function (x) { h += '<p class="pr-note"><b style="color:#f5f3f4">' + x.n + '</b> — ' + SS_TEXT[x.n] + '</p>'; });

    var ss = sinsal(ch);
    h += '<h3 style="margin-top:14px">신살(神煞) 자동 판정</h3>';
    if (ss.length) {
      h += '<div class="pr-sinsal">';
      ss.forEach(function (s) { h += '<div class="pr-sinsal-item"><b>' + s.name + ' ' + s.han + '</b><span class="pos">' + s.pos.join('·') + '</span><p>' + s.desc + '</p></div>'; });
      h += '</div>';
    } else {
      h += '<p class="pr-note">주요 신살(도화·역마·화개·천을·문창·홍염·양인·백호·괴강)이 겹치지 않는 담백한 사주입니다. 신살은 보조 지표이니 위 십성·오행의 흐름을 먼저 보세요.</p>';
    }
    h += '<p class="pr-note">신살은 전통 기준표(일간·삼합국·일주 간지 조합)로 판정했습니다. 신살은 운의 보조 지표이고, 중심은 십성과 오행의 균형입니다.</p></div>';
    return h;
  }

  /* ③ 신강·신약 · 용신 처방 */
  function secStrength(ch, st, yong) {
    var h = '<div class="pr-sec"><h3>③ 신강·신약과 용신(用神) 처방전 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0"><b style="color:#ffd479;font-size:14px">' + st.type + '</b> — 나를 돕는 기운(자당: 비겁+인성) <b>' + st.ratio + '%</b> · 나를 쓰는 기운(이당) <b>' + (100 - st.ratio) + '%</b></p>';
    h += '<div class="pr-bar"><span>자당(비겁·인성)</span><span class="track"><i class="fill" style="width:' + st.ratio + '%"></i></span><b>' + st.ratio + '%</b></div>';
    h += '<div class="pr-bar"><span>이당(식상·재성·관성)</span><span class="track"><i class="fill" style="width:' + (100 - st.ratio) + '%;background:linear-gradient(90deg,#23415d,#4a9bff)"></i></span><b>' + (100 - st.ratio) + '%</b></div>';
    h += '<div class="pr-chips" style="margin-top:8px"><span class="pr-chip ' + (st.deukL ? 'on' : 'off') + '">득령 ' + (st.deukL ? '○' : '×') + ' — 월령이 나를 도움</span><span class="pr-chip ' + (st.deukJ ? 'on' : 'off') + '">득지 ' + (st.deukJ ? '○' : '×') + ' — 일지가 나를 도움</span><span class="pr-chip ' + (st.deukS ? 'on' : 'off') + '">득세 ' + (st.deukS ? '○' : '×') + ' — 나머지 글자가 나를 도움</span></div>';
    h += '<p class="pr-note">' + STRENGTH_TEXT[st.type] + '</p>';
    h += '<div class="pr-three"><div class="pr-sin is-yong"><span>용신(用神)</span><b style="color:' + ELC[yong.yong] + '">' + EL[yong.yong] + '</b></div><div class="pr-sin"><span>희신(喜神)</span><b style="color:' + ELC[yong.hui] + '">' + EL[yong.hui] + '</b></div><div class="pr-sin"><span>기신(忌神)</span><b style="color:' + ELC[yong.gi] + '">' + EL[yong.gi] + '</b></div></div>';
    var g = ELEM_GUIDE[yong.yong], gi = ELEM_GUIDE[yong.gi];
    h += '<table class="pr-guide"><tr><th>색상</th><td>' + g.color + '</td></tr><tr><th>방향</th><td>' + g.dir + '</td></tr><tr><th>시간대</th><td>' + g.time + '</td></tr><tr><th>업종·분야</th><td>' + g.job + '</td></tr><tr><th>습관</th><td>' + g.habit + '</td></tr><tr><th>음식</th><td>' + g.food + '</td></tr><tr><th>인간관계</th><td>' + g.people + '</td></tr><tr><th>피할 것</th><td>' + EL_S[yong.gi] + ' 과다 — ' + gi.color.split(' ')[0] + ' 등 ' + EL_S[yong.gi] + ' 계열 색·장소, ' + gi.job + '처럼 ' + EL_S[yong.gi] + '이 강한 분야의 무리한 확장</td></tr></table>';
    h += '<p class="pr-note">용신은 오행 분포와 득령·득지·득세 가중치를 바탕으로 계산한 간이 추천입니다. 같은 사주라도 유파에 따라 해석이 달라질 수 있는 재미·참고용 지침이에요.</p></div>';
    return h;
  }

  /* ④ 2027 월별 */
  function secMonths2027(ch, yong, months) {
    var h = '<div class="pr-sec"><h3>④ 2027 정미년(丁未) 월별 운세 12개월 <span class="pr-tag gold">정밀</span></h3>';
    h += '<div class="pr-chart">';
    months.forEach(function (m) {
      var hh = Math.round(m.score * 0.8);
      h += '<div class="bar" title="' + m.m + '월 ' + m.score + '점"><em>' + m.score + '</em><i style="height:' + hh + '%"></i><b>' + m.m + '월</b></div>';
    });
    h += '</div>';
    h += '<p class="pr-note" style="margin-top:0">절입(節入) 기준 월주입니다. 1월은 신축월(辛丑, 2027-01-05 소한), 2월은 입춘부터 임인월(壬寅)로 새해가 시작됩니다.</p>';
    months.forEach(function (m) {
      var t = M_TEXT[m.ss];
      h += '<div class="pr-month"><div class="pr-month-head"><b>' + m.m + '월</b><span class="pr-ganji">' + STEM_H[m.s] + BR_H[m.b] + '月 (' + m.ss + ')</span><span class="pr-pts">' + m.score + '점</span><span class="pr-band">' + bandOf(m.score) + ' · 절입 ' + m.term + '</span></div>';
      h += '<div class="pr-4"><div>재물 <b>' + m.cats[0] + '</b></div><div>연애 <b>' + m.cats[1] + '</b></div><div>건강 <b>' + m.cats[2] + '</b></div><div>사업 <b>' + m.cats[3] + '</b></div></div>';
      h += '<p class="pr-note"><b style="color:#f5f3f4">재물</b> ' + t.money + ' <b style="color:#f5f3f4">연애</b> ' + t.love + '</p>';
      h += '<p class="pr-note"><b style="color:#f5f3f4">건강</b> ' + t.health + ' <b style="color:#f5f3f4">사업</b> ' + t.work + '</p>';
      h += '<p class="pr-tip">💡 이번 달 액션: ' + t.tip + '</p></div>';
    });
    h += '</div>';
    return h;
  }

  /* ⑤ 10년 대운 */
  function secDaewoon(ch, dw) {
    var h = '<div class="pr-sec"><h3>⑤ 10년 대운(大運) 인생 곡선 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0">대운은 <b>' + (dw.fwd ? '순행(順行)' : '역행(逆行)') + '</b>으로 흐릅니다. 절기까지 <b>' + dw.days + '일</b> ÷ 3 → <b>약 ' + dw.startAge + '세</b>부터 10년 단위로 바뀝니다.' + (dw.assumed ? ' <span style="color:#ffd879">성별을 선택하지 않아 남성 기준으로 계산했습니다 — 성별을 고르면 순행/역행이 정확해집니다.</span>' : '') + '</p>';
    h += '<div class="pr-chart">';
    dw.list.forEach(function (p) {
      var hh = Math.round(p.score * 0.8);
      h += '<div class="bar" title="' + p.age0 + '~' + p.age1 + '세 ' + p.score + '점"><em>' + p.score + '</em><i style="height:' + hh + '%"></i><b>' + p.age0 + '</b></div>';
    });
    h += '</div>';
    dw.list.forEach(function (p) {
      var g = gradeOf(p.score);
      h += '<div class="pr-dw"><div class="pr-dw-head"><b>' + p.age0 + '~' + p.age1 + '세</b><span class="pr-ganji">' + STEM_H[p.s] + BR_H[p.b] + ' (' + p.ss + ')</span><span class="pr-grade ' + g[1] + '" style="margin-left:auto">' + g[0] + ' · ' + p.score + '점</span></div>';
      h += '<p class="pr-note">' + DW_TEXT[p.ss] + '</p></div>';
    });
    h += '<p class="pr-note" style="color:#ffd479">🌟 인생 황금기: <b>' + dw.best.age0 + '~' + dw.best.age1 + '세 (' + STEM_H[dw.best.s] + BR_H[dw.best.b] + ' · ' + dw.best.ss + ')</b> — 이 시기에 배우고 벌여 둔 것을 가장 크게 키울 수 있습니다.</p>';
    h += '<p class="pr-note" style="color:#8fb7ff">🧭 조심할 시기: <b>' + dw.worst.age0 + '~' + dw.worst.age1 + '세 (' + STEM_H[dw.worst.s] + BR_H[dw.worst.b] + ' · ' + dw.worst.ss + ')</b> — 큰 지출·보증·무리한 확장은 미루고, 건강 검진과 비상금을 챙겨 두세요.</p>';
    h += '<p class="pr-note">대운 시작 나이는 만 나이 기준 근사치이며, 절입 시각과 출생 시각에 따라 1년 안팎 달라질 수 있습니다.</p></div>';
    return h;
  }

  /* ⑥ 오늘 시간대별 + 행운 */
  function secToday(tb) {
    var h = '<div class="pr-sec"><h3>⑥ 오늘의 시간대별 운세와 행운의 열쇠 <span class="pr-tag gold">오늘</span></h3>';
    h += '<p class="pr-note" style="margin-top:0">기준일 ' + tb.dateKey + ' · 지금은 <b>' + tb.list[tb.cur].name + '</b> 시간대입니다.</p>';
    h += '<div class="pr-time4">';
    tb.list.forEach(function (p) {
      h += '<div class="' + (p.cur ? 'now' : '') + '"><b>' + p.name + ' <span style="font-weight:400;font-size:10.5px;color:#a5a0a6">' + p.range + ' · ' + p.score + '점</span></b>' + p.ss + '의 기운 — ' + p.text + '</div>';
    });
    h += '</div>';
    h += '<h3 style="margin-top:14px">오늘의 행운 열쇠</h3><div class="pr-luck">';
    h += '<div>행운의 숫자<b>' + tb.luck.num + '</b></div><div>행운의 색<b>' + tb.luck.color + '</b></div><div>행운의 방향<b>' + tb.luck.dir + '</b></div><div>행운의 시간대<b>' + tb.luck.time + '</b></div></div>';
    h += '<p class="pr-note"><b style="color:#ffd479">피할 것</b> ' + tb.luck.avoid + '</p></div>';
    return h;
  }

  /* ───── 프리미엄 잠금/무료/결제 안내 UI ───── */
  function lockWrap(body, mode, ctx) {
    if (mode === 'open') {
      return body + (isAdminDemo() ? '<p class="pr-note" style="text-align:center;color:#ffd479">🔓 관리자 데모 모드로 전체 공개 중입니다. (제작자 검수용 화면 · 일반 방문자 화면 아님)</p>' : '<p class="pr-note" style="text-align:center;color:#7fd9a8">🎁 무료 체험으로 이 리포트 전체가 열렸습니다.</p>');
    }
    var overlay;
    if (mode === 'free') {
      overlay = '<div class="pr-overlay"><div class="pr-lockcard"><div class="pr-lock-ico">🎁</div><h4>첫 1건은 무료로 전체 열람</h4>' +
        '<p>정밀 리포트 전체 — 십성·지장간·12운성·신살, 용신 개운 처방, 2027년 12개월 월별 운세, 10년 대운, 시간대별 운세 — 를 이 한 건에 한해 무료로 보여 드립니다.</p>' +
        '<button type="button" class="pr-free-btn" data-pro-action="claim-free">🎁 첫 1건 무료로 전체 보기<small>← 누르면 이 리포트 전체가 열립니다 (1회)</small></button>' +
        naverLoginBtn('pr-naver-btn') +
        '<p class="pr-paynote">네이버로 로그인하면 무료 체험 1건과 열람 기록을 계정에 저장해 다른 기기에서도 이어 볼 수 있어요. (네이버 로그인 연동 준비 중)</p>' +
        '<p class="pr-paynote">무료 체험은 브라우저 기준 1회입니다. 다른 주제·다른 생년월일·궁합 리포트는 네이버페이 단건 결제로 열람합니다.</p></div></div>';
    } else {
      var isMatch = ctx.id === 'match';
      var order = isMatch ? ['match', 'single', 'pack2027'] : ['single', 'match', 'pack2027'];
      overlay = '<div class="pr-overlay"><div class="pr-lockcard"><div class="pr-lock-ico">🔒</div><h4>정밀 리포트 전체 보기</h4>' +
        '<p>이미 무료 체험 1건을 사용하셨습니다. 아래 단건 상품을 <b>네이버페이</b>로 결제하면 이 리포트의 정밀 영역을 모두 열람할 수 있습니다.</p><div class="pr-prices">';
      order.forEach(function (sku, i) {
        var it = PAY_SKUS[sku];
        overlay += '<div class="pr-price' + (i === 0 ? ' is-main' : '') + '"><div class="pr-price-info"><b>' + it.name + ' <em>' + won(it.amount) + '원</em></b><span>' + it.desc + '</span></div>' +
          '<button type="button" class="naverpay-btn" data-pro-action="pay" data-sku="' + sku + '"><i class="np-mark">N</i><span>네이버페이 결제</span></button></div>';
      });
      overlay += '</div><p class="pr-paynote"><span class="np-tag">N pay</span> <b>네이버페이 가맹점 심사·연동 준비 중</b> — 지금 버튼을 누르면 안내만 표시되며 실제 결제는 이루어지지 않습니다.</p>' +
        '<p class="pr-paynote">결제 후에는 네이버 로그인 계정에 열람 권한이 저장됩니다. (로그인 연동 준비 중 — 현재는 브라우저 기준 첫 1건 무료 체험만 가능)</p>' +
        naverLoginBtn('pr-naver-btn') + '</div></div>';
    }
    return '<div class="pr-locked"><div class="pr-blur" aria-hidden="true">' + body + '</div>' + overlay + '</div>';
  }
  function toolsBar(mode) {
    if (mode !== 'open') return '';
    return '<div class="pr-tools"><button type="button" data-pro-action="print">🖨 PDF 인쇄·저장</button><span class="pr-note" style="margin:0">정밀 리포트 전체를 깔끔한 인쇄용 문서로 저장합니다.</span></div>';
  }

  /* ───── 단건 리포트 (total/love/money/health/work) ───── */
  function buildSingle(ctx, mode) {
    var ch = chartOf(ctx.a, ctx.h);
    var st = strength(ch), yong = yongshen(ch, st);
    var months = months2027(ch, yong);
    var dw = daewoon(ch, ctx.h, ctx.gender, yong);
    var tb = timeBlocks(ch, yong);
    var meta = ITEM_META[ctx.id] || ['정밀 사주 리포트', '정밀 사주 리포트'];
    var hText = (ctx.h !== '' && ctx.h != null) ? HOURS_L[Number(ctx.h)] : '태어난 시간 모름';
    var gText = ctx.gender === 'M' ? '남성' : ctx.gender === 'F' ? '여성' : '성별 미입력';
    var metaLine = '생년월일 ' + ctx.a + ' (양력) · ' + hText + ' · ' + gText + ' · 절기 보정 만세력' + (ctx.name ? ' · ' + esc(ctx.name) : '');
    var body = secSipsung(ch) + secStrength(ch, st, yong) + secMonths2027(ch, yong, months) + secDaewoon(ch, dw) + secToday(tb);
    return '<section class="pro" id="pro-report">' + heroHTML(meta[1], metaLine) + freePreviewSingle(ch, yong, st) + lockWrap(body, mode, ctx) + toolsBar(mode) + '</section>';
  }

  /* ───── 정밀 궁합 (match) ───── */
  var AREA_TEXT = {
    '재물': ['생활력이 잘 맞아 돈을 함께 모으기 좋습니다.', '수입·지출의 우선순위를 함께 적으면 더 좋아집니다.', '각자 지갑은 따로, 큰 지출은 함께 정하는 규칙이 안전합니다.'],
    '결혼': ['가정을 함께 꾸리는 힘이 좋은 배합입니다.', '약속과 역할을 글로 정해 두면 훨씬 오래갑니다.', '결혼·동거 전 재정·집안일·가족 돕기 규칙을 꼭 이야기하세요.'],
    '연애': ['연애의 온도와 리듬이 잘 맞습니다.', '표현하는 쪽과 듣는 쪽을 번갈아 맡으면 관계가 깊어집니다.', '감정 표현 방식을 서로 맞춰 가는 연습이 필요합니다.'],
    '소통': ['말이 잘 통하고, 오해가 생겨도 빨리 풀립니다.', '결론보다 감정을 먼저 이야기하면 훨씬 부드러워집니다.', '화가 났을 때는 1시간 뒤에 다시 이야기하는 규칙을 정해 두세요.']
  };
  var CONFLICT_RULES = [
    ['주도권 다툼이 생기면 그날 결정하지 말고 하루 뒤 다시 이야기하세요.', '역할과 담당을 미리 나누면 고집 충돌이 크게 줄어요.', '서로의 ‘혼자만의 시간’을 보장해 주세요.'],
    ['베푸는 쪽의 수고를 매번 말로 확인하고 고마움을 표현하세요.', '감정이 상하면 “나의 기분”으로만 말하고 상대 의도를 추측하지 않기.', '한 달에 한 번은 상대가 좋아하는 것으로만 꾸미는 날을 만드세요.'],
    ['결정은 반드시 상대의 의견을 묻고 확인한 뒤에 하세요.', '돈·가족처럼 민감한 주제는 규칙을 정해 둔 저녁 시간에만 꺼내세요.', '서로 다른 기준은 ‘틀림’이 아니라 ‘다름’으로 메모해 두세요.'],
    ['상대 기준에 맞춰야 하는 것만 잡고, 나머지는 자유롭게 두세요.', '지적할 일이 있으면 칭찬 3개 뒤에 한 가지 말하기.', '정기적으로 ‘요즘 어떤 기준이 불편한지’를 묻는 자리를 마련하세요.'],
    ['신세 지지 않은 주고받음에 서로 감사를 말로 남기세요.', '주는 쪽은 무리하지 않게, 받는 쪽은 미루지 않게 먼저 말하기.', '각자의 공간과 취미를 존중하면 베푸는 마음이 오래갑니다.']
  ];
  var DATE_COOP = [
    ['같은 취미를 함께 배워 보는 데이트(요리·운동·클래스) — 그리고 일은 담당을 확실히 나누는 협업.', '비슷한 부분은 속도가 빠르고, 다른 부분은 서로에게 배우는 팀이 됩니다.'],
    ['상대가 아끼는 것을 함께 체험하는 데이트, 일은 한쪽이 기획·다른 한쪽이 발표와 마무리.', '한쪽이 이끄는 만큼 감사와 보상을 꼭 주고받아야 오래갑니다.'],
    ['예약·예산을 정해서 깔끔하게 해내는 데이트, 일은 결과물·일정·역할을 먼저 문서로.', '생활력이 뛰어나지만 통제처럼 보이지 않게 결정권을 나누세요.'],
    ['서로의 세계를 보여 주는 ‘취향 시간’과 새것에 도전하는 데이트, 일은 규칙·마감을 먼저 정하기.', '긴장이 성장으로 바뀌는 팀. 서로의 강점을 인정하면 시너지가 큽니다.'],
    ['마음을 회복하는 조용한 데이트(산책·카페·독서)와 상대를 응원하는 시간, 일은 한쪽이 배우고 다른 쪽이 가르치기.', '버팀목이 되어 주는 관계. 받는 쪽이 고마움을 말하면 더 단단해집니다.']
  ];
  var ZODIAC_COMPAT = { '불': ['불', '공기'], '공기': ['공기', '불'], '물': ['물', '흙'], '흙': ['흙', '물'] };

  function compatTexts(score) { return score >= 80 ? '최상' : score >= 70 ? '좋음' : score >= 60 ? '무난' : score >= 50 ? '노력' : '주의'; }

  function buildMatch(ctx, mode) {
    var A = chartOf(ctx.a, ctx.h), B = chartOf(ctx.b, '');
    var stA = strength(A), yA = yongshen(A, stA), stB = strength(B), yB = yongshen(B, stB);
    var relAB = mod(Math.floor(B.dayStem / 2) - Math.floor(A.dayStem / 2), 5);
    var dr = branchRel(A.dayBranch, B.dayBranch);
    var yr = branchRel(A.P[0][2], B.P[0][2]);
    var zA = zodiac(A.o), zB = zodiac(B.o);
    var zGood = (zA[0] === zB[0]) || ZODIAC_COMPAT[zA[2]].indexOf(zB[2]) >= 0;
    var pA = presence(A), pB = presence(B);
    var sA = pA.p.map(function (v) { return v / pA.total; }), sB = pB.p.map(function (v) { return v / pB.total; });
    var needA = 0, needB = 0, fillA = 0, fillB = 0, e;
    for (e = 0; e < 5; e++) {
      var na = Math.max(0, 0.2 - sA[e]), nb = Math.max(0, 0.2 - sB[e]);
      needA += na; needB += nb; fillA += Math.min(na, sB[e]); fillB += Math.min(nb, sA[e]);
    }
    var comp = (needA + needB) > 0 ? Math.round(40 + 55 * (fillA + fillB) / (needA + needB)) : 70;
    comp = clamp(comp, 30, 98);
    var missA = [], missB = [];
    for (e = 0; e < 5; e++) { if (sA[e] < 0.12) missA.push(e); if (sB[e] < 0.12) missB.push(e); }
    var fillNamesA = missA.filter(function (x) { return sB[x] >= 0.12; }).map(function (x) { return EL_S[x]; });
    var fillNamesB = missB.filter(function (x) { return sA[x] >= 0.12; }).map(function (x) { return EL_S[x]; });

    var base = 62 + dr.offset + Math.round((comp - 50) * 0.25);
    var relOff = [0, 5, 0, -2, 5][relAB];
    var v = function (i) { return hash(A.dayStem + '' + B.dayStem + i) % 9 - 4; };
    var sc = {
      '재물': clamp(base + Math.round((comp - 50) * 0.3) + v(1), 30, 98),
      '결혼': clamp(base + (dr.hasHap ? 8 : 0) + (dr.hasChung ? -6 : 0) + v(2), 30, 98),
      '연애': clamp(base + relOff + (yr.hasHap ? 5 : 0) + v(3), 30, 98),
      '소통': clamp(base + (relAB === 0 ? 5 : (relAB === 1 || relAB === 4) ? 4 : -2) + (zGood ? 4 : 0) + v(4), 30, 98)
    };

    var hText = (ctx.h !== '' && ctx.h != null) ? HOURS_L[Number(ctx.h)] : '태어난 시간 모름';
    var gText = ctx.gender === 'M' ? '남성' : ctx.gender === 'F' ? '여성' : '성별 미입력';
    var metaLine = '나 ' + ctx.a + ' · 상대 ' + ctx.b + ' · ' + gText + ' · 절기 보정 만세력';
    var h = '<section class="pro" id="pro-report">' + heroHTML('두 사람의 정밀 궁합 리포트', metaLine);

    /* ① 무료 공개 */
    h += '<div class="pr-sec"><h3>① 두 사람 한눈에 <span class="pr-tag">무료 공개</span></h3>';
    h += '<div class="pr-tablewrap"><table class="pr-table"><tr><th></th><th>나</th><th>상대</th></tr>';
    h += '<tr><td class="rowh">생년월일</td><td>' + ctx.a + '</td><td>' + ctx.b + '</td></tr>';
    h += '<tr><td class="rowh">일주</td><td><b>' + stName(A.dayStem) + ' ' + brName(A.dayBranch) + '</b></td><td><b>' + stName(B.dayStem) + ' ' + brName(B.dayBranch) + '</b></td></tr>';
    h += '<tr><td class="rowh">띠 · 별자리</td><td>' + ANI[animalOf(A.o)] + '띠 · ' + zA[0] + '</td><td>' + ANI[animalOf(B.o)] + '띠 · ' + zB[0] + '</td></tr>';
    h += '<tr><td class="rowh">일간 기질</td><td style="font-size:10.5px">' + DAY_BRIEF[A.dayStem] + '</td><td style="font-size:10.5px">' + DAY_BRIEF[B.dayStem] + '</td></tr></table></div>';
    h += '<p class="pr-note">일간 관계: 나에게 상대는 <b>' + sipsung(A.dayStem, B.dayStem) + '</b> — ' + COMP_REL_NAME[relAB].split('(')[0] + '의 관계입니다. 오행 보완도 <b>' + comp + '%</b>.</p></div>';

    /* ②~⑤ 정밀 */
    var b = '';
    b += '<div class="pr-sec"><h3>② 겉궁합 — 띠 · 별자리 · 일지 합충 <span class="pr-tag gold">정밀</span></h3>';
    b += '<p class="pr-note">띠(년지): ' + BR[A.P[0][2]] + ' ↔ ' + BR[B.P[0][2]] + ' — <b>' + yr.labels.join(' · ') + '</b></p>';
    b += '<p class="pr-note">별자리: ' + zA[0] + '(' + zA[2] + ') ↔ ' + zB[0] + '(' + zB[2] + ') — <b>' + (zGood ? '리듬이 잘 맞아 편안한 배합' : '속도가 달라 서로의 방식을 배워 가는 배합') + '</b></p>';
    b += '<p class="pr-note">일지(배우자 자리): ' + BR[A.dayBranch] + ' ↔ ' + BR[B.dayBranch] + ' — <b>' + dr.labels.join(' · ') + '</b>' + (dr.hasHap ? ' — 서로를 채워 주는 합이 있습니다.' : dr.hasChung ? ' — 충이 있어 끌림만큼 부딪힐 수 있으니 대화 규칙을 정해 두세요.' : '') + '</p>';
    b += '<p class="pr-note">년주·일주 네 글자(年·月·日·時 중 지지 합산) 기준: 띠에서 ' + (yr.hasHap ? '합' : yr.hasChung ? '충' : '무난') + ', 배우자 자리에서 ' + (dr.hasHap ? '합' : dr.hasChung ? '충' : '무난') + '입니다.</p></div>';

    b += '<div class="pr-sec"><h3>③ 속궁합 — 일간 십성 관계와 오행 보완 <span class="pr-tag gold">정밀</span></h3>';
    b += '<p class="pr-note">나(' + stName(A.dayStem) + ')에게 상대(' + stName(B.dayStem) + ')는 <b>' + sipsung(A.dayStem, B.dayStem) + '</b> — ' + PAIR_TEXT[relAB] + '</p>';
    b += '<p class="pr-note">상대에게 나는 <b>' + sipsung(B.dayStem, A.dayStem) + '</b> — ' + PAIR_TEXT[mod(Math.floor(A.dayStem / 2) - Math.floor(B.dayStem / 2), 5)] + '</p>';
    b += '<div class="pr-bar"><span>오행 보완도</span><span class="track"><i class="fill" style="width:' + comp + '%"></i></span><b>' + comp + '%</b></div>';
    b += '<p class="pr-note">내가 부족한 오행 중 상대가 채워 주는 것: <b>' + (fillNamesA.length ? fillNamesA.join(', ') : '없음(이미 균형)') + '</b> · 상대가 부족한 오행 중 내가 채워 주는 것: <b>' + (fillNamesB.length ? fillNamesB.join(', ') : '없음(이미 균형)') + '</b></p>';
    b += '<p class="pr-note">나의 자당 ' + stA.ratio + '%(' + stA.type + ') · 상대의 자당 ' + stB.ratio + '%(' + stB.type + ') — ' + (stA.ratio >= 50 && stB.ratio >= 50 ? '둘 다 힘이 있어 주도권을 나누는 규칙이 필요합니다.' : stA.ratio < 50 && stB.ratio < 50 ? '둘 다 부드러워 서로를 의지하는 힘이 강합니다.' : '힘 있는 쪽과 부드러운 쪽이 서로를 받쳐 주는 짝입니다.') + '</p></div>';

    b += '<div class="pr-sec"><h3>④ 4영역 궁합 점수 <span class="pr-tag gold">정밀</span></h3>';
    ['재물', '결혼', '연애', '소통'].forEach(function (k, i) {
      b += '<div class="pr-bar"><span>' + k + ' · ' + compatTexts(sc[k]) + '</span><span class="track"><i class="fill" style="width:' + sc[k] + '%"></i></span><b>' + sc[k] + '</b></div>';
      var idx = sc[k] >= 72 ? 0 : sc[k] >= 58 ? 1 : 2;
      b += '<p class="pr-note">' + AREA_TEXT[k][idx] + '</p>';
    });
    b += '</div>';

    b += '<div class="pr-sec"><h3>⑤ 갈등 해결 규칙 · 데이트·협업 방식 <span class="pr-tag gold">정밀</span></h3>';
    b += '<p class="pr-note" style="margin-top:0"><b style="color:#f5f3f4">갈등 해결 3원칙</b></p><ul style="padding-left:18px;margin:4px 0;font-size:12px;line-height:1.65;color:var(--sub)">';
    CONFLICT_RULES[relAB].forEach(function (r) { b += '<li>' + r + '</li>'; });
    b += '</ul><p class="pr-note"><b style="color:#f5f3f4">잘 맞는 데이트·협업</b> — ' + DATE_COOP[relAB][0] + ' ' + DATE_COOP[relAB][1] + '</p></div>';

    h += lockWrap(b, mode, ctx) + toolsBar(mode) + '</section>';
    return h;
  }

  /* ════════════════════════════════════════════════════════
     7. 네이버 로그인 · 네이버페이 결제 슬롯 (미연동 시 안내 모달)
     ════════════════════════════════════════════════════════ */
  var PAY_SKUS = {
    single: { name: '단건 정밀 사주 리포트', amount: 3900, desc: '십성·용신 처방·2027년 12개월 월별 운세·10년 대운 전체' },
    match: { name: '정밀 궁합 4영역 리포트', amount: 4900, desc: '겉궁합·속궁합·오행 보완도·4영역 점수·갈등 해결 규칙 전체' },
    pack2027: { name: '2027 정미년 신년 종합팩', amount: 9900, desc: '2027년 월별 운세 + 10년 대운 곡선 + 용신 개운 처방' }
  };
  function naverLoginBtn(cls) {
    return '<button type="button" class="naver-login-btn ' + (cls || '') + '" data-pro-action="naver-login"><i class="n-mark">N</i>네이버로 3초 로그인</button>';
  }
  function naverLogin() {
    var cfg = G.NAVER_LOGIN_CONFIG || {};
    if (!cfg.NAVER_CLIENT_ID) {
      showModal('네이버 로그인 연동 준비 중입니다',
        '<p>네이버 로그인 연동 준비 중입니다.<br>현재는 브라우저 기준 <b>첫 1건 무료 체험</b>을 바로 이용할 수 있어요.</p>' +
        '<p class="pr-paynote">네이버 개발자센터에서 Client ID를 발급받아 <code>hw-naver-auth</code> 설정의 NAVER_CLIENT_ID 한 줄만 채우면 로그인이 연결됩니다. (자세한 절차: README_광고승인_체크리스트.md)</p>');
      return;
    }
    var url = (cfg.AUTH_URL || 'https://nid.naver.com/oauth2.0/authorize') +
      '?response_type=code&client_id=' + encodeURIComponent(cfg.NAVER_CLIENT_ID) +
      '&redirect_uri=' + encodeURIComponent(cfg.CALLBACK_URL || 'https://dayluck.net/auth/callback') +
      '&state=' + encodeURIComponent(cfg.STATE || 'dayluck_login');
    try { G.location.href = url; } catch (e) { }
  }
  function naverPay(sku) {
    var cfg = G.NAVERPAY_CONFIG || {};
    var it = PAY_SKUS[sku] || PAY_SKUS.single;
    if (!cfg.NAVERPAY_CLIENT_ID || !cfg.NAVERPAY_CHAIN_ID || typeof Naver === 'undefined' || !Naver.Pay || typeof Naver.Pay.create !== 'function') {
      showModal('네이버페이 가맹점 심사·연동 준비 중',
        '<p><b>' + it.name + ' · ' + won(it.amount) + '원</b></p>' +
        '<p>네이버페이 결제는 지금 <b>가맹점 심사·연동 준비 중</b>입니다. 실제 결제는 이루어지지 않습니다.</p>' +
        '<p class="pr-paynote">연동 후에는 이 버튼으로 네이버페이 결제창(Naver.Pay.create)이 열립니다. 제작자 검수는 푸터의 관리자 데모로 잠금을 해제해 확인하세요.</p>');
      return;
    }
    /* 공식 SDK Naver.Pay.create 호출 자리.
       실제 결제는 (1) Cloudflare Workers 등 서버에서 네이버페이 '결제 준비(apply)' API 호출 → paymentId 수령 →
       (2) 아래처럼 클라이언트에서 Naver.Pay.create({...}) 호출 순서로 진행합니다.
       API 키·Client Secret·Partner Key 는 절대 이 파일에 넣지 마세요. */
    try {
      Naver.Pay.create({
        mode: (cfg.MODE === 'production') ? 'production' : 'development',
        clientId: cfg.NAVERPAY_CLIENT_ID,
        chainId: cfg.NAVERPAY_CHAIN_ID,
        methodType: 'CARD',
        productItems: [{ categoryType: 'ETC', categoryId: 'ETC', uid: (state.key || 'dayluck') + '|' + sku, name: it.name, payReferer: 'dayluck.net', count: 1 }],
        totalPayAmount: it.amount,
        taxScopeAmount: it.amount,
        taxExcludedAmount: 0,
        returnUrl: (G.location ? G.location.origin : 'https://dayluck.net') + '/pay/return.html'
      });
    } catch (e) {
      showModal('네이버페이 결제 안내', '<p>결제 창을 여는 중 문제가 있었습니다. 잠시 후 다시 시도해 주세요.</p>');
    }
  }
  function showModal(title, bodyHtml) {
    try {
      var old = document.getElementById('dl-modal');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var m = document.createElement('div');
      m.id = 'dl-modal'; m.className = 'dl-modal';
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = '<div class="dl-modal-card"><h4>' + title + '</h4><div class="dl-modal-body">' + bodyHtml + '</div><button type="button" class="dl-modal-close" data-modal-close>확인</button></div>';
      m.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t === m || (t.closest && t.closest('[data-modal-close]'))) { if (m.parentNode) m.parentNode.removeChild(m); }
      });
      document.body.appendChild(m);
    } catch (e) { }
  }
  /* 상단·보관함처럼 리포트 바깥의 [data-naver-login] 버튼 (한 번만 위임) */
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-naver-login]') : null;
      if (b) { ev.preventDefault(); naverLogin(); }
    });
  }

  /* ════════════════════════════════════════════════════════
     8. 상태 · 저장(localStorage) · 이벤트
     ════════════════════════════════════════════════════════ */
  var LS_UNLOCK = 'hw-unlocked', LS_FREE = 'hw-free-used', LS_ADMIN = 'hw-admin-demo';
  var state = { container: null, ctx: null, key: '' };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function isAdminDemo() { return lsGet(LS_ADMIN) === '1'; }
  function getUnlocked() { try { return JSON.parse(lsGet(LS_UNLOCK) || '{}') || {}; } catch (e) { return {}; } }
  function reportKey(ctx) { return [ctx.id, ctx.a, ctx.b || '', ctx.h || ''].join('|'); }
  function isUnlocked(key) { return isAdminDemo() || !!getUnlocked()[key]; }
  function modeOf(ctx) {
    if (isUnlocked(reportKey(ctx))) return 'open';
    if (lsGet(LS_FREE) === '1') return 'pay';
    return 'free';
  }

  function render() {
    if (!state.container || !state.ctx) { updateAdminLink(); return; }
    var mode = modeOf(state.ctx);
    state.container.innerHTML = (state.ctx.id === 'match') ? buildMatch(state.ctx, mode) : buildSingle(state.ctx, mode);
    updateAdminLink();
  }
  function updateAdminLink() {
    var el = null;
    try { el = document.getElementById('admin-demo'); } catch (e) { }
    if (!el) return;
    var note = '';
    if (isAdminDemo()) el.textContent = '관리자 데모: 켜짐 (누르면 잠금 해제 해제 · 무료 횟수 초기화)';
    else el.textContent = '관리자 데모: 잠금 해제/무료 횟수 초기화';
  }
  function mount(container, ctx) {
    state.container = container; state.ctx = ctx; state.key = reportKey(ctx);
    if (container && !container._proBound) {
      container._proBound = true;
      container.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('[data-pro-action]') : null;
        if (!b) return;
        var act = b.getAttribute('data-pro-action');
        if (act === 'claim-free') claimFree();
        else if (act === 'print') printReport();
        else if (act === 'naver-login') naverLogin();
        else if (act === 'pay') naverPay(b.getAttribute('data-sku') || 'single');
      });
    }
    render();
  }
  function claimFree() {
    if (!state.ctx) return;
    lsSet(LS_FREE, '1');
    var u = getUnlocked();
    u[state.key] = { item: state.ctx.id, birth: state.ctx.a, partner: state.ctx.b || '', hour: state.ctx.h || '', name: state.ctx.name || '', at: new Date().toISOString() };
    lsSet(LS_UNLOCK, JSON.stringify(u));
    render();
    if (state.container && state.container.scrollIntoView) {
      try { state.container.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
    }
  }
  function printReport() {
    if (!isUnlocked(state.key)) {
      lsSet(LS_ADMIN, '1'); /* 검수·인쇄용 데모: 잠긴 상태에서 인쇄를 누르면 관리자 데모로 전체 공개 후 인쇄 */
    }
    render();
    setTimeout(function () { try { window.print(); } catch (e) { } }, 80);
  }
  function adminToggle() {
    var on = isAdminDemo();
    if (on) lsDel(LS_ADMIN); else lsSet(LS_ADMIN, '1');
    lsDel(LS_FREE); lsDel(LS_UNLOCK);
    render(); updateAdminLink();
  }

  /* ════════════════════════════════════════════════════════
     9. 공개 API
     ════════════════════════════════════════════════════════ */
  G.SajuPro = {
    version: '1.1',
    pillars: pillars,
    chart: chartOf,
    strength: strength,
    yongshen: yongshen,
    sinsal: sinsal,
    months2027: months2027,
    daewoon: daewoon,
    timeBlocks: timeBlocks,
    termsOfYear: termsOfYear,
    mount: mount,
    adminToggle: adminToggle,
    claimFree: claimFree,
    printReport: printReport,
    naverLogin: naverLogin,
    naverPay: naverPay,
    showModal: showModal,
    refreshAdminLink: updateAdminLink,
    _state: state
  };
})();
