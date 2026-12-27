// The second and the third oak cross for the closing film: one on a winter
// evening above the lit village, one in the blossom of spring. Each stands in
// a small landscape of its own high above the village, turned so that the sun
// of the village shines on it from the left front.
import * as T from 'three'
import {rise,bend,dice,plain,strip,trees,woods,cottage,place,evening,chimneys,snowfall} from './landscapes.js'
import {armAt,roofAt,timber} from './summer-timber.js'
import {wreath} from './summer-wagon.js'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {daisy} from './spring-shore.js?levels'
import {onQuality} from './settings.js'

const {sin,cos,PI,abs,max,min,hypot}=Math,{smoothstep,lerp,clamp}=T.MathUtils
const towards=[.6,-.8],slope=1.155
// Soft shadow of the cross, wider and paler the farther it falls.
function shadow(root,color,strength){
 const c=document.createElement('canvas'),n=c.width=c.height=512,x=c.getContext('2d'),scale=n/6
 const at=(a,b)=>[(a+1)*scale,(b+4.4)*scale]
 x.lineCap='round'
 const line=(a,b,w,far)=>{
  for(let i=0;i<9;i++){
   x.strokeStyle=`rgba(255,255,255,${.13-.05*far})`;x.lineWidth=(w+(.05+.2*far)*(1-i/4.5))*scale
   if(x.lineWidth>0){x.beginPath();x.moveTo(...at(...a));x.lineTo(...at(...b));x.stroke()}
  }
 }
 const cast=h=>towards.map(v=>v*slope*h)
 for(let i=0;i<8;i++)line(cast(.42*i),cast(.42*i+.32),.17,i/8)
 const [ax,az]=cast(armAt);line([ax-.86,az],[ax+.86,az],.17,.75)
 const g=new T.PlaneGeometry(6,6,14,14).rotateX(-PI/2).translate(2,0,-1.4),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,rise(p.getX(i),p.getZ(i))+.03)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color,transparent:true,opacity:strength,depthWrite:false}))
 root.add(mesh)
}
export function winterCross(scene){
 const root=new T.Group(),toWorld=place(root),k=kit(),lit=kit(),rand=dice(1846);scene.add(root)
 const snow=new T.Color(0xdde8ff),hollow=new T.Color(0xa3b8ea)
 plain(root,(c,x,z)=>{
  // Furrows show through the snow of the fields.
  const field=smoothstep(abs(x-bend(z)),2.2,4)*smoothstep(-z,3,9)
  c.copy(snow).lerp(hollow,.22+.2*sin(x*.6+2*sin(z*.3))*sin(z*.45)+.34*field*max(0,sin((x+.35*z)*2.2)))
 })
 for(const s of [-.45,.45])strip(k,s,.1,0xa9b9da,.024)
 // Somebody walked from the road to the cross and back.
 for(let i=0;i<30;i++){
  const back=i>14,f=(i%15)/14,x=lerp(back?-1.9:2.6,.12,f),z=lerp(back?1.6:6.4,.62,f)+(back?.3*sin(f*3):0),s=i%2?.09:-.09
  const a=back?2.05:-2.74
  k.ball(0x93a7d0,x+s*cos(a),rise(x,z)+.021,z-s*sin(a),.055,.006,.125,0,a)
 }
 // This cross has a small roof against the weather.
 const cross=timber(1);cross.rotation.y=PI/2-.12;root.add(cross)
 for(const s of [-1,1])k.piece(new T.BoxGeometry(1.2,.085,.37).translate(s*.6,.058,0).rotateZ(-s*.56).rotateY(-.12),0xf6f9ff,0,roofAt,0)
 k.ball(0xf1f5fd,.05,-.02,-.05,.8,.22,.62);k.ball(0xf1f5fd,-.35,-.03,.1,.6,.14,.5)
 k.box(0xf6f9ff,-.42,armAt+.105,.05,.66,.045,.15,0,-.12);k.box(0xf6f9ff,.42,armAt+.105,-.05,.66,.045,.15,0,-.12)
 // Evergreen twigs with rose hips, tied at the joint.
 const twig=(a,l,b)=>{
  const from=[.012,armAt+.06,.13],to=[from[0]+l*sin(a),from[1]-l*cos(a),.15+b]
  k.stick(0x5a4028,from,to,.007,.003)
  for(let i=2;i<20;i++)for(const s of [-1,1]){
   const f=i/20,p=from.map((v,n)=>lerp(v,to[n],f)),q=.085*(1.15-f)
   k.stick(i%3?0x2f5a3a:0x3f7048,p,[p[0]+q*sin(a+s*.85),p[1]-q*cos(a+s*.85),p[2]+.02*sin(i*2.4)],.0055,.002)
  }
 }
 for(const [a,l,b] of [[-.75,.42,0],[-.35,.56,.02],[.02,.62,.04],[.4,.55,.02],[.8,.4,0]])twig(a,l,b)
 for(let i=0;i<9;i++)k.ball(0xc2281c,.07*sin(i*2.4)+.02,armAt-.02-.03*(i%5),.185,.017)
 for(const s of [-1,1]){k.piece(new T.TorusGeometry(.04,.012,5,14).scale(1.3,.8,1),0xb3271e,.012+s*.05,armAt+.07,.19,0,0,s*.4);k.box(0xb3271e,.012+s*.04,armAt-.08,.2,.03,.24,.004,0,0,s*.2)}
 // A lantern in the snow.
 const [lx,lz]=[.5,.58],iron=0x2c2721
 k.box(iron,lx,.1,lz,.17,.026,.17);k.box(iron,lx,.36,lz,.17,.02,.17)
 for(const a of [-1,1])for(const b of [-1,1])k.box(iron,lx+a*.075,.23,lz+b*.075,.013,.26,.013)
 k.piece(new T.ConeGeometry(.13,.09,4),iron,lx,.415,lz,0,PI/4);k.piece(new T.TorusGeometry(.05,.007,6,16),iron,lx,.485,lz)
 k.piece(new T.CylinderGeometry(.02,.022,.1,10),0xf0e2bd,lx,.165,lz)
 lit.ball(0xffffff,lx,.25,lz,.018,.042,.018)
 const smokes=[[-13,-25,5.4,.12],[-5.6,-28,6,-.1],[3.6,-30,5.2,.08],[11.5,-26,6,-.2],[20,-30,5.4,-.3]].map(a=>cottage(k,lit,...a,true))
 // Snow on a fence along the road.
 for(let i=0;i<11;i++){
  const z=1.5-2.1*i,x=bend(z)-1.7,y=rise(x,z),z2=z-2.1,x2=bend(z2)-1.7,y2=rise(x2,z2)
  k.stick(0x5b493a,[x,y-.1,z],[x,y+.85,z],.055,.05);k.ball(0xf6f9ff,x,y+.87,z,.085,.05,.085)
  if(i<10)for(const h of [.4,.7]){k.stick(0x6b5645,[x,y+h,z],[x2,y2+h,z2],.032);k.stick(0xf6f9ff,[x,y+h+.035,z],[x2,y2+h+.035,z2],.024)}
 }
 woods(root,[[4.6,-5.2,1.05,0,.4],[-6.4,-9,1,0,1],[-9.5,-16,1.1,2,2],[8.6,-13,1.1,0,3],[-1.6,-19,.95,2,.6],[14,-19,1.15,2,4]],0x6c6462,true)
 k.build(root).castShadow=false
 const lights=lit.build(root);lights.castShadow=false
 lights.material=new T.MeshBasicMaterial({color:new T.Color(3,1.7,.62)})
 shadow(root,0x5f78b4,.62)
 // The light of the lantern on the snow and on the wood.
 const glow=new T.PointLight(0xffa850,7,8);glow.position.set(lx+.1,.62,lz+.25);root.add(glow)
 // Evening sky: a warm rim under the deepening blue.
 evening(root,[[-1,0xd9b7b0],[.0,0xe6b9a2],[.1,0xd3b3bd],[.24,0x9fa9cf],[.5,0x6c80b5],[1,0x465a92]])
 const smoke=chimneys(root,smokes),falling=snowfall(root,480,rand)
 return {root,toWorld,update(t){
  falling(t);smoke(t)
  glow.intensity=7*(1+.05*sin(t*9)*sin(t*5.3))
 }}
}

