// Sculpted models of the eight finds of chapter I. Each one is built around
// its own origin, spring-finds.js puts them in the house and the village.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,sqrt,hypot,atan2,min,max}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const V=T.Vector3,up=new V(0,1,0)
// Repeatable scatter, so that the pictures in the journal match the game.
export function dice(seed){return ()=>(seed=seed*16807%2147483647)/2147483647}
export const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),clamp(t,0,1))
export const matter=(roughness,extra)=>new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide,...extra})

// Collect coloured parts and merge them. A colour may be a function of the
// finished position and normal, which paints plumage and wear without a map.
export function sculpt(){
 const parts=[]
 function add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const p=g.attributes.position,n=g.attributes.normal,colors=new Float32Array(3*p.count),c=new T.Color()
  for(let i=0;i<p.count;i++){
   c.set(typeof color==='function'?color(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)):color)
   c.toArray(colors,3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  parts.push(g)
 }
 function ball(color,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,detail=18){
  add(new T.SphereGeometry(1,detail,Math.round(detail*.7)).scale(w,h,d),color,x,y,z,rx,ry,rz)
 }
 function stick(color,a,b,r,tip=r,sides=7){
  const from=new V(...a),to=new V(...b),axis=to.clone().sub(from)
  const g=new T.CylinderGeometry(tip,r,axis.length(),sides)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
  add(g,color,...from.add(to).multiplyScalar(.5))
 }
 // A limb along a curve. radius(t) may also return [across, depth].
 function limb(color,points,radius,segments=20,sides=12){
  const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  const g=new T.TubeGeometry(curve,segments,1,sides),p=g.attributes.position,c=new V()
  for(let i=0;i<=segments;i++){
   curve.getPointAt(i/segments,c)
   const r=radius(i/segments),[w,h]=Array.isArray(r)?r:[r,r]
   for(let j=0;j<=sides;j++){
    const k=i*(sides+1)+j
    p.setXYZ(k,c.x+(p.getX(k)-c.x)*w,c.y+(p.getY(k)-c.y)*h,c.z+(p.getZ(k)-c.z)*w)
   }
  }
  g.computeVertexNormals()
  add(g,color)
 }
 // A thin curved feather or leaf, x is the span, z the width.
 function blade(color,length,width,place,bow=.1){
  const g=new T.PlaneGeometry(length,width,10,2).rotateX(-PI/2).translate(length/2,0,0),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const t=p.getX(i)/length,k=sqrt(max(0,sin(PI*min(1,.16+t*.84))))*(1-.35*t)
   p.setXYZ(i,p.getX(i),bow*length*sin(PI*t)-6*p.getZ(i)**2,p.getZ(i)*k)
  }
  g.applyMatrix4(place);g.computeVertexNormals()
  add(g,color)
 }
 function build(material,parent){
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  mesh.castShadow=mesh.receiveShadow=true
  parent?.add(mesh)
  return mesh
 }
 return {add,ball,stick,limb,blade,build}
}
function place(x,y,z,rx=0,ry=0,rz=0){
 return new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V(1,1,1))
}
// Put a feather at a point, along dir and with its face towards normal.
function lay(at,dir,normal){
 const x=new V(...dir).normalize(),y=new V(...normal),z=x.clone().cross(y).normalize()
 return new T.Matrix4().makeBasis(x,z.clone().cross(x),z).setPosition(...at)
}
function sheet(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 draw(c,w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
// Fibres, stains and handling marks shared by the paper and the leather.
function weather(c,w,h,random,dark,light,n){
 for(let i=0;i<n;i++){
  c.globalAlpha=.03+.07*random()
  c.fillStyle=random()<.5?dark:light
  c.beginPath()
  c.ellipse(random()*w,random()*h,1+random()*w*.06,1+random()*h*.02,random()*PI,0,2*PI)
  c.fill()
 }
 c.globalAlpha=1
}

// Five decades of turned beads on a wire, a medal and a crucifix below.
// The origin is the nail, the wall lies behind.
export function rosaryModel(){
 const group=new T.Group(),beads=sculpt(),metal=sculpt(),random=dice(421)
 const point=t=>{
  const a=t*2*PI
  return new V(sin(a)*(.082-.046*cos(a)),-.2+.2*cos(a),.004+.034*(.5+.5*cos(a))+.003*sin(5*a))
 }
 const wire=new T.CatmullRomCurve3(Array.from({length:80},(_,i)=>point(i/80)),true)
 metal.add(new T.TubeGeometry(wire,240,.0017,5,true),0x9a7b45)
 const wood=(x,y,z,nx,ny,nz)=>tint(0x35190d,0x87492a,.2+.5*nz+.22*sin(x*900+y*500))
 // Beads leave a wider gap on each side of the larger ones.
 const total=54+8*.9
 let at=1.2
 for(let i=0;i<54;i++){
  const big=i%11===10
  if(big)at+=.9
  // Start and end at the bottom, where the medal joins the loop.
  const u=(.5+at/(total+2.4))%1,p=wire.getPointAt(u),r=big?.0118:.0084
  beads.ball(wood,p.x,p.y,p.z,r,r*.94,r,0,0,random(),12)
  at+=big?1.9:1
 }
 metal.ball((x,y,z,nx,ny,nz)=>tint(0x7c5a26,0xe6c274,.4+.7*nz),0,-.409,.007,.0135,.017,.0045)
 metal.ball(0x6b4c20,0,-.409,.0108,.0045,.009,.0016)
 metal.stick(0x9a7b45,[0,-.42,.006],[0,-.518,.006],.0016)
 for(const [y,r] of [[-.438,.0118],[-.458,.0084],[-.474,.0084],[-.49,.0084],[-.509,.0118]])beads.ball(wood,0,y,.007,r,r*.94,r,0,0,0,12)
 // Crucifix with brass caps and a small cast figure.
 const beam=(w,h,x,y)=>{
  const g=new T.BoxGeometry(w,h,.009,3,3,1)
  beads.add(g,(x,y,z)=>tint(0x3a1d10,0x6e3f22,.5+.5*sin(y*420+x*90)),x,y,.007)
 }
 beam(.0145,.112,0,-.58);beam(.07,.0145,0,-.556)
 for(const [x,y,w,h] of [[-.036,-.556,.006,.019],[.036,-.556,.006,.019],[0,-.523,.019,.006],[0,-.637,.019,.006]])
  metal.add(new T.BoxGeometry(w,h,.0125),0xc79b4c,x,y,.007)
 const cast=(x,y,z,nx,ny,nz)=>tint(0x8b6a34,0xf2d593,.35+.6*nz+.25*ny)
 metal.limb(cast,[[0,-.553,.015],[.001,-.57,.0165],[-.001,-.585,.015],[.0015,-.602,.0165],[0,-.618,.014]],t=>lerp(.0058,.0026,t),14,9)
 for(const s of [-1,1])metal.limb(cast,[[s*.004,-.5575,.015],[s*.016,-.553,.0145],[s*.029,-.5495,.0135]],t=>lerp(.0026,.0017,t),8,7)
 metal.ball(cast,.0015,-.5445,.0165,.0043,.0054,.0045)
 metal.add(new T.BoxGeometry(.012,.006,.002),0xe3c483,0,-.531,.0128)
 beads.build(matter(.36),group)
 metal.build(matter(.38,{metalness:.35}),group)
 return group
}

// Knife cuts in the door jamb. The decal carries the dark groove, the pale
// lower lip and the torn fibres at both ends. Origin at the bottom centre.
export const jamb={width:.122,height:1.12}
export function notchesModel(){
 const W=240,H=2200,random=dice(77),px=W/jamb.width
 function cut(c,x,y,len,angle,deep){
  c.save();c.translate(x,y);c.rotate(angle)
  const shape=(o,k)=>{
   c.beginPath();c.moveTo(-len/2,o)
   c.quadraticCurveTo(-len*.1,o-deep*k,len/2,o-1)
   c.quadraticCurveTo(len*.1,o+deep*k,-len/2,o);c.fill()
  }
  c.fillStyle='#1a0c05';c.globalAlpha=.35;shape(-1,1.7)
  c.globalAlpha=1;c.fillStyle='#e9bd84';shape(deep*.55,1.05)
  c.fillStyle='#1f0f07';shape(-deep*.2,.92)
  c.fillStyle='#5e3418';shape(deep*.18,.36)
  c.strokeStyle='#dcae76';c.lineWidth=1.2
  for(let i=0;i<5;i++){
   const s=i%2?1:-1,xx=s*(len/2-3*random())
   c.globalAlpha=.7;c.beginPath();c.moveTo(xx,1);c.lineTo(xx+s*(4+8*random()),-3+7*random());c.stroke()
  }
  c.restore()
 }
 function letter(c,strokes,x,y,s){
  for(const [color,dx,dy,w] of [['#efc68e',1.6,2.4,8],['#1b0c05',-.7,-1,7.5],['#4d2913',.5,.8,2.6]]){
   c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='bevel'
   for(const line of strokes){
    c.beginPath()
    line.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x+a*s+dx,y+b*s+dy))
    c.stroke()
   }
  }
 }
 const map=sheet(W,H,c=>{
  const row=y=>H-y*H/jamb.height
  const columns=[[-.036,[.2,.37,.53,.65,.755]],[0,[.25,.45,.61,.735,.845]],[.036,[.3,.52,.73,.91,.985]]]
  for(const [x,list] of columns)list.forEach((y,i)=>{
   cut(c,W/2+x*px+(random()-.5)*5,row(y),(.0255+.004*random())*px,(random()-.5)*.13,12+3*random())
   // A short tally under each cut counts the springs.
   for(let k=0;k<=i&&k<5;k++)cut(c,W/2+x*px-17+k*8.5,row(y)+24,13,PI/2+.1*(random()-.5),2.6)
  })
  const V_=[[[-1,-1],[0,1],[1,-1]]],M=[[[-1,1],[-.82,-1],[0,.35],[.82,-1],[1,1]]]
  const S=[[[.85,-.7],[.1,-1],[-.75,-.62],[-.5,-.12],[.5,.2],[.8,.62],[.1,1],[-.85,.72]],[[-.5,-1.75],[0,-1.32],[.5,-1.75]]]
  letter(c,V_,W/2-.036*px,row(1.055),19);letter(c,M,W/2,row(1.055),19);letter(c,S,W/2+.036*px,row(1.055),19)
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(jamb.width,jamb.height).translate(0,jamb.height/2,0),
  new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.9}))
 mesh.receiveShadow=true
 return mesh
}

