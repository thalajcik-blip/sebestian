// Chapter V, the story of Verunka: tasks, the panel „U Verunky“ and the save.
// Scenes finish a task by adding its id to `done`. The summer and the spring are
// played as Šebestián, the autumn and the winter as Verunka.
import {slot} from './save.js?slots'
import {roadman} from './tomas.js?slim'
import {articulation} from './articulation.js?lip2'
import {actionPrompt} from './action-prompt.js'
import {dock} from './hud-stack.js'
import {director} from './summer-scenes.js'
import {summer,memories} from './borkov-summer.js'
import {autumn,order as fall,extra as bookmark} from './borkov-autumn.js'
import {spring,order as thaw,extra as flower} from './borkov-spring.js'
import {invited} from './borkov-winter.js'
import {facts} from './borkov-history.js'
import {album,paintings} from './album.js'
import {ahead} from './pictures.js'
import {kennel} from './dog.js'
import {byre} from './cow.js'
import {pen} from './goat.js'
import {finds} from './borkov-finds.js'
import {pastimes,marks,timber} from './borkov-joy.js'
import {pictures as saints} from './borkov-saints.js'

// steps finish a task, guests is how many people have come to sit by her then.
const tasks=[
 {text:'Jít za zpěvem',steps:['pes','okno'],needs:[]},
 {text:'Poznat Verunku',steps:['hlas','pout'],needs:['okno']},
 {text:'Najít jí knihu',steps:['kniha','modlitba','slib','branka'],needs:['pout']},
 {text:'Putovat z postele',steps:['postel','posluchac','mapa'],needs:['branka'],when:'Podzim'},
 {text:'Krejcar ke krejcaru',steps:['zapis','ruzence','noc','rano','cteni'],needs:['mapa'],when:'Podzim'},
 {text:'Číst při peří',steps:['pozvani','beseda','cetba','mleko','slova'],needs:['cteni'],when:'Zima'},
 {text:'Vrátit se',steps:thaw,needs:['slova'],when:'Jaro'}
]
// What the player may skip over inside a task is saved as well.
const extra=[...bookmark,...flower]
const order=['pes','okno','satek','sednout','hlas','pout','kniha','dekuji','modlitba','slib','branka',...fall,...thaw]
const pages=[{...memories.satek,id:'satek'},{...memories.pout,id:'pout'},{...memories.predeni,id:'kniha'},{...memories.slova,id:'slova'}],earlier=9

