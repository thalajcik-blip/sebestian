// Verunka's jointed hands. Loose hands go where her arms point, as those of the
// other children do. A hand that holds something is led by its grip instead: a
// point of the thing, how the fingers and the palm lie there and which place of
// the hand touches it. The arm then reaches for the wrist.
import * as T from 'three'
import {glove} from './summer-hands.js'

const {min,PI}=Math,{lerp}=T.MathUtils,V=T.Vector3
// A child's hand beside the one of an adult, and from the wrist to the palm.
const size=.77,palm=.051
const shapes=['loose','card','sheet','show','book','quill','pray']
// Where a hand touches what it holds, along the fingers, to the index finger and
// out of the palm, in metres of an adult hand.
export const touch={leaf:[.05,.012,.0088],sheet:[.094,.05,.0168],show:[.082,.0415,.03],book:[.066,.0,.01],quill:[.106,.029,.056],top:[.06,0,.016],palms:[.075,0,.0238]}
// The upper shaft of a quill, seen from the hand: back over the knuckle.
const shaft=[-.78,.42,-.46]
// They live in the bed, a group that is only lifted, so `scene` may have a place.
export function palms(scene,bust,material,skin){
 const list=[-1,1].map(s=>{
  const shoulder=bust.children.find(o=>o.position.y===94&&Math.sign(o.position.x)===s),elbow=shoulder.children.find(o=>o.isGroup),arm=elbow.children[0]
  // The simple hand below the cuff makes room for the jointed one.
  const g=arm.geometry=arm.geometry.clone(),p=g.attributes.position,old=g.index?.array??Uint32Array.from({length:p.count},(_,i)=>i),left=[]
  for(let i=0;i<old.length;i+=3)if(![0,1,2].every(k=>p.getY(old[i+k])>19.4))left.push(old[i],old[i+1],old[i+2])
  g.setIndex(left)
  const root=new T.Group(),hands={};scene.add(root);root.scale.setScalar(size)
  for(const name of shapes){const o=hands[name]=glove(s,name,skin,material);o.visible=name==='loose';root.add(o)}
  return {s,elbow,root,hands,grip:null,was:null,since:1,at:new V(),from:new V(),turn:new T.Quaternion(),before:new T.Quaternion(),goal:new V(),want:new T.Quaternion(),short:-1,toward:new V()}
 })
 const x=new V(),y=new V(),z=new V(),e=new V(),dir=new V(),m=new T.Matrix4(),n=new T.Matrix4(),q=new T.Quaternion()
 // Fingers along `a`, the back of the hand to `b`.
 function facing(o,a,b){
  y.copy(a).normalize().negate();x.copy(b).addScaledVector(y,-b.dot(y)).normalize().multiplyScalar(o.s);z.crossVectors(x,y)
  o.want.setFromRotationMatrix(m.makeBasis(x,y,z))
 }
 const local=(o,[u,v,w],out)=>out.set(-o.s*w,-u,v)
 // The quill lies in the hand along `up`, the fingers point as near to `a` as it lets them.
 function writing(o,up,a){
  const d=local(o,shaft,new V()).normalize(),h=new V(0,-1,0).addScaledVector(d,d.y).normalize();n.makeBasis(d,h,new V().crossVectors(d,h))
  x.copy(up).normalize();y.copy(a).addScaledVector(x,-a.dot(x)).normalize();m.makeBasis(x,y,z.crossVectors(x,y)).multiply(n.transpose());o.want.setFromRotationMatrix(m)
 }
 const reach=[new V(),new V()]
 return {
  list,
  // For the right hand (0) or the left one (1): {shape,at,along,back|up,touch} in
  // the world, or a function that gives it anew in each frame. null lets go.
  hold(i,grip,seconds=.35){const o=list[i];if(o.grip===grip)return;o.grip=grip;o.since=0;o.lasts=seconds},
  get holds(){return list.map(o=>!!o.grip)},
  // Before the arms are posed: where each of them should point. `points` are the
  // palms of loose hands.
  aim(points,dt){
   return list.map((o,i)=>{
    const g=typeof o.grip==='function'?o.grip():o.grip;o.now=g
    if(o.since<1){if(!o.since){o.from.copy(o.at);o.before.copy(o.turn)}o.since=min(1,o.since+dt/(o.lasts??.35))}
    if(!g)o.goal.copy(points[i]);else{
     if(g.up)writing(o,g.up,g.along);else facing(o,g.along,g.back)
     o.goal.copy(local(o,g.touch,e).multiplyScalar(size).applyQuaternion(o.want)).negate().add(g.at)
     o.elbow.getWorldPosition(e);dir.subVectors(o.goal,e).normalize();o.goal.addScaledVector(dir,palm)
    }
    const f=o.since*o.since*(3-2*o.since);reach[i].copy(o.goal);if(f<1&&(g||o.was)){reach[i].lerpVectors(o.from,o.goal,f);reach[i].y+=(g?.arc??0)*Math.sin(PI*f)}
    o.f=f;return reach[i]
   })
  },
  // After the arms: the hands themselves. `backs` are those of loose hands.
  place(backs){
   list.forEach((o,i)=>{
    const g=o.now;o.elbow.updateWorldMatrix(true,false);o.elbow.getWorldPosition(e);o.at.copy(reach[i])
    y.setFromMatrixColumn(o.elbow.matrixWorld,1).normalize();dir.copy(y)
    if(!g)facing(o,dir,z.set(...backs[i]).clone())
    o.turn.copy(o.want);if(o.f<1)o.turn.slerp(o.before,1-o.f)
    const name=g&&o.f>.6?g.shape:!g&&o.f<.4&&o.was?o.was:'loose';if(o.f>=1)o.was=g?.shape??null
    for(const k of shapes)o.hands[k].visible=k===name
    // The wrist sits on the end of the forearm, however far that could reach.
    const len=e.distanceTo(o.at);o.root.position.copy(e).addScaledVector(dir,min(len,24.5*.0113)-palm)
    // It never leaves the sleeve: only the last bit is made up here, she leans
    // over for the rest, as far as `short` says.
    if(g&&o.f>=1){
     dir.copy(local(o,g.touch,e).multiplyScalar(size).applyQuaternion(o.want)).negate().add(g.at).sub(o.root.position)
     o.root.position.add(dir.clampLength(0,.014))
    }
    o.elbow.parent.getWorldPosition(e);o.toward.subVectors(o.at,e)
    o.short=g?o.toward.length()-(o.elbow.position.length()+24.1)*.0113:-1;o.toward.setY(0).normalize()
    if(g?.contact)g.contact.copy(o.root.position).add(local(o,g.touch,e).multiplyScalar(size).applyQuaternion(o.turn))
    o.root.position.sub(scene.position);o.root.quaternion.copy(o.turn)
   })
  }
 }
}
