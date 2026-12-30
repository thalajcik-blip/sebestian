// The five neighbours of chapter V who come to Verunka in winter, and the
// feathers they strip while she reads. Each of them has one model, on the road
// as well as behind the table, where the bench hides that the women stand.
import {washes} from './brno-details.js'
import * as T from 'three'
import {pieces} from './summer-lads.js'
import {shawl,curls} from './autumn-people.js'
import {knitted} from './borkov-verunka.js'
import {sheet} from './spring-girl.js'
import {masonry,dice} from './brno-masonry.js'
import {level,inside} from './borkov-room.js'
import {own,looks} from './borkov-women.js'

const {sin,cos,PI,abs,min,max,hypot,random}=Math,{smoothstep,lerp,damp}=T.MathUtils,V=T.Vector3
export const names={rezka:'Rézka',tonca:'Tonča',barusa:'Baruša',fanynka:'Fanynka',havelka:'Havelka'}
const [tx,tz]=inside.table,wall=-2.22
// Where they sit on the bench along the wall, x in the room.
export const places={tonca:-2.24,barusa:-1.76,fanynka:-1.18,rezka:-.8}
// How deep the women stand behind the table. Baruša is shorter and bent.
const sunk=.4

// A kerchief tied under the chin of a girl, in centimetres around her head.
function hood(head,color,edge){
 const parts=[],main=new T.Color(color),trim=new T.Color(edge),face=new V(0,-.14,1).normalize(),side=new V(1,0,0),up=new V().crossVectors(face,side)
 sheet(g=>parts.push(g),64,22,(u,v,tone)=>{
  const a=2*PI*u,th=lerp(1.14,PI,v),fold=.16*sin(a*13+v*4)*sin(PI*min(1,v*1.4)),r=1+.012*fold
  const d=new V().addScaledVector(face,cos(th)).addScaledVector(side,sin(th)*sin(a)).addScaledVector(up,sin(th)*cos(a))
  const low=smoothstep(-d.y,.35,.95),back=smoothstep(-d.z,0,.8)
  tone.copy(main).multiplyScalar(.92+.12*sin(a*13+v*4));if(v<.07)tone.copy(trim);else if(sin(a*20)>.86&&sin(v*44)>.3)tone.copy(trim)
  return [d.x*11.5*r*(1-.22*low*(1-back)),1.6+d.y*(12.6+1.5*low*back)*r,-.6+d.z*12.1*r]
 })
 for(const s of [-1,1])sheet(g=>parts.push(g),5,7,(u,v,tone)=>{tone.copy(main).multiplyScalar(.9);return [s*(.4+3.2*v)+(u-.5)*(1.2+2*v),-10.4-6*v,5.4+1.9*v+.4*sin(u*6)]})
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}),group=new T.Group()
 for(const g of parts)group.add(new T.Mesh(g,material))
 const knot=new T.Mesh(new T.SphereGeometry(1.25,10,8),new T.MeshStandardMaterial({color,roughness:.92}));knot.position.set(0,-10.2,5.6);group.add(knot)
 head.add(group);return group
}
// A round sheepskin cap.
export function cap(){
 const g=new T.Group(),k=pieces(),rand=dice(41)
 k.sheet(0x4a3628,40,10,(u,t)=>{const a=2*PI*u,r=lerp(.118,.1,t)*(1-smoothstep(t,.72,1)*.98);return [r*sin(a),.185+.115*Math.min(1,t*1.35),r*1.1*cos(a)-.008]})
 for(let i=0;i<150;i++){const a=i*2.4,t=(i%50)/50,r=.121;k.ball([0x8a7358,0x6f5a44,0xa08a6c][i%3],r*sin(a),.176+.045*t,r*1.1*cos(a)-.008,.014+.006*rand(),.012+.006*rand(),.014+.006*rand(),6)}
 k.build(g,'cap');return g
}
// A woollen wrap over the shoulders of a woman, held together in front.
function wrap(root,wool,edge){
 const body=root.getObjectByName('shirt').parent,parts=[],main=new T.Color(wool),trim=new T.Color(edge)
 sheet(g=>parts.push(g),72,20,(u,v,tone)=>{
  const a=PI*(2*u-1)*.97,front=smoothstep(cos(a),.1,1),k=smoothstep(v,0,.34),side=abs(sin(a))
  const rx=lerp(.088,.33,k)+.05*v*v,rz=lerp(.086,.186,smoothstep(v,0,.5))+.075*v+.035*front*v,fold=(.007*sin(a*15+v*2)+.004*sin(a*37))*smoothstep(v,.15,1)
  tone.copy(main).multiplyScalar(.9+.13*sin(a*15+v*2));if(v>.86&&v<.93||v<.05)tone.copy(trim)
  return [(rx+fold)*sin(a),lerp(.55,.03-.03*front,v)+.03*k*side*(1-v)-.03*side**2*k*(1-k),(rz+fold)*cos(a)-.004]
 })
 const o=new T.Mesh(parts[0],new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}));o.castShadow=true;body.add(o);return o
}
// One small feather, bent, with its quill at the origin.
export function plume(length=.055){
 const g=new T.PlaneGeometry(1,1,4,8),p=g.attributes.position
 for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=p.getY(i)+.5,w=.19*length*Math.sqrt(max(0,sin(PI*min(1,.06+t*.95))))*(1.15-.5*t);p.setXYZ(i,u*w*1.25,length*t,length*(.13*t*t-.08*abs(u)*sin(PI*t)))}
 g.computeVertexNormals();return g
}

