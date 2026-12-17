const entries=[
 ['Čtyřlístek','Prohledej trávu na dvoře naproti pytli se zrním.','Jeden, dva, tři… a čtvrtý lístek! Ten si vylisuji mezi stránkami pro štěstí.','clover'],
 ['Ptačí hnízdo','Podívej se do větví stromu mezi kapličkou a plotem.','Tři modrá vajíčka v kolébce z proutí. Jen jsem nakoukl a tiše šel dál.','nest'],
 ['Tři motýli','Mezi květy na dvoře i na návsi poletují tři různí motýli.','Babočka, bělásek a modrásek. Sotva jeden složil křídla, druhý už byl ve vzduchu.','butterflies'],
 ['Kocour','Kdo se to vyhřívá uprostřed dvora? Přijdi k němu blíž.','Pohladil jsem našeho kocoura. Vrněl tak, že jsem na chvíli zapomněl na cestu.','cat'],
 ['Ztracený krejcar','U průchodu v plotě se v prachu něco třpytí.','Zvedl jsem z prachu krejcar. Zeptám se sousedů, komu vypadl z kapsy.','coin'],
 ['Ukrytý dopis','Na dvoře prohlédni okna naproti lavičce.','„Milý bratře, ať tě dobrá knížka vždycky dovede k dobrým lidem. Tvá Marianka.“','letter'],
 ['Hřib','Porozhlédni se pod stromem u malovaného domu na návsi.','Hnědý klobouček, silná nožka. Takový pěkný hřib a málem jsem na něj šlápl!','mushroom'],
 ['Stopy v blátě','Za plotem na návsi hledej otisky tlapek. Jdi po nich až ke studni.','Čtyři prstíky a měkký polštářek. Že by se náš mourek v noci toulal po návsi?','tracks']
]
export const species=['Babočka','Bělásek','Modrásek']
export function journal(finish,audio){
 const key='kubinek.blažovice.deník.v1'
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 const found=new Set(entries.map((_,i)=>i).filter(i=>saved?.found?.includes?.(i)))
 const seen=new Set(species.map((_,i)=>i).filter(i=>saved?.seen?.includes?.(i)))
 let tracks=[1,2].includes(saved?.tracks)?saved.tracks:0,selected=[...found].pop()??0,timeout
 const launch=document.createElement('button')
 launch.id='journalButton'
 launch.innerHTML='<svg width="22" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 5Q8 1 1 3V17Q8 15 12 19Q16 15 23 17V3Q16 1 12 5V19"/></svg><kbd>J</kbd>Deník <output></output>'
 document.querySelector('#journey').append(launch)
 const notice=document.createElement('div')
 notice.id='discovery';notice.setAttribute('role','status');notice.hidden=true
 const book=document.createElement('dialog')
 book.id='journal'
 book.setAttribute('aria-label','Šebestiánův cestovní deník')
 book.innerHTML=`<div class="spread"><section><small>Blažovice　✦　1847</small><h2>Cestovní deník</h2><div class="plates"></div><h3></h3><p></p></section><nav><button aria-label="Zavřít deník">×</button><small></small><ol></ol></nav></div>`
 document.body.append(notice,book)
 const el=q=>book.querySelector(q)
 function count(){launch.querySelector('output').textContent=found.size+' / 8'}
 count()
 function select(i){
  selected=i
  const [name,hint,story,art]=entries[i],done=found.has(i)
  const plate=document.createElement(done?'img':'span')
  if(done){
   plate.src='journal-art/'+art+'.png'
   plate.alt=name
  }else plate.textContent='?'
  el('.plates').replaceChildren(plate)
  el('h3').textContent=name
  el('p').textContent=done?story:hint
  if(i===2&&!done)el('p').textContent+=' '+species.map((s,n)=>(seen.has(n)?'✓ ':'○ ')+s).join(' · ')
  if(i===7&&tracks&&!done)el('p').textContent='Pokračuj k další zlaté stopě směrem ke studni.'
  el('nav small').textContent=found.size===8?'Vše objeveno!':'Tajemství　'+found.size+' / 8'
  el('ol').innerHTML=entries.map(([title],n)=>`<li><button aria-pressed="${n===i}"><i>${found.has(n)?'✓':n+1}</i>${title}${n===2?' · '+seen.size+'/3':''}</button></li>`).join('')
  el('ol').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{select(n);el('ol').children[n].firstChild.focus({preventScroll:true})})
 }
 function open(){notice.hidden=true;select(selected);book.showModal();audio.packSound('paper')}
 el('nav>button').onclick=()=>book.close()
 book.onclose=()=>finish(false)
 book.onkeydown=e=>{if(e.code==='KeyJ'&&!e.repeat)book.close()}
 function record(id,kind){
  selected=id
  if(found.has(id)||id===2&&seen.has(kind)||id===7&&kind!==tracks)return
  if(id===2)seen.add(kind)
  if(id===7)tracks++
  const partial=id===2&&seen.size<3||id===7&&tracks<3
  if(!partial)found.add(id)
  try{localStorage.setItem(key,JSON.stringify({found:[...found],seen:[...seen],tracks}))}catch{}
  count()
  audio.discovery(!partial)
  notice.textContent=partial?(id===2?species[kind]+' · '+seen.size+'/3 motýlů':'Stopy · '+tracks+'/3　–　Pokračuj ke studni'):'✦　'+entries[id][0]+'　·　'+(found.size===8?'Deník je úplný!':'Nová ilustrace v deníku')
  notice.hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>notice.hidden=true,3200)
 }
 return {open,launch,record,found,seen,get tracks(){return tracks}}
}
