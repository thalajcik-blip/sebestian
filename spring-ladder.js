// Mend the cracked rung: four nails, two well-timed blows for each. A first blow
// in the golden middle drives the nail whole, and the gold grows with the streak.
import * as T from 'three'
import {kit,glint} from './spring-props.js'
import {ladderAt} from './spring-garden.js'

const {PI,sin}=Math,{smoothstep,clamp}=T.MathUtils
const centres=[.5,.34,.67,.44,.6,.37,.56,.48]
const nails=[[-.235,.022],[-.235,-.022],[.235,.022],[.235,-.022]]
// Text, then its start and end in chapter-one-ladder.mp3 or the named track.
const lines={
 start:['Jedna příčel praskla. Trefím-li zlatý střed, stačí na hřebík jedna rána.',0,5.45],
 miss:['Jejda, jen ne na palec!',5.45,7.85],
 one:['Na jednu ránu! První drží.',7.85,10.04],
 two:['Na jednu ránu! Druhý drží.',10.04,12.52],
 three:['Na jednu ránu! Už jen jeden.',12.52,15.05],
 perfect:['Čtyři hřebíky, čtyři rány. Tesař by to nesvedl líp!',15.05,19.83],
 clean:['Ani jednou vedle. Drží jako nová.',19.83,22.44],
 rung:['Drží jako nová.',25,26.59,'joy'],
 thumb:['Drží. A palec taky, jen trochu bolí.',22.44,25.97]
}
const quote=([text])=>'„'+text+'“'
export function ladder(scene,obstacles,player,audio,talk,finish){
 const [x,z]=ladderAt,root=new T.Group(),slope=.225
 root.position.set(x,0,z);root.rotation.x=slope;scene.add(root)
 const frame=kit(),spacing=.33,broken=4,rungY=.3+broken*spacing
 for(const s of [-1,1])frame.box(0x9a744b,s*.235,1.42,0,.06,2.84,.055)
 for(let i=0;i<8;i++)if(i!==broken)frame.stick(0xb58c5c,[-.26,.3+i*spacing,0],[.26,.3+i*spacing,0],.021)
 frame.build(root)
 const crack=kit()
 crack.stick(0xb58c5c,[-.26,rungY,0],[-.05,rungY-.055,-.02],.021,.012)
 crack.stick(0xb58c5c,[.26,rungY,0],[.02,rungY-.075,-.03],.021,.009)
 crack.stick(0xe6c490,[-.05,rungY-.055,-.02],[-.015,rungY-.05,-.026],.009,.002)
 const old=crack.build(root)
 const fresh=kit()
 fresh.box(0xe3bd84,0,0,0,.6,.082,.03)
 for(const y of [-.025,.004,.024])fresh.box(0xc99d62,.01,y,-.0155,.56,.003,.001)
 const slat=fresh.build(root,0,rungY,-.045)
 slat.visible=false
 const pegs=nails.map(([a,b])=>{
  const k=kit()
  k.piece(new T.CylinderGeometry(.004,.003,.07,8),0x57504a,0,0,.035,PI/2)
  k.piece(new T.CylinderGeometry(.0105,.0105,.005,12),0x6b635c,0,0,0,PI/2)
  const nail=k.build(root,a,rungY+b,-.12)
  nail.visible=false
  return nail
 })
 // The striking face is the origin of the head. The pivot is the grip.
 const tool=kit()
 tool.piece(new T.CylinderGeometry(.021,.021,.115,16),0x5a5550,0,.32,-.058,PI/2)
 tool.piece(new T.CylinderGeometry(.026,.026,.02,16),0x6c665f,0,.32,-.01,PI/2)
 tool.stick(0xa8743f,[0,0,-.06],[0,.35,-.06],.017,.013)
 const hammer=tool.build(root)
 hammer.visible=false
 const spark=glint(),flecks=Array.from({length:9},()=>{
  const s=new T.Sprite(spark);s.visible=false;root.add(s);return s
 })
 obstacles.push([x,0,z+.1,.6,2,.4])
 const ui=document.createElement('dialog')
 ui.id='ladder';ui.className='strikeGame'
 ui.setAttribute('aria-label','Spravit žebřinu')
 ui.innerHTML=`<header>Spravit žebřinu <output></output><small hidden></small></header>
 <button class="leave" aria-label="Zpět na dvůr">×</button>
 <section><div role="status"></div>
 <div class="track" aria-hidden="true"><span></span><em></em><i></i></div>
 <button class="strike" autofocus>Udeřit</button></section>`
 document.body.append(ui)
 const q=s=>ui.querySelector(s),track=q('.track'),zone=track.querySelector('span'),gold=track.querySelector('em'),needle=track.querySelector('i'),run=q('small')
 const score=q('output'),hint=q('[role=status]'),button=q('.strike')
 let done=false,count=0,misses=0,phase='aim',time=0,aim=0,centre,width,core,hit,whole=false,blows=0,missed=0,streak=0,burst=9,reach=0,pause=.62,wasVisible=true
 function mended(){
  old.visible=false;slat.visible=true
  pegs.forEach(p=>{p.visible=true;p.position.z=-.063})
 }
 function depth(){pegs.forEach((p,i)=>{p.position.z=-.12+.0285*clamp(count-2*i,0,2);p.visible=i<=count/2})}
 function prepare(){
  phase='aim';time=0
  centre=centres[count]
  // The green field widens after the second miss on the same nail.
  width=.115-.004*count+(misses>=2?.075:0)
  core=count%2?0:Math.min(.055,.026+.006*streak)
  gold.hidden=!core
  gold.style.left=(centre-core)*100+'%';gold.style.width=core*200+'%'
  zone.style.left=(centre-width)*100+'%';zone.style.width=width*200+'%'
  track.classList.remove('hit','miss','whole')
  depth()
 }
 function open(){
  wasVisible=player.root.visible
  player.root.visible=false
  old.visible=false;slat.visible=hammer.visible=true
  count=misses=blows=missed=streak=0;burst=9;run.hidden=true
  score.textContent='0 / 4'
  hint.textContent=quote(lines.start);talk.play(lines.start)
  button.textContent='Udeřit';track.hidden=false
  prepare();ui.showModal()
  const canvas=document.pointerLockElement
  if(canvas){
   document.exitPointerLock()
   ui.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
  }
 }
 function close(){
  ui.close()
  hammer.visible=false;for(const s of flecks)s.visible=false
  player.root.visible=wasVisible
  if(!done){old.visible=true;slat.visible=false;pegs.forEach(p=>p.visible=false)}
  // The verdict may outlast the dialog, so its subtitle moves to the yard.
  if(done)talk.reveal()
  else talk.stop()
  finish()
 }
 function strike(){
  if(phase==='won'){close();return}
  if(phase!=='aim')return
  phase='swing';time=0
  hit=Math.abs(aim-centre)<=width
  whole=Math.abs(aim-centre)<=core
  if(!blows++)talk.stop()
  track.classList.add(hit?'hit':'miss');track.classList.toggle('whole',whole)
  audio.chop('swing')
 }
 button.onclick=strike
 q('.leave').onclick=close
 ui.oncancel=e=>{e.preventDefault();close()}
 ui.onkeydown=e=>{
  e.stopPropagation()
  if(e.code!=='Space'&&e.code!=='KeyE')return
  e.preventDefault()
  if(!e.repeat)strike()
 }
 function land(){
  phase='impact';time=0
  if(!hit)audio.chop('knock')
  streak=hit?streak+1:0
  run.hidden=streak<2
  run.textContent=streak+(streak<5?' zásahy':' zásahů')+' v řadě'
  pause=hit&&count%2===0&&!whole?.36:.62
  if(!hit){
   misses++;missed++;hint.textContent=quote(lines.miss)
   // Every third miss is voiced, a run of them would only repeat itself.
   if(missed%3===1)talk.play(lines.miss)
   return
  }
  count+=whole?2:1
  audio.nail(streak,count%2===0)
  burst=0;reach=whole?1.5:count%2?.6:1
  depth()
  if(count%2===0)misses=0
  score.textContent=Math.floor(count/2)+' / 4'
  const line=count===8?verdict():whole&&[lines.one,lines.two,lines.three][count/2-1]
  if(line)talk.play(line)
  hint.textContent=line?quote(line):count%2?'A hned podruhé!':['','První drží.','Druhý drží.','Už jen jeden!'][count/2]
  if(count===8)done=true
 }
 function verdict(){
  if(blows===4)return lines.perfect
  if(!missed)return lines.clean
  return missed<3?lines.rung:lines.thumb
 }
 const eye=new T.Vector3(),look=new T.Vector3()
 function update(dt,cam){
  // The walker shows itself again every frame. Its hat would fill a tall screen.
  player.root.visible=false
  time+=dt
  const back=Math.max(.78,.62/cam.aspect)
  root.updateMatrixWorld()
  root.localToWorld(eye.set(-.17,rungY+.2,-back))
  root.localToWorld(look.set(0,rungY-.13,0))
  cam.position.copy(eye);cam.lookAt(look)
  let raised=.62,slip=0
  if(phase==='aim'){
   // The second blow of a pair follows quickly.
   const speed=(.68+.045*count)*(count%2?1.35:1)
   aim=.02+.96*(1-Math.abs(1-time*speed%2))
   needle.style.left=aim*100+'%'
   raised+=.04*sin(time*3)
  }else if(phase==='swing'){
   const u=clamp(time/.17,0,1)
   raised*=1-u*u
   slip=hit?0:.05*u
   if(u===1)land()
  }else if(phase==='impact'){
   raised*=smoothstep(time,hit?.1:.03,Math.min(.45,pause))
   slip=hit?0:.05*(1-smoothstep(time,.1,.45))
   if(time>pause){
    if(done){phase='won';track.hidden=true;button.textContent='Zpět na dvůr'}
    else prepare()
   }
  }
  burst+=dt
  flecks.forEach((s,i)=>{
   s.visible=burst<.45
   if(!s.visible)return
   const a=i*2.4+count,far=reach*(.07+.018*(i%4))*(1-(1-burst/.45)**3),peg=pegs[Math.ceil(count/2)-1]
   s.position.set(peg.position.x+far*Math.cos(a),peg.position.y+far*sin(a)-.12*burst*burst,peg.position.z-.07)
   s.scale.setScalar(.06*reach*(1-burst/.45))
  })
  if(phase==='won'){hammer.visible=false;return}
  // A miss slips onto the wood beside the nail.
  const nail=pegs[Math.min(3,Math.floor(Math.max(0,count-(phase==='impact'&&hit?whole?2:1:0))/2))]
  hammer.position.set(nail.position.x+slip,nail.position.y-.32-slip*.4,nail.position.z+(hit===false?slip*.5:0)-.004)
  hammer.rotation.set(-raised,0,0)
 }
 return {update,open,get playing(){return ui.open},get done(){return done},
  near:p=>Math.hypot(p.x-x,p.z-z+.45)<1.25,
  restore(){done=true;mended()}}
}
