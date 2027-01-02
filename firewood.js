// Split firewood stacked under a roof: round logs, halves and quarters. Bark lies
// on the round side, pale wood with its grain where the axe went through, and the
// sawn ends show their rings around the heart. Both materials are those of the
// felled oaks, so the stack costs two draws and no picture of its own.
import * as T from 'three'
import {oakBark,oakCut} from './summer-logs.js'

const {sin,cos,PI,hypot}=Math
// `logs` lie along x: {x, y, z, r, part: 1 | .5 | .25, turn, length, shade, seed}.
export function firewood(root,logs){
 const bark={p:[],u:[],c:[],n:[]},wood={p:[],u:[],c:[],n:[]}
 const tri=(to,points,uvs,tint,shade)=>{
  const [a,b,d]=points,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1
  points.forEach((q,i)=>{to.p.push(...q);to.u.push(...uvs[i]);to.n.push(n[0]/l,n[1]/l,n[2]/l);const s=shade*(tint[3]?.[i]??1);to.c.push(tint[0]*s,tint[1]*s,tint[2]*s)})
 }
 for(const o of logs){
  const wide=o.part===1?2*PI:o.part===.5?PI:PI/2,steps=o.part===1?14:o.part===.5?8:5,half=o.length/2
  // The heart of a split piece is at its edge, so it is moved back to the middle.
  const off=o.part===1?0:o.part===.5?.42:.6,rim=[]
  for(let i=0;i<=steps;i++){
   const a=(i/steps-.5)*wide,wave=o.part===1&&i===steps?0:i,r=o.r*(1+.05*sin(wave*2.1+o.seed)+.03*sin(wave*4.7+o.seed*3))
   rim.push([r*cos(a)-off*o.r,r*sin(a)])
  }
  const heart=[-off*o.r,0],c=cos(o.turn),s=sin(o.turn),skew=.03*sin(o.seed*5)
  const at=([a,b],side)=>[o.x+side*half,o.y+a*c-b*s,o.z+a*s+b*c+side*skew]
  const ring=([a,b])=>[.48+(a-heart[0])/o.r*.46,.47+b/o.r*.46]
  const pale=[1.16*o.shade,1.1*o.shade,1.02*o.shade],skin=[.95,.92,.9]
  for(let i=0;i<steps;i++){
   const [q,w]=[rim[i],rim[i+1]],v0=(i+o.seed)*.05,v1=v0+.05
   for(const side of [1,-1])tri(wood,side>0?[at(heart,1),at(q,1),at(w,1)]:[at(heart,-1),at(w,-1),at(q,-1)],side>0?[ring(heart),ring(q),ring(w)]:[ring(heart),ring(w),ring(q)],pale,1)
   const A=at(q,-1),B=at(w,-1),C=at(w,1),D=at(q,1),u0=o.seed*.37,u1=u0+o.length*.9
   tri(bark,[A,B,C],[[u0,v0],[u0,v1],[u1,v1]],skin,o.shade);tri(bark,[A,C,D],[[u0,v0],[u1,v1],[u1,v0]],skin,o.shade)
  }
  // The split sides. Close to the edge of the picture the rings run nearly
  // straight and no crack reaches, so they pass for long grain.
  if(o.part<1)for(const [q,first] of [[rim[0],false],[rim[steps],true]]){
   const [a,b]=first?[q,heart]:[heart,q],A=at(a,-1),B=at(b,-1),C=at(b,1),D=at(a,1),v=p=>p===heart?.885:.975,l=.3+.02*(o.seed%5)
   tri(wood,[A,B,C],[[l,v(a)],[l,v(b)],[l+.3,v(b)]],pale,.95);tri(wood,[A,C,D],[[l,v(a)],[l+.3,v(b)],[l+.3,v(a)]],pale,.95)
  }
 }
 for(const [to,material] of [[bark,oakBark()],[wood,oakCut()]]){
  const g=new T.BufferGeometry();for(const [name,data,size] of [['position',to.p,3],['normal',to.n,3],['color',to.c,3],['uv',to.u,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=true;root.add(m)
 }
}
