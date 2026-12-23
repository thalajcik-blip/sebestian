// The opening and closing film of chapter II. A film is a single step, so one
// press skips all of it. Its shots change the light, the people and the place.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {level} from './summer-inn.js'
import {timber,armAt} from './summer-cross.js'
import {pit,roadAt} from './summer-road.js'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {daisy} from './spring-shore.js?levels'
import {rosaryModel} from './spring-find-models.js?carved'
import {doorstepSeat} from './bench.js?seat'

const {sin,cos,PI,atan2,min,max,sqrt}=Math,{smoothstep,lerp}=T.MathUtils
const narrator='Vypravěč'
// Times follow chapter-two-opening.mp3, so do the shots below.
const prologue=[
 [0,narrator,'Uplynul rok. V Blažovicích se modlilo dvanáct růží živého růžence.'],
 [6,narrator,'Babička Rozálie už odešla na věčnost. Její růženec si nechala Marianka.'],
 [11.95,narrator,'Jenže v šenku se svítilo dál. Kořalka z panské palírny byla levná, a nejeden hospodář kvůli ní přišel o grunt.'],
 [20.4,narrator,'Roku 1845 začali v Tvarožné kázat proti kořalce pan farář a pan kaplan. Mnoho farníků slíbilo, že ji už nevezme do úst.'],
 [30.8,narrator,'Té srpnové neděle se Šebestián vracel z ranní mše. Byla pouť a on si umínil, že dnes se rozhodnou i Blažovice.'],
 [40.2,me,'Tady bude dneska stát kříž. Mistr Hladík už ho má hotový.',['lines-sebestian',0,4.55]]
]
// Times follow chapter-two-ending.mp3.
const epilogue=[
 [0,narrator,'Za týden šli do Tvarožné a slíbili to nahlas. A po nich další a další.'],
 [6.4,narrator,'Do dvou let se k slibu přidala skoro celá obec. Na památku stály kolem Blažovic tři dubové kříže.'],
 [13.65,narrator,'Šenk utichl. Panská palírna časem zanikla a v její budově se jednou začaly učit děti.'],
 [20.15,narrator,'A Šebestián si pomyslel: když se to podařilo tady, proti vší naději, proč by se to nemohlo podařit i jinde?'],
 [29.4,me,'Kdo ví, kam ještě ta cesta povede.',['lines-sebestian-3',3.35,6.3]]
]
// The painting of the distillery that became a school. Until it arrives in
// journal-art/ its caption stands in.
const painting={file:'distillery-school.jpg',title:'Z palírny škola',awaited:true}
// Sun, sky light, sun colour, dusk, density of the haze and a plain sky.
const dawn=[.3,.6,0xffc08a,.5],early=[.75,.85,0xffd6a0,.05],misty=[.62,.9,0xffd9a8,0,3.4],
 autumn=[.95,.85,0xffb469,0,1.15],winter=[.75,1.9,0xe6eeff,0,1.5,0xe3e9f0],spring=[1,1.1,0xfff1cf,0,.55],
 sunset=[.75,.8,0xffa860,.2]

// A walk along timed points [time, x, z]. Writes the step into delta.
export function route(points){
 const at=(t,i)=>{
  const n=max(1,points.findIndex(([a])=>a>t)),j=t>=points.at(-1)[0]?points.length-1:n
  const [a,ax,az]=points[j-1],[b,bx,bz]=points[j],f=min(1,max(0,(t-a)/(b-a)))
  return i?lerp(az,bz,f):lerp(ax,bx,f)
 }
 return (t,delta,pos,y=0)=>{
  const x=at(t,0),z=at(t,1)
  delta.set(t>.05?x-pos.x:0,0,t>.05?z-pos.z:0)
  pos.set(x,y,z)
 }
}
function film(shots,extra){
 let i=-1,shift=0
 const now=()=>shots[max(i,0)]
 return {film:true,...extra,
  begin(){i=-1;extra.begin?.();this.act(0,0)},
  walk(dt,delta){now().walk?.(shift,delta)},
  act(dt,t){
   const n=shots.findLastIndex(s=>t>=s.at)
   if(n!==i){shots[i]?.leave?.();i=n;shots[n].enter?.()}
   shift=t-shots[i].at
   now().act?.(dt,shift)
   extra.always?.(dt,t)
  },
  view(who,t){now().view(t-now().at,t)},
  get light(){return now().light},
  finish(){shots[i]?.leave?.();i=-1;extra.finish()}
 }
}

