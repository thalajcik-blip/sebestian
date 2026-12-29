// Stračena, the pied cow of chapter V. cow.mjs models the body, here it gets its
// bones, patches, eyes, bell and tail in one skinned mesh and learns to stand,
// look and walk. She faces her own +z, in metres.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {sin,cos,PI,abs,min,max,atan2,acos,hypot}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils
let model=null
// Await this before the first cow().
export const byre=()=>model??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('cow.glb')
 .then(({scene})=>model=scene.getObjectByName('cow').geometry)

// Joints [parent, y, z, x] in the standing pose.
const joints={body:[null,.95,-.1,0],n0:['body',1.08,.5,0],n1:['n0',1.13,.78,0],head:['n1',1.24,1.0,0],t0:['body',1.2,-.84,0],t1:['t0',.95,-.93,0],t2:['t1',.68,-.94,0]},legs=[]
for(const [end,shape,x] of [['f',[[.82,.45],[.39,.447],[.1,.45]],.167],['h',[[.8,-.62],[.48,-.765],[.1,-.69]],.172]])for(const s of [-1,1]){
 const names=shape.map(([y,z],i)=>{const side=end+(s>0?'l':'r'),name=side+i;joints[name]=[i?side+(i-1):'body',y,z,s*x];return name})
 legs.push({end,s,shape,names})
}
const order=Object.keys(joints),slot=Object.fromEntries(order.map((n,i)=>[n,i]))
function weigh(x,y,z){
 const out=[],chain=(names,shares,part=1)=>names.forEach((n,i)=>{const w=part*(shares[i]-(shares[i+1]??0));if(w>.002)out.push([n,w])})
 let trunk=1
 if(z>.35&&y>.7){
  const a=smoothstep(z+.35*(y-1),.42,.72)*smoothstep(y,.7,.82),b=smoothstep(z,.66,.92),skull=smoothstep(z+.45*(y-1.15),.93,1.08)
  chain(['n0','n1','head'],[max(a,skull),max(min(a,b),skull),skull]);trunk=1-max(a,skull)
  if(trunk<.002)return out
 }
 const s=x>0?'l':'r',end=z>.05?'f':'h',[k,h]=end==='f'?[.39,.12]:[.48,.12]
 const a=(1-smoothstep(y,end==='f'?.58:.6,end==='f'?.86:.95))*smoothstep(abs(x),.03,.12)*(end==='f'?smoothstep(z,.24,.38):smoothstep(-z,.44,.56))
 chain(['body',...[0,1,2].map(i=>end+s+i)],[1,a,min(a,1-smoothstep(y,k-.07,k+.07)),min(a,1-smoothstep(y,h-.03,h+.03))],trunk)
 return out
}
function skinned(g,color,who){
 const {position:p}=g.attributes,n=p.count,index=new Uint16Array(4*n),share=new Float32Array(4*n)
 g.deleteAttribute('uv');if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
 if(color!==undefined){const c=new Float32Array(3*n),tone=new T.Color(color);for(let i=0;i<n;i++)tone.toArray(c,3*i);g.setAttribute('color',new T.BufferAttribute(c,3))}
 for(let i=0;i<n;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),list=(who?who(x,y,z):weigh(x,y,z)).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=list.reduce((q,[,w])=>q+w,0)||1
  list.forEach(([name,w],j)=>{index[4*i+j]=slot[name];share[4*i+j]=w/sum})
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4));g.setAttribute('skinWeight',new T.BufferAttribute(share,4))
 return g
}
function hide(){
 const from=model,n=from.attributes.position.count,g=new T.BufferGeometry(),copy=name=>{const a=from.attributes[name],q=new Float32Array(3*n);for(let i=0;i<n;i++){q[3*i]=a.getX(i);q[3*i+1]=a.getY(i);q[3*i+2]=a.getZ(i)}return new T.BufferAttribute(q,3)}
 g.setAttribute('position',copy('position'));g.setAttribute('normal',copy('normal'));g.setIndex(from.index.clone())
 // The masks of the model go to the shader, which draws the coat.
 const mask=from.attributes.color,c=new Float32Array(3*n);for(let i=0;i<n;i++)c.set([mask.getX(i),mask.getY(i),mask.getZ(i)],3*i)
 g.setAttribute('color',new T.BufferAttribute(c,3))
 const parts=[skinned(g)],add=(q,color,who)=>{parts.push(skinned(q,color,who))},head=()=>[['head',1]],neck=()=>[['n0',.7],['n1',.3]]
 for(const s of [-1,1]){
  add(new T.SphereGeometry(1,12,9).scale(.017,.019,.021).translate(s*.0885,1.236,1.106),0x120a07,head);add(new T.SphereGeometry(1,6,5).scale(.003,.003,.003).translate(s*.104,1.245,1.116),0xffffff,head)
  // White lashes.
  add(new T.SphereGeometry(1,8,5).scale(.01,.006,.022).translate(s*.099,1.258,1.103),0xcabda4,head)
 }
 const tail=(x,y)=>{const a=1-smoothstep(y,.92,1.0),b=1-smoothstep(y,.64,.72);return [['t0',1-a],['t1',a-b],['t2',b]].filter(e=>e[1]>.002)}
 add(new T.TubeGeometry(new T.CatmullRomCurve3([[1.215,-.84],[1.17,-.925],[.95,-.95],[.7,-.94],[.52,-.945]].map(([y,z])=>new T.Vector3(0,y,z))),16,.02,7),0x6b3220,tail)
 for(let i=0;i<18;i++){const a=i*2.4,r=.018*Math.sqrt(i/18);add(new T.ConeGeometry(.012,.24,4).rotateX(PI).translate(r*cos(a)*1.4,.43-.02*(i%4),-.945+r*sin(a)),i%3?0xcabda4:0x8f5a42,tail)}
 // A leather strap with her bell.
 add(new T.TorusGeometry(1,.06,6,40).scale(.128,.206,.3).rotateX(-.15).translate(0,1.055,.83),0x4a3020,neck)
 const bell=[0,.8,.86];add(new T.CylinderGeometry(.032,.058,.105,12,1,true).scale(1,1,.78).translate(...bell),0x9a7a42,neck);add(new T.CylinderGeometry(.03,.032,.008,12).scale(1,1,.78).translate(0,.853,.86),0x8a6c3a,neck);add(new T.SphereGeometry(.014,8,6).translate(0,.748,.86),0x3c332b,neck)
 parts.forEach((q,i)=>q.setAttribute('coat',new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(i?0:1),1)))
 for(const q of parts)for(const key of Object.keys(q.attributes))if(!['position','normal','color','skinIndex','skinWeight','coat'].includes(key))q.deleteAttribute(key)
 return mergeGeometries(parts)
}
// Large red patches on white with ragged edges, a white blaze, belly and legs.
function pied(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float coat;varying float vCoat;varying vec3 lie;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lie=position;vCoat=coat;')
  s.fragmentShader=`varying vec3 lie;varying float vCoat;
   float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define H(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5)
    return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   if(vCoat>.5){
    vec3 p=lie,mask=vColor.rgb;float side=sign(p.x);
    float rag=.16*(grain(p*vec3(40.,40.,26.))-.5)+.22*(grain(p*11.)-.5);
    float wave=sin(4.3*p.z+side*.9+1.1)*cos(3.1*p.y+side*1.3+.4)+.5*sin(7.1*p.z-4.*p.y+side*2.1);
    float pale=smoothstep(.17,.27,wave+rag)*smoothstep(0.,.2,1.06-p.z);
    pale=max(pale,1.-smoothstep(p.z<0.?.46:.52,p.z<0.?.54:.6,p.y+rag*.4));
    pale=max(pale,(1.-smoothstep(.62,.7,p.y+rag*.3))*(1.-smoothstep(.12,.2,abs(p.x))));
    if(p.z>.98)pale=max(p.y<1.2?pale:0.,1.-smoothstep(.028,.042,abs(p.x)+.12*rag));
    vec3 hair=mix(vec3(.15,.036,.014),vec3(.68,.6,.47),clamp(pale,0.,1.))*(.72+.5*grain(p*vec3(300.,300.,60.))+.12*grain(p*24.));
    hair=mix(hair,vec3(.48,.38,.22),mask.r);
    hair=mix(hair,mask.g>.7?vec3(.028,.02,.016):vec3(.39,.19,.14),clamp(mask.g*(mask.g>.7?1.:2.),0.,1.));
    diffuseColor.rgb*=hair*(.42+.58*mask.b);
   }else diffuseColor.rgb*=vColor.rgb;`)
 }
 m.customProgramCacheKey=()=>'pied'
 return m
}
const wrap=a=>atan2(sin(a),cos(a))

