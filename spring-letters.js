// Fifteen cards lie on the table. They are sorted into three baskets by hand,
// then Šebestián copies a line of the rosary onto each of them.
import {ahead} from './pictures.js'
const groups=[['Radostný','radostné'],['Bolestný','bolestné'],['Slavný','slavné']]
const mysteries=[
 ['Zvěstování','kterého jsi z Ducha svatého počala'],
 ['Navštívení Alžběty','s kterým jsi Alžbětu navštívila'],
 ['Narození','kterého jsi v Betlémě porodila'],
 ['Obětování v chrámě','kterého jsi v chrámě obětovala'],
 ['Nalezení v chrámě','kterého jsi v chrámě nalezla'],
 ['V zahradě Getsemanské','který se pro nás krví potil'],
 ['Bičování','který byl pro nás bičován'],
 ['Korunování trním','který byl pro nás trním korunován'],
 ['Nesení kříže','který pro nás nesl těžký kříž'],
 ['Ukřižování','který byl pro nás ukřižován'],
 ['Zmrtvýchvstání','který z mrtvých vstal'],
 ['Nanebevstoupení','který na nebe vstoupil'],
 ['Seslání Ducha svatého','který Ducha svatého seslal'],
 ['Nanebevzetí Panny Marie','který tě do nebe vzal'],
 ['Korunování Panny Marie','který tě v nebi korunoval']
]
const order=[3,9,10,6,12,1,7,0,4,14,11,8,2,13,5]
const lineTime=.42

