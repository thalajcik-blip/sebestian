// Morning and forenoon of chapter II: Marianna weaving the wreath, the carter
// and his son by the well and the neighbour on her bench. Line times follow
// the script until the recordings arrive.
import {Vector3} from 'three'
import {villager} from './villagers.js?standing'
import {plainBench,doorstepSeat} from './bench.js?seat'
import {me} from './summer-scenes.js'
import {carterMap} from './summer-map.js'
import {pit} from './summer-road.js'
import {carterLook,carterSon,dressCarter} from './summer-carter.js'
import {team,wreath,wheelAt} from './summer-wagon.js'
import {braiding} from './summer-braid.js'
import {wreathGame} from './summer-wreath.js'

export const sis='Marianna',carter='Forman',son='Franta'
const wife='Sousedka'
const greeting=[
 [0,sis,'Tak co povídal pan kaplan? Celá Tvarožná o tom mluví.'],
 [4.05,me,'Že kořalka je mor. Bere lidem peníze, zdraví i grunty. A kdo chce, může slíbit, že ji už nevezme do úst.'],
 [12.65,sis,'A ty chceš, aby slíbili i Blažovice.'],
 [15.65,me,'Chci. Příští neděli bych je rád vzal s sebou do Tvarožné. Tak si sepíšu, kdo půjde.'],
 [21.8,sis,'Tak mě napiš první. Kořalku sice nepiju, ale ať lidi vidí, že náš dům jde napřed.'],
 [27.9,me,'Podepíšeš se?'],
 [29.1,sis,'Třemi křížky, jako se podepisoval dědeček. Psát jsem se nikdy nenaučila.']
]
const advice=[
 [0,sis,'A ještě něco. Dneska je pouť. Chasa půjde odpoledne do Tvarožné k muzice.'],
 [6.3,sis,'Nehubuj je, Šebestiáne. Pamatuj, jaký jsi byl sám.'],
 [10.5,me,'Pamatuju, Marianko. Až moc dobře.'],
 [14.05,sis,'A tenhle věnec do odpoledne dopletu. Na ten kříž, co ti Hladík vytesal.',['marianka-3',0,5.72]]
]
const errand=[
 [0,carter,'Pozdrav Pán Bůh, Šebestiáne. Neboj, v neděli nejedu. Jen se dívám, jestli kola vydrží do zítřka.'],
 [7.1,me,'A kam to zítra bude?'],
 [8.9,carter,'Do palírny pro sudy a s nimi do Brna. Platí slušně.'],
 [12.4,me,'A Franta jede s tebou?'],
 [14.8,carter,'Jede. Je mu čtrnáct, už je to chlap.']
]
const offer=[
 [0,me,'Víš, Vávro, já taky jezdil ve čtrnácti. A taky jsem chtěl být chlap. Dýmku jsem měl dřív než rozum.'],
 [7.9,carter,'A co mi tím chceš říct?'],
 [9.7,me,'Že ty sudy z palírny tvého kluka nic dobrého nenaučí. Mám pro tebe jinou fůru. Dubový kříž od tesaře, na cestu do Tvarožné.'],
 [18.73,carter,'V neděli?'],
 [19.7,me,'Postavit kříž není robota. A do Brna se vozí i obilí, nejen kořalka.'],
 [24.65,son,'Táto, já bych radši vezl něco, na co se lidi rádi dívají.'],
 [28.65,carter,'Ty jeden… Tak dobře. Kříž odvezu zadarmo. A tu kořalku… zapiš mě. I Frantu.'],
 [37.1,me,'Pán Bůh zaplať, Vávro.']
]
const sorrow=[
 [0,wife,'Šebestiáne… slyšela jsem, co se v Tvarožné slibovalo. Kdyby tak i ten můj.'],
 [6.75,me,'Jakub zase seděl v šenku?'],
 [8.85,wife,'Do bílého rána. A zase dlužíme. Bojím se, že nám jednou prodají grunt, jako jiným.'],
 [16.2,me,'Pamatujete, co jsem vám loni na jaře řekl? Že i na šenk jednou dojde.'],
 [21.75,me,'Dneska je ten den, sousedko.'],
 [24.15,wife,'Tak mě zapiš. A večer… zkus to s ním. Mě už neposlouchá.']
]
export const carterMemory={
 year:'1813',title:'Formanem ve čtrnácti',hint:'Prohlédni si kola formanova vozu u studny.',
 lines:[
  [0,'Bylo mi čtrnáct, když našeho čeledína odvedli k vojsku. Bojovalo se tenkrát až u Lipska.'],
  [6.9,'Tak jsem na jeho místo nastoupil já. S koňmi a s vozem plným obilí pro vojsko.'],
  [12.35,'Jezdili jsme do Mikulova, do Jihlavy, do Čáslavi a až do Kolína. Ve dne v noci, podzimním blátem.'],
  [20.05,'Na noc jsme stávali v zájezdních hospodách. Formani tam kouřili dýmky a pili kořalku, prý aby se zahřáli.'],
  [27.55,'A já chtěl být jako oni. Čtrnáctiletý kluk, a chtěl být chlap.']
 ],
 // The fourth value marks a painting that is still to come.
 art:[
  [0,'recruits','Čeledín odchází s regruty'],
  [1,'grain','S obilím pro vojsko'],
  [2,'gate','Vozy před městskou bránou'],
  [3,'inn','Noc v zájezdní hospodě']
 ]
}
// Said once each, when the player happens to do the right thing.
const remarks={
 here:['Tady bude dneska stát kříž. Mistr Hladík už ho má hotový.',['lines-sebestian',0,4.55]],
 morning:['Tak, s Pánem Bohem. Dneska to bude dlouhý den.',['lines-sebestian',4.6,8.2]],
 next:['Ještě tamhle zaskočím.',['lines-sebestian',8.22,9.82]],
 run:['No tak, Šebestiáne, v neděli se neběhá.',['lines-sebestian',9.83,13.1]],
 rest:['V Tvarožné už jistě ladí muziku.',['lines-sebestian',13.12,15.55]],
 sheet:['Arch se plní. Pomalu, ale plní.',['lines-sebestian',15.56,18.4]],
 noon:['Poledne. Chasa se už chystá k muzice.',['lines-sebestian',18.42,20.95]],
 half:['Přes půlku archu. Ještě kousek.',['lines-sebestian-2',22.8,25.3]]
}
export const praise=['Přes půlku archu? Vidíš, a ještě není ani večer.',['lines-marianka',4.44,8.43]]
const boyAt=[-5.5,-10.05]
const dadAt=[-2.35,-7.72,.1]
// Until somebody comes he leans on the front wheel of his wagon.
const leanAt=[-2.76,-8.1,-.2]

