import {villager} from './villagers.js?may'
import {doorstepSeat} from './bench.js?seat'

const woman=[
 [0,'Šebestiáne, slyšela jsem, že dáváš dohromady nějakou růži?'],
 [4.9,'Živý růženec, sousedko. Patnáct lidí, každý jeden desátek denně.',true],
 [10.6,'Desátek za den, to zvládnu i u plotny. Přidám se a vezmu i obě dcery.'],
 [16.18,'Jen ten můj… ten by radši seděl v šenku u kořalky než na modlení.'],
 [20.9,'Nebojte se, sousedko. I na šenk jednou dojde. Ale všechno pěkně popořádku.',true]
]
const man=[
 [0,'Pozdrav Pán Bůh, Šebestiáne. Copak tě ke mně vede?'],
 [3.61,'Dávám dohromady živý růženec. Patnáct lidí a každý se denně pomodlí jeden desátek.',true],
 [10.36,'Modlitba nikomu neuškodila. Přidám se, i se ženou a s bratrem.'],
 [15.57,'Pán Bůh zaplať, sousede. Tak večer ve škole.',true]
]
const second=[
 [0,'Pozdrav Pán Bůh, Šebestiáne. Tak ty už máš i sousedku odvedle, slyšel jsem.'],
 [5.43,'Mám, i s oběma dcerami. A ještě mi pár růžiček chybí.',true],
 [10.04,'To pak nemůžu zůstat pozadu. Přidám se, i se ženou a s bratrem.'],
 [14.65,man[3][1],true]
]
export function visits(scene,template,pos,cam,player,refresh,score,readMouth,jaw){
 const people=[villager(scene,template,-7,true),villager(scene,template,doorstepSeat.x,false)]
 const visited=new Set()
 let current=null,lines,time,end,voiced
 const near=()=>people.find(n=>!visited.has(n)&&Math.hypot(n.root.position.x-pos.x,n.root.position.z-pos.z)<2.18)
 function prompt(){
  if(current)return 'Přeskočit rozhovor'
  const n=near()
  return n?(n===people[0]?'Promluvit si se sousedkou':'Promluvit si se sousedem'):''
 }
 function interact(){
  if(current){
   score?.finish()
   visited.add(current);current=null
  }else{
   current=near()
   if(!current)return
   lines=current===people[0]?woman:visited.size?second:man
   time=0
   const track=lines===woman?'sousedka':lines===man?'soused':'sousedAfter'
   const duration=score?.speak(track)
   voiced=duration!=null
   end=duration??(lines===woman?26.67:lines===man?19.15:18.23)
   player.root.rotation.y=Math.atan2(current.root.position.x-pos.x,current.root.position.z-pos.z)
  }
  refresh()
 }
 function update(dt,elapsed,say){
  if(current){
   time=voiced?score.voiceTime():time+elapsed
   if(time>=end)interact()
  }
  const cue=current&&lines.findLast(([at])=>time>=at)
  const mouth=current&&voiced?readMouth():null
  if(mouth&&cue[2])jaw(mouth.open,mouth.round)
  for(const n of people){
   const active=current===n,talking=active&&!cue[2]
   n.pose(dt,pos,active?time:-1,talking,0,talking&&mouth?mouth:{open:talking?.19+.12*Math.sin(16*time):0,round:0},visited.has(n))
  }
  if(!current)return
  const p=current.root.position
  say(cue[2]?'Šebestián':current.root.name,cue[1])
  const s=pos.x>p.x?-1:1
  cam.position.set(p.x+s*1.65,1.58,p.z+Math.max(1.95,1.8/cam.aspect))
  cam.lookAt(p.x,.99,p.z+.52)
 }
 return {prompt,interact,update,get visited(){return people.map(n=>visited.has(n))},
  restore(list){people.forEach((n,i)=>{if(list[i])visited.add(n)})},get busy(){return !!current},get count(){return visited.size},
  get next(){return visited.has(people[0])?'Za studnou vpravo sedí soused.':'Za studnou vlevo je sousedka.'},
  leave(){for(const n of people)n.root.visible=false}}
}

