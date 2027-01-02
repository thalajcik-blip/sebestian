// "Cesta po přikrývce": a painted map unfolds from the book. Verunka holds it up
// in front of her, the left hand on its edge and a straw in the right one. The
// player leads the tip of the straw and a small paper girl on a crutch follows it
// from place to place. On a bad day the straw trembles and the girl sits down now
// and then. Waiting is all it takes, rest is no mistake.
// The five places are paintings: faded brown on the map, in colour once she has
// been there.
import * as T from 'three'
import {level,inside} from './borkov-room.js'
import {touch as spotOn} from './borkov-palms.js'
import {pictureMap,picturesReady} from './pictures.js'

const {sin,cos,PI,min,max,hypot,abs}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils,V=T.Vector3
const bz=inside.bed[1],size=.52
// On the sheet x runs to the east (her right), y to the north and z to her eyes,
// in metres from its middle. The paper bows a little between her hands.
const place=(u,v)=>[(u-.5)*size,(v-.5)*size]
const bow=(u,v)=>.004*sin(u*24+v*12)*(2*u-1)**8-.016*cos(PI*(u-.5))-.02*smoothstep(abs(u-.5),.28,.5)*smoothstep(v,.62,1)+.0012*sin(u*23)*sin(v*19)
// Held up, or laid on her knees while nobody plays: middle and slope of the sheet.
const aloft={at:new V(-1.9,level+.995,bz),lean:1.13},laid={at:new V(-1.68,level+.755,bz),lean:.1}
// The painted mountains slow the walk down: their height, for a map 86 cm wide.
const relief=(u,v)=>.16*Math.exp(-(((abs(u-.5)-.118)/.09)**2))*(1-smoothstep(v,.46,.6))
// `art` is the middle of a painting, `wide` its width and height on the map. The
// dot `at` lies on the painting, `by` is where the paper girl steps aside then, so
// that she does not stand in front of it.
export const stops=[
 {id:'nazaret',name:'Nazaret',at:[.337,.846],by:[.492,.838],art:[.345,.888],wide:[.225,.126],text:'Tady mu maminka prala košile. Taky asi reptala.',voice:['map',.6,4.2,6.4],more:'Třicet let tu bydlel a nikdo si ničeho nevšiml. Říkali mu: ten od tesaře.',moreVoice:['map-2',0,5.9,3.9]},
 {id:'betlem',name:'Betlém',at:[.512,.112],by:[.622,.1],art:[.5,.18],wide:[.19,.1738],text:'Narodil se ve chlévě. Takže vlastně jako u nás.',voice:['map',4.25,7.95,3.2],more:'Nikdo je nechtěl pustit dovnitř. A první přišli pastýři, v noci a rovnou od ovcí.',moreVoice:['map-2',6.02,12.2,3.1]},
 {id:'jordan',name:'Jordán',at:[.862,.336],by:[.765,.335],art:[.888,.365],wide:[.16,.1072],text:'Voda teče, i když se na ni nikdo nedívá.',voice:['map',8.1,11.2,3.6],more:'Tady se dal pokřtít. Stoupl si do řady jako všichni ostatní.',moreVoice:['map-2',12.4,16.5,5.6]},
 {id:'jezero',name:'Genezaretské jezero',at:[.744,.812],by:[.68,.79],art:[.825,.845],wide:[.19,.1667],text:'„A tu se na jezeře strhla veliká bouře. Vlny se valily do lodičky…“',voice:['map',14.02,19.3,2.3]},
 {id:'jeruzalem',name:'Jeruzalém',at:[.5,.372],by:[.5,.49],art:[.5,.4],wide:[.19,.1349],text:'Tady to bolelo nejvíc.',voice:['map',19.58,21.3,9.5],more:'Ale tady to neskončilo.',moreVoice:['map',21.5,23.2,9.5]}
]
const sore=['map',11.36,13.85,7.5]
// The chime of a stop rings first, then she speaks.
const chime=.5,said=s=>chime+s.voice[2]-s.voice[1]+.2
// The second sentence follows at once, only in Jerusalem after a long silence.
// Without a recording it stays as long as it takes to read.
const gap=s=>s.id==='jeruzalem'?1.9:.35,further=s=>s.moreVoice?s.moreVoice[2]-s.moreVoice[1]+1.7:1.4+s.more.split(' ').length/2.4
const start=[.1,.45],ink='#4a3322'
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
let seed=1864;const rand=()=>(seed=seed*16807%2147483647)/2147483647
const river=[[.79,.74],[.76,.66],[.8,.58],[.77,.5],[.81,.42],[.78,.34],[.8,.27]]

