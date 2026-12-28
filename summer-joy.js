// Six optional Sunday pastimes of chapter II. None of them blocks the story.
// The Angelus lives in summer-forenoon.js, this module only counts it.
import * as T from 'three'
import {kit,glint} from './spring-props.js'
import {handPail} from './spring-water.js'
import {steering} from './summer-steering.js'
import {choice} from './summer-choice.js'
import {trail} from './summer-trail.js'
import {me} from './summer-scenes.js'
import {pearGame} from './summer-pears.js'
import {ridge,yardSpot,total} from './summer-swallows.js'

const {sin,cos,PI,hypot,atan2,min,max}=Math,{smoothstep,clamp,lerp}=T.MathUtils
const boy='Jeník',girl='Kačenka'
// His lines in chapter-two-lines-sebestian-4.mp3: start, end and decibels that
// even out their loudness.
const line=(from,to,db)=>['lines-sebestian-4',from,to,db]
const said={flower:line(0,2.6,0),wreath:line(2.65,4.55,.5),thirst:line(4.55,7.65,-4),rest:line(7.7,10.6,2.5),
 worm:line(10.62,12.2,-3.5),singers:line(12.2,13.9,-5.5),old:line(13.95,19.15,-2),gather:line(19.2,22.8,4.5),count:line(22.88,27.4,6)}
// Little haze behind the swallows, see lighting in summer.js.
const clear=[1,1.05,0xffecc8,0,.35]
// Three cornflowers and two poppies in the stubble by the road.
const blooms=[[20.4,-2.2,0],[23.4,-4.4,1],[21.8,-7.4,0],[24.2,-14.6,1],[21.6,-23.2,0]]
// The old pear tree of the orchard, six fallen pears and which two have a worm.
export const pearTree=[-9.9,22.6,7.2]
const pears=[[-8.5,23.1],[-11.3,23.4],[-9.4,24.2],[-10.9,21.3],[-8.6,21.4],[-11.6,22.2]],wormy=[2,5]
const ring=[2,-8],middle=2.6,reach=.55,laps=3
// Puddles by angle and side of the track, all on its bare half. They change
// sides every lap and the other side is always dry. An ear of wheat lies there
// and shows the way, two more lie where nothing is in it.
const puddles=[[3.45,-1],[4.4,1],[5.35,-1],[6.2,1]],loose=[[1,1],[2.25,-1]]
const beside=.33,paces=[2.25,2.75,3.25]
const ears=n=>n===1?'klas':n>1&&n<5?'klasy':'klasů'
// What the player is and does, told before the first lap.
const rules=[
 ['<path d="M7 25V15q0-5 5-5h9l5-7 4 3-1 4 4 4-3 3-4-2-2 10M12 25v-8M20 25v-8" fill="none" stroke="#6a4824" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>','Ty jsi koník. Táhneš Jeníka na vozíku, třikrát kolem studny.'],
 ['<path d="M19 28V9M19 9q-5-2-3-8 5 3 3 8M19 15q-7 0-7-6 7 0 7 6M19 15q7 0 7-6-7 0-7 6M19 22q-7 0-7-6 7 0 7 6M19 22q7 0 7-6-7 0-7 6" fill="#e0b13c" stroke="#8a6218" stroke-width="1.3"/>','Zatáčej a sbírej klasy.'],
 ['<ellipse cx="19" cy="18" rx="16" ry="8" fill="#6d8790" stroke="#4a3422" stroke-width="2.4"/><path d="M11 17q4-3 9-2M20 21q4 0 7-2" fill="none" stroke="#dcebee" stroke-width="1.7" stroke-linecap="round"/>','Kalužím se vyhni, vozík v nich uvázne.']
]

