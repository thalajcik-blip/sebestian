import * as T from 'three'
import {rozalie} from './rozalie.js'

const conversation=[
 [0,'Rozálie','Pán Bůh zaplať, Šebestiáne. Já stará žebračka, a vy mě tu krmíte jako vlastní.'],
 [7.94,'Šebestián','Ale babičko, u našeho stolu jste doma. Jen jezte, ať vám to chutná.'],
 [13.82,'Rozálie','Marianka mi ještě dřív povídala něco o nějakých růžích. Co zas máš za lubem?'],
 [21.61,'Šebestián','Hledám patnáct lidí, kteří se budou denně modlit jeden desátek. Přidáte se?'],
 [27.39,'Rozálie','Já, dítě? Já už nic jiného neumím než ten růženec. Ráda budu tvou růžičkou.']

]
export const guest='Host, kterého jsme se báli'
export const recollection=[
 [0,'Ty rýhy tu jsou od toho Francouze…'],
 [4.08,'Když mi bylo deset, přišli Francouzi podruhé. A tentokrát bydlel jeden voják přímo u nás.'],
 [11.53,'Maminka mu uvařila večeři, jak nejlíp uměla. Nic si nežádal.'],
 [16.91,'Ale po jídle si sedl za tenhle stůl a tloukl do něj, až se celý dům třásl. A my jsme se báli a ani nedutali.'],
 [26.9,'Vojsko u nás zůstalo skoro čtyři měsíce.'],
 [30.2,'Odtáhli až na Dušičky. To se celé dědině ulevilo.'],
 [36.95,'Tenkrát u našeho stolu seděl host, kterého jsme se báli.'],
 [41.12,'Dneska tu sedí babička Rozálie. A ta tu má být jako doma.']
]
export const guestPictures=[
 [1,'supper','Večeře pro francouzského vojáka'],
 [3,'fist','Rána do stolu'],
 [4,'departure','Odchod vojska z Blažovic'],
 [5,'candles','Dušičky v Tvarožné']
]
export const context=`<h2>Kdo byla babička Rozálie?</h2>
<p>Rozálie byla stará žebračka. U Kubínků našla střechu nad hlavou a místo u stolu. Šebestián nejraději pomáhal těm, kteří se styděli žebrat.</p>
<details><summary>Dobový kontext</summary><p>Podle blažovické kroniky zemřela roku 1844 v domě č. 30 žebračka Rozálie Ostřížková ve věku 92 let. U Kubínků zřejmě našla poslední útočiště. Její rozhovory ve hře jsme napsali sami.</p></details>
<h2>Francouzi podruhé</h2><p>Roku 1809 se Francouzi vrátili. Tentokrát se u Blažovic nebojovalo, ale vojáci bydleli přímo v domech a lidé je museli živit. Odešli až na Dušičky.</p>
<details><summary>Dobový kontext</summary><p>Po příměří ve Znojmě 11. července 1809 se francouzské pluky rozložily kolem Brna. Poslední odtáhly 3. listopadu 1809. Rýhy na stole jsme pro hru domysleli.</p><footer>Bártková (2016) podle Kroniky obce Blažovice III · Jančík (1941) podle Kubínkových Dějů</footer></details>`

function mesh(parent,g,color,x=0,y=0,z=0){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.82}))
 m.position.set(x,y,z)
 parent.add(m)
 return m
}
function meal(){
 const tray=new T.Group()
 mesh(tray,new T.CylinderGeometry(.224,.211,.015,48),0x92603b,0,.008).scale.z=.76
 const profile=[[0,0],[.072,0],[.108,.042],[.132,.107],[.131,.116],[.122,.116],[.114,.09],[0,.09]]
 const bowl=mesh(tray,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),48),0xe2bb85,0,.016,-.023)
 mesh(bowl,new T.TorusGeometry(.129,.003,8,48),0x70412a,0,.099).rotation.x=Math.PI/2
 mesh(bowl,new T.CylinderGeometry(.117,.115,.008,48),0xc78634,0,.094)
 for(let i=0;i<17;i++){
  const r=.024+i*.0048
  mesh(bowl,new T.SphereGeometry(.009,8,6),[0xe9b550,0x69703a,0xd66c26][i%3],r*Math.cos(i*4),.097,r*Math.sin(i*4))
 }
 const bread=mesh(tray,new T.SphereGeometry(1,24,16),0x955025,0,.048,.124)
 bread.scale.set(.122,.038,.038)
 mesh(bread,new T.SphereGeometry(1,24,16),0xe4b974,0,.22,0).scale.set(.91,.83,.88)
 return tray
}

