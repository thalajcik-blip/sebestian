// Pigeons on the pavement. They peck, stroll a little and take off when someone
// comes near, to land in another corner of the square. Feet, body, neck and wings move independently.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onQuality} from './settings.js'
import {walkable} from './brno-ground.js'

const {sin,cos,PI,hypot,atan2,random,max,min}=Math,{smoothstep,lerp}=T.MathUtils
const places=[[12.6,-11],[-12.4,-3.6],[-17.4,3.4],[5,14.6],[18,7.6],[-6,-15],[14.5,24.5]]
function piece(list){
 const c=new T.Color()
 return mergeGeometries(list.map(([color,x,y,z,a,b,d,pitch=0])=>{
  const g=new T.SphereGeometry(1,9,7).scale(a,b,d).rotateX(pitch).translate(x,y,z).toNonIndexed(),n=g.attributes.position.count,rgb=new Float32Array(3*n);g.deleteAttribute('uv')
  c.set(color);for(let i=0;i<n;i++)c.toArray(rgb,3*i);g.setAttribute('color',new T.BufferAttribute(rgb,3));return g
 }))
}
export function pigeons(scene,noise){
 const gray=0x8d97a3,dark=0x4b5360,neck=0x4f6f66
 const body=piece([[gray,0,.115,0,.055,.055,.105,-.25],[dark,0,.105,-.125,.035,.009,.07,.15]])
 const feet=piece([-1,1].flatMap(s=>[[0xc56a50,s*.02,.035,.01,.005,.035,.005],[0xc56a50,s*.02,.004,.022,.009,.004,.022]]))
 const head=piece([[neck,0,.165,.075,.034,.055,.036,.4],[0x5d6876,0,.215,.098,.027,.027,.031],[0x3a3532,0,.21,.132,.007,.006,.015,.2],
  [0xe8dcd0,0,.219,.122,.009,.007,.007],...[-1,1].map(s=>[0xd8782e,s*.024,.22,.108,.005,.005,.005])])
 const wing=piece([[0x9aa4af,.075,0,0,.085,.008,.052],[0x39404b,.06,.002,-.02,.055,.009,.012],[dark,.165,0,-.018,.06,.006,.036]])
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),count=20
 const bodies=new T.InstancedMesh(body,material,count),wings=new T.InstancedMesh(wing,material,count*2)
 const heads=new T.InstancedMesh(head,material,count),legs=new T.InstancedMesh(feet,material,count)
 for(const m of [bodies,wings,heads,legs]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.name='pigeons';scene.add(m)}
 const land=place=>{for(let i=0;i<40;i++){const a=random()*2*PI,r=.3+1.9*random(),x=place[0]+r*sin(a),z=place[1]+r*cos(a);if(walkable(x,z,.12))return [x,z]}return place}
 // Three groups, each with a place of its own.
 const groups=[0,1,2].map(i=>({at:i}))
 const birds=Array.from({length:count},(_,i)=>{const g=groups[i%3],[x,z]=land(places[g.at]);return {g,x,z,y:0,yaw:random()*6,air:0,next:random()*3,peck:random()*6,stroll:0,tint:.8+.35*random()}})
 const shade=new T.Color()
 function paint(i,tint){
  shade.setScalar(tint);bodies.setColorAt(i,shade);heads.setColorAt(i,shade);wings.setColorAt(2*i,shade);wings.setColorAt(2*i+1,shade)
  for(const m of [bodies,heads,wings])m.instanceColor.needsUpdate=true
 }
 birds.forEach((b,i)=>paint(i,b.tint))
 let shown=count;onQuality(({hair})=>{shown=hair<.6?9:hair<.9?14:count;heads.count=legs.count=bodies.count=shown;wings.count=2*shown})
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),one=new T.Vector3(1,1,1),v=new T.Vector3(),base=new T.Matrix4(),side=new T.Matrix4()
 let clock=0
 const fly=(b,[tx,tz],wait=0)=>Object.assign(b,{fx:b.x,fz:b.z,tx,tz,air:.0001,wait,high:1.6+1.6*random(),bow:(random()-.5)*4,time:hypot(tx-b.x,tz-b.z)/8+.8})
 const leave=b=>{b.guest=false;fly(b,land(places[b.g.at]),.25*random())}
 function update(dt,player,people){
  clock+=dt
  // Guests stay until he walks among them or goes away.
  for(const b of birds)if(b.guest&&!b.air){const d=hypot(player.x-b.x,player.z-b.z);if(d<1.2||d>7)leave(b)}
  for(const g of groups){
   g.calm=max(0,(g.calm??0)-dt)
   if(g.calm)continue
   const [x,z]=places[g.at]
   if(hypot(player.x-x,player.z-z)>3.1&&!people.some(p=>p.mesh.visible&&hypot(p.p.x-x,p.p.z-z)<1.25))continue
   let to;do to=places.length*random()|0;while(groups.some(o=>o.at===to)||hypot(places[to][0]-player.x,places[to][1]-player.z)<5)
   g.at=to;g.calm=6
   for(const b of birds)if(b.g===g&&!b.air&&!b.guest&&!b.led){const [tx,tz]=land(places[to]);Object.assign(b,{fx:b.x,fz:b.z,tx,tz,air:.0001,wait:.5*random(),high:3+2.6*random(),bow:(random()-.5)*7,time:hypot(tx-b.x,tz-b.z)/6.5+1})}
   noise?.(hypot(player.x-x,player.z-z))
  }
  for(let i=0;i<shown;i++){
   const b=birds[i];let pitch=0,open=0,dip=0,low=0
   if(b.air){
    if(b.wait>0)b.wait-=dt
    else{
     b.air+=dt/b.time
     const t=min(1,b.air),s=smoothstep(t,0,1),dx=b.tx-b.fx,dz=b.tz-b.fz,l=hypot(dx,dz)||1,bow=b.bow*sin(PI*s),x=lerp(b.fx,b.tx,s)+dz/l*bow,z=lerp(b.fz,b.tz,s)-dx/l*bow
     if(hypot(x-b.x,z-b.z)>.002)b.yaw=atan2(x-b.x,z-b.z)
     b.x=x;b.z=z;b.y=b.high*smoothstep(t,0,.3)*(1-smoothstep(t,.62,1));pitch=t<.3?-.45:t>.8?-.35:0;open=1
     if(b.air>=1){b.air=0;b.y=0;b.next=random()*2;if(b.led){b.led.yaw=b.yaw;b.led.ready=true}}
    }
   }else if(b.led||b.guest){
    // The feeding game moves this one, afterwards he stays as he was.
    const s=b.led??b.rest
    if(b.led){b.x=s.x;b.z=s.z;b.yaw=s.yaw}
    low=.052*s.sit
    if(b.led&&s.pace)pitch=.06*sin(clock*(12+13*s.pace)+i)
    else if(b.led&&s.eating){dip=.5-.5*cos(clock*11+i);pitch=.43*dip}
   }else{
    b.next-=dt
    if(b.next<0){b.next=.8+2.6*random();b.stroll=random()<.5?.7:0;b.turn=b.yaw+(random()-.5)*2.4}
    if(b.stroll>0){b.stroll-=dt;b.yaw+=((b.turn-b.yaw))*min(1,dt*6);const x=b.x+sin(b.yaw)*.32*dt,z=b.z+cos(b.yaw)*.32*dt;if(walkable(x,z,.1)&&!birds.some(o=>o!==b&&o.y<.3&&hypot(o.x-x,o.z-z)<.4)){b.x=x;b.z=z}pitch=.05*sin(clock*22+i)}
    else{
     const phase=(clock*(.48+.03*(i%5))+b.peck)%1
     dip=smoothstep(phase,.12,.37)*(1-smoothstep(phase,.41,.69))
     pitch=.43*dip
    }
   }
   base.compose(v.set(b.x,b.y-low,b.z),q.setFromEuler(e.set(0,b.yaw,0)),one)
   legs.setMatrixAt(i,base)
   // Tilt about the hips and hinge the neck at the breast. Feet stay planted.
   base.multiply(side.makeRotationX(pitch).setPosition(0,.1*(1-cos(pitch))-.012*dip,-.1*sin(pitch)))
   bodies.setMatrixAt(i,base)
   const bend=.98*dip
   side.makeRotationX(bend).setPosition(0,.13*(1-cos(bend))+.06*sin(bend),.06*(1-cos(bend))-.13*sin(bend))
   heads.setMatrixAt(i,m.multiplyMatrices(base,side))
   const beat=open?.95*sin(clock*34+i*2):0
   for(const s of [0,1]){
    // Folded wings lie along the back.
    const f=s?-1:1
    if(open)side.makeRotationZ(f*beat).setPosition(f*.03,.145,0)
    else{e.set(0,f*1.38,f*-.95);side.makeRotationFromEuler(e).setPosition(f*.05,.14,.045)}
    if(s)side.multiply(m.makeRotationY(PI))
    wings.setMatrixAt(2*i+s,m.multiplyMatrices(base,side))
   }
  }
  heads.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true
 }
 // Feeding: seven birds fly in and follow the states of brno-feeding.js.
 return Object.defineProperties(update,Object.getOwnPropertyDescriptors({
  // How far the nearest bird on the ground is.
  nearest(p){let d=99;for(let i=0;i<shown;i++)if(!birds[i].air)d=min(d,hypot(birds[i].x-p.x,birds[i].z-p.z));return d},
  borrow(states){
   birds.forEach((b,i)=>{b.led=null;b.guest=false;paint(i,b.tint)})
   states.forEach((s,n)=>{
    const b=birds.slice(0,shown).filter(b=>!b.led).sort((a,b)=>!!a.air-!!b.air||hypot(a.x-s.x,a.z-s.z)-hypot(b.x-s.x,b.z-s.z))[0]
    b.led=s;b.stroll=b.air=b.y=0;paint(birds.indexOf(b),s.kind==='shy'?3.4:s.kind==='bold'?.42:1);fly(b,[s.x,s.z],.18*n)
   })
  },
  // They keep sitting there until he walks among them or goes away.
  release(){for(const b of birds)if(b.led){b.rest=b.led;b.led=null;b.guest=true}}
 }))
}
