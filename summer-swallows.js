// Swallows gathering on the ridge of house no. 30. Fourteen of them sit still
// all day, so their shadows and matrices never change. Counting them lets
// some arrive and others leave.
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
 const sitting=make(perched(),slots),air=make(flying(),slots),o=new T.Object3D()
 const at=i=>[ridge.x+.02*sin(i*5),ridge.y+.05+.008*sin(i*3),ridge.z+(i-8)*gap+.05*sin(i*7.3)]
 const heading=i=>PI/2+.55*sin(i*2.7)
 // Birds that come, with the moment they land.
 const arrivals=new Map([[1,1.3],[12,2.2],[6,3.4],[16,4.5],[8,5.6],[4,6.8]]),leaving=new Map([[9,2.8],[3,4.9],[15,6.1]])
 function put(mesh,i,x,y,z,yaw,size,bank=0,flap=1,tilt=0){
  o.position.set(x,y,z);o.rotation.set(tilt,yaw,bank,'YXZ');o.scale.set(size,size*flap,size)
  o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 }
 function draw(t){
  for(let i=0;i<slots;i++){
   const [x,y,z]=at(i),here=arrivals.get(i),gone=leaving.get(i)
   const seated=t>=(here??-1)&&t<(gone??Infinity)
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
  sitting.instanceMatrix.needsUpdate=air.instanceMatrix.needsUpdate=true
 }
 // The settled row, as it stays all day.
 function rest(){
  let n=0
  for(let i=0;i<slots;i++){const [x,y,z]=at(i);put(sitting,i,x,y,z,heading(i),quitters.includes(i)?0:1.9);n+=!quitters.includes(i);put(air,i,0,-9,0,0,0)}
  sitting.instanceMatrix.needsUpdate=air.instanceMatrix.needsUpdate=true
  return n
 }
 if(rest()!==total)console.warn('Swallows do not add up')
 return {draw,rest}
}
