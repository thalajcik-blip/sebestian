// The carter's ladder wagon by the well and his two unharnessed horses.
import * as T from 'three'
import {kit} from './spring-props.js'

const {sin,cos,PI}=Math
export const wagonAt=[-2.1,-9.2]
// The muddy wheel that brings back the memory, on the side facing the yard.
export const wheelAt=[wagonAt[0]+1.12,.52,wagonAt[1]+.76]
export const horsesAt=[[-4.85,-11.75],[-6.15,-11.6]]

// Every wheel is its own mesh around its axle, so that it can turn.
function wheel(parent,x,z,r,muddy){
 const k=kit()
 wheelParts(k,z,r,muddy)
 return {mesh:k.build(parent,x,r,z),r}
}
function wheelParts(k,side,radius,muddy){
 const s=Math.sign(side),wood=0x8a6238,r=radius
 k.piece(new T.TorusGeometry(r-.035,.036,8,36).scale(1,1,1.25),0x6d4a2c)
 k.piece(new T.CylinderGeometry(r,r,.055,36,1,true),0x4c4a47,0,0,0,PI/2)
 k.piece(new T.CylinderGeometry(.085,.1,.26,14),0x5c3d25,0,0,0,PI/2)
 k.piece(new T.CylinderGeometry(.045,.045,.1,12),0x3d3b38,0,0,s*.16,PI/2)
 for(let i=0;i<12;i++){
  const a=i*PI/6+.1
  k.stick(wood,[.07*cos(a),.07*sin(a),0],[(r-.05)*cos(a),(r-.05)*sin(a),0],.021,.017)
 }
 if(!muddy)return
 for(let i=0;i<70;i++){
  const a=-PI/2+(i/69-.5)*3.5+.05*sin(i*5),q=r-.02-.09*((i*37)%11)/11
  k.ball(i%3?0x8d6b48:0x75563a,q*cos(a),q*sin(a),s*(.03+.02*sin(i*3)),.034+.014*sin(i),.028,.018,0,0,a)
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

// A smooth skin over rings [y, z, half width, half height] along the body.
function skin(rings,x=0,sides=18,steps=5){
 const curve=k=>{
  const n=rings.length-1,i=Math.min(n-1,Math.floor(k)),f=k-i
  const at=j=>rings[Math.max(0,Math.min(n,j))]
  return rings[0].map((_,c)=>{
   const [a,b,d,e]=[at(i-1)[c],at(i)[c],at(i+1)[c],at(i+2)[c]]
   return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)
  })
 }
 const total=(rings.length-1)*steps,p=[],index=[]
 for(let j=0;j<=total;j++){
  const k=j/steps,[y,z,w,h]=curve(k),a=curve(Math.max(0,k-.05)),b=curve(Math.min(rings.length-1,k+.05))
  const dy=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dy,dz)||1
  for(let i=0;i<=sides;i++){
   const t=i*2*PI/sides,u=Math.max(.002,h)*cos(t)
   p.push(x+Math.max(.002,w)*sin(t),y+u*dz/l,z-u*dy/l)
   const n=j*(sides+1)+i
   if(i&&j)index.push(n-sides-2,n-sides-1,n,n-sides-2,n,n-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
function horse(scene,[x,z],coat,mane,sock,phase){
 const root=new T.Group();root.position.set(x,0,z);scene.add(root)
 const dark=0x211812,body=kit()
 body.piece(skin([[1.16,-.86,.02,.03],[1.17,-.8,.17,.2],[1.15,-.6,.27,.31],[1.1,-.32,.29,.33],[1.06,-.02,.32,.35],
  [1.07,.26,.3,.36],[1.11,.5,.25,.33],[1.12,.67,.18,.25],[1.12,.75,.03,.06]],0,26),coat)
 for(const s of [-1,1]){
  body.piece(skin([[1.12,.46,.1,.17],[.92,.48,.095,.13],[.74,.5,.067,.085],[.56,.52,.056,.064],[.5,.52,.052,.058],[.32,.51,.036,.043],[.17,.51,.047,.05],[.1,.535,.047,.052],[.06,.55,.052,.06]],s*.16,12,4),coat)
  body.piece(skin([[1.14,-.56,.12,.24],[.9,-.5,.125,.2],[.72,-.58,.085,.12],[.56,-.7,.05,.075],[.47,-.71,.046,.06],[.3,-.67,.038,.046],[.17,-.66,.048,.052],[.1,-.63,.048,.054],[.06,-.615,.053,.062]],s*.17,12,4),coat)
  for(const [a,b] of [[.51,.555],[-.66,-.61]]){
   const u=s*(a>0?.16:.17)
   body.piece(skin([[.3,a,.039,.046],[.17,a,.051,.054],[.1,b-.02,.051,.056],[.062,b,.054,.063]],u,12,3),sock)
   body.piece(new T.CylinderGeometry(.062,.078,.075,14),0x3a2d24,u,.037,b+.012)
  }
 }
 const barrel=body.build(root)
 const straw=kit()
 straw.piece(new T.TorusGeometry(.3,.055,10,28).scale(.86,1.18,1),0x4a2c18,0,1.1,.5,-.18)
 const collar=straw.build(root);collar.visible=false
 // The neck turns at the withers and bends in its upper half. The head hangs
 // from a joint of its own at the poll.
 const neck=new T.Group();neck.position.set(0,1.24,.46);root.add(neck)
 const crest=kit(),k=kit(),at=(y,z)=>[y-1.24,z-.46],ring=([y,z,w,h])=>[...at(y,z),w,h]
 const face=[[1.86,.94,.05,.05],[1.83,1.0,.088,.115],[1.74,1.08,.1,.135],[1.62,1.17,.082,.105],[1.5,1.26,.06,.078],[1.4,1.33,.057,.068],[1.34,1.37,.045,.05],[1.32,1.385,.01,.012]].map(ring)
 crest.piece(skin([[1.12,.42,.16,.29],[1.3,.58,.15,.27],[1.5,.75,.112,.2],[1.68,.88,.09,.15],[1.8,.96,.08,.115],[1.86,1,.03,.05]].map(ring),0,20),coat)
 k.piece(skin(face,0,20),coat)
 k.piece(skin([[1.43,1.305,.059,.071],[1.385,1.34,.057,.064],[1.34,1.372,.046,.051],[1.318,1.387,.01,.012]].map(ring),0,16),dark)
 for(const s of [-1,1]){
  const [ey,ez]=at(1.765,1.11)
  k.ball(0x120d0a,s*.088,ey,ez,.017,.024,.026)
  k.ball(0xf5ead8,s*.103,ey+.008,ez+.008,.004,.004,.004)
  k.ball(coat,s*.082,ey+.03,ez-.002,.022,.012,.034,.5)
  const [ny,nz]=at(1.375,1.385)
  k.ball(0x0d0908,s*.032,ny,nz,.011,.017,.012,.5)
  const [ty,tz]=at(1.94,.965)
  k.piece(new T.ConeGeometry(.037,.15,10).scale(1,1,.55),coat,s*.058,ty,tz,.12,s*.3,-s*.2)
 }
 // The halter: two bands around the nose and the poll, joined by cheek straps.
 const band=(y,z,w,h)=>k.piece(skin([[y+.012,z-.009,w,h],[y-.012,z+.009,w,h]].map(ring),0,18,2),0x4a2c18)
 band(1.55,1.222,.074,.094);band(1.8,1.03,.098,.13)
 for(const s of [-1,1])k.stick(0x4a2c18,[s*.096,...at(1.78,1.06)],[s*.074,...at(1.55,1.222)],.009)
 // Mane locks fall to one side of the crest, a forelock between the ears.
 for(let i=0;i<34;i++){
  const f=i/33,y=1.44+.47*f,z=.4+.5*f,a=.11+.05*sin(i*2.3)
  const [u,v]=at(y,z)
  crest.stick(i%4?mane:0x3a2a1f,[0,u,v],[.085+.03*sin(i*1.7),u-a,v-.02],.02,.013)
  crest.stick(i%3?mane:0x3a2a1f,[.085+.03*sin(i*1.7),u-a,v-.02],[.125,u-a-.16-.04*sin(i*3),v-.035],.013,.003)
 }
 for(let i=0;i<7;i++){
  const [u,v]=at(1.9,.98),w=(i-3)*.011
  k.stick(mane,[w,u,v],[w*2.2,u-.13-.02*(i%3),v+.105],.011,.003)
 }
 // Everything of the head is modelled in the space of the neck.
 const poll=new T.Group(),nape=new T.Vector3(0,...at(1.79,.955)),bend=new T.Vector3(0,...at(1.5,.7))
 neck.add(poll);poll.position.copy(nape)
 k.build(poll).geometry.translate(0,-nape.y,-nape.z)
 const throat=crest.build(neck).geometry,shape=throat.attributes.position,lie=throat.attributes.normal
 const calm=[shape.array.slice(),lie.array.slice()],long=nape.length(),way=nape.clone().divideScalar(long)
 // Where each point lies between the withers and the poll and how far below
 // the middle of the neck, where the gullet runs.
 const lengthwise=Array.from({length:shape.count},(_,i)=>{
  const y=calm[0][3*i+1],z=calm[0][3*i+2],f=(y*way.y+z*way.z)/long
  return [f,T.MathUtils.smoothstep(f,.32,.82),T.MathUtils.smoothstep(z*way.y-y*way.z,.03,.12)]
 })
 const spin=(y,z,a)=>[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
 const lips=new T.Vector3(0,...at(1.34,1.37))
 let bent=0,gulped=null
 // curl bends the upper neck, nod the head. gulp runs from 1 at the jaw to 0.
 function flex(curl,nod,turn=0,gulp=null){
  poll.rotation.set(curl+nod,turn,0,'YXZ')
  const [y,z]=spin(nape.y-bend.y,nape.z-bend.z,curl)
  poll.position.set(0,bend.y+y,bend.z+z)
  if(Math.abs(curl-bent)<.002&&gulp===null&&gulped===null)return
  bent=curl;gulped=gulp
  const [p,n]=calm
  lengthwise.forEach(([f,w,below],i)=>{
   const j=3*i,a=curl*w,swell=gulp===null?0:.02*below*Math.exp(-(((f-gulp)/.085)**2))
   const [u,v]=spin(p[j+1]+swell*n[j+1]-bend.y,p[j+2]+swell*n[j+2]-bend.z,a),[ny,nz]=spin(n[j+1],n[j+2],a)
   shape.setXYZ(i,p[j]+swell*n[j],bend.y+u,bend.z+v);lie.setXYZ(i,n[j],ny,nz)
  })
  shape.needsUpdate=lie.needsUpdate=true
 }
 const tail=new T.Group();tail.position.set(0,1.32,-.8);root.add(tail)
 const hair=kit()
 for(let i=0;i<20;i++){
  const a=i*2.4,q=.045*Math.sqrt(i/20),b=[q*cos(a),-.2,-.1+q*sin(a)],c=[1.6*q*cos(a),-.72-.09*sin(i*5),-.09+1.4*q*sin(a)]
  hair.stick(i%4?mane:0x3a2a1f,[q*.4*cos(a),.02,.02],b,.02,.022)
  hair.stick(i%4?mane:0x3a2a1f,b,c,.022,.006)
 }
 hair.build(tail).castShadow=false
 const chin=new T.Object3D();chin.position.set(0,...at(1.47,1.2)).sub(nape);poll.add(chin)
 // thirst lowers the head to a pail on the ground.
 let clock=phase,thirst=0
 function update(dt){
  clock+=dt
  // Mostly at rest, with a slow nod now and then and a flick of the tail.
  const nod=Math.max(0,sin(clock*.31))**6,flick=Math.max(0,sin(clock*.53+1))**10
  // At rest the head follows the neck a little later. While drinking the
  // upper neck pumps with every gulp and the muzzle keeps to the water.
  const beat=clock*4.4,look=.07*sin(clock*.37)
  const curl=T.MathUtils.lerp(.05*sin(clock*.9-.6)+.1*nod,.2+.17*sin(beat),thirst)
  let tip=.06*sin(clock*.7-1)+.08*nod,low=0
  if(thirst){
   // However the neck bends, the turn of the head keeps the lips as far from
   // the withers as the pail, and the withers then point them into it.
   const down=-.862+.022*sin(beat+1),[u,v]=spin(nape.y-bend.y,nape.z-bend.z,curl),py=bend.y+u,pz=bend.z+v
   const hy=lips.y-nape.y,hz=lips.z-nape.z,p=Math.hypot(py,pz),h=Math.hypot(hy,hz)
   const open=Math.acos(T.MathUtils.clamp((down*down+.09-p*p-h*h)/(2*p*h),-1,1))+Math.atan2(pz,py)-Math.atan2(hz,hy)-curl
   const [y,z]=spin(hy,hz,curl+open)
   low=Math.atan2(.3,down)-Math.atan2(pz+z,py+y)
   tip=T.MathUtils.lerp(tip,open,thirst)
  }
  flex(curl,tip,1.4*look*(1-thirst)+.05*thirst*sin(clock*1.7),thirst>.6?1.15-1.35*(beat/(2*PI)%1):null)
  neck.rotation.x=T.MathUtils.lerp(.1+.03*sin(clock*.9)+.2*nod,low,thirst)
  neck.position.set(0,1.24-.14*thirst,.46+.08*thirst)
  neck.rotation.y=look*(1-thirst)
  tail.rotation.z=.05*sin(clock*1.1)+.34*flick*sin(clock*7)
 }
 update.chin=chin
 update.drink=f=>{thirst=f}
 update.root=root
 update.harness=on=>{collar.visible=on}
 // The legs belong to the body mesh, so a walk swings their vertices only.
 let legs=null
 update.walk=(phase,amount)=>{
  const p=barrel.geometry.attributes.position
  if(!legs){
   legs=[]
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=1-T.MathUtils.smoothstep(y,.62,.98)
    if(w&&Math.abs(x)>.02)legs.push([i,y,z,w,(x>0?0:PI)+(z>0?0:PI/2)])
   }
  }
  for(const [i,y,z,w,offset] of legs){
   const a=.42*amount*w*sin(phase+offset),drop=1.02-y,rise=Math.max(0,cos(phase+offset))
   p.setY(i,y+drop*(1-cos(a))+.075*amount*rise*w*(1-y))
   p.setZ(i,z+drop*sin(a))
  }
  p.needsUpdate=true
 }
 return update
}
// By the well both halters are tied to the ropes in the boy's hand. Harnessed,
// the wagon stands or drives anywhere, facing its own -x.
export function team(scene,obstacles,hand){
 const cart=wagon(scene)
 const bay=horse(scene,horsesAt[0],0x7a4527,0x1c1410,0x2a1c14,0)
 const chestnut=horse(scene,horsesAt[1],0xa4622f,0xd9b274,0xe9dcc4,4.2)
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
  phase+=d*2*PI/1.5
  pair.forEach((h,i)=>h.walk(phase+i*1.3,1))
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

// Straw ring with field flowers. grow() closes it quarter by quarter during the day.
export function wreath(parent){
 const g=new T.Group();parent.add(g)
 const quarters=[kit(),kit(),kit(),kit()],bright=[kit(),kit(),kit(),kit()]
 for(let i=0;i<24;i++){
  const a=i*PI/12,k=quarters[Math.floor(i/6)],r=.15
  for(let j=0;j<7;j++){
   const b=a+(j-3)*.05,u=.016*sin(j*2.4),v=.016*cos(j*2.4)
   k.stick([0xd9b257,0xe8c878,0xc0953c][j%3],[(r+u)*cos(b-.17),v,(r+u)*sin(b-.17)],[(r+u)*cos(b+.17),v,(r+u)*sin(b+.17)],.006)
  }
  k.ball(0xc99a42,(r+.045)*cos(a+.1),.01,(r+.045)*sin(a+.1),.026,.008,.009,0,-a-.6)
  // Chamomile only. The blue and red flowers come from the stubble fields.
  const flower=(k,c,b,q,y)=>{
   for(let j=0;j<6;j++)k.ball(c,q*cos(b)+.017*cos(j*1.05),y,q*sin(b)+.017*sin(j*1.05),.012,.006,.012)
   k.ball(c===0xfff7e6?0xe5ad24:0x241a2c,q*cos(b),y+.004,q*sin(b),.008)
  }
  if(i%6===4)flower(k,0xfff7e6,a,r,.03)
  else if(i%2)k.ball(0x6f8c3f,(r-.03)*cos(a),.012,(r-.03)*sin(a),.026,.005,.011,0,-a)
  if(i%6!==4)flower(bright[Math.floor(i/6)],i%2?0x3f62cf:0xd13a22,a+.04*sin(i*3),r+.022*sin(i*2.4),.034)
 }
 const parts=quarters.map(k=>k.build(g)),blooms=bright.map(k=>k.build(g))
 for(const m of [...parts,...blooms])m.castShadow=false
 let size=1,colours=false
 function show(){
  parts.forEach((m,i)=>{m.visible=i<Math.round(4*size);blooms[i].visible=m.visible&&colours})
 }
 show()
 return {root:g,grow(f){size=f;show()},adorn(on){colours=on;show()}}
}
