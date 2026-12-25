// What makes the classroom and the parlour lived in: limewashed walls, a patch
// of sun, wall charts, hooks with hats, candles for the evening and the corner
// by the chest where the slips are written.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {soft} from './summer-dusk.js'

const {sin,cos,PI}=Math,V=T.Vector3
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
export function sheet(w,h,paint,color=true){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);if(color)map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
// Small coloured pieces joined into one mesh.
export function kit(){
 const parts=[]
 function piece(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const c=new T.Color(color),n=g.attributes.position.count,rgb=new Float32Array(3*n)
  for(let i=0;i<n;i++)rgb.set([c.r,c.g,c.b],3*i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));g.deleteAttribute('uv')
  parts.push(g)
 }
 return {piece,
  box:(c,x,y,z,w,h,d,...r)=>piece(new T.BoxGeometry(w,h,d),c,x,y,z,...r),
  ball:(c,x,y,z,a,b=a,d=a)=>piece(new T.SphereGeometry(1,14,10).scale(a,b,d),c,x,y,z),
  tube:(c,points,r)=>piece(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),points.length*4,r,6),c),
  turned:(c,x,y,z,points)=>piece(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),22),c,x,y,z),
  build(parent){
   const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}))
   parent.add(m);return m
  }}
}
// Old limewash: brush strokes, damp patches near the floor, soot by the
// ceiling and soft dark corners.
export function limewash(seed=1){
 const rand=dice(1000+seed*77)
 return sheet(1024,512,(x,w,h)=>{
  x.fillStyle='#fff3dc';x.fillRect(0,0,w,h)
  for(let i=0;i<900;i++){
   x.strokeStyle=i%2?'#c9a87712':'#fffdf522';x.lineWidth=3+9*rand()
   const u=rand()*w,v=rand()*h;x.beginPath();x.moveTo(u,v);x.quadraticCurveTo(u+30*rand(),v+20,u+20*(rand()-.5),v+30+60*rand());x.stroke()
  }
  const spot=(u,v,a,b,color)=>{
   x.save();x.translate(u,v);x.scale(a,b);const g=x.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()
  }
  for(let i=0;i<34;i++)spot(rand()*w,rand()*h,30+110*rand(),20+70*rand(),i%3?'#a9804e1c':'#fffaf02c')
  // Flaked patches show the clay beneath.
  for(let i=0;i<7;i++){
   const u=rand()*w,v=h*(.5+.28*rand()),r=5+13*rand()
   x.beginPath();for(let j=0;j<14;j++){const a=j*PI/7,d=r*(.6+.6*rand());x.lineTo(u+d*cos(a)*1.4,v+d*sin(a))}
   x.closePath();x.fillStyle='#b98c5a66';x.fill();x.strokeStyle='#7d5a3560';x.lineWidth=1;x.stroke()
  }
  const edge=(x0,y0,x1,y1,a)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(66,40,20,'+a+')');g.addColorStop(1,'rgba(66,40,20,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  edge(0,0,w*.2,0,.42);edge(w,0,w*.8,0,.42);edge(0,0,0,h*.33,.38);edge(0,h,0,h*.55,.3)
 })
}
function chart(x,w,h){
 x.fillStyle='#f0dfb4';x.fillRect(0,0,w,h);x.strokeStyle='#7c4a2a';x.lineWidth=6;x.strokeRect(12,12,w-24,h-24)
 const letters=[...'ABCDEFGHIJKLMNOPRSTUVYZŽ']
 x.textAlign='center';x.textBaseline='middle'
 letters.forEach((l,i)=>{
  const u=w*(.13+.148*(i%6)),v=h*(.17+.215*Math.floor(i/6))
  x.fillStyle=i%2?'#7b2d22':'#27394a';x.font='600 58px Georgia';x.fillText(l,u,v-12)
  x.font='italic 30px Georgia';x.fillStyle='#4a3524';x.fillText(l.toLowerCase(),u,v+34)
 })
}
export function flame(parent,x,y,z,size=1){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g)
 const f=new T.Mesh(new T.SphereGeometry(.013*size,10,8),new T.MeshBasicMaterial({color:new T.Color(2.6,1.9,.95)}))
 f.scale.y=2.3;g.add(f)
 const halo=new T.Sprite(new T.SpriteMaterial({map:aura??=soft(2,[[0,'#ffd28a99'],[.25,'#ffab4a3d'],[1,'#ff8a2000']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 halo.scale.setScalar(.75*size);g.add(halo)
 return t=>{const k=1+.09*sin(t*11+x*9)*sin(t*7.3+z*5);f.scale.y=2.3*k;halo.scale.setScalar(.75*size*k)}
}
let aura
const candle=(k,x,y,z,h=.14)=>{
 k.turned(0x8a6a35,x,y,z,[[0,0],[.055,0],[.06,.012],[.02,.016],[.019,.04],[.024,.042],[0,.03]])
 k.piece(new T.CylinderGeometry(.0135,.0145,h,12),0xf3e6c0,x,y+.03+h/2,z)
 k.piece(new T.CylinderGeometry(.0012,.0012,.014,5),0x20150e,x,y+.036+h,z)
 return y+.055+h
}
export function posy(k,x,y,z,tones=[0xfff4ea,0xf5b9c8,0x6f86c9,0xf0c04a]){
 k.turned(0x8f5430,x,y,z,[[0,0],[.045,0],[.07,.05],[.072,.09],[.045,.145],[.05,.175],[.044,.175],[.039,.145]])
 k.piece(new T.TorusGeometry(.0715,.004,5,24),0xe0cc9c,x,y+.08,z,PI/2)
 for(let i=0;i<17;i++){
  const a=i*2.4,r=.03+.1*Math.sqrt(i/17),h=.32-.55*r+.05*sin(i*3),tip=[x+r*cos(a),y+h,z+r*sin(a)]
  k.tube(0x5d7a38,[[x,y+.15,z],[x+r*.4*cos(a),y+h*.72,z+r*.4*sin(a)],tip],.0028)
  const c=tones[i%4]
  for(let j=0;j<5;j++){const b=j*1.257+i;k.ball(c,tip[0]+.017*cos(b),tip[1],tip[2]+.017*sin(b),.0125,.006,.0125)}
  k.ball(0xe0a02c,tip[0],tip[1]+.004,tip[2],.007)
 }
 for(let i=0;i<7;i++){const a=i*.9+.3;k.piece(new T.SphereGeometry(1,8,6).scale(.045,.004,.017),0x6f8f45,x+.08*cos(a),y+.2+.02*(i%2),z+.08*sin(a),0,-a,.35)}
}

// Returns the parts of the day. evening() hides the sun and lights candles.
export function classroomDecor(room,wood,sky){
 const k=kit(),trim=new T.MeshStandardMaterial({color:0x8a5936,map:wood})
 const plank=(x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),trim);m.position.set(x,y,z);room.add(m)}
 // Two windows on the lane side let in more light.
 for(const z of [1.05,3.75]){
  const pane=new T.Mesh(new T.PlaneGeometry(1.09,1.52).rotateY(-PI/2),sky);pane.position.set(3.94,1.8,z);room.add(pane)
  for(const s of [-1,1]){plank(3.92,1.8,z+s*.58,.09,1.68,.09);plank(3.92,1.8+s*.79,z,.09,.09,1.25)}
  plank(3.92,1.8,z,.05,1.53,.045);for(const y of [1.54,2.06])plank(3.92,y,z,.05,.036,1.1)
  plank(3.86,.98,z,.24,.05,1.38)
 }
 // A panel around the walls, as in front.
 plank(3.92,.35,1.75,.06,.7,8.4);plank(-3.92,.35,1.75,.06,.7,8.4)
 // The alphabet, a string of slates and hooks with the hats of the pupils.
 const abc=new T.Mesh(new T.PlaneGeometry(1.15,.84).rotateY(PI/2),new T.MeshStandardMaterial({map:sheet(768,560,chart),roughness:.95}))
 abc.position.set(-3.925,1.86,1.15);room.add(abc)
 for(const y of [1.43,2.29])k.piece(new T.CylinderGeometry(.018,.018,1.25,10),0x6a4027,-3.91,y,1.15,PI/2)
 k.tube(0x4a3520,[[-3.915,2.29,.6],[-3.93,2.47,1.15],[-3.915,2.29,1.7]],.004)
 k.box(0x6a4027,-3.92,1.72,3.7,.035,.1,2.2)
 for(let i=0;i<7;i++){
  const z=2.8+i*.3
  k.piece(new T.CylinderGeometry(.011,.014,.1,8),0x3e2716,-3.87,1.73,z,0,0,1.35)
  if(i%3===1){
   k.piece(new T.CylinderGeometry(.03,.13,.3,14,3,true).scale(.5,1,1),[0x57452f,0x3b4a52,0x6a3a2c][i%3],-3.85,1.55,z)
   k.box(0x7a5a36,-3.86,1.33,z,.07,.2,.24)
  }else if(i!==5){
   const c=[0x2b2522,0x57452f,0x4a3a2c][i%3]
   k.piece(new T.CylinderGeometry(.135,.14,.012,24),c,-3.84,1.66,z,0,0,1.2);k.piece(new T.CylinderGeometry(.066,.082,.09,18),c,-3.8,1.674,z,0,0,1.2)
  }
 }
 for(const [x,c] of [[-2.9,0x27352f],[-2.35,0x27352f],[2.2,0x27352f],[2.75,0x27352f]]){
  // Slates in wooden frames on the back wall.
  k.box(0x9a7047,x,1.62,5.86,.4,.3,.02);k.box(c,x,1.62,5.846,.34,.24,.014)
  for(let i=0;i<3;i++)k.box(0xd9d8cc,x-.02*i,1.68-i*.055,5.837,.22-.05*i,.008,.003,0,0,.04*sin(x+i*3))
 }
 posy(k,-1.28,.79,-1.3)
 k.build(room)
 // Sun through the front window: a bright patch and a faint shaft.
 const sunny=new T.Group();room.add(sunny)
 const patch=new T.Mesh(new T.PlaneGeometry(1.7,1.9),new T.MeshBasicMaterial({map:sheet(256,256,x=>{
  x.fillStyle='#000';x.fillRect(0,0,256,256);x.filter='blur(5px)';x.fillStyle='#ffd993'
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)x.fillRect(34+i*98,26+j*70,88,60)
 }),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42}))
 patch.rotation.set(-PI/2,0,.28);patch.position.set(1.62,.006,-.25);sunny.add(patch)
 const beam=new T.BufferGeometry(),top=[[1.95,2.4,-2.24],[2.85,2.4,-2.24],[2.85,1.05,-2.24],[1.95,1.05,-2.24]],low=[[.75,.02,.55],[2.1,.02,.9],[2.5,.02,-1],[1.2,.02,-1.3]]
 const xyz=[],rgb=[]
 for(let i=0;i<4;i++){const j=(i+1)%4;for(const [p,b] of [[top[i],1],[top[j],1],[low[j],0],[top[i],1],[low[j],0],[low[i],0]]){xyz.push(...p);rgb.push(.045*b,.035*b,.019*b)}}
 beam.setAttribute('position',new T.Float32BufferAttribute(xyz,3));beam.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 sunny.add(new T.Mesh(beam,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})))
 const flames=[]
 return {evening(){
  sunny.visible=false
  const c=kit()
  // Candles on the desks, the windowsills and by the teacher's books.
  for(const [x,y,z] of [[-1.34,.655,1.56],[1.34,.655,1.56],[-.42,.79,-1.18],[3.83,1.005,1.5],[3.83,1.005,3.4],[2.75,.925,-2.2],[-2.35,.655,2.5],[2.35,.655,2.5]])
   flames.push(flame(room,x,candle(c,x,y,z,.1+.05*sin(x*7)**2),z))
  c.build(room)
 },flicker(t){for(const f of flames)f(t)}}
}

