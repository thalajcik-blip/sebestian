// Chapter III in late October: fallen leaves under the trees and on the thatch,
// smoke from the chimneys, thinner and warmer haze, and the low sun of the two
// films. The leaves of the trees are turned by orchard.js.
import * as T from 'three'
import {evenfall} from './summer-dusk.js'
import {onQuality} from './settings.js'
import {grassMargin} from './terrain.js?chapter'

const {sin,cos,PI,sqrt,tan,abs,sign}=Math
const {lerp}=T.MathUtils
const tones=[0xe0a832,0xc77a25,0xb5561f,0xd99a2e,0x9c6a2a,0xe8bf4c,0x8e4a22]
// A leaf lying on the ground, folded along its rib and curled at the edges.
function fallen(){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,.02,-.5, -.38,.1,0, 0,.07,.5, .38,.13,0, 0,.02,0],3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,.5,.5],2))
 g.setIndex([0,1,4,4,1,2,4,2,3,3,0,4])
 g.computeVertexNormals()
 return g
}
export function autumn(scene,sun,{trees,boxes,free,map}){
 let seed=1021
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const spots=[],o=new T.Object3D(),c=new T.Color()
 // Most leaves lie near the trunk, a few were carried further by the wind.
 for(const [x,z,h] of trees){
  if(Math.hypot(x,z+3)>17)continue
  for(let i=0;i<170;i++){
   const a=rand()*2*PI,r=.4+h*(.08+.62*rand()**1.4),u=x+r*cos(a)+.35*r*.3,v=z+r*sin(a)
   if(free(u,v))spots.push([u,grassMargin(u,v)>.12&&rand()<.75?.1+.16*rand():.012+.05*rand()**3,v,0,0])
  }
 }
 // On the thatch they stay where the slope is close to a crown.
 for(const [x,y,z,w,h,d,,,a,,tag] of boxes){
  if(tag!=='thatch-x'&&tag!=='thatch-z')continue
  const across=tag==='thatch-x',s=sign(a),run=(across?w:d)*cos(a)/2,span=across?d:w
  for(let i=0;i<span*22;i++){
   // Out from the middle of the slab, where the eaves are at +1.
   const u=span*(rand()-.5)*.96,v=rand()*1.8-.85
   const px=across?x+s*v*run:x+u,pz=across?z+u:z+s*v*run
   const reach=Math.min(...trees.map(([tx,tz,th])=>Math.hypot(px-tx,pz-tz)/th))
   if(reach>.35+1.1*rand())continue
   spots.push([px,y-v*run*tan(abs(a))+h/cos(a)/2+.02,pz,across?0:a,across?a:0])
  }
 }
 const blade=fallen(),matte=new T.MeshLambertMaterial({map,alphaTest:.39,side:T.DoubleSide})
 for(let i=spots.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
 const litter=new T.InstancedMesh(blade,matte,spots.length)
 const turn=new T.Quaternion(),slope=new T.Quaternion()
 spots.forEach(([x,y,z,rx,rz],i)=>{
  slope.setFromEuler(new T.Euler(rx,0,-rz))
  turn.setFromEuler(new T.Euler(.3*(rand()-.5),rand()*2*PI,.3*(rand()-.5),'YXZ'))
  o.position.set(x,y,z);o.quaternion.copy(slope).multiply(turn);o.scale.setScalar(.1+.085*rand());o.updateMatrix()
  litter.setMatrixAt(i,o.matrix)
  litter.setColorAt(i,c.setHex(tones[Math.floor(rand()*tones.length)]).multiplyScalar(.72+.4*rand()))
 })
 litter.name='litter';litter.castShadow=false;litter.receiveShadow=true
 scene.add(litter)
 onQuality(level=>{litter.count=Math.ceil(spots.length*level.grass)})

 // A clear morning with a warm haze instead of the grey fog.
 scene.fog.color.set(0xf1cf98);scene.fog.density=.014
 const smoke=evenfall(scene),day={color:sun.color.clone(),power:sun.intensity*.87,air:.42}
 sun.intensity=day.power
 let clock=0
 sun.userData.air=day.air
 // low is the share of the late sun, haze the mist that hides the distance.
 // Under the open sky nothing screens the sun, so its shafts would whiten all.
 function light(low=0,haze=0,open=0){
  sun.color.copy(day.color).lerp(c.setHex(0xff9a4a),low)
  sun.intensity=day.power*lerp(1,.82,low)
  sun.userData.air=lerp(lerp(day.air,.7,low),.12,open)
  sun.userData.shafts=1-.8*open
  scene.userData.gold.value=low
  scene.userData.haze.value=haze
 }
 // Indoors by candles the daylight falls back.
 const sky=scene.children.find(o=>o.isHemisphereLight),full=sky.intensity*1.3
 sky.intensity=full
 let shaded=0
 function dim(f){
  if(f===shaded)return
  shaded=f;sky.intensity=full*(1-.72*f);sun.intensity=day.power*(1-.75*f);sun.userData.air=lerp(day.air,.16,f)
 }
 return {light,dim,update(dt){clock+=dt;smoke(clock,scene.userData.dusk.value,false,.7)}}
}
