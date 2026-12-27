// The Sunday of chapter II: seven tasks, the phases of the day and the sheet
// with twelve names. Scenes finish a task by calling complete(id).
import {slot} from './save.js?slots'
import {roadman} from './tomas.js?slim'
import {stable} from './horse.js'
import {articulation} from './articulation.js?lip2'
import {actionPrompt} from './action-prompt.js'
import {dock} from './hud-stack.js'
import {pledge} from './summer-pledge.js'
import {album,paintings} from './album.js'
import {ahead} from './pictures.js'
import {director} from './summer-scenes.js'
import {forenoon,carterMemory} from './summer-forenoon.js'
import {evening} from './summer-evening.js'
import {house as rooms} from './summer-house.js'
import {finds} from './summer-finds.js'
import {facts} from './summer-history.js'
import {joy} from './summer-joy.js'
import {row} from './summer-swallows.js'
import {barn} from './spring-garden.js'
import {afternoon,pipeMemory,aweMemory,wreathMemory} from './summer-afternoon.js'

const morning=['marianka'],beforeNoon=['forman','sousedka']
// needs lists the tasks that unlock this one, when is shown until then.
const tasks=[
 {id:'marianka',text:'Promluvit si s Mariankou',needs:[],hint:'Marianka plete věnec v zápraží.'},
 {id:'forman',text:'Navštívit formana',needs:morning,when:'Dopoledne',hint:'Forman Vávra stojí s vozem u studny.'},
 {id:'sousedka',text:'Vyslechnout sousedku',needs:morning,when:'Dopoledne',hint:'Sousedka sedí před svým domem na návsi.'},
 {id:'chasa',text:'Zastavit chasu',needs:beforeNoon,when:'Odpoledne',hint:'Chasa se schází u cesty do Tvarožné.'},
 {id:'deti',text:'Zpívat s dětmi u křížů',needs:['chasa'],when:'Odpoledne',hint:'Děti čekají u starého kříže u zvonice.'},
 // The first half of the next task: the cross stands and the carpenter signs.
 {id:'tesar',needs:['deti'],hint:'Tesař Hladík čeká za stodolou.'},
 {id:'kriz',text:'Postavit dubový kříž',needs:['deti'],when:'Odpoledne',hint:'Marianka má v zápraží hotový věnec.'},
 {id:'senk',text:'Zajít do šenku',needs:['kriz'],when:'Večer',hint:'Jakub sedí v šenku na návsi.'},
 // Not on the panel. Jakub signs only here, by the cross.
 {id:'vecer',needs:['senk'],hint:'Sousedé čekají u nového kříže.'}
]
const order=tasks.map(t=>t.id),whole=order.filter(id=>id!=='tesar')
const phases={RANO:'Ráno',DOPOLUDNIE:'Dopoledne',POLUDNIE:'Poledne',POPOLUDNIE:'Odpoledne',PODVECER:'Podvečer',VECER:'Večer'}
const noonBell=14.2

// The album keeps the five pages of chapter I in front of these.
const pages=[
 {...carterMemory,id:'forman'},
 {...pipeMemory,id:'chasa'},
 {...aweMemory,id:'deti'},
 {...wreathMemory,id:'kriz'}
]
const earlier=5

