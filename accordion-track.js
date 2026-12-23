// First 20 seconds of freesound_community-accordion-54979.mp3.
export const songLength=20

// Approximate button positions keyed to accents in the recording.
const cues=[
 [0,4],[.5,4],[.9,5],[1.3,6],[1.65,7],[2.2,3],[2.55,6],[2.7,8],
 [2.95,7],[3.25,7],[3.45,4],[3.55,8],[3.65,7],[3.8,3],[4.2,6],
 [4.45,8],[4.7,5],[4.85,8],[5.1,3],[5.6,7],[5.9,4],[6.25,3],
 [6.7,8],[6.85,5],[7.15,7],[7.7,4],[8,2],[8.35,6],[8.6,5],
 [8.7,7],[9,5],[9.25,3],[9.35,7],[9.75,2],[10.2,3],[10.75,7],
 [10.85,3],[11.45,3],[11.65,8],[11.75,3],[12,8],[12.25,2],
 [12.5,1],[12.9,7],[13.1,4],[13.5,7],[13.7,5],[14.1,7],[14.35,5],
 [14.4,8],[14.7,6],[14.95,6],[15.65,4],[15.7,6],[16.55,5],[16.75,7],
 [17.15,5],[17.35,8],[17.45,5],[17.75,6],[17.9,7],[18.2,8],[18.35,5],
 [18.4,6],[18.55,4],[18.75,6],[18.85,5],[19.2,7],[19.3,4],[19.45,7],[19.8,4]
]
const turns=[0,1.65,3.25,4.85,6.7,8.7,10.75,12.5,14.4,16.55,18.35,20]
export function fingering(time){
 const t=Math.min(time,songLength)
 const i=cues.findLastIndex(([start])=>start<=t)
 const [start,key]=cues[i]
 const end=cues[i+1]?.[0]??songLength
 const press=i?Math.sin(Math.PI*(t-start)/(end-start))**.45:0
 const j=turns.findLastIndex(start=>start<=t)
 const phase=j+(t-turns[j])/((turns[j+1]??Infinity)-turns[j])
 return {key,press,extension:.072*(1-Math.cos(phase*Math.PI))}
}

export function playAccordion(ctx,master,buffer,offset,level=.8){
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=buffer
 source.connect(gain).connect(master)
 const now=ctx.currentTime,remaining=songLength-offset
 gain.gain.setValueAtTime(0,now)
 gain.gain.linearRampToValueAtTime(level,now+Math.min(.01,remaining/2))
 gain.gain.setValueAtTime(level,now+Math.max(remaining/2,remaining-.22))
 gain.gain.linearRampToValueAtTime(0,now+remaining)
 source.onended=()=>gain.disconnect()
 source.start(now,offset,remaining)
 return {
  time:()=>offset+ctx.currentTime-now,
  stop(fade=.01){
   const t=ctx.currentTime,now=gain.gain.value
   gain.gain.cancelScheduledValues(t)
   gain.gain.setValueAtTime(now,t)
   gain.gain.setTargetAtTime(0,t,fade)
   source.stop(t+fade*6)
  }
 }
}
