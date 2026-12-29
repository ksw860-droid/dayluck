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
    { id: 'husky', name: 'Siberian Husky', emoji: '🐕', c1: '#1c4466', c2: '#8fd3ff',
      tagline: 'Isang maaasahang kasamang nagtatago ng katapatan sa likod ng matatalas na mata',
      pros: ['Malalim na katapatan: kapag binuksan mo ang iyong puso, pinananatili mo sila sa iyong tabi hanggang sa huli', 'Mabilis na pagpapatawa at paghuhusga upang makahanap ng isang landas kahit sa yelo', 'Ang katapangan na ginagawang mas malinaw ang iyong mga mata sa mas mahirap na mga bagay'],
      twist: 'Ang kabaligtaran ng isang malamig na impresyon — isang syota na ang buntot ay hindi titigil sa paligid ng taong mahal nila', match: 'Golden Retriever', caution: 'Fennec Fox',
      v: [0.55, 0.22, 0.49, 0.12, 0.72, 0.52, 0.50, 0.42] },
    { id: 'wolf', name: 'Lobo', emoji: '🐺', c1: '#242a33', c2: '#9aa6b5',
      tagline: 'Isang tahimik, malakas na karisma. Tapat hanggang wakas sa sariling bayan',
      pros: ['Tahimik na pamumuno na nagbabasa ng direksyon bago gawin ng grupo', 'Kalmadong paghuhusga na nakikita ang daloy sa halip na nakatayo sa gitna', 'Kayamanan sa mahabang panahon ang mga relasyong binuo nang may pag-iingat'],
      twist: 'Gustung-gusto ang oras na nag-iisa, ngunit naghihintay para sa mga tinig ng mga kasama nang higit sa sinuman', match: 'Akita', caution: 'Pulang Fox',
      v: [0.30, 0.21, 0.50, 0.07, 0.76, 0.52, 0.50, 0.36] },
    { id: 'retriever', name: 'Golden Retriever', emoji: '🐕', c1: '#7a4a12', c2: '#ffd479',
      tagline: 'Isang anting-anting tulad ng araw na nagpapalambot sa hangin sa pamamagitan lamang ng pagiging naroroon',
      pros: ['Kainitan na nagpapa-relax kahit na ang mga estranghero ay natural', 'Pag-aalaga na hindi maaaring iwanan ang isang tao sa problema mag-isa', 'Isang tapat na puso na napapansin ang maliit na kaligayahan at ipinagdiriwang ito'],
      twist: 'Malumanay sa lahat, ngunit palihim ang pinaka-possessive sa lahat', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.64, 0.18, 0.54, 0.16, 0.45, 0.50, 0.50, 0.42] },
    { id: 'fennec', name: 'Fennec Fox', emoji: '🦊', c1: '#8a4b1a', c2: '#ffb86b',
      tagline: 'Isang maliit na strategist na ang malaking tainga ay hindi pinalampas ang isang pagkakataon',
      pros: ['Mahusay na pandinig na nakikinig nang mabuti at nananatiling isang hakbang sa unahan', 'Ang agwat sa pagitan ng maliit na katawan at matapang na mga desisyon', 'Isang inosenteng alindog at talino na nagpapagaan sa mga tao'],
      twist: 'Mukhang walang pakialam, ngunit talagang kinakalkula nang mabuti ang hinaharap', match: 'Pomeranian', caution: 'leon',
      v: [0.66, 0.18, 0.55, 0.17, 0.68, 0.50, 0.50, 0.40] },
    { id: 'shiba', name: 'Shiba Inu', emoji: '🐕', c1: '#8a3a12', c2: '#ffb26b',
      tagline: 'Isang mapagmataas na kasosyo na pinapanatili ang kanilang sariling bilis',
      pros: ['Ang lakas ng loob na pinahahalagahan ang personal na paniniwala kaysa sa pag-apruba ng iba', 'Isang katahimikan na alam ang kalinisan at katamtaman', 'Katapatan na hindi natitinag sa sandaling nagpasya'],
      twist: 'Cool sa labas, yet isang tsundere na kahit papaano ay napunta sa tabi ng gusto nila', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.58, 0.19, 0.53, 0.14, 0.54, 0.50, 0.50, 0.42] },
    { id: 'blackpanther', name: 'Black Panther', emoji: '🐆', c1: '#14141c', c2: '#55587a',
      tagline: 'Isang nag-iisang kagandahan na natutunaw sa dilim. Kapag nakapagdesisyon na, walang makakapigil sa kanila',
      pros: ['Pambihirang focus kapag naayos sa isang punto', 'Ang lakas ng loob na pumutol ng kalsada walang lumalakad mag-isa', 'Isang misteryosong alindog ang nadama sa pamamagitan ng presensya sa halip na mga salita'],
      twist: 'Mahirap lapitan, pero nakakagulat na clingy sa harap ng taong pinagkakatiwalaan nila', match: 'Puting Leon', caution: 'Shiba Inu',
      v: [0.20, 0.22, 0.48, 0.08, 0.80, 0.52, 0.50, 0.36] },
    { id: 'snowleopard', name: 'Snow Leopard', emoji: '🐆', c1: '#3d4b5c', c2: '#cfd8e3',
      tagline: 'Isang marangal na dilag na naninirahan sa maniyebe na mga bundok. Tahimik, ngunit tiyak, ay naglalayon',
      pros: ['Ang mata ng isang strategist na sinusuri ang sitwasyon mula sa mataas na lugar', 'Supple agility nakatago sa loob ng katahimikan', 'Kabaitan kaya mapagmahal na ito hangganan sa clumsy'],
      twist: 'Mukhang malamig, pero ang totoo ang pinaka malungkot sa lahat', match: 'Arctic Fox', caution: 'Black Panther',
      v: [0.62, 0.17, 0.47, 0.06, 0.62, 0.50, 0.50, 0.42] },
    { id: 'mainecoon', name: 'pusang Maine Coon', emoji: '🐈', c1: '#4a3a2a', c2: '#c9a678',
      tagline: 'Isang maaasahang presensya na may dakilang dignidad at malaking puso',
      pros: ['Kalmado sa presensya, at mapagbigay', 'Pag-aalaga at pagprotekta sa mahihina', 'Sapat na bukas ang pag-iisip upang hindi pawisan ang maliliit na bagay'],
      twist: 'Sa likod ng cool na mukha ng hari, sabik na naghihintay sa pag-uwi ng pamilya', match: 'Persian na pusa', caution: 'Cheetah',
      v: [0.34, 0.21, 0.49, 0.09, 0.70, 0.52, 0.50, 0.40] },
    { id: 'arcticfox', name: 'Arctic Fox', emoji: '🦊', c1: '#4a6b82', c2: '#e8f4ff',
      tagline: 'Isang napakahusay na naghahanap na lumilitaw mula sa puting snowfield',
      pros: ['Ang pinong sensibilidad at pagmamasid na nagniningning sa mga tahimik na lugar', 'Ang kuryusidad na maghukay ng isang bagay nang malalim', 'Isang malambot na espiritu na hindi magpapatalo sa lamig'],
      twist: 'Tila hindi maabot, ngunit nagmamadali nang may inosenteng kagalakan bago ang kanilang minamahal', match: 'Snow Leopard', caution: 'leon',
      v: [0.74, 0.13, 0.47, 0.05, 0.50, 0.50, 0.50, 0.42] },
    { id: 'otter', name: 'Beaver', emoji: '🦦', c1: '#4b3a2a', c2: '#b98a5e',
      tagline: 'Isang walang malasakit na manggagamot na umiikot sa tubig',
      pros: ['Natural na cuteness na nagpapagaan sa kwarto', 'Kooperasyon na kumukuha ng mga kaibigan sa kamay at nasisiyahan sa mga bagay na magkasama', 'Walang hanggan kuryusidad at ang drive upang tumalon sa anumang bagay'],
      twist: 'Palaging mukhang masayahin, ngunit gustong hawakan ang kamay ng isang tao kapag nababalisa', match: 'Mga Selyo ng Harp', caution: 'Agila',
      v: [0.46, 0.17, 0.52, 0.10, 0.48, 0.50, 0.50, 0.42] },
    { id: 'redpanda', name: 'Pulang Panda', emoji: '🦝', c1: '#7a2f16', c2: '#ff8f5e',
      tagline: 'Isang mainit na dugong perfectionist na hindi mo mahuhulaan mula sa malambot na hitsura',
      pros: ['Passion at thoroughness para sa kung ano ang gusto nila', 'Ang self-paced na kadalian ng pag-idlip sa mga puno', 'Isang bahagyang nakakalokong alindog na nagpapangiti sa mga nanonood'],
      twist: 'Mahinahon, ngunit mas nagsusumikap kaysa sinuman para sa kung ano ang gusto nila', match: 'Tanuki', caution: 'Asian Black Bear',
      v: [0.48, 0.20, 0.54, 0.20, 0.56, 0.50, 0.50, 0.40] },
    { id: 'capybara', name: 'Capybara', emoji: '🦫', c1: '#5c4326', c2: '#c9a270',
      tagline: 'Isang master ng pagpapagaling tulad ng isang bukal, hindi natitinag ng anumang bagay',
      pros: ['Pambihirang pagpaparaya na maaaring mamuhay ng mapayapa kasama ng sinuman', 'Katatagan na nagpapanatili sa bilis nito kahit na nagmamadali', 'Isang presensya na nagpapatahimik sa silid sa pamamagitan lamang ng pagiging malapit'],
      twist: 'Mukhang walang pakialam, ngunit nagbabasa ng damdamin ng iba nang detalyado', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.12, 0.52, 0.08, 0.34, 0.50, 0.50, 0.44] },
    { id: 'tiger', name: 'Tigre ng Bengal', emoji: '🐅', c1: '#7a3b0a', c2: '#ffb347',
      tagline: 'Isang nangingibabaw na presensya ang lahat ay napalingon sa isang dagundong',
      pros: ['Napakaraming drive na nangunguna sa pagsingil sa sandaling nagpasya', 'Nerbiyos at glamour kapag binibilang', 'Isang malakas na pakiramdam ng tungkulin na protektahan ang mga kasama mula sa panganib'],
      twist: 'Mukhang malakas, ngunit humihingi ng pagmamahal nang maayos kapag gusto nila ito', match: 'leon', caution: 'Lobo',
      v: [0.48, 0.24, 0.55, 0.24, 0.76, 0.50, 0.50, 0.40] },
    { id: 'bordercollie', name: 'Border Collie', emoji: '🐕', c1: '#1f2a38', c2: '#7fb2d9',
      tagline: 'Napakabilis, at medyo perfectionist na caretaker',
      pros: ['Nahuhulaan kung ano ang nararamdaman ng mga tao at mabilis na gumagalaw', 'Paglutas ng problema na nakakahanap ng pinakamahusay na paraan sa anumang sitwasyon', 'Mukhang madaling mainip, pero talagang sincere'],
      twist: 'Laging tumitingin sa buong kapangyarihan, ngunit kung minsan ay gustong sumandal sa isang tao', match: 'Golden Retriever', caution: 'Black Panther',
      v: [0.36, 0.21, 0.48, 0.09, 0.72, 0.52, 0.50, 0.40] },
    { id: 'lion', name: 'leon', emoji: '🦁', c1: '#7a4a0a', c2: '#ffd479',
      tagline: 'Ang istilo at katapangan ay akma para sa isang trono. Gagawin ang lahat para sa mga kasama',
      pros: ['Isang makapangyarihang presensya at likas na katangian ng isang pinuno na humihila sa lahat', 'Proud at totoo sa kanilang salita', 'Ang sukat na hindi kailanman sumuko sa isang malaking pangarap'],
      twist: 'Malakas at cool, pero nakakarelax ang mukha nila kapag pinupuri', match: 'Puting Leon', caution: 'Lobo',
      v: [0.54, 0.22, 0.54, 0.18, 0.70, 0.50, 0.50, 0.40] },
    { id: 'cheetah', name: 'Cheetah', emoji: '🐆', c1: '#8a5a12', c2: '#ffe08a',
      tagline: 'Isang magara, maganda, at disiplinadong challenger na humahampas sa hangin',
      pros: ['Bilis at execution na karera diretso para sa layunin', 'Pinong lasa at isang malakas na pakiramdam ng istilo', 'Isang mentalidad na ginagawang enerhiya ang tunggalian'],
      twist: 'Mukhang tiwala, ngunit mas kinakabahan kaysa sinuman bago ang isang malaking laban', match: 'Black Panther', caution: 'Capybara',
      v: [0.58, 0.20, 0.53, 0.13, 0.78, 0.52, 0.50, 0.38] },
    { id: 'alpaca', name: 'Alpaca', emoji: '🦙', c1: '#6b513d', c2: '#f1dcc0',
      tagline: 'Natutunaw na kahinahunan tulad ng isang malambot na ulap',
      pros: ['Isang malambot na pakiramdam ng seguridad na tahimik na bumabalot sa puso', 'Isang mapayapa, banayad na kalikasan na ayaw sa hidwaan', 'Lihim ding nagtatago ng matigas ang ulo, malakas na core'],
      twist: 'Mukhang madali, ngunit sa sandaling nagpasya, isang matigas ang ulo na hindi natinag', match: 'tupa', caution: 'leon',
      v: [0.66, 0.13, 0.53, 0.10, 0.38, 0.50, 0.50, 0.42] },
    { id: 'persian', name: 'Persian na pusa', emoji: '🐈', c1: '#5c4a5c', c2: '#e3cfe0',
      tagline: 'Noble tulad ng royalty, isang napakarilag na presensya na tahimik na sinasamba',
      pros: ['Classy manners at pinong lasa', 'Tahimik na mata na parang nagbabasa ng puso', 'Once attached, a sweetheart who stays close where you go'],
      twist: 'Malamig na kumikilos, ngunit sa totoo lang ang pinakamalungkot', match: 'pusang Maine Coon', caution: 'Cheetah',
      v: [0.68, 0.13, 0.50, 0.08, 0.36, 0.50, 0.50, 0.46] },
    { id: 'eagle', name: 'Agila', emoji: '🦅', c1: '#2a2118', c2: '#b08d5a',
      tagline: 'Isang hari ng napakaraming pananaw at pagiging mapagpasyahan, na nakatingin sa biktima mula sa langit',
      pros: ['Isang malaking larawang view na sinusuri ang lahat mula sa itaas', 'Matalas na pagpapasya na hindi natitinag sa sandaling nagpasya', 'Isang matigas na espiritu na nagtitiis din sa pag-iisa'],
      twist: 'Mukhang cool at malayo, ngunit nais para sa kaligayahan ng mga kasama nang higit sa sinuman', match: 'Peregrine falcon', caution: 'Capybara',
      v: [0.26, 0.23, 0.49, 0.07, 0.84, 0.52, 0.50, 0.38] },
    { id: 'seal', name: 'Mga Selyo ng Harp', emoji: '🦭', c1: '#3d5a70', c2: '#c9e6f5',
      tagline: 'Isang snow-dweller na may mga bilog na mata na puno ng natutunaw na kaginhawahan',
      pros: ['Isang bilog, malambot na alindog na nagpapagaling sa mga tumitingin', 'Isang mabagal na bilis na akma sa kahit saan', 'Isang lambing na sobrang lambot na nagdudulot ng luha'],
      twist: 'Mukhang panaginip, ngunit mas sensitibo sa sakit ng iba kaysa sinuman', match: 'Beaver', caution: 'Agila',
      v: [0.76, 0.11, 0.48, 0.05, 0.30, 0.50, 0.50, 0.44] },
    { id: 'deer', name: 'usa', emoji: '🦌', c1: '#5c3e22', c2: '#e0b080',
      tagline: 'Kaibig-ibig tulad ng isang sprite sa kagubatan, na may nakakaantig na nakatagong lakas',
      pros: ['Payat na kagandahan at mabilis na liksi', 'Maingat sa una, ngunit nakatuon sa kanilang pinagkakatiwalaan', 'Malumanay na asal na natural na sumasama sa anumang setting'],
      twist: 'Mukhang maamo, ngunit kahanga-hangang malakas ang kalooban', match: 'Kuneho', caution: 'Tigre ng Bengal',
      v: [0.60, 0.17, 0.53, 0.11, 0.62, 0.50, 0.50, 0.38] },
    { id: 'panda', name: 'Panda', emoji: '🐼', c1: '#2b2b2b', c2: '#f2f2f2',
      tagline: 'Isang magandang balanse ng itim at puti. Natural na aliw na nagpapasaya sa iyo sa pamamagitan lamang ng pagtingin',
      pros: ['Isang aura na sobrang mahal na kahit ano ay tila mapapatawad', 'Isang henyo sa pagtikim ng kaligayahan — pagkain at pagtulog', 'Isang peace-lover na ayaw sa conflict'],
      twist: 'Mukhang kalmado, ngunit naghahatid kapag ito ay mahalaga', match: 'Capybara', caution: 'Cheetah',
      v: [0.52, 0.27, 0.49, 0.03, 0.54, 0.50, 0.50, 0.44] },
    { id: 'corgi', name: 'Corgi', emoji: '🐕', c1: '#7a4a1a', c2: '#ffcf8a',
      tagline: 'Malaking kumpiyansa sa maikling binti. Isang pinuno ng pagsingil na umakbay sa iyong mga bisig na may nakatutuwang ngiti',
      pros: ['Maliwanag at palakaibigan — mabilis na malapit sa sinuman', 'Lakas ng loob na hindi umuurong kahit sa maliit na katawan', 'Isang bahagyang nakakalito na alindog'],
      twist: 'Palaging nakangiti, ngunit lihim na isang talo na nagsusumikap', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.60, 0.19, 0.54, 0.15, 0.52, 0.50, 0.50, 0.44] },
    { id: 'bear', name: 'Asian Black Bear', emoji: '🐻', c1: '#3a2a1c', c2: '#a87b52',
      tagline: 'Isang matatag na kakampi sa kagubatan. Karaniwang kalmado, ngunit seryoso sa kung ano ang kanilang pinoprotektahan',
      pros: ['Matibay, mapagtanggol na pagmamahal para sa pamilya at mga kasama', 'Kasing lalim ng kagubatan, dinadala ang sakit ng iba', 'Nerbiyos at lakas kapag binibilang'],
      twist: 'Mukhang kalmado, ngunit may napaka-pinong puso', match: 'Mga polar bear', caution: 'Lobo',
      v: [0.30, 0.19, 0.53, 0.09, 0.46, 0.50, 0.50, 0.42] },
    { id: 'owl', name: 'Kuwago ng Agila', emoji: '🦉', c1: '#2a2438', c2: '#b9a8e0',
      tagline: 'Isang natutunang pilosopo na nagliliwanag ng karunungan sa katahimikan ng gabi',
      pros: ['Malalim na talino na nakikita ang kakanyahan ng mga bagay', 'Gustung-gusto ang hating-gabi na oras ng nag-iisa na pag-iisip', 'Isang mabuting tagapakinig na malumanay na bumabalot sa mga alalahanin ng iba'],
      twist: 'Mukhang composed, pero nakakagulat na clumsy', match: 'Pagong', caution: 'Cheetah',
      v: [0.28, 0.22, 0.50, 0.08, 0.78, 0.52, 0.50, 0.42] },
    { id: 'dolphin', name: 'dolphin', emoji: '🐬', c1: '#123a5c', c2: '#6fc3ff',
      tagline: 'Isang sikat na malayang nakikipagkarera sa dagat, pantay na mga bahagi na matalino at maaraw',
      pros: ['Kakayahang panlipunan na agad na kumokonekta sa sinuman', 'Intelektwal na kuryusidad at mabilis na pag-aaral', 'Kabaitan na natutuwa sa kagalakan ng iba na parang sa kanila'],
      twist: 'Palaging maliwanag at sikat, ngunit nangangailangan din ng oras na mag-isa', match: 'Penguin', caution: 'Agila',
      v: [0.56, 0.18, 0.46, 0.10, 0.44, 0.50, 0.50, 0.40] },
    { id: 'koala', name: 'Koala', emoji: '🐨', c1: '#3a4048', c2: '#b8c2cc',
      tagline: 'Isang mahinahon, mapagmahal sa kapayapaan na manggagamot na natutulog sa mga puno',
      pros: ['Isang nakakarelaks na pakiramdam ng oras na nagpapaluwag sa lahat sa paligid', 'Isang self-paced na kadalian na nagpapanatili ng malusog na distansya mula sa stress', 'Matapat at minamahal ng lahat, tulad ng hitsura nila'],
      twist: 'Mukhang tamad, ngunit talagang sumisipsip sa kanilang sarili sa kung ano ang gusto nila', match: 'Panda', caution: 'Cheetah',
      v: [0.52, 0.14, 0.50, 0.07, 0.40, 0.50, 0.50, 0.44] },
    { id: 'penguin', name: 'Penguin', emoji: '🐧', c1: '#1c2430', c2: '#8fb3d9',
      tagline: 'Waddles sa yelo, ngunit ito ay isang malalim na mapagmahal na tagabuo ng koponan',
      pros: ['Pinahahalagahan ang mga kasama — hindi matitinag na ugnayan at pagtutulungan', 'Kakayahang umangkop sa anumang kapaligiran', 'Seryoso, sincere, at medyo clumsy'],
      twist: 'Mukhang puno ng kagandahan, ngunit talagang matatag tungkol sa mga asal at hangganan', match: 'dolphin', caution: 'Lobo',
      v: [0.24, 0.23, 0.46, 0.09, 0.68, 0.52, 0.50, 0.46] },
    { id: 'rabbit', name: 'Kuneho', emoji: '🐰', c1: '#5c4a52', c2: '#ffd9e2',
      tagline: 'Mga malalambot na tainga na nakakakuha ng tsismis mula sa kung saan — isang dalubhasa sa pagiging mahal',
      pros: ['Isang maselang antenna na napapansin kahit maliit na pagbabago', 'Ang kapangyarihang paginhawahin ang lahat sa pamamagitan ng kaibig-ibig na mga galaw', 'Kamangha-manghang bilis at lakas ng paglukso'],
      twist: 'Mukhang banayad, ngunit may malakas na kalooban at ayaw na mawala', match: 'usa', caution: 'Tigre ng Bengal',
      v: [0.72, 0.13, 0.53, 0.10, 0.40, 0.50, 0.50, 0.44] },
    { id: 'pug', name: 'Pug', emoji: '🐶', c1: '#5a4a52', c2: '#e0c8b8',
      tagline: 'Isang kulubot na mukha na may nakakahumaling na alindog. Isang mood-maker na nagpapangiti sa lahat',
      pros: ['Isang kakaibang kaguwapuhan na nagpapangiti sa iyo habang nakatingin', 'Kakayahang panlipunan na natural na nakaupo sa gitna ng isang pulutong', 'Isang foodie na sensitibo sa masasarap na bagay'],
      twist: 'Palaging mukhang inaantok, ngunit mas sensitibo sa damdamin kaysa sa sinuman', match: 'Pomeranian', caution: 'leon',
      v: [0.402, 0.243, 0.512, 0.154, 0.275, 0.497, 0.498, 0.411] },
    { id: 'pomeranian', name: 'Pomeranian', emoji: '🐶', c1: '#7a5a3a', c2: '#ffe2b8',
      tagline: 'Isang bubbly idol na nababalot ng malambot na balahibo na parang ulap',
      pros: ['Maliwanag at masigla — isang mood-maker na nagpapasigla sa lahat ng tao sa paligid', 'Isang syota na nagkakalat ng alindog na may maliit na katawan', 'Kakayahang panlipunan upang mabilis na kaibiganin ang sinuman'],
      twist: 'Mukhang cute, pero proud at ayaw mawala', match: 'Fennec Fox', caution: 'Black Panther',
      v: [0.587, 0.266, 0.555, 0.144, 0.352, 0.501, 0.5, 0.378] },
    { id: 'bichon', name: 'Bichon Frise', emoji: '🐶', c1: '#5c5c68', c2: '#f4f0ea',
      tagline: 'Isang spoiled darling with cotton-candy cuteness',
      pros: ['Ang lakas ng fluffy charm para matunaw ang lahat sa paligid', 'Gustung-gusto na makasama ang mga tao — isang likas na mapagmahal', 'Maliwanag at mabilis na tumalbog pabalik'],
      twist: 'Mukhang cute lang, ngunit may kakayahang magkaroon ng malakas na kagustuhan', match: 'Pomeranian', caution: 'Black Panther',
      v: [0.664, 0.193, 0.524, 0.059, 0.325, 0.501, 0.5, 0.244] },
    { id: 'samoyed', name: 'Samoyed', emoji: '🐶', c1: '#4a5f78', c2: '#f6fbff',
      tagline: 'Isang trademark na purong puting ngiti. Isang snow angel na nananatili sa tabi ng sinuman',
      pros: ['Ang kapangyarihang magpasaya sa isang silid na may ngiti na hindi kumukupas', 'Debosyon na nakasandal sa tabi ng mga tao at kayamanan ng pamilya', 'Malambot at mabait, eksakto sa hitsura nila'],
      twist: 'Sa likod ng ngiti, talagang may posibilidad na mag-isa ang pag-aalala', match: 'Mga polar bear', caution: 'Black Panther',
      v: [0.837, 0.224, 0.517, 0.096, 0.323, 0.499, 0.499, 0.354] },
    { id: 'redfox', name: 'Pulang Fox', emoji: '🦊', c1: '#a8380f', c2: '#ffb36b',
      tagline: 'Isang imp na may kulay kahel na balahibo at maraming talino at alindog',
      pros: ['Mabilis na talino at talas na hindi pinalampas ang isang pagkakataon', 'Medyo misteryoso, nakakaakit na alindog', 'Tumutok nang napakatindi na may hangganan sa tuso'],
      twist: 'Mukhang malikot, ngunit talagang iniisip ang iba kaysa sa sinuman', match: 'Tanuki', caution: 'leon',
      v: [0.393, 0.195, 0.558, 0.074, 0.671, 0.497, 0.501, 0.417] },
    { id: 'whitetiger', name: 'Puting Tigre', emoji: '🐅', c1: '#5c6b7a', c2: '#f4f7fb',
      tagline: 'Isang marangal, malayong dilag na nagniningning sa puting balahibo',
      pros: ['Elegance at presensya na nagpapigil sa iba', 'Matalim na pokus na hindi hahayaang makatakas ang target', 'Isang pusong nag-iisa na hindi yumuko sa kanyang mga paniniwala'],
      twist: 'Mukhang malamig, ngunit walang katapusang sweet sa mga pinagkakatiwalaan nila', match: 'leon', caution: 'Lobo',
      v: [0.767, 0.199, 0.515, 0.046, 0.639, 0.502, 0.501, 0.355] },
    { id: 'russianblue', name: 'Russian Blue', emoji: '🐈', c1: '#3d4a5c', c2: '#b9c6d6',
      tagline: 'Isang misteryoso, magiliw na maharlika na may tahimik na liwanag sa pilak na balahibo',
      pros: ['Tahimik, composed na tindig at pinong hangin', 'Medyo maingat — mag-ingat kung kanino sila magbubukas', 'Kapag nakadikit, tahimik na nananatiling malapit nang may debosyon'],
      twist: 'Mukhang malamig, ngunit lihim na nagtatago ng isang pagnanais na maging sanggol', match: 'Persian na pusa', caution: 'Cheetah',
      v: [0.299, 0.15, 0.491, 0.06, 0.293, 0.504, 0.499, 0.365] },
    { id: 'scottishfold', name: 'Scottish Fold', emoji: '🐈', c1: '#5c5048', c2: '#e8d8c8',
      tagline: 'Cute na nakatiklop na mga tainga - isang banayad, maginhawang bukol ng kaginhawaan',
      pros: ['Pinapagaling ang mga manonood na may mga mabilog na mata at nakakarelaks na pose', 'Magaling sumali sa isang grupo — banayad at matulungin', 'Magaling mag-relax sa tahimik na lugar'],
      twist: 'Mukhang banayad, ngunit medyo masinsinang go-my-own-way na uri', match: 'Persian na pusa', caution: 'Lobo',
      v: [0.576, 0.178, 0.475, 0.062, 0.267, 0.502, 0.5, 0.287] },
    { id: 'cheshetabby', name: 'May guhit na Kahel na Pusa', emoji: '🐈', c1: '#8a5a1a', c2: '#ffe08a',
      tagline: 'Charm so shameless it\'s adorable. Isang mapagbigay na paboritong minamahal ng lahat',
      pros: ['Kaibig-ibig, palakaibigang karakter', 'Matapang, makapal ang balat, medyo malaki ang loob', 'Mahilig kumain — isang dalubhasa sa pagtikim ng kaligayahan'],
      twist: 'Mukhang kalmado, ngunit matalas sa pagmamasid', match: 'Shiba Inu', caution: 'Cheetah',
      v: [0.39, 0.219, 0.536, 0.259, 0.356, 0.502, 0.5, 0.305] },
    { id: 'pig', name: 'Maswerteng Baboy', emoji: '🐷', c1: '#8a4a52', c2: '#ffc9c9',
      tagline: 'Isang diyos ng swerte na minamahal ng lahat. Tumatawag sa kaligayahan na may mga ngiti at pagkain',
      pros: ['Puno ng kagandahan — nagpapatingkad sa isang silid sa pamamagitan lamang ng pagiging naroon', 'Isang foodie na alam ang masasarap na bagay inside out', 'Makapal ang balat at walang pakialam — isang masayahing optimist'],
      twist: 'Mukhang relaxed, pero may solid sense of money', match: 'Panda', caution: 'Lobo',
      v: [0.811, 0.182, 0.554, 0.202, 0.388, 0.498, 0.498, 0.349] },
    { id: 'quokka', name: 'Quokka', emoji: '🦘', c1: '#6a5038', c2: '#f0d4a8',
      tagline: 'Ang pinaka masayang ngiti sa mundo. Isang anghel na nakakatunaw ng mga puso',
      pros: ['Purong alindog na walang kalaban-laban ngumingiti sa sinuman', 'Mausisa, mabilis na tumalon sa anumang bago', 'Photogenic at lubos na kaibig-ibig'],
      twist: 'Palaging nakangiti, ngunit sensitibo at malungkot', match: 'Koala', caution: 'Lobo',
      v: [0.557, 0.201, 0.525, 0.158, 0.301, 0.499, 0.501, 0.613] },
    { id: 'meerkat', name: 'Meerkat', emoji: '🦫', c1: '#7a6a4a', c2: '#e8d09a',
      tagline: 'Isang team ng mga lookout na may napakahusay na pagtutulungan ng magkakasama at isang busybody streak',
      pros: ['Isang pakiramdam ng tungkulin na laging nagbabantay sa kaligtasan ng mga kasama', 'Isang matalim na pagmamasid na pag-scan ng mata mula sa isang tuwid na tindig', 'Matibay na ugnayan na nagpapahalaga sa pamilya at samahan'],
      twist: 'Pinagmamasdan ang lahat, ngunit gusto lang talagang makaramdam ng ligtas', match: 'Tanuki', caution: 'Agila',
      v: [0.554, 0.173, 0.555, 0.078, 0.445, 0.498, 0.5, 0.616] },
    { id: 'raccoondog', name: 'Tanuki', emoji: '🦝', c1: '#4a3a2a', c2: '#c0a078',
      tagline: 'Nagtitiwala at madaling malinlang — isang malinis na pusong paborito ng kapitbahayan',
      pros: ['Isang dalisay na puso na nagtitiwala sa mga tao, at mainit na pagpaparaya', 'Ang lakas na paginhawahin ang silid na may nakakarelaks na tindig', 'Nakakagulat na madaling gamitin, na may maraming karunungan sa buhay'],
      twist: 'Mukhang kalmado, ngunit mas sensitibo sa sakit ng iba kaysa sinuman', match: 'Raccoon', caution: 'Lobo',
      v: [0.547, 0.216, 0.498, 0.052, 0.37, 0.499, 0.498, 0.622] },
    { id: 'raccoon', name: 'Raccoon', emoji: '🦝', c1: '#3a3a44', c2: '#b8b8c8',
      tagline: 'Isang pilyong foodie. Isang dapper master na humahawak ng kahit ano nang maayos',
      pros: ['Maliliit na mga kamay na gumagawa ng kahit ano nang maayos', 'Nagtataka, naghahamon ng mga bagong bagay nang sunud-sunod', 'Medyo mapaglarong kalikasan na nagpapatingkad sa silid'],
      twist: 'Mukhang mapaglaro, ngunit napaka-sensitive at masipag', match: 'Tanuki', caution: 'leon',
      v: [0.603, 0.188, 0.472, 0.173, 0.541, 0.5, 0.502, 0.268] },
    { id: 'squirrel', name: 'ardilya', emoji: '🐿️', c1: '#7a5a2a', c2: '#e8c078',
      tagline: 'Ang isang maliit na masipag na manggagawa ay masigasig na kumukuha ng mga mani',
      pros: ['Katatagan na mahusay sa pagtitipid ng paunti-unti', 'Kumatok tungkol sa maraming alindog at liksi', 'Solid na pamamahala sa krisis, hindi kailanman madulas'],
      twist: 'Kahit abala sila, talagang mahilig sa mabagal na tasa ng tsaa', match: 'Kuneho', caution: 'Lobo',
      v: [0.851, 0.171, 0.515, 0.16, 0.635, 0.5, 0.501, 0.384] },
    { id: 'polarbear', name: 'Mga polar bear', emoji: '🐻‍❄️', c1: '#3a5a78', c2: '#eaf6ff',
      tagline: 'Nakatayo sa nagyeyelong lupain — purong puti, malaki ang pusong pagpaparaya',
      pros: ['Malaki at banayad — ang seguridad ng pagiging protektado', 'Pasensya na hindi mawawala sa malupit na kapaligiran', 'Open-minded at hindi maselan sa mga detalye'],
      twist: 'Mukhang malaki at matigas, ngunit talagang isang malaking sanggol', match: 'Samoyed', caution: 'leon',
      v: [0.788, 0.225, 0.477, 0.081, 0.55, 0.504, 0.501, 0.293] },
    { id: 'horse', name: 'Kabayo', emoji: '🐴', c1: '#5a3a22', c2: '#d4a878',
      tagline: 'Isang mood-maker ng kalayaan at passion na tumatakbo sa buong lupain',
      pros: ['Malakas na pasulong na pagmamaneho, puno ng aksyon', 'Energetic charisma na humihila sa mga tao', 'Diretso at taos-puso — nakakapresko'],
      twist: 'Mukhang isang malayang espiritu, ngunit lubos na nakatuon sa mga mahal nila', match: 'dolphin', caution: 'Pagong',
      v: [0.593, 0.199, 0.525, 0.071, 0.683, 0.498, 0.5, 0.604] },
    { id: 'sheep', name: 'tupa', emoji: '🐑', c1: '#6a6458', c2: '#f6f2e8',
      tagline: 'Malambot na parang malambot na balahibo — isang magiliw na kaluluwang minamahal ng lahat',
      pros: ['Malumanay at mabait, ayaw sa conflict', 'Kooperasyon na nagpapakita ng kapangyarihan nito sa mga kasama', 'Isang bahagyang sabik na alindog'],
      twist: 'Mukhang maamo, ngunit naghuhukay sa kung ano ang gusto nila', match: 'Alpaca', caution: 'leon',
      v: [0.689, 0.259, 0.504, 0.142, 0.559, 0.497, 0.498, 0.41] },
    { id: 'falcon', name: 'Peregrine falcon', emoji: '🦅', c1: '#2a2a30', c2: '#a89a6a',
      tagline: 'Isang one-hit-KO speed star diving sa 300 km/h',
      pros: ['Pagpapasya at bilis ng pag-charge nang diretso nang walang pag-aalinlangan', 'Isang matalas na mata na nagpapalaki ng biktima mula sa matataas na lugar', 'Mataas na focus at cool na aesthetics'],
      twist: 'Gumagawa ng isang cool na pose, ngunit mapaglaro sa harap ng mga kasama', match: 'Agila', caution: 'Capybara',
      v: [0.639, 0.178, 0.495, 0.21, 0.766, 0.495, 0.499, 0.318] },
    { id: 'peacock', name: 'Peacock', emoji: '🦚', c1: '#1a4a5a', c2: '#4fc3a1',
      tagline: 'Isang napakarilag, mapagmataas na bituin na kumakalat ng mga balahibo nito upang masilaw',
      pros: ['Isang napakarilag na aura at lasa na pumukaw sa mata', 'Performance power na mas kumikinang kapag pinuri', 'Mataas na pagmamataas at husay sa pagpapahayag ng sarili'],
      twist: 'Nagmumukhang puno ng kumpiyansa, ngunit namumuo nang walang papuri', match: 'Flamingo', caution: 'Lobo',
      v: [0.653, 0.192, 0.53, 0.229, 0.559, 0.504, 0.501, 0.616] },
    { id: 'flamingo', name: 'Flamingo', emoji: '🦩', c1: '#c24a6a', c2: '#ffc0cb',
      tagline: 'Nakatayo sa mahabang pink na mga binti - kaaya-aya at naka-istilong, ang bulaklak ng kawan',
      pros: ['Mahilig manirahan sa isang kawan — sosyal at maliwanag', 'Matikas na istilo at kakaibang lasa', 'Ang balanse ng nakatayo sa isang binti = kagalingan ng kamay'],
      twist: 'Naka-istilo at napakarilag, ngunit isang mapagmalasakit na kaibigan na iniisip ang iba', match: 'Peacock', caution: 'Lobo',
      v: [0.79, 0.197, 0.505, 0.263, 0.445, 0.497, 0.497, 0.429] },
    { id: 'duck', name: 'Itik', emoji: '🦆', c1: '#6a5a2a', c2: '#e8d08a',
      tagline: 'Pagtampisaw sa tahimik na tubig — mapagbigay at mahal, isang manggagamot',
      pros: ['Malumanay at matulungin sa lahat', 'Kalmado sa ibabaw ng tubig, ngunit nagtampisaw nang husto sa ilalim - isang masipag na manggagawa', 'Isang medyo nakakalat na alindog'],
      twist: 'Mukhang kalmado, ngunit may kakayahan at malakas ang loob', match: 'Penguin', caution: 'leon',
      v: [0.748, 0.18, 0.559, 0.063, 0.505, 0.501, 0.497, 0.333] },
    { id: 'parrot', name: 'loro', emoji: '🦜', c1: '#2a6a4a', c2: '#ffd45a',
      tagline: 'Isang masiglang mood-maker na nagpapatingkad ng mga kuwartong may makukulay na balahibo at satsat',
      pros: ['Isang magaling na kausap na nagbibigay liwanag sa paligid', 'Mimicry-style na pag-aaral na eksaktong nakakaalala ng mga salita', 'Makulay, individualistic na alindog'],
      twist: 'Mukhang madaldal, ngunit pinahahalagahan din ang oras para mag-isip nang mag-isa', match: 'Peacock', caution: 'Lobo',
      v: [0.587, 0.165, 0.534, 0.286, 0.455, 0.497, 0.502, 0.353] },
    { id: 'turtle', name: 'Pagong', emoji: '🐢', c1: '#2a5a3a', c2: '#8fc08a',
      tagline: 'Mabagal ngunit hindi umuurong. Isang simbolo ng mahabang buhay at karunungan',
      pros: ['Katatagan na hindi nagmamadali o nag-panic, na pinapanatili ang sarili nitong bilis', 'Kalmadong karunungan na nag-iisip sa mahabang panahon', 'Self-paced sa punto ng katigasan ng ulo'],
      twist: 'Mukhang mabagal, ngunit ang lakas nito sa finish line ay garantisadong', match: 'Capybara', caution: 'Cheetah',
      v: [0.47, 0.13, 0.507, 0.136, 0.263, 0.49, 0.502, 0.271] },
    { id: 'orca', name: 'Orca Whale', emoji: '🐋', c1: '#121a2a', c2: '#8fb8e0',
      tagline: 'Tinawag na hari ng dagat - isang itim-at-puting maharlika ng talino at karisma',
      pros: ['Mataas na katalinuhan at panlipunang pakikipagtulungan', 'Malinaw, mapagpasyang paghatol', 'Charisma na nangunguna sa pod'],
      twist: 'Ang cool na sea king ay mapaglaro rin sa harap ng mga kasama', match: 'dolphin', caution: 'Lobo',
      v: [0.294, 0.132, 0.498, 0.206, 0.468, 0.499, 0.501, 0.388] },
    { id: 'furseal', name: 'Mga Fur Seal', emoji: '🦭', c1: '#3a5a6a', c2: '#c8e0f0',
      tagline: 'Isang maliksi, mausisa na bata na malayang gumagalaw sa pagitan ng dagat at lupa',
      pros: ['Isang matalino, madaling gamitin na bahagi na nagpapaikot ng bola sa ilong nito', 'Free-spirited drive na mabilis na lumalangoy sa dagat', 'Isang bundle ng mga kaakit-akit na kilos'],
      twist: 'Mukhang masayahin, ngunit isang malaking sanggol na nalulungkot', match: 'Beaver', caution: 'Agila',
      v: [0.795, 0.187, 0.474, 0.186, 0.379, 0.499, 0.504, 0.328] },
    { id: 'whitelion', name: 'Puting Leon', emoji: '🦁', c1: '#6b5a2a', c2: '#fff2c2',
      tagline: 'Isang multo noble king na may puting mane na umaagos',
      pros: ['Kahanga-hangang presensya at tindig ng isang pinuno', 'Proud at malakas sa paninindigan ng mga paniniwala', 'Isang mainit na puso na nagpoprotekta sa mga kasama'],
      twist: 'Malakas at galante, ngunit mas malungkot kaysa sinuman at nananabik sa pagmamahal', match: 'leon', caution: 'Lobo',
      v: [0.739, 0.151, 0.543, 0.145, 0.646, 0.488, 0.509, 0.355] },
    { id: 'siberiantiger', name: 'Tigre ng Siberia', emoji: '🐅', c1: '#7a3a12', c2: '#ffcf7a',
      tagline: 'Ang pinakamalakas na tigre sa kasaysayan, na namumuno sa matinding lamig',
      pros: ['Napakatigas at sigla na lumalaban sa mabigat na niyebe', 'Kalayaan na nagbabantay sa isang malawak na teritoryo na nag-iisa', 'Matatag na pagtitiyaga na hindi kailanman hahayaang makatakas ang biktima'],
      twist: 'Kahit na ang isang walang takot na hayop ay nakakagulat na nakakapit sa harap ng mga kasama', match: 'Puting Tigre', caution: 'Lobo',
      v: [0.575, 0.243, 0.566, 0.222, 0.789, 0.519, 0.496, 0.39] },
    { id: 'akita', name: 'Akita', emoji: '🐕', c1: '#7a4a22', c2: '#f5d6a8',
      tagline: 'Sikat bilang Hachiko — isang maringal na asong Hapones na puno ng katapatan',
      pros: ['Malalim na katapatan na nagsisilbi sa napiling panginoon habang buhay', 'Isang matatag, binubuo, marangal na tindig', 'Katapangan at tungkulin sa pagprotekta sa pamilya'],
      twist: 'Mukhang cool at tahimik, ngunit malalim na mapagmahal at gustong maging sanggol', match: 'Shiba Inu', caution: 'Black Panther',
      v: [0.53, 0.216, 0.539, 0.178, 0.605, 0.5, 0.503, 0.363] },
    { id: 'yak', name: 'Yak', emoji: '🐂', c1: '#3a3632', c2: '#b0a898',
      tagline: 'Isang matatag at magiliw na manggagawa na nagtitiis sa lamig ng kabundukan',
      pros: ['Pasensya at tibay upang tumayong matatag sa anumang kapaligiran', 'Ang debosyon ay nagtatrabaho nang tahimik para sa iba', 'Banayad at ayaw sa conflict'],
      twist: 'Mukhang matamlay, ngunit napakaselan at mabait', match: 'tupa', caution: 'leon',
      v: [0.257, 0.266, 0.495, 0.066, 0.532, 0.489, 0.499, 0.571] },
    { id: 'swan', name: 'Swan', emoji: '🦢', c1: '#5a6a7a', c2: '#ffffff',
      tagline: 'Maganda ang gliding sa lawa - isang simbolo ng pinong kagandahan',
      pros: ['Magagandang galaw at eleganteng kagandahan', 'Isang masipag na manggagawang nagtatampisaw nang galit na galit sa ilalim ng ibabaw', 'Matapat, pinahahalagahan ang buklod na nabuo'],
      twist: 'Mukhang maganda, ngunit gumagana nang mas mahirap sa ilalim ng tubig kaysa sinuman', match: 'Peacock', caution: 'Lobo',
      v: [0.722, 0.113, 0.495, 0.049, 0.452, 0.501, 0.504, 0.47] },
    { id: 'axolotl', name: 'Axolotl', emoji: '🦎', c1: '#8a5a6a', c2: '#ffd0e0',
      tagline: 'Ang malalambot na hasang na puno ng alindog — isang manggagamot na parang walang hanggang anak',
      pros: ['Isang kataka-takang cute na nagpapangiti sa iyo habang nakatingin lang', 'Isang dalisay na pusong hindi nakakalimutang parang bata na kababalaghan', 'Ang kuryusidad ay interesado sa lahat'],
      twist: 'Mukhang inosente, ngunit may katigasan upang ganap na muling buuin', match: 'Kuneho', caution: 'Agila',
      v: [0.632, 0.158, 0.542, 0.21, 0.441, 0.495, 0.493, 0.382] },
    { id: 'chinchilla', name: 'Chinchilla', emoji: '🐭', c1: '#5a6a7a', c2: '#e8ecf0',
      tagline: 'Ang pinakamalambot na balahibo sa mundo - isang malinis na maliit na prinsesa',
      pros: ['Isang magiliw, pinong puso tulad ng malambot na amerikana nito', 'Mahilig sa kalinisan, nag-aayos gamit ang mga dust bath', 'Maliksi, tumatalon sa matataas na lugar'],
      twist: 'Pinapahalagahan tulad ng isang prinsesa, ngunit talagang matiyaga', match: 'Kuneho', caution: 'Lobo',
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
    var eyeLb = f.edge >= 0.62 ? 'Matalas na mata' : f.edge >= 0.42 ? 'Matalinong mga mata' : 'Malambot na mata';
    var auraLb = f.bright >= 0.58 ? 'Napakarilag at malinaw' : f.bright <= 0.30 ? 'Malalim at mahinahon' : 'Medyo mabait';
    var energyLb = energy >= 72 ? 'Umaapaw na enerhiya' : energy >= 55 ? 'Moderately steady na kapangyarihan' : 'Tahimik na binubuo';
    return [{ key: 'Mga mata', lb: eyeLb, v: eye }, { key: 'Nuance', lb: auraLb, v: aura }, { key: 'Enerhiya', lb: energyLb, v: energy }];
  }

  /* ── 伝統観相の観点からの読み（同じ分析値から動的生成） ─────────── */
  var ELM = {
    su: { label: 'Tubig', key: 'Kalmado', color: '#6fb2ff', tip: 'Deep navy-black tones at isang composed expression; isang ugali ng mabagal na paghinga tulad ng tubig' },
    geum: { label: 'metal', key: 'Pagpapasya', color: '#e3e3ea', tip: 'White-silver accent at isang malutong na impression; isang ugali ng malinis na pagtatapos ng mga pangungusap' },
    hwa: { label: 'Sunog', key: 'Simbuyo ng damdamin', color: '#ff7b7b', tip: 'Red-orange na accent at isang maliwanag na ngiti; recharging sa sikat ng araw' },
    to: { label: 'Lupa', key: 'Katatagan', color: '#e0b05a', tip: 'Beige-brown tones at komportableng ngiti; regular na pagkain at paglalakad' },
    mok: { label: 'Kahoy', key: 'Paglago', color: '#5fcf96', tip: 'Green-mint accent at natural na expression; pinananatiling malapit ang halaman' }
  };
  var TYPES = {
    su: { name: 'Matigas-loob, Malambot-labas', line: 'Tulad ng tahimik na pooled tubig - kalmado sa ibabaw, na may isang matigas na lakas na nakatago sa loob.' },
    geum: { name: 'Mapagpasyahang Pagtagumpay', line: 'Parang metal na may matalas na talim — dumiretso sa landas na pinaniniwalaan nila.' },
    hwa: { name: 'Nagniningning na Pasyon', line: 'Tulad ng isang matingkad na nagniningas na apoy — mainit na nagsisindi sa mga nasa paligid.' },
    to: { name: 'Banayad at Mapagkakatiwalaan', line: 'Tulad ng malawak na lupa — isang mapagkakatiwalaang uri na nagdadala ng kapayapaan sa tabi nila.' },
    mok: { name: 'Lumalagong Inspirasyon', line: 'Tulad ng isang puno na tumutubo nang tuwid — dahan-dahan ngunit hindi nababali, palaging umaabot.' }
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
    var firstLine = e1.label + '\'s ' + e1.key + ' at ' + e2.label + '\'s ' + e2.key + ' pinaghalo sa isang"' + ty.name + '"impresyon';
    var firstNote = ty.line + ' ' + e1.label + ' enerhiya ang batayan, at ' + e2.label + ' ang enerhiya ay nagdaragdag ng isang linya.';

    var hb = f.hash;
    function lk(x, sh) { return clamp(Math.round(56 + x * 40 + (((hb >>> sh) % 5) - 2)), 57, 97); }
    var jaemul = lk(0.35 * b + 0.35 * c01(c / 0.26) + 0.15 * c01(s / 0.2) + 0.15 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 4);
    var gwiin = lk(0.30 * warm + 0.25 * b + 0.25 * (1 - c01(Math.abs(v - 0.5) * 3)) + 0.20 * (1 - c01(Math.abs(horiz - 0.5) * 3)), 8);
    var maeryeok = lk(0.30 * warm + 0.30 * c01(s / 0.22) + 0.25 * b + 0.15 * (1 - c01(Math.abs(v - 0.5) * 3)), 12);
    var fortunes = [{ key: 'Kayamanan at Pera', v: jaemul }, { key: 'Swerte ng benefactor', v: gwiin }, { key: 'Popularidad at kagandahan', v: maeryeok }];

    var sang, jung, ha;
    if (f.top >= 0.5 || b >= 0.55) sang = 'Itaas na mukha: maliwanag at bukas — ang malinaw na enerhiya sa noo ay nangangahulugan ng mabilis na pag-iisip at ang katalinuhan upang mahanap ang landas ng isang tao nang maaga.';
    else if (f.top < 0.3) sang = 'Upper face: tahimik na natatakpan — isang kalmadong noo, mas malalim sa loob kaysa sa kanilang hitsura, isang late bloomer na mas kumikinang sa ikalawang kalahati.';
    else sang = 'Upper face: well balanced — pag-iisip at kalooban sa mabuting balanse, patuloy na lumalaki sa sarili nilang bilis.';

    if (e >= 0.60 && c >= 0.15) jung = 'Matalas at malinaw ang mga linya ng mga mata at kalagitnaan ng mukha — mabilis manghusga, malutong sa desisyon.';
    else if (e >= 0.40) jung = 'Ang gitnang mukha ay matatag at ang mga mata ay tahimik — nagbibigay ng pagiging mapagkakatiwalaan ng isang taong nakakarinig sa iyo.';
    else jung = 'Malambot na mga mata na may malawak na gitnang mukha — nagbibigay ng pakiramdam ng seguridad at pagpaparaya.';

    if (f.bot >= 0.48 && warm > 0.15) ha = 'Ang ibabang mukha ay mainit at ang bibig ay malambot - kahit na walang maraming salita, ang init ay umaabot sa iba.';
    else if (f.bot < 0.3) ha = 'Ang ibabang mukha ay mahigpit na hinigpitan — hindi mabilis na magpakita ng damdamin, ngunit kapag sinabihan, ang katapatan ay nananatili nang matagal.';
    else ha = 'Ang ibabang mukha ay sumusuporta nang maayos — ang mga bagay ay natapos nang malinis, at ang mga pangako ay tinutupad.';

    var early;
    if (f.top >= f.bot + 0.03) early = 'Isang mabilis na pagbubukas ng daloy — mabilis na umaangkop sa mga bagong lugar at maagang nakahanap ng sarili nilang mundo.';
    else if (f.top < f.bot - 0.05) early = 'Ang isang mabagal na namumulaklak na daloy - ang karanasan ng hindi pamilyar na mga panahon ay nagiging isang matatag na pundasyon mamaya.';
    else early = 'Isang pantay na lumalagong daloy — pag-stack ng mga pangunahing kaalaman sa sarili nilang bilis nang walang malaking kaguluhan.';
    var middle;
    if (e >= 0.55 && c >= 0.15) middle = 'Isang daloy kung saan ipinapakita ang kakayahan bilang mga linya — ang paghuhusga at pagmamaneho ay nabubuhay, na matatag na nag-aayos ng paninindigan.';
    else if (b >= 0.55) middle = 'Isang maliwanag na kumakalat na daloy - nagtitipon ang mga tao at pagkakataon; isang magandang panahon para ipakilala ang iyong pangalan.';
    else middle = 'Isang tahimik na stacking flow — ang pagiging matatag at pagtitiwala ay naging pinakadakilang sandata.';
    var late;
    if (f.bot >= 0.45 && warm >= 0.2) late = 'Isang daloy ng kadalian at init - ang mga tao ay nagtitipon malapit, at ang init ay bumabalik hangga\'t ibinigay.';
    else if (b < 0.35) late = 'Isang malalim, mabagal na paghihinog na daloy - ang mga panloob na kalaliman na nakaimbak sa kabataan ay tahimik na nagniningning.';
    else late = 'Isang mahinahon, matatag na daloy — panatilihin ang iyong sariling ritmo nang hindi ito pinipilit, at masisiyahan ka nang matagal at maayos.';

    return {
      top1: k1, top2: k2, top3: order[2], el1: e1, el2: e2, type: ty,
      firstLine: firstLine, firstNote: firstNote, summary: firstLine,
      fortunes: fortunes,
      parts: [{ key: 'Upper face · enerhiya sa noo', text: sang }, { key: 'Mga mata · gitna ng mukha', text: jung }, { key: 'Bibig · ibabang mukha', text: ha }],
      life: [{ key: 'Mga unang taon', text: early }, { key: 'Gitnang taon', text: middle }, { key: 'Pagkaraan ng mga taon', text: late }],
      tip: e1.tip + '.' + (k1 === 'geum' || k1 === 'su' ? 'Ang isang bahagyang ngiti ay nagpapaswerte pa.' : 'Ang paghawak sa mata nang medyo mas matagal ay nagpapataas ng magandang impression.'),
      animalLine: 'Ang daloy ng qi ay ' + e1.label + '\'s ' + e1.key + ', at ang malapit ay sumasalamin sa ' + m.main.name + 'presensya ni.'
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
        : '<div class="ad-slot" data-ad-slot="animal-result-banner" data-ad-view="animal" hidden><span class="ad-label">Ad</span><div class="ad-box"></div></div>';
    } catch (e) { ad = ''; }

    return '' +
      '<div class="an-card" id="an-card">' +
        '<div class="an-kicker">🐾 Animal Face Test · Resulta ng pagsusuri sa larawan</div>' +
        '<div class="an-duo">' +
          '<div class="an-side an-side-pic"><div class="an-pic-box"><img src="' + esc(photoUrl) + '" alt="Ang larawang pinili mo"></div><span class="an-side-cap">Ang iyong larawan</span></div>' +
          '<div class="an-side an-side-badge" style="background:radial-gradient(90% 80% at 50% 0%,' + sp.c2 + '33,transparent 65%),linear-gradient(165deg,' + sp.c1 + ',#0c0c0e 80%)">' +
            '<div class="an-art" style="background:linear-gradient(150deg,' + sp.c1 + ',' + sp.c2 + ')"><span>' + sp.emoji + '</span></div>' +
            '<div class="an-side-name">' + esc(sp.name) + '</div>' +
            '<div class="an-sync-pill">Rate ng pag-sync <b>' + m.sync + '%</b></div>' +
            '<span class="an-side-cap">Ang iyong laban sa hayop</span>' +
          '</div>' +
        '</div>' +
        '<p class="an-tag" id="an-tagline">' + esc(sp.tagline) + '</p>' +
        '<div class="an-sec"><div class="an-sec-h">3 lakas ng hayop na ito</div><ul class="an-pros">' + pros + '</ul>' +
          '<div class="an-twist"><b>✨ Gap charm</b>' + esc(sp.twist) + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Mga punto sa pagbabasa ng mukha <span class="an-sec-sub">Mga value ng pagsusuri ng larawan</span></div><div class="an-bars">' + barsHTML(bars, 'point') + '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Magandang partner · Hayop na panoorin</div><div class="an-pair">' +
          '<div class="good"><span>💛 Magandang partner</span><b>' + esc(sp.match) + '</b></div>' +
          '<div class="warn"><span>⚡ Mag-ingat para sa</span><b>' + esc(sp.caution) + '</b></div>' +
        '</div></div>' +
        '<div class="an-sec"><div class="an-sec-h">Nangungunang 3 pinakamalapit na hayop</div><ul class="an-top3">' + top3 + '</ul></div>' +
        '<div class="an-gwan" id="an-gwan">' +
          '<div class="an-gwan-title">🔮 Pagbasa mula sa tradisyonal na face-reading</div>' +
          '<div class="an-gwan-type"><span class="k">Unang impression · Uri ng enerhiya</span><p>' + esc(g.firstLine) + '</p><span>' + esc(g.firstNote) + '</span></div>' +
          '<div class="an-gwan-h">Tatlong kapalaran ng pagbabasa ng mukha <span>Batay sa pagsusuri ng larawan</span></div><div class="an-bars">' + barsHTML(g.fortunes, 'fortune') + '</div>' +
          '<div class="an-gwan-h">Mga puntos ng impression ayon sa lugar <span>Itaas · Gitna · Ibabang mukha</span></div>' + parts +
          '<div class="an-gwan-h">Daloy ng maaga, gitna at mas huling mga taon</div><div class="an-life">' + life + '</div>' +
          '<div class="an-tip"><b>🍀 Isang tip sa swerte mula sa pagbabasa ng mukha</b><br>' + esc(g.tip) + '</div>' +
          '<p class="an-gwan-note">' + esc(g.animalLine) + ' Isang libangan na pagbabasa na humihiram ng tradisyonal na mga termino para sa pagbabasa ng mukha.</p>' +
        '</div>' + ad +
        '<div class="an-actions">' +
          '<button type="button" class="an-btn save" data-an-act="save">📸 I-save ang larawan ng resulta ng card</button>' +
          '<button type="button" class="an-btn share" data-an-act="share">🔗 Kopyahin at ibahagi ang resulta</button>' +
          '<button type="button" class="an-btn again" data-an-act="again">Sumubok ng isa pang larawan</button>' +
        '</div>' +
        '<p class="an-disclaimer">Ang pagsasabi ng kapalaran at pagbabasa ng mukha ay para sa libangan at sanggunian; hindi umaalis ang iyong larawan sa device na ito.</p>' +
      '</div>';
  }

  function shareText(m, f, g) {
    var sp = m.main;
    return '🐾 Hongwol Saju DayLuck · Pagsusuri sa Mukha ng Hayop\n' +
      'Ang hayop na naninirahan sa loob ko ay [' + sp.name + ']' + sp.emoji + ' (rate ng pag-sync ' + m.sync + '%)\n' +
      '"' + sp.tagline + '"\n' +
      '🔮 Pagbabasa ng mukha sa isang linya: ' + g.firstLine + '\n' +
      '👉 Sa 62 na hayop, alin ang pinaka kamukha mo? https://dayluck.net/tl/#animal';
  }

  /* ── 結果カード画像（Canvas 1080×1350） ───────────────────────── */
  function hexRgb(hex) { var h = String(hex || '#888888').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hexRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawCover(ctx, img, x, y, w, h) { var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; var sr = w / h, ir = iw / ih, sx = 0, sy = 0, sw = iw, sh = ih; if (ir > sr) { sw = ih * sr; sx = (iw - sw) / 2; } else { sh = iw / sr; sy = (ih - sh) / 2; } ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); }
  function wrapLines(ctx, text, maxW) { var lines = [], line = '', i, ch; for (i = 0; i < text.length; i++) { ch = text.charAt(i); if (ch === '\n') { lines.push(line); line = ''; continue; } if (ctx.measureText(line + ch).width > maxW && line.length) { var sp = line.lastIndexOf(' '); if (sp > 0 && ch !== ' ') { lines.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { lines.push(line); line = (ch === ' ') ? '' : ch; } } else line += ch; } if (line.length) lines.push(line); return lines; }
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
    ctx.fillText('Hongwol Saju · Pagsusuri sa Mukha ng Hayop', 80, 92);
    ctx.fillStyle = '#c9b98f'; ctx.font = '700 28px ' + JP; ctx.textAlign = 'right';
    ctx.fillText('dayluck.net/tl', W - 80, 92);
    ctx.strokeStyle = 'rgba(255,212,121,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(80, 116); ctx.lineTo(W - 80, 116); ctx.stroke();

    var px = 80, py = 146, pw = 430, ph = 470;
    ctx.save(); rr(ctx, px, py, pw, ph, 34); ctx.clip(); drawCover(ctx, photoImg, px, py, pw, ph); ctx.restore();
    rr(ctx, px, py, pw, ph, 34); ctx.strokeStyle = '#5b3a41'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9c3ca'; ctx.font = '700 28px ' + JP;
    ctx.fillText('Ang iyong larawan', px + pw / 2, 668);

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
    ctx.fillText('Iyong hayop na laban', cx, 668);

    ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
    var ns = fitFont(ctx, sp.name, '900', 88, JP, 920, 52);
    ctx.font = '900 ' + ns + 'px ' + JP;
    ctx.fillText(sp.name, W / 2, 786);
    ctx.fillStyle = '#ffd479'; ctx.font = '900 42px ' + JP;
    ctx.fillText('Rate ng pag-sync ' + m.sync + '%', W / 2, 842);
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
    ctx.fillText('🔮 Pagbabasa ng mukha sa isang linya', W / 2, gy);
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
    ctx.fillText('Red Snow Moon · dayluck.net/id', W / 2, 1314);
    ctx.fillStyle = '#8b878d'; ctx.font = '400 21px ' + JP;
    ctx.fillText('Animal Face Test at face-reading para sa entertainment', W / 2, 1343);
    return cv;
  }

  function triggerDownload(url, filename) { var a = DOC.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none'; DOC.body.appendChild(a); a.click(); setTimeout(function () { try { DOC.body.removeChild(a); } catch (e) { } }, 800); }

  var state = { url: null, token: 0, last: null, timers: [], mounted: false };

  function flash(btn, msg) { if (!btn) return; var old = btn.getAttribute('data-old') || btn.textContent; btn.setAttribute('data-old', old); btn.textContent = msg; clearTimeout(btn._anT); btn._anT = setTimeout(function () { btn.textContent = old; }, 2400); }
  function fallbackCopy(text) { try { var ta = DOC.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; DOC.body.appendChild(ta); ta.focus(); ta.select(); var ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } DOC.body.removeChild(ta); return ok; } catch (e) { return false; } }
  function copyShare(text, btn) {
    function done(ok) { if (ok) flash(btn, '✅ Kinopya! Idikit ito kahit saan'); else { try { G.prompt('Pindutin nang matagal upang kopyahin ang teksto sa ibaba', text); } catch (e) { } } }
    if (G.navigator && G.navigator.clipboard && G.navigator.clipboard.writeText) G.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  }
  function saveImage(btn) {
    var L = state.last; if (!L) return;
    flash(btn, '🖼 Gumagawa ng card…');
    var img = new Image();
    img.onload = function () {
      try {
        var cv = buildCardCanvas(img, L.m, L.f, L.g);
        var name = 'dayluck-ja-animal-' + L.m.main.id + '.png';
        function go(url, revoke) { triggerDownload(url, name); flash(btn, '✅ Na-save ang resultang card!'); if (revoke) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { } }, 6000); }
        if (cv.toBlob) cv.toBlob(function (blob) { if (blob) go(URL.createObjectURL(blob), true); else { try { go(cv.toDataURL('image/png'), false); } catch (e) { flash(btn, '⚠ Mukhang nakakalito ang pagtitipid. Pindutin nang matagal upang i-save ang imahe'); } } }, 'image/png');
        else go(cv.toDataURL('image/png'), false);
      } catch (e) { flash(btn, '⚠ Hindi ma-save ang larawan'); }
    };
    img.onerror = function () { flash(btn, '⚠ Hindi ma-save ang larawan'); };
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
    if (!okType) { alert('Tanging mga file ng imahe ang maaaring piliin (JPG · PNG · WEBP)'); return; }
    var token = ++state.token; clearTimers();
    if (state.url) { try { URL.revokeObjectURL(state.url); } catch (e) { } state.url = null; }
    var url = URL.createObjectURL(file); state.url = url;
    var img = new Image();
    img.onload = function () { if (token === state.token) startScan(img, url, token); };
    img.onerror = function () { if (token === state.token) alert('Hindi ma-load ang larawan. Mangyaring subukan ang isa pa.'); };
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
    var texts = ['Sinusuri ang mga mata, tabas, vibe at tono...', 'Pagsusuri ng mga mata...', 'Sinusuri ang contour at vibe...', 'Sinusuri ang mga tono...', 'Hinahanap ang iyong pinakamalapit na hayop…'];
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
        if (typeof G.save === 'function') { try { G.save('Pagsusuri sa Mukha ng Hayop', '[' + m.main.name + ']' + m.main.emoji + ' rate ng pag-sync ' + m.sync + '% · ' + g.firstLine); } catch (e) { } }
      } catch (e) {
        if (frame) frame.classList.remove('scanning');
        if (scan) scan.hidden = true;
        if (res) res.innerHTML = '<div class="box"><p>Hindi masuri ang larawan. Mangyaring sumubok ng isa pa.</p></div>';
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
      '<h2>Animal Face Test · Ang hayop na kamukha mo</h2>' +
      '<p class="sub">Sapat na ang isang larawan. Sa labas ng ' + SPECIES.length + ' maingat na piniling mga hayop, masaya naming ipapakita ang pinaka kamukha mo, kasama ang <b>pagbabasa ng mukha</b>.</p>' +
      '<div class="an-privacy">🔒 Ang iyong larawan ay hindi iniimbak o ipinadala sa isang server — ito ay sinusuri lamang sa device na ito.</div>' +
      '<div class="an-drop" id="an-drop">' +
        '<div class="an-drop-idle" id="an-idle">' +
          '<div class="an-drop-icon" aria-hidden="true">🐾</div>' +
          '<b>Mag-drag ng larawan dito, o pindutin ang button sa ibaba</b>' +
          '<p class="sub" style="margin:2px 0 0">Pinakamahusay na gumagana ang isang portrait na nakaharap sa harap · JPG · PNG · WEBP</p>' +
          '<div class="an-pick-row">' +
            '<label class="an-btn primary" for="an-file">🖼 Pumili ng larawan</label>' +
            '<input class="an-input" id="an-file" type="file" accept="image/*">' +
            '<label class="an-btn" for="an-cam">📷 Kunin gamit ang camera</label>' +
            '<input class="an-input" id="an-cam" type="file" accept="image/*" capture="user">' +
          '</div>' +
        '</div>' +
        '<div class="an-preview-wrap" id="an-preview-wrap" hidden>' +
          '<div class="an-photo-frame" id="an-frame"><img id="an-preview" alt="Preview ng napiling larawan"></div>' +
          '<div class="an-scan" id="an-scan" hidden><span id="an-scan-text">Pagsusuri ng mga mata, tabas, vibe at tono...</span><div class="an-scan-bar"><i id="an-scan-fill"></i></div></div>' +
        '</div>' +
      '</div>' +
      '<div id="an-result" aria-live="polite"></div>' +
      '<div class="box"><h3>🔒 Paano pinangangasiwaan ang iyong larawan</h3><p class="sub" style="margin:0">Ang iyong larawan ay pinoproseso lamang sa device na ito bilang isang 64×64 pixel Canvas at hindi kailanman ipapadala sa isang server. Ang larawan ng resulta ng card ay nai-save lamang sa iyong device kapag pinindot mo ang button.</p></div>';
    bind();
  }

  G.DAYLUCK_JA_ANIMAL = { version: '1.0', species: SPECIES, count: SPECIES.length, analyze: extractFeatures, match: matchSpecies, gwan: buildGwan, points: pointBars, shareText: shareText, _state: state };
  if (DOC) { if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', init); else init(); }
})();