// Two small landscapes stand high above the village: the second cross in the
// snow and the third one in blossom. Each has its own ground and sky.
function landscape(scene,wood,snow){
 const root=new T.Group();root.position.set(0,level,60);root.visible=false;scene.add(root)
 const k=kit();let seed=snow?1846:1847
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const land=new T.PlaneGeometry(90,90,60,60).rotateX(-PI/2),p=land.attributes.position
 const rise=(x,z)=>.1*sin(x*.31+1)*cos(z*.27)+.9*smoothstep(-z,16,44)*(1+.4*sin(x*.12))
 for(let i=0;i<p.count;i++)p.setY(i,rise(p.getX(i),p.getZ(i)))
 land.computeVertexNormals()
 k.piece(land,snow?0xf4f7fb:0x5e7d2c)
 // The road runs past the cross and away over the rise.
 const bend=z=>-1.75+.5*sin(z*.16)
 // One strip of ground that follows the road.
 function strip(side,half,color,lift){
  const g=new T.PlaneGeometry(1,1,1,60),q=g.attributes.position
  for(let i=0;i<q.count;i++){
   const z=8-42*(.5-q.getY(i)),x=bend(z)+side+q.getX(i)*2*half
   q.setXYZ(i,x,rise(x,z)+lift,z)
  }
  g.computeVertexNormals()
  k.piece(g,color)
 }
 if(!snow)strip(0,1,0x9c7d52,.012)
 for(const s of [-.45,.45])strip(s,.11,snow?0xc9d3df:0x7d6240,.024)
 const cross=new T.Mesh(timber(wood).geometry,wood);cross.position.y=.02;cross.rotation.y=-PI/2+.12;root.add(cross)
 // The arms run across the picture. Its shadow is painted on the ground.
 const shade=snow?0xcbd5e2:0x47611f
 k.box(shade,1.35,.112,-.86,3.2,.006,.17,0,.567);k.box(shade,2,.114,-1.28,.17,.006,1.55,0,.567)
 if(snow){
  k.box(0xf4f7fa,0,armAt+.12,0,1.66,.075,.17,0,.12);k.box(0xf4f7fa,0,3.3,0,.19,.07,.2,0,.12)
  k.ball(0xf1f4f8,0,.05,0,.75,.24,.62)
 }
 // Bare or blossoming trees by the road.
 function tree(x,z,h){
  const y=rise(x,z),bark=snow?0x4c4038:0x5a4636
  k.stick(bark,[x,y,z],[x+.08*h,y+.42*h,z],.055*h,.036*h)
  for(let i=0;i<13;i++){
   const a=i*2.4,b=[x+.08*h,y+(.3+.012*i)*h,z],q=(.26+.09*rand())*h,c=[b[0]+q*cos(a),y+(.6+.34*rand())*h,z+q*sin(a)]
   k.stick(bark,b,c,.02*h,.006*h)
   for(let j=0;j<3;j++){
    const f=.45+.2*j,m=b.map((v,n)=>lerp(v,c[n],f)),e=[m[0]+.16*h*cos(a+j*2),m[1]+.13*h,m[2]+.16*h*sin(a+j*2)]
    k.stick(bark,m,e,.008*h,.003*h)
    if(!snow)for(let l=0;l<5;l++){const s=(.045+.03*rand())*h;k.piece(new T.IcosahedronGeometry(s,0),[0xfff4f2,0xffe1e4,0xf6cdd5,0xfffaf0][l%4],e[0]+(rand()-.5)*.24*h,e[1]+(rand()-.4)*.2*h,e[2]+(rand()-.5)*.24*h,l,j)}
   }
  }
 }
 for(const [x,z,h] of snow?[[-5.2,-7,4.4],[4.8,-12,5],[-4.4,-17,4.6],[8.5,-20,5.4],[-10,-13,5]]:[[-5.4,-6.5,3.6],[5.2,-8,4],[-4.8,-14,3.8],[9,-13,4.2],[2.6,-19,4],[-11,-11,4.2]])tree(x,z,h)
 // Roofs of the village beyond the rise.
 for(const [x,z,w] of [[-15,-31,5],[-8.5,-34,6],[6,-36,7],[14,-33,5]]){
  const y=rise(x,z)
  k.box(snow?0xcfc8bb:0xe9dcc0,x,y+1,z,w,2,3)
  k.piece(new T.CylinderGeometry(2.1,2.1,w+.6,3,1).rotateZ(PI/2).rotateX(PI/2*3).scale(1,.85,1),snow?0xf3f6f9:0x8b6f49,x,y+2.75,z)
 }
 k.build(root).castShadow=false
 const spare=[]
 if(!snow){
  const blade=tuft(),leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),m=new T.Object3D()
  const scatter=(g,n,near,place)=>{
   const mesh=new T.InstancedMesh(g,leaf,n);let c=0
   while(c<n){
    const x=(rand()-.5)*2*near,z=5-rand()*near*1.7
    if(Math.abs(x-bend(z))<1.02)continue
    place(m,x,rise(x,z),z);m.updateMatrix();mesh.setMatrixAt(c,m.matrix)
    mesh.setColorAt(c++,new T.Color(g===blade?[0xc6e070,0xb2d060,0xd6e888][c%3]:0xffffff).multiplyScalar(g===blade?1.7:1))
   }
   root.add(mesh);mesh.frustumCulled=false
  }
  scatter(blade,4200,9,(m,x,y,z)=>{m.position.set(x,y,z);m.rotation.set(0,rand()*6,0);m.scale.set(.42,.2+.22*rand(),.42)})
  for(const g of [daisy(0xe9a91c,0xfffaf0),daisy(0xd9a514,0xf7d23a)])
   scatter(g,130,7,(m,x,y,z)=>{const s=1.1+.6*rand();m.position.set(x,y+.2+.14*rand(),z);m.rotation.set(.3*rand(),rand()*6,.3*rand());m.scale.set(s,s,s)})
 }else{
  const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(.013,0),new T.MeshBasicMaterial({color:0xffffff}),420),m=new T.Object3D()
  const all=Array.from({length:420},()=>[(rand()-.5)*11,rand()*4.6,4.5-rand()*11,.6+rand()*.9])
  flakes.frustumCulled=false;root.add(flakes)
  spare.push(t=>{
   all.forEach(([x,y,z,s],i)=>{
    m.position.set(x+.35*sin(t*.7+i)+.12*t,(((y-t*.62*s)%4.6)+4.6)%4.6,z);m.scale.setScalar(s);m.updateMatrix();flakes.setMatrixAt(i,m.matrix)
   })
   flakes.instanceMatrix.needsUpdate=true
  })
 }
 return {root,update(t){spare.forEach(f=>f(t))}}
}

