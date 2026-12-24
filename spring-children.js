import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math
const cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89})
const linen=0xeeddbd,skin=0xe5a77f,rose=0xce8369,boot=0x513020
// Dimensions in centimetres. Batch details that share a joint.
function model(parent){
 const parts=[]
 function add(g,color){
  g.deleteAttribute('uv')
  const c=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g)
 }
 function oval(color,x,y,z,w,h,d,rz=0,rx=0,ry=0){
  add(new T.SphereGeometry(1,14,10).scale(w,h,d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z),color)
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
 return {oval,line,form,finish}
}

function portrait(head,girl,look){
 const {oval,line,form,finish}=model(head)
 const hair=look.hair||(girl?0x562e1a:0x98602d),light=look.light||(girl?0x78432a:0xba813e)
 form(skin,[[-10,.6,1,0,5],[-9.5,3.3,3.8,0,4],[-8,5.3,6,0,2.25],[-5,7.6,8.3,0,.65],
  [-2.4,8.65,9.25],[0,8.75,9.15],[2,8.9,9.7],[5,8.86,9.55],[8,7.8,8.2],[11,4,4],[12,0,0]])
 oval(skin,0,-1.7,9.13,1.08,2.25,1.04,0,-.26)
 oval(skin,0,-3,9.94,1.29,1.02,1.04)
 for(const s of [-1,1]){
  oval(skin,8.48*s,-1,0,1.28,2.28,1.48)
  oval(rose,9.24*s,-.91,.54,.56,1.48,.78)
  oval(skin,s*1.04,-3.39,9.34,.73,.56,.67)
  oval(0xffedd8,3.42*s,-.36,8.39,1.66,.84,.57,0,0,.4*s)
  oval(girl?0x50331e:0x455141,3.37*s,-.33,8.96,.68,.78,.26,0,0,.38*s)
  oval(0x281b15,3.37*s,-.29,9.11,.41,.53,.2)
  oval(0xfff9ea,3.37*s-.15,-.02,9.31,.14,.14,.08)
  line(0x583524,.14,[1.8*s,-.36,9.02],[3.32*s,.41,8.85],[5.16*s,-.2,7.49])
  line(hair,.29,[1.54*s,1.91,9.61],[3.94*s,2.4,8.86],[5.88*s,1.85,7.33])
 }
 line(0xb76754,.33,[-2.25,-5.48,8.47],[0,-5.86,8.95],[2.25,-5.48,8.47])
 line(0x913f33,.16,[-2.28,-5.42,8.53],[0,-5.74,9.24],[2.28,-5.42,8.53])
 oval(hair,0,3.4,-2.16,9.96,10.05,10.49)
 oval(hair,0,7.12,.1,9.53,6.45,10.14)
 for(const s of [-1,1]){
  for(let j=0;j<10;j++){
   const shift=girl?0:2.9
   line(j%3?hair:light,.55,[shift,10.4-j*.31,7.22+j*.25],
    [5.9*s,9.81-j*.48,6.62+j*.17],[8.95*s,5.1-j*.39,3-j*.17],[9*s,1.8-j*.35,-2.7])
  }
  if(girl){
   for(let j=0;j<10;j++){
    const x=s*(8.1+cos(j*PI)*.4+j*.29)
    oval(j%3?hair:light,x,-3-j*1.78,-4.7+j*.85,1.8,2.5,1.8,j%2?.61:-.61,-.41)
   }
   for(const k of [-1,1])oval(look.ribbon||0x99382c,s*10.8+k*1.4,-19.8,3.2,1.87,.93,.9,k*.44)
   oval(hair,s*10.8,-21.6,3.9,1.24,2.1,1.12)
  }else{
   for(let j=0;j<9;j++)oval(j%3?hair:light,s*(8.2-j*.83),-.38,-4-j*.65,1.67,4+.7*sin(j),1.68,s*.26)
  }
 }
 if(!girl){
  // Taper the fringe along the forehead, with a part above the right eye.
  for(let j=0;j<20;j++){
   const x=-8+j*.83,y=4.8+.65*sin(j*1.86)+1.4*cos(j*.44)
   const z=10.05-.069*x*x
   const dx=x<3?1.66:-.8
   form(j%5?hair:light,[[y,.04,.04,x,z-.45],[y+1,.62,.44,x+.27*dx,z],
    [y+2.6,1.19,.84,x+.64*dx,z-.16],[y+4,1.28,.88,x+dx,z-1],[11.3,.12,.1,x*.57,6]])
  }
 }
 finish()
 const mouth=model(head)
 mouth.oval(0x572c26,0,0,0,1.9,1,.46)
 const lips=mouth.finish()
 lips.position.set(0,-5.86,8.97)
 return lips
}

