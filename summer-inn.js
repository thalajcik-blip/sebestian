// The low smoky room of the tavern. It stands high above the village and is
// visible only during the scene with Jakub.
import {pictureMap} from './pictures.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {kit} from './spring-props.js'

const {sin,cos,PI}=Math
export const level=70
const top=.77,low=2.3
// Centre of each table. Jakub sits alone behind the last one.
const tables=[[-2.25,.4],[2.2,1.75],[2.35,-1]]
export const jakubSeat=[2.35,-1.64,0],jakubUp=[1.45,-1.35,.9]
export const elderSeats=[[-2.55,-.24,.1],[-1.95,1.04,PI-.1],[2.3,1.11,.1]]
export const keeperAt=[-.15,-2.05,0]
// Height of the top of the counter above the floor.
export const counter=.985

function debts(){
 const c=document.createElement('canvas');c.width=512;c.height=640
 const b=c.getContext('2d')
 b.fillStyle='#22261f';b.fillRect(0,0,512,640)
 for(let i=0;i<40;i++){b.fillStyle='#e8e0cc08';b.fillRect((i*137)%512,(i*211)%640,150,26)}
 b.fillStyle=b.strokeStyle='#efe8d6';b.globalAlpha=.86;b.textAlign='center'
 b.font='italic 62px Georgia';b.fillText('Dluhy',256,82)
 b.lineWidth=3;b.beginPath();b.moveTo(130,103);b.lineTo(380,99);b.stroke()
 b.textAlign='left';b.font='italic 43px Georgia'
 ;[['Jakub',18],['Matouš',7],['Vincenc',11],['Kašpar',4],['Tomek',9]].forEach(([name,n],row)=>{
  const y=180+row*92
  b.fillText(name,34,y)
  // Every fifth stroke crosses the four before it.
  b.lineWidth=4
  for(let i=0;i<n;i++){
   const g=Math.floor(i/5),x=210+(g%4)*70+(i%5)*12
   b.beginPath()
   if(i%5===4){b.moveTo(x-58,y+2);b.lineTo(x+2,y-32)}
   else{b.moveTo(x+2*sin(i*3),y+4);b.lineTo(x+2*sin(i*5),y-34)}
   b.stroke()
  }
 })
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}

// A forged sconce on its wall: a tin plate that throws the light back, a curled
// arm and a pan with a tallow candle. The wall is at z=0.
function sconce(){
 const k=kit(),iron=0x2f2a25,tin=0x8d8271
 k.piece(new T.CylinderGeometry(.075,.075,.008,24).scale(1,1,1.45),tin,0,.12,.008,PI/2)
 k.piece(new T.TorusGeometry(.075,.006,6,28).scale(1,1.45,1),iron,0,.12,.012)
 k.box(iron,0,-.03,.008,.034,.2,.012)
 for(const y of [.045,-.105])k.ball(iron,0,y,.016,.009,.009,.006)
 // The arm runs down from the wall and curls up under the pan.
 const arm=new T.CatmullRomCurve3([[0,-.06,.012],[0,-.1,.05],[0,-.085,.11],[0,-.035,.135],[0,.012,.135]].map(p=>new T.Vector3(...p)))
 k.piece(new T.TubeGeometry(arm,18,.0075,7),iron)
 const curl=new T.CatmullRomCurve3([[0,-.097,.06],[0,-.055,.075],[0,-.04,.05],[0,-.06,.04],[0,-.068,.052]].map(p=>new T.Vector3(...p)))
 k.piece(new T.TubeGeometry(curl,16,.005,6),iron)
 k.piece(new T.CylinderGeometry(.052,.03,.018,18),iron,0,.02,.135)
 k.piece(new T.TorusGeometry(.052,.004,6,20),iron,0,.03,.135,PI/2)
 k.piece(new T.CylinderGeometry(.021,.019,.035,12),iron,0,.044,.135)
 k.piece(new T.CylinderGeometry(.0145,.016,.095,12),0xeadfbe,0,.09,.135)
 // Tallow that ran down the side.
 for(const [x,z,h] of [[.014,.14,.045],[-.01,.146,.06],[-.006,.122,.035]])k.ball(0xeadfbe,x,.135-h/2,z,.004,h/2,.004)
 return k.build(new T.Group()).geometry
}

// The glow of a candle on the plaster behind it. Only two real lights may
// shine in the room, see shine() in summer-evening.js.
function glare(){
 const c=document.createElement('canvas');c.width=c.height=128
 const b=c.getContext('2d'),g=b.createRadialGradient(64,70,2,64,64,64)
 g.addColorStop(0,'#ffb861a8');g.addColorStop(.25,'#ff9f4a55');g.addColorStop(.6,'#ff8f3a18');g.addColorStop(1,'#ff8f3a00')
 b.fillStyle=g;b.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return {shape:new T.PlaneGeometry(1.5,1.5),paint:new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})}
}

