// The old herdsman's cottage at the end of Borkov, where Verunka lives: the last
// picture of chapter IV and the place of chapter V. Everything is laid out in
// metres from the middle of the gate after the map of the chapter, x to the east
// along the fence and z out to the road in the south. Only the yard in front is
// deeper than on the map, so that the dog has some room to chase a guest.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {thatch} from './thatch.js?seated'
import {kit} from './spring-props.js'
import {trees,woods} from './landscapes.js'
import {noise} from './brno-fields.js'
import {onQuality} from './settings.js'
import {beds} from './borkov-beds.js'
import {glazing} from './borkov-glass.js'
import {fieldWell} from './well-stone.js'
import {firewood} from './firewood.js'

const {sin,cos,tan,PI,abs,max,min,hypot}=Math,{lerp,smoothstep}=T.MathUtils
// Room, hall and cowshed under one roof. The front looks south to the road.
export const house={west:-5,east:8,front:-12,back:-17,wall:2.3,hall:1,shed:3.2}
export const fenced={west:-9,east:11,south:0,north:-20.6}
// All places the chapter needs, in metres from the middle of the gate.
export const at={gate:[0,0],window:[-2.5,-12],door:[2.1,-12],stable:[5.6,-12],bench:[-4.15,-11.55],kennel:[3.5,-9.9],well:[7.6,-8.4],wood:[8.6,-14.4],pear:[-7,-14.8],garden:[1,-19]}
const sill=.92,opening={w:.94,h:1.02},pitch=.74

