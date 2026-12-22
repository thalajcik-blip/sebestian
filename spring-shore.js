// The pond itself: a reflecting surface, an earthen bank and shoreline plants.
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {quality} from './settings.js'
import {sway} from './breeze.js?canopy'
import {kit} from './spring-props.js'

const {sin,cos,PI,hypot}=Math
const {smoothstep,lerp}=T.MathUtils
const level=.037

const noise=`
 float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 // Value noise with its analytic slope in yz.
 vec3 noised(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+1.);
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));
 }`
const shader={
 name:'PondWater',
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},time:{value:0},ice:{value:0},
  live:{value:0},light:{value:1},sunColor:{value:new T.Color(0xfff0ce)},sunDir:{value:new T.Vector3(0,1,0)}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 mirrored;varying vec3 at;varying float depth;
  void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   at=world.xyz;depth=length(uv*2.-1.);mirrored=textureMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*viewMatrix*world;
  }`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time,ice,live,light;uniform vec3 sunColor,sunDir;
  varying vec4 mirrored;varying vec3 at;varying float depth;${noise}
  // Scattered round leaves. Far away they average out instead of shimmering.
  vec2 floating(vec2 p,float amount){
   p*=33.;
   vec2 cell=floor(p),q=fract(p)-.5-.5*(vec2(hash(cell+3.),hash(cell+9.))-.5);
   float size=.13+.12*hash(cell+21.),soft=fwidth(p.x)+fwidth(p.y);
   float dot_=step(hash(cell),amount)*(1.-smoothstep(size-.4*soft,size+.03+.4*soft,length(q)));
   return vec2(mix(dot_,amount*.12,smoothstep(.5,1.3,soft)),hash(cell+5.));
  }
  void main(){
   float t=time*(1.-ice),far=length(cameraPosition-at);
   vec2 p=at.xz;
   vec3 view=(cameraPosition-at)/far;
   // Broad swell everywhere, fine ripples only where the breeze touches it.
   float breeze=smoothstep(.36,.72,noised(p*.42+vec2(-.13,-.06)*t).x);
   vec2 slope=.030*noised(p*1.3+vec2(-.34,-.11)*t).yz
    +.032*noised(mat2(.8,.6,-.6,.8)*p*3.1+vec2(.21,-.45)*t).yz;
   vec2 fine=noised(mat2(.6,-.8,.8,.6)*p*8.+vec2(-1.,.5)*t).yz+.75*noised(p*vec2(17.,13.)+vec2(1.3,.9)*t).yz;
   slope+=fine*(.012+.045*breeze)/(1.+.07*far);
   slope*=1.-.93*ice;
   vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
   float facing=max(dot(n,view),0.);
   float fresnel=mix(.07,.86,pow(1.-facing,3.2));

   // Mud and weed show through in the shallows, deeper water turns green.
   float grain=noised(p*5.).x*.6+noised(p*19.).x*.4;
   float shallow=smoothstep(.5,.98,depth+.09*(noised(p*1.7).x-.5));
   vec3 bed=mix(vec3(.105,.083,.044),vec3(.19,.15,.085),grain);
   vec3 body=mix(vec3(.012,.052,.047),vec3(.048,.082,.034),smoothstep(.1,.72,depth));
   body=mix(body,bed,shallow*.72);
   // Sunlight focused by the waves on the shallow bed.
   vec2 lens=p*3.4+.55*noised(p*2.3-.2*t).yz;
   float net=(1.-abs(noised(lens+.3*t).x*2.-1.))*(1.-abs(noised(lens*1.37-.26*t).x*2.-1.));
   body+=pow(net,3.)*shallow*.11*vec3(1.,.92,.6)*light;
   body*=.36+.64*light;

   vec2 uv=mirrored.xy/mirrored.w+n.xz*vec2(.17,.31)*(1.-.6*ice);
   vec3 sky=mix(vec3(.61,.71,.77),vec3(.45,.6,.75),facing)*(.25+.75*light);
   vec3 mirror=mix(sky,min(texture2D(tDiffuse,clamp(uv,.002,.998)).rgb,vec3(1.3)),live);
   vec3 c=mix(body,mirror,fresnel);
   // Narrow sun glitter, and faint light on every ripple facing the sky.
   vec2 chop=slope*1.6+.085*noised(p*31.+vec2(1.7,-2.3)*t).yz+.06*noised(p*57.-vec2(2.1,1.4)*t).yz;
   vec3 facet=normalize(vec3(-chop.x,1.,-chop.y));
   float spark=smoothstep(.45,1.,pow(max(dot(facet,normalize(sunDir+view)),0.),700.));
   c+=sunColor*light*(1.-ice)*(spark*1.1+.085*breeze*smoothstep(.035,.11,dot(slope,normalize(sunDir.xz))));

   // Duckweed gathers in quiet bays along the bank.
   float bay=smoothstep(.55,.75,noised(p*.9+7.).x)*smoothstep(.78,.96,depth+.12*(noised(p*6.).x-.5));
   vec2 weed=vec2(0.);
   if(bay>.01){
    weed=floating(p,bay*.6);
    weed=max(weed,floating(mat2(.8,.6,-.6,.8)*p*1.27+3.,bay*.6));
    weed=max(weed,floating(mat2(.28,.96,-.96,.28)*p*1.6+8.,bay*.7));
   }
   float leaf=weed.x;
   c=mix(c,mix(vec3(.10,.20,.03),vec3(.23,.33,.06),weed.y)*(.3+.7*light),leaf*(1.-ice));

   float lap=.008*sin(2.*t+9.*noised(p*1.1).x);
   float rim=smoothstep(.955+lap,.985+lap,depth)*(1.-smoothstep(.985+lap,1.,depth));
   c+=rim*.07*light*(1.-ice);
   float crack=1.-smoothstep(0.,.035,abs(noised(p*1.1+.35*noised(p*3.).yz).x-.5));
   vec3 frozen=mix(vec3(.42,.56,.65),mirror,.3+.3*fresnel)+.09*grain+.2*crack;
   c=mix(c,frozen,ice);
   float cover=mix(1.-.78*smoothstep(.88,1.,depth)*(1.-.75*fresnel),1.,max(ice,leaf));
   gl_FragColor=vec4(c,cover);
   #include <colorspace_fragment>
  }`
}