// What people use here: jugs and bread on the tables, a tiled stove with its
// bench, hats on pegs, onions on the beam and two saints painted on glass.
function furnish(k,plank,root){
 const clay=0x8f5430,glaze=0x3f5a33,cream=0xd8c79f
 const turned=(c,x,y,z,points)=>k.piece(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),20),c,x,y,z)
 function jug(x,z,c,s=1,y=top,turn=0){
  turned(c,x,y,z,[[0,0],[.05,0],[.075,.05],[.078,.1],[.055,.165],[.044,.19],[.054,.215],[.048,.215],[.038,.19]].map(p=>p.map(v=>v*s)))
  k.piece(new T.TorusGeometry(.045*s,.0085*s,7,16,PI*1.1),c,x+.066*s*cos(turn),y+.125*s,z-.066*s*sin(turn),0,turn,0)
  k.piece(new T.CylinderGeometry(.0795*s,.0785*s,.014*s,20,1,true),cream,x,y+.088*s,z)
 }
 function loaf(x,z,a){
  k.piece(new T.CylinderGeometry(.15,.15,.018,24),0x9a6f42,x,top+.009,z)
  k.piece(new T.SphereGeometry(1,20,12).scale(.112,.062,.1),0x8a5428,x,top+.058,z,0,a)
  for(let i=-1;i<=1;i++)k.piece(new T.SphereGeometry(1,8,6).scale(.045,.006,.007),0xd9b27a,x+.045*i*cos(a),top+.117-.012*i*i,z-.045*i*sin(a),0,a+1.2)
  // A cut slice and the knife.
  k.piece(new T.CylinderGeometry(.052,.052,.014,18).scale(1,1,.72),0xd9bd8c,x+.02,top+.026,z+.122,.1,a)
  k.box(0xb8b3a6,x+.17,top+.006,z+.05,.016,.003,.13,0,.25);k.box(0x4b2f1b,x+.19,top+.009,z+.14,.019,.014,.09,0,.25)
 }
 function plate(x,z){turned(clay,x,top,z,[[0,.004],[.05,.004],[.086,.02],[.09,.017],[.05,0]]);k.piece(new T.TorusGeometry(.074,.0035,5,28),cream,x,top+.018,z,PI/2)}
 jug(-2.52,.36,clay,1,top,2.4);loaf(-1.86,.47,.4);plate(-2.42,.2)
 jug(2.12,1.86,glaze,.95,top,.6);loaf(2.5,1.8,-.5);plate(2.22,1.62)
 jug(2.74,-.86,clay,.8,top,-.4)
 jug(-.62,-1.42,glaze,1.1,.985,.8);jug(-.88,-1.5,clay,.95,.985,2.6)
 for(let i=0;i<4;i++)turned(0xb0aa9b,-1.2-.1*(i%2),.985,-1.36-.1*(i>>1),[[0,0],[.028,0],[.034,.085],[.03,.085],[.026,.006]])
 // Tiled stove in the corner by the window.
 const sx=3.17,sz=2.88,tile=0x54704a,edge=0x41593a
 k.box(0x8b6f52,sx,.14,sz,.86,.28,.84);k.box(edge,sx,.31,sz,.8,.07,.78)
 k.box(0x33452e,sx,.86,sz,.67,1.06,.65);k.box(edge,sx,1.41,sz,.78,.07,.76)
 k.box(0x33452e,sx,1.62,sz,.5,.36,.48);k.box(edge,sx,1.83,sz,.6,.06,.58);k.ball(tile,sx,1.88,sz,.2,.1,.19)
 for(let r=0;r<4;r++)for(let i=0;i<3;i++){
  const y=.47+r*.262,o=(i-1)*.222,c=(r+i)%2?tile:0x5f7d52
  for(const [x,z,w,d] of [[sx+o,sz-.332,.208,.022],[sx-.342,sz+o*.97,.022,.202]]){
   if(r===0&&i===1&&d<.1)continue
   k.box(c,x,y,z,w,.246,d);k.ball(0x7f9a68,x-(d>.1?.012:0),y,z-(d<.1?.012:0),d<.1?.05:.008,.05,d<.1?.008:.05)
  }
 }
 // The iron door with embers behind it.
 k.box(0x26221e,sx,.47,sz-.345,.2,.22,.02);k.box(0x3a342e,sx,.47,sz-.36,.16,.18,.012);k.ball(0x7b7264,sx+.055,.47,sz-.372,.012)
 for(let i=0;i<3;i++){
  const e=new T.Mesh(new T.PlaneGeometry(.1,.012).rotateY(PI),new T.MeshBasicMaterial({color:new T.Color(2.2,.62,.12)}))
  e.position.set(sx-.015,.43+.03*i,sz-.3665);root.add(e)
 }
 k.stick(0x3a342e,[sx+.1,1.8,sz+.1],[sx+.1,2.3,sz+.1],.06)
 // Pegs with hats and a jacket on the right wall.
 plank(3.6,1.72,-1.72,.03,.11,.92,.6)
 for(let i=0;i<4;i++)k.stick(0x4a3020,[3.59,1.71,-2.08+.24*i],[3.5,1.74,-2.08+.24*i],.012,.015)
 for(const [z,c,b] of [[-2.08,0x2b2522,0x6e3524],[-1.6,0x57452f,0x2a221c]]){
  k.piece(new T.CylinderGeometry(.16,.165,.014,28),c,3.5,1.66,z,0,0,1.25)
  k.piece(new T.CylinderGeometry(.078,.094,.11,22),c,3.452,1.677,z,0,0,1.25)
  k.piece(new T.CylinderGeometry(.0955,.097,.024,22,1,true),b,3.482,1.667,z,0,0,1.25)
 }
 k.piece(new T.CylinderGeometry(.05,.19,.66,18,4).scale(.36,1,1),0x3a3431,3.53,1.37,-1.36);k.piece(new T.CylinderGeometry(.03,.045,.5,10),0x332e2b,3.5,1.4,-1.19,.12)
 // Onions and garlic plaited on the beam over the counter.
 for(const [x,z,c] of [[-2.35,-1.2,0xb5713a],[-2.35,-.98,0xe5dcc6],[2.35,-.1,0xb5713a]])for(let i=0;i<11;i++){
  const a=i*2.4,y=low-.22-.045*i
  k.ball(c,x+.034*cos(a),y,z+.034*sin(a),.03,.027,.03);k.stick(0xb59a62,[x,y+.05,z],[x+.02*cos(a),y+.02,z+.02*sin(a)],.004)
 }
 // Saint John of Nepomuk and Saint Florian, from the strip in the parlour.
 const art=pictureMap('journal-art/holy-pictures.jpg',4)
 const print=new T.MeshStandardMaterial({map:art,roughness:.5})
 for(const [x,y,h,i] of [[2.5,1.62,.42,3],[3.08,1.56,.34,0]]){
  const w=h*2/3,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/5)
  const m=new T.Mesh(g,print);m.position.set(x,y,-2.708);root.add(m)
  for(const s of [-1,1]){plank(x+s*(w/2+.014),y,-2.715,.036,h+.064,.04,.5);plank(x,y+s*(h/2+.014),-2.715,w+.064,.036,.04,.5)}
 }
}

