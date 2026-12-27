// The children of the village: a sculpted face shared by all, and Kačenka's
// parted hair in two plaits with her feast day costume. Jeník's own parts are
// in spring-boy.js. Dimensions in centimetres.
import * as T from 'three'
import {quality} from './settings.js'

const {sin,cos,PI,abs,min,max,exp,asin,hypot,atan2}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const V=T.Vector3
const linen=0xf1e4ca,skin=0xe9b08b,rose=0xd9785f,gold=0xc89a4e,red=0xa93a2f,leaf=0x55713f
const bell=(x,y,a,b,c,d)=>exp(-(((x-a)/c)**2)-((y-b)/d)**2)

const coarse=()=>.45+.55*quality().hair
// Smooth values between rows of [height,…].
export function between(rows,y){
 let j=0;while(j<rows.length-2&&y>rows[j+1][0])j++
 const a=rows[j],b=rows[j+1],p=rows[max(0,j-1)],q=rows[min(rows.length-1,j+2)],f=clamp((y-a[0])/(b[0]-a[0]),0,1)
 return a.slice(1).map((v,i)=>{
  const w=b[i+1],m=(w-(p[i+1]??0))/(b[0]-p[0])*(b[0]-a[0]),n=((q[i+1]??0)-v)/(q[0]-a[0])*(b[0]-a[0])
  return v*(1+2*f)*(1-f)**2+m*f*(1-f)**2+w*f*f*(3-2*f)+n*f*f*(f-1)
 })
}
// A grid of columns by rows. at(u,v) returns a point and paints its colour.
export function sheet(add,cols,rows,at){
 // Lower levels get fewer columns on the large pieces.
 if(cols>=28)cols=Math.round(cols*coarse())
 const p=[],c=[],index=[],tone=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  p.push(...at(i/cols,j/rows,tone));c.push(tone.r,tone.g,tone.b)
  const b=j*(cols+1)+i
  if(i&&j)index.push(b-cols-2,b-cols-1,b,b-cols-2,b,b-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(index);g.computeVertexNormals()
 add(g)
}
// A tube through points whose radius changes along the way.
export function strand(add,color,radius,points,sides=5,steps=points.length*4){
 if(steps>=12)steps=Math.round(steps*coarse())
 const path=new T.CatmullRomCurve3(points.map(p=>new V(...p))),g=new T.TubeGeometry(path,steps,1,sides,false)
 const p=g.attributes.position,c=new V(),v=new V()
 for(let j=0;j<=steps;j++){
  const r=radius(j/steps);path.getPointAt(j/steps,c)
  for(let i=0;i<=sides;i++){
   const k=j*(sides+1)+i
   v.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,v.x,v.y,v.z)
  }
 }
 add(g,color)
}
const thin=(r,end=.1)=>f=>r*(end+(1-end)*sin(PI*min(1,.12+f*.88))**.6)
// A flat petal or dot lying on a surface.
const X=new V(),Y=new V(),Z=new V(),M=new T.Matrix4()
export function disc(add,color,p,n,w,h=w,turn=0,sides=7){
 Z.copy(n).normalize();X.set(0,1,0).cross(Z).normalize();Y.crossVectors(Z,X)
 add(new T.CircleGeometry(1,sides).scale(w,h,1).rotateZ(turn).applyMatrix4(M.makeBasis(X,Y,Z)).translate(p.x,p.y,p.z),color)
}

export const headRows=[[-9.7,.3,.6,4.4],[-9.2,3.1,3.3,3.8],[-8,5.3,5.8,2.5],[-6,7.5,8,1.1],[-4,8.7,9,.4],[-2,9.05,9.25,.1],
 [0,9,9.15,0],[3,9.15,9.7,0],[6,8.6,9.3,0],[9,6.5,7,0],[11,3.9,4,0],[12,0,0,0]]
// Everything the flat of the face is raised or sunk by.
function relief(x,y){
 const u=abs(x)
 return .42*bell(x,y,0,-.5,.8,1.7)+1.5*bell(x,y,0,-2.75,1.02,.92)+.62*bell(u,y,1.08,-3.2,.56,.52)-.35*bell(u,y,.6,-3.85,.5,.3)
  -.85*bell(u,y,3.4,-.3,1.95,1.25)+.16*bell(u,y,3.6,2.1,2.3,.8)+.62*bell(u,y,4.8,-3.7,2.1,1.8)
  +.5*bell(u,y,.55,-5.22,1.15,.36)-.16*bell(x,y,0,-4.95,.3,.3)-.14*bell(x,y,0,-4.35,.34,.55)
  +.56*bell(x,y,0,-6.18,1.35,.42)-.4*bell(x,y,0,-5.66,2.1,.17)-.24*bell(u,y,2.45,-5.55,.5,.5)
  -.3*bell(x,y,0,-7.05,1.5,.42)+.42*bell(x,y,0,-8.2,1.6,.9)
}
function face(x,y,lift=0){
 const [w,d,z]=between(headRows,y),a=asin(clamp(x/w,-1,1))
 return new V(x,y,z+d*cos(a)+relief(x,y)*smoothstep(cos(a),.1,.55)+lift)
}