export function springCross(scene){
 const root=new T.Group(),toWorld=place(root),k=kit(),rand=dice(1847);scene.add(root)
 const meadow=new T.Color(0x64852f),young=new T.Color(0x84ad43),dark=new T.Color(0x587a33),soil=new T.Color(0x8a6d49)
 plain(root,(c,x,z)=>{
  c.copy(meadow).lerp(dark,.3+.3*sin(x*.7)*sin(z*.6+x*.2))
  // Narrow fields of young grain and one ploughed strip beyond the meadow.
  const far=smoothstep(-z,10,13)*smoothstep(abs(x-bend(z)),1.6,2.4),n=((Math.floor((x+.22*z)/5.2)%4)+4)%4
  c.lerp([young,meadow,soil,dark][n],far*.85)
 })
 strip(k,0,1,0xa58a5e,.012);strip(k,0,.2,0x7f9440,.02)
 for(const s of [-.45,.45])strip(k,s,.11,0x84694a,.024)
 const cross=timber(2);cross.rotation.y=PI/2-.12;root.add(cross)
 // A fresh wreath and a jug of flowers the children brought.
 const ring=wreath(root)
 ring.bind({pattern:['leaf','daisy','leaf','tansy'],ribbon:'white'})
 ring.root.position.set(.016,armAt-.02,.135);ring.root.rotation.set(PI/2,PI/2,0);ring.root.scale.setScalar(1.95)
 const [jx,jz]=[.42,.5]
 k.piece(new T.LatheGeometry([[0,0],[.075,0],[.105,.05],[.115,.11],[.09,.18],[.062,.22],[.075,.25],[.066,.25],[.055,.215]].map(p=>new T.Vector2(...p)),20),0x9c4f2b,jx,.04,jz)
 k.piece(new T.CylinderGeometry(.113,.108,.02,20,1,true),0xe9d9b5,jx,.165,jz)
 for(let i=0;i<15;i++){
  const a=i*2.4,r=.035+.15*Math.sqrt(i/15),h=.5+.14*sin(i*1.7)-.5*r,x=jx+r*cos(a),y=.04+h,z=jz+r*sin(a),c=[0xfff8ee,0xd8322a,0xf4c832,0x6f86dc][i%4]
  k.stick(0x5f8a35,[jx+.02*cos(a),.24,jz+.02*sin(a)],[x,y,z],.005,.004)
  if(i%4===1){for(let j=0;j<4;j++)k.ball(c,x+.014*cos(j*PI/2),y+.018,z+.014*sin(j*PI/2),.017,.032,.017)}
  else{for(let j=0;j<7;j++)k.ball(c,x+.026*cos(j*.898),y+.004,z+.026*sin(j*.898),.016,.007,.016);k.ball(c===0xf4c832?0xd98a1a:0xf0b02a,x,y+.008,z,.012)}
  k.ball(0x6f9a3c,jx+.6*r*cos(a+.5),.3+.05*sin(i),jz+.6*r*sin(a+.5),.045,.008,.016,0,-a,.6)
 }
 for(const a of [[-14,-26,5.4,.12],[-6.4,-30,6,-.1],[4.2,-31,5.2,.08],[13,-27,6,-.2]])cottage(k,null,...a,false)
 k.build(root).castShadow=false
 shadow(root,0x24380f,.5)
 // The leaves of the grown trees become petals, a few stay green.
 let map=null
 scene.traverse(o=>{if(o.material?.name==='foliage')map=o.material.map})
 const petals=new T.MeshLambertMaterial({map,alphaTest:.39,vertexColors:true,side:T.DoubleSide,color:new T.Color(1.9,1.8,1.8),emissive:0x94787e})
 const tones=[0xfffdfb,0xfff1f1,0xffdfe5,0xfff8f2,0xfbd0da].map(c=>new T.Color(c)),fresh=new T.Color(0x8fb548),c=new T.Color()
 const crowns=trees().map(({leaves},shape)=>{
  const g=leaves.clone(),p=g.attributes.color,each=shape?4:5
  for(let i=0;i<p.count;i++){
   const n=Math.floor(i/each),shade=clamp((p.getX(i)+p.getY(i))*1.15,.62,1.08)
   c.copy(n%8?tones[(n*7)%5]:fresh).multiplyScalar(shade);p.setXYZ(i,c.r,c.g,c.b)
  }
  return g
 })
 const full=[]
 for(const [o,shape] of woods(root,[[3.7,-2.4,1,0,2.2],[-6.2,-6.5,.95,1,1],[-9,-13,1,2,2],[8.8,-9.5,1,1,3],[-1.2,-16,.9,2,.6],[13,-15,1.1,2,4],[5.4,-17,.9,1,5]],0x8a7462,false)){
  const m=new T.Mesh(crowns[shape],petals);o.add(m);full.push(m)
 }
 const blade=tuft(),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),m=new T.Object3D(),meshes=[]
 const shaded=(x,z)=>{
  const f=(x*towards[0]+z*towards[1])/(towards[0]**2+towards[1]**2),off=hypot(x-f*towards[0],z-f*towards[1]),h=f/slope
  return h>0&&h<3.3&&off<.13||abs(h-armAt)<.14&&off<.75
 }
 const scatter=(g,n,near,put)=>{
  const mesh=new T.InstancedMesh(g,leaf,n);let i=0
  while(i<n){
   const x=(rand()-.5)*2*near,z=5-rand()*near*1.7
   if(abs(x-bend(z))<1.05||hypot(x-jx,z-jz)<.2||hypot(x,z)<.13)continue
   put(m,x,rise(x,z),z);m.updateMatrix();mesh.setMatrixAt(i,m.matrix)
   mesh.setColorAt(i++,new T.Color(g===blade?[0xb4da62,0x9fc850,0xc9e47e][i%3]:0xffffff).multiplyScalar((g===blade?1.55:1)*(shaded(x,z)?.5:1)))
  }
  root.add(mesh);mesh.frustumCulled=false;meshes.push([mesh,n])
 }
 scatter(blade,5200,9,(m,x,y,z)=>{const s=min(1,.45+hypot(x,z)*.4);m.position.set(x,y,z);m.rotation.set(0,rand()*6,0);m.scale.set(.4,(.16+.2*rand())*s,.4)})
 for(const g of [daisy(0xe9a91c,0xfffaf0),daisy(0xd9a514,0xf7d23a)])
  scatter(g,170,7,(m,x,y,z)=>{const s=1+.6*rand();m.position.set(x,y+.16+.14*rand(),z);m.rotation.set(.3*rand(),rand()*6,.3*rand());m.scale.set(s,s,s)})
 // Petals drift down from the blossoming tree.
 const drift=new T.InstancedMesh(new T.CircleGeometry(.021,5).scale(1,.7,1),new T.MeshLambertMaterial({color:0xfff0f2,emissive:0x9a868a,side:T.DoubleSide}),190)
 const all=Array.from({length:190},()=>[(rand()-.42)*9,rand()*4.4,4-rand()*8,.6+rand()*.8])
 drift.frustumCulled=false;root.add(drift);meshes.push([drift,190])
 onQuality(q=>{for(const [mesh,n] of meshes)mesh.count=Math.round(n*q.grass)})
 return {root,toWorld,update(t){
  all.forEach(([x,y,z,s],i)=>{
   if(i>=drift.count)return
   m.position.set(x-.22*t+.25*sin(t*1.1+i),(((y-t*.34*s)%4.4)+4.4)%4.4,z+.15*sin(t+i*2));m.rotation.set(t*1.7*s+i,i,t*1.2+i);m.scale.setScalar(1);m.updateMatrix();drift.setMatrixAt(i,m.matrix)
  })
  drift.instanceMatrix.needsUpdate=true
 }}
}
