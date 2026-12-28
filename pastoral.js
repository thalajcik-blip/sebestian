// Monitor foreground effects only. Wind and the score bypass the detector.
// A track that repeats its first second at the end also brings the length of
// its loop, so the silence an encoder adds is never heard. A track that waits
// is fetched when it is first wanted, and hushed is its loudness under a voice.
export function pastoral(ctx,sounds,tunes,file='morning-pastoral.mp3',length=0,{waits=false,hushed=.012}={}){
 const effects=ctx.createAnalyser()
 effects.fftSize=4096
 effects.connect(sounds)
 const samples=new Float32Array(effects.fftSize)
 const level=ctx.createGain()
 level.gain.value=0
 level.connect(tunes)
 const music=ctx.createBufferSource()
 music.loop=true
 if(length){music.loopStart=.5;music.loopEnd=.5+length}
 music.connect(level)
 let ready=false,asked=false,hold=0,target=0
 const load=()=>{asked=true;fetch(file).then(response=>{
  if(!response.ok)throw new Error(response.statusText)
  return response.arrayBuffer()
 }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
  music.buffer=buffer
  music.start()
  ready=true
 }).catch(err=>console.warn('Music unavailable',file,err))}
 if(!waits)load()

 function update(solo,bell,speaking){
  if(!asked&&!solo)load()
  if(!ready)return
  const now=ctx.currentTime
  effects.getFloatTimeDomainData(samples)
  let peak=0
  for(let i=0;i<samples.length;i++)peak=Math.max(peak,Math.abs(samples[i]))
  // Hold through the gaps between footsteps and short clusters of calls.
  const next=solo?0:speaking?hushed:bell?.017:peak>.15?.038:peak>.055?.065:peak>.014?.088:peak>.004?.108:.126
  if(next<target||now>=hold&&next!==target){
   level.gain.setTargetAtTime(next,now,solo==='room'?.35:next<target?.043:.55)
   target=next
  }
  if(next===target)hold=now+.34
 }
 return {effects,update,get volume(){return ready?level.gain.value:null}}
}
