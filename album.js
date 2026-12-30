// The album of memories and the page shown while a memory is being told.
// Chapters I and II share both. A picture is [line, file, title], with a
// fourth true value while the painting is still to come.
import {MathUtils} from 'three'
import {scrollbar} from './scrollbar.js'
import {still,soon} from './pictures.js'

const file=name=>`journal-art/${name.startsWith('evening-')?name:'family-'+name}.jpg`
// The paintings of a memory, for ahead() in pictures.js.
export const paintings=art=>art.filter(([,,,awaited])=>!awaited).map(([,name])=>file(name))
const photo=([,name,title,awaited])=>awaited?`<div class="awaited" role="img" aria-label="${title}"><span>${title}</span></div>`:
 `<img data-file="${file(name)}" width="1200" height="675" alt="${title}">`
// Puts the images fetched ahead in the places marked by photo().
function hang(root){
 for(const place of root.querySelectorAll('img[data-file]')){
  const image=still(place.dataset.file)
  image.width=1200;image.height=675;image.alt=place.alt
  place.replaceWith(image)
 }
}
function illustrated(lines,art){
 return lines.map(([,text],i)=>{
  const picture=art.find(([line])=>line===i)
  const figure=picture?`<figure>${photo(picture)}<figcaption>${picture[2]}</figcaption></figure>`:''
  return figure+'<p>'+text+'</p>'
 }).join('')
}

// pages() returns {year,title,hint,lines,art}, where replaces the line above the
// title for a memory from elsewhere. found(i) tells whether the
// memory has been seen. Until then the page shows only its hint. paths() lists
// where one can go back to from here, as [label, action, current], or nothing.
export function album(touch,pages,found,paths){
 const dialog=document.createElement('dialog')
 dialog.id='familyAlbum'
 dialog.setAttribute('aria-label','Album vzpomínek')
 dialog.innerHTML=`<header><small>Album vzpomínek</small><button aria-label="Zavřít">×</button></header>
 <div class="scroll"><section></section></div><nav><button aria-label="Předchozí strana">←</button><span></span><button aria-label="Další strana">→</button><button>Zpět do hry</button></nav>`
 document.body.append(dialog)
 const section=dialog.querySelector('section')
 const refit=scrollbar(section)
 const [close,prev,next,back]=dialog.querySelectorAll('button')
 // Its buttons come after the others have been looked up.
 const ways=paths&&document.createElement('div')
 if(ways){ways.className='ways';dialog.append(ways)}
 function signposts(){
  const list=paths()
  ways.hidden=!list?.length
  ways.replaceChildren(...(list??[]).map(([label,go,current])=>{
   const b=document.createElement('button');b.textContent=label;b.disabled=!!current
   if(current)b.setAttribute('aria-current','true')
   b.onclick=()=>{dialog.close();go()}
   return b
  }))
 }
 let page=0
 function render(){
  const {year,where=year&&'Blažovice · '+year,title,hint,lines,art}=pages()[page]
  dialog.querySelector('nav span').textContent=(page+1)+' / '+pages().length
  section.innerHTML=(where?'<small>'+where+'</small>':'')+(found(page)?
   '<h2>'+title+'</h2>'+illustrated(lines,art):
   '<h2>'+(year??title)+'</h2><p>'+hint+'</p>')
  hang(section)
  // The pages on both sides, so that turning over never waits.
  const all=pages()
  for(const step of [1,-1]){const i=(page+step+all.length)%all.length;if(found(i))soon(paintings(all[i].art))}
  section.scrollTop=0
  refit()
 }
 function move(step){page=(page+step+pages().length)%pages().length;render()}
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 back.onclick=close.onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='ArrowRight')move(1)
  if(e.code==='ArrowLeft')move(-1)
  const step={ArrowDown:90,ArrowUp:-90,PageDown:.85*section.clientHeight,PageUp:-.85*section.clientHeight}[e.code]
  if(step){e.preventDefault();section.scrollBy({top:step,behavior:e.repeat?'auto':'smooth'})}
  if(e.code==='KeyV'||e.code==='KeyE')dialog.close()
 }
 return {get open(){return dialog.open},show(index){
  if(dialog.open)return
  if(index!==undefined)page=index
  if(ways)signposts()
  render()
  dialog.showModal()
  section.scrollTop=0
  refit()
  if(!touch&&document.pointerLockElement){
   const canvas=document.pointerLockElement
   document.exitPointerLock()
   dialog.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }}
}

export function memoryPage(heading,pictures){
 const page=document.createElement('section')
 page.id='memoryPage'
 page.hidden=true
 page.innerHTML='<small>Album vzpomínek</small><h2>'+heading+'</h2><figure>'+pictures.map(photo).join('')+'</figure><p></p><footer></footer>'
 document.body.append(page)
 const figure=page.querySelector('figure')
 let art=pictures
 hang(figure)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // A story told outside the album brings its own small heading. Paintings of
 // one and the same view are joined: they share a single zoom from the first to
 // the last, so nothing changes its size while one dissolves into the next.
 let joined=false
 function select(title,list,label='Album vzpomínek',together=false){
  joined=together
  if(art===list)return
  art=list
  page.querySelector('small').textContent=label
  page.querySelector('h2').textContent=title
  fill()
 }
 function fill(){figure.innerHTML=art.map(photo).join('');hang(figure);soon(paintings(art))}
 function showPicture(time,lines,endTime){
  const shots=art.map(([line])=>lines[line][0])
  // The album may have borrowed them in the meantime.
  if(figure.childElementCount!==art.length)fill()
  const n=shots.findLastIndex(at=>at<=time)
  const start=shots[n]
  const fade=reduced.matches?1:MathUtils.smoothstep(time,start,start+.75)
  ;[...figure.children].forEach((img,id)=>{
   const active=id===n
   const leaving=id===n-1&&fade<1
   img.hidden=!active&&!leaving
   if(img.hidden)return
   // Keep the lower image opaque throughout the dissolve.
   img.style.opacity=active&&n>0?fade:1
   const end=shots[id+1]??endTime
   const zoom=reduced.matches?0:joined?.06*MathUtils.smoothstep(time,0,endTime):.04*MathUtils.smoothstep(time,shots[id],end)
   img.style.transform='scale('+(1+zoom)+')'
  })
 }
 function show(time,lines,duration){
  showPicture(time,lines,duration)
  const i=lines.findLastIndex(([at])=>at<=time)
  const caption=page.querySelector('p')
  if(caption.textContent!==lines[i][1]){
   caption.textContent=lines[i][1]
   // A memory with several voices names who speaks.
   if(lines[i][2])caption.dataset.speaker=lines[i][2];else delete caption.dataset.speaker
   const first=art[0][0]
   page.querySelector('footer').textContent=(i-first+1)+' / '+(lines.length-first)
  }
 }
 return {select,show,get hidden(){return page.hidden},set hidden(v){page.hidden=v}}
}
