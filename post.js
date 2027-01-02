import {hdr} from './hdr.js'
import * as T from 'three'
import {onQuality,measureFrame} from './settings.js'
import {layeredShadows} from './shadows.js'
export function post(renderer,scene,camera,sun,probes,touch=false){
 const shadows=layeredShadows(renderer,sun),defines={},passes=[]
 let pixels
 const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 let frame=target(),last=target(),next=target()
 frame.depthBuffer=true;frame.depthTexture=new T.DepthTexture(1,1)
 frame.texture.generateMipmaps=true;frame.texture.minFilter=T.LinearMipMapLinearFilter
 let present
 if(new URLSearchParams(location.search).has('hdr'))hdr(renderer).then(fn=>present=fn).catch(console.warn)
 const output=target()
 const plane=new T.PlaneGeometry(2,2),ortho=new T.OrthographicCamera()
 const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const U={air:{value:1},volume:{value:probes},eye:{value:camera.position},basis:{value:camera.matrixWorld},inverseP:{value:camera.projectionMatrixInverse},img:{value:frame.texture},depth:{value:frame.depthTexture},history:{value:null},pixel:{value:new T.Vector2()},shaft:{value:new T.Vector3()},blend:{value:0},clock:{value:0},range:{value:new T.Vector2()}}
 function pass(fragmentShader){
 const material=new T.ShaderMaterial({defines,vertexShader,uniforms:U,depthTest:false,depthWrite:false,fragmentShader:`varying vec2 v;uniform sampler2D img,depth,history;uniform vec2 pixel;uniform vec3 shaft;uniform float blend,clock;
 uniform highp sampler3D volume;uniform vec3 eye;uniform float air;uniform mat4 basis,inverseP;
 uniform vec2 range;float Z(vec2 p){return range.x/(1.-texture2D(depth,p).x*range.y);}
 `+fragmentShader})
 passes.push(material)
 return new T.Mesh(plane,material)
 }
 const effects=pass(`void main(){
 vec2 d=v-.5,p=.5+d*(.977+.046*dot(d,d));
 float z=Z(p),ao=0.;
 vec3 c=texture2D(img,p).rgb;
 float seed=fract(sin(dot(gl_FragCoord.xy,vec2(12.12,78.4))+clock)*434.1);
 #if OCCLUSION>0
 for(int i=0;i<OCCLUSION;i++){
 float a=(float(i)+seed)*2.39996;
 vec2 off=vec2(cos(a),sin(a))*pixel*min(36.,80./z)*(.12+.9*float(i)/float(OCCLUSION));
 float dz=z-Z(p+off);
 ao+=smoothstep(.015,.14,dz)*(1.-smoothstep(.16,.68,dz));
 }
 c*=1.-.58*ao/float(OCCLUSION);
 #endif
 vec3 ray=mat3(basis)*(inverseP*vec4(p*2.-1.,1.,1.)).xyz;
 float ds=min(z,28.)/float(MIST);
 vec3 scatter=vec3(0.);
 for(int i=0;i<MIST;i++){
 float dist=ds*(float(i)+seed);
 vec3 at=eye+ray*dist;
 vec3 q=clamp((at-vec3(-8.,1.,-16.))/vec3(4.,3.,4.),vec3(0.),vec3(4.,2.,7.));
 q.z+=16.;
 scatter+=texture(volume,(q+.5)/vec3(5.,3.,48.)).rgb*exp(-.1*max(at.y,0.)-.038*dist)*ds;
 }
 c+=scatter*air*vec3(.014,.011,.008);
 #if SHAFTS>0
 float light=0.;
 for(int i=0;i<SHAFTS;i++){
 float t=(float(i)+seed)/float(SHAFTS);
 vec2 q=mix(p,shaft.xy,t*.88);
 light+=step(320.,Z(q))*(1.-t);
 }
 c+=vec3(1.,.76,.39)*light*.396/float(SHAFTS)*shaft.z;
 #endif
 vec3 glow=textureLod(img,p,4.).rgb+textureLod(img,p,6.).rgb;
 c+=max(glow-1.6,vec3(0.))*.115;
 float exposure=clamp(.42/max(.01,dot(textureLod(img,vec2(.5),12.).rgb,vec3(.21,.72,.07))),.67,1.65);
 vec4 old=texture2D(history,v);
 exposure=mix(exposure,old.a,old.a>0.?.962:0.);
 gl_FragColor=vec4(mix(c,old.rgb,blend),exposure);
 }`)
 const grade=pass(`void main(){
 vec4 h=texture2D(history,v);vec3 c=h.rgb*h.a;
 c*=vec3(1.05,1.,.93)*(1.-.56*dot(v-.5,v-.5));
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,.92);
 gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(.4545)),1.);
 }`)
 const linear=pass(`void main(){
 vec4 h=texture2D(history,v);vec3 c=h.rgb*h.a*vec3(1.05,1.,.93)*(1.-.56*dot(v-.5,v-.5));
 gl_FragColor=vec4(3.*c/(c+2.),1.);
 }`)
 function resize(){
 let scale=Math.min(touch?1.2:1.4,devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight)))
 let w=Math.floor(innerWidth*scale),h=Math.floor(innerHeight*scale)
 renderer.setSize(w,h,false);renderer.domElement.style.cssText='width:100%;height:100%'
 for(let t of [frame,last,next,output])t.setSize(w,h)
 U.pixel.value.set(1/w,1/h);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 onQuality(level=>{
 pixels=level.pixels[touch?0:1]
 Object.assign(defines,{OCCLUSION:level.occlusion,MIST:level.mist,SHAFTS:level.shafts})
 for(const material of passes)material.needsUpdate=true
 resize()
 })
 addEventListener('resize',resize)
 const old=new T.Matrix4()
 // Lamps in a room or at the tavern change every shader in the scene. Build
 // those versions during loading instead of at the cut.
 async function warm(...lamps){
 for(const count of lamps){
 const lights=Array.from({length:count},()=>new T.PointLight(0,0))
 if(count)scene.add(...lights)
 renderer.setRenderTarget(frame)
 try{renderer.compile(scene,camera)}finally{renderer.setRenderTarget(null);scene.remove(...lights)}
 await new Promise(done=>setTimeout(done))
 }
 }
 function draw(movingSubject=false){
 measureFrame();shadows.request()
 renderer.setRenderTarget(frame);renderer.render(scene,camera)
 U.blend.value=old.equals(camera.matrixWorld)?(movingSubject?.12:.83):0;old.copy(camera.matrixWorld)
 const p=U.shaft.value.copy(sun.position).normalize().multiplyScalar(60).add(camera.position).project(camera)
 p.set(.5+.5*p.x,.5+.5*p.y,p.z<1?sun.userData.shafts??1:0)
 U.air.value=sun.userData.air??1
 U.range.value.set(camera.near,1-camera.near/camera.far);U.clock.value+=.27;U.history.value=last.texture
 renderer.setRenderTarget(next);renderer.render(effects,ortho)
 U.history.value=next.texture;renderer.setRenderTarget(null);renderer.render(grade,ortho)
 if(present){renderer.setRenderTarget(output);renderer.render(linear,ortho);renderer.setRenderTarget(null);present(output)}
 ;[last,next]=[next,last]
 }
 return Object.assign(draw,{warm})
}
