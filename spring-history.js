// Nine history cards of chapter I. As in the farewell, the badge follows the
// place where the player stands and the open card can browse all of them.
import {historyCard} from './history-card.js?stack'

const icons={
 children:'<path d="M4 20 20 6l16 14M8 17v18h24V17"/><circle cx="15" cy="22" r="3"/><circle cx="25" cy="22" r="3"/><path d="M10 34v-3q5-6 10 0 5-6 10 0v3"/>',
 farm:'<path d="M13 36 17 4M27 36 23 4M16 11h8m-9 7h10m-10 7h11m-12 7h12"/>',
 school:'<path d="M5 7h30v20H5zM10 33l4-6m16 6-4-6M11 21l4-9 4 9m-6-3h4M24 13h6m-6 4h6m-6 4h4"/>',
 battle:'<path d="M7 6l24 25M33 6 9 31M5 27l8 8m14 0 8-8M8 31l-4 4m28-4 4 4"/>',
 chasseur:'<path d="M12 30V13q8-9 16 0v17M9 30q11 6 22 0M20 8V3m0 0q6-2 6 4M12 22q8 5 16 0"/><circle cx="20" cy="17" r="3"/>',
 lodgers:'<path d="M4 16h32v5H4zM8 21v14m24-14v14M12 16v-4q5-5 10 0v4M27 5v11m-3-11v4q3 3 6 0V5"/>',
 rosary:'<circle cx="20" cy="15" r="11" stroke-width="3.2" stroke-dasharray=".1 4.83"/><path d="M20 27v10m-3-6h6"/>',
 heritage:'<path d="M7 7h20q5 0 5 5v21H12q-5 0-5-4zM7 29q0-4 5-4h20M19 11v9m-3-6h6"/>',
 rozalie:'<path d="M11 35q0-14 4-18-3-12 5-12t5 12q4 4 4 18zM16 12q4 5 8 0M32 17v18m0-18q0-4 4-2"/>'
}
const both='Josef Jančík, Na toulkách Božích (Brno, 1941) · Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)'
const chronicle='Jana Bártková (2016) podle Kroniky obce Blažovice III · Josef Jančík (1941) podle Kubínkových Dějů'
const cards=[
 {id:'children',title:'Kolik dětí měli Kubínkovi?',source:both,
  forKids:'Představ si dům, ve kterém se narodilo dvanáct dětí! Šebestián byl jedenáctý. Lékaři tehdy neuměli léčit mnoho nemocí, a tak hodně malých dětí nedorostlo. Z Kubínkových dětí se dospělosti dožili tři.',
  context:'Rodiče Tomáš a Anna Kubínkovi hospodařili v domě č. 30. Dospělosti se dožili Šebestián a sestry Veronika a Marianna (u Jančíka Marie). Veronika se provdala do Holubic za Václava Nohela. Matka zemřela roku 1826, otec 1832.'},
 {id:'farm',title:'Co byl půllán?',source:both,
  forKids:'Půllán byla půlka lánu: dům, pole, louky a dobytek. Rodina se z něj uživila, když všichni od rána pracovali. Šebestián uměl orat, sít, mlátit, štěpovat stromy i spravit žebřinu.',
  context:'K domu č. 30 patřila selská, takzvaná rustikální půda. Blažovice předtím patřily dominikánkám od sv. Anny v Brně. Už 20. července 1784 podepsaly jako jedna z prvních obcí na Moravě smlouvu o vyvázání z nevolnictví.'},
 {id:'school',title:'Jak se učilo ve škole?',source:both,
  forKids:'Do školy se chodilo šest let. Učilo se čtení, psaní, počítání a katechismus. Když učitel neměl čas, učili starší žáci ty mladší. Šebestián tak učil celé tři roky!',
  context:'Učitel Adler si přivydělával psaním pro vrchnostenský úřad, který v Blažovicích sídlil. Jančík píše, že Šebestián „jsa po tři léta učitelem jiných, sám sebe nenaučil pravopisu“. V jeho tištěných spisech najdeš třeba „svátý“ místo „svatý“.'},
 {id:'battle',title:'Bitva tří císařů',source:chronicle,
  forKids:'Druhého prosince 1805 se u Slavkova utkali tři císaři: francouzský Napoleon, rakouský František a ruský Alexandr. Bojovalo se i na polích kolem Blažovic. Lidé se schovávali, kde mohli.',
  context:'Blažovičtí přečkali bitvu v panském stavení a v pivovarském sklepě. Kubínek vzpomínal, že stavení „puma neprorazila“. Francouzští kyrysníci pak bydleli v domech až do 12. ledna 1806. Vesnice měla tehdy asi 420 obyvatel.'},
 {id:'chasseur',title:'Kdo byl šašér?',source:chronicle,
  forKids:'Šašér, francouzsky chasseur, byl lehký jezdec. Jezdil napřed a zjišťoval, kde je nepřítel. Proto ho blažovští kluci uviděli dřív než celé vojsko.',
  context:'Blažovická kronika popisuje jezdce „v huňaté medvědici s červenými nárameníky“, který se u rybníka objevil krátce po 18. listopadu 1805. Toho dne vjely do Brna první francouzské hlídky. Malý Šebestián prý doma volal, že se jezdec „podobal smrti“.'},
 {id:'lodgers',title:'Francouzi podruhé',source:chronicle,
  forKids:'Roku 1809 se Francouzi vrátili. Tentokrát se u Blažovic nebojovalo, ale vojáci bydleli přímo v domech a lidé je museli živit. Odešli až na Dušičky.',
  context:'Po příměří ve Znojmě 11. července 1809 se francouzské pluky rozložily kolem Brna. Poslední odtáhly 3. listopadu 1809. Ještě koncem 19. století se o starých lidech říkalo, že „pamatují první i druhé Francouze“. Rýhy na stole jsme pro hru domysleli.'},
 {id:'rosary',title:'Co je živý růženec?',source:'Jana Bártková (2016) podle Kroniky obce Blažovice III · Josef Jančík (1941)',
  forKids:'Celý růženec má patnáct desátků. To je na jednoho člověka hodně! Proto se spojí patnáct lidí. Každý se denně pomodlí jen jeden desátek, a dohromady se tak každý den pomodlí celý růženec.',
  context:'Jednu růži tvořilo 15 lidí. Lístky s tajemstvími se měnily jednou za měsíc a nesměly se tisknout, psaly se ručně. Do Blažovic přišlo bratrstvo ze Zábrdovic. Hned na začátku tu vzniklo 12 růží, tedy 180 členů. Jana Bártková uvádí rok 1844, Jančík 1845. Schůzky byly každou neděli a jednou za měsíc ve škole. Průběh prvního večera jsme pro hru domysleli.'},
 {id:'heritage',title:'Co bylo Dědictví svatojánské?',source:'Josef Jančík, Na toulkách Božích (Brno, 1941)',
  forKids:'Byl to spolek v Praze, který vydával české knížky. Kdo zaplatil podíl, dostával pak pravidelně nové knihy. Šebestián platil podíly i za školy, aby měly děti co číst.',
  context:'Dědictví sv. Jana Nepomuckého vzniklo roku 1830. Šebestián se stal členem roku 1841. Roku 1842 zaplatil po 20 zlatých za obec Blažovice a za školy v Blažovicích, Tvarožné a Horákově. Jančík uvádí čísla podílů 1032 až 1034. Psaní z Prahy jsme pro hru domysleli.'},
 {id:'rozalie',title:'Kdo byla babička Rozálie?',source:'Jana Bártková (2016) podle Kroniky obce Blažovice III',
  forKids:'Rozálie byla stará žebračka. U Kubínků našla střechu nad hlavou a místo u stolu. Šebestián nejraději pomáhal těm, kteří se styděli žebrat.',
  context:'Podle blažovické kroniky zemřela roku 1844 v domě č. 30 žebračka Rozálie Ostřížková ve věku 92 let. U Kubínků zřejmě našla poslední útočiště. Její rozhovory ve hře jsme napsali sami.'}
].map(card=>({...card,triggerKey:card.id}))

