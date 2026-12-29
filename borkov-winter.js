// Chapter V, winter: the first book has come and Verunka wants to share it. She
// rings her bell and stops the neighbours on the road with an offer, they sit
// down at a heap of feathers and she reads the storm on the lake to them. In the
// morning Havelka brings milk. The stage, the bed and the eyes are those of
// borkov-autumn.js, whoever comes is in borkov-guests.js.
// The storm is retold after Mark 4, 35-41. That she read to women and girls who
// came to her is in the source, the names, the talks and the feathers are ours.
import * as T from 'three'
import {choice} from './summer-choice.js'
import {guests,traces,names,places,cap} from './borkov-guests.js'
import {memories} from './borkov-summer.js'
import {road} from './borkov-ground.js'
import {at} from './pastouska.js'
import {masonry} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'

const {sin,cos,min,max,abs,PI,hypot,tan,sign}=Math,{smoothstep,lerp,damp,clamp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná'
export const order=['zima','rezka','tonca','barusa','fanynka','havelka','pozvani','beseda','cetba','mleko','slova']
export const invited=['rezka','tonca','barusa','fanynka','havelka']
// What they say, the plea that shames them and the offer that stops them.
const talks={
 rezka:{says:'Nemám čas, Verunko! Doma na mě čeká pytel peří.',plea:'Prosím, zastavte se. Je mi smutno.',shy:'Já… já opravdu musím. Snad jindy.',offer:'Tak ho vezměte s sebou. Vy máte ruce, já mám oči.',yes:'S pytlem? No… to by šlo.'},
 tonca:{says:'Já… jdu k muzice. Nezlob se.',plea:'Nechoď tam. Zůstaň radši se mnou.',shy:'Promiň. Oni už na mě čekají.',offer:'Nezlobím. Přijď potom a všechno mi řekni. A já ti povím, kde jsem byla já.',yes:'Ty? A kde? …Tak já přijdu!'},
 barusa:{says:'Já neznám písmenka, děvenko. Na co bych tam lezla.',plea:'Prosím vás, aspoň na chvilku. Nikdo za mnou nechodí.',shy:'Pánbůh tě potěš, chudinko.',offer:'Já je znám za vás. A vy zase znáte všechno, co v knížkách není.',yes:'To je pravda. Toho by bylo.'},
 fanynka:{says:'A budou tam obrázky?',plea:'Nebudou. Ale přijď, jsem tu pořád sama.',shy:'Já se musím zeptat maminky.',offer:'Budou. A když ne, tak si je vymyslíme.',yes:'Já umím vymyslet draka!'},
 havelka:{says:'Knížky? Ty ti krávu nenahradí.',plea:'Prosím, strýčku. Kvůli mně.',shy:'No… já už půjdu.',offer:'Nenahradí. Tak se přijďte podívat, co za ni maminka koupila.',yes:'Hm. Podívat se můžu.'}
}
// The storm: how each line wants to be read and what the faces say before.
const ways=['Nahlas','Potichu','Počkat']
const storm=[
 {text:'Zvedl se vítr a vlny házely lodičkou sem a tam.',way:0,ask:'Vítr, vlny, lodička. Jak to přečteš?',hint:'Rézce a Baruše klesá hlava. Chtělo by to vítr až do světnice.'},
 {text:'A Ježíš vzadu na polštáři spal.',way:1,ask:'A teď? On spí.',hint:'Fanynka se drží mámy a skoro nedýchá.'},
 {text:'Vzbudili ho: „Mistře, vždyť zahyneme!“ On vstal…',way:2,ask:'On vstal… A co teď?',hint:'Všichni vzhlédli. Ruce s peřím zpomalují.'},
 {text:'…a řekl větru: „Mlč!“',way:0,ask:'Jak se mluví s větrem?',hint:'Čekají. Ten vítr je pořád slyšet.'},
 {text:'„A bylo ticho.“',way:2,ask:'A bylo ticho.',hint:'Nikdo se ani nepohne.'}
]
const spoken=text=>.9+text.split(/\s+/).length/2.4
function talk(...lines){
 let t=0
 const timed=lines.map(([who,text,rest=0])=>{const start=t;t+=spoken(text)+rest;return [start,who,text]})
 return {lines:timed,end:t+.3}
}

export function winter(stage){
 const {play,summer,touch,audio,done,save,ended,havelka,voice,room,girl,dog,sight,view,eye,window1,seenOut,behind,frame,hint,settle}=stage
 const {scene,cam,scenes,tell}=play,bz=inside.bed[1],crowd=guests(play,havelka),left=traces(room.root),{all}=crowd
 const ask=choice(touch,'Verunka')
 const reader=new V(eye.x,eye.y-.1,eye.z),window2=new V(at.window[0]+.1,1.35,at.window[1]+.2)
 // Steps in the snow and boots knocked clean on the threshold.
 const stamp=(x,z,k=1)=>audio.contact({x,y:0,z},0,k,0,.6,'steps-dirt')

 // ---- Snow on the window, a talk about how many people live in the village.
 const plant=[inside.window[0]+.05,1.42,2.46]
 const opening=()=>[
  {...talk([narrator,'Napadl sníh. Z fary přišla první kniha. A Šebestián nepřicházel.',1.5]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){stage.year='zima';stage.enter('zima');stage.sit('pec','latani');stage.book('zavrena')},
   view:()=>view([plant[0]-.12+.05*play.time,1.36,1.42-.03*play.time],plant,0,1.15)},
  {...talk([ve,'Mami, kolik je v Borkově lidí?'],[mother,'Tři sta. Proč?'],[ve,'A číst nás umí jak kdo. Tolik knížek jen pro dvě, to je hřích.',.8]),view:who=>who===mother?stage.toMother(1.2):stage.toHer(),
   finish(){save('zima');settle(-1.75,-.05)}}
 ]
 scenes.zima=opening()

 // ---- Five neighbours on the road. E rings the bell, then she has to choose.
 let id=null,phase='',t=0,x=0,z=0,way=1,gone=0,queue=[],shamed=new Set(),line=null,wrong=false,lead=0,told=false
 const gate=[.02,.5],pace={rezka:1.45,tonca:1.35,barusa:.8,fanynka:1.5,havelka:1.05},tall={rezka:1.52,tonca:1.32,barusa:1.42,fanynka:.95,havelka:1.6}
 const lane=q=>road(q)-.55
 function coming(next){
  id=next;phase='walk';t=0;gone=0;way=['rezka','barusa','fanynka'].includes(id)?-1:1;x=-way*(id==='barusa'?5.2:7.6);z=lane(x);line=null;lead=0
  for(const o of invited)if(o!==id)all[o].away()
 }
 function says(who,text,then,rest=.3){line={who,text,end:spoken(text)+rest,then};t=0;phase='line'}
 function offer(){
  phase='ask';t=0;const q=talks[id],flip=invited.indexOf(id)%2,options=flip?[q.offer,q.plea]:[q.plea,q.offer]
  ask.ask(`${names[id]}: „${q.says}“`,options,i=>{
   ask.hide();wrong=i!==(flip?0:1)
   says(ve,options[i],()=>{
    if(wrong){shamed.add(id);queue.push(id)}
    says(names[id],wrong?q.shy:q.yes,()=>{phase='leave';t=0;if(!wrong)save(id)},.5)
   },.2)
  },false,new Set(shamed.has(id)?[flip?1:0]:[]))
 }
 function ring(){room.ring();voice.ring('cord',1,-.2);phase='turn';t=0}
 const step={
  mouse:true,end:Infinity,
  get offer(){return phase==='walk'&&abs(x)<7.2?'Zazvonit':phase==='line'?'Přeskočit':''},get skip(){return 'Počkej, někdo jde…'},
  press(){if(phase==='walk'&&abs(x)<7.2)ring();else if(phase==='line')t=line.end},
  live:()=>phase==='line'?[0,line.who,line.text]:phase==='hint'?[0,ve,'Prosit je nebudu. Radši jim něco nabídnu.']:undefined,
  begin(){queue=invited.filter(o=>!done.has(o));shamed=new Set();told=false;coming(queue.shift())},
  visible(v){ask.visible(v);behind.visible(v)},
  finish(){ask.hide();crowd.out()},
  act(dt){
   t+=dt;let speed=0,yaw=way*PI/2
   if(phase==='walk'||phase==='leave'){
    speed=pace[id]*(phase==='leave'?(wrong?1.5:1.15)*smoothstep(t,.1,.7):1);x+=way*speed*dt
    const goal=lane(x);z=phase==='leave'?damp(z,goal,1.3,dt):goal
    yaw=way*PI/2-(phase==='leave'?.7*way*smoothstep(z-goal,-.2,-2.4)*-1:0)*-1
    if(phase==='walk'&&way*x>7.8){way=-way;gone=0}
    if(phase==='leave'&&(way*x>5.6||t>5)){
     if(shamed.size&&!told){told=true;phase='hint';t=0;all[id].away();return}
     onward();return
    }
   }else if(phase==='hint'){if(t>3.8)onward();return}
   else if(phase==='turn'){
    // Hears the bell, looks round and comes to the gate.
    const d=hypot(gate[0]-x,gate[1]-z);speed=d>.06?min(pace[id]*1.1,2.2*d+.2)*smoothstep(t,.5,1):0
    yaw=t<.5?way*PI/2:Math.atan2(gate[0]-x,gate[1]-z);if(d>.001){x+=(gate[0]-x)/d*speed*dt;z+=(gate[1]-z)/d*speed*dt}
    if(d<=.08)says(names[id],talks[id].says,offer)
   }else{yaw=Math.atan2(window2.x-x,window2.z-z);if(phase==='line'&&t>line.end){const f=line.then;f();return}}
   gone+=speed*dt;lead+=angle(yaw-lead)*(1-Math.exp(-dt*6))
   crowd.walk(id,x,z,phase==='walk'?yaw:lead,gone,speed);if(phase==='walk')lead=yaw
   if(speed&&floor(gone/.62)!==floor((gone-speed*dt)/.62))stamp(-2.4,-6,gone%1.24<.62?1:-1)
   const a=all[id],eyes=window2
   if(id==='tonca'||id==='fanynka')a.gaze(phase==='walk'||phase==='leave'?null:eyes,1)
   else if(id==='havelka')a.work(speed?null:{hands:[side(a,-.16,.98,.2),side(a,.16,.98,.2)],at:eyes,heed:.9,only:'arms'})
   else a.work(speed?{hands:[side(a,-.13,.96,.2),side(a,.13,.96,.2)],at:null}:{hands:[side(a,-.1,1.0,.24),side(a,.1,1.0,.24)],at:eyes,heed:.8})
  },
  // Wide through the panes, then close to whoever stopped at the gate.
  view(){
   const small=id==='fanynka',h=small?1.42:tall[id]
   if(phase==='walk'||phase==='leave'||phase==='hint'){frame.hidden=false;seenOut(clamp(x,-6,6)*.86,.6,.55);return}
   if(phase==='turn'&&t<1.1){frame.hidden=false;seenOut(clamp(x,-6,6)*.86,.6,.55+.05*t);return}
   frame.hidden=true;play.shot(small?[-.3,1.72,-1.5]:[-.62,h+.1,-1.62],[gate[0]-.04,small?.84:h-.3,gate[1]],.012*min(t,8),1.45)
  }
 }
 const {floor}=Math,angle=a=>Math.atan2(sin(a),cos(a)),hs=[new V(),new V()]
 function side(a,s,h,f){const r=a.root.rotation.y,o=hs[s<0?0:1];return o.set(a.root.position.x+s*cos(r)+f*sin(r),a.root.position.y+h*a.root.scale.y,a.root.position.z-s*sin(r)+f*cos(r))}
 function onward(){if(queue.length)coming(queue.shift());else play.next()}
 const inviting=()=>[
  {end:1.3,begin(){room.ring();voice.ring('cord',1,-.4)},view:()=>sight(-1.6,1.33,1.6)},
  {end:.45,cut:'out',view:()=>sight(-1.42,1.42,2.6,.12*play.time),finish(){stage.outside('zima')}},
  step,
  {...talk([ve,'Tak. A teď uvidíme, kdo přijde.',.6]),...behind,cut:'out',view:()=>seenOut(.4-.1*play.time,-.4),finish(){frame.hidden=true;save('pozvani')}}
 ]

 // ---- In the evening they come one after another and knock off the snow.
 const doorway=(h=1.38)=>sight(2.3,h,inside.door[1]+.02,cam.aspect>1?2.75:2.35)
 function arrival(ids,line,{first=false,h}={}){
  const words=talk(line)
  return [{...words,lines:words.lines.map(([a,...r])=>[a+1.1,...r]),end:words.end+1.2,cut:'inout',skip:'Přeskočit',
   begin(){if(first){stage.enter('beseda');stage.sit('drani','peri');room.table.visible=false;stage.book('zavrena');crowd.heap(true);dog.root.visible=true}
    audio.gateSound?.(true);for(const [i,o] of ids.entries())crowd.door(o,ids.length>1?(i?.36:-.2):0,2.2-.1*i)},
   act(dt,t){
    // Boots against the threshold.
    for(const [i,o] of ids.entries()){const a=all[o],k=(t-.35-.12*i)*3.4,on=k>0&&k<4;a.root.position.y=level+(on?.035*abs(sin(k*PI)):0)
     if(on&&floor(k)!==floor(k-dt*3.4)){stamp(2.2,.9,floor(k)%2?1:-1);for(let n=0;n<2;n++)crowd.loose(9,-1,9)}
     if(a.gaze)a.gaze(t>1?eye:null,1);else if(o!=='havelka')a.work({hands:[side(a,-.1,1,.24),side(a,.1,1,.24)],at:t>1?eye:null,heed:.8})}
   },view:()=>doorway(h),finish(){for(const o of ids)if(o!=='havelka')all[o].away()}}]
 }
 const together=(push=0)=>{const d=max(1.85,1.02/(tan(34.5*PI/180)*cam.aspect));sight(-1.45,1.04,-2.05,4.05-d+push)}
 const byDoor=(push=0)=>sight(all.havelka.root.position.x,1.44,all.havelka.root.position.z,hypot(all.havelka.root.position.x-eye.x,all.havelka.root.position.z-eye.z)-(cam.aspect>1?1.75:2.3)+push)
 const close=(who,push=0)=>{const x=places[who],h=who==='fanynka'?1.05:1.2,d=(who==='fanynka'?1.25:1.35)-push;sight(x,h,-2.2,hypot(x-eye.x,-2.2-eye.z)-d)}
 // Everybody at the table, Havelka by the door, bareheaded with the hat in his hand.
 const held=cap();held.visible=false;scene.add(held)
 const stood=[[2.42,.2],[2.0,-.02],[1.2,-.42]];let nearer=0
 function sitDown(){
  crowd.out()
  crowd.gather(true);all.havelka.stand(...stood[0],-1.25,false,level);all.havelka.root.position.y=level;all.havelka.stroll(null);crowd.hat.visible=false;held.visible=true;nearer=0
  dog.root.visible=true;dog.root.position.y=level;dog.pose('lie',false);dog.stand(.95,-1.05,-.9);dog.root.position.y=level
 }
 let yawn=0
 function evening(dt,time){
  if(!crowd.working)return
  const a=all.havelka,[hx,hz]=[a.root.position.x,a.root.position.z],goal=stood[nearer],d=hypot(goal[0]-hx,goal[1]-hz)
  if(d>.04){const k=min(1,.8*dt/d);a.stand(hx+(goal[0]-hx)*k,hz+(goal[1]-hz)*k,-1.25,false,level);walked+=.8*dt;a.stroll(walked)}else a.stroll(null)
  yawn=max(0,yawn-dt);const f=yawn?smoothstep(yawn,0,.5)*(1-smoothstep(yawn,2,2.5)):0,r=side(a,-.03-.05*(1-f),lerp(1.02,1.5,f),lerp(.24,.19,f)).clone(),l=side(a,.08,1.02,.24)
  const up=target.copy(reader);if(f)up.y+=.9*f
  a.work(d>.04?null:{hands:[r,l],at:up,heed:.9,ease:.6,side:1,only:'arms'})
  held.position.copy(l);held.position.y-=.04;held.rotation.set(.5,a.root.rotation.y,.2)
  dog.watch(reader);dog.update(dt)
 }
 let walked=0;const target=new V()

 // ---- "Čti, ať to vidí".
 // The subtitle is as loud as she is.
 const tone=i=>{document.body.classList.toggle('aloud',i===0);document.body.classList.toggle('softly',i===1)}
 let part=0,at2=0,phase2='',ruled=new Set(),chosen=0,spokeFor=0
 function question(){
  tone(-1)
  phase2='ask';at2=0;hint('')
  if(part===0)crowd.feel('bored','rezka','barusa');if(part===1){crowd.feel('work');crowd.feel('hug','fanynka')}
  if(part===2)crowd.feel('listen','tonca','fanynka');if(part===3)crowd.feel('air');if(part===4)crowd.feel('listen')
  ask.ask(storm[part].ask,ways,i=>{ask.hide();hint('');chosen=i;tone(i);phase2=i===storm[part].way?'read':'dull';at2=0;spokeFor=spoken(storm[part].text)+(i===1?.8:i===2?.2:0);if(phase2==='dull')ruled.add(i);else ruled=new Set()},true,ruled)
 }
 const after=[2.6,3,3.6,3.2,5.2]
 const reading={
  mouse:true,end:Infinity,get skip(){return phase2==='ask'?'':'Přeskočit'},press(){if(phase2!=='ask')at2=99},
  live:()=>(phase2==='read'||phase2==='dull')&&at2<spokeFor?[0,ve,storm[part].text]:undefined,
  singing:n=>n===names.havelka&&yawn>.5&&yawn<2.2,
  begin(){part=0;ruled=new Set();girl.lie(true);stage.book('nad');girl.hold('above');stage.reach(true);question()},
  visible(v){ask.visible(v);stage.reach(v)},finish(){ask.hide();hint('');stage.reach(false);tone(-1);stage.quiet=true},
  act(dt){
   const before=at2;at2+=dt;const pass=s=>before<s&&at2>=s
   if(phase2==='ask'){if(pass(3.2))hint(storm[part].hint);return}
   if(phase2==='dull'){
    // Nothing is spoiled, only Havelka yawns.
    if(pass(spokeFor)){yawn=2.6;if(part!==1)crowd.feel('bored','rezka');tone(-1)}
    if(at2>spokeFor+2.7)question();return
   }
   if(pass(spokeFor*.55)){
    stage.quiet=true
    if(part===0){crowd.feel('listen');crowd.feel('hug','fanynka')}
    if(part===1)crowd.feel('lean')
    if(part===2){crowd.feel('air');nearer=1}
    if(part===3){crowd.feel('listen');crowd.feel('cross','barusa')}
   }
   if(part===4&&pass(spokeFor)){crowd.feel('listen');nearer=2;feather=crowd.loose(-1.42,1.62,-1.72,0,1.5);feather.vz=.02}
   if(pass(spokeFor))tone(-1)
   if(at2>spokeFor+after[part]){part++;if(part<storm.length)question();else play.next()}
  },
  view(){
   if(phase2==='ask')return together(.02*min(at2,8))
   if(phase2==='dull')return at2<spokeFor?stage.near():byDoor()
   // Her voice first, then what it does to them.
   if(at2<spokeFor*.5)return chosen===1?stage.near():stage.toHer()
   const s=at2-spokeFor*.5
   if(part===0)return close('fanynka',.03*s)
   if(part===3)return close('barusa',.03*s)
   if(part===4&&feather)return together(.05*s)
   together(part===1?.12*s:part===2?.2+.05*s:0)
  }
 }
 let feather=null
 const visit=()=>[
  ...arrival(['rezka','fanynka'],[names.rezka,'Nesu to peří. A Fanynku, ta by mi doma neusnula.'],{first:true,h:1.24}),
  ...arrival(['barusa'],[names.barusa,'Já se přišla jen ohřát.'],{h:1.3}),
  ...arrival(['tonca'],[names.tonca,'Už jsem tu! Musím vám říct, kdo dneska tancoval.'],{h:1.22}),
  ...arrival(['havelka'],[names.havelka,'Já jen na chvilku. Postojím u dveří.'],{h:1.46}),
  {end:2.6,cut:'in',begin(){sitDown();stage.refresh()},view:()=>view([1.15,1.5,1.35],[-1.15,.98,-1.65],.012*play.time,1.3)},
  {...talk([mother,'Tak čti, Verunko. Ruce máme.'],[ve,'Dneska mi bude lépe vleže. Ale hlas mám zdravý.',.5]),begin(){girl.lie(true)},view:who=>who===mother?together():stage.toHer(),finish(){save('beseda')}}
 ]
 const session=()=>[
  reading,
  {...talk([names.havelka,'To je všechno? Dál tam nic není?',.2],[ve,'Je. Zítra.',.9],[names.barusa,'A já si celý život myslela, že jsem hloupá. Já to celé viděla.',.7],[names.fanynka,'Mami, já chci taky umět mít oči.',1.2]),
   begin(){girl.hold('rest');crowd.feel('listen')},view(who){if(who===names.havelka)byDoor();else if(who===names.barusa)close('barusa',.02*play.time*.3);else if(who===names.fanynka)close('fanynka');else stage.near()}},
  {end:3.6,begin(){girl.laugh(true)},view:()=>stage.near(),finish(){girl.laugh(false)}},
  {end:.8,cut:'out',view:()=>stage.near(),finish(){gone2();save('cetba');morning()}}
 ]
 function gone2(){held.visible=false;crowd.gather(false);crowd.heap(false);crowd.out();dog.root.visible=false;girl.lie(false);room.table.visible=true;stage.quiet=false}
 function morning(){stage.enter('mraz');stage.seated();left.visible=true;settle(-2.05,-.02)}

 // ---- The next day a jug of milk stands on the sill.
 const jug=new T.Group();jug.visible=false;scene.add(jug)
 const shelf=new T.Group();shelf.visible=false;scene.add(shelf)
 {
  const k=masonry();k.turned('stone',0x8d5c3a,0,0,0,[[0,0],[.05,0],[.078,.06],[.084,.11],[.06,.18],[.05,.21],[.06,.235],[.053,.235],[.044,.21],[.052,.175],[0,.17]],26);k.turned('plaster',0xf4eee0,0,.196,0,[[.048,0],[0,.002]],20);k.put('stone',new T.TorusGeometry(.05,.011,8,18,PI*1.15).rotateZ(-PI/2-.2).translate(.075,.13,0),0x8d5c3a);k.build(jug,false)
  const b=masonry();b.box('wood',0x8a7253,0,-.03,0,1.5,.055,.34);for(let i=0;i<9;i++)b.ball('plaster',0xe9eff8,-.62+.155*i,-.004,.06+.02*sin(i*3),.11,.022,.1,12);b.build(shelf,false)
 }
 const board=[at.window[0]+.35,1.0,at.window[1]+.62],from=[1.3,-6.2],stop=[board[0]+.18,board[2]+.62],hand=new V(),other=new V()
 let along=0
 const outsideHim=(push=0)=>play.shot([at.window[0]+.05,1.5,at.window[1]+.05],[stop[0]-.1,1.36,stop[1]],push,1)
 const milk=()=>[
  {end:.4,cut:'out',view:()=>sight(-1.42,1.42,2.6,.3*play.time),finish(){stage.outside('mraz');jug.rotation.y=0;shelf.visible=jug.visible=true;shelf.position.set(...board);crowd.hat.visible=true;along=0;walked=0;carry(0,0)}},
  {end:4.6,cut:'in',...behind,skip:'Přeskočit',act(dt,t){along=min(1,along+dt/3.7);walked+=dt*1.25*(along<1);carry(along<1?1:0,0)},view:()=>outsideHim()},
  {end:1.9,...behind,begin(){along=1;lead=0},act(dt,t){carry(0,smoothstep(t,.1,1.3));if(t>1.25&&t-dt<=1.25)voice.click('bead',1.6)},view:()=>outsideHim(.02*play.time)},
  {...talk([names.havelka,'Stračena vás pozdravuje.',.4],[ve,'Strýčku, to přece nemusíte.',.2],[names.havelka,'Kráva je moje. A mléko si chodí, kam chce.',.5],[names.havelka,'Co bylo dál s tou lodičkou?',1.4]),...behind,act(){carry(0,2)},view:()=>outsideHim(.04+.004*play.time)},
  {end:.6,cut:'out',...behind,view:()=>outsideHim(.1),finish(){frame.hidden=true;shelf.visible=jug.visible=false;crowd.out();save('mleko');morning()}}
 ]
 // He walks to the window, puts the jug on the board and keeps his hand there.
 function carry(speed,put){
  const a=all.havelka,f=smoothstep(along,0,1),x=lerp(from[0],stop[0],f),z=lerp(from[1],stop[1],f),yaw=speed?Math.atan2(stop[0]-from[0],stop[1]-from[1]):Math.atan2(window2.x-x,window2.z-z)
  lead=speed?yaw:lead+angle(yaw-lead)*.12;a.stand(x,z,lead);a.stroll(speed?walked:null)
  const held=side(a,-.12,1.12,.32).clone(),down=put>=1
  jug.position.lerpVectors(held.setY(held.y-.1),other.set(...board),min(1,put));if(put>0&&put<1)jug.position.y+=.08*sin(PI*put)
  hand.copy(jug.position);hand.y+=.13;hand.z+=.07;hand.x+=.03;if(put===2)hand.lerp(side(a,-.12,1.0,.2),smoothstep(play.time,.2,1.2))
  a.work({hands:[hand,side(a,.12,1.0,.16)],at:window2,heed:speed?.3:.9,only:'arms'})
 }
 // Afterwards it stands on her side of the window.
 function milky(){jug.position.set(-1.66,level+.945,2.55);jug.rotation.y=.6;jug.visible=true}
 const words=()=>[
  {memory:memories.slova,end:19.4,begin(){milky()},finish(){save('slova')}},
  // She does not say it aloud yet.
  {end:4.4,cut:'inout',begin(){stage.enter('mraz');stage.seated();left.visible=true;milky();girl.hold('rest',false);stage.astray=true;girl.watch(new V(-1.4,level+1.4,2.6))},view:()=>stage.near(),finish(){stage.astray=false;settle(-2.05,-.02);ended()}}
 ]
 scenes.pozvani=[...inviting(),...visit(),...session()]
 scenes.beseda=[...visit(),...session()]
 scenes.cetba=[{end:.1,black:true,begin(){stage.enter('beseda');stage.sit('drani','peri');room.table.visible=false;crowd.heap(true);sitDown()},view:()=>together()},...session()]
 scenes.mleko=[...milk(),...words()]
 scenes.slova=words()

 // ---- What the window, the bird and the flower say in winter.
 const things={
  okno:{prompt:()=>'Podívat se z okna',act(look){done.has('cetba')?play.begin('mleko'):look()}},
  zvonek:{prompt:()=>done.has('cetba')?'Zazvonit':'Zazvonit a otevřít okno',act(){if(done.has('cetba'))return false;play.begin('pozvani');return true}},
  kniha:{prompt:()=>'Vzít si knihu',act(){tell(ve,done.has('cetba')?'Dál až večer. Jinak bych jim to nedokázala neříct.':'Tolik stránek. A slyší je jen maminka a čížek.')}}
 }
 const lines={cizek:['Tebe zima netrápí. Ty máš peří na sobě.','Zpívej nahlas. Třeba se někdo zastaví.'],mucenka:['Spí. Nebudu tě budit.','Taky čekáš, viď. Ale koukej, listy ještě držíš.']}
 return {
  opening,things,lines,crowd,storm,held,
  end(){held.visible=shelf.visible=jug.visible=left.visible=false;crowd.gather(false);crowd.heap(false);crowd.out();room.table.visible=true;girl.lie(false)},
  days:[['zima','Sněží. A všichni jenom chodí kolem.'],['zima','Támhle jde někdo s putnou. Nevidí mě. Jak by mohl.']],
  get part(){return part},get phase(){return phase2||phase},get way(){return storm[part]?.way},get offerAt(){return invited.indexOf(id)%2?0:1},
  // From the end of the autumn or after a reload.
  begin(){
   stage.year='zima'
   if(!done.has('zima'))return play.begin('zima')
   if(done.has('cetba')){if(done.has('mleko')){morning();return play.begin('slova')}return morning()}
   // The page closed right after the last one promised to come.
   if(!done.has('pozvani')&&invited.every(o=>done.has(o)))save('pozvani')
   stage.enter(done.has('pozvani')?'beseda':'zima');stage.seated();settle(-1.75,-.05)
   if(done.has('beseda'))play.begin('cetba');else if(done.has('pozvani'))play.begin('beseda')
  },
  update(dt,t){evening(dt,t);crowd.update(dt,t,reader)},
  hint(){
   if(!done.has('pozvani'))return 'Po cestě chodí lidé. Zazvoň na ně a otevři okno.'
   if(!done.has('cetba'))return 'Dneska přijdou.'
   if(!done.has('mleko'))return 'Za oknem vrže sníh. Podívej se, kdo jde.'
   return 'Slova chodí po vsi sama.'
  }
 }
}
