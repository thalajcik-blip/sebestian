// Hard work for the standing men of chapter II. The shared model has straight
// legs, so this gives it knees, plants the boots and leads the hands to what
// they hold. It adds to the ordinary pose only while a man has work to do.
import * as T from 'three'

const {sin,cos,PI,acos,atan2,hypot,max}=Math
const {smoothstep,clamp,lerp}=T.MathUtils
const V=T.Vector3,X=new V(1,0,0),UP=new V(0,1,0)
const hip=[.11,.91],belt=.98
// Length of half a stride: the boot moves this far before and behind the hip.
const half=.17

// Hinge of a limb whose far end should be d away from its root.
export function hinge(e,p,d,forward){
 const a=e.y*p.y+e.z*p.z,b=e.z*p.y-e.y*p.z
 const k=((d*d-e.lengthSq()-p.lengthSq())/2-e.x*p.x)/hypot(a,b)
 return atan2(b,a)+(forward?-1:1)*acos(clamp(k,-1,1))
}
const tip=new V(),aim=new V(),side=new V(),pull=new V(),cross=new V(),swing=new T.Quaternion()
// Turns the limb towards its target and its elbow or knee towards the pole.
export function point(out,e,p,angle,target,pole){
 tip.copy(p).applyAxisAngle(X,angle).add(e).normalize()
 aim.copy(target).normalize()
 out.setFromUnitVectors(tip,aim)
 side.copy(e).applyQuaternion(out);side.addScaledVector(aim,-side.dot(aim))
 pull.copy(pole).addScaledVector(aim,-pole.dot(aim))
 return out.premultiply(swing.setFromAxisAngle(aim,atan2(aim.dot(cross.crossVectors(side,pull)),side.dot(pull))))
}

