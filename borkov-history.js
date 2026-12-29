// The history cards of chapter V. So far there are the two that open from its
// closing card, the ones for places in the game are still to come.
import {historyCard} from './history-card.js?stack'

const icons={
 mucenka:'<circle cx="20" cy="20" r="6"/><circle cx="20" cy="20" r="10" stroke-dasharray="1 2"/><path d="M20 14v12M14 20h12M20 10q-3-5 0-8 3 3 0 8M20 30q-3 5 0 8 3-3 0-8M10 20q-5-3-8 0 3 3 8 0M30 20q5-3 8 0-3 3-8 0M13 13Q8 12 7 7q5 1 6 6M27 13q5-1 6-6-5 1-6 6M13 27q-5 1-6 6 5-1 6-6M27 27q5 1 6 6-5-1-6-6"/>',
 marianka:'<path d="M3 19 20 5l17 14M8 16v18h24V16"/><circle cx="20" cy="18" r="3.500"/><path d="M14 34v-6q0-5 6-5t6 5v6M28 34l3-12"/>'
}
const kosmak='Josef Jančík, Na toulkách Božích (Brno, 1941), s. 20–21, podle V. Kosmáka, Obrázky z Kukátka V, s. 165–193'
const cards=[
 {id:'mucenka',title:'Proč se jí říká mučenka?',source:kosmak+' · ceskestavby.cz',
  forKids:'Podívej se na květ zblízka: věnec vláken je jako trnová koruna a tři čnělky jako hřeby. Každý květ vydrží obvykle jen jeden den.',
  context:'Rostlina pochází hlavně z Ameriky a pojmenovali ji misionáři. Latinsky se jmenuje Passiflora, květ utrpení. Podle ní nazval Kosmák celý příběh.'},
 {id:'marianka',title:'Marianka',source:'Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (Olomouc, 2016)',
  forKids:'Šebestiánova sestra Marianka byla tělesně postižená. Mnoho let spolu hospodařili a on se k ní vždycky vracel.',
  context:'Od roku 1832 hospodařili na gruntu spolu. Když Šebestián všechno prodal, Marianna směla v domě zůstat a bratrovi poskytovala přístřeší. Zemřela roku 1854.'}
].map(card=>({...card,triggerKey:card.id}))

// Adds a button for each card to the closing dialog.
export function closing(dialog,onclose){
 const card=historyCard(()=>{},onclose,{cards,icons,period:'Borkov'})
 for(const {id,title} of cards){
  const fact=document.createElement('button')
  fact.className='fact';fact.textContent='Zajímavost · '+title
  fact.onclick=()=>{card.update(id);card.open()}
  dialog.append(fact)
 }
}
