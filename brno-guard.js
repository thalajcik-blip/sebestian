// Strážník Kalina: a decent man in a dark blue coat and a peaked cap. No picture of the uniform
// of 1850 is known to us, so he wears no badge. He leads Šebestián to the
// guardhouse and waits for him whenever he falls behind.
import * as T from 'three'
import {pieces} from './summer-lads.js'
import {hands} from './summer-hands.js'
import {tailored} from './village-cloth.js'

const {sin,cos,PI,min,hypot,atan2}=Math,{lerp}=T.MathUtils
export const guardName='Strážník'
const cloth=0x2b3c56,edge=0x46597a,brass=0xb8924a
// From the column past the front of the church to the door in the west wall.
export const route=[[-18.3,.35],[-14.4,1.7],[-10.4,5.9],[-4.1,5.1]],inside=[-3.6,6.1]

function coat(root){
 const body=root.getObjectByName('shirt').parent,k=pieces()
 const rows=[[.55,.1,.092],[.515,.18,.122],[.45,.214,.163],[.3,.228,.19],[.08,.222,.184],[-.02,.224,.182],[-.12,.248,.204],[-.38,.29,.246]]
 const at=(u,t,out=0)=>{
  const q=t*(rows.length-1),i=min(rows.length-2,Math.floor(q)),[y,w,d]=rows[i].map((v,n)=>lerp(v,rows[i+1][n],q-i)),a=2*PI*u,fold=t>.7?.014*(t-.7)*3*sin(a*9):0
  return [(w+fold+out)*sin(a),y,(d+fold+out)*cos(a)]
 }
 k.sheet(cloth,72,24,(u,t)=>at(u,t))
 k.sheet(0x1c2739,72,4,(u,t)=>at(1-u,.8+.2*t,-.006))
 k.cord(edge,.005,Array.from({length:20},(_,i)=>at(.02,.04+.95*i/19,.003)),30)
 // Two rows of plain brass buttons and a stand-up collar over a dark neckcloth.
 for(const u of [-.05,.05])for(let i=0;i<5;i++)k.ball(brass,...at((u+1)%1,.2+.11*i,.006),.0105,.0105,.007)
 k.loft(edge,[[.6,.079,.086,0,.008],[.575,.088,.095,0,.008],[.54,.112,.108,0,.006],[.53,.12,.112,0,.004]],36)
 // A leather belt.
 k.loft(0x3b2618,[[.004,.226,.186],[-.002,.231,.191],[-.05,.236,.195],[-.056,.23,.19]],48)
 k.cord(brass,.004,[[-.024,-.004,.193],[.024,-.004,.193],[.024,-.048,.196],[-.024,-.048,.196],[-.024,-.004,.193]],28)
 k.build(body,'coat')
 const dark=kind=>tailored(new T.MeshStandardMaterial({color:cloth}),kind,true),upper=dark('sleeve'),lower=dark('forearm')
 for(const s of [-1,1]){
  root.getObjectByName('sleeve'+s).material=upper
  for(const m of root.getObjectByName('forearm'+s).parent.children)if(m.isMesh&&!m.name)m.material=lower
 }
}
// A round cap with a leather peak.
function hat(root){
 const cap=root.getObjectByName('cap'),k=pieces()
 k.loft(cloth,[[.262,.001,.001,0,-.01],[.262,.1,.12,0,-.01],[.254,.116,.142,0,-.008],[.238,.118,.146,0,-.006],[.206,.103,.136],[.158,.1025,.1355]],44)
 k.loft(0x141619,[[.192,.1045,.138],[.16,.106,.139]],44)
 k.sheet(0x101214,24,5,(u,t)=>{const a=(u-.5)*2.1,w=.104+.012*t,d=.137+.052*t*cos(a*.75);return [w*sin(a),.166-.03*t*cos(a*.8)-.004*sin(a)**2,d*cos(a)]})
 k.sheet(0x101214,24,5,(u,t)=>{const a=(.5-u)*2.1,w=.104+.012*t,d=.137+.052*t*cos(a*.75);return [w*sin(a),.162-.03*t*cos(a*.8)-.004*sin(a)**2,d*cos(a)]})
 for(const s of [-1,1])k.ball(brass,s*.098,.176,.06,.007)
 const holder=new T.Group(),made=k.build(holder,'hat')
 cap.updateMatrix()
 cap.geometry=made.geometry.applyMatrix4(cap.matrix.clone().invert());cap.material=made.material
}

export function guard(play){
 const man=play.man(guardName,{vest:false,shaven:true,hair:0x57483b,trousers:0x4b4f57,size:[1.05,1.03,1.05],whiskers:{style:'moustache',color:0x6b5540,wax:.5}})
 man.root.getObjectByName('collar').visible=false
 coat(man.root);hat(man.root);hands(man.root,undefined,{kinds:['loose']})
 man.away()
 const p={x:0,z:0,yaw:0};let gone=0,walking=false
 function set(x,z,yaw){Object.assign(p,{x,z,yaw});walking=false;man.stand(x,z,yaw);man.stroll(null)}
 // One step towards a point, true once he is there. Call after the director.
 function towards([x,z],dt,speed=1.3){
  const dx=x-p.x,dz=z-p.z,left=hypot(dx,dz),step=min(left,speed*dt)
  if(left<.02)return true
  const way=atan2(dx,dz),turn=atan2(sin(way-p.yaw),cos(way-p.yaw))
  p.yaw+=turn*(1-Math.exp(-dt*6));p.x+=dx/left*step;p.z+=dz/left*step;gone+=step;walking=true
  man.stand(p.x,p.z,p.yaw);man.stroll(gone)
  return left-step<.02
 }
 function rest(yaw,dt){
  if(walking){walking=false;man.stroll(null)}
  p.yaw+=atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))*(1-Math.exp(-dt*4))
  man.stand(p.x,p.z,p.yaw)
 }
 return {man,p,set,towards,rest}
}
