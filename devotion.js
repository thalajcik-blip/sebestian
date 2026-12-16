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

export function devotionalPose(root,torso,hatArm,sleeve,grip,staff,left,head){
 const hat=hatArm.getObjectByName('hat')
 const open=hatArm.getObjectByName('hand-1')
 const right=openArm(root,-1,hatArm.getObjectByName('sleeve-1'),open)
 const fingers=right.palm.children[0]
 const forehead=new V(),tip=new V()
 const brim=new T.Group(),felt=hat.clone()
 felt.position.set(.28,-.545,-.153)
 brim.add(felt);root.add(brim)
 const local=new V(),centre=new V(),rotation=new Q(),pose=new T.Euler()
 const floorRotation=new Q()
 const shaft=new V(.08,-.824,.258).normalize()
 // Lay the crook flat as well as the shaft.
 const normal=new V().crossVectors(new V(0,0,1),shaft).normalize()
 const floorBasis=new T.Matrix4().makeBasis(new V().crossVectors(normal,shaft).negate(),normal,shaft.clone().negate())
 floorRotation.setFromRotationMatrix(floorBasis).invert()
 const pack=torso.getObjectByName('pack')
 const carrier=new T.Group(),bag=pack.clone()
 bag.position.set(0,-1.25,.252)
 carrier.add(bag);root.add(carrier)
 const caneRest=new Q().setFromUnitVectors(shaft,new V(0,-.976,.218).normalize())
 function musician({bench,instrument,store,sit,take,lift,extension,handKey,press}){
  // Anchor the pack and cane in the bench frame while the hips slide back.
  const seat=(x,y,z)=>root.worldToLocal(local.set(bench.x+x,y,bench.z+z))
  carrier.position.set(0,.33,-.252).applyQuaternion(torso.quaternion).add(torso.position)
   .lerp(seat(.064,.84,-.58),store)
  carrier.position.y+=.105*sin(PI*store)
  carrier.quaternion.copy(torso.quaternion).slerp(rotation.identity(),store)
  staff.position.lerp(seat(.25,.862,-.27),store)
  staff.quaternion.slerp(caneRest,store)
  // Put the hat on to free the button hand.
  brim.position.set(-.071,-.879,.043).applyQuaternion(hatArm.quaternion).add(hatArm.position)
   .applyQuaternion(torso.quaternion).add(torso.position)
  centre.set(0,.248,.041).applyQuaternion(head.quaternion).add(head.position)
   .applyQuaternion(torso.quaternion).add(torso.position)
  brim.position.lerp(centre,store)
  brim.position.x-=.22*sin(PI*store)
  brim.position.y+=.205*sin(PI*store)
  rotation.multiplyQuaternions(torso.quaternion,head.quaternion)
   .multiply(hatOnHead)
  brim.quaternion.multiplyQuaternions(torso.quaternion,hatArm.quaternion).slerp(rotation,store)
  fingers.morphTargetInfluences[0]=0
  const keys=root.worldToLocal(instrument.localToWorld(local.set(-.113,.052+.023*handKey,.105-.006*press)))
  // Sweep around the shoulder on the way from the brim to the lap.
  const releaseHat=smoothstep(sit,.38,1)
  const releaseCane=smoothstep(sit,.44,1)
  right.palm.position.set(.006,.176,.007).applyQuaternion(brim.quaternion).add(brim.position)
   .lerp(centre.set(-.29,.698,.29),releaseHat).lerp(keys,take)
  right.palm.position.z+=.265*sin(PI*releaseHat)
  right.palm.position.y+=.054*sin(PI*take)
  right.solve(torso,0,0,1,sit)
  const bass=root.worldToLocal(instrument.localToWorld(local.set(.152+extension,.15,.035)))
  left.palm.position.copy(staff.position).lerp(centre.set(.21,.666,.33),releaseCane)
   .lerp(bass,smoothstep(lift,.08,.8))
  left.palm.position.z+=.13*sin(PI*releaseCane)
  left.solve(torso,0,0,1,sit)
 }
 const hatOnHead=new Q().setFromEuler(new T.Euler(0,-PI/2,PI/2))
 return action=>{
  const on=!!action
  left.show(on);right.show(on);brim.visible=on
  hatArm.visible=sleeve.visible=grip.visible=!on
  const equipped=root.userData.booksPacked!==false
  carrier.visible=equipped&&!!action?.music
  pack.visible=equipped&&!carrier.visible
  if(!on)return
  if(action.music)return musician(action)
  const {place,release,sign,join}=action
  const touch=smoothstep(sign,.39,.73)*(1-smoothstep(sign,1.08,1.42))
  fingers.morphTargetInfluences[0]=smoothstep(sign,-.22,.42)*(1-join)
  brim.position.set(-.071,-.879,.043).applyQuaternion(hatArm.quaternion).add(hatArm.position)
  brim.position.applyQuaternion(torso.quaternion).add(torso.position).lerp(local.set(-.34,.018,.54),place)
  // Keep the hat within reach until the shoulders have lowered.
  brim.position.y+=.19*sin(PI*place)
  brim.quaternion.multiplyQuaternions(torso.quaternion,hatArm.quaternion)
   .slerp(rotation.setFromEuler(pose.set(0,-PI/2,PI/2,'XYZ')),place)
  staff.position.lerp(local.set(.41,.026,.415),place)
  staff.position.y+=.105*sin(PI*place)
  staff.quaternion.slerp(floorRotation,place)
  for(const [side,arm] of [[-1,right],[1,left]]){
   const {palm}=arm
   if(side<0){
    palm.position.set(.006,.259,.007).applyQuaternion(brim.quaternion).add(brim.position)
    palm.quaternion.copy(brim.quaternion)
   }else{
    palm.position.copy(staff.position)
    palm.position.y+=.031*place
   }
   if(side<0)palm.position.y+=.076*place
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
   arm.solve(torso,0,1-release,1-clasp)
  }
 }
}
