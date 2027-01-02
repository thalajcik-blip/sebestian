// Jeník: tousled hair, an open waistcoat over his shirt, breeches and boots.
// The face and the arms are shared with the girls. Dimensions in centimetres.
import * as T from 'three'
import {between,sheet,strand,disc,headRows,childFace,lively} from './spring-girl.js'

const {sin,cos,PI,abs,min,max,asin,hypot,atan2}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const V=T.Vector3
const linen=0xf1e4ca,skin=0xe9b08b,brass=0xc99b45,red=0xa93a2f,leather=0x5a3221

// look.plain is another boy: straight hair cut round under a bowl, a shirt with
// braces in place of the waistcoat and the kerchief, and bare feet.
export function boyHead(head,look,model){
 const hair=look.hair||0x98602d,light=look.light||0xba813e
 const body=model(head),{add}=body
 childFace(body,look,true)
 // Short hair falls from the whorl at the back of the crown.
 const dark=new T.Color(hair).multiplyScalar(.82),bright=new T.Color(light),whorl=[1.4,-3.4]
 const edge=a=>{const f=abs(a)/PI;if(look.plain)return lerp(5.9,-2.4,smoothstep(f,.24,.44));return lerp(lerp(6.6,2.6,smoothstep(f,.12,.3)),lerp(1.6,-5,smoothstep(f,.5,.7)),smoothstep(f,.33,.46))}
 const over=(a,y,lift=0)=>{
  const [w,d,z]=between(headRows,min(11.98,y)),top=smoothstep(y,8,12.6),r=Math.sqrt(max(0,1-((y+.6)/13.3)**2))
  return new V((lerp(w+.8,10*r,.35+.65*top)+lift)*sin(a),y+lift*top,(lerp(d+.8,10.4*r,.35+.65*top)+lift)*cos(a)+lerp(z,-.5,top)-.8*smoothstep(-cos(a),-.3,.8)*r)
 }
 sheet(add,80,18,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(edge(a),12.65,1-(1-j)**1.5),p=over(a,y),b=atan2(p.x-whorl[0],p.z-whorl[1])
  const lock=sin(b*17+1.2*sin(b*5)+.12*y),k=1+.028*lock*smoothstep(j,0,.1)*(1-smoothstep(j,.9,1))-.05*(1-smoothstep(j,0,.12))
  tone.copy(dark).lerp(bright,clamp(.3+.45*lock,0,1)*.75)
  return [p.x*k,1+(p.y-1)*k,p.z*k]
 })
 // Locks over the edge, long ones swept across the forehead.
 const tones=[hair,light,hair,new T.Color(hair).multiplyScalar(.8)]
 const lock=(a,b,from,to,r,lift,i)=>{
  const points=[]
  for(let k=0;k<=4;k++){const f=k/4;points.push(over(lerp(a,b,f**1.2),lerp(from,to,f),.1-.5*(1-smoothstep(f,0,.2))+lift*sin(PI*min(1,f*.9+.1))-.3*smoothstep(f,.8,1)).toArray())}
  strand(add,tones[i%4],f=>r*(.12+.88*smoothstep(f,0,.38))*(1-smoothstep(f,.5,1)*.94),points,5,12)
 }
 for(let i=0;i<13;i++){
  const u=i/12,a=lerp(-.92,.92,u)
  if(look.plain){lock(a*.5,a*1.02,12.1,4.3+.35*sin(i*2.3)-.9*abs(2*u-1)**3,1.5,.85+.12*sin(i*1.7),i);continue}
  lock(a+.5,a-.1,11.4-.5*abs(u-.4),4.1+1.1*sin(i*2.3)+2.2*u*u,1.35,.75+.25*sin(i*1.7),i)
 }
 // Two rows, one over the other, so that the back does not look like a cap.
 for(let i=0;i<18;i++){
  const a=1.35+i/17*(2*PI-2.7),low=edge(a)
  lock(a+.1*sin(i*2.1),a+.2*sin(i*1.4),10.6-.8*sin(i*1.9),low+4.6+1.3*sin(i*2.9),1.35,.3,i)
 }
 for(let i=0;i<26;i++){
  const u=i/25,a=1.05+u*(2*PI-2.1),low=edge(a)
  lock(a-.12,a+.1*sin(i*1.9),low+6.8+1.6*sin(i*2.7),low-.6-.6*sin(i*1.3),1.25,.22,i+1)
 }
 // A few that never lie flat.
 if(!look.plain)for(let i=0;i<5;i++){
  const b=i*1.256+.3,x=whorl[0]+.6*cos(b),z=whorl[1]+.6*sin(b)
  strand(add,i%2?light:hair,f=>.62*(1-f)**.8+.03,[[x,11.4,z],[x+1.1*cos(b),13.2,z+1.1*sin(b)],[x+2.6*cos(b),14+.4*sin(i*2),z+2.6*sin(b)]],5,8)
 }
 return lively(head,model,body.finish())
}

