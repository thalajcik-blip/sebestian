// Models Líza, the goat of chapter V, the way cow.mjs models the cow: a soft
// union of muscles and bones, meshed and written to goat.glb. Run: node goat.mjs
//
// She faces +z with her hooves on the ground, in metres. Vertex colours are
// masks for goat.js, not colours: red marks the horns, green the bare skin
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
 // A narrow deep barrel on a level back, the belly round with hay.
 [bone([[0,.515,.24,.125],[0,.49,.1,.15],[0,.465,-.08,.172],[0,.49,-.26,.155],[0,.535,-.36,.115]],.84),.075],
 [bone([[0,.655,.23,.038],[0,.638,0,.036],[0,.655,-.22,.04],[0,.62,-.4,.036]],1.1),.065],
 [bone([[0,.47,.3,.078],[0,.43,.2,.08]],.8),.06],
 // Neck, carried high.
 [bone([[0,.585,.26,.105],[0,.71,.355,.073],[0,.84,.435,.056]],.68),.06],
 // Skull with its bulging forehead, a long narrow face, lips and chin.
 [bone([[0,.888,.468,.055],[0,.852,.545,.042],[0,.797,.612,.031]],.84),.035],
 [muscle([0,.784,.63],[.032,.026,.028],.5),.022],
 [bone([[0,.812,.52,.026],[0,.767,.592,.018]],1.05),.024],
 // Udder.
 [muscle([0,.365,-.24],[.078,.085,.088]),.035]
]
const S=[
 // Shoulder blade, hip bone, pin bone, thigh.
 [muscle([.083,.545,.23],[.034,.13,.08],.2),.05],[muscle([.085,.605,-.22],[.036,.032,.05]),.065],[muscle([.05,.585,-.42],[.024,.024,.024]),.04],
 [muscle([.086,.47,-.31],[.05,.14,.105],.12),.06],
 // Foreleg.
 [bone([[.085,.43,.22,.05],[.085,.33,.206,.036]],.8),.045],
 [bone([[.085,.33,.206,.034],[.083,.22,.212,.022],[.083,.19,.215,.0245],[.083,.09,.21,.0155],[.083,.055,.212,.0195]]),.018],
 [bone([[.083,.045,.217,.02],[.083,.012,.229,.026]],.92),.01],
 // Hind leg with its sharp hock.
 [bone([[.09,.41,-.31,.06],[.09,.32,-.33,.036]],.75),.045],
 [bone([[.09,.32,-.33,.034],[.088,.258,-.375,.024]],.8),.025],
 [bone([[.088,.258,-.378,.0255],[.085,.16,-.36,.0165],[.085,.09,-.347,.016],[.085,.055,-.342,.0195]]),.016],
 [bone([[.085,.045,-.337,.02],[.085,.012,-.325,.026]],.92),.01],
 // Ear held out to the side, brow, nostril rim, teat.
 [bone([[.04,.897,.452,.011],[.09,.905,.44,.02],[.142,.888,.432,.006]],1),.015],
 [muscle([.036,.878,.512],[.014,.012,.018]),.015],[muscle([.018,.792,.648],[.011,.01,.01]),.01],
 [bone([[.032,.31,-.22,.014],[.038,.262,-.212,.0095]]),.016],
 // Horns: up and back in one curve.
 [bone([[.022,.925,.462,.0145],[.032,.985,.432,.0125],[.046,1.022,.372,.0095],[.062,1.028,.31,.004]]),.006]
]
const cuts=[
 [bone([[.006,.776,.662,.003],[.03,.782,.62,.0026],[.031,.793,.585,.0016]]),.006],
 [muscle([.043,.872,.522],[.0095,.009,.011]),.006],
 [bone([[.014,.797,.658,.0045],[.02,.802,.645,.0035]]),.005],
 [bone([[.083,0,.262,.003],[.083,.035,.24,.002]]),.005],[bone([[.085,0,-.29,.003],[.085,.035,-.312,.002]]),.005]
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
const step=.0056,block=8,low=[-step/2,-.03,-.52],size=[32,192,224]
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
const e=.0014
const slope=(x,y,z)=>{
 const g=[field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)].map(v=>v/(2*e))
 return [...g,hypot(...g)||1]
}
const count=points.length/3,normals=[],colors=[]
for(let i=0;i<count;i++){
 let [x,y,z]=points.slice(3*i,3*i+3)
 const middle=abs(x)<step*.6
 for(let n=0;n<4;n++){
  const [a,b,c,l]=slope(x,y,z),d=clamp(field(x,y,z)/(l*l),-.0035,.0035)
  if(!middle)x-=d*a
  y-=d*b;z-=d*c
 }
 if(middle)x=0
 const [a,b,c,l]=slope(x,y,z),n=[middle?0:a/l,b/l,c/l]
 points.splice(3*i,3,x,y,z);normals.push(...n)
 let shut=0
 for(const h of [.015,.035,.08])shut+=max(0,1-field(x+n[0]*h,y+n[1]*h,z+n[2]*h)/h)/3
 const horn=smoothstep(y,.922,.936)*(1-smoothstep(abs(x),.075,.085))
 const muzzle=1-smoothstep(hypot(x/.036,(y-.787)/.026,(z-.65)/.026),.7,1.05),udder=smoothstep(-z,.13,.17)*smoothstep(z,-.35,-.31)*(1-smoothstep(y,.34,.4))*(1-smoothstep(abs(x),.07,.085))
 const hoof=y<.036?1:0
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
const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));mesh.name='goat'
const root=new T.Group();root.add(mesh)
const glb=await compress(await new GLTFExporter().parseAsync(root,{binary:true}),{goat:{bits:16,error:.0007,fine:true}})
writeFileSync('goat.glb',glb)
console.log(points.length/3,'vertices before,',glb.length,'bytes')