// The second volume of the school reader, lying closed. It reads from +z.
export function readerModel(){
 const group=new T.Group(),random=dice(1809)
 const w=.176,d=.246
 const leather=(front)=>sheet(704,984,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,W,H)
  g.addColorStop(0,'#7c4a2a');g.addColorStop(.5,'#8f5a33');g.addColorStop(1,'#6b3d22')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  weather(c,W,H,random,'#2c1509','#d29a62',900)
  // Rubbed edges and corners show the board underneath.
  for(let i=0;i<620;i++){
   const side=i%4,t=random(),e=random()**3*46
   const x=side===0?e:side===1?W-e:t*W,y=side===2?e:side===3?H-e:t*H
   c.globalAlpha=.32*random();c.fillStyle='#e0bd8a'
   c.beginPath();c.ellipse(x,y,2+9*random(),1+4*random(),random()*3,0,7);c.fill()
  }
  for(const [x,y] of [[0,0],[W,0],[0,H],[W,H]]){
   const r=c.createRadialGradient(x,y,4,x,y,82)
   r.addColorStop(0,'#e9cfa2');r.addColorStop(.45,'#caa06c99');r.addColorStop(1,'#caa06c00')
   c.globalAlpha=1;c.fillStyle=r;c.fillRect(0,0,W,H)
  }
  c.globalAlpha=1
  if(!front)return
  // Blind tooled frame, dark line with a light lower edge.
  for(const [o,s,l] of [[0,'#2b1408',5],[3,'#c98f58',2]]){
   c.strokeStyle=s;c.lineWidth=l
   c.strokeRect(62+o,58+o,W-124,H-116);c.lineWidth=l*.5;c.strokeRect(80+o,76+o,W-160,H-152)
  }
  // Paper label, browned and torn at one corner.
  c.fillStyle='#ead7ab';c.beginPath()
  ;[[150,212],[556,206],[560,470],[508,476],[492,500],[152,496],[146,360]].forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y))
  c.closePath();c.shadowColor='#1a0b04';c.shadowBlur=9;c.shadowOffsetY=4;c.fill();c.shadowColor='transparent'
  c.save();c.clip();weather(c,W,H,random,'#8a5a26','#fff5d5',700);c.restore()
  c.strokeStyle='#6d4322';c.lineWidth=3;c.strokeRect(170,230,366,242)
  c.fillStyle='#3a2010';c.textAlign='center';c.font='600 88px Georgia';c.fillText('Čítanka',353,334)
  c.font='italic 46px Georgia';c.fillText('díl druhý',353,404)
  c.lineWidth=2.5;c.beginPath();c.moveTo(262,436);c.quadraticCurveTo(353,420,444,436);c.stroke()
  // The pencil signature of a pupil.
  c.globalAlpha=.55;c.fillStyle='#e8c796';c.font='italic 40px Georgia';c.save();c.translate(W/2,820);c.rotate(-.05);c.fillText('Š. K.',0,0);c.restore()
  c.globalAlpha=1
 })
 // Boards with softened corners that lift slightly from the block.
 function board(y,front){
  const s=new T.Shape(),r=.007,a=w/2,b=d/2
  s.moveTo(-a,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a-.001,-b+.001,a,-b+r);s.lineTo(a,b-r)
  s.quadraticCurveTo(a-.002,b-.002,a-r,b);s.lineTo(-a,b);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.0035,bevelEnabled:true,bevelSize:.0012,bevelThickness:.0012,bevelSegments:2,curveSegments:5})
  const p=g.attributes.position,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
   uv.setXY(i,clamp(p.getX(i)/w+.5,0,1),clamp(p.getY(i)/d+.5,0,1))
   const lift=smoothstep(p.getX(i),0,a)*smoothstep(-p.getY(i),-.04,b)
   p.setZ(i,p.getZ(i)+(front?.006*lift:0))
  }
  g.rotateX(-PI/2).computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:leather(front),roughness:.74}))
  mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 board(.0012,false);board(.037,true)
 const block=sculpt()
 // Uneven leaves, some of them creeping out of the block.
 for(let i=0;i<34;i++){
  const y=.0062+i*.00092,out=.002*random()+(i%9===4?.0042:0),wave=.0016*sin(i*2.1)
  block.add(new T.BoxGeometry(w-.009+out,.00074,d-.011+wave),tint(0xe9d6a8,0xb9955c,random()*.75),.001+out/2,y,wave,0,(random()-.5)*.012)
 }
 // One loose leaf and a red ribbon.
 const leaf=new T.PlaneGeometry(.07,.11,8,8).rotateX(-PI/2),q=leaf.attributes.position
 for(let i=0;i<q.count;i++)q.setY(i,.009*smoothstep(q.getX(i),-.01,.035)*(1+.4*sin(q.getZ(i)*60)))
 leaf.computeVertexNormals();block.add(leaf,(x,y,z)=>tint(0xf0e0b6,0xc39f66,.3+.4*sin(z*300)**2),.066,.0355,-.05,0,-.13)
 const ribbon=[[.004,.0375,.105],[.006,.036,.128],[.011,.016,.142],[.004,.003,.156],[.014,.0016,.178]]
 const path=new T.CatmullRomCurve3(ribbon.map(p=>new V(...p))),band=new T.PlaneGeometry(1,1,1,28),bp=band.attributes.position,q0=new V()
 for(let i=0;i<bp.count;i++){path.getPointAt(.5-bp.getY(i),q0);bp.setXYZ(i,q0.x+bp.getX(i)*.0085,q0.y,q0.z)}
 band.computeVertexNormals();block.add(band,(x,y,z)=>tint(0x8a1f1a,0xc23c2c,.5+.4*sin(z*260)))
 // Rounded spine with raised bands.
 for(const [h,color] of [[d,0x693c22]]){
  const g=new T.CylinderGeometry(.0215,.0215,h,20,1,false,PI,PI).scale(.55,1,1)
  block.add(g,(x,y,z,nx,ny)=>tint(color,0xb27a48,.15+.4*max(0,ny)+.2*sin(z*160)),-w/2+.0005,.0205,0,PI/2)
 }
 for(const z of [-.085,-.03,.03,.085])block.add(new T.TorusGeometry(.0218,.0022,8,18,PI).rotateZ(PI/2).scale(.6,1,1),0x8a5330,-w/2+.0005,.0205,z)
 block.build(matter(.88),group)
 return group
}

