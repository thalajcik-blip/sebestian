// "Růženec v šatlavě": ten beads. The player holds a bead while Šebestián says
// the first half of the prayer and lets it go when he has finished. The second
// half belongs to those who have joined. They only mock him at first, and the
// button for answering back shows that he does not.
import * as T from 'three'
import {blazej,vincek,ferda,matous} from './brno-prisoners.js'

const {min,max}=Math
const whole=[[0,'Zdrávas, Maria, milosti plná, Pán s tebou.'],[.35,'Požehnaná ty mezi ženami a požehnaný plod života tvého, Ježíš,'],[.79,'který pro nás těžký kříž nesl.']]
const reply=[[0,'Svatá Maria, Matko Boží, pros za nás hříšné'],[.57,'nyní i v hodinu smrti naší. Amen.']]
const brief=[[0,'Zdrávas, Maria, milosti plná…']],amen=[[0,'…pros za nás hříšné. Amen.']]
// long: the whole prayer. before and after hold who says what and for how long
// the picture stays, joins the man who kneels down after this bead. Before a
// bead Šebestián says whom it is for. The script gives beads 4 and 8 to nobody.
// A recorded line brings its [file, from, to, decibels] and stays for as long
// as that lasts. The choir file holds the short answer of one, two and three
// men and then the whole one, mixed from their own recordings.
const me='Šebestián'
const prayer={long:['rosary-prayer',.02,12.25,3],brief:['rosary-prayer',12.6,15.45,8.5]}
const choir=[null,['rosary-choir',0,2.9,0],['rosary-choir',3.2,6.1,0],['rosary-choir',6.4,9.3,.5]],together=['rosary-choir',9.6,18.05,-.5],last=['rosary-matous',0,1.65,5]
const beads=[
 {long:true,before:[[me,'Za Ferdův kabát.',1.9,'modlitba',['rosary-lines',0,1.85,2]]],after:[[ferda,'Nahlas, svaťoušku! Ať tě slyší i v nebi!',3.4,'smich',['rosary-lines',1.9,5.75,-4.5]]]},
 {before:[[me,'Za Vinckovu mámu.',2.4,'vincek2',['rosary-lines',5.85,7.5,2.5]]]},
 {long:true,before:[[me,'Za Blažeje. Ať má kde spát.',2.6,blazej,['rosary-lines',7.8,10.45,1]]],after:[[blazej,'To jsem naposled slyšel od mámy.',4.4,blazej,['rosary-lines',10.6,13.05,0.3]]],joins:'blazej'},
 {},
 {before:[[me,'Za Vincka.',1.8,'vincek2',['rosary-lines',13.2,14.35,3]]],after:[[vincek,'Jen abych se zahřál. A kvůli mámě.',3.9,'vincek2',['rosary-lines',14.45,17.6,1.5]]],joins:'vincek'},
 {before:[[me,'Za pana strážníka.',2,'modlitba',['rosary-lines',17.7,19.25,0.7]],[ferda,'Za toho, co tě zavřel?',2.2,ferda,['rosary-lines',19.3,21,0]],[me,'Za toho taky.',1.8,'modlitba',['rosary-lines',21.05,22.3,3]]],after:[[null,'',2.1,'dvere'],[null,'',1.8,'dvere2']]},
 {before:[[me,'Za Ferdu.',1.8,ferda,['rosary-lines',22.75,23.85,8]]],after:[[ferda,'Ten kabát byl po tátovi.',4,ferda,['rosary-lines',24,26.4,7.5]]],joins:'ferda'},
 {},
 {before:[[me,'Za Matouše. A za toho, koho zbil.',3,'ticho',['rosary-lines',26.5,30,4.7]]],after:[[null,'',2.6,'ticho'],[null,'',2.4,'ticho2']]},
 {long:true,last:true,before:[[me,'Za nás za všechny.',2.1,'modlitba',['rosary-lines',30.25,31.8,2.2]]]}
]
// What the panel says while nobody speaks.
const silent={dvere2:'Kroky za dveřmi se zastavily.',ticho:'Matouš zatne pěsti…',ticho2:'…a pak je povolí.'}
const names={blazej,vincek,ferda,matous}
// Vowels of a text, for the murmur until the recordings come.
const murmur=text=>[...text.toLowerCase()].map(c=>({á:'a',a:'a',é:'e',ě:'e',e:'e',í:'i',i:'i',ý:'i',y:'i',ó:'o',o:'o',ú:'u',ů:'u',u:'u'})[c]).filter(Boolean)

