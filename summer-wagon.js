// The carter's ladder wagon by the well and his two unharnessed horses.
import * as T from 'three'
import {kit} from './spring-props.js'
import {horse} from './horse.js'

const {sin,cos,abs,PI}=Math
export const wagonAt=[-2.1,-9.2]
// The worn wheel that brings back the memory, on the side facing the yard.
export const wheelAt=[wagonAt[0]+1.12,.52,wagonAt[1]+.76]
export const horsesAt=[[-4.85,-11.75],[-6.15,-11.6]]

// Every wheel is its own mesh around its axle, so that it can turn.
function wheel(parent,x,z,r,worn){
 const k=kit()
 wheelParts(k,z,r,worn)
 const mesh=k.build(parent,x,r,z)
 weather(mesh.geometry,r,worn)
 return {mesh,r}
}
// Six felloes with open joints carry twelve spokes and an iron tyre. The worn
// wheel shows what the road does: a cracked spoke bound with rope between two
// laths, another one replaced, a split felloe, wedges under a loose tyre.
function wheelParts(k,side,r,worn){
 const s=Math.sign(side),wood=0x8a6238,iron=0x56504a,pale=0xc9a062,split=0x1c110a,half=.031
 const on=(a,q,z=0)=>[q*cos(a),q*sin(a),z]
 // A flat piece through points of angle and radius, from z back by deep.
 function plate(color,points,z,deep){
  const shape=new T.Shape(points.map(([a,q])=>new T.Vector2(q*cos(a),q*sin(a))))
  k.piece(new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false}),color,0,0,s>0?z-deep:-z)
 }
 // A jagged crack drawn on the face of the wheel, along a and across q.
 function crack(points,width,z=half+.0012){
  const wide=i=>width*sin(PI*(i+.35)/(points.length-.3))
  plate(split,[...points.map(([a,q],i)=>[a,q+wide(i)/2]),...points.map(([a,q],i)=>[a,q-wide(i)/2]).reverse()],z,.0015)
 }
 for(let i=0;i<6;i++){
  const from=i*PI/3+.36+.012,to=(i+1)*PI/3+.36-.012,outer=[],inner=[]
  for(let j=0;j<=12;j++){
   const f=j/12,a=from+(to-from)*f
   outer.push([a,r-.012])
   // Edges knocked off by stones.
   const bite=worn?.016*Math.exp(-(((f-.33)/.07)**2))*(i%2)+.022*Math.exp(-(((f-.72)/.055)**2))*(i===0||i===3?1:0):0
   inner.push([a,r-.088+bite+.0015*sin(i*5+j*2.3)])
  }
  plate([wood,0x7d5731,0x94693d][i%3],[...outer,...inner.reverse()],half,2*half)
 }
 // The tyre with its nails.
 k.piece(new T.LatheGeometry([[r-.013,-.034],[r-.001,-.034],[r+.001,-.03],[r+.001,.03],[r-.001,.034],[r-.013,.034]].map(p=>new T.Vector2(...p)),48),iron,0,0,0,PI/2)
 for(let i=0;i<12;i++){const a=i*PI/6+.62;k.piece(new T.CylinderGeometry(.007,.007,.004,7),0x2f2b28,...on(a,r+.001),0,0,a-PI/2)}
 // The nave: turned wood with two iron hoops, the axle and its linchpin.
 k.piece(new T.LatheGeometry([[.001,-.15],[.058,-.15],[.064,-.14],[.072,-.09],[.092,-.045],[.095,.045],[.074,.09],[.066,.14],[.058,.15],[.001,.15]].map(p=>new T.Vector2(...p)),20),0x6b4729,0,0,0,PI/2)
 for(const z of [-.118,-.066,.066,.118])k.piece(new T.TorusGeometry(abs(z)>.1?.069:.082,.0065,6,22),iron,0,0,z)
 k.piece(new T.CylinderGeometry(.034,.034,.07,12),0x3d3b38,0,0,s*.175,PI/2)
 k.stick(0x2f2b28,[0,.055,s*.195],[0,-.055,s*.195],.007)
 for(let i=0;i<12;i++){
  const a=i*PI/6+.1,q=r-.08
  if(worn&&i===4){
   // Snapped in the middle and mended for the way home.
   const m=.09+(q-.09)*.52
   k.stick(wood,on(a,.07),on(a+.012,m-.004),.021,.019);k.stick(wood,on(a-.035,m+.004),on(a,q),.019,.017)
   for(const [d,f] of [[-.012,.03],[.004,.045],[.014,.026]])k.stick(pale,on(a+d/m,m-.012),on(a+d/m+.01,m+f),.0055,.001)
   for(const d of [-1,1])k.stick(pale,on(a+d*.021/(m-.1),m-.1,s*.012),on(a+d*.021/(m+.1),m+.1,s*.012),.008)
   for(const at of [-.075,-.063,-.051,.05,.062,.074]){
    const [x,y]=on(a,m+at)
    k.piece(new T.TorusGeometry(.0315,.0062,6,14).rotateX(PI/2),0xbda571,x,y,s*.004,.12*(at>0?1:-1),0,a-PI/2)
   }
   k.stick(0xbda571,on(a+.09,m-.05,s*.03),on(a+.2,m-.085,s*.034),.005,.003)
   continue
  }
  // A new spoke still has the colour of fresh wood.
  const c=worn&&i===2?0xd3aa6a:i%3?wood:0x7f5a34
  k.stick(c,on(a,.07),on(a,.14),.024,.023);k.stick(c,on(a,.14),on(a,q-.03),.021,.0165);k.stick(c,on(a,q-.03),on(a,q+.004),.0165,.021)
 }
 if(!worn)return
 // A felloe split along the grain, short cracks at two joints and one spoke
 // that has begun to split too.
 crack([[.5,r-.05],[.62,r-.044],[.7,r-.054],[.83,r-.047],[.94,r-.058],[1.07,r-.05],[1.2,r-.06]],.0125)
 crack([[2.5,r-.03],[2.62,r-.038],[2.71,r-.033],[2.86,r-.043]],.008)
 crack([[3.32,r-.07],[3.4,r-.062],[3.5,r-.067]],.008)
 {
  const a=5*PI/6+.1,p=[]
  for(let i=0;i<=6;i++)p.push([a+(.0014*(i%2?1:-1))/(.16+.03*i),.16+.03*i])
  const w=i=>.0004+.0026*sin(PI*i/6);plate(split,[...p.map(([a,q],i)=>[a+w(i)/q,q]),...p.map(([a,q],i)=>[a-w(i)/q,q]).reverse()],.0205,.004)
 }
 // The wood has shrunk, so wedges hold the tyre where it came loose.
 plate(split,[...Array.from({length:9},(_,i)=>[1.36+.085*i,r-.0125]),...Array.from({length:9},(_,i)=>[2.04-.085*i,r-.0125-.009*sin(PI*i/8)])],half+.0012,.0015)
 for(const a of [1.52,1.72,1.9])plate(pale,[[a-.028,r-.011],[a+.028,r-.011],[a+.018,r-.027],[a-.018,r-.027]],half+.016,.05)
}
// Rust on the tyre and a dry film of mud that thins out towards the nave.
function weather(g,r,worn){
 const p=g.attributes.position,c=g.attributes.color,tone=new T.Color(),mud=new T.Color(0x9a7a55),rust=new T.Color(0x7d4425)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),q=Math.hypot(x,y),a=Math.atan2(y,x),noise=.5+.5*sin(a*7+3*sin(a*3))*sin(a*13+1)
  tone.fromBufferAttribute(c,i)
  if(q>r-.0135)tone.lerp(rust,(worn?.75:.35)*noise)
  const film=T.MathUtils.smoothstep(q/r,.62,1)*(worn?.3+.45*noise:.18*noise)
  tone.lerp(mud,q>r-.0135?film*.5:film)
  c.setXYZ(i,tone.r,tone.g,tone.b)
 }
}
function wagon(scene){
 const root=new T.Group();scene.add(root)
 const k=kit(),wood=0x8f6a42,dark=0x6d4c2e,pale=0xa9824f
 const wheels=[-.68,.68].flatMap(z=>[wheel(root,-1.15,z,.44,false),wheel(root,1.12,z,.52,z>0)])
 k.box(dark,-1.15,.46,0,.13,.13,1.3)
 k.box(dark,1.12,.54,0,.13,.13,1.3)
 k.box(dark,0,.6,0,2.7,.1,.11)
 k.box(dark,-1.15,.63,0,.12,.16,.98)
 k.box(dark,1.12,.66,0,.12,.12,.98)
 for(let i=0;i<5;i++)k.box([wood,pale,0x7f5c38][i%3],0,.735,-.3+i*.15,3.5,.035,.14,0,0,.002*sin(i*3))
 for(const s of [-1,1]){
  // Ladder sides lean outwards and are held by a curved stake at each axle.
  const at=(x,f)=>[x,.76+.62*f,s*(.42+.3*f)]
  for(const [f,r] of [[0,.034],[.5,.022],[1,.034]])k.stick(f===.5?pale:wood,at(-1.78,f),at(1.78,f),r)
  for(let i=0;i<15;i++)k.stick(i%2?pale:wood,at(-1.68+i*.24,0),at(-1.68+i*.24,1),.015)
  for(const x of [-1.15,1.12])k.stick(dark,[x,.62,s*.45],[x,1.3,s*.8],.03,.024)
 }
 for(const x of [-1.8,1.8]){
  k.box(wood,x,.86,0,.05,.24,.8)
  k.stick(dark,[x,1.36,-.7],[x,1.36,.7],.022)
 }
 // Grain sacks for the seat and a rope over the front.
 const load=kit()
 for(const [x,z,a] of [[-1.35,-.12,.2],[-1.1,.16,-.4]]){
  load.ball(0xcbb48a,x,.86,z,.3,.12,.19,0,a)
  load.ball(0xb79d70,x+.27*cos(a),.88,z-.27*sin(a),.05,.05,.06)
 }
 // The pole hangs from the front axle. It lies on the ground until the horses
 // are harnessed to the swingletrees.
 const shaft=kit()
 shaft.stick(dark,[0,0,0],[-2,0,0],.045,.034)
 k.stick(wood,[-1.62,.44,-.5],[-1.62,.44,.5],.026)
 for(const s of [-1,1])k.stick(wood,[-1.72,.42,s*.42-.24],[-1.72,.42,s*.42+.24],.02)
 const tack=kit()
 for(const s of [-1,1])for(const q of [-.23,.23]){
  tack.stick(0x3b2616,[-1.72,.42,s*.42+q],[-3.42,1.02,s*.46+q*1.15],.011)
  tack.stick(0x3b2616,[-3.45,1.3,s*.46+q],[-1.5,1.5,s*.1],.006)
 }
 // A bucket of axle grease hangs under the back.
 k.piece(new T.CylinderGeometry(.11,.09,.2,16),0x5a3d26,1.55,.36,-.05)
 k.piece(new T.CylinderGeometry(.095,.095,.012,16),0x1d1813,1.55,.455,-.05)
 k.stick(0x3d3b38,[1.45,.45,-.05],[1.55,.72,-.05],.006);k.stick(0x3d3b38,[1.65,.45,-.05],[1.55,.72,-.05],.006)
 k.build(root)
 return {root,wheels,pole:shaft.build(root,-1.15,.47,.03),sacks:load.build(root),tack:tack.build(root)}
}

