import {volume} from './settings.js'
// Both sources share the audio clock. Muting changes only the master gain,
// while pausing saves the playhead for the next pair of buffer sources.
// The chapter opens as soon as the introduction is here. The other recordings
// arrive during play in this order, or at once when a scene asks for one, so
// their lengths in seconds are known beforehand. Update a length with its file.
const lengths={intro:37.056,music:60.123,sebestian:13.401,lines:18.834,hint:18.991,marianka:45.702,family:55.159,
 day:15.882,rozalie:39.87,guest:46.446,grafts:7.811,joy:26.581,sousedka:26.671,soused:19.154,sousedAfter:18.234,letters:13.636,
 journal:51.71,ladder:25.954,basket:3.776,teacher:36.676,lesson:94.929,syllables:19.136,kacenka:13.075,jenik:6.832,
 pond:60.369,boat:37.146,letter:11.221,evening:33.002,ending:17.241}
// Rozálie was recorded more quietly than the people around her. Each line is
// raised by the given decibels, between the pauses that surround it.
const louder=[
 ['rozalie',0,7.94,2],['rozalie',13.7,21.61,2.5],['day',7.12,15.88,4],
 ['lines',0,7.32,3.5],['hint',9.65,15.55,4],['evening',18,21.16,5]
]
export function springScore(ctx){
 if(!ctx)return null
 const output=ctx.createGain(),effects=ctx.createGain(),level=ctx.createGain()
 effects.connect(volume(ctx,'effects',output))
 level.connect(volume(ctx,'music',output))
 level.gain.value=.1
 const meter=ctx.createAnalyser()
 meter.connect(volume(ctx,'voices',output))
 let clip=null,offset=0,start=null,voiceAt=0,from=0,end=Infinity,active=true
 const files={},requests={},tracks={},failed=new Set()
 const file=name=>files[name]??=(async()=>{
  const response=await fetch('chapter-one-'+name+'.mp3')
  if(!response.ok)throw Error(response.statusText)
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  for(const [track,from,to,db] of louder)if(track===name){
   const samples=buffer.getChannelData(0).subarray(Math.round(from*ctx.sampleRate),Math.round(to*ctx.sampleRate))
   samples.forEach((v,i)=>{samples[i]=v*10**(db/20)})
  }
  return buffer
 })()
 // Splice mono recordings only in pauses, at the context sample rate.
 function join(parts){
  const clips=parts.map(([buffer,a,b])=>buffer.getChannelData(0).subarray(Math.round(a*ctx.sampleRate),Math.round(b*ctx.sampleRate)))
  const result=ctx.createBuffer(1,clips.reduce((n,c)=>n+c.length,0),ctx.sampleRate)
  let at=0
  for(const c of clips){result.copyToChannel(c,0,at);at+=c.length}
  return result
 }
 const spliced={
  async rozalie(){
   const [own,day]=await Promise.all([file('rozalie'),file('day')])
   return join([[own,0,27.34],[day,7.12,15.88],[day,3.35,7.12]])
  },
  // The source contains both introductions and one shared thank-you.
  async soused(){const b=await file('soused');return join([[b,0,15.49],[b,30.06,b.duration]])},
  async sousedAfter(){const b=await file('soused');return join([[b,15.49,30.06],[b,30.06,b.duration]])}
 }
 const load=name=>requests[name]??=(async()=>{
  try{tracks[name]=await (spliced[name]?.()??file(name))}
  catch(error){failed.add(name);console.warn('Missing recording',name,error);return}
  // Whoever is waiting for this recording joins in where it is by now.
  if(start===null)return
  if(name==='music')stopMusic??=source(tracks.music,level,true,position())
  else if(name===clip&&active&&!stopVoice)resumeVoice()
 })()
 clip='intro'
 const ready=load('intro')
 // Four at a time leave room for whatever a scene needs right now.
 function rest(){
  const queue=Object.keys(lengths)
  const next=async()=>{while(queue.length)await load(queue.shift())}
  for(let i=0;i<4;i++)next()
 }
 const position=()=>offset+(start===null?0:ctx.currentTime-start)
 function source(buffer,bus,loop,at,until=Infinity){
  if(!buffer||(!loop&&at>=Math.min(until,buffer.duration)))return
  const node=ctx.createBufferSource(),fade=ctx.createGain()
  node.buffer=buffer
  node.loop=loop
  node.connect(fade).connect(bus)
  if(loop)node.start(ctx.currentTime,at%buffer.duration)
  else node.start(ctx.currentTime,at,Math.min(until,buffer.duration)-at)
  return ()=>{
   const now=ctx.currentTime
   fade.gain.setTargetAtTime(0,now,.008)
   node.stop(now+.05)
  }
 }
 let stopMusic,stopVoice
 function play(on){
  if(on===(start!==null))return
  if(on){
   start=ctx.currentTime
   stopMusic=source(tracks.music,level,true,offset)
   if(active)resumeVoice()
  }else{
   offset=position()
   start=null
   stopMusic?.()
   stopMusic=null
   stopVoice?.()
   stopVoice=null
  }
 }
 const voiceTime=()=>position()-voiceAt
 function resumeVoice(){
  stopVoice=source(tracks[clip],meter,false,from+voiceTime(),end)
 }
 function speak(name,begin=0,until=Infinity){
  finish()
  clip=name
  load(name)
  voiceAt=position()
  from=begin
  end=until
  active=true
  if(start!==null)resumeVoice()
  return failed.has(name)?undefined:tracks[name]?.duration??lengths[name]
 }
 function finish(){
  active=false
  stopVoice?.()
  stopVoice=null
  clip=null
 }
 let target=.1
 function update(solo,bell,speaking){
  const next=solo?0:(active||speaking)?.1:bell?.13:.2
  if(next===target)return
  level.gain.setTargetAtTime(next,ctx.currentTime,solo==='room'?.35:next<target?.09:.7)
  target=next
 }
 return {ready,rest,output,effects,meter,play,finish,speak,update,voiceTime,get volume(){return level.gain.value}}
}
