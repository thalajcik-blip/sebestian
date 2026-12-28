// Binding the wreath with Marianna. Her first quarter is the pattern: the
// player repeats it, then follows it backwards, and pulls the twine tight after
// every second bunch. In the end he picks the ribbon. The flowers and the ribbon
// stay on the wreath in the scene, all the way to the big cross. Marianna binds
// the last quarter herself during the day.
const {PI,sin,cos,hypot}=Math
export const kinds={ear:'Klas',daisy:'Heřmánek',leaf:'Dubový list',tansy:'Vratič'}
export const ribbons={red:['Červená','#b3271e'],blue:['Modrá','#345fae'],white:['Bílá','#f6efdf']}
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const daisy=(x,y,s)=>`<g transform="translate(${x} ${y})scale(${s})"><g fill="#fffaf0" stroke="#b5a98c" stroke-width="1.4">${each(11,i=>`<ellipse cx="0" cy="-14" rx="4.6" ry="9.5" transform="rotate(${i*360/11})"/>`)}</g><circle r="7.5" fill="#edb52b" stroke="#a87412" stroke-width="1.5"/></g>`
const ear=(turn,x)=>`<g transform="translate(${x} 0)rotate(${turn})"><path d="M0 46V-20" stroke="#b98d35" stroke-width="3" fill="none"/><g fill="#e6b84f" stroke="#93651b" stroke-width="1.5">${each(5,i=>`<ellipse cx="-6.5" cy="${8-i*10}" rx="5" ry="8.5" transform="rotate(-24 -6.5 ${8-i*10})"/><ellipse cx="6.5" cy="${8-i*10}" rx="5" ry="8.5" transform="rotate(24 6.5 ${8-i*10})"/>`)}<ellipse cy="-43" rx="4.6" ry="8.5"/></g><path d="M-7-32L-15-54M7-32L15-54M0-49V-64M-9-20L-21-40M9-20L21-40" stroke="#c99a3c" stroke-width="1.6" fill="none"/></g>`
const leaf=turn=>`<g transform="rotate(${turn} 0 40)"><path d="M0 42C-6 32-20 34-18 22C-30 20-28 5-19 3C-30-6-21-20-12-17C-17-30-6-40 0-42C6-40 17-30 12-17C21-20 30-6 19 3C28 5 30 20 18 22C20 34 6 32 0 42Z" fill="#6f8e3c" stroke="#3f5a22" stroke-width="2"/><path d="M0 48V-32M0 24L-12 14M0 24L12 14M0 4L-13-6M0 4L13-6" stroke="#b9cb82" stroke-width="2" fill="none"/></g>`
const art={
 ear:ear(-13,-7)+ear(13,7),
 daisy:'<path d="M-15 0L0 46L14-12M0 46L18 14" stroke="#5f7c36" stroke-width="3" fill="none"/>'+daisy(-14,-8,1)+daisy(14,-22,1)+daisy(15,12,.85),
 leaf:leaf(-22)+leaf(20),
 tansy:'<path d="M0 46L-16-8M0 46L0-22M0 46L17-8M0 46L-24 12M0 46L24 12" stroke="#5f7c36" stroke-width="3" fill="none"/>'+[[-24,8],[24,8],[-15,-12],[16,-12],[0,-27],[0,-3],[-11,14],[12,15]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9.5" fill="#f0b81f" stroke="#a06c0c" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#cf8f12"/>`).join('')
}
const icon=kind=>`<svg viewBox="-44 -66 88 116" aria-hidden="true">${art[kind]}</svg>`
const bow='<path d="M-6 6L-30 92L-14 84L-4 96L4 14ZM6 6L30 92L14 84L4 96L-4 14Z"/><path d="M0 4C-26-26-58-24-54 2C-52 26-24 22 0 4ZM0 4C26-26 58-24 54 2C52 26 24 22 0 4Z"/><rect x="-9" y="-6" width="18" height="20" rx="6"/>'
const slots=16,middle=300,rim=196
const spot=i=>{const a=-PI/2+(i+.5)*2*PI/slots;return [middle+rim*cos(a),middle+rim*sin(a),(i+.5)*360/slots]}
const arc=(from,to,r=rim)=>{const p=i=>{const a=-PI/2+i*2*PI/slots;return (middle+r*cos(a)).toFixed(1)+' '+(middle+r*sin(a)).toFixed(1)};return `M${p(from)}A${r} ${r} 0 ${to-from>slots/2?1:0} 1 ${p(to)}`}
// The twine is firm between these two pulls.
const firm=[.55,.85]

// Her lines in chapter-two-wreath.mp3: start, end and decibels.
const said={ask:[.1,2.25,.5],ear:[2.35,5.2,1.5],daisy:[5.35,8.4,1.2],leaf:[8.55,11.8,1.8],tansy:[11.95,14.75,1.2],good:[14.9,17.3,3.5],loose:[17.45,20.12,1],pull:[18.95,20.12,1],
 weak:[20.25,21.5,1],slow:[21.6,23.65,0],firm:[23.75,25.42,.3],back:[25.5,30.4,1.8],holds:[30.5,34.75,.8],ribbon:[34.88,39.1,2.2]}

export function wreathGame(audio,touch,closed){
 const board=document.createElement('dialog')
 board.id='wreathGame'
 board.setAttribute('aria-labelledby','wreathTitle')
 board.innerHTML=`<header><h2 id="wreathTitle">Věnec na kříž</h2><button class="leave" aria-label="Přeskočit hru">×</button></header>
 <p role="status"></p><div class="sheet"><svg class="hoop" viewBox="36 36 528 528" tabindex="0" aria-label="Věnec">
  <g class="willow"><circle cx="300" cy="300" r="190"/><circle cx="300" cy="300" r="202"/></g><g class="straw"><path class="under"/><path class="over"/></g>
  <path class="shown"/><g class="twine"></g><circle class="next" r="38"/><g class="bunches"></g><g class="tied"></g><g class="middle"></g></svg></div><footer></footer>`
 document.body.append(board)
 const q=s=>board.querySelector(s),hoop=q('.hoop'),note=q('p'),footer=q('footer'),bunches=q('.bunches'),middlePart=q('.middle'),next=q('.next'),twine=q('.twine')
 // Marianna says what stands there, without the parts about clicking. What
 // repeats with every pair of bunches is spoken in full only the first time.
 const heard=new Set()
 function tell(title,text='',line){
  const b=document.createElement('strong');b.textContent=title;note.replaceChildren(b,' '+text)
  if(line)audio.voices?.say('wreath',...line)
 }
 const first=(id,line,again)=>{const known=heard.has(id);heard.add(id);return known?again:line}
 let pattern=[],placed=0,tied=0,misses=0,mode='',ribbon=null,pull=0,pulling=false,frame=0,last=0,drag=null,flying=false,result=null
 // Which bunch belongs to a slot: hers, the same again, backwards, hers again.
 const wanted=i=>pattern[i>>2===2?3-i%4:i%4]
 function put(i,kind,loose){
  const [x,y,turn]=spot(i),g=document.createElementNS('http://www.w3.org/2000/svg','g')
  g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${turn})`)
  g.innerHTML=`<g class="bunch${loose?' loose':''}">${art[kind]}</g>`
  bunches.append(g)
 }
 function straw(to){for(const p of board.querySelectorAll('.straw path'))p.setAttribute('d',arc(0,Math.min(to,15.99)))}
 function wrap(i){
  const [x,y,turn]=spot(i-.5)
  twine.insertAdjacentHTML('beforeend',`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${turn})" d="M-7-24L-3 25M0-25L4 25M7-24L10 24"/>`)
 }
 function render(){
  const i=placed
  next.style.display=mode==='pick'?'':'none'
  if(mode==='pick'){const [x,y]=spot(i);next.setAttribute('cx',x);next.setAttribute('cy',y)}
  const back=i>>2===2,at=back?3-i%4:i%4
  if(mode==='pick')middlePart.innerHTML=`<text x="300" y="232">${back?'Pozpátku':'Podle vzoru'}</text>${pattern.map((kind,k)=>`<g class="${k===at&&(misses||i===4||i===8)?'now ':''}${(back?k>at:k<at)?'gone':''}" transform="translate(${198+68*k} 304)"><circle r="33" cy="-4"/><g transform="scale(.56)">${art[kind]}</g></g>`).join('')}<path class="way" d="${back?'M390 362H212M226 350L210 362L226 374':'M210 362H388M374 350L390 362L374 374'}"/>`
  else if(mode==='pull')middlePart.innerHTML=`<text x="300" y="242">Utáhni motouz</text><rect class="gauge" x="190" y="272" width="220" height="34" rx="17"/><rect class="green" x="${190+220*firm[0]}" y="272" width="${220*(firm[1]-firm[0])}" height="34"/><rect class="needle" x="186" y="264" width="8" height="50" rx="4"/><text class="small" x="300" y="350">${touch?'Podrž prst':'Podrž myš nebo mezerník'}</text><text class="small" x="300" y="376">a pusť v zeleném</text>`
  else middlePart.innerHTML=''
  hoop.classList.toggle('pulling',mode==='pull')
  for(const b of footer.querySelectorAll('.bundle'))b.disabled=mode!=='pick'
 }
 function choose(){
  mode='pick';render()
 }
 function bundles(){
  footer.className='bundles'
  footer.innerHTML=Object.keys(kinds).map((k,i)=>`<button class="bundle" data-kind="${k}">${icon(k)}<span>${kinds[k]}</span></button>`).join('')
 }
 function start(){
  pattern=Object.keys(kinds)
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pattern[i],pattern[j]]=[pattern[j],pattern[i]]}
  heard.clear();placed=tied=4;misses=pull=0;pulling=flying=false;ribbon=result=null
  bunches.innerHTML=twine.innerHTML=q('.tied').innerHTML=''
  for(let i=0;i<4;i++)put(i,pattern[i])
  wrap(2);wrap(4);straw(4)
  q('.shown').setAttribute('d',arc(.1,3.9,258));q('.shown').style.display=''
  bundles()
  tell('Podáš mi, co přijde do věnce?',touch?'Pokračuj podle vzoru. Ťukni na kytici, nebo ji přetáhni na věnec.':'Pokračuj podle vzoru. Klikni na kytici, nebo ji přetáhni na věnec.',said.ask)
  choose()
 }
 function place(kind){
  if(mode!=='pick')return
  if(kind!==wanted(placed)){
   misses++
   audio.packSound('paper')
   hoop.classList.remove('wrong');void hoop.getBoundingClientRect();hoop.classList.add('wrong')
   tell('Tahle teď ne.',`Teď přijde ${{ear:'klas',daisy:'heřmánek',leaf:'dubový list',tansy:'vratič'}[wanted(placed)]}.`,said[wanted(placed)])
   render()
   return
  }
  misses=0
  put(placed++,kind,true)
  straw(placed)
  audio.packSound('place')
  if(placed-tied===2){
   mode='pull';pull=0
   tell('Drží jen tak tak.','Utáhni motouz: podrž a pusť v zeleném.',first('loose',said.loose,said.pull))
   render();hoop.focus({preventScroll:true})
  }else{if(placed!==5||!misses)tell('Tak, tak.','A co přijde teď?',first('good',said.good));render()}
 }
 function bind(){
  for(const b of board.querySelectorAll('.loose'))b.classList.remove('loose')
  tied=placed;wrap(placed);audio.pluck?.(3)
  if(placed===8){
   tell('Věnec roste.','Teď stejný vzor pozpátku, ať se k sobě kytky otočí.',said.back)
   choose()
  }else if(placed===12){
   mode='ribbon';q('.shown').style.display='none';render()
   tell('To drží!','Zbytek dovážu sama. Jakou stuhu na něj dáme?',said.holds)
   footer.className='bundles ribbons'
   footer.innerHTML=Object.entries(ribbons).map(([id,[name,color]])=>`<button class="bundle" data-ribbon="${id}"><svg viewBox="-62 -32 124 132" aria-hidden="true"><g class="bow" fill="${color}">${bow}</g></svg><span>${name}</span></button>`).join('')+'<button class="done" hidden>Dát věnec Mariance</button>'
  }else{tell('Drží.','Pokračujeme.',said.firm);choose()}
 }
 function tie(id){
  const chosen=!result
  ribbon=id
  if(!result){for(let i=12;i<16;i++){put(i,wanted(i));if(i%2)wrap(i+1)}straw(16);bunches.querySelectorAll('g.bunch').forEach((g,i)=>{if(i>11)g.classList.add('hers')})}
  result={pattern:[...pattern],ribbon:id}
  q('.tied').innerHTML=`<g class="bow" fill="${ribbons[id][1]}" transform="translate(300 482)scale(.85)">${bow}</g>`
  for(const b of footer.querySelectorAll('.bundle'))b.classList.toggle('chosen',b.dataset.ribbon===id)
  audio.packSound('open')
  tell('Ta se k němu hodí.','Na kříži ho uvidí každý, kdo půjde kolem.',chosen?said.ribbon:undefined)
  footer.querySelector('.done').hidden=false
 }
 // Pulling the twine.
 function tick(now){
  const dt=Math.min(.05,(now-last)/1000);last=now
  if(!pulling||mode!=='pull'){frame=0;return}
  pull+=dt/1.7
  if(pull>=1){release(true);return}
  show()
  frame=requestAnimationFrame(tick)
 }
 const show=()=>{
  q('.needle')?.setAttribute('x',186+220*pull)
  for(const b of board.querySelectorAll('.loose'))b.style.translate=`0 ${-13+13*Math.min(1,pull/firm[0])}px`
 }
 function grab(){
  if(mode!=='pull'||pulling)return
  pulling=true;pull=0;last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }
 function release(snapped=false){
  if(!pulling)return
  pulling=false;cancelAnimationFrame(frame);frame=0
  const f=pull;pull=0
  if(f>=firm[0]&&f<=firm[1]&&snapped!==true){for(const b of board.querySelectorAll('.loose'))b.style.translate='';bind();return}
  show();audio.packSound('paper')
  if(f<firm[0])tell('Ještě je volný.','Podrž motouz o chvilku déle.',said.weak)
  else tell('Pomalu, ať se nezlomí stonky.','Pusť dřív, v zeleném poli.',said.slow)
 }
 hoop.onpointerdown=e=>{if(e.button)return;e.preventDefault();hoop.focus({preventScroll:true});try{hoop.setPointerCapture(e.pointerId)}catch{};grab()}
 hoop.onpointerup=hoop.onpointercancel=hoop.onlostpointercapture=()=>release()
 // A bunch follows the finger. A tap sends it to the wreath by itself.
 const where=()=>{const m=hoop.getScreenCTM(),[x,y]=spot(placed);return [m.a*x+m.e,m.d*y+m.f]}
 async function send(kind,ghost){
  const [x,y]=where(),b=ghost.getBoundingClientRect()
  flying=true
  try{await ghost.animate([{translate:'0 0'},{translate:`${x-b.left-b.width/2}px ${y-b.top-b.height/2}px`}],{duration:260,easing:'ease-out',fill:'forwards'}).finished}catch{}
  ghost.remove();flying=false
  if(board.open)place(kind)
 }
 function ghostOf(button){
  const b=button.querySelector('svg').getBoundingClientRect(),ghost=document.createElement('div')
  ghost.className='ghost';ghost.innerHTML=icon(button.dataset.kind)
  ghost.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`
  board.append(ghost)
  return ghost
 }
 footer.onpointerdown=e=>{
  const button=e.target.closest('[data-kind]')
  if(!button||button.disabled||e.button||drag||flying)return
  drag={id:e.pointerId,button,x:e.clientX,y:e.clientY,ghost:null}
  try{footer.setPointerCapture(e.pointerId)}catch{}
 }
 footer.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.ghost&&hypot(dx,dy)>9)drag.ghost=ghostOf(drag.button)
  if(drag.ghost)drag.ghost.style.transform=`translate(${dx}px,${dy}px)scale(1.15)`
 }
 let handled=0
 footer.onpointerup=footer.onpointercancel=e=>{
  if(e.pointerId!==drag?.id)return
  const {button,ghost}=drag;drag=null
  handled=performance.now()
  if(e.type==='pointercancel'){ghost?.remove();return}
  const r=hoop.getBoundingClientRect(),over=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom
  if(ghost&&!over){ghost.remove();return}
  send(button.dataset.kind,ghost??ghostOf(button))
 }
 footer.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.ribbon)tie(button.dataset.ribbon)
  else if(button.className==='done')board.close()
  // Enter and Space on a bunch arrive as clicks without a pointer.
  else if(button.dataset.kind&&!flying&&performance.now()-handled>400)send(button.dataset.kind,ghostOf(button))
 }
 q('.leave').onclick=()=>{result=null;board.close()}
 board.oncontextmenu=e=>e.preventDefault()
 board.onkeydown=e=>{
  e.stopPropagation()
  if(mode==='pull'&&(e.code==='Space'||e.code==='Enter')&&e.target!==q('.leave')){e.preventDefault();if(!e.repeat)grab()}
  const n=/^(Digit|Numpad)([1-4])$/.exec(e.code)
  if(n&&!e.repeat&&!flying){const b=footer.querySelectorAll('.bundle')[n[2]-1];if(b?.dataset.ribbon)tie(b.dataset.ribbon);else if(b&&!b.disabled)send(b.dataset.kind,ghostOf(b))}
 }
 board.onkeyup=e=>{if(e.code==='Space'||e.code==='Enter')release()}
 board.oncancel=()=>{result=null}
 addEventListener('blur',()=>release())
 board.onclose=()=>{
  pulling=false;cancelAnimationFrame(frame);drag?.ghost?.remove();drag=null;mode=''
  for(const g of board.querySelectorAll('.ghost'))g.remove()
  audio.voices?.stop();closed(result)
 }
 return {get open(){return board.open},show(){board.showModal();start();hoop.focus({preventScroll:true})}}
}