// By the well both halters are tied to the ropes in the boy's hand. Harnessed,
// the wagon stands or drives anywhere, facing its own -x.
export function team(scene,obstacles,hand){
 const cart=wagon(scene)
 const bay=horse(scene,horsesAt[0],{coat:0x84451f,mane:0x1c1410,sock:0x1d1511,blaze:1,white:[0,.27,.24,0]},0)
 const chestnut=horse(scene,horsesAt[1],{coat:0xa8632c,mane:0xd9b274,sock:0xb98a55,points:0x6b4326,white:[.3,.26,.32,.3]},4.2)
 const pair=[bay,chestnut],blocks=[0,1,2,3].map(()=>[0,0,0,-9,1.7,-9])
 obstacles.push(...blocks)
 const block=(i,x,z,w,d)=>{const b=blocks[i];b[0]=x;b[2]=z;b[3]=w;b[5]=d}
 const line=new T.CylinderGeometry(.008,.008,1,6),hemp=new T.MeshStandardMaterial({color:0xb39a6a,roughness:1})
 const ropes=pair.map(horse=>{const rope=new T.Mesh(line,hemp);scene.add(rope);return [horse,rope]})
 const end=new T.Vector3(),up=new T.Vector3(0,1,0),ahead=new T.Vector3()
 let phase=0,away=false
 function well(){
  away=false
  cart.root.position.set(wagonAt[0],0,wagonAt[1]);cart.root.rotation.y=0
  cart.pole.rotation.z=.2;cart.sacks.visible=true;cart.tack.visible=false
  pair.forEach((h,i)=>{h.root.position.set(horsesAt[i][0],0,horsesAt[i][1]);h.root.rotation.y=0;h.harness(false);h.walk(0,0)})
  const [x,z]=wagonAt
  block(0,x,z,3.75,1.75);block(1,x-2.4,z,1.3,.3)
  horsesAt.forEach(([a,b],i)=>block(2+i,a,b+.15,.62,2.2))
  for(const [,rope] of ropes)rope.visible=true
 }
 function follow(){
  const {x,z}=cart.root.position,a=cart.root.rotation.y
  ahead.set(-cos(a),0,sin(a))
  pair.forEach((h,i)=>{
   const s=i?.46:-.46
   h.root.position.set(x+2.95*ahead.x+s*sin(a),0,z+2.95*ahead.z+s*cos(a))
   h.root.rotation.y=Math.atan2(ahead.x,ahead.z)
  })
 }
 function harness(x,z,yaw){
  away=true
  cart.root.position.set(x,0,z);cart.root.rotation.y=yaw
  cart.pole.rotation.z=-.16;cart.sacks.visible=false;cart.tack.visible=true
  for(const h of pair){h.harness(true);h.walk(0,0)}
  follow()
  const across=Math.abs(cos(yaw))>.7
  block(0,x,z,across?3.75:1.75,across?1.75:3.75)
  block(1,x+3*ahead.x,z+3*ahead.z,across?2.6:1.7,across?1.7:2.6)
  block(2,0,0,-9,-9);block(3,0,0,-9,-9)
  for(const [,rope] of ropes)rope.visible=false
 }
 // Rolls the whole team forward by d metres.
 function drive(d){
  cart.root.position.addScaledVector(ahead,d)
  for(const {mesh,r} of cart.wheels)mesh.rotation.z+=d/r
  phase+=d*2*PI/bay.stride
  pair.forEach((h,i)=>h.walk(phase+i*2.1,1))
  follow()
 }
 function update(dt){
  for(const h of pair)h(dt)
  if(away)return
  for(const [horse,rope] of ropes){
   horse.chin.getWorldPosition(end)
   rope.position.lerpVectors(hand,end,.5)
   rope.scale.y=end.distanceTo(hand)
   rope.quaternion.setFromUnitVectors(up,end.sub(hand).normalize())
  }
 }
 well()
 return {update,well,harness,drive,pair,wagon:cart.root,get away(){return away}}
}

