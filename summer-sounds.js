// Recorded sounds of chapter II. They play beside the voices, in a loop or
// once, and stand still together with the game.
import {volume} from './settings.js'

// File name and its gain in decibels. A loop is longer than it plays, so its
// seam stays clear of the silence an encoder adds at both ends.
const files={inn:-8,'horse-drink':1,swallows:-6,'horse-game':-4,'children-song':-5,heave:-5,'oak-pat':8,canvas:0,'oak-raise':-5,'oak-load':-4,shovel:-6,gust:-11,cup:-10,cart:-14}
const seam=.5,loops={inn:28,swallows:18,'horse-game':13.4,'children-song':51.19,cart:8.6}

const road={'wagon-road':-9,'wagon-stop':-11,'horse-snort':-10,'autumn-rain':-12,'wagon-mud':-5,'wagon-board':-2,'wagon-free':-6,'rope-tighten':-3,'wood-healthy':0,'wood-cracked':0,journey:-11}

export function sounds(ctx,destination){
 const music=volume(ctx,'music',destination),output=volume(ctx,'effects',destination),buffers={},live=new Set()
 let request,trip
 const load=()=>request??=fetchGroup(files,'chapter-two-')
 const prepareRoad=()=>trip??=fetchGroup(road,'minivoice/forman/')
 const fetchGroup=(group,prefix)=>Promise.all(Object.keys(group).map(async name=>{
  try{
   const response=await fetch(prefix+name+'.mp3',{priority:'low'})
   if(!response.ok)throw Error(response.statusText)
   buffers[name]=await ctx.decodeAudioData(await response.arrayBuffer())
  }catch(error){console.warn('Missing sound',name,error)}
 }))
 let on=false
 function resume(s){
  if(s.source)return
  const source=ctx.createBufferSource(),{offset,loop,begin}=s,start=ctx.currentTime
  source.buffer=s.buffer
  if(loop)Object.assign(source,{loop:true,loopStart:begin,loopEnd:begin+loop})
  source.connect(s.fade);source.start(start,offset,...(s.to?[Math.max(0,s.to-offset)]:[]))
  s.time=()=>{const t=offset+ctx.currentTime-start;return loop&&t>begin?begin+(t-begin)%loop:t}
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
  // plays the one between from and to, loud multiplies its usual gain.
  start(name,attack=.01,[from=0,to]=[],loud=1){
   const buffer=buffers[name]
   if(!buffer)return null
   const fade=ctx.createGain(),level=loud*10**((files[name]??road[name])/20)
   const begin=name in road?0:seam,loop=['journey','autumn-rain','wagon-road'].includes(name)?buffer.duration:loops[name],now=ctx.currentTime
   fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(level,now+attack)
   fade.connect(name==='journey'?music:output)
   const s={name,buffer,loop,begin,fade,offset:from,to,source:null};live.add(s)
   if(on)resume(s)
   return Object.assign((release=.3)=>{
    if(!live.delete(s))return
    const t=ctx.currentTime
    fade.gain.cancelScheduledValues(t);fade.gain.setTargetAtTime(0,t,release/3)
    s.source?.stop(t+release*1.5)
   },{gain:value=>fade.gain.setTargetAtTime(level*value,ctx.currentTime,.18),at:()=>s.source?s.time():s.offset})
  },
  play(active){on=active;for(const s of live)if(on)resume(s);else halt(s)}
 }
}
