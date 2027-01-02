// Six pastimes „Pro radost“ of chapter V: the goat Líza in spring, the flower for
// one day (its game is in borkov-flower.js), the tune for the siskin in autumn,
// the wood he chops without a word and the Angelus in summer, the feathers in
// winter. All are optional and none can be lost: whoever plays badly tries again.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {steering} from './summer-steering.js'
import {masonry,dice} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'
import {flightPlume} from './borkov-feathers.js'
import {names,plume,sackAt as mouth} from './borkov-guests.js'
import {at,house} from './pastouska.js'
import {goat} from './goat.js'
import {chopping} from './chopping.js?voice'
import {woodpile} from './woodpile.js?axe'
import {snowed} from './borkov-snow.js'
import {talk} from './borkov-summer.js'
import {phrases} from './brno-song.js'
import {path} from './skirt-walk.js'
import {eatenHat} from './borkov-hat.js'
import {lead as wristTo,touch as spotOn} from './soft-hands.js'

const {sin,cos,PI,min,max,abs,hypot,random}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils,V=T.Vector3
// The grain of the block and of the axe, loaded with the chapter.
let planks=null
export async function timber(){planks=await new T.TextureLoader().loadAsync('journal-art/wood-planks.jpg');planks.colorSpace=T.SRGBColorSpace;planks.wrapS=planks.wrapT=T.MirroredRepeatWrapping;planks.anisotropy=8}
export const marks=['A','B','C','D','E','F']

