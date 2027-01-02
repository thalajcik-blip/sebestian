import {child,jenikLook} from './spring-children.js'
import {skiff} from './spring-bank.js?levels'
import {regatta} from './spring-regatta.js?levels'

const me='Šebestián'
const greeting=[
 [0,'Strýčku Šebestiáne! Podívejte, jak plave moje lodička!','Kačenka'],
 [4.55,'Ta je ale pěkná.'],
 [6.22,'A víte, že já se tady na broďáku jako kluk klouzal?'],
 [10.4,'Tenkrát tu byl led…']
]
export const riderTitle='Jezdec u broďáku'
export const riderMemory=[
 [0,'Bylo mi šest, když se broďák poprvé pokryl ledem. Klouzali jsme se a smáli…'],
 [6.95,'A najednou stál na břehu jezdec. Francouz v huňaté čepici, s červenými nárameníky. Rozhlédl se, otočil koně a byl pryč.'],
 [17.35,'Běžel jsem domů a křičel už od vrat, že u broďáku byl jezdec a že vypadal jako sama smrt.'],
 [24.41,'Za pár dní, druhého prosince, se kolem Blažovic strhla veliká bitva. Říká se jí bitva tří císařů.'],
 [33.29,'Schovali jsme se v panském stavení. Bylo tak pevné, že ho ani dělová koule neprorazila.'],
 [39.2,'Když bylo po všem, chyběly střechy i dobytek. Ale sousedé si pomáhali. A to si pamatuju dodnes.']
]
export const riderPictures=[
 [0,'ice','Děti na zamrzlém broďáku'],
 [1,'rider','Francouzský jezdec u broďáku'],
 [2,'flight','Šebestián běží domů'],
 [3,'battle','Druhý prosinec 1805'],
 [4,'shelter','Za bitvy v panském stavení'],
 [5,'repairs','Sousedé si pomáhají opravovat střechy']
]
const invitation=[
 [0,'A ten jezdec vás nechytil?','Jeník'],
 [2.6,'Kdepak. Otočil koně a byl pryč.'],
 [6.87,'A já byl rád, že jsem doma u maminky.'],
 [9.53,'Strýčku, a proč jste k nám vlastně přišel?','Kačenka'],
 [13,'Abych vás pozval.'],
 [14.51,'Dneska večer ve škole budu rozdávat lístky na živý růženec.'],
 [18.55,'Řekněte mamince a babičce.'],
 [20.51,'A vy dva přijďte taky. Naučím vás krásnou písničku.'],
 [24.2,'Přijdeme! A můžu nést lucernu?','Jeník'],
 [27.04,'Můžeš. Ale opatrně, ať nám nechytne škola.']
]

