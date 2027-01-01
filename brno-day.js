// The day in Brno: tasks, parts of the day, the panel „Hlasy“ and the save.
// Scenes finish a task by adding its id to `done`.
import {slot} from './save.js?slots'
import {roadman} from './tomas.js?slim'
import {articulation} from './articulation.js?lip2'
import {actionPrompt} from './action-prompt.js'
import {dock} from './hud-stack.js'
import {director,me} from './summer-scenes.js'
import {columnAt} from './brno-square.js'
import {forenoon,buyers} from './brno-forenoon.js'
import {afternoon,villages} from './brno-afternoon.js'
import {night,haystack,horses} from './brno-night.js'
import {roadPin} from './road-pin.js'
import {Vector3} from 'three'
import {films,prague,trial as hearing} from './brno-films.js'
import {joy} from './brno-joy.js'
import {finds} from './brno-finds.js'
import {facts} from './brno-history.js'
import {album,paintings} from './album.js'
import {ahead} from './pictures.js'

// needs lists the steps that unlock a task, steps those that finish it.
const tasks=[
 {text:'Dojít ke kostelu',steps:['kostel'],needs:[]},
 {text:'Nabídnout knihy',steps:buyers,needs:['kostel'],counted:true},
 {text:'Zazpívat u sochy',steps:['kvet','zpev'],needs:buyers,when:'Odpoledne'},
 {text:'Jít se strážníkem',steps:['satlava'],needs:['zpev'],when:'Odpoledne'},
 {text:'Pomodlit se s vězni',steps:['ruzenec'],needs:['satlava'],when:'Večer'},
 {text:'Číst při lampě',steps:['stiny','roch','krizky'],needs:['ruzenec'],when:'V noci'},
 {text:'Zpívat do rána',steps:['pisen','sbohem'],needs:['krizky'],when:'Před svítáním'}
]
const hints={
 kostel:'Kostel stojí uprostřed náměstí. Dveře má na druhé straně.',
 apolena:'Apolena prodává u krámků hned vedle kostela.',
 lojzik:'Pekařský učeň stojí u městské váhy.',
 anezka:'Děvče s kytkami je u kašny.',
 kvet:'Květ patří Panně Marii na sloupu.',
 zpev:'Klekni si u sochy. Lojzík čeká na odpověď.',
 satlava:'Pan strážník tě vede ke strážnici.',
 klobouk:'Anežka čeká u sloupu s kloboukem.'
}
const order=['kostel',...buyers,'kvet','zpev','satlava','ruzenec','stiny','roch','krizky','pisen','sbohem','klobouk']

// Memories of this chapter follow the family's in the album. id is the task
// after which each has been told.
const pages=[{...prague,id:'uvod'},{...villages,id:'zpev'},{...haystack,id:'ruzenec'},{...hearing,id:'zaver'}],earlier=5

