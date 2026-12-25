import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,exp}=Math
const {lerp,smoothstep,clamp}=T.MathUtils
const fur=0xdf833e,cream=0xffecd0,stripe=0x994523,black=0x352119
const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t)
const bell=x=>exp(-x*x)

// Closed rings in millimetres. Share vertices across the seam for smooth normals.
function surface(rows,n,sample,reverse=false){
 const positions=[],colors=[],indices=[]
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const [x,y,z,c]=sample(j,i*2*PI/n)
  positions.push(x*.001,y*.001,z*.001)
  colors.push(...new T.Color(c))
  if(j){
   const a=j*n+i,b=j*n+(i+1)%n
   if(reverse)indices.push(a-n,a,b-n,b-n,a,b)
   else indices.push(a-n,b-n,a,b-n,b,a)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}

// The kitten of chapter I is the same cat, grown up by chapter II. It is
// smaller overall, with a large head and eyes on a short body, short legs and
// a short tail.
const grown={size:1,head:1,eyes:1,length:1,legs:1,tail:1,speed:.61,voice:1}
const young={size:.53,head:1.36,eyes:1.24,length:.8,legs:.8,tail:.68,speed:.46,voice:1.36}

function tabby(scene,shape){
 const root=new T.Group()
 root.name='Yard cat'
 root.scale.setScalar(shape.size)
 scene.add(root)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 function mesh(parent,...parts){
  const m=new T.Mesh(parts.length===1?parts[0]:mergeGeometries(parts),material)
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 // Rump, flank, rib cage and bib. The upper chest follows the head.
 const body=new T.Group()
 root.add(body)
 const profile=new T.CatmullRomCurve3([
  [-260,0,9],[-245,50,8],[-205,86,7],[-151,99,5],[-79,86,-1],
  [-25,83,-4],[58,91,-6],[120,88,0],[161,81,12],[196,65,41],[214,56,78],[220,0,119]
 ].map(p=>new T.Vector3(...p)))
 function torso(lift){
  return surface(121,48,(i,a)=>{
   const {x:z,y:r,z:mid}=profile.getPoint(i/120)
   const h=cos(a),x=r*sin(a)
   const bend=smoothstep(i/120,.58,.94)
   const angle=bend*lift*.88
   const y=mid*lift+r*h*1.08*cos(angle)
   const depth=z-r*h*sin(angle)+bend*32*(1-lift)
   const side=abs(sin(a))
   const wave=z+side*side*(16+9*sin(z*.05))+4*sin(5*a+z*.08)
   const bar=smoothstep(cos(wave*.151),.36,.96)*smoothstep(h+.19*cos(z*.083),-.34,.26)
   const saddle=blend(fur,stripe,.84*bar+.12*smoothstep(h,.6,1))
   const bib=smoothstep(z-abs(x)*.68-(mid+r*h)*.64,121,147)
   return [x,y,depth,blend(saddle,cream,Math.max(bib,smoothstep(-h,.65,.98)*.79))]
  },true)
 }
 const trunk=torso(1),lowered=torso(-.78)
 for(const key of ['position','normal'])trunk.morphAttributes[key]=[lowered.attributes[key]]
 const chest=mesh(body,trunk)
 chest.scale.z=shape.length

 // Sculpt the muzzle, bridge and cheek pads into the skull itself.
 const skull=new T.CatmullRomCurve3([
  [-65,0,23],[-60,28,21],[-48,55,11],[-28,77,2],[-9,85,-2],
  [13,81,-4],[38,70,-5],[56,49,-6],[66,25,-5],[69,0,-6]
 ].map(p=>new T.Vector3(...p)))
 const face=surface(43,88,(i,a)=>{
  const {x:y,y:r,z:mid}=skull.getPoint(i/42)
  const x=r*sin(a),u=abs(x),f=cos(a)
  let z=mid+r*f*.89
  const pad=bell((u-17)/23)*bell((y+27)/18)
  const bridge=bell(x/16)*bell((y+6)/28)
  const socket=bell((u-33)/17)*bell((y-9)/12)
  z+=smoothstep(f,0,.7)*(21*pad+14*bridge-5*socket+18*bell((y+49)/15)*bell(x/29))
  const blaze=smoothstep(35-u+.44*(-y-20)+5*sin(u*.12),-4,5)*smoothstep(-y+5*bell(x/10),9,22)
  const brow=abs(u-9-.32*(y-25))
  const mark=Math.max(bell(brow/4.7),bell((brow-18)/5)*.8)*smoothstep(y+7*cos(x*.21),19,40)
  const cheek=bell((y+14-.32*(u-61))/4)+bell((y+28-.32*(u-61))/4)
  const bars=Math.max(mark,cheek*smoothstep(u,48,74))*smoothstep(f,-.5,.4)
  const coat=blend(fur,stripe,Math.min(1,.93*bars+.34*socket))
  return [x,y,z,blend(coat,cream,Math.max(blaze*smoothstep(f,.15,.65),smoothstep(-y,43,61)))]
 })
 const parts=[face],lids=[]
 // Fit the mouth and whisker roots to the actual cheek surface.
 const skin=new T.Mesh(face,material),ray=new T.Raycaster()
 ray.ray.direction.set(0,0,-1)
 function muzzle(x,y){
  ray.ray.origin.set(x*.001,y*.001,.15)
  return [x,y,ray.intersectObject(skin,false)[0].point.z*1000+.5]
 }
 function dot(list,c,x,y,z,w,h,d){
  list.push(surface(9,14,(j,a)=>{
   const b=PI*(j/8-.5)
   return [x+w*cos(b)*sin(a),y+h*sin(b),z+d*cos(b)*cos(a),c]
  }))
 }
 function line(c,points,width){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const g=new T.TubeGeometry(curve,10,width,5,false).scale(.001,.001,.001)
  g.deleteAttribute('uv')
  const colors=[]
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...new T.Color(c))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(g)
 }
 for(const s of [-1,1]){
  // A cupped inner ear and rolled rim taper into a softly rounded tip.
  parts.push(surface(19,32,(i,a)=>{
   const t=i/18,u=sin(a),f=cos(a),w=34*(1-t)**.74
   const hollow=smoothstep(f,.3,.65)*smoothstep(t,.16,.37)*(1-smoothstep(t,.82,.98))
   const x=s*(48+20*t-6*sin(PI*t))+w*u
   const y=26+81*t-8*s*u*(1-t)
   const z=-9-6*t+f*w*.78-13*hollow*(1-t)+s*u*w*.18
   return [x,y,z,blend(blend(fur,stripe,.5*t),0xe99482,hollow)]
  }))
  // Almond-shaped eyes follow the cheek angle. Scale about their centres to blink.
  lids.push(surface(13,40,(i,a)=>{
   const q=i/12,u=sin(a)*q,h=cos(a)*q
   const x=16*shape.eyes*u,y=11*shape.eyes*h*(1-.39*abs(u))+s*x*.19
   const pupil=1-smoothstep(abs(x)/shape.eyes**2+4*h*h,2.7,4.4)
   const iris=blend(0xc9d86b,0x698237,(h+1)*.5)
   const color=blend(blend(iris,black,pupil),black,smoothstep(q,.8,.93))
   return [s*33+x,y,64-s*x*.41+7*(1-q*q)-y*.1,color]
  }))
  dot(lids,0xfff8dd,s*33-4,3.8,70+s*1.65,2.4,2.4,1.3)
  for(let j=0;j<3;j++){
   const y=-24-4*j
   line(0xffe6bf,[muzzle(s*21,y),[s*61,y+6-4*j,97],[s*(118-6*j),y+17-13*j,88]],.62)
   dot(parts,0xac6742,...muzzle(s*(14+j*4),y),1.25,1.1,1)
  }
  line(0x653628,Array.from({length:10},(_,i)=>muzzle(s*i*2.7,-31-5*sin(PI*i/9))),1.2)
 }
 parts.push(surface(9,20,(i,a)=>{
  const t=i/8,w=12*Math.sin(PI*t)**.48*(.5+.65*t)
  return [w*sin(a),-24+13*t,92+w*cos(a)*.56,blend(0x71352b,0xcb7768,t)]
 }))
 line(0x653628,[muzzle(0,-22),muzzle(0,-26),muzzle(0,-31)],1)
 const head=mesh(body,...parts)
 head.scale.setScalar(shape.head)
 const eyes=mesh(head,...lids)
 eyes.position.y=.009
 const jaw=[]
 dot(jaw,0x51231f,0,0,86,16,8,8)
 dot(jaw,0xe68c85,0,-3,89,11,4,3)
 const mouthMesh=mesh(head,...jaw)
 mouthMesh.position.y=-.04
 // Each leg runs from the toes to the shoulder or haunch without a paw seam.
 // Rows give height, width, depth, forward offset and travel with the foot.
 const legs=[],sides=28
 for(const s of [-1,1])for(const front of [true,false]){
  const rows=[
   [1,0,0,13,1],[2,24,33,13,1],[8,30,40,13,1],[18,30,39,12,1],
   [26,27,34,10,1],[34,23,26,4,1],[43,20,21,0,1],[57,20,21,-2,.99],
   [70,21,22,-3,.95],[86,21,23,-4,.89],
   ...(front?[[119,23,25,-6,.62],[151,26,31,-10,.4],[182,31,42,-5,.21],
    [215,34,48,1,.08],[251,28,40,2,0],[270,0,0,1,0]]:
    [[112,24,27,-24,.72],[133,28,32,-21,.58],[154,35,43,-5,.41],
     [180,41,57,9,.25],[215,44,65,6,.1],[248,39,59,-2,0],[275,25,40,-3,0],[287,0,0,0,0]])
  ]
  const g=surface(rows.length,sides,(j,a)=>{
   const [y,w,d,z]=rows[j],x=w*sin(a)
   const toe=smoothstep(cos(a),.3,.9)*(1-smoothstep(y,19,32))
   const grooves=bell((abs(x)-9)/2.8)*toe
   const sock=1-smoothstep(y+4*sin(3*a+s)+s*6,39,55)
   const bars=.49*bell((y-86-6*cos(a))/6)+.38*bell((y-116-9*cos(a))/7)
   const inset=(front?14:11)*smoothstep(y,143,242)
   return [x-s*inset,y-3*grooves,z+d*cos(a)-4*grooves,blend(blend(fur,stripe,bars),cream,sock)]
  })
  const limb=mesh(root,g)
  limb.position.set(s*.059,0,(front?.142:-.156)*shape.length)
  const p=g.attributes.position
  p.setUsage(T.DynamicDrawUsage)
  legs.push({limb,front,s,g,p,rows,rest:p.array.slice()})
 }
 // Transport a circular section along the tail without twisting the stripes.
 const path=Array.from({length:26},()=>new T.Vector3())
 const axis=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3()
 const tube=surface(path.length,14,(i,a)=>{
  const band=smoothstep(cos(i*1.35+.24*sin(a)),.03,.82)
  return [0,0,0,i>=21?cream:blend(fur,stripe,band)]
 },true)
 const tail=mesh(root,tube)
 tail.frustumCulled=false
 const points=tube.attributes.position
 points.setUsage(T.DynamicDrawUsage)
 return {root,head,body,pose(t,stand,walk,step,look,mouth,drink){
  body.position.y=lerp(.102,.226,stand)+.003*sin(3*t)+.006*walk*sin(step*2)
  body.scale.y=.94+.06*stand+.014*sin(3*t)
  head.position.y=lerp(.045+.054*stand+.04*look,-.086+.007*sin(t*13),drink)
  head.rotation.x=.18*(1-stand)-.32*look+.055*walk*sin(step*2)
  chest.morphTargetInfluences[0]=clamp((.138-head.position.y)/.224,0,1)
  head.position.z=.207*shape.length+.06*(shape.head-1)+.058*drink
  eyes.scale.y=.08+.92*Math.max(stand,look)*smoothstep(abs(sin(1.34*t)),0,.12)
  mouthMesh.scale.y=mouth
  mouthMesh.visible=mouth>.03
  for(const {limb,s,front,g,p,rest,rows} of legs){
   limb.scale.y=lerp(1,shape.legs,stand)
   const phase=step+(s<0?PI:0)+(front?PI*.77:0)
   const offset=(1-stand)*(front?.17:.085)-.079*walk*cos(phase)
   const lift=walk*.053*Math.max(0,sin(phase))
   for(let j=0;j<rows.length;j++){
    const [y,,,z,travel]=rows[j]
    const height=lift+(body.position.y-.226-lift)*Math.max(0,(y-40)/186)
    // Rotate the foreleg cross sections as the paws stretch out on the ground.
    const tilt=(front?1.26:.73)*(1-stand)*smoothstep(y,32,90)
    const dy=sin(tilt),dz=cos(tilt)-1
    for(let i=j*sides;i<(j+1)*sides;i++){
     const depth=rest[3*i+2]-z*.001
     p.setXYZ(i,rest[3*i],rest[3*i+1]+height+dy*depth,rest[3*i+2]+travel*offset+dz*depth)
    }
   }
   p.needsUpdate=true
   g.computeVertexNormals()
  }
  // Shorter legs carry the body lower once it stands.
  body.position.y-=.226*(1-shape.legs)*stand
  path[0].set(0,body.position.y+.025,-.214*shape.length)
  for(let i=1;i<path.length;i++){
   const u=Math.min(i/22,1),a=2.65*u+.36*sin(t*2.7)*u*u
   const tilt=lerp(-.89*(1-smoothstep(u,0,.44)),.27+1.02*sin(u*2.9),stand)
   const d=(i>22?.006:.021)*shape.tail
   const prev=path[i-1]
   path[i].set(prev.x+d*cos(tilt)*sin(a),Math.max(.024,prev.y+d*sin(tilt)),prev.z-d*cos(tilt)*cos(a))
  }
  across.set(1,0,0)
  for(let i=0;i<path.length;i++){
   axis.subVectors(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]).normalize()
   up.crossVectors(axis,across).normalize()
   across.crossVectors(up,axis)
   const r=i>22?[.014,.01,0][i-23]:.026-.009*i/22
   const {x,y,z}=path[i]
   for(let j=0;j<14;j++){
    const a=2*PI*j/14,h=r*cos(a),w=r*sin(a)
    points.setXYZ(i*14+j,x+up.x*h+across.x*w,y+up.y*h+across.y*w,z+up.z*h+across.z*w)
   }
  }
  points.needsUpdate=true
  tube.computeVertexNormals()
 }}
}

