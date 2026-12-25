// Chapter II, August 1845. Loaded by menu.js for ?chapter=2.
import {picturesReady,fetchPictures} from './pictures.js'
import * as T from 'three'
import {canvas,audioContext,loading} from './menu.js?three'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {village} from './village.js?summer'
import {walker,freeWalkSpeed} from './walker.js?levels'
import {soundscape} from './sound.js?levels'
import {voices} from './summer-voice.js'
import {views} from './view.js?hud'
import {post} from './post.js?levels'
import {advanceWind} from './breeze.js?canopy'
import {orchard} from './orchard.js?summer'
import {bank} from './spring-bank.js?summer'
import {garden,appleTree} from './spring-garden.js?summer'
import {swallows} from './spring-life.js?summer'
import {gardenBench,plainBench,doorstepSeat} from './bench.js?seat'
import {windlass} from './windlass.js?water'
import {wellStone} from './well-stone.js'
import {chapelDecor} from './chapel-decor.js'
import {belfry} from './belfry.js?journey'
import {furnish} from './details.js?books'
import {yardCat} from './cat.js?kitten'
import {poultry} from './chickens.js?voice'
import {songbirds} from './birds.js?voice'
import {road,clearRoad,summerland} from './summer-road.js'
import {tavern} from './tavern.js'
import {oakBark} from './summer-logs.js'
import {linen} from './summer-linen.js'
import {evenfall} from './summer-dusk.js'
import {unstuck} from './unstuck.js'
import {pearTree} from './summer-joy.js'
import {day} from './summer-day.js'

const {render,scene,cam,world,tree,trees,boxes,obstacles,sun,probes,add,maps,
 submit,flush,fenceSeats,glazing,meadow,passable}=await village(canvas,loading,touchDevice,'summer',summerland)
clearRoad(trees)
trees.push(appleTree,pearTree)
// The village sunlight ends behind the school. Reach over the fields as well.
Object.assign(sun.shadow.camera,{left:-19,right:28,top:25,bottom:-19})
sun.shadow.camera.updateProjectionMatrix()
const recordings=voices(audioContext)
const audio=soundscape(trees,audioContext,true,null,recordings)
loading(35)
const player=await walker(scene,audio.contact,e=>{
 if(e.total>0)loading(35+32*e.loaded/e.total)
},true,linen)
loading(68)
const view=views(scene,cam,boxes,trees)
const {seats}=orchard(trees,tree,add,view.overview,submit,null,scene.userData.dusk,oakBark())
const water=bank(scene,submit,obstacles,cam,sun,touchDevice,true)
garden(scene,submit,obstacles,true)
const ground=road(scene,submit,obstacles,maps[2])
flush()
furnish(add,maps)
const ash=gardenBench(add,world)
plainBench(add,ash)
obstacles.push([doorstepSeat.x,0,doorstepSeat.z,doorstepSeat.width,.44,doorstepSeat.depth])
belfry(add,maps,audio)
const candles=chapelDecor(scene,maps[1],'summer')
wellStone(add)
const lamps=tavern(scene,maps[1]),nightly=evenfall(scene)
const well=windlass(add,maps,audio,false)
const windows=glazing()
const birds=songbirds(scene,seats,fenceSeats),flock=swallows(scene)
const cat=yardCat(scene,passable,audio.meow)
const hens=poultry(scene,(x,z)=>passable(x,z)&&Math.hypot(x-cat.position.x,z-cat.position.z)>.51,false,audio.poultry)
loading(83)
const butterflies=await meadow(passable)
const draw=post(render,scene,cam,sun,probes,touchDevice)