// Head, ears, eyes and brows. A boy has shorter lashes and heavier brows.
export function childFace({add,oval},look,boy=false){
 const hair=look.hair||(boy?0x98602d:0x5b2f1b)
 const base=new T.Color(skin),blush=new T.Color(rose),lip=new T.Color(0xc25a4c),shade=new T.Color(0xc98462)
 // More rows from the nose to the chin, more columns in front.
 const heights=[]
 for(let y=-9.7;y<-7.6;y+=.42)heights.push(y)
 for(let y=-7.6;y<-2;y+=.21)heights.push(y)
 for(let y=-2;y<2.6;y+=.42)heights.push(y)
 heights.push(2.6,3.6,4.8,6,7.5,9,11,12)
 sheet(add,72,heights.length-1,(i,j,tone)=>{
  const y=heights[Math.round(j*(heights.length-1))],u=2*i-1,a=PI*(u-.21*sin(PI*u))
  const [w,d,z]=between(headRows,y),x=w*sin(a),front=smoothstep(cos(a),.1,.55),q=abs(x)
  tone.copy(base)
  if(front){
   tone.lerp(blush,front*min(.62,.5*bell(q,y,5,-3.3,2.3,1.7)+.24*bell(x,y,0,-2.8,1.1,.8)+.16*bell(x,y,0,-8.4,1.6,.8)))
   tone.lerp(shade,front*(.34*bell(q,y,3.4,.75,2,.55)+.3*bell(q,y,.62,-3.95,.55,.24)+.2*bell(x,y,0,-7,1.4,.35)))
   tone.lerp(lip,front*smoothstep(max(1.1*bell(q,y,.6,-5.26,1.2,.34),bell(x,y,0,-6.12,1.5,.4),.9*bell(x,y,0,-5.66,2.2,.2)),.3,.72)*.86)
  }
  return [x,y,z+d*cos(a)+relief(x,y)*front]
 })
 // Freckles over the nose and cheeks.
 for(let i=0;i<(boy?30:16);i++){
  const s=i%2?1:-1,q=(sin(i*127.1+3)*43758.5%1+1)%1,x=s*((boy?.7:1.3)+(boy?4.9:3.9)*q),y=-1.9-1.7*((sin(i*311.7+1)*24634.6%1+1)%1)-.12*abs(x),n=new V(x*.09,0,1)
  disc(add,0xc07a55,face(x,y,.03),n,.09+.05*((i*.71)%1),undefined,0,5)
 }
 for(const s of [-1,1]){
  // Ears with a rim and a lobe.
  oval(skin,9*s,-1,-.4,1.05,2.35,1.6,.12*s)
  strand(add,skin,thin(.4,.35),[[8.95*s,-2.8,.6],[9.4*s,-1.3,1.2],[9.55*s,.4,.8],[9.4*s,1.15,-.4]],6,10)
  oval(0xcf8063,9.75*s,-1,.1,.42,1.35,.75);oval(skin,9*s,-2.75,.35,.5,.62,.55)
  // Large eyes: white, a dark rim, the iris, pupil and two lights.
  const eye=[3.42*s,-.3,8.02],turn=.36*s
  oval(0xfff6ea,...eye,1.95,1.3,.98,0,0,turn)
  const look3=(x,y,z)=>[eye[0]+x*cos(turn)+z*sin(turn),eye[1]+y,eye[2]-x*sin(turn)+z*cos(turn)]
  const iris=new T.Color(look.eyes||(boy?0x4f6440:0x6b3c20)),glow=new T.Color(0xb87a40),night=new T.Color(0x120a07)
  sheet(add,20,7,(u,v,tone)=>{
   const b=2*PI*u,q=[0,.36,.44,.6,.76,.88,.95,1][Math.round(v*7)],x=.98*q*cos(b),y=1.09*q*sin(b)
   tone.copy(iris).lerp(glow,clamp(.45-.75*sin(b),0,.8)*bell(q,0,.62,0,.2,1))
   if(q>.85)tone.lerp(night,.8);if(q<.4)tone.copy(night)
   return look3(-.08*s+x,-.03+y,.99+.1*(1-q*q)-.16*x*x-.1*y*y)
  })
  oval(0xffffff,...look3(-.36,.4,1),.24,.26,.1,0,0,turn);oval(0xf4e6da,...look3(.34,-.42,1),.11,.11,.07,0,0,turn)
  // The upper lid is a fold of skin with lashes along its edge.
  strand(add,0xdc9a78,thin(.36,.35),[[1.5*s,-.5,8.98],[2.4*s,.78,9.2],[3.6*s,1.18,8.92],[4.7*s,.68,8.22],[5.35*s,-.22,7.4]],6,16)
  strand(add,0x33190f,thin(.17,.3),[[1.58*s,-.62,9.05],[2.45*s,.46,9.36],[3.6*s,.86,9.1],[4.75*s,.42,8.4],[5.6*s,-.1,7.45]],5,16)
  for(let i=boy?2:0;i<3;i++)strand(add,0x33190f,f=>.1*(1-f)+.015,[[(4.5+.4*i)*s,.52-.27*i,8.55-.45*i],[(5+.42*i)*s,.86-.25*i,8.6-.45*i],[(5.35+.45*i)*s,1.25-.3*i,8.42-.45*i]],4,4)
  strand(add,0xcf8c6c,thin(.17,.2),[[1.7*s,-.9,8.98],[2.7*s,-1.62,9.08],[4*s,-1.62,8.6],[5.2*s,-.75,7.6]],5,12)
  // Brows thin out towards the temples.
  strand(add,hair,f=>(boy?.42:.34)*(1-.75*f)*min(1,.55+3*f),[[1.55*s,2.25,9.6],[2.7*s,2.85,9.42],[4.2*s,2.95,8.85],[6*s,2.1,7.62]],6,14)
 }
}

