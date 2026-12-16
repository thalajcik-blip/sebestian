import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const V=T.Vector3,{sin,cos,PI}=Math
const plumage=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})

function songbird(coat,breast){
 const bird=new T.Group()
 const parts=[]
 function oval(color,x,y,z,w,h,d,pitch=0,roll=0){
  const g=new T.SphereGeometry(1,12,8).scale(w,h,d).rotateX(pitch).rotateZ(roll).translate(x,y,z)
  const rgb=new T.Color(color),colors=[]
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...rgb)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(g)
 }
 function join(parent,x,y,z){
  const mesh=new T.Mesh(mergeGeometries(parts),plumage)
  parts.length=0
  mesh.castShadow=mesh.receiveShadow=true
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 const dark=0x302728
 oval(coat,0,0,0,.048,.051,.081,-.36)
 oval(0xf1dfbc,0,-.013,.014,.044,.044,.065,-.36)
 oval(breast,0,.008,.049,.043,.045,.04)
 for(const s of [-1,1]){
  oval(dark,.014*s,-.056,.002,.003,.026,.003,-.2)
  oval(0x563e26,.014*s,-.079,.012,.004,.002,.016)
 }
 const body=join(bird,0,.081,0)
 oval(coat,0,.006,0,.039,.037,.039)
 oval(breast,0,-.009,.015,.037,.029,.033)
 oval(dark,0,.005,.046,.009,.007,.024,.1)
 for(const s of [-1,1]){
  oval(dark,.032*s,.01,.022,.006,.006,.006)
  oval(0xffffff,.036*s,.012,.024,.0016,.0016,.0016)
 }
 const head=join(body,0,.052,.054)
 for(let i=-2;i<=2;i++)oval(dark,i*.009,0,-.043,.009,.005,.058)
 const tail=join(body,0,-.012,-.048)
 const wings=[-1,1].map(s=>{
  oval(coat,s*.05,0,0,.065,.016,.045)
  for(let j=0;j<7;j++){
   oval(j===4?0xd9c69e:dark,s*(.092+.007*j),0,(j-3)*.011,.062-.004*Math.abs(j-3),.007,.009)
  }
  return join(body,s*.032,.017,.007)
 })
 return {bird,body,head,tail,wings}
}

export function songbirds(scene,branches,fence,debug=false,onAlarm){
 if(!fence.length||branches.length<4)return ()=>{}
 const occupied=new Set(),flock=[]
 let seed=381,time=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
 const colors=[[0x825632,0xea7835],[0x454954,0xefce58],[0x725542,0xd4b484],[0x406281,0xf2d780]]
 for(const [id,palette] of colors.entries()){
  const {bird,body,head,tail,wings}=songbird(...palette)
  scene.add(bird)
  let seat=id===0?fence.find(p=>p.x===1.75)||fence[0]:branches[id-1]
  occupied.add(seat)
  bird.position.copy(seat)
  bird.rotation.y=seat.x>0?-.95:1.04
  let wait=[13,1.3,4.7,7.8][id],airborne=false,elapsed=0,duration=0,phase=rand()*6
  const path=new T.CubicBezierCurve3(),next=new V()
  function depart(player,alarm){
   const available=p=>!occupied.has(p)&&distance(p,player)>3.15
   const options=branches.filter(available)
   const rails=fence.filter(p=>available(p)&&![...occupied].some(q=>fence.includes(q)&&distance(p,q)<1.5))
   const visit=!alarm&&!fence.includes(seat)&&rails.length&&rand()<.48
   const choices=visit?rails:options
   if(!choices.length)return
   if(alarm)choices.sort((a,b)=>distance(b,player)-distance(a,player))
   const target=alarm?choices[0]:choices[Math.floor(rand()*choices.length)]
   occupied.delete(seat)
   occupied.add(target)
   seat=target
   path.v0.copy(bird.position)
   path.v3.copy(seat)
   // Cross the lane over the gate and well roof, clear of the house eaves.
   const peak=Math.max(5.15,seat.y+.85,bird.position.y+.9,Math.abs(seat.z-bird.position.z)>10?6.6:0)
   path.v1.lerpVectors(path.v0,seat,.23)
   path.v2.lerpVectors(path.v0,seat,.77)
   path.v1.x*=.42;path.v2.x*=.42
   path.v1.y=peak;path.v2.y=peak-.32
   duration=.62+path.v0.distanceTo(seat)/(alarm?6.6:5.1)
   elapsed=0;airborne=true
   if(debug)console.info('Bird',id,alarm?'startled':'flight',fence.includes(seat)?'fence':'tree',duration)
  }
  flock.push((dt,player)=>{
   const alarm=distance(player,bird.position)<2.85
   if(airborne&&fence.includes(seat)&&distance(player,seat)<2.85)depart(player,true)
   else if(!airborne){
    wait-=dt
    if(alarm)onAlarm?.()
    if(wait<=0||alarm)depart(player,alarm)
   }
   let spread=0,pitch=0
   if(airborne){
    elapsed+=dt
    const u=Math.min(1,elapsed/duration),t=u*(1.55-.55*u)
    path.getPoint(t,bird.position)
    path.getTangent(t,next)
    bird.rotation.y=Math.atan2(next.x,next.z)
    pitch=-.39-.7*next.y
    spread=T.MathUtils.smoothstep(u,0,.06)*(1-T.MathUtils.smoothstep(u,.91,1))
    if(u>=1){
     airborne=false
     wait=3.5+rand()*5.5
     if(debug)console.info('Bird',id,'landed',...seat)
    }
   }
   phase+=dt*(44+id*2)
   const idle=time*2.7+id*7
   head.rotation.y=(1-spread)*.72*Math.tanh(3*sin(idle*.72))
   head.rotation.x=(1-spread)*.2*sin(idle)
   body.rotation.x=pitch*spread+.045*sin(idle)*(1-spread)
   tail.rotation.x=-.24+.13*sin(idle*1.45)
   for(let j=0;j<2;j++){
    const side=j?1:-1
    wings[j].rotation.set(0,side*1.46*(1-spread),side*((-.21+.96*sin(phase))*spread-.27*(1-spread)),'YZX')
   }
  })
 }
 return (dt,player)=>{
  time+=dt
  for(const update of flock)update(dt,player)
 }
}
