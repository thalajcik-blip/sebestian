// The road to Tvarožná between stubble fields, with the pit for the first oak
// cross, and the old stone cross by the bell tower.
import * as T from 'three'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {daisy} from './spring-shore.js?levels'
import {outskirts} from './spring-bank.js?summer'

const {sin,cos,PI,hypot}=Math
export const pit=[20.6,-13]
export const oldCross=[-6.9,-3.6]
export const roadAt=z=>17.2+.35*sin(z*.31)
// Sheaves stacked in rows. Later scenes keep the space around the pit free.
const stooks=[[22.6,-2.6],[24.7,-5.9],[23.9,-9.2],[25,-17.6],[22.8,-20.6],[25.2,-23.8],[28.4,-3.4],[28.9,-11],[28.6,-19]]

export function summerland(x,z){
 return outskirts(x,z)||x>15.35&&x<25.7&&z>-27&&z<.6
}
// Trees that would stand in the road or by the cross move to the field edge.
// The last one makes room for the neighbour's bench.
// Their order must stay, because the index seeds the shape of every tree.
export function clearRoad(trees){
 for(const [i,x,z] of [[26,29.6,-6.6],[13,30.4,-15],[5,29.8,-23.6],[21,28.8,2.4],[34,31,-29.5],
 [18,12.6,-24.4],[39,13.9,-28.6],[0,28.2,-33.6],[46,-3.3,-13.8]])trees[i].splice(0,2,x,z)
}

function stook(){
 const k=kit()
 let seed=1845
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const straw=[0xd7ae55,0xe6c476,0xc4973f,0xdcb863]
 for(let i=0;i<6;i++){
  const a=i*PI/3,c=cos(a),s=sin(a)
  // Each sheaf leans on the others and flares above and below its band.
  const at=(f,u,v)=>{
   const r=.44*(1-f)+.1,y=1.12*f,spread=.095+.2*Math.abs(f-.6)
   return [c*r+u*spread*-s+v*spread*c,y,s*r+u*spread*c+v*spread*s]
  }
  for(let j=0;j<24;j++){
   const b=j*2.4,q=Math.sqrt((j+.5)/24),u=q*cos(b),v=q*sin(b),color=straw[j%4],top=.93+.12*rand()
   k.stick(color,at(0,u,v),at(.6,u,v),.034,.024)
   k.stick(color,at(.6,u,v),at(top,u*1.3,v*1.3),.024,.017)
   const ear=at(top,u*1.3,v*1.3)
   k.ball(0xc08a35,ear[0],ear[1]+.03,ear[2],.018,.055,.018,.3*s,0,-.3*c)
  }
  const band=at(.6,0,0)
  k.ball(0xa87a30,band[0],band[1],band[2],.118,.024,.118)
 }
 const mesh=k.build(new T.Group())
 return mesh
}

function stoneCross(scene,obstacles){
 const [x,z]=oldCross,k=kit(),stone=0xbdb5a2,light=0xcfc8b6,dark=0x958e7e
 k.box(dark,0,.09,0,1.32,.18,1.12)
 k.box(stone,0,.26,0,1,.18,.84)
 k.box(light,0,.66,0,.62,.64,.5)
 k.box(stone,0,1.01,0,.76,.08,.64)
 k.box(dark,0,.68,.252,.4,.36,.012)
 // Chamfered arms with small trefoil ends.
 k.piece(new T.CylinderGeometry(.088,.112,1.75,8),stone,0,1.9,0,0,PI/8)
 k.piece(new T.CylinderGeometry(.085,.085,.98,8),stone,0,2.32,0,PI/8,0,PI/2)
 for(const [a,b] of [[-.53,2.32],[.53,2.32],[0,2.82]]){
  k.ball(light,a,b,0,.105,.105,.085)
  for(const s of [-1,1])k.ball(stone,a+(a?-Math.sign(a)*.04:s*.09),b+(a?s*.09:-.04),0,.068,.068,.066)
 }
 for(let i=0;i<16;i++){
  const a=i*2.4
  k.ball(i%3?0x71804a:0x8d9560,.6*cos(a),.03+.012*(i%4),.5*sin(a),.06+.02*(i%3),.018,.05)
 }
 k.build(scene,x,0,z).rotation.y=PI/2-.12
 obstacles.push([x,0,z,1.05,2.8,1.2])
}

