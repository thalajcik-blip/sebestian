// Eight finds and the travel journal of chapter I. The farewell keeps its own
// journal in journal.js; both share the look defined in journal.css.
import * as T from 'three'
import {glint} from './spring-props.js'
import {notchesModel,readerModel,swallowsModel,buttonModel,bankModel,hedgehogModel,storkModel,letterModel} from './spring-find-models.js?carved'

const {sin,cos,PI}=Math
const entries=[
 ['Tátův růženec','Ve světnici u okna visí na hřebíku něco dřevěného.','Tátův růženec. Korálky má ohlazené od jeho prstů. Dneska ho budu mít u sebe.','rosary','Prohlédnout růženec'],
 ['Zářezy na veřejích','Prohlédni dveře do síně. Někdo do nich kdysi dělal zářezy.','Veronika, Marianka a já. Táta nás tu každé jaro měřil. Můj zářez je nejvýš.','notches','Prohlédnout zářezy'],
 ['Stará čítanka','V truhle pod oknem leží knížka ohmataná až do roztrhání.','Druhý díl školní čítanky. Tady to všechno začalo. První příběhy, které mě chytily za srdce.','reader','Otevřít čítanku'],
 ['Vlaštovky','Pod střechou nad vraty to štěbetá.','Vlaštovky se zase vrátily. Kdo ví, jestli i já budu jednou takhle odcházet a vracet se.','swallows','Pozorovat vlaštovky'],
 ['Francouzský knoflík','Na břehu broďáku se v bahně něco leskne.','Mosazný knoflík s orlicí. Kolik let tu asi ležel? Možná od těch Francouzů…','button','Zvednout knoflík'],
 ['Ježek','Pod plotem u zahrady něco funí.','Ježek! Dupal jako malý sedláček. Nechal jsem ho, ať si jde po svém.','hedgehog','Pozorovat ježka'],
 ['Čáp na komíně','Na návsi se podívej vzhůru na komíny.','Čáp stojí na jedné noze a klape zobákem. Jako by počítal, kolik nás bude večer ve škole.','stork','Pozorovat čápa'],
 ['Psaní z Prahy','Na lavici v zápraží leží složený papír s pečetí.','Psaní z Prahy, od Dědictví svatojánského. Ptají se, jestli letošní knížky došly v pořádku. Došly, zaplať Pán Bůh. Děti zase budou mít co číst.','letter','Přečíst psaní']
]

// Where each story ends in chapter-one-journal.mp3, in seconds. The last
// one, the letter from Prague, has its own chapter-one-letter.mp3.
const spoken=[0,6.47,13.67,20.2,26.45,32.13,37.17,43.06],letterEnd=11.23

function journal(audio){
 const found=new Set()
 let selected=0,timeout
 const launch=document.createElement('button')
 launch.id='journalButton'
 launch.innerHTML='<kbd>J</kbd>Deník <output></output>'
 const notice=document.createElement('div')
 notice.id='discovery';notice.setAttribute('role','status');notice.hidden=true
 const book=document.createElement('dialog')
 book.id='journal'
 book.setAttribute('aria-label','Šebestiánův deník')
 book.innerHTML='<div class="spread"><section><small>Blažovice　✦　1844</small><h2>Šebestiánův deník</h2><div class="plates"></div><h3></h3><p></p></section><nav><button aria-label="Zavřít deník">×</button><small></small><ol></ol></nav></div>'
 document.body.append(notice,book)
 const el=q=>book.querySelector(q)
 const count=()=>{launch.querySelector('output').textContent=found.size+' / 8'}
 count()
 function select(i){
  selected=i
  const [name,hint,story,art]=entries[i],done=found.has(i)
  const plate=document.createElement(done?'img':'span')
  if(done){plate.src='journal-art/spring-'+art+'.webp';plate.alt=name}
  else plate.textContent='?'
  el('.plates').replaceChildren(plate)
  el('h3').textContent=name
  el('p').textContent=done?story:hint
  el('nav small').textContent=found.size===8?'Deník je úplný!':'Nálezy　'+found.size+' / 8'
  el('ol').innerHTML=entries.map(([title],n)=>`<li><button aria-pressed="${n===i}"><i>${found.has(n)?'✓':n+1}</i>${title}</button></li>`).join('')
  el('ol').querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{select(n);el('ol').children[n].firstChild.focus({preventScroll:true})})
 }
 function open(){
  if(book.open)return
  notice.hidden=true;select(selected);book.showModal();audio.packSound('paper')
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   book.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }
 el('nav>button').onclick=()=>book.close()
 book.onkeydown=e=>{e.stopPropagation();if(e.code==='KeyJ'&&!e.repeat)book.close()}
 function record(id){
  selected=id;found.add(id);count()
  audio.discovery(true)
  notice.textContent='✦　'+entries[id][0]+'　·　'+(found.size===8?'Deník je úplný!':'Nový zápis v deníku')
  notice.hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>notice.hidden=true,3200)
 }
 return {open,launch,record,found,count,hush(){notice.hidden=true},get visible(){return book.open}}
}

function stork(scene){
 const {group,bird,head,beak}=storkModel()
 group.position.set(1.6,5.2,-18.6);scene.add(group)
 bird.rotation.y=-.35
 return t=>{
  const clap=Math.max(0,sin(t*.8))
  beak.rotation.x=.17*clap*Math.abs(sin(t*19))
  head.rotation.x=-.25*clap+.08*sin(t)
  head.rotation.y=.35*sin(t*.43)
 }
}
function hedgehog(scene,p){
 const animal=hedgehogModel()
 animal.name='Hedgehog'
 scene.add(animal)
 return t=>{
  // A short patrol along the fence, turning at each end.
  const u=t*.22%2,side=u<1?1:-1
  p.x=-9.2+(u<1?u:2-u)*1.1-.55
  animal.position.set(p.x,.008*Math.abs(sin(t*13)),p.z)
  animal.rotation.set(0,side*PI/2+.12*sin(t*3),.05*sin(t*13))
 }
}

export function finds(scene,room,pos,cam,player,audio,refresh,voice){
 const book=journal(audio),gold=glint(),V=T.Vector3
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
 const hog=new V(-9.2,.08,31.45),patrol=hedgehog(scene,hog),clapper=stork(scene)
 const letter=put(scene,letterModel(),-2.45,.478,7.34,1.2)
 // Point, reach, camera offset and whether the find is inside the house.
 const targets=[
  [new V(.32,51.81,-2.87),1.02,new V(.05,-.03,.64),true],
  [new V(.69,51.42,2.74),.86,new V(-.07,.03,-.42),true,new V(.95,50,2.5)],
  [new V(2.93,50.72,1.94),1.05,new V(-.19,.29,.05),true],
  [new V(-2.93,2.8,9.58),1.95,new V(.4,.03,.22)],
  [shore,1.2,new V(-.03,.155,.085)],
  [hog,1.75,new V(.14,.17,-.44)],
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
   if(!inside){patrol(time);clapper(time);swallows.userData.update(time)}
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
   cam.position.copy(aim).addScaledVector(inspection.shot,1/Math.min(1,cam.aspect))
   cam.lookAt(aim)
  }
 }
}
