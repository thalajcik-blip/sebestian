// Small landscapes high above the village for scenes of other seasons and other
// places: ground, bare trees, cottages, an evening sky, chimney smoke and snow.
import * as T from 'three'
import {grow} from './orchard.js?summer'
import {level} from './summer-inn.js'
import {kit} from './spring-props.js'
import {onQuality} from './settings.js'

const {sin,cos,PI,max,hypot}=Math,{smoothstep,lerp,clamp}=T.MathUtils
// Turned so that the sun of the village shines from the left front.
export const turn=-1.507
export const rise=(x,z)=>.1*sin(x*.31+1)*cos(z*.27)*smoothstep(hypot(x,z),1,4)+.9*smoothstep(-z,16,44)*(1+.4*sin(x*.12))
// The road runs past the cross and away over the rise.
export const bend=z=>-2.15+.5*sin(z*.16)
export const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647

export function plain(root,paint,height=rise){
 const g=new T.PlaneGeometry(110,100,110,100).rotateX(-PI/2),p=g.attributes.position,color=new Float32Array(3*p.count),c=new T.Color()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  p.setY(i,height(x,z));paint(c,x,z);c.toArray(color,3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(color,3));g.deleteAttribute('uv');g.computeVertexNormals()
 const k=kit();k.ball(0,0,0,0,.01)
 const mesh=k.build(root);mesh.geometry.dispose();mesh.geometry=g;mesh.castShadow=false
}
// A strip of ground along the road.
export function strip(k,side,half,color,lift,height=rise){
 const g=new T.PlaneGeometry(1,1,1,70),q=g.attributes.position
 for(let i=0;i<q.count;i++){
  const z=9-46*(.5-q.getY(i)),x=bend(z)+side+q.getX(i)*2*half
  q.setXYZ(i,x,height(x,z)+lift,z)
 }
 g.computeVertexNormals();k.piece(g,color)
}
// Two shapes of trees, bare here and in blossom there.
let shapes=null
export const trees=()=>shapes??=[grow(4.8,true,2311),grow(4.8,false,977),grow(4.8,false,4021)]
export function woods(root,places,bark,snow){
 const materials=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),white=new T.Color(0xf2f6ff),c=new T.Color(),base=new T.Color(bark)
 const painted=trees().map(({wood})=>{
  const g=wood.clone(),n=g.attributes.normal,p=g.attributes.color
  for(let i=0;i<n.count;i++){
   c.fromBufferAttribute(p,i).multiply(base)
   if(snow)c.lerp(white,smoothstep(n.getY(i),-.15,.35)*smoothstep(g.attributes.position.getY(i),.6,1.5))
   p.setXYZ(i,c.r,c.g,c.b)
  }
  return g
 })
 return places.map(([x,z,s,shape,yaw])=>{
  const o=new T.Group(),m=new T.Mesh(painted[shape],materials)
  o.add(m);o.position.set(x,rise(x,z),z);o.rotation.y=yaw;o.scale.setScalar(s);root.add(o)
  return [o,shape]
 })
}
// A cottage with its long side to the viewer.
export function cottage(k,lit,x,z,w,yaw,snow){
 const y=rise(x,z)-.1,c=cos(yaw),s=sin(yaw),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c]
 const roof=(over,low,high,color)=>{
  const a=w/2+over,b=1.7+over,g=new T.BufferGeometry(),v=[[-a,low,b],[a,low,b],[a,high,0],[-a,high,0],[-a,low,-b],[a,low,-b]]
  g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3,5,4,3,5,3,2,1,5,2,4,0,3].flatMap(i=>v[i]),3));g.computeVertexNormals()
  k.piece(g,color,x,y,z,0,yaw)
 }
 k.box(snow?0xd9cfc0:0xf0e4c8,x,y+1.1,z,w,2.2,3.2,0,yaw)
 roof(.3,1.95,3.95,snow?0x6d5a45:0x9a7c50)
 if(snow)roof(.24,2.12,4.1,0xf3f7ff)
 const [cx,cz]=at(w*.22,-.2);k.box(0x9a5a44,cx,y+4.05,cz,.5,1,.5,0,yaw)
 if(snow)k.box(0xf3f7ff,cx,y+4.58,cz,.56,.09,.56,0,yaw)
 for(const a of [-.32,-.08,.3]){
  const [wx,wz]=at(a*w,1.62)
  k.box(0x5d4029,wx,y+1.2,wz,.78,.9,.05,0,yaw)
  const [gx,gz]=at(a*w,1.65);(lit??k).box(lit?0xffffff:0x47545c,gx,y+1.2,gz,.6,.72,.05,0,yaw)
  if(lit){const [bx,bz]=at(a*w,1.69);k.box(0x5d4029,bx,y+1.2,bz,.05,.74,.03,0,yaw);k.box(0x5d4029,bx,y+1.28,bz,.62,.05,.03,0,yaw)}
 }
 const [dx,dz]=at(w*.12,1.62);k.box(0x5a3a25,dx,y+.95,dz,.85,1.8,.05,0,yaw)
 return [cx,y+4.6,cz]
}
export const place=root=>{
 const v=new T.Vector3()
 root.position.set(0,level,60);root.rotation.y=turn;root.visible=false
 return a=>v.set(...a).applyEuler(root.rotation).add(root.position).toArray()
}

