// The animals of chapter V and the small things in its hands. Each has several
// recorded takes, used in turn. What the game makes by itself stays for a missing
// file, and the siskin repeats a tune only that way, as it has to hit its tones.
import {volume} from './settings.js'

const {random,max}=Math
// From and to of every take in chapter-five-<name>.mp3, cut from the exports.
const takes={
 'dog-bark':[[.15,.8],[.92,1.55],[1.67,2.36],[2.48,3.13],[3.25,3.94],[4.06,4.76]],
 'dog-growl':[[.15,1.18],[1.3,2.25],[2.37,3.38],[3.5,4.39],[4.51,5.27]],
 'dog-happy':[[.15,2.45],[2.57,4.62]],'dog-eat':[[.15,3.58]],
 'siskin-song':[[.15,3.63],[3.75,6.61],[6.73,11.61],[11.73,15.68]],'siskin-call':[[.15,1.08],[1.2,1.82]],
 // Líza bleats, one squeeze after another rings in the pail.
 goat:[[.15,1.25],[1.37,2.23],[2.35,3.18],[3.3,4.32],[4.44,5.58]],
 milking:[[.15,.67],[.79,1.29],[1.41,1.89],[2.01,2.52],[2.64,3.15],[3.27,3.8]],
 bell:[[.15,4.78],[4.9,9.37]],
 cowbell:[[.15,.8],[.92,1.57],[1.69,2.34],[2.46,3.11],[3.23,3.88],[4,4.65],[4.77,5.42],[5.54,6.19],[6.31,6.96],[7.08,7.73],[7.85,8.5]],
 cow:[[.15,2.08],[2.2,3.5]],beads:[[.15,.66],[.78,1.31],[1.43,1.94],[2.06,2.57]],
 coins:[[.15,.78],[.9,1.64],[1.76,2.39],[2.51,3.15],[3.27,3.78],[3.9,4.62]],
 breath:[[.15,1.98],[2.1,3.93]],wince:[[.15,1.05],[1.17,1.8]],
 // She shifts on the straw, strokes the quilt, lies back.
 bed:[[.15,2.36],[2.48,4.25],[4.37,6.62]],jug:[[.15,.96],[1.08,1.92]],
 mending:[[.15,.48],[.6,.86],[.98,1.25],[1.37,1.62],[1.74,1.92],[2.04,2.37]]
}
export function animals(audio){
 const out=audio.voices?.output
 if(!out)return Object.fromEntries('bark,growl,happy,eat,moo,chirp,call,repeat,ring,click,thread,stitch,coin,wince,breathe,bed,jug,whistle,bleat,milk,paws'.split(',').map(name=>[name,()=>{}]))
 const ctx=out.context,bus=volume(ctx,'effects',out)
 const turns={};let hiss,sings=0
 // One take in a row, or the one asked for. Returns its seconds, 0 without a file.
 let last=null
 function take(name,level=1,side=0,vary=.03,which){
  const list=takes[name];if(!list.length)return 0
  const i=which??(turns[name]=(turns[name]??-1)+1)%list.length,rate=1+vary*(2*random()-1)
  last=audio.voices.effects.start(name,.004,list[i],level,rate,side)
  return last?(list[i][1]-list[i][0])/rate:0
 }
 const noise=()=>{
  if(!hiss){hiss=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=2*random()-1}
  const s=ctx.createBufferSource();s.buffer=hiss;return s
 }
 function place(level,side){
  const g=ctx.createGain(),p=ctx.createStereoPanner();g.gain.value=level;p.pan.value=side;g.connect(p).connect(bus);return g
 }
 // One woof: a throat that falls and a breath through an opening mouth.
 function bark(level=1,side=0){
  if(take('dog-bark',level,side,.05))return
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
  if(take('dog-growl',level))return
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
 // Struck metal: a few partials that do not fit together and die away.
 function metal(partials,at,length,level,node){
  for(const [f,g,l] of partials){
   const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.value=f;e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(level*g,at+.002);e.gain.exponentialRampToValueAtTime(.0004,at+length*l);o.connect(e).connect(node);o.start(at);o.stop(at+length*l+.02)
  }
 }
 // Air drawn in or blown out through the mouth.
 function hissing(level=1){
  const now=ctx.currentTime+.01,to=place(.16*level,0),band=ctx.createBiquadFilter(),env=ctx.createGain(),n=noise();n.loop=true
  band.type='bandpass';band.Q.value=1.1;band.frequency.setValueAtTime(3600,now);band.frequency.linearRampToValueAtTime(5600,now+.5);env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(1,now+.16);env.gain.linearRampToValueAtTime(.7,now+.42);env.gain.linearRampToValueAtTime(0,now+.62)
  n.connect(band).connect(env).connect(to);n.start(now);n.stop(now+.7)
 }
 // Wood on wood: a bead that meets the others. A needle is higher and faint.
 function click(kind='bead',level=1,wait=0){
  const now=ctx.currentTime+.005+wait,to=place((kind==='needle'?.018:.2)*level,kind==='needle'?.5:0),f=kind==='needle'?3900:1350+350*random()
  metal([[f,1,1],[f*2.3,.4,.5],[f*3.9,.2,.3]],now,kind==='needle'?.03:.055,1,to)
 }
 return {
  // The bell on her cord, or the deep one on the neck of the cow.
  ring(kind='cord',level=1,side=0){
   if(take(kind==='cow'?'cowbell':'bell',level,side,.015))return
   const now=ctx.currentTime+.01,to=place((kind==='cow'?.2:.1)*level,side),k=.98+.04*random()
   if(kind==='cow'){metal([[412*k,1,1],[618*k,.7,.7],[927*k,.45,.5],[1490*k,.3,.3],[2210*k,.18,.15]],now,.5,1,to);return}
   for(let i=0;i<4;i++)metal([[1480,1,1],[2960,.4,.6],[4420,.3,.4],[6110,.14,.25]],now+i*.19+.03*random(),.9,.9-.16*i,to)
  },
  click,
  // The recording is the bead running along the thread, the knock at its end is ours.
  thread(level=1){click('bead',.55*level,take('beads',level)?.24:0)},
  stitch(level=1){if(!take('mending',level,.35))click('needle',level)},
  coin(level=1){
   if(take('coins',level,.25))return
   const now=ctx.currentTime+.01,to=place(.09*level,.25),k=.92+.16*random()
   for(const [t,g] of [[0,1],[.09+.03*random(),.5],[.15+.03*random(),.28]])metal([[4150*k,1,1],[6480*k,.7,.8],[9100*k,.4,.5],[2300*k,.25,.4]],now+t,.32,g,to)
  },
  // Something hurts and she says nothing. Only a breath, never a moan.
  wince(level=1){if(!take('wince',level))hissing(level)},
  breathe(level=1){if(!take('breath',level))hissing(.6*level)},
  bed(which,level=1){take('bed',level,0,.03,which)},
  // Clay on wood, 0 with milk in it, 1 a lighter one.
  jug(which,level=1){if(!take('jug',level,0,.02,which))click('bead',1.6*level)},
  bark,growl,
  // Two paws of a trotting dog on the boards: claws first, then the soft pad.
  paws(level=1,side=0){
   const at=ctx.currentTime+.005,to=place(.34*level,side)
   for(const [wait,k] of [[0,1],[.018+.03*random(),.75]]){
    const t=at+wait
    for(let i=0;i<2+2*random();i++){const n=noise(),b=ctx.createBiquadFilter(),e=ctx.createGain(),s=t+.007*i*random();b.type='bandpass';b.Q.value=5;b.frequency.value=2300+1900*random();e.gain.setValueAtTime(0,s);e.gain.linearRampToValueAtTime(.8*k,s+.001);e.gain.exponentialRampToValueAtTime(.002,s+.016);n.connect(b).connect(e).connect(to);n.start(s,random()*.4,.03)}
    const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(190+40*random(),t);o.frequency.exponentialRampToValueAtTime(85,t+.05);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34*k,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.075);o.connect(g).connect(to);o.start(t);o.stop(t+.09)
   }
  },
  happy(level=1,side=0){take('dog-happy',level,side)},
  // Her lips: a breathy tone with a little scoop at its beginning.
  whistle(f,length=.4,level=1){const at=ctx.currentTime+.01,to=place(.075*level,-.1);tone(at,f*.94,f,.09,.6,to);tone(at+.05,f,f*1.004,length,1,to);const n=noise(),band=ctx.createBiquadFilter(),e=ctx.createGain();band.type='bandpass';band.frequency.value=f;band.Q.value=6;e.gain.setValueAtTime(.25,at);e.gain.exponentialRampToValueAtTime(.002,at+length);n.loop=true;n.connect(band).connect(e).connect(to);n.start(at);n.stop(at+length)},
  // Líza: a throat that trembles nine times a second.
  bleat(level=1,side=0){
   if(take('goat',level,side))return
   const at=ctx.currentTime+.01,to=place(.16*level,side),long=.62+.2*random(),o=ctx.createOscillator(),shake=ctx.createOscillator(),deep=ctx.createGain(),env=ctx.createGain()
   o.type='sawtooth';o.frequency.setValueAtTime(360,at);o.frequency.linearRampToValueAtTime(430,at+.12);o.frequency.linearRampToValueAtTime(330,at+long);shake.frequency.value=9.5;deep.gain.value=.4;env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.6,at+.06);env.gain.setValueAtTime(.6,at+long-.15);env.gain.linearRampToValueAtTime(0,at+long);shake.connect(deep).connect(env.gain)
   for(const [f,q,g] of [[720,5,1],[1500,6,.6],[2700,7,.3]]){const b=ctx.createBiquadFilter(),m=ctx.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;m.gain.value=g;o.connect(b).connect(m).connect(env)}
   env.connect(to);for(const x of [o,shake]){x.start(at);x.stop(at+long)}
  },
  // A stream into the pail, duller as it fills.
  milk(full=.5,side=0){
   if(take('milking',1,side,.05))return
   const at=ctx.currentTime+.005,to=place(.16,side),n=noise(),b=ctx.createBiquadFilter(),e=ctx.createGain();b.type='bandpass';b.Q.value=2.2;b.frequency.setValueAtTime(3400-1700*full,at);b.frequency.exponentialRampToValueAtTime(2100-900*full,at+.24);e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(1,at+.02);e.gain.exponentialRampToValueAtTime(.003,at+.27);n.connect(b).connect(e).connect(to);n.start(at,random()*.2,.28)
  },
  // Returns the function that ends his meal.
  eat(level=1){return take('dog-eat',level)?last:()=>{}},
  // 0 is the moo with which she leaves, 1 a shorter one.
  moo(which,level=1,side=0){take('cow',level,side,.02,which)},
  // One soft tsooee.
  call(level=1,side=.3){
   const long=take('siskin-call',level,side)
   if(!long){const at=ctx.currentTime+.02,to=place(.085*level,side);tone(at,4300,3300,.3,1,to)}
   return long||.35
  },
  // A hurried twitter that ends in a drawn-out wheeze, as siskins sing.
  // While one song lasts he starts no other. Returns the seconds still to sing.
  chirp(level=1,side=.3){
   if(ctx.currentTime<sings)return sings-ctx.currentTime
   const long=take('siskin-song',level,side,.02);if(long){sings=ctx.currentTime+long;return long}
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