export function films({play,lamps,late,host,drunkard,marianna,neighbour,garland,horses,wood,crowd,extras,gather,done}){
 const {scene,pos,player,shot,land}=play,[px,pz]=pit
 const $=q=>document.querySelector(q)
 const panes=lamps.children.filter(o=>o.isMesh),spills=lamps.children.filter(o=>o.isPointLight),bright=spills[0].intensity
 // The window goes dark without removing its lamp, which would need other shaders.
 function pane(i,on){panes[i].visible=on;spills[i].intensity=on?bright:0}
 const relight=()=>{pane(0,true);pane(1,true)}
 function front(t,off){
  const push=smoothstep(t,0,5),distance=min(5.2,max(2.95,3.8/play.cam.aspect))
  play.cam.position.set(.9-.42*push,1.52,-16.5+distance+.72*(1-push));play.cam.lookAt(0,1.22,-16.5)
  pane(1,t<off)
 }
 // Hides everything except one place and its people.
 let hidden=null
 function solo(root,people=[]){
  for(const o of hidden??[])o.visible=true
  hidden=null
  if(!root)return
  const keep=new Set([root,...people])
  hidden=scene.children.filter(o=>o.visible&&!o.isLight&&!keep.has(o)&&!o.children.some(c=>c.isPointLight&&o!==lamps.parent))
  for(const o of hidden)o.visible=false
  root.visible=true
 }

 // Opening: a broom and the broken cup on the doorstep.
 const broom=kit()
 broom.stick(0x9b7144,[0,.3,0],[0,1.5,0],.017)
 broom.piece(new T.CylinderGeometry(.035,.13,.36,14),0x7a5430,0,.18,0)
 const sweeper=broom.build(scene);sweeper.visible=false
 const bits=kit()
 for(let i=0;i<9;i++)bits.piece(new T.CylinderGeometry(.05,.044,.075,6,1,true,i*.7,1.3+.4*sin(i)),i%3?0x3f5f8a:0x7d3d22,.2*sin(i*2.4)*sqrt(i/9),.02,.1*cos(i*2.4),1.2+i,i*1.9)
 const shards=bits.build(scene,-.2,.262,-16.1);shards.visible=false
 const beads=rosaryModel();beads.visible=false;scene.add(beads)
 const {x:bx,z:bz}=marianna.root.position
 let gone=0
 const homeward=route([[0,0,-15.55],[2,.45,-14.4],[9.2,6.6,-13.75]]),spotAt=new T.Vector3(),step=new T.Vector3()
 const fromMass=route([[0,roadAt(-31.5),-31.5],[10.5,roadAt(-20.4),-20.4]]),toPit=route([[0,roadAt(-20.6),-20.6],[2.9,17.3,-17.3]])
 let sweeping=null
 const opening=film([
  {at:0,light:dawn,enter(){host.stand(.1,-16.32,0,false,.256);host.grasp([.42,1.02,.52]);sweeper.visible=shards.visible=true;drunkard.away();pos.set(0,0,-30);sweeping=play.audio.voices?.effects.start('sweep')},
   act(dt,t){
    // Each swing has its stroke in chapter-two-sweep.mp3.
    const s=sin(t*2.6)
    sweeper.position.set(.1+.16*s,.256,-15.92);sweeper.rotation.set(-.2,0,.2*s)
    shards.position.x=-.22+.05*smoothstep(s,-.2,-1)
   },
   view(t){
    pane(0,false);front(t,2)
    if(t>2.8)shot([.55,.85,-15.05],[-.08,.36,-16.05],.03*(t-2.8),1.05)
   },leave(){sweeping?.();host.away();host.grasp(null);sweeper.visible=shards.visible=false;relight()}},
  {at:6,light:early,enter(){beads.visible=true;garland.root.visible=false},
   act(dt,t){
    // The empty bench first, then Marianna with the rosary in her hand.
    const alone=t<3.5
    marianna.show(!alone)
    if(alone){beads.position.set(bx-.02,.52,bz+.05);beads.rotation.set(-PI/2,0,.5)}
    else{beads.position.set(bx+.3,.98,bz+.16);beads.rotation.set(0,PI/2,0)}
   },
   view(t){
    if(t<3.5)shot([bx+.95,1.15,bz+.75],[bx,.5,bz],.03*t)
    else shot([bx+1.25,1.32,bz+.8],[bx+.12,1,bz+.03],.02*(t-3.5))
   },leave(){marianna.show(true);beads.visible=false;garland.root.visible=true}},
  {at:11.95,light:dawn,enter(){gone=0;drunkard.yaw=0;pane(0,false)},
   act(dt,t){
    homeward(t,step,spotAt)
    if(t>.1&&step.lengthSq()>1e-8){const a=atan2(step.x,step.z);drunkard.yaw+=atan2(sin(a-drunkard.yaw),cos(a-drunkard.yaw))*(1-Math.exp(-dt*3));gone+=step.length()}
    drunkard.stand(spotAt.x,spotAt.z,drunkard.yaw)
    drunkard.walk(gone*2*PI/1.05,.8)
   },
   view(t){const f=smoothstep(t,0,9);shot([-1.35,1.75,-15.95+.5*f],[spotAt.x*.92,1.2,spotAt.z],0,1.05)},
   leave(){drunkard.away();drunkard.walk(0,0);relight()}},
  {at:20.4,light:misty,enter(){pos.set(roadAt(-31.5),0,-31.5);player.root.rotation.y=0},
   walk(t,delta){fromMass(t,delta,pos)},
   view(t){shot([18.9,1.7,-19.2],[17.1,1.35,-31+1.05*t],0,1.1)}},
  {at:30.8,light:early,enter(){pos.set(roadAt(-20.6),0,-20.6);player.root.rotation.y=0},
   walk(t,delta){toPit(t,delta,pos)},
   act(dt,t){
    // He looks at the tavern first, then at the pit.
    if(t<3.1)return
    const a=t<5.8?atan2(-pos.x,-15-pos.z):atan2(px-pos.x,pz-pos.z),r=player.root.rotation
    r.y+=atan2(sin(a-r.y),cos(a-r.y))*(1-Math.exp(-dt*3))
   },
   view(t){
    if(t<5.8)shot([15.2,1.75,-14.2],[17.2,1.35,-17.5],.012*t,1.3)
    else if(t<8.6)shot([16.2,2.05,-19.2],[19.3,.75,-14.6],.012*(t-5.8),1.3)
    else shot([19.7,1.3,-14.7],[17.35,1.42,-17.25],.02*(t-8.6),1.15)
   }}
 ],{lines:prologue,voice:['opening',0,39.2],end:45.6,skip:'Přeskočit úvod',
  always(dt,t){title(1-smoothstep(t,7,9.5));shade(1-smoothstep(t,0,1.4))},
  finish(){
   title(0);relight();late.stage();land(17.3,-17.2,.65)
   play.remark('here',true);play.remark('morning')
  }})
 function title(f){$('#film header').style.opacity=f}
 function shade(f){$('#film>div').style.opacity=f}
 $('#film small').textContent='Kapitola II　◆　Léto 1845'
 $('#film h2').textContent='Tři dubové kříže'

 // Closing: the three crosses, the painting and the road into the world.
 const snowy=landscape(scene,wood,true),green=landscape(scene,wood,false)
 const fallen=kit()
 for(let i=0;i<150;i++){
  const a=i*2.4,q=2.9*sqrt((i+.5)/150)
  fallen.piece(new T.CircleGeometry(.045+.02*sin(i),5),[0xb8692a,0xd49a3a,0x8d4a22,0xc9812f][i%4],q*cos(a),.03+.05*(i%3)/3,q*sin(a),-PI/2+.5*sin(i*3),i,.4*cos(i))
 }
 const leaves=fallen.build(scene,px,0,pz);leaves.visible=false;leaves.castShadow=false
 const picture=document.createElement('figure')
 picture.id='filmPicture';picture.hidden=true
 picture.innerHTML=painting.awaited?`<div class="awaited" role="img" aria-label="${painting.title}"><span>${painting.title}</span></div>`:
  `<img src="journal-art/${painting.file}" width="1200" height="675" alt="${painting.title}">`
 $('#film').prepend(picture)
 // The leaves of the village trees turn yellow for one shot.
 let foliage=null
 scene.traverse(o=>{if(o.material?.name==='foliage')foliage=o.material})
 function clear(){horses.well();for(const a of crowd)a.away();for(const o of extras)o.visible=false;pos.set(0,0,-30)}
 const vista=(place,light,at,from,to)=>({at,light,enter(){solo(place.root,place===green?[scene.getObjectByName('sky')]:[])},
  act(dt,t){place.update(t+2)},
  view(t){const [x,y,z]=from,o=place.root.position;shot([x+o.x-.1*t,y+o.y,z+o.z],[to[0]+o.x,to[1]+o.y,to[2]+o.z],.012*t,1.5)},
  leave(){solo(null);place.root.visible=false}})
 const closing=film([
  {at:0,light:autumn,enter(){clear();leaves.visible=true;foliage?.color.setRGB(2.6,1.02,.4)},view(t){shot([17.3,1.5,-10.2+.08*t],[20.4,1.75,-13.1],.012*t,1.3)},leave(){leaves.visible=false;foliage?.color.setRGB(1,1,1)}},
  vista(snowy,winter,4.6,[1.7,1.35,4.6],[-.35,1.65,0]),
  vista(green,spring,9.7,[1.9,1.2,4.5],[-.3,1.6,0]),
  {at:13.65,light:sunset,enter(){picture.hidden=false},act(dt,t){picture.style.opacity=smoothstep(t,0,.7);picture.firstElementChild.style.scale=1+.005*t},
   view(){shot([19.4,1.9,-10.2],[17.8,1.6,-17])},leave(){picture.hidden=true}},
  {at:20.15,light:sunset,enter(){pos.set(18.75,0,-14.1);player.root.rotation.y=PI+.14},
   view(t,all){
    if(all<29.4)shot([20.1,1.95,-9.4],[18.4,1.45,-16.5],.02*t,1.25)
    else shot([17.75,1.62,-15.75],[18.75,1.5,-14.1],.02*(all-29.4),1.15)
   }}
 ],{lines:epilogue,voice:['ending',0,28.19],end:33.8,skip:'Přeskočit závěr',
  always(dt,t){title(0);shade(max(1-smoothstep(t,0,.6),smoothstep(t,32.6,33.8)))},
  finish(){
   shade(0);solo(null);gather();land(17.2,-12.7,PI*.52)
   play.finished();card.open()
  }})

 const dialog=$('#ending'),again=dialog.querySelector('button')
 dialog.querySelector('small').textContent='Konec kapitoly II　◆　Blažovice, 1845'
 dialog.querySelector('p').textContent='Blažovice slíbily střídmost. Šebestián se poprvé zahleděl za obzor.'
 const onward=document.createElement('button')
 onward.textContent='Další kapitola　→'
 onward.onclick=()=>{location.href='./?preview'+(new URLSearchParams(location.search).has('touch')?'&touch':'')}
 again.after(onward)
 // The card about the distillery belongs to the closing narration.
 const fact=document.createElement('button')
 fact.className='fact';fact.textContent='Zajímavost · Z palírny škola'
 onward.after(fact)
 dialog.onkeydown=e=>e.stopPropagation()
 const card={get showing(){return dialog.open},onclose(){},fact,open(){dialog.showModal();document.exitPointerLock?.()}}
 dialog.onclose=()=>card.onclose()
 return {opening,closing,solo,relight,card,
  window(t,off){pane(0,false);front(t,off)}}
}
