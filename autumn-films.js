// The opening and closing film of chapter III. A shot moves Šebestián in
// move(), before he is posed, and everyone else with the camera in view().
import * as T from 'three'
import {villager} from './villagers.js?faces'
import {hands} from './summer-hands.js'
import {pieces} from './summer-lads.js'
import {soft} from './summer-dusk.js'
import {elevation,lane} from './countryside.js?summer'
import {lateOrchard,grafts,firstApple} from './grafts.js'

const {sin,cos,PI,min,max,atan2}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const silent={open:0,round:0}
// The open country lies a little lower than the floor of the village.
const ground=(x,z)=>max(0,elevation(x,z)+.026*smoothstep(-x,14,20))
export function autumnFilms({scene,player,tom,visits,season}){
 const trees=lateOrchard(scene),fruit=new V(...firstApple).add(new V(grafts[1][0],0,grafts[1][1]))
 const [,reader]=visits.homes,sister=visits.sister
 const book=openBook();book.visible=false;scene.add(book)
 // The farmer who sows in the field and later listens to the reading, and a
 // young woman next to him. Both appear only in the opening.
 const extra=(woman,look)=>{const v=villager(scene,tom.root,0,woman,false,{standing:true,z:0,yaw:0,look});v.root.visible=false;return v}
 const sower=extra(false,{name:'Rozsévač',hair:0x5d4630,shaven:true,vest:false,trousers:0x55483a})
 hands(sower.root,0xdca585,{kinds:['loose']})
 const listener=extra(true,{name:'Posluchačka',young:true,apron:'#8a4a35',skirt:0x33402f,belt:0x5b3326})
 const sheet=seedSheet(sower.root)
 const limb=(root,s)=>({shoulder:root.getObjectByName('sleeve'+s).parent,elbow:root.getObjectByName('forearm'+s).parent})
 const throwing=limb(sower.root,1),holding=limb(sower.root,-1),waving=limb(sister.root,1)
 const page=[-1,1].map(s=>limb(reader.root,s))

 // Grains fly from the open hand in an arc.
 const grains=90,seeds=new T.BufferGeometry(),flight=[]
 seeds.setAttribute('position',new T.BufferAttribute(new Float32Array(grains*3),3).setUsage(T.DynamicDrawUsage))
 const corn=new T.Points(seeds,new T.PointsMaterial({color:0xf3cf7a,size:.022}));corn.visible=false;corn.frustumCulled=false;scene.add(corn)
 for(let i=0;i<grains;i++)flight.push([(i*.618)%1,(i*.377)%1,(i*.761)%1])
 // The unlit country takes no shadows, so walkers bring a soft one.
 const patch=new T.MeshBasicMaterial({map:soft(4,[[0,'#120a04'],[.55,'#120a0488'],[1,'#120a0400']]),transparent:true,depthWrite:false,opacity:.62})
 const shade=new T.Mesh(new T.PlaneGeometry(1,2).rotateX(-PI/2),patch);shade.visible=false;scene.add(shade)
 function cast(x,z){
  shade.visible=true;shade.position.set(x+.42,ground(x,z)+.035,z+.27);shade.rotation.y=-.57+PI/2;shade.scale.set(.75,1,.95)
 }
 const look=(cam,from,to)=>{cam.position.set(...from);cam.lookAt(...to)}
 // A narrow screen needs more distance to hold the same picture.
 const room=(cam,k=1)=>max(1,k/cam.aspect)

 const hand=new V(),fist=new V(),at=new V(),table=new V(-2.14,.875,4.36)
 const opening=[
  {at:0,enter(){sower.root.visible=corn.visible=true;sheet.visible=true;season.light(.45,.12,.6)},
   view(t,cam,p,o,dt){
    // Two steps to a throw, towards the camera with the village behind him.
    const gone=.78*t+.4,x=-25.6-gone,z=-6.1,stride=PI/.62,phase=gone*stride,beat=(phase/(2*PI)+.1)%1
    sower.place(x,z,-PI/2,false,ground(x,z))
    sower.walk(phase,.85)
    sower.pose(dt,p,-1,false,0,silent,true)
    const out=smoothstep(beat,.32,.62)*(1-smoothstep(beat,.74,1)),dip=1-out
    throwing.shoulder.rotation.set(lerp(-.62,-1.02,out),lerp(-.95,.75,out),lerp(-.05,.42,out))
    throwing.elbow.rotation.x=lerp(-1.18,-.22,out)-.1*dip
    holding.shoulder.rotation.set(-.42,.5,-.1);holding.elbow.rotation.x=-1.32
    sower.root.updateMatrixWorld(true)
    throwing.elbow.localToWorld(hand.set(0,-.42,.07))
    const age=((beat-.4+1)%1)/.5,a=seeds.attributes.position
    corn.visible=age<1
    if(age<.04||!corn.userData.from)corn.userData.from=hand.clone()
    flight.forEach(([u,v,w],i)=>{
     const f=max(0,age*1.15-.25*w),h=corn.userData.from
     a.setXYZ(i,h.x-(.5+1.5*u)*f,max(ground(h.x,h.z)+.01,h.y+(.45+.3*v)*f-1.9*f*f),h.z+(1.5*v-1.05)*f*1.5)
    })
    a.needsUpdate=true
    cast(x,z)
    const k=room(cam,1.1)
    look(cam,[-30.6-.1*t,ground(-30.6,-4)+1.2+.04*t,-4.7+.1*t],[x+.2,ground(x,z)+lerp(1.32,1.22,t/3.6),z-1.05/k])
   },
   leave(){sower.root.visible=corn.visible=shade.visible=sheet.visible=false;season.light(0,0)}},
  // The crane shot is relative to him, clear of the chapter title.
  {at:3.65,view(t,cam,p,o){
    const move=1-(1-min(1,t/3.95))**2
    cam.position.set(-1.85,5.2,-3.35).lerp(at.set(-.55,1.92,-1.36),move).add(o)
    at.set(.07,1.4,-.1).add(o);at.x+=.8*(1-move)*min(1,cam.aspect);at.y-=.5*(1-move)
    cam.lookAt(at)
   }},
  {at:7.6,view(t,cam){look(cam,[-.57-.09*t,1.56-.06*t,5.25-.07*t],[-2,.95,4.5])}},
  // The whole farm that he gives up.
  {at:11.4,enter(){season.light(0,0,.7)},view(t,cam){const f=smoothstep(t,-.6,3.4);look(cam,[lerp(1.1,.5,f),lerp(3.3,3.9,f),lerp(11.4,11.1,f)],[-1.5,1.25,3.2])},leave(){season.light()}},
  {at:14.3,view(t,cam){
    const p=tom.position,f=smoothstep(t,0,5.6);tom.root.getWorldDirection(at)
    look(cam,[p.x+lerp(2.6,1.5,f),lerp(1.62,1.6,f),p.z+lerp(1.5,.95,f)],[p.x-.1,lerp(1.22,1.42,f),p.z])
   }},
  // From the quiet tavern to the bench where the neighbours read.
  {at:19.9,enter(){
    sower.root.visible=listener.root.visible=book.visible=true
    listener.place(6.12,-15.42,-PI/2-.45);sower.place(4.02,-15.75,PI/2-.5)
   },view(t,cam,p,o,dt){
    const f=smoothstep(t,.7,3.3),root=reader.root
    for(const v of [sower,listener])v.pose(dt,at.set(root.position.x,0,root.position.z+.3),0,false,.42,silent,true)
    page.forEach(({shoulder,elbow},i)=>{const s=i?1:-1;shoulder.rotation.set(-.2,-.42*s,.12*s);elbow.rotation.x=-1.36})
    const head=root.getObjectByName('head').parent;head.rotation.set(.3+.02*sin(t*2),.12*sin(t*.9),0)
    const face=root.getObjectByName('head');face.morphTargetInfluences[0]=.1+.1*sin(t*11)*sin(t*3.1)
    root.updateMatrixWorld(true)
    page[0].elbow.localToWorld(hand.set(0,-.37,.07));page[1].elbow.localToWorld(fist.set(0,-.37,.07))
    book.position.copy(hand).add(fist).multiplyScalar(.5);book.position.y+=.045;book.position.z+=.02
    book.rotation.set(.5,0,0)
    const k=room(cam,1.2)
    look(cam,[lerp(.7,4.15,f),lerp(1.95,1.5,f),lerp(-10.4,-15.9+2.75*k,f)],[lerp(.1,5.1,f),lerp(1.65,1.12,f),lerp(-16.5,-15.8,f)])
   },leave(){sower.root.visible=listener.root.visible=book.visible=false}},
  // His decision has ripened, and so have the first apples on the trees that
  // he grafted before chapter I. He takes one of them into his palm.
  {at:25.2,enter(){trees.show(true);season.light(.3,0,.75)},
   move(t){
    const up=smoothstep(t,.3,1.7)
    at.set(fruit.x+.68,0,fruit.z+.12);trees.shade(at.x,at.z)
    player.reach(at,hand.set(fruit.x+.12*(1-up)+.02,fruit.y-.055-.4*(1-up),fruit.z-.01),.03,-.05,-PI/2)
   },view(t,cam){
    const f=smoothstep(t,0,4.4),k=room(cam,1.15)
    look(cam,[lerp(-7.55,-8.35,f),lerp(1.75,1.6,f),fruit.z-lerp(3.5,2.05,f)*k],[lerp(-9.35,-9.05,f),lerp(1.3,1.42,f),fruit.z+.1])
   },leave(){trees.show(false);season.light()}},
  // His palm on the lid of the green case.
  {at:29.9,move(t,p){
    hand.copy(table).add(at.set(.1,.735,.02));hand.y+=.16*(1-smoothstep(t,.1,1.1))
    player.reach(at.set(-1.3,0,4.52),hand,.02,-.34,-PI/2)
   },view(t,cam){const k=room(cam,1);look(cam,[-1.62+.05*t,1.78,4.36-1.42*k],[-1.72,1.42-.02*t,4.42])}}
 ]

 // Closing film. He leaves by the gate past the chapel, turns once more and
 // follows the road between the ploughed fields into the low sun.
 const speed=1.17
 let facing=0,start=0
 const stroll=(p,x)=>{p.x=x;p.z=lane(x);p.y=ground(x,p.z)}
 const wave=(o,t,s=1)=>{o.shoulder.rotation.set(-1.25,.1,.34*s);o.elbow.rotation.x=-1.42;o.shoulder.rotation.z+=.16*sin(t*6.4)}
 const closing=[
  {at:0,enter(p){start=p.x;season.light(.25,0,.55)},
   move(t,p){const z=p.z;stroll(p,min(start,-7.3)-speed*t);if(t<1.2)p.z=lerp(z,p.z,.06)},
   view(t,cam,p){const k=room(cam,1);season.light(.25+.03*t,0,.55);look(cam,[p.x+2.25*k,1.66+.03*t,p.z-.85],[p.x-.9,1.22,p.z+.05])}},
  // Marianna and Tomáš by the gate.
  {at:4.3,enter(){
    sister.root.visible=true;sister.place(-11.05,-12.75,-PI/2+.12);tom.stage(-10.95,-10.72);tom.hail(true)
   },move(t,p){stroll(p,-21-speed*t)},
   view(t,cam,p,o,dt){
    sister.pose(dt,p,-1,false,0,silent,true)
    wave(waving,t+.4)
    const k=room(cam,1.5);look(cam,[-14.1-.12*t-1.6*(k-1),1.55,-12.35],[-10.9,1.3,-11.72])
   }},
  {at:8.3,move(t,p){stroll(p,-16.6-speed*.9*t)},
   view(t,cam,p){season.light(.55);const k=room(cam,.8);look(cam,[p.x-1.18*k,p.y+1.56,p.z+.42],[p.x,p.y+1.45,p.z])}},
  // He has stopped and looks back at the village.
  {at:12.8,enter(p){stroll(p,-21.4);season.light(.7,0,.6)},
   move(t,p){player.reach(p,at.set(p.x+.32,p.y+.86,p.z+.3),0,0,PI/2-.08)},
   view(t,cam,p){cast(p.x,p.z);const k=room(cam,1);look(cam,[p.x-1.9*k,p.y+1.86,p.z-.78+.05*t],[p.x+6,1.55,p.z+1.15])}},
  {at:15.25,enter(){season.light(.8,0,1)},move(t,p){
    const up=smoothstep(t,0,.55)
    player.reach(p,at.set(p.x+.36,p.y+lerp(.95,1.62,up),p.z+.37+.05*sin(t*6.4)*up),0,.1,PI/2-.08)
   },view(t,cam,p){look(cam,[p.x+1.75*room(cam,.8),p.y+1.52,p.z-.3],[p.x,p.y+1.38,p.z+.08])},leave(){shade.visible=false}},
  {at:17.2,enter(p){season.light(1,0,1);facing=-24.6},
   move(t,p){stroll(p,facing-speed*t)},
   view(t,cam,p){
    cast(p.x,p.z)
    const f=smoothstep(t,0,8),x=-20.9
    look(cam,[x+.5*f,ground(x,lane(x))+1.35+1.5*f,lane(x)-1.15],[p.x-3,ground(p.x,p.z)+1.35+.5*f,lerp(p.z,lane(p.x-6),.6)])
   }}
 ]
 return {shots:exit=>exit?closing:opening,begin(){},
  finish(exit){season.light(exit?1:0,0,exit?1:0);if(!exit)tom.hail(false)}}
}
// Two open leaves with lines of print, seen by the reader.
function openBook(){
 const c=document.createElement('canvas');c.width=256;c.height=160
 const x=c.getContext('2d');x.fillStyle='#efe0bd';x.fillRect(0,0,256,160)
 x.fillStyle='#4a382a';for(const s of [0,1])for(let i=0;i<13;i++)x.fillRect(16+s*126,18+i*10,(i%5===4?58:98),3)
 const g=x.createLinearGradient(96,0,160,0);g.addColorStop(0,'#5a3c2000');g.addColorStop(.5,'#5a3c20a0');g.addColorStop(1,'#5a3c2000');x.fillStyle=g;x.fillRect(96,0,64,160)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const leaf=new T.PlaneGeometry(.27,.18,24,1).rotateX(-PI/2),p=leaf.attributes.position
 for(let i=0;i<p.count;i++){const u=Math.abs(p.getX(i))/.135;p.setY(i,.02*sin(PI*Math.sqrt(u))+.012*u)}
 leaf.computeVertexNormals()
 const root=new T.Group(),cover=leaf.clone().scale(1.05,1,1.06).translate(0,-.009,0)
 // The text runs away from the reader, who sits behind the book.
 leaf.rotateY(PI);cover.rotateY(PI)
 root.add(new T.Mesh(leaf,new T.MeshStandardMaterial({map,roughness:.95,side:T.DoubleSide})),new T.Mesh(cover,new T.MeshStandardMaterial({color:0x6d2a22,roughness:.7,side:T.DoubleSide})))
 root.children.forEach(m=>{m.castShadow=false;m.receiveShadow=true})
 return root
}
// The sowing sheet is knotted over one shoulder and gathered at the hip.
function seedSheet(root){
 const body=root.getObjectByName('shirt').parent,k=pieces()
 k.ribbon(0xe9dfc6,[[-.09,.53,.02],[-.05,.46,.15],[.02,.33,.19],[.1,.17,.2],[.17,.06,.17]],.075,[.7,.7,0])
 k.ribbon(0xddd0b2,[[-.09,.53,.02],[-.04,.45,-.11],[.05,.28,-.16],[.16,.1,-.1]],.075,[.7,.7,0])
 k.sheet(0xe9dfc6,28,10,(u,t)=>{const a=2*PI*u,r=.15*sin(PI*(.12+.88*t))**.6*(1+.05*sin(9*a));return [.06+1.15*r*sin(a),.12-.2*t,.24+.8*r*cos(a)]})
 k.sheet(0xc99b45,20,2,(u,t)=>{const a=2*PI*u;return [.06+.13*t*sin(a),.095+.02*(1-t),.24+.09*t*cos(a)]})
 const mesh=k.build(body,'sheet');mesh.visible=false
 return mesh
}
