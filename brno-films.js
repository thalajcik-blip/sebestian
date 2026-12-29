// The opening of chapter IV on the map and its end: Vyškov on the map and in the
// album, the evening road and the last card.
import * as T from 'three'
import {journeyMap} from './brno-map.js'
import {eveningRoad} from './brno-evening.js'
import {me} from './summer-scenes.js'
import {talk} from './brno-forenoon.js'

const {smoothstep,lerp}=T.MathUtils,{PI,min,max}=Math
const narrator='Vypravěč',first='První pán',second='Druhý pán'
const winter=[
 [0,narrator,'Po Novém roce 1848 zamířil Šebestián s almárkou na zádech až do Prahy.'],
 [6.95,narrator,'Šel ke kanovníku Václavu Pešinovi. Ten vedl Dědictví svatojánské, spolek, který vydával dobré české knihy.'],
 [15.7,narrator,'Byla zima. A cesta byla dlouhá.']
]
export const prague={
 title:'Cesta do Prahy',where:'Praha · 1848',hint:'V zimě půjdeš s almárkou až do Prahy.',
 lines:[
  [0,'Ve čtrnácti jsem po té cestě vozil obilí pro vojsko. Teď jsem šel pěšky a v almárce zbývalo jen pár knížek.'],
  [8.1,'Pan kanovník Pešina mě přijal. A já mu řekl, že chci nosit knihy lidem, kteří si pro ně sami nepřijdou.'],
  [14.95,'Zpátky jsem šel pomaleji. Almárka byla plná a cesta do kopce.'],
  [20.2,'Ale tak lehko mi u srdce nebylo, co jsem byl na světě.']
 ],
 art:[[0,'winter-road','Zimní cesta s vrbami, Šebestián jde proti větru'],[1,'canon','Pokoj plný knih a starý kněz za stolem'],[2,'full-case','Otevřená almárka s novými knihami'],[3,'prague','Zimní Praha s věžemi, malá postava na mostě']]
}
const melted=[
 [0,narrator,'Třetí rok chodil od vesnice k vesnici. A kde našel kříž, tam zpíval, a lidé s ním.'],
 [7.55,narrator,'V srpnu roku 1850 došel do Brna. Den předtím byla velká mariánská slavnost.']
]
const onward=[[0,narrator,'Brněnská policie mu nakonec takové modlení na náměstí zakázala.'],[4.75,narrator,'A Šebestián? Ten šel dál. I do Vyškova.']]
// The question comes from the testimony of František Liška, the gentlemen's
// lines are ours. Two lines without words leave the room to its clock. Every
// speaker brings his own part of the recording.
const opens=3.4,questions=talk([first,'Tak vás tu máme, Kubínku. Proč to děláte? Klečíte na náměstí a zpíváte!',['trial',0,6.33,1.3]],[second,'Lidé se zastavují. Co tomu máme říct?',['trial',6.35,9.18,-.8]],[me,'No… nač tu sochu tady máte?',['trial',9.2,12.1,3.4]])
const asked=questions.lines.map(([at,...line])=>[at+opens,...line]),silence=opens+questions.end-.1,verdict=silence+4.2
const pronounced=[...asked.map(([at,who,,voice])=>[at,who,'',voice]),[verdict,narrator,'',['trial',12.12,14.2,2.2]]]
export const trial={
 title:'Nač tu sochu máte?',where:'Vyškov',hint:'Z Brna povede cesta do Vyškova.',
 lines:[
  [0,''],
  ...asked.map(([at,who,text])=>[at,text,who]),
  [silence,''],
  [verdict,'A bylo po soudu.',narrator]
 ],
 art:[[0,'vyskov-statue','Vyškovské náměstí, Šebestián klečí před sochou Panny Marie'],[1,'vyskov-hall','Radniční světnice, dva páni za dlouhým stolem'],[4,'vyskov-pen','Páni se na sebe podívají, pero zůstalo ve vzduchu'],[5,'vyskov-window','Pohled oknem radnice na sochu, lidé se u ní zastavují']]
}
// A quiet tune of our own: tone, beats and vowel.
const lonely=[[0,2,'a'],[2,1,'e'],[3,3,'a'],[2,1,'i'],[0,2,'o'],[-3,3,'u'],[0,2,'a'],[2,1,'e'],[3,2,'i'],[5,2,'a'],[3,1,'e'],[2,4,'a']]

