// The last fields before Blažovice, seen only in the closing step of chapter V:
// the road with its ruts, young corn, a ploughed strip, a meadow under the old
// trees and hedges in the distance. In the last shot the camera stands still, so
// blades and flowers are only where it looks, denser close to it. `before` is the
// strip beside the yard for the shot in which the camera walks ahead of him.
import * as T from 'three'
import {road} from './borkov-ground.js'
import {height} from './borkov-yard.js'
import {dice} from './landscapes.js'
import {kit} from './spring-props.js'
import {earth,stone,noise} from './brno-fields.js'
import {tuft} from './garden.js?canopy'
import {sway} from './breeze.js?canopy'
import {motes} from './brno-details.js'
import {onQuality} from './settings.js'

const {sin,cos,abs,hypot,PI,sqrt}=Math,{smoothstep,lerp}=T.MathUtils
// Where the camera stands, and the three trees on the meadow.
const eye=[-29.4,5.1],elders=[[-38,6,.84],[-39,8,.95],[-37,9,.7]]
export const lift=.03
// What the low sun has to cover in this shot.
export const seen=[[-26,-7],[-26,12],[-50,-7],[-50,14]].flatMap(([x,z])=>[0,5.6].map(y=>new T.Vector3(x,y,z)))
export const centre=[-38,0,3]
// The same for the shot before.
export const walked=[[-31,9],[13.5,9],[-31,-12],[13,-18]].flatMap(([x,z])=>[0,6].map(y=>new T.Vector3(x,y,z)))
export const middle=[-9,0,-4]

