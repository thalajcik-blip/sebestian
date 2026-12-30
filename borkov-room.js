// The parlour of the herdsman's cottage: six by five metres, worn boards with a
// little straw underfoot (borkov-boards.js), the bed under the window and an oven that is seldom hot. It stands at y=50. The
// window looks south (+z), the door leads east to the hall.
import * as T from 'three'
import {masonry,dice} from './brno-masonry.js'
import {washes,motes} from './brno-details.js'
import {plastered,floor,straw,plainCross} from './borkov-boards.js'
import {pictureMap} from './pictures.js'
import {leafBlade} from './borkov-flower.js'

const {sin,cos,PI,min,max,abs,hypot}=Math,V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils
export const level=50
const wide=3,deep=2.5,high=2.28
// Places in the room, [x, z].
export const inside={door:[2.35,.95],bed:[-1.75,1.93],head:[-2.35,1.95],floor:[-1.38,.86],kneel:[-1.3,.74],window:[-1.42,2.5],table:[-1.35,-1.5],ribbon:[-.86,1.5],oven:[2.2,-1.55],case:[-.42,1.22]}
const sill=.94,pane=[.94,1]
function painted(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map}
// The world in the window: sky, far hills, the road and the fence.
const outlook=(sky=['#8fa9cf','#f3cf9b','#f7dcae'],field=['#a88f5a','#5f6a34'],[hills,stubble,lane,crown]=['#a48f7a','#d8b566','#c2ad85','#5c6b34'])=>painted(256,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);[0,.4,.56].forEach((f,i)=>g.addColorStop(f,sky[i]));g.addColorStop(.57,field[0]);g.addColorStop(1,field[1]);c.fillStyle=g;c.fillRect(0,0,w,h)
 c.filter='blur(2.5px)';c.fillStyle=hills;c.beginPath();c.moveTo(0,150);for(let x=0;x<=w;x+=8)c.lineTo(x,132+9*sin(x*.03)+4*sin(x*.09));c.lineTo(w,150);c.fill()
 c.fillStyle=stubble;c.fillRect(0,146,w,26);c.fillStyle=lane;c.fillRect(0,178,w,13)
 c.fillStyle=crown;for(let i=0;i<9;i++){c.beginPath();c.arc(206+13*sin(i*2),112+15*cos(i*3.1),15,0,7);c.fill()}
 c.filter='blur(1px)';c.fillStyle='#8d7c66';for(let x=0;x<w;x+=11)c.fillRect(x,204,6,52);c.fillRect(0,216,w,4)
})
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
 // ---- Window: a deep sill, a frame and two wings opened into the evening.
 k.box('wood',old,wx,sill-.02,deep+.12,pane[0]+.14,.05,.5)
 for(const s of [-1,1])k.box('wood',old,wx+s*(pane[0]/2-.025),sill+pane[1]/2,deep+.24,.055,pane[1],.07)
 for(const y of [sill+.03,sill+pane[1]-.03])k.box('wood',old,wx,y,deep+.24,pane[0],.055,.07)
 const wings=masonry()
 for(const s of [-1,1])wings.at(wx+s*(pane[0]/2-.03),0,deep+.3,s*1.05,()=>{for(const [x,y,w,h] of [[0,.5,.04,.94],[-s*.42,.5,.04,.94],[-s*.21,.05,.42,.04],[-s*.21,.5,.42,.032],[-s*.21,.95,.42,.04]])wings.box('wood',old,x,sill+y,0,w,h,.032)})
 // ---- Bed: posts, boards, straw and a pillow filled last winter.
 const [bx,bz]=inside.bed,left=-2.9,right=-.86,near=bz-.46,back=bz+.46
 for(const [x,h] of [[left,1.08],[right,.86]]){for(const z of [near,back])k.box('wood',dark,x,h/2,z,.075,h,.075);k.box('wood',shade(oak),x,h-.2,bz,.04,.3,.86);k.box('wood',dark,x,h-.03,bz,.06,.055,.92)}
 for(const z of [near,back])k.box('wood',shade(oak),(left+right)/2,.31,z,right-left,.2,.04)
 k.box('plaster',0xcdbb93,(left+right)/2,.4,bz,right-left-.07,.2,.86);for(let i=0;i<40;i++){const x=left+.1+rand()*1.8;k.stick('stone',0xc9aa62,[x,.42,near-.012],[x+.06*(rand()-.5),.36+.05*rand(),near-.035],.004,.003,4)}
 // ---- Table with a bench along the wall, a stool, what is left of the bread.
 const [tx,tz]=inside.table
 for(let i=0;i<4;i++)k.box('wood',shade(oak),tx,.74,tz-.3+i*.2,1.35,.05,.192)
 for(const a of [-1,1])for(const b of [-1,1])k.box('wood',dark,tx+a*.56,.36,tz+b*.3,.075,.72,.075)
 for(const b of [-1,1])k.box('wood',dark,tx,.66,tz+b*.31,1.15,.1,.035)
 k.box('wood',shade(old),tx+.05,.45,-deep+.24,2.5,.055,.34);for(const a of [-1,0,1])k.box('wood',dark,tx+.05+a*1.05,.22,-deep+.24,.07,.44,.28)
 const seat=masonry(),stool=new T.Group();stool.position.set(.02,0,-1.2);root.add(stool)
 seat.turned('wood',shade(old),0,.4,0,[[0,0],[.17,0],[.175,.04],[0,.045]],20);for(let i=0;i<3;i++){const a=i*2.1;seat.stick('wood',dark,[.15*cos(a),0,.15*sin(a)],[.09*cos(a),.41,.09*sin(a)],.017)}
 seat.build(stool,false)
 const laid=masonry(),table=new T.Group();root.add(table)
 laid.turned('stone',0x8a5a38,tx-.42,.765,tz-.08,[[0,0],[.055,0],[.085,.07],[.09,.12],[.06,.19],[.052,.215],[.062,.24],[.052,.24],[.042,.21],[0,.19]],22)
 laid.turned('stone',0xb98d58,tx+.1,.765,tz+.12,[[0,0],[.05,0],[.105,.05],[.11,.062],[.1,.06],[.05,.02],[0,.018]],22)
 laid.ball('plaster',0x9c6a3c,tx+.36,.8,tz-.1,.12,.06,.09,16);laid.box('plaster',0xe0c79c,tx+.27,.8,tz-.1,.006,.085,.13)
 laid.build(table,false)
 // Candle in a tin holder.
 const candle=[tx-.12,.767,tz-.16]
 k.turned('stone',0x5b544a,...candle,[[0,0],[.06,0],[.065,.012],[.02,.014],[.018,.03],[0,.03]],18);k.turned('plaster',0xeadfbe,candle[0],candle[1]+.02,candle[2],[[0,0],[.013,0],[.012,.085],[0,.088]],12)
 const flame=new T.Mesh(new T.SphereGeometry(1,10,8).scale(.0065,.017,.0065),new T.MeshBasicMaterial({color:new T.Color(3.4,2,.8)}));flame.position.set(candle[0],candle[1]+.127,candle[2]);root.add(flame)
 // ---- Oven with a ledge to sit on, its mouth and a pot of cabbage soup.
 const [ox,oz]=inside.oven
 walls.box('plaster',0xd9cdb4,ox,.24,oz,1.5,.48,1.8);walls.box('plaster',0xe2d8c2,ox+.12,.88,oz-.1,1.25,.84,1.5);walls.box('plaster',0xcfc2a7,ox+.12,1.33,oz-.1,1.33,.07,1.58);walls.box('plaster',0xd6cab0,ox+.35,1.85,oz-.45,.55,1,.5)
 k.box('wood',old,ox-.72,.5,oz,.34,.045,1.78)
 k.box('stone',0x1a1310,ox-.512,.86,oz+.2,.02,.36,.42);for(const [y,z,h,w] of [[1.06,.2,.05,.54],[.86,-.05,.4,.05],[.86,.45,.4,.05]])k.box('stone',0x574c40,ox-.52,y,oz+z,.03,h,w)
 k.turned('stone',0x4b3b30,ox-.08,1.365,oz+.3,[[0,0],[.1,0],[.14,.07],[.135,.15],[.11,.18],[.12,.2],[.105,.2],[.1,.17],[0,.12]],22)
 k.turned('stone',0x9a6a42,ox+.32,1.365,oz+.42,[[0,0],[.06,0],[.09,.06],[.07,.13],[.06,.13],[0,.05]],20)
 const embers=new T.Mesh(new T.PlaneGeometry(.38,.13).rotateY(-PI/2),new T.MeshBasicMaterial({color:new T.Color(.95,.3,.07),transparent:true,opacity:.5}));embers.position.set(ox-.53,.75,oz+.2);root.add(embers)
 for(let i=0;i<9;i++)k.stick('wood',shade(0x7d6245),[ox-.55-.06*(i%3),.04+.075*(i/3|0),1.12-1.8-.1],[ox-.5-.06*(i%3),.045+.075*(i/3|0),-.28],.034,.032,6)
 // ---- Door to the hall, a peg with a shawl, a broom, a chest.
 for(let i=0;i<5;i++)k.box('wood',shade(old),wide+.06,.93,dz-.36+i*.18,.045,1.82,.174);for(const y of [.4,1.5])k.box('wood',dark,wide+.03,y,dz,.03,.1,.84)
 for(const s of [-1,1])k.box('wood',dark,wide-.005,.94,dz+s*.5,.08,1.9,.09);k.box('wood',dark,wide-.005,1.88,dz,.08,.09,1.1);k.box('stone',iron,wide+.02,.98,dz-.34,.03,.14,.03)
 k.box('wood',dark,wide-.02,1.62,-.18,.03,.07,.6);for(const z of [-.36,-.18,0])k.stick('wood',dark,[wide-.03,1.62,z],[wide-.12,1.65,z],.011)
 k.stick('wood',0x9a8058,[2.86,.32,1.72],[2.93,1.5,1.86],.013);for(let i=0;i<34;i++){const a=i*2.4;k.stick('stone',0x9a7f4c,[2.86,.36,1.72],[2.83+.075*cos(a),.01,1.68+.075*sin(a)],.005,.004,4)}
 k.box('wood',shade(0x6f5a48),1.95,.24,2.2,1,.42,.46);k.box('wood',0x5b4736,1.95,.47,2.2,1.06,.05,.5);k.box('stone',iron,1.95,.36,1.965,.09,.13,.02)
 k.box('wood',old,wide+.05,.012,dz,.3,.03,.94)
 // ---- Straw from the bed, from the door and what the broom has left behind.
 straw(k,[[-1.85,1.75,1.1,.55,150],[-1.1,1.1,1.15,.4,130],[2.25,.85,.6,.6,95],[2.66,1.5,.2,.26,110,.05],[1.4,-.3,.6,.45,60],[-1.2,-1.2,1.2,.8,75],[0,.1,2.7,2.2,170]])
 // ---- A plain cross over the bed, two small paintings on glass by the table.
 const cross=plainCross();cross.position.set(-wide,1.86,bz);cross.rotation.y=PI/2;root.add(cross)
 const print=new T.MeshStandardMaterial({map:pictureMap('journal-art/holy-pictures.jpg',4),roughness:.6})
 for(const [x,y,h,i] of [[-1.72,1.62,.34,1],[-1.2,1.58,.27,3]]){
  const w=h*2/3,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/5)
  k.box('wood',dark,x,y,-deep+.018,w+.05,h+.05,.036);const o=new T.Mesh(g,print);o.position.set(x,y,-deep+.038);root.add(o)
 }
 // ---- The passion flower that has never bloomed, on strings round the window.
 const pot=[wx+.3,sill+.005,deep+.06]
 k.turned('stone',0xa3532f,...pot,[[0,0],[.066,0],[.092,.14],[.1,.145],[.1,.165],[.085,.165],[.08,.14],[0,.14]],22)
 const line=new T.CatmullRomCurve3([[pot[0],pot[1]+.14,pot[2]],[pot[0]+.09,1.3,deep+.03],[pot[0]+.17,1.62,deep-.02],[pot[0]+.2,1.95,deep-.025],[wx+.2,2.06,deep-.025],[wx-.15,2.03,deep-.025],[wx-.45,2.08,deep-.025],[wx-.66,1.93,deep-.025],[wx-.7,1.72,deep-.025]].map(p=>new V(...p)))
 k.put('stone',new T.TubeGeometry(line,60,.0055,5),0x5d6b33)
 const p=new V()
 const blade=leafBlade()
 const vine=masonry(),leaf=(x,y,z,s,a,c)=>vine.put('stone',blade.clone().scale(s,s,-s).rotateX(-.35+.35*sin(a*1.7)).rotateZ(.55*sin(a*2.3)).rotateY(.55*cos(a)).translate(x,y,z),c)
 for(let i=0;i<58;i++){line.getPoint((i+.7)/58,p);const a=i*2.4,r=.04+.025*rand();leaf(p.x+r*cos(a),p.y+r*sin(a)*.8,p.z-.03-.03*rand(),.05+.026*rand(),a,[0x456529,0x587a34,0x375722,0x6a8a3f][i%4])}
 for(const f of [.2,.52,.8]){line.getPoint(f,p);k.put('stone',new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>new V(p.x-.02-.009*i+.016*cos(i*1.1),p.y-.011*i,p.z-.05+.014*sin(i*1.1)))),30,.0023,4),0x7c8f47)}
 // ---- The siskin in a cage bent from willow.
 const cage=[wx-.2,1.5,deep-.16],r=.13
 k.turned('wood',0x8a6a42,cage[0],cage[1]-.01,cage[2],[[0,0],[r+.012,0],[r+.012,.02],[0,.02]],20)
 for(let i=0;i<18;i++){const a=i/18*2*PI;k.put('wood',new T.TubeGeometry(new T.CatmullRomCurve3([[0,1],[.17,1],[.25,.7],[.29,0]].map(([h,f])=>new V(cage[0]+r*f*cos(a),cage[1]+h,cage[2]+r*f*sin(a)))),9,.0025,4),0x9c7d50)}
 k.put('wood',new T.TorusGeometry(r,.004,5,24).rotateX(PI/2).translate(cage[0],cage[1]+.16,cage[2]),0x7d5f3a);k.stick('wood',0x5e4a33,[cage[0],cage[1]+.29,cage[2]],[cage[0],high-.06,cage[2]],.0035,.0035,5);k.stick('wood',0x7d5f3a,[cage[0]-r,cage[1]+.08,cage[2]],[cage[0]+r,cage[1]+.08,cage[2]],.005,.005,6)
 plastered(walls.build(root,false).children[0],high,.27)
 k.build(root,false);const open=wings.build(root,false),green=vine.build(root,false).children[0],turn={value:0};green.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93})
 // Every leaf turns in its own time, some as far as brown.
 green.material.onBeforeCompile=s=>{
  s.uniforms.turn=turn;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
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
  const wet=painted(256,256,(c,W,H)=>{
   for(let i=0;i<190;i++){const x=rand()*W,y=rand()*H,q=.8+2.6*rand()**3;c.fillStyle='#ffffff';c.globalAlpha=.16+.3*rand();c.beginPath();c.ellipse(x,y,q,q*1.25,0,0,7);c.fill();c.fillStyle='#1b2430';c.globalAlpha=.22;c.beginPath();c.ellipse(x,y-q*.5,q*.8,q*.6,0,0,7);c.fill()}
   for(let i=0;i<16;i++){let x=rand()*W;const y=rand()*H,l=40+90*rand();c.strokeStyle='#ffffff';c.lineWidth=1.3+rand();c.globalAlpha=.2;for(const v of [y,y-H]){let u=x;c.beginPath();c.moveTo(u,v);for(let j=1;j<8;j++){u+=3*sin(j*2.1+i);c.lineTo(u,v+l*j/7)}c.stroke();c.globalAlpha=.42;c.beginPath();c.ellipse(u,v+l,2.3,3.6,0,0,7);c.fillStyle='#ffffff';c.fill();c.globalAlpha=.2}}
  });wet.wrapS=wet.wrapT=T.RepeatWrapping
  var drops=[0,1].map(i=>{const m=wet.clone();m.needsUpdate=true;m.repeat.set(i?1.6:1,i?1.6:1);const o=new T.Mesh(new T.PlaneGeometry(pane[0]-.06,pane[1]-.06).rotateY(PI),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,opacity:0}));o.position.set(wx,mid,deep+.25+.004*i);o.renderOrder=2+i;shut.add(o);return o})
 }
 // Winter: ferns of ice on the panes, thickest in the corners.
 const ice=new T.Mesh(new T.PlaneGeometry(pane[0]-.06,pane[1]-.06).rotateY(PI),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:painted(512,512,(c,W)=>{
  const g=c.createRadialGradient(W/2,W*.46,W*.16,W/2,W/2,W*.72);g.addColorStop(0,'#eaf2ff00');g.addColorStop(.55,'#e4eefc70');g.addColorStop(1,'#f2f7ffe6');c.fillStyle=g;c.fillRect(0,0,W,W)
  c.strokeStyle='#ffffff';c.lineCap='round'
  const fern=(x,y,a,l,n)=>{let u=x,v=y;const m=n>1?15:7;for(let i=0;i<m;i++){a+=.1*(rand()-.42);const s=l/m,f=1-i/m;c.lineWidth=.5+n*.8*f;c.globalAlpha=.22+.3*f;c.beginPath();c.moveTo(u,v);u+=s*cos(a);v+=s*sin(a);c.lineTo(u,v);c.stroke();if(n>0&&i>0)for(const q of [-1,1])fern(u,v,a+q*(.75+.2*rand()),l*.34*f+4,n-1)}}
  for(let i=0;i<22;i++){const a=i/22*2*PI+.2*rand(),x=W/2+W*.52*max(-1,min(1,1.35*cos(a))),y=W/2+W*.52*max(-1,min(1,1.35*sin(a)));fern(x,y,Math.atan2(W/2-y,W/2-x)+1.1*(rand()-.5),W*(.16+.2*rand()),2)}
 })}));ice.position.set(wx,sill+pane[1]/2,deep+.256);ice.renderOrder=4;ice.visible=false;shut.add(ice)
 const bell=new T.Group();bell.position.set(-1.6,1.78,1.6);bell.visible=false;root.add(bell)
 {
  const b=masonry();b.stick('wood',0xa58e66,[0,.42,0],[0,-.38,0],.0035,.0035,5);b.ball('wood',0xa58e66,0,-.38,0,.009,.012,.009)
  b.turned('stone',0xa8833f,0,-.47,0,[[.042,0],[.044,.006],[.03,.03],[.024,.058],[.012,.074],[0,.078]],20);b.turned('stone',0x6b5226,0,-.47,0,[[0,.07],[.022,.055],[.038,.002]],20);b.ball('stone',0x5a4a34,0,-.475,0,.009)
  b.build(bell,false)
 }
 const bird=new T.Group();bird.position.set(cage[0]+.01,cage[1]+.085,cage[2]);root.add(bird);const crown=new T.Group();crown.position.set(0,.052,.012);bird.add(crown)
 {
  const b=masonry(),h=masonry(),olive=0x8f9440,yellow=0xc9c247,black=0x23231c
  b.ball('stone',yellow,0,.032,.006,.021,.029,.026);b.ball('stone',olive,0,.038,-.012,.02,.026,.026);b.box('stone',black,0,.008,-.042,.013,.006,.04,0,.45);for(const s of [-1,1]){b.ball('stone',black,s*.02,.034,-.014,.005,.021,.026);b.ball('stone',yellow,s*.0225,.034,-.008,.004,.005,.017);b.stick('stone',0x6a5140,[s*.008,.008,.004],[s*.009,-.004,.006],.0016,.0014,4)}
  h.ball('stone',yellow,0,.008,0,.017,.016,.018);h.ball('stone',black,0,.017,.002,.0135,.009,.0155);h.put('stone',new T.ConeGeometry(.0045,.015,6).rotateX(PI/2).translate(0,.007,.024),0xb9a58a);for(const s of [-1,1])h.ball('stone',0x0a0806,s*.0145,.011,.009,.0026)
  b.build(bird,false);h.build(crown,false)
 }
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
 for(const [x,z,w,d,a] of [[(left+right)/2,bz,2.7,1.7,.75],[tx,tz,1.9,1.2,.5],[tx,-deep+.24,3,.7,.55],[ox,oz,2.3,2.6,.7],[1.95,2.2,1.5,.9,.6],[.02,-1.2,.6,.6,.45],[0,-deep,6.4,.6,.4],[-wide,0,.6,5.2,.4],[wide,0,.6,5.2,.4]])marks.spot(x,.008,z,w,d,0x1d120a,a)
 // The cross, the candle and the mouth of the oven leave their trace on the lime.
 marks.spot(-wide+.004,1.78,bz+.012,.13,.78,0x2a1a0e,.5,PI/2,true);marks.spot(-wide+.005,1.88,bz+.012,.46,.13,0x2a1a0e,.5,PI/2,true)
 marks.spot(candle[0],1.75,-deep+.004,.7,1.2,0x4a3a2a,.16,0,true);marks.spot(ox-.51,1.17,oz+.2,.62,.36,0x1d140d,.55,-PI/2,true)
 const stains=marks.finish()
 const contact=()=>{const s=washes(root);s.spot(0,0,0,1,1,0x140c06,.62);const m=s.finish();m.position.y=.01;m.renderOrder=1;m.visible=false;return m}
 const under=Array.from({length:6},contact)
 const specks=[];for(let i=0;i<70;i++)specks.push(wx-.5+1.2*age(),.5+1.3*age(),deep-.2-1.6*age());const dust=motes(root,specks,0xffe2b4,.007)

 // ---- What the window shows and the patch of evening sun on the wall.
 const meadows=outlook(),fields=outlook(['#9aa4b2','#c3c4c0','#d9d3c2'],['#8a7449','#5e5535'],['#8b8a90','#a08a58','#8d7c64','#b8862f']),greens=outlook(['#7fa8d6','#c4dcea','#e2ecdf'],['#8fae58','#5c7d38'],['#8ea1a0','#9dbb62','#b3a483','#f1ece2']),snows=outlook(['#a9b4c6','#c9d0da','#d9dde3'],['#cfd6e2','#aab4c8'],['#9aa3b4','#dde3ec','#bcc5d3','#77727a'])
 const view=new T.Mesh(new T.PlaneGeometry(3.4,2.5).rotateY(PI),new T.MeshBasicMaterial({map:meadows}));view.position.set(wx,sill+.45,deep+1.15);root.add(view)
 const patch=painted(128,128,c=>{c.fillStyle='#000';c.fillRect(0,0,128,128);c.shadowBlur=9;c.shadowColor=c.fillStyle='#fff';c.fillRect(18,16,40,42);c.fillRect(70,16,40,42);c.fillRect(18,68,40,42);c.fillRect(70,68,40,42)})
 const beam=new T.Mesh(new T.PlaneGeometry(.95,.8),new T.MeshBasicMaterial({map:patch,color:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));beam.position.set(.55,1.42,-deep+.012);root.add(beam)

 // ---- Two lamps in every hour: the window and the candle.
 const bulbs=[0,1].map(()=>{const l=new T.PointLight(0xffffff,0,9,1.6);root.add(l);return l})
 bulbs[0].position.set(wx+.1,1.62,deep-.42);bulbs[1].position.set(candle[0],1.2,candle[2]+.12)
 const looks={
  vecer:{all:.8,tint:0xd2c4b6,win:4.2,warm:0xffc890,lamp:1.7,pane:[1.15,.98,.8],sun:1},
  sero:{all:.62,tint:0xa6a3bd,win:2.1,warm:0x9da6dd,lamp:3.6,pane:[.3,.31,.46],sun:0},
  // Autumn: a wet noon, a yellow afternoon, the night with embers, a pale
  // morning and the evening after it.
  dest:{all:.72,tint:0xb9bdc4,win:3.1,warm:0xc6d0dc,lamp:1.2,pane:[.8,.84,.9],sun:0,rain:1},
  podzim:{all:.8,tint:0xd3c9b8,win:4,warm:0xffdcab,lamp:.9,pane:[1.2,1.08,.86],sun:.85,rain:.12},
  noc:{all:.27,tint:0x7f86b0,win:.55,warm:0x8d9ce0,lamp:3.3,pane:[.035,.045,.09],sun:0,rain:.5,oven:1},
  rano:{all:.66,tint:0xb4bccb,win:3.2,warm:0xc4d2ec,lamp:.6,pane:[.78,.86,1],sun:0,rain:.2},
  svicka:{all:.44,tint:0xa79ab0,win:.9,warm:0x8f9ad2,lamp:4.2,pane:[.1,.11,.2],sun:0,rain:.35},
  // Winter: snow light, the evening by the oven and the candle, a clear morning.
  zima:{all:.76,tint:0xb7c0d2,win:3.5,warm:0xc9d8f2,lamp:1.1,pane:[.92,.98,1.1],sun:0,frost:.62},
  beseda:{all:.62,tint:0xb0a6ac,win:2.1,warm:0xffb478,lamp:1.75,pane:[.06,.08,.17],sun:0,frost:.5,fire:1},
  // The blue hour with ice on the panes.
  podvecer:{all:.5,tint:0x9da5c6,win:1.7,warm:0x93a4ea,lamp:3.3,pane:[.26,.32,.54],sun:0,frost:.8},
  // Spring: the wings are open again and the sun is high, later it is low.
  navecer:{all:.8,tint:0xd2c6b8,win:4.2,warm:0xffd09c,lamp:1.4,pane:[1.18,1.02,.82],sun:1},
  jaro:{all:.88,tint:0xd3d2c6,win:4.6,warm:0xfff1d6,lamp:.5,pane:[1.32,1.34,1.22],sun:1},
  mraz:{all:.84,tint:0xc3c6d2,win:4.2,warm:0xffe2bc,lamp:.6,pane:[1.25,1.2,1.12],sun:.8,frost:.85}
 }
 for(const o of Object.values(looks)){o.rain??=0;o.oven??=0;o.frost??=0;o.fire??=0}
 let now={...looks.vecer},goal=now,speed=0,yellow=0
 const color=new T.Color()
 function look(name,seconds=0){goal=looks[name];speed=seconds?3/seconds:0;if(!seconds)settle(1)}
 function settle(f){
  const mix=(a,b)=>new T.Color(a).lerp(color.setHex(b),f).getHex()
  now={all:lerp(now.all,goal.all,f),win:lerp(now.win,goal.win,f),lamp:lerp(now.lamp,goal.lamp,f),sun:lerp(now.sun,goal.sun,f),rain:lerp(now.rain,goal.rain,f),oven:lerp(now.oven,goal.oven,f),frost:lerp(now.frost,goal.frost,f),fire:lerp(now.fire,goal.fire,f),tint:mix(now.tint,goal.tint),warm:mix(now.warm,goal.warm),pane:now.pane.map((v,i)=>lerp(v,goal.pane[i],f))}
 }
 // The siskin turns his head all the time and hops when he sings.
 let song=0,rung=0
 const ember=new T.Color(0xff7a30),taper=bulbs[1].position.clone(),hearth=new V(ox-1.08,.86,oz+.25),pale=bulbs[0].position.clone(),blaze=new V(ox-1.02,1.05,oz+.6)
 const solid=[[-3,-.78,1.36,2.5],[-2.1,-.6,-2,-1.1],[-2.6,0,-2.5,-2],[1.25,3,-2.5,-.5],[1.4,2.5,1.9,2.5]]
 return {
  root,look,ribbon,bird,cage,stool,bell,table,
  // Summer with open wings, or autumn behind the panes. f turns the leaves of
  // the passion flower yellow, one after another.
  season(name,f=1){
   const winter=name==='zima',autumn=name==='podzim'||winter;open.visible=!autumn;shut.visible=bell.visible=autumn;ice.visible=winter;table.visible=true;view.material.map=winter?snows:autumn?fields:name==='jaro'?greens:meadows
   this.yellow(autumn?f:0);if(!autumn)stool.position.set(.02,0,-1.2)
  },
  yellow(f){yellow=turn.value=f},
  ring(){rung=1.6},
  sing(seconds){song=seconds},
  get singing(){return song>0},
  shades(list){under.forEach((m,i)=>{const s=list[i];m.visible=!!s;if(s){m.position.x=s[0];m.position.z=s[1];m.scale.set(s[2]??1,1,s[3]??s[2]??1)}})},
  passable(x,z){
   if(abs(x)>wide-.3||abs(z)>deep-.3||hypot(x-.02,z+1.2)<.45||extra&&hypot(x-extra[0],z-extra[1])<.46)return false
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
   if(speed)settle(1-Math.exp(-dt*speed))
   const f=1+.06*sin(t*9)*sin(t*5.3)+.025*sin(t*23)
   sky.intensity=now.all;sky.color.setHex(now.tint);sky.groundColor.setHex(now.tint).multiplyScalar(.62)
   bulbs[0].color.setHex(now.warm);bulbs[0].intensity=now.win;bulbs[1].color.setHex(0xffa850).lerp(ember,now.oven);bulbs[1].intensity=now.lamp*f
   // At night the only warmth comes from the mouth of the oven.
   bulbs[1].position.lerpVectors(taper,hearth,now.oven);bulbs[0].position.lerpVectors(pale,blaze,now.fire);ice.material.opacity=now.frost;ice.material.color.setRGB(...now.pane.map(v=>min(1,v*1.05+.03)));flame.visible=now.oven<.5
   for(const [i,o] of drops.entries()){o.material.opacity=now.rain*(i?.55:.8);o.material.map.offset.y=(t*(i?.045:.02))%1}
   rung=max(0,rung-dt);bell.rotation.z=.32*rung*sin(t*11);bell.rotation.x=.12*rung*sin(t*9)
   view.material.color.setRGB(...now.pane);beam.material.color.setRGB(.42*now.sun,.27*now.sun,.12*now.sun);flame.scale.set(1,f,1);embers.material.opacity=.35+.12*now.oven+.3*now.fire+.2*f*sin(t*2.1)**2
   stains.material.color.setScalar(min(1,now.all/.72)**1.4*(1-.5*now.rain))
   dust(t,.1+.4*now.sun,.12)
   song=max(0,song-dt)
   const n=Math.floor(t*1.3),q=((sin(n*91.7)*4375.5)%1+1)%1
   crown.rotation.y=T.MathUtils.damp(crown.rotation.y,1.7*(q-.5),14,dt);crown.rotation.x=song?-.35+.12*sin(t*31):.05
   bird.position.y=cage[1]+.085+(song?.004*abs(sin(t*13)):0);bird.rotation.y=2.4+.5*sin(n*3.1)
  }
 }
 var extra
}
