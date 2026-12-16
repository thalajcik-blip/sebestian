import * as T from 'three'

const V=T.Vector3,{smoothstep}=T.MathUtils
export function appleTree(add,audio){
 const x=3,z=5,fruit=[],ground=[]
 const skin=new T.MeshStandardMaterial({roughness:.43,vertexColors:true})
 const shape=new T.SphereGeometry(.062,18,14)
 const {position:p}=shape.attributes,colors=[]
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)/.062,k=1+.09*y
  p.setXYZ(i,p.getX(i)*k,p.getY(i)*(.95-.16*Math.abs(y)**8),p.getZ(i)*k)
  colors.push(.63+.27*y,.024+.062*y*y,.008)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.computeVertexNormals()
 const stem=new T.CylinderGeometry(.003,.004,.035,6).rotateZ(.27).translate(0,.066,0)
 const wood=new T.MeshStandardMaterial({color:0x603320})
 function apple(a,b,c){
  const o=add(shape,skin,a,b,c)
  const twig=add(stem,wood,0,0,0)
  o.add(twig)
  return o
 }
 let trunk,canopy
 function attach(tree,leaves,points){
  trunk=tree;canopy=leaves
  for(const pt of points){
   const o=apple(pt.x,pt.y-.08,pt.z)
   trunk.add(o);fruit.push(o)
  }
  for(let i=0;i<8;i++){
   const a=i*2.4,r=1.59+.20*Math.sin(i*4.3)
   ground.push(apple(x+r*Math.cos(a),.056,z+r*Math.sin(a)))
  }
 }
 const stats=location.search.includes('stats')
 const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const base=new V(x,0,z),grip=new V(),landing=new V(),start=new V()
 const contact=new V(),normal=new V(),ray=new T.Raycaster(),stepTo=new V()
 const shake={shake:true,grip,normal:new V(),reach:0,heading:0}
 let lifting=null,pickTime=0
 let time=3,flight=0,duration=0,falling=null,fresh=null,notice=0,count=0,tilt=0
 const close=p=>flat(p,base)<1.36
 function nearest(pos){
  if(fresh&&flat(pos,fresh.position)<1.25)return fresh
  if(close(pos)&&fruit.length)return null
  return ground.find(o=>flat(pos,o.position)<.86)
 }
 function prompt(pos){
  if(lifting)return 'Sbírám jablko…'
  if(notice>0)return 'Jablko na cestu　·　Celkem '+count
  if(falling)return close(pos)?'Jablko padá…':''
  if(nearest(pos))return 'E　·　Sebrat jablko'
  if(close(pos)&&fruit.length)return 'E　·　Zatřást jabloní'
  return ''
 }
 function interact(pos){
  if(falling||lifting||notice>0)return
  const o=nearest(pos)
  if(o){
   ground.splice(ground.indexOf(o),1)
   if(o===fresh)fresh=null
   lifting=o;pickTime=0
   start.copy(o.position)
   return
  }
  if(!close(pos)||!fruit.length)return
  const dir=pos.clone().sub(base).normalize()
  // Sample the actual bark once, then carry the contact with the rocking trunk.
  trunk.updateWorldMatrix(true,false)
  ray.set(pos.clone().setY(1.28),dir.clone().negate())
  const hit=ray.intersectObject(trunk,false)[0]
  if(!hit)return
  contact.copy(trunk.worldToLocal(hit.point))
  normal.copy(hit.normal||hit.face.normal).normalize()
  shake.heading=Math.atan2(-dir.x,-dir.z)-.28
  stepTo.copy(base).addScaledVector(dir,Math.min(.96,flat(pos,base)))
  landing.copy(base).addScaledVector(dir,1.08)
  landing.x-=dir.z*.47;landing.z+=dir.x*.47;landing.y=.056
  for(let i=0;i<6&&ground.some(o=>flat(o.position,landing)<.18);i++){
   landing.x-=dir.x*.053
   landing.z-=dir.z*.053
  }
  // Prefer low fruit on the player's side so the fall clears the trunk.
  const target=landing.clone().sub(base)
  const score=o=>flat(o.position,target)+o.position.y*.23
  fruit.sort((a,b)=>score(b)-score(a))
  audio.say("shake","apple");falling=fruit.pop();time=0;flight=0

 }
 function update(dt,pos,free){
  notice=Math.max(0,notice-dt)
  if(lifting){
   pickTime+=dt
   const rise=smoothstep(pickTime,.43,.98)
   const bend=smoothstep(pickTime,0,.43)*(1-rise)
   const reach=smoothstep(pickTime,0,.39)*(1-smoothstep(pickTime,.83,1.08))
   const hand=lifting.position.copy(start).lerp(new V(pos.x,1.08,pos.z),rise*.82)
   const action={grip:hand,reach,bend,facing:start}
   if(pickTime>=1.08){
    lifting.removeFromParent()
    audio.say("apple","apple");lifting=null;count++;notice=1.35
    if(stats)console.info('Apple collected',count)
   }
   return action
  }
  if(time>=2.2&&!falling)return null
  const prior=time
  time+=dt
  if(prior<.39){
   const next=pos.clone().lerp(stepTo,Math.min(1,dt/(.39-prior)))
   if(free(next.x,next.z))pos.copy(next)
  }
  if(prior<.5&&time>=.5)audio.rustle()
  const t=time-.4
  const swing=.045*Math.sin(t*17)*smoothstep(t,.1,.25)*(1-smoothstep(t,.58,1.68))
  trunk.rotation.z=canopy.rotation.z=swing
  trunk.rotation.x=canopy.rotation.x=swing*.38
  if(Math.abs(swing)>tilt)tilt=Math.abs(swing)
  if(falling&&t>=.57){
   if(falling.parent===trunk){
    trunk.parent.attach(falling)
    start.copy(falling.position)
    duration=Math.sqrt(2*(start.y-landing.y)/9.81)
   }
   const before=flight
   flight+=dt
   const bounce=flight-duration
   falling.position.lerpVectors(start,landing,Math.min(1,flight/duration))
   falling.position.y=bounce<0?start.y-4.905*flight*flight:landing.y+Math.max(0,bounce*(1.35-4.905*bounce))
   falling.rotation.z=flight*4
   if(before<duration&&bounce>=0){audio.thud();audio.say("fall","apple")}
   if(bounce>.28){
    fresh=falling;ground.push(falling);falling=null
    if(stats)console.info('Apple landed: flight, peak tilt, distance',duration,tilt,flat(pos,landing))
    tilt=0
   }
  }
  if(time>=1.78)return null
  shake.reach=smoothstep(time,.16,.51)*(1-smoothstep(time,1.33,1.78))
  grip.copy(contact).applyQuaternion(trunk.quaternion).add(trunk.position)
  shake.normal.copy(normal).applyQuaternion(trunk.quaternion)
  return shake
 }
 return {attach,update,prompt,interact,get collected(){return count>0},get gathering(){return !!lifting||time<1.78}}
}
