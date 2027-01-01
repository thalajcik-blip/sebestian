import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One-row button accordion. Both ends stand on the seat, with the
// bellows opening slightly wider at the top than at the base.
export function accordion(add,bench){
 const root=new T.Group(),keys=[]
 let batches=[[],[],[]]
 function finish(){
  const group=new T.Group()
  root.add(group)
  for(const [i,parts] of batches.entries()){
   if(!parts.length)continue
   const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:i===1?.54:.025,roughness:[.49,.37,.87][i]})
   const mesh=add(mergeGeometries(parts),mat,0,0,0)
   if(!root.parent)mesh.parent.add(root)
   group.add(mesh)
  }
  batches=[[],[],[]]
  return group
 }
 const {PI,cos,sin}=Math
 const dark=0x382621,edge=0x543329,brass=0xc58c48,aged=0x916137
 const ivory=0xffe2b0,leather=0x834326,black=0x100e0e
 const angle=.13
 function part(g,c,x,y,z,material=0,tilt=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateZ(tilt).translate(x,y,z)
  const p=g.attributes.position,rgb=new Float32Array(p.count*3)
  const color=new T.Color(c)
  for(let i=0;i<p.count;i++){
   const k=(.74+.26*T.MathUtils.smoothstep(p.getY(i),0,.085))*(.94+.06*sin(137*p.getY(i)+53*p.getX(i)))
   color.toArray(rgb,i*3)
   for(let j=0;j<3;j++)rgb[3*i+j]*=k
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  batches[material].push(g)
 }
 function box(c,x,y,z,w,h,d,m=0,r=0,a=0){
  part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,m,a)
 }
 function stud(x,y,z,r,c=brass,m=1){
  part(new T.CylinderGeometry(r,r*1.12,.004,12).rotateX(PI/2),c,x,y,z,m)
 }
 // Rectangular pleats with dark valleys, faded crests and corner guards.
 const depth=.078,h=.305
 const point=(u,y,z)=>new T.Vector3(-.059+u*(.116+angle*y),y,z)
 const folds=12
 for(let i=0;i<folds*2;i++){
  const g=new T.BoxGeometry(1,1,1),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   const ring=i+p.getX(j)+.5
   const outer=ring%2===1
   const y=.154+p.getY(j)*(outer?.299:.269)
   const z=p.getZ(j)*(outer?.151:.123)
   const v=point(ring/(folds*2),y,z)
   p.setXYZ(j,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
  part(g,i%2?0x231e21:0x624b48,0,0,0,2)
  if(i%2){
   const u=i/(folds*2),a=-Math.atan(angle*u)
   const x=point(u,.154,0).x
   box(0xa18264,x,.154,.075,.0023,.292,.0025,2,0,a)
   for(const y of [.014,.294]){
    const xx=point(u,y,0).x
    box(i%6===1?aged:0x70533c,xx,y,.075,.004,.018,.003,1,0,a)
    box(0x977659,xx,y>.15?.303:.005,0,.0028,.002,.15,2)
   }
  }
 }
 const foldsGroup=finish()
 // Stretch each pleat by its fraction of the tapered bellows width.
 for(const mesh of foldsGroup.children){
  const g=mesh.geometry,p=g.attributes.position.clone()
  for(let i=0;i<p.count;i++){
   const u=(p.getX(i)+.059)/(.116+angle*p.getY(i))
   p.setX(i,p.getX(i)+.144*u)
  }
  g.morphAttributes.position=[p]
  mesh.updateMorphTargets()
 }
 let bass
 for(const s of [1,-1]){
  const a=s>0?-angle:0
  const centre=s>0?.056:-.059
  function end(c,x,y,z,w,height,d,m=0,r=0){
   box(c,centre+s*x*cos(a)-y*sin(a),(s>0?.009:.002)+s*x*sin(a)+y*cos(a),z,w,height,d,m,r,a)
  }
  end(dark,.029,.153,0,.058,h,.156,0,.004)
  for(const x of [.004,.053]){
   end(edge,x,.153,0,.009,.309,.163,0,.002)
   end(brass,x,.153,0,.0016,.308,.164,1)
  }
  for(const y of [.018,.288]){
   end(aged,.029,y,depth,.041,.023,.003,1,.001)
   end(brass,.029,y,.08,.029,.015,.002,1)
   for(const dx of [.017,.041])stud(centre+s*dx*cos(a)-y*sin(a),(s>0?.009:.002)+s*dx*sin(a)+y*cos(a),.082,.0019,dark)
  }
  for(const x of [.014,.044])end(aged,x,.153,.078,.001,.246,.0015,1)
  for(let i=0;i<9;i++){
   const y=.057+i*.024
   end(black,.029,y,.078,.018,.005,.002,0,.001)
   end(aged,.029,y-.003,.079,.011,.0008,.001,1)
  }
  if(s===1)bass=finish()
 }
 // Exposed ivory levers, wooden buttons and brass pivot pins.
 box(dark,-.133,.154,0,.04,.258,.139,0,.004)
 box(edge,-.149,.154,.068,.009,.255,.014,0,.002)
 finish()
 for(let i=0;i<10;i++){
  const y=.052+i*.023
  box(ivory,-.121,y,.085,.055,.009,.007,0,.002,.08)
  stud(-.141,y-.002,.09,.0022,aged)
  stud(-.098,y+.002,.091,.010,aged)
  stud(-.098,y+.002,.095,.0084,i%3===0?0x825239:0x694331,0)
  keys.push(finish())
 }
 // A worn retaining strap across the folds.
 box(leather,-.019,.138,.09,.119,.016,.005,2,.002,-.31)
 for(const x of [-.069,-.059,.031])stud(x,.138-(x+.019)*.32,.094,.0028)
 box(aged,.033,.122,.094,.012,.02,.004,1,.001,-.31)
 const strap=finish()
 const home=new T.Vector3(bench.x+.016,.474,bench.z+.744)
 root.position.copy(home)
 root.rotation.y=PI/2+.11
 const resting=root.quaternion.clone()
 function move(pose){
  root.position.lerpVectors(home,pose.position,pose.lift)
  root.position.y+=.125*sin(PI*pose.lift)
  root.quaternion.copy(resting).slerp(pose.rotation,pose.lift)
  const extension=pose.extension
  bass.position.x=extension
  for(const mesh of foldsGroup.children)mesh.morphTargetInfluences[0]=extension/.144
  strap.rotation.z=-.66*pose.lift
  strap.position.x=-.11*pose.lift
  strap.position.y=-.062*pose.lift
  keys.forEach((g,i)=>{
   const depth=i===pose.key?pose.press:0
   g.position.z=-.006*depth
   if(pose.highlight)for(const mesh of g.children)mesh.material.emissive.setRGB(.58*depth,.26*depth,.045*depth)
  })
  root.updateMatrixWorld()
 }
 return {root,move}
}
