// Líza, the goat of chapter V, who came after the cow had been sold. goat.mjs
// models the body, here it gets its bones, coat, eyes, beard and tail in one
// skinned mesh and learns to stand, look round and nibble at things. She faces
// her own +z, in metres.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {sin,cos,PI,abs,min,max,atan2,acos,hypot}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils
let model=null
// Await this before the first goat().
export const pen=()=>model??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('goat.glb')
 .then(({scene})=>model=scene.getObjectByName('goat').geometry)

// Joints [parent, y, z, x] in the standing pose.
const joints={body:[null,.5,-.06,0],n0:['body',.6,.27,0],n1:['n0',.71,.355,0],head:['n1',.86,.45,0],t0:['body',.655,-.41,0],t1:['t0',.69,-.455,0]},legs=[]
for(const [end,shape,x] of [['f',[[.43,.22],[.2,.214],[.055,.212]],.083],['h',[[.41,-.31],[.258,-.377],[.055,-.342]],.088]])for(const s of [-1,1]){
 const names=shape.map(([y,z],i)=>{const side=end+(s>0?'l':'r'),name=side+i;joints[name]=[i?side+(i-1):'body',y,z,s*x];return name})
 legs.push({end,s,shape,names})
}
const order=Object.keys(joints),slot=Object.fromEntries(order.map((n,i)=>[n,i]))
function weigh(x,y,z){
 const out=[],chain=(names,shares,part=1)=>names.forEach((n,i)=>{const w=part*(shares[i]-(shares[i+1]??0));if(w>.002)out.push([n,w])})
 let trunk=1
 if(z>.18&&y>.5){
  const a=smoothstep(y+.5*(z-.3),.56,.68)*smoothstep(z,.2,.32),b=smoothstep(y+.3*(z-.35),.64,.76),skull=smoothstep(y+.6*(z-.45),.8,.86)
  chain(['n0','n1','head'],[max(a,skull),max(min(a,b),skull),skull]);trunk=1-max(a,skull)
  if(trunk<.002)return out
 }
 const s=x>0?'l':'r',end=z>0?'f':'h',[k,h]=end==='f'?[.2,.06]:[.258,.06]
 const a=(1-smoothstep(y,.31,.46))*(end==='f'?smoothstep(abs(x),.02,.07)*smoothstep(z,.1,.17):smoothstep(abs(x),.045,.075)*smoothstep(-z,.18,.27))
 chain(['body',...[0,1,2].map(i=>end+s+i)],[1,a,min(a,1-smoothstep(y,k-.035,k+.035)),min(a,1-smoothstep(y,h-.015,h+.015))],trunk)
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
  // Amber eyes with a lying pupil, as goats have them.
  add(new T.SphereGeometry(1,12,9).scale(.0085,.0095,.0112).translate(s*.0395,.8725,.522),0xa8752c,head);add(new T.SphereGeometry(1,8,5).scale(.0022,.0026,.0072).translate(s*.0474,.8725,.5235),0x0c0805,head)
  add(new T.SphereGeometry(1,6,5).scale(.0014,.0014,.0014).translate(s*.0487,.8765,.527),0xffffff,head)
 }
 // A thin beard under the chin and a short tail that stands up.
 for(let i=0;i<14;i++){const a=i*2.4,r=.011*Math.sqrt(i/14);add(new T.ConeGeometry(.0045,.085-.003*(i%5),4).rotateX(PI-.12).translate(r*cos(a)*.7,.722+.003*(i%4),.574+r*sin(a)),i%3?0xd8ccb4:0xb9a78a,head)}
 const tail=(x,y)=>{const b=smoothstep(y,.68,.7);return [['t0',1-b],['t1',b]].filter(e=>e[1]>.002)}
 add(new T.TubeGeometry(new T.CatmullRomCurve3([[.645,-.405],[.685,-.45],[.735,-.475],[.77,-.47]].map(([y,z])=>new T.Vector3(0,y,z))),12,.017,7),0xcfc0a4,tail)
 for(let i=0;i<16;i++){const a=i*2.4;add(new T.ConeGeometry(.009,.075,4).rotateX(-.25).translate(.014*cos(a),.75+.002*(i%5),-.478+.012*sin(a)),i%3?0xd8ccb4:0x8a6a48,tail)}
 // A rope collar.
 add(new T.TorusGeometry(1,.075,6,36).scale(.069,.086,.09).rotateX(PI/2-.75).translate(0,.735,.37),0x8d7650,neck)
 parts.forEach((q,i)=>q.setAttribute('coat',new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(i?0:1),1)))
 for(const q of parts)for(const key of Object.keys(q.attributes))if(!['position','normal','color','skinIndex','skinWeight','coat'].includes(key))q.deleteAttribute(key)
 return mergeGeometries(parts)
}
// Cream hair that is long on the belly, a brown saddle, a dark line on the back
// and two dark stripes from the eyes to the nose.
function fawn(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float coat;varying float vCoat;varying vec3 lie;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lie=position;vCoat=coat;')
  s.fragmentShader=`varying vec3 lie;varying float vCoat;
   float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define H(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5)
    return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
   if(vCoat>.5){
    vec3 p=lie,mask=vColor.rgb;float x=abs(p.x);
    float rag=.05*(grain(p*vec3(70.,26.,34.))-.5)+.05*(grain(p*16.)-.5);
    float saddle=smoothstep(.44,.52,p.y+rag)*smoothstep(-.36,-.24,p.z+rag)*(1.-smoothstep(.06,.17,p.z+rag));
    float line=(1.-smoothstep(.008,.02,x+.4*rag))*smoothstep(.6,.64,p.y)*(1.-smoothstep(.36,.42,p.z));
    float face=p.z>.47?(1.-smoothstep(.005,.013,abs(x-.03+.02*(p.z-.5))+.2*rag))*smoothstep(.79,.82,p.y):0.;
    float socks=1.-smoothstep(.12,.2,p.y+rag);
    vec3 hair=mix(vec3(.62,.51,.35),vec3(.27,.13,.055),clamp(saddle*.92,0.,1.));
    hair=mix(hair,vec3(.075,.04,.022),clamp(max(max(line,face),.75*socks),0.,1.));
    hair*=.68+.56*grain(p*vec3(420.,60.,230.))+.14*grain(p*30.);
    hair=mix(hair,vec3(.2,.155,.1)*(.7+.5*grain(p*vec3(30.,190.,190.))),mask.r);
    hair=mix(hair,mask.g>.7?vec3(.035,.026,.02):vec3(.5,.25,.18),clamp(mask.g*(mask.g>.7?1.:2.),0.,1.));
    diffuseColor.rgb*=hair*(.42+.58*mask.b);
   }else diffuseColor.rgb*=vColor.rgb;`)
 }
 m.customProgramCacheKey=()=>'fawn'
 return m
}
const wrap=a=>atan2(sin(a),cos(a))

