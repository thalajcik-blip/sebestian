import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion
const {smoothstep,clamp}=T.MathUtils

// A two-link sleeve terminating at the wrist. Reuse the open hand mesh on
// both sides, so the fingers can meet instead of gripping an invisible cane.
export function openArm(root,side,source,openHand,curled=false){
 const sleeve=new T.Mesh(source.geometry.clone(),source.material)
 const hand=new T.Mesh(openHand.geometry,openHand.material)
 const palm=new T.Group()
 if(curled){
  // The cane grip is authored on the opposite side of the chest.
  hand.scale.x=-1
  hand.position.set(.274,-.925,-.294)
 }else hand.position.set(.274,-.804,-.16)
 palm.add(hand)
 palm.scale.x=-side
 root.add(palm,sleeve)
 sleeve.castShadow=hand.castShadow=sleeve.receiveShadow=hand.receiveShadow=true
 const p=sleeve.geometry.attributes.position
 p.setUsage(T.DynamicDrawUsage)
 const right=side===1,base=right?.925:.804,len=1.455-base
 const rings=Array.from({length:p.count},(_,i)=>{
  const t=clamp((p.getY(i)-base)/len,0,1)
  return [t,p.getX(i)-side*(.274-.067*t),p.getY(i)-base-len*t,
   p.getZ(i)-(.113+(right?.181:.047)*(1-t)**2-.059*Math.sin(t*Math.PI))]
 })
 const shoulder=new V(),elbow=new V(),axis=new V(),pole=new V(),v=new V()
 const lower=new Q(),upper=new Q(),q=new Q(),up=new V(0,1,0)
 function solve(torso,brace=0,carrying=0,hold=0,seat=null,lift=0,limit=false,lap=null){
  if(seat!==null)shoulder.set(side*.179,.503,.106)
  else shoulder.set(side*.207,.535,.113)
  shoulder.applyQuaternion(torso.quaternion).add(torso.position)
  const wrist=palm.position
  axis.subVectors(wrist,shoulder)
  let d=Math.max(.001,axis.length())
  axis.divideScalar(d)
  // Match the resting sleeve lengths while the hands carry the props.
  const upperLength=.302+carrying*(right?.018:.041)
  // When carrying the cane, solve to the grip and locate the wrist
  // on the forearm instead of inheriting the cane's rotation.
  const lowerLength=.288+carrying*(right?.018:.041)+.085*hold
  // Keep the grip inside the two-link reach even during a pose transition.
  if(limit&&d>upperLength+lowerLength-.005){
   d=upperLength+lowerLength-.005
   wrist.copy(shoulder).addScaledVector(axis,d)
  }
  const along=(d*d+upperLength**2-lowerLength**2)/(2*d)
  pole.set(side*.67,-1,-.38)
  // With the hands low, bend behind the wrist in the sagittal plane.
  // This keeps the bend direction stable as the wrist passes the hip.
  if(seat!==null){
   // A low sideways reach crosses the ordinary elbow pole. Keep the elbow
   // behind the wrist until the instrument comes forward onto the lap.
   const front=smoothstep(seat,.62,1)*(side>0?1:smoothstep(axis.z,-.12,.52))
   pole.set(side*(.24+.52*front),-.78*front,-1+.58*front)
   if(side<0)pole.lerp(v.set(-1,-.28,-.18),smoothstep(seat,.05,.62)*(1-smoothstep(seat,.73,1)))
  }else if(carrying){
   v.set(side*.24,-axis.z,axis.y)
   pole.lerp(v,carrying)
  }
  // Keep the elbows low when raising a book above the knees.
  if(lap!==null)pole.set(side*.33,-1+lap,-.58-.42*lap)
  if(lift)pole.lerp(v.set(side,-.18,-1),lift)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(.0001,upperLength**2-along**2)))
  lower.setFromUnitVectors(up,v.subVectors(elbow,wrist).normalize())
  if(hold){
   wrist.addScaledVector(v,.085*hold)
   palm.quaternion.slerp(lower,hold)
  }
  upper.setFromUnitVectors(up,v.subVectors(shoulder,elbow).normalize())
  for(let i=0;i<p.count;i++){
   const [t,x,y,z]=rings[i]
   q.copy(lower).slerp(upper,smoothstep(t,.34,.66))
   // Gather the linen into the cuff and leave the wrist joint exposed.
   const cuff=brace*(1-smoothstep(t,.055,.18))
   const width=1-.33*cuff
   v.set(x*width,y+.012*cuff,z*width).applyQuaternion(q)
   if(t<.5)v.addScaledVector(wrist,1-2*t).addScaledVector(elbow,2*t)
   else v.addScaledVector(elbow,2-2*t).addScaledVector(shoulder,2*t-1)
   if(seat!==null&&t>.78){
    // Fade out humerus rotation at the seam. The last ring stays buried
    // inside the moving coat even when the arm swings out sideways.
    const seam=smoothstep(t,.78,1)
    axis.set(side*.128+x,.525+y,.105+z).applyQuaternion(torso.quaternion).add(torso.position)
    v.lerp(axis,seam)
   }
   p.setXYZ(i,v.x,v.y,v.z)
  }
  p.needsUpdate=true
  sleeve.geometry.computeVertexNormals()
  sleeve.geometry.computeBoundingSphere()
 }
 return {palm,solve,show(on){palm.visible=sleeve.visible=on}}
}