function dug(scene,obstacles){
 const [x,z]=pit,k=kit()
 let seed=909
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 // The heap lies on the field side, ready to be shovelled back around the post.
 const heap=[x+1.25,z+.2]
 const soil=kit()
 soil.ball(0x6b4c33,1.25,-.03,.2,.74,.42,.95)
 for(let i=0;i<150;i++){
  const a=rand()*2*PI,q=Math.sqrt(rand()),r=.05+.07*rand()
  const lump=[1.25+.84*q*cos(a),.41*Math.sqrt(Math.max(0,1-q*q))-.01,.2+1.06*q*sin(a)]
  soil.piece(new T.IcosahedronGeometry(r,0),[0x7a573a,0x5d422d,0x86643f,0x6f5136][i%4],...lump,rand()*3,rand()*3)
 }
 // Trampled rim and dark walls. The floor sits just above the ground plane,
 // so the walls are drawn as a shaded funnel instead of a real hole.
 for(let i=0;i<34;i++){
  const a=i*2*PI/34
  k.piece(new T.IcosahedronGeometry(.055+.035*rand(),0),i%2?0x7a573a:0x65482f,.43*cos(a),.015,.43*sin(a),i,i*2)
 }
 // Saturday's spade still stands in the heap.
 const tool=kit()
 tool.stick(0x8e6a42,[1.36,.36,.55],[1.52,1.42,.66],.019)
 tool.stick(0x8e6a42,[1.44,1.42,.7],[1.6,1.42,.62],.018)
 tool.box(0x6e6a63,1.35,.35,.54,.19,.27,.016,.1,-.45,-.13)
 const rim=k.build(scene,x,0,z),mound=soil.build(scene,x,0,z),spade=tool.build(scene,x,0,z)
 // What is left once the pit has been filled and trampled around the post.
 const top=kit()
 top.ball(0x6b4c33,0,-.04,0,.62,.13,.6)
 for(let i=0;i<46;i++){
  const a=i*2.4,q=.62*Math.sqrt((i+.5)/46)
  top.piece(new T.IcosahedronGeometry(.045+.035*rand(),0),[0x7a573a,0x5d422d,0x86643f][i%3],q*cos(a),.06*(1-q),q*sin(a),i,i*2)
 }
 const tamped=top.build(scene,x,0,z)
 const shade=document.createElement('canvas');shade.width=shade.height=128
 const c=shade.getContext('2d'),glow=c.createRadialGradient(64,64,8,64,64,64)
 glow.addColorStop(0,'#120b07');glow.addColorStop(.72,'#21150d');glow.addColorStop(.9,'#4b3421');glow.addColorStop(1,'#4b342100')
 c.fillStyle=glow;c.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(shade);map.colorSpace=T.SRGBColorSpace
 const hole=new T.Mesh(new T.CircleGeometry(.46,36).rotateX(-PI/2),new T.MeshStandardMaterial({map,transparent:true,roughness:1,depthWrite:false}))
 hole.position.set(x,.012,z);hole.receiveShadow=true;scene.add(hole)
 const block=[heap[0],0,heap[1],1.15,.5,1.6]
 obstacles.push([x,0,z,.72,.3,.72],block)
 // 0 is the open pit, 1 the finished one. The men take the soil from the heap.
 function fill(f){
  mound.scale.y=1-.93*f
  mound.visible=f<1
  hole.visible=rim.visible=f<.6
  tamped.visible=f>=.6
  spade.visible=!f
  block[3]=f<1?1.15:-9
 }
 fill(0)
 return fill
}

export function road(scene,submit,obstacles){
 let seed=1846
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const blade=tuft(),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const petals=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const cornflower=daisy(0x2c2f7e,0x4a6fd8),poppy=daisy(0x231518,0xd8361f),chamomile=daisy(0xe9a91c,0xfffaf0)
 const clear=(x,z)=>hypot(x-pit[0],z-pit[1])>.95&&hypot(x-pit[0]-1.25,z-pit[1]-.2)>1.05
 // Grassy verges on both sides of the wheel tracks.
 for(let i=0;i<9000;i++){
  const x=14.9+rand()*4.6,z=-33+rand()*34.4,off=Math.abs(x-roadAt(z))
  if(off<.95+rand()*.5||z>-1.8&&x<18.2&&z<.5||!clear(x,z))continue
  const h=.13+.3*rand()
  submit('bankGrass',blade,leaf,x,0,z,.4,h,.4,[0x8a9f4a,0xb9b45e,0xa1a552,0x738f3f][i%4],0,rand()*6)
  if(i%17===0){
   const s=1+.5*rand(),kind=i%51===0?cornflower:i%34===0?poppy:chamomile
   submit(kind===chamomile?'daisy':'buttercup',kind,petals,x,h*.8,z,s,s,s,0xffffff,.3*sin(i),i,.3*cos(i))
  }
 }
 // Cut straw stands in drilled rows and pales towards the horizon.
 for(let x=19.55;x<33;x+=.35)for(let z=-33;z<1;z+=.3){
  const a=x+.05*(rand()-.5),b=z+.24*(rand()-.5)
  if(rand()<.2+.028*Math.max(0,x-25)||!clear(a,b))continue
  submit('bankGrass',blade,leaf,a,0,b,.21,.1+.07*rand(),.21,[0xe0bd68,0xcfa550,0xf0d58c][Math.floor(rand()*3)],0,rand()*6)
 }
 const model=stook()
 for(const [i,[x,z]] of stooks.entries()){
  const s=.94+.12*rand()
  submit('stook',model.geometry,model.material,x,0,z,s,s,s,0xffffff,0,i*1.3)
  if(x<27)obstacles.push([x,0,z,1.05,1.1,1.05])
 }
 stoneCross(scene,obstacles)
 return {fill:dug(scene,obstacles)}
}
