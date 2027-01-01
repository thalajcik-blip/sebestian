// What passes from hand to hand in chapter V: the calendar with a circle round
// Christmas, the certificate over the bed, the sheet with seven names and the
// rosary Verunka made for herself. The names in the calendar are feast days,
// her notes stay unreadable. No year is written anywhere.
import * as T from 'three'
import {masonry,dice} from './brno-masonry.js'

const {sin,cos,PI,floor}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const script='"Snell Roundhand","Segoe Script","Bradley Hand",cursive'
const textured=c=>{const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map}
function aged(x,w,h,rand,n=260){
 x.fillStyle='#e9dfc6';x.fillRect(0,0,w,h)
 for(let i=0;i<n;i++){x.fillStyle=i%2?'#fff8e4':'#b79f74';x.globalAlpha=.05+.07*rand();x.beginPath();x.arc(rand()*w,rand()*h,3+22*rand(),0,7);x.fill()}
 x.globalAlpha=1
}
// A sheet of paper with whatever `draw` writes on it, its front looks to +z.
function sheet(w,h,draw,bend=1){
 const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d'),rand=dice(311)
 aged(x,c.width,c.height,rand)
 // Folded twice on its way.
 x.globalAlpha=.3;x.fillStyle='#8d7650';x.fillRect(0,c.height/2,c.width,2);x.fillRect(c.width/2,0,1.5,c.height);x.globalAlpha=.4;x.fillStyle='#fffaf0';x.fillRect(0,c.height/2+2,c.width,2);x.globalAlpha=1
 draw(x,c.width,c.height)
 const g=new T.PlaneGeometry(w,h,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,bend*(.05*w*(1-cos(p.getX(i)/w*2.4))+.004*sin(p.getY(i)/h*PI*2)))
 g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map:textured(c),roughness:.95}));o.visible=false
 // Nothing shines through to the back.
 const b=document.createElement('canvas');b.width=128;b.height=164;aged(b.getContext('2d'),128,164,rand,60);o.add(new T.Mesh(g,new T.MeshStandardMaterial({map:textured(b),roughness:.95,side:T.BackSide})));return o
}
// Four signatures, a drawing, a cross and a hoof.
export const seven=()=>sheet(.19,.25,(x,w)=>{
 const ink='#33261c';x.fillStyle=x.strokeStyle=ink;x.lineCap=x.lineJoin='round';x.textAlign='center'
 x.font='italic 600 37px Georgia,serif';x.fillText('Chtějí do Dědictví',w/2,56);x.font='italic 25px Georgia,serif';x.fillText('sv. Cyrila a Metoděje',w/2,90);x.fillRect(150,106,w-300,2)
 const hand=(text,px,y,size,tilt,slope,font=script)=>{x.save();x.translate(px,y);x.transform(1,tilt,slope,1,0,0);x.font=`${size}px ${font}`;x.textAlign='left';x.fillText(text,0,0);x.restore()}
 const row=i=>164+i*73;x.textAlign='left';x.font='italic 27px Georgia,serif'
 for(let i=0;i<7;i++){x.globalAlpha=.75;x.fillText(i+1+'.',44,row(i));x.globalAlpha=1}
 hand('Pilná',100,row(0),47,-.03,-.1);hand('Rézka',100,row(1),44,.03,.12);hand('Tonča',100,row(2),52,-.05,-.22);x.lineWidth=2.4;x.beginPath();x.moveTo(104,row(2)+14);x.bezierCurveTo(170,row(2)+32,210,row(2)-2,262,row(2)+12);x.stroke();hand('Havelka',100,row(3),40,.01,.02,'italic 600 40px Georgia,serif')
 // Fanynka can draw a dog.
 x.save();x.translate(108,row(4)-14);x.lineWidth=3.2
 const line=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
 x.beginPath();x.ellipse(52,0,38,13,-.03,0,7);x.stroke();for(const a of [24,36,68,80])line(a,10,a-2,30,a+4,31)
 x.beginPath();x.moveTo(15,-4);x.bezierCurveTo(-4,-12,-8,-26,4,-33);x.stroke()
 x.beginPath();x.arc(104,-16,15,0,7);x.stroke();line(116,-10,130,-8,129,-2,112,-3);line(94,-27,86,-14,95,-8);x.beginPath();x.arc(107,-19,2.5,0,7);x.fill();x.beginPath();x.arc(130,-7,3,0,7);x.fill()
 x.strokeStyle='#a5432f';line(121,-2,123,8,117,7,117,-2);x.restore()
 x.font='italic 22px Georgia,serif';x.globalAlpha=.8;x.fillText('Fanynka',312,row(4));x.fillText('Baruša, umí číst z očí',182,row(5));x.fillText('Stračena',230,row(6)+2);x.globalAlpha=1
 x.lineWidth=4.4;x.beginPath();x.moveTo(126,row(5)-34);x.lineTo(130,row(5)+8);x.moveTo(108,row(5)-18);x.lineTo(150,row(5)-22);x.stroke()
 // Two claws of a cow, pressed in soot.
 x.fillStyle='#4b3a2c';x.globalAlpha=.82;for(const s of [-1,1]){x.beginPath();x.moveTo(146+s*5,row(6)-42);x.bezierCurveTo(146+s*40,row(6)-34,146+s*38,row(6)+16,146+s*12,row(6)+22);x.bezierCurveTo(146+s*4,row(6)+14,146+s*9,row(6)-20,146+s*5,row(6)-42);x.fill()}
 x.globalAlpha=1
})
// The certificate from Prague: a printed frame, the family by hand and a stamp.
export const certificate=()=>sheet(.25,.32,(x,w,h)=>{
 const ink='#2f241b';x.strokeStyle=x.fillStyle=ink;x.textAlign='center'
 x.lineWidth=5;x.strokeRect(24,24,w-48,h-48);x.lineWidth=1.6;x.strokeRect(36,36,w-72,h-72)
 for(const [a,b] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]]){x.fillStyle='#e9dfc6';x.beginPath();x.arc(a,b,20,0,7);x.fill();x.fillStyle=ink;for(let i=0;i<8;i++){x.beginPath();x.ellipse(a+10*cos(i*PI/4),b+10*sin(i*PI/4),7,3.2,i*PI/4,0,7);x.fill()}}
 // Five stars of Saint John over the heading.
 for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.36,px=w/2+150*cos(a),py=232+150*sin(a);x.beginPath();for(let j=0;j<10;j++){const r=j%2?4.5:11,b=-PI/2+j*PI/5;x[j?'lineTo':'moveTo'](px+r*cos(b),py+r*sin(b))}x.closePath();x.fill()}
 x.font='600 47px Georgia,serif';x.fillText('Dědictví',w/2,182);x.font='italic 31px Georgia,serif';x.fillText('svatého Jana',w/2,224);x.fillRect(w/2-120,250,240,2)
 x.font=`66px ${script}`;x.fillText('Rod Pilných',w/2,346);x.lineWidth=2.6;x.beginPath();x.moveTo(116,366);x.bezierCurveTo(200,384,300,350,400,364);x.stroke()
 x.font='27px Georgia,serif';x.fillText('členové Dědictví',w/2,424);x.fillText('svatého Jana',w/2,458)
 x.font=`33px ${script}`;x.fillText('V Praze',158,556)
 // The stamp sits a little askew.
 x.save();x.translate(354,544);x.rotate(-.16);x.strokeStyle=x.fillStyle='#8d2f2a';x.globalAlpha=.82;x.lineWidth=5;x.beginPath();x.arc(0,0,54,0,7);x.stroke();x.lineWidth=1.8;x.beginPath();x.arc(0,0,44,0,7);x.stroke()
 x.fillRect(-3.5,-29,7,56);x.fillRect(-18,-15,36,7);for(let i=0;i<22;i++){const a=i/22*2*PI;x.beginPath();x.arc(49*cos(a),49*sin(a),2.2,0,7);x.fill()}x.restore();x.globalAlpha=1
},.35)

