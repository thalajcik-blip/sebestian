import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {quality,onQuality} from './settings.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One reflection target per facade. Each pane has its own local UVs.
const glass={
 name:'Hand blown window glass',
 uniforms:{tDiffuse:{value:null},textureMatrix:{value:null},color:{value:null},live:{value:0}},
 vertexShader:`
 uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 world,face;
 varying vec2 pane;
 void main(){
  pane=uv;
  projected=textureMatrix*vec4(position,1.);
  world=(modelMatrix*vec4(position,1.)).xyz;
  face=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D tDiffuse;
 uniform float live;
 varying vec4 projected;
 varying vec3 world,face;
 varying vec2 pane;
 void main(){
  vec3 ray=world-cameraPosition;
  float d=length(ray);
  ray/=max(d,.001);
  vec2 p=vec2(world.x+world.z,world.y);
  vec2 edge=min(pane,1.-pane);
  float dust=1.-smoothstep(.0,.062,min(edge.x,edge.y));
  vec2 ripple=vec2(sin(17.*p.x+sin(7.*p.y)),cos(11.*p.y+sin(9.*p.x)));
  ripple+=.35*sin(42.*p.yx)+.18*cos(p*87.);
  vec2 warp=ripple*.0022+(pane-.5)*(.005+.013*dust);
  float facing=clamp(dot(-ray,face),0.,1.);
  // Schlick reflectance for two surfaces of thin soda-lime glass (IOR 1.52).
  float f=.04258+.95742*pow(1.-facing,5.);
  float reflectance=2.*f/(1.+f);
  vec3 r=reflect(ray,face);
  vec3 sky=mix(vec3(.095,.076,.057),vec3(.69,.78,.85),smoothstep(-.24,.46,r.y+warp.y));
  vec2 uv=projected.xy/max(.001,projected.w)+warp;
  vec3 reflected=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
  float weight=live*(1.-smoothstep(8.,13.,d))*step(.01,projected.w);
  vec3 light=mix(sky,reflected,weight);
  float dirt=dust*(.58+.21*ripple.x)+.05;
  vec3 tint=vec3(.49,.69,.65);
  float haze=1.-exp(-.002304*d*d);
  float opacity=mix(.17+.16*dirt,1.,reflectance);
  vec3 surface=light*reflectance+(.021+.038*dirt)*tint*(1.-reflectance);
  gl_FragColor=vec4(mix(surface/max(opacity,.001),vec3(.79,.76,.68),haze),opacity);
 }`
}

