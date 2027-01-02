// Runs the scenes of chapter II. A scene is a list of steps: spoken lines, a
// memory from the album, a minigame, a signature on the sheet or a short film.
// The modules for each part of the day add their people, places and steps.
import * as T from 'three'
import {articulation} from './articulation.js?lip2'
import {villager} from './villagers.js?standing'
import {child,babble} from './spring-children.js'
import {skirt,cycle} from './skirt-walk.js'
import {labour} from './summer-labour.js'
import {memoryPage,paintings} from './album.js'
import {soon} from './pictures.js'

const {sin,hypot,atan2,PI}=Math
const quiet={open:0,round:0}
export const me='Šebestián',everyone='Všichni'
// How long a short line stays up until its recording arrives.
export const reading=text=>1.1+text.split(' ').length/2.4

export function director({scene,template,cam,pos,player,obstacles,audio,sheet,complete,refresh,say,melt=null}){
 const jaw=articulation(player.root,true)
 const page=memoryPage('',[])
 const curtain=document.createElement('div')
 curtain.id='curtain'
 document.body.append(curtain)

 // A camera placed for a wide window steps back on a narrow one.
 const from=new T.Vector3(),at=new T.Vector3()
 // A tall screen steps back to keep the width, at most `reach` times as far
 // where a wall or Šebestián stands behind the camera.
 function shot(a,b,push=0,reach=9){
  at.set(...b);from.set(...a).sub(at)
  const k=Math.min(reach,Math.max(1,1.12/cam.aspect))*(1-push)
  cam.position.copy(at).addScaledVector(from,k)
  cam.lookAt(at)
 }

 // People. Those out of sight are not posed, so their shadows stay cached.
 const people=[]
 function actor(name,root,pose,move,size){
  const block=[0,0,0,-9,1.7,-9]
  obstacles.push(block)
  const a={name,root,on:true,
   stand(x,z,yaw,sit=false,y=0){
    a.on=root.visible=true
    move(x,z,yaw,sit,y)
    block[0]=x;block[2]=z;block[3]=block[5]=y?-9:size
    return a
   },
   loose(){block[3]=block[5]=-9},
   away(){a.on=root.visible=false;block[3]=block[5]=-9},
   near:r=>a.on&&hypot(pos.x-root.position.x,pos.z-root.position.z)<r,
   pose
  }
  people.push(a)
  return a
 }
 function man(name,look,sits=false){
  const v=villager(scene,template,0,false,false,{standing:true,sits,z:0,yaw:0,look:{name,...look}})
  const work=labour(v.root)
  const a=actor(name,v.root,(dt,time,talking,mouth,bow)=>{
   work.release()
   v.pose(dt,pos,time,talking,bow,mouth,false)
   work.apply()
  },v.place,.42)
  // work() takes the pose of a man at work, or nothing when he is done.
  a.work=pose=>{if(!pose)work.release();work.set(pose??null)}
  // Walking on bending knees with feet that stay where they land. The phase
  // grows by a full turn over two steps, `cycle` metres long together.
  // Scenes move him after he was posed, so the legs are set again at once.
  a.walk=(phase,amount,cycle=1.2)=>{work.release();work.walk(phase/(2*PI),amount,cycle);work.apply()}
  // The same by the distance covered, null ends it.
  a.stroll=gone=>{
   if(gone===null)a.walk(0,0);else a.walk(gone*2*PI/1.12,1,1.12)
  }
  a.hold=v.hold;a.raise=v.raise;a.grasp=v.grasp;a.reach=v.reach;a.atTable=v.atTable
  return a
 }
 // The sister leans on her stick, other women keep one hand on the belt.
 // look.wrists ends her forearms there and the caller adds the hands.
 function woman(name,look,sister=false){
  const v=villager(scene,template,0,true,sister,{standing:true,z:0,yaw:0,wrists:look.wrists,look:{name,...look}})
  let work=null,led=false
  const a=actor(name,v.root,(dt,time,talking,mouth,bow)=>{
   work?.release()
   // With her hands led she neither waves nor counts as a passer-by.
   v.pose(dt,pos,led?Math.max(0,time):time,talking,bow,mouth,false)
   work?.apply()
  },v.place,.42)
  a.raise=v.raise;a.grasp=v.grasp;a.signal=v.signal
  // Leads her hands and eyes, null ends it.
  a.work=pose=>{led=!!pose;if(!pose)work?.release();else work??=labour(v.root);work?.set(pose&&{...pose,only:'arms'})}
  // A real step by the distance covered, null ends it. Call it once while the
  // chapter loads, because it gives her skirt a shader of its own.
  let hem=null
  // `long` is the ground covered in two steps, short for an old woman.
  a.stroll=(gone,amount=1,long=cycle)=>{
   work??=labour(v.root);hem??=skirt(v.root);const phase=gone===null?0:gone*2*Math.PI/long
   work.release();work.walk(phase/(2*Math.PI),gone===null?0:amount,long);work.apply();hem(phase,gone===null?0:amount)
  }
  return a
 }
 // Seated villagers keep the place they were built for.
 function seated(name,v){
  const a={name,root:v.root,on:true,raise:v.raise,near:r=>a.on&&hypot(pos.x-v.root.position.x,pos.z-v.root.position.z)<r,
   pose:(dt,time,talking,mouth)=>v.pose(dt,pos,time,talking,0,mouth,false),
   show(on){a.on=v.root.visible=on}}
  people.push(a)
  return a
 }
 // The shared child model stands at the pond, so it gets a frame of its own.
 function kid(name,girl,look){
  const frame=new T.Group();scene.add(frame)
  const c=child(frame,girl,look)
  frame.children[0].position.set(0,0,0);frame.children[0].rotation.y=0
  let yaw=0
  const a=actor(name,frame,(dt,time,talking,mouth)=>{
   const turn=T.MathUtils.clamp(atan2(sin(atan2(pos.x-frame.position.x,pos.z-frame.position.z)-yaw),Math.cos(atan2(pos.x-frame.position.x,pos.z-frame.position.z)-yaw)),-1,1)
   c.listen(clock,a.near(5)?turn:.3)
   c.speak(mouth.guess?babble(clock+frame.position.x):.85*(1-Math.exp(-2.4*mouth.open)))
  },(x,z,r,_,y)=>{yaw=r;frame.position.set(x,y,z);frame.rotation.set(0,r,0);c.walk(0,0)},.34)
  a.walk=c.walk;a.speak=c.speak;a.hold=c.hold;a.lift=c.lift;a.grip=c.grip;a.hands=c.hands;a.gaze=c.gaze;a.apron=c.apron
  a.face=r=>{yaw=r;frame.rotation.y=r}
  return a
 }

 const views={},scenes={},places={},spots=[],remarks={},extras=[]
 // A chapter may let its shots dissolve instead of going through black. `melt.keep()`
 // then holds the last picture and `melt.fade(dt)` lets it go.
 let latest=null,steps=null,index=0,step=null,time=0,tune=null,clock=0,on=false
 // The pen writes the fresh names and their crosses in the rhythm of the styles.
 const strokes=[.4,.85,1.4,1.7,2]
 let written=0
 const mark=id=>({sign:true,end:3.5,begin(){complete(id);sheet.sign(true);written=0},
  act(dt,t){while(sheet.fresh&&t>=strokes[written]){written++;audio.scratch()}},finish(){sheet.sign(false)}})
 function put(x,z,towards,z2){
  pos.set(x,0,z)
  player.root.rotation.y=z2===undefined?towards:atan2(towards-x,z2-z)
 }
 // After a film the camera also turns, so the player looks where Šebestián does.
 let ahead=null
 function land(x,z,facing){put(x,z,facing);ahead=facing-Math.PI}
 // Behind a memory the camera stands still where the last shot left it. Most
 // shots push in slowly, and a push that starts anew would jump back.
 const last={position:new T.Vector3(),quaternion:new T.Quaternion(),on:false}
 function begin(id){
  if(places[id])put(...places[id])
  if(comment?.voice)audio.voices?.stop()
  comment=null;queue.length=0
  steps=scenes[id];index=-1;last.on=false
  // Whatever the scene will remember is fetched before anything else.
  for(const {memory} of steps)if(memory)soon(paintings(memory.art))
  // A short first shot was made to go dark. Where pictures dissolve it would only
  // flash between what the player sees and the next place, so it is left out.
  const [first]=steps,flash=melt&&!step&&first.cut==='out'&&first.end<=.6&&!first.lines&&!first.voice&&!first.memory
  next()
  if(flash)next()
 }
 function silence(fade){tune?.stop(fade);tune=null}
 function next(){
  const old=step,coming=steps[index+1]
  if(melt&&(old?.cut?.includes('out')||coming?.cut?.includes('in')||!old&&coming?.cut))melt.keep()
  else if(old&&coming&&!old.memory)melt?.keep(true)
  if(old?.voice||step&&uttered)audio.voices?.stop()
  uttered=null
  old?.finish?.()
  if(old?.memory){page.hidden=true;document.body.classList.remove('remembering');silence()}
  step=steps[++index]??null
  time=0
  if(!step){steps=null;curtain.style.opacity=0}
  step?.begin?.()
  if(step?.voice)audio.voices?.say(...step.voice)
  if(step?.memory){
   page.select(step.memory.title,step.memory.art,step.memory.label,step.memory.joined)
   page.hidden=false;document.body.classList.add('remembering')
  }
  if(step?.game){document.exitPointerLock?.();step.game.show()}
  refresh()
 }

 // Short lines that leave the player free to walk.
 const queue=[],said=new Set()
 // Remarks hold a text, or a text with its recording. A line of a step may
 // bring a recording of its own as its fourth value, and lines that share one
 // list share the recording. A line without words,
 // such as a laugh, moves the mouths and shows no subtitle.
 let comment=null,uttered=null
 function tell(who,text,voice){
  if(comment?.voice)audio.voices?.stop()
  comment={who,text,voice,time:0,end:voice&&audio.voices?.length(voice,0,.25)||reading(text)}
  if(voice)audio.voices?.say(...voice)
 }
 function remark(id,heard=false){
  if(said.has(id))return
  said.add(id)
  if(!heard&&remarks[id])queue.push(remarks[id])
 }
 const close=(a,b,r)=>hypot(pos.x-a,pos.z-b)<r
 // The parlour lies fifty metres above the yard, so distances on the ground
 // alone would offer him the yard's prompts through its floor.
 const indoors=()=>pos.y>40&&pos.y<60
 const spot=()=>spots.find(s=>!!s.inside===indoors()&&s.near())
 function prompt(){
  if(step)return step.offer??step.skip??(step.memory?'Přeskočit vzpomínku':step.lines?'Přeskočit rozhovor':step.sign?'Pokračovat':'')
  return spot()?.prompt()??''
 }
 function interact(){
  if(step?.press)return step.press()
  if(step){if(!step.game&&!step.pray)next();return}
  spot()?.act()
 }
 let still=0,running=0
 function update(dt,moved){
  clock+=dt
  if(step&&!step.game){
   // The recording leads the subtitles as long as it lasts, until a line
   // with a recording of its own takes over.
   const spoken=step.voice&&!uttered?audio.voices?.time:null
   time+=dt
   if(spoken!=null)time=Math.abs(spoken-time)>.25?spoken:time+(spoken-time)*.2
   step.act?.(dt,time)
   if(step&&time>=step.end)next()
  }
  if(!step&&!comment&&queue.length)tell(me,...[].concat(queue.shift()))
  if(!step){
   still=moved?0:still+dt
   running=moved>3*dt?running+dt:0
   if(running>1.6)remark('run')
   if(still>25)remark('rest')
  }
  if(comment&&(comment.time+=dt)>=comment.end)comment=null
  const cue=step?(step.live?step.live():step.lines?.findLast(([t])=>time>=t)):comment&&[0,comment.who,comment.text]
  const who=cue?cue[1]:null
  const own=cue?.[3],voice=own??(step??comment)?.voice
  if(!cue)uttered=null
  else if(own&&uttered!==own){uttered=own;audio.voices?.say(...own)}
  // The fifth value of a line is the gesture of the one who says it.
  if(cue!==latest){latest=cue;if(cue?.[4])people.find(a=>a.on&&a.name===who)?.signal?.(cue[4])}
  const mouth=who&&voice&&audio.voices?.has(voice[0])&&(own||cue[0]<voice[2]-voice[1])?audio.articulation():who?{open:.19+.12*sin(16*clock),round:0,guess:true}:quiet
  // Several people may sing one line, step.singing(name) tells whose mouth moves.
  const sings=name=>!!step?.singing?.(name),song={open:.3+.1*sin(9*clock),round:.4}
  jaw(sings(me)?song.open:who===me||who===everyone?mouth.open:0,0)
  const bow=step?.bow?bowed():0
  const inScene=a=>step?.live||step?.crowd||step?.lines?.some(l=>l[1]===a.name)
  for(const a of people){
   if(!a.on||!step&&!a.near(24))continue
   const talking=who===a.name||who===a.group||who===everyone&&a.near(7)
   a.talking=talking
   a.pose(dt,step&&inScene(a)?time:-1,talking,sings(a.name)?song:talking?mouth:quiet,bow)
  }
  for(const f of extras)f(dt,clock)
  // A prayer is one text, or lines with their recordings.
  if(step?.pray&&!step.lines)say(time<3.93?me:null,step.pray)
  else if(cue?.[2])say(who,cue[2])
  else say(null)
  if(step?.memory){
   const {lines}=step.memory,[start,stop,fade]=step.music??[Infinity,0]
   page.show(time,lines,step.end)
   if(!tune&&time>=start&&time<stop)tune=audio.music(0,.3)
   if(tune&&time>=stop)silence(fade)
  }
  melt?.fade(dt)
  if(!step)return melt?.steady(undefined,null,dt)
  const {cut=''}=step,ease=.45
  curtain.style.opacity=step.black?1:melt?0:Math.max(cut.includes('in')?1-time/ease:0,cut.includes('out')?1-(step.end-time)/ease:0,0)
  if(step.pray)return
  const view=step.view??steps.slice(0,index).findLast(s=>s.view)?.view
  if(step.memory&&!step.view&&last.on){cam.position.copy(last.position);cam.quaternion.copy(last.quaternion)}
  else if(view){
   ;(typeof view==='function'?view:views[view])?.(who,time,index===0&&cue===step.lines?.[0])
   last.position.copy(cam.position);last.quaternion.copy(cam.quaternion);last.on=true
  }
  melt?.steady(dt,who)
 }
 const bowed=()=>Math.max(0,Math.min(1,time/1.6,(step.end-time)/1.6))
 return {scene,pos,player,cam,audio,shot,melt,people,man,woman,kid,seated,views,scenes,places,spots,remarks,extras,mark,complete,put,land,turned(){const a=ahead;ahead=null;return a},begin,next,tell,remark,close,get speaking(){return !!comment||queue.length>0},
  prompt,interact,update,
  prayer(){
   if(step?.pose)return step.pose(time)
   if(!step?.pray&&!step?.bow)return
   const f=bowed()
   return {prayer:true,heading:player.root.rotation.y,phase:1.55*f,sign:0,kneel:0,place:0,release:0,join:0,lean:0,bow:f}
  },
  get step(){return step},get time(){return time},
  get busy(){return !!step},get light(){return step?.light},get filming(){return !!step?.film},get lit(){return !!step?.lit},
  // A step with buttons on the screen needs the free mouse.
  get mouse(){return !!step?.mouse},
  // Films move Šebestián themselves, delta is his step in this frame.
  walk(dt,delta){step?.walk?.(dt,delta)},
  get staged(){return !!step&&!step.pray},get reading(){return !!step?.game?.open},
  get hush(){return !!step?.music||!!step?.game?.hush},
  // A film or a painted memory takes the player away from the village.
  get elsewhere(){return !!step?.film||!!step?.memory},
  // People close to the camera move, so the picture must not keep old frames.
  get lively(){return !!step||people.some(a=>a.near(9))},
  show(v){on=v;step?.visible?.(on);page.hidden=!on||!step?.memory;document.body.classList.toggle('remembering',!page.hidden)}}
}
