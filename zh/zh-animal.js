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
    { id: 'husky', name: '西伯利亞哈士奇', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: '銳利眼神的深處，藏著忠誠心的可靠夥伴',
      pros: ['一旦敞開心扉，就會把對方留到最後的深厚情義', '即使在冰上也能找到路的機智與判斷力', '越難熬的時候眼神越清澈的膽識'],
      twist: '外表冷淡，卻在喜歡的人面前尾巴停不下來的撒嬌高手', match: '黃金獵犬', caution: '耳廓狐',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: '狼', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: '安靜而內心堅定的領袖魅力。對自己人會守到最後的情義派',
      pros: ['比群體更早讀出方向的安靜領導力', '比起站在中央，更善於看穿潮流的冷靜判斷力', '花心思建立的關係，會長久珍惜'],
      twist: '愛惜獨處的時間，但其實比誰都更在等同伴的聲音', match: '秋田犬', caution: '赤狐',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: '黃金獵犬', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: '光是在場就能讓空氣變柔和的太陽型萬人迷',
      pros: ['和初次見面的人也能自然打成一片的溫暖', '無法放著有困難的人不管的照顧心', '能察覺小小幸福並為此高興的坦率之心'],
      twist: '對誰都溫柔，其實佔有慾最強才是心裡的悄悄話', match: '柴犬', caution: '黑豹',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: '耳廓狐', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: '用大耳朵不漏掉任何機會的小個子軍師',
      pros: ['很會聽周圍的聲音，能預先一步的敏銳聽力', '小身體做大膽決定的反差', '讓人放鬆的天真與機智'],
      twist: '看似自由隨性，其實把未來算得清清楚楚', match: '博美犬', caution: '獅子',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: '柴犬', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: '守住自己步調、自尊高雅的日系夥伴',
      pros: ['比起看人臉色更重視自己信念的堅強內芯', '帶著清潔感與分寸的沉穩', '一旦決定就不動搖的忠誠心'],
      twist: '明明很酷，卻不知不覺靠在喜歡的人身邊的傲嬌', match: '黃金獵犬', caution: '黑豹',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: '黑豹', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: '融於黑暗的孤高之美。一旦決定，誰也擋不住',
      pros: ['專注在一點時的非凡集中力', '一個人開闢無人之路的勇氣', '用言語之外的氣氛傳達的神秘魅力'],
      twist: '看似難以接近，卻在信任的人面前意外地愛撒嬌', match: '白獅', caution: '柴犬',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: '雪豹', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: '住在雪山的氣質美獸。靜靜地、卻確實地鎖定目標',
      pros: ['從高處俯瞰全局的戰略眼', '藏在寧靜裡的柔韌爆發力', '笨拙到近乎專一的溫柔'],
      twist: '看似冷淡，其實比誰都怕寂寞', match: '北極狐', caution: '黑豹',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: '緬因貓', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: '堂堂風格中懷著大愛的可靠存在',
      pros: ['有存在感的沉穩與包容力', '很會照顧人、保護弱小的正義感', '不計較小事的豁達'],
      twist: '在冷酷王者的臉孔背後，苦苦等著家人回家', match: '波斯貓', caution: '獵豹',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: '北極狐', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: '從純白雪原現身的、格外高雅的探險家',
      pros: ['在安靜的環境中才發光的細膩感性與觀察力', '把一件事深入挖到底的研究心', '不怕寒冷的柔韌精神力'],
      twist: '看似高不可攀，在喜歡的東西面前卻會跑過去的天真', match: '雪豹', caution: '獅子',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: '水獺', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: '在水裡轉圈圈、自由自在的療癒擔當',
      pros: ['讓場面緩和下來的天然可愛', '和要好的人手牽手一起享受的協調性', '好奇心旺盛、什麼都要撲上去的行動力'],
      twist: '看起總是心情很好，不安的時候其實想握住誰的手', match: '豎琴海豹', caution: '老鷹',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: '小熊貓', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: '從毛茸茸的外表想像不到的、熱血堅持派',
      pros: ['對喜歡的事的熱情與徹底', '在樹上睡午覺的自我步調', '讓看的人笑出來、有點脫線的可愛'],
      twist: '明明慢悠悠，卻會為了喜歡的事比誰都努力', match: '狸貓', caution: '亞洲黑熊',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: '水豚', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: '無論發生什麼都不動搖、如泉水般的療癒大師',
      pros: ['能和任何對象和平相處的非凡包容力', '就算被催也能守住自己步調的安定感', '光是待在旁邊就能讓周圍安定下來的存在感'],
      twist: '看似我行我素，其實細細察覺著周圍的心情', match: '熊貓', caution: '獵豹',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: '孟加拉虎', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: '一聲吼就讓所有人回頭、充滿存在感的支配者',
      pros: ['一旦決定就毫不猶豫衝到底的壓倒性行動力', '關鍵時刻的膽識與華麗', '保護同伴遠離危險的強烈責任感'],
      twist: '看似強悍，想撒嬌的時候其實好好撒嬌', match: '獅子', caution: '狼',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: '邊境牧羊犬', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: '頭腦轉得太快、有點完美主義的愛操心',
      pros: ['預先讀懂別人的心情、俐落行動的機智', '任何狀況都能找出最佳解的問題解決力', '看似容易膩，其實非常誠實'],
      twist: '看似總是全力發揮，其實有時也想向誰撒嬌', match: '黃金獵犬', caution: '黑豹',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: '獅子', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: '配得上王座的風格與勇氣。為了同伴什麼都做',
      pros: ['堂堂的存在感與帶著大家走的領袖氣質', '自尊高、守約定的男子氣概', '不放棄大夢想的格局'],
      twist: '既強又帥，被誇獎時其實臉會鬆下來', match: '白獅', caution: '狼',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: '獵豹', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: '颯爽破風、美麗而嚴格的挑戰者',
      pros: ['朝目標勇往直前的速度與執行力', '洗鍊的美感與好品味', '把競爭心轉成能量的心理素質'],
      twist: '看似強勢，其實在勝負前比誰都緊張', match: '黑豹', caution: '水豚',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: '羊駝', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: '像軟綿綿的雲一樣、融化人的溫柔',
      pros: ['輕輕包住人心的柔軟安心感', '不喜歡爭鬥的和平主義與溫和', '其實也藏著頑固的堅強內芯'],
      twist: '看似悠哉，其實一旦決定就不讓步的頑固派', match: '綿羊', caution: '獅子',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: '波斯貓', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: '如王族般高貴、靜靜被愛的華麗存在',
      pros: ['有高級感的舉止與高雅美感', '像能讀心一般的安靜觀察眼', '一旦親近，就會一路依偎的撒嬌高手'],
      twist: '愛擺架子，其實比誰都怕寂寞', match: '緬因貓', caution: '獵豹',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: '老鷹', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: '從高空鎖定獵物、壓倒性視野與決斷力的王',
      pros: ['從高處俯瞰全局的大局觀', '一旦決定就不動搖的銳利決斷力', '也能忍受孤獨的強韌精神力'],
      twist: '看似冷酷孤高，其實比誰都希望同伴幸福', match: '獵隼', caution: '水豚',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: '豎琴海豹', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: '圓滾滾的眼睛裡飽含融化般療癒的雪之住民',
      pros: ['療癒看的人、圓圓軟軟的可愛', '慢悠悠的自我步調，去哪裡都能融入', '容易掉淚的溫柔感受性'],
      twist: '看似迷迷糊糊，對別人的心痛卻比誰都敏感', match: '水獺', caution: '老鷹',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: '鹿', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: '如森林精靈般可憐、藏著令人心疼堅強的存在',
      pros: ['修長的美麗與臨機的敏捷', '因為警戒心強，對相信的人反而專一', '姿態柔和，在哪種場合都能自然融入'],
      twist: '看似溫順，其實內心堅強得驚人', match: '兔子', caution: '孟加拉虎',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: '熊貓', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: '黑白絕妙的平衡。光是看著就幸福的天然療癒',
      pros: ['做什麼都像會被原諒、出類拔萃的受寵光環', '吃吃睡睡、盡情享受幸福的天才', '討厭爭鬥的和平主義者'],
      twist: '看似慢悠悠，該做的時候其實會做', match: '水豚', caution: '獵豹',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: '柯基', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: '短腿滿滿自信。笑得可愛衝進懷裡的衝鋒隊長',
      pros: ['靠開朗與親人，跟誰都能馬上變熟', '小小的身體也不怯場的勇氣', '有點得意忘形的可愛'],
      twist: '總是笑臉，其實是不服輸的努力家', match: '柴犬', caution: '黑豹',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: '亞洲黑熊', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: '森林般沉穩的盟友。平常溫和，但為了要守護的東西會認真',
      pros: ['保護家人與同伴、強有力的包容力', '像森林一樣寬厚，接住別人的傷痛', '關鍵時刻的膽量與魄力'],
      twist: '看似悠閒，其實有一顆非常細膩的心', match: '北極熊', caution: '狼',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: '雕鴞', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: '在夜的寂靜中點亮智慧的博學哲學家',
      pros: ['看穿事物本質的深邃知性', '喜歡深夜獨自思考的沉思時光', '擅長傾聽，輕輕包住別人的煩惱'],
      twist: '看似沉著，其實意外地冒失', match: '烏龜', caution: '獵豹',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: '海豚', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: '自由奔馳大海、兼具智慧與開朗的人氣王',
      pros: ['和誰都能馬上交心的社交能力', '求知的好奇心與快速的學習能力', '能像自己的事一樣為別人的喜悅而高興的溫柔'],
      twist: '總是開朗受歡迎，其實也需要一個人待著的時間', match: '企鵝', caution: '老鷹',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: '無尾熊', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: '在樹上打盹、慢悠悠的和平主義療癒系',
      pros: ['悠閒的時間感，連周圍都被鬆開的力量', '善於和壓力保持距離的自我步調', '如外表所示，受大家喜愛的坦率'],
      twist: '看似懶洋洋，卻對喜歡的事投入得驚人', match: '熊貓', caution: '獵豹',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: '企鵝', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: '在冰上搖搖晃晃地走，其實情義深厚的凝聚力擔當',
      pros: ['珍惜同伴、不動搖的羈絆與協調性', '適應任何環境的柔韌', '認真誠實、有點笨拙的地方'],
      twist: '看似撒嬌滿滿，其實是重視禮儀與分寸的人', match: '海豚', caution: '狼',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: '兔子', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: '用毛茸茸的耳朵打聽哪裡的消息，天生受寵',
      pros: ['連細微變化都能察覺的敏銳天線', '用小可愛的動作讓周圍放鬆的力量', '驚人的爆發力與跳躍力'],
      twist: '看似溫順，其實內心堅強又不服輸', match: '鹿', caution: '孟加拉虎',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: '巴哥犬', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: '皺皺的臉有著上癮般的可愛。讓大家笑起來的氣氛製造者',
      pros: ['光是看著就讓人笑出來的獨特可愛', '能自然待在人群中心的社交力', '貪吃鬼，對好吃的東西很敏感'],
      twist: '總是看起來想睡，其實比誰都對別人的心情敏感', match: '博美犬', caution: '獅子',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: '博美犬', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: '被軟綿綿雲朵般的毛包著、活力滿滿的偶像',
      pros: ['開朗有活力、連周圍都跟著有精神的氣氛製造者', '用小身體散布可愛的撒嬌高手', '跟什麼人都能馬上混熟的社交力'],
      twist: '看似可愛，其實自尊很高、不服輸', match: '耳廓狐', caution: '黑豹',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: '比熊犬', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: '如純白棉花糖般可愛的撒嬌寵兒',
      pros: ['用軟綿綿的可愛讓周圍融化的力量', '喜歡和人在一起、感情深厚的性格', '開朗、轉換心情很快的正向'],
      twist: '看似只是可愛，其實很能幹又有堅持', match: '博美犬', caution: '黑豹',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: '薩摩耶', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: '純白的笑容是招牌。對誰都依偎的雪之天使',
      pros: ['笑容從不間斷、讓場面明亮的力量', '依偎著人、重視家人的奉獻精神', '如外表所示，柔軟而溫柔的心'],
      twist: '笑容背後，其實容易一個人悶著煩惱', match: '北極熊', caution: '黑豹',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: '赤狐', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: '橘色毛髮特別顯眼、機智與魅力滿滿的小惡魔',
      pros: ['靠臨機應變與精明，不放過任何機會', '帶著神祕感、吸引人的魅力', '專注在一件事上、近乎狡黠的集中力'],
      twist: '看似愛惡作劇，其實比誰都替對方著想', match: '狸貓', caution: '獅子',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: '白虎', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: '在白色毛髮上凜然閃耀、高貴孤高的美獸',
      pros: ['不讓別人靠近的氣品與存在感', '不放過鎖定獵物的銳利集中力', '不彎曲信念的孤高之心'],
      twist: '看似冷淡，其實對信任的人非常寵溺', match: '獅子', caution: '狼',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: '俄羅斯藍貓', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: '銀色毛髮裡藏著靜光、神祕而溫和的貴公子',
      pros: ['安靜沉穩的姿態與高雅氣氛', '警戒心稍強、會挑選能敞開心的人的慎重', '一旦親近，就會靜靜依偎下去的專一'],
      twist: '看似冷淡，其實偷偷藏著想撒嬌的心情', match: '波斯貓', caution: '獵豹',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: '蘇格蘭摺耳貓', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: '折耳很可愛、溫和又自我步調的療癒集合體',
      pros: ['用圓圓的眼睛和悠閒的姿態療癒看的人', '擅長融入人群、溫和又合群的性格', '很會在安靜的地方放鬆'],
      twist: '看似溫順，其實是相當徹底的自我中心派', match: '波斯貓', caution: '狼',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: '橘貓', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: '臉皮厚到可愛滿滿。受大家喜愛的豁達人氣王',
      pros: ['帶著某種可愛、親人的性格', '大膽又神經大條、有點大方的樣子', '愛吃、盡情享受幸福的達人'],
      twist: '看似慢悠悠，其實觀察力很銳利', match: '柴犬', caution: '獵豹',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: '福豬', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: '受大家喜愛的福神。用笑容和飯菜招來幸福',
      pros: ['撒嬌滿滿，光是在場就讓場面明亮', '貪吃鬼，把好吃的東西都摸透', '神經大條、不鑽牛角尖的樂天派'],
      twist: '看似悠閒，其實對錢的概念很紮實', match: '熊貓', caution: '狼',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: '短尾矮袋鼠', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: '世界上最幸福的笑容。融化大家心房的天使',
      pros: ['對誰都毫無防備地笑、純粹的可愛', '好奇心旺盛，馬上撲向新事物', '很上鏡、格外受寵的角色'],
      twist: '總是笑著，其實細膩又怕寂寞', match: '無尾熊', caution: '狼',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: '狐獴', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: '大家一起站哨、團隊合作超群的愛操心守衛',
      pros: ['總是掛心同伴安全的責任感', '直立起來環視四周的銳利觀察眼', '重視家人與團隊的凝聚力'],
      twist: '雖然緊張兮兮地盯著大家，其實只是想要安心', match: '狸貓', caution: '老鷹',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: '狸貓', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: '不懷疑別人、輕易就被騙的純心街坊人氣王',
      pros: ['相信人的純粹之心與溫暖的包容力', '用悠閒的姿態讓周圍緩下來的力', '意外地手巧，生活智慧豐富'],
      twist: '看似慢悠悠，其實比誰都對別人的痛敏感', match: '浣熊', caution: '狼',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: '浣熊', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: '愛惡作劇的貪吃鬼。什麼都能俐落搞定的小能手',
      pros: ['手很巧，什麼都俐落地做完', '好奇心旺盛，不斷挑戰新事物', '讓場面明亮、有點調皮的性格'],
      twist: '看似調皮，其實非常細膩又努力', match: '狸貓', caution: '獅子',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: '松鼠', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: '勤奮收集樹果的小小身體工作者',
      pros: ['擅長一點一滴存下來的踏實', '跑來跑去、可愛滿滿的輕盈', '危機管理很紮實，滴水不漏'],
      twist: '雖然忙進忙出，其實喜歡慢慢喝茶的時間', match: '兔子', caution: '狼',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: '北極熊', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: '站在冰之大地上、純白巨大的包容力',
      pros: ['又大又溫柔、會保護你的安心感', '不輸嚴酷環境的忍耐力', '豁達、不計較小事'],
      twist: '看似沉穩強壯，其實非常愛撒嬌', match: '薩摩耶', caution: '獅子',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: '馬', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: '颯爽奔馳大地的自由與熱情氣氛製造者',
      pros: ['往前的力量強，充滿行動力', '帶著人走的能量魅力', '直率、沒有兩面派的爽快'],
      twist: '看似自由人，其實對最愛的人非常專一', match: '海豚', caution: '烏龜',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: '綿羊', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: '像軟軟的毛一樣溫柔、受大家喜愛的溫柔之人',
      pros: ['不喜歡爭鬥、溫和善良的性格', '和同伴一起時發揮力量的協調性', '有點愛擔心的可愛'],
      twist: '看似溫順，其實對自己喜歡的事會很堅持', match: '羊駝', caution: '獅子',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: '獵隼', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: '以時速300公里俯衝的一擊必殺速度之星',
      pros: ['毫不猶豫筆直衝去的決斷力與速度', '從高處鎖定獵物的銳利觀察眼', '高度集中力與酷酷的美學'],
      twist: '帥氣地擺著姿勢，其實在同伴面前很調皮', match: '老鷹', caution: '水豚',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: '孔雀', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: '展開羽翼展現魅力的華麗高傲之星',
      pros: ['吸引目光的華麗光環與美感', '被誇獎就更閃耀的表現力', '高自尊與擅長的自我表現'],
      twist: '看似充滿自信，其實沒被誇就會低落的一面', match: '紅鶴', caution: '狼',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: '紅鶴', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: '用粉紅長腿站立的優雅時髦群體之花',
      pros: ['最喜歡群居、社交又開朗的性格', '優雅的姿態與出色的美感', '單腳站立的平衡感＝靈巧'],
      twist: '時髦華麗，其實是很為朋友著想的照顧者', match: '孔雀', caution: '狼',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: '鴨子', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: '在悠閒水面上游泳、自我步調又受喜愛的療癒擔當',
      pros: ['溫和、能和大家和睦相處的協調性', '水面上很安靜，水下雙腳卻拼命努力的努力家', '有點脫線的可愛'],
      twist: '看似悠閒，其實很可靠、內心堅強', match: '企鵝', caution: '獅子',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: '鸚鵡', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: '用繽紛羽毛和話語點綴場面、元氣的氣氛製造者',
      pros: ['擅長說話、讓周圍明亮的社交力', '把人的話一字不差記住的模仿學習力', '繽紛又獨特的魅力'],
      twist: '看似愛說話，其實也珍惜一個人思考的時間', match: '孔雀', caution: '狼',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: '烏龜', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: '慢慢來，但一步也不退讓。長壽與智慧的象徵',
      pros: ['不急不慌、守住自己步調的安定感', '用長遠眼光看事情的沉穩智慧', '頑固到不行的自我步調'],
      twist: '看似緩慢，其實終點前的勝負心可是有口碑的', match: '水豚', caution: '獵豹',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: '虎鯨', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: '被稱為海中王者、兼具智慧與領袖魅力的黑白貴公子',
      pros: ['和同伴合作狩獵的高度知性與社會性', '黑白分明、毫不猶豫的判斷力', '帶領群體的領袖魅力'],
      twist: '酷酷的海中王者，在同伴面前也有調皮的一面', match: '海豚', caution: '狼',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: '海狗', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: '在海與陸之間自由來回、好奇心滿滿的靈巧孩子',
      pros: ['能用鼻尖轉球、聰明又靈巧的一面', '颯爽游泳大海的自由奔放行動力', '撒嬌滿滿的動作'],
      twist: '看似快活，其實愛撒嬌又怕寂寞', match: '水獺', caution: '老鷹',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: '白獅', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: '飄著白色鬃毛、夢幻的高貴王者',
      pros: ['近乎神聖的存在感與領袖風格', '高傲、貫徹信念的堅強', '保護同伴的溫暖之心'],
      twist: '又強又凜然，其實比誰都怕寂寞想撒嬌', match: '獅子', caution: '狼',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: '西伯利亞虎', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: '征服極寒之地、史上最大級的勇猛老虎',
      pros: ['不輸大雪的壓倒性強韌與生命力', '獨自守護廣大領域的獨立心', '不放過獵物、近乎執著的毅力'],
      twist: '不怕天不怕地的猛獸，在同伴面前也意外地愛撒嬌', match: '白虎', caution: '狼',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: '秋田犬', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: '因忠犬八公聞名的、充滿忠誠心的堂堂日系大型犬',
      pros: ['對認定一次的主人一生盡力的深厚忠誠心', '沉穩安定、有風格的姿態', '保護家人的勇敢與責任感'],
      twist: '看似酷酷寡言，其實感情深厚又愛撒嬌', match: '柴犬', caution: '黑豹',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: '犛牛', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: '忍受高地寒冷的強壯而溫和的勞動者',
      pros: ['無論什麼環境都能沉穩以對的忍耐力與持久力', '為了別人默默工作的奉獻', '溫和、不喜歡爭鬥的性格'],
      twist: '看似慢吞吞，其實非常細膩又溫柔', match: '綿羊', caution: '獅子',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: '天鵝', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: '優雅滑過湖面、充滿氣品的美之象徵',
      pros: ['優雅的動作與充滿氣品的美麗', '水面下拼命划動雙腳的努力家一面', '專一，珍惜一旦結下的羈絆'],
      twist: '看似優雅，其實在水面下比誰都努力', match: '孔雀', caution: '狼',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: '六角恐龍', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: '軟綿綿的外鰓可愛滿滿、像永遠的孩子般的療癒系',
      pros: ['光是看著就讓人笑出來的不可思議可愛', '不忘童心的純粹之心', '對什麼都有興趣的好奇心'],
      twist: '長著天真無邪的臉，其實復原力很強韌', match: '兔子', caution: '老鷹',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: '龍貓', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: '擁有世界最柔軟毛髮、愛乾淨的小公主',
      pros: ['如軟綿綿的毛一樣溫柔細膩的心', '用沙浴打理儀容的愛乾淨性格', '在高處跳來跳去的敏捷'],
      twist: '就算被像公主一樣疼愛，其實很有忍耐力', match: '兔子', caution: '狼',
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
    var eyeLb = f.edge >= 0.62 ? '銳利的眼神' : f.edge >= 0.42 ? '知性的眼神' : '柔和的眼神';
    var auraLb = f.bright >= 0.58 ? '華麗而澄澈' : f.bright <= 0.30 ? '深沉沉穩' : '淡淡的溫柔';
    var energyLb = energy >= 72 ? '滿溢的能量' : energy >= 55 ? '適度穩定的力量' : '安靜而沉著';
    return [{ key: '眼神', lb: eyeLb, v: eye }, { key: '氛圍', lb: auraLb, v: aura }, { key: '能量', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: '水', key: '冷靜', color: '#6fb2ff', tip: '深藍・黑色系與沉著的表情、像水一樣慢慢呼吸的習慣' },
    geum: { label: '金', key: '決斷力', color: '#e3e3ea', tip: '白色・銀色的點綴與分明的印象、把話的結尾說清楚的習慣' },
    hwa: { label: '火', key: '熱情', color: '#ff7b7b', tip: '紅色・橘色的點綴與開朗的笑容、在陽光下充電' },
    to: { label: '土', key: '安定感', color: '#e0b05a', tip: '米色・褐色系與舒服的微笑、規律的飲食與散步' },
    mok: { label: '木', key: '成長力', color: '#5fcf96', tip: '綠色・薄荷色的點綴與自然的表情、把綠意放在身邊' }
  };
  var TYPES = {
    su: { name: '外柔內剛型', line: '如靜靜貯存的水，外表溫和、內裡藏著堅硬力量的印象。' },
    geum: { name: '決斷突破型', line: '如線條分明的金屬，筆直走在自己相信的路上的印象。' },
    hwa: { name: '熱情發散型', line: '如明亮燃燒的火，溫暖照亮周圍的印象。' },
    to: { name: '溫和信賴型', line: '如寬廣的大地，待在身旁就令人安心的信賴型印象。' },
    mok: { name: '成長靈感型', line: '如筆直生長的樹，慢慢來也不會折斷、持續伸展的印象。' }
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
    var firstLine = e1.label + '的' + e1.key + '與' + e2.label + '的' + e2.key + '混合的「' + ty.name + '」的印象';
    var firstNote = ty.line + ' ' + e1.label + '之氣為基礎，' + e2.label + '之氣加了一筆線條。';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: '金運・財運', v: jaemul }, { key: '貴人運', v: gwiin }, { key: '人氣・魅力運', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = '上停明亮開闊的印象 — 額頭的氣清澈、思考敏捷，很早就找到自己的路，有聰明的特質。';
    else if (f.top < 0.3) sang = '上停靜靜覆蓋的印象 — 額頭沉穩，內在比外表更深，越到後半越發光的大器晚成型。';
    else sang = '上停均衡安穩的印象 — 思考與意志均衡良好，會用自己的步調慢慢培育。';

    if (e >= 0.60 && c >= 0.15) jung = '瞳孔與中停的線條銳利分明，判斷快、決斷明快的印象。';
    else if (e >= 0.40) jung = '中停穩定、眼神安靜，給人能聽對方把話說完的信賴感。';
    else jung = '眼周柔和、中停較寬，給人安心感與包容力的印象。';

    if (f.bot >= 0.48 && warm > 0.15) ha = '下停溫暖、嘴角也偏柔和 — 就算不多話，周圍也能感受到溫度。';
    else if (f.bot < 0.3) ha = '下停俐落收緊的印象 — 不馬上流露感情，但一次說出時真心會長久留下。';
    else ha = '下停適度支撐的印象 — 事情收尾漂亮，有守約定的力量。';

    var early;
    if (f.top >= f.bot + 0.03) early = '爽朗開展的流勢 — 對新環境也很快適應，早早找到自己的世界。';
    else if (f.top < f.bot - 0.05) early = '慢慢開花的流勢 — 不熟悉時期的經驗，之後會成為堅固的基礎。';
    else early = '均衡成長的流勢 — 沒有大波折，照自己的步調累積基礎。';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = '實力化為線條顯現的流勢 — 判斷力與推進力發揮作用，把立足點牢牢固定。';
    else if (b >= 0.55) middle = '明亮擴展的流勢 — 人與機會聚集，是讓名字被認識的好時期。';
    else middle = '靜靜累積的流勢 — 踏實與信賴會成為最大的武器。';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = '餘裕與溫暖的流勢 — 身邊聚集人，給出去的量就換回溫暖。';
    else if (b < 0.35) late = '深深熟成的流勢 — 年輕時累積的內在會靜靜發光。';
    else late = '溫和穩定的流勢 — 不勉強、守住自己的節奏，就能長久健康地享受。';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: '上停・額頭之氣', text: sang }, { key: '瞳孔・中停', text: jung }, { key: '嘴角・下停', text: ha }],
      life: [{ key: '初年', text: early }, { key: '中年', text: middle }, { key: '晚年', text: late }],
      tip: e1.tip + '。' + (k1 === 'geum' || k1 === 'su' ? '表情稍微帶點微笑會更吉。' : '把視線對得長一點，好印象會增加。'),
      animalLine: '氣的流勢是' + e1.label + '的' + e1.key + '，收尾則是與' + m.main.name + '的氣息互相呼應。'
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
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">廣告</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 動物臉測試 ・ 照片分析結果</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="你所選的照片"></div><span class="an-side-cap">你的照片</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">同步率 <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">最像的動物</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">這種動物的3個長處</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ 反差萌</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">面相重點分析 <span class="an-sec-sub">照片分析值</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">合得來的夥伴・要注意的動物</div><div class="an-pair">' +
          '<div class="good"><span>💛 合得來的夥伴</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ 要注意的動物</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">最像的動物 TOP 3</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 從傳統面相角度的解讀</div>' +
          '<div class="an-gwan-type"><span class="k">第一印象・氣型</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">面相三大福 <span>依照片分析值</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">各部位印象重點 <span>上停・中停・下停</span></div>' + parts +
          '<div class="an-gwan-h">初年・中年・晚年的流勢</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 面相的一點開運建議</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' 借用傳統面相說法的娛樂・參考用解讀。</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 儲存結果卡片圖片</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 複製・分享結果</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">用別的照片試試</button>' +
        '</div>' +
        '<p class="an-disclaimer">占卜・面相僅供娛樂與參考，照片不會離開這台裝置。</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 紅月命理 DayLuck ・ 動物臉測試\n' +
      '住在我心裡的動物是【' + sp.name + '】' + sp.emoji + '（同步率 ' + m.sync + '%）\n' +
      '「' + sp.tagline + '」\n' +
      '🔮 面相一句話：' + g.firstLine + '\n' +
      '👉 從62種動物裡，最像你的是哪一種？ https://dayluck.net/zh/#animal';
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
    ctx.fillText('紅月命理 ・ 動物臉測試', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/zh', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('你的照片', px + pw / 2, 668);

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
    ctx.fillText('最像的動物', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('同步率 ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 面相的一句話', W / 2, gy);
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
    ctx.fillText('紅月命理 ・ dayluck.net/zh', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('娛樂用動物臉測試・面相解讀', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ 已複製！貼上吧'); else { try { G.prompt('請長按複製下面的文字', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 卡片產生中…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ 已儲存結果卡片！'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ 好像難以儲存。請長按圖片儲存'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ 無法儲存圖片'); }
    };
    img.onerror = function () { flash(btn, '⚠ 無法儲存圖片'); };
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
    if (!okType) { alert('只能選擇圖片檔（JPG・PNG・WEBP）'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('無法讀取照片。請換一張照片再試一次。'); };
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
    var texts = ['正在分析眼神・輪廓・氛圍・色調…', '正在分析眼神…', '正在分析輪廓・氛圍…', '正在分析色調…', '正在尋找最像的動物…'];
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
        if (typeof G.save === 'function') { try { G.save('動物臉測試', '【' + m.main.name + '】' + m.main.emoji + ' 同步率 ' + m.sync + '% ・ ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>無法分析照片。請換一張照片再試一次。</p></div>';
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
      '<h2>動物臉測試 ・ 最像你的動物</h2>' +
      '<p class="sub">一張照片就OK。從精選的' + SPECIES.length + '種動物中，找出最像你的動物，還有<b>面相解讀</b>，開心地告訴你。</p>' +
      '<div class="an-privacy">🔒 選好的照片不會被儲存或傳送到伺服器，只在這台裝置裡分析。</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>把照片拖到這裡，或按下面的按鈕</b>' +
          '<p class="sub" style="margin:2px 0 0">正面的臉部照片最準 ・ JPG ・ PNG ・ WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 選擇照片</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 用相機拍</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="所選照片的預覽"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">正在分析眼神・輪廓・氛圍・色調…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 關於照片的處理</h3><p class="sub" style="margin:0">選好的照片會以 64×64 像素的 Canvas 只在這台裝置內處理，不會送到伺服器。結果卡片的圖片也只會在按下按鈕時儲存到裝置。</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
