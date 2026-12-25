// The road to Tvarožná between stubble fields, with the pit for the first oak
// cross.
import * as T from 'three'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {daisy} from './spring-shore.js?levels'
import {outskirts} from './spring-bank.js?summer'

const {sin,cos,PI,hypot}=Math
export const pit=[20.6,-13]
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

function dug(scene,obstacles,earth){
 const [x,z]=pit,k=kit()
 let seed=909
 const tone=new T.Color(0x857058)
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 // The heap lies on the field side, ready to be shovelled back around the post.
 const heap=[x+1.25,z+.2]
 const grit=new T.MeshStandardMaterial({map:earth,vertexColors:true,roughness:1,side:T.DoubleSide})
 const rough=(u,w)=>sin(u*9+1.3*sin(w*7))*sin(w*8+u*3)+.55*sin(u*21+w*9)*sin(w*18-u*6)+.3*sin(u*43-w*17)*sin(w*39+u*11)
 // A sheet of dug earth shaped by place(q,a) => [x,y,z] and coloured by depth.
 function sheet(around,across,place,parent,deep=0x735640,dry=0xc9b08e){
  const g=new T.PlaneGeometry(1,1,around,across),p=g.attributes.position,tint=new Float32Array(3*p.count),c=new T.Color(),d=new T.Color(dry)
  for(let i=0;i<p.count;i++){
   const [u,y,w]=place(Math.floor(i/(around+1))/across,2*PI*(i%(around+1))/around)
   p.setXYZ(i,u,y,w);g.attributes.uv.setXY(i,u/1.1,w/1.1+y*.6)
   c.setHex(deep).lerp(d,T.MathUtils.clamp(.45+.32*rough(u*1.3,w*1.3),0,1)).toArray(tint,3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(tint,3));g.computeVertexNormals()
  const m=new T.Mesh(g,grit);m.castShadow=m.receiveShadow=true;parent.add(m)
 }
 // Crumbled clods, rounder and smaller than they were dug.
 function clod(k,r,color,u,y,w){
  const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const n=1+.2*sin(p.getX(i)/r*4+u*50)*sin(p.getY(i)/r*3+w*40)
   p.setXYZ(i,p.getX(i)*n,p.getY(i)*n*.72,p.getZ(i)*n)
  }
  g.computeVertexNormals();k.piece(g,color,u,y,w,0,rand()*6)
 }
 const crumbs=[0x7a5b41,0x634a36,0x8a6b4c,0x725540]
 const mound=new T.Group();mound.position.set(x,0,z);scene.add(mound)
 const heapTop=(q,a)=>{const u=.86*q*cos(a),w=1.1*q*sin(a);return .43*(1-T.MathUtils.smoothstep(q*(1+.1*sin(a*3)),0,1.02))+.032*rough(u*1.4,w*1.4)*(1-q*q)}
 sheet(64,22,(q,a)=>[1.25+.92*q*cos(a),q===1?-.03:heapTop(q,a),.2+1.16*q*sin(a)],mound)
 const soil=kit()
 for(let i=0;i<64;i++){
  const a=rand()*2*PI,q=.15+.88*Math.sqrt(rand())
  clod(soil,.016+.034*rand()**2,crumbs[i%4],1.25+.92*q*cos(a),Math.max(0,heapTop(Math.min(q,1),a))+.004,.2+1.16*q*sin(a))
 }
 soil.build(mound)
 // Trampled rim and dark walls. The floor sits just above the ground plane,
 // so the walls are drawn as a shaded funnel instead of a real hole.
 const rim=new T.Group();rim.position.set(x,0,z);scene.add(rim)
 sheet(72,8,(q,a)=>{const r=.4+.26*q+.02*sin(a*5)+.015*sin(a*9),u=r*cos(a),w=r*sin(a);return [u,q===1?-.01:(.052+.018*rough(u*2,w*2))*sin(PI*Math.min(1,.12+q*.88)),w]},rim)
 for(let i=0;i<16;i++){const a=rand()*2*PI,r=.46+.24*rand();clod(k,.012+.022*rand(),crumbs[i%4],r*cos(a),.03,r*sin(a))}
 k.build(rim)
 // Saturday's spade still stands in the heap.
 const tool=kit()
 tool.stick(0x8e6a42,[1.36,.36,.55],[1.52,1.42,.66],.019)
 tool.stick(0x8e6a42,[1.44,1.42,.7],[1.6,1.42,.62],.018)
 tool.box(0x6e6a63,1.35,.35,.54,.19,.27,.016,.1,-.45,-.13)
 const spade=tool.build(scene,x,0,z)
 // What is left once the pit has been filled and trampled around the post.
 // Low, uneven and flattened by boots, it fades into the stubble at its edge.
 const tamped=new T.Group();tamped.position.set(x,0,z);scene.add(tamped)
 const flat=new T.PlaneGeometry(1,1,72,16),spots=flat.attributes.position,tint=new Float32Array(4*spots.count),shadeOf=new T.Color()
 const bump=(u,w)=>.5*sin(u*9+1.3*sin(w*7))*sin(w*8+u*3)+.3*sin(u*23+w*11)*sin(w*19-u*8)
 for(let i=0;i<spots.count;i++){
  const a=2*PI*(i%73)/72,q=Math.floor(i/73)/16,r=q*(.98+.1*sin(a*3+1)+.06*sin(a*7)),u=r*cos(a),w=r*sin(a)
  const n=bump(u,w),rise=1-T.MathUtils.smoothstep(q,.1,.92)
  spots.setXYZ(i,u,.012+rise*(.085+.022*n),w)
  shadeOf.setHex(0xc4ad8c).lerp(tone,.3+.3*n).toArray(tint,4*i)
  tint[4*i+3]=1-T.MathUtils.smoothstep(q,.68,1)
  flat.attributes.uv.setXY(i,u/1.3,w/1.3)
 }
 flat.setAttribute('color',new T.BufferAttribute(tint,4));flat.computeVertexNormals()
 const trodden=new T.Mesh(flat,new T.MeshStandardMaterial({map:earth,vertexColors:true,transparent:true,roughness:1,side:T.DoubleSide,depthWrite:false}))
 trodden.receiveShadow=true;tamped.add(trodden)
 const pebbles=kit()
 for(let i=0;i<19;i++){
  const a=i*2.4,q=.24+.62*rand(),s=.016+.026*rand()
  pebbles.piece(new T.IcosahedronGeometry(1,1).scale(s,.6*s,.8*s),[0x9b8a72,0x7d6a55,0xb0a08a][i%3],q*cos(a),.02+.07*(1-T.MathUtils.smoothstep(q,.1,.9)),q*sin(a),0,i)
 }
 pebbles.build(tamped)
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

export function road(scene,submit,obstacles,earth){
 let seed=1846
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const blade=tuft(),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const petals=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const cornflower=daisy(0x2c2f7e,0x4a6fd8),poppy=daisy(0x231518,0xd8361f),chamomile=daisy(0xe9a91c,0xfffaf0)
 const clear=(x,z)=>hypot(x-pit[0],z-pit[1])>.95&&hypot(x-pit[0]-1.25,z-pit[1]-.2)>1.18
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
 // Poppies and cornflowers in loose clumps along the field.
 for(let c=0;c<26;c++){
  const z0=-27+27*rand(),side=rand()<.3?-1:1,x0=roadAt(z0)+side*(1.45+.5*rand())+(side>0?.9*rand():0),kind=c%3?poppy:cornflower
  for(let i=0;i<9;i++){
   const a=i*2.4,r=.62*Math.sqrt(i/9)*(.7+.6*rand()),x=x0+r*cos(a),z=z0+r*sin(a),h=.24+.2*rand(),s=.95+.5*rand()
   if(!clear(x,z)||z>-1.8&&x<18.2)continue
   submit('bankGrass',blade,leaf,x,0,z,.2,h*1.05,.2,0x8a9f4a,0,rand()*6)
   submit('buttercup',kind,petals,x,h*.95,z,s,s,s,0xffffff,.35*sin(i+c),i,.35*cos(i+c))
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
 return {fill:dug(scene,obstacles,earth)}
}
