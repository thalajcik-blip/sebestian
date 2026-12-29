// Chapter V, the story of Verunka: tasks, the panel „U Verunky“ and the save.
// Scenes finish a task by adding its id to `done`. So far the summer is here.
import {slot} from './save.js?slots'
import {roadman} from './tomas.js?slim'
import {articulation} from './articulation.js?lip2'
import {actionPrompt} from './action-prompt.js'
import {dock} from './hud-stack.js'
import {director} from './summer-scenes.js'
import {summer,memories} from './borkov-summer.js'
import {album} from './album.js'
import {kennel} from './dog.js'

// steps finish a task, guests is how many people have come to sit by her then.
const tasks=[
 {text:'Jít za zpěvem',steps:['pes','okno'],needs:[]},
 {text:'Sednout si k Verunce',steps:['hlas','pout'],needs:['okno']},
 {text:'Najít jí knihu',steps:['kniha','modlitba','branka'],needs:['pout']},
 {text:'Putovat z postele',when:'Podzim'},
 {text:'Krejcar ke krejcaru',when:'Podzim'},
 {text:'Číst při peří',when:'Zima'},
 {text:'Vrátit se',when:'Jaro'}
]
// What the player may skip over inside a task is saved as well.
const order=['pes','okno','satek','sednout','hlas','pout','kniha','dekuji','modlitba','branka']
const pages=[{...memories.satek,id:'satek'},{...memories.pout,id:'pout'},{...memories.predeni,id:'kniha'}],earlier=9

