import {pictureMap} from './pictures.js'
import {tavern} from './tavern.js'
import {pupils} from './school-pupils.js'
import {classroomDecor,limewash} from './spring-decor.js'
import {daylight} from './spring-room.js'
import * as T from 'three'
import {villager} from './villagers.js?desk'
import {lesson,memoryStart} from './spring-lesson.js?board'
import {groom} from './spring-teacher.js'
import {gathering as company} from './spring-gathering.js'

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
const innCue=9.64,replyCue=13.05
const closing=[
 [0,'Vypravěč','Tak rozkvetla v Blažovicích první růže.'],
 [3.55,'Vypravěč','Zanedlouho jich bylo dvanáct.'],
 [5.77,'Vypravěč','Sto osmdesát lidí, mladých i starých.'],
 [innCue,'Vypravěč','Jenom v šenku se ještě dlouho svítilo do noci…'],
 [replyCue,'Šebestián','Inu, Pane Bože. I na to jednou dojde.']
]
// The album retells the closing narration under the two evening paintings.
export const roseTitle='První růže'
export const rosePictures=[
 [0,'evening-school','Večerní setkání ve škole'],
 [3,'evening-inn','V šenku se ještě svítí']
]
export const roseMemory=closing.map(([at,who,text])=>[at,who==='Šebestián'?`„${text}“`:text])
export const schoolTitle='Pomocník pana učitele'
export const schoolPictures=[
 [0,'school-start','Poprvé ve škole'],
 [3,'adler','Pan učitel Adler při psaní listin'],
 [6,'helper','Šebestián učí děti slabikovat'],
 [7,'reader','Šebestián nad druhým dílem čítanky'],
 [8,'apolena','Teta Apolena půjčuje Šebestiánovi Písmo svaté'],
 [9,'spinning','Večerní čtení při přástkách']
]
export const schoolMemory=[
 [0,'Do školy jsem začal chodit v šesti letech.'],
 [3.05,'Napřed jsem se jí bál jako strašidla. Brzy jsem ale nechtěl domů.'],
 [8.64,'Číst jsem se naučil rychle a zlobil jsem se, když mě pan učitel ještě nechal slabikovat.'],
 [15.55,'Pan učitel Adler měl moc práce.'],
 [18.38,'Panští písaři mu nosili listiny a on si tím přivydělával.'],
 [23.36,'Ráno se s námi pomodlil a pak nás nechal pomocníkovi.'],
 [27.89,'A tím pomocníkem jsem byl já. Celé tři roky.'],
 [32.81,'Nejvíc mě chytily příběhy v druhém díle čítanky.'],
 [36.77,'A teta Apolena, tátova sestra, mi půjčila Písmo svaté.'],
 [42.02,'Večer při přástkách, když ženy předly, jsem jim z něj předčítal.'],
 [47.39,'Tak jsem poprvé poznal, jakou radost dělá lidem dobrá kniha.']
]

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
const ferdinand=()=>pictureMap('journal-art/ferdinand.jpg',4)
function portrait(room,wood){
 const x=-2.4,y=1.75
 const map=ferdinand()
 box(room,x,y,-2.404,.49,.68,.064,0x754229,wood)
 box(room,x,y,-2.368,.435,.625,.019,0xc29a52)
 const canvas=new T.Mesh(new T.PlaneGeometry(.406,.59),new T.MeshStandardMaterial({map,roughness:.82}))
 canvas.position.set(x,y,-2.356)
 room.add(canvas)
}

function firewood(room,wood){
 const bark=new T.MeshStandardMaterial({map:wood,color:0x794729})
 const cut=new T.MeshStandardMaterial({map:wood,color:0xe9ba80})
 const log=new T.CylinderGeometry(.077,.082,.48,9)
 for(let row=0;row<4;row++)for(let i=0;i<5-row;i++){
  const piece=new T.Mesh(log,[bark,cut,cut])
  piece.rotation.set(Math.PI/2,i*1.7,.04*Math.sin(i+row))
  piece.position.set(2.46+(i-2+row*.5)*.165,.08+row*.14,-1.47+.042*Math.sin(5*i+row))
  room.add(piece)
 }
}

