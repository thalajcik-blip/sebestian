import {accordionCarry} from './accordion-carry.js?bench'
import * as T from 'three'
import {songLength,fingering} from './accordion-track.js'
const V=T.Vector3,{smoothstep}=T.MathUtils
const {PI,sin}=Math

export function benchMusic(bench,instrument,audio,player,books){
 const carry=accordionCarry(player,instrument,audio)
 let resumePacking=false
 function transfer(){
  stage='transfer';carry.begin()
 }
 function sitDown(p){
  from.copy(p);travel=Math.max(.35,from.distanceTo(approach)/1.55)
  audio.say(['sit','play','sunshine','time'][visits%4],'bench')
  stage='sit';t=0;elapsed=0
 }
 const spot=new V(bench.x+.105,0,bench.z+.26)
 const approach=spot.clone().add(new V(.53,0,0)),from=new V()
 const pose={bench,music:true,heading:PI/2,position:new V(),rotation:new T.Quaternion(),instrument:instrument.root}
 const near=p=>p.x>bench.x+.28&&p.x<bench.x+2.06&&p.z>=bench.z-1.07&&p.z<bench.z+1.64
 let visits=0
 let stage='idle',t=0,elapsed=0,track=null,exit=0,travel=0
 function stop(){
  track?.stop();track=null
 }
 function interact(p,playSong=false){
  if(stage==='idle'&&near(p)){
   if(!playSong){
    if(books.packed&&!carry.carried){
     audio.once('take-music','instrument',false)
     audio.once('song-heart','instrument',false)
     transfer()
    }
    return
   }
   resumePacking=carry.carried
   if(resumePacking)transfer()
   else sitDown(p)
  }else if(stage==='play'){
   audio.say(visits++%2?'rise':'finish','bench')
   stop();exit=pose.extension;stage='return';t=0
  }
 }
 function update(dt,p){
  if(stage==='idle')return null
  if(stage==='transfer'){
   if(carry.update(dt)){
    if(carry.carried){stage='idle';resumePacking=false}
    else sitDown(p)
   }
   return null
  }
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
  if(stage==='return'&&phase<=0){
   if(resumePacking)transfer()
   else stage='idle'
   return null
  }
  return pose
 }
 function frame(cam){
  if(stage==='idle')return
  if(carry.busy)return carry.frame(cam)
  const distance=2.05*Math.max(1,.75/cam.aspect)
  cam.position.set(spot.x+distance,1.31,spot.z+.41*distance)
  cam.lookAt(spot.x+.14,.97-.20*pose.sit,spot.z-.08)
 }
 function prompt(p){
  if(carry.busy)return carry.carried?'Sundávám harmoniku…':'Připínám harmoniku k almárce…'
  if(stage==='idle'){
   if(!near(p))return ''
   if(!books.packed)return 'Nejdřív zabal knihy u stolu, pak můžeš přibalit harmoniku.'
   return carry.carried?'✓ Harmonika je připnutá k almárce.':'E　·　Zabalit harmoniku'
  }
  return stage==='play'?'E　·　Odložit harmoniku a vstát':''
 }
 return {near,get carrying(){return carry.carried},get transferring(){return carry.busy},get active(){return stage!=='idle'},get playing(){return stage==='play'},interact,update,frame,prompt,stop}
}