export function films({play,light,touch,audio,done,finished}){
 const {scene,cam,pos,player,scenes,shot}=play,$=q=>document.querySelector(q)
 const map=journeyMap(audio,touch),road=eveningRoad(scene)
 const film=$('#film'),header=film.querySelector('header')
 film.querySelector('div').style.opacity=0
 header.querySelector('small').textContent='Kapitola IV　◆　Léto 1850';header.querySelector('h2').textContent='Nač tu sochu máte?'
 const title=f=>{film.hidden=f<=0;header.style.opacity=f}
 const heard=(name,length,unheard,rest)=>({voice:[name,0,length],end:audio.voices?.length([name,0,length],unheard,rest)??unheard})
 const onMap=extra=>({live:undefined,visible:v=>map.visible(v),act(dt){map.update(dt)},...extra})
 scenes.uvod=[
  onMap({lines:winter,...heard('opening-1',19.33,19.4,.7),skip:'Přeskočit vyprávění',cut:'in',begin(){map.start('zima')}}),
  onMap({end:Infinity,mouse:true,skip:'Přeskočit cestu',begin(){map.start('cesta')},live:()=>map.cue(),act(dt){map.update(dt);if(map.done)play.next()}}),
  onMap({memory:prague,...heard('memory-prague',23.64,29.2,1.4)}),
  onMap({lines:melted,...heard('opening-2',14.6,15.8,1),cut:'out',skip:'Přeskočit vyprávění',begin(){map.start('jaro')},finish(){map.hide()}}),
  {end:5.6,cut:'in',skip:'Pokračovat',begin(){play.put(26.4,-1.7,-PI/2)},view:(who,t)=>{shot([28.6-.16*t,4.6-.12*t,-1.1],[8,3.2,-1.2],0,1.25);title(smoothstep(t,.3,1.4)*(1-smoothstep(t,4.4,5.5)))},
   visible(v){film.hidden=!v},finish(){title(0)}},
  ...scenes.prichod
 ]

 // ---- The end. The evening road hides the square as the jail does.
 let hidden=[],sung=0,note=0,song=null
 let away=false,heardAt=0
 const walkTo=new T.Vector3(),keep=new Set([player.root,road.root])
 function enter(){
  hidden=scene.children.filter(o=>o.visible&&!o.isLight&&!keep.has(o));for(const o of hidden)o.visible=false
  light.set('odpoledne');light.sun.color.setHex(0xffb070);light.sun.intensity=3;light.sky.intensity=.95;light.sky.color.setHex(0xc9cdea);light.sky.groundColor.setHex(0xb08a62)
  scene.fog.color.setHex(0xe9bd92);scene.fog.density=.011;light.sun.userData.air=0;light.sun.userData.shafts=0
  light.visit(road.centre,road.seen,248,20)
  away=true;road.root.visible=true;field=audio.voices?.effects.start('evening-field',2.5);audio.outdoors(field?.2:.5);sung=note=0
 }
 function leave(){
  song?.(1.2);song=null;field?.(1.2);field=null;away=false
  road.root.visible=false;for(const o of hidden)o.visible=true
  hidden=[];light.set('rano');audio.outdoors(1);play.land(24.6,-1.2,-PI/2)
 }
 const V=a=>road.toWorld(a),wide=()=>max(1,1.15/cam.aspect)
 const see=(from,to,push=0)=>{cam.position.set(...V(from));cam.lookAt(...V(to))}
 // The same from the middle of the gate, looking into the yard.
 const yard=(from,to)=>{const at=([a,y,b])=>{const [x,z]=road.out(a,b);return [x,y,z]};see(at(from),at(to))}
 const stop=.8,path=t=>{
  // Along the road, a stop to listen, then over the footpath to the gate.
  if(t<14.4){const z=lerp(6.4,stop,min(1,t/4.7));return road.road(z)}
  // Even steps between a gentle start and end.
  const f=min(1,(t-14.4)/6.8),a=.09,k=1/(2*a*(1-a))
  return road.way(road.halt*(f<a?f*f*k:f>1-a?1-(1-f)**2*k:(f-a/2)/(1-a)))
 }
 function sing(t,dt){
  if(t<1.2)return
  // The recording, nearer with every step, or the tune sung by the game.
  song??=audio.voices?.effects.start('lonely-song',1.5,[1])
  if(song){const near=lerp(.35,1,smoothstep(t,1,15));if(Math.abs(near-heardAt)>.01)song.gain(heardAt=near);return}
  sung-=dt
  if(sung>0||t>21)return
  const [tone,beats,vowel]=lonely[note++%lonely.length],length=beats*.36
  sung=length
  audio.sing(392*2**(tone/12),vowel,length*.97,{size:1.2,side:.3,level:lerp(.12,.42,smoothstep(t,1,11))})
 }
 let ticked=0,clock=null,alone=false
 // Someone sings over the crickets.
 let field=null
 // The clock on the wall ticks under the questions and is alone in the silence.
 function chimes(t){
  if(t>opens&&t<verdict&&!clock){alone=false;clock=audio.voices?.effects.start('clock',.05);clock?.gain(.5)}
  if(!clock)return false
  if(t>silence&&!alone){alone=true;clock.gain(1)}
  if(t>=verdict){clock(.25);clock=null}
  return true
 }
 scenes.zaver=[
  {end:2.6,cut:'out',begin(){play.put(23.6,-1.1,PI/2)},view:()=>shot([20.2,1.8,.5],[25.4,1.4,-1.1],0,1.2),walk(dt,delta){const x=min(26.8,pos.x+1.25*dt);delta.set(x-pos.x,0,0);pos.x=x}},
  onMap({lines:onward,...heard('ending-1',8.43,10.2,1.4),cut:'in',skip:'Přeskočit vyprávění',begin(){map.start('vyskov')}}),
  onMap({memory:trial,end:verdict+3.8,live:()=>pronounced.findLast(([at])=>play.time>=at),begin(){ticked=0},act(dt){map.update(dt);const t=play.time;if(chimes(t))return;if(t>opens&&t<verdict&&t>ticked){ticked=Math.floor(t)+1;audio.packSound('tick')}},finish(){clock?.(.2);clock=null;map.hide()}}),
  {lines:[[5.5,me,'Slyšíš, harmoniko? Tady někdo zpívá sám.',['ending-2',0,3.75,6.3]],[9.4,me,'Tak se půjdeme zastavit.',['ending-2',3.85,5.48,-2.2]]],end:21.8,cut:'in out',skip:'Přeskočit závěr',
   live(){const t=play.time;return t>5.5&&t<9.25?this.lines[0]:t>9.4&&t<11.2?this.lines[1]:undefined},
   begin(){enter();const [x,y,z]=V(path(0));pos.set(x,y,z);player.root.rotation.y=PI},
   walk(dt,delta){const p=path(play.time);walkTo.set(...V(p));delta.set(walkTo.x-pos.x,0,walkTo.z-pos.z);pos.copy(walkTo)},
   act(dt,t){road.update(t);sing(t,dt)},
   view(who,t){
    const [x,y,z]=path(t),k=wide()
    if(t<5.3)see([-5.6-1.2*(k-1),1.55,6.6+1.4*(k-1)-.12*t],[x+.9,1.25,z-1.2])
    else if(t<11.1)see([x-1.15-.35*(k-1),1.5,z-1.75-.5*(k-1)+.02*t],[x+.12,1.42,z])
    else if(t<14.4){const f=(t-11.1)/3.3;road.cottage?yard([lerp(-1.5,-1.75,f),1.62,lerp(-6.6,-7.8,f)+1.2*(k-1)],[-2.45,1.5,-12]):yard([lerp(-.95,-.45,f),1.68,lerp(3,1.9,f)+1.6*(k-1)],[1.35+.7*min(1,k-1),1.72,-4.2])}
    else{const f=smoothstep(t,14.4,21.8);road.cottage?yard([lerp(-4.8,-1.7,f),lerp(1.7,2.3,f),lerp(11.4,6,f)+3.2*(k-1)],[lerp(-1.3,.3,f),lerp(1.35,1.7,f),lerp(3,-6,f)]):yard([lerp(-4.8,-1.9,f),lerp(1.7,2.45,f),lerp(11.4,7.6,f)+3.2*(k-1)],[lerp(-1.3,.5,f),lerp(1.35,1.75,f),lerp(3,-2.5,f)])}
   },
   finish(){leave();done.add('zaver');finished();card.open()}}
 ]
 const dialog=$('#ending')
 dialog.querySelector('small').textContent='Konec kapitoly IV　◆　Brno, 1850'
 dialog.querySelector('p').textContent='Na náměstí se přidali tři. V šatlavě všichni.'
 dialog.onkeydown=e=>e.stopPropagation()
 const fact=document.createElement('button')
 fact.className='fact';fact.textContent='Zajímavost · Postrkem domů a zpátky'
 dialog.append(fact)
 const card={onclose(){},fact,open(){dialog.showModal();document.exitPointerLock?.()}}
 dialog.onclose=()=>card.onclose()
 return {card,get showing(){return dialog.open},get covered(){return map.on},get away(){return away}}
}
