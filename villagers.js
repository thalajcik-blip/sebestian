import {doorstepSeat} from './bench.js?seat'
import {beard} from './beard.js'
import {sweeping} from './sweeping.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tailored,lips} from './village-cloth.js'
const {sin,cos,PI}=Math
const {smoothstep,clamp}=T.MathUtils
// Small block-printed rosettes for the scarf and apron.
function print(base,apron=false){
 const tile=document.createElement('canvas')
 tile.width=128;tile.height=apron?1024:128
 const ctx=tile.getContext('2d')
 ctx.fillStyle=base;ctx.fillRect(0,0,128,tile.height)
 ctx.fillStyle='#edcd97'
 // The first UV row follows the hem on both standing and seated skirts.
 if(apron){
  for(const [y,h] of [[12,3],[20,6],[82,3],[91,2]])ctx.fillRect(0,y,128,h)
  for(const x of [0,32,64,96,128]){
   ctx.save();ctx.translate(x,54);ctx.rotate(PI/4)
   ctx.fillRect(-8,-8,16,16);ctx.fillStyle=base;ctx.fillRect(-4,-4,8,8);ctx.restore()
  }
 }
 for(let y=apron?96:0;y<tile.height-32;y+=128)for(const c of [32,96]){
  ctx.save();ctx.translate(c,y+c)
  for(let i=0;i<5;i++){
   ctx.rotate(PI*.4)
   ctx.beginPath();ctx.ellipse(0,9,2,5,0,0,2*PI);ctx.fill()
  }
  ctx.restore()
 }
 const tex=new T.CanvasTexture(tile)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.colorSpace=T.SRGBColorSpace
 tex.repeat.set(6,7)
 return tex
}

const gaussian=x=>Math.exp(-x*x)

// The neighbor's relaxed hand hangs from the elbow. Use a single continuous
// surface from the cuff over the wrist, with tapering curved finger paths.
function fineHands(part,s,mesh,oval,gripping,jointed){
 const arm=part('forearm'+s),elbow=arm.parent
 arm.visible=part('hand'+s).visible=false
 const skin=0xecc0a8
 function limb(profile){
  const center=new T.CatmullRomCurve3(profile.map(([x,y,z])=>new T.Vector3(x*s,y,z)))
  const size=new T.CatmullRomCurve3(profile.map(([,,,a,b])=>new T.Vector3(a,b,0)))
  const g=new T.PlaneGeometry(1,1,24,48),p=g.attributes.position
  for(let j=0;j<=48;j++){
   const t=j/48,c=center.getPoint(t),r=size.getPoint(t)
   const tangent=center.getTangent(t)
   const forward=new T.Vector3(1,0,0).cross(tangent).normalize()
   const out=tangent.clone().cross(forward)
   for(let i=0;i<=24;i++){
    const a=2*PI*i/24
    const v=c.clone().addScaledVector(out,r.x*cos(a)).addScaledVector(forward,r.y*sin(a))
    p.setXYZ(j*25+i,v.x,v.y,v.z)
   }
  }
  g.computeVertexNormals()
  mesh(elbow,g,skin)
 }
 const profile=[[0,.032,0,.056,.055],[.001,-.04,.002,.058,.056],[.006,-.12,.017,.051,.05],
  [.009,-.205,.038,.036,.038],[.01,-.274,.053,.025,.031],[.009,-.295,.058,.024,.032],
  [.007,-.324,.065,.025,.04],[.003,-.355,.067,.022,.04],[.001,-.371,.066,.016,.035],[0,-.377,.065,.006,.029]]
 // A bending wrist needs a round end instead of an open cuff.
 limb(jointed?[...profile.slice(0,5),[.0095,-.292,.0575,.0235,.03],[.009,-.308,.061,.017,.022],[.009,-.316,.063,.002,.002]]:gripping?profile.slice(0,7):profile)
 if(gripping)return
 for(let j=0;j<4;j++){
  const z=.094-j*.0187,h=[.074,.08,.075,.062][j],r=.0091-.00034*j
  const path=[[.004,-.354,z,r,r],[.002,-.37,z,r*1.03,r],[-.001,-.37-.39*h,z,r*.9,r*.91],
   [-.002,-.37-.48*h,z,r*.92,r*.92],[-.009,-.37-.76*h,z,r*.78,r*.78],
   [-.017,-.37-h+.005,z,r*.69,r*.68],[-.02,-.37-h,z,.001,.001]]
  limb(path)
  oval(elbow,0xf5cbb9,-s*.008,-.37-h+.009,z,.0013,.006,.0044).rotation.z=-s*.51
 }
 limb([[.002,-.304,.083,.012,.013],[-.002,-.327,.098,.014,.014],[-.012,-.345,.109,.012,.012],
  [-.019,-.362,.114,.01,.01],[-.025,-.376,.115,.0088,.009],[-.027,-.382,.115,.002,.002]])
}
const browTones=[0x39251c,0x573724].map(hex=>new T.Color(hex))
const brownIris=new T.Color(0x56372a)
export function soften(face,lining,sister){
 const g=face.geometry
 g.setIndex(new T.BufferAttribute(g.index.array.slice(0,face.userData.bareFaceIndices),1))
 lining.geometry=lining.geometry.clone()
 const skin=new T.Color(sister?0xf0c5ae:0xeebea2)
 for(const shape of [g,lining.geometry]){
  const {position:p,color:c}=shape.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.abs(x)
   const blend=smoothstep(z,-.02,.06)
   if(!blend)continue
   const smile=Math.min(1,u/.028)**2*gaussian((y-1.6)/.022)*gaussian((u-.021)/.029)
   // Shape the lips and their inner surface together so speech stays sealed.
   const mouth=gaussian((y-1.602)/.018)*gaussian(u/.035)
   const chin=1-smoothstep(y,1.534,1.59)
   const lower=gaussian((y-1.605)/.052)*smoothstep(u,.025,.066)
   const bridge=gaussian(u/.015)*gaussian((y-1.655)/.035)
   const tip=gaussian(u/.022)*gaussian((y-1.638)/.014)
   const eye=gaussian((u-.035)/.022)*gaussian((y-1.675)/.011)
   p.setY(i,y+(sister?.005:.009)*smile+blend*((sister?.002:.015)*chin+
    (sister?-.003:.001)*mouth+(sister?-.0035:.0015)*tip+
    (sister?.15:-.04)*eye*(y-1.675)))
   p.setX(i,x*(1+blend*((sister?-.084:.045)*lower+(sister?-.047:.087)*mouth)))
   if(shape!==g)continue
   // Round the jaw and lift the cheek pads, softening the brow ridge.
   const cheek=gaussian((u-.047)/.026)*gaussian((y-1.644)/.023)
   const nose=gaussian(u/.021)*gaussian((y-1.648)/.028)
   const brow=gaussian((y-1.697)/.012)*gaussian((u-.036)/.032)
   const jaw=gaussian((y-1.578)/.026)
   p.setX(i,p.getX(i)*(1+blend*((sister?.016:.055)*jaw-(sister?.12:.04)*nose)))
   p.setZ(i,z+blend*((sister?.002:.006)*cheek-.005*nose-.0025*brow-
    (sister?.004:.01)*jaw+(sister?.006:-.002)*bridge+(sister?.002:-.002)*tip))
   if(sister&&eye>.35&&i>=face.userData.skinVertices&&
    Math.abs(c.getY(i)/c.getX(i)-brownIris.g/brownIris.r)<.0001){
    c.setXYZ(i,.053,.094,.084)
   }
   if(y>1.67&&y<1.72&&browTones.some(tone=>Math.abs(c.getY(i)/c.getX(i)-tone.g/tone.r)<.0001)){
    const arch=sister?.006*gaussian((u-.043)/.019):.0025*sin(u*58)
    p.setY(i,(sister?1.697:1.695)+(y-1.696)*(sister?.46:.62)+arch)
    if(sister)c.setXYZ(i,.18,.132,.099)
    else c.setXYZ(i,.12,.072,.044)
   }
   // The underlying skin still has baked-in beard shadow. Restore only
   // the skin pigment, leaving the modeled lips and nostrils intact.
   if(i<face.userData.skinVertices){
    const flush=(sister?.095:.18)*cheek+.08*nose
    const k=.99+.008*sin(i*153+y*1243)+.008*sin(240*x+sin(y*433))
    const tint=smoothstep(z,-.02,.035)
    c.setXYZ(i,T.MathUtils.lerp(c.getX(i),skin.r*k,tint),T.MathUtils.lerp(c.getY(i),skin.g*k*(1-flush),tint),T.MathUtils.lerp(c.getZ(i),skin.b*k*(1-.64*flush),tint))
   }
  }
  shape.computeVertexNormals()
 }
}


