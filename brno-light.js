import {washes} from './brno-details.js'
// Four parts of the day on the square: sun, sky, windows and street lamps. The
// sun only moves at a cut, because everything at rest keeps its shadows.
import * as T from 'three'
import {glow} from './brno-masonry.js'
import {skyDome} from './sky-dome.js'
import {lamps,outline,streets} from './brno-square.js'

const {sin,cos,PI}=Math,V=T.Vector3
// From the compass (0 is north, 90 east) and the height above the roofs.
const ray=(side,high)=>new V(sin(side*PI/180)*cos(high*PI/180),sin(high*PI/180),-cos(side*PI/180)*cos(high*PI/180))
// sun, its power and colour, light of the sky, golden share, evening share, haze
export const parts={
 rano:{name:'Ráno',sun:ray(118,36),power:3.7,color:0xffdfae,sky:.92,gold:.25,dusk:0,air:.38,people:.6},
 poledne:{name:'Poledne',sun:ray(188,56),power:3.7,color:0xfff3da,sky:1,gold:0,dusk:0,air:.2,people:1},
 odpoledne:{name:'Odpoledne',sun:ray(262,31),power:3.9,color:0xffd294,sky:.86,gold:.7,dusk:0,air:.38,people:1},
 vecer:{name:'Večer',sun:ray(292,13),power:.34,color:0xff9a5c,sky:.5,gold:.2,dusk:1,air:.12,people:.35}
}
export function daylight(scene){
 const sun=new T.DirectionalLight(0xffffff,4),sky=new T.HemisphereLight(0xe4eefc,0xb8a88c,1)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.shadow.bias=-.0003
 Object.assign(sun.shadow.camera,{near:1,far:135})
 // The shadow map covers just what can be seen: the square with its fronts, the
 // first steps of the streets and the tower. Only its extent across the rays counts.
 const seen=[...outline.flatMap(([x,z])=>[new V(x,0,z),new V(x,11.5,z)]),...streets.map(([x,z,yaw])=>new V(x-6*sin(yaw),0,z-6*cos(yaw))),new V(-3.9,26,0)]
 const across=new T.Matrix4(),at=new V(),origin=new V()
 function fit(){
  const c=sun.shadow.camera,xs=[],ys=[]
  across.lookAt(sun.position,origin,c.up).transpose()
  for(const p of seen){at.copy(p).applyMatrix4(across);xs.push(at.x);ys.push(at.y)}
  Object.assign(c,{left:Math.min(...xs)-.5,right:Math.max(...xs)+.5,bottom:Math.min(...ys)-.5,top:Math.max(...ys)+.5});c.updateProjectionMatrix()
 }
 scene.add(sun,sky)
 scene.background=new T.Color(0xc9dcef);scene.fog=new T.FogExp2(0xd8dcd6,.0055)
 const uniforms=skyDome(scene)
 // Two lamps really shine, the others only glow.
 const spills=[1,0].map(i=>{const l=new T.PointLight(0xffa347,0,11,1.6);l.position.set(lamps[i][0],3.05,lamps[i][1]);scene.add(l);return l})
 const c=document.createElement('canvas');c.width=c.height=64
 const g=c.getContext('2d'),halo=g.createRadialGradient(32,32,1,32,32,31);halo.addColorStop(0,'#ffd9a0');halo.addColorStop(.14,'#ffc98061');halo.addColorStop(.48,'#ffac4920');halo.addColorStop(1,'#ff800000');g.fillStyle=halo;g.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const halos=new T.Group();scene.add(halos)
 for(const [x,z] of lamps){const s=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.position.set(x,3.08,z);s.scale.setScalar(1.38);halos.add(s)}
 const pools=washes(halos,true)
 for(const [x,z] of lamps)pools.spot(x,.012,z,5.4,5.4,0xffac55,.105)
 const lightOnStone=pools.finish()
 let now
 function set(key){
  now=parts[key]
  sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();sun.position.copy(now.sun).multiplyScalar(68);fit();sun.intensity=now.power;sun.color.setHex(now.color)
  sun.userData.course=(sun.userData.course??0)+1;sun.userData.air=now.air;sun.userData.shafts=.4*(1-now.dusk)
  sky.intensity=now.sky;sky.color.setHex(now.dusk?0x8f9ce0:0xe4eefc);sky.groundColor.setHex(now.dusk?0x54465a:0xb8a88c)
  uniforms.sunward.value.copy(now.sun);uniforms.gold.value=now.gold;uniforms.dusk.value=now.dusk
  scene.fog.density=.0055;scene.background.setHex(now.dusk?0x2c2a3c:0xc9dcef);scene.fog.color.setHex(now.dusk?0x2c2a3c:now.gold>.5?0xdfcdae:0xd8dcd6)
  glow.value=now.dusk;halos.visible=!!now.dusk
  for(const l of spills){l.visible=!!now.dusk;l.intensity=16}
 }
 function flicker(time){
  if(!now.dusk)return
  for(const [i,l] of spills.entries())l.intensity=16+.7*sin(time*9+i*4)*sin(time*5.3+i)
  halos.children.forEach((s,i)=>{if(s.isSprite)s.material.opacity=.82+.045*sin(time*6+i)*sin(time*3.1+i)})
  lightOnStone.material.opacity=.94+.04*sin(time*4.1)
 }
 // The light of another place, an hour from borkov-light.js, with the shadow map
 // fitted to its points. set() brings the square back.
 function visit(at,points,hour){
  const c=sun.shadow.camera,xs=[],ys=[]
  sun.target.position.copy(at);sun.target.updateMatrixWorld();sun.position.copy(at).addScaledVector(hour.sun,68)
  across.lookAt(sun.position,at,c.up).transpose()
  const zero=at.clone().applyMatrix4(across)
  for(const p of points){const q=p.clone().applyMatrix4(across).sub(zero);xs.push(q.x);ys.push(q.y)}
  Object.assign(c,{left:Math.min(...xs),right:Math.max(...xs),bottom:Math.min(...ys),top:Math.max(...ys)});c.updateProjectionMatrix()
  sun.intensity=hour.power;sun.color.setHex(hour.color);sun.userData.course++;sun.userData.air=hour.air;sun.userData.shafts=.4*(1-hour.dusk)
  sky.intensity=hour.sky;sky.color.setHex(hour.above);sky.groundColor.setHex(hour.below)
  uniforms.sunward.value.copy(hour.sun);uniforms.gold.value=hour.gold;uniforms.dusk.value=hour.dusk
  scene.fog.density=hour.haze;scene.fog.color.setHex(hour.fog);scene.background.setHex(hour.back)
  glow.value=0;halos.visible=false;for(const l of spills)l.visible=false
 }
 // Nothing of the day reaches the jail, which brings two lamps of its own and
 // sets the light of the sky by itself. set() brings the day back.
 function shut(){
  sun.intensity=0;sun.userData.air=0;sun.userData.shafts=0;scene.fog.density=0;scene.background.setHex(0x050404)
  glow.value=0;halos.visible=false;for(const l of spills)l.visible=false
 }
 return {sun,sky,shut,set,visit,flicker,get part(){return now},dusk:uniforms.dusk}
}