let seed=1850
const rand=()=>(seed=seed*16807%2147483647)/2147483647
function picture(w,h,draw,repeat=true){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
// Long grain with a few knots, bleached by many summers.
const grain=()=>picture(512,512,c=>{
 c.fillStyle='#cfcdc2';c.fillRect(0,0,512,512)
 for(let i=0;i<1000;i++){
  const x=rand()*512,y=rand()*512,l=60+rand()*300
  c.strokeStyle=rand()<.55?'#4d463c':'#f6f4ea';c.globalAlpha=.08+.24*rand();c.lineWidth=.6+rand()*2.2
  c.beginPath();for(const v of [y,y-512]){c.moveTo(x,v);c.quadraticCurveTo(x+6*rand()-3,v+l/2,x+4*rand()-2,v+l)}c.stroke()
 }
 for(let i=0;i<5;i++){const x=rand()*512,y=rand()*512;for(let j=0;j<4;j++){c.globalAlpha=.3;c.strokeStyle='#463423';c.beginPath();c.ellipse(x,y,3+3*j,6+7*j,0,0,2*PI);c.stroke()}}
})
// Limewash over clay. It has come off near the ground and under the eaves, where
// the clay with its chopped straw shows. One picture is 13 m wide, 2.3 m high.
const plaster=()=>picture(2048,512,(c,w,h)=>{
 const base=c.createLinearGradient(0,0,0,h);base.addColorStop(0,'#e4dac4');base.addColorStop(.12,'#eee7d6');base.addColorStop(.7,'#eae1cd');base.addColorStop(.87,'#cfbf9f');base.addColorStop(1,'#a18a66')
 c.fillStyle=base;c.fillRect(0,0,w,h);c.lineCap='round'
 for(let i=0;i<2600;i++){
  const x=rand()*w,y=rand()*h,a=rand()*PI,l=10+rand()*46
  c.strokeStyle=rand()<.5?'#c3b191':'#fffaf0';c.globalAlpha=.04+.1*rand();c.lineWidth=2+rand()*8
  c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()
 }
 // Rain has run down from the thatch.
 for(let i=0;i<120;i++){const x=rand()*w,l=40+rand()*200,g=c.createLinearGradient(0,0,0,l);g.addColorStop(0,'#8d7a5c');g.addColorStop(1,'#8d7a5c00');c.fillStyle=g;c.globalAlpha=.1+.16*rand();c.fillRect(x,0,2+rand()*9,l)}
 const patch=(x,y,rx,ry)=>{
  const n=26,edge=(grow)=>{c.beginPath();for(let i=0;i<=n;i++){const a=i/n*2*PI,r=grow*(.72+.5*noise(cos(a)*1.7+x*.02+9,sin(a)*1.7+y*.02+9));c.lineTo(x+rx*r*cos(a),y+ry*r*sin(a))}c.closePath()}
  c.globalAlpha=.5;c.fillStyle='#8a7554';edge(1.07);c.fill()
  c.globalAlpha=1;c.fillStyle='#a98a5f';edge(1);c.fill();c.save();c.clip()
  for(let i=0;i<rx*ry*.05;i++){c.globalAlpha=.2+.4*rand();c.strokeStyle=['#7c6242','#d6bd86','#bd9c6b','#8f7450'][i%4];c.lineWidth=.8+rand()*1.8;const px=x+(rand()-.5)*2.4*rx,py=y+(rand()-.5)*2.4*ry,a=rand()*PI,l=3+rand()*13;c.beginPath();c.moveTo(px,py);c.lineTo(px+l*cos(a),py+l*sin(a));c.stroke()}
  c.restore()
 }
 for(const [x,y,rx,ry] of [[70,470,105,72],[560,498,90,36],[905,480,70,48],[1290,486,120,52],[1555,462,60,74],[1960,455,120,95],[1690,60,82,34],[236,300,30,22],[330,478,66,40],[1180,250,26,20],[800,70,46,24],[1440,300,24,34],[1010,110,34,20]])patch(x,y,rx,ry)
 // Hairline cracks.
 c.strokeStyle='#75624a';for(let i=0;i<26;i++){let x=rand()*w,y=rand()*h;c.globalAlpha=.25+.25*rand();c.lineWidth=.8+rand();c.beginPath();c.moveTo(x,y);for(let j=0;j<9;j++){x+=(rand()-.5)*26;y+=6+rand()*16;c.lineTo(x,y)}c.stroke()}
})
// Boxes with their own colour over a shared texture, joined into one mesh.
function joinery(material,size){
 const parts=[]
 return {
  box(color,x,y,z,w,h,d,yaw=0,roll=0,tip=0){
   const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,du=rand(),dv=rand(),n=uv.count,tint=new T.Color(color),colors=new Float32Array(3*n)
   for(let j=0;j<n;j++){
    const face=j>>3,u=uv.getX(j)*(face?w:d)/size,v=uv.getY(j)*(face===1?d:h)/size
    // The grain runs along the board.
    if((face?w:d)>(face===1?d:h)*1.6)uv.setXY(j,v+du,u+dv);else uv.setXY(j,u+du,v+dv)
    tint.toArray(colors,3*j)
   }
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   if(tip)g.rotateX(tip);if(roll)g.rotateZ(roll);if(yaw)g.rotateY(yaw)
   parts.push(g.translate(x,y,z))
  },
  build(parent){const o=new T.Mesh(mergeGeometries(parts),material);o.castShadow=o.receiveShadow=true;parent.add(o)}
 }
}
const old=[0x8f8270,0x7d7060,0x9c8e79,0x85786a,0xa3947d]

// A pail of oak staves with two hoops, hanging by its bail. y is its middle.
function pail(k,wood,x,y,z){
 const staves=17,tall=.24,top=.152,low=.12,lean=Math.atan2(top-low,tall),r=(top+low)/2
 for(let i=0;i<staves;i++){const a=i/staves*2*PI;wood.box([0xa9875c,0x94734b,0xb3946a,0x8a6a45][i*5%4],x+r*sin(a),y,z+r*cos(a),2*PI*r/staves*.985,tall*(1-.02*(i%3)),.017,a,0,lean)}
 k.piece(new T.CircleGeometry(low,20).rotateX(-PI/2),0x5f4630,x,y-.1,z);k.piece(new T.CircleGeometry(low,20).rotateX(PI/2),0x6d5237,x,y-.108,z)
 // Some water stays at the bottom and keeps the wood tight.
 k.piece(new T.CircleGeometry(.125,20).rotateX(-PI/2),0x3d4f52,x,y-.045,z)
 for(const [h,wide] of [[-.075,.022],[.06,.02]]){const q=r+(top-low)*h/tall+.0125;k.piece(new T.CylinderGeometry(q+.0015,q-.0015,wide,26,1,true),0x3f3a35,x,y+h,z)}
 for(const s of [-1,1]){k.box(0x3f3a35,x+s*(top+.004),y+.095,z,.009,.075,.032);k.piece(new T.TorusGeometry(.013,.004,5,10).rotateY(PI/2),0x3f3a35,x+s*(top+.01),y+.128,z)}
 // The bail is a half ring, the rope is tied to its top.
 k.piece(new T.TorusGeometry(top+.006,.0055,6,22,PI).scale(1,.88,1),0x46403a,x,y+.128,z)
 for(const [h,q] of [[.262,.016],[.279,.013]])k.piece(new T.TorusGeometry(q,.008,6,12).rotateX(PI/2),0xb7a072,x,y+h,z)
}

// leaves is the material of the crowns. The group stands at the height y.
export function pastouska(root,y,leaves){
 const yard=new T.Group(),axe=new T.Group();root.add(yard);yard.add(axe)
 const woodMap=grain(),wallMap=plaster(),k=kit()
 const boarded=new T.MeshStandardMaterial({map:woodMap,bumpMap:woodMap,bumpScale:.035,roughness:.95,vertexColors:true}),wood=joinery(boarded,1.5)
 const lime=new T.MeshStandardMaterial({map:wallMap,bumpMap:wallMap,bumpScale:.03,roughness:.97})
 // Leaves and petals are small and many, so they get by with few faces.
 const bead=(color,px,py,pz,w,h=w,d=w,rx=0,ry=0)=>k.piece(new T.SphereGeometry(1,7,5).scale(w,h,d),color,px,py,pz,rx,ry)
 const {west,east,front,back,wall}=house,long=east-west,deep=front-back,mid=(west+east)/2,axis=(front+back)/2

 // ---- Walls of clay, half a metre thick at the openings.
 const [wx]=at.window,[dx]=at.door,[sx]=at.stable
 const solid=(shape,depth,px,py,pz,yaw=0,shift=0)=>{
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal
  // Every wall takes its own stretch of the picture, the reveals its white part.
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+shift+(abs(n.getX(i))>.5?p.getZ(i):0))/13,abs(n.getY(i))>.5?.6+p.getZ(i)*.1:p.getY(i)/2.3)
  const o=new T.Mesh(g,lime);o.position.set(px,py,pz);o.rotation.y=yaw;o.castShadow=o.receiveShadow=true;yard.add(o)
 }
 const outline=(w,h,holes=[])=>{
  const s=new T.Shape([[0,0],[w,0],[w,h],[0,h]].map(p=>new T.Vector2(...p)))
  for(const [a,b,c,d] of holes)s.holes.push(new T.Path([[a,b],[a,d],[c,d],[c,b]].map(p=>new T.Vector2(...p))))
  return s
 }
 const hole=(x,w,low,h)=>[x-west-w/2,low,x-west+w/2,low+h]
 const door={w:.92,h:1.78},gate={w:1.16,h:1.66}
 solid(outline(long,wall,[hole(wx,opening.w,sill,opening.h),hole(dx,door.w,.08,door.h),hole(sx,gate.w,.02,gate.h),hole(7.15,.34,1.28,.28)]),.42,west,0,front-.42)
 solid(outline(long,wall),.4,east,0,back+.4,PI,4)
 solid(outline(deep-.8,wall),.4,west+.4,0,back+.4,-PI/2,1.5);solid(outline(deep-.8,wall),.4,east-.4,0,front-.4,PI/2,6.5)
 // Dark behind the doors. Whoever looks out of the window stands in it.
 const dark=new T.Mesh(new T.BoxGeometry(long-.9,wall-.02,deep-.9),new T.MeshStandardMaterial({color:0x17110c,roughness:1}));dark.position.set(mid,wall/2,axis);dark.castShadow=true;yard.add(dark)
 // Field stones under the corners and the threshold.
 for(let i=0;i<15;i++){const px=west+.2+i*.92+.2*rand();if(abs(px-dx)>.7&&abs(px-sx)>.8)k.ball([0x9b9182,0x857c6f,0xaaa08f][i%3],px,.02,front+.03,.2+.1*rand(),.1+.05*rand(),.1)}
 for(const px of [west,east])for(let i=0;i<5;i++)k.ball([0x9b9182,0x857c6f][i%2],px,.02,back+.4+i*1.05,.1,.12,.26)
 k.box(0x8f8779,dx,.05,front+.16,1.15,.12,.5,0,.04)

 // ---- Gables of old boards and the thatch, low over the windows.
 const peak=wall+deep/2*tan(pitch)
 for(const [px,s] of [[west+.06,-1],[east-.06,1]]){
  const n=22;for(let i=0;i<n;i++){
   const b=(i+.5)/n*deep-deep/2,h=max(.06,(deep/2-abs(b))*tan(pitch))
   wood.box(old[(i*3+(s>0?1:0))%5],px+.012*(i%2),wall+h/2-.02,axis+b,.045,h+.04,deep/n-.012)
  }
  // The hatch of the loft.
  wood.box(0x5a4d3f,px+s*.04,wall+.72,axis,.03,.72,.56);for(const b of [-.29,.29])wood.box(old[2],px+s*.05,wall+.72,axis+b,.05,.82,.06)
 }
 for(const z of [front,back]){wood.box(0x6d5b48,mid,wall+.05,z,long+.5,.16,.16);for(let i=0;i<=18;i++)wood.box(old[i%5],west-.2+i*(long+.4)/18,wall-.02,z+(z===front?.24:-.24),.1,.1,.52,0,0,z===front?.5:-.5)}
 const over=.52,half=deep/2+over,thick=.34,run=half/cos(pitch),ridge=peak+thick/(2*cos(pitch))-.03
 const slabs=[1,-1].map(s=>[mid,ridge-half/2*tan(pitch),axis+s*half/2,long+.95,thick,run,4,'ffffff',s*pitch,false,'thatch-z'])
 const straw=new T.Color(),moss=new T.Color(.36,.62,.4);let straws
 thatch((g,m)=>{
  // Grey with age, darker at the eaves and mossy in patches, most on the shady side.
  const p=g.attributes.position,c=g.attributes.color
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getZ(i),f=smoothstep(noise(a*.75+3,b*1.1+40)+.35*noise(a*3.1,b*3.3)-(b>axis?.1:-.12),.58,.95),worn=.8+.34*noise(a*.5+20,b*.8)
   straw.setRGB(.52*worn,.66*worn,.98*worn).lerp(moss,.72*f)
   c.setXYZ(i,c.getX(i)*straw.r,c.getY(i)*straw.g,c.getZ(i)*straw.b)
  }
  straws=m;const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;yard.add(o)
 },slabs)
 // Crossed poles ride on the ridge and hold the straw against the wind.
 for(let i=0;i<10;i++){const px=west+.1+i*(long-.2)/9+.1*(rand()-.5);for(const s of [-1,1])k.stick([0x6f6252,0x7f725f][i%2],[px+s*.03,ridge+.42,axis-s*.2],[px+s*.05,ridge-.36,axis+s*.62],.026,.021)}
 // The chimney of the hall, clay on wattle, leaning a little.
 const chimney=[1.55,axis-.35]
 k.box(0xb8a587,chimney[0],ridge+.05,chimney[1],.6,1.5,.6,0,0,.02);k.box(0x8f7d64,chimney[0]-.012,ridge+.83,chimney[1],.7,.1,.7,0,0,.02);k.box(0x2a211b,chimney[0]-.014,ridge+.89,chimney[1],.42,.03,.42)

 // ---- Verunka's window: candlelight, both wings open, the passion flower that
 // has never bloomed on the sill and the siskin in his cage above it.
 const glow=picture(128,128,c=>{const g=c.createRadialGradient(70,92,4,64,80,104);g.addColorStop(0,'#fff0ba');g.addColorStop(.36,'#f9ac48');g.addColorStop(1,'#6b2c10');c.fillStyle=g;c.fillRect(0,0,128,128)},false)
 const pane=new T.Mesh(new T.PlaneGeometry(opening.w,opening.h),new T.MeshBasicMaterial({map:glow,color:new T.Color(1.05,.74,.46)}))
 const low=sill,high=sill+opening.h,frame=0xb9a88c
 // Open wings in the warm half of the year, shut ones with glass in the cold.
 // Then the flower and the cage are inside.
 const leaf=[new T.Group(),new T.Group()],wings=leaf.map(()=>joinery(boarded,1.5)),green=new T.Group(),sprig=kit();yard.add(...leaf,green);leaf[1].visible=false
 pane.position.set(wx,(low+high)/2,front-.36);yard.add(pane)
 for(const s of [-1,1]){
  wood.box(frame,wx+s*(opening.w/2-.03),(low+high)/2,front-.12,.07,opening.h,.09);wood.box(frame,wx,s>0?high-.03:low+.03,front-.12,opening.w,.07,.09)
  // A patched curtain, drawn aside.
  k.box(0xd8c8a8,wx+s*(opening.w/2-.1),(low+high)/2+.02,front-.3,.13,opening.h-.1,.015)
  const w=opening.w/2-.03,turn=1.9+.12*s,hinge=wx+s*(opening.w/2-.02),spot=(a,b)=>[hinge-s*a*cos(turn),low+.03+b,front-.04+a*sin(turn)],yaw=Math.atan2(-sin(turn),-s*cos(turn))
  for(const [x,y,ww,hh] of [[.03,.5,.045,1],[.98,.5,.045,1],[.5,.024,1,.045],[.5,.52,1,.034],[.5,.976,1,.045]])wings[1].box(frame,wx+s*(.004+x*(w-.02)),low+.03+y*(opening.h-.06),front-.13,ww===1?w-.02:ww,hh===1?opening.h-.06:hh,.036)
  const h=opening.h-.06,piece=(a,b,ww,hh)=>wings[0].box(frame,...spot(a,b),ww,hh,.04,yaw)
  piece(.02,h/2,.05,h);piece(w-.02,h/2,.05,h);for(const b of [.025,h*.52,h-.025])piece(w/2,b,w,.045)
 }
 wood.box(old[2],wx,low-.03,front+.04,opening.w+.16,.05,.3)
 const leafy=(color,px,py,pz,w,h=w,d=w,rx=0,ry=0)=>sprig.piece(new T.SphereGeometry(1,7,5).scale(w,h,d),color,px,py,pz,rx,ry)
 {
  const px=wx+.27,pz=front+.07,py=low
  sprig.piece(new T.CylinderGeometry(.095,.068,.16,14),0xa3532f,px,py+.08,pz);sprig.piece(new T.TorusGeometry(.095,.013,6,16).rotateX(PI/2),0xb0613a,px,py+.155,pz);sprig.piece(new T.CircleGeometry(.085,12).rotateX(-PI/2),0x3b2a1c,px,py+.152,pz)
  // The vine climbs a string up the frame and along the lintel.
  const line=new T.CatmullRomCurve3([[px,py+.15,pz],[px+.06,py+.36,pz-.01],[px+.12,py+.62,pz-.02],[px+.17,py+.9,front+.02],[px+.05,high+.07,front+.03],[wx-.05,high+.12,front+.03],[wx-.33,high+.08,front+.03],[wx-.5,high-.06,front+.03]].map(p=>new T.Vector3(...p)))
  sprig.piece(new T.TubeGeometry(line,40,.0065,5),0x5d6b33)
  const p=new T.Vector3()
  // Leaves with three lobes.
  for(let i=0;i<44;i++){
   line.getPoint((i+.6)/44,p);const a=i*2.4,r=.045+.02*rand(),out=.035+.03*rand(),size=.036+.016*rand()
   const lx=p.x+r*cos(a),ly=p.y+r*sin(a)*.8,lz=p.z+out
   for(const [u,v,f] of [[0,-.6,1],[-.75,.1,.8],[.75,.1,.8]])leafy([0x4f7030,0x64873c,0x3f6129][i%3],lx+u*size,ly+v*size,lz,size*.52*f,size*.95*f,.007,.25*sin(a),.3*cos(a))
  }
  // Two tendrils feel for something to hold.
  for(const f of [.3,.86]){line.getPoint(f,p);const q=new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>new T.Vector3(p.x-.03-.012*i+.018*cos(i*1.1),p.y-.012*i,p.z+.05+.018*sin(i*1.1))));sprig.piece(new T.TubeGeometry(q,30,.0026,4),0x7c8f47)}
 }
 {
  // A cage bent from willow.
  const px=wx-.2,py=high-.44,pz=front-.02,r=.125
  sprig.piece(new T.CylinderGeometry(r+.012,r+.012,.02,18),0x8a6a42,px,py,pz)
  for(let i=0;i<14;i++){const a=i/14*2*PI,b=[[0,1],[.16,1],[.23,.72],[.27,0]].map(([h,f])=>new T.Vector3(px+r*f*cos(a),py+h,pz+r*f*sin(a)));sprig.piece(new T.TubeGeometry(new T.CatmullRomCurve3(b),9,.0028,4),0x9c7d50)}
  sprig.piece(new T.TorusGeometry(r,.0045,5,20).rotateX(PI/2),0x7d5f3a,px,py+.15,pz)
  sprig.stick(0x5e4a33,[px,py+.27,pz],[px,high-.02,pz-.05],.004);sprig.stick(0x7d5f3a,[px-r,py+.075,pz],[px+r,py+.075,pz],.005)
  leafy(0xb5b53f,px+.01,py+.115,pz,.026,.034,.03,.3);leafy(0xc7c348,px+.018,py+.155,pz+.012,.019);leafy(0x23231c,px+.018,py+.17,pz+.012,.013,.008,.014);leafy(0x55562c,px,py+.07,pz-.035,.009,.035,.006,.5);leafy(0x3a3a24,px+.034,py+.11,pz-.008,.006,.026,.018,.4);sprig.piece(new T.ConeGeometry(.005,.016,5).rotateX(PI/2),0xd8c8a0,px+.018,py+.155,pz+.037)
 }

 // ---- The door of the hall and the lower half of the stable door.
 const boards=(x,y0,w,h,n,z,tone)=>{for(let i=0;i<n;i++)wood.box(tone[i%tone.length],x-w/2+(i+.5)*w/n,y0+h/2-.012*(i%2),z,w/n-.012,h,.045)}
 boards(dx,.1,door.w-.04,door.h-.04,5,front-.16,[0x7c6a54,0x6f5e4a,0x867359]);for(const h of [.42,1.45])wood.box(0x5d4c3a,dx,h,front-.125,door.w-.12,.1,.03)
 k.box(0x2f2a26,dx+.3,.98,front-.1,.035,.16,.03);k.stick(0x2f2a26,[dx+.3,1.02,front-.06],[dx+.2,1.02,front-.055],.009)
 boards(sx,.04,gate.w-.03,.9,6,front-.12,[0x6f6152,0x7f705d,0x655747]);wood.box(0x54473a,sx,.3,front-.085,gate.w-.1,.1,.03);wood.box(0x54473a,sx,.8,front-.085,gate.w-.1,.1,.03)
 for(const [x,w,h] of [[dx,door.w,door.h+.08],[sx,gate.w,gate.h+.02]]){for(const s of [-1,1])wood.box(0x75644f,x+s*(w/2+.045),h/2,front+.005,.1,h,.07);wood.box(0x75644f,x,h+.05,front+.005,w+.26,.12,.08)}
 // The upper half hangs open against the wall.
 for(let i=0;i<5;i++)wood.box([0x6f6152,0x7f705d][i%2],sx-gate.w/2-.16-i*.2,1.34,front+.05,.19,.64,.04);wood.box(0x54473a,sx-gate.w/2-.56,1.34,front+.08,.96,.08,.025)
 // Straw at the stable, a fork and a pail.
 for(let i=0;i<70;i++){const a=sx+(rand()-.5)*1.7,b=front+.15+rand()*1.1,t=rand()*6,l=.1+.13*rand();k.stick([0xcdaa62,0xb8934e,0xe0c37e][i%3],[a,.025,b],[a+l*cos(t),.03,b+l*sin(t)],.005)}
 k.stick(0x8a7355,[7.75,.02,front+.42],[7.62,1.62,front+.06],.017);for(let i=0;i<3;i++)k.stick(0x4a443d,[7.66+i*.09,.02,front+.44],[7.7+i*.045,.34,front+.36],.008)

 // ---- Bench under the eaves and the flower bed along the wall.
 const [bx,bz]=at.bench
 wood.box(0x94836b,bx,.45,bz,1.55,.055,.34);for(const s of [-.58,.58])k.box(0x8d8476,bx+s,.21,bz,.26,.42,.28,0,.1*s)
 const flowers=beds(yard,front)
 // The rest of the yard keeps its places: ten numbers once shaped the old flowers.
 for(let i=0;i<10;i++)rand()

 // ---- The fence: crooked pales on two rails, mended here and there.
 const fence=(ax,az,cx,cz)=>{
  const l=hypot(cx-ax,cz-az),ux=(cx-ax)/l,uz=(cz-az)/l,yaw=Math.atan2(-uz,ux),n=Math.round(l/.2)
  for(let i=0;i<n;i++){
   const s=(i+.5)*l/n;if(rand()<.045)continue
   const h=.92+.24*rand()
   wood.box(old[(rand()*5)|0],ax+ux*s,h/2+.05,az+uz*s,.065+.035*rand(),h,.028,yaw,.09*(rand()-.5))
  }
  const posts=max(1,Math.round(l/2.3))
  for(let i=0;i<=posts;i++)wood.box(0x6f6151,ax+ux*l*i/posts-uz*-.06,.56,az+uz*l*i/posts-ux*.06,.12,1.16+.1*rand(),.12,yaw+.1*rand(),.05*(rand()-.5))
  for(let i=0;i<posts;i++)for(const h of [.34,.86])wood.box(0x776856,ax+ux*l*(i+.5)/posts+uz*.035,h+.04*(rand()-.5),az+uz*l*(i+.5)/posts-ux*.035,l/posts+.08,.07,.045,yaw,.03*(rand()-.5))
 }
 const {west:fw,east:fe,north:fn}=fenced
 fence(fw,0,-.72,0);fence(.72,0,fe,0);fence(fw,fn,fw,0);fence(fe,0,fe,fn);fence(fe,fn,fw,fn)
 // The wicket stands open into the yard, between two taller posts. A jug hangs
 // upside down on a stake above each of them, so that rain runs off the wood.
 for(const s of [-1,1]){
  const x=s*.72,clay=s>0?0xb8693f:0xb98b5e,glaze=s>0?0x9c4f2c:0x2f4a38,turn=s>0?.5:PI-.7,size=s>0?1:.93
  const put=(g,c)=>k.piece(g.rotateY(turn).rotateZ(-.05*s).scale(size,size,size),c,x,1.415,0),round=(points,c)=>put(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),28),c)
  wood.box(0x6b5c4b,x,.68,0,.15,1.4,.15,.08*s);k.stick(0x75644f,[x,1.36,0],[x,1.67,0],.042)
  // From the hollow inside over the bare rim up the neck, the belly and the foot.
  round([[.09,.24],[.112,.17],[.062,.07],[.066,.008],[.073,0],[.079,.006],[.077,.022],[.069,.034]],clay)
  round([[.069,.034],[.066,.062],[.076,.09],[.108,.13],[.124,.175],[.123,.215],[.108,.258],[.09,.285]],glaze)
  round([[.09,.285],[.082,.297],[.083,.309],[.078,.314],[0,.31]],clay)
  if(s>0)for(const [r,y] of [[.1235,.17],[.1245,.19]])put(new T.TorusGeometry(r,.0028,5,28).rotateX(PI/2).translate(0,y,0),0xe6d2a4)
  put(new T.TubeGeometry(new T.CatmullRomCurve3([[.068,.03],[.108,.034],[.152,.07],[.163,.12],[.146,.162],[.116,.182]].map(p=>new T.Vector3(...p,0))),18,.0125,8),glaze)
 }
 {const swing=1.2,spot=(a,b)=>[-.64+a*cos(swing),b,-.06-a*sin(swing)];for(let i=0;i<6;i++)wood.box(old[i%5],...spot(.08+i*.22,.6+.03*(i%2)),.1,1.02,.03,swing);for(const h of [.32,.88])wood.box(0x776856,...spot(.63,h),1.24,.08,.05,swing);wood.box(0x776856,...spot(.63,.6),1.32,.065,.04,swing,.42)}

 // ---- The kennel, the well and the wood along the shed.
 {
  const [x,z]=at.kennel
  for(const s of [-1,1]){for(let i=0;i<5;i++)wood.box(old[(i+2)%5],x+s*.36,.3,z-.36+i*.18,.035,.56,.17);for(let i=0;i<6;i++)wood.box([0x6a5b4b,0x7a6a57][i%2],x+s*.23,.74,z-.44+i*.17,.62,.035,.165,0,-s*.62)}
  for(let i=0;i<4;i++)wood.box(old[i],x-.27+i*.18,.3+.05*(1.5-abs(i-1.5)),z-.45,.175,.56+.1*(1.5-abs(i-1.5)),.035)
  for(const s of [-1,1])wood.box(old[1],x+s*.28,.3,z+.45,.14,.56,.035);wood.box(old[3],x,.62,z+.45,.68,.16,.035);wood.box(old[3],x,.76,z+.45,.36,.14,.035)
  k.box(0x15100c,x,.3,z-.02,.68,.54,.86);for(let i=0;i<26;i++){const t=rand()*6;k.stick(0xc7a45e,[x+(rand()-.5)*.4,.05,z+.4+rand()*.2],[x+(rand()-.5)*.4+.12*cos(t),.06,z+.5+.12*sin(t)],.005)}
  k.piece(new T.CylinderGeometry(.13,.1,.07,14),0x8c5233,x+.62,.035,z+.55);k.piece(new T.CircleGeometry(.11,14).rotateX(-PI/2),0x4a5a5e,x+.62,.066,z+.55)
 }
 {
  const [x,z]=at.well
  const ring=fieldWell();ring.position.set(x,0,z);yard.add(ring)
  k.piece(new T.CircleGeometry(.52,24).rotateX(-PI/2),0x1b2a30,x,.34,z)
  for(const s of [-1,1])wood.box(0x75644f,x+s*.86,.8,z,.12,1.6,.12,0,-.03*s)
  k.stick(0x84694a,[x-1,1.42,z],[x+1,1.42,z],.075);k.stick(0x4b4640,[x+1,1.42,z],[x+1,1.16,z],.014);k.stick(0x4b4640,[x+1,1.16,z],[x+1.18,1.16,z],.014)
  for(let i=0;i<7;i++)k.piece(new T.TorusGeometry(.083,.011,5,14).rotateY(PI/2),0xb7a072,x-.09+i*.027,1.42,z)
  k.stick(0xb7a072,[x+.02,1.36,z],[x+.02,1.215,z],.009);pail(k,wood,x+.02,.945,z)
  wood.box(0x8b7a62,x-1.2,.24,z+.5,.95,.07,.36,.3);for(const s of [-1,1])k.box(0x8a8072,x-1.2+s*.32,.1,z+.5-s*.1,.16,.21,.3,0,.3)
 }
 {
  // A little roof leans on the shed over the split logs.
  const px=east+.5
  const logs=[]
  for(let r=0;r<7;r++)for(let i=0;i<15;i++){
   if(r===6&&(i<4||i>11))continue
   // Four numbers a log, or everything after the stack would move.
   const [a,b,c,d]=[rand(),rand(),rand(),rand()],part=(i*3+r*5)%7<3?1:(i+r*2)%3?.25:.5,radius=(part===1?.098:part===.5?.118:.142)+.014*a
   logs.push({x:px+.07*(c-.5),y:.115+r*.182+.012*(d-.5),z:front-.7-i*.235-(r%2)*.11,r:radius,part,turn:b*2*PI,length:.76+.05*(d-.5),shade:.86+.26*c,seed:1+i*1.7+r*3.3})
  }
  firewood(yard,logs)
  for(const b of [front-.35,front-4.2])wood.box(0x6f6151,east+1.12,.86,b,.1,1.72,.1)
  for(let i=0;i<19;i++)wood.box(old[(i*2)%5],east+.6,1.86,front-.32-i*.22,1.36,.03,.21,0,-.24)
  // The block with its axe. Chapter V hides it and sets the one from woodpile.js.
  {
  const a=kit()
  a.piece(new T.CylinderGeometry(.27,.3,.46,14),0x7a6146,9.4,.23,-10.7);a.piece(new T.CircleGeometry(.25,14).rotateX(-PI/2),0xc9a36c,9.4,.462,-10.7)
  a.stick(0x9a7c55,[9.36,.5,-10.68],[9.78,1.02,-10.5],.017);a.box(0x5a5a5c,9.4,.52,-10.67,.05,.13,.2,0,.4,.5);
  for(let i=0;i<9;i++){const t=i*2.4,r=.45+.5*rand();a.piece(new T.CylinderGeometry(.075,.075,.42,3).rotateZ(PI/2),[0xc9a36c,0x86694a][i%2],9.4+r*cos(t),.06,-10.7+r*sin(t),0,t*1.7)}
  a.build(axe)
  }
 }
 // Cabbages, beans on their poles and a path between the beds.
 {
  const [x,z]=at.garden
  for(let r=0;r<3;r++){
   k.ball(0x5b4531,x,-.05,z-.75+r*.8,4.6,.16,.3)
   if(r<2)for(let i=0;i<13;i++){const a=x-4.2+i*.7;for(let j=0;j<4;j++)bead([0x7f9d62,0x93ad72][j%2],a+.07*cos(j*1.6),.19,z-.75+r*.8+.07*sin(j*1.6),.13,.1,.13);}
   else for(let i=0;i<10;i++){const a=x-4.1+i*.9;for(const s of [-1,1])k.stick(0x8a7758,[a+s*.16,0,z+.85],[a-s*.04,1.75,z+.85],.012);for(let j=0;j<12;j++)bead(j%5?0x5c7f36:0xd94f3a,a+.11*cos(j*2.4),.2+j*.125,z+.85+.09*sin(j*2.4),.07,.075,.03,0,j)}
  }
 }
 wood.build(yard);k.build(yard);wings.forEach((w,i)=>w.build(leaf[i]));sprig.build(green)
 const glass=glazing(opening.w-.08,opening.h-.08,rand);glass.position.set(wx,(low+high)/2,front-.117);leaf[1].add(glass)

 // ---- The pear tree by the room, a young plum by the gate, fruit trees around.
 const spot=new T.Vector3(),matrix=new T.Matrix4(),pears=70
 const fruit=new T.InstancedMesh(new T.LatheGeometry([[0,-.062],[.04,-.045],[.046,-.015],[.028,.03],[.014,.058],[0,.064]].map(p=>new T.Vector2(...p)),8),new T.MeshStandardMaterial({roughness:.6}),pears)
 let pear=null
 const grown=[[...at.pear,1.22,0,2.5],[-7.2,-2.6,.62,1,.6],[9.2,-19,1,1,.2],[-12.6,-13.5,1.15,2,1.2],[-12.2,-4.6,1,1,4.4],[14.2,-18,1.2,2,3.4],[15.2,-5,1.05,1,1.1]]
 for(const [i,[o,shape]] of woods(yard,grown,0x9a8068,false).entries()){
  o.position.y=0;o.children[0].castShadow=o.children[0].receiveShadow=true
  const crown=new T.Mesh(trees()[shape].leaves,leaves);crown.castShadow=true;o.add(crown);o.updateMatrix()
  if(i)continue
  pear=crown
  const p=crown.geometry.attributes.position
  for(let j=0;j<pears;j++){spot.fromBufferAttribute(p,Math.floor(rand()*p.count)).applyMatrix4(o.matrix);spot.y-=.08;fruit.setMatrixAt(j,matrix.makeTranslation(spot));fruit.setColorAt(j,new T.Color([0xc9b23c,0xd9a63a,0xa9ad45][j%3]))}
 }
 fruit.frustumCulled=false;yard.add(fruit)
 // ---- Spring: the pear stands in white, the door is open and the passion
 // flower blooms on the sill. Nothing of it is built before it is needed.
 let spring=null
 function bloom(on){
  if(!on){if(spring)spring.visible=false;return}
  if(!spring){
   spring=new T.Group();yard.add(spring)
   // Clusters of five white petals with a green heart, on crossed planes.
   const white=picture(256,256,c=>{
    const flower=(x,y,r,a)=>{for(let i=0;i<5;i++){const q=a+i*2*PI/5;c.fillStyle=i%2?'#ffffff':'#f6efe9';c.beginPath();c.ellipse(x+r*.55*cos(q),y+r*.55*sin(q),r*.5,r*.4,q,0,2*PI);c.fill()}c.fillStyle='#c9cf8a';c.beginPath();c.arc(x,y,r*.2,0,2*PI);c.fill();c.fillStyle='#a8586a';for(let i=0;i<6;i++){c.beginPath();c.arc(x+r*.36*cos(i*1.05),y+r*.36*sin(i*1.05),r*.06,0,2*PI);c.fill()}}
    c.fillStyle='#8fa653';for(let i=0;i<9;i++){const a=i*.7;c.beginPath();c.ellipse(128+74*cos(a),128+74*sin(a),30,12,a,0,2*PI);c.fill()}
    for(let i=0;i<17;i++){const a=i*2.4,r=94*Math.sqrt(i/17);flower(128+r*cos(a),128+r*sin(a),25+4*sin(i*3),i)}
   },false)
   const card=(a,b)=>new T.PlaneGeometry(.52,.52).rotateX(a).rotateY(b),g=[card(-.5,0),card(.4,2.1),card(-1.4,4.2)],p=[],n=[],uv=[]
   for(const o of g.map(o=>o.toNonIndexed())){p.push(...o.attributes.position.array);uv.push(...o.attributes.uv.array)}
   // Lit from above on all sides, as a crown of light petals is.
   for(let i=0;i<p.length;i+=3){const l=hypot(p[i],p[i+1]+.5,p[i+2]);n.push(p[i]/l,(p[i+1]+.5)/l,p[i+2]/l)}
   const tuft=new T.BufferGeometry();tuft.setAttribute('position',new T.Float32BufferAttribute(p,3));tuft.setAttribute('normal',new T.Float32BufferAttribute(n,3));tuft.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const at2=pear.geometry.attributes.position,count=640,petals=new T.InstancedMesh(tuft,new T.MeshLambertMaterial({map:white,alphaTest:.45,side:T.DoubleSide,emissive:0x8f8a80,emissiveMap:white}),count),o=new T.Object3D()
   pear.parent.updateMatrix()
   for(let i=0;i<count;i++){spot.fromBufferAttribute(at2,Math.floor(i/count*at2.count)).applyMatrix4(pear.parent.matrix);o.position.copy(spot);o.rotation.set(.5*sin(i),i*2.4,.4*cos(i*1.7));o.scale.setScalar(.75+.5*((i*7)%10)/10);o.updateMatrix();petals.setMatrixAt(i,o.matrix)}
   petals.castShadow=petals.receiveShadow=true;petals.frustumCulled=false;spring.add(petals);onQuality(q=>{petals.count=Math.round(count*(q.blossom??1))})
   // The hall behind the open door: clay in the light, darkness further in.
   const hall=picture(128,256,(c,w,h)=>{
    c.fillStyle='#15100c';c.fillRect(0,0,w,h);const f=c.createLinearGradient(0,h*.72,0,h);f.addColorStop(0,'#2a2018');f.addColorStop(1,'#a58a63');c.fillStyle=f;c.beginPath();c.moveTo(34,h*.72);c.lineTo(w-22,h*.72);c.lineTo(w,h);c.lineTo(0,h);c.fill()
    // The leaf of the door stands inside against the wall.
    for(let i=0;i<4;i++){c.fillStyle=['#4c3f31','#5a4b3a'][i%2];c.beginPath();c.moveTo(i*8.5,0);c.lineTo(i*8.5+8,0);c.lineTo(i*8.5+8,h-(i+1)*17);c.lineTo(i*8.5,h-i*17);c.fill()}
    c.fillStyle='#c9bb9d';c.globalAlpha=.16;c.fillRect(w-22,0,22,h)
   },false)
   const open=new T.Mesh(new T.PlaneGeometry(door.w,door.h),new T.MeshBasicMaterial({map:hall}));open.position.set(dx,.08+door.h/2,front-.05);spring.add(open)
   const s=kit(),px=wx+.2,py=high-.36,pz=front+.1
   for(let i=0;i<10;i++){const a=i*PI/5;s.piece(new T.SphereGeometry(1,7,5).scale(.032,.012,.006),i%2?0xf4f3ea:0xe6ecd8,px+.034*cos(a),py+.034*sin(a),pz,0,0,a)}
   s.piece(new T.TorusGeometry(.024,.007,6,20),0x6d5fae,px,py,pz+.008);s.piece(new T.SphereGeometry(.011,8,6),0xb9c25a,px,py,pz+.016);s.build(spring)
  }
  spring.visible=true
 }
 // Shut for the cold: the wings close and the flower comes in from the sill.
 const shut=on=>{leaf[0].visible=!on;leaf[1].visible=on;green.position.z=on?-.37:0}
 // From inside nothing of the painted light and darkness may stand in the way.
 const within=on=>{pane.visible=dark.visible=!on}
 return {root:yard,lime,straw:straws,pane,within,glass,shut,bloom,axe,bare(on){pear.visible=fruit.visible=!on},beds:flowers.season,chimney:[chimney[0],y+ridge+1,chimney[1]],
  // Where no grass grows: under the walls, at the well, the kennel and the wood.
  built:(a,b)=>a>west-.3&&a<east+1.3&&b<front+.35&&b>back-.3||hypot(a-at.well[0],b-at.well[1])<.95||abs(a-at.kennel[0])<.5&&abs(b-at.kennel[1])<.7||hypot(a-9.4,b+10.7)<1.15||abs(a-at.garden[0])<4.9&&abs(b-at.garden[1])<1.3}
}