const path=(c,pts,close)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()}
// A painting faded to brown ink on the paper of the map.
function faded(image){
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0)
 const data=g.getImageData(0,0,c.width,c.height),d=data.data
 for(let i=0;i<d.length;i+=4){const f=min(1,.12+(1-(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255)*.95);d[i]=lerp(238,74,f);d[i+1]=lerp(221,51,f);d[i+2]=lerp(182,34,f)}
 g.putImageData(data,0,0);return c
}
const chart=(c,W,paintings)=>{
 const p=(u,v)=>[u*W,(1-v)*W]
 c.fillStyle='#e9d6ab';c.fillRect(0,0,W,W)
 for(let i=0;i<900;i++){const x=rand()*W,y=rand()*W,r=4+38*rand();c.globalAlpha=.03+.035*rand();c.fillStyle=rand()<.5?'#b58d50':'#fff3d2';c.beginPath();c.ellipse(x,y,r,r*(.5+.5*rand()),rand()*3,0,7);c.fill()}
 c.globalAlpha=1
 // The sea in the west with its shaded shore.
 const shore=[[.3,1.02],[.27,.93],[.2,.86],[.22,.76],[.25,.66],[.2,.55],[.2,.42],[.16,.3],[.15,.17],[.09,.08],[.07,-.02]].map(q=>p(...q))
 const coast=()=>{c.beginPath();c.moveTo(-40,-40);c.lineTo(...shore[0]);for(let i=1;i<shore.length-1;i++){const [x,y]=shore[i],[a,b]=shore[i+1];c.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2)}c.lineTo(-40,W+40);c.closePath()}
 coast();c.fillStyle='#8fb0b4';c.fill();c.save();coast();c.clip();for(const [w,a] of [[60,.12],[34,.16],[14,.3]]){c.strokeStyle='#3f6f7c';c.globalAlpha=a;c.lineWidth=w;coast();c.stroke()}
 c.globalAlpha=.4;c.lineWidth=2;c.strokeStyle='#40656e';for(let i=0;i<26;i++){const x=rand()*W*.2,y=rand()*W;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+9,y-8,x+18,y);c.quadraticCurveTo(x+27,y+8,x+36,y);c.stroke()}c.restore()
 c.globalAlpha=1;c.strokeStyle=ink;c.lineWidth=3;coast();c.stroke()
 // Fields and groves washed over the plain.
 for(const [u,v,a,b,col] of [[.38,.9,.13,.06,'#a3ad62'],[.5,.8,.1,.07,'#b3b269'],[.62,.93,.12,.05,'#9fac63'],[.93,.6,.07,.16,'#c9a85f'],[.32,.38,.07,.12,'#b9b268'],[.9,.1,.1,.09,'#cda864'],[.31,.06,.12,.05,'#b7ab62']]){const [x,y]=p(u,v),g=c.createRadialGradient(0,0,0,0,0,1);c.save();c.translate(x,y);c.scale(a*W,b*W);g.addColorStop(0,col+'c0');g.addColorStop(.7,col+'70');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 // Two ranges of hills, the far ones first.
 for(let i=0;i<13;i++)for(const s of [-1,1]){
  const v=.505-.04*i+.008*rand(),u=.5+s*(.118+.02*(i%2?1:-1)+.008*(rand()-.5)),[x,y]=p(u,v),h=34+20*rand(),w=25+9*rand()
  c.fillStyle='#d8bd86';c.beginPath();c.moveTo(x-w,y+8);c.quadraticCurveTo(x-w*.4,y-h*.5,x,y-h);c.quadraticCurveTo(x+w*.5,y-h*.4,x+w,y+8);c.closePath();c.fill()
  c.globalAlpha=.5;c.fillStyle='#8c6a44';c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x+w*.5,y-h*.4,x+w,y+8);c.lineTo(x+w*.12,y+6);c.closePath();c.fill();c.globalAlpha=1
  c.strokeStyle=ink;c.lineWidth=2.2;c.beginPath();c.moveTo(x-w,y+8);c.quadraticCurveTo(x-w*.4,y-h*.5,x,y-h);c.quadraticCurveTo(x+w*.5,y-h*.4,x+w,y+8);c.stroke()
 }
 // Lake, river and the salt sea.
 const water=(u,v,a,b)=>{const [x,y]=p(u,v);c.beginPath();for(let i=0;i<=30;i++){const t=i/30*2*PI,k=1+.09*sin(t*3+u*9)+.05*sin(t*7);c.lineTo(x+a*W*k*cos(t),y+b*W*k*sin(t))}c.closePath();c.fillStyle='#7ea6b2';c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke()}
 c.strokeStyle=ink;c.lineWidth=13;c.lineJoin=c.lineCap='round';const flow=()=>{c.beginPath();river.forEach(([u,v],i)=>{const q=p(u,v);if(!i)return c.moveTo(...q);const b=p(...river[min(i+1,river.length-1)]);c.quadraticCurveTo(...q,(q[0]+b[0])/2,(q[1]+b[1])/2)});c.stroke()};flow();c.strokeStyle='#7ea6b2';c.lineWidth=8;flow()
 water(.81,.85,.085,.105);water(.8,.17,.05,.1)
 // The ship that brought her.
 {const [x,y]=p(...start);c.save();c.translate(x-46,y-58);c.strokeStyle=ink;c.lineWidth=3;c.fillStyle='#a87948';c.beginPath();c.moveTo(2,52);c.lineTo(78,52);c.quadraticCurveTo(70,74,56,74);c.lineTo(22,74);c.quadraticCurveTo(8,70,2,52);c.fill();c.stroke();path(c,[[40,52],[40,2]]);c.stroke();c.fillStyle='#f6ecd0';for(const s of [-1,1]){c.beginPath();c.moveTo(40+s*3,6);c.quadraticCurveTo(40+s*30,26,40+s*30,46);c.lineTo(40+s*3,46);c.closePath();c.fill();c.stroke()}c.restore()}
 // The five places before she comes to them, their names and a border.
 for(const [i,s] of stops.entries()){
  const [x,y]=p(...s.art),[w,h]=s.wide.map(q=>q*W),image=paintings[i].image
  if(image)c.drawImage(faded(image),x-w/2,y-h/2,w,h)
  const [a,b]=p(...s.at);c.fillStyle='#9c2f24';c.beginPath();c.arc(a,b,9,0,7);c.fill();c.strokeStyle='#f7ecd0';c.lineWidth=3;c.stroke()
  c.font=`italic 600 ${s.id==='jeruzalem'?40:35}px Georgia,serif`;c.textAlign='center';c.lineWidth=6;c.strokeStyle='#efe0bb';const words=s.id==='jezero'?['Genezaretské','jezero']:[s.name]
  words.forEach((t,i)=>{const [tx,ty]=[x,y+h*.5+30+i*33];c.strokeText(t,tx,ty);c.fillStyle='#3b2517';c.fillText(t,tx,ty)})
 }
 c.strokeStyle='#8a3a28';c.lineWidth=7;c.strokeRect(14,14,W-28,W-28);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(25,25,W-50,W-50)
 // Dirt along the folds and deckled edges.
 for(let i=0;i<4;i++){
  c.save();c.translate(W/2,W/2);c.rotate(i*PI/2);c.translate(-W/2,-W/2)
  const g=c.createLinearGradient(0,0,0,W*.07)
  g.addColorStop(0,'#80512380');g.addColorStop(1,'#b7832c00')
  c.fillStyle=g;c.fillRect(0,0,W,W*.07)
  for(let j=0;j<90;j++){c.fillStyle='#77492522';c.fillRect((j*91.81%100)*W/100,4+12*sin(j*14),8,12)}
  c.restore()
 }
 // Creases of a sheet that was folded into a book.
 for(const f of [.25,.5,.75])for(const [a,b] of [[1,0],[0,1]]){const g=a?c.createLinearGradient(f*W-9,0,f*W+9,0):c.createLinearGradient(0,f*W-9,0,f*W+9);g.addColorStop(0,'#6b4c2a00');g.addColorStop(.5,'#6b4c2a42');g.addColorStop(.52,'#fff6dc52');g.addColorStop(1,'#fff6dc00');c.fillStyle=g;a?c.fillRect(f*W-9,0,18,W):c.fillRect(0,f*W-9,W,18)}
}
// The paper girl: two steps and a rest on the ground, with a white edge.
const paper=()=>canvas(768,320,c=>{
 const figure=k=>{
  const line=(color,w,...q)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,q);c.stroke()},body=edge=>{
   const e=edge?15:0,col=v=>edge?'#fbf3dc':v,sit=k===2,y=sit?74:0
   line(col('#6b4a2c'),7+e,...sit?[[196,300],[60,284]]:[[176-8*k,96],[196+10*k,300]]);if(!sit)line(col('#6b4a2c'),8+e,[160-8*k,98],[190-8*k,93])
   if(sit)line(col('#d9a27e'),17+e,[150,268],[204,282],[222,274]);else{line(col('#d9a27e'),14+e,[116,244],[k?132:104,298],[k?146:118,300]);line(col('#d9a27e'),14+e,[138,244],[k?122:146,k?290:298],[k?134:160,k?294:300])}
   c.fillStyle=c.strokeStyle=col('#4d5f78');c.lineWidth=e+2;path(c,sit?[[96,212],[150,212],[196,262],[188,292],[84,292]]:[[100,152],[148,152],[172,262],[82,262]],true);c.fill();c.stroke()
   c.fillStyle=c.strokeStyle=col('#8c5a4c');path(c,[[94,92+y],[152,92+y],[162,150+y],[126,168+y],[88,150+y]],true);c.fill();c.stroke()
   line(col('#8c5a4c'),20+e,[146,106+y],...sit?[[160,206],[176,236]]:[[162,128],[172-6*k,112]])
   c.fillStyle=c.strokeStyle=col('#e8b592');c.beginPath();c.ellipse(130,58+y,27,31,0,0,7);c.fill();c.stroke()
   c.fillStyle=c.strokeStyle=col('#7d4c26');c.beginPath();c.moveTo(154,36+y);c.quadraticCurveTo(120,12+y,98,42+y);c.quadraticCurveTo(88,80+y,104,96+y);c.quadraticCurveTo(112,66+y,124,48+y);c.closePath();c.fill();c.stroke();line(col('#7d4c26'),13+e,[102,84+y],[92,128+y])
   if(!edge){c.fillStyle='#3a2415';c.beginPath();c.arc(142,56+y,3.4,0,7);c.fill();line('#a8533f',3,[139,72+y],[148,70+y]);line('#c23a34',7,[90,120+y],[96,126+y])}
  }
  body(true);body(false)
 }
 for(let k=0;k<3;k++){c.save();c.translate(k*256,6);figure(k);c.restore()}
})

