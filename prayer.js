import * as T from 'three'
import {cx,cz} from './chapel.mjs'
import {chapelDecor} from './chapel-decor.js'

import {crossDuration} from './devotion.js?hat'
const smooth=T.MathUtils.smoothstep
const start=3.12,end=start+crossDuration,rise=end+5.9
export function chapelPrayer(scene,audio,wood){
 const spot=new T.Vector3(cx+.16,0,cz-.15)
 const light=new T.PointLight(0xffcd8d,1.9,2.95)
 light.position.set(cx-.83,1.6,cz+.42)
 const candles=chapelDecor(scene,wood,'autumn')
 let clock=0
 scene.add(light)
 const pose={prayer:true,floorLift:.05,heading:-Math.PI/2}
 const near=p=>p.x<cx+.83&&p.x>cx-.68&&Math.abs(p.z-cz)<.85
 let completed=false,visits=0,t=-1
 function interact(p){
  if(t<0&&near(p)){t=0;audio.say("kneel","prayer")}
  else if(t>=end&&t<rise){t=rise;audio.say("farewell","leave")}
 }
 // He came for quiet: the daylight steps back and the candles take over.
 const calm=()=>t<0?0:smooth(t,.2,2.2)*(1-smooth(t,rise+1.8,rise+3.6))
 function update(dt,p){
  clock+=dt;candles(clock)
  light.intensity=1.9+(1.5+.2*Math.sin(clock*9.7)*Math.sin(clock*6.1))*calm()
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
  const wide=Math.max(1,1/cam.aspect)
  if(t<start-.1||t>rise+1.1){
   // From the door over his shoulder to the altar and Our Lady.
   cam.position.set(cx+1.02,1.66,cz+.5*wide);cam.lookAt(cx-1.5,1.42-.12*pose.kneel,cz-.04)
  }else{
   // Beside the altar, with the light of the candles on his face.
   const near=.12*smooth(t,start,end+3)
   cam.position.set(cx-.86+near,1.16,cz+(1.12-near)*Math.min(wide,1.32));cam.lookAt(cx+.02,.87,cz-.14)
  }
 }
 function prompt(p){
  if(t<0)return near(p)?'E　·　Pokleknout a pomodlit se':''
  return t>=end&&t<rise?'E　·　Vstát':''
 }
 return {get calm(){return calm()},get completed(){return completed},get active(){return t>=0},prompt,interact,update,frame}
}
