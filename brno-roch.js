// "Obrázky svatého Rocha": five small pictures fell out of the book. The player
// lays them in order and Šebestián says a sentence to each, a quick player cuts
// the last one short. A picked picture is first shown large, because the thumbnails
// hide what tells them apart, such as the cross on his chest.
import {ahead} from './pictures.js'
const pictures=[
 {about:'Mladík rozdává mince před bohatým domem',line:'Roch byl z bohatého domu. Všechno rozdal a šel do světa.',voice:['roch-story',0,4.8,1],file:'journal-art/roch-01-coins.webp'},
 {about:'Poutník u lůžka nemocného',line:'Staral se o nemocné morem, kterých se jiní báli.',voice:['roch-story',4.9,8.7,1.8],file:'journal-art/roch-02-sick.webp'},
 {about:'Pes nese v tlamě chleba',line:'Pak onemocněl sám. A chleba mu nosil pes.',voice:['roch-story',8.85,12.85,5],file:'journal-art/roch-03-dog.webp'},
 {about:'Poutník za mřížemi',line:'Když se vrátil domů, nikdo ho nepoznal. Zavřeli ho jako vyzvědače.',voice:['roch-story',12.92,17.95,.5],file:'journal-art/roch-04-prison.webp'},
 {about:'Světlo v cele, na prsou křížek',line:'Až když v žaláři zemřel, poznali ho podle křížku na prsou.',voice:['roch-story',18.05,22.35,4.4],file:'journal-art/roch-05-cross.webp'}
]
const large=p=>p.file.replace('.webp','-large.webp')
// Never in the right order from the start.
const order=[2,4,0,3,1]
export function rochDialog(touch,audio){
 const ui=document.createElement('dialog');ui.id='roch';ui.setAttribute('aria-labelledby','rochTitle')
 ui.innerHTML=`<h2 id="rochTitle">Obrázky svatého Rocha</h2><p role="status"></p><ol>${pictures.map((_,i)=>`<li><i>${i+1}</i></li>`).join('')}</ol><div class="loose"></div><button class="close" hidden>Pokračovat</button>
  <div class="zoom" hidden><p role="status"></p><div><button class="back"></button><button class="lay"></button></div></div>`
 document.body.append(ui)
 ahead(pictures.map(large),2)
 const status=ui.querySelector('p'),slots=[...ui.querySelectorAll('li')],loose=ui.querySelector('.loose'),close=ui.querySelector('.close')
 const zoom=ui.querySelector('.zoom'),words=zoom.querySelector('p'),back=zoom.querySelector('.back'),lay=zoom.querySelector('.lay')
 // Each large picture has an element of its own. A single one given a new file
 // would go on showing the previous picture until the new one is decoded.
 const images=pictures.map(p=>{const o=new Image(1200,900);o.alt=p.about;o.draggable=false;o.style.backgroundImage=`url(${p.file})`;return o})
 const load=id=>{if(!images[id].src)images[id].src=large(pictures[id])}
 let next=0,done=()=>{},wrong=0,shown=null,timer=0
 const cards=order.map((id,i)=>{
  const b=document.createElement('button'),p=pictures[id];b.className='card';b.dataset.id=id;b.setAttribute('aria-label',p.about)
  b.innerHTML=`<img src="${p.file}" width="480" height="360" alt="" draggable="false">${touch?'':`<kbd>${i+1}</kbd>`}`
  b.onclick=()=>show(b);loose.append(b);return b
 })
 const start='Jak to šlo za sebou? Vyber obrázek, prohlédni si ho a polož na řadu.'
 const others=[ui.querySelector('ol'),loose,close]
 // The large picture grows out of its thumbnail. One that is laid can be seen again.
 function show(b){
  const id=+b.dataset.id,p=pictures[id],laid=b.classList.contains('laid'),r=b.getBoundingClientRect()
  shown=b;zoom.hidden=false;others.forEach(o=>o.inert=true)
  const image=images[id];load(id);zoom.querySelector('img')?.remove();zoom.prepend(image)
  words.textContent=laid?p.line:'';lay.hidden=laid;lay.textContent=`Položit na ${next+1}. místo`;back.textContent=laid?'Zpět':'Vrátit'
  audio.packSound('page');(laid?back:lay).focus({preventScroll:true})
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const q=image.getBoundingClientRect()
  image.animate([{transform:`translate(${r.x+r.width/2-q.x-q.width/2}px,${r.y+r.height/2-q.y-q.height/2}px) scale(${r.width/q.width})`},{transform:'none'}],{duration:260,easing:'ease-out'})
 }
 function hide(){
  if(!shown)return
  clearTimeout(timer);zoom.hidden=true;others.forEach(o=>o.inert=false)
  const b=shown;shown=null
  if(next===5){close.hidden=false;close.focus()}
  else (b.classList.contains('laid')?cards.find(c=>!c.classList.contains('laid')):b).focus({preventScroll:true})
 }
 function put(id,b){
  b.classList.add('laid');slots[next].append(b);status.textContent=pictures[id].line;b.querySelector('kbd')?.remove()
  audio.packSound('page');audio.voices?.say(...pictures[id].voice);wrong=0;next++
 }
 lay.onclick=()=>{
  const b=shown,id=+b.dataset.id
  if(id!==next){
   hide();wrong++;audio.packSound('paper');b.classList.remove('no');void b.offsetWidth;b.classList.add('no')
   status.textContent=wrong<3?'To přišlo až později.':['Začíná to doma, v bohatém domě.','Potom potkal nemocné.','Potom onemocněl sám. Kdo mu pomohl?','Pak se vrátil domů.','Zbývá už jen poslední.'][next];return
  }
  // It stays large while he tells about it.
  put(id,b);words.textContent=pictures[id].line;lay.hidden=true;back.textContent='Dál';back.focus({preventScroll:true})
  const [,from,to]=pictures[id].voice;timer=setTimeout(hide,(to-from+1.2)*1000)
 }
 back.onclick=hide
 zoom.onclick=e=>{if(e.target===zoom)hide()}
 ui.oncancel=e=>e.preventDefault()
 ui.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();hide();return}
  const i=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code.replace('Numpad','Digit'));if(i>=0&&!e.repeat&&!shown)cards[i].click()
 }
 close.onclick=()=>{audio.voices?.stop();ui.close();done()}
 const api={
  // Whoever knows the saints of the column finds the first picture laid.
  ahead:false,
  get open(){return ui.open},onclose(){},
  ask(then){
   images.forEach((_,i)=>load(i));hide();done=then;next=0;wrong=0;close.hidden=true;status.textContent=start
   cards.forEach((c,i)=>{c.classList.remove('laid','no');if(!touch&&!c.querySelector('kbd')){const k=document.createElement('kbd');k.textContent=i+1;c.append(k)}loose.append(c)})
   document.exitPointerLock?.();ui.showModal();audio.packSound('page')
   if(api.ahead){put(0,cards.find(c=>c.dataset.id==='0'));status.textContent='První obrázek už znáš ze sloupu. '+pictures[0].line}
  }
 }
 ui.onclose=()=>api.onclose()
 return api
}
