import {familyDialogue} from './marianna.js?familyvoice'
import {villager} from './villagers.js?faces'
import {doorstepSeat} from './bench.js?seat'
import {shawl,fleece,loaf} from './autumn-people.js'
import {MathUtils,Vector3} from 'three'
const {smoothstep}=MathUtils
// Each timestamp follows the actual recording, including the pauses for breath.
const scripts=[
 {x:-7,file:'sousedka.mp3',duration:27.402,lines:[
  [0,false,'Už opravdu odcházíš, Šebestiáne?'],
  [2.78,false,'A s tou zelenou almárkou na zádech!'],
  [5.48,true,'Odcházím, sousedko.'],
  [7.47,true,'Chci nosit dobré knížky i dál po světě,'],
  [10.47,true,'aby měly děti i dospělí co číst.'],
  [13.32,false,'Pán Bůh tě provázej na každém kroku, Šebestiáne.'],
  [16.73,false,'Vždyť u nás už lidé rádi čtou a do šenku nechodí.'],
  [20.52,true,'Děkuju za dobré slovo.'],
  [22.34,true,'Kdybych se opozdil, nezapomeňte se v zimě scházet a číst si pospolu.']
 ]},
 {x:doorstepSeat.x,file:'soused.mp3',duration:23.562,lines:[
  [0,false,'Šťastnou cestu, Šebestiáne.'],
  [2.55,false,'Pomodlíme se ještě spolu, než vykročíš za hranice dědiny?'],
  [6.32,true,'Rád, sousede.'],
  [8.14,true,'Poprosme spolu za pokojný domov,'],
  [10.77,true,'za dobré lidi a za šťastný návrat.'],
  [13.96,false,'Ať ti slouží zdraví i nohy.'],
  [16.42,false,'Ať se nám zas brzy vrátíš.'],
  [18.52,true,'Dám o sobě vědět, až se vrátím.'],
  [20.9,true,'S Bohem a na shledanou, sousede!']
 ]}
]
const silent={open:0,round:0}
// The hands rest on the knees and meet for the prayer.
const resting={table:-.6,clasp:[-.1,-.8,.1,-1.45],look:{vest:0x6b4a30,trousers:0x3a332d}}
export function neighbors(scene,tom,player,audio,books,sebJaw,handedOver,gate,bench){
 const caption=document.querySelector('#dialogue')
 const homes=scripts.map((s,i)=>({...s,...villager(scene,tom.root,s.x,i===0,false,i?resting:null),done:false}))
 const sister={x:-2.32,...villager(scene,tom.root,-2.32,true,true),done:false}
 const people=[...homes,sister]
 shawl(homes[0].root);fleece(homes[1].root)
 const bread=loaf(scene,player,sister,bench),fist=new Vector3()
 // Her share of the way to him, right after she thanks him.
 const given=()=>current===sister?Math.min(1,Math.max(0,(t-sister.lines[5][0]-.2)/3)):null
 const near=p=>!sister.done&&Math.abs(p.z-sister.root.position.z)<.72&&Math.hypot(p.x-sister.x,p.z-sister.root.position.z)<1.72?sister:homes.find(h=>Math.hypot(p.x-h.x,p.z-h.root.position.z)<2.55)
 let departure=0
 let current=null,paused=false,t=0,fallback=false,seb=false,bow=0,heading=0
 function prompt(p){
  if(current)return 'E　·　Přeskočit rozhovor'
  const h=near(p)
  if(!h)return ''
  if(h===sister)return 'E　·　Rozloučit se s Mariannou'
  if(h.done)return h===homes[0]?'Se sousedkou jsem se rozloučil.':'Se sousedem jsme se pomodlili.'
  if(h===homes[0]&&!books.packed)return 'Nejdřív si u stolu zabalím knihy do almárky.'
  return h===homes[0]?'E　·　Rozloučit se se sousedkou':'E　·　Pomodlit se se sousedem'
 }
 function resume(){
  const h=current
  h.track.play().catch(()=>{if(h===current&&!paused)fallback=true})
 }
 function start(p){
  const h=near(p)
  if(!h||h.done||current||h===homes[0]&&!books.packed)return false
  current=h
  heading=player.root.rotation.y
  paused=fallback=false;t=0
  if(h===sister)Object.assign(h,familyDialogue(handedOver()))
  if(!h.file){
   fallback=true
   audio.dialogue(null)
   return true
  }
  h.track=new Audio(h.file)
  h.track.onerror=()=>{if(current===h)fallback=true}
  audio.dialogue(h.track)
  resume()
  return true
 }
 function finish(){
  if(!current)return
  current.track?.pause()
  if(current.track)current.track.onerror=null
  current.done=true
  if(current===sister)bread.settle()
  current=null
  player.root.rotation.y=heading
  sebJaw(0)
  audio.dialogue(null)
  caption.hidden=true
 }
 function pause(value){
  if(!current)return
  paused=value
  caption.hidden=value
  if(value)current.track?.pause()
  else if(!fallback)resume()
 }
 function update(dt,p){
  if(paused)return
  let voice=silent
  if(current){
   const h=current
   t=fallback?t+dt:h.track.currentTime
   if(h.track?.ended||t>=h.duration)finish()
   else{
    const [,reply,text]=h.lines.findLast(([at])=>at<=t)
    seb=reply
    bow=h===homes[1]?smoothstep(t,6.6,8.2)*(1-smoothstep(t,13.55,14.55)):0
    caption.hidden=false
    if(caption.textContent!==text){
     caption.textContent=text
     caption.dataset.speaker=seb?'Šebestián':h.root.name
    }
    voice=fallback?{open:.16+.12*Math.sin(t*18),round:.06}:audio.articulation()
    sebJaw(seb?voice.open:0,seb?voice.round:0)
   }
  }
  for(const h of people){
   if(h===sister&&h.done){
    if(departure>=5.45)continue
    const prev=departure
    departure+=dt
    const open=smoothstep(departure,1.54,2.44)-smoothstep(departure,4.41,5.45)
    gate.rotation.y=-1.48*open
    if(prev<1.54&&departure>=1.54)audio.gateSound(false)
    if(prev<5.45&&departure>=5.45)audio.gateSound(true)
    h.goInside(departure)
    continue
   }
   const talking=current===h&&!seb
   h.pose(dt,p,current===h?t:-1,talking,current===h?bow:0,talking?voice:silent,h.done)
  }
  if(!sister.done)bread.update(given())
  else bread.update(null)
 }
 function frame(cam){
  if(!current)return
  const {x}=current,scale=Math.max(1,.95/cam.aspect)
  if(current===sister){
   const z=sister.root.position.z
   player.root.position.set(x+1.39,0,z-.1)
   player.root.rotation.y=-Math.PI/2+.07
   if(!paused)player.head.rotation.x+=-.12+.023*Math.sin(t*2.7)
   const share=given()
   if(share>0)player.reach(player.root.position,bread.fist(share,fist),0,0,player.root.rotation.y)
   if(t<4.1||t>current.duration-3||share>0&&share<1){
    cam.position.set(x+.8,1.54,z-1.55*scale)
    cam.lookAt(x+.71,1.23,z)
   }else{
    cam.position.set(x+(seb?1.14-.54*scale:.16+.55*scale),1.54,z-.57*scale)
    cam.lookAt(x+(seb?1.14:.16),1.39,z)
   }
   return
  }
  if(current===homes[1]){
   const z=current.root.position.z
   player.root.position.set(x+.22,0,z+1.68)
   player.root.rotation.y=Math.PI+.13
   if(!paused)player.head.rotation.x+=.22+.26*bow+.025*Math.sin(t*2.7)
   if(t<2.55||bow>0||t>current.duration-3){
    cam.position.set(x+2.06*scale,1.34,z+1.04)
    cam.lookAt(x,1.02,z+.76)
   }else if(seb){
    cam.position.set(x+.81*scale,1.27,z+.42)
    cam.lookAt(x+.17,1.39,z+1.54)
   }else{
    cam.position.set(x+.72*scale,1.36,z+1.13)
    cam.lookAt(x,1.19,z+.08)
   }
   return
  }
  // Stage the shot clear of the steps, preserving the player's walking position.
  player.root.position.set(x+.19,0,-14.7)
  player.root.rotation.y=Math.PI+.125
  if(!paused)player.head.rotation.x+=-.22+.36*bow+.025*Math.sin(t*2.7)
  const wide=t<2.55||bow>0||t>current.duration-3
  if(wide){
   cam.position.set(x+1.67*scale,1.66,-15.27)
   cam.lookAt(x,1.35,-15.59)
  }else{
   cam.position.set(x+.54*scale,1.68,seb?-15.99:-15.27)
   cam.lookAt(x+.09,seb?1.4:1.59,seb?-15:-16.18)
  }
 }
 function hint(){
  if(!homes[0].done&&!homes[1].done)return 'Za studnou navštiv oba krajní domy naproti cestě.'
  return homes[0].done?'Za studnou vpravo sedí soused na lavičce.':'Za studnou vlevo čeká sousedka.'
 }
 const count=()=>Number(homes[0].done)+Number(homes[1].done)
 function historyTopic(p){
  const person=current||near(p)
  if(person===sister)return 'marianna_home'
  if(person===homes[1])return 'farewell'
  if(person===homes[0])return current&&t<7.47?'green_almarka':'books_and_spolky'
  return null
 }
 return {homes,sister,bread,hint,historyTopic,prompt,start,finish,pause,update,frame,get active(){return !!current},get count(){return count()},get done(){return count()===2}}
}
