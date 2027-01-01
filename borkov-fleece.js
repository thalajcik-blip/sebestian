// The sheepskin of Havelka in winter: a woolly border sewn to the very edge of his
// waistcoat and around his cap. One band of curls, not loose beads, and none at the
// armholes, where the sleeve would push through it with every move of the arm.
import * as T from 'three'
import {sheet} from './spring-girl.js'

const {sin,cos,PI,round}=Math,V=T.Vector3
// A flat band of wool along a closed line. `w` is its width, `h` how far it stands off
// the cloth and `away(p)` the way out from the body.
function wool(line,{w,h,dark,light,away}){
 const parts=[],path=new T.CatmullRomCurve3(line,true),length=path.getLength(),rows=round(length/.004)
 const p=new V(),along=new V(),out=new V(),side=new V(),a=new T.Color(dark),b=new T.Color(light),turns=round(length/.013)
 let last=-1
 sheet(g=>parts.push(g),10,rows,(u,v,tone)=>{
  if(v!==last){last=v;path.getPointAt(v%1,p);path.getTangentAt(v%1,along);out.copy(away(p)).normalize();side.crossVectors(out,along).normalize()}
  // Whole numbers of curls around the line, so that its ends meet.
  const f=2*PI*u,s=2*PI*turns*(v%1),curl=.5+.5*sin(s+1.9*sin(2*f+2*PI*3*v))*cos(2*f+1.5*sin(s*2))
  const r=.78+.44*curl;tone.copy(a).lerp(b,curl)
  const x=.5*w*cos(f)*r,y=h*(.3+.7*sin(f)*r)
  return [p.x+side.x*x+out.x*y,p.y+side.y*x+out.y*y,p.z+side.z*x+out.z*y]
 })
 const o=new T.Mesh(parts[0],new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));o.receiveShadow=true
 return o
}
// Up one front of the waistcoat, around the neck, down the other and along the hem.
export function lined(root){
 const vest=root.getObjectByName('vest'),{n,m}=vest.userData.grid,p=vest.geometry.attributes.position,line=[]
 const at=(i,j)=>line.push(new V().fromBufferAttribute(p,j*(n+1)+i))
 for(let j=0;j<m;j+=2)at(0,j)
 for(let i=0;i<n;i+=4)at(i,m)
 for(let j=m;j>0;j-=2)at(n,j)
 for(let i=n;i>0;i-=4)at(i,0)
 const o=wool(line,{w:.027,h:.0085,dark:0xb9a684,light:0xf3ead6,away:q=>new V(q.x*.8,0,q.z)});o.name='fleece';vest.parent.add(o);return o
}
// Around a cap of the radius r, longer from front to back.
export const rim=(r,y,w)=>wool(Array.from({length:28},(_,i)=>{const a=2*PI*i/28;return new V(r*sin(a),y,r*1.1*cos(a)-.008)}),{w,h:.014,dark:0x4f3d2c,light:0x9a805f,away:q=>new V(q.x,0,q.z)})
