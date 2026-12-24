// Eight finds of chapter II and their places. A closeup is a scene of one
// step, so it can be skipped like any other.
import * as T from 'three'
import {glint} from './spring-props.js'
import {rosaryModel} from './spring-find-models.js?carved'
import {pipeModel,whipModel,heartModel,bottleModel,bookletModel,seedlingModel} from './summer-find-models.js'
import {journal} from './find-journal.js'
import {classFloor,schoolLight} from './summer-house.js'
import {me,reading} from './summer-scenes.js'
import {pit} from './summer-road.js'
import {ridge,yardSpot} from './summer-swallows.js'

const {sin,cos,hypot,min,max,PI}=Math
const entries=[
 ['Babiččin růženec','U okna ve světnici visí vedle tátova růžence ještě jeden.','Růženec babičky Rozálie. Marianka ho pověsila vedle tátova. Večer se z něj modlí za ni.','summer-rosary','Prohlédnout růženec'],
 ['Stará dýmka','Na dně truhly pod knihami je něco tvrdého.','Moje první dýmka. Ani nevím, proč jsem ji schoval. Asi abych nezapomněl, jak jsem byl hloupý.','summer-pipe','Vytáhnout dýmku'],
 ['Formanský bič','U formanova vozu je o kolo opřené něco dlouhého.','Formanský bič. Takový jsem měl i já. Práskat jsem s ním uměl, ale koně jsem jím nikdy neuhodil.','summer-whip','Prohlédnout bič'],
 ['Pouťové srdce','U cesty do Tvarožné někdo něco ztratil.','Perníkové srdce na stuze. To asi vypadlo někomu z chasy. Večer ho vrátím.','summer-heart','Zvednout srdce'],
 ['Prázdná láhev','U zdi šenku se v trávě něco blýská.','Prázdná láhev od kořalky. Odnesu ji pryč, ať se o ni děti neřežou.','summer-bottle','Zvednout láhev'],
 ['Kořaleční mor','Ve škole na stole leží tenká knížečka.','„Kořaleční mor.“ Pan kaplan ji prý dostal až ze Slezska. Píše se v ní, co kořalka dělá s člověkem i s rodinou.','summer-booklet','Přečíst knížečku'],
 ['Malý doubek','U nového kříže roste v trávě něco malého.','Malý doubek. Má teprve pět listů. Nechám ho růst. Až kříž jednou zestárne, bude tu stát on.','summer-oak','Prohlédnout stromek'],
 ['Vlaštovky na hřebeni','Na střeše čísla 30 sedí dlouhá řada.','Vlaštovky se sbírají k odletu. Odletí a na jaře se vrátí. Jestlipak se jednou vrátím i já?','summer-swallows','Pozorovat vlaštovky']
]
// Where each story starts and ends in chapter-two-finds.mp3, in seconds.
const spoken=[[0,7.1],[7.38,14.3],[14.49,21.8],[21.97,27.65],[27.83,32.85],[33,40.8],[40.96,48.6],[48.76,55.87]]
const schoolDoor=[8.8,-9.96]

