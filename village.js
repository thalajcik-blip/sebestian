import {schoolExterior} from './school-exterior.js'
import {grapevine} from './grapevine.js'
import {thatch} from './thatch.js?seated'
import {timberBarn,weathered} from './barn.js'
import {pawTexture} from './nature.js'
import {countryside} from './countryside.js?summer'
import {passage} from './passage.js'
import {fence} from './fence.js'
import {windows} from './windows.js?levels'
import {butterflies} from './butterflies.js?wings2'
import {sway,windShadows} from './breeze.js?canopy'
import {grassMargin} from './terrain.js?chapter'
import {tuft,flowers} from './garden.js?canopy'
import {Reflector} from 'three/addons/objects/Reflector.js'
import * as T from 'three'
import {cx,cz} from './chapel.mjs'
import {onQuality} from './settings.js'
import {doorstepSeat} from './bench.js?seat'
import {waysideCross,onSteps} from './wayside-cross.js'
// The season is false for the farewell's autumn, true for spring or 'summer'.
export async function village(canvas,loading,touchDevice,spring=false,extension=()=>false){
 const summer=spring==='summer'
 loading(5)
 const render=new T.WebGLRenderer({canvas,antialias:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.045,340)
 // Progress measures startup work, including parsing and the first render.
 async function loadData(url,format){
  const response=await fetch(url)
  if(!response.ok)throw new Error(url+' HTTP '+response.status)
  return response[format]()
 }
 let assetsReady=0
 const [world,raw,atlas,tree]=await Promise.all([
  loadData('world.json?school-tree','json'),
  loadData('light.bin?barn-trees','arrayBuffer'),
  ...['atlas.png','tree.png'].map(f=>new T.TextureLoader().loadAsync(f))
 ].map(async task=>{
  const result=await task
  loading(5+5*++assetsReady)
  return result
 }))
 const {boxes,trees,stops}=world
 // Keep the full foundation footprint for navigation under the recessed facade.
 const obstacles=boxes.filter(b=>b[9]).map(b=>{
  const [x,y,z,w,h,d]=b
  if(w===5.73)return [x-Math.sign(x)*.135,y,z,6,h,d]
  if(d===4.73)return [x,y,z-Math.sign(z)*.135,w,h,5]
  return b
 })
 const sun=new T.DirectionalLight(spring?0xfff0ce:0xffda98,3.8)
 sun.position.set(-25.2,26,-16.4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:74})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
 scene.add(sun,new T.HemisphereLight(0xfffaff,summer?0xcdc68c:spring?0xb7c996:0xe5bd8c,spring?.66:.43))
 scene.background=new T.Color(0xc9dcef);scene.fog=new T.FogExp2(summer?0xe2e4d6:spring?0xd7e9e9:0xe6d7bd,spring?.019:.026)
 function add(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);windShadows(o);o.receiveShadow=o.castShadow=true;scene.add(o);return o
 }
 const maps=[]
 for(let i=0;i<4;i++){
  let c=document.createElement('canvas');c.width=c.height=608
  c.getContext('2d').drawImage(atlas.image,i%2*627+10,Math.floor(i/2)*627+10,607,607,0,0,608,608)
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;maps.push(t)
 }
 countryside(scene,maps[2],touchDevice,spring)
 function texture(t){t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
 const ground=texture(new T.DataTexture(new Uint8Array(raw,0,65536),128,128))
 const walls=texture(new T.DataTexture(new Uint8Array(raw,65536,9216),48,48))
 const probes=texture(new T.Data3DTexture(new Uint8Array(raw,74752),5,3,48))
 const pawMap=pawTexture()
 const materials=[...maps,weathered(maps[1])].map((map,i)=>{
  let m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:[.035,.04,.085,.07,.055][i],roughness:.88})
  m.customProgramCacheKey=()=>String(i)
  m.onBeforeCompile=s=>{
  if(i===2)s.uniforms.pawMap={value:pawMap}
  Object.assign(s.uniforms,{ground:{value:ground},walls:{value:walls},probes:{value:probes}})
  s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  ${i===0?`if(abs(normal.y)<.1){
   vMapUv=vec2(abs(normal.x)>.5?wp.z:wp.x,wp.y)/2.6;
   vBumpMapUv=vMapUv;
  }`:''}`)
  s.fragmentShader=`varying vec3 wp;uniform sampler2D ground,walls;
  ${i===2?'uniform sampler2D pawMap;':''}uniform highp sampler3D probes;
  vec3 probe(float a){vec3 q=clamp((wp-vec3(-8.,1.,-16.))/vec3(4.,3.,4.),vec3(0.),vec3(4.,2.,7.));q.z+=8.*a;return texture(probes,(q+.5)/vec3(5.,3.,48.)).rgb;}
  float stain(){return smoothstep(.3,.85,.53+.25*sin(wp.x*2.+sin(wp.z*3.))+.18*cos(wp.z*4.2+wp.x));}
  `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  ${i===0?'diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,.33);':''}
  float wet=stain()*exp(-max(wp.y,0.)*4.);
  roughnessFactor-=.57*wet;
  diffuseColor.rgb*=1.-.38*wet-.14*exp(-abs(wp.y-.3)*2.);`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 gi=probe(N.x>0.?0.:1.)*N.x*N.x+probe(N.y>0.?2.:3.)*N.y*N.y+probe(N.z>0.?4.:5.)*N.z*N.z;
  if(wp.y<.01)gi=texture2D(ground,(wp.xz+vec2(20.,26.))/vec2(40.,44.)).rgb;
  ${world.surfaces.slice(1).map(([x,y,z,w,h],j)=>`if(abs(wp.x-(${x}))<.02 && wp.y<3.3 && abs(wp.z-(${z.toFixed(3)}))<${w/2}.)gi=texture2D(walls,vec2((wp.z-(${z.toFixed(3)}))/${w}.+.5,(clamp(wp.y/3.3,.042,.958)+${j}.)*.25)).rgb;`.replace('7.5.','7.5').replace('4.5.','4.5')).join('\n')}
  reflectedLight.indirectDiffuse+=gi*diffuseColor.rgb*.76;`)
  if(i===2)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  vec3 paw=texture2D(pawMap,vec2(wp.x/3.+.5,(-wp.z-1.)/6.)).rgb;
  vec2 slope=paw.gb-vec2(128./255.);
  normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*1.45);
  diffuseColor.rgb*=1.-.81*paw.r+.5*length(slope);
  roughnessFactor=max(.28,roughnessFactor-.17*paw.r);`)
  if(i===2&&spring)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float field=max(smoothstep(16.,18.,wp.z),smoothstep(10.,11.5,wp.x)*smoothstep(0.,2.,wp.z));
   float path=min(wp.z<20.?abs(wp.x-12.95-.4*sin(wp.z*.56)):99.,wp.x>-13.?abs(wp.z-19.91+.4*smoothstep(-1.,3.,wp.x)):99.);
   if(wp.z<22.)path=min(path,abs(wp.x-9.));
   ${summer?`// The road to Tvarožná leaves the lane behind the school between stubble fields.
   if(wp.z<1.){
    path=min(path,abs(wp.x-17.2-.35*sin(wp.z*.31)));
    if(wp.x>12.)path=min(path,wp.x<17.2?abs(wp.z+.7):99.);
    field=max(field,smoothstep(14.6,15.6,wp.x));
   }
   float stubble=smoothstep(18.9,19.7,wp.x+.2*sin(wp.z*2.3))*(1.-smoothstep(.2,1.2,wp.z));
   float drill=.5+.5*sin(wp.x*17.95);
   `:''}   diffuseColor.rgb*=mix(vec3(1.),${summer?'mix(vec3(.6,.78,.32),vec3(1.72,1.5,.8)*(.8+.28*drill),stubble)':'vec3(.43,.78,.26)'},field*smoothstep(.85,1.55,path+.19*sin(wp.z*5.+wp.x*2.)));`)
  };return m
 })
 const batch=new Map(),tmp=new T.Object3D()
 function submit(kind,g,m,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  const key=[kind,Math.floor(x/8),Math.floor(z/8)].join('/')
  if(!batch.has(key))batch.set(key,{g,m,list:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
  const matrix=tmp.matrix.clone()
  batch.get(key).list.push([matrix,new T.Color(c)])
  return matrix
 }
 function flush(){
  for(let [key,{g,m,list}] of batch){
  let o=new T.InstancedMesh(g,m,list.length)
  o.name=key.split('/')[0]
  const plenty=/^(grass|bankGrass|stone)$/.test(o.name)?'grass':o.name==='blossom'?'blossom':null
  if(plenty){
   // Shuffled blades thin out evenly when a lower level draws fewer.
   let seed=list.length
   for(let i=list.length-1;i>0;i--){
    seed=(seed*16807+11)%2147483647
    const j=seed%(i+1);[list[i],list[j]]=[list[j],list[i]]
   }
   onQuality(level=>{o.count=Math.ceil(list.length*level[plenty])})
  }
  list.forEach(([a,c],i)=>{o.setMatrixAt(i,a);o.setColorAt(i,c)})
  windShadows(o);o.castShadow=o.receiveShadow=true;scene.add(o)
  }batch.clear()
 }
 const cube=new T.BoxGeometry()
 thatch(add,boxes)
 schoolExterior(add,submit,maps[1])
 grapevine(add,spring)
 timberBarn(submit,materials[4])
 const gate=passage(scene,boxes,maps[1])
 waysideCross(scene,obstacles,spring)
 for(let [x,y,z,w,h,d,m,c,a=0,,tag] of gate.fixed){
  if(tag==='school-roof'||tag==='bench'||tag==='thatch-x'||tag==='thatch-z')continue
  // Replace only the placeholder latch at Kubínek’s entrance.
  if(x<0&&(c==='32271b'||c==='342618')&&Math.abs(z-3.21)<.12)continue
  if(c==='ad926e'||c==='886645')continue
  if(c==='243238'||c==='557779'||c==='f4e3c2')continue
  // Per-face world-scale UVs follow the local plank and tile axes.
  let key=[tag==='barn'?4:m,w,h,d].join(':'),g=cube.clone(),uv=g.attributes.uv
  for(let j=0;j<24;j++){
  const face=j>>3,u=face===0?d:w,v=face===1?d:h
  const scale=[2.6,1.35,3.8,1.9][m]
  uv.setXY(j,uv.getX(j)*u/scale,uv.getY(j)*v/scale)
  }
  submit(key,g,materials[tag==='barn'?4:m],x,y,z,w,h,d,'#'+c,a)
 }
 const fenceSeats=fence(boxes,submit,maps[1])
 flush()
 tree.colorSpace=T.SRGBColorSpace
 function glazing(){
  const mirror=new Reflector(new T.CircleGeometry(.82,48),{textureWidth:512,textureHeight:512,color:0x657478})
  mirror.rotation.x=-Math.PI/2;mirror.position.set(2,.64,-8);scene.add(mirror)
  const updateWindows=windows(scene,boxes,submit,cam,mirror)
  flush()
  return updateWindows
 }
 async function meadow(free,clearFind=()=>false,register){
  const worker=new Worker('scatter.js?chapter',{type:'module'})
  const data=await new Promise((resolve,reject)=>{
   worker.onerror=reject
   worker.onmessage=event=>resolve(event.data)
  }).finally(()=>worker.terminate())
  const meadow=sway(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}),'grass')
  if(location.search.includes('stats'))console.info('Grass blades',data.filter(v=>v[2]).length*7)
  let blade=tuft(),rock=new T.IcosahedronGeometry(.5,0),m=new T.MeshStandardMaterial({side:T.DoubleSide})
  const grass=summer?[0x7d9a41,0xa2ab50,0xbdb45c,0x5f8339]:spring?[0x73a744,0x98bd50,0xb4ca6b,0x518735]:[0x94893a,0xb09a48,0xc6ab62,0x787a36]
  for(let [x,z,b,r,s,t] of data){
   if(Math.abs(x-doorstepSeat.x)<1.02+.1*r&&Math.abs(z-doorstepSeat.z-.22)<.7+.1*r)continue
   if(clearFind(x,z,r)||gate.clear(x,z)||onSteps(x,z))continue
   if(x<-1.85+ .08*Math.sin(z*9)&&Math.abs(z-world.bench.z)<1.02&&x>-3)continue
   if(x<cx+2.15&&Math.abs(z-cz)<2.13)continue
   let h=b?.12+.25*r:.015+s*.045
   if(b&&Math.hypot(x-3,z-5)<1.86)h*=.22
   submit(b?'grass':'stone',b?blade:rock,b?meadow:m,x,b?0:h*.4,z,b?.32:h*2,h,b?.32:h,b?grass[Math.floor(t*4)]:0x968267,b?0:s*.7,t*6,b?0:r*.6)
  }
  const flutter=butterflies(scene,flowers(submit,free,grassMargin,!spring),free,register)
  flush()
  return flutter
 }
 function passable(x,z){
  return ((Math.abs(x)<8.7||(x>cx-1.6&&x<cx+2&&Math.abs(z-cz)<1.64))&&z>-16&&z<12.15||extension(x,z))&&Math.hypot(x-2,z+8)>1.49&&!trees.some(([a,b])=>Math.hypot(x-a,z-b)<.94)&&!obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2+.29&&Math.abs(z-b)<d/2+.29)
 }
 return {render,scene,cam,world,tree,trees,boxes,stops,obstacles,sun,probes,add,maps,submit,flush,gate,fenceSeats,glazing,meadow,passable}
}
