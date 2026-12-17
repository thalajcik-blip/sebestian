import * as T from 'three'
import {pollenPosition} from './breeze.js?canopy'

const V=T.Vector3,{sin,cos,PI}=Math
// Forewing and hindwing fans with dark veins and a pale outer fringe.
function wing(color){
 const points=[],colors=[]
 function triangle(a,b,c,tint){
  points.push(...a,...b,...c)
  const rgb=new T.Color(tint)
  colors.push(...rgb,...rgb,...rgb)
 }
 for(const outline of [
  [[2,-4],[15,-24],[26,-26],[34,-21],[38,-14],[39,-6],[34,0],[22,3],[2,1]],
  [[2,0],[34,-4],[43,2],[49,16],[50,29],[46,34],[36,33],[21,26],[2,7]]
 ]){
  const origin=new V(.001,0,0)
  const edge=outline.map(([x,z])=>new V(x*.001,x*x*.000002,z*.001))
  for(let i=1;i<edge.length;i++){
   const a=edge[i-1],b=edge[i],mid=a.clone().lerp(b,.5)
   const dark=0x2a2022
   const spot=(p,r)=>p.clone().multiplyScalar(r).add(new V(0,.00022,0))
   const root=spot(mid,.13)
   const innerA=spot(a,.78),innerB=spot(b,.78)
   triangle(origin,innerA,root,dark)
   triangle(origin,root,innerB,dark)
   triangle(innerA,a,b,dark)
   triangle(innerA,b,innerB,dark)
   triangle(root,innerA,innerB,color)
   triangle(spot(mid,.83),spot(a.clone().lerp(mid,.54),.93),spot(b.clone().lerp(mid,.54),.93),0xfff6d2)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

export function butterflies(scene,blooms,free,register){
 let seed=762
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const wings=[0xff9928,0xfff7ce,0x64bfff].map(wing)
 const scales=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const body=new T.SphereGeometry(1,8,6).scale(.0038,.004,.021)
 const dark=new T.MeshStandardMaterial({color:0x261815})
 const swarm=[],reserved=new Set()
 const scratch=new V()
 const clear=(x,z)=>free(x,z)&&free(x+.09,z)&&free(x-.09,z)&&free(x,z+.09)&&free(x,z-.09)
 for(const [x,z,id] of [[1.9,7,0],[-2,5,1],[2,2,2],[-3,-4,0],[3,-6,1],[-3,-11,2]]){
  const home=new V(x,.45,z)
  const local=blooms.filter(p=>clear(p.x,p.z)&&p.x*x>0&&p.distanceTo(home)<4.8&&!reserved.has(p))
  local.sort((a,b)=>a.distanceToSquared(home)-b.distanceToSquared(home))
  if(local.length<2)continue
  const insect=new T.Group()
  insect.name='Butterfly'
  const left=new T.Mesh(wings[id],scales),right=left.clone()
  left.scale.x=-1
  insect.add(left,right,new T.Mesh(body,dark))
  insect.scale.setScalar(.91+.25*rand())
  scene.add(insect)
  register?.(insect,id)
  let from=local[0],to=from,elapsed=0,duration=0,phase=rand()*6.28,rest=false
  let height,turn,beats
  function path(p,a,b,u){
   p.lerpVectors(a,b,u*u*(3-2*u))
   const sway=turn*sin(PI*u)*(.8+.32*sin(4*PI*u))
   const angle=Math.atan2(to.x-from.x,to.z-from.z)
   p.x+=cos(angle)*sway
   p.z-=sin(angle)*sway
  }
  function depart(){
   from=to
   reserved.delete(from)
   const choices=local.filter(p=>{
    if(p===from||reserved.has(p)||p.distanceTo(from)>4.4)return false
    for(let i=1;i<10;i++){
     scratch.lerpVectors(from,p,i*.1)
     if(!clear(scratch.x,scratch.z))return false
    }
    return true
   })
   to=choices[Math.floor(rand()*choices.length)]||from
   reserved.add(to)
   duration=2.1+from.distanceTo(to)*.69+rand()*.85
   height=.42+rand()*.52
   turn=(rand()>.5?1:-1)*(.23+.35*rand())
   // Test the curved path as well as the direct line between the flowers.
   for(let attempt=0;attempt<5;attempt++){
    let safe=true
    for(let i=1;i<40;i++){
     path(scratch,from,to,i/40)
     if(!clear(scratch.x,scratch.z)){safe=false;break}
    }
    if(safe)break
    turn=attempt===4?0:-turn*.68
   }
   beats=5.1+rand()*2.2
   rest=false
  }
  depart()
  elapsed=duration*rand()*.85
  const start=new V(),end=new V(),previous=new V()
  swarm.push((dt,watching)=>{
   // Let the wings keep beating at their natural rate while the flight slows.
   elapsed+=dt*(watching===insect.position ? .36 : 1)
   if(elapsed>=duration){
    elapsed=0
    if(rest)depart()
    else {rest=true;duration=1.6+rand()*3.4}
   }
   const u=rest?1:elapsed/duration,arc=sin(PI*u)
   const flight=T.MathUtils.smoothstep(arc,0,.42)
   pollenPosition(from,start)
   pollenPosition(to,end)
   previous.copy(insect.position)
   const p=insect.position
   path(p,start,end,u)
   p.y+=.007+arc*(height+.089*sin(6*PI*u)+.033*sin(14*PI*u))
   const yaw=Math.atan2(p.x-previous.x,p.z-previous.z)
   const diff=yaw-insect.rotation.y
   insect.rotation.y+=Math.atan2(sin(diff),cos(diff))*flight*(1-Math.exp(-dt*9))
   insect.rotation.order='YXZ'
   insect.rotation.x=-.24*cos(PI*u)*flight
   insect.rotation.z=turn*.52*sin(4*PI*u)*flight
   phase+=dt*2*PI*(.48+flight*beats)
   const flap=T.MathUtils.lerp(1.04+.29*sin(phase),.42+.86*sin(phase),flight)
   left.rotation.z=-flap
   right.rotation.z=flap
  })
 }
 return (dt,watching)=>{for(const move of swarm)move(dt,watching)}
}
