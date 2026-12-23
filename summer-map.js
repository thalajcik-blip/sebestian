// "Formanská cesta": an old map of Moravia and Bohemia. Sacks of grain go from
// Blažovice to four unnamed towns in the order Šebestián drove there.
const home=[748,504]
// said is heard in chapter-two-lines-sebestian.mp3 from and to these seconds.
const later=[39.5,42.18]
const towns=[
 {name:'Mikulov',clue:'Na jihu Moravy, zámek na kopci.',said:'Mikulov. Zámek bylo vidět z dálky.',heard:[28.32,31.05],at:[706,660],bend:[770,590],
  art:'<path d="M4 58Q22 34 50 32Q78 34 96 58Z" class="hill"/><path d="M30 38V22H44V14L50 6L56 14V22H70V38Z"/><path d="M28 22H46M54 22H72M36 38V30H40V38M60 38V30H64V38M48 20H52"/>'},
 {name:'Jihlava',clue:'Na západě, na hranici Moravy a Čech.',said:'Jihlava. Tam už byla zima.',heard:[31.07,33.42],at:[414,412],bend:[590,410],
  art:'<path d="M12 56V34L24 24L36 34V56M36 56V18L42 4L48 18V56M52 56V18L58 4L64 18V56M64 56V36L76 26L88 36V56Z"/><path d="M8 56H92M20 14V20M17 17H23M74 10V16M71 13H77M88 18V24M85 21H91M8 28V34M5 31H11"/>'},
 {name:'Čáslav',clue:'V Čechách, kus cesty za Jihlavou.',said:'Čáslav. Skoro týden cesty od domova.',heard:[33.45,36.52],at:[372,216],bend:[360,310],
  art:'<path d="M14 56V38L28 28L42 38V56M42 56V22L51 2L60 22V56M60 56V36H86V56Z"/><path d="M8 56H92M47 32H55M66 44H70M76 44H80M22 46H32"/>'},
 {name:'Kolín',clue:'Nejdál ze všech, u řeky Labe.',said:'Kolín. Tak daleko jsem do té doby nebyl.',heard:[36.55,39.5],at:[268,112],bend:[290,180],
  art:'<path d="M20 48V22L26 6L32 22V48M36 48V22L42 6L48 22V48M48 48V26Q66 14 82 28V48Z"/><path d="M4 54Q16 48 28 54T52 54T76 54T98 54M10 61Q22 56 34 61T58 61T82 61M56 48V34M64 48V32M72 48V34"/>'}
]
const river=(d,w=5)=>`<path d="${d}" class="river" style="stroke-width:${w}"/>`
function hills(list){
 return list.map(([x,y,s=1])=>`<path d="M${x-15*s} ${y}Q${x-6*s} ${y-17*s} ${x} ${y-15*s}Q${x+8*s} ${y-15*s} ${x+16*s} ${y}M${x+2*s} ${y-13*s}Q${x+3*s} ${y-6*s} ${x+8*s} ${y-2*s}" class="relief"/>`).join('')
}
const woods=list=>list.map(([x,y])=>`<path d="M${x} ${y}V${y-6}M${x-6} ${y-6}Q${x} ${y-22} ${x+6} ${y-6}Z" class="relief"/>`).join('')
const chart=`<svg viewBox="0 0 1000 750" aria-hidden="true">
 <path d="M610 30Q560 120 600 200Q520 250 480 330Q440 370 445 440Q400 520 330 560Q300 620 240 660" class="border"/>
 ${river('M30 60Q90 40 120 70Q170 60 210 92Q260 118 330 78Q400 60 440 20',8)}
 ${river('M40 720Q90 620 80 520Q110 420 84 320Q100 220 92 150Q110 100 122 72',6)}
 ${river('M880 40Q850 140 880 230Q900 330 860 420Q880 520 850 600Q870 680 840 740',7)}
 ${river('M330 560Q430 640 540 620Q640 690 720 690Q790 700 846 690',5)}
 ${river('M560 300Q610 400 660 470Q690 560 716 690',4)}
 ${hills([[500,90,1.2],[545,120],[580,80,1.3],[940,120,1.4],[965,170,1.2],[930,200],[470,480],[520,455],[380,480],[560,540],[180,640,1.4],[140,680,1.5],[230,700,1.3],[60,650,1.2],[950,450,1.3],[925,520,1.4],[960,580,1.2],[790,300],[640,330],[690,620,1.1]])}
 ${woods([[480,260],[505,275],[455,285],[250,430],[275,445],[230,455],[640,250],[665,262],[820,540],[180,240],[205,250],[600,650],[570,665],[330,390],[930,330]])}
 <text x="212" y="330" class="land">Č E C H Y</text><text x="600" y="395" class="land">M O R A V A</text>
 <text x="140" y="50" class="water" transform="rotate(8 140 50)">Labe</text><text x="893" y="330" class="water" transform="rotate(80 893 330)">Morava</text><text x="460" y="652" class="water" transform="rotate(6 460 652)">Dyje</text>
 <g class="known"><circle cx="100" cy="140" r="9"/><text x="116" y="160">Praha</text><circle cx="684" cy="478" r="8"/><text x="670" y="468" text-anchor="end">Brno</text><circle cx="876" cy="322" r="0"/></g>
 <g transform="translate(925 660)" class="rose"><path d="M0-52L9-9L52 0L9 9L0 52L-9 9L-52 0L-9-9Z"/><text y="-60" text-anchor="middle">S</text></g>
 <g class="roads">${towns.map(({at,bend},i)=>{const [a,b]=i?towns[i-1].at:home;return `<path pathLength="1" d="M${a} ${b}Q${bend} ${at}"/>`}).join('')}</g>
</svg>`

