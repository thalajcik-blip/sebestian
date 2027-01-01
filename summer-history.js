// Nine history cards of chapter II. The badge follows the place where the
// player stands, the open card can browse all of them.
import {historyCard} from './history-card.js?stack'
import {pit} from './summer-road.js'
import {oldCross} from './wayside-cross.js'

const icons={
 carter:'<circle cx="11" cy="28" r="7"/><circle cx="30" cy="29" r="5"/><path d="M11 21v14m-7-7h14m-12-5 10 10m0-10L6 33M3 17h32l-4 6H19M7 17l-2-9m10 9-1-9m9 9V8m9 9 2-9"/>',
 dance:'<path d="M15 31V8l18-4v23M15 14l18-4"/><ellipse cx="10.5" cy="31" rx="4.5" ry="3.5"/><ellipse cx="28.5" cy="27" rx="4.5" ry="3.5"/>',
 fair:'<path d="M20 34C4 24 4 9 13 9q5 0 7 6 2-6 7-6c9 0 9 15-7 25ZM15 18l5 5 5-5M20 9q-4-6 0-6t0 6"/>',
 isidor:'<path d="M4 24h20l10-7M12 24 8 11m16 13-6 9q-6 2-10-3l8-6M4 36h32M29 6v9m-4-6h8"/>',
 spirits:'<path d="M16 4h8v8q6 3 6 10v14H10V22q0-7 6-10zM16 8h8M14 23h12v8H14z"/>',
 pledge:'<path d="M8 4h19l6 6v26H8zM26 4v7h7M13 16h14m-14 6h14m-14 6h7"/>',
 crosses:'<path d="m4 14 9 12m0-12L4 26m11.5-12 9 12m0-12-9 12M27 14l9 12m0-12-9 12M4 33h32"/>',
 oak:'<path d="M20 4v30M11 13h18M4 36q16-5 32 0M7 18v15m-4-10h8m22-5v15m-4-10h8"/>',
 distillery:'<path d="M5 35V17l15-9 15 9v18zM15 35V25h10v10M9 21h5v5H9zm17 0h5v5h-5zM20 8V3h7v3h-7"/>'
}
const cards=[
 {id:'carter',title:'Formanem za války',source:'Josef Jančík, Na toulkách Božích (Brno, 1941)',
  forKids:'Když bylo Šebestiánovi čtrnáct, jejich čeledín musel k vojsku. Šebestián ho nahradil a vozil obilí pro vojáky. Jezdil až do Čech, do Kolína!',
  context:'Roku 1813 se bojovalo proti Napoleonovi u Lipska. Podle Kubínkových Dějů vozil Šebestián s potahem obilí pro vojsko do Mikulova, Jihlavy, Čáslavi a Kolína, „dnem i nocí v podzimní blátivé cestě“. V té době si koupil i dýmku.'},
 {id:'dance',title:'Stárek a muzika',source:'Josef Jančík, Na toulkách Božích (Brno, 1941)',
  forKids:'Stárek vedl chasu na hodech. Staral se o muziku, začínal tanec a nosil klobouk se stuhami. Mladý Šebestián byl stárkem taky!',
  context:'Kosmák zapsal, že Kubínek byl „chasník jako struna, červený jako růže“ a „zpíval a tančíval u muziky až dost — ale vždycky v poctivosti a v pořádku“. Sám Kubínek ve stáří hodnotil své mládí mnohem přísněji.'},
 {id:'fair',title:'Pouť v Tvarožné',source:'Josef Jančík, Na toulkách Božích (Brno, 1941)',
  forKids:'Na pouť se scházeli lidé z celého okolí. Ráno se šlo do kostela, odpoledne byly stánky, perník a muzika. Pro chasu to byl jeden z nejveselejších dnů v roce.',
  context:'V Tvarožné se slavila pouť v neděli po svátku Panny Marie Sněžné (5. srpna). Podle B. Šťastného tam mladý Kubínek prohrál mnoho peněz. Sousedé Putnovi vyprávěli, že to bylo na pouti v Pratci, o svátku Povýšení sv. Kříže 14. září.'},
 {id:'isidor',title:'Proč „jako svatý Isidor“?',source:'Josef Jančík, Na toulkách Božích (Brno, 1941)',
  forKids:'Svatý Isidor byl sedlák ze Španělska, patron rolníků. Vyprávělo se o něm, že když se modlil, andělé za něj orali. Šebestiánovi se smáli, že je jako on.',
  context:'Sám Kubínek píše, že mezi osmnáctým a dvaadvacátým rokem „vybředl z nebezpečenství“. Pak chodil za každého počasí na odpolední požehnání do Tvarožné a jiní mladí šli s ním. Když oral na poli „Zadní čtvrtě“ směrem k Pratci a uslyšel pratecké zvony, nechával prý koně na souvrati a spěchal na mši.'},
 {id:'spirits',title:'Kořalka a palírna',source:'Josef Jančík, Na toulkách Božích (Brno, 1941) · Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)',
  forKids:'Kořalka je pálenka, silný alkohol. Byla levná, a tak ji mnozí pili každý den. Kdo se jí nedokázal vzdát, často přišel o všechno.',
  context:'Panskou palírnu (vinopalnu) postavily v Blažovicích roku 1766 dominikánky. Později ji vrchnost pronajímala. Jančík uvádí, že pro dluhy u palírníka bylo v letech 1808 až 1833 prodáno nebo rozděleno nejméně šest blažovských gruntů. Vrchnostenský úřad o hospodářích napsal, že „mnohý je čtrnáct dní ve vinopalně, nedbá o svůj dům“.'},
 {id:'pledge',title:'Slib střídmosti',source:'Jana Bártková (2016) podle Kroniky obce Blažovice a zápisků A. Štěpánka · Josef Jančík (1941)',
  forKids:'Slib střídmosti znamenal: už nikdy nepít kořalku a ostatní nápoje jen málo. Slibovalo se nahlas v kostele, před Bohem a před sousedy.',
  context:'Roku 1845 začali v Tvarožné kázat proti kořalce farář Ignác Mayer a kaplan Petr Kostrošic. Mnoho farníků slíbilo střídmost. V Blažovicích se přidala skoro celá obec, nejvíc v letech 1845 až 1847. Bratrstvo střídmosti v Tvarožné vzniklo až na Hromnice 1857, se 131 členy.'},
 {id:'crosses',title:'Podpis třemi křížky',source:'Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)',
  forKids:'Mnoho lidí tehdy neumělo psát. Místo jména udělali tři křížky a někdo, kdo psát uměl, k nim připsal jejich jméno.',
  context:'Když Blažovice 20. července 1784 jako jedna z prvních obcí na Moravě podepsaly smlouvu o vyvázání z nevolnictví, podepsali ji úředníci i zástupci půllánů „třemi křížky“. Jana Bártková to uvádí jako doklad tehdejší negramotnosti.'},
 {id:'oak',title:'Tři dubové kříže',source:'Jana Bártková (2016) podle Kroniky obce Blažovice a zápisků A. Štěpánka',
  forKids:'Na památku slibu postavili Blažovičtí kolem obce tři dubové kříže. Kdo šel kolem, vzpomněl si, co slíbil.',
  context:'Jana Bártková píše podle Štěpánkových zápisků, že sliby se skládaly hlavně v letech 1845 až 1847 a „pro jejich připomínku byly v okolí obce umístěny tři dubové kříže“. Kde přesně stály, nevíme. Místa ve hře jsme zvolili sami.'},
 {id:'distillery',title:'Z palírny škola',source:'Jana Bártková (2016) podle Kroniky obce Blažovice a zápisků A. Štěpánka · Josef Jančík (1941)',
  forKids:'Když lidé přestali pít kořalku, palírna neměla komu prodávat a zavřela. Obec pak její budovu koupila a zřídila v ní školu.',
  context:'Podle blažovické kroniky palírna zanikla kolem roku 1860, a to vlivem Kubínkovým. Obec zkrachovalou palírnu koupila roku 1864 pro školu. Časopis katolického duchovenstva psal, že díky jedinému prostému muži „tři vinopalny zcela přestaly“.'}
].map(card=>({...card,triggerKey:card.id}))

