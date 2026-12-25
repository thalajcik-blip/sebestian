// The carter of chapter II: a fair-haired man with a hussar's moustache, all in
// light linen, with a blue kerchief, a broad belt and a wide straw hat.
import * as T from 'three'
import {pieces,comb,brows} from './summer-lads.js'

const {sin,cos,PI,abs}=Math,{lerp}=T.MathUtils
const straw=0xc89c56,linen=0xcfc19f,blue=0x2c5288
export const carterLook={vest:false,shaven:true,hair:straw,trousers:linen}
// His son takes after him.
export const carterSon={hair:0xb88a4c,light:0xdcb878}

function moustache(head){
 const k=pieces()
 for(const s of [-1,1])for(let i=0;i<13;i++){
  // Combed away from the nose, twisted together and turned up at the ends.
  const f=i/12-.5,g=1-abs(f)
  k.cord([0xd7b06a,straw,0xa97c3f][i%3],.0029,[
   [s*.002,.0835+.004*f,.1385+.003*g],[s*.016,.081+.0125*f,.1385+.005*g],[s*.034,.0745+.011*f,.131+.004*g],
   [s*.052,.0725+.007*f,.117+.002*g],[s*.068,.08+.003*f,.105],[s*.0755,.0925,.1+.001*f],[s*.0725,.1025,.1015],[s*.066,.103,.105]],22)
 }
 for(const s of [-1,1])k.ball(straw,s*.066,.103,.105,.0028)
 k.build(head,'moustache',false)
}
// The brim is wide and dips a little in front and behind.
function hat(){
 const k=pieces(),plait=0xd9b66e
 const rows=[[.222,.176,.206],[.211,.168,.198],[.207,.145,.176],[.208,.101,.135],[.232,.1,.134],[.285,.096,.129],[.308,.082,.112],[.314,.055,.08],[.3,.001,.001]]
 const loft=(color,list)=>k.sheet(color,48,list.length-1,(u,t)=>{
  const [y,w,d]=list[Math.round(t*(list.length-1))],a=-2*PI*u,rim=Math.max(0,(w-.11)/.066)
  return [w*sin(a),y-.017*rim*cos(a)**2+.012*rim*sin(a)**2,d*cos(a)]
 })
 loft(plait,rows);loft(0xb08c4c,[[.22,.176,.206],[.206,.166,.196],[.202,.092,.122]])
 loft(blue,[[.21,.104,.138],[.236,.1025,.1365]])
 return k
}

export function dressCarter(root){
 const part=n=>root.getObjectByName(n),head=part('head').parent,body=part('shirt').parent,cap=part('cap')
 part('collar').visible=false
 comb(root,'waves',straw);brows(root,straw);moustache(head)
 const holder=new T.Group(),made=hat().build(holder,'hat')
 cap.updateMatrix()
 cap.geometry=made.geometry.applyMatrix4(cap.matrix.clone().invert());cap.material=made.material
 // Linen up to the belt.
 const waist=part('waist'),g=waist.geometry=waist.geometry.clone(),n=g.attributes.position.count,c=new Float32Array(3*n),tone=new T.Color(linen)
 for(let i=0;i<n;i++)tone.toArray(c,3*i)
 g.setAttribute('color',new T.BufferAttribute(c,3))
 const b=pieces(),leather=0x5b341c
 b.loft(leather,[[1.036,.203,.151],[1.03,.211,.159],[.974,.214,.161],[.968,.207,.154]],44)
 for(const y of [.98,1.024])b.loft(0x8a5a30,[[y+.0022,.2155,.1625],[y-.0022,.2155,.1625]],44)
 const brass=0xd0a24c
 b.cord(brass,.0045,[[-.026,.977,.165],[.026,.977,.165],[.026,1.028,.163],[-.026,1.028,.163],[-.026,.977,.165]],32)
 b.cord(brass,.0035,[[-.026,1.002,.167],[.02,1.002,.169]],3)
 b.build(waist.parent,'belt')
 // A dotted kerchief, knotted in front with both corners on the chest.
 const k=pieces()
 k.loft(blue,[[.575,.084,.087],[.558,.092,.095],[.538,.098,.102],[.526,.095,.1]],32)
 k.ball(0x34609c,0,.531,.112,.019,.017,.015,10)
 for(const s of [-1,1]){
  const points=[[s*.006,.528,.12],[s*.026,.488,.15],[s*.044,.436,.167]]
  k.ribbon(s>0?blue:0x34609c,points,.036)
  for(let i=1;i<7;i++){
   const f=i/7,j=f<.5?0:1,q=[0,1,2].map(m=>lerp(points[j][m],points[j+1][m],2*f-j))
   k.ball(0xeee6d2,q[0]+.009*(i%2?1:-1),q[1],q[2]+.004,.0027,.0027,.0015,6)
  }
 }
 for(let i=0;i<26;i++){const a=2*PI*i/26;k.ball(0xeee6d2,.0985*sin(a),.546+.009*(i%2),.1025*cos(a),.0026,.0026,.002,6)}
 k.build(body,'kerchief')
}