const groups=['Radostný','Bolestný','Slavný']
const mysteries=[
 'Zvěstování','Navštívení Alžběty','Narození','Obětování v chrámě','Nalezení v chrámě',
 'V zahradě Getsemanské','Bičování','Korunování trním','Nesení kříže','Ukřižování',
 'Zmrtvýchvstání','Nanebevstoupení','Seslání Ducha svatého','Nanebevzetí Panny Marie','Korunování Panny Marie'
]
export function letters(refresh,score){
 const board=document.createElement('dialog')
 board.id='mysteries'
 board.setAttribute('aria-labelledby','mysteryTitle')
 board.innerHTML=`
  <figure></figure>
  <section>
   <small></small>
   <h2 id="mysteryTitle" aria-live="polite"></h2>
   <p role="status"></p>
   <div></div>
   <footer><button>Pomoz mi, Šebestiáne</button><button>Zpět do hry</button></footer>
  </section>`
 document.body.append(board)
 const [help,back]=board.querySelectorAll('button'),title=board.querySelector('h2'),note=board.querySelector('p')
 const art=board.querySelector('figure'),progress=board.querySelector('small')
 const pictures=mysteries.map(name=>{
  const img=new Image()
  img.alt=name
  return img
 })
 function picture(id){
  const img=pictures[id]
  if(!img.src)img.src='journal-art/mysteries/'+(id+1)+'.jpg'
  return img
 }
 const buttons=groups.map(label=>{
  const b=document.createElement('button')
  b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
   <path d="M8 18Q20 -8 32 18M4 19H36L31 34H9ZM6 24H34M8 29H32M13 19L16 34M20 19V34M27 19L24 34"/>
   <path d="M3 16H37V20H3Z" fill="var(--ribbon)"/>
  </svg>${label}<span></span>`
  b.onclick=()=>choose(groups.indexOf(label))
  board.querySelector('div').append(b)
  return b
 })
 const counts=[0,0,0]
 const order=[3,9,10,6,12,1,7,0,4,14,11,8,2,13,5]
 let index=0,clip=null
 function stop(){
  if(clip)score?.finish()
  clip=null
 }
 function speak(from,to){
  if(clip?.from===from)return
  score?.speak('letters',from,to)
  clip={from,length:to-from}
 }
 function render(){
  buttons.forEach((b,i)=>{
   b.querySelector('span').textContent=counts[i]+' / 5'
   b.disabled=counts[i]===5
  })
  const complete=index===order.length
  board.classList.toggle('sorted',complete)
  if(complete)art.replaceChildren(...pictures)
  else{
   art.replaceChildren(picture(order[index]))
   if(index+1<order.length)picture(order[index+1])
  }
  progress.textContent=complete?'15 z 15 lístků':'Lístek '+(index+1)+' z 15'
  title.textContent=mysteries[order[index]]??'Hotovo'
  note.textContent=complete?'Teď už jen, aby přišli všichni.':'Do kterého košíku patří?'
  help.hidden=complete
 }
 function choose(i){
  if(i!==Math.floor(order[index]/5)){speak(5.4,10.49);note.textContent='Je to radostné, bolestné, nebo slavné? Zkus jiný košík.';return}
  if(clip?.from===5.4)stop()
  counts[i]++;index++;render()
  if(index===15){speak(10.49,13.636);back.focus()}
 }
 help.onclick=()=>choose(Math.floor(order[index]/5))
 back.onclick=()=>board.close()
 board.onkeydown=e=>e.stopPropagation()
 board.onclose=()=>{stop();refresh()}
 return {restore(){index=15;counts.fill(5)},get done(){return index===15&&!board.open},get open(){return board.open},
  update(){if(clip&&score&&score.voiceTime()>=clip.length)stop()},
  show(){
   render();board.showModal()
   if(index===0)speak(0,5.4)
   const canvas=document.pointerLockElement
   if(canvas){
    document.exitPointerLock()
    board.addEventListener('close',()=>canvas.requestPointerLock()?.catch(()=>{}),{once:true})
   }
  }}
}
