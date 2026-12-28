// The orchard behind the barn and the props for the optional spring chores.
import * as T from 'three'
import {kit} from './spring-props.js'
import {gates} from './barn.js'
import {tuft} from './garden.js?canopy'
import {grafts,youngTree} from './grafts.js'
export {grafts}

const {sin,cos,PI}=Math
export const appleTree=[-3.6,24,7]
export const barn={front:[gates.front,12.2],back:[gates.back,17.6]}
export const ladderAt=[2.35,11.92]
export const blooms=[
 {name:'pivoňku',at:[-1.9,21.6]},{name:'kopretinu',at:[-4.4,29.3]},
 {name:'zvonek',at:[-7.7,29.7]},{name:'chrpu',at:[-11,29.2]},{name:'růži',at:[-14.2,30.7]}
]
export const eggs=[[4.52,.22,9.1],[1.66,.2,11.95],[2.75,.04,8.1],[4.35,.04,1.95],[-2.2,.04,1.6]]

function flower(k,kind){
 const green=0x55752e,tops=kind===4?[[0,.62,0],[.17,.47,.08],[-.15,.51,.1],[.03,.35,-.16]]:
  [[0,.44,0],[.13,.34,.06],[-.11,.37,-.07]]
 for(const [x,y,z] of tops){
  k.stick(green,[x*.25,0,z*.25],[x,y,z],.008,.005)
  for(let i=0;i<3;i++){
   const a=i*2.2+y*9
   k.ball(green,x*.6+.05*cos(a),y*(.25+.2*i),z*.6+.05*sin(a),.058,.008,.022,0,-a,.3)
  }
  if(kind===1){
   for(let i=0;i<13;i++){
    const a=i*2*PI/13
    k.ball(0xfffcf0,x+.046*cos(a),y,z+.046*sin(a),.033,.005,.011,0,-a)
   }
   k.ball(0xf0b428,x,y+.005,z,.02,.012,.02)
  }else if(kind===2){
   for(let i=0;i<3;i++){
    const a=i*2.1
    k.piece(new T.CylinderGeometry(.013,.036,.066,10,1,true),0x6d5fbe,x+.045*cos(a),y-.03-.05*i,z+.045*sin(a),.25*sin(a),0,-.25*cos(a))
   }
  }else if(kind===3){
   for(let i=0;i<14;i++){
    const a=i*2.4,r=i<6?.018:.04
    k.piece(new T.ConeGeometry(.014,.05,5),i<6?0x5a3a9c:0x2f62cf,x+r*cos(a),y+.02,z+r*sin(a),sin(a)*.9,0,-cos(a)*.9)
   }
   k.ball(0x47602b,x,y-.008,z,.018,.024,.018)
  }else{
   const tones=kind===4?[0xb5203a,0xd13b50,0x96152c]:[0xe77fa3,0xf4adc3,0xd85f8b]
   for(let i=0;i<17;i++){
    const a=i*2.4,h=i/16,r=.05*Math.sqrt(1-h*.86)
    k.ball(tones[i%3],x+r*cos(a),y+.05*h,z+r*sin(a),.029,.03,.012,.5*sin(a),PI/2-a)
   }
  }
 }
}
// A graft in its first spring. How it grows on is in grafts.js.
function graft(scene,x,z,i){
 const k=kit()
 k.stick(0x71503a,[0,0,0],[.03,1.02,0],.03,.021)
 k.stick(0x8b6748,[.03,1,0],[.02,1.42,.02],.019,.012)
 // Linen and wax seal the place where last year's scion was joined.
 for(let j=0;j<5;j++)k.piece(new T.CylinderGeometry(.034,.034,.026,10),j%2?0xdac7a0:0xefe0be,.03,.96+j*.026,0,.12,j)
 k.stick(0xa98258,[.13,0,.02],[.13,1.28,.02],.019)
 k.box(0xcbb07a,.08,.78,.01,.13,.022,.06)
 for(let j=0;j<7;j++){
  const a=j*2.4+i,y=1.13+j*.048,r=.27-.02*j
  const tip=[.02+r*cos(a),y+.16,r*sin(a)]
  k.stick(0x7b5b3e,[.02,y,.01],tip,.008,.004)
  for(let l=0;l<7;l++){
   const f=.4+l*.1,b=a+l*2.4
   k.ball(l%2?0x7fa442:0x98b955,tip[0]*f+.035*cos(b),y+.16*f+.01,tip[2]*f+.035*sin(b),.04,.005,.021,.3*sin(b),-b,.2)
  }
  if(j%2)k.ball(0xffe4e9,...tip,.028,.02,.028)
 }
 k.build(scene,x,0,z)
 const soil=new T.Mesh(new T.CircleGeometry(.4,28).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x7d5f41,roughness:1}))
 soil.position.set(x,.012,z);soil.receiveShadow=true;scene.add(soil)
 const dry=soil.material.color.clone(),damp=new T.Color(0x3d2a1c)
 return {x,z,wet(f=1){soil.material.color.lerpColors(dry,damp,f);soil.material.roughness=1-.58*f}}
}

