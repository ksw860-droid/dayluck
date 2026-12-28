/*!
 * ja-tarot.js — DayLuck 日本語版 タロット占い（大アルカナ22枚・3枚スプレッド）
 *  · テーマ5種 · 正位置/逆位置 · 過去・現在・未来の3枚引き · 3枚の組み合わせ総合リーディング
 *  · カード別の深掘り解釈（象徴・いまの状況・テーマ別・注意点・実践アドバイス）・もう一度引く・結果コピー
 *  ※ 娯楽・参考用のコンテンツです。
 */
(function () {
  'use strict';
  var G = (typeof window !== 'undefined') ? window : {};
  var DOC = (typeof document !== 'undefined') ? document : null;

  var TOPICS = [
    { id: 'all', label: '總體', q: '現在的我最需要什麼樣的流勢？' },
    { id: 'love', label: '戀愛・復合', q: '戀愛與緣分的流勢如何？' },
    { id: 'money', label: '金錢・財運', q: '金錢與成果的流勢如何？' },
    { id: 'work', label: '工作・方向', q: '工作與接下來方向如何？' },
    { id: 'people', label: '人際關係', q: '與人的關係如何？' }
  ];
  var POS = [
    { name: '過去 · 背景', short: '過去', hint: '這件事開始的背景，以及一路以來的流勢' },
    { name: '現在 · 核心', short: '現在', hint: '現在最核心的能量' },
    { name: '未來 · 建議', short: '未來', hint: '接下來要前往的方向與建議' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    '火': { color: '紅・朱', time: '上午11點～下午1點', txt: '幹勁・推進力・決斷' },
    '水': { color: '深藍・青綠', time: '晚上9點～11點', txt: '感情・直覺・關係' },
    '風': { color: '水藍・淡黃', time: '上午7點～9點', txt: '思考・對話・資訊' },
    '土': { color: '綠・砂色', time: '下午1點～3點', txt: '現實・金錢・穩定' }
  };

  var TAROT = [
    {
      id: 0, name: '愚者', en: 'The Fool', elem: '風', astro: '天王星', glyph: '✧',
      up: {
        kw: ['新的開始', '純真', '冒險', '自由'],
        sym: '站在懸崖邊仍踏出一步的年輕人。愚者並非無知，而是代表「明知還不知道，卻仍願意出發的勇氣」。正因為行李減到最少，才能輕盈地跳躍。',
        now: '先把習慣的框架放到一旁，對第一次嘗試的事敞開心吧。比起等待完美的計畫，就算很小，先開始更能打開運勢。',
        t: { all: '意想不到的提案或新環境會到來。「總之先試試看」的輕盈是關鍵。', love: '新的緣分、或關係的新開始。比起計算，順著心動走看看吧。對能長久走下去的對象，用初次見面時的心情去約會吧。', money: '能看到小小播種或新副業的入口。不要一次押大錢，用輸了也不心疼的金額試試。', work: '新專案、轉職、新學習的氣息。即使看起來經驗不深，學習的姿態會引來貴人。', people: '與初次見面的人的緣分打開。忘了年齡和立場，輕鬆聊聊吧。' },
        warn: '衝動與準備不足。看不見懸崖下，並不代表就安全。',
        tip: '今天把一直拖延的「一小步」挑一件，馬上做做看吧。'
      },
      rev: {
        kw: ['猶豫', '魯莽', '迷失方向', '恐懼'],
        sym: '倒立的愚者有兩張臉：不是背對懸崖僵在原地，就是閉著眼睛往下跳。這是學習「自由」另一個名字——「責任」的時候。',
        now: '若你踏不出去，就把恐懼的真面目寫在紙上。相反的，若是魯莽地衝進去，請停下來確認條件。',
        t: { all: '計畫容易走偏，心與行動容易不一致。放慢速度，重新對齊就是下一步。', love: '攻勢太強容易變成對方的負擔。等對方的步調，慢慢把真心表現出來。', money: '注意衝動購物或沒有準備的支出。「總會有辦法」的期待是禁忌。', work: '容易沒有方向、只是白忙。把優先順序寫成一行再開始。', people: '玩笑話容易引起誤會，先確認一下彼此對玩笑的界線。' },
        warn: '把決定一再往後拖，或相反的沒確認就跳進去。',
        tip: '如果現在非決定不可，先放一晚，早上再只決定一個可以改變的小行動吧。'
      }
    },
    {
      id: 1, name: '魔術師', en: 'The Magician', elem: '風', astro: '水星', glyph: '∞',
      up: {
        kw: ['執行力', '專注', '才能', '計畫'],
        sym: '一手向天、一手向地的魔術師。桌上火・水・風・土四元素齊全。這張牌告訴你「需要的東西早已在你手中」。',
        now: '從你擁有的才能中挑一項，把它變成看得見的形狀。比起等證照或完美的條件，用現在的工具開始才會贏。',
        t: { all: '言語與行動朝同一個方向時就會出成果。對話、企劃、業務特別順流。', love: '心意容易傳達的一天。把心化成言語，自己主動聯絡看看。', money: '把才能變成錢的靈感會浮現。今天整理估價單、單價、標價吧。', work: '有利於簡報、企劃、交涉。備好資料，先取得主導權。', people: '你的話語會聚集人。說明要短，例子要清楚好懂。' },
        warn: '只有嘴巴先跑，或太相信才能而急躁。',
        tip: '從手邊的東西裡，挑一個「馬上能給客戶或同事看」的，今天開始吧。'
      },
      rev: {
        kw: ['分散', '過度自信', '光說不練', '猶豫'],
        sym: '倒立的魔術師，咒文記得，手卻停了下來；或是使了力，方向卻歪了。不是沒有才能，而是該把要做的事收斂成一件的時候。',
        now: '這個也做、那個也做，結果什麼都沒完成。今天只留一件，其他先放著。',
        t: { all: '計畫很多，執行卻跟不上。比起說得冠冕堂皇，小小的完成更重要。', love: '注意言行出現落差。約定要再確認一次。', money: '小心保證賺錢的話術。計算兩次，支出一次。', work: '容易發現文件或契約的錯誤。送出前再看一次。', people: '想避免誤會，真心話要短也要直接說。' },
        warn: '分散與過度自信 — 一次只做一件。',
        tip: '現在做的事挑一件設個30分鐘計時器，把它做到最後吧。'
      }
    },
    {
      id: 2, name: '女祭司', en: 'The High Priestess', elem: '水', astro: '月亮', glyph: '☽',
      up: {
        kw: ['直覺', '秘密', '沉默', '內在'],
        sym: '坐在簾幕之後、兩柱之間的女祭司。她不說卻全都知道。就像月光映在水面，答案在喧囂之外的安靜角落。',
        now: '不急，先觀察。比起看得見的資訊，留在心底的感覺更重要。',
        t: { all: '還沒浮上檯面的資訊、藏在心裡的體悟是關鍵。越靜靜守候越看得清楚。', love: '對方是用氣氛而非言語傳達的人。別硬逼，拉開一點距離去讀心。', money: '比起大動作，是偷偷存錢、聰明看清楚的時期。別只聽別人的推薦就決定。', work: '讀出資料與數字背後的能力會出來。別急著給答案，先收集資訊。', people: '當傾聽者會讓信任加深。秘密要守好。' },
        warn: '想太多而動不了、懷疑太多而閉上心。',
        tip: '今天只為自己留10分鐘安靜的時間，把浮現的直覺記下來吧。'
      },
      rev: {
        kw: ['杞人憂天', '執著', '秘密外洩', '不安'],
        sym: '倒立的女祭司，是直覺被換成了不安的狀態。別被看不見的東西牽著走，這是把腳踏回地面的訊號。',
        now: '是不是在腦中把最壞的劇本越吹越大？把事實和想像分開寫出來看看。',
        t: { all: '隱瞞或自以為是容易成為煩惱的種子。把心事說出來會輕鬆許多。', love: '別過度解讀對方的態度。沒有確認過的不安，就放手吧。', money: '把偷偷花的錢、模糊的支出弄清楚。看得見就會帶來安心。', work: '資訊確認容易鬆懈。別跟著傳聞走，確認第一手資訊。', people: '秘密容易外洩的時候。重要的話要選對象說。' },
        warn: '杞人憂天與沒有根據的成見。',
        tip: '把在意的一件事，跟信任的人說說看吧。'
      }
    },
    {
      id: 3, name: '皇后', en: 'The Empress', elem: '土', astro: '金星', glyph: '♀',
      up: {
        kw: ['豐盛', '母性', '成果', '美'],
        sym: '被麥田圍繞、從容坐著的皇后。她知道如何播種、澆水、等待收成。是給予與接受自然循環的豐盛之牌。',
        now: '別急，好好珍惜培育的過程。你的溫柔與感性會吸引人與金錢。',
        t: { all: '心平氣和的一天。把身邊整理得舒服，運勢會更開。', love: '包容的愛會成為魅力的一天。溫暖的話語、親手做的菜、一起相處的時間會滋養緣分。', money: '收成的季節。能一邊享受一邊想辦法存錢。只要注意別太奢華。', work: '在培育、教導、創意類的工作上會有力量。用長遠的眼光養育種子。', people: '會照顧人的特質會引來人。只是注意別給得太多。' },
        warn: '過度寵溺、過於被動。',
        tip: '今天挑一樣讓五感喜悅的東西，例如喜歡的花或茶，放進生活裡吧。'
      },
      rev: {
        kw: ['過度照顧', '白忙一場', '自我犧牲', '停滯'],
        sym: '倒立的皇后，是給得太多而掏空了自己，或是無法好好接收成果。先滿足自己，是滿足周圍的捷徑。',
        now: '是不是為了別人太努力了？今天先幫自己預約時間。',
        t: { all: '體貼容易白費的時候。別過度想像對方的心情，仔細確認吧。', love: '是不是傾注太多愛而累了？先珍惜自己，關係就會調整好。', money: '太大方錢包容易變輕。先定好這個月的預算吧。', work: '創意卡關。散步或泡澡等讓身體放鬆，靈感就會回來。', people: '管太多反而變成雞婆。守護的溫柔也很重要。' },
        warn: '自我犧牲與攬太多在身上。',
        tip: '今天向某人提出一個「請求」吧。被依靠也是愛的一種。'
      }
    },
    {
      id: 4, name: '皇帝', en: 'The Emperor', elem: '火', astro: '牡羊座', glyph: '♈',
      up: {
        kw: ['秩序', '責任', '統率', '穩定'],
        sym: '穩穩坐在王座上的皇帝。以堅強的意志與規則治理國家。不被情緒牽著走，守住約定與秩序來建立信任的牌。',
        now: '立計畫、定規則往前進的時候。你的領導力會被考驗，但成果會跟著來。',
        t: { all: '按部就班行動事情就會推進的一天。早上先把優先順序定好。', love: '誠實會被感受到的一天。想談未來的話，正是好時機。', money: '錢包管理會很俐落的一天。檢視固定開銷與契約會更安心。', work: '在有責任的位置上被評價的一天。報告要結論先說、簡潔有力。', people: '被依靠的同時，也給人一點難以親近的印象。別忘了笑容。' },
        warn: '不知變通、愛強加於人。',
        tip: '今天把要做的事只寫三件在紙上，照重要順序排好，先完成第一件。'
      },
      rev: {
        kw: ['獨斷', '支配', '不負責任', '壓力'],
        sym: '倒立的皇帝，是控制得太多，或反過來怕依靠別人而逃避責任。這是學習如何運用力量的時候。',
        now: '是不是連別人怎麼做都要管？挑一件可以放手的事，交給別人試試。',
        t: { all: '想硬推到底會招來反彈。該讓的地方就讓。', love: '注意高高在上的姿態與束縛。尊重對方的自由，關係就會鬆開。', money: '別急著做大決定。條件要在書面上確認後再說。', work: '與上位者的關係容易卡卡的時候。把事實整理好，冷靜面對。', people: '別太主張自己是對的。先把對方的話聽完。' },
        warn: '支配與不負責任 — 力量越放手越會回來。',
        tip: '今天決定一件「交給別人」的事，別太在意結果，在旁邊看著就好。'
      }
    },
    {
      id: 5, name: '教皇', en: 'The Hierophant', elem: '土', astro: '金牛座', glyph: '♉',
      up: {
        kw: ['傳統', '學習', '建言', '信賴'],
        sym: '站在寺院前講道的教皇。守護並傳遞世代相傳的智慧與習俗，也是師徒與學習之牌。',
        now: '別一個人煩惱，向有經驗的人請教。照著規矩走，現在是最快的方式。',
        t: { all: '長輩或專家的建議會有幫助的一天。坦率學習的姿態會招來好運。', love: '容易走向認真誠實關係的時候。確認彼此共同的價值觀。', money: '穩健的方法才吉。把保險、制度等機制變成自己的盟友。', work: '證照、研修、傳統的流程會成為助力。模仿前輩的做法看看。', people: '與長輩的緣分會擴大。重視禮儀與感謝。' },
        warn: '太墨守成規、對別人言聽計從。',
        tip: '向信任的前輩或專家，只請教一件現在的煩惱吧。'
      },
      rev: {
        kw: ['羈絆', '形式主義', '反彈', '自己的一套'],
        sym: '倒立的教皇，是對規矩感到窒息，或反過來想打破框架走自己的路。重要的是重新問自己：為了什麼而守。',
        now: '是不是因為「以前就是這樣」而照做？確認這條規則對自己是否真的必要。',
        t: { all: '不被形式綁住、嘗試自己作法的時候。但別忘了禮貌。', love: '是否被旁人的眼光或舊價值觀綁住？以兩人的幸福為標準吧。', money: '檢視一直付著的東西是否真的需要。解約也是選項。', work: '對舊做法感到疑問的話，先從小地方提出改善。', people: '比起規矩，更珍惜心的連結。' },
        warn: '為了反彈而反彈、失了禮數。',
        tip: '今天把一件「已經成了習慣，卻說不出為什麼要做」的事停下來吧。'
      }
    },
    {
      id: 6, name: '戀人', en: 'The Lovers', elem: '風', astro: '雙子座', glyph: '♊',
      up: {
        kw: ['愛', '選擇', '和諧', '緣分'],
        sym: '描繪兩個人與天使的戀人牌。表達心意相通的喜悅，同時也表示「要選哪一個」的重要決斷。關鍵是對自己的心誠實。',
        now: '選擇真心被吸引的東西吧。與人的緣分也一樣，你越用真心面對，就會越深。',
        t: { all: '與人的連結會成為力量的一天。重要選擇以「喜不喜歡」為軸就不會迷惘。', love: '緣分加深的一天。告白或約會邀約也是好時機。坦率傳達心意吧。', money: '適合討論兩人共用的錢或共同計畫的時候。公平才吉。', work: '團隊合作發光的一天。和合拍的夥伴搭檔會很有力量。', people: '越敞開心，能互相理解的人就越多。' },
        warn: '出於溫柔的優柔寡斷。該決定的事就要決定。',
        tip: '今天向重要的人傳一句「謝謝」或「想見你」吧。'
      },
      rev: {
        kw: ['迷惘', '錯身', '不和諧', '誘惑'],
        sym: '倒立的戀人。選不出來而原地踏步，或是心與行動錯開而產生誤會。這是重新看清真正重要之物的訊號。',
        now: '是不是被好幾個魅力吸引得眼花撩亂？決定一個，心就會輕鬆。',
        t: { all: '選擇一再往後拖，事情容易變得複雜。對現在的心情誠實吧。', love: '容易產生誤會或錯身的時候。與其互相猜，不如用言語確認。', money: '注意愛面子或應酬的支出。「大家都買了」不是理由。', work: '需要調整人際關係的時候。意見分歧要早點談。', people: '是不是太顧慮別人而說不出真心話？慢慢來就好。' },
        warn: '心的迷惘與隨波逐流的選擇。',
        tip: '如果有在猶豫的事，把每個選項「一年後想變成怎樣」寫下來比比看吧。'
      }
    },
    {
      id: 7, name: '戰車', en: 'The Chariot', elem: '水', astro: '巨蟹座', glyph: '♋',
      up: {
        kw: ['前進', '勝利', '意志', '突破'],
        sym: '駕馭兩隻斯芬克斯的戰車。即使有往反方向拉的力量，也能用意志把它們統合成同一個方向。定下目標、毫不猶豫前進的牌。',
        now: '定下一個目標，筆直前進的時候。不動搖的意志會開路。',
        t: { all: '有氣勢的一天。決定的事做到最後，會有很大的成就感。', love: '自己主動出擊關係就會進展。大膽地把約會計畫拉起來吧。', money: '目標存款或旅行基金等，有清楚的目的錢就會聚集。', work: '在競爭或勝負中發揮力量。也是面對截止日很強的一天。', people: '也有帶領大家的時候。但別忘了顧及周圍的步調。' },
        warn: '衝太快而看不見周圍。',
        tip: '今天決定「至少把這件事完成」，不看別的就把它做完吧。'
      },
      rev: {
        kw: ['白忙一場', '焦慮', '轉向', '疲憊'],
        sym: '倒立的戰車。使了力卻空轉，或是對前進的方向迷惘。是時候先鬆開韁繩，重新檢視方向。',
        now: '努力卻沒進展的時候，改變用力的方向吧。休息也算前進的一部分。',
        t: { all: '急躁趕路反而繞遠路。先停下來重新檢視計畫。', love: '硬推反而反效果。留點餘裕等對方的時機。', money: '容易一時衝動買了後悔的時候。購物先放24小時再說。', work: '是不是一次抱太多？放掉一件，或交給別人吧。', people: '硬要別人接受意見會招來反彈。該讓步的地方就讓步。' },
        warn: '空轉與超速。',
        tip: '今天把10分鐘什麼都不做的休息排進行程，讓煞車休息一下。'
      }
    },
    {
      id: 8, name: '力量', en: 'Strength', elem: '火', astro: '獅子座', glyph: '♌',
      up: {
        kw: ['勇氣', '忍耐', '溫柔', '克服'],
        sym: '溫柔撫摸獅子嘴巴的女性。她不是用武力，而是用愛與忍耐馴服力量。告訴我們真正的堅強藏在溫和之中。',
        now: '不慌不忙、不放棄。溫柔與堅持會把難題解開。',
        t: { all: '從容與忍耐才吉。即使場面容易讓你動氣，一個深呼吸就能撐過去。', love: '比起強硬，包覆的愛更能傳達。連對方的脆弱也接住。', money: '比起大賭注，踏實的累積更有力量。忍耐會變成收成。', work: '困難的工作只要一點一點推進就會開路。別放棄就沒事。', people: '溫和會讓人安心。給別人等待的溫柔吧。' },
        warn: '別動氣，但也別忍過頭。',
        tip: '今天如果有令你生氣的事，與其發怒，不如把「其實我希望對方怎麼做」說出口。'
      },
      rev: {
        kw: ['失去自信', '不安', '情緒化', '膽怯'],
        sym: '倒立的力量牌。被獅子牽著鼻子走、失去了自信的狀態。是時候想起你內在沉睡的溫和堅強。',
        now: '是不是覺得「我做不到」？一個個累積小小的成功經驗就沒事。',
        t: { all: '不安或煩躁容易顯露的時候。用深呼吸和睡眠平衡心情。', love: '自我評價變低時，對方的話會顯得很重。做原本大小的自己就好。', money: '是不是因為不安而忍不住買了一堆？再想想是不是真的需要。', work: '壓力容易讓你失去自信的時候。把做到的事寫出來確認看看。', people: '能說喪氣的關係會成為心的支柱。不用勉強逞強。' },
        warn: '忍耐超過極限而爆發。',
        tip: '今天把三個稱讚自己的點寫在筆記上吧。'
      }
    },
    {
      id: 9, name: '隱者', en: 'The Hermit', elem: '土', astro: '處女座', glyph: '♍',
      up: {
        kw: ['內省', '探求', '智慧', '獨處'],
        sym: '在山頂舉著提燈的隱者。離開人群，只靠自己內在的光尋找真理。安靜的時間會變成深邃的智慧。',
        now: '珍惜一個人的時間。停下來思考會照亮下一步。',
        t: { all: '適合靜靜重新審視自己的日子。答案不在外面，而在裡面。', love: '拉開距離思考也很重要。等心裡整理好再面對，關係會前進。', money: '靜靜檢視支出的時候。放手多餘的東西，就看得到真正需要的。', work: '能專注在研究、分析、準備的日子。一個人深入的作業很有效率。', people: '一個人的時間多留一點沒關係。不用勉強配合聚會。' },
        warn: '別一個人扛太多，需要的時候就求助。',
        tip: '今天把10分鐘手機放下，寫出自己真正想要的是什麼吧。'
      },
      rev: {
        kw: ['孤立', '封閉', '固執', '迷路'],
        sym: '倒立的隱者。安靜的時間變成了孤立，或聽不進別人的聲音。把提燈的光稍微照向別人吧。',
        now: '是不是一個人煩惱太多？跟信任的人說說，霧就會散開。',
        t: { all: '想太多動不了的時候。光是呼吸外面的空氣，心情就會改變。', love: '是不是只在等聯絡、只在逃避？就算短也傳一句吧。', money: '節省過了頭反而變成壓力。該花的地方就花。', work: '別一個人攬著，多請教、多確認。手停下來的時候就求助。', people: '閉上心寂寞反而增加的時候。向某人踏出一小步吧。' },
        warn: '孤立與想太多而原地踏步。',
        tip: '今天向某個人傳一句「還好嗎？」吧。'
      }
    },
    {
      id: 10, name: '命運之輪', en: 'Wheel of Fortune', elem: '火', astro: '木星', glyph: '☸',
      up: {
        kw: ['轉機', '機緣', '幸運', '變化'],
        sym: '不停轉動的大輪。命運繞了一圈又一圈。現在這個輪正站在你這邊，順風容易吹起。',
        now: '搭上流勢吧。意想不到的偶然或相遇會帶來下一個機會。',
        t: { all: '意外的地方容易飛來好消息或機會的一天。天線張開吧。', love: '容易有偶然重逢或意外的緣分。出門走走吧。', money: '臨時收入或意外收穫的氣息。但別一喜一憂，穩健地使用。', work: '轉機容易到訪的一天。新的事情正面考慮看看吧。', people: '與人的機緣會擴大。珍惜遇到的緣分。' },
        warn: '別因為流勢好就鬆懈。',
        tip: '今天把一件「想吸引過來的事」化成一句話記下來吧。'
      },
      rev: {
        kw: ['停滯', '時機錯位', '波折', '重新檢視'],
        sym: '倒立的命運之輪。輪子倒轉，事情不容易照想走。別沮喪，這是考驗等待流勢轉變的智慧。',
        now: '不順利只是時機沒對上。別急，是準備的時候。',
        t: { all: '計畫容易走鐘的一天。帶著心理餘裕才能應對變化。', love: '容易錯身的時候。體諒對方的狀況，保持等待的姿態。', money: '意外支出容易疊在一起的時候。重新檢視準備吧。', work: '事情容易一變再變的時候。變更要書面確認。', people: '意外的誤會容易產生，重要的事別只靠口頭。' },
        warn: '急躁而逆流而行。',
        tip: '今天別想「希望發生什麼」，只專注一件「現在能做的事」吧。'
      }
    },
    {
      id: 11, name: '正義', en: 'Justice', elem: '風', astro: '天秤座', glyph: '♎',
      up: {
        kw: ['公平', '責任', '平衡', '決斷'],
        sym: '一手持劍、一手持天秤的正義女神。不被情緒左右，用事實與道理裁斷。主題是給予與接受的均衡。',
        now: '用公平的態度判斷。約定與契約要講清楚，比起得失更重視正確。',
        t: { all: '講道理事情就會整理好的一天。文件或契約一定確認過再說。', love: '給予與接受的平衡很重要的一天。回頭看看是否偏了一邊。', money: '正適合把收支對齊。整理收據或訂還款計畫。', work: '評價會公正進行的一天。好好展現實績。', people: '中立的立場會帶來信任。不偏任何一方，公平對待。' },
        warn: '別變得太嚴苛，也別忘了對方也有自己的情況。',
        tip: '今天對「以前受過的善意」做一件回報吧。'
      },
      rev: {
        kw: ['不公平', '偏頗', '模稜兩可', '推卸責任'],
        sym: '倒立的正義。天秤傾斜，看法變得偏頗，或在逃避決斷。這是回到事實的訊號。',
        now: '是不是對自己太寬容？站在對方立場重新想想，會看到原本看不見的東西。',
        t: { all: '別用感情論決定，確認事實之後再判斷。', love: '檢視是否成了一廂情願或是不公平的關係。', money: '契約或付款條件再確認一次。模糊的約定是糾紛之源。', work: '對評價感到不滿時，收集根據冷靜地傳達。', people: '別加入偏袒或流言。保持公正。' },
        warn: '逃避責任或把責任推給別人。',
        tip: '今天坦率承認一件「自己不對的事」吧。光這樣風向就會變。'
      }
    },
    {
      id: 12, name: '倒吊人', en: 'The Hanged Man', elem: '水', astro: '海王星', glyph: '⧗',
      up: {
        kw: ['換個視角', '等待', '犧牲', '領悟'],
        sym: '倒吊著臉卻平靜的男人。把看得見的世界反過來，就會發現另一種真理。等待也是了不起的行動。',
        now: '現在不動，改變視角的時候。忍耐之後，新的看法在等著。',
        t: { all: '試著和平常相反的做法，會有意外的發現。', love: '站在對方的立場想想，就看得到錯身的理由。別急，等著。', money: '現在是忍耐而不是投資的時期。不花、觀察形勢也是聰明的選擇。', work: '卡住時就讓想法反轉。休息也是重要的策略。', people: '想像一下對方的心情。不同的意見裡才有提示。' },
        warn: '忍耐別變成單純的拖延。',
        tip: '今天回家時，把平常走的路稍微換一條走吧。'
      },
      rev: {
        kw: ['原地踏步', '白費的犧牲', '執著', '焦慮'],
        sym: '倒立的倒吊人。失去等待的意義，只剩焦急與犧牲感的時候。這是放手之後就能動起來的訊號。',
        now: '是不是在繼續沒有回報的忍耐？放掉一個執念，路就會開。',
        t: { all: '與其在同一個地方掙扎，先暫時離開才吉。', love: '確認是不是只在等對方改變、只在忍耐自己。', money: '別為了補回忍耐的部分而亂花錢。冷靜。', work: '手停下來的話，改變工作的順序或做法看看。', people: '一直顧慮別人會累。試著說出真心話。' },
        warn: '沒有回報的忍耐，與替自己找不能動的理由。',
        tip: '今天決定一樣要放手的東西，然後放手吧。'
      }
    },
    {
      id: 13, name: '死神', en: 'Death', elem: '水', astro: '天蠍座', glyph: '♏',
      up: {
        kw: ['結束', '重生', '轉化', '告一段落'],
        sym: '黑鎧死神騎馬前進。看起來可怕，但這是讓舊事物結束、讓新生命發芽的冬天。結束是開始的訊號。',
        now: '為該結束的事畫下句點。放手之後，新的季節才會開始。',
        t: { all: '適合告一段落的一天。斷捨離、退訂、重設習慣會讓運勢調整好。', love: '療癒舊關係傷痛的時候。放下留戀，才有空間讓新緣分進來。', money: '適合解約一直持續的不必要固定開銷或契約的時候。', work: '是捨棄舊做法、轉換到新方法的時期。', people: '遠去的緣分順其自然。現在的你真正需要的人的關係會留下來。' },
        warn: '害怕變化而不放手，就會停滯。',
        tip: '今天挑一樣沒在用、沒在繼續的東西，丟掉或解約看看吧。'
      },
      rev: {
        kw: ['抗拒變化', '留戀', '停滯', '重新出發的前夜'],
        sym: '倒立的死神。該改變的時候，卻還抓著不放。越抗拒越難受。就算很小，也開始改變吧。',
        now: '是不是還放不掉「已經結束的事」？往前踏一小步看看。',
        t: { all: '一直堅持舊做法容易繞遠路。試試新的選項。', love: '是不是還拖著過去戀情的影子？尊重現在的你自己的心情。', money: '檢視不想改變的支出。從小改變開始。', work: '想阻止變化會很累。先試一種新方法。', people: '是不是因為不想改變關係而勉強自己？' },
        warn: '抗拒變化與對過去的留戀。',
        tip: '今天先停一次翻看舊照片或舊訊息，專注在現在的你吧。'
      }
    },
    {
      id: 14, name: '節制', en: 'Temperance', elem: '火', astro: '射手座', glyph: '♐',
      up: {
        kw: ['和諧', '節度', '療癒', '平衡'],
        sym: '在兩個杯子之間互相倒水的天使。從一邊慢慢不間斷地移到另一邊。代表適度混合、整體變得圓融的奇蹟。',
        now: '別走極端，心懷適度。取得平衡，身心都會調好。',
        t: { all: '能從容和樂度過的一天。慢慢享受美味的東西，幸福感會增加。', love: '溫和的愛會成長的一天。調整與對方步調的差異，會成為舒服的距離。', money: '收支平衡才吉。不只存錢，投資自己也要適度。', work: '當協調者會發揮力量。把多種意見好好整合。', people: '連接人與人的角色會發光。一句用心的話。' },
        warn: '別勉強配合太多，也珍惜自己的步調。',
        tip: '今天慢慢喝杯溫熱的飲料，調整呼吸吧。'
      },
      rev: {
        kw: ['偏頗', '焦慮', '過度', '失調'],
        sym: '倒立的節制。出現偏頗，身心平衡混亂的狀態。這是回到適度位置的訊號。',
        now: '太努力、玩太多、想太多…有哪一樣偏了嗎？把平衡拉回來吧。',
        t: { all: '情緒起伏容易變大的一天。先調好呼吸再說話。', love: '心情是不是太熱或太冷了？做原本大小的自己。', money: '容易偏向花錢或存錢其中一邊的時候。定好預算分開吧。', work: '太努力容易累積疲勞的時候。有意識地休息。', people: '是不是太配合對方而累了？自己的心情也很重要。' },
        warn: '偏頗與過度。',
        tip: '今天把一件「做過頭的事」減掉，把那時間拿去早點休息吧。'
      }
    },
    {
      id: 15, name: '惡魔', en: 'The Devil', elem: '土', astro: '摩羯座', glyph: '♑',
      up: {
        kw: ['執著', '誘惑', '束縛', '智慧'],
        sym: '被鬆鬆地鎖鏈繫住的兩人與惡魔。據說鎖鏈其實很鬆，是本人自己綁上、不讓自己掙脫的。主題是察覺欲望與依賴，並學會善用它。',
        now: '察覺「想戒卻戒不掉的事」、想放手的執著的時候。即使如此，你隨時都能自由。',
        t: { all: '容易輸給誘惑或依賴的一天。注意酒、甜食、手機用過頭。', love: '強烈的執著或獨佔欲容易出現的時候。別把愛與束縛混為一談。', money: '注意衝動購物、借錢、賭博性的邀約。', work: '比起輕鬆的路或捷徑，走正道。與上司或客戶的周旋要謹慎。', people: '別過度依賴、也別讓對方過度依賴。保持健康的距離。' },
        warn: '被欲望牽著走而失去原本的自己。',
        tip: '今天寫出一件「想戒卻戒不掉的事」，再準備一件能取代它的開心的事。'
      },
      rev: {
        kw: ['解放', '克服', '覺醒', '放手'],
        sym: '倒立的惡魔。從鎖鏈中掙脫、從執著或依賴中自由的機會。長久放不下的東西，終於放得下了。',
        now: '從綁住你的東西解放的時候。你比你想的還要自由。',
        t: { all: '放下執著、心裡變輕鬆的一天。能向新的自己踏出一步。', love: '從沉重的執著中脫身，關係變得健全。也有新緣分的可能。', money: '斬斷浪費的支出或依賴性購物的好機會。節約會變得有趣。', work: '對不擅長的事的抗拒變淡，能積極面對。', people: '從羈絆中自由，只選擇舒服的關係。' },
        warn: '解放的瞬間更要小心保護自己。',
        tip: '今天把覺得「已經可以放手了」的事化成言語，跟某人說說看吧。'
      }
    },
    {
      id: 16, name: '塔', en: 'The Tower', elem: '火', astro: '火星', glyph: '⚡',
      up: {
        kw: ['崩壞', '突然的變化', '覺醒', '重生'],
        sym: '被閃電擊中、皇冠飛落的塔。突然的崩壞很可怕，但這也是在破壞基礎不穩定的部分、留下真實的事。 ',
        now: '計畫可能因為意外的事而動搖。崩掉的本來就不穩定。這是重建的機會。',
        t: { all: '意外的事容易發生的一天。別慌，先確認事實、冷靜下來。', love: '隱藏的真話或問題可能浮上檯面。用對話把關係重建起來。', money: '突然的支出或需要重新檢視的時候。確認一下準備吧。', work: '方針轉變或麻煩容易發生的時候。冷靜應對會帶來信任。', people: '誤會容易曝光的時候。誠實地談開，關係反而會更深。' },
        warn: '別慌張，別用一時的情緒決定事情。',
        tip: '今天把重要文件和資料備份一下吧。'
      },
      rev: {
        kw: ['回避', '準備', '小規模的崩落', '重新檢視'],
        sym: '倒立的塔。免除了崩壞，或只是小搖晃就過去。把執著的舊東西放手，就能避免大災害。',
        now: '在大崩壞之前，一點一點修補。現在檢視，之後就輕鬆。',
        t: { all: '別放過小小的不對勁，早點處理才吉。', love: '關係的小裂痕要早點修補。找個機會好好談談。', money: '危險的支出或契約，提早重新檢視吧。', work: '問題變大之前，早點商量、報告。', people: '小誤會早點解開就安心。' },
        warn: '把檢視往後拖延。',
        tip: '今天把在意的一件事，早點整理掉吧。'
      }
    },
    {
      id: 17, name: '星星', en: 'The Star', elem: '風', astro: '水瓶座', glyph: '✦',
      up: {
        kw: ['希望', '療癒', '靈感', '願望'],
        sym: '夜空閃耀的大星星下，裸身的女性把水注入大地。代表風暴之後到來的安靜希望與療癒。你的願望，已經傳到宇宙了。',
        now: '繼續懷抱希望。風雨之後一定會放晴。你的夢想或願望，已經開始動了。',
        t: { all: '能看到明亮徵兆的一天。把將來的夢想或目標寫在紙上看看。', love: '接近理想戀情的跡象。敞開心，展現原原本本的自己。', money: '願望容易實現的時期。用正面的心情做計畫。', work: '靈感容易降臨的一天。把靈感記下來。', people: '你的溫柔會療癒人。自然的魅力會發光。' },
        warn: '別只滿足於許願，要一步步化為行動。',
        tip: '今天抬头看看夜空，或聽聽喜歡的曲子，念一個願望吧。'
      },
      rev: {
        kw: ['失望', '放棄', '不安', '重新確認希望'],
        sym: '倒立的星星。希望之光被遮住，夢想快要放棄的狀態。但星星並沒有消失。再一次想起你的願望吧。',
        now: '是不是覺得「反正不可能」？再一次點亮小小的希望之燈吧。',
        t: { all: '對將來的不安容易浮現的時候。把情緒寫出來整理會輕鬆許多。', love: '容易為理想與現實的落差煩惱的時候。把目光放在對方的優點上。', money: '對將來的錢容易感到不安的時候。先用數字把現在的狀況看得見。', work: '提不起勁的時候，立一個小目標，享受達成的感覺吧。', people: '期待太高失望也會變大。原原本本地接受吧。' },
        warn: '失去希望、責怪自己。',
        tip: '今天想起一件自己喜歡的事、喜歡的地方，跟某人聊聊它吧。'
      }
    },
    {
      id: 18, name: '月亮', en: 'The Moon', elem: '水', astro: '雙魚座', glyph: '☾',
      up: {
        kw: ['不安', '幻想', '潛意識', '直覺'],
        sym: '月光下，兩隻狗對著道路遠吠。看不見的東西搖晃，容易產生不安或幻想的夜晚。但月光正照亮著你的潛意識。',
        now: '容易被看不見的不安搖擺的時候。把想像和現實分開想，靠信任的人的話語。',
        t: { all: '容易被模糊的資訊或傳聞牽著走的一天。注意成見，確認事實。', love: '看不到對方心情而不安的時候。別用推測下結論，直接確認。', money: '注意看不見的支出或可疑的賺錢話術。要謹慎。', work: '資訊容易混亂的時候。別怠慢確認，重要的事留下書面。', people: '即使感覺心的距離很遠，實際上也未必如此。坦率地問問看。' },
        warn: '別被不安吞沒，深夜不做重大決定。',
        tip: '今天睡前，先想起今天發生的三件「好事」再睡吧。'
      },
      rev: {
        kw: ['霧散', '真實', '解放', '安心'],
        sym: '倒立的月亮。不安的霧散去，真實浮現出來。被迷惑的事變得清楚，心可以安定下來的時候。',
        now: '模糊不清的事變得能理解的時候。已經沒事了。',
        t: { all: '模糊的事漸漸放晴的一天。安心地往前走吧。', love: '模糊的關係可能會變得清楚。說出真心話，會往安心的方向走。', money: '不明的支出或契約的全貌會浮現出來。適合整理的時候。', work: '迷惘的事答案浮現、變成盟友的時候。帶著自信。', people: '誤會解開、心的距離縮短的徵兆。傳達坦率的心情。' },
        warn: '別因為鬆懈而怠慢確認。',
        tip: '今天想起一件「原本不安但其實沒事的事」，沉浸在安心裡吧。'
      }
    },
    {
      id: 19, name: '太陽', en: 'The Sun', elem: '火', astro: '太陽', glyph: '☀',
      up: {
        kw: ['成功', '喜悅', '活力', '真實'],
        sym: '大太陽照耀下，孩子騎著白馬歡喜。所有事都攤在陽光下，充滿閃耀的喜悅與活力的牌。',
        now: '明亮向前的心情會招來好運。帶著自信，讓你自己的光發亮吧。',
        t: { all: '最好的順風。用開朗的心情度過，意想不到的幸運會飛進來。', love: '有愉快約會或新相遇的一天。明亮的笑容會讓魅力加倍。', money: '收入或禮物等，會有令人高興的錢的消息。', work: '努力被認可、能堂堂正正展現實績的一天。', people: '你的明亮會照亮周圍。人氣聚集的一天。' },
        warn: '別得意忘形，也別忘了照顧周圍。',
        tip: '今天曬曬太陽，或到外面稍微走走，充充電吧。'
      },
      rev: {
        kw: ['陰天', '自我否定', '疲憊', '重新確認喜悅'],
        sym: '倒立的太陽。雲遮住了光，閃耀容易變暗。但太陽其實還在那裡。這是找回你光輝的訊號。',
        now: '是不是覺得「我這種人」？再一次想起你內在的光吧。',
        t: { all: '提不起勁、心情容易低落的時候。別勉強，從喜歡的事開始。', love: '對自己的魅力沒有自信的時候。照你的步調就好。', money: '樂觀的預測是禁忌。數字要好好確認。', work: '即使表揚或評價不如預期也別急。實力正在累積。', people: '別太在意旁人的眼光，選擇能讓你做自己的地方。' },
        warn: '過度自信與相反的自我否定。取個平衡。',
        tip: '今天抬头看天空，或穿上明亮顏色的衣服，把心情提起來吧。'
      }
    },
    {
      id: 20, name: '審判', en: 'Judgement', elem: '火', astro: '冥王星', glyph: '⚜',
      up: {
        kw: ['覺醒', '重生', '決意', '呼喚'],
        sym: '回應天使的號角而甦醒的人們。過去的經驗帶著意義被整合，醒來面對新使命的時候。是你人生的大轉折點。',
        now: '回顧過去，從中獲得學習。這是覺醒到你的使命、真正想做什麼的機會。',
        t: { all: '適合下重要決斷的一天。整理過去，踏出新的一步。', love: '重新審視關係的時候。活用過去的經驗，走向更好的關係。', money: '以過去的失敗為養分，開始新的家計管理的好時候。', work: '轉機的時候。挑戰新使命或新角色的機會。', people: '過去的緣分可能重新連結。聯絡舊友會有好結果。' },
        warn: '別被過去綁住，往前看。',
        tip: '今天把一件「想改變人生」的事化成一句話吧。'
      },
      rev: {
        kw: ['自我批判', '拖延', '執著過去', '準備再挑戰'],
        sym: '倒立的審判。太責怪自己，或放不掉過去的失敗。停止審判已經結束的事，是原諒自己的時候。',
        now: '對自己的吐槽適可而止。過去已經結束了。今天就能重新開始。',
        t: { all: '過去的后悔容易閃過腦海的時候。把意識放在現在能做的事上。', love: '是不是還拖著以前的戀情或離別？留點空間給新的相遇。', money: '為了不重複過去的失敗，活用教訓冷靜面對。', work: '別放棄說「來不及」，從能做的事開始。', people: '放下過去的疙瘩，關係就會動起來。' },
        warn: '過度責怪自己、執著過去。',
        tip: '今天為了原諒自己，出聲說一句「那時候已經盡力了」吧。'
      }
    },
    {
      id: 21, name: '世界', en: 'The World', elem: '土', astro: '土星', glyph: '♁',
      up: {
        kw: ['完成', '達成', '統合', '自由'],
        sym: '在月桂冠中跳舞的人。所有要素整合為一，大的循環完成了。你的努力開花結果、世界擴大的牌。',
        now: '長期投入的事完成的時候。帶著自信，往下一階段前進吧。',
        t: { all: '事情容易完成、成就的一天。重要專案或目標的終點會看得見。', love: '關係加深、往下一階段的時候。求婚或同居等，大步向前的好日子。', money: '可能會有達成目標的獎勵。對旅行或學習的投資也吉。', work: '工作上有一件事成形、告一段落的一天。想想下一步吧。', people: '能用寬廣的視野待人，你的世界會擴大。' },
        warn: '別滿足於完成而停止學習。',
        tip: '今天回顧一下至今達成的事，給自己一點獎勵吧。'
      },
      rev: {
        kw: ['未完成', '停滯', '擴大視野', '再撐一下'],
        sym: '倒立的世界。快完成了，卻差最後一步。擴大視野、換個視點，就能看見完成的路。',
        now: '終點就在眼前。別急，把剩下的部分仔細完成吧。',
        t: { all: '完成在即卻容易收尾鬆懈。最後的確認要確實。', love: '關係容易產生錯身的時候。用寬廣的心看對方。', money: '大筆支出要克制。重新檢視計畫。', work: '收尾的工作有沒有疏漏，檢查要做徹底。', people: '擴大視野，選人與交往的方式就會變好。' },
        warn: '焦急與收尾的鬆懈。',
        tip: '今天把一件停在「就差一步」的事，做到最後吧。'
      }
    }
  ];

  /* ── 関数 ─────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return TOPICS[0]; }
  function shuffleDeck() {
    var d = TAROT.map(function (c) { return c; });
    for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = d[i]; d[i] = d[j]; d[j] = t; }
    return d;
  }
  function dirLabel(rev) { return rev ? '逆位' : '正位'; }
  function side(pick) { return pick.rev ? pick.card.rev : pick.card.up; }
  function elementStats(picks) {
    var cnt = {}, order = [], i, e;
    for (i = 0; i < picks.length; i++) { e = picks[i].card.elem; if (!cnt[e]) { cnt[e] = 0; order.push(e); } cnt[e]++; }
    var sorted = order.slice().sort(function (a, b) { return cnt[b] - cnt[a]; });
    return { cnt: cnt, order: order, top: sorted[0], second: sorted[1] || '', allSame: order.length === 1 };
  }
  function numberPattern(picks) {
    var nums = picks.map(function (p) { return p.card.id; }).sort(function (a, b) { return a - b; });
    var out = [];
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('連續的數字（' + nums.join('・') + '）— 故事進展得快，結論很近了。');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? '三張都是偶數 — 流勢朝穩定與整理前進。' : '三張都是奇數 — 變化與流動的氣息偏強。');
    if (nums.indexOf(0) >= 0) out.push('包含愚者（0）— 一起帶著新開始的種子。');
    if (nums.indexOf(10) >= 0) out.push('包含命運之輪（10）— 含有轉機的流勢。');
    if (nums.indexOf(21) >= 0) out.push('包含世界（21）— 伴隨一個循環的完成與成就。');
    if (!out.length) out.push('數字 ' + nums.join('・') + ' — 每個數字的牌各自在自己的位置取得平衡。');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = '過去位置的【' + c1.card.name + ' ' + dirLabel(c1.rev) + '】開始的流勢，經過現在【' + c2.card.name + ' ' + dirLabel(c2.rev) + '】的「' + s2.kw[0] + '」之氣，未來將朝向【' + c3.card.name + ' ' + dirLabel(c3.rev) + '】的「' + s3.kw[0] + '】的方向前進。過去的關鍵是「' + s1.kw[0] + '」，現在的中心是「' + s2.kw[0] + '」，接下來的建議是「' + s3.kw[0] + '」。';
    var dirTxt;
    if (revCount === 0) dirTxt = '三張都是正位 — 能量容易向外流動的時期。決斷與執行會比較順暢地延續下去。';
    else if (revCount === 3) dirTxt = '三張都是逆位 — 流勢往內收的時期。放慢速度，把力量用在整理與重建上吧。';
    else if (revCount === 1) dirTxt = '正位 ' + upCount + ' ・ 逆位 1 — 大方向順利。只有逆位那張牌的位置（或主題），稍微停下來檢查一下就好。';
    else dirTxt = '正位 1 ・ 逆位 2 — 流勢踩了煞車。比起硬推，先把方向和自己的心情整理好。';
    var elemTxt;
    if (es.allSame) elemTxt = '三張都是' + es.top + '的元素（' + ELEM[es.top].txt + '）。是一股力量集中到單一方向的流勢 — ' + es.top + '的長處，同時如果過了頭，就留意其他元素的平衡。';
    else if (es.order.length === 2) elemTxt = es.top + '的元素以' + es.cnt[es.top] + '張主導，' + es.second + '以1張幫助平衡。' + es.top + '（' + ELEM[es.top].txt + '）的流勢是中心，' + es.second + '（' + ELEM[es.second].txt + '）補足了不足的部分。';
    else elemTxt = '三張分散在' + es.order.join('・') + ' 元素之間。各種要素一起動，所以別貪心，把優先順序定成一個很重要。';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + '張牌 · ' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '【' + c3.card.name + ' ' + dirLabel(c3.rev) + '】 ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '【' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '】 ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '「' + s1.kw[0] + '」→「' + s2.kw[0] + '」→「' + s3.kw[0] + '」的順序流動。' + tp.label + '的主題是' + (revCount <= 1 ? '前進與成果' : '檢視與轉換') + '的方向比重較大。';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return '已選 <b>3 / 3</b> — 正在開牌…';
    var q = topicById(state.topic).q;
    return '問題： <b>' + esc(q) + '</b><br>已選 <b>' + n + ' / 3</b> ・ ' + (n + 1) + '號牌的位置： <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + '號牌" ' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + '張牌 ・ ' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
      '<div class="tc-flip" data-tr-flip="' + idx + '"><div class="tc-inner"><div class="tc-face tc-back"><span class="moon">☾</span></div>' +
      '<div class="tc-face tc-front' + (rev ? ' rev' : '') + '"><div class="tc-art"><span class="tc-num">' + ROMAN[c.id] + '</span><span class="tc-glyph">' + c.glyph + '</span><span class="tc-cname">' + esc(c.name) + '</span></div></div></div></div>' +
      '<div class="tr-cardtitle">' + esc(c.name) + ' <span>' + dirLabel(rev) + ' ・ ' + esc(c.elem) + '</span></div>' +
      '<span class="tc-dir ' + (rev ? 'rev' : 'up') + '">' + (rev ? '↺ 逆位' : '↑ 正位') + '</span></div>';
  }
  function depthHTML(pick, idx, topicId) {
    var c = pick.card, s = side(pick), rev = pick.rev, tp = topicById(topicId);
    var otherTopics = TOPICS.filter(function (t) { return t.id !== tp.id; });
    var h = '<div class="tr-depth">';
    h += '<div class="tr-depth-head"><span class="tr-idx">' + (idx + 1) + '</span><h3>' + esc(c.name) + ' <span class="tr-poslabel">' + dirLabel(rev) + '</span></h3></div>';
    h += '<p class="tr-meta">' + (idx + 1) + '張牌 ・ ' + POS[idx].name + ' ・ ' + ROMAN[c.id] + ' ' + esc(c.en) + ' ・ 元素 ' + esc(c.elem) + ' ・ 守護星 ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 象徵的深層解讀</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 套用到現在的狀況</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + '的解讀</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ 注意點</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ 實踐建議</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>也看看其他主題的解讀（總體・戀愛・金錢・工作・關係）</summary><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">3-CARD READING ・ ' + esc(combined.topic.label) + '</span>';
    h += '<h3>三張牌組合綜合解讀</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 三張牌的能量流動</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 元素組合</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 數字模式</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 正位・逆位平衡</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + '的總評</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ 現在務必該做的事</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ 想避免的行動</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 今天的幸運色・時間</b><p>幸運元素 <b>' + esc(combined.luck.elem) + '</b> — 顏色 <b>' + esc(combined.luck.color) + '</b> ・ 時間 <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">塔羅占卜僅供娛樂與參考。重要決斷請依專家或自己的判斷。</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 塔羅三張牌陣的結果 <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">問題： ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">三張牌各自的深入解讀</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 再抽一次</button><button type="button" data-tr-action="share">📋 複製・分享結果</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 紅月命理 DayLuck ・ 塔羅三張牌陣 [' + combined.topic.label + ']');
    lines.push('問題： ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + '張牌 · ' + POS[i].name + ' — ' + p.card.name + '（' + dirLabel(p.rev) + '） / ' + s.kw.join('、'));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— 總評： ' + combined.oneLine);
    lines.push('✅ 務必該做的事： ' + combined.must);
    lines.push('⚠️ 想避免的行動： ' + combined.avoid);
    lines.push('🍀 幸運色・時間： ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/zh/#tarot');
    return lines.join('\n');
  }

  /* ── 画面描画・操作 ─────────────────────────────────── */
  function $(id) { return DOC ? DOC.getElementById(id) : null; }
  function renderTopics() { var el = $('tr-topics'); if (el) el.innerHTML = topicChipsHTML(); }
  function renderDeck() { var el = $('tr-deck'); if (el) el.innerHTML = deckHTML(); var pr = $('tr-progress'); if (pr) pr.innerHTML = progressHTML(); }
  function paintDeckButtons() {
    var el = $('tr-deck'); if (!el) return;
    var btns = el.querySelectorAll('.tr-card-btn');
    for (var i = 0; i < btns.length; i++) {
      var idx = Number(btns[i].getAttribute('data-tr-slot'));
      var picked = state.picked.some(function (p) { return p.slot === idx; });
      if (picked) btns[i].classList.add('picked');
      btns[i].disabled = picked || state.picked.length >= 3;
    }
    var pr = $('tr-progress'); if (pr) pr.innerHTML = progressHTML();
  }
  function reveal() {
    var res = $('tr-result'); if (!res) return;
    res.innerHTML = resultHTML();
    state.revealed = true;
    paintDeckButtons();
    var flips = res.querySelectorAll('.tc-flip');
    for (var i = 0; i < flips.length; i++) { (function (el, idx) { setTimeout(function () { el.classList.add('flipped'); }, 120 + idx * 300); })(flips[i], i); }
    if (typeof G.syncAdSlots === 'function') { try { G.syncAdSlots('play'); } catch (e) { } }
    if (typeof G.save === 'function') { try { G.save('塔羅 ・ ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? '（逆位）' : ''); }).join(' → ') + ' ・ ' + side(state.picked[2]).kw[0]); } catch (e) { } }
    try { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }
  function pickSlot(slotIdx) {
    if (state.revealed || state.picked.length >= 3) return;
    if (state.picked.some(function (p) { return p.slot === slotIdx; })) return;
    var card = state.deck[slotIdx];
    if (!card) return;
    state.picked.push({ slot: slotIdx, card: card, rev: Math.random() < 0.5 });
    paintDeckButtons();
    if (state.picked.length === 3) setTimeout(reveal, 420);
  }
  function reset() {
    state.deck = shuffleDeck(); state.picked = []; state.revealed = false;
    var res = $('tr-result'); if (res) res.innerHTML = '';
    renderDeck();
    var d = $('tr-deck'); if (d) { try { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { } }
  }
  function setTopic(id) { state.topic = id; renderTopics(); renderDeck(); var res = $('tr-result'); if (res) res.innerHTML = ''; state.picked = []; state.revealed = false; }
  function showModal(title, text) {
    var old = DOC.getElementById('tr-modal'); if (old) old.parentNode.removeChild(old);
    var d = DOC.createElement('div'); d.id = 'tr-modal'; d.className = 'dl-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '</p></div><button type="button" class="dl-modal-close">關閉</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = '紅月命理 DayLuck ・ 塔羅三張牌';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('已複製', text); }, function () { showModal('複製結果', text); });
    } else showModal('複製結果', text);
  }
  function bind() {
    var topicsEl = $('tr-topics'); if (topicsEl) topicsEl.addEventListener('click', function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-topic]') : null; if (b) setTopic(b.getAttribute('data-tr-topic')); });
    var deckEl = $('tr-deck'); if (deckEl) deckEl.addEventListener('click', function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-slot]') : null; if (b && !b.disabled) pickSlot(Number(b.getAttribute('data-tr-slot'))); });
    var resEl = $('tr-result'); if (resEl) resEl.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-tr-action]') : null; if (!b) return;
      var act = b.getAttribute('data-tr-action');
      if (act === 'again') reset(); else if (act === 'share') shareResult();
    });
  }
  function init() {
    if (!DOC || state.inited) return; state.inited = true;
    if (!state.deck.length) state.deck = shuffleDeck();
    renderTopics(); renderDeck(); bind();
  }
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }

  G.DAYLUCK_JA_TAROT = { version: '1.0', cards: TAROT, topics: TOPICS, init: init, reset: reset, setTopic: setTopic, pickSlot: pickSlot, _state: state, _combined: buildCombined, _resultText: resultText };
})();
