import * as T from 'three'
import {cx,cz} from './chapel.mjs'

import {crossDuration} from './devotion.js?hat'
const smooth=T.MathUtils.smoothstep
const start=3.12,end=start+crossDuration,rise=end+5.9
export function chapelPrayer(scene,audio){
 const spot=new T.Vector3(cx+.16,0,cz-.15)
 const light=new T.PointLight(0xffcd8d,1.9,2.95)
 light.position.set(cx-.79,1.71,cz+.51)
 scene.add(light)
 const pose={prayer:true,floorLift:.05,heading:-Math.PI/2}
 const near=p=>p.x<cx+.83&&p.x>cx-.68&&Math.abs(p.z-cz)<.85
 let completed=false,visits=0,t=-1
 function interact(p){
  if(t<0&&near(p)){t=0;audio.say("kneel","prayer")}
  else if(t>=end&&t<rise){t=rise;audio.say("farewell","leave")}
 }
 function update(dt,p){
  if(t<0)return null
  const before=t
  t+=dt
  if(before<start&&t>=start)audio.say("cross","prayer")
  if(before<end&&t>=end)audio.say("prayer","prayer")
  if(before<rise&&t>=rise)audio.say(visits++%2?"thanks":"farewell","prayer")
  if(t>=rise+3.65){completed=true;t=-1;return null}
  const move=spot.distanceTo(p)
  if(move)p.lerp(spot,Math.min(1,dt*1.52/move))
  // Reverse the pick-up in the same order, keeping the props still until contact.
  const phase=Math.min(t,rise+3.65-t)
  pose.phase=phase
  pose.kneel=smooth(phase,.72,1.9)
  pose.place=smooth(phase,.89,2.14)
  pose.release=smooth(phase,2.28,start)
  pose.lean=smooth(phase,1.42,2.14)*(1-smooth(phase,2.35,3.09))
  pose.sign=t-start
  pose.join=smooth(t,end-.6,end)
  pose.bow=smooth(t,end,end+.83)*(1-smooth(t,rise,rise+.49))
  return pose
 }
 function frame(cam){
  if(t<0)return
  cam.position.set(cx-.78,1.22-.21*pose.kneel,cz+1.5)
  cam.lookAt(cx+.04,.96-.32*pose.kneel,cz-.12)
 }
 function prompt(p){
  if(t<0)return near(p)?'E　·　Pokleknout a pomodlit se':''
  return t>=end&&t<rise?'E　·　Vstát':''
 }
 return {get completed(){return completed},get active(){return t>=0},prompt,interact,update,frame}
}
