import * as T from 'three'
import {kit} from './spring-props.js'

const {sin,cos,PI,sqrt,max,min}=Math
const {smoothstep,clamp,lerp}=T.MathUtils
const gravity=9.8,rings=34,sides=14
// Water tipped from a pail: a flat sheet over the rim that gathers into a
// rope, thins as it speeds up and breaks into drops above the ground.
export function waterfall(scene){
 const root=new T.Group()
 root.visible=false;scene.add(root)
 const skin=new T.PlaneGeometry(1,1,sides,rings)
 const p=skin.attributes.position,tint=new Float32Array(p.count*4)
 p.setUsage(T.DynamicDrawUsage)
 skin.setAttribute('color',new T.BufferAttribute(tint,4).setUsage(T.DynamicDrawUsage))
 const water=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,transparent:true,roughness:.08,depthWrite:false,side:T.DoubleSide})
 const body=new T.Mesh(skin,water)
 body.frustumCulled=false;root.add(body)
 const count=54
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xc4dde2,transparent:true,opacity:.8,roughness:.06,depthWrite:false}),count)
 drops.frustumCulled=false;root.add(drops)
 const puddle=new T.Mesh(new T.CircleGeometry(1,36).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x3d2a1c,roughness:.16}))
 root.add(puddle)
 const ripples=[0,1,2].map(()=>{
  const ring=new T.Mesh(new T.RingGeometry(.86,1,36).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xd3e5e6,transparent:true,depthWrite:false}))
  root.add(ring);return ring
 })
 const seeds=Array.from({length:count},(_,i)=>{const v=sin(i*91.7)*4375.5;return v-Math.floor(v)})
 const centre=new T.Vector3(),across=new T.Vector3(),ahead=new T.Vector3()
 const matrix=new T.Matrix4(),size=new T.Vector3(),spot=new T.Vector3(),turn=new T.Quaternion()
 const ground=.016,push=.34
 // Position of water that left the rim s seconds ago.
 const fall=(lip,s,out)=>out.copy(lip).addScaledVector(ahead,push*s).setY(lip.y-.5*gravity*s*s)
 // The pour starts at zero and the last water leaves the rim at `length`.
 function update(lip,heading,t,length){
  const drop=sqrt(2*max(.05,lip.y-ground)/gravity)
  root.visible=t>=0&&t<length+drop+.5
  if(!root.visible)return
  ahead.set(sin(heading),0,cos(heading));across.set(ahead.z,0,-ahead.x)
  const head=min(drop,t),tail=max(0,t-length),rate=smoothstep(t,0,.28)*(1-.72*smoothstep(t,length*.62,length))
  body.visible=tail<head
  for(let j=0;j<=rings;j++){
   const f=j/rings,s=lerp(min(tail,head),head,f),k=s/drop
   fall(lip,s,centre)
   // Lumps travel down with the water instead of standing in the air.
   const age=t-s,ripple=sin(age*41)*.5+sin(age*67+1.7)*.3+sin(age*23+.6)*.35
   centre.addScaledVector(across,.011*k*k*sin(age*19)).addScaledVector(ahead,.008*k*k*sin(age*27+2))
   const gather=smoothstep(k,0,.42),end=t<drop||tail?smoothstep(1-f,0,.12):1
   const wide=lerp(.07,.021,gather)*sqrt(rate)*(1+.46*k*ripple)*end
   const deep=lerp(.008,.017,gather)*sqrt(rate)*(1-.34*k*ripple)*end
   for(let i=0;i<=sides;i++){
    const a=2*PI*i/sides,n=j*(sides+1)+i
    const crease=1+.13*sin(3*a+age*31)+.08*sin(5*a-age*47)
    p.setXYZ(n,centre.x+across.x*wide*cos(a)*crease+ahead.x*deep*sin(a)*crease,centre.y,
     centre.z+across.z*wide*cos(a)*crease+ahead.z*deep*sin(a)*crease)
    const foam=clamp(.1+.42*sin(4*a+age*38)*sin(2*a-age*21)+.5*k*ripple+.22*k*k,0,1)**1.3
    tint[4*n]=lerp(.17,.9,foam);tint[4*n+1]=lerp(.37,.96,foam);tint[4*n+2]=lerp(.43,.97,foam)
    tint[4*n+3]=lerp(.44,.88,foam)*(1-.38*smoothstep(k,.72,1))
   }
  }
  p.needsUpdate=skin.attributes.color.needsUpdate=true
  skin.computeVertexNormals()
  const landed=t-drop,wet=landed>0&&landed<length
  fall(lip,drop,spot);spot.y=ground
  if(landed<=0)puddle.position.copy(spot)
  // Follow the stream slowly, the soaked patch cannot jump with the pail.
  else puddle.position.lerp(spot,wet?.03:0)
  puddle.visible=landed>0
  puddle.scale.setScalar(.02+.17*sqrt(clamp(landed/length,0,1)))
  for(let i=0;i<count;i++){
   const r=seeds[i],q=seeds[(i*7+3)%count],loose=i<16
   const life=loose?drop:.24+.2*r,cycle=life+.05,clock=(loose?t:landed)+r*cycle
   const round=Math.floor(clock/cycle),s=clock-round*cycle,born=(loose?t:landed)-s
   const live=born>=0&&born<length&&s<life&&landed+(loose?drop:0)>=0
   let w=0
   if(live&&loose){
    // Beads shed beside the rope as it breaks up.
    fall(lip,s,centre)
    const k=s/drop,a=2*PI*((r*13+round*.618)%1)
    centre.addScaledVector(across,cos(a)*(.012+.036*k)).addScaledVector(ahead,sin(a)*(.01+.03*k))
    w=(.0028+.0034*q)*smoothstep(k,.12,.4)
   }else if(live){
    const a=2*PI*((r*17+round*.618)%1),speed=.22+.5*q
    centre.copy(spot);centre.x+=cos(a)*speed*s;centre.z+=sin(a)*speed*s
    centre.y+=.5*gravity*s*(life-s)
    w=(.0032+.0044*r)*(1-.4*s/life)
   }
   size.set(w,w*(loose?1.9:1.15),w)
   drops.setMatrixAt(i,matrix.compose(centre,turn,size))
  }
  drops.instanceMatrix.needsUpdate=true
  ripples.forEach((ring,i)=>{
   const u=(landed*2.6+i/3)%1
   ring.visible=wet&&landed>.12
   ring.position.copy(spot).setY(ground+.003+.001*i)
   ring.scale.setScalar(.018+.085*u)
   ring.material.opacity=.42*(1-u)**2
  })
 }
 return {update,hide(){root.visible=false}}
}

// The pail Šebestián carries from the well, with the water in it.
export function handPail(hand){
 const k=kit()
 k.piece(new T.CylinderGeometry(.15,.115,.25,20,1,true),0x9c7146)
 k.piece(new T.CylinderGeometry(.115,.115,.012,20),0x80592f,0,-.12,0)
 for(const y of [-.085,.09])k.piece(new T.CylinderGeometry(.139+y*.14,.135+y*.14,.024,20,1,true),0x47403a,0,y,0)
 k.piece(new T.TorusGeometry(.15,.008,8,28,PI),0x47403a,0,.115,0)
 const pail=k.build(hand,0,-.268,0)
 // The bail runs fore and aft through the closed hand.
 pail.rotation.y=PI/2
 const water=new T.MeshStandardMaterial({color:0x7fb4bf,roughness:.1,transparent:true,opacity:.85})
 const pool=new T.Mesh(new T.CircleGeometry(.136,28).rotateX(-PI/2),water)
 pool.position.y=.085;pail.add(pool);pail.visible=false
 return {pail,pool}
}
