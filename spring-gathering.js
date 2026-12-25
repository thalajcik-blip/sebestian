import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {villager} from './villagers.js?desk'
import {child} from './spring-children.js'
import {age} from './rozalie.js'

const bench=.385,rows=[1.05,1.99,2.93]
// The first rose by household. Rozálie, Kačenka and Jeník bring their own
// models, the teacher moves here from his desk and Šebestián stands in front.
const guests=[
 {x:-1.98,row:0,woman:true,old:true,look:{name:'Babička',scarf:'#4a4038',knot:0x3a322c,hair:0x9b9082,vest:0x3f3a3c,apron:'#6c5f4f',skirt:0x2b2624,belt:0x4a4038}},
 {x:1.36,row:0,woman:true,look:{name:'Paní učitelová',young:true,scarf:'#6f8396',knot:0x5b6e80,hair:0x5a3d28,vest:0x4d5a48,apron:'#7b4b3c',skirt:0x3a2f2c,belt:0x5e3a30}},
 {x:1.99,row:0,woman:true,sister:true,look:{}},
 {x:-.72,row:1,woman:true,look:{}},
 {x:.72,row:1,look:{},capOff:true},
 {x:1.35,row:1,woman:true,look:{name:'Sousedova žena',young:true,scarf:'#5c6b3c',knot:0x4c5a30,hair:0x7a4c2c,vest:0x6b3a2e,apron:'#8a6a3c',skirt:0x2e2a33,belt:0x7a5a30}},
 {x:1.99,row:1,look:{name:'Bratr',vest:0x5a4128,hair:0x4a3222,beard:0x57391f,trousers:0x35302e},capOff:true},
 {x:-1.98,row:2,woman:true,look:{name:'Maminka',young:true,scarf:'#7a4560',knot:0x67394f,hair:0x6a3e24,vest:0x34504f,apron:'#a08a62',skirt:0x33383c,belt:0x7d6a48}}
]
const daughters=[
 {x:-1.33,scale:.0113,hair:0x7d512c,light:0x9f6c3b,vest:0x2f4a63,skirt:0x5b3440,ribbon:0x355f86},
 {x:-1.93,scale:.0103,hair:0x9c6a36,light:0xc08c4d,vest:0x6e4a2a,skirt:0x3c4a5c,ribbon:0xb08a3a}
]
// A guest is made of many small plain pieces. Join those on the same joint.
function batch(root){
 root.updateMatrixWorld(true)
 const joints=new Map()
 root.traverse(m=>{
  const k=m.material
  if(!m.isMesh||!m.visible||m.children.length||m.morphTargetInfluences||k.map||k.vertexColors||!m.geometry.index)return
  if(!joints.has(m.parent))joints.set(m.parent,[])
  joints.get(m.parent).push(m)
 })
 for(const [joint,meshes] of joints){
  if(meshes.length<2)continue
  const parts=meshes.map(m=>{
   m.updateMatrix()
   const source=m.geometry,g=new T.BufferGeometry(),{r,g:green,b}=m.material.color
   g.setAttribute('position',source.attributes.position.clone())
   g.setAttribute('normal',source.attributes.normal.clone())
   g.setIndex(source.index.clone())
   const colors=new Float32Array(source.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)colors.set([r,green,b],i)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   return g.applyMatrix4(m.matrix)
  })
  joint.add(new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})))
  for(const m of meshes)joint.remove(m)
 }
}
// Men sit bareheaded during prayer, with the cap on the desk in front.
function cap(room,root,x,z){
 const worn=root.getObjectByName('cap')
 worn.visible=false
 const g=worn.geometry.clone()
 g.computeBoundingBox()
 const box=g.boundingBox,c=box.getCenter(new T.Vector3())
 g.translate(-c.x,-box.min.y,-c.z)
 const laid=new T.Mesh(g,worn.material)
 laid.position.set(x-.13,.655,z-.45)
 laid.rotation.y=2.4
 laid.scale.setScalar(.9)
 room.add(laid)
}
// Marianna rests her stick against the outer end of the front desk.
function leaningStick(room){
 const g=new T.Group(),wood=new T.MeshStandardMaterial({color:0x87512c,roughness:.92})
 const shaft=new T.Mesh(new T.CylinderGeometry(.018,.014,.87,14),wood)
 shaft.position.y=.435
 const hook=[[0,.867,0],[0,.91,-.007],[0,.937,-.034],[0,.943,-.085],[0,.928,-.131],[0,.897,-.144],[0,.878,-.134]]
 const crook=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(hook.map(p=>new T.Vector3(...p))),24,.018,8),wood)
 g.add(shaft,crook)
 for(const m of g.children)m.castShadow=m.receiveShadow=true
 g.position.set(2.626,0,.62);g.rotation.z=.31
 room.add(g)
}
export function gathering(room,template,teacher,grandmother){
 const people=guests.map(({x,row,woman=false,sister=false,old,look,capOff},i)=>{
  const z=rows[row]
  const guest=villager(room,template,x,woman,sister,{height:bench,z,yaw:Math.PI,look,table:old?1.45:1})
  const {root}=guest
  root.position.z=z
  if(!woman)root.position.y-=.055
  if(capOff)cap(room,root,x,z)
  if(old){
   root.scale.multiplyScalar(.95)
   age(root.getObjectByName('head'))
  }
  batch(root)
  return {...guest,delay:1+i*2.7}
 })
 const girls=daughters.map(look=>{
  const pose=child(room,true,look)
  pose.place(room,look.x,rows[1])
  return {pose,x:look.x}
 })
 teacher.root.position.set(.72,teacher.root.position.y-.055,rows[0])
 teacher.root.rotation.y=Math.PI
 // Optional, as a browser may still hold the older villagers for a few minutes.
 teacher.atTable?.()
 leaningStick(room)
 // Her stick stands in the gap between the bench and the desk.
 grandmother.position.set(-1.25,-.065,rows[0]+.1)
 grandmother.rotation.y=Math.PI
 // One handwritten mystery for each of the fourteen seated members.
 const paper=new T.MeshStandardMaterial({color:0xfff0cd,roughness:.95})
 const ink=new T.MeshStandardMaterial({color:0x4a3527})
 const seats=[...guests.map(g=>[g.x,g.row]),...daughters.map(g=>[g.x,1]),[.72,0],[-1.25,0],[-.73,2],[-1.34,2]]
 const slips=seats.map(([x,row],i)=>{
  const slip=new T.Group()
  const sheet=new T.Mesh(new T.BoxGeometry(.1,.003,.14),paper)
  slip.add(sheet)
  for(let j=0;j<4;j++){
   const line=new T.Mesh(new T.BoxGeometry(.07-.012*(j%2),.001,.004),ink)
   line.position.set(0,.002,-.04+j*.024);slip.add(line)
  }
  slip.position.set(x+.05,.658,rows[row]-.36)
  slip.rotation.y=.3*Math.sin(i*5)
  slip.visible=false
  room.add(slip)
  return slip
 })
 const quiet={open:0,round:0},target=new T.Vector3()
 let time=0
 function pose(dt,speaker,voice){
  time+=dt
  target.copy(speaker);target.y=0
  for(const p of people){
   // The first long step settles the arms and staggers the breathing.
   p.pose(p.delay||dt,target,time,false,0,voice||quiet,true)
   p.delay=0
  }
  for(const {pose,x} of girls){
   pose.listen(time,Math.atan2(x-speaker.x,rows[1]-speaker.z)*.8)
   pose.speak(voice?voice.open:0)
  }
 }
 return {pose,// first is the slip of the teacher, handed over in a close shot.
  hand(x,first){slips.forEach((s,i)=>{s.visible=s.position.x<x||first&&i===guests.length+daughters.length})}}
}
