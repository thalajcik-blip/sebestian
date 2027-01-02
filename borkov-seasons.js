// Small seasonal details in the flat part of the yard. Reuse the same
// ground patches for autumn puddles and the last scraps of spring snow.
import * as T from 'three'
import {dice} from './brno-masonry.js'
import {road} from './borkov-ground.js'
import {at,fenced} from './pastouska.js'

export function yardDetails(root,time,wet){
 const pools=[[-1.95,-10.65,.43,.24],[-.65,-6.27,.28,.5],[.17,-2.62,.24,.46],[1.4,-9.15,.22,.33],
  [-3,road(-3)+.46,.57,.17],[.9,road(.9)-.48,.65,.16],[4.4,road(4.4)+.48,.52,.15]]
 const snow=[[-5.28,-14,.26,1.12],[-5.46,-13.1,.29,.45],[-6.9,-14.5,.7,.42],
  [fenced.west+.18,-7,.24,1.4],[fenced.west+.3,-5.7,.32,.54],[at.kennel[0]+.65,-10.15,.27,.54],
  [-3.96,-11.64,.72,.28],[5.3,-.17,1.16,.22],[4.36,-.31,.42,.19]]
 const thaw={value:0}
 const patches=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time,wet,thaw},
  vertexShader:`
   varying vec2 local;
   varying vec3 world;
   void main(){
    local=uv*2.-1.;
    world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   uniform float wet,time,thaw;
   varying vec2 local;
   varying vec3 world;
   void main(){
    vec2 p=world.xz;
    float noise=sin(p.x*23.+sin(17.*p.y))*cos(29.*p.y)+.4*sin(73.*p.x+33.*p.y);
    float d=length(local)+.09*noise+.04*sin(p.x*46.-p.y*53.);
    float edge=1.-smoothstep(.66,.93,d);
    vec3 col;
    if(thaw>.5){
     col=mix(vec3(.24,.24,.18),vec3(.52,.59,.65),1.-smoothstep(.41,.78,d+.08*noise));
    }else{
     float sky=1.-normalize(cameraPosition-world).y;
     float f=fract(time*1.4+dot(world.xz,vec2(.07,.09)));
     float ring=length(local-vec2(.19,-.13))-.73*f;
     float ripple=(1.-smoothstep(.0,.052,abs(ring)))*sin(f*3.14159);
     col=mix(vec3(.062,.047,.034),vec3(.34,.42,.49),.09+.63*sky*sky+.025*noise);
     col+=vec3(.13*ripple*wet);
     col=mix(col,vec3(.06,.046,.031),smoothstep(.55,.78,d));
    }
    gl_FragColor=vec4(col,edge*(thaw>.5?.88:.72));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),Math.max(pools.length,snow.length))
 patches.visible=false;patches.renderOrder=5;root.add(patches)
 const rand=dice(1871),points=[]
 for(const [x,z] of [[-3.7,-10.5],[.55,-11.3],[-6,-14],[4.5,-1.2],[-2.8,1.1],[6,-7.2]]){
  for(let i=0;i<9;i++)points.push(x+rand()*1.7-.85,.29+rand()*.65,z+rand()*1.4-.7)
 }
 const specks=new T.BufferGeometry()
 specks.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const insects=new T.Points(specks,new T.ShaderMaterial({
  uniforms:{time},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   varying float opacity;
   void main(){
    vec3 p=position;
    float a=time*(1.4+fract(position.z)) + position.y*42.;
    p+=vec3(.18*sin(a),.064*cos(a*1.7),.12*sin(a*.83));
    vec4 v=modelViewMatrix*vec4(p,1.);
    opacity=(.31+.25*sin(4.*a))*(1.-smoothstep(2.,6.,-v.z));
    gl_PointSize=clamp(5./max(.1,-v.z),1.,2.8);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying float opacity;
   void main(){gl_FragColor=vec4(1.,.91,.64,opacity*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));}
  `
 }))
 root.add(insects)
 return name=>{
  insects.visible=name==='leto'
  patches.visible=name==='jaro'||(name==='podzim'&&wet.value>0)
  if(!patches.visible)return
  thaw.value=+(name==='jaro')
  const rows=thaw.value?snow:pools
  patches.count=rows.length
  rows.forEach(([x,z,w,d],i)=>patches.setMatrixAt(i,new T.Matrix4().makeScale(w,1,d).setPosition(x,thaw.value?.012:.035,z)))
  patches.instanceMatrix.needsUpdate=true
  patches.computeBoundingSphere()
 }
}
