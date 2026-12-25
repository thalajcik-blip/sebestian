import {ahead} from './pictures.js'
import {riderTitle,riderMemory,riderPictures} from './spring-pond.js?levels'
import {schoolTitle,schoolMemory,schoolPictures,roseTitle,roseMemory,rosePictures} from './spring-school.js?three'
import {finishedBefore} from './save.js?slots'
import {guest,recollection,guestPictures} from './spring-lunch.js?noon'
import * as T from 'three'
import {roomCamera,roomFloor} from './spring-room.js'
import {album,memoryPage,paintings} from './album.js'
import {crossDuration} from './devotion.js?felt-low'
const {smoothstep,clamp}=T.MathUtils
const memory=[
 [0,"Tady, uprostřed světnice, klekával můj táta. Ráno i večer, na holých kolenou, a nikdy se neopřel o lavici."],
 [9.59,"Široko daleko nebyl nikdo tak pracovitý a tak zbožný jako on. Však se mu za to někteří i posmívali."],
 [17.92,"Maminka zase ráda rozdávala. První chleba z nové mouky vždycky dostali chudí."],
 [24.02,"A kdo u nás přespal přes neděli, musel s námi nejdřív do kostela v Tvarožné. Teprve potom byl oběd."],
 [31.25,"Narodil jsem se na Nový rok 1799, jako jedenácté z dvanácti dětí."],
 [38.0,"Mnoho mých sourozenců si Pán Bůh vzal k sobě ještě maličké. Dorostli jsme jen tři: Veronika, Marianka a já."],
 [47.86,"Táta se za mě modlil celý život, abych cestu nechybil. Dlouho jsem nevěděl, jak moc to budu potřebovat."]
]
const pictures=[
 [0,'prayer','Táta při modlitbě'],
 [1,'mocked','Někteří se tátovi posmívali'],
 [2,'bread','Maminka rozdává první chléb'],
 [3,'church','V neděli do Tvarožné'],
 [4,'siblings','Veronika, já a Marianka'],
 [6,'doorway','Táta se za mě modlil celý život']
]

const family='Táta, máma a dvanáct dětí'
// Also shown by chapter II, which adds its own pages behind these.
export const familyPages=[
 {title:family,hint:'Uprostřed rodné světnice je na podlaze vyšlapané místo.',lines:memory,art:pictures},
 {year:'1805',title:riderTitle,hint:'Podívej se na hladinu broďáku.',lines:riderMemory,art:riderPictures},
 {year:'1805–1811',title:schoolTitle,hint:'Po vyučování se zastav u školní tabule.',lines:schoolMemory,art:schoolPictures},
 {year:'1809',title:guest,hint:'Rozhlédni se při obědě u stolu ve světnici.',lines:recollection,art:guestPictures},
 {year:'1844',title:roseTitle,hint:'Večer se sejdete ve škole. Bude vás patnáct.',lines:roseMemory,art:rosePictures}
]

