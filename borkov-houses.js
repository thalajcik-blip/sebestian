// The houses of Borkov behind the bend, seen from the yard of the herdsman's
// cottage: thatch in courses, limewashed walls with a painted foot, windows with
// panes, boarded gables and what stands around a house. Plaster and straw are the
// pictures of pastouska.js. All of them together are five draws.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dice,rise} from './landscapes.js'
import {kit} from './spring-props.js'

const {sin,cos,PI,abs,hypot,min,max,round,floor}=Math,{smoothstep,lerp}=T.MathUtils
// x, z, length, turn, colour of the foot, boarded gable, windows and door along the front
const village=[
 [24,-10,8,-.5,0x7d8f9c,true,[-.35,-.12,.34],.13],[31,-20,7.5,.2,0xa9835a,false,[-.36,-.14,.33],.1],[23,-25,8.5,.4,0x8d7a64,true,[-.36,-.16,.36],.12],
 [37,-6,9,-.9,0xa9835a,false,[-.37,-.18,.2,.38],.02],[34,-33,8,.1,0x7d8f9c,true,[-.33,-.1,.34],.13],[42,-17,8,-.4,0x8d7a64,true,[-.35,-.12,.34],.13]]
const deep=1.75,eaves=1.98,over=.36,top=4.3
// How far the yard of a house reaches: 1 at its walls, 0 in the fields.
export const homestead=(x,z)=>village.reduce((f,[a,b,w])=>max(f,1-smoothstep(hypot(x-a,z-b),w*.72,w*.72+2.6)),0)
// The same for the shader of the ground.
export const homesteads=p=>village.map(([a,b,w])=>`(1.-smoothstep(${(w*.72).toFixed(2)},${(w*.72+2.6).toFixed(2)},distance(${p},vec2(${a.toFixed(1)},${b.toFixed(1)}))))`).reduce((a,b)=>`max(${a},${b})`)

