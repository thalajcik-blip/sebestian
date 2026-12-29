// Models Stračena, the cow of chapter V, the way dog.mjs models the dog: a soft
// union of muscles and bones, meshed and written to cow.glb. Run: node cow.mjs
//
// She faces +z with her hooves on the ground, in metres. Vertex colours are
// masks for cow.js, not colours: red marks the horns, green the bare skin
// (muzzle, udder) and the hooves above .5, blue the shading of hollows.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {compress} from './compress.mjs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const {min,max,abs,hypot,sin,cos}=Math
const {smoothstep,clamp}=T.MathUtils

// Every part returns its distance from a point. A bone runs through points
// [x, y, z, radius], flattened sideways by `flat`.
function bone(points,flat=1){
 return (x,y,z)=>{
  let best=9
  for(let i=1;i<points.length;i++){
   const [ax,ay,az,ar]=points[i-1],[bx,by,bz,br]=points[i]
   const dx=bx-ax,dy=by-ay,dz=bz-az,t=clamp(((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz),0,1)
   const d=hypot((x-ax-dx*t)/flat,y-ay-dy*t,z-az-dz*t)-ar-(br-ar)*t
   if(d<best)best=d
  }
  return best*min(1,flat)
 }
}
// A muscle: centre, half sizes, its lean in the side view and its yaw.
function muscle([cx,cy,cz],[a,b,c],lean=0,yaw=0){
 const s=sin(lean),k=cos(lean),p=sin(yaw),q=cos(yaw)
 return (x,y,z)=>{
  x-=cx;y-=cy;z-=cz
  const v=x*q-z*p,w=x*p+z*q,u=y*k-w*s,t=y*s+w*k
  const m=hypot(v/a,u/b,t/c),n=hypot(v/a/a,u/b/b,t/c/c)
  return n?m*(m-1)/n:-min(a,b,c)
 }
}
const join=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4}
const carve=(a,b,k)=>-join(-a,b,k)