export function lunch(room,template,player,pos,cam,score,readMouth,scene,obstacles){
 const grandmother=rozalie(room,template,{seated:true})
 grandmother.root.position.set(1.71,0,-2.52)
 grandmother.root.visible=false
 const porch=new T.Group(),target=new T.Vector3()
 porch.position.set(-2.51,0,8.05);porch.rotation.y=Math.PI/2
 scene.add(porch)
 mesh(porch,new T.BoxGeometry(1.38,.074,.42),0x876142,0,.427,0)
 for(const x of [-.54,.54])mesh(porch,new T.BoxGeometry(.09,.42,.36),0x71482a,x,.21,0)
 obstacles.push([-2.51,0,8.05,.48,.5,1.38])
 porch.add(grandmother.root)
 grandmother.root.position.set(0,0,0)
 grandmother.root.visible=true
 const tray=meal()
 player.carry.add(tray)
 tray.visible=false
 for(let i=0;i<6;i++){
  const scratch=mesh(room,new T.BoxGeometry(.14+i*.017,.001,.004),0x59351d,1.57+i*.033,.847,-1.34+.04*Math.sin(i*4))
  scratch.rotation.y=.6+i*.13
 }
 let duration=0,reply,ending,playingEnding=false,invited=false
 let phase='waiting',time=0,done=false,remembered=false
 const close=()=>Math.hypot(pos.x-1.42,pos.z+1.12)<1.36
 const busy=()=>phase==='talk'||phase==='memory'
 function prompt(){
  if(phase==='talk')return 'Přeskočit rozhovor'
  if(phase==='memory')return 'Přeskočit vzpomínku'
  if(close()&&phase==='waiting'&&invited)return 'Promluvit si s Rozálií'
  if(close()&&phase==='carry')return 'Podat oběd babičce Rozálii'
  if(close()&&done)return 'Podívat se na stůl'
  return ''
 }
 function finish(){
  score?.finish()
  if(phase==='talk')done=true
  if(phase==='memory')remembered=true
  phase='served'
 }
 function interact(hint,total){
  if(phase==='waiting'){
   if(grandmother.root.visible&&close())hint('lunch')
   return
  }
  if(busy()){finish();return}
  time=0
  const responses={9:'Tak to už je nás devět. Ještě šest.',12:'Tak to už je nás dvanáct. Ještě tři.',15:'Tak už je nás všech patnáct!'}
  reply=[36.1,'Šebestián',responses[total+1]]
  playingEnding=false
  if(done){
   duration=score?.speak('guest')??46.45
   phase='memory';return
  }
  // The original nine-person ending is already part of the lunch track.
  ending=total===11?[7.32,10.51]:total===14?[10.51,12.92]:null
  const full=score?.speak('rozalie',0,ending?reply[0]:Infinity)
  duration=ending?reply[0]+ending[1]-ending[0]:(full??39.87)
  phase='talk'
  room.add(tray)
  tray.position.set(1.71,.848,-1.95)
 }
 const seated=new T.Vector3(2.997,50,-1.44)
 function update(dt,inside,refresh,say,jaw,showGuest,hintMouth){
  if(!invited){
   if(!inside)grandmother.pose(dt,porch.worldToLocal(target.copy(pos)),hintMouth)
   return
  }
  if(!inside||!grandmother.root.visible)return
  if(busy()){
   time=score?score.voiceTime()+(playingEnding?reply[0]:0):time+dt
   if(phase==='talk'&&ending&&!playingEnding&&time>=reply[0]){
    playingEnding=true
    score?.speak('lines',...ending)
    time=reply[0]
   }
   if(time>=duration+.15){finish();refresh()}
  }
  const cue=phase==='talk'?(time>=reply[0]?reply:conversation.findLast(([at])=>time>=at)):null
  const speaking=cue?.[1]==='Rozálie'
  const silent={open:0,round:0}
  const mouth=cue?readMouth():silent
  grandmother.pose(dt,cue?seated:pos,speaking?mouth:hintMouth)
  if(cue){
   say(cue[1],cue[2])
   if(!speaking)jaw(mouth.open,mouth.round)
   const distance=Math.max(1,1.12/cam.aspect)
   cam.position.set(2.14-1.03*distance,51.42,-1.78+1.19*distance)
   cam.lookAt(2.22,50.84,-1.96)
  }else if(phase==='memory'){
   if(time<recollection[1][0])say('Šebestián',recollection[0][1])
   else showGuest(time,duration)
   cam.position.set(1.21,51.38,-.9)
   cam.lookAt(1.66,50.85,-1.36)
  }
 }
 return {prompt,interact,update,seated,
  // Expects invite() to have seated Rozálie in the room.
  restore(memory){
   done=true;remembered=memory;phase='served'
   room.add(tray);tray.visible=true
   tray.position.set(1.71,.848,-1.95)
  },
  porchNear:()=>!invited&&Math.hypot(pos.x+2.51,pos.z-8.05)<1.86&&pos.z>7.29,
  invite(){
   invited=true
   room.add(grandmother.root)
   grandmother.root.position.set(1.71,0,-2.52)
  },
  grandmother,
  take(){phase='carry';tray.visible=true},
  get showingPage(){return phase==='memory'&&time>=recollection[1][0]},
  get carrying(){return phase==='carry'},
  get sitting(){return phase==='talk'},
  get busy(){return busy()},
  get done(){return done},get remembered(){return remembered}
 }
}
