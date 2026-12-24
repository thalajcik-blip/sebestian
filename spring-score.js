import {volume} from './settings.js'
// Both sources share the audio clock. Muting changes only the master gain,
// while pausing saves the playhead for the next pair of buffer sources.
export function springScore(ctx){
 if(!ctx)return null
 const output=ctx.createGain(),effects=ctx.createGain(),level=ctx.createGain()
 effects.connect(volume(ctx,'effects',output))
 level.connect(volume(ctx,'music',output))
 level.gain.value=.1
 const meter=ctx.createAnalyser()
 meter.connect(volume(ctx,'voices',output))
 let voice,music,offset=0,start=null,voiceAt=0,from=0,end=Infinity,active=true
 async function load(file){
  try{
   const response=await fetch(file)
   if(!response.ok)throw Error(response.statusText)
   return await ctx.decodeAudioData(await response.arrayBuffer())
  }catch(error){console.warn(file,error)}
 }
 const tracks={}
 const ready=Promise.all(['intro','music','marianka','family','sebestian','rozalie','guest','teacher','lesson','hint','day','pond','boat','lines','sousedka','soused','evening','letters','ending','joy','ladder','basket','kacenka','jenik','syllables','journal','letter','grafts'].map(async name=>{
  tracks[name]=await load('chapter-one-'+name+'.mp3')
 })).then(()=>{
  // Rozálie was recorded more quietly than the people around her. Each line
  // is raised by the given decibels, between the pauses that surround it.
  for(const [name,from,to,db] of [
   ['rozalie',0,7.94,2],['rozalie',13.7,21.61,2.5],['day',7.12,15.88,4],
   ['lines',0,7.32,3.5],['hint',9.65,15.55,4],['evening',18,21.16,5]
  ]){
   const samples=tracks[name]?.getChannelData(0).subarray(Math.round(from*ctx.sampleRate),Math.round(to*ctx.sampleRate))
   samples?.forEach((v,i)=>{samples[i]=v*10**(db/20)})
  }
  // Splice mono recordings only in pauses, at the context sample rate.
  function join(parts){
   const clips=parts.map(([buffer,a,b])=>buffer.getChannelData(0).subarray(Math.round(a*ctx.sampleRate),Math.round(b*ctx.sampleRate)))
   const result=ctx.createBuffer(1,clips.reduce((n,c)=>n+c.length,0),ctx.sampleRate)
   let at=0
   for(const c of clips){result.copyToChannel(c,0,at);at+=c.length}
   return result
  }
  if(tracks.rozalie&&tracks.day){
   tracks.rozalie=join([[tracks.rozalie,0,27.34],[tracks.day,7.12,15.88],[tracks.day,3.35,7.12]])
  }else delete tracks.rozalie
  // The source contains both introductions and one shared thank-you.
  const neighbor=tracks.soused
  if(neighbor){
   const thanks=[neighbor,30.06,neighbor.duration]
   tracks.soused=join([[neighbor,0,15.49],thanks])
   tracks.sousedAfter=join([[neighbor,15.49,30.06],thanks])
  }
  voice=tracks.intro
  music=tracks.music
  delete tracks.intro
 })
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
   stopMusic=source(music,level,true,offset)
   if(active)resumeVoice()
  }else{
   offset=position()
   start=null
   stopMusic?.()
   stopVoice?.()
   stopVoice=null
  }
 }
 const voiceTime=()=>position()-voiceAt
 function resumeVoice(){
  stopVoice=source(voice,meter,false,from+voiceTime(),end)
 }
 function speak(name,begin=0,until=Infinity){
  finish()
  voice=tracks[name]
  voiceAt=position()
  from=begin
  end=until
  active=true
  if(start!==null)resumeVoice()
  return voice?.duration
 }
 function finish(){
  active=false
  stopVoice?.()
  stopVoice=null
  voice=null
 }
 let target=.1
 function update(solo,bell,speaking){
  const next=solo?0:(active||speaking)?.1:bell?.13:.2
  if(next===target)return
  level.gain.setTargetAtTime(next,ctx.currentTime,solo==='room'?.35:next<target?.09:.7)
  target=next
 }
 return {ready,output,effects,meter,play,finish,speak,update,voiceTime,get volume(){return level.gain.value}}
}
