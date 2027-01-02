// The song by the column, phrase after phrase: one voice sings it, the player
// repeats its tones on seven buttons of the accordion and every right tone sings
// its syllable with all who have joined. The words and the tune of the refrain
// are our own.
import * as T from 'three'
import {toneColors as colors} from './tones.js'

const {min,max}=Math,{damp}=T.MathUtils
// G H C D E F G, and the lever of the real instrument that moves with each.
const tones=[196,246.94,261.63,293.66,329.63,349.23,392],levers=[1,3,4,5,6,7,8]
const named=['První','Druhý','Třetí','Čtvrtý','Pátý','Šestý','Sedmý']
// Every syllable: its letters, tone, start and end in the recordings
// chapter-four-sing-*.mp3 and the vowel for the voices without them. All the
// recordings share these times, brno-voices.mjs makes them out of one singer.
export const phrases=[
 [['Ma',6,.02,.43,'a'],['ri',6,.43,.83,'i'],['a, ',6,.83,1.05,'a'],['Mat',6,1.05,1.52,'a'],['ko,',6,1.53,1.95,'o']],
 [['znáš ',4,2.08,2.5,'a'],['všech',4,2.5,2.82,'e'],['ny ',5,2.82,3.13,'i'],['ces',4,3.19,3.52,'e'],['ty,',4,3.55,3.95,'i']],
 [['do',0,4.18,4.52,'o'],['veď ',3,4.52,4.75,'e'],['nás ',1,4.76,5.18,'a'],['do',3,5.2,5.54,'o'],['mů,',3,5.54,5.98,'u']],
 [['než ',4,6.12,6.52,'e'],['pad',4,6.53,6.72,'a'],['ne ',3,6.72,7.13,'e'],['noc.',2,7.13,7.82,'o']]
]
const whole=7.85,all=phrases.flat()