export function surface(scene,geometry,cam,sun,touch){
 const size=touch?512:1024
 const water=new Reflector(geometry,{shader,textureWidth:size,textureHeight:size,multisample:0,clipBias:.002})
 water.position.set(9,level,26);water.rotation.x=-PI/2;water.scale.set(6.6,3.85,1)
 water.material.transparent=true
 // Everything floating is blended after the water, whatever its distance.
 water.renderOrder=-1
 const U=water.material.uniforms,capture=water.onBeforeRender
 let hidden=null,wait=0
 water.onBeforeRender=function(renderer,_,camera){
  U.sunDir.value.copy(sun.position).normalize()
  U.sunColor.value.copy(sun.color)
  U.light.value=Math.min(1,sun.intensity/3.8)
  // Another mirror is looking at the pond, or it is too far to matter.
  const away=hypot(cam.position.x-9,cam.position.z-26)
  const pause=quality().mirror
  U.live.value=pause?1-smoothstep(away,17,21):0
  if(camera!==cam||!U.live.value||--wait>0)return
  wait=pause
  // Other mirrors must not nest, and the small meadow flowers are not missed.
  if(!hidden){
   hidden=[]
   scene.traverse(o=>{if(o!==water&&(o.isReflector||/^(grass|stone|daisy|buttercup|bankGrass)$/.test(o.name)))hidden.push(o)})
  }
  const shown=hidden.filter(o=>o.visible)
  for(const o of shown)o.visible=false
  try{capture.call(this,renderer,scene,camera)}
  finally{for(const o of shown)o.visible=true}
 }
 scene.add(water)
 return U
}