export function girlHead(head,look,model){
 const hair=look.hair||0x5b2f1b,light=look.light||0x8a5030
 const body=model(head),{add}=body
 childFace(body,look)
 // Hair combed from the parting towards the plaits behind both ears.
 const dark=new T.Color(hair),bright=new T.Color(light),part=new T.Color(skin).lerp(dark,.35),deep=dark.clone().multiplyScalar(.62)
 const root=[8.3,-2.6,-4.3]
 const edge=a=>{
  // Lowest height of the hair around the head: brow, temples, ears, nape.
  const f=abs(a)/PI
  return lerp(lerp(lerp(7.1,5.9,smoothstep(f,.02,.17)),1.7,smoothstep(f,.17,.42)),-7.9,smoothstep(f,.45,.72))
 }
 sheet(add,96,22,(i,j,tone)=>{
  const a=PI*(2*i-1),low=edge(a),y=lerp(low,12.55,1-(1-j)**1.5),[w,d,z]=between(headRows,min(11.98,y))
  const top=smoothstep(y,8,12.55),x0=sin(a),z0=cos(a)
  // The crown is rounder than the bare head and full at the back.
  const r=j===1?0:Math.sqrt(max(0,1-((y+.6)/13.15)**2)),full=smoothstep(-z0,-.3,.8)
  let x=lerp(w+.75,9.95*r,.35+.65*top)*x0,q=lerp(d+.75,10.35*r,.35+.65*top)*z0+lerp(z,-.5,top)-.9*full*r
  const s=x<0?-1:1,line=atan2(y-root[1],q-root[2]),lock=sin(line*26+.8*sin(line*9)),fine=sin(line*47+2*sin(line*17))
  const cut=exp(-((x/.42)**2)),swell=(.2*lock+.09*fine)*(1-cut)*smoothstep(j,0,.1)
  const len=hypot(x,y-1,q)||1,k=1+(swell-.55*cut*smoothstep(y,-4,7)-.55*(1-smoothstep(j,0,.13)))/len
  tone.copy(dark).lerp(bright,clamp(.32+.42*lock+.24*fine,0,1)*.8)
  if(lock<-.6)tone.lerp(deep,.6*(-lock-.6)/.4)
  if(z0>-.2)tone.lerp(part,.85*exp(-((x/.3)**2)))
  return [x*k,1+(y-1)*k,q*k]
 })
 for(const s of [-1,1]){
  // Separate locks along the hairline and a few loose hairs at the temple.
  for(let j=0;j<7;j++){
   const u=j/6
   strand(add,j%3?hair:light,thin(.5-.13*u,.3),[[s*.32,9.2-.42*j,7.95+.2*j],[s*(3.4+.12*j),8.3-.42*j,8.15+.05*j],
    [s*(6.9+.1*j),6-.45*j,6.05-.1*j],[s*(9.15+.06*j),2.9-.33*j,2.1-.3*j],[s*9.35,.3-.2*j,-1.6-.25*j],[s*8.8,-2,-4]],5,18)
  }
  strand(add,light,f=>.13*(1-f)+.03,[[s*8.3,4.6,4.4],[s*9.25,2.4,4.5],[s*9.2,-.6,4],[s*8.75,-3.2,4.3]],4,10)
  strand(add,hair,f=>.12*(1-f)+.03,[[s*7.6,5.2,5.5],[s*8.75,3.4,5.6],[s*8.9,1.2,5.1]],4,8)
 }
 const skull=body.finish()

 // Each plait hangs from its own joint, so that it can swing.
 const plaits=[-1,1].map(s=>{
  const joint=new T.Group();joint.position.set(s*8.5,-2.4,-4.2);head.add(joint)
  const plait=model(joint),axis=new T.CatmullRomCurve3([[0,.6,0],[.9,-3.2,-.6],[1.7,-7.6,.9],[2.2,-12,4],[2.3,-17.4,7.3]].map(([x,y,z])=>new V(s*x,y,z)))
  for(let k=0;k<3;k++){
   const points=[]
   for(let i=0;i<=24;i++){
    const f=i/24,c=axis.getPoint(f),b=2*PI*(f*3.1+k/3),r=1.12*(1-.28*f)*smoothstep(f,-.12,.1)
    points.push([c.x+r*sin(b),c.y,c.z+.72*r*sin(2*b)])
   }
   strand(plait.add,[hair,light,look.hair?hair:0x6f3b22][k],f=>1.12*(1-.26*f)*(.75+.25*smoothstep(f,0,.08)),points,6,38)
  }
  const ribbon=look.ribbon||0xb0392d,[x,y,z]=[s*2.3,-17.9,7.5]
  for(let i=0;i<6;i++)strand(plait.add,i%2?hair:light,f=>.5*(1-f)**.7+.03,[[x+.4*sin(i),y,z+.4*cos(i)],[x+.75*sin(i),y-1.7,z+.5+.7*cos(i)],[x+.35*sin(i*2),y-3.7-.3*(i%3),z+.6+.3*cos(i)]],5,8)
  plait.add(new T.TorusGeometry(.95,.36,6,14).rotateX(PI/2).translate(x,y+.1,z),ribbon)
  for(const k of [-1,1]){
   // A bow of flat loops with two tails.
   sheet(plait.add,12,2,(u,v,tone)=>{
    const b=2*PI*u,l=1.5*(1-cos(b)),h=1.15*sin(b)*(.5+.2*l)
    tone.set(ribbon).multiplyScalar(u>.5?.78:1.05)
    return [x+k*l*.86,y+.15+h*(1-v)+.12*l,z+1.1+.35*v-.18*l]
   })
   sheet(plait.add,2,7,(u,v,tone)=>{tone.set(ribbon).multiplyScalar(.92);return [x+k*(.25+1.05*v)+(u-.5)*(.8+.3*v),y-4.1*v,z+1.15+.3*sin(v*5+k)]})
  }
  plait.oval(ribbon,x,y+.1,z+1.15,.5,.55,.42)
  plait.finish()
  return joint
 })

 return {...lively(head,model,skull),plaits}
}

