import {riderTitle,riderMemory,riderPictures,riderCard} from './spring-pond.js'
import {schoolTitle,schoolMemory,schoolPictures,schoolCard} from './spring-school.js'
import {guest,recollection,context,guestPictures} from './spring-lunch.js'
import * as T from 'three'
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
 [2,'bread','Maminka rozdává první chléb'],
 [3,'church','V neděli do Tvarožné'],
 [4,'siblings','Veronika, já a Marianka'],
 [6,'doorway','Táta se za mě modlil celý život']
]

const photo=([,name,title])=>`<img src="journal-art/family-${name}.jpg" width="1200" height="675" alt="${title}">`
function illustratedMemory(lines=memory,art=pictures){
 return lines.map(([,text],i)=>{
  const picture=art.find(([line])=>line===i)
  const figure=picture?`<figure>${photo(picture)}<figcaption>${picture[2]}</figcaption></figure>`:''
  return figure+'<p>'+text+'</p>'
 }).join('')
}
const pages=[
 [null,'Uprostřed rodné světnice je na podlaze vyšlapané místo.'],
 ['1805','Podívej se na hladinu broďáku.'],
 ['1805–1811','Po vyučování se zastav u školní tabule.'],
 ['1809','Rozhlédni se při obědě u stolu ve světnici.']
]
const family='Táta, máma a dvanáct dětí'
const card=`<h2>Kolik dětí měli Kubínkovi?</h2>
<p>Představ si dům, ve kterém se narodilo dvanáct dětí! Šebestián byl jedenáctý. Lékaři tehdy neuměli léčit mnoho nemocí, a tak hodně malých dětí nedorostlo. Z Kubínkových dětí se dospělosti dožili tři.</p>
<details><summary>Dobový kontext</summary>
<p>Rodiče Tomáš a Anna Kubínkovi hospodařili v domě č. 30. Dospělosti se dožili Šebestián a sestry Veronika a Marianna (u Jančíka Marie). Veronika se provdala do Holubic za Václava Nohela. Matka zemřela roku 1826, otec 1832.</p>
<footer>Josef Jančík, <em>Na toulkách Božích</em> (1941) · Jana Bártková, <em>Šebestián Kubínek, apoštol modlitby a dobré knihy</em> (2016)</footer></details>`

function album(touch,lunch,classVisit,pond){
 const dialog=document.createElement('dialog')
 dialog.id='familyAlbum'
 dialog.setAttribute('aria-label','Album vzpomínek')
 dialog.innerHTML=`<header><small>Album vzpomínek</small><button aria-label="Zavřít">×</button></header>
 <section></section><nav><button aria-label="Předchozí strana">←</button><span></span><button aria-label="Další strana">→</button><button>Zpět do hry</button></nav>`
 document.body.append(dialog)
 const section=dialog.querySelector('section')
 const [close,prev,next,back]=dialog.querySelectorAll('button')
 let page=0,unlocked=false,history=false
 function render(){
  const [year,hint]=pages[page],found=page===0&&unlocked||page===1&&pond.remembered||page===2&&classVisit.done||page===3&&lunch.remembered
  dialog.querySelector('nav span').textContent=(page+1)+' / '+pages.length
  section.innerHTML=(year?'<small>Blažovice · '+year+'</small>':'')+(found?
   '<div><button>'+(history?'Zpět ke vzpomínce':'Zajímavost')+'</button></div>'+
   (page===1?history?riderCard:'<h2>'+riderTitle+'</h2>'+illustratedMemory(riderMemory,riderPictures):
    page===2?history?schoolCard:'<h2>'+schoolTitle+'</h2>'+illustratedMemory(schoolMemory,schoolPictures):
    page===3?history?context:'<h2>'+guest+'</h2>'+illustratedMemory(recollection,guestPictures):
    history?card:'<h2>'+family+'</h2>'+illustratedMemory()):
   '<h2>'+(year??family)+'</h2><p>'+hint+'</p>')
  if(found)section.querySelector('button').onclick=()=>{history=!history;render()}
  section.scrollTop=0
 }
 function move(step){page=(page+step+pages.length)%pages.length;history=false;render()}
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 back.onclick=close.onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='ArrowRight')move(1)
  if(e.code==='ArrowLeft')move(-1)
  if(e.code==='KeyV'||e.code==='KeyE')dialog.close()
  if(e.code==='KeyI'&&(unlocked&&page===0||page===1&&pond.remembered||page===2&&classVisit.done||page===3&&lunch.remembered)){history=!history;render()}
 }
 return {get open(){return dialog.open},show(done,info=false,index){
  if(dialog.open)return
  unlocked=done;history=info&&done
  if(index!==undefined)page=index
  else if(history)page=0
  render()
  dialog.showModal()
  if(!touch&&document.pointerLockElement){
   const canvas=document.pointerLockElement
   document.exitPointerLock()
   dialog.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }}
}