// The eaves and the porch keep these in the shade all day, so they get
// brighter paint than things standing in the sun.
const shade={color:new T.Color(1.9,1.9,1.9)}
const night=0x18253f,steel=0x3f64a0,cream=0xf3e6cf,rust=0xa8472a
// A half cup of mud pellets under the eaves with three hungry young and
// a parent on the rim. The wall is at x=0, the nest grows towards +x.
export function swallowsModel(){
 const group=new T.Group(),cup=sculpt(),random=dice(5501)
 const rim=.136
 const shell=new T.SphereGeometry(1,28,12,0,PI,PI*.5,PI*.5).rotateY(PI/2).scale(rim*.95,.125,rim*.95)
 cup.add(shell,0x54402d,0,.052,0)
 for(let row=0;row<11;row++){
  const v=row/10,r=rim*sqrt(1-(1-v)**2*.93),n=Math.round(6+17*v)
  for(let i=0;i<n;i++){
   const a=(i+.5*(row%2)+.35*(random()-.5))/n*PI
   const x=r*sin(a),z=r*cos(a),y=-.066+.12*v+.004*(random()-.5),s=.0125+.005*random()
   cup.ball((px,py,pz,nx,ny)=>tint([0x8a6c4e,0xa88a65,0xb99b74,0x96775a][(i*5+row*3)%4],0xdcc39c,.4*max(0,ny)),x,y,z,s*1.15,s*.78,s,random(),random()*3,random(),9)
  }
 }
 // Straw is worked into the mud and hangs below.
 for(let i=0;i<34;i++){
  const a=random()*PI,v=random(),r=rim*(.62+.42*v),y=-.05+.105*v
  const from=[r*sin(a),y,r*cos(a)],len=.03+.06*random(),b=a+(random()-.5)*2.4
  cup.stick([0xd9bd77,0xb99655,0xe6d197][i%3],from,[from[0]+len*.5*sin(b),y-len*(.2+.75*random()),from[2]+len*.6*cos(b)],.0011,.0006,5)
 }
 // A soft lining of feathers.
 for(let i=0;i<16;i++){
  const a=PI*(i+.5)/16
  cup.blade(i%3?0xefe4cd:0xcbb48d,.04+.018*random(),.014,place(.106*sin(a),.05,.106*cos(a),.2,a-PI/2+(random()-.5),.55+.4*random()),.25)
 }
 cup.build(matter(.95,shade),group)
 const plumage=matter(.5,shade)
 const young=[]
 for(const [z,s,turn] of [[-.062,.94,.35],[.001,1.05,0],[.06,.9,-.4]]){
  const chick=new T.Group();group.add(chick)
  chick.position.set(.066,.068,z);chick.scale.setScalar(s);chick.rotation.y=turn
  const body=sculpt()
  body.ball((x,y,z,nx,ny,nz)=>y<-.008?tint(cream,rust,smoothstep(x,.004,.026)):tint(night,steel,.5*max(0,ny)),0,0,0,.031,.034,.029)
  for(let i=0;i<14;i++){const a=i*2.4;body.stick(0x8a8f9c,[.012*cos(a),.026,.012*sin(a)],[.021*cos(a),.043+.004*sin(i),.021*sin(a)],.0009,.0003,4)}
  for(const k of [-1,1]){body.ball(0x0b0b0e,.017,.009,k*.0205,.0045);body.ball(0xffffff,.0202,.0112,k*.0228,.0013)}
  body.build(plumage,chick)
  // Wide yellow gape with an orange throat.
  const jaws=[1,-1].map(k=>{
   const jaw=sculpt(),g=new T.SphereGeometry(1,16,10,0,2*PI,0,PI/2).scale(.026,.0085,.0165)
   if(k<0)g.rotateX(PI)
   jaw.add(g,x=>tint(0xffd23f,0x5c4a33,smoothstep(x,.031,.046)),.021,0,0)
   jaw.add(new T.CircleGeometry(1,18).rotateX(-PI/2).scale(.022,1,.0135),0xe8572e,.021,-k*.0006,0)
   const hinge=new T.Group();hinge.position.set(.014,.001,0);jaw.build(plumage,hinge);chick.add(hinge)
   hinge.children[0].position.x=-.004
   return hinge
  })
  young.push({chick,jaws,z})
 }
 // The parent: a slim body, long folded wings and tail streamers.
 const adult=new T.Group(),bird=sculpt();group.add(adult)
 const coat=(x,y,z,nx,ny,nz)=>{
  if(z>.047&&y<.021)return tint(rust,0x7d2f1b,.4*sin(z*300)**2)
  if(ny<-.12||y<-.012)return tint(cream,0xd9b48f,.35*smoothstep(-z,-.02,.06))
  return tint(night,steel,.15+.75*max(0,ny)**2)
 }
 bird.limb(coat,[[0,-.006,-.095],[0,-.003,-.06],[0,0,-.01],[0,.004,.035],[0,.015,.066],[0,.02,.094]],
  t=>.004+.0335*sin(PI*min(1,t*.93+.05))**.72*(t>.72?1-.22*smoothstep(t,.72,.86):1),34,18)
 bird.ball((x,y,z,nx,ny)=>z>.083&&y>.012||y<.014?rust:tint(night,steel,.2+.7*max(0,ny)),0,.021,.074,.0245,.0225,.026)
 bird.limb(0x17151a,[[0,.019,.095],[0,.018,.107],[0,.0155,.116]],t=>[.0062*(1-t)+.0006,.0036*(1-t)+.0005],8,8)
 for(const s of [-1,1]){
  bird.ball(0x08080a,s*.0207,.0255,.082,.0042);bird.ball(0xffffff,s*.0238,.0275,.0838,.0012)
  // Three layers of coverts and primaries, the longest crosses over the tail.
  for(let i=0;i<9;i++){
   const k=i/8
   bird.blade((x,y,z,nx,ny)=>tint(i<3?0x24407a:0x141d31,steel,.35*max(0,ny)*(1-k)),.075+.12*k,.022-.006*k,
    place(s*(.026+.003*(1-k)),.017-.011*k,.038-.03*k,s*.5,PI/2+s*(.1-.15*k),-.09-.05*k),.035)
  }
  bird.blade(night,.135,.013,place(s*.007,-.004,-.088,0,PI/2-s*.2,-.16),.05)
  bird.limb(night,[[s*.03,-.021,-.21],[s*.043,-.035,-.25],[s*.053,-.052,-.29]],t=>.0021*(1-t)+.0004,8,5)
  bird.stick(0x33261f,[s*.01,-.028,.004],[s*.012,-.047,.012],.0023,.0018)
  for(const a of [-.5,0,.5])bird.stick(0x33261f,[s*.012,-.047,.012],[s*.012+.014*sin(a),-.05,.012+.014*cos(a)],.0014,.0008)
 }
 for(let i=-1;i<=1;i++)bird.blade(tint(night,steel,.15),.075,.015,place(i*.004,-.004,-.085,0,PI/2-i*.07,-.12),.04)
 bird.build(plumage,adult)
 adult.scale.setScalar(.86);adult.position.set(.1,.108,.106);adult.rotation.set(-.42,PI-.75,0,'YXZ')
 group.userData.update=t=>{
  young.forEach(({chick,jaws,z},i)=>{
   // They beg in turns, stretching towards the parent.
   const beg=smoothstep(sin(t*1.1+i*1.9),-.35,.25),shake=beg*sin(t*21+i*2)
   jaws[0].rotation.z=.12+beg*(.62+.08*shake);jaws[1].rotation.z=-.06-beg*(.42+.06*shake)
   chick.position.y=.079+.013*beg;chick.rotation.z=.1+.38*beg+.03*shake
  })
  adult.rotation.z=.05*sin(t*1.7);adult.children[0].rotation.x=.045*sin(t*2.3)
 }
 group.userData.update(1.2)
 return group
}

