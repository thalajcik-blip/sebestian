import {pupils} from './school-pupils.js'
import {daylight} from './spring-room.js'
import * as T from 'three'
import {villager} from './villagers.js?may'
import {lesson} from './spring-lesson.js'

const talk=[
 [0,'Á, pan Kubínek! Zase nové knížky z Dědictví?',true],
 [3.96,'Letošní podíl, pane učiteli. Ať mají děti co číst.'],
 [8.29,'A ještě bych měl jednu prosbu.'],
 [11.35,'Jen povídejte.',true],
 [12.69,'Jednou za měsíc bychom se tu rádi scházeli.'],
 [15.99,'Pomodlit se a předčítat si ze životů svatých. Celé bratrstvo.'],
 [21.59,'Škola je od toho, aby se v ní četlo. Přijdeme i se ženou.',true],
 [26.22,'Ale když už jste tady, nepomohl byste mi s těmi nejmenšími? Zrovna slabikují.',true],
 [32.4,'Tak, to jsem kdysi dělal celé tři roky.']
]
export const schoolTitle='Pomocník pana učitele'
export const schoolMemory=[
 [0,'Do školy jsem začal chodit v šesti letech. Napřed jsem se jí bál jako strašidla. Brzy jsem ale nechtěl domů.'],
 [9.03,'Číst jsem se naučil rychle a zlobil jsem se, když mě pan učitel ještě nechal slabikovat.'],
 [16.4,'Pan učitel Adler měl moc práce. Panští písaři mu nosili listiny a on si tím přivydělával.'],
 [23.77,'Ráno se s námi pomodlil, a pak nás nechal pomocníkovi. A tím pomocníkem jsem byl já. Celé tři roky.'],
 [32.38,'Nejvíc mě chytily příběhy v druhém díle čítanky. A teta Apolena, tátova sestra, mi půjčila Písmo svaté.'],
 [40.17,'Večer při přástkách, když ženy předly, jsem jim z něj předčítal. Tak jsem poprvé poznal, jakou radost dělá lidem dobrá kniha.']
]
export const schoolCard=`<h2>Jak se učilo ve škole?</h2>
<p>Do školy se chodilo šest let. Učilo se čtení, psaní, počítání a katechismus. Když učitel neměl čas, učili starší žáci ty mladší. Šebestián tak učil celé tři roky!</p>
<details><summary>Dobový kontext</summary><p>Učitel Adler si přivydělával psaním pro vrchnostenský úřad, který v Blažovicích sídlil. Jančík píše, že Šebestián „jsa po tři léta učitelem jiných, sám sebe nenaučil pravopisu“. V jeho tištěných spisech najdeš třeba „svátý“ místo „svatý“.</p>
<footer>Josef Jančík, Na toulkách Božích (1941) · Jana Bártková, Šebestián Kubínek, apoštol modlitby a dobré knihy (2016)</footer></details>`

function box(parent,x,y,z,w,h,d,color,map=null){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,map}))
 mesh.position.set(x,y,z);parent.add(mesh)
 return mesh
}
function plaque(parent,text,x,y,z,w,h){
 const c=document.createElement('canvas')
 c.width=768;c.height=Math.round(768*h/w)
 const b=c.getContext('2d')
 b.fillStyle='#213431';b.fillRect(0,0,c.width,c.height)
 b.strokeStyle='#d5bc83';b.lineWidth=4;b.strokeRect(12,12,744,c.height-24)
 b.fillStyle='#fff7da';b.font='italic '+Math.min(116,c.height*.65)+'px Georgia'
 b.textAlign='center';b.textBaseline='middle';b.fillText(text,384,c.height/2,700)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return box(parent,x,y,z,w,h,.04,0xffffff,map)
}
function classroom(room,template,wood){
 const oak=0xb58057,sky=daylight()
 const plank=(...args)=>box(room,...args,oak,wood)
 box(room,0,1.8,-2.5,8,3.8,.12,0xffe6be)
 for(const x of [-4,4])box(room,x,1.8,1.75,.1,3.8,8.5,0xf5dfbc)
 for(let i=0;i<30;i++)plank(0,-.045,-2.35+i*.29,8,.09,.288)
 plank(0,3.3,1.75,8,.14,8.5)
 for(let x=-3;x<=3;x+=1.5)plank(x,3.15,1.75,.16,.22,8.5)
 plank(0,.35,-2.41,8,.7,.08)
 plank(0,1.72,-2.34,2.52,1.3,.09)
 // Wooden cross centred between the blackboard and the ceiling beam.
 plank(0,2.714,-2.393,.065,.51,.065)
 plank(0,2.81,-2.39,.33,.061,.067)
 plaque(room,'Ma   me   mi   mo   mu',0,1.72,-2.27,2.4,1.18)
 plank(0,1.08,-2.22,2.48,.06,.25)
 box(room,.62,1.124,-2.15,.12,.02,.02,0xfff9dd)
 for(const x of [-2.4,2.4]){
  plank(x,1.75,-2.38,1.23,1.69,.06)
  const pane=new T.Mesh(new T.PlaneGeometry(1.09,1.52),sky)
  pane.position.set(x,1.75,-2.33);room.add(pane)
  plank(x,1.75,-2.3,.044,1.53,.06)
  for(const y of [1.49,2.01])plank(x,y,-2.3,1.1,.04,.06)
  plank(x,.89,-2.27,1.4,.07,.29)
 }
 plank(1.75,.66,-2.2,1.08,.06,.4)
 // Glazed stove, iron fire door and flue in the corner.
 for(let i=0;i<7;i++){
  box(room,3.35,.14+i*.255,-1.62,.76,.249,.78,0x597057)
  box(room,3.35,.033+i*.255,-1.62,.79,.028,.81,0x465b42)
 }
 box(room,3.35,.53,-1.22,.42,.42,.05,0x292321)
 box(room,3.48,.55,-1.17,.15,.035,.05,0x987044)
 box(room,3.35,1.83,-1.62,.86,.12,.87,0x415338)
 box(room,3.35,2.56,-1.62,.19,1.42,.19,0x292321)
 function desk(x,z,w,h,d){
  plank(x,h,z,w,.06,d)
  for(const s of [-1,1])plank(x+s*(w/2-.1),h/2,z,.085,h,d*.91)
 }
 desk(-.85,-1.69,.64,.45,.43)
 desk(-.86,-1.08,1.31,.76,.53)
 for(let i=0;i<3;i++)box(room,-1.28,.812+i*.047,-1.08,.32,.045,.23,[0x513028,0x736047,0x273b32][i])
 box(room,-.54,.821,-1.08,.08,.105,.08,0x25231f)
 box(room,-.54,.965,-1.08,.014,.24,.014,0xd4b68c).rotation.z=-.2
 const teacher=villager(room,template,-.85,false)
 teacher.root.position.z=-1.69;teacher.root.rotation.y=.72
 teacher.root.getObjectByName('cap').visible=false
 pupils(room,desk)
 const light=new T.PointLight(0xffebce,13,9)
 light.position.set(-1.7,2.85,.54);room.add(light)
 return teacher
}

