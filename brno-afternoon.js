// The afternoon by the column: a flower for Our Lady, a memory of the singing on
// village greens, the song with three neighbours and the constable who leads
// Šebestián away. Every line brings its part of a recording as [file, from, to,
// decibels].
import * as T from 'three'
import {names,spotsOf} from './brno-friends.js'
import {columnAt} from './brno-square.js'
import {accordion} from './accordion.js'
import {guard,guardName,route,inside} from './brno-guard.js'
import {song} from './brno-song.js'
import {shoulder,talk} from './brno-forenoon.js'
import {me} from './summer-scenes.js'
import {choice} from './summer-choice.js'
import {blazej,vincek,ferda,matous} from './brno-prisoners.js'

const {sin,cos,atan2,PI,hypot,min}=Math,{smoothstep}=T.MathUtils,V=T.Vector3
const {apolena:ap,lojzik:lo,anezka:an}=names,[cx,cz]=columnAt
// Where he lays the flower, where he kneels and where the others stand.
const rail=[-20.75,-2.42],knees=[-20.3,-1],facing=atan2(cx-knees[0],cz-knees[1])
const around={anezka:[-18.75,-1.35],lojzik:[-21.75,-.55],apolena:[-21.35,.75]}
// The constable stands over him while he finishes the song.
const over5=[-19.45,-.25]
const onlookers=[[-24.2,-.8],[-23.8,.9],[-22.9,2.4],[-21.5,3.3],[-20,3.7],[-17.4,4.3],[-24.9,2.5],[-22.4,4.4],[-20.6,5],[-16.7,-3.9]]
// More of them come with every question he asks the constable.
const nearer=[[[-23.1,-.4],[-22.7,1.2],[-20,2.5]],[[-22.3,1.9],[-18.3,2.9],[-23.4,-1.3]],[[-21.1,2.3],[-19.3,1.9],[-17.6,2.4]]]
// The dispute is ours. He asks in any order.
const hey=[0,guardName,'Hej, vy tam! Od té sochy se kliďte.',['dispute-1',0,3.85,-3.5]]
const questions=[
 {ask:'A co kramáři?',...talk([me,'Kramáři tu křičí od rána. Ti nepřekážejí?',['dispute-2',0,3.8,.8]],[guardName,'Ti mají zaplacené místo.',['dispute-2',3.85,5.92,-3.5]],[me,'Takže křičet za peníze se smí. A modlit se zadarmo ne.',['dispute-2',5.96,10.68,.2]],[ap,'Já to místo platím! A mně ten zpěv nevadí.',['dispute-2',10.72,14.36,-4.5]])},
 {ask:'A co včera?',...talk([me,'Včera tu klečelo celé město. A nikoho jste nezavřel.',['dispute-2',14.44,18.56,1]],[guardName,'Včera byla slavnost. S povolením.',['dispute-2',18.6,21.55,-3]],[me,'A dneska už tu Panna Maria nestojí?',['dispute-2',21.6,24.2,5.5]])},
 {ask:'Komu překážím?',...talk([me,'Komu tu překážím, pane strážníku?',['dispute-2',25.05,27.45,3.5]],[guardName,'Lidé se zastavují!',['dispute-2',27.48,29.31,-4]],[me,'To je přece dobře. Jindy jen běží.',['dispute-2',29.34,32.3,-.5]])}
]
export const villages={
 title:'Na každé návsi',where:'Na cestách',joined:true,hint:'Zazpívej u sochy Panny Marie.',
 lines:[
  [0,'Když přijdu do vesnice, najdu nejdřív kříž. Složím almárku, kleknu a zpívám.'],
  [6.9,'Nejdřív přiběhnou děti. Pak ženy od plotny. A nakonec i chlapi, co se jen tak zastavili.'],
  [13.95,'Někdy nás je dvacet, někdy padesát. Jedni zpívají, druzí jen poslouchají. Hodinu, dvě, dokud nevyjdou hvězdy.'],
  [24.4,'Nikdo se neptá, proč to dělám. Proč by to mělo být v Brně jinak?']
 ],
 art:[[0,'green','Na kolenou u kříže na návsi'],[1,'children','Děti přiběhnou první'],[2,'stars','S lucernami pod prvními hvězdami']]
}