// ---- The ground. All strips, rows and ruts are drawn in the shader from the
// place in the world, d metres to the left of the road, so they stay sharp close
// to the camera and run together far away.
const rgb=hex=>`vec3(${new T.Color(hex).toArray().map(v=>v.toFixed(4)).join(',')})`
function ground(skin,fades=false){
 const m=skin.clone();m.name='last fields';if(fades)Object.assign(m,{transparent:true,depthWrite:false})
 m.customProgramCacheKey=()=>'last-fields-'+fades
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 vField;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvField=position.xz;')
  shader.fragmentShader=`varying vec2 vField;
  float dot2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float soft(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(dot2(i),dot2(i+vec2(1.,0.)),f.x),mix(dot2(i+vec2(0.,1.)),dot2(i+vec2(1.,1.)),f.x),f.y);}
  // 1 on the crest of a row, half everywhere once the rows are too fine to see.
  float rows(float d,float wide){float p=d/wide,w=fwidth(p);return mix(.5+.5*cos(6.2832*p),.5,smoothstep(.22,.6,w));}
  float slant=0.;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
  {
   vec2 p=vField;float d=p.y-(3.5+.35*sin(p.x*.17+.6)),a=abs(d),side=sign(d);
   float slow=soft(p*.42),mid=soft(p*1.7),fine=soft(p*6.3),grain=soft(p*21.);
   float far=smoothstep(.05,-.05,p.x+50.5+.8*(slow-.5)),ragged=.34*(mid-.5)+.16*(fine-.5);
   // Meadow, mottled by moss, dry blades and trodden places.
   vec3 grass=mix(${rgb(0x5d7431)},${rgb(0x8c9546)},slow*.75+.25*fine);
   grass=mix(grass,${rgb(0x3f5524)},.55*smoothstep(.45,.85,mid));grass*=.72+.5*grain;
   // Young corn stands in rows on brown earth.
   float corn=rows(d,.24);
   vec3 sown=mix(${rgb(0x6f573a)}*(.75+.45*grain),${rgb(0x6d9238)}*(.8+.35*fine),smoothstep(.3,.72,corn+.5*(mid-.5)));
   // The plough has left ridges with a shining edge and broken clods.
   float ridge=rows(d+.05*(mid-.5),.52);
   vec3 tilled=mix(${rgb(0x4f3826)},${rgb(0x94714e)},clamp(ridge*.75+.7*(fine-.5)+.35*(grain-.5),0.,1.))*(.86+.3*slow);
   vec3 clover=mix(${rgb(0x54753a)},${rgb(0x7f9a50)},slow)*(.8+.35*fine);
   // Strips side by side, each ends in a balk of grass.
   float r=-d+ragged*.5,l=d+ragged*.5;
   float right1=smoothstep(2.,2.12,r)*(1.-smoothstep(11.6,11.75,r)),right2=smoothstep(12.7,12.85,r)*(1.-smoothstep(21.,21.2,r)),right3=smoothstep(22.2,22.5,r);
   float left1=smoothstep(9.,9.2,l)*(1.-smoothstep(16.6,16.8,l)),left2=smoothstep(17.8,18.,l)*(1.-smoothstep(28.,28.3,l)),left3=smoothstep(29.2,29.5,l);
   float headland=1.-smoothstep(.0,.9,abs(p.x+50.5)-.35);
   float inCorn=mix(right1+left2,right2+left1,far)*(1.-headland),inSoil=mix(right2+left1,right1+left3,far)*(1.-headland),inClover=mix(right3+left3,right3+left2,far)*(1.-headland);
   vec3 c=grass;c=mix(c,sown,inCorn);c=mix(c,tilled,inSoil);c=mix(c,clover,inClover);
   slant=inSoil*.42*rows(d+.13,.52)-inSoil*.21+inCorn*.1*(corn-.5);
   // The road: two wandering ruts, grass between them, crumbling edges.
   float lim=1.06+.3*(soft(vec2(p.x*.55,side*7.))-.5)+.34*(mid-.5)+.2*(fine-.5),on=1.-smoothstep(lim-.12,lim+.1,a);
   float away=a-.52-.1*(soft(vec2(p.x*.5,side*3.))-.5),rut=exp(-away*away/.021)*(.55+.45*soft(vec2(p.x*.8,side*9.)));
   float spine=(1.-smoothstep(.08,.27,abs(d-.16*(mid-.5))+.09*(fine-.5)))*smoothstep(.22,.5,soft(vec2(p.x*.62,41.)));
   vec3 way=mix(${rgb(0x82705a)},${rgb(0xb3a286)},.65*slow+.5*(fine-.3));way=mix(way,${rgb(0x5a4a3b)},.72*rut)*(.8+.36*grain);
   way=mix(way,grass*1.05,.6*spine);c=mix(c,way,on);
   slant+=on*side*sign(away)*rut*-.34*smoothstep(.0,.07,abs(away));
   // Grass is trodden thin and dark at the foot of the trees.
   ${elders.map(([x,z,s])=>`{vec2 q=p-vec2(${x.toFixed(1)},${z.toFixed(1)});c*=1.-.5*exp(-dot(q,q)/${(.7*s*s).toFixed(2)});}`).join('\n   ')}
   diffuseColor.rgb=c*mix(vec3(1.),diffuseColor.rgb*1.25,.7);
   ${fades?'diffuseColor.a=smoothstep(-10.5,-13.5,p.x)*smoothstep(.0,.3,a-1.25);':''}
  }`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(0.,0.,slant,0.)).xyz);')
 }
 m.vertexColors=false;return m
}

