// Chapter V, spring: Šebestián comes back later than he promised. Verunka does
// not need him any more, her room is full, and this time she reads to him. She
// gives him seven names for the Dědictví and finds her own answer to the question
// from the summer. Then he goes home to his sister, slowly, with her rosary in his
// hand, and the neighbours on the road sing.
// The question and its answer are ours, after what Kosmák tells about her. The
// news about Marianka and the rosary are made up. What she reads is retold after
// Mark 2, 1-4, and stops before anybody is healed.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {at} from './pastouska.js'
import {road} from './borkov-ground.js'
import {height} from './borkov-yard.js'
import {level,inside} from './borkov-room.js'
import {name as ve,face} from './borkov-verunka.js'
import {masonry} from './brno-masonry.js'
import {cottage} from './landscapes.js'
import {kit} from './spring-props.js'
import {seven,rosary,calendar} from './borkov-keepsakes.js'
import {january,lastCard} from './borkov-saints.js'
import {pictureMap} from './pictures.js'
import {names,places} from './borkov-guests.js'
import {path} from './skirt-walk.js'
import {passion,bloomAt} from './borkov-flower.js'
import {talk} from './borkov-summer.js'
import {lead,touch as spotOn} from './soft-hands.js'
import {lastFields,lift,seen as fields,centre as amid,walked,middle} from './borkov-way.js'

