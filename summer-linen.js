// Šebestián's homespun linen up close: folds, a weave, stitched hems, gathered
// cuffs and a turned-down collar. The model stays as it is. Every vertex
// remembers where it was at rest, so the folds move with the cloth.
import * as T from 'three'

const {sin,cos,PI}=Math,{smoothstep,lerp}=T.MathUtils
const pattern=`
uniform float part;
varying vec3 vRest;
float thread(float u){return sin(u)*(1.-smoothstep(1.2,3.,fwidth(u)));}
float seam(float u){return 1.-smoothstep(.0012,.0034+fwidth(u),abs(u));}
// Height of the cloth in metres, in w the share of a stitched seam.
vec2 cloth(vec3 p){
 float h=0.,line=0.;
 if(part<.5){
  float a=atan(p.x,p.z-.05),side=abs(p.x);
  h+=.0021*sin(a*25.+2.*sin(p.y*9.))*smoothstep(1.31,1.45,p.y);
  h+=.0034*sin(a*15.+1.6*sin(p.y*13.+a))*(1.-smoothstep(.84,1.16,p.y));
  h+=.0042*sin((p.y*.9-side*1.5)*46.+1.2*sin(a*3.))*smoothstep(.07,.17,side)*smoothstep(1.1,1.2,p.y)*(1.-smoothstep(1.32,1.42,p.y));
  h+=.003*sin(p.y*41.+3.*sin(a*2.+1.))*smoothstep(.98,1.06,p.y)*(1.-smoothstep(1.1,1.2,p.y));
  line=max(seam(p.y-.812),step(.05,p.z)*max(seam(p.x-.026),seam(p.x+.02)));
 }else if(part<1.5){
  float t=(p.y-.804)/.651,s=sign(p.x);
  float a=atan(p.x*s-.274+.067*t,p.z-.113-.047*(1.-t)*(1.-t)+.059*sin(t*3.1416));
  h+=.0026*sin(a*15.)*smoothstep(.085,.12,t)*(1.-smoothstep(.16,.36,t));
  h+=.0046*sin(t*58.+1.9*sin(a+.6))*exp(-pow((t-.5)/.17,2.));
  h+=.0034*sin(a*9.+t*11.)*smoothstep(.6,.86,t);
  line=max(seam((t-.092)*.651),seam((t-.018)*.651));
 }else{
  float x=abs(p.x),a=atan(x-.13,p.z-.07);
  h+=.0048*sin(p.y*47.+1.8*sin(a+.4))*exp(-pow((p.y-.52)/.1,2.));
  h+=.0036*sin(a*7.+2.*sin(p.y*7.))*smoothstep(.56,.76,p.y);
  h+=.0032*sin(p.y*70.+2.*sin(a*2.))*(1.-smoothstep(.2,.3,p.y));
  line=seam(p.y-.172);
 }
 return vec2(h,line);
}
`
function weave(material,part){
 material.roughness=.96
 material.onBeforeCompile=shader=>{
  shader.uniforms.part={value:part}
  shader.vertexShader='attribute vec3 rest;varying vec3 vRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest;')
  shader.fragmentShader=pattern+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 fold=cloth(vRest);
 float yarn=thread(vRest.y*2300.+1.2*sin(vRest.x*90.))+thread((vRest.x+vRest.z)*2300.);
 float slub=sin(vRest.y*410.+3.*sin(vRest.x*37.))*sin((vRest.x+vRest.z)*173.);
 diffuseColor.rgb*=(1.+.045*yarn+.022*slub+34.*min(fold.x,.0012))*(1.-.24*fold.y);
 diffuseColor.rgb*=vec3(1.,.985,.955);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
 vec3 r1=cross(sy,normal),r2=cross(normal,sx);
 float det=dot(sx,r1)*faceDirection;
 float far=1.-smoothstep(5.,16.,length(vViewPosition));
 normal=normalize(abs(det)*normal-far*sign(det)*(dFdx(fold.x)*r1+dFdy(fold.x)*r2));`)
 }
 material.customProgramCacheKey=()=>'homespun'
}
// The turned-down collar, open under the beard.
function collar(material){
 // Share along the band, height and both radii, from the neck outwards.
 const rows=[[0,1.47,.13,.09],[.25,1.496,.106,.082],[.5,1.514,.108,.086],[.64,1.514,.13,.101],[.82,1.494,.165,.12],[1,1.449,.194,.136]],m=rows.length,n=56,open=.3
 const p=[],c=[],r=[],index=[],tone=new T.Color(0xeadcc2)
 for(let i=0;i<=n;i++){
  const a=open+(2*PI-2*open)*i/n,front=Math.pow(max0(cos(a)),3)
  rows.forEach(([f,y,w,d],j)=>{
   const tip=f>.6?front*(f-.6)*.055:0
   p.push(w*sin(a),y-tip,.106+d*cos(a)+.4*tip);r.push(p.at(-3),p.at(-2)-.62,p.at(-1))
   const k=(f<.4?.72:1)*(j===m-1?.88:1);c.push(tone.r*k,tone.g*k,tone.b*k)
   if(i&&j){const q=i*m+j;index.push(q-m-1,q-m,q-1,q-m,q,q-1)}
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('rest',new T.Float32BufferAttribute(r,3));g.setIndex(index);g.computeVertexNormals()
 const linen=material.clone();linen.side=T.DoubleSide;weave(linen,2)
 const mesh=new T.Mesh(g,linen);mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
const max0=v=>Math.max(0,v)
// Keep the painted flower, hinges and straps intact. The green panels
// have vertical grain, filtered at a distance to avoid shimmer on walks.
function paintedWood(pack){
 const m=pack.material=pack.material.clone()
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vBoard;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBoard=position;')
  shader.fragmentShader='varying vec3 vBoard;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float panel=step(diffuseColor.b*1.35,diffuseColor.g)*step(diffuseColor.r*.84,diffuseColor.g)*(1.-smoothstep(.085,.15,diffuseColor.r));
   float u=(vBoard.x+vBoard.z-.155*vBoard.y)*106.;
   float grain=u+1.1*sin(vBoard.y*8.+u*.16)+.27*sin(vBoard.y*21.+u*.42);
   float detail=1.-smoothstep(.5,2.7,fwidth(grain));
   diffuseColor.rgb*=1.+panel*(.056*sin(grain)+.045*sin(grain*2.7)+.025*sin(grain*6.))*detail;`)
 }
 m.customProgramCacheKey=()=>'painted-wood'
}
// Before the walker takes the model apart and remembers its shape.
export function linen(model){
 const mesh=name=>model.getObjectByName(name)
 paintedWood(mesh('pack'))
 for(const [name,part] of [['coat',0],['sleeve-1',1],['sleeve1',1],['leg-1',2],['leg1',2]]){
  const o=mesh(name),g=o.geometry,p=g.attributes.position
  // Compressed vertices are packed small, the cloth needs full floats.
  g.setAttribute('rest',new T.Float32BufferAttribute(Float32Array.from({length:3*p.count},(_,i)=>p.getComponent(i/3|0,i%3)),3))
  o.material=o.material.clone();weave(o.material,part)
 }
 // The sleeve is gathered into a narrow cuff.
 const g=mesh('sleeve-1').geometry,p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(y-.804)/.651
  if(t>.42)continue
  const cx=-.274+.067*t,cz=.113+.047*(1-t)**2-.059*sin(max0(t)*PI)
  const k=lerp(.9,1.13,smoothstep(t,.075,.15))*lerp(1,1/1.13,smoothstep(t,.18,.42))
  p.setX(i,cx+(x-cx)*k);p.setZ(i,cz+(z-cz)*k)
 }
 g.computeVertexNormals()
 mesh('coat').add(collar(mesh('coat').material))
}
