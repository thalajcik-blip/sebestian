// Jointed hands for Šebestián while he sits or kneels: resting loosely, open,
// holding a sheet between the thumb and the fingers, or closed in a fist. One
// mesh for each hand, the poses of summer-hands.js are its morphs, so a hand
// closes without a jump. devotion.js leads them by `fingers` of an action.
import * as T from 'three'
import {glove} from './summer-hands.js'

const V=T.Vector3
// What `fingers` mixes in from 0 to 1, in this order. Loose is the resting shape.
const mixed=['card','rope','page']
// Which place of the hand meets the thing: towards the fingertips, towards the
// index finger and out of the palm, in metres from the wrist.
export const touch={page:[.094,.05,.0168],sheet:[.084,.037,.0128],fist:[.082,0,.027],knee:[.075,0,.012]}

export function softHands(player){
 const {geometry:{attributes:{color:c}},material}=player.fist,skin=new T.Color(0,0,0)
 for(let i=0;i<c.count;i++){skin.r+=c.getX(i)/c.count;skin.g+=c.getY(i)/c.count;skin.b+=c.getZ(i)/c.count}
 player.root.userData.lendPalms([-1,1].map(s=>{
  const m=glove(s,'loose',skin,material),others=mixed.map(name=>glove(s,name,skin,material).geometry)
  for(const key of ['position','normal'])m.geometry.morphAttributes[key]=others.map(g=>g.attributes[key])
  m.updateMorphTargets();m.castShadow=m.receiveShadow=true;m.frustumCulled=false
  return m
 }))
}
const x=new V(),y=new V(),z=new V(),p=new V(),frame=new T.Matrix4(),back=new T.Quaternion()
// Leads a wrist (0 the right one) so that the place `spot` of the hand lies at
// `at`. The fingers point along `along`, the index finger is on the side of
// `index`, all in the world. Writes into a point and a turn of his own frame.
export function lead(root,i,{at,along,index,spot},point,turn){
 const s=i?1:-1,[u,v,n]=spot
 y.copy(along).normalize().negate();z.copy(index).addScaledVector(y,-index.dot(y)).normalize();x.crossVectors(y,z)
 turn.setFromRotationMatrix(frame.makeBasis(x,y,z))
 p.set(-s*n,-u,v).applyQuaternion(turn).negate().add(at);root.updateWorldMatrix(true,false);root.worldToLocal(p)
 point[0]=p.x;point[1]=p.y;point[2]=p.z
 turn.premultiply(back.copy(root.quaternion).invert())
}
