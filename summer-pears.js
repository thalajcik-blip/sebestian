// A fallen pear in the hand. The player turns it and looks for the hole of a
// worm, which always starts on the far side. The other pears carry a harmless
// mark. Every pear is decided in one go and a wrong guess loses nothing.
import * as T from 'three'
import {kit} from './spring-props.js'
import {choice} from './summer-choice.js'

const {sin,cos,PI,abs,min,max,exp}=Math,{smoothstep,clamp,lerp}=T.MathUtils
const size=1.75,height=1.05
const outline=new T.SplineCurve([[0,-.043],[.012,-.0455],[.03,-.039],[.0425,-.019],[.0445,.002],[.037,.024],[.0255,.044],[.0185,.06],[.011,.07],[0,.071]].map(p=>new T.Vector2(...p))).getPoints(44)
// The healthy ones by their mark, as told once the player has decided.
const marks={bruise:'jen otlučená od pádu',leaf:'jen se na ni přilepil list',ladybird:'jen si na ní hoví beruška',russet:'jen má drsnou slupku'}
const kinds=['bruise','leaf','worm','ladybird','russet','worm']
const skins=[[0xc9b13f,0xb5702c],[0xd2a43c,0xc0622a],[0xb9b34a,0xb98a33]]
const around=Array.from({length:24},(_,i)=>{const y=1-(i+.5)/12,a=i*2.39996,r=Math.sqrt(1-y*y);return new T.Vector3(r*cos(a),y,r*sin(a))})
const front=new T.Vector3(0,0,1)

// A point of the skin and the way out of it, h goes from -1 at the foot to 1.
function surface(a,h){
 const i=clamp(Math.round((h+1)/2*(outline.length-1)),1,outline.length-2),p=outline[i],q=outline[i+1],o=outline[i-1]
 const nx=q.y-o.y,ny=o.x-q.x,l=Math.hypot(nx,ny)
 return [new T.Vector3(p.x*sin(a),p.y,p.x*cos(a)),new T.Vector3(nx/l*sin(a),ny/l,nx/l*cos(a))]
}
function sit(o,a,h,lift=0){
 const [p,n]=surface(a,h)
 o.position.copy(p).addScaledVector(n,lift);o.quaternion.setFromUnitVectors(front,n)
 return n
}
function closeUp(i){
 const kind=kinds[i],root=new T.Group(),k=kit(),g=new T.LatheGeometry(outline,56),count=g.index.count
 k.piece(g,0xffffff)
 k.stick(0x5a4028,[0,.066,0],[.004,.085,.002],.0034,.0027);k.stick(0x5a4028,[.004,.085,.002],[.015,.106,.005],.0027,.0036)
 // The dried flower at the foot is easily mistaken for a hole.
 for(let j=0;j<5;j++){const a=j*2*PI/5;k.ball(0x4d3a22,.0055*sin(a),-.0455,.0055*cos(a),.0036,.0026,.0036)}
 const body=k.build(root),at=body.geometry.attributes.position,paint=body.geometry.attributes.color
 const [skin,blush]=skins[i%3].map(c=>new T.Color(c)),green=new T.Color(0x9ba03f),brown=new T.Color(0x7a5227),cork=new T.Color(0x9a7038)
 const [spot]=surface(0,-.12),v=new T.Vector3(),c=new T.Color()
 for(let j=0;j<count;j++){
  v.fromBufferAttribute(at,j)
  const a=Math.atan2(v.x,v.z),grain=sin(v.x*913+i)*sin(v.y*877+2*i)*sin(v.z*941)
  c.copy(skin).lerp(green,.55*smoothstep(v.y,.02,.07)).lerp(blush,.6*smoothstep(cos(a-1.9-i),-.1,1)*(1-smoothstep(v.y,.02,.06)))
  if(grain>.42)c.lerp(brown,.38)
  const near=v.distanceTo(spot)+.0025*sin(a*17)+.002*sin(v.y*420)
  if(kind==='bruise')c.lerp(brown,.72*(1-smoothstep(near,.011,.017)))
  if(kind==='russet')c.lerp(cork,.75*(1-smoothstep(near,.012,.026))*(.7+.3*sin(v.y*900)*sin(a*41)))
  c.toArray(paint.array,3*j)
 }
 const mark=new T.Group();root.add(mark)
 let worm=null
 const m=kit()
 if(kind==='worm'){
  for(let j=0;j<11;j++){const a=j*2*PI/11;m.ball(j%2?0x8a5f2c:0x73491f,.0062*cos(a),.0062*sin(a),.0002,.0023,.0021,.0013)}
  m.ball(0x1f120a,0,0,-.0004,.0056,.0056,.0012)
  m.build(mark)
  worm=new T.Group();mark.add(worm)
  const w=kit()
  for(let j=0;j<7;j++)w.ball(j%2?0xf3e3b8:0xe9d3a0,.0009*j*j*.35,.0006*j*j*.5,.0028*j,.0034,.0034,.0026)
  w.ball(0x8a4a28,.0132,.0112,.0205,.0036,.0036,.0034)
  for(const s of [-1,1])w.ball(0x1c100a,.0132+.0017*s,.0122,.0235,.0008,.0009,.0008)
  w.build(worm)
 }else if(kind==='leaf'){
  m.ball(0x8c7a35,0,0,.0012,.0085,.0155,.0011);m.stick(0x5f4a22,[0,-.022,.001],[0,.013,.0026],.0008,.0004)
  for(const s of [-1,1])for(let j=0;j<3;j++)m.stick(0x6f5a28,[0,-.008+.006*j,.0024],[.006*s,-.003+.006*j,.0019],.0005,.0003)
  m.build(mark)
 }else if(kind==='ladybird'){
  m.ball(0xc22a1a,0,0,.002,.0042,.005,.0034);m.ball(0x17110f,0,.0048,.0016,.0024,.002,.0019)
  m.ball(0x17110f,0,0,.0052,.0004,.0046,.0003)
  for(const [x,y] of [[-.002,.0018],[.002,.0018],[-.0023,-.0015],[.0023,-.0015]])m.ball(0x17110f,x,y,.0045,.0009,.0009,.0007)
  for(const s of [-1,1])for(const y of [-.002,.001,.0035])m.stick(0x17110f,[.003*s,y,.001],[.0062*s,y+.001,.0003],.0004,.0003)
  m.build(mark)
 }
 root.traverse(o=>{o.castShadow=false})
 root.visible=false
 return {root,mark,worm,kind}
}

