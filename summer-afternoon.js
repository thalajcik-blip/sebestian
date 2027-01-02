// Afternoon of chapter II: the lads on their way to the dance, the children at
// the old stone cross and the oak cross by the road to Tvarožná. Line times
// follow the script until the recordings arrive.
import * as T from 'three'
import {me,everyone} from './summer-scenes.js'
import {jenikLook} from './spring-children.js'
import {sis,praise} from './summer-forenoon.js'
import {answers} from './summer-answers.js'
import {oakCross,processionCross,plumbLine,cover,leaning,rung,armAt,heapAt} from './summer-cross.js'
import {heave,gusts} from './summer-heave.js'
import {wreath} from './summer-wagon.js'
import {pit} from './summer-road.js'
import {kit} from './spring-props.js'
import {felled} from './summer-logs.js'
import {trail} from './summer-trail.js'
import {digging} from './summer-labour.js'
import {groom} from './summer-carpenter.js'
import {costume,dress,taller} from './summer-lads.js'
import {hands as jointed} from './summer-hands.js'
import {doorstepSeat} from './bench.js?seat'

const {sin,cos,PI,abs,min,max,atan2,hypot}=Math,{smoothstep,lerp,clamp}=T.MathUtils
const girl='Kačenka',boy='Jeník',carpenter='Tesař',neighbour='Soused'
const lads=['Tonda','Matěj','Vojta','Jirka']
const greeting=[
 [0,'Chasa','',['laugh',0,1.55]],
 [1.6,'Tonda','Strýčku Šebestiáne! Jdete s námi k muzice? Hrají až do noci!',['chasa-1',0,4.87]],
 [6.52,'Matěj','Nebo nám jdete kázat? Dneska je pouť, ne půst.',['chasa-1',4.87,9.2]]
]
const promise=[
 [0,'Tonda','Tak dobře, strýčku. Kořalku ne. Ale tancovat budeme!'],
 [4.68,me,'Tancujte, hoši. Jen ať se v pondělí nemusíte stydět.'],
 [9.88,'Matěj','A karty?'],
 [10.98,me,'Karty nech doma, Matěji. Ty berou peníze rychleji než kořalka. Vím, o čem mluvím.'],
 [17.13,'Jirka','Zapište nás všechny čtyři. Ať to máme za sebou.'],
 [20.17,me,'Pán Bůh zaplať. A než půjdete, potřebuju osm rukou. Povezeme sem kříž.'],
 [26.1,'Tonda','Tak to počkáme. Muzika nám neuteče.']
]
const found=[
 [0,girl,'Strýčku, mamka říkala, že dospělí budou něco slibovat. Můžeme taky?'],
 [5.93,boy,'A tenhle křížek jsme našli ve zvonici. Prý je váš.']
]
const prayer=[
 [0,girl,'Strýčku, co je vám?'],
 [2.72,me,'Nic, Kačenko. Jen jsem si na někoho vzpomněl. Pomodlíme se za ni, ano? A potom budeme zpívat.']
]
const children=[
 [0,me,'Děti nemusí slibovat jako dospělí. Ale můžete slíbit něco jiného.'],
 [5.95,me,'Že do šenku chodit nebudete. A že se každý den pomodlíte: Anděle Boží, strážce můj.'],
 [14.5,girl,'To zvládneme. Viď, Jeníku?'],
 [17.2,boy,'A půjdeme s křížkem jako vy kdysi? Od kříže ke kříži?'],
 [21.95,me,'Půjdeme. A u posledního kříže uvidíte.']
]
const master=[
 [0,me,'Pozdrav Pán Bůh, mistře Hladíku.'],
 [2.85,carpenter,'Dejž to Pán Bůh, Šebestiáne. Už tě vyhlížím. Pojď, něco ti ukážu.']
]
const oak=[
 [0,me,'Ten se vám povedl. Když jsem vás o něj prosil, takový krásný jsem nečekal.'],
 [6.6,carpenter,'Celý týden jsem na něm dělal. Je z dubu. Smrk by do dvaceti let shnil, dub vydrží i sto.'],
 [15.75,me,'Tak ať lidem i za sto let připomíná, co slíbili. Pomůžete nám ho postavit, i když je neděle?'],
 [23.1,carpenter,'Tesat v neděli nebudu. Ale postavit kříž a pomodlit se u něj, to přece robota není.']
]
export const pipeMemory={
 year:'asi 1814–1817',title:'Dýmka a muzika',hint:'Odpoledne si všimni Tondovy dýmky.',
 lines:[
  [0,'Koupil jsem si dýmku, abych byl jako ostatní. Ani mi nechutnala. Chtěl jsem být dospělý.'],
  [7.75,'Táta mě káral, ale nezakázal mi to. Myslel si, že mladým se musí v něčem povolit.'],
  [14.3,'Zpíval jsem a tancoval u muziky až dost. Na hodech jsem byl i stárkem.'],
  [20.1,'Jednou na pouti v Tvarožné jsem prohrál spoustu peněz. Táta, který šetřil každý krejcar, se strašně rozzlobil.'],
  [28.3,'Tehdy jsem se poprvé zastyděl. Ne za tanec. Za to, kam mě to táhlo.']
 ],
 art:[
  [0,'pipe','První dýmka'],
  [1,'scolding','Táta mě káral'],
  [2,'feast','Stárek na hodech'],
  [3,'cards','Karty na pouti v Tvarožné'],
  [4,'shame','Večer v zápraží']
 ]
}
export const aweMemory={
 year:'1817–1821',title:'Bázeň',hint:'Zastav se s dětmi u starého kříže u zvonice.',
 lines:[
  [0,'Jednou při muzice, uprostřed tance, jedno děvče náhle upadlo. Přímo před mýma očima.'],
  [8.45,'Hudba utichla. A ona už nevstala.'],
  [13.3,'Tu noc jsem nespal. Ne že by tanec byl hřích. Ale poprvé jsem se ptal, na co ten svůj život vlastně mám.'],
  [22.4,'Chtěl jsem žít jinak. Jenže co by řekla chasa? Že jsem svaťoušek. Ta bázeň byla horší než každé strašidlo.'],
  [32.3,'Pomohl mi táta. Už mě nekáral. Jen klečel hodinu i dvě při modlitbě. To byla tichá výzva.'],
  [40.85,'Tak jsem začal chodit na odpolední požehnání do Tvarožné. Za každého počasí. A jiní šli se mnou.'],
  [47.7,'A celý svět mi najednou připadal jako v rajské ozdobě. Každý klas, každá kytka na mezi.'],
  [55.6,'Později jsem v neděli chodil s tímhle křížkem od jednoho kříže k druhému a třetímu. A děti zpívaly se mnou.']
 ],
 art:[
  [0,'lanterns','Muzika při lampáších'],
  [1,'silence','Hudba utichla'],
  [2,'ribbon','Noc v zápraží'],
  [4,'kneeling','Tichá výzva'],
  [5,'rain','Na požehnání do Tvarožné'],
  [7,'wayside','S křížkem a s dětmi']
 ]
}
export const wreathMemory={
 year:'1835',title:'Věnec pro Nevěstu',hint:'Zavěs věnec na nový kříž u cesty do Tvarožné.',
 lines:[
  [0,'Roku 1835, po žních, mi nádeníci upletli věnec z polního kvítí a z klasů. Pohostil jsem je, jak se patří.'],
  [10.2,'V neděli šlo procesí z Tvarožné na kopeček ke kapli Panny Marie Sněžné.'],
  [15.12,'Všichni muži šli s klobouky v ruce. Jen já jsem měl na hlavě ten věnec.'],
  [20.1,'Lidé se divili, ale nesmáli se. Znali mě.'],
  [23.7,'V kapli jsem ho položil před obraz Matky Boží a řekl: Nevěsto má, dávám ti ten věnec, který jsem dostal od svých nádeníků.'],
  [32.3,'Lidé se ptali, proč se nežením. Já už nevěstu měl.']
 ],
 art:[
  [0,'harvest','Věnec od nádeníků'],
  [1,'procession','Procesí na kopeček'],
  [4,'chapel','Před obrazem Matky Boží'],
  [5,'sunset','Cesta zpátky']
 ]
}
// Where everybody stands: x, z and the direction they face.
const waiting=[[16.75,-9.35,.08],[17.75,-9.55,-.15],[18.6,-9.05,-.6],[15.95,-8.8,.6]]
const logAt=[20.75,-17.1],seats=[19.65,20.4,21.15,21.85]
const pulling=[[20.68,-10.05,PI],[20.16,-9.25,PI],[20.16,-15.5,0],[20.68,-16.3,0]]
const byBelfry=[[-5.3,-3.05,PI/2-.1],[-5.35,-4.2,PI/2+.15]]
const byPit=[[18.5,-10.85,2.3],[19.15,-10.35,2.55]]
const byWell=[[.7,-5.35,.5],[-.25,-5.5,.8]]
// Behind the barn: the carpenter's log and where he sits, rises and uncovers.
const blockAt=[3.45,21],rest=[3.5,21.12,.55],risen=[3.95,21.55,1.35],byFoot=[1.02,20.05,1.95]
const oakAt=[2.6,.33,19.3],loading=[10,20,PI],parked=[17.1,-20.2,-PI/2]
// The song of the children: four phrases of sixteen beats. In the third one
// the flute plays alone, and they take a breath after every fourth beat.
const beat=.8,singing=t=>{
 const n=t/beat%64,b=n%16
 return n>=32&&n<48||b>14||b<8&&b%4>3.75?0:.32+.3*sin(PI*(b%1))
}