// The corner by the chest: an embroidered cloth with ink, quill and a candle,
// a towel on the wall and drying herbs.
export function writingCorner(room,wood){
 const k=kit(),red='#a8322c'
 const cross=(x,u,v,s)=>{x.fillRect(u,v,s,s)}
 const embroidery=(w,h)=>sheet(w,h,(x)=>{
  x.fillStyle='#f3e9d2';x.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=4){x.fillStyle=i%8?'#d9c8a01c':'#ffffff26';x.fillRect(i,0,2,h)}
  for(let i=0;i<h;i+=4){x.fillStyle=i%8?'#d9c8a01c':'#ffffff26';x.fillRect(0,i,w,2)}
  x.fillStyle=red;const s=6
  // Borders of stitched diamonds, then a heart between two birds.
  const rows=['0010000','0111000','1101100','0111000','0010000']
  for(const v of [18,h-48])for(let u=14;u<w-44;u+=48)rows.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')cross(x,u+i*s,v+j*s,s-1)}))
  for(const v of [10,54,h-60,h-14])x.fillRect(10,v,w-20,3)
  const heart=['01100110','11111111','11111111','11111111','01111110','00111100','00011000']
  const bird=['0001100000','0011110000','1111110001','0011111011','0001111110','0000111100','0000100100']
  const put=(p,u,v,flip,z=9)=>p.forEach((r,j)=>[...r].forEach((b,i)=>{if(b==='1')cross(x,u+(flip?r.length-1-i:i)*z,v+j*z,z-1)}))
  put(heart,w/2-36,h/2-30);put(bird,w/2-150,h/2-28,true);x.fillStyle='#2f4c78';put(bird,w/2+60,h/2-28,false)
 })
 const cloth=(map)=>new T.MeshStandardMaterial({map,roughness:.95,side:T.DoubleSide})
 // Towel hanging from a turned rail on the wall above the chest.
 const g=new T.PlaneGeometry(.98,.62,28,10),p=g.attributes.position
 for(let i=0;i<p.count;i++){const u=p.getX(i),v=.31-p.getY(i);p.setXYZ(i,u*(1-.05*v),p.getY(i)-.03*(1-(u/.49)**2)*(1-v),.014*sin(u*26+1)*(.3+v))}
 g.computeVertexNormals()
 const towel=new T.Mesh(g,cloth(embroidery(768,486)));towel.position.set(3.335,1.66,2.18);towel.rotation.y=-PI/2;room.add(towel)
 k.piece(new T.CylinderGeometry(.015,.015,1.16,10),0x6a4027,3.325,1.975,2.18,PI/2)
 for(const z of [1.6,2.76])k.ball(0x6a4027,3.325,1.975,z,.026)
 // Herbs and an old palm branch hang on both sides.
 for(const [z,c] of [[1.42,0x7d8a4a],[2.76,0x8f8a52]])for(let i=0;i<13;i++){
  const a=i*2.4,r=.055*Math.sqrt(i/13)
  k.tube(c,[[3.32,1.95,z],[3.31+r*.3*cos(a),1.8,z+r*.5*sin(a)],[3.3+r*cos(a)*.6,1.6-.03*(i%4),z+1.5*r*sin(a)]],.003)
  k.ball(i%3?0x9aa35e:0xb99ac0,3.3+r*cos(a)*.6,1.6-.03*(i%4),z+1.5*r*sin(a),.012,.02,.012)
 }
 // Runner across the free end of the lid, falling over the front edge.
 const run=new T.PlaneGeometry(1,.44,40,8).rotateX(-PI/2),q=run.attributes.position
 for(let i=0;i<q.count;i++){
  const u=q.getX(i)+.5,w=q.getZ(i),flat=.69,over=Math.max(0,u-flat)
  const x=3.31-Math.min(u,flat),drop=over?over+.004*sin(w*30):0
  q.setXYZ(i,x-(over?.012+.012*sin(w*24)*over*4:0),.692-drop,2.45+w)
 }
 run.computeVertexNormals()
 const runner=new T.Mesh(run,cloth(embroidery(768,338)));room.add(runner)
 // Ink, quill, sand, paper and a candle.
 k.turned(0x26343a,3.13,.694,2.36,[[0,0],[.036,0],[.04,.012],[.036,.045],[.02,.055],[.021,.068],[.014,.068],[.013,.05]])
 k.tube(0xb58a4d,[[3.13,.75,2.36],[3.11,.86,2.4],[3.07,.97,2.46]],.0022)
 k.piece(new T.SphereGeometry(1,10,8).scale(.013,.085,.003),0xfff4dd,3.09,.915,2.43,.45,0,.3)
 for(let i=0;i<6;i++)k.box(i%2?0xf6e8c6:0xefdcb2,2.86+.004*i,.697+.0035*i,2.44+.005*sin(i*4),.14,.003,.1,0,.12*sin(i*2.3))
 for(let i=0;i<4;i++)k.box(0x5a4030,2.86+.018-.006*i,.7185,2.415+i*.016,.09-.02*(i%2),.0008,.0025)
 candle(k,3.12,.693,2.56,.12)
 k.build(room)
}