export function letters(refresh,score,audio){
 const board=document.createElement('dialog')
 board.id='mysteries'
 board.setAttribute('aria-labelledby','mysteryTitle')
 board.innerHTML=`
  <header><h2 id="mysteryTitle">Patnáct tajemství</h2><output></output>
   <button class="help">Pomoz mi, Šebestiáne</button><button class="leave" aria-label="Zpět do hry">×</button></header>
  <div class="desk"></div>
  <p role="status"></p>
  <div class="baskets"></div>
  <div class="slips" hidden></div>
  <footer hidden><button>Zpět do hry</button></footer>`
 document.body.append(board)
 const q=s=>board.querySelector(s)
 const desk=q('.desk'),note=q('p'),shelf=q('.baskets'),slips=q('.slips'),total=q('output'),help=q('.help'),foot=q('footer'),back=foot.firstElementChild
 const placed=new Set(),counts=[0,0,0]
 let clip=null,picked=null,drag=null,layer=20,written=-1,wait=0,previous=0
 const src=id=>'journal-art/mysteries/'+(id+1)+'.jpg'
 ahead(mysteries.map((_,id)=>src(id)),3)

 function stop(){
  if(clip)score?.finish()
  clip=null
 }
 function speak(from,to){
  if(clip?.from===from)return
  score?.speak('letters',from,to)
  clip={from,length:to-from}
 }
 function tell(title,text=''){
  note.replaceChildren()
  const strong=document.createElement('strong')
  strong.textContent=title;note.append(strong)
  if(text)note.append(' '+text)
 }
 const idle=()=>tell('Přetáhni lístky do košíků.','Nebo na lístek klepni a pak vyber košík.')

 const cards=order.map((id,slot)=>{
  const b=document.createElement('button')
  b.className='card'
  b.setAttribute('aria-label',mysteries[id][0])
  b.innerHTML='<img alt="" draggable="false">'
  // A stable, slightly careless arrangement.
  b.style.setProperty('--turn',(5*Math.sin(slot*2.7+1)).toFixed(1)+'deg')
  b.style.setProperty('--dx',(4*Math.sin(slot*4.1)).toFixed(0)+'%')
  b.style.setProperty('--dy',(3*Math.cos(slot*3.3)).toFixed(0)+'%')
  desk.append(b)
  const card={id,b,x:0,y:0}
  b.onclick=e=>{if(!e.detail){pick(card);if(picked)shelf.querySelector('button:enabled').focus()}}
  b.onpointerdown=e=>{
   if(e.button||placed.has(id))return
   // A new first press means the previous release never arrived.
   if(e.isPrimary)cancel()
   if(drag)return
   e.preventDefault()
   drag={card,pointer:e.pointerId,x:e.clientX,y:e.clientY,fromX:card.x,fromY:card.y,moved:false,again:picked===card}
   pick(card,true)
   b.style.zIndex=++layer
   // The window listeners below still follow the card if capture is refused.
   try{b.setPointerCapture(e.pointerId)}catch{}
  }
  return card
 })
 addEventListener('pointermove',e=>{
  if(e.pointerId!==drag?.pointer)return
  if(e.pointerType==='mouse'&&!(e.buttons&1)){cancel();return}
  const {card}=drag,dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<8)return
  drag.moved=true
  card.b.classList.add('held')
  move(card,drag.fromX+dx,drag.fromY+dy)
  const over=basketAt(e.clientX,e.clientY)
  baskets.forEach((o,i)=>o.classList.toggle('over',i===over))
 })
 addEventListener('pointerup',e=>{
  if(e.pointerId!==drag?.pointer)return
  const {card,moved,again}=drag,over=basketAt(e.clientX,e.clientY)
  release()
  if(!moved){if(again)pick(null)}
  else if(over>=0)choose(over)
  else settle(card)
 })
 for(const type of ['pointercancel','lostpointercapture'])addEventListener(type,e=>{if(e.pointerId===drag?.pointer)cancel()})
 addEventListener('blur',cancel)
 board.oncontextmenu=e=>e.preventDefault()
 const baskets=groups.map(([label],i)=>{
  const b=document.createElement('button')
  b.className='basket'
  b.innerHTML=`<i></i><svg aria-hidden="true" viewBox="0 0 120 70" preserveAspectRatio="none">
   <path d="M6 14H114L102 64Q101 68 96 68H24Q19 68 18 64Z" fill="#b98044"/>
   <path d="M10 27H110M12 39H108M15 51H105" stroke="#7d4d22" stroke-width="2.6" fill="none"/>
   <path d="M24 14L31 68M42 14L46 68M60 14V68M78 14L74 68M96 14L89 68" stroke="#e0ac68" stroke-width="5" fill="none"/>
   <path d="M3 8H117V20H3Z" fill="var(--ribbon)" stroke="#6d4320" stroke-width="1.5"/>
   <path d="M60 14Q52 2 46 7Q44 14 46 21Q52 25 60 14ZM60 14Q68 2 74 7Q76 14 74 21Q68 25 60 14Z" fill="var(--ribbon)" stroke="#6d4320" stroke-width="1.5"/>
  </svg><strong></strong><span></span>`
  b.querySelector('strong').textContent=label
  b.onclick=()=>{
   if(picked)choose(i)
   else tell('Nejdřív vyber lístek.')
  }
  shelf.append(b)
  return b
 })
 function move(card,x,y){
  card.x=x;card.y=y
  card.b.style.setProperty('--x',x+'px');card.b.style.setProperty('--y',y+'px')
 }
 function release(){
  drag.card.b.classList.remove('held')
  for(const b of baskets)b.classList.remove('over')
  drag=null
 }
 // Put the held card back where it was picked up.
 function cancel(){
  if(!drag)return
  move(drag.card,drag.fromX,drag.fromY);release()
 }
 // Use the number of columns that leaves the largest cards.
 function fit(){
  const w=desk.clientWidth,h=desk.clientHeight-12
  let best={size:0}
  for(let cols=3;cols<=8;cols++){
   const rows=Math.ceil(15/cols),size=Math.min(.95*h/rows,.94*w/cols*4/3)
   if(size>best.size)best={size,cols}
  }
  if(!best.cols)return
  desk.style.setProperty('--cols',best.cols)
  desk.style.setProperty('--size',best.size.toFixed(1)+'px')
 }
 // Cards may be sorted into heaps, but never leave the table.
 function settle(card){
  const r=card.b.getBoundingClientRect(),d=desk.getBoundingClientRect()
  move(card,card.x+Math.max(0,d.left-r.left)-Math.max(0,r.right-d.right),card.y+Math.max(0,d.top-r.top)-Math.max(0,r.bottom-d.bottom))
 }
 function basketAt(x,y){
  return baskets.findIndex(b=>{
   const r=b.getBoundingClientRect()
   return x>=r.left-4&&x<=r.right+4&&y>=r.top-26&&y<=r.bottom+20
  })
 }
 function pick(card,keep=false){
  if(card&&placed.has(card.id))return
  if(card===picked&&!keep)card=null
  picked?.b.classList.remove('picked')
  picked=card
  shelf.classList.toggle('waiting',!!card)
  if(!card){idle();return}
  card.b.classList.add('picked')
  const [name,text]=mysteries[card.id]
  tell(name,'„…'+text+'“')
 }
 function count(){
  baskets.forEach((b,i)=>{
   b.querySelector('span').textContent=counts[i]+' / 5'
   b.setAttribute('aria-label',groups[i][0]+' košík, '+counts[i]+' z 5')
   b.disabled=counts[i]===5
   b.classList.toggle('full',counts[i]===5)
  })
  total.textContent=placed.size+' / 15'
 }
 function choose(i){
  const card=picked,right=Math.floor(card.id/5)
  if(i!==right){
   speak(5.4,10.49)
   baskets[i].classList.remove('wrong');void baskets[i].offsetWidth;baskets[i].classList.add('wrong')
   audio.packSound('place')
   move(card,0,0)
   tell(mysteries[card.id][0]+':','Je to radostné, bolestné, nebo slavné? Zkus jiný košík.')
   return
  }
  if(clip?.from===5.4)stop()
  const r=card.b.getBoundingClientRect(),to=baskets[i].getBoundingClientRect()
  card.b.classList.add('flying')
  move(card,card.x+to.left+to.width/2-r.left-r.width/2,card.y+to.top+to.height*.2-r.top-r.height/2)
  card.b.disabled=true
  placed.add(card.id);counts[i]++
  audio.packSound('paper')
  picked.b.classList.remove('picked');picked=null;shelf.classList.remove('waiting')
  tuck(card.id,i);count()
  tell(mysteries[card.id][0]+' je tajemství '+groups[i][1]+'.',counts[i]===5?groups[i][0]+' košík je plný.':'')
  if(placed.size===15)wait=1.1
  else if(document.activeElement===baskets[i]||document.activeElement===document.body)cards.find(c=>!placed.has(c.id)).b.focus({preventScroll:true})
 }
 // Each sorted picture peeks over the rim of its basket.
 function tuck(id,i){
  const img=new Image(),n=counts[i]-1
  img.alt='';img.src=src(id)
  img.style.setProperty('--n',n)
  img.style.setProperty('--turn',(n-2)*7+'deg')
  baskets[i].querySelector('i').append(img)
 }

 function write(){
  board.classList.add('sorted')
  desk.hidden=shelf.hidden=help.hidden=true
  slips.hidden=false
  slips.innerHTML=groups.map(([label],g)=>'<h3 class="g'+g+'">'+label+'</h3>'+mysteries.slice(g*5,g*5+5).map(([name,text],i)=>
   '<figure class="g'+g+'"><img src="'+src(g*5+i)+'" alt="'+name+'"><figcaption>…'+text+'</figcaption></figure>').join('')).join('')+
   '<svg class="quill" aria-hidden="true" viewBox="0 0 60 60"><path d="M2 58L16 36Q22 10 56 2Q56 34 28 44L18 42Z" fill="#fffaf0" stroke="#71512f" stroke-width="1.5"/><path d="M2 58L44 14" stroke="#71512f" stroke-width="1.6"/></svg>'
  tell('Šebestián přepisuje lístky…','Každý člen růže dostane jeden.')
  written=0;wait=.7
  foot.hidden=false
  back.textContent='Dopsat hned'
  back.focus({preventScroll:true})
 }
 function line(sound){
  const paper=slips.querySelectorAll('figure')[written],quill=slips.querySelector('.quill')
  paper.classList.add('written')
  const text=paper.lastElementChild,r=text.getBoundingClientRect(),s=slips.getBoundingClientRect()
  quill.style.transform='translate('+(r.right-s.left-r.width*.3)+'px,'+(r.bottom-s.top+slips.scrollTop-44)+'px)'
  if(sound)audio.scratch()
  written++
  if(written===15)complete()
 }
 function complete(){
  written=15
  for(const f of slips.querySelectorAll('figure'))f.classList.add('written')
  slips.classList.add('ready')
  speak(10.49,13.636)
  tell('Hotovo.','Teď už jen, aby přišli všichni.')
  back.textContent='Zpět do hry'
 }

 help.onclick=()=>{
  if(placed.size===15)return
  cancel()
  if(!picked)pick(cards.find(c=>!placed.has(c.id)))
  choose(Math.floor(picked.id/5))
 }
 q('.leave').onclick=()=>board.close()
 back.onclick=()=>written<15?complete():board.close()
 board.onkeydown=e=>{
  e.stopPropagation()
  const i=['Digit1','Digit2','Digit3'].indexOf(e.code)
  if(i>=0&&picked&&!drag)choose(i)
 }
 // The first Escape only puts the card down.
 board.oncancel=e=>{cancel();if(picked&&placed.size<15){e.preventDefault();const card=picked;pick(null);card.b.focus({preventScroll:true})}}
 board.onclose=()=>{
  cancel()
  if(picked)pick(null)
  stop();refresh()
 }
 addEventListener('resize',()=>{if(board.open)fit();for(const c of cards)if(!placed.has(c.id))move(c,0,0)})
 return {restore(){for(let i=0;i<15;i++)placed.add(i);written=15},
  get done(){return placed.size===15&&!board.open},get open(){return board.open},
  update(){
   if(clip&&score&&score.voiceTime()>=clip.length)stop()
   const now=performance.now(),dt=Math.min(.1,(now-previous)/1000)
   previous=now
   if(!board.open||placed.size<15||written===15)return
   wait-=dt
   if(wait>0)return
   if(written<0)write()
   else{line(true);wait=lineTime}
  },
  show(){
   for(const c of cards){const img=c.b.firstElementChild;if(!img.getAttribute('src'))img.src=src(c.id)}
   count();idle();board.showModal();fit()
   cards.find(c=>!placed.has(c.id)).b.focus({preventScroll:true})
   if(!placed.size)speak(0,5.4)
   const canvas=document.pointerLockElement
   if(canvas){
    document.exitPointerLock()
    board.addEventListener('close',()=>canvas.requestPointerLock()?.catch(()=>{}),{once:true})
   }
  }}
}