// A soft clay lip rises from under the water and fades into the meadow.
export function earthBank(scene,shore,bare){
 const around=360,steps=[.86,.93,.97,1,1.018,1.036,1.056,1.08,1.115,1.15]
 const rise=[.006,.014,.024,.036,.064,.088,.082,.05,.018,.004]
 const points=[],colors=[],index=[],tint=new T.Color()
 const wet=new T.Color(0x3b2a1a),clay=new T.Color(0x80603d),dry=new T.Color(0x9a7b50),turf=new T.Color(0x66803a)
 for(let i=0;i<=around;i++){
  const a=2*PI*i/around,edge=shore(a)
  // The children launch their boats from a flat beach.
  const beach=1-smoothstep(Math.abs(cos(a)),.22,.5)
  steps.forEach((s,j)=>{
   const lump=.5+.28*sin(23*a+j*1.7)+.22*sin(51*a-j*2.3)
   const r=edge*(s+(j>2?.013*(lump-.5):0))
   const x=9+6.6*r*cos(a),z=26+3.85*r*sin(a)
   const open=smoothstep(hypot(x-bare[0],z-bare[1]),.55,1.15)
   const crest=j>3?(1-.72*beach)*(.65+.7*lump)*open:1
   points.push(x,Math.max(.004,j>3?rise[j]*crest:rise[j]),z)
   if(j<4)tint.copy(wet)
   else tint.copy(wet).lerp(clay,smoothstep(j,3.5,5.2)).lerp(dry,.55*lump*smoothstep(j,4,6)).lerp(turf,(1-.8*beach)*smoothstep(j+lump,6,8.6))
   tint.multiplyScalar(.86+.28*lump)
   colors.push(...tint,(j===0?0:j===9?0:j===8?.45:1)*(j>3?open:1))
   if(i&&j){
    const q=points.length/3-1,n=steps.length
    index.push(q-n-1,q-1,q-n,q-n,q-1,q)
   }
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 g.setIndex(index);g.computeVertexNormals()
 if(g.attributes.normal.getY(4)<0){index.reverse();g.setIndex(index);g.computeVertexNormals()}
 const bank=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.78}))
 bank.receiveShadow=true;bank.renderOrder=-2
 scene.add(bank)
}

