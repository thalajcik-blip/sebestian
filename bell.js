import * as T from 'three'
import {cx,cz} from './chapel.mjs'

const strikes=[.22,2.80,5.37,7.92,10.50]
const lead=.36
const grip=new T.Vector3(cx+1.24,1.27,cz-.29)
const smooth=T.MathUtils.smoothstep

// Use the measured attacks of the five strikes, with a quiet return swing.
export function swing(t){
 if(t<0)return 0
 let i=0
 while(i<4&&t>=strikes[i+1])i++
 const phase=(t-strikes[i])/((strikes[i+1]??13.07)-strikes[i])
 return .74*Math.cos(phase*2*Math.PI)*smooth(t,-.21,.19)*(1-smooth(t,10.5,14.18))
}

export function bell(add,profile,bronze,iron,audio){
 const pivot=new T.Vector3(cx+.48,8.66,cz)
 const mount=(g,m)=>add(g,m,...pivot.toArray())
 const shell=mount(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y-.67)),48),bronze.clone())
 shell.material.side=T.DoubleSide
 const axle=mount(new T.CylinderGeometry(.062,.062,.5,16).rotateZ(Math.PI/2),iron)
 const lever=mount(new T.BoxGeometry(.061,.07,.63).translate(0,0,-.3),bronze)
 const stem=mount(new T.CylinderGeometry(.024,.024,.81,12).translate(0,-.405,0),iron)
 const weight=mount(new T.SphereGeometry(.077,18,12).translate(0,-.73,0),iron)
 const hemp=new T.MeshStandardMaterial({color:0xb38a51,roughness:.96})
 const upper=mount(new T.CylinderGeometry(.017,.017,1,10),hemp)
 const line=add(new T.CylinderGeometry(.018,.018,1,12),hemp,grip.x,3,grip.z)
 const loop=add(new T.TorusGeometry(.081,.015,10,32).scale(1,1.58,1).rotateY(Math.PI/2),hemp,grip.x,0,grip.z)
 const knot=add(new T.CylinderGeometry(.036,.041,.093,16),hemp,grip.x,0,grip.z)
 const binding=add(new T.CylinderGeometry(.038,.038,.046,16),new T.MeshStandardMaterial({color:0x822f21}),grip.x,0,grip.z)
 const guide=new T.Vector3(grip.x,6,grip.z),end=new T.Vector3(),up=new T.Vector3(0,1,0)
 let clock=null,previous=-1
 let rang=false
 const stats=location.search.includes('stats')
 function near(pos){
  return pos.x<cx+2.1&&Math.abs(pos.z-cz)<1.32&&Math.hypot(pos.x-grip.x,pos.z-grip.z)<.87
 }
 function pull(pos){
  if(clock||!near(pos))return
  audio.say("bell")
  clock=audio.ring(lead)
  previous=-1
 }
 function update(pos){
  const t=clock?clock():-1
  const angle=swing(t)
  shell.rotation.x=lever.rotation.x=axle.rotation.x=angle
  weight.rotation.x=stem.rotation.x=angle-.455*swing(t-.135)
  end.set(0,0,-.59).applyQuaternion(lever.quaternion).add(pivot)
  upper.position.lerpVectors(guide,end,.5)
  upper.scale.y=end.distanceTo(guide)
  upper.quaternion.setFromUnitVectors(up,end.sub(guide).normalize())
  grip.y=1.27-.32*angle
  loop.position.y=grip.y
  knot.position.y=binding.position.y=grip.y+.148
  line.scale.y=4.47-knot.position.y
  line.position.y=4.47-line.scale.y/2
  if(!clock)return null
  if(stats)for(const hit of strikes)if(previous<hit&&t>=hit)console.info('Bell strike',hit,t,angle,pos.x,pos.z)
  if(t>=strikes[0])rang=true
  previous=t
  if(t>=14.184){clock=null;audio.say("praise","bell",true)}
  const reach=smooth(t,-lead,-.12)*(1-smooth(t,.23,.58))
  return reach&&near(pos)?{grip,reach}:null
 }
 update(grip)
 return {get rang(){return rang},pull,update,prompt:pos=>near(pos)?clock?'Zvoní…':'E　·　Zatáhnout za provaz':''}
}
