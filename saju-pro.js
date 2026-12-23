/*!
 * saju-pro.js — 홍월 사주 DayLuck 정밀 사주 리포트 엔진 (v1.0 · 2026-12-23)
 *  · 절기 보정 만세력(태양황경 계산) → 4주 8자
 *  · 십성 · 지장간 · 12운성 · 신살(도화/역마/화개/천을귀인/문창귀인/홍염/양인/백호/괴강)
 *  · 신강/신약 + 용신·희신·기신 개운 처방
 *  · 2027 정미년(丁未) 12개월 운세 · 10년 대운 · 오늘의 시간대별 운세
 *  · 정밀 궁합(겉궁합·속궁합·4영역 점수)
 *  · 전 기능 100% 무료 공개 (잠금·결제 없음) · PDF 인쇄·저장 · 공유하기
 *
 *  ※ 이 파일은 재미·참고용 운세 콘텐츠를 위한 간이 명리 계산기입니다.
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

  /* ⑦ 총운 리포트 — 총점·별명 · 분야별 점수표 · 뜨끔 7 · 무기/함정 · 승부처 4년 · 최종 결론 */
  var FINAL_REL = ['비겁', '식상', '재성', '관성', '인성'];
  var FINAL_FLOW = [
    '주관과 추진력이 살아나 오늘 할 일에 힘이 실리는',
    '표현과 아이디어가 잘 흘러 말과 글로 성과가 나기 좋은',
    '현실 감각과 재물의 흐름이 움직여 일정과 지출을 정리하기 좋은',
    '책임과 규율이 앞서 순서를 정해 하나씩 처리하기 좋은',
    '배움과 도움, 회복이 들어와 묻고 쉬어 가기 좋은'
  ];
  var FINAL_AREA = {
    '비견': '자기 사업·독립', '겁재': '경쟁·영업·동업',
    '식신': '콘텐츠·기술·교육', '상관': '기획·홍보·창업',
    '편재': '사업·유통·재테크', '정재': '재물·관리·부동산',
    '편관': '직장·승부·전문직', '정관': '직업·명예·조직',
    '편인': '연구·자격·전문성', '정인': '학문·교육·귀인'
  };
  var FINAL_STRENGTH_LINE = {
    '신강': '스스로 길을 여는 힘이 강해 밀어붙일 때 크게 트입니다.',
    '중화신강': '밀고 물러설 때를 스스로 고르는 균형이 좋습니다.',
    '중화': '어느 흐름에도 무난히 적응하는 그릇입니다.',
    '중화신약': '무리한 확장보다 준비와 협력으로 쌓을 때 크게 결실됩니다.',
    '신약': '주변의 도움과 배움이 큰 힘이 되는 사주입니다.'
  };
  function gzOf(p) { return STEM_H[p.s] + BR_H[p.b]; }
  function ageAtDate(ch, t) { var o = ch.o; return t.y - o.y - ((t.m < o.m || (t.m === o.m && t.d < o.d)) ? 1 : 0); }
  function todayReportScore(ctx) { var t = todayObj(); return 58 + hash(String(ctx.a) + t.y + '-' + t.m + '-' + t.d + ctx.id) % 40; }
  function dwAt(dw, age) {
    var L = dw.list, i;
    if (age <= L[0].age0) return L[0];
    for (i = 0; i < L.length; i++) if (age >= L[i].age0 && age <= L[i].age1) return L[i];
    return L[L.length - 1];
  }
  function finalBandDefs(ageNow) {
    var d = [];
    if (ageNow < 10) d.push({ label: '10대 미만', a0: 0, a1: 9 });
    if (ageNow < 20) d.push({ label: '10대', a0: 10, a1: 19 });
    d.push({ label: '20대', a0: 20, a1: 29 });
    d.push({ label: '30대', a0: 30, a1: 39 });
    d.push({ label: '40대', a0: 40, a1: 49 });
    d.push({ label: '50대', a0: 50, a1: 59 });
    d.push({ label: '60대+', a0: 60, a1: 79 });
    return d;
  }
  function buildFinalBands(dw, ageNow) {
    return finalBandDefs(ageNow).map(function (d) {
      var sum = 0, n = 0, map = {}, age;
      for (age = d.a0; age <= d.a1; age++) {
        var p = dwAt(dw, age);
        sum += p.score; n++;
        if (!map[p.k]) map[p.k] = { p: p, yrs: 0 };
        map[p.k].yrs++;
      }
      var arr = Object.keys(map).map(function (k) { return map[k]; });
      arr.sort(function (x, y) { return y.yrs - x.yrs; });
      var dws = arr.map(function (x) { return x.p; }).sort(function (x, y) { return x.age0 - y.age0; });
      var peak = dws.slice().sort(function (x, y) { return y.score - x.score; })[0];
      var low = dws.slice().sort(function (x, y) { return x.score - y.score; })[0];
      return {
        label: d.label, a0: d.a0, a1: d.a1, score: Math.round(sum / n),
        dom: arr[0].p, dws: dws, peak: peak, low: low,
        cur: ageNow >= d.a0 && ageNow <= d.a1
      };
    });
  }
  function finalBandBadge(b) {
    var sc = b.score;
    if (sc >= 80 || (b.best && sc >= 76)) return ['도약기', 'g-old'];
    if (sc >= 72 || (b.best && sc >= 68)) return ['상승기', 'g-up'];
    if (b.worst && sc <= 66) return ['인내기', 'g-care'];
    if (sc >= 65) return ['결실기', 'g-ok'];
    if (sc >= 58) return ['안정기', 'g-ok'];
    if (sc >= 52) return ['인내기', 'g-care'];
    return ['주의·인내기', 'g-care'];
  }
  function dwBandWord(p) {
    var d0 = Math.floor(p.age0 / 10) * 10, d1 = Math.floor(p.age1 / 10) * 10;
    function nm(d) { return d === 0 ? '10대 미만' : d + '대'; }
    if (d0 === d1) return nm(d0);
    if (p.age0 % 10 >= 5 && p.age1 % 10 <= 5) return nm(d0) + ' 후반~' + nm(d1) + ' 초반';
    return nm(d0) + '~' + nm(d1);
  }
  function bandPeakDw(b, ageNow) {
    var list = b.dws.slice().sort(function (x, y) { return y.score - x.score || x.age0 - y.age0; });
    if (b.cur) { var fut = list.filter(function (p) { return p.age1 >= ageNow; }); if (fut.length) return fut[0]; }
    return list[0];
  }
  function bandCautionDw(b, ageNow) {
    var list = b.dws.slice().sort(function (x, y) { return x.score - y.score || x.age0 - y.age0; });
    if (b.cur) { var fut = list.filter(function (p) { return p.age1 >= ageNow; }); if (fut.length) return fut[0]; }
    return list[0];
  }

  /* ── 총운 리포트 계산 도우미 ── */
  var VT_SS_ORDER = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var VT_SS_REL = { '비견': 0, '겁재': 0, '식신': 1, '상관': 1, '편재': 2, '정재': 2, '편관': 3, '정관': 3, '편인': 4, '정인': 4 };
  function vtJit(key, amp) { return (hash(key) % (amp * 2 + 1)) - amp; }
  function vtPick(arr, key) { return arr[hash(key) % arr.length]; }
  function vtTier(sc, hi, mid) { return sc >= hi ? 0 : sc >= mid ? 1 : 2; }
  function vtFit(el, yong) { return el === yong.yong ? 9 : el === yong.hui ? 5 : el === yong.gi ? -9 : 0; }
  function vtHas(sins, name) { for (var i = 0; i < sins.length; i++) if (sins[i].name === name) return true; return false; }
  function vtProfile(ch) {
    var w = {}, rel = [0, 0, 0, 0, 0], tot = 0, i;
    for (i = 0; i < VT_SS_ORDER.length; i++) w[VT_SS_ORDER[i]] = 0;
    function add(stemIdx, wt) {
      var n = sipsung(ch.dayStem, stemIdx);
      w[n] += wt; rel[VT_SS_REL[n]] += wt; tot += wt;
    }
    ch.P.forEach(function (r, i2) {
      var mult = i2 === 1 ? 1.4 : (i2 === 2 ? 1.1 : 1.0);
      if (i2 !== 2) add(r[1], mult);
      JANG[r[2]].forEach(function (jg) { add(jg[0], TIER_W[jg[2]] * mult); });
    });
    var sorted = VT_SS_ORDER.slice().sort(function (a, b) { return w[b] - w[a] || VT_SS_ORDER.indexOf(a) - VT_SS_ORDER.indexOf(b); });
    return {
      w: w, rel: rel, tot: tot, sorted: sorted, top: sorted[0], second: sorted[1], third: sorted[2],
      relShare: rel.map(function (v) { return tot ? v / tot * 100 : 0; }),
      ssShare: (function () { var o = {}; VT_SS_ORDER.forEach(function (n) { o[n] = tot ? w[n] / tot * 100 : 0; }); return o; })()
    };
  }
  var VT_NICK_NOUN = [
    ['거목', '소나무', '대나무'], ['담쟁이', '화초', '들꽃'], ['태양', '아침 해', '화롯불'], ['등대불', '촛불', '별빛'],
    ['큰 산', '너른 들판', '옥토'], ['대지', '곡식 밭', '정원'], ['강철 검', '원석', '단검'], ['보검', '보석', '진주'],
    ['대양', '큰 강', '샘물'], ['빗줄기', '봄비', '이슬']
  ];
  var VT_NICK_MOD = {
    now: ['지금 빛나는', '한창 빛나는'], rise: ['늦게 빛나는', '뒤에서 빛나는', '때를 기다린'],
    steady: ['흔들리지 않는', '고르게 빛나는'], reborn: ['다시 오르는', '한 번 더 빛나는']
  };
  var VT_NICK_PHRASE = {
    now: ['벌 줄 알고, 누릴 때 크게 누리는 사주', '때를 만나 크게 피어난 사주', '잡은 기회를 끝까지 굳히는 사주'],
    rise: ['벌 줄 알고, 지키면 크게 되는 사주', '조용히 쌓아 큰그릇이 되는 사주', '서두르지 않을수록 크게 트이는 사주'],
    steady: ['어느 때나 흔들림 없이 자라는 사주', '한 우물 깊게 파서 크게 거두는 사주', '기복 없이 꾸준히 오르는 사주'],
    reborn: ['한 번 넘어져도 더 높이 오르는 사주', '위기를 기회로 바꾸는 사주', '다시 일어설 때 가장 강한 사주']
  };
  var VT_CAT_TEXT = {
    money: [
      ['큰돈이 움직이는 손 — 기회 잡는 눈이 있어요', '버는 힘과 지키는 힘을 함께 갖췄어요', '통장이 두툼해질 재물운, 흐름을 타세요'],
      ['꾸준히 모으면 단단히 쌓이는 재물운', '버는 만큼 지키면 더 늘어나요', '큰 욕심보다 실속이 맞는 팔자'],
      ['새는 구멍부터 막으면 돈이 남아요', '들어오는 돈보다 나가는 돈을 조심', '지키는 법을 익히면 후반에 역전해요']
    ],
    work: [
      ['맡으면 키우는 사업 수완 — 승진·확장에 좋아요', '일의 자리가 올라가는 기운, 리더 자리가 어울려요', '추진력과 결단으로 판을 키우는 형'],
      ['꾸준히 실력을 쌓으면 자리가 따라와요', '맡은 일을 정확히 해내는 신뢰형', '한 우물을 깊게 파면 크게 통해요'],
      ['한 자리에 뿌리내려야 크게 통해요', '무리한 확장보다 실무 실력이 먼저예요', '전문 기술 한 가지가 가장 안전해요']
    ],
    talent: [
      ['하나를 배우면 열을 아는 재능 — 전수해 보세요', '타고난 감각에 꾸준함까지, 전문가감', '머리와 손이 함께 돌아가는 재능형'],
      ['배운 것을 꾸준히 굳히면 무기가 돼요', '한 분야를 깊게 파면 두각을 보여요', '감각은 있는데 실전 연습이 보약'],
      ['재능은 늦게 피어도 끈기로 이기는 형', '한 가지 도구를 깊게 익히면 달라져요', '자격·기술 하나를 확실히 잡으면 힘이 돼요']
    ],
    love: [
      ['인연이 자연스레 따르는 매력, 고백에 좋아요', '머물게 하는 애정운, 표현할수록 깊어져요', '만남과 결혼 모두 좋은 흐름이에요'],
      ['천천히 알아가는 사이에서 오래가는 인연', '마음만 앞서지 않으면 안정된 관계', '솔직한 표현이 관계를 키워요'],
      ['서두르지 말고 한 사람을 깊게 보세요', '감정 소비를 줄이면 귀한 인연이 와요', '일과 사랑의 균형, 한 박자 여유를 가져요']
    ],
    human: [
      ['사람 덕이 많아 어디서든 환영받아요', '내 편이 많아지는 시기 — 인맥이 재산이에요', '주변의 도움이 곧 기회로 돌아와요'],
      ['한두 명의 진심 인연을 귀하게 여기세요', '손해 볼 줄 알면 관계가 오래가요', '조직·모임의 중간에서 빛나요'],
      ['관계의 기대를 조금만 낮추면 편해져요', '말 한마디의 온도를 높이면 인연이 붙어요', '혼자와 함께의 균형이 필요해요']
    ],
    health: [
      ['오행이 고루 잡혀 회복력이 좋은 체질', '체력이 탄탄 — 규칙적인 운동이 잘 맞아요', '몸과 마음의 균형, 컨디션이 잘 받쳐줘요'],
      ['수면과 식사를 일정하게 하면 컨디션 좋아요', '과로만 피하면 큰 탈 없이 지나가요', '스트레칭과 산책이 보약이에요'],
      ['과로·수면 부족 조심 — 검진 한 번 챙기세요', '야식·카페인·무리한 다이어트는 독이에요', '휴식을 캘린더에 먼저 적어 두세요']
    ],
    dflow: [
      ['대운이 밀어주는 시기 — 크게 벌일 때예요', '흐름이 활짝 열려 있어요', '용신이 받쳐 주는 상승 곡선'],
      ['무난한 흐름 — 기반을 다지기 좋아요', '오르내림이 있지만 회복이 빨라요', '기본을 지키면 결실이 와요'],
      ['눌리는 구간 — 실력을 쌓고 다음을 준비', '지키고 버티면 다음 상승기가 열려요', '무리한 확장보다 내실을 다질 때예요']
    ]
  };

  function vtCategories(ctx, ch, st, yong, dw, ageNow, pr, sins, goldNow, goldBand, spread) {
    var key = ctx.a + '|' + (ctx.h || '') + '|' + (ctx.gender || '') + '|vt';
    var ep = st.p, etot = st.total || 1, i;
    var es = [0, 0, 0, 0, 0];
    for (i = 0; i < 5; i++) es[i] = ep[i] / etot * 100;
    var maxEl = 0, minEl = 0;
    for (i = 1; i < 5; i++) { if (ep[i] > ep[maxEl]) maxEl = i; if (ep[i] < ep[minEl]) minEl = i; }
    var r = pr.relShare;
    function has(n) { return vtHas(sins, n); }

    /* 💰 재물 */
    var wShare = r[2], wEl = yong.idx.wealth;
    var money = 65 + clamp(wShare * 0.9, 0, 22) + vtFit(wEl, yong) * 0.75 + vtJit(key + 'money', 4);
    if (st.ratio >= 53) money += 3; else if (st.ratio < 44 && wShare > 22) money -= 6;
    money = clamp(Math.round(money), 58, 96);
    var mWhy = '';
    if (wEl === yong.yong) mWhy = '용신과 맞물려 돈의 길이 활짝 — 굴릴수록 커져요';
    else if (wShare >= 25 && st.ratio >= 50) mWhy = '재성 풍부 — 벌 줄 알고 지킬 줄 아는 재물복';
    else if (wShare >= 25) mWhy = '재성은 많지만 체력이 관건 — 지출 통제가 열쇠';
    else if (wShare < 9) mWhy = '재성은 얇아도 기술·자격으로 버는 쪽이 강해요';
    var mTier = vtTier(money, 84, 75);
    var mText = mWhy || vtPick(VT_CAT_TEXT.money[mTier], key + 'm');

    /* 💼 직업·사업 */
    var oShare = r[3], xShare = r[1];
    var work = 59 + clamp(oShare * 0.95, 0, 19) + clamp(xShare * 0.4, 0, 8) + vtFit(yong.idx.officer, yong) * 0.7 + vtJit(key + 'work', 4);
    if (st.ratio >= 55) work += 4; else if (st.ratio < 42) work -= 2;
    work = clamp(Math.round(work), 58, 96);
    var wkWhy = '';
    if (oShare >= 25 && st.ratio >= 50) wkWhy = '관성 탄탄 — 조직·책임의 자리에서 인정받아요';
    else if (oShare >= 25) wkWhy = '관성은 많지만 압박에 지치기 쉬워 — 실무·내 사업 쪽';
    else if (oShare < 9 && work < 80) wkWhy = '관성은 얇아도 내 방식대로 크는 쪽이 맞아요';
    else if (xShare >= 24) wkWhy = '식상이 살아 기획·영업·표현에서 힘이 나요';
    var wkTier = vtTier(work, 84, 75);
    var wkText = wkWhy || vtPick(VT_CAT_TEXT.work[wkTier], key + 'w');

    /* 🧠 재능 */
    var talent = 54 + clamp(xShare * 0.7, 0, 15) + clamp(r[4] * 0.4, 0, 7) + vtJit(key + 'talent', 4);
    if (has('문창귀인')) talent += 6;
    if (has('화개살')) talent += 4;
    if (has('도화살')) talent += 2;
    talent = clamp(Math.round(talent), 58, 97);
    var tWhy = '';
    if (has('문창귀인') && talent >= 78) tWhy = '문창귀인 — 글·말·기획으로 성과를 내는 재능';
    else if (has('화개살') && talent >= 78) tWhy = '화개가 살아 혼자 깊이 파는 분야에서 빛나요';
    else if (xShare >= 25) tWhy = '식상이 넘쳐 표현·창작·연구 에너지가 강해요';
    else if (has('문창귀인')) tWhy = '문창귀인은 있으나 연습이 보약 — 글·말을 꾸준히';
    var tTier = vtTier(talent, 84, 75);
    var tText = tWhy || vtPick(VT_CAT_TEXT.talent[tTier], key + 't');

    /* ❤️ 애정 */
    var targetRel = ctx.gender === 'F' ? 3 : 2;
    var aEl = targetRel === 3 ? yong.idx.officer : yong.idx.wealth;
    var aShare = r[targetRel];
    var love = 60 + clamp(aShare * 1.0, 0, 17) + vtFit(aEl, yong) * 0.5 + vtJit(key + 'love', 4);
    if (has('도화살')) love += 6;
    if (has('홍염살')) love += 5;
    if (has('천을귀인')) love += 2;
    love = clamp(Math.round(love), 58, 96);
    var lWhy = '';
    if (has('도화살') && has('홍염살')) lWhy = '도화·홍염이 함께 — 사람을 끄는 매력이 두 배';
    else if (has('도화살')) lWhy = '도화살의 매력 — 관심이 자연스레 따르는 사주';
    else if (has('홍염살')) lWhy = '홍염살의 감성 — 분위기와 진심으로 끌어당겨요';
    else if (aShare >= 24) lWhy = '이성 인연이 풍부 — 인기가 많은 사주';
    else if (aShare < 8) lWhy = '인연은 적어도 한 사람에게 깊어지는 형';
    var lTier = vtTier(love, 84, 75);
    var lText = lWhy || vtPick(VT_CAT_TEXT.love[lTier], key + 'l');

    /* 🤝 인간관계 */
    var human = 54 + clamp(r[0] * 0.75, 0, 14) + clamp(r[4] * 0.4, 0, 7) + vtFit(yong.idx.self, yong) * 0.4 + vtJit(key + 'human', 4);
    if (has('천을귀인')) human += 7;
    if (has('도화살')) human += 3;
    if (has('문창귀인')) human += 2;
    human = clamp(Math.round(human), 58, 96);
    var hWhy = '';
    if (has('천을귀인')) hWhy = '천을귀인 — 위기마다 손을 건네는 귀인이 와요';
    else if (r[0] >= 24) hWhy = '비겁이 강해 동료·친구 인연이 넓어요';
    else if (r[4] >= 24) hWhy = '인성이 깊어 윗사람·스승의 후원이 따라요';
    else if (r[0] < 8) hWhy = '소수의 깊은 인연이 더 맞는 형';
    var hTier = vtTier(human, 84, 75);
    var hText = hWhy || vtPick(VT_CAT_TEXT.human[hTier], key + 'h');

    /* 🌿 건강관리 */
    var maxSh = es[maxEl], minSh = es[minEl];
    var health = 90 - clamp((maxSh - 20) * 0.75, 0, 15) - clamp((20 - minSh) * 0.45, 0, 9) + vtFit(yong.yong, yong) * 0.5 + vtJit(key + 'health', 4);
    if (st.ratio >= 62) health -= 2; else if (st.ratio < 38) health -= 4;
    health = clamp(Math.round(health), 58, 96);
    var heWhy = '';
    if (maxSh <= 26 && minSh >= 12) heWhy = '오행이 고루 잡혀 회복력이 좋은 체질';
    else if (maxSh >= 34) heWhy = EL_S[maxEl] + ' 기운 편중 — 생활 리듬을 고르게';
    else if (minSh <= 4) heWhy = EL_S[minEl] + ' 기운 부족 — 식습관·휴식으로 보충';
    else if (st.ratio >= 62) heWhy = '기운은 넘치지만 과신이 탈 — 과로 주의';
    else if (st.ratio < 38) heWhy = '기운이 여린 편 — 과로보다 회복이 먼저';
    var heTier = vtTier(health, 84, 75);
    var heText = heWhy || vtPick(VT_CAT_TEXT.health[heTier], key + 'he');

    /* 🍀 대운 흐름 */
    var curDw = dwAt(dw, ageNow);
    var fut = dw.list.filter(function (p) { return p.age1 >= ageNow && p.k !== curDw.k; }).sort(function (a, b) { return a.age0 - b.age0; });
    var n1 = fut[0] || curDw, n2 = fut[1] || n1;
    var dwRaw = curDw.score * 0.42 + n1.score * 0.26 + n2.score * 0.12 + dw.best.score * 0.20;
    var dflow = clamp(Math.round(77 + (dwRaw - 70.8) * 1.15 + vtJit(key + 'dw', 3)), 60, 96);
    var dfWhy = '';
    if (goldNow) dfWhy = '지금이 황금기 — 흐름을 타면 크게 트여요';
    else if (goldBand && goldBand.a0 > ageNow) dfWhy = '황금기는 늦게 온다 — 늦게 크게 트이는 형';
    else if (spread <= 4) dfWhy = '기복 적고 고른 인생 곡선';
    var dfTier = vtTier(dflow, 84, 75);
    var dfText = dfWhy || vtPick(VT_CAT_TEXT.dflow[dfTier], key + 'df');

    var cats = [
      { k: 'money', ic: '💰', label: '재물', score: money, text: mText },
      { k: 'work', ic: '💼', label: '직업·사업', score: work, text: wkText },
      { k: 'talent', ic: '🧠', label: '재능', score: talent, text: tText },
      { k: 'love', ic: '❤️', label: '애정', score: love, text: lText },
      { k: 'human', ic: '🤝', label: '인간관계', score: human, text: hText },
      { k: 'health', ic: '🌿', label: '건강관리', score: health, text: heText },
      { k: 'dflow', ic: '🍀', label: '대운 흐름', score: dflow, text: dfText }
    ];
    var raw = money * 0.17 + work * 0.17 + talent * 0.15 + love * 0.12 + human * 0.12 + health * 0.12 + dflow * 0.15;
    return { cats: cats, raw: raw, maxSh: maxSh, minSh: minSh, maxEl: maxEl, minEl: minEl, es: es };
  }

  var VT_STEM_TING = [
    '한 번 세운 원칙은 끝까지 가는 고집. 남들이 ‘유연하게 가자’고 해도 속으로는 ‘내가 맞다’고 참아 온 적 많죠.',
    '부탁을 거절하지 못해 남의 짐을 대신 들고, 정작 내 필요는 뒤로 미뤄 둔 적이 많아요.',
    '기분이 얼굴에 그대로 써요. 좋을 땐 폭발적이지만, 서운한 건 말끝에 티가 나서 손해를 봐요.',
    '겉은 조용한데 속은 누구보다 예민해요. 남들은 모르는 생각을 혼자 밤새 곱씹곤 하죠.',
    '내가 아니면 안 된다는 책임감에 뭐든 떠맡아요. 도와달라는 한마디가 제일 어렵죠.',
    '다 챙겨 놓고 혼자 뒤에서 한숨 쉬어요. 드러내지 않고 속으로 삭이는 스타일.',
    '맺고 끊는 칼 같은 판단. 다만 그 단호함이 가끔 가까운 사람에게 상처가 돼요.',
    '작은 흠까지 눈에 들어와 완성도를 높이는 대신, 스스로를 남보다 더 혹독하게 채찍질해요.',
    '생각이 바다처럼 넓어 계획이 계속 커져요. 시작은 거창한데 마무리가 늦어질 때가 있어요.',
    '눈치가 빨라 상대 기분을 먼저 읽어요. 그래서 하고 싶은 말을 끝까지 삼킨 적이 많아요.'
  ];
  var VT_SS_TING = {
    '비견': '혼자 하는 게 편해서 ‘같이 하자’는 말이 부담스러워요. 고집이 아니라 내 페이스를 지키려는 마음인 걸 주변은 잘 몰라요.',
    '겁재': '경쟁이 붙으면 물러서지 못해요. 이기고 나서도 마음이 허전할 때가 있죠.',
    '식신': '내 자식 같은 결과물엔 누구보다 엄격해요. 잘 만들어 놓고도 ‘이 정도로 만족하나’ 하고 한숨 쉬곤 하죠.',
    '상관': '머리가 칼처럼 좋아 문제를 먼저 찾아내요. 그런데 ‘그래서 네가 뭘 했는데?’ 소리가 들릴까 봐 식은땀 나는 순간이 있어요.',
    '편재': '눈에 들어오는 기회가 많아 이것저것 벌여요. 그러다 수습이 몰려오는 밤이 한두 번이 아니죠.',
    '정재': '안정을 위해 참고 버티는 게 습관이 됐어요. 남들이 모르는 지출 걱정을 혼자 해 왔을지도 몰라요.',
    '편관': '긴장의 끈을 잘 못 놓아요. 쉬어도 쉬는 것 같지 않고, 스트레스를 몸이 먼저 받아요.',
    '정관': '‘남들은 잘하는데 나는…’ 하고 남과 비교하는 마음이 은근히 있어요. 체면 때문에 힘든 것도 말하지 않죠.',
    '편인': '생각이 많아 시작 전에 머리로 세 번 접는 경우가 있어요. 완벽해서 놓치면 아쉬움 가득.',
    '정인': '도와주는 사람이 있어도 ‘민폐 아닐까’ 하고 먼저 사양해요. 베푸는 건 잘해도 받는 건 서툴죠.'
  };
  var VT_WEAK_EL_TING = [
    '목(木)이 얇아 시작하는 힘이 약해요. 마음은 앞서는데 ‘첫발’을 떼는 데 시간이 걸리죠.',
    '화(火)가 부족해 속마음을 표현하는 게 서툴러요. 좋다고 느껴도 표정이 무덤덤해 오해받아요.',
    '토(土)가 약해 ‘한 곳에 뿌리내리기’가 어려워요. 새 일이 눈에 들어오면 기존 것을 놓치고 싶어지죠.',
    '금(金)이 부족해 ‘아니면 아니’라고 칼같이 자르는 게 힘들어요. 미련 때문에 뒤끝이 길어지기도 해요.',
    '수(水)가 메마른 탓에 휴식·여유가 부족해요. 쉬는 날에도 머리가 일을 놓지 않아요.'
  ];
  var VT_DOM_EL_TING = [
    '목(木)이 넘쳐 고집과 확장욕이 앞서요. 여러 가지를 한꺼번에 벌리다 지쳐요.',
    '화(火)가 넘쳐 감정 기복·조급함이 올라와요. 한 박자 참는 게 보약이에요.',
    '토(土)가 넘쳐 걱정·집착이 커요. 안 해도 될 고민을 혼자 끌어안아요.',
    '금(金)이 넘쳐 날카로움·완벽주의가 과해져요. 자신과 남에게 칼집 없는 말을 던지기 쉬워요.',
    '수(水)가 넘쳐 생각이 꼬리에 꼬리를 물어요. 결정을 미루다 기회를 흘려보낸 적 있죠.'
  ];
  var VT_STR_TING = {
    '신강': '기운이 강해서 ‘나 혼자 해낼 수 있다’는 자부심이 크죠. 주변 조언을 ‘잔소리’로 들을 때 손해를 봐요.',
    '중화신강': '강한데 균형도 잡혀 있어 잘 풀리면 오만해지기 쉬워요. ‘이번엔 다를 수도’라는 겸손이 열쇠.',
    '중화': '어느 쪽으로도 기울지 않아 ‘내 것이 뭐지?’ 하고 정체성을 고민해 본 적 있을 거예요.',
    '중화신약': '균형은 잡혔는데 기운이 조금 여려서 결단을 남에게 미루는 일이 생겨요.',
    '신약': '기운이 부드럽고 섬세해 남의 말에 상처받기 쉬워요. ‘내가 너무 예민한가’ 하며 자책하죠.'
  };
  var VT_SINSAL_TING = {
    '도화살': '도화살이 있어 눈에 잘 띄어요. 다만 인기만 좇다가 ‘이게 사랑인가?’ 헷갈릴 때가 있어요.',
    '역마살': '역마살 때문에 한곳에 있으면 답답해요. 안정을 구해 놓고 마음은 다시 떠나 있죠.',
    '화개살': '화개살이 있어 혼자만의 시간이 없으면 숨이 막혀요. 남들이 ‘왜 저래’ 하는 생각이 깊어요.',
    '천을귀인': '천을귀인이 있어 위기 때 도와주는 사람이 나타나요. 다만 그 고마움을 당연하게 여길 때 귀인이 멀어져요.',
    '문창귀인': '문창귀인이 있어 말·글솜씨가 있으면서도 발표·시험 전에 유독 긴장해요.',
    '홍염살': '홍염살이 있어 매력과 감성이 넘치지만, 감정이 예민해 좋아하는 사람 앞에서 더 서투르죠.',
    '양인살': '양인살이 있어 추진력이 칼처럼 날카로워요. 화가 나면 참지 못하고 벼락같이 쏘아붙여요.',
    '백호대살': '백호대살이 있어 한번 폭발하면 주변이 놀랄 만큼 강해요. 그 기세를 일과 건강으로 돌려야 해요.',
    '괴강살': '괴강살이 있어 남에게 기대기보다 혼자 해결해요. 그 독한 자립심이 때론 외로움으로 돌아오죠.'
  };
  var VT_YONG_TING = [
    '목(木) 기운이 필요한 사주라 ‘새 시작·배움·성장’이 보약이에요. 사람과 모임, 아침이 운을 열어 줘요.',
    '화(火) 기운이 필요한 사주라 표현과 햇볕이 보약이에요. 속에 담아 두기보다 밖으로 꺼내야 운이 열려요.',
    '토(土) 기운이 필요한 사주라 뿌리·안정·정리된 공간이 보약이에요. 식사·수면을 규칙적으로 하면 흐름이 바뀌어요.',
    '금(金) 기운이 필요한 사주라 결단·정리·규칙이 보약이에요. 끌고 가는 일을 딱 자르는 연습이 개운이에요.',
    '수(水) 기운이 필요한 사주라 충분한 잠과 유연함이 보약이에요. 밤잠을 줄이면 그만큼 운이 메마르게 느껴질 거예요.'
  ];
  function vtTingList(ch, st, yong, pr, sins, key) {
    var ep = st.p, etot = st.total || 1, i;
    var es = [0, 0, 0, 0, 0];
    for (i = 0; i < 5; i++) es[i] = ep[i] / etot * 100;
    var maxEl = 0, minEl = 0;
    for (i = 1; i < 5; i++) { if (ep[i] > ep[maxEl]) maxEl = i; if (ep[i] < ep[minEl]) minEl = i; }
    var c = [];
    function push(kind, id, w, text) { if (text) c.push({ kind: kind, id: id, w: w + (hash(key + '|' + id) % 500), text: text }); }
    push('stem', 'stem', 900, VT_STEM_TING[ch.dayStem]);
    push('ss', 'ss1', 820, VT_SS_TING[pr.top]);
    push('el', 'weak', 770, VT_WEAK_EL_TING[minEl]);
    push('str', 'str', 720, VT_STR_TING[st.type]);
    if (pr.ssShare[pr.second] >= 6) push('ss', 'ss2', 620, VT_SS_TING[pr.second]);
    if (es[maxEl] >= 26) push('el', 'dom', 650, VT_DOM_EL_TING[maxEl]);
    push('yong', 'yong', 560, VT_YONG_TING[yong.yong]);
    sins.forEach(function (s) { if (VT_SINSAL_TING[s.name]) push('sin', 'sin_' + s.name, 680, VT_SINSAL_TING[s.name]); });
    if (pr.ssShare[pr.third] >= 5 && pr.third !== pr.top && pr.third !== pr.second) push('ss', 'ss3', 420, VT_SS_TING[pr.third]);
    c.sort(function (a, b) { return b.w - a.w; });
    var out = [], sinN = 0, ssN = 0;
    for (i = 0; i < c.length && out.length < 7; i++) {
      if (c[i].kind === 'sin') { if (sinN >= 2) continue; sinN++; }
      if (c[i].kind === 'ss') { if (ssN >= 2) continue; ssN++; }
      out.push(c[i]);
    }
    return out;
  }

  var VT_WEAPON_SS = { '비견': '자기주관', '겁재': '승부욕', '식신': '표현력', '상관': '재치·언변', '편재': '사업감각', '정재': '현실감각', '편관': '돌파력', '정관': '신뢰·명예', '편인': '직관·전문성', '정인': '학습·포용' };
  var VT_WEAPON_EL = ['성장·기획', '열정·표현', '안정·중재', '결단·정리', '지혜·유연'];
  var VT_WEAPON_SIN = { '도화살': '매력', '역마살': '활동력', '화개살': '집중력', '천을귀인': '귀인복', '문창귀인': '문재', '홍염살': '감성', '양인살': '추진력', '백호대살': '폭발력', '괴강살': '카리스마' };
  var VT_TRAP_STR = { '신강': '독주·과신', '중화신강': '오만', '중화': '우유부단', '중화신약': '미루는 버릇', '신약': '눈치·자책' };
  var VT_TRAP_WEAK = ['시작이 느림', '표현 부족', '뿌리 약함', '끝맺음 약함', '휴식 부족'];
  var VT_TRAP_DOM = ['일 벌리기', '조급함·기복', '걱정·집착', '날카로움', '생각 과다'];
  var VT_TRAP_GI = ['충동 확장', '감정 소비', '정체·답답', '완벽 집착', '우유부단'];
  var VT_TRAP_LOWREL = ['남 눈치', '표현을 참음', '현실 감각 부족', '절제·규율 약함', '휴식·배움 소홀'];
  function vtWeaponsTraps(st, yong, pr, sins, maxEl, minEl) {
    var has = function (n) { return vtHas(sins, n); };
    var wl = [];
    function wadd(x) { if (x && wl.indexOf(x) < 0 && wl.length < 3) wl.push(x); }
    wadd(VT_WEAPON_SS[pr.top]);
    wadd(VT_WEAPON_EL[maxEl]);
    wadd(VT_WEAPON_SS[pr.second]);
    ['천을귀인', '문창귀인', '도화살', '화개살', '역마살', '양인살'].forEach(function (n) { if (has(n)) wadd(VT_WEAPON_SIN[n]); });
    wadd(VT_WEAPON_EL[yong.yong]);
    var tl = [];
    function tadd(x) { if (x && tl.indexOf(x) < 0 && tl.length < 3) tl.push(x); }
    tadd(VT_TRAP_STR[st.type]);
    tadd(VT_TRAP_WEAK[minEl]);
    if (pr.maxSh >= 26) tadd(VT_TRAP_DOM[maxEl]); else tadd(VT_TRAP_GI[yong.gi]);
    var lowRel = 0, i;
    for (i = 1; i < 5; i++) if (pr.relShare[i] < pr.relShare[lowRel]) lowRel = i;
    tadd(VT_TRAP_LOWREL[lowRel]);
    return { weapons: wl, traps: tl };
  }

  var VT_YEARS = [{ y: 2027, s: 3, b: 7 }, { y: 2028, s: 4, b: 8 }, { y: 2029, s: 5, b: 9 }, { y: 2030, s: 6, b: 10 }];
  var VT_YEAR_TXT = {
    '비견': ['내 이름을 걸고 독립·독자 노선을 밀기 좋은 해. 새 간판·새 프로젝트에 도전하세요.', '내 페이스를 지키되 동업·공동 지출은 비율부터 정하세요.', '경쟁심이 과하면 내 편을 잃어요. 단독 승부는 한 박자 미루세요.'],
    '겁재': ['경쟁에서 이기고 실력이 남는 해. 동료를 가리면 크게 벌어요.', '들어오는 돈보다 나가는 돈을 먼저 점검하세요.', '빌려주기·보증·충동 지출 금지. 사람을 가려야 재물이 지켜져요.'],
    '식신': ['만들어 둔 재능이 소득으로 꽃피는 해. 결과물을 세상에 보여 주세요.', '하나씩 끝내고 공유하면 기회가 붙어요.', '느긋함이 게으름이 되지 않게 마감을 정해 두세요.'],
    '상관': ['틀을 깨는 기획·홍보·창업이 통하는 해. 말과 아이디어가 돈이 돼요.', '제안은 좋지만 말이 앞서지 않게 한 박자 늦추세요.', '윗사람·고객과 말다툼 조심. 계약서가 말보다 안전해요.'],
    '편재': ['새 시장·새 거래가 열리는 해. 기회를 잡는 눈이 빛나요.', '작게 시험하고 키우세요. 잃어도 되는 금액을 먼저 정하세요.', '과욕과 분산이 화를 불러요. 큰 베팅은 쉬어 가세요.'],
    '정재': ['수입이 차곡차곡 쌓이고 실물 자산이 단단해지는 해.', '고정 지출을 정리하고 수입의 일부를 자동 저축하세요.', '지키는 데 급급하면 기회가 지나가요. 한 번 더 보세요.'],
    '편관': ['책임이 커지는 만큼 실력이 남는 해. 승부처가 와도 흔들리지 않아요.', '압박 속에서도 우선순위 하나만 잡고 밀고 가세요.', '과로·스트레스·건강 경고. 큰 결정은 한 사람의 조언을 더 들으세요.'],
    '정관': ['승진·합격·인정이 따르는 해. 공식 석상에서 정면승부하세요.', '규율과 서류, 계약 확인에서 이기는 해예요.', '체면·형식에 매이기 쉬워요. 내 실속을 먼저 챙기세요.'],
    '편인': ['직관이 예리해지는 해. 공부·자격·새 전문성으로 갈아타기 좋아요.', '아이디어는 노트에 적고, 실행은 하루 하나만 옮기세요.', '생각만 많아지고 실행이 늦어요. 몸을 먼저 움직이세요.'],
    '정인': ['배움·자격·귀인의 도움이 따르는 해. 시험·면접·발표에 좋아요.', '선배·스승의 조언이 길을 밝혀 줘요. 문서를 꼼꼼히 챙기세요.', '도움을 기다리다 미루는 습관이 들 수 있어요. 먼저 손을 내밀세요.']
  };
  function vtYears(ch, yong, key) {
    return VT_YEARS.map(function (Y) {
      var ss = sipsung(ch.dayStem, Y.s), eS = Math.floor(Y.s / 2), eB = BEL[Y.b], adj = 0;
      if (yong.yong === eS) adj += 8; else if (yong.hui === eS) adj += 4; else if (yong.gi === eS) adj -= 8;
      if (yong.yong === eB) adj += 8; else if (yong.hui === eB) adj += 4; else if (yong.gi === eB) adj -= 8;
      var score = clamp(Math.round(SS_BASE[ss] + adj + 5 + vtJit(key + 'yr' + Y.y, 4)), 48, 96);
      var tier = vtTier(score, 78, 67);
      return { y: Y.y, s: Y.s, b: Y.b, ss: ss, score: score, tier: tier, gz: STEM[Y.s] + BR[Y.b], gzH: STEM_H[Y.s] + BR_H[Y.b], text: VT_YEAR_TXT[ss][tier] };
    });
  }

  var VT_SS_TODO = {
    '비견': '내 이름으로 독립·새 판 벌이기', '겁재': '동료와 선의의 경쟁 붙이기', '식신': '만든 결과물을 세상에 공개하기', '상관': '틀을 바꾸는 제안을 글로 남기기',
    '편재': '작은 돈으로 새 시장 시험하기', '정재': '수입 10% 자동 저축 시작하기', '편관': '체력·건강 검진부터 챙기기', '정관': '자격·계약·서류를 정면으로 챙기기',
    '편인': '전문 자격·공부로 무기 만들기', '정인': '스승·멘토에게 배움을 요청하기'
  };
  var VT_STEM_QUOTE = [
    '뿌리 깊은 나무는 바람에 꺾이지 않습니다. 때가 오면 당신은 숲이 됩니다.',
    '유연한 풀은 거센 바람도 이깁니다. 부드러움이 당신의 가장 단단한 힘입니다.',
    '해는 구름 뒤에서도 언제나 빛납니다. 당신은 이기는 자리에 태어난 사람입니다.',
    '한 점 촛불이 어둠을 밝히듯, 작은 성실이 결국 큰 길을 만듭니다.',
    '우뚝 선 산은 쉽게 움직이지 않아도, 그 자리로 사람을 품습니다.',
    '기름진 밭은 때를 만나 반드시 결실을 냅니다. 지금 쌓는 것이 다음 계절의 곡식입니다.',
    '단단한 쇠일수록 오래 벼린 뒤에야 진짜 검의 빛이 납니다. 당신의 때는 반드시 옵니다.',
    '흙 속 보석은 빛을 감춘 만큼, 꺼내는 순간 세상이 놀랄 만큼 빛납니다.',
    '큰 강은 굽어 흘러도 결국 바다에 닿습니다. 방향만 잃지 않으면 당신이 이깁니다.',
    '이슬이 모여 강이 되고 강물이 바다를 채웁니다. 작은 꾸준함이 당신의 가장 큰 무기입니다.'
  ];
  var VT_FLOW_LEAD = {
    now: '지금이 당신의 계절이다 — ', rise: '기다림은 준비다 — ',
    steady: '흔들리지 않는 것이 가장 강하다 — ', reborn: '다시 오르는 사람이 결국 가장 높이 선다 — '
  };

  function secFinalSummary(ctx, ch, st, yong, dw) {
    var t = todayObj(), tDate = { y: t.y, m: t.m, d: t.d };
    var ageNow = ageAtDate(ch, tDate), krAge = t.y - ch.o.y + 1;
    var ti = dayIdx(tDate), tgS = ti % 10, tgB = ti % 12;
    var rel = todayRel(ch), tScore = todayReportScore(ctx);
    var bands = buildFinalBands(dw, ageNow), i;
    var bestScore = -1, worstScore = 999, curBand = null;
    bands.forEach(function (b) {
      if (b.score > bestScore) bestScore = b.score;
      if (b.score < worstScore) worstScore = b.score;
      if (b.cur) curBand = b;
    });
    bands.forEach(function (b) {
      b.best = (b.score === bestScore);
      b.worst = (b.score === worstScore);
      var bd = finalBandBadge(b);
      b.badge = bd[0]; b.badgeCls = bd[1];
    });
    var future = bands.filter(function (b) { return b.a1 >= ageNow; });
    if (!future.length) future = [bands[bands.length - 1]];
    var goldBand = future.slice().sort(function (a, b) { return b.score - a.score || a.a0 - b.a0; })[0];
    var cautionBand = future.slice().sort(function (a, b) { return a.score - b.score || a.a0 - b.a0; })[0];
    var goldDw = bandPeakDw(goldBand, ageNow), cautionDw = bandCautionDw(cautionBand, ageNow);
    if (goldDw.k === cautionDw.k && future.length > 1) {
      var rest = dw.list.filter(function (p) { return p.age1 >= ageNow; });
      if (rest.length > 1) {
        goldDw = rest.slice().sort(function (a, b) { return b.score - a.score; })[0];
        cautionDw = rest.slice().sort(function (a, b) { return a.score - b.score; })[0];
        goldBand = bands.filter(function (b) { return goldDw.age0 >= b.a0 && goldDw.age0 <= b.a1; })[0] || goldBand;
        cautionBand = bands.filter(function (b) { return cautionDw.age0 >= b.a0 && cautionDw.age0 <= b.a1; })[0] || cautionBand;
      }
    }
    var goldNow = goldBand.cur, cautionNow = cautionBand.cur;
    if (cautionBand && cautionDw && cautionBand !== goldBand && !cautionBand.best && cautionDw.score <= 66) {
      cautionBand.badge = (cautionDw.score <= 55) ? '주의·인내기' : '인내기';
      cautionBand.badgeCls = 'g-care';
    }
    if (cautionBand) cautionBand.care = true;

    /* 오늘의 운세 한 줄 */
    var tier = tScore >= 80 ? '매우 좋은 흐름' : tScore >= 70 ? '순조로운 흐름' : tScore >= 60 ? '무난한 흐름' : tScore >= 50 ? '균형을 다져야 할 흐름' : '한 박자 쉬어 가야 할 흐름';

    /* 최종 종합 결론 */
    var todayPart = '오늘의 운세는 ' + tScore + '점의 ' + tier + '(' + FINAL_REL[rel] + ' 기운)';
    var chartPart = stName(ch.dayStem) + ' 일간의 ' + st.type + ' 사주(자당 ' + st.ratio + '%)로 용신은 ' + EL[yong.yong] + ' 기운이며, ' + FINAL_STRENGTH_LINE[st.type];
    var area = FINAL_AREA[goldDw.ss];
    var cautionLead = (cautionDw.score >= 68) ? '만 슬기롭게 넘기시면' : '만 잘 버티며 기반을 다지시면';
    var cautionWord = dwBandWord(cautionDw);
    var cautionFull = cautionWord + '의 ' + gzOf(cautionDw) + '(' + cautionDw.ss + ') 대운(' + cautionDw.age0 + '~' + cautionDw.age1 + '세)';
    var goldFull = goldBand.label + '(' + goldDw.age0 + '~' + goldDw.age1 + '세)의 ' + gzOf(goldDw) + '(' + goldDw.ss + ') 대운';
    var cPref = cautionNow ? '지금 지나고 있는 ' : '앞으로 다가올 ';
    var conclusion;
    if (goldBand === cautionBand || goldDw.k === cautionDw.k) {
      conclusion = todayPart + '이지만, ' + chartPart + ' ' + (goldNow ? '지금 지나고 있는 ' : '종합적으로 보았을 때 ') + goldFull + '에서 ' + area + ' 영역으로 가장 크게 성취할 운세입니다.';
    } else if (goldNow) {
      conclusion = todayPart + '이지만, ' + chartPart + ' 지금 지나고 있는 ' + goldFull + '이 가장 크게 트이는 황금기이고, ' + cPref + cautionFull + cautionLead + ' ' + area + ' 영역에서 크게 성취할 운세입니다.';
    } else {
      conclusion = todayPart + '이지만, ' + chartPart + ' ' + cPref + cautionFull + cautionLead + ', 종합적으로 보았을 때 ' + goldFull + '에서 ' + area + ' 영역으로 가장 크게 성취할 운세입니다.';
    }

    /* 최종 등급 · 키워드 */
    var bandAvg = Math.round(bands.reduce(function (s, b) { return s + b.score; }, 0) / bands.length);
    var overall = Math.round(goldBand.score * 0.45 + goldDw.score * 0.15 + bandAvg * 0.25 + tScore * 0.15);
    var spread = bestScore - worstScore;
    var kw;
    if (spread <= 4) kw = '고른 흐름 · 안정 성장형';
    else if (goldNow) kw = '지금이 황금기 · ' + (yong.strong ? '주도 개척형' : '지혜 협력형');
    else if (goldBand.a0 > ageNow) kw = '인내 후 대성 · ' + (yong.strong ? '후반 도약형' : '지혜 결실형');
    else kw = '경험을 딛고 다시 오르는 형';

    /* ── 총운 리포트: 점수표 · 별명 · 뜨끔 7 · 무기/함정 · 승부처 ── */
    var key = ctx.a + '|' + (ctx.h || '') + '|' + (ctx.gender || '') + '|vt';
    var prSs = vtProfile(ch), sins = sinsal(ch);
    var catsRes = vtCategories(ctx, ch, st, yong, dw, ageNow, prSs, sins, goldNow, goldBand, spread);
    var cats = catsRes.cats;
    var maxEl = catsRes.maxEl, minEl = catsRes.minEl, maxSh = catsRes.maxSh, minSh = catsRes.minSh;
    var total = clamp(Math.round(81.5 + (catsRes.raw - 78) * 2.4 + vtJit(key + 'total', 2)), 64, 94);
    var grade = total >= 90 ? 'S+' : total >= 85 ? 'S' : total >= 78 ? 'A+' : total >= 71 ? 'A' : 'B+';

    /* 별명 한 줄: 일간 10천간 × 신강/신약 × 대운 흐름 */
    var vtFlow;
    if (spread <= 4) vtFlow = 'steady';
    else if (goldNow) vtFlow = 'now';
    else if (goldBand.a0 > ageNow) vtFlow = 'rise';
    else vtFlow = 'reborn';
    var strCls = (st.type === '신강' || st.type === '중화신강') ? 0 : (st.type === '신약') ? 2 : 1;
    var nickNoun = VT_NICK_NOUN[ch.dayStem][strCls];
    var nickMod = vtPick(VT_NICK_MOD[vtFlow], key + 'nm');
    var nickPhrase = vtPick(VT_NICK_PHRASE[vtFlow], key + 'np');
    var nick = '“' + nickMod + ' ' + nickNoun + '형: ' + nickPhrase + '”';

    var wt = vtWeaponsTraps(st, yong, { top: prSs.top, second: prSs.second, relShare: prSs.relShare, maxSh: maxSh }, sins, maxEl, minEl);
    var tings = vtTingList(ch, st, yong, prSs, sins, key);
    var years = vtYears(ch, yong, key);
    var bestY = years[0], cautY = years[0];
    years.forEach(function (x) { if (x.score > bestY.score) bestY = x; if (x.score < cautY.score) cautY = x; });

    /* 할 것 · 피할 것 · 행운 · 한마디 */
    var yg = ELEM_GUIDE[yong.yong], giG = ELEM_GUIDE[yong.gi];
    var h1 = yg.habit.split(',')[0].trim();
    var todos = [
      h1 + ' — 매일 작게라도 실천하는 개운 습관',
      '행운 색 ' + yg.color.split(' (')[0] + ' 소품을 곁들이기',
      bestY.y + '년(' + bestY.ss + ') — ' + VT_SS_TODO[bestY.ss]
    ];
    var avoids = [
      EL_S[yong.gi] + ' 기운 과다 — ' + giG.color.split(' (')[0] + ' 계열·' + giG.dir + ' 방향 장시간 체류',
      (function () {
        var m = { '신강': '혼자 결정하고 밀어붙이는 독주', '중화신강': '잘 풀릴 때 오만해지기', '중화': '결정을 미루는 우유부단', '중화신약': '중요한 일을 뒤로 미루는 버릇', '신약': '남 눈치 보며 자책하기' };
        return m[st.type] || '무리한 확장';
      })(),
      cautY.y + ' ' + cautY.gz + '년(' + cautY.score + '점) — ' + (cautY.score <= 62 ? '큰 베팅·보증·무리한 확장' : cautY.score <= 74 ? '지출 확대와 감정적 결정' : '기본과 건강을 소홀히 하기')
    ];
    var luckyLine = '색상 ' + yg.color.split(' (')[0] + ' · 방위 ' + yg.dir + ' · 숫자 ' + LUCKY_NUM[yong.yong][0] + '·' + LUCKY_NUM[yong.hui][1];
    var handi = (VT_FLOW_LEAD[vtFlow] || '') + VT_STEM_QUOTE[ch.dayStem];

    var h = '';
    h += '<div class="pr-sec pr-final" id="pr-final-summary">';
    h += '<div class="pr-final-kicker">TOTAL FORTUNE REPORT · 총운 리포트</div>';
    h += '<h3>⑦ 최종 종합 운세 결과 <span class="pr-tag gold">총운</span></h3>';
    h += '<p class="pr-final-age-line">만 ' + ageNow + '세(한국 나이 ' + krAge + '세) · 지금 ' + (curBand ? '<b>' + curBand.label + '</b>' : '구간') + ' 구간을 지나는 중</p>';

    /* 1. 총점 + 별명 */
    h += '<div class="pr-vt-hero"><div class="pr-vt-hero-top"><span class="pr-vt-hero-lb">🏆 총점</span><span class="pr-vt-hero-score"><b>' + total + '</b>점<em> / 100</em></span><span class="pr-vt-grade">' + grade + '</span></div>';
    h += '<div class="pr-vt-nick">' + esc(nick) + '</div>';
    h += '<div class="pr-vt-hero-sub">오늘 ' + STEM[tgS] + BR[tgB] + '일(' + STEM_H[tgS] + BR_H[tgB] + ') · ' + FINAL_REL[rel] + ' 기운 ' + tScore + '점 → 평생 흐름 종합</div>';
    h += '<div class="pr-vt-kw">🏅 ' + esc(kw) + '</div></div>';

    /* 2. 분야별 점수표 */
    h += '<div class="pr-vt-h">📊 분야별 점수표</div><div class="pr-vt-cats">';
    cats.forEach(function (c) {
      var tc = vtTier(c.score, 84, 75);
      h += '<div class="pr-vt-cat t' + tc + '"><div class="pr-vt-cat-top"><span class="lb">' + c.ic + ' ' + c.label + '</span><span class="mt"><i style="width:' + c.score + '%"></i></span><span class="sc">' + c.score + '<em>점</em></span></div>';
      h += '<p class="pr-vt-cat-tx">' + esc(c.text) + '</p></div>';
    });
    h += '</div>';

    /* 3. 뜨끔할 수 있는 7가지 */
    h += '<div class="pr-vt-h">😳 뜨끔할 수 있는 7가지</div><ol class="pr-vt-ting">';
    tings.forEach(function (x, i2) { h += '<li><b>' + (i2 + 1) + '</b><span>' + esc(x.text) + '</span></li>'; });
    h += '</ol>';

    /* 4. 최고 무기와 최대 함정 */
    h += '<div class="pr-vt-h">⚖️ 최고 무기와 최대 함정</div><div class="pr-vt-wt">';
    h += '<div class="pr-vt-wpn"><b>무기 <em>타고난 강점</em></b><div class="pr-vt-chips">' + wt.weapons.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div>';
    h += '<div class="pr-vt-trap"><b>함정 <em>놓치기 쉬운 약점</em></b><div class="pr-vt-chips">' + wt.traps.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div>';
    h += '</div>';

    /* 5. 앞으로의 승부처 2027~2030 + 연령대별 흐름 */
    h += '<div class="pr-vt-h">📅 앞으로의 승부처 <span>2027 · 2028 · 2029 · 2030년</span></div><div class="pr-vt-years">';
    years.forEach(function (yr) {
      var cls = 'pr-vt-year' + (yr === bestY ? ' best' : '') + (yr === cautY && bestY !== cautY ? ' care' : '');
      h += '<div class="' + cls + '"><div class="pr-vt-yh"><b class="yr">' + yr.y + '</b><span class="gz">' + yr.gz + '(' + yr.gzH + ') · ' + yr.ss + '</span><span class="sc">' + yr.score + '<em>점</em></span></div>';
      h += '<div class="pr-vt-ym"><i style="width:' + clamp(yr.score, 30, 96) + '%"></i></div>';
      h += '<p>' + esc(yr.text) + '</p></div>';
    });
    h += '</div><div class="pr-vt-ybest">🏅 최고의 해 <b>' + bestY.y + ' ' + bestY.gz + ' · ' + bestY.score + '점</b><span>⚠ 조심할 해 <b>' + cautY.y + ' ' + cautY.gz + ' · ' + cautY.score + '점</b></span></div>';

    h += '<div class="pr-vt-h sub">📈 연령대별 흐름</div><div class="pr-vt-ages">';
    bands.forEach(function (b) {
      var cls = 'pr-vt-age' + (b.cur ? ' cur' : '') + (b.best ? ' best' : '') + (b.worst && !b.best ? ' worst' : '');
      h += '<div class="' + cls + '"><span class="lb">' + b.label + (b.cur ? '<em>현재</em>' : '') + '</span>';
      h += '<span class="mt"><i style="width:' + clamp(b.score, 20, 96) + '%"></i></span>';
      h += '<span class="bd">' + (b.best ? '★황금기 ' : (b.care && !b.best ? '⚠주의 ' : '')) + b.badge + ' ' + b.score + '점</span></div>';
    });
    h += '</div>';

    /* 6. 최종 결론 + 한마디 */
    h += '<div class="pr-vt-h">✅ 최종 결론</div>';
    h += '<div class="pr-final-verdict"><div class="pr-final-verdict-k">최종 종합 결론</div><p class="pr-final-conclusion">' + esc(conclusion) + '</p></div>';
    h += '<div class="pr-vt-do ok"><div class="pr-vt-do-h">✔ 할 것</div><ul>' + todos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="pr-vt-do no"><div class="pr-vt-do-h">✘ 피할 것</div><ul>' + avoids.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="pr-vt-lucky"><b>🍀 행운 요소</b><span>' + esc(luckyLine) + '</span></div>';
    h += '<div class="pr-vt-one"><span>한마디</span><p>' + esc(handi) + '</p></div>';
    h += '<p class="pr-final-disc">' + esc('점수는 사주 해석을 보기 쉽게 매긴 것이니 재미와 참고용으로 보세요.') + ' 건강·투자 등 중요한 결정은 전문가와 상의하세요.</p>';
    h += '<button type="button" class="pr-final-share" data-pro-action="share">🔗 내 총운 리포트 공유하기</button>';
    h += '</div>';
    return h;
  }

  /* ───── 리포트 도구(인쇄·공유) — 전 기능 100% 무료 ───── */
  function proAdSlot(name) {
    return (typeof G.DAYLUCK_AD_SLOT === 'function') ? G.DAYLUCK_AD_SLOT(name, 'detail') : '';
  }
  function toolsBar() {
    return '<div class="pr-tools"><button type="button" data-pro-action="print">🖨 PDF 인쇄·저장</button><span class="pr-note" style="margin:0">정밀 리포트 전체를 깔끔한 인쇄용 문서로 저장합니다.</span></div>' +
      '<div class="pr-share"><p class="pr-share-msg">🎉 <b>완전 무료</b> · 공유하면 오늘의 운세도 함께 확인할 수 있어요.</p>' +
      '<div class="pr-share-btns"><button type="button" data-pro-action="share">🔗 공유하기</button></div></div>';
  }

  /* ───── 단건 리포트 (total/love/money/health/work) ───── */
  function buildSingle(ctx) {
    var ch = chartOf(ctx.a, ctx.h);
    var st = strength(ch), yong = yongshen(ch, st);
    var months = months2027(ch, yong);
    var dw = daewoon(ch, ctx.h, ctx.gender, yong);
    var tb = timeBlocks(ch, yong);
    var meta = ITEM_META[ctx.id] || ['정밀 사주 리포트', '정밀 사주 리포트'];
    var hText = (ctx.h !== '' && ctx.h != null) ? HOURS_L[Number(ctx.h)] : '태어난 시간 모름';
    var gText = ctx.gender === 'M' ? '남성' : ctx.gender === 'F' ? '여성' : '성별 미입력';
    var metaLine = '생년월일 ' + ctx.a + ' (양력) · ' + hText + ' · ' + gText + ' · 절기 보정 만세력' + (ctx.name ? ' · ' + esc(ctx.name) : '');
    var body = secSipsung(ch) + secStrength(ch, st, yong) + secMonths2027(ch, yong, months) + proAdSlot('monthly-2027-banner') + secDaewoon(ch, dw) + secToday(tb) + secFinalSummary(ctx, ch, st, yong, dw);
    return '<section class="pro" id="pro-report">' + heroHTML(meta[1], metaLine) + freePreviewSingle(ch, yong, st) + body + toolsBar() + '</section>';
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

  /* 25가지 일간 오행 조합 — 감정 · 애정 표현 관점 (ELEM_PAIR_25[나][상대], 0목 1화 2토 3금 4수) */
  var ELEM_PAIR_25 = [
    [
      '둘 다 목(木) — 곧게 뻗는 성장의 기운이 나란히 서 있습니다. 서로의 성장을 응원하되, 고집이 만나면 둘 다 굽히지 않으니 먼저 한 걸음 양보하는 쪽이 관계를 부드럽게 합니다.',
      '나의 목(木)이 상대의 화(火)를 지펴 주는 사이 — 내가 먼저 다가가고 표현할수록 상대의 애정이 밝게 타오릅니다. 다만 내가 지치지 않게 받는 것도 연습하세요.',
      '나의 목(木)이 상대의 토(土)를 파고드는 사이 — 내가 주도권을 쥐기 쉬우니, 상대의 페이스를 묻는 한마디가 관계를 편안하게 만듭니다.',
      '상대의 금(金)이 나의 목(木)을 다듬는 사이 — 상대의 지적이 성장의 가지치기가 되기도 하지만, 말이 날카로우면 상처가 되니 부드러운 말투를 약속하세요.',
      '상대의 수(水)가 나의 목(木)을 키워 주는 사이 — 상대 곁에서 마음이 자라고 기대고 싶어집니다. 고마움을 말로 자주 돌려주세요.'
    ],
    [
      '상대의 목(木)이 나의 화(火)를 키워 주는 사이 — 상대가 챙겨 줄수록 내 표현이 밝아집니다. 상대의 수고를 알아봐 주는 한마디를 잊지 마세요.',
      '둘 다 화(火) — 열정과 표현이 둘 다 뜨겁습니다. 신이 나면 즐겁지만 화가 날 때는 더 뜨거워지니, 불을 식히는 한 박자의 침묵을 규칙으로 정해 보세요.',
      '나의 화(火)가 상대의 토(土)를 데워 주는 사이 — 내 열정이 상대에게 안정과 결실을 줍니다. 다만 감정을 쏟아내기보다 상대의 속도를 기다려 주세요.',
      '나의 화(火)가 상대의 금(金)을 녹이는 사이 — 내 말이 상대에겐 강하게 들릴 수 있습니다. 칭찬 세 마디 뒤에 한 마디를 덧붙이는 화법이 좋습니다.',
      '상대의 수(水)가 나의 화(火)를 차분히 가라앉히는 사이 — 흥분할 때 상대의 한마디가 진정제가 됩니다. 다만 서운함을 쌓지 말고 그때그때 표현하세요.'
    ],
    [
      '상대의 목(木)이 나의 토(土)를 파고드는 사이 — 상대의 제안이 부담으로 느껴질 수 있습니다. 상대는 “왜 그런지”를 함께 설명하면 좋습니다.',
      '상대의 화(火)가 나의 토(土)를 따뜻하게 데워 주는 사이 — 상대의 열정이 나에게 활력을 줍니다. 고마움을 표현하고 함께 즐거운 일을 만들면 오래갑니다.',
      '둘 다 토(土) — 넓고 든든해 서로를 편안하게 합니다. 다만 변화를 꺼리는 기색이 겹치면 정체될 수 있으니, 한 달에 한 번은 새로운 시도를 함께 해 보세요.',
      '나의 토(土)가 상대의 금(金)을 빚어 주는 사이 — 내가 안정된 기반을 만들어 주면 상대의 결단력이 빛납니다. 다만 머리로만 이끌지 말고 마음을 표현하세요.',
      '나의 토(土)가 상대의 수(水)를 막는 사이 — 내가 중심을 잡으려다 상대의 감정이 고일 수 있습니다. 결론보다 상대의 감정을 먼저 들어 주세요.'
    ],
    [
      '나의 금(金)이 상대의 목(木)을 다듬는 사이 — 내 판단이 상대에겐 통제로 느껴질 수 있습니다. 상대의 의견을 먼저 묻는 습관을 들이세요.',
      '상대의 화(火)가 나의 금(金)을 녹이는 사이 — 상대의 열기가 내 원칙을 흔들 수 있지만, 한 걸음 유연해지는 쪽이 관계에 도움이 됩니다.',
      '상대의 토(土)가 나의 금(金)을 만들어 주는 사이 — 상대가 받쳐 줄 때 내 결단이 빛납니다. 무뚝뚝함 대신 감사를 말로 표현하세요.',
      '둘 다 금(金) — 단단하고 옳고 그름이 분명합니다. 원칙이 같으면 최강의 팀이지만, 둘 다 물러서지 않으면 날이 서니 “오늘은 여기까지” 규칙을 정하세요.',
      '나의 금(金)이 상대의 수(水)를 흐르게 하는 사이 — 내 결단과 정리가 상대의 감정에 흐름을 줍니다. 다만 상대의 감정을 재단하지 말고 흘려보내 주세요.'
    ],
    [
      '나의 수(水)가 상대의 목(木)을 키워 주는 사이 — 내 포용이 상대의 성장을 돕습니다. 다만 받기만 하는 관계가 되지 않게 바라는 바를 말하세요.',
      '나의 수(水)가 상대의 화(火)를 누르는 사이 — 내 차분함이 상대의 열정을 꺾지 않도록, 지적 대신 공감을 먼저 건네세요.',
      '상대의 토(土)가 나의 수(水)를 막는 사이 — 상대의 기준이 나를 답답하게 할 수 있습니다. 다르다는 것을 틀림으로 받지 않도록 대화를 규칙화하세요.',
      '상대의 금(金)이 나의 수(水)를 불려 주는 사이 — 상대의 단단함이 나에게 방향을 줍니다. 받는 만큼 고마움을 말로 표현하세요.',
      '둘 다 수(水) — 깊고 유연해 서로의 마음을 잘 읽습니다. 다만 둘 다 흐름에 맡기면 결정이 늦어지니, 기한을 정해 결정하는 습관이 좋습니다.'
    ]
  ];

  /* 일지(배우자 자리) 관계 — 생활 리듬 · 갈등 관점 */
  var BRANCH_DAY_TXT = {
    yukhap: '일지 육합 — 배우자 자리가 서로 끌어당깁니다. 함께 있으면 편안하고 생활 습관도 자연스럽게 맞아 갑니다. 다만 너무 붙어 있으면 각자의 시간을 잊지 마세요.',
    samhap: '일지 삼합 — 목표 지향이 비슷해 함께할 때 힘이 배로 납니다. 공동 계획을 세우면 관계가 단단해집니다.',
    chung: '일지 충 — 정반대의 생활 리듬이 끌림과 동시에 부딪힘을 만듭니다. 돈·집안일·시간 같은 생활 규칙을 글로 정해 두면 충돌이 크게 줄어듭니다.',
    hyeong: '일지 형 — 서로의 결점을 예민하게 건드리는 관계입니다. 지적할 일은 칭찬 세 마디 뒤에 한 마디로 꺼내세요.',
    pa: '일지 파 — 작은 오해가 서운함으로 쌓이기 쉽습니다. 사소할 때 바로 말하는 습관이 보약입니다.',
    hae: '일지 해 — 말하지 않아도 서운함이 스며들 수 있습니다. 짐작 대신 직접 확인하는 대화를 늘리세요.',
    same: '일지가 같은 지지 — 기질이 닮아 편안하지만 고집도 비슷합니다. 번갈아 양보하는 규칙을 정해 두세요.',
    none: '일지에 특별한 합충이 없습니다 — 관계의 리듬을 스스로 만들어 가는 짝입니다. 안 맞는 것이 아니라 기본에 충실하면 오래가는 타입입니다.'
  };

  /* 연지(띠) 관계 — 가족 · 사회 · 장기 미래 관점 */
  var BRANCH_YEAR_TXT = {
    yukhap: '띠 육합 — 함께 있으면 주변이 편안해하는 한 쌍입니다. 양가 가족과의 관계도 무난하고, 함께 만든 것을 오래 지키는 힘이 있습니다.',
    samhap: '띠 삼합 — 큰 목표를 함께 세울 때 시너지가 나는 짝입니다. 여행·사업·집 같은 장기 계획을 함께 세워 보세요.',
    chung: '띠 충 — 기본 성향이 정반대라 초반엔 낯설 수 있지만, 서로에게 없는 것을 배우게 돕니다. 고집 대결만 피하면 균형 잡힌 짝입니다.',
    wonjin: '띠 원진 — 사소한 말투에 서운함이 생기기 쉬운 관계입니다. “왜 그렇게 말했어?”보다 “어떻게 들렸어?”를 먼저 물어보세요.',
    hyeong: '띠 형 — 서로의 생활 기준이 부딪히기 쉽지만, 규칙을 세우면 단단해집니다.',
    pa: '띠 파 — 오래 가면 권태가 올 수 있어 주기적인 새로움이 필요합니다. 기념일과 짧은 여행을 계획해 보세요.',
    hae: '띠 해 — 겉으로는 괜찮지만 속으로 서운함이 쌓일 수 있는 관계입니다. 표현을 조금 더 자주 하세요.',
    same: '같은 띠 — 공감대가 커서 말이 잘 통합니다. 다만 같은 고집이 부딪치지 않게 한 템포 쉬어 가세요.',
    none: '연지에 특별한 합충이 없는 무난한 띠 조합입니다 — 각자의 개성을 살리며 함께 만들어 가는 짝입니다.'
  };

  /* ⑨ 총 결과 조합용 짧은 키워드 (네 가지 축: 오행 · 일간 · 일지 · 띠) */
  var E_SHORT = ['같은 오행 — 나란히 가는 동반자', '상생 — 내가 상대를 채워 줌', '상극 — 내가 상대를 이끎', '상극 — 상대가 나를 이끎', '상생 — 상대가 나를 채워 줌'];
  var DAY_SHORT = ['동료처럼 통하는 케미', '내가 표현하고 이끄는 케미', '현실을 함께 꾸리는 케미', '긴장 속에서 크는 케미', '받쳐 주고 배우는 케미'];
  var D_SHORT = { yukhap: '육합 — 서로 끌어당김', samhap: '삼합 — 함께할 때 힘이 배로', chung: '충 — 끌림 속 부딪힘', hyeong: '형 — 예민한 잔소리 주의', pa: '파 — 서운함이 쌓이기 쉬움', hae: '해 — 말 안 하면 서운함', same: '같은 지지 — 닮은 고집', none: '무난 — 만들어 가는 리듬' };
  var Y_SHORT = { yukhap: '육합 — 주변도 편안한 짝', samhap: '삼합 — 장기 계획에 강함', chung: '상충 — 정반대가 주는 배움', wonjin: '원진 — 말투에 서운함 주의', hyeong: '형 — 서운한 기준 충돌', pa: '파 — 새로움이 필요한 짝', hae: '해 — 표현이 보약', same: '같은 띠 — 공감대 큼', none: '무난 — 개성 존중' };
  var KEEP_ONE = {
    '재물': '한 달에 한 번, 둘이 함께 쓰는 돈 항목을 적어 확인하기',
    '결혼': '집안일과 역할을 미리 글로 나눠 두기',
    '연애': '일주일에 한 번, 고마웠던 순간을 말로 꺼내기',
    '소통': '화가 날 때는 1시간 뒤에 다시 이야기하기'
  };

  /* 관계 유형별 연애 화법 — {A}=나, {B}=상대 ([나→상대, 상대→나]) */
  var COMM_STYLE = [
    ['{A}는 {B}에게 “같이 정하자”고 물을 때 마음이 열립니다. {B}는 결론만 말하기보다 함께 고민을 나누면 좋습니다.',
     '{B}는 {A}에게 먼저 속마음을 꺼내면 편안해지고, {A}는 {B}의 속도를 재촉하지 않는 것이 좋습니다.'],
    ['{A}가 먼저 다가가고 표현할수록 {B}의 마음이 열립니다. {B}는 받은 마음을 고마움으로 돌려주세요.',
     '{B}는 {A}의 재능과 아이디어를 구체적으로 칭찬해 주면 관계가 빨리 가까워집니다.'],
    ['{A}는 {B}에게 일과 돈 이야기를 구체적으로 나누면 신뢰가 생깁니다. 결정에는 이유를 한 줄 덧붙이세요.',
     '{B}는 {A}의 현실감각을 믿고 맡기되, 마음 이야기도 함께 꺼내면 좋습니다.'],
    ['{A}는 {B}의 기준과 방향을 먼저 물어보세요. {B}는 지적 대신 부탁으로 말하면 관계가 부드러워집니다.',
     '{B}는 {A}에게 기대하는 바를 구체적으로 말하고, {A}는 그 기대를 존중하는 태도를 보여 주세요.'],
    ['{A}는 {B}의 조언을 기분 좋게 받아들이고, {B}는 {A}의 자율을 인정해 주면 서로 편안합니다.',
     '{B}는 {A}에게 먼저 마음을 열면 {A}도 부드러워집니다. {A}는 베푸는 만큼 감사도 말로 받으세요.']
  ];

  /* 이름 뒤 조사(은/는, 이/가 …) 받침에 맞게 고르기 */
  function hasBatchim(s) {
    if (!s) return false;
    var c = s.charCodeAt(s.length - 1);
    if (c < 44032 || c > 55203) return false;
    return (c - 44032) % 28 !== 0;
  }
  function josa(s, pair) {
    var p = pair.split('/');
    return s + (hasBatchim(String(s)) ? p[0] : p[1]);
  }
  function fillNames(tpl, A, B) {
    return tpl
      .replace(/\{A\}\s*는/g, josa(A, '은/는'))
      .replace(/\{A\}\s*가/g, josa(A, '이/가'))
      .replace(/\{A\}\s*을/g, josa(A, '을/를'))
      .replace(/\{A\}/g, A)
      .replace(/\{B\}\s*는/g, josa(B, '은/는'))
      .replace(/\{B\}\s*가/g, josa(B, '이/가'))
      .replace(/\{B\}\s*을/g, josa(B, '을/를'))
      .replace(/\{B\}/g, B);
  }

  /* 이름 소리 오행(초성 기준) — index.html 의 이름 풀이와 같은 배속 */
  var NAME_CHO = [0, 0, 1, 1, 1, 1, 4, 4, 4, 3, 3, 2, 3, 3, 3, 0, 1, 4, 2];
  var NAME_NOTE = ['각(角)', '치(徵)', '궁(宮)', '상(商)', '우(羽)'];
  function nameSound(name) {
    var L = [];
    for (var i = 0; i < name.length; i++) {
      var c = name.charCodeAt(i);
      if (c >= 44032 && c <= 55203) {
        var idx = Math.floor((c - 44032) / 588);
        L.push({ ch: name[i], e: NAME_CHO[idx] });
      }
    }
    return L;
  }
  function nameFlowText(L) {
    if (L.length < 2) return '';
    var good = 0, bad = 0, pairs = [];
    for (var i = 0; i < L.length - 1; i++) {
      var d = mod(L[i + 1].e - L[i].e, 5);
      if (d === 0) pairs.push(L[i].ch + '→' + L[i + 1].ch + ' 같은 ' + EL_S[L[i].e]);
      else if (d === 1 || d === 4) { good++; pairs.push(L[i].ch + '→' + L[i + 1].ch + ' ' + EL_S[L[i].e] + '·' + EL_S[L[i + 1].e] + ' 상생'); }
      else { bad++; pairs.push(L[i].ch + '→' + L[i + 1].ch + ' ' + EL_S[L[i].e] + '·' + EL_S[L[i + 1].e] + ' 상극'); }
    }
    var verdict = good > bad ? '소리의 흐름이 서로 살리는 쪽이라 부를수록 편안한 이름입니다.' : bad > good ? '힘 있는 상극 배열로 주관이 또렷한 이름입니다.' : '생과 극이 고루 섞여 안정과 개성이 함께 있는 이름입니다.';
    return pairs.join(', ') + ' — ' + verdict;
  }

  function buildMatch(ctx) {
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
    var keys = ['재물', '결혼', '연애', '소통'], best = keys[0], worst = keys[0];
    keys.forEach(function (k) { if (sc[k] > sc[best]) best = k; if (sc[k] < sc[worst]) worst = k; });
    var avg = Math.round((sc['재물'] + sc['결혼'] + sc['연애'] + sc['소통']) / 4);
    var total = clamp(Math.round(avg * 0.65 + comp * 0.35), 30, 98);

    /* 이름과 호칭 */
    var nameA = (ctx.name || '').trim() || '나';
    var nameB = (ctx.pname || '').trim() || '상대방';
    var lblA = nameA === '나' ? '나' : nameA + '님';
    var lblB = nameB === '상대방' ? '상대방' : nameB + '님';
    var dA = nameA === '나' ? '나' : esc(nameA);
    var dB = nameB === '상대방' ? '상대방' : esc(nameB);

    /* 관계 판정 */
    var dSame = A.dayBranch === B.dayBranch, dYuk = isYukhap(A.dayBranch, B.dayBranch), dSam = isSamhap(A.dayBranch, B.dayBranch);
    var dChung = mod(A.dayBranch - B.dayBranch, 12) === 6, dHyeong = isHyeong(A.dayBranch, B.dayBranch);
    var dPa = isPa(A.dayBranch, B.dayBranch), dHae = isHae(A.dayBranch, B.dayBranch);
    var dKey = dChung ? 'chung' : dHae ? 'hae' : dHyeong ? 'hyeong' : dPa ? 'pa' : dSam ? 'samhap' : dYuk ? 'yukhap' : dSame ? 'same' : 'none';
    var dLabels = [];
    if (dYuk) dLabels.push('육합'); if (dSam) dLabels.push('삼합'); if (dChung) dLabels.push('충(沖)');
    if (dHyeong) dLabels.push('형(刑)'); if (dPa) dLabels.push('파(破)'); if (dHae) dLabels.push('해(害)');
    if (dSame) dLabels.push('같은 지지'); if (!dLabels.length) dLabels.push('특별한 합충 없음');

    var ya = A.P[0][2], yb = B.P[0][2];
    var ySame = ya === yb, yYuk = isYukhap(ya, yb), ySam = isSamhap(ya, yb);
    var yChung = mod(ya - yb, 12) === 6, yHyeong = isHyeong(ya, yb), yPa = isPa(ya, yb), yHae = isHae(ya, yb);
    var yWonjin = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]].some(function (p) { return (p[0] === ya && p[1] === yb) || (p[1] === ya && p[0] === yb); });
    var yKey = yChung ? 'chung' : yWonjin ? 'wonjin' : yHae ? 'hae' : yHyeong ? 'hyeong' : yPa ? 'pa' : ySam ? 'samhap' : yYuk ? 'yukhap' : ySame ? 'same' : 'none';
    var yLabels = [];
    if (yYuk) yLabels.push('육합'); if (ySam) yLabels.push('삼합'); if (yChung) yLabels.push('상충(相沖)'); if (yWonjin) yLabels.push('원진(怨嗔)');
    if (yHyeong) yLabels.push('형(刑)'); if (yPa) yLabels.push('파(破)'); if (yHae) yLabels.push('해(害)');
    if (ySame) yLabels.push('같은 띠'); if (!yLabels.length) yLabels.push('특별한 합충 없음');

    var eA = Math.floor(A.dayStem / 2), eB = Math.floor(B.dayStem / 2);
    var hText = (ctx.h !== '' && ctx.h != null) ? HOURS_L[Number(ctx.h)] : '태어난 시간 모름';
    var gText = ctx.gender === 'M' ? '남성' : ctx.gender === 'F' ? '여성' : '성별 미입력';
    var metaLine = (nameA === '나' ? '나' : dA) + ' ' + ctx.a + (ctx.h !== '' && ctx.h != null ? ' (' + hText + ')' : '') + ' · ' + (nameB === '상대방' ? '상대방' : dB) + ' ' + ctx.b + ' · ' + gText + ' · 절기 보정 만세력';
    var title = lblA + ' ♥ ' + lblB + '의 궁합 리포트';

    var h = '<section class="pro" id="pro-report">' + heroHTML(title, metaLine);

    /* ① 두 사람 한눈에 + 종합 점수 */
    h += '<div class="pr-sec"><h3>① 두 사람 한눈에 <span class="pr-tag">기본</span></h3>';
    h += '<div class="pr-tablewrap"><table class="pr-table"><tr><th></th><th>' + dA + '</th><th>' + dB + '</th></tr>';
    h += '<tr><td class="rowh">생년월일</td><td>' + ctx.a + '</td><td>' + ctx.b + '</td></tr>';
    h += '<tr><td class="rowh">일주</td><td><b>' + stName(A.dayStem) + ' ' + brName(A.dayBranch) + '</b></td><td><b>' + stName(B.dayStem) + ' ' + brName(B.dayBranch) + '</b></td></tr>';
    h += '<tr><td class="rowh">일간</td><td><b>' + EL[eA] + '</b> · ' + stA.type + '</td><td><b>' + EL[eB] + '</b> · ' + stB.type + '</td></tr>';
    h += '<tr><td class="rowh">띠 · 별자리</td><td>' + ANI[animalOf(A.o)] + '띠 · ' + zA[0] + '</td><td>' + ANI[animalOf(B.o)] + '띠 · ' + zB[0] + '</td></tr>';
    h += '<tr><td class="rowh">일간 기질</td><td style="font-size:10.5px">' + DAY_BRIEF[A.dayStem] + '</td><td style="font-size:10.5px">' + DAY_BRIEF[B.dayStem] + '</td></tr></table></div>';
    h += '<div class="pr-bar" style="margin-top:10px"><span>종합 궁합 · ' + compatTexts(total) + '</span><span class="track"><i class="fill" style="width:' + total + '%"></i></span><b>' + total + '</b></div>';
    h += '<p class="pr-note">' + (lblA === '나' ? '나와 ' : lblA + '과 ') + lblB + '의 종합 궁합은 <b>' + total + '점(' + compatTexts(total) + ')</b>입니다. 두 사람의 네 가지 조합과 세부 점수는 아래에서 하나씩 풀어 드립니다.</p></div>';

    /* ② 일간 오행 25조합 — 감정 · 애정 표현 */
    h += '<div class="pr-sec"><h3>② 일간(천간) 오행 조합 — 감정·애정 표현 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0">' + dA + '의 일간은 <b>' + stName(A.dayStem) + '(' + EL[eA] + ')</b>, ' + dB + '의 일간은 <b>' + stName(B.dayStem) + '(' + EL[eB] + ')</b>입니다. ' + dA + '에게 ' + josa(dB, '은/는') + ' <b>' + sipsung(A.dayStem, B.dayStem) + '</b>, ' + dB + '에게 ' + josa(dA, '은/는') + ' <b>' + sipsung(B.dayStem, A.dayStem) + '</b>의 관계예요.</p>';
    h += '<p class="pr-note">' + ELEM_PAIR_25[eA][eB] + '</p>';
    h += '<p class="pr-note"><b style="color:#f5f3f4">연애 화법</b> — ' + fillNames(COMM_STYLE[relAB][0], dA, dB) + '</p>';
    h += '<p class="pr-note">' + fillNames(COMM_STYLE[relAB][1], dA, dB) + '</p></div>';

    /* ③ 일지 — 생활 리듬 · 갈등 */
    h += '<div class="pr-sec"><h3>③ 배우자 자리(일지) — 합·충·형·파·해 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0">' + dA + '의 일지 <b>' + BR[A.dayBranch] + '</b> ↔ ' + dB + '의 일지 <b>' + BR[B.dayBranch] + '</b> — <b>' + dLabels.join(' · ') + '</b></p>';
    h += '<p class="pr-note">' + BRANCH_DAY_TXT[dKey] + '</p></div>';

    /* ④ 연지(띠) · 별자리 — 가족 · 장기 미래 */
    h += '<div class="pr-sec"><h3>④ 띠(연지)·별자리 — 삼합·육합·충·원진 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0">' + ANI[animalOf(A.o)] + '띠(' + BR[ya] + ') ↔ ' + ANI[animalOf(B.o)] + '띠(' + BR[yb] + ') — <b>' + yLabels.join(' · ') + '</b></p>';
    h += '<p class="pr-note">' + BRANCH_YEAR_TXT[yKey] + '</p>';
    h += '<p class="pr-note">별자리: ' + zA[0] + '(' + zA[2] + ') ↔ ' + zB[0] + '(' + zB[2] + ') — <b>' + (zGood ? '리듬이 잘 맞아 편안한 배합' : '속도가 달라 서로의 방식을 배워 가는 배합') + '</b>. ' + (zGood ? '여행과 새로운 경험을 함께하면 기억이 오래 남습니다.' : '각자 좋아하는 것을 존중해 주면 오히려 시야가 넓어집니다.') + '</p></div>';

    /* ⑤ 오행 보완도 — 금전 · 생활 */
    h += '<div class="pr-sec"><h3>⑤ 오행 보완도 — 서로 채워 주는 기운 <span class="pr-tag gold">정밀</span></h3>';
    h += '<div class="pr-bar"><span>오행 보완도</span><span class="track"><i class="fill" style="width:' + comp + '%"></i></span><b>' + comp + '%</b></div>';
    h += '<div class="pr-chips" style="margin-top:8px">' + EL_S.map(function (nm2, i) {
      return '<span class="pr-chip">' + nm2 + ' ' + dA + ' ' + Math.round(sA[i] * 100) + '% · ' + dB + ' ' + Math.round(sB[i] * 100) + '%</span>';
    }).join('') + '</div>';
    var balTxt;
    if (comp >= 80) balTxt = '서로 부족한 오행을 알맞게 채워 주는 편입니다. 함께 살림을 꾸릴 때 소비와 저축의 균형이 잘 잡히고, 한쪽이 새는 곳을 다른 쪽이 메워 줍니다.';
    else if (comp >= 65) balTxt = '보완이 어느 정도 되는 편입니다. 내가 강한 분야는 상대가 채워 주니, 큰 지출만 함께 의논해도 살림이 안정됩니다.';
    else if (comp >= 50) balTxt = '서로의 빈 오행이 겹치는 부분이 있습니다. 금전 관리는 규칙이 필요하니 수입·지출을 함께 적어 보세요.';
    else balTxt = '오행 보완이 적은 편이라 재물 감각이 비슷해 함께 과소비하거나 함께 위축되기 쉽습니다. 자동저축처럼 기계화된 규칙이 안전합니다.';
    h += '<p class="pr-note">' + balTxt + '</p>';
    h += '<p class="pr-note">' + josa(dA, '이/가') + ' 부족한 기운 중 ' + josa(dB, '이/가') + ' 채워 주는 것: <b>' + (fillNamesA.length ? fillNamesA.join(', ') : '없음(이미 균형)') + '</b> · ' + josa(dB, '이/가') + ' 부족한 기운 중 ' + josa(dA, '이/가') + ' 채워 주는 것: <b>' + (fillNamesB.length ? fillNamesB.join(', ') : '없음(이미 균형)') + '</b></p>';
    h += '<p class="pr-note">나를 돕는 기운(자당) 비율은 ' + dA + ' <b>' + stA.ratio + '%(' + stA.type + ')</b> · ' + dB + ' <b>' + stB.ratio + '%(' + stB.type + ')</b> — ' + (stA.ratio >= 50 && stB.ratio >= 50 ? '둘 다 기운이 있어 주도권을 나누는 규칙이 필요합니다.' : stA.ratio < 50 && stB.ratio < 50 ? '둘 다 부드러워 서로를 의지하는 힘이 강합니다.' : '기운이 넉넉한 쪽이 부드러운 쪽을 받쳐 주는 짝입니다.') + '</p></div>';

    /* ⑥ 4영역 궁합 점수 */
    h += '<div class="pr-sec"><h3>⑥ 4영역 궁합 점수 <span class="pr-tag gold">정밀</span></h3>';
    keys.forEach(function (k) {
      h += '<div class="pr-bar"><span>' + k + ' · ' + compatTexts(sc[k]) + '</span><span class="track"><i class="fill" style="width:' + sc[k] + '%"></i></span><b>' + sc[k] + '</b></div>';
      var idx = sc[k] >= 72 ? 0 : sc[k] >= 58 ? 1 : 2;
      h += '<p class="pr-note">' + AREA_TEXT[k][idx] + '</p>';
    });
    h += '</div>';

    /* ⑦ 이름 · 생일 맞춤 조언 */
    var LA = nameA === '나' ? [] : nameSound(nameA);
    var LB = nameB === '상대방' ? [] : nameSound(nameB);
    h += '<div class="pr-sec"><h3>⑦ 이름·생일 맞춤 조언 <span class="pr-tag gold">맞춤</span></h3>';
    if (LA.length >= 2) {
      var domA = [0, 0, 0, 0, 0]; LA.forEach(function (x) { domA[x.e]++; });
      h += '<p class="pr-note" style="margin-top:0"><b style="color:#f5f3f4">' + dA + '의 이름 소리</b> — ' + LA.map(function (x) { return x.ch + '(' + EL_S[x.e] + ')'; }).join(' · ') + '. ' + nameFlowText(LA) + '</p>';
    } else {
      h += '<p class="pr-note" style="margin-top:0"><b style="color:#f5f3f4">' + dA + '의 이름</b> — 이름을 입력하지 않으셨어요. 이름을 넣으면 초성 소리 오행까지 맞춰 드립니다. 대신 생일로 보면 ' + dA + '의 태어난 달 기운은 <b>' + EL[mainEl(A.P[1][2])] + '</b>입니다.</p>';
    }
    if (LB.length >= 2) {
      h += '<p class="pr-note"><b style="color:#f5f3f4">' + dB + '의 이름 소리</b> — ' + LB.map(function (x) { return x.ch + '(' + EL_S[x.e] + ')'; }).join(' · ') + '. ' + nameFlowText(LB) + '</p>';
    } else {
      h += '<p class="pr-note"><b style="color:#f5f3f4">' + dB + '의 이름</b> — 이름을 입력하지 않으셨어요. 이름을 넣으면 초성 소리 오행까지 맞춰 드립니다. 대신 생일로 보면 ' + dB + '의 태어난 달 기운은 <b>' + EL[mainEl(B.P[1][2])] + '</b>입니다.</p>';
    }
    if (LA.length >= 2 && LB.length >= 2) {
      var lastA = LA[LA.length - 1].e, firstB = LB[0].e, firstA = LA[0].e, lastB = LB[LB.length - 1].e;
      var dName = mod(firstB - lastA, 5);
      var nameRel = dName === 0 ? '같은 기운으로 이어져 닮은 매력이 통합니다' : (dName === 1 || dName === 4) ? '서로 살리는 상생으로 이어져 부르는 소리부터 편안합니다' : '서로 누르는 상극으로 이어져 자극적이지만 조율이 필요합니다';
      h += '<p class="pr-note">두 이름을 나란히 부르면 ' + dA + '의 끝소리 ' + EL_S[lastA] + ' ↔ ' + dB + '의 첫소리 ' + EL_S[firstB] + ' — <b>' + nameRel + '</b>. ' + dA + '의 첫소리 ' + josa(EL_S[firstA], '과/와') + ' ' + dB + '의 끝소리 ' + josa(EL_S[lastB], '은/는') + ' ' + ((mod(lastB - firstA, 5) === 1 || mod(lastB - firstA, 5) === 4) ? '서로를 살려 주는 배열' : '서로 다른 결이라 각자 개성이 또렷한 배열') + '입니다.</p>';
    }
    h += '<p class="pr-note"><b style="color:#f5f3f4">' + dA + ' 맞춤 한마디</b> — 용신은 ' + EL[yA.yong] + '. ' + dA + '의 색은 ' + ELEM_GUIDE[yA.yong].color.split(' ')[0] + ', 함께 있으면 좋은 방향은 ' + ELEM_GUIDE[yA.yong].dir + ' 방향이며, 지치기 쉬운 때는 ' + EL_S[yA.gi] + ' 기운이 강한 곳을 피하세요.</p>';
    h += '<p class="pr-note"><b style="color:#f5f3f4">' + dB + ' 맞춤 한마디</b> — 용신은 ' + EL[yB.yong] + '. ' + dB + '의 색은 ' + ELEM_GUIDE[yB.yong].color.split(' ')[0] + ', 함께 있으면 좋은 방향은 ' + ELEM_GUIDE[yB.yong].dir + ' 방향이며, 지치기 쉬운 때는 ' + EL_S[yB.gi] + ' 기운이 강한 곳을 피하세요.</p></div>';

    /* ⑧ 갈등 해결 규칙 · 데이트·협업 */
    h += '<div class="pr-sec"><h3>⑧ 갈등 해결 규칙 · 잘 맞는 데이트·협업 <span class="pr-tag gold">정밀</span></h3>';
    h += '<p class="pr-note" style="margin-top:0"><b style="color:#f5f3f4">' + dA + ' · ' + dB + '의 갈등 해결 3원칙</b></p><ul style="padding-left:18px;margin:4px 0;font-size:12px;line-height:1.65;color:var(--sub)">';
    CONFLICT_RULES[relAB].forEach(function (r) { h += '<li>' + r + '</li>'; });
    h += '</ul><p class="pr-note"><b style="color:#f5f3f4">잘 맞는 데이트·협업</b> — ' + DATE_COOP[relAB][0] + ' ' + DATE_COOP[relAB][1] + '</p></div>';

    /* ⑨ 총 결과 조합 — 4축 요약 카드 */
    h += '<div class="pr-sec" id="pr-total-combo"><h3>⑨ 총 결과 조합 <span class="pr-tag gold">총정리</span></h3>';
    h += '<div class="pr-tablewrap"><table class="pr-table pr-combo-table"><tr><th>축</th><th>조합</th><th>한눈에</th></tr>';
    h += '<tr><td class="rowh">오행 조합</td><td>' + EL_S[eA] + ' ↔ ' + EL_S[eB] + '<br>보완도 ' + comp + '%</td><td>' + E_SHORT[relAB] + '</td></tr>';
    h += '<tr><td class="rowh">일간 조합</td><td>' + stName(A.dayStem) + ' ↔ ' + stName(B.dayStem) + '</td><td>' + DAY_SHORT[relAB] + '</td></tr>';
    h += '<tr><td class="rowh">일지 조합</td><td>' + BR[A.dayBranch] + ' ↔ ' + BR[B.dayBranch] + '<br>' + dLabels.join(' · ') + '</td><td>' + D_SHORT[dKey] + '</td></tr>';
    h += '<tr><td class="rowh">띠 조합</td><td>' + ANI[animalOf(A.o)] + '띠 ↔ ' + ANI[animalOf(B.o)] + '띠<br>' + yLabels.join(' · ') + '</td><td>' + Y_SHORT[yKey] + '</td></tr>';
    h += '</table></div>';
    h += '<div class="pr-combo-score"><div><span class="pr-combo-num">' + total + '</span><em>점 · ' + compatTexts(total) + '</em></div>' +
      '<div class="pr-combo-tags"><b>' + dA + ' ♥ ' + dB + '</b><span>관계 키워드</span></div></div>';
    h += '<div class="pr-chips" style="margin-top:8px">' +
      '<span class="pr-chip on">' + esc(E_SHORT[relAB].split(' — ')[0]) + '</span>' +
      '<span class="pr-chip on">' + esc(DAY_SHORT[relAB].split(' — ')[0]) + '</span>' +
      '<span class="pr-chip on">' + esc(D_SHORT[dKey].split(' — ')[0]) + '</span>' +
      '<span class="pr-chip on">' + esc(Y_SHORT[yKey].split(' — ')[0]) + '</span></div>';
    h += '<p class="pr-note"><b style="color:#ffd479">총 결과 조합 한 줄 평</b> — “' + esc(E_SHORT[relAB].split(' — ')[0]) + ' · ' + esc(DAY_SHORT[relAB].split(' — ')[0]) + ' · ' + esc(D_SHORT[dKey].split(' — ')[0]) + ' · ' + esc(Y_SHORT[yKey].split(' — ')[0]) + '” 네 가지를 모으면 <b>' + total + '점(' + compatTexts(total) + ')</b>! ' + lblA + ' ♥ ' + lblB + ' — 가장 잘 맞는 쪽은 <b>' + best + ' ' + sc[best] + '점</b>, 조율이 필요한 쪽은 <b>' + worst + ' ' + sc[worst] + '점</b>이라 이 영역을 먼저 챙기면 관계가 한결 편안해집니다.</p>';
    h += '<div class="pr-combo-keep"><b>✅ 지금 꼭 지킬 1가지</b><p>' + dA + ' · ' + dB + ' — ' + KEEP_ONE[worst] + '</p></div>';
    h += '</div>';

    h += toolsBar() + '</section>';
    return h;
  }

  /* ════════════════════════════════════════════════════════
     7. 네이버 로그인 (선택) · 공유하기 · 안내 모달
     ════════════════════════════════════════════════════════ */
  function naverLogin() {
    var cfg = G.NAVER_LOGIN_CONFIG || {};
    if (!cfg.NAVER_CLIENT_ID) {
      showModal('네이버 로그인 연동 준비 중입니다',
        '<p>네이버 로그인 연동 준비 중입니다.<br>지금은 로그인 없이도 <b>모든 풀이를 무료로</b> 바로 이용할 수 있어요.</p>' +
        '<p class="pr-paynote">네이버 개발자센터에서 Client ID를 발급받아 <code>hw-naver-auth</code> 설정의 NAVER_CLIENT_ID 한 줄만 채우면 로그인이 연결됩니다.</p>');
      return;
    }
    var url = (cfg.AUTH_URL || 'https://nid.naver.com/oauth2.0/authorize') +
      '?response_type=code&client_id=' + encodeURIComponent(cfg.NAVER_CLIENT_ID) +
      '&redirect_uri=' + encodeURIComponent(cfg.CALLBACK_URL || 'https://dayluck.net/auth/callback') +
      '&state=' + encodeURIComponent(cfg.STATE || 'dayluck_login');
    try { G.location.href = url; } catch (e) { }
  }
  function shareReport() {
    var url = 'https://dayluck.net/';
    var title = '홍월 사주 · DayLuck — 완전 무료 사주·운세';
    var text = '생년월일 하나로 오늘의 운세·정밀 사주·궁합까지 전부 무료! 오늘의 운세도 함께 확인해 보세요.';
    try {
      if (G.navigator && typeof G.navigator.share === 'function') {
        G.navigator.share({ title: title, text: text, url: url }).catch(function () { });
        return;
      }
    } catch (e) { }
    function copyFallback() {
      try {
        if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
          G.navigator.clipboard.writeText(url).then(function () {
            showModal('공유하기', '<p>링크가 복사되었습니다!<br><b>' + url + '</b></p><p class="pr-paynote">친구에게 붙여넣어 공유하면 오늘의 운세도 함께 확인할 수 있어요.</p>');
          }, function () { showSimpleCopy(); });
          return;
        }
      } catch (e) { }
      showSimpleCopy();
    }
    function showSimpleCopy() {
      showModal('공유하기', '<p>아래 주소를 복사해 친구에게 보내 주세요.<br><b>' + url + '</b></p><p class="pr-paynote">공유하면 오늘의 운세도 함께 확인할 수 있어요.</p>');
    }
    copyFallback();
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
     8. 상태 · 이벤트 (전 기능 무료 — 잠금/결제 상태 없음)
     ════════════════════════════════════════════════════════ */
  var state = { container: null, ctx: null, key: '' };
  function reportKey(ctx) { return [ctx.id, ctx.a, ctx.b || '', ctx.h || ''].join('|'); }

  function render() {
    if (!state.container || !state.ctx) return;
    state.container.innerHTML = (state.ctx.id === 'match') ? buildMatch(state.ctx) : buildSingle(state.ctx);
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') {
      try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { }
    }
  }
  function mount(container, ctx) {
    state.container = container; state.ctx = ctx; state.key = reportKey(ctx);
    if (container && !container._proBound) {
      container._proBound = true;
      container.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('[data-pro-action]') : null;
        if (!b) return;
        var act = b.getAttribute('data-pro-action');
        if (act === 'print') printReport();
        else if (act === 'share') shareReport();
        else if (act === 'naver-login') naverLogin();
      });
    }
    render();
  }
  function printReport() {
    setTimeout(function () { try { window.print(); } catch (e) { } }, 80);
  }

  /* ════════════════════════════════════════════════════════
     9. 공개 API
     ════════════════════════════════════════════════════════ */
  G.SajuPro = {
    version: '2.0',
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
    printReport: printReport,
    shareReport: shareReport,
    naverLogin: naverLogin,
    showModal: showModal,
    _state: state
  };
})();
