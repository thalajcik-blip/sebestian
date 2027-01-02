// Chapter V, summer: the song behind the field, the dog in the yard, the talk by
// Verunka's bed, the book out of his own shelf, the prayer with the siskin, the
// promise for Christmas and her mother at the gate.
// Lines with a recording last as long as it does, the others as long as they
// take to say.
import * as T from 'three'
import {accordion} from './accordion.js'
import {song} from './brno-song.js'
import {openCase,bookDialog} from './brno-books.js'
import {slice,crusty} from './bread.js'
import {choice} from './summer-choice.js'
import {me} from './summer-scenes.js'
import {dog} from './dog.js'
import {at} from './pastouska.js'
import {road} from './borkov-ground.js'
import {path} from './skirt-walk.js'
import {level,inside,perchHeight,parlour} from './borkov-room.js'
import {verunka,name as ve,face} from './borkov-verunka.js'
import {touch as spotOn} from './borkov-palms.js'
import {animals} from './borkov-sounds.js'
import {calendar} from './borkov-keepsakes.js'
import {softHands,lead,touch as palmSpot} from './soft-hands.js'
import {own,looks} from './borkov-women.js'

const {sin,cos,atan2,hypot,abs,min,max,PI,floor,random}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná',look=(a,b)=>atan2(b[0]-a[0],b[1]-a[1])
export const books=[
 // The only one for sale has been left over from Brno. His own stand behind a board.
 {id:'rady',name:'Rady pro hospodáře',about:'O poli, dobytku a včelách.',color:0x5d3524},
 {id:'trpelivost',name:'O trpělivosti v nemoci',about:'Rady a modlitby pro ty, kdo leží.',color:0x3d2a3b,own:true},
 {id:'cesta',name:'Kniha o Svaté zemi',about:'Cesta přes moře až do Jeruzaléma. U každé zastávky příběh.',color:0x274d5f,own:true,worn:true}
]
// ---- Memories, still without their paintings.
export const memories={
 satek:{title:'Veronika a šátek',where:'Křížová cesta',hint:'Verunka ti řekne, jak se jmenuje.',
  lines:[[0,'Když nesl Pán Ježíš kříž, stálo kolem plno lidí. A dívali se.'],[5.85,'Jenom jedna žena se protlačila mezi vojáky. Sundala si šátek a utřela mu tvář.'],[11.95,'Kříž mu nevzala. To nemohla. Ale zastavila se.'],[15.85,'A na šátku jí zůstal jeho obraz.']],
  art:[[0,'verunka-ulice','Úzká ulice, lidé u zdí a uprostřed těžký kříž'],[1,'verunka-satek','Žena s bílým šátkem se protlačila mezi vojáky'],[3,'verunka-obraz','Ruce se šátkem a na něm obraz tváře']]},
 pout:{title:'Muzika na pouti',where:'Borkov',hint:'Zeptej se Verunky na červenou stužku.',
  lines:[[0,'Tu mám z pouti. Bylo mi dvanáct a tatínek mě tam donesl na zádech.'],[5.25,'Holky tancovaly. Já seděla u muzikantů a klepala nohou. Tou lepší.'],[10.8,'Hrál tam slepý harmonikář. Řekl mi, že slyší, jak tancuju.']],
  art:[[0,'pout-louka','Tatínek nese Verunku přes louku k barevným stánkům'],[1,'pout-tanec','Děvčata tancují, Verunka sedí na lavičce'],[2,'pout-harmonikar','Slepý harmonikář se usmívá směrem k ní']]},
 predeni:{title:'Čtení při předení',where:'Blažovice',hint:'Najdi Verunce knihu.',
  lines:[[0,'Když jsem byl kluk, půjčila mi teta Apolena bibli.'],[3.55,'V zimě ženy předly a já jim četl. Kolovraty vrčely, a já musel číst hodně nahlas.'],[10.2,'Jedna mi tenkrát řekla: My máme ruce, ty máš oči. Dohromady jsme celý člověk.']],
  art:[[0,'apolena','Teta podává chlapci velkou knihu, sotva ji udrží'],[1,'spinning','Ženy u kolovratů a uprostřed chlapec s knihou'],[2,'predeni-ruce','Ruce s vřetenem a dětské oči nad knihou']]},
 slova:{title:'Kam došla slova',where:'Borkov',hint:'Přečti sousedům v zimě z nové knihy.',
  lines:[[0,'O lodičce v bouři vyprávěla Rézka hned ráno u potoka. Prádlo jí málem uplavalo.'],[6.6,'Tonča to řekla muzikantům. Přestali hrát, aby slyšeli konec.'],[11.2,'Baruša to povídala vnukům. Trochu jinak. Ale lépe.'],[15.45,'Neušla jsem ani krok. A byla jsem v každém domě.']],
  art:[[0,'slova-potok','Ženy u zimního potoka, Rézka rozhazuje rukama a košile jí odplouvá'],[1,'slova-muzika','Muzikanti s nástroji na kolenou poslouchají Tonču'],[2,'slova-perina','Stará Baruša a tři děti pod jednou peřinou'],[3,'slova-okna','Noční Borkov shora, sníh a v každém okně světlo']]}
}
// How long a line takes to say, and lines one after another. After the text come
// the silence that follows and the recording [file, from, to, decibels].
const spoken=text=>.9+text.split(/\s+/).length/2.4
export function talk(...lines){
 let t=0
 const timed=lines.map(([who,text,...more])=>{
  const start=t,voice=more.find(Array.isArray),sign=more.find(m=>m?.sign),rest=more.find(Number.isFinite)??0
  t+=(voice?voice[2]-voice[1]+.12:spoken(text))+rest
  return [start,who,text,voice,sign]
 })
 return {lines:timed,end:t+.3}
}