// The lower lip and the chin go down with the jaw, which hangs at the ears.
export const jawDrop=1.3
function jaw(skull){
 const p=skull.geometry.attributes.position,d=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),front=smoothstep(z,1.5,7)
  if(y>-5.6||y<-9.75||!front)continue
  // Full on the lip and the chin, fading to the corners of the mouth, the
  // cheeks and the throat.
  const lip=smoothstep(-y,5.62,5.95),corner=1-smoothstep(abs(x),lerp(1.1,4.2,smoothstep(-y,5.7,7.2)),lerp(2.3,7.6,smoothstep(-y,5.7,7.2)))
  const f=lip*corner*front
  d[3*i+1]=-jawDrop*f;d[3*i+2]=-.34*f
 }
 skull.geometry.morphTargetsRelative=true
 skull.geometry.morphAttributes.position=[new T.BufferAttribute(d,3)]
 skull.updateMorphTargets()
 return f=>{skull.morphTargetInfluences[0]=f}
}

// What moves in a face: closed lids for a blink, the jaw and the mouth.
export function lively(head,model,skull){
 const shut=model(head)
 for(const s of [-1,1]){
  shut.oval(0xe2a27f,3.42*s,-.3,8.1,2.02,1.34,1.12,0,0,.36*s)
  strand(shut.add,0x33190f,thin(.15,.3),[[1.75*s,-.8,8.9],[2.8*s,-1.2,9.2],[4*s,-1.15,8.85],[5.2*s,-.6,7.75]],5,10)
 }
 const lids=shut.finish();lids.visible=false;lids.castShadow=false

 // The mouth opens between the lips: a rim, the dark inside and upper teeth.
 const inside=model(head),bend=x=>-.075*x*x
 sheet(inside.add,20,5,(u,v,tone)=>{
  const b=2*PI*u,r=v,x=2.05*r*cos(b),y=1.12*r*sin(b)
  if(v>.7)tone.set(0xc8604e);else tone.set(y>.38?0xf5e9d8:0x4b1d19)
  return [x,y,bend(x)+(v>.99?-.22:v>.7?.2:-.12)]
 })
 const lips=inside.finish()
 lips.position.set(0,-5.66,face(0,-5.66).z+.02);lips.castShadow=false
 return {lips,lids,chin:jaw(skull)}
}