// The dome of the sky from [height,colour] pairs.
export function evening(root,tones){
 const dome=new T.SphereGeometry(52,32,24),q=dome.attributes.position,tint=new Float32Array(3*q.count),c=new T.Color()
 const bands=tones.map(([h,v])=>[h,new T.Color(v)])
 for(let i=0;i<q.count;i++){
  const h=q.getY(i)/52,n=max(1,bands.findIndex(([v])=>v>=h)),[a,from]=bands[n-1],[b,to]=bands[n]
  c.copy(from).lerp(to,clamp((h-a)/(b-a),0,1)).toArray(tint,3*i)
 }
 dome.setAttribute('color',new T.BufferAttribute(tint,3))
 root.add(new T.Mesh(dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false})))
}
export function chimneys(root,smokes,color=0xd4d3e4){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const x=canvas.getContext('2d'),puff=x.createRadialGradient(32,32,2,32,32,31)
 puff.addColorStop(0,'#fff');puff.addColorStop(.5,'#fff8');puff.addColorStop(1,'#fff0')
 x.fillStyle=puff;x.fillRect(0,0,64,64)
 const haze=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),color,transparent:true,opacity:.6,depthWrite:false})
 const puffs=smokes.flatMap((at,n)=>Array.from({length:7},(_,i)=>{const s=new T.Sprite(haze);root.add(s);return [s,at,i/7+n*.37]}))
 return t=>{
  for(const [s,[a,b,d],phase] of puffs){
   const f=(t*.09+phase)%1
   s.position.set(a+1.6*f*f+.12*sin(9*f+phase*7),b+.1+2.7*f,d);s.scale.setScalar((.35+1.7*f)*smoothstep(f,0,.08)*(1-smoothstep(f,.7,1)))
  }
 }
}
export function snowfall(root,count,rand,size=.012){
 const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(size,0),new T.MeshBasicMaterial({color:0xf4f7ff}),count),m=new T.Object3D()
 const all=Array.from({length:count},()=>[(rand()-.5)*13,rand()*5.4,4.6-rand()*12,.6+rand()*.9])
 flakes.frustumCulled=false;root.add(flakes)
 onQuality(q=>{flakes.count=Math.round(count*q.grass)})
 return t=>{
  all.forEach(([x,y,z,s],i)=>{
   if(i>=flakes.count)return
   m.position.set(x+.35*sin(t*.7+i)+.1*t,(((y-t*.5*s)%5.4)+5.4)%5.4,z);m.scale.setScalar(s);m.updateMatrix();flakes.setMatrixAt(i,m.matrix)
  })
  flakes.instanceMatrix.needsUpdate=true
 }
}
