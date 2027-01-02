// Bread that somebody breaks by hand, in the jail of Brno and for the dog in Borkov.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,hypot,atan2,max,min,PI}=Math,{smoothstep}=T.MathUtils
// A round country loaf dusted with flour and cut across the top. slice() is
// the part of it between two angles, with crumb where it was broken.
export const crusty=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
export function slice(from,length,w=.135,h=.082){
 const whole=length>6.2,parts=[new T.SphereGeometry(1,Math.ceil(length*6),16,from,length)]
 if(!whole)for(const end of [from,from+length]){
  const face=new T.PlaneGeometry(1,1,8,10),q=face.attributes.position
  for(let i=0;i<q.count;i++){const v=(q.getY(i)+.5)*PI,u=(q.getX(i)+.5)*sin(v),rough=.035*sin(i*7.3)*(u<.9);q.setXYZ(i,-cos(end)*u+sin(end)*rough,cos(v),sin(end)*u+cos(end)*rough)}
  parts.push(face)
 }
 const tone=new T.Color(),flour=new T.Color(0xe8d3ab),brown=new T.Color(0xa4602b),dark=new T.Color(0x7c431d),soft=new T.Color(0xead7ae)
 parts.forEach((g,k)=>{
  const p=g.attributes.position,c=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   let [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];const out=hypot(x,z)
   const cut=min(Math.abs(x+z),Math.abs(x-z)),slash=(1-smoothstep(cut,.05,.17))*smoothstep(y,.35,.7)
   if(k)tone.copy(soft).lerp(brown,smoothstep(max(out,Math.abs(y)),.86,1)*.8).multiplyScalar(.93+.1*sin(i*3.7))
   else tone.copy(brown).lerp(dark,smoothstep(-y,.1,.5)).lerp(flour,.62*smoothstep(y,.35,.85)*(1-slash)).lerp(soft,.75*slash)
   c.set([tone.r,tone.g,tone.b],3*i)
   p.setXYZ(i,x*w,(y<0?max(y,-.42):y-.1*slash)*h*(1+.04*sin(5*atan2(x,z))),z*w*.95)
  }
  g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv');g.computeVertexNormals()
 })
 return parts.length>1?mergeGeometries(parts):parts[0]
}