export async function day({scene,cam,pos,player,bench,obstacles,touch,audio,add,wood,ground,lamps,well,submit,grain}){
 const {savedProgress,saveProgress,saveFinished}=slot(2)
 const done=new Set()
 // ?ukol=4 starts with the first four tasks finished and leaves the save
 // alone. A shortcut for development and testing.
 const asked=new URLSearchParams(location.search).get('ukol'),trial=asked!==null
 const saved=trial?null:savedProgress()
 if(trial)whole.slice(0,Math.max(0,Math.min(whole.length,Number(asked)||0))).forEach(id=>done.add(id))
 else for(const id of saved?.done??[])if(order.includes(id))done.add(id)
 if(done.has('kriz'))done.add('tesar')
 const resumed=done.size>0
 const has=ids=>ids.every(id=>done.has(id))

 const [template]=await Promise.all([roadman(scene),stable()])
 scene.remove(template.root)
 articulation(template.root,false)(0)

 const $=q=>document.querySelector(q)
 const panel=$('#journey'),list=$('#tasks'),button=panel.querySelector('button'),article=$('article')
 const prompt=actionPrompt(article,touch)
 button.childNodes[1].textContent='Slib střídmosti'
 list.replaceChildren(list.firstElementChild)
 const ul=list.firstElementChild
 ul.setAttribute('aria-label','Slib střídmosti')
 const shown=tasks.filter(t=>t.text)
 const rows=shown.map(()=>{
  const li=document.createElement('li')
  li.append(document.createElement('i'),'')
  ul.append(li)
  return li
 })
 const pastime=document.createElement('small')
 pastime.innerHTML='Pro radost <span id="extraCount"></span>'
 const extra=document.createElement('ul')
 extra.setAttribute('aria-label','Pro radost')
 const extras=['A','B','C','D','E','F'].map(mark=>{
  const li=document.createElement('li')
  li.innerHTML='<i></i><span></span><span></span>'
  li.dataset.mark=mark;extra.append(li)
  return li
 })
 const clock=document.createElement('small')
 list.append(pastime,extra,clock)
 function expand(open){
  list.hidden=!open
  button.setAttribute('aria-expanded',String(open))
 }
 button.onclick=()=>expand(list.hidden)

 const sheet=pledge(touch)
 const badge=document.createElement('button')
 badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd><span>Album<span class="full"> vzpomínek</span></span> <output></output>'
 badge.onclick=()=>openAlbum()
 if(!dock(badge,sheet.launch)){
  const keepsakes=document.createElement('div')
  keepsakes.id='keepsakes'
  keepsakes.append(sheet.launch,badge)
  panel.append(keepsakes)
 }
 // A page counts as seen only once its scene exists and its task is done.
 const seen=i=>i<earlier||!!pages[i-earlier].lines&&done.has(pages[i-earlier].id)
 ahead(pages.flatMap(page=>paintings(page.art)))
 let family=null
 const book=album(touch,()=>[...family,...pages],seen)
 async function openAlbum(index){
  if(!running||scenes.busy||story.reading)return
  expand(false)
  family??=(await import('./spring-home.js?album')).familyPages
  if(running&&!scenes.busy)book.show(index)
 }
 const dialogue=$('#dialogue')
 function say(who,line){
  if(who&&dialogue.textContent!==line){dialogue.dataset.speaker=who;dialogue.textContent=line}
  dialogue.hidden=!who||!running
 }
 sheet.launch.onclick=openPledge
 let running=false,phase='',bell=null,rung=false,ended=false
 let parts=null,late=null,home=null,search=null,chores=null,cards=null
 function advance(){
  const noon=has(beforeNoon)
  const next=done.has('senk')?'VECER':done.has('kriz')?'PODVECER':
   noon?(bell&&bell()<noonBell&&!done.has('chasa')?'POLUDNIE':'POPOLUDNIE'):done.has('marianka')?'DOPOLUDNIE':'RANO'
  if(next===phase)return false
  phase=next
  return true
 }
 function refresh(){
  const [signed,total]=sheet.show(done)
  panel.hidden=$('#view').hidden=!running||scenes.busy
  document.body.classList.toggle('talking',running&&scenes.busy)
  $('#film').hidden=!running||!scenes.filming
  $('#places').hidden=true
  if(!running)dialogue.hidden=true
  badge.querySelector('output').textContent=[...Array(earlier+pages.length).keys()].filter(seen).length+' / '+(earlier+pages.length)
  article.hidden=!running
  sheet.launch.hidden=!done.has('marianka')
  $('#journey output').textContent=signed+'/'+total
  $('#journey strong').textContent=phase==='POLUDNIE'?'Zvoní poledne.':
   parts?.hint()||late?.hint()||(tasks.find(t=>!done.has(t.id)&&has(t.needs))?.hint??'Arch je plný.')
  clock.textContent=phases[phase]
  if(chores){
   const fun=chores.rows
   fun.forEach(([name,finished,place],i)=>{
    const [icon,label,detail]=extras[i].children
    icon.textContent=finished?'✓':extras[i].dataset.mark
    label.textContent=name
    detail.textContent=finished?'':place
    extras[i].className=finished?'checked':''
   })
   list.querySelector('#extraCount').textContent=fun.filter(f=>f[1]).length+' / 6'
  }
  if(!running||scenes.busy)cards?.update(false)
  rows.forEach((row,i)=>{
   const {id,text,needs,when}=shown[i],finished=done.has(id),open=has(needs)&&(id!=='chasa'||phase!=='POLUDNIE')
   row.className=finished?'checked':open?'':'locked'
   row.setAttribute('aria-disabled',String(!open&&!finished))
   row.firstChild.textContent=finished?'✓':i+1
   row.lastChild.textContent=text+(open||finished?'':' · '+(id==='kriz'&&done.has('forman')?'Forman má vůz':when))
  })
 }
 function store(){
  if(!trial&&!ended&&chores)saveProgress({done:[...done],finds:search.list,joy:chores.state,prayed:early.prayed,wreath:early.made})
  refresh()
 }
 function complete(id){
  if(done.has(id)||!has(tasks.find(t=>t.id===id).needs))return
  done.add(id)
  store()
  if(!bell&&has(beforeNoon)&&!done.has('chasa')){
   bell=audio.ring(0)
   scenes.remark('noon')
  }else if(beforeNoon.includes(id)){
   scenes.remark('sheet')
   scenes.remark('next')
  }
  advance()
  refresh()
 }
 const scenes=director({scene,template:template.root,cam,pos,player,obstacles,audio,sheet,complete,refresh,say})
 const early=forenoon({play:scenes,touch,bound(made){parts.hung.bind(made);store()},template:template.root,bench,obstacles,audio,add,wood,done,openAlbum,
  reopened:()=>story.onclose(),bell:()=>bell?.()??Infinity})
 // Finds and pastimes after the ending must not bring the old save back.
 scenes.finished=()=>{ended=true;if(!trial)saveFinished()}
 parts=afternoon({after:()=>late?.stage(),play:scenes,bench,obstacles,audio,touch,wood,done,refresh,ground,early})
 late=evening({play:scenes,house:{get room(){return home.room}},done,early,late:parts,lamps,wood,refresh})
 late.card.onclose=()=>story.onclose()
 // Rooms, finds, cards and pastimes stay out of the way of the story: none of
 // them starts while somebody follows Šebestián or his hands are full.
 const allowed=()=>parts.free&&!late.following
 home=rooms({play:scenes,scene,wood:grain,allowed:()=>allowed()&&!done.has('senk')})
 search=finds({play:scenes,house:home,horses:early.horses,done,audio,store,
  allowed:()=>allowed()&&!chores?.hauling})
 home.birds=()=>search.book.found.has(7)
 chores=joy({play:scenes,done,early,parts,house:home,swallows:row(scene),well,submit,audio,touch,refresh,store,
  evening:()=>done.has('senk')})
 // The barn lets people through to the orchard and back. A short dark moment
 // covers the way between the two gates.
 for(const [id,prompt,near,r,to] of [
  ['naHumna','Projít stodolou na humna',barn.front,1.35,[1.7,20.5,Math.PI]],
  ['naDvur','Projít stodolou na dvůr',barn.back,1.75,[0,9.7,0]]]){
  const [x,z,facing]=to
  scenes.scenes[id]=[{end:.45,cut:'out',begin(){audio.gateSound(false)}},{end:.45,cut:'in',begin(){scenes.land(x,z,facing+Math.PI)}}]
  scenes.spots.push({near:()=>allowed()&&!home.inside&&scenes.close(...near,r),prompt:()=>prompt,act:()=>scenes.begin(id)})
 }
 scenes.stored=store
 cards=facts({play:scenes,house:home,done,sisterAt:early.sisterAt,neighbourAt:early.neighbourAt,
  cast:{father:early.father,boy:early.boy,chasa:parts.cast.chasa,wagonAway:()=>early.horses.away},
  onclose:()=>{if(!late.card.showing)story.onclose()}})
 late.card.fact.onclick=()=>cards.epilogue()
 search.gate=()=>running&&!scenes.busy&&!story.reading&&(expand(false),true)
 if(!dock(search.book.launch))sheet.launch.after(search.book.launch)
 if(saved?.finds)search.restore(saved.finds)
 if(saved?.joy)chores.restore(saved.joy)
 early.prayed=!!saved?.prayed
 if(saved?.wreath)early.bind(saved.wreath)
 function interact(){
  if(!running||story.reading)return
  expand(false)
  scenes.interact()
 }
 article.style.cssText='pointer-events:auto;cursor:pointer'
 article.onclick=interact
 // Only in a trial, enter directly at the map and keep the normal return.
 let preview=asked==='1'&&new URLSearchParams(location.search).has('forman')
 if(preview){
  const visit=scenes.scenes.forman
  const index=visit.findIndex(s=>s.game)
  visit[index].game.prepare()
  scenes.scenes.forman=visit.slice(index)
 }
 const story={
  resumed,complete,interact,openPledge,openAlbum,onclose(){},
  get phase(){return phase},
  pose:delta=>scenes.prayer()??(parts.carry(delta)||chores.carry(delta)),
  turned:scenes.turned,walk:scenes.walk,get light(){return scenes.light??home.light},get lit(){return late.glowing},get shut(){return late.inside},get hush(){return scenes.hush},get elsewhere(){return scenes.elsewhere},get lively(){return scenes.lively},
  get busy(){return scenes.busy},get mouse(){return scenes.mouse},
  get indoors(){return home.inside},house:home,openJournal:()=>search.open(),openCard:()=>cards.open(),
  // Holding E turns the windlass while there is somebody to water.
  get cranking(){return running&&!home.inside&&!story.reading&&chores.cranking},
  // A staged scene has its own camera, so the player is seen even in first person.
  get staged(){return scenes.staged},
  // An open sheet, album or map stops the world and takes over the keyboard.
  get reading(){return sheet.open||book.open||scenes.reading||late.card.showing||search.book.visible||cards.visible},
  toggle(){if(!scenes.busy)button.click()},
  show(on){running=on;scenes.show(on);refresh()},
  update(dt,moved,controls){
   if(preview&&running){preview=false;scenes.begin('forman')}
   if(advance())refresh()
   scenes.update(dt,moved)
   // The evening bell gives the prayer missed at noon a second chance.
   if(!rung&&!scenes.busy&&done.has('kriz')&&!done.has('senk')){
    rung=true
    if(!early.prayed)bell=audio.ring(1.5)
   }
   cards.update(running&&!scenes.busy)
   const dusk=done.has('kriz')
   if(home.dusk.on!==dusk)home.dusk(home.dusk.on=dusk)
   const text=scenes.prompt(),crank=!text&&story.cranking?well.prompt(pos):''
   prompt(controls.display(text?'E　·　'+text:crank,false,scenes.busy,false))
  }
 }
 function openPledge(){
  if(!running||!done.has('marianka')||scenes.busy||story.reading)return
  expand(false)
  document.exitPointerLock?.()
  sheet.dialog.showModal()
 }
 sheet.dialog.onclose=()=>{if(!sheet.signing)story.onclose()}
 advance()
 if(!resumed)scenes.begin('uvod')
 refresh()
 return story
}
