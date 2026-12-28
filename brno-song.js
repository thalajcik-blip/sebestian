// "Hraj, jak ti Pán Bůh vnukne": five buttons of the accordion, two low and
// three high ones, that sound well in any order. In each round the player makes
// a few tones, one more person repeats them and everybody who has joined sings
// the refrain. The words and the tune of the refrain are our own.
import * as T from 'three'

const {min,max,sin,PI}=Math,{damp}=T.MathUtils
// G A C D E, and the lever of the real instrument that moves with each.
const tones=[196,220,261.63,293.66,329.63],levers=[1,3,5,7,8]
const counted=['tři tóny','čtyři tóny','pět tónů'],vowels='aoeao'
// Tone, beats and vowel of each syllable.
const refrain=[
 ['Maria, Matko, znáš všechny cesty,',[[2,1,'a'],[3,1,'i'],[4,1,'a'],[3,1,'a'],[2,1,'o'],[3,1,'a'],[3,1,'e'],[4,1,'i'],[3,1,'e'],[2,2,'i']]],
 ['doveď nás domů, než padne noc.',[[2,1,'o'],[1,1,'e'],[2,1,'a'],[3,1,'o'],[2,1,'u'],[1,1,'e'],[0,1,'a'],[1,1,'e'],[2,3,'o']]]
]
const beat=.43

