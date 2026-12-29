// The voices of the animals of chapter V, made by the game until there are
// recordings: Pozor barks and the siskin sings and repeats a tune.
import {volume} from './settings.js'

const {random,max}=Math
export function animals(audio){
 const out=audio.voices?.output
 if(!out)return {bark(){},growl(){},chirp(){},repeat(){}}
 const ctx=out.context,bus=volume(ctx,'effects',out)
 let hiss
 const noise=()=>{
  if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=2*random()-1}
  const s=ctx.createBufferSource();s.buffer=hiss;return s
 }
 function place(level,side){
  const g=ctx.createGain(),p=ctx.createStereoPanner();g.gain.value=level;p.pan.value=side;g.connect(p).connect(bus);return g
 }
 // One woof: a throat that falls and a breath through an opening mouth.
 function bark(level=1,side=0){
  const now=ctx.currentTime+.01,to=place(.62*level,side),pitch=.94+.14*random()
  const env=ctx.createGain();env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(1,now+.012);env.gain.setValueAtTime(.9,now+.07);env.gain.exponentialRampToValueAtTime(.001,now+.24);env.connect(to)
  for(const [f,q,g] of [[560,3,1],[1150,4,.75],[2500,5,.28]]){
   const band=ctx.createBiquadFilter();band.type='bandpass';band.Q.value=q;band.frequency.setValueAtTime(f*.72*pitch,now);band.frequency.linearRampToValueAtTime(f*pitch,now+.05);band.frequency.linearRampToValueAtTime(f*.7*pitch,now+.22)
   const mix=ctx.createGain();mix.gain.value=g*1.6;band.connect(mix).connect(env)
   for(const [type,k] of [['sawtooth',1],['square',.503]]){
    const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(230*k*pitch,now);o.frequency.exponentialRampToValueAtTime(395*k*pitch,now+.045);o.frequency.exponentialRampToValueAtTime(165*k*pitch,now+.24);o.connect(band);o.start(now);o.stop(now+.27)
   }
   const n=noise(),low=ctx.createGain();low.gain.value=.55;n.connect(low).connect(band);n.start(now,random()*.2,.27)
  }
 }
 // Teeth in the cloth: a low rattle that pulls and lets go.
 function growl(seconds=1,level=1){
  const now=ctx.currentTime+.01,to=place(.3*level,0),band=ctx.createBiquadFilter(),env=ctx.createGain()
  band.type='lowpass';band.frequency.value=520;band.Q.value=2.5;band.connect(env).connect(to)
  env.gain.setValueAtTime(0,now);for(let t=.12;t<seconds;t+=.24)env.gain.linearRampToValueAtTime(.45+.5*random(),now+t);env.gain.linearRampToValueAtTime(0,now+seconds)
  const o=ctx.createOscillator(),wobble=ctx.createOscillator(),deep=ctx.createGain();o.type='sawtooth';o.frequency.value=92;wobble.frequency.value=27;deep.gain.value=26;wobble.connect(deep).connect(o.frequency);o.connect(band)
  for(const x of [o,wobble]){x.start(now);x.stop(now+seconds+.05)}
 }
 function tone(at,from,to,length,level,node){
  const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length)
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+length*.25);g.gain.exponentialRampToValueAtTime(.0008,at+length);o.connect(g).connect(node);o.start(at);o.stop(at+length+.02)
 }
 return {
  bark,growl,
  // A hurried twitter that ends in a drawn-out wheeze, as siskins sing.
  chirp(level=1,side=.3){
   let at=ctx.currentTime+.02;const to=place(.085*level,side),n=6+random()*7|0
   for(let i=0;i<n;i++){const f=3300+1900*random(),l=.045+.05*random();tone(at,f,f*(.8+.45*random()),l,1,to);at+=l+.015+.04*random()}
   for(let i=0;i<9;i++)tone(at+i*.03,3100-25*i,2850-25*i,.028,.55,to)
   return at+.3-ctx.currentTime
  },
  // The player's tones, three octaves higher and a little proud.
  repeat(tones,level=1,side=.3){
   const now=ctx.currentTime+.05,to=place(.12*level,side)
   tones.forEach((f,i)=>{const at=now+i*.42;tone(at,f*7.3,f*8,.07,.7,to);tone(at+.05,f*8,f*8.04,max(.2,i===tones.length-1?.5:.26),1,to)})
   return tones.length*.42+.3
  }
 }
}
