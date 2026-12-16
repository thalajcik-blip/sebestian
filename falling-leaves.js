import * as T from 'three'
import {pollenPosition} from './breeze.js?canopy'

const {sin,cos,PI}=Math
const {smoothstep}=T.MathUtils

// Share the folded leaf geometry and release the material after settling.
export function fallingLeaves(crowns,map,add,free,debug){
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([
  0,.05,-.5, -.38,0,0, 0,.04,.5, .38,0,0, 0,.095,0
 ],3))
 blade.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,.5,.5],2))
 blade.setIndex([0,1,4,4,1,2,4,2,3,3,0,4])
 blade.computeVertexNormals()
 const pool=[],wind=new T.Vector3(),tip=new T.Vector3()
 let seed=3658,delay=.85
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function clear(x,z){
  return free(x,z)&&Math.abs(z-1)>.38&&!(Math.abs(x-2)<1.9&&Math.abs(z+8)<2)&&
   !(x< -1.5&&z>0)&&!(z>0&&x>4.1)
 }
 function release(player,forward){
  // Favour lower twigs above the open path on the player's side of the gate.
  let best=Infinity,source
  for(const tree of crowns){
   if(Math.hypot(tree.x-player.x,tree.z-player.z)>13)continue
   const {position,color}=tree.geometry.attributes
   for(let i=0;i<55;i++){
    const id=5*Math.floor(rand()*position.count/5)
    const x=position.getX(id)+tree.x,y=position.getY(id),z=position.getZ(id)+tree.z
    if(!clear(x,z)||color.getY(id)>color.getX(id)*1.5)continue
    const dx=x-player.x,dz=z-player.z
    const ahead=dx*forward.x+dz*forward.z
    const lateral=Math.abs((dx+.58)*forward.z-dz*forward.x)
    const score=Math.abs(x)*.42+y*.38+Math.abs(ahead-4)*.68+lateral*.87+rand()*3.5
    if(score>=best||pool.some(l=>l.source===tree&&l.id===id))continue
    best=score
    source={tree,id,x,y,z}
   }
  }
  if(!source)return
  const {tree,id,x,y,z}=source
  const {position,color}=tree.geometry.attributes
  const p=new T.Vector3(x,y,z)
  tip.fromBufferAttribute(position,id+2).add(new T.Vector3(tree.x,0,tree.z))
  const size=tip.distanceTo(p)
  const mesh=add(blade,new T.MeshLambertMaterial({side:T.DoubleSide,map,alphaTest:.39}),x,y,z)
  mesh.material.color.fromBufferAttribute(color,id).lerp(new T.Color(rand()<.5?0xd69430:0xe3b845),.58)
  mesh.scale.setScalar(size)
  // Remove exactly this folded blade from the canopy until the ground leaf fades.
  const index=tree.geometry.index,offset=id/5*12
  const original=index.array.slice(offset,offset+12)
  index.array.fill(id,offset,offset+12)
  index.addUpdateRange(offset,12)
  index.needsUpdate=true
  pool.push({source:tree,id,mesh,size,index,offset,original,age:0,rest:0,life:19+rand()*11,
   yaw:Math.atan2(tip.x-x,tip.z-z),phase:rand()*PI*2,rate:2.6+rand()*1.45,speed:.53+.23*rand()})
  if(debug)console.info('Leaf released',x,y,z)
 }
 return (dt,player,forward)=>{
  if(dt<=0)return
  delay-=dt
  if(delay<=0&&pool.length<10){
   release(player,forward)
   delay=4.4+rand()*5.6
  }
  for(let i=pool.length-1;i>=0;i--){
   const l=pool[i],m=l.mesh,p=m.position
   if(l.rest){
    l.rest+=dt
    m.scale.setScalar(l.size*(1-smoothstep(l.rest,l.life-3,l.life)))
    if(l.rest>=l.life){
     l.index.array.set(l.original,l.offset)
     l.index.addUpdateRange(l.offset,12)
     l.index.needsUpdate=true
     m.removeFromParent()
     m.material.dispose()
     pool.splice(i,1)
    }
    continue
   }
   l.age+=dt
   const ground=.006,phase=l.age*l.rate+l.phase
   const air=smoothstep(p.y,ground,.32),start=1-Math.exp(-4*l.age)
   // Sample the same gusts as the flower heads and add sideways flutter.
   pollenPosition(p,wind).sub(p)
   const dx=(wind.x*4+.045+.47*cos(phase))*dt*air*start
   const dz=(wind.z*4+.024+.34*sin(phase*.79))*dt*air*start
   if(clear(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz}
   p.y=Math.max(ground,p.y-dt*l.speed*start*(1+.29*cos(2*phase)+.12*sin(phase*.7)))
   l.yaw+=dt*(.74+.68*sin(phase*.62))*air
   m.rotation.set(.46*sin(phase)*air,l.yaw,.94*cos(phase+.3)*air,'YXZ')
   if(p.y===ground){
    l.rest=dt
    if(debug)console.info('Leaf settled',p.x,p.y,p.z,l.age)
   }
  }
 }
}
