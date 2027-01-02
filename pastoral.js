// Monitor foreground effects only. Wind and the score bypass the detector.
// A track that repeats its first second at the end also brings the length of
// its loop, so the silence an encoder adds is never heard. A track that waits
// is fetched when it is first wanted, and hushed is its loudness under a voice.
export function pastoral(ctx,sounds,tunes,file='morning-pastoral.mp3',length=0,{waits=false,hushed=.012}={}){
 const effects=listener(ctx,sounds),follow=follower(ctx,effects,hushed)
 const level=ctx.createGain()
 level.gain.value=0
 level.connect(tunes)
 let ready=false,asked=false
 const load=()=>{asked=true;track(ctx,file,length,level).then(source=>{ready=!!source})}
 if(!waits)load()
 function update(solo,bell,speaking){
  if(!asked&&!solo)load()
  if(ready)follow(level,solo,bell,speaking)
 }
 return {effects,update,get volume(){return ready?level.gain.value:null}}
}
// Several pieces of which one sounds at a time, picked by its name in place of
// solo, any other solo is silence. tracks holds the file, the length of its loop
// and, for a piece that lies under long talks, its two loudnesses. Only one is
// kept in memory: it goes when another starts or after a minute of silence.
export function medley(ctx,sounds,tunes,tracks,hushed=.04){
 const effects=listener(ctx,sounds)
 let one=null
 function open(name){
  const level=ctx.createGain(),[file,length,under=hushed,full]=tracks[name],next={name,level,follow:follower(ctx,effects,under,full),source:null,gone:false}
  level.gain.value=0;level.connect(tunes)
  track(ctx,file,length,level,()=>!next.gone).then(source=>{next.source=source})
  return next
 }
 function close(){
  const {level,source}=one,t=ctx.currentTime
  one.gone=true;level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,.35)
  if(source){source.onended=()=>level.disconnect();source.stop(t+2)}
  one=null
 }
 function update(solo,bell,speaking){
  const name=tracks.hasOwnProperty(solo)?solo:null,t=ctx.currentTime
  if(name&&one?.name!==name){if(one)close();one=open(name)}
  if(!one)return
  if(name)one.wanted=t;else if(t-one.wanted>60)return close()
  if(one.source)one.follow(one.level,name?null:'room',bell,speaking)
 }
 return {effects,update,get volume(){return one?.source?one.level.gain.value:null},get name(){return one?.name??null}}
}
function listener(ctx,sounds){
 const effects=ctx.createAnalyser()
 effects.fftSize=4096
 effects.connect(sounds)
 return effects
}
// Fetches a piece and starts it, unless nobody wants it by then.
async function track(ctx,file,length,level,wanted=()=>true){
 try{
  const response=await fetch(file)
  if(!response.ok)throw new Error(response.statusText)
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  if(!wanted())return null
  const music=ctx.createBufferSource()
  music.buffer=buffer
  music.loop=true
  if(length){music.loopStart=.5;music.loopEnd=.5+length}
  music.connect(level)
  music.start()
  return music
 }catch(err){console.warn('Music unavailable',file,err);return null}
}
// Holds the music under whatever else can be heard.
// `hushed` is its loudness under a voice, `full` the most it ever has.
function follower(ctx,effects,hushed,full=.126){
 const samples=new Float32Array(effects.fftSize)
 let hold=0,target=0
 return (level,solo,bell,speaking)=>{
  const now=ctx.currentTime
  effects.getFloatTimeDomainData(samples)
  let peak=0
  for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]))
  // Hold through the gaps between footsteps and short clusters of calls.
  const next=solo?0:speaking?hushed:Math.min(full,bell?.017:peak>.15?.038:peak>.055?.065:peak>.014?.088:peak>.004?.108:.126)
  if(next<target||now>=hold&&next!==target){
   level.gain.setTargetAtTime(next,now,solo==='room'?.35:next<target?.043:.55)
   target=next
  }
  if(next===target)hold=now+.34
 }
}
