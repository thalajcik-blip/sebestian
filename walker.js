import {thinStrands} from './strands.js'
import {belowGrip,tipRadius} from './staff.js'
import {openArm} from './open-arm.js?lift'
import {devotionalPose} from './devotion.js?free-hand'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {PI,sin,cos}=Math
const {smoothstep,clamp}=T.MathUtils
// Zero endpoint velocity for the forward advance in world space.
const advance=t=>t*t*(3-2*t)
const V=T.Vector3
export const packedWalkSpeed=1.63
export const freeWalkSpeed=packedWalkSpeed*1.3
export async function walker(scene,contact,onProgress,young=false,dress){
 const {scene:model}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync('kubinek.glb?whiskers',onProgress)
 // Chapter II refines his clothes before the model is taken apart.
 dress?.(model)
 const root=new T.Group()
 root.rotation.y=PI+.1
 scene.add(root)
 function joint(parent,x,y,z,...names){
  const pivot=new T.Group()
  pivot.position.set(x,y,z)
  parent.add(pivot)
  for(const name of names){
   const mesh=model.getObjectByName(name)
   mesh.castShadow=mesh.receiveShadow=true
   pivot.attach(mesh)
  }
  return pivot
 }
 // Attach in model coordinates before orienting the traveller in the world.
 root.rotation.y=0
 const torso=joint(root,0,.92,0,'coat','pack')
 const head=joint(torso,0,.53,.14,'head','hair')
 thinStrands(head.getObjectByName('hair'))
 const hatArm=joint(torso,-.209,.504,.11,'sleeve-1','hand-1','hat')
 const sleeve=model.getObjectByName('sleeve1')
 torso.attach(sleeve)
 sleeve.castShadow=sleeve.receiveShadow=true
 const arm=sleeve.geometry.attributes.position,neutral=arm.array.slice()
 arm.setUsage(T.DynamicDrawUsage)
 const grip=joint(root,.274,.84,.285,'hand1','staff')
 const staff=grip.getObjectByName('staff')
 const plantedGrip=new T.Group()
 root.add(plantedGrip)
 plantedGrip.add(staff)
 const right=openArm(root,1,sleeve,hatArm.getObjectByName('hand-1'))
 const devotion=devotionalPose(root,torso,hatArm,sleeve,grip,plantedGrip,right,head,young)
 // A close-up can stage the body by the prop without moving the navigation
 // capsule through the scenery. Targets are world-space grip centres.
 const handling=openArm(root,-1,hatArm.getObjectByName('sleeve-1'),grip.getObjectByName('hand1'),true)
 handling.show(false)
 const [fist]=handling.palm.children
 // On a ladder the other hand holds its side.
 const railing=young&&openArm(root,1,sleeve,grip.getObjectByName('hand1'),true)
 if(railing)railing.show(false)
 // The hat now belongs to the head. Mirror just the relaxed arm and
 // open hand, keeping the original grip rig exclusive to the later walk.
 let freeArm,swingArms,carry,bucket
 if(young){
  root.userData.booksPacked=false
  devotion(null)
  sleeve.visible=grip.visible=plantedGrip.visible=false
  freeArm=hatArm.clone()
  freeArm.position.x=-hatArm.position.x
  freeArm.scale.x=-1
  torso.add(freeArm)
  // Both sleeves share one local mesh. Bend the cuff and the palm
  // together around the elbow and ease the shoulder seam into the coat.
  const {geometry:cloth,position:origin}=hatArm.getObjectByName('sleeve-1')
  const p=cloth.attributes.position,rest=p.array.slice()
  const hands=[hatArm,freeArm].map(arm=>arm.getObjectByName('hand-1'))
  const offset=hands[0].position.clone(),pivot=new V(-.037,-.30,-.045)
  const point=new V(),axis=new V(1,0,0)
  // The GLB hand vertices are in model space. Turn each palm up around
  // its cuff, then sample the two support points in torso coordinates.
  const cuffPoint=new V(-.274,.80,.16)
  const wristOffset=cuffPoint.clone().add(offset).sub(pivot)
  const contact=new V(-.236,.73,.164)
  carry=new T.Group()
  torso.add(carry)
  // A pail hangs plumb from the right hand, so its pivot follows the grip.
  bucket=new T.Group()
  root.add(bucket)
  const gripPoint=new V(-.262,.735,.16)
  p.setUsage(T.DynamicDrawUsage)
  swingArms=(lean,swing,pace,run,meal,pail)=>{
   const tip=pail?pail.tip:0
   const bend=meal?-1.18:-.09-.12*pace-.84*run-.5*tip
   const arc=(.30+.24*run)*swing
   hatArm.rotation.x=-lean-arc-.46*bend
   freeArm.rotation.x=-lean+arc-.46*bend
   hatArm.rotation.y=meal?.37:0
   freeArm.rotation.y=-hatArm.rotation.y
   hatArm.rotation.z=freeArm.rotation.z=0
   if(pail){
    // The loaded arm hangs almost still, the free one swings for balance.
    // Pouring lifts the pail out in front of the same hand.
    hatArm.rotation.x=-lean-.22*arc-.46*bend-.8*tip
    hatArm.rotation.y=.08*tip
    hatArm.rotation.z=-.15*(1-tip)-torso.rotation.z
    freeArm.rotation.x+=.16*tip
    freeArm.rotation.z=.1+.06*tip
   }
   if(meal)hatArm.rotation.x=freeArm.rotation.x=-lean
   if(meal)carry.position.set(0,0,0)
   for(const hand of hands){
    if(meal){
     hand.rotation.set(-PI/2,-PI/2,0)
     hand.position.copy(wristOffset).applyAxisAngle(axis,bend).add(pivot)
      .sub(point.copy(cuffPoint).applyQuaternion(hand.quaternion))
     hand.updateMatrix()
     hand.parent.updateMatrix()
     carry.position.add(point.copy(contact).applyMatrix4(hand.matrix).applyMatrix4(hand.parent.matrix))
    }else{
     hand.position.copy(offset).sub(pivot).applyAxisAngle(axis,bend).add(pivot)
     hand.rotation.set(bend,0,0)
    }
   }
   if(pail){
    torso.updateMatrix();hatArm.updateMatrix();hands[0].updateMatrix()
    bucket.position.copy(gripPoint).applyMatrix4(hands[0].matrix).applyMatrix4(hatArm.matrix).applyMatrix4(torso.matrix)
    bucket.rotation.set(1.2*tip+.07*swing,0,.02*swing)
   }
   if(meal){
    carry.position.multiplyScalar(.5)
    carry.rotation.x=-lean
   }
   for(let i=0;i<p.count;i++){
    point.fromArray(rest,3*i)
    const cap=smoothstep(point.y,1.34,1.455)
    point.x+=.028*cap
    point.y+=.012*cap
    const flex=bend*(1-smoothstep(point.y,1.07,1.25))
    if(flex)point.add(origin).sub(pivot)
     .applyAxisAngle(axis,flex).add(pivot).sub(origin)
    p.setXYZ(i,point.x,point.y,point.z)
   }
   p.needsUpdate=true
   cloth.computeVertexNormals()
  }
  // Preserve the silver highlights among darker individual locks.
  const color=head.getObjectByName('hair').geometry.attributes.color
  for(let i=0;i<color.count;i++){
   const k=.29+.42*smoothstep(color.getX(i),.55,.93)
   color.setXYZ(i,color.getX(i)*k,color.getY(i)*k,color.getZ(i)*k)
  }
  color.needsUpdate=true
 }
 const staged={origin:new V(),target:new V(),turn:new T.Quaternion()}
 let pending=false,originalYaw=null,glance=0
 function reach(origin,target,bend=0,roll=0,heading=-PI/2,lift=0,climb=null){
  staged.origin.copy(origin);staged.target.copy(target)
  Object.assign(staged,{bend,roll,heading,lift,climb,leanIn:false,twist:0,hand:null,low:0})
  pending=true
 }
 // Reach from the hips as well as the knees, keeping a soft elbow.
 function leanTo(origin,target,heading,bend,roll=0,twist=0){
  reach(origin,target,bend,roll,heading)
  staged.leanIn=true
  staged.twist=twist
 }
 // The same with a jointed hand from summer-hands.js in place of the closed
 // fist. The wrist gets its place and its turn in the world and the forearm
 // follows it. low from 0 to 1 slides the left hand down the staff, so that its
 // elbow does not stick out behind a bent back.
 const lent={}
 function lend(name,...pieces){
  const o=lent[name]=new T.Group();o.visible=false
  for(const m of pieces){m.castShadow=m.receiveShadow=true;o.add(m)}
  handling.palm.add(o)
 }
 function handle(origin,wrist,turn,hand,heading,bend,{twist=0,low=0}={}){
  leanTo(origin,wrist,heading,bend,0,twist)
  staged.turn.copy(turn);staged.hand=hand;staged.low=low
 }
 const target=new V()
 const length=belowGrip,axis=new V(0,-1,0),tip=new V(),plant=new V(),direction=new V()
 const cuff=new V(),offset=new V(),restCuff=new V(.274,.925,.294)
 // Two-link arm in body space. The wrist follows the crank pin, while
 // the elbow bends down and out instead of rotating the whole traveller.
 const shoulder=new V(),elbow=new V(),down=new V(),line=new V(),wrist=new V()
 const palm=new T.Quaternion(),frame=new T.Matrix4(),lateral=new V(),across=new V()
 const up=new V(0,1,0),lowerQ=new T.Quaternion(),upperQ=new T.Quaternion()
 const sectionQ=new T.Quaternion(),section=new V(),radial=new V()
 const rings=Array.from({length:arm.count},(_,i)=>{
  const j=i*3,t=clamp((neutral[j+1]-.925)/.53,0,1)
  return [t,neutral[j]-(.274-.067*t),neutral[j+1]-(.925+.53*t),
   neutral[j+2]-(.113+.181*(1-t)**2-.059*sin(t*PI))]
 })
 // Anchor the sleeve cap in coat space, letting the upper arm swing below it.
 const cap=rings.flatMap(([t,x,y,z],i)=>{
  if(t<=.72)return []
  const seam=smoothstep(t,.72,.93)
  const tuck=smoothstep(t,.88,1)
  const point=new V(.216-.101*tuck+x,1.492-.54*(1-t)+y-.032*tuck,
   .101+z*(1.32-.32*tuck))
  return [{i,seam,point}]
 })
 function finishSleeve(crank=0){
  for(const {i,seam,point} of cap){
   section.fromBufferAttribute(arm,i).lerp(point,seam*(1-crank)).toArray(arm.array,i*3)
  }
  arm.needsUpdate=true
  sleeve.geometry.computeVertexNormals()
 }
 // At the well the elbow rises above the shoulder. Turn the sleeve
 // rings inward into the coat instead of pinning them vertically.
 const inward=new V(-1,.16,-.18).normalize(),seamQ=new T.Quaternion()
 const seamCentre=new V(.106,1.426,.095)
 function turnArm(action){
  shoulder.set(.207,.535,.113).applyQuaternion(torso.quaternion).add(torso.position)
  line.subVectors(target,shoulder)
  const d=Math.max(.001,line.length())
  line.divideScalar(d)
  const along=(d*d+.307**2-.364**2)/(2*d)
  down.set(.46,-1,-.28)
  down.addScaledVector(line,-down.dot(line)).normalize()
  elbow.copy(shoulder).addScaledVector(line,along).addScaledVector(down,Math.sqrt(Math.max(.0002,.307**2-along**2)))
  // Align the curled fingers along the horizontal spindle.
  across.set(action.side,0,0).applyQuaternion(directionQuat.copy(root.quaternion).invert())
  wrist.subVectors(elbow,target)
  wrist.addScaledVector(across,-across.dot(wrist)).normalize()
  lateral.crossVectors(wrist,across).normalize()
  palm.setFromRotationMatrix(frame.makeBasis(lateral,wrist,across))
  grip.quaternion.slerp(palm,action.reach)
  wrist.set(0,.085,.009).applyQuaternion(palm).add(target)
  sleeveFrames()
  seamQ.setFromUnitVectors(line,inward).multiply(upperQ)
 }
 function sleeveFrames(){
  directionQuat.copy(torso.quaternion).invert()
  for(const point of [wrist,elbow,shoulder]){
   point.sub(torso.position).applyQuaternion(directionQuat)
   point.y+=.92
  }
  lowerQ.setFromUnitVectors(up,line.subVectors(elbow,wrist).normalize())
  upperQ.setFromUnitVectors(up,line.subVectors(shoulder,elbow).normalize())
 }
 // The index finger points up the shaft. Solve the elbow from the
 // wrist behind the grip, independently of the planted tip.
 const sideGrip=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-PI/2)
 const staffHand=grip.getObjectByName('hand1')
 const handRest=staffHand.position.clone()
 function caneArm(rest){
  shoulder.set(.207,.535,.113).applyQuaternion(torso.quaternion).add(torso.position)
  wrist.set(-.008,.101,0).applyQuaternion(grip.quaternion).add(grip.position)
  line.subVectors(wrist,shoulder)
  const d=Math.max(.001,line.length())
  line.divideScalar(d)
  const along=(d*d+.277**2-.34**2)/(2*d)
  down.set(.21-.08*rest,0,-1)
  down.addScaledVector(line,-down.dot(line)).normalize()
  elbow.copy(shoulder).addScaledVector(line,along)
   .addScaledVector(down,Math.sqrt(Math.max(0,.277**2-along**2)))
  sleeveFrames()
 }
 function sleevePoint(i,turning=false){
  const [t,x,y,z]=rings[i]
  sectionQ.copy(lowerQ).slerp(upperQ,smoothstep(t,.34,.66))
  radial.set(x,y,z)
  if(t<.5)section.lerpVectors(wrist,elbow,t*2)
  else section.lerpVectors(elbow,shoulder,t*2-1)
  if(turning&&t>.68){
   const blend=smoothstep(t,.68,.98)
   sectionQ.slerp(seamQ,blend)
   section.lerp(seamCentre,blend*blend)
   radial.multiplyScalar(1+.26*smoothstep(t,.68,.86))
  }
  return section.add(radial.applyQuaternion(sectionQ))
 }
 // Brace the palm against the bark. The wrist sits below the palm and
 // bends independently of the forearm as the tree sways.
 function brace(action){
  const reach=action.reach,hand=right.palm
  right.show(true)
  sleeve.visible=grip.visible=false
  target.copy(action.grip)
  root.worldToLocal(target)
  lateral.copy(action.normal).applyQuaternion(directionQuat.copy(root.quaternion).invert())
  across.crossVectors(up,lateral).normalize()
  down.crossVectors(across,lateral).normalize()
  palm.setFromRotationMatrix(frame.makeBasis(lateral,down,across))
  wrist.copy(target).addScaledVector(lateral,.056).addScaledVector(down,.076)
  hand.position.set(0,.085,.009).applyQuaternion(grip.quaternion).add(grip.position)
  hand.position.lerp(wrist,reach)
  hand.position.y+=.072*sin(PI*reach)
  hand.quaternion.copy(grip.quaternion).slerp(palm,reach)
  // Shift through the shoulder before the elbow can lock straight.
  shoulder.set(.207,.535,.113).applyQuaternion(torso.quaternion).add(torso.position)
  line.subVectors(hand.position,shoulder)
  const d=line.length()
  if(d>.544)torso.position.addScaledVector(line,(d-.544)/d)
  right.solve(torso,reach)
  // Let the handle lean against the hip while the right hand is free.
  direction.set(.29,.94,.18).sub(tip).setLength(length).add(tip)
  plantedGrip.position.lerp(direction,reach)
  plantedGrip.quaternion.setFromUnitVectors(axis,direction.subVectors(tip,plantedGrip.position).normalize())
 }
 let planted=false,caneRun=0
 const restSleeve=new Float32Array(neutral.length)
 function support(u,stride,load,run,pull,rest,forward=0,low=0){
  const recovery=clamp((u-.54)/.46,0,1)
  const lift=sin(PI*recovery)**2
  const reach=.35+pace*(.20+stride*(advance(recovery)-u))
  tip.set(.36+.022*lift,tipRadius+.084*lift*pace+.15*run,reach)
  tip.lerp(direction.set(.456,tipRadius,.25),rest)
  // Hold the ferrule in world space. Release early on a sharp turn or stop.
  if(u<.54 && pace>.78 && run<.05){
   if(!planted)plant.copy(root.localToWorld(tip.clone()))
   const fixed=root.worldToLocal(direction.copy(plant))
   planted=fixed.distanceToSquared(tip)<.026
   if(planted)tip.copy(fixed)
  }else planted=false
  // Solve the palm height on the fixed-length shaft, then bend the sleeve
  // between the moving shoulder and the cuff attached to the hand.
  const x=T.MathUtils.lerp(.292+.012*load,.287,rest)
  const z=T.MathUtils.lerp(.355+.33*(tip.z-.24)-.012*load,.343,rest)
  const height=Math.sqrt(length*length-(tip.x-x)**2-(tip.z-z)**2)
  // Plant the cane ahead of him for the whole turn at the bookcase.
  tip.z+=forward
  grip.position.set(x,tip.y+height,z+forward)
  grip.quaternion.setFromUnitVectors(axis,direction.subVectors(tip,grip.position).normalize())
  plantedGrip.position.copy(grip.position)
  plantedGrip.quaternion.copy(grip.quaternion)
  if(low)grip.position.lerp(tip,.3*low)
  grip.quaternion.multiply(sideGrip)
  const hold=1-(pull?.reach||0)
  staffHand.position.copy(handRest)
  staffHand.position.x-=.008*hold
  staffHand.position.y+=.016*hold
  staffHand.position.z-=.009*hold
  if(pull?.reach)grip.quaternion.slerp(plantedGrip.quaternion,pull.reach)
  if(young){
   // Without the cane the hand sets out from the relaxed arm at the hip.
   grip.position.set(.268,.77,.15).applyQuaternion(torso.quaternion)
   grip.position.x+=torso.position.x
   grip.quaternion.identity()
  }
  devotion(pull?.prayer||pull?.music||pull?.basket?pull:null)
  if(pull?.prayer||pull?.music||pull?.basket)return
  if(pull?.shake&&pull.reach>0)return brace(pull)
  if(!pull){
   caneArm(rest)
   for(let i=0;i<arm.count;i++)sleevePoint(i).toArray(arm.array,i*3)
   finishSleeve()
   return
  }
  if(rest>0){
   caneArm(rest)
   for(let i=0;i<arm.count;i++)sleevePoint(i).toArray(restSleeve,i*3)
  }
  const crank=pull?.crank?pull.reach:0
  target.copy(pull.grip)
  root.worldToLocal(target)
  if(crank)turnArm(pull)
  grip.position.lerp(target,pull.reach)
  grip.position.y+=.08*sin(PI*crank)
  cuff.set(0,.085,.009).applyQuaternion(grip.quaternion).add(grip.position)
  offset.copy(cuff).sub(torso.position).applyQuaternion(directionQuat.copy(torso.quaternion).invert())
  offset.y+=.92
  offset.sub(restCuff)
  const flex=clamp(.05+.55*offset.y-.24*offset.z,0,.115)
  for(let i=0;i<arm.count;i++){
   const j=i*3,t=clamp((neutral[j+1]-.96)/.468,0,1)
   const w=1-smoothstep(t,0,1),bend=sin(PI*t)
   const ordinary=line.set(neutral[j]+offset.x*w+.32*flex*bend,
    neutral[j+1]+offset.y*w,neutral[j+2]+offset.z*w-flex*bend)
   if(rest>0)ordinary.lerp(section.fromArray(restSleeve,j),rest*(1-(pull?.reach||0)))
   if(crank)ordinary.lerp(sleevePoint(i,true),crank)
   arm.setXYZ(i,ordinary.x,ordinary.y+.08*sin(PI*crank)*crank*w,ordinary.z)
  }
  finishSleeve(crank)
 }
 const directionQuat=new T.Quaternion()
 // Keep the hem on the hips while the chest leans and turns. Deform the
 // placket and buttons with the same weights as the surrounding linen.
 const coat=torso.getObjectByName('coat').geometry
 const cloth=coat.attributes.position,cut=cloth.array.slice()
 cloth.setUsage(T.DynamicDrawUsage)
 const hemPoint=new V(),unlean=new T.Quaternion()
 // Follow each thigh at the lower hem, blending across the placket.
 function hemShift(x,y){
  const slope=T.MathUtils.lerp(legs[0].slope,legs[1].slope,smoothstep(x,-.085,.085))
  return slope*Math.max(0,-y)
 }
 function drape(sit){
  unlean.copy(torso.quaternion).invert()
  for(let i=0;i<cloth.count;i++){
   const j=i*3,x=cut[j],y=cut[j+1],z=cut[j+2]
   const weight=1-smoothstep(y,.91,1.28)
   if(!weight)continue
   const lap=sit*(.18+.82*smoothstep(z,-.11,.145))*clamp((1.31-y)/.52,0,1)
   hemPoint.set(x*1.065,y-.92,z*1.085+.054*lap+hemShift(x,y-.92)).applyQuaternion(unlean)
   cloth.setXYZ(i,x+weight*(hemPoint.x-x),y+weight*(hemPoint.y+.92-y)+.19*lap,z+weight*(hemPoint.z-z))
  }
  cloth.needsUpdate=true
  coat.computeVertexNormals()
 }
 // Taper the trousers inside the hem, easing the constraint out below it.
 function tuck(p,i,sit,weight){
  const y=p.getY(i)-torso.position.y
  if(y<-.26)return
  const x=p.getX(i)-torso.position.x,shift=hemShift(x,y)
  const z=p.getZ(i)-torso.position.z-shift
  const waist=smoothstep(y,-.09,.1)
  const radius=Math.sqrt((x/.193)**2+(z/.138)**2)/(1-.22*waist)
  if(radius<=1)return
  const lap=sit*(.18+.82*smoothstep(z/radius,-.11,.145))
  const scale=1+(1/radius-1)*weight*smoothstep(y-.19*lap,-.26,-.16)
  p.setX(i,torso.position.x+x*scale)
  p.setZ(i,torso.position.z+shift+z*scale)
 }
 const instepAngle=2.45
 const legs=[-1,1].map(s=>{
  const foot=joint(root,s*.148,.085,s*.17,'foot'+s)
  const ankle=foot.children[0]
  const geometry=ankle.geometry
  const base=geometry.attributes.position
  const lift=base.clone(),shift=base.clone()
  // Rotate the upper ankle into the shin while keeping the foot rigid.
  // Cache ground clearance for each roll angle from the actual foot mesh.
  const clearance=new Float32Array(81)
  for(let i=0;i<base.count;i++){
   const y=base.getY(i)-foot.position.y,z=base.getZ(i)-foot.position.z
   const weight=smoothstep(base.getY(i),.119,.19)
   lift.setXYZ(i,base.getX(i),base.getY(i)+weight*y,base.getZ(i)+weight*z)
   shift.setXYZ(i,base.getX(i),base.getY(i)-weight*z,base.getZ(i)+weight*y)
   if(!weight)for(let k=0;k<=80;k++){
    const angle=k*instepAngle/(clearance.length-1)
    clearance[k]=Math.max(clearance[k],z*sin(angle)-y*cos(angle))
   }
  }
  geometry.morphAttributes.position=[lift,shift]
  ankle.updateMorphTargets()
  const leg=model.getObjectByName('leg'+s)
  root.add(leg);leg.castShadow=leg.receiveShadow=true
  const p=leg.geometry.attributes.position,rest=p.array.slice()
  p.setUsage(T.DynamicDrawUsage)
  return {foot,ankle,s,p,rest,leg,clearance}
 })
 root.rotation.y=PI+.1
 let phase=PI*.5,clock=0,pace=0,settled=1
 function update(pos,delta,dt,visible,active,pull){
  root.visible=visible
  if(!active && clock>0)return
  const action=pending?staged:null
  pending=false
  handling.show(!!action)
  if(action){
   if(originalYaw===null)originalYaw=root.rotation.y
   root.rotation.y=action.heading
   root.position.copy(action.origin)
  }else{
   if(originalYaw!==null){root.rotation.y=originalYaw;originalYaw=null}
   root.position.copy(pos)
  }
  if(!pull?.prayer)glance=0
  const kneel=pull?.kneel||0
  if(pull?.prayer)root.position.y=pos.y+(pull.floorLift??0)*smoothstep(pull.phase,0,.52)
  clock+=dt
  const sit=pull?.sit||0
  const dist=pull?.music&&sit?0:delta.length(),speed=dist/Math.max(.001,dt)
  if(pull||dist>.0001){
   const aim=pull?.facing||pull?.grip
   const facing=pull?.heading??(pull?Math.atan2(aim.x-pos.x,aim.z-pos.z)-.39:Math.atan2(delta.x,delta.z))
   const diff=facing-root.rotation.y
   root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-16*dt))
  }
  const run=T.MathUtils.smoothstep(speed,freeWalkSpeed,3.7)
  const stride=1.14+run*.59
  const previous=phase
  phase=(phase+dist*2*PI/stride)%(2*PI)
  pace+=(Math.min(1,speed/1.12)-pace)*(1-Math.exp(-16*dt))
  if(active&&speed>.18){
   if(previous<PI&&phase>=PI)contact(pos,root.rotation.y,-1,run,pace)
   if(phase<previous)contact(pos,root.rotation.y,1,run,pace)
  }
  settled+=((1-smoothstep(pace,.05,.79))-settled)*(1-Math.exp(-dt*12))
  const rest=smoothstep(settled,.02,.98)
  if(!visible){planted=false;return}
  const cycle=phase/(2*PI),canePhase=(cycle+.5)%1
  const load=young?0:pace*(1-run)*smoothstep(canePhase,0,.16)*(1-smoothstep(canePhase,.29,.54))
  const swing=cos(phase-.24)*pace,shift=sin(phase-.16)*pace
  const drop=(.026+.036*run)*pace*cos(phase-.13)**2+.017*load
  const bendDown=action?.bend??pull?.bend??0
  const supportWeight=rest*(1-(pull?.reach||pull?.kneel||0))
  const upright=!action&&!pull
  const leaning=action?.leanIn
  // `stand` 0 to 1 lets a staged pose begin and end as straight as he stands.
  const tall=.065+.038*pace+.016*load+.048*run
  const lean=leaning ? (young?.017:.13)+bendDown :
   young ? .017+.032*pace+.083*run+(pull?.crank?.098*pull.reach:0):upright ? tall:
   T.MathUtils.lerp(.94*bendDown+.115+.037*pace+.038*load+.024*run+.093*supportWeight,tall,pull?.stand||0)
  torso.position.set(.026*shift+.022*load,.92-drop-.29*bendDown+.003*sin(clock*2.35),0)
  torso.rotation.set(lean,-.06*swing,-.033*shift-.082*load)
  if(action?.twist)torso.quaternion.premultiply(directionQuat.setFromAxisAngle(up,action.twist))
  if(pull?.basket)torso.rotation.z-=.06*pull.side
  // Lean away from the weight of a full pail.
  if(pull?.pail)torso.rotation.z-=.055*(1-pull.tip)
  head.rotation.set(.017*sin(clock*1.7)-lean*.63,.043*swing+.027*sin(clock*.9),-.5*torso.rotation.z)
  if(pull?.basket){head.rotation.x-=.33;head.rotation.y+=.4*pull.look}
  hatArm.rotation.x=-lean-(.24+.11*run)*swing
  if(pull?.prayer){
   glance+=((pull.glance??0)-glance)*(1-Math.exp(-7*dt))
   torso.rotation.y+=.36*glance
   head.rotation.y+=.85*glance
   head.rotation.x-=.22*Math.abs(glance)
   torso.position.y-=.405*kneel+.087*pull.lean
   torso.rotation.x+=.81*pull.lean+.12*pull.bow+.16*sin(PI*kneel)
   head.rotation.x+=.35*pull.bow+.065*kneel
   hatArm.rotation.x=-torso.rotation.x
  }
  // On the ground, his knees drawn up in front of him.
  // With perch he sits on a low stool of that height instead: his feet stay
  // where he stands, ahead of its middle, and only the hips go back and down.
  const floor=pull?.floor||0,perch=pull?.perch||0,ahead=.42
  if(perch){
   torso.position.y-=(.83-perch)*floor;torso.position.z+=T.MathUtils.lerp(ahead,-.03,smoothstep(floor,.05,.95))
   torso.rotation.x+=.62*sin(PI*floor)**1.3+.07*floor
   head.rotation.x-=.3*sin(PI*floor)+.1*floor
   if(pull.reachTurn){
    // Pivot above the planted hips to reach sideways from the stool.
    torso.rotation.y+=pull.reachTurn
    torso.rotation.z-=.42*pull.reachTurn
    head.rotation.y+=.21*pull.reachTurn
    head.rotation.x+=.26*pull.reachTurn
   }
  }else if(floor){
   torso.position.y-=.785*floor;torso.position.z-=.04*floor
   torso.rotation.x+=.2*sin(PI*floor)-.06*floor
   head.rotation.x-=.1*floor
  }
  if(sit){
   torso.position.y-=.33*sit
   torso.position.z+=.03*sit
   torso.rotation.x+=.15*sin(PI*sit)-.055*sit
   const reach=pull.take-pull.lift
   torso.rotation.z+=.145*reach+.034*pull.sway
   torso.rotation.y-=.14*reach
   head.rotation.x+=.24*sit+.046*pull.sway
   head.rotation.y-=.39*(pull.take-pull.lift)
  }
  if(pull?.shake){
   torso.rotation.x+=.145*pull.reach
   head.rotation.x-=.14*pull.reach
  }
  if(pull?.crank){
   const {angle,reach,effort,side}=pull
   const push=side*sin(angle),lift=-cos(angle)
   torso.position.z+=reach*(.002+.061*push)
   torso.position.y+=reach*(.022*lift-.012*effort)
   torso.rotation.x+=reach*(.102*push-.067*lift-.056+.028*effort)
   torso.rotation.y-=reach*(.08+.085*push)
   torso.rotation.z+=reach*(.054*lift-.03*effort)
   head.rotation.x+=reach*(.13-.19*lift)
   head.rotation.y+=reach*.17
   hatArm.rotation.x-=reach*(.11+.06*push)
  }
  if(young){
   freeArm.visible=!pull?.prayer
   devotion(pull?.prayer?pull:null)
   sleeve.visible=grip.visible=plantedGrip.visible=false
   if(!pull?.prayer)swingArms(lean,swing,pace,run,pull?.meal,pull?.pail?pull:null)
   if(pull?.crank){
    // Turn the well handle with the same jointed arm as in the farewell.
    hatArm.rotation.x-=pull.reach*(.11+.06*pull.side*sin(pull.angle))
    support(canePhase,1.14,0,0,pull,rest)
    sleeve.visible=grip.visible=true
    freeArm.visible=plantedGrip.visible=false
   }
  }
  else{
   // Carry the cane higher progressively as the step length increases.
   caneRun+=(run-caneRun)*(1-Math.exp(-dt*10))
   support(canePhase,1.14+.59*caneRun,load,caneRun,pull,rest,leaning?.11:0,action?.low)
  }
  if(action){
   hatArm.visible=false
   const palm=handling.palm
   palm.position.copy(action.target)
   root.worldToLocal(palm.position)
   head.rotation.x+=clamp((1.45-palm.position.y)*.37-.24*bendDown,-.22,.39)
   fist.visible=!action.hand
   for(const name in lent)lent[name].visible=name===action.hand
   if(action.hand){
    palm.quaternion.copy(root.quaternion).invert().multiply(action.turn)
    handling.solve(torso,1,0,0,1,action.lift)
   }else{
    handling.solve(torso,1,0,1,1,action.lift,leaning)
    palm.rotateY(action.roll)
   }
  }
  if(pull?.pole&&young){
   // A pole held upright in front. The shaft passes through the closed fist
   // and the bucket marks the place, so the pole can follow it.
   const palm=handling.palm,sway=.012*sin(phase*2)*pace
   hatArm.visible=false
   handling.show(true)
   bucket.position.set(-.17,1.13+sway+torso.position.y-.92,.36)
   palm.quaternion.copy(sideGrip)
   palm.position.set(0,.085,.009).applyQuaternion(sideGrip).add(bucket.position)
   handling.solve(torso,1,0,0,1)
  }
  // Both fists around the shafts of a cart: a point in the world for each hand
  // and the slope of the wood, which runs through the closed fingers.
  if(pull?.shafts&&railing){
   hatArm.visible=freeArm.visible=false
   for(const [arm,point] of [[handling,pull.shafts[0]],[railing,pull.shafts[1]]]){
    arm.show(true)
    arm.palm.quaternion.setFromAxisAngle(axis.set(1,0,0),pull.slope)
    axis.set(0,-1,0)
    wrist.set(0,.085,.009).applyQuaternion(arm.palm.quaternion)
    arm.palm.position.copy(point)
    root.worldToLocal(arm.palm.position).add(wrist)
    arm.solve(torso,1,0,0,null,.7)
   }
  }
  // climb holds how far each foot is above and ahead of the body's place on
  // the ladder, and the point on its side for the left hand.
  const climb=action?.climb
  if(railing){
   if(!pull?.shafts)railing.show(!!climb)
   if(climb){
    freeArm.visible=false
    railing.palm.position.copy(climb.rail)
    root.worldToLocal(railing.palm.position)
    railing.solve(torso,1,0,1,1)
   }
  }
  const crouch=smoothstep(bendDown,0,1)*(1-sit)*(1-kneel)
  const hemLift=sit+.62*crouch+.8*floor
  // Roll around the planted toes before solving the knee.
  const roll=.24*smoothstep(bendDown,.38,1)*(1-sit)*(1-kneel)
  const heelLift=.18*sin(roll)-.085*(1-cos(roll))
  const ankleAdvance=.18*(1-cos(roll))+.085*sin(roll)
  for(const limb of legs){
   const {foot,s,clearance}=limb
   // Linear ground contact followed by a smooth return arc.
   const u=(cycle+(s<0?.5:0))%1
   const stance=.565-.12*run
   const swingTime=clamp((u-stance)/(1-stance),0,1)
   const lateral=pull?.basket ? .085*pull.side*cos(PI*2*u):0
   const [above,before]=climb?climb.feet[s<0?0:1]:[0,0]
   const z=before+(pull?.basket?0:ankleAdvance+(stance*.5-u+advance(swingTime))*stride*pace)
   const swingRise=sin(PI*swingTime)**2*(.073+.09*run)*pace
   const rise=swingRise+heelLift+above
   foot.position.set(s*(.12-.026*pace)+lateral,.085+rise,z+.45*sit)
   foot.rotation.x=pull?.basket?0:roll+swingRise*(3.25*cos(PI*swingTime)+.62)
   // Roll over the toes, then extend the instep behind the shin.
   const fold=clamp(kneel+s*.07*sin(PI*kneel),0,1)
   if(fold){
    const angle=.9*smoothstep(fold,0,.42)+(instepAngle-.9)*smoothstep(fold,.35,1)
    const index=angle*(clearance.length-1)/instepAngle,k=Math.min(clearance.length-2,Math.floor(index))
    const height=T.MathUtils.lerp(clearance[k],clearance[k+1],index-k)
    foot.position.set(s*.12,height,T.MathUtils.lerp(z,-.34,fold))
    foot.rotation.x=angle
   }
   if(perch){
    foot.position.set(s*(.12+.035*floor),.085,ahead+(s<0?.02:-.02)*floor)
    foot.rotation.x=0
   }else if(floor){
    foot.position.set(s*(.12+.05*floor),.085+.1*sin(PI*floor)*(s<0?1:.4),T.MathUtils.lerp(z,s<0?.53:.6,floor))
    foot.rotation.x=0
   }
   // Solve the knee on the perpendicular bisector of the hip–ankle line.
   const dy=torso.position.y-foot.position.y,dz=(fold||floor||perch?foot.position.z:z)-torso.position.z
   const span=Math.hypot(dy,dz)
   const offset=Math.sqrt(Math.max(.001,.432**2-.25*span*span))/Math.max(.001,span)
   limb.kneeY=foot.position.y+.5*dy+dz*offset
   limb.kneeZ=torso.position.z+.5*dz+dy*offset
   if(fold){
    const plant=smoothstep(fold,.65,1)
    limb.kneeY=T.MathUtils.lerp(limb.kneeY,.105,plant)
    limb.kneeZ=T.MathUtils.lerp(limb.kneeZ,.096,plant)
   }
   limb.bent=climb?1:crouch
   limb.slope=(1-.42*crouch)*(1-sit)*(1-kneel)*(limb.kneeZ-torso.position.z)/Math.max(.22,torso.position.y-limb.kneeY)
   // The sitting leg bends its cloth like the kneeling one.
   limb.fold=floor||perch?Math.max(.001,floor):fold
   limb.rise=rise
   limb.z=z
  }
  drape(hemLift)
  for(const {foot,ankle,s,p,rest,leg,kneeY,kneeZ,fold,rise,z,bent} of legs){
   const hipY=torso.position.y,hipZ=torso.position.z
   const thighSlope=(kneeZ-hipZ)/Math.max(.22,hipY-kneeY)
   const shinSlope=(kneeZ-z)/Math.max(.22,kneeY-foot.position.y)
   // Keep the ankle inside the cuff as the foot rolls independently of the shin.
   const shinAngle=fold?Math.atan2(kneeZ-foot.position.z,kneeY-foot.position.y):Math.atan(shinSlope)
   const thighAngle=fold?Math.atan2(hipZ-kneeZ,hipY-kneeY):-Math.atan(thighSlope)
   const tilt=shinAngle-foot.rotation.x
   // Stool poses plant the feet ahead of the root even before the hips drop.
   // Follow those ankles from the first frame instead of blending from walking.
   const mix=perch?1:smoothstep(fold,0,.12)
   const follow=T.MathUtils.lerp((1-sit)*Math.max(pace,bent),1,mix)
   ankle.morphTargetInfluences[0]=follow*(cos(tilt)-1)
   ankle.morphTargetInfluences[1]=follow*sin(tilt)
   for(let i=0;i<p.count;i++){
    const j=i*3,t=clamp((rest[j+1]-.146)/.78,0,1),lower=1-t
    const bind=(rest[j+1]-.146)/.812
    const radial=rest[j+2]-s*.17*(1-bind)-.048*sin(PI*bind)
    // Keep the thigh straight from the hip to the knee. Only the knee
    // rings blend the two axes. Horizontal slices widen with leg tilt.
    const y=rest[j+1]+rise*lower+(hipY-.92)*t
    const joint=smoothstep(y,kneeY-.06,kneeY+.06)
    const centre=T.MathUtils.lerp(z+(y-foot.position.y)*shinSlope,hipZ+Math.max(0,hipY-y)*thighSlope,joint)
    const slope=T.MathUtils.lerp(shinSlope,-thighSlope,joint)
    const width=1+pace*(Math.hypot(1,slope)-1)*smoothstep(t,0,.22)
    p.setXYZ(i,rest[j]+(foot.position.x-s*.148)*lower+torso.position.x*t,
     y,centre+radial*width)
    if(bent){
     // Rotate each trouser ring across the bone so a deep bend keeps
     // its full thickness. The cuff starts 61 mm above the ankle.
     const along=clamp((rest[j+1]-.085)/.841,0,1)*2
     const angle=T.MathUtils.lerp(shinAngle,thighAngle,smoothstep(along,.67,1.33))
     const dy=along<1?foot.position.y-kneeY:hipY-kneeY
     const dz=along<1?z-kneeZ:hipZ-kneeZ
     const distance=Math.abs(along-1)
     p.setY(i,T.MathUtils.lerp(y,kneeY+distance*dy-radial*sin(angle),bent))
     p.setZ(i,T.MathUtils.lerp(p.getZ(i),kneeZ+distance*dz+radial*cos(angle),bent))
    }
    if(sit){
     // Round the knee along a quadratic arc. Keep each cloth ring
     // perpendicular to the seated leg, using the original bind radius.
     const u=2*t-1,bend=.32
     const blend=clamp((u+bend)/(2*bend),0,1)
     const thigh=u>bend?u:bend*blend*blend
     const shin=1+u-thigh
     const angle=Math.atan2(-.036-.349*blend,.38-.318*blend)
     const y=.146+.38*shin+.062*thigh-radial*sin(angle)
     const forward=.45-.036*shin-.385*thigh+radial*cos(angle)
     p.setXYZ(i,p.getX(i),T.MathUtils.lerp(p.getY(i),y,sit),T.MathUtils.lerp(p.getZ(i),forward,sit))
    }
    if(fold){
     // Round the bend along the two bones without flattening the cuff.
     const u=2*(rest[j+1]-.085)/.873-1,bend=.32
     const blend=clamp((u+bend)/(2*bend),0,1)
     const thigh=u>bend?u:bend*blend*blend,shin=1+u-thigh
     const angle=T.MathUtils.lerp(shinAngle,thighAngle,blend)
     const height=foot.position.y+(kneeY-foot.position.y)*shin+(hipY-kneeY)*thigh
     const forward=foot.position.z+(kneeZ-foot.position.z)*shin+(hipZ-kneeZ)*thigh
     // Compress the fabric where it rests on the floor or on the stool.
     const under=perch?(perch+.004)*floor*(1-smoothstep(forward,.13,.2)):.0005
     p.setY(i,T.MathUtils.lerp(p.getY(i),Math.max(under,height-radial*sin(angle)),mix))
     p.setZ(i,T.MathUtils.lerp(p.getZ(i),forward+radial*cos(angle),mix))
    }
    // Seated knees reach waist height but remain outside the shirt.
    tuck(p,i,sit+crouch+fold,1-sit*(1-smoothstep(t,.82,.98)))
   }
   p.needsUpdate=true
   leg.geometry.computeVertexNormals()
  }
 }
 return {update,reach,leanTo,handle,lend,fist,root,legs,grip,head,carry,bucket}
}