// Other hands than those of the shared model say in userData.palms where they
// hold things, below the elbow.
export function labour(root){
 const part=name=>root.getObjectByName(name)
 const body=part('shirt').parent,head=part('head').parent,waist=part('waist').parent
 const trunk=body.position.clone(),hips=waist.position.clone()
 const arms=[-1,1].map(s=>{
  const shoulder=part('sleeve'+s).parent,elbow=part('forearm'+s).parent
  return {s,shoulder,elbow,upper:elbow.position.clone(),palm:new V(.005*s,-.37,.075),pole:new V(s*.55,-.8,-.45),rest:new T.Quaternion(),bend:0}
 })
 const legs=[-1,1].map(s=>{
  const mesh=part('leg'+s),leg=mesh.parent,boot=part('boot'+s).parent
  return {s,mesh,leg,boot,home:leg.position.clone(),sole:new V(s*.07,-.74,0),
   thigh:new V(0,-.39,0),shin:new V(s*.07,-.35,0),pole:new V(s*.3,0,1),angle:0,knee:null}
 })
 // The trousers bend smoothly around the knee.
 function flex(l,angle){
  if(!l.knee){
   if(Math.abs(angle)<.002)return
   const g=l.mesh.geometry=l.mesh.geometry.clone()
   l.knee={p:g.attributes.position.array.slice(),n:g.attributes.normal.array.slice()}
  }
  if(Math.abs(l.angle-angle)<.002)return
  l.angle=angle
  const {position:p,normal:n}=l.mesh.geometry.attributes,o=l.mesh.position,k=l.thigh.y,from=l.knee
  for(let i=0;i<p.count;i++){
   const j=3*i,y=from.p[j+1]+o.y,z=from.p[j+2]+o.z,w=smoothstep(k-y,-.1,.1)
   if(!w){p.array[j+1]=from.p[j+1];p.array[j+2]=from.p[j+2];n.array[j+1]=from.n[j+1];n.array[j+2]=from.n[j+2];continue}
   const c=cos(angle),s=sin(angle),v=y-k
   p.array[j+1]=lerp(y,k+v*c-z*s,w)-o.y
   p.array[j+2]=lerp(z,v*s+z*c,w)-o.z
   const a=angle*w,q=from.n[j+1],r=from.n[j+2]
   n.array[j+1]=q*cos(a)-r*sin(a);n.array[j+2]=q*sin(a)+r*cos(a)
  }
  p.needsUpdate=n.needsUpdate=true
 }
 const target=new V(),socket=new V(),turned=new T.Quaternion(),foot=new T.Quaternion(),toes=new T.Euler(0,0,0,'YXZ')
 const spine=new T.Euler(),look=new T.Vector2(),shift=new V()
 let pose=null,worn=false
 // Before the ordinary pose: give back what the work changed.
 function release(){
  if(!worn)return
  worn=false
  body.position.copy(trunk);body.rotation.copy(spine)
  waist.position.copy(hips);waist.rotation.set(0,0,0)
  head.rotation.x=look.x;head.rotation.y=look.y
  for(const a of arms){a.shoulder.quaternion.copy(a.rest);a.elbow.rotation.x=a.bend}
  for(const l of legs){
   l.leg.position.copy(l.home);l.leg.rotation.set(0,0,0)
   l.boot.position.copy(l.sole);l.boot.rotation.set(0,0,0)
   flex(l,0)
  }
 }
 // drop and shift move the hips down and forward, stoop bends the back, twist
 // turns it. walked is the distance covered so far and stride 0 to 1 how far
 // the boots stand apart along it, step is how far each boot reaches. hands and look are points in the world.
 function apply(){
  if(!pose)return
  worn=true
  const palms=root.userData.palms
  const {drop=0,stoop=0,twist=0,tilt=0,spread=0,walked=0,stride=0,step=half,hands,grip=1,at}=pose
  spine.copy(body.rotation);look.set(head.rotation.x,head.rotation.y)
  for(const a of arms){a.rest.copy(a.shoulder.quaternion);a.bend=a.elbow.rotation.x}
  const phase=walked*PI/(2*step)
  shift.set(tilt,-drop-.022*stride*(1-cos(2*phase))/2,pose.shift??0)
  body.position.copy(trunk).add(shift)
  body.rotation.x+=stoop;body.rotation.y=body.rotation.y*.25+twist
  // The waistband follows half of the bend around the belt.
  const w=.45*stoop
  waist.rotation.set(w,.4*twist,0)
  waist.position.copy(hips).add(shift);waist.position.y+=belt*(1-cos(w));waist.position.z-=belt*sin(w)
  for(const l of legs){
   const {s,leg,boot}=l,a=phase+(s>0?PI:0),up=stride*max(0,-sin(a))
   leg.position.copy(l.home).add(shift)
   target.set(l.home.x+l.sole.x+s*spread,l.home.y+l.sole.y+.1*up,step*stride*cos(a)).sub(leg.position)
   const angle=hinge(l.thigh,l.shin,target.length(),false)
   point(leg.quaternion,l.thigh,l.shin,angle,target,l.pole)
   flex(l,angle)
   boot.position.copy(l.shin).applyAxisAngle(X,angle).add(l.thigh)
   // The sole stays flat on the ground and tips only while it is lifted.
   turned.copy(leg.quaternion).invert()
   boot.quaternion.copy(turned).multiply(foot.setFromEuler(toes.set(.45*up,s*(.1+spread),0)))
  }
  if(!hands&&!at)return
  root.updateWorldMatrix(true,false);body.updateMatrixWorld(true)
  if(hands)arms.forEach((a,i)=>{
   if(!hands[i])return
   const {shoulder,elbow,upper}=a,palm=palms?.[i]??a.palm
   target.copy(body.worldToLocal(socket.copy(hands[i]))).sub(shoulder.position)
   const angle=hinge(upper,palm,target.length(),true)
   shoulder.quaternion.slerp(point(turned,upper,palm,angle,target,a.pole),grip)
   elbow.rotation.x=lerp(elbow.rotation.x,angle,grip)
  })
  if(at){
   target.copy(body.worldToLocal(socket.copy(at))).sub(head.position);target.y-=.14
   head.rotation.y=clamp(atan2(target.x,target.z),-.95,.95)
   head.rotation.x=clamp(atan2(-target.y,hypot(target.x,target.z)),-.75,.6)
  }
 }
 return {release,apply,set(next){pose=next}}
}

// A spade held by its shaft, with the soil it carries to the pit.
export function digging(kit,scene){
 const k=kit()
 k.stick(0x8e6a42,[0,-.02,0],[0,.92,0],.019,.017)
 k.stick(0x8e6a42,[-.075,.92,0],[.075,.92,0],.018)
 k.box(0x6e6a63,0,-.16,.012,.19,.29,.016,.1)
 k.box(0x575450,0,-.02,0,.06,.09,.035)
 const spade=k.build(scene)
 const s=kit()
 for(let i=0;i<9;i++)s.piece(new T.IcosahedronGeometry(.036+.012*(i%3),0),[0x7a573a,0x5d422d,0x86643f][i%3],.06*cos(i*2.4),.025*(i%3),.075*sin(i*2.4),i,i*2)
 const soil=s.build(scene)
 const y=new V(),x=new V(),z=new V(),basis=new T.Matrix4()
 function show(on){spade.visible=on;soil.visible=false}
 show(false)
 return {spade,soil,show,
  // high is the hand on the crossbar, low the one on the shaft. The blade ends
  // 1.22 below the crossbar and its face looks towards away.
  hold(low,high,away){
   y.subVectors(high,low).normalize()
   x.crossVectors(y,away).normalize();z.crossVectors(x,y)
   spade.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
   spade.position.copy(high).addScaledVector(y,-.92)
   return spade.localToWorld(soil.position.set(0,-.2,.05))
  }
 }
}