export function forenoon({play,touch,bound,template,bench,obstacles,audio,add,wood,done,reopened,openAlbum,bell}){
 const {scene,pos,shot,views,spots,close,tell,begin,mark}=play
 const {x,z}=bench
 Object.assign(play.remarks,remarks)
 const sister=villager(scene,template,x,true,true,{z,height:.474,table:1,wrists:true})
 obstacles.push([x+.25,0,z,.79,1.4,.88])
 const garland=wreath(sister.root)
 // It leans on her knees, tipped towards the yard, clear of the apron.
 garland.root.position.set(0,1.035,.375);garland.root.rotation.x=.46
 const marianna=play.seated(sis,sister)
 const braid=braiding(sister.root,garland)
 play.extras.push(dt=>{if(marianna.on)braid(dt)})
 // The carter can also sit on the wagon and hold the reins.
 const father=play.man(carter,carterLook,true)
 dressCarter(father.root)
 const boy=play.kid(son,false,{scale:.0119,...carterSon,vest:0x5a3a2a})
 const horses=team(scene,obstacles,new Vector3(boyAt[0]-.04,.87,boyAt[1]+.2))
 play.extras.push(horses.update)
 // In the morning Marianka greets him as he comes up the yard.
 let greeted=false
 play.extras.push(()=>{
  if(greeted||play.step||play.speaking)return
  if(done.has('marianka')){greeted=true;return}
  if(!close(x,z,4.6))return
  greeted=true;tell(sis,'Ráno, Šebestiáne.',['lines-marianka',0,1.8])
 })
 // His weight is on one leg and his hand on the wheel, or in the talk on his
 // belt. He watches the wheel, his son and the horses, and whoever comes near.
 // Anybody who moves him elsewhere gets him back with his hands free.
 const rim=new Vector3(-3.19,.888,-8.45),belt=new Vector3(),gaze=new Vector3(-1,.5,-8.4),wanted=new Vector3()
 const rested={hands:[rim,null],side:-1,ease:1,at:gaze},move=father.stand
 let resting=false,watched=0
 father.stand=(...at)=>{if(resting){resting=false;father.work(null)}return move(...at)}
 function rest(talking){
  father.stand(...(talking?dadAt:leanAt))
  if(talking){father.root.updateWorldMatrix(true,false);father.root.localToWorld(belt.set(-.215,1.0,.1))}
  rested.hands[0]=talking?belt:rim;rested.at=talking?null:gaze
  father.work(rested);resting=true
 }
 const sights=[[-1,.5,-8.4,5.5],[-5.4,1.1,-10.2,3.5],[-1,.45,-8.4,4],[-2.6,1.5,-3,4.5]],round=sights.reduce((sum,s)=>sum+s[3],0)
 play.extras.push((dt,t)=>{
  if(!resting)return
  if(!rested.at&&!play.step)rest(false)
  rested.ease=.86+.14*Math.sin(t*.42)
  if(!rested.at)return
  watched=(watched+dt)%round
  if(father.near(4.4))wanted.set(play.pos.x,1.5,play.pos.z)
  else{let f=watched,i=0;while(f>sights[i][3])f-=sights[i++][3];wanted.set(...sights[i])}
  gaze.lerp(wanted,1-Math.exp(-2.6*dt))
 })
 function home(){
  horses.well()
  rest(false)
  boy.stand(...boyAt,0)
 }
 home()
 const seat=doorstepSeat,seatX=-seat.x
 plainBench((g,m,x,y,z)=>add(g,m,seatX,y,z),wood)
 obstacles.push([seatX,0,seat.z,seat.width,seat.height,seat.depth])
 const neighbour=play.seated(wife,villager(scene,template,seatX,true,false,{z:seat.z,height:seat.height,yaw:0,
  look:{name:wife,scarf:'#7a2f35',knot:0x6b262c,hair:0x675449,vest:0x2b2f45,apron:'#d9cdb4',skirt:0x2a2733,belt:0x5c2a30}}))
 // The wreath as the player bound it. It hangs on the big cross later.
 let made=null
 const weaving=wreathGame(audio,touch,result=>{
  if(result)bind(result)
  reopened();if(play.step?.game===weaving)play.next()
 })
 function bind(result){
  made=result;garland.bind(made);bound(made)
 }
 const chart=carterMap(audio,()=>{reopened();if(play.step?.game===chart)play.next()})

 Object.assign(views,{
  marianka(who,t,first){
   if(first)shot([x+.86,1.44,z+1.85],[x+.88,1.08,z])
   else if(who===sis)shot([x+.95,1.5,z+.75],[x+.18,1.1,z])
   else shot([x+.65,1.27,z+.75],[x+1.42,1.42,z])
  },
  forman(who,t,first){
   if(first)shot([-.1,1.75,-4.9],[-2.9,1.15,-7.6],.004*t)
   else if(who===carter)shot([-1.15,1.6,-6.05],[-2.4,1.42,-7.72])
   else if(who===son)shot([-4.15,1.45,-8.05],[-5.42,1.2,-10.1])
   else shot([-1.65,1.6,-6.5],[-2.98,1.42,-6.38])
  },
  wheel(who,t){shot([-1.42,1.02,-7.12],[wheelAt[0]-.02,.6,wheelAt[2]],.03*Math.min(6,t),1.25)},
  sousedka(who,t,first){
   if(first)shot([-7.3,1.7,-13.3],[-4.95,1.05,-15.2])
   else if(who===wife)shot([-6.15,1.36,-14.2],[seatX,1.02,-15.72])
   else shot([-5.95,1.3,-15.35],[-4.5,1.42,-14.3])
  }
 })
 // The noon bell offers the prayer. Whoever misses it may still pray by the
 // belfry in the evening, before the tavern.
 let prayed=false
 const vespers=()=>done.has('kriz')&&!done.has('senk')&&close(-7,-8,2.3)
 Object.assign(play.scenes,{
  marianka:[{lines:greeting,voice:['marianka-1',0,34.05],end:34.5,view:'marianka'},mark('marianka'),{game:weaving},{lines:advice,voice:['marianka-2',0,14],end:20.1,view:'marianka'}],
  forman:[{begin(){chart.prepare();rest(true)},lines:errand,voice:['forman-1',0,17.7],end:18.2,view:'forman'},{offer:'Podívat se na kolo',end:5,view:'wheel'},
   {memory:{...carterMemory,art:carterMemory.art.slice(0,3),lines:carterMemory.lines.slice(0,3)},voice:['memory-forman',0,20.05],end:20.05},
   {game:chart},
   {memory:{...carterMemory,art:[[0,...carterMemory.art[3].slice(1)]],lines:carterMemory.lines.slice(3).map(([at,text])=>[at-20.05,text])},voice:['memory-forman',20.05,32.55],end:13.75},
   {begin:()=>rest(true),lines:offer,voice:['forman-2',0,38.85],end:39.4,view:'forman'},mark('forman')],
  sousedka:[{lines:sorrow,voice:['sousedka',0,30.3],end:30.8,view:'sousedka'},mark('sousedka')],
  // The Angelus while the noon bell rings. The camera stays with the player.
  angelus:[{pray:true,skip:'',lines:[[0,me,'Anděl Páně zvěstoval Panně Marii…',['angelus',0,3.2,3]],[3.25,me,'a ona počala z Ducha svatého.',['angelus',3.35,5.87,4.5]]],end:7,begin(){prayed=true},finish(){play.stored?.()}}]
 })
 Object.assign(play.places,{marianka:[x+1.58,z-.1,x,z],forman:[-3.1,-6.35,-2.35,-7.72],sousedka:[-4.5,-14.3,seatX,seat.z]})
 // Greetings of those he visits before Marianka.
 const morning={forman:['lines-forman',0,2.1],sousedka:['lines-sousedka',0,2.12]}
 // again() gives the text of a later greeting, or the text with its recording.
 const person=(id,first,again,near,label)=>({
  near,
  prompt:()=>done.has(id)?'Pozdravit':label,
  act(){
   if(done.has(id))tell(first,...[].concat(again()))
   else if(id!=='marianka'&&!done.has('marianka'))tell(first,'Ráno, Šebestiáne.',morning[id])
   else begin(id)
  }
 })
 spots.push(
  {near:()=>!prayed&&(bell()<14.18||vespers()),prompt:()=>'Pomodlit se · Anděl Páně',act:()=>begin('angelus')},
  {near:()=>done.has('forman')&&!horses.away&&close(wheelAt[0],wheelAt[2]+.7,1),prompt:()=>'Podívat se na kolo',act:()=>openAlbum(5)},
  person('marianka',sis,()=>done.has('tesar')?praise:['Věnec roste. Ještě pár klasů.',['lines-marianka',1.85,4.42]],()=>marianna.on&&close(x,z,2.05),'Promluvit si s Mariankou'),
  person('forman',carter,()=>['Kola vydrží. Teď už jen ten kříž.',['lines-forman',2.12,5.07]],()=>!horses.away&&father.near(2.1),'Navštívit formana'),
  person('sousedka',wife,()=>done.has('kriz')?['A večer… zkus to s ním. Mě už neposlouchá.',['sousedka',26.3,30.3]]:['Jakub spí. Až se probudí, bude zas mrzutý.',['lines-sousedka',2.35,6.53]],()=>neighbour.on&&close(seatX,seat.z,2.2),'Promluvit si se sousedkou'),
  {near:()=>!done.has('kriz')&&close(0,-15.9,1.5),prompt:()=>'Vejít do šenku',
   act:()=>tell(me,...(done.has('sousedka')?['Ještě ne. Nejdřív ať stojí kříž.',['lines-sebestian',25.6,28.3]]:['Nejdřív si poslechnu sousedku.',['lines-sebestian',23.6,25.6]]))},
  {near:()=>!done.has('tesar')&&close(pit[0]+1.4,pit[1]+.6,1.75),prompt:()=>'Vzít rýč',act:()=>tell(me,'V neděli ne. To počká do pondělka.',['lines-sebestian',20.98,23.58])}
 )
 return {father,boy,horses,home,garland,marianna,neighbour,sisterAt:[x,z],neighbourAt:[seatX,seat.z],bind,get made(){return made},get prayed(){return prayed},set prayed(v){prayed=v}}
}
