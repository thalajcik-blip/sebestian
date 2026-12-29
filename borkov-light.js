// The light over the herdsman's cottage of chapter V. The sun only moves at a
// cut, because everything at rest keeps its shadows.
import * as T from 'three'
import {skyDome} from './sky-dome.js'

const {sin,cos,PI,min,max}=Math,V=T.Vector3
// From the compass (0 is north, 90 east) and the height above the fields.
const ray=(side,high)=>new V(sin(side*PI/180)*cos(high*PI/180),sin(high*PI/180),-cos(side*PI/180)*cos(high*PI/180))
export const parts={
 vecer:{name:'Léto · podvečer',sun:ray(246,20),power:3.4,color:0xffb87a,sky:.92,above:0xccd2ec,below:0xb08a62,gold:.8,dusk:0,air:.3,back:0xe2c9a4,fog:0xe4c8a0,haze:.006},
 soumrak:{name:'Léto · po západu slunce',sun:ray(280,9),power:.62,color:0xff9a68,sky:.62,above:0x99a3dc,below:0x5c4a58,gold:.2,dusk:.86,air:.08,back:0x4b4458,fog:0x5a4d5e,haze:.008}
}
// seen: points the shadow map has to cover.
export function daylight(scene,seen){
 const sun=new T.DirectionalLight(0xffffff,3),sky=new T.HemisphereLight(0xffffff,0x888888,1),centre=new V(0,0,-6)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.03;sun.shadow.bias=-.0003
 Object.assign(sun.shadow.camera,{near:1,far:135});sun.target.position.copy(centre)
 scene.add(sun,sun.target,sky);scene.background=new T.Color();scene.fog=new T.FogExp2(0xffffff,.006)
 const uniforms=skyDome(scene),across=new T.Matrix4(),p=new V()
 let now=null
 function set(key){
  now=parts[key]
  sun.position.copy(centre).addScaledVector(now.sun,68);sun.target.updateMatrixWorld()
  const c=sun.shadow.camera,xs=[],ys=[]
  across.lookAt(sun.position,centre,c.up).transpose()
  const zero=centre.clone().applyMatrix4(across)
  for(const q of seen){p.copy(q).applyMatrix4(across).sub(zero);xs.push(p.x);ys.push(p.y)}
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