export function pastimes({play,summer,late,last,yard,light,touch,audio,obstacles,done,changed,ended,pictures,recall}){
 const {scene,cam,pos,player,scenes,spots,close,shot,put,tell}=play,{room,girl,voice,lady}=summer,{view,views,caseUp}=summer.stage,{stage,cold,area}=late
 const did=new Set(),win=id=>{if(!did.has(id)){did.add(id);audio.discovery(did.size===6&&done.has('kvet'));changed()}}
 const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 // He kneels or stands with both hands at two points of his own frame.
 const held={},busyHands=(right,left,{kneel=0,bow=0,phase=0,join=0,rest=1}={})=>Object.assign(held,{prayer:true,heading:player.root.rotation.y,phase,glance:0,kneel,floor:0,place:1,release:1,lean:0,sign:99,join,bow,hands:[right,left],rest,wrists:null,fingers:null,case:null,instrument:null})

 // ---- A: Líza stands still only while somebody sings to her.
 const liza=goat(scene),home=[6.35,-10.3,-PI/2],seat=[6.57,-9.78,PI],pail=new T.Group(),milk=new T.Mesh(new T.CircleGeometry(.125,28).rotateX(-PI/2),new T.MeshStandardMaterial({color:0xfaf6ea,roughness:.4})),jet=new T.Mesh(new T.CylinderGeometry(.0035,.002,1,6),new T.MeshStandardMaterial({color:0xffffff,roughness:.4}))
 {
  const k=masonry()
  k.turned('wood',0xb08a58,0,0,0,[[.105,.01],[.11,0],[.14,.24],[.128,.24],[.1,.02],[0,.02]],20);for(const [y,r] of [[.05,.1175],[.19,.1355]])k.put('stone',new T.TorusGeometry(r,.0045,6,28).rotateX(PI/2).translate(0,y,0),0x55504a)
  k.put('stone',new T.TorusGeometry(.135,.004,6,20,PI).rotateY(.5).rotateX(1.2).translate(0,.23,0),0x55504a);k.build(pail);pail.add(milk);pail.scale.y=.8;scene.add(pail,jet);pail.visible=jet.visible=false
 }
 const rhythm=steering(touch,'milking','Dojení kozy',['Levá ruka','Pravá ruka'],'<p role="status"></p><div class="meter"><i></i></div>',i=>{pressed=i}),told=rhythm.ui.querySelector('p'),meter=rhythm.ui.querySelector('.meter i'),sides=[...rhythm.ui.querySelectorAll('button')]
 // Three accents per phrase. Follow the actual playback head through pauses.
 const beats=phrases.flatMap(line=>[line[0][2],line[2][2],line.at(-1)[2]])
 const enough=18,period=7.95
 let streams=0,turn=0,pressed=-1,idle=0,squeeze=[0,0],voiceOf=null,sung=0,singing=false,won=false,bitten=0
 let beat=0,stumble=0,full=0,impact=1,side=0
 // What he tells her before the first stream: once the left, once the right, and we
 // shall sing. Without a subtitle, which would cover the buttons.
 const greeting=talk([me,'',['games-sebestian',.1,3.08,3]],[me,'',['games-sebestian',3.12,5.12,.5]])
 let greets=false
 function hush(){voiceOf?.(.25);voiceOf=null;singing=false}
 function verse(){
  sung=0
  voiceOf=audio.voices?.effects.start('sing-sebestian',.05,[0,7.85],.9,1,-.1)??null
 }
 function wantSide(dt){
  let until=0
  if(singing){
   sung=voiceOf?.at()||sung+dt
   if(sung>=period){verse();beat=max(0,beat-beats.length)}
   while(beat<beats.length&&sung>beats[beat]+.27)beat++
   until=(beats[beat]??period+beats[beat-beats.length])-sung
  }
  sides.forEach((b,i)=>{
   b.classList.toggle('wanted',i===turn&&until<=.21)
   b.style.setProperty('--pulse',i===turn?1-smoothstep(abs(until),0,.38):0)
  })
  return until<=.21
 }
 // The stream ends at the moving surface. A ring spreads beneath the drops.
 const ripple=new T.Mesh(new T.RingGeometry(.9,1,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xbda991,transparent:true,depthWrite:false}))
 const drops=new T.InstancedMesh(new T.SphereGeometry(.003,6,4),milk.material,7),drop=new T.Object3D()
 drops.frustumCulled=false;pail.add(ripple,drops)
 function pour(dt){
  impact+=dt
  full=damp(full,streams/enough,12,dt)
  milk.visible=streams>0
  milk.position.y=.025+.184*full;milk.scale.setScalar(.81+.19*full)
  const q=sin(PI*squeeze[side]),top=.269-.022*q,bottom=.8*milk.position.y,z=side?.036:-.036
  jet.visible=q>0
  jet.position.set(home[0]+.214,(bottom+top)/2,home[1]+z);jet.scale.set(q,top-bottom,q)
  ripple.visible=impact<.54;drops.visible=impact<.28
  if(ripple.visible){
   ripple.position.set(-.026,milk.position.y+.002,z)
   ripple.scale.setScalar(.006+.102*impact);ripple.material.opacity=.67*(1-impact/.54)
  }
  if(drops.visible){
   for(let i=0;i<drops.count;i++){
    const f=clamp((impact-.012*i)/.2,0,1),r=.045*f
    drop.position.set(-.026+r*cos(2.4*i),milk.position.y+(.05+.01*(i%3))*4*f*(1-f),z+r*sin(2.4*i))
    drop.scale.setScalar(sin(PI*f));drop.updateMatrix();drops.setMatrixAt(i,drop.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
  }
 }
 const speakTo=text=>{if(told.textContent!==text)told.textContent=text}
 const milking=t=>{
  // Each hand around its teat under the belly, the left one takes the far one.
  // It closes and draws down a little with every stream.
  const action=busyHands(...teats.hands,{kneel:1,phase:3.12,bow:.42})
  for(const i of [0,1]){
   const q=sin(PI*min(1,squeeze[i?0:1]))
   teat.at.set(home[0]+.214,.272-.022*q,home[1]+(i?-.036:.036));teat.along.set(i?.45:-.45,-.12,-1)
   wristTo(player.root,i,teat,teats.hands[i],teats.turns[i]);teats.fingers[i][1]=.72+.28*q
  }
  return Object.assign(action,{wrists:teats.turns,fingers:teats.fingers})
 }
 const teats={hands:[[0,0,0],[0,0,0]],turns:[new T.Quaternion(),new T.Quaternion()],fingers:[[0,1],[0,1]]},teat={at:new V(),along:new V(),index:new V(0,1,0),spot:spotOn.fist}
 // The dog knows her horns and keeps his distance.
 const dogAside=()=>{const d=summer.d;d.x=3.0;d.z=-11.1;d.yaw=PI/2}
 const atGoat=()=>{
  const far=max(1,.93/cam.aspect)
  shot([home[0]-1.28*far,.34+.21*far,home[1]+.63*far],[home[0]+.08,.56,home[1]+.12],0,1)
 }
 function settleGoat(){liza.stand(...home);liza.watch(null);liza.nibble(0)}
 // By the shed from the first spring day, not only once she has been milked.
 settleGoat()
 // Nobody walks through her: x and z of her middle, then how long and wide she is.
 const body=[home[0]-.09,0,home[1],1.16,1,.4],solid=on=>{const i=obstacles.indexOf(body);if(on&&i<0)obstacles.push(body);if(!on&&i>=0)obstacles.splice(i,1)}
 scenes.liza=[
  {end:.5,cut:'out',view:()=>shot([4.6,1.5,-7.9],[home[0],.7,home[1]],.1*play.time,1.2),finish(){
   caseUp();player.root.userData.booksPacked=false;put(...seat);dogAside();settleGoat();pail.visible=true;pail.position.set(seat[0]+.02,0,seat[1]-.52);streams=turn=idle=full=stumble=0;impact=1;squeeze.fill(0);pressed=-1;won=false;milk.visible=false}},
  {end:Infinity,cut:'in',mouse:true,get skip(){return play.time>14?'Nechat Lízu být':''},pose:milking,singing:name=>name===me&&singing,live:()=>greets&&!singing?greeting.lines.findLast(([t])=>play.time-.9>=t&&play.time-.9<greeting.end):undefined,view:atGoat,
   begin(){greets=true;rhythm.show(true);speakTo('Střídej ruce podle světla a zpívej Líze.');meter.style.width='0';voice.bleat?.(.7,.3)},visible(v){rhythm.show(v);pressed=-1},
   act(dt){
    idle+=dt;stumble=max(0,stumble-dt)
    const ready=streams<enough&&wantSide(dt)
    for(let i=0;i<2;i++)squeeze[i]=max(0,squeeze[i]-dt/.34)
    if(streams<enough&&pressed>=0){
     if(pressed===turn&&ready){
      if(!singing){if(greets){greets=false;audio.voices?.stop()}singing=true;beat=0;verse()}
      beat++;side=turn;turn=1-turn;idle=impact=stumble=0;streams++;squeeze[side]=1
      voice.milk?.(.5+.5*streams/enough,side?.12:-.12)
      if(streams%3===0)liza.wag()
      if(streams===enough){
       sides.forEach(b=>{b.classList.remove('wanted');b.style.removeProperty('--pulse')})
       speakTo('Vědro je plné.')
      }else speakTo('Levá, pravá…')
      meter.style.width=100*streams/enough+'%'
     }else if(!stumble){
      stumble=.58;liza.shuffle();voice.bleat?.(.4,.25)
      speakTo(pressed===turn?'Počkej na světlo.':'Teď druhou rukou.')
     }
     pressed=-1
    }
    if(singing&&idle>2.25){hush();speakTo('Líza se ohlíží po klobouku. Zazpívej jí dál.')}
    liza.watch(singing&&!stumble?null:crownOf);liza.nibble(singing&&!stumble?.63:0)
    pour(dt)
    if(streams===enough&&impact>.4){won=true;return play.next()}
   },
   finish(){hush();rhythm.show(false);jet.visible=drops.visible=ripple.visible=false;liza.nibble(0);sides.forEach(b=>b.classList.remove('wanted'))}},
  // The song is over, and so is her patience.
  // First the brim from close by, then her with a piece of it in her mouth, then
  // him with what is left. Whoever looks away for a moment still sees the gap.
  {end:3.1,cut:'in',pose:waiting,begin(){hatAt();bitten=0;chewed=false;felt.bitten=false;voice.bleat?.(.6,-.2)},
   act(dt,t){
    felt.rest(.022);liza.nibble(smoothstep(t,.1,.7)*(1-smoothstep(t,2.1,2.6)),1)
    if(t>1.15&&bitten<1){bitten=1;audio.packSound('cloth')}
    if(t>1.95&&bitten<2){bitten=2;audio.packSound('cloth');liza.mouth(muzzle);felt.bitten=chewed=true;felt.piece.visible=true}
    hanging()
   },view:()=>overHat(.05*play.time)},
  {end:2.6,cut:'in',pose:waiting,begin(){chewed=felt.bitten=true;const o=liza.root;backed.splice(0,3,o.position.x+.42,o.position.z-.06,o.rotation.y+.75);liza.stand(...backed)},act(dt,t){felt.rest(.022);liza.nibble(.3,0);liza.watch(null);if(t>.9&&t-dt<=.9)voice.bleat?.(.5,.2);hanging()},view:()=>withPiece(.03*play.time)},
  {...talk([me,'Lízo! To je klobouk, ne zelí.',.5,['hat',0,3.35,-5.5]],[me,'Kráva by to nikdy neudělala. Kráva má vychování.',1.1,['joy-sebestian',0,3.8,1.3]]),begin(){liza.stand(...aside)},pose:showing,act(){liza.nibble(.45,0);hanging()},view(){felt.lift(shown,crownTo,gapTo,rims);withHat(.012*play.time)}},
  {end:.5,cut:'out',pose:showing,act(){hanging()},view(){felt.lift(shown,crownTo,gapTo,rims);withHat(.09)},finish(){felt.piece.visible=false;player.root.userData.booksPacked=true;settleGoat();liza.wag();pail.visible=won;play.land(5.0,-9.3,1.9);if(won)win('A')}}
 ]
 // The hat with the bite, which stays on it for the rest of the spring.
 const felt=eatenHat(player,scene),shown=new V(-.04,.68,.47),crownTo=new V(-.42,.42,1),gapTo=new V(.25,1,0),rims=[new V(),new V()],aside=[6.42,-9.72,-PI/2+.55],backed=[0,0,0]
 let chewed=false
 function hanging(){
  if(!felt.piece.visible)return
  liza.root.updateMatrixWorld(true);liza.mouth(muzzle);felt.piece.position.copy(muzzle);felt.piece.rotation.set(.25*sin(play.time*8),liza.root.rotation.y+.5,.2*sin(play.time*5.3),'YXZ')
 }
 function waiting(){return Object.assign(busyHands([-.2,.5,.33],[.2,.5,.33],{kneel:1,phase:3.12}),{wrists:null,fingers:null})}
 // Both hands hold the brim by its sides, thumbs in front.
 const showHands={hands:[[0,0,0],[0,0,0]],turns:[new T.Quaternion(),new T.Quaternion()],fingers:[[1,0],[1,0]]},rim={at:new V(),along:new V(),index:new V(),spot:spotOn.sheet}
 function showing(){
  const h=player.root
  for(const i of [0,1]){
   rim.at.copy(rims[i]);h.localToWorld(rim.at);rim.along.set(i?-.75:.75,.35,.35).applyQuaternion(h.quaternion);rim.index.set(0,1,-.2).applyQuaternion(h.quaternion)
   wristTo(h,i,rim,showHands.hands[i],showHands.turns[i])
  }
  return Object.assign(busyHands(...showHands.hands,{kneel:1,phase:3.12,bow:.14}),{wrists:showHands.turns,fingers:showHands.fingers})
 }
 const crownOf=new V(seat[0],1.05,seat[1]),hatSpot=new V(),muzzle=new V(),kneels=[5.15,-9.1,PI/2-.25]
 // The hat lies in front of his knees and she comes to it from the other side,
 // from the shed, because the bench by the well stands on the way from the road.
 function hatAt(){
  put(...kneels);const h=kneels[2];hatSpot.set(kneels[0]-.34*cos(h)+.54*sin(h),0,kneels[1]+.34*sin(h)+.54*cos(h))
  const yaw=h+PI+.5;liza.stand(hatSpot.x,hatSpot.z,yaw);liza.watch(null);liza.nibble(1,1);for(let i=0;i<60;i++)liza.update(.05);liza.mouth(muzzle);liza.stand(2*hatSpot.x-muzzle.x-.13*sin(yaw),2*hatSpot.z-muzzle.z-.13*cos(yaw),yaw);liza.nibble(0);for(let i=0;i<40;i++)liza.update(.05)
  pail.position.set(6.7,0,-10.75)
 }
 const wide=(most=1.5)=>min(most,max(1,.95/cam.aspect)),overHat=push=>shot([hatSpot.x+.12,.86,hatSpot.z+.92*wide()],[hatSpot.x+.1,.17,hatSpot.z+.02],push,1.2)
 const withPiece=push=>shot([hatSpot.x+.08,.95,hatSpot.z+1.22*wide()],[hatSpot.x+.3,.48,hatSpot.z],push,1.2)
 const withHat=push=>shot([kneels[0]+1.2*wide(1.12),1.28,kneels[1]+1.05*wide(1.12)],[kneels[0]+.42,.7,kneels[1]+.02],push,1.2)

 // ---- C: one, two, then three notes. The keys never change pitch or place.
 const tones=[261.63,293.66,329.63],tune=[2,1,0],whole=[2,...tune],refrain=whole.map(i=>tones[i])
 {
 const flute=document.createElement('section')
 flute.id='whistle';flute.hidden=true;flute.setAttribute('aria-label','Písnička pro čížka')
 flute.innerHTML='<p role="status"></p><nav></nav><div class="trills" aria-hidden="true"></div>'
 const status=flute.firstChild,bar=flute.querySelector('nav'),trills=flute.lastChild
 // The same colours mark the floating notes. Pitch and the number of bars also
 // distinguish the keys without colour or sound.
 const keys=['Hluboký','Střední','Vysoký'].map((name,i)=>{
  const b=document.createElement('button')
  b.dataset.pitch=i;b.setAttribute('aria-label',name+' tón, '+(i+1))
  b.innerHTML='<span aria-hidden="true">'+('<i></i>'.repeat(i+1))+'</span>'+(touch?'':'<kbd>'+(i+1)+'</kbd>')
  b.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();press(i)}}
  b.onclick=e=>{if(!e.detail)press(i)}
  bar.append(b);return b
 })
 document.body.append(flute)
 const lines={
  ends:['Takhle písnička končí. Poslouchej.',.06,2.55,2.2],
  you:['Teď ty. Zapískej to čížkovi.',2.93,5.15,1],
  his:['To byla jeho písnička, ne tvoje.',7.85,10.25,4],
  again:['Ještě jednou.',22.17,23.12,2.5],
  done:['Má to! Celý konec, a dobře.',23.34,26.35,.6],
  waits:['Tenhle ne. Čížek počká, zkus rozsvícený.',29.6,31.52,3.8],
  both:['A celé, oba dohromady!',37.56,39.52,.4]
 }
 const say=text=>{status.textContent=text}
 function speak(id){
  const [text,...clip]=lines[id],line=['siskin-lesson',...clip]
  say(text);audio.voices?.say(...line)
  return audio.voices?.length(line,1.1,.15)??1.1
 }
 let mode='',round=0,note=0,clock=0,echo=[],until=0,help=0,hint=0
 const queue=[],after=(delay,action)=>queue.push({at:clock+delay,action})
 function wish(i){
  hint=i<0?0:clock+3
  keys.forEach((b,k)=>{
   b.classList.toggle('wanted',k===i)
   if(k===i)b.setAttribute('aria-current','true')
   else b.removeAttribute('aria-current')
  })
 }
 function phase(next){
  mode=next;bar.inert=next==='listen'
  wish(next==='play'?tune[note]:-1)
 }
 function sound(i,bird=false,both=false){
  if(!bird||both)voice.whistle?.(tones[i]*2,.42)
  if(bird)room.sing(voice.repeat([tones[i]],1.1)??.6)
  const b=keys[i]
  b.animate([{transform:'scale(.92)',filter:'brightness(1.55)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:280})
  const mark=document.createElement('b')
  mark.textContent=bird?'♫':'♪';mark.dataset.pitch=i
  trills.append(mark)
  after(.95,()=>mark.remove())
 }
 function melody(notes,bird,finished,both=false){
  phase('listen')
  notes.forEach((i,n)=>after(n*.5,()=>sound(i,bird,both)))
  after(notes.length*.5+.32,finished)
 }
 function invite(){
  // Each lesson adds one note before the ending he already knows.
  note=2-round;help=0;phase('play')
  if(!round)speak('you')
  else if(round===1)speak('again')
  else say('Teď celou písničku!')
 }
 function answer(){
  phase('listen');say('Teď čížek…')
  if(round===0){
   const length=voice.chirp(1)??1.6
   room.sing(length)
   after(length+.15,()=>{round++;after(speak('his'),invite)})
  }else if(round===1){
   sound(1,true)
   after(.55,()=>{room.react('tilt');say('Ještě kousek!')})
   round++;after(1.55,invite)
  }else melody(tune,true,()=>{
   room.react('hop')
   after(speak('done'),()=>after(speak('both'),()=>melody(whole,true,()=>play.next(),true)))
  })
 }
 function press(i){
  if(flute.hidden||bar.inert||!mode)return
  audio.voices?.stop();help=0
  sound(i)
  if(mode==='free'){
   echo.push(i);until=clock+(echo.length===6?.5:.95)
   if(echo.length===6)phase('listen')
   return
  }
  if(i!==tune[note]){
   room.react('tilt');say('Zkus rozsvícený tón.');help=clock+.5;hint=0
   keys[tune[note]].animate([{scale:1.18},{scale:1}],{duration:420})
   return
  }
  if(++note<tune.length){wish(tune[note]);say(note===2?'Ano! Ještě jeden.':'Správně, pokračuj.');return}
  if(round===2)won=true
  phase('listen');say('Poslouchej…');after(.54,answer)
 }
 addEventListener('keydown',e=>{
  if(flute.hidden||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  const i=['Digit1','Digit2','Digit3'].indexOf(e.code)
  if(i>=0)press(i)
 })
 function free(){phase('free');say('Zapískej, čížek to zopakuje.')}
 function start(){
  won=false;clock=help=until=round=0;flute.hidden=false;girl.hold('rest');stage.quiet=true
  room.react('watch')
  if(did.has('C'))return free()
  phase('listen')
  after(speak('ends'),()=>melody(tune,false,invite))
 }
 function update(dt){
  clock+=dt
  if(hint&&clock>=hint){hint=0;say('Stiskni svítící tlačítko.')}
  if(help&&clock>=help){help=0;speak('waits')}
  if(until&&clock>=until){
   until=0;say('Teď čížek…');melody(echo,true,free);echo=[]
  }
  for(let i=0;i<queue.length;){
   if(queue[i].at>clock){i++;continue}
   const [event]=queue.splice(i,1);event.action()
  }
 }
 // Look between the two front willow rods, just below the hoop.
 function birdLook(){
  const [x,y,z]=room.cage,d=.32*clamp(.65/cam.aspect,1,1.4)
  stage.view([x+.014-.1*d,y+.108,z-d],[x+.014,y+.122-.12*d,z],0,1)
  cam.fov=42;cam.updateProjectionMatrix()
 }
 scenes.pisnicka=[
  {end:Infinity,mouse:true,silent:true,get skip(){return did.has('C')?'Přestat pískat':!won&&play.time>20?'Nechat čížka být':''},
   begin:start,visible(v){flute.hidden=!v},view:birdLook,act:update,
   finish(){flute.hidden=true;queue.length=0;echo=[];mode='';trills.replaceChildren();room.react('rest');audio.voices?.stop();stage.quiet=false}},
  {...talk([ve,'Dobře. Teď jsi jediný pták v našich zemích, co umí litanie.',.8,['joy-verunka',0,4.2,4.1]]),begin(){if(!won)return play.next();girl.watch(new V(room.cage[0],level+1.6,room.cage[2]))},view:birdLook,finish(){if(won)win('C');stage.settle(-1.45,.05)}}
 ]
 late.teach(()=>late.year==='podzim'&&done.has('postel')?(did.has('C')?'Zapískat si s čížkem':'Naučit čížka písničku'):'')
 }

 // ---- D: he chops the wood at dusk and tells nobody.
 // The game itself is the one of chapter III: chopping.js with woodpile.js.
 const block=[9.4,-10.7],stump=new T.Group(),stack=new T.Group();scene.add(stump,stack);yard.axe.visible=false
 const timbers=woodpile((g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;stump.add(o);return o},[null,planks],block)
 // Without the sun of chapter III the wood needs a paler tone.
 timbers.wood.color.setHex(0xffe9cc);timbers.tool.children[0].material.color.setRGB(2,1.75,1.4)
 const firewood=chopping(scene,timbers,player,audio,done=>{
  won=done;if(done)play.next();else play.begin('odlozit')
 },{at:block,turn:-PI/2,quiet:true,skin:0x8f8674,warmth:'Verunka'})
 snowed(stump)
 // Its keys stay in the game, only the sound may still be switched off.
 firewood.ui.addEventListener('keydown',e=>{if(e.code!=='KeyM')e.stopPropagation()})
 {
  const k=masonry(),[x0,x1]=[-1.5,.95],z=house.front+.24,tones=[0x7a6146,0x6b543c,0x846a4e],cuts=[0xd2ab74,0xc19a62,0xdbb986]
  for(let r=0;r<4;r++)for(let i=0;i<13-(r===3?4:0);i++){const x=x0+.1+i*.185+(r%2)*.09,h=.1+r*.155,q=.076+.014*sin(i*7+r*3),s=(i+r)%3===1?7:3,spin=i*2.1+r;k.put('wood',new T.CylinderGeometry(q,q,.36,s).rotateX(PI/2).rotateZ(spin).translate(x,h,z),tones[(i+r)%3]);k.put('stone',new T.CircleGeometry(q*.92,s).rotateZ(spin+(s===3?PI/2:0)).translate(x,h,z+.181),cuts[(i*2+r)%3])}
  for(const x of [x0-.02,x1+.02])k.box('wood',0x6f6151,x,.36,z,.05,.72,.05)
  k.build(stack);stack.visible=false
 }
 const pile=[-.27,0,house.front+.24,2.55,1,.42],stacked=on=>{stack.visible=on;const i=obstacles.indexOf(pile);if(on&&i<0)obstacles.push(pile);if(!on&&i>=0)obstacles.splice(i,1)}
 // Close to the block the dusk is lifted a little, so that the wood can be read.
 let before=null
 const lifted=(on,power=1.2)=>{const s=light.sky;if(on){before=[s.intensity,s.color.getHex(),s.groundColor.getHex()];s.intensity=power;s.color.setHex(0xcfc6d6);s.groundColor.setHex(0x8e7664)}else if(before){s.intensity=before[0];s.color.setHex(before[1]);s.groundColor.setHex(before[2]);before=null}}
 let elapsed=0
 scenes.drivi=[
  {end:.5,cut:'out',view:()=>shot([7.2,1.6,-8.3],[9.4,.7,-10.7],.05*play.time,1.2),finish(){put(9.4,-9.86,PI);player.root.userData.booksPacked=won=false}},
  {mouse:true,end:Infinity,cut:'in',offer:'Seknout',begin(){lifted(true);firewood.open()},finish(){lifted(false)},visible(v){firewood.show(v)},press(){firewood.strike()},act(dt){elapsed=dt;player.root.visible=false},view:()=>firewood.update(elapsed,cam)},
  {end:.45,cut:'in',view:()=>shot([1.75,1.35,house.front+2.3],[-.2,.95,house.front+.7],0,1.2),begin(){firewood.clear();stacked(true);put(-.1,house.front+1.2,PI-.5)}},
  {...talk([me,'Marianka má pravdu. Tohle je dar.',1.3,['joy-sebestian',3.82,7.45,2.4]]),cut:'inout',view:()=>shot([1.75,1.35,house.front+2.3],[-.2,.95,house.front+.7],.02*play.time,1.2),finish(){player.root.userData.booksPacked=true;play.land(1.5,-8.7,Math.atan2(-1.5,8.7));win('D')}}
 ]
 // She has asked what it costs and he said nothing. When he is gone, her mother
 // goes home past the wood, the last picture of the summer for whoever chopped
 // it. Nobody says a word.
 const comes=[.95,house.front+4.1],stops=[.24,house.front+.8],topLog=new V(),apron=new V(),pileAt=new V(0,.5,house.front+.3),home2=Math.atan2(stops[0]-comes[0],stops[1]-comes[1]),homeward=path(comes,stops,home2,PI+.3,.2,3.3)
 const found={end:9.6,cut:'inout',skip:'Přeskočit závěr',silent:true,begin(){lifted(true,.78);summer.load.visible=false;lady.stand(...comes,home2)},
  act(dt,t){
   player.root.visible=false
   if(t<4)return homeward(lady,t)
   // The left hand on the top log, then slowly along it.
   const f=smoothstep(t,4.6,6.2),q=smoothstep(t,4,4.7),along=.05*smoothstep(t,6.6,8.4)
   lady.work?.({hands:[apron.set(.33,.95,house.front+.55),topLog.set(.06-along,lerp(.92,.64,f),house.front+lerp(.52,.37,f))],at:pileAt,heed:.9*q,stoop:.3*f,softLook:true,only:'arms'})
  },
  view:(who,t)=>t<4?shot([-1.5,1.55,house.front+3.0],[.3,.95,house.front+.5],.02*t,1.15):shot([-1.5,1.12,house.front+1.45],[.12,.95,house.front+.62],.012*t,.9),
  finish(){lifted(false);lady.work?.(null);lady.stroll(null);summer.load.visible=true;lady.away();ended()}}
 // He leaves the block before the last log.
 scenes.odlozit=[{end:.6,cut:'in',view:()=>shot([7.2,1.6,-8.3],[9.4,.7,-10.7],.03*play.time,1.2),begin(){firewood.clear();player.root.visible=true;put(9.0,-9.7,PI)},finish(){player.root.userData.booksPacked=true;play.land(6.4,-10.1,Math.atan2(2.3,-.6))}}]

 // ---- E: the bell of Nepřejov is so far that one hears it only when it is quiet.
 const kneeling=[at.window[0]+.75,at.window[1]+1.9],toWindow=Math.atan2(at.window[0]-kneeling[0],at.window[1]-kneeling[1])
 let far2=null
 const praying=(t,end=99)=>{const f=min(1,t/1.8,max(0,end-t)/1.4),s=smoothstep(f,0,1);return Object.assign(held,{prayer:true,heading:toWindow,phase:3.12*s,glance:0,kneel:s,floor:0,place:s,release:s,lean:0,sign:99,join:s,bow:.16*s,hands:null,rest:0,case:null,instrument:null})}
 const kneels2=()=>praying(9),evening=()=>shot([kneeling[0]+2.0,1.25,kneeling[1]+1.7],[kneeling[0]-.55,1.0,kneeling[1]-.9],.012*play.time,1.2),glowing=()=>shot([kneeling[0]+.35,1.4,kneeling[1]-.35],[at.window[0],1.4,at.window[1]],.02*play.time,1.15)
 scenes.andel=[
  {end:4.4,cut:'inout',silent:true,begin(){yard.glow(.14);player.root.userData.booksPacked=false;put(...kneeling,toWindow);far2=audio.voices?.effects.start('noon-bells',1.4,[0,17],.16,1,-.55)},view:()=>shot([kneeling[0]+.9,1.6,kneeling[1]+3.1],[-9,2.6,9],0,1.1)},
  {end:2.2,cut:'in',silent:true,act(dt,t){yard.glow(lerp(.14,.36,smoothstep(t,0,2.2)))},pose:t=>praying(t),begin(){put(...kneeling,toWindow)},view:evening},
  {...talk([me,'Anděl Páně zvěstoval Panně Marii.',.7,['joy-sebestian',7.65,10.5,1.6]],[ve,'A ona počala z Ducha svatého.',.8,['joy-verunka',4.5,6.8,5.5]]),silent:true,act(dt,t){yard.glow(lerp(.36,1,smoothstep(t,1.7,4.7)))},finish(){yard.glow(1)},pose:kneels2,view:who=>who===ve?glowing():evening()},
  {end:5.4,silent:true,skip:'Vstát',pose:t=>praying(t+9,5.4+9),view:evening},
  {...talk([ve,'Ten zvon slyším třikrát za den. To je moje jediná návštěva, co chodí přesně.',1,['joy-verunka',6.88,11.95,3.4]]),silent:true,view:()=>glowing(),finish(){far2?.(1.5);far2=null;player.root.userData.booksPacked=true;play.land(...kneeling,toWindow);win('E')}}
 ]

 const feathers=()=>!did.has('F')&&late.on&&late.year==='zima'&&done.has('cetba')
 // ---- F: Fanynka sneezes. Only these eight plumes are in play.
 {
 const crowd=cold.crowd,goal=8,spot=new V(),speck=flightPlume(),bag=crowd.sack
 const group=new T.Group();scene.add(group,speck);group.position.y=level;group.visible=speck.visible=false
 const pieces=Array.from({length:goal},()=>{const m=speck.clone();group.add(m);return m})
 const panel=document.createElement('div')
 panel.id='downGame';panel.hidden=true;area.append(panel)
 panel.innerHTML='<div id="sackTarget" role="status"><span></span>'+('<i></i>'.repeat(goal))+'</div><div class="breeze"></div><div class="aim"></div><p></p>'
 const sack=panel.firstChild,gust=sack.nextSibling,aim=gust.nextSibling,tip=panel.lastChild
 let flock=[],caught=0,puffed=9,waits=0,blowing=false,elapsed=0
 let swipe=null
 function score(){
  sack.firstChild.textContent=caught+' / '+goal
  sack.setAttribute('aria-label','V pytli '+caught+' z '+goal)
  if(caught)sack.children[caught].classList.add('in')
  else for(const i of sack.querySelectorAll('i'))i.classList.remove('in')
  bag.set(caught/goal)
 }
 // Captions have their own place above the game.
 const asides=[[0,names.fanynka,'Já ne! To ten nos!',['feathers-talk',.02,2.42,-6]],[1,names.barusa,'Nechte je chvilku. Vypadá to jako sníh.',['feathers-talk',2.82,6.74,-.6]]]
 let told2=0,aside2=null,asideFor=0
 function chatter(dt){
  if(aside2){if((asideFor-=dt)<0){aside2=null;late.whisper('')}return}
  if(won&&!asides[told2])return play.next()
  const next=asides[told2];if(!next||play.time<1||caught<next[0])return
  told2++;aside2=[0,next[1],'',next[3]];late.whisper(`${next[1]}: „${next[2]}“`);asideFor=audio.voices?.length(next[3],3,.5)??3
 }
 function project(x,y,z){
  spot.set(x,level+y,z).project(cam)
  spot.x=(1+spot.x)*innerWidth/2;spot.y=(1-spot.y)*innerHeight/2
  return spot
 }
 function puff(x,y){
  if(!blowing||area.hidden)return
  let nearest=null,radius=clamp(innerHeight*.065,touch?38:29,56)
  for(const f of flock){
   if(f.blown)continue
   const p=project(f.x,f.y,f.z),d=hypot(x-p.x,y-p.y)
   if(d<radius){nearest=f;radius=d}
  }
  if(!nearest)return
  const f=nearest
  f.blown=true;f.start=elapsed;f.from=new V(f.x,f.y,f.z)
  waits=0;aim.hidden=true
  gust.style.left=x+'px';gust.style.top=y+'px'
  const dest=project(mouth[0],.55,mouth[1])
  const angle=Math.atan2(dest.y-y,dest.x-x)
  gust.style.rotate=angle+'rad'
  gust.animate([{opacity:1,transform:'translateX(-22px) scale(.5)'},{opacity:0,transform:'translateX(48px) scale(1.25)'}],{duration:480})
  if(puffed>.26){puffed=0;voice.breathe(.8)}
 }
 area.addEventListener('pointerdown',e=>{
  if(!blowing||!e.isPrimary||e.button!==0)return
  swipe=e;puff(e.clientX,e.clientY)
 })
 area.addEventListener('pointermove',e=>{
  if(!swipe||swipe.pointerId!==e.pointerId||!e.buttons)return
  const dx=e.clientX-swipe.clientX,dy=e.clientY-swipe.clientY,d=hypot(dx,dy)
  if(d<14)return
  // Sample the segment too, so a quick swipe cannot skip over a plume.
  const steps=Math.ceil(d/18)
  for(let i=1;i<=steps;i++)puff(swipe.clientX+dx*i/steps,swipe.clientY+dy*i/steps)
  swipe=e
 })
 for(const event of ['pointerup','pointercancel','pointerleave'])area.addEventListener(event,()=>{swipe=null})
 let lastAspect=0
 function around(){
  // Reframe immediately on rotation so the hit areas follow the new viewport.
  if(blowing&&lastAspect!==cam.aspect)play.melt?.steady()
  lastAspect=cam.aspect
  const tall=clamp((1-cam.aspect)*2,0,1),x=lerp(-1.5,-1.84,tall)
  const intro=play.step===scenes.peri[1]?1-smoothstep(play.time,0,2):0
  stage.view([x,1.42,1.04+.48*intro+.32*tall],[x,.89,-1.32],0,1)
  cam.fov=55;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function scatter(){
  if(flock.length)return
  for(const mesh of pieces)mesh.visible=false
  crowd.feel('air');elapsed=0;group.visible=true
  flock=pieces.map((mesh,i)=>({mesh,i,x:-1.55,y:.86,z:-1.28,blown:false}))
  voice.breathe(1);audio.voices?.effects.start('crowd-laugh',.05,[0,2.6],.35,1,-.1)
 }
 function fly(dt){
  elapsed+=dt
  const tall=clamp((1-cam.aspect)*2,0,1),cx=lerp(-1.5,-1.84,tall)
  const width=min(1.22,cam.aspect*(.72+.16*tall))
  for(let n=flock.length-1;n>=0;n--){
   const f=flock[n]
   const {mesh,i}=f,phase=i*2.4
   let size=clamp(580/innerHeight,.85,1.42)
   if(f.blown){
    // Lift over the table edge before dropping through the mouth of the sack.
    const u=min(1,(elapsed-f.start)/.88),q=smoothstep(u,0,.84)
    f.x=lerp(f.from.x,mouth[0],q)+.09*sin(2*PI*q)
    f.z=lerp(f.from.z,mouth[1],q)
    f.y=lerp(f.from.y,.48,u*u)+.34*sin(u*PI)
    size*=1-smoothstep(u,.78,1)
    if(u===1){
     mesh.visible=false;flock.splice(n,1)
     caught++;score();audio.packSound('cloth')
     if(caught===goal){won=true;blowing=false;tip.textContent='Všechna pírka jsou v pytli!'}
     continue
    }
   }else{
    // Fast initial lift, a hang at the top, then a soft updraft near the floor.
    const spread=1-(1-min(elapsed/1.53,1))**3,t=max(0,elapsed-1.6)
    const lane=i%4,high=i<4,period=8+i*.53,cycle=(t+(high?0:period*.42))%period/period
    const fall=cycle<.75?smoothstep(cycle,0,.75):1-smoothstep(cycle,.75,1)
    const drift=.058*sin(1.4*t+phase)
    f.x=lerp(-1.54,cx+width*((lane-1.5)*.51+(high?-.07:.08)+drift),spread)
    f.z=lerp(-1.32,-.56+.09*cos(t+phase),spread)
    const bottom=(lane===0||lane===1&&tall>.3)?.96:.48
    f.y=lerp(.86,lerp(1.56+.06*cos(phase+t),bottom,fall),spread)
   }
   mesh.visible=true;mesh.position.set(f.x,f.y,f.z)
   mesh.rotation.set(.28*sin(phase+elapsed*2),.42*cos(phase+elapsed),phase+.64*sin(elapsed*1.6+phase)+(f.blown?4*(elapsed-f.start):0))
   mesh.scale.setScalar(size)
  }
 }
 function guide(){
  tip.hidden=!won&&play.time>25
  const p=project(mouth[0],.28,mouth[1])
  sack.style.left=clamp(p.x,85,innerWidth-85)+'px';sack.style.top=min(innerHeight-72,p.y)+'px'
  const next=(waits>=3||elapsed<3&&!caught&&!flock.some(f=>f.blown))&&flock.find(f=>!f.blown)
  aim.hidden=!next
  if(next){
   project(next.x,next.y,next.z);aim.style.left=spot.x+'px';aim.style.top=spot.y+'px'
  }
 }
 const face=crowd.all.havelka.root.getObjectByName('head'),nose=new V()
 // The head is already unique to Havelka. Keep a rest pose for each
 // affected vertex so the expression cannot leak into the next scene.
 const reaction=[]
 const {position:skin,color:pigment}=face.geometry.attributes
 function prepareFace(){
  if(reaction.length)return
  for(let i=0;i<skin.count;i++){
   const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i)
   const eye=abs(abs(x)-.031)<.008&&abs(y-1.665)<.006&&z>.091&&z<.101&&(pigment.getX(i)<.13||pigment.getY(i)>.75)
   const tip=smoothstep(z,.116,.145)*(1-smoothstep(abs(y-1.648),.008,.026))
   if(eye||tip)reaction.push({i,x,y,z,eye,tip})
  }
 }
 function expression(look,twitch){
  for(const {i,x,y,z,eye,tip} of reaction){
   if(eye)skin.setXYZ(i,x-Math.sign(x)*look*.004,y-.0011*look,z+.0017*look)
   else skin.setXYZ(i,x,y+tip*twitch,z)
  }
  skin.needsUpdate=true
 }
 function onNose(t){
  const u=smoothstep(t,0,2.2),wave=1-u
  const twitch=.003*sin((t-2.2)*21)*Math.exp(-2.2*abs(t-2.6))
  expression(smoothstep(t,1.45,2.25)*(1-smoothstep(t,4.6,5.6)),twitch)
  face.localToWorld(nose.set(0,1.648+twitch,.147))
  speck.visible=true;speck.scale.setScalar(.52+.35*wave)
  speck.rotation.set(.32,-.24,1.29+.85*wave*sin(t*5)+.19*sin(t*12)*Math.exp(-2*abs(t-2.6)),'YXZ')
  speck.position.set(0,.075*speck.scale.y,0).applyQuaternion(speck.quaternion).add(nose)
  speck.position.x-=.68*wave;speck.position.z+=.18*wave+.062*sin(t*6)*wave
  speck.position.y+=.35*wave+.075*sin(t*4)*wave
  const d=lerp(1.4,.74,u)*max(1,.64/cam.aspect)
  const target=speck.position,x=target.x+.09*u,z=target.z-.01*u
  stage.view([x-.845*d,target.y-level+.045,z+.535*d],[x,target.y-level,z],0,1)
  cam.fov=42;cam.updateProjectionMatrix()
 }
 scenes.peri=[
  {end:.5,cut:'out',view:()=>stage.sight(inside.table[0],.8,inside.table[1],.2*play.time),finish(){cold.visit();stage.quiet=true;won=false}},
  {end:3.4,cut:'in',lines:[[.4,names.fanynka,'Hep… hepčí!',['sneeze',0,2.65,-3.4]]],live(){return play.time>.4&&play.time<3.05?this.lines[0]:undefined},begin(){flock=[];caught=0;score();girl.eyes(true)},view:()=>around(),
   act(dt,t){if(t>2.35){scatter();fly(dt)}crowd.sink(smoothstep(t,2.3,2.9))},
   // Whoever skips the sneeze still finds the feathers in the air.
   finish(){scatter();crowd.sink(1)}},
  {end:Infinity,mouse:true,get skip(){return !won&&play.time>25?'Nechat peří být':''},live:()=>aside2&&asideFor>.5?aside2:undefined,
   begin(){
    blowing=true;told2=0;aside2=null;puffed=9;waits=0;late.reach(true);panel.hidden=false;aim.hidden=true
    tip.textContent=touch?'Ťukni na pírka a sfoukni je do pytle.':'Klikni na pírka a sfoukni je do pytle.'
   },visible(v){late.reach(v)},view(){around();guide()},
   act(dt){puffed+=dt;waits+=dt;fly(dt);chatter(dt)},
   finish(){blowing=false;swipe=null;panel.hidden=true;group.visible=false;late.whisper('');late.reach(false);crowd.feel('listen')}},
  // Nobody laughs aloud, the feather on his nose is enough.
  {end:3.1,begin(){prepareFace();girl.eyes(false)},view:()=>onNose(play.time)},
  {...talk([ve,'Strýčku Havelko, nehýbejte se. Vy byste uměl i létat.',1.2,['joy-verunka',12.02,16.3,3]]),view:()=>onNose(3.1+play.time)},
  {end:.5,cut:'out',view:()=>onNose(9),finish(){expression(0,0);speck.visible=false;stage.quiet=false;bag.set(0);if(won)win('F');late.visiting?cold.visit():cold.wake()}}
 ]

 // Whoever missed it hears in the spring how it was: the same game, then the
 // room is as he left it. Some down has stayed on the free end of the table for him to notice.
 const end=scenes.peri.at(-1)
 scenes.vypravet=[{end:.1,cut:'out',view(){},finish(){recall('zima')}},...scenes.peri.slice(0,-1),{...end,finish(){end.finish();recall('')}}]
 const down=new T.InstancedMesh(plume(),new T.MeshStandardMaterial({color:0xf3eee2,roughness:.95,side:T.DoubleSide}),26);down.visible=down.frustumCulled=false;scene.add(down)
 {
  const toss=dice(77),o=new T.Object3D(),[x,z]=inside.table
  for(let i=0;i<down.count;i++){
   const fallen=i>18
   if(fallen)o.position.set(x-.7+1.5*toss(),level+.012,z+.5+.5*toss());else o.position.set(x-.6+.17*(toss()+toss()-1),level+.772+.02*toss(),z+.04+.3*(toss()-.5))
   o.rotation.set(-PI/2+.5*(toss()-.5),0,toss()*6.3);o.scale.setScalar(.8+.7*toss());o.updateMatrix();down.setMatrixAt(i,o.matrix)
  }
 }
 const left=()=>last.on&&last.free&&!did.has('F')
 play.extras.push(()=>{down.visible=left()})
 spots.unshift({inside:true,near:()=>left()&&close(inside.table[0],inside.table[1]+.75,.95),prompt:()=>'Zeptat se, jak Fanynka kýchla',act(){play.begin('vypravet')}})
 late.offer('peri',{at:[inside.table[0],.86,inside.table[1]+.1],r:.3,get prompt(){return !feathers()?'':late.visiting?'Počkat, až Fanynka kýchne':'Vzpomenout si, jak Fanynka kýchla'},act(){play.begin('peri')}})

 }
 // ---- Where they wait for him.
 const dusk=()=>summer.dusk&&!summer.inside&&!late.on&&!last.on
 spots.unshift({near:()=>last.yard&&!did.has('A')&&close(6.35,-9.5,1.5),prompt:()=>'Podojit kozu Lízu',act(){play.begin('liza')}},
  {near:()=>dusk()&&!did.has('D')&&close(9.0,-10.2,1.7),prompt:()=>'Naštípat dříví',act(){play.begin('drivi')}},
  {near:()=>dusk()&&!did.has('E')&&close(at.window[0]+.4,at.window[1]+1.7,1.6),prompt:()=>'Pomodlit se Anděl Páně',act(){play.begin('andel')}})
 // The end of the song as he sings it by himself in the spring.
 let quietFor=8
 // The first time he does, Šebestián notices. Said while the player walks about.
 const noticed=[[me,'Vždyť to je naše písnička.',['siskin-spring',.12,2.25,2.5]],[ve,'Umí ji od podzimu. Jen nesnáší, když mu do ní někdo zpívá.',['siskin-spring',2.38,6.62,3.7]],[me,'Tak to mlčím.',['siskin-spring',6.82,8.97,4]]]
 let heard=false,words=[],wordIn=0
 play.extras.push((dt,t)=>{
  const out=last.on&&!summer.inside
  if(!scenes.liza.includes(play.step))felt.bitten=last.on&&(chewed||did.has('A'))
  liza.root.visible=out;solid(out);if(!out){if(pail.visible)pail.visible=false}
  else{
   if(play.step&&!scenes.liza.includes(play.step)||!play.busy){if(!play.busy&&close(6.35,-10,4.5))liza.watch(crownOf.set(pos.x,1.4,pos.z));else liza.watch(null);liza.nibble(.5+.5*sin(t*.31)>.62&&!close(6.35,-10,3)?1:0,.9)}
   liza.update(dt);crownOf.set(seat[0],1.05,seat[1])
  }
  if(did.has('D')&&!scenes.branka.includes(found))scenes.branka.push(found)
  if(!summer.inside)stacked(did.has('D')&&!late.on&&!last.on||scenes.drivi.includes(play.step)&&scenes.drivi.indexOf(play.step)>1)
  // The siskin has not forgotten it.
  if(did.has('C')&&last.on&&last.free&&!play.busy&&(quietFor-=dt)<0){quietFor=24+10*random();room.sing(voice.repeat(refrain,.9)??2);if(!heard){heard=true;words=[...noticed];wordIn=2.6}}
  if(words.length){if(play.busy||!last.on)words=[];else if((wordIn-=dt)<0&&!play.speaking){const [who,text,cut]=words.shift();tell(who,text,cut);wordIn=.1}}
 })
 return {
  did,win,restore(ids){for(const id of ids??[])if(marks.includes(id)||id==='G')did.add(id)},list:()=>[...did],
  // Each pastime with its place, for the panel.
  // The look starts at the window and the window leads on, so the panel names the table too.
  get hint(){
   if(last.on&&last.free){
    const rest=[!done.has('kvet')&&'na květ',!did.has('F')&&'na peří'].filter(Boolean)
    return rest.length?`Mrkni ${rest.join(' a ')}. Almárka počká.`:''
   }
   return !feathers()?'':late.visiting?'Na stole je zase peří. Podívej se tam. Zpátky vede album.':'Mrkni na stůl s peřím. Pak se podívej z okna, kdo to vrže sněhem.'
  },
  get rows(){return [['Podojit kozu Lízu',did.has('A'),'Jaro · dvorek'],['Květ na jeden den',done.has('kvet'),'Jaro · světnice'],['Naučit čížka písničku',did.has('C'),'Podzim'],['Naštípat dříví',did.has('D'),'Léto · dvorek'],['Pomodlit se Anděl Páně',did.has('E'),'Léto · dvorek'],['Honit peří',did.has('F'),'Zima nebo jaro'],['Obrázky v kalendáři',did.has('G'),pictures.stage<2?'Podzim':'Jaro · světnice']]}
 }
}