// allowed() is false while the player's hands are full or somebody follows.
export function finds({play,house,horses,done,audio,allowed,store}){
 const {scene,cam,pos,player,spots,scenes,close,shot,land}=play,V=T.Vector3
 const book=journal(audio,'1845',entries),gold=glint()
 const put=(parent,mesh,x,y,z,turn=0)=>{mesh.position.set(x,y,z);mesh.rotation.y=turn;parent.add(mesh);return mesh}
 // Rozálie's beads hang on the same nail as Father's, a little lower.
 const beads=put(house.room,rosaryModel(),.425,2.126,-2.888)
 beads.scale.setScalar(.88);beads.rotation.z=.07
 beads.traverse(o=>{if(o.isMesh)o.material.color.setRGB(1.9,1.55,1.25)})
 const nail=new T.Mesh(new T.CylinderGeometry(.011,.009,.06,12).rotateX(PI/2),new T.MeshStandardMaterial({color:0x362c26}))
 put(house.room,nail,.425,2.131,-2.885)
 const pipe=put(house.room,pipeModel(),2.92,.676,2.05,-1.35)
 // The whip belongs to the wagon and rides along with it.
 const whip=put(horses.wagon,whipModel(),1.5,0,-1.13,PI);whip.rotation.set(.13,PI,.1,'YXZ')
 const heart=put(scene,heartModel(),17.75,.05,-3.9);heart.rotation.set(-1.15,.5,0,'YXZ')
 const bottle=put(scene,bottleModel(),2.85,0,-16.12,.35)
 const booklet=put(house.school,bookletModel(),-.72,.792,-.98,.22)
 const oakling=put(scene,seedlingModel(),pit[0]+.95,0,pit[1]-.55,.5);oakling.scale.setScalar(1.5)
 const at=o=>o.getWorldPosition(new V())
 // Model, reach, camera offset, height of the aim and of the star.
 const targets=[
  {o:beads,r:1.05,shot:[.1,.02,.72],aim:-.28,star:[.02,-.02,.12],inside:true,stand:[.4,-2]},
  {o:pipe,r:1.1,shot:[-.36,.36,.1],aim:.02,star:[-.05,.22,0],inside:true},
  {o:whip,r:1.35,shot:[-.55,.35,-1.25],aim:.95,star:[0,1.55,0],turned:true,open:()=>allowed()&&done.has('marianka')},
  {o:heart,r:1.25,shot:[.06,.38,.36],aim:.03,star:[0,.34,0],taken:true},
  {o:bottle,r:1.5,shot:[.12,.5,.44],aim:.05,star:[0,.36,.1],taken:true},
  {o:booklet,school:true,shot:[.03,.42,.3],aim:.02},
  {o:oakling,r:1.5,shot:[-.4,.42,.5],aim:.13,star:[0,.5,0],open:()=>allowed()&&done.has('tesar')},
  {birds:true,r:1.9,stand:yardSpot,star:[0,.75,0],p:new V(ridge.x,ridge.y,ridge.z)}
 ].map((t,id)=>{
  const star=new T.Sprite(gold)
  star.visible=false;scene.add(star)
  return {open:allowed,...t,id,s:star}
 })
 const place=t=>t.p??at(t.o)
 function settle(){
  for(const t of targets)if(t.taken)t.o.visible=!book.found.has(t.id)
  oakling.visible=done.has('tesar')
 }
 const off=new V()
 let bystanders=[]
 function closeup(t){
  const [name,,story]=entries[t.id]
  const voice=['finds',...spoken[t.id]],unheard=reading(story)+.8
  return {lines:[[0,me,story]],voice,end:audio.voices?.length(voice,unheard)??unheard,skip:'Zpět do hry',light:t.school?schoolLight:house.light,name,
   view(who,time){
    player.root.visible=false
    if(t.birds){
     const {x,y,z}=t.p
     shot([x+2.7,y-.18,z+2.5],[x,y+.12,z+.1],.03*min(5,time),1.2)
     return
    }
    const p=place(t)
    off.set(...t.shot)
    if(t.turned)off.applyAxisAngle(new V(0,1,0),horses.wagon.rotation.y)
    // A closeup on a tall screen needs only a little more distance.
    off.multiplyScalar(1/min(1,max(.72,cam.aspect))*(1-.02*min(5,time)))
    cam.position.set(p.x+off.x,p.y+t.aim+off.y,p.z+off.z)
    cam.lookAt(p.x,p.y+t.aim,p.z)
   },
   // The carter waits right beside his wheel and would fill the picture.
   begin(){
    book.hush()
    if(!t.turned)return
    const p=place(t)
    bystanders=play.people.filter(a=>a.on&&hypot(a.root.position.x-p.x,a.root.position.z-p.z)<3)
    for(const a of bystanders)a.root.visible=false
   },
   finish(){for(const a of bystanders)a.root.visible=a.on;bystanders=[];if(!book.found.has(t.id)){book.record(t.id);store()}settle()}}
 }
 for(const t of targets)scenes['nalez'+t.id]=[closeup(t)]
 // The classroom is empty on a Sunday. He steps in, reads and leaves again.
 const reader=targets[5]
 scenes.nalez5=[
  {offer:'Přečíst knížečku',end:6,cut:'in',light:schoolLight,
   begin(){house.school.visible=true;pos.set(-.3,classFloor,-.35);player.root.rotation.y=PI+.45},
   view(who,t){
    const k=max(1,1.05/cam.aspect)
    cam.position.set(1.75+.5*(k-1),classFloor+1.85,min(4.6,-1.08+3.1*k)-.04*t);cam.lookAt(-.45,classFloor+1.05,-1)
   }},
  {...scenes.nalez5[0],cut:'out',finish(){
   scenes.nalez5.done()
   house.school.visible=false;land(7.1,-10.4,PI*.86)
  }}
 ]
 scenes.nalez5.done=closeup(reader).finish
 for(const t of targets)if(!t.school)spots.unshift({inside:!!t.inside,
  near(){
   if(book.found.has(t.id)||!t.open()||t.o&&!t.o.visible)return false
   if(t.stand)return close(...t.stand,t.r)
   const p=place(t)
   return close(p.x,p.z,t.r)
  },
  prompt:()=>entries[t.id][4],act:()=>play.begin('nalez'+t.id)})
 spots.push({near:()=>!book.found.has(5)&&allowed()&&close(...schoolDoor,2),prompt:()=>'Nahlédnout do školy',act:()=>play.begin('nalez5')})
 let time=0
 play.extras.push(dt=>{
  time+=dt
  settle()
  for(const t of targets){
   if(t.school)continue
   const p=place(t),[x,z]=t.stand??[p.x,p.z],d=hypot(pos.x-x,pos.z-z)
   const on=!play.step&&!book.found.has(t.id)&&t.open()&&(t.inside??false)===house.inside&&d<max(5.6,t.r+2)&&(!t.o||t.o.visible)
   t.s.visible=on
   if(!on)continue
   t.s.position.set(p.x+t.star[0],p.y+t.star[1]+.042*sin(time*3+t.id),p.z+t.star[2])
   t.s.scale.setScalar((t.birds?.85:t.inside?.15:.24)*(.84+.27*cos(time*3+t.id)))
  }
 })
 book.launch.onclick=()=>open()
 let gate=()=>true
 function open(){if(gate())book.open()}
 return {book,open,set gate(f){gate=f},
  restore(list){for(const id of list)if(entries[id])book.found.add(id);book.count();settle()},
  get list(){return [...book.found]}}
}
