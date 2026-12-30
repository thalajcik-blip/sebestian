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

// How a man walks. u runs from 0 to 1 over the two steps of one foot, which
// touches the ground until `stance` and then swings forward. Writes how far
// the ankle is ahead of the hip, how high above its place when he stands and
// how the boot is tipped, toes down positive.
const ankle=.165,toe=.215,heel=.1
const rolling=(angle,pivot,out,at)=>{
 // The ankle over a boot tipped around its toes or its heel.
 out.y=ankle*cos(angle)+pivot*sin(angle)-ankle
 out.z=at+pivot-pivot*cos(angle)+ankle*sin(angle);out.x=angle
}
const lifted=.58,landing=-.3
const step1=new V(),step2=new V()
function footfall(u,stance,reach,cycle,out){
 if(u<stance){
  const f=u/stance,at=reach*(1-2*f)
  const strike=landing*(1-smoothstep(f,0,.24)),push=lifted*smoothstep(f,.62,1)**1.4
  if(push>0)rolling(push,toe,out,at);else rolling(strike,-heel,out,at)
  return out
 }
 const f=(u-stance)/(1-stance)
 rolling(lifted,toe,step1,-reach);rolling(landing,-heel,step2,reach)
 // It leaves and meets the ground at the speed of the ground.
 const v=-cycle*(1-stance),a=f*f,b=a*f
 out.z=(2*b-3*a+1)*step1.z+(b-2*a+f)*v+(3*a-2*b)*step2.z+(b-a)*v
 out.y=lerp(step1.y,step2.y,smoothstep(f,0,.8))+.035*sin(PI*f)
 out.x=lerp(lifted,landing,smoothstep(f,.02,.82))
 return out
}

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
  // The boot has to stay at the end of its trouser leg.
  const sole=boot.position.clone(),thigh=new V(0,-.39,0)
  return {s,mesh,leg,boot,home:leg.position.clone(),sole,
   thigh,shin:sole.clone().sub(thigh),ahead:new V(s*.05,0,1),pole:new V(s*.3,0,1),angle:0,knee:null}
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
 let pose=null,worn=false,gait=null,upper=false
 const turnOut=new T.Quaternion(),reachAlong=new V()
 const fall=new V(),wave=new T.Euler(0,0,0,'XYZ')
 // Before the ordinary pose: give back what the work changed.
 function release(){
  if(!worn)return
  worn=false
  head.rotation.x=look.x;head.rotation.y=look.y
  for(const a of arms){a.shoulder.quaternion.copy(a.rest);a.elbow.rotation.set(a.bend,0,0)}
  if(upper){body.rotation.copy(spine);upper=false;return}
  body.position.copy(trunk);body.rotation.copy(spine)
  waist.position.copy(hips);waist.rotation.set(0,0,0)
  for(const l of legs){
   l.leg.position.copy(l.home);l.leg.rotation.set(0,0,0)
   l.boot.position.copy(l.sole);l.boot.rotation.set(0,0,0)
   flex(l,0)
  }
 }
 // Walking: p is the phase in turns, m from 0 standing to 1 and cycle the
 // ground covered in two steps.
 function pace({p,m,cycle}){
  worn=true
  const turn=2*PI*p,stance=Math.min(.61,.78/cycle),reach=cycle*stance/2
  spine.copy(body.rotation);look.set(head.rotation.x,head.rotation.y)
  for(const a of arms){a.rest.copy(a.shoulder.quaternion);a.bend=a.elbow.rotation.x}
  // The hips sink while both feet are down, sway over the standing leg and
  // turn with the leading one. The shoulders answer against them.
  const long=clamp(reach/.36,.6,1.15),lead=max(0,reach-.05),
   low=m*lerp(.002,.709-Math.sqrt(.735**2-lead**2),.5+.5*cos(2*turn-.3))
  const sway=-.021*m*cos(turn-.6*PI),yaw=.1*m*long*cos(turn),roll=.035*m*sin(turn-.1)
  shift.set(sway,-low,0)
  body.position.copy(trunk).add(shift)
  body.rotation.x+=m*(.055+.014*cos(2*turn+.6));body.rotation.y=body.rotation.y*(1-m)-.85*yaw;body.rotation.z=body.rotation.z*(1-.6*m)-.5*roll
  waist.position.copy(hips).add(shift);waist.rotation.set(.02*m,yaw,roll*.6)
  // The eyes stay on the road.
  head.rotation.y=head.rotation.y*(1-.5*m)+.75*yaw;head.rotation.x-=m*(.03+.014*cos(2*turn+.6))
  for(const l of legs){
   const {s,leg,boot}=l
   footfall((p+(s>0?.5:0))%1,stance,reach,cycle,fall)
   leg.position.copy(l.home).add(shift);leg.position.z-=s*.11*yaw
   target.set(lerp(l.home.x+l.sole.x,s*.105,m),l.home.y+l.sole.y+m*fall.y,lerp(l.sole.z,fall.z,m)).sub(leg.position)
   const angle=hinge(l.thigh,l.shin,Math.min(target.length(),.739),false)
   // Walking knees point where he goes, not outwards as under a load.
   point(leg.quaternion,l.thigh,l.shin,angle,target,l.ahead)
   flex(l,angle)
   boot.position.copy(l.shin).applyAxisAngle(X,angle).add(l.thigh)
   turned.copy(leg.quaternion).invert()
   boot.quaternion.copy(turned).multiply(foot.setFromEuler(toes.set(m*fall.x,s*.1,0)))
  }
  // Loose arms swing from the shoulder against the legs, the elbow a little late.
  for(const {s,shoulder,elbow} of arms){
   const a=turn+(s>0?PI:0)-.25,ahead=-cos(a),late=-cos(a-.45)
   wave.set(.08-.31*long*ahead,-s*.1,s*(.085+.02*ahead))
   shoulder.quaternion.slerp(turned.setFromEuler(wave),m)
   elbow.rotation.x=lerp(elbow.rotation.x,-.22-.2*long*max(0,late+.35),m)
  }
 }
 // drop and shift move the hips down and forward, stoop bends the back, twist
 // turns it. walked is the distance covered so far and stride 0 to 1 how far
 // the boots stand apart along it, kneel 1 puts him on both knees, step is how far each boot reaches. hands and look are points in the world.
 // ease 0 to 1 rests his weight on the leg of `side`, the other knee is loose.
 // only:'arms' leads just the hands and the eyes, for women and whoever sits.
 // grip and heed 0 to 1 blend them in, roll turns the palms up, in radians.
 function apply(){
  if(!pose){if(gait)pace(gait);return}
  worn=true
  // walks:true with only:'arms' leads the hands of somebody on the way.
  const both=!!gait&&pose.walks&&pose.only==='arms'
  if(both)pace(gait)
  const palms=root.userData.palms
  const {kneel=0,drop=.42*kneel,stoop=0,twist=0,tilt=0,spread=0,walked=0,stride=0,step=half,hands,grip=1,at,ease=0,side=-1,only,roll=0,heed=1}=pose
  if(!both){
   spine.copy(body.rotation);look.set(head.rotation.x,head.rotation.y)
   for(const a of arms){a.rest.copy(a.shoulder.quaternion);a.bend=a.elbow.rotation.x}
  }
  upper=only==='arms'&&!both
  // A seated reach can move the shoulders while the hips stay planted.
  if(upper&&pose.softLook){body.rotation.x+=stoop;body.rotation.y+=twist}
  if(!upper&&!both){
  const phase=walked*PI/(2*step)
  shift.set(tilt+.034*side*ease,-.006*ease-drop-.022*stride*(1-cos(2*phase))/2,pose.shift??0)
  body.position.copy(trunk).add(shift)
  body.rotation.x+=stoop;body.rotation.y=body.rotation.y*.25+twist
  body.rotation.z-=.035*side*ease
  // The waistband follows half of the bend around the belt.
  const w=.45*stoop
  waist.rotation.set(w,.4*twist,.05*side*ease)
  waist.position.copy(hips).add(shift);waist.position.y+=belt*(1-cos(w));waist.position.z-=belt*sin(w)
  for(const l of legs){
   const {s,leg,boot}=l,a=phase+(s>0?PI:0),up=stride*max(0,-sin(a)),loose=s===side?0:ease
   leg.position.copy(l.home).add(shift);leg.position.y-=.014*loose
   target.set(l.home.x+l.sole.x+s*(spread+.035*loose),l.home.y+l.sole.y+.1*up-.07*kneel+.05*sin(PI*kneel),l.sole.z*(1-stride)+step*stride*cos(a)-.37*kneel+.12*loose).sub(leg.position)
   // A planted foot can stay at its own heading through a pivot.
   const plant=pose.feet?.[s]
   if(plant){
    const {x,z,yaw,lift}=plant,c=Math.cos(yaw),sn=Math.sin(yaw)
    const u=l.home.x+l.sole.x,v=l.home.z+l.sole.z
    target.set(x+c*u+sn*v,l.home.y+l.sole.y+lift,z-sn*u+c*v).sub(leg.position)
   }
   const angle=hinge(l.thigh,l.shin,target.length(),false)
   point(leg.quaternion,l.thigh,l.shin,angle,target,l.pole)
   flex(l,angle)
   boot.position.copy(l.shin).applyAxisAngle(X,angle).add(l.thigh)
   // The sole stays flat on the ground and tips only while it is lifted.
   turned.copy(leg.quaternion).invert()
   boot.quaternion.copy(turned).multiply(foot.setFromEuler(toes.set(.45*up+2.6*kneel,(plant?.yaw??0)+s*(.1+spread+.22*loose)*(1-kneel),0)))
  }
  }
  if(!hands&&!at)return
  root.updateWorldMatrix(true,false);body.updateMatrixWorld(true)
  if(hands)arms.forEach((a,i)=>{
   if(!hands[i])return
   const {s,shoulder,elbow,upper}=a,palm=palms?.[i]??a.palm,open=Array.isArray(roll)?roll[i]:roll
   target.copy(body.worldToLocal(socket.copy(hands[i]))).sub(shoulder.position)
   const angle=hinge(upper,palm,target.length(),true)
   // pose.poles leads the elbows of whoever sits close to somebody.
   shoulder.quaternion.slerp(point(turned,upper,palm,angle,target,pose.poles?.[i]??a.pole),grip)
   elbow.rotation.x=lerp(elbow.rotation.x,angle,grip)
   if(open)elbow.quaternion.multiply(turnOut.setFromAxisAngle(reachAlong.copy(palm).normalize(),-s*open*grip))
  })
  if(at){
   target.copy(body.worldToLocal(socket.copy(at))).sub(head.position);target.y-=.14
   // Soften the gaze near the lap where small hand motions span large angles.
   if(pose.softLook){
    const depth=max(.32,target.z)
    head.rotation.y=lerp(head.rotation.y,.48*atan2(target.x,depth),heed)
    head.rotation.x=lerp(head.rotation.x,.32*atan2(-target.y,hypot(target.x,depth)),heed)
    return
   }
   head.rotation.y=lerp(head.rotation.y,clamp(atan2(target.x,target.z),-.95,.95),heed)
   head.rotation.x=lerp(head.rotation.x,clamp(atan2(-target.y,hypot(target.x,target.z)),-.75,.6),heed)
  }
 }
 return {release,apply,set(next){pose=next},
  walk(turns,amount,cycle){gait=amount>.004?{p:((turns%1)+1)%1,m:amount,cycle}:null}}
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
