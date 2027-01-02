// The parlour of the herdsman's cottage: six by five metres, worn boards with a
// little straw underfoot (borkov-boards.js), the bed under the window and an oven that is seldom hot. It stands at y=50. The
// window looks south (+z), the door leads east to the hall.
import * as T from 'three'
import {siskin} from './borkov-siskin.js'
import {masonry,dice} from './brno-masonry.js'
import {washes,motes} from './brno-details.js'
import {plastered,boards,floor,straw,plainCross} from './borkov-boards.js'
import {pokrovec,rug,covered} from './borkov-rug.js'
import {pictureMap} from './pictures.js'
import {writing} from './borkov-quill.js'
import {glazing} from './borkov-glass.js'
import {ovenFire} from './borkov-fire.js'
import {leafBlade} from './borkov-flower.js'

const {sin,cos,PI,min,max,abs,hypot}=Math,V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils
export const level=50
const wide=3,deep=2.5,high=2.28
// Places in the room, [x, z].
// The height of the low stool by the bed.
export const perchHeight=.3
// The taller stool at her elbow, where the book lies.
export const sideHeight=.61
// Both ends of the table in x: four people sit side by side behind it.
export const ends=[-2.5,-.645]
export const inside={door:[2.35,.95],bed:[-1.75,1.93],head:[-2.35,1.95],floor:[-1.38,.86],kneel:[-1.3,.74],window:[-1.42,2.5],table:[-1.35,-1.5],ribbon:[-.86,1.5],side:[-2.05,1.23],oven:[2.2,-1.55],case:[-.56,1.12]}
const sill=.94,pane=[.94,1]
function painted(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map}
// The world in the window: sky, far hills, the road and the fence.
const outlook=(sky=['#8fa9cf','#f3cf9b','#f7dcae'],field=['#a88f5a','#5f6a34'],[hills,stubble,lane,crown]=['#a48f7a','#d8b566','#c2ad85','#5c6b34'])=>painted(256,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);[0,.4,.56].forEach((f,i)=>g.addColorStop(f,sky[i]));g.addColorStop(.57,field[0]);g.addColorStop(1,field[1]);c.fillStyle=g;c.fillRect(0,0,w,h)
 const rand=dice(63)
 // Successive ridges lose contrast towards the horizon.
 for(let j=0;j<3;j++){
  c.globalAlpha=.38+.21*j;c.fillStyle=hills;c.beginPath();c.moveTo(0,158)
  for(let x=0;x<=w;x+=2)c.lineTo(x,112+j*13+7*sin(x*.034+j*3)+3*sin(x*.096+j)+rand())
  c.lineTo(w,158);c.fill()
 }
 c.globalAlpha=1;c.fillStyle=stubble;c.fillRect(0,149,w,23)
 for(let i=0;i<94;i++){
  const x=rand()*w,y=145+4*sin(x*.12),size=2+rand()*7
  c.fillStyle=crown;c.globalAlpha=.32+.3*rand()
  c.beginPath();c.ellipse(x,y,size*.6,size,0,0,2*PI);c.fill()
 }
 c.globalAlpha=.8;c.fillStyle=lane;c.beginPath();c.moveTo(102,149)
 c.bezierCurveTo(170,157,48,171,116,209);c.lineTo(156,209);c.bezierCurveTo(66,171,180,158,105,149);c.fill()
 for(let i=0;i<180;i++){
  c.fillStyle=i%2?field[1]:sky[2];c.globalAlpha=.17
  c.fillRect(rand()*w,151+rand()*51,3+rand()*18,.8)
 }
})
// A separate plane gives the fence and orchard tree parallax in close shots.
function orchard(map,season){
 const draw=(c,w,h)=>{
  c.clearRect(0,0,w,h)
  const leaves=dice(723),winter=season==='zima',spring=season==='jaro',autumn=season==='podzim'
  const tones=autumn?['#94552c','#c68a35','#daab47']:['#46572c','#6a7731','#8b933d']
  const rand=dice(142)
  c.fillStyle='#75604b'
  for(let x=0;x<w;x+=21)c.fillRect(x,184+rand()*10,8+rand()*3,75)
  for(const y of [204,237])c.fillRect(0,y,w,6)
  function branch(x,y,a,l,d){
   const u=x+l*sin(a),v=y-l*cos(a)
   c.strokeStyle='#664f39';c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   if(d<2.1&&!winter){
    for(let i=0;i<(autumn?14:32);i++){
     const a=leaves()*2*PI,r=leaves()*22
     c.fillStyle=spring&&i%4===0?'#f4e3d3':tones[i%3]
     c.beginPath();c.ellipse(u+r*cos(a),v+.6*r*sin(a),3+leaves()*4,2+leaves()*2,a,0,2*PI);c.fill()
    }
   }
   if(d>1)for(const s of [-1,1])branch(u,v,a+s*(.25+.46*rand()),l*.72,d*.61)
  }
  branch(403,h,-.14,76,14)
 }
 if(!map)return painted(512,256,draw)
 draw(map.image.getContext('2d'),512,256)
 map.needsUpdate=true
}
export function parlour(scene){
 const root=new T.Group();root.position.y=level;root.visible=false;root.name='parlour';scene.add(root)
 const k=masonry(),rand=dice(1865)
 const lime=0xe6dcc6,oak=0x9a7750,dark=0x66492f,old=0x82694c,iron=0x35302b
 const shade=(c,f=.3)=>new T.Color(c).multiplyScalar(1-f/2+f*rand()).getHex()
 // ---- Boards underfoot, limewashed walls with a brown foot, a ceiling on three beams.
 const walls=masonry();floor(root,k,wide,deep)
 const [wx]=inside.window,[,dz]=inside.door
 const rect=(a,b,c,d,holes)=>{const s=new T.Shape([[a,c],[b,c],[b,d],[a,d]].map(p=>new T.Vector2(...p)));for(const [e,f,g,h] of holes)s.holes.push(new T.Path([[e,g],[e,h],[f,h],[f,g]].map(p=>new T.Vector2(...p))));return s}
 walls.cut('plaster',lime,rect(-wide-.1,wide+.1,0,high+.1,[[wx-pane[0]/2,wx+pane[0]/2,sill,sill+pane[1]]]),0,0,deep,.42)
 walls.at(wide,0,0,PI/2,()=>walls.cut('plaster',lime,rect(-deep-.1,deep+.1,0,high+.1,[[-dz-.46,-dz+.46,.02,1.84]]),0,0,0,.3))
 walls.box('plaster',lime,0,high/2,-deep-.05,2*wide+.2,high+.2,.1);walls.box('plaster',lime,-wide-.05,high/2,0,.1,high+.2,2*deep+.2)
 for(let i=0;i<20;i++)k.box('wood',shade(0x6f563d),-wide+.15+i*.3,high+.03,0,.29,.05,2*deep)
 for(const z of [-1.7,0,1.7])k.box('wood',0x4f3a28,0,high-.07,z,2*wide,.17,.19)
 // Reuse the floor's grain atlas, with the grain along the longest edge.
 const timber=boards(53)
 let bevel=true
 const plank=(c,x,y,z,w,h,d)=>timber.board(c,x,y,z,w,h,d,h>w&&h>d?'y':d>w?'z':'x',bevel)
 // ---- Window: a deep sill, a frame and two wings opened into the evening.
 plank(old,wx,sill-.02,deep+.12,pane[0]+.14,.05,.5)
 for(const s of [-1,1])plank(old,wx+s*(pane[0]/2-.025),sill+pane[1]/2,deep+.24,.055,pane[1],.07)
 for(const y of [sill+.03,sill+pane[1]-.03])plank(old,wx,y,deep+.24,pane[0],.055,.07)
 const wings=masonry()
 for(const s of [-1,1])wings.at(wx+s*(pane[0]/2-.03),0,deep+.3,s*1.05,()=>{for(const [x,y,w,h] of [[0,.5,.04,.94],[-s*.42,.5,.04,.94],[-s*.21,.05,.42,.04],[-s*.21,.5,.42,.032],[-s*.21,.95,.42,.04]])wings.box('wood',old,x,sill+y,0,w,h,.032)})
 // ---- Bed: posts, boards, straw and a pillow filled last winter.
 const [bx,bz]=inside.bed,left=-2.9,right=-.86,near=bz-.46,back=bz+.46
 for(const [x,h] of [[left,1.08],[right,.86]]){for(const z of [near,back])plank(dark,x,h/2,z,.075,h,.075);plank(shade(oak),x,h-.2,bz,.04,.3,.86);plank(dark,x,h-.03,bz,.06,.055,.92)}
 for(const z of [near,back])plank(shade(oak),(left+right)/2,.31,z,right-left,.2,.04)
 k.box('plaster',0xcdbb93,(left+right)/2,.4,bz,right-left-.07,.2,.86);for(let i=0;i<40;i++){const x=left+.1+rand()*1.8;k.stick('stone',0xc9aa62,[x,.42,near-.012],[x+.06*(rand()-.5),.36+.05*rand(),near-.035],.004,.003,4)}
 bevel=false
 // ---- Table with a bench along the wall, a stool, what is left of the bread.
 const [tx,tz]=inside.table,long=ends[1]-ends[0],mid=(ends[0]+ends[1])/2
 for(let i=0;i<4;i++)plank(shade(oak),mid,.74,tz-.3+i*.2,long,.05,.192)
 for(const a of [-1,1])for(const b of [-1,1])plank(dark,mid+a*(long/2-.115),.36,tz+b*.3,.075,.72,.075)
 for(const b of [-1,1])plank(dark,mid,.66,tz+b*.31,long-.2,.1,.035)
 plank(shade(old),tx+.05,.45,-deep+.24,2.5,.055,.34);for(const a of [-1,0,1])plank(dark,tx+.05+a*1.05,.22,-deep+.24,.07,.44,.28)
 // Polished rims vary along the circumference. Keep the legs dark.
 function wornSeat(parts,parent,height,radius){
  const wood=parts.build(parent,false).children[0].geometry.attributes
  for(let i=0;i<wood.position.count;i++){
   const x=wood.position.getX(i),z=wood.position.getZ(i),y=wood.position.getY(i)
   const wear=smoothstep(hypot(x,z),radius-.018,radius)*smoothstep(y,height-.03,height-.009)
   const f=wear*(.55+.25*sin(45*x+12*z)+.2*cos(93*z))
   for(let j=0;j<3;j++)wood.color.array[3*i+j]+=f*[.19,.114,.051][j]
  }
 }
 const seat=masonry(),stool=new T.Group();stool.position.set(.02,0,-1.2);root.add(stool)
 seat.turned('wood',shade(old),0,.4,0,[[0,0],[.17,0],[.175,.04],[0,.045]],20);for(let i=0;i<3;i++){const a=i*2.1;seat.stick('wood',dark,[.15*cos(a),0,.15*sin(a)],[.09*cos(a),.41,.09*sin(a)],.017)}
 wornSeat(seat,stool,.445,.175)
 // A low one without a back always stands by her bed for whoever comes.
 const near1=masonry(),perch=new T.Group();root.add(perch)
 {
  near1.turned('wood',shade(old),0,perchHeight-.045,0,[[0,0],[.15,0],[.158,.01],[.16,.034],[.15,.045],[.06,.041],[0,.04]],24)
  for(let i=0;i<3;i++){const a=i*2.094+.5;near1.stick('wood',dark,[.15*cos(a),0,.15*sin(a)],[.085*cos(a),perchHeight-.03,.085*sin(a)],.019,.015)}
  wornSeat(near1,perch,perchHeight,.16)
 }
 // In front of the bed, or pushed aside when somebody needs the place.
 const pushed=aside=>{perch.position.set(...aside?[aside[0],0,aside[1]]:[inside.floor[0],0,inside.floor[1]])};pushed()
 // Another one at her elbow carries the book. It moves towards the head of the
 // bed when her mother sits on the edge.
 const near2=masonry(),side=new T.Group();side.name='side';root.add(side)
 {
  near2.turned('wood',shade(oak),0,sideHeight-.04,0,[[0,0],[.165,0],[.176,.008],[.18,.03],[.172,.04],[.08,.037],[0,.036]],28)
  for(let i=0;i<3;i++){const a=i*2.094+.35;near2.stick('wood',dark,[.165*cos(a),0,.165*sin(a)],[.095*cos(a),sideHeight-.03,.095*sin(a)],.018,.014)}
  for(let i=0;i<3;i++){const a=i*2.094+.35,b=a+2.094,r=.137;near2.stick('wood',dark,[r*cos(a),.24,r*sin(a)],[r*cos(b),.24,r*sin(b)],.009,.009)}
  wornSeat(near2,side,sideHeight,.18)
 }
 const sided=away=>side.position.set(inside.side[0]-(away?.33:0),0,inside.side[1]-(away?.08:0));sided()
 const laid=masonry(),table=new T.Group();root.add(table)
 laid.turned('stone',0x8a5a38,tx-.42,.765,tz-.08,[[0,0],[.055,0],[.085,.07],[.09,.12],[.06,.19],[.052,.215],[.062,.24],[.052,.24],[.042,.21],[0,.19]],22)
 laid.turned('stone',0xb98d58,tx+.1,.765,tz+.12,[[0,0],[.05,0],[.105,.05],[.11,.062],[.1,.06],[.05,.02],[0,.018]],22)
 laid.ball('plaster',0x9c6a3c,tx+.36,.8,tz-.1,.12,.06,.09,16);laid.box('plaster',0xe0c79c,tx+.27,.8,tz-.1,.006,.085,.13)
 laid.build(table,false)
 const tabletop=washes(table)
 for(const [x,z,w] of [[-.42,-.08,.27],[.1,.12,.32],[.36,-.1,.39]])tabletop.spot(tx+x,.766,tz+z,w,w*.87,0x211405,.72)
 tabletop.finish()
 for(const chair of [stool,perch,side]){
  const shade=washes(chair)
  shade.spot(0,.009,0,.68,.68,0x1e120a,.42)
  for(let i=0;i<3;i++){
   const angle=i*2.094+(chair===perch?.5:chair===side?.35:0)
   shade.spot(.15*cos(angle),.01,.15*sin(angle),.14,.14,0x1e120a,.81)
  }
  shade.finish()
 }
 // The book leaves its shade on the stool only while it lies there.
 const beneath=new T.Group();side.add(beneath);{const shade=washes(beneath);shade.spot(0,sideHeight+.001,0,.34,.3,0x211405,.75);shade.finish()}
 let lying=null
 // Candle in a tin holder.
 const candle=[tx-.12,.767,tz-.16]
 k.turned('stone',0x5b544a,...candle,[[0,0],[.06,0],[.065,.012],[.02,.014],[.018,.03],[0,.03]],18);k.turned('plaster',0xeadfbe,candle[0],candle[1]+.02,candle[2],[[0,0],[.013,0],[.012,.085],[0,.088]],12)
 k.stick('stone',0x37291b,[candle[0],.868,candle[2]],[candle[0]+.002,.886,candle[2]],.0015,.001,5)
 for(let i=0;i<5;i++)k.ball('plaster',0xe8d8ae,candle[0]+.011*cos(i*2),.855-.005*i,candle[2]+.011*sin(i*2),.004,.012+.005*i,.004,7)
 const halo=washes(root,true)
 halo.spot(candle[0],.9,candle[2],.34,.38,0xff9637,.53,0,true)
 const glow=halo.finish()
 const flame=new T.Mesh(new T.SphereGeometry(1,10,8).scale(.0065,.017,.0065),new T.MeshBasicMaterial({color:new T.Color(3.4,2,.8)}));flame.position.set(candle[0],candle[1]+.127,candle[2]);root.add(flame)
 const tips=flame.geometry.attributes.position
 for(let i=0;i<tips.count;i++){
  const f=1-tips.getY(i)*30
  tips.setXYZ(i,tips.getX(i)*f,tips.getY(i),tips.getZ(i)*f)
 }
 const [ox,oz]=inside.oven
 const smoke=motes(root,Array.from({length:14},(_,i)=>[ox-.08+.05*sin(i),1.58+.022*i,oz+.3+.04*cos(i)]).flat(),0xe2ddd1,.057)
 const snowCap=new T.Mesh(new T.SphereGeometry(1,16,8).scale(.48,.036,.12),new T.MeshStandardMaterial({color:0xe6ecf9}))
 snowCap.position.set(wx,sill+.04,deep+.325);root.add(snowCap);snowCap.visible=false
 const springTable=masonry()
 for(const x of [tx-.2,tx+.49]){
  springTable.turned('stone',x<tx?0x536953:0x9c533c,x,.766,tz+.17,[[0,0],[.045,0],[.052,.09],[.043,.09],[.038,.018],[0,.018]],16)
  // Half a ring whose ends stop inside the wall, so nothing shows in the cup.
  springTable.put('stone',new T.TorusGeometry(.026,.006,7,16,PI).scale(1,1.2,1).rotateZ(-PI/2-.078).translate(x+.0455,.815,tz+.17),0x845d43)
 }
 const cups=springTable.build(table,false)
 cups.visible=false
 // ---- Oven with a ledge to sit on, its mouth and a pot of cabbage soup.
 walls.box('plaster',0xd9cdb4,ox,.24,oz,1.5,.48,1.8);walls.box('plaster',0xe2d8c2,ox+.12,.88,oz-.1,1.25,.84,1.5);walls.box('plaster',0xcfc2a7,ox+.12,1.33,oz-.1,1.33,.07,1.58);walls.box('plaster',0xd6cab0,ox+.35,1.85,oz-.45,.55,1,.5)
 plank(old,ox-.72,.5,oz,.34,.045,1.78)
 for(const [y,z,h,w] of [[1.06,.2,.05,.54],[.86,-.05,.4,.05],[.86,.45,.4,.05]])k.box('stone',0x574c40,ox-.52,y,oz+z,.03,h,w)
 k.turned('stone',0x4b3b30,ox-.08,1.365,oz+.3,[[0,0],[.1,0],[.14,.07],[.135,.15],[.11,.18],[.12,.2],[.105,.2],[.1,.17],[0,.12]],22)
 k.turned('stone',0x9a6a42,ox+.32,1.365,oz+.42,[[0,0],[.06,0],[.09,.06],[.07,.13],[.06,.13],[0,.05]],20)
 // The chamber behind its mouth, with logs, embers and flames.
 const fire=ovenFire(root,[ox-.5225,.68,oz+.2],-PI/2,.455,.358)
 // What the fire throws on the ledge and on the floor in front of it.
 const cast=washes(root,true);cast.spot(ox-.72,.524,oz+.2,.32,.95,0xff7a24,.5,0);const spill=cast.finish()
 for(let i=0;i<9;i++)k.stick('wood',shade(0x7d6245),[ox-.55-.06*(i%3),.04+.075*(i/3|0),1.12-1.8-.1],[ox-.5-.06*(i%3),.045+.075*(i/3|0),-.28],.034,.032,6)
 for(let i=0;i<17;i++)k.ball('stone',i%3?0x473832:0x82766c,ox-.54,.693,oz+.015+.022*i,.019,.009+.01*sin(i)**2,.018,6)
 // ---- Door to the hall, a peg with a shawl, a broom, a chest.
 for(let i=0;i<5;i++)plank(shade(old),wide+.06,.93,dz-.36+i*.18,.045,1.82,.174);for(const y of [.4,1.5])plank(dark,wide+.03,y,dz,.03,.1,.84)
 for(const s of [-1,1])plank(dark,wide-.005,.94,dz+s*.5,.08,1.9,.09);plank(dark,wide-.005,1.88,dz,.08,.09,1.1);k.box('stone',iron,wide+.02,.98,dz-.34,.03,.14,.03)
 plank(dark,wide-.02,1.62,-.18,.03,.07,.6);for(const z of [-.36,-.18,0])k.stick('wood',dark,[wide-.03,1.62,z],[wide-.12,1.65,z],.011)
 k.stick('wood',0x9a8058,[2.86,.32,2.1],[2.93,1.5,2.24],.013);for(let i=0;i<34;i++){const a=i*2.4;k.stick('stone',0x9a7f4c,[2.86,.36,2.1],[2.83+.075*cos(a),.01,2.06+.075*sin(a)],.005,.004,4)}
 plank(shade(0x6f5a48),1.95,.24,2.2,1,.42,.46);plank(0x5b4736,1.95,.47,2.2,1.06,.05,.5);k.box('stone',iron,1.95,.36,1.965,.09,.13,.02)
 plank(old,wide+.05,.012,dz,.3,.03,.94)
 // ---- Straw from the bed, from the door and what the broom has left behind.
 straw(k,[[-1.85,1.75,1.1,.55,150],[-1.1,1.1,1.15,.4,130],[2.25,.85,.6,.6,95],[2.66,1.5,.2,.26,110,.05],[1.4,-.3,.6,.45,60],[-1.2,-1.2,1.2,.8,75],[0,.1,2.7,2.2,170]],9,
  // Hardly any on the rug, and what is there lies on top of it.
  (x,z,i)=>covered(x,z)?i%9?null:rug.top:0)
 // ---- The woven rug from the door to the far end of the bed.
 pokrovec(root,k)
 // ---- A plain cross over the bed, two small paintings on glass by the table.
 const cross=plainCross();cross.position.set(-wide,1.86,bz);cross.rotation.y=PI/2;root.add(cross)
 const print=new T.MeshStandardMaterial({map:pictureMap('journal-art/holy-pictures.jpg',4),roughness:.6})
 for(const [x,y,h,i] of [[-1.72,1.62,.34,1],[-1.2,1.58,.27,3]]){
  const w=h*2/3,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/5)
  k.box('wood',dark,x,y,-deep+.018,w+.05,h+.05,.036);const o=new T.Mesh(g,print);o.position.set(x,y,-deep+.038);root.add(o)
 }
 // ---- The passion flower that has never bloomed, on strings round the window.
 // Within her reach: ink and a quill.
 const ink=writing(root,[wx-.5,sill+.005,deep-.105])
 // A folded linen square with a red border and a small horn comb.
 // Leave the ink, the birdseed and the window latch clear.
 const linenX=wx+.135,linenZ=deep-.051
 k.at(linenX,sill+.006,linenZ,-.13,()=>{
  k.box('plaster',0xd6c6a9,0,.005,0,.188,.009,.118)
  k.box('plaster',0xf3e7cc,-.004,.012,.003,.184,.007,.109,.04)
  for(const z of [-.04,-.034])k.box('plaster',0x973b32,-.004,.016,z,.181,.001,.002,.04)
  for(let i=0;i<5;i++){
   const a=i*PI*.4
   k.ball('plaster',0x9f4338,-.071+.006*cos(a),.016,.031+.006*sin(a),.003,.0009,.003,6)
  }
  k.at(.014,.016,.006,.29,()=>{
   k.box('wood',0x704126,0,.003,0,.112,.006,.011)
   for(let i=-9;i<=9;i++)k.stick('wood',0x986039,[i*.006,.003,0],[i*.006,.002,.033],.0023,.001,5)
  })
 })
 const pot=[wx+.3,sill+.005,deep+.06]
 k.turned('stone',0xa3532f,...pot,[[0,0],[.066,0],[.092,.14],[.1,.145],[.1,.165],[.085,.165],[.08,.14],[0,.14]],22)
 const line=new T.CatmullRomCurve3([[pot[0],pot[1]+.14,pot[2]],[pot[0]+.09,1.3,deep+.03],[pot[0]+.17,1.62,deep-.02],[pot[0]+.2,1.95,deep-.025],[wx+.2,2.06,deep-.025],[wx-.15,2.03,deep-.025],[wx-.45,2.08,deep-.025],[wx-.66,1.93,deep-.025],[wx-.7,1.72,deep-.025]].map(p=>new V(...p)))
 k.put('stone',new T.TubeGeometry(line,60,.0055,5),0x5d6b33)
 const p=new V()
 const blade=leafBlade()
 // A raised, pale midrib on each leaf, batched with the stems.
 const vein=(x,y,z,s,a)=>{
  const points=[0,.25,.5,.75,1].map(f=>new V(0,-s*f,-.22*s*f*f-.0006)
   .applyEuler(new T.Euler(-.35+.35*sin(a*1.7),.55*cos(a),.55*sin(a*2.3),'XZY')).add(new V(x,y,z)))
  vine.put('stone',new T.TubeGeometry(new T.CatmullRomCurve3(points),4,.0007,3),0x92ad60)
 }
 const vine=masonry(),leaf=(x,y,z,s,a,c)=>{
  vein(x,y,z,s,a);vine.put('stone',blade.clone().scale(s*(.87+.19*sin(a)),s,-s).rotateX(-.35+.35*sin(a*1.7)).rotateZ(.55*sin(a*2.3)).rotateY(.55*cos(a)).translate(x,y,z),c)
  // Blade and midrib share an anchored base and a flexible tip.
  for(const g of vine.lists.stone.slice(-2)){
   const p=g.attributes.position,flex=new Float32Array(p.count)
   for(let i=0;i<p.count;i++)flex[i]=smoothstep(hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z),0,s)
   g.setAttribute('flex',new T.BufferAttribute(flex,1))
  }
 }

 for(let i=0;i<58;i++){line.getPoint((i+.7)/58,p);const a=i*2.4,r=.04+.025*rand();leaf(p.x+r*cos(a),p.y+r*sin(a)*.8,p.z-.03-.03*rand(),.05+.026*rand(),a,[0x69923c,0x769549,0x547536,0x89a74a][i%4])}
 for(const f of [.2,.52,.8]){line.getPoint(f,p);k.put('stone',new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>new V(p.x-.02-.009*i+.016*cos(i*1.1),p.y-.011*i,p.z-.05+.014*sin(i*1.1)))),30,.0023,4),0x7c8f47)}
 // The chest is outside the playable book and calendar surfaces.
 const reading=masonry(),winterVisit=masonry(),springGift=masonry()
 for(let i=0;i<2;i++)reading.at(1.72+i*.016,.495+i*.039,2.18,.13-i*.31,()=>{
  const cover=i?0x425349:0x833e28
  for(const y of [.003,.036])reading.box('wood',cover,0,y,0,.196,.006,.25)
  reading.box('plaster',0xd8bc8d,.002,.019,0,.182,.027,.236)
  reading.box('wood',cover,-.093,.019,0,.012,.034,.25)
  reading.box('plaster',0xad4941,.046,.017,-.134,.014,.002,.061)
 })
 // A few feathers caught against the rear edge after the winter gathering.
 for(let i=0;i<6;i++){
  const x=1.94+.069*i,z=2.32+.045*sin(i*7)
  winterVisit.at(x,.498,z,i*2.4,()=>{
   winterVisit.ball('plaster',0xffeed2,0,0,0,.011,.003,.03,8)
   winterVisit.stick('wood',0xb69b77,[0,.004,-.043],[0,.004,.021],.001,.0004,4)
  })
 }
 springGift.turned('stone',0x476c63,2.18,.495,2.17,[[0,0],[.055,0],[.079,.07],[.038,.14],[.04,.17],[.032,.17],[.028,.13]],20)
 springGift.turned('stone',0xf3da9c,2.18,.495,2.17,[[.048,.123],[.043,.133]],20)
 for(let i=0;i<11;i++){
  const a=i*2.4,x=2.18+.107*sin(a),z=2.17+.088*cos(a),y=.782+.054*sin(i*5)
  springGift.stick('wood',0x647135,[2.18,.643,2.17],[x,y,z],.002,.0016,5)
  for(let j=0;j<6;j++){
   const b=PI*j/3
   springGift.ball('plaster',i%3?0xfff2d4:0x8c86b0,x+.014*cos(b),y+.011*sin(b),z+.009*sin(b),.009,.008,.007,6)
  }
  springGift.ball('plaster',0xe8a738,x,y+.003,z-.004,.009,.009,.009,7)
 }
 const books=reading.build(root,false),down=winterVisit.build(root,false),bouquet=springGift.build(root,false)
 books.visible=down.visible=bouquet.visible=false
 // ---- The siskin in a cage bent from willow.
 const cage=[wx-.2,1.5,deep-.16],r=.13
 k.turned('wood',0x8a6a42,cage[0],cage[1]-.01,cage[2],[[0,0],[r+.012,0],[r+.012,.02],[0,.02]],20)
 for(let i=0;i<18;i++){const a=i/18*2*PI;k.put('wood',new T.TubeGeometry(new T.CatmullRomCurve3([[0,1],[.17,1],[.25,.7],[.29,0]].map(([h,f])=>new V(cage[0]+r*f*cos(a),cage[1]+h,cage[2]+r*f*sin(a)))),9,.0024+.0006*sin(a*7),4),0x886339)}
 k.put('wood',new T.TorusGeometry(r,.004,5,24).rotateX(PI/2).translate(cage[0],cage[1]+.16,cage[2]),0x7d5f3a);k.stick('wood',0x5e4a33,[cage[0],cage[1]+.29,cage[2]],[cage[0],high-.06,cage[2]],.0035,.0035,5);k.stick('wood',0x7d5f3a,[cage[0]-r,cage[1]+.08,cage[2]],[cage[0]+r,cage[1]+.08,cage[2]],.005,.005,6)
 plastered(walls.build(root,false).children[0],high,.27,wx,pane[0]/2,sill+pane[1])
 timber.build(root)
 const worn=dice(180)
 for(const x of [left,right])for(const z of [near,back]){
  k.box('wood',0xb59164,x,x===left?1.08:.86,z,.078,.008,.078)
  k.stick('stone',0x473224,[x,.32,z-.039],[x,.32,z-.041],.009,.008,7)
 }
 for(const x of [ends[0]+.115,ends[1]-.115])for(let i=0;i<4;i++)k.stick('stone',iron,[x,.764,tz-.3+i*.2],[x,.767,tz-.3+i*.2],.006,.005,7)
 for(const y of [.4,1.5])for(let i=-2;i<=2;i++)k.box('stone',iron,wide+.011,y,dz+i*.18,.006,.014,.014)
 // Soil, kiln marks, a few seeds and the ties on the willow.
 k.turned('stone',0x422f21,...pot,[[0,.152],[.078,.15],[.079,.145]],22)
 for(const h of [.035,.118,.15])k.put('stone',new T.TorusGeometry(.066+.026*Math.min(1,h/.14)+(h>.14?.008:0),.002,4,22).rotateX(PI/2).translate(pot[0],pot[1]+h,pot[2]),0xc77749)
 for(let i=0;i<23;i++){
  const a=i*2.4,r=.072*worn()
  k.box('stone',i%3?0x6a4830:0xa27b56,pot[0]+r*cos(a),pot[1]+.152,pot[2]+r*sin(a),.008,.005,.006)
 }
 for(let i=0;i<18;i++){
  const a=i*PI/9
  k.box('wood',0x604327,cage[0]+r*cos(a),cage[1]+.16,cage[2]+r*sin(a),.009,.012,.009)
  k.box('stone',0xc69b56,wx-.28+.21*worn(),sill+.007,deep-.11+.16*worn(),.006,.003,.004)
 }
 k.ball('stone',0xd1bb77,wx-.085,sill+.008,deep-.058,.022,.001,.006,8)
 k.stick('stone',0x806344,[wx-.11,sill+.009,deep-.058],[wx-.056,sill+.009,deep-.058],.0009,.0005,4)
 k.turned('wood',0x836043,cage[0]+.065,cage[1]+.013,cage[2],[[0,0],[.03,0],[.045,.032],[.038,.033],[0,.023]],12)
 k.build(root,false);const open=wings.build(root,false),green=vine.build(root,false).children[0],turn={value:0};green.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93})
 // Every leaf turns in its own time, some as far as brown.
 const breeze={value:0},draft={value:1}
 green.material.emissive.setHex(0x222b0a)
 green.material.onBeforeCompile=s=>{
  s.uniforms.turn=turn;s.uniforms.breeze=breeze;s.uniforms.draft=draft;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;attribute float flex;uniform float breeze,draft;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;float gust=draft*flex*sin(breeze+position.x*5.+position.y*3.);transformed.z+=.011*gust;transformed.x+=.005*gust*sin(.63*breeze);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;uniform float turn;').replace('#include <color_fragment>',`#include <color_fragment>
   vec3 leaf=floor(vRest*9.);float own=fract(sin(dot(leaf,vec3(12.9,78.2,37.7)))*4375.5),gone=smoothstep(own*.55,own*.55+.45,turn);
   float light=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,(own>.8?vec3(.5,.22,.06):own<.2?vec3(.42,.42,.07):vec3(.92,.58,.06))*(.75+light*5.),gone*.96);`)
 }

 // ---- Autumn: the wings are shut and rain runs down the panes. A bell hangs on
 // a cord from the beam, within her reach.
 const shut=new T.Group();shut.visible=false;root.add(shut)
 {
  const w=masonry(),mid=sill+pane[1]/2
  for(const s of [-1,1])for(const [x,y,a,b] of [[.03,.5,.045,.96],[.44,.5,.045,.96],[.235,.04,.42,.045],[.235,.5,.42,.032],[.235,.96,.42,.045]])w.box('wood',old,wx+s*x,sill+y,deep+.27,a,b,.036)
  w.build(shut,false)
  // Glass behind the wood, wet on its outer side.
  var glass=glazing(pane[0]-.06,pane[1]-.06,rand);glass.position.set(wx,mid,deep+.29);shut.add(glass)
 }
 const bell=new T.Group();bell.position.set(-1.6,1.78,1.6);bell.visible=false;root.add(bell)
 {
  const b=masonry();b.stick('wood',0xa58e66,[0,.42,0],[0,-.38,0],.0035,.0035,5);b.ball('wood',0xa58e66,0,-.38,0,.009,.012,.009)
  b.turned('stone',0xa8833f,0,-.47,0,[[.042,0],[.044,.006],[.03,.03],[.024,.058],[.012,.074],[0,.078]],20);b.turned('stone',0x6b5226,0,-.47,0,[[0,.07],[.022,.055],[.038,.002]],20);b.ball('stone',0x5a4a34,0,-.475,0,.009)
  b.build(bell,false)
 }
 const rope=new T.MeshStandardMaterial({color:0x9a6034})
 const cord=new T.Mesh(new T.CylinderGeometry(.003,.003,1,7),rope)
 const handle=new T.Mesh(new T.SphereGeometry(.014,12,8),rope)
 handle.scale.y=1.5;bell.add(cord,handle)
 const startCord=new T.Vector3(0,-.48,0),hanging=new T.Vector3(0,-.625,0),vertical=new T.Vector3(0,1,0)
 function pullCord(contact,f){
  const end=handle.position.copy(hanging)
  if(f>0)end.lerp(bell.worldToLocal(anchor.copy(contact)),f)
  cord.position.lerpVectors(startCord,end,.5)
  cord.scale.y=anchor.subVectors(end,startCord).length()
  cord.quaternion.setFromUnitVectors(vertical,anchor.normalize())
 }
 const small=siskin(),bird=small.root,crown=small.head;bird.position.set(cage[0]+.01,cage[1]+.085,cage[2]);root.add(bird)
 // ---- The ribbon from the fair on the post at her feet.
 const ribbon=new T.Group();ribbon.position.set(right,.74,near-.005);root.add(ribbon)
 {
  const red=new T.MeshStandardMaterial({color:0xb23a34,roughness:.6,side:T.DoubleSide})
  const band=(points,w)=>{const q=[],index=[];points.forEach(([x,y,z],i)=>{const a=i/(points.length-1);q.push(x-w/2,y,z,x+w/2,y+.004*sin(a*9),z);if(i)index.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setIndex(index);g.computeVertexNormals();ribbon.add(new T.Mesh(g,red))}
  const tie=new T.Mesh(new T.TorusGeometry(.055,.012,6,20).rotateX(PI/2),red);ribbon.add(tie)
  for(const s of [-1,1]){const loop=new T.Mesh(new T.TorusGeometry(.03,.0075,5,14),red);loop.scale.set(1.25,.75,.9);loop.position.set(s*.035,.01,-.058);loop.rotation.z=s*.4;ribbon.add(loop);band(Array.from({length:12},(_,i)=>[s*(.012+.0035*i),-.018*i,-.056-.006*sin(i*.9+s)]),.022)}
 }
 // ---- Wear on the boards, smoke on the walls and shadows under the furniture.
 const marks=washes(root),age=dice(77)
 for(let i=0;i<44;i++)marks.spot(age()*5.6-2.8,.006,age()*4.6-2.3,.3+age(),.2+.6*age(),i%4?0x4a3520:0xc7ab7c,.05+.1*age()*(i%4?1:.4),age()*PI)
 for(const [x,z,w,d,a] of [[(left+right)/2,bz,2.7,1.7,.75],[mid,tz,long+.55,1.2,.5],[tx,-deep+.24,3,.7,.55],[ox,oz,2.3,2.6,.7],[1.95,2.2,1.5,.9,.6],[.02,-1.2,.6,.6,.45],[0,-deep,6.4,.6,.4],[-wide,0,.6,5.2,.4],[wide,0,.6,5.2,.4]])marks.spot(x,.008,z,w,d,0x1d120a,a)
 // Occlusion on the mattress beneath the pillows, hips and quilt.
 for(const [x,w,d,a] of [[-2.65,1.05,1.28,.94],[-2.34,.94,1.05,.92],[-1.62,1.86,.97,.55]])
  marks.spot(x,.502,bz,w,d,0x331d10,a)
 marks.spot(linenX,sill+.006,linenZ,.28,.18,0x331d10,.7)
 // The cross, the candle and the mouth of the oven leave their trace on the lime.
 marks.spot(-wide+.004,1.805,bz+.009,.09,.48,0x2a1a0e,.5,PI/2,true);marks.spot(-wide+.005,1.885,bz+.009,.29,.09,0x2a1a0e,.5,PI/2,true)
 marks.spot(candle[0],1.75,-deep+.004,.7,1.2,0x4a3a2a,.16,0,true);marks.spot(ox-.518,1.17,oz+.2,.62,.36,0x1d140d,.55,-PI/2,true)
 for(const x of [left,right])for(const z of [near,back])marks.spot(x,.01,z,.32,.28,0x271804,.8)
 for(const a of [-1,1])for(const b of [-1,1])marks.spot(mid+a*(long/2-.115),.009,tz+b*.3,.29,.26,0x211505,.9)
 for(const [x,z,w] of [[pot[0],pot[2],.25],[wx-.5,deep-.105,.13]])marks.spot(x,sill+.006,z,w,w,0x271407,.8)
 marks.spot(candle[0],.766,candle[2],.25,.19,0x271407,.8)
 marks.spot(ox-.518,1.16,oz+.2,1.08,.67,0x26160d,.56,-PI/2,true)
 marks.spot(ox+.24,1.74,-deep+.012,1.8,2,0x33231b,.38,0,true)
 for(const x of [-wide+.003,wide-.003])marks.spot(x,1.06,-deep+.04,.85,4,0x391f0c,.35,PI/2,true)
 marks.spot(wide-.01,1,dz+.48,.53,2.2,0x382107,.34,-PI/2,true)
 for(const x of [-wide+.1,wide-.1])marks.spot(x,1.14,-deep+.003,1.14,4,0x391f0c,.23,0,true)
 const stains=marks.finish()
 const contact=()=>{const s=washes(root);s.spot(0,0,0,1,1,0x140c06,.62);const m=s.finish();m.position.y=.01;m.renderOrder=1;m.visible=false;return m}
 const under=Array.from({length:6},contact)
 const specks=[];for(let i=0;i<70;i++)specks.push(wx-.5+1.2*age(),.5+1.3*age(),deep-.2-1.6*age());const dust=motes(root,specks,0xffe2b4,.007)

 // ---- What the window shows and the patch of evening sun on the wall.
 const meadows=outlook(),fields=outlook(['#9aa4b2','#c3c4c0','#d9d3c2'],['#8a7449','#5e5535'],['#8b8a90','#a08a58','#8d7c64','#b8862f']),greens=outlook(['#7fa8d6','#c4dcea','#e2ecdf'],['#8fae58','#5c7d38'],['#8ea1a0','#9dbb62','#b3a483','#f1ece2']),snows=outlook(['#a9b4c6','#c9d0da','#d9dde3'],['#cfd6e2','#aab4c8'],['#9aa3b4','#dde3ec','#bcc5d3','#77727a'])
 const view=new T.Mesh(new T.PlaneGeometry(6.8,5).rotateY(PI),new T.MeshBasicMaterial({map:meadows}));view.position.set(wx,sill+.36,deep+2.3);root.add(view)
 const hedge=new T.Mesh(new T.PlaneGeometry(3.4,2.5).rotateY(PI),new T.MeshBasicMaterial({map:orchard(),transparent:true,depthWrite:false}))
 hedge.position.set(wx,sill+.45,deep+1.15);root.add(hedge)
 const patch=painted(128,128,c=>{c.fillStyle='#000';c.fillRect(0,0,128,128);c.translate(12,0);c.transform(.89,.065,-.09,.92,0,0);c.filter="blur(4px)";c.shadowBlur=13;c.shadowColor=c.fillStyle='#fff';c.fillRect(18,16,40,42);c.fillRect(70,16,40,42);c.fillRect(18,68,40,42);c.fillRect(70,68,40,42);c.fillStyle="#333";for(let i=0;i<12;i++){c.beginPath();c.ellipse(17+i*8,22+10*sin(i*.5),6,11,i,0,2*PI);c.fill()}})
 const beam=new T.Mesh(new T.PlaneGeometry(.95,.8),new T.MeshBasicMaterial({map:patch,color:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));beam.position.set(.55,1.42,-deep+.012);root.add(beam)

 // ---- Two lamps in every hour: the window and the candle. By day the candle is
 // out and its lamp is the daylight that comes back from the walls. The candle
 // burns only in the hours with `wick`.
 const bulbs=[0,1].map(()=>{const l=new T.PointLight(0xffffff,0,9,1.6);root.add(l);return l})
 bulbs[0].position.set(wx+.1,1.62,deep-.42);bulbs[1].position.set(candle[0],1.14,candle[2]+.23)
 const looks={
  vecer:{all:.8,tint:0xd2c4b6,win:4.2,warm:0xffc890,lamp:1.7,pane:[1.15,.98,.8],sun:1},
  sero:{all:.62,tint:0xa6a3bd,win:2.1,warm:0x9da6dd,lamp:3.6,pane:[.3,.31,.46],sun:0,wick:1},
  // Autumn: a wet noon, a yellow afternoon, the night with embers, a pale
  // morning and the evening after it.
  dest:{all:.72,tint:0xb9bdc4,win:3.1,warm:0xc6d0dc,lamp:1.2,pane:[.8,.84,.9],sun:0,rain:1},
  podzim:{all:.8,tint:0xd3c9b8,win:4,warm:0xffdcab,lamp:.9,pane:[1.2,1.08,.86],sun:.85,rain:.12},
  noc:{all:.27,tint:0x7f86b0,win:.55,warm:0x8d9ce0,lamp:3.3,pane:[.035,.045,.09],sun:0,rain:.5,oven:1},
  rano:{all:.66,tint:0xb4bccb,win:3.2,warm:0xc4d2ec,lamp:.6,pane:[.78,.86,1],sun:0,rain:.2},
  svicka:{all:.44,tint:0xa79ab0,win:.9,warm:0x8f9ad2,lamp:4.2,pane:[.1,.11,.2],sun:0,rain:.35,wick:1},
  // Winter: snow light, the evening by the oven and the candle, a clear morning.
  zima:{all:.76,tint:0xb7c0d2,win:3.5,warm:0xc9d8f2,lamp:1.1,pane:[.92,.98,1.1],sun:0,frost:.62},
  beseda:{all:.7,tint:0xb0a6ac,win:1.78,warm:0xffbe88,lamp:1.16,pane:[.06,.08,.17],sun:0,frost:.5,fire:1,wick:1},
  // The blue hour with ice on the panes.
  podvecer:{all:.5,tint:0x9da5c6,win:1.7,warm:0x93a4ea,lamp:3.3,pane:[.26,.32,.54],sun:0,frost:.8,wick:1},
  // Spring: the wings are open again and the sun is high, later it is low.
  navecer:{all:.8,tint:0xd2c6b8,win:4.2,warm:0xffd09c,lamp:1.4,pane:[1.18,1.02,.82],sun:1},
  jaro:{all:.88,tint:0xd3d2c6,win:4.6,warm:0xfff1d6,lamp:.5,pane:[1.32,1.34,1.22],sun:1},
  mraz:{all:.84,tint:0xc3c6d2,win:4.2,warm:0xffe2bc,lamp:.6,pane:[1.25,1.2,1.12],sun:.8,frost:.85}
 }
 for(const o of Object.values(looks)){o.rain??=0;o.oven??=0;o.frost??=0;o.fire??=0;o.wick??=0}
 let now={...looks.vecer},goal=now,speed=0,yellow=0
 const color=new T.Color()
 function look(name,seconds=0){goal=looks[name];speed=seconds?3/seconds:0;if(!seconds)settle(1)}
 function settle(f){
  const mix=(a,b)=>new T.Color(a).lerp(color.setHex(b),f).getHex()
  now={all:lerp(now.all,goal.all,f),win:lerp(now.win,goal.win,f),lamp:lerp(now.lamp,goal.lamp,f),sun:lerp(now.sun,goal.sun,f),rain:lerp(now.rain,goal.rain,f),oven:lerp(now.oven,goal.oven,f),frost:lerp(now.frost,goal.frost,f),fire:lerp(now.fire,goal.fire,f),wick:lerp(now.wick,goal.wick,f),tint:mix(now.tint,goal.tint),warm:mix(now.warm,goal.warm),pane:now.pane.map((v,i)=>lerp(v,goal.pane[i],f))}
 }
 // The siskin turns his head all the time and hops when he sings.
 const anchor=new T.Vector3();pullCord(null,0)
 let song=0,rung=0,tug=0,lesson=false,tiltFor=0,hopFor=0
 const ember=new T.Color(0xff7a30),taper=bulbs[1].position.clone(),bounce=new V(-.35,1.55,-.2),noon=new T.Color(),hearth=new V(ox-1.08,.86,oz+.25),pale=bulbs[0].position.clone(),blaze=new V(ox-1.02,1.05,oz+.6)
 const solid=[[-3,-.78,1.36,2.5],[ends[0],-.6,-2,-1.1],[-2.6,0,-2.5,-2],[1.25,3,-2.5,-.5],[1.4,2.5,1.9,2.5]]
 return {
  root,look,ribbon,bird,cage,ink,stool,perch,pushed,side,sided,bell,table,
  // All three stools where they belong, whoever moved them last.
  tidy(){stool.position.set(.02,0,-1.2);pushed();sided()},
  // The closed book on that stool, flat and a little askew.
  lay(book){lying=book;book.position.set(side.position.x+.01,level+sideHeight+.0265,side.position.z+.02);book.rotation.set(0,PI/2+.16,0)},
  // Summer with open wings, or autumn behind the panes. f turns the leaves of
  // the passion flower yellow, one after another.
  season(name,f=1,afterVisit=false){
   orchard(hedge.material.map,name)
   books.visible=name!=='leto'
   down.visible=name==='jaro'||name==='zima'&&afterVisit
   bouquet.visible=name==='jaro'
   const winter=name==='zima',autumn=name==='podzim'||winter;snowCap.visible=winter;cups.visible=name==='jaro';open.visible=!autumn;shut.visible=bell.visible=autumn;table.visible=true;view.material.map=winter?snows:autumn?fields:name==='jaro'?greens:meadows
   this.yellow(autumn?f:0);if(!autumn)stool.position.set(.02,0,-1.2)
  },
  yellow(f){yellow=turn.value=f},
  pullCord,ring(){rung=2.4},tug(f){tug=f},
  sing(seconds){song=seconds},
  react(action){
   lesson=action!=='rest';small.focus(lesson)
   if(!lesson){song=tiltFor=hopFor=0}
   if(action==='tilt')tiltFor=.72
   if(action==='hop')hopFor=.42
  },
  get singing(){return song>0},
  shades(list){under.forEach((m,i)=>{const s=list[i];m.visible=!!s;if(s){m.position.x=s[0];m.position.z=s[1];m.scale.set(s[2]??1,1,s[3]??s[2]??1)}})},
  passable(x,z){
   if(abs(x)>wide-.3||abs(z)>deep-.3||hypot(x-.02,z+1.2)<.45||hypot(x-perch.position.x,z-perch.position.z)<.36||hypot(x-side.position.x,z-side.position.z)<.38||extra&&hypot(x-extra[0],z-extra[1])<.46)return false
   return solid.every(([a,b,c,d])=>x<a-.26||x>b+.26||z<c-.26||z>d+.26)
  },
  // Something else in the way, such as the open case.
  block(at){extra=at},
  camera(pos,cam,yaw,pitch,view){
   if(view.firstPerson){cam.position.set(pos.x,level+1.61,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ');return}
   const above=view.overview.value
   cam.position.set(sin(yaw),0,cos(yaw)).multiplyScalar(above?.8:2.2).add(pos)
   this.keep(cam);cam.position.y=level+(above?2.12:clamp(1.85-pitch,1.2,2.08))
   cam.lookAt(pos.x-.7*sin(yaw),level+1,pos.z-.7*cos(yaw))
  },
  // Keeps a camera between the walls and out of the oven.
  keep(cam){
   const c=cam.position;c.x=clamp(c.x,-wide+.12,wide-.12);c.z=clamp(c.z,-deep+.12,deep-.12);c.y=min(c.y,level+high-.2)
   if(c.x>1.4&&c.z<-.52&&c.y<level+1.45){if(c.x-1.4<-.52-c.z)c.x=1.4;else c.z=-.52}
  },
  update(dt,t,sky){
   beneath.visible=!!lying?.visible&&abs(lying.position.y-level-sideHeight)<.06&&hypot(lying.position.x-side.position.x,lying.position.z-side.position.z)<.12
   if(speed)settle(1-Math.exp(-dt*speed))
   const lit=now.wick*(1-now.oven),f=1+(.06*sin(t*9)*sin(t*5.3)+.025*sin(t*23))*now.wick
   // Flames in the evening of the guests, low ones over the embers at night,
   // otherwise only a glimmer under the ash.
   const flames=max(now.fire,.42*now.oven),day=.2*now.all,blazing=fire.update(t,flames,.22+.78*max(now.fire,now.oven),day,day,day)
   spill.material.opacity=flames*blazing
   flame.visible=glow.visible=lit>.02;flame.scale.setScalar(max(.01,lit)**.5);flame.scale.y*=f;glow.material.opacity=.83*f*lit;flame.rotation.z=.12*sin(t*8)+.065*sin(t*19)
   sky.intensity=now.all;sky.color.setHex(now.tint);sky.groundColor.setHex(now.tint).multiplyScalar(.62)
   bulbs[0].color.setHex(now.warm);bulbs[0].intensity=now.win*lerp(1,blazing,now.fire);noon.setHex(now.warm);bulbs[1].color.setHex(0xffa850).lerp(noon,1-now.wick).lerp(ember,now.oven);bulbs[1].intensity=now.lamp*lerp(f,blazing,now.oven)
   // At night the only warmth comes from the mouth of the oven.
   bulbs[1].position.lerpVectors(bounce,taper,now.wick).lerp(hearth,now.oven);bulbs[0].position.lerpVectors(pale,blaze,now.fire)
   if(shut.visible){const u=glass.uniforms,[r,g,b]=now.pane;u.time.value=t;u.rain.value=now.rain;u.frost.value=now.frost;u.bright.value.setRGB(r*1.05+.03,g*1.05+.03,b*1.05+.03);u.dark.value.setRGB(r*.2,g*.2,b*.19)}
   rung=max(0,rung-dt)
   const elapsed=2.4-rung,swing=.26*Math.exp(-1.7*elapsed)*smoothstep(rung,0,.4)
   bell.rotation.z=swing*sin(elapsed*11);bell.rotation.x=.36*swing*sin(elapsed*11.5)
   // Keep the upper end of the cord fixed to the beam.
   bell.position.set(-1.6,2.2,1.6).sub(anchor.set(0,.42,0).applyQuaternion(bell.quaternion))
   bell.position.y-=.035*tug;bell.scale.y=1+.035*tug/.42
   smoke(t,.085*(now.fire+now.oven),.09)
   view.material.color.setRGB(...now.pane);hedge.material.color.copy(view.material.color);beam.position.x=.55+(now.sun-.85)*.8;beam.rotation.z=.06+.09*now.sun;beam.material.color.setRGB(.42*now.sun,.27*now.sun,.12*now.sun)
   stains.material.color.setScalar(min(1,now.all/.72)**1.4*(1-.5*now.rain))
   dust(t,.055+.54*now.sun,.12)
   draft.value=open.visible?.72+.28*sin(.74*t):0;if(open.visible)breeze.value+=dt*1.35
   bird.scale.y=1+.025*sin(t*4)+.065*max(0,sin(t*1.6))**18
   song=max(0,song-dt)
   const n=Math.floor(t*1.3),q=((sin(n*91.7)*4375.5)%1+1)%1
   tiltFor=max(0,tiltFor-dt);hopFor=max(0,hopFor-dt)
   const jump=hopFor/.42
   crown.rotation.z=.58*sin(PI*tiltFor/.72)
   crown.rotation.y=T.MathUtils.damp(crown.rotation.y,(lesson?.68:1.7)*(q-.5),14,dt)
   crown.rotation.x=song?-.35+.12*sin(t*31):.05;small.sing(song?.45+.55*sin(t*23):0)
   small.flutter(sin(PI*jump)*abs(sin(PI*jump*3)))
   bird.position.y=cage[1]+.085+.03*4*jump*(1-jump)+(song?.004*abs(sin(t*13)):0)
   bird.rotation.y=lesson?2.36+.07*sin(t*2):2.4+.5*sin(n*3.1)
  }
 }
 var extra
}
