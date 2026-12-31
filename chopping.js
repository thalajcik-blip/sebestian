import * as T from 'three'
import {blockX,blockZ,blockDistance} from './woodpile.js?axe'

const {PI,sin,cos}=Math
const {smoothstep,clamp}=T.MathUtils
const goal=5, top=.563, height=.32, radius=.112
const markers=[.5,.34,.68,.44,.61]
// The heart of the green field splits clean, its rim leaves the axe stuck.
const heart=.3, firm=.7, taps=3, knotty=3
const angle=2.48, lift=.359

function mesh(parent,geometry,material){
 const part=new T.Mesh(geometry,material)
 part.castShadow=part.receiveShadow=true
 parent.add(part)
 return part
}

// Both semicylinders have matching end grain and a pale, newly split face.
function billet(cut,wood,skin){
 const half=new T.Group()
 const bark=new T.MeshStandardMaterial({color:skin,map:wood.map,roughness:.96})
 const shell=new T.CylinderGeometry(radius,radius,height,40,4,false,0,PI)
 const p=shell.attributes.position
 for(let i=0;i<p.count;i++){
  const a=Math.atan2(p.getX(i),p.getZ(i))
  const k=1+.026*sin(21*a)+.019*sin(39*a+p.getY(i))
  p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
 }
 shell.computeVertexNormals()
 mesh(half,shell,[bark,cut,cut])
 const canvas=document.createElement('canvas')
 canvas.width=256
 canvas.height=384
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#edbd84'
 ctx.fillRect(0,0,256,384)
 for(let i=0;i<320;i++){
  const start=(i*173)%266-5
  const y=192+260*sin(i*7)
  ctx.strokeStyle=i%4?'#71360732':'#fffad36e'
  ctx.lineWidth=.5+(i%7)*.4
  ctx.beginPath()
  ctx.moveTo(start,y)
  ctx.bezierCurveTo(start-7,y+80,start+8,y+160,start+3,y+280)
  ctx.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const grain=new T.MeshStandardMaterial({map,roughness:.92,bumpMap:map,bumpScale:.009})
 mesh(half,new T.PlaneGeometry(radius*2,height).rotateY(-PI/2),grain)
 return half
}

// Shared by chapters III and V. at is the block, turn the way the player faces
// it, quiet leaves out the recorded remarks, skin is the colour of the bark and warmth names who will be warm.
export function chopping(scene,{tool,cut,wood},player,audio,finish,{at:[x,z]=[blockX,blockZ],turn=0,quiet=false,skin=0xa7774e,warmth='Marianka'}={}){
 const cue=quiet?()=>false:(...a)=>audio.cue(...a)
 const ui=document.createElement('dialog')
 ui.id='chopping'
 ui.setAttribute('aria-label','Naštípat dříví')
 ui.innerHTML=`<header>Naštípat dříví <span class="cuts" aria-hidden="true">${'<i></i>'.repeat(goal)}</span><output></output></header>
 <button class="leave" aria-label="Zpět na dvůr">×</button>
 <section>
 <div role="status"></div>
 <div class="track" aria-hidden="true"><span><em></em></span><i></i></div>
 <div class="wedge" hidden aria-hidden="true"><span></span>${'<i></i>'.repeat(taps)}</div>
 <button class="strike" autofocus>Seknout</button>
 </section>`
 document.body.append(ui)
 const score=ui.querySelector('output'),hint=ui.querySelector('[role=status]')
 const track=ui.querySelector('.track'),zone=track.querySelector('span'),needle=track.querySelector('i')
 const wedge=ui.querySelector('.wedge'),wedgeTime=wedge.querySelector('span'),blows=[...wedge.querySelectorAll('i')]
 const cuts=[...ui.querySelectorAll('.cuts i')]
 const button=ui.querySelector('.strike')
 const place=new T.Group(),stage=new T.Group(),ground=new T.Group(),pivot=new T.Group(),swing=new T.Group()
 place.position.set(x,0,z)
 place.rotation.y=turn
 scene.add(place)
 place.add(stage,ground)
 stage.position.y=top
 stage.visible=false
 stage.add(pivot)
 pivot.rotation.y=angle
 pivot.add(swing)
 // The edge is the origin of the axe. Rotate about the grip.
 const axe=tool.clone()
 axe.rotation.set(0,0,0)
 axe.position.set(-.61,-.26,0)
 swing.add(axe)
 const half=billet(cut,wood,skin)
 // Clear the steps on one side and the cordwood on the other.
 const landings=[
  [.21,.66,.29],[-.23,-.76,-.38],
  [-.15,.66,-.15],[.55,-.14,.21],
  [.53,.49,-.16],[-.54,-.58,.24],
  [-.47,.60,.29],[.18,-.66,.08],
  [.56,-.44,-1.47],[.54,-.83,-.31]
 ]
 const logs=landings.map(()=>{
  const o=half.clone()
  o.visible=false
  ground.add(o)
  return o
 })
 function fall(index,t){
  const o=logs[index], [dx,dz,twist]=landings[index]
  const start=angle+PI/2+(index%2)*PI
  const flat=index%2===0
  const flight=.475+.012*(index%4)
  const v=clamp(t/flight,0,1),b=Math.max(0,t-flight)
  const slide=1-.12*(1-smoothstep(b,0,.19))
  const tilt=(flat?1:-1)*PI/2*smoothstep(v,0,1)
  const yaw=twist+(Math.abs(dz)<.3?0:PI/2)
  const turn=Math.atan2(sin(yaw-start),cos(yaw-start))
  const out=.13*sin(PI*v)
  const floor=flat ? .004 : radius
  const airtime=flight*v
  const rise=(floor-top-height/2+4.905*flight*flight)/flight
  const y=top+height/2+airtime*(rise-4.905*airtime)
  const bounce=Math.max(0,b*(.84-4.905*b))
  o.position.set(dx*v*slide+cos(start)*out,y+bounce,dz*v*slide-sin(start)*out)
  o.rotation.set(0,start+turn*smoothstep(v,0,1),tilt+.09*sin(b*32)*Math.exp(-b*22),'YXZ')
  if(!flat)o.rotateY(.54*sin(index*1.7)*smoothstep(v,.45,1))
 }
 // Lay the split faces down in four staggered rows under the window.
 const pile=logs.map((o,i)=>{
  const row=i<4?0:i<7?1:i<9?2:3
  const column=i-[0,4,7,9][row]
  const end=new T.Vector3(.08+(column-(3-row)/2)*.228,.004+row*radius,.68+.012*sin(i*7))
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,PI/2,'YXZ'))
  return {end,rotation,from:new T.Vector3(),start:new T.Quaternion()}
 })
 function arrange(elapsed){
  logs.forEach((o,i)=>{
   const {from,start,end,rotation}=pile[i]
   const u=clamp((elapsed-.16*i)/.82,0,1)
   if(!u)return
   const move=smoothstep(u,.2,.81)
   o.position.lerpVectors(from,end,move)
   // Lift clear of the block before carrying each half to the wall.
   const peak=from.z<.4 ? .89 : .51
   o.position.y=T.MathUtils.lerp(from.y,peak,smoothstep(u,0,.39))
    +(end.y-peak)*smoothstep(u,.62,1)
   o.quaternion.slerpQuaternions(start,rotation,smoothstep(u,.1,.78))
  })
 }
 // A dark knot on the bark facing the player marks the stubborn log.
 const knot=new T.Group()
 for(const [size,depth,color] of [[.036,.010,0x5d3a20],[.025,.015,0x2f1a0d],[.011,.019,0x7a4f2b]]){
  const ring=mesh(knot,new T.SphereGeometry(1,20,12),new T.MeshStandardMaterial({color,roughness:1}))
  ring.scale.set(size,size*1.25,depth)
 }
 const chips=Array.from({length:22},(_,i)=>{
  const o=mesh(stage,new T.ConeGeometry(.004+i%3*.002,.03+.008*(i%5),4),wood)
  return o
 })
 let count,misses,phase,time,aim,centre,width,hit,grade,streak,clean,left,limit,hop,done=false,wasVisible
 const target=new T.Vector3()
 const prompt=pos=>blockDistance(pos.x,pos.z)<1.65?'E　·　Naštípat dříví':''
 function prepare(){
  phase='aim'
  time=0
  aim=.02
  centre=markers[count]
  width=.16-.015*count+Math.min(misses,3)*.035
  showZone()
  showWedge(false)
  zone.style.width=width*200+'%'
  track.classList.remove('hit','miss','gold')
  button.textContent='Seknout'
  for(const chip of chips)chip.visible=false
  const pieces=logs.slice(2*count,2*count+2)
  knot.removeFromParent()
  for(const [i,o] of pieces.entries()){
   o.visible=true
   o.position.set(0,top+height/2,0)
   o.rotation.set(0,angle+PI/2+i*PI,0)
  }
  if(count===knotty){
   // The half whose bark faces the camera carries the knot away.
   const a=angle+PI/2+PI,o=pieces[1]
   ground.add(knot)
   knot.position.set(radius*cos(a),top+height*.57,-radius*sin(a))
   knot.rotation.set(0,Math.atan2(cos(a),-sin(a)),0)
   o.attach(knot)
   if(!misses)hint.textContent='Hrčaté poleno! Pole se hýbe.'
  }
  swing.rotation.z=-lift
  swing.position.set(.61,height+.26,0)
  needle.style.left='2%'
 }
 function showZone(){zone.style.left=(centre-width)*100+'%'}
 function showWedge(on){
  wedge.hidden=!on
  track.hidden=on
  blows.forEach((o,i)=>o.classList.toggle('done',i<taps-left))
 }
 // Prise the halves apart a little more with every blow.
 function crack(k,y){
  logs.slice(2*count,2*count+2).forEach((o,i)=>{
   const a=angle+PI/2+i*PI,gap=.0075*k
   o.position.set(cos(a)*gap,top+height/2+y,-sin(a)*gap)
  })
  swing.position.y=height+.26+y
 }
 function split(){
  phase='impact'
  time=0
  hit=true
  showWedge(false)
  button.textContent='Seknout'
  audio.chop('split')
  cuts[count].className=grade==='clean'?'gold':'done'
  count++
  if(grade==='clean'){clean++;streak++;audio.pluck(Math.min(2*streak,10))}
  else streak=0
  if(count===goal){
   done=true
   // The verdict follows once the last pieces have fallen.
   if(streak===5)cue('chop-streak','replace')
   else audio.stopCues()
  }else{
   cue(['','half','pair',visits%2?'two':'chips','last'][count])
  }
  score.textContent=count+' / '+goal
  misses=0
  const next=['','','Dvě polena máme.','Už jen dvě!','Poslední poleno!',''][count]
  const praise=grade==='clean'?(streak>2?streak+' čisté seky v řadě!':'Čistý sek!'):grade==='stuck'?'Doražené!':'Pěkně napůl!'
  hint.textContent=(streak===5?'Pět čistých seků v řadě!':praise)+(next?' '+next:'')
 }
 function fail(text){
  phase='impact'
  time=0
  hit=false
  misses++
  streak=0
  showWedge(false)
  button.textContent='Seknout'
  if(cue(encouragement[missIndex]))missIndex=(missIndex+1+Math.floor(Math.random()*4))%encouragement.length
  hint.textContent=text
 }
 let visits=0,missIndex=0
 const encouragement=['edge','stubborn','retry','patience','slowly']
 function open(){
  wasVisible=player.root.visible
  player.root.visible=tool.visible=false
  for(const o of logs)o.visible=false
  stage.visible=swing.visible=true
  count=misses=streak=clean=0
  for(const o of cuts)o.className=''
  cue(visits++%2?'axe':'winter','replace')
  score.textContent='0 / '+goal
  hint.textContent='Sekni, až bude značka v zeleném poli. Zlatý střed je čistý sek!'
  button.textContent='Seknout'
  prepare()
  ui.showModal()
 }
 function close(){
  for(let i=0;i<logs.length;i++){
   logs[i].visible=i<2*count||done
   if(!done&&logs[i].visible)fall(i,1)
  }
  if(done)arrange(Infinity)
  ui.close()
  stage.visible=false
  tool.visible=true
  player.root.visible=wasVisible
  finish(done)
 }
 function strike(){
  if(phase==='won')return close()
  if(phase==='stuck'){
   left--
   hop=0
   audio.chop('knock')
   showWedge(true)
   if(!left)split()
   return
  }
  if(phase!=='aim')return
  phase='swing'
  time=0
  const off=Math.abs(aim-centre)/width
  hit=off<=1
  grade=off<=heart?'clean':off<=firm?'firm':'stuck'
  track.classList.add(hit?'hit':'miss')
  if(hit&&grade==='clean')track.classList.add('gold')
  audio.chop('swing')
 }
 button.onclick=strike
 ui.querySelector('.leave').onclick=close
 ui.oncancel=e=>{e.preventDefault();close()}
 ui.addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code==='KeyE'){
   e.preventDefault()
   if(!e.repeat)strike()
  }
 })
 function update(dt,cam){
  const reveal=phase==='won'?smoothstep(time,.75,1.45):0
  const showPile=phase==='won'?smoothstep(time,1.42,3.54):0
  const distance=Math.max(.96,.46/cam.aspect)+reveal*.52
  place.localToWorld(cam.position.set(.14+showPile*1.14,1.51+reveal*.48,-distance+showPile*.85))
  cam.lookAt(place.localToWorld(target.set(.08*showPile,top+.245-reveal*.39,.59*showPile)))
  time+=dt
  if(phase==='won'){
   arrange(time-1.42)
   return
  }
  if(phase==='aim'){
   if(!count&&!misses&&time>=4&&time-dt<4)cue('aim')
   const speed=(.78+count*.13)/(1+.14*Math.min(3,misses))
   aim=.02+.96*(1-Math.abs(1-time*speed%2))
   if(count===knotty){
    centre=.5+.2*sin(time*(misses?1:1.5))
    showZone()
   }
   needle.style.left=aim*100+'%'
   swing.rotation.z=-lift-.035*sin(time*3)
   return
  }
  if(phase==='swing'){
   const u=clamp(time/.235,0,1)
   swing.rotation.z=-lift*(1-u*u)
   swing.position.z=hit?0:Math.sign(aim-centre)*.089*u
   if(u<1)return
   if(!hit){audio.chop('knock');fail('Jen po kraji. Zkus to znovu!')}
   else if(grade==='stuck'){
    phase='stuck'
    time=hop=0
    left=taps
    limit=2.1+.7*Math.min(misses,2)
    audio.chop('knock')
    showWedge(true)
    button.textContent='Doraz!'
    hint.textContent='Sekera uvázla! Rychle ji třikrát doraz.'
    cue('wedge','replace')
   }else split()
  }
  if(phase==='stuck'){
   hop+=dt
   const y=.055*sin(PI*clamp(hop/.17,0,1))
   crack(taps-left+1,y)
   swing.rotation.z=.028*(taps-left+1)
   wedgeTime.style.width=100*clamp(1-time/limit,0,1)+'%'
   if(time>=limit){
    crack(0,0)
    fail('Sekera vyklouzla. Zkus to znovu!')
   }
   return
  }
  const u=smoothstep(time,.12,.58)
  swing.position.y=height+.26
  swing.rotation.z=(hit?.11:.025)*sin(PI*clamp(time/.24,0,1))-lift*u
  swing.position.z*=1-u
  if(hit){
   fall(2*count-2,time)
   fall(2*count-1,time)
   for(const [i,c] of chips.entries()){
    // A clean cut throws every chip, a finished one hardly any.
    const a=i*2.4,r=time*(.44+i%6*.24)
    c.visible=time<.48&&i<(grade==='clean'?22:grade==='firm'?14:7)
    c.position.set(r*cos(a),height+time*(.45+i%4*.25)-4.905*time*time,r*sin(a))
    c.rotation.set(i,time*14,i+time*19)
   }
  }
  if(time<.75)return
  if(count===goal){
   logs.forEach((o,i)=>{
    pile[i].from.copy(o.position)
    pile[i].start.copy(o.quaternion)
   })
   swing.visible=false
   phase='won'
   track.hidden=true
   button.textContent='Zpět na dvůr'
   cue('chop-'+(clean===goal?'perfect':clean>2?'good':clean?'fair':'done'),'then')
   hint.textContent='Čisté seky: '+clean+' z '+goal+'. '+(clean===goal?'„Jako máslo! Ruka ještě slouží.“':clean>2?'„To se povedlo. '+warmth+' bude mít teplo.“':clean?'„Dříví je nachystané. Pěkná hromádka.“':'„Hlavně že je naštípáno.“')
  }else prepare()
 }
 return {ui,open,update,strike,prompt,x,z,
  // The dialog leaves with the game when it pauses, clear() takes the pile away.
  show(on){if(on!==ui.open)on?ui.showModal():ui.close()},
  clear(){for(const o of logs)o.visible=false},
  get done(){return done}}
}
