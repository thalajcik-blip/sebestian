// The journal with eight finds, shared by chapters I and II. Each chapter
// brings its own entries: name, hint, story, painting and prompt.
export function journal(audio,year,entries){
 const found=new Set()
 let selected=0,timeout
 const launch=document.createElement('button')
 launch.id='journalButton'
 launch.innerHTML='<kbd>J</kbd>Deník <output></output>'
 const notice=document.createElement('div')
 notice.id='discovery';notice.setAttribute('role','status');notice.hidden=true
 const book=document.createElement('dialog')
 book.id='journal'
 book.setAttribute('aria-label','Šebestiánův deník')
 book.innerHTML='<div class="spread"><section><small>Blažovice　✦　'+year+'</small><h2>Šebestiánův deník</h2><div class="plates"></div><h3></h3><p></p></section><nav><button aria-label="Zavřít deník">×</button><small></small><ol></ol></nav></div>'
 document.body.append(notice,book)
 const el=q=>book.querySelector(q)
 const count=()=>{launch.querySelector('output').textContent=found.size+' / 8'}
 count()
 function select(i){
  selected=i
  const [name,hint,story,art]=entries[i],done=found.has(i)
  // Until its painting arrives, a find of chapter II shows a caption.
  const awaited=done&&!art
  const plate=document.createElement(done&&art?'img':awaited?'div':'span')
  if(awaited){plate.className='awaited';plate.textContent=name}
  else if(done){plate.src='journal-art/'+art+'.webp';plate.alt=name}
  else plate.textContent='?'
  el('.plates').replaceChildren(plate)
  el('h3').textContent=name
  el('p').textContent=done?story:hint
  el('nav small').textContent=found.size===8?'Deník je úplný!':'Nálezy　'+found.size+' / 8'
  el('ol').innerHTML=entries.map(([title],n)=>`<li><button aria-pressed="${n===i}"><i>${found.has(n)?'✓':n+1}</i>${title}</button></li>`).join('')
  el('ol').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{select(n);el('ol').children[n].firstChild.focus({preventScroll:true})})
 }
 function open(){
  if(book.open)return
  notice.hidden=true;select(selected);book.showModal();audio.packSound('paper')
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   book.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }
 el('nav>button').onclick=()=>book.close()
 book.onkeydown=e=>{e.stopPropagation();if(e.code==='KeyJ'&&!e.repeat)book.close()}
 function record(id){
  selected=id;found.add(id);count()
  audio.discovery(true)
  notice.textContent='✦　'+entries[id][0]+'　·　'+(found.size===8?'Deník je úplný!':'Nový zápis v deníku')
  notice.hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>notice.hidden=true,3200)
 }
 return {open,launch,record,found,count,hush(){notice.hidden=true},get visible(){return book.open}}
}
