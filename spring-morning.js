import {furnish} from './spring-room.js'
import {home} from './spring-home.js'
import {articulation} from './articulation.js?lip2'
import * as T from 'three'
import {roadman} from './tomas.js'
import {villager} from './villagers.js?may'
import {actionPrompt} from './action-prompt.js'

const intro=[
 [0,'Na jaře roku 1844 rozkvetly blažovské sady jako každý rok.'],
 [6.65,'Šebestián Kubínek hospodařil v rodném domě číslo 30 se svou sestrou Mariankou.'],
 [13.08,'Rodiče už byli na pravdě Boží a sestra Veronika se provdala do Holubic.'],
 [19.06,'V Brně u Zábrdovic poznal Šebestián bratrstvo živého růžence.'],
 [24.19,'Patnáct lidí, z nichž se každý denně pomodlí jeden desátek.'],
 [29.11,'Dohromady celý růženec.'],
 [31.93,'A tak si umínil,'],
 [33.95,'že i v Blažovicích musí rozkvést růže.']
]
const roomAt=intro[2][0],roadAt=intro[3][0],arrivalAt=intro[6][0],introEnd=37.42
const talk=[
 [0,'Šebestiáne, ty jsi dneska nějak brzo na nohou. Copak zas vymýšlíš?',true],
 [5.87,'Ale Marianko, v Zábrdovicích se lidé scházejí k živému růženci.'],
 [10.78,'Patnáct lidí, to je jedna růže.'],
 [13.58,'Každý se denně pomodlí jeden desátek.'],
 [16.34,'Nikomu to nezabere moc času, a dohromady je z toho celý růženec.'],
 [21.54,'A ty bys takovou růži chtěl i u nás?',true],
 [24.53,'Chtěl. A nejen jednu.'],
 [27.22,'Ale dneska večer bych rád dal dohromady aspoň tu první.'],
 [31.46,'Tak se mnou počítej.',true],
 [33.11,'A v poledne zanes oběd babičce Rozálii.',true],
 [35.94,'Ta se modlí víc než my dva dohromady.',true]
]
// Boundaries land in the silences between the conversation and the two greetings.
const talkEnd=39.05
const greetings=[
 [talkEnd,41.8,'Copak, už máš všechny růžičky?'],
 [41.8,45.71,'Vidíš, a ty ses bál, že nikdo nepřijde.']
]
const remarks={
 morning:[0,3.37,'Tak, s Pánem Bohem do nového dne.'],
 entry:[3.98,8.65,'Tady klekával táta. Každé ráno a každý večer.'],
 return:[8.99,13.4,'Tak. A teď za Mariankou, ta už je jistě na nohou.']
}
const tasks=['Pomodlit se na tátově místě','Promluvit si s Mariankou','Zanést oběd babičce Rozálii','Odnést knihy do školy','Pozvat děti od broďáku','Získat sousedku a souseda','Napsat lístky s tajemstvími']

// A separate set above the village keeps the exterior collision mesh intact.
function roomSet(scene,wood){
 const room=new T.Group()
 room.position.y=50
 scene.add(room)
 // Worn grain follows the floorboards, fading out around each knee.
 const wear=document.createElement('canvas')
 wear.width=512;wear.height=256
 const brush=wear.getContext('2d')
 for(let i=0;i<2400;i++){
  const x=256+114*Math.sin(i*17.73)+76*Math.sin(i*3.1)
  const y=128+56*Math.sin(i*4.77)+43*Math.sin(i*2.013)
  const grain=brush.createLinearGradient(x-52,y,x+52,y)
  grain.addColorStop(0,'#ffe0ab00')
  grain.addColorStop(.5,'#ffdea52a')
  grain.addColorStop(1,'#ffdea500')
  brush.fillStyle=grain
  brush.fillRect(x-52,y,104,1+i%3)
 }
 const worn=new T.Mesh(new T.PlaneGeometry(1.48,.96),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(wear),transparent:true,color:0xc0834e,opacity:.18,depthWrite:false}))
 worn.rotation.x=-Math.PI/2;worn.position.y=.003;room.add(worn)
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const ctx=shade.getContext('2d')
 const shadow=ctx.createRadialGradient(64,64,0,64,64,64)
 shadow.addColorStop(0,'#1f0b04e0')
 shadow.addColorStop(.64,'#1f0b0470')
 shadow.addColorStop(1,'#1f0b0400')
 ctx.fillStyle=shadow
 ctx.fillRect(0,0,128,128)
 const shadeMap=new T.CanvasTexture(shade)
 function contact(x,z,w,d){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
   map:shadeMap,transparent:true,opacity:.92,depthWrite:false}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(x,.006,z)
  mesh.renderOrder=2
  room.add(mesh)
  return mesh
 }
 furnish(room,wood,contact)
 room.userData.shadow=contact(0,0,1.35,.96)
 room.userData.shadow.visible=false
 const light=new T.PointLight(0xffedce,1.85,7)
 light.position.set(.36,2.32,-1.93);room.add(light)
 room.visible=false
 return room
}

