import {picturesReady,fetchPictures} from './pictures.js'
import {bank,outskirts} from './spring-bank.js?levels'
import {springScore} from './spring-score.js?levels'
import {morning} from './spring-morning.js?three'
// Chapter I. Do not initialize the farewell story or its saves.
import * as T from 'three'
import {canvas,audioContext,loading} from './menu.js?three'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {village} from './village.js?levels'
import {walker,freeWalkSpeed} from './walker.js?levels'
import {soundscape} from './sound.js?levels'
import {views} from './view.js?hud'
import {post} from './post.js?levels'
import {advanceWind} from './breeze.js?canopy'
import {orchard} from './orchard.js?may'
import {springLife} from './spring-life.js'
import {gardenBench,plainBench,doorstepSeat} from './bench.js?seat'
import {appleTree} from './spring-garden.js'
import {windlass} from './windlass.js?water'
import {wellStone} from './well-stone.js'
import {chapelDecor} from './chapel-decor.js'
import {belfry} from './belfry.js?journey'
import {furnish} from './details.js?books'
import {yardCat} from './cat.js?kitten'
import {poultry} from './chickens.js?voice'
import {songbirds} from './birds.js?voice'
import {linen} from './summer-linen.js'
import {oakBark} from './summer-logs.js'
import {evenfall} from './summer-dusk.js'
import {unstuck} from './unstuck.js'

const score=springScore(audioContext)
const {render,scene,cam,world,tree,trees,boxes,obstacles,sun,probes,add,maps,
 submit,flush,fenceSeats,glazing,meadow,passable}=await village(canvas,loading,touchDevice,true,outskirts)
