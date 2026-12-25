// The bark boat race across the pond. Breath pushes the boat away from the
// point you blow at, so one gesture both drives and steers.
import * as T from 'three'
import {kit} from './spring-props.js'
import {reeds,radius} from './spring-bank.js?levels'
import {lily} from './spring-shore.js?levels'

const {sin,cos,PI,hypot,atan2,min,max,abs}=Math
const {clamp,smoothstep,lerp}=T.MathUtils
const surface=.06,startX=4.35,finishX=13.5,middle=26
const lanes={
 // One careful line south of the reeds, one bold line between them.
 careful:[[6.3,25.1],[7.6,24.85],[8.6,25.35],[9.7,25.6],[10.9,25.5],[12.2,25.3],[14.4,25.7]],
 bold:[[6.4,26.75],[7.5,27],[8.8,26.75],[9.6,27.75],[10.6,27.85],[12.1,27.2],[14.4,26.4]]
}
const slots=[[5.7,24.55],[6.3,27.75],[8.05,24.85],[8.3,27.1],[9.95,25.45],[11.6,24.4],[11.7,27.9],[12.7,25.2]]
// Breath fills up to the green zone, which is wide and pays the same throughout.
const ripe=.72,burst=1.15,limit=1.4
const strengthOf=charge=>charge>burst?.18:charge>=ripe?.38:.27*(charge/ripe)**1.4
const places=['první','druhá','třetí']
// What the children say. The recordings are listed in spring-pond.js.
const lines={
 ducks:'Kačenka: „Pozor na kachničky, strýčku!“',
 again:'Kačenka: „Strýčku, vy už to umíte!“',
 close:'Kačenka: „To bylo o kousek, strýčku!“',
 comfort:'Kačenka: „Nevadí, strýčku. Musíte foukat zrovna akorát.“',
 reeds:'Jeník: „Jejda, zase to rákosí!“',
 finish:'Jeník: „Jsem v cíli!“',
 rematch:'Jeník: „Ještě jednou! Teď vás předjedu!“'
}