// A bare foot with its toes, `up` is the height of its middle.
function bare(oval,at,s,up){
 oval(skin,...at(0,up,2.6),2.9,1.9,6);oval(skin,...at(0,up+.3,-2),2.4,2.3,3)
 for(let i=0;i<5;i++)oval(skin,...at(s*(-2+i*1.05),up-.7,8.1-.28*i*i+.1*i),i?.6:.85,i?.65:.85,1.05)
}
export function boyLeg({add,oval,form},look,s,x,z){
 const turn=s*.14,sole=0x24160f,pants=new T.Color(look.trousers||0x684d36)
 const at=(u,y,w)=>[x+u*cos(turn)+w*sin(turn),y,z+w*cos(turn)-u*sin(turn)]
 if(look.plain){
  bare(oval,at,s,2.2);form(skin,[[2.6,2.5,2.9,x,z],[7,2.5,2.8,x,z],[15,3.4,3.7,x,z],[23,3.9,4.2,x,z],[30,4.1,4.4,x,z]])
 }else{
 oval(sole,...at(0,1,2),4.4,1.1,8.9,0,0,turn);oval(sole,...at(0,1.2,-4.2),3.3,1.4,3,0,0,turn)
 oval(leather,...at(0,3.2,2),4.2,3,8.6,0,0,turn);oval(0x6c3f29,...at(0,3.6,7),3.45,2.5,3.5,0,0,turn)
 // High boots, creased around the ankle, with a turned-down top.
 sheet(add,28,14,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(3,27,j),[w,d]=between([[3,3.9,4.7],[8,3.75,4.2],[13,3.9,4.3],[20,4.9,5.2],[27,5,5.4]],y),k=1+.05*sin(y*1.9+cos(a)*1.3)*(1-smoothstep(y,9,17))
  tone.set(leather).multiplyScalar(.9+.16*sin(y*1.9+cos(a)*1.3)*(1-smoothstep(y,9,17)))
  return [x+w*k*sin(a),y,z+d*k*cos(a)]
 })
 form(0x7a4b30,[[23.6,5.5,5.9,x,z],[24,5.6,6,x,z],[27.4,5.35,5.75,x,z],[27.8,5,5.3,x,z]])
 }
 // Breeches gathered below the knee, with a seam and a band.
 sheet(add,36,14,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(27.5,69,j),[w,d,u,q]=between([[27.5,4.6,5.1,8,z],[30,5.9,6.4,8,z+.2],[36,6,6.6,8,z+.8],[42,6.7,7,8,z*.9],[55,7.1,7.8,6.8,z*.4],[62,6.4,7.9,6.2,.3],[69,5.6,7.6,5.8,0]],y)
  const gather=(1-smoothstep(y,28,36))*sin(13*a),crease=.022*sin(y*.8+2*cos(a))*(1-smoothstep(abs(y-41),2,9)),k=1+.05*gather+crease+.012*sin(5*a+y*.1)
  tone.copy(pants).multiplyScalar(.92+.09*gather+2*crease);if(abs(sin(a)*s-1)<.012)tone.multiplyScalar(.72)
  return [s*u+w*k*sin(a),y,q+d*k*cos(a)]
 })
 if(look.plain)return
 form(red,[[29.2,5.95,6.45,x,z+.2],[30.2,6.05,6.55,x,z+.2]])
 for(const k of [-1,1])strand(add,red,f=>.34*(1-.3*f),[[x+s*5.8,29.6,z+1],[x+s*6.5,27.6,z+1+.9*k],[x+s*6.7,25.4,z+1+1.4*k]],5,6)
}
export function boyLap({add,oval},look){
 const pants=look.trousers||0x684d36
 for(const s of [-1,1]){
  strand(add,pants,f=>f<.5?lerp(7.6,6.7,f*2):lerp(6.7,5.6,(f-.5)*2),[[s*6.4,63,-4],[s*7,61.5,8],[s*7.6,60.5,18],[s*7.8,55,23.4],[s*7.8,46,24]],14,22)
  if(look.plain){
   strand(add,skin,f=>lerp(4.3,2.7,f),[[s*7.8,48,24],[s*7.8,39,24.1],[s*7.8,27,24.2]],12,8);bare(oval,(u,y,w)=>[s*7.8+u,y,24+w],s,26);continue
  }
  strand(add,red,()=>.4,Array.from({length:13},(_,i)=>[s*7.8+5.7*cos(i*PI/6),46.6,24+5.7*sin(i*PI/6)]),5,24)
  strand(add,leather,f=>lerp(5.2,4,f),[[s*7.8,47,24],[s*7.8,38,24.2],[s*7.8,28,24.4]],12,8)
  oval(leather,s*7.9,28,27,4.2,3.4,8.2)
 }
 oval(pants,0,62,-3,13.6,8,9.5)
}