// A few tapering locks tucked under the scarf, just forward of each ear.
function templeLocks(head,mesh){
 const points=[],colors=[],indices=[]
 const tones=[0x766251,0x998473,0xb3a291,0x806956,0x998978].map(c=>new T.Color(c))
 for(const s of [-1,1])for(let i=0;i<15;i++){
  const u=i/14,phase=2.3*i+s
  const base=points.length/3
  const length=.074+.012*sin(PI*u)+.005*cos(phase)
  for(let j=0;j<=16;j++){
   const t=j/16
   const x=s*(.086-.014*t+.005*sin(PI*t)+.002*cos(phase))
   const y=.178-length*t
   const z=.037+.032*u-.022*t-.01*sin(PI*t)+.003*sin(8*t+phase)
   const r=(.0023+.0007*cos(phase))*(1-smoothstep(t,.38,1))
   for(let k=0;k<5;k++){
    const a=2*PI*k/5
    points.push(x+r*cos(a),y,z+r*sin(a))
    colors.push(...tones[i%tones.length].toArray())
    if(j){
     const n=base+j*5+k,m=base+j*5+(k+1)%5
     indices.push(n-5,m-5,n,n,m-5,m)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 mesh(head,g,0xffffff).material.vertexColors=true
}

// Wrap cloth from the hairline over the crown. The lower edge runs
// behind the ears and the folds converge on a knot at the nape.
function kerchief(head,mesh,oval,cord,sister,look){
 const fabric=print(look.scarf||(sister?'#425d75':'#a13134'))
 fabric.repeat.set(7,3)
 function wrap(hair){
  const g=new T.PlaneGeometry(1,1,192,42),p=g.attributes.position
  const colors=[]
  for(let j=0;j<=42;j++)for(let i=0;i<=192;i++){
   const a=2*PI*i/192-PI,t=j/42,f=cos(a),back=(1-f)*.5
   const center=gaussian(a/.42)
   const rim=1.064+1.48*back-.21*sin(a)**2-.038*center+(hair?.115+.015*gaussian(a/.09):0)
   const phi=rim*(1-t)
   const fold=.004*sin(47*t+3*f+.8*sin(9*a))*(1-t)**3+.0018*cos(9*a+3*t)*sin(phi)
   const hem=.003*gaussian((t-.03)/.016)
   const extra=hair?-.006+.0009*cos(91*a+15*t):fold+hem
   const radius=.10+extra+.014*back
   const x=radius*sin(phi)*sin(a)
   const y=.141+(.15+extra)*cos(phi)
   const z=(.139+extra+.029*back)*sin(phi)*f-.012*back+.005*center*gaussian(t/.18)
   if(hair){
    const strand=.87+.17*cos(79*a+44*t)+.09*sin(193*a+35*t)+.2*center
    colors.push(strand,strand*.96,strand*.96)
   }
   p.setXYZ(j*193+i,x,y,z)
  }
  g.computeVertexNormals()
  if(hair)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const piece=mesh(head,g,hair?look.hair||0x95816e:0xffffff,hair?null:fabric)
  piece.material.vertexColors=hair
  return piece
 }
 wrap(true);wrap(false)
 if(sister)templeLocks(head,mesh)
 for(const s of [-1,1]){
  const tail=new T.PlaneGeometry(1,1,12,24),p=tail.attributes.position
  for(let j=0;j<=24;j++)for(let i=0;i<=12;i++){
   const u=i/6-1,t=j/24
   const w=.018+.024*sin(t*PI)
   p.setXYZ(j*13+i,s*(.009+.064*t)+u*w,.046-t*(s>0?.19:.16)+s*u*.033*t*t,
    -.13-.051*t+.011*cos(5*u+6*t)+.014*sin(PI*t))
  }
  tail.computeVertexNormals()
  const pattern=fabric.clone();pattern.repeat.set(1,2)
  mesh(head,tail,0xffffff,pattern)
  const loop=oval(head,0xffffff,.025*s,.045,-.129,.034,.027,.039)
  loop.rotation.z=s*.51
  loop.material.map=pattern
 }
 const knot=oval(head,look.knot||(sister?0x374865:0x921d26),0,.043,-.152,.02,.031,.023)
 knot.rotation.z=-.29
 for(const y of [.034,.05])cord(head,look.knot||(sister?0x253951:0x7d2229),.002,[[-.017,y+.009,-.162],[0,y,-.176],[.017,y-.006,-.165]])
}

// The right hand rests on the crook. Leave the left free for the gate.
function walkingStick(root,body,{shoulder,elbow},mesh,oval,cord){
 const cane=new T.Group(),V=T.Vector3
 cane.name='Bakulka'
 root.add(cane)
 const wood=0x87512c,skin=0xecc0a8
 const shaft=mesh(cane,new T.CylinderGeometry(.018,.014,.85,14),wood)
 shaft.position.y=.445
 for(const [y,r,h,color] of [[.023,.015,.046,0x453526],[.05,.015,.008,0xb28b52],
  [.822,.019,.008,0x57321c],[.835,.019,.006,0xc09857]]){
  mesh(cane,new T.CylinderGeometry(r,r,h,14),color).position.y=y
 }
 cord(cane,wood,.018,[[0,.867,0],[0,.91,-.007],[0,.937,-.034],
  [0,.943,-.085],[0,.928,-.131],[0,.897,-.144],[0,.878,-.134]])
 oval(cane,wood,0,.878,-.134,.018,.018,.018)
 oval(cane,skin,0,.97,-.072,.038,.023,.052)
 for(let i=0;i<4;i++){
  const z=-.04-.019*i
  cord(cane,skin,.0105,[[-.016,.981,z],[-.033,.965,z],[-.031,.941,z],[-.013,.928,z]])
  oval(cane,skin,-.013,.928,z,.011,.01,.01)
 }
 cord(cane,skin,.013,[[.016,.973,-.098],[.034,.96,-.074],[.027,.937,-.052]])
 // Solve the two arm segments in torso space from the planted stick.
 const upper=elbow.position.clone(),lower=new V(-.009,-.315,.06)
 const a=upper.length(),b=lower.length()
 upper.normalize();lower.normalize()
 const up=new V(0,1,0),axis=new V(),target=new V(),joint=new V(),inverse=new T.Quaternion()
 return (turn=0,approach=0,walk=0)=>{
  // Advance the tip in six short swings, holding it still between steps.
  const cycle=walk*6,f=cycle%1,swing=smoothstep(f,.18,.82)
  const advance=(swing-f)*2.05/6
  const lift=.065*sin(PI*turn)+.05*sin(PI*approach)+.061*sin(PI*swing)
  const tip=.46+advance-.12*approach*(1-smoothstep(walk,0,.12))
  cane.position.set(-.39,(lift-root.position.y)/root.scale.y,tip)
  axis.set(.064,.94,.46-tip+.035*sin(PI*swing)).normalize()
  cane.quaternion.setFromUnitVectors(up,axis)
  target.set(0,.977,-.109).applyQuaternion(cane.quaternion).add(cane.position)
  target.sub(body.position).applyQuaternion(inverse.copy(body.quaternion).invert()).sub(shoulder.position)
  const d=target.length(),along=(a*a-b*b+d*d)/(2*d)
  axis.copy(target).normalize()
  joint.set(-.46,-1,-.38)
  joint.addScaledVector(axis,-joint.dot(axis)).normalize()
   .multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along)
  shoulder.quaternion.setFromUnitVectors(upper,axis.copy(joint).normalize())
  target.sub(joint).applyQuaternion(inverse.copy(shoulder.quaternion).invert())
  elbow.quaternion.setFromUnitVectors(lower,target.normalize())
 }
}

// An optional seat gives the bench height, the direction it faces and the
// clothes of a guest. Without it everyone keeps the look from the farewell.
// With a table both hands lie on its top and Marianna puts her stick aside.
// Its value is 1, or more for someone shorter who has to reach higher.
// With wrists set the forearms end there and the caller adds the hands.
// With standing set the villager keeps the legs straight and stands at x, z.
export function villager(scene,template,x,woman,sister=false,seat=null){
 // Share the articulated base and mouth morphs, but keep independent poses.
 const root=template.clone()
 const look=seat?.look||{}
 let table=seat?.table||0
 const stick=sister&&!table,seated=seat&&!seat.standing
 root.name=look.name||(sister?'Marianna':woman?'Sousedka':'Soused')
 let yaw=seat?.yaw??(sister?PI/2:0)
 root.position.set(x,sister?0:.256,sister?8.91:-16.24)
 root.rotation.y=yaw
 root.scale.set(woman?.86:1.04,woman?.9:.96,woman?.96:1.05)
 // A bigger or smaller man than the others.
 if(look.size)root.scale.set(...look.size)
 const part=name=>root.getObjectByName(name)
 const body=part('shirt').parent,face=part('head'),head=face.parent
 const lining=face.children[0]
 part('braces').visible=false
 scene.add(root)
 function mesh(parent,g,color,map=null){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,map,roughness:.92,side:T.DoubleSide}))
  m.receiveShadow=m.castShadow=true
  parent.add(m)
  return m
 }
 function oval(parent,c,x,y,z,w,h,d){
  const m=mesh(parent,new T.SphereGeometry(1,24,16),c)
  m.position.set(x,y,z);m.scale.set(w,h,d)
  return m
 }
 function cord(parent,color,r,points){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,5),color)
 }
 // A waistcoat follows a smooth line through its rows and has a stitched,
 // slightly raised border along both fronts, the armholes and the hem.
 function waistcoat(rows,color,gap){
  const n=80,m=44,path=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new T.Vector3(w,y,d))),open=new T.CatmullRomCurve3(rows.map(r=>new T.Vector3(r[3]??gap,0,0)))
  const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position,c=new T.Vector3(),edges=[[],[]],hem=[]
  for(let j=0;j<=m;j++){
   path.getPoint(j/m,c);const o=open.getPoint(j/m).x
   for(let i=0;i<=n;i++){
    const a=o+(2*PI-2*o)*i/n
    p.setXYZ(j*(n+1)+i,c.x*sin(a),c.y,c.z*cos(a))
    if(i===0||i===n)edges[i?1:0].push(new T.Vector3(c.x*sin(a),c.y,c.z*cos(a)))
    if(!j&&i%4===0)hem.push(new T.Vector3(c.x*sin(a),c.y,c.z*cos(a)))
   }
  }
  // Rows run upwards here, so turn the sheet to face away from the body. The
  // shadow bias follows the normal and would stripe a cloth facing inwards.
  g.setIndex([...g.index.array].reverse());g.computeVertexNormals()
  const parts=[g,...[...edges,hem].map(line=>new T.TubeGeometry(new T.CatmullRomCurve3(line),line===hem?60:44,.0032,5))]
  parts.forEach((q,k)=>q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(k?.62:1),3)))
  const vest=mesh(body,mergeGeometries(parts),color)
  vest.material.vertexColors=true;tailored(vest.material,'vest',true)
  // Its first (n+1) x (m+1) points are the cloth, for a border along the edge.
  vest.name='vest';vest.userData.grid={n,m}
 }
 // Clothes are built in the same local coordinates as the moving joint.
 function cloth(parent,rows,color,gap=0,fold=0,map=null){
  const g=new T.PlaneGeometry(1,1,80,rows.length-1)
  const p=g.attributes.position
  rows.forEach(([y,w,d,opening=gap],j)=>{
   for(let i=0;i<=80;i++){
    const a=opening+(2*PI-2*opening)*i/80
    const k=1+fold*(1-j/rows.length)*cos(a*22+.3*j)
    p.setXYZ(j*81+i,w*sin(a)*k,y,d*cos(a)*k)
   }
  })
  g.computeVertexNormals()
  return mesh(parent,g,color,map)
 }
 const vest=look.vest||(sister?0x793c35:woman?0x253961:0x363b30)
 const cut=woman?.048:.28
 // A man may go without one, in his shirt.
 if(look.vest!==false)waistcoat([[-.04,.207,.148],[.067,.224,.16],[.162,.202,.152],[.29,.21,.17],[.37,.218,.173,woman?.32:.27],[.447,.20,.153,.53],[.498,.18,.114,.63],[.534,.106,.086,.64]],vest,cut)
 const arms=[-1,1].map(s=>{
  const shoulder=part('sleeve'+s).parent,elbow=part('forearm'+s).parent
  if(woman)fineHands(part,s,mesh,oval,seat?.wrists||(sister?stick&&s===-1:!seat),seat?.wrists)
  else{
   part('forearm'+s).visible=false
   const sleeve=mesh(elbow,new T.CylinderGeometry(.079,.045,.32,24),0xebe0c6)
   sleeve.position.set(.007*s,-.145,.03);sleeve.rotation.x=-.19
   tailored(sleeve.material,'forearm')
  }
  return {s,shoulder,elbow}
 })
 const hair=part('hair')
 hair.material=new T.MeshStandardMaterial({color:woman?0x675449:look.hair||0x998e7c,roughness:1})
 face.geometry=face.geometry.clone()
 if(!woman)lips(face.geometry,.54)
 const {position:p,color:c}=face.geometry.attributes
 let locks=null
 // Brows a shade darker than the hair.
 const tone=look.hair?new T.Color(look.hair).multiplyScalar(.55).toArray():[.16,.105,.076]
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),u=Math.abs(p.getX(i)),z=p.getZ(i)
  if(z<.005)continue
  const brow=y>1.683&&y<1.712&&c.getX(i)<.18&&z>.068
  if(brow&&!woman)c.setXYZ(i,...tone)
  if(y>1.71&&y<1.746&&z>.087){
   const f=.5+.5*cos((y+.002*cos(u*120))*595)
   const k=1-.10*f**6
   c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)
  }
  const cheek=Math.exp(-(((y-1.636)/.04)**2)) * smoothstep(u,.02,.055)
  p.setX(i,p.getX(i)*(1+cheek*(woman?.078:.08)*smoothstep(z,.005,.06)))
 }
 if(woman){
  part('cap').visible=false
  hair.visible=false
  soften(face,lining,look.young??sister)
  // A townswoman brings her own cap and jacket.
  if(look.kerchief!==false)kerchief(head,mesh,oval,cord,sister,look)
  if(look.laces!==false)for(const s of [-1,1]){
   cord(body,0xb55b42,.003,[[s*.027,.06,.16],[s*.027,.26,.171],[s*.04,.35,.174],[s*.101,.423,.141],[s*.118,.487,.096]])
   for(let j=0;j<6;j++){
    const h=.092+j*.04,d=.158+.014*j/5
    cord(body,0xc49b64,.003,[[s*.022,h,d],[0,h-.014,d+.005],[-s*.022,h,d]])
   }
  }
  const apron=print(look.apron||(sister?'#586450':'#35516e'),true)
  apron.repeat.set(7,1);apron.wrapT=T.ClampToEdgeWrapping
  if(seated){
   const floor=.76-seat.height/root.scale.y
   root.position.set(x,-floor*root.scale.y,seat.z)
   for(const s of [-1,1]){
    part('leg'+s).visible=false
    const boot=part('boot'+s).parent
    boot.position.y+=floor
    boot.position.z+=.39
    oval(root,0x443630,.133*s,.54,.39,.078,.21,.08)
   }
   // The hem hangs from the knees. Sweep the upper rings back across
   // the lap to the belt, keeping the printed apron just above the skirt.
   const rows=[[.365,.355,.195,.407],[.46,.344,.191,.399],[.66,.319,.181,.38],
    [.76,.30,.183,.35],[.846,.286,.275,.232],[.929,.267,.314,.154],
    [.965,.253,.254,.082],[1.006,.232,.191,.015],[1.04,.214,.164,0]]
   for(const front of [false,true]){
    const g=new T.PlaneGeometry(1,1,80,rows.length-1)
    rows.forEach(([y,w,d,z],j)=>{
     for(let i=0;i<=80;i++){
      const a=front?(i/40-1)*1.24:i*PI/40
      const k=1+.033*(1-j/8)*cos(18*a+.19*j)+(front?.026:0)
      const hem=front?.086*(1-smoothstep(j,0,3))+.006:0
      g.attributes.position.setXYZ(j*81+i,w*k*sin(a),y+hem,z+d*k*cos(a))
     }
    })
    g.computeVertexNormals()
    mesh(root,g,front?0xffffff:look.skirt||0x26232a,front?apron:null)
   }
  }else{
   cloth(root,[[.18,.37,.31],[.32,.366,.30],[.66,.301,.255],[.86,.267,.218],[.993,.221,.173],[1.04,.214,.164]],look.skirt||0x26232a,0,.045)
   cloth(root,[[.272,.39,.33],[.4,.375,.327],[.69,.325,.28],[.92,.259,.212],[1.046,.23,.181]],0xffffff,2.1,.033,apron).rotation.y=PI
  }
  cloth(root,[[1.015,.232,.182],sister?[1.057,.219,.164]:[1.057,.23,.18]],look.belt||(sister?0x394638:0x2d4664))
 }else{
  if(look.vest!==false)for(let j=0;j<5;j++)oval(body,0xb38c58,-.071,.025+j*.071,.148+.003*j,.009,.009,.005)
  if(look.shaven)soften(face,lining,false)
  // A shaven man may still wear a moustache or whiskers.
  if(!look.shaven||look.whiskers)locks=beard(face,head,{color:look.beard||0xb8ae9a,hair:look.hair||0x998e7c,seed:x,...look.whiskers})
 }
 // Both ways to use the shared legs: upright, or folded over a seat. Returns
 // a switch between the two.
 function folding(){
  const floor=.76-doorstepSeat.height/root.scale.y
  // Follow the folded trouser leg from the seat over the knee to the boot.
  const parts=[-1,1].map(s=>{
   const boot=part('boot'+s).parent,up=boot.position.clone()
   const rows=[
    [.096,.884,-.12,.025,.034,0],[.103,.88,-.062,.108,.12,0],
    [.109,.88,.04,.113,.124,0],[.126,.878,.16,.11,.118,0],
    [.147,.87,.265,.103,.105,.05],[.158,.851,.34,.101,.1,.36],
    [.165,.815,.386,.097,.097,.92],[.171,.755,.398,.09,.092,1.48],
    [.174,.68,.397,.085,.087,1.57],[.177,.595,.39,.082,.086,1.57],
    [.18,.546,.38,.091,.092,1.57],[.18,.508,.38,.078,.079,1.57]]
   const g=new T.PlaneGeometry(1,1,32,rows.length-1),p=g.attributes.position
   rows.forEach(([u,y,z,w,r,bend],j)=>{
    for(let i=0;i<=32;i++){
     const a=PI*i/16,fold=1+.025*sin(7*a+j*.9)
     p.setXYZ(j*33+i,s*u+w*cos(a)*fold,y+r*sin(a)*cos(bend)*fold,
      z+.035*s*smoothstep(j,1,8)+r*sin(a)*sin(bend)*fold)
    }
   })
   g.computeVertexNormals()
   const lap=mesh(root,g,look.trousers||0x443b34)
   lap.name='lap'+s;tailored(lap.material,'lap',true)
   return {leg:part('leg'+s),boot,up,down:up.clone().add(new T.Vector3(s*.047,floor,.38)),lap}
  })
  return on=>{
   for(const {leg,boot,up,down,lap} of parts){
    leg.visible=!on;lap.visible=on
    boot.position.copy(on?down:up)
   }
   return on?-floor*root.scale.y:0
  }
 }
 let fold=null,resting=false
 if(seat?.standing)root.position.set(x,0,seat.z)
 if(!woman&&seat?.standing){
  // Only the trousers of the shared model need a colour of their own.
  for(const s of [-1,1]){
   const leg=part('leg'+s)
   leg.material=tailored(new T.MeshStandardMaterial({color:look.trousers||0x443b34}),'trousers',true)
  }
  // The front of the trousers belongs to the belt and takes their colour.
  const waist=part('waist');waist.geometry=waist.geometry.clone()
  const {position:at,color:dye}=waist.geometry.attributes,wool=new T.Color(look.trousers||0x443b34)
  for(let i=0;i<at.count;i++)if(at.getY(i)<.968&&dye.getX(i)>.046)dye.setXYZ(i,wool.r,wool.g,wool.b)
  if(seat.sits){fold=folding();fold(false)}
 }else if(!woman)root.position.set(x,folding()(true),doorstepSeat.z)
 // Bend the bodice, collar and trim along the same arc above the belt.
 // Only Marianna owns the modified shirt and collar. The other villagers share the original.
 const lean=.095
 if(sister){
  const shirt=part('shirt')
  shirt.geometry=shirt.geometry.clone()
  const fall=part('collar')
  fall.geometry=fall.geometry.clone()
  function curve(v){
   const h=v.y-.09
   if(h<=0)return
   const radius=.88,angle=h/radius,r=radius-v.z
   v.y=.09+r*sin(angle)
   v.z=radius-r*cos(angle)
  }
  const v=new T.Vector3()
  for(const piece of body.children){
   if(!piece.isMesh||!piece.visible)continue
   const g=piece.geometry,p=g.attributes.position
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).add(piece.position)
    // Tuck the vest below the waistband even when reaching for the gate.
    if(v.y<.09){
     const tuck=1-.21*(1-smoothstep(v.y,.005,.09))
     v.x*=tuck
     v.z*=tuck
    }
    // Keep the neck inside the jaw when she raises her chin.
    if(piece===shirt&&v.y>.56){
     const taper=smoothstep(v.y,.56,.64)
     v.y-=.036*taper
     v.x*=1-.32*taper
     v.z*=1-.34*taper
    }
    curve(v)
    v.sub(piece.position)
    p.setXYZ(i,v.x,v.y,v.z)
   }
   g.computeVertexNormals()
   g.computeBoundingSphere()
  }
  body.position.z=-.012
  body.position.y-=.024
  curve(head.position)
  for(const {s,shoulder} of arms){
   curve(shoulder.position)
   shoulder.position.y-=.01*s
   shoulder.position.z+=.025
  }
  body.rotation.x=lean
  head.rotation.x=.12
 }
 const support=stick?walkingStick(root,body,arms[0],mesh,oval,cord):null
 const sweep=woman&&!sister&&!seat?sweeping(root,body,head,arms,mesh,oval,cord):null
 const limbs=seat?.standing&&!woman?[-1,1].map(s=>({s,leg:part('leg'+s).parent,foot:part('boot'+s).parent})):[]
 // look.habit: when his own clock starts, so that people sitting together do
 // not move as one, and whether he greets or lifts a hand to his face at rest.
 // With signs a standing speaker keeps the free hand still and moves it only
 // for the phrases that ask for it, see signal().
 const {start:ownStart=0,greets=true,strokes=true,signs=false}=look?.habit??{}
 let clock=ownStart,noticed=false,greeting=10,departing=false,strain=0,raised=null,grip=null,palm=null,pace=0,phase=0
 const {damp,lerp}=T.MathUtils
 // One gesture belongs to one spoken line: `at` seconds after its start the hand
 // rises, stays for `hold` and sinks. A line cut short takes the hand down.
 let sign=null,since=0,urge=0,shown=0,stress=0
 function signal(next){sign=next?{at:0,hold:.8,...next}:null;since=0}
 function signing(dt,talking,voice){
  since+=dt
  if(!talking)sign=null
  const up=sign&&since>=sign.at&&since<sign.at+.5+sign.hold?1:0
  // Damped twice, so that the hand neither starts nor stops with a jerk.
  urge=damp(urge,up,up?7:4,dt);shown=damp(shown,urge,9,dt)
  // The head leans into the louder syllables, slowly enough not to nod.
  stress=damp(stress,talking?voice.open:0,2.4,dt)
 }
 function gesture(time,start,rise,hold,fall){
  return smoothstep(time,start,start+rise)-smoothstep(time,start+rise+hold,start+rise+hold+fall)
 }
 function pose(dt,player,t,talking,bow,voice,done){
  clock+=dt
  const dx=player.x-root.position.x,dz=player.z-root.position.z
  const bearing=Math.atan2(dx,dz)-yaw
  const turn=clamp(Math.atan2(sin(bearing),cos(bearing)),-.65,.65)
  const idle=!sister&&t<0
  const distance=Math.hypot(dx,dz)
  // Separate approach and departure thresholds so a small step cannot retrigger a greeting.
  if(idle){
   if(greets&&!noticed&&distance<4.6&&dz>0){
    noticed=true
    if(!done)greeting=0
   }else if(distance>6.2)noticed=false
   if(done&&!departing){departing=true;greeting=0}
  }else greeting=10
  greeting+=dt
  const hello=idle?gesture(greeting,.1,.64,1,.75):0
  const nod=idle?gesture(greeting,.38,.32,.08,.54):0
  if(sweep)sweep(dt,clock,distance,t>=0,turn,nod,talking)
  else if(sister){
   const look=t>=0?.12:turn
   root.rotation.y=damp(root.rotation.y,yaw+(seated?0:look*.6),5,dt)
   const attention=t>=0?1:1-smoothstep(distance,1.3,3.8)
   body.rotation.x=lean+.009*sin(clock*2.7)
   body.rotation.z=.022+.006*sin(clock*1.3)
   const nod=.018*sin(clock*2.1)+(talking?.032*sin(t*4):0)
   head.rotation.x=damp(head.rotation.x,.12-(seated?.56:.34)*attention+nod,5,dt)
   head.rotation.y=damp(head.rotation.y,look*.4,5,dt)
   head.rotation.z=.018*sin(clock)
   if(table){
    for(const {s,shoulder,elbow} of arms){
     shoulder.rotation.set(-.12,-.45*s,.13*s)
     elbow.rotation.x=-1.46+.01*sin(clock*2.7)
     // One hand lifted from the lap, with something hanging from it.
     if(s===1&&raised){
      shoulder.rotation.set(-raised[0],-raised[2],.1)
      elbow.rotation.x=-raised[1]+.02*sin(clock*1.3)
     }
    }
   }else{
    support()
    const {shoulder,elbow}=arms[1]
    shoulder.rotation.x=seated?.02:-lean-.045
    shoulder.rotation.y=seated?-.49:0
    shoulder.rotation.z=seated?.14:.065
    elbow.rotation.x=damp(elbow.rotation.x,(seated?-1.26:-.17)-(talking?.4+.2*sin(t*2.2):0),5,dt)
   }
  }else if(seat?.standing&&!resting){
   if(signs)signing(dt,talking,voice)
   poseStanding(dt,t,talking,bow,turn,hello,nod,distance)
  }
  else poseSeated(dt,t,talking,bow,turn,idle,hello,nod,distance)
  for(const m of locks?[face,lining,locks]:[face,lining]){
   m.morphTargetInfluences[0]=voice.open
   if(m.morphTargetInfluences.length>1)m.morphTargetInfluences[1]=voice.round
  }
  lining.visible=voice.open>.025
 }
 // Weight on both feet, one hand free for talking, the other on the belt.
 // An old back stays bent, look.stoop says how far.
 const bent=look.stoop??0
 // Shoulder x, y, z, elbow and the turn of the forearm of the free hand, and how
 // far the head goes along.
 const poses={open:[-.3,-.08,.2,-1.12,1.1,.03],chest:[-.12,-.95,.3,-1.62,0,.09],afar:[-.62,.35,.62,-.62,.5,-.05],stop:[-.5,-.12,.1,-.95,-.9,.06]}
 let held=poses.open
 function poseStanding(dt,t,talking,bow,turn,hello,nod,distance){
  const attention=t>=0?1:1-smoothstep(distance,3,6)
  root.rotation.y=damp(root.rotation.y,yaw,5,dt)
  body.rotation.x=damp(body.rotation.x,.02+bent+.011*sin(clock*2.7)+.05*nod,7,dt)
  body.rotation.y=damp(body.rotation.y,.24*turn*attention+.03*sin(clock*.5),5,dt)
  body.rotation.z=damp(body.rotation.z,.016*sin(clock*.7),5,dt)
  head.rotation.x=damp(head.rotation.x,.04-.7*bent+.02*sin(clock*1.9)+(signs?.12*stress+held[5]*shown:talking?.04*sin(t*4):0)+.2*nod+.42*bow,8,dt)
  head.rotation.y=damp(head.rotation.y,(1-bow)*(.72*turn*attention+.12*sin(clock*.6)*(1-attention)),6,dt)
  head.rotation.z=damp(head.rotation.z,.02*sin(clock),6,dt)
  for(const {s,shoulder,elbow} of arms){
   const free=s===1,lift=talking&&free&&!signs?.62+.2*sin(t*2.2):0,wave=free?hello:0
   shoulder.rotation.x=damp(shoulder.rotation.x,lerp(free?.08-.3*lift:.3,-1.2,wave),8,dt)
   shoulder.rotation.y=damp(shoulder.rotation.y,free?-.12*lift:.5,8,dt)
   shoulder.rotation.z=damp(shoulder.rotation.z,lerp(s*(free?.07:.42),.3,wave),8,dt)
   elbow.rotation.x=damp(elbow.rotation.x,lerp(free?-.2-1.25*lift:-1.35,-1.5+.2*sin(clock*9),wave),7,dt)
   if(free&&signs&&shown>.001){
    if(sign&&urge>0)held=poses[sign.sign]
    shoulder.rotation.set(...[0,1,2].map(i=>lerp([.08,0,.07][i],held[i],shown)))
    elbow.rotation.set(lerp(-.2,held[3],shown),held[4]*shown,0)
   }
   // Something small held up in the free hand, such as a pipe or cards.
   if(free&&raised){
    shoulder.rotation.set(-raised[0]-.08*lift,-(raised[2]??.32),.1)
    elbow.rotation.x=-raised[1]-.12*lift+.03*sin(clock*.8)
   }
   // Both hands on a rope or a beam in front, or lower on a broom handle.
   if(grip){
    shoulder.rotation.set(-grip[0],-s*grip[2],s*.12)
    elbow.rotation.x=-grip[1]
   }else if(strain){
    shoulder.rotation.set(lerp(shoulder.rotation.x,-1.02+.05*sin(clock*3),strain),lerp(shoulder.rotation.y,.3,strain),lerp(shoulder.rotation.z,s*.02,strain))
    elbow.rotation.x=lerp(elbow.rotation.x,-.62,strain)
   }
  }
  if(strain)body.rotation.x=lerp(body.rotation.x,-.12+.03*sin(clock*3),strain)
  if(woman)return
  // Steps of someone who is being moved. The boots hang from the legs.
  const step=pace*sin(phase)
  for(const {s,leg,foot} of limbs){
   const up=pace*Math.max(0,s*cos(phase))
   leg.rotation.x=-s*.36*step
   leg.position.y=.91+.03*up
   foot.rotation.x=-leg.rotation.x+.25*up
  }
  if(pace)for(const {s,shoulder,elbow} of arms){
   shoulder.rotation.set(lerp(shoulder.rotation.x,.06+s*.3*step,pace),lerp(shoulder.rotation.y,0,pace),lerp(shoulder.rotation.z,s*.05,pace))
   elbow.rotation.x=lerp(elbow.rotation.x,-.26,pace)
  }
 }
 function poseSeated(dt,t,talking,bow,turn,idle,hello,nod,distance){
  const cycle=(clock+4.7)%19.3
  const free=idle?smoothstep(greeting,2.6,3.8):0
  const tidy=free*gesture(cycle,.4,.85,1.6,.9)
  const touch=strokes?free*gesture(cycle,6.1,.98,.85,1.05):0
  const stretch=free*gesture(cycle,11,.95,1.65,1.18)
  const glance=-.18-.43*sin(clock*.69)-.15*sin(clock*1.72)
  const attention=idle?1-smoothstep(distance,3.6,8):1
  const look=seat?.yaw!==undefined?turn:t>=0?.13:lerp(glance,turn,attention)
  const focus=look*(1-.83*touch-.45*tidy)
  // Keep the pelvis and both soles planted when he turns to the visitor.
  body.rotation.x=damp(body.rotation.x,.14+.012*sin(clock*2.7)+bow*.14-.1*stretch+.055*nod,7,dt)
  body.rotation.y=damp(body.rotation.y,.19*focus,6,dt)
  body.rotation.z=damp(body.rotation.z,.023*sin(clock*.84)+.035*touch,6,dt)
  head.rotation.x=damp(head.rotation.x,.055-.26*attention+bow*.53+.024*sin(clock*2.1)+
   (talking?.04*sin(t*4):0)+.21*nod+.25*tidy,9,dt)
  head.rotation.y=damp(head.rotation.y,focus*.81,7,dt)
  head.rotation.z=damp(head.rotation.z,.018*sin(clock)-.045*touch,7,dt)
  for(const {s,shoulder,elbow} of arms){
   const lift=talking&&s===1?.48+.18*sin(t*2.2):0
   let pitch=.084-(body.rotation.x-.14),turnArm=-.454-s*body.rotation.y
   let spread=.13,bend=-1.197-lift-.38*bow
   pitch-=.184*table;bend-=(woman?.2:.165)*table
   if(s===1){
    pitch-=.18*tidy
    turnArm-=.33*tidy
    bend-=(.49+.18*sin(5*cycle))*tidy
   }
   const raise=s<0?touch:hello
   const wave=s>0&&departing
   pitch=lerp(pitch,wave?-1.26:-1.32+.025*sin(8*cycle),raise)
   turnArm=lerp(turnArm,wave?.32+.27*sin(greeting*10):-.46,raise)
   spread=lerp(spread,wave?.28:.18,raise)
   bend=lerp(bend,wave?-1.53:-1.89,raise)
   // One hand on something that stands on the table, such as a cup.
   if(s<0&&palm)[pitch,turnArm,spread,bend]=palm
   // Folded hands of a man who prays without a table.
   if(seat?.clasp&&bow)[pitch,turnArm,spread,bend]=[pitch,turnArm,spread,bend].map((v,i)=>lerp(v,seat.clasp[i],bow))
   shoulder.rotation.x=damp(shoulder.rotation.x,pitch,8,dt)
   shoulder.rotation.y=damp(shoulder.rotation.y,s*turnArm,8,dt)
   shoulder.rotation.z=damp(shoulder.rotation.z,s*spread,8,dt)
   elbow.rotation.x=damp(elbow.rotation.x,bend,7,dt)
  }
 }
 // The skirt follows the hips. Move the boots under its hem and plant
 // them on alternate beats while crossing the raised threshold.
 let farewell=null
 const feet=sister?[-1,1].map(s=>part('boot'+s).parent):[]
 function goInside(t){
  if(!farewell)farewell={yaw:root.rotation.y,pitch:head.rotation.x,look:head.rotation.y}
  const release=smoothstep(t,0,.8)
  if(t>5.4){root.visible=false;return}
  const turn=smoothstep(t,.38,1.27)
  const push=smoothstep(t,1.03,1.51)-smoothstep(t,1.72,2.42)
  const approach=smoothstep(t,1,1.63)
  const walk=smoothstep(t,2.06,4.95)
  const dist=.34*approach+2.05*walk
  const phase=dist*2*PI/.65
  const stride=sin(PI*walk)+.75*sin(PI*approach)
  const step=sin(phase)*stride
  const sill=smoothstep(dist,.49,.79)-smoothstep(dist,.91,1.22)
  root.position.set(x-dist,.044*sill+.014*stride*sin(phase)**2,8.91+.15*approach+.024*step)
  root.rotation.y=lerp(farewell.yaw,-PI/2,turn)+.038*step
  body.rotation.x=lean+.055*push+.065*sin(PI*clamp(t/.62,0,1))
  body.rotation.y=-.095*step
  head.rotation.set(lerp(farewell.pitch,.105,release)+.05*push,
   farewell.look*(1-release)-.22*sin(PI*turn),.02*step)
  const {shoulder,elbow}=arms[1]
  shoulder.rotation.set(-lean-.045+.16*step-.72*push,0,.075)
  elbow.rotation.x=-.19-.53*push
  for(const [i,{s}] of arms.entries()){
   feet[i].position.z=.105*s*step
   feet[i].position.y=-.74+.047*stride*Math.max(0,s*cos(phase))
  }
  support(turn,approach,walk)
  face.morphTargetInfluences[0]=0
  lining.visible=false
 }
 // Moves a standing villager elsewhere, or seats one built with seat.sits.
 function place(x,z,turn,sit=false,y=0){
  yaw=turn;resting=sit
  root.position.set(x,y+(fold?.(sit)??0),z)
  root.rotation.y=yaw
 }
 return {root,pose,signal,goInside,place,hold(f){strain=f},raise(angles){raised=angles},grasp(angles){grip=angles},reach(angles){palm=angles},walk(p,amount){phase=p;pace=amount},atTable(){table=1}}
}
