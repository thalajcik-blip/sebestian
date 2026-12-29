// Eight finds and the travel journal of chapter I. The farewell keeps its own
// journal in journal.js; both share the look defined in journal.css.
// An entry is a name, a hint, a story, a painting and a prompt.
import * as T from 'three'
import {glint} from './spring-props.js'
import {journal} from './find-journal.js'
import {notchesModel,readerModel,swallowsModel,buttonModel,bankModel,hedgehogModel,storkModel,letterModel} from './spring-find-models.js?carved'

const {sin,cos,PI}=Math
const entries=[
 ['Tátův růženec','Ve světnici u okna visí na hřebíku něco dřevěného.','Tátův růženec. Korálky má ohlazené od jeho prstů. Dneska ho budu mít u sebe.','spring-rosary','Prohlédnout růženec'],
 ['Zářezy na veřejích','Prohlédni dveře do síně. Někdo do nich kdysi dělal zářezy.','Veronika, Marianka a já. Táta nás tu každé jaro měřil. Můj zářez je nejvýš.','spring-notches','Prohlédnout zářezy'],
 ['Stará čítanka','V truhle pod oknem leží knížka ohmataná až do roztrhání.','Druhý díl školní čítanky. Tady to všechno začalo. První příběhy, které mě chytily za srdce.','spring-reader','Otevřít čítanku'],
 ['Vlaštovky','Pod střechou nad vraty to štěbetá.','Vlaštovky se zase vrátily. Kdo ví, jestli i já budu jednou takhle odcházet a vracet se.','spring-swallows','Pozorovat vlaštovky'],
 ['Francouzský knoflík','Na břehu broďáku se v bahně něco leskne.','Mosazný knoflík s orlicí. Kolik let tu asi ležel? Možná od těch Francouzů…','spring-button','Zvednout knoflík'],
 ['Ježek','Pod plotem u zahrady něco funí.','Ježek! Dupal jako malý sedláček. Nechal jsem ho, ať si jde po svém.','spring-hedgehog','Pozorovat ježka'],
 ['Čáp na komíně','Na návsi se podívej vzhůru na komíny.','Čáp stojí na jedné noze a klape zobákem. Jako by počítal, kolik nás bude večer ve škole.','spring-stork','Pozorovat čápa'],
 ['Psaní z Prahy','Na lavici v zápraží leží složený papír s pečetí.','Psaní z Prahy, od Dědictví svatojánského. Ptají se, jestli letošní knížky došly v pořádku. Došly, zaplať Pán Bůh. Děti zase budou mít co číst.','spring-letter','Přečíst psaní']
]

// Where each story ends in chapter-one-journal.mp3, in seconds. The last
// one, the letter from Prague, has its own chapter-one-letter.mp3.
const spoken=[0,6.47,13.67,20.2,26.45,32.13,37.17,43.06],letterEnd=11.23

// Two takes of the clattering bill: where each lies in the file and the moment
// of every clap, so that the beak shuts exactly when it is heard.
const clatter=[
 [[.05,4.35],[.03,.3,.506,.694,.874,1.048,1.224,1.386,1.54,1.688,1.85,2.012,2.18,2.348,2.534,2.63,2.75,2.9,3.048,3.21,3.374,3.536,3.7,3.77,3.868,4.032,4.1,4.202,4.28]],
 [[4.65,4.79],[.03,.184,.352,.542,.704,.868,1.004,1.098,1.168,1.262,1.39,1.436,1.556,1.712,1.866,2.04,2.162,2.32,2.472,2.62,2.774,2.98,3.068,3.22,3.286,3.442,3.604,3.78,3.946,4.102,4.26,4.436]]
]
const sniffs=[[.05,1.12],[1.37,1.3],[2.87,1.44]]

