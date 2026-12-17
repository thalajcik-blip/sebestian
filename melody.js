// The last phrase is the opening of Kočka leze dírou.
const phrases=[[1,2,3],[3,4,5,3],[5,5,3,3,2,2,1]]
export function melody(audio,finish,toggleAudio){
 const panel=document.createElement('dialog')
 panel.id='melody'
 panel.setAttribute('aria-labelledby','tuneTitle')
 panel.innerHTML=`<section>
 <small></small>
 <h2 id="tuneTitle">Zahraj si se Šebestiánem</h2>
 <p role="status"></p>
 <div class="notes"></div>
 <div class="instrument">
 <div class="folds"></div>
 <div class="ivories">${['C','D','E','F','G'].map((name,i)=>`<button aria-label="${i+1} · ${name}">${i+1}</button>`).join('')}</div>
 </div>
 <div class="lessonTools"><button>↻　Přehrát znovu</button><button>Napovědět</button></div>
 <div class="tuneLinks"><button class="leave">Zpět na dvůr</button><button class="mute"></button><button class="concert">Jen poslouchat</button></div>
 </section>`
 document.body.append(panel)
 const get=s=>panel.querySelector(s)
 const keys=[...panel.querySelectorAll('.ivories button')]
 const [replay,help]=panel.querySelectorAll('.lessonTools button')
 const notes=get('.notes'),status=get('p'),folds=get('.folds')
 let round,index,phase,guide,timer,release,lastBeat
 const tempo=()=>round===2?520:660
 const labelSound=()=>get('.mute').textContent=audio.enabled?'Ztlumit zvuk':'Zapnout zvuk'
 get('.mute').onclick=()=>{toggleAudio();labelSound()}
 get('.concert').onclick=()=>leave(true)
 function rest(){
  clearTimeout(release)
  keys.forEach(key=>key.classList.remove('lit'))
  folds.classList.remove('pull')
 }
 function sound(n){
  rest()
  keys.forEach(key=>key.classList.remove('hint'))
  keys[n-1].classList.add('lit')
  folds.classList.add('pull')
  audio.reed(n)
  release=setTimeout(rest,330)
 }
 function leave(win){
  clearTimeout(timer)
  rest()
  keys.forEach(key=>key.classList.remove('hint'))
  panel.close()
  finish(win)
 }
 // Keep demonstration notes clear of speech, even on a slow connection.
 function afterVoice(next,delay){
  const deadline=performance.now()+6500
  function check(){
   if(audio.inCue&&audio.enabled&&performance.now()<deadline){
    timer=setTimeout(check,60)
    return
   }
   audio.stopCues()
   next()
  }
  timer=setTimeout(check,delay)
 }
 let visits=0
 function listen(){
  clearTimeout(timer)
  rest()
  keys.forEach(key=>key.classList.remove('hint'))
  phase='listen'
  index=0;lastBeat=0
  replay.disabled=help.disabled=true
  keys.forEach(k=>k.disabled=true)
  get('small').textContent='Kolo '+(round+1)+' ze 3　◆　'+['První tóny','Malá ozvěna','Kočka leze dírou'][round]
  status.textContent='Poslouchej a sleduj knoflíky.'
  const line=phrases[round]
  notes.innerHTML='<i></i>'.repeat(line.length)
  let beat=0
  function next(){
   if(beat)notes.children[beat-1].className=''
   if(beat===line.length){
    phase='repeat'
    replay.disabled=help.disabled=false
    keys.forEach(k=>k.disabled=false)
    status.textContent='Teď ty! Klepni na knoflíky nebo použij klávesy 1 až 5.'
    audio.cue('repeat')
    if(guide)hint()
    return
   }
   notes.children[beat].className='beat'
   sound(line[beat++])
   timer=setTimeout(next,tempo())
  }
  afterVoice(next,550)
 }
 function hint(){
  guide=true
  keys[phrases[round][index]-1].classList.add('hint')
 }
 function press(n){
  if(phase!=='repeat')return
  sound(n)
  if(n!==phrases[round][index]){
   status.textContent='Zkus ten tón ještě jednou. Podívej se, který knoflík svítí.'
   audio.cue('wrong')
   lastBeat=0
   hint()
   return
  }
  const now=performance.now()
  const onBeat=lastBeat&&Math.abs(now-lastBeat-tempo())<tempo()*.3
  lastBeat=now
  notes.children[index++].textContent=n
  if(index<phrases[round].length){
   status.textContent=onBeat?'Krásně držíš rytmus!':'Správně! Pokračuj.'
   if(guide)hint()
   return
  }
  phase='success'
  replay.disabled=help.disabled=true
  keys.forEach(k=>k.disabled=true)
  const won=round===phrases.length-1
  status.textContent=won?'Krásně zahráno! Teď ti zahraje Šebestián.':'Výborně! Poslechni si další melodii.'
  const comments=visits%2?['ear','familiar','reward']:['harder','musicians','bravo']
  audio.cue(comments[round],'replace')
  afterVoice(()=>{
   if(won)return leave(true)
   round++;guide=false;listen()
  },1450)
 }
 keys.forEach((key,i)=>key.onclick=()=>press(i+1))
 document.addEventListener('keydown',e=>{
  if(!panel.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyM')get('.mute').click()
  const key=e.code.match(/^(?:Digit|Numpad)([1-5])$/)
  if(key){e.preventDefault();press(Number(key[1]))}
 })
 replay.onclick=()=>{audio.stopCues();listen()}
 help.onclick=hint
 get('.leave').onclick=()=>leave(false)
 panel.oncancel=e=>{e.preventDefault();leave(false)}
 document.addEventListener('visibilitychange',()=>{
  if(!panel.open)return
  if(phase==='success'){
   if(document.hidden)clearTimeout(timer)
   else if(round===phrases.length-1)leave(true)
   else {round++;guide=false;listen()}
   return
  }
  if(document.hidden){clearTimeout(timer);rest()}
  else listen()
 })
 return ()=>{
  round=0;guide=false
  audio.cue(visits++%2?'duet':'listen','replace')
  labelSound()
  listen()
  panel.showModal()
 }
}