export function pond(scene,cam,pos,player,water,touch,refresh,obstacles,score,readMouth,jaw,audio){
 const girl=child(scene,true,{portrait:'kacenka'}),boy=child(scene,false,jenikLook)
 const boat=skiff(scene,0xffedb5),other=skiff(scene,0xe29b68),mine=skiff(scene,0xf6f3ea)
 const seats=[[8.46,0,21.5,.32,1,.32],[9.42,0,21.56,.32,1,.32]]
 let outside=false
 function place(room){
  if(outside&&!room)return
  girl.place(room||scene,room?-.73:null)
  boy.place(room||scene,room?-1.34:null)
  outside=!room
  boat.visible=other.visible=outside
  mine.visible=false;race.show(outside)
  for(const seat of seats){
   if(outside)obstacles.push(seat)
   else if(obstacles.includes(seat))obstacles.splice(obstacles.indexOf(seat),1)
  }
 }
 // Split in the pause before “Bylo mi šest”, leaving the water view silent.
 const memoryAt=12.05,sailAt=30.71,arrivalAt=33.18
 const clips={
  hello:['pond',0,memoryAt],
  memory:['pond',memoryAt],
  invite:['boat',0,sailAt],
  sail:['boat',sailAt,arrivalAt],
  arrived:['boat',arrivalAt],
  ducks:['kacenka',0,2.18],
  again:['kacenka',2.18,5.53],
  close:['kacenka',5.53,8.5],
  comfort:['kacenka',8.5,13.08],
  reeds:['jenik',0,2.7],
  finish:['jenik',2.7,4.18],
  rematch:['jenik',4.18,6.83]
 }
 const stages={
  hello:[greeting,memoryAt,'look','Přeskočit rozhovor'],
  look:[[],5,'memory','Podívat se na hladinu'],
  memory:[riderMemory,48.32,'invite','Přeskočit vzpomínku'],
  invite:[invitation,sailAt,'idle','Přeskočit rozhovor'],
  sail:[[],Infinity,'idle','Ukončit závod']
 }
 let phase='idle',time=0,done=false,remembered=false,sailed=false
 let voiced=false
 // The race runs its own dialog. The recorded lines come from here,
 // one at a time. A line that may wait gives the seconds it stays relevant.
 let line=0,clock=0
 const queue=[]
 function speak(name){
  const [track,from,to]=clips[name],end=score.speak(track,from,to)
  voiced=end!=null
  line=voiced?(to??end)-from:0
  if(!voiced)score.finish()
 }
 const race=regatta(scene,cam,[
  {boat:mine,name:'Šebestián',color:'#fffaf0'},{boat,name:'Kačenka',color:'#ffd766'},{boat:other,name:'Jeník',color:'#e8824a'}
 ],audio,touch,{
  voice(name,wait=0){
   if(!score)return
   if(name==='sail')queue.length=0
   else if(voiced){
    if(wait)queue.push([name,clock+wait])
    return
   }
   speak(name)
  },
  finish(done){
   if(done)sailed=true
   enter('idle')
  }
 })
 function enter(next){
  if(voiced)score.finish()
  voiced=false;queue.length=0
  const clip=clips[next]
  if(clip&&score){
   const duration=score.speak(...clip)
   voiced=duration!=null
   if(!voiced)score.finish()
   else if(clip.length===2)stages[next][1]=duration-clip[1]
  }
  if(phase==='memory')remembered=true
  if(phase==='invite')done=true
  phase=next;time=0
  mine.visible=next==='sail'
  if(next==='hello'||next==='sail'){
   pos.set(10.43,0,21.14)
   player.root.rotation.y=-1.24
  }
  boat.visible=other.visible=phase!=='memory'
  water.ice.value=phase==='memory'?1:0
  refresh()
  if(next==='sail')race.start()
 }
 function prompt(){
  if(phase!=='idle')return stages[phase][3]
  if(Math.hypot(pos.x-8.95,pos.z-21.5)>2.38)return ''
  return done?(sailed?'Závodit znovu na lodičkách':'Závodit s dětmi na lodičkách'):'Promluvit s Kačenkou a Jeníkem'
 }
 function interact(){
  enter(phase==='idle'?(done?'sail':'hello'):stages[phase][2])
 }
 function update(dt,elapsed,say,showRider){
  const t=water.time.value+=dt
  if(!outside)return
  race.swim(elapsed)
  if(phase==='sail'){
   girl(t,false,true,dt);boy(t,false,true,dt)
   // Stop each line at its end, the race itself has no fixed length.
   clock+=elapsed
   if(voiced&&score.voiceTime()>=line){
    score.finish();voiced=false
    while(queue.length&&!voiced){
     const [name,until]=queue.shift()
     if(clock<=until)speak(name)
    }
   }
   race.update(elapsed,t)
   return
  }
  other.position.set(10.63+.18*Math.sin(t*.62),.079,23.2+.22*Math.cos(t*.62))
  other.rotation.set(.05*Math.cos(t),-.65,.08*Math.sin(t*2))
  boat.rotation.z=.09*Math.sin(t*2.7)
  boat.rotation.x=.05*Math.cos(t*2)
  boat.position.set(8.7+.22*Math.sin(t*.72),.076,22.8+.1*Math.cos(t))
  boat.rotation.y=.48
  boat.visible=true
  if(phase!=='idle'){
   time=voiced?score.voiceTime():time+elapsed
   if(time>=stages[phase][1])interact()
  }
  const cue=stages[phase]?.[0].findLast(([at])=>time>=at)
  const chat=phase==='hello'||phase==='invite'
  const mouth=voiced&&chat?readMouth():null
  if(mouth&&!cue?.[2])jaw(mouth.open,mouth.round)
  girl(t,cue?.[2]==='Kačenka',chat,dt,mouth?.open)
  boy(t,cue?.[2]==='Jeník',chat,dt,mouth?.open)
  if(phase==='idle')return
  if(phase==='memory')showRider(time,stages.memory[1])
  else if(cue)say(cue[2]??me,cue[1])
  if(phase==='hello'&&time<4.4){
   // Over the children's shoulders to the boat Kačenka is proud of.
   cam.position.set(10.05,1.95,19.35-.25*Math.max(0,1.3-cam.aspect));cam.lookAt(8.95,.55,22.6)
  }else if(chat){
   boat.visible=false
   cam.position.set(9.26,1.29,21.4+Math.max(2.24,2.1/cam.aspect))
   cam.lookAt(9.47,.85,21.44)
  }else{
   cam.position.set(9+Math.sin(time*.075),2.1,22.26)
   cam.lookAt(9,0,25.9)
  }
 }
 return {restore(seen,boat){done=true;remembered=seen;sailed=boat},get sailed(){return sailed},place,prompt,interact,update,get done(){return done},get remembered(){return remembered},
  classVoices(group,girlSpeaking,opening){
   girl.speak(group||girlSpeaking?opening:0)
   boy.speak(group?opening:0)
  },
  get looking(){return phase==='look'},get showingPage(){return phase==='memory'},
  get busy(){return phase!=='idle'},get sailing(){return phase==='sail'}}
}
