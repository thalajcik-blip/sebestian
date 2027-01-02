import {belowGrip,tipRadius} from './staff.js'
import {openArm} from './open-arm.js?seam'
import * as T from 'three'
const V=T.Vector3,Q=T.Quaternion
const {smoothstep}=T.MathUtils
const {PI,sin}=Math

// Coordinates in the traveller's chest frame, independent of world heading,
// location and posture. He faces +Z, so +X is his left. Targets are palm centres.
const cross=[
 [0,-.17,.22,.37,1.9],
 [.73,0,.735,.386,4.43],[1.08,0,.735,.386,4.43],
 [1.66,0,.124,.196,2.04],[1.87,0,.124,.196,2.04],
 [2.47,.164,.452,.209,2.9],[2.68,.164,.452,.209,2.9],
 [3.29,-.164,.452,.209,2.9],[3.5,-.164,.452,.209,2.9],
 [4.08,-.032,.362,.355,PI]
]
export const crossDuration=cross.at(-1)[0]
export function signOfCross(seconds,centre){
 let i=1
 while(i<cross.length-1&&seconds>cross[i][0])i++
 const a=cross[i-1],b=cross[i],u=smoothstep(seconds,a[0],b[0])
 const arc=i%2?4*u*(1-u):0
 centre.set(a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,
  a[3]+(b[3]-a[3])*u+arc*(i===7?.118:i===3?.128:.066))
 // Turn the fingertips inward for the two shoulder touches.
 return [a[4]+(b[4]-a[4])*u,-.88*(smoothstep(seconds,1.88,2.47)-smoothstep(seconds,2.68,3.29))]
}

