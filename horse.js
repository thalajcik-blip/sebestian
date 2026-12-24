// The horse shared by all scenes. horse.mjs models the body, here it gets its
// bones, coat, mane, tail and halter in one skinned mesh and learns to stand,
// drink and walk. It faces its own +z, in metres.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {sin,cos,PI,abs,min,max,atan2,hypot,exp}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
let model=null
// Await this before the first horse().
export const stable=()=>model??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('horse.glb?bones')
 .then(({scene})=>model=scene.getObjectByName('horse').geometry)

// Joints [parent, y, z, x] in the standing pose. The legs have three each,
// named by the side and the end of the horse.
const legs=[]
const joints={body:[null,1.15,0,0],n0:['body',1.2,.36,0],n1:['n0',1.36,.56,0],n2:['n1',1.55,.73,0],poll:['n2',1.8,.94,0],
 g0:['n0',1.3,.74,0],g1:['n1',1.45,.83,0],g2:['n2',1.61,.89,0],
 t0:['body',1.33,-.84,0],t1:['t0',1.16,-.93,0],t2:['t1',.9,-.97,0]}
for(const [end,shape] of [['f',[[1.2,.42],[.5,.45],[.195,.45]]],['h',[[1.16,-.48],[.9,-.42],[.575,-.765],[.205,-.725]]]])for(const s of [-1,1]){
 const names=shape.map(([y,z],i)=>{const name=end+(s>0?'l':'r')+i;joints[name]=[i?end+(s>0?'l':'r')+(i-1):'body',y,z,s*.142];return name})
 legs.push({end,s,shape,names,toe:end==='f'?.6:-.57})
}
const order=Object.keys(joints),slot=Object.fromEntries(order.map((n,i)=>[n,i]))

// Which joints move a point of the skin and how much.
function weigh(x,y,z){
 const out=[]
 const chain=(names,shares,part=1)=>names.forEach((n,i)=>{const w=part*(shares[i]-(shares[i+1]??0));if(w>.002)out.push([n,w])})
 let trunk=1
 // Along the neck from the withers to the poll.
 const f=((y-1.15)*.77+(z-.36)*.64)/.87
 if(z>.2&&y>.98){
  const head=smoothstep(z+.12*(y-1.7),.91,.985),rise=smoothstep(y,.98,1.24)*smoothstep(z,.2,.42)
  const a=max(head,smoothstep(f,-.04,.42)*rise),b=max(head,smoothstep(f,.24,.64)*rise),c=max(head,smoothstep(f,.52,.86))
  chain(['n0','n1','n2','poll'],[a,min(a,b),min(a,b,c),head])
  trunk=1-a
  if(trunk<.002)return out
 }
 const s=x>0?'l':'r'
 if(z>.12){
  const side=lerp(1,smoothstep(abs(x),.02,.13),smoothstep(y,.72,.8))
  const a=(1-smoothstep(y,.78,1.24))*side*smoothstep(z,.14,.36)*lerp(1,1-smoothstep(z,.52,.7),smoothstep(y,.86,.98))
  chain(['body',...[0,1,2].map(i=>'f'+s+i)],[1,a,min(a,1-smoothstep(y,.455,.55)),min(a,1-smoothstep(y,.165,.225))],trunk)
 }else{
  const side=lerp(1,smoothstep(abs(x),.01,.09),smoothstep(y,.8,.9))
  const a=(1-smoothstep(y,.86,1.3))*side*lerp(1,smoothstep(-z,.2,.42),smoothstep(y,.7,.8))
  chain(['body',...[0,1,2,3].map(i=>'h'+s+i)],[1,a,min(a,1-smoothstep(y+.35*(z+.45),.79,.98)),min(a,1-smoothstep(y+.3*(z+.76),.52,.635)),min(a,1-smoothstep(y,.17,.235))])
 }
 return out
}
// The gullet lies under the front of the neck and swells with every gulp.
const gullet=[[1.3,.74],[1.45,.83],[1.61,.89]]

