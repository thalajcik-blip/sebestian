import {openArm} from './open-arm.js?reach'
import {devotionalPose} from './devotion.js?catch'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const {PI,sin,cos}=Math
const {smoothstep,clamp}=T.MathUtils
// Zero endpoint velocity for the forward advance in world space.
const advance=t=>t*t*(3-2*t)
const V=T.Vector3
export async function walker(scene,contact,onProgress){
 const {scene:model}=await new GLTFLoader().loadAsync('kubinek.glb?portrait',onProgress)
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
 const devotion=devotionalPose(root,torso,hatArm,sleeve,grip,plantedGrip,right,head)
 // A close-up can stage the body by the prop without moving the navigation
 // capsule through the scenery. Targets are world-space grip centres.
 const handling=openArm(root,-1,hatArm.getObjectByName('sleeve-1'),grip.getObjectByName('hand1'),true)
 handling.show(false)
 const staged={origin:new V(),target:new V()}
 let pending=false,originalYaw=null
 function reach(origin,target,bend=0,roll=0,heading=-PI/2){
  staged.origin.copy(origin);staged.target.copy(target)
  Object.assign(staged,{bend,roll,heading})
  pending=true
 }
 const target=new V()
 const shaft=new V(.08,-.824,.258),length=shaft.length()
 const axis=shaft.clone().normalize(),tip=new V(),plant=new V(),direction=new V()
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
 // The shaft pivots under the palm. Solve to the handle first, then
 // locate the cuff on the forearm independently of the shaft tilt.
 function caneArm(rest){
  shoulder.set(.207,.535,.113).applyQuaternion(torso.quaternion).add(torso.position)
  line.subVectors(grip.position,shoulder)
  const d=Math.max(.001,line.length())
  line.divideScalar(d)
  const along=(d*d+.277**2-.34**2)/(2*d)
  down.set(.21-.08*rest,0,-1)
  down.addScaledVector(line,-down.dot(line)).normalize()
  elbow.copy(shoulder).addScaledVector(line,along)
   .addScaledVector(down,Math.sqrt(Math.max(0,.277**2-along**2)))
  palm.setFromUnitVectors(up,line.subVectors(elbow,grip.position).normalize())
  grip.quaternion.copy(palm).slerp(restingPalm,rest)
  wrist.set(0,.085,.009).applyQuaternion(grip.quaternion).add(grip.position)
  sleeveFrames()
 }
 function sleevePoint(i){
  const [t,x,y,z]=rings[i]
  sectionQ.copy(lowerQ).slerp(upperQ,smoothstep(t,.34,.66))
  radial.set(x,y,z).applyQuaternion(sectionQ)
  if(t<.5)section.lerpVectors(wrist,elbow,t*2)
  else section.lerpVectors(elbow,shoulder,t*2-1)
  return section.add(radial)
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
  direction.set(.205,.84,.105).sub(tip).setLength(length).add(tip)
  plantedGrip.position.lerp(direction,reach)
  plantedGrip.quaternion.setFromUnitVectors(axis,direction.subVectors(tip,plantedGrip.position).normalize())
 }
 let planted=false,caneRun=0
 const restingPalm=new T.Quaternion().setFromEuler(new T.Euler(-.595,0,.048))
 const restSleeve=new Float32Array(neutral.length)
 function support(u,stride,load,run,pull,rest){
  const recovery=clamp((u-.54)/.46,0,1)
  const lift=sin(PI*recovery)**2
  const reach=.35+pace*(.20+stride*(advance(recovery)-u))
  tip.set(.355+.022*lift,.016+.084*lift*pace+.15*run,reach)
  tip.lerp(direction.set(.278,.016,.464),rest)
  // Hold the ferrule in world space. Release early on a sharp turn or stop.
  if(u<.54 && pace>.78 && run<.05){
   if(!planted)plant.copy(root.localToWorld(tip.clone()))
   const fixed=root.worldToLocal(direction.copy(plant))
   planted=fixed.distanceToSquared(tip)<.026
   if(planted)tip.copy(fixed)
  }else planted=false
  // Solve the palm height on the fixed-length shaft, then bend the sleeve
  // between the moving shoulder and the cuff attached to the hand.
  const x=T.MathUtils.lerp(.282+.015*load,.275,rest)
  const z=T.MathUtils.lerp(.314+.42*(tip.z-.28)-.028*load,.43,rest)
  const height=Math.sqrt(length*length-(tip.x-x)**2-(tip.z-z)**2)
  grip.position.set(x,tip.y+height,z)
  grip.quaternion.setFromUnitVectors(axis,direction.subVectors(tip,grip.position).normalize())
  plantedGrip.position.copy(grip.position)
  plantedGrip.quaternion.copy(grip.quaternion)
  grip.quaternion.slerp(restingPalm,rest)
  devotion(pull?.prayer||pull?.music||pull?.basket?pull:null)
  if(pull?.prayer||pull?.music||pull?.basket)return
  if(pull?.shake&&pull.reach>0)return brace(pull)
  if(!pull){
   caneArm(rest)
   for(let i=0;i<arm.count;i++)sleevePoint(i).toArray(arm.array,i*3)
   arm.needsUpdate=true
   sleeve.geometry.computeVertexNormals()
   return
  }
  if(rest>0){
   caneArm(rest)
   grip.quaternion.copy(plantedGrip.quaternion).slerp(restingPalm,rest)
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
   if(crank)ordinary.lerp(sleevePoint(i),crank)
   arm.setXYZ(i,ordinary.x,ordinary.y+.08*sin(PI*crank)*crank*w,ordinary.z)
  }
  arm.needsUpdate=true
  sleeve.geometry.computeVertexNormals()
 }
 const directionQuat=new T.Quaternion()
 const legs=[-1,1].map(s=>{
  const foot=joint(root,s*.148,.085,s*.17,'foot'+s)
  const leg=model.getObjectByName('leg'+s)
  root.add(leg);leg.castShadow=leg.receiveShadow=true
  const p=leg.geometry.attributes.position,rest=p.array.slice()
  p.setUsage(T.DynamicDrawUsage)
  return {foot,s,p,rest,leg}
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
  const kneel=pull?.kneel||0
  if(pull?.prayer)root.position.y=.05*smoothstep(pull.phase,0,.52)
  clock+=dt
  const sit=pull?.sit||0
  const dist=pull?.music&&sit?0:delta.length(),speed=dist/Math.max(.001,dt)
  if(pull||dist>.0001){
   const aim=pull?.facing||pull?.grip
   const facing=pull?.heading??(pull?Math.atan2(aim.x-pos.x,aim.z-pos.z)-.39:Math.atan2(delta.x,delta.z))
   const diff=facing-root.rotation.y
   root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-16*dt))
  }
  const run=T.MathUtils.smoothstep(speed,1.8,3.7)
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
  const load=pace*(1-run)*smoothstep(canePhase,0,.16)*(1-smoothstep(canePhase,.29,.54))
  const swing=cos(phase-.24)*pace,shift=sin(phase-.16)*pace
  const drop=(.026+.036*run)*pace*cos(phase-.13)**2+.017*load
  const bendDown=action?.bend??pull?.bend??0
  const supportWeight=rest*(1-(pull?.reach||pull?.kneel||0))
  const lean=.94*bendDown+.115+.037*pace+.038*load+.024*run+.093*supportWeight
  torso.position.set(.026*shift+.022*load,.92-drop-.29*bendDown+.003*sin(clock*2.35),0)
  torso.rotation.set(lean,-.06*swing,-.033*shift-.082*load)
  if(pull?.basket)torso.rotation.z-=.06*pull.side
  head.rotation.set(.017*sin(clock*1.7)-lean*.63,.043*swing+.027*sin(clock*.9),-.5*torso.rotation.z)
  if(pull?.basket){head.rotation.x-=.33;head.rotation.y+=.4*pull.look}
  hatArm.rotation.x=-lean-(.24+.11*run)*swing
  if(pull?.prayer){
   torso.position.y-=.405*kneel+.087*pull.lean
   torso.rotation.x+=.81*pull.lean+.12*pull.bow+.16*sin(PI*kneel)
   head.rotation.x+=.35*pull.bow+.065*kneel
   hatArm.rotation.x=-torso.rotation.x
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
  // Carry the cane higher progressively as the step length increases.
  caneRun+=(run-caneRun)*(1-Math.exp(-dt*10))
  support(canePhase,1.14+.59*caneRun,load,caneRun,pull,rest)
  if(action){
   hatArm.visible=false
   const palm=handling.palm
   palm.position.copy(action.target)
   root.worldToLocal(palm.position)
   head.rotation.x+=clamp((1.45-palm.position.y)*.37-.24*bendDown,-.22,.39)
   handling.solve(torso,1,0,1,1)
   palm.rotateY(action.roll)
  }
  for(const {foot,s,p,rest,leg} of legs){
   // Linear ground contact followed by a smooth return arc.
   const u=(cycle+(s<0?.5:0))%1
   const stance=.565-.12*run
   const swingTime=clamp((u-stance)/(1-stance),0,1)
   const lateral=pull?.basket ? .085*pull.side*cos(PI*2*u):0
   const z=pull?.basket?0:(stance*.5-u+advance(swingTime))*stride*pace
   const rise=sin(PI*swingTime)**2*(.073+.09*run)*pace
   foot.position.set(s*(.12-.026*pace)+lateral,.085+rise,z+.45*sit)
   foot.rotation.x=pull?.basket?0:rise*(3.25*cos(PI*swingTime)+.62)
   // Fold the shin back along the floor and roll the toes under the ankle.
   const fold=clamp(kneel+(s*.13)*sin(PI*kneel),0,1)
   if(fold){
    foot.position.lerp(direction.set(s*.135,.228,-.34),fold)
    foot.rotation.x+=1.17*fold
   }
   const knee=.5*z+Math.sqrt(Math.max(.003,.435**2-((.85-drop-.29*bendDown-rise)**2+z*z)*.25))
   for(let i=0;i<p.count;i++){
    const j=i*3,t=T.MathUtils.clamp((rest[j+1]-.146)/.78,0,1)
    const lower=1-t
    const bend=1-Math.sqrt((2*t-1)**2+.013)
    p.setXYZ(i,rest[j]+(foot.position.x-s*.148)*lower+torso.position.x*t,
     rest[j+1]+rise*lower+(torso.position.y-.92)*t,
     rest[j+2]+torso.position.z*t-s*.17*(1-(rest[j+1]-.146)/.812)-.048*sin(PI*t)+z*lower+(knee-.5*z)*bend)
    if(sit){
     const shin=clamp(t*2,0,1),thigh=Math.max(0,2*t-1)
     const depth=rest[j+2]-s*.17*(1-t)-.048*sin(PI*t)
     const angle=-1.52*smoothstep(t,.38,.62)
     const y=.146+.38*shin+.062*thigh-depth*sin(angle)
     const forward=.45-.036*shin-.385*thigh+depth*cos(angle)
     p.setXYZ(i,p.getX(i),T.MathUtils.lerp(p.getY(i),y,sit),T.MathUtils.lerp(p.getZ(i),forward,sit))
    }
    if(fold){
     const shin=clamp(t*2,0,1),thigh=Math.max(0,2*t-1)
     const depth=rest[j+2]-s*.17*(1-t)-.048*sin(PI*t)
     const angle=1.38-1.62*smoothstep(t,.38,.62)
     const y=.229-.137*shin+.423*thigh-depth*sin(angle)
     const forward=-.284+.389*shin-.105*thigh+depth*cos(angle)
     p.setXYZ(i,T.MathUtils.lerp(p.getX(i),rest[j]-.013*s*lower,fold),
      T.MathUtils.lerp(p.getY(i),y,fold),T.MathUtils.lerp(p.getZ(i),forward,fold))
    }
   }
   p.needsUpdate=true
   leg.geometry.computeVertexNormals()
  }
 }
 return {update,reach,root,legs,grip,head}
}
