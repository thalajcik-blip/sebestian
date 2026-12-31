// Recorded sounds of chapters II and IV. They play beside the voices, in a loop or
// once, and stand still together with the game.
import {volume} from './settings.js'

// File name and its gain in decibels. A loop is longer than it plays, so its
// seam stays clear of the silence an encoder adds at both ends.
const files={inn:-8,'horse-drink':1,swallows:-6,'horse-game':-4,'children-song':-5,heave:-5,'oak-pat':8,canvas:0,'oak-raise':-5,'oak-load':-4,shovel:-6,gust:-11,cup:-10,cart:-14,wagon:-6}
const seam=.5,loops={inn:28,swallows:18,'horse-game':13.4,'children-song':51.19,cart:8.6}

const road={'wagon-road':-9,'wagon-stop':-11,'horse-snort':-10,'autumn-rain':-12,'wagon-mud':-5,'wagon-board':-2,'wagon-free':-6,'rope-tighten':-3,'wood-healthy':0,'wood-cracked':0,journey:-11}

// Chapter IV: the murmur of the square, whose loop ends with its first second
// again, three takes of laughter in the jail the song beyond Vyškov and
// the notes hummed by the constable. Jackdaws, charcoal, the hatch, cards, straw
// and crumbs hold several takes, listed where they play. The
// song has a silence at its end, so all of it repeats.
const square={market:-13,mouse:21,'laugh-1':-9,'laugh-2':-4,'laugh-3':-14,'lonely-song':4.3,hum:17,gust:-11,
 fountain:-8,'pigeons-coo':-11,'pigeons-fly':-6,jackdaws:-4,charcoal:-8,'jail-door-open':-3,'jail-door-shut':-2,hatch:-4,
 'bread-tear':-5,'crowd-laugh':-6,lantern:-7,'noon-bells':-5,cards:-7,'hat-splash':-3,straw:-7,crumbs:-8,clock:-9,'evening-field':-12,'cell-night':-14,
 // The refrain, one file for each singer, all with the same times.
 'sing-sebestian':-1,'sing-anezka':-1,'sing-lojzik':-1,'sing-apolena':-1,'sing-blazej':-1,'sing-vincek':-1,'sing-ferda':-1,'sing-matous':-1}
// The wind that takes the hat comes from chapter II.
// Chapter V, whose Verunka sings the song from the end of chapter IV.
const cottage={'sing-verunka':-1,'lonely-song':4.3,'crowd-laugh':-6,'autumn-rain':-12,'evening-field':-12,'bread-tear':-5,'noon-bells':-5,'sing-sebestian':-1,'sing-apolena':-1,'sing-lojzik':-1,'sing-vincek':-1,
 'dog-bark':-7,'dog-growl':-13,'dog-happy':-13,'dog-eat':-15,'siskin-song':-20,'siskin-call':-20,bell:-13,cowbell:-12,cow:-13,goat:-12,milking:-17,'door-open':-10,'door-shut':-9,
 beads:-22,coins:-18,breath:-15,wince:-15,bed:-19,jug:-10,mending:-27,
 // The air of each season, one loop each.
 'rain-window':-19,'winter-window':-19,'spring-morning':-12,feathers:-17,storm:-12}
const shared={gust:'chapter-two-','crowd-laugh':'chapter-four-','autumn-rain':'minivoice/forman/','lonely-song':'chapter-four-','evening-field':'chapter-four-','bread-tear':'chapter-four-','noon-bells':'chapter-four-'}
// Her guests sing with the voices of Brno, only she has one of her own.
for(const name in cottage)if(name.startsWith('sing-')&&name!=='sing-verunka')shared[name]='chapter-four-'
Object.assign(loops,{market:28,fountain:20,'pigeons-coo':28.4,clock:8,'evening-field':28.5,'cell-night':28.5,'rain-window':27.6,'winter-window':26.6,'spring-morning':27.6,feathers:18.8,storm:26.6})
const banks={two:[files,'chapter-two-'],four:[square,'chapter-four-'],five:[cottage,'chapter-five-']},whole=['journey','autumn-rain','wagon-road','lonely-song']

export function sounds(ctx,destination,chapter='two'){
 const music=volume(ctx,'music',destination),output=volume(ctx,'effects',destination),sung=volume(ctx,'voices',destination),buffers={},live=new Set()
 let request,trip
 const load=()=>request??=fetchGroup(...banks[chapter])
 const prepareRoad=()=>trip??=fetchGroup(road,'minivoice/forman/')
 const fetchGroup=(group,prefix)=>Promise.all(Object.keys(group).map(async name=>{
  try{
   const response=await fetch((shared[name]??prefix)+name+'.mp3',{priority:'low'})
   if(!response.ok)throw Error(response.statusText)
   buffers[name]=await ctx.decodeAudioData(await response.arrayBuffer())
  }catch(error){console.warn('Missing sound',name,error)}
 }))
 let on=false
 function resume(s){
  if(s.source)return
  const source=ctx.createBufferSource(),{offset,loop,begin,rate}=s,start=ctx.currentTime
  source.buffer=s.buffer;source.playbackRate.value=rate
  if(loop)Object.assign(source,{loop:true,loopStart:begin,loopEnd:begin+loop})
  source.connect(s.fade);source.start(start,offset,...(s.to?[Math.max(0,s.to-offset)]:[]))
  s.time=()=>{const t=offset+(ctx.currentTime-start)*rate;return loop&&t>begin?begin+(t-begin)%loop:t}
  source.onended=()=>{if(s.source===source){s.source=null;live.delete(s);s.fade.disconnect()}}
  s.source=source
 }
 function halt(s){
  if(!s.source)return
  const {source}=s
  s.offset=s.time();s.source=null
  source.stop(ctx.currentTime+.05)
 }
 return {
  load,prepareRoad,has:name=>!!buffers[name],
  get playing(){return [...live].filter(s=>s.source).map(s=>[s.name,s.time()])},
  // Returns a function that fades the sound out, or null without a recording.
  // Its at() tells the seconds into the recording. A file with several takes
  // plays the one between from and to, loud multiplies its usual gain and
  // rate tunes a note and side places the sound from -1 on the left to 1.
  start(name,attack=.01,[from=0,to]=[],loud=1,rate=1,side=0){
   const buffer=buffers[name]
   if(!buffer)return null
   // Its own node, so a change of level never fights with the fade-in.
   const fade=ctx.createGain(),mix=ctx.createGain(),level=loud*10**((banks[chapter][0][name]??road[name])/20)
   const begin=name in road||whole.includes(name)?0:seam,loop=whole.includes(name)?buffer.duration:loops[name],now=ctx.currentTime
   fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(level,now+attack)
   const out=name==='journey'?music:name.startsWith('sing-')?sung:output
   if(side){const pan=ctx.createStereoPanner();pan.pan.value=side;fade.connect(mix).connect(pan).connect(out)}else fade.connect(mix).connect(out)
   const s={name,buffer,loop,begin,rate,fade,offset:from,to,source:null};live.add(s)
   if(on)resume(s)
   return Object.assign((release=.3)=>{
    if(!live.delete(s))return
    const t=ctx.currentTime
    fade.gain.cancelScheduledValues(t);fade.gain.setTargetAtTime(0,t,release/3)
    s.source?.stop(t+release*1.5)
   },{gain(value){
    const t=ctx.currentTime
    if(t<now+.02)mix.gain.value=value;else mix.gain.setTargetAtTime(value,t,.18)
   },at:()=>s.source?s.time():s.offset})
  },
  play(active){on=active;for(const s of live)if(on)resume(s);else halt(s)}
 }
}
