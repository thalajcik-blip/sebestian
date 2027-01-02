import {volume} from './settings.js'
import {narrator} from './narrator.js?games'
import {pastoral,medley} from './pastoral.js?levels'
import {playAccordion} from './accordion-track.js'
import {cx,cz} from './chapel.mjs'
import {meowSamples} from './meow.js'
import {yardVoices} from './poultry-audio.js?animals'
import {grassMargin} from './terrain.js?houses'

const random=(a,b)=>a+Math.random()*(b-a)
const clamp=x=>Math.min(1,Math.max(0,x))

// spring is false in the farewell, true in chapters I and II and 'town' in Brno,
// 'cottage' in Borkov,
// where he walks on stone and people murmur.
export function soundscape(trees,audioContext,spring=false,chapterScore=null,voices=null){
 let accordionBuffer, yard,catCall,chime,channel,decoded
 // One-second slots: meow, six calm clucks, four startled calls.
 // Sources: meow, freesound_community-chicken-clucking-shortened-34245,
 // and alex_jauk-chicken-noise-196746.
 const animals={buffer:null}
 // The scene comes first, sounds may arrive while it is being built.
 const animalData=fetch('yard-animals.mp3',{priority:'low'}).then(r=>{
  if(!r.ok)throw new Error(r.statusText)
  return r.arrayBuffer()
 }).catch(err=>console.warn('Animal recordings unavailable',err))
 // Short recorded sounds. Each function below keeps its synthesized version
 // for a file that is missing or still loading.
 const recorded={},town=spring==='town',cottage=spring==='cottage'
 const names=['well-crank','bucket-splash','water-pour','steps-dirt','steps-grass','barn-gate','page','quill']
 // The farewell never steps inside.
 if(town)names.push('steps-paving','steps-boots','staff','gathering','keys-lock')
 else if(spring)names.push('steps-wood','clap','stove','room-day','pond')
 // Only chapter I races boats and goes to school.
 if(spring&&!voices&&!town)names.push('blow','ducks','classroom','hammer','gathering','stork','hedgehog-steps','hedgehog-sniff')
 // Firewood, apples, the house keys and the tomcat belong to the farewell. The
 // constable in Brno borrows the keys.
 if(!spring||town||cottage)names.push('case-open','case-close','case-down')
 if(cottage)names.push('steps-snow','axe-split','axe-knock')
 if(!spring)names.push('axe-split','axe-knock','apple-tree','apple-thud','keys-lock','purr')
 const recordedData=names.map(name=>[name,fetch('sound-'+name+'.mp3',{priority:'low'}).then(r=>{
  if(!r.ok)throw new Error(r.statusText)
  return r.arrayBuffer()
 }).catch(err=>console.warn('Recorded sound unavailable',name,err))])
 let crankTake=null,crankCount=0,lastStep=-1,pageCount=0,blowCount=0,quackCount=0,clapCount=0,quillCount=0,chopCount=0,shakeCount=0,thudCount=0,purrCount=0
 const recording=fetch('church-bell.mp3',{priority:'low'}).then(r=>r.arrayBuffer())
 let meter,samples,peak=0,steps=0,taps=0,grassSteps=0
 let dialogueTrack=null,voiceMeter,voiceSamples,spectrum
 let ctx,master,outside,open=1,sounds,tunes,talk,speech,score,cellar,noise,nextSong=0,enabled=true,playing=false,heading=0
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
  gain.stereo=stereo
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
 // Plays part of a recorded sound with short fades at both ends.
 function excerpt(buffer,t,offset,duration,volume,pan,rate=1,fade=.03,room=null){
  const source=ctx.createBufferSource(),gain=voice(source,t,1,volume,pan,0,true)
  source.buffer=buffer;source.playbackRate.value=rate
  const length=Math.min(duration,(buffer.duration-offset)/rate)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+Math.min(fade,.03))
  gain.gain.setValueAtTime(volume,t+length-fade);gain.gain.linearRampToValueAtTime(0,t+length)
  source.onended=()=>gain.disconnect()
  source.start(t,offset);source.stop(t+length)
  if(room)gain.stereo.connect(room)
 }
 function init(){
  ctx=audioContext||new AudioContext()
  animalData.then(data=>data&&ctx.decodeAudioData(data)).then(buffer=>{
   animals.buffer=buffer
  }).catch(err=>console.warn('Animal audio decode failed',err))
  for(const [name,loading] of recordedData)loading.then(data=>data&&ctx.decodeAudioData(data)).then(buffer=>{
   recorded[name]=buffer
  }).catch(err=>console.warn('Recorded sound decode failed',name,err))
  // Chapter II hears the dance music in Šebestián's memories.
  if(!spring||voices||town)fetch('accordion.mp3',{priority:'low'}).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
   .then(buffer=>{accordionBuffer=buffer})
   .catch(err=>console.error('Accordion recording unavailable',err))
  decoded=recording.then(data=>ctx.decodeAudioData(data)).then(buffer=>{chime=buffer})
    .catch(err=>console.error('Bell recording unavailable',err))
  master=ctx.createGain()
  master.gain.value=0
  master.connect(ctx.destination)
  sounds=volume(ctx,'effects',master)
  // Wind, bell and everything else that a closed room keeps out.
  outside=ctx.createGain();outside.gain.value=open;outside.connect(sounds)
  tunes=volume(ctx,'music',master)
  talk=volume(ctx,'voices',master)
  speech=narrator(ctx,talk,location.search.includes("stats"))
  score=chapterScore??(cottage?medley(ctx,sounds,tunes,{yard:['chapter-five-music-yard.mp3',177.1],journey:['chapter-five-music-journey.mp3',177.1],winter:['chapter-five-music-winter.mp3',140],parlour:['chapter-five-music-room.mp3',120,.07,.1],evening:['chapter-five-music-evening.mp3',54.5455,.058,.085]}):town?pastoral(ctx,sounds,tunes,'chapter-four-music-square.mp3',170.526):voices?pastoral(ctx,sounds,tunes,'chapter-two-music.mp3',101.807):pastoral(ctx,sounds,tunes))
  // The jail of chapter IV has a quiet track of its own.
  if(town)cellar=pastoral(ctx,sounds,tunes,'chapter-four-music-jail.mp3',160,{waits:true,hushed:.05})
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
   wind.stereo.disconnect();wind.stereo.connect(outside)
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
 // At noon in Brno two other towers ring from afar for tolled seconds.
 let tolled=0
 function ring(lead){
  if(town&&ctx&&voices?.effects.start('noon-bells',.05)){
   const from=ctx.currentTime;tolled=from+20
   return ()=>ctx.currentTime-from
  }
  if(!ctx){
   const start=performance.now()/1000+lead
   return ()=>performance.now()/1000-start
  }
  const start=ctx.currentTime+lead
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  gain.gain.value=0
  src.connect(gain).connect(pan).connect(outside)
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
  if(ctx&&playing&&enabled&&!document.hidden){
   const bell=channel&&ctx.currentTime>=channel.start-.15||ctx.currentTime<tolled,speaking=!!dialogueTrack||speech.speaking||voices?.time!=null
   score.update(solo==='cell'?'room':solo,bell,speaking);cellar?.update(solo==='cell'?null:'room',bell,speaking)
  }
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
  if(!ctx||!playing||!enabled||document.hidden||ctx.currentTime<nextSong||!grove.length||!open)return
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
 // The bare walls of the cell answer with a short echo.
 let walls=null
 function echo(){
  if(walls)return walls
  const length=.7*ctx.sampleRate|0,answer=ctx.createBuffer(2,length,ctx.sampleRate),wet=ctx.createGain()
  for(let c=0;c<2;c++){
   const data=answer.getChannelData(c);let low=0
   for(let i=0;i<length;i++){low+=.35*(random(-1,1)-low);data[i]=low*Math.exp(-6.5*i/length)}
  }
  walls=ctx.createConvolver();walls.buffer=answer;wet.gain.value=.55
  walls.connect(wet).connect(sounds)
  return walls
 }
 // surface names the recording for whoever does not walk barefoot in Brno.
 function contact(pos,angle,side,run,pace,surface){
  if(!ctx||!playing||!enabled||document.hidden)return
  const lateral=side<0?.355:.094,forward=side<0?.55:.32
  const x=pos.x+side*lateral*Math.cos(angle)+forward*Math.sin(angle)
  const z=pos.z-side*lateral*Math.sin(angle)+forward*Math.cos(angle)
  // Rooms lie high above the village and all have a plank floor. In Brno the
  // cell at 50 m is paved like the square.
  const indoors=pos.y>1&&!town,room=town&&pos.y>1&&pos.y<60?echo():null
  const paved=town&&pos.y<60&&!surface&&recorded['steps-paving']
  const grass=!indoors&&!town&&Math.hypot(x-2,z+8)>1.65?clamp((grassMargin(x,z)+.25)/.53):0
  const t=ctx.currentTime,pan=.21*side*Math.cos(angle-heading)
  const strength=random(.84,1.1)*pace*(1+.35*run)
  steps++
  if(grass>.5)grassSteps++
  // Twelve recorded steps on each surface, half a second apart, never the
  // same twice in a row. At the edge of the meadow both are heard.
  const amount=recorded[surface]?{[surface]:.42}:paved?{'steps-paving':.45}:indoors&&recorded['steps-wood']?{'steps-wood':.4}:{'steps-dirt':.4*(1-grass),'steps-grass':.36*grass}
  if(recorded['steps-dirt']&&recorded['steps-grass']){
   let n=Math.floor(random(0,12))
   if(n===lastStep)n=(n+1)%12
   lastStep=n
   for(const name in amount)if(amount[name]>.02)excerpt(recorded[name],t,.045+n*.5,.445,strength*amount[name],pan,random(.94,1.06),.03,room)
  }else{
   // Soft sole impact followed by the surface brushing against the toes.
   note(t,random(134,165),82,51,.118,.115*strength,pan)
   air(t,random(270,420),.86,.64*strength,pan,.154)
   air(t+.013,random(950,1520),1.2,.23*strength*(1-grass),pan,.174,.012)
   air(t+.008,random(2400,3700),.9,.125*strength*grass,pan,.29,.036)
   for(let i=0;i<9;i++){
    air(t+random(.006,.106),random(1450,4900),2,random(.028,.095)*strength,pan,random(.012,.047),.002)
   }
  }
  if((!spring||town||cottage)&&side<0&&run<.05){
   taps++
   const tap=.064*strength*(1-.64*grass)
   const p=.36*Math.cos(angle-heading)
   if(paved&&recorded.staff){excerpt(recorded.staff,t,.05+.5*(taps%7),.42,.24*strength,p,random(.95,1.05),.03,room);return}
   air(t,1750,1.4,4*tap,p,.058,.001)
   for(const f of [493,1172,2310])note(t,f,f,f*.98,.083,tap*493/f,p,.001)
  }
 }
 // A flock of pigeons takes off, `d` metres away.
 function flutter(d){
  if(!ctx||!playing||!enabled||document.hidden)return
  if(voices?.effects.start('pigeons-fly',.02,[],1/(1+.3*d),random(.94,1.08)))return
  const t=ctx.currentTime,level=.5/(1+.3*d)
  for(let i=0;i<22;i++)air(t+i*.052+random(0,.03),random(620,1350),1.1,level*(1-i/26),random(-.6,.6),.075,.012)
 }
 // 0 shuts out the wind, birds, hens, cat and bell, 1 lets them in again.
 function outdoors(level){
  if(level===open)return
  open=level
  outside?.gain.setTargetAtTime(level,ctx.currentTime,.12)
 }
 function meow(p,listener,pitch=1){
  if(!open||!ctx||!playing||!enabled||document.hidden)return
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
  if(open&&yard&&playing&&enabled&&!document.hidden)yard(id,p,running,listener,heading,dt)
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
 // Call while the crank turns. The file holds four takes, 3.4 seconds apart:
 // two for lowering the empty bucket, two under load. A take ends on its own
 // and the next follows. Returns false without the recording, so that creak()
 // can stand in.
 function crank(loaded,p){
  const buffer=recorded['well-crank']
  if(!buffer)return false
  if(crankTake||!ctx||!playing||!enabled||document.hidden)return true
  const source=ctx.createBufferSource(),t=ctx.currentTime
  source.buffer=buffer
  const gain=voice(source,t,1,.8,wellPan(p,3.38),0,true),take=crankTake={source,gain}
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.8,t+.03)
  source.onended=()=>{gain.disconnect();if(crankTake===take)crankTake=null}
  source.start(t,(loaded?6.8:0)+3.4*(crankCount++>>1&1)+.1,3)
  return true
 }
 function crankStop(){
  if(!crankTake)return
  const {source,gain}=crankTake,t=ctx.currentTime
  crankTake=null
  gain.gain.cancelScheduledValues(t)
  gain.gain.setTargetAtTime(0,t,.05)
  source.stop(t+.3)
 }
 // A quiet loop behind a scene. Call every frame with its loudness, 0 fades it
 // out. The recording repeats its first second at the end, so the loop points
 // stay clear of the silence an encoder adds.
 const loops={pond:26.85,classroom:27.2,stove:27.2,'room-day':27.2,gathering:27.2,'hedgehog-steps':13},running={}
 function ambience(name,volume,side=0){
  const buffer=recorded[name]
  if(!buffer||!ctx)return
  const t=ctx.currentTime
  let loop=running[name]
  if(!loop){
   if(!volume)return
   const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
   source.buffer=buffer
   Object.assign(source,{loop:true,loopStart:.5,loopEnd:.5+loops[name]})
   gain.gain.value=0
   source.connect(gain).connect(pan).connect(sounds)
   source.start(t,.5)
   loop=running[name]={source,gain,pan,heard:t}
  }
  loop.gain.gain.setTargetAtTime(volume,t,.35)
  loop.pan.pan.setTargetAtTime(side,t,.1)
  if(volume)loop.heard=t
  else if(t-loop.heard>3){loop.source.stop();loop.pan.disconnect();delete running[name]}
 }
 // One take of an animal at x, z that can be turned up and down while it lasts.
 // Its at() tells the seconds into the take. Null without the recording.
 const beside=(x,z,p)=>{const dx=x-p.x,dz=z-p.z;return .6*(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.max(3,Math.hypot(dx,dz))}
 function creature(name,[from,length],level,x,z,p){
  const buffer=recorded[name]
  if(!buffer||!playing||!enabled||document.hidden)return null
  const t=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  source.buffer=buffer;gain.gain.value=level;pan.pan.value=beside(x,z,p)
  source.connect(gain).connect(pan).connect(sounds)
  source.onended=()=>pan.disconnect()
  source.start(t,from,length)
  return {at:()=>ctx.currentTime-t,level(v,q){const now=ctx.currentTime;gain.gain.setTargetAtTime(v,now,.12);pan.pan.setTargetAtTime(beside(x,z,q),now,.1)}}
 }
 // Small waves by the bank, from the middle of the pond and a level from 0 to 1.
 function pond(x,z,p,level){
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
  ambience('pond',level*1.1*clamp((19-d)/4)/(1+(Math.max(0,d-5)/4)**2),
   .6*(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.max(6,d))
 }
 function pour(duration){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,water=recorded['water-pour']
  // A longer pour ends with the last drops, a short one is cut from the middle.
  if(water){
   if(duration>1)excerpt(water,t,Math.max(0,3.3-duration),duration+.6,.8,0)
   else excerpt(water,t,random(.1,1.6),duration+.1,.7,0,1,.12)
   return
  }
  air(t,1850,.68,.34,0,duration,.045)
  for(let i=0;i<duration-.09;i+=.046){
   const f=330+180*i/duration+Math.random()*270
   note(t+i,f*.65,f*1.6,f,.09,.047,0)
  }
 }
 // The recording belongs to the stone well, other water keeps the plain splash.
 function splash(p,well=false){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,pan=wellPan(p,2)
  if(well&&recorded['bucket-splash'])return excerpt(recorded['bucket-splash'],t,0,4,1.15,pan)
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
  // Three recorded breaths, 1.2 seconds apart, cut to the strength.
  if(recorded.blow)return excerpt(recorded.blow,t,.05+1.2*(blowCount++%3),.35+.55*power,.25+.65*power,0,.94+.12*power,.2)
  air(t,520+420*power,.8,.2+.5*power,0,.24+.3*power,.05)
  air(t+.02,2100+900*power,.6,.07+.16*power,0,.2+.24*power,.06)
 }
 // A pair of small hands, or the whole class.
 function clap(all){
  if(!ctx||!playing||!enabled||document.hidden)return
  // Three claps of one child, then five of the class, 0.6 seconds apart.
  if(recorded.clap)return excerpt(recorded.clap,ctx.currentTime,.05+.6*(all?3+clapCount++%5:clapCount++%3),.5,all?.6:.45,0,random(.96,1.04),.05)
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
  // Three bright strikes, then four deeper ones for a nail that sits flush.
  // The rising tone stays under the recording, it counts the row of hits.
  const tone=recorded.hammer?.45:1
  if(recorded.hammer)excerpt(recorded.hammer,t,.05+.6*Math.floor(home?random(3,7):random(0,3)),.5,.6,0,random(.97,1.03),.1)
  else chop('knock')
  note(t,hz,hz,hz*.995,.3,.09*tone,0,.002)
  note(t,hz*2.76,hz*2.76,hz*2.74,.13,.04*tone,0,.002)
  if(home)note(t+.02,132,96,61,.26,.24,0)
 }
 // One short line of a quill on paper.
 function scratch(){
  if(!ctx||!playing||!enabled||document.hidden)return
  // Six recorded strokes, half a second apart.
  if(recorded.quill)return excerpt(recorded.quill,ctx.currentTime,.05+.5*(quillCount++%6),.42,.3,0,random(.95,1.05),.04)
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
  // Three short outbursts, 1.05 seconds apart.
  if(recorded.ducks)return excerpt(recorded.ducks,t,1.05*(quackCount++%3)+.02,1.03,.7,0,random(.97,1.04))
  for(let i=0;i<3;i++)for(const k of [1,2,3,4])note(t+i*.17,250*k,325*k,205*k,.13,.085/k*(1-.2*i),0,.012)
 }
 function rustle(){
  if(!ctx||!playing||!enabled)return
  // Two shakes of the apple tree, 1.9 seconds apart.
  if(recorded['apple-tree'])return excerpt(recorded['apple-tree'],ctx.currentTime,.05+1.9*(shakeCount++%2),1.75,.5,0,random(.96,1.04),.2)
  for(let i=0;i<5;i++){
   const t=ctx.currentTime+.12+i*.168
   air(t,random(1500,2900),.7,.32-i*.042,random(-.32,.32),.43,.07)
  }
 }
 // Something heavy set down, or an apple in the grass.
 function thud(apple){
  if(!ctx||!playing||!enabled)return
  if(apple&&recorded['apple-thud'])return excerpt(recorded['apple-thud'],ctx.currentTime,.03+.4*(thudCount++%3),.22,.6,0,random(.92,1.08))
  note(ctx.currentTime,168,85,57,.16,.17,0)
  air(ctx.currentTime,780,1,.45,0,.16)
 }
 // Retune the isolated opening G of the bench performance. Fade out
 // before the second attack, even when playing a lower, slower note.
 // Above the six buttons of the lesson n is a frequency.
 function reed(n){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,frequency=n>6?n:[261.63,293.66,329.63,349.23,392,440][n-1]
  if(!accordionBuffer||voices&&!town&&!cottage){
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
 // One sung syllable: a buzzing voice through the resonances of a vowel. It
 // stands in for the singers of Brno until they are recorded. size shortens
 // the throat for women and children, off is how far beside the tone it lands.
 const vowels={a:[760,1250,2600],e:[540,1850,2550],i:[330,2250,2950],o:[480,900,2500],u:[340,750,2400]}
 function sing(frequency,vowel,duration,{size=1,level=1,side=0,off=0,delay=0}={}){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime+delay,hz=frequency*2**(off/1200),osc=ctx.createOscillator(),shake=ctx.createOscillator(),depth=ctx.createGain()
  const out=ctx.createGain(),pan=ctx.createStereoPanner(),soft=ctx.createBiquadFilter()
  osc.type='sawtooth'
  // The voice slides up to its tone and starts to tremble a little later.
  osc.frequency.setValueAtTime(hz*.955,t);osc.frequency.exponentialRampToValueAtTime(hz,t+.07)
  shake.frequency.value=5.1+random(-.3,.3);depth.gain.setValueAtTime(0,t+.12);depth.gain.linearRampToValueAtTime(hz*.008,t+.35)
  shake.connect(depth).connect(osc.frequency)
  vowels[vowel].forEach((f,i)=>{
   const band=ctx.createBiquadFilter(),part=ctx.createGain()
   band.type='bandpass';band.frequency.value=f*size;band.Q.value=[5,8,9][i];part.gain.value=[1,.55,.25][i]
   osc.connect(band).connect(part).connect(soft)
  })
  soft.type='lowpass';soft.frequency.value=3600;soft.connect(out).connect(pan).connect(talk)
  pan.pan.value=side
  const loud=.34*level,end=t+duration
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(loud,t+.05)
  out.gain.setValueAtTime(loud*.9,Math.max(t+.06,end-.09));out.gain.linearRampToValueAtTime(0,end)
  osc.onended=()=>pan.disconnect()
  for(const o of [osc,shake]){o.start(t);o.stop(end+.02)}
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
  // Every gate of chapter IV is the door of the jail.
  if(town&&voices?.effects.start('jail-door-'+(shut?'shut':'open')))return
  // The light door of the cottage in chapter V, two takes of each.
  if(cottage){
   const way=shut?'door-shut':'door-open',takes={'door-open':[[.15,2.3],[2.42,5.67]],'door-shut':[[.15,1.6],[1.72,3.6]]}[way]
   if(voices?.effects.start(way,.004,takes[doorCount++%2]))return
  }
  const t=ctx.currentTime,gate=recorded['barn-gate']
  // Unlatching with a creak, and from 2.75 seconds the thump of the latch.
  if(gate)return shut?excerpt(gate,t,2.745,1.4,.75,0,1,.004):excerpt(gate,t,.04,2.2,.75,0)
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
  // Six logs split a second apart, four dull knocks 0.6 seconds apart.
  const take=recorded['axe-'+stage]
  if(take)return stage==='split'?excerpt(take,t,.05+chopCount++%6,.88,.65,0,random(.97,1.03),.2)
   :excerpt(take,t,.05+.6*(chopCount++%4),.44,.5,0,random(.96,1.04),.15)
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
  if(recorded.purr)return excerpt(recorded.purr,start,.05+2.3*(purrCount++%2),1.8,.5,0,1,.5)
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
 // Nine small pictures slid and laid down, one after another.
 const cards=[[.03,.56],[.7,1.16],[1.3,1.82],[1.95,2.43],[2.56,3.05],[3.18,3.75],[3.88,4.42],[4.55,5.09],[5.22,5.77]]
 let cardCount=0,caseCount=0,doorCount=0
 // The green case: from, how long and how loud. On his back it is set down softer.
 const casing={'case-open':[[.03,1.6],[1.76,1.04]],'case-close':[[.03,.82],[1.01,.94],[2.1,.5]],'case-down':[[.03,.97],[1.16,.91],[2.23,.92]]}
 function packSound(type){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime
  if(type==='card'){
   if(voices?.effects.start('cards',.01,cards[cardCount++%9]))return
   type='page'
  }
  if(type?.startsWith('case-')){
   const back=type==='case-back',name=back?'case-down':type,takes=casing[name]
   if(recorded[name]){
    excerpt(recorded[name],t,...takes[caseCount++%takes.length],back?.28:.55,0,random(.97,1.03),.01)
    return
   }
   if(name==='case-down')return thud()
   type=name.slice(5)
  }
  if(type==='charcoal'){
   // A dry stroke over coarse plaster, with brief grains catching.
   air(t,random(1250,1600),.9,.18,0,.32,.018)
   for(let i=0;i<8;i++)air(t+i*.036,random(2400,4600),1.6,random(.04,.11),0,.05)
   return
  }
  // Three page turns in a row of 1.3 second slots, used one after another.
  if(type==='page'&&recorded.page)excerpt(recorded.page,t,.045+1.3*(pageCount++%3),1.15,.6,0,random(.96,1.05),.01)
  else if(type==='paper'||type==='page'){
   air(t,2300,.65,.13,.15,.29,.05)
   air(t+.07,4200,.8,.065,0,.24,.055)
  }else if(type==='tick'){
   // The clock on the wall of the town hall.
   note(t,1250,1100,900,.045,.07,.15,.002)
  }else if(type==='open'){
   note(t,246,326,203,.41,.035,-.2,.06)
   air(t,880,2,.073,-.2,.5,.07)
  }else{
   note(t,145,93,59,.17,.13,-.1)
   air(t,460,.8,.31,-.1,.16)
   if(type==='close')note(t+.05,1720,1640,1390,.13,.048,0)
  }
 }
 // The ring of keys, or the lock itself.
 function lockSound(keys){
  if(!ctx||!playing||!enabled||document.hidden)return
  const t=ctx.currentTime,take=recorded['keys-lock']
  if(take)return keys?excerpt(take,t,.04,1.2,.5,0,1,.15):excerpt(take,t,1.54,.75,.5,0,1,.15)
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
  voices,flutter,
  cue:(name,mode)=>!dialogueTrack&&speech?.cue(name,mode),
  stopCues:()=>speech?.stopCues(),
  get inCue(){return !!speech?.inCue},
  outdoors,creature,beside,purr,discovery,gateSound,chop,reed,sing,get enabled(){return enabled},packSound,dialogue,articulation,say,once,lockSound,music:(offset,level)=>accordionBuffer&&ctx.state==='running'?playAccordion(ctx,tunes,accordionBuffer,offset,level):null,play,ring,rustle,breath,ready,scratch,nail,clap,pluck,bass,quack,thud,creak,crank,crankStop,ambience,pond,splash,pour,update,contact,poultry,meow,stats,toggle(){enabled=!enabled;play(playing);return enabled}}
}