export function rosary({audio,touch}){
 const ui=document.createElement('section')
 ui.id='rosary';ui.className='steering';ui.hidden=true;ui.setAttribute('aria-label','Růženec')
 ui.innerHTML=`<div><p role="status"></p><p class="string"><span aria-hidden="true">${'<i></i>'.repeat(10)}</span><output></output></p></div>
 <nav><button class="bead" aria-label="Držet zrno"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="rail" cx="50" cy="50" r="44"/><circle class="ring" cx="50" cy="50" r="44" pathLength="100"/></svg><b></b></button><button class="retort" hidden>Odseknout</button></nav>`
 document.body.append(ui)
 const status=ui.querySelector('p'),string=[...ui.querySelectorAll('.string i')],output=ui.querySelector('output'),bead=ui.querySelector('.bead'),ring=ui.querySelector('.ring'),retort=ui.querySelector('.retort')
 let mode='',n=0,t=0,held=false,shown=true,joined=[],tries=0,said=0,beats=[],swallowed=0,rest=0,prayed=false
 const voices=audio.voices,has=line=>!!line&&!!voices?.has(line[0]),lasts=(line,unheard,rest)=>line&&voices?voices.length(line,unheard,rest):unheard
 const now=()=>beads[n],prays=()=>now().long?prayer.long:prayer.brief,first=()=>lasts(prays(),now().long?7.6:2.3,0)
 // A line, with the picture staying a moment longer than the voice.
 const line=([name,text,end,view,voice],rest)=>({end:lasts(voice,end,rest),view,voice,spoken:has(voice)?voice[2]-voice[1]:0,cue:name&&[0,name,text,voice],singers:name?[name]:[]})
 // The ring and the subtitles keep to the recording.
 function follow(){const heard=voices?.time;if(heard!=null&&t>.3&&Math.abs(heard-t)>.12&&Math.abs(heard-t)<2)t=heard}
 const voiceOf={[me]:[146.8,.96,0],[blazej]:[110,.98,-.3],[vincek]:[164.8,1.04,.15],[ferda]:[130.8,1.03,.35],[matous]:[98,.84,.05]}
 function hum(who,text,from,to,at,level){
  // One syllable after another on a single tone, the last one lower.
  const list=murmur(text),i=Math.floor((at-from)/(to-from)*list.length)
  if(i===said||i<0||i>=list.length)return
  said=i
  for(const [k,one] of who.entries()){const [hz,size,side]=voiceOf[one];audio.sing(hz*(i>list.length-3?.89:1),list[i],min(.32,(to-from)/list.length*.95),{size,side,level:level*(.8+.2*((i*7)%3)/2),delay:.012*k})}
 }
 const part=(lines,f)=>{let i=lines.findLastIndex(([a])=>f>=a);i=max(0,i);return [lines[i][0],lines[i+1]?.[0]??1,lines[i][1],i]}
 function paint(){
  string.forEach((s,i)=>s.className=i<n?'on':i===n?'now':'')
  output.textContent=`Hlasy ${3+joined.length}/7`
  bead.classList.toggle('held',mode==='hold'||mode==='full')
  bead.classList.toggle('wanted',mode==='wait');bead.classList.toggle('full',mode==='full')
  ring.style.strokeDasharray=`${mode==='hold'?min(1,t/first())*100:mode==='full'?100:0} 100`
  bead.disabled=mode==='listen'
 }
 const how=touch?'Drž zrno':'Drž zrno nebo mezerník'
 // First whom the bead is for, then the prayer.
 function turn(){
  prayed=false;beats=(now().before??[]).map(b=>({...line(b,.35),intent:true}))
  if(beats.length){mode='listen';enter();paint()}else wait()
 }
 function wait(){mode='wait';t=0;said=-1;status.textContent=n===0?how+', dokud Šebestián nedomluví.':tries?'Ještě nedomluvil. Zkus to znovu.':how+'.';paint()}
 function press(){
  if(!shown||ui.hidden||mode!=='wait')return
  held=true;mode='hold';t=0;said=-1;status.textContent='Šebestián se modlí…';paint()
 }
 function release(){
  if(!held)return
  held=false
  if(mode==='hold'){
   // A breath too early is still fine.
   if(t<first()-.35){tries++;voices?.stop();wait();return}
   answer()
  }else if(mode==='full')answer()
 }
 function answer(){
  const one=now();prayed=true;tries=0;mode='listen';t=0;said=-1;beats=[]
  const who=joined.map(id=>names[id]),lines=one.long?reply:amen
  if(one.last)beats.push({end:5.2,joins:'matous',view:matous},{end:lasts(together,6.4,.1),lines:reply,singers:who,view:'vsichni',voice:together},{...line([matous,'Amen.',3.2,matous,last],1.7),amen:true})
  else if(who.length){const voice=one.long?together:choir[who.length];beats.push({end:lasts(voice,one.long?5.4:1.8,.1),lines,singers:who,view:one.long||who.length>1?'spolu':who[0],voice})}
  else beats.push({end:one.long?2.2:1.3,view:'modlitba',quiet:true})
  for(const b of one.after??[]){const jeer=b[3]==='smich';beats.push({...line(b,jeer?.6:1.3),jeer,laugh:jeer,joins:one.joins})}
  status.textContent=who.length?'':'Nikdo neodpovídá.'
  enter();paint()
 }
 function enter(){
  const b=beats[0];said=-1;t=0
  retort.hidden=!b?.jeer;swallowed=0
  if(b?.joins&&!joined.includes(b.joins)){joined.push(b.joins);rest=0;api.onjoin(b.joins)}
  if(b?.singers?.length&&b.lines)status.textContent=b.singers.length>1?'Odpovídají '+['','','dva','tři','čtyři'][b.singers.length]+' hlasy.':'Odpovídá jeden hlas.'
  else if(!b?.quiet)status.textContent=!b?.cue&&silent[b?.view]||''
  if(b?.view==='dvere')api.onsteps()
 }
 bead.onpointerdown=e=>{e.preventDefault();press();try{bead.setPointerCapture(e.pointerId)}catch{}}
 bead.onpointerup=bead.onpointercancel=release;bead.oncontextmenu=e=>e.preventDefault()
 retort.onclick=()=>{if(!beats[0]?.jeer)return;retort.hidden=true;swallowed=2.4;beats[0].end=max(beats[0].end,t+2.6,beats[0].spoken+1.6);status.textContent='Šebestián se nadechne… a pokračuje.'}
 addEventListener('keydown',e=>{if(e.code==='Space'&&!ui.hidden){e.preventDefault();if(!e.repeat)press()}})
 addEventListener('keyup',e=>{if(e.code==='Space'){if(!ui.hidden)e.preventDefault();release()}})
 // A key or a finger let go outside the window counts as letting go.
 addEventListener('blur',release)
 const api={
  onjoin(){},ondone(){},onlaugh(){},onsteps(){},
  start(){n=0;joined=[];tries=0;beats=[];held=false;ui.hidden=!shown;turn()},
  stop(){if(mode)voices?.stop();mode='';ui.hidden=true;held=false},
  visible(on){shown=on;ui.hidden=!on||!mode;if(!on)release()},
  update(dt){
   if(!mode)return
   t+=dt;rest+=dt
   if(mode==='hold'||mode==='full'){
    if(mode==='hold')follow()
    const f=t/first(),lines=now().long?whole:brief
    if(f<1&&!has(prays())){const [a,b,text]=part(lines,f);hum([me],text,a*first(),b*first(),t,.34);const i=part(lines,f)[3];if(i!==api.line){api.line=i;said=-1}}
    if(mode==='hold'&&f>=1){mode='full';status.textContent='Pusť zrno.'}
    paint();return
   }
   if(mode!=='listen')return
   const b=beats[0]
   if(b.voice)follow()
   if(b.jeer&&!b.laughed&&t>(b.spoken||1)-.3){b.laughed=true;api.onlaugh()}
   if(b.lines&&b.singers.length&&!has(b.voice)){const [a,c,text,i]=part(b.lines,min(.999,t/b.end));if(i!==api.line){api.line=i;said=-1}hum(b.singers,text,a*b.end,c*b.end*.96,t,.3/Math.sqrt(b.singers.length))}
   if(t<b.end)return
   beats.shift()
   if(beats.length){enter();paint();return}
   retort.hidden=true
   if(!prayed){wait();return}
   if(++n>=beads.length){mode='';ui.hidden=true;api.ondone();return}
   turn()
  },
  cue(){
   if(mode==='hold')return [0,me,part(now().long?whole:brief,min(.999,t/first()))[2],prays()]
   if(mode!=='listen')return
   const b=beats[0]
   if(b.lines&&b.singers.length)return [0,b.singers.length>1?'Vězni':b.singers[0],part(b.lines,min(.999,t/b.end))[2],b.voice]
   return b.cue&&!(swallowed&&t>max(b.spoken,b.end-2.4))?b.cue:undefined
  },
  singing(name){
   // A single recorded speaker follows his own voice instead.
   if(name===me)return mode==='hold'&&!has(prays())
   const b=mode==='listen'&&beats[0]
   return !!b&&!!b.singers?.includes(name)&&(b.lines?!has(b.voice)||b.singers.length>1:!b.spoken&&t<b.end*.75)
  },
  get view(){return mode==='listen'?beats[0].view:joined.length>1?'spolu':'modlitba'},
  get laugh(){return mode==='listen'&&!!beats[0].laugh},get since(){return rest},get amen(){return mode==='listen'&&!!beats[0].amen},
  get joined(){return joined},get mode(){return mode},get bead(){return n},line:0
 }
 return api
}
