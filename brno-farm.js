import {washes} from './brno-details.js'
// The lonely farmstead beyond Vyškov in the last picture of chapter IV: a long
// house with a painted front like those of the village, a fence with glazed jugs
// on its pales, fruit trees, a well and a shed. Everything is laid out from the
// middle of the gate, x to the right along the fence and z out to the road.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {facade} from './houses.mjs'
import {paintHouse} from './folk.js?round'
import {thatch} from './thatch.js?seated'
import {fence} from './fence.js'
import {kit} from './spring-props.js'
import {trees,woods} from './landscapes.js'

const {sin,cos,tan,PI,abs,max,hypot}=Math
// The front stands behind a narrow garden. Its door faces the gate.
const front=-4.2,home={x:0,z:0,side:-1,length:12.6,style:'painted',gate:-2.57,door:.04,windows:[1.96,3.84]}
const shed={x:10.5,z:-5,half:2,deep:2.9,top:2.5}
export const singing=home.windows[0]

function picture(w,h,draw,repeat=true){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
let seed=1844
const rand=()=>(seed=seed*16807%2147483647)/2147483647
// Long grain with a few knots. The colour comes from each board.
const grain=()=>picture(512,512,c=>{
 c.fillStyle='#d2d2c6';c.fillRect(0,0,512,512)
 for(let i=0;i<900;i++){
  const x=rand()*512,y=rand()*512,l=60+rand()*300
  c.strokeStyle=rand()<.55?'#544a3c':'#fbf8ea';c.globalAlpha=.08+.22*rand();c.lineWidth=.6+rand()*2.2
  c.beginPath();for(const v of [y,y-512]){c.moveTo(x,v);c.quadraticCurveTo(x+6*rand()-3,v+l/2,x+4*rand()-2,v+l)}c.stroke()
 }
 for(let i=0;i<5;i++){const x=rand()*512,y=rand()*512;for(let j=0;j<4;j++){c.globalAlpha=.3;c.strokeStyle='#4e321d';c.beginPath();c.ellipse(x,y,3+3*j,6+7*j,0,0,2*PI);c.stroke()}}
})
// Hand-laid limewash, brushed in every direction.
const limewash=()=>picture(512,512,c=>{
 c.fillStyle='#f4efe6';c.fillRect(0,0,512,512);c.lineCap='round'
 for(let i=0;i<1500;i++){
  const x=rand()*512,y=rand()*512,a=rand()*PI,l=12+rand()*40
  c.strokeStyle=rand()<.45?'#cfc0a8':'#ffffff';c.globalAlpha=.05+.12*rand();c.lineWidth=2+rand()*7
  c.beginPath();for(const u of [x,x-512,x+512])for(const v of [y,y-512,y+512]){c.moveTo(u,v);c.lineTo(u+l*cos(a),v+l*sin(a))}c.stroke()
 }
})
// Boxes with their own colour over a shared texture, joined into one mesh.
function joinery(material,size){
 const parts=[]
 return {
  box(color,x,y,z,w,h,d,yaw=0,roll=0){
   const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,du=rand(),dv=rand(),n=uv.count,tint=new T.Color(color),colors=new Float32Array(3*n)
   for(let j=0;j<n;j++){
    const face=j>>3,u=uv.getX(j)*(face?w:d)/size,v=uv.getY(j)*(face===1?d:h)/size
    // The grain runs along the board.
    if((face?w:d)>(face===1?d:h)*1.6)uv.setXY(j,v+du,u+dv);else uv.setXY(j,u+du,v+dv)
    tint.toArray(colors,3*j)
   }
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   if(roll)g.rotateZ(roll);if(yaw)g.rotateY(yaw)
   parts.push(g.translate(x,y,z))
  },
  build(parent){const o=new T.Mesh(mergeGeometries(parts),material);o.castShadow=o.receiveShadow=true;parent.add(o)}
 }
}

// place: x, z and height of the gate in the landscape, and the turn of the yard.
export function farmstead(root,[x,z,y],yaw,leaves){
 const yard=new T.Group();yard.position.set(x,y,z);yard.rotation.y=yaw;root.add(yard)
 const out=(a,b)=>[x+a*cos(yaw)+b*sin(yaw),z-a*sin(yaw)+b*cos(yaw)]
 const woodMap=grain(),limeMap=limewash()
 const wood=joinery(new T.MeshStandardMaterial({map:woodMap,bumpMap:woodMap,bumpScale:.03,roughness:.92,vertexColors:true}),1.5)
 const lime=joinery(new T.MeshStandardMaterial({map:limeMap,bumpMap:limeMap,bumpScale:.02,roughness:.95,vertexColors:true}),2.6)
 const k=kit(),roofs=[]
 // Petals and leaves are small and many, so they get by with few faces.
 const bead=(color,px,py,pz,w,h=w,d=w,rx=0,ry=0)=>k.piece(new T.SphereGeometry(1,7,5).scale(w,h,d),color,px,py,pz,rx,ry)

 // ---- The house. Its plan is that of the village, seen from the front.
 const plan=(px,py,pz,w,h,d,m=0,c='ffffff')=>{
  if(c==='243238'||c==='557779'||c==='f4e3c2')return
  ;(m===1?wood:lime).box('#'+c,pz,py,front-px,d,h,w)
 }
 const {length:L}=home,mid=3
 plan(mid+.135,1.65,0,5.73,3.3,L,0,'fffefa')
 facade(home,plan)
 for(const s of [-1,1])plan(mid,.24,s*L/2,6,.48,.04,0,'396ba9')
 // The gables rise in steps that the verge of the roof covers.
 for(let j=0;j<20;j++)plan(mid,3.35+j*.094,0,6-j*.3,.1,L,0,'f7ecd8')
 function roof(px,pz,span,run,half,top,axis){
  const pitch=.56,h=.36,reach=run*cos(pitch)/2,py=top-.05+(half-reach)*tan(pitch)+h/(2*cos(pitch)),across=axis==='x'
  for(const s of [-1,1])roofs.push([px+(across?s*reach:0),py,pz+(across?0:s*reach),across?run:span,h,across?span:run,4,'ffffff',s*pitch,false,'thatch-'+axis])
 }
 roof(mid,0,L+.9,4.05,3,3.3,'x')
 for(const s of [-1,1]){
  plan(mid+s*3.35,3,0,.14,.23,L+1,1,'775644')
  for(let i=0;i<L+.6;i+=.51)plan(mid+s*3.14,2.95,-L/2-.3+i,.49,.15,.13,1,'866549')
 }
 plan(mid-.8,5,1,.65,2.25,.68,0,'dbccb2');plan(mid-.8,6.12,1,.78,.2,.81,0,'998670')

 // ---- Candlelight behind the panes, two wings of the nearer window stand open.
 const glow=picture(128,192,c=>{const g=c.createRadialGradient(64,128,4,64,128,150);g.addColorStop(0,'#fff3c4');g.addColorStop(.34,'#ffb64e');g.addColorStop(1,'#8a3a12');c.fillStyle=g;c.fillRect(0,0,128,192)},false)
 const warm=new T.MeshBasicMaterial({map:glow,color:new T.Color(1.55,1.1,.72)}),low=.965,high=2.39,wide=.89
 const spill=washes(yard,true)
 spill.spot(singing,1.62,front+.035,3.1,3.5,0xff982f,.24,0,true)
 spill.spot(singing,.037,front+.48,2.45,2.55,0xffa038,.16)
 spill.finish()
 const white=0xfff1cc,rail=low+.64*(high-low)
 for(const u of home.windows){
  const open=u===singing,pane=new T.Mesh(new T.PlaneGeometry(wide,high-low),warm)
  pane.position.set(u,(low+high)/2,front-.17);yard.add(pane)
  for(const s of [-1,1]){
   wood.box(white,u+s*(wide/2-.03),(low+high)/2,front-.1,.07,high-low,.1)
   wood.box(white,u,s>0?high-.03:low+.03,front-.1,wide,.07,.1)
   // Linen curtains drawn aside.
   k.box(0xe9d9b8,u+s*(wide/2-.12),(low+high)/2,front-.15,.13,high-low-.1,.02)
  }
  wood.box(white,u,rail,front-.095,wide,.06,.1)
  wood.box(white,u,(rail+high)/2,front-.1,.045,high-rail,.07)
  const h=rail-low-.05,w=wide/2-.05
  for(const s of [-1,1]){
   // A wing turns on its outer edge.
   const turn=open?1.95:0,hinge=u+s*(wide/2-.05),at=(a,b)=>[hinge-s*(a*cos(turn)),low+.03+b,front-.06+(open?a*sin(turn):0)]
   const piece=(a,b,ww,hh)=>wood.box(white,...at(a,b),ww,hh,.045,open?Math.atan2(-sin(turn),-s*cos(turn)):0)
   piece(.02,h/2,.05,h);piece(w-.02,h/2,.05,h)
   for(const b of [.025,h*.5,h-.025])piece(w/2,b,w,.045)
  }
 }
 // Geraniums on the sill where the song comes from, a bench by the other window.
 for(const s of [-.27,.02,.3]){
  const px=singing+s,pz=front+.1
  k.piece(new T.CylinderGeometry(.075,.055,.13,12),0xa4532f,px,low+.075,pz)
  for(let i=0;i<13;i++)bead(i%3?0x55762f:0xcf3328,px+.085*cos(i*2.4),low+.18+.035*(i%4),pz+.07*sin(i*2.4),.035+.008*(i%3))
 }
 const seat=home.windows[1]
 wood.box(0xa07a50,seat,.46,front+.42,1.7,.055,.36)
 for(const s of [-.68,.68])wood.box(0x8a6540,seat+s,.22,front+.42,.09,.44,.3)

 // ---- Hollyhocks and marigolds under the walls.
 const blooms=[0xc93a4d,0xf0a7b2,0xfff0e2,0x9c2440,0xf3cf62]
 for(const [px,n] of [[-5.6,4],[-4.55,3],[-.98,1],[1.08,2],[2.9,3],[5.2,4],[5.9,3]])for(let i=0;i<n;i++){
  const a=px+(i-(n-1)/2)*.24,b=front+.22+.12*(i%2),h=1.15+.55*rand(),lean=.1*(rand()-.5)
  k.stick(0x58752f,[a,0,b],[a+lean,h,b+.05],.014,.008)
  for(let j=0;j<5;j++)bead(0x64853a,a+.1*cos(j*2.4),.1+.1*j,b+.08*sin(j*2.4),.1,.03,.08,.4,j)
  const color=blooms[Math.floor(rand()*5)]
  for(let j=0;j<7;j++){const f=.38+.09*j;bead(j>5?0x7c9448:color,a+lean*f+.04*cos(j*2.2),h*f,b+.06+.03*sin(j*2.2),.058-.004*j,.055-.004*j,.03)}
 }
 for(let i=0;i<46;i++){const a=(rand()<.5?-1:1)*(1.15+rand()*3.6),b=-.35-rand()*.5,h=.16+.16*rand();k.stick(0x5f7d33,[a,0,b],[a,h,b],.008);bead([0xf0a02c,0xe5762a,0xf5d25a][i%3],a,h,b,.045,.028,.045)}

 // ---- The fence with its jugs, a low one towards the road, the open gate.
 const submit=parent=>(kind,g,m,px,py,pz,w,h,d,c,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,c===0xffffff?m:Object.assign(m.clone(),{color:new T.Color(c)}));o.position.set(px,py,pz);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.castShadow=kind!=='nails';o.receiveShadow=true;parent.add(o)}
 const nails=[],nailed=parent=>{const put=submit(parent);return (kind,g,m,px,py,pz,...rest)=>kind==='nails'?nails.push([parent,px,py,pz]):put(kind,g,m,px,py,pz,...rest)}
 const pales=(from,to,s)=>Array.from({length:to-from},(_,i)=>[s*(1.9+(from+i)*.35),.7,0,.29,1.35+rand()*.19,.095,1,'ad926e'])
 const pillars=[-1,1].map(s=>[s*1.75,1,0,.24,2,.24,1,'886645'])
 const right=13,left=9
 fence([...pales(0,left,-1),...pales(0,right,1),...pillars],nailed(yard),woodMap)
 const beam=(a,b)=>{for(const h of [.4,1.1])wood.box(0x836441,(a+b)/2,h,.08,b-a,.12,.09)}
 beam(-1.75-left*.35,-1.75);beam(1.75,1.75+right*.35)
 const side=new T.Group();side.position.set(-1.95-left*.35,0,8.6);side.rotation.y=-PI/2;yard.add(side)
 fence(pales(20,31,-1),nailed(side),woodMap)
 side.updateMatrix()
 for(const h of [.4,1.1])wood.box(0x836441,-1.95-left*.35+.02,h,-1.95,.09,.12,3.9)
 // Leaf of the gate, swung in.
 {const at=(a,b)=>[-1.62+a*cos(1.25),b,-.1-a*sin(1.25)],bar=(a,b,w,h,roll=0)=>wood.box(0xa9845a,...at(a,b),w,h,.05,1.25,roll)
  for(let i=0;i<7;i++)bar(.1+i*.24,.66+.03*(i%2),.12,1.2);bar(.82,.35,1.6,.1);bar(.82,1,1.6,.1);bar(.82,.68,1.7,.08,.39)}

 // ---- The shed with its big door, wood stacked along the wall, and the well.
 const {x:sx,z:sz,half,deep,top}=shed,boards=[0x8a7a64,0x76675a,0x978872,0x82725c]
 const n=Math.round(2*half/.2),m=Math.round(2*deep/.21)
 for(const s of [-1,1]){
  for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*2*half,h=top+(half-abs(a))*tan(.56);wood.box(boards[(i*7+s+1)%4],sx+a,h/2,sz+s*deep,2*half/n-.012,h,.06)}
  for(let i=0;i<m;i++){const b=((i+.5)/m-.5)*2*deep;wood.box(boards[(i*5+s+1)%4],sx+s*half,top/2,sz+b,.06,top,2*deep/m-.012)}
 }
 const inner=(a,b,c,w,h,d)=>k.box(0x20160e,a,b,c,w,h,d)
 inner(sx,top/2,sz,2*half-.08,top,2*deep-.08)
 for(const s of [-1,1])for(let i=0;i<5;i++)wood.box([0xa38c6c,0x94805f,0xb09a7a][i%3],sx+s*(.12+i*.2),1.02,sz+deep+.06,.185,2.02,.05)
 for(const s of [-1,1])for(const h of [.45,1.6])wood.box(0x6d4c30,sx+s*.52,h,sz+deep+.1,.95,.12,.04)
 roof(front-sz,sx,2*deep+.9,2.95,half,top,'z')
 for(let r=0;r<6;r++)for(let i=0;i<13;i++){
  const b=sz-1.5+i*.23+(r%2)*.11,h=.11+r*.19,rad=.092+.016*rand(),px=sx-half-.36
  k.piece(new T.CylinderGeometry(rad,rad,.6,8).rotateZ(PI/2),[0x7a5a3c,0x6c4e33,0x856547][(i+r)%3],px,h,b)
  k.piece(new T.CircleGeometry(rad*.86,8).rotateY(-PI/2),[0xd8b27c,0xcaa06a,0xe0bd8a][(i*2+r)%3],px-.303,h,b)
 }
 const wx=6.35,wz=-3.3
 for(let r=0;r<4;r++)for(let i=0;i<12;i++){const a=(i+r%2*.5)*PI/6;k.box([0xa39a8a,0x8f8778,0xb3aa99,0x9b9080][(i*5+r)%4],wx+.6*cos(a),.11+r*.21,wz+.6*sin(a),.2,.195,.31,0,-a)}
 k.piece(new T.CircleGeometry(.52,20).rotateX(-PI/2),0x1b2a30,wx,.6,wz)
 for(const s of [-1,1]){wood.box(0x7d5c3f,wx+s*.72,1.05,wz,.11,2.1,.11);for(let j=0;j<4;j++)wood.box(boards[j],wx,2.42-j*.115,wz+s*(.09+j*.17),1.9,.05,.2)}
 k.stick(0x8b6846,[wx-.75,1.45,wz],[wx+.75,1.45,wz],.085);k.stick(0xc7b083,[wx,1.4,wz],[wx,.98,wz],.012)
 k.piece(new T.CylinderGeometry(.15,.12,.24,12),0x9c7650,wx,.94,wz)

 // The plan of the village looks along x, so its painter and thatcher do too.
 const turned=new T.Group();turned.rotation.y=PI/2;turned.position.z=front;yard.add(turned)
 const add=(g,material,px,py,pz)=>{const o=new T.Mesh(g,material);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;turned.add(o);return o}
 paintHouse(add,home);thatch(add,roofs)
 // The low sun shines straight on the painting, so it needs no glow of its own.
 turned.traverse(o=>{if(o.material?.emissiveMap){o.material.emissiveIntensity=.03;o.material.color.setHex(0xd8d4cc)}})
 wood.build(yard);lime.build(yard);k.build(yard)
 const pin=new T.InstancedMesh(new T.SphereGeometry(.014,6,4),new T.MeshStandardMaterial({color:0x493428,roughness:.8,metalness:.4}),nails.length),spot=new T.Vector3(),matrix=new T.Matrix4()
 yard.updateMatrix();nails.forEach(([parent,...p],i)=>{spot.set(...p);if(parent!==yard)spot.applyMatrix4(parent.matrix);pin.setMatrixAt(i,matrix.makeTranslation(spot))});yard.add(pin)

 // ---- Apple and pear trees around the house.
 const fruit=new T.InstancedMesh(new T.SphereGeometry(.05,8,6),new T.MeshStandardMaterial({roughness:.6}),150),grown=[[-5,-2.1,.92,1,.6],[5.35,-1.5,.8,0,2.5],[-8.3,-8.6,1.05,2,1.2],[1.4,-12.6,1.3,2,3.4],[8.2,-11.4,1.2,1,.2],[-4.6,-13.2,1.15,1,4.4]]
 let count=0
 for(const [i,[o,shape]] of woods(root,grown.map(([a,b,s,form,spin])=>[...out(a,b),s,form,spin]),0x9a8068,false).entries()){
  o.position.y=y;o.children[0].castShadow=o.children[0].receiveShadow=true
  const crown=new T.Mesh(trees()[shape].leaves,leaves);crown.castShadow=true;o.add(crown);o.updateMatrix()
  const p=crown.geometry.attributes.position
  for(let j=0;j<25;j++){
   spot.fromBufferAttribute(p,Math.floor(rand()*p.count)).applyMatrix4(o.matrix);spot.y-=.07
   fruit.setMatrixAt(count,matrix.makeTranslation(spot));fruit.setColorAt(count++,new T.Color([0xd8452e,0xe07b35,0xd9b23c][(i+j%2)%3]))
  }
 }
 root.add(fruit)
 const inside=(px,pz)=>{const a=px-x,b=pz-z;return [a*cos(yaw)-b*sin(yaw),a*sin(yaw)+b*cos(yaw)]}
 return {out,inside,chimney:[out(1,front-mid+.8)[0],y+6.2,out(1,front-mid+.8)[1]],window:[out(singing,front)[0],y+1.65,out(singing,front)[1]],
  // Where no grass grows: under the walls, in the shed, at the well.
  built:(a,b)=>abs(a)<L/2+.15&&b<front+.1&&b>front-6.2||abs(a-sx)<half+.8&&abs(b-sz)<deep+.2||hypot(a-wx,b-wz)<.85}
}