// voices: the recording of each singer, how loud and on which side it sounds,
// and how the voice is made without it.
export function song({touch,audio,me,voices,crowd=[],practice=null}){
 const ui=document.createElement('section')
 ui.id='tones';ui.className='steering';ui.hidden=true
 ui.setAttribute('aria-label','Písnička s harmonikou')
 ui.innerHTML=`<div><p role="status"></p><p class="words"></p><p class="count"><output></output></p></div>
 <nav>${tones.map((_,i)=>`<button style="--tone:${colors[i]}" aria-label="${named[i]} tón odspodu">${touch?'':`<kbd>${i+1}</kbd>`}<i></i></button>`).join('')}</nav>`
 document.body.append(ui)
 const status=ui.querySelector('p'),line=ui.querySelector('.words'),output=ui.querySelector('output'),buttons=[...ui.querySelectorAll('button')]
 let resume=0,air=.02,direction=1,duration=.4
 const replay=document.createElement('button')
 if(practice){
  ui.classList.add('lesson')
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-label',`Tón ${i+1}`)
   if(touch)b.insertAdjacentHTML('afterbegin',`<kbd>${i+1}</kbd>`)
  })
  replay.className='repeatPhrase';replay.textContent='Poslechnout znovu';replay.hidden=true
  replay.onclick=()=>{if(mode==='play'&&step<target().length){resume=step;next()}}
  status.parentNode.append(replay)
 }
 // mode: listen, play, free or last. During listen the first of beats runs.
 let mode='',round=0,beats=[],at=0,step=0,idle=0,shown=true,rounds=[],joined=[],played=0,choir=null,rest=0,missed=false,shownPhrase=-1
 let sounding=[],sung=0,demonstrated=false
 const releases=[]
 // The last tones the player pressed, for a bird that repeats them.
 const recent=[]
 // What the body of the player follows.
 const body={key:4,press:0,extension:0,low:0,high:0,since:9,open:false}
 const hush=(release=.12)=>{for(const stop of sounding)stop(release);sounding=[]}
 function sound(i,note){
  if(practice){
   duration=note?note[3]-note[2]:.36
   if(air>.108)direction=-1
   if(air<.035)direction=1
   air=T.MathUtils.clamp(air+direction*.078*duration,.012,.135)
  }
  audio.reed(tones[i]);body.key=levers[i];body.since=0;body.open=!body.open;body.low=i<2?.8:0;body.high=i>5?.8:0
  const b=buttons[i]
  clearTimeout(releases[i])
  b.classList.add('held')
  releases[i]=setTimeout(()=>b.classList.remove('held'),practice?155:260)
 }
 // One singer from one time of the recording to another.
 function voice(who,from,to,level=1,attack=.02){
  const {file,loud=1,side=0}=voices[who],one=audio.voices?.effects.start('sing-'+file,attack,[from,to],loud*level,1,side)
  if(one)sounding.push(one)
  return !!one
 }
 // Without a recording the game makes the vowel by itself.
 function made(who,[,tone,from,to,vowel],level=1){
  const {octave=.5,size=1,side=0,loud=1}=voices[who]
  audio.sing(tones[tone]*octave,vowel,min(1.1,to-from)*.95,{size,side,level:loud*level})
 }
 const softer=()=>joined.length>1?.8:1
 // The words of a phrase, or of the whole song, light up one by one.
 function text(k){
  if(shownPhrase!==k){
   shownPhrase=k
   const spell=list=>list.map(([t])=>`<span>${t}</span>`).join('')
   line.classList.toggle('score',!!practice&&typeof k==='number')
   if(practice&&typeof k==='number'){
    line.setAttribute('aria-label',phrases[k].map(n=>n[0]).join(''))
    line.innerHTML=phrases[k].map(([word,i])=>`<span style="--tone:${colors[i]}">${word.trim()}<b>${i+1}</b></span>`).join('')
   }else{
    line.removeAttribute('aria-label')
    line.innerHTML=k==='all'?phrases.map(spell).map((p,i)=>p+['&#32;','<br>','&#32;',''][i]).join(''):k===null?'':spell(phrases[k])
   }
  }
  lit(0)
 }
 function lit(n){[...line.querySelectorAll('span')].forEach((s,i)=>s.className=i<n-1?'sung':i===n-1?'now':'')}
 function want(i=-1){buttons.forEach((b,k)=>b.classList.toggle('wanted',k===i))}
 // The score and keyboard always point to the same syllable, even on repeats.
 function guide(){
  const notes=target(),note=notes[step]
  want(note?.[1])
  line.querySelectorAll('span').forEach((s,i)=>s.className=i<step?'sung':i===step?'nextNote':'')
  if(!note){status.textContent=round===3?'Umíš celou písničku!':'Krásně!';return}
  const key=note[1]+1
  status.textContent=missed?`Zkus tón ${key}.`:step===0&&round===0?'Teď ty. Pětkrát stiskni 7.':`Teď ty. Stiskni ${key}. · ${round+1} / 4`
 }
 function paint(){
  if(practice){
   status.parentNode.hidden=!!beats[0]?.said
   const passive=mode==='listen'&&(!rounds[round]?.together||beats[0]?.said)
   ui.classList.toggle('demo',!!passive)
   for(const b of buttons)b.disabled=!!passive
   if(mode==='play')guide()
   else if(passive)status.textContent=`Poslouchej Verunku. · ${round+1} / 4`
   else if(mode==='listen')status.textContent='Hraj s Verunkou.'
  }
  if(practice)replay.hidden=mode!=='play'||step>=target().length
  ui.classList.toggle('listening',mode==='listen')
  output.textContent=choir?`Hlasy ${joined.length}/${choir.length}`:`Hlasy ${joined.length}/7`
  output.parentNode.hidden=mode==='last'||mode==='free'||choir?.length<3
 }
 // The next phrase, the whole song or the end.
 function next(){
  const one=rounds[round];hush();want();beats=[];at=0;step=0
  if(!one)return free()
  mode='listen'
  if(one.alone||one.together){
   if(one.together&&!choir)joined=rounds.flatMap(r=>r.who??[])
   status.textContent=one.alone?'Šebestián začíná písničku. Poslouchej.':one.crowd?'A ještě jednou, celé náměstí. Hraj s nimi.':choir?'Zpívají všichni. Hraj s nimi.':'A teď celou, všichni spolu. Hraj s nimi.'
   text('all');beats=[{end:.4},{end:whole,notes:all,from:0,singers:one.alone?[me]:[me,...joined],crowd:one.crowd,view:one.view}]
  }else{
   const lead=one.lead??me
   if(choir&&!joined.includes(lead))joined.push(lead)
   status.textContent=lead===me?(one.phrase?'Poslouchej dál.':'Poslouchej první kousek.'):round?`${lead} zpívá dál. Poslouchej.`:`${lead} zná písničku z okna. Poslouchej.`
   const list=phrases[one.phrase],from=list[0][2]
   text(one.phrase);beats=[{end:.4},{end:list.at(-1)[3]-from+.1,notes:list,from,singers:lead===me?[me]:[lead],view:lead===me?undefined:one.view}]
  }
  paint()
 }
 // Now it is the player's turn, and whoever joins sings with the tones.
 function play(){
  const {phrase,who}=rounds[round]
  hush();mode='play';step=0;idle=0;missed=false;demonstrated=false;beats=[]
  if(who&&!joined.includes(who))joined.push(who)
  status.textContent=who?`Teď ty, stejné tóny. ${who} zpívá s tebou.`:choir?'Teď ty, stejné tóny.':'Teď ty, stejné tóny. Zpívají všichni.'
  text(phrase);step=resume;resume=0;lit(step);paint()
 }
 function remarks(){
  const {after}=rounds[round];round++
  if(!after)return next()
  mode='listen';beats=after.map(([name,said,view,voice,begin])=>({begin,end:voice?voice[2]-voice[1]+.15:1.1+said.split(' ').length/2.4,cue:[0,name,said,voice],view}));at=0
  // The last syllable may ring out first.
  beats.unshift({end:.7});for(const b of beats)b.said=true;status.textContent='Krásně to zní.';paint()
 }
 function free(){hush();mode='free';beats=[];idle=played=0;status.textContent='Hraj, jak dlouho chceš.';text(null);want();paint()}
 const target=()=>mode==='play'?phrases[rounds[round].phrase]:mode==='last'?phrases[3]:null
 function press(i){
  const together=mode==='listen'&&rounds[round]?.together&&(!practice||!beats[0]?.said)
  if(!shown||ui.hidden||!(together||['play','free','last'].includes(mode)))return
  const list=target()
  if(list&&step>=list.length)return
  sound(i,list?.[step]);played++;idle=0;demonstrated=false
  if(!practice||!list||i===list[step][1]){
   recent.push(tones[i]);if(recent.length>3)recent.shift()
  }
  if(!list){practice?.(0);return}
  const one=list[step]
  // A wrong tone costs nothing, the right button only lights up.
  if(i!==one[1]){missed=true;if(practice)guide();else want(one[1]);return}
  hush();missed=false;want()
  const singers=mode==='last'?[me]:choir?joined:[me,...joined]
  const progress=(step+1)/list.length,volume=softer()*(practice ? .75+.25*progress : 1)
  for(const who of singers)if(!voice(who,one[2],one[3],volume))made(who,one,volume)
  practice?.(progress)
  sung=min(1.3,one[3]-one[2]);rest=0;step++;lit(step);if(practice)paint()
  if(mode==='last'&&step===list.length)status.textContent=''
 }
 buttons.forEach((b,i)=>{
  b.onpointerdown=e=>{e.preventDefault();press(i)}
  // A key or a screen reader presses the button without a pointer.
  b.onclick=e=>{if(!e.detail)press(i)}
  b.oncontextmenu=e=>e.preventDefault()
 })
 addEventListener('keydown',e=>{
  const i=/^(Digit|Numpad)[1-7]$/.test(e.code)?+e.code.at(-1)-1:-1
  if(i>=0&&!e.repeat&&!ui.hidden)press(i)
 })
 const now=()=>mode==='listen'?beats[0]:null
 // The syllable that is being sung in a beat.
 const syllable=one=>one?.notes?one.notes.findLastIndex(n=>at>=n[2]-one.from):-1
 return {
  // rounds: {phrase, lead, who, after, view}, before them {alone:true} for the
  // whole song from him, after them {together:true}, with crowd the whole square.
  // who joins with the player's tones, lead sings the phrase first. choir: the
  // men in the cell, who join as they lead.
  start(list,all=null){recent.length=0;air=.02;direction=1;resume=0;choir=all;rounds=list;round=0;joined=[];Object.assign(body,{press:0,extension:0,low:0,high:0,since:9});next();ui.hidden=!shown},
  stop(){hush(.4);mode='';want();ui.hidden=true},
  visible(on){shown=on;ui.hidden=!on||!mode},
  // E moves on: out of the listening into the playing, out of that to the end.
  skip(){
   if(mode==='listen'){const one=rounds[round];hush(.3);if(one&&one.phrase===undefined&&!beats[0]?.said){round++;next()}else if(beats[0]?.said||!one)next();else play()}
   else if(mode==='play'){joined=choir?[...choir]:rounds.flatMap(r=>r.who??[]);round=rounds.length;next()}
  },
  // The last phrase before he goes. Nobody hurries him and no tone can spoil it.
  finale(){mode='last';step=0;beats=[];idle=0;rest=0;status.textContent='Dokonči písničku.';text(3);paint();ui.hidden=!shown},
  get over(){return mode==='last'&&step>=phrases[3].length&&rest>1.9},
  update(dt){
   idle+=dt;rest+=dt;body.since+=dt
   const one=now()
   if(one){
    if(one.begin){one.begin(recent);one.begin=null}
    if(one.notes&&!one.on){
     // Everybody sings from one start, so they stay together to the end.
     one.on=true;one.last=-1;const list=[...one.singers,...one.crowd&&!choir?crowd:[]]
     one.made=list.filter(who=>!voice(who,one.from,one.from+one.end,one.singers.length>1?.8:1,.03))
    }
    const k=syllable(one)
    if(one.notes&&k!==one.last){
     one.last=k
     if(k>=0){
      const note=one.notes[k];lit(k+1);sound(note[1],note)
      for(const who of one.made)made(who,note,.7)
     }
    }
    at+=dt
    if(at>=one.end){
     const heard=!!one.notes;beats.shift();at=0
     if(!beats.length){if(!heard)next();else if(rounds[round].phrase===undefined){round++;next()}else play()}
    }
   }else if(mode==='play'){
    const list=target()
    // Whoever hesitates sees the next button.
    if(step<list.length){
     // Give the ear a single cue. It never advances the player's part.
     if(practice&&!demonstrated&&idle>(missed?.65:4)){
      demonstrated=true;sound(list[step][1],list[step])
     }else if(!practice&&idle>2.4)want(list[step][1])
    }
    else if(rest>min(1.7,sung+.35))remarks()
   }else if(mode==='last'&&step<phrases[3].length&&idle>.6)want(phrases[3][step][1])
   body.press=practice?1-T.MathUtils.smoothstep(body.since,duration*.55,duration):max(0,1-body.since/.42)
   body.extension=damp(body.extension,practice?air:body.open?.125:.02,practice?7:3.2,dt)
   for(const k of ['low','high'])body[k]=damp(body[k],0,1.5,dt)
  },
  cue(){return now()?.cue},
  singing(name){
   const one=now()
   if(one?.notes){const n=one.notes[syllable(one)];return !!n&&one.singers.includes(name)&&at+one.from<n[3]-.12}
   if(mode==='play'||mode==='last')return step>0&&rest<sung&&(name===me&&!choir||mode==='play'&&joined.includes(name))
   return false
  },
  // While the player repeats a phrase, the camera shows who sings with it. The
  // whole song goes from one to another.
  get view(){
   const one=now()??null
   if(Array.isArray(one?.view))return one.view[min(one.view.length-1,Math.floor(at/one.end*one.view.length))]
   return one?one.view??'hra':mode==='play'?rounds[round].view??rounds[round].who??'zpev':'hra'
  },
  body,get round(){return round},get free(){return mode==='free'},get mode(){return mode},get idle(){return idle},get played(){return played},get voices(){return joined.length}
 }
}