export async function townDay({scene,cam,pos,player,obstacles,folk,flock,touch,audio,grove,light}){
 const {savedProgress,saveProgress,saveFinished}=slot(4)
 // ?ukol=2 starts with the first two tasks done and leaves the save alone,
 // 8 also with the hat, so only the way out of the town is left.
 const asked=new URLSearchParams(location.search).get('ukol'),trial=asked!==null
 const saved=trial?null:savedProgress(),done=new Set(),sold=new Set()
 if(trial)tasks.slice(0,Math.max(0,+asked||0)).forEach(t=>t.steps?.forEach(id=>done.add(id)))
 if(trial&&+asked>tasks.length)done.add('klobouk')
 else for(const id of saved?.done??[])if(order.includes(id))done.add(id)
 const bought={apolena:'zpevnik',lojzik:'slabikar',anezka:'pribehy'}
 for(const id of buyers)if(done.has(id))sold.add(bought[id])
 const resumed=done.size>0,has=ids=>ids.every(id=>done.has(id))

 // The memories still to come go first in the order they are told, the nearest
 // one already while the chapter loads. Then those told before, for the album.
 const told=[prague,villages,haystack,horses,hearing],toCome=told.filter((page,i)=>i?!done.has(['','zpev','ruzenec','ruzenec','zaver'][i]):!resumed)
 toCome.forEach((page,i)=>ahead(paintings(page.art),i?0:-1))
 ahead(told.flatMap(page=>paintings(page.art)),1)
 const template=await roadman(scene)
 scene.remove(template.root);articulation(template.root,false)(0)

 const $=q=>document.querySelector(q)
 const panel=$('#journey'),list=$('#tasks'),button=panel.querySelector('button'),article=$('article'),dialogue=$('#dialogue')
 const prompt=actionPrompt(article,touch)
 button.childNodes[1].textContent='Hlasy'
 list.replaceChildren(list.firstElementChild)
 const ul=list.firstElementChild;ul.setAttribute('aria-label','Hlasy')
 const rows=tasks.map(()=>{const li=document.createElement('li');li.append(document.createElement('i'),'');ul.append(li);return li})
 const pastime=document.createElement('small');pastime.innerHTML='Pro radost <span id="extraCount"></span>'
 const extra=document.createElement('ul');extra.setAttribute('aria-label','Pro radost')
 const extras=['A','B','C','D','E','F'].map(mark=>{const li=document.createElement('li');li.innerHTML='<i></i><span></span><span></span>';li.dataset.mark=mark;extra.append(li);return li})
 const clock=document.createElement('small');list.append(pastime,extra,clock)
 const expand=open=>{list.hidden=!open;button.setAttribute('aria-expanded',String(open))}
 button.onclick=()=>expand(list.hidden)
 // The case takes the place the sheet has in chapter II.
 const launch=document.createElement('button');launch.id='pledgeButton'
 launch.innerHTML='<kbd>R</kbd><span>Almárka</span> <output></output>'
 const badge=document.createElement('button');badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd><span>Album<span class="full"> vzpomínek</span></span> <output></output>'
 const docked=dock(badge,launch),keepsakes=docked?null:document.createElement('div')
 if(keepsakes){keepsakes.id='keepsakes';keepsakes.append(launch,badge);panel.append(keepsakes)}

 let running=false,bell=null
 function say(who,line){
  if(who&&dialogue.textContent!==line){dialogue.dataset.speaker=who;dialogue.textContent=line}
  dialogue.hidden=!who||!running
 }
 function hint(){
  if(bell&&bell()<14)return 'Zvoní poledne.'
  const next=order.find(id=>!done.has(id))
  return dark?.hint()??fun?.hint()??(next?hints[next]??'':'Uličkou na východě se jde do Vyškova.')
 }
 function refresh(){
  panel.hidden=$('#view').hidden=!running||scenes.busy
  document.body.classList.toggle('talking',running&&scenes.busy)
  if(!running)dialogue.hidden=$('#places').hidden=true
  article.hidden=!running
  launch.hidden=!done.has('kostel')||scenes.busy||!!dark?.inside
  launch.querySelector('output').textContent=4-sold.size+' / 4'
  $('#journey output').textContent=(dark?.voices??late?.voices??0)+'/7'
  $('#journey strong').textContent=hint()
  clock.textContent=dark?.inside?dark.name:light.name
  badge.querySelector('output').textContent=[...Array(earlier+pages.length).keys()].filter(seen).length+' / '+(earlier+pages.length)
  badge.hidden=scenes.busy
  if(search)search.book.launch.hidden=scenes.busy
  if(fun){
   const list=fun.rows
   list.forEach(([name,finished,place],i)=>{
    const [icon,label,detail]=extras[i].children
    icon.textContent=finished?'✓':extras[i].dataset.mark;label.textContent=name;detail.textContent=finished?'':place;extras[i].className=finished?'checked':''
   })
   $('#extraCount').textContent=list.filter(r=>r[1]).length+' / 6'
  }
  if(!running||scenes.busy)cards?.update(false)
  rows.forEach((row,i)=>{
   const {text,steps,needs,when}=tasks[i],finished=!!steps&&has(steps),open=!!steps&&has(needs)
   row.className=finished?'checked':open?'':'locked'
   row.setAttribute('aria-disabled',String(!open&&!finished))
   row.firstChild.textContent=finished?'✓':i+1
   const count=tasks[i].counted&&open&&!finished?` · ${steps.filter(id=>done.has(id)).length} ze ${steps.length}`:''
   row.lastChild.textContent=text+(open||finished?count:when?' · '+when:'')
  })
 }
 const seen=i=>i<earlier||done.size>0&&i===earlier||done.has(pages[i-earlier].id)
 let late=null,dark=null,ended=false,fun=null,search=null,cards=null
 function store(){if(!trial&&!ended)saveProgress({done:[...done],finds:search?.list??saved?.finds??[],joy:fun?.state??saved?.joy});refresh()}
 const scenes=director({scene,template:template.root,cam,pos,player,obstacles,audio,sheet:{sign(){}},complete(){},refresh,say})
 // With the third book given the bells ring and the sun stands over the roofs.
 let due=false
 scenes.scenes.poledne=[{end:.6,cut:'out',view:(who,t)=>scenes.shot([-26.5,3.3,1.4],[-12.5,6.6,-3],0,1.2)},
  {end:5.2,cut:'in',begin(){light.set('poledne');bell=audio.ring(0);fun.noon();refresh()},view:(who,t)=>scenes.shot([-26.5,3.3,1.4],[-12.5,6.6,-3],.01*t,1.2)}]
 const early=forenoon({play:scenes,folk,touch,audio,done,sold,has,refresh,store,noon(){due=true}})
 const sun={set:light.set,get settled(){return !due&&!scenes.busy}}
 late=afternoon({play:scenes,folk,touch,audio,light:sun,done,has,refresh,store,cast:early.cast,later:early.later})
 dark=night({play:scenes,touch,audio,light,done,has,refresh,store,early,day:late})
 const allowed=()=>running&&!scenes.busy&&!due&&!late.following
 fun=joy({play:scenes,folk,flock,touch,audio,done,dark,light:sun,allowed,refresh,store})
 search=finds({play:scenes,cell:dark.cell,done,audio,inside:()=>dark.inside,away:()=>film.away,allowed,store})
 scenes.spots.unshift(...dark.objections)
 const film=films({play:scenes,light,touch,audio,grove,done,finished(){ended=true;if(!trial)saveFinished()}})
 scenes.spots.push({near:()=>done.has('klobouk')&&scenes.close(25.3,-1.1,2.7),prompt:()=>'Vyrazit z města a ukončit kapitolu',act(){quiet?.stop(.5);quiet=null;scenes.begin('zaver')}})
 // In the morning he may play by the statue once more, only softly.
 let quiet=null
 // With the hat back on his head a pill leads to the lane out of the town.
 const places=$('#places'),wayOut=roadPin(places,'Vyškov'),gateway=new Vector3(26,3,-1.1)
 // Around the church on the side he is on, never pointing through it.
 const [northWest,north,southWest,south]=[[-8,-13.5],[4,-13],[-4.5,11],[10.5,11.5]].map(([x,z])=>new Vector3(x,2.4,z))
 let side=-1
 const bend=({x,z})=>{
  if(Math.abs(z)>1.5)side=Math.sign(z)
  if(side<0)return x>3?gateway:x>-6||z<-12&&x>-11?north:northWest
  return x>10?gateway:x>-4||z>10.2&&x>-9?south:southWest
 }
 places.classList.add('roadOnly');places.hidden=true
 function guide(){
  const leading=running&&!scenes.busy&&!story.reading&&!ended&&done.has('klobouk')&&!fun.hint()&&!scenes.close(25.3,-1.1,2.7)
  places.hidden=!leading
  if(leading)wayOut(bend(pos),cam)
 }
 scenes.spots.push({near:()=>done.has('klobouk')&&!quiet&&scenes.close(...columnAt,5.6),prompt:()=>'Zahrát potichu',act(){
  scenes.tell(me,'Dneska jen potichu. Pan strážník má po noční.',['lines-sebestian',24.1,27.45,5.7])
  quiet=audio.music(0,.16);if(quiet)setTimeout(()=>{quiet?.stop(1.5);quiet=null},14000)
 }})
 cards=facts({play:scenes,done,inside:()=>dark.inside,onclose:()=>{if(!film.card.showing)story.onclose()}})
 film.card.fact.onclick=()=>cards.epilogue()
 if(!dock(search.book.launch))launch.after(search.book.launch)
 if(saved?.finds)search.restore(saved.finds)
 fun.restore(saved?.joy)
 let family=null
 const bring=async()=>family??=(await import('./spring-home.js?album')).familyPages
 const memories=album(touch,()=>[...family,...pages],seen)
 async function openAlbum(){
  if(!allowed()&&!late.following||story.reading)return
  expand(false)
  await bring()
  if(running&&!scenes.busy)memories.show(earlier)
 }
 badge.onclick=openAlbum
 function openJournal(){if(running&&!scenes.busy&&!story.reading){expand(false);search.open()}}
 search.book.launch.onclick=openJournal
 light.set(done.has('sbohem')?'rano':done.has('satlava')?'vecer':done.has('kvet')?'odpoledne':has(buyers)?'poledne':'rano',true)
 function interact(){
  if(!running||story.reading)return
  expand(false);scenes.interact()
 }
 article.style.cssText='pointer-events:auto;cursor:pointer';article.onclick=interact
 function openCase(){
  if(!running||scenes.busy||early.shelf.open||dark.inside||!done.has('kostel'))return
  expand(false);early.shelf.look()
 }
 launch.onclick=openCase
 const story={
  resumed,interact,openCase,openAlbum,openJournal,openCard(){if(running&&!scenes.busy)cards.open()},onclose(){},
  get busy(){return scenes.busy},get reading(){return early.shelf.open||dark.reading||film.showing||search.book.visible||cards.visible||memories.open},get covered(){return film.covered},get away(){return film.away},
  // No music over his own playing, a prayer, a memory or the lonely song.
  get hush(){const s=scenes.step;return film.away||!!quiet||!!s&&(!!(s.memory||s.pray||s.silent)||scenes.scenes.zpev.includes(s)||scenes.scenes.sbohem.includes(s))},get staged(){return scenes.staged},
  // Buttons on the screen need the free mouse, he kneels in the pose of a scene.
  get mouse(){return scenes.mouse},pose:()=>scenes.prayer()??null,start:late.start,
  get indoors(){return dark.inside},lead:late.lead,passable:dark.passable,camera:dark.camera,
  turned:scenes.turned,walk:scenes.walk,leaving:early.leaving,
  toggle(){if(!scenes.busy)button.click()},
  show(on){
   // The code of the older pages comes a while after the start.
   if(on&&!running&&!family)setTimeout(()=>bring().catch(()=>{}),9000)
   running=on;scenes.show(on);refresh()
  },
  update(dt,moved,controls){
   scenes.update(dt,moved);early.update(dt,moved);late.update(dt);dark.update(dt)
   cards.update(running&&!scenes.busy);guide()
   if(due&&!scenes.busy){due=false;scenes.begin('poledne')}
   if(bell&&bell()>14){bell=null;refresh()}
   const text=scenes.prompt()
   prompt(controls.display(text?'E　·　'+text:'',false,scenes.busy,false))
  }
 }
 early.shelf.onclose=dark.roch.onclose=film.card.onclose=()=>story.onclose()
 const jailed=dark.resume()
 if(!resumed)scenes.begin('uvod')
 // He has greeted the column already.
 else for(const id of ['column','stone'])scenes.remark(id,true)
 story.jailed=jailed
 refresh()
 return story
}
