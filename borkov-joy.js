// Six pastimes „Pro radost“ of chapter V: the goat Líza in spring, the flower for
// one day (its game is in borkov-flower.js), the tune for the siskin in autumn,
// the wood he chops without a word and the Angelus in summer, the feathers in
// winter. All are optional and none can be lost: whoever plays badly tries again.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {steering} from './summer-steering.js'
import {masonry} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'
import {names,plume} from './borkov-guests.js'
import {at,house} from './pastouska.js'
import {goat} from './goat.js'
import {talk} from './borkov-summer.js'
import {path} from './skirt-walk.js'
import {lead as wristTo,touch as spotOn} from './soft-hands.js'

const {sin,cos,PI,min,max,abs,hypot,random}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils,V=T.Vector3
export const marks=['A','B','C','D','E','F']

export function pastimes({play,summer,late,last,yard,light,touch,audio,obstacles,done,changed}){
 const {scene,cam,pos,player,scenes,spots,close,shot,put}=play,{room,girl,voice,lady}=summer,{view,views,caseUp}=summer.stage,{stage,cold,area}=late
 const did=new Set(),win=id=>{if(!did.has(id)){did.add(id);audio.discovery(did.size===5&&done.has('kvet'));changed()}}
 const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 // He kneels or stands with both hands at two points of his own frame.
 const held={},busyHands=(right,left,{kneel=0,bow=0,phase=0,join=0,rest=1}={})=>Object.assign(held,{prayer:true,heading:player.root.rotation.y,phase,glance:0,kneel,floor:0,place:1,release:1,lean:0,sign:99,join,bow,hands:[right,left],rest,case:null,instrument:null})

 // ---- A: Líza stands still only while somebody sings to her.
 const liza=goat(scene),home=[6.35,-10.3,-PI/2],seat=[6.57,-9.78,PI],pail=new T.Group(),milk=new T.Mesh(new T.CircleGeometry(.125,28).rotateX(-PI/2),new T.MeshStandardMaterial({color:0xfaf6ea,roughness:.4})),jet=new T.Mesh(new T.CylinderGeometry(.0035,.002,1,6),new T.MeshStandardMaterial({color:0xffffff,roughness:.4}))
 {
  const k=masonry()
  k.turned('wood',0xb08a58,0,0,0,[[.105,.01],[.11,0],[.14,.24],[.128,.24],[.1,.02],[0,.02]],20);for(const [y,r] of [[.05,.1175],[.19,.1355]])k.put('stone',new T.TorusGeometry(r,.0045,6,28).rotateX(PI/2).translate(0,y,0),0x55504a)
  k.put('stone',new T.TorusGeometry(.135,.004,6,20,PI).rotateY(.5).rotateX(1.2).translate(0,.23,0),0x55504a);k.build(pail);pail.add(milk);pail.scale.y=.8;scene.add(pail,jet);pail.visible=jet.visible=false
 }
 const rhythm=steering(touch,'milking','Dojení kozy',['Levá ruka','Pravá ruka'],'<p role="status"></p><div class="meter"><i></i></div>'),told=rhythm.ui.querySelector('p'),meter=rhythm.ui.querySelector('.meter i'),sides=[...rhythm.ui.querySelectorAll('button')]
 const enough=18,beat=.66
 let streams=0,turn=0,since=0,idle=0,pulled=0,squeeze=[0,0],voiceOf=null,sung=0,singing=false,won=false,bitten=0
 function hush(){voiceOf?.(.35);voiceOf=null;singing=false}
 function verse(dt){
  if(!singing)return
  if((sung-=dt)<=0){sung=7.95;voiceOf=audio.voices?.effects.start('sing-sebestian',.05,[0,7.85],.9,1,-.1)??null}
 }
 function wantSide(){sides.forEach((b,i)=>b.classList.toggle('wanted',i===turn&&since>beat*.45))}
 const speakTo=text=>{if(told.textContent!==text)told.textContent=text}
 const milking=t=>{
  // Each hand around its teat under the belly, the left one takes the far one.
  // It closes and draws down a little with every stream.
  const action=busyHands(...teats.hands,{kneel:1,phase:3.12,bow:.42})
  for(const i of [0,1]){
   const q=sin(PI*min(1,squeeze[i?0:1]))
   teat.at.set(home[0]+.214,.272-.022*q,home[1]+(i?-.036:.036));teat.along.set(i?.45:-.45,-.12,-1)
   wristTo(player.root,i,teat,teats.hands[i],teats.turns[i]);teats.fingers[i][1]=.72+.28*q
  }
  return Object.assign(action,{wrists:teats.turns,fingers:teats.fingers})
 }
 const teats={hands:[[0,0,0],[0,0,0]],turns:[new T.Quaternion(),new T.Quaternion()],fingers:[[0,1],[0,1]]},teat={at:new V(),along:new V(),index:new V(0,1,0),spot:spotOn.fist}
 // The dog knows her horns and keeps his distance.
 const dogAside=()=>{const d=summer.d;d.x=3.0;d.z=-11.1;d.yaw=PI/2}
 const atGoat=()=>{const far=max(1,1.05/cam.aspect);shot([home[0]-1.75*far,1.1+.25*(far-1),home[1]+1.05*far],[home[0]+.08,.58,home[1]+.18],0,1.15)}
 function settleGoat(){liza.stand(...home);liza.watch(null);liza.nibble(0)}
 // By the shed from the first spring day, not only once she has been milked.
 settleGoat()
 // Nobody walks through her: x and z of her middle, then how long and wide she is.
 const body=[home[0]-.09,0,home[1],1.16,1,.4],solid=on=>{const i=obstacles.indexOf(body);if(on&&i<0)obstacles.push(body);if(!on&&i>=0)obstacles.splice(i,1)}
 scenes.liza=[
  {end:.5,cut:'out',view:()=>shot([4.6,1.5,-7.9],[home[0],.7,home[1]],.1*play.time,1.2),finish(){
   caseUp();player.root.userData.booksPacked=false;put(...seat);dogAside();settleGoat();pail.visible=true;pail.position.set(seat[0]+.02,0,seat[1]-.52);streams=turn=pulled=since=idle=0;won=false;milk.visible=false}},
  {end:Infinity,cut:'in',mouse:true,get skip(){return play.time>14?'Nechat Lízu být':''},pose:milking,singing:name=>name===me&&singing,live:()=>undefined,view:atGoat,
   begin(){rhythm.show(true);speakTo('Líza postojí, jen když jí zpíváš a dojíš do rytmu. Tiskni rozsvícenou ruku.');meter.style.width='0';voice.bleat?.(.7,.3)},visible(v){rhythm.show(v)},
   act(dt){
    since+=dt;idle+=dt;verse(dt);squeeze=squeeze.map(q=>q?min(1,q+dt/.34)%1:0)
    const p=rhythm.pull();if(p&&p!==pulled){
     const hand=p<0?0:1
     if(hand===turn&&since>beat*.4){
      streams++;turn=1-turn;since=0;idle=0;squeeze[hand]=.01;voice.milk?.(.5+.5*min(1,streams/enough),hand?.12:-.12)
      if(!singing){singing=true;sung=0;speakTo('Zpívej dál. Levá, pravá…')}
      meter.style.width=100*streams/enough+'%';milk.visible=true;milk.position.y=.025+.15*streams/enough;milk.scale.setScalar(.82+.2*streams/enough)
      if(streams===enough){won=true;return play.next()}
     }else idle=max(idle,beat*1.6)
    }
    pulled=p
    if(singing&&idle>beat*3.2){hush();speakTo('Přestal jsi zpívat a Líza se ohlíží po klobouku. Zkus to znovu.');voice.bleat?.(.8,.3)}
    // Without a song she looks round for something to eat.
    if(singing)liza.watch(null);else liza.watch(crownOf)
    const q=squeeze.findIndex(q=>q>0);jet.visible=q>=0;if(q>=0){jet.position.set(home[0]+.214,.165,home[1]+(q?.036:-.036));jet.scale.set(1,.13,1)}
    wantSide()
   },
   finish(){hush();rhythm.show(false);jet.visible=false;sides.forEach(b=>b.classList.remove('wanted'))}},
  // The song is over, and so is her patience.
  {end:2.7,cut:'in',pose:()=>busyHands([-.2,.5,.33],[.2,.5,.33],{kneel:1,phase:3.12}),begin(){hatAt();bitten=0;voice.bleat?.(.6,-.2)},act(dt,t){liza.nibble(smoothstep(t,.3,1),1);if(t>1.2&&bitten<1||t>1.9&&bitten<2){bitten++;audio.packSound('cloth')}},view:()=>nearHat(.02*play.time)},
  {...talk([me,'Kráva by to nikdy neudělala. Kráva má vychování.',1.1,['joy-sebestian',0,3.8,1.3]]),pose:()=>busyHands([-.2,.5,.33],[.2,.5,.33],{kneel:1,phase:3.12}),act(){liza.nibble(1,1)},view:()=>nearHat(.03)},
  {end:.5,cut:'out',pose:()=>busyHands([-.2,.5,.33],[.2,.5,.33],{kneel:1,phase:3.12}),view:()=>nearHat(.03),finish(){player.root.userData.booksPacked=true;settleGoat();liza.wag();pail.visible=won;play.land(5.0,-9.3,1.9);if(won)win('A')}}
 ]
 const crownOf=new V(seat[0],1.05,seat[1]),hatSpot=new V(),muzzle=new V(),kneels=[5.15,-9.1,PI/2-.25]
 // The hat lies in front of his knees and she comes to it from the other side,
 // from the shed, because the bench by the well stands on the way from the road.
 function hatAt(){
  put(...kneels);const h=kneels[2];hatSpot.set(kneels[0]-.34*cos(h)+.54*sin(h),0,kneels[1]+.34*sin(h)+.54*cos(h))
  const yaw=h+PI+.5;liza.stand(hatSpot.x,hatSpot.z,yaw);liza.watch(null);liza.nibble(1,1);for(let i=0;i<60;i++)liza.update(.05);liza.mouth(muzzle);liza.stand(2*hatSpot.x-muzzle.x-.13*sin(yaw),2*hatSpot.z-muzzle.z-.13*cos(yaw),yaw);liza.nibble(0);for(let i=0;i<40;i++)liza.update(.05)
  pail.position.set(6.7,0,-10.75)
 }
 const nearHat=push=>shot([hatSpot.x+.35,1.0,hatSpot.z+2.0],[hatSpot.x-.02,.58,hatSpot.z],push,1.2)

 // ---- C: three tones for the siskin. He has his own opinion about them.
 const tones=[261.63,293.66,329.63],tune=[2,1,0],flute=document.createElement('section'),keys=[]
 flute.id='whistle';flute.className='steering';flute.hidden=true;flute.setAttribute('aria-label','Písnička pro čížka')
 flute.innerHTML='<div><p role="status"></p><p class="count"></p></div><nav>'+['Hluboký','Střední','Vysoký'].map((n,i)=>`<button aria-label="${n} tón">${touch?'':`<kbd>${i+1}</kbd>`}<i style="--up:${i}"></i></button>`).join('')+'</nav>';document.body.append(flute)
 const [flutter,count]=flute.querySelectorAll('p');keys.push(...flute.querySelectorAll('button'))
 let lesson=0,note=0,stageOf='',clock=0
 const sayBird=text=>{if(flutter.textContent!==text)flutter.textContent=text},wish=i=>keys.forEach((b,k)=>b.classList.toggle('wanted',k===i))
 function lead(){stageOf='listen';clock=0;note=0;wish(-1);sayBird('Poslouchej, jak jde konec písničky.');count.textContent='Pokus '+(lesson+1)+' / 3'}
 function blow(i){
  if(stageOf!=='play'||flute.hidden)return
  voice.whistle?.(tones[i]*2,.42);keys[i].classList.add('held');setTimeout(()=>keys[i].classList.remove('held'),240);clock=0
  if(i!==tune[note]){note=0;wish(tune[0]);return sayBird('Skoro. Zkus to od začátku, rozsvícený tón ti napoví.')}
  if(++note<3)return wish(-1)
  stageOf='answer';clock=0;wish(-1);sayBird('Teď je řada na čížkovi.')
 }
 keys.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();blow(i)};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')blow(i)}})
 addEventListener('keydown',e=>{const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0&&!e.repeat)blow(i)})
 const refrain=[329.63,329.63,293.66,261.63],birdLook=()=>stage.sight(room.cage[0],1.6,room.cage[2],.38)
 scenes.pisnicka=[
  {end:Infinity,mouse:true,silent:true,get skip(){return play.time>20?'Nechat čížka být':''},begin(){won=false;lesson=0;flute.hidden=false;girl.hold('rest');stage.quiet=true;lead()},visible(v){flute.hidden=!v},view:birdLook,
   act(dt){
    const before=clock;clock+=dt
    if(stageOf==='listen'){for(let i=0;i<3;i++){const t=.9+.55*i;if(before<t&&clock>=t){voice.whistle?.(tones[tune[i]]*2,.42);keys[tune[i]].classList.add('held');setTimeout(()=>keys[tune[i]].classList.remove('held'),300)}}if(clock>2.9){stageOf='play';clock=0;sayBird('Zapískej to po mně.');wish(lesson?-1:tune[0])}}
    else if(stageOf==='play'){if(clock>3)wish(tune[note])}
    else if(stageOf==='answer'&&before<.5&&clock>=.5){
     if(lesson===0)room.sing(voice.chirp(1)??2)
     else room.sing(voice.repeat(lesson===1?[329.63,349.23,293.66]:refrain,1.1)??2)
    }else if(stageOf==='answer'&&clock>2.9){
     if(lesson===2){won=true;return play.next()}
     sayBird(lesson?'Už to skoro má. Ještě jednou!':'To byla jeho písnička, ne tvoje. Zkus to znovu.');stageOf='wait';clock=0
    }else if(stageOf==='wait'&&clock>2.1){lesson++;lead()}
   },finish(){flute.hidden=true;stage.quiet=false}},
  {...talk([ve,'Dobře. Teď jsi jediný pták v našich zemích, co umí litanie.',.8,['joy-verunka',0,4.2,4.1]]),begin(){if(!won)return play.next();girl.watch(new V(room.cage[0],level+1.6,room.cage[2]))},view:birdLook,finish(){if(won)win('C');stage.settle(-1.45,.05)}}
 ]
 late.teach(()=>late.year==='podzim'&&!did.has('C')&&done.has('postel')?'Naučit čížka písničku':'')

 // ---- D: he chops the wood at dusk and tells nobody.
 const block=[9.4,.462,-10.7],axe=new T.Group(),log=new T.Group(),halves=[new T.Group(),new T.Group()],stack=new T.Group(),logs=5
 {
  let k=masonry();k.stick('wood',0x9a7c55,[0,0,-.1],[0,0,.68],.0165,.0145,9);
  // The head grows wider and thinner towards its edge.
  const g=new T.BoxGeometry(.036,.2,.056,1,6,1),p=g.attributes.position,c=new Float32Array(3*p.count),dull=new T.Color(0x4c4c50),keen=new T.Color(0xa9adb2),q=new T.Color()
  for(let i=0;i<p.count;i++){const f=.5-p.getY(i)/.2;p.setX(i,p.getX(i)*(1-.86*f));p.setZ(i,p.getZ(i)*(1+1.7*f*f));q.copy(dull).lerp(keen,smoothstep(f,.72,.9)).toArray(c,3*i)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();k.put('stone',g.translate(0,-.06,.62));k.build(axe)
  for(const [i,o] of halves.entries()){k=masonry();k.put('wood',new T.CylinderGeometry(.088,.092,.34,9,1,false,i*PI,PI),0x7a6146);k.put('stone',new T.CircleGeometry(.088,9,i*PI-PI/2,PI).rotateX(-PI/2).translate(0,.171,0),0xd2ab74);k.box('stone',0xd8b47c,0,0,0,.004,.338,.176);k.build(o);log.add(o)}
  k=masonry();const [x0,x1]=[-1.5,.95],z=house.front+.24,tones=[0x7a6146,0x6b543c,0x846a4e],cuts=[0xd2ab74,0xc19a62,0xdbb986]
  for(let r=0;r<4;r++)for(let i=0;i<13-(r===3?4:0);i++){const x=x0+.1+i*.185+(r%2)*.09,h=.1+r*.155,q=.076+.014*sin(i*7+r*3),s=(i+r)%3===1?7:3,spin=i*2.1+r;k.put('wood',new T.CylinderGeometry(q,q,.36,s).rotateX(PI/2).rotateZ(spin).translate(x,h,z),tones[(i+r)%3]);k.put('stone',new T.CircleGeometry(q*.92,s).rotateZ(spin+(s===3?PI/2:0)).translate(x,h,z+.181),cuts[(i*2+r)%3])}
  for(const x of [x0-.02,x1+.02])k.box('wood',0x6f6151,x,.36,z,.05,.72,.05)
  k.build(stack);scene.add(axe,log,stack);axe.visible=log.visible=stack.visible=false
 }
 const pile=[-.27,0,house.front+.24,2.55,1,.42],stacked=on=>{stack.visible=on;const i=obstacles.indexOf(pile);if(on&&i<0)obstacles.push(pile);if(!on&&i>=0)obstacles.splice(i,1)}
 const bar=document.createElement('div');bar.id='swing';bar.hidden=true;bar.innerHTML='<p role="status"></p><div><b></b><i></i></div>';document.body.append(bar)
 const [order,track]=bar.children,[zone,needle]=track.children,marksOf=[.5,.34,.66,.44,.6]
 let split=0,missed=0,cut='aim',phase=0,sweep=0,strike=0,hands=[[0,0,0],[0,0,0]]
 const chopper=[9.4,-9.86,PI],width=()=>.19-.012*split+min(missed,3)*.035
 function paintBar(){zone.style.left=100*(marksOf[split%5]-width()/2)+'%';zone.style.width=100*width()+'%';order.textContent=split||missed?split+' / '+logs+(missed&&cut==='stuck'?'　Vedle. Zkus to znovu.':''):'Sekni, když je ryska v poli.'}
 function freshLog(){log.visible=true;log.position.set(block[0],block[1]+.17,block[2]);log.rotation.y=split*1.3;halves.forEach(o=>{o.position.set(0,0,0);o.rotation.set(0,0,0)})}
 // Both fists on the handle, from over his head down to the wood.
 const hold=f=>{const e=smoothstep(f,0,1);hands[0]=[-.03,lerp(1.6,.95,e),lerp(.3,.46,e)];hands[1]=[.03,lerp(1.36,.99,e),lerp(.33,.2,e)];return e}
 const chop=()=>{const e=hold(strike);return busyHands(hands[0],hands[1],{bow:.34*e})}
 const grip=new V(),far=new V()
 function guide(){const r=player.root;r.updateWorldMatrix(true,false);r.localToWorld(grip.set(...hands[1]));r.localToWorld(far.set(...hands[0]));axe.position.copy(grip);axe.up.set(0,1,0);axe.lookAt(far)}
 const beside=(push=0)=>shot([7.45,1.5,-8.75],[9.35,.92,-10.3],push,1.2)
 const outside=path([at.door[0],at.door[1]+.45],[1.32,house.front+.95],-.3,-PI/2-.55,.8,2.6)
 scenes.drivi=[
  {end:.5,cut:'out',view:()=>shot([7.2,1.6,-8.3],[9.4,.7,-10.7],.05*play.time,1.2),finish(){put(...chopper);player.root.userData.booksPacked=false;yard.axe.visible=false;axe.visible=true;split=missed=phase=strike=0;cut='aim';freshLog();won=false}},
  {end:Infinity,cut:'in',silent:true,offer:'Seknout',pose:chop,begin(){bar.hidden=false;paintBar()},visible(v){bar.hidden=!v},view:()=>beside(),
   press(){if(cut!=='aim'||play.time<.5)return;const good=abs(sweep-marksOf[split%5])<=width()/2;cut=good?'swing':'glance';phase=0;audio.chop('swing')},
   act(dt,t){
    phase+=dt;guide()
    if(cut==='aim'){sweep=.02+.96*(1-abs(1-t*(.62+.05*split)%2));needle.style.left=100*sweep+'%';strike=damp(strike,0,6,dt)}
    else if(cut==='swing'||cut==='glance'){strike=min(1,(phase/.24)**2);if(phase>=.24){if(cut==='swing'){audio.chop('split');split++;cut='open'}else{audio.chop('knock');missed++;cut='stuck'}phase=0;paintBar()}}
    else if(cut==='open'){const f=min(1,phase/.55),e=1-(1-f)**2;halves.forEach((o,i)=>{const s=i?-1:1;o.position.set(s*.34*e,max(-.54,.12*sin(PI*min(1,f*1.1))-.55*f*f),.05*s*e);o.rotation.z=-s*1.45*e});strike=1-smoothstep(phase,.35,.95);if(phase>1){if(split===logs){won=true;return play.next()}freshLog();cut='aim';paintBar()}}
    else if(phase>.75){cut='aim';paintBar()}else strike=1-smoothstep(phase,.4,.75)
   },finish(){bar.hidden=true}},
  {end:.45,cut:'out',pose:chop,act:guide,view:()=>beside(.03),finish(){axe.visible=log.visible=false;yard.axe.visible=true;stacked(true);put(-.1,house.front+1.2,PI-.5)}},
  {...talk([me,'Marianka má pravdu. Tohle je dar.',1.3,['joy-sebestian',3.82,7.45,2.4]]),cut:'inout',view:()=>shot([1.75,1.35,house.front+2.3],[-.2,.95,house.front+.7],.02*play.time,1.2),finish(){player.root.userData.booksPacked=true}},
  // In the morning her mother finds it. Nobody says a word.
  {end:7.6,cut:'inout',skip:'Přeskočit',silent:true,begin(){player.root.visible=false;light.set('jaro');yard.glow(0);lady.stand(at.door[0],at.door[1]+.45,-.3)},
   act(dt,t){player.root.visible=false;if(t<4)outside(lady,t);if(t>4)lady.work?.({hands:[far.set(lerp(1.0,.86,smoothstep(t,4,5)),.78,house.front+.46).clone(),grip.set(1.5,1.02,house.front+.85).clone()],at:new V(.1,.5,house.front+.3),heed:.9,only:'arms'})},
   view:()=>shot([-1.5,1.55,house.front+3.0],[.55,.95,house.front+.5],.02*play.time,1.15),
   finish(){lady.work?.(null);lady.stroll(null);summer.waiting();light.set('soumrak');yard.glow(1);player.root.visible=true;play.land(.2,house.front+1.5,PI/2);win('D')}}
 ]

 // ---- E: the bell of Nepřejov is so far that one hears it only when it is quiet.
 const kneeling=[at.window[0]+.75,at.window[1]+1.9],toWindow=Math.atan2(at.window[0]-kneeling[0],at.window[1]-kneeling[1])
 let far2=null
 const praying=(t,end=99)=>{const f=min(1,t/1.8,max(0,end-t)/1.4),s=smoothstep(f,0,1);return Object.assign(held,{prayer:true,heading:toWindow,phase:3.12*s,glance:0,kneel:s,floor:0,place:s,release:s,lean:0,sign:99,join:s,bow:.16*s,hands:null,rest:0,case:null,instrument:null})}
 const kneels2=()=>praying(9),evening=()=>shot([kneeling[0]+2.0,1.25,kneeling[1]+1.7],[kneeling[0]-.55,1.0,kneeling[1]-.9],.012*play.time,1.2),glowing=()=>shot([kneeling[0]+.35,1.4,kneeling[1]-.35],[at.window[0],1.4,at.window[1]],.02*play.time,1.15)
 scenes.andel=[
  {end:4.4,cut:'inout',silent:true,begin(){player.root.userData.booksPacked=false;put(...kneeling,toWindow);far2=audio.voices?.effects.start('noon-bells',1.4,[0,17],.16,1,-.55)},view:()=>shot([kneeling[0]+.9,1.6,kneeling[1]+3.1],[-9,2.6,9],0,1.1)},
  {end:2.2,cut:'in',silent:true,pose:t=>praying(t),begin(){put(...kneeling,toWindow)},view:evening},
  {...talk([me,'Anděl Páně zvěstoval Panně Marii.',.7,['joy-sebestian',7.65,10.5,1.6]],[ve,'A ona počala z Ducha svatého.',.8,['joy-verunka',4.5,6.8,5.5]]),silent:true,pose:kneels2,view:who=>who===ve?glowing():evening()},
  {end:5.4,silent:true,skip:'Vstát',pose:t=>praying(5.4-t<1.6?t+9:9,5.4+9),view:evening},
  {...talk([ve,'Ten zvon slyším třikrát za den. To je moje jediná návštěva, co chodí přesně.',1,['joy-verunka',6.88,11.95,3.4]]),silent:true,view:()=>glowing(),finish(){far2?.(1.5);far2=null;player.root.userData.booksPacked=true;play.land(...kneeling,toWindow);win('E')}}
 ]

 // ---- F: Fanynka sneezes and the whole heap is in the air.
 const crowd=cold.crowd,sackAt=[-2.5,.6,-1.2],pointer=new T.Vector2(0,0),ray=new T.Raycaster(),spot=new V(),speck=new T.Mesh(plume(.05),new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide})),goal=8
 speck.visible=false;scene.add(speck);let flock=[],caught=0,puffed=9,waits=0,blowing=false
 const caption=()=>late.whisper(caught?`V pytli ${caught} / ${goal}`:touch?'Ťukni na pírko a foukni ho do pytle vlevo.':'Klikni na pírko a foukni ho do pytle vlevo.')
 function puff(e){
  if(!blowing)return
  const r=area.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,cam)
  if(puffed>.35){puffed=0;voice.breathe(.8)}
  for(const f of flock){
   spot.set(f.x,level+f.y,f.z);const off=ray.ray.distanceToPoint(spot)
   if(off>.24)continue
   const k=1-off/.5,dx=sackAt[0]-f.x,dz=sackAt[2]-f.z,d=hypot(dx,dz)||1,go=min(1.7,.75+d*.75)*k
   f.vx=dx/d*go+.12*(random()-.5);f.vz=dz/d*go+.1*(random()-.5);f.vy=f.y>1.5?.06:.42*k*(f.y<.9?1.25:.7);f.blown=1
  }
 }
 area.addEventListener('pointerdown',puff)
 const around=()=>stage.sight(-1.72,.92,-1.3,cam.aspect<.8?.5:1.15*smoothstep(play.step===scenes.peri[1]?play.time:9,0,1.8))
 function onNose(){const {position:p,rotation:{y}}=crowd.all.havelka.root;speck.position.set(p.x+.2*sin(y),p.y+1.575,p.z+.2*cos(y));speck.rotation.set(-.35+.18*sin(play.time*3),y,1.1);speck.scale.setScalar(1.25);speck.visible=true}
 scenes.peri=[
  {end:.5,cut:'out',view:()=>stage.sight(inside.table[0],.8,inside.table[1],.2*play.time),finish(){cold.visit();stage.quiet=true;won=false}},
  {end:3.4,cut:'in',lines:[[.4,names.fanynka,'Hep… hepčí!',['sneeze',0,2.65,-3.4]]],live(){return play.time>.4&&play.time<3.05?this.lines[0]:undefined},begin(){flock=[];caught=0;girl.eyes(true)},view:()=>around(),
   act(dt,t){if(t>2.35&&t-dt<=2.35){crowd.feel('air');for(let i=0;i<22;i++){const f=crowd.loose(inside.table[0]+.7*(random()-.5),.86,inside.table[1]+.25*(random()-.3),.75+.6*random(),2.4);f.vx=1.0*(random()-.5);f.vz=.5*(random()-.3);flock.push(f)}voice.breathe(1);audio.voices?.effects.start('crowd-laugh',.05,[0,2.6],.35,1,-.1)}crowd.sink(smoothstep(t,2.3,2.9))}},
  {end:Infinity,mouse:true,silent:true,get skip(){return play.time>25?'Nechat peří být':''},live:()=>undefined,begin(){blowing=true;puffed=9;waits=0;late.reach(true);caption()},visible(v){late.reach(v)},view:()=>around(),
   act(dt){
    puffed+=dt;waits+=dt
    for(const f of [...flock]){
     if(f.age>20)f.age-=2*PI/2.1*5
     // What drifts out of her sight comes back over the floor.
     f.x=clamp(f.x,-2.8,.9);f.z=clamp(f.z,-2.2,.4);f.vx=damp(f.vx,0,.5,dt);f.vz=damp(f.vz,0,.5,dt)
     const d=hypot(f.x-sackAt[0],f.z-sackAt[2])
     if(f.y>1.75){f.y=1.75;f.vy=min(f.vy,0)}
     if(f.blown&&d<.26){f.x=damp(f.x,sackAt[0],9,dt);f.z=damp(f.z,sackAt[2],9,dt);f.vx=f.vz=0;f.vy=-.5;if(f.y<.66){f.y=-1;f.age=99;flock.splice(flock.indexOf(f),1);caught++;waits=0;audio.packSound('cloth');caption();if(caught===goal){won=true;return play.next()}}}
    }
    if(waits>9&&!(caught>goal-2)){waits=0;late.whisper('Pytel stojí vlevo u lavice. Foukej, dokud v něm pírko nezmizí.')}
   },finish(){blowing=false;late.whisper('');late.reach(false);crowd.feel('listen')}},
  {end:2.6,singing:name=>[names.rezka,names.tonca,names.fanynka].includes(name),live:()=>undefined,begin(){girl.eyes(false);girl.laugh(true);audio.voices?.effects.start('crowd-laugh',.05,[0,2.6],.5)},act:onNose,view:()=>cold.mood(.04*play.time)},
  {...talk([ve,'Strýčku Havelko, nehýbejte se. Vy byste uměl i létat.',1.2,['joy-verunka',12.02,16.3,3]]),act:onNose,view:()=>{const h=crowd.all.havelka.root.position;stage.sight(h.x-.06,1.52,h.z,lerp(2.3,3.1,smoothstep(play.time,0,2.4)))}},
  {end:.5,cut:'out',act:onNose,view:()=>cold.mood(.1),finish(){speck.visible=false;girl.laugh(false);stage.quiet=false;if(won)win('F');late.visiting?cold.visit():cold.wake()}}
 ]
 late.offer('peri',{at:[inside.table[0],.86,inside.table[1]+.1],r:.3,get prompt(){return did.has('F')||late.year!=='zima'||!done.has('cetba')?'':late.visiting?'Počkat, až Fanynka kýchne':'Vzpomenout si, jak Fanynka kýchla'},act(){play.begin('peri')}})

 // ---- Where they wait for him.
 const dusk=()=>summer.dusk&&!summer.inside&&!late.on&&!last.on
 spots.unshift({near:()=>last.yard&&!did.has('A')&&close(6.35,-9.5,1.5),prompt:()=>'Podojit kozu Lízu',act(){play.begin('liza')}},
  {near:()=>dusk()&&!did.has('D')&&close(9.0,-10.2,1.7),prompt:()=>'Naštípat dříví',act(){play.begin('drivi')}},
  {near:()=>dusk()&&!did.has('E')&&close(at.window[0]+.4,at.window[1]+1.7,1.6),prompt:()=>'Pomodlit se Anděl Páně',act(){play.begin('andel')}})
 let quietFor=8
 play.extras.push((dt,t)=>{
  const out=last.on&&!summer.inside
  liza.root.visible=out;solid(out);if(!out){if(pail.visible)pail.visible=false}
  else{
   if(play.step&&!scenes.liza.includes(play.step)||!play.busy){if(!play.busy&&close(6.35,-10,4.5))liza.watch(crownOf.set(pos.x,1.4,pos.z));else liza.watch(null);liza.nibble(.5+.5*sin(t*.31)>.62&&!close(6.35,-10,3)?1:0,.9)}
   liza.update(dt);crownOf.set(seat[0],1.05,seat[1])
  }
  if(!summer.inside)stacked(did.has('D')&&!late.on&&!last.on||scenes.drivi.includes(play.step)&&scenes.drivi.indexOf(play.step)>2)
  // The siskin has not forgotten it.
  if(did.has('C')&&last.on&&last.free&&!play.busy&&(quietFor-=dt)<0){quietFor=24+10*random();room.sing(voice.repeat(refrain,.9)??2)}
 })
 return {
  did,restore(ids){for(const id of ids??[])if(marks.includes(id))did.add(id)},list:()=>[...did],
  // Each pastime with its place, for the panel.
  get rows(){return [['Podojit kozu Lízu',did.has('A'),'Jaro · dvorek'],['Květ na jeden den',done.has('kvet'),'Jaro · světnice'],['Naučit čížka písničku',did.has('C'),'Podzim'],['Naštípat dříví',did.has('D'),'Léto · dvorek'],['Pomodlit se Anděl Páně',did.has('E'),'Léto · dvorek'],['Honit peří',did.has('F'),'Zima']]}
 }
}
