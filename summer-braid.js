// Marianna's hands while she binds the wreath in her lap: one holds the hoop,
// the other lays new stalks over the end that is growing.
import * as T from 'three'
import {hinge,point} from './summer-labour.js'
import {hands} from './summer-hands.js'
import {kit} from './spring-props.js'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils
const V=T.Vector3,ring=.15
// Where the rim lies between thumb and fingers, from the wrist along the
// fingers and out of the palm.
const pinch=[.098,.042]
// The places of both hands on the rim, on the side closer to her.
const places={'1':-.27*PI,'-1':1.27*PI}

export function braiding(root,wreath){
 const part=name=>root.getObjectByName(name)
 const body=part('shirt').parent
 const hand=hands(root,0xecc0a8,{kinds:['loose','pinch'],bare:true})
 const arms=[-1,1].map(s=>{
  const shoulder=part('sleeve'+s).parent,elbow=part('forearm'+s).parent
  return {s,shoulder,elbow,upper:elbow.position.clone(),wrist:hand.wrists[s],pole:new V(s*.6,-.55,-.7)}
 })
 // Two stalks with ears stay in the working hand.
 const k=kit()
 for(const [d,l] of [[-.006,.15],[.005,.19]]){
  const y=-pinch[0]+d,x=pinch[1]
  k.stick(0xd9b257,[x,y,-.05],[x+d,y+3*d,l],.0032)
  k.ball(0xc99a42,x+d,y+3*d,l+.022,.008,.008,.027)
 }
 const stalks=k.build(hand.wrists[-1]);stalks.castShadow=false
 const at=new V(),out=new V(),along=new V(),down=new V(),v=new V(),target=new V(),turned=new T.Quaternion(),socket=new T.Quaternion()
 let clock=0,held=null
 function lead(a,mark,u,index){
  const {s,shoulder,elbow,upper,wrist,pole}=a
  down.crossVectors(u,index).multiplyScalar(s)
  target.copy(mark).addScaledVector(u,-.92*pinch[0]).addScaledVector(down,-.92*pinch[1])
  body.worldToLocal(target).sub(shoulder.position)
  const angle=hinge(upper,wrist.position,target.length(),true)
  shoulder.quaternion.copy(point(turned,upper,wrist.position,angle,target,pole))
  elbow.rotation.x=angle
  elbow.updateWorldMatrix(true,false)
  hand.turn(u,index,s)
 }
 // Runs after the ordinary pose, which sets both arms anew every frame.
 return function update(dt){
  const busy=wreath.root.visible
  if(busy!==held){held=busy;hand.hold(busy?'pinch':'loose')}
  stalks.visible=busy&&wreath.size>0&&wreath.size<1
  if(!busy)return
  clock+=dt
  root.updateWorldMatrix(true,false);body.updateMatrixWorld(true);wreath.root.updateMatrixWorld(true)
  root.getWorldQuaternion(socket)
  if(!wreath.size){
   // The wreath is gone and her hands rest on the apron.
   for(const a of arms){
    root.localToWorld(at.set(a.s*.085,.985,.37))
    out.set(-a.s*.42,-.3,.86).normalize().applyQuaternion(socket)
    v.set(-a.s*.9,.06,-.42).applyQuaternion(socket)
    v.addScaledVector(out,-v.dot(out)).normalize()
    lead(a,at,out,v)
   }
   return
  }
  // One stalk: lift it, bring it over the rim and press it down.
  const f=(clock/3.1)%1,work=wreath.size<1?1:0
  const lift=work*smoothstep(f,.12,.34)*(1-smoothstep(f,.52,.78)),swing=work*sin(2*PI*smoothstep(f,.12,.8))
  for(const a of arms){
   const angle=places[a.s],moving=a.s<0
   // On the rim, inwards across it and along it, in the plane of the wreath.
   wreath.root.localToWorld(at.set(ring*cos(angle),0,ring*sin(angle)))
   out.set(-cos(angle),-.42,-sin(angle))
   v.set(-sin(angle),0,cos(angle));if(v.x*a.s>0)v.negate()
   if(moving){out.y+=.3*lift;v.y+=.28*swing}
   const turn=wreath.root.getWorldQuaternion(turned)
   out.normalize().applyQuaternion(turn);v.applyQuaternion(turn)
   v.addScaledVector(out,-v.dot(out)).normalize()
   if(moving){
    along.set(0,1,0).applyQuaternion(turn)
    at.addScaledVector(along,.055*lift).addScaledVector(out,.03*swing).addScaledVector(v,-.022*lift)
   }
   lead(a,at,out,v)
  }
 }
}