export function devotionalPose(root,torso,hatArm,sleeve,grip,staff,left,head,young=false){
 const hat=hatArm.getObjectByName('hat')
 const open=hatArm.getObjectByName('hand-1')
 const right=openArm(root,-1,hatArm.getObjectByName('sleeve-1'),open)
 const fingers=right.palm.children[0]
 const forehead=new V(),tip=new V()
 // One physical hat. Outside prayer the head owns it, including during
 // camera cuts, dialogue gestures and seated accordion performance.
 const brim=new T.Group()
 const worn=new V(0,.224,.041)
 const hatOnHead=new Q().setFromEuler(new T.Euler(0,-PI/2,PI/2))
 hat.position.set(.28,-.545,-.153)
 brim.add(hat)
 function wear(){
  head.add(brim)
  brim.position.copy(worn)
  brim.quaternion.copy(hatOnHead)
 }
 wear()
 const home=new V(),edge=new V()
 function relaxedHand(){
  return home.set(-.065,-.728,.05).applyQuaternion(hatArm.quaternion).add(hatArm.position)
   .applyQuaternion(torso.quaternion).add(torso.position)
 }
 function lowerHat(phase){
  if(brim.parent!==root)root.add(brim)
  // Lift clear of the crown before bringing the brim past the right ear.
  const lift=smoothstep(phase,.63,.94)
  const sweep=smoothstep(phase,.82,1.53)
  const down=smoothstep(phase,1.13,2.18)
  brim.position.copy(worn).applyQuaternion(head.quaternion).add(head.position)
   .applyQuaternion(torso.quaternion).add(torso.position)
  brim.position.y+=.15*lift
  brim.position.x-=.36*sweep
  brim.position.z+=.14*sweep
  brim.position.lerp(local.set(-.34,.018,.54),down)
  brim.quaternion.multiplyQuaternions(torso.quaternion,head.quaternion)
   .multiply(hatOnHead).slerp(hatOnHead,lift)
  brim.rotateZ(-.22*sin(PI*sweep))
  brim.rotateX(-1.5*down)
  // Approach the edge from the side. The hand stays on this point until
  // the felt rests on the floor, then the path reverses on standing.
  const take=smoothstep(phase,.04,.62)
  edge.set(.018,-.046,.174).applyQuaternion(brim.quaternion).add(brim.position)
  edge.y+=.036*down
  edge.lerp(relaxedHand(),1-take)
  edge.x-=.104*sin(PI*take)
  edge.z+=.22*sin(PI*take)
 }
 const up=new V(0,1,0)
 const local=new V(),centre=new V(),rotation=new Q(),pose=new T.Euler()
 const floorRotation=new Q().setFromAxisAngle(new V(1,0,0),-PI/2)
 const pack=torso.getObjectByName('pack')
 const carrier=new T.Group(),bag=pack.clone()
 bag.position.set(0,-1.25,.252)
 carrier.add(bag);root.add(carrier)
 const caneRest=new Q().setFromAxisAngle(new V(1,0,0),-.22)
 const parkedHeight=tipRadius+belowGrip*Math.cos(.22)
 function keepTipAboveGround(){
  const clearance=tipRadius+local.set(0,belowGrip,0).applyQuaternion(staff.quaternion).y
  staff.position.y=Math.max(clearance,staff.position.y)
 }
 function musician({bench,instrument,store,sit,take,lift,extension,handKey,press}){
  // Anchor the pack and cane in the bench frame while the hips slide back.
  const seat=(x,y,z)=>root.worldToLocal(local.set(bench.x+x,y,bench.z+z))
  carrier.position.set(0,.33,-.252).applyQuaternion(torso.quaternion).add(torso.position)
   .lerp(seat(.064,.84,-.58),store)
  carrier.position.y+=.105*sin(PI*store)
  carrier.quaternion.copy(torso.quaternion).slerp(rotation.identity(),store)
  staff.position.lerp(seat(.25,parkedHeight,-.27),store)
  staff.quaternion.slerp(caneRest,store)
  keepTipAboveGround()
  fingers.morphTargetInfluences[0]=0
  const keys=root.worldToLocal(instrument.localToWorld(local.set(-.113,.052+.023*handKey,.105-.006*press)))
  const releaseCane=smoothstep(sit,.44,1)
  right.palm.position.copy(relaxedHand()).lerp(centre.set(-.29,.698,.29),sit).lerp(keys,take)
  right.palm.position.z+=.105*sin(PI*sit)
  right.palm.position.y+=.054*sin(PI*take)
  right.solve(torso,0,0,1,sit)
  const bass=root.worldToLocal(instrument.localToWorld(local.set(.152+extension,.15,.035)))
  left.palm.position.copy(staff.position).lerp(centre.set(.21,.666,.33),releaseCane)
   .lerp(bass,smoothstep(lift,.08,.8))
  left.palm.position.z+=.13*sin(PI*releaseCane)
  left.solve(torso,0,0,1,sit)
 }
 // Jointed hands from soft-hands.js in place of the open ones, for an action
 // with `fingers`: how far each of its hands takes on each of the poses.
 const lent=[]
 root.userData.lendPalms=hands=>hands.forEach((m,i)=>{lent[i]=m;m.visible=false;root.add(m)})
 return action=>{
  const on=!!action
  left.show(on);right.show(on)
  for(const [i,arm] of [right,left].entries()){
   const soft=on&&!!lent[i]&&!!action.fingers
   arm.palm.children[0].visible=!soft;if(lent[i])lent[i].visible=soft
  }
  if(!action?.prayer&&brim.parent!==head)wear()
  // In Brno the hat stays lying by the column.
  brim.visible=!root.userData.hatless
  hatArm.visible=sleeve.visible=grip.visible=!on
  const equipped=root.userData.booksPacked!==false
  carrier.visible=equipped&&!!(action?.music||action?.basket||action?.case)
  pack.visible=equipped&&!carrier.visible
  if(!on)return
  if(action.basket){
   carrier.position.copy(root.worldToLocal(local.set(2.46,.39,4.52)))
   carrier.quaternion.identity()
   staff.position.copy(root.worldToLocal(local.set(2.55,parkedHeight,4.75)))
   staff.quaternion.copy(caneRest)
   fingers.morphTargetInfluences[0]=0
   for(const [arm,s] of [[left,1],[right,-1]]){
    arm.palm.position.set(s*.315,action.height+.01,.515)
    arm.solve(torso,0,0,1,1)
   }
   return
  }
  if(action.music)return musician(action)
  const {place,release,sign,join}=action
  const touch=smoothstep(sign,.39,.73)*(1-smoothstep(sign,1.08,1.42))
  fingers.morphTargetInfluences[0]=smoothstep(sign,-.22,.42)*(1-join)*(action.perch?1-action.rest:1)
  lowerHat(action.phase)
  // Leave room for the longer shaft between the kneeling mat and the altar.
  staff.position.lerp(local.set(.41,tipRadius,.105),place)
  staff.quaternion.slerp(floorRotation,place)
  staff.position.y+=.105*sin(PI*place)
  // For a moment it may go over to the other hand, by metres in his own frame.
  if(action.cane)staff.position.add(local.set(...action.cane))
  keepTipAboveGround()
  for(const [side,arm] of [[-1,right],[1,left]]){
   const {palm}=arm
   const freeHand=young&&side>0
   if(side<0){
    palm.position.copy(edge)
    palm.quaternion.copy(brim.quaternion)
   }else if(freeHand){
    // Without a cane the hand hangs from the moving shoulder. Keep it
    // outside the knee and bring it forward as he bows to lift the hat.
    const bend=action.kneel
    palm.position.set(.207,.535,.113).applyQuaternion(torso.quaternion).add(torso.position)
    palm.position.add(local.set(.068+.045*bend,-.699+.164*bend,.048+.169*bend))
   }else{
    palm.position.copy(staff.position)
    palm.position.y+=.031*place
   }
   let pitch=PI,roll=0
   if(side<0)[pitch,roll]=signOfCross(sign,centre)
   else centre.set(.032+.05*(1-join),.212+.15*join,.289+.066*join)
   pitch-=.38*join
   rotation.setFromEuler(pose.set(-pitch,0,roll,'ZXY')).premultiply(torso.quaternion)
   centre.applyQuaternion(torso.quaternion).add(torso.position)
   const clasp=side>0?join*smoothstep(release,.36,1):1
   centre.add(local.set(0,.066*clasp,0).applyQuaternion(rotation))
   if(side<0&&touch){
    // Anchor the pinched fingertips to the moving forehead, not the wrist.
    forehead.set(0,.206,.181).applyQuaternion(head.quaternion).add(head.position)
    forehead.applyQuaternion(torso.quaternion).add(torso.position)
    tip.set(.006,-.138,.021).applyQuaternion(rotation)
    centre.lerp(forehead.sub(tip),touch)
    centre.z+=.033*4*touch*(1-touch)
   }
   palm.position.lerp(centre,release)
   palm.position.y+=.105*sin(PI*release)
   if(side>0)palm.quaternion.copy(rotation)
   else palm.quaternion.slerp(rotation,release)
   arm.solve(torso,0,freeHand?1:1-release,side<0?1-release:1-clasp)
  }
  // Kneeling with the accordion: the case stands beside him and both hands
  // hold the instrument in front of his chest, or rest while he talks.
  if(action.case){carrier.position.copy(action.case);carrier.quaternion.setFromAxisAngle(up,PI+.4)}
  // Hands at rest on two points of his own frame, such as his knees.
  if(action.hands){
   for(const [arm,point] of [[right,action.hands[0]],[left,action.hands[1]]]){
    // A seated hand can specify its wrist and palm rotation independently
    // of the elbow. Ease back to the forearm grip when lifting a sheet.
    const turn=action.wrists?.[arm===right?0:1]
    arm.palm.position.lerp(local.set(...point),action.rest)
    arm.palm.quaternion.slerp(turn||rotation.identity(),action.rest)
    const hold=turn?1-action.rest*(1-(action.gripWeight||0)):1
    const clearance=turn?(arm===left?action.doorClearance||0:action.brace||0):null
    arm.solve(torso,0,0,hold,1,0,false,clearance)
   }
  }
  if(action.fingers)for(const [i,arm] of [right,left].entries())if(lent[i]){
   lent[i].position.copy(arm.palm.position);lent[i].quaternion.copy(arm.palm.quaternion)
   lent[i].morphTargetInfluences.forEach((_,j,all)=>{all[j]=action.fingers[i][j]??0})
  }
  if(!action.instrument)return
  fingers.morphTargetInfluences[0]=0
  const {instrument,extension,handKey,press}=action
  for(const [arm,point] of [[right,local.set(-.113,.052+.023*handKey,.105-.006*press)],[left,centre.set(.152+extension,.15,.035)]]){
   arm.palm.position.copy(root.worldToLocal(instrument.localToWorld(point)))
   arm.palm.quaternion.identity()
   arm.solve(torso,0,0,1,1)
  }
 }
}
