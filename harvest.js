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

export function harvest(scene,player,apples,audio,finish){
 // Six apples around the bottom, one in the centre and three on top.
 const slots=Array.from({length:6},(_,i)=>[.167*cos(i*PI/3),-.057,.094*sin(i*PI/3)])
 slots.push([0,-.057,0],[-.126,.049,0],[.126,.049,0],[0,.067,.042])
 const goal=slots.length
 const ui=document.createElement('dialog')
 ui.id='harvest'
 ui.setAttribute('aria-label','Chytání jablek')
 ui.innerHTML=`<div class="goal"><strong>Chyť ${goal} jablek</strong><output></output></div>
 <div class="halo" aria-hidden="true"></div>
 <button class="quit" aria-label="Zpět na dvůr">×</button>
 <div class="catchHint" role="status"></div>
 <button class="take" hidden>Vzít jablka na cestu　→</button>`
 document.body.append(ui)
 const halo=ui.querySelector('.halo')
 const hint=ui.querySelector('.catchHint'),take=ui.querySelector('.take'),score=ui.querySelector('output')
 const layer=new T.Group(),bin=basket()
 scene.add(layer)
 player.root.add(bin)
 layer.visible=bin.visible=false
 const fruit=Array.from({length:goal},()=>{
  const apple=apples.makeFruit()
  layer.add(apple)
  apple.scale.setScalar(1.48)
  const leaf=new T.Mesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:0x688439}))
  leaf.scale.set(.02,.012,.046)
  leaf.position.set(-.018,.075,.039)
  leaf.rotation.x=-.37
  apple.add(leaf)
  return apple
 })
 const debris=Array.from({length:9},(_,i)=>{
  const o=new T.Mesh(i===0?new T.CylinderGeometry(.006,.011,.24,6):new T.SphereGeometry(1,7,5),
   new T.MeshStandardMaterial({color:[0x714124,0xf2b644,0x93933e,0xc96a23][i%4]}))
  if(i)o.scale.set(.045,.007,.084)
  layer.add(o)
  return o
 })
 const pos=new V(),delta=new V(),pose={basket:true,heading:-PI/2,height:1.04,side:0,look:0}
 const held=new Set()
 let scale,wait,duration,x,target,velocity,age,round,misses,caught,lane,span=1.82,pointer,food,originalYaw
 const speed=()=>Math.min(2.15,span*1.9)
 function updateScore(){
  score.textContent=caught+' / '+goal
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
  finish(caught===goal?caught:0)
 }
 function next(){
  const pace=caught/(goal-1)
  wait=round===0?1.15:.57-.35*pace
  duration=1.35-.39*pace+.12*Math.min(misses,3)
  // Allow time to react and reach the next apple even with the keyboard.
  const side=x===0?(Math.random()<.5?-1:1):-Math.sign(x)
  const reach=Math.min(span+Math.abs(x),speed()*(wait+duration-.32))
  const minimum=Math.min(span*.95,Math.max(.7,span*.48))
  lane=(x+side*T.MathUtils.lerp(minimum,reach,.18+.82*Math.random()))/span
  round++
  halo.hidden=true
  age=0
  if(round>1)audio.rustle()
  for(const item of debris)item.visible=true
 }
 let missIndex=0,visits=0
 function open(){
  audio.cue(visits++%2?'faster':'basket','then')
  originalYaw=player.root.rotation.y
  player.root.rotation.y=-PI/2
  x=target=velocity=caught=round=misses=0
  food=null
  pos.set(1.6,0,5)
  layer.visible=bin.visible=true
  for(const o of fruit){layer.add(o);o.scale.setScalar(1.48);o.visible=false}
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
  if(e.target.closest('button')||pointer!=null||caught===goal)return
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
 function update(dt,cam){
  // Keep the basket inside the frame and leave a playable lane on phones.
  const halfWidth=2.67*Math.tan(cam.fov*PI/360)
  scale=ui.clientHeight/(2*halfWidth)
  span=clamp(halfWidth*cam.aspect-.36,.36,1.82)
  const offset=lane*span
  const dir=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))
  if(dir&&caught<goal)target=x+dir*dt*speed()
  target=clamp(target,-span,span)
  const old=x
  x+=clamp(target-x,-dt*2.35,dt*2.35)
  velocity=damp(velocity,dt?(x-old)/dt:0,12,dt)
  delta.set(0,0,x-old)
  pos.z=5+x
  pose.side=clamp(velocity*.51,-1,1)
  pose.look=caught===goal?0:clamp(offset-x,-1,1)
  pose.height=1.025+.015*cos(age*4)
  age+=dt
  bin.position.set(0,pose.height,.52)
  player.update(pos,delta,dt,true,true,pose)
  cam.position.set(-1.59,1.56,5)
  cam.lookAt(1.6,1.56,5)
  if(caught===goal)return
  // Test the crossing even when the frame lands below the rim.
  const t=age-wait
  const z=5+offset
  const o=fruit[caught]
  const top=2.83
  const h=top-1.025
  const y=top-h*(Math.max(0,t)/duration)**2
  o.visible=true
  o.position.set(1.08,y,z+.055*sin(age*12)*clamp(-t,0,1))
  halo.hidden=t>=duration
  halo.style.left=ui.clientWidth/2+(o.position.z-5)*scale+'px'
  halo.style.top=ui.clientHeight/2+(1.56-y)*scale+'px'
  o.rotation.x=.21*sin(age*8)+Math.max(t,0)*2.1
  debris.forEach((v,i)=>{
   const u=age/(wait+duration)-i*.063
   v.visible=u>=0&&u<1
   v.position.set(1.23+.6*sin(i*25),3.2-u*3.13,z+.55*sin(i*3.85)+.32*sin(u*9+i))
   v.rotation.set(u*7+i,.31+i,u*11)
  })
  if(t>=duration&&t-dt<duration){
   if(Math.abs(pos.z-z)<Math.min(span*.82,.34+.025*Math.min(3,misses))){
    bin.add(o)
    o.position.set(...slots[caught])
    o.scale.setScalar(1.05)
    o.rotation.x=.23*cos(caught*2)
    caught++
    misses=0
    updateScore()
    audio.packSound('place')
    if(caught===goal){
     hint.textContent='Výborně! Košík je plný.'
     take.hidden=false
     release()
     for(const v of debris)v.visible=false
     audio.cue('apple10','replace')
     audio.cue('tree','then')
    }else{
     if([1,3,5,8,9].includes(caught))audio.cue('apple'+caught)
     else if(caught===6)audio.cue('faster')
     hint.textContent=caught===goal-1?'Ještě jedno!':caught<5?'Skvěle! Sleduj další jablko.':'Teď to bude rychlejší!'
     next()
    }
    return
   }
   misses++
   const leaf=debris.some(v=>v.visible&&Math.abs(v.position.z-pos.z)<.32&&Math.abs(v.position.y-pose.height)<.3)
   if(leaf)audio.cue('leaves')
   else if(audio.cue(['missed','hens','more'][missIndex%3]))missIndex++
   hint.textContent='Nevadí, zkus další. Postav košík pod jablko.'
  }
  const bounce=t-duration*Math.sqrt((top-.085)/h)
  if(bounce>=0){
   if(bounce<dt){audio.thud();food=o.position}
   o.position.y=.085+Math.max(0,bounce*(1.9-4.905*bounce))
   o.position.z+=lane*bounce*.42
   if(bounce>.52){
    food=null
    next()
   }
  }
 }
 return {open,update,get food(){return food}}
}
