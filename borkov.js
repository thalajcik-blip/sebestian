// Chapter V, Verunka. Loaded by menu.js for ?chapter=5.
// This is the loop, the story is in borkov-day.js.
import * as T from 'three'
import {fetchPictures,picturesReady} from './pictures.js'
import {canvas,audioContext,loading} from './menu.js?three'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {walker} from './walker.js?levels'
import {soundscape} from './sound.js?levels'
import {voices,five} from './summer-voice.js'
import {views} from './view.js?hud'
import {post} from './post.js?levels'
import {advanceWind,windShadows} from './breeze.js?canopy'
import {orchard} from './orchard.js?summer'
import {oakBark} from './summer-logs.js'
import {linen} from './summer-linen.js'
import {unstuck} from './unstuck.js'
import {walkable,reach,away,road,roadside} from './borkov-ground.js'
import {at} from './pastouska.js'
import {borkov,seen} from './borkov-yard.js'
import {daylight} from './borkov-light.js'
import {borkovDay} from './borkov-day.js'

loading(5)
const render=new T.WebGLRenderer({canvas,antialias:false})
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.045,340)
const recordings=voices(audioContext,{chapter:'five',files:five})
const trees=[...roadside,[...at.pear,4.6]]
const audio=soundscape(trees,audioContext,'cottage',null,recordings)
const bark=await new T.TextureLoader().loadAsync('tree.png')
loading(15)
const day=daylight(scene,seen)
loading(30)
// Grass by the fence and on the verges, trodden earth elsewhere, boards indoors.
const tread=(p,yaw,side,run,pace)=>audio.contact(p,yaw,side,run,pace,p.y>1?'steps-wood':(Math.abs(p.z-road(p.x))>1.05&&p.z>-.4||p.x<-5)?'steps-grass':'steps-dirt')
const player=await walker(scene,tread,e=>{if(e.total>0)loading(35+32*e.loaded/e.total)},false,linen)
loading(68)
const view=views(scene,cam,[],[],reach)
function add(g,m,x,y,z){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);windShadows(o);o.receiveShadow=o.castShadow=true;scene.add(o);return o
}
const before=new Set(scene.children)
orchard(trees,bark,add,view.overview,null,null,day.dusk,oakBark())
let leaves=null
for(const o of scene.children)if(!before.has(o))o.traverse(m=>{if(m.material?.name==='foliage')leaves??=m.material})
const yard=borkov(scene,leaves,true)
loading(83)
// The dust in the air is lit evenly.
const probes=new T.Data3DTexture(Uint8Array.from({length:5*3*48*4},(_,i)=>[150,146,138,255][i%4]),5,3,48)
probes.minFilter=probes.magFilter=T.LinearFilter;probes.needsUpdate=true
const draw=post(render,scene,cam,day.sun,probes,touchDevice)