// lime and straw are materials, height tells the ground. Returns the tops of the
// chimneys and what blooms in the warm half of the year.
export function houses(root,{lime,straw}){
 const k=kit(),garden=kit(),rand=dice(2203),walls=[],roofs=[],tops=[],tint=new T.Color()
 for(const [i,[x,z,w,yaw,foot,boarded,windows,door]] of village.entries()){
  const y=rise(x,z)-.1,place=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z),half=w/2
  const put=(g,color,px,py,pz,rx=0,ry=0,rz=0,to=k)=>to.piece((g.index?g.toNonIndexed():g).rotateX(rx).rotateY(ry).rotateZ(rz).translate(px,py,pz).applyMatrix4(place),color)
  const box=(color,px,py,pz,a,b,c,rx,ry,rz)=>put(new T.BoxGeometry(a,b,c),color,px,py,pz,rx,ry,rz)
  const mesh=(list,p,c,u)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();list.push(g.applyMatrix4(place))}
  // ---- Walls, each with its own stretch of the plaster. The foot is painted,
  // the strip under the thatch lies in its shade.
  {
   const p=[],c=[],u=[],shift=i*2.3,rows=[-.5,.34,.36,1.45,eaves+.1],shades=[.8,.9,1,1,.62],white=new T.Color([0xfffaf0,0xf7efe0,0xfbf3e6][i%3]),base=new T.Color(foot).multiplyScalar(1.3)
   const face=(a,b,along)=>{for(let j=0;j<4;j++){
    const at=(q,r)=>{p.push(q[0],rows[r],q[1]);tint.copy(r<2?base:white).multiplyScalar(shades[r]);c.push(tint.r,tint.g,tint.b);u.push((shift+along+(q===b?hypot(b[0]-a[0],b[1]-a[1]):0))/13,max(rows[r],0)/2.3)}
    at(a,j);at(b,j);at(b,j+1);at(a,j);at(b,j+1);at(a,j+1)
   }}
   face([-half,deep],[half,deep],0);face([half,deep],[half,-deep],w);face([half,-deep],[-half,-deep],w+3.5);face([-half,-deep],[-half,deep],2*w+3.5)
   // A limed gable, where it has no boards.
   if(!boarded)for(const s of [-1,1])for(const q of s>0?[[deep,eaves],[-deep,eaves],[0,top-.12]]:[[-deep,eaves],[deep,eaves],[0,top-.12]]){p.push(s*half,q[1],q[0]);c.push(white.r*.9,white.g*.9,white.b*.9);u.push((q[0]+5)/13,.45+(q[1]-eaves)/5)}
   mesh(walls,p,c,u)
  }
  // ---- The thatch in four courses with a ragged edge, mossy on the shady side.
  {
   const p=[],c=[],u=[],long=half+.42,cols=round(w*2.2),rows=4,run=deep+over,rate=(top-eaves+.24)/run
   const wave=(a,s)=>.035*sin(a*2.1+i*3+s)+.02*sin(a*5.3+i),edge=Array.from({length:cols+1},()=>rand())
   for(const s of [1,-1]){
    const at=(a,f,lift,n)=>[a,top+.1-f*run*rate+lift+wave(a,s)*(f<.02?.4:1),s*(f*run+(n?.07*(edge[n-1]-.5):0))]
    for(let j=0;j<cols;j++){
     const a=-long+2*long*j/cols,b=-long+2*long*(j+1)/cols
     const quad=(f0,l0,s0,f1,l1,s1,last)=>{
      const q=[at(a,f0,l0),at(b,f0,l0),at(b,f1,l1,last&&j+2),at(a,f1,l1,last&&j+1)],shade=[s0,s0,s1,s1],v=[f0,f0,f1,f1]
      for(const n of s>0?[0,3,2,0,2,1]:[0,1,2,0,2,3]){
       const [px,py,pz]=q[n],old=.78+.16*sin(px*.9+i*2)+.1*sin(px*3.1+v[n]*7),moss=(s>0?.18:.42)*smoothstep(sin(px*.7+i)+sin(px*1.9+v[n]*4),.5,1.8)
       p.push(px,py,pz);u.push(px/1.82+i*.37,-v[n]*run*1.35/1.36);c.push(shade[n]*lerp(old,.5,moss),shade[n]*lerp(old*.97,.7,moss),shade[n]*lerp(old*.9,.42,moss))
      }
     }
     for(let r=0;r<rows;r++){const f=r/rows,g=(r+1)/rows;quad(f,.13,.72,f+.05,.14,1.04);quad(f+.05,.14,1.04,g,.13+.05,.98,r===rows-1);if(r<rows-1)quad(g,.18,.6,g,.13,.6)}
     // Cut straw at the eaves and the shade under them.
     quad(1,.18,.62,.985,-.13,.4,true);quad(.985,-.13,.3,.8,.02,.22)
    }
   }
   // The verges, as thick as the eaves.
   for(const e of [-1,1])for(const s of [1,-1])for(let r=0;r<rows;r++){
    const f=r/rows,g=(r+1)/rows,a=e*long,q=[at2(a,f,.14,s),at2(a,g,.17,s),at2(a,g,-.15,s),at2(a,f,-.15,s)]
    for(const n of e*s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){p.push(...q[n]);u.push(q[n][2]/1.5,q[n][1]/1.4);const t=n<2?.8:.52;c.push(t,t*.96,t*.88)}
   }
   function at2(a,f,lift,s){return [a,top+.1-f*run*rate+lift+wave(a,s),s*f*run]}
   mesh(roofs,p,c,u)
   // A roll of straw on the ridge under crossed poles.
   put(new T.CylinderGeometry(.13,.13,2*long-.1,6,1).rotateZ(PI/2).scale(1,.7,1.25),0x8a7048,0,top+.25,0)
   if(i<4)for(let j=0;j<7;j++){const a=-half+.3+j*(w-.6)/6;for(const s of [-1,1])box([0x6f6252,0x80705c][j%2],a+.04*s,top+.08,s*.22,.05,.95,.045,s*-.72)}
  }
  // ---- Boarded gables with the hatch of the loft, holes in the limed ones.
  for(const s of [-1,1]){
   if(boarded){
    const n=9;for(let j=0;j<n;j++){const b=(j+.5)/n*2*deep-deep,h=max(.12,(deep-abs(b))*(top-eaves)/deep);box([0x8f8270,0x7d7060,0x9c8e79,0x85786a][(j*3+i)%4],s*(half-.05+.014*(j%2)),eaves+h/2-.04,b,.06,h,2*deep/n-.02)}
    box(0x53463a,s*(half+.005),eaves+.72,0,.05,.66,.5)
   }else for(const b of [-.32,.32])box(0x2c241e,s*(half+.002),eaves+.72,b,.02,.24,.15)
  }
  // ---- Windows: a smoothed border, the frame, six panes and a sill.
  const pane=(a,b,ww,hh,side=0)=>{
   const on=(color,da,db,out,g,h,t)=>side?box(color,side*(half+out),b+db,a+da,t,h,g):box(color,a+da,b+db,deep+out,g,h,t)
   on(0xfffdf4,0,0,.008,ww+.26,hh+.24,.03);on(0x6a5038,0,0,.022,ww+.07,hh+.07,.03)
   for(const q of [-1,1])for(const r of [-1,0,1])on([0x35424a,0x46545b,0x5c6a6e,0x2c373e][floor(rand()*4)],q*ww/4,r*hh/3,.03,ww/2-.05,hh/3-.04,.024)
   on(0x7b6248,0,-hh/2-.07,.05,ww+.2,.05,.13)
  }
  for(const [j,f] of windows.entries()){
   const a=f*w;pane(a,1.16,.58,.72)
   // Shutters on some, pots of muscat on the sills of others.
   if((i+j)%3===0)for(const s of [-1,1]){box([0x5f7a5c,0x6b5a45,0x54708a][i%3],a+s*.5,1.16,deep+.035,.3,.8,.04);for(const r of [-.25,.25])box(0x4d4335,a+s*.5,1.16+r,deep+.06,.3,.05,.02)}
   else if((i+j)%3===1&&i<4)for(const s of [-.14,.15]){put(new T.CylinderGeometry(.06,.045,.1,7),0xa5532f,a+s,.84,deep+.09);for(let q=0;q<5;q++)put(new T.IcosahedronGeometry(.055+.02*rand()),q%2?0xc23a2e:0x55742f,a+s+.07*sin(q*2.5),.93+.04*q,deep+.1+.03*cos(q*2.5),0,0,0,garden)}
  }
  pane(.5,1.2,.46,.56,-1);pane(-.5,1.2,.46,.56,1)
  // ---- The door of upright boards in its frame, with a stone in front of it.
  {
   const a=door*w,color=new T.Color([0x6a4a30,0x54674e,0x5b6d78][i%3])
   box(0xfffdf4,a,1,deep+.006,1.2,1.94,.03);box(0x4a3626,a,.95,deep+.02,1,1.86,.04)
   for(let j=0;j<5;j++)box(color.clone().multiplyScalar(.86+.28*rand()),a-.336+.168*j,.93,deep+.045,.158,1.72,.03)
   for(const r of [.42,1.45])box(0x3a3029,a-.02,r,deep+.066,.7,.045,.014)
   put(new T.IcosahedronGeometry(.03),0x2b2623,a+.3,.95,deep+.085);box(0x918878,a,.06,deep+.32,1.2,.2,.55)
  }
  // ---- A chimney of limed clay with its head and the soot on it.
  {
   const a=w*.22,b=-.2
   box(0xe3d7c0,a,top+.35,b,.56,1.1,.56);box(0xc6b698,a,top+.16,b,.66,.16,.66);box(0xb39c80,a,top+.93,b,.68,.1,.68);box(0x9c8468,a,top+1.01,b,.58,.08,.58);box(0x1f1a17,a,top+1.055,b,.34,.02,.34)
   tops.push(new T.Vector3(a,top+1.15,b).applyMatrix4(place).toArray())
  }
  // ---- What stands around: a bench, split wood under the eaves, a ladder to the
  // loft, a barrel under the corner and a fence with a few hollyhocks.
  if(i<4){
   const a=windows[0]*w*.5+windows[1]*w*.5;box(0x8a7153,a,.46,deep+.3,1.25,.06,.3);for(const s of [-.48,.48])box(0x6d573f,a+s,.24,deep+.3,.08,.44,.26)
   const end=half-.62;for(let r=0;r<5;r++)for(let j=0;j<6-(r%2);j++)put(new T.CylinderGeometry(.085,.085,.42+.06*rand(),6).rotateX(PI/2),[0xc49a63,0xa87d4d,0xb78c58][floor(rand()*3)],end-.44+j*.17+(r%2)*.085,.16+r*.15,deep+.24)
   put(new T.CylinderGeometry(.27,.25,.72,10),0x86694a,-half-.02+.34,.42,deep+.36);for(const r of [.2,.62])put(new T.CylinderGeometry(.277,.27,.05,10),0x3f3832,-half+.32,r,deep+.36)
   for(const s of [-.19,.19])box(0x84705a,half+.62,1.35,.1+s,.05,3,.05,0,0,.34);for(let r=0;r<8;r++)box(0x96806a,half+1.02-.118*r,.22+.335*r,.1,.04,.04,.4)
   const line=deep+2.3,gap=door*w
   for(let a=-half-.6;a<half+.6;a+=.21){if(abs(a-gap)<.62)continue;const h=.84+.1*rand();box([0x8f8270,0x7d7060,0x9c8e79][floor(rand()*3)],a,h/2-.06,line+.03*rand(),.085,h+.12,.03,0,0,.06*(rand()-.5))}
   for(const [p,q] of [[-half-.7,gap-.62],[gap+.62,half+.7]])for(const r of [.26,.66])box(0x75674f,(p+q)/2,r,line-.03,q-p,.065,.05)
   for(const p of [-half-.7,gap-.64,gap+.64,half+.7])box(0x66553f,p,.42,line-.03,.12,1.1,.12)
   for(let j=0;j<9;j++){
    const a=-half-.2+j*.42+.15*rand(),b=line-.35-.3*rand(),h=.8+.75*rand();if(abs(a-gap)<.7)continue
    put(new T.CylinderGeometry(.012,.02,h,4),0x66803c,a,h/2,b,0,0,.05*(rand()-.5),garden)
    for(let q=0;q<4;q++)put(new T.IcosahedronGeometry(.1-.014*q).scale(1,.5,1),[0x5f7d38,0x6f8d42][q%2],a+.07*sin(q*2.4),.12+.13*q,b+.07*cos(q*2.4),0,0,0,garden)
    for(let q=0;q<5;q++)put(new T.IcosahedronGeometry(.062-.006*q),[0xc8456a,0xe7d3d6,0xa52f45,0xe0a33c][j%4],a+.05*sin(q*2.4),h*.5+q*h*.11,b+.05*cos(q*2.4),0,0,0,garden)
   }
  }
 }
 const limed=lime.clone();limed.vertexColors=true
 for(const [list,m] of [[walls,limed],[roofs,straw]]){const o=new T.Mesh(mergeGeometries(list),m);o.receiveShadow=true;root.add(o)}
 // Nobody sees the shadow of a house from the yard, the map ends before it.
 const body=k.build(root),plants=garden.build(root);body.castShadow=plants.castShadow=false
 return {tops,plants}
}
