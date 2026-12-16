import {forgedHandle} from './forged-handle.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {homes} from './houses.mjs'

const {PI,sin}=Math,{smoothstep}=T.MathUtils
const V=T.Vector3
export function houseKeys(scene,player,audio){
 const home=homes.find(h=>h.style==='kubinek')
 const lock=new V(home.x-.009,3*.128+.902,home.z-home.door+.069)
 const iron=0x49352a,brass=0xc58a44,edge=0xf5c777
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.43})
 const parts=[]
 function piece(g,x,y,z,color){
  g.translate(x,y,z)
  const c=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  parts.push(g)
 }
 function finish(parent){
  const mesh=new T.Mesh(mergeGeometries(parts),metal)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh);parts.length=0
  return mesh
 }
 const rod=(r,h)=>new T.CylinderGeometry(r,r,h,16).rotateZ(-PI/2)
 const loop=(r,w)=>new T.TorusGeometry(r,w,8,32)
 const root=new T.Group()
 root.position.copy(lock);scene.add(root)
 forgedHandle(root)
 // Key axes point out of the door. The loose keys hang independently
 // of the rotation of the key in the lock.
 function key(parent,color){
  piece(rod(.006,.103),-.077,0,0,color)
  for(const x of [-.046,-.036,-.112])piece(rod(.008,.005),x,0,0,brass)
  for(const x of [-.125,-.117,-.104])
   piece(new T.BoxGeometry(.006,x===-.117?.016:.024,.006),x,-.008,0,color)
  piece(loop(.024,.005),0,0,0,color)
  piece(loop(.017,.002),0,0,0,edge)
  return finish(parent)
 }
 const bundle=new T.Group()
 root.add(bundle)
 const main=key(bundle,brass)
 const hanger=new T.Group()
 bundle.add(hanger)
 hanger.position.set(.051,0,0)
 piece(loop(.032,.003).rotateX(PI/2),0,0,0,edge)
 finish(hanger)
 const spares=[iron,0x897053,brass].map((c,i)=>{
  const k=key(hanger,c)
  k.scale.setScalar([.87,.69,.8][i])
  k.position.set(i===1?.032:.019,-.015,(i-1)*.025)
  return k
 })
 const stance=lock.clone().add(new V(.86,0,.2)).setY(.128)
 const target=new V()
 let away=false
 let stage='open',time=0,clock=0
 const near=p=>p.x>home.x&&Math.hypot(p.x-lock.x,p.z-lock.z)<1.92
 function prompt(p){
  if(stage==='turning')return time<1.26?'Zamykám dům…':'Beru si klíče…'
  if(!near(p))return ''
  if(stage==='given')return 'Dům je zamčený. Klíče má Tomáš.'
  return stage==='open'?'E　·　Zamknout dům a vzít klíče':'Dům je zamčený. Klíče mám u sebe.'
 }
 function interact(p){
  if(!near(p))return
  if(stage==='open'){stage='turning';audio.say('lock','door')}
  else if(stage==='carried')audio.say('locked','door',true)
 }
 function update(dt,p){
  if(stage==='carried'&&p){
   if(p.distanceToSquared(lock)>10)away=true
   if(away&&near(p)){away=false;audio.say('locked','door',true)}
  }
  if(stage==='given')return
  clock+=dt
  const moving=stage==='turning'
  if(moving){
   const prev=time
   time+=dt
   if(prev<1.16&&time>=1.16)audio.lockSound(false)
   if(prev<1.65&&time>=1.65)audio.lockSound(true)
   if(time>=2.45){stage='carried';audio.say('keys','door')}
  }
  bundle.visible=stage!=='carried'
  if(!bundle.visible)return
  const turn=smoothstep(time,.56,1.22),out=smoothstep(time,1.42,1.84)
  const drop=smoothstep(time,1.78,2.4)
  bundle.position.set(.093+.166*out+.18*drop,-.39*drop,.055*drop)
  main.rotation.x=PI*turn
 if(moving){
   const approach=1-smoothstep(time,0,.55)
   target.copy(lock).add(bundle.position)
   target.x+=.022+.29*approach
   target.y-=.34*approach
   target.z+=.045*approach
   player.reach(stance,target,.045,.36-1.42*turn+.65*drop)
  }
  const sway=.03*sin(clock*2.7)+.21*sin(turn*PI*2)+.25*sin(out*PI)
  spares.forEach((key,i)=>{
   key.rotation.set(0,PI/2+(i-1)*.6,PI/2+(i-1)*.22+sway*(1+i*.35),'YZX')
  })
 }
 function frame(cam){
  if(stage!=='turning')return
  const scale=Math.max(1,.79/cam.aspect)
  cam.position.copy(lock).add(new V(.53,.235,-.96).multiplyScalar(scale))
  cam.lookAt(lock.x+.435,lock.y+.042,lock.z)
 }
 update(0)
 function give(parent){
  if(stage!=='carried')return
  stage='given'
  parent.add(bundle)
  bundle.visible=true
  bundle.position.set(0,0,0)
  bundle.rotation.set(0,0,Math.PI/2)
  main.rotation.set(0,0,0)
  hanger.position.set(0,0,0)
  hanger.rotation.set(0,Math.PI/2,0)
  for(const [i,key] of spares.entries())key.rotation.set(0,0,(i-1)*.32)
  audio.lockSound(true)
 }
 return {prompt,interact,update,frame,give,get busy(){return stage==='turning'},
  get locked(){return stage==='carried'||time>=1.16},get carried(){return stage==='carried'}}
}
