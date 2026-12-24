// Models the horse as one smooth surface over muscles and bones and writes
// horse.glb. Run: node horse.mjs
//
// It faces +z with its hooves on the ground, in metres. Vertex colours are
// masks for horse.js, not colours: red marks the dark points of the coat (legs
// and muzzle), green the hooves, blue the shading of hollows and muscles.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {compress} from './compress.mjs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const {min,max,abs,hypot,floor,sin,cos}=Math
const {smoothstep,clamp}=T.MathUtils

// Every part returns its distance from a point, the model is their soft union.
// A bone runs through points [x, y, z, radius], flattened sideways by `flat`.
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
// A muscle: centre, half sizes and its lean in the side view.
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
// The head is described along its length t and down from its middle line q.
const at=(x,t,q)=>[x,1.845-.79*t-.61*q,.985+.61*t-.79*q]
const H=(x,t,q,r)=>[...at(x,t,q),r]
const tilt=Math.atan2(.61,.79)

const adds=[
 // Trunk, from the breast to the buttocks, and the ridge of the back.
 [bone([[0,1.145,.42,.3],[0,1.12,.16,.335],[0,1.135,-.14,.315],[0,1.175,-.4,.27],[0,1.19,-.58,.25]],.84),.05],
 [bone([[0,1.4,.36,.095],[0,1.365,.18,.09],[0,1.335,-.08,.085],[0,1.37,-.4,.1]],.8),.09],
 [muscle([0,1.04,.58],[.15,.19,.14],.2),.1],
 // Neck with its crest.
 [bone([[0,1.17,.44,.27],[0,1.36,.6,.215],[0,1.55,.745,.165],[0,1.7,.85,.13],[0,1.79,.92,.105]],.58),.09],
 [bone([[0,1.45,.36,.05],[0,1.6,.53,.045],[0,1.76,.7,.04],[0,1.87,.86,.035]],.8),.08]
]
const cuts=[]
{
 // Head.
 adds.push([bone([H(0,.04,.03,.085),H(0,.15,.045,.105),H(0,.25,.05,.1),H(0,.36,.04,.078),H(0,.48,.032,.06),H(0,.585,.034,.055)],.82),.035])
 adds.push([muscle(at(0,.13,-.012),[.078,.12,.045],tilt),.04],[bone([H(0,.2,-.035,.022),H(0,.5,-.016,.02)],1.5),.03])
 adds.push([bone([H(.018,.58,.012,.036),H(.02,.63,.026,.032)],1.1),.03],[muscle(at(0,.585,.076),[.034,.036,.022],tilt),.018])
}
const S=[
 // Cheek, cheekbone, brow, ear and the ring of the nostril.
 [muscle(at(.05,.2,.075),[.04,.108,.088],tilt),.02],[bone([H(.074,.2,.012,.013),H(.055,.37,.02,.008)]),.025],
 [muscle(at(.078,.15,-.006),[.026,.045,.022],tilt),.02],
 [bone([H(.045,-.005,.012,.032),[.058,1.915,.955,.031],[.066,1.965,.958,.026],[.064,2.03,.972,.006]],.8),.02],
 [muscle(at(.036,.588,.026),[.022,.04,.032],tilt),.02],
 // Shoulder blade, upper arm, breast muscle.
 [bone([[.105,1.36,.32,.1],[.135,1.2,.48,.115],[.14,1.06,.585,.095]],.62),.07],
 [muscle([.155,1.02,.4],[.075,.17,.125],.35),.06],[muscle([.08,1.0,.63],[.075,.12,.085],-.2),.05],
 // Foreleg: forearm, knee, cannon with its tendon, fetlock, pastern.
 [bone([[.15,.94,.4,.112],[.148,.8,.425,.096],[.142,.66,.445,.07],[.14,.56,.452,.054]],.82),.05],
 [muscle([.155,.8,.465],[.05,.13,.055],.05),.035],
 [muscle([.14,.505,.458],[.054,.064,.057]),.025],[muscle([.14,.515,.408],[.025,.035,.022]),.02],
 [bone([[.14,.47,.455,.041],[.14,.34,.456,.036],[.14,.21,.458,.041]]),.025],[bone([[.14,.46,.415,.018],[.14,.33,.417,.017],[.14,.22,.42,.022]]),.022],
 [muscle([.14,.195,.448],[.042,.042,.048]),.02],[bone([[.14,.18,.458,.043],[.14,.095,.505,.045]],1.02),.025],
 // Hindquarters: croup, wide thigh reaching to the stifle, buttock.
 [muscle([.115,1.29,-.5],[.135,.17,.27],-.12),.08],[muscle([.12,1.21,-.71],[.115,.2,.165],.18),.07],
 [muscle([.15,1.06,-.5],[.112,.29,.2],.34),.07],[muscle([.135,1.0,-.68],[.088,.25,.13],.12),.06],
 [muscle([.165,.96,-.37],[.068,.11,.07],.3),.1],
 // Gaskin narrowing to the hock, the cord above its point.
 [bone([[.163,.92,-.44,.112],[.158,.81,-.54,.088],[.15,.7,-.645,.06],[.147,.61,-.715,.048]],.76),.055],
 [bone([[.15,.86,-.69,.055],[.147,.74,-.735,.036],[.146,.645,-.79,.026]],.75),.05],
 [muscle([.146,.565,-.745],[.045,.072,.056],.15),.025],[muscle([.146,.625,-.8],[.024,.04,.027],.2),.02],
 [bone([[.146,.52,-.752,.047],[.145,.38,-.738,.04],[.144,.22,-.72,.044]]),.025],[bone([[.146,.55,-.795,.02],[.145,.37,-.782,.018],[.144,.23,-.762,.023]]),.022],
 [muscle([.144,.205,-.728],[.043,.043,.05]),.02],[bone([[.144,.19,-.718,.044],[.144,.095,-.665,.046]],1.02),.025]
]
// Hooves stand flat: height, middle, half width and half length.
function hoof(cx,cz){
 return (x,y,z)=>{
  const u=clamp(y/.092,0,1),d=hypot((x-cx)/(.067-.016*u),(z-cz-.047+.034*u)/(.08-.022*u))-1
  return max(d*.055,y-.09,-y)
 }
}
const hooves=[hoof(.14,.5),hoof(.144,-.67)]
cuts.push(
 [muscle(at(.103,.172,.014),[.022,.026,.018],tilt),.012],
 [muscle(at(.058,.594,.026),[.015,.021,.0125],tilt+.5),.008],
 [bone([H(.03,.5,.056,.004),H(.032,.6,.056,.005),H(0,.655,.054,.005)]),.012],
 // Shell of the ear, open ahead and a little outwards.
 [bone([[.07,1.925,.994,.018],[.077,1.97,.992,.015],[.069,2.005,.99,.006]],.8),.01],
 // Groove along the neck, hollow of the flank.
 [bone([[.155,1.2,.7,.02],[.125,1.44,.82,.02],[.09,1.63,.9,.016]]),.06],
 [muscle([.3,1.2,-.24],[.035,.1,.07]),.09]
)
function field(x,y,z){
 const m=abs(x)
 let d=9
 for(const [f,k] of adds)d=join(d,f(m,y,z),k)
 for(const [f,k] of S)d=join(d,f(m,y,z),k)
 for(const [f,k] of cuts)d=carve(d,f(m,y,z),k)
 for(const f of hooves)d=join(d,f(m,y,z),.008)
 return d
}
// Surface nets: one vertex per cell the surface crosses, right half first.
const step=.0065,block=8,low=[-step/2,-.02,-1.02],size=[56,322,392]
const N=size.map(n=>n+1),values=new Float32Array(N[0]*N[1]*N[2]).fill(1)
const id=(i,j,k)=>i+N[0]*(j+N[1]*k)
for(let c=0;c<N[2];c+=block)for(let b=0;b<N[1];b+=block)for(let a=0;a<N[0];a+=block){
 const half=block*step/2,d=field(low[0]+a*step+half,low[1]+b*step+half,low[2]+c*step+half)
 const far=abs(d)>half*3.2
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
const e=.0016
const slope=(x,y,z)=>{
 const g=[field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)].map(v=>v/(2*e))
 return [...g,hypot(...g)||1]
}
const count=points.length/3,normals=[],colors=[]
for(let i=0;i<count;i++){
 let [x,y,z]=points.slice(3*i,3*i+3)
 const middle=abs(x)<step*.6
 for(let n=0;n<4;n++){
  const [a,b,c,l]=slope(x,y,z),d=clamp(field(x,y,z)/(l*l),-.004,.004)
  if(!middle)x-=d*a
  y-=d*b;z-=d*c
 }
 if(middle)x=0
 const [a,b,c,l]=slope(x,y,z),n=[middle?0:a/l,b/l,c/l]
 points.splice(3*i,3,x,y,z);normals.push(...n)
 // How deep the point lies among its surroundings, near and wider around.
 let shut=0
 for(const h of [.02,.045,.09])shut+=max(0,1-field(x+n[0]*h,y+n[1]*h,z+n[2]*h)/h)/3
 const ahead=z>.2,edge=.012*sin(41*x+9*z)+.008*sin(90*z)
 const sock=1-smoothstep(y+edge,ahead?.44:.5,ahead?.66:.74)
 const t=.61*(z-.985)-.79*(y-1.845),q=-.61*(y-1.845)-.79*(z-.985)
 const nose=y>1.2&&z>.95?smoothstep(t+.25*q,.47,.6):0
 const rims=y>1.86&&hypot(x-(x>0?.064:-.064),0)>.018?.35:0
 const horn=hooves.some(f=>f(abs(x),y,z)<.0035)&&y<.089?1:0
 colors.push(max(sock,nose,rims),horn,clamp(1-.85*shut,0,1))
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
const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));mesh.name='horse'
const root=new T.Group();root.add(mesh)
const glb=await compress(await new GLTFExporter().parseAsync(root,{binary:true}),{horse:{bits:16,error:.0011,fine:true}})
writeFileSync('horse.glb',glb)
console.log(points.length/3,'vertices before,',glb.length,'bytes')
