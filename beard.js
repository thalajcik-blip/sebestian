// Beards of the village men. Every lock grows out of the skin where a beard
// would: from the hair at the temple past the ear, along the jaw to the chin
// and over the lip. Coordinates are those of the head joint, the mouth is at
// .065 and the hair in front of the ear ends at about .12.
import * as T from 'three'
import {onQuality} from './settings.js'

const {sin,cos,PI,abs,exp}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const V=T.Vector3
const bell=x=>exp(-x*x)

// Upper edge of the beard on the cheek by depth: high at the ear, then falling
// in a soft arc to the corner of the mouth.
const edge=[[0,.2],[.03,.2],[.04,.15],[.052,.112],[.07,.09],[.09,.079],[.108,.074],[.2,.07]]
function cheek(z){
 const i=Math.max(1,edge.findIndex(([a])=>a>=z)),[a,p]=edge[i-1],[b,q]=edge[i]
 return lerp(p,q,smoothstep(z,a,b))
}
// 0 on bare skin to 1 in the middle of the beard. style leaves parts out:
// full, chops (whiskers and moustache with a shaven chin) or moustache.
function cover(style,u,y,z){
 const lip=smoothstep(y,.0715,.0755)*(1-smoothstep(y,.086,.0925))*(1-smoothstep(u,.03,.041))*smoothstep(z,.09,.1)
 if(style==='moustache')return lip
 // In front of the ear, below it a little farther back.
 const back=lerp(-.004,.012,smoothstep(y,.055,.085))
 let d=(1-smoothstep(y,cheek(z)-.009,cheek(z)+.003))*smoothstep(z,back-.003,back+.005)*(1-smoothstep(y,.165,.18))
 d*=smoothstep(u,.012,.02)*smoothstep(y,.09,.1)+1-smoothstep(y,.09,.1)
 // Bare lips and the hollow under the lower one.
 d*=1-(1-smoothstep(u,.03,.0385))*smoothstep(y,.043,.049)*smoothstep(z,.085,.095)
 if(style==='chops')d*=smoothstep(u,.037,.05)
 return Math.max(d,lip)
}