const chest=[[60,14.2,11.5],[66,13.3,10.7],[71,12.7,10.1],[83,14.4,10.5],[93,14.8,10],[97.2,11,7.9],[98.6,6.2,5.8]]
export function boyChest({add,oval,form,line},look){
 const green=new T.Color(look.vest||0x38504a)
 const on=(x,y,lift=0)=>{const [w,d]=between(chest,y),a=asin(clamp(x/w,-1,1));return new V((w+lift)*sin(a),y,(d+lift)*cos(a))}
 form(skin,[[93,5.2,5.2,0,.4],[98,4.6,4.7,0,.8],[103,4.5,4.6,0,1.2],[109,5.1,5.3,0,1.5]])
 // The shirt, tucked into the breeches.
 sheet(add,48,11,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(62,98.6,j),[w,d]=between(chest,y),k=.985+.012*sin(15*a+.1*y)
  tone.set(linen).multiplyScalar(.92+.08*sin(15*a+.1*y));return [w*k*sin(a),y,d*k*cos(a)]
 })
 // The waistcoat hangs open and has a seam at the back.
 const half=y=>2.7+2.6*smoothstep(y,82,96)
 if(!look.plain)sheet(add,56,12,(i,j,tone)=>{
  const y=lerp(61.5,97.6,j),[w,d]=between(chest,y),gap=asin(half(y)/w),a=lerp(gap,2*PI-gap,i),k=1.035+.035*(1-smoothstep(y,60,72))-.05*smoothstep(y,94,97.6)
  tone.copy(green).multiplyScalar(1-.22*Math.exp(-(((a-PI)/.035)**2))-.1*Math.exp(-(((y-71)/3)**2)))
  return [w*k*sin(a),y,d*k*cos(a)]
 })
 for(const s of [-1,1]){
  const rows=[61.5,67,73,79,85,91,97]
  if(look.plain){
   // Braces over the shoulder, crossed on the back.
   const way=[];for(let k=0;k<=8;k++)way.push(on(s*(7.4-.6*k/8),lerp(62,96.5,k/8),.5));way.push(new V(s*6.6,98.9,0))
   for(let k=0;k<=8;k++){const y=lerp(96.5,62,k/8),[w,d]=between(chest,y),x=s*lerp(6.4,-4.6,k/8);way.push(new V(x,y,-(d+.5)*Math.sqrt(max(0,1-(x/w)**2))))}
   const path=new T.CatmullRomCurve3(way),p=new V();sheet(add,2,60,(u,v,tone)=>{path.getPointAt(v,p);tone.copy(green);return [p.x+(u-.5)*2.3,p.y+.05,p.z]})
  }else{
  line(red,.32,...rows.map(y=>on(s*half(y),y,.6).toArray()))
  for(let i=0;i<6;i++){const p=on(s*(half(65+i*4.7)+1.35),65+i*4.7,.55);oval(brass,p.x,p.y,p.z+.15,.66,.66,.42)}
  for(let i=0;i<6;i++){const y=65+i*4.7;line(red,.13,on(s*half(y),y,.72).toArray(),on(s*(half(y)+1),y,.72).toArray(),on(s*(half(y)+2.6),y,.62).toArray())}
  // A pocket with a stitched flap.
  sheet(add,6,2,(u,v,tone)=>{tone.copy(green).multiplyScalar(.8+.2*v);return on(s*(6+4.4*u),69.6-2.1*(1-v)-.5*sin(PI*u)*(1-v),.85).toArray()})
  }
  // The turned collar of the shirt.
  sheet(add,16,3,(u,v,tone)=>{
   const a=s*(.24+(PI-.24)*u),r=5.2+3.7*v;tone.set(0xfaf1de).multiplyScalar(.98-.08*v)
   return [r*sin(a),100.6+.6*sin(PI*v)-3.1*v,(r-.3)*cos(a)+.7]
  })
 }
 // Three shirt buttons and an embroidered strip between them.
 sheet(add,2,12,(u,v,tone)=>{tone.set(0xfdf6e6);return on((u-.5)*2,lerp(71,95.5,v),.15).toArray()})
 for(let i=0;i<7;i++){const y=73+i*3.2,p=on(0,y,.3);i%2?oval(0xb9a889,p.x,p.y,p.z,.42,.42,.26):disc(add,red,p,new V(0,0,1),.62,.62,PI/4,4)}
 // A kerchief tied under the collar.
 if(!look.plain){
 sheet(add,28,2,(u,v,tone)=>{const a=PI*(2*u-1);tone.set(red).multiplyScalar(.9+.12*sin(9*a));return [(4.95+.5*sin(PI*v))*sin(a),99.2+2*v-1.1*cos(a),(4.95+.5*sin(PI*v))*cos(a)+.9]})
 oval(red,0,98.6,6.8,1.15,.95,.8)
 for(const k of [-1,1])sheet(add,3,6,(u,v,tone)=>{
  tone.set(red).multiplyScalar(.95+.1*u);const w=(.7+1.5*v)*(1-.55*smoothstep(v,.75,1))
  return [k*(.4+2.2*v)+(u-.5)*w,98.3-6.4*v,7.4+2.9*Math.sqrt(v)+.25*sin(u*PI)]
 })
 }
 // Belt with a buckle.
 sheet(add,44,1,(i,j,tone)=>{const a=PI*(2*i-1),y=61.2+3.4*j,[w,d]=between(chest,y);tone.set(0x3f2618);return [w*1.02*sin(a),y,d*1.02*cos(a)]})
 for(const [a,b] of [[[-1.9,61.1],[1.9,61.1]],[[1.9,61.1],[1.9,64.7]],[[1.9,64.7],[-1.9,64.7]],[[-1.9,64.7],[-1.9,61.1]]])strand(add,brass,()=>.3,[on(a[0],a[1],.6).toArray(),on(b[0],b[1],.6).toArray()],5,2)
}
