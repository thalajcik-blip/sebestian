// Eight finds and the travel journal of chapter I. The farewell keeps its own
// journal in journal.js; both share the look defined in journal.css.
import * as T from 'three'
import {kit,glint} from './spring-props.js'

const {sin,cos,PI}=Math
const entries=[
 ['Tátův růženec','Ve světnici u okna visí na hřebíku něco dřevěného.','Tátův růženec. Korálky má ohlazené od jeho prstů. Dneska ho budu mít u sebe.','rosary','Prohlédnout růženec'],
 ['Zářezy na veřejích','Prohlédni dveře do síně. Někdo do nich kdysi dělal zářezy.','Veronika, Marianka a já. Táta nás tu každé jaro měřil. Můj zářez je nejvýš.','notches','Prohlédnout zářezy'],
 ['Stará čítanka','V truhle pod oknem leží knížka ohmataná až do roztrhání.','Druhý díl školní čítanky. Tady to všechno začalo. První příběhy, které mě chytily za srdce.','reader','Otevřít čítanku'],
 ['Vlaštovky','Pod střechou nad vraty to štěbetá.','Vlaštovky se zase vrátily. Kdo ví, jestli i já budu jednou takhle odcházet a vracet se.','swallows','Pozorovat vlaštovky'],
 ['Francouzský knoflík','Na břehu broďáku se v bahně něco leskne.','Mosazný knoflík s orlicí. Kolik let tu asi ležel? Možná od těch Francouzů…','button','Zvednout knoflík'],
 ['Ježek','Pod plotem u zahrady něco funí.','Ježek! Dupal jako malý sedláček. Nechal jsem ho, ať si jde po svém.','hedgehog','Pozorovat ježka'],
 ['Čáp na komíně','Na návsi se podívej vzhůru na komíny.','Čáp stojí na jedné noze a klape zobákem. Jako by počítal, kolik nás bude večer ve škole.','stork','Pozorovat čápa'],
 ['Psaní z Holubic','Na lavici v zápraží leží složený papír s pečetí.','Psaní od sestry Veroniky z Holubic. Psal ho za ni její Tomáš, ten kluk má hlavu otevřenou. Posílají pozdrav a ptají se, kdy přijdu.','veronika','Přečíst psaní']
]

function journal(audio){
 const found=new Set()
 let selected=0,timeout
 const launch=document.createElement('button')
 launch.id='journalButton'
 launch.innerHTML='<kbd>J</kbd>Deník <output></output>'
 document.querySelector('#journey').append(launch)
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
  if(done){plate.src='journal-art/spring-'+art+'.jpg';plate.alt=name}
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
 return {open,launch,record,found,count,get visible(){return book.open}}
}