export function guests(play,havelka){
 const {scene}=play,rezka=play.woman(names.rezka,{...looks.rezka,habit:{start:3,greets:false}}),
  barusa=play.woman(names.barusa,{...looks.barusa,habit:{start:11,greets:false}}),
  tonca=play.kid(names.tonca,true,{hair:0x3a2618,light:0x6a4628,eyes:0x4a3a26,vest:0x7e2f3a,skirt:0x35504c,apron:0xc6cab0,ribbon:0xd2a03a,scale:.0111}),
  fanynka=play.kid(names.fanynka,true,{hair:0xb27a42,light:0xdca866,eyes:0x5c7a8e,vest:0x55704a,skirt:0x7c4a34,apron:0xe6dcc8,scale:.0083})
 own(rezka.root,'rezka');own(barusa.root,'barusa')
 shawl(rezka.root,0x8a6a4a,0xc9a468);shawl(barusa.root,0x4d4a58,0x8d889a);const warm=[wrap(rezka.root,0x8a6a4a,0xc9a468),wrap(barusa.root,0x55525f,0x918ca0)]
 curls(havelka.root)
 const body=havelka.root.getObjectByName('shirt').parent,fur=body.getObjectByName('fleece')
 const hat=cap(),skull=havelka.root.getObjectByName('head').parent;skull.add(hat);const felt=havelka.root.getObjectByName('hat')
 const girls=[tonca,fanynka].map((a,i)=>{
  const [hips,standing,lap]=a.root.children[0].children,bust=hips.children[0],neck=bust.children.find(o=>o.position.y===113)
  knitted(bust,standing.material,i?[0xa8743c,0xe2c48c,0x7c5228]:[0x55607e,0xa9b2c8,0x3c4560])
  return {hips,standing,lap,hood:hood(neck.children[0],i?0xb04a38:0x3f5f86,0xe9d8b4)}
 })
 const patches=washes(scene)
 for(const x of Object.values(places)){
  patches.spot(x,level+1,-2.49,.98,1.52,0x231207,.32,0,true)
  patches.spot(x,level+.48,-2.25,.78,.46,0x231207,.56)
  patches.spot(x,level+.009,-2.08,.94,.86,0x231207,.63)
 }
 const backs=patches.finish();backs.visible=false
 const women=[rezka,barusa],kids=[tonca,fanynka],all={rezka,barusa,tonca,fanynka,havelka}
 for(const a of Object.values(all))a.away()
 for(const a of women)a.stroll(null)
 const at=v=>new V(v[0],level+v[1],v[2]),close=[new V(-.12,-1,.12),new V(.3,-1,-.1)]

 // ---- On the road. Everybody has a step of their own.
 function walk(id,x,z,yaw,gone,speed){
  const a=all[id];if(id==='havelka'){a.stand(x,z,yaw);a.stroll(speed?gone:null);return}
  if(kids.includes(a)){const g=girls[kids.indexOf(a)];a.stand(x,z,yaw);g.standing.visible=true;g.lap.visible=false;g.hood.visible=true;if(speed)a.walk(gone*2*PI/(id==='tonca'?1.05:.72),1);return}
  warm[women.indexOf(a)].visible=true;a.stand(x,z,yaw);a.root.rotation.x=a.root.rotation.z=0;a.stroll(speed?gone:null)
 }
 function out(){for(const a of Object.values(all)){a.work?.(null);if(women.includes(a))a.stroll(null);a.hands?.(null);a.gaze?.(null);a.root.rotation.x=a.root.rotation.z=0;a.away()}fur.visible=hat.visible=true;felt.visible=false}

 // ---- In the room: by the door or at their places on the bench.
 function door(id,z=0,x=2.28){
  const a=all[id];walk(id,x,inside.door[1]+z,-PI/2-.12,0,0);a.root.position.y=level;if(id==='havelka')hat.visible=true
 }
 function seat(id){
  const a=all[id],x=places[id];if(id==='havelka')return
  if(kids.includes(a)){const g=girls[kids.indexOf(a)],s=g.standing.parent.scale.x;a.stand(x,wall,0,true,level+(id==='fanynka'?.6:.4775)-53*s);g.standing.visible=false;g.lap.visible=true;g.hood.visible=false}
  else{warm[women.indexOf(a)].visible=false;a.stand(x,wall-.03,0,false,level-(id==='barusa'?.22:sunk));a.root.rotation.z=0}
 }

 // ---- Feathers: a heap on the table, tufts between their fingers, a sack by
 // the bench and a few that float whenever somebody breathes out.
 const down=new T.Group();down.visible=false;scene.add(down);down.position.y=level
 const white=new T.MeshStandardMaterial({color:0xf3eee2,roughness:.95,side:T.DoubleSide}),heapAt=[tx-.02,.768,tz+.17]
 let mound=null
 const heap=(x,z,r)=>{const f=1-hypot((x-heapAt[0])/(.42*r),(z-heapAt[2])/(.2*r));return f>0?.1*r*smoothstep(f,-.1,.9):0}
 {
  const g=new T.SphereGeometry(1,40,20,0,2*PI,0,PI/2),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.4+.02*sin(z*9),.095*y+.008*sin(x*17)*sin(z*13),z*.18+.014*sin(x*11))}
  g.computeVertexNormals();mound=new T.Mesh(g,white);mound.position.set(...heapAt);down.add(mound)
 }
 const rand=dice(91),still=new T.InstancedMesh(plume(),white,430),m=new T.Object3D()
 for(let i=0;i<still.count;i++){
  const a=rand()*2*PI,q=Math.sqrt(rand())*1.12
  let x=heapAt[0]+.42*q*cos(a),z=heapAt[2]+.2*q*sin(a),y=heapAt[1]+heap(x,z,1)+.004
  // Some have already fallen on the floor.
  if(i>385){x=tx-1+2.3*rand();z=tz+.5+.7*rand();y=.012}
  m.position.set(x,y,z);m.rotation.set(-PI/2+.55*(rand()-.4),rand()*6.3,.5*(rand()-.5),'YXZ');m.scale.setScalar(.7+.8*rand());m.updateMatrix();still.setMatrixAt(i,m.matrix)
 }
 still.frustumCulled=false;down.add(still)
 const sack=masonry();sack.ball('plaster',0xcabb98,-2.52,.24,-1.2,.25,.25,.23,18);sack.ball('plaster',0xc2b28d,-2.5,.46,-1.2,.13,.1,.12,14);sack.turned('stone',0x8a7650,-2.5,.5,-1.2,[[.1,0],[.105,.012],[.1,.024]],16);sack.ball('plaster',0xd2c4a3,-2.5,.56,-1.2,.12,.07,.11,14);sack.build(down,false)
 const flying=Array.from({length:22},(_,i)=>({x:0,y:-1,z:0,age:99,turn:i*1.7,own:rand()})),drift=new T.InstancedMesh(plume(.06),white,flying.length);drift.frustumCulled=false;down.add(drift)
 let turnNext=0
 // Lets one go, hang keeps it longer in the air.
 function loose(x,y,z,up=.12,hang=1){const f=flying[turnNext++%flying.length];Object.assign(f,{x,y,z,vx:.16*(random()-.5),vz:.1*(random()-.2),vy:up,age:0,hang});return f}
 // Tufts in the hands of the four and of her mother.
 const tufts=Array.from({length:10},()=>{const o=new T.Group();for(let i=0;i<5;i++){const f=new T.Mesh(plume(.05),white);f.rotation.set(.8*(rand()-.5),0,-.9+.45*i);o.add(f)}o.visible=false;down.add(o);return o})

 // ---- What each of them does while she reads.
 // work: stripping, bored: the head sinks, listen: the hands rest, lean: closer,
 // air: the hands stop above the table, cross and hug belong to one of them.
 const mood={},state={},order=['tonca','barusa','fanynka','rezka']
 for(const [i,id] of order.entries()){mood[id]='work';state[id]={r:new V(),l:new V(),eye:new V(),lean:0,clock:i*.7,since:0,ready:false}}
 const gr=new V(),gl=new V(),ge=new V()
 function act(id,dt,t,reader){
  const a=all[id],q=state[id],x=places[id],kid=kids.includes(a),small=id==='fanynka',z=wall+(small?.27:.34),what=mood[id];q.since+=dt
  const speed=what==='bored'?.45:what==='work'?1:0;q.clock+=dt*speed*(1+.11*sin(5*x))
  const n=q.clock%1.7,go=smoothstep(n,.15,.65)-smoothstep(n,1.05,1.55),y=.855
  gl.set(x+.075,y+.012,z);gr.set(x-.055-.05*go,y+.02+.1*go,z+.01-.03*go);ge.set(x,y-.02,z+.1)
  if(what==='listen'||what==='lean'||what==='air')ge.copy(reader).setY(reader.y-level)
  if(what==='listen'||what==='lean'){gl.set(x+.07,.82,z+.02);gr.set(x-.07,.82,z+.02)}
  if(what==='air'){gl.set(x+.12,1.0+.004*sin(t*2+x),z+.05);gr.set(x-.1,1.03+.004*sin(t*1.7+x),z+.05)}
  if(what==='bored')ge.set(x+.05*sin(t*.4+x),.62-.05*sin(t*.8+x*3),z-.02)
  // Forehead, breast, one shoulder and the other.
  if(what==='cross'){const head=1.36,c=[[0,head,.13],[0,1.02,.17],[.14,1.13,.13],[-.13,1.13,.13],[-.01,1.0,.17]],s=min(3.999,max(0,(q.since-.3)/.62)),i=Math.floor(s),f=smoothstep(s-i,.1,.8);gr.set(x+lerp(c[i][0],c[i+1][0],f),lerp(c[i][1],c[i+1][1],f),wall+lerp(c[i][2],c[i+1][2],f));gl.set(x+.07,.84,wall+.24);ge.set(x,.9,z+.3)}
  // Fanynka takes hold of her mother's sleeve.
  if(what==='hug'){gr.set(x+.2,.98,wall+.12);gl.set(x+.23,.92,wall+.17);ge.copy(reader).setY(reader.y-level)}
  if(what==='work'||what==='listen'){
   const cycle=t*(1.3+.09*x)+x*9
   ge.x+=.23*max(0,sin(.32*cycle))**10
   ge.y+=.028*sin(cycle)
   gr.y+=.006*sin(cycle);gl.y+=.005*sin(cycle+.4)
  }
  gr.y+=level;gl.y+=level;ge.y+=level
  if(!q.ready){q.r.copy(gr);q.l.copy(gl);q.eye.copy(ge);q.ready=true}
  const pull=what==='work'||what==='bored'?14:6;for(const [p,g,k] of [[q.r,gr,pull],[q.l,gl,pull],[q.eye,ge,4]]){p.x=damp(p.x,g.x,k,dt);p.y=damp(p.y,g.y,k,dt);p.z=damp(p.z,g.z,k,dt)}
  q.lean=damp(q.lean,what==='lean'?.17:what==='hug'?.05:what==='bored'?.06:0,3,dt)
  if(kid){const {hips}=girls[kids.indexOf(a)];hips.rotation.x=q.lean+.009*sin(t*1.6+x*7);hips.rotation.z=damp(hips.rotation.z,what==='hug'?-.2:0,4,dt);a.hands([q.r,q.l],1,[0,1,.2]);a.gaze(q.eye,1)}
  else{a.root.rotation.x=q.lean-(id==='barusa'?.17:0)+.006*sin(t*1.4+x*6);a.work({hands:[q.r,q.l],roll:[.6,.8],at:q.eye,heed:.95,poles:what==='cross'?close:undefined})}
  const i=order.indexOf(id),busy=what==='work'||what==='bored'||what==='air'
  for(const [j,p] of [[0,q.r],[1,q.l]]){const o=tufts[2*i+j];o.visible=busy;o.position.set(p.x+(j?-.01:.01),p.y-level+.012,p.z+.03);o.rotation.set(-.5,0,j?.5:-.5)}
  if(busy&&speed&&n<1.1&&n+dt*speed>=1.1&&random()<.3)loose(x,.95,z+.05,.1)
 }
 // In the autumn he still wears his wide hat and no sheepskin.
 fur.visible=hat.visible=false
 let working=false
 return {
  all,walk,out,door,seat,loose,hat,tufts,heapAt,mood,
  get working(){return working},
  // In spring nobody wears a kerchief or fur.
  light(){for(const g of girls)g.hood.visible=false;for(const w of warm)w.visible=false;fur.visible=hat.visible=false},
  // Everybody at the table, or back out of the room.
  gather(on){backs.visible=working=on;down.visible=on;for(const id of order)if(on){state[id].ready=false;mood[id]='work';seat(id)}},
  // How much of the heap has flown up, from 0 to 1.
  sink(f){mound.scale.set(1-.45*f,1-.8*f,1-.4*f);still.count=Math.round(430-(430-150)*f)},
  // Only what they brought, while they are still coming in.
  heap(on){down.visible=on},
  feel(what,...ids){for(const id of ids.length?ids:order){if(mood[id]!==what)state[id].since=0;mood[id]=what}},
  update(dt,t,reader){
   if(!down.visible)return
   if(working)for(const id of order)act(id,dt,t,reader);else for(const o of tufts)o.visible=false
   flying.forEach((f,i)=>{
    f.age+=dt;if(f.y>.015&&f.age<30){f.vy=damp(f.vy,-.17/f.hang,1.6,dt);f.y=max(.014,f.y+f.vy*dt);f.x+=(f.vx+.12*sin(f.age*2.1+f.turn))*dt;f.z+=(f.vz+.07*cos(f.age*1.7+f.turn))*dt
     if(f.x>tx-.72&&f.x<tx+.72&&f.z>tz-.42&&f.z<tz+.42)f.y=max(f.y,.772)}
    m.position.set(f.x,f.y,f.z);m.rotation.set(-PI/2+.7*sin(f.age*2.1+f.turn)*(f.y>.02?1:.1),f.turn+.3*f.age*(f.y>.02?1:0),.5*sin(f.age*1.3),'YXZ');m.scale.setScalar(f.y>0&&f.age<30?1:0);m.updateMatrix();drift.setMatrixAt(i,m.matrix)
   });drift.instanceMatrix.needsUpdate=true
  }
 }
}

