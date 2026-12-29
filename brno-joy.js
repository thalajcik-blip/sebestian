// Six pastimes of chapter IV: the saints on the column, a hat in the wind, a
// picture for a lady, the Angelus, the pigeons and the letter V for Vincek.
// None of them is needed, whatever is missed by day can be done in the morning.
import * as T from 'three'
import {choice} from './summer-choice.js'
import {me,reading} from './summer-scenes.js'
import {columnAt,fountainAt} from './brno-square.js'
import {walkable} from './brno-ground.js'
import {shoulder,talk} from './brno-forenoon.js'
import {smallPicture,readPicture} from './brno-night.js'
import {glove} from './summer-hands.js'
import {vincek} from './brno-prisoners.js'
import {level} from './brno-jail.js'
import {topHat} from './brno-people.js'
import {feast} from './brno-feeding.js'

const {sin,cos,PI,hypot,atan2,min,max,random}=Math,{smoothstep,lerp,damp,clamp}=T.MathUtils,V=T.Vector3
const lady='Paní',sir='Pán rada',[cx,cz]=columnAt,[fx,fz]=fountainAt

// ---- The saints as one walks around the column: angle, distance, heights of
// the camera and of its aim, what to look for and what he says with its
// recording [file, from, to, decibels].
const names=['Rozálie','Šebestián','František Xaverský','Roch','Karel Boromejský']
const saints=[
 {i:0,turn:.06,r:3.9,y:1.95,aim:.75,in:1.45,hint:'Na hlavě má věnec z růží.',line:['Babiččina patronka.',['lines-joy',0,1.8,3.7]]},
 {i:1,turn:-PI/4,r:3.55,y:3.9,aim:3.7,in:1.55,hint:'V těle má šípy.',line:['Po něm se jmenuju. Byl to voják.',['lines-joy',1.9,4.57,3.1]]},
 {i:2,turn:-3*PI/4,r:3.55,y:3.9,aim:3.7,in:1.55,hint:'Na krku má štolu a dívá se na kříž v ruce.',line:['Misionář. Plavil se s evangeliem až do Indie.',['extras',4.82,8.6,-.2]]},
 {i:4,turn:-5*PI/4,r:3.55,y:3.9,aim:3.7,in:1.55,hint:'Má biskupský plášť a v ruce knihu.',line:['Biskup, co nosil jídlo nemocným morem.',['lines-joy',6.1,9.07,1.7]]},
 {i:3,turn:-7*PI/4,r:3.55,y:3.9,aim:3.7,in:1.55,hint:'Má poutnickou hůl a u nohou psa.',line:['Dneska má svátek! Poutník jako já.',['lines-joy',9.08,11.95,-2]],after:['Včera měl svátek.',['lines-joy',12.02,13.57,0.8]]}
]
// The way of the hat around the church to the fountain.
const gale=[[-11.2,4.6],[-10.5,.4],[-9.9,-5.2],[-8.2,-9.2],[-7.2,-12.2],[-2.6,-14],[2.6,-13.4],[5.5,-14.1]]
const start=[-11.4,5.2,.7],float=[fx-1.12,fz+.05]
const ladyAt=[15,-10.3,-PI/4],ladyFront=[14.22,-9.52]
const feeding=[10.7,-15.7],flockAt=[12.7,-15]