function pipe(parent){
 const k=kit()
 k.stick(0x3a2416,[0,0,0],[0,.015,.19],.009,.007)
 k.piece(new T.CylinderGeometry(.027,.02,.075,16),0xe8dfca,0,.022,-.018)
 k.piece(new T.CylinderGeometry(.02,.02,.006,14),0x2a1710,0,.06,-.018)
 k.piece(new T.CylinderGeometry(.0285,.0285,.01,16),0xb99a55,0,.053,-.018)
 return k.build(parent)
}
export function afternoon({play,bench,obstacles,audio,touch,wood,done,refresh,ground,early,after}){
 const {scene,cam,pos,player,shot,views,scenes,places,close,tell,begin,mark,put}=play
 const {father,boy:franta,horses,home,garland}=early
 const [px,pz]=pit
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0)
 // Jointed hands: at the rope the fists close, a pipe is cupped in one hand.
 function roped(a,hand){
  const work=a.work,wrists=[-1,1].map(s=>v(.008*s,-.295,.061))
  const fists=[-1,1].map(s=>({s,fingers:v(0,0,0),thumb:v(0,0,0),palm:v(0,0,0)}))
  let hauling=false
  a.work=pose=>{
   hauling=!!pose?.along
   // Leaves alone a wrist that somebody else leads.
   if(hauling||pose?.pipe){
    a.root.userData.palms=wrists
    hauling?hand.hold('rope'):hand.hold('bowl',1)
   }else if(a.root.userData.palms===wrists){a.root.userData.palms=null;hand.hold('loose')}
   if(!hauling){work(pose);return}
   // The rope runs through the fists towards the man's front, so the wrists
   // stay below it with the thumbs ahead.
   const yaw=a.root.rotation.y
   work({...pose,hands:fists.map(({s,fingers,thumb,palm},i)=>{
    fingers.set(...pose.upright?[-.5*s,.1,.85]:[-.78*s,.36,.4]).applyAxisAngle(up,yaw)
    if(pose.upright)fingers.addScaledVector(pose.along[i],-fingers.dot(pose.along[i])/pose.along[i].lengthSq())
    fingers.normalize()
    thumb.copy(pose.along[i]);thumb.addScaledVector(fingers,-thumb.dot(fingers)).normalize()
    palm.crossVectors(fingers,thumb).multiplyScalar(s)
    return pose.hands[i].clone().addScaledVector(fingers,-.085).addScaledVector(palm,-.026)
   })})
  }
  play.extras.push(()=>{if(hauling&&a.on)for(const f of fists)hand.turn(f.fingers,f.thumb,f.s)})
 }
 const chasa=lads.map(name=>{
  const a=play.man(name,costume(name),true)
  a.hand=dress(a.root,name,doorstepSeat.height)
  roped(a,a.hand)
  a.group='Chasa'
  return a
 })
 const [tonda]=chasa,briar=pipe(scene)
 // Thin smoke while Tonda's pipe is lit.
 const puff=document.createElement('canvas');puff.width=puff.height=32
 const c=puff.getContext('2d'),soft=c.createRadialGradient(16,16,1,16,16,16)
 soft.addColorStop(0,'#ffffffb0');soft.addColorStop(1,'#ffffff00');c.fillStyle=soft;c.fillRect(0,0,32,32)
 const smoke=Array.from({length:4},()=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(puff),transparent:true,depthWrite:false,opacity:0}))
  scene.add(s);return s
 })
 {
  const bowl=v(0,0,0),lips=v(0,0,0),low=v(0,0,0),held=v(0,0,0),pointing=v(0,0,0),thumb=v(0,0,0),inward=v(0,0,0)
  const face=tonda.root.getObjectByName('head'),chewing=face.morphTargetInfluences
  // He draws on the pipe for a while and takes it out of his mouth to speak.
  let drawn=1,quiet=9,smoking=false
  play.extras.push((dt,t)=>{
   const lit=tonda.on&&!done.has('chasa')&&tonda.near(16)
   briar.visible=tonda.on&&!done.has('chasa')
   if(!briar.visible){
    if(smoking){smoking=false;tonda.work(null)}
   }else{
    smoking=true
    quiet=chewing[0]>.05?0:quiet+dt
    const want=play.step&&play.step.offer||quiet>1.6&&t%13<8?1:0
    drawn+=(want-drawn)*(1-Math.exp(-4.5*dt))
    face.parent.updateWorldMatrix(true,false)
    face.parent.localToWorld(lips.set(.004,.0535,.136))
    const a=tonda.root.rotation.y,turned=p=>p.applyAxisAngle(up,a)
    // From the lips to the bowl, in the mouth and before the chest.
    turned(held.set(.045,-.075,.165)).add(lips)
    turned(low.set(.13,-.25,.2)).add(lips)
    briar.position.lerpVectors(low,held,drawn)
    // The bowl rests in the curled fingers with its rim above them.
    turned(pointing.set(-.52,.34,.72)).normalize()
    turned(thumb.set(.12,.95,-.1));thumb.addScaledVector(pointing,-thumb.dot(pointing)).normalize()
    inward.crossVectors(pointing,thumb)
    const cup=p=>p.addScaledVector(pointing,.083).addScaledVector(inward,.046).addScaledVector(thumb,.03)
    briar.lookAt(lips);briar.updateMatrixWorld()
    briar.localToWorld(bowl.set(0,.022,-.018)).sub(briar.position)
    const reach=cup(low.set(0,0,0)).negate().add(briar.position).add(bowl)
    tonda.work({pipe:true,hands:[null,reach.clone()]})
    tonda.hand.turn(pointing,thumb)
    // It goes where the hand really is.
    tonda.hand.wrist.getWorldPosition(briar.position)
    cup(briar.position).sub(bowl)
    briar.lookAt(lips)
   }
   smoke.forEach((s,i)=>{
    s.visible=lit
    if(!lit)return
    const f=(t*.32+i/4)%1
    briar.getWorldPosition(bowl)
    s.position.set(bowl.x+.06+(.42+.05*sin(t+i*2))*f,bowl.y+.04+.4*f,bowl.z+.12*f)
    s.scale.setScalar(.025+.13*f)
    s.material.opacity=.2*sin(PI*f)
   })
  })
 }
 const kacenka=play.kid(girl,true,{portrait:'kacenka',scale:.0111,staff:true}),jenik=play.kid(boy,false,{...jenikLook,scale:.0102}),kids=[kacenka,jenik]
 const hladik=play.man(carpenter,{vest:false,shaven:true,trousers:0x57452f,size:[1.17,1.01,1.17]},true),curls=groom(hladik.root)
 const soused=play.man(neighbour,{vest:0x363b30})
 roped(soused,jointed(soused.root))
 // A felled trunk by the pit where the lads wait.
 felled(scene,{x:logAt[0],z:logAt[1]-.12,from:-1.55,to:1.6,seed:11,
  knots:[[-.72,1.15,.085],[.55,1.35,.075,.11],[1.18,-1.2,.09],[-1.2,-1.05,.08,.1],[.05,2,.07]]})
 obstacles.push([logAt[0],0,logAt[1]-.1,3.2,.5,.5])

 // The log behind the barn where the carpenter waits.
 felled(scene,{x:blockAt[0],z:blockAt[1],from:-.85,to:.8,seed:29,
  knots:[[-.5,1.2,.08,.09],[.42,1.45,.085],[-.1,-1.25,.08]]})
 obstacles.push([blockAt[0],0,blockAt[1],1.65,.5,.46])

 const canvas=cover(scene,oakAt)
 const cross=oakCross(scene),staff=processionCross(scene),hung=wreath(scene),ladder=leaning(scene,pit)
 const lying=[0,0,0,-9,.4,-9],post=[px,0,pz,-9,3,-9],leant=[px-.42,0,ladder.z,-9,2,-9]
 obstacles.push(lying,post,leant)
 hung.root.scale.setScalar(1.35);hung.root.visible=false
 const gauge=plumbLine(touch),team=heave(touch),gale=gusts(scene,pit),spade=digging(kit,scene)
 // What Šebestián carries: 'cross', 'wreath' or nothing.
 let bearing=null,leading=false
 const grip=new T.Vector3()
 // On its peg, or anywhere on the way there. swing turns it around the peg.
 const hangs=v(px-.14,armAt,pz)
 function hangWreath(at=hangs,swing=0){
  hung.root.visible=true
  hung.root.position.set(at.x,at.y+.165*(1-cos(swing)),at.z+.165*sin(swing))
  hung.root.rotation.set(-swing,0,PI/2,'XYZ')
 }
 const leanLadder=on=>{ladder.mesh.visible=on;leant[3]=leant[5]=on?.32:-9}
 // The small cross stands in Kačenka's hands or in Šebestián's.
 function hold(who){
  const a=who.root.rotation.y
  who.hold(true)
  staff.visible=who.on
  // Between her fists, see hold() in spring-children.js.
  staff.position.set(who.root.position.x+.2*sin(a),0,who.root.position.z+.2*cos(a))
  staff.rotation.set(0,a,0)
 }
 const upright=on=>{post[3]=post[5]=on?.2:-9}
 // Puts everybody where the finished tasks leave them.
 function stage(){
  const noon=done.has('forman')&&done.has('sousedka'),met=done.has('chasa'),sung=done.has('deti'),stands=done.has('tesar'),over=done.has('kriz')
  leading=false;idle()
  for(const a of [...chasa,...kids,hladik,soused])a.away()
  if(noon&&!over)chasa.forEach((a,i)=>{
   if(met)a.stand(seats[i],logAt[1],[.12,-.05,.1,-.15][i],true)
   else a.stand(...waiting[i])
  })
  if(met&&!over)kids.forEach((k,i)=>k.stand(...(sung?byPit:byBelfry)[i]))
  staff.visible=false
  if(kacenka.on)hold(kacenka)
  if(sung&&!over){
   if(stands){
    hladik.stand(22.1,-14.7,-.7);soused.stand(19.9,-9.3,2.8)
   }else hladik.stand(...rest,true)
  }
  if(stands){
   horses.harness(...parked)
   father.stand(18.75,-18.3,1.9);franta.stand(18.5,-17.2,1.9)
  }else home()
  const lies=!stands
  if(lies)cross.lie(...oakAt)
  else cross.stand(pit)
  lying[0]=3.9;lying[2]=19.3;lying[3]=lies?4:-9;lying[5]=lies?1.2:-9
  cross.logs.visible=canvas.cloth.visible=lies
  if(lies)canvas.pull(0)
  wear()
  cross.tie(null)
  ground.fill(stands?1:0)
  upright(stands)
  leanLadder(stands&&!over)
  hung.root.visible=over
  if(over)hangWreath()
  // The children go home over the green and play by the well.
  if(over&&!done.has('senk'))kids.forEach((k,i)=>k.stand(...byWell[i]))
  if(bearing!=='wreath'||over)bearing=null
  after()
 }

 function toLad(who,t,wide){
  const i=lads.indexOf(who)
  if(who===me)shot([17.5,1.62,-8.85],[17.2,1.5,-7.55])
  else if(wide||i<0)shot([18.75,1.75,-6.2],[17.15,1.15,-8.9],.004*t)
  else{
   const [x,z]=waiting[i]
   const y=taller(who)
   shot([x+(17.2-x)*.5+.22,1.56+y,z+1.25],[x,1.42+y,z],0,1.12)
  }
 }
 // On a tall screen the barn wall leaves no room to step back, so the camera
 // looks along the road.
 const along=(t,a=[17.5,2.4,-7.1],b=[20.5,1.35,-13.1])=>cam.aspect<1&&(shot(a,b,.006*t,1),true)
 Object.assign(views,{
  chasa:toLad,
  pipe(who,t){
   const {x,y,z}=briar.position
   shot([x+.3,y+.12,z+.62],[x,y+.05,z],.04*min(6,t),1.3)
  },
  deti(who,t,first){
   if(first)shot([-2.35,1.7,-1.75],[-5,1.05,-3.7],.004*t)
   else if(who===girl)shot([-4.1,1.3,-2.3],[-5.3,1.18,-3.05],0,1.3)
   else if(who===boy)shot([-4.1,1.25,-4.75],[-5.35,1.08,-4.2],0,1.15)
   else shot([-5.05,1.42,-3.5],[-3.75,1.5,-3.65])
  },
  staff(who,t){shot([-3.95,1.62,-2.75],[-5.05,1.62,-3.1],.03*min(6,t))},
  tesar(who,t,first){
   if(first)shot([2.35,1.7,23.6],[4.35,.85,20.9],.006*t,1.25)
   else shot([5.75,1.58,20.95],[3.95,1.42,21.55],0,1.2)
  },
  dub(who){
   if(who===carpenter)shot([2.35,1.6,21.15],[1.02,1.45,20.05],0,1.3)
   else shot([2.1,1.5,19.25],[3.45,1.42,20.1],0,1.3)
  },
  krizi(who,t){
   if(who===carpenter)shot([20.88,1.56,-12.3],[21.5,1.42,-14.1],0,1.2)
   else if(!along(0))shot([15.75,1.95,-12.4],[20.6,1.68,-13],.01)
  }
 })

 // The carpenter rises, takes his cap off and from then on works bareheaded.
 const cap=hladik.root.getObjectByName('cap'),brow=cap.parent,crown=[cap.position.clone(),cap.quaternion.clone(),cap.scale.clone()]
 const cupped=jointed(hladik.root,0xe6b294,{kinds:['loose','brim','rope'],bare:true})
 cupped.show(false);roped(hladik,cupped)
 function wear(){
  brow.add(cap)
  cap.position.copy(crown[0]);cap.quaternion.copy(crown[1]);cap.scale.copy(crown[2])
  hladik.raise(null);hladik.grasp(null)
  if(taking){taking=false;hladik.work(null);hladik.root.userData.palms=null;cupped.show(false)}
  curls.cover(!greeted&&!done.has('tesar'))
 }
 // The hand on the cap, in the space of the head: from the front and a little
 // from his left, fingers over the crown and the thumb below the peak.
 const tilt=.49,from=.42,peak=v(.15*sin(from),.199,.022+.155*cos(from))
 const gripAlong=v(-sin(from)*cos(tilt),sin(tilt),-cos(from)*cos(tilt)),gripUp=v(cos(from),0,-sin(from))
 // Then before the belly, fingers across and the thumb on top.
 const restAlong=v(-.88,-.12,.36).normalize(),restUp=v(-.1,1,.05)
 // An orientation of the hand from its fingers and its index finger's side.
 const frame=(along,up)=>{
  const y=along.clone().normalize().negate(),z=up.clone().addScaledVector(y,-up.dot(y)).normalize()
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v(0,0,0).crossVectors(y,z),y,z))
 }
 const size=1.12,palmOf=q=>v(-1,0,0).applyQuaternion(q)
 const gripped=frame(gripAlong,gripUp),resting=frame(restAlong,restUp)
 // From the peak of the cap to the wrist, still in the space of the head.
 const toWrist=v(0,0,0).addScaledVector(gripAlong,-.055*size).addScaledVector(palmOf(gripped),-.052*size)
 const headSize=hladik.root.scale.clone(),toCap=crown[0].clone().sub(peak).multiply(headSize).sub(toWrist).applyQuaternion(gripped.clone().invert())
 const capTurn=gripped.clone().invert().multiply(crown[1])
 const takes={up:0,down:0},wristAt=v(0,0,0),facing=new T.Quaternion(),hold1=new T.Quaternion(),point=v(0,0,0),ahead=v(0,0,0),above=v(0,0,0)
 let taking=false
 const rises=2.85
 let greeted=false
 const welcome={lines:master,voice:['tesar',0,9.75],end:10.2,view:'tesar',cut:'out',
  begin(){audio.voices?.effects.prepareRoad();greeted=false;wear();hladik.stand(...rest,true);taking=true;cupped.show(true);cupped.hold('loose')},
  act(dt,t){
   if(t<rises)return
   if(!greeted){greeted=true;hladik.stand(...risen);hladik.root.userData.palms=[null,v(.008,-.295,.061)]}
   const up=takes.up=smoothstep(t,rises+.05,rises+.8),down=takes.down=clamp((t-rises-1)/1.35,0,1)
   const f=smoothstep(down,0,1),yaw=hladik.root.rotation.y
   facing.setFromAxisAngle(v(0,1,0),yaw)
   if(up>.35)cupped.hold('brim',1)
   if(!down){
    // The hand follows the head until it has the cap.
    brow.getWorldQuaternion(hold1)
    wristAt.copy(brow.localToWorld(point.copy(peak))).add(point.copy(toWrist).applyQuaternion(hold1))
    from0.copy(wristAt);turn0.copy(hold1).multiply(gripped)
    hold1.copy(turn0)
   }else{
    // Up from the head first, then forward and down in an arc.
    const p=k=>point.set(...k).applyQuaternion(facing),g=1-f
    const end=ahead.set(.2,1.19+.006*sin(t*1.9),.41).applyQuaternion(facing).add(hladik.root.position)
    wristAt.copy(from0).multiplyScalar(g*g*g)
     .addScaledVector(above.copy(from0).add(p([0,.24,.05])),3*g*g*f)
     .addScaledVector(above.copy(end).add(p([.05,.38,.2])),3*g*f*f)
     .addScaledVector(end,f*f*f)
    hold1.copy(turn0).slerp(turn1.copy(facing).multiply(resting),smoothstep(f,.2,1))
   }
   hladik.work({hands:[null,wristAt.clone()],grip:up})
  }
 }
 const from0=v(0,0,0),turn0=new T.Quaternion(),turn1=new T.Quaternion()
 // After the pose: the wrist turns and the cap goes where the hand really is.
 play.extras.push(()=>{
  if(!taking||!greeted)return
  cupped.turn(ahead.set(0,-1,0).applyQuaternion(hold1),above.set(0,0,1).applyQuaternion(hold1),1,takes.up)
  if(!takes.down)return
  if(cap.parent===brow){curls.cover(false);cap.visible=true;scene.add(cap);cap.scale.copy(crown[2]).multiply(headSize)}
  cupped.wrist.getWorldPosition(cap.position).add(point.copy(toCap).applyQuaternion(hold1))
  cap.quaternion.copy(hold1).multiply(capTurn)
 })
 // Everybody at work gives up his pose when the scene moves on.
 const crewmen=[...chasa,hladik,soused,father]
 const idle=()=>{for(const a of crewmen)a.work(null);spade.show(false)}
 // Knees and back of a man who reaches down for something on the ground.
 const crouch=(legs,back=legs)=>({drop:.4*legs,stoop:1.08*back,shift:-.13*max(legs,back)})
 // A point on the cross, in the world.
 const on=(x,y,z)=>{cross.root.updateWorldMatrix(true,false);return cross.root.localToWorld(v(x,y,z))}
 const hem=v(0,0,0),hemFrom=oakAt[0]-.95,hemTo=oakAt[0]-heapAt,dropped=4.15
 // Then Šebestián walks up to the timber, bends down, strokes the grain there
 // and back, pats it and turns to the carpenter.
 const comes=4.7,stops=6.6,bends=6.9,touches=7.9,leaves=10.3,risesBy=11.2
 const enters=[4.9,20.8],beside=[3.5,20.05],top=oakAt[1]+.09
 const grain=v(0,0,0)
 const effects=audio.voices?.effects
 let cloth=null,patted=false
 const uncover={end:12,skip:'Přeskočit',cut:'in',
  begin(){
   greeted=true;wear();idle();hladik.stand(hemFrom-.42,19.42,PI/2)
   pos.set(5.75,0,20.75);player.root.rotation.y=PI+.9
   cloth=null;patted=false
  },
  act(dt,t){
   // He bends for the hem, straightens up with it and walks backwards.
   const f=smoothstep(t,1.35,3.45),down=smoothstep(t,.1,.85)*(1-smoothstep(t,.95,1.5)),lay=smoothstep(t,3.4,3.95)*(1-smoothstep(t,4.1,4.7))
   const x=lerp(hemFrom,hemTo,f),low=max(down,lay),busy=t>.9&&t<dropped
   hem.set(x+.02,lerp(.86,.1,max(1-smoothstep(t,.95,1.5),smoothstep(t,3.4,3.95))),19.42)
   canvas.pull(f,busy?hem:null)
   if(!cloth&&t>=1.4&&t<2)cloth=effects?.start('canvas')
   if(!patted&&t>=10.02){patted=true;effects?.start('oak-pat')}
   if(t<4.7){
    const tug=sin(PI*f)
    hladik.stand(x-.42,19.42,PI/2)
    hladik.work({...crouch(low),drop:.4*low+.09*tug,stoop:1.08*low-.13*tug,walked:x,stride:smoothstep(f,0,.08)*(1-smoothstep(f,.92,1)),
     hands:[v(hem.x,hem.y,hem.z+.13),v(hem.x,hem.y,hem.z-.13)],grip:smoothstep(t,.1,.7)*(1-smoothstep(t,dropped,4.6)),at:t<4.2?v(x+.9,.4,19.35):null})
   }else{hladik.work(null);hladik.stand(...byFoot)}
   if(t<stops)return
   const r=player.root.rotation,to=t<risesBy?PI:-PI/2-.2
   r.y+=atan2(sin(to-r.y),cos(to-r.y))*(1-Math.exp(-7*dt))
   if(t<bends||t>=risesBy)return
   const bent=smoothstep(t,bends,touches)*(1-smoothstep(t,leaves,risesBy)),pat=t>9.8?abs(sin(PI*(t-9.8)/.25))*(1-smoothstep(t,10.2,10.3)):0
   const along=clamp((t-touches)/1.8,0,1)
   grain.set(lerp(pos.x+.27,pos.x+.14+.21*cos(2*PI*along),bent),lerp(.8,top+.07+.05*pat,bent),lerp(pos.z-.14,oakAt[2]+.02,bent))
   player.leanTo(pos,grain,r.y,.8*bent,-.3)
  },
  // The step has to reach the walk cycle, or he would glide.
  walk(dt,delta){
   const t=play.time
   if(t<comes)return
   const f=1-(1-min(1,(t-comes)/(stops-comes)))**1.5,x=lerp(enters[0],beside[0],f),z=lerp(enters[1],beside[1],f)
   if(pos.x>enters[0]+.5)player.root.rotation.y=atan2(beside[0]-enters[0],beside[1]-enters[1])
   else delta.set(x-pos.x,0,z-pos.z)
   pos.set(x,0,z)
  },
  view(who,t){
   if(t<comes)shot([3.7,1.95,23.3],[2.65,.62,19.5],.012*t)
   else shot([5.85,1.52,20.15],[3.55,.82,19.85],.008*(t-comes),1.25)
  },
  finish(){cloth?.(.2);canvas.pull(1);idle();hladik.stand(...byFoot);pos.set(beside[0],0,beside[1]);player.root.rotation.y=-PI/2-.2}
 }

 // Loading: two men take the arms and one the foot. They bend down, lift from
 // the knees, carry the timber to the wagon and push it in over its tail.
 const back=.43,tail=8.2
 function bear(a,side,x,z,pose,gap=back){
  const arm=side!==0,y=arm?armAt-.1:-.62,n=arm?.17:.12,c=side*.53
  a.stand(x+(arm?armAt:-.7)-gap,z+(pose.aside??0)*side+c,PI/2)
  a.work({hands:[on(.06,y,c+n),on(.06,y,c-n)],...pose})
 }
 const lift={end:4.2,skip:'Přeskočit',cut:'in',
  begin(){
   leading=false;idle()
   franta.stand(11.2,21.5,-2.3)
   horses.harness(...loading)
   pos.set(2.6,0,21.75);player.root.rotation.y=PI
   lift.act(0,0)
  },
  act(dt,t){
   const low=smoothstep(t,.15,1.1)
   // The arms leave the logs first, the foot a moment later.
   const rise=k=>smoothstep(t,1.65+k,3.15+k),at=k=>oakAt[1]+.62*rise(k)
   cross.carry(oakAt[0],at(.22),at(0),oakAt[2])
   for(const [a,side,k] of [[hladik,1,0],[father,-1,.04],[soused,0,.22]]){
    // Straining: the legs push first and the back follows.
    const heave=smoothstep(t,1.3+k,1.65+k)*(1-smoothstep(t,2.9+k,3.5+k)),up=rise(k)
    const legs=low*(1-smoothstep(up,0,.8)),spine=low*(1-smoothstep(up,.12,1))
    bear(a,side,oakAt[0],oakAt[2],{...crouch(legs*.86,spine*.86),drop:.344*legs+.03*heave,stoop:.93*spine-.07*up,spread:.05*low,
     tilt:.01*heave*sin(t*23+side),grip:smoothstep(t,.2,1.05),at:t<3.2?v(oakAt[0]+(side?2.6:.4),.4,oakAt[2]):null})
   }
  },
  finish(){idle()},
  view(who,t){shot([6.9,1.5,22.4],[3.9,.82,19.35],.02*t)}
 }
 const letGo=5.62
 let sliding=null
 const slide={end:5.9,skip:'Přeskočit',
  begin(){idle();cross.logs.visible=false;lift.knock=false;sliding=null;slide.act(0,0)},
  act(dt,t){
   const a=smoothstep(t,0,2),b=smoothstep(t,2.15,4.75),x=3.6+1.35*a+2.85*b
   // The head comes to rest on the crossbar at the tail and the foot goes up.
   const foot=.95+.05*a+.5*smoothstep(b,.1,.85),rests=foot+(1.5-foot)*3.15/max(1,tail-x+.7)
   cross.carry(x,foot,lerp(.95,rests,smoothstep(t,.5,1.95)),20)
   const pace=max(smoothstep(t,0,.3)*(1-smoothstep(t,1.75,2)),smoothstep(t,2.15,2.4)*(1-smoothstep(t,4.4,4.75)))
   const push=sin(PI*b),near=min(x,letGo),free=smoothstep(x,letGo-.15,letGo+.55)
   for(const [m,side] of [[hladik,1],[father,-1]])bear(m,side,near,20,{walked:near+.17*side,stride:pace*(1-free),drop:.05+.05*push*(1-free),
    stoop:.2*push*(1-free),grip:1-free,aside:.24*free,at:free>.3?v(x+1,1.5,20):null})
   bear(soused,0,x,20,{walked:x,stride:pace,drop:.05+.07*push,stoop:.3*push,grip:1-smoothstep(t,4.95,5.5)})
   // The recording slides as long as the timber does, then it drops.
   if(!sliding&&t>=2.15&&t<2.6)sliding=effects?.start('oak-load')
   if(!lift.knock&&b>=1){lift.knock=true;if(!sliding)audio.thud()}
  },
  finish(){idle();if(!lift.knock)sliding?.(.2)},
  view(who,t){shot([5.3,1.95,23.6],[7.3,1.1,19.9],.012*t)}
 }
 function drivers(){
  const {x,z}=horses.wagon.position,a=horses.wagon.rotation.y,ax=-cos(a),az=sin(a)
  father.stand(x+1.35*ax,z+1.35*az,atan2(ax,az),true,.5)
  franta.stand(x+.75*ax+.36*az,z+.75*az-.36*ax,atan2(ax,az),false,.75)
 }
 let rolling=null,snorted=false
 const ride={end:6.2,skip:'Přeskočit',cut:'inout',
  begin(){
   idle();hladik.away();soused.away()
   horses.harness(17.15,-1.7,-PI/2)
   cross.ride(horses.wagon);cross.root.position.x=2.2;cross.logs.visible=canvas.cloth.visible=false
   drivers()
   pos.set(18.9,0,-14.5)
   player.root.rotation.y=-.5
   snorted=false;rolling=effects?.start('wagon',.4)??effects?.start('wagon-road',.4,[],5)
  },
  act(dt,t){horses.drive(1.2*dt);drivers();if(!snorted&&t>3){snorted=true;effects?.start('horse-snort')}},
  // The wagon comes to rest over the cut.
  finish(){if(rolling){rolling(.5);effects.start('wagon-stop',.2,[],2.5)}rolling=null},
  view(who,t){shot([19.55,1.75,-12.6],[17.35,1.25,-5.6-.5*t])}
 }
 // The raising: ropes on both sides, two men under the timber.
 const line=20.42,level=1.2
 const flat=1.47,pushers=[[father,1],[hladik,-1]],pullers=[...chasa,soused]
 const joint=v(0,0,0)
 // Hand over hand: each hand takes the rope along, lets go and reaches again.
 // pulled is the length of rope taken in, strain leans the man back. Whenever
 // it rests at a multiple of half a reach, every man has both hands on the rope.
 const reach=.46,phases=[.03,.53,.09,.59,.06]
 const held=.62,front=.43,travel=.23
 const turnOf=(pulled,h)=>((pulled/reach+(h>0?.5:0))%1+1)%1
 // The first man of a side takes the rope where it still comes down from the
 // cross and brings it to the level of the others, so it bends in his fist.
 // Returns the points of the rope in his hands, from the cross on.
 function haul(a,pulled,strain,sway=0,first=0){
  const {x,z}=a.root.position,s=z<-13?1:-1
  const place=c=>v(line,level,z+s*(front-travel*c/held))
  const ahead=v(0,0,s),along=[ahead,ahead],bends=[]
  let taken=null,toward=ahead
  if(first){
   const behind=place(.5)
   toward=cross.knot(-s,v(0,0,0)).sub(behind).normalize()
   taken=behind.clone().addScaledVector(toward,travel*.5/held)
  }
  const grips=[-1,1].map((h,i)=>{
   const c=turnOf(pulled,h),back=c<held?0:smoothstep(c,held,1)
   const p=back?place(held).lerp(taken??place(0),back):place(c)
   if(back)p.y+=.08*sin(PI*back)
   if(taken&&c<.5){
    p.lerp(taken,1-smoothstep(c,0,.42))
    along[i]=cross.knot(-s,v(0,0,0)).sub(p).normalize()
   }else if(taken&&back)along[i]=ahead.clone().lerp(toward,back).normalize()
   if(!back)bends.push([c,p.clone()])
   return p
  })
  const beatOf=sin(pulled/reach*2*PI)
  a.work({hands:grips,along,drop:.07+.08*strain,stoop:-.05-.16*strain-.03*beatOf*strain,twist:(x<line?-1:1)*s*-.16,spread:.05,shift:-.05*strain,tilt:.02*sway,
   walked:.02,stride:1,at:joint})
  return bends.sort((a,b)=>a[0]-b[0]).map(b=>b[1])
 }
 // Behind the last man the rope falls to the stubble.
 const tailOf=s=>{
  const z=(s>0?pulling[3]:pulling[1])[1]+s*.18
  return new T.CatmullRomCurve3([[0,level,0],[.02,level-.05,.22],[.05,.6,.5],[.03,.17,.74],[-.04,.02,1.05],[-.2,.02,1.4],[-.02,.02,1.75],[.22,.02,1.5]]
   .map(([x,y,d])=>v(line+x,y,z-s*d))).getPoints(28)
 }
 const tails=[tailOf(1),tailOf(-1)]
 // Under the timber: the hands follow the arm of the cross and, once it is out
 // of reach, slide down along the post.
 function prop(a,side,fall,low=0){
  const reach=min(armAt-.1,1.62/max(.05,cos(fall))),f=smoothstep(armAt-.1-reach,0,.35)
  const height=lerp(reach,1.3,smoothstep(.45-fall,0,.45)),c=side*lerp(.5,.1,f),n=lerp(.16,.0,f)
  const grips=[on(-.1,height-.05,c+n),on(-.1,height+.12*f-.05,c-n)]
  const x=(grips[0].x+grips[1].x)/2-.45
  a.stand(x,-13+side*lerp(.5,.4,f),PI/2)
  const deep=low*(1-smoothstep(min(...grips.map(p=>p.y)),.25,1.05)),tired=smoothstep(fall,0,.3)
  a.work({...crouch(deep*.95),hands:grips,grip:low,drop:.38*deep+.07*(1-deep)*tired,stoop:1.03*deep+.16*(1-deep)*tired,twist:-side*-.12*f,
   walked:x+side*.09,stride:smoothstep(flat-fall,0,.12)*tired,at:low?v(px,1.2,pz):null})
 }
 function crew(){
  idle()
  chasa.forEach((a,i)=>{a.stand(...pulling[i]);a.raise(null)})
  soused.stand(20.16,-10.85,PI)
  franta.stand(18.2,-15.6,.75)
  kids.forEach((k,i)=>k.stand(...byPit[i]))
  hold(kacenka)
  horses.harness(...parked)
  cross.logs.visible=false
  lying[3]=lying[5]=-9
  player.root.rotation.y=atan2(px-18.9,pz+14.5)
  pos.set(18.9,0,-14.5)
 }
 function ropes(fall,side=0,pulled=0,strain=()=>.3){
  cross.stand(pit,fall,side);joint.copy(on(0,armAt,0))
  const ends=[]
  pullers.forEach((a,i)=>{
   const far=a.root.position.z<-13,first=i===2||a===soused
   const bends=haul(a,pulled+reach*phases[i],strain(far?-1:1,i),0,first)
   if(first)ends[far?0:1]=bends
  })
  cross.tie(ends.map((bends,i)=>[...bends,...tails[i]]))
 }
 const rope={lines:[[0,neighbour,'Já slíbil už ráno po mši. Ale provaz ještě udržím.']],voice:['lines-soused',0,5.34],end:5.74,cut:'in',
  begin(){crew();rope.act(0,0)},
  act(dt,t){
   ropes(flat,0,0,()=>.15+.06*sin(t*1.7))
   for(const [a,side] of pushers)prop(a,side,flat)
  },
  view(){shot([19.05,1.62,-12],[20.25,1.45,-10.7])}
 }
 // The men pull together on the player's word. Every pull takes in rope by
 // whole or half reaches, so between them both hands always hold it.
 const slowly=[0,me,'Pomalu, chlapi. Ať stojí rovně.',['lines-sebestian-2',25.42,27.6]]
 // The men shout beside the voices, so the carpenter can judge the last pull
 // over their next "Hej". The panel shows his words, the empty line of his
 // only moves his mouth.
 const hej=[0,everyone,'Hej…'],rup=[0,everyone,'rup!']
 const shouts=[[3.02,4.15,4.28,5.12],[5.22,6.3,6.44,7.3],[7.38,8.45,8.6,9.45],[9.5,10.58,10.68,11.5],[11.61,12.7,12.82,13.71]]
 const verdicts={clean:[0,1.3,-1.6],good:[1.4,2.75,-.7],early:[2.95,5.3,1],late:[5.45,7.78,.9],stands:[7.88,8.79,-1],perfect:[8.79,11.35,0]}
 // The oak groans under every pull, then settles in the pit.
 const groans=[[0,1.42],[1.6,3.08],[3.2,4.68]]
 let settled=false
 let shout=0,shouting=null,judge=null,taut=null
 const strain=()=>{taut?.(.15);taut=effects?.start('rope-tighten');if(!taut)audio.creak(true,{x:0,z:0})}
 function verdict(id,after){
  const line=verdicts[id]
  judge={from:raise.time+after,to:raise.time+after+line[1]-line[0],cue:[0,carpenter,'',['lines-tesar-2',...line]]}
  return judge.to-raise.time
 }
 let hauled=0,gaining=0,taken=0
 const raise={end:Infinity,skip:'Přeskočit',crowd:true,
  begin(){
   crew();hauled=gaining=taken=0;shout=0;judge=null;settled=false;raise.time=0
   document.body.classList.add('balancing')
   team.start((grade,last)=>{
    hauled=taken;gaining=grade==='weak'?.5:1
    if(grade==='clean')audio.pluck(2*team.clean)
    shouting?.(.05);shouting=effects?.start('heave',.01,shouts[shout++%5].slice(2))
    strain();if(!effects?.start('oak-raise',.01,groans[shout%3]))audio.thud()
    if(last)return
    const over=verdict(grade==='weak'?team.early?'early':'late':grade,.75)
    return grade==='weak'&&audio.voices?.has('lines-tesar-2')?over-1.45:0
   },()=>{shouting=effects?.start('heave',.01,shouts[shout%5].slice(0,2))})
   raise.act(0,0)
  },
  live(){
   const t=raise.time
   return t<2.5?slowly:judge&&t>=judge.from&&t<judge.to?judge.cue:team.crying?rup:team.calling?hej:null
  },
  visible(on){team.visible(on)},
  act(dt,t){
   raise.time=t
   team.update(dt,t>2.3)
   const f=team.lifted,effort=team.effort
   if(team.pulling)taken=hauled+reach*gaining*team.stroke
   const fall=flat*(1-f)
   ropes(fall,(team.weak?.05:.012)*sin(t*(team.weak?7:2.3))*effort*sin(PI*min(.9,f+.1)),taken,()=>.22+.78*effort)
   for(const [a,side] of pushers)prop(a,side,fall,smoothstep(t,.1,1))
   if(team.done&&!settled){settled=true;effects?.start('oak-raise',.01,[4.8,6.5]);audio.thud()}
   if(team.done&&!judge?.last){verdict(team.clean===3?'perfect':'stands',0);judge.last=true}
   if(team.standing&&t>judge.to+.15){if(team.perfect)audio.discovery(true);play.next()}
  },
  finish(){team.stop();shouting?.(.2);taut?.(.8);shouting=taut=null;document.body.classList.remove('balancing')},
  view(who,t){along(t)||shot([14.9,2.05,-10.4],[19.6,.55+.75*team.lifted,-12.9],.05*team.lifted+.025*team.effort)}
 }
 // Twelve seconds of holding the plumb line while the pit is filled. Beyond
 // the green field the men catch the cross and a part of the work is lost.
 const steady=[0,me,'Držte! Ještě kousek.',['lines-sebestian-2',27.7,29.45]]
 let lean=0,speed=0,filled=0,caught=0,slips=0,shovel=0,wind=0,reached=0,breeze=null,blades=0,soils=0,gales=0,cut=false
 // The carpenter goes round to the heap and throws the soil back in.
 const round=[[20.12,-13.4],[20.2,-14.15],[20.9,-14.55],[21.5,-14.2]],scoop=1.45,arrives=2.4
 // Left hand on the shaft and right hand on the crossbar, from the carpenter
 // to his left, up and ahead: in the heap, lifted, over the pit. The shaft
 // passes in front of him and his whole trunk swings with it.
 const dig=[[.1,.47,.62,-.3,.79,.33],[-.12,.85,.5,-.4,1.02,.17],[-.1,.82,.54,-.38,1.01,.2]]
 const digger=[21.5,-14.2,-.4],arriving=atan2(.6,.35)
 const low=v(0,0,0),high=v(0,0,0),away=v(0,1,0),shaft=v(0,0,0),bar=v(0,0,0)
 function throwing(c,grip=1){
  const lifted=smoothstep(c,.2,.42),over=smoothstep(c,.42,.64)*(1-smoothstep(c,.74,.98)),down=1-lifted*(1-smoothstep(c,.78,1))
  const at=i=>lerp(lerp(dig[1][i],dig[2][i],over),dig[0][i],down*(1-over))
  // He pushes the blade in first and tips it aside over the pit.
  const bent=down*(1-over),push=.07*smoothstep(c,.02,.17)*(1-lifted),swing=lerp(lerp(-.05,.22,bent),-.56,over),turned=digger[2]+swing
  const place=(p,i)=>{p.set(at(i),at(i+1),at(i+2)).applyAxisAngle(up,turned);p.x+=digger[0];p.z+=digger[1]}
  place(low,0);place(high,3)
  shaft.subVectors(low,high).normalize()
  high.addScaledVector(shaft,push);low.copy(high).addScaledVector(shaft,lerp(.37,.45,bent))
  away.set(0,1,0).applyAxisAngle(shaft,-1.15*smoothstep(c,.62,.72)*(1-smoothstep(c,.8,.95)))
  const soil=spade.hold(low,high,away)
  bar.crossVectors(away,shaft).normalize()
  spade.soil.visible=c>.18&&c<.8
  // It slides off the blade into the pit.
  if(c>.64){const f=smoothstep(c,.64,.8);soil.x=lerp(soil.x,px+.12,f);soil.z=lerp(soil.z,pz-.1,f);soil.y=lerp(soil.y,.03,f*f)}
  // On arrival he turns to the heap and bends down to the spade.
  hladik.stand(digger[0],digger[1],lerp(arriving,digger[2],grip))
  hladik.work({hands:[high,low],along:[bar,shaft],upright:true,grip,drop:grip*(.07+.2*bent+.03*over),stoop:grip*(.32+.38*bent+.1*over),shift:grip*(push-.05*bent),twist:grip*(.9*swing-.36),spread:.08*grip,walked:.02,stride:.9,at:v(low.x,low.y,low.z).addScaledVector(shaft,.6)})
 }
 const balance={end:Infinity,mouse:true,skip:'Přeskočit',
  begin(){
   crew()
   lean=.18;speed=filled=caught=slips=wind=0;shovel=arrives;taken%=reach
   // The wind blows to the side the arm goes to when the cross leans.
   cross.stand(pit,0,.3);breeze=null;blades=soils=gales=0;cut=false
   gale.begin(on(0,armAt,0).sub(v(px,0,pz)),()=>{breeze=effects?.start('gust',.01,gales++%2?[3,6]:[0,2.8])})
   ropes(0,0,taken);prop(father,1,0,1)
   gauge.show(true);document.body.classList.add('balancing')
  },
  live:()=>caught>0?steady:null,
  visible(on){gauge.show(on)},
  act(dt){
   wind+=dt
   if(caught<=0)gale.update(dt)
   if(caught>0){
    caught-=dt
    lean=1.15*Math.sign(lean||1)*abs(cos((2-caught)*4.2))*max(0,caught/2)
    speed=0
   }else{
    // Every slip makes the next try a little easier.
    const calm=1/(1+.35*slips)
    speed+=(1.5*calm*lean+2.7*gauge.pull-1.1*speed+calm*(.3*sin(wind*1.3)+.2*sin(wind*2.9+1)+1.75*gale.push))*dt
    lean+=speed*dt
    filled+=dt/12
    if(abs(lean)>1){caught=2;slips++;filled*=.7;strain()}
   }
   // The thud comes with the soil. During a slip the carpenter waits.
   if(caught<=0||shovel>.05)shovel-=dt
   // The blade goes into the heap first, the soil falls later.
   if(!cut&&shovel<=.7*scoop){cut=true;effects?.start('shovel',.01,[.6*(blades%3),.6*(blades++%3)+.45])}
   if(shovel<=0){shovel+=scoop;cut=false;if(!effects?.start('shovel',.01,soils++%2?[3,3.7]:[2,2.5]))audio.thud()}
   // They haul during a slip, then finish the reach and hold on.
   taken=caught>0?taken+.5*dt:min(reach/2*Math.ceil(taken/reach*2-1e-6),taken+.4*dt)
   ropes(0,.14*lean,taken,side=>min(1,.28+.75*max(0,-side*lean)+(caught>0?.25:0)))
   prop(father,1,0,1)
   if(wind<arrives-.8*scoop){
    const f=min(.9999,smoothstep(wind,0,arrives-.8*scoop))*3,i=f|0,[ax,az]=round[i],[bx,bz]=round[i+1]
    hladik.stand(lerp(ax,bx,f-i),lerp(az,bz,f-i),atan2(bx-ax,bz-az))
    hladik.work({walked:f*.9,stride:.9})
   }else{
    if(!spade.spade.visible){spade.show(true);cupped.show(true);reached=wind}
    throwing(((.8-shovel/scoop)%1+1)%1,smoothstep(wind-reached,0,.5))
   }
   ground.fill(min(.99,max(.001,filled)))
   gauge.draw(lean,min(1,filled),caught>0,gale.side)
   if(filled>=1)play.next()
  },
  finish(){
   taut?.(.5);breeze?.(.4);taut=breeze=null
   gauge.show(false);gale.end();document.body.classList.remove('balancing')
   cross.stand(pit);cross.tie(null);ground.fill(1);upright(true)
   idle();cupped.show(false);father.stand(19.8,-12.3,2.1);hladik.stand(21.5,-14.1,-.68)
  },
  view:'krizi'
 }
 const stands={lines:[[0,me,'Stojí. Rovně jako svíčka.',['lines-sebestian-2',29.52,32.05]],[3.1,carpenter,'Zapiš mě taky, Šebestiáne. Kdo staví kříže, nemá sedět v šenku.',['lines-tesar',0,6.3]]],end:9.8,view:'krizi'}
 const then=(step,after)=>({...step,finish(){step.finish?.();after()}})
 let clapped=0
 // Šebestián climbs two rungs with the wreath, the carpenter holds the ladder.
 // Every step: one foot finds the next rung, the body and the other foot follow.
 const railUp=ladder.at(1).sub(ladder.at(0)),footing=v(0,0,0),hand=v(0,0,0),holding=v(0,0,0),middle=v(0,0,0)
 const levels=[[ladder.at(0).x-.3,0],...[0,1].map(i=>{const p=ladder.at(rung(i));return [p.x-.13,p.y+.02]})]
 const starts=[.7,2],stepping=1.15,hanging=3.5,hooked=5.1,letting=5.7
 // When a bare foot lands on a rung.
 const landings=starts.flatMap(t=>[t+.42,t+1.1])
 let treads=0
 const climbing={end:8.4,skip:'Přeskočit',cut:'inout',
  begin(){
   treads=0
   put(19.75,-13.05,PI/2);leanLadder(true)
   hladik.stand(px-.52,ladder.z-.82,.12);cupped.show(true)
   climbing.act(0,0)
  },
  act(dt,t){
   while(t>=landings[treads])audio.contact({x:0,y:2,z:0},0,treads++%2?1:-1,.06,.6)
   const feet=[[0,0],[0,0]]
   let [x,y]=levels[0]
   starts.forEach((from,i)=>{
    if(t<from)return
    const u=(t-from)/stepping,[ax,ay]=levels[i],[bx,by]=levels[i+1],leads=i%2?0:1
    const rise=smoothstep(u,.45,1),body=[lerp(ax,bx,rise),lerp(ay,by,rise)]
    ;[x,y]=body
    for(const f of [0,1]){
     const w=f===leads?smoothstep(u,0,.42):rise
     feet[f]=[max(0,lerp(ay,by,f===leads?smoothstep(u,0,.34):w)+.05*sin(PI*w)-y),lerp(ax,bx,f===leads?smoothstep(u,.12,.45):w)-x]
    }
   })
   footing.set(x,y,ladder.z)
   // The wreath rides at his right side, goes up in front and down on the peg.
   const up=smoothstep(t,hanging,hanging+1.05),on=smoothstep(t,hanging+.95,hooked),off=smoothstep(t,letting,letting+.9)
   middle.set(x+.3,y+1.12+.02*sin(t*2.1),pz-.04)
   middle.lerp(hand.set(px-.27,armAt+.07,pz),up).lerp(hangs,on)
   const after=t-letting
   hangWreath(middle,after>0?.13*sin(after*5.2)*Math.exp(-1.5*after):0)
   holding.copy(middle).add(hand.set(-.01,-.085,-.18))
   holding.lerp(hand.set(x+.2,y+1.02,pz-.24),off)
   const rail=ladder.at(1.24+y*.95,-1);rail.x-=.02
   player.reach(footing,holding,0,-.2,PI/2,0,{feet,rail})
   hladik.work({hands:[ladder.at(1.24,-1),ladder.at(1.02,-1)],along:[railUp,railUp],upright:true,stoop:.12,drop:.05,spread:.05,walked:.02,stride:.5,at:v(middle.x,min(2.3,middle.y),middle.z)})
  },
  finish(){bearing=null;hangWreath();hladik.work(null);cupped.show(false)},
  view(who,t){
   if(t<hanging-.1)shot([px-2.75,1.5,pz+1.75],[px-.35,1.3,pz-.42],.012*t)
   else shot([px-1.5,2.2,pz+1.25],[px-.22,2.2,pz-.2],.012*(t-hanging),1.4)
  }}
 Object.assign(scenes,{
  chasa:[{lines:greeting,crowd:true,end:11.1,view:'chasa'},{offer:'Podívat se na dýmku',end:5,view:'pipe'},{memory:pipeMemory,voice:['memory-pipe',0,34.05],end:35.3,music:[14.3,19.2,.3]},
   answers(touch,play,toLad),{lines:promise,voice:['chasa-2',0,29.1],end:29.6,view:'chasa'},{...then(mark('chasa'),()=>{stage();play.land(17.6,-12.6,1.7);play.remark('half')}),view:'chasa',cut:'out'}],
  deti:[{lines:found,voice:['deti-1',0,10.19],end:10.6,view:'deti'},{offer:'Podržet křížek',end:6,view:'staff',finish(){bearing='cross'}},
   // The dance music stops in the middle of a bar, with the line that says so.
   {memory:aweMemory,voice:['memory-awe',0,63.71],end:65.2,music:[0,8.45]},{lines:prayer,voice:['deti-2',0,11.5],end:11.9,view:'deti'},{lines:children,voice:['deti-3',0,26.75],end:27.2,view:'deti',finish(){lead()}}],
  dorazili:[{end:2.6,cut:'in',skip:'Pokračovat',begin(){
    leading=false;bearing=null
    kids.forEach((k,i)=>k.stand(...byPit[i]));hold(kacenka)
    play.land(18.35,-12.6,1.7)
   },view(who,t){along(t)||shot([16.1,1.95,-9.5],[19.9,.95,-14.2],.01*t)}},
   then(mark('deti'),stage)],
  tesar:[welcome,uncover,{lines:oak,voice:['tesar',9.9,41.25],end:31.9,view:'dub',cut:'out'},lift,slide,ride,rope,raise,balance,stands,then(mark('tesar'),()=>{stage();play.land(18.2,-12.5,1.85)})],
  venec:[{memory:wreathMemory,voice:['memory-wreath',0,36.52],end:38,music:[99,0],begin(){hung.root.visible=true}},
   climbing,
   {lines:[[0,me,'Tak. Stojí. A příští neděli poprosíme pana faráře, ať ho posvětí.',['lines-sebestian-2',32.15,36.95]],[5.3,'Tonda','Na klekání jsme zpátky, strýčku!',['lines-chasa',9.28,11.45]]],end:8.6,cut:'inout',begin(){leanLadder(false);hladik.stand(22.1,-14.7,-.7);put(19.4,-12.35,2.05);clapped=0},
    act(dt,t){if(t<2&&t>clapped*.27){clapped++;audio.clap(false)}},
    view(who){
     if(who==='Tonda')shot([20.6,1.35,-15.1],[19.9,1.02,-17.1])
     else along(0)||shot([16.2,1.9,-11.6],[20.4,1.6,-13.1])
    },finish(){play.complete('kriz');stage();play.land(18.2,-12.5,1.85)}}]
 })
 Object.assign(places,{chasa:[17.2,-7.55,17.2,-9.4],deti:[-3.75,-3.65,-5.3,-3.6],tesar:[5.45,21.8,3.95,21.55],venec:[18.7,-12.8,px,pz]})

 // The children walk in Šebestián's footsteps.
 const steps=trail(pos)
 let song=null
 function lead(){
  leading=true;bearing='cross'
  steps.start(...[jenik,kacenka].map(k=>[k.root.position.x,k.root.position.z]))
  for(const k of kids)k.loose()
 }
 play.extras.push(dt=>{
  if(!leading||play.step){song?.(1.6);song=null;return}
  steps.step()
  song??=audio.voices?.effects.start('children-song',.2)
  const open=song?singing(song.at()):0
  kids.forEach((k,i)=>{
   const p=k.root.position,[tx,tz]=steps.behind(1.15+.85*i),dx=tx-p.x,dz=tz-p.z,d=hypot(dx,dz)
   const go=min(d,dt*min(4.2,5*d))
   if(d>.02){
    p.x+=dx/d*go;p.z+=dz/d*go
    const a=atan2(dx,dz),turn=atan2(sin(a-k.root.rotation.y),cos(a-k.root.rotation.y))
    k.face(k.root.rotation.y+turn*(1-Math.exp(-dt*8)))
   }
   k.pace=lerp(k.pace??0,min(1,go/dt/1.3),1-Math.exp(-dt*9))
   k.phase=(k.phase??i)+go*2*PI/.92
   k.walk(k.phase,k.pace)
   k.speak(open)
  })
  if(close(18.5,-12.4,2.5))begin('dorazili')
 })
 play.extras.push(()=>{
  if(!bearing||play.step===climbing)return
  player.bucket.getWorldPosition(grip)
  const a=player.root.rotation.y
  if(bearing==='cross'){
   kacenka.hold(false)
   staff.visible=true
   // Lifted off the ground, with his fist well below the ribbon.
   staff.position.set(grip.x,max(0,grip.y-1.06),grip.z);staff.rotation.set(0,a,0)
  }else{
   hung.root.visible=true
   hung.root.position.set(grip.x,grip.y-.2,grip.z);hung.root.rotation.set(0,a,PI/2)
  }
 })

 const {x,z}=bench
 play.spots.unshift(
  {near:()=>!done.has('chasa')&&chasa.some(a=>a.near(2.7)),prompt:()=>'Zastavit chasu',act:()=>begin('chasa')},
  {near:()=>!done.has('deti')&&!leading&&kids.some(a=>a.near(2.3)),prompt:()=>'Promluvit si s dětmi',act:()=>begin('deti')},
  {near:()=>done.has('deti')&&!done.has('tesar')&&hladik.near(2.5),prompt:()=>'Promluvit si s tesařem',act:()=>begin('tesar')},
  {near:()=>done.has('tesar')&&!done.has('kriz')&&bearing!=='wreath'&&close(x,z,2.05),prompt:()=>'Vzít věnec',act(){
   bearing='wreath';garland.grow(0)
   tell(sis,...praise)
   refresh()
  }},
  {near:()=>bearing==='wreath'&&close(px,pz,2.6),prompt:()=>'Pověsit věnec na kříž',act:()=>begin('venec')},
  {near:()=>done.has('chasa')&&!leading&&chasa.some(a=>a.near(1.9)),prompt:()=>'Pozdravit',act:()=>tell('Tonda','Muzika nám neuteče.',['chasa-2',27.42,29.1])}
 )
 // The wreath in Marianna's lap closes during the day.
 let grown=-1
 play.extras.push(()=>{
  const f=done.has('kriz')||bearing==='wreath'?0:done.has('deti')?1:!done.has('marianka')?.25:done.has('forman')&&done.has('sousedka')||early.made?.75:.5
  if(f!==grown)garland.grow(grown=f)
 })
 let noon=null
 play.extras.push(()=>{
  // The lads gather once the forenoon is over, out of the player's sight.
  const now=done.has('forman')&&done.has('sousedka')
  if(now!==noon){noon=now;if(!play.step)stage();else noon=null}
 })
 stage()
 return {cast:{chasa,kacenka,jenik,hladik,soused},hung,get free(){return !bearing&&!leading},get bearing(){return bearing},staff,hold,cross,stage,
  hint:()=>leading?'Veď děti s křížkem k jámě u cesty do Tvarožné.':
   done.has('tesar')&&!done.has('kriz')?bearing==='wreath'?'Pověs věnec na kříž u cesty do Tvarožné.':'Marianka má v zápraží hotový věnec.':'',
  // The hand hangs with the wreath and closes around the pole of the cross.
  carry:delta=>bearing&&{...bearing==='cross'?{pole:true}:{pail:true,tip:play.step?.8:0},
   heading:!play.step&&delta.lengthSq()>1e-8?atan2(delta.x,delta.z):player.root.rotation.y}
 }
}
