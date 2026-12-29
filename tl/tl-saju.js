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
  var STEM_R = ['Yang Kahoy', 'Yin Kahoy', 'Yang Apoy', 'Yin Apoy', 'Yang Lupa', 'Yin Lupa', 'Yang Metal', 'Yin Metal', 'Yang Tubig', 'Yin Tubig'];
  var BR_K = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var BR_R = ['Daga', 'Baka', 'Tigre', 'Kuneho', 'Dragon', 'Ahas', 'Kabayo', 'Kambing', 'Unggoy', 'Tandang', 'Aso', 'Baboy'];
  var EL_K = ['Kahoy', 'Apoy', 'Lupa', 'Metal', 'Tubig'];
  var ELC = ['#3fbf7f', '#ff4d5e', '#d9a441', '#d8d8e0', '#4a9bff'];
  var BEL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  var POS_K = ['Taon', 'Buwan', 'Araw', 'Oras'];
  var POS_S = ['Sangay ng Taon', 'Sangay ng Buwan', 'Sangay ng Araw', 'Sangay ng Oras'];
  var HOURS_JA = ['Oras ng Zi (23:30–01:29)', 'Oras ng Chou (01:30–03:29)', 'Oras ng Yin (03:30–05:29)', 'Oras ng Mao (05:30–07:29)', 'Oras ng Chen (07:30–09:29)', 'Oras ng Si (09:30–11:29)', 'Oras ng Wu (11:30–13:29)', 'Oras ng Wei (13:30–15:29)', 'Oras ng Shen (15:30–17:29)', 'Oras ng You (17:30–19:29)', 'Oras ng Xu (19:30–21:29)', 'Oras ng Hai (21:30–23:29)'];
  var SIGNS_JA = [[119, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'], [520, 'Taurus'], [621, 'Gemini'], [722, 'Cancer'], [822, 'Leo'], [922, 'Virgo'], [1022, 'Libra'], [1121, 'Scorpio'], [1221, 'Sagittarius'], [1231, 'Capricorn']];

  /* 蔵干（本気・中気・余気） */
  var JANG_JA = [
    [[9, 'Pangunahing Qi'], [8, 'Natirang Qi']], [[5, 'Pangunahing Qi'], [9, 'Gitnang Qi'], [7, 'Natirang Qi']], [[0, 'Pangunahing Qi'], [2, 'Gitnang Qi'], [4, 'Natirang Qi']], [[1, 'Pangunahing Qi'], [0, 'Natirang Qi']],
    [[4, 'Pangunahing Qi'], [9, 'Gitnang Qi'], [1, 'Natirang Qi']], [[2, 'Pangunahing Qi'], [6, 'Gitnang Qi'], [4, 'Natirang Qi']], [[3, 'Pangunahing Qi'], [5, 'Gitnang Qi'], [2, 'Natirang Qi']], [[5, 'Pangunahing Qi'], [1, 'Gitnang Qi'], [3, 'Natirang Qi']],
    [[6, 'Pangunahing Qi'], [8, 'Gitnang Qi'], [4, 'Natirang Qi']], [[7, 'Pangunahing Qi'], [6, 'Natirang Qi']], [[4, 'Pangunahing Qi'], [3, 'Gitnang Qi'], [7, 'Natirang Qi']], [[8, 'Pangunahing Qi'], [0, 'Gitnang Qi'], [4, 'Natirang Qi']]
  ];
  var UNSEONG_JA = ['Kapanganakan', 'Paligo', 'Sombrero', 'Umunlad', 'Tuktok', 'Paghina', 'Sakit', 'Kamatayan', 'Libingan', 'Putol', 'Magbuntis', 'Alagaan'];
  var UNSEONG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function unseong(dStem, b) { var st = UNSEONG_START[dStem]; return UNSEONG_JA[(dStem % 2 === 0) ? mod(b - st, 12) : mod(st - b, 12)]; }
  function sipsung(dayStem, other) {
    var rel = mod(Math.floor(other / 2) - Math.floor(dayStem / 2), 5);
    var same = (dayStem % 2) === (other % 2);
    var names = [['Kaibigan', 'Nakaw na Kayamanan'], ['Diyos na Kumakain', 'Opisyal na Nasasaktan'], ['Di-tuwirang Kayamanan', 'Direktang Kayamanan'], ['Pitong Pagpatay', 'Direktang Opisyal'], ['Di-tuwirang Yaman', 'Direktang Yaman']];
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
    'Si Jia ay isang matangkad na puno na abot hanggang langit. Isang natural na panimula na may malakas na pakiramdam ng responsibilidad, mas gusto mong mag-ukit ng iyong sariling landas kaysa maghintay para sa pag-apruba ng iba. Ang pag-aaral na yumuko nang hindi nababali ay nakakatulong sa iyong tumangkad nang mas matagal.',
    'Ang Yi ay isang bulaklak o baging na yumuyuko sa hangin ngunit hindi pumuputok. Ang iyong mga kalakasan ay kakayahang umangkop at pagiging sensitibo, at mayroon kang kakayahan sa paghahanap ng paraan sa mga tao. Ang iyong aral: huwag mawala ang iyong sariling kalooban habang umaangkop.',
    'Si Bing ay ang araw na sumisikat sa kalangitan. Maliwanag at direkta, mayroon kang regalo para sa pag-akit ng mga tao. Mabilis na tumaas ang iyong init, kaya panatilihin ang init hanggang sa matapos.',
    'Si Ding ay isang apoy ng kandila na nagbibigay liwanag sa dilim. Magiliw at malalim na nakatuon, mapapansin mo ang maliliit na pagbabago. Huwag hawakan ang mga bagay - ang paglalagay ng mga ito sa mga salita ay magpapagaan ng iyong isip.',
    'Ang Wu ay isang malawak na bundok. Matatag at mapagkakatiwalaan, bihira kang mag-alinlangan. Panatilihing bukas ang pinto para sa mga bagong opinyon para hindi ka makitang matigas ang ulo.',
    'Ang Ji ay ang lupang palayan na nagpapalaki ng mga pananim. Praktikal at mapagbigay, pinangangalagaan mong mabuti ang mga tao. May posibilidad kang mag-bottle up ng mga alalahanin, kaya magtakda ng malinaw na mga hangganan.',
    'Si Geng ay matigas na ore at bakal. Mabilis na magdesisyon at tapat, nakikita mo nang malinaw ang tama at mali. Ang paglambot sa dulo ng iyong mga pangungusap nang kaunti lamang ay makakakuha ka ng mas maraming tagasunod.',
    'Ang Xin ay isang maingat na pinakintab na hiyas. Matalas ang pang-unawa at hinihingi ang kalidad. Ang susi ay huwag maging masyadong mahirap sa iyong sarili.',
    'Ang Ren ay ang dakilang ilog at dagat. Malawak ang iyong pag-iisip at nababasa mo ang daloy. Pumili ng isang destinasyon upang ang iyong enerhiya ay hindi nakakalat sa lahat ng direksyon.',
    'Ang Gui ay ulan sa tagsibol at hamog sa umaga. Intuitive at empathetic, tahimik kang tumatagos sa puso ng mga tao. Madali kang malunod sa mga emosyon, kaya ang sikat ng araw at paggalaw ang iyong kapangyarihan.'
  ];
  var DAY_BRIEF = ['Isang mataas na puno na tuwid na umabot — inisyatiba at responsibilidad', 'Supple flowers at vines — adaptability at sensitivity', 'Ang araw sa kalangitan - liwanag at katapatan', 'Isang lampara sa dilim — kahinahunan at pokus', 'Isang malawak na bundok — matatag na pagiging maaasahan', 'Lupa na nag-aalaga ng mga pananim - pagiging praktikal at init', 'Matigas na bakal - pagiging mapagpasyahan at katapatan', 'Isang pinakintab na hiyas — sensibilidad at katumpakan', 'Malaking ilog at dagat - karunungan at pagiging bukas', 'Spring rain at morning dew — intuwisyon at empatiya'];

  var LACK = [
    ['Inisyatiba', 'Isang lakad sa umaga, isang houseplant, berde', 'Silangan'],
    ['Pagpapahayag at pagsinta', 'Sikat ng araw, sinasabi nang malakas ang iyong mga ideya, pula', 'Timog'],
    ['Katatagan at sentro', 'Regular na pagkain, pag-aayos, dilaw · beige', 'Center (ang puso ng tahanan o opisina)'],
    ['Desisyon at follow-through', 'Tinatapos ang mga maluwag na dulo, pagpapaalam sa mga bagay, puti', 'Kanluran'],
    ['Flexibility at pahinga', 'Magandang tulog, pagbabasa at pagmuni-muni, itim · navy', 'Hilaga']
  ];

  var STR_JA = { '신강': 'Malakas', '중화신강': 'Patas-Malakas', '중화': 'Balanseng', '중화신약': 'Medyo Mahina', '신약': 'Mahina' };
  var STR_TEXT = {
    '신강': 'Isang malakas na tsart na may solidong inborn energy. Mayroon kang drive na i-cut ang iyong sariling landas, at makikita mo ang pinakamahusay na mga resulta kapag ang enerhiya na iyon ay lumalabas — pagpapahayag, negosyo, pera. Mag-ingat lamang sa labis na pagtitiwala sa iyong lakas at maniningil nang mag-isa: maaari itong bumangga sa iba at ibagsak ka sa lupa.',
    '중화신강': 'Isang tsart na madali at malapit sa balanse. Maaari kang pumili kung kailan dapat itulak at kung kailan aatras, para manatili kang matatag kahit sa malalaking sandali.',
    '중화': 'Isang balanseng tsart na may limang elemento sa maayos na pagkakasunud-sunod. Malaya sa mga sukdulan at lubos na madaling ibagay, pinangangasiwaan mo ang anumang kasalukuyang darating sa iyo.',
    '중화신약': 'Isang tsart na may bahagyang malambot na enerhiya na nagpapanatili pa rin ng balanse nito. Sa halip na pilitin ang pagpapalawak, malaking gantimpala ang darating kapag patuloy kang bumuo sa pamamagitan ng paghahanda at pakikipagtulungan.',
    '신약': 'Isang banayad, pinong tsart na may malambot na enerhiya. Ang suporta mula sa iba at ang pag-aaral ay nagiging mahusay na lakas; nagniningning ka kapag ang iyong mga panloob na pundasyon sa halip na pilitin ang pagpapalawak.'
  };

  /* 今日の運勢 — 十神グループ別 [総合, 恋愛, 金運, 健康, 仕事] */
  var REL_NAME = ['Mga kapantay · Pagtitiwala sa sarili', 'Output · Pagpapahayag', 'Kayamanan · Pera', 'Opisyal · Tungkulin', 'Mapagkukunan · Pag-aaral'];
  var TODAY_JA = [
    ['Isang araw kung kailan ang inisyatiba at pagsasarili ay gumalaw. Huwag dalhin ito nang mag-isa — ang pakikipagsanib-puwersa sa mga kapantay ay nagdudulot ng mas magandang resulta.', 'Isang araw kung kailan diretso ang nararamdaman. Ang paninindigan sa sarili ay may posibilidad na tumaas, gayunpaman, kaya pakinggan ang ibang tao hanggang sa dulo para sa suwerte.', 'Isang araw na madaling lumuwag ang mga string ng pitaka. Panatilihin ang mga tala sa mga split bill at loan.', 'Napakaraming enerhiya - at samakatuwid ay isang ugali na lumampas ito. Panatilihin ang ehersisyo sa halos 80% ng iyong karaniwan.', 'Mas marami ang nakukuha sa paghahati ng mga tungkulin kaysa sa pakikipagkumpitensya. Lumipat muna ngayon at ang daloy ay sumusunod.'],
    ['Nagniningning ang mga ideya at ekspresyon. Itala kaagad kung ano ang nasa isip.', 'Ang mga salita ay dumarating nang maayos ngayon. Ang isang maliwanag na pangungusap ay maaaring isara ang distansya sa pagitan ng dalawang tao.', 'Ang isang flash ng inspirasyon ay maaaring maging isang binhi ng kita. Mag-ingat para sa impulse buys, bagaman.', 'Isang araw para gumalaw sa mabuting espiritu. Isipin mo lang na huwag magsalita o kumain ng marami.', 'Mabuti para sa mga panukala, plano, at pag-post. Kapag nag-uulat sa isang boss, humantong sa konklusyon.'],
    ['Ang praktikal na kahulugan ay humahasa. Ang pagrerepaso sa nasayang na pera at oras ay nagdudulot ng maliliit na kita.', 'Ang pagpaplano ng isang bagay na magkasama ay nagpapatuloy sa pag-uusap. Magmungkahi ng konkretong petsa.', 'Ang kita at paggasta ay madaling makita ngayon. Perpekto para sa pagsusuri ng mga nakapirming gastos.', 'Ang kasakiman ay madaling gumapang. Panatilihing katamtaman ang gana sa pagkain at magpahinga muna.', 'Isang araw upang humanga sa mga numero. Suriin ang mga pagtatantya at mga invoice nang walang nawawalang bagay.'],
    ['Nauuna ang mga tungkulin ngayon. Ang pagwawakas ng mga ito nang paisa-isa upang bumuo ng tiwala.', 'Isang magandang araw para sa seryosong usapan. Ang pagtupad sa mga pangako ay lumilikha ng isang pakiramdam ng seguridad.', 'Kapansin-pansin ang mga obligasyong gastos. Suriin ang mga buwis, insurance, at mga bayarin.', 'Tumataas ang tensyon. Ibaba ang iyong mga balikat at magpahinga nang maaga.', 'Isang araw na susuriin. Ang mga ulat, update, at konsultasyon ay karapat-dapat sa pangangalaga. Mahusay din para sa mga pagsusulit at pagtatanghal.'],
    ['Ang pag-aaral at pag-recharge ay bumilis. Dumating ang mga pahiwatig mula sa pagbabasa at pag-uusap.', 'Ang kabaitan ay madaling maramdaman. Ang pagtanggap ng pangangalaga ay hayagang nagpapalalim sa ugnayan.', 'Isang araw para sa pag-aaral at paghahanda sa halip na kumita kaagad — magbubunga ito mamaya. I-double check ang mga dokumento.', 'Isang magandang araw para pangalagaan ang katawan at isip. Matulog nang maaga at mag-recharge nang buo.', 'Mahusay para sa pag-aaral, sertipikasyon, at paghahanda ng mga materyales. Humingi ng payo sa nakatatanda o eksperto.']
  ];
  var AREA_NAMES = ['Sa pangkalahatan', 'Pag-ibig', 'Pera', 'Kalusugan', 'Trabaho'];

  var YEAR_JA = [
    'Isang taon kung kailan parehong dumarami ang mga kaalyado at karibal. Sa unang kalahati, ang pagnanasang magsarili o kumuha ng bago ay lumalakas; sa ikalawang kalahati, gumuhit ng malinaw na linya sa pagitan ng mga tao at pera. Isulat ang mga tuntunin sa pakikipagsosyo. Itaas ang isang bagay sa ilalim ng iyong sariling pangalan at ito ay mag-iiwan ng pangmatagalang ani.',
    'Isang taon upang ipakita ang iyong mga kulay sa mundo. Ang paggawa at pagpapakita ng mga ito ay nagdudulot ng tugon. Subukan ang ilan sa unang kalahati at paliitin kung ano ang mahusay na reaksyon sa pangalawa. Ang mga salita at pagsusulat ay nagdudulot ng mga pagkakataon — ngunit ang bibig ay maaari ding mag-imbita ng problema.',
    'Isang magandang taon para anihin ang mga tunay na resulta. Lumalawak ang mga daanan ng kita habang lumalaki ang paggastos. Tumutok sa mga plano at badyet sa unang kalahati, at sa pagkolekta ng bayad sa pangalawa. Tumataas din ang mga pagkikita ngayong taon.',
    'Isang taon kung saan ang posisyon at responsibilidad ay may posibilidad na lumipat. Mga sandali ng pagsusuri — promosyon, pagsusulit, pagbabago ng kaakibat — ay malamang. Maghanda sa unang kalahati, patunayan ang iyong sarili sa pangalawa. Dahil sa sobrang lakas, nahihirapan kang huminga, kaya magpasya nang maaga sa iyong mga araw ng pahinga.',
    'Isang taon na mayaman sa pag-aaral at suporta. Dumating ang pag-unlad sa pag-aaral, sertipikasyon, mga kontrata, at pabahay. Patatagin ang mga pangunahing kaalaman sa unang kalahati at makakahanap sila ng isang lugar upang lumiwanag sa pangalawa. Kapag nag-overthink ka, ang isang maliit na aksyon ay nagpapanumbalik ng iyong balanse.'
  ];

  var MONTH_TXT = {
    '비견': 'Isang buwan upang panatilihin ang iyong sariling bilis. Magpasya nang mas maaga sa mga ibinahaging gastos at tungkulin para sa kapayapaan ng isip.',
    '겁재': 'Isang buwan kung kailan lumitaw ang mga hindi inaasahang gastos. Suriin ang mga nakapirming gastos at manatiling handa.',
    '식신': 'Isang buwan na ang lakas mo ay nagiging kita. Ipakita sa mga tao kung ano ang iyong ginawa.',
    '상관': 'Isang buwan kung kailan ang mga ideyang makakasira sa hulma ay tumama sa marka. Huwag hayaang mauna ang mga salita sa pagkilos.',
    '편재': 'Isang buwan kung kailan ang pera at mga pagkakataon ay gumagalaw nang malaki. Huwag maging sakim — subukan ang maliit.',
    '정재': 'Isang buwan upang bumuo ng tuluy-tuloy. Ang pagrepaso sa mga gastos ay nagpapatibay sa iyong mga natamo.',
    '편관': 'Tumataas ang presyon at gayundin ang mga resulta. Paliitin ang iyong mga priyoridad sa isa.',
    '정관': 'Isang buwan ng pagtitiwala at pagsusuri. Suriing mabuti ang mga dokumento, kontrata, at pangako.',
    '편인': 'Isang buwan kung saan ang mga pag-iisip ay may posibilidad na lumaki. Subukan ang mga ito gamit ang maliliit na eksperimento.',
    '정인': 'Isang buwan ng pag-aaral at suporta. Salamat sa mga taong nag-aalaga sa iyo.'
  };
  var SS_JA = { '비견': 'Kaibigan', '겁재': 'Nakaw na Kayamanan', '식신': 'Diyos na Kumakain', '상관': 'Opisyal na Nasasaktan', '편재': 'Di-tuwirang Kayamanan', '정재': 'Direktang Kayamanan', '편관': 'Pitong Pagpatay', '정관': 'Direktang Opisyal', '편인': 'Di-tuwirang Yaman', '정인': 'Direktang Yaman' };
  var DW_TXT = {
    '비견': 'Isang dekada kung kailan lumalago ang kalayaan. Mahusay para sa pag-solo o pagtataas ng iyong sariling bandila.',
    '겁재': 'Isang dekada ng kompetisyon at pagbabago. Tingnan kung sino ang iyong mga tunay na kakampi at ang iyong kayamanan ay protektado.',
    '식신': 'Isang dekada kung kailan namumulaklak ang talento at pagpapahayag. Ang patuloy mong ginagawa ay nagiging asset.',
    '상관': 'Isang dekada para masira ang frame. Ang mga salita at ideya ay nagdudulot ng katanyagan — panoorin ang alitan.',
    '편재': 'Isang dekada kung kailan lumalawak ang mga pagkakataon at saklaw. Malaking kita at malaking gastusin ang magkakasama.',
    '정재': 'Isang dekada ng tuluy-tuloy na akumulasyon. Tumitibay ang tahanan, mga ari-arian, at ipon.',
    '편관': 'Isang dekada ng pressure at mataas na stake. Lumalago ang responsibilidad, ngunit nananatili ang tunay na kakayahan.',
    '정관': 'Isang dekada kung kailan tumataas ang karangalan at katayuan. Disiplina at tiwala ang iyong pinakadakilang sandata.',
    '편인': 'Isang dekada kung kailan lumalalim ang intuwisyon at kadalubhasaan. Pinakamahusay kapag nagbasa ka magbago at maghanda.',
    '정인': 'Isang dekada ng pag-aaral at suporta. Paborable para sa pag-aaral, mga sertipikasyon, at matatag na paglago.'
  };
  var TERM_JA = { '소한': 'Xiaohan (Little Cold)', '입춘': 'Simula ng Tagsibol', '경칩': 'Paggising ng mga Insekto', '청명': 'Purong Liwanag', '입하': 'Simula ng Tag-init', '망종': 'Butil sa Tainga', '소서': 'Minor na Init', '입추': 'Simula ng Taglagas', '백로': 'Puting Hamog', '한로': 'Malamig na Hamog', '입동': 'Simula ng Taglamig', '대설': 'Daxue (Malaking Niyebe)' };

  var SINSAL_JA = {
    '도화살': ['Peach Blossom Star', 'Kaakit-akit na alindog at nagpapahayag ng kapangyarihan. Nagniningning ka kung saan nagtitipon ang mga mata — yugto, nilalaman, mga benta.'],
    '역마살': ['Bituin ng Kabayo sa Paglalakbay', 'Ang enerhiya ng paggalaw at pagbabago. Isang magandang tugma para sa paglalakbay, kalakalan, logistik, at mga paglalakbay sa negosyo.'],
    '화개살': ['Canopy Star', 'Ang lakas ng scholarship, sining, at pagsisiyasat ng sarili. Namumukod-tangi ka sa mga patlang na maaari mong hukayin nang mag-isa.'],
    '천을귀인': ['Makalangit na Maharlika', 'Ang lakas ng isang benefactor na umaabot sa problema — isang masuwerteng bituin na nagbubukas ng mga kalsada sa krisis.'],
    '문창귀인': ['Bituin sa Akademikong', 'Talento para sa mga dokumento, pagsusulit, pagpapahayag, at pagpaplano. Gumagawa ka ng mga resulta sa pamamagitan ng pagsulat at pagsasalita.'],
    '홍염살': ['Red Charm Star', 'Kaakit-akit na alindog at sensibilidad. Ang lakas sa pag-arte, musika, disenyo, serbisyo — kahit saan mahalaga ang pagiging sensitibo.'],
    '양인살': ['Bituin ng Talim ng Kambing', 'Isang matalim na pagmamaneho at pagmamalaki. Na-channel sa isang espesyalidad - batas, gamot, pagmamanupaktura, isport - ito ay nagiging mahusay na kapangyarihan.'],
    '백호대살': ['White Tiger Star', 'Lakas ng paputok at isang streak ng kompetisyon. Nagniningning ka sa ilalim ng presyon, kaya ang kaligtasan, kalusugan, at pagpapaamo ng iyong mga salita ang susi.'],
    '괴강살': ['Lider na Bituin', 'Charisma at decisiveness — ang hangin ng isang taong nagpapasya ng malalaking bagay nang mag-isa. Huwag hayaang huli na ang mga konsesyon at tila malamig.']
  };
  var POS_MAP = { '년지': 'Sangay ng Taon', '월지': 'Sangay ng Buwan', '일지': 'Sangay ng Araw', '시지': 'Sangay ng Oras', '년주': 'Taon', '월주': 'Buwan', '일주': 'Araw', '시주': 'Oras' };

  var GUIDE = [
    { color: 'Berde · Teal (#3fbf7f)', dir: 'Silangan', time: '5–9 ng umaga', job: 'Edukasyon · Paglalathala · Pagpaplano · Mga Tela · Pagsasaka · Botika', habit: 'Isang lakad sa umaga, pag-unat, pag-aalaga ng mga halaman, pagsisimula ng bago', food: 'Madahong gulay, maaasim na pagkain, berdeng tsaa, mani', people: 'Mentor, guro, kasamahan; mga grupo kung saan magkasama kayong natututo' },
    { color: 'Pula · Vermilion · Lila (#ff4d5e)', dir: 'Timog', time: 'Tanghali 11 am–1 pm', job: 'Broadcasting · PR · Marketing · Pag-iilaw · Kainan · Fashion · Sining', habit: 'Sunbathing, paglalagay ng mga saloobin sa mga salita at pagsulat, pakikipagkita sa mga tao', food: 'Inihaw na pagkain, pampalasa, sili, pulang gulay', people: 'Mga taong katulad ng iyong ekspresyon, masiglang pagtitipon' },
    { color: 'Dilaw · Okre · Beige (#d9a441)', dir: 'Center (ang puso ng tahanan o opisina)', time: 'Hapon 1–3 pm', job: 'Real estate · Konstruksyon · Agrikultura · Brokerage · Pamamahagi · Supply · Serbisyong pampubliko', habit: 'Regular na pagkain, nag-aayos, namamagitan sa mga tao', food: 'Mga butil (bigas, trigo), mga ugat na gulay, kalabasa, jujube', people: 'Pamilya, matandang kaibigan, isang matatag na komunidad' },
    { color: 'Puti · Pilak · Gray (#d8d8e0)', dir: 'Kanluran', time: 'Gabi 5–7 pm', job: 'Pananalapi · Makinarya · Batas · Katumpakan · Palakasan · Armas · Kape', habit: 'Tinatapos ang mga maluwag na dulo, pagpapaalam sa mga bagay, pagsasalita nang malinaw', food: 'Mga puting gulay (labanos, peras, sibuyas), maanghang na pagkain, malamig na tubig', people: 'Disiplinadong pakikipagtulungan, mga tapat na tagapayo' },
    { color: 'Itim · Navy · Asul (#4a9bff)', dir: 'Hilaga', time: 'Gabi 9 pm–1 am', job: 'Pamamahagi · Kalakalan · Transportasyon · Pangingisda · Pagkonsulta · Kaalaman · AI', habit: 'Sapat na tulog, pagbabasa at pagmumuni-muni, kumikilos nang may kakayahang umangkop sa daloy', food: 'Seaweed, black beans, isda; panatilihing katamtaman ang asin', people: 'Mga taong makakausap mo ng malalim, tahimik na pahinga' }
  ];
  var LUCKY_NUM = [[3, 8], [2, 7], [5, 0], [4, 9], [1, 6]];
  var TB_NAME = ['Umaga (5:00–12:00)', 'Hapon (12:00–18:00)', 'Gabi (18:00–22:00)', 'Gabi (22:00–6:00)'];
  var TB_TXT = [
    'Isang oras kung kailan nagbabalik ang lakas — solong malalim na trabaho ay maayos.',
    'Isang oras para sa pagpapahayag at pag-uusap — mabuti para sa mga tawag, pagtatanghal, pagbebenta.',
    'Isang panahon kung kailan gumagalaw ang pera at mga praktikal na bagay — mabuti para sa mga pagbabayad, pag-aayos, pagsuri sa mga kontrata.',
    'Isang oras para sa disiplina at tungkulin — mabuti para sa mga ulat, mga deadline, mga opisyal na plano.',
    'Isang oras para sa pag-aaral at pahinga — mabuti para sa pag-aaral, pagbabasa, pagbawi.'
  ];
  var NICK = ['Tahimik na Masigasig na Gawa', 'Nakakarelaks na Peacemaker', 'Tagapanghamon na Sumasakay sa Kaway', 'Ang Patient Reaper', 'Araw na Nagliliwanag sa Iba', 'Maisip na Strategist', 'Matapat na Craftsman', 'Gabay na Malinaw ang Pag-iisip'];

  var PAIR_JA = [
    'Isang magaan, mapagkaibigang ugnayan sa pagitan ng magkatulad na ugali. Naiintindihan ninyo ang isa\'t isa nang walang mga salita, kahit na alinman sa inyo ay hindi madaling sumuko sa isang pagtatalo. Hatiin ang mga tungkulin at gumawa ka ng isang napakahusay na koponan.',
    'Pinapahalagahan mo sila, pinamunuan mo sila, ibuhos ang enerhiya sa bono. Para hindi masunog ang nagbibigay, sabihin ang iyong pasasalamat nang malakas sa isa\'t isa.',
    'Pinamunuan mo ang relasyon at ginagawa itong totoo. Ang atraksyon ay malinaw, at ang paggawa ng mga plano nang sama-sama ay nagdudulot ng kapangyarihan. Ang sikreto sa pangmatagalang ay hindi pagpilit sa kanila sa iyong paraan.',
    'Pinasisigla ka nila at tinutulungan kang lumago. Hangga\'t nananatili ang paggalang, sila ay isang malakas na kakampi — ngunit ang mga nakatambak na batikos ay nagiging pabigat. Malinaw na maliliit na sakit habang dumarating.',
    'Sinusuportahan ka nila. Ang pagiging malapit sa kanila ay parang ligtas, at marami kang natututunan. Sa bawat sandalan mo sa kanila, ibalik ang pasasalamat sa mga salita.'
  ];
  var COMP_JA = ['Parehong Enerhiya (peer)', 'Output (gumagawa)', 'Kayamanan (ginagamit)', 'Opisyal (mga disiplina)', 'Resource (mga suporta)'];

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
    if (a === b) { L.push('Parehong sangay'); off += 4; }
    if (isYukhap(a, b)) { L.push('Anim na Harmonies'); off += 10; hap = true; }
    if (isSamhap(a, b)) { L.push('Tatlong Harmony'); off += 8; hap = true; }
    if (mod(a - b, 12) === 6) { L.push('Pag-aaway'); off -= 12; chung = true; }
    if (isHyeong(a, b)) { L.push('Parusa'); off -= 8; }
    if (isPa(a, b)) { L.push('Nasira'); off -= 6; }
    if (isHae(a, b)) { L.push('Mapahamak'); off -= 4; }
    if (!L.length) L.push('Walang espesyal na pagkakaisa o pag-aaway');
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
      if (btn) { var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = ok ? '✅ Kinopya' : '⚠ Hindi makopya'; setTimeout(function () { btn.textContent = old; }, 2400); }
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
    if (!SP) return { html: '<div class="box"><p>Hindi ma-load ang makina ng pagkalkula. Paki-reload ang page.</p></div>', text: '' };
    var ch = SP.chart(opt.aStr, opt.h || '');
    var st = SP.strength(ch);
    var yong = SP.yongshen(ch, st);
    var P = ch.P;
    var t = todayObj(), todayKey = dateKey(t);
    var ti = dayIdx(t);
    var dStem = ch.dayStem, dEl = Math.floor(dStem / 2);
    var age = ageAt(ch.o, t);
    var hTxt = (opt.h !== '' && opt.h != null) ? HOURS_JA[Number(opt.h)] : 'Hindi alam ang oras ng kapanganakan';
    var gTxt = opt.gender === 'M' ? 'Lalaki' : opt.gender === 'F' ? 'Babae' : 'Hindi pinili';
    var nameTxt = opt.name ? esc(opt.name) + '' : 'Ikaw';
    var ALLOW_AD = (typeof G.DAYLUCK_AD_SLOT === 'function') ? (function () { try { return G.DAYLUCK_AD_SLOT('monthly-2027-banner', 'detail'); } catch (e) { return ''; } })() : '';

    /* 今日の関係 */
    var todayRel = relation(dStem, ti % 10);
    var tiRel = mod(Math.floor((ti % 10) / 2) - Math.floor(dStem / 2), 5);
    var todayStem = ti % 10, todayBranch = ti % 12;
    var todayGz = STEM_K[todayStem] + BR_K[todayBranch];

    /* ---- ① ヒーロー ---- */
    var hero = '<div class="ja-hero-card">' +
      '<div class="k">SAJU REPORT · Korean Fortune (Apat na Haligi)</div>' +
      '<h3>' + nameTxt + ' — Apat na Haligi Tsart</h3>' +
      '<p class="meta"><b>' + ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '</b> · ipinanganak ' + esc(hTxt) + ' · ' + gTxt + ' · ' + age + ' taon<br>' +
      'Sangay ng zodiac <b>' + BR_K[P[0][2]] + ' taon (' + BR_R[P[0][2]] + ') zodiac</b> · Zodiac <b>' + zodiacJa(ch.o) + '</b> · Ang haligi ngayon <b>' + todayGz + '</b></p>' +
      '<div class="ja-hero-scores">' +
      '<div><span>Panginoon ng mga Araw</span><b>' + STEM_K[dStem] + '</b><small>' + STEM_R[dStem] + ' · ' + EL_K[dEl] + ' enerhiya</small></div>' +
      '<div><span>Haligi ng Araw</span><b>' + STEM_K[dStem] + BR_K[ch.dayBranch] + '</b><small>' + BR_R[ch.dayBranch] + ' · ' + unseong(dStem, ch.dayBranch) + '</small></div>' +
      '<div><span>Lakas ng chart</span><b>' + (STR_JA[st.type] || st.type) + '</b><maliit>Day Master enerhiya ' + st.ratio + '%</small></div>' +
      '</div>' +
      '<p class="meta" style="margin-top:10px">Ang iyong Day Master ay "' + DAY_BRIEF[dStem] + '". Gamit ang enerhiyang ito bilang axis, binabasa namin ang limang elemento at ang daloy ng 2027.</p>' +
      '</div>';

    /* ---- ② 命式（四柱） ---- */
    var cols = P.length;
    var headRow = '<tr><th></th>' + P.map(function (_, i) { return '<th>' + POS_K[i] + '</th>'; }).join('') + '</tr>';
    var stemRow = '<tr><td class="rowh">Stem</td>' + P.map(function (r, i) {
      var s = r[1], ss = (i === 2) ? 'Tagapamahala ng mga Araw' : sipsung(dStem, s);
      return '<td><span class="ch el' + Math.floor(s / 2) + '">' + STEM_K[s] + '</span><span class="rd">' + STEM_R[s] + '</span><span class="ss">' + ss + '</span></td>';
    }).join('') + '</tr>';
    var brRow = '<tr><td class="rowh">Sangay</td>' + P.map(function (r) {
      var b = r[2];
      return '<td><span class="ch el' + BEL[b] + '">' + BR_K[b] + '</span><span class="rd">' + BR_R[b] + '</span><span class="ss" style="color:#9fb6d9">' + unseong(dStem, b) + '</span></td>';
    }).join('') + '</tr>';
    var jangRow = '<tr><td class="rowh">Nakatago</td>' + P.map(function (r) {
      var j = JANG_JA[r[2]];
      return '<td style="font-size:11px;line-height:1.5">' + j.map(function (x) { return '<span style="display:block"><b style="color:' + ELC[Math.floor(x[0] / 2)] + '">' + STEM_K[x[0]] + '</b> <small style="color:#8b878d;font-size:9px">' + x[1] + '</small></span>'; }).join('') + '</td>';
    }).join('') + '</tr>';
    var pillarSec = '<div class="pr-sec"><h3>Apat na Haligi Chart <span class="pr-tag gold">' + cols + ' mga haligi · ' + cols * 2 + ' mga character</span></h3>' +
      '<div class="ja-tablewrap"><table class="ja-pillars">' + headRow + stemRow + brRow + jangRow + '</table></div>' +
      '<p class="ja-note">Nagbabago ang haligi ng Taon sa Simula ng Tagsibol, at ang haligi ng Buwan sa bawat solar term (kinakalkula nang eksakto mula sa longitude ng araw). Sa ilalim ng bawat tangkay ay ang Sampung Diyos na kaugnayan nito, sa ilalim ng bawat sangay nito ang Labindalawang Yugto, at ang mga nakatagong tangkay ay ang qi sa loob ng sangay na iyon (Pangunahin · Gitna · Natitira).</p></div>';

    /* ---- ③ 日主の性格 & 陰陽 ---- */
    var yang = 0, total = P.length * 2;
    P.forEach(function (r) { yang += (r[1] % 2 === 0) + (r[2] % 2 === 0); });
    var yin = total - yang;
    var yinYangTxt = yang > yin + 1 ? 'Malakas ang enerhiya ni Yang: kumilos ka muna at ipakita ito sa panlabas. Ang pag-pause para sa isang beat bago magpasya ay nagbabawas ng mga pagkakamali.' : yin > yang + 1 ? 'Ang enerhiya ng Yin ay malakas: panoorin mo, hawakan ito, pagkatapos ay kumilos. Kapag nag-drag ang mga saloobin, magsimula sa isang maliit na aksyon.' : 'Ang Yin at Yang ay balanseng mabuti — alam mo kung kailan aalis at kung kailan maghihintay.';
    var daySec = '<div class="pr-sec"><h3>Day Master Personalidad <span class="pr-tag gold">' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + EL_K[dEl] + ' enerhiya</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + DAY_JA[dStem] + '</p>' +
      '<div class="ja-chiprow"><span class="ja-chip on">Yin-Yang: Yang ' + yang + ' · Yin ' + yin + '</span></div>' +
      '<p class="sub" style="margin:0">' + yinYangTxt + '</p></div>';

    /* ---- ④ 五行バランス ---- */
    var p = st.p, maxV = Math.max.apply(null, p), hi = p.indexOf(maxV);
    var lowV = Math.min.apply(null, p);
    var lows = []; p.forEach(function (v, i) { if (v === lowV) lows.push(i); });
    var elBars = p.map(function (v, i) { return elbar(EL_K[i], v, maxV, ELC[i]); }).join('');
    var elAdvice = EL_K[hi] + ' ang enerhiya ay pinakamalakas. ' + lows.map(function (i) { return EL_K[i] + ' ay ' + (p[i] > 0.3 ? 'medyo mababa' : 'halos wala sa tsart') + '. ' + LACK[i][0] + ' - nagkakahalaga ng pagbuo ng sinasadya. ' + LACK[i][1] + ' nakakatulong sa karamihan; ang paborableng direksyon ay ' + LACK[i][2] + '.'; }).join(' ');
    var elSec = '<div class="pr-sec"><h3>Limang Elemento Balanse <span class="pr-tag gold">' + EL_K[hi] + ' pinakamalakas</span></h3>' +
      '<div class="ja-elbars">' + elBars + '</div>' +
      '<p class="sub" style="margin:4px 0 0">Ang dami ng Kahoy · Apoy · Lupa · Metal · Ang tubig ay nasusukat sa bigat ng mga tangkay, sanga, at nakatagong tangkay (kabuuan ' + (Math.round(st.total * 10) / 10) + ').</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:6px">' + elAdvice + '</p>' +
      '<div class="ja-chiprow">' + EL_K.map(function (e, i) { return '<span class="ja-chip" style="border-color:' + ELC[i] + '55;color:' + ELC[i] + '">' + e + '</span>'; }).join('') + '</div></div>';

    /* ---- ⑤ 強さと用神 ---- */
    var ratio = st.ratio;
    var yongSec = '<div class="pr-sec"><h3>Lakas ng Chart at Kanais-nais na Elemento <span class="pr-tag gold">' + (STR_JA[st.type] || st.type) + ' · Day Master enerhiya ' + ratio + '%</span></h3>' +
      '<div class="ja-axis" style="margin-top:2px"><span>Day Master lakas</span><span class="mt"><i style="width:' + clamp(ratio, 0, 100) + '%"></i></span><b>' + ratio + '</b></div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + (STR_TEXT[st.type] || '') + '</p>' +
      '<div class="ja-chiprow" style="margin-top:8px">' +
      ' ' + EL_K[yong.yong] + '</span>' +
      ' ' + EL_K[yong.hui] + '</span>' +
      ' ' + EL_K[yong.gi] + '</span></div>' +
      '' + EL_K[yong.yong] + ' ' + EL_K[yong.hui] + '  ' + EL_K[yong.gi] + '  ' +
      (yong.strong ? 'Ang iyong Day Master ay tumatakbo nang malakas, kaya kung mas ipapalabas mo ang iyong paborableng enerhiya, mas maraming suwerte ang umiikot.' : 'Ang iyong Day Master ay nasa malambot na bahagi, kaya\'t kung mas kinukuha mo ang iyong paborableng enerhiya upang balansehin, mas magiging matatag ang iyong suwerte.') + '</p></div>';

    /* ---- ⑥ 2027年 丁未年 ---- */
    var yrRel = relation(dStem, 3);
    var year2027 = '<div class="pr-sec"><h3>2027 Ding Wei (Fire Goat) Taon <span class="pr-tag gold">' + REL_NAME[yrRel] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + YEAR_JA[yrRel] + '</p>' +
      '<p class="sub" style="margin:6px 0 0;line-height:1.75">Ang 2027 pillar ay Ding Wei. Para sa iyong Day Master, si Wei (Kambing) ay iyong "' + unseong(dStem, 7) + '". Tandaan: lumiliko ang taon sa Simula ng Tagsibol (sa paligid ng Pebrero 4, 2027).</p></div>';

    /* ---- ⑦ 2027年 月別ミニ運勢 ---- */
    var months = SP.months2027(ch, yong);
    var sortedSc = months.map(function (m) { return m.score; }).sort(function (a, b) { return b - a; });
    var bestSc = sortedSc[0], bestSet = {};
    months.forEach(function (m) { if (m.score === bestSc) bestSet[m.m] = 1; });
    var monthCards = months.map(function (m) {
      var term = String(m.term || '').split(' ');
      var termJa = (TERM_JA[term[0]] || term[0]) + (term[1] ? ' ' + term[1] : '');
      return '<div class="ja-month' + (bestSet[m.m] ? ' is-best' : '') + '"><div class="mh"><b>' + m.m + ' Buwan</b><span class="gz">' + STEM_K[m.s] + BR_K[m.b] + '</span><span class="ss">' + (SS_JA[m.ss] || m.ss) + '</span>' + (bestSet[m.m] ? '<span class="pr-tag gold">★ Pinakamahusay</span>' : '') + '<span class="sc">' + m.score + '</span></div><p>' + (MONTH_TXT[m.ss] || '') + '</p><div class="el">Solar thermal:' + esc(termJa) + ' · Pera ' + m.cats[0] + ' / Pag-ibig ' + m.cats[1] + ' / Kalusugan ' + m.cats[2] + ' / Trabaho ' + m.cats[3] + '</div></div>';
    }).join('');
    var monthSec = '<div class="pr-sec"><h3>2027 Buwanang Mini Forecast <span class="pr-tag gold">12 buwan</span></h3><p class="sub" style="margin-top:0">Bawat buwan, mula sa isang solar term hanggang sa susunod, ay nai-score sa kung gaano kahusay ang Sampung Diyos nito ay tumutugma sa iyong paborableng elemento (sa </p>100).' + monthCards + ALLOW_AD + '</div>';

    /* ---- ⑧ 10年大運 ---- */
    var dw = SP.daewoon(ch, opt.h || '', opt.gender || '', yong);
    var dwRows = dw.list.map(function (d) {
      var cur = age >= d.age0 && age <= d.age1;
      return '<div class="ja-month' + (cur ? ' is-best' : '') + '"><div class="mh"><b>' + d.age0 + '–' + d.age1 + ' taon</b><span class="gz">' + STEM_K[d.s] + BR_K[d.b] + '</span><span class="ss">' + (SS_JA[d.ss] || d.ss) + '</span>' + (cur ? '<span class="pr-tag gold">Nandito ka</span>' : '') + '<span class="sc">' + d.score + '</span></div><p>' + (DW_TXT[d.ss] || '') + '</p></div>';
    }).join('');
    var dwSec = '<div class="pr-sec"><h3>10-Year Luck cycle <span class="pr-tag gold">' + (dw.fwd ? 'Pasulong' : 'Paatras') + ' · nagsisimula sa ' + dw.startAge + ' taon</span></h3>' +
      '<p class="sub" style="margin-top:0">Malalaking sampung taong alon ng suwerte. Ang mga matataas na marka ay nagmamarka ng mga sandali upang kunin ang iyong pagbaril; mababang marka ay para sa pangangalap ng lakas.' + (dw.assumed ? ' Tandaan: hindi napili ang kasarian, kaya kinakalkula ito bilang lalaki.' : '') + '</p>' + dwRows + '</div>';

    /* ---- ⑨ 今日の運勢 ---- */
    var tScore = 58 + hash(opt.aStr + todayKey + 'saju') % 40;
    var tLines = AREA_NAMES.map(function (n, i) {
      return '<div><b>' + n + ': ' + TODAY_JA[tiRel][i] + '</b></div>';
    }).join('');
    var tb = SP.timeBlocks(ch, yong);
    var tbHtml = tb.list.map(function (b, i) {
      return '<div class="' + (b.cur ? 'now' : '') + '"><b>' + TB_NAME[i] + (b.cur ? ' · ngayon' : '') + ' <span style="color:#ffd479">' + b.score + '</span></b><span style="display:block;margin-top:2px;line-height:1.55">' + TB_TXT[b.rel] + '</span></div>';
    }).join('');
    var yg = GUIDE[yong.yong], gi = GUIDE[yong.gi];
    var luckNums = LUCKY_NUM[yong.yong][0] + ' · ' + LUCKY_NUM[yong.hui][1];
    var todaySec = '<div class="pr-sec"><h3>Suwerte Ngayon <span class="pr-tag gold">' + todayKey + ' · ' + todayGz + ' araw · ' + REL_NAME[tiRel] + '</span></h3>' +
      '<div class="score" style="font-size:46px">' + tScore + '<small style="font-size:14px;color:var(--sub);font-weight:700"> puntos</small></div>' +
      '<div class="ja-today-lines">' + tLines + '</div>' +
      '<h3 style="margin-top:14px">Swerte ayon sa Oras ng Araw</h3><div class="ja-grid2">' + tbHtml + '</div>' +
      '<h3 style="margin-top:14px">Mga Tip sa Pagpapalakas ng Suwerte (Yongsin: ' + EL_K[yong.yong] + ')</h3>' +
      '<div class="ja-advice">' +
      '<div>Maswerteng kulay<b>' + esc(yg.color.split(' (')[0]) + '</b></div>' +
      '<div>Kanais-nais na direksyon<b>' + esc(yg.dir) + '</b></div>' +
      '<div>Pinakamagandang oras<b>' + esc(yg.time) + '</b></div>' +
      '<div>Mga masuwerteng numero<b>' + luckNums + '</b></div>' +
      '<div>Magandang trabaho<b>' + esc(yg.job) + '</b></div>' +
      '<div>Gawi<b>' + esc(yg.habit) + '</b></div>' +
      '<div>Pagkain<b>' + esc(yg.food) + '</b></div>' +
      '<div>Mga Tao<b>' + esc(yg.people) + '</b></div>' +
      '</div>' +
      '<p class="ja-note">Subaybayan: sobra ' + EL_K[yong.gi] + ' enerhiya (sobrang paggamit ' + esc(gi.color.split(' (')[0]) + ', mahabang pananatili patungo ' + esc(gi.dir) + ', sobra ' + esc(gi.food) + ', impulse shopping, early morning caffeine).</p></div>';

    /* ---- ⑩ 神殺 ---- */
    var sins = SP.sinsal(ch);
    var sinsHtml = sins.length ? '<div class="ja-sinsal">' + sins.map(function (s) {
      var ja = SINSAL_JA[s.name] || [s.name, ''];
      var pos = (s.pos || []).map(function (x) { return POS_MAP[x] || x; }).join(' · ');
      return '<div class="ja-sinsal-item"><b>' + ja[0] + '</b><span class="pos">' + pos + ' nakaupo dito</span><p>' + ja[1] + '</p></div>';
    }).join('') + '</div>' : '<p class="sub">Walang kilalang mga bituin — isang payak, tuwirang tsart.</p>';
    var sinsalSec = '<div class="pr-sec"><h3>Mga Star sa Iyong Chart <span class="pr-tag gold">' + sins.length + ' mga bituin</span></h3>' + sinsHtml + '<p class="ja-note">Basahin ang mga bituin na ito bilang mga pahiwatig tungkol sa iyong mga lakas — hindi sila ang nagpapasya ng mabuti o masamang kapalaran.</p></div>';

    /* ---- ⑪ 総合運レポート（⑦） ---- */
    var grade = tScore >= 88 ? 'S' : tScore >= 78 ? 'A' : tScore >= 66 ? 'B' : 'C';
    var nick = NICK[hash(opt.aStr + 'dl-ja-nick') % NICK.length];
    var areas = [['Sa pangkalahatan', tScore]].concat(['love', 'money', 'health', 'work', 'people', 'study'].map(function (k, i) {
      return [['Pag-ibig', 'Pera', 'Pera', 'Karera', 'Mga tao', 'Mag-aral'][i], clamp(tScore + (hash(opt.aStr + todayKey + k) % 19 - 9), 40, 98)];
    }));
    var areaBars = areas.map(function (a) { return axis(a[0], a[1]); }).join('');
    var tierLine = tScore >= 85 ? 'Ang pinakamalakas na tailwind. Kung nag-aalangan ka, ngayon na ang araw para gumawa ng hakbang.' : tScore >= 75 ? 'Isang maayos na daloy. Ang pagtatapos ng isang bagay lamang sa iyong listahan ay nakakataas sa iyong kasiyahan.' : tScore >= 65 ? 'Isang mahinahong daloy. Panatilihin ang iyong karaniwang bilis at ang ani ay marami.' : tScore >= 55 ? 'Isang araw para magpahinga ng kaunti at mag-reset. Huwag mag-overreach; gawin ang maliliit na bagay nang may pag-iingat.' : 'Isang araw na mabagal na gumagalaw. Huwag pilitin — gamitin ito sa paghahanda para bukas.';
    var conclusion = tScore + ' pts · Marka ' + grade + '. ' + TODAY_JA[tiRel][0] + ' ' + tierLine + ' 2027 parang "' + YEAR_JA[yrRel].split('. ')[0] + '". masuwerteng kulay: ' + yg.color.split(' (')[0] + '; masuwerteng numero: ' + luckNums + '. Ngayon, mag-ingat ka ' + EL_K[yong.hui] + ' enerhiya at subukan ang isa lamang sa mga ito: ' + LACK[lows[0]][1].split(', ')[0] + ' — isa lang sapat na.';
    var finalSec = '<div class="pr-sec" style="border-color:#6d5320;background:radial-gradient(120% 90% at 100% 0%,rgba(255,47,85,.20),transparent 55%),linear-gradient(155deg,#241b09,#190c10 48%,#101013)">' +
      '<div class="ja-verdict" style="margin-top:0;border:0;padding:0;background:transparent">' +
      '<span class="lb">⑦ Pangkalahatang Fortune Report · Iyong Araw</span>' +
      '<div class="big"><b>' + tScore + '</b><em>/ 100 puntos</em><span class="grade">' + grade + '</span></div>' +
      '<div class="nick">"' + nick + '" — ' + EL_K[dEl] + 'Tagapamahala ng Araw ·' + (STR_JA[st.type] || st.type) + ' tsart</div>' +
      '<p>' + conclusion + '</p></div>' +
      '<h3 style="margin-top:14px">Swerteng Balanse sa 7 Lugar</h3><div class="ja-axes">' + areaBars + '</div>' +
      '<p class="ja-note">Tandaan: ang Pangkalahatang Fortune Report ay isang entertainment score na kinakalkula mula sa pillar ngayon at ang iyong Day Master at paborableng elemento. Para sa malalaking desisyon, magtiwala sa iyong sariling paghuhusga.</p></div>';

    var html = hero + pillarSec + daySec + elSec + yongSec + year2027 + monthSec + dwSec + todaySec + sinsalSec + finalSec;
    var text = '【Hongwol Saju DayLuck · Apat na Haligi】\n' +
      (opt.name ? opt.name + ' — Apat na Haligi Tsart\n' : '') +
      ch.o.y + '/' + ch.o.m + '/' + ch.o.d + '· Tagapamahala ng Araw' + STEM_K[dStem] + ' (' + STEM_R[dStem] + ') · ' + (STR_JA[st.type] || st.type) + '\n' +
      'Limang elemento: ' + EL_K.map(function (e, i) { return e + ' ' + (Math.round(p[i] * 10) / 10); }).join(' / ') + '\n' +
      'Yongsin: ' + EL_K[yong.yong] + ' / Suporta: ' + EL_K[yong.hui] + '\n' +
      '2027 Ding Wei: ' + YEAR_JA[yrRel].split('. ')[0] + '.\n' +
      'Ang swerte ngayon ' + tScore + 'puntos (' + grade + ') "' + nick + '": ' + TODAY_JA[tiRel][0] + '\n' +
      'masuwerteng kulay: ' + yg.color.split(' (')[0] + ' / Mga masuwerteng numero: ' + luckNums + '\n' +
      '👉 https://dayluck.net/tl/';
    return { html: html, text: text };
  }

  function mountSaju(el, opt) {
    if (!el) return;
    var r = buildSaju(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Kopyahin ang resulta</button></div>' +
      '<p class="ja-note" style="text-align:center">Ang mga pagbabasa ay para sa libangan at sanggunian. Ang petsa ng iyong kapanganakan ay naka-save lamang sa browser na ito sa device na ito.</p>';
    var btn = el.querySelector('[data-ja-act="copy"]');
    if (btn) btn.onclick = function () { copyText(r.text, btn); };
    if (typeof G.DAYLUCK_ON_REPORT_RENDERED === 'function') { try { G.DAYLUCK_ON_REPORT_RENDERED(); } catch (e) { } }
  }

  /* ════════════════════════════════════════════════════════
     相性診断
     ════════════════════════════════════════════════════════ */
  function buildMatch(opt) {
    var SP = G.SajuPro;
    if (!SP) return { html: '<div class="box"><p>Hindi ma-load ang makina ng pagkalkula.</p></div>', text: '' };
    var A = SP.chart(opt.aStr, opt.h || '');
    var B = SP.chart(opt.bStr, '');
    var stA = SP.strength(A), stB = SP.strength(B);
    var yongA = SP.yongshen(A, stA);
    var t = todayObj(), todayKey = dateKey(t);
    var nameA = opt.name ? esc(opt.name) + '' : 'Ikaw';
    var nameB = opt.pname ? esc(opt.pname) + '' : 'Ang iyong laban';
    var relAB = relation(A.dayStem, B.dayStem);
    var brYear = branchRelJa(A.P[0][2], B.P[0][2]);
    var brDay = branchRelJa(A.P[2][2], B.P[2][2]);
    var relScore = [8, 10, 9, 6, 11];
    var raw = 50 + relScore[relAB] + brYear.offset * 0.8 + brDay.offset * 1.0 + (hash(opt.aStr + '|' + opt.bStr) % 11 - 5);
    var score = clamp(Math.round(raw), 38, 99);
    var rank = score >= 88 ? ['S', 'Napaka-angkop'] : score >= 78 ? ['A', 'Mahusay na Tugma'] : score >= 68 ? ['B', 'Magandang Tugma'] : score >= 58 ? ['C', 'Makatarungang Tugma'] : ['D', 'Tumutugma sa Bloom Later'];

    /* 五行の補完 */
    var pa = stA.p, pb = stB.p;
    var fill = [], give = [];
    EL_K.forEach(function (e, i) { if (pa[i] < 0.5 && pb[i] > 0.5) fill.push(e); if (pb[i] < 0.5 && pa[i] > 0.5) give.push(e); });
    var compTxt = (fill.length ? 'Ang iyong tugma ay pumupuno sa ' + fill.join(' · ') + ' kulang ka sa enerhiya. ' : '') + (give.length ? 'Maaari mong ibigay ang iyong tugma sa ' + give.join(' · ') + ' kulang sila sa enerhiya. ' : '') + (!fill.length && !give.length ? 'Hindi kayo naka-configure upang direktang takpan ang mga puwang ng isa\'t isa, ngunit ang mga gawi na binuo ninyo nang magkasama ay naging pundasyon ninyo.' : '');

    /* 4軸 */
    var fillScore = clamp(58 + (fill.length + give.length) * 11 + (hash(opt.aStr + opt.bStr + 'el') % 9 - 4), 40, 98);
    var brScore = clamp(62 + brYear.offset + brDay.offset + (hash(opt.aStr + opt.bStr + 'br') % 7 - 3), 35, 98);
    var flowScore = clamp(60 + relScore[relAB] * 2 + (hash(opt.aStr + opt.bStr + 'fl') % 13 - 6), 40, 98);
    var axes = axis('buklod ng puso', clamp(52 + relScore[relAB] * 4 + (hash(opt.aStr + opt.bStr + 'mind') % 11 - 5), 40, 98)) + axis('Balanse ng elemento', fillScore) + axis('Mga sanga ng zodiac', brScore) + axis('Araw-araw na ritmo', flowScore) + axis('Pangkalahatang tugma', score);

    var advice = score >= 85 ? 'Isang strongly fated pairing para lang magkita. Huwag masyadong magpigil — matugunan sila habang ang iyong tunay na sarili ay nagpapalalim sa ugnayan.'
      : score >= 72 ? 'Isang tugma na madaling panatilihing pangmatagalan. Kung mas nakikita mong kawili-wili ang kanilang mga pagkakaiba, mas magiging komportable ito.'
      : score >= 60 ? 'Isang tugma na may maraming puwang na lalago. Ang usapan at maliliit na pangako ay naglalapit sa iyo.'
      : 'Ang iyong tempo at mga halaga ay medyo naiiba. Ang pagkumpirma ng "kung ano ang gusto ninyo ng bawat isa" bago ang mga pag-aaway ay ginagawang mga lakas ang pagkakaiba.';

    var html = '<div class="ja-hero-card"><div class="k">ULAT SA PAGKAtugma · Pagkakatugma</div>' +
      '<h3>' + nameA + ' × ' + nameB + '</h3>' +
      '<p class="meta">' + A.o.y + '/' + A.o.m + '/' + A.o.d + ' ipinanganak / ' + B.o.y + '/' + B.o.m + '/' + B.o.d + ' ipinanganak<br>' +
      'Dalawang Araw na Master: <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b> at <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b> · Kaugnayan: ' + COMP_JA[relAB] + '</p>' +
      '<div class="ja-match-score"><div class="num">' + score + '<em> point</em></div><div class="ttl">Halaga <span class="rk" style="display:inline-block;margin-top:4px">' + rank[0] + '</span><span>' + rank[1] + '</span></div></div></div>' +

      '<div class="ja-paircards">' +
      '<div><div class="who">Ikaw</div><div class="nm">' + nameA + '</div><div class="day">Panginoon ng mga Araw <b>' + STEM_K[A.dayStem] + ' (' + STEM_R[A.dayStem] + ')</b><br>' + DAY_BRIEF[A.dayStem] + '<br>Sangay ng zodiac <b>' + BR_K[A.P[0][2]] + ' taon</b> · ' + (STR_JA[stA.type] || stA.type) + '</div></div>' +
      '<div><div class="who">Ang iyong tugma</div><div class="nm">' + nameB + '</div><div class="day">Panginoon ng mga Araw <b>' + STEM_K[B.dayStem] + ' (' + STEM_R[B.dayStem] + ')</b><br>' + DAY_BRIEF[B.dayStem] + '<br>Sangay ng zodiac <b>' + BR_K[B.P[0][2]] + ' taon</b> · ' + (STR_JA[stB.type] || stB.type) + '</div></div>' +
      '</div>' +

      '<div class="pr-sec"><h3>Balanse ng Relasyon <span class="pr-tag gold">5 axes</span></h3><div class="ja-axes">' + axes + '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + advice + '</p></div>' +

      '<div class="pr-sec"><h3>Sa pagitan ng Iyong Araw na mga Masters <span class="pr-tag gold">' + COMP_JA[relAB] + '</span></h3>' +
      '<p style="font-size:13px;line-height:1.85;color:#ece9ee">' + PAIR_JA[relAB] + '</p>' +
      '<p class="sub" style="margin:6px 0 0">Iyong Day Master: ' + DAY_JA[A.dayStem] + '</p>' +
      '<p class="sub" style="margin:4px 0 0">Ang kanilang Day Master: ' + DAY_JA[B.dayStem] + '</p></div>' +

      '<div class="pr-sec"><h3>Mga Komplementaryong Elemento</h3>' +
      '<div class="ja-grid2">' +
      EL_K.map(function (e, i) { return '<div>' + e + ' enerhiya<b>Ikaw ' + (Math.round(pa[i] * 10) / 10) + ' / Sila ' + (Math.round(pb[i] * 10) / 10) + '</b></div>'; }).join('') +
      '</div>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin-top:8px">' + compTxt + '</p></div>' +

      '<div class="pr-sec"><h3>Branch Bonds</h3>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:0"><b>Mga sangay ng taong kapanganakan (' + BR_K[A.P[0][2]] + ' at ' + BR_K[B.P[0][2]] + ')</b>: ' + brYear.labels.join(' · ') + ' — ' + (brYear.hasHap ? 'Isang bono na nagbubuklod sa inyo at sumusuporta sa inyong dalawa.' : brYear.hasChung ? 'May posibilidad na mag-away, ngunit ang pag-aaral ng mga pagkakaiba ay kapaki-pakinabang.' : brYear.offset > 0 ? 'Isang kumbinasyon na nagpapatahimik at madaling nagkakasundo.' : 'Walang espesyal na pagkakasundo o pag-aaway — kung paano ninyo tratuhin ang isa\'t isa araw-araw ay naglalapit sa inyo.') + '</p>' +
      '<p style="font-size:12.5px;line-height:1.8;color:#e6e2e8;margin:6px 0 0"><b>Mga sangay sa araw ng kapanganakan (' + BR_K[A.P[2][2]] + ' at ' + BR_K[B.P[2][2]] + ')</b>: ' + brDay.labels.join(' · ') + ' — ' + (brDay.hasHap ? 'Isang madaling araw-araw na ritmo — isang relasyon na natural na nakasandal sa isa\'t isa.' : brDay.hasChung ? 'Maaaring magkaiba ang mga tempo ng buhay, kaya ang pagtatakda ng mga panuntunan para sa pagbibigay daan ay nagdudulot ng kapayapaan ng isip.' : brDay.offset > 0 ? 'Isang magandang pagpapares: kalmado ang pakiramdam kapag magkasama.' : 'Nag-spark kayo sa isa\'t isa; ang pagtanggap sa indibidwalidad ng isa\'t isa ay nagpapatagal.') + '</p></div>' +

      '<div class="pr-sec"><h3>Payo para sa Iyong Dalawa</h3><p style="font-size:12.5px;line-height:1.85;color:#e6e2e8;margin:0">' + (score >= 80 ? 'Isang malakas na nakatakdang pares. Huwag masyadong magpigil — kapag mas nakikilala mo ang iyong tunay na sarili, mas lumalalim ito.' : score >= 66 ? 'Isang tugma na madaling panatilihing pangmatagalan. Kung mas nakikita mong kawili-wili ang kanilang mga pagkakaiba, mas magiging komportable ito.' : 'Ang iyong tempo at mga halaga ay medyo naiiba. Ang pagkumpirma ng "kung ano ang gusto ninyo ng bawat isa" bago ang mga pag-aaway ay ginagawang mga lakas ang pagkakaiba.') + ' ' + (fill.length || give.length ? 'Elementally,' + (fill.length ? 'kanilang ' + fill.join(' · ') + ' enerhiya' : '') + (give.length ? (fill.length ? ', at ang iyong ' + give.join(' · ') + ' enerhiya' : 'iyong ' + give.join(' · ') + ' enerhiya') : '') + ' maaaring maging eksakto kung ano ang nagliligtas sa araw.' : '') + '</p>' +
      '<p class="ja-note">Tandaan: ang compatibility reading ay isang entertainment guide na kinakalkula mula sa taon ng kapanganakan, buwan, at araw (at oras ng kapanganakan). Hindi ginagamit ang oras ng kapanganakan ng iyong laban.</p></div>';

    var text = '【Hongwol Saju DayLuck · Pagkakatugma】\n' + (opt.name || 'Ikaw') + ' × ' + (opt.pname || 'Ang iyong laban') + '\n' +
      'Puntos ng laban ' + score + 'puntos (' + rank[0] + ' · ' + rank[1] + ')\n' +
      'Tagapamahala ng Araw:' + STEM_K[A.dayStem] + ' at ' + STEM_K[B.dayStem] + ' — ' + COMP_JA[relAB] + '\n' +
      'Mga sangay ng taon ng kapanganakan: ' + brYear.labels.join(' · ') + ' / Araw ng kapanganakan: ' + brDay.labels.join(' · ') + '\n' +
      advice + '\n👉 https://dayluck.net/tl/';
    return { html: html, text: text };
  }

  function mountMatch(el, opt) {
    if (!el) return;
    var r = buildMatch(opt || {});
    el.innerHTML = r.html +
      '<div class="ja-actions"><button type="button" class="primary" data-ja-act="copy">📋 Kopyahin ang resulta</button></div>' +
      '<p class="ja-note" style="text-align:center">Ang mga pagbabasa ay para sa libangan at sanggunian.</p>';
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