export function goat(scene){
 const root=new T.Group();root.name='Líza';scene.add(root)
 const bones={}
 for(const name of order){
  const [parent,y,z,side]=joints[name],b=bones[name]=new T.Bone(),p=joints[parent]
  b.name=name;b.position.set(p?side-p[3]:side,p?y-p[1]:y,p?z-p[2]:z);if(parent)bones[parent].add(b)
 }
 const mesh=new T.SkinnedMesh(hide(),fawn())
 mesh.name='goat';mesh.castShadow=mesh.receiveShadow=true;mesh.add(bones.body);root.add(mesh);mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(order.map(n=>bones[n])));mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.5,0),1.05)
 const home=joints.body
 const chains=legs.map(({end,s,shape:[a,b,c],names})=>{
  const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]]
  return {fore:end==='f',names,pivot:[a[0]-home[1],a[1]-home[2]],u,v,U:hypot(...u),V:hypot(...v),side:Math.sign(u[0]*v[1]-u[1]*v[0]),foot:c,beat:(end==='h'?0:.25)+(s>0?0:.5)}
 })
 let phase=0,going=0,speed=0,clock=0,eyes=null,looks=[0,0,0,0],bites=0,deep=0,tail=0,shuffle=0
 const w=new T.Vector3(),stride=.7
 return {
  root,
  stand(x,z,yaw){root.position.set(x,root.position.y,z);root.rotation.y=yaw},
  // The distance covered in this frame drives the legs.
  gait(metres,dt){phase+=metres/stride*2*PI;speed=metres/max(dt,.001)},
  watch(point){eyes=point},
  // From 0 to 1 she stretches her neck forward and tugs at what is there, low
  // takes her down to the ground.
  nibble(f,low=0){bites=f;deep=f*low},
  // A quick wag, as after a drop of milk or a good song.
  wag(){tail=1},
  shuffle(){shuffle=1},
  mouth(out){bones.head.updateWorldMatrix(true,false);return bones.head.localToWorld(out.set(0,-.07,.21))},
  update(dt){
   clock+=dt;tail=max(0,tail-dt*.8);going=damp(going,smoothstep(speed,.03,.4),8,dt);speed=0
   shuffle=max(0,shuffle-dt*1.6)
   const stamp=sin(PI*shuffle)**2
   const at=[home[1]-.006*going+.005*going*cos(2*phase)+.003*sin(clock*1.6),home[2]],reach=stride*.62
   bones.body.position.set(0,at[0],at[1]);bones.body.rotation.set(.008*sin(2*phase)*going,.02*sin(phase)*going,.022*sin(phase)*going)
   for(const leg of chains){
    const f=((phase/(2*PI)-leg.beat)%1+1)%1;let [y,z]=leg.foot,lift=0
    if(f<.62){z+=reach*(.5-f/.62)*going;lift=.35*smoothstep(f/.62,.8,1)*going}
    else{const t=(f-.62)/.38,h=t*t*(3-2*t);z+=reach*(h-.5)*going;y+=.045*sin(PI*t)*going;lift=.8*sin(PI*min(1,t*1.1+.1))*(1-t)*going}
    if(leg.fore&&leg.names[0]==='fl0'){lift+=1.65*stamp;z+=.055*stamp}
    const dy=y+.03*lift-at[0]-leg.pivot[0],dz=z-at[1]-leg.pivot[1],d=clamp(hypot(dy,dz),abs(leg.U-leg.V)+.01,leg.U+leg.V-.002),way=atan2(dz,dy)
    const turn=way-leg.side*acos(clamp((leg.U**2+d*d-leg.V**2)/(2*leg.U*d),-1,1)),ky=leg.U*cos(turn),kz=leg.U*sin(turn),l=d/hypot(dy,dz||1e-6),lower=atan2(dz*l-kz,dy*l-ky)
    const a=wrap(turn-atan2(leg.u[1],leg.u[0])),b=wrap(lower-atan2(leg.v[1],leg.v[0])-a)
    bones[leg.names[0]].rotation.x=a;bones[leg.names[1]].rotation.x=b;bones[leg.names[2]].rotation.x=wrap(lift-a-b)
   }
   let side=.3*sin(clock*.37)*sin(clock*.9),up=.07*sin(clock*.7)
   if(eyes){w.copy(eyes);root.updateWorldMatrix(true,false);root.worldToLocal(w);side=clamp(atan2(w.x,w.z-.3),-1.5,1.5);up=clamp(-atan2(w.y-.86,hypot(w.x,w.z-.3)),-.4,.5)}
   const chew=bites*(.5+.5*sin(clock*9))
   looks[0]=damp(looks[0],side*(1-bites),3.2,dt);looks[1]=damp(looks[1],up*(1-bites),3.2,dt);looks[2]=damp(looks[2],bites,4,dt);looks[3]=damp(looks[3],deep,4,dt)
   const nod=.05*sin(2*phase+.6)*going,q=looks[2],low=looks[3],tug=.07*chew*q
   bones.n0.rotation.set(nod+.4*looks[1]+.42*q+1.05*low-tug,.35*looks[0],0,'YXZ');bones.n1.rotation.set(nod*.6+.3*looks[1]+.12*q+.55*low,.35*looks[0],0,'YXZ');bones.head.rotation.set(-nod+.3*looks[1]-.62*q+tug*1.8+.02*sin(clock*2.2),.3*looks[0]+.1*q*sin(clock*3.1),.05*looks[0],'YXZ')
   const wag=.14*sin(clock*1.1)+(.5*tail+.3*max(0,sin(clock*.43))**6)*sin(clock*17);bones.t0.rotation.set(0,0,wag);bones.t1.rotation.set(.1*sin(clock),0,wag*.7)
  }
 }
}
