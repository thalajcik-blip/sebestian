import {ahead} from './pictures.js'

// Each physical card has its own index.
// Children hear and see the word, but read it only once it is put together.
// Some extra cards differ from the right one by a single mark.
const rounds=[
 ['Máma',['MÁ','MA','TA'],'mother','Žena s bochníkem chleba'],
 ['Knížka',['KNÍŽ','KA','LO','KNIŽ'],'book','Otevřený svazek se zdobenou iniciálou'],
 ['Škola',['ŠKO','LA','RA','SKO'],'school','Budova, kam se děti chodí učit'],
 ['Růženec',['RŮ','ŽE','NEC','NO','RU'],'rosary','Dřevěné korálky s křížkem'],
 ['Blažovice',['BLA','ŽO','VI','CE','KA','ZO'],'belfry','Zvonice na návsi','Jak se jmenuje naše vesnice?']
]
const sizes=[2,2,2,3,4]
const marks={KNIŽ:'čárku',SKO:'háček',RU:'kroužek',ZO:'háček'}
const beat=.4
// Boundaries in the pauses of the original recording, in seconds.
const prompts=[0,3.90,8.12,13.78,16.64,20.96]
const praise=[
 [23.91,26.35,'Správně! Tak to jde!'],
 [26.35,28.46,'Výborně! A další!'],
 [28.46,31.08,'No vida, šikulka!']
]
// Text, then its start and end in chapter-one-syllables.mp3.
const lines={
 'čárku':['Skoro! Pozor na čárku.',0,2.44],
 'háček':['Skoro! Pozor na háček.',2.44,4.87],
 'kroužek':['Skoro! Pozor na kroužek.',4.87,7.28],
 later:['Ta tam patří, ale ještě ne teď.',7.28,10.3],
 other:['Tahle ne. Zkus jinou.',10.3,12.24],
 next:['Ano! Co je dál?',12.24,13.87],
 last:['A ještě poslední.',13.87,15.3],
 clap:['A teď to vytleskáme!',15.3,17.33],
 bonus:['Která čárka je navíc?',17.33,19.14]
}
export const memoryStart=42.28
export function lesson(finish,score,audio){
 ahead(rounds.map(([,,picture])=>'journal-art/lesson-'+picture+'.png'),0)
 const play=(from,to)=>score?.speak('lesson',from,to)
 const reward=()=>praise[[0,1,2,0,2][round]]
 const board=document.createElement('dialog')
 board.id='syllables'
 board.setAttribute('aria-label','Slabikujeme')
 document.body.append(board)
 const q=s=>board.querySelector(s)
 let round=0,errors=0,chosen=[],drag=null,dragged=null,timers=[],clean=[]
 function later(seconds,f){timers.push(setTimeout(f,seconds*1000))}
 function next(){
  for(const id of timers)clearTimeout(id)
  timers=[]
  round++;errors=0;chosen=[];drag=null
  if(round===rounds.length){bonus();return}
  const order=rounds[round][1].map((_,i)=>i)
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   const tmp=order[i]
   order[i]=order[j];order[j]=tmp
  }
  render(order)
  play(prompts[round],prompts[round+1])
 }
 const tell=text=>{q('p').textContent=text}
 const voice=([,from,to])=>score?.speak('syllables',from,to)
 function replay(element,name){
  element.classList.remove(name);void element.offsetWidth;element.classList.add(name)
 }
 const stars=()=>rounds.map((_,i)=>'<i class="'+(clean[i]?'gold':i<clean.length?'done':'')+'">★</i>').join('')
 function choose(i,b){
  const [,cards]=rounds[round],size=sizes[round]
  if(chosen.includes(i)||chosen.length===size)return
  const card=cards[i],wanted=cards[chosen.length]
  if(card!==wanted){
   errors++
   replay(b,'wrong');audio.packSound('place')
   const trap=marks[card]&&bare(card)===bare(wanted)
   const line=lines[trap?marks[card]:cards.slice(chosen.length+1,size).includes(card)?'later':'other']
   tell(line[0])
   // The second mistake brings its own spoken hint.
   if(errors!==2)voice(line)
   if(errors>=2)help(errors===2)
   return
  }
  const slot=board.querySelectorAll('.slots span')[chosen.length]
  chosen.push(i)
  b.disabled=true
  slot.textContent=card;replay(slot,'clap');audio.clap()
  for(const lit of board.querySelectorAll('.lit'))lit.classList.remove('lit')
  if(chosen.length===size){complete();return}
  const line=lines[chosen.length===size-1?'last':'next']
  tell(line[0]);voice(line)
  if(errors>=2)light()
  if(document.activeElement===b||document.activeElement===document.body)q('.cards button:enabled').focus({preventScroll:true})
 }
 const bare=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 function light(){
  const wanted=rounds[round][1][chosen.length]
  for(const b of board.querySelectorAll('.cards button:enabled'))if(b.textContent===wanted){b.classList.add('lit');break}
 }
 function help(speak){
  light()
  if(speak){tell('Zkus to slabikovat nahlas, jako děti.');play(prompts.at(-1),23.91)}
 }
 // The class claps the finished word, one clap for each syllable.
 function complete(){
  const [word]=rounds[round],slots=[...board.querySelectorAll('.slots span')]
  score?.finish()
  clean.push(!errors)
  board.classList.add('complete')
  tell(lines.clap[0]);voice(lines.clap)
  // The claps follow the invitation, then comes the praise.
  const lead=score?1.85:.5
  slots.forEach((slot,i)=>later(lead+i*beat,()=>{replay(slot,'clap');audio.clap(true)}))
  later(lead+.2+slots.length*beat,()=>{
   q('h2').textContent=word;q('h2').className='word'
   q('.stars').innerHTML=stars()
   play(...reward().slice(0,2))
   tell(reward()[2])
  })
  const onward=document.createElement('button')
  onward.textContent='Pokračovat →';onward.onclick=next
  q('.cards').replaceChildren(onward)
  onward.focus({preventScroll:true})
 }
 function cancel(){
  if(dragged)dragged.style.transform=dragged.style.zIndex=''
  drag=dragged=null
 }
 addEventListener('blur',cancel)
 board.oncontextmenu=e=>e.preventDefault()
 function render(order){
  cancel()
  const [,cards,picture,alt,question='Co je na obrázku?']=rounds[round]
  board.className=''
  board.innerHTML=`<small>Slabikujeme　✦　${round+1} / 5　<strong class="stars" aria-label="Bez chyby: ${clean.filter(Boolean).length}">${stars()}</strong></small>
   <img class="${picture}" src="journal-art/lesson-${picture}.png" alt="${alt}">
   <h2>${question}</h2>
   <div class="slots">${'<span></span>'.repeat(sizes[round])}</div>
   <p aria-live="polite">${round?'Poslouchej a poskládej slovo.':'Přetáhni slabiky do řádku nebo na ně klepni.'}</p>
   <div class="cards">${order.map(i=>'<button data-card="'+i+'">'+cards[i]+'</button>').join('')}</div>
   <button class="again">↻ Říct znovu</button>`
  q('.again').onclick=()=>play(prompts[round],prompts[round+1])
  for(const b of board.querySelectorAll('.cards button')){
   const i=Number(b.dataset.card)
   b.onclick=e=>{if(!e.detail)choose(i,b)}
   b.onpointerdown=e=>{
    if(e.button!==0)return
    // A new first press means the previous release never arrived.
    if(e.isPrimary)cancel()
    if(drag)return
    drag=e;dragged=b
    b.setPointerCapture(e.pointerId)
   }
   b.onpointermove=e=>{
    if(dragged!==b||e.pointerId!==drag?.pointerId)return
    if(e.pointerType==='mouse'&&!(e.buttons&1)){cancel();return}
    b.style.transform='translate('+(e.clientX-drag.clientX)+'px,'+(e.clientY-drag.clientY)+'px)'
    b.style.zIndex=1
   }
   b.onpointercancel=b.onlostpointercapture=e=>{if(dragged===b&&e.pointerId===drag?.pointerId)cancel()}
   b.onpointerup=e=>{
    if(dragged!==b||e.pointerId!==drag?.pointerId)return
    const tap=Math.hypot(e.clientX-drag.clientX,e.clientY-drag.clientY)<9
    const r=q('.slots').getBoundingClientRect()
    cancel()
    if(tap||e.clientY>=r.top-20&&e.clientY<=r.bottom+20&&e.clientX>=r.left&&e.clientX<=r.right)choose(i,b)
   }
  }
  q('.cards button').focus({preventScroll:true})
 }
 function bonus(){
  play(31.08,34.88)
  const perfect=clean.filter(Boolean).length
  board.className=''
  board.innerHTML='<small>Bonus　✦　Najdi chybu　<strong class="stars" aria-label="Bez chyby: '+perfect+' z 5">'+stars()+'</strong></small><h2>Kačenka</h2><p>„Strýčku, to se píše bez čárky!“</p><div>'+
   [...'SVÁTÝ'].map(c=>'<button>'+c+'</button>').join('')+'</div><p aria-live="polite">Klepni na chybné písmeno.</p><button>Přeskočit bonus</button>'
  const exit=board.lastElementChild
  exit.onclick=()=>{board.close();finish()}
  for(const b of board.querySelectorAll('div button'))b.onclick=()=>{
   if(b.textContent!=='Á'){exit.previousElementSibling.textContent=lines.bonus[0];voice(lines.bonus);return}
   play(34.88,memoryStart)
   b.textContent='A';b.className='lit'
   for(const letter of board.querySelectorAll('div button'))letter.onclick=null
   board.querySelector('h2').textContent='Šebestián'
   board.querySelector('p').textContent='„Inu, vidíš. Jak jsem jiné učil, sám jsem se pravopis nenaučil.“'
   exit.previousElementSibling.textContent=''
   exit.textContent='Pokračovat →'
   exit.focus()
  }
 }
 board.onkeydown=e=>e.stopPropagation()
 board.oncancel=e=>e.preventDefault()
 return ()=>{
  round=-1;clean=[]
  board.showModal()
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   board.addEventListener('close',()=>canvas.requestPointerLock()?.catch(()=>{}),{once:true})
  }
  next()
 }
}