// ---- Small plants. A clump of bent blades for the foreground, a metre of a row
// of young corn and four spring flowers.
function shape(build){
 const p=[],c=[],tint=new T.Color()
 const face=(a,b,d,ca,cb,cd)=>{p.push(...a,...b,...d);for(const v of [ca,cb,cd])tint.set(v).toArray(c,c.length)}
 build(face,(x,z,a,high,lean,wide,low,mid,top)=>{
  // A blade is widest at the foot and bends over near its tip.
  const u=cos(a),v=sin(a),w=wide/2,m=[x+u*lean*.35,high*.62,z+v*lean*.35],t=[x+u*lean,high,z+v*lean]
  const at=(q,k)=>[q[0]-v*w*k,q[1],q[2]+u*w*k],foot=[x,0,z]
  face(at(foot,1),at(foot,-1),at(m,.8),low,low,mid);face(at(foot,-1),at(m,-.8),at(m,.8),low,mid,mid);face(at(m,-.8),t,at(m,.8),mid,top,mid)
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 // Lit like the ground they grow from, so no blade turns black.
 const n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));return g
}
const clump=seed=>{const r=dice(seed);return shape((face,blade)=>{
 for(let i=0;i<17;i++){const a=i*2.4+r(),q=.15*sqrt(i/17);blade(q*cos(a),q*sin(a),a+r()-.5,.5+.5*r(),.03+.13*r()**2,.011+.008*r(),0x4c5c2c,0xa2ab62,i%5?0xe0e096:0xf2dfa0)}
})}
const drill=seed=>{const r=dice(seed);return shape((face,blade)=>{
 for(let i=0;i<30;i++)blade((i+r())/30-.5,.05*(r()-.5),r()*6.28,.5+.5*r(),.06+.12*r(),.012+.006*r(),0x56702f,0x9dba55,0xd2df86)
})}
function blossom(kind){
 const r=dice(90+kind),color=[0xffd32e,0xfffaf0,0xd9bfe6,0xffe04a][kind],heart=[0xf0a818,0xf2b822,0xe7dcae,0xe9b51e][kind],petals=[11,10,4,5][kind],wide=[.019,.021,.017,.015][kind]
 return shape((face,blade)=>{
  for(let n=0;n<3;n++){
   const a=n*2.2+r(),x=.09*n*cos(a),z=.09*n*sin(a),h=1-.24*n*r(),lean=.05,u=x+lean*cos(a),v=z+lean*sin(a)
   blade(x,z,a,h,lean,.007,0x5b7030,0x7c8f43,0x8aa04c);blade(x,z,a+2,.3,.13,.03,0x55702c,0x8aa048,0xa5b85a);blade(x,z,a+4.2,.26,.12,.03,0x55702c,0x8aa048,0xa5b85a)
   // The heads are drawn in metres, the stems in shares of the height.
   for(let i=0;i<petals;i++){
    const b=i/petals*2*PI,s=PI/petals*.92,q=(o,d,up)=>[u+d*cos(b+o),h+up+.9*d*cos(b+o),v+d*sin(b+o)]
    face(q(0,.004,.01),q(-s,wide,.05),q(s,wide,.05),heart,color,color)
   }
   face([u+.008,h+.05,v],[u-.004,h+.04,v+.007],[u-.004,h+.04,v-.007],heart,heart,heart)
  }
 })
}
// A distant tree or bush: small leaves on a few round clouds, light on top.
function crown(seed,bush){
 const r=dice(seed),clouds=Array.from({length:bush?5:7},(_,i)=>{const a=i*2.4+r(),q=(bush?.75:.62)*sqrt(i/7);return bush?[q*cos(a),.42+.42*r()*(1-q),q*sin(a),.42+.2*r()]:[.62*q*cos(a),1.05+1.15*(1-i/7)+.2*r(),.62*q*sin(a),.4+.16*r()-.1*(1-i/7)]})
 const p=[],n=[],c=[],v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),tint=new T.Color(),low=new T.Color(0x46602e),top=new T.Color(0x9fb25a)
 const put=(q,m,color)=>{p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);c.push(color.r,color.g,color.b)}
 for(let i=0;i<(bush?210:300);i++){
  const [x,y,z,s]=clouds[i%clouds.length];v.set(r()-.5,r()-.42,r()-.5).normalize();const m=v.clone();m.y+=.35;m.normalize()
  u.set(r()-.5,r()-.5,r()-.5).cross(v).normalize().multiplyScalar(.13+.07*r());w.crossVectors(u,v).multiplyScalar(.8)
  const o=v.clone().multiplyScalar(s*(.82+.25*r()));o.x+=x;o.y+=y;o.z+=z;tint.copy(low).lerp(top,smoothstep(m.y,-.4,1)*(.7+.3*r()))
  put(o.clone().add(u),m,tint);put(o.clone().sub(u),m,tint);put(o.clone().add(w),m,tint)
 }
 if(!bush){tint.set(0x5c4a38);const g=new T.CylinderGeometry(.045,.085,1.1,5,1,true).toNonIndexed(),q=g.attributes.position,m=g.attributes.normal;for(let i=0;i<q.count;i++)put(v.fromBufferAttribute(q,i).setY(q.getY(i)+.5),w.fromBufferAttribute(m,i),tint)}
 const g=new T.BufferGeometry();for(const [name,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));return g
}