export function home(room,pos,cam,player,touch,refresh,speak,score,isSpeaking,lunch,classVisit,pond){
 const book=album(touch,()=>familyPages,i=>[done,pond.remembered,classVisit.done,lunch.remembered,classVisit.ended||finishedBefore()][i])
 ahead(familyPages.flatMap(page=>paintings(page.art)))
 const follow=roomCamera(pos,cam)
 const badge=document.createElement('button')
 badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd><span>Album<span class="full"> vzpomínek</span></span> <output>0 / 5</output>'
 const page=memoryPage(family,pictures),{select}=page,showMemory=page.show
 function showGuest(time,duration){
  select(guest,guestPictures)
  if(page.hidden){
   page.hidden=false
   document.body.classList.add('remembering')
  }
  showMemory(time,recollection,duration)
 }
 function showSchool(time,duration){
  showMemory(time,schoolMemory,duration)
 }
 let memoryEnd
 let inside=false,done=false,phase='idle',t=0,orientation=null
 const entry=()=>Math.hypot(pos.x+2.86,pos.z-3.14)<1.86
 const exit=()=>Math.hypot(pos.x,pos.z-2.85)<1.14
 const spot=()=>Math.hypot(pos.x,pos.z)<1.17
 const prompt=()=>phase==='reading'?'Přeskočit vzpomínku':phase!=='idle'?'':!inside?
  entry()?'Vstoupit do světnice':'':exit()?'Vyjít na dvůr':!lunch.carrying&&spot()?done?'Otevřít vzpomínku':'Pokleknout na tátově místě':''
 function changeRoom(){
  if(inside&&!done){speak('locked');return}
  inside=!inside
  room.visible=room.userData.shadow.visible=inside
  if(inside){
   pos.set(0,50,1.52)
   orientation=0
   player.root.position.copy(pos)
  }else{
   pos.set(-1.24,0,3.14)
   orientation=Math.PI
  }
  player.root.rotation.y=orientation+Math.PI
  refresh()
 }
 function complete(){
  score?.finish()
  done=true
  page.hidden=true
  document.body.classList.remove('remembering')
  phase='cross';t=0
  refresh()
 }
 function interact(){
  if(phase==='reading'){complete();return}
  if(phase!=='idle')return
  if(inside?exit():entry()){changeRoom();return}
  if(!inside||lunch.carrying||!spot())return
  if(done){book.show(0);return}
  phase='kneel';t=0
  refresh()
 }
 function update(dt){
  if(phase==='idle')return
  t+=dt
  if(phase==='kneel'&&t>=3.7&&!isSpeaking()){
   select(family,pictures)
   phase='reading';t=0
   memoryEnd=(score?.speak('family')??55.17)+.25
   page.hidden=false
   document.body.classList.add('remembering')
  }
  if(phase==='reading'){
   if(score)t=score.voiceTime()
   if(t>=memoryEnd)complete()
   else showMemory(t,memory,memoryEnd)
  }
  if(phase==='cross'&&t>=crossDuration+3.4){
   phase='idle'
   refresh()
   speak('return')
   return
  }
  const rising=phase==='cross',sign=rising?t:crossDuration
  const progress=phase==='kneel'?Math.min(t,3.12):rising?clamp(crossDuration+3.4-t,0,3.12):3.12
  pos.lerp(new T.Vector3(0,50,.12),Math.min(1,dt*3.5))
  return {prayer:true,heading:Math.PI,phase:progress,sign,
   kneel:smoothstep(progress,.72,1.9),place:smoothstep(progress,.89,2.14),
   release:smoothstep(progress,2.28,3.12),join:smoothstep(sign,crossDuration-.6,crossDuration),
   lean:smoothstep(progress,1.42,2.14)*(1-smoothstep(progress,2.35,3.09)),
   bow:rising?1-smoothstep(t,0,.5):smoothstep(progress,2.8,3.12)}
 }
 function camera(yaw,pitch,view){
  const shadow=room.userData.shadow
  shadow.position.set(player.root.position.x,.006,player.root.position.z)
  shadow.scale.y=phase==='idle'?1:1.9
  if(phase!=='idle'){
   const k=phase==='kneel'?smoothstep(t,0,3.7):phase==='reading'?1:1-smoothstep(t,0,2)
   cam.position.set(1.86-.36*k,51.42-.56*k,1.6-1.24*k)
   cam.lookAt(0,50.9-.32*k,-.23)
  }else follow(yaw,pitch,view)
 }
 return {prompt,interact,update,camera,book,restore(){done=true},badge,showGuest,showSchool,
  showRider(time,duration){showMemory(time,riderMemory,duration)},
  begin(){if(!inside)changeRoom()},
  setVisible(on){
   if(classVisit.playing||classVisit.showingPage)select(schoolTitle,schoolPictures)
   if(pond.looking||pond.showingPage)select(riderTitle+' · 1805',riderPictures)
   page.hidden=!on||!pond.showingPage&&phase!=='reading'&&!lunch.showingPage&&!classVisit.showingPage
   document.body.classList.toggle('remembering',!page.hidden)
  },
  get done(){return done},get inside(){return inside},get busy(){return phase!=='idle'},
  get reading(){return phase==='reading'},
  get orientation(){const angle=orientation;orientation=null;return angle},
  passable:roomFloor}
}
