// "Cesta po přikrývce": a painted map unfolds from the book. Verunka holds it up
// in front of her, the left hand on its edge and a straw in the right one. The
// player leads the tip of the straw and a small paper girl on a crutch follows it
// from place to place. On a bad day the straw trembles and the girl sits down now
// and then. Waiting is all it takes, rest is no mistake.
// The places on the map are drawn here until there are paintings.
import * as T from 'three'
import {level,inside} from './borkov-room.js'
import {touch as spotOn} from './borkov-palms.js'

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
export const stops=[
 {id:'nazaret',name:'Nazaret',at:[.485,.84],art:[.35,.89],text:'Tady mu maminka prala košile. Taky asi reptala.',voice:['map',.6,4.2,6.4]},
 {id:'betlem',name:'Betlém',at:[.5,.13],art:[.262,.17],text:'Narodil se ve chlévě. Takže vlastně jako u nás.',voice:['map',4.25,7.95,3.2]},
 {id:'jordan',name:'Jordán',at:[.79,.42],art:[.895,.33],text:'Voda teče, i když se na ni nikdo nedívá.',voice:['map',8.1,11.2,3.6]},
 {id:'jezero',name:'Genezaretské jezero',at:[.68,.77],art:[.82,.84],text:'„A tu se na jezeře strhla veliká bouře. Vlny se valily do lodičky…“',voice:['map',14.02,19.3,2.3]},
 {id:'jeruzalem',name:'Jeruzalém',at:[.5,.63],art:[.5,.4],text:'Tady to bolelo nejvíc.',voice:['map',19.58,21.3,9.5],more:'Ale tady to neskončilo.',moreVoice:['map',21.5,23.2,9.5]}
]
const sore=['map',11.36,13.85,7.5]
// The chime of a stop rings first, then she speaks.
const chime=.5,said=s=>chime+s.voice[2]-s.voice[1]+.2
const start=[.1,.45],ink='#4a3322'
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
let seed=1864;const rand=()=>(seed=seed*16807%2147483647)/2147483647
const river=[[.79,.74],[.76,.66],[.8,.58],[.77,.5],[.81,.42],[.78,.34],[.8,.27]]