function writingSet(room){
 const stand=new T.Group()
 stand.position.set(-.49,.79,-1.05)
 room.add(stand)
 const brass=new T.MeshStandardMaterial({color:0xb78645,metalness:.48,roughness:.34})
 const glass=new T.MeshStandardMaterial({color:0x14252a,roughness:.16})
 const ink=new T.MeshStandardMaterial({color:0x080912,roughness:.1})
 function place(geometry,material,y){
  const part=new T.Mesh(geometry,material)
  part.position.y=y;stand.add(part)
  return part
 }
 place(new T.CylinderGeometry(.089,.093,.014,16),brass,.007)
 const profile=[[0,.014],[.064,.014],[.069,.026],[.061,.083],[.036,.1],[.036,.122],[.026,.122],[.026,.097]]
 place(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),12),glass,0)
 place(new T.TorusGeometry(.036,.007,8,24),brass,.12).rotation.x=Math.PI/2
 place(new T.CylinderGeometry(.026,.026,.004,20),ink,.108)
 const quill=new T.Group()
 quill.position.y=.095;quill.rotation.z=-.42
 stand.add(quill)
 const shaft=new T.Mesh(new T.CylinderGeometry(.001,.005,.39,8),new T.MeshStandardMaterial({color:0xb58a4d}))
 shaft.position.y=.195;quill.add(shaft)
 const feather=new T.Shape()
 feather.moveTo(0,.084)
 feather.bezierCurveTo(-.032,.128,-.048,.23,-.032,.27)
 feather.lineTo(-.012,.253);feather.lineTo(-.031,.277)
 feather.quadraticCurveTo(-.025,.34,0,.39)
 feather.quadraticCurveTo(.043,.31,.033,.211)
 feather.lineTo(.013,.196);feather.lineTo(.032,.204)
 feather.quadraticCurveTo(.029,.132,0,.084)
 const vane=new T.Mesh(new T.ShapeGeometry(feather),new T.MeshStandardMaterial({color:0xffefd2,side:T.DoubleSide}))
 quill.add(vane)
}

function bookcase(room,wood){
 const shelf=new T.Group()
 shelf.name='Classroom library'
 shelf.position.set(-3.71,0,-1.23)
 shelf.rotation.y=Math.PI/2
 room.add(shelf)
 const oak=0xb98251
 const board=(x,y,z,w,h,d,color=oak)=>box(shelf,x,y,z,w,h,d,color,wood)
 board(0,1.14,-.193,1.81,2.1,.035,0x68432e)
 for(const s of [-1,1]){
  board(s*.89,1.14,0,.065,2.08,.4)
  board(s*.89,1.14,.206,.078,2.08,.028)
 }
 board(0,.068,0,1.89,.136,.43)
 board(0,2.18,0,1.9,.072,.44)
 board(0,2.24,0,1.97,.055,.47)
 for(let row=0;row<5;row++)board(0,.16+.4*row,0,1.72,.048,.4)

 // Batch the bindings, gilt bands and page blocks in a single draw call.
 const parts=[]
 const colors=[0x71372a,0x485039,0x85462c,0x30404a,0x58372a,0x8e663b,0x374c40]
 let seed=1844
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let row=0;row<5;row++){
  const base=.184+row*.4
  const stack=row===1||row===3
  const start=row===3?-.46:-.83,end=row===1?.44:.83
  for(let left=start;left<end-.08;){
   const w=.04+random()*.037,h=.225+random()*.102,x=left+w/2
   const z=.128+random()*.044
   parts.push([x,base+h/2,z-.104,w,h,.208,colors[Math.floor(random()*colors.length)]])
   if(random()>.24)for(const y of [.034,h-.05,h-.035])
    parts.push([x,base+y,z,w*.94,.006,.003,0xc89952])
   left+=w+.004
   if(random()<.12)left+=.055
  }
  if(stack)for(let i=0;i<4;i++){
   const x=(row===1?.645:-.645)+.035*(random()-.5),y=base+.031+i*.062
   parts.push([x,y,.04,.304,.062,.222,colors[i+row-1]])
   parts.push([x,y,.152,.277,.044,.004,0xd4b982])
  }
 }
 const books=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),parts.length)
 const matrix=new T.Matrix4()
 parts.forEach(([x,y,z,w,h,d,c],i)=>{
  books.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
  books.setColorAt(i,new T.Color(c))
 })
 shelf.add(books)
}