export function summer({play,yard,season:country,light,touch,audio,done,store,refresh,obstacles,ended}){
 const {scene,cam,pos,player,shot,scenes,spots,close,tell}=play,$=q=>document.querySelector(q)
 const room=parlour(scene),girl=verunka(play),voice=animals(audio),pozor=dog(scene)
 const put=(x,z,yaw,up=0)=>{play.put(x,z,yaw);pos.y=up}
 let indoors=false,hidden=[],away=false
 const headOf=()=>new V(pos.x,pos.y+(player.root.userData.floor?1.26:1.6),pos.z)

 // ---- In and out of the parlour. Nothing of the yard is drawn meanwhile.
 const kept=new Set([player.root,room.root,girl.bed,girl.girl.root,light.sun,light.sun.target,light.sky])
 function enter(hour='vecer'){
  if(!indoors){hidden=scene.children.filter(o=>o.visible&&!kept.has(o));for(const o of hidden)o.visible=false}
  indoors=true;room.root.visible=true;girl.show(true);room.look(hour);light.shut();audio.outdoors(.25)
 }
 function leave(hour){
  for(const o of hidden)o.visible=true
  hidden=[];indoors=false;room.root.visible=false;girl.show(false);light.set(hour);audio.outdoors(1);kase.hide();instrument.root.visible=false
 }

 // ---- Her song in the distance, nearer with every step towards the window.
 let sung=null,volume=-1
 function singing(on){
  if(!on){sung?.(1.1);sung=null;volume=-1;return}
  sung??=audio.voices?.effects.start('lonely-song',1.6,[1])
  const near=lerp(1.15,.12,smoothstep(hypot(pos.x-at.window[0],pos.z-at.window[1]),1.5,27))
  if(sung&&abs(near-volume)>.012)sung.gain(volume=near)
 }

 // ---- What he puts down: the case, the hat and the accordion.
 const kase=openCase(scene,books);kase.root.visible=false
 const instrument=accordion((g,m)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);return o},{x:0,z:0});instrument.root.visible=false
 for(const o of [kase.root,instrument.root])kept.add(o)
 function caseDown(){player.root.userData.booksPacked=false;kase.show(inside.case[0],level,inside.case[1],PI-.35,new Set(done.has('kniha')?['cesta']:[]),false);room.block(inside.case)}
 function caseUp(){player.root.userData.booksPacked=true;kase.hide();room.block(null)}
 const shelf=bookDialog(touch,audio,new Set(done.has('kniha')?['cesta']:[]),books,{board:'Odsunout desku',look:()=>'Na prodej nosím jedinou. Ty vzadu jsou moje.'})
 // He takes the case off his back and stands it beside the bed: the stick goes
 // over to the right hand, the left one draws the strap from the shoulder, catches
 // the handle and lets the case down. `t` in seconds, everything in his own frame
 // with x to his left. Hands are led to points, so the arms follow by themselves.
 const lowering={end:3.7,touches:2.28}
 {
  const act={prayer:true,phase:0,glance:0,kneel:0,place:0,release:0,lean:0,sign:0,join:0,bow:0,case:null,instrument:null,rest:1,hands:[[0,0,0],[0,0,0]],wrists:[new T.Quaternion(),new T.Quaternion()],fingers:[[0,0,0],[0,0,0]],cane:[0,0,0]}
  const torso=player.root.getObjectByName('pack').parent,back=new V(),worn=new T.Quaternion(),aside=new V(.52,.6,-.02),round=new V(.5,.9,-.5),there=new V(),at=new V(),grip={at:new V(),along:new V(),index:new V(),spot:palmSpot.fist},point=[0,0,0],turn=new T.Quaternion(),q=new T.Quaternion(),quarter=new T.Quaternion().setFromAxisAngle(new V(0,1,0),PI/2),out=new V(),stick=new V(.33,.955,.31),handle=new V(),UP=new V(0,1,0)
  const s=(t,a,b)=>smoothstep(t,a,b)
  // One more hold of a hand, mixed over the earlier ones by f.
  const hold=(i,f,x,y,z,along,index,fist)=>{
   if(f<=0)return
   const r=player.root;grip.at.set(x,y,z).applyAxisAngle(UP,r.rotation.y).add(r.position);grip.along.set(...along).applyAxisAngle(UP,r.rotation.y);grip.index.set(...index).applyAxisAngle(UP,r.rotation.y)
   lead(r,i,grip,point,turn);for(let j=0;j<3;j++)act.hands[i][j]=lerp(act.hands[i][j],point[j],f);act.wrists[i].slerp(turn,f);act.fingers[i][1]=lerp(act.fingers[i][1],fist,f)
  }
  lowering.pose=t=>{
   const r=player.root,bend=s(t,1.5,2.25)*(1-s(t,2.5,3.15)),yaw=r.rotation.y
   act.heading=toHer+.5*s(t,1.2,2.0)*(1-s(t,2.55,3.2));act.lean=.8*bend;act.bow=.4*bend;act.stand=1-s(t,.1,.9)*(1-s(t,2.9,3.6))
   // The stick: to the middle, to the right, and back again.
   const over=-.25*s(t,.05,.4)-.4*s(t,.42,.85)+.4*s(t,2.75,3.12)+.25*s(t,3.15,3.5);act.cane=[over,0,0]
   // The case: from the back around his left side and down to the floor.
   const f=s(t,.95,1.5),g=s(t,1.45,lowering.touches),u=1-f
   // On his back it leans with him.
   torso.updateWorldMatrix(true,false);torso.localToWorld(back.set(0,-.01,-.252));torso.getWorldQuaternion(worn).multiply(quarter)
   at.copy(back).multiplyScalar(u*u);for(const [p,k] of [[round,2*u*f],[aside,f*f]])at.addScaledVector(out.copy(p).applyAxisAngle(UP,yaw).add(r.position),k)
   kase.root.position.copy(at).lerp(there.set(inside.case[0],level,inside.case[1]),g);const facingTo=lerp(yaw+PI/2,PI-.35,s(t,1.0,2.1));kase.root.quaternion.copy(worn).slerp(q.setFromAxisAngle(UP,facingTo),f)
   handle.copy(kase.root.position).sub(r.position).applyAxisAngle(UP,-yaw);handle.y+=.785
   const b=facingTo-yaw,bar=[-Math.sin(b),0,-Math.cos(b)],x=stick.x+over
   for(const i of [0,1]){act.hands[i].fill(0);act.wrists[i].identity();act.fingers[i][1]=0}
   // Right: hangs, holds the stick, hangs again.
   hold(0,1,-.235,.79,.19,[0,-1,.1],[0,0,1],.15);hold(0,s(t,.08,.4)*(1-s(t,3.12,3.5)),x,stick.y,stick.z,[.45,-.15,.9],[0,1,.1],1)
   // Left: the stick, the strap, the handle, the stick.
   hold(1,1,x,stick.y,stick.z,[-.45,-.15,.9],[0,1,.1],1)
   const drawn=s(t,.95,1.2);hold(1,s(t,.42,.85),.17+.27*drawn,1.3+.04*drawn,.24-.12*drawn,[-.35,.9,-.1],[.9,.35,-.1],.9)
   hold(1,s(t,1.1,1.42),handle.x,handle.y,handle.z,[0,-1,0],bar,1)
   hold(1,s(t,2.4,2.75)*(1-s(t,2.72,3.02)),.34,.86,.24,[0,-1,.2],[0,0,1],.2);hold(1,s(t,2.72,3.05),x,stick.y,stick.z,[-.45,-.15,.9],[0,1,.1],1)
   return act
  }
 }
 // Her calendar, open at December.
 const almanac=calendar(scene);kept.add(almanac.root)

 // ---- Šebestián on the low stool by her bed, bent towards her.
 const sat={},facing=look(inside.floor,[face[0]+.35,face[2]])
 // The local hand points down. Turn the fingers forward and inwards and roll
 // the palms onto the thighs, one hand a little farther ahead. The loose
 // fingers hang over the knees.
 softHands(player)
 const wrists=[[1.34,.42],[1.42,.3]].map(([tilt,inward],i)=>{const s=i?1:-1;return new T.Quaternion().setFromEuler(new T.Euler(-tilt,-s*inward,0,'YXZ')).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),-s*1.4))})
 const lapHands=[[-.165,.478,.3],[.16,.476,.262]],open=[[1,0],[1,0]]
 function sitting(f=1,bow=0){
  const s=smoothstep(f,0,1);player.root.userData.floor=s>.5
  return Object.assign(sat,{prayer:true,heading:facing,phase:lerp(0,3.12,min(1,f*1.05)),glance:0,kneel:0,floor:s,perch:perchHeight,place:smoothstep(f,.12,.7),release:smoothstep(f,.62,1),lean:0,sign:99,join:0,bow:bow-.2*s,
   hands:lapHands,wrists,brace:0,rest:smoothstep(f,.55,1),fingers:open.map(o=>{o[0]=1-smoothstep(f,.7,1);o[1]=o[2]=0;return o}),case:null,instrument:null})
 }
 const sits=()=>sitting(1)

 // ---- Kneeling, first with empty hands, then with the accordion.
 const tune=song({touch,audio,me,practice(f){
  girl.smile(.6*f)
  if(f===1&&tune.round%2===0)room.sing(voice.chirp(.34)??.4)
  else room.sing(.26)
 },voices:{[me]:{file:'sebestian',size:.94},[ve]:{file:'verunka',octave:1,size:1.24,loud:.6,side:-.2}}})
 const kneeling={prayer:true},euler=new T.Euler(),turn=new T.Quaternion(),place=new V(),beside=new V(-.72,.41,-.5),way=look(inside.kneel,[face[0],face[2]])
 let clock=0
 function playing(rest=false){
  const {key,press,extension,low,high}=tune.body,sway=rest?0:sin(clock*1.7)
  Object.assign(kneeling,{highlight:true,phase:3.12,heading:way,glance:0,kneel:1,place:1,release:1,lean:0,sign:99,join:1,case:null,instrument:instrument.root,lift:1,key,press,extension,position:place,rotation:turn,bow:.16+.08*sway+.3*low-.2*high})
  kneeling.handKey=(kneeling.handKey??key)+(key-(kneeling.handKey??key))*.3
  const s=sin(way),c=cos(way),aside=-.05-.17*extension
  place.set(pos.x+s*.4+c*aside,pos.y+.6+.006*sway-.03*low+.03*high,pos.z+c*.4-s*aside)
  turn.setFromEuler(euler.set(-.06,way,.04*sway+.05*(high-low),'YXZ'))
  instrument.move(kneeling);instrument.root.visible=true
  return kneeling
 }

 // ---- Cameras in the room, kept between its walls.
 const view=(a,b,push=0,reach=1.35)=>{shot([a[0],level+a[1],a[2]],[b[0],level+b[1],b[2]],push,reach);room.keep(cam)
  // Over his shoulder on a tall screen the camera would look out of his head.
  if(player.root.userData.floor&&cam.position.distanceTo(eyes.set(pos.x,level+1.26,pos.z))<.62)player.root.visible=false
  // The same while he stands: a tall screen moves the camera back into him.
  else if(!player.root.userData.floor&&hypot(cam.position.x-pos.x,cam.position.z-pos.z)<.42)player.root.visible=false}
 // Faces stay in the upper half, the words are below them.
 const her=[-2.29,.98,1.86],his=[inside.floor[0],.98,inside.floor[1]]
 // A slow push that comes to rest, for a shot may wait for the player.
 const creep=rate=>.14*(1-Math.exp(-rate*play.time/.14))
 const views={
  oba:()=>view([.05,1.28,-.75],[-1.85,.72,1.5],creep(.012)),
  siroko:()=>view([1.75,1.66,-.15],[-1.55,.86,1.35],creep(.008)),
  // From his place on the stool, never from above.
  ona:()=>view([-1.5,1.02,1.06],her,creep(.006),1.3),
  onaDetail:()=>view([-1.52,1.06,1.2],[her[0],1.05,her[2]],creep(.012),1.3),
  on:()=>view([-2.12,1.3,1.86],[his[0]+.02,his[1],his[2]],creep(.006),1.3),
  stoji:()=>view([-2.0,1.36,1.72],[-.86,1.24,.62],0,1.25),
  cizek:()=>view([-.98,1.42,1.3],[-1.62,1.5,2.34],creep(.02),1.3),
  ruce:()=>view([-1.2,1.2,1.0],[-2.1,.8,1.86],0,1.3)
 }
 const talking=who=>who===ve?views.ona():views.on()
 // While he still stands, the camera shows him over her blanket.
 const standing=who=>who===ve?view([-1.05,1.24,.92],her,0,1.3):views.stoji()
 const sound=(step,...at)=>{let i=0;const begin=step.begin,act=step.act;return {...step,begin(){i=0;begin?.()},act(dt,t){act?.(dt,t);while(i<at.length&&t>=at[i][0])at[i++][1]()}}}
 const twitter=()=>room.sing(voice.chirp(1)??0),tsooee=()=>room.sing(voice.call(1)??0)

 // ---- The dog. While he barks one stands, while he is quiet one walks on.
 const paws=document.createElement('p');paws.id='paws';paws.hidden=true;paws.setAttribute('role','status');document.body.append(paws)
 const home=[at.kennel[0]-.15,at.kennel[1]+.95],mouth=new V(),hand=new V(),toWindow=new V(at.window[0],0,at.window[1]+1.1)
 // kennel, rush, guard, drag, eat, heel
 const d={state:done.has('okno')?'heel':'kennel',x:home[0],z:home[1],yaw:0,barks:false,left:0,next:0,strict:0,fed:done.has('okno')}
 let warned=false,met=done.has('okno')
 // How long he may still move once the dog barks. A thumb has to leave the
 // screen first, so it gets longer than a key.
 const grace=touch?1.6:.6
 pozor.stand(d.x,d.z,.2);pozor.pose('lie',false)
 function run(x,z,speed,dt,near=.05){
  const dx=x-d.x,dz=z-d.z,l=hypot(dx,dz)
  if(l<near)return true
  const go=min(l,speed*dt);d.x+=dx/l*go;d.z+=dz/l*go;const goal=atan2(dx,dz);d.yaw+=atan2(sin(goal-d.yaw),cos(goal-d.yaw))*(1-Math.exp(-dt*9))
  pozor.gait(go,dt);return false
 }
 const turnTo=(x,z,dt)=>{const goal=atan2(x-d.x,z-d.z);d.yaw+=atan2(sin(goal-d.yaw),cos(goal-d.yaw))*(1-Math.exp(-dt*7))}
 const loud=()=>1.05/(1+(hypot(d.x-pos.x,d.z-pos.z)/7)**2)
 function bark(level=loud()){pozor.bark();voice.bark(level,T.MathUtils.clamp((d.x-pos.x)/6,-.7,.7))}
 // He keeps between the guest and the window.
 function post(){const dx=toWindow.x-pos.x,dz=toWindow.z-pos.z,l=hypot(dx,dz)||1,far=min(1.55,max(.75,l-.2));return [pos.x+dx/l*far,pos.z+dz/l*far]}
 function phase(barks){
  d.barks=barks;d.left=barks?2+1.1*random():2.8+1.2*random();d.strict=barks?grace:0;d.next=0
  paws.textContent=barks?'Stůj, dokud štěká.':'Teď pomalu k oknu.';paws.classList.toggle('barks',barks)
 }
 function guard(dt,speed){
  if(d.state==='kennel'){
   turnTo(pos.x,pos.z,dt)
   if(pos.z<-.55&&!play.busy){d.state='rush';pozor.pose('stand');pozor.wag(.15);bark();phase(true);d.left=9;d.next=.5}
   return
  }
  if(d.state==='rush'){
   const [x,z]=post();if((d.next-=dt)<0){bark();d.next=.5}
   if(run(x,z,4.4,dt,.2)){d.state='guard';phase(true);tell(me,'No dobře, dobře. Stojím.',['lines-sebestian',3.68,6.6,.4])}
   return
  }
  if(d.state!=='guard')return
  d.left-=dt;if(d.left<0)phase(!d.barks)
  pozor.alert(d.barks?0:1-smoothstep(d.left,0,.68))
  if(d.barks){
   if((d.next-=dt)<0){bark();d.next=.32+.4*random()}
   d.strict-=dt;turnTo(pos.x,pos.z,dt)
  }else{const [x,z]=post();if(run(x,z,1.7,dt,.35))turnTo(pos.x,pos.z,dt)}
  // A short grace after he starts to bark, none for those who run. On touch he
  // cannot run here at all, see `wary`.
  if(!play.busy&&(speed>2.5||d.barks&&d.strict<0&&speed>.35))return caught()
  if(!play.busy&&hypot(pos.x-at.window[0],pos.z-at.window[1])<2.6)play.begin('ticho')
 }
 function caught(){play.begin('kousnuti')}
 function heel(dt){
  // At his left foot, a little behind.
  const h=player.root.rotation.y,x=pos.x+.55*cos(h)-.5*sin(h),z=pos.z-.55*sin(h)-.5*cos(h),far=hypot(x-d.x,z-d.z)
  if(far>.35){run(x,z,far>1.6?3.4:2.1,dt,.12);pozor.pose('stand');d.left=2}
  else{turnTo(pos.x+sin(h),pos.z+cos(h),dt);if((d.left-=dt)<0)pozor.pose('sit')}
 }
 const eyes=new V()
 play.extras.push((dt,t)=>{
  clock+=dt
  if(indoors){
   room.update(dt,t,light.sky);girl.update(dt,t,headOf())
   room.shades([[pos.x,pos.z,player.root.userData.floor?.95:.8],...kase.root.visible?[[inside.case[0],inside.case[1],.75]]:[],])
   return
  }
  if(!pozor.root.visible)return
  if(d.state==='heel'&&!play.busy)heel(dt)
  eyes.copy(pos).setY(d.state==='drag'?.6:1.45);pozor.watch(d.state==='kennel'||d.state==='rush'?eyes:play.busy&&d.look||eyes)
  pozor.stand(d.x,d.z,d.yaw);if(d.state!=='guard')pozor.alert(0)
  pozor.update(dt)
 })
 // A piece broken off a round loaf. Its crumb looks to the camera and its tip
 // to the dog, who takes it, chews and swallows it in three bites.
 const bread=new T.Mesh(slice(0,1.25,.118,.1).translate(.057,-.01,-.041).rotateY(-2.195),crusty());bread.castShadow=true;bread.visible=false;scene.add(bread)
 const taken=2.35,fingers=new V(),snout=new V()

 // Teeth in his trousers: the dog walks backwards and leads him to the gate.
 let trail=null,gone=0,growled=0,quip=false,meal=null
 const toothless=['lines-sebestian',6.73,10.35,-1.6]
 const back=new V()
 scenes.kousnuti=[
  {end:.42,view:()=>{},act(dt){turnTo(pos.x,pos.z,dt);run(pos.x,pos.z,4,dt,.8)},begin(){d.state='drag';paws.hidden=true;d.barks=false}},
  {end:Infinity,skip:'Přeskočit',begin(){
    const list=[[pos.x,pos.z]];if(pos.x>4)list.push([2.2,-6.6]);if(pos.z<-2.4)list.push([.35,-2.6]);list.push([.2,-1.25]);trail=new T.CatmullRomCurve3(list.map(([x,z])=>new V(x,0,z)),false,'centripetal');gone=0;growled=0;pozor.pull(1)
    quip=!warned;warned=true
   },
   live:()=>quip&&play.time>.4&&play.time<4.1?[0,me,'No vidíš, zuby máš. Já už skoro žádné.',toothless]:undefined,
   walk(dt,delta){
    const all=trail.getLength(),speed=(quip?all/3.8:max(1.2,all/3.8))*smoothstep(play.time,0,.5);gone=min(all,gone+speed*dt)
    trail.getPointAt(all?gone/all:1,back);delta.set(back.x-pos.x,0,back.z-pos.z);pos.x=back.x;pos.z=back.z
    const q=trail.getTangentAt(all?gone/all:1),h=atan2(q.x,q.z);if(delta.length()<.0005)player.root.rotation.y=h
    // He holds on to the trouser leg just ahead of him.
    const tug=.04*sin(play.time*13);d.x=pos.x+q.x*(.86+tug)+q.z*.1;d.z=pos.z+q.z*(.86+tug)-q.x*.1;d.yaw=h+PI;pozor.gait(-speed*dt,dt)
    if(gone>=all-.01)play.next()
   },
   act(dt,t){if(t>growled){growled=t+1.15;voice.growl(1.05,.9)}},
   view(){const side=pos.x>0?-1:1;shot([pos.x+side*2.6,1.15,pos.z+1.9],[pos.x+.1,.72,pos.z+.35],0,1.25)},
   finish(){pozor.pull(0);const all=trail.getLength();trail.getPointAt(1,back);pos.x=back.x;pos.z=back.z;play.land(back.x,back.z,PI);d.x=.15;d.z=-2.9;d.yaw=0;d.state='guard';phase(true);d.left=1.6}}
 ]
 const settle=()=>{d.fed=true;d.state='heel';d.barks=false;paws.hidden=true;pozor.wag(.95);met=true}
 const called=[
  {...talk([ve,'Pozore! Ticho! To není zloděj, ten by nezdravil.',['dog',0,4.5,3.6]],[me,'Pozor se jmenuješ? Dobře. Tak já dávám.',.3,['dog',4.52,8.4,-.4]]),
   begin(){singing(false);settle();pozor.pose('sit');d.look=null},
   view:who=>who===ve?shot([at.window[0]+(pos.x>at.window[0]?-1.5:1.5),1.5,-9.9],[at.window[0]+(pos.x>at.window[0]?.25:-.25),1.42,at.window[1]],.01*play.time,1.3):shot([d.x+.9*sin(d.yaw)+1.5*cos(d.yaw),.75,d.z+.9*cos(d.yaw)-1.5*sin(d.yaw)],[(d.x+pos.x)/2,.85,(d.z+pos.z)/2],0,1.3),
   act(dt){turnTo(pos.x,pos.z,dt)},finish(){done.add('pes');store();voice.happy(.8)}}
 ]
 scenes.ticho=called
 scenes.chleba=[
  {end:4.7,begin(){d.state='eat';paws.hidden=true;d.barks=false;const h=look([pos.x,pos.z],[d.x,d.z]);player.root.rotation.y=h;pozor.wag(.8)
    audio.voices?.effects.start('bread-tear',.02,[0,1.1])},
   // From the side of the hand with the bread, the stick is on the other one.
   view(){const h=player.root.rotation.y,f=smoothstep(play.time,1,2.1)*(1-.5*smoothstep(play.time,taken+.35,taken+1.7)),far=.55+.05*f;shot([pos.x+far*sin(h)-1.5*cos(h),lerp(1.12,.86,f),pos.z+far*cos(h)+1.5*sin(h)],[pos.x+far*sin(h),lerp(.92,.66,f),pos.z+far*cos(h)],.02*play.time,1.3)},
   walk(dt,delta){
    const t=play.time,h=look([pos.x,pos.z],[d.x,d.z]),low=smoothstep(t,1.15,2.1),up=smoothstep(t,taken+.35,taken+1.5),f=smoothstep(t,0,.7)
    hand.set(pos.x+.5*sin(h)-.12*cos(h),lerp(1.04,.58,low),pos.z+.5*cos(h)+.12*sin(h))
    if(t<4)player.reach(pos,hand,.62*low*(1-up),0,h)
    // Out of his fingers into the mouth of the dog.
    fingers.set(hand.x+.075*sin(h),hand.y-.035,hand.z+.075*cos(h));pozor.mouth(snout);snout.y-=.012
    const given=smoothstep(t,taken-.12,taken+.1),bites=[2.95,3.35,3.75].filter(a=>t>a).length
    bread.visible=f>.3&&bites<3;bread.position.lerpVectors(fingers,snout,given);bread.rotation.set(0,h,-.5+.25*given,'YXZ');bread.scale.setScalar(1-.27*bites)
   },
   act(dt,t){
    const h=player.root.rotation.y;turnTo(pos.x,pos.z,dt)
    if(t>.6&&t<taken)run(pos.x+1.16*sin(h),pos.z+1.16*cos(h),1.4,dt,.03);d.look=t<taken?bread.position:null
    if(t>taken+.1&&growled!==99){growled=99;meal=voice.eat(1)}
   },finish(){meal?.(.8);bread.visible=false;d.look=null}},
  ...called
 ]
 spots.push({near:()=>d.state==='guard'&&!d.barks&&pos.z<-4.6&&hypot(d.x-pos.x,d.z-pos.z)<2.3,prompt:()=>'Ulomit kousek chleba',act(){growled=0;play.begin('chleba')}})

 // ---- Prologue: three years on the road, one time of the year after another,
 // until he hears somebody sing.
 const film=$('#film'),header=film.querySelector('header');film.querySelector('div').style.opacity=0
 header.querySelector('small').textContent='Kapitola V　◆　Borkov';header.querySelector('h2').textContent='Verunka'
 const season=document.createElement('p');season.textContent='Léto, o tři roky později';header.append(season)
 const title=f=>{film.hidden=f<=0;header.style.opacity=f}
 const from=-19.5,way1=x=>[x,road(x)+.12]
 let paced=0,walks=0
 // Where he walks in each of the three pictures: from x to x, how fast, and the
 // camera. None of them shows the cottage yet. By the last one he slows down.
 const lanes=[
  {name:'podzim',hour:'rano',x:-15.4,pace:-.95,view:()=>shot([-12.9-.1*play.time,1.35,5.1],[pos.x-.6,1.12,pos.z],0,1.15)},
  {name:'jaro',hour:'jaro',x:-21.6,pace:1.0,view:()=>shot([-18.6+.12*play.time,1.05,7.3],[pos.x+.35,1.22,pos.z],0,1.15)},
  {name:'leto',hour:'vecer',x:-22.6,pace:.98,view:()=>shot([pos.x+2.5-.05*play.time,1.42,pos.z+1.5],[pos.x,1.32,pos.z-.1],.012*play.time,1.2)}
 ]
 function years(name){const o=lanes.find((l,i)=>i>=walks&&l.name===name);walks=lanes.indexOf(o)+1;country.season(name);light.set(o.hour);put(...way1(o.x),o.pace<0?-PI/2:PI/2)}
 function roam(dt,delta){
  const o=lanes[walks-1],last=walks===3,f=last?1-smoothstep(play.time,3.9,5):1,x=pos.x+o.pace*f*dt,[a,b]=way1(x);delta.set(a-pos.x,0,b-pos.z);pos.x=a;pos.z=b
  if(!f)player.root.rotation.y+=(PI/2-.42-player.root.rotation.y)*(1-Math.exp(-dt*3))
 }
 scenes.uvod=[
  {...talk([narrator,'Uběhla tři léta. Šebestián chodil dál, od kříže ke kříži, od vesnice k vesnici.',.3,['opening',0,7,2.2]]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){paced=0;away=true;walks=0;years('podzim')},walk:(dt,delta)=>roam(dt,delta),
   act(dt,t){if(t>3.75&&walks===1){play.melt?.keep();years('jaro')}},view:()=>lanes[walks-1].view()},
  {...talk([narrator,'Kdy přesně to bylo, nikdo nezapsal. Víme jen, že šel jednou kolem a uslyšel zpěv.',.4,['opening',7.02,13.65,3]]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){walks=2;years('leto')},walk:(dt,delta)=>roam(dt,delta),act(dt,t){if(t>3.6)singing(true)},view:()=>lanes[2].view(),finish(){country.season('leto');light.set('vecer')}},
  // The last house of the village, before he walks into the picture.
  {...talk([narrator,'Vesnice se jmenovala Borkov. A na jejím konci stála stará pastouška. Tam bydlívali ti, co neměli kde bydlet.',.6,['opening',13.67,21.85,2]]),cut:'in',skip:'Přeskočit vyprávění',act(){singing(true)},
   view:()=>shot([-10.4+.14*play.time,2.3-.02*play.time,5.2],[1.2,1.7,-9.4],0,1.15)},
  {end:9.4,cut:'in',skip:'Přeskočit',visible(v){film.hidden=!v},
   walk(dt,delta){const x=min(-11.6,from+.98*play.time),[a,b]=way1(x);delta.set(a-pos.x,0,b-pos.z);pos.x=a;pos.z=b},
   act(){singing(true)},
   view:(who,t)=>{
    if(t<5)shot([-23.2+.1*t,1.75,6.5],[-6,1.95,-3.2],0,1.15);else shot([pos.x+1.9,1.4,pos.z+1.75],[pos.x+.1,1.38,pos.z],0,1.25)
    title(smoothstep(t,.4,1.5)*(1-smoothstep(t,4,4.9)))},
   finish(){title(0);const [x,z]=way1(-11.6);play.land(x,z,PI/2);away=false}}
 ]

 // ---- At the gate and at the window.
 let gate=done.has('pes')
 const glass=on=>{yard.pane.visible=on}
 const sill=[at.window[0]+.15,at.window[1]+.85]
 scenes.okno=[
  {end:.45,cut:'out',view:()=>shot([.3,1.9,-7.6],[at.window[0],1.3,at.window[1]],0,1.2)},
  {...talk([me,'Pochválen buď Ježíš Kristus!',['window',0,2.25,-.3]],[ve,'Až na věky. Amen.',.2,['window',2.28,4.78,4.4]],[me,'Není nikdo doma?',.7,['window',4.85,6.35,8]],[ve,'Já.',2,['window',6.5,7.35,3.2]]),cut:'in',begin(){put(...sill,PI);singing(false);d.x=sill[0]+.75;d.z=sill[1]+.7;d.yaw=PI-.4;pozor.pose('sit',false);glass(false)},
   // From the dark room, as she sees him between her flower and the siskin.
   view:()=>{shot([sill[0]-.16+.012*play.time,1.42,at.window[1]-.27],[sill[0]-.02,1.5,sill[1]],.008*play.time,1)},finish(){glass(true)}},
  {end:.5,cut:'out',view:()=>shot([.3,1.9,-7.6],[at.window[0],1.3,at.window[1]],0,1.2),finish(){done.add('okno');store();play.land(-1.5,-10.9,look([-1.5,-10.9],at.door))}}
 ]
 spots.push({near:()=>met&&!done.has('okno')&&close(at.window[0],at.window[1]+.8,1.9),prompt:()=>'Nahlédnout do okna',act(){play.begin('okno')}},
  {near:()=>done.has('okno')&&!done.has('slib')&&close(at.door[0],at.door[1]+.5,1.7),prompt:()=>'Vejít do světnice',act(){play.begin(!done.has('hlas')?'svetnice':!done.has('pout')?'stuzka':'ctenar')}})

 // ---- By her bed.
 const stand=[-.86,.62],toHer=look(stand,[face[0],face[2]])
 const arrive=hour=>({end:.55,cut:'out',view:()=>shot([.9,1.9,-8.9],[at.door[0],1.3,at.door[1]],0,1.2),finish(){singing(false);audio.gateSound?.(true);enter(hour)}})
 const seats=()=>{room.tidy();put(...inside.floor,facing,level);caseDown();girl.hold('rest',false)}
 let asked=new Set(),answer=null,since=0
 const ask=choice(touch,'Co odpovíš Verunce?')
 const offers=[
  {ask:'Vysvětlit',...talk([me,'Kdo hodně trpí…',['offers',0,1.8,4.7]],[ve,'Prosím vás, ne.',.8,['offers',1.81,3.2,2.1]])},
  {ask:'Utěšit',...talk([me,'Třeba se to ještě spraví.',['offers',3.26,5.07,4.8]],[ve,'Nespraví. Doktor to řekl mamince na dvorku. Okno bylo otevřené.',1,['offers',5.1,9.78,4.4]])},
  {ask:'Sednout si'}
 ]
 function offer(){answer=null;ask.ask('Mlčí a dívá se z okna.',offers.map(o=>o.ask),i=>{ask.hide();if(i===2)return play.next();asked.add(i);answer=offers[i];since=0;refresh()},false,asked);refresh()}
 const sorry=talk([me,'Máš pravdu. Promiň mi to.',.3,['sorry',.05,2.5,6.5]],[me,'Moje sestra Marianka taky nemá zdravé tělo. Jednou jsem jí řekl totéž.',['sorry',2.7,7.67,3.1]],[ve,'A co ona?',.2,['sorry',7.7,8.69,3.6]],[me,'Ať radši donesu dříví.',['sorry',8.72,10.58,-1.5]])
 const window1=new V(-1.4,level+1.5,2.6)
 scenes.svetnice=[
  arrive('vecer'),
  {end:4.4,cut:'in',begin(){put(1.5,.62,-PI/2,level);girl.hold('rest',false);girl.watch(null)},view:()=>views.siroko(),
   walk(dt,delta){const x=max(stand[0],1.5-1.05*play.time);delta.set(x-pos.x,0,0);pos.x=x;if(delta.length()<1e-4)player.root.rotation.y+=atan2(sin(toHer-player.root.rotation.y),cos(toHer-player.root.rotation.y))*(1-Math.exp(-dt*5))}},
  sound({end:lowering.end,view:()=>view([1.15,1.5,-.05],[-.75,.78,.95]),begin(){put(...stand,toHer,level);caseDown();lowering.pose(0)},pose:lowering.pose,finish:caseDown},[.95,()=>audio.packSound('case-back')],[lowering.touches-.06,()=>audio.packSound('case-down')]),
  {...talk([me,'Děvče, ty stůněš. Copak se o tebe nikdo nestará?',['meeting',0,4.36,4.5]],[ve,'Andělíček strážný. A maminka, když je doma.',['meeting',4.4,8.12,4]],[me,'A jak je ti?',['meeting',8.16,9.32,8]],[ve,'Jak Pán Bůh chce.',['meeting',9.36,10.8,3.2]],[me,'A jak ti říkají?',['meeting',10.85,12.17,4.9]],[ve,'Veronika. Ale říkejte mi Verunko, na Veroniku jsem moc malá.',['meeting',12.21,16.58,4.4]],[me,'Veronika! To máš krásné jméno. Víš po kom?',.3,['meeting',16.6,20.9,1.5]]),
   begin(){put(...stand,toHer,level)},view:standing},
  {memory:memories.satek,voice:['memory-veronika',0,18.5,3.4],end:20,finish(){done.add('satek')}},
  sound({...talk([me,'A jak dlouho už ležíš?',['mistake',0,1.9,4.6]],[ve,'Kulhám od narození. A od třinácti mě bolí všechny klouby. Někdy obejdu dům. Většinou ne.',['mistake',1.94,9.03,4]],[me,'To máš velký dar od Boha. Nes trpělivě svou trnovou korunu a Pán Bůh ti dá v nebi zlatou.',.2,['mistake',9.07,16.19,3.4]]),view:standing},[.6,twitter],[9.1,twitter]),
  // She smooths the blanket and the siskin falls silent.
  {end:2.2,silent:true,begin(){girl.hold('smooth');voice.bed(1)},view:()=>views.ruce()},
  {...talk([ve,'To mi říkají všichni, strýčku.',.3,['mistake',16.23,18.5,3.6]],[ve,'A pak vstanou a jdou domů.',.4,['mistake',18.7,20.8,7.5]]),silent:true,view:()=>views.onaDetail(),finish(){girl.watch(window1)}},
  {end:4,offer:'',press(){},silent:true,view:()=>views.siroko()},
  {mouse:true,end:Infinity,silent:true,begin(){asked=new Set();offer()},finish(){ask.hide();answer=null;girl.watch(null)},visible:v=>ask.visible(v),live:()=>answer?.lines.findLast(([t])=>since>=t),
   get skip(){return answer?'Přeskočit odpověď':''},press(){if(answer){since=answer.end;audio.voices?.stop()}},act(dt){if(answer){girl.watch(since>answer.lines[1][0]-.3?null:window1);if((since+=dt)>=answer.end){girl.watch(window1);offer()}}},
   view:who=>answer?standing(who):views.siroko()},
  // He takes off his hat and sits down on the stool.
  {end:3.7,silent:true,begin(){put(...inside.floor,facing,level);girl.hold('rest')},pose:t=>sitting(max(0,(t-.7)/2.6)),view:()=>view([-2.48,1.02,-.05],[-1.42,.68,.98],.012*play.time),
   finish(){done.add('sednout');store()}},
  {...sorry,pose:sits,view:who=>play.time<sorry.lines[1][0]?views.oba():talking(who)},
  // She smiles at that. A laugh without a sound looked like a shiver.
  sound({end:3.4,pose:sits,begin(){girl.smile(1)},finish(){girl.smile(0)},view:()=>views.onaDetail()},[.9,twitter],[2.2,twitter]),
  {...talk([ve,'Strýčku… proč zrovna já?',.5,['why',.12,2.95,8.5]],[me,'Nevím, Verunko. Kdybych řekl, že vím, lhal bych.',.6,['why',3,7.4,4]],[me,'Vím jen, že On na tom kříži taky byl. A že ho tam nenechali samotného.',.7,['why',8.15,13.65,6]],[ve,'A k čemu tu jsem? Maminka dře a já se dívám z okna.',.2,['why',13.72,17.74,3.2]],[me,'To taky ještě nevím. Ale zjistíme to.',.3,['why',17.8,20.85,6]],[ve,'Nejste vy Kubínek?',['why',20.93,22.56,3.5]],[me,'Tak mi říkají. Podle čeho jsi mě poznala?',['why',22.57,25.74,-.8]],[ve,'Pan kaplan o vás vyprávěl. Že prý neumíte jen tak projít kolem.',.4,['why',25.76,30.25,3.8]]),
   pose:sits,view:who=>play.time<3?views.onaDetail():talking(who),finish(){done.add('hlas');store()}},
  ...ribbon()
 ]
 // The red ribbon from the fair, tied to the post at her feet.
 function ribbon(){return [
  {end:Infinity,offer:'Zeptat se na stužku',pose:sits,view:()=>view([.1,1.3,-.35],[-1.5,.7,1.45])},
  {...talk([me,'A ta stužka?',.4,['memory-fair',0,1.32,4.1]]),pose:sits,begin(){girl.hold('ribbon');girl.watch(new V(-.86,level+.74,1.47))},view:()=>view([-.12,.98,.98],[-1.5,.8,1.62]),finish(){girl.watch(null)}},
  {memory:memories.pout,voice:['memory-fair',1.34,16.7,4],end:16.8,pose:sits,finish(){girl.hold('rest');done.add('pout');store()}},
  ...reading()
 ]}

 // ---- The book.
 let doorSounded=false
 // Opening the case puts the book back on its shelf, so it is taken out anew.
 const tome=()=>book=kase.take('cesta')
 function shelfShot(){view([-1.47,1.26,-.26],[-.96,.54,1.05])}
 const grip=new V(),origin=new V(),clear=new V(),present=new V(-1.55,level+.655,1.45)
 const meet=new V(-1.795,level+.857,1.675),received=new V(-1.965,level+.875,face[2])
 const upAxis=new V(0,1,0),localTurn=new T.Quaternion().setFromAxisAngle(upAxis,-facing)
 const gesture={hands:[[],[]],wrists:wrists.map(q=>q.clone())},target=new V(),angle=new T.Quaternion()
 const kneeHand=[-.172,.43,.315],kneeWrist=new T.Quaternion().setFromEuler(new T.Euler(-1.12,.3,0,'YXZ')).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),1.45))
 function reach(turn,lean){
  const {hands,wrists:rotations}=gesture
  Object.assign(gesture,sitting(),{hands,wrists:rotations,reachTurn:turn,lean,doorClearance:0})
  for(let i=0;i<2;i++){for(let j=0;j<3;j++)hands[i][j]=lapHands[i][j];rotations[i].copy(wrists[i])}
  // Leaning over he braces the right hand on his knee, which the thigh lowers.
  const brace=gesture.brace=smoothstep(lean,0,.45)
  for(let j=0;j<3;j++)hands[0][j]=lerp(hands[0][j],kneeHand[j],brace)
  rotations[0].slerp(kneeWrist,brace)
  return gesture
 }
 // Place the palm pad on the prop, then solve the sleeve to the wrist.
 function touchAt(i,point,weight,pitch,yaw,roll=0){
  angle.setFromEuler(euler.set(pitch,yaw,0,'YXZ')).multiply(turn.setFromAxisAngle(upAxis,roll))
  target.copy(point).sub(pos).applyQuaternion(localTurn)
  target.add(hand.set(0,.075,0).applyQuaternion(angle))
  for(let j=0;j<3;j++)gesture.hands[i][j]=lerp(gesture.hands[i][j],target.getComponent(j),weight)
  gesture.hands[i][1]+=(i?.095:.03)*sin(PI*weight)
  gesture.wrists[i].slerp(angle,weight);gesture.fingers[i][0]=max(gesture.fingers[i][0],weight)
  // The elbow sinks before the hand leaves the knee.
  if(!i)gesture.brace*=(1-weight)**4
 }
 function opening(t){
  const pull=smoothstep(t,.7,1.9),w=smoothstep(t,0,.7)*(1-smoothstep(t,1.9,2.52))
  kase.swing(.85*pull)
  reach((1.22-.72*pull)*w,(.47+.16*sin(PI*pull))*w)
  gesture.doorClearance=w
  touchAt(1,kase.knob(grip),w,-.6,1.92-pull*1.35)
  return gesture
 }
 // He draws the book out by its spine, raises it beside him over the open door
 // and carries it round in front of him, where the right hand comes underneath.
 // The points are in his own frame: x to his left, z ahead of the stool.
 const nextTo=new V(.63,.715,-.045),round=new V(.72,.71,.52),waypoint=new V()
 function takeOut(t){
  const grasp=smoothstep(t,0,.8),slide=smoothstep(t,.85,1.6),raise=smoothstep(t,1.45,2.3),carry=smoothstep(t,2.05,3.1)
  waypoint.copy(nextTo).applyAxisAngle(upAxis,facing).add(pos)
  book.position.lerpVectors(origin,clear,slide).lerp(waypoint,raise)
  if(carry){
   const b=2*carry*(1-carry),c=carry*carry;waypoint.copy(round).applyAxisAngle(upAxis,facing).add(pos)
   book.position.multiplyScalar(1-b-c).addScaledVector(waypoint,b).addScaledVector(present,c)
  }
  book.rotation.set(-.22*carry,lerp(PI-.35,PI/2,carry),0,'YXZ')
  const back=smoothstep(t,1.9,3)
  reach(1.02*grasp*(1-back),lerp(grasp*lerp(.69,.2,smoothstep(t,1,2.1)),.13,back))
  bookHand(1,grasp,lerp(lerp(.7,.45,slide),PI/2,smoothstep(t,1.6,2.5)),lerp(0,.098,carry),lerp(.95*smoothstep(t,1.5,2),.34,carry))
  bookHand(0,smoothstep(t,2.3,3.05),PI/2,-.092,.34)
  return gesture
 }
 // A hand at the spine: at `under` 0 its fingers hang down along it, at a right
 // angle they lie beneath the cover, so the wrist follows the forearm. `z` is
 // the place along the spine, `inward` turns the fingers to the other hand.
 const alongIt=new V(),palmTo=new V(),index=new V(),wristAt=[0,0,0],wristTurn=new T.Quaternion(),bookGrip={at:grip,along:alongIt,index,spot:[.082,.012,.014]}
 function bookHand(i,weight,under,z,inward){
  const c=cos(under),s=sin(under)
  alongIt.set(-s,-c,(i?-1:1)*s*Math.tan(inward)).normalize();palmTo.set(-c,s,0)
  index.crossVectors(palmTo,alongIt).multiplyScalar(i?1:-1)
  for(const v of [alongIt,index])v.applyQuaternion(book.quaternion)
  grip.set(lerp(.05,.114,c),-.028*s,z).applyQuaternion(book.quaternion).add(book.position)
  lead(player.root,i,bookGrip,wristAt,wristTurn)
  for(let j=0;j<3;j++)gesture.hands[i][j]=lerp(gesture.hands[i][j],wristAt[j],weight)
  gesture.hands[i][1]+=(i?.06:.02)*sin(PI*weight)
  gesture.wrists[i].slerp(wristTurn,weight);gesture.fingers[i][0]=max(gesture.fingers[i][0],weight)
  if(!i)gesture.brace*=(1-weight)**4
 }
 function giveBook(t){
  const offer=smoothstep(t,3.55,4.78),accept=smoothstep(t,4.95,5.94),release=smoothstep(t,4.82,5.85)
  book.position.lerpVectors(present,meet,offer).lerp(received,accept)
  book.position.y+=.038*sin(PI*offer)
  book.rotation.set(-.22-.13*accept,PI/2,0,'YXZ')
  reach(0,(.13+.18*offer)*(1-release))
  for(const i of [1,0])bookHand(i,1-release,PI/2,i?.098:-.092,.34)
  if(offer){
   const f=smoothstep(t,3.68,4.78)
   girl.carry([lerp(-2.075,book.position.x-.055,f),lerp(.735,book.position.y-level-.034,f),lerp(face[2]+.035,book.position.z+.105,f)],
    [lerp(-2.05,book.position.x-.055,f),lerp(.742,book.position.y-level-.034,f),lerp(face[2]-.05,book.position.z-.105,f)],[[0,-1,-.2],[0,-1,-.2]])
  }
  return gesture
 }
 let book=null
 // She does not hold it up for long: both hands lower it onto her knees (f 0 to
 // 1), then the right one stays on the cover and strokes it now and then.
 const knees=new V(-1.87,level+.765,face[2]),lapGrips=[1,-1].map(s=>{
  const o={shape:'book',at:new V(),along:new V(),back:new V(),touch:spotOn.book}
  return ()=>{
   book.updateMatrixWorld();o.along.setFromMatrixColumn(book.matrixWorld,2).normalize();o.back.setFromMatrixColumn(book.matrixWorld,1).normalize()
   o.at.copy(book.position).addScaledVector(o.along,-.142).addScaledVector(o.back,-.026);o.at.z+=.05*s;o.back.negate();return o
  }
 }),stroke={shape:'loose',at:new V(),along:new V(),back:new V(),touch:spotOn.top}
 function onCover(){
  const t=play.time,s=sin(t*.9)*smoothstep(sin(t*.31+1),.1,.8)
  book.updateMatrixWorld();stroke.along.setFromMatrixColumn(book.matrixWorld,2);stroke.along.z-=.35;stroke.along.normalize();stroke.back.setFromMatrixColumn(book.matrixWorld,1).normalize()
  stroke.at.copy(book.position).addScaledVector(stroke.back,.03);stroke.at.x+=-.035+.03*s;stroke.at.z+=.035;return stroke
 }
 function lowered(f){
  book.position.lerpVectors(received,knees,f);book.rotation.set(-.35*(1-f),PI/2,.1*f,'YXZ')
 }
 // 0 both hands at its lower edge, 1 the right one on the cover.
 function eased(step){
  if(!step){girl.hold('lap');girl.grip(1,lapGrips[1],.5);girl.grip(0,lapGrips[0],.5)}
  else girl.grip(0,onCover,.7)
 }
 function reading(){return [
  // After the memory both of them stay in the picture for a while.
  {end:1.5,pose:sits,view:views.oba},
  {...talk([me,'A čteš ráda?',['society',0,1.16,1.7]],[ve,'Všechno, co mám. Ale baví mě jenom kalendář. Umím ho nazpaměť. I tu stranu o dobytčích trzích.',['society',1.18,8.06,4.1]],[me,'A jsi v některém Dědictví?',['society',8.1,9.94,3.5]],[ve,'My jsme žebračky, strýčku. Dědictví je pro ty, co mají po kom dědit.',.2,['society',9.96,14.6,4]],[me,'Tak já tě zapíšu. Do svatého Cyrila a Metoděje, to je to moravské.',['society',14.64,19.44,1.4]],[me,'Zaplatím to za tebe a každý rok ti přijde jedna kniha.',.2,['society',19.46,23.36,2.2]],[ve,'To nemůžu vzít. Nebudu vám to mít jak vrátit.',['society',23.38,26.7,3.2]],[me,'Mně ne. Ale někomu určitě.',.6,['society',26.75,29.36,4.5]],[ve,'A dneska?',['society',29.38,30.75,5.5]],[me,'Dneska si vyber z mojich.',.3,['society',30.76,32.8,1.8]]),pose:sits,view:who=>play.time<1.3?views.oba():talking(who)},
  {end:Infinity,offer:'Otevřít almárku',pose:sits,view:shelfShot},
  {end:2.55,pose:opening,view:shelfShot,begin(){doorSounded=false},
   act(dt,t){if(t>=.7&&!doorSounded){doorSounded=true;audio.packSound('case-open')}},
   finish(){kase.swing(.85)}},
  {end:Infinity,mouse:true,pose:sits,view:shelfShot,press(){},begin(){
    shelf.ask({opened:true,who:ve,her:true,book:'cesta',text:'Všechno, co mám, už umím nazpaměť.',voice:['books',0,2.63,2.8],reply:{trpelivost:['books',2.68,5.62,6.5],rady:['books',5.66,10.6,3.2]},no:{trpelivost:'Verunka: „Tu už mám dvakrát. Nosí mi ji každý.“',rady:'Verunka: „Krávu máme jednu a ta si poradí sama.“ Šebestián: „Tu nosím už tři roky.“'}},()=>{audio.voices?.stop();kase.aside();play.next()})}},
  {end:3.21,pose:takeOut,view:shelfShot,begin(){
    tome();origin.copy(book.position);clear.copy(origin).add(grip.set(.27,0,0).applyQuaternion(kase.root.quaternion))
    girl.watch(book.position)
   }},
  {...talk([ve,'To je daleko?',['book',.02,1.4,8.5]],[me,'Dál už to snad ani nejde.',['book',1.43,3.7,2.4]],[ve,'Tak tu.',1.6,['book',3.72,4.55,2.2]]),pose:giveBook,
   view:who=>play.time<3.45?(who===ve?views.ona():views.oba()):view([-2.8,1.38,.46],[-1.81,.85,1.46],.025*(play.time-3.45)),
   finish(){book.position.copy(received);book.rotation.set(-.35,PI/2,0,'YXZ');girl.hold('book')}},
  // It is worn from his own hands.
  {...talk([ve,'Ale ta je vaše. Je celá ohmataná.',.3,['book',4.75,8.3,5.4]],[me,'Čtu si v ní, když mě bolí nohy. Teď ji potřebuješ víc ty.',.7,['book',8.32,12.4,2]]),pose:sits,
   begin(){girl.hold('book');girl.watch(book.position)},
   act(dt,t){if(t>=1.4&&t-dt<1.4)eased(0);lowered(smoothstep(t,1.7,3.2));if(t>=3.3&&t-dt<3.3)eased(1);if(t>3.1)girl.watch(null)},view:who=>who===me&&play.time>3.6?views.on():views.onaDetail(),finish(){lowered(1);eased(0);eased(1);girl.watch(null);done.add('kniha');store()}},
  // What it is about, and why somebody who cannot walk should have it.
  {...talk([ve,'A o čem je?',.2,['about-book',0.15,1.7,0]],[me,'O poutnících. Jednou ráno zavřeli branku a šli za sluncem, až do země, kde žil Pán Ježíš.',.3,['about-book',1.8,9,0]],[me,'Přes hory, přes moře, do Nazareta a k Jordánu. A na každém místě vyprávějí, co se tam stalo.',.3,['about-book',9.3,16.7,0]],[me,'Třeba jak se v noci na jezeře strhla bouře a do lodičky se valila voda.',.4,['about-book',17.08,21.98,0]],[ve,'A utopili se?',.2,['about-book',22.02,23.18,0]],[me,'To ti nepovím. To si musíš přečíst.',.6,['about-book',23.22,26.02,0]]),pose:sits,view:talking},
  {...talk([ve,'To je kniha pro vás, strýčku. Vy chodíte. Já nedojdu ani k brance.',.5,['about-book',26.08,30.78,0]],[me,'Právě proto je teď tvoje. Otočíš list a stojíš u moře. A nohy při tom odpočívají.',.4,['about-book',30.82,37.75,0]],[me,'A když budeš číst nahlas, můžeš s sebou vzít, koho chceš.',.3,['about-book',37.98,42.12,0]],[ve,'Koho? Mám tu maminku a čížka.',.2,['about-book',42.2,45.05,0]],[me,'Tak začni s nimi.',.8,['about-book',45.13,46.55,0]]),pose:sits,view:talking},
  {memory:memories.predeni,voice:['memory-spinning',0,16.75,1.2],end:18.2,pose:sits},
  {...talk([ve,'Ukažte ruku, ať vám poděkuju.',['thanks',0,2.15,5.2]],[me,'Takové hlouposti nech. Ruce se líbají svatým. Mně ji stačí podat.',.6,['thanks-2',0,5.45,.4]]),pose:sits,
   begin(){lay();girl.hold('rest')},act(dt,t){if(t>.4)girl.hold('give')},view:talking,finish(){girl.hold('rest');done.add('dekuji');store()}},
  ...prayer()
 ]}
 // The book rests on the stool at her elbow for as long as he is there.
 function lay(){
  tome()
  book.visible=true;kept.add(book);room.lay(book)
 }

 // ---- The prayer. The siskin repeats the last three tones of the player.
 const answered=tones=>room.sing(voice.repeat(tones,1)??0)
 const rounds=[{phrase:0,lead:ve},{phrase:1,lead:ve,after:[['Čížek','Tí, tí, tíí!','cizek',undefined,answered]]},{phrase:2,lead:ve},{phrase:3,lead:ve,after:[['Čížek','Tí, tí, tíí!','cizek',undefined,answered]]},{together:true,view:['modlitba',ve,'modlitba']}]
 // While he plays, both his face and the buttons of the accordion stay in the picture.
 const songViews={hra:()=>view([-2.3,1.15,1.5],[-1.35,.89,.8],0,1.25),modlitba:()=>view([.5,1.4,-.35],[-1.7,.68,1.35],0,1.3),[ve]:()=>view([-1.2,1.1,1.05],[her[0],.92,her[2]],0,1.3),[me]:()=>view([-2.1,1.3,1.75],[-1.25,.72,.7],0,1.25),cizek:()=>views.cizek()}
 function prayer(){return [
  // The camera stays with him, as he was speaking last.
  {end:Infinity,offer:'Pomodlit se spolu',pose:sits,view:()=>views.on()},
  {end:.45,cut:'out',pose:sits,view:()=>views.on(),finish(){player.root.userData.floor=false}},
  {end:2.4,silent:true,cut:'in',begin(){player.root.userData.booksPacked=false;room.pushed([-.62,.36]);put(...inside.kneel,way,level);girl.hold('pray')},pose:()=>playing(true),view:()=>songViews.modlitba()},
  {mouse:true,end:Infinity,silent:true,singing:tune.singing,live:()=>tune.cue(),pose:()=>playing(),
   begin(){document.body.classList.add('singing');tune.start(rounds,[ve])},finish(){document.body.classList.remove('singing');tune.stop();girl.smile(0);store()},visible:v=>tune.visible(v),
   get skip(){return tune.mode==='listen'?'Dál':tune.free?'Přestat hrát':'Přeskočit písničku'},press(){if(tune.free)play.next();else tune.skip()},
   walk(dt){tune.update(dt)},view:()=>{
    const shot=tune.mode==='listen'&&tune.view==='hra'&&tune.round<4?ve:tune.view
    ;(songViews[shot]??songViews.hra)()
   }},
  {...talk([me,'Pane Bože, děkujeme, že jsem našel já ji a ona mě.',.2,['thanks',8,12.05,8.5]],[ve,'A ať se jednou setkáme v nebi. Tam budu já ta rychlejší.',.8,['thanks',12.12,16.14,4]]),silent:true,pose:()=>playing(true),
   // The prayer is over: her hands come apart before she speaks.
   act(dt,t){if(t>=3.5&&t-dt<3.5)girl.hold('rest')},view:who=>songViews[who]()},
  {end:.6,silent:true,cut:'out',pose:()=>playing(true),view:()=>songViews.modlitba(),finish(){room.pushed();instrument.root.visible=false;done.add('modlitba');store()}},
  {end:2.4,cut:'in',begin(){caseUp();room.look('sero');girl.hold('rest',false);lay();put(...stand,toHer,level);audio.packSound('case-back')},view:()=>views.siroko()},
  ...promise()
 ]}
 // ---- He promises Christmas and she writes it down.
 const page=[-1.9,.845,face[2]],overPage=(near=0)=>{const m=almanac.middle();view([m.x-lerp(.19,.15,near),m.y-level+lerp(.25,.19,near),m.z-lerp(.13,.1,near)],[m.x+.004,m.y-level-.005,m.z-.012],0,1.2)}
 // Her right hand goes to the sill, closes around the quill in the ink, dips it
 // once more and carries it over to the page. The fingers follow the feather.
 const nib=new V(),lean=new V(),inkAt=new V(),dayAt=new V(),held=[new V(),new V(),new V()],inWell=[-.5,1,-.38]
 const pen=()=>{
  const [p,up,to]=held,q=room.ink.quill;up.set(0,1,0).applyQuaternion(q.quaternion);p.copy(q.position).setY(q.position.y+level).addScaledVector(up,.062)
  to.set(p.x+2.36,(p.y-level-1.12)*.7,p.z-face[2]-.16).normalize();return {shape:'quill',at:p,up,along:to,touch:spotOn.quill,arc:.05}
 }
 function write(t){
  const {ink}=room,f=smoothstep(t,3.05,4.6),over=smoothstep(t,1.75,2.85)
  inkAt.copy(ink.nib);almanac.draw(f);dayAt.copy(almanac.tip(f)).setY(dayAt.y-level)
  dayAt.y+=.05*(1-smoothstep(t,2.8,3.05)+.4*smoothstep(t,4.7,5.1))
  nib.lerpVectors(inkAt,dayAt,over);nib.y+=.07*sin(PI*over)+.02*sin(PI*smoothstep(t,1.1,1.6));lean.set(lerp(inWell[0],-.5,over),1,lerp(inWell[2],.42,over))
  girl.reach(t<1.7?-1:0);if(t>1)ink.hold(nib,lean,-.6*over)
  girl.watch(lean.copy(t>1?nib:inkAt).setY((t>1?nib:inkAt).y+level).clone())
 }
 function promise(){return [
  {...talk([me,'Do Vánoc se zastavím, Verunko. A kdybych nemohl, dám ti vědět.',.3,['thanks',16.15,20.47,.3]],[ve,'Počkejte. Zapíšu si to do kalendáře.',.3,['thanks',20.55,23.2,3.7]]),view:standing},
  // She reaches to the sill for the quill and dips it.
  {end:3,begin(){book.visible=false;almanac.show([page[0],level+page[1],page[2]]);almanac.draw(0);almanac.glow(0);almanac.shut(0);audio.packSound('page');girl.hold('work');girl.grip(1,'leaf');girl.grip(0,pen,.95);scratched=false;write(0)},
   act(dt,t){write(t);if(t>1.55&&t-dt<=1.55)voice.click('bead',.5)},view:()=>view([-1.16,1.24,1.42],[-1.98,.93,2.08],.02*play.time,1.3)},
  // A red circle round the day. The camera looks from the other side of the page,
  // so that the hand never comes between.
  {end:3.6,act(dt,t){write(t+3);if(t>.55&&!scratched){scratched=true;audio.scratch?.()}},view:()=>overPage(smoothstep(play.time,0,2.4)),finish(){room.ink.home()}},
  {end:2,view:()=>views.siroko(),begin(){almanac.show(null);lay();girl.hold('rest');girl.watch(null)},
   finish(){done.add('slib');store();play.land(-.35,.45,look([-.35,.45],inside.door));pos.y=level}}
 ]}
 let scratched=false
 scenes.stuzka=[arrive('vecer'),{end:.6,cut:'in',begin:seats,pose:sits,view:()=>views.oba()},...ribbon()]
 scenes.ctenar=[arrive('vecer'),{end:.6,cut:'in',begin(){seats();if(done.has('kniha'))lay()},pose:sits,view:()=>done.has('dekuji')&&!done.has('modlitba')?views.on():views.oba()},...done.has('modlitba')?[{end:.1,cut:'out',begin(){caseUp();room.look('sero');girl.hold('rest',false);put(...stand,toHer,level)},view:()=>views.siroko()},...promise()]:done.has('dekuji')?prayer():reading()]
 const asking=talk([me,'Co je to za kytku?',.2,['lines-sebestian',10.62,11.95,2.5]],[ve,'Mučenka. Od pana faráře. Prý má uvnitř celé umučení.',.2,['lines-verunka',.02,4.9,3.6]],[ve,'Ale ještě se nám neukázala.',.5,['lines-verunka',4.98,7.12,9]])
 scenes.kytka=[{...asking,view:who=>who===me||play.time>asking.lines[2][0]?view([-.62,1.36,1.3],[-1.16,1.32,2.45],.012*play.time,1.2):views.ona()}]
 spots.push({inside:true,near:()=>close(-.45,2,.8),prompt:()=>'Zeptat se na kytku',act(){play.begin('kytka')}},
  {near:()=>done.has('slib')&&!indoors&&close(at.door[0],at.door[1]+.5,1.3),prompt:()=>'Vrátit se do světnice',act(){play.begin('zpet')}},
  {inside:true,near:()=>close(inside.door[0],inside.door[1],1.1),prompt:()=>'Vyjít na dvorek',act(){play.begin('ven')}},
  {inside:true,near:()=>close(-1.6,1.1,1.1),prompt:()=>'Rozloučit se',act(){tell(ve,'Tak si dávejte pozor. Na Pozora i na cestu.',['lines-verunka',7.16,10.45,3.6])}})

 // ---- Dusk. Her mother stands in the gate with grass on her back.
 const lady=play.woman(mother,{...looks.pilna,habit:{greets:false,signs:true}})
 const gateAt=[.05,.12],load=new T.Group();own(lady.root,'pilna');lady.stroll(null);lady.away()
 // The wicket stands open into the yard, so she makes way on the road side.
 const besideGate=[-.88,.68],aways=path(gateAt,besideGate,PI,2.75,.4,1.8,.75)
 {
  // A load of grass tied in a linen sheet.
  const cloth=new T.SphereGeometry(.3,26,18),p=cloth.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.07*sin(atan2(z,x)*9+y*8);p.setXYZ(i,x*k*1.08,y*k*.86,z*k*.82)}
  cloth.computeVertexNormals();const linen=new T.Mesh(cloth,new T.MeshStandardMaterial({color:0xa99a7e,roughness:.97}));linen.castShadow=true;load.add(linen)
  const blades=new T.InstancedMesh(new T.ConeGeometry(.006,.3,4),new T.MeshStandardMaterial({color:0x7c8b45,roughness:.95}),170),m=new T.Object3D()
  for(let i=0;i<170;i++){const a=i*2.4,r=.2*Math.sqrt((i%43)/43);m.position.set(r*cos(a)*1.1,.2+.04*sin(i*3.1),r*sin(a)*.85);m.rotation.set(.9*sin(a)+.3*sin(i),0,-.9*cos(a)+.3*cos(i*1.7));m.updateMatrix();blades.setMatrixAt(i,m.matrix)}
  blades.castShadow=true;load.add(blades);load.position.set(0,1.3,-.33);load.rotation.x=.12;lady.root.add(load)
  for(const s of [-1,1]){const strap=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[s*.13,1.42,-.16],[s*.14,1.5,-.02],[s*.13,1.4,.13],[s*.1,1.2,.17]].map(q=>new V(...q))),14,.016,6),new T.MeshStandardMaterial({color:0x9a8b70,roughness:.95}));strap.position.copy(load.position).negate().applyAxisAngle(new V(1,0,0),-.12);strap.rotation.x=-.12;load.add(strap)}
 }
 function dusk(){leave('soumrak');yard.glow(1);done.has('branka')?lady.away():lady.stand(...gateAt,PI);d.state='heel';d.x=at.door[0]+.8;d.z=at.door[1]+1.3;d.yaw=0}
 scenes.ven=[
  {end:.5,cut:'out',view:()=>views.siroko(),finish(){audio.gateSound?.(false);dusk()}},
  {end:3.2,cut:'in',begin(){put(at.door[0],at.door[1]+.75,0)},view:()=>shot([-.7,1.6,-7.9],[1.9,1.3,-11.2],.01*play.time,1.2),finish(){play.land(at.door[0]-.3,at.door[1]+1,look(at.door,gateAt))}}
 ]
 scenes.zpet=[{end:.5,cut:'out',view:()=>shot([.9,1.9,-8.9],[at.door[0],1.3,at.door[1]],0,1.2),finish(){audio.gateSound?.(true);api.back()}}]
 const met2=[.1,-1.95],overHer=()=>shot([-.3,1.66,.62],[met2[0]+.12,1.46,met2[1]],0,1.25),overHim=()=>shot([-.62,1.66,-2.75],[gateAt[0],1.42,gateAt[1]],0,1.25),aside=()=>shot([2.9,1.45,-3.1],[.1,1.2,-.95],.008*play.time,1.25)
 const gateView=who=>who===mother?overHim():overHer()
 scenes.branka=[
  {...talk([mother,'Kdo jste a co děláte u mojí holky?',['gate-1',0,2.6,.4]],[me,'Kubínek. Zaslechl jsem zpěv a nechal jí knihu.',['gate-1',2.64,6.6,3.6]],[mother,'A co stojí?',['gate-1',6.68,7.78,6.5],{sign:'open',hold:.6}],[me,'Nic. Byla moje.',.2,['gate-1',7.82,9.46,4.8]],[mother,'To je to nejhorší. Vy odejdete a ona bude čekat na další.',.3,['gate-1',9.5,14.05,1.2]],[mother,'Víte, co mě stojí naděje? Nejvíc ze všeho. A živit ji musím já.',.4,['gate-1',14.33,19.86,7.5],{sign:'chest',at:3.6,hold:1.2}],[me,'Máte pravdu. Proto přijdu zas.',['gate-1',19.88,22.82,2.8]],[mother,'To říkal i doktor.',.8,['gate-1',22.84,24.43,5.4]]),
   begin(){put(...met2,0);d.x=.95;d.z=-1.5;d.yaw=-.7;pozor.pose('sit',false)},view:(who,t,first)=>first?aside():gateView(who)},
  {end:Infinity,offer:'Zeptat se',view:aside},
  {lines:[[0,me,'Kdy se naposled smála?',['gate-2',0,2.08,5.8]],[2.7,mother,'…',['gate-2',1.98,2.22,0]],[4.7,mother,'Dneska. Slyšela jsem ji až na mez.',['gate-2',2.12,5.5,5.9],{sign:'afar',at:1.25,hold:1.1}]],end:8.9,view:who=>who===me?overHer():overHim()},
  {...talk([me,'Slíbil jsem jí Vánoce.',.4,['gate-2',5.52,7.3,4.5]],[mother,'Spíš rozkvete ta kytka v okně. A ta ještě nikdy nekvetla.',.5,['gate-2',7.32,11.72,2.2]],[mother,'Knihu tu nechte. Ale jestli ji necháte čekat zbytečně, už sem nechoďte.',.8,['gate-2',11.87,16.8,4],{sign:'stop',at:3.5,hold:.7}]),view:gateView},
  // She steps aside and he goes on, past the lit window.
  {end:2.7,view:aside,act(dt,t){aways(lady,t)},finish(){lady.stroll(null)}},
  {end:11.5,cut:'out',skip:'Přeskočit závěr',begin(){lady.stand(...besideGate,1.5)},
   walk(dt,delta){
    const t=play.time,q=t<4.2?[.1+.1*sin(t),-1.95+1.05*t]:way1(.2+.98*(t-4.2)),x=lerp(pos.x,q[0],1-Math.exp(-dt*6)),z=lerp(pos.z,q[1],1-Math.exp(-dt*6))
    delta.set(x-pos.x,0,z-pos.z);pos.x=x;pos.z=z},
   act(){singing(play.time>3.4)},view:(who,t)=>t<4?shot([3.3,1.5,4.9],[.2,1.15,-.6],0,1.2):shot([-3.6,1.75+.05*t,-1.6-.12*t],[lerp(-2.45,at.window[0],smoothstep(t,4,9)),1.4,at.window[1]],0,1.15),
   finish(){singing(false);done.add('branka');store();lady.away();
    // Whoever chopped the wood sees one more picture, see `found` in borkov-joy.js.
    if(scenes.branka.at(-1)===this)ended()}}
 ]
 spots.push({near:()=>done.has('slib')&&!done.has('branka')&&!indoors&&close(...gateAt,2.6),prompt:()=>'Promluvit s hospodyní',act(){play.begin('branka')}})

 // The dog's hint and the first words at the gate.
 let speed=0
 const api={
  room,girl,dog:pozor,shelf,d,voice,enter,leave,volume:tome,lady,load,almanac,
  get inside(){return indoors},get wary(){return !indoors&&(d.state==='rush'||d.state==='guard')},get dusk(){return done.has('slib')},
  // Her mother goes back to the gate, or away once they have talked.
  waiting(){done.has('branka')?lady.away():lady.stand(...gateAt,PI)},
  get away(){return away},
  // Verunka sings until she calls her dog, and again when he leaves.
  get tune(){return scenes.branka.includes(play.step)?null:indoors?'parlour':done.has('okno')?'yard':null},
  passable:room.passable,camera:(yaw,pitch,view)=>room.camera(pos,cam,yaw,pitch,view),
  openCase(){shelf.look();audio.voices?.say('books',10.7,14.2,1.2)},
  // The spring plays in the same yard and room.
  stage:{view,views,standing,sitting,sits,facing,caseDown,caseUp,put,run,turnTo,bark,stand,toHer,gateAt,kept,sill,room,girl,voice,pozor,twitter,tsooee},
  hint(){
   if(!done.has('pes'))return gate?'Projdi dvorkem k oknu. Pomalu.':'Někdo zpívá. Jdi za hlasem.'
   if(!done.has('okno'))return 'Nahlédni do okna.'
   if(!done.has('slib'))return 'Dveře do světnice jsou otevřené.'
   if(!done.has('branka'))return indoors?'Venku se stmívá.':'V brance někdo stojí.'
   return 'Podzim se chystá.'
  },
  // A look back from the spring: dusk in the yard, and the parlour is open. She
  // has her book, the ribbon and nothing that came later.
  visit(){gate=true;done.has('okno')&&singing(false);dusk();caseUp();return [at.door[0]-.3,at.door[1]+1,look(at.door,gateAt)]},
  back(){enter('sero');room.season('leto');lay();caseUp();girl.hold('rest',false);girl.watch(null);play.land(-.35,.45,look([-.35,.45],[-1.6,1.6]));pos.y=level},
  rest(){if(book)book.visible=false;caseUp()},
  // Where the player stands after a reload.
  resume(){
   if(done.has('slib')){light.set('soumrak');dusk();return [at.door[0]-.3,at.door[1]+1,look(at.door,gateAt)]}
   return done.has('okno')?[1.2,-10.2,look([1.2,-10.2],at.door)]:done.has('pes')?[-1.2,-8.6,look([-1.2,-8.6],at.window)]:[...way1(-11.6),PI/2]
  },
  update(dt,moved){
   speed=speed*.6+.4*(dt>0?moved/dt:0)
   if(!indoors&&!done.has('pes')&&!play.step)singing(true)
   if(!gate&&!play.busy&&close(0,1,2)){gate=true;tell(me,'Tuhle znám. Ale takhle jsem ji ještě neslyšel.',['lines-sebestian',0,3.6,-.9]);refresh()}
   if(!indoors&&!done.has('pes'))guard(dt,speed)
   paws.hidden=indoors||play.busy||d.state!=='guard'
   if(done.has('slib')&&!done.has('branka')&&!indoors&&!play.busy&&close(...gateAt,1.75))play.begin('branka')
  },
  show(on){if(!on)paws.hidden=true}
 }
 return api
}
