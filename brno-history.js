// Nine history cards of chapter IV. The badge follows the place where the
// player stands, the open card can browse all of them.
import {historyCard} from './history-card.js?stack'
import {columnAt} from './brno-square.js'
import {seats} from './brno-prisoners.js'

const icons={
 pesina:'<path d="M20 11Q12 6 4 8v20q8-2 16 3 8-5 16-3V8q-8-2-16 3v20"/><path d="M12 13v9m-3-6h6m9-1 6-1m-6 6 6-1M10 36h20"/>',
 church:'<path d="M6 36V22h20v14M6 22l3-6h14l3 6M26 36V13h9v23M25 13q1-3 3-4 0-4 2.5-6 2.500 2 2.500 6 2 1 3 4z"/><rect x="11" y="28" width="7" height="8"/><path d="M12.500 31h4m-4 2.500h4"/>',
 column:'<path d="M8 36h24M11 36v-5h18v5M14 31v-6h12v6M18 25V12h4v13M16 12h8"/><circle cx="20" cy="6.500" r="3"/><path d="M20 1v1m5 4.500h1.500M14 6.500h-1.500"/>',
 accordion:'<path d="M4 10h7v20H4zM29 10h7v20h-7zM11 12h18v16H11zM15 10v20M20 10v20M25 10v20M7 15h1m-1 5h1m-1 5h1"/>',
 jail:'<path d="M7 36V16Q20 0 33 16v20zM13 36V17m7 19V11m7 25V17M7 24h26"/>',
 squares:'<path d="M4 34h13V20L10.500 13 4 20zM23 34h13V20l-6.500-7-6.500 7zM8 34v-7h5v7m14 0v-7h5v7M17 6q3-4 6 0 0 3-3 4v2"/>',
 roch:'<path d="M9 4v32M9 7q5 0 5 4t-5 4"/><path d="M16 34v-8l-2-6 5-3 3 5h9l4-5 2 2-3 6v9m-4 0v-7H20v7"/><path d="M12 24h3m-1.500-1.500v3"/>',
 back:'<path d="M5 13h22q8 0 8 8t-8 8H11m7-7-7 7 7 7M11 7 5 13l6 6"/>',
 question:'<path d="M12 13q0-9 8.500-9T29 12q0 5-5 8-3.500 2-3.500 6M20.500 32v2"/><path d="M4 38h33"/>'
}
const jancik='Josef Jančík, Na toulkách Božích (Brno, 1941)',bartkova='Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)',kosmak='Václav Kosmák, Kukátka čili Život v obrazích (Brno, 1876), č. 38 „Kubínek“'
const cards=[
 {id:'pesina',title:'Kdo byl kanovník Pešina?',source:bartkova,
  forKids:'Václav Pešina vedl v Praze spolek, který vydával levné české knihy. Říkalo se mu Dědictví svatojánské. Kdo jednou zaplatil, dostával každý rok nové.',
  context:'Kubínek byl členem Dědictví sv. Jana Nepomuckého od roku 1841. Získal pro ně přes 3 000 členů a odvedl přes 50 000 zlatých. Za to byl jmenován „zakladatelem zásluhami“. Kromě něho se té cti dostalo jen Pešinovi.'},
 {id:'church',title:'Kostel, který nebyl kostelem',source:'Archaia Brno',
  forKids:'Uprostřed náměstí stál kostel svatého Mikuláše. Mše se v něm ale už dávno nesloužily. Vojáci tam měli sklad!',
  context:'Kostel byl odsvěcen za Josefa II., hodiny a zvony se prodaly a od roku 1787 sloužil armádě. Barokní báň zmizela z věže roku 1863 a v letech 1869–1870 byl celý kostel zbořen. Dnes tam lidé chodí přes náměstí Svobody.'},
 {id:'column',title:'Sloup, který tam stojí dodnes',source:'Archaia Brno · turistika.cz',
  forKids:'Kostel, váha i strážnice zmizely. Mariánský sloup ale stojí v Brně dodnes. Můžeš se k němu jít podívat!',
  context:'Barokní morový sloup je z konce 17. století. Lidé takové sloupy stavěli jako poděkování za konec moru. Proto jsou na něm Rozálie, Šebestián a Roch, svatí, které prosili o ochranu před nákazou.'},
 {id:'accordion',title:'Harmonika bez not',source:kosmak+' · '+jancik,
  forKids:'Šebestián se nikdy neučil hrát a noty neznal. Hrál a zpíval, jak ho napadlo.',
  context:'Když mu to kdosi vytkl, odpověděl, že ani král David nehrál na harfu z not: „hrál jen, jak mu Pán Bůh vnuknul, a zalíbil se mu“. Kosmák ho jako chlapec slyšel zpívat „brzo vysokým fistulovým hlasem, brzo zase hluboko“. František Liška, znalec hudby, přiznal, že se mu to velice líbilo.'},
 {id:'jail',title:'Co je to šatlava?',source:bartkova,
  forKids:'Šatlava je staré slovo pro městské vězení. Zavírali tam lidi za rvačku, krádež nebo za to, že neposlechli.',
  context:'O Kubínkově noci v brněnské šatlavě psal Jan Soukop v časopise Obzor roku 1889. Den ani místo šatlavy neuvádí, 16. srpen jsme vybrali my. Ve hře jsme ji umístili do městské strážnice, která stála vedle kostela.'},
 {id:'squares',title:'Velké náměstí, nebo Zelný trh?',source:bartkova,
  forKids:'Dva lidé vyprávěli stejný příběh, a každý trochu jinak. I tak vznikají dějiny!',
  context:'Podle Soukopa klečel Kubínek u sochy Panny Marie na Velkém náměstí. František Liška roku 1883 tvrdil, že to bylo na Zelném trhu u Nejsvětější Trojice. Lidé se prý divili zpěvu, „který se střídal, jako by jednou ženská, podruhé mužský zpíval“.'},
 {id:'roch',title:'Svatý Roch a pes',source:'Catholic Encyclopedia',
  forKids:'Svatého Rocha poznáš snadno: má poutnickou hůl a u nohou psa s chlebem.',
  context:'Roch se podle legendy narodil v Montpellier ve Francii s červeným křížkem na prsou. Pomáhal nemocným morem. Doma ho zavřeli jako vyzvědače a po pěti letech ve vězení zemřel. Svátek má 16. srpna.'},
 {id:'back',title:'Postrkem domů a zpátky',source:jancik,
  forKids:'Jednou poslali strážníci Šebestiána z Brna domů. Než se nadáli, byl zpátky!',
  context:'Jančík vypráví, že Kubínka na cestě na schůzi Katolické jednoty poslala policie „postrkem“ do Blažovic. Schůze sotva začala, a on přiběhl celý zpocený. V Brně byl prý dřív než ten, kdo ho doprovázel.'},
 {id:'question',title:'Nač tu sochu máte?',source:bartkova,
  forKids:'Jedna otázka stačila a páni ve Vyškově už nevěděli, co říct. Co bys odpověděl ty?',
  context:'Jana Bártková uvádí, že Kubínka zatkli v Brně, ve Vyškově a v Dolních Kounicích. Brněnská policie mu nakonec veřejné pobožnosti zakázala. Sochy přitom na náměstích stály dávno před ním.'}
].map(card=>({...card,triggerKey:card.id}))

export function facts({play,done,inside,onclose}){
 const {close,pos}=play
 const card=historyCard(()=>document.exitPointerLock?.(),()=>onclose(),{cards,icons,period:'Brno · 1850'})
 function topic(){
  if(inside())return done.has('roch')&&close(seats.vincek[0],-.6,1.6)?'roch':'jail'
  if(close(...columnAt,6))return done.has('sbohem')?'squares':done.has('zpev')?'accordion':'column'
  if(close(-6.95,0,2.8))return 'church'
  if(pos.x>19&&pos.z>-5&&pos.z<3)return 'pesina'
  return null
 }
 return {open:card.open,get visible(){return card.visible},
  update(on){card.update(on?topic():null)},
  // The last two belong to the end and open from its card.
  epilogue(){card.update('back');card.open()}}
}
