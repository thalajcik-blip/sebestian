import {washes} from './brno-details.js'
// The Large Square of Brno in 1850, built from the map of chapter IV: house
// fronts of three kinds around the edge, streets that end after a few steps, the
// fountain, stands and lamps. x runs east, z south, the ground is y=0.
import * as T from 'three'
import {masonry,opening,pane,dice} from './brno-masonry.js'
import {church} from './brno-church.js'
import {fountainWater} from './brno-fountain.js'
import {column} from './brno-column.js'

const {sin,cos,PI,hypot,atan2,abs,min,max}=Math
export const columnAt=[-21.5,-5.5],fountainAt=[8.2,-14.2]
// The edge of the square, clockwise seen from above: a triangle as on the map of
// the town. The north and the east are straight, the long front in the south-west
// slants from the column to the narrow end in the south-east. As on the old views
// there is a wide open space between the column and the church.
export const outline=[[-34,-21],[27,-21],[27,40],[21,40],[-34,-2.2]]
export const lamps=[[-17.7,-1.6],[-9.2,3.8],[18.2,-9.2],[-4.5,13],[21.5,24]]
export const stands=[[-13.4,11.2,2.42,0xa8493c],[-1.1,20.7,2.56,0x4b6a72]]
// A point of the slanting front so many metres from its western end, and where
// the narrow street leaves it.
const slope=hypot(55,42.2),along=s=>[-34+55*s/slope,-2.2+42.2*s/slope],alley=30.3
// Four limes in front of the main guard, with their heights.
export const limes=[[-1.1,12.2,5.1],[2.5,12.5,5.5],[6,12.3,5.2],[8.9,12.6,5.4]]
// Corners of the square and what stands between them, walking with the houses on
// the left hand: [from, to, [kind, share of the length, colour]…].
const sides=[
 [[-4,-21],[-34,-21],[['F1',5,0xe2cfa6],['F2',5.2,0xc9c9b4],['F1',4.8,0xd9b48c],['F3',5.2,0xe3d9c2],['F2',5,0xdcc49a],['F1',4.8,0xc7bfa8]]],
 [[27,-21],[0,-21],[['F1',5.3,0xcfae92],['F2',5.6,0xe6d7b4],['F3',5.4,0xc9cbb8],['F1',5.2,0xd8c3a0],['F2',5.4,0xb9c2b8]]],
 [[27,-3],[27,-21],[['corner',6.2,0xe0d2b2],['F3',5.8,0xd6cdb4],['F1',6,0xdcc8a4]]],
 [[27,40],[27,1],[['F2',5.6,0xd7bd94],['F3',5.8,0xc5c8b9],['F1',5.4,0xe3d3ad],['F2',5.6,0xdcc8a4],['F1',5.4,0xcda98a],['F3',5.6,0xe4d8bb],['F1',5.4,0xc7bfa8]]],
 [[-34,-2.2],along(alley-2.3),[['F2',4.8,0xc8cbbb],['F1',4.6,0xe5d5b0],['F3',4.9,0xd8bf98],['F1',4.6,0xe0c79c],['F2',4.8,0xd3c6b0],['F1',4.5,0xcfa98c]]],
 [along(alley+2.3),[21,40],[['F2',4.8,0xd9c39c],['F1',4.7,0xc6c8b6],['F3',4.9,0xe5d3ac],['F1',4.5,0xdccba6],['F3',4.8,0xbcc3b4],['F2',4.7,0xe4d8bb],['F1',4.6,0xd6b792],['F2',4.7,0xc9c9b4]]],
 [[-34,-21],[-34,-5.8],[['F1',5,0xd6b792],['F3',5.1,0xe3d9c2],['F2',5.1,0xc3c6b2]]]
]
// The first steps of the streets: middle of the mouth, way out, width and, for
// the wall on the left and on the right of someone looking out, where it starts.
// Beside a slanting or a parallel front it starts at once, elsewhere behind a house.
export const streets=[[-2,-21,0,4],[24,40,PI,6,0,0],[...along(alley),PI-atan2(42.2,55),4.6],[-34,-4,PI/2,3.6,0,5.1],[27,-1,-PI/2,4]]
const roofs=[0x967060,0x836153,0xa57b67],cream=0xeee4cd,edge=0xd0c2a5,oak=0x5a3c26