// Without a template nobody teaches, as on the Sunday of chapter II.
export function classroom(room,template,wood,lantern){
 const oak=0xb58057,sky=daylight()
 const plank=(...args)=>box(room,...args,oak,wood)
 box(room,0,1.8,-2.5,8,3.8,.12,0xffeccb,limewash(1))
 for(const x of [-4,4])box(room,x,1.8,1.75,.1,3.8,8.5,0xf9e6c6,limewash(x))
 // The back wall with the door, seen when the camera faces the benches.
 box(room,0,1.8,5.94,8,3.8,.12,0xf9e6c6,limewash(3))
 plank(0,.35,5.86,8,.7,.06)
 plank(.1,1.06,5.83,1.12,2.12,.07)
 for(const y of [.62,1.52])plank(.1,y,5.785,.94,.09,.03)
 for(let i=-2;i<=2;i++)box(room,.1+i*.2,1.06,5.793,.008,2.02,.006,0x3a2013)
 box(room,.5,1.06,5.76,.035,.16,.05,0x292321)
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
 {
  const x=2.4
  plank(x,1.75,-2.38,1.23,1.69,.06)
  const pane=new T.Mesh(new T.PlaneGeometry(1.09,1.52),sky)
  pane.position.set(x,1.75,-2.33);room.add(pane)
  plank(x,1.75,-2.3,.044,1.53,.06)
  for(const y of [1.49,2.01])plank(x,y,-2.3,1.1,.04,.06)
  plank(x,.89,-2.27,1.4,.07,.29)
 }
 plank(1.75,.66,-2.2,1.08,.06,.4)
 // Hang a copy by its wire handle on the pier between board and window.
 const lamp=lantern.clone()
 lamp.position.set(1.52,1.59,-2.26)
 room.add(lamp)
 box(room,1.52,2.13,-2.435,.066,.12,.022,0x382f25)
 box(room,1.52,2.128,-2.33,.018,.018,.22,0x382f25)
 box(room,1.52,2.15,-2.225,.018,.055,.018,0x382f25)
 // Glazed stove, iron fire door and flue in the corner.
 for(let i=0;i<7;i++){
  box(room,3.35,.14+i*.255,-1.62,.76,.249,.78,0x597057)
  box(room,3.35,.033+i*.255,-1.62,.79,.028,.81,0x465b42)
 }
 box(room,3.35,.53,-1.22,.42,.42,.05,0x292321)
 box(room,3.48,.55,-1.17,.15,.035,.05,0x987044)
 box(room,3.35,1.83,-1.62,.86,.12,.87,0x415338)
 box(room,3.35,2.56,-1.62,.19,1.42,.19,0x292321)
 function desk(x,z,w,h,d,inset=.1){
  plank(x,h,z,w,.06,d)
  for(const s of [-1,1])plank(x+s*(w/2-inset),h/2,z,.085,h,d*.91)
 }
 desk(-.85,-1.69,.64,.45,.43)
 desk(-.86,-1.08,1.31,.76,.53)
 for(let i=0;i<3;i++)box(room,-1.28,.812+i*.047,-1.08,.32,.045,.23,[0x513028,0x736047,0x273b32][i])
 portrait(room,wood)
 bookcase(room,wood)
 firewood(room,wood)
 writingSet(room)
 let teacher=null
 if(template){
  teacher=villager(room,template,-.85,false,false,{look:{name:'Učitel',hair:0x5c5650,shaven:true,vest:0x23303f,trousers:0x2c2c31}})
  teacher.root.position.z=-1.69;teacher.root.rotation.y=.72
  teacher.root.getObjectByName('cap').visible=false
  groom(teacher.root)
 }
 const pupilsGroup=new T.Group()
 room.add(pupilsGroup)
 pupils(pupilsGroup,desk)
 const light=new T.PointLight(0xffebce,13,9)
 light.position.set(-1.7,2.85,.54);room.add(light)
 return {teacher,pupilsGroup,sky,light,lamp,decor:classroomDecor(room,wood,sky)}
}

