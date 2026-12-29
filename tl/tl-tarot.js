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
    { id: 'all', label: 'Sa pangkalahatan', q: 'Anong daloy ang pinaka kailangan ko ngayon?' },
    { id: 'love', label: 'Pag-ibig at Pagsasama-sama', q: 'Paano ang daloy ng pag-ibig at koneksyon?' },
    { id: 'money', label: 'Pera at Kayamanan', q: 'Paano ang daloy ng pera at mga resulta?' },
    { id: 'work', label: 'Trabaho at Landas', q: 'Anong direksyon ang dapat gawin?' },
    { id: 'people', label: 'Mga relasyon', q: 'Paano na ang aking mga relasyon?' }
  ];
  var POS = [
    { name: 'Nakaraan · Background', short: 'nakaraan', hint: 'Paano ito nagsimula at ang daloy hanggang ngayon' },
    { name: 'Kasalukuyan · Core', short: 'Kasalukuyang panahon', hint: 'Ang lakas sa gitna ngayon' },
    { name: 'Kinabukasan · Payo', short: 'kinabukasan', hint: 'Kung saan patungo ang mga bagay at kung ano ang gagawin' }
  ];
  var ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  var ELEM = {
    'Sunog': { color: 'Pula · Vermilion', time: '11 am–1 pm', txt: 'Drive · Momentum · Desisyon' },
    'Tubig': { color: 'Navy · Turkesa', time: '9–11 ng gabi', txt: 'Emosyon · Intuwisyon · Mga Relasyon' },
    'Hangin': { color: 'Sky blue · Maputlang dilaw', time: '7–9 ng umaga', txt: 'Pag-iisip · Diyalogo · Impormasyon' },
    'Lupa': { color: 'Berde · Buhangin', time: '1–3 pm', txt: 'Reality · Pera · Katatagan' }
  };

  var TAROT = [
    {
      id: 0, name: 'Ang tanga', en: 'The Fool', elem: 'Hangin', astro: 'Uranus', glyph: '✧',
      up: {
        kw: ['Mga bagong simula', 'Kawalang-kasalanan', 'Pakikipagsapalaran', 'Kalayaan'],
        sym: 'Isang kabataang tumuntong sa gilid ng bangin. Ang Tanga ay hindi kamangmangan, ngunit ang lakas ng loob na humakbang habang alam mong hindi mo pa alam. Dahil ang mga bagahe ay minimal, ang paglukso ay maaaring maging magaan.',
        now: 'Itabi ang iyong karaniwang frame sa ngayon at magbukas sa pagsubok ng isang bagay sa unang pagkakataon. Sa halip na maghintay ng perpektong plano, ang pagsisimula sa maliit ay nagbubukas ng iyong suwerte.',
        t: { all: 'Isang hindi inaasahang panukala o isang bagong kapaligiran ang darating sa iyo. Ang gaan ng "subukan muna natin" ang susi.', love: 'Isang bagong koneksyon, o isang bagong simula sa isang relasyon. Sundin ang flutter sa pagkalkula. Sa isang taong maaaring tumagal, makipag-date sa mga damdamin ng iyong unang pagkikita.', money: 'Ang isang maliit na paghahasik, o ang pinto sa isang bagong side venture, ay makikita. Huwag tumaya ng malaki nang sabay-sabay — subukan sa halagang kaya mong matalo.', work: 'Ang hangin ng isang bagong proyekto, isang pagbabago sa trabaho, o bagong pag-aaral. Kahit na ang iyong karanasan ay mukhang manipis, ang pagkasabik na matuto ay umaakit sa mga tao.', people: 'Isang pinto sa mga bagong kakilala ang bumukas. Kalimutan ang edad at katayuan at madaling makipag-usap.' },
        warn: 'Simbuyo at kawalan ng paghahanda. Ang hindi makita ang ilalim ng bangin ay hindi ginagawang ligtas ito.',
        tip: 'Pumili ng isang "maliit na hakbang" na ipinagpapaliban mo at gawin ito ngayon.'
      },
      rev: {
        kw: ['Pag-aatubili', 'Kawalang-ingat', 'Nawalan ng direksyon', 'Takot'],
        sym: 'Ang baligtad na Fool ay may dalawang mukha: nagyelo habang nakatalikod sa bangin, o tumatalon nang nakapikit. Panahon na para matutunan ang "responsibilidad," ang ibang pangalan ng kalayaan.',
        now: 'Kung hindi ka makaalis, isulat ang totoong mukha ng iyong takot. O kung naniningil ka nang walang ingat, huminto at suriin ang mga tuntunin.',
        t: { all: 'Ang mga plano ay dumulas at ang puso at pagkilos ay nahuhulog. Dahan-dahan at ihanay muli ang mga ito — iyon ang susunod na hakbang.', love: 'Ang isang tulak na masyadong malakas ay nagiging isang pabigat sa kanila. Hintayin ang kanilang bilis at ipakita ang iyong sinseridad paunti-unti.', money: 'Mag-ingat sa impulse buys o hindi planadong paggastos. Ang pag-asa na "ito ay gagana" ay hindi limitado.', work: 'Gumagala na walang direksyon, busy lang. Isulat ang iyong mga priyoridad sa isang linya bago ka magsimula.', people: 'Ang isang magaan na pangungusap ay nagdudulot ng hindi pagkakaunawaan — tingnan kung saan ang linya ng isang biro.' },
        warn: 'Pagbabawas ng desisyon, o paglukso nang hindi sinusuri.',
        tip: 'Kung kailangan mong magpasya ngayon, matulog dito at sa umaga pumili lamang ng isang maliit na aksyon na maaari mong baguhin.'
      }
    },
    {
      id: 1, name: 'Ang Mago', en: 'The Magician', elem: 'Hangin', astro: 'Mercury', glyph: '∞',
      up: {
        kw: ['Pagbitay', 'Focus', 'Talento', 'Pagpaplano'],
        sym: 'Itinuro ng Magician ang isang kamay sa langit, ang isa sa lupa. Sa mesa ay ang lahat ng apat na elemento - apoy, tubig, hangin, lupa. Ang card na ito ay nagsasabing "ang kailangan mo ay nasa iyong mga kamay na."',
        now: 'Pumili ng isa sa iyong mga talento at bigyan ito ng nakikitang hugis. Sa halip na maghintay para sa isang sertipiko o perpektong kondisyon, mananalo ka sa pamamagitan ng pagsisimula sa mga tool na mayroon ka.',
        t: { all: 'Kapag ang mga salita at aksyon ay tumuturo sa parehong paraan, ang mga resulta ay sumusunod. Lalo na mabuti para sa mga pag-uusap, plano, at pagbebenta.', love: 'Isang araw kung saan ang mga damdamin ay nagkakasundo. Ilagay ang iyong puso sa mga salita at abutin muna.', money: 'Isang ideya na gawing pera ang talento. Ayusin ang mga pagtatantya, mga presyo ng yunit, at mga tag ng presyo ngayon.', work: 'Paborable para sa mga presentasyon, plano, at negosasyon. Ihanda ang iyong mga materyales at manguna muna.', people: 'Ang iyong mga salita ay nagtitipon ng mga tao. Panatilihing maikli ang mga paliwanag at malinaw ang mga halimbawa.' },
        warn: 'Ang mga salita ay tumatakbo nang mas maaga sa pagkilos, o ang sobrang kumpiyansa ay nagpapadali sa iyo.',
        tip: 'Pumili ng isang bagay na maaari mong ipakita sa isang kliyente o kasamahan ngayon, at simulan ito ngayon.'
      },
      rev: {
        kw: ['Nakakalat', 'Sobrang kumpiyansa', 'Lahat ng usapan', 'Pag-aatubili'],
        sym: 'Ang reversed Magician ay naaalala ang spell ngunit ang kanyang mga kamay ay tumigil, o gumagamit ng puwersa sa maling direksyon. Ito ay hindi isang kakulangan ng talento — oras na upang makitid sa isang bagay.',
        now: 'Ang paggawa nito at iyon nang sabay-sabay ay walang natatapos. Magtabi lamang ng isang bagay ngayon at itabi ang iba.',
        t: { all: 'Maraming mga plano, ngunit ang pagpapatupad ay hindi makakasunod. Ang isang maliit na pagkumpleto ay mas mahalaga kaysa sa mga malalaking salita.', love: 'Abangan ang agwat sa pagitan ng mga salita at gawa. Kumpirmahin muli ang mga pangako.', money: 'Mag-ingat sa mga pangakong yumaman. Gawin ang matematika ng dalawang beses at gumastos ng isang beses.', work: 'Isang panahon kung kailan madaling makita ang mga error sa dokumento o kontrata. Tingnan muli ang mga ito bago isumite.', people: 'Upang maiwasan ang hindi pagkakaunawaan, sabihin ang tapat na bagay, kahit na maikli.' },
        warn: 'Kalat-kalat at sobrang kumpiyansa — isang bagay sa isang pagkakataon.',
        tip: 'Maglagay ng 30 minutong timer sa isang bagay na iyong ginagawa at tapusin ito hanggang sa huli.'
      }
    },
    {
      id: 2, name: 'Ang High Priests', en: 'The High Priestess', elem: 'Tubig', astro: 'Buwan', glyph: '☽',
      up: {
        kw: ['Intuwisyon', 'Mga lihim', 'Katahimikan', 'Inner world'],
        sym: 'Ang High Priestess ay nakaupo sa pagitan ng dalawang haligi sa likod ng isang belo. Alam niya nang hindi nagsasalita. Tulad ng liwanag ng buwan sa tubig, ang sagot ay nasa isang tahimik na lugar sa labas ng ingay.',
        now: 'Huwag magmadali — obserbahan. Ang pakiramdam na nananatili sa iyong puso ay mas mahalaga kaysa sa nakikitang impormasyon.',
        t: { all: 'Hindi pa lumalabas ang impormasyon, at ang mga insight na nasa loob, ang susi. Kung mas tahimik kang nanonood, mas nakikita mo.', love: 'Nakikipag-usap sila sa pamamagitan ng kapaligiran sa halip na mga salita. Huwag pilitin — umatras ng kaunti at basahin ang kanilang puso.', money: 'Sa halip na malalaking galaw, panahon na para mag-ipon nang tahimik at maghusga nang matalino. Huwag magpasya sa rekomendasyon ng isang tao lamang.', work: 'Lumalabas ang kapangyarihang magbasa sa likod ng data at mga numero. Huwag magmadali sa pagsagot — magtipon muna ng impormasyon.', people: 'Ang paglalaro ng tagapakinig ay nagpapalalim ng tiwala. Magtago ng mga sikreto.' },
        warn: 'Nag-o-overthink hanggang sa hindi ka makagalaw, o nagdududa hanggang sa isara mo ang iyong puso.',
        tip: 'Maglaan lamang ng 10 tahimik na minuto para sa iyong sarili ngayon at isulat ang intuwisyon na lumalabas.'
      },
      rev: {
        kw: ['Hiniram na pag-aalala', 'Kalakip', 'Naka-leak na sikreto', 'Pagkabalisa'],
        sym: 'Ang baligtad na High Priestess: ang intuwisyon ay napalitan ng pagkabalisa. Huwag hayaang hatakin ka ng hindi nakikitang mga bagay — ito ay isang pahiwatig upang ibalik ang iyong mga paa sa lupa.',
        now: 'Pinapalabas mo ba ang pinakamasamang senaryo sa iyong ulo? Isulat ang katotohanan at imahinasyon nang hiwalay.',
        t: { all: 'Ang pagtatago ng mga bagay o pag-aakala ay maaaring maging binhi ng pag-aalala. Ang pagbubukas ay nagpapagaan ng iyong isipan.', love: 'Huwag masyadong basahin ang kanilang saloobin. Alisin ang pagkabalisa na hindi mo nakumpirma.', money: 'Maging malinaw sa lihim na paggasta o hindi malinaw na mga gastos. Ang paggawa nito ay nagdudulot ng kapayapaan ng isip.', work: 'Ang mga pagsusuri sa impormasyon ay nagiging palpak. Huwag sumakay sa mga alingawngaw — tingnan ang pangunahing pinagmulan.', people: 'Panahon kung saan ang mga sikreto ay madaling tumagas. Piliin kung sino ang nakakarinig ng mahahalagang bagay.' },
        warn: 'Hiniram na pag-aalala at walang batayan na mga pagpapalagay.',
        tip: 'Sabihin ang isang bagay na nasa isip mo sa taong pinagkakatiwalaan mo.'
      }
    },
    {
      id: 3, name: 'Ang Empress', en: 'The Empress', elem: 'Lupa', astro: 'Venus', glyph: '♀',
      up: {
        kw: ['kasaganaan', 'Alagaan', 'Pag-ani', 'kagandahan'],
        sym: 'Ang Empress ay nakaupo nang payapa sa gitna ng mga taniman ng trigo. Marunong siyang maghasik, magdidilig, at maghintay para sa pag-aani. Isang kard ng kasaganaan kung saan ang pagbibigay at pagtanggap ay natural na umiikot.',
        now: 'Huwag magmadali — pagpapahalaga sa pag-aalaga. Ang iyong kabaitan at sensibilidad ay nakakaakit ng mga tao at pera.',
        t: { all: 'Isang kalmadong araw. Linisin ang iyong paligid upang maging komportable at mas bumukas ang iyong suwerte.', love: 'Ang mainit at nakabalot na pag-ibig ay nagiging iyong alindog. Ang mabubuting salita, pagluluto sa bahay, at oras na magkasama ay nagpapalusog sa ugnayan.', money: 'Panahon ng ani. Isang oras upang magsaya habang naghahanap ng mga paraan upang makatipid. Huwag lang sobrahan ang luho.', work: 'Ang paglaki, pagtuturo, at malikhaing gawain ay naglalabas ng iyong kapangyarihan. Alagaan ang mga buto na may mahabang tanawin.', people: 'Ang pagiging mapagmalasakit ay nakakaakit ng mga tao. Mag-ingat na lang sa pagbibigay ng sobra.' },
        warn: 'Overindulgence at pagiging masyadong passive.',
        tip: 'Pumili ng isang bagay na nakalulugod sa pakiramdam ngayon - isang paboritong bulaklak o tsaa - at dalhin ito sa iyong araw.'
      },
      rev: {
        kw: ['Sobrang pag-aalaga', 'Mga umiikot na gulong', 'Pagsasakripisyo sa sarili', 'Pagwawalang-kilos'],
        sym: 'Ang baligtad na Empress ay nagbibigay ng labis at binibigyan ng laman ang sarili, o hindi matanggap ng maayos ang ani. Ang pagpuno muna sa iyong sarili ay ang shortcut upang punan ang mga nasa paligid mo.',
        now: 'Masyado ka bang nagsusumikap para sa iba? Mag-book muna ng oras para sa iyong sarili ngayon.',
        t: { all: 'Ang pag-aalaga ay may posibilidad na masira. Huwag labis na isipin ang kanilang mga damdamin — kumpirmahin nang mabuti.', love: 'Nagbuhos ka na ba ng labis na pagmamahal at napagod? Ingatan mo muna ang sarili mo at magkakaayos ang relasyon.', money: 'Masyadong mapagbigay at nagiging magaan ang wallet. Itakda ang badyet ngayong buwan.', work: 'Malikhaing bloke. Ang paglalakad o pagligo ay nakakapagpaluwag ng katawan at nagbabalik ng mga ideya.', people: 'Ang sobrang pangangasiwa ay nagiging istorbo. Mahalaga rin ang kabaitan ng pagbabantay.' },
        warn: 'Pagsasakripisyo sa sarili at pagdadala ng sobra.',
        tip: 'Gumawa ng isang "kahilingan" ng isang tao ngayon. Ang pagiging maaasahan ay isa ring uri ng pagmamahal.'
      }
    },
    {
      id: 4, name: 'Ang Emperador', en: 'The Emperor', elem: 'Sunog', astro: 'Aries', glyph: '♈',
      up: {
        kw: ['Umorder', 'Pananagutan', 'Pamumuno', 'Katatagan'],
        sym: 'Ang Emperador ay matatag na nakaupo sa kanyang trono, na namumuno sa lupain na may malakas na kalooban at mga panuntunan. Isang kard na nagtatayo ng tiwala sa pamamagitan ng hindi pag-indayog ng damdamin at pagtupad sa mga pangako at kaayusan.',
        now: 'Isang oras upang gumawa ng mga plano, magtakda ng mga panuntunan, at lumipat. Ang iyong pamumuno ay nasubok, at ang mga resulta ay sumusunod.',
        t: { all: 'Isang araw kung saan ang paglipat ng hakbang-hakbang ay nagagawa ang mga bagay. Magtakda ng mga priyoridad sa umaga.', love: 'Araw kung kailan nararamdaman ang sinseridad. Isang magandang sandali para pag-usapan ang hinaharap.', money: 'Isang araw kung kailan matalas ang pamamahala ng pera. Ang pagrepaso sa mga nakapirming gastos at kontrata ay nagdaragdag ng kapayapaan ng isip.', work: 'Isang araw na susuriin sa isang posisyon ng responsibilidad. Mga ulat: konklusyon muna, maigsi.', people: 'Umasa, medyo mahirap lapitan. Huwag kalimutang ngumiti.' },
        warn: 'Inflexibility at pushiness.',
        tip: 'Sumulat lamang ng tatlong gawain sa papel, ayusin ang mga ito ayon sa kahalagahan, at tapusin ang una.'
      },
      rev: {
        kw: ['Matuwid sa sarili', 'Kontrolin', 'kawalan ng pananagutan', 'Presyon'],
        sym: 'Ang baligtad na Emperador ay masyadong kumokontrol, o natatakot na umaasa sa iba at tumatakbo mula sa responsibilidad. Panahon na upang malaman kung saan kabilang ang puwersa.',
        now: 'Nagpapasya ka ba kung paano dapat gawin din ng iba ang mga bagay? Pumili ng isang bagay na maaari mong bitawan at ibigay ito.',
        t: { all: 'Ang pagtulak sa pamamagitan ng puwersa ay nag-aanyaya ng pushback. Bigyan ng paraan kung saan mo dapat.', love: 'Mag-ingat sa isang top-down na saloobin at pagiging possessive. Igalang ang kanilang kalayaan at lumuwag ang buhol.', money: 'Huwag magmadali sa isang malaking desisyon. Kumpirmahin muna ang mga tuntunin sa papel.', work: 'Maaaring mali ang mga relasyon sa mga awtoridad. Ayusin ang mga katotohanan at manatiling kalmado.', people: 'Huwag ipilit na maging tama. Pakinggan muna ang ibang tao.' },
        warn: 'Kontrol at kawalan ng pananagutan — kapag mas binibitawan mo ang kapangyarihan, mas bumabalik ito.',
        tip: 'Magpasya ng isang bagay na "iwanan sa isang tao" ngayon, at bantayan ito nang hindi masyadong nababahala tungkol sa resulta.'
      }
    },
    {
      id: 5, name: 'Ang Hierophant', en: 'The Hierophant', elem: 'Lupa', astro: 'Taurus', glyph: '♉',
      up: {
        kw: ['tradisyon', 'Pag-aaral', 'Patnubay', 'Magtiwala'],
        sym: 'Ang Hierophant ay nakatayo sa harap ng pagtuturo sa templo. Binabantayan at ipinapasa niya ang minanang karunungan at kaugalian — isang kard din ng mga tagapayo at pag-aaral.',
        now: 'Huwag mabalisa nang mag-isa — kumunsulta sa isang taong may karanasan. Ang pagsunod sa tamang anyo ay ang pinakamaikling paraan ngayon.',
        t: { all: 'Isang araw kung saan nakakatulong ang payo ng mga matatanda o eksperto. Ang mapagpakumbabang pagpayag na matuto ay nag-aanyaya ng suwerte.', love: 'Isang panahon kung saan ang relasyon ay nauuwi sa seryoso at tapat. Kumpirmahin ang mga nakabahaging halaga.', money: 'Ang matatag na paraan ay mapalad. Gawing mga kaalyado mo ang insurance, mga sistema, at mga institusyon.', work: 'Nakakatulong ang mga sertipikasyon, pagsasanay, tradisyonal na pamamaraan. Subukan mong gayahin ang paraan ng isang nakatatanda.', people: 'Lumalawak ang ugnayan sa mga matatanda. Pahalagahan ang kagandahang-loob at pasasalamat.' },
        warn: 'Ang pagiging masyadong matigas, o pagsunod sa iba ng masyadong mahinhin.',
        tip: 'Magtanong sa isang pinagkakatiwalaang nakatatanda o eksperto tungkol sa isang bagay lang na bumabagabag sa iyo.'
      },
      rev: {
        kw: ['Mga tanikala', 'Formalismo', 'Paghihimagsik', 'Ginagawa mo ito sa iyong sariling paraan'],
        sym: 'Ang nakabaligtad na Hierophant ay nakakaramdam ng inis sa pamamagitan ng mga panuntunan, o gustong basagin ang amag at pumunta sa sarili nilang daan. Ang mahalaga ay ang pagtatanong muli: para saan mo ito itinatago?',
        now: 'Sinusundan mo ba ito dahil lang sa "laging ganyan"? Suriin kung ang panuntunan ay talagang kailangan para sa iyo.',
        t: { all: 'Isang oras upang subukan ang iyong sariling paraan nang hindi nakatali sa porma. Ngunit huwag kalimutan ang kagandahang-loob.', love: 'Nakatali ka ba sa mga mata ng iba o mga lumang halaga? Gawing pamantayan ang kaligayahan ninyong dalawa.', money: 'Isang oras para suriin kung talagang kailangan ang patuloy mong binabayaran. Ang pagkansela ay isang opsyon din.', work: 'Kung kinuwestiyon mo ang dating paraan, magmungkahi muna ng maliit na pagpapabuti.', people: 'Pahalagahan ang koneksyon ng mga puso sa mga tuntunin.' },
        warn: 'Nagrerebelde para lang magrebelde, at nawawalan ng ugali.',
        tip: 'Itigil ang isang bagay ngayon na "naging ugali na ngunit hindi mo maipaliwanag kung bakit mo ito ginagawa."'
      }
    },
    {
      id: 6, name: 'Ang mga Lovers', en: 'The Lovers', elem: 'Hangin', astro: 'Gemini', glyph: '♊',
      up: {
        kw: ['Pag-ibig', 'Pagpipilian', 'Harmony', 'Koneksyon'],
        sym: 'Ang Lovers ay nagpapakita ng dalawang pigura at isang anghel. Ito ay nagpapahayag ng kagalakan ng pagpupulong ng mga puso, at kasabay nito ang isang mahalagang desisyon — "alin ang pipiliin." Ang susi ay ang pagiging tapat sa iyong puso.',
        now: 'Piliin kung ano ang tunay na nakakaakit ng iyong puso. Lumalalim ang mga koneksyon ng tao kapag mas tapat mong hinarap sila.',
        t: { all: 'Isang araw kung kailan nagiging lakas ang koneksyon sa iba. Para sa mahahalagang pagpipilian, pinipigilan ka ng axis ng "gusto ko ba" mula sa pag-aalinlangan.', love: 'Isang araw kung kailan lumalalim ang mga bono. Magandang timing para sa isang pagtatapat o isang imbitasyon sa petsa. Sabihin nang malinaw ang iyong nararamdaman.', money: 'Isang magandang panahon para pag-usapan ang tungkol sa ibinahaging pera o pinagsamang mga plano. Swerte ang pagiging patas.', work: 'Isang araw kung saan nagniningning ang pagtutulungan ng magkakasama. Ang pagpapares sa isang katugmang kasosyo ay nagdudulot ng kapangyarihan.', people: 'The more you open your heart, the more people understand each other.' },
        warn: 'Ang pag-aalinlangan ay ipinanganak ng kabaitan. Magpasya kung ano ang kailangang magpasya.',
        tip: 'Magpadala ng isang mahalagang linya ngayon — "salamat" o "Gusto kitang makita."'
      },
      rev: {
        kw: ['Nag-aalinlangan', 'Maling pagkakahanay', 'kawalan ng pagkakaisa', 'Tukso'],
        sym: 'The reversed Lovers. Hindi ka maaaring pumili at tumayo, o ang iyong puso at mga aksyon ay hindi magkatugma at nami-miss mo ang isa\'t isa. Isang pahiwatig upang tingnan muli kung ano ang tunay na mahalaga.',
        now: 'Naaakit ba ang iyong mga mata sa napakaraming alindog? Magpasya sa isa at gumagaan ang iyong puso.',
        t: { all: 'Ang paglalagay ng isang pagpipilian ay ginagawang gusot ang mga bagay. Maging tapat sa nararamdaman mo ngayon.', love: 'Madaling mangyari ang hindi pagkakaunawaan at near-miss. Sa halip na manghula, kumpirmahin sa mga salita.', money: 'Mag-ingat sa paggastos sa hitsura o mga obligasyon sa lipunan. "Lahat ng tao ay bumili nito" ay hindi isang dahilan.', work: 'Panahon kung kailan ang mga relasyon ay nangangailangan ng pagsasaayos. Pag-usapan nang maaga ang mga hindi pagkakasundo.', people: 'Masyado ka bang maalalahanin para sabihin kung ano talaga ang iniisip mo? Ang mga maliliit na hakbang ay maayos.' },
        warn: 'Pag-aalinlangan ng puso, at pagpili sa pamamagitan ng pag-anod.',
        tip: 'Kung nag-aalangan ka, isulat ang "saan ko gustong maging isang taon mula ngayon" para sa bawat opsyon at ihambing.'
      }
    },
    {
      id: 7, name: 'Ang Kalesa', en: 'The Chariot', elem: 'Tubig', astro: 'Kanser', glyph: '♋',
      up: {
        kw: ['Magpatuloy', 'Tagumpay', 'Will', 'Pambihirang tagumpay'],
        sym: 'Isang karwahe na nagmamaneho ng dalawang sphinx. Maging ang mga puwersang humihila sa magkasalungat na daan ay tinitipon sa isang direksyon sa pamamagitan ng kalooban. Isang card upang magtakda ng isang layunin at ilipat nang walang pag-aalinlangan.',
        now: 'Magtakda ng isang layunin at dumiretso dito. Ang hindi matitinag na kalooban ay nagbubukas ng daan.',
        t: { all: 'Isang araw ng momentum. Ang pagdadala ng iyong napagpasyahan hanggang sa wakas ay nagdudulot ng malaking pakiramdam ng tagumpay.', love: 'Kapag una kang lumipat, umuusad ang relasyon. Hilahin ang plano ng petsa nang matapang.', money: 'Na may malinaw na layunin — layunin sa pagtitipid, pondo sa paglalakbay — nakakakuha ng pera.', work: 'Nagniningning ka sa kumpetisyon at paligsahan. Isang araw din na malakas laban sa mga deadline.', people: 'Mga panahong pinangunahan mo. Ngunit pagmasdan ang takbo ng paligid mo.' },
        warn: 'Masyadong mabilis ang pagmamadali at nawawala ang paningin sa paligid.',
        tip: 'Magpasya ng isang bagay na "tapusin ngayon" at i-clear ito nang hindi tumitingin sa isang tabi.'
      },
      rev: {
        kw: ['Mga umiikot na gulong', 'kawalan ng pasensya', 'turnaround', 'Pagkapagod'],
        sym: 'Ang nakabaligtad na karo. Gumagamit ka ng puwersa ngunit iniikot ang iyong mga gulong, o hindi sigurado kung saan pupunta. Oras na para paluwagin ang mga renda at suriin ang iyong kurso.',
        now: 'Kapag ang pagsisikap ay hindi gumagalaw ng mga bagay, baguhin ang direksyon ng iyong puwersa. Ang pagpapahinga ay bahagi rin ng pagsulong.',
        t: { all: 'Ang pagmamadali ay nagdadala sa iyo ng mahabang paraan. Huminto at suriin ang plano.', love: 'Pagtulak ng mga backfire. Mag-iwan ng silid upang maghintay para sa kanilang oras.', money: 'Ang isang oras kung kailan ang pagbili sa salpok ay nagdudulot ng panghihinayang. Ipagpaliban ang mga pagbili sa loob ng 24 na oras.', work: 'Masyado ka bang madami nang sabay-sabay? Bitawan ang isang bagay o ibigay ito sa isang tao.', people: 'Ang pagpilit sa iyong opinyon ay nag-aanyaya ng pushback. Yumuko kung saan mo kaya.' },
        warn: 'Umiikot na mga gulong at napakabilis.',
        tip: 'Mag-iskedyul ng 10 minutong walang ginagawa ngayon at hayaang magpahinga ang preno.'
      }
    },
    {
      id: 8, name: 'Lakas', en: 'Strength', elem: 'Sunog', astro: 'Leo', glyph: '♌',
      up: {
        kw: ['Lakas ng loob', 'pasensya', 'kahinahunan', ''],
        sym: 'Isang babaeng marahang hinahaplos ang bibig ng isang leon. Pinaamo niya ang kapangyarihan hindi sa pamamagitan ng puwersa kundi sa pagmamahal at pasensya. Sinasabi nito sa atin na ang tunay na lakas ay nasa loob ng kahinahunan.',
        now: 'Huwag magmadali, huwag sumuko. Ang kabaitan at pagtitiyaga ay nakakalas sa pinakamahirap na buhol.',
        t: { all: 'Ang kalmado at pasensya ay mapalad. Kahit na sa mga sandali na pumukaw sa iyo, isang malalim na hininga ang nagdadala sa iyo.', love: 'Higit pa sa pagpupumilit, bumabalot ang pag-ibig. Tanggapin mo rin ang kanilang kahinaan.', money: 'Sa halip na malaking taya, ang tuluy-tuloy na pag-iipon ay nagpapakita ng kapangyarihan nito. Ang pasensya ay nagiging ani.', work: 'Kahit na ang pagsusumikap ay nagbubukas kapag kumilos ka nang hakbang-hakbang. Huwag kang susuko at ayos ka lang.', people: 'Ang kahinahunan ay nagpapaginhawa sa mga tao. Bigyan ang iba ng kabaitan ng paghihintay.' },
        warn: 'Huwag maging emosyonal — ngunit huwag ding magtiis.',
        tip: 'Kung may nagpagalit sa iyo ngayon, sa halip na magalit, ilagay sa mga salitang "kung ano talaga ang gusto kong gawin nila."'
      },
      rev: {
        kw: ['Pagkawala ng kumpiyansa', 'Pagkabalisa', 'Emosyonal', 'Mahiyain'],
        sym: 'Ang baligtad na Lakas. Inalog ng leon, nawalan ka ng tiwala. Oras upang alalahanin ang banayad na lakas na natutulog sa loob mo.',
        now: 'Iniisip mo ba na "Hindi ko kaya"? Isa-isahin ang maliliit na tagumpay at magiging maayos ka.',
        t: { all: 'Ang pagkabalisa at pangangati ay madaling nagpapakita. Balansehin ang iyong isip sa malalim na paghinga at pagtulog.', love: 'Kapag bumaba ang pagpapahalaga sa sarili, mabigat ang kanilang mga salita. Maging iyong sarili lamang, sa iyong tunay na laki.', money: 'Bumibili ka ba ng mga bagay dahil sa pagkabalisa? Isipin muli kung talagang kailangan mo ito.', work: 'Ang presyon ay may posibilidad na maubos ang iyong kumpiyansa. Isulat kung ano ang nagawa mo.', people: 'Ang isang relasyon kung saan maaari kang magpakita ng kahinaan ay magiging iyong suporta. Hindi mo kailangang magpanggap na malakas.' },
        warn: 'Nagtitiis na lampas sa iyong limitasyon at sumasabog.',
        tip: 'Sumulat ng tatlong bagay na pinupuri mo tungkol sa iyong sarili sa isang kuwaderno ngayon.'
      }
    },
    {
      id: 9, name: 'Ang Ermitanyo', en: 'The Hermit', elem: 'Lupa', astro: 'Virgo', glyph: '♍',
      up: {
        kw: ['Introspection', 'naghahanap', 'Karunungan', 'Pag-iisa'],
        sym: 'Ang Ermitanyo ay nagbubuhat ng parol sa tuktok ng bundok. Iniwan ang karamihan, hinahanap niya ang katotohanan sa pamamagitan ng liwanag sa loob ng kanyang sarili na nag-iisa. Ang tahimik na oras ay nagiging malalim na karunungan.',
        now: 'Pahalagahan ang oras na mag-isa. Ang paghinto upang mag-isip ng mga ilaw sa susunod na hakbang.',
        t: { all: 'Isang magandang araw para tahimik na tingnan muli ang iyong sarili. Ang sagot ay hindi sa labas kundi sa loob.', love: 'Ang pag-urong upang mag-isip ay mahalaga din. Kapag naayos na ang iyong puso, ang pagharap sa kanila ay magpapasulong sa relasyon.', money: 'Isang oras para tahimik na suriin ang paggastos. Iwanan ang hindi kailangan at makikita mo kung ano ang talagang kailangan mo.', work: 'Isang araw upang tumutok sa pananaliksik, pagsusuri, paghahanda. Ang solo deep work ay maayos.', people: 'Mainam na maglaan ng mas maraming oras nang mag-isa. Hindi na kailangang pilitin ang iyong sarili sa mga pagtitipon.' },
        warn: 'Huwag masyadong magdala ng mag-isa — humingi ng tulong kung kinakailangan.',
        tip: 'Ibaba ang iyong telepono sa loob ng 10 minuto ngayon at isulat kung ano talaga ang gusto mo.'
      },
      rev: {
        kw: ['Isolation', 'Pag-withdraw', 'Katigasan ng ulo', 'Nawala'],
        sym: 'Ang baligtad na Ermitanyo. Ang tahimik na oras ay naging paghihiwalay, o hindi mo na maririnig ang boses ng iba. Lumiko sandali ang ilaw ng parol patungo sa isang tao.',
        now: 'Masyado ka bang nag-aalala mag-isa? Ang pagsasabi sa isang taong pinagkakatiwalaan mo ay mapapawi ang ulap.',
        t: { all: 'Overthiking at suplado. Ang paghinga lamang sa labas ng hangin ay nagbabago sa iyong nararamdaman.', love: 'Naghihintay ka lang ba ng mensahe, umiiwas ka lang? Magpadala ng isang linya, gaano man maikli.', money: 'Nagiging stress ang pag-iipon ng sobra. Gumastos kung saan mo dapat.', work: 'Huwag hawakan ang lahat — magtanong at kumpirmahin. Kapag natigil ang iyong mga kamay, humingi ng tulong.', people: 'Ang pagsasara ng iyong puso ay nagdaragdag lamang sa kalungkutan. Gumawa ng isang maliit na hakbang patungo sa isang tao.' },
        warn: 'Pag-iisa at pagtayo mula sa labis na pag-iisip.',
        tip: 'Magpadala ng isang solong "kamusta?" ngayon.'
      }
    },
    {
      id: 10, name: 'Gulong ng Fortune', en: 'Wheel of Fortune', elem: 'Sunog', astro: 'Jupiter', glyph: '☸',
      up: {
        kw: ['Turning point', 'Lucky coincidence', 'Swerte', 'Baguhin'],
        sym: 'Isang malaking gulong na patuloy na umiikot. Paikot-ikot ang tadhana. Sa ngayon, ang gulong ay nasa iyong tagiliran at madaling umihip ang tailwind.',
        now: 'Sumakay sa agos. Ang mga hindi inaasahang pagkakataon at pagtatagpo ay nagdudulot ng susunod na pagkakataon.',
        t: { all: 'Magandang balita o mga pagkakataong dumarating mula sa mga hindi inaasahang lugar. Panatilihing nakataas ang iyong antennae.', love: 'Isang oras na biniyayaan ng pagkakataong muling pagkikita at hindi inaasahang koneksyon. Lumabas para mamasyal.', money: 'Ang hangin ng dagdag na kita o hindi inaasahang pakinabang. Ngunit huwag mag-ugoy sa bawat mataas at mababang - gamitin ito nang tuluy-tuloy.', work: 'Isang araw na may posibilidad na dumating ang mga turning point. Isaalang-alang ang mga bagong alok nang positibo.', people: 'Lumalawak ang iyong web ng mga koneksyon. Pahalagahan ang mga ugnayang nakilala mo.' },
        warn: 'Huwag magpabaya dahil lang maganda ang daloy.',
        tip: 'Ilagay ang isang bagay na gusto mong maakit sa isang pangungusap at tandaan ito ngayon.'
      },
      rev: {
        kw: ['Pagwawalang-kilos', 'Maling Oras', 'Pagkagulo', 'Balik-aral'],
        sym: 'Ang reverse Wheel of Fortune. Ang gulong ay tumatakbo pabalik at ang mga bagay ay hindi madaling pumunta sa iyong paraan. Huwag kang malungkot — ang iyong karunungan sa paghihintay sa pag-ikot ng daloy ay nasubok.',
        now: 'Ang mga bagay na hindi maganda ay nangangahulugan lamang na ang oras ay wala. Huwag magmadali — oras na para maghanda.',
        t: { all: 'Isang araw na madaling madulas ang mga plano. Panatilihin ang ilang mental margin upang mahawakan ang mga pagbabago.', love: 'Madaling mangyari ang mga near-miss. Maging maalalahanin sa kanilang sitwasyon at maghintay.', money: 'Ang mga hindi inaasahang gastos ay may posibilidad na tambak. Suriin ang iyong mga paghahanda.', work: 'Paulit-ulit na nagbabago ang mga kwento. Kumpirmahin ang mga pagbabago sa pagsulat.', people: 'Madaling umusbong ang mga hindi inaasahang hindi pagkakaunawaan — huwag iwanan ang mahahalagang bagay sa mga salita lamang.' },
        warn: 'Nagmamadali laban sa agos.',
        tip: 'Huwag isipin ang "kung ano ang gusto kong mangyari" ngayon — tumuon sa isang "kung ano ang maaari kong gawin ngayon."'
      }
    },
    {
      id: 11, name: 'Katarungan', en: 'Justice', elem: 'Hangin', astro: 'Libra', glyph: '♎',
      up: {
        kw: ['Pagkamakatarungan', 'Pananagutan', 'Balanse', 'Desisyon'],
        sym: 'Ang diyosa ng Katarungan ay may hawak na espada sa isang kamay at kaliskis sa kabilang kamay. Siya ay humahatol sa katotohanan at katwiran, hindi sa emosyon. Ang tema ay ang balanse ng kung ano ang ibinigay at natanggap.',
        now: 'Maghusga ng patas. Gawing malinaw ang mga pangako at kontrata; pahalagahan ang katuwiran kaysa pakinabang.',
        t: { all: 'Isang araw kung kailan ang mga bagay ay nahuhulog sa lugar sa pamamagitan ng pagsunod sa katwiran. Palaging kumpirmahin muna ang mga dokumento at kontrata.', love: 'Isang araw kung kailan mahalaga ang balanse ng pagbibigay at pagtanggap. Tumingin sa likod kung ito ay isang panig.', money: 'Perpekto para sa pagbabalanse ng mga libro. Ayusin ang mga resibo o plano ng mga pagbabayad.', work: 'Ang pagsusuri ay isinasagawa nang patas. Ipakita nang maayos ang iyong mga resulta.', people: 'Ang isang neutral na paninindigan ay bumubuo ng tiwala. Huwag pumanig at manatiling patas.' },
        warn: 'Huwag maging masyadong mahigpit — tandaan na mayroon silang sariling mga kalagayan.',
        tip: 'Ibalik ang isang kabaitang natanggap mo sa nakaraan ngayon.'
      },
      rev: {
        kw: ['Hindi patas', 'may kinikilingan', 'Malabo', 'Paglipat ng sisi'],
        sym: 'Ang baligtad na Hustisya. Ang tip sa kaliskis — bias ang iyong pananaw, o umiiwas ka sa isang desisyon. Isang pahiwatig upang bumalik sa mga katotohanan.',
        now: 'Nagiging maluwag ka ba sa iyong sarili? Tumayo sa kanilang mga posisyon at makikita mo kung ano ang hindi mo magagawa noon.',
        t: { all: 'Huwag magpasya sa emosyon — i-verify muna ang mga katotohanan.', love: 'Suriin kung ito ay isang panig na pagpapalagay o isang hindi patas na relasyon.', money: 'Suriin muli ang kontrata at mga tuntunin sa pagbabayad. Malabo na mga pangakong magbunga ng gulo.', work: 'Kapag hindi nasisiyahan sa isang pagsusuri, magtipon ng ebidensya at sabihin ito nang mahinahon.', people: 'Huwag sumali sa paboritismo o tsismis. Manatiling patas.' },
        warn: 'Tumatakbo mula sa responsibilidad, o itulak ito sa iba.',
        tip: 'Tapat aminin ang isang bagay na mali mo ngayon. Nagbabago lang yan ng ihip ng hangin.'
      }
    },
    {
      id: 12, name: 'Ang Hanged Man', en: 'The Hanged Man', elem: 'Tubig', astro: 'Neptune', glyph: '⧗',
      up: {
        kw: ['Baguhin ang pananaw', 'Teka', 'Sakripisyo', 'Kamalayan'],
        sym: 'Isang lalaki ang nakabitin na nakatalikod pero kalmado ang mukha. Ang pagbaligtad sa nakikitang mundo ay nagpapakita ng isa pang katotohanan. Ang paghihintay ay isa ring mabuting aksyon.',
        now: 'Huwag kumilos ngayon — baguhin ang iyong pananaw. Makalipas ang pasensya, isang bagong view ang naghihintay.',
        t: { all: 'Subukan ang kabaligtaran ng karaniwan mong ginagawa at makakahanap ka ng hindi inaasahang bagay.', love: 'Ang pag-iisip sa kanilang panig ay nagpapakita kung bakit patuloy ninyong nami-miss ang isa\'t isa. Huwag magmadali - maghintay.', money: 'Isang oras upang magtiis kaysa mamuhunan. Ang hindi paggastos at panonood ay isa ring matalinong pagpili.', work: 'Kapag natigil, baligtarin ang iyong pag-iisip. Ang pahinga ay isang mahalagang diskarte din.', people: 'Isipin kung ano ang kanilang nararamdaman. Ang mga pahiwatig ay namamalagi sa magkakaibang opinyon.' },
        warn: 'Siguraduhin na ang pasensya ay hindi mauuwi sa simpleng pagpapaliban.',
        tip: 'Sa iyong pag-uwi ngayon, kumuha ng bahagyang naiibang ruta.'
      },
      rev: {
        kw: ['Nakatayo pa rin', 'Nasayang na sakripisyo', 'Kalakip', 'kawalan ng pasensya'],
        sym: 'Ang baligtad na Hanged Man. Ang paghihintay ay nawalan ng kahulugan at tanging pagkainip at pakiramdam ng pagsasakripisyo ang natitira. Isang pahiwatig na ang pagpapaalam ay nagbibigay-daan sa iyong kumilos muli.',
        now: 'Nagpapatuloy ka ba sa pasensya na walang kapalit? Bitawan ang isang pag-aayos at magbubukas ang kalsada.',
        t: { all: 'Imbes na magpumiglas sa iisang lugar, masuwerte ang paglayo saglit.', love: 'Suriin kung hinihintay mo lang silang magbago, tinitiis mo lang ang iyong sarili.', money: 'Huwag mag-aksaya ng pera para mabawi ang iyong tiniis. Manatiling kalmado.', work: 'Kung ang iyong mga kamay ay tumigil, baguhin ang pagkakasunud-sunod o paraan ng iyong trabaho.', people: 'Ang pagiging maalalahanin sa lahat ay nakakapagod. Subukan mong sabihin ang tunay mong nararamdaman.' },
        warn: 'Walang ganting pasensya, at gumagawa ng mga dahilan para hindi gumalaw.',
        tip: 'Magpasya ng isang bagay na dapat bitawan ngayon, at hayaan ito.'
      }
    },
    {
      id: 13, name: 'Kamatayan', en: 'Death', elem: 'Tubig', astro: 'Scorpio', glyph: '♏',
      up: {
        kw: ['Pagtatapos', 'Muling pagsilang', 'Pagbabago', 'Pagsara'],
        sym: 'Ang kamatayan sa itim na baluti ay sumakay. Mukhang nakakatakot, ngunit ito ang taglamig na nagtatapos sa luma at nagbibigay-daan sa bagong buhay na umusbong. Ang pagtatapos ay tanda ng isang simula.',
        now: 'Tapusin ang dapat tapusin. Pagkatapos bitawan, magsisimula ang isang bagong panahon.',
        t: { all: 'Isang magandang araw para sa mga pagsasara. Ang pag-declutter, pag-unsubscribe, pag-reset ng mga gawi ay nagpapasaya sa iyong kapalaran.', love: 'Isang oras upang pagalingin ang sakit ng mga lumang relasyon. Ang pagpapakawala sa mga nagtatagal na damdamin ay nagbibigay ng puwang para sa mga bagong ugnayan.', money: 'Isang magandang panahon para kanselahin ang mga hindi kinakailangang nakapirming gastos o mga kontrata na ipinagpatuloy mo.', work: 'Oras na para iwan ang dating daan at lumipat sa bago.', people: 'Hayaan ang kumukupas na mga ugnayan sa kanilang natural na kurso. Ang mga relasyon na kailangan mo ngayon ay mananatili.' },
        warn: 'Ang takot sa pagbabago at pagpigil ay humahantong sa pagwawalang-kilos.',
        tip: 'Pumili ng isang bagay na hindi mo ginagamit o hindi mo pa nasusunod, at itapon o kanselahin ito ngayon.'
      },
      rev: {
        kw: ['Paglaban sa pagbabago', 'Nagtatagal attachment', 'Pagwawalang-kilos', 'Bisperas ng bagong simula'],
        sym: 'Ang baligtad na Kamatayan. Kapag oras na para magbago, kumakapit ka pa rin. Kung mas lumalaban ka, mas lalo itong nahihirapan. Simulan ang pagbabago, kahit sa maliit na paraan.',
        now: 'Hindi mo pa rin ba kayang bitawan ang "natapos na"? Kumuha ng isang hakbang pasulong.',
        t: { all: 'Ang pananatili sa mga lumang paraan ay tumatagal ng mahabang daan. Subukan ang mga bagong opsyon.', love: 'Kinaladkad mo ba ang anino ng nakaraang pag-ibig? Igalang ang nararamdaman mo ngayon.', money: 'Isang oras para suriin ang paggastos na hindi mo gustong baguhin. Magsimula sa isang maliit na pagbabago.', work: 'Ang pagsisikap na pigilan ang pagbabago ay nakakapagod. Subukan muna ang isang bagong paraan.', people: 'Pinipilit mo ba ang sarili mo dahil ayaw mong magbago ang relasyon?' },
        warn: 'Paglaban sa pagbabago at attachment sa nakaraan.',
        tip: 'Ihinto ang pagbabalik-tanaw sa mga lumang larawan o mensahe sa isang beses ngayon at tumuon sa kung sino ka ngayon.'
      }
    },
    {
      id: 14, name: 'Pagtitimpi', en: 'Temperance', elem: 'Sunog', astro: 'Sagittarius', glyph: '♐',
      up: {
        kw: ['Harmony', 'pagiging simple', 'Pagpapagaling', 'Balanse'],
        sym: 'Isang anghel ang nagbuhos ng tubig sa pagitan ng dalawang tasa. Mula sa isang tasa hanggang sa isa pa, dahan-dahan at walang tigil. Ito ay nagpapahayag ng himala ng paghahalo sa sukat hanggang sa maging makinis ang kabuuan.',
        now: 'Huwag lumabis — layunin para sa pagmo-moderate. Binabalanse ang parehong isip at katawan.',
        t: { all: 'Isang araw upang gumugol ng kalmado at mapayapa. Ang pagtangkilik sa magagandang bagay ay unti-unting nagdaragdag ng kaligayahan.', love: 'Isang araw kung kailan lumalago ang banayad na pag-ibig. Ang pagsasaayos sa bilis ng bawat isa ay gumagawa ng isang komportableng distansya.', money: 'Ang balanse ng kita at paggasta ay mapalad. Hindi lang nag-iipon — mag-invest din sa sarili mo sa katamtaman.', work: 'Ang pagkuha ng papel ng tagapamagitan ay naglalabas ng iyong kapangyarihan. Pagsamahin nang mabuti ang ilang mga opinyon.', people: 'Ang papel ng pag-uugnay sa mga tao ay kumikinang. Isang taos pusong salita.' },
        warn: 'Huwag pilitin ang iyong sarili na tumugma nang labis — pahalagahan din ang iyong sariling bilis.',
        tip: 'Dahan-dahang humigop ng mainit na inumin ngayon at ayusin ang iyong paghinga.'
      },
      rev: {
        kw: ['may kinikilingan', 'kawalan ng pasensya', 'Sobra', 'Wala sa balanse'],
        sym: 'Ang baligtad na Temperance. Gumagapang ang bias at nawalan ng balanse ang isip at katawan. Isang pahiwatig upang bumalik sa katamtamang lugar.',
        now: 'Masyadong maraming trabaho, sobrang laro, sobrang pag-aalala... anumang bagay na hindi balanse? Ibalik mo.',
        t: { all: 'Isang araw kung saan ang mga emosyon ay umuusad nang husto. Ayusin ang iyong hininga bago magsalita.', love: 'Ang iyong pakiramdam ba ay masyadong mainit o masyadong malamig? Maging ang iyong sarili sa iyong tunay na laki.', money: 'Isang panahon kung kailan ka nahilig sa paggastos o pag-iipon. Magtakda ng badyet at hatiin ito.', work: 'Ang labis na pagtatrabaho ay may posibilidad na magtambak ng pagkapagod. Magpahinga ng kusa.', people: 'Pagod ka na ba sa sobrang pakikibagay sa iba? Mahalaga rin ang iyong sariling damdamin.' },
        warn: 'Imbalance at labis.',
        tip: 'Gupitin ang isang "sobrang ginagawa" ngayon at magpahinga nang mas maaga.'
      }
    },
    {
      id: 15, name: 'Ang Diyablo', en: 'The Devil', elem: 'Lupa', astro: 'Capricorn', glyph: '♑',
      up: {
        kw: ['Kalakip', 'Tukso', 'Pagkaalipin', 'Karunungan'],
        sym: 'Dalawang pigura na maluwag na nakakadena sa Diyablo. Maluwag daw ang mga kadena — itinali ng sarili nilang mga kamay para hindi makalabas. Ang tema ay pagpuna sa pagnanais at pagtitiwala, at pag-aaral na gamitin ang mga ito nang maayos.',
        now: 'Oras para mapansin kung ano ang gusto mong bitawan ngunit hindi mo magawa, at ang attachment na gusto mong bitawan. Kahit na, palagi kang libre.',
        t: { all: 'Isang araw na madali kang sumuko sa tukso o pagpapaasa. Manood ng alak, matatamis, at masyadong maraming oras sa telepono.', love: 'Lumalabas ang malakas na attachment o possessiveness. Huwag malito ang pag-ibig sa kontrol.', money: 'Mag-ingat sa impulse buys, paghiram, at mga alok na parang pagsusugal.', work: 'Ang tuwid na daan sa madaling daan o mga shortcut. Mag-ingat sa pakikitungo sa mga boss at kliyente.', people: 'Huwag masyadong umasa, huwag silang masyadong umasa. Panatilihin ang isang malusog na distansya.' },
        warn: 'Ang pag-iikot sa paligid ng pagnanais at pagkawala ng iyong tunay na sarili.',
        tip: 'Isulat ang isang "gustong huminto ngunit hindi maaari" ngayon, at maghanda ng isang nakakatuwang bagay na palitan ito.'
      },
      rev: {
        kw: ['Palayain', '', 'Paggising', 'Pagpapaalam'],
        sym: 'Ang baligtad na Diyablo. Isang pagkakataong makawala sa mga tanikala at maging malaya sa pagkabit at pag-asa. Ang hindi mo kayang bitawan sa loob ng mahabang panahon ay mailalabas na rin sa wakas.',
        now: 'Isang oras upang malaya mula sa kung ano ang nakagapos sa iyo. Ikaw ay mas malaya kaysa sa iyong iniisip.',
        t: { all: 'Isang araw para pakawalan ang attachment at gumaan ang pakiramdam. Maaari kang humakbang patungo sa isang bagong sarili.', love: 'Ang paglaya mula sa mabigat na attachment, ang relasyon ay nagiging malusog. Posible rin ang mga bagong koneksyon.', money: 'Isang magandang pagkakataon upang mabawasan ang maaksayang paggastos at umaasa sa pamimili. Nagiging masaya ang pag-iipon.', work: 'Ang paglaban sa kung ano ang masama sa iyo ay kumukupas at maaari mong harapin ito nang positibo.', people: 'Malaya sa mga gusot, maaari kang pumili lamang ng mga komportableng relasyon.' },
        warn: 'Sa sandali ng pagpapalaya, manatiling bantayan at protektahan ang iyong sarili.',
        tip: 'Ilagay sa mga salita ang isang bagay na sa tingin mo ay handa mong bitawan, at sabihin sa isang tao ngayon.'
      }
    },
    {
      id: 16, name: 'Ang Tore', en: 'The Tower', elem: 'Sunog', astro: 'Mars', glyph: '⚡',
      up: {
        kw: ['I-collapse', 'Biglang pagbabago', 'Paggising', 'Muling pagsilang'],
        sym: 'Isang tore na tinamaan ng kidlat, lumilipad ang korona nito. Ang biglaang pagbagsak ay nakakatakot, ngunit ito rin ay isang pangyayari na sumisira sa hindi matatag na mga bahagi ng pundasyon at nag-iiwan sa kung ano ang totoo.',
        now: 'Ang isang hindi inaasahang kaganapan ay maaaring masira ang iyong mga plano. Ang gumuho ay hindi matatag sa simula. Ito ay isang pagkakataon upang muling itayo.',
        t: { all: 'Isang araw na madaling mangyari ang mga hindi inaasahang bagay. Huwag mag-panic — suriin muna ang mga katotohanan at manatiling kalmado.', love: 'Ang mga nakatagong damdamin o problema ay maaaring lumabas. Buuin muli ang relasyon sa pamamagitan ng diyalogo.', money: 'May posibilidad na dumarating ang mga biglaang gastos o pagsusuri. Suriin ang iyong mga paghahanda.', work: 'Isang panahon kung kailan ang mga pagbabago ng kurso o problema ay madaling mangyari. Ang mahinahong tugon ay lumilikha ng tiwala.', people: 'Panahon kung kailan lumalabas ang hindi pagkakaunawaan. Ang pakikipag-usap ng tapat ay nagpapalalim sa ugnayan.' },
        warn: 'Huwag mag-panic, at huwag magpasya sa mga bagay sa isang lumilipas na emosyon.',
        tip: 'I-back up ang mahahalagang dokumento at data ngayon.'
      },
      rev: {
        kw: ['Iniwasan', 'Paghahanda', 'Isang maliit na pagbagsak', 'Balik-aral'],
        sym: 'Ang reverse Tower. Iniiwasan ang pagbagsak, o isang maliit na pag-iling. Bitawan mo ang lumang bagay na kinapitan mo at maiwasan mo ang malaking pinsala.',
        now: 'Bago ang isang malaking pagbagsak, ayusin ang mga bagay nang paunti-unti. Ang pagsusuri ngayon ay ginagawang mas madali sa ibang pagkakataon.',
        t: { all: 'Huwag palampasin ang maliliit na discomforts; masuwerte ang pag-arte ng maaga.', love: 'Ayusin ang maliliit na luha sa relasyon nang maaga. Maglaan ng oras para makipag-usap.', money: 'Repasuhin nang maaga ang anumang gastos o kontrata na sa tingin ay mapanganib.', work: 'Kumonsulta at mag-ulat nang maaga, bago lumaki ang mga problema.', people: 'Ang maagang pag-alis ng maliliit na hindi pagkakaunawaan ay nagdudulot ng kapayapaan ng isip.' },
        warn: 'Tinatanggal ang pagsusuri.',
        tip: 'I-clear ang isang bagay na nasa isip mo nang maaga ngayon.'
      }
    },
    {
      id: 17, name: 'Ang Bituin', en: 'The Star', elem: 'Hangin', astro: 'Aquarius', glyph: '✦',
      up: {
        kw: ['pag-asa', 'Pagpapagaling', 'Inspirasyon', 'pagnanasa'],
        sym: 'Sa ilalim ng isang malaking bituin na nagniningning sa kalangitan sa gabi, isang hubad na babae ang nagbuhos ng tubig sa lupa. Nagpapahayag ito ng tahimik na pag-asa at paggaling pagkatapos ng bagyo. Ang iyong hiling ay umabot na sa kalawakan.',
        now: 'Patuloy na umaasa. Pagkatapos ng bagyo ay laging maaliwalas ang langit. Nagsimula nang gumalaw ang iyong mga pangarap at hiling.',
        t: { all: 'Isang araw kung kailan makikita ang maliwanag na mga palatandaan. Isulat ang iyong mga pangarap at layunin sa papel.', love: 'Isang tanda ng papalapit sa iyong perpektong pag-ibig. Buksan at ipakita sa kanila ang iyong tunay na sarili.', money: 'Panahon kung saan ang mga hiling ay madaling matupad. Magplano nang may positibong puso.', work: 'Isang araw na madaling bumaba ang inspirasyon. Itala ang mga flash ng insight.', people: 'Ang iyong kabaitan ay nagpapagaling sa mga tao. Ang iyong likas na alindog ay kumikinang.' },
        warn: 'Hindi nasisiyahan sa pagnanais lamang — kumilos nang hakbang-hakbang.',
        tip: 'Tumingin sa kalangitan sa gabi o magpatugtog ng paboritong kanta ngayon at sabihin nang malakas ang isang hiling.'
      },
      rev: {
        kw: ['Pagkadismaya', 'Pagsuko', 'Pagkabalisa', 'Binabawi ang pag-asa'],
        sym: 'Ang baligtad na Bituin. Ang liwanag ng pag-asa ay maulap at malapit ka nang sumuko sa isang pangarap. Ngunit ang bituin ay hindi lumabas. Alalahanin muli ang iyong hiling.',
        now: 'Iniisip mo ba na "imposible pa rin"? Magsindi muli ng maliit na lampara ng pag-asa.',
        t: { all: 'Madali ang mga pagkabalisa tungkol sa hinaharap. Ang pagsusulat ng iyong nararamdaman ay nagpapagaan.', love: 'Isang oras kung saan ang agwat sa pagitan ng ideal at katotohanan ay bumabagabag sa iyo. Tingnan ang kanilang magagandang puntos.', money: 'Ang mga alalahanin tungkol sa hinaharap na pera ay madaling lumitaw. Unahin ang iyong kasalukuyang sitwasyon sa mga numero.', work: 'Kapag mababa ang motibasyon, magtakda ng isang maliit na layunin at tikman ang pakiramdam ng pagkamit nito.', people: 'Ang sobrang pag-asa ay nagpapalaki ng pagkabigo. Tanggapin ang mga bagay kung ano sila.' },
        warn: 'Nawawalan ng pag-asa at sinisisi ang sarili.',
        tip: 'Tandaan ang isang bagay na gusto mo, o isang lugar na gusto mo, at sabihin sa isang tao ang tungkol dito ngayon.'
      }
    },
    {
      id: 18, name: 'Buwan', en: 'The Moon', elem: 'Tubig', astro: 'Pisces', glyph: '☾',
      up: {
        kw: ['Pagkabalisa', 'Ilusyon', 'Walang malay', 'Intuwisyon'],
        sym: 'Isang kalsada kung saan umuungol ang dalawang aso sa ilalim ng liwanag ng buwan. Isang gabi kung saan ang mga bagay na hindi nakikita ay nag-aalinlangan at madaling lumitaw ang pagkabalisa o ilusyon. Ngunit ang liwanag ng buwan ay nag-iilaw sa iyong subconscious.',
        now: 'Isang oras kung saan ang hindi nakikitang pagkabalisa ay yumanig sa iyo. Ihiwalay ang imahinasyon sa realidad at manalig sa mga salita ng isang taong pinagkakatiwalaan mo.',
        t: { all: 'Isang araw kung saan ang hindi malinaw na impormasyon at tsismis ay madaling naliligaw sa iyo. Panoorin ang mga pagpapalagay at suriin ang mga katotohanan.', love: 'Ang isang oras na hindi mo nakikita ang kanilang mga damdamin ay nababalisa ka. Huwag magtapos sa pamamagitan ng paghula — suriin nang direkta.', money: 'Mag-ingat sa mga nakatagong gastos at malilim na alok ng pera. Maging maingat.', work: 'Panahon kung kailan nagkakagulo ang impormasyon. Huwag laktawan ang mga kumpirmasyon; panatilihing nakasulat ang mahahalagang bagay.', people: 'Kahit na pakiramdam mo ang layo, maaaring hindi ito totoo. Magtanong ng malinaw.' },
        warn: 'Huwag lamunin ng pagkabalisa, at huwag gumawa ng malalaking desisyon sa gabi.',
        tip: 'Bago matulog ngayong gabi, tandaan ang tatlong magagandang bagay mula ngayon, pagkatapos ay matulog.'
      },
      rev: {
        kw: ['Mapapawi ang hamog', 'Katotohanan', 'Palayain', 'kapayapaan ng isip'],
        sym: 'Ang baligtad na Buwan. Ang ulap ng pagkabalisa ay lumilinaw at ang katotohanan ay makikita. Kung ano ang niligaw mo ay nagiging malinaw, at ang iyong puso ay tumahimik.',
        now: 'Isang panahon kung saan ang madilim ay nagiging malinaw. ayos lang ngayon.',
        t: { all: 'Isang araw kung kailan lumilinaw ang mga hindi malinaw na bagay. Sumulong nang may kumpiyansa.', love: 'Ang isang hindi malinaw na relasyon ay maaaring maging malinaw. Ang pagsasalita ng tapat ay humahantong sa isang nakatitiyak na direksyon.', money: 'Ang buong larawan ng hindi kilalang mga gastos o kontrata ay makikita. Isang magandang oras para mag-ayos.', work: 'Ang sagot sa iyong pinag-alinlangan ay lilitaw at pumanig sa iyo. Magtiwala ka.', people: 'Isang palatandaan na malinaw ang hindi pagkakaunawaan at mas lumalapit ang mga puso. Ibahagi ang iyong matapat na nararamdaman.' },
        warn: 'Huwag hayaang laktawan ka ng pagpapahinga ang mga kumpirmasyon.',
        tip: 'Tandaan ang isang "Nag-aalala ako ngunit ayos lang" ngayon at magbabad sa ginhawa.'
      }
    },
    {
      id: 19, name: 'Ang Araw', en: 'The Sun', elem: 'Sunog', astro: 'Ang Araw', glyph: '☀',
      up: {
        kw: ['Tagumpay', 'Joy', 'Kasiglahan', 'Katotohanan'],
        sym: 'Sa ilalim ng isang mahusay na araw, ang isang bata ay nakasakay sa isang puting kabayo sa tuwa. Naliwanagan ang lahat — isang card na puno ng nagniningning na kagalakan at sigla.',
        now: 'Ang isang maliwanag, positibong puso ay tinatawag na suwerte. Maging kumpiyansa at hayaan ang iyong sariling shine glow.',
        t: { all: 'Ang pinakamahusay na tailwind. Palipasin ang araw nang masaya at hindi inaasahang darating ang suwerte.', love: 'Isang araw na biniyayaan ng isang masayang petsa o isang bagong pagtatagpo. Ang isang maliwanag na ngiti ay nagdodoble sa iyong kagandahan.', money: 'Malamang na masaya ang balita sa pera — kita o regalo.', work: 'Isang araw kung kailan kinikilala ang iyong pagsisikap at maipakita mo ang iyong mga resulta nang may pagmamalaki.', people: 'Ang iyong liwanag ay nagbibigay liwanag sa mga nasa paligid mo. Isang araw kung kailan nagtitipon ang kasikatan.' },
        warn: 'Huwag madala at kalimutang pansinin ang mga tao sa paligid mo.',
        tip: 'Magbabad sa ilang sikat ng araw o maglakad sa labas ngayon upang makapag-recharge.'
      },
      rev: {
        kw: ['maulap', 'Pagtanggi sa sarili', 'Pagkapagod', 'Binabawi ang saya'],
        sym: 'Ang baligtad na Araw. Tinatakpan ng mga ulap ang iyong ningning paminsan-minsan. Ngunit talagang naroon pa rin ang araw. Isang pahiwatig upang mabawi ang iyong ningning.',
        now: 'Iniisip mo ba ang "isang katulad ko"? Alalahanin muli ang liwanag sa loob mo.',
        t: { all: 'Isang panahon kung kailan mahina ang motibasyon at lumulubog ang mood. Huwag pilitin - magsimula sa kung ano ang gusto mo.', love: 'Isang panahon na hindi ka makapaniwala sa iyong alindog. Ang iyong sariling bilis ay maayos.', money: 'Walang limitasyon ang mga optimistikong pananaw. Suriin nang maayos ang mga numero.', work: 'Kahit na ang pagkilala o papuri ay hindi kasing dami ng inaasahan, huwag magmadali. Lumalago ang iyong kakayahan.', people: 'Huwag masyadong mag-alala tungkol sa mga mata ng iba; pumili ng isang lugar kung saan maaari kang maging iyong sarili.' },
        warn: 'Ni ang labis na kumpiyansa o ang kabaligtaran na pagtanggi sa sarili. Maghanap ng balanse.',
        tip: 'Tumingala sa langit o magsuot ng isang bagay na maliwanag ngayon upang iangat ang iyong kalooban.'
      }
    },
    {
      id: 20, name: 'Paghuhukom', en: 'Judgement', elem: 'Sunog', astro: 'Pluto', glyph: '⚜',
      up: {
        kw: ['Paggising', 'Muling pagsilang', 'Lutasin', 'Ang tawag'],
        sym: 'Bumangon ang mga tao na sumasagot sa trumpeta ng anghel. Ang nakaraang karanasan ay isinama sa kahulugan, at gumising ka sa isang bagong misyon. Isang magandang turning point sa iyong buhay.',
        now: 'Balikan ang nakaraan at kumuha ng mga aral dito. Isang pagkakataon na magising sa iyong misyon at kung ano ang tunay mong gustong gawin.',
        t: { all: 'Isang magandang araw para sa isang mahalagang desisyon. Ayusin ang nakaraan at gumawa ng bagong hakbang.', love: 'Isang oras upang tingnan muli ang relasyon. Gamitin ang nakaraang karanasan tungo sa isang mas magandang bono.', money: 'Isang magandang panahon para magsimula ng bagong paraan ng pamamahala ng pera ng sambahayan, pag-aaral mula sa mga nakaraang pagkakamali.', work: 'Isang oras ng pagbabago. Isang pagkakataon na kumuha ng bagong misyon o tungkulin.', people: 'Maaaring muling kumonekta ang mga nakaraang relasyon. Ang pag-abot sa isang matandang kaibigan ay nagdudulot ng magagandang resulta.' },
        warn: 'Huwag kang makulong sa nakaraan — tumingin sa unahan.',
        tip: 'Ilagay sa mga salita ang isang bagay na gusto mong baguhin sa iyong buhay ngayon.'
      },
      rev: {
        kw: ['Pagpuna sa sarili', 'Pagpapaliban', 'Kumakapit sa nakaraan', 'Naghahanda upang subukang muli'],
        sym: 'Ang baligtad na Paghuhukom. Masyado mong sinisisi ang iyong sarili, o hindi mo kayang bitawan ang mga nakaraang kabiguan. Oras na upang ihinto ang paghusga sa kung ano ang tapos na at patawarin ang iyong sarili.',
        now: 'Magmadali sa pagpuna sa sarili. Tapos na ang nakaraan. Maaari kang magsimulang muli ngayon.',
        t: { all: 'Isang panahon kung saan sumagi sa iyong isipan ang mga nakaraang pagsisisi. Ilagay ang iyong pansin sa kung ano ang maaari mong gawin ngayon.', love: 'Kinaladkad mo ba ang isang lumang pag-ibig o breakup? Mag-iwan ng puwang para sa isang bagong pagtatagpo.', money: 'Upang maiwasang maulit ang mga nakaraang pagkakamali, gamitin ang mga aralin at manatiling kalmado.', work: 'Huwag sumuko sa pagsasabing "huli na ang lahat" — magsimula sa kung ano ang maaari mong gawin.', people: 'Iwanan ang dating sama ng loob at ang relasyon ay magsisimulang gumalaw.' },
        warn: 'Masyadong sinisisi ang sarili, at kumapit sa nakaraan.',
        tip: 'Upang patawarin ang iyong sarili, sabihin nang malakas ngayon: "Noon, iyon lang ang magagawa ko."'
      }
    },
    {
      id: 21, name: 'Ang Mundo', en: 'The World', elem: 'Lupa', astro: 'Saturn', glyph: '♁',
      up: {
        kw: ['Pagkumpleto', 'Achievement', 'Pagsasama', 'Kalayaan'],
        sym: 'Sumasayaw ang isang pigura sa loob ng isang korona ng laurel. Ang lahat ng mga elemento ay pinagsama sa isa at isang mahusay na cycle ay nakumpleto. Isang card kung saan nagbubunga ang iyong pagsisikap at lumalawak ang iyong mundo.',
        now: 'Isang panahon kung kailan matatapos ang mahabang trabaho. Nang may kumpiyansa, magpatuloy sa susunod na yugto.',
        t: { all: 'Isang araw kung kailan kumpleto at madaling magtagumpay ang mga bagay. Ang layunin ng isang mahalagang proyekto ay makikita.', love: 'Isang panahon na ang relasyon ay lumalalim at umuusad sa susunod na yugto. Isang magandang araw para sa isang malaking hakbang — isang panukala, sabay na lumipat.', money: 'Ang isang gantimpala para sa pag-abot sa isang layunin ay maaaring dumating. Ang pamumuhunan sa paglalakbay o pag-aaral ay mapalad din.', work: 'Isang araw kung kailan ang isang piraso ng trabaho ay nahuhubog at nagsasara ng isang kabanata. Isipin ang susunod na hakbang.', people: 'Makakakilala ka ng mga taong may malawak na pananaw, at lumalawak ang iyong mundo.' },
        warn: 'Huwag tumigil sa pag-aaral dahil sa kasiyahan sa pagkumpleto.',
        tip: 'Balikan ang iyong mga nagawa at bigyan ang iyong sarili ng gantimpala ngayon.'
      },
      rev: {
        kw: ['Hindi natapos', 'Pagwawalang-kilos', 'Palawakin ang iyong pananaw', 'Isang push pa'],
        sym: 'Ang baligtad na Mundo. Halos kumpleto, ngunit isang hakbang na lamang. Palawakin ang iyong view at baguhin ang iyong anggulo, at lalabas ang daan patungo sa pagkumpleto.',
        now: 'Ang layunin ay nasa paningin. Huwag magmadali — tapusin nang mabuti ang natitirang bahagi.',
        t: { all: 'Malapit na ang pagkumpleto ngunit ang pagtatapos ay nagiging palpak. Gawin nang maayos ang huling pagsusuri.', love: 'Isang panahon kung saan nagkakaroon ng mga near-miss sa relasyon. Tingnan mo sila nang may malawak na puso.', money: 'Panatilihing katamtaman ang malalaking gastos. Suriin ang plano.', work: 'Suriing mabuti na ang pagsasara ng trabaho ay walang mga puwang.', people: 'Ang pagpapalawak ng iyong pananaw ay ginagawang mas mahusay ka sa pagpili at pagpapanatili ng mga tao.' },
        warn: 'Kainipan at palpak na pagtatapos.',
        tip: 'Tapusin ang isang bagay na huminto "isang hakbang na maikli" ngayon.'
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
  function dirLabel(rev) { return rev ? 'Binaligtad' : 'Nakatayo'; }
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
    if (nums[1] - nums[0] === 1 && nums[2] - nums[1] === 1) out.push('Magkasunod na numero (' + nums.join(' · ') + ') — mabilis ang takbo ng kwento at malapit na ang konklusyon.');
    var parity = nums.map(function (n) { return n % 2; });
    if (parity[0] === parity[1] && parity[1] === parity[2]) out.push(parity[0] === 0 ? 'Lahat ng tatlo ay pantay - ang daloy ay patungo sa katatagan at kaayusan.' : 'Lahat ng tatlong kakaiba — ang enerhiya ng pagbabago at paggalaw ay malakas.');
    if (nums.indexOf(0) >= 0) out.push('Includes The Fool (0) — ang binhi ng isang bagong simula ay darating.');
    if (nums.indexOf(10) >= 0) out.push('May kasamang Wheel of Fortune (10) — isang agos ng pagliko ang nasa laro.');
    if (nums.indexOf(21) >= 0) out.push('Includes The World (21) — kasama nito ang pagkumpleto at katuparan ng isang cycle.');
    if (!out.length) out.push('Mga numero ' + nums.join(' · ') + ' — bawat may numerong card ay nagtataglay ng balanse nito sa sarili nitong lugar.');
    return out.join(' ');
  }

  function buildCombined(picks, topicId) {
    var c1 = picks[0], c2 = picks[1], c3 = picks[2];
    var s1 = side(c1), s2 = side(c2), s3 = side(c3);
    var tp = topicById(topicId);
    var revCount = (c1.rev ? 1 : 0) + (c2.rev ? 1 : 0) + (c3.rev ? 1 : 0);
    var upCount = 3 - revCount;
    var es = elementStats(picks);
    var flow = 'Ang daloy na nagsimula sa [' + c1.card.name + ' ' + dirLabel(c1.rev) + '] sa Nakaraan na posisyon, ngayon sa [' + c2.card.name + ' ' + dirLabel(c2.rev) + '] — ang pangunahing enerhiya ng "' + s2.kw[0] + '" — tumungo sa Hinaharap patungo sa [' + c3.card.name + ' ' + dirLabel(c3.rev) + '] — ang pangunahing enerhiya ng "' + s3.kw[0] + '] — ang salitang "' + s1.kw[0] + '" ay ang susi mula sa nakaraan; ang sentro ngayon ay "' + s2.kw[0] + '", at ang payo sa hinaharap ay "' + s3.kw[0] + '".';
    var dirTxt;
    if (revCount === 0) dirTxt = 'Lahat ng tatlong patayo - isang oras kung kailan ang enerhiya ay dumadaloy palabas nang maayos. Ang mga desisyon at aksyon ay sumusunod sa medyo maayos.';
    else if (revCount === 3) dirTxt = 'Lahat ng tatlo ay baligtad — isang oras kung kailan ang daloy ay lumiliko papasok. Dahan-dahan at ilagay ang iyong enerhiya sa pag-uuri at muling pagtatayo.';
    else if (revCount === 1) dirTxt = 'Nakatayo ' + upCount + ' · 1 baligtad — ang pangunahing daloy ay makinis. I-pause lang sandali para tingnan ang posisyon (o paksa) ng binaliktad na card.';
    else dirTxt = '1 patayo · 2 baligtad — ang daloy ay nagpepreno. Sa halip na magpatuloy, ilagay muna ang iyong direksyon at damdamin.';
    var elemTxt;
    if (es.allSame) elemTxt = 'Ang tatlo ay nagbabahagi ng ' + es.top + ' elemento (' + ELEM[es.top].txt + '). Isang puwersa na nakatutok sa isang direksyon - ' + es.top + 'Gumuhit sa mga lakas nito, at kung lumampas ito, dalhin ang iba pang mga elemento sa balanse.';
    else if (es.order.length === 2) elemTxt = es.top + ' elemento ay humahantong sa ' + es.cnt[es.top] + ' card, habang ' + es.second + ' nagdadagdag ng isang card sa balanse. ' + es.top + ' (' + ELEM[es.top].txt + ') ay ang sentral na daloy, at ' + es.second + ' (' + ELEM[es.second].txt + ') pinupunan ang kulang.';
    else elemTxt = 'Nagkalat ang tatlo ' + es.order.join(' · ') + ' elemento. Sa ilang mga elemento na gumagalaw nang sabay-sabay, mahalagang huwag maging sakim at magtakda ng isang priyoridad.';
    var numTxt = numberPattern(picks);
    var topicLines = picks.map(function (p, i) { return (i + 1) + 'card ·' + POS[i].short + ' — ' + side(p).t[tp.id]; });
    var must = '[' + c3.card.name + ' ' + dirLabel(c3.rev) + '] ' + s3.tip;
    var warnPick = c1.rev ? c1 : (c2.rev ? c2 : (c3.rev ? c3 : c2));
    var avoid = '[' + warnPick.card.name + ' ' + dirLabel(warnPick.rev) + '] ' + side(warnPick).warn;
    var luckElem = es.top;
    var luck = { color: ELEM[luckElem].color, time: ELEM[luckElem].time, elem: luckElem };
    var oneLine = '"' + s1.kw[0] + '" → "' + s2.kw[0] + '" → "' + s3.kw[0] + '"sa ayos na iyon. ' + tp.label + ' nakahilig ang tema ' + (revCount <= 1 ? 'isulong at anihin' : 'pagsusuri at pagbabalik-tanaw') + '.';
    return { topic: tp, flow: flow, dirTxt: dirTxt, elemTxt: elemTxt, numTxt: numTxt, topicLines: topicLines, must: must, avoid: avoid, luck: luck, oneLine: oneLine, revCount: revCount, elem: es.top };
  }

  var state = { topic: 'all', deck: [], picked: [], revealed: false };

  function topicChipsHTML() {
    return TOPICS.map(function (t) { return '<button type="button" data-tr-topic="' + t.id + '" aria-pressed="' + (state.topic === t.id ? 'true' : 'false') + '">' + esc(t.label) + '</button>'; }).join('');
  }
  function progressHTML() {
    var n = state.picked.length;
    if (n >= 3) return 'Pinili ang <b>3 / 3</b> — inilalantad ang mga card…';
    var q = topicById(state.topic).q;
    return 'Tanong: <b>' + esc(q) + '</b><br>Pinili <b>' + n + ' / 3</b> · ' + (n + 1) + ' posisyon ng card: <b>' + POS[n].name + '</b>';
  }
  function deckHTML() {
    var h = '';
    for (var i = 0; i < state.deck.length; i++) {
      var picked = state.picked.some(function (p) { return p.slot === i; });
      h += '<button type="button" class="tr-card-btn' + (picked ? ' picked' : '') + '" data-tr-slot="' + i + '" aria-label="' + (i + 1) + 'card"' + (picked || state.picked.length >= 3 ? 'disabled' : '') + '>☾</button>';
    }
    return h;
  }
  function flipCardHTML(pick, idx) {
    var c = pick.card, rev = pick.rev;
    return '<div class="tr-slot"><div class="tr-pos"><b>' + (idx + 1) + 'card ·' + POS[idx].short + '</b>' + POS[idx].hint + '</div>' +
      '<div class="tc-flip" data-tr-flip="' + idx + '"><div class="tc-inner"><div class="tc-face tc-back"><span class="moon">☾</span></div>' +
      '<div class="tc-face tc-front' + (rev ? ' rev' : '') + '"><div class="tc-art"><span class="tc-num">' + ROMAN[c.id] + '</span><span class="tc-glyph">' + c.glyph + '</span><span class="tc-cname">' + esc(c.name) + '</span></div></div></div></div>' +
      '<div class="tr-cardtitle">' + esc(c.name) + ' <span>' + dirLabel(rev) + ' · ' + esc(c.elem) + '</span></div>' +
      '<span class="tc-dir ' + (rev ? 'rev' : 'up') + '">' + (rev ? '↺ Binaligtad' : '↑ Nakatayo') + '</span></div>';
  }
  function depthHTML(pick, idx, topicId) {
    var c = pick.card, s = side(pick), rev = pick.rev, tp = topicById(topicId);
    var otherTopics = TOPICS.filter(function (t) { return t.id !== tp.id; });
    var h = '<div class="tr-depth">';
    h += '<div class="tr-depth-head"><span class="tr-idx">' + (idx + 1) + '</span><h3>' + esc(c.name) + ' <span class="tr-poslabel">' + dirLabel(rev) + '</span></h3></div>';
    h += '<p class="tr-meta">' + (idx + 1) + 'card ·' + POS[idx].name + ' · ' + ROMAN[c.id] + ' ' + esc(c.en) + ' · Elemento: ' + esc(c.elem) + ' · Naghaharing planeta: ' + esc(c.astro) + '</p>';
    h += '<div class="pr-chips">' + s.kw.map(function (k) { return '<span class="pr-chip on">' + esc(k) + '</span>'; }).join('') + '</div>';
    h += '<div class="tr-field"><span class="tr-fl">🔮 Malalim na pagbabasa ng simbolo</span><p>' + esc(s.sym) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧭 Inilapat sa iyong sitwasyon ngayon</span><p>' + esc(s.now) + '</p></div>';
    h += '<div class="tr-topic-main"><span class="tr-fl">🎯 ' + esc(tp.label) + ' pagbabasa</span><p>' + esc(s.t[tp.id]) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">⚠️ Mag-ingat sa</span><p>' + esc(s.warn) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">✅ Praktikal na payo</span><p>' + esc(s.tip) + '</p></div>';
    h += '<details class="tr-more"><summary>Tingnan din ang mga babasahin para sa iba pang mga tema (Kabuuan · Pag-ibig · Pera · Trabaho · Mga Relasyon)</summary><ul>' + otherTopics.map(function (t) { return '<li><b>' + esc(t.label) + '</b> — ' + esc(s.t[t.id]) + '</li>'; }).join('') + '</ul></details></div>';
    return h;
  }
  function summaryHTML(combined) {
    var h = '<div class="tr-summary">';
    h += '<span class="tr-kicker">3 PAGBASA NG CARD ·' + esc(combined.topic.label) + '</span>';
    h += '<h3>Pinagsamang pagbabasa ng tatlong card</h3>';
    h += '<p><b>' + esc(combined.oneLine) + '</b></p>';
    h += '<div class="tr-field"><span class="tr-fl">🌊 Ang daloy ng enerhiya sa tatlong card</span><p>' + esc(combined.flow) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🧩 Kombinasyon ng elemento</span><p>' + esc(combined.elemTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔢 Pattern ng numero</span><p>' + esc(combined.numTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">🔁 Balanse ng patayo at baligtad</span><p>' + esc(combined.dirTxt) + '</p></div>';
    h += '<div class="tr-field"><span class="tr-fl">📝 ' + esc(combined.topic.label) + ' hatol</span><ul class="tr-topiclines">' + combined.topicLines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-act"><b>✅ Ano ang dapat mong gawin ngayon</b><p>' + esc(combined.must) + '</p></div>';
    h += '<div class="tr-act"><b>⚠️ Ano ang dapat iwasan</b><p>' + esc(combined.avoid) + '</p></div>';
    h += '<div class="tr-act"><b>🍀 Ang masuwerteng kulay at oras ngayon</b><p>Maswerteng elemento <b>' + esc(combined.luck.elem) + '</b> — kulay <b>' + esc(combined.luck.color) + '</b> · oras <b>' + esc(combined.luck.time) + '</b></p></div>';
    h += '<p class="sub" style="margin-top:10px">Tarot na pagbabasa ay para sa libangan at sanggunian. Para sa malalaking desisyon, umasa sa mga eksperto o sa iyong sariling paghuhusga.</p>';
    h += '</div>';
    return h;
  }
  function adSlotHTML() {
    if (typeof G.DAYLUCK_AD_SLOT === 'function') { try { return G.DAYLUCK_AD_SLOT('tarot-result-banner', 'play'); } catch (e) { } }
    return '';
  }
  function resultHTML() {
    var picks = state.picked, combined = buildCombined(picks, state.topic);
    var h = '<div class="box"><h3>🔮 Iyong 3-Card Tarot Ikalat <span class="pr-tag gold">' + esc(combined.topic.label) + '</span></h3><p class="sub">Tanong: ' + esc(combined.topic.q) + '</p></div>';
    h += '<div class="tr-spread">' + picks.map(function (p, i) { return flipCardHTML(p, i); }).join('') + '</div>';
    h += adSlotHTML();
    h += summaryHTML(combined);
    h += '<h3 style="margin:18px 0 2px">Malalim na pagbabasa ng bawat card</h3>';
    h += picks.map(function (p, i) { return depthHTML(p, i, state.topic); }).join('');
    h += '<div class="tr-actions"><button type="button" class="primary" data-tr-action="again">🔄 Gumuhit muli</button><button type="button" data-tr-action="share">📋 Kopyahin at ibahagi ang resulta</button></div>';
    return h;
  }
  function resultText() {
    var picks = state.picked, combined = buildCombined(picks, state.topic), lines = [];
    lines.push('🔮 Hongwol Saju DayLuck · 3-Card Tarot Ikalat [' + combined.topic.label + ']');
    lines.push('Tanong: ' + combined.topic.q);
    picks.forEach(function (p, i) {
      var s = side(p);
      lines.push((i + 1) + 'card ·' + POS[i].name + ' — ' + p.card.name + ' (' + dirLabel(p.rev) + ') / ' + s.kw.join(', '));
      lines.push('   ' + s.t[combined.topic.id]);
    });
    lines.push('— Hatol: ' + combined.oneLine);
    lines.push('✅ Dapat gawin: ' + combined.must);
    lines.push('⚠️ Ano ang dapat iwasan: ' + combined.avoid);
    lines.push('🍀 Maswerteng kulay at oras: ' + combined.luck.color + ' / ' + combined.luck.time);
    lines.push('https://dayluck.net/tl/#tarot');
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
    if (typeof G.save === 'function') { try { G.save('Tarot · ' + topicById(state.topic).label, state.picked.map(function (p) { return p.card.name + (p.rev ? ' (Baliktad)' : ''); }).join(' → ') + ' · ' + side(state.picked[2]).kw[0]); } catch (e) { } }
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
    d.innerHTML = '<div class="dl-modal-card"><h4>' + esc(title) + '</h4><div class="dl-modal-body"><p>' + esc(text).replace(/\n/g, '<br>') + '</p></div><button type="button" class="dl-modal-close">Isara</button></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d || (ev.target.closest && ev.target.closest('.dl-modal-close'))) { if (d.parentNode) d.parentNode.removeChild(d); } });
    DOC.body.appendChild(d);
  }
  function shareResult() {
    var text = resultText(), title = 'Snow Red Moon DayLuck · 3 Card Tarot';
    if (G.navigator && typeof G.navigator.share === 'function') {
      G.navigator.share({ title: title, text: text }).catch(function () { });
    } else if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) {
      G.navigator.clipboard.writeText(text).then(function () { showModal('Kinopya', text); }, function () { showModal('Kopyahin ang resulta', text); });
    } else showModal('Kopyahin ang resulta', text);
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
