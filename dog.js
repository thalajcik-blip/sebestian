// Pozor, the dog of chapter V. dog.mjs models the body, here it gets its bones,
// coat, eyes and tail in one skinned mesh and learns to stand, walk, run, sit,
// lie, bark and wag. He faces his own +z, in metres.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {sin,cos,PI,abs,min,max,atan2,acos,hypot,exp}=Math
const {smoothstep,lerp,clamp,damp}=T.MathUtils
let model=null
// Await this before the first dog().
export const kennel=()=>model??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('dog.glb')
 .then(({scene})=>model=scene.getObjectByName('dog').geometry)

// Joints [parent, y, z, x] in the standing pose.
const joints={body:[null,.44,-.02,0],n0:['body',.47,.21,0],n1:['n0',.56,.3,0],head:['n1',.645,.355,0],jaw:['head',.63,.4,0],
 t0:['body',.47,-.315,0],t1:['t0',.46,-.42,0],t2:['t1',.43,-.53,0]}
for(const s of [-1,1])joints['ear'+s]=['head',.715,.35,.066*s]
const legs=[]
for(const [end,shape] of [['f',[[.42,.235],[.3,.165],[.1,.198]]],['h',[[.42,-.24],[.27,-.17],[.16,-.318]]]])for(const s of [-1,1]){
 const names=shape.map(([y,z],i)=>{const side=end+(s>0?'l':'r'),name=side+i;joints[name]=[i?side+(i-1):'body',y,z,s*.075];return name})
 legs.push({end,s,shape,names,toe:end==='f'?.21:-.285})
}
const order=Object.keys(joints),slot=Object.fromEntries(order.map((n,i)=>[n,i]))