// Skirt, petticoat and apron with its embroidery. They move with the legs.
export function girlSkirt({add,form},look){
 const skirt=look.skirt||0x33524a,shape=[[12.5,23.4,20.4],[18,23,20],[34,20.4,17.8],[50,17,14.8],[63,13.6,11.6],[70,11,9]]
 const base=new T.Color(skirt),fold=(a,y)=>1+.05*(1-smoothstep(y,52,72))*(sin(16*a)+.35*sin(31*a+.04*y))+.012*sin(23*a)
 form(linen,[[10.6,21.4,18.5],[12.6,21,18.1],[20,18.6,15.8]],.03)
 sheet(add,96,10,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(12.5,70,j),[w,d]=between(shape,y),k=fold(a,y)
  tone.copy(base).multiplyScalar(.74+.36*smoothstep(k,.95,1.05))
  return [w*k*sin(a),y,d*k*cos(a)]
 })
 const on=(a,y,lift)=>{const [w,d]=between(shape,y),k=fold(a,y);return new V((w*k+lift)*sin(a),y,(d*k+lift)*cos(a))}
 const band=(y,h,color,lift=.22)=>sheet(add,96,1,(i,j,tone)=>{tone.set(color);return on(PI*(2*i-1),y+j*h,lift).toArray()})
 band(15,1.5,red);band(17.2,.6,gold);band(18.5,.45,gold)
 // The apron covers the front in softer folds.
 const wide=1.02,cloth=new T.Color(look.apron||0xeadcc0)
 const lay=(a,y,lift=0)=>{
  const [w,d]=between(shape,y),k=1.03+.026*(1-smoothstep(y,50,71))*sin(14*a+.5)+.008*sin(29*a)
  return new V((w*k+.75+lift)*sin(a),y,(d*k+.75+lift)*cos(a))
 }
 sheet(add,48,9,(i,j,tone)=>{
  const a=wide*(2*i-1),y=lerp(21,66.6,j)-.5*(1-j)*cos(a*3)
  tone.copy(cloth).multiplyScalar(.88+.13*(.5+.5*sin(14*a+.5)))
  return lay(a,y).toArray()
 })
 // A scalloped lace edge, two woven stripes and a row of flowers.
 for(let i=0;i<26;i++){const a=wide*(2*(i+.5)/26-1);disc(add,0xf8efdc,lay(a,20.4,.12),new V(sin(a),0,cos(a)),1.02,1.15,0,8)}
 for(const [y,h,color] of [[24,.55,red],[25.2,.3,gold],[34.6,.3,gold],[35.5,.55,red]])
  sheet(add,48,1,(i,j,tone)=>{tone.set(color);return lay(wide*(2*i-1),y+j*h,.2).toArray()})
 for(let i=0;i<9;i++){
  const a=wide*.84*(i/4-1),y=30,n=new V(sin(a),.05,cos(a)),at=(x,h,l=.28)=>{const b=a+x/21;return lay(b,y+h,l)}
  if(i%2){
   disc(add,leaf,at(0,-.9),n,.32,1.7,0,6);disc(add,leaf,at(-.8,-1.2),n,.36,1.05,.7,6);disc(add,leaf,at(.8,-1.2),n,.36,1.05,-.7,6)
   disc(add,gold,at(0,1.2,.34),n,.62);continue
  }
  for(let j=0;j<6;j++){const b=j*PI/3;disc(add,i%4?0x39597f:red,at(1.05*sin(b),1.05*cos(b)),n,.55,.82,-b)}
  disc(add,gold,at(0,0,.38),n,.55)
  for(const k of [-1,1])disc(add,leaf,at(1.9*k,-1.7),n,.38,1.1,.9*k,6)
 }
 // The apron strings are tied at the back, their tails hang over the skirt.
 for(const k of [-1,1]){
  sheet(add,3,9,(u,v,tone)=>{
   const a=PI+k*(.05+.1*v)+(u-.5)*(.13+.02*v),y=67-29*v
   tone.set(v>.86&&v<.95?red:linen);return on(a,y,1+.35*sin(v*7+k)).toArray()
  })
 }
}