// Jeník in both chapters. Red hair, so that nobody takes him for young Šebestián.
export const jenikLook={hair:0xa84a18,light:0xcf7030,trousers:0x4a3d30}

export function child(scene,girl,look={}){
 const root=new T.Group(),head=new T.Group()
 root.add(head);scene.add(root)
 root.position.set(girl?8.46:9.42,0,girl?21.5:21.56)
 root.scale.setScalar(look.scale||(girl?.01:.009))
 head.position.set(0,113,1.9)
 if(!girl)head.scale.setScalar(1.055)
 const lips=portrait(head,girl,look)
 const legs=model(root)
 const {oval,form}=legs
 const vest=look.vest||(girl?0x873832:0x38504a),pants=look.trousers||0x684d36,skirt=look.skirt||0x374f47
 for(const s of [-1,1]){
  const x=s*(girl?6:8),z=s*(girl?1.8:3.2)
  oval(0x36231a,x,1,z+2,4.35,1.12,8.8,0,0,s*.14)
  oval(boot,x,3.2,z+2,4.21,3.04,8.61,0,0,s*.14)
  form(boot,[[3,4,4.6,x,z],[8,3.8,4.2,x,z],[9,3.92,4.25,x,z]])
  form(girl?linen:0x9d8b67,[[7,3.32,3.6,x,z],[13,3.4,3.7,x,z],[22,4.45,4.6,x,z],[32,4,4,x,z]])
  if(!girl){
   form(pants,[[27,4.5,5,x,z],[28,5.6,6,x,z],[34,5.9,6.4,x,z+1],[36,5.6,5.9,x,z+1],
    [42,6.6,6.8,x,z],[55,7.5,8,s*7,0],[69,6.6,8,s*6.4,0]],.025)
   form(boot,[[27,5,5.4,x,z],[30,5.5,6.1,x,z]])
  }
 }
 if(girl){
  form(skirt,[[14,23,20],[18,23,20],[46,18,16],[63,14,12],[70,11,9]],.044)
  form(0xb69560,[[17,23.36,20.36],[18,23.36,20.36]],.044)
  form(0xe4cfa7,[[21,23.5,20.6],[45,19.5,17.1],[63,15,13],[70,11.8,10]],.036,.76)
  for(const y of [23,24.4]){
   form(0xad8150,[[y,23.4,20.56],[y+.54,23.32,20.48]],.036,.76)
  }
 }
 const standing=legs.finish()
 const lap=model(root)
 for(const s of [-1,1]){
  lap.oval(girl?skirt:pants,s*7,60,8,7.6,7,16)
  lap.oval(girl?linen:pants,s*7,44,21,4.7,17,5)
  lap.oval(boot,s*7,28,24,4.2,3.8,8)
 }
 const seated=lap.finish()
 seated.visible=false
 const upper=model(root)
 const {line}=upper
 let hanging=null
 upper.form(vest,[[girl?66:60,14.4,11.6],[71,12.4,9.9],[83,14.5,10.4],[93,14.8,10],[97,11,8],[98,5,5]],.012)
 upper.form(skin,[[94,5,5],[101,4.6,4.7,0,1],[108,5,5,0,1.5]])
 upper.form(linen,[[94,9,10],[97,10,9],[100,5,6,0,1]])
 upper.form(girl?0xc2a57a:boot,[[66,14,11.48],[70,13.2,10.61]])
 for(let j=0;j<5;j++)upper.oval(0xb79759,0,73+j*4.52,10.14,.65,.65,.52)
 // Someone who holds a staff has a second pair of arms closed around it.
 const pairs=look.staff&&[new T.Group(),new T.Group()]
 pairs&&root.add(...pairs)
 for(const s of [-1,1]){
  line(girl?0xd4b177:0x243b36,.38,[s*1.2,71,10.14],[s*1.2,85,10.57],[s*2,93,10],[s*9,97,5.4])
  const bent=girl||s===-1
  const elbow=s*(girl?17:18)
  upper.form(linen,[[74,4.6,4.7,elbow,2],[77,5.1,5.2,elbow,2],[79,5.8,6,elbow,1],
   [86,6.4,6.6,s*16,0],[92,6.1,6.4,s*14,0],[95,4.1,4.4,s*13,0],[96,0,0,s*12,0]],.037)
  for(const holding of pairs?[0,1]:[0]){
  const hand=holding?[s*2.7,s>0?72:64,18]:bent?[s*3,girl?64:72,15]:[17,50,5]
  const [x,y,z]=hand
  const wrist=holding?[x+s*2.6,y-.6,z-3.4]:bent?[x+s*4,y+1,z-1]:[18,55,5]
  const a=new T.Vector3(elbow,76,2),b=new T.Vector3(...wrist)
  // A hanging arm turns at the elbow, so it can rest on the knee when seated.
  const joint=pairs?pairs[holding]:bent?root:new T.Group()
  if(!bent){joint.position.copy(a);root.add(joint);hanging=joint}
  const forearm=new T.Group()
  joint.add(forearm)
  if(bent)forearm.position.copy(a)
  const holder=bent?root:new T.Group()
  if(!bent){holder.position.copy(a).negate();joint.add(holder)}
  const palm=pairs?model(pairs[holding]):bent?upper:model(holder)
  const axis=b.sub(a),len=axis.length()
  forearm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
  const arm=model(forearm)
  arm.form(linen,[[-2,2,2],[0,4.6,4.6],[4,5.3,5.3],[len-4,3.8,3.8],[len-3,4.1,4.1],[len,3.76,3.76],[len+.16,0,0]],.026)
  arm.form(girl?0xb75c44:0xc2ab85,[[len-2,4.3,4.3],[len-1.4,4.24,4.24]])
  arm.finish()
  palm.oval(skin,...wrist,2.25,2.72,2.26)
  if(holding){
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
   continue
  }
  palm.oval(skin,x,y,z,bent?4.6:2.5,bent?2.45:5,2.6,bent?s*.25:0)
  for(let i=0;i<4;i++){
   if(bent)palm.oval(skin,x-s*2.7,y-.2-i*.57,z+1.6-i*.91,2.98,.78,.73,s*.26)
   else palm.oval(skin,x+i*.85-1.36,y-3.68,z+.66, .72,2.96-.3*Math.abs(i-1),.98,-.12)
  }
  palm.oval(skin,x+s*.84,y+(bent?1.63:-.8),z+1.88,1.13,2.55,1.04,s*.86)
  if(!bent||pairs)palm.finish()
  }
 }
 pairs&&(pairs[1].visible=false)
 upper.finish()
 const phase=girl?0:2.34
 let turn=0
 function pose(t,talking,chat,dt,opening){
  if(seated.visible)return
  turn=T.MathUtils.damp(turn,chat?1:0,6,dt)
  root.rotation.y=(girl?.25:-.37)+turn*(girl?.61:1.04)
  head.rotation.x=.25-turn*(girl?.45:.61)+.035*sin(2*t+phase)+(talking?.032*sin(8*t):0)
  head.rotation.y=.21*turn+.086*sin(t+phase)
  head.rotation.z=.045*sin(t*1.41+phase)
  lips.scale.y=talking?.1+.76*(opening??Math.abs(sin(12*t))):.1
 }

 // Closes the hands around a staff that stands 18 units ahead, or folds them.
 pose.hold=on=>{if(pairs){pairs[0].visible=!on;pairs[1].visible=on}}
 pose.speak=opening=>{lips.scale.y=.1+.76*opening}
 // Seated listeners breathe and follow whoever stands at the front.
 pose.listen=(t,turn)=>{
  head.rotation.set(.02*sin(1.3*t+root.position.x*7)-.05,turn+.05*sin(.7*t+root.position.x*4),.025*sin(.9*t+root.position.x*5))
 }
 // Steps for a child whose frame is being moved. The legs swing from the hip
 // and the skirt follows them, since the whole lower body is one mesh.
 let upright=null
 pose.walk=(phase,amount)=>{
  const p=standing.geometry.attributes.position
  upright??=p.array.slice()
  for(let i=0;i<p.count;i++){
   const x=upright[3*i],y=upright[3*i+1],z=upright[3*i+2]
   if(y>62)continue
   const side=Math.max(-1,Math.min(1,x/5)),swing=side*amount*sin(phase),drop=62-y
   const lift=Math.max(0,side*cos(phase))*amount*9*Math.max(0,1-y/40)
   p.setXYZ(i,x,y+lift+drop*(1-cos(swing*.5)),z+drop*sin(swing*.5))
  }
  p.needsUpdate=true
 }
 pose.place=(parent,seat,row=2.93)=>{
  parent.add(root)
  standing.visible=!seat
  seated.visible=!!seat
  hanging?.rotation.set(seat?-1.38:0,seat?-.25:0,0)
  if(seat){
   root.position.set(seat,.385-.53*root.scale.y*100,row)
   root.rotation.y=Math.PI
   head.rotation.set(0,0,0)
   lips.scale.y=.1
  }else root.position.set(girl?8.46:9.42,0,girl?21.5:21.56)
 }
 return pose
}
