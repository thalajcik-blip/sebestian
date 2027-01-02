// The light over the herdsman's cottage of chapter V. The sun only moves at a
// cut, because everything at rest keeps its shadows.
import * as T from 'three'
import {skyDome} from './sky-dome.js'

const {sin,cos,PI,min,max}=Math,V=T.Vector3
// From the compass (0 is north, 90 east) and the height above the fields.
const ray=(side,high)=>new V(sin(side*PI/180)*cos(high*PI/180),sin(high*PI/180),-cos(side*PI/180)*cos(high*PI/180))
export const parts={
 vecer:{name:'Léto · podvečer',sun:ray(246,20),power:3.4,color:0xffb87a,sky:.92,above:0xccd2ec,below:0xb08a62,gold:.8,dusk:0,air:.3,back:0xe2c9a4,fog:0xe4c8a0,haze:.0085},
 soumrak:{name:'Léto · po západu slunce',sun:ray(280,9),power:.62,color:0xff9a68,sky:.62,above:0x99a3dc,below:0x5c4a58,gold:.2,dusk:.86,air:.08,back:0x4b4458,fog:0x5a4d5e,haze:.008},
 // The hills carry no haze of their own (`hills()` in brno-fields.js), so a thick
 // one would bleach the nearer trees and the road in front of them.
 // What Verunka sees in autumn: a wet noon, a yellow afternoon, a pale morning.
 dest:{name:'Podzim · déšť',sun:ray(200,30),power:.75,color:0xd6dbe0,sky:1.35,above:0xc3c9d0,below:0x7c7060,gold:.06,dusk:.12,air:.1,back:0xaeb3b6,fog:0xa3a69c,haze:.011},
 podzim:{name:'Podzim · odpoledne',sun:ray(236,22),power:3,color:0xffc684,sky:.95,above:0xced4e4,below:0xa8855a,gold:.62,dusk:0,air:.3,back:0xe2cda6,fog:0xe2c9a0,haze:.01},
 rano:{name:'Podzim · ráno',sun:ray(112,13),power:2.1,color:0xffd9b4,sky:1,above:0xc2cde2,below:0x8c7a68,gold:.3,dusk:.08,air:.3,back:0xc9cdd2,fog:0xc6b996,haze:.008},
 // Spring: a bright morning and the evening of the same day.
 jaro:{name:'Jaro · ráno',sun:ray(112,33),power:3.3,color:0xfff0d2,sky:1.15,above:0xc4d8f2,below:0x8f9a62,gold:.08,dusk:0,air:.06,back:0xcfdde6,fog:0xd3dfe2,haze:.007},
 navecer:{name:'Jaro · podvečer',sun:ray(254,12),power:3,color:0xffb074,sky:.86,above:0xbfc6ec,below:0x93845f,gold:1,dusk:.2,air:.3,back:0xe2c6a2,fog:0xe2c39c,haze:.007},
 // Winter: a grey afternoon with snow in the air, the blue hour before
 // Christmas and a clear cold morning.
 zima:{name:'Zima · sněží',sun:ray(205,22),power:.7,color:0xdfe6f2,sky:1.25,above:0xc6d0e0,below:0x9aa2b2,gold:.04,dusk:.14,air:.05,back:0xb9c1cc,fog:0xb8c1ce,haze:.026},
 podvecer:{name:'Zima · podvečer',sun:ray(238,12),power:.42,color:0xb8c2f2,sky:.62,above:0x8593cc,below:0x5d6484,gold:.12,dusk:.8,air:.05,back:0x535c7c,fog:0x59627f,haze:.014},
 mraz:{name:'Zima · ráno',sun:ray(128,15),power:2.3,color:0xffdcb8,sky:.95,above:0xb4c6e8,below:0x8d95ac,gold:.34,dusk:.04,air:.2,back:0xc6d0de,fog:0xccd4e0,haze:.013}
}
// The hours of the room in autumn, whose yard is not always seen.
export const names={dest:'Podzim · déšť',podzim:'Podzim · odpoledne',noc:'Podzim · noc',rano:'Podzim · ráno',svicka:'Podzim · večer',zima:'Zima · sněží',beseda:'Zima · večer',podvecer:'Zima · podvečer',mraz:'Zima · ráno',jaro:'Jaro · ráno'}
// seen: points the shadow map has to cover.
export function daylight(scene,seen){
 const sun=new T.DirectionalLight(0xffffff,3),sky=new T.HemisphereLight(0xffffff,0x888888,1),centre=new V(0,0,-6)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;sun.shadow.bias=-.0003
 Object.assign(sun.shadow.camera,{near:1,far:135});sun.target.position.copy(centre)
 scene.add(sun,sun.target,sky);scene.background=new T.Color();scene.fog=new T.FogExp2(0xffffff,.006)
 const uniforms=skyDome(scene),across=new T.Matrix4(),p=new V()
 let now=null
 // The closing shot lies far from the yard and brings its own place and points.
 function set(key,area=seen,middle=[0,0,-6]){
  now=parts[key];centre.set(...middle);sun.target.position.copy(centre)
  sun.position.copy(centre).addScaledVector(now.sun,68);sun.target.updateMatrixWorld()
  const c=sun.shadow.camera,xs=[],ys=[]
  across.lookAt(sun.position,centre,c.up).transpose()
  const zero=centre.clone().applyMatrix4(across)
  for(const q of area){p.copy(q).applyMatrix4(across).sub(zero);xs.push(p.x);ys.push(p.y)}
  Object.assign(c,{left:min(...xs),right:max(...xs),bottom:min(...ys),top:max(...ys)});c.updateProjectionMatrix()
  sun.intensity=now.power;sun.color.setHex(now.color)
  sun.userData.course=(sun.userData.course??0)+1;sun.userData.air=now.air;sun.userData.shafts=.4*(1-now.dusk)
  sky.intensity=now.sky;sky.color.setHex(now.above);sky.groundColor.setHex(now.below)
  uniforms.sunward.value.copy(now.sun);uniforms.gold.value=now.gold;uniforms.dusk.value=now.dusk
  scene.fog.density=now.haze;scene.fog.color.setHex(now.fog);scene.background.setHex(now.back)
 }
 // Nothing of the day reaches the room, which brings two lamps of its own.
 function shut(){sun.intensity=0;sun.userData.air=0;sun.userData.shafts=0;scene.fog.density=0;scene.background.setHex(0x060504)}
 return {sun,sky,set,shut,get part(){return now},dusk:uniforms.dusk}
}
