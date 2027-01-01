// Eight finds of chapter IV and their places, five on the square and three in
// the cell. A closeup is a scene of one step, so it can be skipped like any
// other. The finds are made up, unlike the history cards.
import * as T from 'three'
import {glint} from './spring-props.js'
import {sculpt,tint,matter,dice} from './spring-find-models.js?carved'
import {journal} from './find-journal.js'
import {masonry} from './brno-masonry.js'
import {columnAt,fountainAt} from './brno-square.js'
import {level,crossAt,wall} from './brno-jail.js'
import {me,reading} from './summer-scenes.js'

const {sin,cos,PI,hypot,min,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const entries=[
 ['Klíčová dírka','Dveře kostela jsou zamčené. Ale něco v nich přece je otevřené.','Sudy, pytle a na zdi ještě kousek modré malby. Snad hvězdy. Ty se odnést nedaly.','brno-keyhole','Podívat se dovnitř'],
 ['Včerejší věneček','Na schodech pod sochou zůstalo něco od včerejška.','Věneček ze včerejší slavnosti. Trochu zvadl, ale pořád voní.','brno-wreath','Zvednout věneček'],
 ['Kočka ve strážnici','Strážnice má kulatá okna. V jednom někdo spí.','Kočka pana strážníka. Ta nepotřebuje povolení k ničemu.','brno-cat','Prohlédnout okno'],
 ['Kavky pod bání','Podívej se nahoru, kde bývaly zvony.','Zvony jsou pryč, ale kavky zůstaly. A dělají rámusu za tři.','brno-jackdaws','Pozorovat věž'],
 ['Krejcar v kašně','Na dně kašny se něco leskne.','Někdo si tu něco přál. Nechám ho ležet, to přání není moje.','brno-coin','Podívat se do vody'],
 ['Čárky na zdi','V šatlavě někdo počítal dny.','Dvacet tři čárek. A pak už žádná. Doufám, že šel domů.','brno-tally','Prohlédnout čárky'],
 ['Myška','Pod pryčnou něco šustí.','Pátý vězeň. Ten jediný tu sedí dobrovolně.','brno-mouse','Nechat drobek'],
 ['Křížky uhlem','Prohlédni zeď, než odejdeš.','Čtrnáct křížků od pěti lidí. Snad je hned nezabílí.','brno-crosses','Prohlédnout křížky']
]

// What he says to each, cut out of the recording [file, from, to, decibels].
const spoken=[[.05,7.1,6],[7.25,11.75,5],[11.82,16.05,-.7],[16.07,20.65,-.6],[20.66,24.9,5.4],[24.92,29.38,6.7],[29.4,32.95,5.5],[33,37.32,4.8]].map(cut=>['finds',...cut])

// ---- Models.
function wreathModel(){
 const g=new T.Group(),k=sculpt(),rand=dice(816)
 for(let i=0;i<46;i++){
  const a=i/46*2*PI,r=.15+.018*(rand()-.5),y=.02+.014*rand(),dry=rand(),t=a+PI/2+.7*(rand()-.5),l=.05+.03*rand()
  k.ball(tint(0x66733c,0x8d7a42,dry),r*cos(a),y,r*sin(a),l*.6,.005,.014,0,-t,.5*(rand()-.5),8)
 }
 k.add(new T.TorusGeometry(.15,.011,6,40).rotateX(PI/2),0x6a5a35,0,.016,0)
 for(let i=0;i<9;i++){
  const a=i/9*2*PI+.2*rand(),x=.15*cos(a),z=.15*sin(a),c=[0xb98f86,0xcdbf9a,0x8d5a55][i%3]
  for(let j=0;j<6;j++){const b=j*PI/3;k.ball(c,x+.017*cos(b),.043+.004*sin(j*3),z+.017*sin(b),.014,.007,.011,.4*sin(b),0,-.4*cos(b),7)}
  k.ball(0x9a7a3a,x,.047,z,.008,.007,.008,0,0,0,7)
 }
 for(const s of [-1,1])k.limb(0x8a9cb4,[[.15,.03,s*.01],[.2,.02,s*.05],[.25,.008,s*.04],[.31,.006,s*.075]],t=>[.011,.002],14,6)
 k.build(matter(.95),g);return g
}
// Curled up asleep, her nose under the tail. Grey and white.
function catModel(){
 const g=new T.Group(),k=sculpt()
 const fur=(x,y,z,nx,ny)=>tint(0x6d6a66,0xa29c92,.45+.4*sin(x*70+sin(y*40)*1.4)+.25*max(0,ny)),white=0xe9e3d6
 k.ball(fur,0,.085,0,.185,.09,.105,0,0,0,26);k.ball(fur,.1,.09,.02,.085,.085,.09,0,0,0,20)
 k.ball(fur,-.115,.075,.065,.062,.052,.058,0,.35,0,20);k.ball(white,-.128,.06,.112,.027,.02,.02,0,0,0,12);k.ball(0xc48d84,-.128,.067,.131,.007,.005,.005,0,0,0,8)
 for(const s of [-1,1]){
  k.add(new T.ConeGeometry(.02,.042,6),fur,-.115+s*.034,.129,.058,-.15,0,-s*.25)
  k.limb(0x3a3430,[[-.115+s*.014,.083,.119],[-.115+s*.026,.079,.12],[-.115+s*.037,.084,.112]],()=>.0022,6,5)
 }
 k.limb(fur,[[.17,.06,.03],[.15,.04,.1],[.04,.032,.13],[-.07,.03,.135],[-.13,.032,.128]],t=>.024-.008*t,22,10);k.ball(white,-.135,.032,.127,.018,.017,.016,0,0,0,10)
 k.ball(white,-.05,.022,.095,.04,.018,.024,0,0,0,12)
 k.build(matter(.95),g);return g
}
function jackdaw(){
 const g=new T.Group(),k=sculpt(),black=0x1b1c22
 k.ball((x,y,z,nx,ny)=>tint(0x16171c,0x363a47,.5*max(0,ny)+.2),0,.1,0,.062,.066,.12,-.25,0,0,18)
 k.ball((x,y,z)=>tint(0x8d919a,0x24262d,smoothstep(z,.085,.125)),0,.175,.095,.046,.045,.05,0,0,0,16)
 k.add(new T.ConeGeometry(.013,.05,7).rotateX(PI/2),0x121215,0,.17,.162);k.ball(black,0,.085,-.14,.032,.011,.075,.12,0,0,10)
 for(const s of [-1,1]){k.ball(0xe8eef0,s*.036,.184,.122,.009,.009,.009,0,0,0,9);k.ball(0x0b0b0d,s*.041,.184,.126,.0055,.0055,.0055,0,0,0,7);k.stick(0x202025,[s*.022,.05,.01],[s*.024,0,.018],.005)}
 k.build(matter(.6),g)
 const wings=[-1,1].map(s=>{
  const w=new T.Group(),q=sculpt();w.position.set(s*.04,.125,.02)
  q.ball(0x24262d,s*.11,0,-.01,.115,.01,.065,0,0,0,12);for(let i=0;i<5;i++)q.ball(black,s*(.2+.018*i),0,-.05+.024*i,.07,.005,.015,0,s*(.5-.18*i),0,8)
  q.build(matter(.6),w);g.add(w);return w
 })
 // Folded along the back, or beating.
 g.userData.beat=f=>wings.forEach((w,i)=>{const s=i?1:-1;if(f===null)w.rotation.set(0,s*1.35,s*-.5);else w.rotation.set(0,0,s*f)})
 g.userData.beat(null);g.traverse(o=>{o.castShadow=false});return g
}
function nestModel(){
 const g=new T.Group(),k=sculpt(),rand=dice(77)
 for(let i=0;i<70;i++){const a=rand()*2*PI,r=.17+.05*rand(),y=.02+.13*rand(),t=a+PI/2+.8*(rand()-.5),l=.1+.08*rand(),x=r*cos(a),z=r*sin(a);k.stick(tint(0x4d3c2a,0x8f7a58,rand()),[x-l*cos(t),y,z-l*sin(t)],[x+l*cos(t),y+.05*(rand()-.5),z+l*sin(t)],.006,.004,5)}
 k.ball(0x5a4a34,0,.03,0,.17,.04,.17);k.build(matter(1),g);return g
}
function mouseModel(){
 const g=new T.Group(),k=sculpt(),fur=(x,y,z,nx,ny)=>tint(0xe3cbae,0x675342,.48+.54*ny+.055*sin(x*840+z*620))
 k.ball(fur,0,.026,0,.022,.024,.038,0,0,0,18);k.ball(fur,0,.031,.04,.015,.015,.024,.15,0,0,16);k.ball(0xd49a90,0,.028,.064,.0035,.003,.003,0,0,0,8)
 for(const s of [-1,1]){
  k.ball(fur,s*.014,.049,.031,.012,.013,.004,-.2,s*.32,0,16)
  k.ball(0xc8897e,s*.015,.049,.033,.009,.010,.003,-.2,s*.32,0,14)
  k.ball(0x140e0b,s*.011,.036,.05,.0038,.004,.0038,0,0,0,12)
  k.ball(0xfff7df,s*.012,.0376,.053,.001,.001,.001,0,0,0,7)
  k.ball(0xe4cbb0,s*.005,.027,.057,.006,.005,.006)
  k.ball(fur,s*.014,.018,-.012,.011,.014,.017)
  for(const [x,z,r] of [[.009,.041,.004],[.014,-.014,.005]]){
   k.ball(0xd9aa9c,s*x,.005,z,r,.004,.009,0,0,0,9)
   for(let j=-1;j<=1;j++)k.ball(0xe2b7a4,s*x+j*.0024,.003,z+.008,.0014,.002,.004,0,j*.15,0,7)
  }
  for(let j=-1;j<=1;j++)k.limb(0xeedbc0,[[s*.007,.028,.058],[s*.022,.029+j*.005,.061],[s*.038,.026+j*.01,.055+j*.005]],t=>.00058-.00038*t,6,4)
 }
 k.limb(0xc09185,[[0,.014,-.034],[.012,.006,-.07],[-.008,.004,-.105],[.016,.004,-.14]],t=>.0032-.002*t,18,6)
 k.build(matter(.9),g)
 const mesh=g.children[0],p=mesh.geometry.attributes.position,rest=p.array.slice()
 g.userData.move=(t,run,bite)=>{
  for(let i=0;i<p.count;i++){
   const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2]
   const paw=y<.011&&z>-.03?run*sin(34*t+Math.sign(x)*1.57+(z<0?PI:0)):0
   const tail=smoothstep(-z,.035,.14),nose=smoothstep(z,.02,.062)
   p.setXYZ(i,x+tail*.022*sin(7*t+z*28)+nose*.002*sin(17*t),
    y+.005*max(0,paw)-nose*bite*.017+smoothstep(y,.043,.061)*.002*sin(14*t+x*97),z+.009*paw+.002*nose*sin(22*t))
  }
  p.needsUpdate=true
 }
 return g
}
function coinModel(){
 const g=new T.Group(),k=sculpt()
 k.add(new T.CylinderGeometry(.026,.026,.004,28),(x,y,z)=>tint(0x7a4424,0xc98a52,.5+.4*sin(x*260)*sin(z*230)),0,.002,0);k.add(new T.TorusGeometry(.0235,.0018,6,28).rotateX(PI/2),0xd9a066,0,.0045,0)
 k.ball(0xd9a066,0,.0045,-.002,.009,.0016,.012,0,0,0,10);for(const s of [-1,1])k.ball(0xd9a066,s*.011,.0043,.001,.007,.0013,.009,0,s*.5,0,8)
 k.build(matter(.35,{metalness:.55}),g);return g
}
// What the keyhole shows: a storeroom under old paintings. It stands high above
// the square and its light is painted into the colours, so it looks the same at
// any hour and needs no lamp.
const storeAt=[0,120,0]
function storeroom(scene){
 const root=new T.Group();root.position.set(...storeAt);root.visible=false;scene.add(root)
 const k=masonry(),rand=dice(1787)
 for(let i=0;i<9;i++)for(let j=0;j<8;j++)k.box('stone',tint(0x8d8168,0xa99b80,rand()).getHex(),-3.2+.8*i,-.02,-3+.8*j,.785,.04,.785)
 function barrel(x,z,s=1){
  k.turned('wood',0x8a6038,x,0,z,[[.24*s,0],[.3*s,.22*s],[.32*s,.42*s],[.3*s,.62*s],[.24*s,.84*s],[0,.82*s]],22)
  for(const [r,y] of [[.262,.08],[.312,.28],[.312,.56],[.262,.76]])k.turned('stone',0x4a443c,x,y*s,z,[[r*s,-.025*s],[r*s+.012,0],[r*s,.025*s]],22)
 }
 barrel(-1.35,-1.7);barrel(-.6,-2.1);barrel(-1.02,-1.05,.85)
 const sack=(x,y,z,t=0)=>{k.at(x,y,z,t,()=>{k.ball('plaster',0xc3ab7c,0,.2,0,.27,.22,.2,18);k.ball('plaster',0xb89e6c,.02,.42,0,.13,.09,.11,14);k.turned('plaster',0xd2bd90,.02,.47,0,[[.05,0],[.1,.1],[.07,.09]],12)})}
 sack(.55,0,-1.75,.3);sack(1.15,0,-1.55,-.4);sack(.9,.34,-1.75,1);sack(1.7,0,-2,.1);sack(.35,0,-1.05,-.2)
 k.build(root,false)
 const sun=new V(1.4,3.6,.6),p=new V(),n=new V(),flat=new T.MeshBasicMaterial({vertexColors:true,fog:false})
 root.traverse(o=>{
  if(!o.isMesh)return
  o.material=flat
  const {position:a,normal:b,color:c}=o.geometry.attributes
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i);n.fromBufferAttribute(b,i)
   const to=sun.clone().sub(p),d=to.length(),strip=1-smoothstep(Math.abs(p.x-.35-.25*p.y),.35,1.1),f=.16+.1*max(0,n.y)+max(0,n.dot(to)/d)*(.22+.8*strip)
   c.setXYZ(i,c.getX(i)*f*1.12,c.getY(i)*f,c.getZ(i)*f*.84)
  }
 })
 // The wall: limewash that has come off a blue vault with golden stars.
 const s=document.createElement('canvas');s.width=1024;s.height=512;const c=s.getContext('2d')
 c.fillStyle='#75694f';c.fillRect(0,0,1024,512)
 for(let i=0;i<260;i++){c.fillStyle=`rgba(${rand()<.5?'150,136,106':'70,60,44'},.07)`;c.beginPath();c.ellipse(rand()*1024,rand()*512,20+70*rand(),12+40*rand(),rand()*3,0,7);c.fill()}
 c.save();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*2*PI,r=1+.16*sin(a*5+1)+.09*sin(a*11);c[i?'lineTo':'moveTo'](560+250*r*cos(a),190+135*r*sin(a))}c.closePath();c.fillStyle='#a08f6c';c.lineWidth=9;c.strokeStyle='#a5946f';c.stroke();c.clip()
 const blue=c.createLinearGradient(0,40,0,340);blue.addColorStop(0,'#3d6796');blue.addColorStop(1,'#2a4a70');c.fillStyle=blue;c.fillRect(0,0,1024,512)
 for(let i=0;i<13;i++){const x=345+(i%5)*105+(i%2)*32,y=82+(i/5|0)*92+14*sin(i*3),r=17+5*sin(i*7);c.fillStyle=i%4?'#e2b553':'#b98f48';c.beginPath();for(let j=0;j<16;j++){const a=j*PI/8,q=j%2?r*.38:r;c[j?'lineTo':'moveTo'](x+q*sin(a),y-q*cos(a))}c.fill()}
 for(let i=0;i<22;i++){c.fillStyle='#8f8061';c.beginPath();c.ellipse(320+rand()*480,60+rand()*270,4+16*rand(),3+9*rand(),rand()*3,0,7);c.fill()}
 c.restore()
 const shade=c.createRadialGradient(600,220,120,560,240,620);shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000c');c.fillStyle=shade;c.fillRect(0,0,1024,512)
 const map=new T.CanvasTexture(s);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const back=new T.Mesh(new T.PlaneGeometry(9,4.5),new T.MeshBasicMaterial({map,fog:false}));back.position.set(-.35,2.2,-3.2);root.add(back)
 const b=document.createElement('canvas');b.width=128;b.height=64;const q=b.getContext('2d'),g=q.createLinearGradient(0,0,128,0);g.addColorStop(0,'#0000');g.addColorStop(.5,'#ffe2a030');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,128,64)
 const beam=new T.Mesh(new T.PlaneGeometry(1.5,4.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(b),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}));beam.position.set(.85,1.7,-1.35);beam.rotation.z=-.36;root.add(beam)
 return root
}