// One house of width w whose front looks to +z from z=0.
function house(k,kind,w,color,rand,shop=true){
 const deep=5,bays=Math.max(1,Math.round(w/1.55)),step=(w-.5)/bays,levels=kind==='F2'?[3.5,3.3,2.9]:kind==='F3'?[3.3,3.1,2.8]:[3.2,2.9,2.7]
 const h=levels.reduce((a,b)=>a+b),wide=.86
 k.block('plaster',color,0,0,-deep/2,w,h,deep);k.box('stone',0xa99c85,0,.35,-.05,w+.02,.7,.18)
 k.box('stone',edge,0,levels[0],.03,w,.16,.24);k.box('stone',cream,0,h-.34,.04,w,.18,.22);k.box('stone',cream,0,h,.12,w+.04,.24,.5)
 if(kind!=='F1'){k.box('stone',edge,0,levels[0]+levels[1],.02,w,.1,.16)}
 if(kind==='F2')for(let i=0;i<=bays;i++)if(i%2===0||i===bays){const a=-w/2+.25+i*step;k.block('plaster',cream,a,levels[0]+.08,.03,.3,h-levels[0]-.5,.12);k.box('stone',edge,a,h-.6,.05,.42,.22,.2);k.box('stone',edge,a,levels[0]+.22,.05,.4,.24,.18)}
 if(kind==='F1')for(const s of [-1,1])for(let j=0;j<h/.62-1;j++)k.block('stone',cream,s*(w/2-(j%2?.16:.22)),.72+j*.62,.01,j%2?.32:.44,.5,.07)
 // Flakes at splash height, independently seeded from shop placement.
 const wear=dice(color+Math.round(w*837))
 for(let i=0;i<16;i++){
  const x=(wear()-.5)*(w-.5),y=i%3?.7:.04,r=.025+.11*wear(),z=i%3?.008:.047
  k.face('stone',i%3?0xb7a58d:0x817862,[x-r,y,z],[x+r,y,z],[x+r*.7,y+r*.48,z],[x-r*.35,y+r*wear()*1.7,z])
 }
 const gate=Math.floor(bays/2),evening=dice(1+Math.round(1e4*w)+color%977)
 for(let i=0;i<bays;i++){
  const a=-w/2+.25+(i+.5)*step
  // Ground floor: a gate, shops and plain windows.
  if(i===gate){
   pane(k,a,.02,0,1.15,2.45,{top:'round',frame:0xbcae92,edge:.17,bars:null,color:[oak,0x3f4a40,0x4a3426][rand()*3|0],fill:'wood'})
   k.box('wood',0x2c2017,a,1.05,.04,.045,2.05,.03);k.box('stone',edge,a,2.72,.08,.3,.34,.2)
   for(const side of [-1,1])for(let n=0;n<6;n++){
    const u=a+side*(.75+.055*wear()),v=.72+1.48*wear()
    const b=.02+.048*wear(),h=.024+.067*wear()
    k.face('stone',0xb7a78e,[u-b,v,.008],[u-.3*b,v-h,.008],[u+b,v-.5*h,.008],[u+.5*b,v+h,.008])
   }
  }else if(shop&&rand()<.55){
   k.block('wood',[0x4d3a2a,0x3c4b45,0x5a3530][rand()*3|0],a,.45,.05,step*.86,2.3,.14);k.box('glass',0x2a333a,a,1.55,.13,step*.62,1.3,.03)
   for(const s of [-1,0,1])k.box('wood',0x8a7558,a+s*step*.3,1.55,.15,.045,1.36,.04)
   const cloth=[0xe6dcc2,0xb06a4c,0x7d8c78][rand()*3|0],y=2.86,z=1.05
   k.face('plaster',cloth,[a-step*.44,y-.62,z],[a+step*.44,y-.62,z],[a+step*.44,y,.1],[a-step*.44,y,.1]);k.box('plaster',cloth,a,y-.72,z,step*.88,.2,.02)
   for(const s of [-1,1])k.stick('gilt',0x3a3835,[a+s*step*.42,y-.62,z],[a+s*step*.42,y-.75,.08],.014)
  }else pane(k,a,1.05,0,.74,1.2,{frame:edge,cols:2,rows:3})
  let y=levels[0]
  for(let f=1;f<3;f++){
   const tall=f===1?1.72:1.3,sill=y+.78
   const lit=evening()<.34,shade=wear(),glass=lit?[0x493933,0x554539,0x664c39]:[0x384043,0x454947,0x323837]
   pane(k,a,sill,0,wide,tall,{color:glass[Math.floor(shade*3)],fill:lit?'lit':'glass',frame:cream,edge:.11,cols:2,rows:f===1?4:3});k.box('stone',edge,a,sill-.13,.09,wide+.36,.09,.22)
   if(wear()<.42)for(const side of [-1,1]){
    const x=a+side*.418
    k.face('plaster',lit?0xb19370:0x817969,[x,sill,.02],[x-side*.11,sill,.02],[x-side*.06,sill+tall*.38,.02],[x-side*.185,sill+tall,.02])
   }
   if(lit&&wear()<.18){
    const x=a+(wear()<.5?-.18:.18)
    const silhouette=(u,v)=>[x+u,sill+v,.023]
    k.face('wood',0x594533,...Array.from({length:9},(_,j)=>silhouette(.09*cos(j*.698),.8+.12*sin(j*.698))))
    k.face('wood',0x594533,silhouette(-.195,0),silhouette(.195,0),silhouette(.16,.59),silhouette(.04,.72),silhouette(-.04,.72),silhouette(-.16,.59))
   }
   const top=sill+tall+.2
   if(f===1){
    if(kind==='F2'){k.box('stone',cream,a,top,.12,wide+.5,.1,.28);if(i%2)k.face('stone',cream,[a-.72,top+.05,.2],[a+.72,top+.05,.2],[a,top+.42,.2]);else {const s=new T.Shape();s.moveTo(-.72,0);s.quadraticCurveTo(0,.62,.72,0);s.closePath();k.cut('stone',cream,s,a,top+.05,0,.2)}}
    else if(kind==='F3')k.put('stone',new T.TorusGeometry(.6,.07,6,14,1.9).rotateZ(.62).translate(a,top-.42,.08),cream)
    else k.box('stone',cream,a,top,.1,wide+.34,.12,.24)
   }else if(kind!=='F1')k.box('stone',cream,a,top-.02,.08,wide+.26,.09,.18)
   // Some shutters stand open in the heat.
   if(kind==='F1'&&f===2&&rand()<.5)for(const s of [-1,1])k.box('wood',0x5e7060,a+s*(wide/2+.27),sill+tall/2,.06,.4,tall,.04)
   y+=levels[f]
  }
 }
 // Roof, dormers and chimneys.
 const tile=roofs[rand()*3|0],up=kind==='F3'?3.3:2.7,eave=.42,back=-deep
 k.face('tile',tile,[-w/2,h+.08,eave],[w/2,h+.08,eave],[w/2,h+up,-deep/2],[-w/2,h+up,-deep/2]);k.face('tile',tile,[-w/2,h,back],[w/2,h,back],[w/2,h+up,-deep/2],[-w/2,h+up,-deep/2])
 for(const s of [-1,1]){k.face('plaster',color,[s*(w/2-.01),h,0],[s*(w/2-.01),h,back],[s*(w/2-.01),h+up,-deep/2])}
 k.stick('tile',tile,[-w/2,h+up,-deep/2],[w/2,h+up,-deep/2],.12,.12,6)
 const n=Math.max(1,Math.round(w/2.6))
 for(let i=0;i<n;i++){
  const a=-w/2+(i+.5)*w/n,y=h+up*.3,z=eave-(deep/2+eave)*.3
  k.box('plaster',cream,a,y+.24,z-.35,.72,.66,.8);k.box('glass',0x2a333a,a,y+.24,z+.06,.42,.42,.02);k.face('tile',tile,[a-.5,y+.52,z+.2],[a,y+.86,z+.2],[a,y+.86,z-1],[a-.5,y+.52,z-1]);k.face('tile',tile,[a+.5,y+.52,z+.2],[a,y+.86,z+.2],[a,y+.86,z-1],[a+.5,y+.52,z-1]);k.face('plaster',cream,[a-.4,y+.52,z+.05],[a+.4,y+.52,z+.05],[a,y+.8,z+.05])
 }
 const c=(rand()-.5)*w*.6;k.block('plaster',0xb79a80,c,h+up*.55,-deep*.68,.62,up*.45+1,.62);k.box('stone',edge,c,h+up+1.05,-deep*.68,.76,.12,.76);for(const s of [-.15,.15])k.turned('tile',0xa5573a,c+s,h+up+1.1,-deep*.68,[[.09,0],[.07,.3]],8)
 return h
}
// The corner house with a round bay that ends in a little green turret.
function turret(k,x,z,h){
 k.at(x,0,z,0,()=>{
  const r=.95
  k.turned('stone',edge,0,2.5,0,[[.05,0],[.2,.25],[.55,.62],[.85,.9],[1.02,1.02],[1.02,1.14],[r,1.18]],20)
  k.turned('plaster',0xe9dcc0,0,3.65,0,[[r,0],[r,h-3.3]],20)
  for(const y of [6.5,h+.3])k.turned('stone',edge,0,y,0,[[r,0],[1.06,.05],[1.06,.17],[r,.22]],20)
  for(let i=0;i<8;i++)k.at(0,0,0,i*PI/4,()=>k.at(0,0,r-.03,0,()=>{for(const [y,t] of [[4.3,1.6],[7.4,1.3]])pane(k,0,y,0,.42,t,{frame:cream,edge:.07,cols:1,rows:3})}))
  k.turned('copper',0x55695f,0,h+.5,0,[[1.15,0],[1.1,.25],[.62,.75],[.5,1],[.52,1.1],[.46,1.15],[.44,2.1],[.58,2.2],[.75,2.5],[.7,2.85],[.36,3.15],[.22,3.4],[.2,3.9],[.3,4.05],[.24,4.3],[.06,4.7],[.03,5.9],[0,5.95]],12);k.ball('gilt',0xd0a443,0,h+6.4,0,.12)
 })
}
// Saint James far behind the roofs to the north: the tower on the west, the
// choir with its sloping roof end on the east.
function tallTower(k){
 k.at(-6,0,-51,PI,()=>{
  k.block('plaster',0xb9b2a4,0,0,0,7,31,7);k.block('plaster',0xb9b2a4,-11,0,0,17,15,13);k.face('tile',0x7d5546,[-20,15,7],[-2,15,7],[-2,24,0],[-16.5,24,0]);k.face('tile',0x7d5546,[-20,15,-7],[-2,15,-7],[-2,24,0],[-16.5,24,0])
  k.face('tile',0x7d5546,[-20,15,-7],[-20,15,7],[-16.5,24,0]);k.face('plaster',0xb9b2a4,[-2.5,15,-6.9],[-2.5,15,6.9],[-2.5,23.9,0])
  for(const y of [20,26,31])k.box('stone',0xa39b8b,0,y,0,7.6,.5,7.6);for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>k.cut('wood',0x3f3a35,opening(1.7,5,'pointed'),0,20.8,3.5,.05,6))
  k.turned('copper',0x4d5f57,0,31.2,0,[[4.3,0],[3.7,.8],[2.6,2],[2.4,3.4],[3.3,4.5],[3.5,5.8],[2.6,7.2],[1.5,8],[1.3,10.5],[1.8,11.1],[1.7,12],[.8,12.8],[.4,17],[.1,23],[0,23.1]],10);k.ball('gilt',0xd0a443,0,54.6,0,.35)
 })
}
function fountain(k){
 const [x,z]=fountainAt,first=k.lists.stone.length
 k.at(x,0,z,0,()=>{
  k.turned('stone',0xb2a78f,0,0,0,[[1.95,0],[1.95,.14],[1.75,.14]],8,PI/8)
  k.turned('stone',0xcbbfa6,0,.12,0,[[1.5,0],[1.62,.1],[1.52,.22],[1.55,.62],[1.72,.72],[1.72,.86],[1.42,.86],[1.416,.79],[1.414,.74],[1.411,.68],[1.4,.3],[0,.3]],8,PI/8)
  k.turned('stone',0xbeb298,0,.3,0,[[.62,0],[.5,.5],[.47,.56],[.43,.62],[.34,.765],[.32,.8],[.3,1.25],[.85,1.5],[.95,1.66],[.88,1.68],[.4,1.6],[.24,1.7],[.26,2.1],[.41,2.24],[.405,2.27],[.374,2.27],[.34,2.21],[.23,2.21],[0,2.21]],20)
  // A water bearer with a jug, weathered by the years.
  k.turned('stone',0xcbbfa6,0,2.51,0,[[.24,0],[.24,.04],[.21,.25],[.15,.62],[.18,.85],[.17,.95],[.07,1.03],[.06,1.1],[0,1.1]],14);k.ball('stone',0xcbbfa6,0,3.72,0,.095,.12,.1);k.turned('stone',0xb2a78f,.22,3.42,.05,[[.03,0],[.1,.08],[.11,.2],[.05,.32],[.07,.38]],10);k.stick('stone',0xcbbfa6,[.17,3.42,0],[.27,3.62,.06],.04);k.stick('stone',0xcbbfa6,[-.17,3.42,0],[-.2,3.05,.1],.04)
  // Carved hair, brow, fingers around the jug and the sweep of the skirt.
  for(let j=0;j<12;j++){
   const a=j*PI/6
   k.ball('stone',0xb7aa92,.073*cos(a),3.79,.078*sin(a),.04,.061,.041,7)
   k.stick('stone',0xc2b498,[.138*cos(a),3.16,.138*sin(a)],[.217*cos(a+.23),2.58,.217*sin(a+.23)],.014,.028,6)
  }
  k.ball('stone',0xb7aa92,0,3.737,-.083,.101,.117,.061,10)
  k.ball('stone',0xcabda6,0,3.711,.096,.018,.032,.018,7)
  for(const a of [-1,1]){
   k.ball('stone',0x968a76,a*.035,3.735,.091,.018,.007,.006,6)
   k.stick('stone',0xb6a78e,[a*.137,3.492,.071],[0,3.355,.184],.021,.014,7)
  }
  k.ball('stone',0xc6b89f,-.2,3.028,.105,.038,.061,.04,8)
  k.ball('stone',0xc6b89f,.287,3.624,.112,.045,.054,.047,8)
  k.put('stone',new T.TorusGeometry(.079,.014,6,16).scale(.75,1.22,1).translate(.315,3.605,.05),0xb2a78f)
  k.turned('stone',0x706756,.22,3.797,.05,[[.061,0],[0,0]],10)
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.stick('gilt',0x526557,[.28*sin(a),1.365,.28*cos(a)],[.62*sin(a),1.28,.62*cos(a)],.03)}
 })
 const tint=new T.Color(),moss=new T.Color(0x536047)
 for(const g of k.lists.stone.slice(first)){
  const {position:p,color:c}=g.attributes
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)-x,v=p.getZ(i)-z,h=p.getY(i),r=hypot(u,v)
   const damp=max(0,1-abs(h-.848)/.083)*(r<1.46?.62:0)
   const streak=max(0,cos(4*atan2(v,u)-PI))**8
   tint.fromBufferAttribute(c,i).lerp(moss,damp)
   if(r<.52&&h>1&&h<1.4){
    tint.lerp(moss,.54*streak)
    if(h<1.12)tint.multiplyScalar(1+.36*streak)
   }
   if(r>.79&&h>1.7&&h<1.99)tint.multiplyScalar(.84+.23*sin(13*u+8*v)**4)
   if(h<.2)tint.multiplyScalar(.76)
   tint.toArray(c.array,3*i)
  }
 }
 const flow=fountainWater()
 flow.water.position.set(x,.84,z)
 return flow
}
function stand(k,x,z,yaw,cloth,shadows){
 const rnd=dice(Math.round(1000*(x+20)))
 const shade=(a,y,b,w,d)=>shadows.spot(x+a*cos(yaw)+b*sin(yaw),y,z-a*sin(yaw)+b*cos(yaw),w,d,0x23170e,.54,yaw)
 shade(0,.009,0,3.55,2.1)
 shade(.55,.012,-.1,1,.92)
 shade(-.7,.012,-.1,1.3,1)

 k.at(x,0,z,yaw,()=>{
  for(const a of [-1.15,1.15])for(const [b,h] of [[-.6,2.5],[.6,2.15]])k.block('wood',oak,a,0,b,.08,h,.08)
  k.box('wood',0x9a7a55,0,.86,.15,2.4,.06,1)
  const clothY=(u,v)=>2.36-.24*v-.109*cos(u*1.16)+.017*sin(9*u+v)
  for(let i=0;i<9;i++){
   const a=-1.35+.3*i,b=a+.3,c=i%2?0xe9dfc8:cloth
   const pt=(u,v,drop=0)=>[u,clothY(u,v)-drop,v]
   k.face('plaster',c,pt(a,-.8),pt(a,.8),pt(b,.8),pt(b,-.8))
   k.face('plaster',c,pt(a,.8),pt(a,.8,.165),pt(b,.8,.165),pt(b,.8))
   k.face('plaster',c,pt(a,.8,.165),pt(a+.09,.8,.21),pt(b-.09,.8,.21),pt(b,.8,.165))
  }
  for(let i=0;i<4;i++){
   const u=-.85+i*.56
   shade(u,.892,.2,.6,.6)
   k.turned('wood',0xa98455,u,.89,.2,[[.17,0],[.23,.16],[.21,.17],[0,.1]],12)
   for(let j=0;j<10;j++){
    const a=j*2.4,r=j<7?.13:.056,size=.05+.025*rnd()
    const fruit=new T.Color([0xb8402f,0x8d9c4a,0xc98a3a,0x7a4560][i]).offsetHSL(.055*(rnd()-.5),0,.12*(rnd()-.5))
    k.ball('plaster',fruit,u+r*sin(a),(j<7?1.046:1.13)+.016*rnd(),.2+r*cos(a),size,size*(.85+.35*rnd()),size,8)
   }
  }
  for(const a of [-.61,.39,.52]){shade(a,.893,.55,.18,.16);k.ball('plaster',a<0?0xaf4830:0xc99742,a,.948,.55,.06,.06,.06,8)}
  // Garlic braid tied to the front post.
  k.stick('wood',oak,[-1.03,2.12,.62],[-1.03,1.47,.62],.012)
  for(let i=0;i<10;i++)k.ball('plaster',i%3?0xe4ccaa:0xc6ab88,-1.03+.048*cos(i*2.4),1.48+i*.043,.62+.048*sin(i*2.4),.049,.057,.048,7)
  for(let j=0;j<4;j++){
   const y=.058+j*.111
   k.box('wood',j%2?0x956a44:0xab8256,-.7,y,.16,.62,.099,.028)
   for(const a of [-.96,-.44])k.ball('gilt',0x473326,a,y,.177,.012,.012,.005,5)
  }
  k.block('wood',0x8a6a48,-.7,0,-.1,.6,.45,.5);k.turned('wood',0x7d6146,.55,0,-.1,[[.2,0],[.27,.3],[.22,.6],[0,.6]],12)
 })
}
function lamp(k,x,z){
 k.at(x,0,z,0,()=>{
  k.turned('gilt',0x2f3432,0,0,0,[[.2,0],[.2,.1],[.11,.3],[.08,.7],[.05,.8],[.045,2.7],[.09,2.78],[.05,2.86]],10)
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.stick('gilt',0x2f3432,[.1*sin(a),2.86,.1*cos(a)],[.19*sin(a),3.32,.19*cos(a)],.014)}
  k.turned('lamp',0xcfc9a8,0,2.88,0,[[.1,0],[.18,.42]],4,PI/4);k.turned('gilt',0x2f3432,0,3.3,0,[[.25,0],[.08,.2],[.09,.27],[0,.33]],4,PI/4)
 })
}
export function square(root){
 const k=masonry(),rand=dice(1850),shadows=washes(root)
 for(const [from,to,list] of sides){
  const dx=to[0]-from[0],dz=to[1]-from[1],l=hypot(dx,dz),sum=list.reduce((a,b)=>a+b[1],0)
  // The front looks into the square, which lies towards the middle.
  let yaw=atan2(-dz,dx);const mid=[(from[0]+to[0])/2,(from[1]+to[1])/2],inward=sin(yaw)*-mid[0]+cos(yaw)*-mid[1]
  if(inward<0)yaw+=PI
  let done=0
  for(const [kind,share,color] of list){
   const w=share/sum*l,f=(done+w/2)/l;done+=w
   const stain=(u,v,d,b,h,opacity)=>shadows.spot(from[0]+dx*f+u*cos(yaw)+d*sin(yaw),v,from[1]+dz*f-u*sin(yaw)+d*cos(yaw),b,h,0x594729,opacity,yaw,true)
   stain(0,.18,.048,w*1.18,.85,.35)
   const bays=Math.round(w/1.55)
   for(let i=0;i<bays;i++)for(const side of [-1,1]){
    const u=(i+.5-bays/2)*(w-.5)/bays+.48*side
    stain(u,.84,.009,.57,1.3,.19)
    stain(u,(kind==='F1'?3.2:kind==='F3'?3.3:3.5)+.57,.01,.23,.95,.18)
   }
   k.at(from[0]+dx*f,0,from[1]+dz*f,yaw,()=>house(k,kind==='corner'?'F2':kind,w,color,rand,w>3))
   if(kind==='corner')turret(k,from[0]+.1,from[1]-.1,9.7)
  }
 }
 // Streets: two walls and a house across the end.
 for(const [x,z,yaw,w,left=5.1,right=5.1] of streets)k.at(x,0,z,yaw,()=>{
  for(const s of [-1,1])for(let from=s<0?left:right,i=0;from+i*5<15;i++)k.at(s*(w/2+.06),0,-from-2.5-i*5,-s*PI/2,()=>house(k,i?'F1':'F2',5,[0xd3bf9a,0xc4c3b0,0xdcc8a4][(i+s+3)%3],rand,false))
  for(const [u,kind,color] of [[-6.6,'F1',0xd6b792],[1,'F3',0xcfc0a4],[8.6,'F2',0xc8cbbb]])k.at(u,0,-17,0,()=>house(k,kind,7.6,color,rand,false))
 })
 tallTower(k)
 const {water,advance}=fountain(k)
 for(const s of stands)stand(k,...s,shadows);for(const p of lamps)lamp(k,...p)
 // Cobbles, with worn paths where the carts and the people go: around the church
 // and from the street in the west past the column.
 const line=[[-40,-4],[-27,1.5],[-13,2.5]],track=(x,z)=>min(...[0,1].map(i=>{const [a,b]=line[i],[c,d]=line[i+1],t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));return hypot(x-a-(c-a)*t,z-b-(d-b)*t)}))
 const ground=new T.PlaneGeometry(112,116,190,197).rotateX(-PI/2).translate(-3.5,0,10.5),p=ground.attributes.position,c=new Float32Array(3*p.count),base=new T.Color(0xb3a894),worn=new T.Color(0xcfc4ab),wet=new T.Color(0x8d8576),t=new T.Color()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),n=sin(x*.7+2*sin(z*.31))*sin(z*.6+1.7*sin(x*.23)),ring=min(abs(hypot((x-3)/1.4,z)-12.6),track(x,z))
  t.copy(base).lerp(worn,.35+.25*n+.4*Math.max(0,1-ring/2.6)).lerp(wet,.5*Math.max(0,1-abs(hypot(x-fountainAt[0],z-fountainAt[1])-1.5)/1.2));t.toArray(c,3*i)
 }
 ground.setAttribute('color',new T.BufferAttribute(c,3));k.put('cobble',ground,0)
 for(let i=0;i<28;i++){
  const a=i*2.4,r=1.75+.24*sin(19*a)
  shadows.spot(fountainAt[0]+r*cos(a),.007,fountainAt[1]+r*sin(a),.4+.22*cos(a*8),.9,0x393e2f,.34,-a)
 }
 shadows.finish()
 const town=k.build(root);town.add(water)
 return {town,water,advance,church:church(root),column:column(root,...columnAt)}
}
