// Nine history cards of chapter V. The badge follows the place where Šebestián
// stands, and in autumn and winter, when Verunka lies in her bed, what has just
// happened. The open card can browse all of them, the last one belongs to the end.
import {historyCard} from './history-card.js?stack'
import {at,house} from './pastouska.js'
import {inside} from './borkov-room.js'

const icons={
 verunka:'<path d="M12 18q0-12 8-12t8 12M14 14q6 1 9-4 1 4 4 5"/><path d="M14 15v5q0 6 6 6t6-6v-5M17 25v3q-9 2-10 8h26q-1-6-10-8v-3"/><path d="M12 17q-4 6-1 12m17-12q4 6 1 12"/><path d="M17.500 21q2.500 2 5 0"/>',
 pastouska:'<path d="M2 20 8 9h24l6 11zM5 20v14h30V20"/><path d="M10 25h6v5h-6zM13 25v5M23 34v-9h6v9M2 34h36"/><path d="M8 13h24M6 16.500h28"/>',
 veronika:'<path d="M6 7q14 4 28 0v22q-3 6-7 1-3 6-7 1-3 5-7-1-4 5-7-1z"/><path d="M15 16q0-5 5-5t5 5v3q0 6-5 8-5-2-5-8zM17.500 18h1m3 0h1m-4 4h3"/>',
 dedictvi:'<path d="M20 13Q12 8 4 10v21q8-2 16 3 8-5 16-3V10q-8-2-16 3v21"/><path d="M28 16v8m-3-5h6M8 16l7 1m-7 4 7 1"/><path d="M16 5h8M20 2v7"/>',
 cesta:'<path d="M4 8l10-3 12 3 10-3v27l-10 3-12-3-10 3zM14 5v27M26 8v27"/><path d="M8 27q3-6 8-4t6-5 8-5" stroke-dasharray="2 2.500"/><path d="M30 9v6m-2-4h4"/>',
 predcitani:'<path d="M15 21q-6-3-12-1v13q6-2 12 1 6-3 12-1V20q-6-2-12 1v13"/><circle cx="15" cy="10" r="5"/><path d="M31 8q4 4 0 9m3-12q6 7 0 15"/>',
 lucky:'<path d="M20 4q7 0 7 10 0 5 5 21H8q5-16 5-21Q13 4 20 4z"/><path d="M17 13h1.500m3 0H23M20 14v7l-2-2"/><path d="M29 24q5-6 8-5-1 5-7 7M4 12q4-1 5 3-4 1-5-3zM3 24q3-3 5 0-2 3-5 0z"/>',
 mucenka:'<circle cx="20" cy="20" r="6"/><circle cx="20" cy="20" r="10" stroke-dasharray="1 2"/><path d="M20 14v12M14 20h12M20 10q-3-5 0-8 3 3 0 8M20 30q-3 5 0 8 3-3 0-8M10 20q-5-3-8 0 3 3 8 0M30 20q5-3 8 0-3 3-8 0M13 13Q8 12 7 7q5 1 6 6M27 13q5-1 6-6-5 1-6 6M13 27q-5 1-6 6 5-1 6-6M27 27q5 1 6 6-5-1-6-6"/>',
 marianka:'<path d="M3 19 20 5l17 14M8 16v18h24V16"/><circle cx="20" cy="18" r="3.500"/><path d="M14 34v-6q0-5 6-5t6 5v6M28 34l3-12"/>'
}
const bartkova='Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)'
const vyhlidkova='Dana Vyhlídková, Šebestián Kubínek – významný pedagog (Zlín, 2014)'
const kosmak='Josef Jančík, Na toulkách Božích (Brno, 1941), s. 20–21, podle V. Kosmáka, Obrázky z Kukátka V, s. 165–193'
const cards=[
 {id:'verunka',title:'Byla Verunka doopravdy?',source:kosmak+' · '+vyhlidkova,
  forKids:'Příběh o Verunce napsal kněz Václav Kosmák, který Šebestiána osobně znal. Jestli se dívka jmenovala opravdu Verunka, už nezjistíme.',
  context:'Kosmákův příběh se jmenuje „Mučenky“ a dlouhou ukázku z něj přetiskl Josef Jančík roku 1941. Dana Vyhlídková jej označuje za skutečnou událost, jiný doklad ale neznáme. Vesnice se v něm jmenuje Borkov. Divadelní hru o Kubínkovi napsala i Vojtěška Mazálková z Blažovic.'},
 {id:'pastouska',title:'Co byla pastouška?',source:'Daniel Drápala, Pastýři (Masarykova univerzita, Brno)',
  forKids:'Pastouška byl domek, který dala obec pastýři. Když vesnice pastýře neměla, bydleli v něm nejchudší lidé.',
  context:'Obecní pastýři stáli na okraji společnosti a obec jim platila hlavně obilím a jídlem. Slovo pastouška se používalo pro chudé a skromné bydlení vůbec.'},
 {id:'veronika',title:'Veronika a její šátek',source:kosmak,
  forKids:'O ženě, která utřela Ježíši tvář, se v bibli nepíše. Vyprávějí o ní staré legendy a šesté zastavení křížové cesty.',
  context:'U Kosmáka Kubínek vykládá Verunce její jméno skoro stejně: Veronika prý dostala od Pána Krista obraz jeho tváře. „To byl vzácný dar!“'},
 {id:'dedictvi',title:'Co bylo Dědictví sv. Cyrila a Metoděje?',source:bartkova+' · '+vyhlidkova+' · Encyklopedie dějin města Brna',
  forKids:'Byl to moravský spolek, který vydával dobré knihy. Podobný spolek, Dědictví svatého Jana, byl v Praze. Kdo zaplatil, dostával každý rok novou knihu.',
  context:'Dědictví bylo založeno 23. srpna 1850 a vedl je František Sušil. Vklad jednotlivce činil 10 zlatých. Jen za rok 1857 získal Kubínek 519 nových členů a odvedl 3 000 zlatých.'},
 {id:'cesta',title:'Kniha, která přišla později',source:'Emanuel Masák, Dějiny Dědictví sv. Cyrila a Metoděje v Brně · '+kosmak,
  forKids:'V Kosmákově příběhu dostala Verunka skutečnou knihu. Napsal ji kněz Josef Chmelíček, který do Svaté země sám putoval.',
  context:'První díl vyšel v červnu 1865, druhý roku 1867. Skutečné setkání se tedy mohlo stát až potom. Protože se naše hra odehrává dřív, dostane Verunka jinou, vymyšlenou knihu.'},
 {id:'predcitani',title:'Šebestián předčítal už jako kluk',source:bartkova+' · '+vyhlidkova,
  forKids:'Bibli si půjčil od tety Apoleny. A v zimě z ní četl ostatním, zatímco předli.',
  context:'Uvádí to Jana Bártková. Podobně předčítal sousedům František Pospíšil ve Vážanech a z knih od Kubínka tam vznikl základ obecní knihovny. Kubínek celý život nabádal rodiče, aby posílali děti do školy, i když sám litoval, že se nenaučil dobře pravopis.'},
 {id:'lucky',title:'Kdo dračkám sfoukával peří?',source:'Deník.cz podle Josefa Jančáře, Lidová kultura na Moravě',
  forKids:'V zimě se ženy scházely, draly peří a vyprávěly si. Na svatou Lucii se ale nesmělo! Chodily strašidelné Lucky a peří jim sfoukly.',
  context:'Předení a draní peří patřily k dlouhým zimním večerům. Na svátek svaté Lucie, 13. prosince, bylo obojí zakázáno a převlečené Lucky na to dohlížely.'},
 {id:'mucenka',title:'Proč se jí říká mučenka?',source:kosmak+' · ceskestavby.cz',
  forKids:'Podívej se na květ zblízka: věnec vláken je jako trnová koruna a tři čnělky jako hřeby. Každý květ vydrží obvykle jen jeden den.',
  context:'Rostlina pochází hlavně z Ameriky a pojmenovali ji misionáři. Latinsky se jmenuje Passiflora, květ utrpení. Podle ní nazval Kosmák celý příběh.'},
 {id:'marianka',title:'Marianka',source:bartkova,
  forKids:'Šebestiánova sestra Marianka byla tělesně postižená. Mnoho let spolu hospodařili a on se k ní vždycky vracel.',
  context:'Od roku 1832 hospodařili na gruntu spolu. Když Šebestián všechno prodal, Marianna směla v domě zůstat a bratrovi poskytovala přístřeší. Zemřela roku 1854.'}
].map(card=>({...card,triggerKey:card.id}))