export async function borkovDay({scene,cam,pos,player,obstacles,yard,touch,audio,light}){
 const {savedProgress,saveProgress}=slot(5)
 // ?ukol=2 starts with the first two tasks done and leaves the save alone,
 // ?ukol=3 at dusk with only the talk at the gate to come.
 const asked=new URLSearchParams(location.search).get('ukol'),trial=asked!==null
 const saved=trial?null:savedProgress(),done=new Set()
 const upTo=[[],order.slice(0,2),order.slice(0,6),order.slice(0,9)]
 if(trial)for(const id of upTo[Math.min(3,+asked||0)])done.add(id)
 // The summer starts anew once it has been told to its end.
 else if(!saved?.done?.includes('branka'))for(const id of saved?.done??[])if(order.includes(id))done.add(id)
 const resumed=done.size>0,has=ids=>!!ids&&ids.every(id=>done.has(id))
 const [template]=await Promise.all([roadman(scene),kennel()])
 scene.remove(template.root);articulation(template.root,false)(0)

 const $=q=>document.querySelector(q)
 const panel=$('#journey'),list=$('#tasks'),button=panel.querySelector('button'),article=$('article'),dialogue=$('#dialogue')
 const prompt=actionPrompt(article,touch)
 button.childNodes[1].textContent='U Verunky'
 list.replaceChildren(list.firstElementChild)
 const ul=list.firstElementChild;ul.setAttribute('aria-label','U Verunky')
 const rows=tasks.map(()=>{const li=document.createElement('li');li.append(document.createElement('i'),'');ul.append(li);return li})
 const clock=document.createElement('small');list.append(clock)
 const expand=open=>{list.hidden=!open;button.setAttribute('aria-expanded',String(open))}
 button.onclick=()=>expand(list.hidden)
 const launch=document.createElement('button');launch.id='pledgeButton'
 launch.innerHTML='<kbd>R</kbd><span>Almárka</span> <output></output>'
 const badge=document.createElement('button');badge.id='albumButton'
 badge.innerHTML='<kbd>V</kbd><span>Album<span class="full"> vzpomínek</span></span> <output></output>'
 if(!dock(badge,launch)){const keepsakes=document.createElement('div');keepsakes.id='keepsakes';keepsakes.append(launch,badge);panel.append(keepsakes)}

 let running=false,part=null,ended=false
 function say(who,line){
  if(who&&dialogue.textContent!==line){dialogue.dataset.speaker=who;dialogue.textContent=line}
  dialogue.hidden=!who||!running
 }
 const seen=i=>i<earlier||done.has(pages[i-earlier].id)
 function refresh(){
  panel.hidden=$('#view').hidden=!running||scenes.busy
  document.body.classList.toggle('talking',running&&scenes.busy)
  $('#places').hidden=true
  if(!running)dialogue.hidden=true
  article.hidden=!running
  launch.hidden=badge.hidden=scenes.busy
  launch.querySelector('output').textContent=(done.has('kniha')?2:3)+' / 3'
  $('#journey output').textContent='Hosté '+(done.has('sednout')?1:0)+'/7'
  $('#journey strong').textContent=part?.hint()??''
  clock.textContent=light.name
  badge.querySelector('output').textContent=[...Array(earlier+pages.length).keys()].filter(seen).length+' / '+(earlier+pages.length)
  rows.forEach((row,i)=>{
   const {text,steps,needs,when}=tasks[i],finished=has(steps),open=!!steps&&has(needs)
   row.className=finished?'checked':open?'':'locked'
   row.setAttribute('aria-disabled',String(!open&&!finished))
   row.firstChild.textContent=finished?'✓':i+1
   row.lastChild.textContent=text+(when?' · '+when:'')
  })
 }
 function store(){if(!trial)saveProgress({done:[...done]});refresh()}
 const scenes=director({scene,template:template.root,cam,pos,player,obstacles,audio,sheet:{sign(){}},complete(){},refresh,say})
 const dialog=$('#ending')
 dialog.querySelector('small').textContent='Kapitola V　◆　Konec léta'
 dialog.querySelector('h2').textContent='Verunka'
 dialog.querySelector('p').textContent='Podzim, zima a jaro u Verunky se ještě chystají.'
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onclose=()=>story.onclose()
 part=summer({play:scenes,yard,light,touch,audio,done,store,refresh,obstacles,ended(){ended=true;refresh();dialog.showModal();document.exitPointerLock?.()}})
 let family=null
 // Pages of the family and of Brno come before those of this chapter.
 const bring=async()=>family??=[...(await import('./spring-home.js?album')).familyPages,...(await import('./borkov-album.js')).town]
 const book=album(touch,()=>[...family,...pages],seen)
 const free=()=>running&&!scenes.busy&&!story.reading
 async function openAlbum(){if(!free())return;expand(false);await bring();if(running&&!scenes.busy)book.show(earlier)}
 badge.onclick=openAlbum
 function openCase(){if(!free())return;expand(false);part.openCase()}
 launch.onclick=openCase
 function interact(){if(!running||story.reading)return;expand(false);scenes.interact()}
 article.style.cssText='pointer-events:auto;cursor:pointer';article.onclick=interact
 const story={
  resumed,interact,openCase,openAlbum,openJournal(){},openCard(){},onclose(){},
  get busy(){return scenes.busy},get reading(){return part.shelf.open||dialog.open||book.open},get covered(){return false},get away(){return part.away},
  // The chapter is quiet: she sings in the yard and the room has no music.
  get hush(){return true},get staged(){return scenes.staged},get mouse(){return scenes.mouse},pose:()=>scenes.prayer()??null,
  get indoors(){return part.inside},passable:part.passable,camera:part.camera,
  turned:scenes.turned,walk:scenes.walk,leaving(){scenes.remark('away')},
  toggle(){if(!scenes.busy)button.click()},start:resumed?part.resume():null,part,
  show(on){running=on;scenes.show(on);part.show(on);refresh()},
  update(dt,moved,controls){
   scenes.update(dt,moved);part.update(dt,moved)
   const text=scenes.prompt()
   prompt(controls.display(text?'E　·　'+text:'',false,scenes.busy,false))
  }
 }
 Object.assign(scenes.remarks,{away:'Ten hlas jde od chalupy.',run:'Kam ten spěch? Písnička neuteče.'})
 part.shelf.onclose=()=>story.onclose()
 if(!resumed)scenes.begin('uvod')
 refresh()
 return story
}
