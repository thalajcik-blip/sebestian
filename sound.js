import {volume} from './settings.js'
import {narrator} from './narrator.js?games'
import {pastoral} from './pastoral.js?levels'
import {playAccordion} from './accordion-track.js'
import {cx,cz} from './chapel.mjs'
import {meowSamples} from './meow.js'
import {yardVoices} from './poultry-audio.js?animals'
import {grassMargin} from './terrain.js?houses'

const random=(a,b)=>a+Math.random()*(b-a)
const clamp=x=>Math.min(1,Math.max(0,x))

export function soundscape(trees,audioContext,spring=false,chapterScore=null,voices=null){
 let accordionBuffer, yard,catCall,chime,channel,decoded
 // One-second slots: meow, six calm clucks, four startled calls.
 // Sources: meow, freesound_community-chicken-clucking-shortened-34245,
 // and alex_jauk-chicken-noise-196746.
 const animals={buffer:null}
 const animalData=fetch('yard-animals.mp3').then(r=>{
  if(!r.ok)throw new Error(r.statusText)
  return r.arrayBuffer()
 }).catch(err=>console.warn('Animal recordings unavailable',err))
 const recording=fetch('church-bell.mp3').then(r=>r.arrayBuffer())
 let meter,samples,peak=0,steps=0,taps=0,grassSteps=0
 let dialogueTrack=null,voiceMeter,voiceSamples,spectrum
 let ctx,master,sounds,tunes,talk,speech,score,noise,nextSong=0,enabled=true,playing=false,heading=0
 const grove=trees.filter(([x,z])=>Math.abs(x)<9&&Math.abs(z)<17)
 function voice(source,time,duration,volume,pan,attack=.006,loop=false){
  const gain=ctx.createGain(),stereo=ctx.createStereoPanner()
  stereo.pan.value=pan
  source.connect(gain).connect(stereo).connect(duration?score.effects:sounds)
  gain.gain.value=volume
  if(!loop){
   gain.gain.setValueAtTime(0,time)
   gain.gain.linearRampToValueAtTime(volume,time+attack)
   gain.gain.exponentialRampToValueAtTime(.00001,time+duration)
  }
  return gain
 }
 function air(t,hz,q,volume,pan,duration,attack=.006){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  src.buffer=noise
  src.loop=true
  filter.type='bandpass'
  filter.frequency.value=hz
  filter.Q.value=q
  src.connect(filter)
  const gain=voice(filter,t,duration,volume,pan,attack,!duration)
  src.start(t,random(0,noise.duration))
  if(duration)src.stop(t+duration)
  return gain
 }
 function note(t,start,peak,end,duration,volume,pan,attack=.004){
  const osc=ctx.createOscillator()
  osc.frequency.setValueAtTime(start,t)
  osc.frequency.exponentialRampToValueAtTime(peak,t+duration*.36)
  osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  voice(osc,t,duration,volume,pan,attack)
  osc.start(t);osc.stop(t+duration)
 }
 function init(){
  ctx=audioContext||new AudioContext()
  animalData.then(data=>data&&ctx.decodeAudioData(data)).then(buffer=>{
   animals.buffer=buffer
  }).catch(err=>console.warn('Animal audio decode failed',err))
  // Chapter II hears the dance music in Šebestián's memories.
  if(!spring||voices)fetch('accordion.mp3').then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
   .then(buffer=>{accordionBuffer=buffer})
   .catch(err=>console.error('Accordion recording unavailable',err))
  decoded=recording.then(data=>ctx.decodeAudioData(data)).then(buffer=>{chime=buffer})
    .catch(err=>console.error('Bell recording unavailable',err))
  master=ctx.createGain()
  master.gain.value=0
  master.connect(ctx.destination)
  sounds=volume(ctx,'effects',master)
  tunes=volume(ctx,'music',master)
  talk=volume(ctx,'voices',master)
  speech=narrator(ctx,talk,location.search.includes("stats"))
  score=chapterScore??pastoral(ctx,sounds,tunes)
  chapterScore?.output.connect(master)
  if(chapterScore)monitorVoice(chapterScore.meter)
  if(voices){voices.output.connect(master);monitorVoice(voices.meter)}
  if(location.search.includes('stats')){
   meter=ctx.createAnalyser()
   meter.fftSize=2048
   samples=new Float32Array(meter.fftSize)
   master.connect(meter)
  }
  noise=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=random(-1,1)
  // Independent, slow gusts in the canopy on each side.
  for(const [hz,level,pan] of [[225,.18,0],[850,.043,-.66],[1490,.026,.64],[3700,.009,-.32]]){
   const wind=air(ctx.currentTime,hz,.75,level,pan,0)
   const lfo=ctx.createOscillator(),depth=ctx.createGain()
   lfo.frequency.value=random(.055,.19)
   depth.gain.value=level*.48
   lfo.connect(depth).connect(wind.gain)
   lfo.start()
  }
  yard=yardVoices(ctx,score.effects,!!meter,animals)
  nextSong=ctx.currentTime+.65
 }
 function play(active){
  playing=active
  if(dialogueTrack)dialogueTrack.muted=!active||!enabled||document.hidden
  if(active&&enabled&&!ctx&&window.AudioContext)init()
  if(!ctx)return
  const audible=playing&&enabled&&!document.hidden
  chapterScore?.play(playing&&!document.hidden)
  voices?.play(playing&&!document.hidden)
  speech.play(audible)
  if(audible)ctx.resume().catch(()=>{})
  master.gain.setTargetAtTime(audible?.76:0,ctx.currentTime,audible?.12:.018)
 }
 document.addEventListener('visibilitychange',()=>play(playing))
 function ring(lead){
  if(!ctx){
   const start=performance.now()/1000+lead
   return ()=>performance.now()/1000-start
  }
  const start=ctx.currentTime+lead
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  gain.gain.value=0
  src.connect(gain).connect(pan).connect(sounds)
  channel={gain,pan,start}
  if(meter){
   channel.analyser=ctx.createAnalyser()
   channel.data=new Float32Array(channel.analyser.fftSize)
   pan.connect(channel.analyser)
  }
  src.onended=()=>{if(channel?.gain===gain)channel=null;pan.disconnect()}
  function begin(){
   const offset=Math.max(0,ctx.currentTime-start)
   if(!chime||offset>=chime.duration)return
   src.buffer=chime
   src.start(Math.max(start,ctx.currentTime),offset)
  }
  if(chime)begin()
  else decoded.then(begin)
  return ()=>ctx.currentTime-start
 }
 function update(pos,yaw,solo){
  speech?.update()
  if(ctx&&playing&&enabled&&!document.hidden)score.update(solo,channel&&ctx.currentTime>=channel.start-.15,!!dialogueTrack||speech.speaking||voices?.time!=null)
  if(channel){
   const dx=cx-pos.x,dz=cz-pos.z,d=Math.hypot(dx,dz,7)
   if(channel.analyser&&pos.z>1){
    channel.analyser.getFloatTimeDomainData(channel.data)
    const peak=Math.max(...channel.data)
    if(peak>.06){
     console.info('Bell in yard: peak, distance, x, z',peak,d,pos.x,pos.z)
     channel.analyser=null
    }
   }
   channel.gain.gain.setTargetAtTime(.87/(1+.055*(d-7)),ctx.currentTime,.045)
   channel.pan.pan.setTargetAtTime(.75*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d,ctx.currentTime,.045)
  }
  if(meter){
   meter.getFloatTimeDomainData(samples)
   for(const v of samples)peak=Math.max(peak,Math.abs(v))
  }
  heading=yaw
  if(!ctx||!playing||!enabled||document.hidden||ctx.currentTime<nextSong||!grove.length)return
  const [x,z]=grove[Math.floor(random(0,grove.length))]
  const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz)
  const pan=.86*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d)
  const high=Math.random()<.54,base=high?random(2600,3400):random(1450,2000)
  const level=.038/(1+d*.14)
  let t=ctx.currentTime
  for(let i=0,n=Math.floor(random(2,6));i<n;i++){
   const f=base*random(.89,1.14),len=high?random(.07,.14):random(.16,.27)
   note(t,f,high?f*1.23:f*.86,f*random(.7,1.16),len,level*random(.6,1),pan,len*.24)
   note(t,f*2,f*2.15,f*1.8,len,level*.08,pan,len*.19)
   t+=len+random(.025,.16)
  }
  nextSong=t+(spring?random(.7,2.7):random(1.6,5.6))
 }
 function contact(pos,angle,side,run,pace){
  if(!ctx||!playing||!enabled||document.hidden)return
  const lateral=side<0?.355:.094,forward=side<0?.55:.32
  const x=pos.x+side*lateral*Math.cos(angle)+forward*Math.sin(angle)
  const z=pos.z-side*lateral*Math.sin(angle)+forward*Math.cos(angle)
  const grass=Math.hypot(x-2,z+8)>1.65?clamp((grassMargin(x,z)+.25)/.53):0
  const t=ctx.currentTime,pan=.21*side*Math.cos(angle-heading)
  const strength=random(.84,1.1)*pace*(1+.35*run)
  steps++
  if(grass>.5)grassSteps++
  // Soft sole impact followed by the surface brushing against the toes.
  note(t,random(134,165),82,51,.118,.115*strength,pan)
  air(t,random(270,420),.86,.64*strength,pan,.154)
  air(t+.013,random(950,1520),1.2,.23*strength*(1-grass),pan,.174,.012)
  air(t+.008,random(2400,3700),.9,.125*strength*grass,pan,.29,.036)
  for(let i=0;i<9;i++){
   air(t+random(.006,.106),random(1450,4900),2,random(.028,.095)*strength,pan,random(.012,.047),.002)
  }
  if(!spring&&side<0&&run<.05){
   taps++
   const tap=.064*strength*(1-.64*grass)
   const p=.36*Math.cos(angle-heading)
   air(t,1750,1.4,4*tap,p,.058,.001)
   for(const f of [493,1172,2310])note(t,f,f,f*.98,.083,tap*493/f,p,.001)
  }
 }
 function meow(p,listener,pitch=1){
  if(!ctx||!playing||!enabled||document.hidden)return
  if(!animals.buffer&&!catCall){
   const data=meowSamples(ctx.sampleRate)
   catCall=ctx.createBuffer(1,data.length,ctx.sampleRate)
   catCall.copyToChannel(data,0)
  }
  const dx=p.x-listener.x,dz=p.z-listener.z,d=Math.hypot(dx,dz)
  const pan=.83*(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.max(.7,d)
  const src=ctx.createBufferSource()
  src.buffer=animals.buffer||catCall
  src.playbackRate.value=pitch*random(.96,1.04)
  voice(src,ctx.currentTime,1,(animals.buffer?.39:.16)/(1+.24*d),pan,0,true)
  src.start(0,0,1)
  if(meter)console.info('Cat meow',animals.buffer?'recorded':'fallback',d,pan)
 }
 function poultry(id,p,running,listener,dt){
  if(yard&&playing&&enabled&&!document.hidden)yard(id,p,running,listener,heading,dt)
 }
 function wellPan(p,x){
  return .72*((x-p.x)*Math.cos(heading)-(-8-p.z)*Math.sin(heading))/Math.max(.7,Math.hypot(x-p.x,-8-p.z))
 }
 function creak(loaded,p){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,pan=wellPan(p,3.38),f=random(174,227)*(loaded?.78:1)
  const duration=random(.24,.36)
  // Correlated harmonics follow the same uneven stick-slip motion.
  for(const k of [1,2,3,5]){
   const osc=ctx.createOscillator()
   osc.frequency.setValueCurveAtTime(Float32Array.from([1,.96,1.14,1.12,1.25,1.21,.93,.87],v=>v*f*k),t,duration)
   voice(osc,t,duration,.094/(k**.8),pan,.042)
   osc.start(t);osc.stop(t+duration)
  }
  air(t,610,2.4,.39,pan,duration,.045)
  air(t+.07,1450,4,.21,pan,.24,.032)
  note(t+.19,104,75,60,.13,.062,pan)
 }
 function pour(duration){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  air(t,1850,.68,.34,0,duration,.045)
  for(let i=0;i<duration-.09;i+=.046){
   const f=330+180*i/duration+Math.random()*270
   note(t+i,f*.65,f*1.6,f,.09,.047,0)
  }
 }
 function splash(p){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,pan=wellPan(p,2)
  note(t,178,78,58,.38,.26,pan)
  air(t,540,.75,1.45,pan,.63,.025)
  air(t+.035,2940,.55,.56,pan,.52,.06)
  for(let i=0;i<32;i++){
   const u=random(0,1),f=random(285,1140)
   note(t+.04+u*.72,f,f*1.72,f*2.15,random(.055,.175),.053*(1-.72*u),pan+random(-.12,.12))
  }
 }
 // A puff of breath over the water. Stronger ones are longer and brighter.
 function breath(power){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  air(t,520+420*power,.8,.2+.5*power,0,.24+.3*power,.05)
  air(t+.02,2100+900*power,.6,.07+.16*power,0,.2+.24*power,.06)
 }
 // A pair of small hands, or the whole class.
 function clap(all){
  if(!ctx||!playing||!enabled||document.hidden)return
  for(let i=0;i<(all?9:2);i++)air(ctx.currentTime+random(0,all?.035:.008),random(1050,1900),1.1,all?.2:.3,random(-.5,.5),random(.05,.09),.002)
 }
 // A soft plucked note, a step higher for every apple in a row.
 function pluck(n){
  if(!ctx||!playing||!enabled||document.hidden)return
  const hz=392*2**([0,2,4,7,9,12,14,16,19,21,24,24,28][n]/12),t=ctx.currentTime
  note(t,hz,hz,hz*.998,.34,.1,0,.003)
  note(t,hz*2,hz*2,hz*2,.17,.035,0,.003)
 }
 // Iron answers the hammer, a step higher with every hit in a row.
 function nail(streak,home){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,hz=880*2**([0,2,4,7,9,12,14,16][Math.min(streak,8)-1]/12)
  note(t,hz,hz,hz*.995,.3,.09,0,.002)
  note(t,hz*2.76,hz*2.76,hz*2.74,.13,.04,0,.002)
  if(home)note(t+.02,132,96,61,.26,.24,0)
 }
 // One short line of a quill on paper.
 function scratch(){
  if(!ctx||!playing||!enabled||document.hidden)return
  for(let i=0;i<5;i++)air(ctx.currentTime+i*.066+random(0,.02),random(3400,5600),1.7,random(.05,.1),random(-.15,.15),random(.045,.08),.012)
 }
 // A small wooden tick when the breath is just right.
 function ready(){
  if(!ctx||!playing||!enabled||document.hidden)return
  note(ctx.currentTime,880,1180,1120,.14,.11,0,.005)
 }
 function quack(){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  for(let i=0;i<3;i++)for(const k of [1,2,3,4])note(t+i*.17,250*k,325*k,205*k,.13,.085/k*(1-.2*i),0,.012)
 }
 function rustle(){
  if(!ctx||!playing||!enabled)return
  for(let i=0;i<5;i++){
   const t=ctx.currentTime+.12+i*.168
   air(t,random(1500,2900),.7,.32-i*.042,random(-.32,.32),.43,.07)
  }
 }
 function thud(){
  if(!ctx||!playing||!enabled)return
  note(ctx.currentTime,168,85,57,.16,.17,0)
  air(ctx.currentTime,780,1,.45,0,.16)
 }
 // Retune the isolated opening G of the bench performance. Fade out
 // before the second attack, even when playing a lower, slower note.
 function reed(n){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,frequency=[261.63,293.66,329.63,349.23,392,440][n-1]
  if(!accordionBuffer||voices){
   note(t,frequency,frequency,frequency,.42,.14,0,.03)
   note(t,frequency*2,frequency*2,frequency*2,.4,.055,0,.03)
   return
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=accordionBuffer
  src.playbackRate.value=frequency/393.75
  src.connect(gain).connect(score.effects)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.9,t+.014)
  gain.gain.setValueAtTime(.9,t+.235)
  gain.gain.linearRampToValueAtTime(0,t+.34)
  src.start(t,.493)
  src.stop(t+.35)
 }
 // The left hand of the accordion, a bass note and then its chord.
 function bass(chord,low){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,tones={C:[130.81,164.81,196],F:[87.31,174.61,220],G:[98,146.83,246.94]}[chord]
  if(low)for(const [k,v] of [[1,.15],[2,.07],[3,.03]])note(t,tones[0]*k,tones[0]*k,tones[0]*k,.42,v,-.15,.02)
  else for(const hz of tones)for(const [k,v] of [[1,.035],[2,.022],[3,.01]]){const f=(hz<120?hz*2:hz)*k;note(t,f,f,f,.24,v,-.15,.02)}
 }
 function gateSound(shut){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  if(shut){
   note(t,122,84,53,.28,.105,0)
   air(t,630,1,.21,0,.14)
  }else{
   air(t,710,1.2,.073,0,.68,.09)
   for(const n of [1,2,4])note(t,146*n,218*n,175*n,.64,.023/n,0,.12)
  }
 }
 function chop(stage){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  if(stage==='swing')return air(t,870,.65,.19,.15,.22,.16)
  note(t,179,116,68,.21,.23,0)
  air(t,560,1,.48,0,.115)
  if(stage==='split'){
   for(const delay of [0,.025,.062])air(t+delay,2400+delay*23000,1,.36,0,.064)
   for(const side of [-1,1])note(t+.49+side*.012,235+side*35,180,95,.15,.11,side*.4)
  }
 }
 function purr(){
  if(!ctx||!playing||!enabled||document.hidden)return
  const start=ctx.currentTime+.41
  for(let i=0;i<35;i++){
   const t=start+i*.041
   const level=.021+.015*Math.sin(i*.22)**2
   note(t,124,111,85,.088,level,0,.012)
   note(t,241,221,180,.052,level*.35,0,.006)
  }
 }
 function discovery(complete){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  for(const [i,f] of (complete?[659,988,1318]:[659,880]).entries()){
   note(t+i*.105,f,f,f,.52,.064,0,.009)
  }
 }
 function packSound(type){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  if(type==='paper'){
   air(t,2300,.65,.13,.15,.29,.05)
   air(t+.07,4200,.8,.065,0,.24,.055)
  }else if(type==='open'){
   note(t,246,326,203,.41,.035,-.2,.06)
   air(t,880,2,.073,-.2,.5,.07)
  }else{
   note(t,145,93,59,.17,.13,-.1)
   air(t,460,.8,.31,-.1,.16)
   if(type==='close')note(t+.05,1720,1640,1390,.13,.048,0)
  }
 }
 function lockSound(keys){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  if(keys){
   for(const [i,hz] of [1670,2310,1920,2980,1670,2570].entries()){
    const on=t+i*.047
    note(on,hz,hz,hz*.995,.31,.053,.08,.002)
    note(on,hz*1.52,hz*1.52,hz*1.51,.19,.018,.08,.002)
   }
  }else{
   air(t,890,1.3,.77,0,.14,.004)
   note(t,370,240,136,.17,.13,0)
   air(t+.085,1950,1,.69,0,.1,.002)
   note(t+.085,634,510,490,.19,.086,0,.002)
  }
 }
 function stats(){
  if(score)console.info('Morning Pastoral gain',score.volume)
  console.info('Game mix peak, total steps, grass steps, staff taps',peak,steps,grassSteps,taps)
  peak=0
 }
 function monitorVoice(analyser){
  voiceMeter=analyser
  voiceMeter.fftSize=1024
  voiceMeter.smoothingTimeConstant=.26
  spectrum=new Float32Array(voiceMeter.frequencyBinCount)
  voiceSamples=new Float32Array(voiceMeter.fftSize)
 }
 function dialogue(track){
  dialogueTrack=track
  speech?.clear()
  if(track){
   track.volume=.92;track.muted=!enabled||!playing
   if(ctx){
    monitorVoice(ctx.createAnalyser())
    ctx.createMediaElementSource(track).connect(voiceMeter).connect(talk)
   }
  }else{
   voiceMeter?.disconnect()
   voiceMeter=null
  }
 }
 // Estimate vowel openness and rounding from the two lower formant bands.
 // Attenuate sibilants and breaths even if their overall level is high.
 function articulation(){
  if(!voiceMeter)return {open:0,round:0}
  voiceMeter.getFloatTimeDomainData(voiceSamples)
  let power=0
  for(const sample of voiceSamples)power+=sample*sample
  const rms=Math.sqrt(power/voiceSamples.length)
  if(rms<.009)return {open:0,round:0}
  voiceMeter.getFloatFrequencyData(spectrum)
  const hz=ctx.sampleRate/voiceMeter.fftSize
  let low=0,mid=0,high=0,hiss=0
  for(let i=1;i<spectrum.length&&i*hz<6500;i++){
   const f=i*hz,energy=10**(spectrum[i]/10)
   if(f<370)low+=energy
   else if(f<1050)mid+=energy
   else if(f<3000)high+=energy
   else hiss+=energy
  }
  const total=low+mid+high+hiss+1e-10
  const level=clamp((rms-.009)*12.5)*(1-hiss/total)
  return {open:level*(.39+.61*clamp(3*mid/total)),
   round:level*clamp(1-6*high/total)*clamp(2*low/total)}
 }
 // Remember only accepted lines. A busy channel must not consume a proximity cue.
 const heard=new Set()
 function say(...args){return !dialogueTrack&&speech?.say(...args)}
 function once(name,group=name,ambient=true){
  if(!heard.has(name)&&say(name,group,ambient)){heard.add(name);return true}
  return false
 }
 return {
  voices,
  cue:(name,mode)=>!dialogueTrack&&speech?.cue(name,mode),
  stopCues:()=>speech?.stopCues(),
  get inCue(){return !!speech?.inCue},
  purr,discovery,gateSound,chop,reed,get enabled(){return enabled},packSound,dialogue,articulation,say,once,lockSound,music:(offset,level)=>accordionBuffer&&ctx.state==='running'?playAccordion(ctx,tunes,accordionBuffer,offset,level):null,play,ring,rustle,breath,ready,scratch,nail,clap,pluck,bass,quack,thud,creak,splash,pour,update,contact,poultry,meow,stats,toggle(){enabled=!enabled;play(playing);return enabled}}
}
