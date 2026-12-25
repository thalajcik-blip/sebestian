import {sway} from './breeze.js?canopy'
import * as T from 'three'

export function tuft(){
 const p=[],colors=[]
 for(let i=0;i<7;i++){
  const a=i*2.4,x=Math.sin(a)*.27,z=Math.cos(a)*.27
  const w=.074,h=1-.32*Math.sin(i*3.2)**2
  p.push(x-z*w,0,z+x*w,x+z*w,0,z-x*w,x*2,h,z*2)
  colors.push(.23,.24,.14,.33,.36,.19,1,.98,.69)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

// A whole flowering stem is a single instanced mesh, including its leaves.
function wildflower(kind){
 const pos=[],rgb=[],V=T.Vector3
 function face(a,b,c,color){
  pos.push(...a,...b,...c)
  const tint=new T.Color(color)
  rgb.push(...tint,...tint,...tint)
 }
 const stem=t=>new V(.057*t*t,.46*t,.018*Math.sin(t*4))
 for(let i=0;i<6;i++){
  const a=stem(i/6),b=stem((i+1)/6)
  for(const axis of [new V(.003,0,0),new V(0,0,.003)]){
   face(a.clone().sub(axis),a.clone().add(axis),b.clone().add(axis),0x6a8637)
   face(a.clone().sub(axis),b.clone().add(axis),b.clone().sub(axis),0x6a8637)
  }
  if(i<1||i>4)continue
  const side=new V(Math.cos(2.4*i),0,Math.sin(2.4*i))
  const tip=a.clone().addScaledVector(side,.09);tip.y+=.078
  const mid=a.clone().lerp(tip,.5);mid.y+=.026
  const edge=new V(-side.z,0,side.x).multiplyScalar(.016)
  face(a,mid.clone().add(edge),tip,0x829a3d)
  face(a,tip,mid.clone().sub(edge),0x698831)
 }
 const bell=kind===2,count=[15,5,5][kind]
 const center=stem(1)
 const tilt=new T.Quaternion().setFromAxisAngle(new V(0,0,1),bell?-1.98:-.49)
 const point=(a,r,y)=>new V(Math.cos(a)*r,y,Math.sin(a)*r).applyQuaternion(tilt).add(center)
 for(let i=0;i<count;i++){
  const a=i*2*Math.PI/count,w=Math.PI/count
  const inner=bell?center:point(a,.006,0),left=point(a-w,bell?.024:.036,bell?.045:.008)
  const right=point(a+w,bell?.024:.036,bell?.045:.008)
  const end=point(a,[.056,.045,.036][kind],[.003,.022,.063][kind])
  const color=[0xfffdf0,0xffdb29,0x9e91ff][kind]
  face(inner,left,right,[0xffefbf,0xffac0c,0x5143bc][kind])
  face(left,end,right,color)
  if(!bell){
   const radius=kind===0?.052:.043,y=kind===0?.004:.019
   face(left,point(a-.66*w,radius,y),end,color)
   face(right,end,point(a+.66*w,radius,y),color)
  }
  if(!bell){
   face(center,point(a-w,.015,.009),point(a+w,.015,.009),0xe59113)
   face(point(a-w,.015,.009),point(a,0,.016),point(a+w,.015,.009),0xffbd19)
  }
 }
 const g=new T.BufferGeometry()
 g.userData.pollen=point(0,0,.016)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 return g
}

// In autumn only asters and hawkbits are left, in fewer places.
export function flowers(submit,free,margin,autumn=false){
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
 sway(material,'flower')
 const blooms=[]
 const models=[0,1,2].map(wildflower)
 let seed=873
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<42;i++){
  const z0=11.2-i*.64
  const x0=(i%2?1:-1)*((z0>0?1.13:2.1)+.46+rand()**2*2.7)+.42*Math.sin(z0)
  const count=3+Math.floor(rand()*6)
  for(let j=0;j<count;j++){
   const x=x0+(rand()-.5)*.98,z=z0+(rand()-.5)*1.1
   if(margin(x,z)<.18||!free(x,z)||Math.hypot(x-2,z+8)<1.86)continue
   const kind=i%3,size=(.77+rand()*.45)*(autumn?.8:1)
   if(autumn&&(kind===2||i%4>1))continue
   const matrix=submit('flower'+kind,models[kind],material,x,0,z,size,size*(kind===1?.88:1),size,autumn&&!kind?0xb79be0:0xffffff,rand()*.24-.12,rand()*6.28,rand()*.26-.13)
   // The raised pollen disc is a landing pad on daisies and buttercups.
   if(kind!==2)blooms.push(models[kind].userData.pollen.clone().applyMatrix4(matrix))
  }
 }
 return blooms
}