function flower(k,poppy){
 for(const [x,h,z] of [[0,.47,0],[.1,.36,.05],[-.09,.4,-.05]]){
  k.stick(0x6f8740,[x*.3,0,z*.3],[x,h,z],.006,.004)
  k.ball(0x7f9649,x*.5,h*.4,z*.5,.045,.006,.012,0,x*20,.5)
  if(poppy){
   for(let i=0;i<4;i++)k.ball(i%2?0xd3331d:0xe2472a,x+.028*cos(i*PI/2),h+.012,z+.028*sin(i*PI/2),.04,.022,.034,0,-i*PI/2,.35)
   k.ball(0x231820,x,h+.022,z,.016,.017,.016)
  }else{
   for(let i=0;i<9;i++)k.ball(i%2?0x3a5bd0:0x5276e6,x+.034*cos(i*.698),h+.012,z+.034*sin(i*.698),.024,.007,.012,0,-i*.698,.45)
   k.ball(0x4a3c93,x,h+.014,z,.017,.014,.017);k.ball(0x5f7340,x,h-.012,z,.015,.02,.015)
  }
 }
}
function pear(worm,i){
 const k=kit(),skin=[0xc9b13f,0xd2a43c,0xb9b34a][i%3],tone=[0xcb9a3b,0xcf8d38,0xc4a43f][i%3]
 const g=new T.LatheGeometry([[0,-.045],[.022,-.043],[.041,-.025],[.045,0],[.038,.022],[.024,.045],[.018,.062],[.01,.071],[0,.073]].map(p=>new T.Vector2(...p)),18)
 k.piece(g,skin)
 k.ball(tone,.0195,-.004,.0215,.0245,.028,.023)
 k.stick(0x5a4028,[0,.068,0],[.012,.1,.004],.0032,.0024)
 k.ball(0x4d3a22,0,-.046,0,.008,.004,.008)
 // The worm looks out of its hole on the far side.
 if(worm){
  k.ball(0x8a5f2c,-.026,.008,-.031,.0155,.0155,.012)
  k.ball(0x2b190e,-.0285,.008,-.0355,.0095,.0095,.0085)
  for(let j=0;j<4;j++)k.ball(j===3?0x7a3c22:0xf0dfae,-.031-.004*j,.009+.004*j,-.041-.0055*j,.0052,.0052,.0052)
 }
 return k
}
function basketModel(parent){
 const g=new T.Group(),k=kit()
 for(let i=0;i<9;i++)k.piece(new T.TorusGeometry(.095+.007*i,.0095,6,28).rotateX(PI/2),i%2?0xa87a42:0xc2965a,0,-.32+.017*i,0)
 for(let i=0;i<16;i++){const a=i*PI/8;k.stick(0x8d6233,[.092*cos(a),-.32,.092*sin(a)],[.163*cos(a),-.17,.163*sin(a)],.006)}
 k.piece(new T.CylinderGeometry(.09,.09,.01,20),0x8d6233,0,-.32,0)
 k.piece(new T.TorusGeometry(.155,.009,8,28,PI).scale(1,1.12,1),0x9a6d39,0,-.175,0,0,PI/2)
 k.build(g)
 const fruit=[[-.05,-.225,.05],[.06,-.22,.04],[.01,-.225,-.07],[0,-.175,.01]].map(([x,y,z],i)=>{
  const m=pear(false,i).build(g,x,y,z);m.rotation.set(1.2,i*2,.3);m.scale.setScalar(1.25);return m
 })
 g.visible=false;parent.add(g)
 return {root:g,fill(n){fruit.forEach((m,i)=>{m.visible=i<n})}}
}
// The children's cart faces +z. Its shafts level off where the horse holds them.
function cartModel(scene){
 const g=new T.Group(),k=kit()
 k.box(0x9b6f41,0,.27,0,.5,.035,.62)
 for(const s of [-1,1]){
  k.box(0x84592f,s*.25,.36,0,.03,.16,.62)
  k.box(0x84592f,0,.36,s*.31,.5,.16,.03)
  k.stick(0x7a5230,[s*.2,.29,.28],[s*.275,.8,.98],.019,.017)
  k.stick(0x7a5230,[s*.275,.8,.98],[s*.28,.845,1.36],.017,.015)
  k.ball(0x7a5230,s*.28,.846,1.365,.019,.019,.019)
  k.piece(new T.TorusGeometry(.17,.022,8,24),0x5a3d28,s*.32,.19,-.04,0,PI/2)
  for(let i=0;i<6;i++){const a=i*PI/3;k.stick(0x84592f,[s*.32,.19,-.04],[s*.32,.19+.16*cos(a),-.04+.16*sin(a)],.011)}
 }
 k.stick(0x4b3323,[-.34,.19,-.04],[.34,.19,-.04],.02)
 k.build(g);g.visible=false;scene.add(g)
 return g
}