const $=q=>document.querySelector(q),start=$('#startGame'),keys=new Set()
// A new day begins on the way back from the morning mass, by the pit for the
// cross. A returning player starts in the yard.
const pos=new T.Vector3(17.2,0,-17),vel=new T.Vector3()
const story=await day({scene,cam,pos,player,bench:world.bench,obstacles,touch:touchDevice,audio,add,wood:ash,ground,lamps,well,submit,grain:maps[1]})
// A returning player skips the opening and need not wait for its voice.
if(!story.resumed)await recordings?.ready
recordings?.rest()
if(story.resumed)pos.set(world.bench.x+1.58,0,world.bench.z-.1)
let yaw=story.resumed?2.28:Math.PI,pitch=-.04,active=false,step=0,previous=0
player.root.rotation.y=yaw+Math.PI
const delta=new T.Vector3(),input=new T.Vector3(),up=new T.Vector3(0,1,0)
function look(dx,dy){
 if(!active||story.busy)return
 yaw-=dx
 pitch=T.MathUtils.clamp(pitch-dy,-1.45,1.45)
}
function camera(){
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
start.onclick=()=>{play(true);if(!story.mouse)capture()}
// Scenes with buttons on the screen set the mouse free and take it back after.
let free=false
function pointer(){
 if(free===story.mouse)return
 free=story.mouse
 if(!free)capture()
 else document.exitPointerLock?.()
}
// The open sheet releases the pointer without pausing the game. A dialog tells
// about its closing a moment later, when a game may already be open and need
// the free mouse, so the pointer is taken back only when nothing is open.
story.onclose=()=>{keys.clear();if(active&&!story.reading&&!story.mouse)capture()}
if(!touchDevice){
 document.onpointerlockchange=()=>{if(active&&!story.reading&&!story.mouse&&!document.pointerLockElement)play(false)}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 document.onmousemove=e=>{
  if(e.buttons||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)
 }
}
window.onkeydown=e=>{
 if(!active||e.repeat||story.reading||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='KeyR'){story.openPledge();return}
 if(e.code==='KeyJ'){story.openJournal();return}
 if(e.code==='KeyI'){story.openCard();return}
 if(e.code==='KeyV'){story.openAlbum();return}
 if(e.code==='KeyE')story.interact()
 if(e.code==='KeyQ')story.toggle()
 keys.add(e.code)
 if(e.code==='Escape')play(false)
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()

// Sun, sky light, sun colour and the share of dusk in the sky.
const lighting={
 RANO:[.92,.95,0xffe2b4,.05],DOPOLUDNIE:[1.08,1.05,0xfff2d8,0],POLUDNIE:[1.18,1.15,0xfff7e8,0],
 POPOLUDNIE:[1,1,0xffe3b0,0],PODVECER:[.55,.74,0xffb26a,.42],VECER:[.2,.56,0xffa156,1]
}
const skylight=new T.Color(0xfffaff),moonlight=new T.Color(0xb3bbff)
const daylight=[sun,scene.children.find(o=>o.isHemisphereLight)],full=daylight.map(l=>l.intensity)
const sky=scene.background.clone(),mist=scene.fog.color.clone(),dusk=new T.Color(0x3a3040)
const now=[1,1,0],tone=new T.Color(),density=scene.fog.density,spills=lamps.children.filter(o=>o.isPointLight)
let shown
function light(dt){
 // A shot of a film may bring its own light, haze and sky.
 const cut=story.light,[a,b,color,evening,haze=1,plain]=cut??lighting[story.phase]
 // The day moves on gradually while the player walks. The first frame and
 // every cut to another light jump.
 const k=dt&&cut===shown?1-Math.exp(-dt*.6):1
 shown=cut
 ;[a,b,evening].forEach((v,i)=>{now[i]+=(v-now[i])*k})
 lamps.visible=evening>0&&!story.indoors
 // Never more than two lamps shine at once.
 for(const s of spills)s.visible=!story.lit
 scene.fog.density=density*haze
 daylight.forEach((lamp,i)=>{lamp.intensity=full[i]*now[i]})
 sun.color.lerp(tone.setHex(color),k)
 // The light from above cools down after sunset and the daylit air clears.
 // A room lit by its own candles keeps its warm haze.
 const late=story.lit?0:now[2]
 daylight[1].color.lerpColors(skylight,moonlight,late)
 sun.userData.air=1-.8*late
 scene.userData.dusk.value=now[2]
 scene.userData.haze.value=T.MathUtils.clamp((haze-1)/2.4,0,1)
 scene.background.copy(sky).lerp(dusk,now[2])
 scene.fog.color.copy(mist).lerp(dusk,now[2])
 if(plain){scene.background.setHex(plain);scene.fog.color.setHex(plain)}
 // Nothing screens the open fields and the pond from the sun shafts.
 sun.userData.shafts=(1-.85*now[2])*(1-.78*Math.max(T.MathUtils.smoothstep(pos.z,17,20),T.MathUtils.smoothstep(pos.x,14,17)))
 nightly(performance.now()/1000,story.indoors||story.elsewhere||cut?0:evening,evening===1&&!cut&&!lamps.userData.last)
}
const place=()=>story.indoors?'Světnice · č. 30':pos.x>15&&pos.z<.6?'Cesta do Tvarožné':pos.z>20&&pos.x<1?'Sad za stodolou':pos.z>20?'Broďák':
 pos.z>17?'Za humny':pos.x>8.7?'Ulička za školou':pos.z<1?'Blažovická náves':'Kubínkův dvůr'
function frame(dt){
 const pad=controls.input
 input.set(keys.has('KeyD')-keys.has('KeyA'),0,keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 input.applyAxisAngle(up,yaw).multiplyScalar(keys.has('ShiftLeft')||pad.run?3.7:freeWalkSpeed)
 if(story.busy){vel.setScalar(0);input.setScalar(0)}
 const crank=story.cranking&&(keys.has('KeyE')||pad.held)
 if(well.approach(pos,dt,crank)){vel.setScalar(0);input.setScalar(0)}
 vel.lerp(input,1-Math.exp(-dt*10))
 const open=story.indoors?story.house.passable:passable
 if(!story.busy&&!crank)unstuck(pos,open)
 delta.copy(pos)
 for(const a of ['x','z']){
  pos[a]+=vel[a]*dt
  if(!open(pos.x,pos.z)){pos[a]=delta[a];vel[a]=0}
 }
 delta.subVectors(pos,delta)
 story.walk(dt,delta)
 step+=delta.length()*4.4
 const turning=story.indoors||story.busy?null:well.update(dt,pos,crank)
 player.update(pos,delta,dt,!view.firstPerson||story.staged,true,turning??story.pose(delta))
 view.update(pos,yaw,pitch,step,Math.min(1,vel.length()*.5),dt,story.indoors)
 if(story.indoors&&!story.staged)story.house.camera(yaw,pitch,view)
 $('b').hidden=!view.firstPerson||story.staged
 story.update(dt,delta.length(),controls)
 pointer()
 yaw=story.turned()??yaw
 light(dt)
 $('aside').textContent=story.busy?'':place()
 audio.ambience('stove',story.indoors?.5:0)
 audio.ambience('room-day',story.indoors&&now[2]<.3?.8:0)
 // The water steps back behind voices, as in chapter I.
 audio.pond(9,26,pos,pos.y>1||story.elsewhere?0:story.busy?.5:1)
 audio.outdoors(story.shut?0:1)
 audio.update(pos,yaw,pos.y>1?'room':story.hush)
 birds(dt,pos)
 flock(previous/1000)
 cat.update(dt,pos)
 hens(dt,pos)
 butterflies(dt,false,false)
 candles(previous/1000)
 advanceWind(dt)
 windows()
 // Horses and people talking would smear in the frames kept for a still camera.
 draw(story.lively)
}
function tick(time){
 const elapsed=Math.max(0,Math.min(.06,(time-previous)/1000))
 previous=time
 if(active&&!story.reading)frame(elapsed)
 requestAnimationFrame(tick)
}
loading(95)
await picturesReady()
frame(0)
// The day needs what the first frame did not show, such as the pond. The
// tavern lights up in the evening and one lamp shines in the parlour.
// A game resumed in the evening already has lamps on, which would add to the
// counts, so they wait in the dark.
const shining=[]
scene.traverseVisible(o=>{if(o.isPointLight)shining.push(o)})
for(const o of shining)o.visible=false
await draw.warm(0,1,2)
for(const o of shining)o.visible=true
await loading(100)
fetchPictures()
play(true)
requestAnimationFrame(tick)