export function carterMap(audio,closed){
 const board=document.createElement('dialog')
 board.id='carterMap'
 board.setAttribute('aria-labelledby','carterTitle')
 board.innerHTML=`<header><h2 id="carterTitle">Formanská cesta</h2><output></output><button class="leave" aria-label="Přeskočit hru">×</button></header>
 <p role="status"></p><div class="sheet"><div class="chart">${chart}</div></div>
 <footer><button hidden>Zpět k vozu</button></footer>`
 document.body.append(board)
 const q=s=>board.querySelector(s),map=q('.chart'),note=q('p'),back=q('footer button'),roads=board.querySelectorAll('.roads path')
 let step=0,misses=0,drag=null
 const place=(el,[x,y])=>{el.style.left=x/10+'%';el.style.top=y/7.5+'%'}
 const tag=document.createElement('span')
 tag.className='home';tag.textContent='Blažovice';place(tag,home);map.append(tag)
 // Drawn from north to south, so the tab order gives nothing away.
 const spots=towns.map((town,i)=>{
  const b=document.createElement('button')
  b.className='town'
  b.innerHTML=`<svg viewBox="0 0 100 64" aria-hidden="true">${town.art}</svg><i></i><span></span>`
  place(b,town.at)
  b.onclick=()=>deliver(i)
  return b
 })
 map.append(...[...spots].reverse())
 const sack=document.createElement('button')
 sack.className='sack'
 sack.setAttribute('aria-label','Pytel obilí. Přetáhni ho do města, nebo na město klepni.')
 sack.innerHTML='<svg viewBox="0 0 60 64" aria-hidden="true"><path d="M22 14Q4 30 7 50Q10 61 30 61Q50 61 53 50Q56 30 38 14Z" fill="#d3b681" stroke="#6a4824" stroke-width="2.5"/><path d="M20 4Q30 10 40 4L38 15H22Z" fill="#c4a368" stroke="#6a4824" stroke-width="2.5"/><path d="M20 15H40" stroke="#7d4d22" stroke-width="4"/><path d="M17 32Q22 42 20 54M42 32Q38 44 41 53" stroke="#a88651" stroke-width="2" fill="none"/></svg>'
 place(sack,home);map.append(sack)
 function tell(title,text){
  const strong=document.createElement('strong')
  strong.textContent=title
  note.replaceChildren(strong,' '+text)
 }
 const speak=times=>audio.voices?.say('lines-sebestian',...times)
 const ask=()=>tell((step?'Potom ':'Nejdřív ')+towns[step].name+'.',towns[step].clue)
 function render(){
  q('output').textContent=step+' / '+towns.length
  spots.forEach((b,i)=>{
   const seen=i<step
   b.classList.toggle('seen',seen)
   b.classList.toggle('lit',i===step&&misses>1)
   b.querySelector('span').textContent=seen?towns[i].name:''
   b.setAttribute('aria-label',seen?towns[i].name:'Město beze jména')
   roads[i].classList.toggle('driven',seen)
  })
  sack.hidden=step===towns.length
  back.hidden=step<towns.length
 }
 function move(x,y){sack.style.translate=`calc(-50% + ${x}px) calc(-62% + ${y}px)`}
 function release(){
  if(!drag)return
  drag=null
  sack.classList.remove('held')
  spots.forEach(b=>b.classList.remove('over'))
  move(0,0)
 }
 function deliver(i){
  if(step===towns.length)return
  if(i<step){tell(towns[i].name+'.','Tam už jsme obilí složili.');return}
  if(i>step){
   misses++
   audio.packSound('place')
   const b=spots[i]
   b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')
   speak(later)
   tell('Tam jsme jeli až potom. Kam dřív?',towns[step].name+': '+towns[step].clue)
   render()
   return
  }
  step++;misses=0
  audio.packSound('paper')
  render()
  const last=step===towns.length
  speak(towns[i].heard)
  tell(towns[i].said,last?'A pak zase domů, blátem a deštěm.':'Teď '+towns[step].name+'. '+towns[step].clue)
  if(last)back.focus({preventScroll:true})
 }
 // The nearest town within reach takes the sack.
 function under(x,y){
  let best=-1,near=Math.max(34,map.clientWidth*.07)
  spots.forEach((b,i)=>{
   const r=b.querySelector('i').getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y)
   if(d<near){near=d;best=i}
  })
  return best
 }
 sack.onpointerdown=e=>{
  if(e.button||drag)return
  e.preventDefault()
  drag={pointer:e.pointerId,x:e.clientX,y:e.clientY}
  sack.classList.add('held')
  try{sack.setPointerCapture(e.pointerId)}catch{}
 }
 sack.onpointermove=e=>{
  if(e.pointerId!==drag?.pointer)return
  move(e.clientX-drag.x,e.clientY-drag.y)
  const over=under(e.clientX,e.clientY)
  spots.forEach((b,i)=>b.classList.toggle('over',i===over))
 }
 sack.onpointerup=e=>{
  if(e.pointerId!==drag?.pointer)return
  const over=under(e.clientX,e.clientY)
  release()
  if(over>=0)deliver(over)
 }
 sack.onpointercancel=sack.onlostpointercapture=release
 sack.onclick=e=>{if(!e.detail)spots.at(-1).focus()}
 board.oncontextmenu=e=>e.preventDefault()
 board.onkeydown=e=>e.stopPropagation()
 q('.leave').onclick=back.onclick=()=>board.close()
 board.onclose=()=>{release();audio.voices?.stop();closed()}
 return {get open(){return board.open},show(){
  step=misses=0
  render();ask()
  board.showModal()
  sack.focus({preventScroll:true})
 }}
}