const shape=k=>k.build(new T.Group()).geometry
// A folded, tapering leaf that bends under its own weight.
function blade(width,bend,droop=0){
 const p=[],rgb=[],index=[],n=7,base=new T.Color(.42,.5,.3),tip=new T.Color(1.08,1.06,.86),c=new T.Color()
 for(let i=0;i<=n;i++){
  const t=i/n,w=width*(1-t**2.6)*(.75+.5*Math.min(1,t*4)),z=bend*t**2.3,y=t-droop*t**4
  p.push(-w,y,z,0,y,z-.3*w,w,y,z)
  c.copy(base).lerp(tip,smoothstep(t,0,.75))
  for(const k of [1,.82,1])rgb.push(c.r*k,c.g*k,c.b*k)
  if(i)for(const s of [0,1]){const q=3*i+s;index.push(q-3,q-2,q,q,q-2,q+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
function cattail(){
 const k=kit()
 k.stick(0x6d8438,[0,0,0],[.012,.86,0],.0075,.005)
 k.piece(new T.CapsuleGeometry(.024,.15,5,10),0x5d3219,.012,.86,0)
 k.piece(new T.CapsuleGeometry(.0245,.018,4,10),0x7a4824,.012,.80,0)
 k.stick(0xb39a5a,[.012,.95,0],[.014,1.06,0],.006,.002)
 return shape(k)
}
function iris(){
 const k=kit()
 k.stick(0x6b8a3c,[0,0,0],[0,.62,0],.009,.007)
 for(let i=0;i<3;i++){
  const a=i*2*PI/3
  k.ball(0xf6c928,.037*sin(a),.638,.037*cos(a),.019,.006,.036,.62,a)
  k.ball(0xffdf55,.012*sin(a+1),.672,.012*cos(a+1),.009,.032,.007,.2,a+1)
  k.ball(0x9a5a1c,.025*sin(a),.649,.025*cos(a),.006,.003,.011,.5,a)
 }
 k.ball(0x7f9a45,0,.605,0,.01,.028)
 return shape(k)
}
function marigold(){
 const k=kit()
 for(let i=0;i<9;i++){
  const a=i*2.4,r=.05+.018*i,h=.05+.05*((i*.37)%1)
  k.piece(new T.CircleGeometry(.062,12,.35,2*PI-.7).rotateX(-PI/2),i%2?0x4f7f2f:0x669a3a,r*sin(a),h,r*cos(a),.25*cos(a),a,-.25*sin(a))
 }
 for(let i=0;i<5;i++){
  const a=i*2.1+.5,r=.035+.026*i,x=r*sin(a),z=r*cos(a),y=.145+.02*(i%3)
  k.stick(0x6b8a3c,[x*.4,0,z*.4],[x,y,z],.004,.003)
  for(let j=0;j<5;j++){const b=j*2*PI/5;k.ball(0xffc414,x+.018*sin(b),y+.006,z+.018*cos(b),.013,.005,.016,-.3,b)}
  k.ball(0xe99a10,x,y+.009,z,.009)
 }
 return shape(k)
}
function rock(kind){
 let g=new T.IcosahedronGeometry(1,4)
 g.deleteAttribute('uv');g.deleteAttribute('normal')
 g=mergeVertices(g,1e-4)
 const p=g.attributes.position,rgb=[],c=new T.Color(),damp=new T.Color(.36,.33,.28),moss=new T.Color(.52,.66,.3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=kind*2.7
  const f=1+.15*sin(2.3*x+s)*cos(1.9*z-s)+.08*sin(4.7*y+3.1*x+s)+.035*sin(11*z+7*x+s)*cos(9*y)
  // Water has worn off the tops.
  const q=y*f*(y>0?.86:1)
  p.setXYZ(i,x*f*(1+.12*sin(s)),q,z*f)
  c.setRGB(1,1,1).lerp(damp,1-smoothstep(q+.09*sin(5*x+s),.02,.4))
  c.lerp(moss,.75*smoothstep(q+.3*sin(3.1*x+s)*cos(2.7*z),.62,.95))
  c.multiplyScalar(.93+.1*sin(13*x+5*z)*cos(9*y+4*x))
  rgb.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 return g
}
export function daisy(centre,petals){
 const k=kit()
 for(let i=0;i<9;i++){
  const a=i*2*PI/9
  k.piece(new T.CircleGeometry(1,5).scale(.0125,.024,1).rotateX(-PI/2+.22),petals,.026*sin(a),.004,.026*cos(a),0,a,0)
 }
 k.piece(new T.SphereGeometry(1,7,5).scale(.013,.008,.013),centre,0,.005,0)
 return shape(k)
}
export function plants(submit){
 let seed=1844
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const leaf=sway(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62}),'grass')
 const head=sway(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}),'grass')
 const solid=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.7})
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const upright=blade(.017,.16),arched=blade(.016,.42,.24),sword=blade(.03,.12),spike=cattail(),bloom=iris(),low=marigold()
 const rocks=[rock(0),rock(1),rock(2)]
 const greens=[0x7fa044,0x6b9038,0x93ad4c,0x587f35]
 return {
  // Reeds in the middle stay lower, so that the boats remain in sight.
  reeds(x,z,tall){
   for(let i=0;i<46;i++){
    const a=rand()*2*PI,r=.4*Math.sqrt(rand()),h=tall*(.58+.5*rand()),bent=i%3===0
    submit(bent?'reedArch':'reedLeaf',bent?arched:upright,leaf,x+r*cos(a),0,z+r*sin(a),lerp(.8,1.15,rand()),h,.9*h,greens[Math.floor(rand()*4)],0,PI/2-a+(rand()-.5)*1.5,0)
   }
   for(let i=0;i<7;i++){
    const a=rand()*2*PI,r=.33*Math.sqrt(rand()),h=tall*(.86+.28*rand())
    submit('cattail',spike,head,x+r*cos(a),0,z+r*sin(a),1.1,h,1.1,0xffffff,.13*sin(a),rand()*6,-.13*cos(a))
   }
  },
  iris(x,z){
   for(let i=0;i<13;i++){
    const a=rand()*2*PI,r=.17*Math.sqrt(rand())
    submit('irisLeaf',sword,leaf,x+r*cos(a),0,z+r*sin(a),.8,.42+.26*rand(),.5,greens[i%4],0,PI/2-a+(rand()-.5),0)
   }
   for(let i=0;i<4;i++){
    const a=rand()*2*PI,r=.13*rand()
    submit('iris',bloom,head,x+r*cos(a),0,z+r*sin(a),1.05,.95+.25*rand(),1.05,0xffffff,.1*sin(a),rand()*6,-.1*cos(a))
   }
  },
  marigold(x,z){const s=1+.5*rand();submit('marigold',low,solid,x,.03,z,s,s,s,0xffffff,0,rand()*6)},
  rock(x,y,z,r){
   const i=Math.floor(rand()*3)
   submit('bankStone'+i,rocks[i],stone,x,y,z,r,r*(.55+.25*rand()),r*(.72+.3*rand()),[0xa89c88,0x958f83,0xb8a78a,0x8a8479][Math.floor(rand()*4)],0,rand()*6,(rand()-.5)*.3)
  }
 }
}

