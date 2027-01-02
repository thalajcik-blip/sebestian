// Verunka in her bed under the window. She is the child of spring-children.js,
// older and thinner, wrapped in a shawl. A blanket lies over her legs, because
// she seldom gets up. The siskin and the passion flower belong to borkov-room.js.
import * as T from 'three'
import {sheet} from './spring-girl.js'
import {level,inside} from './borkov-room.js'
import {suppleNeck} from './borkov-neck.js'
import {draped} from './borkov-shawl.js'
import {palms,touch} from './borkov-palms.js'

const {sin,cos,PI,max,min,abs,exp,hypot}=Math,{smoothstep,lerp,damp,clamp}=T.MathUtils,V=T.Vector3
export const name='Verunka'
const look={portrait:'verunka',ribbon:0x577696,hair:0x7d4c26,light:0xbd8147,eyes:0x566f86,vest:0x5f6f80,skirt:0x4c5866,apron:0xd9cdb6,scale:.0113}
// Her hips on the straw, metres in the world. She looks along the bed.
const seat=[-2.36,.585],bz=inside.bed[1]
export const face=[-2.31,level+1.2,bz]
// Height of the blanket over her legs at x and at z from the middle of the bed.
export function cover(x,z){
 const leg=max(...[-1,1].map(s=>exp(-(((z-s*.09)/.085)**2)))),shin=smoothstep(x,-1.55,-1.42),knee=exp(-(((x+1.98)/.2)**2))
 return .515+leg*((.155+.035*knee)*(1-smoothstep(x,-1.52,-1.36))+.05*exp(-(((x+1.52)/.06)**2)))*(1-.25*shin)
}
// A knitted shawl over the shoulders of a child, crossed on the breast.
export function knitted(bust,material,[main,edge,deep]=[0x8c5a4c,0xc79a7a,0x6a4238]){
  const parts=[],wool=new T.Color(main),stripe=new T.Color(edge),dark=new T.Color(deep)
  sheet((g)=>parts.push(g),72,18,(u,v,tone)=>{
   const a=PI*(2*u-1),front=smoothstep(cos(a),.2,.95),back=smoothstep(-cos(a),.1,1),side=abs(sin(a))
   const y=lerp(101.5,81-7*back+3*front,v),k=smoothstep(v,0,.36),rx=lerp(6.4,24.4,k)*(1-.06*v),rz=lerp(6.2,14.6,smoothstep(v,0,.6))+1.5*front*v
   const drop=5.2*k*side**2.4*(1-v*.6),fold=.35*sin(a*17+v*3)*v+.22*sin(a*41)*v
   const row=(v*26)%1<.5?0:.1
   tone.copy(wool).lerp(dark,.35*smoothstep(sin(a*17+v*3),.2,1)*v+row);if(v>.84&&v<.9)tone.copy(stripe)
   return [(rx+fold)*sin(a),y-drop,(rz+fold)*cos(a)+.9]
  })
  const mesh=new T.Mesh(parts[0],material);mesh.receiveShadow=true;bust.add(mesh)
  // Its two ends, one over the other.
  const ends=[]
  for(const s of [-1,1])sheet(g=>ends.push(g),10,12,(u,v,tone)=>{
   const x=s*lerp(7.6,-6.5,v)+(u-.5)*(6.5+2*v),y=lerp(95,73,v),z=lerp(12.2,15.4,sin(min(1,v*1.2)*PI*.6))+(s>0?.9:.1)-.03*x*x
   tone.copy(wool).lerp(dark,.25*(sin(u*19)*.5+.5));if(v>.9)tone.copy(stripe);return [x,y,z]
  })
  for(const g of ends)bust.add(new T.Mesh(g,material))
  return {shawl:parts[0],ends}
}
export function verunka(play){
 let glad=0
 const girl=play.kid(name,true,{...look,smile:()=>glad}),frame=girl.root,body=frame.children[0],[hips,standing,lap]=body.children
 standing.visible=lap.visible=false
 const bust=hips.children[0],neck=bust.children.find(o=>o.position.y===113),head=neck.children[0]
 girl.stand(seat[0],bz,PI/2,true,level+seat[1]-66*look.scale)
 standing.visible=lap.visible=false
 hips.rotation.x=-.3;const nape=suppleNeck(bust,neck,head,standing.material,.93),throat=bust.getObjectByName('throat')
 frame.traverse(o=>{if(o.isMesh)o.castShadow=false})
 // Warm up the fingertips only on this child's two forearm meshes.
 for(const shoulder of bust.children.filter(o=>o.position.y===94&&abs(o.position.x)===13.5)){
  const elbow=shoulder.children.find(o=>o.isGroup)
  const geometry=elbow?.children[0]?.geometry
  if(!geometry?.attributes.color)continue
  const {color,position}=geometry.attributes
  for(let i=0;i<position.count;i++){
   const f=smoothstep(position.getY(i),23,31)
   color.setY(i,color.getY(i)*(1-.26*f))
   color.setZ(i,color.getZ(i)*(1-.16*f))
  }
 }

 const wrap=draped(bust,knitted(bust,standing.material))

 // ---- Pillow and the blanket over her legs.
 const bed=new T.Group();bed.position.y=level;bed.visible=false;play.scene.add(bed)
 const hand=palms(bed,bust,standing.material,0xe2a37c)
 const ticking=document.createElement('canvas');ticking.width=ticking.height=64
 {const c=ticking.getContext('2d');c.fillStyle='#e9e0cb';c.fillRect(0,0,64,64);c.fillStyle='#8aa0b3';for(const x of [4,20,36,52])c.fillRect(x,0,1.4,64);c.fillStyle='#b9c5cc';for(const x of [10,26,42,58])c.fillRect(x,0,1,64)}
 const striped=new T.CanvasTexture(ticking);striped.colorSpace=T.SRGBColorSpace;striped.wrapS=striped.wrapT=T.RepeatWrapping
 // The ticking pinches at the stitched edge and gathers towards the
 // hollow left by her shoulders. Shade the creases and overlapping pillows.
 for(const [x,y,tilt,s] of [[-2.69,.62,.94,1],[-2.54,.824,1.14,.91]]){
  const g=new T.SphereGeometry(1,56,32),{position:p,uv}=g.attributes
  const colors=new Float32Array(3*p.count),q=n=>Math.sign(n)*abs(n)**.46
  for(let i=0;i<p.count;i++){
   const u=q(p.getX(i)),v=q(p.getZ(i)),b=p.getY(i),rim=1-smoothstep(abs(b),0,.46)
   const crease=sin(21*u+5*v)+.55*sin(31*v-4*u)+.38*sin(41*u+8*v)
   const weight=exp(-3.1*((u+.14)**2+v*v)),gather=crease*rim*(1-rim)
   const seam=exp(-((b/.062)**2)),lip=exp(-(((abs(b)-.1)/.065)**2))
   const thick=.116*b*(1-.5*weight)+.026*gather+.003*Math.sign(b)*lip
   p.setXYZ(i,.246*u*(1+.022*v+.02*rim*crease),thick,.372*v*(1+.018*rim*crease))
   uv.setXY(i,.5+.48*u+.003*crease,.5+.48*v)
   const shade=1-.51*weight-.32*seam-.36*smoothstep(u,.45,1)*(s===1?1:0)-.15*max(0,-gather)-.22*smoothstep(u,.45,1)
   colors.set([shade,shade*.985,shade*.95],3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals()
  const o=new T.Mesh(g,new T.MeshStandardMaterial({map:striped,vertexColors:true,roughness:.95}))
  o.position.set(x,y,bz);o.rotation.z=-tilt;o.scale.setScalar(s);o.receiveShadow=true;bed.add(o)
 }
 // Under the edge of the blanket.
 {const o=new T.Mesh(new T.SphereGeometry(1,20,14).scale(.15,.11,.18),new T.MeshStandardMaterial({color:0xe6dcc6,roughness:.95}));o.position.set(seat[0]+.02,.6,bz);bed.add(o)}
 // Sewn from what was left of old skirts and aprons, with a linen edge.
 function quilt(){
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),cloth=['#7b453d','#54695a','#a58757','#4c5f79','#8f6a57','#6e7049','#b39a74','#5c4a5c'],nx=9,ny=8,w=944/nx,h=1024/ny
  let s=31;const r=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const X=80+i*w,Y=j*h,n=(i*5+j*3+(r()*3|0))%8;x.fillStyle=cloth[n];x.fillRect(X,Y,w+1,h+1);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip()
   const kind=(i+j*2+(r()*2|0))%4;x.globalAlpha=.42;x.fillStyle=x.strokeStyle=n%2?'#efe2c4':'#e3c58f'
   if(kind===0)for(let a=0;a<6;a++)for(let b=0;b<7;b++){x.beginPath();x.arc(X+9+a*18+(b%2)*9,Y+9+b*19,2.6,0,7);x.fill()}
   if(kind===1)for(let a=0;a<w;a+=13)x.fillRect(X+a,Y,2.5,h)
   if(kind===2)for(let a=0;a<4;a++)for(let b=0;b<4;b++){const p=X+16+a*27,q=Y+17+b*32;for(let k=0;k<5;k++){x.beginPath();x.arc(p+5*cos(k*1.257),q+5*sin(k*1.257),2.6,0,7);x.fill()}}
   x.restore();x.strokeStyle='#2a1c16';x.globalAlpha=.5;x.lineWidth=3;x.strokeRect(X,Y,w,h);x.globalAlpha=.75;x.strokeStyle='#e9dcc0';x.lineWidth=1.6;x.setLineDash([6,5]);x.strokeRect(X+7,Y+7,w-14,h-14);x.setLineDash([])
  }
  x.globalAlpha=1;x.fillStyle='#e6dcc6';x.fillRect(0,0,80,1024);x.fillStyle='#c9bb9d';x.fillRect(74,0,5,1024)
  x.globalAlpha=.07;x.fillStyle='#000';for(let i=0;i<1024;i+=4)x.fillRect(0,i,1024,1.5);for(let i=0;i<1024;i+=4)x.fillRect(i,0,1.5,1024)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.flipY=false;return map
 }
 const cols=60,rows=44,g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position,tone=new T.Color(),rgb=new Float32Array(3*p.count),
 rest=new Float32Array(3*p.count),spread=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
  const u=(i%(cols+1))/cols,v=(i/(cols+1)|0)/rows,q=(2*v-1),along=smoothstep(abs(q),.3,.5)
  // From her waist to the board at her feet, hanging over both sides.
  const from=lerp(seat[0]+.15,seat[0]-.03,along),x=lerp(from,-.945,u),wide=.47,across=q*.62,z=clamp(across,-wide,wide),over=max(0,abs(across)-wide)
  const waist=1-smoothstep(u,0,.12),y=cover(x,z)+.055*waist*(1-along)+.007*sin(x*31+z*9)*(1-over)+.006*sin(z*44+x*13)-over*1.55
  rest.set([x,y,bz+z+(over?Math.sign(q)*(.022+.016*sin(x*24)):0)],3*i)
  spread[2*i]=u;spread[2*i+1]=v;tone.setScalar((.89+.11*sin(x*31+z*9))*(1-.18*exp(-abs(z)*22)-.22*waist-.25*exp(-u*14-q*q*5))).toArray(rgb,3*i)
 }
 p.array.set(rest);g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setAttribute('uv',new T.BufferAttribute(spread,2));g.computeVertexNormals()
 const blanket=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:quilt(),roughness:.97,side:T.DoubleSide}));blanket.receiveShadow=true;bed.add(blanket)

 // Shade the fabric itself so the contact follows the folds.
 const contact={value:0},laid={value:[new T.Vector4(),new T.Vector4()]}
 blanket.material.onBeforeCompile=shader=>{
  shader.uniforms.contact=contact
  shader.uniforms.laid=laid
  shader.uniforms.palms={value:[right,left]}
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   uniform vec3 palms[2];
   uniform float contact;
   uniform vec4 laid[2];
   // How near a closed calendar is, 1 below it.
   float under(vec4 q,float reach){
    return q.w*(1.-smoothstep(0.,reach,length(max(abs(position.xz-q.xz)-vec2(.079,.057),0.))));
   }`).replace('#include <begin_vertex>',`#include <begin_vertex>
   for(int i=0;i<2;i++)transformed.y=mix(transformed.y,laid[i].y,under(laid[i],.035));`).replace('#include <color_vertex>',`#include <color_vertex>
   for(int i=0;i<2;i++){
    vec3 d=(position-palms[i])*vec3(9.,6.,14.);
    vColor.rgb*=1.-.52*exp(-dot(d,d));
   }
   vColor.rgb*=1.-.6*contact*(1.-smoothstep(.19,.28,distance(position.xz,vec2(-1.6,1.93))));
   vColor.rgb*=(1.-.55*under(laid[0],.07))*(1.-.55*under(laid[1],.07));`)
 }
 // ---- What she does with her hands and eyes.
 const right=new V(),left=new V(),goalR=new V(),goalL=new V(),aim=new V(),w=new V()
 const poses={
  rest:[[-2.075,.735,bz+.035],[-2.05,.742,bz-.05]],
  // Fingers that find something to do when she would rather not answer.
  smooth:[[-2.03,.73,bz+.14],[-2.03,.73,bz-.14]],
  ribbon:[[-2.075,.735,bz+.035],[-1.78,.93,bz-.33]],
  give:[[-2.075,.735,bz+.035],[-1.95,.9,bz-.4]],
  book:[[-2.0,.85,bz+.105],[-2.0,.85,bz-.105]],
  // A book on her knees, both hands led by grips, her back in the pillows.
  lap:[[-1.95,.81,bz+.02],[-2.03,.77,bz-.12]],
  // Lying down she holds it above her.
  above:[[-2.06,.9,bz+.118],[-2.06,.9,bz-.118]],
  pray:[[-2.06,.86,bz+.03],[-2.06,.86,bz-.03]],
  // One hand works on the blanket and `point()` says where, as in the games.
  work:[[-1.9,.8,bz+.12],[-1.98,.74,bz-.15]],
  // Both around the map she holds up, moved by `carry()`.
  map:[[-1.85,.9,bz+.2],[-1.85,.95,bz-.25]]
 }
 // Whatever can lie open in both hands: a book, the calendar or a sheet. `up` is
 // the axis to the top of the page, `half` half its width and `low` the distance
 // from its middle to the lower edge, where her fingers go behind it.
 // What hangs on the wall, as her certificate does, is not in her hands.
 const leaves=[],inHands=()=>leaves.find(o=>o.thing.visible&&o.thing.position.x>-2.8)
 function grasp(i){
  const o=inHands();if(!o)return null
  o.thing.updateWorldMatrix(true,false);const s=i?-1:1,{half,low,behind,flat}=o,e=o.thing.matrixWorld,X=o.x[i].setFromMatrixColumn(e,0).normalize(),U=o.u[i].setFromMatrixColumn(e,flat?2:1).normalize(),N=o.n[i].setFromMatrixColumn(e,flat?1:2).normalize()
  if(flat)U.negate()
  // Shown to somebody else, her palms are behind it and the thumbs in front.
  const away=N.dot(aim.setFromMatrixPosition(e).sub(front))>0;if(away)X.negate()
  // A sheet of paper lies between the thumb and the fingers and the palm stays
  // outside, beside it. A picture she shows stands in her fist.
  if(!flat&&away){
   o.at[i].setFromMatrixPosition(e).addScaledVector(U,.01-low)
   return {shape:'show',at:o.at[i],along:o.a[i].copy(U).multiplyScalar(.2).addScaledVector(X,-s),back:U.negate(),touch:touch.show}
  }
  if(!flat){
   o.at[i].setFromMatrixPosition(e).addScaledVector(X,s*(half-.016)).addScaledVector(U,-.4*low).addScaledVector(N,-behind)
   return {shape:'sheet',at:o.at[i],along:o.a[i].copy(U).multiplyScalar(.375).addScaledVector(X,-.927*s).addScaledVector(N,-.07),back:N.negate(),touch:touch.sheet}
  }
  o.at[i].setFromMatrixPosition(e).addScaledVector(X,s*(half-(away?.028:.05))).addScaledVector(U,-low).addScaledVector(N,-behind)
  return {shape:'card',at:o.at[i],along:o.a[i].copy(U).multiplyScalar(.9).addScaledVector(X,-.44*s),back:N.negate(),touch:touch.leaf}
 }
 const front=new V(face[0],face[1],face[2])
 const both=[()=>grasp(0),()=>grasp(1)]
 // Folded for a prayer: both palms meet on one plane in front of her chest, the
 // fingers point up and a little away from her.
 const palmsAt=new V(-2.07,level+.9,bz),folded=[1,-1].map(s=>{
  const grip={shape:'pray',at:palmsAt,along:new V(),back:new V(),touch:touch.palms}
  return ()=>{const a=hips.rotation.y;grip.along.set(.3*cos(a),1,-.3*sin(a));grip.back.set(s*sin(a),0,s*cos(a));return grip}
 })
 let idle=0
 let pose='rest',down=0,low=0,lean=0,laugh=0,fond=0,mirth=0,turned=.1,watch=null,quick=5,own=[null,null],out=0,reads=0,held=[[0,1,.1],[0,1,.1]]
 right.set(...poses.rest[0]);left.set(...poses.rest[1])
 // Whatever her arms cannot reach she leans over to, `over` says how far her
 // shoulders go in the room. Her face looks along x.
 const over=new V(),moved=new V(),tilt=new T.Quaternion(),hinge=new V()
 function stretch(dt){
  let far=-1
  for(const o of hand.list){far=max(far,o.short);if(o.short>-.004)over.addScaledVector(o.toward,min(.1,o.short+.004)*min(1,9*dt))}
  if(far<-.03)over.multiplyScalar(exp(-(far===-1?4:1.6)*dt))
  const d=over.clampLength(0,.34).length();if(d<.001)return
  hips.quaternion.premultiply(tilt.setFromAxisAngle(hinge.set(over.x,0,over.z).normalize(),d/.4))
 }
 const api={
  girl,bed,
  // The board with the beads lies on her knees.
  onBlanket(board){contact.value=+board},
  // The closed calendar lies on the blanket: its middle and underside in the
  // room, f 0 to 1. The cloth meets it there and darkens around it. Place 0 is
  // at her right in winter, 1 at her left for the find.
  under(x,y,z,f,i=0){laid.value[i].set(x,y,z,f)},
  show(on){if(on){frame.visible=girl.on=true}else girl.away();bed.visible=on},
  // Something her hands take by its lower corners in the poses book and above.
  leaf(thing,half,low,behind,flat=true){leaves.push({thing,half,low,behind,flat,...Object.fromEntries('x,u,n,at,a'.split(',').map(k=>[k,[new V(),new V()]]))})},
  // The right hand (0) or the left one (1) around a thing, see borkov-palms.js.
  grip(i,what,seconds){if(what==='leaf')what=both[i];own[i]=what;hand.hold(i,what,seconds)},
  // One of the poses, at once without `slowly`.
  hold(id,slowly=true){pose=id;own.fill(null);out=0;if(!slowly){right.set(...poses[id][0]);left.set(...poses[id][1])}},
  // Laughing shakes her shoulders in short fits, a smile (0 to 1) gently lifts
  // her face and chest. Without a recorded laugh take the smile, a silent shake looks like fever.
  laugh(on){laugh=+on},
  smile(f){fond=f},
  // She turns to the stool at her elbow (1) or to the sill (-1), 0 ends it.
  reach(to){out=+to},
  // On a bad day she lies deeper in the pillows.
  lie(on){down=+on},
  watch(point){watch=point;reads=0},
  // The same for a page she reads: her head bends lower and her lids come down.
  read(point){watch=point;reads=1},
  // How far her eyes moved with her, for a camera in their place.
  get shift(){const d=over.length();return moved.copy(over).multiplyScalar(1.45).setY(-.9*d*d)},
  // Looking through her own eyes, her head would be in the way.
  eyes(on){neck.visible=throat.visible=!on;play.cam.userData.eyes=on;play.cam.userData.see??=on=>{neck.visible=throat.visible=!on}},
  // Where the hands work, [x, height, z] in the room, the right one first.
  point(a,b){poses.work=[a,b??poses.work[1]];quick=16},
  // The same for a map or a sheet in the air, with the back of each hand.
  carry(a,b,backs){pose='map';poses.map=[a,b];held=backs;quick=14},
  get right(){return w.copy(right).setY(right.y+level)},
  get left(){return w.copy(left).setY(left.y+level)},
  update(dt,t,to){
   if(!bed.visible)return
   const [a,b]=poses[pose],move=pose==='smooth'?.1*sin(t*2.4):0
   const pull=pose==='work'||pose==='map'?quick:5;goalR.set(...a);goalL.set(...b);goalR.x+=move;goalL.x+=move*.9
   if(pose==='rest'&&!own[0]&&!own[1]&&!out){
    // A small smoothing stroke, interrupted immediately by a scripted reach.
    idle+=dt
    const f=clamp((idle%10.8-4.1)/2.6,0,1),stroke=sin(PI*f)**2
    goalR.x+=.094*stroke;goalR.z+=.048*stroke
    goalR.y+=stroke*(.01+.026*smoothstep(f,.4,.7))

    const breath=.004*sin(t*1.58)
    goalR.y+=breath;goalL.y+=breath*.8
    goalR.z+=.007*sin(t*.85)+low*.0017*sin(t*19)
    goalL.x+=.004*sin(t*1.1)
   }
   else idle=0
   right.x=damp(right.x,goalR.x,pull,dt);right.y=damp(right.y,goalR.y,pull,dt);right.z=damp(right.z,goalR.z,pull,dt)
   left.x=damp(left.x,goalL.x,pull,dt);left.y=damp(left.y,goalL.y,pull,dt);left.z=damp(left.z,goalL.z,pull,dt)
   mirth=damp(mirth,laugh,6,dt);glad=damp(glad,Math.max(laugh,fond),laugh?6:2,dt)
   // Her folded hands rise and sink with her breath, as her shoulders do.
   const sway=.008*sin(t*1.25);palmsAt.set(-2.07+.45*sway,level+.9+.5*sway,bz)
   const open=(pose==='book'||pose==='above')&&!!inHands()
   lean=damp(lean,pose==='work'?(out<0?.52:.3):pose==='map'?.24:open?.2:0,5,dt);low=damp(low,down,3,dt);hips.rotation.set(-.3-.28*low+lean+sway+.055*glad-.025*mirth+.013*mirth*sin(t*16)*Math.max(0,sin(t*2.7)),0,0);turned=damp(turned,pose==='give'||pose==='ribbon'?.24:out?(out>0?.62:.42):open?0:.1,out?5:3,dt);hips.rotation.y=turned+nape.chest;stretch(dt)
   const flat=pose==='map'?held:pose==='give'?[0,.2,-1]:pose==='book'||pose==='above'?[0,-1,-.2]:[0,1,.1]
   for(const i of [0,1])hand.hold(i,own[i]??(open?both[i]:pose==='pray'?folded[i]:null),pose==='pray'?.8:.35)
   const backs=Array.isArray(flat[0])?flat:[flat,flat]
   const reach=hand.aim([goalR.copy(right).setY(right.y+level),goalL.copy(left).setY(left.y+level)],dt)
   girl.hands(reach,1,flat);hand.place(backs)
   // Whoever asks for a hand gets where it really is.
   if(own[0]||open||pose==='pray')right.copy(reach[0]).y-=level;if(own[1]||open||pose==='pray')left.copy(reach[1]).y-=level
   wrap();nape.update(dt,t,aim.copy(watch??to),glad,watch?reads:0,low)
  }
 }
 return api
}
