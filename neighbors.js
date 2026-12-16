import {villager} from './villagers.js?portrait'
import {MathUtils} from 'three'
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
 {x:7,file:'soused.mp3',duration:23.562,lines:[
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
export function neighbors(scene,tom,player,audio,books,sebJaw){
 const caption=document.querySelector('#dialogue')
 const homes=scripts.map((s,i)=>({...s,...villager(scene,tom.root,s.x,i===0),done:false}))
 const near=p=>homes.find(h=>Math.hypot(p.x-h.x,p.z-h.root.position.z)<2.55)
 let current=null,paused=false,t=0,fallback=false,seb=false,bow=0,heading=0
 function prompt(p){
  if(current)return 'E　·　Přeskočit rozhovor'
  const h=near(p)
  if(!h)return ''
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
  h.track=new Audio(h.file)
  h.track.onerror=()=>{if(current===h)fallback=true}
  audio.dialogue(h.track)
  resume()
  return true
 }
 function finish(){
  if(!current)return
  current.track.pause()
  current.track.onerror=null
  current.done=true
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
  if(value)current.track.pause()
  else if(!fallback)resume()
 }
 function update(dt,p){
  if(paused)return
  let voice=silent
  if(current){
   const h=current
   t=fallback?t+dt:h.track.currentTime
   if(h.track.ended||t>=h.duration)finish()
   else{
    const [,reply,text]=h.lines.findLast(([at])=>at<=t)
    seb=reply
    bow=h===homes[1]?smoothstep(t,6.6,8.2)*(1-smoothstep(t,13.55,14.55)):0
    caption.hidden=false
    if(caption.textContent!==text){
     caption.textContent=text
     caption.dataset.speaker=seb?'Šebestián':h.root.name
    }
    voice=audio.articulation()
    sebJaw(seb?voice.open:0,seb?voice.round:0)
   }
  }
  for(const h of homes){
   const talking=current===h&&!seb
   h.pose(dt,p,current===h?t:-1,talking,current===h?bow:0,talking?voice:silent)
  }
 }
 function frame(cam){
  if(!current)return
  const {x}=current,scale=Math.max(1,.95/cam.aspect)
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
   cam.lookAt(x+.09,seb?1.4:current===homes[0]?1.59:1.69,seb?-15:-16.18)
  }
 }
 function hint(){
  if(!homes[0].done&&!homes[1].done)return 'Za studnou navštiv oba krajní domy naproti cestě.'
  return homes[0].done?'Za studnou vpravo čeká soused.':'Za studnou vlevo čeká sousedka.'
 }
 const count=()=>Number(homes[0].done)+Number(homes[1].done)
 return {homes,hint,prompt,start,finish,pause,update,frame,get active(){return !!current},get count(){return count()},get done(){return count()===2}}
}