function letters(color,text,size,w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 c.fillStyle=color;c.font=size+'px Georgia';c.textAlign='center';c.textBaseline='middle'
 text.forEach((line,i)=>c.fillText(line,w/2,h*(i+.5)/text.length))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
}
function stork(scene){
 const k=kit()
 k.box(0xd8c3a1,0,-.55,0,.66,1.5,.66)
 k.box(0xb0683f,0,.21,0,.78,.1,.78)
 for(let i=0;i<120;i++){
  const a=i*2.4,r=.2+.36*((i*7%13)/13)
  k.box([0x6d5135,0x8f6e47,0x574029][i%3],r*cos(a),.3+.16*((i*5%11)/11),r*sin(a),.46,.016,.016,0,-a+PI/2+.3*sin(i),.12*sin(i*3))
 }
 k.build(scene,1.6,5.2,-18.6)
 const body=kit()
 body.stick(0xc9412c,[.03,0,0],[.03,.52,0],.012)
 body.stick(0xc9412c,[-.04,.5,.01],[-.04,.36,.12],.012)
 body.stick(0xc9412c,[-.04,.36,.12],[0,.31,0],.011)
 body.ball(0xf8f5ea,0,.63,0,.12,.13,.22,-.28)
 for(const s of [-1,1])body.ball(0x1f2023,s*.075,.6,-.11,.05,.08,.2,-.42)
 body.stick(0xf8f5ea,[0,.7,.13],[0,.98,.17],.052,.034)
 const bird=body.build(scene,1.6,5.62,-18.6)
 const face=kit()
 face.ball(0xf8f5ea,0,0,0,.055,.052,.068)
 for(const s of [-1,1])face.ball(0x17171a,s*.045,.012,.025,.013,.013,.013)
 face.piece(new T.ConeGeometry(.018,.29,8),0xc9412c,0,.006,.2,PI/2)
 const head=face.build(bird,0,1.01,.18)
 const lower=kit()
 lower.piece(new T.ConeGeometry(.014,.26,8),0xb23623,0,0,.13,PI/2)
 const beak=lower.build(head,0,-.012,.05)
 bird.rotation.y=-.35
 return t=>{
  const clap=Math.max(0,sin(t*.8))
  beak.rotation.x=.17*clap*Math.abs(sin(t*19))
  head.rotation.x=-.25*clap+.08*sin(t)
  head.rotation.y=.35*sin(t*.43)
 }
}
function hedgehog(scene,p){
 const k=kit()
 k.ball(0x7a5c41,0,.075,0,.082,.072,.12)
 k.ball(0xb4906a,0,.055,.115,.043,.04,.062)
 k.ball(0x1c1714,0,.057,.178,.013,.012,.012)
 for(const s of [-1,1]){
  k.ball(0x1c1714,s*.026,.077,.145,.008,.008,.008)
  k.ball(0x9b7553,s*.043,.093,.093,.018,.018,.008)
  for(const z of [-.06,.07])k.ball(0x8d6a4b,s*.05,.013,z,.016,.014,.026)
 }
 for(let i=0;i<260;i++){
  const v=1-(i+.5)/260,a=i*2.4,r=Math.sqrt(1-v*v)
  const x=r*cos(a),z=r*sin(a)
  if(z>.72)continue
  const from=[.078*x,.075+.068*v,.115*z]
  k.stick(i%3?0x57402d:0xc9b08a,from,[from[0]+.034*x,from[1]+.034*v+.006,from[2]+.03*z-.014],.0032,.0008)
 }
 const animal=k.build(scene)
 return t=>{
  // A short patrol along the fence, turning at each end.
  const u=t*.22%2,side=u<1?1:-1
  p.x=-9.2+(u<1?u:2-u)*1.1-.55
  animal.position.set(p.x,.008*Math.abs(sin(t*13)),p.z)
  animal.rotation.set(0,side*PI/2+.12*sin(t*3),.05*sin(t*13))
 }
}