export function afternoon({play,folk,touch,audio,light,done,has,refresh,store,cast,later}){
 const {scene,player,pos,shot,tell,close,scenes,spots}=play,over=shoulder(shot)
 const officer=guard(play,(p,side)=>audio.contact({x:p.x,y:0,z:p.z},p.yaw,side,.06,.85/(1+.12*hypot(p.x-pos.x,p.z-pos.z)),'steps-boots')),tune=song({touch,audio,me,crowd:['muž','druhý muž'],voices:{
  [me]:{file:'sebestian',size:.94},[an]:{file:'anezka',octave:1,size:1.3,loud:.5,side:.35},
  [lo]:{file:'lojzik',octave:1,size:1.24,loud:.45,side:-.35},[ap]:{file:'apolena',size:1.12,loud:.5,side:-.12},
  // Two of the onlookers, heard only when the whole square sings.
  muž:{file:'ferda',loud:.35,side:-.6,size:1.03},'druhý muž':{file:'blazej',loud:.35,side:.6,size:.97},
  // The men of the night in the cell.
  [blazej]:{file:'blazej',size:.97,loud:.62,side:-.3},[vincek]:{file:'vincek',size:1.05,loud:.62,side:.15},
  [ferda]:{file:'ferda',size:1.03,loud:.62,side:.35},[matous]:{file:'matous',size:.84,loud:.62,side:.05}}})
 folk.others.push({p:officer.man.root.position,mesh:{id:0},still:true,pace:0,rest:0})
 const instrument=accordion((g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;scene.add(o);return o},{x:0,z:0})
 instrument.root.visible=false
 const look=(from,to)=>atan2(to[0]-from[0],to[1]-from[1])

 // ---- Friends by the column.
 const {actors}=cast
 function gathered(){
  for(const [id,at] of Object.entries(around))actors[id].stand(...at,look(at,knees)+(id==='anezka'?-.25:.12))
 }
 function home(){basket.visible=false;for(const id of Object.keys(around))actors[id].stand(...spotsOf[id].at,spotsOf[id].yaw)}
 // He ran here from the shops with his empty basket.
 const basket=new T.Group();basket.visible=false;scene.add(basket)
 {
  const straw=new T.MeshStandardMaterial({color:0xa98350,roughness:.95,side:T.DoubleSide})
  const bowl=new T.Mesh(new T.LatheGeometry([[0,0],[.13,0],[.155,.09],[.17,.17],[.18,.18]].map(p=>new T.Vector2(...p)),20),straw)
  const handle=new T.Mesh(new T.TorusGeometry(.168,.009,6,20,PI),straw);handle.position.y=.17
  bowl.position.y=handle.position.y-.17-.33;handle.position.y=-.16
  bowl.castShadow=handle.castShadow=true;basket.add(bowl,handle)
 }
 // It hangs from his hand for as long as he holds it, then stands at his feet.
 function putDown(){const [x,z]=around.lojzik;basket.position.set(x-.3,.33,z+.12);basket.rotation.y=.5;basket.visible=true;hung=false}
 let hung=false
 function carried(){
  const a=actors.lojzik;a.root.updateMatrixWorld(true)
  a.root.localToWorld(basket.position.set(...a.grip));basket.rotation.y=a.root.rotation.y
 }
 play.extras.push(()=>{if(basket.visible&&hung)carried()})
 // ---- The hat stays on the ground until Anežka takes it.
 const worn=player.root.getObjectByName('hat'),hat=worn.clone();hat.matrixAutoUpdate=false;hat.visible=false;scene.add(hat)
 let held=false
 function leaveHat(){worn.updateWorldMatrix(true,false);hat.matrix.copy(worn.matrixWorld);hat.matrixWorldNeedsUpdate=true;hat.visible=true;held=false}
 const hatHands=[new V(),new V()]
 const part=new T.Matrix4(),upright=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,-PI/2,PI/2)),grip=new V()
 worn.updateMatrix();const own=worn.matrix.clone()
 function takeHat(){
  const a=actors.anezka;held=true;a.stand(-19.6,-.95,look([-19.6,-.95],[-14,2]));a.lift(true)
 }
 function carryHat(){
  const a=actors.anezka
  // Anchor the two palms to opposite edges of the same tilted brim.
  a.root.updateWorldMatrix(true,false)
  a.root.localToWorld(grip.set(0,.74,.34))
  hat.matrix.makeTranslation(grip.x,grip.y,grip.z).multiply(part.makeRotationY(a.root.rotation.y)).multiply(part.makeRotationX(.38))
  for(let i=0;i<2;i++)hatHands[i].set(i?.143:-.143,0,-.045).applyMatrix4(hat.matrix)
  a.hands(hatHands,1)
  hat.matrix.multiply(upright).multiply(own)
  hat.matrixWorldNeedsUpdate=true;hat.visible=true
 }

 // ---- Kneeling, first with empty hands, then with the accordion.
 const pose={prayer:true,heading:facing},hold=new V(),euler=new T.Euler()
 function down(t){
  const phase=min(3.12,t)
  return Object.assign(pose,{phase,heading:facing,glance:0,kneel:smoothstep(phase,.72,1.9),place:smoothstep(phase,.89,2.14),release:smoothstep(phase,2.28,3.12),
   lean:smoothstep(phase,1.42,2.14)*(1-smoothstep(phase,2.35,3.09)),sign:0,join:0,bow:0,instrument:null,case:null})
 }
 const rest=new V(-.75,.41,-.45),rotation=new T.Quaternion(),place=new V()
 let clock=0
 function playing(way=facing){
  const {key,press,extension,low,high}=tune.body,sway=sin(clock*1.7)
  Object.assign(pose,{phase:3.12,kneel:1,place:1,release:1,lean:0,sign:99,join:1,case:rest,instrument:instrument.root,lift:1,key,press,extension,position:place,rotation,
   // He sinks with a low tone and rises with a high one.
   bow:.2+.1*sway+.45*low-.32*high})
  pose.handKey=(pose.handKey??key)+(key-(pose.handKey??key))*.3
  const s=sin(way),c=cos(way),aside=-.05-.17*extension,ahead=.4
  pose.heading=way;pose.glance=0
  place.set(pos.x+s*ahead+c*aside,pos.y+.6+.006*sway-.03*low+.03*high,pos.z+c*ahead-s*aside)
  rotation.setFromEuler(euler.set(-.06,way,.04*sway+.05*(high-low),'YXZ'))
  instrument.move(pose);instrument.root.visible=true
  return pose
 }

 // A scene calls its pose with the time, which is not the way he faces.
 const plays=()=>playing()

 // While they argue his hands are folded and the accordion lies on the paving.
 // Keep the knees and the case planted while he looks up at the constable.
 const floor=new V(),flat2=new T.Quaternion()
 function resting(){
  const way=facing
  const s=sin(way),c=cos(way)
  Object.assign(pose,{phase:3.12,kneel:1,place:1,release:1,lean:0,sign:99,join:1,bow:.02,case:rest,instrument:null,lift:1,key:4,press:0,extension:.02,position:floor,rotation:flat2,heading:way,glance:-1})
  floor.set(pos.x+.6*s+.42*c,pos.y+.1,pos.z+.6*c-.42*s);flat2.setFromEuler(euler.set(-PI/2,way+.3,0,'YXZ'))
  instrument.move(pose);instrument.root.visible=true
  return pose
 }
 const arguing=resting
 // He goes red over the last question and is himself again on the way.
 const cheeks=officer.man.root.getObjectByName('head');cheeks.material=cheeks.material.clone()
 let red=0
 function blush(f){red=f;cheeks.material.color.setRGB(1,1-.24*f,1-.22*f)}
 const belt=new V()
 function stern(){officer.man.root.updateMatrixWorld(true);officer.man.work({hands:[null,officer.man.root.localToWorld(belt.set(.25,.97,.13))]})}

 // ---- Cameras.
 const views={
  hra:()=>shot([-21.65,.98,-2.45],[-20.25,.62,-1],0,1.3),
  zpev:()=>shot([-18.2,2.9,2.7],[-20.7,1.15,-1.9],0,1.35),
  [an]:()=>shot([-20,1.2,-2.45],[-18.75,.74,-1.35],0,1.25),
  [lo]:()=>shot([-21.35,1.3,-2.5],[-21.8,.86,-.55],0,1.25),
  [ap]:()=>shot([-22.95,1.55,-.95],[-21.35,1.12,.75],0,1.25),
  dav:()=>shot([-20.6,1.75,-2.3],[-21.5,1.45,2.4],0,1.25),
  dav2:()=>shot([-20.2,1.75,-2.3],[-19.9,1.4,2.6],0,1.25),
  prichod:()=>shot([-20.9,1.55,-1.95],[-17.6,1.12,.8],0,1.25)
 }
 const rounds=[
  {alone:true},
  {phrase:0,who:an,after:[['Pán','Co to tu vyvádí? To je divadlo?','dav',['crowd',0,3.3,3]]]},
  {phrase:1,who:lo,after:[['Dáma','Schau, wie er kniet!','dav2',['crowd',7.05,9.75,8]],['Učeň','Hele, bosej dědek!','dav',['crowd',10.05,12.45,1]]]},
  {phrase:2,who:ap,after:[['Stará paní','Nechte ho. Vždyť se modlí.','dav',['crowd',12.55,15.2,1]]]},
  {phrase:3},{together:true,view:[an,lo,ap]},{together:true,crowd:true,view:['zpev','dav2','dav','zpev']}
 ]
 const flower=cast.flower,railTop=1.02,fist=new V(),palm=new V(),laid=new V(rail[0]-.05,railTop,cz+2.55)
 function flat(){flower.position.copy(laid);flower.rotation.set(PI/2-.05,0,.5);flower.visible=true}
 // The constable while the music goes on.
 let arrival=0,called=false
 const free={
  mouse:true,end:Infinity,live:()=>arrival>0&&arrival<4&&called?hey:tune.cue(),
  singing:tune.singing,pose:plays,
  begin(){document.body.classList.add('singing');tune.start(rounds);arrival=0;called=false},
  finish(){document.body.classList.remove('singing');tune.stop();store();refresh()},
  visible:on=>tune.visible(on),
  get skip(){return tune.mode==='listen'?'Dál':tune.free?'Přestat hrát':'Přeskočit písničku'},
  press(){
   if(!tune.free){audio.voices?.stop();tune.skip()}
   else if(called)play.next()
   else tune.come=true
  },
  view:()=>(called||tune.free&&officer.man.on?views.prichod:views[tune.view]??views.hra)(),
  walk(dt){
   clock+=dt;tune.update(dt)
   if(!tune.free)return
   // He comes after a few tones, or when nobody plays any more.
   if(!officer.man.on&&(tune.played>=6||tune.idle>9||tune.come)){tune.come=false;officer.set(-13.2,2.2,-PI/2)}
  },
  act(dt){
   if(!officer.man.on||!tune.free)return
   if(officer.towards(route[0],dt,1.45)){officer.rest(look(route[0],knees),dt);called=true}
   if(called){arrival+=dt;if(arrival>8.5)play.next()}
  }
 }
 const during={pose:plays,walk(dt){clock+=dt;tune.update(dt)}}
 const speak=(step,view)=>({...during,...step,view})
 const talking=who=>who===guardName?shot([-20.05,1.3,-1.95],[-18.3,1.5,.35],0,1.25):who===an?views[an]():shot([-21.15,1.15,-2.6],[-19.8,.9,-.9],0,1.25)
 const above=()=>shot([-18.75,1.72,.5],[-20.25,.9,-.95],0,1.25)
 const below=()=>shot([-20.95,1.1,-.5],[-18.45,1.4,.2],0,1.2)
 const arguedView=who=>who===guardName?below():who===an?views[an]():who===ap?views[ap]():above()
 const ask=choice(touch,'Spor se strážníkem'),asked=new Set()
 let answer=null,since=0
 function offer(){
  answer=null
  ask.ask('Na co se strážníka zeptáš?',questions.map(q=>q.ask),i=>{ask.hide();asked.add(i);answer=questions[i];since=0;folk.gather(nearer[asked.size-1],knees);refresh()},false,asked);refresh()
 }
 // He has an answer to everything, but looks at the people more and more.
 function doubting(dt){
  const n=asked.size,aside=answer&&!live(guardName)?[0,.35,-.55,.8][n]:.1*n
  officer.rest(look(route[0],knees)+aside,dt)
 }
 const live=who=>answer?.lines.findLast(([t])=>since>=t)?.[1]===who
 const dispute={
  mouse:true,end:Infinity,crowd:true,pose:arguing,begin(){asked.clear();offer()},finish(){ask.hide();answer=null},visible:on=>ask.visible(on),
  live:()=>answer?.lines.findLast(([t])=>since>=t),
  get skip(){return answer?'Přeskočit odpověď':''},press(){if(answer){audio.voices?.stop();since=answer.end}},
  act(dt){
   doubting(dt)
   if(!answer||(since+=dt)<answer.end)return
   if(asked.size===questions.length)play.next();else offer()
  },
  view(who){if(answer)arguedView(who);else shot([-21.75,1.75,-1.75],[-18.9,1.02,.15],0,1.3)}
 }
 const chuckle=()=>{if(!audio.voices?.effects.start('crowd-laugh',.05))for(let i=0;i<5;i++)audio.sing(150*(1.3-.07*i),'a',.11,{delay:.1+i*.2,level:.3,side:-.3,size:1})}
 const doorway=()=>shot([-7.4,1.75,8],[-2.9,1.35,5.9],0,1.35)
 // From behind his shoulder up to the statue of his patron, on an arc around
 // the column. The saint stands in its south-western corner.
 const patron=[cx-1.06,3.72,cz+1.06]
 function toPatron(t){
  const f=smoothstep(t,.2,2.9),a=.04-.64*f,r=4.7-.95*f-.03*t
  shot([cx+r*sin(a),1.85+1.6*f,cz+r*cos(a)],[patron[0],patron[1]-.12*f,patron[2]],0,1.35)
 }
 let sounds=0
 Object.assign(scenes,{
  kvet:[{end:.5,cut:'out',view:()=>shot([pos.x+2,1.7,pos.z+2],[cx,2.6,cz],0,1.2)},
   {end:3.2,cut:'in',begin(){light.set('odpoledne');play.put(...rail,PI);flower.visible=true;player.root.userData.booksPacked=true},
    view:()=>shot([-19.45,1.5,-2.75],[-20.85,1.14,-2.7],.01*play.time,1.25),
    walk(){
     const t=play.time
     fist.set(rail[0]-.1,1.12,rail[1]-.36).lerp(palm.copy(laid).setY(laid.y+.05),smoothstep(t,.5,1.5))
     if(t<1.7){flower.position.copy(fist);flower.rotation.set(.3+1.2*smoothstep(t,.7,1.5),0,.5*smoothstep(t,.7,1.5))}else flat()
     fist.y+=.06*smoothstep(t,1.7,2.2);player.reach(pos,fist,.1*smoothstep(t,.5,1.5)*(1-smoothstep(t,2,3)),0,PI)
    },finish:flat},
   {...talk([me,'Svatý Šebestián. Můj patron. Tak i tebe tu mají.',['flower',0,5.3,1.6]]),view:()=>toPatron(play.time)},
   {...talk([me,'A tahle s věncem růží… svatá Rozálie. Babičko, kdybys to viděla.',['flower',5.38,11.65,6]]),view:()=>shot([-21.75,1.4,-2.85],[cx+.15,.84,cz+1.35],.015*play.time,1.2)},
   {end:2.7,begin(){play.put(...rail,.9)},view:()=>shot([-22.6,1.6,-1.7],[-18.6,1,-1.1],0,1.25),
    act(){
     const a=actors.lojzik,f=smoothstep(play.time,-.6,2.4),x=-13+(-19.35+13)*f,z=2.6+(-1.55-2.6)*f,gone=hypot(x+13,z-2.6)
     a.stand(x,z,look([-13,2.6],[-19.35,-1.55]));a.walk(gone*PI/.55,f<.995?min(1.2,.25+5*(1-f)):0);a.lift(true);basket.visible=hung=true
    },finish(){actors.lojzik.stand(-19.35,-1.55,look([-19.35,-1.55],rail));play.put(...rail,look(rail,[-19.35,-1.55]))}},
   {...talk([lo,'Vždyť je to jenom socha, strýčku. Nač tu vlastně je?',['lojzik-2',20.45,24.1,6.5]],[me,'To je dobrá otázka, Lojzíku. Dobře si ji schovej.',['flower',15.15,19.05,6]]),
    view:who=>who===me?over([-19.35,-1.55],rail,-1,1.5):over(rail,[-19.35,-1.55],1,1.1,.95,.15),
    finish(){done.add('kvet');store();refresh();actors.lojzik.stand(...around.lojzik,look(around.lojzik,knees));play.land(-20.1,-.6,PI-.2)}}],
  zpev:[{end:3.7,pose:down,begin(){play.put(...knees,facing);for(const a of Object.values(actors))a.lift?.(false);putDown();actors.lojzik.stand(...around.lojzik,look(around.lojzik,knees))},
    view:()=>shot([-18.3,1.35,-2.35],[-20.4,.95,-1.1],.012*play.time,1.3)},
   {memory:villages,voice:['memory-villages',0,29.47],end:30.6,pose:plays,walk:during.walk,begin(){folk.gather(onlookers,knees,true);gathered()}},
   free,
   speak(talk([guardName,'Slyšíte? Na náměstí se nehraje! Máte povolení?',['dispute-1',3.95,8.42,-5]],[me,'K modlitbě? To jsem nevěděl, že se na ni v Brně dává.',['dispute-1',8.5,12.75,0]]),talking),
   // Only now his hands leave the accordion.
   {end:1.5,crowd:true,pose:arguing,begin(){audio.packSound()},view:below,act:dt=>officer.rest(look(route[0],knees),dt)},
   dispute,
   {end:2.2,crowd:true,pose:arguing,begin:chuckle,view:()=>play.time<1.1?views.dav():below(),act(dt){officer.rest(look(route[0],knees),dt);stern();blush(smoothstep(play.time,.2,1.8))},finish(){blush(1)}},
   {...talk([guardName,'Dost! Předpis je předpis. Přestanete, nebo půjdete do šatlavy.',['dispute-3',0,5.68,-2.5]],[me,'Vy máte svůj předpis. Já mám taky jeden: Bez přestání se modlete.',['dispute-3',5.8,12.25,1.3]],[guardName,'Takže nepřestanete.',['dispute-3',12.35,14.35,-3]],
     [me,'Ne. Ale utíkat vám nebudu. Jen tu písničku dokončím.',['dispute-3',14.4,19.1,2]]),crowd:true,pose:arguing,act:stern,view:arguedView},
   // The last phrase, nobody hurries him and nobody can take it away.
   {mouse:true,end:Infinity,crowd:true,pose:plays,singing:tune.singing,offer:'',press(){},visible:on=>tune.visible(on),
    begin(){document.body.classList.add('singing');officer.set(...over5,look(over5,knees));tune.finale()},finish(){document.body.classList.remove('singing');tune.stop();officer.set(...route[0],look(route[0],knees))},
    walk(dt){clock+=dt;tune.update(dt)},act(){stern();if(tune.over)play.next()},view:()=>shot([-19.8,1.12,-2.75],[-20,1.02,-.6],0,1.3)},
   {...talk([me,'Tak. Teď můžeme jít.',['dispute-4',0,2.15,4.5]],[an,'Ale on nic neudělal!',['dispute-4',2.16,4.27,1.5]],[me,'Neboj se, Anežko. Pan strážník dělá, co musí. A já taky.',['dispute-4',4.27,9.45,3]],
     [guardName,'A tu skříňku si vezměte. Hlídat vám ji nebudu.',['dispute-4',9.5,13.2,-2.5]]),crowd:true,pose:arguing,view:arguedView,
    act(dt){officer.rest(look(route[0],knees),dt);blush(1-smoothstep(play.time,1,9))}},
   {end:Infinity,crowd:true,pose:arguing,offer:'Vzít almárku a harmoniku',begin(){blush(0)},view:()=>shot([-22.2,1.7,.35],[-20,.8,-1],0,1.3)},
   {end:.5,cut:'out',pose:arguing,view:()=>shot([-22.2,1.7,.35],[-20,.8,-1],0,1.3),finish(){leaveHat();rise();done.add('zpev');store()}},
   {end:2.6,cut:'in',begin(){leaving=true;folk.scatter();play.put(-19.5,-.35,look([-19.5,-.35],route[0]));audio.packSound('case-back')},view:()=>shot([-22.7,1.6,-1.2],[-19.3,.85,-.4],.02*play.time,1.3),
    finish(){play.land(-19.5,-.35,look([-19.5,-.35],route[1]));walk()}}],
  satlava:[{end:3,cut:'out',begin(){play.put(...inside,PI/2);officer.set(-3.55,7.2,PI-.5);sounds=0},view:doorway,
    act(dt,t){if(t>.7&&sounds<1){sounds=1;audio.gateSound(false)}}},
   {end:5.2,black:true,view:doorway,begin(){sounds=0},act(dt,t){
     for(const [i,[at,play]] of [[.9,()=>audio.gateSound(true)],[2.6,()=>audio.lockSound(true)],[3.9,()=>audio.lockSound(false)]].entries())if(sounds===i&&t>=at){sounds=i+1;play()}
    },finish(){officer.man.away();done.add('satlava');store();folk.scatter();home();hat.visible=held=false;actors.anezka.hands(null);actors.anezka.lift(false);refresh()}}]
 })
 function rise(){instrument.root.visible=false;player.root.userData.hatless=true}

 // ---- On the way with the constable.
 // Šebestián follows a few steps behind on the same curve, by himself. The
 // player looks around, but nobody walks away from the constable.
 const curve=points=>new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),false,'centripetal')
 const track=curve(route),behind=curve([[-19.5,-.35],...route.slice(0,-1),[-5.6,5.6],[-4.75,6.25]]),target=new V()
 let on=false,leaving=false,quiet=0,line=0,arrived=false,trail=0
 function lead(dt){
  if(!on||play.busy)return null
  // Where he should be now: never closer than a good step behind the constable.
  const far=hypot(pos.x-officer.p.x,pos.z-officer.p.z),length=behind.getLength()
  if(arrived||far>1.45)trail=min(length,trail+(arrived?1.25:min(2.1,1.35+(far-1.7)*.9))*dt)
  return behind.getPointAt(trail/length,target)
 }
 // The next metres of both, which the people on the square leave free.
 // The last point is the place where Anežka waits with the hat.
 const ahead=[...Array.from({length:18},()=>new V()),new V(-19.6,0,-.95)]
 function clearing(){
  const a=track.getLength(),b=behind.getLength()
  for(let i=0;i<9;i++){
   track.getPointAt(min(1,((leaving?0:officer.covered)+.45*i)/a),ahead[i])
   behind.getPointAt(min(1,((leaving?0:trail)+.45*i)/b),ahead[i+9])
  }
  return ahead
 }
 function walk(){
  on=true;leaving=arrived=false;trail=0;line=0;quiet=1.4;officer.man.away();officer.set(...route[0],look(route[0],route[1]))
  folk.scatter();refresh()
 }
 const words=[[guardName,'Čtrnáct let sloužím. Ale člověka od modlitby jsem ještě nevedl.',['escort',0,5.08,0]],[me,'Tak jsme na tom stejně. Mě ještě od modlitby nevedli.',['escort',5.12,9.3,-2]],[guardName,'Proč jste prostě nepřestal? Měl byste pokoj.',['escort',9.35,12.85,-.7]],[me,'Já pokoj mám. Vy ho nemáte, pane strážníku.',['escort',12.9,17.2,4.5]]]
 function escort(dt){
  const {p}=officer,far=hypot(pos.x-p.x,pos.z-p.z)
  if(!held&&hypot(pos.x-knees[0],pos.z-knees[1])>4.5)takeHat()
  if(!arrived&&far<4.6)arrived=officer.follow(track,dt,1.35)
  else officer.rest(look([p.x,p.z],[pos.x,pos.z]),dt)
  quiet-=dt
  if(quiet<=0&&line<words.length&&!play.speaking){tell(...words[line++]);quiet=.4}
 }
 // These come before greeting whoever stands close by.
 spots.unshift(
  {near:()=>has(['anezka','lojzik','apolena'])&&!done.has('kvet')&&light.settled&&hypot(pos.x-cx,pos.z-cz)<4.9&&pos.z>cz-1,prompt:()=>'Položit květ',act:()=>play.begin('kvet')},
  {near:()=>done.has('kvet')&&!done.has('zpev')&&close(...knees,1.7),prompt:()=>'Pokleknout',act:()=>play.begin('zpev')},
  {near:()=>on&&arrived&&close(...inside,1.9),prompt:()=>'Vejít do strážnice',act(){on=false;play.begin('satlava')}})
 Object.assign(later,{
  anezka:()=>done.has('klobouk')?['Bráška už sedí v posteli a čte si sám.',['lines-anezka',6.44,9.7,2.9]]:done.has('zpev')?['Klobouk vám pohlídám.',['lines-anezka',4.76,6.42,3.6]]:done.has('kvet')?['Paní Maria má zase kytku.',['lines-anezka',2.6,4.72,3.1]]:null,
  lojzik:()=>done.has('sbohem')?['Vincek přijde do pekárny. Naučíme se číst spolu!',['lojzik-2',27.5,31.24,2.8]]:done.has('zpev')?['Já na to pořád myslím. Nač tu ta socha je.',['lojzik-2',24.15,27.5,9.5]]:null,
  apolena:()=>done.has('sbohem')?['Pustili vás! Já to věděla.',['lines-apolena',5.78,8.5,-3.3]]:done.has('zpev')?['Já si to budu broukat celý den.',['lines-apolena',3.02,5.68,6.4]]:null
 })
 // A saved game comes back in the middle of the afternoon.
 if(done.has('kvet'))flat()
 if(done.has('kvet')&&!done.has('zpev')){actors.lojzik.stand(...around.lojzik,look(around.lojzik,knees));putDown()}
 if(done.has('zpev')){
  rise()
  if(!done.has('satlava')){gathered();putDown();walk();takeHat()}
  else if(done.has('klobouk'))player.root.userData.hatless=false
  else if(done.has('sbohem'))takeHat()
 }
 return {
  get voices(){return done.has('zpev')?3:0},
  // The night borrows the constable, the music and the hat.
  officer,tune,playing,instrument,during:dt=>{clock+=dt},
  waitWithHat(){takeHat();carryHat()},
  hatBack(){held=hat.visible=false;player.root.userData.hatless=false;actors.anezka.hands(null);actors.anezka.lift(false)},
  scatterFriends:home,
  get following(){return on},lead,
  // Where he stands when the game is opened again.
  start:done.has('klobouk')?[-19.9,.6,-1.1-PI]:done.has('sbohem')?[-5.2,6.4,-PI/2]:done.has('zpev')?[-19.5,-.35,look([-19.5,-.35],route[1])]:done.has('kvet')?[-19.9,.6,PI-.2]:null,
  update(dt){
   if(on&&!play.busy)escort(dt)
   folk.clearing(leaving||on&&!play.busy?clearing():null)
   if(held)carryHat()
  }
 }
}