// voices: how each singer sounds, octave multiplies the tone of the button.
export {refrain}
export function song({touch,audio,me,voices}){
 const ui=document.createElement('section')
 ui.id='tones';ui.className='steering';ui.hidden=true
 ui.setAttribute('aria-label','Hra na harmoniku')
 ui.innerHTML=`<div><p role="status"></p><p class="count"><span aria-hidden="true"></span><output>Hlasy 0/7</output></p></div>
 <nav>${tones.map((_,i)=>`<button class="${i<2?'low':'high'}" aria-label="${i<2?'Hluboký':'Vysoký'} tón ${i<2?i+1:i-1}">${touch?'':`<kbd>${i+1}</kbd>`}<i></i></button>`).join('')}</nav>`
 document.body.append(ui)
 const status=ui.querySelector('p'),dots=ui.querySelector('.count span'),output=ui.querySelector('output'),buttons=[...ui.querySelectorAll('button')]
 let mode='',round=0,tune=[],kept=[],beats=[],at=0,clock=0,idle=0,shown=true,rounds=[],joined=[],played=0,falsetto=false,choir=null,ending=0,rest=0
 // What the body of the player follows.
 const body={key:4,press:0,extension:0,low:0,high:0,since:9,open:false}
 function sound(i){
  audio.reed(tones[i]);body.key=levers[i];body.since=0;body.open=!body.open
  buttons[i].classList.add('held');setTimeout(()=>buttons[i].classList.remove('held'),230)
 }
 function voice(who,i,vowel,length,level=1){
  const {octave,...rest}=voices[who]
  audio.sing(tones[i]*octave,vowel,length,{...rest,level:(rest.level??1)*level})
 }
 function paint(){
  ui.classList.toggle('listening',mode==='listen')
  output.textContent=choir?'Zpívají všichni':`Hlasy ${joined.length}/7`
  const n=mode==='play'?rounds[round].count:mode==='last'?ending:0
  dots.innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<tune.length?'on':''}"></i>`).join('')
 }
 function play(){
  mode=round<rounds.length?'play':'free';tune=[];beats=[];idle=0;played=0
  status.textContent=choir&&mode==='play'?round?'A zase, jak chceš.':'Zahraj '+counted[1]+', jak chceš.':mode==='free'?'Hraj, jak dlouho chceš.':round?`Přidej ${counted[round]}.`:`Zahraj ${counted[0]}, jak ti Pán Bůh vnukne.`
  paint()
 }
 // The neighbour repeats the tune, then all who have joined sing the refrain.
 function answer(){
  // In the cell one of the choir takes over the tune each time.
  const {after,verses=refrain}=rounds[round],who=choir?choir[round%choir.length]:rounds[round].who,own=tune
  if(!choir)kept=own
  mode='listen';at=0
  if(!choir)joined=[...joined,who]
  status.textContent=choir?'Zpívají všichni.':who+' se přidává.'
  beats=[{end:.5},{end:own.length*beat+.6,singers:[who],view:choir?'zpev'+(round+1):who,cue:[0,who,'La, '+'la, '.repeat(own.length-2)+'la…'],notes:own.map((i,n)=>[n*beat,i,n===own.length-1?.7:beat*.95,'a'])}]
  for(const [text,notes] of verses){
   let t=0
   beats.push({cue:[0,'Zpěv',text],singers:[me,...joined],view:choir?'zpev'+(round+1):'zpev',notes:notes.map(([i,n,v])=>{const o=[t,i,n*beat*.97,v];t+=n*beat;return o}),end:t+.12})
  }
  for(const [name,text,view,voice] of after??[])beats.push({end:voice?voice[2]-voice[1]+.15:1.1+text.split(' ').length/2.4,cue:[0,name,text,voice],view})
  round++
  paint()
 }
 function press(i){
  if(!shown||ui.hidden||!['play','free','last'].includes(mode)||mode==='last'&&tune.length>=ending)return
  falsetto=!falsetto
  sound(i);body.low=falsetto?0:1;body.high=falsetto?1:0
  // Once deep down, once in falsetto, and nobody can make out the words.
  audio.sing(tones[i]*(falsetto?2:.5),vowels[played%5],.5,{size:falsetto?1.12:.94,level:falsetto?.55:1})
  played++;idle=0
  if(mode==='play'){tune.push(i);paint();if(tune.length===rounds[round].count)answer()}
  if(mode==='last'){tune.push(i);rest=0;paint();if(tune.length===ending)status.textContent=''}
 }
 buttons.forEach((b,i)=>{
  b.onpointerdown=e=>{e.preventDefault();press(i)}
  // A key or a screen reader presses the button without a pointer.
  b.onclick=e=>{if(!e.detail)press(i)}
  b.oncontextmenu=e=>e.preventDefault()
 })
 addEventListener('keydown',e=>{
  const i=/^(Digit|Numpad)[1-5]$/.test(e.code)?+e.code.at(-1)-1:-1
  if(i>=0&&!e.repeat&&!ui.hidden)press(i)
 })
 const now=()=>mode==='listen'?beats[0]:null
 return {
  // choir: all of them sing from the start and the tune is not kept.
  start(list,all=null){choir=all;rounds=list;round=0;joined=all??[];if(!all)kept=[];Object.assign(body,{press:0,extension:0,low:0,high:0,since:9});play();ui.hidden=!shown},
  stop(){mode='';ui.hidden=true},
  visible(on){shown=on;ui.hidden=!on||!mode},
  // E moves on: out of a refrain into the next round, out of a round to the end.
  skip(){
   if(mode==='listen')play()
   else if(mode==='play'){if(!choir)joined=rounds.map(r=>r.who);round=rounds.length;play()}
  },
  say(text){status.textContent=text},
  // The last n tones before he goes. Nothing can spoil them, nobody joins and
  // the tune of the third round stays the one that is remembered.
  finale(n){mode='last';ending=n;tune=[];beats=[];idle=rest=0;status.textContent='Dokonči písničku.';paint();ui.hidden=!shown},
  get over(){return mode==='last'&&tune.length>=ending&&rest>1.6},
  update(dt){
   clock+=dt;idle+=dt;rest+=dt;body.since+=dt
   const one=now()
   if(one){
    const before=at;at+=dt
    for(const [t,i,length,vowel] of one.notes??[])if(t>=before&&t<at){
     sound(i);body.low=body.high=.35
     for(const who of one.singers)voice(who,i,vowel,length,one.singers.length>1?.75:1)
    }
    if(at>=one.end){beats.shift();at=0;if(!beats.length)play()}
   }
   body.press=max(0,1-body.since/.42)
   body.extension=damp(body.extension,body.open?.125:.02,3.2,dt)
   for(const k of ['low','high'])body[k]=damp(body[k],0,1.5,dt)
  },
  cue(){return now()?.cue},
  singing(name){
   const one=now()
   if(name===me&&mode!=='listen')return body.since<.5
   return !!one?.singers?.includes(name)&&one.notes.some(([t,,length])=>at>=t&&at<t+length*.8)
  },
  body,get round(){return round},get view(){return now()?.view??'hra'},get free(){return mode==='free'},get mode(){return mode},get idle(){return idle},get played(){return played},
  get tune(){return kept},get voices(){return joined.length}
 }
}