// The closing dialog gets a button for the last card, as in the other chapters.
export function facts({play,done,warm,late,dialog,onclose}){
 const {close,pos}=play
 const card=historyCard(()=>document.exitPointerLock?.(),onclose,{cards,icons,period:'Borkov'})
 function topic(){
  if(late.on){
   if(late.outside)return null
   if(late.year==='zima')return done.has('beseda')?'lucky':null
   return done.has('mapa')?'cesta':'predcitani'
  }
  if(!warm.inside)return pos.z<house.front+3.4&&close(...at.door,4.6)?'pastouska':'verunka'
  if(close(...inside.door,1.35))return 'pastouska'
  // The names on the table are those who would like to join it.
  if(done.has('kniha')&&close(...inside.table,1.7))return 'dedictvi'
  // The flower blooms in the window once he is free in the room in spring.
  if(done.has('kcemu')&&close(-.45,2.05,.8))return 'mucenka'
  if(done.has('satek')&&close(...inside.bed,2.1))return 'veronika'
  return null
 }
 const {id,title}=cards.at(-1),fact=document.createElement('button')
 fact.className='fact';fact.textContent='Zajímavost · '+title
 fact.onclick=()=>{card.update(id);card.open()}
 dialog.append(fact)
 return {open:card.open,get visible(){return card.visible},update(on){card.update(on?topic():null)}}
}
