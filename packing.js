import {items,cells,size,fits,balance,helpStep} from './packing-board.js'
import {art} from './packing-art.js'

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
  <p class="lead">Ulož všech šest věcí tak, aby obě strany vážily stejně.</p>
  <div class="pack-work">
   <div class="pack-left">
    <div class="cupboard">
     <i></i><i></i><i></i><i></i>
     <div class="shelves"></div>
     <div class="shutter"></div><div class="shutter right"></div><div class="bolt"></div>
    </div>
    <div class="weigh"><div class="beam"><i></i><i></i></div></div>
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
 let selected=-1,drag=null,won=false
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
  el('.selection span').textContent=selected<0?'Uloženo　'+board.filter(Boolean).length+' / 6':items[selected][0]
  const diff=balance(board)
  el('.beam').style.transform='rotate('+diff*1.35+'deg)'
  el('.weigh').classList.toggle('even',!diff&&board.some(Boolean))
 }
 function blocked(i){
  const [,w,h]=items[i]
  audio.cue(w!==h&&!turns[i]?'turn':'full')
 }
 function feedback(){
  if(!board.some(Boolean))return say('Přetáhni věc do přihrádky, nebo na věc a pak na místo klepni.')
  const d=balance(board)
  if(!d&&board.every(Boolean)){
   won=true
   audio.cue('packed','replace')
   dialog.classList.add('packed')
   say('Výborně! Almárka je vyvážená. Můžeme vyrazit.')
   setTimeout(()=>audio.packSound('close'),950)
   setTimeout(()=>{dialog.close();finish(true)},1650)
  }else if(d){
   if(board.every(Boolean))audio.cue('balance')
   else if(board.filter(Boolean).length>=3)audio.cue(d<0?'left':'right')
   say((d<0?'Levá':'Pravá')+' strana je těžší. '+(board.every(Boolean)?'Přesuň něco na druhou stranu.':''))
  }else{
   audio.cue('even')
   say('Obě strany váží stejně. Ještě něco zbývá na stole.')
  }
 }
 function place(i,p){
  if(won)return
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
  feedback()
 }
 function rotate(){
  if(selected<0||won||el('.turn').disabled)return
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
  if(won)return
  if(selected===i){rotate();return}
  selected=i
  refresh()
  say(board[i]?'Vyber nové místo nebo klepni na stůl.':'Klepni na místo v almárce. Začni levým horním rohem předmětu.')
 }
 function begin(e,i){
  if(won||drag||e.button!==0)return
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
  const q={x:Math.round((left-r.left)/s),y:Math.round((top-r.top)/s),turn}
  const over=x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom
  const t=tray.getBoundingClientRect()
  drag.returning=board[i]&&x>=t.left&&x<t.right&&y>=t.top&&y<t.bottom
  if(drag.returning)tray.classList.add('returning')
  drag.target=over?q:null
  const valid=over&&fits(board,i,q)
  ghost.classList.toggle('bad',over&&!valid)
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
  if(won||drag)return
  audio.stopCues()
  board.fill(null);turns.fill(false);selected=-1
  refresh();feedback()
 }
 el('.help').onclick=()=>{
  if(won||drag)return
  const step=helpStep(board,turns)
  if(step)place(...step)
 }
 function back(){
  if(won)return
  drop(true)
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
  refresh();feedback()
  dialog.showModal()
  audio.packSound('open')
 }
}
