import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {dressed} from './village-cloth.js'

const {sin,cos,PI,atan2}=Math
const {smoothstep,clamp,damp}=T.MathUtils
const V=T.Vector3
export async function roadman(scene,onProgress){
 const {scene:model}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync('tomas.glb?collar',onProgress)
 dressed(model)
 const root=new T.Group()
 root.name='Tomáš'
 scene.add(root)
 function joint(parent,x,y,z,...names){
  const pivot=new T.Group()
  pivot.position.set(x,y,z)
  parent.add(pivot)
  for(const name of names){
   const mesh=model.getObjectByName(name)
   mesh.castShadow=mesh.receiveShadow=true
   pivot.attach(mesh)
  }
  return pivot
 }
 const body=joint(root,0,.98,0,'shirt','braces','collar')
 const head=joint(body,0,.56,0,'head','cap','hair')
 joint(root,0,0,0,'waist')
 const limbs=[-1,1].map(s=>{
  const shoulder=joint(body,s*.19,.421,0,'sleeve'+s)
  const elbow=joint(shoulder,s*.062,-.27,.012,'forearm'+s)
  const wrist=joint(elbow,s*.01,-.298,.062,'hand'+s)
  const leg=joint(root,s*.11,.91,0,'leg'+s)
  const ankle=joint(leg,s*.023,-.74,s*.035,'boot'+s)
  return {s,shoulder,elbow,wrist,leg,ankle}
 })
 const palm=new T.Object3D()
 limbs[0].wrist.add(palm)
 palm.position.set(.007,-.105,.02)
 const home=new V(-2.78,0,-6.54),p=root.position.copy(home)
 root.rotation.y=.98
 let time=0,phase=0,pace=0,greet=0,noticed=false
 const direction=new V()
 let hail=false
 // Films place him elsewhere and let him wave for as long as they need.
 function stage(x,z){home.set(x,0,z);p.copy(home);noticed=true}
 // One intentional beat per thought. The forearm follows the shoulder
 // and the wrist settles last. All times are seconds into meeting.mp3.
 const beats=[
  [20.7,21.6,22.9,1,.46],
  [25.1,26.4,28.8,-1,.76],
  [29.8,31.6,33.2,1,.46],
  [33.6,34.9,37,-1,.86],
  [51.6,52.8,54.95,1,.74],
  [69.9,71,72.8,-1,.38],
  [73.65,75.2,77.9,1,.57]
 ]
 function pulse(t,start,peak,end){
  return smoothstep(t,start,peak)*(1-smoothstep(t,peak,end))
 }
 function gesture(t,side){
  let amount=0
  for(const [a,b,c,s,strength] of beats){
   if(t>=a&&t<c)amount+=strength*pulse(t,a,b,c)*(s===side?1:.14)
  }
  return amount
 }
 function update(dt,player,talk){
  if(!dt)return
  time+=dt
  const d=p.distanceTo(player),busy=talk>=0
  if(!noticed&&d<4.2){noticed=true;greet=1.55}
  if(!busy&&d>5.6)noticed=false
  if(hail){noticed=true;greet=Math.max(greet,.85)}
  const returning=!noticed&&p.distanceTo(home)>.03
  const step=noticed&&d>1.65&&p.distanceTo(home)<.82&&!busy
  direction.subVectors(returning?home:player,p)
  const yaw=noticed||returning?atan2(direction.x,direction.z):.98+.23*sin(time*.45)
  const diff=yaw-root.rotation.y,turn=atan2(sin(diff),cos(diff))
  root.rotation.y+=clamp(turn,-2.8*dt,2.8*dt)
  const walking=(returning||step)&&Math.abs(turn)<.36
  pace=damp(pace,walking?1:0,12,dt)
  const distance=walking?Math.min(.86*pace*dt,direction.length()):0
  if(distance)p.addScaledVector(direction.normalize(),distance)
  phase+=distance*2*PI/.87
  const wave=sin(phase)*pace
  greet=Math.max(0,greet-dt)
  const hello=busy?0:smoothstep(greet,0,.46)*(1-smoothstep(greet,1,1.55))
  const receive=busy?smoothstep(talk,0,.85)*(1-smoothstep(talk,1.6,2.8)):0
  const nod=pulse(talk,18.75,19.12,19.7)+.8*pulse(talk,70,70.48,71.25)+.6*pulse(talk,77.6,78.25,79.18)
  const question=pulse(talk,25.1,26.2,28.8)+pulse(talk,33.45,35.35,37.18)+pulse(talk,49.88,51.58,54.75)
  const lean=gesture(talk,1)-gesture(talk,-1)
  body.rotation.set(.02+.013*sin(time*2.7)+.035*pace+.023*nod,.047*wave-.037*lean,.012*sin(time*1.6))
  body.position.y=.98+.003*sin(time*2.7)-.019*wave*wave
  head.rotation.set(.05+(busy?.014:.048)*sin(time*1.9)+.14*hello+.22*receive+.084*nod-.046*question,
   noticed?clamp(turn,-.52,.52):.23*sin(.86*time),(busy?.01:.024)*sin(time*1.8)+.055*question)
  for(const {s,shoulder,elbow,wrist,leg,ankle} of limbs){
   const lift=Math.max(0,s*cos(phase))*pace
   leg.rotation.x=-s*.235*wave
   leg.position.y=.91+.047*lift-.024*wave*wave
   ankle.rotation.x=-leg.rotation.x+.19*lift
   const greetArm=s===1?hello:0,take=s===-1?receive:0
   const raise=gesture(talk,s),bend=gesture(talk-.11,s),turnPalm=gesture(talk-.21,s)
   shoulder.rotation.set(.095+s*.21*wave-.62*greetArm-.44*take-.18*raise,-s*.11*raise,s*(.04+.29*greetArm+.085*raise))
   elbow.rotation.x=-.19-.12*pace-1.6*greetArm-1.01*take-1.03*bend
   wrist.rotation.set(.08-.31*take-.16*turnPalm,.23*s+.42*take-.61*s*turnPalm,.21*sin(time*12)*greetArm+.09*s*turnPalm)
  }
 }
 return {root,palm,update,stage,hail(on){hail=on},position:p}
}