// Notched pads with veins and an upturned rim, and a flower with three whorls.
export function lily(scene,y){
 const k=kit()
 const pad=(x,z,r,turn)=>{
  const p=[],rgb=[],idx=[],n=34,rings=[0,.35,.7,.93,1]
  for(const [j,s] of rings.entries())for(let i=0;i<=n;i++){
   const a=turn+.2+(2*PI-.4)*i/n,wave=.007*sin(5*a+x*9)
   p.push(r*s*cos(a),(s>.9?.004+(s-.93)*.24:.003*s)+wave*s,r*s*sin(a))
   if(j&&i){const q=j*(n+1)+i,w=n+1;idx.push(q-w-1,q-w,q-1,q-w,q,q-1)}
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  k.piece(g,0x4f8136,x,0,z)
  for(let i=0;i<11;i++){
   const a=turn+.35+(2*PI-.7)*i/10
   k.stick(0x7fa653,[x,.004,z],[x+.88*r*cos(a),.009,z+.88*r*sin(a)],.0032,.0012)
  }
 }
 pad(0,0,.2,.4);pad(.29,.13,.15,2.1);pad(-.17,.26,.13,4);pad(.07,-.27,.1,5.2)
 const petal=(a,r,tilt,color,size)=>k.ball(color,r*sin(a),.03+.035*tilt,r*cos(a),.014*size,.006,.036*size,-tilt,a)
 for(let i=0;i<9;i++)petal(i*2*PI/9,.05,.35,0xf4c9d2,1.15)
 for(let i=0;i<8;i++)petal(i*2*PI/8+.3,.034,.8,0xfff0ee,1.05)
 for(let i=0;i<6;i++)petal(i*2*PI/6,.018,1.15,0xfffaf4,.85)
 for(let i=0;i<8;i++)k.ball(0xf2b92f,.009*sin(i*.8),.056,.009*cos(i*.8),.0035,.011,.0035)
 return k.build(scene,0,y,0)
}
