import {visits} from './spring-visits.js?cards'
import {letters} from './spring-letters.js'
import {pond as createPond} from './spring-pond.js?stride'
import {school} from './spring-school.js?stride'
import {furnish} from './spring-room.js'
import {lunch} from './spring-lunch.js?stride'
import {home} from './spring-home.js?stride'
import {articulation} from './articulation.js?lip2'
import {facts} from './spring-history.js?prague'
import {finds} from './spring-finds.js?painted'
import {joy} from './spring-joy.js?voice'
import * as T from 'three'
import {savedProgress,saveProgress,saveFinished} from './save.js'
import {roadman} from './tomas.js?slim'
import {villager} from './villagers.js?may'
import {actionPrompt} from './action-prompt.js'
import {roadPin} from './road-pin.js'
import {dock} from './hud-stack.js'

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
const hints={
 locked:[0,3.05,'Nejdřív se pomodlím. Jako táta.','Šebestián'],
 carryBooks:[3.12,6.17,'Ty knížky by se daly nosit nějak šikovněji…','Šebestián'],
 missingBooks:[6.22,9.63,'Knížky pro pana učitele mám doma v truhle pod oknem.','Šebestián'],
 lunch:[9.65,15.55,'Šebestiáne, zajdi prosím za Mariankou na dvůr. Má pro mě oběd.','Rozálie'],
 evening:[15.59,18.99,'Tak večer, pane Kubínku. Lavice připravíme.','Učitel']
}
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

