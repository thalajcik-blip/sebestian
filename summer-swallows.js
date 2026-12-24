// Swallows gathering on the ridge of house no. 30. Fourteen of them sit still
// all day, so their shadows and matrices never change. Counting them
// has three rounds in which some arrive and others leave.
import * as T from 'three'
import {perched,flying} from './summer-find-models.js'

const {sin,cos,PI}=Math,{smoothstep,lerp}=T.MathUtils
export const ridge={x:-6,y:5.74,z:4.6}
// Where the player looks up from the yard.
export const yardSpot=[1.1,3.7]
export const total=14
export function row(scene){
 const slots=17,gap=.29,quitters=[3,9,15]
 const make=(source,n)=>{
  const m=new T.InstancedMesh(source.geometry,source.material,n)
  m.frustumCulled=false;m.castShadow=false;scene.add(m)
  return m
 }
 const sitting=make(perched(),slots),air=make(flying(),slots+2),o=new T.Object3D()
 // A tall screen has no room for the long row, there every other bird sits
 // on the thatch below the ridge while they are counted.
 let narrow=false
 const at=i=>narrow?[ridge.x+(i%2?.65:.02*sin(i*5)),ridge.y+(i%2?-.45:.05)+.008*sin(i*3),ridge.z+(i-8)*.15+.02*sin(i*7.3)]:[ridge.x+.02*sin(i*5),ridge.y+.05+.008*sin(i*3),ridge.z+(i-8)*gap+.05*sin(i*7.3)]
 const heading=i=>PI/2+.55*sin(i*2.7)
 // One round of counting: who sits there, when somebody lands or leaves and
 // when a bird only flies by.
 let sitters=new Set(),arrivals=new Map(),leaving=new Map(),passing=[]
 const shuffled=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 // Returns the moment when the row is quiet again.
 function plan({from,to,leave,start,every,by}){
  const seats=shuffled([...Array(slots).keys()]),come=to-from+leave
  const events=shuffled([...Array(come).fill(true),...Array(leave).fill(false)])
  sitters=new Set(seats.slice(0,from));arrivals=new Map();leaving=new Map()
  let c=0,l=0
  events.forEach((comes,i)=>{
   const t=start+every*(i+.3*Math.random())
   if(comes)arrivals.set(seats[from+c++],t)
   else leaving.set(seats[l++],t)
  })
  const end=start+every*events.length
  passing=Array.from({length:by},(_,i)=>start+(end-start)*(i+.6)/(by+.4)-1)
  return end+1.7
 }
 function put(mesh,i,x,y,z,yaw,size,bank=0,flap=1,tilt=0){
  o.position.set(x,y,z);o.rotation.set(tilt,yaw,bank,'YXZ');o.scale.set(size,size*flap,size)
  o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 }
 function draw(t){
  for(let i=0;i<slots;i++){
   const [x,y,z]=at(i),here=arrivals.get(i),gone=leaving.get(i)
   const seated=here!==undefined?t>=here:sitters.has(i)&&t<(gone??Infinity)
   const bob=t<Infinity?.012*Math.max(0,sin(t*2.1+i*1.9))**8:0
   put(sitting,i,x,y+bob,z,heading(i),seated?1.9:0)
   // The last second and a half before landing, or the first two after leaving.
   const f=here!==undefined?(here-t)/1.6:gone!==undefined?(t-gone)/2:-1
   if(f>0&&f<=1){
    const away=here!==undefined?1:-1,s=i%2?1:-1
    const px=x+lerp(0,4.2,f)*(i%3?1:-.7),py=y+.12+1.7*smoothstep(f,0,1),pz=z+s*2.6*f*f
    const yaw=Math.atan2(-away*(i%3?1:-.7)*4.2,-away*s*5.2*f)
    put(air,i,px,py,pz,yaw,1.9,.3*s*f,cos(t*34+i)*1.6,-.2*away)
   }else put(air,i,0,-9,0,0,0)
  }
  // Those that fly by come low over the ridge and do not land.
  for(let i=0;i<2;i++){
   const f=(t-(passing[i]??Infinity))/2.4,s=i?-1:1
   if(f>0&&f<1)put(air,slots+i,ridge.x+.25,ridge.y+.5+1.1*(2*f-1)**2,ridge.z+s*(7*f-3.5),s>0?0:PI,1.9,.25*sin(f*9),cos(t*34)*1.6)
   else put(air,slots+i,0,-9,0,0,0)
  }
  sitting.instanceMatrix.needsUpdate=air.instanceMatrix.needsUpdate=true
 }
 // The settled row, as it stays all day.
 function rest(){
  let n=0
  for(let i=0;i<slots;i++){const [x,y,z]=at(i);put(sitting,i,x,y,z,heading(i),quitters.includes(i)?0:1.9);n+=!quitters.includes(i);put(air,i,0,-9,0,0,0)}
  for(let i=0;i<2;i++)put(air,slots+i,0,-9,0,0,0)
  sitting.instanceMatrix.needsUpdate=air.instanceMatrix.needsUpdate=true
  return n
 }
 if(rest()!==total)console.warn('Swallows do not add up')
 return {plan,draw,rest,narrow(on){narrow=on}}
}
