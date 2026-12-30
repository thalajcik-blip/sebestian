// Snow over the yard of chapter V. It lies on whatever faces the sky, drawn in
// the shaders of the materials that are there anyway, so no season needs models
// of its own. `cover.value` 0 to 1 says how much has fallen.
import * as T from 'three'
import {onQuality} from './settings.js'

export const cover={value:0}
// Hills far away take no light, so the dusk has to be told to them.
export const gloom={value:new T.Color(1,1,1)}
const known=new WeakSet()
// even: the whole surface, such as the ground. most is how white it gets.
export function snowed(root,{even=false,most=1}={}){
 root.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[])snowy(m,even,most)})
}
export function snowy(m,even=false,most=1){
 if(known.has(m)||m.isShaderMaterial)return
 known.add(m)
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=function(s,r){
  before.call(this,s,r);s.uniforms.snowfall=cover;s.uniforms.gloom=gloom
  s.vertexShader='varying vec3 vSnowAt;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 snowAt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    snowAt=instanceMatrix*snowAt;
   #endif
   vSnowAt=(modelMatrix*snowAt).xyz;`)
  // The room lies high above the yard and shares some of its materials. Under
  // the roof of the cottage nothing falls either.
  s.fragmentShader='varying vec3 vSnowAt;uniform float snowfall;uniform vec3 gloom;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(snowfall>0.&&vSnowAt.y<40.&&!(vSnowAt.y<1.95&&vSnowAt.z<-12.1&&vSnowAt.z>-16.9&&abs(vSnowAt.x-1.5)<6.4)){
    float lying=${even?'1.':'smoothstep(.34,.62,normalize(cross(dFdx(vSnowAt),dFdy(vSnowAt))).y+.09*sin(vSnowAt.x*7.+vSnowAt.z*5.)*sin(vSnowAt.z*9.-vSnowAt.x*3.))'};
    float under=dot(diffuseColor.rgb,vec3(.3,.6,.1)),drift=.5+.5*sin(vSnowAt.x*.9+1.7*sin(vSnowAt.z*.6))*sin(vSnowAt.z*1.1);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.84,.94)*(.86+.5*min(under,.4)-.07*drift)${m.isMeshBasicMaterial?'*gloom':''},lying*snowfall*${most.toFixed(2)});
   }`)
 }
 m.customProgramCacheKey=()=>key+'|snow'+even+most+!!m.isMeshBasicMaterial
}
// Flakes between the window and the road. The shader moves them.
export function flakes(root){
 const n=1500,p=[],own=[];for(let i=0;i<n;i++){p.push(-12+21*Math.random(),7*Math.random(),-11.4+16*Math.random());own.push(Math.random())}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('own',new T.Float32BufferAttribute(own,1))
 const time={value:0},much={value:0},points=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,much},
  vertexShader:'attribute float own;uniform float time;void main(){vec3 p=position;p.y=mod(p.y-time*(.55+.5*own),7.);p.x+=.35*sin(time*.6+own*40.)-.12*p.y;p.z+=.25*sin(time*.47+own*70.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=clamp((14.+16.*own)/gl_Position.w,1.2,11.);}',
  fragmentShader:'uniform float much;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.97,1.,much*smoothstep(.5,.12,d));}'}))
 points.frustumCulled=false;points.visible=false;points.renderOrder=8;root.add(points)
 onQuality(q=>g.setDrawRange(0,Math.round(n*Math.min(1,.35+.65*q.grass))))
 return {fall(f){much.value=f;points.visible=f>0},update(t){time.value=t}}
}