trees.push(appleTree)
const audio=soundscape(trees,audioContext,true,score)
loading(35)
const player=await walker(scene,audio.contact,e=>{
 if(e.total>0)loading(35+32*e.loaded/e.total)
},true,linen)
loading(68)
const view=views(scene,cam,boxes,trees)
const {seats,crowns}=orchard(trees,tree,add,view.overview,submit,null,null,oakBark(),scene.userData.dusk)
const water=bank(scene,submit,obstacles,cam,sun,touchDevice)
const season=springLife(scene,crowns,submit)
flush()
furnish(add,maps)
plainBench(add,gardenBench(add,world))
obstacles.push([doorstepSeat.x,0,doorstepSeat.z,doorstepSeat.width,.44,doorstepSeat.depth])
belfry(add,maps,audio)
const candles=chapelDecor(scene,maps[1],'spring')
wellStone(add)
const well=windlass(add,maps,audio,false)
const windows=glazing()
// The homes and the school, whose panes face the green.
const nightly=evenfall(scene,[-14.76,-13.28,-11.8,-8.2,-6.72,-5.24,-3.76].map(z=>[9,z,-Math.PI/2,.788]))
const birds=songbirds(scene,seats,fenceSeats)
const cat=yardCat(scene,passable,audio.meow,false,true)
const hens=poultry(scene,passable,false,audio.poultry)
loading(83)
const butterflies=await meadow(passable)
const draw=post(render,scene,cam,sun,probes,touchDevice)
const $=q=>document.querySelector(q),start=$('#startGame')
const keys=new Set(),pos=new T.Vector3(world.bench.x+1.58,0,world.bench.z-.1),vel=new T.Vector3()
const delta=new T.Vector3(),input=new T.Vector3(),up=new T.Vector3(0,1,0)
const story=await morning(scene,cam,player,pos,maps[1],obstacles,touchDevice,score,audio.articulation,world.bench,water,audio.ring,{submit,flush,audio,well})
const {house,meal,classVisit}=story
player.root.rotation.y=-Math.PI/2+.07
let yaw=2.28,pitch=-.04,active=false,step=0,previous=0
function look(dx,dy){
 if(!active||story.busy)return
 yaw-=dx
 pitch=T.MathUtils.clamp(pitch-dy,-1.45,1.45)
}
function camera(){
 if(story.busy)return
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
 $('b').hidden=!on||story.busy||!view.firstPerson
 $('main').inert=on
 $('main').style.opacity=on?0:1
 start.disabled=on
 if(!on){
  $('aside').textContent=''
  start.textContent='Pokračovat　 →'
  document.exitPointerLock?.()
 }
}
start.onclick=()=>{
 play(true)
 if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
}
if(!touchDevice){
 document.onpointerlockchange=()=>{if(active&&!house.book.open&&!story.cards.open&&!story.modal&&!story.pond.sailing&&!classVisit.playing&&!document.pointerLockElement)play(false)}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 document.onmousemove=e=>{
  if(e.buttons||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)
 }
}
window.onkeydown=e=>{
 if(!active||e.repeat||story.history.visible)return
 if(e.code==='KeyI'){story.history.open();return}
 if(e.code==='KeyV'){story.openAlbum();return}
 if(e.code==='KeyJ'){story.openJournal();return}
 if(e.code==='KeyE')story.interact()
 if(e.code==='KeyQ')story.toggle()
 keys.add(e.code)
 if(e.code==='Escape')play(false)
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
// Reduce incoming daylight only while the interior set is visible.
const daylight=[sun,scene.children.find(o=>o.isHemisphereLight)].map(light=>[light,light.intensity])
const lighting={
 RANO:[1,1,0xfff0ce],DOPOLUDNIE:[1.08,1.08,0xfff5e1],POLUDNIE:[1.16,1.18,0xfff9ef],
 POPOLUDNIE:[.89,.95,0xffdfae],VECER:[.2,.56,0xffa156]
}
const sky=scene.background.clone(),mist=scene.fog.color.clone(),dusk=new T.Color(0x3a3040)
const skylight=new T.Color(0xfffaff),moonlight=new T.Color(0xb3bbff)
function frame(dt,elapsed=dt){
 const angle=house.orientation??story.turn
 if(angle!==null){
  yaw=angle;pitch=-.04
  vel.setScalar(0)
  keys.clear()
 }
 const pad=controls.input
 input.set(keys.has('KeyD')-keys.has('KeyA'),0,keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 // Books and the pail go at a brisk walk. Shift hurries them a little more.
 const hurry=keys.has('ShiftLeft')||pad.run,laden=classVisit.carrying||story.hauling
 input.applyAxisAngle(up,yaw).multiplyScalar(meal.carrying?1.38:laden?hurry?3.2:2.6:hurry?3.7:freeWalkSpeed)
 if(story.busy){vel.setScalar(0);input.setScalar(0)}
 const crank=story.wellReady()&&(keys.has('KeyE')||controls.input.held)
 if(well.approach(pos,dt,crank)){vel.setScalar(0);input.setScalar(0)}
 vel.lerp(input,1-Math.exp(-dt*10))
 const open=house.inside?house.passable:passable
 if(!story.busy&&!crank)unstuck(pos,open)
 delta.copy(pos)
 for(const a of ['x','z']){
  pos[a]+=vel[a]*dt
  if(!open(pos.x,pos.z)){pos[a]=delta[a];vel[a]=0}
 }
 delta.subVectors(pos,delta)
 step+=delta.length()*4.4
 const turning=house.inside||classVisit.busy?null:well.update(dt,pos,crank)
 const prayer=house.update(elapsed)||story.prayerPose()
 const pose=meal.sitting?{sit:1,heading:-1.97,take:0,lift:0,sway:0}:
  turning?turning:
  story.hauling?{pail:true,tip:story.tipping,heading:story.pouring??(delta.lengthSq()?Math.atan2(delta.x,delta.z):player.root.rotation.y)}:
  classVisit.outside?{pail:true,tip:0,heading:player.root.rotation.y}:
  meal.carrying||classVisit.carrying?{meal:true,heading:classVisit.busy?-1.98:delta.lengthSq()?Math.atan2(delta.x,delta.z):player.root.rotation.y}:prayer
 player.update(classVisit.outside?classVisit.walkHome(delta,elapsed):classVisit.busy?classVisit.pupil:meal.sitting?meal.seated:pos,delta,dt,story.busy||!view.firstPerson,true,pose)
 view.update(pos,yaw,pitch,step,Math.min(1,vel.length()*.5),dt,story.busy||house.inside)
 if(house.inside)house.camera(yaw,pitch,view)
 story.update(dt,elapsed,controls,pad.x||keys.has('ArrowRight')-keys.has('ArrowLeft'))
 story.guide()
 const levels=lighting[story.day]
 sun.color.setHex(levels[2])
 // Nothing screens the open orchard and pond, so the sun shafts would wash it out.
 const twilight=story.day==='VECER'?1:0,late=story.indoors?0:twilight
 sun.userData.shafts=(1-.85*twilight)*T.MathUtils.lerp(1,.22,T.MathUtils.smoothstep(pos.z,17,20))
 // After sunset the light from above is cool and the daylit haze clears.
 daylight[1][0].color.lerpColors(skylight,moonlight,late)
 sun.userData.air=1-.8*late
 scene.userData.dusk.value=twilight
 nightly(performance.now()/1000,late,late>0&&!classVisit.lateInn)
 scene.background.copy(sky).lerp(dusk,twilight)
 scene.fog.color.copy(mist).lerp(dusk,twilight)
 daylight.forEach(([light,level],i)=>{light.intensity=level*(story.indoors?.58:levels[i])})
 $('b').hidden=story.busy||!view.firstPerson
 $('aside').textContent=story.busy?'':house.inside?'Světnice · č. 30':pos.z>20&&pos.x<1?'Sad za stodolou':pos.z>20?'Broďák':pos.z>17?'Za humny':pos.x>8.7?'Ulička za školou':pos.z<1?'Blažovická náves':'Kubínkův dvůr'
 // No music indoors. The film at the start only glances into the room.
 audio.update(pos,yaw,(house.inside||classVisit.busy&&!classVisit.outside)&&'room')
 audio.ambience('classroom',classVisit.whispers)
 // The stove is lit at home and at the evening meeting.
 audio.ambience('stove',house.inside?.5:classVisit.fire?.35:0)
 audio.ambience('room-day',house.inside&&!twilight?.8:0)
 audio.ambience('gathering',classVisit.fire?.7:0)
 // The water steps back behind voices and is silent in the frozen memory.
 const frozen=story.indoors||story.pond.showingPage
 audio.pond(9,26,pos,frozen?0:story.busy&&!story.pond.sailing&&!story.pond.looking?.5:1)
 if(story.indoors){draw(true);return}
 birds(dt,pos)
 cat.update(dt,pos)
 hens(dt,pos)
 butterflies(dt,false,false)
 candles(performance.now()/1000)
 advanceWind(dt)
 season(dt)
 windows()
 draw(story.pond.sailing)
}
function tick(now){
 const elapsed=Math.max(0,Math.min(.5,(now-previous)/1000))
 if(active&&!house.book.open&&!story.reading)frame(Math.min(.06,elapsed),elapsed)
 previous=now
 requestAnimationFrame(tick)
}
loading(95)
await picturesReady()
await score?.ready
score?.rest()
frame(0)
// One lamp in a room, two at the tavern, a lantern more on the way home and
// five during the evening class, when the tavern is lit as well.
await draw.warm(1,2,3,5)
await loading(100)
fetchPictures()
play(true)
requestAnimationFrame(tick)