export function facts(pos){
 let canvas=null
 const card=historyCard(()=>{
  canvas=document.pointerLockElement
  if(canvas)document.exitPointerLock()
 },()=>canvas?.requestPointerLock?.()?.catch(()=>{}),{cards,icons,period:'Blažovice · 1844'})
 const at=(x,z,r)=>Math.hypot(pos.x-x,pos.z-z)<r
 function topic({inside,meal,joined,sister,evening,rider}){
  if(inside){
   const spots=[
    [0,0,1.3,'children'],
    // Rozálie sits here after lunch until the marks on the table are explored.
    [1.42,-1.12,1.45,meal.done&&!meal.remembered?'rozalie':'lodgers'],
    [2.8,2.19,1.55,meal.done?'rosary':'heritage']
   ].map(([x,z,r,id])=>[Math.hypot(pos.x-x,pos.z-z)/r,id]).filter(([d])=>d<1)
   return spots.sort((a,b)=>a[0]-b[0])[0]?.[1]??null
  }
  if(at(8.8,-9.96,2.4))return evening?'rosary':'school'
  if(joined&&sister())return 'rosary'
  if(at(2.35,11.3,1.7)||at(0,12.2,1.7)||at(1.7,17.6,2))return 'farm'
  if(pos.x>1&&pos.z>29.4)return rider?'chasseur':'battle'
  if(pos.x>1&&pos.z>20.6)return 'battle'
  return null
 }
 return {
  open:card.open,get visible(){return card.visible},
  update(state){card.update(state?topic(state):null)}
 }
}