export function joy({play,done,early,parts,house,swallows,well,submit,audio,touch,refresh,store,evening}){
 const {scene,cam,pos,player,spots,scenes,close,shot,tell,land}=play
 const {horses,garland}=early,{kacenka,jenik}=parts.cast,kids=[jenik,kacenka]
 const free=()=>parts.free&&!evening()&&!house.inside
 const gold=glint(),stars=[]
 const star=(x,y,z,on)=>{const s=new T.Sprite(gold);s.position.set(x,y,z);s.visible=false;scene.add(s);stars.push({s,y,on})}

 // A: flowers for the wreath.
 const picked=new Set();let bouquet=false
 const plants=blooms.map(([x,z,poppy],i)=>{
  const k=kit();flower(k,poppy)
  star(x,.78,z,()=>done.has('marianka')&&!picked.has(i))
  return k.build(scene,x,0,z)
 })
 const adorn=()=>{garland.adorn(bouquet);parts.hung.adorn(bouquet)}

 // B: two pails of water for each horse.
 const drunk=[0,0];let hauling=false
 const {pail}=handPail(player.bucket),ground=new T.Group(),trough=handPail(ground)
 trough.pail.position.set(0,.13,0);trough.pail.visible=true
 ground.visible=false;scene.add(ground)
 const thirsty=()=>drunk[0]+drunk[1]<4
 const muzzle=new T.Vector3()
 function mouth(i){
  const {position:p,rotation:r}=horses.pair[i].root
  return muzzle.set(p.x+.84*sin(r.y),0,p.z+.84*cos(r.y))
 }
 function horseNear(){
  const near=[0,1].filter(i=>drunk[i]<2).map(i=>{const m=mouth(i);return [i,hypot(pos.x-m.x,pos.z-m.z)]}).sort((a,b)=>a[1]-b[1])[0]
  return near&&near[1]<2.1?near[0]:-1
 }
 let drinking=0;const back=new T.Vector3()
 scenes.napojit=[{end:4.7,skip:'Pokračovat',cut:'in out',
  begin(){
   back.copy(pos)
   const r=horses.pair[drinking].root.rotation.y,m=mouth(drinking),side=(drinking?-1:1)*(horses.away?-1:1)
   ground.position.copy(m);ground.rotation.y=r;ground.visible=true
   trough.pool.visible=true
   pos.set(m.x+side*.22*cos(r)+.74*sin(r),0,m.z-side*.22*sin(r)+.74*cos(r))
   player.root.rotation.y=atan2(m.x-pos.x,m.z-pos.z)
   this.from=[r,side];this.sip=0;this.heard=false;this.gulps=null
  },
  act(dt,t){
   horses.pair[drinking].drink(smoothstep(t,.4,1.3)*(1-smoothstep(t,3.7,4.6)))
   const left=1-smoothstep(t,1.3,3.7)
   trough.pool.position.y=.085-.17*(1-left);trough.pool.scale.setScalar(1-.18*(1-left));trough.pool.visible=left>.04
   // The recording holds the gulps and the snort as the head comes up.
   if(t>1.25&&!this.heard){this.heard=true;this.gulps=audio.voices?.effects.start('horse-drink')}
   if(t>1.3+.8*this.sip&&this.sip<3){this.sip++;if(!this.gulps)audio.pour(.35)}
  },
  view(who,t){
   const [r,side]=this.from??[0,1],{x,z}=ground.position
   // From the open side, so the wagon and the other horse stay behind.
   shot([x+side*2.5*cos(r)-.75*sin(r),1.4,z-side*2.5*sin(r)-.75*cos(r)],[x-.05*sin(r),.8,z-.05*cos(r)],.012*t,1.2)
  },
  finish(){
   this.gulps?.()
   horses.pair[drinking].drink(0);ground.visible=false
   hauling=false;drunk[drinking]++;pos.copy(back)
   if(!thirsty()){audio.discovery(true);tell(me,'Tak. Teď si odpočiňte, vy dva.',said.rest)}
   store()
  }}]
 // The engine calls a view without its step.
 scenes.napojit[0].view=scenes.napojit[0].view.bind(scenes.napojit[0])

 // C: pears. Each one is turned in the hand before it goes in the basket.
 const sorted=new Set();let given=false,looking=0
 const good=()=>[...sorted].filter(i=>!wormy.includes(i)).length
 const fallen=pears.map(([x,z],i)=>{
  const m=pear(wormy.includes(i),i).build(scene,x,.05,z)
  m.rotation.set(1.35,i*1.9,.2);m.scale.setScalar(1.3)
  star(x,.42,z,()=>!sorted.has(i)&&!given)
  return m
 })
 const basket=basketModel(player.bucket)
 const inspect=pearGame({play,touch,audio,place:i=>pears[i],
  judged(i){
   sorted.add(i);basket.fill(good());store()
   if(good()===4&&!wormy.includes(i))audio.discovery(true)
   return good()
  },
  settled(i,answer){
   fallen[i].visible=!answer||answer.worm
   if(answer?.worm)tell(me,'Tuhle si nechá ježek.',said.worm)
  }})
 const {begin:lift}=inspect
 inspect.begin=()=>{fallen[looking].visible=false;inspect.start(looking);lift.call(inspect)}
 scenes.hruska=[inspect]

 // D: Šebestián as the horse, three laps around the well.
 let played=false
 const cart=cartModel(scene),water=new T.MeshStandardMaterial({color:0x6d8790,roughness:.08})
 const rim=new T.MeshStandardMaterial({color:0x4a3422,roughness:.6})
 const pools=new T.Group();pools.visible=false;scene.add(pools)
 const start=-.46,finish=start+laps*2*PI
 let angle=0,radius=middle,slow=0,pace=0,gained=0,splashes=0,offered=0,again=false
 const onRing=(a,r)=>[ring[0]+r*sin(a),ring[1]+r*cos(a)]
 // Everything on the track knows the lap it lies in and moves on once passed.
 const course=[]
 function lay(o){
  o.at=o.angle+2*PI*o.lap
  o.radius=middle+beside*o.side*(o.lap%2?-1:1)
  const [x,z]=onRing(o.at,o.radius)
  for(const m of o.meshes)m.position.set(x,m.position.y,z)
  o.met=false;reveal(o)
 }
 // A thing of the next lap stays hidden while its old place is still near.
 function reveal(o){
  const on=o.at<finish-.35&&o.at-angle<4.9&&!(o.met&&(o.ear||angle<start+.9))
  for(const m of o.meshes)m.visible=on
 }
 const item=(angle,side,ear,meshes)=>course.push({angle,side,ear,meshes,lap:0,at:0,radius:0,met:false})
 puddles.forEach(([a,side],i)=>{
  const meshes=[[rim,1.16,.012],[water,1,.017]].map(([m,k,y])=>{
   const g=new T.CircleGeometry(.4*k,30).rotateX(-PI/2),p=g.attributes.position
   for(let j=1;j<p.count;j++){const b=atan2(p.getZ(j),p.getX(j)),q=1+.1*sin(3*b+i)+.06*sin(5*b+2*i);p.setX(j,p.getX(j)*q);p.setZ(j,p.getZ(j)*q)}
   const o=new T.Mesh(g,m);o.receiveShadow=true;o.position.y=y;pools.add(o)
   return o
  })
  item(a,side,false,meshes)
 })
 for(const [a,side] of [...puddles.map(([a,side])=>[a,-side]),...loose]){
  const k=kit()
  for(let i=0;i<5;i++){
   const b=i*1.257,x=.055*sin(b),z=.055*cos(b)
   k.stick(0xd9b04c,[x*.3,0,z*.3],[x,.3,z],.007,.005)
   for(let j=0;j<4;j++)k.ball(j%2?0xf0c955:0xdfae38,x*(1+.12*j),.3+.035*j,z*(1+.12*j),.02,.028,.02)
  }
  k.stick(0xb0402c,[0,.13,0],[0,.165,0],.034,.034)
  const m=k.build(pools,0,.04,0);m.scale.setScalar(1.7);m.castShadow=false;m.traverse(o=>{o.castShadow=false})
  item(a,side,true,[m])
 }
 const reins=steering(touch,'horses','Hrát si na formany',['Ke studni','Od studny'],'<p role="status"></p><p>Kolo <strong></strong><strong></strong></p>')
 const [lapText,earText]=reins.ui.querySelectorAll('strong'),order=reins.ui.querySelector('[role=status]'),turns=reins.ui.querySelectorAll('button'),path=trail(pos)
 const card=document.createElement('section')
 card.className='rules';card.hidden=true;card.setAttribute('aria-label','Hra na formany')
 card.innerHTML=`<h2>Hra na formany</h2><ul>${rules.map(([art,text])=>`<li><svg viewBox="0 0 38 30" aria-hidden="true">${art}</svg><span>${text}</span></li>`).join('')}</ul>`
 document.body.append(card)
 const outcome=choice(touch,'Jak dopadla jízda')
 // The cart hangs on his hands, so it moves in step with him.
 const fists=[new T.Vector3(),new T.Vector3()]
 function draw(){
  const [cx,cz]=path.behind(1.18),yaw=atan2(pos.x-cx,pos.z-cz)
  cart.position.set(cx,0,cz);cart.rotation.y=yaw
  fists.forEach((p,i)=>{const s=i?1:-1;p.set(cx+1.2*sin(yaw)+s*.277*cos(yaw),.826,cz+1.2*cos(yaw)-s*.277*sin(yaw))})
  return [cx,cz,yaw]
 }
 const pulling=()=>({shafts:fists,slope:-.12,reach:0,bend:.07,heading:angle+PI/2+.05})
 function follow(dt){
  const [cx,cz,yaw]=draw()
  jenik.root.position.set(cx-.06*sin(yaw),.28+.012*sin(pace*2),cz-.06*cos(yaw));jenik.face(yaw)
  const [kx,kz]=path.behind(2.05),[hx,hz]=path.behind(1.6)
  kacenka.root.position.set(kx,0,kz);kacenka.face(atan2(hx-kx,hz-kz))
  pace+=dt*11;kacenka.walk(pace,dt?.95:0)
  if(dt)for(const k of kids)k.speak(.35+.3*sin(pace*.8+k.root.position.x))
 }
 function harness(){
  for(const k of kids){k.stand(0,0,0);k.loose()}
  angle=start;radius=middle;slow=gained=splashes=offered=0
  // What lies before the first steps is left out, so the player has time.
  for(const o of course){o.lap=0;lay(o);o.met=o.at<start+.9;reveal(o);if(o.ear&&!o.met)offered++}
  for(const o of course)if(o.ear)for(let n=1;n<=laps;n++)if(o.angle+2*PI*n<finish-.35)offered++
  ;[pos.x,pos.z]=onRing(angle,radius);player.root.rotation.y=angle+PI/2
  path.start(...Array.from({length:22},(_,i)=>onRing(start-(22-i)*.05,middle)))
  cart.visible=pools.visible=true
  follow(0)
 }
 const chase=()=>{
  // Behind and above the team, below the leaves of the tree by the well.
  const a=angle-1.05,tree=max(0,cos(a-2.95))**10
  const [x,z]=onRing(a,3.15-.55*tree),[u,v]=onRing(angle+.6,2.6)
  shot([x,2.55-.55*tree,z],[u,.45,v],0,1.12)
 }
 // The whole team from the outside, so everyone sees who pulls whom.
 const team=()=>{const [x,z]=onRing(angle-.42,5.6),[u,v]=onRing(angle-.42,2.4);shot([x,1.5,z],[u,.35,v],0,1.35)}
 function park(){reins.show(false);cart.visible=pools.visible=false;parts.stage()}
 // The way out of a puddle ahead, -1 to the well, 1 from it, 0 when it is dry.
 function way(){
  const o=course.find(o=>!o.ear&&!o.met&&o.at>angle-.05&&o.at-angle<1.05&&o.at<finish-.35)
  return o&&Math.abs(radius-o.radius)<.5?-Math.sign(o.radius-middle):0
 }
 // The panel shows these words, the empty line only moves the mouth.
 let laughter=null,rattle=null,note='',noted=0,splash=null,ridden=0,shouts=0,over=0,praise=null,judged=0
 const verdict=()=>!splashes&&gained>offered*.7
 const giddy=[...Array(laps)].map(()=>[0,boy,'Hyjé, koníčku!',['lines-jenik-4',0,2.12]])
 const lapOf=()=>min(laps-1,Math.max(0,Math.floor((angle-start)/(2*PI))))
 const urging=()=>(angle-start)%(2*PI)<paces[lapOf()]*2.1/middle&&angle<finish
 scenes.formani=[
  {pose:pulling,mouse:true,get end(){return again?0:Infinity},skip:'Vyjet',cut:'in',begin(){harness();card.hidden=again},visible:on=>{card.hidden=!on||again},
   act(){follow(0)},view(){team()},finish(){card.hidden=true}},
  {pose:pulling,mouse:true,end:Infinity,skip:'Přeskočit hru',
   begin(){again=false;note='';noted=0;splash=null;ridden=shouts=over=0;document.body.classList.add('balancing');reins.show(true);laughter=audio.voices?.effects.start('horse-game',.3);rattle=audio.voices?.effects.start('cart',.4)},
   visible:on=>reins.show(on),
   // Jeník shouts at a puddle again only after a while. He urges the horse on at the start of every lap, then it runs faster.
   live(){
    if(urging()){splash=null;return giddy[lapOf()]}
    return ridden<over?splash:null
   },
   walk(dt,delta){
    radius=clamp(radius+reins.pull()*dt*1.5,middle-reach,middle+reach)
    slow=max(0,slow-dt)
    angle+=dt*paces[lapOf()]*(slow?.45:1)/radius
    const [x,z]=onRing(angle,radius)
    delta.set(x-pos.x,0,z-pos.z);pos.set(x,0,z)
    path.step();draw()
   },
   act(dt){
    follow(dt);noted-=dt;ridden+=dt
    for(const o of course){
     const off=radius-o.radius
     // An ear has to be steered for, the middle of the track misses them all.
     if(!o.met&&(o.ear?Math.abs(angle-o.at)<.1&&Math.abs(off)<.25:hypot(angle-o.at,off/2.6)<.17)&&o.at<finish-.35){
      o.met=true
      if(o.ear){gained++;audio.pluck(min(10,1+(gained-1)%8))}
      else{splashes++;slow=.85;note='Čvacht! Rovnou do kaluže.';noted=3.15;audio.splash(pos);if(ridden>=shouts&&!urging()){const to=splashes>1?1.35:3.15;splash=[0,boy,'',['horse-lines',0,to,-1.7]];over=ridden+to;shouts=ridden+5}}
     }
     if(angle>o.at+.8){o.lap++;lay(o)}else reveal(o)
    }
    const turn=way()
    turns.forEach((b,i)=>b.classList.toggle('wanted',turn===(i?1:-1)))
    reins.ui.classList.toggle('warned',!!turn)
    const text=noted>(turn?1.85:0)?note:turn?(turn<0?'← Kaluž! Uhni ke studni':'Kaluž! Uhni od studny →'):'Sbírej klasy'
    if(order.textContent!==text)order.textContent=text
    lapText.textContent=lapOf()+1+' / '+laps
    earText.textContent=gained+' '+ears(gained)
    if(angle>=finish)play.next()
   },
   view(){chase()},finish(){reins.show(false);document.body.classList.remove('balancing');laughter?.(.8);rattle?.(.4);laughter=rattle=null}},
  {pose:pulling,mouse:true,lines:[[0,me,'Ten kůň je už starý, děti. Musí si odpočinout.']],voice:said.old,end:audio.voices?.length(said.old,4.8)??4.8,
   begin(){follow(0)},view(){team()}},
  {pose:pulling,mouse:true,end:Infinity,skip:'Odpočinout si',cut:'in',
   live:()=>judged>.4&&judged<praise[3][2]-praise[3][1]+.4?praise:null,
   begin(){
    judged=0;praise=verdict()?[0,girl,'',['horse-lines',5.08,8.67,1]]:[0,boy,'',['horse-lines',3.42,4.95,-2.7]]
    if(!played){played=true;store()}
    if(gained&&!splashes)audio.discovery(true)
    outcome.ask(`${gained===offered?'Všechny klasy':gained+' '+ears(gained)+' z '+offered}, ${splashes?splashes+'× v kaluži':'ani jedna kaluž'}. ${verdict()?'Takového koně by chtěl každý forman!':'Děti by jely hned znovu.'}`,
     ['Ještě jednou!','Stačilo'],i=>{if(i)play.next();else{again=true;outcome.hide();play.begin('formani')}},true)
   },
   visible:on=>outcome.visible(on),act(dt,t){judged=t;follow(0)},view(){team()},
   finish(){outcome.hide();if(!again){park();land(.55,-3.9,-2.95)}}}
 ]

 // F: swallows on the ridge. Three rounds say how many sit there, then some
 // land, some leave and some only fly by. The last round always ends with 14.
 let counted=false,stage='',clock=0,twitter=null,round=0,part=null,quiet=0,retry=false,clean=0
 const guess=choice(touch,'Spočítat vlaštovky'),wrong=new Set()
 const board=document.createElement('section')
 board.className='flock';board.hidden=true;board.setAttribute('role','status')
 document.body.append(board)
 const inform=(title,text)=>{
  const dots=document.createElement('i'),b=document.createElement('strong')
  dots.textContent=[0,1,2].map(i=>i<round||stage==='right'?'●':i===round?'◉':'○').join(' ')
  b.textContent=title;board.replaceChildren(dots,b,' '+text)
 }
 // Half of what the camera sees along the ridge, from as far as the yard allows.
 const span=()=>4.6*Math.tan(cam.fov*PI/360)*cam.aspect
 const caption=()=>stage==='watch'&&!round&&clock<3.6&&!retry?[0,me,'Už se sbírají. Za pár týdnů budou pryč.']:
  stage==='right'?[0,me,'Čtrnáct. Kolik jich asi doletí až tam, kam letí?']:undefined
 function prepare(){
  const any=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),from=part?.to??any(4,5)
  part=[{leave:1,to:from+1,start:3.8,every:1.9,by:0},{leave:2,to:from+any(2,3),start:2.8,every:1.35,by:1},{leave:any(2,3),to:total,start:2.6,every:1,by:2}][round]
  part.from=from;part.low=part.to-any(0,2)
  wrong.clear();retry=false
 }
 function enter(next){
  stage=next;clock=0
  if(next==='right')audio.voices?.say(...said.count)
  if(next==='watch'){
   quiet=swallows.plan(part)
   // Counting again after a wrong guess stays quiet.
   if(!round&&!retry)audio.voices?.say(...said.gather)
   inform(`Sedí jich ${part.from}.`,retry?'Ještě jednou a pomaleji: kdo přiletí a kdo odletí?':round?'Počítej dál. Kdo jen proletí, toho nepočítej.':'Počítej, kdo přiletí a kdo odletí.')
  }
  if(next==='good')inform(`Správně, ${part.to}!`,round?'Teď jich poletí nejvíc.':'A další už se blíží.')
  if(next==='right')inform('Správně, 14!',clean===3?'Všechna tři kola napoprvé.':'Spočítal jsi celou řadu.')
  if(next==='pick'){
   inform(`Na začátku jich sedělo ${part.from}.`,'')
   const numbers=[0,1,2].map(i=>part.low+i)
   guess.ask('Kolik vlaštovek sedí na hřebeni teď?',numbers.map(String),i=>{
    if(numbers[i]!==part.to){wrong.add(i);retry=true;enter('watch');return}
    if(!retry)clean++
    if(round===2)enter('right')
    else enter('good')
   },true,wrong)
  }else guess.hide()
 }
 scenes.vlastovky=[{end:Infinity,mouse:true,skip:'Zpět do hry',cut:'in',live:caption,light:clear,
  begin(){
   twitter=audio.voices?.effects.start('swallows',.8)
   pos.set(yardSpot[0],0,yardSpot[1]);player.root.rotation.y=atan2(ridge.x-pos.x,ridge.z-pos.z)
   round=clean=0;part=null;prepare();enter('watch');board.hidden=false
  },
  act(dt){
   clock+=dt*(stage==='watch'&&retry?.7:1)
   swallows.narrow(span()<2.6)
   if(stage==='right')swallows.draw(quiet+clock)
   if(stage==='watch'){swallows.draw(clock);if(clock>=quiet)enter('pick')}
   if(stage==='good'){swallows.draw(quiet+clock);if(clock>2.2){round++;prepare();enter('watch')}}
   if(stage==='right'&&clock>4.9){
    if(!counted){counted=true;audio.discovery(true)}
    play.next()
   }
  },
  view(){
   if(stage==='pick')shot([pos.x-1.15,1.72,pos.z+.75],[pos.x,1.52,pos.z],0,1.4)
   else{
    const d=clamp(4.6*2.75/span(),3.6,4.6)
    player.root.visible=false
    if(span()<2.6){cam.position.set(ridge.x+4.9,ridge.y+.25,ridge.z);cam.lookAt(ridge.x,ridge.y+.1,ridge.z)}
    else{cam.position.set(ridge.x+d,ridge.y+.35-.24*d,ridge.z+.1);cam.lookAt(ridge.x,ridge.y+.3,ridge.z)}
   }
  },
  visible:on=>{guess.visible(on);board.hidden=!on||!stage},
  finish(){twitter?.(.6);twitter=null;audio.voices?.stop();stage='';guess.hide();board.hidden=true;swallows.narrow(false);swallows.rest();store()}}]

 const pick=i=>{
  picked.add(i);plants[i].visible=false;audio.rustle()
  // A poppy may come first, the line waits for a cornflower.
  if(!blooms[i][2]&&[...picked].filter(n=>!blooms[n][2]).length===1)tell(me,'Chrpa. Ta se do věnce hodí.',said.flower)
  if(picked.size===5)audio.discovery(true)
  store()
 }
 const nearest=(list,skip,r)=>{
  let best=r,id=-1
  list.forEach(([x,z],i)=>{const d=hypot(pos.x-x,pos.z-z);if(!skip.has(i)&&d<best){best=d;id=i}})
  return id
 }
 const {marianna}=early
 const flowerId=()=>done.has('marianka')?nearest(blooms,picked,1.25):-1,pearId=()=>given?-1:nearest(pears,sorted,1.1)
 spots.unshift(
  {near:()=>free()&&hauling&&horseNear()>=0,prompt:()=>'Napojit koně',act(){drinking=horseNear();play.begin('napojit')}},
  {near:()=>free()&&!bouquet&&picked.size===5&&marianna.on&&marianna.near(2.05),prompt:()=>'Dát Mariance květiny',act(){
   bouquet=true;adorn();audio.discovery(true);tell(me,'Tady máš ještě trochu barvy.',said.wreath);store()
  }},
  {near:()=>parts.free&&!house.inside&&!given&&good()===4&&kids.some(k=>k.near(2.4)),prompt:()=>'Dát dětem hrušky',act(){
   given=true;audio.discovery(true);tell(me,'Pro dobré zpěváky.',said.singers);store()
  }},
  {near:()=>free()&&done.has('kriz')&&kids.some(k=>k.near(2.4)),prompt:()=>played?'Hrát si znovu na formany':'Hrát si na formany',act:()=>play.begin('formani')}
 )
 spots.push(
  {near:()=>free()&&flowerId()>=0,prompt:()=>blooms[flowerId()][2]?'Utrhnout vlčí mák':'Utrhnout chrpu',act:()=>pick(flowerId())},
  {near:()=>free()&&pearId()>=0,prompt:()=>'Zvednout hrušku',act(){looking=pearId();play.begin('hruska')}},
  {near:()=>free()&&!hauling&&thirsty()&&done.has('marianka')&&well.ready&&well.near(pos),prompt:()=>'Nabrat vodu do vědra',act(){
   const first=thirsty()&&!drunk[0]&&!drunk[1]
   hauling=true;well.empty();audio.pour(.6)
   if(first)tell(me,'Neděle, neneděle, koně mají žízeň.',said.thirst)
   refresh()
  }},
  {near:()=>free()&&house.birds()&&close(...yardSpot,1.9),prompt:()=>counted?'Znovu spočítat vlaštovky':'Spočítat vlaštovky',act:()=>play.begin('vlastovky')}
 )
 let time=0
 play.extras.push(dt=>{
  time+=dt
  const idle=!play.step&&!parts.bearing
  pail.visible=hauling&&idle&&!house.inside
  basket.root.visible=!given&&good()>0&&!hauling&&idle&&!house.inside
  stars.forEach(({s,y,on},i)=>{
   const d=hypot(pos.x-s.position.x,pos.z-s.position.z)
   s.visible=!play.step&&free()&&d<7&&on()
   if(!s.visible)return
   s.position.y=y+.04*sin(time*3+i)
   s.scale.setScalar(.22*(.84+.27*cos(time*3+i))*min(1,7-d))
  })
 })
 return {
  get rows(){
   const late=evening()
   return [
    ['Natrhat chrpy a máky',bouquet,late?'':picked.size===5?'Mariance':picked.size?picked.size+'/5':'Strniště u cesty'],
    ['Napojit koně',!thirsty(),late?'':hauling?'Ke koním':thirsty()&&drunk[0]+drunk[1]?drunk[0]+drunk[1]+'/4':'Voda ze studny'],
    ['Nasbírat padané hrušky',given,good()===4?'Dětem':good()?good()+'/4':'Sad za stodolou'],
    ['Hrát si s dětmi na formany',played,late?'':done.has('kriz')?'U studny':'Až bude stát kříž'],
    ['Pomodlit se Anděl Páně',early.prayed,late?'':done.has('kriz')?'U zvonice':'Když zvoní zvon'],
    ['Spočítat vlaštovky',counted,'Na dvoře']
   ]
  },
  // The windlass answers only while somebody is thirsty and the hands are free.
  get cranking(){return !play.step&&free()&&!hauling&&thirsty()&&done.has('marianka')},
  carry:delta=>!play.step&&(pail.visible||basket.root.visible)?{pail:true,tip:0,
   heading:delta.lengthSq()>1e-8?atan2(delta.x,delta.z):player.root.rotation.y}:null,
  get hauling(){return hauling},
  get state(){return {flowers:[...picked],bouquet,horses:[...drunk],pears:[...sorted],given,played,counted}},
  restore(s){
   for(const i of s.flowers??[])if(plants[i]){picked.add(i);plants[i].visible=false}
   bouquet=!!s.bouquet;adorn()
   ;[0,1].forEach(i=>{drunk[i]=clamp(Number(s.horses?.[i])||0,0,2)})
   for(const i of s.pears??[])if(fallen[i]){sorted.add(i);fallen[i].visible=wormy.includes(i)}
   basket.fill(good())
   given=!!s.given;played=!!s.played;counted=!!s.counted
  }
 }
}
