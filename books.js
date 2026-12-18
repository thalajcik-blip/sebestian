import {doorDetails,caseDetails} from './cabinet-details.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {smoothstep,lerp}=T.MathUtils
const V=T.Vector3

export function bookPacking(scene,player,wood,audio){
 const table=new T.Group(),cabinet=new T.Group(),door=new T.Group()
 table.position.set(-2.14,.875,4.36)
 scene.add(table)
 table.add(cabinet)
 cabinet.add(door)
 door.position.set(.16,0,-.238)
 const material=(color,options)=>new T.MeshStandardMaterial({color,...options})
 const olive=material(0x69734e,{map:wood,emissive:0x282b1c}),trim=material(0x565c3e),oak=material(0xb78a58,{map:wood,emissive:0x362517})
 const brass=material(0xd7ae65,{emissive:0x483118,metalness:.32,roughness:.38}),paper=material(0xe5cc98)
 function box(parent,m,x,y,z,w,h,d,r=.002){
  const mesh=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m)
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 // The door opens away from the stack. Each shelf receives a single volume.
 box(cabinet,olive,-.157,.34,0,.026,.68,.48)
 for(const s of [-1,1])box(cabinet,olive,0,.34,s*.232,.316,.68,.021)
 for(let i=0;i<5;i++){
  const end=i===0||i===4
  box(cabinet,end?trim:oak,0,.014+.163*i,0,end?.35:.306,.028,end?.495:.45)
 }
 box(door,olive,0,.34,.238,.024,.62,.476)
 const finish=material(0xffffff,{vertexColors:true,roughness:.78})
 function fit(parent,geometry,x,z){
  const mesh=new T.Mesh(geometry,finish)
  mesh.rotation.y=Math.PI/2
  mesh.position.set(x,.34,z)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
 }
 fit(door,doorDetails(),.012,.238)
 fit(cabinet,caseDetails(),0,0)
 const volumes=[0x752f25,0x34493e,0x784929,0x34394b].map((c,i)=>{
  const book=new T.Group(),cover=material(c,{emissive:c,emissiveIntensity:.19})
  const length=.361-.012*i
  cabinet.add(book)
  box(book,paper,0,0,0,.253,.057,length-.015)
  for(const s of [-1,1])box(book,cover,0,s*.032,0,.26,.008,length)
  box(book,cover,.126,0,0,.023,.072,length,.011)
  for(const s of [-1,1]){
   for(const z of [.098,.114])box(book,brass,.137,0,s*z,.002,.058,.004,0)
   box(book,brass,s*.101,.0365,0,.002,.001,length-.046,0)
   box(book,brass,0,.0365,s*(length/2-.024),.204,.001,.002,0)
  }
  box(book,brass,.138,0,0,.002,.017,.017,0).rotation.x=.785
  box(book,brass,0,.037,0,.008,.002,.102,0)
  box(book,brass,0,.037,-.021,.067,.002,.008,0)
  const start=new V(.048+.011*Math.sin(i*4),.036+.072*(3-i),.606+.009*Math.cos(i*2))
  const tilt=.045*Math.cos(4*i)
  book.position.copy(start);book.rotation.y=tilt
  return {book,start,tilt}
 })
 const stance=new V(-1.28,0,4.78),target=new V(),from=new V(),to=new V()
 const grip=new V(),knob=new V(.095,.34,.448)
 player.root.userData.booksPacked=false
 let time=0,busy=false,packed=false
 const near=p=>p.x>-1.71&&p.x<-.27&&p.z>=3.94&&p.z<5.46
 function prompt(p){
  if(busy)return 'Ukládám knihy do almárky…'
  if(!near(p))return ''
  return packed?'✓ Knihy jsou připravené na cestu.':'E　·　Zabalit knihy do almárky'
 }
 function start(){
  if(packed||busy)return
  busy=true
  if(!audio.inCue)audio.once('choose-books','books',false)
 }
 function update(dt){
  if(!busy)return
  const prev=time
  time+=dt
  const ease=(a,b)=>smoothstep(time,a,b)
  const cue=(at,type)=>{if(prev<at&&time>=at)audio.packSound(type)}
  if(prev<3&&time>=3)audio.say('readers','books')
  if(prev<7.62&&time>=7.62)audio.say('packed','books')
  cue(.32,'open')
  door.rotation.y=2.12*(ease(.32,1.05)-ease(6.96,7.63))
  const atDoor=()=>grip.copy(knob).applyQuaternion(door.quaternion).add(door.position)
  const spine=(v,i)=>v.set(.145,.064+i*.163,0)
  const transit=(a,b,u)=>{
   const k=smoothstep(u,0,1)
   grip.lerpVectors(a,b,k)
   grip.x+=.22*Math.sin(Math.PI*k)
   grip.y+=.052*Math.sin(Math.PI*k)
  }
  atDoor()
  if(time<.32){
   const rest=1-ease(0,.32)
   grip.x+=.3*rest;grip.y-=.26*rest
  }
  if(time>=6.58&&time<6.96)transit(spine(from,3),to.copy(grip),(time-6.58)/.38)
  for(const [i,{book,start,tilt}] of volumes.entries()){
   const at=1.17+i*1.4,u=time-at
   if(u<.19){
    if(u>=-.19){
     if(i)spine(from,i-1)
     else from.copy(grip)
     to.copy(start);to.x+=.145
     transit(from,to,(u+.19)/.38)
    }
    continue
   }
   if(prev>=at+1.21)continue
   const lift=smoothstep(u,.19,.54),across=smoothstep(u,.47,.86)
   const slide=smoothstep(u,.86,1.16),seat=smoothstep(u,1.12,1.21)
   const y=.064+i*.163
   book.position.set(lerp(start.x,.377,lift)-.377*slide,
    lerp(start.y,y+.026,lift)+.058*Math.sin(Math.PI*lift)-.026*seat,
    start.z*(1-across))
   book.rotation.y=tilt*(1-lift)
   if(u<=1.21){grip.copy(book.position);grip.x+=.145}
   cue(at+.2,'paper');cue(at+1.18,'place')
  }
  if(time>=7.63){
   const h=ease(8.22,9.12)
   cabinet.position.set(.155*h,.18*h,.075*h)
   cabinet.rotation.z=-.12*h
   to.set(.105,.792,0).applyQuaternion(cabinet.quaternion).add(cabinet.position)
   // Clear the door before reaching across the lid.
   grip.x=lerp(grip.x,.34,ease(7.63,7.88))
   grip.y=lerp(grip.y,.84,ease(7.71,8.07))
   grip.z=lerp(grip.z,0,ease(7.73,8.12))
   grip.lerp(to,ease(8.02,8.22))
  }
  target.copy(grip).add(table.position)
  // Follow the lower shelves with the knees, keeping both feet planted.
  // Shift toward the hinge while opening and closing the door.
  stance.z=4.78-.13*(1-ease(.98,1.36)+ease(6.58,6.96))
  stance.x=-1.28-.045*ease(7.63,8.22)
  if(time<9.12)player.reach(stance,target,.32*(1-smoothstep(grip.y,.03,.49)),-.34,-Math.PI/2,ease(7.78,8.16))
  cue(7.62,'close')
  if(time>=9.12){
   packed=true;busy=false
   table.visible=false
   player.root.userData.booksPacked=true
  }
 }
 function frame(cam){
  if(!busy)return
  const scale=Math.max(1,.95/cam.aspect)
  cam.position.copy(table.position).add(new V(.79,1.63,-.58).multiplyScalar(scale))
  cam.lookAt(table.position.x+.403,1.16+.18*smoothstep(time,8,9),4.56)
 }
 return {prompt,start,update,frame,get busy(){return busy},get packed(){return packed}}
}