export function finds(scene,room,pos,cam,player,audio,refresh){
 const book=journal(audio),gold=glint(),V=T.Vector3
 const rosary=room.getObjectByName('Rosary')
 // Notches on the door jamb, one column for each child.
 const cuts=kit()
 ;[[-.034,[.52,.7,.86,.98]],[0,[.58,.77,.93,1.06]],[.034,[.61,.83,1.05,1.24]]].forEach(([x,list])=>{
  for(const y of list){
   cuts.box(0x2c180d,x,y,0,.027,.007,.004)
   cuts.box(0xe2b583,x,y-.006,0,.027,.004,.004)
  }
 })
 cuts.build(room,.69,.22,2.744)
 const names=new T.Mesh(new T.PlaneGeometry(.11,.05),letters('#35200f',['V  M  Š'],52,256,116))
 names.position.set(.69,1.54,2.742);names.rotation.y=PI;room.add(names)
 // Worn reader on the lid of the chest.
 const cover=kit()
 cover.box(0x70452c,0,.004,0,.19,.008,.25)
 cover.box(0xe7d6ad,.004,.021,0,.176,.026,.236)
 cover.box(0x7e4f33,0,.038,0,.19,.008,.25)
 cover.box(0x51301e,-.095,.021,0,.012,.042,.25)
 cover.box(0xefe0ba,.075,.044,.103,.05,.003,.06,0,.5)
 const reader=cover.build(room,2.93,.69,1.94)
 reader.rotation.y=-1.2
 const title=new T.Mesh(new T.PlaneGeometry(.15,.13),letters('#f3dca7',['Čítanka','II'],58,256,220))
 title.rotation.set(-PI/2,0,PI/2);title.position.y=.0435;reader.add(title)
 // Mud cup under the eaves above the gate, with two young looking out.
 const cup=kit()
 for(let i=0;i<70;i++){
  const a=(i*2.4)%PI,h=(i*7%10)/10,r=.08+.055*Math.sqrt(h)
  cup.ball([0x7c6147,0x927457,0x695038][i%3],r*sin(a),h*.12-.06,r*cos(a),.022,.017,.022)
 }
 for(const z of [-.045,.05]){
  cup.ball(0x26334a,.075,.075,z,.03,.031,.028)
  cup.ball(0xb0543a,.098,.064,z,.016,.017,.019)
  cup.piece(new T.ConeGeometry(.012,.032,6),0xe7b647,.122,.074,z,0,0,-PI/2)
 }
 cup.build(scene,-2.99,2.74,9.56)
 const parent=kit()
 parent.ball(0x26334a,0,0,0,.034,.034,.085)
 parent.ball(0xf4ead6,.016,-.014,.01,.026,.026,.06)
 parent.ball(0x26334a,0,.022,.082,.03,.029,.032)
 for(const s of [-1,1]){
  parent.ball(0x1d283c,s*.03,.016,-.045,.013,.022,.1,0,-s*.13)
  parent.stick(0x1d283c,[s*.012,0,-.07],[s*.04,-.02,-.21],.007,.002)
 }
 parent.build(scene,-2.83,2.88,9.66).rotation.y=-1.2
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
 const brass=kit()
 brass.piece(new T.CylinderGeometry(.052,.054,.012,36),0xcf9e45)
 brass.piece(new T.TorusGeometry(.05,.005,8,40).rotateX(PI/2),0xf0c66d,0,.006,0)
 // Spread wings, tail and turned head of the eagle in low relief.
 brass.ball(0xffe09a,0,.007,0,.008,.004,.017)
 brass.ball(0xffe09a,.004,.008,-.02,.006,.004,.006)
 for(const s of [-1,1])for(let i=0;i<5;i++)brass.ball(0xffe09a,s*(.013+.005*i),.007,-.008+.004*i,.013-.001*i,.003,.0036,0,s*(.5+.17*i))
 for(let i=-1;i<=1;i++)brass.ball(0xffe09a,i*.006,.007,.021,.0035,.003,.01,0,i*.4)
 const button=brass.build(scene,...shore)
 button.rotation.set(.16,.5,.1)
 const hog=new V(-9.2,.08,31.45),patrol=hedgehog(scene,hog),clapper=stork(scene)
 const paper=kit()
 paper.box(0xf6e6c1,0,0,0,.2,.008,.14)
 paper.stick(0xc7ac7c,[-.1,.005,-.07],[0,.007,.012],.0016)
 paper.stick(0xc7ac7c,[.1,.005,-.07],[0,.007,.012],.0016)
 paper.piece(new T.CylinderGeometry(.02,.022,.009,18),0x9c2b1c,0,.009,.012)
 const letter=paper.build(scene,-2.45,.47,8.6)
 letter.rotation.y=1.2
 // Point, reach, camera offset and whether the find is inside the house.
 const targets=[
  [new V(.32,51.86,-2.85),1.02,new V(.02,-.08,.62),true],
  [new V(.69,51.32,2.74),.86,new V(-.16,.05,-.56),true,new V(.95,50,2.5)],
  [new V(2.93,50.72,1.94),1.05,new V(-.3,.42,.02),true],
  [new V(-2.93,2.8,9.58),1.95,new V(.66,-.06,.36)],
  [shore,1.2,new V(-.05,.23,.13)],
  [hog,1.75,new V(.2,.24,-.58)],
  [new V(1.6,6.2,-18.6),5,new V(-1.5,.35,-2),false,new V(1.6,0,-14.2)],
  [new V(-2.45,.48,8.6),1.05,new V(.17,.36,.05)]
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
   inspection={...current,remaining:2}
   current=null;refresh()
  },
  restore(list){for(const id of list)if(entries[id])book.found.add(id);book.count();settle()},
  update(dt,elapsed,inside,on){
   time+=dt
   if(!inside){patrol(time);clapper(time)}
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