// inside() tells whether he is in the cell, away() that the chapter ends in Borkov, allowed() that nothing else goes on.
export function finds({play,cell,done,audio,inside,away,allowed,store}){
 const {scene,cam,pos,player,spots,scenes,close,shot}=play
 const book=journal(audio,'1850',entries,'Brno'),gold=glint(),[cx,cz]=columnAt,[fx,fz]=fountainAt
 const put=(o,x,y,z,turn=0,parent=scene)=>{o.position.set(x,y,z);o.rotation.y=turn;parent.add(o);return o}
 const wreath=put(wreathModel(),cx+2.36,.2,cz+.04,.4);wreath.rotation.set(0,.4,-.32)
 const cat=put(catModel(),-2.47,1.45,4.75,-PI/2)
 {const k=masonry();k.box('stone',0xcbbfa6,-2.45,1.42,4.75,.34,.06,.82);k.build(scene,false)}
 const nest=put(nestModel(),-5.68,15.03,1.36),daws=[jackdaw(),jackdaw(),jackdaw()]
 put(daws[0],-5.72,15.13,1.36,-PI/2-.5);put(daws[1],-5.78,15.03,.92,-PI/2+.7);put(daws[2],-8,16.6,1,0)
 const coin=put(coinModel(),fx+1.08,.842,fz+.22,.5);coin.scale.setScalar(1.35)
 const over=new T.Mesh(new T.CircleGeometry(.05,24).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x4d6a6e,transparent:true,opacity:.36,roughness:.12,depthWrite:false}));put(over,fx+1.08,.852,fz+.22)
 const mouse=put(mouseModel(),1.45,0,-1.5,0,cell.root),crumb=put(new T.Mesh(new T.SphereGeometry(.011,8,6),new T.MeshStandardMaterial({color:0xd9b779,roughness:1})),1.02,.012,-1.02,0,cell.root)
 let stopMouse=null
 mouse.scale.setScalar(1.25);mouse.traverse(o=>{if(o.isMesh)o.material.color.setScalar(1.9)});mouse.visible=crumb.visible=false
 const store1=storeroom(scene),hole=document.createElement('div')
 hole.id='keyhole';hole.hidden=true
 hole.innerHTML='<svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill-rule="evenodd" d="M-600-600H600V600H-600zM-13 6-27 74H27L13 6A40 40 0 1 0-13 6Z" fill="#0b0705"/><path d="M-13 6-27 74H27L13 6A40 40 0 1 0-13 6Z" fill="none" stroke="#6b4c2c" stroke-width="2.4"/></svg>'
 document.body.append(hole)
 // Place, reach and view of each. Where p and stand differ, he looks from afar.
 const see=(a,b)=>{cam.position.set(...a);cam.lookAt(...b)},far=()=>max(1,.8/cam.aspect)
 const inCell=(a,b)=>see([a[0],a[1]+level,a[2]],[b[0],b[1]+level,b[2]])
 const targets=[
  {p:[-6.18,1.25,.12],stand:[-6.95,0],r:1.3,star:.14,open:()=>done.has('kostel'),view(t){see([.05+.05*sin(t*.5),storeAt[1]+1.45,1.9],[.05+.2*sin(t*.42),storeAt[1]+.3,-3])},
   begin(){store1.visible=true;hole.hidden=false},finish(){store1.visible=false;hole.hidden=true},visible(v){hole.hidden=!v}},
  {p:[cx+2.36,.22,cz+.04],r:1.5,star:.3,view(t){const k=far()*(1-.015*t);see([cx+2.36+.66*k,.22+.6*k,cz+.1],[cx+2.38,.19,cz+.04])}},
  {p:[-2.5,1.55,4.75],r:1.5,star:.5,view(t){const k=far()*(1-.02*t);see([-2.5-.92*k,1.72,4.75+.22*k],[-2.45,1.55,4.75])}},
  {p:[-5.7,15.2,1.3],stand:[-11.4,3.4],r:2.6,star:1.6,big:1.7,view(t){{const k=far();see([-5.8-(2.1-.03*t)*k,15.75,1.15+1.6*k],[-5.85,15.3,1.1])}}},
  {p:[fx+1.08,.86,fz+.22],r:1.75,star:.34,view(t){const k=far()*(1-.02*t);see([fx+1.08+.2*k,.86+.44*k,fz+.22+.26*k],[fx+1.08,.85,fz+.22])}},
  {p:[.45,1.3+level,1.96],r:1.05,stand:[.45,1.35],star:.3,cell:true,view(t){inCell([.42-.02*t,1.38,.98/far()+.1],[.47,1.3,2])}},
  {p:[1.1,.1+level,-1.1],r:.85,stand:[.95,-.85],star:.3,cell:true,view(t){const k=1-.02*min(t,5);inCell([1.02-.27*k*far(),.2*k*far()+.02,-1.02+.33*k*far()],[1.07,.035,-1.09])},
   begin(){
    crumb.visible=mouse.visible=true
    stopMouse=audio.voices?.effects.start('mouse',.12)
    if(!stopMouse)audio.packSound('paper')
   },act(t){
    const a=smoothstep(t,.48,1.28),b=smoothstep(t,1.85,2.52),f=.55*a+.45*b
    const run=sin(PI*a)+sin(PI*b),eat=smoothstep(t,2.48,2.73),bite=eat*(.84+.16*sin(19*t))
    mouse.position.set(lerp(1.62,1.077,f)+.042*sin(PI*f),.002+run*.003*Math.abs(sin(t*34)),lerp(-1.6,-1.077,f))
    mouse.rotation.y=-.78+.22*sin(t*5)*(1-b)+.03*sin(t*12)
    mouse.userData.move(t,run,bite)
    crumb.scale.setScalar(1-.8*smoothstep(t,2.6,4.7))
    crumb.position.y=.012+.005*(eat-bite)*3
   },
   finish(){stopMouse?.(.08);stopMouse=null;crumb.visible=false;mouse.visible=false}},
  {p:[crossAt(7)[0],1.42+level,wall+.05],r:1.7,stand:[-.7,-1.4],star:.32,cell:true,open:()=>done.has('krizky'),view(t){const x=lerp(-2,.45,smoothstep(t,.4,5));inCell([x+.25,1.45,-.75*(cam.aspect<1?.7:1)],[x,1.42,-2])}}
 ].map((t,id)=>{const s=new T.Sprite(gold);s.visible=false;scene.add(s);return {open:()=>true,...t,id,s}})
 // Jackdaws say their name, one to four calls at once. Returns how long it takes.
 const calls=[[.03,2.4],[2.63,4.25],[4.48,5.83],[6.06,6.96],[7.19,9.54]]
 let caw=0,call=0
 function chatter(level){
  call=(call+1+(Math.random()*4|0))%5
  const [from,to]=calls[call]
  if(audio.voices?.effects.start('jackdaws',.02,[from,to],level/.3,.97+.06*Math.random()))return to-from
  for(let i=0;i<2+(Math.random()*2|0);i++)audio.sing(690+130*Math.random(),'a',.085,{delay:.14*i+.05*Math.random(),level,size:1.5,side:.5*(Math.random()-.5)})
  return .5
 }
 for(const t of targets)scenes['nalez'+t.id]=[{
  lines:[[.3,me,entries[t.id][2],spoken[t.id]]],end:max(4.6,audio.voices?.length(spoken[t.id],reading(entries[t.id][2]),.4)??reading(entries[t.id][2]))+1,skip:'Zpět do hry',cut:t.id===0?'in out':'',visible:t.visible,
  begin(){book.hush();t.begin?.();caw=0},act(dt,time){t.act?.(time)},
  view(who,time){player.root.visible=false;t.view(time)},
  finish(){t.finish?.();if(!book.found.has(t.id)){book.record(t.id);store()}}}]
 const ready=t=>!book.found.has(t.id)&&allowed()&&!!t.cell===inside()&&t.open()
 const from=t=>t.stand??[t.p[0],t.p[2]]
 for(const t of targets)spots.unshift({inside:!!t.cell,near:()=>ready(t)&&close(...from(t),t.r),prompt:()=>entries[t.id][4],act:()=>play.begin('nalez'+t.id)})
 let time=0
 play.extras.push(dt=>{
  time+=dt
  for(const t of targets){
   const [x,z]=from(t),d=hypot(pos.x-x,pos.z-z)
   t.s.visible=!play.step&&ready(t)&&d<max(5.6,t.r+3)
   if(!t.s.visible)continue
   t.s.position.set(t.p[0]-(t.id===2||t.id===0?.16:0),t.p[1]+t.star+.042*sin(time*3+t.id),t.p[2]);t.s.scale.setScalar((t.big??(t.cell?.17:.25))*(.84+.27*cos(time*3+t.id)))
  }
  if(inside()||away())return
  // One of the birds is always on the wing, the others only seen near by.
  const near=play.step||hypot(pos.x+5,pos.z)<26;daws[2].visible=near
  if(!near)return
  const a=time*.75,r=2.7+.5*sin(time*.4);daws[2].position.set(-6.4+r*cos(a),16.4+.5*sin(time*1.1),1.2+r*sin(a));daws[2].rotation.set(0,-a-PI*.02,-.3,'YXZ');daws[2].userData.beat(.15+.75*sin(time*13)*(.55+.45*sin(time*.9)))
  daws[0].rotation.y=-PI/2-.5+.5*sin(time*.9);daws[1].rotation.x=.18*max(0,sin(time*2.1))**4
  caw-=dt
  const under=hypot(pos.x+8,pos.z-2)
  if(caw<=0&&(play.step===scenes.nalez3?.[0]||!play.step&&under<19))caw=chatter(play.step?.3:.14*(1-T.MathUtils.smoothstep(under,7,19)))+(play.step?.6:4+5*Math.random())
 })
 // Doors shut out the square, the birds with it.
 return {book,open:()=>book.open(),
  restore(list){for(const id of list)if(entries[id])book.found.add(id);book.count()},
  get list(){return [...book.found]}}
}