const {lerp}=T.MathUtils,$=q=>document.querySelector(q),start=$('#startGame'),keys=new Set()
const pos=new T.Vector3(-19.5,0,road(-19.5)),vel=new T.Vector3()
let yaw=-Math.PI/2,pitch=-.02,active=false,step=0,previous=0
player.root.rotation.y=yaw+Math.PI
const delta=new T.Vector3(),input=new T.Vector3(),up=new T.Vector3(0,1,0)
day.set('vecer');glow(0)
const light={sun:day.sun,sky:day.sky,shut:day.shut,set:day.set,get name(){return day.part.name}}
const obstacles=[]
// The last picture of a shot stays over the next one and lets it through, so no
// cut goes through black. The frame is drawn once more, because the browser has
// already thrown it away.
const still=document.createElement('canvas'),ink=still.getContext('2d'),taken={position:cam.position.clone(),quaternion:cam.quaternion.clone(),fov:cam.fov}
still.id='filmStill';still.hidden=true;$('#film').before(still)
let held=1,shown=false
const lens=(position,quaternion,fov)=>{cam.position.copy(position);cam.quaternion.copy(quaternion);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}}
// A shot that starts almost where the last one stands would only look like a jerk,
// so the camera glides over to it. Two people who talk to each other may be cut
// hard, every other change of the shot dissolves. `aim` is what the scene asked
// for in the last frame and how fast it moved, `off` what is left to glide.
const aim={position:new T.Vector3(),quaternion:new T.Quaternion(),fov:0,speed:new T.Vector3(),spin:0,eyes:false,on:false,free:false,ends:false,fresh:true,who:null},off={position:new T.Vector3(),quaternion:new T.Quaternion(),fov:0,left:0,whole:1}
const leap=new T.Vector3(),none=new T.Quaternion(),part=new T.Quaternion()
const spare=document.createElement('canvas'),trace=spare.getContext('2d')
let dissolves=false,ready=false
// The last picture goes to the spare canvas and from there over the next shot.
function copied(){
 const p=cam.position.clone(),q=cam.quaternion.clone(),f=cam.fov,k=Math.min(1,1280/canvas.width),w=Math.round(canvas.width*k),h=Math.round(canvas.height*k)
 // The next shot may already have hidden or shown Verunka's head, or him when
 // the camera stands in his place.
 const {eyes,see}=cam.userData,seen=player.root.visible;see?.(!!taken.eyes);player.root.visible=taken.seen
 lens(taken.position,taken.quaternion,taken.fov);draw(true);lens(p,q,f);see?.(!!eyes);player.root.visible=seen
 if(spare.width!==w||spare.height!==h){spare.width=w;spare.height=h}
 trace.drawImage(canvas,0,0,w,h)
}
function reveal(){
 const {width:w,height:h}=spare,rest=still.hidden||still.width!==w||still.height!==h?0:1-smooth(held)
 if(still.width!==w||still.height!==h){still.width=w;still.height=h}
 // What is left of an earlier picture stays in the new one.
 ink.globalAlpha=1-rest;ink.drawImage(spare,0,0);still.style.opacity=1;still.hidden=false;held=0
}
// How far ahead of its new beginning a continued shot stands.
const carry=new T.Vector3(),ahead=new T.Vector3()
// Out of a scene in her eyes she turns her head back to where the player looks on,
// instead of jumping there. `dt` is the time of a frame without a scene.
function released(dt=0){
 const eyes=!!cam.userData.eyes
 if(aim.on&&!aim.free){
  // The frame that ends the scene does not know yet where she looks next.
  if(!dissolves&&eyes&&aim.eyes&&!aim.ends){aim.ends=true;lens(taken.position,taken.quaternion,taken.fov);return}
  const far=taken.position.distanceTo(cam.position),turn=taken.quaternion.angleTo(cam.quaternion);off.left=0
  if(!dissolves&&eyes&&aim.eyes&&far<.8&&turn<1.7){
   off.position.subVectors(taken.position,cam.position);off.quaternion.copy(cam.quaternion).invert().premultiply(taken.quaternion);off.fov=taken.fov-cam.fov
   off.left=off.whole=.45+Math.min(1.25,far+turn)
  }
 }
 ready=dissolves=aim.ends=false;aim.who=null;carry.set(0,0,0)
 // The next scene in her eyes starts from here in the same way.
 aim.free=aim.fresh=true;aim.on=eyes;aim.eyes=eyes;aim.fov=cam.fov;aim.spin=0;aim.speed.set(0,0,0);aim.position.copy(cam.position);aim.quaternion.copy(cam.quaternion)
 glide(dt)
}
// What is left of the way from the last picture to this one.
function glide(dt){
 if(off.left<=0)return
 off.left-=Math.min(dt,.05)
 const f=T.MathUtils.smootherstep(off.left/off.whole,0,1)
 lens(cam.position.addScaledVector(off.position,f),cam.quaternion.premultiply(part.copy(none).slerp(off.quaternion,f)),cam.fov+off.fov*f)
}
const melt={
 // Called with the camera of the scene in place and the one who speaks, without
 // `dt` when there is no scene.
 steady(dt,who,idle){
  if(dt===undefined)return idle===undefined?void(aim.on=aim.free=ready=dissolves=false,aim.who=null,off.left=0,carry.set(0,0,0)):released(idle)
  const first=aim.free;aim.free=aim.ends=false
  const eyes=!!cam.userData.eyes,answers=who&&aim.who&&who!==aim.who
  const spun=cam.quaternion.angleTo(aim.quaternion);leap.subVectors(cam.position,aim.position).addScaledVector(aim.speed,-dt)
  const jumps=aim.on&&(!aim.fresh||first)&&(leap.length()>.025||spun-aim.spin*dt>.05||Math.abs(cam.fov-aim.fov)>1)
  if(!aim.on||dissolves){off.left=0;carry.set(0,0,0)}
  else if(jumps){
   const far=taken.position.distanceTo(cam.position),turn=taken.quaternion.angleTo(cam.quaternion)
   off.left=0;carry.subVectors(taken.position,cam.position)
   // The same shot starts its slow push anew: it goes on from where it is
   // instead of sliding back.
   const same=!eyes&&!aim.eyes&&turn<.012&&far<.5&&Math.abs(taken.fov-cam.fov)<1&&carry.dot(cam.getWorldDirection(ahead))>.985*far
   if(!same)carry.set(0,0,0)
   // In her eyes it is a turn of the head, which may be wider.
   if(same);
   else if(eyes===aim.eyes&&far<.8&&turn<(eyes?1.45:.62)){
    off.position.subVectors(taken.position,cam.position);off.quaternion.copy(cam.quaternion).invert().premultiply(taken.quaternion);off.fov=taken.fov-cam.fov
    off.left=off.whole=.5+Math.min(1,far*1.3+turn*1.6)
   }else if(!answers||turn<1){if(!ready)copied();reveal()}
  }
  // The speed is known again one frame after a jump.
  aim.fresh=!aim.on||dissolves||jumps
  if(aim.fresh){aim.speed.set(0,0,0);aim.spin=0}else if(dt){aim.speed.subVectors(cam.position,aim.position).divideScalar(dt);aim.spin=spun/dt}
  aim.position.copy(cam.position);aim.quaternion.copy(cam.quaternion);aim.fov=cam.fov;aim.eyes=eyes;aim.on=true;aim.who=who??aim.who;dissolves=ready=false
  cam.position.add(carry)
  glide(dt)
 },
 // With `maybe` the picture is only put aside in case the next shot jumps.
 keep(maybe=false){
  if(!shown)return
  copied()
  if(maybe){ready=true;return}
  dissolves=true;reveal()
 },
 fade(dt){if(still.hidden)return;held+=Math.min(dt,.05)/.85;still.style.opacity=1-smooth(held);if(held>=1)still.hidden=true}
}
const smooth=x=>T.MathUtils.smoothstep(x,.04,1)
const story=await borkovDay({scene,cam,pos,player,obstacles,yard:{...yard.home,glow},season:yard,touch:touchDevice,audio,light,melt})
fetchPictures()
recordings?.rest()
if(story.start){const [x,z,facing,y=0]=story.start;pos.set(x,y,z);yaw=facing-Math.PI;player.root.rotation.y=yaw+Math.PI}
function look(dx,dy){
 if(!active||story.busy)return
 yaw-=dx
 pitch=T.MathUtils.clamp(pitch-dy,-1.45,1.45)
}
function camera(){
 if(story.autumn)return
 view.toggle()
 $('b').hidden=!view.firstPerson
}
function toggleAudio(){
 const enabled=audio.toggle()
 $('#muted').hidden=enabled
 $('#sound').textContent=enabled?'Vypnout zvuk':'Zapnout zvuk'
 $('#volume').setAttribute('aria-pressed',String(!enabled))
}
const controls=touchControls(canvas,{look,interact:story.interact,camera,audio:toggleAudio,pause:()=>play(false)})
controls.display('',false,false,false)
function play(on){
 active=on
 keys.clear()
 vel.set(0,0,0)
 previous=performance.now()
 audio.play(on)
 controls.show(on)
 story.show(on)
 $('b').hidden=!on||!view.firstPerson
 $('main').inert=on
 $('main').style.opacity=on?0:1
 start.disabled=on
 if(!on){
  $('aside').textContent=''
  start.textContent='Pokračovat　 →'
  document.exitPointerLock?.()
 }
}
const capture=()=>{if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})}
start.onclick=()=>{play(true);if(!story.reading&&!story.mouse)capture()}
// Scenes with buttons on the screen set the mouse free and take it back after.
let free=false
function pointer(){
 if(free===story.mouse)return
 free=story.mouse
 if(!free)capture()
 else document.exitPointerLock?.()
}
story.onclose=()=>{keys.clear();previous=performance.now();if(active&&!story.reading&&!story.mouse)capture()}
if(!touchDevice){
 document.onpointerlockchange=()=>{if(active&&!story.reading&&!story.mouse&&!document.pointerLockElement)play(false)}
 canvas.onpointerdown=e=>{try{canvas.setPointerCapture(e.pointerId)}catch{}}
 document.onmousemove=e=>{if(e.buttons||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)}
}
window.onkeydown=e=>{
 if(!active||e.repeat||story.reading||e.ctrlKey||e.metaKey||e.altKey)return
 keys.add(e.code)
 if(e.code==='Escape')play(false)
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
 if(e.code==='KeyE')story.interact()
 if(e.code==='KeyQ')story.toggle()
 const panel={KeyR:story.openCase,KeyJ:story.openJournal,KeyV:story.openAlbum,KeyI:story.openCard}[e.code]
 if(panel){panel();keys.clear()}
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()

const near=([x,z],r)=>Math.hypot(pos.x-x,pos.z-z)<r
const place=()=>near([at.pear[0],at.pear[1]],3)?'Pod hruškou':near(at.well,2.4)?'Studna':near(at.gate,1.6)?'Branka':pos.z<-.2?'Dvorek pastoušky':'Cesta do Borkova'
const apart=(x,z)=>obstacles.every(([a,,b,w,,d])=>Math.abs(x-a)>w/2+.3||Math.abs(z-b)>d/2+.3)
const open=(x,z)=>walkable(x,z)&&apart(x,z)
function frame(dt){
 const pad=controls.input
 controls.walkOnly?.(story.wary)
 input.set(keys.has('KeyD')-keys.has('KeyA'),0,keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 input.applyAxisAngle(up,yaw).multiplyScalar(keys.has('ShiftLeft')||pad.run&&!story.wary?3.6:1.95)
 if(story.busy||story.autumn){vel.setScalar(0);input.setScalar(0)}
 vel.lerp(input,1-Math.exp(-dt*10))
 const clear=story.indoors?story.passable:open
 if(!story.busy&&!story.autumn)unstuck(pos,clear)
 delta.copy(pos);const {x:vx,z:vz}=vel,wish=Math.hypot(vx,vz)
 if(!story.autumn)for(const a of ['x','z']){
  pos[a]+=vel[a]*dt
  const out=!story.indoors&&away(pos.x,pos.z)
  if(out||!clear(pos.x,pos.z)){pos[a]=delta[a];vel[a]=0}
  if(out)story.leaving()
 }
 // Along the open wicket or round a post he slides on instead of standing still.
 if(wish>.2&&!story.autumn&&Math.hypot(pos.x-delta.x,pos.z-delta.z)<.35*wish*dt)for(const a of [.45,-.45,.9,-.9]){
  const c=Math.cos(a)*Math.cos(a),s=Math.cos(a)*Math.sin(a),x=vx*c-vz*s,z=vx*s+vz*c,to=delta.x+x*dt,on=delta.z+z*dt
  if(clear(to,on)&&(story.indoors||!away(to,on))){pos.x=to;pos.z=on;vel.x=x;vel.z=z;break}
 }
 delta.subVectors(pos,delta)
 story.walk(dt,delta)
 step+=delta.length()*4.4
 if(cam.fov!==69){cam.fov=69;cam.updateProjectionMatrix()}
 view.update(pos,yaw,pitch,step,Math.min(1,vel.length()*.5),dt,story.indoors)
 if(story.lying)[yaw,pitch]=story.clamp(yaw,pitch)
 if(story.indoors&&!story.staged)story.camera(yaw,pitch,view)
 player.update(pos,delta,dt,(!view.firstPerson||story.staged)&&!story.autumn,true,story.pose())
 $('b').hidden=!story.lying&&(!view.firstPerson||story.staged||story.autumn)
 story.update(dt,delta.length(),controls)
 pointer()
 // Verunka cannot walk, so there is no stick to move her.
 document.body.classList.toggle('abed',story.autumn)
 yaw=story.turned()??yaw;pitch=story.tilt??pitch
 $('aside').textContent=story.busy||story.autumn?'':story.indoors?'Světnice':place()
 if(!story.indoors)yard.update(dt,previous/1000)
 // Crickets, rain, snow or a lark, whatever the season brings.
 for(const name of airs)ambient(name,story.air[name]??0)
 audio.update(pos,yaw,story.tune??'room')
 advanceWind(dt)
 // The dog and the leaves would smear in the frames kept for a still camera.
 if(!story.covered){draw(true);taken.position.copy(cam.position);taken.quaternion.copy(cam.quaternion);taken.fov=cam.fov;taken.eyes=!!cam.userData.eyes;taken.seen=player.root.visible;shown=true}
}
const around={}
// The candle behind her window after sunset.
function glow(f){yard.home.pane.material.color.setRGB(lerp(.05,1.7,f),lerp(.05,1.02,f),lerp(.06,.42,f))}
// A loop that starts with its first need, changes its level and ends in silence.
const airs=['evening-field','autumn-rain','rain-window','winter-window','spring-morning','feathers','storm']
function ambient(name,level){
 const one=around[name]??={level:0}
 if(!one.sound&&level)one.sound=audio.voices?.effects.start(name,1)
 if(one.sound&&!level){one.sound(1.2);one.sound=null;one.level=0}
 else if(one.sound&&Math.abs(level-one.level)>.01)one.sound.gain(one.level=level)
}
function tick(time){
 const elapsed=Math.max(0,Math.min(.06,(time-previous)/1000))
 previous=time
 // Asked for first: an error in one frame must not stop the game for good.
 requestAnimationFrame(tick)
 if(active&&!story.reading)frame(elapsed)
}
loading(95)
frame(0)
// The yard has no lamps, the parlour two.
await picturesReady()
// Whoever starts in the parlour has its lamps on already, and warm() counts its own.
{
 const lit=[];scene.traverse(o=>{if(o.isPointLight&&o.visible){lit.push(o);o.visible=false}})
 await draw.warm(0,2)
 for(const o of lit)o.visible=true
}
await loading(100)
play(true)
requestAnimationFrame(tick)
