import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,pow}=Math
const {smoothstep,clamp}=T.MathUtils
const tau=2*PI
export const trail=[new T.Vector3(.45,.02,-1.98),new T.Vector3(-.55,.02,-4.04),new T.Vector3(.22,.02,-6.18)]

// Paw impressions in ground coordinates. Red darkens the existing soil, GB
// store the slope of the pressed edge so that it catches the scene sunlight.
export function pawTexture(){
 const w=512,h=1024,depth=new Float32Array(w*h),pixels=new Uint8Array(w*h*4)
 for(let i=0;i<3;i++){
  const p=trail[i]
  for(let j=-1;j<=1;j++){
   const a=[.43,-.14,-.38][i]+.1*sin(i+j*3),size=1.07+.09*cos(j+i*2)
   const cx=Math.round((p.x+.31*j*sin(a)+(j===0?.077:-.077)+1.5)*w/3)
   const cy=Math.round((-p.z+.31*j*cos(a)-1)*h/6)
   for(let v=-30;v<=30;v++)for(let u=-30;u<=30;u++){
    const x=(u*cos(a)+v*sin(a))/size,y=(v*cos(a)-u*sin(a))/size
    const lobe=(dx,dy,rx,ry)=>Math.hypot((x-dx)/rx,(y-dy)/ry)
    let d=Math.min(lobe(0,-2,7,6),lobe(-5,-6,5.6,4.7),lobe(5,-6,5.6,4.7),lobe(0,-7,4.6,4.5))
    for(const k of [-1.5,-.5,.5,1.5])d=Math.min(d,lobe(k*6.8,13-2.6*k*k+.65*sin(k*3),3.12,4.35))
    const index=(cy+v)*w+cx+u
    d+=.065*sin(index*78.23)+.053*cos(u*1.9+v*.78)
    depth[index]=(1-smoothstep(d,.56,1.19))*(.91+.08*sin(index*4.6))-.14*Math.exp(-32*(d-1.29)**2)
   }
  }
 }
 for(let i=0;i<depth.length;i++){
  pixels[4*i]=clamp(depth[i]*255,0,255)
  pixels[4*i+1]=128+112*((depth[i+1]||0)-(depth[i-1]||0))
  pixels[4*i+2]=128+112*((depth[i-w]||0)-(depth[i+w]||0))
  pixels[4*i+3]=255
 }
 const map=new T.DataTexture(pixels,w,h)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=4
 map.needsUpdate=true
 return map
}

// Build curved leaflets and the bolete's profiles with continuous local UVs.
function surface(cols,rows,sample){
 const points=[],uv=[],indices=[],colors=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows
  const [x,y,z,c]=sample(u,v)
  points.push(x,y,z);uv.push(u,v);colors.push(...c)
  const k=j*(cols+1)+i
  if(i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
 }
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',points,3],['uv',uv,2],['color',colors,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function grain(type){
 const n=256,data=new Uint8Array(n*n*4)
 let seed=873
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,t=u*tau
  seed=seed*16807%2147483647
  const noise=seed/2147483647-.5
  const cloud=sin(5*t+v*15+sin(7*t))+cos(8*t-v*31)+.6*sin(21*t+v*31+cos(6*t))
  let r=205+noise*38+cloud*9
  if(type==='stem')r+=15*sin(41*t+sin(15*v+t))+12*cos(65*t+6*v)
  if(type==='leaf'){
   const d=abs(2*u-1)
   const ribs=pow(Math.max(0,cos(64*(v-.22*d+.045*d*d))),12)
   r=167+noise*24+cloud*6+28*ribs+71*Math.exp(-85*d)+76*Math.exp(-740*(v-.58+.19*d+.012*cloud)**2)
  }
  const i=4*(y*n+x)
  data[i]=data[i+1]=data[i+2]=clamp(r,0,255);data[i+3]=255
 }
 const map=new T.DataTexture(data,n,n)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export function undergrowth(scene,clover,mushroom){
 function place(g,type,p){
  const map=grain(type)
  const m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:type==='leaf'?.001:.003,vertexColors:true,side:T.DoubleSide,roughness:type==='cap'?.61:.84})
  const mesh=new T.Mesh(g,m)
  mesh.position.copy(p);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 const leaves=[]
 for(let i=0;i<4;i++){
  const a=i*PI/2+.24+.075*sin(4*i)
  leaves.push(surface(24,30,(u,v)=>{
   const s=2*u-1,d=abs(s)
   const breadth=.057*pow(sin(PI*v),.64)*(.63+.65*v)*(1+.018*sin(75*v))
   const x=s*breadth,z=v*(.123+.009*sin(2*i))-.014*Math.exp(-21*s*s)*v**6
   const y=.013*d*d*sin(PI*v)+(.025+.017*cos(i*4))*v-.031*v**3+.012*x*sin(i)+.004*s*v
   const c=new T.Color(0x356827).lerp(new T.Color(0x9cad44),.26+.26*v+.1*cos(i*4)+.09*d)
   return [cos(a)*x-sin(a)*z,y,-sin(a)*x-cos(a)*z,c]
  }))
 }
 place(mergeGeometries(leaves),'leaf',clover)
 const base=mushroom.clone().setY(0)
 place(surface(64,34,(u,v)=>{
  const t=u*tau,r=.053+.029*sin(.8+v*PI*1.25)+.002*sin(8*t+v*6)
  return [r*cos(t)-.018*sin(v*PI),v*.23-.012,r*sin(t),new T.Color(0xb79264).lerp(new T.Color(0xffedc4),sin(v*PI)*.91)]
 }),'stem',base)
 place(surface(48,12,(u,v)=>{
  const t=u*tau,r=.15*v*(1+.044*cos(3*t)+.024*sin(7*t+3))
  return [r*cos(t),.17+.025*v*v+r*(.043*sin(4*t)+.067*cos(t)),r*sin(t)*.95,new T.Color(0xe4c889)]
 }),'pores',base)
 place(surface(64,42,(u,v)=>{
  const t=tau*u,angle=v*1.94
  const r=.159*sin(angle)*(1+.044*cos(3*t)+.024*sin(7*t+v*3))
  const y=.223+.106*cos(angle)+r*(.043*sin(4*t)+.067*cos(t)+.018*sin(13*t))
  const c=new T.Color(0x65341f).lerp(new T.Color(0xbc7538),.24+.52*v+.11*sin(5*t)*v)
  c.lerp(new T.Color(0xffdf9a),smoothstep(v+.012*sin(13*t),.868,.923))
  return [r*cos(t),y,r*sin(t)*.95,c]
 }),'cap',base)
}
