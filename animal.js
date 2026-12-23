/* ══════════════════════════════════════════════════════════════════════════
   DayLuck · 동물관상 (animal.js)
   · 100% 클라이언트 사이드: 올린 사진은 서버로 전송·저장되지 않고 브라우저 안에서만 분석.
   · 64×64 Canvas 분석(밝기·대비·색온도·채도·엣지·상하/좌우 균형·비율) + 픽셀 지문 해시
     → 결정론적 매칭(같은 사진 = 항상 같은 동물, 같은 순위, 같은 싱크로율).
   · 30종 동물 데이터 + 🔮 전통 관상 관점 풀이 + 결과 카드 이미지 저장 + 복사·공유
   ══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var G = typeof window !== 'undefined' ? window : {};
  var DOC = typeof document !== 'undefined' ? document : null;

  /* ── 유틸 ─────────────────────────────────────────────────────────────── */
  function $(id) { return DOC.getElementById(id); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function c01(v) { return clamp(v, 0, 1); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── 동물 30종 데이터 ───────────────────────────────────────────────────
     v = [밝기, 대비, 따뜻함, 채도, 엣지(날렵함), 상하균형, 좌우균형, 비율] (각 0~1) */
  var SPECIES = [
    { id: 'husky', name: '시베리안 허스키', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: '날렵한 눈매를 가졌지만 속은 충신의 마음을 품은 동물',
      pros: ['한 번 마음 준 사람은 끝까지 곁에 두는 의리', '얼음 위에서도 길을 찾는 순발력과 판단력', '힘든 순간일수록 오히려 눈빛이 맑아지는 담대함'],
      twist: '차가운 인상과 달리 좋아하는 사람 앞에서는 꼬리를 멈추지 못하는 다정함',
      match: '골든 리트리버', caution: '사막여우',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: '회색 늑대', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: '차분하고 단단한 카리스마 뒤에 내 사람은 끝까지 지키는 의리파',
      pros: ['무리보다 방향을 먼저 읽는 조용한 리더십', '한가운데 서기보다 흐름을 꿰뚫는 냉정한 판단력', '어렵게 들인 관계를 오래 지키는 깊은 정'],
      twist: '혼자 있는 시간을 좋아하면서도 곁을 내준 이에게는 끝없이 다정한 반전',
      match: '시베리안 허스키', caution: '사자',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: '골든 리트리버', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: '웃음 한 번으로 방 안의 온도를 올리는, 사람을 살리는 천연 힐러',
      pros: ['누구에게나 따뜻하게 먼저 손 내미는 포용력', '기억은 오래, 원망은 짧아 관계가 넓어지는 복', '좋아하는 일에는 끝까지 물고 늘어지는 끈기'],
      twist: '늘 웃지만 속으로는 누구보다 깊게 생각하고 섬세하게 배려함',
      match: '시바견', caution: '흑표범',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: '사막여우', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: '작은 얼굴에 큰 귀를 세우고, 사막의 소문을 다 듣고 있는 정보통',
      pros: ['남보다 한 박자 빨리 눈치채는 뛰어난 감지력', '작은 상처도 오래 기억하는 섬세한 공감 능력', '모래처럼 가벼운 발걸음으로 어디서든 적응하는 순발력'],
      twist: '귀엽고 장난기 많아 보여도 중요한 순간엔 누구보다 똑부러짐',
      match: '수달', caution: '반달가슴곰',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: '시바견', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: '한 번 결심하면 끝까지 고집을 밀어붙이는, 웃는 얼굴의 단단한 소신파',
      pros: ['좋고 싫음이 분명해 사람과 일을 정확히 가려내는 눈', '작은 것에 만족할 줄 아는 알뜰한 행복 감각', '독립심이 강해 어디서든 자기 자리를 만들어 내는 힘'],
      twist: '무뚝뚝한 줄 알았는데 가까워지면 부끄럼 많은 애교쟁이',
      match: '코기', caution: '메인쿤 고양이',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: '흑표범', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: '어둠 속에서도 소리 없이 먼저 움직이는, 밤의 전략가',
      pros: ['목표를 보면 흔들림 없이 달려드는 강한 집중력', '말보다 행동으로 보여 주는 묵묵한 실행력', '위기에서 오히려 차분해지는 강철 같은 멘탈'],
      twist: '무섭게 생겼지만 편한 상대 앞에서는 느릿하게 기대어 잠드는 고양이',
      match: '부엉이', caution: '토끼',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: '눈표범', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: '눈 덮인 절벽도 산책로처럼 오르는, 조용한 산중의 최강자',
      pros: ['높은 곳을 두려워하지 않는 담대한 도전 정신', '혼자만의 시간을 견디는 단단한 정신력', '필요할 때만 움직이는 절제된 카리스마'],
      twist: '냉정한 사냥꾼처럼 보여도 혼자 있을 때 하늘과 눈꽃을 오래 바라봄',
      match: '북극여우', caution: '벵갈 호랑이',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: '메인쿤 고양이', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: '고양이계의 대장, 몸집만큼 마음도 넓어 집안의 질서를 챙기는 수호자',
      pros: ['큰 몸집처럼 넉넉하고 묵묵히 가족을 돌보는 책임감', '사람의 감정을 잘 읽는 영리함', '큰일에도 흔들리지 않는 느긋한 안정감'],
      twist: '강해 보이는 겉과 달리 맛있는 간식 앞에서는 한없이 순둥해짐',
      match: '골든 리트리버', caution: '치타',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: '북극여우', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: '눈처럼 하얗고 순하지만, 혹한 속에서도 살아남는 백전불굴의 생존왕',
      pros: ['어떤 환경에도 몸을 바꿔 적응하는 놀라운 유연성', '추위를 견디는 강한 체력과 끈기', '작은 얼굴로 상대를 편안하게 만드는 부드러운 인상'],
      twist: '천진난만해 보여도 계산이 빠르고 손해 보는 일은 절대 안 함',
      match: '하프물범', caution: '벵갈 호랑이',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: '수달', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: '물 위에 누워 배를 두드리며, 세상에서 제일 편하게 노는 방법을 아는 동물',
      pros: ['좋아하는 것에 끝없이 파고드는 탐구심', '물살을 읽듯 사람 마음을 읽는 순발력', '어디서든 즐거움을 찾아내는 낙천적인 에너지'],
      twist: '장난스럽게 굴면서도 챙길 것은 다 챙기는 은근한 까탈스러움',
      match: '카피바라', caution: '독수리',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: '랫서팬더', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: '붉은 털과 도톰한 꼬리로 첫인상을 사로잡는, 숲속의 인기 스타',
      pros: ['사람들의 시선을 끄는 타고난 매력과 친화력', '나무 위에 올라가 쉬는 법을 아는 여유', '작은 것에도 감탄하는 순수한 호기심'],
      twist: '세상 무서운 게 없어 보이지만 높은 곳이 뻔히 보이면 뒤로 숨음',
      match: '시바견', caution: '사자',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: '카피바라', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: '동물계의 명상가, 악어가 옆에 있어도 눈 하나 깜짝 않는 평화의 멘탈',
      pros: ['무슨 일에도 흔들리지 않는 세상에서 제일 강한 평정심', '누구와도 부딪히지 않는 부드러운 포용력', '느긋해 보여도 자기 페이스를 끝까지 지키는 뚝심'],
      twist: '세상에 관심 없어 보여도 좋아하는 간식 얘기가 나오면 눈이 반짝임',
      match: '수달', caution: '치타',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: '벵갈 호랑이', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: '줄무늬만큼 개성이 또렷한, 무대의 주인공을 맡는 타고난 배우',
      pros: ['카리스마와 자신감으로 사람을 단번에 압도하는 기세', '옳다고 믿는 일은 물러서지 않는 강한 소신', '직관적인 결단과 과감한 실행력'],
      twist: '무서운 기세와 달리 가족 앞에서는 배를 보이고 응석을 부리는 고양이',
      match: '사자', caution: '메인쿤 고양이',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: '보더콜리', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: '머리로 일하고 발로 뛰는, 동물계에서 가장 똑똑한 반장',
      pros: ['눈치와 판단이 빨라 일이 시작되기 전에 미리 준비하는 지략', '한 번 맡은 일은 완벽하게 해내는 강한 책임감', '배우는 속도가 빠른 뛰어난 적응력'],
      twist: '유능해 보여도 할 일이 없으면 불안해하는 은근한 걱정뱅이',
      match: '치타', caution: '카피바라',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: '사자', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: '갈기만큼 큰 책임감을 얹은, 조용히 무리 전체를 먹여 살리는 대장',
      pros: ['사람을 끌어당기는 아우라와 강한 리더십', '큰 결정 앞에서 흔들리지 않는 배포와 결단력', '목숨 걸고 내 편을 지키는 뜨거운 의리'],
      twist: '자존심 센 대장처럼 보여도 칭찬 한마디에 아이처럼 좋아함',
      match: '벵갈 호랑이', caution: '흑표범',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: '치타', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: '생각보다 발이 먼저 나가는, 단거리선수 같은 번쩍이는 스피드',
      pros: ['떠오른 아이디어를 곧바로 실행에 옮기는 추진력', '목표가 정해지면 잡것을 쳐다보지 않는 집중력', '여럿이 아니어도 스스로 길을 여는 자생력'],
      twist: '빠른 줄 알았는데 좋아하는 사람 앞에서는 말이 느려지고 얼굴이 붉어짐',
      match: '보더콜리', caution: '카피바라',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: '알파카', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: '복슬복슬한 털처럼 마음도 폭신한, 사람에게 잔뜩 기대고 싶은 마스코트',
      pros: ['사람을 보고 있으면 마음이 놓이는 편안한 존재감', '무리와 함께일 때 더 빛나는 협동심과 온화함', '별것 아닌 일에도 행복해하는 귀여운 감수성'],
      twist: '온순해 보여도 화나면 침을 정확히 쏘는 무서운 고집',
      match: '페르시안 고양이', caution: '독수리',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: '페르시안 고양이', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: '소파 위의 귀족, 아주 느린 걸음으로 집안의 모든 시선을 받는 우아함',
      pros: ['분위기만으로 공간을 고급스럽게 만드는 우아한 품격', '조용히 곁을 지키며 감정을 세밀하게 읽는 다정함', '느긋하게 즐길 줄 아는 여유'],
      twist: '우아한 척 하지만 털이 뭉치면 온종일 삐쳐 있는 소심한 공주님',
      match: '알파카', caution: '치타',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: '독수리', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: '높은 곳에서 세상을 내려다보는, 한 번 결정하면 뒤도 안 돌아보는 결단파',
      pros: ['멀리서 큰 그림을 읽는 탁월한 시야', '한 번 결정하면 흔들리지 않는 강한 결단력', '비바람을 뚫고 날아오르는 굳은 지구력'],
      twist: '차가운 판단파 같지만 자기 편이 욕먹는 건 못 참는 뜨거운 사람',
      match: '부엉이', caution: '토끼',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: '하프물범', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: '눈 위에서 뒹구는 천진난만한 얼굴, 보기만 해도 마음이 녹는 힐링 담당',
      pros: ['보는 사람의 마음을 부드럽게 풀어 주는 귀여운 마법', '추운 세상에서도 웃음을 잃지 않는 낙천성', '배를 동동거리며 누구에게나 다가가는 친근함'],
      twist: '순둥해 보이지만 바다에 들어가면 눈빛이 순간 달라지는 사냥꾼',
      match: '북극여우', caution: '사자',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'afghan', name: '아프간하운드', emoji: '🐕', c1: '#4a3f5c', c2: '#d9c4ff',
      tagline: '바람에 털이 나부끼는, 고급스러운 실루엣으로 길을 걷는 패션 아이콘',
      pros: ['멀리서도 확 눈에 띄는 세련된 스타일과 존재감', '자신만의 속도와 길을 고집하는 독립심', '낯선 자리도 우아하게 걸어 들어가는 배포'],
      twist: '도도한 귀족처럼 보여도 운동만 나가면 끝없이 달려서 뛰어노는 개구쟁이',
      match: '사막여우', caution: '카피바라',
      v: [0.52, 0.20, 0.51, 0.10, 0.72, 0.52, 0.50, 0.34] },
    { id: 'deer', name: '사슴', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: '숲속에서 가장 맑은 눈을 가진, 놀라면 온몸으로 감정이 드러나는 솔직한 친구',
      pros: ['상대의 작은 기분 변화까지 알아채는 섬세한 눈', '경계가 필요한 순간을 아는 영리한 본능', '가만히 있어도 시선을 끄는 맑고 단정한 분위기'],
      twist: '수줍어 보여도 마음먹으면 누구보다 과감하게 뛰어드는 반전',
      match: '토끼', caution: '흑표범',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: '판다', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: '흑백처럼 선이 분명한데, 대나무를 까먹는 표정은 세상에서 제일 무해한 대왕 판다',
      pros: ['좋고 싫음이 분명한 깔끔하고 솔직한 성격', '주변을 편하게 만드는 느긋한 유머 감각', '자기 속도대로 꾸준히 해내는 지구력'],
      twist: '평화주의자 같지만 잠을 방해하면 한없이 예민해지는 까칠함',
      match: '카피바라', caution: '치타',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: '코기', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: '짧은 다리로 세상에서 제일 신나게 달리는, 웃음이 넘치는 에너자이저',
      pros: ['분위기를 단번에 밝히는 넘치는 활력과 유머', '사람을 좋아해 어디서든 친구를 만드는 친화력', '작은 몸집에도 포기하지 않는 근성'],
      twist: '늘 신나 보여도 혼자 있을 때는 생각이 많아지는 은근한 감성파',
      match: '시바견', caution: '부엉이',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: '반달가슴곰', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: '나무에 등을 긁고 다가오는 위엄, 겉은 느긋하고 속은 누구보다 단단한 수호자',
      pros: ['큰 위기 앞에서도 흔들리지 않는 묵직한 책임감', '좋아하는 사람을 품어 주는 넓은 품', '힘을 뺄 줄도 아는 유연한 여유'],
      twist: '덩치만큼 무서울 줄 알았는데 벌꿀 얘기만 나오면 아이다운 순수함',
      match: '판다', caution: '사막여우',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: '부엉이', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: '밤이 되면 눈이 반짝, 세상의 비밀을 다 읽어 낸 듯한 지혜의 관찰자',
      pros: ['고개를 돌려 넓게 보는 뛰어난 관찰력', '쉽게 흥분하지 않는 냉정한 판단', '고요 속에서 답을 찾는 깊은 생각'],
      twist: '도사 같지만 호기심 많은 것 앞에서는 밤새 눈을 반짝이는 수다쟁이',
      match: '독수리', caution: '시바견',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: '돌고래', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: '물살을 가르며 웃는 얼굴, 어느 바다에서도 호감을 사는 사교계의 아이돌',
      pros: ['사람의 마음을 읽고 다가가는 뛰어난 소통 능력', '파도처럼 유연하게 흐름을 타는 적응력', '재치와 유머로 분위기를 살리는 순발력'],
      twist: '항상 밝아 보이지만 혼자 깊은 바다에 있는 시간이 꼭 필요함',
      match: '수달', caution: '독수리',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: '코알라', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: '하루 종일 나무 위에서 쿨쿨, 누구에게도 휘둘리지 않는 마이페이스의 극치',
      pros: ['주변이 아무리 소란해도 자기 공간을 지키는 멘탈', '좋아하는 것만 골라서 오래 사는 재주', '느긋한 미소로 사람을 편안하게 만드는 매력'],
      twist: '만사 귀찮아 보여도 진짜 좋아하는 일에는 밤새 집중하는 반전',
      match: '카피바라', caution: '보더콜리',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: '펭귄', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: '뒤뚱뒤뚱 걸어도 단정한 턱시도, 추위도 배도 마다 않는 성실 끝판왕',
      pros: ['어떤 상황에도 그룹을 지키는 강한 협동심', '힘든 목표도 단계별로 해내는 성실함', '추위와 고생을 웃음으로 이기는 낙관적인 배짱'],
      twist: '단정해 보이지만 물만 들어가면 물살을 가르는 초고속 스피드',
      match: '하프물범', caution: '치타',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: '토끼', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: '깡충깡충 뛰는 발처럼 마음도 잘 뛰는, 소리에 예민하고 다정한 분위기 메이커',
      pros: ['작은 움직임도 놓치지 않는 예민한 감각', '좋아하는 사람 앞에서 온갖 애정을 쏟는 순수함', '작은 구멍도 기가 막히게 활용하는 영리한 생존력'],
      twist: '하늘하늘 순해 보여도 화나면 단단히 베고 뒤돌아서는 무서운 단호함',
      match: '사슴', caution: '흑표범',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] }
  ];
  var BY_NAME = {};
  SPECIES.forEach(function (s) { BY_NAME[s.name] = s; });

  /* ── 이미지 특징 추출 (64×64 Canvas) ─────────────────────────────────── */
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
        /* Sobel: 가로(x) = 오른쪽 - 왼쪽, 세로(y) = 아래 - 위 */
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
    /* 픽셀 지문 해시 (FNV-1a 32bit, 4bit 양자화 견본) */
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

  /* ── 결정론적 매칭 엔진 ─────────────────────────────────────────────── */
  function matchSpecies(f) {
    var arr = SPECIES.map(function (sp) {
      var d = 0;
      for (var i = 0; i < 8; i++) {
        var dd = (f[FK[i]] - sp.v[i]) / FS[i];
        d += FW[i] * dd * dd;
      }
      return { sp: sp, d: Math.sqrt(d / FWS) };
    });
    arr.sort(function (a, b) { return a.d - b.d || (a.sp.id < b.sp.id ? -1 : 1); });
    var bucket = f.hash % 100;
    var rank = bucket < 42 ? 0 : bucket < 68 ? 1 : bucket < 86 ? 2 : 3;
    var main = arr[rank];
    var top3 = [main];
    for (var i = 0; i < arr.length && top3.length < 3; i++) {
      if (arr[i].sp.id !== main.sp.id) top3.push(arr[i]);
    }
    var sync = 97 - Math.min(11, main.d * 8) - rank * 2 + ((f.hash >>> 8) % 4) - 1;
    sync = clamp(Math.round(sync), 82, 97);
    return {
      ranked: arr, pickIndex: rank, main: main.sp, dist: main.d, sync: sync,
      top3: top3.map(function (x) { return { sp: x.sp, d: x.d }; })
    };
  }

  /* ── 관상 포인트 (사진 분석값) ───────────────────────────────────────── */
  function pointBars(f) {
    var eye = clamp(Math.round(35 + f.edge * 62), 35, 99);
    var aura = clamp(Math.round(38 + (f.bright * 0.45 + c01((f.warmth - 0.495) / 0.045) * 0.20 + (1 - c01(Math.abs(f.vert - 0.5) * 4)) * 0.35) * 60), 35, 99);
    var energy = clamp(Math.round(35 + (c01(f.contrast / 0.30) * 0.55 + c01(f.sat / 0.22) * 0.45) * 64), 35, 99);
    var eyeLb = f.edge >= 0.62 ? '날렵한 눈매' : f.edge >= 0.42 ? '총기로운 눈매' : '부드러운 눈매';
    var auraLb = f.bright >= 0.58 ? '화사하고 맑은' : f.bright <= 0.30 ? '그윽하고 차분한' : '은은하고 편안한';
    var energyLb = energy >= 72 ? '뿜뿜하는 에너지' : energy >= 55 ? '적당히 안정된 힘' : '잔잔하게 가라앉은';
    return [
      { key: '눈매', lb: eyeLb, v: eye },
      { key: '분위기', lb: auraLb, v: aura },
      { key: '에너지', lb: energyLb, v: energy }
    ];
  }

  /* ── 🔮 전통 관상 관점 풀이 (같은 분석값으로 동적 생성) ─────────────── */
  var ELM = {
    su: { label: '수(水)', key: '침착함', color: '#6fb2ff', tip: '깊은 네이비·블랙 계열과 차분한 표정, 물처럼 천천히 호흡하는 습관' },
    geum: { label: '금(金)', key: '결단력', color: '#e3e3ea', tip: '화이트·실버 포인트와 또렷한 인상, 말끝을 단정히 맺는 습관' },
    hwa: { label: '화(火)', key: '열정', color: '#ff7b7b', tip: '붉은·주황 포인트와 밝은 미소, 햇살 아래에서 기운을 충전하기' },
    to: { label: '토(土)', key: '안정감', color: '#e0b05a', tip: '베이지·브라운 계열과 편안한 미소, 규칙적인 식사와 산책' },
    mok: { label: '목(木)', key: '성장력', color: '#5fcf96', tip: '그린·민트 포인트와 자연스러운 표정, 초록을 가까이 두기' }
  };
  var TYPES = {
    su: { name: '외유내강형', line: '조용히 가라앉은 물처럼 겉은 차분하나 속에 단단한 힘을 품은 인상이에요.' },
    geum: { name: '결단돌파형', line: '선이 또렷한 금처럼 옳다고 믿는 길을 곧게 밀고 나가는 인상이에요.' },
    hwa: { name: '열정발산형', line: '밝게 타오르는 불처럼 주변을 환하게 데우는 인상이에요.' },
    to: { name: '온화신뢰형', line: '넓은 대지처럼 곁에 있으면 마음이 놓이는 신뢰형 인상이에요.' },
    mok: { name: '성장영감형', line: '곧게 자라는 나무처럼 천천히, 그러나 꺾이지 않고 뻗어 가는 인상이에요.' }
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
    var firstLine = e1.label + '의 ' + e1.key + '과 ' + e2.label + '의 ' + e2.key + '이 섞인 ' + ty.name + ' 인상';
    var firstNote = ty.line + ' ' + e1.label + ' 기운이 바탕을 이루고 ' + e2.label + ' 기운이 한 줄기 선을 더해 줍니다.';

    /* 관상 3대 복 */
    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [
      { key: '재물복', v: jaemul },
      { key: '귀인복', v: gwiin },
      { key: '대인·매력복', v: maeryeok }
    ];

    /* 상정 · 중정 · 하정 */
    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = '상정(上停)이 환하게 열린 인상 — 이마 기운이 맑아 생각이 빠르고 일찍 자기 길을 잡는 총명한 상이에요.';
    else if (f.top < 0.3) sang = '상정은 고요하게 가려진 인상 — 이마가 차분해 겉보다 속이 깊고, 뒤로 갈수록 빛을 보는 대기만성 결이에요.';
    else sang = '상정이 고르게 자리한 인상 — 생각과 의지의 균형이 좋아 꾸준히 자기 판을 키워 가는 상이에요.';

    if (e >= 0.60 && c >= 0.15) jung = '눈빛과 중정(中停)의 선이 날렵하고 또렷해 판단이 빠르고 결단이 분명한 인상이에요.';
    else if (e >= 0.40) jung = '중정이 안정되고 눈빛이 고요해, 상대 말을 끝까지 듣는 신뢰감을 줘요.';
    else jung = '눈매가 부드럽고 중정이 넓어 편안함과 포용력을 주는 인상이에요.';

    if (f.bot >= 0.48 && warm > 0.15) ha = '하정(下停)이 따뜻하고 입매가 부드러운 편 — 말이 많지 않아도 주변에 온기가 도는 인상이에요.';
    else if (f.bot < 0.3) ha = '하정이 단정하게 다문 인상 — 감정을 쉽게 드러내지 않지만 한 번 표현하면 진심이 오래 남아요.';
    else ha = '하정이 고르게 받쳐 주는 인상 — 마무리가 깔끔하고 약속을 지키는 힘이 있어요.';

    /* 초년 · 중년 · 말년 흐름 */
    var early;
    if (f.top >= f.bot + 0.03) early = '산뜻하게 열리는 흐름 — 새 환경에도 눈치 빠르게 적응하며 자기 세계를 일찍 찾아요.';
    else if (f.top < f.bot - 0.05) early = '조금 느리게 피는 흐름 — 서툰 시절의 경험이 뒤로 갈수록 단단한 밑천이 돼요.';
    else early = '고르게 자라는 흐름 — 큰 기복 없이 자기 페이스로 기초를 차근차근 쌓아요.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = '실력이 선으로 드러나는 흐름 — 판단과 추진력이 살아나 자기 자리를 또렷하게 굳혀요.';
    else if (b >= 0.55) middle = '밝게 확장되는 흐름 — 사람과 기회가 모이고 이름을 알리기 좋은 때예요.';
    else middle = '조용히 쌓아 올리는 흐름 — 꾸준함과 신뢰가 가장 큰 무기가 돼요.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = '넉넉하고 따뜻한 흐름 — 곁에 사람이 모이고 베푼 만큼 온기가 돌아오는 결이에요.';
    else if (b < 0.35) late = '깊고 그윽하게 익는 흐름 — 젊을 때 모은 내공이 조용히 빛을 내는 결이에요.';
    else late = '편안하고 안정된 흐름 — 무리하지 않고 자기 리듬을 지키면 오래 건강하게 누려요.';

    return {
      top1: k1, top2: k2, top3: order[2],
      el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote,
      summary: firstLine,
      fortunes: fortunes,
      parts: [
        { key: '상정 · 이마 기운', text: sang },
        { key: '눈빛 · 중정', text: jung },
        { key: '입매 · 하정', text: ha }
      ],
      life: [
        { key: '초년', text: early },
        { key: '중년', text: middle },
        { key: '말년', text: late }
      ],
      tip: e1.tip + '. ' + (k1 === 'geum' || k1 === 'su' ? '표정은 살짝 웃는 듯이 두면 금상첨화예요.' : '시선을 오래 마주치면 좋은 인상이 더해져요.'),
      animalLine: '기운은 ' + e1.label + '의 ' + e1.key + ', 결은 ' + m.main.name + '의 기세와 맞닿아 있어요.'
    };
  }

  /* ── 결과 HTML ───────────────────────────────────────────────────────── */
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
    var pros = sp.pros.map(function (p, i) {
      return '<li><b>' + (i + 1) + '</b>' + esc(p) + '</li>';
    }).join('');
    var parts = g.parts.map(function (p) {
      return '<div class="an-part"><b>' + esc(p.key) + '</b><p>' + esc(p.text) + '</p></div>';
    }).join('');
    var life = g.life.map(function (p) {
      return '<div><b>' + esc(p.key) + '</b><span>' + esc(p.text) + '</span></div>';
    }).join('');
    var ad = '';
    try {
      ad = (typeof G.DAYLUCK_AD_SLOT === 'function')
        ? G.DAYLUCK_AD_SLOT('animal-result-banner', 'animal')
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">광고</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 동물관상 · 사진 분석 결과</div>' +
        /* ① 맨 위: 왼쪽 사진 / 오른쪽 동물 (나란히 2열) */
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="내가 올린 사진"></div><span class="an-side-cap">내 사진</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">싱크로율 <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">닮은 동물</span>' +
          '</div>' +
        '</div>' +
        /* ② 그 바로 아래: 반전 한 줄 + 장점 3 + 반전 매력 + 관상 포인트 + 짝꿍/주의 + TOP3 */
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec">' +
          '<div class="an-sec-h">이 동물의 장점 3가지</div>' +
          '<ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ 반전 매력</b>' + esc(sp.twist) + '</div>' +
        '</div>' +
        '<div class="an-sec">' +
          '<div class="an-sec-h">관상 포인트 분석 <span class="an-sec-sub">내 사진 분석값</span></div>' +
          '<div class="an-bars">' + barsHTML(bars, 'point') + '</div>' +
        '</div>' +
        '<div class="an-sec">' +
          '<div class="an-sec-h">잘 맞는 짝꿍 · 주의할 동물</div>' +
          '<div class="an-pair">' +
            '<div class="good"><span>💛 잘 맞는 짝꿍</span><b>' + esc(sp.match) + '</b></div>' +
            '<div class="warn"><span>⚡ 주의할 동물</span><b>' + esc(sp.caution) + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="an-sec">' +
          '<div class="an-sec-h">닮은 동물 TOP 3</div>' +
          '<ul class="an-top3">' + top3 + '</ul>' +
        '</div>' +
        /* ③ 그 아래: 🔮 전통 관상 관점 풀이 */
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 전통 관상 관점 풀이</div>' +
          '<div class="an-gwan-type"><span class="k">첫인상 · 기운형</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">관상 3대 복 <span>사진 분석값 기반</span></div>' +
          '<div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">부위별 인상 포인트 <span>상정 · 중정 · 하정</span></div>' +
          parts +
          '<div class="an-gwan-h">초년 · 중년 · 말년 흐름</div>' +
          '<div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 관상 기준 한 줄 개운 팁</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' 전통 관상학의 표현을 빌린 재미·참고용 풀이예요.</p>' +
        '</div>' +
        ad +
        /* ④ 맨 아래: 이미지 저장 + 결과 복사·공유 + 다시 하기 */
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 결과 카드 이미지 저장</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 결과 복사·공유하기</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">다른 사진으로 다시 하기</button>' +
        '</div>' +
        '<p class="an-disclaimer">운세·관상은 재미와 참고용이며, 사진은 이 기기 밖으로 나가지 않아요.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 홍월 사주 · 동물관상\n' +
      '내 안의 닮은 동물은 【' + sp.name + '】 ' + sp.emoji + ' (싱크로율 ' + m.sync + '%)\n' +
      '“' + sp.tagline + '”\n' +
      '🔮 관상 한 줄: ' + g.firstLine + '\n' +
      '👉 내 닮은 동물도 보기: https://dayluck.net/#animal';
  }

  /* ── 결과 카드 이미지 저장 (Canvas) ─────────────────────────────────── */
  function hexRgb(hex) {
    var h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a) { var c = hexRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawCover(ctx, img, x, y, w, h) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var sr = w / h, ir = iw / ih, sx = 0, sy = 0, sw = iw, sh = ih;
    if (ir > sr) { sw = ih * sr; sx = (iw - sw) / 2; } else { sh = iw / sr; sy = (ih - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function wrapLines(ctx, text, maxW) {
    var lines = [], line = '', i, ch;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      if (ctx.measureText(line + ch).width > maxW && line.length) { lines.push(line); line = ch; }
      else line += ch;
    }
    if (line.length) lines.push(line);
    return lines;
  }
  function fitFont(ctx, text, weight, size, family, maxW, minSize) {
    var s = size;
    while (s > minSize) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 2;
    }
    return s;
  }

  function buildCardCanvas(photoImg, m, f, g) {
    var W = 1080, H = 1350;
    var cv = DOC.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var sp = m.main;
    var KR = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    /* 배경 */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#15090f'); bg.addColorStop(0.55, '#0f0a0e'); bg.addColorStop(1, '#070608');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var gl = ctx.createRadialGradient(W, 0, 0, W, 0, 640);
    gl.addColorStop(0, 'rgba(255,47,85,0.34)'); gl.addColorStop(1, 'rgba(255,47,85,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    var gl2 = ctx.createRadialGradient(0, H, 0, 0, H, 620);
    gl2.addColorStop(0, rgba(sp.c2, 0.20)); gl2.addColorStop(1, rgba(sp.c2, 0));
    ctx.fillStyle = gl2; ctx.fillRect(0, 0, W, H);

    /* 헤더 */
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffd479';
    ctx.font = '900 34px ' + KR; ctx.textAlign = 'left';
    ctx.fillText('홍월 사주 · 동물관상', 80, 92);
    ctx.fillStyle = '#c9b98f';
    ctx.font = '700 28px ' + KR; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    /* 왼쪽: 내 사진 */
    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + KR;
    ctx.fillText('내 사진', px + pw / 2, 668);

    /* 오른쪽: 동물 아트 배지 */
    var cx = 770, cy = 360, R = 152;
    var bg2 = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    bg2.addColorStop(0, sp.c1); bg2.addColorStop(1, sp.c2);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = bg2; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
    ctx.font = '150px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(sp.emoji, cx, cy + 8);
    ctx.textBaseline = 'alphabetic';
    /* 화살표 */
    ctx.font = '900 64px ' + KR; ctx.fillStyle = '#ffd479'; ctx.textAlign = 'center';
    ctx.fillText('→', 592, 380);
    ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + KR;
    ctx.fillText('닮은 동물', cx, 668);

    /* 종 이름 + 싱크로율 */
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, KR, 920, 56);
    ctx.font = '900 ' + ns + 'px ' + KR;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + KR;
    ctx.fillText('싱크로율 ' + m.sync + '%', W / 2, 842);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(140, 872); ctx.lineTo(W - 140, 872); ctx.stroke();

    /* 반전 한 줄 */
    ctx.fillStyle = '#f5f3f4'; ctx.font = '800 44px ' + KR;
    var tl = wrapLines(ctx, '“' + sp.tagline + '”', 900);
    if (tl.length > 3) { tl = tl.slice(0, 3); tl[2] = tl[2].slice(0, -1) + '…”'; }
    var ty0 = 934;
    tl.forEach(function (line, i) { ctx.fillText(line, W / 2, ty0 + i * 58); });
    if (tl.length === 1) ty0 += 0; else ty0 += 0;
    var afterTag = ty0 + (tl.length - 1) * 58;

    /* 관상 핵심 한 줄 */
    var gy = afterTag + 66;
    ctx.fillStyle = '#ffb86b'; ctx.font = '800 30px ' + KR;
    ctx.fillText('🔮 관상 핵심 한 줄', W / 2, gy);
    ctx.fillStyle = '#ffe7b0'; ctx.font = '700 34px ' + KR;
    var glines = wrapLines(ctx, g.firstLine, 940);
    if (glines.length > 2) { glines = glines.slice(0, 2); glines[1] = glines[1].slice(0, -1) + '…'; }
    glines.forEach(function (line, i) { ctx.fillText(line, W / 2, gy + 48 + i * 46); });
    var afterGwan = gy + 48 + (glines.length - 1) * 46;

    /* TOP 3 */
    var top3line = 'TOP 3  ' + m.top3.map(function (t, i) { return (i + 1) + '. ' + t.sp.name; }).join('  ·  ');
    ctx.fillStyle = '#b8b2ba';
    var ts = fitFont(ctx, top3line, '700', 28, KR, 920, 20);
    ctx.font = '700 ' + ts + 'px ' + KR;
    ctx.fillText(top3line, W / 2, Math.min(afterGwan + 66, 1272));

    /* 워터마크 */
    ctx.fillStyle = '#ffd479'; ctx.font = '800 28px ' + KR;
    ctx.fillText('홍월 사주 · dayluck.net', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + KR;
    ctx.fillText('재미로 보는 동물관상 · 관상 풀이', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) {
    var a = DOC.createElement('a');
    a.href = url; a.download = filename;
    a.style.display = 'none';
    DOC.body.appendChild(a); a.click();
    setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800);
  }

  /* ── 상태 & 동작 ─────────────────────────────────────────────────────── */
  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) {
    if (!btn) return;
    var old = btn.getAttribute('data-old') || btn.textContent;
    btn.setAttribute('data-old', old);
    btn.textContent = msg;
    clearTimeout(btn._anT);
    btn._anT = setTimeout(function () { btn.textContent = old; }, 2400);
  }

  function fallbackCopy(text) {
    try {
      var ta = DOC.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      DOC.body.appendChild(ta); ta.focus(); ta.select();
      var ok = false;
      try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; }
      DOC.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyShare(text, btn) {
    function done(ok) {
      if (ok) { flash(btn, '✅ 복사 완료! 붙여넣기 하세요'); }
      else { try { G.prompt('아래 문구를 길게 눌러 복사해 주세요', text); } catch (e) { } }
    }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else { done(fallbackCopy(text)); }
  }

  function saveImage(btn) {
    var L = state.last;
    if (!L) return;
    flash(btn, '🖼 카드 만드는 중…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-animal-' + L.m.main.id + '.png';
        function go(url, revoke) {
          triggerDownload(url, name);
          flash(btn, '✅ 결과 카드 저장됨!');
          if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000);
        }
        if (cv.toBlob) {
          cv.toBlob(function (blob) {
            if (blob) go(URL.createObjectURL(blob), true);
            else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ 저장이 어려워요. 길게 눌러 사진 저장해 주세요'); } }
          }, 'image/png');
        } else { go(cv.toDataURL('image/png'), false); }
      } catch (e) { flash(btn, '⚠ 이미지 저장이 안 됐어요'); }
    };
    img.onerror = function () { flash(btn, '⚠ 이미지 저장이 안 됐어요'); };
    img.src = L.url;
  }

  function clearTimers() {
    state.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    state.timers = [];
  }

  function reset() {
    state.token++;
    clearTimers();
    state.last = null;
    var r = $('an-result'), idle = $('an-idle'), wrap = $('an-preview-wrap'), drop = $('an-drop');
    if (r) r.innerHTML = '';
    if (wrap) wrap.hidden = true;
    if (idle) idle.hidden = false;
    if (drop) drop.classList.remove('dragover');
    var f1 = $('an-file'), f2 = $('an-cam'), pv = $('an-preview');
    if (f1) f1.value = ''; if (f2) f2.value = '';
    if (pv) { pv.removeAttribute('src'); }
    var root = $('animal'); if (root) { try { root.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } }
  }

  function handleFile(file) {
    if (!file) return;
    var okType = (file.type && /^image\//.test(file.type)) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name || '');
    if (!okType) { alert('이미지 파일만 올릴 수 있어요 (JPG · PNG · WEBP)'); return; }
    var token = ++state.token;
    clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file);
    state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) { alert('사진을 불러오지 못했어요. 다른 사진으로 다시 해 주세요.'); } };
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
    var texts = ['눈매·윤곽·분위기·색감 분석 중…', '눈매 분석 중…', '윤곽·분위기 분석 중…', '색감 분석 중…', '닮은 동물 찾는 중…'];
    if (stx) stx.textContent = texts[0];
    var steps = [
      [0, 1, 50], [300, 2, 62], [560, 3, 76], [820, 4, 90]
    ];
    steps.forEach(function (s) {
      state.timers.push(setTimeout(function () {
        if (token !== state.token) return;
        if (stx) stx.textContent = texts[s[1]];
        if (fill) fill.style.width = s[2] + '%';
      }, s[0]));
    });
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
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>사진을 분석하지 못했어요. 다른 사진으로 다시 해 주세요.</p></div>';
      }
    }, 1250));
  }

  function bind() {
    var root = $('animal');
    if (!root) return;
    var f1 = $('an-file'), f2 = $('an-cam'), drop = $('an-drop');
    function onPick(ev) {
      var file = ev.target.files && ev.target.files[0];
      handleFile(file);
      ev.target.value = '';
    }
    if (f1) f1.addEventListener('change', onPick);
    if (f2) f2.addEventListener('change', onPick);
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (evn) {
        drop.addEventListener(evn, function (ev) { ev.preventDefault(); ev.stopPropagation(); drop.classList.add('dragover'); });
      });
      ['dragleave', 'dragend'].forEach(function (evn) {
        drop.addEventListener(evn, function (ev) { ev.preventDefault(); ev.stopPropagation(); drop.classList.remove('dragover'); });
      });
      drop.addEventListener('drop', function (ev) {
        ev.preventDefault(); ev.stopPropagation(); drop.classList.remove('dragover');
        var dt = ev.dataTransfer;
        if (dt && dt.files && dt.files.length) handleFile(dt.files[0]);
      });
    }
    root.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-an-act]') : null;
      if (!b) return;
      var act = b.getAttribute('data-an-act');
      if (act === 'again') reset();
      else if (act === 'share') {
        if (state.last) copyShare(shareText(state.last.m, state.last.f, state.last.g), b);
      } else if (act === 'save') saveImage(b);
    });
  }

  function init() {
    if (state.mounted || !DOC) return;
    var root = $('animal');
    if (!root) return;
    state.mounted = true;
    root.innerHTML = '' +
      '<h2>동물관상 · 내 안의 닮은 동물</h2>' +
      '<p class="sub">사진 한 장이면 충분해요. 30마리 동물 중 나와 가장 닮은 동물과 <b>관상 관점</b>까지 재미있게 풀어 드려요.</p>' +
      '<div class="an-privacy">🔒 올린 사진은 서버에 저장·전송되지 않고 내 기기 안에서만 분석해요.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>사진을 여기로 끌어다 놓거나 아래 버튼을 눌러 주세요</b>' +
          '<p class="sub" style="margin:2px 0 0">정면 얼굴 사진이면 더 잘 맞아요 · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 사진 선택</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 카메라로 찍기</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="내가 올린 사진 미리보기"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">눈매·윤곽·분위기·색감 분석 중…</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>';
    bind();
  }

  /* ── 공개 API ───────────────────────────────────────────────────────── */
  G.DAYLUCK_ANIMAL = {
    version: '1.0',
    species: SPECIES,
    count: SPECIES.length,
    analyze: extractFeatures,
    match: matchSpecies,
    gwan: buildGwan,
    points: pointBars,
    shareText: shareText,
    _state: state
  };

  if (DOC) {
    if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