const adds=[
 // A deep barrel on a level back, the belly hanging lowest in the middle.
 [bone([[0,.93,.5,.24],[0,.9,.3,.3],[0,.86,0,.345],[0,.88,-.3,.32],[0,.97,-.6,.25]],.86),.14],
 [bone([[0,1.2,.46,.075],[0,1.185,.1,.07],[0,1.2,-.4,.075],[0,1.21,-.72,.07]],1.1),.12],
 // Breast between the forelegs and the dewlap under the neck.
 [bone([[0,.78,.56,.17],[0,.72,.4,.17]],.8),.12],
 [bone([[0,.74,.68,.045],[0,.86,.82,.04],[0,.98,.95,.035]],.45),.09],
 // Neck, carried low.
 [bone([[0,1.06,.52,.2],[0,1.1,.75,.155],[0,1.17,.98,.125]],.66),.12],
 // Skull, long face, broad muzzle, chin.
 [bone([[0,1.265,1.03,.112],[0,1.19,1.16,.09],[0,1.08,1.29,.07]],.86),.07],
 [muscle([0,1.01,1.36],[.08,.058,.062],.5),.045],
 [bone([[0,1.06,1.15,.05],[0,.985,1.28,.04]],1.1),.05],
 // The poll between the horns.
 [muscle([0,1.352,1.0],[.085,.035,.05]),.045],
 // Udder.
 [muscle([0,.6,-.42],[.155,.14,.19]),.07]
]
const S=[
 // Shoulder blade, hip bone, pin bone, thigh.
 [muscle([.17,1.02,.48],[.07,.25,.15],.2),.1],[muscle([.17,1.14,-.42],[.075,.06,.1]),.13],[muscle([.1,1.13,-.86],[.05,.05,.05]),.08],
 [muscle([.17,.9,-.62],[.11,.27,.22],.12),.12],
 // Foreleg.
 [bone([[.17,.8,.46,.105],[.17,.62,.43,.08]],.8),.09],
 [bone([[.17,.62,.43,.078],[.165,.42,.445,.052],[.165,.36,.45,.055],[.165,.16,.44,.036],[.165,.1,.445,.043]]),.04],
 [bone([[.165,.085,.455,.046],[.165,.02,.475,.058]],.95),.02],
 // Hind leg with its sharp hock.
 [bone([[.18,.78,-.62,.115],[.18,.6,-.66,.075]],.75),.09],
 [bone([[.18,.6,-.66,.075],[.175,.48,-.76,.052]],.8),.05],
 [bone([[.175,.48,-.765,.054],[.17,.3,-.73,.037],[.17,.17,-.705,.036],[.17,.1,-.695,.043]]),.035],
 [bone([[.17,.085,-.685,.046],[.17,.02,-.665,.058]],.95),.02],
 // Ear, brow, nostril rim, teats.
 [bone([[.1,1.3,1.0,.02],[.17,1.305,.985,.036],[.235,1.28,.975,.012]],1),.03],
 [muscle([.077,1.255,1.09],[.03,.026,.036]),.03],[muscle([.045,1.03,1.4],[.024,.022,.022]),.02],
 [bone([[.06,.5,-.36,.018],[.062,.435,-.36,.013]]),.02],[bone([[.06,.5,-.47,.018],[.062,.435,-.47,.013]]),.02],
 // Horns: out, forward and up.
 [bone([[.07,1.355,1.0,.027],[.14,1.375,1.02,.022],[.185,1.43,1.07,.015],[.185,1.5,1.095,.006]]),.012]
]
const cuts=[
 [bone([[.02,1.004,1.44,.006],[.066,1.012,1.35,.005],[.07,1.03,1.28,.003]]),.012],
 [muscle([.092,1.235,1.105],[.02,.019,.022]),.012],
 [bone([[.033,1.036,1.43,.01],[.045,1.045,1.405,.008]]),.01],
 // The cleft of the hooves.
 [bone([[.165,.0,.55,.006],[.165,.07,.51,.004]]),.01],[bone([[.17,.0,-.59,.006],[.17,.07,-.63,.004]]),.01]
]
function field(x,y,z){
 const m=abs(x)
 let d=9
 for(const [f,k] of adds)d=join(d,f(m,y,z),k)
 for(const [f,k] of S)d=join(d,f(m,y,z),k)
 for(const [f,k] of cuts)d=carve(d,f(m,y,z),k)
 return max(d,-y)
}
// Surface nets: one vertex per cell the surface crosses, right half first.
const step=.0105,block=8,low=[-step/2,-.05,-1.02],size=[40,152,240]
const N=size.map(n=>n+1),values=new Float32Array(N[0]*N[1]*N[2]).fill(1)
const id=(i,j,k)=>i+N[0]*(j+N[1]*k)
for(let c=0;c<N[2];c+=block)for(let b=0;b<N[1];b+=block)for(let a=0;a<N[0];a+=block){
 const half=block*step/2,d=field(low[0]+a*step+half,low[1]+b*step+half,low[2]+c*step+half)
 const far=abs(d)>half*3.4
 for(let k=c;k<min(c+block,N[2]);k++)for(let j=b;j<min(b+block,N[1]);j++)for(let i=a;i<min(a+block,N[0]);i++)
  values[id(i,j,k)]=far?d:field(low[0]+i*step,low[1]+j*step,low[2]+k*step)
}
const points=[],faces=[],cell=new Map()
const corners=[0,1,2,3,4,5,6,7].map(n=>[n&1,n>>1&1,n>>2])
const edges=[];for(let a=0;a<8;a++)for(const bit of [1,2,4])if(!(a&bit))edges.push([a,a|bit])
for(let k=0;k<size[2];k++)for(let j=0;j<size[1];j++)for(let i=0;i<size[0];i++){
 const v=corners.map(([a,b,c])=>values[id(i+a,j+b,k+c)])
 let mask=0;v.forEach((q,n)=>{if(q<0)mask|=1<<n})
 if(!mask||mask===255)continue
 const p=[0,0,0];let n=0
 for(const [a,b] of edges)if(v[a]<0!==v[b]<0){
  const t=v[a]/(v[a]-v[b]);n++
  for(let q=0;q<3;q++)p[q]+=corners[a][q]+t*(corners[b][q]-corners[a][q])
 }
 cell.set(id(i,j,k),points.length/3)
 points.push(...p.map((q,c)=>low[c]+([i,j,k][c]+q/n)*step))
}
const get=(i,j,k)=>cell.get(id(i,j,k))
for(let k=1;k<size[2];k++)for(let j=1;j<size[1];j++)for(let i=0;i<size[0];i++){
 const a=values[id(i,j,k)]<0
 const quad=(b,p,q,r,s,turn)=>{if(a===b)return;const l=a!==turn?[p,q,r,s]:[s,r,q,p];if(l.includes(undefined))return;faces.push(l[0],l[1],l[2],l[0],l[2],l[3])}
 quad(values[id(i+1,j,k)]<0,get(i,j-1,k-1),get(i,j,k-1),get(i,j,k),get(i,j-1,k),false)
 if(i)quad(values[id(i,j+1,k)]<0,get(i-1,j,k-1),get(i,j,k-1),get(i,j,k),get(i-1,j,k),true)
 if(i)quad(values[id(i,j,k+1)]<0,get(i-1,j-1,k),get(i,j-1,k),get(i,j,k),get(i-1,j,k),false)
}
const e=.0025
const slope=(x,y,z)=>{
 const g=[field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)].map(v=>v/(2*e))
 return [...g,hypot(...g)||1]
}
const count=points.length/3,normals=[],colors=[]
for(let i=0;i<count;i++){
 let [x,y,z]=points.slice(3*i,3*i+3)
 const middle=abs(x)<step*.6
 for(let n=0;n<4;n++){
  const [a,b,c,l]=slope(x,y,z),d=clamp(field(x,y,z)/(l*l),-.006,.006)
  if(!middle)x-=d*a
  y-=d*b;z-=d*c
 }
 if(middle)x=0
 const [a,b,c,l]=slope(x,y,z),n=[middle?0:a/l,b/l,c/l]
 points.splice(3*i,3,x,y,z);normals.push(...n)
 let shut=0
 for(const h of [.03,.07,.15])shut+=max(0,1-field(x+n[0]*h,y+n[1]*h,z+n[2]*h)/h)/3
 const horn=y>1.33&&abs(x)>.085+.25*max(0,1.36-y)&&z>.97?1:0
 const muzzle=1-smoothstep(hypot(x/.1,(y-1.02)/.075,(z-1.385)/.075),.8,1.05),udder=smoothstep(-z,.2,.26)*smoothstep(z,-.66,-.6)*(1-smoothstep(y,.58,.68))*(1-smoothstep(abs(x),.14,.17))
 const hoof=y<.075?1:0
 colors.push(horn,hoof?1:.45*max(muzzle,udder),clamp(1-.8*shut,0,1))
}
// Mirror the half, sharing the vertices of the middle.
const twin=[]
for(let i=0;i<count;i++){
 if(points[3*i]===0){twin.push(i);continue}
 twin.push(points.length/3)
 points.push(-points[3*i],points[3*i+1],points[3*i+2])
 normals.push(-normals[3*i],normals[3*i+1],normals[3*i+2])
 colors.push(...colors.slice(3*i,3*i+3))
}
for(let i=0,n=faces.length;i<n;i+=3)faces.push(twin[faces[i]],twin[faces[i+2]],twin[faces[i+1]])
const solid=[]
for(let i=0;i<faces.length;i+=3)if(new Set(faces.slice(i,i+3)).size===3)solid.push(...faces.slice(i,i+3))
const g=new T.BufferGeometry()
for(const [name,list] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(name,new T.Float32BufferAttribute(list,3))
g.setIndex(solid)
const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));mesh.name='cow'
const root=new T.Group();root.add(mesh)
const glb=await compress(await new GLTFExporter().parseAsync(root,{binary:true}),{cow:{bits:16,error:.0004,fine:true}})
writeFileSync('cow.glb',glb)
console.log(points.length/3,'vertices before,',glb.length,'bytes')