function duck(scene,small){
 const k=kit(),s=small?.42:1
 const coat=small?0xf0cf62:0x8a6844,dark=small?0xd6ab3f:0x5d432b
 k.ball(coat,0,.055*s,0,.105*s,.075*s,.17*s)
 k.ball(dark,0,.085*s,-.05*s,.088*s,.055*s,.125*s)
 k.ball(dark,0,.1*s,-.17*s,.04*s,.03*s,.06*s,-.5)
 k.ball(coat,0,.135*s,.13*s,.04*s,.08*s,.045*s,.3)
 k.ball(small?coat:dark,0,.215*s,.15*s,.055*s,.05*s,.06*s)
 k.ball(0xd98a33,0,.205*s,.215*s,.026*s,.012*s,.04*s)
 for(const side of [-1,1])k.ball(0x17130f,side*.043*s,.228*s,.175*s,.009*s)
 return k.build(scene)
}
export function regatta(scene,cam,boats,audio,touch,{voice,finish}){
 const root=new T.Group()
 scene.add(root);root.visible=false
 // Two hazel rods with a string of ribbons mark the far side.
 const gate=kit()
 for(const z of [24.05,27.95])gate.stick(0x7b5a38,[finishX,-.1,z],[finishX,1.05,z],.022,.016)
 const ribbons=[0xc8402f,0xfff2d3,0x4d76a8]
 for(let i=0;i<16;i++){
  const u=(i+.5)/16,z=lerp(24.05,27.95,u),y=1-.34*sin(PI*u)
  gate.piece(new T.ConeGeometry(.075,.19,3).scale(1,1,.12),ribbons[i%3],finishX,y-.1,z,PI,PI/2)
 }
 for(let i=0;i<16;i++){
  const y=u=>1-.34*sin(PI*u)
  gate.stick(0xc9b48c,[finishX,y(i/16),lerp(24.05,27.95,i/16)],[finishX,y((i+1)/16),lerp(24.05,27.95,(i+1)/16)],.006)
 }
 gate.build(root)
 const flat=(geometry,color,opacity=1)=>{
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,toneMapped:false}))
  m.frustumCulled=false;root.add(m);return m
 }
 const family=[duck(scene,false),duck(scene,true),duck(scene,true),duck(scene,true)]
 const pads=Array.from({length:4},()=>lily(scene,surface-.015))
 // Until the first race gives them a place on the water they stay hidden.
 for(const p of pads)p.visible=false
 // The arrow lies on the water and shows where the breath will send the boat.
 const head=new T.Shape([[0,1],[.2,.62],[.075,.65],[.045,0],[-.045,0],[-.075,.65],[-.2,.62]].map(p=>new T.Vector2(...p)))
 const arrow=flat(new T.ShapeGeometry(head).rotateX(PI/2),0xffffff,.8)
 // The gauge runs clockwise round the boat: filling, green zone, too much.
 const sweep=2*PI*.86,from=PI+PI*.14,segments=120
 const band=(inner,outer,a,b,color,opacity)=>{
  const m=flat(new T.RingGeometry(inner,outer,Math.ceil(segments*(b-a)),1,from+sweep*a,sweep*(b-a)).rotateX(-PI/2),color,opacity)
  gauge.add(m);return m
 }
 const gauge=new T.Group();gauge.scale.z=-1;root.add(gauge)
 band(.43,.6,0,1,0x1d2a26,.55)
 const zone=band(.43,.6,ripe/limit,burst/limit,0x6fd43c,.6)
 band(.43,.6,burst/limit,1,0xd9502e,.5)
 const fill=band(.455,.575,0,1,0xffffff,.95),needle=flat(new T.PlaneGeometry(.045,.25).rotateX(-PI/2),0xffffff,1)
 gauge.add(needle)
 gauge.children.forEach((m,i)=>{m.renderOrder=i+1})
 const puffGeometry=new T.PlaneGeometry(.022,.3).rotateX(-PI/2)
 const puffs=Array.from({length:14},()=>flat(puffGeometry,0xffffff,0)),breath={t:9,x:0,z:0,a:0,power:0}
 const ripples=Array.from({length:30},()=>flat(new T.RingGeometry(.9,1,30).rotateX(-PI/2),0xdcecea,0))
 const wakes=ripples.map(()=>({t:9,x:0,z:0,size:0}))
 let wake=0
 // A gust darkens the water like a cat's paw. Long streaks show its direction.
 const paw=new T.CircleGeometry(1.75,40).rotateX(-PI/2),shade=new Float32Array(4*paw.attributes.position.count)
 for(let i=0;i<shade.length/4;i++)shade.set([1,1,1,i?0:1],4*i)
 paw.setAttribute('color',new T.BufferAttribute(shade,4))
 const patch=flat(paw,0x0b3a48,0);patch.material.vertexColors=true
 const streaks=Array.from({length:30},()=>flat(new T.PlaneGeometry(.03,.5).rotateX(-PI/2),0xfff3c4,0))
 const gust={x:0,z:0,a:0,t:-1,force:0}

 const ui=document.createElement('dialog')
 ui.id='regatta'
 ui.setAttribute('aria-label','Závod lodiček přes broďák')
 ui.innerHTML=`<header><span></span><output></output></header>
  <button class="leave" aria-label="Zpět na břeh">×</button>
  <div class="line" aria-hidden="true">${boats.map(b=>'<i style="--boat:'+b.color+'"></i>').join('')}</div>
  <strong aria-live="assertive"></strong>
  <em class="now" aria-hidden="true">Pusť!</em>
  <p role="status"></p>
  <section hidden><h2></h2><ol></ol><blockquote></blockquote><button class="again">Závodit znovu</button><button class="back">Zpět na břeh</button></section>`
 document.body.append(ui)
 const q=s=>ui.querySelector(s),marks=[...ui.querySelectorAll('.line i')],caption=q('p'),now=q('.now'),count=q('strong'),result=q('section')
 const pointer={x:0,y:-.8,down:false},ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-surface),point=new T.Vector3()
 const keys=new Set()
 const fleet=boats.map((b,i)=>({...b,i,x:0,z:0,vx:0,vz:0,heading:PI/2,wobble:0,stun:0,think:0,leg:0,place:0,slow:false}))
 const [me,girl,boy]=fleet
 let phase='idle',time=0,race=0,charge=0,rest=0,aim=PI/2,byKeys=false,ranked=0,wins=0,seed=1,captionUntil=0,quack=0,verdict='',learned=0,ease=1,ready=false
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function tell(text,seconds=2.6){caption.textContent=text;captionUntil=time+seconds}
 const teach=()=>byKeys?'Šipkami ← → zamiř, podrž mezerník a pusť v zeleném poli.':touch?'Podrž prst na vodě za lodičkou a pusť. Pusť v zeleném poli.':'Podrž tlačítko myši za lodičkou a pusť. Pusť v zeleném poli.'

 function drop(x,z,size){
  wakes[wake]={t:0,x,z,size};wake=(wake+1)%wakes.length
 }
 function push(b,angle,strength,over){
  b.vx+=strength*sin(angle);b.vz+=strength*cos(angle)
  if(over){b.wobble=1;b.stun=.4}
  else b.wobble=max(b.wobble,.6*strength)
  drop(b.x,b.z,.35)
 }
 const duckAt=(t)=>{
  // Down one side and back along the other, with calm turns at both ends.
  const a=t*.3
  return [11.55+.42*cos(a),26.1+1.65*sin(a)]
 }
 let paddling=0
 function swim(dt){
  paddling+=dt
  family.forEach((d,i)=>{
   const t=paddling-(i?.55+i*.62:0),[x,z]=duckAt(t),[u,v]=duckAt(t+.1)
   d.position.set(x,surface-.02+.006*sin(paddling*3+i),z)
   d.rotation.set(0,atan2(u-x,v-z),.03*sin(paddling*5+i))
  })
 }
 function start(){
  race++;seed=1805+race*7919
  for(let i=0;i<4;i++)rand()
  const free=slots.slice()
  for(const p of pads){
   const [x,z]=free.splice(Math.floor(rand()*free.length),1)[0]
   p.position.x=x;p.position.z=z;p.rotation.y=rand()*6;p.visible=true
  }
  fleet.forEach((b,i)=>Object.assign(b,{x:startX,z:middle+[0,-.85,.85][i],vx:0,vz:0,heading:PI/2,wobble:0,stun:0,think:.35+.3*i,leg:0,place:0,slow:false,patience:1}))
  phase='ready';time=charge=rest=0;aim=PI/2;ranked=0;gust.t=-3.4;breath.t=9
  pointer.down=false;keys.clear();root.visible=true
  patch.visible=false;for(const s of streaks)s.visible=false
  result.hidden=true;caption.hidden=false;ui.classList.remove('done')
  q('header span').textContent='Závod přes broďák'
  tell(teach(),9)
  if(!ui.open){
   const canvas=document.pointerLockElement
   ui.showModal()
   if(canvas){
    document.exitPointerLock()
    ui.addEventListener('close',()=>canvas.requestPointerLock?.()?.catch(()=>{}),{once:true})
   }
  }
  voice('sail')
 }
 function close(){
  phase='idle';root.visible=false;ui.close()
  finish(me.place>0)
 }
 function blow(){
  const over=charge>burst,good=charge>=ripe&&!over
  push(me,aim,strengthOf(charge),over)
  Object.assign(breath,{t:0,x:me.x,z:me.z,a:aim,power:min(1,charge)})
  audio.breath(min(1,charge))
  if(sin(aim)<-.25)tell(byKeys?'Lodička pluje zpátky. Otoč šipku k cíli.':'Lodička pluje zpátky. Foukej zezadu, z druhé strany.')
  else if(over)tell('Moc dlouho! Pusť dřív, v zeleném poli.')
  else if(!good)tell('Podrž déle, až do zeleného pole.')
  else{learned++;tell(learned<4?'Výborně, zrovna akorát!':'',1.2)}
  charge=0;rest=.28
 }
 function rival(b,dt){
  b.think-=dt
  if(b.think>0||b.stun>0)return
  const lane=b===girl?lanes.careful:lanes.bold
  while(b.leg<lane.length-1&&b.x>lane[b.leg][0]-.22)b.leg++
  let [x,z]=lane[b.leg]
  // Both children give way to the ducks, Jeník only at the last moment.
  for(const d of family){
   const ahead=d.position.x-b.x
   if(ahead>0&&ahead<(b===girl?1.3:.6)&&abs(d.position.z-b.z)<.5){
    // She waits a moment, then goes round them too.
    if(b===girl&&b.patience>0){b.patience-=.25;b.think=.25;return}
    z+=d.position.z>b.z?-.8:.8
    break
   }
  }
  // The children ease off when they lead and hardly chase a leader.
  const lead=clamp((me.x-b.x)*.035,-.13,.015)
  const miss=b===boy?(rand()-.5)*.62:(rand()-.5)*.14
  const angle=atan2(x-b.x-.5*b.vx,z-b.z-.8*b.vz)+miss
  const strong=b===boy&&rand()<.13
  push(b,angle,strong?.16:max(.08,(b===boy?.262:.245)-.02*ease+lead),strong)
  b.think=(b===boy?1.05:1.05)+.3*rand()
 }
 function collide(b){
  for(const [x,z] of reeds){
   const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz),r=.62
   if(d>=r)continue
   const nx=dx/(d||1),nz=dz/(d||1),into=b.vx*nx+b.vz*nz
   b.x=x+nx*r;b.z=z+nz*r
   if(into<0){
    b.vx-=1.25*into*nx;b.vz-=1.25*into*nz
    if(into<-.16){
     b.vx*=.4;b.vz*=.4;b.wobble=max(b.wobble,.6)
     if(b===me){audio.rustle();tell('Rákosí! Foukni z druhé strany.')}
     else if(b===boy&&into<-.24){tell(lines.reeds);voice('reeds')}
    }
   }
  }
  family.forEach((duck,i)=>{
   const p=duck.position,dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz),r=i?.27:.36
   if(d>=r)return
   const nx=dx/(d||1),nz=dz/(d||1)
   b.x=p.x+nx*r;b.z=p.z+nz*r
   const into=b.vx*nx+b.vz*nz
   if(into<0){b.vx-=1.6*into*nx;b.vz-=1.6*into*nz}
   if(b===me&&time>quack){
    quack=time+1.6;audio.quack();b.wobble=max(b.wobble,.6)
    tell(lines.ducks);voice('ducks')
   }
  })
  // The shallow edge turns the boat back without stopping it.
  const e=radius(b.x,b.z)
  if(e>.9){
   const h=.01,nx=(radius(b.x+h,b.z)-e)/h,nz=(radius(b.x,b.z+h)-e)/h,n=hypot(nx,nz)||1
   b.x-=nx/n*(e-.9)*2;b.z-=nz/n*(e-.9)*2
   const out=(b.vx*nx+b.vz*nz)/n
   if(out>0){b.vx-=1.2*out*nx/n;b.vz-=1.2*out*nz/n}
  }
  b.x=max(startX-.4,b.x)
  b.slow=pads.some(p=>hypot(b.x-p.position.x,b.z-p.position.z)<.4)
 }
 const windAt=(x,z)=>gust.t<0?0:gust.force*smoothstep(gust.t,.9,1.6)*(1-smoothstep(gust.t,3.3,4.2))*(1-smoothstep(hypot(x-gust.x,z-gust.z),1.05,1.75))
 function weather(dt){
  gust.t+=dt
  if(gust.t>4.3)gust.t=-1.6-1.8*rand()
  if(gust.t>=0&&gust.t-dt<0){
   // It is seen on the water a second before it can be felt.
   gust.x=clamp(me.x+1.1+1.2*rand(),5.4,12.6);gust.z=clamp(me.z+(rand()-.5)*1.3,24.6,27.4)
   gust.a=PI/2+[0,.95,-.95,1.35,-1.35][Math.floor(rand()*5)]+(rand()-.5)*.3
   gust.force=.3+.12*rand()
  }
  const show=gust.t<0?0:smoothstep(gust.t,0,.7)*(1-smoothstep(gust.t,3.4,4.2))
  patch.visible=show>0
  patch.position.set(gust.x,surface-.002,gust.z);patch.material.opacity=.8*show
  streaks.forEach((s,i)=>{
   s.visible=show>0
   if(!show)return
   const u=(i*.6180+gust.t*(.55+.2*sin(i*7)))%1,v=(i*.7548)%1*2-1,w=1.45*Math.sqrt(1-v*v)
   const f=(u*2-1)*w,side=v*1.45
   s.position.set(gust.x+f*sin(gust.a)+side*cos(gust.a),surface+.004,gust.z+f*cos(gust.a)-side*sin(gust.a))
   s.rotation.y=gust.a;s.scale.set(1,1,.8+.9*sin(i*5)**2)
   s.material.opacity=.85*show*sin(PI*u)
  })
 }
 function sail(dt){
  for(const b of fleet){
   if(b!==me&&!b.place)rival(b,dt)
   const w=windAt(b.x,b.z)
   b.vx+=w*sin(gust.a)*dt;b.vz+=w*cos(gust.a)*dt
   const drag=Math.exp(-dt*(b.slow?2.1:b.place?1.6:.78))
   b.vx*=drag;b.vz*=drag
   b.x+=b.vx*dt;b.z+=b.vz*dt
   b.stun=max(0,b.stun-dt)
   b.wobble*=Math.exp(-dt*1.7)
   collide(b)
   if(!b.place&&b.x>finishX){
    b.place=++ranked
    drop(b.x,b.z,.6)
    if(b===me)arrive()
    else{
     // A line that has to wait is dropped once its moment has passed.
     tell(b===girl?'Kačenka doplula do cíle!':lines.finish,3)
     voice(b===girl?'arrived':'finish',2.5)
    }
   }
  }
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
   const a=fleet[i],b=fleet[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)
   if(d>=.34||!d)continue
   const nx=dx/d,nz=dz/d,k=(.34-d)/2
   a.x-=nx*k;a.z-=nz*k;b.x+=nx*k;b.z+=nz*k
   const rel=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz
   if(rel<0){a.vx+=rel*nx*.6;a.vz+=rel*nz*.6;b.vx-=rel*nx*.6;b.vz-=rel*nz*.6}
  }
 }
 function arrive(){
  phase='arrived';charge=0
  if(me.place===1)wins++
  // The next race follows this result: easier after a loss, a little harder
  // after a win.
  ease=clamp(ease+[0,-.6,.5,1.2][me.place],-3,4)
  audio.discovery(me.place===1)
  const order=fleet.slice().sort((a,b)=>(a.place||9)-(b.place||9)||b.x-a.x)
  q('h2').textContent='Tvoje lodička doplula '+places[me.place-1]+'!'
  q('ol').innerHTML=order.map(b=>'<li style="--boat:'+b.color+'">'+b.name+'</li>').join('')
  verdict=me.place===1?(wins>1?'again':'rematch'):me.place===2?'close':'comfort'
  q('blockquote').textContent=lines[verdict]
  time=0
 }
 // Even a click shorter than one frame gives a small puff.
 function inhale(){if(phase==='race'&&!rest&&!me.stun)charge=max(charge,.1)}
 function steer(dt){
  const turn=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0)
  if(turn)aim-=turn*dt*2.3
  if(!byKeys){
   ray.setFromCamera(new T.Vector2(pointer.x,pointer.y),cam)
   if(ray.ray.intersectPlane(plane,point)&&hypot(me.x-point.x,me.z-point.z)>.12)aim=atan2(me.x-point.x,me.z-point.z)
  }
  rest=max(0,rest-dt)
  const holding=byKeys?keys.has('Space'):pointer.down
  if(holding&&!rest&&!me.stun)charge=min(limit,charge+dt*(charge<ripe?1.1:.55))
  else if(!holding&&charge)blow()
 }
 function draw(dt,t){
  for(const b of fleet){
   const v=hypot(b.vx,b.vz)
   if(v>.05){
    const want=atan2(b.vx,b.vz),d=atan2(sin(want-b.heading),cos(want-b.heading))
    b.heading+=d*(1-Math.exp(-dt*3.2))
   }
   b.boat.position.set(b.x,.079+.005*sin(t*2.2+b.i),b.z)
   b.boat.rotation.set(.05*cos(t*2+b.i),b.heading,.07*sin(t*2.7+b.i)+.52*b.wobble*sin(t*9))
   b.trail=(b.trail??0)+v*dt
   if(b.trail>.17){b.trail=0;drop(b.x-.27*sin(b.heading),b.z-.27*cos(b.heading),.14+.16*v)}
  }
  wakes.forEach((w,i)=>{
   w.t+=dt
   const o=ripples[i],u=w.t/1.5
   o.visible=u<1
   if(u>=1)return
   o.position.set(w.x,surface-.004,w.z);o.scale.setScalar(.05+w.size*u);o.material.opacity=.4*(1-u)
  })
  const racing=phase==='race'
  gauge.visible=arrow.visible=racing&&!me.stun
  const inZone=racing&&charge>=ripe&&charge<=burst
  if(inZone&&!ready)audio.ready()
  ready=inZone
  if(arrow.visible){
   const over=charge>burst,color=over?0xff6a3d:inZone?0x8df04f:0xffefb5
   arrow.position.set(me.x+.6*sin(aim),surface+.012,me.z+.6*cos(aim));arrow.rotation.y=aim
   arrow.scale.set(inZone?1.15:.85,1,.4+.6*min(1,charge/ripe))
   arrow.material.opacity=charge?.95:.55
   for(const o of [arrow,fill])o.material.color.setHex(color)
   gauge.position.set(me.x,surface+.008,me.z)
   gauge.scale.setScalar(inZone?1.06+.035*sin(t*16):1);gauge.scale.z*=-1
   const u=charge/limit,a=from+sweep*u
   fill.geometry.setDrawRange(0,6*Math.round(segments*u))
   needle.visible=charge>0
   needle.position.set(.515*cos(a),.002,-.515*sin(a));needle.rotation.y=a+PI/2
   zone.material.opacity=inZone?1:charge?.85:.6
  }
  breath.t+=dt
  puffs.forEach((o,i)=>{
   const u=breath.t/.42-(i%4)*.09
   o.visible=u>0&&u<1
   if(!o.visible)return
   const along=-1.35+1.25*u,side=((i*.618)%1-.5)*(.2+.42*(1-u))
   o.position.set(breath.x+along*sin(breath.a)+side*cos(breath.a),.12+.1*((i*.37)%1),breath.z+along*cos(breath.a)-side*sin(breath.a))
   o.rotation.y=breath.a;o.scale.set(1,1,.7+breath.power)
   o.material.opacity=.8*sin(PI*u)*(.4+.6*breath.power)
  })
  // Behind the boat and high enough to see over the reeds. Portrait looks
  // steeper, so that both banks stay in view.
  const tall=smoothstep(1.35-cam.aspect,0,.9)
  if(phase==='arrived'){
   const s=smoothstep(time,.3,2.4)
   look.set(lerp(me.x+.9,finishX-.35,s),0,lerp(me.z*.4+middle*.6,middle,s))
   eye.set(lerp(me.x-3,finishX-3.5,s),lerp(3.15,2.15,s)+tall*1.7,look.z-.7*s)
  }else{
   look.set(me.x+1.05+.25*tall,0,lerp(middle,me.z,.5+.3*tall))
   eye.set(me.x-2.65+.75*tall,2.75+2.05*tall,look.z)
  }
  if(fresh){camera.copy(eye);target.copy(look);fresh=false}
  else{const k=1-Math.exp(-dt*3.4);camera.lerp(eye,k);target.lerp(look,k)}
  cam.position.copy(camera);cam.lookAt(target);cam.updateMatrixWorld()
  now.hidden=!inZone
  if(inZone){
   point.set(me.x,surface+.55,me.z).project(cam)
   now.style.left=50+50*point.x+'%';now.style.top=50-50*point.y+'%'
  }
 }
 const eye=new T.Vector3(),look=new T.Vector3(),camera=new T.Vector3(),target=new T.Vector3()
 let fresh=true
 function update(elapsed,t){
  if(phase==='idle')return
  if(phase==='ready'&&time===0)fresh=true
  time+=elapsed
  if(phase==='ready'){
   count.textContent=time<1?'Připravit…':time<2.3?'Pozor…':''
   if(time>=2.9){phase='race';time=0;captionUntil=8;count.textContent='Teď!'}
  }else if(phase==='race'&&time>.9)count.textContent=''
  // Bound each step without losing time on slower devices.
  for(let left=min(elapsed,.2);left>1e-6;){
   const dt=min(.02,left)
   left-=dt
   if(phase==='race')steer(dt)
   if(phase==='race'||phase==='arrived'){weather(dt);sail(dt)}
  }
  draw(elapsed,t)
  const ahead=fleet.filter(b=>b!==me&&(b.place&&!me.place||!b.place&&!me.place&&b.x>me.x)).length+1
  q('output').textContent=(me.place||ahead)+'. / 3'
  marks.forEach((m,i)=>m.style.left=100*clamp((fleet[i].x-startX)/(finishX-startX),0,1)+'%')
  if(phase==='race'&&time>captionUntil){
   caption.textContent=learned<3?teach():''
  }
  if(phase==='arrived'){
   if(result.hidden&&time>1.5){result.hidden=false;ui.classList.add('done');voice(verdict,9);q('.again').focus({preventScroll:true})}
  }
 }
 function locate(e){
  const r=ui.getBoundingClientRect()
  pointer.x=2*(e.clientX-r.left)/r.width-1;pointer.y=1-2*(e.clientY-r.top)/r.height
 }
 ui.onpointermove=e=>{if(!keys.has('Space')){locate(e);if(e.movementX||e.movementY||pointer.down)byKeys=false}}
 ui.onpointerdown=e=>{
  if(e.button||e.target.closest('button,section'))return
  e.preventDefault()
  byKeys=false;locate(e);pointer.down=true;inhale()
  ui.setPointerCapture(e.pointerId)
 }
 ui.onpointerup=()=>{pointer.down=false}
 ui.onpointercancel=()=>{pointer.down=false;charge=0}
 ui.oncontextmenu=e=>e.preventDefault()
 ui.onkeydown=e=>{
  e.stopPropagation()
  if(phase==='arrived'||e.target.closest?.('button')&&e.code!=='Space'&&!e.code.startsWith('Arrow'))return
  if(['Space','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
   e.preventDefault()
   if(!byKeys){byKeys=true;pointer.down=false;aim=PI/2;if(learned<2)tell(teach(),6)}
   if(e.code==='Space'&&!keys.has('Space'))inhale()
   keys.add(e.code)
  }
 }
 ui.onkeyup=e=>{
  e.stopPropagation()
  if(phase!=='arrived')e.preventDefault()
  keys.delete(e.code)
 }
 addEventListener('blur',()=>{keys.clear();pointer.down=false;charge=0})
 ui.oncancel=e=>{e.preventDefault();close()}
 q('.leave').onclick=q('.back').onclick=close
 q('.again').onclick=start
 swim(0)
 return {start,update,swim,get open(){return phase!=='idle'},get fleet(){return fleet},
  show(on){for(const o of [...family,...pads])o.visible=on&&!(pads.includes(o)&&!o.position.x)}}
}
