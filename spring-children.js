import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {jawDrop,girlHead,girlSkirt,girlLeg,girlChest,girlSleeve,girlArm,girlLap} from './spring-girl.js'
import {boyHead,boyLeg,boyChest,boyLap} from './spring-boy.js'

const {sin,cos,PI}=Math
const bend=new T.Quaternion(),across=new T.Vector3(1,0,0)
// Turns +y along the limb and +z as close as possible to front.
function aimed(along,front){
 const y=new T.Vector3(...along).normalize(),z=new T.Vector3(...front),x=new T.Vector3().crossVectors(y,z).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z.crossVectors(x,y)))
}
const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})
const linen=0xeeddbd,skin=0xe9b08b,boot=0x513020
// Dimensions in centimetres. Batch details that share a joint.
function model(parent){
 const parts=[]
 function add(g,color){
  g.deleteAttribute('uv')
  // Painted already, point by point.
  if(g.attributes.color){parts.push(g);return}
  const c=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g)
 }
 function oval(color,x,y,z,w,h,d,rz=0,rx=0,ry=0){
  // Small pieces need fewer faces.
  const fine=Math.max(w,h,d)
  add(new T.SphereGeometry(1,fine<.75?7:fine<1.4?10:14,fine<.75?5:fine<1.4?7:10).scale(w,h,d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z),color)
 }
 function line(color,r,...points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(path,points.length*3,r,6,false),color)
 }
 // Horizontal cross sections [height,width,depth,centre X,centre Z].
 function form(color,rows,fold=0,angle=PI){
  const p=[],indices=[],n=48
  rows.forEach(([y,w,d,x=0,z=0],j)=>{
   for(let i=0;i<=n;i++){
    const a=angle*(2*i/n-1),k=1+fold*(sin(12*a+y*.03)+.42*cos(19*a-y*.03))
    p.push(x+w*sin(a)*k,y,z+d*cos(a)*k)
    const b=j*(n+1)+i
    if(i&&j)indices.push(b-n-2,b-n-1,b,b-n-2,b,b-1)
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(indices);g.computeVertexNormals()
  add(g,color)
 }
 function finish(){
  const mesh=new T.Mesh(mergeGeometries(parts),cloth)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {add,oval,line,form,finish,get count(){return parts.reduce((n,g)=>n+g.attributes.position.count,0)}}
}

// Jeník in both chapters. Red hair, so that nobody takes him for young Šebestián.
export const jenikLook={hair:0xa84a18,light:0xcf7030,trousers:0x4a3d30}

// The opening of a mouth that speaks without a recording: syllables of uneven
// length and strength, closed lips between them and a pause after a few words.
export function babble(t){
 const beat=t*4.3+.55*sin(t*2.1)+.35*sin(t*5.3+1),n=Math.floor(beat),f=beat-n,r=k=>{const v=sin(n*127.1+k*311.7)*43758.5453;return v-Math.floor(v)}
 const words=T.MathUtils.smoothstep(sin(t*1.9)+.6*sin(t*3.1+2),-1.25,-.7)
 return (.1+(.28+.5*r(1))*sin(PI*Math.min(1,f*(1.05+.25*r(2))))**1.4)*words
}

export function child(scene,girl,look={}){
 const root=new T.Group(),head=new T.Group()
 // Everything above the belt leans and turns around the hips.
 const hips=new T.Group(),bust=new T.Group(),neck=new T.Group()
 hips.position.y=66;bust.position.y=-66;neck.position.set(0,113,1.9)
 root.add(hips);hips.add(bust);bust.add(neck);neck.add(head);scene.add(root)
 root.position.set(girl?8.46:9.42,0,girl?21.5:21.56)
 root.scale.setScalar(look.scale||(girl?.01:.009))
 if(!girl)head.scale.setScalar(1.055)
 const {lips,lids,chin,plaits=[]}=(girl?girlHead:boyHead)(head,look,model)
 const legs=model(root)
 for(const s of [-1,1])girl?girlLeg(legs,s,s*6,s*1.8):boyLeg(legs,look,s,s*8,s*3.2)
 // From here on the vertices belong to the skirt.
 const skirtFrom=legs.count
 if(girl)girlSkirt(legs,look)
 const standing=legs.finish()
 const lap=model(root)
 if(girl){
  girlLap(lap,look)
  for(const s of [-1,1]){lap.oval(linen,s*7,44,21,4.7,17,5);lap.oval(boot,s*7,28,24,4.2,3.8,8)}
 }else boyLap(lap,look)
 const seated=lap.finish()
 seated.visible=false
 const upper=model(bust)
 ;(girl?girlChest:boyChest)(upper,look)
 upper.finish()
 // Both arms turn at the shoulder and at the elbow. A boy keeps one of them on
 // his belt and lets the other hang.
 const arms=[-1,1].map(s=>{
  const shoulder=new T.Group(),elbow=new T.Group(),at=new T.Vector3(s*13.5,94,0)
  shoulder.position.copy(at);bust.add(shoulder)
  const sleeve=model(shoulder);girlSleeve(sleeve,s,!girl);sleeve.finish().position.copy(at).negate()
  elbow.position.set(s*17,76,2).sub(at);shoulder.add(elbow)
  const arm=model(elbow);girlArm(arm,s,20,!girl);arm.finish()
  const down=aimed([s*.13,-.99,.02],[s,0,0])
  return {s,shoulder,elbow,down,folded:girl?aimed([-s*.61,-.58,.54+.05*s],[0,0,1]):s<0?aimed([.62,-.4,.62],[0,0,1]):aimed([s*.1,-.98,.16],[s,0,0]),
   resting:girl?aimed([-s*.66,-.33,.67+.05*s],[0,0,1]):aimed([-s*.34,-.33,.88],[0,1,0])}
 })
 // The right hand held out with something hanging from its fingers.
 const lifted=aimed([.42,-.06,.9],[0,1,0]);let raised=0
 const fold=on=>{for(const a of arms)a.elbow.quaternion.copy(on?a.resting:a.folded)}
 fold(false)
 // Someone who holds a staff has a second pair of arms closed around it.
 const holding=look.staff?new T.Group():null
 if(holding){bust.add(holding);holding.visible=false}
 for(const s of holding?[-1,1]:[]){
  const x=s*2.7,y=s>0?72:64,z=18,wrist=new T.Vector3(x+s*2.6,y-.6,z-3.4),forearm=new T.Group()
  forearm.position.set(s*17,76,2);holding.add(forearm)
  const axis=wrist.clone().sub(forearm.position),len=axis.length(),palm=model(holding),arm=model(forearm)
  forearm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
  arm.form(linen,[[-2,2,2],[0,4.6,4.6],[4,5.3,5.3],[len-4,3.8,3.8],[len-3,4.1,4.1],[len,3.76,3.76],[len+.16,0,0]],.026)
  arm.form(0xa93a2f,[[len-2,4.3,4.3],[len-1.4,4.24,4.24]])
  arm.finish()
  palm.oval(skin,...wrist,2.25,2.72,2.26)
  // The fingers go around the front of the pole, the thumb around the back.
  const around=(r,a,h)=>[s*r*cos(a),h,18+r*sin(a)]
  palm.oval(skin,x+s*.5,y,z-.9,1.6,3.3,2.7,0,0,s*.25)
  for(let i=0;i<4;i++){
   const h=y+2.4-i*1.6,far=3.75-.2*i
   palm.line(skin,.84-.05*i,around(3.1,-.25,h),around(2.75,.65,h),around(2.45,1.5,h-.1),around(2.4,2.4,h-.1),around(2.35,3.1,h-.15),around(2.3,far,h-.2))
   palm.oval(skin,...around(2.3,far,h-.2),.8,.8,.8)
  }
  palm.line(skin,.92,around(3.4,-.5,y+1.4),around(2.9,-1.3,y+2.7),around(2.6,-2.1,y+3.1),around(2.5,-2.7,y+3.2))
  palm.oval(skin,...around(2.5,-2.7,y+3.2),.9,.9,.9)
  palm.finish()
 }
 const phase=girl?0:2.34
 let turn=0
 // f from 0 to 1 opens the jaw. The upper lip stays, so the mouth grows down
 // from it and gets narrower. It comes forward to stay in front of the chin.
 const {x:middle,y:seam,z:shut}=lips.position
 // A smile lifts the corners independently of the jaw opening.
 const lipShape=look.smile?lips.geometry.attributes.position:null,restLip=lipShape?.clone()
 let previousSmile=0
 function mouth(f){
  chin(f)
  lips.scale.set(1-.2*f,.1+.62*f,1)
  lips.position.set(middle,seam-.5*jawDrop*f,shut+.5*f*(2-f))
  if(lipShape){
   const smile=look.smile()/lips.scale.y
   if(Math.abs(smile-previousSmile)>.001){
    previousSmile=smile
    for(let i=0;i<lipShape.count;i++)lipShape.setY(i,restLip.getY(i)+.11*smile*restLip.getX(i)**2)
    lipShape.needsUpdate=true
   }
  }
 }
 // Lips have weight: they follow the voice in two soft steps and never jump.
 let lead=0,open=0,last=0
 function speak(goal){
  const now=performance.now()/1000,dt=Math.min(.05,now-last);last=now
  lead=T.MathUtils.damp(lead,T.MathUtils.clamp(goal,0,1),goal>lead?19:13,dt)
  open=T.MathUtils.damp(open,lead,22,dt)
  mouth(open<.004?0:open)
 }
 mouth(0)
 const blink=t=>{if(lids)lids.visible=(t+1.7*sin(t*.23)+root.position.x)%4.1<.13}
 function pose(t,talking,chat,dt,opening){
  if(seated.visible)return
  turn=T.MathUtils.damp(turn,chat?1:0,6,dt)
  root.rotation.y=(girl?.25:-.37)+turn*(girl?.61:1.04)
  head.rotation.x=.25-turn*(girl?.45:.61)+.035*sin(2*t+phase)+(talking?.02*sin(4.6*t)+.012*sin(7.1*t):0)
  head.rotation.y=.21*turn+.086*sin(t+phase)
  head.rotation.z=.045*sin(t*1.41+phase)
  speak(talking?opening??babble(t):0)
  blink(t)
 }

 // Closes the hands around a staff that stands 18 units ahead, or folds them.
 pose.hold=on=>{if(!holding)return;holding.visible=on;for(const a of arms)a.elbow.visible=!on}
 // on may be a number between 0 and 1.
 pose.lift=on=>{raised=+on;arms[0].elbow.quaternion.copy(arms[0].folded).slerp(lifted,raised)}
 // Leads the palms to points in the world, the right one first. null leaves
 // an arm alone. f from 0 to 1 blends it in, front says where the back of the
 // hand looks, so the palms are open upwards. Call it after walk() and lift().
 const to=new T.Vector3(),line=new T.Vector3(),pole=new T.Vector3(),upperTo=new T.Vector3(),turned=new T.Quaternion()
 let led=false
 pose.hands=(points,f=1,front=[0,-1,0])=>{
  if(!points){
   if(led)for(const a of arms){a.shoulder.quaternion.identity();a.elbow.quaternion.copy(a.folded)}
   led=false;return
  }
  led=true;bust.updateWorldMatrix(true,false)
  arms.forEach((a,i)=>{
   if(!points[i])return
   // Each hand may have a back of its own.
   const back=Array.isArray(front[0])?front[i]:front
   const {s,shoulder,elbow,folded}=a,U=elbow.position.length(),L=24.5
   to.copy(bust.worldToLocal(line.copy(points[i]))).sub(shoulder.position)
   const d=Math.min(to.length(),U+L-.4);line.copy(to).normalize()
   const along=(d*d+U*U-L*L)/(2*d)
   pole.set(s*.6,-.8,-.5);pole.addScaledVector(line,-pole.dot(line)).normalize()
   upperTo.copy(line).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,U*U-along*along)))
   shoulder.quaternion.setFromUnitVectors(pole.copy(elbow.position).normalize(),to.copy(upperTo).normalize())
   const hand=aimed(line.multiplyScalar(d).sub(upperTo).toArray(),back)
   hand.premultiply(turned.copy(shoulder.quaternion).invert())
   elbow.quaternion.copy(folded).slerp(hand,f)
   shoulder.quaternion.slerp(turned.identity(),1-f)
  })
 }
 // Eyes on a point in the world, f from 0 to 1. null gives them back.
 const seen=new T.Vector3();let watch=0
 pose.gaze=(point,f=1)=>{watch=point?f:0;if(point)seen.copy(point)}
 // Between the bent fingers, in metres of the frame.
 pose.grip=[-5.2,72.7,27].map(v=>v*root.scale.x)
 pose.speak=speak
 // Seated listeners breathe and follow whoever stands at the front.
 pose.listen=(t,turn)=>{
  head.rotation.set(.02*sin(1.3*t+root.position.x*7)-.05,turn+.05*sin(.7*t+root.position.x*4),.025*sin(.9*t+root.position.x*5))
  if(watch){
   bust.updateWorldMatrix(true,false);to.copy(bust.worldToLocal(line.copy(seen))).sub(neck.position);to.y-=12
   const {clamp,lerp}=T.MathUtils
   head.rotation.y=lerp(head.rotation.y,clamp(Math.atan2(to.x,to.z),-1,1),watch)
   head.rotation.x=lerp(head.rotation.x,clamp(Math.atan2(-to.y,Math.hypot(to.x,to.z)),-.6,.6),watch)
  }
  blink(t)
 }
 // Steps for a child whose frame is being moved, one turn of the phase for two
 // steps. The weight goes from one leg to the other: hips and trunk lean over
 // the standing leg, shoulders and arms turn against the legs, the head stays
 // level. The skirt sways late, since the whole lower body is one mesh.
 let upright=null
 // An apron over the breeches, a mesh in the same space as the legs. The knee
 // that goes ahead pushes the cloth before it and the bib leans with the trunk.
 let apron=null
 pose.apron=mesh=>{apron={mesh,rest:mesh.geometry.attributes.position.array.slice()}}
 const cloth=new T.Vector3(),held=new T.Vector3()
 function drape(stride,over,sway,dip){
  const {mesh,rest}=apron,p=mesh.geometry.attributes.position,{smoothstep}=T.MathUtils
  hips.updateMatrix()
  for(let i=0;i<p.count;i++){
   const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2],drop=Math.max(0,62-y),low=1-smoothstep(y,60,68)
   let push=0
   for(const s of [-1,1]){
    const up=Math.max(0,s*over),front=s*3.2*(1-smoothstep(y,36,66))+8.7+drop*sin(.35*s*stride)-up*3.5*sin(PI*Math.min(1,y/60))
    // Between the legs the cloth slants from one to the other.
    push=Math.max(push,(front-12.1*Math.min(1,.86+drop*.004))*smoothstep(x*s,-13,5))
    // Right over the leg it lies on the round of the knee, out to the side.
    const round=(x*s-8)/7.8;if(Math.abs(round)<1)push=Math.max(push,front-8.7+.9+8*Math.sqrt(1-round*round)-z)
   }
   cloth.set(x+sway*smoothstep(y,0,60),y-dip+.05*push,z+push*low)
   held.set(x,y-66,z).applyMatrix4(hips.matrix)
   cloth.lerp(held,1-low);p.setXYZ(i,cloth.x,cloth.y,cloth.z)
  }
  p.needsUpdate=true;mesh.geometry.computeVertexNormals()
 }
 pose.walk=(phase,amount)=>{
  const p=standing.geometry.attributes.position,{smoothstep}=T.MathUtils
  upright??=p.array.slice()
  // The foot on the ground travels evenly backwards.
  const stride=Math.asin(.94*sin(phase))/Math.asin(.94)*amount,over=cos(phase)*amount
  const dip=62*(1-cos(.35*stride)),sway=-2.3*over,late=cos(phase-.75)*amount
  for(let i=0;i<p.count;i++){
   const x=upright[3*i],y=upright[3*i+1],z=upright[3*i+2],high=smoothstep(y,0,60)
   if(girl&&i>=skirtFrom){
    const low=1-smoothstep(y,16,66),twist=.16*stride*low,c=cos(twist),s=sin(twist)
    // One leg pushes the cloth forward, the other one back.
    const push=Math.max(0,Math.max(-1,Math.min(1,x/5))*Math.sign(z)*stride)*Math.min(1,Math.abs(z)/9)*Math.sign(z)*6.5*low
    p.setXYZ(i,x*c+z*s+sway*high+1.7*late*low,y-dip+.05*x*over*(1-low),z*c-x*s+push)
    continue
   }
   const side=Math.max(-1,Math.min(1,x/(.5+4.5*smoothstep(y,44,62)))),swing=.35*side*stride,drop=Math.max(0,62-y),up=Math.max(0,side*over)
   const lift=up*7*Math.max(0,1-y/45),tip=y<12?.45*up*(1-y/12):0
   p.setXYZ(i,x+sway*high,y+lift+drop*(1-cos(swing))-dip+tip*(z<0?4:0)*.6,z+drop*sin(swing)-up*3.5*sin(PI*Math.min(1,y/60)))
  }
  p.needsUpdate=true
  hips.position.set(sway,66-dip,0)
  hips.rotation.set(.035*amount,.15*stride,.062*over)
  neck.rotation.set(-.02*amount,-.12*stride,-.045*over)
  if(apron)drape(stride,over,sway,dip)
  for(const [i,q] of plaits.entries())q.rotation.set(.1*amount*cos(2*phase-.6)-.03*amount,0,.09*late+(i?-.02:.02)*amount)
  const loose=holding?.visible?0:smoothstep(amount,.05,.6)
  for(const {s,shoulder,elbow,folded,down} of arms){
   const fore=-s*stride
   shoulder.rotation.set(-.29*fore*loose,0,s*.03*loose)
   elbow.quaternion.copy(folded);if(raised&&s<0)elbow.quaternion.slerp(lifted,raised)
   elbow.quaternion.slerp(down,loose)
   elbow.quaternion.premultiply(bend.setFromAxisAngle(across,-(.17+.17*Math.max(-.7,fore))*loose))
  }
 }
 pose.place=(parent,seat,row=2.93)=>{
  parent.add(root)
  standing.visible=!seat
  seated.visible=!!seat
  fold(!!seat)
  if(seat){
   root.position.set(seat,.385-.53*root.scale.y*100,row)
   root.rotation.y=Math.PI
   head.rotation.set(0,0,0)
   lead=open=0;mouth(0)
  }else root.position.set(girl?8.46:9.42,0,girl?21.5:21.56)
 }
 return pose
}