function curtains(width,height){
 const g=new T.PlaneGeometry(width,height,40,14)
 const p=g.attributes.position
 const colors=[]
 for(let i=0;i<p.count;i++){
  const u=g.attributes.uv.getX(i),v=g.attributes.uv.getY(i)
  const fold=Math.cos(8*Math.PI*u+.68*Math.sin(v*4+u))
  p.setXYZ(i,p.getX(i)*(.7+.3*v+.12*Math.cos(v*6)),p.getY(i)+.009*fold,.013*fold)
  const shade=.48+.22*fold+.16*v
  colors.push(shade,shade*.88,shade*.71)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}

export function windows(scene,boxes,submit,cam,well){
 const facades=new Map(),frame=new T.BoxGeometry()
 const paint=new T.MeshStandardMaterial({roughness:.72})
 const dark=new T.MeshBasicMaterial({color:0x191816})
 const cloth=new T.MeshBasicMaterial({color:0x75634d,vertexColors:true,side:T.DoubleSide})
 const curtainsByWall=[]
 for(const [x,y,z,w,h,d,,c] of boxes){
  const end=c==='557779'
  if(!end&&c!=='243238')continue
  const side=-Math.sign(end?z:x),width=end?w:d
  const tint=!end&&x<0?0xfff1cc:0x79513a
  const plane=end?z+side*d/2:x+side*.026
  const key=(end?'z':'x')+plane
  const angle=end?(side>0?0:Math.PI):side*Math.PI/2
  if(!facades.has(key))facades.set(key,{angle,origin:new T.Vector3(end?0:plane,0,end?plane:0),panes:[],centers:[]})
  const wall=facades.get(key)
  const u=end?side*x:-side*z
  const world=(a,b,t)=>new T.Vector3(u+a,y+b,t).applyAxisAngle(new T.Vector3(0,1,0),angle).add(wall.origin)
  wall.centers.push(world(0,0,0))
  function bar(a,b,t,breadth,height,depth,back=false){
   const p=world(a,b,t)
   submit(back?'window interior':'painted frame',frame,back?dark:paint,...p,breadth,height,depth,back?0xffffff:tint,0,angle)
  }
  bar(0,0,-.038,width,h,.009,true)
  const split=h*.147
  for(const s of [-1,1]){
   bar(s*width/2,0,.013,.106,h+.1,.11)
   bar(0,s*h/2,.016,width+.103,.101,.115)
   bar(s*(width/2-.035),0,.068,.018,h,.021)
   bar(0,s*(h/2-.036),.07,width,.018,.02)
   const curtain=curtains(.132+.04*Math.sin(x+z),h)
   curtain.rotateY(angle).translate(...world(s*(width/2-.059),0,-.018))
   curtainsByWall.push(curtain)
   const top=h/2-split,bottom=h/2+split
   for(const [v,height] of [[split+top/2,top], [split-bottom/2,bottom]]){
    wall.panes.push(new T.PlaneGeometry(width/2,height).translate(u+s*width/4,y+v,0))
   }
  }
  bar(0,0,.018,.052,h,.088)
  bar(0,split,.021,width,.052,.09)
 }
 const fabric=new T.Mesh(mergeGeometries(curtainsByWall),cloth)
 scene.add(fabric)
 const group=new T.Group()
 scene.add(group)
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),1.02)
 const normal=new T.Vector3(),offset=new T.Vector3()
 let frameNo=0,wellAt=-100
 for(const wall of facades.values()){
  const mirror=new Reflector(mergeGeometries(wall.panes),{shader:glass,textureWidth:640,textureHeight:480,multisample:0,clipBias:.001})
  mirror.rotation.y=wall.angle
  mirror.position.copy(wall.origin)
  mirror.material.transparent=true
  mirror.material.depthWrite=false
  const capture=mirror.onBeforeRender
  mirror.onBeforeRender=function(renderer,scene,camera){
   if(camera!==cam||!wall.refresh)return
   group.visible=false
   const visible=well.visible
   well.visible=false
   try{
    capture.call(this,renderer,scene,camera)
    this.material.uniforms.live.value=1
    wall.last=frameNo
   }finally{group.visible=true;well.visible=visible}
  }
  wall.mirror=mirror
  wall.last=-100
  group.add(mirror)
 }
 // Avoid recursive passes from the well, and budget one facade update per frame.
 const water=well.onBeforeRender
 well.onBeforeRender=function(...args){
  // The well shows a small round of sky, which may lag on lower levels.
  const pause=quality().mirror||45
  if(frameNo-wellAt<pause||cam.position.distanceTo(well.position)>11&&wellAt>=0)return
  wellAt=frameNo
  group.visible=false
  try{water.apply(this,args)}finally{group.visible=true}
 }
 onQuality(({mirror})=>{
  if(!mirror)for(const wall of facades.values())wall.mirror.material.uniforms.live.value=0
 })
 const previous=new T.Matrix4()
 return ()=>{
  frameNo++
  cam.updateMatrixWorld()
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  const moved=!previous.equals(vp)
  previous.copy(vp)
  let selected,priority=0
  const pause=quality().mirror,due=pause&&frameNo%pause===0
  for(const wall of facades.values()){
   wall.refresh=false
   normal.set(Math.sin(wall.angle),0,Math.cos(wall.angle))
   const depth=normal.dot(offset.subVectors(cam.position,wall.origin))
   wall.mirror.visible=depth>0
   if(depth<=0)continue
   let distance=Infinity
   for(const p of wall.centers){
    bounds.center.copy(p)
    if(frustum.intersectsSphere(bounds))distance=Math.min(distance,p.distanceTo(cam.position))
   }
   const age=frameNo-wall.last
   if(!due||distance>14||(!moved&&age<5))continue
   const score=age/(1+distance)
   if(score>priority){priority=score;selected=wall}
  }
  if(selected)selected.refresh=true
 }
}