// Legs in white stockings and laced shoes.
export function girlLeg({add,oval,form},s,x,z){
 const leather=0x5a3221,sole=0x2c1a12,turn=s*.14
 const at=(u,y,w)=>[x+u*cos(turn)+w*sin(turn),y,z+w*cos(turn)-u*sin(turn)]
 form(0xe9dfca,[[7,3.25,3.5,x,z],[13,3.3,3.6,x,z],[22,4.5,4.7,x,z-.4],[32,4.1,4.1,x,z]])
 for(const y of [14,16.4])form(0xd3c4a6,[[y,3.5,3.8,x,z],[y+.5,3.56,3.86,x,z]])
 oval(sole,x+2*sin(turn),1,z+2,4.25,1.05,8.7,0,0,turn);oval(sole,...at(0,1.1,-4),3.1,1.25,2.9,0,0,turn)
 oval(leather,...at(0,3.1,2),4,2.75,8.4,0,0,turn);oval(0x6b3d28,...at(0,3.35,7),3.3,2.3,3.4,0,0,turn)
 form(leather,[[3,3.9,4.7,x,z-.4],[7,3.75,4.15,x,z],[10.2,3.95,4.25,x,z],[10.9,3.7,4,x,z]])
 for(let i=0;i<3;i++){
  const y=5.1+i*1.35,w=5.9-i*.95
  for(const k of [-1,1])strand(add,0xd9c39a,()=>.17,[at(-1.25*k,y,w-.35),at(0,y+.75,w+.12),at(1.25*k,y+1.3,w-1.1)],4,5)
 }
}