// ---- The calendar, open at December or at another month. It lies with the top of
// its page to -z. A month may bring one note that can be read, as [day, text, font], or several in `notes`.
const half=[.112,.158],rows=16,days={4:'Barbory',6:'Mikuláše',8:'Početí P. Marie',13:'Lucie',21:'Tomáše ap.',24:'Adama a Evy',25:'Narození Páně',26:'Štěpána',27:'Jana ev.',28:'Mláďátek',31:'Silvestra'}
const december={title:'Prosinec',days,red:25,ring:true}
export const may={title:'Květen',days:{1:'Filipa a Jakuba',3:'Nalezení sv. Kříže',4:'Floriána',13:'Serváce',14:'Bonifáce',16:'Jana Nepomuckého',25:'Urbana',30:'Ferdinanda'},note:[12,'Dnes pršelo a já to slyšela první.']}
const spotOf=day=>{const right=day>rows,i=(day-1)%rows;return [right?.037:-.075,-.0525+i*.0079,right]}
export function calendar(scene,{title,days,count=31,red,ring:ringed,note,notes=note?[note]:[]}=december){
 const root=new T.Group();root.visible=false;root.rotation.order='YXZ';scene.add(root)
 const W=1024,H=Math.round(W*half[1]/(2*half[0])),c=document.createElement('canvas');c.width=W;c.height=H
 {
  const x=c.getContext('2d'),rand=dice(1225),px=m=>(m/half[0]+1)*W/2,py=m=>(m/half[1]+.5)*H;aged(x,W,H,rand,520)
  // Thumbed corners, for she knows it by heart.
  for(const a of [0,W]){const g=x.createRadialGradient(a,H,10,a,H,250);g.addColorStop(0,'#8b6b3e90');g.addColorStop(1,'#8b6b3e00');x.fillStyle=g;x.fillRect(0,0,W,H)}
  const g=x.createLinearGradient(W/2-70,0,W/2+70,0);g.addColorStop(0,'#6b512e00');g.addColorStop(.5,'#5a4326a0');g.addColorStop(1,'#6b512e00');x.fillStyle=g;x.fillRect(W/2-70,0,140,H)
  x.fillStyle='#33271d';x.textAlign='center';x.font='600 50px Georgia,serif';x.fillText(title,W/4+6,66);x.font='italic 25px Georgia,serif';x.fillText(`má ${count} dní`,W*3/4,60);x.fillRect(54,86,W/2-108,2);x.fillRect(W/2+54,86,W/2-108,2)
  x.textAlign='left'
  for(let d=1;d<=count;d++){
   const [mx,mz,right]=spotOf(d),X=(right?W/2:0)+50,Y=py(mz)+9,feast=days[d];x.globalAlpha=1;x.font=(feast?'600 ':'')+'26px Georgia,serif';x.fillStyle=d===red?'#9a3428':'#33271d';x.fillText(d+'.',X,Y)
   const own=notes.find(n=>n[0]===d);if(own){x.save();x.fillStyle='#1d2a3c';x.font=own[2]??`700 29px ${script}`;x.fillText(own[1],X+42,Y+1,W/2-110);x.restore();continue}
   if(feast)x.fillText(feast,X+56,Y);else{x.globalAlpha=.5;x.fillRect(X+56,Y-9,60+90*rand(),7)}
   // Something she has added to the day, in pencil.
   if(rand()<.62&&!(ringed?d>22&&d<28:d===11||(feast?.length??0)>14)){x.globalAlpha=.55;x.strokeStyle='#4d5560';x.lineWidth=1.8;x.beginPath();let u=X+262,l=40+110*rand();x.moveTo(u,Y-6);while(l>0){const s=5+7*rand();x.quadraticCurveTo(u+s*.5,Y-6-11*rand(),u+s,Y-6+3*rand());u+=s+(rand()<.16?8:0);l-=s}x.stroke()}
  }
  x.globalAlpha=1
 }
 const paper=new T.MeshStandardMaterial({map:textured(c),roughness:.95,side:T.DoubleSide}),cloth=new T.MeshStandardMaterial({color:0x6a5136,roughness:.92,side:T.DoubleSide})
 // Two leaves with a cover under each, the right one turns over the left.
 const leaves=[],leaf=s=>{
  const g=new T.Group(),q=new T.PlaneGeometry(half[0],half[1],10,1).rotateX(-PI/2),p=q.attributes.position,uv=q.attributes.uv
  for(let i=0;i<p.count;i++){const f=p.getX(i)/half[0]+.5,u=s>0?f:1-f;p.setX(i,s*u*half[0]);p.setY(i,.005+.008*sin(PI*Math.min(1,u*1.2))*(1-.5*u));uv.setX(i,.5+s*u*.5)}
  q.computeVertexNormals();if(s<0){const n=q.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}
  const page=new T.Mesh(q,paper),back=new T.Mesh(new T.BoxGeometry(half[0]+.004,.003,half[1]+.006),cloth);back.position.x=s*(half[0]+.004)/2;page.receiveShadow=true;leaves.push(page);g.add(page,back);root.add(g);return g
 }
 leaf(-1);const turns=leaf(1)
 // The circle in red chalk, drawn a little past its beginning.
 const [cx,cz]=spotOf(25),n=72,at=f=>{const a=-2.2-2*PI*1.07*f;return [cx+(.038+.0012*sin(a*3))*cos(a),cz+(.0068+.0009*f)*sin(a)]}
 const ring=new T.BufferGeometry(),q=[],index=[]
 for(let i=0;i<=n;i++){const [a,b]=at(i/n),[u,v]=at((i+1)/n),l=Math.hypot(u-a,v-b)||1,w=.00075+.0003*sin(i*1.7),y=.0142;q.push(a-(v-b)/l*w,y,b+(u-a)/l*w,a+(v-b)/l*w,y,b-(u-a)/l*w);if(i)index.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
 ring.setAttribute('position',new T.Float32BufferAttribute(q,3));ring.setIndex(index)
 const chalk=new T.MeshBasicMaterial({color:0xa8382c,side:T.DoubleSide}),circle=new T.Mesh(ring,chalk);circle.renderOrder=2;circle.visible=!!ringed;turns.add(circle)
 const halo=document.createElement('canvas');halo.width=halo.height=64;{const x=halo.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#ffb067');g.addColorStop(.5,'#ff9a4a50');g.addColorStop(1,'#ff9a4a00');x.fillStyle=g;x.fillRect(0,0,64,64)}
 const shine=new T.Mesh(new T.PlaneGeometry(.12,.05).rotateX(-PI/2),new T.MeshBasicMaterial({map:textured(halo),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));shine.position.set(cx,.0146,cz);shine.renderOrder=3;turns.add(shine)
 const pale=new T.Color(0xa8382c),lit=new T.Color(0xff5a35),w=new V()
 return {
  root,turning:turns,
  // On the blanket, open towards whoever lies in the bed.
  show(at,tilt=.95){root.visible=!!at;if(at){root.position.set(...at);root.rotation.set(tilt,-PI/2,0)}},
  draw(f){ring.setDrawRange(0,6*floor(n*f));shine.visible=f>=1},
  glow(f){chalk.color.copy(pale).lerp(lit,f);shine.material.opacity=.5*f},
  // The curved pages lie flat under the cover.
  shut(f){turns.rotation.z=PI*.985*f;for(const o of leaves)o.scale.y=1-.8*f;turns.position.y=.006*f},
  // The middle of a day in the world.
  day(d){const [a,b,right]=spotOf(d);w.set(a,.014,b);return right?turns.localToWorld(w):root.localToWorld(w)},
  // The tip of the chalk in the world.
  tip(f){const [a,b]=at(f);return turns.localToWorld(w.set(a,.014,b))},
  middle(){return turns.localToWorld(w.set(cx,.014,cz))}
 }
}

// ---- Ten beads and a cross, as she threads them. It hangs from its origin.
export function rosary(){
 const root=new T.Group(),k=masonry(),drop=.17,half2=.034
 const spot=f=>{const a=f*2*PI;return [half2*sin(a)*lerp(.35,1,smoothstep(1-cos(a),0,1.4)),-drop*(1-cos(a))/2,.004*sin(a*3)]}
 for(let i=0;i<10;i++){const [x,y,z]=spot((i+1)/11);k.ball('wood',[0x9a6238,0x7f4f2d,0xab7443][i%3],x,y,z,.0098,.0098,.0098,14)}
 k.put('wood',new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>new V(...spot(i/40))),true),80,.0011,4),0xe9dfc6)
 k.stick('wood',0xe9dfc6,[0,-drop,0],[0,-drop-.016,0],.0011,.0011,4);k.box('wood',0x5d3a22,0,-drop-.044,0,.009,.058,.007);k.box('wood',0x5d3a22,0,-drop-.034,0,.034,.009,.007)
 k.build(root,false);root.visible=false;return root
}