// place(i) tells where a pear lies, judged(i,keep) stores the decision and
// returns how many healthy ones are in the basket.
export function pearGame({play,touch,audio,place,judged,settled}){
 const {scene,cam,player,shot}=play
 const hands=kinds.map((_,i)=>closeUp(i));for(const h of hands)scene.add(h.root)
 const ask=choice(touch,'Prohlédnout hrušku')
 const board=document.createElement('section')
 board.className='flock pears';board.hidden=true;board.setAttribute('role','status')
 board.innerHTML='<strong></strong> <span></span><b aria-hidden="true"><b></b></b>'
 const field=document.createElement('div')
 field.className='turning';field.hidden=true
 document.body.append(field,board)
 const tell=(title,text)=>{board.children[0].textContent=title;board.children[1].textContent=text},bar=board.querySelector('b b')
 let i=0,held=hands[0],stage='',clock=0,out=0,answer=null,practised=false,shown=true
 const spin=new T.Vector2(),drags=new Map(),keys=new Set(),seen=new Set()
 const eye=new T.Vector3(),right=new T.Vector3(),above=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),aim=new T.Quaternion(),turned=new T.Vector3()
 const live=()=>stage==='look'&&shown
 // Dragging moves the near side with the finger. A flick keeps turning a while.
 field.onpointerdown=e=>{if(!live()||drags.size)return;drags.set(e.pointerId,[e.clientX,e.clientY]);field.setPointerCapture(e.pointerId);spin.set(0,0)}
 field.onpointermove=e=>{
  const d=drags.get(e.pointerId);if(!d||!live())return
  const k=5.2/Math.min(innerWidth,innerHeight),x=(e.clientX-d[0])*k,y=(e.clientY-d[1])*k
  d[0]=e.clientX;d[1]=e.clientY
  turn(x,y);spin.set(lerp(spin.x,x*60,.4),lerp(spin.y,y*60,.4))
 }
 field.onpointerup=field.onpointercancel=e=>drags.delete(e.pointerId)
 field.oncontextmenu=e=>e.preventDefault()
 const ways={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]}
 addEventListener('keydown',e=>{if(live()&&e.code in ways){keys.add(e.code);e.preventDefault()}})
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();drags.clear()})
 function turn(x,y){
  const o=held.root
  o.quaternion.premultiply(q.setFromAxisAngle(above,x)).premultiply(q.setFromAxisAngle(right,y)).normalize()
 }
 const facing=()=>turned.copy(n).applyQuaternion(held.root.quaternion).dot(eye)
 function decide(keep){
  const worm=held.kind==='worm',full=judged(i,worm)
  stage='told';clock=0;ask.hide();drags.clear();keys.clear();field.hidden=true
  answer={worm,full}
  practised=true
  audio.rustle();if(worm!==keep)audio.pluck(5)
  // Pears with a worm have their line once the hand is empty.
  if(!worm)audio.voices?.say('pears',...full===4?[3.1,4.44,-1.5]:keep?[0,1.4,-1]:[1.5,3.05,5.5])
  board.children[2].hidden=true
  if(worm)tell(keep?'Kdepak!':'Dobře ses díval!','V téhle už někdo bydlí. Zůstane ježkovi.')
  else tell(full===4?'Košík je plný!':keep?'Do košíku s ní!':'Té by byla škoda!',`Je zdravá, ${marks[held.kind]}. ${full===4?'Odnes ho dětem.':'V košíku '+(full===1?'je':'jsou')+` ${full} ze 4.`}`)
  if(worm){
   // The hole comes round to the player.
   turned.copy(n).applyQuaternion(held.root.quaternion)
   aim.setFromUnitVectors(turned,eye).multiply(held.root.quaternion)
  }
 }
 return {
  end:Infinity,mouse:true,skip:'Zpět do hry',
  start(id){i=id;held=hands[i]},
  begin(){
   const [x,z]=place(i),o=held.root
   stage='look';clock=out=0;answer=null;spin.set(0,0);seen.clear();keys.clear();drags.clear()
   o.visible=true;o.position.set(x,.05,z);o.scale.setScalar(size)
   const a=held.kind==='bruise'||held.kind==='russet'?0:Math.random()*2*PI
   n.copy(sit(held.mark,a,a?-.35+.6*Math.random():-.12,held.kind==='leaf'?.0004:0))
   this.view();cam.updateMatrixWorld()
   eye.set(cam.position.x-x,cam.position.y-height,cam.position.z-z).normalize()
   right.setFromMatrixColumn(cam.matrixWorld,0);above.setFromMatrixColumn(cam.matrixWorld,1)
   // Whatever there is to find starts out of sight.
   do o.rotation.set(.5*(Math.random()-.5),Math.random()*2*PI,.5*(Math.random()-.5));while(facing()>-.45)
   board.children[2].hidden=false;bar.style.width=0
   tell(practised?'Není v ní dírka?':'Není v ní dírka po červíkovi?',touch?'Otáčej hruškou prstem.':'Otáčej hruškou myší, nebo šipkami.')
   board.hidden=field.hidden=!shown
   ask.ask('Kam s ní?',['Do košíku','Nechat ležet'],k=>{if(stage==='look')decide(!k)},true)
  },
  act(dt,t){
   clock+=dt
   const o=held.root,[x,z]=place(i)
   let pace=0
   if(stage==='look'){
    let kx=0,ky=0
    for(const k of keys){kx+=ways[k][0];ky+=ways[k][1]}
    if(kx||ky)spin.set(clamp(kx,-1,1)*2.3,clamp(ky,-1,1)*2.3)
    if(!drags.size){turn(spin.x*dt,spin.y*dt);spin.multiplyScalar(exp(-3.6*dt))}
    else spin.multiplyScalar(exp(-9*dt))
    pace=spin.length()
    around.forEach((d,j)=>{if(turned.copy(d).applyQuaternion(o.quaternion).dot(eye)>.5)seen.add(j)})
    const share=seen.size/around.length
    bar.style.width=100*share+'%';board.classList.toggle('seen',share>.95)
   }else if(answer?.worm)o.quaternion.slerp(aim,1-exp(-5*dt))
   if(held.worm){
    // The worm looks out once the pear is held still, and hides again.
    const wants=facing()>.55&&pace<.9?1:0
    if(wants&&out<.04&&stage==='look')audio.pluck(2)
    out+=clamp(wants-out,-3.5*dt,1.5*dt)
    held.worm.position.z=-.026*(1-out);held.worm.visible=out>.02
    held.worm.rotation.z=.35*sin(3*clock)*out
   }
   if(held.kind==='ladybird')held.mark.rotateZ(.5*sin(.9*clock)*dt)
   const last=answer?.worm?2.9:2.5,down=answer?smoothstep(clock,last-.55,last):0
   o.position.set(x,lerp(.05,height,smoothstep(t,0,.55))-.42*down,z)
   if(answer&&clock>last)play.next()
  },
  view(){
   player.root.visible=false
   const [x,z]=place(i),low=.035*Number(cam.aspect<1)
   shot([x+.06,height+.1,z-.42],[x,height+.012-low,z],0,1.12)
  },
  visible(on){shown=on;ask.visible(on);board.hidden=!on||!stage;field.hidden=!on||stage!=='look';if(!on){keys.clear();drags.clear()}},
  finish(){stage='';ask.hide();board.hidden=field.hidden=true;held.root.visible=false;audio.voices?.stop();settled(i,answer)}
 }
}