// In summer only the lasting parts remain: the fence, hen house, cart and grafts,
// which are a year older.
export function garden(scene,submit,obstacles,summer=false){
 let seed=1846
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const blade=tuft(),leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const dot=new T.IcosahedronGeometry(1,1),petal=new T.MeshStandardMaterial({roughness:.89})
 for(let i=0;i<13500;i++){
  const x=-19+rand()*18.2,z=17.9+rand()*17
  if(Math.abs(z-19.9)<.75+rand()*.4&&x>-13)continue
  if(grafts.some(([a,b])=>Math.hypot(x-a,z-b)<.42))continue
  // The hedgehog keeps a trodden run along the fence.
  if(z>30.95&&x>-10.3&&x<-8.1&&i%9)continue
  const strip=x>-14.6&&x<-1.6&&Math.abs(z-29.5)<1
  const path=!summer&&z>30.69&&z<31.66&&x>-10.25&&x<-8.15
  const h=((strip?.2:.1)+.24*rand())*(path?.045:1)
  submit('bankGrass',blade,leaf,x,0,z,.42,h,.42,(summer?[0xc6bc66,0x8a9f4a,0xa5a552]:[0xc2cb69,0x8db04f,0x8db04f])[i%3],0,rand()*6)
  if(strip?i%2===0:i%19===0)submit('daisy',dot,petal,x,h*.9,z,.03,.02,.03,[0xfffada,0xffbc22,0x8f86d8,0xf08fae][Math.floor(rand()*4)])
 }
 const wood=kit()
 // Pickets close the far side and the west end of the orchard.
 function picket(x,z,turn){
  const h=.98+.08*sin(x*5+z*3)
  wood.box([0x8b6a48,0x9a7850,0x7c5d3f][Math.floor(rand()*3)],x,h/2,z,turn?.03:.085,h,turn?.085:.03,0,0,.04*(rand()-.5))
 }
 for(let x=-15.3;x<-.9;x+=.17)picket(x,31.95,false)
 for(let z=20.9;z<31.9;z+=.17)picket(-15.3,z,true)
 for(const y of [.3,.76]){
  wood.box(0x74553a,-8.1,y,31.99,14.5,.07,.05)
  wood.box(0x74553a,-15.34,y,26.4,.05,.07,11.1)
 }
 // A low hen house against the farm building.
 const [cx,,cz]=eggs[0]
 for(const s of [-1,1])wood.box(0x9b7449,cx,.42,cz+s*.45,.78,.6,.05)
 wood.box(0x8b653f,cx+.36,.42,cz,.05,.6,.9)
 wood.box(0x93703f,cx,.12,cz,.8,.05,.92)
 wood.box(0x93703f,cx-.38,.62,cz,.05,.2,.92)
 wood.box(0xb38a51,cx-.06,.8,cz,1.02,.05,1.12,0,0,.2)
 for(let i=0;i<30;i++)wood.box(i%2?0xd9b560:0xe8cb82,cx-.25+rand()*.5,.16+.03*rand(),cz-.35+rand()*.7,.24,.01,.012,0,rand()*3,.2*rand())
 // Hay cart, with the shafts resting on the ground.
 const [wx,,wz]=eggs[2]
 wood.box(0x91683f,wx,.67,wz,.92,.06,1.7)
 for(const s of [-1,1]){
  wood.box(0x7f5836,wx+s*.45,.87,wz,.05,.34,1.7,0,0,-s*.16)
  wood.stick(0x7f5836,[wx+s*.33,.62,wz-.7],[wx+s*.3,.05,wz-1.75],.032)
  wood.piece(new T.TorusGeometry(.42,.036,8,28),0x5a3d28,wx+s*.58,.45,wz+.12,0,PI/2)
  wood.piece(new T.CylinderGeometry(.075,.075,.13,12),0x4b3323,wx+s*.58,.45,wz+.12,0,0,PI/2)
  for(let i=0;i<8;i++){
   const a=i*PI/4
   wood.stick(0x7f5836,[wx+s*.58,.45,wz+.12],[wx+s*.58,.45+.41*cos(a),wz+.12+.41*sin(a)],.017)
  }
 }
 wood.stick(0x4b3323,[wx-.6,.45,wz+.12],[wx+.6,.45,wz+.12],.03)
 for(let i=0;i<150;i++){
  const x=(rand()-.5)*.76,z=(rand()-.5)*1.5
  wood.box([0xcaa550,0xe1c272,0xb88e42][i%3],wx+x,.72+.27*rand()*(1-Math.abs(x)),wz+z,.34,.012,.014,.4*rand(),rand()*3,.4*rand())
 }
 // Straw by the barn. The egg rests in a hollow on top.
 const [sx,,sz]=eggs[1]
 wood.ball(0xbd9444,sx,.02,sz,.44,.18,.36)
 for(let i=0;i<190;i++){
  const a=rand()*6.28,r=.46*Math.sqrt(rand())
  wood.box([0xcaa550,0xe8cb82,0xb88e42][i%3],sx+r*cos(a),.18*Math.sqrt(1-Math.min(1,r*r/.22))+.012,sz+r*.8*sin(a),.3,.011,.012,0,rand()*3,.25*(rand()-.5))
 }
 // Nettles by the yard fence.
 const [nx,,nz]=eggs[3]
 for(let i=0;i<27;i++){
  const a=i*2.4,r=.17+.33*(i/27),x=nx+r*cos(a),z=nz+r*sin(a)*.8,h=.4+.35*rand()
  wood.stick(0x4d6b2b,[x,0,z],[x+.04*sin(a),h,z],.009,.005)
  for(let j=0;j<5;j++){
   const y=h*(.3+.17*j),b=j*PI/2+a
   for(const s of [-1,1])wood.ball(j%2?0x416624:0x557d30,x+s*.06*cos(b),y,z+s*.06*sin(b),.066,.006,.028,0,-b,-s*.3)
  }
 }
 wood.build(scene)
 obstacles.push([cx,0,cz,.8,.9,.95],[wx,0,wz,1.05,1,1.75],[sx,0,sz,.4,.3,.4],[nx,0,nz,.32,.6,.3],
  ...grafts.map(([x,z])=>[x,0,z,.12,1.4,.12]))

 if(summer){
  grafts.forEach(([x,z],i)=>youngTree(scene,x,z,i,1845))
  return
 }
 const flowers=blooms.map(({at:[x,z]},i)=>{
  const k=kit();flower(k,i)
  return k.build(scene,x,0,z)
 })
 const clutch=eggs.map(([x,y,z],i)=>{
  const k=kit()
  k.ball([0xf3dcc0,0xe5b98f,0xf8ecd8][i%3],0,.036,0,.036,.036,.049)
  return k.build(scene,x,y,z)
 })
 const k=kit()
 ;[[0,0],[.12,.03],[-.11,.04],[.05,-.1],[-.06,-.09]].forEach(([x,z],i)=>{
  const colors=[0xf4adc3,0xfffcf0,0x6d5fbe,0x2f62cf,0xc42f47]
  k.stick(0x55752e,[x*.2,0,z*.2],[x,.3,z],.007)
  for(let j=0;j<9;j++)k.ball(colors[i],x+.032*cos(j*2.4),.3+.004*j,z+.032*sin(j*2.4),.022,.015,.022)
  k.ball(0x6c8b3a,x*.8,.2,z*.8,.05,.01,.024,0,i)
 })
 k.piece(new T.CylinderGeometry(.034,.045,.07,12),0xe9dcc0,0,.1,0)
 k.piece(new T.CylinderGeometry(.06,.045,.1,16),0x9c5b34,0,.03,0)
 const bouquet=k.build(scene,-9.76,1.06,-8)
 bouquet.visible=false
 return {flowers,clutch,bouquet,grafts:grafts.map(([x,z],i)=>graft(scene,x,z,i))}
}
