// Chapter V, spring: Šebestián comes back later than he promised. Verunka does
// not need him any more, her room is full, and this time she reads to him. She
// gives him seven names for the Dědictví, finds her own answer to the question
// from the summer and names what is in the passion flower. Then a message comes
// from Blažovice and for the first time in his life he runs.
// The question and its answer are ours, after what Kosmák tells about her. The
// message is made up. What she reads is retold after Mark 2, 1-4, and stops
// before anybody is healed.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {at} from './pastouska.js'
import {road} from './borkov-ground.js'
import {height} from './borkov-yard.js'
import {level,inside} from './borkov-room.js'
import {name as ve,face} from './borkov-verunka.js'
import {masonry,dice} from './brno-masonry.js'
import {names,places} from './borkov-guests.js'
import {passion,bloomAt} from './borkov-flower.js'

const {sin,cos,atan2,hypot,min,max,abs,PI,floor}=Math,{smoothstep,lerp,damp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná',look=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]),bz=inside.bed[1]
export const order=['jaro','pozde','plno','jmena','kcemu','kvet','vzkaz','domu']
const spoken=text=>.9+text.split(/\s+/).length/2.4
function talk(...lines){
 let t=0
 const timed=lines.map(([who,text,rest=0])=>{const start=t;t+=spoken(text)+rest;return [start,who,text]})
 return {lines:timed,end:t+.3}
}
const script='"Snell Roundhand","Segoe Script","Bradley Hand",cursive'
// A sheet of paper with whatever `draw` writes on it, its front looks to +z.
function sheet(w,h,draw){
 const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d'),rand=dice(311)
 x.fillStyle='#e9dfc6';x.fillRect(0,0,c.width,c.height)
 for(let i=0;i<260;i++){x.fillStyle=i%2?'#fff8e4':'#b79f74';x.globalAlpha=.05+.07*rand();x.beginPath();x.arc(rand()*c.width,rand()*c.height,3+22*rand(),0,7);x.fill()}
 // Folded twice on its way.
 x.globalAlpha=.3;x.fillStyle='#8d7650';x.fillRect(0,c.height/2,c.width,2);x.fillRect(c.width/2,0,1.5,c.height);x.globalAlpha=.4;x.fillStyle='#fffaf0';x.fillRect(0,c.height/2+2,c.width,2);x.globalAlpha=1
 draw(x,c.width,c.height)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const g=new T.PlaneGeometry(w,h,10,10),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05*w*(1-cos(p.getX(i)/w*2.4))+.004*sin(p.getY(i)/h*PI*2))
 g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.95,side:T.DoubleSide}));o.visible=false;return o
}
// Four signatures, a drawing, a cross and a hoof.
const seven=()=>sheet(.19,.25,(x,w,h)=>{
 const ink='#33261c';x.fillStyle=x.strokeStyle=ink;x.lineCap=x.lineJoin='round';x.textAlign='center'
 x.font='italic 600 37px Georgia,serif';x.fillText('Do Dědictví',w/2,56);x.font='italic 25px Georgia,serif';x.fillText('sv. Cyrila a Metoděje',w/2,90);x.fillRect(150,106,w-300,2)
 const hand=(text,px,y,size,tilt,slope,font=script)=>{x.save();x.translate(px,y);x.transform(1,tilt,slope,1,0,0);x.font=`${size}px ${font}`;x.textAlign='left';x.fillText(text,0,0);x.restore()}
 const row=i=>164+i*73;x.textAlign='left';x.font='italic 27px Georgia,serif'
 for(let i=0;i<7;i++){x.globalAlpha=.75;x.fillText(i+1+'.',44,row(i));x.globalAlpha=1}
 hand('Pilná',100,row(0),47,-.03,-.1);hand('Rézka',100,row(1),44,.03,.12);hand('Tonča',100,row(2),52,-.05,-.22);x.lineWidth=2.4;x.beginPath();x.moveTo(104,row(2)+14);x.bezierCurveTo(170,row(2)+32,210,row(2)-2,262,row(2)+12);x.stroke();hand('Havelka',100,row(3),40,.01,.02,'italic 600 40px Georgia,serif')
 // Fanynka can make up a dragon.
 x.save();x.translate(104,row(4)-12);x.lineWidth=3.2;x.beginPath();x.moveTo(0,10);x.bezierCurveTo(16,-22,36,22,54,-2);x.bezierCurveTo(66,-20,84,14,104,-4);x.bezierCurveTo(112,-16,124,-20,134,-12);x.lineTo(150,-8);x.lineTo(134,-2);x.bezierCurveTo(120,10,110,14,100,12);x.stroke()
 for(const [a,b] of [[24,0],[44,8],[72,-8],[92,2]]){x.beginPath();x.moveTo(a-6,b);x.lineTo(a,b-14);x.lineTo(a+6,b);x.stroke()}
 x.beginPath();x.arc(129,-12,2.4,0,7);x.fill();x.strokeStyle='#a5432f';for(const q of [-7,0,7]){x.beginPath();x.moveTo(154,-8);x.lineTo(176,-8+q);x.stroke()}x.restore()
 x.font='italic 22px Georgia,serif';x.globalAlpha=.8;x.fillText('Fanynka',312,row(4));x.fillText('Baruša, umí číst z očí',182,row(5));x.fillText('Stračena',230,row(6)+2);x.globalAlpha=1
 x.lineWidth=4.4;x.beginPath();x.moveTo(126,row(5)-34);x.lineTo(130,row(5)+8);x.moveTo(108,row(5)-18);x.lineTo(150,row(5)-22);x.stroke()
 // Two claws of a cow, pressed in soot.
 x.fillStyle='#4b3a2c';x.globalAlpha=.82;for(const s of [-1,1]){x.beginPath();x.moveTo(146+s*5,row(6)-42);x.bezierCurveTo(146+s*40,row(6)-34,146+s*38,row(6)+16,146+s*12,row(6)+22);x.bezierCurveTo(146+s*4,row(6)+14,146+s*9,row(6)-20,146+s*5,row(6)-42);x.fill()}
 x.globalAlpha=1
})
const letter=()=>sheet(.17,.13,(x,w,h)=>{
 x.fillStyle='#2f251d';x.textAlign='center';x.font=`52px ${script}`;x.fillText('Marianka stůně.',w/2,h*.42);x.fillText('Přijď domů.',w/2,h*.68)
})
// Dark clouds over the west, where Blažovice lies.
function storm(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),rand=dice(97)
 x.filter='blur(14px)'
 for(let i=0;i<210;i++){const u=rand(),v=rand(),px=80+u*864,edge=Math.min(1,4*Math.min(u,1-u)),py=40+v*330;x.globalAlpha=.34*edge;x.fillStyle=['#2b313c','#3a414d','#22272f','#4b525e'][i%4];x.beginPath();x.ellipse(px,py,50+70*rand(),20+26*rand(),0,0,7);x.fill()}
 // Rain hangs from them in grey sheets.
 x.filter='blur(7px)';for(let i=0;i<60;i++){const px=170+rand()*680;x.globalAlpha=.1;x.strokeStyle='#39404b';x.lineWidth=9+16*rand();x.beginPath();x.moveTo(px,300);x.lineTo(px-40,505);x.stroke()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.CylinderGeometry(120,120,86,40,1,true,-PI/2-1.15,2.3),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,side:T.BackSide}))
 o.position.y=30;o.renderOrder=12;o.frustumCulled=false
 // The rest of the sky is one grey cover.
 const grey=new T.Mesh(new T.SphereGeometry(130,24,12),new T.MeshBasicMaterial({color:0x6d757f,transparent:true,opacity:.74,depthWrite:false,fog:false,side:T.BackSide}));grey.renderOrder=11;grey.frustumCulled=false
 const all=new T.Group();all.add(grey,o);all.visible=false;return all
}