// Straw ring with field flowers on a willow hoop. grow() closes it quarter by
// quarter during the day and turns the growing end to Marianna's right hand.
export function wreath(parent){
 const g=new T.Group(),spin=new T.Group();parent.add(g);g.add(spin)
 const hoop=kit()
 for(const [r,y,c] of [[.147,-.004,0x6f4a2c],[.153,.005,0x845a36]])hoop.piece(new T.TorusGeometry(r,.0062,6,40).rotateX(PI/2),c,0,y,0)
 for(let i=0;i<9;i++)hoop.piece(new T.TorusGeometry(.0135,.0032,5,10),0xbda571,.15*cos(i*.7+.2),0,.15*sin(i*.7+.2),0,-i*.7-.2,0)
 const frame=hoop.build(spin)
 const quarters=[0,1,2,3].map(()=>kit()),bright=[0,1,2,3].map(()=>kit())
 const r=.15
 for(let i=0;i<24;i++){
  const a=i*PI/12,k=quarters[Math.floor(i/6)]
  for(let j=0;j<7;j++){
   const b=a+(j-3)*.05,u=.016*sin(j*2.4),v=.016*cos(j*2.4)
   k.stick([0xd9b257,0xe8c878,0xc0953c][j%3],[(r+u)*cos(b-.17),v,(r+u)*sin(b-.17)],[(r+u)*cos(b+.17),v,(r+u)*sin(b+.17)],.006)
  }
  k.ball(0xc99a42,(r+.045)*cos(a+.1),.01,(r+.045)*sin(a+.1),.026,.008,.009,0,-a-.6)
 }
 const flower=(k,c,b,q,y)=>{
  for(let j=0;j<6;j++)k.ball(c,q*cos(b)+.017*cos(j*1.05),y,q*sin(b)+.017*sin(j*1.05),.012,.006,.012)
  k.ball(c===0xfff7e6?0xe5ad24:0x241a2c,q*cos(b),y+.004,q*sin(b),.008)
 }
 // The blue and red flowers come from the stubble fields, between the bunches.
 for(let i=0;i<16;i++)flower(bright[i>>2],i%2?0x3f62cf:0xd13a22,(i+.96)*PI/8,r+.022*sin(i*2.4),.034)
 // One bunch in each of the sixteen places, four in every quarter.
 const bunch={
  daisy(k,a){flower(k,0xfff7e6,a-.05,r-.014,.03);flower(k,0xfff7e6,a+.06,r+.02,.032)},
  leaf(k,a){for(const s of [-1,1]){
   const b=a+s*.07,q=r+s*.022
   k.ball(0x64863a,q*cos(b),.022,q*sin(b),.034,.005,.014,0,-b-s*.5)
   for(const d of [-.013,.009])k.ball(0x789a48,q*cos(b)+d*cos(b+s*.5),.023,q*sin(b)+d*sin(b+s*.5),.009,.005,.022,0,-b-s*.5)
  }},
  ear(k,a){for(const s of [-1,1])for(let j=0;j<5;j++){
   const b=a+(j-2)*.05,q=r+s*(.012+.004*j)
   k.ball(j%2?0xe3b44a:0xc9922f,q*cos(b),.027+.002*j,q*sin(b),.009,.008,.007,0,-b)
  }},
  tansy(k,a){for(const [u,v] of [[-.024,-.05],[.004,-.09],[.026,-.03],[-.006,0],[-.025,.07],[.012,.06],[.03,.1]])k.ball(0xf0b414,(r+u)*cos(a+v),.029,(r+u)*sin(a+v),.0115,.008,.0115)}
 }
 const parts=quarters.map(k=>k.build(spin)),blooms=bright.map(k=>k.build(spin))
 for(const m of [frame,...parts,...blooms])m.castShadow=false
 let size=1,colours=false,bunches=[],bow=null
 // The third quarter runs backwards, as the player bound it. A ribbon is tied
 // to the finished wreath only, at the side that hangs down on the cross.
 function bind(made){
  for(const m of [...bunches,bow])if(m){m.geometry.dispose();m.removeFromParent()}
  const pattern=made?.pattern??['leaf','daisy','leaf','ear']
  bunches=[0,1,2,3].map(n=>{
   const k=kit()
   for(let i=0;i<4;i++)bunch[pattern[made&&n===2?3-i:i]](k,(4*n+i+.5)*PI/8)
   return k.build(spin)
  })
  bow=null
  if(made){
   const k=kit(),c={red:0xb3271e,blue:0x345fae,white:0xf6efdf}[made.ribbon]
   for(const s of [-1,1]){
    k.piece(new T.TorusGeometry(.026,.0085,5,14).scale(1.25,.8,1).rotateX(PI/2),c,-.158,.052,s*.034,0,s*.35)
    k.box(c,-.225,.04,s*.022,.13,.003,.022,0,s*.17,.06)
   }
   k.ball(c,-.158,.054,0,.013,.011,.013)
   bow=k.build(g)
   // Large enough to be seen on the cross from the road, scaled about the knot.
   bow.scale.setScalar(1.55);bow.position.set(.087,-.029,0)
  }
  for(const m of [...bunches,bow])if(m)m.castShadow=false
  show()
 }
 function show(){
  frame.visible=size>0
  parts.forEach((m,i)=>{m.visible=bunches[i].visible=i<Math.round(4*size);blooms[i].visible=m.visible&&colours})
  if(bow)bow.visible=size===1
 }
 bind()
 return {root:g,bind,get size(){return size},grow(f){size=f;spin.rotation.y=f%1?2*PI*f-1.27*PI:0;show()},adorn(on){colours=on;show()}}
}