// A brass coat button. The eagle is drawn as a height field and pressed into
// the metal, dirt stays in the hollows. The head points to -z.
export function buttonModel(){
 const N=320,canvas=document.createElement('canvas');canvas.width=canvas.height=N
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.fillStyle='#000';c.fillRect(0,0,N,N);c.translate(N/2,N/2)
 const oval=(shade,x,y,a,b,r=0)=>{
  c.save();c.translate(x,y);c.rotate(r)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  c.scale(a,b);g.addColorStop(0,`rgb(${shade},${shade},${shade})`);g.addColorStop(.7,`rgb(${shade*.8|0},${shade*.8|0},${shade*.8|0})`);g.addColorStop(1,'rgba(40,40,40,0)')
  c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()
 }
 for(const s of [-1,1]){
  // Feathers hang from a raised arm, short coverts lie over their roots.
  for(let i=0;i<10;i++){
   const t=i/9,x=16+74*t,y=-26-46*sin(PI*.62*t),a=PI/2-.08-1.02*t,len=30+13*sin(PI*min(1,t*1.1))
   oval(150+6*(i%2),s*(x+len*.8*cos(a)),y+len*.8*sin(a),len,7.4,s>0?a:PI-a)
  }
  for(let i=0;i<8;i++){
   const t=i/7,x=16+70*t,y=-28-46*sin(PI*.62*t),a=PI/2-.08-1.02*t
   oval(205,s*(x+13*cos(a)),y+13*sin(a),17,6.6,s>0?a:PI-a)
  }
  for(let i=0;i<9;i++){const t=i/8;oval(245,s*(12+75*t),-31-46*sin(PI*.62*t),10,7.5)}
  oval(190,s*14,46,7,15,-s*.3);oval(220,s*21,62,9,5,s*.2)
 }
 for(let i=-2;i<=2;i++)oval(175,i*8,55,6.5,25,-i*.16)
 oval(245,0,4,19,37);oval(235,-1,-33,11,17,.1)
 oval(240,-1,-46,12,15);oval(255,-5,-64,17,14);oval(245,-24,-61,13,5.5,-.4)
 // Thunderbolt under the claws.
 oval(225,0,65,46,6);for(const s of [-1,1])for(const r of [-.35,.35])oval(200,s*43,65,13,3.6,s*r)
 for(let i=0;i<56;i++){const a=i*PI/28;oval(190,132*cos(a),132*sin(a),5,5)}
 const data=c.getImageData(0,0,N,N).data
 const at=(u,v)=>{
  const x=clamp(u*(N-1),0,N-2),y=clamp(v*(N-1),0,N-2),i=x|0,j=y|0,f=x-i,g=y-j,q=(a,b)=>data[4*(b*N+a)]/255
  return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g
 }
 const R=.05,group=new T.Group(),disc=new T.RingGeometry(.0001,R,150,76).rotateX(-PI/2),p=disc.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),r=hypot(x,z)/R,h=at(.5+x/R/2,.5+z/R/2)
  p.setY(i,.0065*(1-r*r)+.0042*h)
  const worn=.5+.25*sin(x*210+4*sin(z*130))+.25*sin(z*330+x*90)
  const col=tint(tint(0x5f4522,0x6f7a52,.55*worn),tint(0xc79240,0xffdf94,h),smoothstep(h+.18*worn,.08,.6))
  // Mud dries over the lower edge.
  col.lerp(new T.Color(0x4b3827),.88*smoothstep(z/R+.35*sin(x*95)+.2*worn,.68,1.02))
  colors.push(col.r,col.g,col.b)
 }
 disc.setAttribute('color',new T.Float32BufferAttribute(colors,3));disc.computeVertexNormals()
 const face=new T.Mesh(disc,matter(.34,{metalness:.42}))
 face.castShadow=face.receiveShadow=true;group.add(face)
 const edge=sculpt()
 edge.add(new T.TorusGeometry(R,.0042,12,90).rotateX(PI/2),(x,y,z,nx,ny)=>tint(tint(0x80602c,0xf2c66a,.45+.6*ny),0x4b3827,.8*smoothstep(z/R+.3*sin(x*95),.65,1)),0,.0005,0)
 edge.add(new T.CylinderGeometry(R*.98,R*.9,.007,60),0x7c5b2a,0,-.0035,0)
 edge.build(matter(.36,{metalness:.4}),group)
 return group
}
// Crumbs of mud, pebbles and young grass where the button lies.
export function bankModel(){
 const k=sculpt(),random=dice(3112)
 for(let i=0;i<190;i++){
  const a=random()*2*PI,r=.058+.3*random()**.8,s=.0012+.0042*random()**3
  k.ball((x,y,z,nx,ny)=>tint(i%7?0x3b2a1c:0x7a705f,i%7?0x54402c:0xa79d8a,.6*max(0,ny)),r*cos(a),s*.15,r*sin(a),s*1.25,s*.7,s,random(),random()*3,0,7)
 }
 for(let i=0;i<9;i++){
  const a=2.6+i*.42,r=.14+.09*random(),x=r*cos(a),z=r*sin(a)
  for(let j=0;j<4;j++)k.blade((px,py)=>tint(0x5b7a34,0xa5bd58,py*9),.07+.07*random(),.0065,place(x+.012*(random()-.5),0,z+.012*(random()-.5),0,random()*6.3,1.05+.35*random()),-.13)
 }
 return k.build(matter(.9))
}

