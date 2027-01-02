// The five neighbours of chapter V who come to Verunka in winter, and the
// feathers they strip while she reads. Each of them has one model, on the road
// as well as behind the table, where the bench hides that the women stand.
import {linenSack} from './borkov-feathers.js'
import {washes} from './brno-details.js'
import * as T from 'three'
import {pieces} from './summer-lads.js'
import {crossed} from './borkov-crossed.js'
import {lined,rim} from './borkov-fleece.js'
import {knitted} from './borkov-verunka.js'
import {draped} from './borkov-shawl.js'
import {sheet} from './spring-girl.js'
import {masonry,dice} from './brno-masonry.js'
import {level,inside,ends} from './borkov-room.js'
import {own,looks} from './borkov-women.js'
import {hands as jointed} from './summer-hands.js'

const {sin,cos,PI,abs,min,max,hypot,random}=Math,{smoothstep,lerp,damp}=T.MathUtils,V=T.Vector3
export const names={rezka:'Rézka',tonca:'Tonča',barusa:'Baruša',fanynka:'Fanynka',havelka:'Havelka'}
const [tx,tz]=inside.table,wall=-2.22
// Where they sit on the bench along the wall, x in the room.
export const places={tonca:-2.24,barusa:-1.76,fanynka:-1.18,rezka:-.8}
// The open sack for the down, in front of the table, where a tall screen sees it too.
export const sackAt=[-2.02,-.8]
// The top of the table and its edge towards the bench.
const top=.767,edge=-1.896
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
 const g=new T.Group(),k=pieces()
 k.sheet(0x4a3628,40,10,(u,t)=>{const a=2*PI*u,r=lerp(.118,.1,t)*(1-smoothstep(t,.72,1)*.98);return [r*sin(a),.185+.115*Math.min(1,t*1.35),r*1.1*cos(a)-.008]})
 k.build(g,'cap');g.add(rim(.119,.199,.058));return g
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
 const smiles={tonca:0,fanynka:0}
 const {scene}=play,rezka=play.woman(names.rezka,{...looks.rezka,wrists:true,habit:{start:3,greets:false}}),
  barusa=play.woman(names.barusa,{...looks.barusa,wrists:true,habit:{start:11,greets:false}}),
  tonca=play.kid(names.tonca,true,{portrait:'tonca',smile:()=>smiles.tonca,hair:0x3a2618,light:0x6a4628,eyes:0x4a3a26,vest:0x7e2f3a,skirt:0x35504c,apron:0xc6cab0,ribbon:0xd2a03a,scale:.0111}),
  fanynka=play.kid(names.fanynka,true,{portrait:'fanynka',smile:()=>smiles.fanynka,hair:0xb27a42,light:0xdca866,eyes:0x5c7a8e,vest:0x55704a,skirt:0x7c4a34,apron:0xe6dcc8,scale:.0083})
 own(rezka.root,'rezka');own(barusa.root,'barusa')
 const light=[crossed(rezka.root,0x8a6a4a,0xc9a468,0xead6b0),crossed(barusa.root,0x4d4a58,0x8d889a,0xa9a3b8)],warm=[wrap(rezka.root,0x8a6a4a,0xc9a468),wrap(barusa.root,0x55525f,0x918ca0)]
 // Out in the cold the woollen wrap covers the kerchief on the shoulders.
 const wrapped=(i,on)=>{warm[i].visible=on;light[i].visible=!on}
 const fur=lined(havelka.root)
 const hat=cap(),skull=havelka.root.getObjectByName('head').parent;skull.add(hat);const felt=havelka.root.getObjectByName('hat')
 const girls=[tonca,fanynka].map((a,i)=>{
  const [hips,standing,lap]=a.root.children[0].children,bust=hips.children[0],neck=bust.children.find(o=>o.position.y===113)
  // It lies on their arms like the one of Verunka, as long as they do not walk.
  const wool=knitted(bust,standing.material,i?[0xa8743c,0xe2c48c,0x7c5228]:[0x55607e,0xa9b2c8,0x3c4560])
  const cloth=draped(bust,wool),p=wool.shawl.attributes.position
  const cols=p.count/19,at=(i?9:7)*cols+Math.round((cols-1)*(i?.43:.56))
  const fleck=new T.Mesh(plume(2.8),new T.MeshStandardMaterial({color:0xeee2ca,side:T.DoubleSide}))
  fleck.visible=false;bust.add(fleck)
  function drape(){
   cloth()
   fleck.position.fromBufferAttribute(p,at)
   fleck.position.z+=.38
   fleck.rotation.set(-.42,0,i?.68:-.55)
  }
  return {hips,standing,lap,drape,fleck,hood:hood(neck.children[0],i?0xb04a38:0x3f5f86,0xe9d8b4)}
 })
 const patches=washes(scene),shadows={}
 for(const [id,x] of Object.entries(places)){
  const offset=(x-inside.table[0]+.12)*.18
  shadows[id]={start:16*Object.keys(shadows).length,offset}
  patches.spot(x+offset,level+.94,-2.49,.91,1.34,0x231207,.42,0,true)
  patches.spot(x+offset,level+(id==='fanynka'?1.26:1.43),-2.49,.54,.66,0x231207,.38,0,true)
  patches.spot(x,level+.48,-2.25,.78,.46,0x231207,.56)
  patches.spot(x,level+.009,-2.08,.94,.86,0x231207,.63)
 }
 const backs=patches.finish();backs.visible=false
 const shadowPos=backs.geometry.attributes.position,restShadow=shadowPos.clone()
 // Keep the soft head and shoulder shadows in the same batch as the bench.
 function shade(id,t,lean){
  const {start,offset}=shadows[id],flicker=.012*sin(9*t)*sin(5.3*t)+.004*sin(23*t)
  for(let i=start;i<start+8;i++){
   const k=i<start+4?.45:1
   shadowPos.setXYZ(i,restShadow.getX(i)+k*(flicker+.76*offset*lean),
    restShadow.getY(i)+k*(.21*lean+.009*sin(t*1.6+places[id]*7)-flicker),-2.49)
  }
  shadowPos.needsUpdate=true
 }
 const women=[rezka,barusa],kids=[tonca,fanynka],all={rezka,barusa,tonca,fanynka,havelka}
 for(const a of Object.values(all))a.away()
 for(const a of women)a.stroll(null)
 const at=v=>new V(v[0],level+v[1],v[2]),close=[new V(-.12,-1,.12),new V(.3,-1,-.1)],broad=[new V(-.5,-.5,-.6),new V(.5,-.5,-.6)]

 // ---- On the road. Everybody has a step of their own, in metres: the older
 // ones take short flat steps, a long one would make them bob up and down.
 // amount 0 to 1 lets a walk begin and end softly.
 const pace={rezka:.49,tonca:.525,barusa:.31,fanynka:.36,havelka:.43}
 // `y` is the floor they stand on. It has to be known before the step, because
 // the hands follow points in the world.
 function walk(id,x,z,yaw,gone,speed,amount=1,y=0){
  const a=all[id],long=2*pace[id];if(!speed)amount=0;if(id==='havelka'){a.stand(x,z,yaw,false,y);a.walk(gone*2*PI/long*+!!amount,amount,long);return}
  if(kids.includes(a)){const g=girls[kids.indexOf(a)];a.stand(x,z,yaw,false,y);g.standing.visible=true;g.lap.visible=false;g.hood.visible=true;if(speed)a.walk(gone*2*PI/long,amount);else g.drape();return}
  wrapped(women.indexOf(a),true);a.stand(x,z,yaw,false,y);a.root.rotation.x=a.root.rotation.z=0;a.stroll(speed?gone:null,amount,long)
 }
 function out(){for(const a of Object.values(all)){a.work?.(null);if(women.includes(a))a.stroll(null);a.hands?.(null);a.gaze?.(null);a.root.rotation.x=a.root.rotation.z=0;a.away()}wintry()}
 // Sheepskin and a cap instead of the wide hat.
 function wintry(){fur.visible=hat.visible=true;felt.visible=false}

 // ---- In the room: by the door or at their places on the bench.
 function door(id,z=0,x=2.28,gone=0,amount=0){
  const a=all[id];walk(id,x,inside.door[1]+z,-PI/2-.12,gone,amount,amount,level);if(id==='havelka')wintry()
 }
 function seat(id){
  const a=all[id],x=places[id];if(id==='havelka')return
  if(kids.includes(a)){const g=girls[kids.indexOf(a)],s=g.standing.parent.scale.x;a.stand(x,wall,0,true,level+(id==='fanynka'?.6:.4775)-53*s);g.standing.visible=false;g.lap.visible=true;g.hood.visible=false}
  else{wrapped(women.indexOf(a),false);a.stand(x,wall-.03,0,false,level-(id==='barusa'?.31:sunk));a.root.rotation.z=0}
 }

 // ---- Feathers: a heap on the table, tufts between their fingers, a sack by
 // the bench and a few that float whenever somebody breathes out.
 const down=new T.Group();down.visible=false;scene.add(down);down.position.y=level
 // A glazed bowl for bare quills at the quiet end of the table.
 const bowl=masonry(),bx=ends[0]+.16,bz=tz+.22
 bowl.turned('stone',0x526554,bx,top,bz,[[0,0],[.052,0],[.091,.045],[.096,.069],[.088,.069],[.078,.044],[.048,.013],[0,.013]],24)
 bowl.turned('stone',0xe8c992,bx,top,bz,[[.094,.06],[.097,.066],[.096,.07],[.088,.07]],24)
 for(let i=0;i<13;i++){
  const a=i*2.4
  bowl.stick('wood',i%3?0xddccaa:0xac8863,[bx-.028*cos(a),top+.022,bz-.019*sin(a)],[bx+.085*cos(a),top+.085+.028*sin(3*a),bz+.07*sin(a)],.0023,.0009,5)
 }
 bowl.build(down,false)
 const bowlShade=washes(down);bowlShade.spot(bx,top,bz,.25,.23,0x231207,.75);bowlShade.finish()
 const white=new T.MeshStandardMaterial({color:0xf3eee2,roughness:.95,side:T.DoubleSide}),heapAt=[tx-.12,.768,tz+.17]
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
  // Loose clusters left by the four pairs of hands, away from the flame.
  if(i<64){
   const group=i%8
   x=ends[0]+.19+.205*group+.077*cos(a)*q
   z=tz+(group%2?.012:-.052)+.038*sin(a)*q
   y=heapAt[1]+.005
  }
  // Some have already fallen on the floor.
  if(i>385){x=tx-1+2.3*rand();z=tz+.5+.7*rand();y=.012}
  still.setColorAt(i,new T.Color([0xfffaf2,0xf7ebd8,0xe3d7c6,0xfffdf9][i%4]))
  m.position.set(x,y,z);m.rotation.set(-PI/2+.55*(rand()-.4),rand()*6.3,.5*(rand()-.5),'YXZ');m.scale.setScalar(.7+.8*rand());m.updateMatrix();still.setMatrixAt(i,m.matrix)
 }
 still.frustumCulled=false;down.add(still)
 const sack=linenSack(down,...sackAt,plume)
 const flying=Array.from({length:22},(_,i)=>({x:0,y:-1,z:0,age:99,turn:i*1.7,own:rand()})),drift=new T.InstancedMesh(plume(.06),white,flying.length);drift.frustumCulled=false;down.add(drift)
 let turnNext=0
 // Lets one go, hang keeps it longer in the air.
 function loose(x,y,z,up=.12,hang=1){const f=flying[turnNext++%flying.length];Object.assign(f,{x,y,z,vx:.16*(random()-.5),vz:.1*(random()-.2),vy:up,age:0,hang});return f}
 // Tufts in the hands of the four and of her mother.
 const tufts=Array.from({length:10},()=>{const o=new T.Group();for(let i=0;i<5;i++){const f=new T.Mesh(plume(.05),white);f.rotation.set(.8*(rand()-.5),0,-.9+.45*i);o.add(f)}o.visible=false;down.add(o);return o})

 // ---- What each of them does while she reads.
 // work: stripping, bored: the head sinks, listen: the hands rest, lean: closer,
 // air: the hands stop above the table, cross and hug belong to one of them.
 let working=false
 // Different tempos and delays keep the listeners from moving in unison.
 const habits={
  tonca:{pace:1.04,delay:.22,nod:.028,glance:-.18},
  barusa:{pace:.82,delay:.45,nod:.046,glance:.14},
  fanynka:{pace:1.17,delay:.08,nod:.062,glance:.29},
  rezka:{pace:.95,delay:.31,nod:.035,glance:-.24}
 }
 const mood={},state={},order=['tonca','barusa','fanynka','rezka']
 for(const [i,id] of order.entries()){mood[id]='work';state[id]={r:new V(),l:new V(),eye:new V(),lean:0,clock:i*.7,since:0,ready:false}}
 // The women have jointed hands. At the table each of them has the point it
 // touches, where the fingers go and where the palm looks.
 const gloves={}
 for(const id of ['rezka','barusa']){
  const {root}=all[id],skin=root.getObjectByName('forearm1').parent.children.find(m=>m.isMesh&&m.visible&&!m.material.map&&m.material.color.r>.6).material.color
  const hand=jointed(root,skin,{kinds:['loose','pinch'],bare:true,bent:true});hand.show(true);for(const s of [-1,1])root.getObjectByName('hand'+s).visible=false
  gloves[id]={root,hand,shape:'loose',list:[-1,1].map(s=>({s,wrist:hand.wrists[s].position.clone(),goal:new V(),along:new V(0,0,1),palm:new V(0,-1,0),a:new V(),n:new V(),thumb:new V()}))}
 }
 play.extras.push(()=>{if(working)for(const g of Object.values(gloves))for(const o of g.list)g.hand.turn(o.along,o.thumb,o.s)})
 // How the hands of each lie on the table: x from her place, height above the
 // board and depth from its edge, then the fingers. The right one comes first.
 const rests={
  rezka:[[.02,.05,.165],[.05,.018,.17],[.9,.06,.34],[-.9,.1,.36]],
  barusa:[[-.05,.018,.2],[-.02,.05,.19],[.6,.04,.7],[-.62,.02,.7]],
  tonca:[[-.06,.022,.15],[.05,.022,.13]],
  fanynka:[[-.055,.022,.05],[.055,.022,.06]]
 }
 const gr=new V(),gl=new V(),ge=new V()
 function act(id,dt,t,reader){
  const a=all[id],q=state[id],x=places[id],kid=kids.includes(a),small=id==='fanynka',z=edge+(small?.04:.11),what=mood[id],rest=rests[id],glove=gloves[id];q.since+=dt
  const speed=what==='bored'?.45:what==='work'?1:0,habit=habits[id];q.clock+=dt*speed*habit.pace
  const n=q.clock%1.7,go=smoothstep(n,.15,.65)-smoothstep(n,1.05,1.55),y=small?.82:.805
  const laid=what==='listen'||what==='lean'||what==='air'&&id==='barusa',[right,left]=glove?.list??[]
  gl.set(x+.03,y+.01,z);gr.set(x-.02-.06*go,y+.015+.085*go,z+.01-.03*go);ge.set(x,y-.02,z+.1)
  if(glove){right.a.set(.6,-.25,.6);right.n.set(.25,-.35,-1);left.a.set(-.6,-.2,.6);left.n.set(-.25,-.35,-1)}
  if(laid||what==='air')ge.copy(reader).setY(reader.y-level)
  if(laid){
   gr.set(x+rest[0][0],top+rest[0][1],edge+rest[0][2]);gl.set(x+rest[1][0],top+rest[1][1],edge+rest[1][2])
   if(glove){right.a.set(...rest[2]);left.a.set(...rest[3]);right.n.set(0,-1,0);left.n.set(0,-1,0)}
  }
  // The work stops where it is: the feather sinks to the board, she looks up.
  if(what==='air'&&!laid){gl.set(x+.075,top+.03,edge+(small?.05:.13));gr.set(x-.065,top+.036,edge+(small?.045:.12))}
  if(what==='bored')ge.set(x+.05*sin(t*.4+x),.62-.05*sin(t*.8+x*3),z-.02)
  // Forehead, breast, one shoulder and the other.
  if(what==='cross'){
   const c=[[0,1.235,.17],[0,.95,.2],[.12,1.04,.16],[-.11,1.04,.16],[-.01,.94,.2]],s=min(3.999,max(0,(q.since-.3)/.62)),i=Math.floor(s),f=smoothstep(s-i,.1,.8);gr.set(x+lerp(c[i][0],c[i+1][0],f),lerp(c[i][1],c[i+1][1],f),wall+lerp(c[i][2],c[i+1][2],f));gl.set(x+rest[1][0],top+.02,edge+rest[1][2]);ge.set(x,.9,z+.3)
   if(glove){right.a.set(.6,.62,-.5);right.n.set(.1,-.4,-1);left.a.set(...rest[3]);left.n.set(0,-1,0)}
  }
  // Fanynka takes hold of her mother's sleeve.
  if(what==='hug'){gr.set(x+.2,.98,wall+.12);gl.set(x+.23,.92,wall+.17);ge.copy(reader).setY(reader.y-level)}
  if(what==='work'||what==='listen'){
   const cycle=t*(1.3+.09*x)+x*9
   ge.x+=.23*max(0,sin(.32*cycle))**10
   ge.y+=.028*sin(cycle)
   // Hands that lie on the board stay there.
   if(what==='work'){gr.y+=.006*sin(cycle);gl.y+=.005*sin(cycle+.4)}
  }
  const listening=what==='listen'||what==='lean',beat=q.since-habit.delay
  const nod=listening?sin(PI*smoothstep(beat,0,.84))**2:0
  if(listening)ge.y-=nod*habit.nod*4
  if(what==='work'){
   const glance=max(0,sin(.76*q.clock+x*11))**14
   ge.x+=habit.glance*glance;ge.y+=.32*glance
   gl.x+=.014*sin(q.clock*2.1);gr.x+=.013*sin(q.clock*2.1)
  }
  if(kid)smiles[id]=damp(smiles[id],listening?(small?.45:.24):0,3,dt)
  gr.y+=level;gl.y+=level;ge.y+=level
  const first=!q.ready
  if(first){q.r.copy(gr);q.l.copy(gl);q.eye.copy(ge);q.ready=true}
  const pull=what==='work'||what==='bored'?14:6;for(const [p,g,k] of [[q.r,gr,pull],[q.l,gl,pull],[q.eye,ge,4]]){p.x=damp(p.x,g.x,k,dt);p.y=damp(p.y,g.y,k,dt);p.z=damp(p.z,g.z,k,dt)}
  q.lean=damp(q.lean,nod*habit.nod+(what==='lean'?.17:what==='listen'?.07:what==='air'?.1:what==='hug'?.05:what==='bored'?.06:0),3,dt)
  shade(id,t,q.lean)
  if(kid){const {hips}=girls[kids.indexOf(a)];hips.rotation.x=q.lean+.009*sin(t*1.6+x*7);hips.rotation.z=damp(hips.rotation.z,what==='hug'?-.2:0,4,dt);a.hands([q.r,q.l],1,laid?[0,1,0]:[0,1,.2]);a.gaze(q.eye,1)}
  else{
   a.root.rotation.x=q.lean-(id==='barusa'?.17:0)+.006*sin(t*1.4+x*6)
   // Between the finger and the thumb there is a feather, or the palm lies down.
   const held=what==='work'||what==='bored'||what==='air',shape=held&&!laid?'pinch':'loose',[u,v,out]=held&&!laid?[.1,.03,.06]:what==='cross'?[.1,0,.02]:[.07,0,.016]
   if(glove.shape!==shape){glove.shape=shape;glove.hand.hold(shape)}
   for(const o of glove.list){
    o.along.lerp(o.a.normalize(),first?1:1-Math.exp(-9*dt)).normalize();o.palm.lerp(o.n.normalize(),first?1:1-Math.exp(-9*dt));o.palm.addScaledVector(o.along,-o.palm.dot(o.along)).normalize()
    o.thumb.crossVectors(o.palm,o.along).multiplyScalar(o.s)
    // The place of the hand that touches moves softly with the shape as well.
    o.touch??=[u,v,out];[u,v,out].forEach((k,i)=>{o.touch[i]=damp(o.touch[i],k,9,dt)})
    o.goal.copy(o.s<0?q.r:q.l).addScaledVector(o.along,-o.touch[0]).addScaledVector(o.thumb,-o.touch[1]).addScaledVector(o.palm,-o.touch[2])
   }
   a.work({hands:glove.list.map(o=>o.goal),at:q.eye,heed:.95,poles:what==='cross'?close:laid?broad:undefined})
  }
  const i=order.indexOf(id),busy=what==='work'||what==='bored'||what==='air'&&!laid
  for(const [j,p] of [[0,q.r],[1,q.l]]){const o=tufts[2*i+j];o.visible=busy;o.position.set(p.x+(j?-.01:.01),p.y-level+.012,p.z+.03);o.rotation.set(-.5,0,j?.5:-.5)}
  if(busy&&speed&&n<1.1&&n+dt*speed*habit.pace>=1.1&&random()<.3)loose(x,.95,z+.05,.1)
 }
 // In the autumn he still wears his wide hat and no sheepskin.
 fur.visible=hat.visible=false
 return {
  sack,all,pace,walk,out,door,seat,loose,hat,tufts,heapAt,mood,
  get working(){return working},
  wintry,
  // In spring nobody wears a kerchief or fur.
  light(){for(const g of girls)g.hood.visible=false;for(const i of [0,1])wrapped(i,false);fur.visible=hat.visible=false},
  // Everybody at the table, or back out of the room.
  gather(on){for(const g of girls)g.fleck.visible=on;smiles.tonca=smiles.fanynka=0;backs.visible=working=on;for(const g of Object.values(gloves)){if(!on){g.hand.hold('loose');g.shape='loose'}g.root.userData.palms=on?g.list.map(o=>o.wrist):null};down.visible=on;for(const id of order)if(on){state[id].ready=false;mood[id]='work';seat(id)}},
  // How much of the heap has flown up, from 0 to 1.
  sink(f){mound.scale.set(1-.45*f,1-.8*f,1-.4*f);still.count=Math.round(430-(430-150)*f)},
  // Only what they brought, while they are still coming in.
  heap(on){down.visible=on},
  feel(what,...ids){for(const id of ids.length?ids:order){if(mood[id]!==what)state[id].since=0;mood[id]=what}},
  update(dt,t,reader){
   if(!down.visible)return
   sack.update(dt)
   if(working){for(const id of order)act(id,dt,t,reader);for(const g of girls)g.drape()}else for(const o of tufts)o.visible=false
   flying.forEach((f,i)=>{
    f.age+=dt;if(f.y>.015&&f.age<30){f.vy=damp(f.vy,-.17/f.hang,1.6,dt);f.y=max(.014,f.y+f.vy*dt);f.x+=(f.vx+.12*sin(f.age*2.1+f.turn))*dt;f.z+=(f.vz+.07*cos(f.age*1.7+f.turn))*dt
     if(f.x>ends[0]-.04&&f.x<ends[1]+.04&&f.z>tz-.42&&f.z<tz+.42)f.y=max(f.y,.772)}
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
