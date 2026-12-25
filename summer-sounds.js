// Recorded sounds of chapter II. They play beside the voices, in a loop or
// once, and stand still together with the game.
import {volume} from './settings.js'

// File name and its gain in decibels. A loop is longer than it plays, so its
// seam stays clear of the silence an encoder adds at both ends.
const files={inn:-8,'horse-drink':1,swallows:-6,'horse-game':-4,'children-song':-5}
const seam=.5,loops={inn:28,swallows:18,'horse-game':13.4,'children-song':51.19}

export function sounds(ctx,destination){
 const output=volume(ctx,'effects',destination),buffers={},live=new Set()
 let request
 const load=()=>request??=Promise.all(Object.keys(files).map(async name=>{
  try{
   const response=await fetch('chapter-two-'+name+'.mp3')
   if(!response.ok)throw Error(response.statusText)
   buffers[name]=await ctx.decodeAudioData(await response.arrayBuffer())
  }catch(error){console.warn('Missing sound',name,error)}
 }))
 let on=false
 function resume(s){
  if(s.source)return
  const source=ctx.createBufferSource(),{offset,loop}=s,start=ctx.currentTime
  source.buffer=s.buffer
  if(loop)Object.assign(source,{loop:true,loopStart:seam,loopEnd:seam+loop})
  source.connect(s.fade);source.start(start,offset)
  s.time=()=>{const t=offset+ctx.currentTime-start;return loop&&t>seam?seam+(t-seam)%loop:t}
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
  load,has:name=>!!buffers[name],
  get playing(){return [...live].filter(s=>s.source).map(s=>[s.name,s.time()])},
  // Returns a function that fades the sound out, or null without a recording.
  // Its at() tells the seconds into the recording.
  start(name,attack=.01){
   const buffer=buffers[name]
   if(!buffer)return null
   const fade=ctx.createGain(),level=10**(files[name]/20),loop=loops[name],now=ctx.currentTime
   fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(level,now+attack)
   fade.connect(output)
   const s={name,buffer,loop,fade,offset:0,source:null};live.add(s)
   if(on)resume(s)
   return Object.assign((release=.3)=>{
    if(!live.delete(s))return
    const t=ctx.currentTime
    fade.gain.cancelScheduledValues(t);fade.gain.setTargetAtTime(0,t,release/3)
    s.source?.stop(t+release*1.5)
   },{at:()=>s.source?s.time():s.offset})
  },
  play(active){on=active;for(const s of live)if(on)resume(s);else halt(s)}
 }
}