export function cow(scene){
 const root=new T.Group();root.name='Stračena';scene.add(root)
 const bones={}
 for(const name of order){
  const [parent,y,z,side]=joints[name],b=bones[name]=new T.Bone(),p=joints[parent]
  b.name=name;b.position.set(p?side-p[3]:side,p?y-p[1]:y,p?z-p[2]:z);if(parent)bones[parent].add(b)
 }
 const mesh=new T.SkinnedMesh(hide(),pied())
 mesh.name='cow';mesh.castShadow=mesh.receiveShadow=true;mesh.add(bones.body);root.add(mesh);mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(order.map(n=>bones[n])));mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),1.6)
 const home=joints.body
 const chains=legs.map(({end,s,shape:[a,b,c],names})=>{
  const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]]
  return {fore:end==='f',names,pivot:[a[0]-home[1],a[1]-home[2]],u,v,U:hypot(...u),V:hypot(...v),side:Math.sign(u[0]*v[1]-u[1]*v[0]),foot:c,beat:(end==='h'?0:.25)+(s>0?0:.5)}
 })
 let phase=0,going=0,speed=0,clock=0,eyes=null,looks=[0,0],low=0
 const w=new T.Vector3(),stride=1.25
 return {
  root,
  stand(x,z,yaw){root.position.set(x,root.position.y,z);root.rotation.y=yaw},
  // The distance covered in this frame drives the legs.
  gait(metres,dt){phase+=metres/stride*2*PI;speed=metres/max(dt,.001)},
  watch(point){eyes=point},
  graze(on){low=+on},
  // The ring under her chin where a rope is tied, in the world.
  halter(out){bones.head.updateWorldMatrix(true,false);return bones.head.localToWorld(out.set(0,-.215,.27))},
  update(dt){
   clock+=dt;going=damp(going,smoothstep(speed,.03,.4),8,dt);speed=0
   const at=[home[1]-.012*going+.01*going*cos(2*phase)+.003*sin(clock*1.6),home[2]],reach=stride*.62
   bones.body.position.set(0,at[0],at[1]);bones.body.rotation.set(.008*sin(2*phase)*going,.02*sin(phase)*going,.022*sin(phase)*going)
   for(const leg of chains){
    const f=((phase/(2*PI)-leg.beat)%1+1)%1;let [y,z]=leg.foot,lift=0
    if(f<.62){z+=reach*(.5-f/.62)*going;lift=.35*smoothstep(f/.62,.8,1)*going}
    else{const t=(f-.62)/.38,h=t*t*(3-2*t);z+=reach*(h-.5)*going;y+=.075*sin(PI*t)*going;lift=.8*sin(PI*min(1,t*1.1+.1))*(1-t)*going}
    const dy=y+.06*lift-at[0]-leg.pivot[0],dz=z-at[1]-leg.pivot[1],d=clamp(hypot(dy,dz),abs(leg.U-leg.V)+.01,leg.U+leg.V-.002),way=atan2(dz,dy)
    const turn=way-leg.side*acos(clamp((leg.U**2+d*d-leg.V**2)/(2*leg.U*d),-1,1)),ky=leg.U*cos(turn),kz=leg.U*sin(turn),l=d/hypot(dy,dz||1e-6),lower=atan2(dz*l-kz,dy*l-ky)
    const a=wrap(turn-atan2(leg.u[1],leg.u[0])),b=wrap(lower-atan2(leg.v[1],leg.v[0])-a)
    bones[leg.names[0]].rotation.x=a;bones[leg.names[1]].rotation.x=b;bones[leg.names[2]].rotation.x=wrap(lift-a-b)
   }
   let side=.12*sin(clock*.5),up=.05*sin(clock*.7)
   if(eyes){w.copy(eyes);root.updateWorldMatrix(true,false);root.worldToLocal(w);side=clamp(atan2(w.x,w.z-.8),-1.2,1.2);up=clamp(-atan2(w.y-1.2,hypot(w.x,w.z-.8)),-.3,.5)}
   looks[0]=damp(looks[0],side,2.5,dt);looks[1]=damp(looks[1],up+.9*low,2.5,dt)
   const nod=.05*sin(2*phase+.6)*going
   bones.n0.rotation.set(nod+.4*looks[1],.35*looks[0],0,'YXZ');bones.n1.rotation.set(nod*.6+.3*looks[1],.35*looks[0],0,'YXZ');bones.head.rotation.set(-nod+.3*looks[1]+.02*sin(clock*2.2),.3*looks[0],.05*looks[0],'YXZ')
   const wag=.16*sin(clock*1.1)+.22*max(0,sin(clock*.43))**6*sin(clock*5);bones.t0.rotation.set(.04,0,wag);bones.t1.rotation.set(0,0,wag*1.1);bones.t2.rotation.set(0,0,.9*sin(clock*1.1-.7)*.2)
  }
 }
}