// Turns points into skin: weights either from the place or for named joints.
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
// A flat lock of hair that narrows to its tip.
function lock(points,width,deep){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=7,g=new T.TubeGeometry(curve,n,1,5),p=g.attributes.position,v=new T.Vector3()
 const m=new T.Vector3()
 for(let j=0;j<=n;j++){
  curve.getPointAt(j/n,m)
  const k=(.6+.4*sin(PI*min(1,1.5*j/n)))*(1-(j/n)**3)+.04
  for(let i=6*j;i<6*j+6;i++){v.fromBufferAttribute(p,i).sub(m);p.setXYZ(i,m.x+v.x*k*width*deep,m.y+v.y*k*width,m.z+v.z*k*width)}
 }
 g.computeVertexNormals()
 return g
}
const headAt=(x,t,q)=>[x,1.845-.79*t-.61*q,.985+.61*t-.79*q]

function hide({coat,mane,sock,points=0x1d1511,blaze=0,white=[0,0,0,0]}){
 const g=model.clone(),{position:p,color:mask}=g.attributes,n=p.count,c=new Float32Array(3*n)
 const [base,dark,feet,horn,pale,snow,out]=[coat,points,sock,0x55483b,0xb39c80,0xe9e2d4,0].map(h=>new T.Color(h))
 for(let i=0;i<n;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),leg=y<.8
  const t=.61*(z-.985)-.79*(y-1.845),q=-.61*(y-1.845)-.79*(z-.985),face=z>.95&&y>1.2
  out.copy(base)
  // Lighter belly and flanks, darker along the back.
  out.multiplyScalar(1+.16*smoothstep(1.15-y,.05,.35)*(leg?0:1)-.14*smoothstep(y,1.3,1.5)*(z<.5?1:0)+.05*sin(23*z+9*y)*sin(17*y-8*z))
  out.lerp(leg?feet:dark,mask.getX(i))
  if(blaze&&face&&q<.02){
   const w=.012+.02*exp(-(((t-.13)/.05)**2))+.012*smoothstep(t,.4,.58)+.004*sin(40*t)
   out.lerp(snow,blaze*(1-smoothstep(abs(x),w,w+.007))*smoothstep(t,.06,.1))
  }
  const k=(z>0?0:2)+(x>0?0:1)
  if(leg&&white[k])out.lerp(snow,1-smoothstep(y+.015*sin(9*atan2(x-(x>0?.142:-.142),z-(z>0?.46:-.74))),white[k]-.03,white[k]))
  out.lerp(leg&&white[k]?pale:horn,mask.getY(i)*(.86+.14*sin(260*y)))
  out.multiplyScalar(.42+.58*mask.getZ(i)).toArray(c,3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(c,3))
 const f=g.attributes.normal,normal=new Float32Array(3*n)
 for(let i=0;i<n;i++){normal[3*i]=f.getX(i);normal[3*i+1]=f.getY(i);normal[3*i+2]=f.getZ(i)}
 g.setAttribute('normal',new T.BufferAttribute(normal,3))
 const at=new Float32Array(3*n)
 for(let i=0;i<n;i++){at[3*i]=p.getX(i);at[3*i+1]=p.getY(i);at[3*i+2]=p.getZ(i)}
 g.setAttribute('position',new T.BufferAttribute(at,3))
 const parts=[skinned(g,undefined,(x,y,z)=>{
  const list=weigh(x,y,z)
  gullet.forEach(([a,b],i)=>{
   const w=.75*exp(-((y-a)**2+(z-b)**2)/.0045)*exp(-((x/.05)**2))
   if(w>.03){for(const e of list)e[1]*=1-w;list.push(['g'+i,w])}
  })
  return list
 })]
 const add=(g,color,who)=>parts.push(skinned(g,color,who))
 const head=()=>[['poll',1]]
 const ball=(color,[x,y,z],a,b,d,lean=0)=>add(new T.SphereGeometry(1,14,10).scale(a,b,d).rotateX(lean).translate(x,y,z),color,head)
 for(const s of [-1,1]){
  ball(0x100b08,headAt(s*.083,.172,.014),.021,.024,.024)
  ball(0xfff4e2,headAt(s*.1,.163,.006),.0045,.0045,.0045)
  // Lids over the upper half of the eye.
  add(new T.SphereGeometry(1,14,6,0,2*PI,0,1.15).scale(.0225,.0255,.027).rotateZ(-s*.35).rotateX(.45).translate(...headAt(s*.0835,.171,.0135)),new T.Color(coat).multiplyScalar(.55),head)
  ball(0x0a0706,headAt(s*.0475,.592,.026),.008,.018,.0105,.9)
 }
 const strand=new T.Color(),tone=(i,h)=>strand.set(h).multiplyScalar(.72+.5*((i*.618)%1)).getHex()
 // The mane parts on the crest and falls to the right in overlapping locks.
 const crest=f=>{const a=[[1.52,.33],[1.61,.45],[1.72,.58],[1.82,.7],[1.9,.82],[1.925,.92]],k=f*(a.length-1),i=min(a.length-2,k|0);return [lerp(a[i][0],a[i+1][0],k-i),lerp(a[i][1],a[i+1][1],k-i)]}
 for(let row=0;row<2;row++)for(let i=0;i<30;i++){
  const f=(i+.5*row)/30,[y,z]=crest(f),l=(row?.25:.33)*(.72+.28*sin(PI*min(1,f*1.15)))*(1+.13*sin(i*2.7+row)),w=(row?.012:0)+.004*sin(i*3.1)
  const wide=.075+.035*(1-f)
  add(lock([[.012,y-.012,z],[-.022,y+.008-.002*row,z-.006],[-wide-w,y-.35*l,z-.008+.012*sin(i*1.9)],[-wide-.02-w,y-.7*l,z+.012+.02*sin(i*2.3)],[-wide-.024-w,y-l,z+.03+.025*sin(i*1.3)]],.024,.42),tone(i+7*row,mane))
 }
 for(let i=0;i<9;i++){
  const u=(i-4)*.009,[x,y,z]=headAt(u,-.02,-.045),b=headAt(u*1.7,.1,-.077),e=headAt(u*2.1+.006*sin(i*3),.21+.03*sin(i*2.1),-.072)
  add(lock([[x*.5,y-.01,z-.03],[x,y+.012,z],b,e],.013,.6),tone(i,mane),head)
 }
 const hang=(x,y,z)=>{const a=smoothstep(y,.78,1.05),b=smoothstep(y,1.05,1.28);return [['t0',b],['t1',a*(1-b)],['t2',(1-a)*(1-b)]].filter(e=>e[1]>.002)}
 for(let i=0;i<46;i++){
  const a=i*2.4,r=Math.sqrt(i/46),x=.066*r*cos(a),z=.06*r*sin(a),end=.42+.2*((i*.37)%1)
  add(lock([[x*.3,1.345,-.8],[x*.7,1.29-.02*r,-.885+z*.4],[x*1.1,1.05,-.945+z],[x*1.5,.78,-.965+z*1.4],[x*.9,end,-.95+z]],.024,1),tone(i,mane),hang)
 }
 // The halter: bands around the nose and behind the cheeks, straps, rings.
 const leather=0x4a2c18,strap=(points,r,who=head,shut=false)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),shut),shut?36:14,r,5,shut),leather,who)
 const around=(t,q,w,h,skew=0)=>Array.from({length:14},(_,i)=>{const a=2*PI*i/14;return headAt(w*sin(a),t+skew*cos(a),q-h*cos(a))})
 strap(around(.405,.036,.0665,.082),.0085,head,true)
 for(const s of [-1,1]){
  strap([headAt(s*.066,.405,.036),headAt(s*.087,.28,.05),headAt(s*.099,.16,.058),headAt(s*.092,.04,.045),headAt(s*.06,-.045,-.01),headAt(0,-.055,-.04)],.0075)
  strap([headAt(s*.099,.16,.058),headAt(s*.07,.235,.15),headAt(0,.27,.172)],.0065)
  add(new T.TorusGeometry(.016,.0035,6,14).rotateY(PI/2).translate(...headAt(s*.071,.405,.036)),0xb08d4a,head)
 }
 for(const q of parts)for(const key of Object.keys(q.attributes))if(!['position','normal','color','skinIndex','skinWeight'].includes(key))q.deleteAttribute(key)
 return mergeGeometries(parts)
}

