// Apolena sells by the wall of Saint Nicholas. She shares the body of the
// village women, but dresses like a townswoman: a white cap with a pleated
// frill over parted black hair, a printed jacket, a crossed neckerchief and a
// striped apron with a purse. Her face is full, with dark brows.
import * as T from 'three'
import {tailored} from './village-cloth.js'
import {pieces} from './summer-lads.js'

const {sin,cos,PI,abs}=Math,{smoothstep,lerp}=T.MathUtils
const bell=x=>Math.exp(-x*x)
// What villager() leaves out for her.
export const apolenaLook={kerchief:false,laces:false,vest:false,skirt:0x5a2e3a,belt:0x3c4a38,apron:'#e4dcc8',size:[.95,.875,1.05]}

function pattern(size,paint,repeat){
 const c=document.createElement('canvas');c.width=c.height=size
 paint(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.repeat.set(...repeat);map.anisotropy=4
 return map
}
// Small sprigs on ochre calico, narrow blue stripes on the apron.
const calico=()=>pattern(64,x=>{
 x.fillStyle='#b9812f';x.fillRect(0,0,64,64)
 for(const [u,v] of [[16,16],[48,48]]){x.fillStyle='#5c2a26';for(let i=0;i<4;i++){const a=i*PI/2+.4;x.beginPath();x.arc(u+4*cos(a),v+4*sin(a),2.6,0,7);x.fill()}x.fillStyle='#f0dfae';x.beginPath();x.arc(u,v,2,0,7);x.fill()}
},[9,8])
const stripes=()=>pattern(64,x=>{x.fillStyle='#ece4d0';x.fillRect(0,0,64,64);x.fillStyle='#46648a';x.fillRect(6,0,13,64);x.fillRect(27,0,3,64);x.fillStyle='#a2493c';x.fillRect(46,0,3,64)},[14,1])

// Rounder cheeks and chin, a broader nose and mouth, heavier dark brows.
function features(face){
 const lining=face.children[0]
 for(const g of [face.geometry,lining.geometry]){
  const {position:p,color:c}=g.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=abs(x),front=smoothstep(z,-.03,.06)
   const jowl=bell((y-1.592)/.034)*smoothstep(u,.012,.06),cheek=bell((u-.05)/.026)*bell((y-1.634)/.024)
   const nose=bell(u/.02)*bell((y-1.64)/.014),mouth=bell((y-1.602)/.016)*bell(u/.036)
   p.setX(i,x*(1+front*(.12*jowl+.04*cheek+.24*nose+.05*mouth)))
   if(g!==face.geometry)continue
   const chin=bell(u/.034)*bell((y-1.556)/.016)
   p.setY(i,p.getY(i)+front*.004*chin)
   p.setZ(i,z+front*(.007*cheek+.005*nose+.003*chin))
   const r=c.getX(i),n=c.getY(i),b=c.getZ(i)
   if(y>1.683&&y<1.722&&z>.05&&r<.2&&n<.16){
    // Straighter and thicker than those of the neighbour.
    p.setY(i,1.7+(p.getY(i)-1.7)*1.45+.003);c.setXYZ(i,.022,.014,.011)
   }else if(y<1.72&&r>.3){
    const rosy=.08*cheek+.05*nose
    c.setXYZ(i,r*.97,n*(.93-rosy),b*(.86-rosy))
   }
  }
  g.computeVertexNormals()
 }
}
// A place on the head: a runs around from the face, phi down from the crown.
function skull(a,phi,r){
 const f=cos(a),back=(1-f)/2
 return [(.1+r+.012*back)*sin(phi)*sin(a),.141+(.15+r)*cos(phi),(.139+r+.026*back)*sin(phi)*f-.012*back]
}
const brow=a=>{const b=(1-cos(a))/2;return 1.17+1.42*b-.2*sin(a)**2+.2*bell((abs(a)-.85)/.34)}
const edge=a=>{const b=(1-cos(a))/2;return .66+1.8*b-.1*sin(a)**2+.05*bell(a/.5)}

