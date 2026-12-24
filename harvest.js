import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math
const {clamp,damp}=T.MathUtils
const V=T.Vector3

// Interlace the horizontal willow rods on alternating sides of each upright.
function basket(){
 const group=new T.Group(),rods=[[],[]]
 const point=(a,r,y)=>new V(.33*r*cos(a),y,.205*r*sin(a))
 for(let i=0;i<32;i++){
  const a=i*PI/16
  const path=new T.LineCurve3(point(a,.71,-.205),point(a,1,.005))
  rods[1].push(new T.TubeGeometry(path,2,.009,5))
 }
 for(let j=0;j<14;j++){
  const rim=j===13||!j
  const points=Array.from({length:96},(_,k)=>{
   const a=2*PI*k/96
   return point(a,.72+.022*j+(rim?0:.036*cos(16*a+j*PI)),(j-13)*.0155)
  })
  rods[rim?1:j%2].push(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),128,rim?.015:.009,6,true))
 }
 rods[1].push(new T.CylinderGeometry(.235,.23,.022,32).scale(1,1,.62).translate(0,-.2,0))
 for(const [i,parts] of rods.entries()){
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({color:i?0xb87a3d:0xe9b567,roughness:.84}))
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
 }
 return group
}

// Ten apples fill the basket. Pairs, gusts and wormy fruit arrive one at a time
// as it fills, a clean run earns a golden apple and the tree ends with a shower.
export function harvest(scene,player,apples,audio,finish){
 // Six apples around the bottom, one in the centre and three on top.
 const slots=Array.from({length:6},(_,i)=>[.167*cos(i*PI/3),-.057,.094*sin(i*PI/3)])
 slots.push([0,-.057,0],[-.126,.049,0],[.126,.049,0],[0,.067,.042])
 const goal=slots.length
 const ui=document.createElement('dialog')
 ui.id='harvest'
 ui.setAttribute('aria-label','Chytání jablek')
 ui.innerHTML=`<div class="goal"><strong>Chyť ${goal} jablek</strong><output></output><small hidden></small></div>
 <button class="quit" aria-label="Zpět na dvůr">×</button>
 <div class="catchHint" role="status"></div>
 <button class="take" hidden>Vzít jablka na cestu　→</button>`
 document.body.append(ui)
 const hint=ui.querySelector('.catchHint'),take=ui.querySelector('.take'),score=ui.querySelector('output'),run=ui.querySelector('small')
 const layer=new T.Group(),bin=basket()
 scene.add(layer)
 player.root.add(bin)
 layer.visible=bin.visible=false
 function grow(kind){
  const apple=apples.makeFruit()
  layer.add(apple)
  const leaf=new T.Mesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:kind==='bad'?0x7c5a2c:0x688439}))
  leaf.scale.set(.02,.012,.046)
  leaf.position.set(-.018,.075,.039)
  leaf.rotation.x=-.37
  apple.add(leaf)
  if(kind!=='good'){
   // The vertex colours are deep red, so strong tints turn them olive or gold.
   apple.material=apple.material.clone()
   if(kind==='gold'){
    apple.material.color.setRGB(1.1,8.5,3)
    apple.material.emissive.setHex(0x6b4300)
   }else{
    apple.material.color.setRGB(.42,3.6,2)
    const hole=new T.Mesh(new T.SphereGeometry(.017,10,8),new T.MeshStandardMaterial({color:0x1d0f06}))
    hole.position.set(-.056,.012,.012);apple.add(hole)
    const worm=new T.Mesh(new T.TorusGeometry(.021,.0075,8,14,PI*1.15),new T.MeshStandardMaterial({color:0xf0dfa0}))
    worm.position.set(-.068,.018,.012);worm.rotation.y=.5;apple.add(worm)
   }
  }
  return apple
 }
 const pool={good:[],bad:[],gold:[]}
 function ripen(kind){
  let o=pool[kind].find(o=>!o.userData.used)
  if(!o)pool[kind].push(o=grow(kind))
  o.userData.used=true
  o.scale.setScalar(kind==='gold'?1.62:1.48);o.rotation.set(0,0,0);o.visible=false
  layer.add(o)
  return o
 }
 function putBack(o){o.visible=o.userData.used=false}
 const halos=[]
 function ringFor(kind){
  let h=halos.find(h=>h.hidden&&!h.busy)
  if(!h){
   h=document.createElement('div');h.setAttribute('aria-hidden','true')
   ui.prepend(h);halos.push(h)
  }
  h.className='halo '+kind;h.busy=true;h.hidden=true
  return h
 }
 const debris=Array.from({length:9},(_,i)=>{
  const o=new T.Mesh(i===0?new T.CylinderGeometry(.006,.011,.24,6):new T.SphereGeometry(1,7,5),
   new T.MeshStandardMaterial({color:[0x714124,0xf2b644,0x93933e,0xc96a23][i%4]}))
  if(i)o.scale.set(.045,.007,.084)
  layer.add(o)
  return o
 })
 const pos=new V(),delta=new V(),pose={basket:true,heading:-PI/2,height:1.04,side:0,look:0}
 const held=new Set()
 let scale,x,target,velocity,age,round,misses,caught,bonus,streak,golds,gust,slow,phase,span=1.82,pointer,food,originalYaw
 let drops=[]
 const speed=()=>Math.min(2.15,span*1.9)
 function updateScore(){
  score.textContent=caught+' / '+goal+(bonus?'　+'+bonus:'')
  run.hidden=streak<3||phase!=='play'
  run.textContent=streak+' v řadě'
 }
 function release(){
  pointer=null
  held.clear()
  target=x
 }
 function close(){
  release()
  layer.visible=bin.visible=false
  player.root.rotation.y=originalYaw
  ui.close()
  clear()
  finish(caught===goal?caught+bonus:0)
 }
 function clear(){
  for(const d of drops){d.halo.hidden=true;d.halo.busy=false}
  drops=[];extras.length=0
  for(const list of Object.values(pool))for(const o of list){layer.add(o);putBack(o)}
 }
 function add(kind,land,wait,duration,drift=0){
  // Start upwind, inside the crown, so that the gust carries it to the spot.
  const from=clamp(land-drift,-span,span)
  drops.push({kind,land,from,wait,duration,age:0,state:'fall',o:ripen(kind),halo:ringFor(kind)})
 }
 // Allow time to react and reach the apple even with the keyboard.
 function reachable(from,seconds){
  const side=from===0?(Math.random()<.5?-1:1):-Math.sign(from)
  const reach=Math.min(span+Math.abs(from),speed()*(seconds-.32))
  const minimum=Math.min(span*.95,Math.max(.7,span*.48))
  return clamp(from+side*T.MathUtils.lerp(Math.min(minimum,reach),reach,.18+.82*Math.random()),-span,span)
 }
 function next(){
  const pace=caught/(goal-1),easy=misses>=2
  const wait=round===0?1.15:.57-.32*pace,duration=1.35-.5*pace+.12*Math.min(misses,3)
  const land=reachable(x,wait+duration)
  gust=caught>=4&&!easy&&Math.random()<.5?(Math.random()<.5?-1:1)*span*(.3+.28*Math.random()):0
  add('good',land,wait,duration,gust)
  const later=(to,slack)=>Math.abs(to-land)/speed()+slack+.09*Math.min(misses,3)
  if(golds<2&&streak>=4*(golds+1)){
   const to=reachable(land,1.3)
   golds++
   add('gold',to,wait+later(to,.06)+duration*.3,duration*.7,gust)
   hint.textContent='Pozor, padá zlaté!'
  }else if(caught>=3&&!easy&&Math.random()<.6){
   // A wormy apple falls beside the good one, or later in a narrow lane.
   let to=land+(land>0?-1:1)*(.48+.25*Math.random())
   const tight=Math.abs(to)>span
   if(tight)to=clamp(land*.6,-span,span)
   add('bad',to,wait+(tight?.8:-.2+.28*Math.random()),duration,gust)
   if(!warned){warned=true;hint.textContent='Tomu červivému uhni!'}
  }else if(caught>=5&&caught<goal-1&&!easy&&Math.random()<.65){
   const to=reachable(land,1.25)
   add('good',to,wait+later(to,.2),duration,gust)
  }
  if(gust&&round%2)hint.textContent='Fouká vítr. Jablka letí stranou!'
  round++
  age=0
  if(round>1)audio.rustle()
  for(const item of debris)item.visible=true
 }
 function shower(){
  phase='shower';age=0;gust=0
  hint.textContent='Jabloň se sype! Chytej, co stihneš!'
  audio.cue('shower','replace')
  audio.rustle()
  let from=x
  for(let i=0;i<9;i++){
   from=clamp(-Math.sign(from||1)*span*(.15+.85*Math.random()),-span,span)
   add('good',from,.7+i*.34,1.08)
  }
 }
 function complete(){
  phase='done'
  hint.textContent=bonus?'Výborně! Košík je plný a '+bonus+(bonus===1?' jablko':bonus<5?' jablka':' jablek')+' navrch.':'Výborně! Košík je plný.'
  take.hidden=false
  updateScore()
  release()
  for(const v of debris)v.visible=false
  audio.cue('tree','then')
 }
 let missIndex=0,visits=0,warned=false,scolded=0
 function open(){
  audio.cue(visits++%2?'faster':'basket','then')
  originalYaw=player.root.rotation.y
  player.root.rotation.y=-PI/2
  x=target=velocity=caught=round=misses=bonus=streak=golds=gust=slow=0
  phase='play';warned=false
  food=null
  pos.set(1.6,0,5)
  layer.visible=bin.visible=true
  clear()
  take.hidden=true
  hint.textContent='Pohybuj košíkem prstem, myší nebo šipkami.'
  updateScore()
  next()
  ui.showModal()
 }
 const move=e=>{
  if(!scale)return
  const r=ui.getBoundingClientRect()
  target=clamp((e.clientX-r.left-r.width/2)/scale,-span,span)
 }
 ui.onpointerdown=e=>{
  if(e.target.closest('button')||pointer!=null||phase==='done')return
  pointer=e.pointerId
  ui.setPointerCapture(pointer)
  move(e)
 }
 ui.onpointermove=e=>{if(pointer===e.pointerId)move(e)}
 ui.onlostpointercapture=()=>{pointer=null}
 const directions=['ArrowLeft','ArrowRight','KeyA','KeyD']
 document.addEventListener('keydown',e=>{
  if(!ui.open||!directions.includes(e.code))return
  e.preventDefault()
  held.add(e.code)
 })
 document.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',release)
 ui.oncancel=e=>{e.preventDefault();close()}
 ui.querySelector('.quit').onclick=take.onclick=close
 // A shallow heap of ten, then a few more tucked between them.
 const heap=[[-.07,.112,-.03],[.07,.112,-.03],[-.19,.03,.05],[.19,.03,.05],[0,.158,.01]]
 function store(o,slot){
  bin.add(o)
  o.scale.setScalar(1.05)
  if(slot){o.position.set(...slot);o.rotation.x=.23*cos(slot[0]*30)}
  else o.visible=false
 }
 // Extra apples rest on whatever is already in the basket.
 const extras=[]
 function settle(){
  const drop=caught<7?.15:caught<10?.05:0
  extras.forEach((o,i)=>{if(heap[i])o.position.y=heap[i][1]-drop})
 }
 function land(d){
  if(d.kind==='bad'){
   streak=0;slow=.75
   d.state='toss';d.age=0;d.side=x>0?-1:1;d.z=x
   audio.packSound('place')
   // Another wormy apple must not cut the line short.
   if(performance.now()>scolded){audio.cue('wormy','replace');scolded=performance.now()+4500}
   hint.textContent='„I červivé je dar Boží. Slepičky se poradují.“'
   updateScore()
   return
  }
  d.state='done'
  if(d.kind==='gold'||phase==='shower'){
   store(d.o,heap[bonus]);extras.push(d.o);bonus++;settle()
   audio.pluck(d.kind==='gold'?12:bonus%8)
   if(d.kind==='gold'){hint.textContent='Zlaté jablko navrch!';if(phase!=='shower')audio.cue('golden','replace')}
   updateScore()
   return
  }
  store(d.o,slots[caught])
  caught++;settle();streak++;misses=0
  audio.packSound('place');audio.pluck(Math.min(streak,10))
  if(caught===goal){
   for(const other of drops)if(other.state==='fall'&&other.kind!=='gold'){other.state='done';other.halo.hidden=true;other.halo.busy=false;putBack(other.o)}
   shower()
  }else{
   if([1,3,5,8,9].includes(caught))audio.cue('apple'+caught)
   else if(caught===6)audio.cue('faster')
   hint.textContent=caught===goal-1?'Ještě jedno!':caught<5?'Skvěle! Sleduj další jablko.':'Teď to bude rychlejší!'
  }
  updateScore()
 }
 function lose(d){
  if(d.kind!=='good'||phase==='shower')return
  misses++;streak=0;updateScore()
  const leaf=debris.some(v=>v.visible&&Math.abs(v.position.z-pos.z)<.32&&Math.abs(v.position.y-pose.height)<.3)
  if(leaf)audio.cue('leaves')
  else if(audio.cue(['missed','hens','more'][missIndex%3]))missIndex++
  hint.textContent='Nevadí, zkus další. Postav košík pod jablko.'
 }
 const top=2.83,reachRim=top-1.025
 function advance(d,dt){
  const o=d.o
  d.age+=dt
  if(d.state==='toss'){
   // Flick the wormy apple aside for the hens.
   const t=d.age
   o.position.set(1.08-.25*t,Math.max(.085,1.12+1.5*t-4.905*t*t),5+d.z+d.side*Math.min(t,.72)*1.1)
   o.rotation.x=t*9
   if(t>=.72&&t-dt<.72){audio.thud(true);food=o.position}
   if(t>1.3){d.state='done';putBack(o);if(food===o.position)food=null}
   return
  }
  const t=d.age-d.wait,u=clamp(t/d.duration,0,1)
  const y=top-reachRim*(Math.max(0,t)/d.duration)**2
  const z=5+T.MathUtils.lerp(d.from,d.land,u*u*(3-2*u))
  if(d.state==='fall'){
   o.visible=d.age>d.wait-.62
   o.position.set(1.08,y,z+.055*sin(d.age*12)*clamp(-t,0,1))
   o.rotation.x=d.kind==='bad'?.3*sin(d.age*5):.21*sin(d.age*8)+Math.max(t,0)*2.1
   // The ring points out where to look, then the eye has to follow the fruit.
   d.halo.hidden=!o.visible||(t>0&&d.kind==='good'&&caught>=3&&misses<2)
   d.halo.style.left=ui.clientWidth/2+(o.position.z-5)*scale+'px'
   d.halo.style.top=ui.clientHeight/2+(1.56-y)*scale+'px'
   if(t<d.duration)return
   d.halo.hidden=true;d.halo.busy=false
   const near=d.kind==='bad'?Math.min(span*.45,.22):Math.min(span*.68,.3+.025*Math.min(3,misses))
   if(Math.abs(pos.z-z)<near){land(d);return}
   lose(d)
   d.state='bounce'
  }
  if(d.state==='bounce'){
   const bounce=t-d.duration*Math.sqrt((top-.085)/reachRim)
   o.position.set(1.08,Math.max(.085,y),5+d.land)
   if(bounce<0)return
   if(!d.hit){d.hit=true;audio.thud(true);if(d.kind!=='gold')food=o.position}
   o.position.y=.085+Math.max(0,bounce*(1.9-4.905*bounce))
   o.position.z+=d.land/span*bounce*.42
   if(bounce>.52){
    if(food===o.position)food=null
    d.state='done';putBack(o)
   }
  }
 }
 function update(dt,cam){
  // Keep the basket inside the frame and leave a playable lane on phones.
  const halfWidth=2.67*Math.tan(cam.fov*PI/360)
  scale=ui.clientHeight/(2*halfWidth)
  span=clamp(halfWidth*cam.aspect-.36,.36,1.82)
  const dir=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))
  if(dir&&phase!=='done')target=x+dir*dt*speed()
  target=clamp(target,-span,span)
  const old=x
  slow=Math.max(0,slow-dt)
  const limit=dt*(slow?1.2:2.35)
  x+=clamp(target-x,-limit,limit)
  velocity=damp(velocity,dt?(x-old)/dt:0,12,dt)
  delta.set(0,0,x-old)
  pos.z=5+x
  pose.side=clamp(velocity*.51,-1,1)
  const watched=drops.find(d=>d.state==='fall'&&d.kind!=='bad')
  pose.look=watched?clamp(watched.land-x,-1,1):0
  pose.height=1.025+.015*cos(age*4)
  age+=dt
  bin.position.set(0,pose.height,.52)
  player.update(pos,delta,dt,true,true,pose)
  cam.position.set(-1.59,1.56,5)
  cam.lookAt(1.6,1.56,5)
  if(phase==='done')return
  for(const d of drops.slice())advance(d,dt)
  const lead=drops.find(d=>d.kind==='good'),length=lead?lead.wait+lead.duration:1.5
  debris.forEach((v,i)=>{
   const u=age/length-i*.063
   v.visible=u>=0&&u<1
   v.position.set(1.23+.6*sin(i*25),3.2-u*3.13,5+(lead?.from??0)+gust*2.2*u+.55*sin(i*3.85)+.32*sin(u*9+i))
   v.rotation.set(u*7+i,.31+i,u*11)
  })
  if(drops.some(d=>d.state==='fall'))return
  if(phase==='shower'){if(!drops.some(d=>d.state==='bounce'))complete();return}
  drops=drops.filter(d=>d.state!=='done')
  next()
 }
 return {open,update,get food(){return food}}
}