export function inn(scene,wood){
 const root=new T.Group();root.position.y=level;root.visible=false;scene.add(root)
 const timber=[],k=kit()
 // A board with the grain along its longest side.
 function plank(x,y,z,w,h,d,tint=1,rz=0){
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,p=g.attributes.position,n=uv.count
  const c=new T.Color(tint>4?tint:0xffffff).multiplyScalar(tint>4?1:tint),colors=new Float32Array(3*n)
  const seed=timber.length*.173
  for(let i=0;i<n;i++){
   const [a,b,e]=[p.getX(i),p.getY(i),p.getZ(i)]
   const [long,side]=w>=h&&w>=d?[a,b+e]:h>=d?[b,a+e]:[e,a+b]
   uv.setXY(i,.5*long+seed,.6*side+seed*3)
   c.toArray(colors,3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  timber.push(g.rotateZ(rz).translate(x,y,z).toNonIndexed())
 }
 const wall=0xc6ab7d,soot=0xa5875c
 for(let i=0;i<22;i++)plank(0,-.03,-2.65+i*.28,7.4,.06,.272,.62+.09*sin(i*4))
 k.box(soot,0,low+.06,.3,7.4,.1,6.2)
 // Earth under the boards, or the sky below would shine through the gaps.
 k.box(0x1c120b,0,-.09,.3,7.4,.05,6.3)
 for(let i=-1;i<=1;i++)plank(i*2.35,low-.07,.3,.19,.21,6.1,.5)
 k.box(wall,0,1.15,-2.8,7.4,2.4,.12);k.box(wall,0,1.15,3.4,7.4,2.4,.12)
 for(const s of [-1,1])k.box(wall,s*3.68,1.15,.3,.12,2.4,6.3)
 // Panelling behind the wall benches, dark in the gaps.
 const gap=0x2a1a10
 k.box(gap,0,.45,-2.735,7.2,.9,.012);k.box(gap,0,.45,3.335,7.2,.9,.012)
 for(const s of [-1,1])k.box(gap,s*3.615,.45,.3,.012,.9,6)
 for(let i=0;i<26;i++){
  const x=-3.5+i*.28,t=.6+.1*sin(i*5)
  plank(x,.45,-2.72,.272,.9,.04,t)
  if(Math.abs(x)>.62)plank(x,.45,3.32,.272,.9,.04,t)
 }
 for(let i=0;i<22;i++)for(const s of [-1,1])plank(s*3.6,.45,-2.6+i*.28,.04,.9,.272,.6+.1*sin(i*3+s))
 for(const z of [-2.69,3.29])plank(0,.92,z,7.2,.05,.08,.5)
 for(const s of [-1,1])plank(s*3.57,.92,.3,.08,.05,6,.5)
 // The door and two windows towards the green.
 for(let i=0;i<5;i++)plank(-.4+i*.2,1,3.3,.192,2,.06,.72+.1*sin(i*3))
 for(const y of [.45,1.55])plank(0,y,3.25,.94,.1,.04,.5)
 for(const s of [-1,1])plank(s*.56,1.03,3.3,.13,2.1,.12,.5)
 plank(0,2.09,3.3,1.25,.12,.12,.5)
 k.box(0x2b2620,.33,1.02,3.24,.03,.18,.04)
 for(const s of [-1,1]){
  const pane=new T.Mesh(new T.PlaneGeometry(.86,.9).rotateY(PI),new T.MeshBasicMaterial({color:0x2b3350}))
  pane.position.set(s*1.85,1.45,3.33);root.add(pane)
  for(const a of [-.46,0,.46])plank(s*1.85+a,1.45,3.31,a?.08:.035,.98,.05,.5)
  for(const a of [-.48,.08,.48])plank(s*1.85,1.45+a,3.31,.96,a===.08?.03:.08,.05,.5)
 }
 // Counter, shelf and jugs.
 for(let i=0;i<11;i++)plank(-1.5+i*.28,.46,-1.28,.27,.92,.05,.8+.1*sin(i*7))
 plank(-.1,.95,-1.42,3.25,.07,.62,.95)
 for(const y of [1.3,1.7])plank(-.2,y,-2.6,2.5,.045,.26,.7)
 for(let i=0;i<17;i++){
  const x=-1.32+i*.14,y=i%2?1.322:1.722,c=[0x36502f,0x8a5a35,0x5e6b4a,0xa8744a][i%4]
  if(i%5===3)continue
  if(i%3){k.piece(new T.CylinderGeometry(.036,.04,.17,12),c,x,y+.085,-2.6);k.piece(new T.CylinderGeometry(.013,.026,.08,10),c,x,y+.205,-2.6)}
  else{k.ball(c,x,y+.075,-2.6,.062,.078,.062);k.piece(new T.CylinderGeometry(.036,.03,.06,12),c,x,y+.165,-2.6)}
 }
 // Casks on trestles, one lying on top with a tap.
 function cask(x,y,z,lying){
  const profile=[[0,-.4],[.24,-.4],[.29,-.2],[.31,0],[.29,.2],[.24,.4],[0,.4]].map(p=>new T.Vector2(...p))
  const rx=lying?PI/2:0,at=(g,c,o=0)=>k.piece(g,c,x,y+(lying?0:o),z+(lying?o:0),rx)
  at(new T.LatheGeometry(profile,22),0x8a5c33)
  for(const [o,r] of [[-.33,.262],[-.13,.305],[.13,.305],[.33,.262]])at(new T.CylinderGeometry(r,r,.045,22,1,true),0x35302b,o)
  if(lying){k.stick(0xc2924e,[x,y-.12,z+.4],[x,y-.12,z+.53],.018);k.stick(0xc2924e,[x,y-.05,z+.49],[x,y-.17,z+.49],.012)}
 }
 cask(-2.95,.4,-2.3);cask(-2.25,.4,-2.3);cask(-2.6,1.1,-2.3,true)
 // Tables with a bench on both long sides.
 for(const [x,z] of tables){
  for(let i=0;i<3;i++)plank(x,top-.03,z-.24+i*.24,1.2,.055,.235,.92+.1*sin(i*4+x))
  for(const s of [-1,1]){
   plank(x+s*.45,.36,z,.07,.7,.5,.7)
   plank(x,.415,z+s*.67,1.2,.05,.32,.8)
   for(const e of [-1,1])plank(x+e*.45,.2,z+s*.67,.06,.4,.26,.65)
  }
  plank(x,.2,z,.9,.07,.05,.65)
 }
 furnish(k,plank,root)
 const board=new T.Mesh(new T.PlaneGeometry(.62,.775),new T.MeshStandardMaterial({map:debts(),roughness:.95}))
 board.position.set(1.62,1.52,-2.735);root.add(board)
 for(const s of [-1,1]){plank(1.62+s*.33,1.52,-2.72,.05,.86,.05,.55);plank(1.62,1.52+s*.41,-2.72,.7,.05,.05,.55)}
 // Candles light the room: one on each table, one on the counter and the rest
 // in sconces. Hanging lamps came to village taverns only later, with paraffin.
 const flame=new T.MeshBasicMaterial({color:new T.Color(3.2,1.9,.8)}),drop=new T.SphereGeometry(1,10,8)
 const flames=[]
 function lit(x,y,z){
  const f=new T.Mesh(drop,flame);f.position.set(x,y,z);root.add(f);flames.push(f)
 }
 for(const [x,z,y] of [[.62,-1.4,.985],[-2.2,.42,top],[2.68,-1.05,top],[1.85,1.75,top]]){
  k.piece(new T.CylinderGeometry(.055,.06,.018,14),0x6b5a3c,x,y+.01,z)
  k.piece(new T.CylinderGeometry(.016,.018,.14,10),0xeadfbe,x,y+.08,z)
  lit(x,y+.19,z)
 }
 const halo=glare()
 // The last number turns a sconce from its wall into the room.
 const forged=sconce(),sconces=[]
 for(const [x,z,turn] of [[1.16,-2.74,0],[-3.62,.5,PI/2],[-3.62,2.35,PI/2],[3.62,.45,-PI/2],[1.02,3.34,PI],[-1.02,3.34,PI]]){
  const y=1.5,out=.135
  sconces.push(forged.clone().rotateY(turn).translate(x,y,z))
  lit(x+out*sin(turn),y+.162,z+out*cos(turn))
  const light=new T.Mesh(halo.shape,halo.paint)
  light.position.set(x+.004*sin(turn),y+.2,z+.004*cos(turn));light.rotation.y=turn;light.renderOrder=1
  root.add(light)
 }
 const mesh=new T.Mesh(mergeGeometries(timber),wood)
 mesh.receiveShadow=true;root.add(mesh)
 k.build(root).castShadow=false
 const iron=new T.Mesh(mergeGeometries(sconces),new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}))
 iron.receiveShadow=true;root.add(iron)
 // Pewter cups that people move. The first stands in Jakub's hand.
 function cup(x,z){
  const c=kit()
  c.piece(new T.CylinderGeometry(.034,.027,.085,16,1,true),0xbdb8aa,0,.043)
  c.piece(new T.CylinderGeometry(.03,.03,.006,16),0x7d7a70,0,.004)
  c.piece(new T.CylinderGeometry(.031,.031,.003,16),0xd8c9a0,0,.062)
  const m=c.build(root,x,top,z);m.castShadow=false
  return m
 }
 const cups=[cup(2.143,-.973),cup(-2.12,.16),cup(-2.06,.62),cup(2.33,1.6)]
 // Pipe smoke hangs under the ceiling.
 const puff=document.createElement('canvas');puff.width=puff.height=64
 const c=puff.getContext('2d'),soft=c.createRadialGradient(32,32,1,32,32,32)
 soft.addColorStop(0,'#fff0d880');soft.addColorStop(1,'#fff0d800');c.fillStyle=soft;c.fillRect(0,0,64,64)
 const haze=new T.SpriteMaterial({map:new T.CanvasTexture(puff),transparent:true,depthWrite:false,opacity:.045})
 const clouds=[0,1,2,3,4,5,6].map(i=>{const s=new T.Sprite(haze);s.scale.set(1.5,.7,1);root.add(s);return s})
 return {root,cups,top,update(time){
  flames.forEach((f,i)=>{const b=1+.14*sin(time*11+i*2)*sin(time*7.3+i);f.scale.set(.012,.026*b,.012)})
  clouds.forEach((s,i)=>s.position.set(-2.1+i*.7+.3*sin(time*.13+i),1.75+.12*sin(i*2.6+time*.1),-.9+((i*1.7)%2.9)+.2*cos(time*.11+i)))
 }}
}
