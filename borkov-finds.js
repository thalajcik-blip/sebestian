// Eight finds of chapter V and the journal that changes hands: Šebestián writes in
// summer and spring, Verunka in autumn and winter. What she reaches only with her
// eyes is offered through borkov-autumn.js, he has to walk to his. Nobody can miss
// any of them for good, because the album leads back to every season.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {journal} from './find-journal.js'
import {glint} from './spring-props.js'
import {sculpt,matter,tint} from './spring-find-models.js'
import {masonry} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'
import {calendar,may,seven} from './borkov-keepsakes.js'
import {mugAt} from './borkov-beads.js'
import {leaves} from './borkov-saints.js'
import {pictureMap} from './pictures.js'
import {crutchModel,height} from './borkov-crutch.js'
import {at} from './pastouska.js'
import {talk} from './borkov-summer.js'

const {sin,cos,PI,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
// Name, hint, story, painting, prompt and whose handwriting it is.
export const entries=[
 ['Pastýřský roh','U dveří visí něco po tom, kdo tu bydlel dřív.','Roh posledního pastýře. Svolával s ním krávy. Teď by svolal nejvýš jednu.','borkov-horn','Prohlédnout roh','his'],
 ['Berla za dveřmi','Za dveřmi stojí něco malého a ohlazeného.','Je krátká, pro dvanáctileté děvče. Nikdo jí už delší neudělal.','borkov-crutch','Vzít do ruky berlu','his'],
 ['Kalendář','Vedle Verunky leží na peřině něco, co zná nazpaměť.','Na každý den si něco připsala. Dvanáctého května: Dnes pršelo a já to slyšela první.','borkov-calendar','Zalistovat kalendářem','hers'],
 ['Hrnek s krejcary','Na podzim v hrnku něco cinká.','Devatenáct krejcarů a jeden knoflík. Ten tam dala maminka, aby to víc cinkalo.','borkov-mug','Nahlédnout do hrnku','hers'],
 ['Zvonec','Ve chlévě zůstal prázdný hák.','Havelka přinesl zvonec zpátky. Prý kráva bez něj líp slyší.','borkov-bell','Prohlédnout hák','his'],
 ['Ledové květy','V zimě kvete okno samo.','Udělala jsem v ledu díru. Je akorát na jedno oko. Stačí.','borkov-frost','Dýchnout na sklo','hers'],
 ['Rézčin šál','Někdo si tu něco zapomněl. Schválně.','Rézka ho tu nechává každý večer. Prý aby měla proč přijít.','borkov-shawl','Prohlédnout šál','hers'],
 ['Sedm jmen','Na jaře leží na stole důležitý papír.','Čtyři podpisy, jeden obrázek, jeden křížek a jedno kopyto. U křížku stojí: Baruša, umí číst z očí.','borkov-names','Přečíst jména','his']
]
// What each of them says when it is found, with its recording.
// The calendar is hers, so in the journal she writes about herself.
const spoken=entries.map(([,,story],i)=>i===2?'Dvanáctého května: „Dnes pršelo a já to slyšela první.“':story),heard=[
 ['finds-sebestian',0,6.5,1.3],['finds-sebestian',7,12.1,1],['finds-verunka',.02,4.8,4.4],['finds-verunka',4.85,10.75,3.5],
 ['finds-sebestian',12.42,16.95,-1.3],['finds-verunka',10.9,15.15,4.4],['finds-verunka',15.2,19.6,3.8],['finds-sebestian',17.15,27,1.7]
]

export function finds({play,summer,late,last,audio,done,changed,pictures}){
 const {scene,cam,pos,player,scenes,spots,close,shot,put}=play,{room,girl,voice}=summer,{view}=summer.stage,{stage}=late,{sight,settle}=stage
 const book=journal(audio,'',entries,'Borkov'),found=book.found,gold=glint(),bz=inside.bed[1]
 const has=i=>found.has(i),record=i=>{if(!has(i)){book.record(i);changed()}}

 // ---- The horn of the last herdsman on a cord by the door.
 const horn=new T.Group();room.root.add(horn);horn.position.set(2.985,1.66,.23)
 {
  const k=sculpt(),line=[[-.045,-.2,-.17],[-.05,-.262,-.09],[-.052,-.278,.01],[-.05,-.236,.1],[-.045,-.15,.165]]
  k.limb((x,y,z)=>tint(z>.06?0x2c2018:0xb89a68,z>.06?0x4a3626:0x6d5230,.5+.5*sin(z*90+y*60)),line,t=>lerp(.009,.036,t**1.25),40,18)
  // Brass at both ends and the dark hollow of the bell.
  k.add(new T.TorusGeometry(.0365,.0035,8,28).rotateX(-.95),0xb08d4a,-.045,-.15,.165);k.ball(0x120c08,-.045,-.153,.163,.032,.024,.03);k.stick(0xb08d4a,[-.0445,-.186,-.187],[-.045,-.2,-.17],.007,.0095,10)
  k.stick(0x5b3f28,[-.01,0,0],[-.045,-.196,-.165],.0028);k.stick(0x5b3f28,[-.01,0,0],[-.047,-.17,.135],.0028);k.stick(0x4a4038,[.01,0,0],[-.035,.008,0],.0055)
  k.build(matter(.55),horn)
 }
 // ---- A short crutch behind the door, worn smooth. Its flat side
 // leans against the wall.
 const crutch=new T.Group();room.root.add(crutch);crutchModel(crutch)
 const lean=()=>{crutch.position.set(2.8,.0,1.7);crutch.rotation.set(.17,PI/2-.1,.03,'YXZ')};lean()
 // ---- The cowbell hangs on the hook in the shed again.
 const bell=new T.Group();bell.visible=false;scene.add(bell);bell.position.set(at.stable[0]+.24,1.5,at.stable[1]-.2)
 {
  const k=masonry();k.box('wood',0x5b4632,0,.05,-.02,.5,.07,.05);k.stick('stone',0x2e2a28,[0,.05,0],[0,.02,.05],.007);k.put('stone',new T.TorusGeometry(.026,.0055,7,16,PI).rotateZ(PI).rotateY(PI/2).translate(0,.022,.05),0x2e2a28)
  // A strap over the hook and beaten iron below.
  k.put('wood',new T.TorusGeometry(.052,.009,6,24).scale(1,1.15,2.4).translate(0,-.057,.05),0x6a4428)
  k.put('stone',new T.CylinderGeometry(.036,.066,.115,4,1).rotateY(PI/4).scale(1.15,1,.8).translate(0,-.17,.05),0x6f5a3c);k.put('stone',new T.CylinderGeometry(.03,.036,.012,4).rotateY(PI/4).scale(1.15,1,.8).translate(0,-.108,.05),0x55452e);k.ball('stone',0x3a332c,0,-.232,.05,.013,.017,.013)
  k.build(bell)
 }
 // ---- The sheet with seven names on the table.
 const names=seven();room.root.add(names);names.position.set(inside.table[0]-.2,.774,inside.table[1]+.2);names.rotation.set(-PI/2,0,.12);const paperAt=new V(inside.table[0]-.2,level+.774,inside.table[1]+.2)
 // ---- Her calendar, closed on the blanket at her left, and the open one.
 const closed=new T.Group(),beside=[-2.19,.524,bz-.345];room.root.add(closed);closed.position.set(...beside);closed.rotation.set(0,.12,0)
 for(const [y,h,w,color] of [[.0015,.003,.112,0x6a5136],[.0075,.009,.106,0xd8c9a0],[.0135,.003,.112,0x6a5136]]){const o=new T.Mesh(new T.BoxGeometry(.158,h,w),new T.MeshStandardMaterial({color,roughness:.93}));o.position.y=y;closed.add(o)}
 const almanac=calendar(scene,may),page=[-1.9,.845,bz];girl.leaf(almanac.root,.116,.082,.003)

 // ---- Where each of them waits: when, where, the star and how near.
 const autumn=()=>late.on&&late.year==='podzim',winter=()=>late.on&&late.year==='zima'
 const parlour=()=>summer.inside&&!late.on&&(last.on?last.free:true)
 const list=[
  {open:parlour,p:[2.45,.02],r:.62,star:[2.9,1.5,.24]},
  {open:parlour,p:[2.4,1.62],r:.6,star:[2.76,.8,1.62]},
  {open:autumn,thing:{at:[-2.19,.55,bz-.345],r:.2}},
  {open:()=>autumn()&&late.rosary.mug.visible,thing:{at:[inside.table[0]+.22,.8,inside.table[1]-.18],r:.12}},
  {open:()=>last.yard,p:[at.stable[0]-.05,at.stable[1]+.75],r:.95,star:[bell.position.x,1.33,bell.position.z+.12]},
  {open:winter,thing:{at:[-1.76,1.72,2.58],r:.2}},
  {open:()=>winter()&&late.cold.shawl,thing:{at:[2.86,1.3,-.18],r:.09}},
  {open:()=>last.on&&last.free,p:[inside.table[0],inside.table[1]+.85],r:.75,star:[paperAt.x,.85,paperAt.z]}
 ]
 const here=t=>t.open()&&!has(t.id),looking=[]
 list.forEach((t,id)=>{
  t.id=id;const prompt=entries[id][4],act=()=>play.begin('nalez'+id)
  if(t.thing)late.offer('nalez'+id,{...t.thing,get prompt(){return here(t)?prompt:''},act})
  // In front of the doors and windows that share the place.
  else looking.push({get inside(){return id!==4},near:()=>here(t)&&close(...t.p,t.r),prompt:()=>prompt,act})
  const s=t.star=new T.Sprite(gold);s.visible=false;scene.add(s)
  const [x,y,z]=list[id].spot=t.thing?t.thing.at:starOf(id);s.position.set(x,y+(id===4?0:level),z)
 })
 function starOf(id){return {0:[2.9,1.5,.24],1:[2.8,.86,1.7],4:[bell.position.x,1.33,bell.position.z+.14],7:[paperAt.x,.86,paperAt.z]}[id]}
 spots.unshift(...looking)

 // ---- A closer look. Whoever finds it says what will stand in the journal.
 // Some speak only after a while, when the bell or the breath has faded.
 const line=(id,rest=.7,after=0)=>{const said=talk([entries[id][5]==='hers'?ve:me,spoken[id],rest,heard[id]]);said.lines[0][0]=after;said.end+=after;return said}
 // The camera is where his head would be.
 const alone=step=>({...step,act(dt,t){step.act?.(dt,t);player.root.visible=false}})
 scenes.nalez0=[alone({...line(0),begin(){audio.packSound('cloth')},act(dt,t){horn.rotation.x=.12*sin(t*1.7)*Math.exp(-t*.5)},view:()=>view([2.2,1.5,.2],[2.95,1.45,.23],.05*play.time,1.25),finish(){horn.rotation.x=0;record(0)}})]
 // He stands it beside himself. It does not reach his belt.
 const grip=new V(),foot=[1.72,1.02],facing=-PI/2-.35
 scenes.nalez1=[
  {end:.4,cut:'out',view:()=>view([1.5,1.3,.9],[2.75,.7,1.6],.1*play.time,1.2),finish(){put(2.02,.98,facing,undefined);pos.y=level}},
  {...line(1),cut:'inout',
   walk(){const t=play.time,s=sin(facing),c=cos(facing);grip.set(pos.x+.36*s-.2*c,level+height+.012,pos.z+.36*c+.2*s);crutch.position.set(grip.x,.0,grip.z);crutch.rotation.set(0,facing,.02*sin(t*1.3),'YXZ');player.reach(pos,grip,.16*smoothstep(t,0,.3),0,facing)},
   view:()=>view([foot[0]-1.35,1.12,foot[1]-.95],[foot[0]+.2,.84,foot[1]],.015*play.time,1.3),finish(){lean();play.land(2.1,1.05,facing);pos.y=level;record(1)}}
 ]
 // Hers begin and end in her eyes.
 // From her eyes down to the twelfth of May, straight above the page so that
 // its lines stay level.
 const from=new V(),aimed=new V(),off=new V()
 const overDay=(f,push=0,leaf=almanac,day=12)=>{
  sight(...page);from.copy(cam.position);const d=leaf.day(day),far=max(1,.64/cam.aspect)
  aimed.set(page[0],level+page[1],page[2]).lerp(d,f);off.set(0,1,0).applyQuaternion(leaf.root.quaternion).multiplyScalar(.18*far-push).add(d)
  cam.position.lerpVectors(from,off,f);cam.lookAt(aimed)
 }
 scenes.nalez2=[
  {end:1.9,begin(){girl.hold('book');stage.book('');audio.packSound('page');almanac.show([page[0],level+page[1],page[2]])},view:()=>overDay(smoothstep(play.time,.3,1.8))},
  {...line(2,1),view:()=>overDay(1,.004*play.time),finish(){almanac.show(null);stage.book('zavrena');audio.packSound('close');record(2);if(!pictures.stage)toCalendar();else settle(-1.6,-.35)}}
 ]
 // Once found, the calendar opens again at the day that is asked next.
 // One of them peeps out, and after the find she keeps her eyes on it.
 const toCalendar=()=>{girl.hold('rest');settle(-.3,-.94)}
 // A page is made when it is the next one to be opened, most of them never are.
 const pages=[],nextPage=()=>pages[pictures.leaf]??=(o=>{girl.leaf(o.root,.116,.082,.003);return o})(calendar(scene,leaves[pictures.leaf]));let leafed=null,day=19
 const loose=new T.Mesh(new T.PlaneGeometry(.082,.123),new T.MeshStandardMaterial({map:pictureMap('journal-art/saint-martin-kalendar.webp',4),roughness:.9,side:T.DoubleSide}));loose.rotation.set(-PI/2,0,-.35);loose.position.set(.075,.0035,.045);closed.add(loose)
 scenes.obrazky=[
  {get end(){return pictures.wait(1.7,play.time)},begin(){pictures.prepare();leafed=nextPage();day=pictures.day;girl.hold('book');stage.book('');audio.packSound('page');leafed.show([page[0],level+page[1],page[2]])},view:()=>overDay(smoothstep(play.time,.2,1.6),0,leafed,day)},
  {game:{get open(){return pictures.open},show(){pictures.ask(changed,()=>play.next())}},view:()=>overDay(1,0,leafed,day)},
  {end:.1,view:()=>overDay(1,0,leafed,day),finish(){leafed.show(null);stage.book('zavrena');settle(-1.6,-.35)}}
 ]
 late.offer('obrazky',{at:list[2].thing.at,r:.4,get prompt(){return autumn()&&has(2)?['Prohlédnout obrázky','Prohlédnout další obrázky'][pictures.stage]??'Prohlédnout obrázky':''},act(){play.begin('obrazky')}})
 const into=()=>{const [x,y,z]=mugAt,far=max(1,.86/cam.aspect);girl.eyes(false);cam.position.set(x-.1*far,level+y+.27*far,z-.03);cam.up.set(0,1,0);cam.lookAt(x,level+y+.02,z)}
 scenes.nalez3=[
  {end:.5,cut:'out',view:()=>sight(inside.table[0]+.22,.8,inside.table[1]-.18,1.6*smoothstep(play.time,0,.5)),finish(){late.rosary.money(mugAt);voice.coin(.9)}},
  {...line(3),cut:'inout',act(dt,t){if(t>2.65&&t-dt<=2.65)voice.coin(.7)},view:into,finish(){stage.seated();record(3);settle(-.7,-.15)}}
 ]
 scenes.nalez4=[alone({...line(4,.7,.9),act(dt,t){
  // The clapper strikes on both sides while it swings, then he speaks.
  for(const [i,s] of [.06,.62,1.2].entries())if(t>=s&&t-dt<s)voice.ring('cow',1-.28*i,.2)
  bell.rotation.z=.3*sin(t*5.2)*Math.exp(-t*.8)},view:()=>shot([bell.position.x-.42,1.42,bell.position.z+.95],[bell.position.x,1.36,bell.position.z],.04*play.time,1.3),finish(){bell.rotation.z=0;voice.ring('cow',.8,.2);record(4)}})]
 let breath=0
 scenes.nalez5=[
  {end:.45,cut:'out',view:()=>sight(-1.62,1.55,2.6,.3*smoothstep(play.time,0,.45)),finish(){breath=0;const night=!done.has('cetba');stage.outside(night?'podvecer':'mraz');late.cold.melt(0)}},
  {...line(5,1.2,1.9),mouse:true,visible(v){late.reach(v)},cut:'inout',begin(){voice.breathe(1);late.cold.cloth(true)},act(dt,t){breath=t;late.cold.melt(.62*smoothstep(t,.25,1.9))},view:()=>stage.seenOut(-1.2,-.4,.5+.004*play.time),
   finish(){late.cold.cloth(false);late.visiting?late.cold.visit():late.cold.wake();settle(-1.95,.02);record(5)}}
 ]
 scenes.nalez6=[{...line(6),begin(){girl.eyes(true)},view:()=>sight(2.86,1.24,-.18,lerp(1.2,3.7,smoothstep(play.time,0,1.6))),finish(){record(6);settle(-1.2,-.05)}}]
 scenes.nalez7=[alone({...line(7),begin(){audio.packSound('page')},view(){const far=max(1,.86/cam.aspect),f=smoothstep(play.time,0,1.6);cam.position.set(paperAt.x+.02,paperAt.y+lerp(.62,.33,f)*far,paperAt.z+lerp(.4,.12,f)*far);cam.up.set(0,1,0);cam.lookAt(paperAt.x,paperAt.y,paperAt.z)},finish(){record(7)}})]

 let writer=''
 play.extras.push((dt,t)=>{
  if(late.on&&has(2)&&!pictures.open)nextPage()
  const his=!late.on;if(writer!==String(his)){writer=String(his);book.own(his?'Šebestiánův deník':'Verunčin deník',his?'his':'hers')}
  // In summer the bell is still on the cow, in autumn it goes with her.
  bell.visible=last.on&&!summer.inside;names.visible=last.on&&summer.inside&&last.free;loose.visible=has(2)&&pictures.stage<2;closed.visible=late.on&&!late.outside&&!almanac.root.visible&&!leafed?.root.visible&&!summer.almanac.root.visible;girl.under(beside[0],beside[1]-.001,beside[2],+closed.visible,1)
  for(const s of list){const on=here(s)&&!play.busy;s.star.visible=on;if(on)s.star.scale.setScalar((s.id===4?.24:s.id===6||s.id===3?.22:.15)*(1+.13*sin(t*3.1+s.id)))}
 })
 return {book,entries,toCalendar,list:()=>[...found],restore(ids){for(const i of ids??[])if(entries[i])found.add(i);book.count()}}
}