// look: color of the beard, hair at the temple, style, length of the locks on
// the chin and wax for the ends of the moustache, 0 hanging to 1 curled up. fine is a slim
// moustache combed out to the sides.
// Returns the mesh, whose morphs follow the mouth of the face.
export function beard(face,head,{color,hair=color,style='full',length=.026,wax=0,fine=false,seed=1}){
 seed=1844+seed*97
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const g=face.geometry,{position:p,normal:n,color:dye}=g.attributes,index=g.index,skin=face.userData.skinVertices
 const morphs=g.morphAttributes.position??[]
 face.updateMatrix()
 const tone=new T.Color(color),temple=new T.Color(hair),c=new T.Color(),q=new V()
 // Stubble shades the skin between the locks, without a hard border.
 const depth=new Float32Array(skin)
 for(let i=0;i<skin;i++){
  q.fromBufferAttribute(p,i).applyMatrix4(face.matrix)
  if(q.z<-.012||q.y>.2)continue
  const d=depth[i]=cover(style,abs(q.x),q.y,q.z)
  if(d<.01)continue
  c.copy(tone).lerp(temple,smoothstep(q.y,.1,.15)).multiplyScalar(.62)
  const k=.9*smoothstep(d+.16*sin(i*7.3),.1,.95)
  dye.setXYZ(i,lerp(dye.getX(i),c.r,k),lerp(dye.getY(i),c.g,k),lerp(dye.getZ(i),c.b,k))
 }
 // Places for the locks, spread evenly by the area of the skin.
 const corner=[new V(),new V(),new V()],ab=new V(),ac=new V(),roots=[]
 const gap=style==='moustache'?.0017:.0025
 for(let i=0;i<index.count;i+=3){
  const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  if(t[0]>=skin||t[1]>=skin||t[2]>=skin||depth[t[0]]+depth[t[1]]+depth[t[2]]<.05)continue
  corner.forEach((v,j)=>v.fromBufferAttribute(p,t[j]).applyMatrix4(face.matrix))
  const area=ab.subVectors(corner[1],corner[0]).cross(ac.subVectors(corner[2],corner[0])).length()/2
  for(let k=Math.floor(area/(gap*gap)+rand());k>0;k--){
   let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
   const w=[1-u-v,u,v],at=new V(),out=new V(),move=morphs.map(()=>new V())
   w.forEach((f,j)=>{
    at.addScaledVector(corner[j],f);out.addScaledVector(q.fromBufferAttribute(n,t[j]),f)
    morphs.forEach((m,l)=>move[l].addScaledVector(q.fromBufferAttribute(m,t[j]),f))
   })
   const d=cover(style,abs(at.x),at.y,at.z)
   if(rand()>d*1.25||fine&&at.y>.069&&(at.y>.0835-.05*abs(at.x)||rand()<.35))continue
   roots.push({at,out:out.normalize(),move,d})
   // A long beard hangs in several layers of locks.
   if(length>.04&&at.y<.05&&abs(at.x)<.055&&at.z>.05)for(let e=0;e<3;e++)roots.push({at,out,move,d,layer:rand()})
  }
 }
 // The first locks stay on every detail level, so mix them.
 for(let i=roots.length-1;i>0;i--){const j=rand()*(i+1)|0;[roots[i],roots[j]]=[roots[j],roots[i]]}
 const rows=5,count=roots.length,verts=count*rows*2
 const P=new Float32Array(3*verts),N=new Float32Array(3*verts),C=new Float32Array(3*verts),I=new Uint32Array(count*(rows-1)*6)
 const M=morphs.map(()=>new Float32Array(3*verts))
 const flow=new V(),side=new V(),spot=new V(),wide=new V(),up=new V()
 roots.forEach(({at,out,move,d,layer=0},r)=>{
  const u=abs(at.x),s=Math.sign(at.x)||1
  const lip=at.y>.069&&u<.043&&at.z>.09,chin=bell(u/.045)*(1-smoothstep(at.y,.03,.06))*smoothstep(at.z,.04,.085)
  const short=smoothstep(at.y,.07,.15)
  let long=lerp(.021,.0125,short)+(length-.021)*chin
  if(lip)long=.014+.016*u/.036
  long*=(.75+.5*rand())*lerp(.6,1,d)*(1-.35*layer)
  // Down the cheek and towards the chin, sideways over the lip.
  if(lip)flow.set(s*(.75+.5*u/.036),fine?-.2:-.42,.08);else flow.set(-s*.12*(1-short),-1,.32*(1-chin)*(1-short)+.1*chin)
  flow.x+=.24*(rand()-.5);flow.z+=.2*(rand()-.5)
  flow.addScaledVector(out,-flow.dot(out)*(lip?.9:lerp(.95,.45,chin))).normalize()
  side.crossVectors(out,flow).normalize()
  const lift=lip?(fine?.0032:.0055)+.002*rand():lerp(.0062,.0018,short)*(.6+.8*rand())*lerp(.35,1,d)+(.004+.016*layer)*chin
  const curl=(rand()-.5)*.22,wave=rand()*6.3,half=(lip?.0011:.00135)*(.8+.5*rand())*(1+.7*chin*smoothstep(length,.04,.08))
  c.copy(tone).lerp(temple,smoothstep(at.y+.02*(rand()-.5),.1,.15)).multiplyScalar(.86+.62*rand()**1.3)
  for(let j=0;j<rows;j++){
   const t=j/(rows-1),a=long*t
   spot.copy(at).addScaledVector(flow,a).addScaledVector(out,-.0006+lift*sin(PI*Math.min(1,.12+.72*t)))
   spot.addScaledVector(side,long*curl*t*t+.0012*sin(wave+5*t)*t)
   if(lip)spot.y+=wax*.55*long*t*t*smoothstep(u,.012,.03)
   // Long locks draw together and hang in front of the chest.
   if(length>.04&&chin>.2){spot.x*=1-.45*chin*t*t;spot.z+=.22*long*chin*t}
   const w=half*(1-t**2.2)
   up.copy(out).addScaledVector(flow,.35*(t-.35)).normalize()
   for(const e of [0,1]){
    const v=(r*rows+j)*2+e,k=3*v
    wide.copy(side).multiplyScalar(e?w:-w)
    P[k]=spot.x+wide.x;P[k+1]=spot.y+wide.y;P[k+2]=spot.z+wide.z
    const b=(e?.45:-.45)
    N[k]=up.x+side.x*b;N[k+1]=up.y+side.y*b;N[k+2]=up.z+side.z*b
    const f=.72+.4*t;C[k]=c.r*f;C[k+1]=c.g*f;C[k+2]=c.b*f
    move.forEach((m,l)=>{M[l][k]=m.x;M[l][k+1]=m.y;M[l][k+2]=m.z})
   }
   if(j)I.set([-2,0,-1,-1,0,1].map(o=>(r*rows+j)*2+o),(r*(rows-1)+j-1)*6)
  }
 })
 const locks=new T.BufferGeometry()
 locks.setAttribute('position',new T.BufferAttribute(P,3))
 locks.setAttribute('normal',new T.BufferAttribute(N,3))
 locks.setAttribute('color',new T.BufferAttribute(C,3))
 locks.setIndex(new T.BufferAttribute(I,1))
 if(M.length){locks.morphAttributes.position=M.map(a=>new T.BufferAttribute(a,3));locks.morphTargetsRelative=true}
 const mesh=new T.Mesh(locks,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}))
 mesh.name='beard';mesh.receiveShadow=true
 head.add(mesh)
 // A long beard needs a body behind its locks, a moustache has none.
 if(length>.04&&style!=='moustache'){
  const core=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({color:tone.clone().multiplyScalar(.5),roughness:1}))
  core.scale.set(.03,length*.42,.016);core.position.set(0,.025-length*.3,.09+.06*length);core.rotation.x=-.2
  core.receiveShadow=true;head.add(core)
 }
 onQuality(({hair:share})=>locks.setDrawRange(0,Math.ceil(count*(.45+.55*share))*(rows-1)*6))
 return mesh
}