// The first hills are only a picture in the yard. This finds how high they are.
export function slope(scene){
 const yard=scene.getObjectByName('borkov'),hills=[],ray=new T.Raycaster();yard.updateMatrixWorld(true)
 yard.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&!o.isInstancedMesh&&o.geometry.attributes.position.count>1500)hills.push(o)})
 return (x,z)=>{ray.set(new T.Vector3(x,60,z),new T.Vector3(0,-1,0));const all=ray.intersectObject(hills[0],false);return Math.max(height(x,z),all[0]?.point.y??-9)}
}

export function lastFields(scene){
 const hill=slope(scene),before=new T.Group(),last=new T.Group(),skin=earth(),root=new T.Group(),rand=dice(1866),m=new T.Object3D(),tint=new T.Color();root.name='last fields';root.visible=false;root.add(before,last);scene.add(root)
 let home=last
 {
  // It reaches under the first hills, so nobody sees where the fields end.
  const g=new T.PlaneGeometry(42,86,60,86).rotateX(-PI/2).translate(-45,0,4),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),d=abs(z-road(x));p.setY(i,height(x,z)+lift)
   g.attributes.uv.setXY(i,x/1.7,z/1.7)
  }
  g.computeVertexNormals();const o=new T.Mesh(g,ground(skin));o.receiveShadow=true;last.add(o)
 }
 const y=(x,z)=>height(x,z)+lift,distance=(x,z)=>hypot(x-eye[0],z-eye[1])
 const scatter=(geometry,material,list,share='grass',at=y)=>{
  const o=new T.InstancedMesh(geometry,material,list.length);o.frustumCulled=false;o.receiveShadow=true
  // In random order, so that a lower level thins them everywhere.
  for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  list.forEach(([x,z,yaw,wide,high,color,shade=1],i)=>{m.position.set(x,at(x,z)-.01,z);m.rotation.set(0,yaw,0);m.scale.set(wide,high,wide);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,tint.set(color).multiplyScalar(shade))})
  home.add(o);if(share)onQuality(q=>{o.count=Math.round(list.length*q[share])});return o
 }
 // Both faces of a blade take the light from above, and the low sun shines through.
 const blades=(through=.3)=>{
  const o=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  o.customProgramCacheKey=()=>'blades'+through
  o.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.55)*${through.toFixed(2)};`)}
  return o
 }
 const grass=sway(blades(),'grass'),open=blades(.36),clumps=clump(71),tufts=tuft(),drills=drill(37),heads=[0,1,2,3].map(blossom)
 // One place in front of the camera, more of them close to it.
 const look=(reach,power=1.7)=>{const a=(rand()-.5)*2.05,r=1.1+reach*rand()**power;return [eye[0]-r*cos(a),eye[1]-.155*r-r*sin(a),r]}
 const greens=[0x9fb04e,0x8a9f42,0xb7b45a,0x7f9440]
 // Whether grass grows here: on the verges, the meadow and the balks.
 const grows=(x,z)=>{
  const d=z-road(x),a=abs(d),n=noise(x*1.3,z*1.3)
  if(a<1.02+.35*(n-.5))return a<.17&&noise(x*.62,41)>.3?.35:0
  return d>0?d<8.9?1:d>16.8&&d<17.8?1:0:d>-1.95||d<-11.75&&d>-12.7?1:0
 }
 {
  const near=[],wide=[]
  for(let i=0;i<20000&&near.length<3400;i++){
   const [x,z,r]=look(9);const g=grows(x,z);if(!g)continue
   const patch=noise(x*.8,z*.8),trunk=Math.min(...elders.map(([a,b])=>hypot(x-a,z-b))),h=g<1?.07+.05*rand():(.1+.17*patch+.08*rand())*(trunk<.9?1.5:1)
   near.push([x,z,rand()*6.28,g<1?.5+.3*rand():.75+.5*rand(),h,greens[i%4],.72+.5*patch])
  }
  for(let i=0;i<26000&&wide.length<5200;i++){
   const [x,z,r]=look(26,1.15);if(r<7||grows(x,z)<1)continue
   const patch=noise(x*.8,z*.8),s=.3+.3*rand();wide.push([x,z,rand()*6.28,s,.12+.2*patch+.07*rand(),greens[i%4],.8+.55*patch])
  }
  // A ring of long grass that nobody mows around each trunk.
  for(const [a,b,s] of elders)for(let i=0;i<90;i++){const q=rand()*6.28,r=s*(.3+.55*sqrt(rand()));near.push([a+r*cos(q),b+r*sin(q),rand()*6.28,.8+.4*rand(),.24+.2*rand(),greens[i%4],.75+.3*rand()])}
  scatter(clumps,grass,near);scatter(tufts,grass,wide)
 }
 {
  // Rows of corn a hand high, a metre at a time.
  const list=[]
  for(let row=9;row<48;row++)for(let x=-27.4;x>-50;x-=1){
   const d=-.24*row,z=road(x)+d,r=distance(x,z);if(r>19||r>8&&rand()<smoothstep(r,8,19)*.7)continue
   const a=Math.atan2(eye[1]-.155*r-z,eye[0]-x);if(abs(a)>1.08)continue
   list.push([x,z+.03*(rand()-.5),-.06*cos(x*.17+.6)+(rand()<.5?PI:0),1,.12+.07*noise(x*.6,z*.6)+.03*rand(),[0x9cc04c,0x8db445,0xadc75a][list.length%3],.8+.4*noise(x*.9+7,z*.9)])
  }
  scatter(drills,grass,list)
 }
 // Dandelions, daisies, lady's smock and buttercups, each kind in its own patches.
 for(let kind=0;kind<4;kind++){
  const list=[]
  for(let i=0;i<9000&&list.length<[190,170,90,170][kind];i++){
   const [x,z]=look(15,1.3);if(grows(x,z)<1||noise(x*.55+kind*17,z*.55+kind*9)<.56)continue
   list.push([x,z,rand()*6.28,1,.13+.13*rand()+(kind===2?.1:0),0xffffff,.95+.2*rand()])
  }
  // The heads keep their size, only the stems differ in length.
  scatter(heads[kind],open,list.map(v=>{v[3]=.95+.3*rand();return v}),'blossom')
 }
 {
  // Hedges on the balks and where the fields end, single trees between them.
  const trees=[],bushes=[]
  for(let i=0;i<46;i++){const z=-34+76*(i+.6*rand())/46;if(abs(z-road(-60))<2.4)continue;const x=-58.5-2.5*noise(z*.2,4)-rand();(rand()<.3?trees:bushes).push([x,z,rand()*6.28,1.1+.8*rand(),1+.9*rand(),0xffffff,.8+.35*rand()])}
  for(const d of [-12.2,17.3,-21.7])for(let x=-40;x>-57;x-=1.6+3*rand())if(rand()<.6)(rand()<.2?trees:bushes).push([x,road(x)+d+.3*(rand()-.5),rand()*6.28,.6+.5*rand(),.6+.5*rand(),0xffffff,.8+.3*rand()])
  // A few plum trees lead along the road to the village.
  for(const [x,d] of [[-46.5,-1.9],[-50.5,1.9],[-54,-1.95],[-57.5,1.9]])trees.push([x,road(x)+d,rand()*6.28,1.05+.2*rand(),1.05+.2*rand(),0xffffff,.95])
  // Others stand on the slopes and between the roofs of the village.
  for(let i=0;i<70;i++){const a=(i/70-.5)*1.9,r=57+15*rand(),x=-r*cos(a),z=3+r*sin(a);if(noise(x*.16,z*.16)>.42)(rand()<.6?trees:bushes).push([x,z,rand()*6.28,1.2+rand(),1.2+rand(),0xffffff,.8+.3*rand()])}
  for(const [x,z] of [[-65,-11],[-73,-20],[-66,3],[-79,2],[-72,-10],[-70,-1],[-84,-6],[-74,12],[-67,-21]])for(let i=0;i<2;i++)trees.push([x+3*rand(),z+3*rand(),rand()*6.28,1.6+.7*rand(),1.6+.7*rand(),0xffffff,.85+.25*rand()])
  const far=blades(.1);scatter(crown(611),far,trees.filter(([x,z])=>x>-59||abs(z-5.1-.217*(x+29.4))>3.4),null,hill);scatter(crown(907,true),far,bushes,null,hill)
 }
 {
  const k=kit()
  // Stones along the verge, pebbles in the ruts, clods on the ploughed strip.
  for(let x=-29.5;x>-48;x-=.45+1.3*rand()){const s=rand()<.5?-1:1,z=road(x)+s*(1.12+.4*rand());stone(k,x,y(x,z)-.01,z,.035+.1*rand()**2)}
  for(let i=0;i<90;i++){const x=-30-13*rand()**1.4,z=road(x)+(rand()-.5)*1.8;stone(k,x,y(x,z),z,.01+.022*rand())}
  k.build(last)
 }
 {
  const list=[];for(let i=0;i<420;i++){const x=-31-17*rand(),z=road(x)+(i%3?-12.9-6*rand():9.3+7*rand());list.push([x,z,rand()*6.28,.05+.07*rand(),.04+.06*rand(),[0x7a5b3f,0x8c6b4a,0x64482f][i%3],1])}
  scatter(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),list)
 }
 // Insects shine in the low sun above the meadow.
 const swarm=[];for(let i=0;i<46;i++){const x=-32-8*rand(),z=road(x)+(i%4?1.2+5*rand():-1.5-3*rand());swarm.push(x,y(x,z)+.35+1.3*rand(),z)}
 const drift=motes(last,swarm,0xffe6ad,.022)
 {
  // The same fields beside the yard, faded over its ground without its road.
  home=before
  const g=new T.PlaneGeometry(26,44,26,44).rotateX(-PI/2).translate(-23,0,4),p=g.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z)+lift);g.attributes.uv.setXY(i,x/1.7,z/1.7)}
  g.computeVertexNormals();const o=new T.Mesh(g,ground(skin,true));o.receiveShadow=true;o.renderOrder=-1;before.add(o)
  const corn=[],meadow=[]
  for(let row=12;row<48;row++)for(let x=-26;x<-10.5;x++){const d=-.24*row,z=road(x)+d;if(d<-6&&rand()<.45||x>-12.5&&d<-2.6)continue;corn.push([x,z,rand()<.5?0:PI,1,.13+.07*noise(x*.6,z*.6),[0x9cc04c,0x8db445,0xadc75a][row%3],.8+.4*noise(x*.9+7,z*.9)])}
  for(let i=0;i<9000&&meadow.length<2600;i++){const x=-27+16.5*rand(),d=1.3+7.5*rand(),z=road(x)+d;if(rand()<(d-2)*.09)continue;const patch=noise(x*.8,z*.8);meadow.push([x,z,rand()*6.28,.3+.3*rand(),.1+.18*patch,greens[i%4],.8+.55*patch])}
  for(let i=0;i<620;i++){const x=-27+15*rand(),z=road(x)-1.15-.85*rand(),patch=noise(x*.8,z*.8);meadow.push([x,z,rand()*6.28,.3+.25*rand(),.09+.16*patch,greens[i%4],.8+.55*patch])}
  scatter(drills,grass,corn);scatter(tufts,grass,meadow)
  for(let kind=0;kind<4;kind++){
   const list=[];for(let i=0;i<900&&list.length<34;i++){const x=-27+16*rand(),z=road(x)+(rand()<.75?1.5+4*rand():-1.3-.7*rand());if(noise(x*.55+kind*17,z*.55+kind*9)>.5)list.push([x,z,rand()*6.28,1,.17+.13*rand(),0xffffff,1])}
   scatter(heads[kind],open,list,'blossom')
  }
 }
 // `last` for the shot towards the village, `before` for the one back to the yard.
 return {hill,show(shot){root.visible=!!shot;before.visible=shot==='before';last.visible=shot==='last'},update(t){if(last.visible&&root.visible)drift(t,.7,.35)}}
}