// Head towards +z, paws on y=0.
export function hedgehogModel(){
 const group=new T.Group(),body=new T.Group(),head=new T.Group(),random=dice(909)
 group.add(body);body.add(head)
 const fur=(x,y,z,nx,ny)=>tint(0xe3c598,0x765034,.36+.42*ny+.09*sin(x*738+z*479))
 const trunk=sculpt()
 trunk.ball((x,y,z,nx,ny)=>tint(0xa98259,0x473326,smoothstep(ny,-.72,.1)),0,.068,-.006,.078,.058,.11,0,0,0,28)
 trunk.build(matter(.93),body)
 // Round cheeks taper into the mobile muzzle. The neck turns under the ruff.
 const k=sculpt(),neck=new V(0,.068,.066)
 k.limb((x,y,z,nx,ny)=>{
  const mask=smoothstep(z,.106,.161)*(.47+.53*smoothstep(ny,-.75,.2))
  const eye=1-smoothstep(hypot(y-.071,z-.118),.006,.023)
  return tint(fur(x,y,z,nx,ny),0x463023,max(mask,.86*eye))
 },[[0,.068,.049],[0,.067,.088],[0,.061,.118],[0,.048,.147],[0,.046,.169]],
  t=>[.011+.048*(1-smoothstep(t,.12,1)),.011+.038*(1-smoothstep(t,.15,1))],28,26)
 const eyes=sculpt(),snout=sculpt()
 snout.ball(0x201916,0,0,0,.011,.0085,.009,0,0,0,14)
 snout.ball(0xffead0,.003,.005,.006,.0018,.0014,.0016,0,0,0,7)
 const nose=snout.build(matter(.32),head)
 for(const s of [-1,1]){
  eyes.ball(0x140f0b,s*.034,0,.121,.008,.008,.008)
  eyes.ball(0xfff5dd,s*.038,.0035,.127,.0019,.0019,.0019,0,0,0,8)
  k.ball(0x5f422e,s*.046,.094,.089,.015,.016,.006,-.28,s*.76)
  k.ball(0xbb8266,s*.048,.095,.092,.011,.012,.004,-.28,s*.76)
  k.ball(0x84533b,s*.05,.093,.094,.007,.008,.003,-.28,s*.76)
  k.limb(0x33211b,[[0,.037,.164],[s*.011,.036,.155],[s*.017,.036,.144]],()=>.0009,6,5)
  for(let i=0;i<5;i++){
   k.limb(0x4c3828,[[s*.012,.047,.155],[s*.029,.048+.003*i,.163-.004*i],
    [s*(.041+.004*i),.037+.007*i,.166-.006*i]],t=>.00068-.00045*t,5,4)
  }
  // Short guard hairs soften the edge between the face and the spines.
  for(let i=0;i<115;i++){
   const a=random()*PI,b=.08+.039*random(),r=.057-.38*(b-.08)
   const x=s*r*sin(a),y=.065+.8*r*cos(a)
   k.stick(i%3?0x99704d:0xc9a475,[x*.88,y,b],[x*1.07,y-.004,b-.014],.0013,.0001,3)
  }
 }
 k.build(matter(.9),head).geometry.translate(-neck.x,-neck.y,-neck.z)
 head.position.copy(neck)
 const gaze=eyes.build(matter(.25),head)
 gaze.position.set(0,.072-neck.y,-neck.z)
 const legs=[]
 for(const s of [-1,1])for(const z of [-.061,.059]){
  const foot=sculpt()
  foot.ball((x,y)=>tint(0x513425,0x977150,smoothstep(y,0,.04)),0,.033,-.003,.014,.032,.015,-.17,0,0,12)
  foot.ball(0x69432e,0,.008,.009,.012,.007,.017,0,0,0,12)
  for(let j=-2;j<=2;j++){
   const toe=.025-.0015*abs(j)
   foot.ball(0x89604a,j*.0048,.006,toe-.002,.003,.004,.006,0,j*.09,0,7)
   foot.stick(0x382820,[j*.0048,.006,toe],[j*.0055,.0015,toe+.007],.0016,.0005,5)
  }
  legs.push({mesh:foot.build(matter(.82),group),s,z})
 }
 // About a thousand banded spines, swept back from a fringe on the brow.
 const spine=new T.ConeGeometry(.0025,1,4,4,true).translate(0,.5,0),sp=spine.attributes.position,bands=[]
 for(let i=0;i<sp.count;i++){
  const t=sp.getY(i),c=tint(t<.45?tint(0xcbb189,0x3b2a1d,t/.45):0x33241a,0xd2b68d,smoothstep(t,.68,.94))
  bands.push(c.r,c.g,c.b)
 }
 spine.setAttribute('color',new T.Float32BufferAttribute(bands,3))
 const list=[]
 for(let i=0;i<1500;i++){
  const v=1-(i+.5)/1500*1.22,a=i*2.399963
  if(v<-.21)continue
  const r=sqrt(max(0,1-v*v)),x=r*cos(a),z=r*sin(a)
  if(z>.7+.24*v||z>.93)continue
  list.push([x,v,z])
 }
 const coat=new T.InstancedMesh(spine,matter(.62),list.length),o=new T.Object3D(),dir=new V()
 list.forEach(([x,v,z],i)=>{
  o.position.set(.076*x,.067+.057*v,.108*z-.006)
  dir.set(x*.95,v*.85+.22,z*.75-.62).addScaledVector(new V(random()-.5,random()-.5,random()-.5),.42).normalize()
  o.quaternion.setFromUnitVectors(up,dir)
  const width=.85+.33*random()
  o.scale.set(width,.025+.013*random()-.009*smoothstep(z,.3,.8),width)
  o.updateMatrix();coat.setMatrixAt(i,o.matrix)
 })
 coat.castShadow=coat.receiveShadow=true;body.add(coat)
 // Last year's leaf stuck on its back.
 const leaf=sculpt()
 leaf.blade((x,y,z)=>tint(0xb5652a,0xdca04a,.5+.5*sin(z*500+x*300)),.052,.032,place(-.03,.14,-.035,.14,.7,.1),.13)
 leaf.stick(0x7a4520,[-.03,.14,-.035],[-.043,.142,-.024],.0011,.0007,5)
 const tuft=leaf.build(matter(.8),body)
 group.userData.move=(t,phase,pace,sniff,look)=>{
  const rock=sin(phase)*pace
  body.position.set(.002*rock,.0022*pace*sin(phase*2)+.0014*sin(t*4.8),0)
  body.rotation.z=.034*rock
  tuft.rotation.x=.025*rock
  head.rotation.set(.03*sin(phase*2)*pace+sniff*(.27+.055*sin(t*13)),look+.045*rock,.065*look,'YXZ')
  nose.position.set(.001*sin(t*16),.048-neck.y+.0017*sin(t*21),.172-neck.z+.001*sin(t*18))
  gaze.scale.y=1-.93*max(0,1-abs(t%3.73-1.6)/.095)
  for(const {mesh,s,z} of legs){
   // During stance the paw travels backwards by the distance the body covers.
   const u=(phase/(2*PI)+(s<0?.5:0)+(z<0?.42:0))%1
   const swing=max(0,(u-.56)/.44),lift=sin(PI*swing)*pace
   const stride=u<.56?.5-u/.56:smoothstep(swing,0,1)-.5
   mesh.position.set(s*(.041+.003*lift),.012*lift,z+.07*stride*pace)
   mesh.rotation.x=.23*lift
  }
 }
 return group
}

