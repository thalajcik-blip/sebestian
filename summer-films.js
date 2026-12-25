// The opening and closing film of chapter II. A film is a single step, so one
// press skips all of it. Its shots change the light, the people and the place.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {canvas} from './menu.js?three'
import {armAt} from './summer-cross.js'
import {winterCross,springCross} from './summer-seasons.js'
import {pit,roadAt} from './summer-road.js'
import {floor} from './summer-house.js'
import {kit} from './spring-props.js'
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
// The distillery and the school it became, painted from the same spot. One
// dissolves into the other as the narrator gets to the children.
const paintings=[['distillery','Panská palírna'],['distillery-school','Škola v budově palírny']],turned=[2.9,4.4]
// Sun, sky light, sun colour, dusk, density of the haze and a plain sky.
const dawn=[.3,.6,0xffc08a,.5],early=[.75,.85,0xffd6a0,.05],misty=[.62,.9,0xffd9a8,0,3.4],
 autumn=[.95,.85,0xffb469,0,1.15],winter=[.55,1.25,0xe6d2e2,0,1.1,0xc9b4c0],spring=[1.05,1.15,0xfff1cf,0,.4],
 sunset=[.75,.8,0xffa860,.2],nightfall=[.05,.3,0xffa156,1],parlour=[.6,.6,0xfff2d8,0]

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
 let i=-1,shift=0,held=false
 const now=()=>shots[max(i,0)]
 return {film:true,...extra,
  begin(){i=-1;held=false;extra.begin?.();this.act(0,0)},
  walk(dt,delta){now().walk?.(shift,delta)},
  act(dt,t){
   let n=shots.findLastIndex(s=>t>=s.at)
   // Before a soft cut the last picture is kept for one frame longer, so that
   // it can be copied right after it was drawn.
   if(n!==i&&i>=0&&extra.keep&&!held){held=true;queueMicrotask(extra.keep);n=i}
   else held=false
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

export function films({play,lamps,late,host,drunkard,marianna,neighbour,garland,house,horses,wood,crowd,extras,gather,done}){
 const {scene,pos,player,shot,land}=play,[px,pz]=pit
 const $=q=>document.querySelector(q)
 const panes=lamps.children.filter(o=>o.isMesh),spills=lamps.children.filter(o=>o.isPointLight),bright=spills[0].intensity
 // The window goes dark without removing its lamp, which would need other shaders.
 function pane(i,on){panes[i].visible=on;spills[i].intensity=on?bright:0}
 const relight=()=>{pane(0,true);pane(1,true);lamps.userData.last=false}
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

 // Opening: the tavern at night, Rozálie's rosary on the parlour wall and
 // then over Marianna's hand.
 const beads=rosaryModel();beads.visible=false;scene.add(beads)
 const {x:bx,z:bz}=marianna.root.position
 const wrist=marianna.root.getObjectByName('forearm1').parent,praying=[.55,1.75,.35]
 let gone=0
 const homeward=route([[0,0,-15.55],[2,.45,-14.4],[9.2,6.6,-13.75]]),spotAt=new T.Vector3(),step=new T.Vector3()
 const fromMass=route([[0,roadAt(-31.5),-31.5],[10.5,roadAt(-20.4),-20.4]]),toPit=route([[0,roadAt(-20.6),-20.6],[2.9,17.3,-17.3]])
 const opening=film([
  {at:0,light:nightfall,enter(){drunkard.away();neighbour.show(false);pos.set(0,0,-30)},
   view(t){shot([-1.5+.1*t,1.7,-9.9-.2*t],[.05,1.75,-16.5],0,1.02)},
   leave(){neighbour.show(true)}},
  // Her beads hang beside Father's, below the cross.
  {at:6,light:parlour,enter(){house.room.visible=true},
   view(t){shot([.62-.03*t,floor+1.98,-1.62-.07*t],[.3,floor+1.92,-2.9],0,1.25)},
   leave(){house.room.visible=false}},
  {at:9.5,light:early,enter(){marianna.show(true);marianna.raise(praying);beads.visible=true;garland.root.visible=false},
   view(t){
    // The loop lies over the first finger and both strands hang beside it.
    marianna.root.updateMatrixWorld(true)
    wrist.localToWorld(beads.position.set(0,-.392,.07))
    beads.rotation.y=PI/2+marianna.root.rotation.y-PI/2
    shot([bx+1.12,1.24,bz+.6],[bx+.27,.95,bz+.03],.02*t)
   },leave(){marianna.raise(null);beads.visible=false;garland.root.visible=true}},
  {at:11.95,light:dawn,enter(){gone=0;drunkard.yaw=0;pane(0,false)},
   act(dt,t){
    homeward(t,step,spotAt)
    if(t>.1&&step.lengthSq()>1e-8){const a=atan2(step.x,step.z);drunkard.yaw+=atan2(sin(a-drunkard.yaw),cos(a-drunkard.yaw))*(1-Math.exp(-dt*3));gone+=step.length()}
    drunkard.stand(spotAt.x,spotAt.z,drunkard.yaw)
    drunkard.stroll(gone)
   },
   view(t){const f=smoothstep(t,0,9);shot([-1.35,1.75,-15.95+.5*f],[spotAt.x*.92,1.2,spotAt.z],0,1.05)},
   leave(){drunkard.away();drunkard.stroll(null);relight()}},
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

 // Closing: the three crosses, the two paintings and the road into the world.
 const snowy=winterCross(scene),green=springCross(scene)
 const fallen=kit()
 for(let i=0;i<150;i++){
  const a=i*2.4,q=2.9*sqrt((i+.5)/150)
  fallen.piece(new T.CircleGeometry(.045+.02*sin(i),5),[0xb8692a,0xd49a3a,0x8d4a22,0xc9812f][i%4],q*cos(a),.03+.05*(i%3)/3,q*sin(a),-PI/2+.5*sin(i*3),i,.4*cos(i))
 }
 const leaves=fallen.build(scene,px,0,pz);leaves.visible=false;leaves.castShadow=false
 const picture=document.createElement('figure')
 picture.id='filmPicture';picture.hidden=true
 picture.innerHTML=paintings.map(([file,title])=>`<img src="journal-art/${file}.jpg" width="1600" height="900" alt="${title}">`).join('')
 const [before,after]=picture.children
 $('#film').prepend(picture)
 // The leaves of the village trees turn yellow for one shot.
 let foliage=null
 scene.traverse(o=>{if(o.material?.name==='foliage')foliage=o.material})
 function clear(){horses.well();for(const a of crowd)a.away();for(const o of extras)o.visible=false;pos.set(0,0,-30)}
 // The last picture of a shot dissolves into the next one.
 const still=document.createElement('canvas'),ink=still.getContext('2d')
 still.id='filmStill';still.hidden=true;$('#film').before(still)
 let kept=9
 function keep(){
  // A painting covers the scene and fades out by itself.
  if(!picture.hidden)return
  const k=min(1,1280/canvas.width)
  still.width=canvas.width*k;still.height=canvas.height*k
  ink.drawImage(canvas,0,0,still.width,still.height)
  still.style.opacity=1;still.hidden=false;kept=0
 }
 function dissolve(dt){
  if(still.hidden)return
  kept+=min(dt,.05)
  still.style.opacity=1-smoothstep(kept,.05,.95)
  if(kept>.95)still.hidden=true
 }
 // side moves the cross off the middle, less so on a narrow screen.
 const vista=(place,light,at,path)=>({at,light,enter(){solo(place.root,place===green?[scene.getObjectByName('sky')]:[])},
  act(dt,t){place.update(t+2)},
  view(t){const [from,to,reach]=path(t,min(1,play.cam.aspect/1.5));shot(place.toWorld(from),place.toWorld(to),0,reach)},
  leave(){solo(null);place.root.visible=false}})
 const closing=film([
  {at:0,light:autumn,enter(){clear();leaves.visible=true;foliage?.color.setRGB(2.6,1.02,.4)},view(t){
    // From the wreath the player bound, back to the whole cross.
    const f=smoothstep(t,.7,4.4),a=[px-1.15,armAt-.1,pz+.75],b=[px-.12,armAt-.03,pz]
    shot(a.map((v,i)=>lerp(v,[17.05,1.5,-9.9][i],f)),b.map((v,i)=>lerp(v,[20.2,1.08,-13.1][i],f)),0,1+.3*f)
   },leave(){leaves.visible=false;foliage?.color.setRGB(1,1,1)}},
  vista(snowy,winter,4.6,(t,side)=>[[2.2-.12*t,1.35,7.6-.36*t],[-1.45*side,1.2,0],1.25]),
  vista(green,spring,9.7,(t,side)=>[[1.35+.06*t,.62+.03*t,3.1+.2*t],[.35*side,lerp(.85,1.05,smoothstep(t,0,3)),0],1.35]),
  {at:13.65,light:sunset,enter(){picture.hidden=false},act(dt,t){
    picture.style.opacity=smoothstep(t,0,.7);after.style.opacity=smoothstep(t,...turned)
    before.style.scale=after.style.scale=1+.005*t},
   view(){shot([19.4,1.9,-10.2],[17.8,1.6,-17])},leave(){}},
  {at:20.15,light:sunset,enter(){pos.set(18.75,0,-14.1);player.root.rotation.y=PI+.14},
   act(dt,t){picture.style.opacity=1-smoothstep(t,.05,.95);if(t>.95)picture.hidden=true},
   view(t,all){
    if(all<29.4)shot([20.1,1.95,-9.4],[18.4,1.45,-16.5],.02*t,1.25)
    else shot([17.75,1.62,-15.75],[18.75,1.5,-14.1],.02*(all-29.4),1.15)
   }}
 ],{lines:epilogue,voice:['ending',0,28.19],end:33.8,skip:'Přeskočit závěr',
  keep,
  always(dt,t){dissolve(dt);title(0);shade(max(1-smoothstep(t,0,.6),smoothstep(t,32.6,33.8)))},
  finish(){
   still.hidden=picture.hidden=true;shade(0);solo(null);gather();land(17.2,-12.7,PI*.52)
   play.finished();card.open()
  }})

 const dialog=$('#ending'),again=dialog.querySelector('button')
 dialog.querySelector('small').textContent='Konec kapitoly II　◆　Blažovice, 1845'
 dialog.querySelector('p').textContent='Blažovice slíbily střídmost. Šebestián se poprvé zahleděl za obzor.'
 const onward=document.createElement('button')
 onward.textContent='Další kapitola　→'
 onward.onclick=()=>{location.href='./'+(new URLSearchParams(location.search).has('touch')?'?touch':'')}
 again.after(onward)
 // The card about the distillery belongs to the closing narration.
 const fact=document.createElement('button')
 fact.className='fact';fact.textContent='Zajímavost · Z palírny škola'
 onward.after(fact)
 dialog.onkeydown=e=>e.stopPropagation()
 const card={get showing(){return dialog.open},onclose(){},fact,open(){dialog.showModal();document.exitPointerLock?.()}}
 dialog.onclose=()=>card.onclose()
 return {opening,closing,solo,relight,card,
  window(t,off){lamps.userData.last=true;pane(0,false);front(t,off)}}
}
