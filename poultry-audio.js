// Each syllable has an onset, a pitch contour and a breathy release.
const {sin,PI}=Math
const random=(a,b)=>a+Math.random()*(b-a)
const calls={
 cluck:[[0,.123,270,395,167,1],[.13,.052,230,256,178,.18]],
 alarm:[[0,.21,342,625,288,1],[.218,.085,410,514,285,.58]],
 crow:[[0,.195,385,525,449,.74],[.207,.166,454,604,508,.87],
       [.38,.32,512,661,590,1],[.702,.155,474,496,427,.68],
       [.85,1.05,517,597,342,.92]]
}

export function callSamples(kind,rate){
 const syllables=calls[kind]
 const [offset,length]=syllables.at(-1)
 const data=new Float32Array(Math.ceil((offset+length)*rate))
 const crow=kind==='crow'
 for(const [start,duration,low,top,end,level] of syllables){
  let phase=0,jitter=0,breath=0
  const n=Math.floor(rate*duration),first=Math.floor(start*rate)
  for(let i=0;i<n;i++){
   const t=i/rate,u=t/duration
   const rise=Math.min(1,u/.24),fall=Math.max(0,(u-.24)/.76)
   const pitch=low+(top-low)*sin(rise*PI/2)+(end-top)*fall**(crow?3:1.15)
   const noise=random(-1,1)
   jitter+=.024*(noise-jitter)
   breath+=.36*(noise-breath)
   phase+=2*PI*pitch/rate*(1+.37*jitter+.032*sin(t*49)+.018*sin(t*117))
   const rasp=sin(phase*.5)*.51+sin(phase*3.03)*.19+breath*.48
   const tone=.46*sin(phase)+.52*sin(phase*2+rasp)+.43*sin(phase*3+rasp)+
    .26*sin(phase*4)+.18*sin(phase*5+rasp)+.24*sin(phase*.5)
   const throat=.72+.16*sin(phase*.25)+.12*sin(t*132+sin(phase*.0625))
   const attack=Math.min(1,t/(crow?.033:.008))
   const release=Math.min(1,(duration-t)/(crow?.095:.043))
   const envelope=attack*release*(crow?1-.19*u:Math.exp(-1.65*u))
   data[first+i]+=level*envelope*(.83+.1*sin(t*89)+.07*sin(t*151))*
    throat*Math.tanh(tone+.73*breath+.08*noise)
  }
 }
 return data
}

export function yardVoices(ctx,master,debug,animals){
 const buffers={}
 for(const kind of Object.keys(calls)){
  const samples=callSamples(kind,ctx.sampleRate)
  const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate)
  buffer.copyToChannel(samples,0)
  buffers[kind]=buffer
 }
 const voices=[0,1,2,3].map(id=>{
  const gain=ctx.createGain(),pan=ctx.createStereoPanner()
  gain.connect(pan).connect(master)
  return {gain,pan,next:[1.2,4.2,7.8,10.5][id],running:false,repeat:0}
 })
 // Rotate through the calls across the whole flock to avoid unison.
 const slots={cluck:[1,2,3,4,5,6],alarm:[7,8,9,10]}
 const last={cluck:0,alarm:0}
 function nextSlot(kind){
  const pool=slots[kind]
  const choices=pool.filter(n=>n!==last[kind])
  return last[kind]=choices[Math.floor(Math.random()*choices.length)]
 }
 let time=0
 function update(id,p,running,listener,yaw,dt){
  if(id===0)time+=dt
  const v=voices[id],now=ctx.currentTime
  const dx=p.x-listener.x,dz=p.z-listener.z,d=Math.hypot(dx,dz)
  v.pan.pan.setTargetAtTime(.87*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d),now,.046)
  const startled=running&&!v.running
  v.running=running
  if(!running&&v.alarmed){
   v.next=time+(id===3?random(7,16):random(2,7))
   v.alarmed=false
  }
  if(startled&&time>=(v.cooldown||0)){
   v.next=time
   v.repeat=0
   v.cooldown=time+1.35
  }
  if(time>=v.next){
   const kind=running?'alarm':id===3?'crow':'cluck'
   if(v.source){
    const old=v.source
    old.volume.gain.setTargetAtTime(0,now,.012)
    old.node.stop(now+.05)
   }
   const node=ctx.createBufferSource(),volume=ctx.createGain()
   const slot=animals?.buffer&&slots[kind]?nextSlot(kind):0
   node.buffer=slot?animals.buffer:buffers[kind]
   node.playbackRate.value=[.96,1.09,1,.89][id]*random(.93,1.065)
   volume.gain.value=slot?(running?.36:.18):running?.174:kind==='crow'?.145:.084
   node.connect(volume).connect(v.gain)
   v.source={node,volume}
   node.onended=()=>{if(v.source?.node===node)v.source=null}
   if(slot)node.start(0,slot,1)
   else node.start()
   if(debug)console.info('Yard call',kind,id,time.toFixed(2),d.toFixed(2),'slot',slot)
   if(running){
    v.alarmed=true
    v.next=time+(slot?1/node.playbackRate.value+random(.02,.23):random(.32,.49))
    v.repeat=0
   }else if(id===3)v.next=time+random(32,57)
   else if(slot)v.next=time+random(9,19)
   else{
    if(!v.repeat)v.repeat=Math.floor(random(1,4))
    v.next=time+(--v.repeat?random(.21,.41):random(10,21))
   }
  }
  if(v.source)v.gain.gain.setTargetAtTime(1/(1+.18*d+.018*d*d),now,.04)
 }
 return update
}
