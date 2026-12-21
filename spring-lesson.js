// Each physical card has its own index, including the two identical MA cards.
const rounds=[
 ['Máma',['MA','MA','TA'],'mother'],
 ['Knížka',['KNÍŽ','KA','LO'],'book'],
 ['Škola',['ŠKO','LA','RA'],'school'],
 ['Růženec',['RŮ','ŽE','NEC','NO'],'rosary'],
 ['Blažovice',['BLA','ŽO','VI','CE','KA'],'belfry']
]
// Boundaries in the pauses of the original recording, in seconds.
const prompts=[0,3.90,8.12,13.78,16.64,20.96]
const praise=[
 [23.91,26.35,'Správně! Tak to jde!'],
 [26.35,28.46,'Výborně! A další!'],
 [28.46,31.08,'No vida, šikulka!']
]
export const memoryStart=42.28
export function lesson(finish,score){
 const play=(from,to)=>score?.speak('lesson',from,to)
 const reward=()=>praise[[0,1,2,0,2][round]]
 const board=document.createElement('dialog')
 board.id='syllables'
 board.setAttribute('aria-label','Slabikujeme')
 document.body.append(board)
 let round=0,errors=0,chosen=[],order=[],drag=null
 function next(){
  round++;errors=0;chosen=[]
  if(round===rounds.length){bonus();return}
  order=rounds[round][1].map((_,i)=>i)
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   const tmp=order[i]
   order[i]=order[j];order[j]=tmp
  }
  render()
  play(prompts[round],prompts[round+1])
 }
 function choose(i){
  if(chosen.includes(i))return
  const [,cards]=rounds[round]
  if(cards[i]===cards[chosen.length])chosen.push(i)
  else if(++errors===2)play(prompts.at(-1),23.91)
  if(chosen.length===cards.length-1)play(...reward().slice(0,2))
  render()
 }
 function render(){
  const [word,cards,picture]=rounds[round],complete=chosen.length===cards.length-1
  const hint=errors>=2&&!complete
  const highlight=order.find(i=>!chosen.includes(i)&&cards[i]===cards[chosen.length])
  board.innerHTML=`<small>Slabikujeme　✦　${round+1} / 5</small>
   <img src="journal-art/lesson-${picture}.png" alt="${word}">
   <h2>${word}</h2>
   <div class="slots">${cards.slice(0,-1).map((_,i)=>'<span>'+(cards[chosen[i]]||'')+'</span>').join('')}</div>
   <p aria-live="polite">${complete?reward()[2]:hint?'Zkus to slabikovat nahlas, jako děti.':'Přetáhni slabiky do řádku nebo na ně klepni.'}</p>
   <div>${complete?'<button>Pokračovat →</button>':order.map(i=>'<button data-card="'+i+'" '+(chosen.includes(i)?'disabled':'')+' class="'+(hint&&i===highlight?'lit':'')+'">'+cards[i]+'</button>').join('')}</div>`
  if(complete)board.querySelector('button').onclick=next
  else for(const b of board.querySelectorAll('button')){
   const i=Number(b.dataset.card)
   b.onclick=e=>{if(!e.detail)choose(i)}
   b.onpointerdown=e=>{
    if(drag||e.button!==0)return
    b.setPointerCapture(e.pointerId)
    drag=e
   }
   b.onpointermove=e=>{
    if(e.pointerId!==drag?.pointerId)return
    b.style.transform='translate('+(e.clientX-drag.clientX)+'px,'+(e.clientY-drag.clientY)+'px)'
    b.style.zIndex=1
   }
   b.onpointercancel=()=>{drag=null;b.style.transform=''}
   b.onpointerup=e=>{
    if(e.pointerId!==drag?.pointerId)return
    const tap=Math.hypot(e.clientX-drag.clientX,e.clientY-drag.clientY)<9
    const r=board.querySelector('.slots').getBoundingClientRect()
    b.onpointercancel()
    if(tap||e.clientY>=r.top&&e.clientY<=r.bottom&&e.clientX>=r.left&&e.clientX<=r.right)choose(i)
   }
  }
  board.querySelector('button:enabled').focus({preventScroll:true})
 }
 function bonus(){
  play(31.08,34.88)
  board.innerHTML='<small>Bonus　✦　Najdi chybu</small><h2>Kačenka</h2><p>„Strýčku, to se píše bez čárky!“</p><div>'+
   [...'SVÁTÝ'].map(c=>'<button>'+c+'</button>').join('')+'</div><p aria-live="polite">Klepni na chybné písmeno.</p><button>Přeskočit bonus</button>'
  const exit=board.lastElementChild
  exit.onclick=()=>{board.close();finish()}
  for(const b of board.querySelectorAll('div button'))b.onclick=()=>{
   if(b.textContent!=='Á'){exit.previousElementSibling.textContent='Která čárka je navíc?';return}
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
  round=-1
  board.showModal()
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   board.addEventListener('close',()=>canvas.requestPointerLock()?.catch(()=>{}),{once:true})
  }
  next()
 }
}