// What they leave behind when they go, so that the room is never empty again.
export function traces(root){
 const g=new T.Group(),k=masonry(),rand=dice(17);g.visible=false;root.add(g)
 // Rézka's shawl on the peg by the door.
 const cloth=new T.PlaneGeometry(.42,.78,18,16),p=cloth.attributes.position
 for(let i=0;i<p.count;i++){const u=p.getX(i)/.21,v=.5-p.getY(i)/.78,w=lerp(.22,1,smoothstep(v,0,.75));p.setXYZ(i,-.05-.03*sin(u*7)*smoothstep(v,.05,.5)-.025*(1-u*u),-.78*v+.1*(1-u*u)*v,u*.21*w)}
 cloth.computeVertexNormals();k.put('wood',cloth.translate(2.9,1.64,-.18),0x8a6a4a)
 for(let i=0;i<22;i++)k.stick('wood',0xc9a468,[2.86,.95+.05*rand(),-.38+.018*i],[2.86,.86,-.38+.018*i],.003,.002,4)
 // Baruša's mug on the table, a mitten of Fanynka's on the chest.
 k.turned('stone',0x4f6b7a,tx-.5,.766,tz+.2,[[0,0],[.036,0],[.043,.02],[.041,.085],[.037,.085],[.035,.02],[0,.014]],20);k.put('stone',new T.TorusGeometry(.024,.006,6,14).translate(tx-.456,.81,tz+.2),0x4f6b7a)
 k.ball('plaster',0xb04a38,1.72,.505,2.12,.045,.022,.065,12);k.ball('plaster',0xb04a38,1.765,.505,2.1,.016,.014,.03,8);k.ball('plaster',0xe9d8b4,1.72,.507,2.19,.034,.022,.018,10)
 k.build(g,false)
 // Havelka's sheepskin cap beside it.
 const hat=cap();hat.position.set(2.14,.35,2.2);hat.rotation.y=.6;g.add(hat)
 const few=new T.InstancedMesh(plume(),new T.MeshStandardMaterial({color:0xf3eee2,roughness:.95,side:T.DoubleSide}),14),m=new T.Object3D()
 for(let i=0;i<14;i++){m.position.set(tx-.9+2.4*rand(),.012,tz+.45+1.5*rand());m.rotation.set(-PI/2,0,rand()*6);m.updateMatrix();few.setMatrixAt(i,m.matrix)}
 few.frustumCulled=false;g.add(few)
 return g
}
