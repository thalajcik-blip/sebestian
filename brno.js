// Chapter IV, August 1850. Loaded by menu.js for ?chapter=4.
// This is the loop, the story is in brno-day.js.
import * as T from 'three'
import {fetchPictures,picturesReady} from './pictures.js'
import {canvas,audioContext,loading} from './menu.js?three'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {walker} from './walker.js?levels'
import {soundscape} from './sound.js?levels'
import {voices,four} from './summer-voice.js'
import {views} from './view.js?hud'
import {post} from './post.js?levels'
import {advanceWind,windShadows} from './breeze.js?canopy'
import {orchard} from './orchard.js?summer'
import {oakBark} from './summer-logs.js'
import {linen} from './summer-linen.js'
import {unstuck} from './unstuck.js'
import {square,limes,columnAt,fountainAt} from './brno-square.js'
import {carve} from './brno-column.js'
import {walkable,reach,away} from './brno-ground.js'
import {daylight,parts} from './brno-light.js'
import {townsfolk} from './brno-people.js'
import {pigeons} from './brno-pigeons.js'
import {townDay} from './brno-day.js'

loading(5)
const render=new T.WebGLRenderer({canvas,antialias:false})
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.045,340)
const recordings=voices(audioContext,{chapter:'four',files:four})
const audio=soundscape(limes,audioContext,'town',null,recordings)
const bark=await new T.TextureLoader().loadAsync('tree.png')
loading(15)
const day=daylight(scene)
await carve()
const fountain=square(scene)
loading(35)
// The road in the epilogue is not paved.
let story=null
const tread=(...step)=>audio.contact(...step,story?.away?'steps-dirt':undefined)
const player=await walker(scene,tread,e=>{if(e.total>0)loading(35+32*e.loaded/e.total)},false,linen)
loading(68)
const view=views(scene,cam,[],[],reach)
function add(g,m,x,y,z){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);windShadows(o);o.receiveShadow=o.castShadow=true;scene.add(o);return o
}
orchard(limes,bark,add,view.overview,null,null,day.dusk,oakBark())
const grove=(places,root)=>orchard(places,bark,(...tree)=>{const o=add(...tree);root.add(o);return o},view.overview,null,null,day.dusk,oakBark())
const folk=await townsfolk(scene),flock=pigeons(scene,d=>audio.flutter?.(d))
loading(83)
// The dust in the air is lit evenly. The village has a baked volume here.
const probes=new T.Data3DTexture(Uint8Array.from({length:5*3*48*4},(_,i)=>[150,146,138,255][i%4]),5,3,48)
probes.minFilter=probes.magFilter=T.LinearFilter;probes.needsUpdate=true
const draw=post(render,scene,cam,day.sun,probes,touchDevice)