function stork(scene,audio){
 const {group,bird,head,beak}=storkModel()
 group.position.set(1.6,5.2,-18.6);scene.add(group)
 bird.rotation.y=-.35
 const x=1.6,z=-18.6,{smoothstep}=T.MathUtils
 let turn=0,next=1.5,start=0,sound=null,active=false
 // near says how loud he is from where the player stands, 0 to 1.
 return (t,near,pos,watched)=>{
  const [part,claps]=clatter[turn%2]
  // Whoever looks up at him does not wait long for the clatter.
  if(watched)next=Math.min(next,t+.5)
  if(!active&&t>=next){active=true;start=t;sound=audio.creature?.('stork',part,near,x,z,pos)}
  const s=active?sound?.at()??t-start:-1
  if(active&&s>part[1]){active=false;sound=null;turn++;next=t+3.2+1.3*(turn%3)}
  sound?.level(near,pos)
  let open=0,clap=0
  if(active){
   clap=smoothstep(s,0,.35)*(1-smoothstep(s,part[1]-.5,part[1]))
   const i=claps.findIndex(c=>c>s)
   if(i>0)open=sin(PI*(s-claps[i-1])/(claps[i]-claps[i-1]))
   else if(!i)open=s/claps[0]
  }
  beak.rotation.x=.17*open
  head.rotation.x=-.25*clap+.08*sin(t)
  head.rotation.y=.35*sin(t*.43)
 }
}
function hedgehog(scene,p,audio){
 const animal=hedgehogModel()
 animal.name='Hedgehog'
 scene.add(animal)
 const {smoothstep,damp}=T.MathUtils
 let clock=0,route=0,phase=0,pause=0,watch=0,sniffed=0,breath=null,last=0
 const sniff=(near,pos)=>{breath=audio.creature?.('hedgehog-sniff',sniffs[sniffed++%3],near,p.x,p.z,pos)}
 return (dt,observing,near,pos)=>{
  const before=watch
  clock+=dt
  watch=observing?watch+dt:0
  // Stop to smell the path once during the journal close-up.
  const curious=smoothstep(watch,.38,.9)*(1-smoothstep(watch,2.14,2.78))
  pause=damp(pause,curious,12,dt)
  const speed=1-pause
  route+=dt*speed
  const side=route%12<6?1:-1,u=route%6
  // Ease into a half turn towards the open ground, away from the fence.
  const turn=smoothstep(u,4,5.55),bend=sin(PI*turn)
  const walk=Math.min(u,4),ramp=Math.min(walk,4-walk)
  const straight=Math.min(1,ramp/.4)
  const travelled=ramp<.4?ramp*ramp/.8:ramp-.2
  p.x=-9.2+side*((walk<2?-1:1)*(.54-.3*travelled)+.055*bend*cos(PI*turn))
  p.z=31.45-.055*bend
  const pace=speed*(straight+.68*bend)
  phase+=dt*2*PI*.3*pace/.125
  // He patters while he walks and sniffs where he stops or turns round.
  audio.ambience?.('hedgehog-steps',dt?.55*near*pace:0,audio.beside?.(p.x,p.z,pos)??0)
  if(before<.55&&watch>=.55)sniff(near,pos)
  else if(near>.03&&!observing&&last<4.1&&u>=4.1)sniff(.7*near,pos)
  last=u
  breath?.level(observing?near:.7*near,pos)
  const look=side*cos(PI*turn)
  animal.position.set(p.x,0,p.z)
  animal.rotation.y=PI+side*PI*(turn-.5)+.035*sin(phase)*pace
  animal.userData.move(clock,phase,pace,pause+.2*(1-pace)*(1-pause),look*(.37*pause+.09*sin(clock*3)))
 }
}