export function journey({scene,cam,room,girl,audio,voice,touch,hint,area}){
 const root=new T.Group();root.visible=false;scene.add(root)
 const paintings=stops.map(s=>pictureMap('journal-art/borkov-map-'+s.id+'.webp',8))
 const drawn=canvas(1024,1024,()=>{}),n=40,sheet=new T.PlaneGeometry(1,1,n,n),p=sheet.attributes.position
 // The game waits for the paintings, so the map is whole before anybody sees it.
 picturesReady().then(()=>{const c=drawn.image;chart(c.getContext('2d'),c.width,paintings);drawn.needsUpdate=true})
 const map=new T.Mesh(sheet,new T.MeshStandardMaterial({map:drawn,roughness:.95,side:T.DoubleSide,emissive:0xffffff,emissiveMap:drawn,emissiveIntensity:.16}));map.receiveShadow=true;let open=1;map.frustumCulled=false;root.add(map)
 // Unfolds from the middle, f from 0 to 1, with its creases still high.
 function unfold(f){
  for(let i=0;i<p.count;i++){
   const u=(i%(n+1))/n,v=1-(i/(n+1)|0)/n,k=lerp(.2,1,f),crease=abs(((u*4)%2)-1)+abs(((v*4)%2)-1)
   p.setXYZ(i,(u-.5)*size*k,(v-.5)*size*k,bow(u,v)*f+(1-f)*.035*(crease-1))
  }
  open=f
  p.needsUpdate=true;sheet.computeVertexNormals()
 }
 unfold(1)
 // A patch that lies on the map, for the colours and the marks.
 function patch(u,v,w,material,lift=.002,h=w){
  const g=new T.PlaneGeometry(1,1,10,10),q=g.attributes.position;for(let i=0;i<q.count;i++){const U=u+q.getX(i)*w,W=v+q.getY(i)*h,[x,y]=place(U,W);q.setXYZ(i,x,y,bow(U,W)+lift)}
  g.computeVertexNormals();const o=new T.Mesh(g,material);o.renderOrder=2;root.add(o);return o
 }
 const seen=stops.map((s,i)=>patch(...s.art,s.wide[0],new T.MeshStandardMaterial({map:paintings[i],emissive:0xffffff,emissiveMap:paintings[i],emissiveIntensity:.16,transparent:true,opacity:0,depthWrite:false,roughness:.95}),.002,s.wide[1]))
 const halo=canvas(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(64,64,50,0,7);c.stroke();c.globalAlpha=.35;c.lineWidth=20;c.stroke()})
 const rings=stops.map(s=>{const o=patch(...s.at,.1,new T.MeshBasicMaterial({map:halo,color:0xb8402c,transparent:true,depthWrite:false}),.003);o.visible=false;return o})
 // Footprints of the way she has come.
 const trail=new T.InstancedMesh(new T.CircleGeometry(.0028,8),new T.MeshBasicMaterial({color:0x7a3524,transparent:true,opacity:.8,depthWrite:false}),260),m=new T.Object3D();trail.frustumCulled=false;trail.count=0;trail.renderOrder=3;root.add(trail)
 // Blue dots show the distance still to walk. Red footprints stay behind.
 const guide=new T.InstancedMesh(trail.geometry,new T.MeshBasicMaterial({color:0x274876,transparent:true,opacity:.8,depthWrite:false}),40)
 guide.count=0;guide.frustumCulled=false;guide.renderOrder=3;root.add(guide)
 function drawGuide(){
  const dx=goal[0]-at[0],dy=goal[1]-at[1],distance=hypot(dx,dy)
  guide.count=0
  for(let d=.04;d<distance-.035;d+=.036){
   const u=goal[0]-dx*d/distance,v=goal[1]-dy*d/distance
   m.position.set(...place(u,v),bow(u,v)+.0035);m.updateMatrix();guide.setMatrixAt(guide.count++,m.matrix)
  }
  if(guide.count)guide.instanceMatrix.needsUpdate=true
 }
 const cut=paper();cut.repeat.set(1/3,1)
 const tall=.088,pupil=new T.Mesh(new T.PlaneGeometry(tall*.8,tall).translate(0,tall*.47,0),new T.MeshStandardMaterial({map:cut,alphaTest:.5,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:cut,emissiveIntensity:.32}));pupil.frustumCulled=false;root.add(pupil)
 const shade=patch(0,0,.05,new T.MeshBasicMaterial({map:canvas(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'#1a0f06b0');g.addColorStop(1,'#1a0f0600');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}),0);shade.geometry=new T.PlaneGeometry(.059,.026)
 // A straw from the floor, seven and twenty centimetres of it.
 const reed=.29,straw=new T.Mesh(new T.CylinderGeometry(.0026,.0013,reed,7).translate(0,reed/2,0),new T.MeshStandardMaterial({color:0xd8b458,roughness:.75,emissive:0x5a4212,emissiveIntensity:.5}));straw.frustumCulled=false;scene.add(straw)
 const spot=patch(0,0,.05,new T.MeshBasicMaterial({map:halo,color:0x2f4f7a,transparent:true,depthWrite:false}),0);spot.geometry=new T.PlaneGeometry(.026,.026);spot.renderOrder=5

 // ---- The walk. goal is the finger on the map.
 const at=[...start],goal=[...start],tip=[...start],keys=new Set(),ray=new T.Raycaster(),mouse=new T.Vector2()
 let next=0,last=5,phase='idle',since=0,stepped=0,walked=0,footprint=0,rest=0,facing=1,pointer=null,spoken=null,heard=null,lead=0,resolve=null,clock=0,rested=false,held=0,wanted=0,grasp=0,sway=0
 const hand=new V(),edge=new V(),nib=new V(),aside=new V(),ray2=new T.Ray(),flip=new T.Matrix4(),Y=new V(0,1,0),east=new V(0,0,1),north=new V(),face=new V(),basis=new T.Matrix4()
 const toRoom=(o,x,y,z)=>root.localToWorld(o.set(x,y,z)),spare=o=>[o.x,o.y-level,o.z]
 // Where the sheet is now. On a bad day it trembles in her hand.
 function stand(){
  const a=lerp(laid.lean,aloft.lean,held),shake=bad()&&phase==='walk'?.0035:.0012
  root.position.lerpVectors(laid.at,aloft.at,held);root.position.y+=held*(.003*sin(clock*1.25)+shake*sin(clock*19)*.4)
  north.set(cos(a),sin(a),0);face.crossVectors(east,north);root.quaternion.setFromRotationMatrix(basis.makeBasis(east,north,face));root.updateMatrixWorld()
 }
 const bad=()=>next===2||next===4
 function find(e){
  const r=area.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mouse,cam)
  root.updateMatrixWorld();ray2.copy(ray.ray).applyMatrix4(flip.copy(root.matrixWorld).invert());const {origin:o,direction:d}=ray2;if(d.z>-.05)return
  // Refine the ray against the bowed sheet, especially near its corners.
  let t=-o.z/d.z
  const uAt=()=>(o.x+d.x*t)/size+.5,vAt=()=>(o.y+d.y*t)/size+.5
  for(let i=0;i<2;i++)t=(bow(clamp(uAt(),0,1),clamp(vAt(),0,1))-o.z)/d.z
  const u=uAt(),v=vAt()
  if(pointer===null&&(u<-.04||u>1.04||v<-.04||v>1.04))return false
  // The illustration, printed name and red seal all lead to the same stop.
  const s=stops[next],[x,y]=s.art,[w,h]=s.wide
  const target=hypot(u-s.at[0],v-s.at[1])<.082||
   (abs(u-x)<w/2+.03&&v<y+h/2+.025&&v>y-h/2-(s.id==='jezero'?.09:.06))
  goal[0]=target?s.at[0]:clamp(u,.03,.97);goal[1]=target?s.at[1]:clamp(v,.03,.97)
  return true
 }
 const down=e=>{
  if(phase!=='walk'||!e.isPrimary||e.button!==0||!find(e))return
  pointer=e.pointerId;area.setPointerCapture?.(pointer)
 }
 const move=e=>{if(phase==='walk'&&pointer===e.pointerId)find(e)}
 // Lifting the finger commits the destination. A second tap can redirect her.
 const up=e=>{if(pointer===e.pointerId)pointer=null}
 const codes={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}
 const press=e=>{if(phase==='walk'&&codes[e.code]){keys.add(e.code);e.preventDefault()}},release=e=>{if(keys.delete(e.code)&&!keys.size&&phase==='walk')aimHere()}
 function aimHere(){goal[0]=at[0];goal[1]=at[1]}
 function clearInput(){keys.clear();pointer=null;aimHere()}
 addEventListener('blur',clearInput)
 area.addEventListener('pointerdown',down);area.addEventListener('pointermove',move);area.addEventListener('pointerup',up);area.addEventListener('pointercancel',up);addEventListener('keydown',press);addEventListener('keyup',release)
 const say=(text,voice,wait=0)=>{audio.voices?.stop();spoken=text;heard=voice;lead=wait;since=0}
 function arrive(){
  phase='stop';clearInput();guide.count=0;const s=stops[next];say(s.text,s.voice,chime);audio.discovery(true);rings[next].visible=false;hint('')
 }
 const destination=()=>stops[next].name+' · '+(next+1)+' / '+stops.length
 function onward(){
  next++
  if(next>=last){phase='idle';hint('');keys.clear();resolve?.();return}
  phase='walk';clearInput();rested=false;rest=0;stepped=0;rings[next].visible=true
  if(next===2)say('Dneska mě prsty moc neposlouchají.',sore);else spoken=null
  hint(destination()+(bad()?' · Když se posadí, stačí počkat.':''))
 }
 // Project the reed onto the bent page, fading before the edge.
 const trace=new T.Mesh(new T.PlaneGeometry(.004,1,1,10),new T.MeshBasicMaterial({transparent:true,opacity:.22,color:0x492c16,depthWrite:false,side:T.DoubleSide}))
 trace.frustumCulled=false;root.add(trace)
 const localHand=new V()
 function projectReed(x,y){
  root.worldToLocal(localHand.copy(fist))
  const dx=localHand.x-x+.012,dy=localHand.y-y-.012,length=max(.001,hypot(dx,dy))
  const p=trace.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const f=(i>>1)/10*min(1,reed/length),w=(i%2-.5)*.004
   const a=clamp(x+dx*f+w*dy/length,-size/2,size/2),b=clamp(y+dy*f-w*dx/length,-size/2,size/2)
   p.setXYZ(i,a,b,bow(a/size+.5,b/size+.5)+.0015)
  }
  p.needsUpdate=true
 }
 // Thumb on the map and the fingers behind it, or the straw between them.
 const pinch=s=>{
  // The hand lies in the plane of the paper where it holds it, `inside` the edge
  // by so much that the palm stays beside it. The edge moves while she unfolds.
  const x=new V(),y=new V(),back=new V(),at=new V(),inside=.021,v=.21
  const on=(o,u)=>{const k=lerp(.2,1,open);return toRoom(o,(u-.5)*size*k,(v-.5)*size*k,bow(u,v)*open)}
  return ()=>{
   const u=.5+s*(.5-inside/size)
   on(at,u);on(x,u-.06*s).sub(at).normalize();y.setFromMatrixColumn(root.matrixWorld,1)
   back.crossVectors(x,y).multiplyScalar(s).normalize()
   return {shape:'sheet',at,along:x.multiplyScalar(.927).addScaledVector(y,.375),back,touch:spotOn.sheet}
  }
 }
 const sideways=[pinch(1),pinch(-1)],way=new V(0,1,0),fist=new V(),forth=new V(),reedGrip=()=>({shape:'quill',at:fist,up:way,along:forth.copy(face).multiplyScalar(.62).addScaledVector(east,-.55).addScaledVector(way,-.5),touch:spotOn.quill})
 let gripped=false
 // The left hand has the edge all the time, the right one leads the straw and
 // takes the other corner while Verunka tells about a place.
 function hold(dt){
  const lead=phase==='walk'?1:0;grasp=damp(grasp,1-lead,5,dt);const shown=held>.6,whole=open>.97
  trace.visible=wanted&&shown&&whole&&grasp<.15
  pupil.visible=shade.visible=whole
  if(gripped&&!(wanted&&held>.25)){gripped=false;girl.grip(0,null);girl.grip(1,null)}
  if(wanted&&held>.25){
   const [x,y]=place(...tip),free=1-grasp
   toRoom(edge,-.5*size+.016,-.12,-.03)
   // Beside the sheet at a stop, below the tip while she leads.
   toRoom(hand,.5*size-.016,-.14,-.03);toRoom(aside,min(x+.07,.31),max(y-.215,-.36),.075);aside.y=max(aside.y,level+.775);hand.lerp(aside,free);hand.addScaledVector(face,.06*sin(PI*free))
   const out=face.toArray(),behind=[-face.x,-face.y,0];girl.carry(spare(hand),spare(edge),[free>.5?[out[0]*.7,.75,.25]:behind,behind]);gripped=true;girl.grip(1,sideways[1]);girl.grip(0,free>.5?reedGrip:sideways[0],.3)
   // The straw points at the map, or hangs from her fingers beside it.
   toRoom(nib,x,y,bow(...tip)+.004);toRoom(aside,.5*size+.09,-.36,.03);nib.lerp(aside,grasp);straw.visible=shown
   way.subVectors(hand,nib).normalize();fist.copy(nib).addScaledVector(way,min(reed-.06,nib.distanceTo(hand)));straw.position.copy(nib);straw.quaternion.setFromUnitVectors(Y,way);stand()
   if(trace.visible)projectReed(x,y)
   spot.position.set(x,y,bow(...tip)+.0045);spot.visible=shown&&free>.6;spot.scale.setScalar(1+.12*sin(clock*5))
  }else straw.visible=spot.visible=false
 }
 const frame={at:new V(),look:new V()},lens=cam.near,clear=()=>{if(cam.near!==lens){cam.near=lens;cam.updateProjectionMatrix()}}
 return {
  root,unfold,stops,spot:(u,v)=>{const [x,y]=place(u,v);return toRoom(new V(),x,y,bow(u,v))},
  // Up in front of her eyes, or on her knees. At once without `slowly`.
  raise(on,slowly=true){wanted=+on;if(!slowly){held=wanted;stand()}},
  get phase(){return phase},get next(){return next},at,goal,
  show(on){root.visible=on;straw.visible=false;if(!on){clearInput();clear()}},
  // The way from the stop number `from` before the stop number `to`.
  start(from,to,done){
   next=from;last=to;resolve=done;phase='walk';rest=stepped=walked=footprint=0;clearInput();rested=false;clock=0;spoken=null
   const [u,v]=from?stops[from-1].by:start;at[0]=goal[0]=tip[0]=u;at[1]=goal[1]=tip[1]=v
   if(!from)trail.count=0
   seen.forEach((o,i)=>o.material.opacity=i<from?1:0);rings.forEach((o,i)=>o.visible=i===from)
   if(!from)say('Povedu ji stéblem. Nejdřív do Nazareta.',['games-verunka',.07,2.8,1.8],.5)
   hint(from?destination():touch?'Ťukni na Nazaret nebo táhni prstem.':'Klikni na Nazaret nebo použij šipky.');wanted=1
  },
  stop(){phase='idle';clear();clearInput();guide.count=0;hint('')},
  // A long silence after the first words about Jerusalem.
  cue(){const s=stops[min(next,4)],pause=phase==='stop'&&s.more&&spoken===s.text&&since>said(s);return spoken&&!pause&&since>=lead?[0,'Verunka',spoken,heard]:undefined},
  skip(){if(phase==='stop'){audio.voices?.stop();since=99;return}if(phase==='walk'){at[0]=stops[next].at[0];at[1]=stops[next].at[1];arrive()}},
  view(){
   // Before her eyes. At a stop the camera bends down to its picture.
   // It stays there while she tells more about the place.
   const s0=stops[min(next,4)],more=!!s0.more&&spoken===s0.more,left=more?further(s0)-1:s0.more?99:(spoken?.length??0)*.05+2
   const near=(more?1:smoothstep(phase==='stop'?since:0,.1,1))*(phase==='stop'||spoken?1-smoothstep(since,left,left+1):0),wide=max(Math.tan(cam.fov*PI/360),.29/(.53*cam.aspect)),far=max(.335/wide,.29/(wide*cam.aspect)),s=stops[min(next,4)],[ax,ay]=place(...s.art)
   // On a phone held sideways the camera tilts down, so that the painting stays
   // above the subtitle. Moved lower it would sink into her clothes.
   const h=max(held,.35),low=.085*smoothstep(cam.aspect,1.8,2.1);frame.look.copy(root.position).addScaledVector(east,ax*.8*near).addScaledVector(north,ay*.8*near-.012)
   frame.at.copy(frame.look).addScaledVector(face,far*(1-.34*near)).addScaledVector(Y,.05*(1-near)+.25*(1-h));frame.at.x=max(frame.at.x,-2.8)
   // A tall screen sees wider instead of standing behind her shoulders.
   // The camera stands behind her shoulders, so what is that close is not drawn.
   cam.fov=Math.atan(wide)*360/PI;cam.near=clamp(-2.03-frame.at.x,.19,.5);cam.updateProjectionMatrix();cam.position.copy(frame.at);cam.up.set(0,1,0);cam.lookAt(frame.look.addScaledVector(north,-low*near))
  },
  update(dt){
   if(!root.visible)return
   clock+=dt;since+=dt;held=damp(held,wanted,3.2,dt);if(abs(held-wanted)<.002)held=wanted;stand()
   if(phase==='walk'&&keys.size){let a=0,b=0;for(const k of keys){a+=codes[k][0];b+=codes[k][1]}const l=hypot(a,b)||1;goal[0]=clamp(at[0]+.12*a/l,.03,.97);goal[1]=clamp(at[1]+.12*b/l,.03,.97)}

   const shaky=bad()&&phase==='walk'?.011:.0008
   tip[0]=damp(tip[0],goal[0]+shaky*(sin(clock*23)+sin(clock*37.7)),14,dt);tip[1]=damp(tip[1],goal[1]+shaky*(sin(clock*29+1)+sin(clock*41)),14,dt)
   let going=0
   if(phase==='walk'){
    if(rest>0){
     rest-=dt;if(rest<=0){stepped=0;hint(destination())}
    }else{
     const dx=goal[0]-at[0],dy=goal[1]-at[1],l=hypot(dx,dy)
     if(l>.001){
      const ahead=relief(clamp(at[0]+dx/l*.02,0,1),clamp(at[1]+dy/l*.02,0,1))-relief(...at),climb=max(0,ahead/(.02*.86)),pace=(bad()?.20:.245)*clamp(1-.24*climb,.76,1),go=min(l,pace*dt,l*12*dt)
      at[0]+=dx/l*go;at[1]+=dy/l*go;going=go;walked+=go;stepped+=go;if(abs(dx)>.012)facing=dx>0?1:-1
      footprint+=go
      if(footprint>=.021&&trail.count<260){footprint-=.021;const [x,y]=place(...at);m.position.set(x,y,bow(...at)+.0035);m.updateMatrix();trail.setMatrixAt(trail.count++,m.matrix);trail.instanceMatrix.needsUpdate=true;if(trail.count%4===1)voice.click('needle',.7)}
      if(bad()&&!rested&&stepped>.19&&hypot(at[0]-stops[next].at[0],at[1]-stops[next].at[1])>.1){rested=true;rest=1.35;hint('Chvilku si odpočine a půjde dál.')}
     }
     // Let Verunka finish her introduction even after an immediate tap.
     if(hypot(at[0]-stops[next].at[0],at[1]-stops[next].at[1])<.053){
      if(!spoken||since>=lead+heard[2]-heard[1])arrive()
      else {goal[0]=stops[next].at[0];goal[1]=stops[next].at[1]}
     }
     if(spoken&&since>lead+3.2)spoken=null
    }
   }else if(phase==='stop'){
    const s=stops[next],first=said(s)+.4,dx=s.by[0]-at[0],dy=s.by[1]-at[1],l=hypot(dx,dy)
    if(l>.002){going=min(l,.13*dt);at[0]+=dx/l*going;at[1]+=dy/l*going;walked+=going;facing=l<.02?(s.art[0]<s.by[0]?-1:1):dx<0?-1:1}
    seen[next].material.opacity=smoothstep(since,.3,1.6)
    if(s.more&&spoken===s.text&&since>said(s)+gap(s))say(s.more,s.moreVoice)
    else if(since>(s.more&&spoken===s.more?further(s):s.more?99:first))onward()
   }
   if(phase==='walk')drawGuide()
   rings.forEach((o,i)=>{if(o.visible)o.material.opacity=.55+.4*sin(clock*4)})
   const [x,y]=place(...at),z=bow(...at),stride=walked/.042,step=going>0?Math.floor(stride)%2:0;cut.offset.x=(rest>0?2:step)/3
   // The paper girl leans on the sheet and stands out from it a little.
   pupil.position.set(x,y+(going?.0025*abs(sin(stride*PI)):0),z+.005);pupil.rotation.set(.16,0,going?.05*sin(stride*PI):0);pupil.scale.x=facing;shade.position.set(x,y-.001,z+.004)
   hold(dt)
  }
 }
}
