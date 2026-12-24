import * as T from 'three'

const {sin,cos,PI}=Math
const {smoothstep,clamp}=T.MathUtils
const surface=.64,high=1.105,low=.465,radius=.113
// The recorded line for lowering mentions the journey ahead. Only the
// farewell uses it, the other lines at the well suit both chapters.
export function windlass(add,maps,audio,leaving=true){
 const oak=new T.MeshStandardMaterial({map:maps[1],color:0xc29869,side:T.DoubleSide})
 const iron=new T.MeshStandardMaterial({color:0x403931,metalness:.4,roughness:.56})
 const hemp=new T.MeshStandardMaterial({color:0xaa8452})
 const water=new T.MeshStandardMaterial({color:0x659598,emissive:0x47757f,roughness:.12,metalness:.18})
 const axis=(r,h)=>new T.CylinderGeometry(r,r,h,32).rotateZ(PI/2)
 const spindle=add(axis(.103,2.98),oak,2,1.63,-8)
 const crank=add(new T.BoxGeometry(.046,.256,.048).translate(0,-.099,0),iron,3.49,1.63,-8)
 const handle=add(axis(.022,.31),oak,3.65,0,-8)
 for(const x of [3.49,.55,3.26,.74])add(axis(.122,.063),iron,x,1.63,-8)
 const turns=14
 const points=[]
 for(let i=0;i<=turns*32;i++){
  const a=i*PI/16
  points.push(new T.Vector3((i/32-turns/2)*.025,radius*sin(a),radius*cos(a)))
 }
 const coil=add(new T.TubeGeometry(new T.CatmullRomCurve3(points),turns*32,.012,7,false),hemp,2,1.63,-8)
 const rope=add(new T.CylinderGeometry(.012,.012,1,10),hemp,2,0,-8+radius)
 const pail=add(new T.CylinderGeometry(.177,.14,.32,20,1,true),oak,2,high,rope.position.z)
 function part(g,m,y){
  const mesh=add(g,m,0,0,0)
  pail.add(mesh);mesh.position.y=y
  return mesh
 }
 part(new T.CylinderGeometry(.14,.14,.022,20),oak,-.15)
 for(const y of [-.11,.124])part(new T.CylinderGeometry(.164+y*.114,.16+y*.114,.032,20),iron,y)
 part(new T.TorusGeometry(.177,.008,8,32).rotateX(PI/2),iron,.16)
 part(new T.TorusGeometry(.177,.009,8,28,PI),iron,.122)
 const pool=part(new T.CircleGeometry(.175,40).rotateX(-PI/2),water,.149)
 const glint=part(new T.RingGeometry(.138,.143,36).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xd9eee5,transparent:true,opacity:.65}),.15)
 const foam=new T.MeshBasicMaterial({color:0xc2dfdd,transparent:true,depthWrite:false,side:T.DoubleSide})
 const rings=[0,1,2].map(()=>add(new T.RingGeometry(.955,1,48).rotateX(-PI/2),foam.clone(),2,surface+.007,rope.position.z))
 const drops=Array.from({length:18},()=>add(new T.SphereGeometry(.012,6,5),water,2,0,0))
 let raises=0
 let progress=0,direction=1,full=false,wet=false,waiting=false,reach=0,age=10,fill=0,noise=0,latched=false
 const stance=new T.Vector3(),hand=new T.Vector3()
 let side=1,effort=0
 function approach(p,dt,pressed){
  if(!pressed||!near(p)||waiting||fill||!latched)return false
  if(!reach)side=p.z>=-8?1:-1
  stance.set(side>0?4.015:3.958,0,-8+side*(side>0?.54:.58))
  const d=p.distanceTo(stance)
  if(d>.001)p.lerp(stance,Math.min(1,dt*1.32/d))
  return true
 }
 const stats=location.search.includes('stats')
 const near=p=>Math.hypot(p.x-3.65,p.z+8)<.98
 function prompt(p){
  if(!near(p))return ''
  if(fill>0)return 'Vědro se plní…'
  if(waiting)return 'Uvolněte E'
  if(direction<0)return 'Držte E　·　Vytáhnout plné vědro'
  return (full?'Vědro je plné　·　':'')+'Držte E　·　Spustit vědro'
 }
 function update(dt,p,pressed){
  age+=dt
  if(!pressed)waiting=false
  if(!pressed)latched=true
  else if(!near(p))latched=false
  if(fill>0){
   fill=Math.max(0,fill-dt)
   if(!fill){full=true;direction=-1}
  }
  const moving=pressed&&near(p)&&latched&&!waiting&&!fill&&p.distanceTo(stance)<.035
  reach=clamp(reach+dt*(moving?2.45:-2.7),0,1)
  if(!reach)effort=0
  if(moving&&reach===1&&dt){
   effort=direction<0?1:.45
   if(progress===0&&leaving)audio.say('lower','well')
   if(progress===1)audio.say(raises++%2?'crank':'heavy','well')
   const cadence=(1-.13*cos(progress*4*PI))*(direction<0?.91:1)
   progress=clamp(progress+direction*dt*cadence/2.35,0,1)
   noise-=dt
   if(!audio.crank(direction<0,p)&&noise<=0){
    audio.creak(direction<0,p)
    noise=.37+.12*Math.random()
   }
   if(progress===0||progress===1){
    waiting=true
    audio.crankStop()
    if(progress===1){fill=.62;audio.say('water','well')}
    else{direction=1;audio.say('full','well')}
    if(stats)console.info('Windlass stop: depth, full',progress,full)
   }
  }else{noise=0;audio.crankStop()}
  const depth=progress*(high-low),angle=depth/radius
  crank.rotation.x=spindle.rotation.x=coil.rotation.x=angle
  handle.position.set(3.65,1.63-.2*cos(angle),-8-.2*sin(angle))
  // Trim the last turn at the point where the rope leaves the drum.
  coil.geometry.setDrawRange(0,Math.round((turns-angle/(2*PI))*32)*7*6)
  rope.position.x=2+(turns/2-angle/(2*PI))*.025
  const y=high-depth
  if(!wet&&y-.16<=surface){
   wet=true;age=0
   audio.splash(p,true)
   if(stats)console.info('Windlass splash',y-.16)
  }
  if(y-.16>surface)wet=false
  const tilt=direction===1&&!full?.55*smoothstep(progress,.45,.82)*(1-smoothstep(progress,.82,1)):0
  pail.rotation.x=tilt
  pail.position.set(rope.position.x,y,rope.position.z-.299*sin(tilt))
  rope.scale.y=1.63-y-.299*cos(tilt)
  rope.position.y=1.63-rope.scale.y/2
  pool.visible=glint.visible=full
  pool.rotation.x=glint.rotation.x=.041*sin(angle*2)*reach
  for(let i=0;i<rings.length;i++){
   const r=rings[i],u=age-i*.155
   r.visible=u>=0&&u<1
   r.position.x=rope.position.x
   r.scale.setScalar(.18+.43*u)
   r.material.opacity=.52*(1-u)**2
  }
  for(let i=0;i<drops.length;i++){
   const d=drops[i],a=i*2.4,r=.14+age*(.55+.45*sin(i))
   const h=age*(1.15+.87*cos(i)-4.9*age)
   d.visible=h>0
   d.position.set(rope.position.x+r*cos(a),surface+h,rope.position.z+r*sin(a))
  }
  if(!reach||!near(p))return null
  hand.copy(handle.position);hand.x=side>0?3.691:3.72
  return {grip:hand,reach:smoothstep(reach,0,1),crank:true,angle,effort,heading:side>0?PI:-.645,side}
 }
 update(0,handle.position,false)
 return {near,prompt,update,approach,pail,
  get ready(){return full&&progress===0&&!waiting},
  releaseCrank(){waiting=true;latched=false},
  empty(){full=false;waiting=true;latched=false}
 }
}
