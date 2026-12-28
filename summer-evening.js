// Evening of chapter II: the tavern with Jakub and the prayer by the new cross.
// Lines without a recording follow the times of the script.
import * as T from 'three'
import {me,everyone} from './summer-scenes.js'
import {sis} from './summer-forenoon.js'
import {inn,level,jakubSeat,jakubUp,elderSeats,keeperAt,counter} from './summer-inn.js'
import {films,route} from './summer-films.js'
import {trail} from './summer-trail.js'
import {pit} from './summer-road.js'
import {kit} from './spring-props.js'
import {soft} from './summer-dusk.js'
import {guest,character} from './summer-guests.js'

const {sin,cos,PI,atan2,hypot,min}=Math,{smoothstep,lerp}=T.MathUtils
const keeper='Šenkýř',jakub='Jakub',wife='Sousedka',carter='Forman',boy='Jeník'
const plea=[
 [0,keeper,'Ale, pan Kubínek. Kořalku vám nenaleju, to vím. Copak si dáte?'],
 [5.75,me,'Vodu, jestli máte. A chvilku s Jakubem.'],
 [9.65,jakub,'Přišel jsi mi kázat, Šebestiáne? Žena tě poslala.'],
 [13.58,me,'Prosila mě, to je pravda. Ale přišel bych i sám. Jsi můj soused.'],
 [18.75,jakub,'Kořalka mi pomáhá zapomenout. Na dluhy, na všechno.'],
 [22.98,me,'Dluhy ti ráno připomene šenkýř. Ale ty zapomínáš i na ženu, Jakube. A ona na tebe nezapomněla.'],
 [30.41,jakub,'Můžu přestat, kdy budu chtít.'],
 [32.4,me,'To si myslí každý. Jenže koho kořalka opanuje, toho už sama nepustí. Nejdřív jsi pil ty ji. Teď pije ona tebe.'],
 [44.72,jakub,'Snadno se ti mluví. Ty nepiješ.'],
 [47.73,me,'To ne. Ale v mládí jsem prohrál spoustu peněz. Vím, jaké je stydět se domů. Táta se za mě nepřestal modlit.'],
 [57.15,me,'Pojď se podívat ven. U cesty do Tvarožné stojí nový kříž. Dneska ho postavili sousedé. I tvoje žena tam bude.'],
 [64.6,jakub,'A kdybych slíbil a nevydržel?'],
 [66.98,me,'Tak vstaneš a půjdeš znovu. Proto ten kříž stojí u cesty. Abys měl o co se opřít.']
]
// The board with the debts is seen up to `board`. After `struck` nobody speaks
// for two seconds and Jakub takes his hand off the cup.
const board=25.65,struck=42.8,invited=57.15,silent=73.3
// Angles of his arm with the cup in hand and with the cup pushed away.
const onCup=[-.66,-.34,.12,-.8],pushed=[-.97,.32,.12,-.4]
const decision=[
 [0,jakub,'Šenkýři, tuhle už dopijte sám.'],
 [2.8,keeper,'Inu… ať je ti to k užitku, Jakube.']
]
const signing=[
 [0,me,'Pochválen buď Ježíš Kristus.'],
 [2.95,everyone,'Až na věky. Amen.'],
 [5.35,wife,'Jakube…'],
 [6.85,jakub,'Zapiš mě, Šebestiáne. Třemi křížky, ať to drží.']
]
const twelve=[
 [0,carter,'Tak to je nás dvanáct. Jako apoštolů.'],
 [3.5,me,'Příští neděli půjdeme spolu do Tvarožné a slíbíme to nahlas. A tenhle kříž ať nám to připomíná, kdykoli půjdeme kolem.'],
 [13.65,boy,'Strýčku, a budou i další kříže?'],
 [17.25,me,'Když Pán Bůh dá, budou, Jeníku.']
]
const prayer=[
 [0,me,'Pod ochranu tvou se utíkáme, svatá Boží Rodičko…'],
 [4.95,everyone,'Neodmítej naše prosby v našich potřebách, ale od všeho nebezpečí nás vždycky vysvoboď.']
]
// Light for a room lit by its own lamps, see lighting in summer.js.
const indoors=[0,.34,0xffffff,1]

