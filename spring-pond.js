import {child} from './spring-children.js'
import {skiff,reeds,landed} from './spring-bank.js'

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
 [3,'shelter','Za bitvy v panském stavení'],
 [5,'repairs','Sousedé si pomáhají opravovat střechy']
]
export const riderCard=`<h2>Bitva tří císařů</h2>
<p>Druhého prosince 1805 se u Slavkova utkali tři císaři: francouzský Napoleon, rakouský František a ruský Alexandr. Bojovalo se i na polích kolem Blažovic. Lidé se schovávali, kde mohli.</p>
<details><summary>Kdo byl šašér?</summary><p>Šašér, francouzsky chasseur, byl lehký jezdec. Jezdil napřed a zjišťoval, kde je nepřítel. Proto ho blažovští kluci uviděli dřív než celé vojsko.</p></details>`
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

export function pond(scene,cam,pos,player,water,touch,refresh,obstacles,score,readMouth,jaw){
 const girl=child(scene,true),boy=child(scene,false)
 const boat=skiff(scene,0xffedb5),other=skiff(scene,0xe29b68)
 const seats=[[8.46,0,21.5,.32,1,.32],[9.42,0,21.56,.32,1,.32]]
 let outside=false
 function place(room){
  if(outside&&!room)return
  girl.place(room||scene,room?-.73:null)
  boy.place(room||scene,room?-1.34:null)
  outside=!room
  boat.visible=other.visible=outside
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
  arrived:['boat',arrivalAt]
 }
 const stages={
  hello:[greeting,memoryAt,'look','Přeskočit rozhovor'],
  look:[[],5,'memory','Podívat se na hladinu'],
  memory:[riderMemory,48.32,'invite','Přeskočit vzpomínku'],
  invite:[invitation,sailAt,'idle','Přeskočit rozhovor'],
  sail:[[],Infinity,'idle','Ukončit plavbu'],
  arrived:[[[0,'Doplula! Kapitánka Kačenka může být spokojená.']],3.97,'idle','Zpět na břeh']
 }
 let phase='idle',time=0,done=false,remembered=false,sailed=false,speed=0,stuck=false
 let voiced=false
 function enter(next){
  if(voiced)score.finish()
  voiced=false
  const clip=clips[next]
  if(clip&&score){
   const duration=score.speak(...clip)
   voiced=duration!=null
   if(!voiced)score.finish()
   else if(clip.length===2)stages[next][1]=duration-clip[1]
  }
  if(phase==='memory')remembered=true
  if(phase==='invite')done=true
  if(next==='arrived')sailed=true
  phase=next;time=0
  if(next==='hello'||next==='sail'){
   pos.set(10.43,0,21.14)
   player.root.rotation.y=-1.24
   speed=0;stuck=false
   boat.position.set(9,.08,22.64)
  }
  boat.visible=other.visible=phase!=='memory'
  water.ice.value=phase==='memory'?1:0
  refresh()
 }
 function prompt(){
  if(phase!=='idle')return stages[phase][3]
  if(Math.hypot(pos.x-8.95,pos.z-21.5)>2.38)return ''
  return done?(sailed?'Pustit lodičku znovu':'Pustit lodičku s dětmi'):'Promluvit s Kačenkou a Jeníkem'
 }
 function interact(){
  enter(phase==='idle'?(done?'sail':'hello'):stages[phase][2])
 }
 function blow(){
  if(phase==='sail')speed=Math.min(2.4,speed+1.6)
 }
 function move(dt,steer){
  // Looking along +Z, screen right is world -X. Sliding sideways is
  // always possible, even when the bow is touching a reed bed.
  const p=boat.position
  const clear=(x,z)=>reeds.every(([u,v])=>Math.hypot(x-u,z-v)>.63)
  const x=Math.max(6.6,Math.min(11.4,p.x-steer*dt*1.95))
  if(clear(x,p.z))p.x=x
  speed=Math.max(0,speed-dt*1.05)
  const z=p.z+speed*dt
  if(clear(p.x,z)){p.z=z;if(speed)stuck=false}
  else {speed=0;stuck=true}
 }
 function sail(elapsed,steer,say){
  // Bound each collision step without dropping time on slower devices.
  while(elapsed>0&&!landed(boat.position.x,boat.position.z)){
   const dt=Math.min(.025,elapsed)
   move(dt,steer)
   elapsed-=dt
  }
  const p=boat.position
  boat.rotation.y=-steer*.36
  // Keep the portrait camera over water, clear of the orchard canopy.
  cam.position.set(9,Math.max(4.5,4.55/cam.aspect),p.z-(cam.aspect<1?.45:3.1))
  cam.lookAt(9,0,p.z+.64)
  if(landed(p.x,p.z)){enter('arrived');return}
  if(time>=arrivalAt-sailAt&&voiced){
   score.finish()
   voiced=false
  }
  if(time<arrivalAt-sailAt)say(me,'Takovou jsem si jako kluk dělal taky.')
  else say(stuck?'Objeď rákosí':'Lodička z kůry',touch?'Foukni klepnutím na vodu. Kormidluj páčkou.':'Klikni nebo stiskni mezerník. Kormidluj šipkami ← →.')
 }
 function update(dt,elapsed,steer,say,showRider){
  const t=water.time.value+=dt
  if(!outside)return
  other.position.set(10.63+.18*Math.sin(t*.62),.079,23.2+.22*Math.cos(t*.62))
  other.rotation.set(.05*Math.cos(t),-.65,.08*Math.sin(t*2))
  boat.rotation.z=.09*Math.sin(t*2.7)
  boat.rotation.x=.05*Math.cos(t*2)
  if(phase!=='sail'&&phase!=='arrived'){
   boat.position.set(8.7+.22*Math.sin(t*.72),.076,22.8+.1*Math.cos(t))
   boat.rotation.y=.48
  }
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
  if(phase==='sail')return sail(elapsed,steer,say)
  if(phase==='memory')showRider(time,stages.memory[1])
  else if(cue)say(cue[2]??me,cue[1])
  if(chat){
   cam.position.set(9.26,1.29,21.4+Math.max(2.24,2.1/cam.aspect))
   cam.lookAt(9.47,.85,21.44)
  }else if(phase==='arrived'){
   cam.position.set(9,2.6,26.8)
   cam.lookAt(boat.position)
  }else{
   cam.position.set(9+Math.sin(time*.075),2.1,22.26)
   cam.lookAt(9,0,25.9)
  }
 }
 return {restore(seen,boat){done=true;remembered=seen;sailed=boat},get sailed(){return sailed},place,prompt,interact,update,blow,get done(){return done},get remembered(){return remembered},
  classVoices(group,girlSpeaking,opening){
   girl.speak(group||girlSpeaking?opening:0)
   boy.speak(group?opening:0)
  },
  get looking(){return phase==='look'},get showingPage(){return phase==='memory'},
  get busy(){return phase!=='idle'},get sailing(){return phase==='sail'}}
}