// allowed() tells that nothing else goes on, inside() that he is in the cell.
export function joy({play,folk,flock,touch,audio,done,dark,light,allowed,refresh,store}){
 const {scene,cam,pos,player,spots,scenes,close,shot,tell}=play,over=shoulder(shot)
 const did={saints:false,hat:false,picture:false,angelus:false,pigeons:false,letter:false}
 const finish=id=>{if(!did[id]){did[id]=true;audio.discovery(true);store()}}
 const fist=new V(),free=()=>allowed()&&!dark.inside&&light.settled

 // ---- A: who is who on the column.
 const who=choice(touch,'Svatí na sloupu'),eye={a:0,r:0,y:0,aim:0,in:0}
 let n=0,stage='',clock=0,wrong=new Set(),cue=null
 const known=()=>saints.slice(0,n).map(s=>s.i)
 function ask(again){who.ask((again?'Podívej se ještě jednou. ':'')+saints[n].hint+' Kdo je to?',names,i=>{
  if(i!==saints[n].i){wrong.add(i);ask(true);return}
  who.hide();stage='said';clock=0;cue=[0,me,...phrase()];audio.packSound('page')
 },true,new Set([...known(),...wrong]))}
 function toSaint(f){
  const s=saints[n],narrow=max(1,min(1.3,.8/cam.aspect))
  for(const [k,v] of [['a',s.turn],['r',s.r*narrow],['y',s.y],['aim',s.aim],['in',s.in]])eye[k]+=(v-eye[k])*f
 }
 const phrase=()=>saints[n].after&&done.has('sbohem')?saints[n].after:saints[n].line
 scenes.svati=[{end:Infinity,mouse:true,skip:'Zpět na náměstí',press(){play.next()},
  begin(){n=0;stage='go';clock=0;wrong.clear();toSaint(1)},
  act(dt){
   clock+=dt;toSaint(1-Math.exp(-3.2*dt))
   if(stage==='go'&&clock>(n?1.3:.7)){stage='ask';ask()}
   if(stage==='said'&&clock>max(2.4,cue[3]&&audio.voices?.length(cue[3],reading(cue[2]),.7)||reading(cue[2]))){
    if(n===4){dark.roch.ahead=true;finish('saints');play.next();return}
    n++;wrong.clear();stage='go';clock=0
   }
  },
  live:()=>stage==='said'?cue:undefined,
  view(){player.root.visible=false;const s=sin(eye.a),c=cos(eye.a);cam.position.set(cx+eye.r*s,eye.y,cz+eye.r*c);cam.lookAt(cx+eye.in*s,eye.aim,cz+eye.in*c)},
  visible:v=>who.visible(v),finish(){who.hide();stage=''}}]

 // ---- D: a hat in the wind.
 const councillor=folk.guest('gentleman',{coat:0x2c3540,trousers:0x77706a,vest:0x6d2f33,hair:0x8f8a82,chops:true,bare:true,reaching:true},...start,1868)
 const hat=topHat({hat:0x1f1c1e});scene.add(hat)
 let fly='on',leg=0,gust=0,turn=0,wet=false
 // The crowd keeps the hat on his head from now on, whichever way it turns.
 function wear(){councillor.wears=hat;folk.crown(councillor).decompose(hat.position,hat.quaternion,hat.scale)}
 wear()
 const head=()=>councillor.p.clone().setY(1.742*councillor.size),spin=(x,y,z,t)=>{hat.position.set(x,y,z);hat.rotation.set(t*1.3,t,PI/2-.3*sin(t))}
 // Two gusts in one file. The first takes the hat, the other lifts it into the fountain.
 const blast=(take,loud)=>audio.voices?.effects.start('gust',.05,take,loud)
 scenes.vitr=[{end:2.5,skip:'Pokračovat',begin(){fly='run';leg=1;gust=0;councillor.wears=null;blast([.25,2.8])},
  view(who,t){over([pos.x,pos.z],[councillor.p.x,councillor.p.z],1,1.6,1,.1)},
  act(dt,t){const a=head(),[bx,bz]=gale[0],f=smoothstep(t,.7,2.4);spin(lerp(a.x,bx,f),lerp(a.y,.22,f*f)+.75*sin(PI*f),lerp(a.z,bz,f),f*7)},
  finish(){hat.position.set(gale[0][0],.2,gale[0][1]);play.land(pos.x,pos.z,atan2(gale[0][0]-pos.x,gale[0][1]-pos.z))}}]
 function blow(dt){
  if(fly==='run'){
   const [x,z]=gale[leg],dx=x-hat.position.x,dz=z-hat.position.z,left=hypot(dx,dz),d=hypot(pos.x-hat.position.x,pos.z-hat.position.z)
   gust+=dt
   // It waits for whoever falls behind and hurries when he is close.
   const speed=clamp(2.3+1.25*sin(gust*1.7)+(d<2.2?.5:0)-(d>11?1.8:0),.25,3.3)
   if(left<.25){if(++leg===gale.length){fly='jump';gust=0;turn=0;blast([3.35,6],.7)}return}
   turn+=speed*dt*5.5
   spin(hat.position.x+dx/left*speed*dt,.17+.16*Math.abs(sin(turn*.5)),hat.position.z+dz/left*speed*dt,turn)
  }else if(fly==='jump'){
   gust+=dt;const f=min(1,gust/.8),[x,z]=gale.at(-1);spin(lerp(x,float[0],f),lerp(.2,.88,f)+.8*sin(PI*f),lerp(z,float[1],f),turn+f*4)
   if(f===1){fly='wet';wet=true;if(!audio.voices?.effects.start('hat-splash'))audio.splash?.(pos);refresh()}
  }else if(fly==='wet'){gust+=dt;hat.position.set(float[0],.86+.012*sin(gust*2),float[1]);hat.rotation.set(.1*sin(gust*1.3)+PI,gust*.12,.08*sin(gust*1.7))}
 }
 let at=null
 const there=new V(),near=new V(),held=new V(),crownAt=new V(),crownTurn=new T.Quaternion(),lean=new T.Euler(),tilt=new T.Quaternion(),sideways=new V(1,0,0),brim=[new V(),new V()]
 const palm=()=>{const h=player.root.rotation.y;return near.set(pos.x+.44*sin(h)-.12*cos(h),1.16,pos.z+.44*cos(h)+.12*sin(h))}
 const thanked=talk([sir,'Děkuji, dobrý muži. A vy klobouk nemáte strach ztratit?',['hat-wind',0,4.2,3.7]],[me,'Já ho mám hlavně na to, abych ho sundával.',['hat-wind',4.22,7,-1.8]])
 scenes.klobouk4=[
  {end:4.9,cut:'in',skip:'Pokračovat',begin(){
    // He came after his hat and stands where there is room.
    fly='hand';const h=player.root.rotation.y
    for(let i=0;i<16&&!at;i++){const a=h+(i%2?1:-1)*Math.ceil(i/2)*PI/8,x=pos.x+1.15*sin(a),z=pos.z+1.15*cos(a);if(walkable(x,z,.3))at=[x,z]}
    at??=[pos.x+1.15,pos.z];councillor.p.set(at[0],0,at[1]);councillor.yaw=atan2(pos.x-at[0],pos.z-at[1]);play.put(pos.x,pos.z,...at)},
   view(who,t){side(t)},
   // Offered by the brim, taken with both hands and put on.
   walk(){
    const t=play.time,{p,size,yaw}=councillor,h=player.root.rotation.y,front=(d,y)=>[p.x+d*sin(yaw),y*size,p.z+d*cos(yaw)]
    const offer=smoothstep(t,.35,1.3),grip=smoothstep(t,.9,1.75),leave=smoothstep(t,2.05,2.75),up=smoothstep(t,2.3,3.35),on=smoothstep(t,3.05,3.75),rest=smoothstep(t,3.95,4.75)
    fist.copy(palm())
    hat.position.copy(fist).add(there.set(.16*sin(h),.02,.16*cos(h))).lerp(there.set(...front(.44,1.2)),offer)
    held.copy(hat.position)
    hat.quaternion.setFromEuler(lean.set(.22*(1-offer),yaw,.12*(1-offer),'YXZ'))
    if(up){
     // Up past the forehead, a little tilted, then down on the head.
     folk.crown(councillor).decompose(crownAt,crownTurn,there)
     hat.position.lerp(there.set(...front(.21,1.75)),up*(1-on)).lerp(crownAt,on)
     hat.position.y+=.12*sin(PI*smoothstep(t,2.85,3.75))
     hat.quaternion.multiply(tilt.setFromAxisAngle(sideways,-.45*sin(PI*smoothstep(t,2.3,3.75)))).slerp(crownTurn,on)
    }
    hat.scale.setScalar(size);hat.updateMatrixWorld(true)
    for(const [i,s] of [[0,1],[1,-1]])hat.localToWorld(brim[i].set(s*.172,-.012,.035))
    folk.lead(councillor,brim,grip*(1-rest))
    councillor.bowed=.3*smoothstep(t,.6,1.3)*(1-smoothstep(t,2.3,2.9))
    // His fingers let go once the other man holds it.
    there.set(sin(h),0,cos(h));fist.copy(held).addScaledVector(there,-.17).lerp(palm(),leave)
    player.reach(pos,fist,.1*offer*(1-leave),0,h)
   },
   finish(){fly='on';councillor.bowed=0;folk.lead(councillor,null);wear()}},
  {...thanked,end:thanked.end+.5,crowd:true,
   view:who=>who===sir?over([pos.x,pos.z],at,1,1.6,1,.1):over(at,[pos.x,pos.z],-1,1.5),finish(){finish('hat')}}]
 function side(t){const mx=(pos.x+at[0])/2,mz=(pos.z+at[1])/2,dx=at[0]-pos.x,dz=at[1]-pos.z,l=hypot(dx,dz)
  const s=[1,-1].find(s=>walkable(mx-dz/l*s*2.3,mz+dx/l*s*2.3,.1))??1
  shot([mx-dz/l*s*2.3,1.6,mz+dx/l*s*2.3],[mx,1.25,mz],.012*t,1.35)}

 // ---- B: a picture speaks every language.
 const dame=folk.guest('lady',{reaching:true,dress:0x5d5273,trim:0xece2cf,hair:0x5a3a24,shawl:0x2f5a55,flounce:true,ribbon:0x4d3a66},...ladyAt,1850)
 const card=smallPicture(),edges=[new V(),new V()],withdraw=new V()
 dame.mesh.rotation.y=dame.yaw
 dame.mesh.add(card);card.scale.setScalar(1.65)
 // Gloves with fingers for the picture: thumbs in front of its lower corners,
 // fingers behind. They hide the simple hands, whose middle goes to `edges`.
 const palms=[1,-1].map(s=>{
  const m=glove(s,'card',0xf1ece0),k=.88/1.65,slope=.72
  const fingers=new V(s*sin(slope),cos(slope),0),index=new V(-s*cos(slope),sin(slope),0),down=fingers.clone().negate()
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(down,index),down,index))
  m.position.set(-s*.0275,-.044,0).addScaledVector(fingers,-.088*k).addScaledVector(index,-.038*k);m.position.z-=.0137*k
  m.scale.setScalar(k);m.visible=false;card.add(m)
  return {m,middle:m.position.clone().addScaledVector(fingers,.022*k).add(new V(0,0,-.017))}
 })
 const ladyView=who=>who===lady?over(ladyFront,ladyAt,1,1.22,1,.1):over(ladyAt,ladyFront,-1,1.48)
 // The card stays in the lady's coordinate system, face towards her.
 // Both gloves meet its edges before he releases the lower corner.
 function givePicture(t){
  const offer=smoothstep(t,.05,1.14),take=smoothstep(t,.46,1.22)
  const release=smoothstep(t,1.36,2.32),read=smoothstep(t,1.52,2.64)
  card.visible=true
  card.position.set(.17*(1-offer),1.16+.15*offer+.043*sin(PI*offer)-.11*read,
   lerp(.89,.46,offer)-.04*read)
  card.rotation.set(.1-1.05*read,PI,-.13*(1-offer),'YXZ')
  for(const i of [0,1]){card.localToWorld(edges[i].copy(palms[i].middle));palms[i].m.visible=take>.8}
  folk.lead(dame,edges,take)
  dame.bowed=.34*smoothstep(t,.48,1.85)
  if(release<1){
   card.localToWorld(fist.set(-.012,-.056,-.014))
   dame.mesh.localToWorld(withdraw.set(.24,.96,1.03))
   fist.lerp(withdraw,release)
   player.leanTo(pos,fist,dame.yaw+PI,.09*offer*(1-release),.35)
  }
 }
 const asked=talk([lady,'Haben Sie das auch auf Deutsch?',['lady',0,1.86,2.9]],[me,'Německé knížky nemám, milostpaní. Ale tenhle obrázek rozumí každé řeči.',['lady',1.88,7.8,-.8]])
 scenes.pani=[
  {...asked,crowd:true,begin(){play.put(...ladyFront,dame.yaw+PI)},view:ladyView},
  {end:4.9,crowd:true,begin(){audio.packSound('card')},
   view:(who,t)=>t>2.55?readPicture(cam,card,t-2.55):shot([14.23,1.69,-11.32],[14.61,1.25,-9.91],.018*t,1.3),
   walk(){givePicture(play.time)}},
  {...talk([lady,'Ach… wie schön. Děkuji.',['lady',7.82,10.95,4.5]]),crowd:true,view:ladyView,
   begin(){givePicture(4.9)},act(dt,t){dame.bowed=.34*(1-smoothstep(t,.85,1.75))+.13*sin(PI*smoothstep(t,2,2.8))},
   finish(){dame.bowed=0;finish('picture')}}
 ]

 // ---- E: noon rings from other towers, Saint Nicholas has no bells.
 let noon=0
 scenes.andel=[{lines:[[.4,me,'Tak zvoní aspoň odjinud.',['lines-joy',13.58,15.45,4]]],end:2.8,begin(){if(noon<=0)audio.ring(0)},view(who,t){const h=player.root.rotation.y;shot([pos.x+1.5*sin(h+.55),1.62,pos.z+1.5*cos(h+.55)],[pos.x,1.48,pos.z],.01*t,1.4)}},
  {pray:true,skip:'',lines:[[.9,me,'Anděl Páně zvěstoval Panně Marii…',['lines-joy',15.5,18.3,6.5]],[4.4,null,'']],end:7,finish(){noon=0;finish('angelus')}}]

 // ---- C: crumbs for seven pigeons. The player picks the place on the pavement
 // where a crumb falls, the rules of the birds are in brno-feeding.js.
 const ui=document.createElement('section');ui.id='feeding';ui.hidden=true;ui.setAttribute('aria-label','Nakrmit holuby')
 const bird='<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M2 24 12 17Q15 9 23 10 24 3 30 3 35 3 35 8L39 10 35 11Q35 21 25 23L24 28H21V23Q12 24 2 24Z"/></svg>'
 ui.innerHTML='<p role="status"></p><div class="seven" role="img">'+bird.repeat(7)+'</div><i class="aim"></i><button class="skip">Zpět na náměstí</button>'
 document.body.append(ui)
 const status=ui.querySelector('p'),row=ui.querySelector('.seven'),icons=[...row.children],aim=ui.querySelector('.aim'),ground=document.querySelector('canvas')
 const crumbs=new T.InstancedMesh(new T.SphereGeometry(.017,6,5),new T.MeshStandardMaterial({color:0xf0d49c,roughness:1}),60),m=new T.Matrix4();crumbs.count=0;crumbs.visible=false;crumbs.frustumCulled=false;scene.add(crumbs)
 const bread=new T.Mesh(new T.SphereGeometry(1,16,12).scale(.07,.045,.055),new T.MeshStandardMaterial({color:0xa9682f,roughness:.9}));bread.visible=false;scene.add(bread)
 const handful=[[.04,.74],[.87,1.59],[1.72,2.36],[2.49,3.14]]
 let game=null,tossed=0,thrown=9,joyful=0,told='',since=0,spot={x:flockAt[0],z:flockAt[1]}
 const steer=new Set(),ray=new T.Raycaster(),paving=new T.Plane(new V(0,1,0),0),hit=new V(),flat=new V()
 const say=(id,text)=>{if(told!==id){told=id;since=0;status.textContent=text}}
 function scatter(){
  if(joyful||thrown<.6||!game||game.crumbs.length>5)return
  thrown=0;if(!audio.voices?.effects.start('crumbs',.01,handful[tossed++%4]))audio.packSound('paper')
  game.toss(spot.x,spot.z)
 }
 function point(e){
  const box=ground.getBoundingClientRect()
  cam.updateMatrixWorld();ray.setFromCamera({x:(e.clientX-box.left)/box.width*2-1,y:1-(e.clientY-box.top)/box.height*2},cam)
  if(ray.ray.intersectPlane(paving,hit))spot=game.aim(hit.x,hit.z)
 }
 const pointing=e=>{if(!joyful)point(e)},throwing=e=>{if(e.button||joyful)return;point(e);scatter()}
 const steering=e=>{const way=/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code);if(!way||e.ctrlKey||e.metaKey)return;if(e.type==='keydown'){steer.add(e.code);e.preventDefault()}else steer.delete(e.code)}
 const drop=()=>steer.clear()
 function listen(on){
  const f=on?'addEventListener':'removeEventListener'
  ground[f]('pointermove',pointing);ground[f]('pointerdown',throwing);window[f]('keydown',steering);window[f]('keyup',steering);window[f]('blur',drop);steer.clear()
 }
 // What helps right now: where to aim, whom to spare and when to lure the bold ones away.
 function advise(news){
  const stolen=news.find(n=>n.stolen)?.stolen,rest=game.hungry().filter(b=>b.kind!=='bold'),alone=rest.length===1&&rest[0]===game.shy
  if(news.some(n=>n.bite===game.shy))return say('bite','Snědla kousek! Ještě jeden.')
  if(game.sated)return say('sated','Drzí holubi už mají dost. Teď je klid pro ostatní.')
  if(stolen===game.shy||alone&&told!=='now'&&told!=='lure'&&since>2.5)return say('lure','Bílá holubička se bojí. Odlákej drzé holuby drobkem na druhou stranu.')
  if(told==='lure'&&since>1&&game.bold.every(b=>hypot(b.x-game.shy.x,b.z-game.shy.z)>1.25))return say('now','Teď! Hoď drobek k bílé holubičce.')
  if(stolen)return say('near','Tmaví holubi jsou rychlí. Miř přímo k tomu, kdo má ještě hlad.')
 }
 ui.querySelector('.skip').onclick=()=>play.next()
 play.places.holubi=[...feeding,...flockAt]
 const seven=[0,me,'Sedm. A nikdo se nehádá, kdo je první.',['lines-joy',18.34,21.47,-0.4]]
 scenes.holubi=[{end:Infinity,mouse:true,press:scatter,get offer(){return !joyful&&!touch?'Hodit drobek':''},
  begin(){
   game=feast(flockAt,(x,z)=>walkable(x,z,.08));flock.borrow(game.birds);thrown=9;joyful=since=0;told='';spot={x:flockAt[0],z:flockAt[1]}
   say('start',touch?'Ťukni na dlažbu, kam má drobek dopadnout. Ať se dostane na všechny.':'Klikni na dlažbu, kam má drobek dopadnout. Ať se dostane na všechny.')
   crumbs.visible=bread.visible=true;ui.hidden=false;ui.classList.remove('done');document.body.classList.add('singing');listen(true)
  },
  act(dt){
   thrown+=dt;since+=dt
   const k=(...n)=>+n.some(c=>steer.has(c)),dx=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),dz=k('ArrowDown','KeyS')-k('ArrowUp','KeyW')
   if(dx||dz)spot=game.aim(spot.x+dx*1.5*dt,spot.z+dz*1.5*dt)
   const news=game.update(dt);if(!joyful)advise(news)
   if(news.some(n=>n.stolen===game.shy))audio.flutter?.(3)
   icons.forEach((o,i)=>{const b=game.birds[i],f=min(1,b.had/b.needs);o.style.setProperty('--fed',f);o.classList.toggle('full',b.fed)})
   row.setAttribute('aria-label','Najedli se: '+game.birds.filter(b=>b.fed).length+' ze 7')
   if(!joyful&&game.done){joyful=.001;status.textContent='';ui.classList.add('done')}
   if(joyful&&(joyful+=dt)>4.4){finish('pigeons');play.next();return}
   let n=0
   for(const c of game.crumbs)for(let i=0;i<3&&n<60;i++){const p=palm(),t=c.t,a=i*2.1+c.x*9,o=i?.022:0;m.makeTranslation(lerp(p.x,c.x+o*sin(a),t),lerp(p.y,.014,t)+.45*sin(PI*t),lerp(p.z,c.z+o*cos(a),t));crumbs.setMatrixAt(n++,m)}
   crumbs.count=n;crumbs.instanceMatrix.needsUpdate=true
  },
  live:()=>joyful>.3?seven:undefined,
  walk(){const h=player.root.rotation.y,p=palm(),f=thrown<.7?sin(PI*thrown/.7):0;p.x+=.2*sin(h)*f;p.z+=.2*cos(h)*f;p.y+=.12*f;bread.position.copy(p).setY(p.y+.03);player.reach(pos,p,.1+.08*f,0,h)},
  view(){
   if(joyful)shot([14.3,.62,-13.2],[12.1,.6,-15.2],.006*joyful,1.3);else shot([12.55,2.55,-12.1],[12.35,.2,-14.85],0,1.6)
   cam.updateMatrixWorld();flat.set(spot.x,0,spot.z).project(cam);aim.style.left=50+50*flat.x+'%';aim.style.top=50-50*flat.y+'%'
  },
  visible(v){ui.hidden=!v;if(!v)steer.clear()},
  finish(){listen(false);flock.release();ui.hidden=true;crumbs.visible=bread.visible=false;document.body.classList.remove('singing')}}]

 // ---- F: two strokes on the wall of the cell. The player draws them with a
 // finger, then Vincek tries it himself.
 const {cell,men,see}=dark,back=1.988,mine={x:-.3,y:1.42},his={x:-.66,y:1.38}
 const coal=new T.MeshStandardMaterial({color:0x1b1815,roughness:1,side:T.DoubleSide})
 function stroke([a,b],[c,d],bend=0){
  const g=new T.PlaneGeometry(1,1,14,1),p=g.attributes.position,l=hypot(c-a,d-b),nx=-(d-b)/l,ny=(c-a)/l
  for(let i=0;i<p.count;i++){const t=p.getX(i)+.5,s=Math.sign(p.getY(i)),o=s*.0095*(.75+.3*sin(t*21+a*90+s))+bend*sin(PI*t)+bend*.4*sin(t*11);p.setXYZ(i,lerp(a,c,t)+nx*o,lerp(b,d,t)+ny*o,back)}
  g.computeVertexNormals();const o=new T.Mesh(g,coal);o.visible=false;cell.root.add(o);return o
 }
 // He looks towards +z, so his right hand is towards -x.
 const mineV=[stroke([mine.x+.085,mine.y+.12],[mine.x,mine.y-.12]),stroke([mine.x,mine.y-.12],[mine.x-.085,mine.y+.12])]
 const hisV=[[[his.x+.1,his.y+.1],[his.x+.015,his.y-.115],.012],[[his.x+.02,his.y-.1],[his.x-.075,his.y+.15],-.014]],crooked=hisV.map(s=>stroke(...s))
 const drawn=(o,f)=>{o.visible=f>0;o.geometry.setDrawRange(0,Math.round(14*f)*6)}
 const letters=on=>{for(const o of [...mineV,...crooked])drawn(o,on?1:0)}
 const board=document.createElement('section');board.id='letter';board.hidden=true;board.setAttribute('aria-label','Písmenko pro Vincka')
 const ends=[[[29,16],[50,84]],[[50,84],[71,16]]],path=ends.map(([a,b])=>`M${a}L${b}`)
 board.innerHTML=`<p role="status"></p><svg viewBox="0 0 100 100" role="img" aria-label="Písmeno V"><path class="guide" d="M29 16 50 84 71 16"/>${path.map(d=>`<path class="coal" pathLength="1" d="${d}"/>`).join('')}<g><circle r="7.5"/><text text-anchor="middle" dy="3.4"></text></g></svg><button class="skip">Zpět</button>`
 document.body.append(board)
 const svg=board.querySelector('svg'),coals=[...board.querySelectorAll('.coal')],dot=board.querySelector('g'),says=board.querySelector('p')
 let nth=0,gone=0,auto=false,down=false
 // The charcoal scrapes only while it moves. One recorded stroke follows another.
 const strokes=[[.05,1.31],[1.51,2.99],[3.19,4.74],[4.94,6.28],[6.48,7.7],[7.9,9.7],[9.9,10.78]]
 let scrape=null,moving=0,left=0,take=0
 function rub(){
  moving=.15
  if(scrape)return
  const [from,to]=strokes[take++%strokes.length];left=to-from-.05
  scrape=audio.voices?.effects.start('charcoal',.03,[from,to])
 }
 function lift(){scrape?.(.12);scrape=null}
 function scraping(dt){if(scrape&&((moving-=dt)<0||(left-=dt)<0))lift()}
 function show(){
  coals.forEach((c,i)=>{c.style.strokeDashoffset=1-(i<nth?1:i===nth?gone:0);c.style.opacity=i<nth||i===nth&&gone>0?1:0})
  const s=ends[min(nth,1)],[x,y]=s[0].map((v,i)=>lerp(v,s[1][i],nth>1?1:gone));dot.setAttribute('transform',`translate(${x} ${y})`);dot.style.display=nth>1?'none':''
  dot.querySelector('text').textContent=nth+1
  says.textContent=nth===0?'První čárka shora dolů.':nth===1?'A druhá zase nahoru.':'V jako Vincek.'
 }
 function forward(t){if(t>gone)rub();gone=min(1,max(gone,t));if(gone>=.985){if(!scrape)audio.packSound('charcoal');nth++;gone=0;down=down&&nth<2;auto=false;if(nth===2)clock=0}show()}
 function trace(e){
  if(!down||nth>1)return
  const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100,[[a,b],[c,d]]=ends[nth],l=(c-a)**2+(d-b)**2,t=((x-a)*(c-a)+(y-b)*(d-b))/l
  if(hypot(x-lerp(a,c,t),y-lerp(b,d,t))<15&&t>gone-.12&&t<gone+.3)forward(t)
 }
 svg.onpointerdown=e=>{e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch{}down=true;trace(e)}
 svg.onpointermove=trace;svg.onpointerup=svg.onpointercancel=()=>{down=false}
 board.querySelector('.skip').onclick=()=>{nth=0;play.next()}
 const wallShot=(x,far=1.35)=>see([x+.03,1.42,2-far],[x,1.4,2]),tip=new V()
 const beside=()=>{pos.set(.32,level,1.28);player.root.rotation.y=-.75}
 let gaveUp=false
 const talking={[vincek]:()=>see([.15,1.46,.35],[-.72,1.32,1.2]),[me]:()=>see([-.95,1.5,.3],[.3,1.45,1.25])}
 const started=talk([vincek,'To je celé? Dvě čárky, a jsem tam já?',['letter',0,3.7,3.7]],[me,'Začátek. Zbytek tě naučí někdo jiný.',['letter',3.72,7.08,2.1]])
 scenes.pismeno=[
  {end:Infinity,mouse:true,begin(){nth=gone=0;auto=down=gaveUp=false;clock=0;beside();board.hidden=false;document.body.classList.add('singing');show()},
   press(){if(nth<2)auto=true},get offer(){return nth<2?'Nakreslit čárku':''},
   act(dt){scraping(dt);if(auto)forward(gone+dt*1.4);if(nth===2&&(clock+=dt)>1.3)play.next()},visible(v){board.hidden=!v},
   view(){player.root.visible=false;wallShot(mine.x,1.05)},
   finish(){lift();gaveUp=nth<2;board.hidden=true;document.body.classList.remove('singing');if(!gaveUp)for(const o of mineV)drawn(o,1)}},
  {end:5.2,crowd:true,begin(){if(gaveUp)return;beside()},
   act(dt,t){
    if(gaveUp){play.next();return}
    const f=smoothstep(t,.8,2.2),g=smoothstep(t,2.7,4.1),i=t<2.45?0:1,[a,b]=hisV[i],k=i?g:f
    drawn(crooked[0],f);drawn(crooked[1],g)
    scraping(dt);if(t>.95&&t<2.05||t>2.85&&t<3.95)rub()
    tip.set(lerp(a[0],b[0],k),level+lerp(a[1],b[1],k),back-.05);men.stand(vincekId,-.62,1.42,-.06,{hands:[null,tip]})
   },finish:lift,view:()=>see([.35,1.55,.55],[-.6,1.36,1.95],.012*play.time)},
  {...started,end:started.end+.5,crowd:true,
   act(){if(gaveUp){play.next();return}men.stand(vincekId,-.62,1.3,PI/2-.15)},view:who=>talking[who]?.(),
   finish(){dark.sitAll();dark.free(.75,.35,PI/2);if(!gaveUp)finish('letter')}}
 ]

 // ---- What E offers.
 const angelus=()=>!did.angelus&&free()&&(noon>0||done.has('sbohem')&&close(-8.6,0,2.6))
 spots.unshift(
  {inside:true,near:()=>dark.inside&&done.has('krizky')&&!did.letter&&allowed()&&close(2.4,-.5,1.05),prompt:()=>'Ukázat Vinckovi písmenko',act:()=>play.begin('pismeno')},
  {near:()=>free()&&fly==='run'&&hypot(pos.x-hat.position.x,pos.z-hat.position.z)<1.3,prompt:()=>'Chytit klobouk',act:()=>play.begin('klobouk4')},
  {near:()=>free()&&fly==='wet'&&close(...float,1.75),prompt:()=>'Vylovit klobouk',act:()=>play.begin('klobouk4')},
  {near:angelus,prompt:()=>'Pomodlit se · Anděl Páně',act:()=>play.begin('andel')},
  {near:()=>free()&&!did.picture&&close(ladyAt[0],ladyAt[1],2),prompt:()=>'Promluvit si · '+lady,act:()=>play.begin('pani')},
  {near:()=>free()&&!did.pigeons&&close(...feeding,1.7),prompt:()=>'Nakrmit holuby',act:()=>play.begin('holubi')}
 )
 spots.push({near:()=>free()&&!did.saints&&done.has('kostel')&&close(cx,cz,5.4),prompt:()=>'Poznat svaté na sloupu',act:()=>play.begin('svati')})
 const greeted=()=>did.picture&&close(ladyAt[0],ladyAt[1],1.9)
 spots.push({near:()=>free()&&greeted(),prompt:()=>'Pozdravit',act:()=>tell(me,'Pochválen buď Ježíš Kristus!',['arrival',.3,2.8,-5.5])})
 play.extras.push(dt=>{
  if(noon>0&&!play.step)noon-=dt
  if(dark.inside)return
  councillor.talking=play.step===scenes.klobouk4[1]&&play.time<thanked.lines[1][0];dame.talking=play.busy&&(play.step===scenes.pani[0]&&play.time<asked.lines[1][0]||play.step===scenes.pani[2])
  if(play.step)return
  blow(dt)
  // The wind waits until somebody is near enough to run after the hat.
  if(!did.hat&&fly==='on'&&free()&&done.has('kostel')&&!player.root.userData.hatless&&!play.speaking&&close(start[0],start[1],5.2))play.begin('vitr')
 })
 return {
  // With the third book given the bells ring for a while.
  noon(){noon=26},
  hint:()=>dark.inside?null:fly==='run'||fly==='jump'?'Vítr vzal pánovi klobouk. Chyť ho!':fly==='wet'&&hypot(pos.x-fx,pos.z-fz)<14?'Klobouk plave v kašně. Vylov ho!':null,
  get rows(){
   const morning=done.has('sbohem')
   return [
    ['Poznat svaté na sloupu',did.saints,'Mariánský sloup'],
    ['Chytit panu radovi klobouk',did.hat,fly==='on'?'Před kostelem':fly==='wet'?'V kašně':'Letí!'],
    ['Obrázek pro paní',did.picture,'Za kašnou'],
    ['Pomodlit se Anděl Páně',did.angelus,morning?'U kostela':noon>0?'Zvoní!':done.has('kvet')?'Ráno':'V poledne'],
    ['Nakrmit holuby',did.pigeons,'U kašny'],
    ['Písmenko pro Vincka',did.letter,morning?'':'V šatlavě']
   ]
  },
  get state(){return {...did}},
  restore(s){for(const id in did)did[id]=!!s?.[id];dark.roch.ahead=did.saints;letters(did.letter)
   if(did.picture){givePicture(2.7);dame.bowed=0}
  }
 }
}
const vincekId='vincek'