export async function morning(scene,cam,player,pos,wood,obstacles,touch,score,readMouth,bench,water,ring,yard){
 const template=await roadman(scene)
 scene.remove(template.root)
 articulation(template.root,false)(0)
 const jaw=articulation(player.root,true)
 // Marianka leaves the gate end of the bench to Rozálie.
 const x=bench.x,z=bench.z-.48
 const sister=villager(scene,template.root,x,true,true,{z,height:.474})
 obstacles.push([x+.25,0,z,.79,1.4,.88])
 const meetingPoint=new T.Vector3(x+1.58,0,z-.1)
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
 const meal=lunch(room,template.root,player,pos,cam,score,readMouth,scene,obstacles)
 function hint(name){playLine('hint',hints[name])}
 function remark(name){
  if(name==='locked')hint('locked')
  else playLine('sebestian',remarks[name])
 }
 const neighbors=visits(scene,template.root,pos,cam,player,refresh,score,readMouth,jaw)
 const cards=letters(refresh,score,yard.audio)
 const pond=createPond(scene,cam,pos,player,water,touch,refresh,obstacles,score,readMouth,jaw,yard.audio)
 const classVisit=school(scene,template.root,wood,player,pos,cam,score,readMouth,refresh,room.getObjectByName('Hurricane lantern'),pond,meal,yard.audio)
 const house=home(room,pos,cam,player,touch,refresh,remark,score,()=>!!lineTrack,meal,classVisit,pond)
 const members=()=>Number(joined)+Number(house.done)+Number(meal.done)+2*Number(classVisit.done)+4*Number(pond.done)+3*neighbors.count
 const search=finds(scene,room,pos,cam,player,yard.audio,refresh,{
  say:([text,from,to,track])=>playLine(track,[from,to,text]),
  stop(){if(lineTrack)endLine()}
 })
 const history=facts(pos)
 if(!dock(house.badge,search.book.launch)){
  const keepsakes=document.createElement('div')
  keepsakes.id='keepsakes'
  keepsakes.append(search.book.launch,house.badge)
  panel.append(keepsakes)
 }
 let turn=null
 const chores=joy(scene,pos,cam,player,obstacles,yard,{refresh,
  say:([text,from,to,track='joy'],who='Šebestián')=>playLine(track,[from,to,text,who]),
  // The ladder shows its own text, the subtitle returns once its dialog closes.
  talk:{
   play([text,from,to,track='ladder']){playLine(track,[from,to,text]);untitled=true;dialogue.hidden=true},
   reveal(){untitled=false;if(lineTrack)dialogue.hidden=false},
   stop(){if(lineTrack)endLine()}
  },
  sister:evening=>joined&&(evening?Math.hypot(pos.x-x,pos.z-z)<2.05:near()&&(day!=='POLUDNIE'||meal.carrying)),
  go(a,b,angle){pos.set(a,0,b);player.root.rotation.y=angle+Math.PI;turn=angle}})
 let ended=false,savedState=''
 let day='RANO',bell=null,praying=false,prayed=false,prayerTime=0
 const occupied=()=>!!sequence||house.busy||meal.busy||classVisit.busy||pond.busy||neighbors.busy||praying||cards.open||search.busy||chores.busy
 function advanceDay(){
  const next=members()===15&&cards.done?'VECER':meal.done?'POPOLUDNIE':pond.done?'POLUDNIE':classVisit.done?'DOPOLUDNIE':'RANO'
  if(next===day)return
  day=next
  if(day==='POLUDNIE')meal.invite()
  if(day==='VECER'){classVisit.evening();neighbors.leave();sister.root.visible=false}
  if(day==='POLUDNIE'||day==='VECER')bell=ring(0)
 }
 function direction(){
  if(!house.done)return tasks[0]
  if(!joined)return tasks[1]
  if(day==='VECER')return classVisit.finished?'Růže je úplná.':'Jít na večerní setkání ve škole.'
  if(!classVisit.done)return classVisit.carrying?
   (house.inside?'Vyjdi s knihami na dvůr.':'Hledej nápis ŠKOLA na návsi naproti zvonici.'):'Vezmi knihy z truhly pod oknem ve světnici.'
  if(!pond.done)return 'Jdi uličkou mezi školou a dvorem za humna k broďáku.'
  if(!meal.done)return meal.carrying?(house.inside?'Přines oběd ke stolu.':tasks[2]):'Vyzvedni oběd u Marianky.'
  if(house.inside&&!meal.remembered)return 'Prohlédni si rýhy na stole.'
  return neighbors.count<2?neighbors.next:'Napiš lístky u truhly ve světnici.'
 }
 ul.replaceChildren(...[0,1,3,4,2,5,6].map(i=>rows[i]))
 const pastime=document.createElement('small')
 pastime.innerHTML='Pro radost <span id="extraCount"></span>'
 const extra=document.createElement('ul')
 extra.setAttribute('aria-label','Pro radost')
 const extras=['A','B','C','D','E','F'].map(mark=>{
  const li=document.createElement('li')
  li.innerHTML='<i></i><span></span><span></span>'
  li.dataset.mark=mark;extra.append(li)
  return li
 })
 const status=document.createElement('small')
 list.append(pastime,extra,status)
 search.book.launch.onclick=()=>openJournal()
 function openJournal(){
  if(!running||occupied())return
  expand(false);search.book.open()
 }
 house.badge.onclick=()=>openAlbum()
 function openAlbum(){
  if(!running||occupied())return
  expand(false)
  house.book.show(house.done)
 }
 let untitled=false,lineTrack=null,lineSpeaker=null,lineDuration=0,sequence=intro,time=0,joined=false,running=false
 function expand(open){
  list.hidden=!open
  button.setAttribute('aria-expanded',String(open))
 }
 button.onclick=()=>expand(list.hidden)
 // Repeat the side effects each finished task leaves in the world. The next
 // refresh moves the day forward from here.
 function resume(saved){
  score?.finish()
  sequence=null
  house.restore()
  joined=!!saved.joined
  prayed=!!saved.prayed
  if(saved.school)classVisit.restore()
  if(saved.pond)pond.restore(!!saved.rider,!!saved.sailed)
  if(saved.lunch){meal.invite();meal.restore(!!saved.guest)}
  neighbors.restore(saved.visits??[])
  if(saved.letters)cards.restore()
  search.restore(saved.finds??[])
  if(saved.joy)chores.restore(saved.joy)
 }
 function save(){
  if(ended||!house.done)return
  if(classVisit.ended){ended=true;saveFinished();return}
  const state={joined,prayed,school:classVisit.done,pond:pond.done,rider:pond.remembered,sailed:pond.sailed,
   lunch:meal.done,guest:meal.remembered,visits:neighbors.visited,letters:cards.done,
   finds:[...search.book.found],joy:chores.state}
  const text=JSON.stringify(state)
  if(text===savedState)return
  savedState=text
  saveProgress(state)
 }
 function refresh(){
  if(!running||occupied())history.update(null)
  advanceDay()
  save()
  panel.hidden=!running||occupied()
  if(panel.hidden)places.hidden=true
  film.hidden=!running||!sequence
  $('#view').hidden=panel.hidden
  house.setVisible(running)
  article.hidden=!running
  dialogue.hidden=!running||(!sequence&&!lineTrack)||untitled
  $('#journey output').textContent=members()+'/15'
  house.badge.querySelector('output').textContent=(Number(house.done)+Number(meal.remembered)+Number(classVisit.done)+Number(pond.remembered))+' / 4'
  $('#journey strong').textContent=direction()
  status.textContent=({RANO:'Ráno',DOPOLUDNIE:'Dopoledne',POLUDNIE:'Poledne',POPOLUDNIE:'Odpoledne',VECER:'Večer'})[day]+(prayed?' · Anděl Páně ✓':'')
  const fun=[...chores.rows,
   ['Pomodlit se Anděl Páně',prayed,'Když zvoní zvon'],
   ['Pustit lodičku z kůry',pond.sailed,pond.done?'U broďáku':'Po úkolu 5']]
  fun.forEach(([name,finished,place],i)=>{
   const [icon,label,detail]=extras[i].children
   icon.textContent=finished?'✓':extras[i].dataset.mark
   label.textContent=name
   detail.textContent=finished?'':place
   extras[i].className=finished?'checked':''
  })
  list.querySelector('#extraCount').textContent=fun.filter(f=>f[1]).length+' / 6'
  const complete=[house.done,joined,meal.done,classVisit.done,pond.done,neighbors.count===2,cards.done]
  const available=[true,house.done,pond.done,joined,classVisit.done,joined,meal.done]
  rows.forEach((row,i)=>{
   row.hidden=i===2&&!joined
   row.className=complete[i]?'checked':available[i]?'':'locked'
   row.setAttribute('aria-disabled',String(!available[i]))
   row.firstChild.textContent=complete[i]?'✓':i+1
   row.lastChild.textContent=tasks[i]+(i===2&&!pond.done?' · V poledne':i===5?' · '+neighbors.count+'/2':'')
  })
 }
 const near=()=>sister.root.visible&&house.done&&!house.inside&&pos.distanceTo(sister.root.position)<2.05
 function say(who,line){
  if(dialogue.textContent!==line){
   dialogue.dataset.speaker=who
   dialogue.textContent=line
  }
  dialogue.hidden=false
 }
 function playLine(track,clip){
  const [from,to,text,who=track==='marianka'?'Marianna':'Šebestián']=clip
  lineSpeaker=who
  untitled=false
  lineTrack=clip===remarks.morning?'morning':track
  lineDuration=to-from
  time=0
  score?.speak(track,from,to)
  say(who,text)
 }
 function endLine(){
  score?.finish()
  untitled=false
  lineTrack=null
  lineSpeaker=null
  dialogue.hidden=true
 }
 function finish(){
  const opening=sequence===intro
  sequence=null
  if(opening){
   house.begin()
   playLine('sebestian',remarks.morning)
  }else{
   score?.finish()
   joined=true
  }
  refresh()
 }
 function pondPrompt(){
  return classVisit.done&&day!=='VECER'&&!house.inside&&!meal.carrying&&!classVisit.carrying&&!classVisit.busy&&pond.prompt()
 }
 function schoolPrompt(){
  return joined&&!house.busy&&!meal.busy&&classVisit.prompt(house.inside)
 }
 const porch=()=>!house.inside&&house.done&&meal.porchNear()
 const writing=()=>meal.done&&!cards.done&&house.inside&&Math.hypot(pos.x-2.8,pos.z-2.19)<1.55
 const visit=()=>joined&&!house.inside&&day!=='VECER'&&neighbors.prompt()
 const angelus=()=>!prayed&&bell&&bell()<14.18&&!occupied()&&!house.inside&&!meal.carrying&&!visit()&&!near()&&!house.prompt()&&!schoolPrompt()
 function prayerPose(){
  if(!praying)return
  const f=Math.min(1,prayerTime/1.6,(7-prayerTime)/1.6)
  return {prayer:true,heading:player.root.rotation.y,phase:1.55*f,sign:0,kneel:0,place:0,release:0,join:0,lean:0,bow:f}
 }
 const laden=()=>meal.carrying||classVisit.carrying
 const free=()=>running&&!sequence&&!occupied()
 function interact(){
  if(!running)return
  if(sequence){finish();return}
  if(classVisit.playing||cards.open||praying)return
  if(search.busy){search.interact();return}
  if(chores.busy)return
  if(free()&&(search.prompt||!angelus()&&chores.prompt)){
   if(lineTrack)endLine()
   expand(false)
   if(search.prompt)search.interact()
   else chores.interact()
   return
  }
  if(angelus()){
   if(lineTrack)endLine()
   score?.speak('lines',12.92)
   praying=true;prayerTime=0;expand(false);refresh()
   return
  }
  if(!classVisit.busy&&!pond.busy&&!meal.busy&&!house.busy){
   if(visit()){
    if(lineTrack)endLine()
    expand(false);neighbors.interact();return
   }
   if(porch()){
    playLine('lines',[0,7.32,'Jen běž, Šebestiáne, běž. Já tu ještě chvilku posedím na sluníčku.','Rozálie'])
    return
   }
   if(writing()){
    if(lineTrack)endLine()
    expand(false);cards.show();refresh();return
   }
  }
  if(pondPrompt()){
   if(lineTrack)endLine()
   expand(false)
   pond.interact()
   return
  }
  if(schoolPrompt()){
   if(lineTrack)endLine()
   expand(false)
   classVisit.interact(house.inside,hint)
   return
  }
  if(house.inside&&!house.busy&&meal.prompt()){
   if(lineTrack)endLine()
   expand(false)
   if(meal.remembered){house.book.show(house.done,3);return}
   meal.interact(hint,members())
   refresh()
   return
  }
  if(house.busy||house.inside||house.prompt()){
   if(lineTrack==='marianka'||lineTrack==='hint'||lineTrack==='lines')endLine()
   expand(false)
   house.interact()
   return
  }
  if(!near())return
  if(joined){
   if(day==='POLUDNIE'){
    if(lineTrack)endLine()
    if(!meal.carrying)meal.take()
    refresh()
    return
   }
   if(lineTrack==='marianka')return
   playLine('marianka',greetings[members()>=10?1:0])
   return
  }
  expand(false)
  lineTrack=null
  lineSpeaker=null
  sequence=talk;time=0
  score?.speak('marianka',0,talkEnd)
  pos.copy(meetingPoint)
  player.root.rotation.y=-Math.PI/2+.07
  refresh()
 }
 // After school a pill leads around the yard to the children by the pond.
 // It follows the lane bend by bend, never pointing through a building.
 const places=$('#places'),childrenPin=roadPin(places,'Kačenka a Jeník')
 places.classList.add('roadOnly')
 const [byGate,byLane,atBend,pastBarn,byPond]=[[0,1.38,.2],[8.7,1.38,-.7],[12.95,1.38,-.7],[12.95,1.38,19.4],[8.95,1.5,21.5]].map(p=>new T.Vector3(...p))
 function guide(){
  const leading=free()&&classVisit.done&&!pond.done&&!house.inside&&!pond.prompt()
  places.hidden=!leading
  if(!leading)return
  childrenPin(pos.z>17.5?byPond:pos.x>11.6&&pos.z>-2?pastBarn:pos.x>7.7&&Math.abs(pos.z+.7)<1.7?atBend:pos.z>1?byGate:byLane,cam)
 }
 const wellReady=()=>free()&&house.done&&!house.inside&&!laden()&&chores.cranking&&!angelus()
 const saved=savedProgress()
 if(saved)resume(saved)
 article.style.cssText='pointer-events:auto;cursor:pointer'
 article.onclick=interact
 const target=new T.Vector3()
 function shot(t,a,b,c,d){
  cam.position.set(...a).lerp(target.set(...b),t)
  cam.lookAt(target.set(...c).lerp(new T.Vector3(...d),t))
 }
 function update(dt,elapsed,controls,steer){
  cards.update()
  time=(sequence||lineTrack)&&score?score.voiceTime():time+elapsed
  if(sequence&&time>=(sequence===intro?introEnd:talkEnd))finish()
  const opening=sequence===intro,chat=sequence===talk
  const cue=sequence?.findLast(([at])=>time>=at)
  if(lineTrack&&time>=lineDuration){
   if(lineTrack==='morning')remark('entry')
   else endLine()
  }
  const greeting=lineTrack==='marianka'
  const speaking=greeting||lineSpeaker==='Marianna'||!!cue?.[2]
  const silent={open:0,round:0}
  const mouth=chat||lineTrack?readMouth():silent
  const playerMouth=(chat&&!speaking)||lineSpeaker==='Šebestián'?mouth:silent
  jaw(playerMouth.open,playerMouth.round)
  sister.pose(dt,pos,chat?time:-1,speaking,0,speaking?mouth:silent,joined)
  if(chores.hauling&&(house.inside||laden()))chores.drop()
  search.update(dt,elapsed,house.inside,free()&&!laden())
  chores.update(dt,elapsed,free()&&house.done&&!house.inside&&!laden(),day==='VECER',!occupied()||chores.busy)
  const crank=wellReady()?yard.well.prompt(pos):''
  history.update(free()&&house.done?{inside:house.inside,meal,joined,sister:near,evening:day==='VECER',rider:pond.remembered}:null)
  const task=praying||chores.busy?'':search.prompt?search.prompt:!angelus()&&chores.prompt?chores.prompt:angelus()?'Pomodlit se · Anděl Páně':visit()||(porch()?'Promluvit si s Rozálií':writing()?'Napsat lístky':'')||pondPrompt()||schoolPrompt()||house.inside&&!house.busy&&meal.prompt()||
   house.prompt()||
   (!house.inside&&!greeting&&near()&&!meal.carrying?(day==='POLUDNIE'?'Převzít oběd pro Rozálii':tasks[1]):'')
  const text=opening?'Přeskočit úvod':chat?'Přeskočit rozhovor':task
  prompt(controls.display(text?'E　·　'+text:occupied()||sequence?'':crank||chores.note(),false,occupied(),false))
  if(!sequence&&!lineTrack&&!dialogue.hidden&&!pond.busy)dialogue.hidden=true
  if(search.busy||chores.busy)return
  if(praying){
   prayerTime=score?score.voiceTime():prayerTime+elapsed
   const voice=readMouth()
   jaw(voice.open,voice.round)
   const angle=player.root.rotation.y+.91
   cam.position.set(pos.x+2.55*Math.sin(angle),1.68,pos.z+2.55*Math.cos(angle))
   cam.lookAt(pos.x,1.05,pos.z)
   say('Šebestián',prayerTime<3.93?'Anděl Páně zvěstoval Panně Marii…':'Tak. A zase do práce.')
   if(prayerTime>=7){score?.finish();praying=false;prayed=true;refresh()}
   return
  }
  if(!sequence&&!house.inside&&!classVisit.busy&&day!=='VECER'){
   neighbors.update(dt,elapsed,say)
   if(neighbors.busy)return
  }
  pond.update(dt,elapsed,say,house.showRider)
  if(pond.busy)return
  if(!sequence){
   if(classVisit.busy)return classVisit.update(elapsed,say,jaw,house.showSchool)
   meal.update(elapsed,house.inside,refresh,say,jaw,house.showGuest,lineSpeaker==='Rozálie'?mouth:silent)
   return
  }
  say(opening?'Vypravěč':speaking?'Marianna':'Šebestián',cue[1])
  $('#film header').style.opacity=opening?1-T.MathUtils.smoothstep(time,6,9):0
  $('#film div').style.opacity=opening?1-T.MathUtils.smoothstep(time,0,.8):0
  const scale=Math.max(1,.95/cam.aspect)
  if(chat){
   if(time<talk[1][0]||time>talk.at(-1)[0]){
    cam.position.set(x+.86,1.44,z+1.8*scale)
    cam.lookAt(x+.88,1.08,z)
   }else{
    cam.position.set(x+(speaking?.23+.68*scale:1.34-.65*scale),speaking?1.52:1.25,z+.69*scale)
    cam.lookAt(x+(speaking?.18:1.42),speaking?1.12:1.43,z)
   }
   return
  }
  room.visible=time>=roomAt&&time<roadAt||time>=arrivalAt
  player.root.visible=time>=arrivalAt
  if(time<roomAt)shot(time/roomAt,[1.6,8.4,11.8],[.9,2.2,7.8],[-2,1.6,5],[-3,1.5,4])
  else if(time<roadAt)shot((time-roomAt)/(roadAt-roomAt),[.42,51.58,2],[.06,51.72,-1.23],[0,50.87,-.48],[-.23,51.88,-2.78])
  else if(time<arrivalAt)shot((time-roadAt)/(arrivalAt-roadAt),[-1.4,2.35,-8.7],[-2.2,1.95,-9.6],[-5,1.63,-16],[-6,1.5,-16])
  else{
   house.begin()
   const progress=T.MathUtils.smoothstep(time,arrivalAt,introEnd)
   shot(progress,[-1.28,51.58,2.38],[0,52.22,2.72],[0,50.93,-.62],[0,51.04,.8])
  }
 }
 return {guide,house,meal,classVisit,pond,cards,prayerPose,wellReady,openJournal,history,
  get hauling(){return chores.hauling},get pouring(){return chores.heading},get tipping(){return chores.tip},
  // A modal page or minigame releases the pointer without pausing the game.
  get modal(){return search.book.visible||history.visible||chores.playing},get reading(){return search.book.visible||history.visible},
  get turn(){const angle=turn;turn=null;return angle},
  get day(){return day},get indoors(){return room.visible||(classVisit.busy&&!classVisit.outside)},openAlbum,interact,update,get busy(){return occupied()||house.book.open||search.book.visible||history.visible},toggle(){if(!occupied())button.click()},show(on){running=on;refresh()}}
}
