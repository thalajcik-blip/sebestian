// One speech channel. Intentional actions supersede incidental observations.
// Consecutive lines from the same action wait for the previous line to end.
export function narrator(ctx,master,debug){
 const cache=new Map(),queue=[],last=new Map()
 let active=null,enabled=true,serial=0,after=0,quiet=0
 function load(name){
  if(!cache.has(name))cache.set(name,fetch((name.startsWith('minivoice/')?'':'voice-')+name+'.mp3')
   .then(r=>{if(!r.ok)throw Error(r.statusText);return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes))
   .catch(err=>{cache.delete(name);console.warn('Missing voice',name,err)}))
  return cache.get(name)
 }
 function halt(){
  const now=ctx.currentTime
  serial++
  if(active?.source){
   active.offset+=Math.max(0,now-active.start)
   active.gain.gain.setTargetAtTime(0,now,.014)
   active.source.stop(now+.065)
   active.source=null
  }
  after=now+.09
 }
 function say(name,group=name,ambient=false){
  const now=ctx.currentTime
  if(!enabled||now-(last.get(name)??-Infinity)<(ambient?36:4))return
  if(ambient&&(active||queue.length||now<quiet))return
  if(active&&active.group!==group){
   halt();active=null;queue.length=0
  }
  last.set(name,now)
  queue.push({name,group,offset:0,buffer:load(name)})
  update()
  return true
 }
 function update(){
  if(!enabled)return
  if(!active)active=queue.shift()
  if(!active||active.source||active.loading)return
  const line=active,id=++serial
  line.loading=true
  line.buffer.then(buffer=>{
   if(id!==serial)return
   line.loading=false
   if(!buffer||line.offset>=buffer.duration){active=null;return}
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=buffer
   gain.gain.value=.91
   source.connect(gain).connect(master)
   line.start=Math.max(ctx.currentTime+.085,after)
   Object.assign(line,{source,gain})
   source.onended=()=>{
    gain.disconnect()
    if(id!==serial)return
    active=null;after=ctx.currentTime+.14;quiet=ctx.currentTime+3
    update()
   }
   source.start(line.start,line.offset)
   if(debug)console.info('Voice',line.name,line.offset.toFixed(2),buffer.duration.toFixed(2))
  })
 }
 function play(on){
  if(on===enabled)return
  enabled=on
  if(!on){halt();if(active)active.loading=false}
  else update()
 }
 function clear(){halt();active=null;queue.length=0}
 // Skip transient feedback while talking. Only script a queue for a single event.
 function cue(name,mode='idle'){
  if(!enabled)return false
  if(mode==='replace')clear()
  else if(mode==='idle'&&active)return false
  return say('minivoice/'+name,'minigame')
 }
 function stopCues(){
  if(active?.group==='minigame')clear()
 }
 return {say,play,update,clear,cue,stopCues,get inCue(){return active?.group==='minigame'},get speaking(){return !!active?.source}}
}