export function dressApolena(root){
 const body=root.getObjectByName('shirt').parent,face=root.getObjectByName('head'),head=face.parent
 features(face)
 // Black hair combed from the parting over the ears into the cap.
 {
  const k=pieces(),g=k.sheet(0xffffff,160,18,(u,t)=>{
   const a=2*PI*u-PI,comb=.0022*sin(26*Math.sqrt(abs(a))+9*t)*(1-t),part=.006*bell(a/.045)
   return skull(a,lerp(brow(a),edge(a)*.8,t),.004+.007*sin(PI*Math.min(1,.12+t))**.7+comb-part)
  })
  const c=g.attributes.color,tone=new T.Color(),dark=new T.Color(0x1c1512),light=new T.Color(0x46352a)
  for(let i=0;i<c.count;i++){
   const u=(i%161)/160,a=2*PI*u-PI,t=(i/161|0)/18
   tone.copy(dark).lerp(light,.35+.35*sin(52*Math.sqrt(abs(a))+13*t))
   if(abs(a)<.022)tone.set(0xb98a72)
   tone.toArray(c.array,i*3)
  }
  k.build(head,'hair-dark')
 }
 // The cap: a full crown gathered at the band, a pleated frill, a ribbon.
 {
  const k=pieces(),linen=0xf2ecdf,plum=0x7b2b45
  k.sheet(linen,96,20,(u,t)=>{
   const a=2*PI*u-PI,b=(1-cos(a))/2,puff=sin(PI*Math.min(1,t*.9+.02))**.6
   return skull(a,edge(a)*(1-t),.012+(.007+.013*b)*puff+.0026*sin(34*a)*(1-t)**2*smoothstep(t,0,.12))
  })
  // Two layers of the frill stand off the band towards the face.
  for(const [out,rise,n,shift] of [[.034,.012,46,0],[.024,.019,38,1]])k.sheet(shift?0xfffaf0:linen,320,3,(u,t)=>{
   const a=2*PI*u-PI,wave=sin(n*a+shift),phi=edge(a)+t*out/.13
   return skull(a,phi,.013+rise*t+.0055*wave*t)
  })
  k.sheet(plum,96,2,(u,t)=>skull(2*PI*u-PI,edge(2*PI*u-PI)-.015-.1*t,.0165+.002*sin(PI*t)))
  // A bow over the left temple.
  const [x,y,z]=skull(.72,edge(.72)-.06,.024)
  for(const s of [-1,1]){k.ball(plum,x+.003*s,y+.017*s,z-.012*s,.008,.017,.013,10);k.ribbon(plum,[[x,y,z],[x+.008,y-.03,z-.008*s],[x+.012,y-.062,z-.016*s]],.013,[0,.2,1])}
  k.ball(plum,x+.004,y,z,.007,.008,.008,8)
  k.build(head,'cap-town')
 }
 // The jacket closes in front over the shirt. Its sleeves wear the same print.
 const print=new T.MeshStandardMaterial({map:calico(),roughness:.9,side:T.DoubleSide}),arm=tailored(print.clone(),'sleeve')
 const rows=[[-.075,.236,.186],[-.02,.222,.168],[.067,.226,.165],[.162,.21,.166],[.27,.218,.186],[.35,.222,.186],[.43,.206,.162],[.49,.18,.12],[.525,.115,.092]]
 {
  const g=new T.PlaneGeometry(1,1,72,rows.length-1),p=g.attributes.position
  rows.forEach(([y,w,d],j)=>{for(let i=0;i<=72;i++){const a=2*PI*i/72,k=1+.03*(j<2?1:0)*sin(14*a);p.setXYZ(j*73+i,w*sin(a)*k,y,d*cos(a)*k)}})
  g.computeVertexNormals()
  const m=new T.Mesh(g,print);m.castShadow=m.receiveShadow=true;m.name='jacket';body.add(m)
 }
 for(const s of [-1,1]){
  const sleeve=root.getObjectByName('sleeve'+s),p=sleeve.geometry.attributes.position
  sleeve.geometry=sleeve.geometry.clone()
  const uv=new Float32Array(p.count*2)
  for(let i=0;i<p.count;i++){uv[2*i]=Math.atan2(p.getZ(i),p.getX(i)-s*.215)/(2*PI)*.55;uv[2*i+1]=p.getY(i)*1.7}
  sleeve.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));sleeve.material=arm
 }
 root.getObjectByName('collar').visible=false
 // A cream neckerchief with a plum border, crossed and tucked in at the waist.
 const k=pieces()
 for(const s of [-1,1]){
  const lift=s>0?.007:0
  const c=new T.CatmullRomCurve3([[s*.098,.532,-.06],[s*.106,.548,.012],[s*.09,.5,.106],[s*.055,.39,.184+lift],[s*.004,.27,.197+lift],[-s*.05,.15,.181+lift],[-s*.075,.075,.166]].map(v=>new T.Vector3(...v)))
  const band=(color,from,to,rise,n)=>k.sheet(color,n,30,(u,t)=>{
   const q=c.getPoint(t),d=c.getTangent(t),out=new T.Vector3(q.x*.8,0,q.z).normalize(),side=new T.Vector3().crossVectors(out,d).normalize()
   const v=lerp(from,to,u),w=(.112+.03*smoothstep(t,.1,.4))*(1-.4*t)*v,h=rise+.011*(1-4*v*v)+.0045*sin(v*22+t*4)
   return [q.x+side.x*w+out.x*h,q.y+side.y*w,q.z+side.z*w+out.z*h]
  })
  band(0xeadfc6,-.5,.5,0,16)
  for(const e of [-1,1])band(0x7b2b45,e*.36,e*.45,.0022,3)
 }
 k.sheet(0xeadfc6,14,12,(u,t)=>{const w=.1*(1-t)+.004;return [(u-.5)*2*w,.54-.36*t,-.118-.065*smoothstep(t,0,.4)+.02*(2*u-1)**2*(1-t)]})
 // Red glass beads at the neck.
 for(let i=0;i<19;i++){const a=(i/18-.5)*2.5;k.ball(0x9c2f2b,.083*sin(a),.558-.022*cos(a),.012+.082*cos(a),.0078,.0078,.0078,8)}
 k.build(body,'neckerchief')
 // The apron is the second skirt piece of villager(), the purse hangs beside it.
 const apron=root.children.find(m=>m.isMesh&&m.material.map)
 apron.material.map=stripes();apron.material.needsUpdate=true
 const bag=pieces()
 bag.loft(0x6b4326,[[.985,.03,.02,.2,.165],[.96,.045,.026,.205,.18],[.9,.058,.034,.21,.2],[.85,.05,.03,.212,.212],[.835,.002,.002,.212,.212]],18)
 bag.sheet(0x7d5232,12,6,(u,t)=>[.205+(u-.5)*.104*(1-.25*t),.98-.075*t,.19+.036*(1-(2*u-1)**2)+.022*t])
 bag.ball(0xc9a75e,.207,.905,.252,.008,.008,.006,8);bag.cord(0x4a2f1b,.004,[[.18,1.045,.13],[.19,1.01,.155],[.2,.97,.18]])
 bag.build(root,'purse')
}
