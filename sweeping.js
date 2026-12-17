import * as T from 'three'
const V=T.Vector3, {damp,smoothstep,lerp}=T.MathUtils
const {sin,cos,PI}=Math

// All points are local to the woman. The lower tread is 128 mm below her feet.
export function sweeping(root,body,head,arms,mesh,oval,cord){
 const broom=new T.Group()
 broom.name='Březové koště'
 root.add(broom)
 const handle=mesh(broom,new T.CylinderGeometry(.017,.022,1.19,12),0xa67543)
 handle.position.y=.955
 oval(broom,0x96663a,0,1.55,0,.017,.013,.017)
 const bundle=mesh(broom,new T.CylinderGeometry(.038,.125,.406,16),0x79502a)
 bundle.position.y=.24
 bundle.scale.z=.52
 // Uneven, splayed birch twigs held by two turns of hemp.
 const twigs=new T.InstancedMesh(new T.CylinderGeometry(.005,.002,1,5),new T.MeshStandardMaterial(),96)
 twigs.castShadow=twigs.receiveShadow=true
 broom.add(twigs)
 const twig=new T.Object3D(),up=new V(0,1,0)
 for(let i=0;i<twigs.count;i++){
  const a=i*2.4,r=.67+.33*((i*37)%97)/97
  const tip=new V(.155*r*cos(a),.019+.013*sin(i*8),.079*r*sin(a))
  const top=new V(.032*cos(a),.45+.03*cos(i*7),.024*sin(a))
  twig.position.lerpVectors(tip,top,.5)
  twig.scale.y=top.distanceTo(tip)
  twig.quaternion.setFromUnitVectors(up,top.sub(tip).normalize())
  twig.updateMatrix()
  twigs.setMatrixAt(i,twig.matrix)
  twigs.setColorAt(i,new T.Color([0x613a1f,0x996733,0x84512a,0xb2874d,0x704526][i%5]))
 }
 for(const y of [.305,.376])for(let i=0;i<3;i++){
  const tie=mesh(broom,new T.TorusGeometry(.045+(.4-y)*.22,.005,6,20),0xc7a269)
  tie.rotation.x=PI/2
  tie.scale.y=.74
  tie.position.y=y+i*.009
 }
 const reach=arms.map(({s,shoulder,elbow})=>{
  const grip=new T.Group()
  broom.add(grip)
  grip.position.y=s<0?1.39:1.17
  oval(grip,0xecc0a8,.027*s,0,-.013,.032,.049,.036)
  for(let i=0;i<4;i++){
   const y=.028-.018*i
   cord(grip,0xecc0a8,.010,[[s*.035,y,0],[s*.022,y,.022],[0,y,.027],[-s*.02,y,.014],[-s*.022,y,.001]])
  }
  cord(grip,0xf1c5a9,.013,[[s*.029,.017,-.024],[0,.034,-.026],[-s*.021,.036,-.007]])
  const upper=elbow.position.clone(),lower=new V(.009*s,-.315,.06)
  const a=upper.length(),b=lower.length()
  upper.normalize();lower.normalize()
  const target=new V(),axis=new V(),pole=new V(),joint=new V(),inverse=new T.Quaternion()
  return ()=>{
   // Two-link solve in shirt space. The elbow points out and down.
   target.set(.044*s,grip.position.y,-.034).applyQuaternion(broom.quaternion).add(broom.position)
   inverse.copy(body.quaternion).invert()
   target.sub(body.position).applyQuaternion(inverse).sub(shoulder.position)
   const d=target.length()
   axis.copy(target).normalize()
   pole.set(s*.8,-1,-.38)
   pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   const along=(a*a-b*b+d*d)/(2*d)
   joint.copy(axis).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
   shoulder.quaternion.setFromUnitVectors(upper,axis.copy(joint).normalize())
   inverse.copy(shoulder.quaternion).invert()
   elbow.quaternion.setFromUnitVectors(lower,target.sub(joint).applyQuaternion(inverse).normalize())
  }
 })
 let weight,watch=0
 const axis=new V()
 return (dt,time,distance,talk,turn,nod,talking)=>{
  const pause=smoothstep(time%9,6.1,6.9)-smoothstep(time%9,8,9)
  const target=talk?0:smoothstep(distance,2.7,4.4)*(1-pause)
  weight=damp(weight??target,target,talk?10:4,dt)
  const beat=time*4.05+.24*sin(time*1.35)
  const stroke=sin(beat)*weight
  const lift=Math.max(0,cos(beat))**2*weight
  watch=damp(watch,talk?.12:turn*(1-smoothstep(distance,5,8)),6,dt)
  body.rotation.set(.03+.19*weight+.053*nod,.24*watch*(1-weight)+.21*stroke,-.044*stroke)
  head.rotation.set(.13+.48*weight+.19*nod+.02*sin(time*2.8)+(talking?.04*sin(time*4):0),
   .58*watch*(1-weight)+.27*stroke,.027*sin(time*1.6))
  broom.position.set(lerp(-.45,.04,weight)+.51*stroke,-.128/.9+.091*lift,.36+.025*stroke)
  axis.set(lerp(-.06,-.045,weight)+.08*stroke,1.22,.326).sub(broom.position).normalize()
  broom.position.y+=.13*Math.abs(axis.x)-.009
  broom.quaternion.setFromUnitVectors(up,axis)
  for(const solve of reach)solve()
 }
}
