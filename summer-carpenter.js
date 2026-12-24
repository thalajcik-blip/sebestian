// Hladík the carpenter: a stout man with curly hair, bushy side whiskers and a
// shaven chin, in his shirt with the sleeves rolled up.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onQuality} from './settings.js'

const {sin,cos,PI,abs}=Math
const {smoothstep}=T.MathUtils
const V=T.Vector3
const browns=[0x5a3a25,0x64422b,0x6e4b32,0x503220],silver=new T.Color(0xa39685)

// One ringlet lying on the scalp, coiled to its middle like a snail shell.
function ringlet(size){
 const points=[],turns=1.7
 for(let i=0;i<=10;i++){
  const t=i/10,a=t*turns*2*PI,r=size*(1.05-.95*t)*(.72+.28*Math.min(1,5*t))
  points.push(new V(1.2*r*cos(a),.9*r*sin(a),size*(-.5+1.15*t-.8*(1-Math.min(1,5*t)))))
 }
 return new T.TubeGeometry(new T.CatmullRomCurve3(points),12,size*.42,3)
}
// Shirt, waistband and the top of the trousers share one round belly. It is
// widest just above the belt and hangs a little over it. y is above the ground.
function belly(v){
 const y=v.y,round=y>1.09?Math.exp(-(((y-1.09)/.17)**2)):Math.exp(-(((y-1.09)/.12)**2))
 const ahead=smoothstep(v.z,-.05,.12),middle=Math.max(0,1-(v.x/.27)**2)
 v.z+=round*(.145*ahead*middle-.012*(1-ahead))
 v.x*=1+.13*round
}
function stout(root){
 const v=new V(),offset=new V()
 for(const name of ['shirt','waist','leg-1','leg1']){
  const mesh=root.getObjectByName(name),joint=mesh.parent
  mesh.updateMatrix()
  const back=mesh.matrix.clone().invert(),g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position
  offset.copy(joint.position)
  if(name==='shirt')offset.set(0,.98,0)
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix).add(offset)
   belly(v)
   v.sub(offset).applyMatrix4(back)
   p.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
 }
 // No waistcoat hides the front of the trousers, so it takes their colour.
 const {position:at,color:dye}=root.getObjectByName('waist').geometry.attributes,wool=root.getObjectByName('leg1').material.color
 for(let i=0;i<at.count;i++)if(at.getY(i)<.968&&dye.getX(i)>.046)dye.setXYZ(i,wool.r,wool.g,wool.b)
 // Rolled sleeves: bare forearms in place of the long cuffs.
 for(const s of [-1,1]){
  const arm=root.getObjectByName('forearm'+s)
  for(const m of arm.parent.children)if(m.isMesh&&!m.name)m.visible=false
  arm.visible=true
  arm.updateMatrix()
  const back=arm.matrix.clone().invert(),g=arm.geometry=arm.geometry.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(arm.matrix)
   // Strong below the elbow, unchanged where the hand begins.
   const down=smoothstep(-v.y,.04,.3),k=1+.13*(1-down),x=s*(.002+.013*down),z=.067*down
   v.x=x+(v.x-x)*k;v.z=z+(v.z-z)*k
   v.applyMatrix4(back);p.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
 }
 // Fuller cheeks and jaw.
 const face=root.getObjectByName('head'),p=face.geometry.attributes.position
 face.updateMatrix()
 const back=face.matrix.clone().invert()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(face.matrix)
  const jaw=(1-smoothstep(v.y,.05,.125))*smoothstep(v.y,-.03,.02)*smoothstep(abs(v.x),.03,.07)*smoothstep(v.z,-.04,.03)
  v.x*=1+.075*jaw
  v.applyMatrix4(back);p.setXYZ(i,v.x,v.y,v.z)
 }
 face.geometry.computeVertexNormals()
}
export function groom(root){
 let seed=1845
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const face=root.getObjectByName('head'),hair=root.getObjectByName('hair'),cap=root.getObjectByName('cap'),head=face.parent
 stout(root)
 hair.material.color.setHex(0x4a2e1c)
 // Points on a mesh in head coordinates, thinned to an even spacing.
 const corners=[new V(),new V(),new V()]
 function spread(mesh,gap,inside){
  mesh.updateMatrix()
  const {index,attributes:{position}}=mesh.geometry,found=[],kept=[]
  for(let i=0;i<index.count;i+=3){
   corners.forEach((v,j)=>v.fromBufferAttribute(position,index.getX(i+j)).applyMatrix4(mesh.matrix))
   const [a,b,c]=corners
   if(!inside(a)&&!inside(b)&&!inside(c))continue
   const ab=b.clone().sub(a),ac=c.clone().sub(a),tries=14*ab.clone().cross(ac).length()/2/(gap*gap)
   for(let n=Math.floor(tries+rand());n>0;n--){
    let u=rand(),v=rand()
    if(u+v>1){u=1-u;v=1-v}
    const p=a.clone().addScaledVector(ab,u).addScaledVector(ac,v)
    if(inside(p))found.push(p)
   }
  }
  while(found.length){
   const i=rand()*found.length|0,p=found[i]
   found[i]=found[found.length-1];found.pop()
   if(kept.every(k=>k.distanceToSquared(p)>gap*gap))kept.push(p)
  }
  return kept
 }
 const turn=new T.Quaternion(),place=new T.Matrix4(),out=new V(),front=new V(0,0,1),color=new T.Color()
 function curls(points,size,lift,grey){
  const list=points.map(p=>{
   const k=size*(.8+.45*rand()),g=ringlet(k)
   out.set(p.x,(p.y-.13)*.8,p.z+.01).normalize()
   turn.setFromUnitVectors(front,out).multiply(new T.Quaternion().setFromAxisAngle(front,rand()*2*PI))
   g.applyMatrix4(place.compose(p.clone().addScaledVector(out,lift),turn,new V(1,1,1)))
   color.setHex(browns[rand()*browns.length|0]).lerp(silver,grey(p)*(.55+.7*rand()))
   const c=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<c.length;i+=3)color.toArray(c,i)
   g.setAttribute('color',new T.BufferAttribute(c,3))
   return g
  })
  const each=list[0].index.count,g=mergeGeometries(list)
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}))
  // The hair below them already casts the shadow of the head.
  m.receiveShadow=true
  head.add(m)
  onQuality(({hair})=>g.setDrawRange(0,each*Math.ceil(list.length*(.4+.6*hair))))
  return m
 }
 const temple=p=>.08+.42*smoothstep(.19-p.y,0,.06)*smoothstep(p.z,-.09,.02)
 const rim=.18
 curls(spread(hair,.0118,p=>p.y<rim),.0088,.003,temple)
 const crown=curls(spread(hair,.0135,p=>p.y>=rim),.0108,.004,temple)
 // From the ear down the jaw, widest above its corner.
 const whisker=p=>{
  const u=abs(p.x)
  return u>.048&&p.y<.112&&p.y>.022&&p.z>.004+.016*smoothstep(p.y,.07,.09)&&p.z<.036+.034*smoothstep(.1-p.y,0,.05)
 }
 curls(spread(face,.0088,whisker),.007,.002,()=>.45)
 // Shade the skin under them and mute the bright lips of the shared face.
 face.updateMatrix()
 const {position:p,color:c}=face.geometry.attributes,at=new V()
 for(let i=0;i<p.count;i++){
  at.fromBufferAttribute(p,i).applyMatrix4(face.matrix)
  if(whisker(at))c.setXYZ(i,.12,.068,.04)
  else if(i>=face.userData.skinVertices&&at.y>.04&&at.y<.09&&abs(at.x)<.036&&c.getX(i)>c.getY(i)*2)c.setXYZ(i,.5,.23,.17)
 }
 // The cap flattens the curls it covers.
 return {cover(on){cap.visible=on;crown.visible=!on}}
}
