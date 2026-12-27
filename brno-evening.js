// The last picture of chapter IV: a field road beyond Vyškov on a summer
// evening. Somebody sings alone by the open window of a cottage.
import * as T from 'three'
import {rise,bend,dice,plain,strip,trees,woods,cottage,evening,chimneys} from './landscapes.js'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {soft} from './summer-dusk.js'
import {onQuality} from './settings.js'

const {sin,cos,PI,abs,max,hypot}=Math,{smoothstep,lerp,clamp}=T.MathUtils
const ground=[0,70,150],house=[5.2,-6.2,5.6,-.42]
export function eveningRoad(scene){
 const root=new T.Group(),k=kit(),lit=kit(),rand=dice(1850);scene.add(root)
 root.position.set(...ground);root.visible=false
 const toWorld=([x,y,z])=>[x+ground[0],y+ground[1],z+ground[2]]
 const [hx,hz,hw,turn]=house,about=(a,b)=>[hx+a*cos(turn)+b*sin(turn),hz-a*sin(turn)+b*cos(turn)]
 const door=about(hw*.12,1.7),fork=[bend(-1.2),-1.2]
 // Distance from the footpath between the road and the door.
 const path=(x,z)=>{const [ax,az]=fork,[bx,bz]=door,f=clamp(((x-ax)*(bx-ax)+(z-az)*(bz-az))/((bx-ax)**2+(bz-az)**2),0,1);return hypot(x-lerp(ax,bx,f),z-lerp(az,bz,f)-.35*sin(f*PI))}
 const stubble=new T.Color(0xc4a25c),shade=new T.Color(0xaa8748),meadow=new T.Color(0x7d8a3a),far=new T.Color(0x9aa24c),soil=new T.Color(0x9c7a50)
 const yard=(x,z)=>1-smoothstep(hypot((x-hx)*.75,z-hz),3.6,5.4)
 plain(root,(c,x,z)=>{
  c.copy(stubble).lerp(shade,.5+.5*sin((x+.2*z)*5))
  const n=((Math.floor((x+.3*z)/6.5)%3)+3)%3
  c.lerp([far,shade,meadow][n],.8*smoothstep(-z,12,15))
  c.lerp(meadow,max(yard(x,z),1-smoothstep(abs(x-bend(z)),1.5,2.3)))
  c.lerp(soil,.85*(1-smoothstep(path(x,z),.25,.5))*smoothstep(hypot(x-bend(z),0),.8,1.4))
 })
 strip(k,0,1.02,0xb4925f,.012);strip(k,0,.2,0x8d8f45,.02)
 for(const s of [-.45,.45])strip(k,s,.11,0x967450,.024)
 cottage(k,lit,hx,hz,hw,turn,false)
 // The left window stands open, its two wings lean out into the evening.
 const y=rise(hx,hz)-.1,window=[...about(-.32*hw,1.75)],[wx,wz]=window
 for(const s of [-1,1]){
  const [cx,cz]=about(-.32*hw+s*.52,1.86),yaw=turn-s*.95
  k.box(0x5d4029,cx,y+1.2,cz,.34,.78,.03,0,yaw);const [px,pz]=about(-.32*hw+s*.525,1.885);k.box(0xd9b878,px,y+1.2,pz,.25,.66,.02,0,yaw)
 }
 // Red flowers on the sill and a bench below.
 {const [sx,sz]=about(-.32*hw,1.8);k.box(0x6b4a2c,sx,y+.74,sz,.95,.06,.24,0,turn)
  for(const s of [-.32,.32]){const [px,pz]=about(-.32*hw+s,1.82);k.piece(new T.CylinderGeometry(.075,.055,.12,10),0xa4532f,px,y+.83,pz);for(let i=0;i<9;i++)k.ball(i%3?0x5f7f35:0xc8322a,px+.08*cos(i*2.4),y+.93+.05*(i%3),pz+.07*sin(i*2.4),.045)}
  const [bx,bz]=about(-.32*hw,2.05);k.box(0x7a5a38,bx,y+.44,bz,1.5,.06,.32,0,turn);for(const s of [-.6,.6]){const [px,pz]=about(-.32*hw+s,2.05);k.box(0x6b4c2e,px,y+.22,pz,.08,.44,.28,0,turn)}}
 // Sheaves stand in the stubble, a low fence at the yard.
 for(const [x,z] of [[-6.2,1.5],[-8.4,-3],[-6.9,-8.5],[-11.5,-.5],[-12.6,-7],[-9.6,-13],[1.9,4.4],[5.4,2.6],[9.6,1],[13,-3.4]]){
  const h=rise(x,z)
  // Eight sheaves lean together, tied below the ears, which fan out on top.
  for(let i=0;i<8;i++){
   const a=i*PI/4+x,tone=[0xb98d42,0xc99c4c,0xae8239][i%3],put=(g,color,r,y)=>k.piece(g.rotateX(-.2).rotateY(PI/2-a),color,x+r*cos(a),h+y,z+r*sin(a))
   if(!i)k.piece(new T.ConeGeometry(.33,.42,9),0xd4aa58,x,h+1.3,z)
   put(new T.CylinderGeometry(.085,.17,.86,7),tone,.25,.42)
   put(new T.CylinderGeometry(.19,.08,.34,7),0xd0a452,.12,.99)
   put(new T.CylinderGeometry(.092,.092,.05,7),0x7d5a28,.16,.83)
  }
 }
 k.build(root).castShadow=false
 const panes=lit.build(root);panes.castShadow=false;panes.material=new T.MeshBasicMaterial({color:new T.Color(2,1.15,.42)})
 // Trees in full leaf.
 let map=null;scene.traverse(o=>{if(o.material?.name==='foliage')map=o.material.map})
 const green=new T.MeshLambertMaterial({map,alphaTest:.39,vertexColors:true,side:T.DoubleSide,color:new T.Color(1.75,1.8,1.2),emissive:0x2c3a10})
 for(const [o,shape] of woods(root,[[9.4,-7.6,1.25,0,2.2],[1.2,-9.4,1,1,1],[-9.5,-17,1.1,2,2],[14.5,-14,1.1,1,3],[-3.6,-22,1,2,.6],[-15,-9,1.1,0,4]],0x8a7462,false)){const m=new T.Mesh(trees()[shape].leaves,green);o.add(m)}
 const blade=tuft(),m=new T.Object3D(),count=2600,grass=new T.InstancedMesh(blade,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),count)
 for(let i=0;i<count;){
  const x=(rand()-.45)*17,z=7-rand()*18,r=abs(x-bend(z)),green=r<2.2||yard(x,z)>.45
  if(r<1.05||path(x,z)<.45||hypot((x-hx)*.8,z-hz)<2.1||!green&&rand()<.55)continue
  const v=.35+.25*rand();m.position.set(x,rise(x,z),z);m.rotation.set(0,rand()*6,0);m.scale.set(v,green?.2+.2*rand():.13,v);m.updateMatrix()
  grass.setMatrixAt(i,m.matrix);grass.setColorAt(i++,new T.Color(green?[0xb9c25c,0xa3b04a,0xd3c867][i%3]:0xe6c069).multiplyScalar(1.3))
 }
 grass.frustumCulled=false;root.add(grass);onQuality(q=>{grass.count=Math.round(count*q.grass)})
 // Long soft shadows, since the shadow map covers only the square.
 const blot=new T.MeshBasicMaterial({map:soft(4,[[0,'#3a2a1c'],[.5,'#3a2a1c90'],[1,'#3a2a1c00']]),transparent:true,opacity:.5,depthWrite:false})
 const cast=(x,z,w,d,h=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),blot);o.position.set(x+w*.36,h||rise(x,z)+.034,z);root.add(o);return o}
 const under=cast(0,0,2.3,.6);cast(hx+2.4,hz+.4,7,4.6)
 evening(root,[[-1,0xd8b48a],[0,0xf2c48c],[.07,0xf3b585],[.2,0xd9b3ab],[.42,0x9db1cf],[1,0x5f86b8]])
 const smoke=chimneys(root,[[about(hw*.22,-.2)[0],y+4.6,about(hw*.22,-.2)[1]]],0xf0dcc8)
 return {root,toWorld,window:[wx,y+1.25,wz],door,road:z=>[bend(z),rise(bend(z),z),z],height:rise,
  shade(x,z){under.position.set(x+.8,rise(x,z)+.036,z)},update:smoke}
}
