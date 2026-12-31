// Kočka leze dírou, after the notation on Czech Wikipedia. Each note is a
// button from 1 (C) to 6 (A), its length in eighths and the syllable sung on it.
// The buttons 7 and 8 (H and the upper C) only complete the octave for free play.
// They look like those of the song in chapter 4, see tones.js and brno.css.
import {toneColors} from './tones.js'
const octave=['C','D','E','F','G','A','H','C'],upper={7:493.88,8:523.25}
const tint=n=>`style="--tone:${toneColors[n-1]}"`
const phrases=[
 {title:'Kočka leze dírou',notes:[1,2,3,4,5,5],beats:[1,1,1,1,2,2],words:'Koč ka le ze dí rou'},
 {title:'Pes oknem',notes:[6,6,5,6,6,5],beats:[2,2,4,2,2,4],words:'pes ok nem pes ok nem'},
 {title:'Nebude-li pršet',notes:[4,4,4,4,3,3,2,2,1],beats:[1,1,1,1,2,2,2,2,4],words:'Ne bu de -li pr šet ne zmok nem'}
].map(p=>({...p,words:p.words.split(' ')}))
const second=['A když bu de pr šet','zmok ne me zmok ne me','na slu níč ku za se u schne me'].map(s=>s.split(' '))
// Where a word starts, for the sung line. Everything else joins with a hyphen.
const starts=[
 [[0,2,4],[0,1,3,4],[0,4,6]],
 [[0,1,2,4],[0,3],[0,1,4,6]]
]
// One chord for each of the ten bars, two crotchets long.
const chords=['C','C','F','C','F','C','G','C','G','C']
const fall=3.2,windowTime=.2,perfect=.08
// Two verses. The first one ends on the open G and leads back to the start.
export function score(){
 const list=[]
 let beat=0
 for(let verse=0;verse<2;verse++)phrases.forEach((p,line)=>p.notes.forEach((n,i)=>{
  const last=line===2&&i===p.notes.length-1
  list.push({n:last&&!verse?5:n,b:beat,verse,line,i})
  beat+=p.beats[i]/2
 }))
 return {list,length:beat}
}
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
 <div class="ivories">${octave.map((name,i)=>`<button ${tint(i+1)} aria-label="${i+1} · ${name}${i===7?' nahoře':''}"><kbd>${i+1}</kbd><i data-n="${i+1}"></i></button>`).join('')}</div>
 <div class="rain" aria-hidden="true"></div>
 <div class="judge" aria-hidden="true"></div>
 </div>
 <div class="lessonTools"><button class="replay">↻　Přehrát znovu</button><button class="help">Napovědět</button><button class="again" hidden>Ještě jednou spolu</button><button class="show" hidden>Ať zahraje Šebestián</button></div>
 <div class="tuneLinks"><button class="leave">Zpět na dvůr</button><button class="mute"></button><button class="duet">Hrát spolu</button><button class="free">Hrát volně</button><button class="concert">Jen poslouchat</button></div>
 </section>`
 document.body.append(panel)
 const get=s=>panel.querySelector(s)
 const keys=[...panel.querySelectorAll('.ivories button')]
 const replay=get('.replay'),help=get('.help'),again=get('.again'),show=get('.show')
 const notes=get('.notes'),status=get('p'),folds=get('.folds'),heading=get('small')
 const rain=get('.rain'),judge=get('.judge')
 let round,index,phase,guide,timer,release,lastBeat,lastLength
 // Duet clock in crotchets, so the tempo can ease without losing the place.
 let song,clock,pace,streak,best,hits,exact,slips,frame,previous,played,line
 let take=[]
 // Milliseconds. Calm enough for children to watch which button goes down.
 const eighth=520
 const labelSound=()=>get('.mute').textContent=audio.enabled?'Ztlumit zvuk':'Zapnout zvuk'
 get('.mute').onclick=()=>{toggleAudio();labelSound()}
 get('.concert').onclick=show.onclick=()=>leave(true)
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
  audio.reed(upper[n]??n)
  release=setTimeout(rest,phase==='duet'?170:phase==='listen'?400:300)
 }
 function halt(){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  rest()
  rain.replaceChildren()
  judge.textContent=''
  keys.forEach(key=>key.classList.remove('hint','good','gold','bad'))
 }
 function leave(win){
  halt()
  phase='closed'
  panel.close()
  finish(win)
 }
 // Each mode shows its own tools.
 function mode(name){
  halt()
  phase=name
  panel.dataset.mode=name
  const lesson=name==='listen'||name==='repeat'
  replay.hidden=help.hidden=!lesson
  again.hidden=show.hidden=name!=='result'
  get('.duet').hidden=name==='duet'||name==='result'
  get('.free').hidden=name==='free'
  get('.concert').hidden=name==='result'
  notes.hidden=!lesson
  keys.forEach(k=>k.disabled=name==='listen'||name==='result')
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
 const bubbles=()=>[...notes.querySelectorAll('i')]
 function listen(){
  mode('listen')
  index=0;lastBeat=0
  replay.disabled=help.disabled=true
  const part=phrases[round]
  heading.textContent='Část '+(round+1)+' ze 3　◆　'+part.title
  status.textContent='Poslouchej a sleduj knoflíky.'
  notes.innerHTML=part.words.map((w,i)=>`<span><i ${tint(part.notes[i])}></i><u>${w}</u></span>`).join('')
  const dots=bubbles()
  let beat=0
  function next(){
   if(beat)dots[beat-1].className=''
   if(beat===part.notes.length){
    phase='repeat'
    replay.disabled=help.disabled=false
    keys.forEach(k=>k.disabled=false)
    status.textContent='Teď ty! Klepni na knoflíky nebo použij klávesy 1 až 8.'
    if(!guide)audio.cue('repeat')
    if(guide)hint()
    return
   }
   dots[beat].className='beat'
   sound(part.notes[beat])
   timer=setTimeout(next,part.beats[beat++]*eighth)
  }
  afterVoice(next,550)
 }
 function hint(){
  guide=true
  keys[phrases[round].notes[index]-1].classList.add('hint')
 }
 function repeat(n){
  const part=phrases[round]
  sound(n)
  if(n!==part.notes[index]){
   status.textContent='Zkus ten tón ještě jednou. Podívej se, který knoflík svítí.'
   audio.cue('wrong')
   lastBeat=0
   hint()
   return
  }
  const now=performance.now()
  const onBeat=lastBeat&&Math.abs(now-lastBeat-lastLength)<lastLength*.3
  lastBeat=now
  lastLength=part.beats[index]*eighth
  bubbles()[index++].textContent=n
  if(index<part.notes.length){
   status.textContent=onBeat?'Krásně držíš rytmus!':'Správně! Pokračuj.'
   if(guide)hint()
   return
  }
  phase='success'
  replay.disabled=help.disabled=true
  keys.forEach(k=>k.disabled=true)
  const last=round===phrases.length-1
  status.textContent=last?'Celou písničku umíš. A teď spolu!':'Výborně! Poslechni si další kousek.'
  audio.cue((visits%2?['ear','familiar','duet']:['harder','musicians','duet'])[round],'replace')
  timer=0
  afterVoice(advance,1450)
 }
 function advance(){
  if(round===phrases.length-1)return duet()
  round++;guide=false;listen()
 }
 // The falling beads reach their button exactly on the beat.
 function duet(){
  audio.stopCues()
  mode('duet')
  song=score()
  for(const o of song.list){
   o.state='';o.bead=document.createElement('i')
   o.bead.textContent=o.n
   o.bead.style.setProperty('--tone',toneColors[o.n-1])
   o.bead.hidden=true
   rain.append(o.bead)
  }
  clock=-4.6;pace=.76
  streak=best=hits=exact=slips=0
  played=-5;line=-1
  heading.textContent='Společně　◆　Kočka leze dírou'
  status.textContent='Klepni, až kulička dopadne na knoflík.'
  previous=performance.now()
  frame=requestAnimationFrame(step)
 }
 function sing(o){
  const id=o.verse*3+o.line
  if(id!==line){
   line=id
   const words=o.verse?second[o.line]:phrases[o.line].words,first=starts[o.verse][o.line]
   status.innerHTML=words.map((w,i)=>(i&&first.includes(i)?' ':'')+'<span>'+w+'</span>').join('')
  }
  ;[...status.children].forEach((w,i)=>w.className=i<=o.i?'sung':'')
 }
 function verdict(text,kind,n){
  judge.textContent=text
  judge.className='judge '+kind
  void judge.offsetWidth
  judge.classList.add('pop')
  if(n){
   const key=keys[n-1]
   key.classList.remove('good','gold','bad')
   void key.offsetWidth
   key.classList.add(kind)
  }
 }
 function step(now){
  if(phase!=='duet')return
  const dt=Math.min(.05,(now-previous)/1000)
  previous=now
  // The second verse is livelier. Ease off when the notes keep slipping by.
  const goal=(clock<song.length/2-1?.76:.68)*(slips>=6?1.36:slips>=3?1.18:1)
  pace+=(goal-pace)*Math.min(1,dt*2)
  clock+=dt/pace
  // Šebestián keeps the bass and the chords going under the tune.
  while(played+1<=clock&&played+1<song.length){
   played++
   if(played<0){if(played>=-4)audio.bass('C',played%2===0);if(played>=-3)verdict(String(-played),'good')}
   else audio.bass(played>=18&&played<20?'G':chords[Math.floor(played/2)%10],played%2===0)
  }
  const box=rain.getBoundingClientRect(),size=box.width/rain.offsetWidth||1
  const spots=keys.map(k=>{const r=k.getBoundingClientRect();return [(r.left+r.width/2-box.left)/size,(r.top+r.height/2-box.top)/size]})
  for(const o of song.list){
   const ahead=o.b-clock
   if(ahead<=0&&!o.sung){o.sung=true;sing(o)}
   if(o.state||ahead>fall)continue
   if(-ahead*pace>windowTime){
    o.state='missed'
    o.bead.className='lost'
    fade(o)
    streak=0;slips++
    tally()
    continue
   }
   const [x,y]=spots[o.n-1]
   o.bead.hidden=false
   o.bead.style.translate=`calc(${x}px - 50%) calc(${y*(1-Math.max(0,ahead)/fall)}px - 50%)`
  }
  if(clock>song.length+.4)return result()
  frame=requestAnimationFrame(step)
 }
 const fade=o=>setTimeout(()=>o.bead.remove(),320)
 function tally(){
  heading.textContent=streak>3?'V řadě　'+streak:'Společně　◆　Kočka leze dírou'
 }
 function together(n){
  sound(n)
  let near=null,other=false
  for(const o of song.list){
   if(o.state)continue
   const late=(clock-o.b)*pace
   if(Math.abs(late)>windowTime)continue
   if(o.n!==n){other=true;continue}
   if(!near||Math.abs(late)<Math.abs(near.late))near={o,late}
  }
  if(!near){
   if(other){streak=0;verdict('Jiný knoflík','bad',n);tally()}
   return
  }
  const {o,late}=near,exactly=Math.abs(late)<=perfect
  o.state='hit'
  o.bead.className=exactly?'burst gold':'burst'
  fade(o)
  hits++;streak++;slips=Math.max(0,slips-1)
  if(exactly)exact++
  best=Math.max(best,streak)
  verdict(exactly?'Přesně!':late<0?'Trošku brzy':'Trošku pozdě',exactly?'gold':'good',n)
  tally()
 }
 function result(){
  mode('result')
  const total=song.list.length,part=hits/total
  heading.textContent='Dohráno'
  status.textContent='Trefené tóny: '+hits+' z '+total+', přesně do rytmu '+exact+'. '
   +(part>.9?'„To byla muzika! U té by se tančilo do rána.“':part>.6?'„Pěkně nám to spolu ladilo.“':'„Inu, muzika potěší, i když kousek uletí.“')
  audio.cue('music-'+(part>.9?'great':part>.6?'good':'fair'),'replace')
  show.focus()
 }
 // Free playing. After a pause Šebestián answers with the same tune.
 function free(){
  audio.stopCues()
  mode('free')
  take=[]
  heading.textContent='Volné hraní'
  status.textContent='Hraj, co tě napadne. Když se odmlčíš, Šebestián to po tobě zopakuje.'
 }
 function improvise(n){
  clearTimeout(timer)
  audio.stopCues()
  if(phase==='echo'){phase='free';take=[]}
  sound(n)
  take.push([n,performance.now()])
  if(take.length>16)take.shift()
  status.textContent='Hraj dál, Šebestián poslouchá.'
  timer=setTimeout(echo,1700)
 }
 function echo(){
  if(phase!=='free')return
  if(take.length<4){take=[];return}
  phase='echo'
  status.textContent='„Počkej, to zkusím taky.“'
  audio.cue('music-try','replace')
  const tune=take
  take=[]
  let i=0
  function next(){
   if(i===tune.length){
    phase='free'
    status.textContent='„Pěkné! To si budu pamatovat.“'
    audio.cue('music-remember','replace')
    return
   }
   const gap=i+1<tune.length?Math.min(900,Math.max(110,tune[i+1][1]-tune[i][1])):500
   sound(tune[i++][0])
   timer=setTimeout(next,gap)
  }
  afterVoice(next,700)
 }
 function press(n){
  if(phase==='repeat')repeat(n)
  else if(phase==='duet')together(n)
  else if(phase==='free'||phase==='echo')improvise(n)
 }
 keys.forEach((key,i)=>{
  // Sound on touch down, a click would arrive too late for the rhythm.
  key.onpointerdown=e=>{if(e.button===0&&!key.disabled)press(i+1)}
  key.onclick=e=>{if(e.detail===0&&!e.pointerType)press(i+1)}
 })
 document.addEventListener('keydown',e=>{
  if(!panel.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='KeyM')get('.mute').click()
  const key=e.code.match(/^(?:Digit|Numpad)([1-8])$/)
  if(key){e.preventDefault();press(Number(key[1]))}
 })
 replay.onclick=()=>{audio.stopCues();listen()}
 help.onclick=hint
 again.onclick=get('.duet').onclick=duet
 get('.free').onclick=free
 get('.leave').onclick=()=>leave(false)
 panel.oncancel=e=>{e.preventDefault();leave(false)}
 document.addEventListener('visibilitychange',()=>{
  if(!panel.open||phase==='result')return
  if(phase==='duet'){previous=performance.now();return}
  if(phase==='free'||phase==='echo'){clearTimeout(timer);phase='free';take=[];rest();return}
  if(phase==='success'){
   if(document.hidden)clearTimeout(timer)
   else advance()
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