// The chimney with a nest and the bird that stands on one leg. The bird has
// its own origin in the nest and looks towards +z.
export function storkModel(){
 const group=new T.Group(),k=sculpt(),random=dice(1201)
 // Limewashed shaft with the bricks showing at worn corners.
 k.add(new T.BoxGeometry(.64,1.5,.64,10,24,10),(x,y,z)=>tint(0xe2d2b4,0xb9a27e,.35+.35*sin(x*9+y*5)*sin(z*8-y*7)+.4*smoothstep(-y,.1,1.3)),0,-.55,0)
 for(let i=0;i<34;i++){
  const s=i%4,h=-.02-.115*(i>>2),q=[[1,1],[1,-1],[-1,-1],[-1,1]][s]
  if(random()<.35)continue
  k.add(new T.BoxGeometry(.17+.08*random(),.082,.12+.09*random()),[0xa95c3c,0x964c30,0xbb7450][i%3],q[0]*.247,h,q[1]*.262)
 }
 for(const [y,w,h] of [[.15,.74,.075],[.228,.82,.07]])for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const a=i*PI/2,t=(j-1.5)*w/4,o=w/2-.08
  k.add(new T.BoxGeometry(w/4-.008,h,.16),[0xb0623f,0x9d5334,0xc07a55,0xa65a3a][(i*3+j)%4],t*cos(a)+o*sin(a),y,o*cos(a)-t*sin(a),0,a)
 }
 // Sticks are woven in rings, the loose ends stick out of the rim.
 const bark=[0x6d5135,0x8f6e47,0x574029,0xa08059,0x47331f]
 for(let i=0;i<430;i++){
  const v=random(),a=random()*2*PI,r=.33+.17*sin(PI*min(1,v*.75+.1))+.06*(random()-.5),y=.27+.27*v
  const turn=a+PI/2+.75*(random()-.5),len=.2+.3*random(),lift=.09*(random()-.35)
  const x=r*cos(a),z=r*sin(a),dx=cos(turn)*len/2,dz=sin(turn)*len/2,w=.005+.007*random()
  k.stick(bark[i%5],[x-dx,y-lift/2,z-dz],[x+dx,y+lift/2,z+dz],w,w*.45,5)
 }
 k.add(new T.CircleGeometry(.4,20).rotateX(-PI/2),0x4c3823,0,.4,0)
 for(let i=0;i<110;i++){
  const a=random()*2*PI,r=.34*sqrt(random()),b=random()*PI
  k.stick([0xd8bd7a,0xb7985a,0xe3cf98][i%3],[r*cos(a)-.08*cos(b),.42+.03*random(),r*sin(a)-.08*sin(b)],[r*cos(a)+.08*cos(b),.43+.03*random(),r*sin(a)+.08*sin(b)],.0028,.0016,4)
 }
 k.build(matter(.93),group)

 const bird=new T.Group(),b=sculpt(),white=(x,y,z,nx,ny)=>tint(0xfffcf2,0xcfc8b8,.75*smoothstep(-ny,-.05,.95))
 const leg=0xcf4530,shin=0xb23a28
 // Standing leg with a thick joint and spread toes, the other one drawn up.
 b.stick(shin,[.028,.0,.0],[.034,.262,-.012],.0095,.0085,9);b.stick(leg,[.034,.262,-.012],[.04,.52,.008],.0085,.012,9)
 b.ball(leg,.034,.264,-.012,.0135,.018,.014)
 for(const [a,l] of [[-.5,.085],[0,.095],[.5,.085],[PI,.04]])b.stick(shin,[.028,.008,0],[.028+l*sin(a),-.004,l*cos(a)],.008,.004,7)
 b.stick(leg,[-.045,.53,.03],[-.05,.385,.13],.012,.0085,9);b.ball(leg,-.05,.385,.13,.0135,.014,.0135)
 b.stick(shin,[-.05,.385,.13],[-.03,.325,-.05],.0085,.0075,9)
 for(const a of [-.25,0,.25])b.stick(shin,[-.03,.325,-.05],[-.03+.07*sin(a),.268,-.075+.01*cos(a)],.0065,.0035,6)
 for(const [s,z] of [[.04,.008],[-.045,.03]])b.limb(white,[[s,.62,z-.01],[s,.56,z],[s,.495,z+.004]],t=>lerp(.052,.013,t),10,12)
 // One continuous body from the tail to the curved neck.
 b.limb(white,[[0,.565,-.27],[0,.6,-.17],[0,.645,-.03],[0,.68,.09],[0,.745,.165],[0,.84,.165],[0,.93,.145],[0,1.0,.165]],t=>{
  const body=.128*sin(PI*min(1,t*1.32+.05))**.8
  return t<.5?[max(.018,body),max(.016,body*1.02)]:[lerp(.094,.033,smoothstep(t,.46,.8)),lerp(.1,.036,smoothstep(t,.46,.8))]
 },46,22)
 // Long breast feathers.
 for(let i=0;i<26;i++){
  const a=(i%9-4)*.2,h=.79-.045*(i/9|0)
  b.blade(white,.085,.02,place(.055*sin(a),h,.165+.035*cos(a),0,a-PI/2,-1.12),.06)
 }
 for(const s of [-1,1]){
  // White coverts above black flight feathers that close over the tail.
  for(let i=0;i<13;i++){
   const q=i/12
   b.blade((x,y,z,nx,ny)=>tint(0x141519,0x525c6e,.55*max(0,ny)+.15*q),.24+.06*sin(PI*q),.052,
    lay([s*(.137-.012*q),.585+.115*q,.075-.12*q],[-s*(.16+.12*q),-.3-.22*q,-1],[s,.3+.5*q,-.1]),.045)
  }
  for(let row=0;row<4;row++)for(let i=0;i<7;i++){
   const q=i/6
   b.blade(white,.125,.055,lay([s*(.147-.05*q-.004*row),.6+.135*q,.155-.05*row-.05*q],[-s*.12,-.28-.15*q,-1],[s,.25+.75*q,0]),.08)
  }
 }
 for(let i=-2;i<=2;i++)b.blade(white,.12,.045,place(i*.012,.572,-.2,0,PI/2-i*.14,-.32),.03)
 b.build(matter(.72),bird)
 const head=new T.Group(),f=sculpt();head.position.set(0,1.01,.172);bird.add(head)
 f.ball(white,0,.004,.006,.043,.042,.057,-.1)
 f.limb(white,[[0,-.04,-.012],[0,-.01,-.004],[0,.004,.02]],t=>lerp(.037,.036,t),6,14)
 const bill=(x,y,z)=>tint(0xd64a2f,0xa63220,smoothstep(z,.08,.32))
 f.limb(bill,[[0,.004,.045],[0,.003,.13],[0,-.002,.23],[0,-.009,.325]],t=>[lerp(.0185,.0022,t),lerp(.0155,.002,t)],20,10)
 for(const s of [-1,1]){
  f.ball(0x1b1a1c,s*.034,.012,.034,.011,.0105,.0165,0,s*.25);f.ball(0x050506,s*.0405,.013,.036,.0062);f.ball(0xffffff,s*.0455,.0155,.0385,.0017)
 }
 f.build(matter(.6),head)
 const beak=new T.Group(),j=sculpt();beak.position.set(0,-.008,.05);head.add(beak)
 j.limb(bill,[[0,-.004,-.01],[0,-.006,.09],[0,-.005,.18],[0,-.002,.262]],t=>[lerp(.0155,.002,t),lerp(.009,.0018,t)],16,10)
 j.build(matter(.6),beak)
 group.add(bird);bird.position.y=.45
 return {group,bird,head,beak}
}