export function spring({play,summer,late,yard,season,light,touch,audio,done,store,refresh,obstacles,ended}){
 const {scene,cam,pos,player,shot,scenes,spots,close,tell}=play,{room,girl,voice,lady,load,d,dog}=summer
 const {view,views,standing,sitting,sits,facing,caseDown,caseUp,put,run,turnTo,bark,stand,toHer,kept,sill,twitter}=summer.stage
 const {crowd}=late.cold,{all}=crowd,save=id=>{done.add(id);store()}
 let on=false,rain=0,hour='jaro',told=false,smile=0,clock=0,full=false,moist=false
 const sheetOf=seven(),note=letter(),clouds=storm();scene.add(sheetOf,note,clouds)
 const flower=passion({scene,cam,area:late.area,hint:late.whisper,audio,level,ve})
 // ---- She smiles for the first time: the corners of her mouth draw apart.
 {const pose=lady.pose;lady.pose=(dt,t,talk,m,bow)=>pose(dt,t,talk,smile?{...m,round:(m.round??0)-1.5*smile}:m,bow)}
 // Baruša's grandchildren, who have heard about the boat from her.
 const small=[play.kid('Vnučka',true,{hair:0x8a5a30,light:0xc08a50,eyes:0x5a6a4a,vest:0x4d6a78,skirt:0x6a4a3a,apron:0xdfd4be,ribbon:0xb84a3a,scale:.0079}),play.kid('Vnuk',false,{hair:0x5a3a22,light:0x8a5c36,eyes:0x4a5a6a,vest:0x6a5236,shirt:0xe6dcc8,trousers:0x4a4a44,scale:.0086})]
 for(const a of small){a.away();a.root.traverse(o=>{if(o.isMesh)o.castShadow=false})}
 const sack=new T.Group();sack.visible=false;scene.add(sack)
 {const k=masonry();k.ball('plaster',0xcabb98,.02,.62,-1.2,.2,.19,.19,18);k.ball('plaster',0xc2b28d,.03,.8,-1.2,.1,.08,.1,14);k.turned('stone',0x8a7650,.03,.83,-1.2,[[.075,0],[.08,.01],[.075,.02]],16);k.ball('plaster',0xf1ece0,.03,.88,-1.2,.1,.06,.09,14);k.build(sack,false);sack.position.y=level}

 // ---- In and out.
 function away(){crowd.gather(false);crowd.heap(false);crowd.out();for(const a of small)a.away();sack.visible=full=false;room.table.visible=true}
 function indoors(name='jaro'){
  hour=name;lady.away();summer.enter(name);room.season('jaro');flower.show(true);clouds.visible=false;late.book('zavrena');girl.hold('rest',false);girl.watch(null);girl.lie(false);smile=0
  d.x=.42;d.z=-.12;d.yaw=-.9;dog.root.visible=true;dog.pose('lie',false)
 }
 function outdoors(name,wet=0,east=0){
  hour=name;away();summer.leave(name);late.book('');flower.show(false);sheetOf.visible=note.visible=hat.visible=false
  season.season('jaro',wet,east);yard.glow(wet?1:0);clouds.visible=!!wet;rain=wet;dog.root.position.y=0;dog.root.visible=true;dog.pose('stand',false)
 }
 // Everybody who has a seat, and there is none left for him.
 const guest=[[1.48,-1.02,-PI/2+.5],[1.48,-1.62,-PI/2+.35]],farmer=[2.18,-.18,-PI/2+.55]
 function fill(){
  full=true;crowd.gather(true);crowd.light();room.table.visible=false;sack.visible=true
  for(const [i,a] of small.entries()){const [x,z,yaw]=guest[i],[,standing2,lap]=a.root.children[0].children;a.stand(x,z,yaw,true,level+.53-53*(i?.0086:.0079));standing2.visible=false;lap.visible=true}
  all.havelka.stand(...farmer,false,level);all.havelka.stroll(null)
 }
 const hs=[new V(),new V()],reader=new V(face[0],face[1],face[2]),dim=new V()
 function hand(a,s,h,f){const r=a.root.rotation.y,o=hs[s<0?0:1];return o.set(a.root.position.x+s*cos(r)+f*sin(r),a.root.position.y+h*a.root.scale.y,a.root.position.z-s*sin(r)+f*cos(r))}
 play.extras.push((dt,t)=>{
  if(!on)return
  clock+=dt;flower.update(dt,t)
  if(summer.inside){dog.stand(d.x,d.z,d.yaw);dog.root.position.y=level;dog.watch(reader);dog.update(dt)}
  if(!full)return
  crowd.update(dt,t,reader)
  for(const [i,a] of small.entries()){const r=a.root.rotation.y,[x,,z]=a.root.position.toArray(),p=(s,f)=>new V(x+s*cos(r)+f*sin(r),level+.66,z-s*sin(r)+f*cos(r));a.hands([p(-.07,.17),p(.07,.17)],1,[0,1,.2]);a.gaze(reader,1)}
  const h=all.havelka;h.work({hands:[hand(h,-.05,1,.2).clone(),hand(h,.06,1.02,.21).clone()],at:h.talking?dim.set(pos.x,level+.95,pos.z):reader,heed:.9,ease:.6,side:1,only:'arms'})
 })
 // What a pair of hands on the floor holds up to be read.
 const held={};function holding(f=1,low=0){
  const s=sitting(1);Object.assign(held,s);const k=smoothstep(f,0,1);held.hands=[[lerp(-.16,-.125,k),lerp(.5,.86-low,k),lerp(.4,.5,k)],[lerp(.16,.125,k),lerp(.49,.86-low,k),lerp(.37,.5,k)]];return held
 }
 const mine=new V(),eyes=new V(),out=new V()
 const lap=(o,f=1,from=null,low=0)=>{
  mine.set(pos.x+.52*sin(facing),level+.93-low,pos.z+.52*cos(facing));eyes.set(pos.x+.06*sin(facing),level+1.26,pos.z+.06*cos(facing))
  o.visible=true;o.position.copy(mine);if(from)o.position.lerpVectors(from,mine,f);o.lookAt(eyes)
 }
 const reading=(o,near=.3)=>{out.copy(eyes).sub(o.position).normalize();const far=min(.37,near*max(1,.86/cam.aspect));cam.position.copy(o.position).addScaledVector(out,far);cam.up.set(0,1,0);cam.lookAt(out.copy(o.position).setY(o.position.y-.025))}
 const seated=()=>{put(...inside.floor,facing,level);caseDown()}

 // ---- Cameras in the full room.
 const plenty=(push=0)=>view([2.62,1.86,2.2],[-1.25,.86,-.62],.012*play.time+push,1.05)
 const table=(push=0)=>view([-.5,1.4,.55],[-1.5,.96,-2.1],push,1.3)
 const by=(who,push=0)=>{const x=places[who];view([x+.42,who==='fanynka'?1.14:1.3,-1.0],[x,who==='fanynka'?1.02:1.16,-2.2],push,1.35)}
 const warmth=(push=0)=>view([.12,1.16,-.42],[1.5,.86,-1.38],push,1.3)
 const cow=(push=0)=>view([.95,1.5,.42],[farmer[0],1.42,farmer[1]],push,1.3)
 const two=()=>views.oba()

 // ---- A winter is over. He comes along the road and the dog barks.
 const way=x=>[x,road(x)+.12],from=-20.5,to=-11.6,gate=[.02,.1]
 let barked=0
 scenes.jaro=[
  {...talk([narrator,'Zima byla dlouhá. Mučenka v okně nasadila poupě. A pak, jednoho rána, zaštěkal Pozor.',1.6]),black:true,skip:'Přeskočit vyprávění',
   begin(){outdoors('jaro');put(...way(from),PI/2);barked=0;d.state='wait';d.x=.35;d.z=1.05;d.yaw=-PI/2;lady.stand(...gate,0);load.visible=false},
   act(dt,t){const end=this.end;if(t>end-1.9&&barked<1||t>end-1.45&&barked<2||t>end-.6&&barked<3){barked++;bark()}},view:()=>shot([1.9,.95,2.1],[-6,1.1,3.3],0,1.2)},
  {end:9.4,cut:'in',skip:'Přeskočit',lines:[[6.1,me,'Pozore! Ty mě ještě znáš?']],
   live(){return play.time>6.1&&play.time<8.9?this.lines[0]:undefined},
   begin(){barked=0;d.state='wait'},
   walk(dt,delta){const x=min(to,from+1.5*play.time),[a,b]=way(x);delta.set(a-pos.x,0,b-pos.z);pos.x=a;pos.z=b},
   act(dt,t){
    // He barks at a stranger, stops, and knows.
    if(t<1.7){turnTo(pos.x,pos.z,dt);if(t>.25+.5*barked&&barked<3){barked++;bark()}dog.wag(.1)}
    else if(t<2.5)dog.wag(.6)
    else if(!run(pos.x+.95,pos.z+.1,5.2,dt,.35))dog.wag(1)
    else turnTo(pos.x,pos.z,dt)
   },
   view(who,t){if(t<4)shot([1.9,.95,2.1],[lerp(-6,-7,smoothstep(t,1.6,4)),1.1,3.3],.01*t,1.2);else shot([pos.x+2.5,1.2,pos.z+2.3],[pos.x+.35,.95,pos.z],.012*(t-4),1.3)},
   finish(){d.x=pos.x+.9;d.z=pos.z+.3;d.state='heel';dog.wag(.9);const [x,z]=way(to);play.land(x,z,PI/2);save('jaro')}}
 ]
 // ---- Paní Pilná in the gate.
 const here=[.23,1.82],toHim=()=>shot([.62,1.62,.5],[here[0]-.04,1.5,here[1]],0,1.2),toLady=()=>shot([-.46,1.6,1.72],[gate[0]+.02,1.44,gate[1]],0,1.25),aside=()=>shot([2.8,1.5,2.5],[.1,1.2,.8],.008*play.time,1.25)
 scenes.pozde=[
  {...talk([mother,'Jdete pozdě, pane Kubínku.',.3],[me,'Vím. V zimě jsem stonal a nikdo vám to nevzkázal. To je moje vina.',.3],[mother,'Čekala na vás do Vánoc. Pak přestala.',.6],[me,'Přestala čekat?',.3]),
   begin(){put(...here,PI);d.x=.98;d.z=1.75;d.yaw=-PI/2-.4;dog.pose('sit',false);lady.stand(...gate,0)},view:(who,t,first)=>first&&t<1.6?aside():who===mother?toLady():toHim()},
  {...talk([mother,'Přestala vás potřebovat.',.7],[mother,'Běžte se podívat.',1.3]),act(dt,t){smile=smoothstep(t,2.3,3.6)},view:()=>shot([.5,1.58,1.42],[gate[0],1.46,gate[1]],.02*play.time,1.25)},
  {end:1.9,view:aside,act(dt,t){const f=smoothstep(t,.1,1.6);lady.stand(lerp(gate[0],-1.05,f),lerp(gate[1],-1.0,f),1.35*f)},finish(){play.land(...here,PI);save('pozde')}}
 ]
 spots.push({near:()=>on&&done.has('pozde')&&!done.has('plno')&&!summer.inside&&close(at.window[0],at.window[1]+.8,1.9),prompt:()=>'Nahlédnout do okna',act(){play.begin('plno')}},
  {near:()=>on&&done.has('pozde')&&!done.has('plno')&&!summer.inside&&close(at.door[0],at.door[1]+.5,1.5),prompt:()=>'Vejít do světnice',act(){play.begin('plno')}})

 // ---- "Není nikdo doma?"
 const child=all.fanynka,peep=t=>{const f=smoothstep(t,1.75,2.15),x=at.window[0]-.16;crowd.walk('fanynka',x,at.window[1]-.2,.12,0,0);crowd.light();child.root.position.y=lerp(-.35,.34,f);child.root.visible=f>.02;child.gaze(dim.set(pos.x,1.5,pos.z),1)}
 const window=()=>[
  {end:.45,cut:'out',view:()=>shot([.3,1.9,-7.6],[at.window[0],1.3,at.window[1]],0,1.2)},
  {...talk([me,'Není nikdo doma?',.1],[names.fanynka,'Plno!',1.5]),cut:'in',begin(){put(...sill,PI);d.x=sill[0]+.95;d.z=sill[1]+.6;d.yaw=PI-.5;dog.pose('sit',false)},act(dt,t){peep(t)},
   view(who,t){if(t<1.7&&cam.aspect>.8){yard.pane.visible=false;shot([sill[0]-.02,1.46,at.window[1]-.02],[sill[0]+.02,1.5,sill[1]],.01*t,1)}else{yard.pane.visible=true;shot([at.window[0]-.62,1.52,at.window[1]+1.12],[at.window[0]+.02,1.3,at.window[1]],.02*(t-1.7),1.2)}},
   finish(){yard.pane.visible=true;child.away()}},
  {end:.5,cut:'out',view:()=>shot([.9,1.9,-8.9],[at.door[0],1.3,at.door[1]],0,1.2),finish(){child.away();child.root.position.y=0;audio.gateSound?.(true);indoors();fill()}}
 ]
 const place2=[.72,.42]
 const enter=()=>[
  {end:3.8,cut:'in',begin(){put(2.3,.86,-PI/2,level);girl.hold('book',false);late.book('otevrena');girl.watch(null);crowd.feel('listen')},view:()=>plenty(),
   walk(dt,delta){const f=min(1,.62*play.time),x=lerp(2.3,place2[0],smoothstep(f,0,1)),z=lerp(.86,place2[1],smoothstep(f,0,1));delta.set(x-pos.x,0,z-pos.z);pos.x=x;pos.z=z}},
  // The bench is full, the ledge too, and on the stool sits a sack.
  {end:Infinity,offer:'Sednout si na zem',view(){const t=play.time%12;t<4?table(.02*t):t<8?warmth(.02*(t-4)):plenty()}},
  {lines:talk([ve,'Strýčku! Sedněte si. Zrovna jsme v Kafarnaum.']).lines,end:4.6,begin(){seated();audio.packSound('case-down')},pose:t=>sitting(max(0,(t-.5)/2.6)),view:()=>view([.75,1.15,-.35],[-1.5,.78,1.35],.01*play.time)},
  {...talk([me,'Tak čti. Dneska čti ty mně.',.8]),pose:sits,view:()=>views.on()}
 ]
 // Nothing to do but listen, while the picture goes from face to face.
 let chirped=0
 const told2=[[.5,ve,'„Přišli čtyři a nesli kamaráda, který nemohl chodit.“'],[5.4,ve,'„Dveřmi to nešlo. Bylo plno. Tak rozebrali střechu.“']]
 const listening=()=>[
  {end:15.4,skip:'Přeskočit čtení',pose:sits,lines:told2,live(){const t=play.time;return t>.5&&t<4.9?told2[0]:t>5.4&&t<10?told2[1]:undefined},
   begin(){chirped=0;crowd.feel('work');girl.watch(dim.set(-1.95,level+.86,bz).clone())},
   act(dt,t){if(t>5.6)crowd.feel('listen','tonca','fanynka');if(t>8.6)crowd.feel('air');if(t>10.6&&chirped<1){chirped=1;twitter();const f=crowd.loose(-1.2,1.55,-1.2,.02,1.6);f.vz=.06}if(t>12.4&&chirped<2){chirped=2;twitter()}},
   view(who,t){t<2.7?views.ona():t<5.2?by('barusa',.02*(t-2.7)):t<7.6?by('fanynka',.02*(t-5.2)):t<9.4?cow(.02*(t-7.6)):t<11.2?warmth(.02*(t-9.4)):t<12.9?views.cizek():two()},
   finish(){girl.watch(null);crowd.feel('listen');save('plno')}}
 ]
 // ---- Seven names.
 const given=new V()
 const seventh=()=>[
  {...talk([ve,'Něco pro vás mám. Lidi do Dědictví. Sama jsem je zapsala.',.3]),pose:sits,begin(){late.book('zavrena');girl.hold('give')},
   act(){sheetOf.visible=play.time>.5;sheetOf.position.copy(girl.left);sheetOf.position.y-=.05;sheetOf.lookAt(pos.x,level+1.05,pos.z)},view:()=>play.time<3?views.ona():two(),finish(){given.copy(sheetOf.position);audio.packSound('page')}},
  {end:1.5,pose:t=>holding((t-.1)/.9),act(dt,t){lap(sheetOf,smoothstep(t,.1,1.1),given);if(t>.8)girl.hold('rest')},view:two},
  {...talk([me,'Sedm jmen.',2.4],[me,'A kdo je Stračena?',.5]),pose:()=>holding(1),act(){lap(sheetOf)},view:()=>reading(sheetOf,.27-.003*play.time)},
  {...talk([names.havelka,'Moje kráva. Zaplatila to první, tak ať tam má jméno.',.5]),pose:()=>holding(1),act(){lap(sheetOf)},view:()=>cow(.012*play.time)},
  {...talk([me,'Na šest lidí a jednu krávu já potřebuju dvě vesnice. A dobré boty.',.4]),pose:()=>holding(1,.3),act(){lap(sheetOf,1,null,.3)},view:()=>views.on()},
  {end:2.6,pose:()=>holding(1,.3),begin(){girl.laugh(true)},act(){lap(sheetOf,1,null,.3)},view:()=>plenty(),finish(){girl.laugh(false);sheetOf.visible=false;save('jmena')}}
 ]
 // ---- Alone again, as in summer.
 const why=()=>[
  {end:.6,cut:'out',pose:sits,view:()=>plenty(.03),finish(){away();girl.hold('rest',false)}},
  {end:2.6,cut:'in',silent:true,pose:sits,view:two,act(dt,t){if(t>.9&&t-dt<=.9)twitter()}},
  {...talk([me,'Slíbil jsem ti, že na něco přijdeme. K čemu tu jsi.',.8],[ve,'Oni mají ruce. Já mám oči.',.5],[me,'A dohromady jste celý člověk.',1]),pose:sits,view:who=>who===ve?views.ona():views.on()},
  // Her hands speak first.
  {end:1.5,pose:sits,begin(){girl.hold('smooth')},view:()=>views.ruce()},
  {...talk([ve,'Bolí to pořád, strýčku.',.8],[me,'Já vím.',1],[ve,'Ale už u toho nejsem sama.',1.2]),pose:sits,act(dt,t){if(t>3)girl.hold('rest')},view:who=>who===ve?views.onaDetail():views.on(),finish(){save('kcemu')}}
 ]
 // ---- A flower for one day.
 const petal=new V(bloomAt[0],level+bloomAt[1],bloomAt[2]),toFlower=()=>cam.aspect<.8?view([-1.32,1.3,1.05],[-1.18,1.24,2.4],.01*play.time,1.1):view([-1.02,1.28,.98],[-1.6,1.15,2.25],.01*play.time,1.3)
 const point=()=>{girl.hold('work');girl.point([-1.93,1.08,bz+.27],[-2.02,.745,bz-.08]);girl.watch(petal)}
 const oneDay=()=>[
  {end:Infinity,offer:'Podívat se na květ',pose:sits,begin:point,view:toFlower},
  {mouse:true,end:Infinity,silent:true,pose:sits,get skip(){return flower.prompt},press(){flower.press()},live:()=>flower.cue(),
   begin(){late.reach(true);flower.start(()=>play.next())},visible(v){late.reach(v)},view:()=>flower.view(clock),finish(){flower.stop();late.reach(false)}},
  {...talk([me,'A zítra uvadne.',.6],[ve,'Zítra. Ale dneska ji viděl celý Borkov.',1.2]),pose:sits,begin(){girl.hold('rest')},view:who=>who===me?flower.view(clock,1.5):views.ona(),finish(){girl.watch(null);save('kvet')}}
 ]
 // ---- A message from home. Clouds come over the sun meanwhile.
 const door2=[2.16,.86],word=new V()
 const worn=player.root.getObjectByName('hat'),hat=worn.clone(),upright=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,-PI/2,PI/2)),part=new T.Matrix4()
 worn.updateMatrix();const own=worn.matrix.clone();hat.matrixAutoUpdate=false;hat.visible=false;scene.add(hat)
 // Verunka holds it out by the brim. He takes it while the picture is on her.
 const brim=new V()
 function offerHat(){
  brim.copy(girl.left);brim.x+=.055;brim.y+=.035;brim.z-=.025
  hat.matrix.makeTranslation(...brim.toArray()).multiply(part.makeRotationY(PI/2)).multiply(part.makeRotationX(.3)).multiply(upright).multiply(own);hat.matrixWorldNeedsUpdate=true;hat.visible=true
 }
 const ready=()=>{put(...stand,toHer,level);caseUp();girl.hold('rest',false)}
 const message=()=>[
  {...talk([mother,'Tohle přišlo na faru. Pro vás.',.7]),pose:sits,cut:'in',
   begin(){lady.stand(...door2,-PI/2-.15,false,level);lady.root.position.y=level;load.visible=false;smile=0;audio.gateSound?.(true);room.look('lijak',9);hour='lijak'},
   act(dt,t){rain=.32*smoothstep(t,.5,3);word.copy(hand(lady,-.06,1.06,.3));lady.work({hands:[word.clone(),hand(lady,.12,.98,.2).clone()],at:dim.set(pos.x,level+1,pos.z),heed:.8});note.visible=true;note.position.copy(word);note.position.y+=.05;note.lookAt(pos.x,level+1.3,pos.z)},
   view:()=>view([.72,1.46,.5],[door2[0],1.28,door2[1]],.012*play.time,1.3),finish(){lady.work(null);audio.packSound('page')}},
  {...talk([me,'„Marianka stůně. Přijď domů.“',1]),pose:()=>holding(1),act(){lap(note)},view:()=>reading(note,.24)},
  {...talk([ve,'To je ta, co vás poslala pro dříví?',.4]),pose:()=>holding(1,.3),act(){lap(note,1,null,.3)},view:()=>views.ona()},
  // Three seconds of silence.
  {...talk([me,'Ta.',3]),silent:true,pose:()=>holding(1,.3),act(){lap(note,1,null,.3)},view:()=>views.on(),finish(){note.visible=false}},
  {end:.5,cut:'out',pose:sits,view:()=>views.on()},
  {end:2.4,cut:'in',begin(){ready();player.root.userData.hatless=true;audio.packSound('case-back');girl.hold('give')},act(dt,t){if(t>.25)offerHat()},view:()=>view([-2.3,1.36,-.05],[-1.5,1.16,1.3],0,1.25),
   finish(){player.root.userData.hatless=false;hat.visible=false;girl.hold('rest')}},
  {...talk([ve,'Tak běžte, strýčku.',.3],[ve,'A dneska se nikde nezastavujte.',.8]),view:()=>standing(ve),finish(){save('vzkaz')}},
  ...home()
 ]
 // ---- Out into the rain. The refrain sounds from the window behind him.
 const choir=[['anezka',.95,-.2],['apolena',.6,.25],['lojzik',.55,-.35],['vincek',.5,.3]]
 let sung=[],round=0
 function refrain(level2){for(const [who,loud,side] of choir){const one=audio.voices?.effects.start('sing-'+who,.05,[0,7.85],loud,1,side);if(one){one.gain(level2);sung.push(one)}}}
 const fade=f=>{for(const one of sung)one.gain(f)},hush=()=>{for(const one of sung)one(1.6);sung=[]}
 const trail=new T.CatmullRomCurve3([[at.door[0]-.1,at.door[1]+.8],[1.3,-8],[.3,-4],[.06,-1],[-.05,1.4],[-1.5,3.1],[-5,road(-5)],[-9,road(-9)]].map(([x,z])=>new V(x,0,z)),false,'centripetal'),long=trail.getLength(),spot=new V()
 let gone=0
 const home=()=>[
  {end:Infinity,offer:'Vyrazit domů a ukončit kapitolu',view:()=>view([-2.2,1.42,-.6],[-1.42,1.05,1.3],.006*min(play.time,10),1.3)},
  {end:.55,cut:'out',view:()=>view([-2.2,1.42,-.6],[-1.42,1.05,1.3],.06,1.3),finish(){audio.gateSound?.(false);outdoors('lijak',1);gone=0;round=0;trail.getPointAt(0,spot);put(spot.x,spot.z,0);d.state='wait';d.x=.98;d.z=-1.2;d.yaw=.2;dog.pose('sit',false)}},
  {end:7.6,cut:'in',skip:'Přeskočit závěr',
   walk(dt,delta){gone=min(long,gone+lerp(1.9,3.5,smoothstep(play.time,.4,3.6))*dt);trail.getPointAt(gone/long,spot);delta.set(spot.x-pos.x,0,spot.z-pos.z);pos.x=spot.x;pos.z=spot.z},
   act(dt,t){if(t>.7&&!round){round=1;refrain(.8)}turnTo(pos.x,pos.z,dt)},
   view:(who,t)=>t<4.4?shot([-.95,1.45,-4.3],[lerp(1.6,.1,smoothstep(t,0,3.6)),1.15,lerp(-9.6,-4.5,smoothstep(t,0,3.6))],0,1.2):shot([-3.9,1.55,5.9],[lerp(-.4,-3,smoothstep(t,4.4,7.6)),1.35,lerp(-1.5,1.4,smoothstep(t,4.4,7.6))],0,1.2)},
  // The road home. Behind him one lit window, ahead the clouds.
  {end:13.4,skip:'Přeskočit závěr',lines:[[1.3,narrator,'Celý život se zastavoval.'],[6.9,narrator,'Toho dne poprvé běžel.']],live(){const t=play.time;return t>1.3&&t<4.6?this.lines[0]:t>6.9&&t<10.6?this.lines[1]:undefined},cut:'out',
   begin(){season.season('jaro',1,-14);gone=-9.5;fade(.42)},
   walk(dt,delta){gone=-9.5-3.45*play.time;const z=road(gone);delta.set(gone-pos.x,0,z-pos.z);pos.x=gone;pos.z=z;pos.y=height(gone,z)+.012},
   act(dt,t){if(t>1.1&&round<2){round=2;refrain(.32)}fade(lerp(.42,.05,smoothstep(t,0,9)));if(t>5.8&&round<3){round=3;season.season('jaro',1,-29)}},
   view(who,t){const x=pos.x,z=pos.z,y=pos.y;if(t<5.8)shot([x-2.7,y+1.3,z+2.5],[x+.55,y+1.25,z-.65],0,1.25);else shot([-28.4+.12*(t-5.8),height(-28.4,3.4)+.95,road(-28.4)+.75],[-46,height(-28.4,3.4)+1.5,road(-46)-.4],0,1)},
   finish(){hush();pos.y=0;save('domu');season.season('jaro',1);play.land(...way(to),-PI/2);ended()}}
 ]
 scenes.plno=[...window(),...enter(),...listening(),...seventh(),...why(),...oneDay(),...message()]
 // The same from the middle, after a reload.
 const again=(crowded,more=()=>{})=>({end:.5,black:true,pose:sits,begin(){indoors();if(crowded){fill();crowd.feel('listen')}seated();more()},view:two})
 scenes.jmena=[again(true),{end:.5,cut:'in',pose:sits,view:two},...seventh(),...why(),...oneDay(),...message()]
 scenes.kcemu=[again(true),...why(),...oneDay(),...message()]
 scenes.kvet=[again(false),{end:.5,cut:'in',pose:sits,view:two},...oneDay(),...message()]
 scenes.vzkaz=[again(false),...message()]
 scenes.domu=[{end:.4,black:true,begin(){indoors('lijak');rain=.32;ready()},view:two},...home()]

 const api={
  flower,get on(){return on},get rain(){return on?rain:0},get name(){return hour==='jaro'?'Jaro · ráno':'Jaro · déšť'},
  hint(){
   if(!done.has('jaro'))return 'Jaro.'
   if(!done.has('pozde'))return 'V brance stojí paní Pilná.'
   if(!done.has('plno'))return 'Z okna je slyšet Verunka. Čte nahlas.'
   return done.has('vzkaz')?'Domů.':'U Verunky je plno.'
  },
  // From the end of the winter or after a reload. Returns where he stands
  // when nothing plays.
  begin(){
   on=true;kept.add(flower.root);play.remarks.away='Dneska ne. Už jednou jsem přišel pozdě.';play.remarks.run='Kam ten spěch? Chalupa neuteče.';const next=order.find(id=>!done.has(id));load.visible=false
   if(next==='pozde'||next==='plno'){
    outdoors('jaro');d.state='heel';lady.stand(...next==='pozde'?[...gate,0]:[-1.05,-1.0,1.35])
    const p=next==='pozde'?[...way(to),PI/2]:[.1,-1.9,PI];d.x=p[0]+.8;d.z=p[1]+.4;return p
   }
   play.begin(next??'domu');return null
  },
  update(){
   if(play.busy)return
   if(!done.has('pozde')&&close(gate[0],gate[1]+1.2,2.3))return play.begin('pozde')
   if(done.has('pozde')&&!done.has('plno')&&!told&&close(...at.window,6.2)){told=true;tell(ve,'„Sešlo se jich tolik, že nebylo místo ani přede dveřmi.“')}
  }
 }
 return api
}
