// Chapter V, winter: a book and a certificate have come from Prague, but whoever
// promised to come before Christmas does not. Verunka rings her bell and calls the
// neighbours from the road herself, they sit down at a heap of feathers and she
// reads the storm on the lake to them. In the morning Havelka brings milk. The stage, the bed and the eyes are those of
// borkov-autumn.js, whoever comes is in borkov-guests.js.
// The storm is retold after Mark 4, 35-41, the man on the other shore after Mark 5, 1-20. That she read to women and girls who
// came to her is in the source, the names, the talks and the feathers are ours.
import * as T from 'three'
import {choice} from './summer-choice.js'
import {guests,traces,names,places,cap} from './borkov-guests.js'
import {memories,talk} from './borkov-summer.js'
import {road} from './borkov-ground.js'
import {at} from './pastouska.js'
import {masonry} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'
import {touch as spotOn} from './borkov-palms.js'
import {hands} from './summer-hands.js'
import {certificate} from './borkov-keepsakes.js'

const {sin,cos,min,max,abs,PI,hypot,tan,sign}=Math,{smoothstep,lerp,damp,clamp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná'
export const order=['zima','kroky','rezka','tonca','barusa','fanynka','havelka','pozvani','beseda','cetba','mleko','slova']
export const invited=['rezka','tonca','barusa','fanynka','havelka']
// What they say and what she can answer: how she feels or what has occurred to
// her. Both ways work, everybody only takes them differently. Each line has its recording.
const talks={
 rezka:{says:['Nemám čas! Doma na mě čeká pytel peří.',['invite-rezka',0,2.95,-2]],feel:['Chybíte mi, teto.',['invite-rezka',3.18,4.72,7.5]],felt:['I ty mně. Ale co s tím peřím?',['invite-rezka',4.88,7.83,3]],idea:['A co kdybyste ho přinesla sem?',['invite-rezka',7.93,10.25,3.8]],taken:['Peří? K tobě?',['invite-rezka',10.27,12.03,2.2]],last:['Vezměte ho s sebou. Vy máte ruce, já mám oči.',['invite-rezka',12.05,15.55,4.3]]},
 tonca:{says:['Já… jdu k muzice. Nezlob se.',['invite-tonca',.02,3.32,9]],feel:['Je mi smutno.',['invite-tonca',3.42,4.6,5.3]],felt:['Mně taky. Můžu na chvilku?',['invite-tonca',4.7,7.1,9.5]],idea:['Přijď mi potom povědět, co hráli.',['invite-tonca',7.13,9.28,2.9]],taken:['Tobě ráda. Nikdo jiný neposlouchá.',['invite-tonca',9.3,12,7]]},
 barusa:{says:['Neznám písmenka, děvenko. Na co bych tam lezla.',['invite-barusa',.08,3.74,2.9]],feel:['Nechci číst sama.',['invite-barusa',3.78,5.25,6.2]],felt:['Sama? To znám. Udělej mi místo.',['invite-barusa',5.36,8.42,-1.8]],idea:['Já je znám za vás. Vy znáte všechno, co v knížkách není.',['invite-barusa',8.45,12.58,4.2]],taken:['To se teda podívám.',['invite-barusa',12.6,14.5,2.5]]},
 fanynka:{says:['A budou tam obrázky?',['invite-fanynka',.02,1.88,1.2]],feel:['Nevím. Ale budeš tam ty.',['invite-fanynka',1.95,4.44,3.8]],felt:['Tak to jdu!',['invite-fanynka',4.46,5.52,-2.6]],idea:['Když ne, tak si je vymyslíme.',['invite-fanynka',5.54,7.9,6.4]],taken:['Já umím psa!',['invite-fanynka',7.97,9.5,-1.9]]},
 havelka:{says:['Knížky? Ty krávu nenahradí.',['invite-havelka',.03,3,1.5]],feel:['Chybí nám Stračena.',['invite-havelka',3.1,4.7,8.5]],felt:['Jí vy taky. Pořád kouká k vám.',['invite-havelka',4.88,7.66,6.7]],idea:['Přijďte se podívat, co za ni maminka koupila.',['invite-havelka',7.7,10.48,3.3]],taken:['Jen na skok.',['invite-havelka',10.51,11.85,.4]]}
}
// The storm: what she tells before a line (`before`), which ways of reading suit
// the line, what the faces say, why another way did not work and what the
// listeners ask afterwards (`echo`). "Počkat" reads quietly and leaves a silence.
const ways=[['Nahlas','jako vítr'],['Potichu','skoro šeptem'],['Počkat','přečíst a chvíli mlčet']]
const storm=[
 {before:talk([ve,'Byl večer a Pán Ježíš řekl: „Přeplavme se na druhý břeh.“',.3,['storm-story',14.82,19.3,3.8]],[ve,'Rybáři odrazili. Znali to jezero od malička. Ale takovou noc ještě nezažili.',.3,['storm-story',19.64,25.6,3.8]]),
  text:'Zvedl se vítr a vlny házely lodičkou sem a tam.',aloud:['storm-loud',0,4.15,3.4],softly:['storm-quiet',.16,4.3,7],way:[0],
  hint:'Rézce a Baruše klesá hlava. Potřebují ten vítr slyšet.',dull:[,'Takhle potichu ten vítr nikdo neslyšel.','Ticho? Vždyť tam má hučet vítr.'],
  echo:talk([names.fanynka,'Mami, ono to s námi houpe!',.5,['storm-story',25.72,28.26,-3.8]])},
 {before:talk([ve,'Voda se valila přes okraj. Vylévali ji rukama a nestačili to.',.3,['storm-story',28.3,32.88,2.2]]),
  text:'A Ježíš vzadu na polštáři spal.',aloud:['storm-loud',4.24,6.87,2.8],softly:['storm-quiet',4.58,7.15,8],way:[1,2],
  hint:'Fanynka skoro nedýchá. Nikdo ho nechce vzbudit.',dull:['Takhle nahlas by se přece vzbudil.'],
  echo:talk([names.havelka,'Spal? V takové bouřce?',.1,['storm-story',32.95,35.6,3.4]],[names.rezka,'Pst, Havelko. Ať slyšíme, co bude.',.5,['storm-story',35.65,38.6,2.5]])},
 {before:talk([ve,'Vzbudili ho: „Mistře, vždyť zahyneme!“',.3,['storm-loud',6.93,10.05,3.2]]),
  text:'On vstal…',aloud:['storm-loud',10.12,11.19,3.2],softly:['storm-quiet',10.8,11.85,2.2],way:[2],
  hint:'Všichni vzhlédli. Co udělá?',dull:['Moc rychle. Nikdo se nestihl bát.','Skoro. Jen jim nech chvilku, ať se bojí.'],
  echo:talk([names.tonca,'A co udělal?',.3,['storm-story',38.66,39.9,6.8]])},
 {text:'…a řekl větru: „Mlč!“',aloud:['storm-loud',11.22,13.05,2.6],softly:['storm-quiet',11.94,13.9,3],way:[0],
  hint:'Bouře pořád hučí. Musí být slyšet i přes ni.',dull:[,'Takhle potichu by ho vítr neposlechl.','Vítr na nic nečeká. Na ten se musí zvolat.']},
 {text:'A bylo ticho.',aloud:['storm-loud',13.14,14.4,5],softly:['storm-quiet',14.07,15.35,11.5],way:[1,2],
  hint:'Nikdo se ani nepohne.',dull:['Ticho se nahlas ukázat nedá.']}
]
const voiceOf=(part,way)=>storm[part][way?'softly':'aloud']

export function winter(stage){
 const {play,summer,yard,touch,audio,done,save,ended,havelka,voice,room,girl,dog,sight,view,eye,window1,seenOut,hint,settle}=stage
 const {scene,cam,scenes,tell}=play,bz=inside.bed[1],crowd=guests(play,havelka),left=traces(room.root),{all}=crowd
 const ask=choice(touch,'Verunka')
 const reader=new V(eye.x,eye.y-.1,eye.z),window2=new V(at.window[0]+.1,1.35,at.window[1]+.2)
 // Steps in the snow and boots knocked clean on the threshold.
 const stamp=(x,z,k=1)=>audio.contact({x,y:0,z},0,k,0,.6,z>0?'steps-wood':'steps-snow')

 // ---- Snow on the window, the certificate from Prague goes over the bed.
 const plant=[inside.window[0]+.05,1.42,2.46],paper=certificate(),wall=[-2.965,1.5,1.2];paper.position.set(...wall);paper.rotation.y=PI/2;room.root.add(paper);girl.leaf(paper,.125,.16,.001,false)
 const nail=(...at)=>{paper.position.set(...at)}
 const sealed=talk([ve,'Mami, je to i s razítkem!',.2,['certificate',5.02,7.72,2.6]],[ve,'„Rod Pilných, členové Dědictví svatého Jana.“',.9,['certificate',7.78,11.45,4.5]])
 const opening=()=>[
  {...talk([narrator,'Napadl sníh. Z fary přišla kniha z Prahy a s ní listina.',1.2,['certificate',0,5,1.3]]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){stage.year='zima';stage.enter('zima');stage.sit('pec','latani');stage.book('zavrena')},
   view:()=>view([plant[0]-.12+.05*play.time,1.36,1.42-.03*play.time],plant,0,1.15)},
  // Only through her eyes: from outside the sheet hid her and bent her hands.
  {...sealed,begin(){stage.book('');girl.hold('book');paper.visible=true;nail(-1.9,.95,bz);paper.lookAt(eye)},
   act(){paper.lookAt(eye)},// A wide screen looks lower, so that the seal stays above the subtitle.
   view:()=>cam.aspect>1?sight(-1.9,.845,bz,-.03):sight(-1.9,.95,bz,-.1)},
  {...talk([mother,'Tak vidíš. A tys říkala, že nemáme po kom dědit.',.7,['certificate',11.46,15.75,1.6]]),view:()=>stage.toMother(1.2),finish(){hung()}},
  {end:3.2,cut:'in',begin(){girl.hold('rest');stage.book('zavrena')},view:()=>view([-1.45,1.42,.95],[-2.9,1.42,1.42],.02*play.time,1.2)},
  {end:.5,cut:'out',view:()=>view([-1.45,1.42,.95],[-2.9,1.42,1.42],.064,1.2),finish(){save('zima')}},
  ...steps()
 ]
 // On its nail, from now to the end of the chapter.
 function hung(){nail(...wall);paper.rotation.set(0,PI/2,0);paper.visible=true}
 // ---- The evening before Christmas. The circle shines in the calendar, there
 // are steps in the snow and a lantern that belongs to somebody else.
 const almanac=summer.almanac,page=[-1.9,.845,bz];let shut=false,put=0
 const dated=()=>{girl.hold('book',false);almanac.show([page[0],level+page[1],page[2]]);almanac.draw(1);almanac.shut(0);shut=false;put=0}
 // The hole her breath melts into the ice, 0 to 1.
 const melt=f=>{const g=yard.home.glass.uniforms;g.hole.value=.17*f;g.spot.value.set(.755,.74)}
 const stranger=play.man('Cizí člověk',{vest:0x2c2a2c,hair:0x3a3028,trousers:0x2b2828,beard:0x4a3c30});stranger.away()
 const lantern=new T.Group();lantern.visible=false;scene.add(lantern)
 {
  const skull=stranger.root.getObjectByName('head').parent,h=masonry(),brim=new T.Group();stranger.root.getObjectByName('cap').visible=false
  h.turned('plaster',0x26211e,0,.2,-.008,[[0,.15],[.075,.145],[.1,.12],[.112,.02],[.2,.004],[.262,.014],[.264,.006],[.2,-.008],[.108,-.012]],30);h.build(brim,false);skull.add(brim)
  const k=masonry();k.box('stone',0x39342e,0,-.2,0,.11,.014,.11);k.box('stone',0x39342e,0,-.05,0,.12,.014,.12);k.turned('stone',0x39342e,0,-.045,0,[[.05,0],[.016,.03],[0,.032]],12)
  for(const a of [-1,1])for(const b of [-1,1])k.stick('stone',0x39342e,[a*.05,-.2,b*.05],[a*.05,-.05,b*.05],.004);k.build(lantern,false)
  const glass=new T.Mesh(new T.BoxGeometry(.082,.13,.082),new T.MeshBasicMaterial({color:new T.Color(2.4,1.35,.5)}));glass.position.y=-.125;lantern.add(glass)
  // The yard has no lamp of its own, so its light is only painted.
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#ffcf86');g.addColorStop(.25,'#ff9d4470');g.addColorStop(1,'#ff8a3000');x.fillStyle=g;x.fillRect(0,0,64,64)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const halo=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));halo.scale.setScalar(1.5);halo.position.y=-.12;lantern.add(halo)
  const pool=new T.Mesh(new T.PlaneGeometry(4.4,4.4).rotateX(-PI/2),new T.MeshBasicMaterial({map,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));pool.name='pool';lantern.add(pool)
 }
 // Cool breath diffuses faster than the lamp glow.
 const puff=document.createElement('canvas');puff.width=puff.height=32
 const ctx=puff.getContext('2d'),fade=ctx.createRadialGradient(16,16,0,16,16,16)
 fade.addColorStop(0,'white');fade.addColorStop(1,'#ffffff00')
 ctx.fillStyle=fade;ctx.fillRect(0,0,32,32)
 const vapor=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(puff),transparent:true,depthWrite:false,color:0xe9f7ff}))
 vapor.visible=false;yard.root.add(vapor)
 let breathTime=0
 function exhale(dt,yaw,height){
  breathTime+=dt
  const f=min(1,(breathTime%3.1)/1.34)
  vapor.visible=f<1
  vapor.position.set(x+sin(yaw)*(.17+.24*f),height+.16*f,z+cos(yaw)*(.17+.24*f))
  vapor.scale.setScalar(.23+.56*f);vapor.material.opacity=.28*sin(PI*f)
 }
 const twoSteps=1.12,paceOf=x=>.55+.75*smoothstep(abs(x+.3),.3,1.9)
 function passing(dt){
  melt(1-.24*smoothstep(gone,1,14))
  const before=gone;gone+=paceOf(x)*dt;x+=paceOf(x)*dt;z=lane(x);const on=x<9,yaw=PI/2+.55*(1-smoothstep(abs(x+.6),.5,2.2))
  if(!on){stranger.away();vapor.visible=lantern.visible=false;return}
  exhale(dt,yaw,1.56)
  // The lantern swings once with every two steps, the other arm hangs loose.
  const turn=gone*2*PI/twoSteps
  stranger.stand(x,z,yaw);stranger.stroll(gone);const grip=side(stranger,.3,.9+.014*cos(2*turn),.16+.035*cos(turn))
  stranger.work({hands:[null,grip],at:null,only:'arms',walks:true})
  lantern.visible=true;lantern.position.copy(grip);lantern.rotation.set(0,yaw,0);lantern.rotateX(-.13*cos(turn-.5));const pool=lantern.getObjectByName('pool')
  const flicker=.88+.07*sin(gone*17)+.05*sin(gone*31)
  pool.material.opacity=.74*flicker
  pool.material.color.setRGB(1,.78,.54)
  // On the snow it stays flat below the lantern.
  pool.quaternion.copy(lantern.quaternion).invert();pool.position.set(0,.035-grip.y,0).applyQuaternion(pool.quaternion)
  // The boot lands ahead of him, the right one first in every turn.
  const step=floor(2*gone/twoSteps)
  if(step!==floor(2*before/twoSteps)){
   const foot=step%2?1:-1
   yard.footprint(x+.3*sin(yaw),z+.3*cos(yaw),yaw,foot);audio.contact({x:0,y:0,z:0},0,foot,0,.6/(1+(x/4)**2),'steps-snow')
  }
 }
 const lane1=()=>seenOut(clamp(x,-5.5,6)*.86,.6,.55)
 // Paint only where the finger hits the actual pane, even while leaning.
 const pane=yard.home.glass,mask=document.createElement('canvas'),pen=mask.getContext('2d')
 mask.width=mask.height=256
 const wiped=new T.CanvasTexture(mask),ray=new T.Raycaster(),cursor=new T.Vector2()
 let finger=null,wiping=false,lastUV=null,breath=0
 function wipe(e){
  if(!wiping||e.pointerId!==finger)return
  const r=stage.area.getBoundingClientRect()
  cursor.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
  ray.setFromCamera(cursor,cam)
  const uv=ray.intersectObject(pane,false)[0]?.uv
  if(!uv){lastUV=null;return}
  uv.set(1-uv.x,1-uv.y).multiplyScalar(mask.width)
  pen.lineWidth=28;pen.lineCap='round';pen.beginPath();pen.moveTo(...(lastUV??uv).toArray());pen.lineTo(uv.x,uv.y);pen.stroke()
  lastUV=uv;wiped.needsUpdate=true
 }
 stage.area.addEventListener('pointerdown',e=>{
  if(!wiping)return
  stage.area.setPointerCapture(e.pointerId);finger=e.pointerId;lastUV=null;wipe(e)
 })
 stage.area.addEventListener('pointermove',wipe)
 stage.area.addEventListener('lostpointercapture',()=>{finger=null})
 function cloth(on){
  wiping=on;finger=null;stage.reach(on);hint(on?'Otři sklo prstem nebo myší.':'')
  if(!on)return
  pen.clearRect(0,0,256,256);wiped.needsUpdate=true
  pane.uniforms.wipe.value=wiped;pane.uniforms.wiping.value=1
 }

 const steps=()=>[
  {end:4,cut:'in',silent:true,begin(){stage.enter('podvecer');stage.sit('pec','latani');stage.quiet=true;dated()},view:()=>{const m=almanac.middle();sight(m.x,m.y-level,m.z,.05+.018*play.time)}},
  // Somebody walks in the snow outside.
  {end:3.6,silent:true,begin(){gone=0;stage.astray=true},act(dt,t){if(t>.9&&floor(t/.62)!==floor((t-dt)/.62))audio.contact({x:0,y:0,z:0},0,floor(t/.62)%2?1:-1,0,.16+.05*t,'steps-snow');if(t>1.4)girl.watch(target.set(-1.4,level+1.4,2.6))},view:()=>stage.toHer()},
  // The ribbon from the fair goes into the book.
  {end:1.7+stage.shelving,begin(){almanac.show(null);stage.book('otevrena');girl.hold('work');girl.point([-1.965,.932,bz+.03]);girl.grip(1,'leaf');stage.mark();audio.packSound('page')},act(dt,t){stage.shelve(dt,t,1.7)},finish:stage.shelved,view:()=>view([-1.2,1.26,.92],[-1.97,.78,1.66],.01*play.time,1.3)},
  {end:.5,cut:'out',view:()=>sight(-1.42,1.42,2.6,.12*play.time),finish(){stage.astray=false;stage.outside('podvecer');x=-7.6;gone=0;breath=0;melt(0)}},
  {end:Infinity,mouse:true,cut:'in',visible(v){if(breath)stage.reach(v)},get offer(){return breath?'':'Dýchnout na sklo'},press(){if(!breath){breath=.001;voice.breathe(1);cloth(true)}},act(dt){if(breath){breath+=dt;melt(smoothstep(breath,0,1.6));if(breath>=3.2)play.next()}},view:()=>seenOut(-3.4,.6,.55)},
  {end:21,mouse:true,visible(v){stage.reach(v)},skip:'Přeskočit',lines:[[1.6,ve,'Mami, někdo jde!',['steps',.03,1.6,4.4]]],live(){return play.time>1.6&&play.time<3.6?this.lines[0]:undefined},act(dt){passing(dt);if(play.time>1.8&&play.time-dt<=1.8)hint('')},finish(){cloth(false)},view:lane1},
  {end:.5,cut:'out',view:lane1,finish(){pane.uniforms.wiping.value=0;stranger.stroll(null);stranger.work(null);stranger.away();vapor.visible=lantern.visible=false;stage.enter('podvecer');stage.sit('stolicka','klid');dated()}},
  {...talk([ve,'To nebyl on.',.5,['steps',2.12,3.4,8]],[mother,'Nebyl.',.7,['steps',3.6,4.75,8.5]],[ve,'Říkal, že by dal vědět.',.9,['steps',4.98,6.75,9.5]]),cut:'in',view:who=>who===mother?stage.toMother():stage.toHer()},
  // She strokes her hand and goes for wood.
  {end:.5,cut:'out',view:()=>stage.toHer(),finish(){stage.sit('postel','ruka')}},
  {end:3,cut:'inout',view:()=>stage.side(),finish(){audio.gateSound?.(false);save('kroky');lonely()}}
 ]
 scenes.zima=opening();scenes.kroky=steps()
 const alone=()=>done.has('kroky')&&!done.has('pozvani')
 function lonely(){stage.enter('podvecer');stage.sit('pec');stage.alone();dated();settle(-1.25,-.42)}
 // Both hands fold the calendar: the left one keeps its half, the right one takes
 // the other leaf by its edge, turns it over and presses it down. Then it goes to
 // the blanket at her right, out of the way of the book. Over her legs the
 // blanket slopes, so it lies beyond them, where it is flat. The way there goes
 // over the thigh first and down behind it.
 const beside=[-1.89,.526,bz+.41]
 const edge=[new V(),new V(),new V()]
 const folding=()=>{
  const [p,a,b]=edge,e=almanac.turning.matrixWorld;almanac.turning.updateWorldMatrix(true,false)
  a.setFromMatrixColumn(e,0).normalize();b.setFromMatrixColumn(e,1).normalize();p.setFromMatrixColumn(e,2).normalize()
  const u=p.clone();p.setFromMatrixPosition(e).addScaledVector(a,.104).addScaledVector(b,-.003).addScaledVector(u,.035)
  return {shape:'card',at:p,along:a.multiplyScalar(-.8).addScaledVector(u,-.55),back:b.negate(),touch:spotOn.leaf}
 }
 const fold=(f,drop)=>{
  const at=[lerp(page[0],beside[0],drop),lerp(page[1],beside[1],drop*drop),lerp(page[2],beside[2],drop)];put=drop
  almanac.shut(f);almanac.show([at[0],level+at[1],at[2]],.95*(1-drop));almanac.root.rotation.y-=.1*drop;return at
 }
 const calm=new V(),calmed=new V()
 const shutting=()=>({end:3.1,silent:true,
  begin(){girl.hold('work');girl.grip(1,'leaf');girl.grip(0,folding,.4);audio.packSound('page')},
  act(dt,t){
   const f=smoothstep(t,.4,1.5),drop=smoothstep(t,1.7,2.7),at=s=>t>=s&&t-dt<s
   const [x,y,z]=fold(f,drop)
   girl.point([x-.02,y+.075-.02*drop,z-.05])
   if(at(1.08))girl.grip(0,null,.45);if(at(2.65))girl.hold('rest')
  },
  // She leans over to put it down and sits up again. Her head stays calm
  // meanwhile, going along it would swing the picture there and back.
  view(){
   const f=smoothstep(play.time,1.6,2.9);sight(lerp(page[0],beside[0]+.2,.4*f),lerp(page[1],beside[1],.4*f),lerp(page[2]-.03,beside[2],.4*f),.06)
   calm.copy(cam.position);if(play.time<1.6)calmed.copy(calm)
   cam.position.copy(calmed).lerp(calm,.12);cam.lookAt(calm.set(lerp(page[0],beside[0]+.2,.4*f),level+lerp(page[1],beside[1],.4*f),lerp(page[2]-.03,beside[2],.4*f)))
  },
  // Skipping leaves it closed as well.
  finish(){shut=true;fold(1,1);girl.hold('rest')}
 })
 // She does take the book, only alone it is no fun. The calendar makes room first.
 let tried=false
 const unshared=()=>[
  stage.fetching(),
  {end:2.4,silent:true,begin(){stage.book('otevrena');girl.hold('book');audio.packSound('page')},view:()=>sight(-1.9,.845,bz,.05*smoothstep(play.time,0,2))},
  {...talk([ve,'Nechci číst sama.',.7,['invite-barusa',3.78,5.25,6.2]]),begin(){stage.astray=true;girl.watch(target.set(-1.6,level+1.33,1.6))},view:()=>stage.toHer(),finish(){stage.astray=false;girl.watch(null)}},
  stage.fetching(true),
  {end:.1,view:()=>sight(-1.7,1.05,1.7),finish(){tried=true;settle(-1.62,-.02)}}
 ]
 scenes.zavrit=[{...shutting(),finish(){shut=true;fold(1,1);girl.hold('rest');settle(-1.62,-.34)}}]

 // ---- Five neighbours on the road, round and round. E rings the bell, then she
 // says how she feels or what has occurred to her.
 let id=null,phase='',t=0,x=0,z=0,way=1,gone=0,queue=[],line=null,lead=0
 const gate=[.02,.5],pace={rezka:1.45,tonca:1.35,barusa:.8,fanynka:1.5,havelka:1.05},tall={rezka:1.52,tonca:1.32,barusa:1.36,fanynka:.95,havelka:1.6}
 const lane=q=>road(q)-.55
 // The next one comes from where the last one went, so that the view need not jump.
 let last=0,atGate=false
 function coming(next){
  id=next;phase='walk';t=0;gone=0;atGate=false;way=last?-last:['rezka','barusa','fanynka'].includes(id)?-1:1;x=-way*(id==='barusa'?5.2:7.6);z=lane(x);line=null;lead=0
  for(const o of invited)if(o!==id)all[o].away()
 }
 function says(who,[text,voice],then,rest=.3){line={who,text,voice,end:voice[2]-voice[1]+rest,then};t=0;phase='line'}
 function offer(){
  phase='ask';t=0;const q=talks[id],flip=invited.indexOf(id)%2,leave=()=>{phase='leave';t=0;save(id);portraits()}
  ask.ask(`${names[id]}: „${q.says[0]}“`,flip?[q.idea[0],q.feel[0]]:[q.feel[0],q.idea[0]],i=>{
   ask.hide();const heart=i===(flip?1:0)
   says(ve,heart?q.feel:q.idea,()=>says(names[id],heart?q.felt:q.taken,()=>q.last?says(ve,q.last,leave,.4):leave(),.5),.2)
  },false)
 }
 const misses={},visitors=document.createElement('div')
 visitors.id='visitors';visitors.hidden=true;visitors.setAttribute('aria-label','Pozvaní sousedé');document.body.append(visitors)
 function portraits(){
  visitors.innerHTML=invited.filter(key=>done.has(key)).map(key=>{
   const [cloth,hair]=({rezka:['#976039','#612f1c'],tonca:['#893344','#462c22'],barusa:['#565365','#d7cabc'],fanynka:['#4c715f','#bd7333'],havelka:['#444139','#655044']})[key]
   const man=key==='havelka',child=key==='tonca'||key==='fanynka'
   return `<svg role="img" aria-label="${names[key]}" viewBox="0 0 52 52"><title>${names[key]}</title>
    <circle cx="26" cy="26" r="24" fill="#ecd7ad" stroke="#674023" stroke-width="2"/>
    <path d="M10 41 Q6 11 26 7 Q46 11 42 41 Q26 55 10 41" fill="${cloth}"/>
    <ellipse cx="26" cy="26" rx="${child?13:12}" ry="${child?12:15}" fill="#f3bf8a"/>
    <path d="M13 25 Q10 9 26 10 Q41 9 39 24 Q28 20 24 15 Q20 23 13 25" fill="${hair}"/>
    ${man?'<path fill="#38281b" d="M6 20 L14 16 L16 6 H36 L38 16 L46 20Z M17 33 Q26 25 35 33 L26 32Z"/>':''}
    <path d="M21 25v1m10-1v1" stroke="#362419" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 33q4 4 8 0" fill="none" stroke="#a2553d" stroke-width="1.5"/>
    <circle cx="26" cy="26" r="22.5" fill="none" stroke="#ffdf92" stroke-width="2"/></svg>`
  }).join('')
 }
 let grasp=0
 play.extras.push(()=>{if(grasp>0)room.pullCord(cordGrip.contact,grasp)})
 const cordGrip={contact:new V(),shape:'quill',touch:spotOn.quill,at:new V(),along:new V(1,.3,0),back:new V(0,0,-1)}
 // The cord hangs straight, her fingers draw it a little closer to her.
 function reachBell(){
  girl.hold('work');girl.watch(target.set(-1.6,level+1.36,1.6))
  cordGrip.at.set(-1.71,level+1.17,1.635);girl.grip(1,cordGrip,.32)
  girl.point([-2.03,.76,bz+.08],[-1.75,1.17,1.645])
 }
 function pullBell(dt,time){
  const f=smoothstep(time,.32,.55)*(1-smoothstep(time,.55,.72))
  room.tug(f);grasp=smoothstep(time,.16,.38)*(1-smoothstep(time,.55,.72))
  if(!grasp)room.pullCord(null,0)
  if(time>=.55&&time-dt<.55){room.ring();voice.ring('cord',1,-.3)}
  cordGrip.at.y=level+1.17-.086*f
  if(time>=.55)girl.grip(1,null,.32)
  const back=smoothstep(time,.56,1.07)
  girl.point([-2.03,.76,bz+.08],[lerp(-1.75,-2.05,back),lerp(1.17-.086*f,.76,back),1.645])
 }
 function releaseBell(){grasp=0;room.pullCord(null,0);room.tug(0);girl.hold('rest');girl.watch(null)}
 // The last picture is kept before the place changes, or the sky would flash.
 function ring(){play.melt?.keep();phase='pull';t=0;vapor.visible=false;stage.enter('zima');reachBell()}
 const step={
  mouse:true,end:Infinity,
  get offer(){return phase==='walk'&&abs(x)<7.2?'Zazvonit':phase==='line'?'Přeskočit':''},get skip(){return 'Počkej, někdo jde…'},
  press(){if(phase==='walk'&&abs(x)<7.2)ring();else if(phase==='line'){audio.voices?.stop();t=line.end}},
  live:()=>phase==='line'?[0,line.who,line.text,line.voice]:undefined,
  begin(){portraits();visitors.hidden=false;queue=invited.filter(o=>!done.has(o));last=0;coming(queue.shift())},
  visible(v){ask.visible(v);visitors.hidden=!v},
  finish(){visitors.hidden=true;vapor.visible=false;ask.hide();crowd.out()},
  act(dt){
   t+=dt;let speed=0,yaw=way*PI/2
   if(phase==='pull'){
    pullBell(dt,t)
    if(t<1.12)return
    play.melt?.keep();releaseBell();stage.outside('zima');phase='turn';t=0
   }
   if(phase==='walk'||phase==='leave'){
    speed=pace[id]*(phase==='leave'?1.15*smoothstep(t,.1,.7):max(.55,1-.16*(misses[id]??0)));x+=way*speed*dt
    const goal=lane(x);z=phase==='leave'?damp(z,goal,1.3,dt):goal
    yaw=way*PI/2-(phase==='leave'?.7*way*smoothstep(z-goal,-.2,-2.4)*-1:0)*-1
    // Whoever has gone by without an answer comes again after the others.
    if(phase==='walk'&&way*x>7.8){misses[id]=(misses[id]??0)+1;queue.push(id);return onward()}
    if(phase==='leave'&&(way*x>5.6||t>5))return onward()
   }else if(phase==='turn'){
    // Hears the bell, looks round and comes to the gate.
    const d=hypot(gate[0]-x,gate[1]-z);speed=d>.06?min(pace[id]*1.1,2.2*d+.2)*smoothstep(t,.5,1):0
    yaw=t<.5?way*PI/2:Math.atan2(gate[0]-x,gate[1]-z);if(d>.001){x+=(gate[0]-x)/d*speed*dt;z+=(gate[1]-z)/d*speed*dt}
    if(d<=.08)says(names[id],talks[id].says,offer)
   }else{yaw=Math.atan2(window2.x-x,window2.z-z);if(phase==='line'&&t>line.end){const f=line.then;f();return}}
   gone+=speed*dt;lead+=angle(yaw-lead)*(1-Math.exp(-dt*6))
   exhale(dt,lead,id==='fanynka'?1.04:id==='tonca'?1.39:1.55)
   crowd.walk(id,x,z,phase==='walk'?yaw:lead,gone,speed);if(phase==='walk')lead=yaw
   const step=crowd.pace[id],n=floor(gone/step);if(speed&&n!==floor((gone-speed*dt)/step)){yard.footprint(x,z,lead,n%2?-1:1);stamp(-2.4,-6,n%2?-1:1)}
   const a=all[id],eyes=window2
   const response=phase==='turn'?sin(PI*min(1,t/.68)):0
   if(id==='fanynka')a.root.position.y+=.045*response
   if(id==='tonca')a.root.rotation.z=.13*response
   if(id==='barusa')a.root.rotation.x=.16*response
   if(id==='tonca'||id==='fanynka')a.gaze(phase==='walk'||phase==='leave'?null:eyes,1)
   else if(id==='havelka')a.work(speed?null:{hands:[side(a,-.16,.98+.4*response,.2),side(a,.16,.98,.2)],at:eyes,heed:.9,only:'arms'})
   else a.work(speed?{hands:[side(a,-.13,.96,.2),side(a,.13,.96,.2)],at:null,walks:true}:{hands:[side(a,-.1,1.0,.24),side(a,.1,1.0+(id==='rezka'?.32*response:0),.24)],at:eyes,heed:.8})
  },
  // Wide through the panes until somebody has come to the gate, then close. Both
  // shots keep their distance: a push that starts anew with every line is a jerk.
  view(){
   if(phase==='pull'){sight(-1.66,1.25,1.62,-.09);return}
   const small=id==='fanynka',h=small?1.42:tall[id]
   if(phase==='walk'||phase==='leave'){const approach=smoothstep(abs(x),2,7)
    pane.uniforms.frost.value=.55+.35*approach;pane.uniforms.edge.value=1-.56*approach
    seenOut(clamp(x,-6,6)*.86,.6,.45);return}
   if(phase==='turn'&&!atGate){atGate=t>=1.1&&hypot(gate[0]-x,gate[1]-z)<.9;if(!atGate){seenOut(clamp(x,-6,6)*.86,.6,.45);return}}
   play.shot(small?[-.3,1.72,-1.5]:[-.62,h+.1,-1.62],[gate[0]-.04,small?.84:h-.3,gate[1]],0,1.45)
  }
 }
 const {floor}=Math,angle=a=>Math.atan2(sin(a),cos(a)),hs=[new V(),new V()]
 function side(a,s,h,f){const r=a.root.rotation.y,o=hs[s<0?0:1];return o.set(a.root.position.x+s*cos(r)+f*sin(r),a.root.position.y+h*a.root.scale.y,a.root.position.z-s*sin(r)+f*cos(r))}
 function onward(){last=x<0?-1:1;if(queue.length)coming(queue.shift());else play.next()}
 const inviting=()=>[
  {...talk([ve,'Tak dobře. Když nikdo nejde, zazvoním já.',.3,['steps',7.5,10.6,3.1]]),begin(){girl.hold('rest')},view:()=>stage.toHer()},
  {end:1.6,begin:reachBell,act:pullBell,finish:releaseBell,view:()=>sight(-1.66,1.25,1.62,-.09)},
  {end:.45,cut:'out',view:()=>sight(-1.42,1.42,2.6,.12*play.time),finish(){almanac.show(null);stage.outside('zima')}},
  step,
  {end:1.6,cut:'out',view:()=>seenOut(.4-.1*play.time,-.4),finish(){save('pozvani')}}
 ]

 // ---- In the evening they come one after another and knock off the snow.
 const doorway=(h=1.38)=>sight(2.3,h,inside.door[1]+.02,cam.aspect>1?2.75:2.35)
 // They come in from the door, each at a pace of their own, and stop in front of
 // her. It begins and ends softly, nobody hops on the spot.
 const entry={rezka:[.72,1.15],fanynka:[.8,1.2],barusa:[.42,.5],tonca:[.72,1.25],havelka:[.55,.7]}
 function entering(ids,t,dt=0){
  for(const [i,o] of ids.entries()){
   const [way,speed]=entry[o],long=way/speed*1.35,f=min(1,max(0,t-.1-.25*i)/long),e=f*f*(3-2*f),step=crowd.pace[o],gone=way*e,before=way*(g=>g*g*(3-2*g))(min(1,max(0,t-dt-.1-.25*i)/long))
   const on=smoothstep(f,0,.16)*(1-smoothstep(f,.8,1))
   crowd.door(o,ids.length>1?(i?.36:-.2):0,2.2-.1*i+way*(1-e),gone,on)
   if(on&&floor(gone/step+.5)!==floor(before/step+.5))stamp(2.2,.9,floor(gone/step)%2?1:-1)
  }
 }
 function arrival(ids,line,{first=false,h}={}){
  const words=talk(line)
  return [{...words,lines:words.lines.map(([a,...r])=>[a+1.1,...r]),end:words.end+1.2,cut:'inout',skip:'Přeskočit',
   begin(){if(first){stage.enter('beseda');stage.sit('drani','peri');room.table.visible=false;stage.book('zavrena');crowd.heap(true);dog.root.visible=true}
    audio.gateSound?.(true);entering(ids,0)},
   act(dt,t){
    entering(ids,t,dt)
    for(const o of ids){const a=all[o]
     if(a.gaze)a.gaze(t>1?eye:null,1);else if(o!=='havelka')a.work({hands:[side(a,-.1,1,.24),side(a,.1,1,.24)],at:t>1?eye:null,heed:.8})}
   },view:()=>doorway(h),finish(){for(const o of ids)if(o!=='havelka')all[o].away()}}]
 }
 const together=(push=0)=>{const d=max(1.85,1.02/(tan(34.5*PI/180)*cam.aspect));sight(-1.45,1.04,-2.05,4.05-d+push)}
 const byDoor=(push=0)=>sight(all.havelka.root.position.x,1.44,all.havelka.root.position.z,hypot(all.havelka.root.position.x-eye.x,all.havelka.root.position.z-eye.z)-(cam.aspect>1?1.75:2.3)+push)
 const close=(who,push=0)=>{const x=places[who],h=who==='fanynka'?1.05:1.2,d=(who==='fanynka'?1.25:1.35)-push;sight(x,h,-2.2,hypot(x-eye.x,-2.2-eye.z)-d)}
 // Everybody at the table, Havelka by the door, bareheaded with the hat in his hand.
 const held=cap();held.visible=false;scene.add(held)
 const stood=[[2.42,.2],[2.0,-.02],[1.2,-.42],[2.3,.8]];let nearer=0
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
 // She asks herself the first time, the question with its buttons has the same words.
 const how=[0,ve,'',['games-verunka',10.18,11.75,5.5]]
 let wonders=false
 // Every part goes through before, ask, read (or dull and ask again) and echo.
 let part=0,at2=0,phase2='',ruled=new Set(),chosen=0,spokeFor=0,heard=null
 const enter=(phase,told)=>{phase2=phase;at2=0;heard=told??null}
 function opens(){
  tone(-1);hint('')
  if(part===1)crowd.feel('work')
  if(storm[part].before)enter('before',storm[part].before);else question()
 }
 function question(){
  tone(-1);enter('ask');wonders=!part&&!ruled.size
  if(part===0)crowd.feel('bored','rezka','barusa');if(part===1)crowd.feel('hug','fanynka')
  if(part===2)crowd.feel('listen','tonca','fanynka');if(part===3)crowd.feel('air');if(part===4)crowd.feel('listen')
  ask.ask(['Jak to Verunka přečte?',storm[part].text],ways,i=>{
   ask.hide();hint('');chosen=i;tone(i)
   const right=storm[part].way.includes(i),[,from,to]=voiceOf(part,i);spokeFor=to-from+.3
   enter(right?'read':'dull');if(right)ruled=new Set();else ruled.add(i)
  },true,ruled)
 }
 function onwards(){part++;if(part<storm.length)opens();else play.next()}
 // The silence after each line, longer where they wait for what comes.
 const after=[1.4,1.6,2.2,3.2,5.2],listener=id=>Object.keys(names).find(k=>names[k]===id)
 // The open pages in her hands, where her eyes follow the line, and the table.
 const seated2=new V(-1.45,level+1.12,-1.6),onPage=new V()
 const lines2=t=>{const p=stage.pages();return onPage.set(p.x,p.y+.02,p.z+.05*(((t*.55)%1)*2-1))}
 // She has the open book in her hands before we see her for the first time.
 const opened=()=>{stage.astray=true;girl.lie(true);stage.book('nad');girl.hold('above',false);girl.watch(seated2)}
 const reading={
  mouse:true,end:Infinity,get skip(){return phase2==='ask'?'':'Přeskočit'},press(){if(phase2!=='ask'){audio.voices?.stop();at2=99}},
  live:()=>phase2==='ask'&&wonders?at2>.3&&at2<2.1?how:undefined:heard?at2<heard.end?heard.lines.findLast(([t])=>at2>=t):undefined:(phase2==='read'||phase2==='dull')&&at2<spokeFor?[0,ve,storm[part].text,voiceOf(part,chosen)]:undefined,
  singing:n=>n===names.havelka&&yawn>.5&&yawn<2.2,
  begin(){part=0;waves=0;still=false;ruled=new Set();opened();stage.reach(true);opens()},
  visible(v){ask.visible(v);stage.reach(v)},finish(){ask.hide();hint('');stage.reach(false);tone(-1);stage.quiet=true;stage.astray=false},
  act(dt){
   const before=at2;at2+=dt;const pass=s=>before<s&&at2>=s
   // Everything she says here stands in the book, so her eyes are on the page.
   // She looks up at the guests only when the sentence is over.
   if(phase2==='before'&&at2<heard.end-.3||(phase2==='read'||phase2==='dull')&&at2<spokeFor+.25)girl.read(lines2(at2));else girl.watch(seated2)
   if(phase2==='before'){if(at2>heard.end)question();return}
   if(phase2==='echo'){if(at2>heard.end)onwards();return}
   if(phase2==='ask'){if(pass(1))hint(storm[part].hint);return}
   if(phase2==='dull'){
    // Nothing is spoiled, only Havelka yawns and she knows why.
    if(pass(spokeFor)){yawn=2.6;if(part!==1)crowd.feel('bored','rezka');tone(-1);hint(storm[part].dull[chosen])}
    if(at2>spokeFor+4)question();return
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
   if(at2>spokeFor+after[part]){if(storm[part].echo)enter('echo',storm[part].echo);else onwards()}
  },
  view(who){
   if(phase2==='ask')return together(.02*min(at2,8))
   if(phase2==='before')return part===0&&at2>heard.lines[1][0]?together(.02*at2):stage.toHer()
   if(phase2==='echo'){const id=listener(who);return id==='havelka'?byDoor():id?close(id,.02*at2):together()}
   if(phase2==='dull')return at2<spokeFor?stage.near():byDoor()
   // Her voice first, then what it does to them.
   if(at2<spokeFor*.5)return chosen?stage.near():stage.toHer()
   const s=at2-spokeFor*.5
   if(part===0)return close('fanynka',.03*s)
   if(part===3)return close('barusa',.03*s)
   if(part===4&&feather)return together(.05*s)
   together(part===1?.12*s:part===2?.2+.05*s:0)
  }
 }
 let feather=null
 // The hands slow down as they listen and begin to hear the lake. It is loudest
 // when he gets up, sinks at his word and is gone with the last sentence.
 let waves=0,still=false
 const swell=[.4,.3,1,.45,0],busy=[1,.75,.6,.4,0],quietly={'winter-window':1},yardly={'winter-window':1.5},full={'winter-window':.6,feathers:0,storm:0}
 function air(out){
  if(!crowd.working)return out?yardly:quietly
  const reads=play.step===reading
  if(reads&&(phase2==='read'&&at2>spokeFor*.35))waves=swell[part]
  if(reads&&part===4&&phase2==='read')still=true
  full.storm=reads?waves*(phase2==='dull'?.4:1):0;full.feathers=still?0:reads?busy[part]:1
  return full
 }
 const visit=()=>[
  ...arrival(['rezka','fanynka'],[names.rezka,'Nesu to peří. A Fanynku, ta by mi doma neusnula.',['guests',0,4.13,-0.1]],{first:true,h:1.24}),
  ...arrival(['barusa'],[names.barusa,'Já se přišla jen ohřát.',['guests',4.18,6.14,-0.4]],{h:1.3}),
  ...arrival(['tonca'],[names.tonca,'Už jsem tu! Musím vám říct, kdo dneska tancoval.',['guests',6.17,9.96,3.2]],{h:1.22}),
  ...arrival(['havelka'],[names.havelka,'Já jen na chvilku. Postojím u dveří.',['guests',9.98,13.34,-0.8]],{h:1.46}),
  {end:2.6,cut:'in',begin(){sitDown();stage.refresh()},view:()=>view([1.15,1.5,1.35],[-1.15,.98,-1.65],.012*play.time,1.3)},
  // It is a bad day, so she reads lying down.
  {...talk([ve,'Mami, co mám číst?',.2,['guests',13.44,15.4,4]],[mother,'Začni tou bouřkou. Ta dostala i mě.',.7,['guests',15.55,18.6,3.2]]),begin(){girl.lie(true);voice.bed(2)},view:who=>who===mother?together():stage.toHer(),finish(){save('beseda')}}
 ]
 const session=()=>[
  // Baruša cannot read, so she has to be shown. That is what the three ways are for.
  {...talk([names.barusa,'Čti tak, ať to vidím, děvenko. Já na písmenka nemám.',.3,['storm-story',0,4.45,-2.9]],[ve,'Tak já vám to ukážu hlasem. Když fouká, čtu nahlas. Když někdo spí, potichu.',.2,['storm-story',4.5,10.82,4.4]],[ve,'A když se máte bát, co bude, chvíli počkám.',.5,['storm-story',10.9,14.6,4.4]]),begin(){opened();crowd.feel('work')},view:who=>who===names.barusa?close('barusa',.02*play.time):stage.toHer()},
  reading,
  // What the men in the boat asked each other.
  {...talk([ve,'Pak se jich zeptal: „Proč se tak bojíte?“',.6,['storm-story',40.02,42.85,4.9]],[ve,'A oni si v té tiché lodičce šeptali: „Kdo to je, že ho poslouchá i vítr a moře?“',2,['storm-story',43.12,49.15,6.8]]),begin(){stage.astray=true;crowd.feel('listen')},act(dt,t){if(t<9)girl.read(lines2(t));else girl.watch(seated2)},finish(){stage.astray=false},view:(who,t)=>t<3.6?stage.near():together(.03*play.time)},
  {...talk([names.havelka,'To je všechno? Dál tam nic není?',.2,['after-reading',.03,2.72,-0.2]],[ve,'Je. Zítra.',.5,['after-reading',2.78,4.98,4]],[names.havelka,'Zítra? Já do rána neusnu, dokud nevím, kam dopluli.',.2,['after-reading-2',0,4.12,-1.5]],[ve,'Na druhý břeh. A tam už na ně někdo čekal.',.6,['after-reading-2',4.2,8.9,3.7]],[names.rezka,'Kdo?',.4,['after-reading-2',8.92,9.7,-3.2]],[ve,'To povím zítra. Ať máte proč přijít.',.9,['after-reading-2',9.78,12.66,4.5]],[names.barusa,'A já si celý život myslela, že jsem hloupá. Já to celé viděla.',.7,['after-reading',5,10.75,4.4]],[names.fanynka,'Maminko, já se chci taky naučit číst.',1.2,['fanynka-read',.1,3.5,2.8]]),
   // The book sinks to her lap while we look at him. It stays in her hands.
   begin(){stage.book('otevrena');girl.hold('book',false);crowd.feel('listen')},view(who){if(who===names.havelka)byDoor();else if(who===names.barusa)close('barusa',.02*play.time*.3);else if(who===names.fanynka)close('fanynka');else if(who===names.rezka)close('rezka');else stage.near()}},
  {end:3.6,begin(){girl.smile(1)},view:()=>stage.near(),finish(){girl.smile(0)}},
  {end:.8,cut:'out',view:()=>stage.near(),finish(){gone2();save('cetba');morning()}}
 ]
 function gone2(){held.visible=false;crowd.gather(false);crowd.heap(false);crowd.out();dog.root.visible=false;girl.lie(false);room.table.visible=true;stage.quiet=false}
 function morning(){stage.enter('mraz');stage.seated();left.visible=true;settle(-2.05,-.02)}

 // ---- The next day a jug of milk stands on the sill.
 const jug=new T.Group();jug.visible=false;scene.add(jug)
 {
  const k=masonry();k.turned('stone',0x8d5c3a,0,0,0,[[0,0],[.05,0],[.078,.06],[.084,.11],[.06,.18],[.05,.21],[.06,.235],[.053,.235],[.044,.21],[.052,.175],[0,.17]],26);k.turned('plaster',0xf4eee0,0,.196,0,[[.048,0],[0,.002]],20);k.put('stone',new T.TorusGeometry(.054,.0095,8,22,PI*1.15).rotateZ(-PI/2-.2).translate(.078,.13,0),0x8d5c3a);k.build(jug,false)
 }
 const board=[at.window[0]+.2,.925,at.window[1]+.1],from=[1.3,-6.2],stop=[board[0]+.16,board[2]+.6]
 let along=0
 const outsideHim=(push=0)=>{yard.home.within(true);play.shot([at.window[0]+.06,1.52,at.window[1]-.6],[stop[0]-.1,1.38,stop[1]],.14+push,1)}
 const milk=()=>[
  {end:.4,cut:'out',view:()=>sight(-1.42,1.42,2.6,.3*play.time),finish(){stage.outside('mraz');jug.rotation.y=0;jug.visible=true;crowd.wintry();along=0;walked=0;carry(0,0)}},
  {end:4.6,cut:'in',skip:'Přeskočit',act(dt,t){if(t>=.7&&t-dt<.7)voice.moo(1,.3,.5);along=min(1,along+dt/3.7);const was=walked;walked+=dt*1.25*(along<1);carry(along<1?1:0,0);if(floor(walked/.6)!==floor(was/.6))audio.contact({x:0,y:0,z:0},0,floor(walked/.6)%2?1:-1,0,.1+.16*along,'steps-snow')},view:()=>outsideHim()},
  {end:1.9,begin(){along=1;lead=0},act(dt,t){carry(0,smoothstep(t,.1,1.3));if(t>1.25&&t-dt<=1.25)voice.jug(0,1)},view:()=>outsideHim(.02*play.time)},
  {...talk([names.havelka,'Stračena vás pozdravuje.',.4,['milk',.08,2.08,3.6,3200]],[ve,'Strýčku, to přece nemusíte.',.2,['milk',2.12,5.04,3.9]],[names.havelka,'Kráva je moje. A mléko si chodí, kam chce.',.5,['milk',5.06,8.65,.6,3200]],[names.havelka,'Ale nespal jsem kvůli tobě, děvče.',.4,['milk-2',0,3.15,4.2,3200]],[names.havelka,'Co bylo dál s tou lodičkou?',.4,['milk',8.88,10.98,4.6,3200]],[ve,'Na břehu stál člověk, kterého se všichni báli. Nikdo s ním nechtěl mluvit.',.3,['milk-2',3.32,8.42,5.5]],[names.havelka,'A on s ním mluvil?',.4,['milk-2',8.52,10.1,-0.1,3200]],[ve,'Přijďte večer. A vezměte si stoličku, u dveří táhne.',.4,['milk-2',10.17,13.98,4.1]],[names.havelka,'No… tak jen na chvilku.',1.4,['milk-2',14.08,16.84,2.1,3200]]),act(){carry(0,2)},view:()=>outsideHim(.04+.004*min(play.time,12))},
  {end:.6,cut:'out',view:()=>outsideHim(.1),finish(){gripped(false);jug.visible=false;crowd.out();save('mleko');morning()}}
 ]
 // He walks to the window, puts the jug on the board and lets go. The right fist
 // has the handle, the left palm lies under the bottom until he reaches out.
 // `fingers` and `thumb` are where they point, the palm follows from them.
 const fists=hands(havelka.root,0xe6b294,{kinds:['loose','rope'],bare:true}),wrists=[-1,1].map(s=>new V(.008*s,-.295,.061)),UP=new V(0,1,0)
 const grips=[-1,1].map(s=>({s,fingers:new V(),thumb:new V(),palm:new V(),wrist:new V()}))
 let holds=false;fists.show(false)
 function gripped(on){if(holds===on)return;holds=on;fists.show(on);havelka.root.userData.palms=on?wrists:null}
 play.extras.push(()=>{if(holds)for(const g of grips)fists.turn(g.fingers,g.thumb,g.s)})
 const carried=new V(),onBoard=new V(...board),ear=new V(),free2=new V()
 function carry(speed,put){
  const a=all.havelka,f=smoothstep(along,0,1),x=lerp(from[0],stop[0],f),z=lerp(from[1],stop[1],f),yaw=speed?Math.atan2(stop[0]-from[0],stop[1]-from[1]):Math.atan2(window2.x-x,window2.z-z)
  lead=speed||!lead?yaw:lead+angle(yaw-lead)*.12;a.stand(x,z,lead);a.stroll(speed?walked:null);gripped(true)
  const out=min(1,put),open=put===2?smoothstep(play.time,.25,.55):0,gone=put===2?smoothstep(play.time,.4,1.5):0
  carried.copy(side(a,-.02,1.03,.31));jug.position.lerpVectors(carried,onBoard,out);if(out<1)jug.position.y+=.08*sin(PI*out)
  // The handle points to his right and a little back to him.
  const turn=lead+PI-.3,[right,left]=grips;jug.rotation.y=turn
  ear.set(cos(turn),0,-sin(turn))
  right.thumb.copy(UP);right.fingers.set(sin(lead-.12),0,cos(lead-.12));right.palm.crossVectors(right.fingers,right.thumb).multiplyScalar(-1)
  right.wrist.copy(jug.position).addScaledVector(ear,.13).setY(jug.position.y+.13).addScaledVector(right.fingers,-.085).addScaledVector(right.palm,-.026)
  right.wrist.lerp(free2.copy(side(a,-.17,1.0,.2)),gone)
  // From under the bottom the left hand goes back to his belt.
  const away=smoothstep(put,.02,.4)
  left.fingers.set(sin(lead-1.15),0,cos(lead-1.15)).setY(.3*away).normalize();left.palm.set(0,1,0).lerp(free2.set(-cos(lead),0,sin(lead)),away);left.palm.addScaledVector(left.fingers,-left.palm.dot(left.fingers)).normalize()
  left.thumb.crossVectors(left.palm,left.fingers)
  left.wrist.copy(jug.position).addScaledVector(left.fingers,-.045).addScaledVector(left.palm,-.021).lerp(free2.copy(side(a,.15,1.0,.18)),away)
  fists.hold(open<.5?'rope':'loose',-1);fists.hold('loose',1)
  a.work({hands:[right.wrist,left.wrist],at:window2,heed:speed?.3:.9,only:'arms',walks:true})
 }
 // Afterwards it stands on her side of the window.
 function milky(){jug.position.set(-1.66,level+.945,2.55);jug.rotation.y=.6;jug.visible=true}
 // The first sentence has a recording of its own, the old one never named the
 // boat. The other three play from the place where the second one starts.
 const boat=[0,ve,'',['words-boat',.05,6.25,1.5]],theirs=[6.6,ve,'',['memory-words',4.65,17.3,3.7]]
 const words=()=>[
  {memory:memories.slova,end:21,live:()=>play.time>=theirs[0]?theirs:boat,begin(){milky()},finish(){save('slova')}},
  // She does not say it aloud yet.
  {end:4.4,cut:'inout',begin(){stage.enter('mraz');stage.seated();left.visible=true;milky();girl.hold('rest',false);stage.astray=true;girl.watch(new V(-1.4,level+1.4,2.6))},view:()=>stage.near(),finish(){stage.astray=false;settle(-2.05,-.02);ended()}}
 ]
 scenes.pozvani=[...inviting(),...visit(),...session()]
 scenes.zazvonit=[shutting(),...scenes.pozvani]
 scenes.beseda=[...visit(),...session()]
 scenes.cetba=[{end:.1,cut:'in',begin(){stage.enter('beseda');stage.sit('drani','peri');room.table.visible=false;crowd.heap(true);sitDown()},view:()=>together()},...session()]
 scenes.mleko=[...milk(),...words()]
 scenes.slova=words()

 // ---- What the window, the bird and the flower say in winter.
 const things={
  okno:{prompt:()=>done.has('cetba')&&!done.has('mleko')?'Podívat se z okna':'',act(){play.begin('mleko')}},
  zvonek:{prompt:()=>'Zazvonit',act(){if(done.has('cetba'))return false;play.begin(shut?'pozvani':'zazvonit')}},
  // Her own only while she is alone before Christmas: the book, the calendar
  // and the bell.
  kalendar:{prompt:()=>alone()&&!shut?'Zavřít kalendář':'',act(){play.begin('zavrit')}},
  cizek:{prompt:()=>alone()?'':'Promluvit na čížka',act:()=>false},
  mucenka:{prompt:()=>alone()?'':'Podívat se na mučenku',act:()=>false},
  kniha:{prompt:()=>done.has('mleko')?'':'Vzít si knihu',act(){if(alone()){scenes.nechat=[...shut?[]:[shutting()],...unshared()];play.begin('nechat')}else tell(ve,'Dál až večer. Jinak bych jim to nedokázala neříct.',['lines-verunka',44.38,47.85,4.2])}}
 }
 const lines={cizek:[['Tebe zima netrápí. Ty máš peří na sobě.',['lines-verunka',48.13,51.08,4.4]],['Zpívej nahlas. Třeba se zase někdo zastaví.',['lines-verunka',51.13,54.25,3.8]]],mucenka:[['Spí. Nebudu tě budit.',['lines-verunka',54.27,56.2,10]],['Koukej, listy ještě držíš.',['lines-verunka',56.4,58.72,4]]]}
 return {
  opening,things,lines,crowd,storm,held,melt,cloth,mood:together,sat:sitDown,
  // Everybody is at the table and stays there. Rézka has hung up her shawl.
  visit(){
   hung();stage.enter('beseda');stage.sit('drani','peri');stage.quiet=false;room.table.visible=false;crowd.heap(true);crowd.sink(0);sitDown();nearer=3;all.havelka.stand(...stood[3],-1.25,false,level);left.visible=true;settle(-.62,-.1)
  },
  // Whatever she looked at, she is back where she was.
  wake(){if(crowd.working)gone2();if(done.has('cetba'))return morning();stage.enter('podvecer');stage.sit('pec');stage.alone();settle(-1.25,-.42)},
  get shawl(){return left.visible},
  // Before the winter nothing hangs over the bed.
  bare(){paper.visible=false},
  // What stays in the room for the spring.
  stay(){hung();stage.mark()},
  end(){vapor.visible=false;almanac.show(null);girl.under(0,0,0,0);held.visible=jug.visible=left.visible=false;crowd.gather(false);crowd.heap(false);crowd.out();crowd.sink(0);room.table.visible=true;girl.lie(false)},
  air,
  get part(){return part},get phase(){return phase2||phase},get way(){return storm[part]?.way},get alone(){return alone()},
  // From the end of the autumn or after a reload.
  begin(){
   stage.year='zima'
   if(!done.has('zima'))return play.begin('zima')
   hung();if(!done.has('kroky'))return play.begin('kroky')
   stage.mark()
   if(done.has('cetba')){if(done.has('mleko')){morning();return play.begin('slova')}return morning()}
   // The page closed right after the last one promised to come.
   if(!done.has('pozvani')&&invited.every(o=>done.has(o)))save('pozvani')
   if(!done.has('pozvani'))return lonely()
   stage.enter('beseda');stage.seated();settle(-1.75,-.05)
   play.begin(done.has('beseda')?'cetba':'beseda')
  },
  update(dt,t){evening(dt,t);girl.under(beside[0],beside[1]-.002,beside[2]-.056,almanac.root.visible?smoothstep(put,.8,1):0);if(almanac.root.visible)almanac.glow(shut?0:.5+.5*sin(t*1.7));crowd.update(dt,t,reader)},
  hint(){
   if(!done.has('kroky'))return 'Zítra je Štědrý den.'
   if(!done.has('pozvani'))return tried?'Sama číst nechce. Na šňůrce visí zvonek.':'Kniha, kalendář, zvonek. Co teď?'
   if(!done.has('cetba'))return 'Dneska přijdou.'
   if(!done.has('mleko'))return 'Za oknem vrže sníh. Podívej se, kdo jde.'
   return 'Slova chodí po vsi sama.'
  }
 }
}