export function school(scene,template,wood,player,pos,cam,score,readMouth,refresh,lantern,pond,meal,audio){
 const room=new T.Group(),stack=new T.Group()
 room.position.y=70;room.visible=false;scene.add(room)
 // The class is built on arrival, its emperor must be here by then.
 ferdinand()
 player.carry.add(stack);stack.visible=false
 for(let i=0;i<5;i++){
  const color=[0x672b21,0x263e48,0x64371d,0x454625,0x882e22][i]
  const book=new T.Group();stack.add(book);book.position.y=i*.053;book.rotation.y=.08*Math.sin(i*4)
  box(book,0,.026,0,.335,.04,.22,0xf9deb1)
  for(const y of [.004,.049])box(book,0,y,0,.35,.008,.23,color)
  box(book,0,.026,.113,.35,.05,.012,color)
  for(const s of [-1,1])box(book,s*.132,.026,.12,.008,.048,.003,0xe3b357)
 }
 pond.place(room)
 let phase='chest',time=0,teacher,duration,interior,rose
 const lamps=tavern(scene,wood)
 const walk=new T.Vector3(),glows=[]
 // The lantern lights his way home after the meeting.
 const torch=lantern.clone()
 torch.getObjectByName('flame').visible=true
 torch.position.set(0,-.4,0);torch.visible=false
 const shine=new T.PointLight(0xffa34d,2.6,6.5,1.6)
 shine.position.set(0,.2,.12);torch.add(shine)
 player.bucket.add(torch)
 // A slip in his fingers, shown while he hands it over.
 const slip=box(room,0,0,0,.11,.003,.16,0xfff0cd);slip.visible=false
 const from=new T.Vector3(),to=new T.Vector3()
 let walked=0
 const endCard=document.querySelector('#ending')
 const nextChapter=document.createElement('button')
 nextChapter.textContent='Další kapitola　→'
 nextChapter.onclick=()=>{
  location.href='?chapter=2'+(new URLSearchParams(location.search).has('touch')?'&touch':'')
 }
 endCard.append(nextChapter)
 endCard.querySelector('small').textContent='Konec kapitoly I　◆　Blažovice, 1844'
 endCard.querySelector('p').textContent='V Blažovicích rozkvetla první růže živého růžence. Šebestián se rozhodl, že to nebude poslední.'
 endCard.onkeydown=e=>e.stopPropagation()
 endCard.onclose=()=>{
  phase='finished'
  document.body.classList.remove('epilogue')
  refresh()
 }
 // The audio clock moves in uneven steps. Walk by the frame time and only lean
 // towards the voice, so neither the stride nor the camera jerks.
 function walkHome(delta,dt){
  if(phase==='ending'){
   const drift=score?score.voiceTime()-walked-dt:0
   walked+=dt+(Math.abs(drift)>.25?drift:drift*(1-Math.exp(-dt)))
  }
  const progress=Math.min(1,walked/10)
  delta.copy(walk)
  walk.set(7.5-3.5*progress,0,-9.96+8.8*progress)
  delta.subVectors(walk,delta)
  return walk
 }
 const gathering=[
  [0,'Šebestián','Pochválen buď Ježíš Kristus.'],
  [2.98,'Všichni','Až na věky. Amen.'],
  [5.59,'Šebestián','Tak jsme tady. Patnáct duší, jedna celá růže.'],
  [10.04,'Šebestián','Každý dostane lístek s jedním tajemstvím.'],
  [13,'Šebestián','Ten desátek se budete modlit celý měsíc. Pak si lístky vyměníme.'],
  [18.14,'Rozálie','A když zapomenu, Šebestiáne?'],
  [21.19,'Šebestián','Tak vám to připomene Kačenka. Viď, Kačenko?'],
  [24.33,'Kačenka','Připomenu, babičko!'],
  [25.93,'Učitel','A teď nám, pane Kubínku, něco přečtěte.'],
  [29.56,'Šebestián','Rád. Z letošní knížky od Dědictví…']
 ]
 const handing=10.04,passing=13,handed=18.14,rest=new T.Vector3()
 function evening(){
  lamps.visible=true
  phase='ready'
  pond.place(room)
  room.add(meal.grandmother.root)
  interior.pupilsGroup.visible=false
  rose=company(room,template,teacher,meal.grandmother.root)
  interior.sky.color?.setHex(0x31416f)
  // Candles take over: a low warm lamp fills the room, two light the faces.
  interior.light.intensity=2.1;interior.light.color.setHex(0xffd09a)
  interior.decor.evening()
  // Under so warm a light the oak would turn red.
  room.traverse(o=>{if(o.isMesh&&o.material.map===wood)o.material.color.lerp(new T.Color(0x86907a),.85)})
  interior.lamp.getObjectByName('flame').visible=true
  for(const x of [-1.34,1.34]){
   const glow=new T.PointLight(0xffc07a,1.7,5.5)
   glow.position.set(x,1.12,1.5);room.add(glow);glows.push(glow)
  }
 }
 function enterClass(){
  interior=classroom(room,template,wood,lantern)
  teacher=interior.teacher
 }
 function storeBooks(){room.add(stack);stack.position.set(1.75,.69,-2.2)}
 function restore(){
  enterClass();storeBooks()
  stack.visible=true
  phase='done'
  pond.place(null)
 }
 const pupil=new T.Vector3(.65,70,-.47)
 const beginLesson=lesson(()=>{
  phase='memory';time=0
  duration=(score?.speak('lesson',memoryStart)??94.93)-memoryStart
  storeBooks()
  refresh()
 },score,audio)
 function prompt(inside){
  if(phase==='lesson'||phase==='dismiss')return ''
  if(phase==='ending')return 'Přeskočit závěr'
  if(phase==='credits')return ''
  if(phase==='meeting')return 'Přeskočit setkání'
  if(phase==='talk')return 'Přejít ke slabikování'
  if(phase==='memory')return 'Přeskočit vzpomínku'
  if(inside)return phase==='chest'&&Math.hypot(pos.x-2.8,pos.z-2.19)<1.55?'Vzít z truhly knihy do školy':''
  if(Math.hypot(pos.x-8.8,pos.z+9.96)<2)return phase==='ready'?'Jít na večerní setkání':phase==='finished'?'Připomenout večerní setkání':phase==='carry'?'Předat knihy panu učiteli':'Škola'
  return ''
 }
 function interact(inside,hint){
  if(phase==='dismiss'||phase==='lesson')return
  if(phase==='ready'||phase==='finished'){
   room.visible=true;phase='meeting';time=0
   duration=score?.speak('evening')??33
  }else if(phase==='meeting'){
   lamps.visible=true
   phase='ending';room.visible=false;time=walked=0
   walk.set(7.5,0,-9.96)
   duration=score?.speak('ending')??17.24
   document.body.classList.remove('classView')
   document.body.classList.add('epilogue')
  }else if(phase==='ending'){
   score?.finish()
   phase='credits'
   endCard.showModal()
   const canvas=document.pointerLockElement
   if(canvas){
    document.exitPointerLock()
    endCard.addEventListener('close',()=>canvas.requestPointerLock()?.catch(()=>{}),{once:true})
   }
  }else if(phase==='talk'){
   score?.finish();phase='lesson';refresh();beginLesson()
  }else if(phase==='memory'){
   score?.finish()
   phase='dismiss';time=0;duration=3.35
   score?.speak('day',0,duration)
  }else if(inside){
   phase='carry';stack.visible=true
   hint('carryBooks')
  }else if(phase==='carry'){
   enterClass()
   room.visible=true;phase='talk';time=0
   duration=score?.speak('teacher')??36.68
  }else if(phase==='done')hint('evening')
  else hint('missingBooks')
  refresh()
 }
 function update(dt,say,jaw,showSchool){
  torch.visible=phase==='ending'||phase==='credits'
  slip.visible=false
  if(phase==='lesson')return
  if(phase==='ending'||phase==='credits'){
   if(phase==='ending'){
    time=score?score.voiceTime():time+dt
    if(time>=duration){interact(false);return}
    const [,who,text]=closing.findLast(([at])=>time>=at)
    if(who==='Šebestián'){
     const mouth=readMouth()
     jaw(mouth.open,mouth.round)
    }
    say(who,text)
   }
   const turn=T.MathUtils.smoothstep(time,10,11.5)
   player.root.rotation.y=-.38-2.51*turn
   if(time>=innCue&&time<replyCue){
    const push=T.MathUtils.smoothstep(time,innCue,replyCue)
    const distance=Math.max(2.95,3.8/cam.aspect)
    cam.position.set(.9-.42*push,1.52,-16.5+distance+.72*(1-push))
    cam.lookAt(0,1.22,-16.5)
    return
   }
   if(time>=replyCue)cam.position.set(walk.x+.82,1.62,walk.z-2.12)
   else cam.position.set(walk.x+1.6,2.1,walk.z+3.65)
   cam.lookAt(walk.x,1.05,walk.z)
   return
  }
  if(phase==='meeting'){
   time=score?score.voiceTime():time+dt
   if(time>=duration){interact(false);return}
   const [,who,text]=gathering.findLast(([at])=>time>=at)
   const mouth=readMouth(),quiet={open:0,round:0}
   interior.decor.flicker(time)
   glows.forEach((g,i)=>{g.intensity=1.7+.13*Math.sin(time*9+i*2)*Math.sin(time*6.1)})
   const group=who==='Všichni'
   const speaking=group||who==='Učitel'
   teacher.pose(dt,pupil,time,speaking,0,speaking?mouth:quiet,false)
   meal.grandmother.pose(dt,pupil,group||who==='Rozálie'?mouth:quiet)
   pond.classVoices(group,who==='Kačenka',mouth.open)
   rose.pose(dt,pupil,group?mouth:null)
   if(who==='Šebestián')jaw(mouth.open,mouth.round)
   player.root.rotation.y=-.24
   say(who,text)
   document.body.classList.add('classView')
   if(who==='Rozálie'){
    cam.position.set(-.28,71.47,-.43);cam.lookAt(-1.25,70.92,1.05)
   }else if(who==='Kačenka'){
    cam.position.set(.02,71.5,2.27);cam.lookAt(-.95,70.88,2.95)
   }else if(who==='Učitel'){
    cam.position.set(.2,71.4,-.1);cam.lookAt(.9,70.93,1.05)
   }else if(group){
    cam.position.set(-.5,71.95,-1.3);cam.lookAt(cam.aspect<1?-1.2:-.1,70.78,1.7)
   }else if(time>=handing&&time<passing){
    // Close to the desk: his hand lays the first slip before the teacher.
    const f=T.MathUtils.smoothstep(time,handing+.7,handing+2.2),up=T.MathUtils.smoothstep(time,handing+2.35,handing+2.95)
    from.set(.86,70,.2)
    to.set(.79,70.735+.17*(1-f)+.1*up,.48+.13*f-.14*up)
    player.reach(from,to,.3,0,-.06,0)
    if(f<1){slip.visible=true;slip.position.copy(to).add(rest.set(-.035,-70.045,.1));slip.rotation.set(.35-.3*f,.15,.75-.55*f)}
    rose.hand(-9,f>=1)
    cam.position.set(-.2-.3*Math.max(0,1.3-cam.aspect),71.12,.72);cam.lookAt(.82,70.81,.5)
   }else if(time>=passing&&time<handed){
    // Pass along the benches while everyone receives a handwritten slip.
    const pan=T.MathUtils.smoothstep(time,passing,handed),x=-1.75+3.5*pan
    cam.position.set(x*.62,71.62,-.12);cam.lookAt(x,70.86,1.75)
    rose.hand(x+.35,true)
   }else{
    cam.position.set(.1,72.05,4.35);cam.lookAt(-.26,71.06,-.6)
   }
   return
  }
  const speaking=phase==='talk'||phase==='dismiss'
  time=score?score.voiceTime():time+dt
  if(time>=duration){
   if(phase==='dismiss'){
    score?.finish();phase='done';room.visible=false
    document.body.classList.remove('classView')
    pond.place(null)
    refresh()
   }else interact(false)
   return
  }
  const [,text,isTeacher]=phase==='dismiss'?[0,'Tak, děti, pro dnešek dost. Běžte.',true]:talk.findLast(([at])=>time>=at)
  const mouth=readMouth()
  const silent={open:0,round:0}
  teacher.pose(dt,pupil,time,isTeacher,0,isTeacher?mouth:silent,false)
  if(!isTeacher)jaw(mouth.open,mouth.round)
  if(speaking)say(isTeacher?'Učitel':'Šebestián',text)
  else showSchool(time,duration)
  const wide=!speaking||time<3.96||time>26.22
  document.body.classList.toggle('classView',wide)
  const z=wide?4.36:Math.min(1.75,Math.max(1.3,1.8/cam.aspect))
  cam.position.set(wide?.08:-.48,wide?72.32:71.58,z)
  cam.lookAt(-.1,wide?71.22:71.43,-1.12)
 }
 return {prompt,interact,update,pupil,evening,restore,get ended(){return phase==='credits'||phase==='finished'},walkHome,
  // Pupils whisper behind the talk and the lesson, louder as they leave.
  get fire(){return phase==='meeting'},
  // Only the tavern is still lit while the film looks at it.
  get lateInn(){return phase==='ending'&&time>=innCue&&time<replyCue},
  get whispers(){return {talk:.4,lesson:.4,dismiss:.7}[phase]??0},
  get outside(){return phase==='ending'||phase==='credits'},
  get carrying(){return phase==='carry'||phase==='talk'||phase==='lesson'},
  get busy(){return room.visible||this.outside},get playing(){return phase==='lesson'||phase==='credits'},
  get showingPage(){return phase==='memory'},
  get done(){return ['done','ready','meeting','ending','credits','finished'].includes(phase)},get finished(){return phase==='finished'}}
}