const chest=[[66,14.2,11.4],[71,12.3,9.8],[83,14.3,10.6],[93,14.6,10.1],[97.4,10.6,7.8],[98.4,6,5.6]]
// Bodice over a white shift, with lacing, embroidery and a frill.
export function girlChest({add,oval,form,line},look){
 const vest=look.vest||0x8c2f2b,tone0=new T.Color(vest)
 const on=(x,y,lift=0)=>{const [w,d]=between(chest,y),a=asin(clamp(x/w,-1,1));return new V((w+lift)*sin(a),y,(d+lift)*cos(a))}
 form(skin,[[93,5.2,5.2,0,.4],[98,4.5,4.6,0,.8],[103,4.35,4.5,0,1.2],[109,5,5.2,0,1.5]])
 sheet(add,56,13,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(66,98.4,j),[w,d]=between(chest,y),seam=exp(-(((abs(a)-2.2)/.03)**2))
  tone.copy(tone0).multiplyScalar(1-.16*seam-.12*exp(-(((y-71)/3)**2)))
  return [w*sin(a),y,d*cos(a)]
 })
 // The opening widens towards the neck and shows the shift under the lacing.
 const half=y=>2.1+3.7*smoothstep(y,80,95)
 sheet(add,10,14,(i,j,tone)=>{const y=lerp(70,97,j);tone.set(linen).multiplyScalar(.93+.07*cos(i*20));return on((2*i-1)*half(y),y,.28).toArray()})
 for(const s of [-1,1]){
  const rim=[70,75,80,85,90,94,97].map(y=>on(s*half(y),y,.42).toArray())
  line(gold,.36,...rim)
  const next=[70,75,80,85,90,94].map(y=>on(s*(half(y)+1.05),y,.2).toArray());line(0x39597f,.2,...next)
  // Flowers beside the lacing.
  for(let i=0;i<3;i++){
   const y=76.5+i*6.3,x=s*(half(y)+3.6-.2*i),n=on(x,y).setY(0),at=(u,h,l=.2)=>on(x+u,y+h,l)
   for(let j=0;j<5;j++){const b=j*1.257;disc(add,i%2?0xe5b95c:0xf0dcc0,at(.72*sin(b),.72*cos(b)),n,.36,.55,-b,6)}
   disc(add,i%2?red:gold,at(0,0,.28),n,.36)
   disc(add,0x8fa063,at(.5*s,-1.75),n,.26,.85,.6*s,6);disc(add,0x8fa063,at(-.5*s,-1.75),n,.26,.85,-.6*s,6)
  }
 }
 for(let i=0;i<5;i++){
  const y=72.5+i*3.4
  for(const k of [-1,1])strand(add,red,()=>.24,[on(-k*half(y),y,.75).toArray(),on(0,y+1.7,1.05).toArray(),on(k*half(y+3.4),y+3.4,.75).toArray()],5,6)
 }
 for(const k of [-1,1]){
  const p=on(0,89.6,1.2)
  line(red,.3,[p.x,p.y,p.z],[k*1.5,p.y+1.1,p.z+.25],[k*2.4,p.y+.2,p.z],[k*1.1,p.y-.5,p.z+.1],[p.x,p.y,p.z])
  line(red,.2,[p.x,p.y,p.z],[k*.8,p.y-2,p.z+.1],[k*1.2,p.y-4,p.z+.2])
 }
 // Piping and a small nosegay on the back.
 const back=(x,y,l)=>{const p=on(x,y,l);p.z*=-1;return p}
 for(const s of [-1,1])line(gold,.24,...[70,78,86,94].map((y,i)=>back(s*(2.6+1.9*i),y,.25).toArray()))
 for(const [x,y,c] of [[0,88,0xf0dcc0],[-2.7,85.2,0xe5b95c],[2.7,85.2,0xe5b95c]]){
  const n=back(x,y,0).setY(0)
  for(let j=0;j<5;j++){const b=j*1.257;disc(add,c,back(x+.8*sin(b),y+.8*cos(b),.25),n,.42,.62,b,6)}
  disc(add,red,back(x,y,.33),n,.4)
 }
 for(const k of [-1,0,1])disc(add,0x8fa063,back(1.5*k,82.2-abs(k)*.4,.25),new V(.1*k,0,-1),.34,1.3,-.5*k,6)
 // Little tabs of the bodice over a woven belt.
 for(let i=0;i<14;i++){
  const a=2*PI*(i+.5)/14
  sheet(add,4,2,(u,v,tone)=>{const b=a+(u-.5)*.43,r=1+.035*(1-v);tone.copy(tone0).multiplyScalar(.9);return [(14.2+.9*(1-v))*r*sin(b),62.6+3.7*v-.5*cos((u-.5)*PI)*(1-v),(11.4+.9*(1-v))*r*cos(b)]})
 }
 form(0xd9b873,[[66,14.7,11.9],[69.4,13.4,10.8]]);form(red,[[67.2,14.42,11.66],[68.1,14.1,11.4]])
 // A bow of the apron strings, seen when she walks ahead.
 for(const k of [-1,1])sheet(add,14,2,(u,v,tone)=>{
  const b=2*PI*u,l=2.9*(1-cos(b)),h=1.5*sin(b)*(.6+.1*l);tone.set(linen).multiplyScalar(u>.5?.86:1)
  return [k*l*.95,68+h*(1-v)-.16*l,-12.7-.5*v-.2*sin(b*.5)]
 })
 oval(linen,0,67.9,-12.9,1.05,1.2,.8)
 // Beads and the frill of the shift around the neck.
 sheet(add,84,2,(i,j,tone)=>{
  const a=PI*(2*i-1),r=1+.075*sin(a*20)*j;tone.set(0xfaf1de).multiplyScalar(.9+.1*sin(a*20))
  return [lerp(5.1,8.6,j)*r*sin(a),99.6+.9*sin(j*2.6)-1.6*j,lerp(5,7.9,j)*r*cos(a)+.7]
 })
 for(let i=0;i<15;i++){const a=(i/7-1)*1.35;oval(red,5.35*sin(a),101.5-1.1*cos(a),.95+5.2*cos(a),.52,.52,.52)}
}

// Upper sleeves with a wide gathering and an embroidered band.
export function girlSleeve({add},s,plain=false){
 const rows=[[74,4.4,4.5,17,2],[76.5,5.2,5.3,17,2],[80,6.2,6.4,16.8,1.2],[86,6.8,7,16,.2],[92,6,6.4,14.2,0],[95,4.2,4.6,13,0],[96.4,.2,.2,12,0]]
 const at=(a,y,lift=0)=>{const [w,d,x,z]=between(rows,y),k=1+.05*(sin(11*a)+.4*sin(23*a+y*.1));return [s*x+(w*k+lift)*sin(a),y,z+(d*k+lift)*cos(a)]}
 const paint=(tone,a)=>tone.set(linen).multiplyScalar(.93+.08*sin(11*a))
 sheet(add,40,9,(i,j,tone)=>{const a=PI*(2*i-1);paint(tone,a);return at(a,lerp(74,96.4,j))})
 if(plain)return
 for(const [y,h,c] of [[82.2,.5,red],[84.9,.5,red]])sheet(add,40,1,(i,j,tone)=>{tone.set(c);return at(PI*(2*i-1),y+j*h,.14)})
 for(let i=0;i<12;i++){
  const a=i*PI/6,p=at(a,83.8,.2),n=new V(sin(a),0,cos(a))
  disc(add,i%2?gold:0x39597f,new V(...p),n,.62,.72,PI/4,4)
 }
}

