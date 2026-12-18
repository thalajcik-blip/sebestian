import * as T from 'three'
import {pollenPosition} from './breeze.js?canopy'

const V=T.Vector3,{sin,cos,PI}=Math
// Trace one wing pair per species in the 416 px journal illustration.
// The thorax is the hinge and the head determines the flight direction.
function wing([cx,cy],[hx,hy],outline){
 const forward=new T.Vector2(hx-cx,hy-cy).normalize()
 const side=new T.Vector2(-forward.y,forward.x)
 const contour=outline.map(([x,y])=>new T.Vector2(x,y))
 const positions=[],uv=[]
 for(const point of contour){
  const offset=point.clone().sub(new T.Vector2(cx,cy))
  const span=Math.abs(offset.dot(side))*.0005
  positions.push(span,span*span*2,offset.dot(forward)*.0005)
  uv.push(point.x/416,1-point.y/416)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(T.ShapeUtils.triangulateShape(contour,[]).flat())
 return g
}

const wingPairs=[
 // Small tortoiseshell: scalloped hindwing and pointed forewing.
 [[170,120],[180,105],[[174,114],[193,109],[223,109],[251,115],[270,129],
  [262,139],[262,149],[252,149],[237,161],[224,167],[211,164],[209,178],
  [201,189],[186,193],[178,201],[165,195],[154,194],[146,184],[150,167],[165,132]]],
 // White: rounded hindwing and dark forewing tip.
 [[288,225],[279,209],[[283,220],[264,214],[234,210],[210,215],[194,227],
  [201,242],[222,263],[239,273],[254,269],[251,289],[262,302],[281,307],
  [302,302],[312,291],[309,271],[291,235]]],
 // Blue: broad rounded wings with a fine light fringe.
 [[130,293],[141,279],[[136,286],[160,281],[193,282],[219,288],[230,297],
  [225,314],[202,336],[180,346],[170,342],[165,362],[148,373],[126,376],
  [107,370],[102,357],[110,333],[126,303]]]
]

export function butterflies(scene,blooms,free,register){
 let seed=762
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const wings=wingPairs.map(args=>wing(...args))
 const map=new T.TextureLoader().load('journal-art/butterflies.png')
 map.colorSpace=T.SRGBColorSpace
 // Compensate for the warm exposure of the village in the close-up.
 const scales=[0xffada2,0xf6f6ef,0xaccaff].map(color=>
  new T.MeshBasicMaterial({side:T.DoubleSide,map,color,alphaTest:.35}))
 const feelers=new T.BufferGeometry().setFromPoints([-1,1].flatMap(s=>[
  new V(s*.001,.001,.017),new V(s*.009,.006,.034)
 ]))
 const filament=new T.LineBasicMaterial({color:0x392919})
 const body=new T.SphereGeometry(1,8,6).scale(.0038,.004,.021)
 const thorax=new T.SphereGeometry(.0048,12,8).translate(0,.001,.010)
 const head=new T.SphereGeometry(.0036,12,8).translate(0,.001,.017)
 const dark=new T.MeshStandardMaterial({color:0x392b24})
 const fuzz=new T.MeshStandardMaterial({color:0x67513a})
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
  const left=new T.Mesh(wings[id],scales[id]),right=left.clone()
  left.scale.x=-1
  insect.add(left,right,new T.Mesh(body,dark),new T.Mesh(thorax,fuzz),new T.Mesh(head,dark),new T.LineSegments(feelers,filament))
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
  let spread=0
  swarm.push((dt,watching,inspecting)=>{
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
   // Let children see the markings even when the insect rests on a flower.
   const showing=inspecting&&watching===insect.position
   spread+=((showing?1:0)-spread)*(1-Math.exp(-dt*12))
   const angle=T.MathUtils.lerp(flap,.26+.19*sin(phase),spread)
   left.rotation.z=-angle
   right.rotation.z=angle
  })
 }
 return (dt,watching,inspecting)=>{for(const move of swarm)move(dt,watching,inspecting)}
}
