import {items,cells,size,fits,balance,helpStep} from './packing-board.js'
import {art} from './packing-art.js'
import {spines} from './case-books.js'

// What Šebestián says when he picks each thing up for the first time.
const remarks={
 bible:'„Bible je nejtěžší. S tou je dobré začít.“',
 chapel:'„Křtinská pobožnost. Ta chodí všude se mnou.“',
 tree:'„Dědictví maličkých. To bude pro děti.“',
 song:'„Zpěvník. Se zpěvem cesta líp ubíhá.“',
 saint:'„Obrázky svatých. Vejdou se i do kouta.“',
 bread:'„A chleba. Bez něj se daleko nedojde.“'
}

export function packing(audio,finish){
 const dialog=document.createElement('dialog')
 dialog.id='packing'
 dialog.lang='cs'
 dialog.setAttribute('aria-labelledby','packing-title')
 dialog.innerHTML=`
 <div class="pack-shell">
  <button class="back" aria-label="Zpět na dvůr">×</button>
  <small>◆　 Na cestu　 ◆</small>
  <h2 id="packing-title">Zabal almárku</h2>
  <p class="lead">Drobné knížky už jsou nahoře. Ulož dalších šest věcí tak, aby obě strany vážily stejně.</p>
  <div class="pack-work">
   <div class="pack-left">
    <div class="cupboard">
     <i></i><i></i><i></i><i></i>
     <div class="loaded">${spines(9,3)}${spines(9,17)}</div>
     <div class="shelves"></div>
     <div class="shutter"></div><div class="shutter right"></div><div class="bolt"></div>
    </div>
    <div class="weigh"><div class="beam"><i></i><i></i></div><strong class="pan" aria-label="Levá strana">0</strong><strong class="pan right" aria-label="Pravá strana">0</strong></div>
   </div>
   <div class="pack-right">
    <div class="worktop"></div>
    <div class="selection"><span></span><button class="turn" disabled>↻　Otočit</button></div>
   </div>
  </div>
  <p class="response" role="status"></p>
  <div class="pack-tools"><button class="reset">Začít znovu</button><button class="help">Pomoz mi, Šebestiáne</button></div>
 </div>`
 document.body.append(dialog)
 const el=s=>dialog.querySelector(s),grid=el('.shelves'),tray=el('.worktop'),message=el('.response')
 const board=items.map(()=>null),turns=items.map(()=>false)
 const slots=Array.from({length:16},(_,i)=>{
  const slot=document.createElement('button')
  slot.setAttribute('aria-label','Řada '+(1+(i>>2))+', sloupec '+(1+i%4))
  slot.style.gridArea=(1+(i>>2))+' / '+(1+i%4)
  slot.onclick=()=>{if(selected>=0)place(selected,{x:i%4,y:i>>2,turn:turns[selected]})}
  grid.append(slot)
  return slot
 })
 const pieces=items.map(([name,w,h,id],i)=>{
  const piece=document.createElement('button')
  piece.className='piece '+id
  piece.setAttribute('aria-label',name)
  piece.innerHTML='<span>'+art(id)+'</span>'
  piece.onpointerdown=e=>begin(e,i)
  piece.onclick=e=>{if(e.detail===0&&!e.pointerType)select(i)}
  return piece
 })
 const pans=[...dialog.querySelectorAll('.pan')]
 const known=new Set()
 let selected=-1,drag=null,won=false,lifting=0,advice=0
 // Both the settled load and the one still in the hand tip the same scales.
 function weigh(load){
  const diff=balance(load),sides=[0,0]
  load.forEach((p,i)=>{if(p)sides[p.x<2?0:1]+=items[i][1]*items[i][2]})
  const tilt=Math.max(-8,Math.min(8,diff*1.5))
  el('.weigh').style.setProperty('--tilt',tilt+'deg')
  el('.weigh').style.setProperty('--sink',Math.sin(tilt*Math.PI/180))
  pans.forEach((pan,k)=>{
   pan.textContent=sides[k]
   pan.classList.toggle('full',sides[k]===6)
   pan.classList.toggle('over',sides[k]>6)
  })
  el('.weigh').classList.toggle('even',!diff&&load.some(Boolean))
 }
 function animate(piece,name){
  piece.classList.remove('settled','nope')
  void piece.offsetWidth
  piece.classList.add(name)
 }
 let talking=0
 function remark(i){
  const id=items[i][3]
  if(known.has(id))return ''
  known.add(id)
  if(audio.cue('pack-'+id,'replace'))talking=performance.now()+3500
  return remarks[id]
 }
 function say(text){message.textContent=text}
 function refresh(){
  for(const [i,piece] of pieces.entries()){
   const p=board[i],host=p?grid:tray
   if(piece.parentElement!==host)host.append(piece)
   piece.classList.toggle('chosen',selected===i)
   piece.setAttribute('aria-pressed',String(selected===i))
   piece.classList.toggle('rotated',turns[i])
   piece.style.gridArea=p?(p.y+1)+' / '+(p.x+1)+' / span '+size(i,p.turn)[1]+' / span '+size(i,p.turn)[0]:''
   piece.style.setProperty('--tilt',p?'0deg':[-4,3,-2,-3,4,0][i]+'deg')
  }
  el('.turn').disabled=selected<0||items[selected][1]===items[selected][2]
  el('.selection span').textContent=selected<0?'Uloženo　'+board.filter(Boolean).length+' / 6':items[selected][0]+', váží '+items[selected][1]*items[selected][2]
  weigh(board)
 }
 function blocked(i){
  const [,w,h]=items[i]
  audio.cue(w!==h&&!turns[i]?'turn':'full')
  animate(pieces[i],'nope')
 }
 // Every full cupboard gets lifted once. An uneven load pulls it over.
 function lift(){
  const d=balance(board)
  dialog.style.setProperty('--lean',(d?Math.sign(d)*Math.min(7,2.5+Math.abs(d)):0)+'deg')
  dialog.classList.add('lifting')
  say('„Tak ji zkusíme nadzvednout…“')
  // Let him finish about the thing just put in.
  if(performance.now()>talking)audio.cue('pack-lift','replace')
  audio.packSound('open')
  won=!d
  lifting=setTimeout(()=>{
   lifting=0
   dialog.classList.remove('lifting')
   audio.packSound('case-down')
   if(d){
    audio.cue('balance','then')
    say('Almárka táhne '+(d<0?'doleva':'doprava')+'. Přesuň něco na druhou stranu.')
    return
   }
   audio.cue('packed','then')
   dialog.classList.add('packed')
   say('Výborně! Almárka je vyvážená'+(advice?'':', a to bez jediné rady')+'. Můžeme vyrazit.')
   setTimeout(()=>audio.packSound('case-close'),950)
   setTimeout(()=>{dialog.close();finish(true)},2050)
  },1250)
 }
 function feedback(test=true){
  if(!board.some(Boolean))return say('Přetáhni věc do přihrádky, nebo na věc a pak na místo klepni.')
  const d=balance(board),all=board.every(Boolean)
  if(all&&test)return lift()
  if(d){
   if(board.filter(Boolean).length>=3)audio.cue(d<0?'left':'right')
   say((d<0?'Levá':'Pravá')+' strana je těžší. '+(all?'Přesuň něco na druhou stranu.':''))
  }else{
   audio.cue('even')
   say('Obě strany váží stejně. Ještě něco zbývá na stole.')
  }
 }
 function place(i,p){
  if(won||lifting)return
  if(p&&!fits(board,i,p)){
   blocked(i)
   say('Sem se to nevejde. Zkus jiné místo nebo knihu otoč.')
   return
  }
  board[i]=p
  turns[i]=p?.turn??false
  selected=-1
  audio.packSound('place')
  refresh()
  animate(pieces[i],'settled')
  feedback()
 }
 function rotate(){
  if(selected<0||won||lifting||el('.turn').disabled)return
  const i=selected,p=board[i]
  const turn=!turns[i]
  if(p&&!drag?.moving){
   const q={...p,turn}
   if(!fits(board,i,q))return say('Na otočení tu není místo. Vrať knihu na stůl.')
   board[i]=q
  }
  turns[i]=turn
  refresh()
  if(drag?.moving)preview(drag.x,drag.y)
  audio.packSound('paper')
 }
 function select(i){
  if(won||lifting)return
  if(selected===i){rotate();return}
  selected=i
  refresh()
  const words=board[i]?'':remark(i)
  say(board[i]?'Vyber nové místo nebo klepni na stůl.':words?words+' Klepni na místo v almárce.':'Klepni na místo v almárce. Začni levým horním rohem předmětu.')
 }
 function begin(e,i){
  if(won||lifting||drag||e.button!==0)return
  e.preventDefault()
  const piece=pieces[i]
  piece.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,moving:false,turn:turns[i]}
 }
 function clearMarks(){
  for(const slot of slots)slot.className=''
  tray.classList.remove('returning')
 }
 function preview(x,y){
  clearMarks()
  const {i,ghost}=drag,r=grid.getBoundingClientRect(),s=r.width/4
  const turn=turns[i],[w,h]=size(i,turn)
  const left=x-w*s/2,top=y-h*s/2
  Object.assign(ghost.style,{left:left+'px',top:top+'px',width:w*s+'px',height:h*s+'px'})
  ghost.classList.toggle('rotated',turn)
  // Forgive a slightly crooked hand. The nearest free place next door will do.
  const gx=(left-r.left)/s,gy=(top-r.top)/s
  let q={x:Math.round(gx),y:Math.round(gy),turn}
  if(!fits(board,i,q)){
   let nearest=1.05
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    const other={x,y,turn},d=Math.hypot(x-gx,y-gy)
    if(d<nearest&&fits(board,i,other)){nearest=d;q=other}
   }
  }
  const over=x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom
  const t=tray.getBoundingClientRect()
  drag.returning=board[i]&&x>=t.left&&x<t.right&&y>=t.top&&y<t.bottom
  if(drag.returning)tray.classList.add('returning')
  drag.target=over?q:null
  const valid=over&&fits(board,i,q)
  ghost.classList.toggle('bad',over&&!valid)
  weigh(board.map((p,j)=>j===i?valid?q:drag.returning?null:p:p))
  if(over)for(const [a,b] of cells(i,q)){
   if(a>=0&&a<4&&b>=0&&b<4)slots[b*4+a].className=valid?'good':'bad'
  }
 }
 dialog.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moving){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
   drag.moving=true
   selected=drag.i
   refresh()
   const piece=pieces[selected]
   const ghost=drag.ghost=piece.cloneNode(true)
   ghost.classList.add('flying')
   ghost.removeAttribute('aria-label')
   ghost.setAttribute('aria-hidden','true')
   ghost.tabIndex=-1
   dialog.append(ghost)
   piece.classList.add('held')
   const words=remark(selected)
   if(words)say(words)
   audio.packSound('paper')
  }
  preview(drag.x=e.clientX,drag.y=e.clientY)
 }
 function drop(cancel){
  if(!drag)return
  const {i,ghost,target,moving,returning,turn}=drag
  drag=null
  ghost?.remove()
  pieces[i].classList.remove('held')
  clearMarks()
  if(!moving){if(!cancel)select(i);return}
  if(!cancel&&returning)return place(i,null)
  if(!cancel&&target&&fits(board,i,target))return place(i,target)
  turns[i]=turn
  refresh()
  if(!cancel&&target)blocked(i)
  if(!cancel)say('Zkus volné místo na jedné straně příčky.')
 }
 dialog.onpointerup=e=>{if(e.pointerId===drag?.id)drop(false)}
 dialog.onpointercancel=dialog.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drop(true)}
 tray.onclick=e=>{if(e.target===tray&&board[selected])place(selected,null)}
 el('.turn').onclick=rotate
 el('.reset').onclick=()=>{
  if(won||lifting||drag)return
  audio.stopCues()
  board.fill(null);turns.fill(false);selected=-1;advice=0
  refresh();feedback()
 }
 el('.help').onclick=()=>{
  if(won||lifting||drag)return
  const step=helpStep(board,turns)
  if(step){advice++;place(...step)}
 }
 function back(){
  if(won)return
  drop(true)
  clearTimeout(lifting)
  lifting=0
  dialog.classList.remove('lifting')
  dialog.close()
  finish(false)
 }
 el('.back').onclick=back
 dialog.oncancel=e=>{e.preventDefault();back()}
 dialog.onkeydown=e=>{
  if((e.code==='KeyR'||e.code==='Space')&&selected>=0){
   e.preventDefault()
   if(!e.repeat)rotate()
  }
 }
 return ()=>{
  selected=-1
  audio.cue('fit','replace')
  refresh();feedback(false)
  dialog.showModal()
  audio.packSound('case-open')
 }
}