export function yardCat(scene,free,meow,debug=false,kitten=false){
 const shape=kitten?young:grown
 const {root,head,body,pose}=tabby(scene,shape)
 let petting=false
 const p=root.position.set(.92,0,6.94),sunAngle=-1.05
 root.rotation.y=sunAngle
 // A short circuit between the sunny patch and the gate, clear of the bench.
 const route=[[.92,6.94],[.34,5.63],[-.47,4.4],[.29,3.55],[1.16,4.81],[1.21,6.1]]
 // Branch off the normal walk at the gate and return along the same path.
 let thirsty=false,detour=0,drink=0
 const path=[route[3],[-1.39,1.88],[-1.88,1.99],[-1.39,1.88],route[3]]
 let time=0,next=12,target=0,stand=0,walk=0,step=0,look=0,close=false,last=-10
 pose(0,0,0,0,0,0,0)
 function update(dt,player){
  if(!dt)return
  time+=dt
  const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz)
  if(d>2.45)close=false
  if(d<1.58&&!close){
   close=true
   if(time-last>4){
    last=time
    meow(p,player,shape.voice)
   }
  }
  if(!target&&(thirsty||time>=next)){
   target=1
   if(debug)console.info('Cat stroll',time)
  }
  const moving=target!==0
  stand=clamp(stand+(moving?1:-1)*dt*1.65,0,1)
  if(thirsty&&target===3&&!detour)detour=1
  drink=Math.max(0,drink-dt)
  const [x,z]=detour?path[detour]:route[target%route.length]
  const angle=drink?Math.atan2(-.3,.224):moving?Math.atan2(x-p.x,z-p.z):sunAngle
  const diff=angle-root.rotation.y
  root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5))*stand
  const ahead=dx*sin(angle)+dz*cos(angle)
  const go=!petting&&moving&&!drink&&stand===1&&(thirsty||detour||d>.66||ahead<0)&&cos(diff)>.65
  walk=lerp(walk,go?1:0,1-Math.exp(-dt*10))
  if(go){
   const stride=shape.speed*walk*dt
   const nx=p.x+stride*sin(angle),nz=p.z+stride*cos(angle)
   if(free(nx,nz))p.set(nx,0,nz)
   step+=stride*2*PI/(.37*shape.size)
   if(Math.hypot(x-p.x,z-p.z)<.045){
    if(detour){
     if(detour===2){drink=5;thirsty=false}
     if(++detour===path.length){detour=0;target=4}
    }else if(++target>route.length){
     target=0
     next=time+18+Math.random()*17
     if(debug)console.info('Cat resting',time,p.x,p.z)
    }
   }
  }
  look=lerp(look,close?1:0,1-Math.exp(-dt*7))
  const turn=Math.atan2(dx,dz)-root.rotation.y
  head.rotation.y=look*clamp(Math.atan2(sin(turn),cos(turn)),-1.12,1.12)+.09*sin(time*1.4)
  const bend=smoothstep(Math.min(drink,5-drink),0,.55)
  pose(time,smoothstep(stand,0,1),walk,step,look,sin(PI*clamp((time-last)/.73,0,1)),bend)
  if(petting){head.rotation.x-=.21;head.rotation.z=.12*sin(time*6)}else head.rotation.z=0
  if(drink){
   head.rotation.y*=1-bend
   head.rotation.x=lerp(head.rotation.x,.82+.07*sin(time*13),bend)
  }
 }
 return {update,position:p,pet(on){petting=on},back:()=>body.getWorldPosition(new T.Vector3()),invite(){thirsty=true},get drinking(){return drink>0}}
}
