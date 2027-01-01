// Six pastimes „Pro radost“ of chapter V: the goat Líza in spring, the flower for
// one day (its game is in borkov-flower.js), the tune for the siskin in autumn,
// the wood he chops without a word and the Angelus in summer, the feathers in
// winter. All are optional and none can be lost: whoever plays badly tries again.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {steering} from './summer-steering.js'
import {masonry} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {name as ve} from './borkov-verunka.js'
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

export function pastimes({play,summer,late,last,yard,light,touch,audio,obstacles,done,changed,ended,pictures}){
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
    liza.nibble(smoothstep(t,.1,.7)*(1-smoothstep(t,2.1,2.6)),1)
    if(t>1.15&&bitten<1){bitten=1;audio.packSound('cloth')}
    if(t>1.95&&bitten<2){bitten=2;audio.packSound('cloth');liza.mouth(muzzle);felt.bitten=chewed=true;felt.piece.visible=true}
    hanging()
   },view:()=>overHat(.05*play.time)},
  {end:2.6,cut:'in',pose:waiting,begin(){chewed=felt.bitten=true;const o=liza.root;backed.splice(0,3,o.position.x+.42,o.position.z-.06,o.rotation.y+.75);liza.stand(...backed)},act(dt,t){liza.nibble(.3,0);liza.watch(null);if(t>.9&&t-dt<=.9)voice.bleat?.(.5,.2);hanging()},view:()=>withPiece(.03*play.time)},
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

 // ---- C: the end of the song for the siskin, in three rounds with a task each: he is
 // shown the three tones, then she finds the one he got wrong, and at last they take
 // turns. Nothing can be lost, a mistake only brings a hint. The braces keep its short
 // names apart from those of the other pastimes.
 {
 const tones=[261.63,293.66,329.63],tune=[2,1,0],whole=[2,2,1,0],flute=document.createElement('section'),keys=[]
 // Where he slips it is by far, so that a child hears it: how high for each of his tones.
 const slip=[196,440,440],tasks=['Předveď mu to','Kde se spletl?','Střídejte se']
 flute.id='whistle';flute.className='steering';flute.hidden=true;flute.setAttribute('aria-label','Písnička pro čížka')
 flute.innerHTML='<div><p class="count"></p><p role="status"></p><div class="tune" aria-hidden="true"></div></div><nav>'+[0,1,2].map(i=>`<button>${touch?'':`<kbd>${i+1}</kbd>`}<i></i></button>`).join('')+'<button class="again" aria-label="Přehrát znovu" hidden><span aria-hidden="true">↻</span>Znovu</button></nav>';document.body.append(flute)
 const [count,flutter]=flute.querySelectorAll('p'),row=flute.querySelector('.tune'),again=flute.querySelector('.again');keys.push(...flute.querySelectorAll('nav button:not(.again)'))
 // `mode` says what a button means now: a tone ('play', 'duet'), his first, second or
 // last tone ('pick') or nothing. `queue` holds what is still to sound.
 let mode='',clock=0,queue=[],note=0,idle=0,missed=0,slipped=[],his=0,repeat=null
 // Verunka says each task aloud, for those who cannot read yet.
 const aloud={ends:[.06,2.55,2.2],you:[2.93,5.15,1],almost:[5.42,7.65,1.8],his:[7.85,10.25,4],tries:[10.78,13.05,2.8],which:[13.58,15.38,3.9],right:[15.82,18.45,2.4],slipped:[18.97,21.76,1.3],again:[22.17,23.12,2.5],done:[23.34,26.35,.6],turns:[26.66,28.99,3.8],waits:[29.6,31.52,3.8],patient:[31.9,34.7,2.6],begins:[35.05,37.18,3.3],both:[37.56,39.52,.4]}
 for(const k in aloud)aloud[k].unshift('siskin-lesson')
 // Says a line and returns how long the tones have to wait for it.
 const speak=id=>{audio.voices?.say(...aloud[id]);return audio.voices?.length(aloud[id],.9,.15)??.9}
 // A tap ends what she is saying, and what she was just about to say.
 const silence=()=>{audio.voices?.stop();queue=queue.filter(q=>!q[2])},soon=(s,id)=>queue.push([clock+s,()=>speak(id),true])
 const say=text=>{if(flutter.textContent!==text)flutter.textContent=text},wish=i=>keys.forEach((b,k)=>b.classList.toggle('wanted',k===i))
 const after=(s,f)=>queue.push([clock+s,f]),flash=b=>{b.classList.add('held');setTimeout(()=>b.classList.remove('held'),300)}
 const blow=i=>{voice.whistle?.(tones[i]*2,.42);flash(keys[i])},chirps=(...f)=>room.sing(voice.repeat(f,1.1)??.7)
 function heights(list,labels){keys.forEach((b,i)=>{b.lastChild.style.setProperty('--up',list[i]);b.setAttribute('aria-label',labels[i]);b.classList.remove('off')})}
 function task(n){count.textContent=`${n+1} / 3  ·  ${tasks[n]}`;queue=[];wish(-1);again.hidden=true;row.replaceChildren();mode='';missed=0;flute.dataset.task=n}
 // The tune as dots, each as high as its tone. Those of the siskin are yellow.
 const dots=(list,bird=()=>false)=>row.replaceChildren(...list.map((h,i)=>{const o=document.createElement('i');o.style.setProperty('--up',h);o.className=bird(i)?'bird':'';return o}))
 const sung=i=>row.children[i]?.classList.add('on')

 // One: she hears the three tones and whistles them to him.
 function show(){
  task(0);heights([0,1,2],['Hluboký tón','Střední tón','Vysoký tón']);dots(tune);say('Takhle písnička končí. Poslouchej.')
  const s=speak('ends')
  tune.forEach((h,i)=>after(s+.55*i,()=>{blow(h);sung(i)}))
  after(s+2,()=>{mode='play';speak('you');note=idle=0;dots(tune);say('Teď ty. Zapískej to čížkovi.');wish(tune[0]);again.hidden=false;repeat=show})
 }
 // Two: he tries, and one of the three tones runs away from him. Twice, never the same.
 // `line` is what she says before it, hearing it once more needs no words.
 function listen(line){
  if(line==='tries')task(1)
  mode='';queue=[];again.hidden=true;wish(-1);heights(tune,['Jeho první tón','Jeho druhý tón','Jeho třetí tón']);keys.forEach(b=>b.classList.add('off'))
  const wrong=slipped[his],shown=missed>1
  say(his?'Zkouší to znovu. Nejdřív ty, potom on.':'Čížek to zkouší. Poslouchej oba.')
  const s=line?speak(line):.5
  tune.forEach((h,i)=>after(s+.5*i,()=>{voice.whistle?.(tones[h]*2,.4);flash(keys[i])}))
  after(s+2,()=>say('A teď čížek…'))
  tune.forEach((h,i)=>after(s+2.6+.62*i,()=>{
   chirps(i===wrong?slip[h]:tones[h]);flash(keys[i])
   // After two mistakes the dot itself jumps to where he sang it.
   if(shown&&i===wrong)keys[i].lastChild.style.setProperty('--up',h?3:-1)
  }))
  after(s+4.8,()=>{mode='pick';speak('which');idle=0;keys.forEach(b=>b.classList.remove('off'));say('Který tón zazpíval jinak?');again.hidden=false;repeat=()=>listen()})
 }
 // Three: one tone she, one tone he. First she begins, then he does.
 function turns(second){
  task(2);heights([0,1,2],['Hluboký tón','Střední tón','Vysoký tón']);his=second?0:1;note=0
  dots(whole,i=>i%2===his);say(second?'Ještě jednou. Teď začne čížek.':'Každý jeden tón. Začínáš ty.')
  after(speak(second?'begins':'turns')+.1,turn)
 }
 function turn(){
  if(note===whole.length){
   mode='';wish(-1);if(!his)return together()
   say('Ano! Umí čekat, až na něj přijde řada.');return after(speak('patient')+.2,()=>turns(true))
  }
  if(note%2===his){mode='';wish(-1);if(note)say('Teď čížek.');after(.12,()=>{chirps(tones[whole[note]]);sung(note);note++});after(.72,turn)}
  else{mode='duet';idle=0;if(his&&!note)wish(whole[0]);say(note?'Teď ty.':'Začni vysokým tónem.')}
 }
 function together(){
  say('A celé, oba dohromady!');dots(whole)
  const s=speak('both')+.1
  whole.forEach((h,i)=>after(s+.5*i,()=>{blow(h);chirps(tones[h]);sung(i)}))
  after(s+2.8,()=>{won=true;play.next()})
 }
 function press(i){
  if(flute.hidden||!mode)return
  idle=0;silence()
  if(mode==='pick'){
   flash(keys[i])
   if(i!==slipped[his]){mode='';missed++;say('Ten byl dobře. Poslouchej ještě jednou.');again.hidden=true;return after(speak('right')+.1,()=>listen())}
   mode='';again.hidden=true;missed=0;audio.packSound('card');wish(i);say('Ano, tady mu utekl. Ukážeš mu ho.');const s=speak('slipped');after(s,()=>{voice.whistle?.(tones[tune[i]]*2,.5);flash(keys[i])})
   if(++his<2)return after(s+1.6,()=>listen('again'))
   after(s+1.2,()=>{wish(-1);say('Poslouchej…')});tune.forEach((h,k)=>after(s+1.9+.5*k,()=>{chirps(tones[h]);flash(keys[k])}))
   after(s+3.8,()=>{say('Má to! Celý konec, a dobře.');after(speak('done')+.2,()=>turns(false))});return
  }
  blow(i)
  if(mode==='duet'){
   if(i!==whole[note]){wish(whole[note]);soon(.35,'waits');return say('Tenhle ne. Čížek počká, zkus rozsvícený.')}
   sung(note++);mode='';wish(-1);return after(.55,turn)
  }
  if(i!==tune[note]){note=0;dots(tune);wish(tune[0]);soon(.35,'almost');return say('Skoro. Zkus to od začátku, rozsvícený tón ti napoví.')}
  sung(note++);wish(-1)
  if(note<3)return say('Správně, pokračuj.')
  mode='';again.hidden=true;say('Teď je řada na čížkovi.')
  after(.6,()=>room.sing(voice.chirp(1)??2));after(3,()=>{say('To byla jeho písnička, ne tvoje.');const s=speak('his')
   after(s+.2,()=>{his=0;const first=random()*3|0;slipped=[first,(first+1+(random()*2|0))%3];listen('tries')})})
 }
 again.onclick=()=>{if(mode){silence();repeat()}}
 keys.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();press(i)};b.onkeydown=e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();press(i)}}})
 addEventListener('keydown',e=>{const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0&&!e.repeat)press(i)})
 // He sits a little above the middle, so that the panel stays below him.
 const birdLook=()=>stage.sight(room.cage[0],1.5,room.cage[2],.38)
 scenes.pisnicka=[
  {end:Infinity,mouse:true,silent:true,get skip(){return play.time>20?'Nechat čížka být':''},begin(){won=false;clock=0;flute.hidden=false;girl.hold('rest');stage.quiet=true;show()},visible(v){flute.hidden=!v},view:birdLook,
   act(dt){
    clock+=dt;idle+=dt
    for(const one of queue.filter(q=>q[0]<=clock))if(queue.includes(one)){queue.splice(queue.indexOf(one),1);one[1]()}
    if(idle>3&&mode==='play')wish(tune[note]);if(idle>2.5&&mode==='duet')wish(whole[note])
   },finish(){flute.hidden=true;queue=[];mode='';audio.voices?.stop();stage.quiet=false}},
  {...talk([ve,'Dobře. Teď jsi jediný pták v našich zemích, co umí litanie.',.8,['joy-verunka',0,4.2,4.1]]),begin(){if(!won)return play.next();girl.watch(new V(room.cage[0],level+1.6,room.cage[2]))},view:birdLook,finish(){if(won)win('C');stage.settle(-1.45,.05)}}
 ]
 late.teach(()=>late.year==='podzim'&&!did.has('C')&&done.has('postel')?'Naučit čížka písničku':'')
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
  {mouse:true,end:Infinity,cut:'in',silent:true,offer:'Seknout',begin(){lifted(true);firewood.open()},finish(){lifted(false)},visible(v){firewood.show(v)},press(){firewood.strike()},act(dt){elapsed=dt;player.root.visible=false},view:()=>firewood.update(elapsed,cam)},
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

 // ---- F: Fanynka sneezes and the whole heap is in the air.
 const crowd=cold.crowd,sackAt=[mouth[0],.6,mouth[1]],pointer=new T.Vector2(0,0),ray=new T.Raycaster(),spot=new V(),speck=new T.Mesh(plume(.05),new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide})),goal=8
 speck.visible=false;scene.add(speck);let flock=[],caught=0,puffed=9,waits=0,blowing=false
 const sack=document.createElement('span')
 sack.hidden=true;sack.id='sackTarget';sack.textContent='Pytel ↓';area.append(sack)
 let swipe=null
 // Three of the guests say a word while the feathers fly, each after so many in
 // the sack. One waits until the other has finished. Havelka has the last word,
 // just before a feather lands on his nose, so the game ends when he has said it. The words stand in the note
 // at the top, a subtitle would cover the sack.
 const asides=[[0,names.fanynka,'Já ne! To ten nos!',['feathers-talk',.02,2.42,-6]],[1,names.barusa,'Nechte je chvilku. Vypadá to jako sníh.',['feathers-talk',2.82,6.74,-.6]],[goal,names.havelka,'Já nic. Já jenom sedím.',['feathers-talk',7.12,10.25,3.9]]]
 let told2=0,aside2=null,asideFor=0
 function chatter(dt){
  if(aside2){if((asideFor-=dt)<0){aside2=null;caption()}return}
  if(won&&told2<2)told2=2
  if(won&&!asides[told2])return play.next()
  const next=asides[told2];if(!next||play.time<1||caught<next[0])return
  told2++;aside2=[0,next[1],'',next[3]];late.whisper(`${next[1]}: „${next[2]}“`);asideFor=audio.voices?.length(next[3],3,.5)??3
 }
 const caption=()=>aside2||late.whisper(caught?`V pytli ${caught} / ${goal}`:touch?'Ťukni na pírko nebo přejeď prstem přes peří.':'Klikni na pírko nebo táhni myší přes peří.')
 function puff(e){
  if(!blowing||area.hidden)return
  const r=area.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,cam)
  let hit=false
  for(const f of flock){
   spot.set(f.x,level+f.y,f.z);const off=ray.ray.distanceToPoint(spot)
   if(off>.24||f.blown&&hypot(f.x-sackAt[0],f.z-sackAt[2])<.26)continue
   hit=true
   const k=1-off/.5,dx=sackAt[0]-f.x,dz=sackAt[2]-f.z,d=hypot(dx,dz)||1,go=min(1.7,.75+d*.75)*k
   f.vx=dx/d*go+.12*(random()-.5);f.vz=dz/d*go+.1*(random()-.5);f.vy=f.y>1.5?.06:.42*k*(f.y<.9?1.25:.7);f.blown=1
  }
  if(hit&&puffed>.35){puffed=0;voice.breathe(.8)}
 }
 area.addEventListener('pointerdown',e=>{
  if(!blowing||!e.isPrimary)return
  swipe=e;puff(e)
 })
 area.addEventListener('pointermove',e=>{
  if(!swipe||swipe.pointerId!==e.pointerId||!e.buttons)return
  if(hypot(e.clientX-swipe.clientX,e.clientY-swipe.clientY)<24)return
  swipe=e;puff(e)
 })
 for(const event of ['pointerup','pointercancel','pointerleave'])area.addEventListener(event,()=>{swipe=null})
 const around=()=>stage.sight(-1.72,.92,-1.3,cam.aspect<.8?.5:1.15*smoothstep(play.step===scenes.peri[1]?play.time:9,0,1.8))
 function onNose(){const {position:p,rotation:{y}}=crowd.all.havelka.root;speck.position.set(p.x+.2*sin(y),p.y+1.575,p.z+.2*cos(y));speck.rotation.set(-.35+.18*sin(play.time*3),y,1.1);speck.scale.setScalar(1.25);speck.visible=true}
 function scatter(){
  if(flock.length)return
  crowd.feel('air')
  for(let i=0;i<22;i++){const f=crowd.loose(inside.table[0]+.7*(random()-.5),.86,inside.table[1]+.25*(random()-.3),.75+.6*random(),2.4);f.vx=1.0*(random()-.5);f.vz=.5*(random()-.3);flock.push(f)}
  voice.breathe(1);audio.voices?.effects.start('crowd-laugh',.05,[0,2.6],.35,1,-.1)
 }
 scenes.peri=[
  {end:.5,cut:'out',view:()=>stage.sight(inside.table[0],.8,inside.table[1],.2*play.time),finish(){cold.visit();stage.quiet=true;won=false}},
  {end:3.4,cut:'in',lines:[[.4,names.fanynka,'Hep… hepčí!',['sneeze',0,2.65,-3.4]]],live(){return play.time>.4&&play.time<3.05?this.lines[0]:undefined},begin(){flock=[];caught=0;girl.eyes(true)},view:()=>around(),
   act(dt,t){if(t>2.35)scatter();crowd.sink(smoothstep(t,2.3,2.9))},
   // Whoever skips the sneeze still finds the feathers in the air.
   finish(){scatter();crowd.sink(1)}},
  {end:Infinity,mouse:true,silent:true,get skip(){return play.time>25?'Nechat peří být':''},live:()=>aside2&&asideFor>.5?aside2:undefined,begin(){blowing=true;told2=0;aside2=null;puffed=9;waits=0;late.reach(true);caption()},visible(v){late.reach(v)},view:()=>around(),
   act(dt){
    puffed+=dt;waits+=dt;chatter(dt)
    spot.set(sackAt[0],level+sackAt[1],sackAt[2]).project(cam)
    sack.style.left=clamp(50+50*spot.x,10,90)+'%'
    sack.style.top=clamp(50-50*spot.y,14,92)+'%'
    sack.hidden=false
    for(const f of [...flock]){
     if(f.age>20)f.age-=2*PI/2.1*5
     // What drifts out of her sight comes back over the floor.
     f.x=clamp(f.x,-2.8,.9);f.z=clamp(f.z,-2.2,.4);f.vx=damp(f.vx,0,.5,dt);f.vz=damp(f.vz,0,.5,dt)
     const d=hypot(f.x-sackAt[0],f.z-sackAt[2])
     if(f.y>1.75){f.y=1.75;f.vy=min(f.vy,0)}
     if(f.blown&&d<.26){f.x=damp(f.x,sackAt[0],9,dt);f.z=damp(f.z,sackAt[2],9,dt);f.vx=f.vz=0;f.vy=-.5;if(f.y<.66){f.y=-1;f.age=99;flock.splice(flock.indexOf(f),1);caught++;waits=0;audio.packSound('cloth');caption();if(caught===goal){won=true;blowing=false;waits=-99;break}}}
    }
    if(waits>9&&!aside2){waits=0;late.whisper('V pytli '+caught+' / '+goal+' · Na stejné pírko můžeš fouknout víckrát.')}
   },finish(){blowing=false;swipe=null;sack.hidden=true;late.whisper('');late.reach(false);crowd.feel('listen')}},
  {end:2.6,singing:name=>[names.rezka,names.tonca,names.fanynka].includes(name),live:()=>undefined,begin(){girl.eyes(false);girl.laugh(true);audio.voices?.effects.start('crowd-laugh',.05,[0,2.6],.5)},act:onNose,view:()=>cold.mood(.04*play.time)},
  {...talk([ve,'Strýčku Havelko, nehýbejte se. Vy byste uměl i létat.',1.2,['joy-verunka',12.02,16.3,3]]),act:onNose,view:()=>{const h=crowd.all.havelka.root.position;stage.sight(h.x-.06,1.52,h.z,lerp(2.3,3.1,smoothstep(play.time,0,2.4)))}},
  {end:.5,cut:'out',act:onNose,view:()=>cold.mood(.1),finish(){speck.visible=false;girl.laugh(false);stage.quiet=false;if(won)win('F');late.visiting?cold.visit():cold.wake()}}
 ]
 const feathers=()=>!did.has('F')&&late.on&&late.year==='zima'&&done.has('cetba')
 late.offer('peri',{at:[inside.table[0],.86,inside.table[1]+.1],r:.3,get prompt(){return !feathers()?'':late.visiting?'Počkat, až Fanynka kýchne':'Vzpomenout si, jak Fanynka kýchla'},act(){play.begin('peri')}})

 // ---- Where they wait for him.
 const dusk=()=>summer.dusk&&!summer.inside&&!late.on&&!last.on
 spots.unshift({near:()=>last.yard&&!did.has('A')&&close(6.35,-9.5,1.5),prompt:()=>'Podojit kozu Lízu',act(){play.begin('liza')}},
  {near:()=>dusk()&&!did.has('D')&&close(9.0,-10.2,1.7),prompt:()=>'Naštípat dříví',act(){play.begin('drivi')}},
  {near:()=>dusk()&&!did.has('E')&&close(at.window[0]+.4,at.window[1]+1.7,1.6),prompt:()=>'Pomodlit se Anděl Páně',act(){play.begin('andel')}})
 // The end of the song as he sings it by himself in the spring.
 const refrain=[329.63,329.63,293.66,261.63]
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
  get hint(){return !feathers()?'':late.visiting?'Na stole je zase peří. Podívej se tam. Zpátky vede album.':'Mrkni na stůl s peřím. Pak se podívej z okna, kdo to vrže sněhem.'},
  get rows(){return [['Podojit kozu Lízu',did.has('A'),'Jaro · dvorek'],['Květ na jeden den',done.has('kvet'),'Jaro · světnice'],['Naučit čížka písničku',did.has('C'),'Podzim'],['Naštípat dříví',did.has('D'),'Léto · dvorek'],['Pomodlit se Anděl Páně',did.has('E'),'Léto · dvorek'],['Honit peří',did.has('F'),'Zima'],['Obrázky v kalendáři',did.has('G'),pictures.stage<2?'Podzim':'Jaro · světnice']]}
 }
}
