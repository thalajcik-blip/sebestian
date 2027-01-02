// Recordings of chapters II, IV and V. Each file holds several lines and a step plays its
// part of one. The playhead stops with the game, muting only silences it.
// The chapter opens as soon as the first recording is here. The others arrive
// during play in the order of this list, or at once when a line asks for one.
import {volume} from './settings.js'
import {sounds} from './summer-sounds.js'

// File name and the gain in decibels that levels it with chapter I.
const two={opening:2.5,'lines-sebestian':1,'marianka-1':1.5,'marianka-2':1.5,'marianka-3':1.5,'forman-1':1.5,'memory-forman':1,'forman-2':1.5,sousedka:1.5,'chasa-1':.5,'chasa-2':.5,'deti-1':1,'deti-2':1,'deti-3':1,tesar:1,'lines-tesar':1,'lines-soused':2,'jakub-1':1,'jakub-2':1,'evening-1':1,'evening-2':1,'evening-prayer':1,'lines-marianka':1,'lines-forman':1,'lines-sousedka':1,'lines-jenik-4':1,'memory-awe':1,'memory-pipe':1,'memory-wreath':1,ending:2.5,'lines-sebestian-3':1,'lines-chasa':.5,laugh:0,'lines-sebestian-2':1,finds:1.5,'lines-sebestian-4':0,wreath:0,map:0,angelus:0,'lines-tesar-2':0,'horse-lines':0,pears:0}

// Chapter IV gets its recordings scene by scene, lines without one keep the
// reading speed.
export const four={'opening-1':2.5,'lines-map':2.6,'memory-prague':2.9,'opening-2':2.1,arrival:0,church:0,'lines-sebestian':0,apolena:0,lojzik:0,'lojzik-2':0,anezka:0,flower:0,finds:0,'lines-joy':0,extras:0,'hat-wind':0,lady:0,'lines-apolena':0,'lines-anezka':0,'memory-villages':1.5,crowd:0,'dispute-1':0,'dispute-2':0,'dispute-3':0,'dispute-4':0,escort:0,'jail-1':0,'memory-haystack':3.7,'jail-2':0,ferda:0,vincek:0,'blazej-1':0,'memory-horses':0,'blazej-2':0,'rosary-lines':0,'rosary-prayer':0,'rosary-choir':0,'rosary-matous':0,lamp:0,'gospel-1':0,'gospel-story':0,'gospel-2':0,'roch-1':0,'roch-story':0,'roch-2':0,stations:0,letter:0,'night-song':0,morning:0,bread:0,gifts:0,thanks:0,goodbye:0,hat:0,'ending-1':.7,trial:0,'ending-2':0}

// Chapter V gets its recordings season by season.
export const five={opening:0,dog:0,window:0,meeting:0,'memory-veronika':0,mistake:0,offers:0,sorry:0,why:0,'memory-fair':0,society:0,books:0,book:0,'about-book':0,'memory-spinning':0,thanks:0,'thanks-2':0,'gate-1':0,'gate-2':0,autumn:0,map:0,'map-names':0,'map-2':0,listener:0,'listener-2':0,'mother-talk':0,'games-verunka':0,'siskin-lesson':0,'beads-talk':0,'saints-clues':0,'saints-hints':0,'saints-answers':0,contract:0,'cow-1':0,'cow-2':0,farewell:0,evening:0,certificate:0,steps:0,'invite-rezka':0,'invite-tonca':0,'invite-barusa':0,'invite-fanynka':0,'invite-havelka':0,guests:0,'storm-story':0,'storm-loud':0,'storm-quiet':0,'feathers-talk':0,'after-reading':0,'after-reading-2':0,'fanynka-read':0,milk:0,'milk-2':0,'words-boat':0,'memory-words':0,spring:0,late:0,'full-room':0,capernaum:0,'capernaum-2':0,names:0,'siskin-spring':0,'games-sebestian':0,'saints-last':0,answer:0,flower:0,'goodbye-1':0,'goodbye-2':0,'spring-greeting':0,'spring-homeward':0,'spring-farewell':0,ending:0,'lines-sebestian':0,'lines-verunka':0,'lines-bell':0,'finds-sebestian':0,'finds-verunka':0,hat:0,'joy-sebestian':0,'joy-verunka':0,sneeze:0}

export function voices(ctx,{chapter='two',files=two}={}){
 if(!ctx)return null
 const output=ctx.createGain(),meter=ctx.createAnalyser(),tracks={}
 meter.connect(volume(ctx,'voices',output))
 const effects=sounds(ctx,output,chapter)
 // A missing recording leaves its subtitles to the reading speed.
 const requests={},failed=new Set()
 const load=name=>requests[name]??=(async()=>{
  try{
   const response=await fetch('chapter-'+chapter+'-'+name+'.mp3')
   if(!response.ok)throw Error(response.statusText)
   tracks[name]={buffer:await ctx.decodeAudioData(await response.arrayBuffer()),gain:10**(files[name]/20)}
   if(on&&line?.name===name)resume()
  }catch(error){failed.add(name);console.warn('Missing recording',name,error)}
 })()
 let line=null,on=false
 const first=Object.keys(files)[0],ready=first?load(first):Promise.resolve()
 // Four at a time leave room for whatever a line needs right now.
 function rest(){
  effects.load()
  const queue=Object.keys(files)
  const next=async()=>{while(queue.length)await load(queue.shift())}
  for(let i=0;i<4;i++)next()
 }
 function halt(){
  if(!line)return
  const now=ctx.currentTime
  line.offset=line.time();line.time=()=>line?.offset??0
  if(!line.source)return
  line.fade.gain.setTargetAtTime(0,now,.008)
  line.source.stop(now+.05)
  line.source=null
 }
 function resume(){
  if(!line||line.source)return
  const track=tracks[line.name]
  if(!track){
   // A recording still on its way joins the line where it is by then.
   const {offset,length}=line,start=ctx.currentTime
   line.time=()=>Math.min(length,offset+ctx.currentTime-start)
   return
  }
  line.offset=line.time()
  if(line.offset>=line.length)return
  const source=ctx.createBufferSource(),fade=ctx.createGain(),start=ctx.currentTime,{offset,length,from,db,muffled}=line
  source.buffer=track.buffer;fade.gain.value=track.gain*10**(db/20)
  // Somebody outside a closed window loses the high tones.
  if(muffled){const pane=ctx.createBiquadFilter();pane.type='lowpass';pane.frequency.value=muffled;pane.Q.value=.5;source.connect(pane).connect(fade)}else source.connect(fade)
  fade.connect(meter)
  source.start(start,from+offset,length-offset)
  Object.assign(line,{source,fade,time:()=>Math.min(length,offset+ctx.currentTime-start)})
 }
 return {
  ready,rest,output,meter,effects,
  // A line much louder or quieter than its neighbours brings its own decibels,
  // one heard through a window also the tone in Hz above which it is muffled.
  say(name,from,to,db=0,muffled=0){
   halt();line=null
   if(!files.hasOwnProperty(name)||failed.has(name))return
   load(name)
   line={name,db,muffled,from,length:to-from,offset:0,time:()=>0}
   if(on)resume()
  },
  stop(){halt();line=null},
  play(active){on=active;effects.play(on);if(on)resume();else halt()},
  has:name=>!!tracks[name],
  // How long a step or comment with this line lasts, or the time to read it.
  length:([name,from,to],unheard,rest=.4)=>name in files&&!failed.has(name)?to-from+rest:unheard,
  // Seconds into the line, or null while nothing can be heard.
  get time(){return ctx.state==='running'&&line?.source&&line.time()<line.length?line.time():null}
 }
}