// Folded letter, sealed side up, readable from +z.
export function letterModel(){
 const group=new T.Group(),random=dice(1844),w=.2,d=.136
 const paper=(ink)=>sheet(1000,680,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,W,H)
  g.addColorStop(0,'#f5e8c8');g.addColorStop(1,'#e6d2a4');c.fillStyle=g;c.fillRect(0,0,W,H)
  weather(c,W,H,random,'#9c7238','#fffbe8',1100)
  // Laid lines of handmade paper and handled edges.
  c.strokeStyle='#8f6d3a';c.lineWidth=1;c.globalAlpha=.075
  for(let y=4;y<H;y+=9){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  for(let i=0;i<300;i++){
   const t=random(),e=18*random()**2,s=i%4
   c.globalAlpha=.17*random();c.fillStyle='#83592a';c.beginPath()
   c.ellipse(s<2?t*W:s===2?e:W-e,s===0?e:s===1?H-e:t*H,4+18*random(),3+7*random(),0,0,7);c.fill()
  }
  c.globalAlpha=1;ink?.(c,W,H)
 })
 function leaf(points,y,map,curl){
   const g=new T.PlaneGeometry(w,d,40,28),p=g.attributes.position
  if(points.length!==4||points.some(([x])=>abs(x)!==1)){
   // Pull the rows in to follow a tapering flap.
   const [[,z0],,[r]]=points,z1=points[2][1]
   for(let i=0;i<p.count;i++){
    const u=p.getX(i)/(w/2),t=clamp(.5-p.getY(i)/d,0,1)
    p.setXY(i,u*lerp(1,r,t**1.1)*w/2,-lerp(z0,z1,t)*d/2)
   }
  }
  const uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
   uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/d+.5)
   p.setZ(i,curl(p.getX(i)/(w/2),-p.getY(i)/(d/2)))
  }
  g.rotateX(-PI/2).computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.92,side:T.DoubleSide,...shade}))
  m.position.y=y;m.castShadow=m.receiveShadow=true;group.add(m)
 }
 const all=[[-1,-1],[1,-1],[1,1],[-1,1]],plain=paper()
 leaf(all,0,plain,(x,z)=>.002*x*x*z)
 const layers=sculpt()
 for(let i=0;i<4;i++)layers.add(new T.BoxGeometry(w-.002-.003*(i%2),.0009,d-.003*(i%3)),i%2?0xd9c393:0xf0e1b9,.0007*(i%2),.0014+i*.0013,0,0,.004*(i-1.5))
 layers.build(matter(.95,shade),group)
 leaf(all,.0068,paper((c,W,H)=>{
  // The shade under the edge of the flap that covers this side.
  c.save();c.shadowColor='#5b3a17';c.shadowBlur=22;c.shadowOffsetY=7;c.fillStyle='#e4d2a8';c.beginPath()
  c.moveTo(0,0);c.lineTo(W*.76,H*.6);c.lineTo(W*.24,H*.6);c.moveTo(W,0);c.lineTo(W*.76,H*.6);c.lineTo(0,0);c.fill();c.restore()
  c.fillStyle='#3b2514';c.textAlign='center'
  c.font='italic 48px "Snell Roundhand","Apple Chancery","Segoe Script",Georgia'
  c.save();c.translate(W/2,H-98);c.rotate(-.012);c.fillText('Panu Šebestiánu Kubínkovi',0,0);c.fillText('v Blažovicích',0,54);c.restore()
 }),(x,z)=>.0022*smoothstep(abs(x),.7,1)*smoothstep(z,.3,1))
 // The flap casts a soft line of shadow, its corners lift from the letter.
 leaf([[-1,-1],[1,-1],[.52,.2],[-.52,.2]],.0082,plain,(x,z)=>{const t=smoothstep(z,-1,.2);return .0006+.0045*sin(PI*smoothstep(z,-1.05,-.2)*.5)*.3+.006*t*smoothstep(abs(x),.2,.55)})
 // Poured wax with an uneven edge, a pressed ring and a lily, as in the journal.
 const wax=new T.RingGeometry(.00001,1,96,30).rotateX(-PI/2),p=wax.attributes.position
 const line=(x,z,a,b,c,e)=>{const t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);return hypot(x-a-t*(c-a),z-b-t*(e-b))}
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),r=hypot(x,z),a=atan2(z,x),edge=.0225*(1+.07*sin(3*a+1)+.05*sin(5*a)+.03*sin(9*a+2))
  let y=.0058*sqrt(max(0,1-r**6))
  y-=.0026*(1-smoothstep(r,.66,.74))
  const s=abs(x),cut=min(line(x,z,0,-.42,0,.36),line(s,z,.06,.1,.27,-.17),line(s,z,.27,-.17,.37,-.02),line(s,z,0,.12,.18,.12),line(s,z,.04,.16,.17,.33))
  y+=.0019*(1-smoothstep(cut,.04,.1))+.0009*(1-smoothstep(abs(r-.57),.02,.05))
  p.setXYZ(i,x*edge,y,z*edge)
 }
 wax.computeVertexNormals()
 const k=sculpt()
 k.add(wax,(x,y,z,nx,ny)=>tint(0x4d0c08,0xb93222,(y-.0119)/.0032),0,.0092,.012)
 k.ball(0xa52a1c,.031,.0085,.026,.0032,.0018,.0028)
 k.build(matter(.3,shade),group)
 return group
}
