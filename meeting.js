import {neighbors} from './neighbors.js?jancik'
import {articulation} from './articulation.js?lip2'
import * as T from 'three'
const V=T.Vector3,{smoothstep}=T.MathUtils
// Timings follow the recorded performances, with 380 ms between speakers.
const lines=[
 [0,'Tady máš klíče, Tomášu.'],
 [2,'Celý grunt ti prodávám za tři tisíce zlatých.'],
 [6.1,'Ať ti hospodářství dobře slouží, ale jedno ti kladu na srdce.'],
 [10.4,'Moje sestra Marianna tu musí zůstat bydlet až do konce života.'],
 [14.5,'Má tu svůj domov a já se sem budu rád vracet.'],
 [18.74,'Beru to, strýcu Šebestiáne.'],
 [20.85,'O stavení se postarám a Marianna tu bude mít vždycky svůj klidný koutek.'],
 [25.1,'Jenomže tři tisíce zlatých! To je pořádná hromada peněz.'],
 [29.5,'Tolik by obyčejný dělník nevydělal ani za dvacet roků!'],
 [33.35,'Na co ti vlastně tolik peněz bude, když odcházíš?'],
 [37.25,'Nač by mně byla plná kapsa, když se chystám na cesty?'],
 [42.15,'Vždyť je psáno, že snáz projde velbloud uchem jehly,'],
 [46.1,'než aby boháč vešel do Božího království.'],
 [49.83,'To zní přísně, strýcu…'],
 [51.8,'A co teda uděláš se všema těma zlatkama?'],
 [54.97,'Tisíc zlatých hned pošlu do Dědictví svatojánského'],
 [58.6,'na knihy pro dědinské školy v okolí,'],
 [61,'aby děcka i dospělí měli v zimě co číst.'],
 [64.3,'Zbytek půjde na dobré věci a na knihy, které budu nosit lidem po světě.'],
 [69.95,'Tak ať se ti to dobře daří, strýcu Šebestiáne.'],
 [73.1,'S almárkou na zádech a s takovým velikým srdcem'],
 [76.3,'ti ten svět určitě bude naslouchat.']
]
export function meeting(scene,tom,player,keys,audio,books,gate,bench){
 const sebJaw=articulation(player.root,true)
 const tomJaw=articulation(tom.root,false)
 let mouth=0,round=0
 sebJaw(0);tomJaw(0)
 const visits=neighbors(scene,tom,player,audio,books,sebJaw,()=>done,gate,bench)
 const track=new Audio('meeting.mp3')
 track.preload='metadata'
 const caption=document.querySelector('#dialogue')
 const ring=new T.Group(),stance=new V(),grip=new V()
 scene.add(ring)
 const toward=new V(),side=new V(),target=new V(),palm=new V()
 let active=false,done=false,paused=false,t=0,fallback=false,playing=false,received=false
 function prompt(p){
  if(active)return 'E　·　Přeskočit rozhovor'
  if(p.distanceTo(tom.position)>2.24)return visits.prompt(p)
  if(done)return 'Tomáš má klíče od gruntu.'
  return keys.carried?'E　·　Předat klíče Tomášovi':'Tomáš čeká na klíče. Nejdřív je vezmu ze dveří.'
 }
 function resume(){
  if(!fallback)track.play().catch(e=>{if(e.name!=='AbortError')fallback=true})
 }
 function start(p){
  if(active||visits.active)return false
  if(p.distanceTo(tom.position)>2.24)return visits.start(p)
  if(done||!keys.carried)return false
  active=true;paused=false
  toward.subVectors(p,tom.position).normalize()
  side.set(toward.z,0,-toward.x)
  tom.root.rotation.y=Math.atan2(toward.x,toward.z)
  player.root.rotation.y=tom.root.rotation.y+Math.PI
  audio.dialogue(track)
  resume()
  return true
 }
 function finish(){
  if(visits.active)return visits.finish()
  if(!active)return
  if(!received)keys.give(ring)
  active=false;done=true
  sebJaw(0);tomJaw(0)
  track.pause()
  audio.dialogue(null)
  audio.once('safe-hands','sale',false)
  audio.once('years','sale',false)
  caption.hidden=true
  tom.root.add(ring)
  ring.position.set(-.143,.988,.108)
  ring.rotation.set(0,-.55,0)
 }
 function pause(value){
  if(visits.active)return visits.pause(value)
  if(!active)return
  paused=value
  caption.hidden=value
  if(value)track.pause()
  else resume()
 }
 function update(dt,p){
  if(active&&!paused){
   t=fallback?t+dt:track.currentTime
   if(track.ended||t>=79.48)finish()
  }
  playing=t>=18.74&&t<37.25||t>=49.83&&t<54.97||t>=69.95
  if(active&&!paused){
   const voice=audio.articulation()
   mouth=T.MathUtils.damp(mouth,voice.open,voice.open>mouth?31:21,dt)
   round=T.MathUtils.damp(round,voice.round,16,dt)
   sebJaw(playing?0:mouth,playing?0:round)
   tomJaw(playing?mouth:0,playing?round:0)
  }
  tom.update(dt,p,active?t:-1)
  visits.update(dt,p)
  if(!active||paused)return
  const text=lines.findLast(([at])=>at<=t)[1]
  caption.hidden=false
  const speaker=playing?'Tomáš':'Šebestián'
  if(caption.textContent!==text)caption.textContent=text
  if(caption.dataset.speaker!==speaker)caption.dataset.speaker=speaker
  tom.palm.getWorldPosition(palm)
  if(!received){
   keys.give(ring)
   received=true
  }
  stance.copy(tom.position).addScaledVector(toward,1.32).addScaledVector(side,-.44)
  const reach=smoothstep(t,0,.92)*(1-smoothstep(t,1.26,2.1))
  grip.copy(stance).addScaledVector(toward,-.37).addScaledVector(side,.19)
  grip.y=.94
  grip.lerp(target.copy(palm).addScaledVector(toward,.076),reach)
  if(t<2.1)player.reach(stance,grip,.075,-.24,tom.root.rotation.y+Math.PI)
  ring.position.copy(t<1.12?grip:palm).addScaledVector(toward,t<1.12?-.038:.038)
  ring.rotation.set(0,tom.root.rotation.y,.09*Math.sin(t*7))
  if(t>2.65){
   const belt=tom.root.localToWorld(new V(-.143,.988,.108))
   ring.position.lerp(belt,smoothstep(t,2.65,3.35))
  }
 }
 function frame(cam,p){
  if(visits.active)return visits.frame(cam)
  if(!active)return
  if(!paused)player.head.rotation.x+=t<2?.21:-.16+.021*Math.sin(t*2.7)
  const scale=Math.max(1,.83/cam.aspect)
  if(t<2.1){
   target.copy(tom.position).addScaledVector(toward,.68).addScaledVector(side,-.18)
   target.y=1.23
   cam.position.copy(target).addScaledVector(toward,.12*scale).addScaledVector(side,-1.34*scale)
   cam.position.y+=.19
  }else if(t<6||t>75||t>=29.5&&t<33.35){
   target.lerpVectors(tom.position,p,.5).setY(1.21)
   cam.position.copy(target).addScaledVector(side,(1.27+.34*p.distanceTo(tom.position))*scale)
   cam.position.y=1.5
  }else{
   const who=playing?tom.position:p,sign=playing?1:-1
   target.copy(who).addScaledVector(toward,playing?.06:-.31).setY(playing?1.54:1.415)
   cam.position.copy(target).addScaledVector(side,.53*scale).addScaledVector(toward,sign*(.58+.04*Math.sin(t*.57))*scale)
   cam.position.y=1.62
  }
  cam.lookAt(target)
 }
 // Topic boundaries follow the same playback clock as the subtitles.
 function historyTopic(p){
  if(active){
   if(t>=10.4&&t<25.1)return 'marianna_home'
   if(t>=73.1)return 'green_almarka'
   if(t>=58.6)return 'books_and_spolky'
   return 'tomas_money'
  }
  if(!visits.active&&p.distanceTo(tom.position)<=2.24)return done?'tomas_money':'blazovice_road'
  return visits.historyTopic(p)
 }
 return {historyTopic,start,prompt,pause,finish,update,frame,visits,get active(){return active||visits.active},get done(){return done}}
}
