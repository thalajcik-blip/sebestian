// Models Pozor, the dog of chapter V, the way horse.mjs models the horse: a soft
// union of muscles and bones, meshed and written to dog.glb. Run: node dog.mjs
//
// He faces +z with his paws on the ground, in metres. Vertex colours are masks
// for dog.js, not colours: red marks the light parts (legs, breast, muzzle),
// green the bare black skin (nose, lips, claws), blue the shading of hollows.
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
 // Deep breast, tucked belly, croup.
 [bone([[0,.395,.2,.108],[0,.385,.08,.118],[0,.4,-.07,.102],[0,.43,-.2,.092],[0,.435,-.27,.082]],.84),.05],
 [bone([[0,.485,.17,.04],[0,.475,0,.036],[0,.49,-.2,.04]],.8),.05],
 // Neck, thick with fur.
 [bone([[0,.44,.21,.098],[0,.52,.285,.084],[0,.6,.335,.074]],.88),.06],
 [muscle([0,.42,.3],[.066,.1,.05],.35),.05],
 // Skull, muzzle, nose, chin.
 [muscle([0,.668,.372],[.071,.064,.078]),.03],
 [bone([[0,.655,.42,.047],[0,.643,.48,.037],[0,.637,.53,.031]],.92),.028],
 [bone([[0,.612,.43,.027],[0,.606,.5,.02]],1.15),.016],
 [muscle([0,.653,.557],[.0165,.013,.012]),.007]
]
const S=[
 // Brow, cheek, upper lip.
 [muscle([.031,.702,.418],[.02,.014,.022]),.018],[muscle([.045,.642,.385],[.028,.034,.036]),.025],[muscle([.018,.627,.505],[.014,.02,.034]),.014],
 // Ear folded over, its tip hanging beside the cheek.
 [muscle([.066,.716,.352],[.026,.013,.026],.1),.018],[muscle([.0845,.676,.368],[.0085,.05,.031],-.18),.012],
 // Shoulder and foreleg.
 [bone([[.06,.45,.17,.062],[.072,.36,.215,.052]],.7),.04],
 [bone([[.074,.34,.2,.043],[.074,.27,.185,.032],[.073,.17,.196,.0225],[.073,.07,.2,.021]]),.03],
 [muscle([.073,.15,.198],[.024,.03,.025]),.015],
 [muscle([.073,.027,.224],[.031,.026,.045]),.02],
 // Thigh, shin, hock and hind foot.
 [muscle([.066,.39,-.235],[.052,.115,.092],.2),.045],[bone([[.074,.36,-.21,.052],[.079,.27,-.175,.036]]),.035],
 [bone([[.079,.27,-.18,.036],[.079,.215,-.25,.026],[.078,.16,-.315,.019]]),.025],
 [bone([[.078,.165,-.32,.02],[.077,.1,-.31,.019],[.077,.055,-.296,.0205]]),.018],
 [muscle([.077,.025,-.268],[.028,.024,.042]),.02]
]
const cuts=[
 // The mouth, open a hair so that the jaw can drop, and the eye sockets.
 [bone([[0,.6235,.452,.0035],[0,.6215,.56,.004]],12),.004],
 [muscle([.034,.683,.436],[.0135,.0125,.0125]),.007],
 [bone([[.007,.654,.571,.0026],[.015,.652,.561,.002]]),.003],
 [bone([[0,.69,.44,.006],[0,.7,.4,.004]]),.02]
]
// Toes and the hollow between breast and foreleg.
for(const i of [-1,0,1]){cuts.push([bone([[.073+i*.0155,.03,.262,.0022],[.073+i*.011,.05,.24,.001]]),.006]);cuts.push([bone([[.077+i*.014,.028,-.23,.0022],[.077+i*.01,.046,-.252,.001]]),.006])}
function field(x,y,z){
 const m=abs(x)
 let d=9
 for(const [f,k] of adds)d=join(d,f(m,y,z),k)
 for(const [f,k] of S)d=join(d,f(m,y,z),k)
 for(const [f,k] of cuts)d=carve(d,f(m,y,z),k)
 return max(d,-y)
}
// Surface nets: one vertex per cell the surface crosses, right half first.
const step=.0036,block=8,low=[-step/2,-.02,-.4],size=[40,224,280]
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
const e=.0009
const slope=(x,y,z)=>{
 const g=[field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)].map(v=>v/(2*e))
 return [...g,hypot(...g)||1]
}
const count=points.length/3,normals=[],colors=[]
for(let i=0;i<count;i++){
 let [x,y,z]=points.slice(3*i,3*i+3)
 const middle=abs(x)<step*.6
 for(let n=0;n<4;n++){
  const [a,b,c,l]=slope(x,y,z),d=clamp(field(x,y,z)/(l*l),-.002,.002)
  if(!middle)x-=d*a
  y-=d*b;z-=d*c
 }
 if(middle)x=0
 const [a,b,c,l]=slope(x,y,z),n=[middle?0:a/l,b/l,c/l]
 points.splice(3*i,3,x,y,z);normals.push(...n)
 let shut=0
 for(const h of [.01,.024,.05])shut+=max(0,1-field(x+n[0]*h,y+n[1]*h,z+n[2]*h)/h)/3
 const rag=.012*sin(61*x+23*z)+.008*sin(140*z+40*y)
 const legs=1-smoothstep(y+rag,z>0?.2:.17,z>0?.33:.27)
 const breast=smoothstep(z+.3*(.42-y)+rag,.27,.33)*(1-smoothstep(y,.5,.57))*(1-smoothstep(abs(x),.03,.07))
 const face=smoothstep(z+rag*.5,.45,.485)*smoothstep(y,.58,.6)
 const belly=(1-smoothstep(y+rag,.29,.33))*(z<.2?1:0)
 const nose=hypot(x/.018,(y-.653)/.0145,(z-.56)/.016)<1.05?1:0
 const lips=z>.44&&abs(y-.6225)<.0065?.8:0
 colors.push(max(legs,breast,face,belly*.8),max(nose,lips),clamp(1-.8*shut,0,1))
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
const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));mesh.name='dog'
const root=new T.Group();root.add(mesh)
const glb=await compress(await new GLTFExporter().parseAsync(root,{binary:true}),{dog:{bits:16,error:.0005,fine:true}})
writeFileSync('dog.glb',glb)
console.log(points.length/3,'vertices before,',glb.length,'bytes')