export function finds(scene,room,pos,cam,player,audio,refresh,voice){
 const book=journal(audio,'1844',entries),gold=glint(),V=T.Vector3
 const rosary=room.getObjectByName('Rosary')
 const put=(parent,mesh,x,y,z,turn=0)=>{mesh.position.set(x,y,z);mesh.rotation.y=turn;parent.add(mesh);return mesh}
 // Notches on the door jamb, one column for each child.
 put(room,notchesModel(),.69,.54,2.742,PI)
 // Worn reader on the lid of the chest.
 put(room,readerModel(),2.93,.688,1.94,-1.2)
 // Mud cup under the eaves above the gate, with three young looking out.
 const swallows=put(scene,swallowsModel(),-2.99,2.74,9.56)
 // Coat button half sunk in the mud where the bank is flat.
 const shore=new V(6.15,.035,22.02)
 // The wet patch has an uneven outline and dries towards its edge.
 const patch=new T.RingGeometry(.001,.84,48,6).rotateX(-PI/2),fade=[]
 for(let i=0;i<patch.attributes.position.count;i++){
  const x=patch.attributes.position.getX(i),z=patch.attributes.position.getZ(i),r=Math.hypot(x,z)/.84,a=Math.atan2(z,x)
  const tone=.92+.12*Math.sin(17*x+5*z)*Math.cos(13*z)
  fade.push(tone,tone,tone,1-T.MathUtils.smoothstep(r+.09*Math.sin(3*a)+.06*Math.sin(7*a+1),.6,.95))
 }
 patch.setAttribute('color',new T.Float32BufferAttribute(fade,4))
 const mud=new T.Mesh(patch,new T.MeshStandardMaterial({color:0x4b3827,roughness:.45,vertexColors:true,transparent:true}))
 mud.scale.set(1,1,.62);mud.position.set(shore.x-.1,.016,shore.z);mud.receiveShadow=true;scene.add(mud)
 put(scene,bankModel(),shore.x,.018,shore.z)
 const button=put(scene,buttonModel(),...shore)
 button.rotation.set(.16,-.2,.1)
 const hog=new V(-9.2,.08,31.45),patrol=hedgehog(scene,hog,audio),clapper=stork(scene,audio)
 // Loudness from the distance. Talks and films push both into the background.
 const heard=(x,z,full,none,on)=>(inspection||on?1:.3)*(1-T.MathUtils.smoothstep(Math.hypot(pos.x-x,pos.z-z),full,none))
 const letter=put(scene,letterModel(),-2.45,.478,7.34,1.2)
 // Point, reach, camera offset and whether the find is inside the house.
 const targets=[
  [new V(.32,51.81,-2.87),1.02,new V(.05,-.03,.64),true],
  [new V(.69,51.42,2.74),.86,new V(-.07,.03,-.42),true,new V(.95,50,2.5)],
  [new V(2.93,50.72,1.94),1.05,new V(-.19,.29,.05),true],
  [new V(-2.93,2.8,9.58),1.95,new V(.4,.03,.22)],
  [shore,1.2,new V(-.03,.155,.085)],
  [hog,1.75,new V(.035,.107,-.36)],
  [new V(1.6,6.2,-18.6),5,new V(-1.7,.12,.75),false,new V(1.6,0,-14.2)],
  [new V(-2.45,.49,7.34),1.05,new V(.085,.185,.028)]
 ].map(([p,r,shot,inside=false,stand=p],id)=>{
  const star=new T.Sprite(gold)
  star.visible=false;scene.add(star)
  return {id,p,r,shot,inside,stand,star}
 })
 let time=0,current=null,inspection=null
 function settle(){
  rosary.visible=!book.found.has(0)
  button.visible=!book.found.has(4)
  letter.visible=!book.found.has(7)
 }
 function close(){
  const {id}=inspection
  inspection=null
  voice.stop()
  if(!book.found.has(id))book.record(id)
  settle();refresh()
 }
 const aim=new V()
 return {
  book,get busy(){return !!inspection},
  get prompt(){return inspection?'Zpět do hry':current?entries[current.id][4]:''},
  interact(){
   if(inspection){close();return}
   if(!current)return
   // The closeup stays as long as he talks about the find.
   const {id}=current,prague=id===7,from=prague?0:spoken[id],to=prague?letterEnd:spoken[id+1]
   inspection={...current,remaining:to-from+.2}
   book.hush()
   voice.say([entries[id][2],from,to,prague?'letter':'journal'])
   current=null;refresh()
  },
  restore(list){for(const id of list)if(entries[id])book.found.add(id);book.count();settle()},
  update(dt,elapsed,inside,on){
   time+=dt
   const open=inside||!dt?0:1
   if(!inside){patrol(dt,inspection?.id===5,open*heard(hog.x,hog.z,1.2,7,on),pos);swallows.userData.update(time)}
   else audio.ambience?.('hedgehog-steps',0)
   clapper(time,open*(inspection?.id===6?.9:.6*heard(1.6,-18.6,4,17,on)),pos,inspection?.id===6)
   current=null
   let best=Infinity
   for(const t of targets){
    const d=Math.hypot(pos.x-t.stand.x,pos.z-t.stand.z)
    const open=on&&t.inside===inside&&!book.found.has(t.id)
    t.star.visible=open&&d<Math.max(5.6,t.r+2)
    if(t.star.visible){
     const large=t.id===6?3.4:1
     t.star.position.copy(t.p)
     t.star.position.y+=(t.id===6?.75:t.id===3?-.3:t.inside?.3:.32)+.042*sin(time*3+t.id)
     if(t.id===3)t.star.position.x+=.25
     if(t.id===0)t.star.position.set(t.p.x+.17,t.p.y,t.p.z+.12)
     if(t.id===1)t.star.position.set(t.p.x+.1,t.p.y+.1,t.p.z-.14)
     t.star.scale.setScalar(large*(t.inside?.15:.24)*(.84+.27*cos(time*3+t.id)))
    }
    if(open&&d<t.r&&d<best){best=d;current=t}
   }
   if(!inspection)return
   for(const t of targets)t.star.visible=false
   inspection.remaining-=elapsed
   if(inspection.remaining<=0){close();return}
   player.root.visible=false
   aim.copy(inspection.p)
   if(inspection.id===5)aim.y-=.018
   cam.position.copy(aim).addScaledVector(inspection.shot,1/Math.min(1,cam.aspect))
   cam.lookAt(aim)
  }
 }
}