export function home(room,pos,cam,player,touch,refresh,speak,score,isSpeaking,lunch,classVisit,pond){
 const book=album(touch,lunch,classVisit,pond)
 // Only the oven and its overhead platform reach the follow camera.
 const oven=new T.Box3(new T.Vector3(-3.5,50,-3),new T.Vector3(-1.6,53,-.59))
 const ray=new T.Ray(),hit=new T.Vector3()
 const badge=document.createElement('button')
 badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd> Album <output>0/4</output>'
 badge.hidden=true
 document.body.append(badge)
 const page=document.createElement('section')
 page.id='memoryPage'
 page.hidden=true
 page.innerHTML='<small>Album vzpomínek</small><h2>'+family+'</h2><figure>'+pictures.map(photo).join('')+'</figure><p></p><footer></footer>'
 let images=page.querySelectorAll('img'),art=pictures
 function select(title,list){
  if(art===list)return
  art=list
  page.querySelector('h2').textContent=title
  page.querySelector('figure').innerHTML=list.map(photo).join('')
  images=page.querySelectorAll('img')
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function showPicture(time,lines,endTime){
  const shots=art.map(([line])=>lines[line][0])
  const n=shots.findLastIndex(at=>at<=time)
  const start=shots[n]
  const fade=reduced.matches?1:smoothstep(time,start,start+.75)
  images.forEach((img,id)=>{
   const active=id===n
   const leaving=id===n-1&&fade<1
   img.hidden=!active&&!leaving
   if(img.hidden)return
   // Keep the lower image opaque throughout the dissolve.
   img.style.opacity=active&&n>0?fade:1
   const end=shots[id+1]??endTime
   const zoom=reduced.matches?0:.04*smoothstep(time,shots[id],end)
   img.style.transform='scale('+(1+zoom)+')'
  })
 }
 document.body.append(page)
 function showMemory(time,lines,duration){
  showPicture(time,lines,duration)
  const i=lines.findLastIndex(([at])=>at<=time)
  const caption=page.querySelector('p')
  if(caption.textContent!==lines[i][1]){
   caption.textContent=lines[i][1]
   const first=art[0][0]
   page.querySelector('footer').textContent=(i-first+1)+' / '+(lines.length-first)
  }
 }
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
  if(done){book.show(true,false,0);return}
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
  }else if(view.firstPerson){
   cam.position.copy(pos);cam.position.y+=1.61
   cam.rotation.set(pitch,yaw,0,'YXZ')
  }else{
   const high=view.overview.value
   cam.position.set(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(high?.75:2.33).add(pos)
   cam.position.x=clamp(cam.position.x,-3.18,3.18)
   cam.position.z=clamp(cam.position.z,-2.61,2.72)
   cam.position.y=high?52.8:clamp(52.18-pitch,51.45,52.74)
   ray.origin.copy(pos)
   ray.origin.y+=1.35
   ray.direction.subVectors(cam.position,ray.origin).normalize()
   if(ray.intersectBox(oven,hit)&&hit.distanceToSquared(ray.origin)<cam.position.distanceToSquared(ray.origin)){
    cam.position.copy(hit).addScaledVector(ray.direction,-.08)
   }
   cam.lookAt(pos.x-.72*Math.sin(yaw),51.04,pos.z-.72*Math.cos(yaw))
  }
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
  passable(x,z){
   return Math.abs(x)<3.05&&Math.abs(z)<2.57
    &&!(x< -1.48&&z< -.04) // Oven and hearth
    &&!(x>.98&&z< -.71) // Table
    &&!(x>.2&&z< -2.02)&&!(x>2.48&&z< -.13) // Corner benches
    &&!(x>2.3&&z>1.21) // Chest
  }}
}