// The five places in a square of 100, first the ink, then the colours.
const path=(c,pts,close)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()}
const wash=(c,color,pts,a=.75)=>{c.save();c.globalAlpha=a;c.fillStyle=color;path(c,pts,true);c.fill();c.globalAlpha=a*.35;c.strokeStyle=color;c.lineWidth=2.4;c.stroke();c.restore()}
const draws={
 nazaret(c,tint){
  if(tint){wash(c,'#d9b98a',[[18,48],[52,48],[52,80],[18,80]]);wash(c,'#b5643c',[[14,49],[56,49],[53,42],[18,42]]);wash(c,'#7f9b4e',[[2,81],[98,80],[94,92],[8,93]],.55);wash(c,'#fff8e6',[[62,50],[71,50],[72,66],[61,66]],1);wash(c,'#7d97b8',[[75,51],[84,51],[86,68],[74,68]],.9);return}
  path(c,[[18,80],[18,48],[52,48],[52,80]]);c.stroke();path(c,[[13,49],[57,49],[53,42],[18,42]],true);c.stroke();c.strokeRect(24,62,9,18);c.strokeRect(39,56,7,8)
  c.beginPath();c.moveTo(56,46);c.quadraticCurveTo(74,54,93,45);c.stroke();path(c,[[93,40],[93,81]]);c.stroke()
  path(c,[[62,50],[59,55],[62,57],[61,66],[72,66],[71,57],[74,54],[71,50]],true);c.stroke();path(c,[[75,51],[73,68],[86,68],[84,50]]);c.stroke()
 },
 betlem(c,tint){
  if(tint){wash(c,'#9a7448',[[14,52],[50,26],[86,52],[80,80],[20,80]],.6);wash(c,'#f2cf62',[[38,68],[62,68],[58,77],[42,77]],1);wash(c,'#ffe28a',[[50,2],[54,10],[62,12],[54,15],[50,24],[46,15],[38,12],[46,10]],1);wash(c,'#a9713f',[[66,60],[82,58],[82,76],[68,76]],.7);return}
  path(c,[[10,54],[50,24],[90,54]]);c.stroke();path(c,[[18,49],[18,80],[82,80],[82,49]]);c.stroke();path(c,[[36,66],[42,78],[58,78],[64,66]]);c.stroke();path(c,[[40,78],[35,84]]);c.stroke();path(c,[[60,78],[65,84]]);c.stroke()
  for(let i=0;i<7;i++){path(c,[[38+i*4,68],[36+i*4.6,63]]);c.stroke()}
  c.beginPath();c.ellipse(50,64,5,3.4,0,0,7);c.stroke();path(c,[[50,2],[53,10],[61,12],[53,14],[50,22],[47,14],[39,12],[47,10]],true);c.stroke()
  c.beginPath();c.ellipse(74,64,6,5,0,0,7);c.stroke();path(c,[[69,60],[65,55]]);c.stroke();path(c,[[78,60],[82,55]]);c.stroke()
 },
 jordan(c,tint){
  if(tint){wash(c,'#6f9fb8',[[30,8],[52,10],[44,34],[62,56],[52,92],[22,92],[34,58],[18,34]],.8);wash(c,'#7f9b4e',[[64,60],[90,54],[94,92],[56,92]],.6);wash(c,'#8fae58',[[2,40],[16,38],[28,60],[16,92],[2,92]],.55);return}
  c.beginPath();c.moveTo(30,8);c.bezierCurveTo(8,34,44,52,22,92);c.stroke();c.beginPath();c.moveTo(52,10);c.bezierCurveTo(32,36,76,56,52,92);c.stroke()
  for(const [x,y] of [[30,28],[34,44],[44,60],[36,76]]){c.beginPath();c.moveTo(x-7,y);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+4,y+3,x+8,y);c.stroke()}
  for(const [x,y] of [[70,88],[76,84],[83,89],[8,80],[13,84]]){path(c,[[x,y],[x+1,y-26]]);c.stroke();c.beginPath();c.ellipse(x+1,y-30,1.7,5,0,0,7);c.fill()}
 },
 jezero(c,tint){
  if(tint){wash(c,'#5d87a6',[[2,62],[18,54],[36,64],[56,54],[76,64],[98,54],[96,92],[4,92]],.85);wash(c,'#96683a',[[24,56],[78,56],[68,72],[34,72]],.8);wash(c,'#efe0bd',[[50,12],[50,50],[78,46]],.95);wash(c,'#66707f',[[4,8],[40,4],[44,16],[8,22]],.6);return}
  path(c,[[22,55],[80,55],[69,72],[34,72]],true);c.stroke();path(c,[[50,55],[50,9]]);c.stroke();c.beginPath();c.moveTo(50,12);c.quadraticCurveTo(76,26,78,47);c.lineTo(50,51);c.stroke()
  c.beginPath();c.arc(33,51,3.4,0,7);c.stroke();c.beginPath();c.moveTo(36,54);c.quadraticCurveTo(42,47,48,54);c.stroke()
  for(const [y,o] of [[70,0],[80,7],[90,2]]){c.beginPath();c.moveTo(2+o,y);for(let x=2+o;x<94;x+=16)c.quadraticCurveTo(x+6,y-8,x+16,y);c.stroke()}
  c.beginPath();c.moveTo(4,18);c.bezierCurveTo(4,6,20,2,24,8);c.bezierCurveTo(36,2,46,10,42,17);c.closePath();c.stroke()
 },
 jeruzalem(c,tint){
  if(tint){wash(c,'#d8bd84',[[8,62],[92,62],[92,86],[8,86]],.8);wash(c,'#e3c06a',[[36,44],[64,44],[62,34],[50,26],[38,34]],.95);wash(c,'#c49a66',[[14,46],[30,46],[30,62],[14,62]],.7);wash(c,'#b9a5a0',[[62,30],[80,16],[98,32],[98,44],[62,44]],.6);return}
  path(c,[[8,86],[8,62],[14,62],[14,58],[20,58],[20,62],[26,62],[26,58],[32,58],[32,62],[38,62],[38,58],[44,58],[44,62],[56,62],[56,58],[62,58],[62,62],[68,62],[68,58],[74,58],[74,62],[80,62],[80,58],[86,58],[86,62],[92,62],[92,86]],true);c.stroke()
  c.beginPath();c.moveTo(43,86);c.lineTo(43,76);c.arc(50,76,7,PI,0);c.lineTo(57,86);c.stroke();c.strokeRect(36,44,28,14);c.beginPath();c.arc(50,44,13,PI,0);c.stroke();path(c,[[50,31],[50,25]]);c.stroke();c.strokeRect(14,46,16,12)
  // Three crosses on the hill outside the walls.
  c.beginPath();c.moveTo(64,44);c.quadraticCurveTo(80,18,98,40);c.stroke();for(const [x,y,h] of [[72,30,12],[80,25,17],[89,30,12]]){path(c,[[x,y],[x,y-h]]);c.stroke();path(c,[[x-3.5,y-h*.72],[x+3.5,y-h*.72]]);c.stroke()}
 }
}
const chart=()=>canvas(1024,1024,(c,W)=>{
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
 // Ink of the five places, their names and a border.
 for(const s of stops){
  const [x,y]=p(...s.art),q=150;c.save();c.translate(x-q/2,y-q/2);c.scale(q/100,q/100);c.strokeStyle=c.fillStyle=ink;c.lineWidth=2;c.lineCap=c.lineJoin='round';if(s.id==='jezero'||s.id==='jordan'){c.globalAlpha=.85;c.fillStyle='#e9d6ab';c.beginPath();c.ellipse(50,50,56,53,0,0,7);c.fill();c.globalAlpha=1;c.fillStyle=ink}draws[s.id](c,false);c.restore()
  const [a,b]=p(...s.at);c.fillStyle='#9c2f24';c.beginPath();c.arc(a,b,9,0,7);c.fill();c.strokeStyle='#f7ecd0';c.lineWidth=3;c.stroke()
  c.font=`italic 600 ${s.id==='jeruzalem'?40:35}px Georgia,serif`;c.textAlign='center';c.lineWidth=6;c.strokeStyle='#efe0bb';const words=s.id==='jezero'?['Genezaretské','jezero']:[s.name]
  words.forEach((t,i)=>{const [tx,ty]=[s.id==='jezero'?x-6:x,y+q*.5+28+i*33];c.strokeText(t,tx,ty);c.fillStyle='#3b2517';c.fillText(t,tx,ty)})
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
})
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
 const drawn=chart(),n=40,sheet=new T.PlaneGeometry(1,1,n,n),p=sheet.attributes.position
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
 function patch(u,v,w,material,lift=.002){
  const g=new T.PlaneGeometry(1,1,10,10),q=g.attributes.position;for(let i=0;i<q.count;i++){const U=u+q.getX(i)*w,W=v+q.getY(i)*w,[x,y]=place(U,W);q.setXYZ(i,x,y,bow(U,W)+lift)}
  g.computeVertexNormals();const o=new T.Mesh(g,material);o.renderOrder=2;root.add(o);return o
 }
 const seen=stops.map(s=>patch(...s.art,.1465,new T.MeshStandardMaterial({map:canvas(192,192,c=>{c.scale(1.92,1.92);draws[s.id](c,true)}),transparent:true,opacity:0,depthWrite:false,roughness:.95})))
 const halo=canvas(128,128,c=>{c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(64,64,50,0,7);c.stroke();c.globalAlpha=.35;c.lineWidth=20;c.stroke()})
 const rings=stops.map(s=>{const o=patch(...s.at,.1,new T.MeshBasicMaterial({map:halo,color:0xb8402c,transparent:true,depthWrite:false}),.003);o.visible=false;return o})
 // Footprints of the way she has come.
 const trail=new T.InstancedMesh(new T.CircleGeometry(.0028,8),new T.MeshBasicMaterial({color:0x7a3524,transparent:true,opacity:.8,depthWrite:false}),260),m=new T.Object3D();trail.frustumCulled=false;trail.count=0;trail.renderOrder=3;root.add(trail)
 const cut=paper();cut.repeat.set(1/3,1)
 const tall=.088,pupil=new T.Mesh(new T.PlaneGeometry(tall*.8,tall).translate(0,tall*.47,0),new T.MeshStandardMaterial({map:cut,alphaTest:.5,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:cut,emissiveIntensity:.32}));pupil.frustumCulled=false;root.add(pupil)
 const shade=patch(0,0,.05,new T.MeshBasicMaterial({map:canvas(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'#1a0f06b0');g.addColorStop(1,'#1a0f0600');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}),0);shade.geometry=new T.PlaneGeometry(.059,.026)
 // A straw from the floor, seven and twenty centimetres of it.
 const reed=.29,straw=new T.Mesh(new T.CylinderGeometry(.0026,.0013,reed,7).translate(0,reed/2,0),new T.MeshStandardMaterial({color:0xd8b458,roughness:.75,emissive:0x5a4212,emissiveIntensity:.5}));straw.frustumCulled=false;scene.add(straw)
 const spot=patch(0,0,.05,new T.MeshBasicMaterial({map:halo,color:0x2f4f7a,transparent:true,depthWrite:false}),0);spot.geometry=new T.PlaneGeometry(.026,.026);spot.renderOrder=5

 // ---- The walk. goal is the finger on the map.
 const at=[...start],goal=[...start],tip=[...start],keys=new Set(),ray=new T.Raycaster(),mouse=new T.Vector2(),hit=new V()
 let next=0,last=5,phase='idle',since=0,stepped=0,walked=0,rest=0,facing=1,holds=false,spoken=null,heard=null,lead=0,resolve=null,clock=0,helped=false,held=0,wanted=0,grasp=0,sway=0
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
  const t=(-.008-o.z)/d.z,u=(o.x+d.x*t)/size+.5,v=(o.y+d.y*t)/size+.5
  goal[0]=clamp(u,.03,.97);goal[1]=clamp(v,.03,.97)
 }
 const down=e=>{if(phase!=='walk')return;holds=true;area.setPointerCapture?.(e.pointerId);find(e)},move=e=>{if(phase==='walk'&&(holds||e.pointerType==='mouse'))find(e)},up=()=>{holds=false;if(touch){goal[0]=at[0];goal[1]=at[1]}}
 const codes={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}
 const press=e=>{if(phase!=='idle'&&codes[e.code]){keys.add(e.code);e.preventDefault()}},release=e=>keys.delete(e.code)
 area.addEventListener('pointerdown',down);area.addEventListener('pointermove',move);area.addEventListener('pointerup',up);area.addEventListener('pointercancel',up);addEventListener('keydown',press);addEventListener('keyup',release)
 const say=(text,voice,wait=0)=>{audio.voices?.stop();spoken=text;heard=voice;lead=wait;since=0}
 function arrive(){
  phase='stop';const s=stops[next];say(s.text,s.voice,chime);audio.discovery(true);rings[next].visible=false;hint('');helped=true
 }
 function onward(){
  next++
  if(next>=last){phase='idle';hint('');keys.clear();resolve?.();return}
  phase='walk';rest=0;stepped=0;goal[0]=at[0];goal[1]=at[1];rings[next].visible=true
  if(next===2)say('Dneska mě prsty moc neposlouchají.',sore);else spoken=null
  hint(next===2?'Zlý den. Když se posadí, stačí počkat.':'')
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
 const frame={at:new V(),look:new V()}
 return {
  root,unfold,stops,spot:(u,v)=>{const [x,y]=place(u,v);return toRoom(new V(),x,y,bow(u,v))},
  // Up in front of her eyes, or on her knees. At once without `slowly`.
  raise(on,slowly=true){wanted=+on;if(!slowly){held=wanted;stand()}},
  get phase(){return phase},get next(){return next},at,goal,
  show(on){root.visible=on;straw.visible=false;if(!on){keys.clear();holds=false}},
  // The way from the stop number `from` before the stop number `to`.
  start(from,to,done){
   next=from;last=to;resolve=done;phase='walk';rest=stepped=walked=0;holds=false;clock=0;spoken=null
   const [u,v]=from?stops[from-1].at:start;at[0]=goal[0]=tip[0]=u;at[1]=goal[1]=tip[1]=v
   if(!from)trail.count=0
   seen.forEach((o,i)=>o.material.opacity=i<from?1:0);rings.forEach((o,i)=>o.visible=i===from)
   hint(from?'':touch?'Veď ji prstem do Nazareta.':'Veď ji myší nebo šipkami do Nazareta.');wanted=1
  },
  stop(){phase='idle';keys.clear();hint('')},
  // A long silence after the first words about Jerusalem.
  cue(){const s=stops[min(next,4)],pause=phase==='stop'&&s.more&&spoken===s.text&&since>said(s);return spoken&&!pause&&since>=lead?[0,'Verunka',spoken,heard]:undefined},
  skip(){if(phase==='stop'){audio.voices?.stop();since=99;return}if(phase==='walk'){at[0]=stops[next].at[0];at[1]=stops[next].at[1];arrive()}},
  view(){
   // Before her eyes. At a stop the camera bends down to its picture.
   const near=smoothstep(phase==='stop'?since:0,.1,1)*(1-smoothstep(since,(spoken?.length??0)*.05+2,(spoken?.length??0)*.05+3)),wide=max(Math.tan(cam.fov*PI/360),.29/(.53*cam.aspect)),far=max(.335/wide,.29/(wide*cam.aspect)),s=stops[min(next,4)],[ax,ay]=place(...s.art)
   const h=max(held,.35);frame.look.copy(root.position).addScaledVector(east,ax*.8*near).addScaledVector(north,ay*.8*near-.012)
   frame.at.copy(frame.look).addScaledVector(face,far*(1-.34*near)).addScaledVector(Y,.05*(1-near)+.25*(1-h));frame.at.x=max(frame.at.x,-2.8)
   // A tall screen sees wider instead of standing behind her shoulders.
   cam.fov=Math.atan(wide)*360/PI;cam.updateProjectionMatrix();cam.position.copy(frame.at);cam.up.set(0,1,0);cam.lookAt(frame.look)
  },
  update(dt){
   if(!root.visible)return
   clock+=dt;since+=dt;held=damp(held,wanted,3.2,dt);if(abs(held-wanted)<.002)held=wanted;stand()
   if(keys.size){let a=0,b=0;for(const k of keys){a+=codes[k][0];b+=codes[k][1]}const l=hypot(a,b)||1;goal[0]=clamp(at[0]+.12*a/l,.03,.97);goal[1]=clamp(at[1]+.12*b/l,.03,.97)}
   else if(touch&&!holds&&phase==='walk'){goal[0]=at[0];goal[1]=at[1]}
   const shaky=bad()&&phase==='walk'?.011:.0008
   tip[0]=damp(tip[0],goal[0]+shaky*(sin(clock*23)+sin(clock*37.7)),14,dt);tip[1]=damp(tip[1],goal[1]+shaky*(sin(clock*29+1)+sin(clock*41)),14,dt)
   let going=0
   if(phase==='walk'){
    if(rest>0){
     rest-=dt;if(rest<=0){stepped=0;hint('')}
    }else{
     const dx=tip[0]-at[0],dy=tip[1]-at[1],l=hypot(dx,dy)
     if(l>.028){
      const ahead=relief(clamp(at[0]+dx/l*.02,0,1),clamp(at[1]+dy/l*.02,0,1))-relief(...at),climb=max(0,ahead/(.02*.86)),pace=(bad()?.105:.15)*clamp(1.1-1.15*climb,.16,1),go=min(l-.02,pace*dt)
      at[0]+=dx/l*go;at[1]+=dy/l*go;going=go;walked+=go;stepped+=go;if(abs(dx)>.012)facing=dx>0?1:-1
      if(walked>(trail.count+1)*.021&&trail.count<260){const [x,y]=place(...at);m.position.set(x,y,bow(...at)+.0035);m.updateMatrix();trail.setMatrixAt(trail.count++,m.matrix);trail.instanceMatrix.needsUpdate=true;if(trail.count%2)voice.click('needle',.7)}
      if(bad()&&stepped>.21&&hypot(at[0]-stops[next].at[0],at[1]-stops[next].at[1])>.1){rest=2.7;hint('Posadila se. Odpočinek není chyba.')}
     }
     if(hypot(at[0]-stops[next].at[0],at[1]-stops[next].at[1])<.042)arrive()
     else if(!helped&&clock>9&&!next)hint('Stéblo jde napřed, ona jde za ním.')
     if(spoken&&since>3.2)spoken=null
    }
   }else if(phase==='stop'){
    const s=stops[next],first=said(s)+.4;seen[next].material.opacity=smoothstep(since,.3,1.6)
    if(s.more&&spoken===s.text&&since>first+1.5)say(s.more,s.moreVoice)
    else if(since>(s.more&&spoken===s.more?3.4:s.more?99:first))onward()
   }
   rings.forEach((o,i)=>{if(o.visible)o.material.opacity=.55+.4*sin(clock*4)})
   const [x,y]=place(...at),z=bow(...at),step=going>0?Math.floor(walked/.024)%2:0;cut.offset.x=(rest>0?2:step)/3
   // The paper girl leans on the sheet and stands out from it a little.
   pupil.position.set(x,y+(going?.0025*abs(sin(walked/.024*PI)):0),z+.005);pupil.rotation.set(.16,0,going?.05*sin(walked/.024*PI):0);pupil.scale.x=facing;shade.position.set(x,y-.001,z+.004)
   hold(dt)
  }
 }
}