const $=q=>document.querySelector(q),start=$('#startGame'),keys=new Set()
// He comes by the street from the east. ?cas= picks a part of the day.
const pos=new T.Vector3(25.4,0,-1),vel=new T.Vector3(),order=Object.keys(parts)
const fixed=new URLSearchParams(location.search).get('cas')
let part=parts[fixed]?fixed:'rano'
let yaw=Math.PI/2,pitch=-.02,active=false,step=0,previous=0,turning=false
player.root.rotation.y=yaw+Math.PI
const delta=new T.Vector3(),input=new T.Vector3(),up=new T.Vector3(0,1,0)
function light(){day.set(part);folk.crowd(day.part.people)}
light()
// The story moves the day, ?cas= overrules where it starts.
const sunlight={sun:day.sun,sky:day.sky,shut:day.shut,visit:day.visit,get name(){return day.part.name},set(key,first){if(first&&parts[fixed])return;part=key;light()}}
const obstacles=[]
story=await townDay({scene,cam,pos,player,obstacles,folk,flock,touch:touchDevice,audio,grove,light:sunlight})
fetchPictures()
// Only the prologue needs its voice at once.
if(!story.resumed)await recordings?.ready
recordings?.rest()
if(story.resumed&&!story.jailed){const [x,z,facing]=story.start??[-15,3.2,-1.1-Math.PI];pos.set(x,0,z);yaw=facing-Math.PI;player.root.rotation.y=yaw+Math.PI}
// People keep clear of the camera of a scene.
if(story.jailed)yaw=story.turned()
const eye={p:cam.position,mesh:{id:0},still:true,pace:0,rest:0}
// T shows the next part of the day, for looking around.
async function later(){
 if(turning||story.busy||story.indoors)return
 turning=true
 canvas.style.transition='opacity .45s';canvas.style.opacity=0
 await new Promise(done=>setTimeout(done,470))
 part=order[(order.indexOf(part)+1)%order.length];light()
 // The picture adapts to the new light while it is still dark.
 await new Promise(done=>setTimeout(done,260))
 canvas.style.opacity=1;turning=false
}
function look(dx,dy){
 led=0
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
start.onclick=()=>{play(true);if(!story.reading&&!story.mouse)capture()}
// Scenes with buttons on the screen set the mouse free and take it back after.
let free=false,market=null,murmur=-1
function pointer(){
 if(free===story.mouse)return
 free=story.mouse
 if(!free)capture()
 else document.exitPointerLock?.()
}
story.onclose=()=>{keys.clear();previous=performance.now();if(active&&!story.reading&&!story.mouse)capture()}
if(!touchDevice){
 document.onpointerlockchange=()=>{if(active&&!story.reading&&!story.mouse&&!document.pointerLockElement)play(false)}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 document.onmousemove=e=>{if(e.buttons||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)}
}
window.onkeydown=e=>{
 if(!active||e.repeat||story.reading||e.ctrlKey||e.metaKey||e.altKey)return
 keys.add(e.code)
 if(e.code==='Escape')play(false)
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
 if(e.code==='KeyT')later()
 if(e.code==='KeyE')story.interact()
 if(e.code==='KeyQ')story.toggle()
 const panel={KeyR:story.openCase,KeyJ:story.openJournal,KeyV:story.openAlbum,KeyI:story.openCard}[e.code]
 if(panel){panel();keys.clear()}
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()

// Seconds since the player last turned the view.
let led=9,hindered=0
const near=([x,z],r)=>Math.hypot(pos.x-x,pos.z-z)<r
const place=()=>near(columnAt,5.2)?'Mariánský sloup':near(fountainAt,4.2)?'Kašna':pos.x<-6&&pos.x>-11&&Math.abs(pos.z)<3.4?'Kostel sv. Mikuláše':
 pos.x<-5&&pos.x>-9&&pos.z<-3?'Krámky u zdi':pos.x>-6&&pos.x<12&&pos.z>7.9&&pos.z<13?'Městská strážnice':'Velké náměstí'
const apart=(x,z)=>obstacles.every(([a,,b,w,,d])=>Math.abs(x-a)>w/2+.3||Math.abs(z-b)>d/2+.3)
const open=(x,z)=>walkable(x,z)&&folk.free(x,z)&&apart(x,z)
function frame(dt){
 const pad=controls.input
 input.set(keys.has('KeyD')-keys.has('KeyA'),0,keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 input.applyAxisAngle(up,yaw).multiplyScalar(keys.has('ShiftLeft')||pad.run?3.6:1.95)
 if(story.busy){vel.setScalar(0);input.setScalar(0)}
 // The constable leads him: he walks by himself and only the look is free.
 const lead=story.lead(dt)
 if(lead){
  input.subVectors(lead,pos).setY(0);const left=input.length();input.setLength(left<.06?0:Math.min(2.4,left*3))
  if((led+=dt)>1.6&&left>.05){const way=Math.atan2(-input.x,-input.z)-yaw;yaw+=Math.atan2(Math.sin(way),Math.cos(way))*(1-Math.exp(-dt*1.1))}
 }
 vel.lerp(input,1-Math.exp(-dt*10))
 const clear=story.indoors?story.passable:lead?walkable:open
 if(!story.busy)unstuck(pos,clear)
 delta.copy(pos)
 let held=false
 for(const a of ['x','z']){
  pos[a]+=vel[a]*dt
  const out=!story.indoors&&away(pos.x,pos.z)
  // On the way with the constable he waits a moment for whoever is still there.
  const wait=lead&&hindered<2&&folk.blocked(delta,pos.x,pos.z)
  if(wait)held=true
  if(out||wait||!clear(pos.x,pos.z)){pos[a]=delta[a];vel[a]=0}
  if(out)story.leaving()
 }
 hindered=held?hindered+dt:0
 delta.subVectors(pos,delta)
 story.walk(dt,delta)
 step+=delta.length()*4.4
 view.update(pos,yaw,pitch,step,Math.min(1,vel.length()*.5),dt,story.indoors)
 if(story.indoors&&!story.staged)story.camera(yaw,pitch,view)
 player.update(pos,delta,dt,!view.firstPerson||story.staged,true,story.pose())
 $('b').hidden=!view.firstPerson||story.staged
 story.update(dt,delta.length(),controls)
 pointer()
 yaw=story.turned()??yaw
 $('aside').textContent=story.busy?'':story.indoors?'Šatlava':place()
 const shown=folk.others.includes(eye)
 if(story.staged!==shown)shown?folk.others.splice(folk.others.indexOf(eye),1):folk.others.push(eye)
 if(!story.indoors){
  folk.update(dt,pos)
  flock(dt,pos,folk.people)
  day.flicker(previous/1000)
 }
 // Murmur of the square, quieter in the morning and after dark.
 const crowd=story.indoors||story.covered||story.away?0:day.part.people
 if(crowd&&!market)market=audio.voices?.effects.start('market',1.5)
 if(market&&crowd!==murmur)market.gain(murmur=crowd)
 audio.ambience('gathering',market?0:.16*crowd)
 // Water and cooing grow as he comes nearer.
 const outside=!(story.indoors||story.covered||story.away)
 if(outside)fountain.advance(dt)
 nearby('fountain',outside?Math.hypot(pos.x-fountainAt[0],pos.z-fountainAt[1]):99,2.5,15)
 nearby('pigeons-coo',outside?flock.nearest(pos):99,1.2,8)
 // The draught in the cell steps back for prayers, memories and songs.
 ambient('cell-night',story.indoors&&!story.covered?story.hush?.3:1:0)
 // The map of the journey has his accordion, so the music of the chapter waits.
 audio.update(pos,yaw,story.hush||story.covered?'room':story.indoors?'cell':null)
 advanceWind(dt)
 // Walking people would smear in the frames kept for a still camera.
 if(!story.covered)draw(true)
}
const around={}
function nearby(name,d,full,gone){ambient(name,(1-T.MathUtils.smoothstep(d,full,gone))**2)}
// A loop that starts with its first need and later only changes its level.
function ambient(name,level){
 const one=around[name]??={level:0}
 if(!one.sound&&level)one.sound=audio.voices?.effects.start(name,1)
 if(one.sound&&(Math.abs(level-one.level)>.01||!level&&one.level))one.sound.gain(one.level=level)
}
function tick(time){
 const elapsed=Math.max(0,Math.min(.06,(time-previous)/1000))
 previous=time
 if(active&&!story.reading)frame(elapsed)
 requestAnimationFrame(tick)
}
loading(95)
frame(0)
// Both numbers of lamps the day can show.
await picturesReady()
if(!story.jailed){day.set('poledne');await draw.warm(0,2);light()}
else await draw.warm(0)
await loading(100)
play(true)
requestAnimationFrame(tick)