// The forearm along +y with a relaxed hand, thumb towards +x*s, palm to -z.
export function girlArm({add,oval,form},s,len,plain=false){
 const cuff=new T.Color(linen)
 const wide=(a,y)=>between([[-2,2.6],[0,4.7],[4,5.2],[len-5,4.1],[len-3,3.2],[len-1,3.2]],y)[0]*(1+.035*sin(10*a+.05*y))
 sheet(add,32,8,(i,j,tone)=>{
  const a=PI*(2*i-1),y=lerp(-1.6,len-1.6,j),r=wide(a,y)
  tone.copy(cuff).multiplyScalar(.93+.07*sin(10*a));return [r*sin(a),y,r*cos(a)]
 })
 sheet(add,32,1,(i,j,tone)=>{const a=PI*(2*i-1),y=len-6+j*.8,r=wide(a,y)+.16;tone.set(plain?0xc2ab85:red);return [r*sin(a),y,r*cos(a)]})
 sheet(add,40,1,(i,j,tone)=>{const a=PI*(2*i-1),r=plain?3.3+.25*j:(3.1+1*j)*(1+.09*j*sin(12*a));tone.set(0xfaf1de).multiplyScalar(.9+.1*sin(12*a));return [r*sin(a),len-2+2*j,r*cos(a)]})
 form(skin,[[len-3,2,1.75],[len+.6,2,1.7],[len+2,2.4,1.75,0,.1],[len+4.4,2.75,1.65,0,.15],[len+6,2.5,1.25,0,.1],[len+6.6,1.7,.8]])
 for(let i=0;i<4;i++){
  const x=s*(1.95-1.28*i),l=[4.7,5.3,5,4][i],b=1+.14*i
  strand(add,skin,f=>.72*(1-.22*f)*(f>.88?Math.sqrt(max(.02,1-((f-.88)/.12)**2)):1),[[x*.9,len+5,.2],[x,len+6.3+l*.28,.05],[x*.98,len+6.1+l*.66,-.75*b],[x*.94,len+5.6+l*.92,-2*b]],6,12)
  oval(0xf6cdb8,x*.96,len+5.95+l*.82,-1.02*b,.36,.55,.24,0,-.85)
 }
 strand(add,skin,f=>.86*(1-.2*f)*(f>.85?Math.sqrt(max(.02,1-((f-.85)/.15)**2)):1),[[s*1.5,len+1.5,-.3],[s*3,len+3.2,-1],[s*3.4,len+5.2,-1.6],[s*3.05,len+6.9,-2]],6,12)
}

// The skirt and apron of a girl who sits: over the lap and down from the knees.
export function girlLap({add,oval},look){
 const path=[[70.5,-4,11],[69.5,6,13.6],[67.6,14,15],[66.2,22,15.6],[62,27.6,16],[52,29.6,16.6],[40,30,17.2],[33,30,17.4]]
 const curve=new T.CatmullRomCurve3(path.map(([y,z,w])=>new V(w,y,z)))
 const cover=(from,to,wide,lift,color,cols)=>sheet(add,cols,22,(i,j,tone)=>{
  const f=lerp(from,to,j),p=curve.getPoint(f),a=(2*i-1)*wide,k=sin(9*a+f*3),down=smoothstep(f,.5,.75)
  tone.set(color).multiplyScalar(.88+.12*k)
  const side=1-cos(a)
  return [(p.x+lift)*sin(a),p.y+lift-(1-down)*side*13+.25*k,p.z+(lift+.7*k)*down-down*side*12]
 })
 cover(1,0,1.5,0,look.skirt||0x33524a,48);cover(.93,0,.8,.55,look.apron||0xeadcc0,32)
 cover(.9,.885,.8,.75,red,32);cover(.875,.868,.8,.75,gold,32)
 oval(look.skirt||0x33524a,0,62,-4,13.6,8.5,9)
}