export function horse(scene,[x,z],look,phase=0){
 const root=new T.Group();root.position.set(x,0,z);scene.add(root)
 const bones={}
 for(const name of order){
  const [parent,y,z,side]=joints[name],b=bones[name]=new T.Bone(),p=joints[parent]
  b.name=name;b.position.set(p?side-p[3]:side,p?y-p[1]:y,p?z-p[2]:z)
  if(parent)bones[parent].add(b)
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.62})
 const mesh=new T.SkinnedMesh(hide(look),material)
 mesh.name='horse';mesh.castShadow=mesh.receiveShadow=true
 mesh.add(bones.body);root.add(mesh);mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(order.map(n=>bones[n])))
 // Large enough for a lowered head and a long stride.
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1,.1),1.6)
 const rest=Object.fromEntries(order.map(n=>[n,bones[n].position.clone()]))
 // A padded straw collar with wooden hames, for harness only.
 const collar=new T.Group();collar.visible=false;bones.body.add(collar);collar.position.set(0,-1.15,0)
 {
  const ring=(r,w,h,color,y,z,flat=1)=>{const m=new T.Mesh(new T.TorusGeometry(1,r,8,32).scale(w,h,flat),new T.MeshStandardMaterial({color,roughness:.9}));m.position.set(0,y,z);m.rotation.x=-.5;m.castShadow=true;collar.add(m)}
  ring(.17,.255,.36,0x4a2c18,1.2,.52,.3);ring(.07,.29,.4,0x7a4d28,1.21,.51,.09)
 }
 const chin=new T.Object3D();chin.position.set(0,-1.8,-.94).add(new T.Vector3(...headAt(0,.405,.12)));bones.poll.add(chin)

 const spin=(y,z,a)=>[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)]
 const between=(a,b)=>[joints[b][1]-joints[a][1],joints[b][2]-joints[a][2]]
 const neck=[between('n0','n1'),between('n1','n2'),between('n2','poll')],lips=[1.335-1.8,1.375-.94]
 let clock=phase,thirst=0,stride=0,going=0
 // Bends the neck by its three joints and returns where the poll is.
 function reach(a){
  let y=1.2,z=.36,sum=0
  neck.forEach(([u,v],i)=>{sum+=a[i];const [p,q]=spin(u,v,sum);y+=p;z+=q})
  return [y,z,sum]
 }
 function update(dt){
  clock+=dt
  // Mostly at rest, with a slow nod now and then and a flick of the tail. In
  // the walk the head goes down twice in a stride.
  const nod=max(0,sin(clock*.31))**6*(1-going),flick=max(0,sin(clock*.53+1))**10
  const beat=clock*4.4,look=.07*sin(clock*.37)*(1-.6*going),pace=going*sin(2*stride+.6)
  const sway=.03*sin(clock*.9)
  let a=[.05+sway+.12*nod+.05*going+.035*pace,.05*sin(clock*.9-.6)+.06*nod+.02*pace,.04*sin(clock*.9-1.1)+.05*nod]
  let tip=.06*sin(clock*.7-1)+.08*nod-.06*going-.03*pace
  if(thirst){
   // The upper neck pumps with every gulp and the lips stay in the pail: the
   // withers turn until the head just reaches it.
   const pump=.1*sin(beat),ty=.285+.02*sin(beat+1),tz=.84,long=hypot(...lips)
   const bend=k=>[.5*k,.33*k+.5*pump,.17*k+pump+.06]
   let lo=.5,hi=2.4
   for(let i=0;i<14;i++){const k=(lo+hi)/2,[y,z]=reach(bend(k));if(hypot(ty-y,tz-z)>long)lo=k;else hi=k}
   const low=bend(hi),[y,z,sum]=reach(low),open=atan2(tz-z,ty-y)-atan2(lips[1],lips[0])
   const turn=((open-sum+PI)%(2*PI)+2*PI)%(2*PI)-PI
   a=a.map((v,i)=>lerp(v,low[i],thirst));tip=lerp(tip,turn,thirst)
  }
  a.forEach((v,i)=>{bones['n'+i].rotation.x=v})
  bones.n0.rotation.y=.6*look*(1-thirst);bones.n1.rotation.y=.4*look*(1-thirst)
  bones.poll.rotation.set(tip,1.4*look*(1-thirst)+.04*thirst*sin(clock*1.7),0,'YXZ')
  // A gulp travels from the jaw down to the breast.
  const gulp=thirst>.6?3.4-4.4*(beat/(2*PI)%1):9
  for(let i=0;i<3;i++){const w=.02*exp(-(((i-gulp)/.55)**2)),b=bones['g'+i];b.position.copy(rest['g'+i]);b.position.y-=.6*w;b.position.z+=.8*w}
  const swing=.06*sin(clock*1.1)+.3*flick*sin(clock*7)+.05*going*sin(stride)
  bones.t0.rotation.set(-.05*going,0,.5*swing);bones.t1.rotation.z=.6*swing;bones.t2.rotation.z=.7*(.06*sin(clock*1.1-.8)+.3*flick*sin(clock*7-.9)+.05*going*sin(stride-.7))
 }
 // The walk has four beats: hind left, fore left, hind right, fore right. A
 // hoof on the ground moves back exactly as fast as the horse goes forward.
 const duty=.62,beats={hl:0,fl:.25,hr:.5,fr:.75}
 const chains=legs.map(({end,shape,names,toe})=>{
  const n=shape.length-1,[ey,ez]=shape[n],fore=end==='f'
  return {fore,names,beat:beats[names[0].slice(0,2)],toe,pivot:shape[0],n,
   parts:shape.slice(1).map(([y,z],i)=>[y-shape[i][0],z-shape[i][1]]),
   // From the tip of the hoof up to the fetlock, and the least the leg folds.
   heel:[ey,ez-toe],flex:fore?[0,1]:[0,1,-1.05],least:fore?-.03:-.42}
 })
 function fold(leg,k){
  let y=0,z=0,sum=0
  leg.parts.forEach(([u,v],i)=>{sum+=leg.flex[i]*k;const [p,q]=spin(u,v,sum);y+=p;z+=q})
  return [y,z,sum]
 }
 // ty and tz place the tip of the hoof, lift turns the hoof up on it.
 function step(leg,ty,tz,lift,dy,amount){
  const [py,pz]=leg.pivot
  let far=0,y=0,z=0
  const full=hypot(...fold(leg,leg.least).slice(0,2))*.999
  for(let i=0;i<24;i++){
   const [u,v]=spin(...leg.heel,lift);y=ty+u-py-dy;z=tz+v-pz;far=hypot(y,z)
   // Out of reach, so the heel comes off the ground.
   if(far<=full)break
   lift+=.035
  }
  let lo=leg.least,hi=1.9
  for(let i=0;i<16;i++){const k=(lo+hi)/2;if(hypot(...fold(leg,k).slice(0,2))>far)lo=k;else hi=k}
  const [u,v,sum]=fold(leg,lo),turn=atan2(z,y)-atan2(v,u),whole=((turn+PI)%(2*PI)+2*PI)%(2*PI)-PI
  leg.names.forEach((name,i)=>{
   const r=i===0?whole:i<leg.n?leg.flex[i]*lo:lift-whole-sum
   bones[name].rotation.x=r*amount
  })
 }
 // phase grows by a full turn with every stride of `update.stride` metres.
 update.stride=1.36
 update.walk=(phase,amount)=>{
  stride=phase;going=amount
  if(!amount){for(const leg of chains)for(const n of leg.names)bones[n].rotation.set(0,0,0);bones.body.position.copy(rest.body);bones.body.rotation.set(0,0,0);return}
  const long=update.stride*duty,dy=(-.028+.012*cos(2*phase))*amount
  bones.body.position.copy(rest.body);bones.body.position.y+=dy
  bones.body.rotation.set(0,.012*sin(phase)*amount,.018*sin(phase)*amount)
  for(const leg of chains){
   const f=((phase/(2*PI)-leg.beat)%1+1)%1,front=leg.toe+(leg.fore?.3:.36)
   if(f<duty)step(leg,0,front-long*f/duty,.3*smoothstep(f/duty,.82,1),dy,amount)
   else{
    // The swing leaves and lands with the speed of the ground.
    const t=(f-duty)/(1-duty),slope=-long*(1-duty)/duty,h=t*t*(3-2*t)
    const z=front-long+long*h+slope*(t*(1-t)**2-t*t*(1-t))
    step(leg,(leg.fore?.115:.085)*sin(PI*t)**1.3,z,(leg.fore?1.15:.75)*sin(PI*min(1,t*1.05+.12))*(1-t)+.3*(1-t)**3,dy,amount)
   }
  }
 }
 update.chin=chin
 update.root=root
 // Lowers the head to a pail on the ground, .84 ahead of the middle.
 update.drink=f=>{thirst=f}
 update.harness=on=>{collar.visible=on}
 update(0)
 return update
}