export function evening({play,house,done,early,late,lamps,wood}){
 const {scene,pos,player,shot,views,scenes,places,close,begin,mark,land}=play
 const {chasa,kacenka,jenik,hladik,soused}=late.cast,{father,boy:franta,horses,marianna,neighbour}=early
 const [px,pz]=pit
 const room=inn(scene,wood)
 const drunkard=play.man(jakub,guest('jakub'),true),host=play.man(keeper,guest('keeper'))
 const elders=['fat','slim','ginger'].map((who,i)=>play.man('Host '+(i+1),guest(who),true))
 ;[[drunkard,'jakub'],[host,'keeper'],[elders[0],'fat'],[elders[1],'slim'],[elders[2],'ginger']].forEach(([a,who])=>character(a.root,who))
 for(const a of [drunkard,...elders])a.atTable()
 // The keeper's linen apron.
 const apron=kit()
 apron.piece(new T.CylinderGeometry(.225,.275,.62,20,1,true,-1.1,2.2).scale(1,1,.9),0xe3d8bf,0,.76,.03)
 apron.build(host.root).castShadow=false
 const sister=play.woman(sis,{},true)
 const woman=play.woman(wife,{scarf:'#7a2f35',knot:0x6b262c,hair:0x675449,vest:0x2b2f45,apron:'#d9cdb4',skirt:0x2a2733,belt:0x5c2a30})
 // Two lamps move from the inn to the cross, never more, so that no new
 // shader is needed. While they shine, the light before the tavern is off.
 const glow=new T.Group(),bulbs=[0,1].map(()=>{const l=new T.PointLight(0xffa850,0,9);glow.add(l);return l})
 glow.visible=false;scene.add(glow)
 function shine(...list){list.forEach(([x,y,z,power,far],i)=>{bulbs[i].position.set(x,y,z);bulbs[i].intensity=power;bulbs[i].distance=far})}
 // Lanterns with a candle inside.
 const flame=new T.MeshBasicMaterial({color:new T.Color(3.4,2,.8)})
 function lantern(){
  const g=new T.Group(),k=kit(),iron=0x2c2721
  k.box(iron,0,.012,0,.15,.024,.15);k.box(iron,0,.25,0,.15,.018,.15)
  for(const a of [-1,1])for(const b of [-1,1])k.box(iron,a*.066,.13,b*.066,.012,.23,.012)
  k.piece(new T.ConeGeometry(.115,.08,4),iron,0,.298,0,0,PI/4)
  k.piece(new T.TorusGeometry(.045,.006,6,16),iron,0,.365,0)
  k.piece(new T.CylinderGeometry(.018,.02,.09,10),0xf0e2bd,0,.07,0)
  k.build(g).castShadow=false
  const f=new T.Mesh(new T.SphereGeometry(1,10,8),flame)
  f.position.y=.145;f.scale.set(.015,.034,.015);g.add(f)
  g.visible=false;scene.add(g)
  return g
 }
 const held=lantern(),laid=lantern()
 // Four of the men pray with a lit candle. Its light is only painted.
 const halo=new T.SpriteMaterial({map:soft(1,[[0,'#ffd08acc'],[.2,'#ffa84a55'],[1,'#ff9a3a00']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const candles=[drunkard,chasa[0],chasa[3],father].map(a=>{
  const g=new T.Group(),k=kit()
  k.piece(new T.CylinderGeometry(.0105,.012,.26,12),0xf0e2bd,0,0,0)
  k.piece(new T.CylinderGeometry(.034,.012,.016,16,1,true),0xe9dcc0,0,.045,0)
  k.build(g).castShadow=false
  const f=new T.Mesh(new T.SphereGeometry(1,10,8),flame),s=new T.Sprite(halo)
  f.position.y=.158;f.scale.set(.009,.024,.009);s.position.y=.16;s.scale.setScalar(.42);g.add(f,s)
  g.visible=false;scene.add(g)
  return {a,g,f}
 })
 // Hands folded in front of the chest, or one above the other on a candle.
 function fold(a){
  const candle=candles.find(c=>c.a===a),{x,z}=a.root.position,yaw=a.yaw12
  const at=(u,y,v)=>new T.Vector3(x+u*cos(yaw)+v*sin(yaw),y,z-u*sin(yaw)+v*cos(yaw))
  a.work({hands:candle?[at(-.012,1.14,.33),at(.012,1.2,.33)]:[at(-.02,1.1,.3),at(.02,1.115,.31)]})
  if(candle){candle.g.position.copy(at(0,1.25,.335));candle.g.visible=true}
 }
 const bare=[drunkard,...chasa,father,soused]
 const hats=on=>{for(const a of bare)a.root.getObjectByName('cap').visible=on}

 // The half circle on the road side, by angle from the west and distance.
 const at=(deg,r)=>{const a=deg*PI/180,x=px-r*cos(a),z=pz+r*sin(a);return [x,z,atan2(px-x,pz-z)]}
 const places12=[[sister,-22,2.45],[father,-46,2.75],[franta,-63,2.35],[hladik,-84,2.7],[soused,-34,3.55],
  [woman,46,2.3],[chasa[0],69,2.75],[chasa[1],90,2.7],[chasa[2],36,3.4],[chasa[3],57,3.6]]
 const jakubBy=at(24,2.2),front=at(1,1.95),small=[[jenik,-47,1.5],[kacenka,-74,1.55]]
 const steps=trail(pos)
 let following=false,phase=0,pace=0,haste=0
 function gather(){
  marianna.show(false);neighbour.show(false)
  horses.harness(17.1,-20.2,-PI/2)
  for(const [a,deg,r] of places12){a.stand(...at(deg,r));a.hold?.(0);a.raise?.(null)}
  for(const [k,deg,r] of small)k.stand(...at(deg,r))
  kacenka.root&&late.hold(kacenka)
  if(!following){drunkard.stand(...jakubBy);drunkard.walk(0,0)}
  woman.grasp([.4,1.62,.62])
  // Jeník lifts one lantern, the other stands under the cross.
  const [x,z,a]=at(-47,1.5)
  const [gx,gy,gz]=jenik.grip
  jenik.lift(true)
  held.position.set(x+gz*sin(a)+gx*cos(a),gy-.406,z+gz*cos(a)-gx*sin(a));held.rotation.y=a
  laid.position.set(px-.55,0,pz+.5);laid.rotation.y=.4
  held.visible=laid.visible=true
  hats(false)
  for(const [a,deg,r] of [...places12,...following?[]:[[drunkard,24,2.2]]])if(a.work){a.yaw12=at(deg,r)[2];fold(a)}
 }
 function stage(){
  room.root.visible=false
  for(const a of [host,...elders])a.away()
  if(done.has('senk')){gather();return}
  drunkard.away();sister.away();woman.away();jenik.lift(false)
  held.visible=laid.visible=false
  marianna.show(true);neighbour.show(true);hats(true)
 }
 // Both lamps sit in the lanterns while the player is near the cross.
 play.extras.push((dt,t)=>{
  if(room.root.visible)room.update(t)
  if(play.step?.lamps){play.step.lamps(t);glow.visible=true;return}
  const night=!play.step?.film&&!play.step?.home?.()&&done.has('senk')&&!play.step?.lit&&hypot(pos.x-px,pos.z-pz)<14
  glow.visible=night
  if(night)byCross(t)
 })
 function byCross(t){
  const f=1+.05*sin(t*9)*sin(t*5.3)
  // In front of the lantern, or the flame would bleach Jeník's face.
  candles.forEach(({f:tip},i)=>{tip.scale.y=.024*(1+.16*sin(t*11+i*2)*sin(t*7.3+i))})
  const y=held.rotation.y
  shine([held.position.x+.42*sin(y),held.position.y+.45,held.position.z+.42*cos(y),1.9*f,8],[laid.position.x-.12,.42,laid.position.z+.12,3*f,8])
 }
 // Jakub walks with Šebestián to the cross.
 play.extras.push(dt=>{
  if(!following||play.step)return
  steps.step()
  const p=drunkard.root.position,[tx,tz]=steps.behind(1.25),dx=tx-p.x,dz=tz-p.z,d=hypot(dx,dz)
  const go=min(d,dt*min(4,4*d))
  if(d>.02){
   const a=atan2(dx,dz),r=drunkard.yaw??a
   drunkard.yaw=r+atan2(sin(a-r),cos(a-r))*(1-Math.exp(-dt*6))
   drunkard.stand(p.x+dx/d*go,p.z+dz/d*go,drunkard.yaw)
   drunkard.loose()
  }
  // He lengthens his steps when he has to hurry.
  if(dt>0)haste=lerp(haste,go/dt,1-Math.exp(-dt*6))
  const cycle=lerp(1.02,1.5,smoothstep(haste,.7,2.9))
  pace=lerp(pace,min(1,haste/.75),1-Math.exp(-dt*8));phase+=go*2*PI/cycle
  drunkard.walk(phase,pace,cycle)
 })
 play.extras.push(()=>{
  if(!play.step&&done.has('senk')&&!done.has('vecer')&&close(18.4,-10.9,3))begin('vecer')
 })

 // Inside the inn. The camera and the people use its own floor.
 const inside=(a,b,push=0,reach=1.25)=>shot([a[0],a[1]+level,a[2]],[b[0],b[1]+level,b[2]],push,reach)
 const world=films({play,lamps,late,host,drunkard,marianna,neighbour,garland:early.garland,house,horses,wood,crowd:[drunkard,sister,woman,...places12.map(p=>p[0]),jenik,kacenka],extras:[late.staff,held,laid,...candles.map(c=>c.g)],gather,done})
 const [cup,elderCup]=room.cups,home=room.cups.map(c=>c.position.clone())
 const entering=route([[0,0,2.75],[2,0,1.05],[8.9,0,1.05],[11.2,1.72,.02]])
 // The murmur of the room lasts until they are outside.
 let murmur=null
 // The keeper leans his hands on the counter and lifts one of them a little
 // while he talks, so no gesture reaches into the wood.
 const rests=[-1,1].map(s=>new T.Vector3(keeperAt[0]+s*.3,level+counter+.085,keeperAt[1]+.4))
 play.extras.push((dt,t)=>{
  if(!room.root.visible)return
  const h=rests[1],up=host.talking?.1+.035*sin(t*2.2):0
  h.y+=(level+counter+.085+up-h.y)*(1-Math.exp(-dt*5))
 })
 function enter(){
  murmur??=play.audio.voices?.effects.start('inn',1.2)
  world.solo(room.root,[player.root,drunkard.root,host.root,...elders.map(a=>a.root)])
  room.cups.forEach((c,i)=>c.position.copy(home[i]))
  host.stand(...keeperAt,false,level)
  host.work({hands:rests})
  elders.forEach((a,i)=>a.stand(...elderSeats[i],true,level))
  drunkard.stand(...jakubSeat,true,level);drunkard.work(null);drunkard.walk(0,0);drunkard.reach(null)
 }
 const ofRoom={light:indoors,lit:true,lamps(t){
  const f=1+.05*sin(t*8.3)*sin(t*5.1)
  shine([.2,level+1.6,-.6,5.2*f,8.5],[2.62,level+1.12,-.8,1.35*f,4.6])
 }}
 const turn=(a,dt,k=6)=>{const r=player.root.rotation;r.y+=atan2(sin(a-r.y),cos(a-r.y))*(1-Math.exp(-dt*k))}
 const facing=(x,z)=>atan2(x-pos.x,z-pos.z)
 const talk={...ofRoom,lines:plea,voice:['jakub-1',0,73.22],crowd:true,end:silent+3,cut:'in',
  begin(){enter();pos.set(0,level,2.75);player.root.rotation.y=PI},
  walk(dt,delta){entering(play.time,delta,pos,level)},
  act(dt,t){if(t>2.2&&t<7.6)turn(facing(-.15,-2.05),dt);if(t>=7.6)turn(facing(2.35,-1.64),dt);drunkard.reach(t<struck+.3?onCup:null)},
  view(who,t){
   if(t<3.1)inside([-3.2,1.85,2.95],[.35,1.05,-.7],.02*t,1.05)
   else if(t>silent)inside([2.62,1.34,-.42],[2.12,.9,-1.15],.05*(t-silent))
   else if(who===keeper)inside([.3,1.55,-.35],[-.13,1.42,-2.05])
   else if(who===jakub)inside([2.86,1.42,-.42],[2.35,1.14,-1.62],0,1.1)
   else if(t<9.65)inside([-.55,1.62,-.45],[.04,1.45,1.05])
   else if(t>22.98&&t<board)inside([1.35,1.62,-1.25],[1.6,1.53,-2.7],.02*(t-22.98),1.1)
   else if(t>struck-1.7&&t<44.72)inside([2.62,1.34,-.42],[2.12,.9,-1.15],.03*(t-struck+1.7))
   else if(t>invited&&t<invited+5.8)inside([.15,1.68,1.35],[2.1,1.12,-1.15],.02*(t-invited),1.1)
   else inside([2.85,1.42,-1.35],[1.72,1.5,.02],0,1.1)
  }}
 const slide=(from,loud)=>{slid=true;play.audio.voices?.effects.start('cup',.08,[from,2.3],loud)}
 let slid=false
 const leave={...ofRoom,lines:decision,voice:['jakub-2',0,6.11],crowd:true,end:6.6,
  begin(){slid=false;enter();pos.set(1.72,level,.02);player.root.rotation.y=facing(2.35,-1.64)},
  act(dt,t){
   // The arm needs a moment to follow, so the cup starts later.
   const f=smoothstep(t,1.1,2),g=smoothstep(t,1.22,2.12)
   if(!slid&&t>=1.22)slide(.8,1)
   drunkard.reach(t<2.65?onCup.map((a,i)=>lerp(a,pushed[i],f)):null)
   cup.position.x=lerp(2.143,1.953,g);cup.position.z=lerp(-.973,-.996,g)
   if(t>2.8)drunkard.stand(...jakubUp,false,level)
  },
  view(who,t){
   if(t<2.8)inside([2.7,1.5,-.2],[2.1,1,-1.4],0,1.1)
   else inside([.3,1.55,-.35],[-.13,1.42,-2.05],.01*t)
  }}
 const goodbye=route([[0,1.2,.3],[1,.6,.9],[3.6,0,2.7]]),after=route([[0,1.35,-.5],[1,1.05,.25],[4.4,.05,2.3]]),place=new T.Vector3(),stride=new T.Vector3()
 const out={...ofRoom,crowd:true,end:4.6,cut:'out',skip:'Pokračovat',
  begin(){slid=false;enter();pos.set(1.2,level,.3);drunkard.walked=0;drunkard.yaw=.6},
  walk(dt,delta){goodbye(play.time,delta,pos,level)},
  act(dt,t){
   after(t,stride,place,level)
   const a=atan2(stride.x,stride.z)
   if(t>.1&&stride.lengthSq()>1e-8)drunkard.yaw+=atan2(sin(a-drunkard.yaw),cos(a-drunkard.yaw))*(1-Math.exp(-dt*7))
   drunkard.walked+=t>.1?hypot(stride.x,stride.z):0
   drunkard.stand(place.x,place.z,drunkard.yaw,false,level)
   drunkard.walk(drunkard.walked*2*PI/1.2,1)
   // One of the old men puts his cup away.
   if(!slid&&t>=2)slide(.5,.6)
   elderCup.position.z=.16+.4*smoothstep(t,2,3.2)
  },
  view(who,t){inside([-1.05,1.85,-.75],[-.75,1.05,1.7],.012*t,1.12)},
  finish(){
   murmur?.(.5);murmur=null
   world.solo(null)
   drunkard.walk(0,0);following=true
   play.complete('senk');late.stage()
   land(.7,-14.3,.35);drunkard.stand(-.45,-15,.35);drunkard.loose();drunkard.yaw=.35
   steps.start([-.45,-15])
  }}

 // The camera stands under the cross and turns to whoever speaks.
 const speakers={[wife]:woman,[jakub]:drunkard,[carter]:father,[boy]:jenik}
 function closeTo(a,h,d,side,reach=1.15){
  const {x,z}=a,l=hypot(px-x,pz-z),dx=(px-x)/l,dz=(pz-z)/l
  shot([x+dx*d-dz*side,h+.08,z+dz*d+dx*side],[x,h,z],0,reach)
 }
 views.vecer=(who,t)=>{
  const a=speakers[who]
  if(a)closeTo(a.root.position,who===boy?.98:1.44,who===boy?1.05:1.3,who===boy?-.3:.3)
  else if(who===me&&t>2.4)closeTo(pos,1.5,1.3,-.35)
  else shot([23.9,2.05,-11],[19.6,1.2,-13.2],.006*t,1.35)
 }
 function meet(){
  following=false;gather()
  pos.set(front[0],0,front[1]);player.root.rotation.y=front[2]
 }
 const hush={crowd:true,view:'vecer'}
 // After the prayer the last lit window of the tavern goes dark.
 const amen=13.7
 const pray={home:()=>play.time>=amen,lines:prayer,voice:['evening-prayer',0,13.6],crowd:true,bow:true,end:amen+5,skip:'Přeskočit modlitbu',cut:'out',
  begin:meet,
  view(who,t){
   if(t<amen){
    // First the faces in the light of the candles, then over their heads to
    // the cross with its wreath and the evening fields.
    if(t<4.85){shot([20.5-.012*t,1.5,-11.75],[18.2,1.18,-13.15],.012*t,1.25);return}
    const f=smoothstep(t,4.85,amen)
    shot([lerp(16.5,15.95,f),lerp(2.45,3.35,f),lerp(-14.1,-14.8,f)],[21,lerp(1.45,1.5,f),-12.7],0,1.06)
   }else world.window(t-amen,2.4)
  },
  finish(){world.relight()}}
 Object.assign(scenes,{
  senk:[{lines:[[0,me,'Pane Bože, dej mi správná slova.']],voice:['lines-sebestian-3',0,3.2],end:4,cut:'out',view:'prah'},talk,leave,out],
  vecer:[{...hush,lines:signing,voice:['evening-1',0,10.75],end:11.2,cut:'in',begin:meet,act(dt,t){woman.grasp(t>5.1?null:[.4,1.62,.62]);woman.raise(t>5.1?[.95,2.2,.85]:null)}},
   {...mark('vecer'),crowd:true,view(){closeTo(drunkard.root.position,1.44,1.3,.3)}},
   {...hush,lines:twelve,voice:['evening-2',0,20.77],end:21.4,begin(){woman.raise(null);woman.grasp([.4,1.62,.62])}},pray,world.closing],
  zaver:[pray,world.closing],
  uvod:[world.opening]
 })
 views.prah=(who,t)=>shot([1.05,1.62,-16.05],[0,1.46,-15.35],.02*t,1.02)
 places.senk=[0,-15.4,0,-17]
 play.spots.unshift(
  {near:()=>done.has('kriz')&&!done.has('senk')&&close(0,-15.6,1.9),prompt:()=>'Vejít do šenku',act:()=>begin('senk')},
  {near:()=>done.has('vecer')&&close(px,pz,3.4),prompt:()=>'Pomodlit se se sousedy',act:()=>begin('zaver')}
 )
 stage()
 return {stage,card:world.card,get following(){return following},get glowing(){return glow.visible},get inside(){return room.root.visible},hint:()=>following?'Jdi s Jakubem k novému kříži u cesty do Tvarožné.':''}
}
