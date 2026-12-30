// The journal with eight finds, shared by chapters I, II, IV and V. Each chapter
// brings its own entries: name, hint, story, painting and prompt. In chapter V a
// sixth value names the handwriting of the entry, own() whose turn it is to write.
import {ahead} from './pictures.js'
import {journalNote} from './journal-note.js'

export function journal(audio,year,entries,place='Blažovice'){
 const found=new Set(),fresh=new Set()
 let selected=0
 const launch=document.createElement('button')
 launch.id='journalButton'
 launch.innerHTML='<kbd>J</kbd>Deník <output></output>'
 const notice=document.createElement('div')
 notice.id='discovery';notice.setAttribute('role','status');notice.hidden=true
 const book=document.createElement('dialog')
 book.id='journal'
 book.setAttribute('aria-label','Šebestiánův deník')
 book.innerHTML='<div class="spread"><section><small>'+place+(year?'　✦　'+year:'')+'</small><h2>Šebestiánův deník</h2><div class="plates"></div><h3></h3><p></p></section><nav><button aria-label="Zavřít deník">×</button><small></small><ol></ol></nav></div>'
 document.body.append(notice,book)
 ahead(entries.filter(([,,,art])=>art).map(([,,,art])=>'journal-art/'+art+'.webp'),2)
 const note=journalNote(notice,launch,audio)
 const el=q=>book.querySelector(q)
 const count=()=>{launch.querySelector('output').textContent=found.size+' / 8'}
 count()
 function select(i){
  selected=i
  const [name,hint,story,art,,script]=entries[i],done=found.has(i)
  // Until its painting arrives, a find of chapter II shows a caption.
  const awaited=done&&!art
  const plate=document.createElement(done&&art?'img':awaited?'div':'span')
  if(awaited){plate.className='awaited';plate.textContent=name}
  else if(done){plate.src='journal-art/'+art+'.webp';plate.alt=name}
  else plate.textContent='?'
  // The first look at a new find lets its picture soak into the paper.
  if(fresh.delete(i))plate.classList.add('fresh')
  el('.plates').replaceChildren(plate)
  el('h3').textContent=name
  el('p').textContent=done?story:hint
  if(script)el('p').className=done?script:''
  el('nav small').textContent=found.size===8?'Deník je úplný!':'Nálezy　'+found.size+' / 8'
  el('ol').innerHTML=entries.map(([title],n)=>`<li><button aria-pressed="${n===i}"><i>${found.has(n)?'✓':n+1}</i>${title}</button></li>`).join('')
  el('ol').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{select(n);el('ol').children[n].firstChild.focus({preventScroll:true})})
 }
 function open(){
  if(book.open)return
  note.clear();select(selected);book.showModal();audio.packSound('page')
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   book.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }
 el('nav>button').onclick=()=>book.close()
 book.onkeydown=e=>{e.stopPropagation();if(e.code==='KeyJ'&&!e.repeat)book.close()}
 function record(id){
  const [name,,,art]=entries[id]
  selected=id;found.add(id);fresh.add(id)
  note.show({name,picture:art&&'journal-art/'+art+'.webp',whole:found.size===8,count})
 }
 function own(title,script){
  book.setAttribute('aria-label',title);el('h2').textContent=title;el('h2').className=script
 }
 return {open,own,launch,record,found,count,hush:note.clear,get visible(){return book.open}}
}