export function facts({play,house,done,cast,sisterAt,neighbourAt,onclose}){
 const {close}=play
 const card=historyCard(()=>document.exitPointerLock?.(),()=>onclose(),{cards,icons,period:'Blažovice · 1845'})
 function topic(){
  const {father,boy,chasa,wagonAway}=cast
  if(house.inside)return null
  if(chasa.some(a=>a.near(3.2)))return 'dance'
  if(done.has('marianka')&&close(...sisterAt,2.6))return done.size>1?'pledge':'crosses'
  if(done.has('sousedka')&&close(...neighbourAt,2.4))return 'crosses'
  if(father.near(3.2)||boy.near(2.4)||!wagonAway()&&close(-2.1,-9.2,3))return 'carter'
  if(close(0,-15.9,2.7))return 'spirits'
  if(done.has('deti')&&close(...oldCross,2.8))return 'isidor'
  if(done.has('tesar')&&close(...pit,3.6))return 'oak'
  // The rest of the road leads to the fair.
  if(done.has('chasa')&&play.pos.x>15&&play.pos.z<.6)return 'fair'
  return null
 }
 return {
  open:card.open,get visible(){return card.visible},
  update(on){card.update(on?topic():null)},
  // The last one belongs to the closing narration and opens from its card.
  epilogue(){card.update('distillery');card.open()}
 }
}