// Which joints move a point of the skin and how much.
function weigh(x,y,z){
 const out=[],chain=(names,shares,part=1)=>names.forEach((n,i)=>{const w=part*(shares[i]-(shares[i+1]??0));if(w>.002)out.push([n,w])})
 let trunk=1
 if(z>.12&&y>.36){
  // Along the neck from the withers to the skull.
  const f=((y-.44)*.8+(z-.2)*.6)/.27,rise=smoothstep(y-.35*(.33-z),.4,.5)
  const skull=smoothstep(f+.25*smoothstep(z,.36,.44)*smoothstep(y,.55,.6),.78,1.02),a=max(skull,smoothstep(f,.02,.45)*rise),b=max(skull,smoothstep(f,.4,.85)*rise)
  const chin=skull*(1-smoothstep(y,.6215,.6235))*smoothstep(z,.415,.445)*smoothstep(y,.57,.59)
  const ear=smoothstep(abs(x),.068,.081)*smoothstep(y,.608,.643)*(1-smoothstep(z,.39,.42))*(1-smoothstep(y,.695,.72))
  if(ear)out.push(['ear'+Math.sign(x),ear])
  chain(['n0','n1','head','jaw'],[a,min(a,b),skull,chin],1-ear)
  trunk=1-a
  if(trunk<.002)return out
 }
 const s=x>0?'l':'r'
 if(z>.05){
  const a=(1-smoothstep(y,.3,.46))*lerp(1,smoothstep(abs(x),.015,.06),smoothstep(y,.27,.31))*smoothstep(z,.06,.15)
  chain(['body',...[0,1,2].map(i=>'f'+s+i)],[1,a,min(a,1-smoothstep(y,.26,.33)),min(a,1-smoothstep(y,.08,.12))],trunk)
 }else{
  const a=(1-smoothstep(y,.3,.47))*lerp(1,smoothstep(abs(x),.012,.055),smoothstep(y,.32,.38))*smoothstep(-z,.08,.2)
  chain(['body',...[0,1,2].map(i=>'h'+s+i)],[1,a,min(a,1-smoothstep(y+.3*(z+.2),.23,.32)),min(a,1-smoothstep(y,.135,.185))],trunk)
 }
 return out
}
function skinned(g,color,who){
 const {position:p}=g.attributes,n=p.count,index=new Uint16Array(4*n),share=new Float32Array(4*n)
 g.deleteAttribute('uv')
 if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
 if(color!==undefined){
  const c=new Float32Array(3*n),tone=new T.Color(color)
  for(let i=0;i<n;i++)tone.toArray(c,3*i)
  g.setAttribute('color',new T.BufferAttribute(c,3))
 }
 for(let i=0;i<n;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),list=(who?who(x,y,z):weigh(x,y,z)).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const sum=list.reduce((q,[,w])=>q+w,0)||1
  list.forEach(([name,w],j)=>{index[4*i+j]=slot[name];share[4*i+j]=w/sum})
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(share,4))
 return g
}
// A pointed lock of fur.
function lock(points,width){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=4,g=new T.TubeGeometry(curve,n,1,4),p=g.attributes.position,v=new T.Vector3(),m=new T.Vector3()
 for(let j=0;j<=n;j++){
  curve.getPointAt(j/n,m);const k=(1-(j/n)**2)*width+.0006
  for(let i=5*j;i<5*j+5;i++){v.fromBufferAttribute(p,i).sub(m);p.setXYZ(i,m.x+v.x*k,m.y+v.y*k,m.z+v.z*k)}
 }
 g.computeVertexNormals();return g
}
function hide({coat,back,light}){
 const from=model,n=from.attributes.position.count,g=new T.BufferGeometry(),copy=name=>{const a=from.attributes[name],q=new Float32Array(3*n);for(let i=0;i<n;i++){q[3*i]=a.getX(i);q[3*i+1]=a.getY(i);q[3*i+2]=a.getZ(i)}return new T.BufferAttribute(q,3)}
 g.setAttribute('position',copy('position'));g.setAttribute('normal',copy('normal'));g.setIndex(from.index.clone())
 const mask=from.attributes.color,p=g.attributes.position,c=new Float32Array(3*n)
 const [base,dark,pale,skin,out]=[coat,back,light,0x17120f,0].map(h=>new T.Color(h))
 for(let i=0;i<n;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  // A dark saddle and ears, light legs, breast and muzzle with a blaze.
  const saddle=smoothstep(y+.02*sin(40*z+30*x)+.012*sin(95*z),.4,.47)*(1-smoothstep(z,.16,.3))
  const ear=smoothstep(abs(x),.06,.085)*(y>.62?1:0),blaze=y>.66&&z>.37?1-smoothstep(abs(x)+.003*sin(300*y),.007,.016):0
  out.copy(base).lerp(dark,max(.85*saddle,.8*ear)).lerp(pale,max(mask.getX(i),.9*blaze))
  // Rough hair in streaks along the body.
  out.multiplyScalar(.86+.2*sin(210*y+60*sin(17*z)+31*x)*sin(130*z+20*y)*.5+.14*((sin(i*12.9898)*43758.5453)%1+1)%1)
  out.lerp(skin,mask.getY(i)).multiplyScalar(.4+.6*mask.getZ(i)).toArray(c,3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 const parts=[skinned(g)],add=(q,color,who)=>parts.push(skinned(q,color,who)),head=()=>[['head',1]],jaw=()=>[['jaw',1]]
 const ball=(color,x,y,z,a,b=a,d=a,who=head)=>add(new T.SphereGeometry(1,12,9).scale(a,b,d).translate(x,y,z),color,who)
 for(const s of [-1,1]){
  ball(0x2a1508,s*.0325,.684,.4335,.0118,.0118,.0105);ball(0x0a0605,s*.034,.6845,.439,.0065,.0068,.0065);ball(0xffffff,s*.0305,.6885,.4445,.0017)
  // Brows give him his worried look.
  ball(light,s*.026,.703,.428,.0085,.0055,.006)
 }
 // Small teeth, hidden in the other half of the mouth while it is closed: two
 // longer ones on each side, a row between them and two low ones behind.
 const tooth=(x,z,long,r,up)=>{
  const g=new T.ConeGeometry(r,long,7,1).toNonIndexed();if(!up)g.rotateX(PI)
  g.deleteAttribute('uv');g.computeVertexNormals();g.translate(x,up?.613+long/2:.6335-long/2,z);add(g,0xf1e8d2,up?jaw:head)
 }
 for(const s of [-1,1]){
  tooth(s*.0158,.529,.0165,.0036,false);tooth(s*.0125,.521,.0125,.003,true)
  for(const i of [0,1]){tooth(s*(.0032+.006*i),.5395-.0025*i,.0125,.0034,false);tooth(s*(.0028+.005*i),.5285-.002*i,.0075,.0028,true)}
  for(const i of [0,1]){tooth(s*(.0192+.0024*i),.507-.0145*i,.0115,.005,false);tooth(s*(.0156+.002*i),.5-.0145*i,.0065,.0044,true)}
 }
 // Tongue behind the teeth.
 add(new T.SphereGeometry(1,10,7).scale(.0145,.0035,.05).translate(0,.6195,.485),0xb5525a,jaw)
 let seed=77;const rand=()=>(seed=seed*16807%2147483647)/2147483647,tone=new T.Color(),shade=h=>tone.set(h).multiplyScalar(.75+.4*rand()).getHex()
 // The tail: one smooth brush, thin at the root, fuller underneath and pointed
 // at its light tip. The strokes of hair come from the shader. Its root stays
 // with the body, so that it never slides out when he wags.
 const tail=(x,y,z)=>{const a=1-smoothstep(z,-.45,-.39),b=1-smoothstep(z,-.56,-.5),root=smoothstep(z,-.35,-.3);return [['body',root],['t0',1-a-root],['t1',a-b],['t2',b]].filter(e=>e[1]>.002)}
 {
  const rings=26,sides=16,at=[],tint=[],index=[],[dark,under,tip,c]=[back,coat,light,0].map(h=>new T.Color(h))
  for(let i=0;i<=rings;i++){
   const f=i/rings,y=.472-.03*f-.06*f*f,z=-.28-.365*f,r=.024*(1-f)**.55+.012*sin(PI*f)+.0008
   for(let k=0;k<sides;k++){
    const a=2*PI*k/sides,low=max(0,-sin(a))
    at.push(.86*r*cos(a),y+r*sin(a)*(1+.35*low*sin(PI*f)),z)
    c.copy(dark).lerp(under,.75*smoothstep(low,.1,.9)).lerp(tip,smoothstep(f+.03*sin(3*a),.74,.88)).toArray(tint,tint.length)
    if(i<rings){const m=(k+1)%sides,o=i*sides,q=o+sides;index.push(o+k,q+k,o+m,o+m,q+k,q+m)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(index);g.computeVertexNormals()
  add(g,undefined,tail)
 }
 // Longer hair on the breast, behind the forelegs and on the breeches.
 const tuft=(x,y,z,dx,dy,dz,w,color)=>add(lock([[x,y,z],[x+dx*.5,y+dy*.5,z+dz*.8],[x+dx,y+dy,z+dz]],w),shade(color))
 for(const s of [-1,1]){
  for(let i=0;i<16;i++)tuft(s*(.074+.016*(rand()-.5)),.325-.0105*i,.182,0,-.04,-.036+.001*i,.0058,light)
  for(let i=0;i<30;i++)tuft(s*(.066+.044*(rand()-.5)),.43-.0062*i,-.288+.002*i,0,-.045,-.03,.0065,i%3?coat:light)
 }
 for(let i=0;i<30;i++)tuft((rand()-.5)*.09,.318+.01*rand(),.19-.012*i,0,-.026,-.03,.0065,i%3?light:coat)
 // A piece of rope for a collar.
 const band=new T.TorusGeometry(1,.075,6,30).scale(.0815,.1,.1).rotateX(PI/2-.62).translate(0,.553,.3);add(band,0x8d6b41,()=>[['n0',.5],['n1',.5]])
 for(const q of parts)for(const key of Object.keys(q.attributes))if(!['position','normal','color','skinIndex','skinWeight'].includes(key))q.deleteAttribute(key)
 return mergeGeometries(parts)
}
// Short hair drawn in the shader, in strokes that run from the head to the tail
// and down the legs. Bare skin and eyes are dark and stay smooth.
function fur(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 lie;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lie=position;')
  s.fragmentShader=`varying vec3 lie;
   float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define H(o) fract(sin(dot(i+o,vec3(127.1,311.7,74.7)))*43758.5)
    return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float leg=1.-smoothstep(.24,.34,lie.y);
   vec3 along=mix(vec3(330.,330.,46.),vec3(330.,46.,330.),leg);
   float wave=grain(lie*vec3(22.,18.,30.)),hair=grain(lie*along+wave*3.)*.65+grain(lie*along*2.1+7.)*.35;
   diffuseColor.rgb*=mix(1.,.62+.7*hair+.12*wave,smoothstep(.02,.06,dot(diffuseColor.rgb,vec3(.34))));`)
 }
 m.customProgramCacheKey=()=>'fur'
 return m
}
const spin=(y,z,a)=>[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
const wrap=a=>atan2(sin(a),cos(a))

export function dog(scene,look={coat:0x846448,back:0x2a221e,light:0xe2d6c0}){
 const root=new T.Group();root.name='Pozor';scene.add(root)
 const bones={}
 for(const name of order){
  const [parent,y,z,side]=joints[name],b=bones[name]=new T.Bone(),p=joints[parent]
  b.name=name;b.position.set(p?side-p[3]:side,p?y-p[1]:y,p?z-p[2]:z)
  if(parent)bones[parent].add(b)
 }
 const mesh=new T.SkinnedMesh(hide(look),fur())
 mesh.name='dog';mesh.castShadow=mesh.receiveShadow=true;mesh.add(bones.body);root.add(mesh);mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(order.map(n=>bones[n])));mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.35,0),.85)
 const home=joints.body
 const chains=legs.map(({end,s,shape,names,toe})=>{
  const [a,b,c]=shape,u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]]
  return {fore:end==='f',s,names,toe,pivot:[a[0]-home[1],a[1]-home[2]],u,v,U:hypot(...u),V:hypot(...v),side:Math.sign(u[0]*v[1]-u[1]*v[0]),
   // From the tip of the paw up to the wrist or hock.
   heel:[c[0],c[1]-toe],beat:(end==='h'?0:.25)+(s>0?0:.5)}
 })
 // Places the wrist or hock at (y,z) of the dog and turns the paw by `tilt`.
 function step(leg,y,z,tilt,at,pitch){
  const [cy,cz]=spin(y-at[0],z-at[1],-pitch),dy=cy-leg.pivot[0],dz=cz-leg.pivot[1]
  const d=clamp(hypot(dy,dz),abs(leg.U-leg.V)+.004,leg.U+leg.V-.0015),way=atan2(dz,dy)
  // The knee points forward and the elbow back, as they do at rest.
  const inner=acos(clamp((leg.U**2+d*d-leg.V**2)/(2*leg.U*d),-1,1)),turn=way-leg.side*inner
  const ky=leg.U*cos(turn),kz=leg.U*sin(turn),l=d/hypot(dy,dz||1e-6),lower=atan2(dz*l-kz,dy*l-ky)
  const a=wrap(turn-atan2(leg.u[1],leg.u[0])),b=wrap(lower-atan2(leg.v[1],leg.v[0])-a)
  bones[leg.names[0]].rotation.x=a;bones[leg.names[1]].rotation.x=b;bones[leg.names[2]].rotation.x=wrap(tilt-pitch-a-b)
 }
 // sit and lie from 0 to 1, going is the strength of the gait, fast the gallop.
 let alert=0,attention=0
 const now={sit:0,lie:0,going:0,fast:0,wag:.4,bark:0,look:[0,0],gaze:0,pull:0},goal={sit:0,lie:0,wag:.4,pull:0}
 let clock=0,phase=0,since=9,eyes=null
 const v=new T.Vector3()
 const api={
  root,bones,
  stand(x,z,yaw){root.position.set(x,root.position.y,z);root.rotation.y=yaw;return api},
  // 'stand', 'sit' or 'lie', at once without `slowly`.
  pose(kind,slowly=true){goal.sit=+(kind==='sit');goal.lie=+(kind==='lie');if(!slowly){now.sit=goal.sit;now.lie=goal.lie}},
  // The distance covered in this frame drives the legs.
  gait(metres,dt){
   const speed=metres/max(dt,.001),stride=lerp(.62,1.15,now.fast)
   phase+=metres/stride*2*PI;api.going=speed
  },
  going:0,
  alert(f){attention=f},
  bark(){since=0},
  wag(f){goal.wag=f},
  // Teeth in the trousers: head low and the weight behind.
  pull(f){goal.pull=f},
  watch(point){eyes=point},
  // Between his teeth, in the world.
  mouth(out){bones.jaw.updateWorldMatrix(true,false);return bones.jaw.localToWorld(out.set(0,-.004,.13))},
  update(dt){
   clock+=dt;since+=dt
   for(const k of ['sit','lie','wag','pull'])now[k]=damp(now[k],goal[k],k==='wag'?3:5.5,dt)
   now.going=damp(now.going,smoothstep(api.going,.03,.5),12,dt);now.fast=damp(now.fast,smoothstep(api.going,1.5,2.8),7,dt)
   api.going=0
   const {sit,lie,going,fast,pull}=now,still=1-going
   // The rear drops when he sits, everything when he lies.
   alert=damp(alert,attention,14,dt)
   for(const s of [-1,1])bones['ear'+s].rotation.set(-.42*alert,0,s*.97*alert)
   const pitch=-.085*alert-.6*sit*(1-lie)+.05*fast*sin(phase+.4)*going+.12*pull,yelp=since<.34?sin(PI*min(1,since/.24))*(since<.24?1:0):0
   const at=[home[1]-.105*sit*(1-lie)-.3*lie+going*(-.012+.009*cos(2*phase)+.03*fast*sin(phase))-.05*pull+.0025*sin(clock*2.4)*still-.012*yelp,home[2]-.015*sit*(1-lie)-.05*pull-.03*yelp]
   bones.body.position.set(0,at[0],at[1]);bones.body.rotation.set(pitch,.03*sin(phase)*going*(1-fast),.02*sin(phase)*going)
   const long=lerp(.62,1.15,fast),duty=lerp(.6,.4,fast)
   for(const leg of chains){
    // Four beats in the walk, fore and hind pairs together in the gallop.
    const beat=lerp(leg.beat,(leg.fore?.5:0)+(leg.s>0?0:.1),smoothstep(fast,.35,.65)),f=((phase/(2*PI)-beat)%1+1)%1,reach=long*duty
    let y=0,z=leg.toe,lift=0
    if(going>.002){
     if(f<duty){z+=reach*(.5-f/duty)*going;lift=.5*smoothstep(f/duty,.75,1)*going}
     else{const t=(f-duty)/(1-duty),h=t*t*(3-2*t);z+=reach*(h-.5)*going;y=(leg.fore?.06:.05)*(1+fast)*sin(PI*t)*going;lift=(leg.fore?1.2:.75)*sin(PI*min(1,t*1.1+.1))*(1-t)*going}
    }
    // Seated, the hind feet lie flat beside him; lying, all four do.
    const down=max(leg.fore?0:sit,lie)
    if(leg.fore){z=lerp(z,.4,lie);z+=.03*sit+.09*pull;lift=lerp(lift,1.35,lie)}
    else{z=lerp(z,lerp(-.06,-.05,lie),down);lift=lerp(lift,1.2,down);z+=.05*pull}
    const [u,w]=spin(leg.heel[0],leg.heel[1],-lift*(leg.fore?1:1))
    // The heel leaves the ground backwards, the paw stays on its tip.
    step(leg,max(.022,y+u),z+w,-lift,at,pitch)
   }
   // The head follows a point, nods with the steps and snaps at a bark.
   let a=.05*sin(clock*.6),b=.03*sin(clock*.83)
   if(eyes){
    v.copy(eyes);root.updateWorldMatrix(true,false);root.worldToLocal(v)
    const flat=hypot(v.x,v.z-.3);a=clamp(atan2(v.x,v.z-.3),-1.15,1.15);b=clamp(-atan2(v.y-at[0]-.2,flat),-.65,.5)
   }
   now.look[0]=damp(now.look[0],a,6,dt);now.look[1]=damp(now.look[1],b,6,dt)
   const [side,up]=now.look,nod=going*.045*sin(2*phase+.5),free=1-pull
   bones.n0.rotation.set(-pitch*.45+.25*lie*0+.12*fast+nod+.55*pull-.1*yelp,.34*side*free,0,'YXZ')
   bones.n1.rotation.set(-pitch*.3+.1*fast+.3*pull,.3*side*free,0,'YXZ')
   bones.head.rotation.set(-pitch*.25+up*free-.25*yelp-.12*fast-.45*pull+.12*pull*sin(clock*13),.42*side*free+.18*pull*sin(clock*11),.08*side,'YXZ')
   // Panting after a run, otherwise the mouth is shut.
   bones.jaw.rotation.x=.52*yelp+.05*pull+.13*fast+(now.wag>.7&&pull<.1?.11+.035*sin(clock*15):0)
   const wag=now.wag*sin(clock*(5+7*now.wag)),high=.55*smoothstep(now.wag,.3,.9)-.35*(1-now.wag)*still+.3*fast+.35*yelp-pitch
   bones.t0.rotation.set(high*(1-lie)+.12*lie+.2*sit,.5*wag,0);bones.t1.rotation.set(.18*now.wag*(1-sit),.45*now.wag*sin(clock*(5+7*now.wag)-.6),0);bones.t2.rotation.set(.12*now.wag,.4*now.wag*sin(clock*(5+7*now.wag)-1.2),0)
  }
 }
 api.update(0)
 return api
}
