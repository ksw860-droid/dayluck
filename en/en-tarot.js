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
    { id: 'all', label: 'Overall', q: 'What flow do I need most right now?' },
    { id: 'love', label: 'Love & Reunion', q: 'How is the flow of love and connection?' },
    { id: 'money', label: 'Money & Wealth', q: 'How is the flow of money and results?' },
    { id: 'work', label: 'Work & Path', q: 'What direction should work take?' },
    { id: 'people', label: 'Relationships', q: 'How are my relationships going?' }
  ];
  var POS = [
    { name: 'Past · Background', short: 'Past', hint: 'How this began and the flow up to now' },
    { name: 'Present · Core', short: 'Present', hint: 'The energy at the center right now' },
    { name: 'Future · Advice', short: 'Future', hint: 'Where things are heading and what to do' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    'Fire': { color: 'Red · Vermilion', time: '11 am–1 pm', txt: 'Drive · Momentum · Decision' },
    'Water': { color: 'Navy · Teal', time: '9–11 pm', txt: 'Emotion · Intuition · Relationships' },
    'Wind': { color: 'Sky blue · Pale yellow', time: '7–9 am', txt: 'Thought · Dialogue · Information' },
    'Earth': { color: 'Green · Sand', time: '1–3 pm', txt: 'Reality · Money · Stability' }
  };

  var TAROT = [
    {
      id: 0, name: 'The Fool', en: 'The Fool', elem: 'Wind', astro: 'Uranus', glyph: '✧',
      up: {
        kw: ['New beginnings', 'Innocence', 'Adventure', 'Freedom'],
        sym: 'A youth stepping to the edge of a cliff. The Fool is not ignorance, but the courage to step out while knowing you don\'t know yet. Because the luggage is minimal, the leap can be light.',
        now: 'Set your usual frame aside for now and open up to trying something for the first time. Rather than waiting for a perfect plan, starting small opens your luck.',
        t: { all: 'An unexpected proposal or a new environment comes your way. The lightness of "let\'s give it a try first" is the key.', love: 'A new connection, or a fresh start in a relationship. Follow the flutter over calculation. With someone who may last, date with the feelings of your first meeting.', money: 'A small sowing, or the door to a new side venture, comes into view. Don\'t bet big at once — try with an amount you can afford to lose.', work: 'The air of a new project, a job change, or new learning. Even if your experience looks thin, an eagerness to learn draws people in.', people: 'A door to new acquaintances opens. Forget age and status and just talk easily.' },
        warn: 'Impulse and lack of preparation. Not seeing the bottom of the cliff doesn\'t make it safe.',
        tip: 'Pick one "small step" you\'ve been putting off and do it today.'
      },
      rev: {
        kw: ['Hesitation', 'Recklessness', 'Lost direction', 'Fear'],
        sym: 'The reversed Fool has two faces: frozen with its back to the cliff, or jumping with eyes shut. It is time to learn "responsibility," the other name of freedom.',
        now: 'If you can\'t step out, write down the true face of your fear. Or if you\'re charging in recklessly, stop and check the terms.',
        t: { all: 'Plans slip and heart and action fall out of step. Slow down and line them up again — that is the next step.', love: 'A push that\'s too strong becomes a burden to them. Wait for their pace and show your sincerity bit by bit.', money: 'Beware impulse buys or unplanned spending. Expecting that "it\'ll work out" is off-limits.', work: 'Wandering with no direction, just busy. Write your priorities on one line before you start.', people: 'A light remark sparks misunderstanding — check where the line of a joke lies.' },
        warn: 'Putting off a decision, or jumping in without checking.',
        tip: 'If you must decide now, sleep on it and in the morning pick just one small action you can change.'
      }
    },
    {
      id: 1, name: 'The Magician', en: 'The Magician', elem: 'Wind', astro: 'Mercury', glyph: '∞',
      up: {
        kw: ['Execution', 'Focus', 'Talent', 'Planning'],
        sym: 'The Magician points one hand to heaven, one to earth. On the table are all four elements — fire, water, wind, earth. This card says "what you need is already in your hands."',
        now: 'Pick one of your talents and give it a visible shape. Rather than waiting for a certificate or perfect conditions, you win by starting with the tools you have.',
        t: { all: 'When words and actions point the same way, results follow. Especially good for talks, plans, and sales.', love: 'A day when feelings get across well. Put your heart into words and reach out first.', money: 'An idea to turn talent into money surfaces. Tidy up estimates, unit prices, and price tags today.', work: 'Favorable for presentations, plans, and negotiation. Prepare your materials and take the lead first.', people: 'Your words gather people. Keep explanations short and examples clear.' },
        warn: 'Words run ahead of action, or overconfidence makes you rush.',
        tip: 'Pick one thing you can show a client or colleague right now, and start it today.'
      },
      rev: {
        kw: ['Scattered', 'Overconfidence', 'All talk', 'Hesitation'],
        sym: 'The reversed Magician remembers the spell but his hands have stopped, or uses force in the wrong direction. It\'s not a lack of talent — it\'s time to narrow down to one thing.',
        now: 'Doing this and that at once finishes nothing. Keep just one thing today and set the rest aside.',
        t: { all: 'Many plans, but execution can\'t keep up. A small completion matters more than grand words.', love: 'Watch for a gap between words and deeds. Confirm promises once more.', money: 'Be careful with get-rich promises. Do the math twice and spend once.', work: 'A time when document or contract errors are easy to spot. Look over them again before submitting.', people: 'To prevent misunderstanding, say the honest thing directly, even if brief.' },
        warn: 'Scattered and overconfident — one thing at a time.',
        tip: 'Put a 30-minute timer on one thing you\'re doing and finish it to the end.'
      }
    },
    {
      id: 2, name: 'The High Priestess', en: 'The High Priestess', elem: 'Water', astro: 'Moon', glyph: '☽',
      up: {
        kw: ['Intuition', 'Secrets', 'Silence', 'Inner world'],
        sym: 'The High Priestess sits between two pillars behind a veil. She knows without speaking. Like moonlight on water, the answer lies in a quiet place outside the noise.',
        now: 'Don\'t rush — observe. The feeling that lingers in your heart matters more than visible information.',
        t: { all: 'Information not yet surfaced, and insights held inside, are the key. The more quietly you watch, the more you see.', love: 'They communicate by atmosphere rather than words. Don\'t force it — step back a little and read their heart.', money: 'Rather than big moves, it\'s a time to save quietly and judge wisely. Don\'t decide on someone\'s recommendation alone.', work: 'The power to read behind data and numbers comes out. Don\'t rush an answer — gather information first.', people: 'Playing the listener deepens trust. Keep secrets.' },
        warn: 'Overthinking until you can\'t move, or doubting until you close your heart.',
        tip: 'Set aside just 10 quiet minutes for yourself today and jot down the intuition that surfaces.'
      },
      rev: {
        kw: ['Borrowed worry', 'Attachment', 'Leaked secret', 'Anxiety'],
        sym: 'The reversed High Priestess: intuition has been swapped for anxiety. Don\'t let unseen things pull you around — it\'s a cue to put your feet back on the ground.',
        now: 'Are you blowing the worst scenario up in your head? Write fact and imagination separately.',
        t: { all: 'Hiding things or assuming can become the seed of worry. Opening up eases your mind.', love: 'Don\'t over-read their attitude. Let go of anxiety you haven\'t confirmed.', money: 'Get clear on secret spending or vague expenses. Making it visible brings peace of mind.', work: 'Information checks get sloppy. Don\'t ride rumors — check the primary source.', people: 'A time when secrets leak easily. Choose who hears important things.' },
        warn: 'Borrowed worry and groundless assumptions.',
        tip: 'Tell one thing that\'s on your mind to someone you trust.'
      }
    },
    {
      id: 3, name: 'The Empress', en: 'The Empress', elem: 'Earth', astro: 'Venus', glyph: '♀',
      up: {
        kw: ['Abundance', 'Nurture', 'Harvest', 'Beauty'],
        sym: 'The Empress sits at ease amid wheat fields. She knows how to sow, water, and wait for the harvest. A card of abundance in which giving and receiving circulate naturally.',
        now: 'Don\'t rush — value nurturing. Your kindness and sensibility draw people and money.',
        t: { all: 'A calm day. Tidy your surroundings to be comfortable and your luck opens further.', love: 'Warm, enveloping love becomes your charm. Kind words, home cooking, and time together nourish the bond.', money: 'Harvest season. A time to enjoy while finding ways to save. Just don\'t overdo the luxury.', work: 'Growing, teaching, and creative work bring out your power. Nurture seeds with the long view.', people: 'Being caring draws people. Just watch out for giving too much.' },
        warn: 'Overindulgence and being too passive.',
        tip: 'Pick one thing that delights the senses today — a favorite flower or tea — and bring it into your day.'
      },
      rev: {
        kw: ['Over-nurturing', 'Spinning wheels', 'Self-sacrifice', 'Stagnation'],
        sym: 'The reversed Empress gives too much and empties herself, or can\'t receive the harvest well. Filling yourself first is the shortcut to filling those around you.',
        now: 'Are you working too hard for others? Book time for yourself first today.',
        t: { all: 'Care tends to go to waste. Don\'t over-imagine their feelings — confirm carefully.', love: 'Have you poured out too much love and grown tired? Take care of yourself first and the relationship settles.', money: 'Too generous and the wallet gets light. Set this month\'s budget.', work: 'Creative block. A walk or a bath loosens the body and ideas return.', people: 'Overseeing too much becomes a nuisance. The kindness of watching over matters too.' },
        warn: 'Self-sacrifice and carrying too much.',
        tip: 'Make one "request" of someone today. Being relied on is also a form of love.'
      }
    },
    {
      id: 4, name: 'The Emperor', en: 'The Emperor', elem: 'Fire', astro: 'Aries', glyph: '♈',
      up: {
        kw: ['Order', 'Responsibility', 'Leadership', 'Stability'],
        sym: 'The Emperor sits firmly on his throne, ruling the land with strong will and rules. A card that builds trust by not being swayed by emotion and keeping promises and order.',
        now: 'A time to make plans, set rules, and move. Your leadership is tested, and results follow.',
        t: { all: 'A day when moving step by step gets things done. Set priorities in the morning.', love: 'A day when sincerity is felt. A good moment to talk about the future.', money: 'A day when money management is sharp. Reviewing fixed costs and contracts adds peace of mind.', work: 'A day to be evaluated in a position of responsibility. Reports: conclusion first, concise.', people: 'Relied on, yet a bit hard to approach. Don\'t forget to smile.' },
        warn: 'Inflexibility and pushiness.',
        tip: 'Write just three tasks on paper, order them by importance, and finish the first.'
      },
      rev: {
        kw: ['Self-righteous', 'Control', 'Irresponsibility', 'Pressure'],
        sym: 'The reversed Emperor controls too much, or fears depending on others and runs from responsibility. It\'s time to learn where force belongs.',
        now: 'Are you deciding how others should do things too? Pick one thing you can let go of and hand it over.',
        t: { all: 'Pushing by force invites pushback. Give way where you should.', love: 'Beware a top-down attitude and possessiveness. Respect their freedom and the knot loosens.', money: 'Don\'t rush a big decision. Confirm the terms on paper first.', work: 'Relationships with authority figures may rub wrong. Sort out the facts and stay calm.', people: 'Don\'t insist on being right. First hear the other person out.' },
        warn: 'Control and irresponsibility — the more you let go of power, the more it returns.',
        tip: 'Decide one thing to "leave to someone" today, and watch over it without worrying too much about the result.'
      }
    },
    {
      id: 5, name: 'The Hierophant', en: 'The Hierophant', elem: 'Earth', astro: 'Taurus', glyph: '♉',
      up: {
        kw: ['Tradition', 'Learning', 'Guidance', 'Trust'],
        sym: 'The Hierophant stands before the temple teaching. He guards and passes down inherited wisdom and customs — also a card of mentors and study.',
        now: 'Don\'t fret alone — consult someone experienced. Following the proper form is the shortest way now.',
        t: { all: 'A day when advice from elders or experts helps. A humble willingness to learn invites luck.', love: 'A time when the relationship tends toward the serious and honest. Confirm shared values.', money: 'The steady way is lucky. Make insurance, systems, and institutions your allies.', work: 'Certifications, training, traditional procedures help. Try imitating a senior\'s way.', people: 'Ties with elders widen. Value courtesy and gratitude.' },
        warn: 'Being too rigid, or following others too meekly.',
        tip: 'Ask a trusted senior or expert about just one thing that\'s bothering you.'
      },
      rev: {
        kw: ['Shackles', 'Formalism', 'Rebellion', 'Doing it your own way'],
        sym: 'The reversed Hierophant feels suffocated by rules, or wants to break the mold and go their own road. What matters is asking again: what are you keeping this for?',
        now: 'Are you following it just because "it\'s always been that way"? Check whether the rule is truly needed for you.',
        t: { all: 'A time to try your own way without being tied to form. But don\'t forget courtesy.', love: 'Are you bound by others\' eyes or old values? Make the two of you\'s happiness the standard.', money: 'A time to review whether what you keep paying for is really necessary. Canceling is an option too.', work: 'If you question the old way, first propose a small improvement.', people: 'Value the connection of hearts over rules.' },
        warn: 'Rebelling just to rebel, and losing manners.',
        tip: 'Stop one thing today that "has become a habit but you can\'t explain why you do it."'
      }
    },
    {
      id: 6, name: 'The Lovers', en: 'The Lovers', elem: 'Wind', astro: 'Gemini', glyph: '♊',
      up: {
        kw: ['Love', 'Choice', 'Harmony', 'Connection'],
        sym: 'The Lovers shows two figures and an angel. It expresses the joy of hearts meeting, and at the same time an important decision — "which one to choose." The key is being true to your heart.',
        now: 'Choose what truly draws your heart. Human connections deepen the more honestly you face them.',
        t: { all: 'A day when connection with others becomes strength. For important choices, the axis of "do I like it" keeps you from wavering.', love: 'A day when bonds deepen. Good timing for a confession or a date invitation. Say how you feel plainly.', money: 'A good time to talk over shared money or joint plans. Fairness is lucky.', work: 'A day when teamwork shines. Pairing with a compatible partner brings out power.', people: 'The more you open your heart, the more people you understand each other with.' },
        warn: 'Indecision born of kindness. Decide what needs deciding.',
        tip: 'Send someone important a single line today — "thank you" or "I want to see you."'
      },
      rev: {
        kw: ['Wavering', 'Misalignment', 'Disharmony', 'Temptation'],
        sym: 'The reversed Lovers. You can\'t choose and stand still, or your heart and actions are out of sync and you miss each other. A cue to look again at what truly matters.',
        now: 'Are your eyes drawn to too many charms? Decide on one and your heart lightens.',
        t: { all: 'Putting a choice off makes things tangled. Be honest with how you feel now.', love: 'Misunderstanding and near-misses happen easily. Rather than guessing, confirm in words.', money: 'Beware spending on appearances or social obligations. "Everyone bought it" is not a reason.', work: 'A time when relationships need adjusting. Discuss disagreements early.', people: 'Are you being too considerate to say what you really think? Small steps are fine.' },
        warn: 'Wavering of the heart, and choosing by drifting.',
        tip: 'If you\'re hesitating, write down "where do I want to be a year from now" for each option and compare.'
      }
    },
    {
      id: 7, name: 'The Chariot', en: 'The Chariot', elem: 'Water', astro: 'Cancer', glyph: '♋',
      up: {
        kw: ['Advance', 'Victory', 'Will', 'Breakthrough'],
        sym: 'A chariot driving two sphinxes. Even forces pulling opposite ways are gathered into one direction by will. A card to set a goal and move without wavering.',
        now: 'Set one goal and move straight toward it. Unshakable will opens the road.',
        t: { all: 'A day of momentum. Carrying what you decided through to the end brings a big sense of achievement.', love: 'When you move first, the relationship progresses. Pull the date plan forward boldly.', money: 'With a clear purpose — savings goal, travel fund — money gathers.', work: 'You shine in competition and contests. Also a day strong against deadlines.', people: 'Times when you lead the way. But keep an eye on the pace around you.' },
        warn: 'Rushing too fast and losing sight of what\'s around.',
        tip: 'Decide one thing to "finish today" and clear it without looking aside.'
      },
      rev: {
        kw: ['Spinning wheels', 'Impatience', 'Turnaround', 'Fatigue'],
        sym: 'The reversed Chariot. You\'re using force but spinning your wheels, or unsure which way to go. Time to loosen the reins and review your course.',
        now: 'When effort isn\'t moving things, change the direction of your force. Resting is part of moving forward too.',
        t: { all: 'Rushing brings you the long way around. Stop and review the plan.', love: 'Pushing backfires. Leave room to wait for their timing.', money: 'A time when buying on impulse brings regret. Put purchases off for 24 hours.', work: 'Are you carrying too much at once? Let go of one thing or hand it to someone.', people: 'Forcing your opinion invites pushback. Bend where you can.' },
        warn: 'Spinning wheels and going too fast.',
        tip: 'Schedule 10 minutes of doing nothing today and let the brakes rest.'
      }
    },
    {
      id: 8, name: 'Strength', en: 'Strength', elem: 'Fire', astro: 'Leo', glyph: '♌',
      up: {
        kw: ['Courage', 'Patience', 'Gentleness', 'Overcoming'],
        sym: 'A woman gently stroking a lion\'s mouth. She tames power not with force but with love and patience. It tells us that true strength lies within gentleness.',
        now: 'Don\'t hurry, don\'t give up. Kindness and persistence untie the hardest knots.',
        t: { all: 'Calm and patience are lucky. Even in moments that stir you, one deep breath carries you through.', love: 'More than pushing hard, enveloping love gets across. Accept their weakness too.', money: 'Rather than big bets, steady saving shows its power. Patience turns into harvest.', work: 'Even hard work opens up when you move step by step. Don\'t give up and you\'re fine.', people: 'Gentleness puts people at ease. Give others the kindness of waiting.' },
        warn: 'Don\'t get emotional — but don\'t over-endure either.',
        tip: 'If something made you angry today, rather than anger, put into words "what I actually wanted them to do."'
      },
      rev: {
        kw: ['Loss of confidence', 'Anxiety', 'Emotional', 'Timid'],
        sym: 'The reversed Strength. Shaken by the lion, you\'ve lost confidence. Time to remember the gentle strength asleep inside you.',
        now: 'Are you thinking "I can\'t do it"? Stack small successes one by one and you\'ll be fine.',
        t: { all: 'Anxiety and irritation show easily. Balance your mind with deep breaths and sleep.', love: 'When self-worth dips, their words feel heavy. Just be yourself, at your true size.', money: 'Are you buying things out of anxiety? Think once more whether you really need it.', work: 'Pressure tends to drain your confidence. Write down what you did accomplish.', people: 'A relationship where you can show weakness becomes your support. You don\'t have to pretend to be strong.' },
        warn: 'Enduring past your limit and exploding.',
        tip: 'Write three things you praise about yourself in a notebook today.'
      }
    },
    {
      id: 9, name: 'The Hermit', en: 'The Hermit', elem: 'Earth', astro: 'Virgo', glyph: '♍',
      up: {
        kw: ['Introspection', 'Seeking', 'Wisdom', 'Solitude'],
        sym: 'The Hermit lifts a lantern on a mountaintop. Leaving the crowd, he seeks truth by the light inside himself alone. Quiet time turns into deep wisdom.',
        now: 'Value time alone. Stopping to think lights the next step.',
        t: { all: 'A good day to quietly look at yourself again. The answer is not outside but within.', love: 'Stepping back to think matters too. Once your heart is sorted, facing them moves the relationship forward.', money: 'A time to quietly review spending. Let go of what\'s unnecessary and you see what you truly need.', work: 'A day to focus on research, analysis, preparation. Solo deep work goes well.', people: 'It\'s fine to take more time alone. No need to force yourself into gatherings.' },
        warn: 'Don\'t carry too much alone — ask for help when needed.',
        tip: 'Put your phone down for 10 minutes today and write out what you truly want.'
      },
      rev: {
        kw: ['Isolation', 'Withdrawal', 'Stubbornness', 'Lost'],
        sym: 'The reversed Hermit. Quiet time has turned into isolation, or you can no longer hear others\' voices. Turn the lantern\'s light toward someone for a while.',
        now: 'Are you worrying too much alone? Telling someone you trust clears the fog.',
        t: { all: 'Overthinking and stuck. Just breathing outside air changes how you feel.', love: 'Are you only waiting for a message, only avoiding? Send one line, however short.', money: 'Saving gone too far becomes stress. Spend where you should.', work: 'Don\'t hold it all — ask and confirm. When your hands stall, ask for help.', people: 'Closing your heart only adds to loneliness. Take one small step toward someone.' },
        warn: 'Isolation and standing still from overthinking.',
        tip: 'Send someone a single "how are you?" today.'
      }
    },
    {
      id: 10, name: 'Wheel of Fortune', en: 'Wheel of Fortune', elem: 'Fire', astro: 'Jupiter', glyph: '☸',
      up: {
        kw: ['Turning point', 'Serendipity', 'Good luck', 'Change'],
        sym: 'A great wheel that keeps turning. Fate goes round and round. Right now the wheel is on your side and tailwinds blow easily.',
        now: 'Ride the flow. Unexpected coincidences and encounters bring the next chance.',
        t: { all: 'Good news or chances blow in from unexpected places. Keep your antennae up.', love: 'A time blessed with chance reunions and unexpected connections. Go out for a walk.', money: 'The air of extra income or unexpected gain. But don\'t swing with every high and low — use it steadily.', work: 'A day when turning points tend to arrive. Consider new offers positively.', people: 'Your web of connections widens. Cherish the ties you meet.' },
        warn: 'Don\'t get careless just because the flow is good.',
        tip: 'Put one thing you want to attract into a single sentence and note it down today.'
      },
      rev: {
        kw: ['Stagnation', 'Mistimed', 'Upheaval', 'Review'],
        sym: 'The reversed Wheel of Fortune. The wheel runs backward and things don\'t go your way easily. Don\'t be down — your wisdom in waiting for the flow to turn is tested.',
        now: 'Things not going well just means the timing is off. Don\'t rush — it\'s time to prepare.',
        t: { all: 'A day when plans slip easily. Keep some mental margin to handle changes.', love: 'Near-misses happen easily. Be considerate of their situation and wait.', money: 'Unexpected expenses tend to pile up. Review your preparations.', work: 'Stories change again and again. Confirm changes in writing.', people: 'Unexpected misunderstandings arise easily — don\'t leave important things to words alone.' },
        warn: 'Rushing against the flow.',
        tip: 'Don\'t think about "what I want to happen" today — focus on just one "what I can do now."'
      }
    },
    {
      id: 11, name: 'Justice', en: 'Justice', elem: 'Wind', astro: 'Libra', glyph: '♎',
      up: {
        kw: ['Fairness', 'Responsibility', 'Balance', 'Decision'],
        sym: 'The goddess of Justice holds a sword in one hand and scales in the other. She judges by fact and reason, not emotion. The theme is the balance of what is given and received.',
        now: 'Judge fairly. Make promises and contracts clear; value rightness over gain.',
        t: { all: 'A day when things fall into place by keeping to reason. Always confirm documents and contracts first.', love: 'A day when the balance of giving and receiving matters. Look back whether it\'s one-sided.', money: 'Perfect for balancing the books. Organize receipts or plan repayments.', work: 'Evaluation is carried out fairly. Present your results properly.', people: 'A neutral stance builds trust. Take neither side and stay fair.' },
        warn: 'Don\'t become too strict — remember they have their own circumstances.',
        tip: 'Return one kindness you received in the past today.'
      },
      rev: {
        kw: ['Unfair', 'Biased', 'Vague', 'Shifting blame'],
        sym: 'The reversed Justice. The scales tip — your view is biased, or you\'re avoiding a decision. A cue to return to the facts.',
        now: 'Are you being lenient with yourself? Stand in their shoes and you\'ll see what you couldn\'t before.',
        t: { all: 'Don\'t decide on emotion — verify the facts first.', love: 'Check whether it\'s one-sided assumptions or an unfair relationship.', money: 'Check contract and payment terms once more. Vague promises breed trouble.', work: 'When unhappy with an evaluation, gather evidence and say it calmly.', people: 'Don\'t join favoritism or gossip. Stay fair.' },
        warn: 'Running from responsibility, or pushing it onto others.',
        tip: 'Honestly admit one thing you were wrong about today. Just that changes the wind.'
      }
    },
    {
      id: 12, name: 'The Hanged Man', en: 'The Hanged Man', elem: 'Water', astro: 'Neptune', glyph: '⧗',
      up: {
        kw: ['Change perspective', 'Wait', 'Sacrifice', 'Realization'],
        sym: 'A man hangs upside down yet his face is calm. Turning the visible world upside down reveals another truth. Waiting is also a fine action.',
        now: 'Don\'t move now — change your perspective. Past the patience, a new view awaits.',
        t: { all: 'Try the opposite of what you usually do and you\'ll find something unexpected.', love: 'Thinking from their side shows why you keep missing each other. Don\'t rush — wait.', money: 'A time to endure rather than invest. Not spending and watching is also a smart choice.', work: 'When stuck, flip your thinking. Rest is an important strategy too.', people: 'Imagine how they feel. Clues lie in differing opinions.' },
        warn: 'Make sure patience doesn\'t turn into plain procrastination.',
        tip: 'On your way home today, take a slightly different route.'
      },
      rev: {
        kw: ['Standing still', 'Wasted sacrifice', 'Attachment', 'Impatience'],
        sym: 'The reversed Hanged Man. Waiting has lost its meaning and only impatience and a sense of sacrifice remain. A cue that letting go lets you move again.',
        now: 'Are you continuing patience that brings no return? Let go of one fixation and the road opens.',
        t: { all: 'Rather than struggling in the same place, stepping away for a while is lucky.', love: 'Check whether you\'re only waiting for them to change, only enduring yourself.', money: 'Don\'t waste money to recover what you endured. Stay calm.', work: 'If your hands are stopped, change the order or method of your work.', people: 'Being considerate of everyone is tiring. Try saying how you really feel.' },
        warn: 'Unrewarded patience, and making excuses for not moving.',
        tip: 'Decide one thing to let go of today, and let it go.'
      }
    },
    {
      id: 13, name: 'Death', en: 'Death', elem: 'Water', astro: 'Scorpio', glyph: '♏',
      up: {
        kw: ['Ending', 'Rebirth', 'Transformation', 'Closure'],
        sym: 'Death in black armor rides on. It looks frightening, but this is the winter that ends the old and lets new life sprout. An ending is the sign of a beginning.',
        now: 'Put an end to what should end. After letting go, a new season begins.',
        t: { all: 'A good day for closures. Decluttering, unsubscribing, resetting habits tunes your luck.', love: 'A time to heal the ache of old relationships. Letting go of lingering feelings makes room for new ties.', money: 'A good time to cancel unnecessary fixed costs or contracts you\'ve kept going.', work: 'Time to drop the old way and switch to a new one.', people: 'Let fading ties take their natural course. The relationships you need now will remain.' },
        warn: 'Fearing change and holding on leads to stagnation.',
        tip: 'Pick one thing you don\'t use or haven\'t kept up, and throw it out or cancel it today.'
      },
      rev: {
        kw: ['Resistance to change', 'Lingering attachment', 'Stagnation', 'Eve of a new start'],
        sym: 'The reversed Death. When it\'s time to change, you\'re still clinging. The more you resist, the harder it gets. Start changing, even in a small way.',
        now: 'Are you still unable to let go of "what\'s already over"? Take one step forward.',
        t: { all: 'Sticking to old ways takes the long road. Try new options.', love: 'Are you dragging the shadow of a past love? Respect how you feel now.', money: 'A time to review the spending you don\'t want to change. Start with a small change.', work: 'Trying to stop change is tiring. First try one new method.', people: 'Are you pushing yourself because you don\'t want the relationship to change?' },
        warn: 'Resistance to change and attachment to the past.',
        tip: 'Stop looking back at old photos or messages for once today and focus on who you are now.'
      }
    },
    {
      id: 14, name: 'Temperance', en: 'Temperance', elem: 'Fire', astro: 'Sagittarius', glyph: '♐',
      up: {
        kw: ['Harmony', 'Moderation', 'Healing', 'Balance'],
        sym: 'An angel pours water between two cups. From one cup to the other, slowly and without ceasing. It expresses the miracle of blending in measure until the whole becomes smooth.',
        now: 'Don\'t go to extremes — aim for moderation. Balance tunes both mind and body.',
        t: { all: 'A day to spend calm and peaceful. Enjoying good things little by little adds happiness.', love: 'A day when gentle love grows. Adjusting to each other\'s pace makes a comfortable distance.', money: 'Balance of income and spending is lucky. Not just saving — invest in yourself in moderation too.', work: 'Taking the mediator\'s role brings out your power. Bring several opinions together well.', people: 'The role of connecting people shines. One heartfelt word.' },
        warn: 'Don\'t force yourself to match too much — value your own pace too.',
        tip: 'Slowly sip a warm drink today and settle your breathing.'
      },
      rev: {
        kw: ['Biased', 'Impatience', 'Excess', 'Out of balance'],
        sym: 'The reversed Temperance. Bias creeps in and mind and body fall out of balance. A cue to return to the moderate place.',
        now: 'Too much work, too much play, too much worry… anything off balance? Bring it back.',
        t: { all: 'A day when emotions swing widely. Settle your breath before speaking.', love: 'Is your feeling too hot or too cold? Be yourself at your true size.', money: 'A time when you lean toward spending or saving. Set a budget and split it.', work: 'Overworking tends to pile up fatigue. Rest deliberately.', people: 'Are you tired from matching others too much? Your own feelings matter too.' },
        warn: 'Imbalance and excess.',
        tip: 'Cut one "overdoing" today and rest that much earlier.'
      }
    },
    {
      id: 15, name: 'The Devil', en: 'The Devil', elem: 'Earth', astro: 'Capricorn', glyph: '♑',
      up: {
        kw: ['Attachment', 'Temptation', 'Bondage', 'Wisdom'],
        sym: 'Two figures loosely chained with the Devil. The chains are said to be loose — tied by their own hands so they won\'t slip out. The theme is noticing desire and dependence, and learning to use them well.',
        now: 'A time to notice what you want to quit but can\'t, and the attachment you want to let go. Even so, you are always free.',
        t: { all: 'A day when you give in to temptation or dependence easily. Watch alcohol, sweets, and too much phone time.', love: 'Strong attachment or possessiveness tends to surface. Don\'t confuse love with control.', money: 'Beware impulse buys, borrowing, and gambling-like offers.', work: 'The straight way over the easy road or shortcuts. Be careful in dealings with bosses and clients.', people: 'Don\'t depend too much, don\'t let them depend too much. Keep a healthy distance.' },
        warn: 'Being tossed around by desire and losing your true self.',
        tip: 'Write down one "want to quit but can\'t" today, and prepare one fun thing to replace it.'
      },
      rev: {
        kw: ['Release', 'Overcoming', 'Awakening', 'Letting go'],
        sym: 'The reversed Devil. A chance to slip out of the chains and be free from attachment and dependence. What you couldn\'t let go for so long can finally be released.',
        now: 'A time to be freed from what bound you. You are freer than you think.',
        t: { all: 'A day to let go of attachment and feel lighter. You can step toward a new self.', love: 'Breaking free from heavy attachment, the relationship turns healthy. New connections are possible too.', money: 'A good chance to cut wasteful spending and dependent shopping. Saving becomes fun.', work: 'Resistance to what you\'re bad at fades and you can face it positively.', people: 'Free from entanglements, you can choose only comfortable relationships.' },
        warn: 'At the moment of release, stay guarded and protect yourself.',
        tip: 'Put into words one thing you feel ready to let go of, and tell someone today.'
      }
    },
    {
      id: 16, name: 'The Tower', en: 'The Tower', elem: 'Fire', astro: 'Mars', glyph: '⚡',
      up: {
        kw: ['Collapse', 'Sudden change', 'Awakening', 'Rebirth'],
        sym: 'A tower struck by lightning, its crown flying off. Sudden collapse is frightening, but it is also an event that breaks the unstable parts of the foundation and leaves what is real.',
        now: 'An unexpected event may shake your plans. What collapsed was unstable to begin with. It is a chance to rebuild.',
        t: { all: 'A day when unexpected things happen easily. Don\'t panic — check the facts first and stay calm.', love: 'Hidden feelings or problems may come to light. Rebuild the relationship through dialogue.', money: 'Sudden expenses or reviews tend to come. Check your preparations.', work: 'A time when changes of course or trouble happen easily. A calm response creates trust.', people: 'A time when misunderstandings surface. Talking honestly deepens the bond.' },
        warn: 'Don\'t panic, and don\'t decide things on a passing emotion.',
        tip: 'Back up important documents and data today.'
      },
      rev: {
        kw: ['Averted', 'Preparation', 'A small collapse', 'Review'],
        sym: 'The reversed Tower. Collapse is avoided, or only a small shake. Let go of the old thing you clung to and you prevent major damage.',
        now: 'Before a big collapse, patch things up little by little. Reviewing now makes it easier later.',
        t: { all: 'Don\'t miss small discomforts; acting early is lucky.', love: 'Repair small tears in the relationship early. Make time to talk.', money: 'Review early any expense or contract that feels risky.', work: 'Consult and report early, before problems grow.', people: 'Clearing small misunderstandings early brings peace of mind.' },
        warn: 'Putting the review off.',
        tip: 'Clear one thing that\'s been on your mind early today.'
      }
    },
    {
      id: 17, name: 'The Star', en: 'The Star', elem: 'Wind', astro: 'Aquarius', glyph: '✦',
      up: {
        kw: ['Hope', 'Healing', 'Inspiration', 'Wish'],
        sym: 'Under a great star shining in the night sky, a bare woman pours water onto the earth. It expresses quiet hope and healing after the storm. Your wish has reached the universe.',
        now: 'Keep hoping. After the storm the sky always clears. Your dreams and wishes have already begun to move.',
        t: { all: 'A day when bright signs show. Write your dreams and goals on paper.', love: 'A sign of nearing your ideal love. Open up and show them your true self.', money: 'A time when wishes come true easily. Plan with a positive heart.', work: 'A day when inspiration descends easily. Note down flashes of insight.', people: 'Your kindness heals people. Your natural charm shines.' },
        warn: 'Not satisfied with just wishing — take action step by step.',
        tip: 'Look up at the night sky or play a favorite song today and say one wish aloud.'
      },
      rev: {
        kw: ['Disappointment', 'Giving up', 'Anxiety', 'Reclaiming hope'],
        sym: 'The reversed Star. The light of hope is clouded and you are close to giving up on a dream. But the star hasn\'t gone out. Remember your wish once more.',
        now: 'Are you thinking "it\'s impossible anyway"? Light a small lamp of hope again.',
        t: { all: 'Anxieties about the future surface easily. Writing your feelings out makes it lighter.', love: 'A time when the gap between ideal and reality troubles you. Look at their good points.', money: 'Worries about future money come up easily. First put your current situation into numbers.', work: 'When motivation is low, set one small goal and taste the feeling of achieving it.', people: 'Too much expectation makes disappointment bigger. Accept things as they are.' },
        warn: 'Losing hope and blaming yourself.',
        tip: 'Remember one thing you love, or one place you love, and tell someone about it today.'
      }
    },
    {
      id: 18, name: 'Moon', en: 'The Moon', elem: 'Water', astro: 'Pisces', glyph: '☾',
      up: {
        kw: ['Anxiety', 'Illusion', 'Subconscious', 'Intuition'],
        sym: 'A road where two dogs howl under the moonlight. A night when unseen things waver and anxiety or illusion arises easily. Yet the moonlight is illuminating your subconscious.',
        now: 'A time when invisible anxiety shakes you. Separate imagination from reality and lean on the words of someone you trust.',
        t: { all: 'A day when vague information and rumors mislead you easily. Watch assumptions and check facts.', love: 'A time when not seeing their feelings makes you anxious. Don\'t conclude by guessing — check directly.', money: 'Beware hidden expenses and shady money offers. Be cautious.', work: 'A time when information gets tangled. Don\'t skip confirmations; keep important things in writing.', people: 'Even if you feel a distance, it may not be real. Ask plainly.' },
        warn: 'Don\'t be swallowed by anxiety, and don\'t make big decisions late at night.',
        tip: 'Before bed tonight, remember three good things from today, then sleep.'
      },
      rev: {
        kw: ['Fog clears', 'Truth', 'Release', 'Peace of mind'],
        sym: 'The reversed Moon. The fog of anxiety clears and the truth comes into view. What misled you becomes clear, and your heart settles.',
        now: 'A time when what was murky becomes clear. It\'s all right now.',
        t: { all: 'A day when unclear things clear up. Move forward with confidence.', love: 'A vague relationship may become clear. Speaking honestly leads to a reassuring direction.', money: 'The full picture of unknown expenses or contracts comes into view. A good time to tidy up.', work: 'The answer to what you wavered over appears and takes your side. Be confident.', people: 'A sign that misunderstandings clear and hearts draw closer. Share how you honestly feel.' },
        warn: 'Don\'t let relaxation make you skip confirmations.',
        tip: 'Remember one "I was worried but it was fine" today and soak in the relief.'
      }
    },
    {
      id: 19, name: 'The Sun', en: 'The Sun', elem: 'Fire', astro: 'The Sun', glyph: '☀',
      up: {
        kw: ['Success', 'Joy', 'Vitality', 'Truth'],
        sym: 'Under a great sun, a child rides a white horse in delight. Everything comes to light — a card full of shining joy and vitality.',
        now: 'A bright, positive heart calls luck. Be confident and let your own shine glow.',
        t: { all: 'The best tailwind. Spend the day cheerfully and unexpected luck blows in.', love: 'A day blessed with a fun date or a new encounter. A bright smile doubles your charm.', money: 'Happy money news seems likely — income or a gift.', work: 'A day when your effort is recognized and you can present your results with pride.', people: 'Your brightness lights those around you. A day when popularity gathers.' },
        warn: 'Don\'t get carried away and forget to notice people around you.',
        tip: 'Soak in some sunlight or take a short walk outside today to recharge.'
      },
      rev: {
        kw: ['Clouded', 'Self-denial', 'Fatigue', 'Reclaiming joy'],
        sym: 'The reversed Sun. Clouds cover your glow now and then. But the sun is truly still there. A cue to reclaim your shine.',
        now: 'Are you thinking "someone like me"? Remember the light inside you once more.',
        t: { all: 'A time when motivation is low and mood sinks. Don\'t force it — start with what you love.', love: 'A time when you can\'t feel confident in your charm. Your own pace is fine.', money: 'Optimistic outlooks are off-limits. Check the numbers properly.', work: 'Even if recognition or praise isn\'t as much as expected, don\'t rush. Your ability is growing.', people: 'Don\'t worry too much about others\' eyes; choose a place where you can be yourself.' },
        warn: 'Neither overconfidence nor the opposite self-denial. Find balance.',
        tip: 'Look up at the sky or wear something bright today to lift your mood.'
      }
    },
    {
      id: 20, name: 'Judgement', en: 'Judgement', elem: 'Fire', astro: 'Pluto', glyph: '⚜',
      up: {
        kw: ['Awakening', 'Rebirth', 'Resolve', 'The call'],
        sym: 'People rise answering the angel\'s trumpet. Past experience is integrated with meaning, and you awaken to a new mission. A great turning point in your life.',
        now: 'Look back on the past and draw lessons from it. A chance to awaken to your mission and what you truly want to do.',
        t: { all: 'A good day for an important decision. Sort out the past and take a new step.', love: 'A time to look at the relationship again. Use past experience toward a better bond.', money: 'A good time to start a new way of managing household money, learning from past mistakes.', work: 'A time of turning point. A chance to take on a new mission or role.', people: 'Past ties may reconnect. Reaching out to an old friend brings good results.' },
        warn: 'Don\'t be trapped by the past — look ahead.',
        tip: 'Put into words one thing you want to change in your life today.'
      },
      rev: {
        kw: ['Self-criticism', 'Procrastination', 'Clinging to the past', 'Preparing to try again'],
        sym: 'The reversed Judgement. You blame yourself too much, or can\'t let go of past failures. Time to stop judging what is over and forgive yourself.',
        now: 'Go easy on the self-criticism. The past is over. You can start again today.',
        t: { all: 'A time when past regrets cross your mind. Put your attention on what you can do now.', love: 'Are you dragging an old love or breakup? Leave room for a new encounter.', money: 'To avoid repeating past mistakes, use the lessons and stay calm.', work: 'Don\'t give up saying "it\'s too late" — start with what you can do.', people: 'Let go of the old grudge and the relationship starts moving.' },
        warn: 'Blaming yourself too much, and clinging to the past.',
        tip: 'To forgive yourself, say aloud today: "Back then, that was all I could do."'
      }
    },
    {
      id: 21, name: 'The World', en: 'The World', elem: 'Earth', astro: 'Saturn', glyph: '♁',
      up: {
        kw: ['Completion', 'Achievement', 'Integration', 'Freedom'],
        sym: 'A figure dances within a wreath of laurel. All elements integrate into one and a great cycle completes. A card where your effort bears fruit and your world widens.',
        now: 'A time when long work completes. With confidence, move on to the next stage.',
        t: { all: 'A day when things complete and succeed easily. The goal of an important project comes into view.', love: 'A time when the relationship deepens and moves to the next stage. A good day for a big step — a proposal, moving in together.', money: 'A reward for reaching a goal may come. Investing in travel or learning is lucky too.', work: 'A day when one piece of work takes shape and closes a chapter. Think about the next step.', people: 'You can meet people with a broad view, and your world widens.' },
        warn: 'Don\'t stop learning out of satisfaction with completion.',
        tip: 'Look back on what you\'ve accomplished and give yourself a reward today.'
      },
      rev: {
        kw: ['Unfinished', 'Stagnation', 'Widen your view', 'One more push'],
        sym: 'The reversed World. Almost complete, yet one step short. Widen your view and change your angle, and the road to completion appears.',
        now: 'The goal is in sight. Don\'t rush — finish the remaining part carefully.',
        t: { all: 'Completion is near but the finish gets sloppy. Do the final check properly.', love: 'A time when near-misses arise in the relationship. Look at them with a broad heart.', money: 'Keep big expenses modest. Review the plan.', work: 'Check thoroughly that the closing work has no gaps.', people: 'Widening your view makes you better at choosing and keeping people.' },
        warn: 'Impatience and a sloppy finish.',
        tip: 'Finish one thing that\'s stopped "one step short" today.'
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
  function dirLabel(rev) { return rev ? 'Reversed' : 'Upright'; }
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
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('Consecutive numbers (' + nums.join(' · ') + ') — the story moves fast and the conclusion is near.');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? 'All three even — the flow is toward stability and order.' : 'All three odd — the energy of change and motion is strong.');
    if (nums.indexOf(0) >= 0) out.push('Includes The Fool (0) — the seed of a new beginning comes along.');
    if (nums.indexOf(10) >= 0) out.push('Includes Wheel of Fortune (10) — a current of turning points is in play.');
    if (nums.indexOf(21) >= 0) out.push('Includes The World (21) — the completion and fulfillment of a cycle comes with it.');
    if (!out.length) out.push('Numbers ' + nums.join(' · ') + ' — each numbered card holds its balance in its own place.');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = 'The flow that began with [' + c1.card.name + ' ' + dirLabel(c1.rev) + '] in the Past position, now at [' + c2.card.name + ' ' + dirLabel(c2.rev) + '] — the core energy of "' + s2.kw[0] + '" — heads in the Future toward [' + c3.card.name + ' ' + dirLabel(c3.rev) + '] — the core energy of "' + s3.kw[0] + '] — the word "' + s1.kw[0] + '" is the key from the past; the center now is "' + s2.kw[0] + '", and the advice ahead is "' + s3.kw[0] + '".';
    var dirTxt;
    if (revCount === 0) dirTxt = 'All three upright — a time when energy flows outward well. Decisions and actions follow relatively smoothly.';
    else if (revCount === 3) dirTxt = 'All three reversed — a time when the flow turns inward. Slow down and put your energy into sorting and rebuilding.';
    else if (revCount === 1) dirTxt = 'Upright ' + upCount + ' · 1 reversed — the main flow is smooth. Just pause briefly to check the position (or topic) of the reversed card.';
    else dirTxt = '1 upright · 2 reversed — the flow is braking. Rather than pushing through, put your direction and feelings in order first.';
    var elemTxt;
    if (es.allSame) elemTxt = 'All three share the ' + es.top + ' element (' + ELEM[es.top].txt + '). One force concentrated in one direction — ' + es.top + 'Draw on its strengths, and if it goes too far, bring the other elements into balance.';
    else if (es.order.length === 2) elemTxt = es.top + ' element leads with ' + es.cnt[es.top] + ' cards, while ' + es.second + ' adds one card to balance. ' + es.top + ' (' + ELEM[es.top].txt + ') is the central flow, and ' + es.second + ' (' + ELEM[es.second].txt + ') fills in what is missing.';
    else elemTxt = 'All three are spread across ' + es.order.join(' · ') + ' elements. With several elements moving at once, it\'s important not to be greedy and to set one priority.';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + ' card · ' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '[' + c3.card.name + ' ' + dirLabel(c3.rev) + '] ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '[' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '] ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '"' + s1.kw[0] + '" → "' + s2.kw[0] + '" → "' + s3.kw[0] + '" in that order. ' + tp.label + ' theme leans toward ' + (revCount <= 1 ? 'advance and harvest' : 'review and turnaround') + '.';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return 'Picked <b>3 / 3</b> — revealing the cards…';
    var q = topicById(state.topic).q;
    return 'Question: <b>' + esc(q) + '</b><br>Picked <b>' + n + ' / 3</b> · ' + (n + 1) + ' card position: <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + ' card" ' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + ' card · ' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
      '<div class="tc-flip" data-tr-flip="' + idx + '"><div class="tc-inner"><div class="tc-face tc-back"><span class="moon">☾</span></div>' +
      '<div class="tc-face tc-front' + (rev ? ' rev' : '') + '"><div class="tc-art"><span class="tc-num">' + ROMAN[c.id] + '</span><span class="tc-glyph">' + c.glyph + '</span><span class="tc-cname">' + esc(c.name) + '</span></div></div></div></div>' +
      '<div class="tr-cardtitle">' + esc(c.name) + ' <span>' + dirLabel(rev) + ' · ' + esc(c.elem) + '</span></div>' +
      '<span class="tc-dir ' + (rev ? 'rev' : 'up') + '">' + (rev ? '↺ Reversed' : '↑ Upright') + '</span></div>';
  }
  function depthHTML(pick, idx, topicId) {
    var c = pick.card, s = side(pick), rev = pick.rev, tp = topicById(topicId);
    var otherTopics = TOPICS.filter(function (t) { return t.id !== tp.id; });
    var h = '<div class="tr-depth">';
    h += '<div class="tr-depth-head"><span class="tr-idx">' + (idx + 1) + '</span><h3>' + esc(c.name) + ' <span class="tr-poslabel">' + dirLabel(rev) + '</span></h3></div>';
    h += '<p class="tr-meta">' + (idx + 1) + ' card · ' + POS[idx].name + ' · ' + ROMAN[c.id] + ' ' + esc(c.en) + ' · Element: ' + esc(c.elem) + ' · Ruling planet: ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 Deep reading of the symbol</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 Applied to your situation now</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + ' reading</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ Watch out for</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ Practical advice</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>See readings for the other themes too (Overall · Love · Money · Work · Relationships)</summary><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">3-CARD READING · ' + esc(combined.topic.label) + '</span>';
    h += '<h3>Combined reading of the three cards</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 The flow of energy across three cards</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 Element combination</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 Number pattern</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 Balance of upright and reversed</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + ' verdict</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ What you must do now</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ What to avoid</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 Today\'s lucky color & time</b><p>Lucky element <b>' + esc(combined.luck.elem) + '</b> — color <b>' + esc(combined.luck.color) + '</b> · time <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">Tarot readings are for entertainment and reference. For big decisions, rely on experts or your own judgment.</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 Your 3-Card Tarot Spread <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">Question: ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">In-depth reading of each card</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 Draw again</button><button type="button" data-tr-action="share">📋 Copy &amp; share result</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 Hongwol Saju DayLuck · 3-Card Tarot Spread [' + combined.topic.label + ']');
    lines.push('Question: ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + ' card · ' + POS[i].name + ' — ' + p.card.name + ' (' + dirLabel(p.rev) + ') / ' + s.kw.join(', '));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— Verdict: ' + combined.oneLine);
    lines.push('✅ Must do: ' + combined.must);
    lines.push('⚠️ What to avoid: ' + combined.avoid);
    lines.push('🍀 Lucky color & time: ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/en/#tarot');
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
    if (typeof G.save === 'function') { try { G.save('Tarot · ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? ' (Reversed)' : ''); }).join(' → ') + ' · ' + side(state.picked[2]).kw[0]); } catch (e) { } }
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
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '</p></div><button type="button" class="dl-modal-close">Close</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = 'Hongwol Saju DayLuck · 3-Card Tarot';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('Copied', text); }, function () { showModal('Copy result', text); });
    } else showModal('Copy result', text);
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
