import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math
const {lerp,smoothstep,clamp}=T.MathUtils
const fur=0xd77a34,cream=0xffecd0,stripe=0x8e421f,black=0x22190f

function tabby(scene){
 const root=new T.Group(),pieces=[]
 root.name='Yard cat'
 scene.add(root)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 function piece(g,c,x,y,z,rx=0,ry=0,rz=0){
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const rgb=new T.Color(c),colors=[]
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...rgb)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  pieces.push(g)
 }
 function oval(c,x,y,z,w,h,d,...angles){
  piece(new T.SphereGeometry(1,16,10).scale(w,h,d),c,x,y,z,...angles)
 }
 function mesh(parent,x=0,y=0,z=0){
  const m=new T.Mesh(mergeGeometries(pieces),material)
  pieces.length=0
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 oval(fur,0,0,0,.098,.098,.235)
 oval(fur,0,0,-.142,.106,.106,.122)
 oval(cream,0,-.019,.138,.087,.089,.104)
 oval(fur,0,.04,.143,.087,.094,.086,-.36)
 for(let i=-3;i<=3;i++){
  const z=i*.042,r=Math.sqrt(1-(z/.235)**2)
  piece(new T.TorusGeometry(.098*r,.006,5,18,2.7),stripe,0,0,z,0,0,.22)
 }
 const body=mesh(root)
 oval(fur,0,0,0,.083,.073,.075)
 oval(cream,0,-.039,.042,.054,.03,.035)
 for(const s of [-1,1]){
  piece(new T.ConeGeometry(.039,.086,4).scale(1,1,.62),fur,.051*s,.072,0,0,0,-.25*s)
  piece(new T.ConeGeometry(.025,.055,4).scale(1,1,.43),0xd98b75,.052*s,.074,.014,0,0,-.25*s)
  oval(stripe,.016*s,.05,.05,.005,.021,.005,-.7,0,-.28*s)
  oval(cream,.021*s,-.023,.065,.028,.021,.024)
  for(let j=0;j<3;j++)oval(cream,.074*s,-.023+.005*j,.081,.052,.00085,.00085,0,-s*.2,s*(j-1)*.19)
 }
 oval(0x904734,0,-.012,.089,.012,.007,.006)
 const head=mesh(body,0,.09,.207)
 for(const s of [-1,1]){
  oval(0xabc05b,.035*s,0,0,.014,.011,.007)
  oval(black,.035*s,0,.006,.004,.011,.003)
  oval(0xffffff,.035*s+.003,.004,.009,.002,.002,.002)
 }
 const eyes=mesh(head,0,.008,.066)
 oval(cream,0,0,0,.027,.012,.017)
 const chin=mesh(head,0,-.046,.071)
 const legs=[]
 for(const s of [-1,1])for(const front of [true,false]){
  oval(fur,0,0,0,front?.027:.039,.089,front?.031:.053)
  const limb=mesh(root)
  oval(cream,0,0,.013,.032,.021,.048)
  legs.push({s,front,limb,paw:mesh(root)})
 }
 const tail=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial(),22)
 tail.castShadow=tail.receiveShadow=true
 root.add(tail)
 for(let i=0;i<tail.count;i++)tail.setColorAt(i,new T.Color(i>19?cream:i%5<2?stripe:fur))
 tail.frustumCulled=false
 const segment=new T.Object3D()
 return {root,head,body,pose(t,stand,walk,step,look,mouth){
  body.position.y=lerp(.102,.226,stand)+.003*sin(3*t)+.006*walk*sin(step*2)
  body.scale.y=.94+.06*stand+.014*sin(3*t)
  head.position.y=.045+.054*stand+.04*look
  head.rotation.x=.18*(1-stand)-.32*look+.055*walk*sin(step*2)
  eyes.scale.y=.08+.92*Math.max(stand,look)*smoothstep(Math.abs(sin(1.34*t)),0,.12)
  chin.position.y=-.046-.013*mouth
  for(const {s,front,limb,paw} of legs){
   const phase=step+(s<0?PI:0)+(front?PI*.77:0)
   const z=front?.135:-.143
   const offset=(1-stand)*(front?.17:.085)-.079*walk*cos(phase)
   const lift=walk*.053*Math.max(0,sin(phase))
   paw.position.set(s*.061,.021+lift,z+offset)
   const height=body.position.y-.075-lift
   limb.position.set(s*.061,paw.position.y+height*.5,z+offset*.5)
   limb.rotation.x=-Math.atan2(offset,height)
   limb.scale.y=Math.hypot(height,offset)/.157
  }
  segment.position.set(0,body.position.y,-.214)
  for(let i=0;i<tail.count;i++){
   const u=i/(tail.count-1),a=2.65*u+.36*sin(t*2.7)*u*u
   const tilt=lerp(-.89*(1-smoothstep(u,0,.44)),.27+1.02*sin(u*2.9),stand)
   segment.position.x+=.021*cos(tilt)*sin(a)
   segment.position.y=Math.max(.021,segment.position.y+.021*sin(tilt))
   segment.position.z-=.021*cos(tilt)*cos(a)
   segment.scale.setScalar(.028-.009*u)
   segment.updateMatrix()
   tail.setMatrixAt(i,segment.matrix)
  }
  tail.instanceMatrix.needsUpdate=true
 }}
}

export function yardCat(scene,free,meow,debug=false){
 const {root,head,body,pose}=tabby(scene)
 let petting=false
 const p=root.position.set(.92,0,6.94),sunAngle=-1.05
 root.rotation.y=sunAngle
 // A short circuit between the sunny patch and the gate, clear of the bench.
 const route=[[.92,6.94],[.34,5.63],[-.47,4.4],[.29,3.55],[1.16,4.81],[1.21,6.1]]
 // Branch off the normal walk at the gate and return along the same path.
 let thirsty=false,detour=0,drink=0
 const path=[route[3],[-1.39,1.88],[-1.88,1.99],[-1.39,1.88],route[3]]
 let time=0,next=12,target=0,stand=0,walk=0,step=0,look=0,close=false,last=-10
 pose(0,0,0,0,0,0)
 function update(dt,player){
  if(!dt)return
  time+=dt
  const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz)
  if(d>2.45)close=false
  if(d<1.58&&!close){
   close=true
   if(time-last>4){
    last=time
    meow(p,player)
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
   const stride=.61*walk*dt
   const nx=p.x+stride*sin(angle),nz=p.z+stride*cos(angle)
   if(free(nx,nz))p.set(nx,0,nz)
   step+=stride*2*PI/.37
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
  pose(time,smoothstep(stand,0,1),walk,step,look,sin(PI*clamp((time-last)/.73,0,1)))
  if(petting){head.rotation.x-=.21;head.rotation.z=.12*sin(time*6)}else head.rotation.z=0
  if(drink){
   const bend=smoothstep(Math.min(drink,5-drink),0,.55)
   head.rotation.y*=1-bend
   head.rotation.x=lerp(head.rotation.x,.82+.07*sin(time*13),bend)
   head.position.y=lerp(head.position.y,-.086+.007*sin(time*13),bend)
  }
 }
 return {update,position:p,pet(on){petting=on},back:()=>body.getWorldPosition(new T.Vector3()),invite(){thirsty=true},get drinking(){return drink>0}}
}