export async function borkovDay({scene,cam,pos,player,obstacles,yard,season,touch,audio,light,melt}){
 const {savedProgress,saveProgress}=slot(5)
 // ?ukol=2 starts with the first two tasks done and leaves the save alone,
 // ?ukol=3 at dusk with only the talk at the gate to come.
 const asked=new URLSearchParams(location.search).get('ukol'),trial=asked!==null
 const saved=trial?null:savedProgress(),done=new Set(),told=saved?.done?.includes(order.at(-1))
 const starts=['pes','satek','kniha','branka','postel','zapis','cteni','zima','rezka','beseda','mleko','jaro','plno','kcemu','domu']
 if(trial)for(const id of order.slice(0,order.indexOf(starts[Math.min(starts.length-1,+asked||0)])))done.add(id)
 // It starts anew once it has been told to its end.
 else if(!told){
  for(const id of saved?.done??[])if(order.includes(id)||extra.includes(id))done.add(id)
  // Saves from before the promise and the evening with the lantern.
  if(done.has('branka'))done.add('slib')
  if(invited.some(id=>done.has(id)))done.add('kroky')
 }
 // The pictures of saints in the calendar. ?kalendar on a trial goes straight to them.
 const pictures=saints(touch,audio),leafing=new URLSearchParams(location.search).get('kalendar')
 const resumed=done.size>0,has=ids=>!!ids&&ids.every(id=>done.has(id))
 const [template]=await Promise.all([roadman(scene),kennel(),byre(),pen(),timber()])
 scene.remove(template.root);articulation(template.root,false)(0)

 const $=q=>document.querySelector(q)
 const panel=$('#journey'),list=$('#tasks'),button=panel.querySelector('button'),article=$('article'),dialogue=$('#dialogue')
 const prompt=actionPrompt(article,touch)
 button.childNodes[1].textContent='U Verunky'
 list.replaceChildren(list.firstElementChild)
 const ul=list.firstElementChild;ul.setAttribute('aria-label','U Verunky')
 const rows=tasks.map(()=>{const li=document.createElement('li');li.append(document.createElement('i'),'');ul.append(li);return li})
 const pastime=document.createElement('small');pastime.innerHTML='Pro radost <span id="extraCount"></span>'
 const joys=document.createElement('ul');joys.className='extras';joys.setAttribute('aria-label','Pro radost')
 const extras=[...marks,'G'].map(mark=>{const li=document.createElement('li');li.innerHTML='<i></i><span></span><span></span>';li.dataset.mark=mark;joys.append(li);return li})
 const clock=document.createElement('small');list.append(pastime,joys,clock)
 const expand=open=>{list.hidden=!open;button.setAttribute('aria-expanded',String(open))}
 button.onclick=()=>expand(list.hidden)
 const launch=document.createElement('button');launch.id='pledgeButton'
 launch.innerHTML='<kbd>R</kbd><span>Almárka</span> <output></output>'
 const badge=document.createElement('button');badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd><span>Album<span class="full"> vzpomínek</span></span> <output></output>'

 let running=false,part=null,search=null,fun=null,cards=null
 // The season the album has led back to, or nothing.
 const seasons={leto:'Léto',podzim:'Podzim',zima:'Zima'};let visiting=''
 function say(who,line){
  if(who&&dialogue.textContent!==line){dialogue.dataset.speaker=who;dialogue.textContent=line}
  dialogue.hidden=!who||!running
 }
 ahead(pages.flatMap(page=>paintings(page.art)))
 const seen=i=>i<earlier||done.has(pages[i-earlier].id)
 function refresh(){
  if(!running||scenes.busy)cards?.update(false)
  panel.hidden=!running||scenes.busy;$('#view').hidden=panel.hidden||late.on
  if(!search)return
  document.body.classList.toggle('talking',running&&scenes.busy)
  $('#places').hidden=true
  if(!running)dialogue.hidden=true
  article.hidden=!running
  launch.hidden=badge.hidden=search.book.launch.hidden=scenes.busy;launch.querySelector('span').textContent=late.on?'Kniha':'Almárka';launch.querySelector('output').hidden=late.on
  launch.querySelector('output').textContent=(done.has('kniha')?2:3)+' / 3'
  $('#journey output').textContent='Hosté '+(done.has('beseda')?7:done.has('posluchac')?2:done.has('sednout')?1:0)+'/7'
  $('#journey strong').textContent=fun.hint||(visiting?`${seasons[visiting]} se vrací. Zpátky vede album.`:part?.hint()??'')
  const pleased=fun.rows
  pleased.forEach(([name,finished,place],i)=>{
   const [icon,label,detail]=extras[i].children
   icon.textContent=finished?'✓':extras[i].dataset.mark;label.textContent=name;detail.textContent=finished?'':place;extras[i].className=finished?'checked':''
  })
  $('#extraCount').textContent=pleased.filter(r=>r[1]).length+' / '+pleased.length
  clock.textContent=late.on?late.name:part===last?last.name:light.name;if(visiting)clock.textContent=seasons[visiting]
  badge.querySelector('output').textContent=[...Array(earlier+pages.length).keys()].filter(seen).length+' / '+(earlier+pages.length)
  rows.forEach((row,i)=>{
   const {text,steps,needs,when}=tasks[i],finished=has(steps),open=!!steps&&has(needs)
   row.className=finished?'checked':open?'':'locked'
   row.setAttribute('aria-disabled',String(!open&&!finished))
   row.firstChild.textContent=finished?'✓':i+1
   row.lastChild.textContent=text+(when&&!open&&!finished?' · '+when:'')
  })
 }
 function store(){if(!trial)saveProgress({done:[...done],finds:search.list(),joy:fun.list(),saints:pictures.list()});refresh()}
 const scenes=director({scene,template:template.root,cam,pos,player,obstacles,audio,sheet:{sign(){}},complete(){},refresh,say,melt})
 const dialog=$('#ending')
 dialog.querySelector('small').textContent='Konec kapitoly V　◆　Borkov'
 dialog.querySelector('h2').textContent='S almárkou na cestách'
 dialog.querySelector('p').textContent='Nohama neušla ani krok. Slova donesla do celé vesnice.'
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onclose=()=>story.onclose()
 // Whoever has not found everything may stay by her a while longer.
 const stay=document.createElement('button');stay.id='stay';stay.textContent='Ještě zůstat u Verunky　←'
 // The same order as in the other chapters: play again, one more way, one card.
 dialog.querySelector('[onclick]').after(stay)
 stay.onclick=()=>{done.delete('domu');dialog.close();arrive(last.begin());store()}
 const arrive=place=>{if(place){const [x,z,facing,y=0]=place;scenes.land(x,z,facing);pos.y=y}}
 // The end of one part turns into the next with the next frame.
 let turning=null
 const warm=summer({play:scenes,yard,season,light,touch,audio,done,store,refresh,obstacles,ended(){turning=late}})
 for(const s of scenes.spots){const near=s.near;s.near=(...a)=>part===warm&&near(...a)}
 const late=autumn({play:scenes,summer:warm,yard:season,light,touch,audio,done,store,refresh,template:template.root,ended(){late.end();turning=last}})
 const last=spring({play:scenes,summer:warm,late,yard,season,light,touch,audio,done,store,refresh,obstacles,pictures,ended(){refresh();stay.hidden=search.list().length===8&&fun.rows.every(r=>r[1]);dialog.showModal();document.exitPointerLock?.()}})
 part=done.has('slova')?last:done.has('branka')?late:warm
 fun=pastimes({play:scenes,summer:warm,late,last,yard,light,touch,audio,obstacles,done,changed:store,pictures,ended(){turning=late},
  // Into the winter for one game and back to where he stood.
  recall(id){bound=id;arrive(change())}})
 search=finds({play:scenes,summer:warm,late,last,audio,done,changed:store,pictures})
 pictures.won=()=>fun.win('G');pictures.onclose=()=>story.onclose()
 // A trial that starts in spring has the eleven of autumn laid, ?kalendar=prosinec those before December.
 if(trial)pictures.restore(pictures.autumn.slice(0,done.has('slova')?11:leafing==='prosinec'?8:0))
 if(!trial&&!told){fun.restore(saved?.joy?.filter(id=>id!=='G'||saved.saints?.includes('sebestian')));search.restore(saved?.finds);pictures.restore(saved?.saints)}
 // In autumn she may open the calendar at once, so its pictures come before the game begins.
 pictures.fetch(part===late?-1:part===last?0:2)
 cards=facts({play:scenes,done,warm,late,dialog,onclose:()=>{if(!dialog.open)story.onclose()}})
 const notebook=search.book.launch;notebook.onclick=()=>openJournal()
 if(!dock(notebook,badge,launch)){const keepsakes=document.createElement('div');keepsakes.id='keepsakes';keepsakes.append(launch,notebook,badge);panel.append(keepsakes)}
 let family=null
 // Pages of the family and of Brno come before those of this chapter.
 const bring=async()=>family??=[...(await import('./spring-home.js?album')).familyPages,...(await import('./borkov-album.js')).town]
 const book=album(touch,()=>[...family,...pages],seen,paths)
 // ---- From the spring on one can go back to a whole season: the yard, the room,
 // the light, the people and who the player is. What has been told stays told.
 let kept=null
 function paths(){
  if(part!==last&&!visiting)return
  return [...Object.entries(seasons),['','Jaro']].map(([id,name])=>[name,()=>travel(id),id===visiting])
 }
 scenes.scenes.navrat=[{end:.1,cut:'out',view(){},finish(){arrive(change())}}]
 let bound=''
 function travel(id){if(id===visiting||scenes.busy)return;bound=id;scenes.begin('navrat')}
 function change(){
  if(!visiting){kept={place:[pos.x,pos.z,player.root.rotation.y,pos.y],yard:!warm.inside};last.pause()}
  else if(visiting==='leto')warm.rest();else late.end()
  visiting=bound
  if(visiting==='leto'){part=warm;season.season('leto');warm.room.season('leto');late.cold.bare();late.mark(false);return warm.visit()}
  if(visiting){part=late;late.visit(visiting);return null}
  part=last;const place=last.begin();if(kept.yard&&done.has('kcemu'))last.outOf()
  return kept.place??place
 }
 function openJournal(){if(!free())return;expand(false);search.book.open()}
 const free=()=>running&&!scenes.busy&&!story.reading
 async function openAlbum(){if(!free())return;expand(false);await bring();if(running&&!scenes.busy)book.show(earlier)}
 badge.onclick=openAlbum
 function openCase(){if(!free())return;expand(false);if(late.on)late.openBook();else warm.openCase()}
 launch.onclick=openCase
 function interact(){if(!running||story.reading)return;expand(false);scenes.interact()}
 article.style.cssText='pointer-events:auto;cursor:pointer';article.onclick=interact
 const wide={'evening-field':1},dim={'evening-field':.22}
 const story={
  resumed,interact,openCase,openAlbum,openJournal,openCard(){if(free()){expand(false);cards.open()}},onclose(){},
  get busy(){return scenes.busy},get reading(){return warm.shelf.open||dialog.open||book.open||search.book.visible||cards.visible||pictures.open},get covered(){return false},get away(){return part===warm&&warm.away},
  // In autumn the player lies in bed, looks around and never walks.
  get lying(){return late.lying},get wary(){return part===warm&&warm.wary},get autumn(){return late.on},// What the air is full of, each loop with its loudness.
  get air(){return part===late?late.air:part===last?last.air:warm.inside?dim:wide},clamp:late.clamp,get tilt(){const t=late.tilt;late.tilt=null;return t},
  // Every part names its piece. A step that wants silence says silent:true, as
  // prayers, the duet, the lesson of the siskin and the answer in spring do.
  get tune(){return scenes.step?.silent?null:part.tune},get staged(){return scenes.staged},get mouse(){return scenes.mouse},pose:()=>scenes.prayer()??null,
  get indoors(){return late.on?!late.outside:warm.inside},passable:warm.passable,camera:(...a)=>(late.on?late:warm).camera(...a),
  turned:scenes.turned,walk:scenes.walk,leaving(){if(!scenes.busy)scenes.remark('away')},
  toggle(){if(!scenes.busy)button.click()},start:resumed&&part===warm?warm.resume():null,part:warm,late,last,
  show(on){running=on;scenes.show(on);warm.show(on&&part===warm);late.show(on);refresh()},
  update(dt,moved,controls){
   if(turning){part=turning;turning=null;if(part===late)pictures.fetch(0);warm.show(false);part.begin()}
   scenes.update(dt,moved);if(part===warm)warm.update(dt,moved);else if(part===last)last.update()
   cards.update(running&&!scenes.busy)
   const text=scenes.prompt()
   prompt(controls.display(text?'E　·　'+text:'',false,scenes.busy,false))
  }
 }
 Object.assign(scenes.remarks,{away:['Ten hlas jde od chalupy.',['lines-sebestian',12.23,13.95,7.9]],run:['Kam ten spěch? Písnička neuteče.',['lines-sebestian',14.06,17.3,.3]]})
 warm.shelf.onclose=()=>story.onclose()
 refresh()
 if(part===late){
  late.begin()
  // ?ukol=5&kalendar starts with her eyes on the calendar, already leafed through.
  if(trial&&leafing!==null&&done.has('mapa')&&!done.has('zapis')){search.restore([2]);search.toCalendar()}
 }
 else if(part===last)story.start=last.begin()
 else if(!resumed)scenes.begin('uvod')
 refresh()
 return story
}