const {sin,cos,atan2,hypot,min,max,abs,PI,floor}=Math,{smoothstep,lerp,damp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná',look=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]),bz=inside.bed[1]
// The flower is there for whoever looks, the story does not wait for it.
export const order=['jaro','pozde','plno','jmena','kcemu','domu'],extra=['kvet']
// Blažovice in the distance: a few roofs and the bell tower over the fields.
function village(hill){
 const root=new T.Group(),k=kit()
 // Each one stands on the slope, a little sunk into it.
 for(const [x,z,w,yaw] of [[-71,-11,9,1.2],[-79,-18,8,1.5],[-68,-17,8,1.1],[-81,-3,9,1.7],[-73,8,8.5,1.9],[-88,-10,9,1.4]]){const o=new T.Group(),one=kit();cottage(one,null,x,z,w,yaw,false);one.build(o);o.position.y=hill(x+2,z)-height(x,z)-.25;root.add(o)}
 k.box(0xf0e6cc,-76,3.4,-5,2.3,7.2,2.3);k.box(0x8a7a62,-76,7.1,-5,2.6,.25,2.6);k.piece(new T.ConeGeometry(1.85,2.6,4).rotateY(PI/4),0x7d4436,-76,8.5,-5);k.stick(0x4a4038,[-76,9.7,-5],[-76,10.8,-5],.05)
 const tower=new T.Group();k.build(tower);tower.position.y=hill(-76,-5)+1.4;root.add(tower);root.traverse(o=>{o.castShadow=false});root.visible=false;return root
}

export function spring({play,summer,late,yard,season,light,touch,audio,done,store,refresh,obstacles,pictures,ended}){
 const {scene,cam,pos,player,shot,scenes,spots,close,tell}=play,{room,girl,voice,lady,load,d,dog}=summer
 const {view,views,standing,sitting,sits,facing,caseDown,caseUp,put,run,turnTo,bark,stand,toHer,kept,sill,twitter,tsooee}=summer.stage
 const {crowd}=late.cold,{all}=crowd,save=id=>{done.add(id);store()}
 let on=false,hour='jaro',told=false,smile=0,clock=0,full=false
 const sheetOf=seven(),beads=rosary(),lastWay=lastFields(scene),blazovice=village(lastWay.hill);scene.add(sheetOf,beads,blazovice)
 // Her own rosary hangs on the head of the bed, then in his left hand.
 const palm=player.root.getObjectByName('hand-1'),turn=new T.Quaternion(),peg=[-2.84,1.02,bz-.5]
 palm.geometry.computeBoundingBox();const grip=palm.geometry.boundingBox.getCenter(new V()),dangle=new V();let owner='bed'
 function hang(){
  beads.visible=on&&(owner==='hand'||owner&&summer.inside)
  if(owner==='bed')beads.position.set(peg[0],level+peg[1],peg[2])
  else if(owner==='gift'){beads.position.copy(girl.left);beads.position.y-=.02;beads.rotation.set(0,PI/2+.5,.03*sin(clock*2))}
  else if(owner==='hand'){palm.updateWorldMatrix(true,false);palm.localToWorld(beads.position.copy(grip));beads.position.y-=.035;beads.rotation.set(.12*sin(clock*5.2),player.root.rotation.y+PI/2,.05*sin(clock*2.6))}
 }
 const flower=passion({scene,cam,area:late.area,hint:late.whisper,audio,level,ve})
 // ---- She smiles for the first time: the corners of her mouth draw apart.
 {const pose=lady.pose;lady.pose=(dt,t,talk,m,bow)=>pose(dt,t,talk,smile?{...m,round:(m.round??0)-1.5*smile}:m,bow)}
 // Baruša's grandchildren, who have heard about the boat from her.
 const small=[play.kid('Vnučka',true,{portrait:'vnucka',hair:0x8a5a30,light:0xc08a50,eyes:0x5a6a4a,vest:0x4d6a78,skirt:0x6a4a3a,apron:0xdfd4be,ribbon:0xb84a3a,scale:.0079}),play.kid('Vnuk',false,{plain:true,hair:0xc9a262,light:0xe6cc8e,eyes:0x5f86a8,vest:0x54452f,trousers:0x7a6a50,scale:.0086})]
 for(const a of small){a.away();a.root.traverse(o=>{if(o.isMesh)o.castShadow=false})}
 const sack=new T.Group();sack.visible=false;scene.add(sack)
 {const k=masonry();k.ball('plaster',0xcabb98,.02,.62,-1.2,.2,.19,.19,18);k.ball('plaster',0xc2b28d,.03,.8,-1.2,.1,.08,.1,14);k.turned('stone',0x8a7650,.03,.83,-1.2,[[.075,0],[.08,.01],[.075,.02]],16);k.ball('plaster',0xf1ece0,.03,.88,-1.2,.1,.06,.09,14);k.build(sack,false);sack.position.y=level}

 // ---- In and out.
 function away(){crowd.gather(false);crowd.heap(false);crowd.out();for(const a of small)a.away();sack.visible=full=false;room.table.visible=true}
 function indoors(name='jaro'){
  hour=name;lady.away();summer.enter(name);room.tidy();room.season('jaro');flower.show(true);late.book('zavrena');girl.hold('rest',false);girl.watch(null);girl.lie(false);smile=0
  d.x=.42;d.z=-.12;d.yaw=-.9;dog.root.visible=true;dog.pose('lie',false)
 }
 function outdoors(name){
  hour=name;away();summer.leave(name);late.book('');flower.show(false);sheetOf.visible=false
  season.season('jaro');yard.glow(name==='navecer'?1:0);dog.root.position.y=0;dog.root.visible=true;dog.pose('stand',false)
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
  clock+=dt;flower.update(dt,t);hang()
  if(summer.inside){dog.stand(d.x,d.z,d.yaw);dog.root.position.y=level;dog.watch(reader);dog.update(dt)}
  if(!full)return
  crowd.update(dt,t,reader)
  for(const [i,a] of small.entries()){const r=a.root.rotation.y,[x,,z]=a.root.position.toArray(),p=(s,f)=>new V(x+s*cos(r)+f*sin(r),level+.66,z-s*sin(r)+f*cos(r));a.hands([p(-.07,.17),p(.07,.17)],1,[0,1,.2]);a.gaze(reader,1)}
  const h=all.havelka;h.work({hands:[hand(h,-.05,1,.2).clone(),hand(h,.06,1.02,.21).clone()],at:h.talking?dim.set(pos.x,level+1.2,pos.z):reader,heed:.9,ease:.6,side:1,only:'arms'})
 })
 // What he holds up to be read.
 // Both hands have the sheet by its lower corners: the fingers lie behind it,
 // the thumbs in front.
 const held={hands:[[0,0,0],[0,0,0]],wrists:[new T.Quaternion(),new T.Quaternion()]},mind={at:new V(),along:new V(),index:new V(),spot:spotOn.page},behind=new V(),right=new V(),up=new V()
 function holding(f=1){
  const s=sitting(1),k=smoothstep(f,0,1),{hands,wrists}=held
  Object.assign(held,s,{hands,wrists});sheetOf.updateMatrixWorld()
  right.setFromMatrixColumn(sheetOf.matrixWorld,0).normalize();up.setFromMatrixColumn(sheetOf.matrixWorld,1).normalize()
  behind.crossVectors(up,right)
  for(const i of [0,1]){
   const out=i?-1:1
   mind.at.copy(sheetOf.position).addScaledVector(right,.09*out).addScaledVector(up,-.085)
   mind.along.copy(up).multiplyScalar(.56).addScaledVector(right,-.83*out).addScaledVector(behind,.2);mind.index.copy(up).multiplyScalar(.83).addScaledVector(right,.56*out)
   lead(player.root,i,mind,hands[i],wrists[i])
   for(let j=0;j<3;j++)hands[i][j]=lerp(s.hands[i][j],hands[i][j],k)
   wrists[i].slerp(s.wrists[i],1-k);s.fingers[i][2]=k
  }
  return held
 }
 const mine=new V(),eyes=new V(),out=new V()
 const lap=(o,f=1,from=null,low=0)=>{
  mine.set(pos.x+.6*sin(facing),level+1.02-low,pos.z+.6*cos(facing));eyes.set(pos.x+.06*sin(facing),level+1.46,pos.z+.06*cos(facing))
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
  // The bud in the window while the winter ends, then the yard.
  {...talk([narrator,'Zima byla dlouhá. Mučenka v okně nasadila poupě. A pak, jednoho rána, zaštěkal Pozor.',1.1,['spring',0,7.86,1.1]]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){away();indoors();girl.show(false);dog.root.visible=false;flower.closed(true);put(3.2,-3,0,level);barked=0},
   act(dt,t){const end=this.end;if(t>end-1.5&&barked<1||t>end-1&&barked<2||t>end-.35&&barked<3){barked++;bark(.45)}},view:()=>flower.view(play.time,1.75-.05*play.time),finish(){flower.closed(false)}},
  {end:9.4,cut:'in',skip:'Přeskočit',lines:[[6.1,me,'Pozore! Ty mě ještě znáš?',['spring',8.02,10.74,-4.6]]],
   live(){return play.time>6.1&&play.time<8.9?this.lines[0]:undefined},
   begin(){outdoors('jaro');put(...way(from),PI/2);barked=0;d.state='wait';d.x=.35;d.z=1.05;d.yaw=-PI/2;lady.stand(...gate,0);load.visible=false},
   walk(dt,delta){const x=min(to,from+1.5*play.time),[a,b]=way(x);delta.set(a-pos.x,0,b-pos.z);pos.x=a;pos.z=b},
   act(dt,t){
    // He barks at a stranger, stops, and knows.
    if(t<1.7){turnTo(pos.x,pos.z,dt);if(t>.25+.5*barked&&barked<3){barked++;bark()}dog.wag(.1)}
    else if(t<2.5){dog.wag(.6);barked=3}
    else if(barked===3){barked=4;voice.happy(1,.2)}
    else if(!run(way(to)[0]+1.5,way(to)[1]+.34,5.2,dt,.12))dog.wag(1)
    else turnTo(pos.x,pos.z,dt)
   },
   view(who,t){if(t<4)shot([1.9,.95,2.1],[lerp(-6,-7,smoothstep(t,1.6,4)),1.1,3.3],.01*t,1.2);else shot([pos.x+2.5,1.2,pos.z+2.3],[pos.x+.35,.95,pos.z],.012*(t-4),1.3)},
   finish(){[d.x,d.z]=[way(to)[0]+1.5,way(to)[1]+.34];d.state='heel';dog.wag(.9);const [x,z]=way(to);play.land(x,z,PI/2);save('jaro')}}
 ]
 // ---- Paní Pilná in the gate.
 const here=[.23,1.82],toHim=()=>shot([.62,1.62,.5],[here[0]-.04,1.5,here[1]],0,1.2),toLady=()=>shot([-.46,1.6,1.72],[gate[0]+.02,1.44,gate[1]],0,1.25),aside=()=>shot([2.8,1.5,2.5],[.1,1.2,.8],.008*play.time,1.25)
 // Where she waits, out on the road beside the post: the open wicket bars the way into
 // the yard on that side. Whoever skips her way there must find the gate free.
 const aside2=[-.9,.7,1.0],makesWay=path(gate,aside2.slice(0,2),0,aside2[2],.5,2.35)
 scenes.pozde=[
  {...talk([mother,'Jdete pozdě, pane Kubínku.',.3,['late',.55,2.95,4.9]],[me,'Vím. Slíbil jsem Vánoce. Stonal jsem a nedal jsem vědět. To je moje vina.',.4,['late',3.38,10.5,3]],[mother,'Čekala na vás do Vánoc. Pak přestala.',.6,['late',10.75,13.95,1.8]],[me,'Přestala čekat?',.3,['late',14.16,15.6,3.6]]),
   begin(){put(...here,PI);d.x=.98;d.z=1.75;d.yaw=-PI/2-.4;dog.pose('sit',false);lady.stand(...gate,0)},view:(who,t,first)=>first&&t<1.6?aside():who===mother?toLady():toHim()},
  {...talk([mother,'Přestala vás potřebovat.',.7,['late',15.98,17.85,4.6]],[mother,'Běžte se podívat.',1.3,['late',18.42,19.85,9.2],{sign:'afar',hold:1}]),act(dt,t){smile=smoothstep(t,2.3,3.6)},view:()=>shot([.5,1.58,1.42],[gate[0],1.46,gate[1]],.02*play.time,1.25)},
  {end:3,view:aside,act(dt,t){makesWay(lady,t)},finish(){lady.stroll(null);lady.stand(...aside2);play.land(...here,PI);save('pozde')}}
 ]
 spots.push({near:()=>on&&done.has('pozde')&&!done.has('plno')&&!summer.inside&&close(at.window[0],at.window[1]+.8,1.9),prompt:()=>'Nahlédnout do okna',act(){play.begin('plno')}},
  {near:()=>on&&done.has('pozde')&&!done.has('plno')&&!summer.inside&&close(at.door[0],at.door[1]+.5,1.5),prompt:()=>'Vejít do světnice',act(){play.begin('plno')}})

 // ---- "Není nikdo doma?"
 const child=all.fanynka,peep=t=>{const f=smoothstep(t,1.75,2.15),x=at.window[0]-.16;crowd.walk('fanynka',x,at.window[1]-.2,.12,0,0);crowd.light();child.root.position.y=lerp(-.35,.34,f);child.root.visible=f>.02;child.gaze(dim.set(pos.x,1.5,pos.z),1)}
 const window=()=>[
  {end:.45,cut:'out',view:()=>shot([.3,1.9,-7.6],[at.window[0],1.3,at.window[1]],0,1.2)},
  {...talk([me,'Není nikdo doma?',.4,['full-room',.2,1.55,8.2]],[names.fanynka,'Plno!',1.5,['full-room',1.62,2.62,-5.1]]),cut:'in',begin(){put(...sill,PI);d.x=sill[0]+.95;d.z=sill[1]+.6;d.yaw=PI-.5;dog.pose('sit',false)},act(dt,t){peep(t)},
   view(who,t){if(t<1.7&&cam.aspect>.8){yard.pane.visible=false;shot([sill[0]-.02,1.46,at.window[1]-.02],[sill[0]+.02,1.5,sill[1]],.01*t,1)}else{yard.pane.visible=true;shot([at.window[0]-.62,1.52,at.window[1]+1.12],[at.window[0]+.02,1.3,at.window[1]],.02*(t-1.7),1.2)}},
   finish(){yard.pane.visible=true;child.away()}},
  {end:.1,cut:'out',view:()=>shot([at.window[0]-.62,1.52,at.window[1]+1.12],[at.window[0]+.02,1.3,at.window[1]],.05,1.2),finish(){child.away();child.root.position.y=0;audio.gateSound?.(true);indoors();fill()}}
 ]
 const place2=[.72,.42]
 const enter=()=>[
  // They greet each other the old way, and the whole room turns to the door.
  {...talk([me,'Pozdrav vás Pán Bůh, sousedé!',.1,['spring-greeting',0,2.36,-2]],[names.rezka,'Dej to Pán Bůh!',.15,['spring-greeting',2.4,3.82,-2.5]],[names.havelka,'Dejž to Pán Bůh.',.2,['spring-greeting',3.9,5.45,.5]],[names.fanynka,'To je on! Ten s almárkou!',.5,['spring-greeting',5.58,7.86,-5]]),cut:'in',begin(){put(2.3,.86,-PI/2,level);girl.hold('book',false);late.book('otevrena');girl.watch(null);crowd.feel('listen')},view:who=>who===names.rezka?by('rezka',.01*play.time):who===names.havelka?view([.2,1.5,-.6],[farmer[0],1.42,farmer[1]],.006*play.time,1.3):who===names.fanynka?view([places.fanynka-.14,1.16,-1.46],[places.fanynka+.03,1.06,-2.2],.006*play.time,1.3):plenty(),
   walk(dt,delta){const f=min(1,.62*play.time),x=lerp(2.3,place2[0],smoothstep(f,0,1)),z=lerp(.86,place2[1],smoothstep(f,0,1));delta.set(x-pos.x,0,z-pos.z);pos.x=x;pos.z=z}},
  // The bench is full, the ledge too, and on the stool sits a sack. Only the
  // low one by her bed has been left for him.
  {end:Infinity,offer:'Sednout si na stoličku u postele',view(){const t=play.time%12;t<4?table(.02*t):t<8?warmth(.02*(t-4)):plenty()}},
  {lines:talk([ve,'Strýčku! Sedněte si. Zrovna jsme v Kafarnaum.',['full-room',2.7,6.38,3.8]]).lines,end:4.6,begin(){seated();audio.packSound('case-down')},pose:t=>sitting(max(0,(t-.5)/2.6)),view:()=>view([-2.48,1.02,-.05],[-1.42,.68,.98],.012*play.time)},
  {...talk([me,'Tak čti. Dneska čti ty mně.',.8,['full-room',6.4,9.38,1.3]]),pose:sits,view:()=>views.on()}
 ]
 // Nothing to do but listen, while the picture goes from face to face.
 let chirped=0
 const told2=[[.5,ve,'„Přišli čtyři a nesli kamaráda, který nemohl chodit.“',['capernaum',0,3.65,3.1]],[5.4,ve,'„Dveřmi to nešlo. Bylo plno. Tak rozebrali střechu.“',['capernaum',3.92,7.95,3.8]]]
 const listening=()=>[
  {end:15.4,skip:'Přeskočit čtení',pose:sits,lines:told2,live(){const t=play.time;return t>.5&&t<4.9?told2[0]:t>5.4&&t<10?told2[1]:undefined},
   begin(){chirped=0;crowd.feel('work');girl.read(dim.set(-1.95,level+.86,bz).clone())},
   act(dt,t){if(t>5.6)crowd.feel('listen','tonca','fanynka');if(t>8.6)crowd.feel('air');if(t>10.6&&chirped<1){chirped=1;twitter();const f=crowd.loose(-1.2,1.55,-1.2,.02,1.6);f.vz=.06}if(t>12.4&&chirped<2){chirped=2;twitter()}},
   view(who,t){t<2.7?views.ona():t<5.2?by('barusa',.02*(t-2.7)):t<7.6?by('fanynka',.02*(t-5.2)):t<9.4?cow(.02*(t-7.6)):t<11.2?warmth(.02*(t-9.4)):t<12.9?views.cizek():two()},
   finish(){girl.watch(null);crowd.feel('listen')}},
  // They want to know how it went on.
  {...talk([names.havelka,'Střechu? A kdo jim to pak spravil?',.2,['capernaum-2',0,2.92,-1.1]],[ve,'To tady nestojí. Já bych řekla, že ti čtyři.',.4,['capernaum-2',3.1,6.7,3.5]],[names.fanynka,'A ten kamarád? Nespadl?',.2,['capernaum-2',6.83,9.12,-4.1]],[ve,'Nespadl. Drželi ho čtyři.',1.4,['capernaum-2',9.23,11.72,3]]),pose:sits,view:who=>who===names.havelka?cow(.012*play.time):who===names.fanynka?by('fanynka'):views.ona(),finish(){save('plno')}}
 ]
 // ---- Seven names.
 const given=new V()
 const seventh=()=>[
  {...talk([ve,'Něco pro vás mám. Tihle by chtěli do Dědictví. Sama jsem je sepsala.',.3,['names',.02,4.92,4.7]]),pose:sits,begin(){late.book('zavrena');girl.hold('give')},
   act(){sheetOf.visible=play.time>.5;sheetOf.position.copy(girl.left);sheetOf.position.y-=.05;sheetOf.lookAt(pos.x,level+1.28,pos.z)},view:()=>play.time<3?views.ona():two(),finish(){given.copy(sheetOf.position);audio.packSound('page')}},
  {end:1.5,pose:t=>holding((t-.1)/.9),act(dt,t){lap(sheetOf,smoothstep(t,.1,1.1),given);if(t>.8)girl.hold('rest')},view:two},
  {...talk([me,'Sedm jmen.',2.4,['names',4.94,6.65,1.6]],[me,'A kdo je Stračena?',.5,['names',6.83,8.27,2.9]]),pose:()=>holding(),act(){lap(sheetOf)},view:()=>reading(sheetOf,.27-.003*play.time)},
  {...talk([names.havelka,'Moje kráva. Kus z ní v tom je, tak ať tam má jméno.',.5,['names',8.29,12.32,0]]),pose:()=>holding(),act(){lap(sheetOf)},view:()=>cow(.012*play.time)},
  {...talk([me,'Na šest lidí a jednu krávu já potřebuju dvě vesnice. A dobré boty.',.4,['names',12.34,17.6,0]]),pose:()=>holding(),act(){lap(sheetOf,1,null,.3)},view:()=>views.on()},
  {end:2.6,pose:()=>holding(),begin(){girl.laugh(true)},act(){lap(sheetOf,1,null,.3)},view:()=>plenty(),finish(){girl.laugh(false);sheetOf.visible=false;save('jmena')}}
 ]
 // ---- Alone again, as in summer. The others can still be heard on the road.
 // Who goes out of the door after whom, how far behind and how fast.
 const goers=[['rezka',0,1.1],['tonca',1.15,1.12],['barusa',2.5,.78],['fanynka',3.3,.8],['havelka',4.7,.86]]
 const wayOut=new T.CatmullRomCurve3([[at.door[0]-.1,at.door[1]+.7],[1.5,-7.6],[.4,-4],[.24,-1.1],[.1,.3],[-.1,1.5],[-1.6,3.0],[-6,road(-6)],[-11,road(-11)]].map(([x,z])=>new V(x,0,z)),false,'centripetal'),outLong=wayOut.getLength(),on2=new V(),next2=new V()
 // An upright screen turns to the window once it is lit.
 const fromRoad=(push,lit=false)=>shot([-3.9,1.75,1.9],[lit&&cam.aspect<1?at.window[0]+.9:1.1,1.15,-6.6],push,1.15)
 function homeward(){
  outdoors('jaro');audio.gateSound?.(false);put(3.2,-30,0);dog.root.visible=true;d.state='wait';d.x=at.door[0]+1.3;d.z=at.door[1]+1.5;d.yaw=-.5;dog.pose('sit',false);leaving(0,0)
 }
 // The first ones are on the path already when the picture comes.
 function leaving(dt,t){
  for(const [id,behind,speed] of goers){
   const gone=7.4-behind*1.5+t*speed;if(gone<0){all[id].away();continue}
   const f=min(1,gone/outLong);wayOut.getPointAt(f,on2);wayOut.getPointAt(min(1,f+.01),next2);crowd.walk(id,on2.x,on2.z,look([on2.x,on2.z],[next2.x,next2.z]),gone,speed)
  }
  crowd.light();if(floor(t/.46)!==floor((t-dt)/.46))audio.contact({x:0,y:0,z:0},0,floor(t/.46)%2?1:-1,0,.17-.018*t,'steps-dirt')
 }
 // No music from here on until the answer has been heard.
 const why=()=>[
  {end:.1,cut:'out',pose:sits,view:()=>plenty(.03),finish(){homeward()}},
  {end:6.4,cut:'inout',skip:'Přeskočit',lines:[[3.7,narrator,'Sousedé se rozešli domů.',['spring-homeward',.1,2.1,2]]],live(){return play.time>3.7&&play.time<5.9?this.lines[0]:undefined},act(dt,t){leaving(dt,t)},view:()=>fromRoad(.05*play.time)},
  // The same cottage in the evening, its yard is empty and the window lit.
  {end:5.9,cut:'inout',skip:'Přeskočit',lines:[[1,narrator,'A ve světnici zůstali jen ti, kdo si ještě měli co říct.',['spring-homeward',2.5,6.45,2]]],live(){return play.time>1&&play.time<5.2?this.lines[0]:undefined},begin(){for(const [id] of goers)all[id].away();for(const a of small)a.away();light.set(hour='navecer');yard.glow(1)},view:()=>fromRoad(.31+.05*play.time,true),finish(){indoors('navecer');seated()}},
  {end:2.6,cut:'in',pose:sits,view:two},
  {...talk([me,'Slíbil jsem ti Vánoce, Verunko. A nepřišel jsem.',1,['answer',0,4.32,5.6]],[ve,'Já vím. Bylo mi smutno. A pak jsem zazvonila.',1.2,['answer',4.45,8.4,3.7]]),pose:sits,view:who=>who===ve?views.ona():views.on()},
  {...talk([me,'Slíbil jsem ti, že na něco přijdeme. K čemu tu jsi.',1.1,['answer',8.5,12.52,2.9]],[ve,'Oni mají ruce. Já mám oči.',.9,['answer',12.62,14.98,1.3]],[me,'A dohromady jste celý člověk.',1.2,['answer',15.06,17.64,6.2]]),pose:sits,view:who=>who===ve?views.ona():views.on()},
  // Her hands speak first.
  {end:1.5,pose:sits,begin(){girl.hold('smooth');voice.bed(1,.8)},view:()=>views.ruce()},
  {...talk([ve,'Bolí to pořád, strýčku.',1.2,['answer',17.68,19.5,2.8]],[me,'Já vím.',1.3,['answer',19.6,20.55,11]],[ve,'Ale už u toho nejsem sama.',1.4,['answer',20.58,22.34,1.6]]),pose:sits,act(dt,t){if(t>3)girl.hold('rest')},view:who=>who===ve?views.onaDetail():views.on()},
  // Six seconds of nothing. Only the siskin says something, once.
  {end:6,pose:sits,view:two,act(dt,t){if(t>3.2&&t-dt<=3.2)tsooee()}},
  {end:.5,cut:'out',pose:sits,view:two,finish(){save('kcemu');free()}}
 ].map(s=>Object.assign(s,{silent:true}))
 // He gets up. The case waits on the floor, the flower in the window.
 function free(){play.land(...stand,toHer);pos.y=level;caseDown();girl.hold('rest',false);girl.watch(null)}
 const idle=()=>on&&summer.inside&&done.has('kcemu')&&!done.has('domu')
 spots.push({inside:true,near:()=>idle()&&!done.has('kvet')&&close(-.45,2.05,.7),prompt:()=>'Podívat se na květ',act(){play.begin('kvet')}},
  {inside:true,near:()=>idle()&&close(-.42,1.05,1.05),prompt:()=>'Vzít si almárku',act(){play.begin('domu')}})
 // Until he takes the case he may also walk out to Líza and back.
 const outOf=()=>{outdoors('navecer');caseUp();d.state='heel';d.x=at.door[0]+.8;d.z=at.door[1]+1.3;d.yaw=0;lady.away();play.land(at.door[0]-.3,at.door[1]+1,look(at.door,[0,0]))}
 scenes.dvorek=[{end:.5,cut:'out',view:()=>views.siroko(),finish(){audio.gateSound?.(false);outOf()}}]
 scenes.dovnitr=[{end:.5,cut:'out',view:()=>shot([.9,1.9,-8.9],[at.door[0],1.3,at.door[1]],0,1.2),finish(){audio.gateSound?.(true);indoors('navecer');free()}}]
 const roams=()=>on&&!summer.inside&&done.has('kcemu')&&!done.has('domu')
 spots.push({inside:true,near:()=>idle()&&close(inside.door[0],inside.door[1],1),prompt:()=>'Vyjít na dvorek',act(){play.begin('dvorek')}},
  {near:()=>roams()&&close(at.door[0],at.door[1]+.5,1.5),prompt:()=>'Vejít do světnice',act(){play.begin('dovnitr')}})
 // ---- A flower for one day.
 const petal=new V(bloomAt[0],level+bloomAt[1],bloomAt[2]),toFlower=()=>cam.aspect<.8?view([-1.32,1.3,1.05],[-1.18,1.24,2.4],.01*play.time,1.1):view([-1.02,1.28,.98],[-1.6,1.15,2.25],.01*play.time,1.3)
 const point=()=>{girl.hold('work');girl.point([-1.93,1.08,bz+.27],[-2.02,.745,bz-.08]);girl.watch(petal)}
 const oneDay=()=>[
  {end:.4,cut:'out',view:()=>views.siroko(),finish(){seated()}},
  {end:2.6,cut:'in',pose:sits,begin:point,view:toFlower},
  {mouse:true,end:Infinity,pose:sits,get skip(){return flower.prompt},press(){flower.press()},live:()=>flower.cue(),
   begin(){late.reach(true);flower.start(()=>play.next())},visible(v){late.reach(v)},view:()=>flower.view(clock),finish(){flower.stop();late.reach(false)}},
  {...talk([me,'A zítra uvadne.',.6,['flower',5.9,7.75,3.6]],[ve,'Zítra. Ale dneska ji viděl celý Borkov.',1.2,['flower',7.78,11.25,3.1]]),pose:sits,begin(){girl.hold('rest')},view:who=>who===me?flower.view(clock,1.5):views.ona(),finish(){girl.watch(null)}},
  {end:.5,cut:'out',pose:sits,view:()=>views.ona(),finish(){save('kvet');free()}}
 ]
 scenes.kvet=oneDay()
 // ---- The last picture from her calendar. He finds his own name
 // and she draws his case beside it.
 const card=new T.Mesh(new T.PlaneGeometry(.082,.123),new T.MeshStandardMaterial({map:pictureMap(lastCard,4),roughness:.9,side:T.DoubleSide})),month=calendar(scene,january),page=[-1.9,.845,bz]
 card.visible=false;scene.add(card);girl.leaf(month.root,.116,.082,.003);girl.leaf(card,.041,.05,.001,false)
 const show=()=>{late.book('');girl.hold('book');audio.packSound('page');month.show([page[0],level+page[1],page[2]])},hide=()=>{month.show(null);late.book('zavrena');girl.hold('rest');audio.packSound('close')}
 const open={game:{get open(){return pictures.open},show(){pictures.ask(()=>{store();if(pictures.stage===3)pictures.won()},()=>play.next(),true)}},pose:sits,view:()=>views.ona()}
 const near=[{end:.4,cut:'out',view:()=>views.siroko(),finish(){seated()}}],leave={end:.5,cut:'out',pose:sits,view:()=>views.oba(),finish(){card.visible=false;hide();free()}}
 // Her raised arm would fill a tall picture, so this look starts in front of it.
 const past=()=>{views.on();if(cam.aspect<1)cam.translateZ(-.42)}
 const answer=talk([ve,'Šebestián… Já jednoho takového znám.',.7,['saints-last',23.13,26.62,4.7]],[me,'A jaký je?',.6,['saints-last',26.74,27.86,5.1]],[ve,'Chodí pozdě. Ale chodí.',1.6,['saints-last',27.99,30.05,3.8]])
 scenes.obrazek=[
  ...near,
  {...talk([ve,'Počkejte, strýčku. Jeden obrázek mi zbyl.',.4,['saints-last',.05,3.2,4]],[me,'A kdo to je?',.3,['saints-last',3.35,4.52,6.4]],[ve,'Hádejte. Jméno jsem začmárala.',.3,['saints-last',4.65,7.3,3.4]]),cut:'in',pose:sits,begin(){pictures.prepare(true);late.book('zavrena');girl.hold('give')},
   act(dt,t){const f=smoothstep(t,.2,1);if(!card.visible){card.visible=true;girl.grip(1,'leaf',.3)}card.position.set(lerp(-1.95,-2,f),level+lerp(.72,.95,f),bz+lerp(-.06,-.25,f));card.lookAt(pos.x,level+1.28,pos.z)},view:who=>who===me?past():views.ona(),finish(){card.visible=false;girl.grip(1,null);show()}},
  open,
  // Nothing is said when he closes the calendar with the picture still loose.
  {get end(){return pictures.stage===3?answer.end:.05},get lines(){return pictures.stage===3?answer.lines:null},pose:sits,begin(){girl.watch(eyes.set(pos.x,level+1.3,pos.z).clone())},act(dt,t){if(t>answer.lines[2][0])girl.smile(1)},view:who=>who===me?past():views.ona(),finish(){girl.smile(0);girl.watch(null)}},
  leave
 ]
 scenes.listovat=[...near,{get end(){return pictures.wait(.6,play.time)},cut:'in',pose:sits,begin(){pictures.prepare(true);show()},view:()=>views.ona()},open,leave]
 // Before the case, which waits close by.
 spots.unshift({inside:true,near:()=>idle()&&pictures.stage>1&&close(...inside.floor,pictures.stage>2?.5:.64),prompt:()=>pictures.stage>2?'Prohlédnout s Verunkou obrázky':'Podívat se s Verunkou do kalendáře',act(){play.begin(pictures.stage>2?'listovat':'obrazek')}})
 // ---- He takes the case without haste. He has known about it for some time.
 const ready=()=>{put(...stand,toHer,level);caseUp();girl.hold('rest',false)}
 const parting=()=>[
  {end:.4,cut:'out',view:()=>views.siroko(),finish(){ready();audio.packSound('case-back')}},
  {...talk([me,'Půjdu teď domů, Verunko. Do Blažovic.',.3,['goodbye-1',.03,3.45,4.8]],[ve,'Už? Vždyť jste sotva přišel.',.3,['goodbye-1',3.46,6.16,6.8]],[me,'Marianka stůně. Psali mi to už před Velikonocemi.',.5,['goodbye-1',6.18,10.1,4.8]],[ve,'To je ta, co vás poslala pro dříví.',.5,['goodbye-1',10.17,12.82,5.6]],[me,'Ta.',1.9,['goodbye-1',12.84,13.9,10.4]]),cut:'in',view:(who,t,first)=>first&&t<1.6?views.siroko():standing(who)},
  {...talk([ve,'Bojíte se o ni?',.6,['goodbye-1',13.95,15.22,7.3]],[me,'Už ne. Je v dobrých rukou, i kdyby se neuzdravila. Jen u toho nemá být sama.',.7,['goodbye-1',15.28,21.4,.6]],[ve,'A co jí řeknete?',.5,['goodbye-1',21.44,22.7,6.5]],[me,'Nic. Sednu si k ní. To mě naučila jedna holka.',1,['goodbye-1',22.74,26.4,4.8]]),view:standing},
  // Her rosary leaves its place on the bed and goes into his hand.
  {end:2.2,begin(){owner='gift';girl.hold('give')},view:()=>view([-.98,1.2,.86],[-2.06,.88,1.68],.02*play.time,1.3)},
  {...talk([ve,'Tak jí dejte tenhle. Je z našich zrnek.',.3,['goodbye-2',.04,2.75,2.7]]),view:()=>view([-.98,1.2,.86],[-2.06,.88,1.68],.044,1.3)},
  {...talk([ve,'A kdy zas přijdete?',.3,['goodbye-2',2.88,4.5,5.9]],[me,'To nevím. Ale tentokrát dám vědět.',.9,['goodbye-2',4.54,7.52,.4]]),begin(){owner='hand';girl.hold('rest')},view:who=>who===me?view([-2.12,1.26,1.72],[stand[0],1.08,stand[1]],.01*play.time,1.3):views.ona()},
  {end:Infinity,offer:'Vydat se domů a ukončit kapitolu',view:()=>view([-2.2,1.42,-.6],[-1.42,1.05,1.3],.006*min(play.time,10),1.3)},
  {end:.55,cut:'out',view:()=>view([-2.2,1.42,-.6],[-1.42,1.05,1.3],.06,1.3),finish(){audio.gateSound?.(false);outside()}},
  ...home()
 ]
 // ---- The neighbours are still on the road. One of them starts the refrain,
 // the others join, and at last Verunka from her window.
 const folk=[['rezka',-2.75,1.75,-.1],['fanynka',-2.25,1.55,.1],['barusa',-4.7,1.85,0],['tonca',-5.9,2.0,.1],['havelka',-3.9,5.0,PI]],kids=[[-4.2,1.6],[-5.25,1.7]]
 const choir=[['apolena',.95,-.2,0],['vincek',.7,.3,2],['lojzik',.6,-.35,4.1],['verunka',.95,.1,8]],voicesOf={[names.rezka]:0,[names.havelka]:2,[names.tonca]:4.1,[names.fanynka]:4.1}
 const verse=7.95;let sung=[],since=-1,round=0,ebb=1
 function refrain(){for(const [who,loud,side,from] of choir){const one=audio.voices?.effects.start('sing-'+who,.05,[0,7.85],loud,1,side);if(one)sung.push([one,from])}}
 function singing(dt){
  if(since<0)return;const before=since;since+=dt
  if(before===0||floor(since/verse)!==floor(before/verse)&&since<verse*2.9){round++;if(round<4)refrain()}
  for(const [one,from] of sung)one.gain(ebb*smoothstep(since,from-.05,from+.5))
 }
 const hush=()=>{for(const [one] of sung)one(1.6);sung=[];since=-1;round=0}
 const sings=name=>since>=0&&since<verse*2.9&&since>(voicesOf[name]??99)
 const trail=new T.CatmullRomCurve3([[at.door[0]-.1,at.door[1]+.8],[1.3,-8],[.3,-4],[.24,-1.1],[.1,.3],[-.05,1.4],[-1.5,3.1],[-5,road(-5)],[-9,road(-9)],[-14,road(-14)]].map(([x,z])=>new V(x,0,z)),false,'centripetal'),long=trail.getLength(),spot=new V(),stride=1.18
 let gone=0,ahead=false
 function outside(){
  outdoors('navecer');gone=0;hush();ebb=1;trail.getPointAt(0,spot);put(spot.x,spot.z,0);d.state='wait';d.x=.98;d.z=-1.2;d.yaw=.2;dog.pose('sit',false);lady.stand(-1.05,-1.0,1.0);load.visible=false
  for(const [id,x,z,yaw] of folk)crowd.walk(id,x,z,yaw,0,0);crowd.light()
  for(const [i,[x,z]] of kids.entries()){const [,upright,lap]=small[i].root.children[0].children;small[i].stand(x,z,0);upright.visible=true;lap.visible=false}
 }
 // Everybody looks at him and nods once as he goes by.
 // Who talks with him looks up again once he stands.
 let onWay=1,was=0
 function nodding(dt=.016){
  onWay=damp(onWay,+(gone!==was),5,dt);was=gone
  for(const [id,x,z] of folk){
   const a=all[id],far=hypot(pos.x-x,pos.z-z),nod=far<3.1?.42*onWay*sin(PI*smoothstep(far,3.1,1.5)):0;dim.set(pos.x,1.5-nod,pos.z)
   if(a.gaze)a.gaze(dim,1);else a.work({hands:[hand(a,-.07,1.0,.2).clone(),hand(a,.07,1.0,.2).clone()],at:dim.clone(),heed:.9,only:'arms'})
  }
  for(const a of small)a.gaze(dim.set(pos.x,1.4,pos.z),1)
 }
 function along(dt,delta){gone=min(long,gone+stride*dt);trail.getPointAt(gone/long,spot);delta.set(spot.x-pos.x,0,spot.z-pos.z);pos.x=spot.x;pos.z=spot.z}
 // Where he stops on the trail to talk, found by its place along the road.
 const reach=x=>{for(let i=400;i--;){trail.getPointAt(i/400,spot);if(spot.x>x)return i/400*long}return 0}
 const halts={first:reach(-2.3),next:reach(-5.15),last:reach(-6.5)}
 // He walks as far as the halt and then turns to whoever speaks.
 const upTo=(halt,to)=>({walk(dt,delta){if(gone<halt)along(Math.min(dt,(halt-gone)/stride),delta);else delta.set(0,0,0)},
  face(dt){if(gone<halt-.01)return;const [x,z]=to(),r=player.root.rotation,d=atan2(x-pos.x,z-pos.z)-r.y;r.y+=atan2(sin(d),cos(d))*(1-Math.exp(-5*dt))}})
 const spotOf=id=>folk.find(f=>f[0]===id).slice(1,3),nearOnes=[-2.55,1.65]
 const passing={skip:'Přeskočit závěr',walk:along,singing:sings}
 // A word by the road: he comes up, stops and turns to them. `lead` is the silence
 // before the first line, while he still walks.
 const bye=(halt,to,lead,more,lines,view)=>{
  const stop=upTo(halt,to),said=talk(...lines),start=said.end
  for(const l of said.lines)l[0]+=lead
  return {...more,skip:'Přeskočit závěr',lines:said.lines,end:start+lead,walk:stop.walk,act(dt){nodding(dt);stop.face(dt);turnTo(pos.x,pos.z,dt)},view}
 }
 const home=()=>[
  {...passing,end:6.4,cut:'in',act(dt,t){nodding();turnTo(pos.x,pos.z,dt)},view:()=>shot([-1.15,1.5,-3.6],[pos.x-.1,1.15,pos.z],0,1.2)},
  bye(halts.first,()=>nearOnes,1.0,{begin(){gone=max(gone,halts.first-1.7)}},
   [[names.rezka,'S Pánem Bohem, pane Kubínku! A příště přijďte na koláče.',.15,['spring-farewell',0,4.2,-2.5]],[names.fanynka,'A přinesete zase nějaký příběh?',.15,['spring-farewell',4.27,6.66,.5]],[me,'Ten už máte. Vypráví ho Verunka.',.4,['spring-farewell',6.67,9.85,-1]]],
   who=>who===names.fanynka?shot([-1.72,1.12,2.75],[-2.14,.98,1.5],.01*play.time,1.3):who===me?shot([-1.6,1.42,1.15],[pos.x,1.42,pos.z],.01*play.time,1.3):shot([-.55,1.5,2.95],[-2.6,1.25,2.0],.02*play.time,1.25)),
  bye(halts.next,()=>play.time<3.6?spotOf('barusa'):spotOf('tonca'),1.4,{begin(){gone=max(gone,halts.first)}},
   [[names.barusa,'Ať vás nohy nesou.',.35,['spring-farewell',9.88,11.68,1]],[names.tonca,'Děkujem za tu knížku.',.5,['spring-farewell',11.76,13.5,2.5]]],
   who=>who===names.tonca?shot([-7.0,1.42,3.1],[-5.8,1.25,2.05],.01*play.time,1.3):shot([-6.5,1.5,4.1],[-4.9,1.2,2.0],.02*play.time,1.25)),
  // Havelka only finds his words when the old man is past him.
  bye(halts.last,()=>spotOf('havelka'),.9,{begin(){gone=max(gone,halts.next)}},
   [[names.havelka,'Tak... šťastnou cestu. A kdyby něco, tak jsem doma.',.5,['spring-farewell',13.52,18.72,0]],[me,'S Pánem Bohem, sousedé.',1,['spring-farewell',18.84,20.98,5]]],
   who=>who===me?shot([-4.9,1.5,2.75],[pos.x,1.4,pos.z],.01*play.time,1.25):shot([-5.3,1.55,3.6],[-3.9,1.42,5.0],.012*play.time,1.3)),
  {...passing,end:8.4,begin(){gone=max(gone,halts.last);since=0},act(dt){singing(dt);nodding();turnTo(pos.x,pos.z,dt)},view:()=>shot([-13.4,1.62,5.2],[lerp(-5.2,-8.4,smoothstep(play.time,0,8)),1.2,2.7],.012*play.time,1.25)},
  // Her voice comes from the open window.
  {...passing,end:3.6,act(dt){singing(dt);nodding()},view:()=>shot([at.window[0]+.9,1.62,at.window[1]+2.5],[at.window[0],1.38,at.window[1]],.03*play.time,1.2)},
  // The road home. Behind him one lit window, ahead his village in the haze.
  {end:16.4,skip:'Přeskočit závěr',lines:[[2.2,narrator,'Celý život se zastavoval u cizích.',['ending',0,2.85,.8]],[8.4,narrator,'Teď se šel zastavit doma.',['ending',2.97,4.88,2.4]]],live(){const t=play.time;return t>2.2&&t<5.8?this.lines[0]:t>8.4&&t<12.4?this.lines[1]:undefined},
   begin(){away();blazovice.visible=true;gone=-15;ahead=false;lastWay.show('before');light.set('navecer',walked,middle)},
   walk(dt,delta){gone=-15-stride*play.time-(play.time>7?9:0);const z=road(gone);delta.set(gone-pos.x,0,z-pos.z);if(delta.length()>1)delta.set(0,0,0);pos.x=gone;pos.z=z;pos.y=height(gone,z)+(ahead?lift+.012:.012)},
   act(dt,t){if(t>=7&&!ahead){ahead=true;lastWay.show('last');light.set('navecer',fields,amid)}lastWay.update(t);ebb=1-.95*smoothstep(t,0,10);singing(dt)},
   view(who,t){const x=pos.x,z=pos.z,y=pos.y;if(t<7)shot([x-3.1,y+1.35,z+2.3],[x+.7,y+1.2,z-.55],0,1.25);else shot([-29.2-.1*(t-7),height(-29.2,4)+1.5,road(-29.2)+1.3],[-60,height(-29.2,4)+2.1,road(-29.2)-3.4],0,1)},cut:'out',
   finish(){hush();pos.y=0;owner='';blazovice.visible=false;lastWay.show(false);light.set('navecer');save('domu');play.land(...way(to),-PI/2);ended()}}
 ]
 scenes.plno=[...window(),...enter(),...listening(),...seventh(),...why()]
 // The same from the middle, after a reload.
 const again=(crowded,more=()=>{})=>({end:.1,cut:'in',pose:sits,begin(){indoors();if(crowded){fill();crowd.feel('listen')}seated();more()},view:two})
 scenes.jmena=[again(true),{end:.5,cut:'in',pose:sits,view:two},...seventh(),...why()]
 scenes.kcemu=[again(true),...why()]
 scenes.domu=parting()

 const morning={in:{'spring-morning':.25},out:{'spring-morning':1}},evening={in:{'evening-field':.12},out:{'evening-field':.6}}
 let before
 const api={
  flower,get on(){return on},
  // Free by her bed, and free in the yard where Líza and the shed are.
  get free(){return idle()},get yard(){return on&&!summer.inside&&done.has('pozde')&&!done.has('domu')},outOf,
  // The album leads away to another season: nothing of the spring stays there.
  pause(){on=false;away();caseUp();flower.show(false);sheetOf.visible=false;girl.watch(null);girl.hold('rest',false);lady.away();late.book('');play.remarks.away=before},
  get air(){return hour==='jaro'?summer.inside?morning.in:morning.out:summer.inside?evening.in:evening.out},
  // Not at the gate, where he says he is sorry, nor under the song on the road.
  get tune(){return summer.inside?'parlour':hour!=='jaro'||scenes.pozde.includes(play.step)?null:'yard'},get name(){return hour==='jaro'?'Jaro · ráno':'Jaro · podvečer'},get beads(){return beads},
  hint(){
   if(!done.has('jaro'))return 'Jaro.'
   if(!done.has('pozde'))return 'V brance stojí paní Pilná.'
   if(!done.has('plno'))return 'Z okna je slyšet Verunka. Čte nahlas.'
   return done.has('kcemu')?'':'U Verunky je plno.'
  },
  // From the end of the winter or after a reload. Returns where he stands
  // when nothing plays.
  begin(){
   on=true;before??=play.remarks.away;kept.add(flower.root);kept.add(beads);late.cold.stay();play.remarks.away=['Dneska ne. Už jednou jsem přišel pozdě.',['lines-sebestian',17.43,20.5,-.1]];play.remarks.run=['Kam ten spěch? Chalupa neuteče.',['lines-sebestian',20.76,23.6,2]];const next=order.find(id=>!done.has(id));load.visible=false
   if(next==='pozde'||next==='plno'){
    outdoors('jaro');d.state='heel';lady.stand(...next==='pozde'?[...gate,0]:aside2)
    const p=next==='pozde'?[...way(to),PI/2]:[.1,-1.9,PI];d.x=p[0]+.8;d.z=p[1]+.4;return p
   }
   // Nothing else has to happen, so he stands by her and may look around.
   if(next==='domu'){indoors('navecer');free();return [...stand,toHer,level]}
   play.begin(next);return null
  },
  update(){
   if(play.busy||summer.inside)return
   if(!done.has('pozde')&&close(gate[0],gate[1]+1.2,2.3))return play.begin('pozde')
   if(done.has('pozde')&&!done.has('plno')&&!told&&close(...at.window,6.2)){told=true;tell(ve,'„Sešlo se jich tolik, že nebylo místo ani přede dveřmi.“',['capernaum',8.1,11.78,2,2600])}
  }
 }
 return api
}