export async function morning(scene,cam,player,pos,wood,obstacles,touch,score,readMouth,bench){
 const template=await roadman(scene)
 scene.remove(template.root)
 articulation(template.root,false)(0)
 const jaw=articulation(player.root,true)
 const {x,z}=bench
 const sister=villager(scene,template.root,x,true,true,{z,height:.474})
 obstacles.push([x+.25,0,z,.79,1.4,.88])
 const meetingPoint=pos.clone()
 const room=roomSet(scene,wood)
 const $=q=>document.querySelector(q)
 const film=$('#film'),dialogue=$('#dialogue'),panel=$('#journey'),list=$('#tasks')
 const button=panel.querySelector('button'),article=$('article'),prompt=actionPrompt(article,touch)
 $('#film small').textContent='Kapitola I　◆　Jaro 1844'
 $('#film h2').textContent='Dům číslo 30'
 button.childNodes[1].textContent='Růže pro Blažovice'
 list.replaceChildren(list.firstElementChild)
 const ul=list.firstElementChild
 ul.setAttribute('aria-label','Růže pro Blažovice')
 const rows=tasks.map((text,i)=>{
  const li=document.createElement('li'),icon=document.createElement('i')
  icon.textContent=i+1;li.append(icon,text);ul.append(li)
  return li
 })
 const house=home(room,pos,cam,player,touch,refresh,
  name=>playLine('sebestian',remarks[name]),()=>joined,score,()=>!!lineTrack)
 const members=()=>Number(joined)+Number(house.done)
 house.badge.onclick=()=>openAlbum()
 function openAlbum(info=false){
  if(!running||sequence||house.busy)return
  expand(false)
  house.book.show(house.done,info)
 }
 let lineTrack=null,lineDuration=0,sequence=intro,time=0,joined=false,running=false
 function expand(open){
  list.hidden=!open
  button.setAttribute('aria-expanded',String(open))
 }
 button.onclick=()=>expand(list.hidden)
 function refresh(){
  panel.hidden=house.badge.hidden=!running||!!sequence||house.busy
  film.hidden=!running||!sequence
  $('#view').hidden=panel.hidden
  house.setVisible(running)
  article.hidden=!running
  dialogue.hidden=!running||(!sequence&&!lineTrack)
  $('#journey output').textContent=members()+'/15'
  $('#journey strong').textContent=house.done?(joined?'Zapsáno do alba vzpomínek.':tasks[1]):house.inside?tasks[0]:joined?'Vstup do světnice u lavičky.':tasks[1]
  if(house.done){
   rows[0].className='checked'
   rows[0].firstChild.textContent='✓'
  }
  if(joined){
   rows[1].className='checked'
   rows[1].firstChild.textContent='✓'
  }
 }
 const near=()=>pos.distanceTo(sister.root.position)<2.05
 function say(who,line){
  if(dialogue.textContent!==line){
   dialogue.dataset.speaker=who
   dialogue.textContent=line
  }
  dialogue.hidden=false
 }
 function playLine(track,[from,to,text]){
  lineTrack=track
  lineDuration=to-from
  time=0
  score?.speak(track,from,to)
  say(track==='marianka'?'Marianna':'Šebestián',text)
 }
 function endLine(){
  score?.finish()
  lineTrack=null
  dialogue.hidden=true
 }
 function finish(){
  if(sequence===intro)playLine('sebestian',remarks.morning)
  else{
   score?.finish()
   joined=true
  }
  sequence=null
  room.visible=false
  refresh()
 }
 function interact(){
  if(!running)return
  if(sequence){finish();return}
  if(house.busy||house.inside||house.prompt()){
   if(lineTrack==='marianka')endLine()
   expand(false)
   house.interact()
   return
  }
  if(!near())return
  if(joined){
   if(lineTrack==='marianka')return
   playLine('marianka',greetings[members()>=10?1:0])
   return
  }
  expand(false)
  lineTrack=null
  sequence=talk;time=0
  score?.speak('marianka',0,talkEnd)
  pos.copy(meetingPoint)
  player.root.rotation.y=-Math.PI/2+.07
  refresh()
 }
 article.style.cssText='pointer-events:auto;cursor:pointer'
 article.onclick=interact
 const target=new T.Vector3()
 const walk=new T.CatmullRomCurve3([
  [-2.56,0,3.14],[-1.28,0,3.26],[-.65,0,4.7],[-.72,0,5.92],meetingPoint.toArray()
 ].map(point=>new T.Vector3(...point)))
 const stride=new T.Vector3()
 function arrive(dt){
  const u=(time-arrivalAt)/4.3
  walk.getPointAt(Math.min(1,u),player.root.position)
  walk.getTangentAt(Math.min(1,u),stride)
  const turn=T.MathUtils.smoothstep(u,.83,1)
  const orbit=T.MathUtils.smoothstep(u,.36,1)
  stride.multiplyScalar(walk.getLength()/4.3*dt*(1-turn))
  player.update(player.root.position,stride,dt,true,true)
  player.root.rotation.y=T.MathUtils.lerp(Math.atan2(stride.x,stride.z),-Math.PI/2+.07,turn)
  const p=player.root.position
  cam.position.set(p.x+2.35-1.08*orbit,1.64,p.z+1.5-2.85*orbit)
  cam.lookAt(p.x-.46*turn,1.17,p.z)
 }
 function shot(t,a,b,c,d){
  cam.position.set(...a).lerp(target.set(...b),t)
  cam.lookAt(target.set(...c).lerp(new T.Vector3(...d),t))
 }
 function update(dt,elapsed,controls){
  time=(sequence||lineTrack)&&score?score.voiceTime():time+elapsed
  if(sequence&&time>=(sequence===intro?introEnd:talkEnd))finish()
  const opening=sequence===intro,chat=sequence===talk
  const cue=sequence?.findLast(([at])=>time>=at)
  if(lineTrack&&time>=lineDuration)endLine()
  const greeting=lineTrack==='marianka'
  const speaking=greeting||!!cue?.[2]
  const silent={open:0,round:0}
  const mouth=chat||lineTrack?readMouth():silent
  jaw(speaking?0:mouth.open,speaking?0:mouth.round)
  sister.pose(dt,pos,chat?time:-1,speaking,0,speaking?mouth:silent,joined)
  const text=opening?'Přeskočit úvod':chat?'Přeskočit rozhovor':house.prompt()||(!house.inside&&!greeting&&near()?tasks[1]:'')
  prompt(controls.display(text?'E　·　'+text:'',false,!!sequence||house.busy,false))
  if(!sequence){
   if(!lineTrack)dialogue.hidden=true
   return
  }
  say(opening?'Vypravěč':speaking?'Marianna':'Šebestián',cue[1])
  $('#film header').style.opacity=opening?1-T.MathUtils.smoothstep(time,6,9):0
  $('#film div').style.opacity=opening?1-T.MathUtils.smoothstep(time,0,.8):0
  const scale=Math.max(1,.95/cam.aspect)
  if(chat){
   if(time<talk[1][0]||time>talk.at(-1)[0]){
    cam.position.set(x+.86,1.44,z-1.8*scale)
    cam.lookAt(x+.88,1.08,z)
   }else{
    cam.position.set(x+(speaking?.23+.68*scale:1.34-.65*scale),speaking?1.52:1.25,z-.69*scale)
    cam.lookAt(x+(speaking?.18:1.42),speaking?1.12:1.43,z)
   }
   return
  }
  room.visible=time>=roomAt&&time<roadAt
  player.root.visible=time>=arrivalAt
  if(time<roomAt)shot(time/roomAt,[1.6,8.4,11.8],[.9,2.2,7.8],[-2,1.6,5],[-3,1.5,4])
  else if(room.visible)shot((time-roomAt)/(roadAt-roomAt),[.42,51.58,2],[.06,51.72,-1.23],[0,50.87,-.48],[-.23,51.88,-2.78])
  else if(time<arrivalAt)shot((time-roadAt)/(arrivalAt-roadAt),[-1.4,2.35,-8.7],[-2.2,1.95,-9.6],[-5,1.63,-16],[-6,1.5,-16])
  else arrive(dt)
 }
 return {house,get indoors(){return room.visible},openAlbum,interact,update,get arriving(){return sequence===intro&&time>=arrivalAt},get busy(){return !!sequence||house.busy||house.book.open},toggle(){if(!sequence&&!house.busy)button.click()},show(on){running=on;refresh()}}
}
