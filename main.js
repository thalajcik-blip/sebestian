import {picturesReady,fetchPictures} from './pictures.js'
import {village} from './village.js?levels'
import {advanceWind} from './breeze.js?canopy'
import {actionPrompt} from './action-prompt.js'
import {historyCard} from './history-card.js?stack'
import {journal} from './journal.js?stack'
import {discoveries,clearFind} from './discoveries.js?stack'
import {melody} from './melody.js?octave'
import {packing} from './packing.js?voice'
import {chapter,road} from './chapter.js?courtyard'
import {journey} from './journey.js?pin'
import {roadman} from './tomas.js?slim'
import {meeting} from './meeting.js?jancik'
import {houseKeys} from './house-keys.js?family'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {benchMusic} from './performance.js?bench'
import {accordion} from './accordion.js?music'
import {chapelPrayer} from './prayer.js?kneel'
import {feeding} from './feeding.js?bench'
import {harvest} from './harvest.js?voice'
import {appleTree} from './apples.js?gamevoices'
import {chopping} from './chopping.js?voice'
import {woodpile,blockX,blockZ,blockDistance} from './woodpile.js?axe'
import {gardenBench,plainBench,doorstepSeat} from './bench.js?seat'
import {windlass} from './windlass.js?water'
import {wellStone} from './well-stone.js'
import {belfry} from './belfry.js?journey'
import {cx,cz} from './chapel.mjs'
import {oldCross} from './wayside-cross.js'
import {paintTavern} from './folk.js?round'
import {fallingLeaves} from './falling-leaves.js'
import {yardCat} from './cat.js?kitten'
import {catWater} from './cat-water.js?lines'
import {poultry} from './chickens.js?voice'
import {songbirds} from './birds.js?voice'
import {soundscape} from './sound.js?levels'
import {canvas,audioContext,loading} from './menu.js?three'
import {walker,packedWalkSpeed,freeWalkSpeed} from './walker.js?levels'
import {orchard} from './orchard.js?nestView'
import {oakBark} from './summer-logs.js'
import {linen} from './summer-linen.js'
import {autumn} from './autumn.js'
import {autumnFilms} from './autumn-films.js'
import {views} from './view.js?hud'
import * as T from 'three'
import {furnish} from './details.js?books'
import {bookPacking} from './books.js?cabinet'
import {post} from './post.js?levels'
const $=q=>document.querySelector(q),V=T.Vector3
const start=$('#startGame')
const {render,scene,cam,world,tree,trees,boxes,stops,obstacles,sun,probes,add,maps,submit,flush,gate,fenceSeats,glazing,meadow,passable}=await village(canvas,loading,touchDevice)
const audio=soundscape(trees,audioContext)
const story=chapter(audio)
loading(35)
// Weight the two parallel downloads by model size. Without Content-Length
// the completion of each parsed model still advances the meter.
const modelProgress=[0,0]
async function loadModel(index,load){
 function report(fraction){
  modelProgress[index]=fraction
  loading(35+32*modelProgress[0]+18*modelProgress[1])
 }
 const model=await load(event=>{
  if(event.total>0)report(.95*Math.min(1,event.loaded/event.total))
 })
 report(1)
 return model
}
const [player,tom]=await Promise.all([
 loadModel(0,progress=>walker(scene,audio.contact,progress,false,linen)),
 loadModel(1,progress=>roadman(scene,progress))
])
const books=bookPacking(scene,player,maps[1],audio)
let minigame=null
function finishGame(success){
 const game=minigame
 minigame=null
 if(game!==diary.open&&(!success||game===openMelody))audio.stopCues()
 keys.clear()
 controls.show(active)
 if(success){
  if(game===openAlmara)books.start()
  else if(game===catching.open)apples.caught(success)
  else if(game===openMelody)music.interact(pos,true)
 }
 if(active&&!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
}
const openAlmara=packing(audio,finishGame)
const openMelody=melody(audio,finishGame,toggleAudio)
function startGame(open){
 if(minigame)return
 historyHints.update(null)
 minigame=open
 reading=false
 vel.set(0,0,0)
 keys.clear()
 controls.show(false)
 document.exitPointerLock?.()
 open()
}
const doorKeys=houseKeys(scene,player,audio)
const conversation=meeting(scene,tom,player,doorKeys,audio,books,gate.leaf,world.bench)
const view=views(scene,cam,boxes,trees)
const apples=appleTree(add,audio,()=>startGame(catching.open))
const {seats:branches,crowns,nest,nestDepth,map:leafTexture}=orchard(trees,tree,add,view.overview,submit,apples,null,oakBark(),scene.userData.dusk)
const catching=harvest(scene,player,apples,audio,finishGame)
flush()
const birds=songbirds(scene,branches,fenceSeats,location.search.includes('stats'),()=>remark('birds'))
furnish(add,maps)
// The inn in the middle of the north row keeps its painted front.
const inn=new T.Group()
inn.position.z=-16.5
scene.add(inn)
paintTavern(inn,false)
const feed=feeding(scene,add,maps,audio)
plainBench(add,gardenBench(add,world))
obstacles.push([doorstepSeat.x,0,doorstepSeat.z,doorstepSeat.width,.44,doorstepSeat.depth],
 [doorstepSeat.x,0,doorstepSeat.z+.38,.5,.5,.54])
const music=benchMusic(world.bench,accordion(add,world.bench),audio,player,books)
const firewood=chopping(scene,woodpile(add,maps),player,audio,finishGame)
const prayer=chapelPrayer(scene,audio,maps[1])
const bell=belfry(add,maps,audio)
wellStone(add)
const well=windlass(add,maps,audio)
const updateWindows=glazing()
let flutter
meadow(free,(x,z,r)=>clearFind(x,z)||feed.cleared(x,z)||blockDistance(x,z)<.98+.11*r,
 (...args)=>secrets.butterfly(...args)).then(update=>flutter=update)
const draw=post(render,scene,cam,sun,probes,touchDevice),keys=new Set(),pos=new V(.7,0,9),vel=new V()
let yaw=.10,pitch=-.07,active=false,drag=false,step=0,near,reading=false
const atSister=new URLSearchParams(location.search).has('marianna')
if(atSister){
 pos.copy(conversation.visits.sister.root.position)
 pos.x+=1.46
 yaw=Math.PI/2;pitch=-.14
 view.toggle()
}
const atKeys=new URLSearchParams(location.search).has('klice')
if(atKeys){
 pos.set(-1.48,0,3.21)
 yaw=Math.PI/2;pitch=-.22
 view.toggle()
}
const atFeed=new URLSearchParams(location.search).has('zrni')
const atDish=new URLSearchParams(location.search).has('miska')
if(atFeed||atDish){
 pos.set(...(atFeed?[feed.sack.x+.91,0,feed.sack.z-.45]:[-.72,0,2.17]))
 yaw=atFeed?2.03:1.603
 pitch=atFeed?-.81:-.788
 view.toggle()
}
const atApple=new URLSearchParams(location.search).has('jablon')
if(atApple){
 pos.set(1.83,0,5.25)
 yaw=Math.atan2(pos.x-3,pos.z-5)-1.12
 pitch=-.07
}
const atBlock=new URLSearchParams(location.search).has('spalek')
if(atBlock){
 pos.set(-.12,0,10.81)
 yaw=Math.atan2(pos.x-blockX,pos.z-blockZ)
 pitch=-.437
 view.toggle()
}
const atBench=new URLSearchParams(location.search).has('lavicka')
if(atBench){
 pos.set(.47,0,7.77)
 yaw=Math.atan2(pos.x-world.bench.x,pos.z-world.bench.z)
 pitch=-.304
 view.toggle()
}
const atAccordion=new URLSearchParams(location.search).has('harmonika')
if(atAccordion){
 pos.set(world.bench.x+.84,0,world.bench.z+.29)
 yaw=Math.atan2(.824,-.454)
 pitch=-.84
 if(!view.firstPerson)view.toggle()
}
const atVine=new URLSearchParams(location.search).has('vinic')
if(atVine){
 pos.set(5.65,0,-.38)
 yaw=-1.01
 pitch=.04
 view.toggle()
}
const atHome=new URLSearchParams(location.search).has('dum')
const atFolk=new URLSearchParams(location.search).has('naves')
if(atHome||atFolk){
 pos.set(...(atHome?[3.8,0,6.65]:[2.26,0,-10.55]))
 yaw=atHome?1.485:-1.65
 pitch=atHome?.069:.082
 view.toggle()
}
const atRope=new URLSearchParams(location.search).has('zvon')
const atCrank=new URLSearchParams(location.search).has('rumpal')
if(atCrank){
 pos.set(3.958,0,-8.58)
 yaw=1.74
 pitch=.03
 player.root.rotation.y=-.645
}
const atTracks=new URLSearchParams(location.search).has('stopy')
const atCap=new URLSearchParams(location.search).has('hrib')
if(atTracks||atCap){
 if(atCap)pos.set(3.55,0,-10.65)
 else pos.set(.45,0,-1.03)
 yaw=atCap?-.61:0;pitch=atCap?-.92:-.91
 if(!view.firstPerson)view.toggle()
}
const atNest=new URLSearchParams(location.search).has('hnizdo')
if(atNest){
 pos.set(nest.x+.48,0,nest.z+1.52)
 yaw=Math.atan2(pos.x-nest.x,pos.z-nest.z)
 pitch=.86
 if(!view.firstPerson)view.toggle()
}
const atClover=new URLSearchParams(location.search).has('ctyrlistek')
if(atClover){
 pos.set(1.86,0,10.22)
 yaw=0;pitch=-.82
 if(!view.firstPerson)view.toggle()
}
const atRoof=new URLSearchParams(location.search).has('krov')
const atWell=atRoof||new URLSearchParams(location.search).has('studna')
const atChapel=new URLSearchParams(location.search).has('kaplicka')
if(atChapel&&!atWell){
 pos.set(1.6,0,cz-3.55)
 yaw=Math.atan2(pos.x-cx,pos.z-cz)
 pitch=.312
 view.toggle()
}
if(atRoof){
 pos.set(5.1,0,-6.25)
 yaw=1.057;pitch=.435
 if(!view.firstPerson)view.toggle()
}else if(atWell){
 pos.set(4.08,0,-7.16)
 yaw=.86
 pitch=-.32
 view.toggle()
}
if(atRope){
 pos.set(cx+1.85,0,cz)
 yaw=Math.PI/2
 pitch=-.34
 if(!view.firstPerson)view.toggle()
}
const atPrayer=new URLSearchParams(location.search).has('modlitba')
if(atPrayer){
 pos.set(cx+.24,0,cz-.15)
 yaw=Math.PI/2
 pitch=.12
 view.toggle()
}
const atTom=new URLSearchParams(location.search).has('tomas')
if(atTom){
 pos.copy(tom.position);pos.z+=3.8
 yaw=0;pitch=-.19
 if(!view.firstPerson)view.toggle()
}
const atNeighbor=new URLSearchParams(location.search).get('soused')
if(atNeighbor==='1'||atNeighbor==='2'){
 const distant=new URLSearchParams(location.search).has('odstup')
 pos.set(conversation.visits.homes[Number(atNeighbor)-1].x,0,distant?-11.45:-14.3)
 yaw=0;pitch=atNeighbor==='2'?-.28:-.05
 if(distant&&atNeighbor==='2'){
  pos.set(3.42,0,-12.68)
  yaw=Math.atan2(pos.x-doorstepSeat.x,pos.z-doorstepSeat.z)
  pitch=-.22
 }
 if(!view.firstPerson)view.toggle()
}
const atBooks=new URLSearchParams(location.search).has('knihy')
if(atBooks){
 pos.set(-.94,0,4.63)
 yaw=Math.PI/2;pitch=-.38
 if(!view.firstPerson)view.toggle()
}
const atFields=new URLSearchParams(location.search).has('krajina')
if(atFields){
 pos.set(-7.3,0,road.z)
 yaw=Math.PI/2;pitch=.025
 if(!view.firstPerson)view.toggle()
}
const normalStart=![atTracks,atCap,atNest,atClover,atFields,atSister,atNeighbor,atBooks,atTom,atKeys,atVine,atAccordion,atPrayer,atFeed,atDish,atCrank,atApple,atBlock,atBench,atHome,atFolk,atRope,atWell,atChapel].some(Boolean)

let entered=false,walked=0,running=0,trip=0
let flockQuiet=0
function remark(name){
 if(story.active||minigame||music.active||prayer.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy||feed.busy)return
 if(name==='birds'||name==='hens'){
  // Share a minute of gameplay between alarms, even from different flocks.
  if(flockQuiet<=0&&audio.once(name))flockQuiet=60
  return
 }
 audio.say(name,name,true)
}
function journeyVoice(lastPos){
 const ready=checklist.ready()
 if(lastPos.z>=1&&pos.z<1){
  if(books.packed&&music.carrying&&doorKeys.taken)audio.once('bless-home','home',false)
  else remark('journey')
 }
 // Only prompt for missing items on the road out, never on a trip to the well.
 if(!ready&&pos.distanceTo(road)<2.5){
  if(!books.packed)audio.once('empty-pack')
  else if(!music.carrying)audio.once('forgot-music')
  else if(doorKeys.taken&&!conversation.done)audio.once('find-tomas')
  return
 }
 if(!books.packed){
  if(books.prompt(pos))audio.once('choose-books','books')
  else if(music.near(pos))audio.once('books-first')
 }
 waterRun.observe(pos)
 const dx=tom.position.x-pos.x,dz=tom.position.z-pos.z,d=Math.hypot(dx,dz)
 if(!conversation.done&&d<6&&(-dx*Math.sin(yaw)-dz*Math.cos(yaw))>.55*d){
  audio.once('spot-tomas')
 }
 if(doorKeys.taken&&books.packed&&music.carrying&&pos.z>1&&pos.z<4&&Math.sin(yaw)>.6)
  audio.once('goodbye-home','home')
 if(ready)audio.once('ready-to-go')
}
function travelVoice(dt,speed){
 if(!dt||music.active||prayer.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)return
 if(speed>.16){
  walked+=dt
  if(speed>1.2){
   if(running<2&&running+dt>=2)remark('run')
   running+=dt
  }else if(walked>=9){
   remark(books.packed&&trip++%2?'load':'walking')
   walked=0
  }
 }else{
  if(running>1.5)remark('rest')
  running=0;walked=0
 }
}
function play(v){
 if(story.ended)return
 story.pause(!v)
 conversation.pause(!v)
 if(!v){music.stop();historyHints.update(null)}
 controls.show(v)
 audio.play(v)
 if(v&&!entered){
  entered=true
  if(normalStart)story.begin(false,pos)
 }
 $('#view').hidden=!v;active=v;vel.set(0,0,0);$('main').inert=v;keys.clear();$('main').style.opacity=v?0:1;start.disabled=v;$('b').hidden=!v||!view.firstPerson
 if(!v){showAction('');$('aside').textContent='';start.textContent='Pokračovat　 →'}
}
function look(dx,dy){
 if(secrets.busy||historyHints.visible)return
 if(story.active)return
 if(!active||conversation.active||books.busy||waterRun.busy||doorKeys.busy||music.active||prayer.active)return
 yaw-=dx;pitch=T.MathUtils.clamp(pitch-dy,-1.45,1.45)
}
function camera(){
 if(secrets.busy||historyHints.visible)return
 if(story.active)return
 if(active&&!conversation.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!music.active&&!prayer.active){view.toggle();$('b').hidden=!view.firstPerson}
}
function toggleAudio(){
 const enabled=audio.toggle()
 $('#muted').hidden=enabled
 $('#sound').textContent=enabled?'Vypnout zvuk':'Zapnout zvuk'
 $('#volume').setAttribute('aria-pressed',String(!enabled))
}
function atBenchActions(){
 return active&&!story.active&&!music.active&&!conversation.active&&!prayer.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!feed.busy&&music.near(pos)
}
function playSong(){
 if(!atBenchActions()||secrets.busy||minigame)return
 startGame(openMelody)
}
function canLeave(){
 return checklist.ready()&&pos.distanceTo(road)<1.55&&!feed.busy&&!apples.gathering&&!prayer.active&&!music.active&&!conversation.active&&!waterRun.busy&&!doorKeys.busy
}
function interact(){
 if(active&&secrets.inspecting){secrets.interact(pos);return}
 if(!active||minigame||secrets.busy)return
 if(story.active){story.finish();return}
 if(canLeave()){
  vel.set(0,0,0);keys.clear();reading=false
  story.begin(true,pos)
  return
 }
 if(active&&conversation.active){conversation.finish();return}
 if(active&&!feed.busy&&!music.active&&!prayer.active&&!doorKeys.busy&&!books.busy&&!waterRun.busy&&conversation.start(pos)){
  vel.set(0,0,0);reading=false;return
 }
 if(!active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)return
 if(conversation.prompt(pos))return
  if(music.active||atBenchActions()){music.interact(pos);vel.set(0,0,0);reading=false}
  else if(prayer.active||prayer.prompt(pos)){prayer.interact(pos);vel.set(0,0,0);reading=false}
  else if(!feed.busy&&waterRun.prompt(pos)){waterRun.interact(pos);vel.set(0,0,0);reading=false}
  else if(feed.prompt(pos)){feed.interact(pos,yaw);vel.set(0,0,0)}
  else if(!books.packed&&books.prompt(pos))startGame(openAlmara)
  else if(doorKeys.prompt(pos)){doorKeys.interact(pos);vel.set(0,0,0);reading=false}
  else if(firewood.prompt(pos))startGame(firewood.open)
  else if(apples.prompt(pos)){apples.interact(pos);if(apples.gathering)vel.set(0,0,0)}
  else if(bell.prompt(pos))bell.pull(pos)
  else if(secrets.prompt&&!well.prompt(pos)){
   vel.set(0,0,0);reading=false;secrets.interact(pos)
  }
  else if(near&&!well.near(pos)){
   reading=!reading
   if(reading)audio.say('orchard-road')
  }
}
const promptPanel=$('article')
const showAction=actionPrompt(promptPanel,touchDevice)
const controls=touchControls(canvas,{look,camera,interact,playSong,audio:toggleAudio,pause:()=>play(false)})
start.onclick=()=>{
 play(true)
 if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
}
document.onpointerlockchange=()=>{if(active&&!document.pointerLockElement&&!touchDevice&&!minigame&&!historyHints.visible)play(false)}
if(!touchDevice){
 // Pointer lock routes mouse clicks to the canvas instead of the HUD.
 promptPanel.onclick=()=>{if(promptPanel.dataset.discovery)interact()}
 canvas.onclick=()=>{if(document.pointerLockElement===canvas&&promptPanel.dataset.discovery)interact()}
 canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>drag=false
 document.onmousemove=e=>{
  if(drag||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)
 }
}
window.onkeydown=e=>{
 if(!active||minigame||historyHints.visible)return
 if(active&&e.code==='KeyI'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  historyHints.open()
  return
 }
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyJ')diary.launch.click()
 if(e.code==='KeyQ')checklist.switchList()
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
 if(e.code==='Escape')play(false)
 if(e.code==='KeyE')interact()
 if(e.code==='KeyF')playSong()
}
window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear()
function free(x,z){
 return passable(x,z)&&!feed.blocked(x,z)&&blockDistance(x,z)>.63
}
const windView=new V()
const season=autumn(scene,sun,{trees,boxes,free,map:leafTexture})
story.stage(autumnFilms({scene,player,tom,visits:conversation.visits,season}))
const drift=fallingLeaves(crowns,leafTexture,add,free,location.search.includes('stats'))
const cat=yardCat(scene,free,(p,q,pitch)=>{audio.meow(p,q,pitch);remark("cat")},location.search.includes('stats'))
const diary=journal(finishGame,audio)
const secrets=discoveries(scene,diary,cat,player,audio,nest)
diary.launch.onclick=()=>{
 if(!active||minigame||story.active||conversation.active||prayer.active||music.active||books.busy||waterRun.busy||doorKeys.busy||apples.gathering||feed.busy||secrets.busy)return
 startGame(diary.open)
}
const waterRun=catWater(scene,player,feed,well,audio,cat)
const hens=poultry(scene,(x,z)=>free(x,z)&&Math.hypot(x-cat.position.x,z-cat.position.z)>.51,location.search.includes('stats'),audio.poultry,()=>remark("hens"))
const checklist=journey({firewood,books,music,doorKeys,conversation,feed,waterRun,apples,prayer,bell,tom,bench:world.bench,touch:touchDevice})
// Looking at a card suspends the current scene without entering the pause
// menu, advancing dialogue, or changing story and journal progress.
let restoreLock=false
const historyHints=historyCard(()=>{
 restoreLock=document.pointerLockElement===canvas
 drag=false
 keys.clear()
 vel.set(0,0,0)
 controls.show(false)
 story.pause(true)
 conversation.pause(true)
 if(restoreLock)document.exitPointerLock()
},()=>{
 keys.clear()
 if(!active)return
 story.pause(false)
 conversation.pause(false)
 controls.show(true)
 if(restoreLock)canvas.requestPointerLock?.()?.catch(()=>{})
})
function currentHistoryTopic(){
 if(!active)return null
 if(story.active)return story.historyTopic
 if(secrets.busy||music.active||prayer.active||waterRun.busy||doorKeys.busy||feed.busy||apples.gathering)return null
 if(books.busy)return 'green_almarka'
 const topic=conversation.historyTopic(pos)
 if(topic||conversation.active)return topic
 if(books.prompt(pos))return books.packed?'green_almarka':'books_and_spolky'
 if(music.near(pos))return 'harmonica'
 if(Math.abs(pos.x-cx)<3.2&&Math.abs(pos.z-cz)<2.5)return 'blazovice_bell'
 if(pos.distanceTo(road)<2.6)return 'departure'
 if(Math.hypot(pos.x-oldCross[0],pos.z-oldCross[1])<2.8)return 'kosmak_boy'
 return null
}
let prev=performance.now(),frames=[]
function tick(now){
 if(historyHints.visible){prev=now;requestAnimationFrame(tick);return}
 const dt=active?Math.min(.06,(now-prev)/1000):0;frames.push(now-prev);prev=now
 secrets.advance(dt)
 if(minigame){
  if(frames.length===90){
   if((minigame===catching.open||minigame===firewood.open)&&location.search.includes('stats')){
    frames.sort((a,b)=>a-b)
    console.info('Minigame 90 frames median/p95 ms',frames[45],frames[85])
   }
   frames=[]
  }
  audio.update(pos,yaw,minigame===openMelody)
  if(minigame===catching.open||minigame===firewood.open){
   const elapsed=document.hidden?0:dt
   if(minigame===firewood.open)firewood.update(elapsed,cam)
   else{
    catching.update(elapsed,cam)
    hens(elapsed,player.root.position,catching.food,()=>{})
   }
   advanceWind(elapsed)
   updateWindows()
   draw(true)
  }
  requestAnimationFrame(tick)
  return
 }
 const lastPos=pos.clone()
 const pad=controls.input
 const walkSpeed=books.packed?packedWalkSpeed:freeWalkSpeed
 const input=new V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 input.applyAxisAngle(new V(0,1,0),yaw)
 const crankKey=active&&!story.active&&!conversation.active&&(keys.has('KeyE')||pad.held)&&!input.lengthSq()
 if(well.approach(pos,dt,crankKey))vel.set(0,0,0)
 vel.lerp(input.multiplyScalar(active&&!story.active&&!conversation.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!music.active&&!prayer.active&&!apples.gathering&&!secrets.busy&&!feed.busy?(keys.has('ShiftLeft')||pad.run?3.7:walkSpeed):0),1-Math.exp(-dt*10))
 for(let a of ['x','z']){
 let t=pos.clone();t[a]+=vel[a]*dt
 if(free(t.x,t.z)&&t.distanceTo(tom.position)>.84&&t.distanceTo(conversation.visits.sister.root.position)>.69)pos.copy(t);else vel[a]=0
 }
 story.update(dt,pos)
 if(story.ended){
  historyHints.update(null)
  controls.show(false)
  showAction('');$('aside').textContent=''
  $('#view').hidden=$('b').hidden=true
  checklist.update(false,true,false,cam,0)
  audio.play(false)
  return
 }
 const praying=prayer.update(dt,pos)
 const performing=music.update(dt,pos)
 doorKeys.update(dt)
 books.update(dt)
 waterRun.update(dt)
 conversation.update(dt,pos)
 const cinematic=!!(secrets.busy||story.active||praying||music.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)
 const picking=apples.update(dt,pos,free)
 const delta=pos.clone().sub(lastPos)
 const speed=Math.min(1,delta.length()/Math.max(.001,dt)*.5)
 step+=delta.length()*4.4
 if(!story.active)travelVoice(dt,speed)
 if(dt&&!cinematic&&!feed.busy&&!apples.gathering)journeyVoice(lastPos)
 audio.update(pos,yaw,music.playing)
 const turning=well.update(dt,pos,crankKey)
 const feedingArm=feed.update(dt,pos)
 const ringing=bell.update(pos)
 secrets.stroke(dt,pos,free)
 player.update(pos,delta,dt,cinematic||!view.firstPerson,active,performing||praying||ringing||turning||feedingArm||picking)
 view.update(pos,yaw,pitch,step,speed,dt,story.active)
 flutter?.(dt,secrets.watching,secrets.inspecting)
 secrets.frame(cam,pos)
 nestDepth.value=secrets.inspectingNest?cam.position.distanceTo(nest)+.02:0
 prayer.frame(cam)
 music.frame(cam)
 doorKeys.frame(cam)
 books.frame(cam)
 waterRun.frame(cam)
 conversation.frame(cam,pos)
 story.frame(cam,pos)
 secrets.update(dt,pos,active&&!cinematic&&!feed.busy&&!apples.gathering&&!turning&&!ringing)
 historyHints.update(currentHistoryTopic())
 checklist.update(active,cinematic,view.overview.value,cam,dt,canLeave())
 $('#houseKeys').hidden=secrets.inspecting||!active||!doorKeys.carried
 if(active){
 $('#view').hidden=cinematic
 $('b').hidden=cinematic||!view.firstPerson
 near=stops.find(([x,z])=>Math.hypot(x-pos.x,z-pos.z)<(x===-2?1.9:2.45))
 if(!near||well.near(pos)||books.busy)reading=false
 const chapelHint=prayer.prompt(pos)
 const benchActions=atBenchActions()
 const hint=secrets.inspecting?'E　·　Zpět do hry':secrets.busy?'Kocour spokojeně přede…':story.active?story.prompt:canLeave()?'E　·　Vyrazit na cestu a ukončit kapitolu':benchActions?music.prompt(pos):books.busy?books.prompt(pos):conversation.prompt(pos)|| (music.active?music.prompt(pos):praying||chapelHint?chapelHint:(!feed.busy&&waterRun.prompt(pos))||feed.prompt(pos)||books.prompt(pos)||doorKeys.prompt(pos)||firewood.prompt(pos)||apples.prompt(pos)||bell.prompt(pos)||well.prompt(pos)||secrets.prompt||(near?(reading?near[3]:'E　·　'+near[2]+(near[0]===2?'　·　Klika je na východní straně':'')):'')||waterRun.hint(pos)||(doorKeys.carried&&!books.packed?'Zabal knihy u stolu před domem.':books.packed&&!music.carrying?'Zabal harmoniku u lavičky.':doorKeys.carried?'Najdi Tomáše na návsi mezi studnou a kapličkou.':conversation.done&&!conversation.visits.sister.done?'Marianna čeká na dvoře u vrat.':conversation.done&&!conversation.visits.done?conversation.visits.hint():''))
 if(!touchDevice){
  const clickable=secrets.inspecting||!!secrets.prompt&&hint===secrets.prompt
  if(clickable!==!!promptPanel.dataset.discovery){
   if(clickable)promptPanel.dataset.discovery='true'
   else delete promptPanel.dataset.discovery
   promptPanel.style.pointerEvents=clickable?'auto':''
   promptPanel.style.cursor=clickable?'pointer':''
  }
 }
 showAction(controls.display(hint,reading&&!story.active,cinematic,benchActions),benchActions)
 $('aside').textContent=secrets.inspecting||story.active||conversation.active?'':performing?(music.playing?'Hra na harmoniku':''):praying?'':pos.z<1?'Blažovická náves':'Kubínkův dvůr'
 }

 advanceWind(dt)
 drift(dt,pos,cam.getWorldDirection(windView))
 if(flockQuiet>0)flockQuiet-=dt
 birds(dt,pos)
 season.update(dt)
 season.dim(prayer.calm)
 cat.update(dt,pos)
 hens(dt,pos,feed.food,feed.peck)
 updateWindows()
 draw(cinematic)
 if(frames.length===90){
 if(location.search.includes('stats'))audio.stats()
 frames.sort((a,b)=>a-b);if(location.search.includes('stats'))console.info('90 frames median/p95 ms, x,z',frames[45],frames[85],pos.x,pos.z,cam.position.y,view.mode,player.legs.map(l=>l.foot.position.toArray().map(n=>n.toFixed(3)).join(",")).join(" / "));frames=[]
 }
 if(entered)requestAnimationFrame(tick)
}
loading(95)
await picturesReady()
tick(prev)
// The chapel lamp is lit during the prayer.
await draw.warm(1)
await loading(100)
fetchPictures()
prev=performance.now()
play(true)
requestAnimationFrame(tick)