export function school(scene,template,wood,player,pos,cam,score,readMouth,refresh){
 const room=new T.Group(),stack=new T.Group()
 room.position.y=70;room.visible=false;scene.add(room)
 player.root.add(stack);stack.visible=false;stack.position.set(0,1.072,.42)
 for(let i=0;i<5;i++){
  const color=[0x672b21,0x263e48,0x64371d,0x454625,0x882e22][i]
  const book=new T.Group();stack.add(book);book.position.y=i*.053;book.rotation.y=.08*Math.sin(i*4)
  box(book,0,.026,0,.335,.04,.22,0xf9deb1)
  for(const y of [.004,.049])box(book,0,y,0,.35,.008,.23,color)
  box(book,0,.026,.113,.35,.05,.012,color)
  for(const s of [-1,1])box(book,s*.132,.026,.12,.008,.048,.003,0xe3b357)
 }
 let phase='chest',time=0,teacher,duration
 const pupil=new T.Vector3(.65,70,-.47)
 const beginLesson=lesson(()=>{
  phase='memory';time=0
  room.add(stack);stack.position.set(1.75,.69,-2.2)
  refresh()
 })
 function prompt(inside){
  if(phase==='lesson')return ''
  if(phase==='talk')return 'Přejít ke slabikování'
  if(phase==='memory')return 'Přeskočit vzpomínku'
  if(inside)return phase==='chest'&&Math.hypot(pos.x-2.8,pos.z-2.19)<1.55?'Vzít z truhly knihy do školy':''
  if(Math.hypot(pos.x-8.8,pos.z+9.96)<2)return phase==='carry'?'Předat knihy panu učiteli':'Škola'
  return ''
 }
 function interact(inside,hint){
  if(phase==='talk'){
   score?.finish();phase='lesson';beginLesson()
  }else if(phase==='memory'){
   phase='done';room.visible=false
   document.body.classList.remove('classView')
  }else if(inside){
   phase='carry';stack.visible=true
   hint('Šebestián','Ty knížky by se daly nosit nějak šikovněji…',4)
  }else if(phase==='carry'){
   teacher??=classroom(room,template,wood)
   room.visible=true;phase='talk';time=0
   duration=score?.speak('teacher')??36.68
  }else if(phase==='done')hint('Učitel','Tak večer, pane Kubínku. Lavice připravíme.',4)
  else hint('Šebestián','Knížky pro pana učitele mám doma v truhle pod oknem.',5)
  refresh()
 }
 function update(dt,say,jaw){
  if(phase==='lesson')return
  const speaking=phase==='talk'
  time=speaking&&score?score.voiceTime():time+dt
  if(time>=(speaking?duration:50)){interact(false);return}
  const [,text,isTeacher]=(speaking?talk:schoolMemory).findLast(([at])=>time>=at)
  const mouth=speaking?readMouth():{open:0,round:0}
  const silent={open:0,round:0}
  teacher.pose(dt,pupil,time,isTeacher,0,isTeacher?mouth:silent,false)
  if(!isTeacher)jaw(mouth.open,mouth.round)
  say(isTeacher?'Učitel':'Šebestián',text)
  const wide=!speaking||time<3.96||time>26.22
  document.body.classList.toggle('classView',wide)
  const z=wide?4.36:Math.min(1.75,Math.max(1.3,1.8/cam.aspect))
  cam.position.set(wide?.08:-.48,wide?72.32:71.58,z)
  cam.lookAt(-.1,wide?71.22:71.43,-1.12)
 }
 return {prompt,interact,update,pupil,
  get carrying(){return phase==='carry'||phase==='talk'||phase==='lesson'},
  get busy(){return room.visible},get playing(){return phase==='lesson'},
  get done(){return phase==='done'}}
}
