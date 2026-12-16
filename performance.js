import * as T from 'three'
import {songLength,fingering} from './accordion-track.js'
const V=T.Vector3,{smoothstep}=T.MathUtils
const {PI,sin}=Math

export function benchMusic(bench,instrument,audio){
 const spot=new V(bench.x+.105,0,bench.z+.26)
 const approach=spot.clone().add(new V(.53,0,0)),from=new V()
 const pose={bench,music:true,heading:PI/2,position:new V(),rotation:new T.Quaternion(),instrument:instrument.root}
 const near=p=>p.x>bench.x+.48&&p.x<bench.x+1.47&&Math.abs(p.z-bench.z)<1.07
 let visits=0
 let stage='idle',t=0,elapsed=0,track=null,exit=0,travel=0
 function stop(){
  track?.stop();track=null
 }
 function interact(p){
  if(stage==='idle'&&near(p)){
   from.copy(p);travel=Math.max(.35,from.distanceTo(approach)/1.55)
   audio.say(['sit','play','sunshine','time'][visits%4],'bench')
   stage='sit';t=0;elapsed=0
  }else if(stage==='play'){
   audio.say(visits++%2?'rise':'finish','bench')
   stop();exit=pose.extension;stage='return';t=0
  }
 }
 function update(dt,p){
  if(stage==='idle')return null
  t+=dt
  if(stage==='sit'){
   p.lerpVectors(from,approach,smoothstep(t,0,travel))
   if(t>=travel+(visits%4===2?4.1:2.9)){stage='play';t=0}
  }
  if(stage==='play'&&dt>0){
   if(!track)track=audio.music(elapsed)
   elapsed=track?Math.max(elapsed,track.time()):elapsed+dt
   if(elapsed>=songLength)interact(p)
  }
  const phase=stage==='sit'?t-travel:stage==='play'?3:2.9-t
  pose.sit=smoothstep(phase,.38,1.34)
  pose.store=smoothstep(phase,.08,1.22)
  pose.take=smoothstep(phase,1.29,1.91)
  pose.lift=smoothstep(phase,1.91,2.86)
  pose.sway=stage==='play'?sin(elapsed*3.4)*smoothstep(t,0,.4)*smoothstep(songLength-elapsed,0,.45):0
  const {key,press,extension}=fingering(elapsed)
  pose.extension=stage==='play'?extension:stage==='return'?exit*(1-smoothstep(t,0,.7)):0
  pose.key=key;pose.handKey=T.MathUtils.lerp(pose.handKey??key,key,1-Math.exp(-dt*20));pose.press=stage==='play'?press:0
  pose.position.set(spot.x+.395,.705+.009*pose.sway,spot.z+.055+.17*pose.extension)
  pose.rotation.setFromEuler(new T.Euler(-.09,PI/2,.045*pose.sway,'YXZ'))
  instrument.move(pose)
  if(phase>=0||stage==='return')p.lerpVectors(approach,spot,pose.sit)
  if(stage==='return'&&phase<=0){stage='idle';return null}
  return pose
 }
 function frame(cam){
  if(stage==='idle')return
  const distance=2.05*Math.max(1,.75/cam.aspect)
  cam.position.set(spot.x+distance,1.31,spot.z+.41*distance)
  cam.lookAt(spot.x+.14,.97-.20*pose.sit,spot.z-.08)
 }
 function prompt(p){
  if(stage==='idle')return near(p)?'E　·　Posadit se a zahrát na harmoniku':''
  return stage==='play'?'E　·　Odložit harmoniku a vstát':''
 }
 return {get active(){return stage!=='idle'},get playing(){return stage==='play'},interact,update,frame,prompt,stop}
}
