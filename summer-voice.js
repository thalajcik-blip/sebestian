// Recordings of chapter II. Each file holds several lines and a step plays its
// part of one. The playhead stops with the game, muting only silences it.
import {volume} from './settings.js'
import {sounds} from './summer-sounds.js'

// File name and the gain in decibels that levels it with chapter I.
const files={opening:2.5,'marianka-1':1.5,'marianka-2':1.5,'marianka-3':1.5,'forman-1':1.5,'memory-forman':1,'forman-2':1.5,sousedka:1.5,'chasa-1':.5,'chasa-2':.5,'deti-1':1,'deti-2':1,'deti-3':1,tesar:1,'lines-tesar':1,'lines-soused':2,'jakub-1':1,'jakub-2':1,'evening-1':1,'evening-2':1,'evening-prayer':1,'lines-marianka':1,'lines-forman':1,'lines-sousedka':1,'lines-jenik-4':1,'memory-awe':1,'memory-pipe':1,'memory-wreath':1,ending:2.5,'lines-sebestian':1,'lines-sebestian-3':1,'lines-chasa':.5,laugh:0,'lines-sebestian-2':1,finds:1.5,'lines-sebestian-4':0}

export function voices(ctx){
 if(!ctx)return null
 const output=ctx.createGain(),meter=ctx.createAnalyser(),tracks={}
 meter.connect(volume(ctx,'voices',output))
 const effects=sounds(ctx,output)
 // A missing recording leaves its subtitles to the reading speed.
 const ready=Promise.all([effects.ready,...Object.entries(files).map(async([name,db])=>{
  try{
   const response=await fetch('chapter-two-'+name+'.mp3')
   if(!response.ok)throw Error(response.statusText)
   tracks[name]={buffer:await ctx.decodeAudioData(await response.arrayBuffer()),gain:10**(db/20)}
  }catch(error){console.warn('Missing recording',name,error)}
 })])
 let line=null,on=false
 function halt(){
  if(!line?.source)return
  const now=ctx.currentTime
  line.offset=line.time()
  line.fade.gain.setTargetAtTime(0,now,.008)
  line.source.stop(now+.05)
  line.source=null
 }
 function resume(){
  if(!line||line.source||line.offset>=line.length)return
  const source=ctx.createBufferSource(),fade=ctx.createGain(),start=ctx.currentTime,{offset,length,from,track,gain}=line
  source.buffer=track.buffer;fade.gain.value=gain
  source.connect(fade).connect(meter)
  source.start(start,from+offset,length-offset)
  Object.assign(line,{source,fade,time:()=>Math.min(length,offset+ctx.currentTime-start)})
 }
 return {
  ready,output,meter,effects,
  // A line much louder or quieter than its neighbours brings its own decibels.
  say(name,from,to,db=0){
   halt();line=null
   const track=tracks[name]
   if(!track)return
   line={track,gain:track.gain*10**(db/20),from,length:to-from,offset:0,time:()=>0}
   if(on)resume()
  },
  stop(){halt();line=null},
  play(active){on=active;effects.play(on);if(on)resume();else halt()},
  has:name=>!!tracks[name],
  // How long a step or comment with this line lasts, or the time to read it.
  length:([name,from,to],unheard,rest=.4)=>tracks[name]?to-from+rest:unheard,
  // Seconds into the line, or null while nothing can be heard.
  get time(){return ctx.state==='running'&&line?.source&&line.time()<line.length?line.time():null}
 }
}
