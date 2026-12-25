import {belowGrip,aboveGrip,tipRadius} from './staff.js'
import {ear} from './ear.mjs'
import {doorDetails,caseDetails} from './cabinet-details.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {compress} from './compress.mjs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const root=new T.Group(),V=T.Vector3,parts=new Map()
root.name='Šebestián Kubínek'
const linen=0xe6d6ba,skin=0xe5b198,shadow=0xb87764,hair=0xf2e5cf,oak=0x79442b,felt=0x302a2a
const {sin,cos,PI}=Math
let seed=1799
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
let section='Oděv'
function put(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)))
 g.translate(x,y,z)
 if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 g.deleteAttribute('uv')
 const tone=new T.Color(c),colors=[]
 for(let i=0;i<g.attributes.position.count;i++){
  const k=.97+.06*rnd()
  colors.push(tone.r*k,tone.g*k,tone.b*k)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(!parts.has(section))parts.set(section,[])
 parts.get(section).push(g)
}
function oval(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 put(new T.SphereGeometry(1,20,14).scale(w,h,d),c,x,y,z,rx,ry,rz)
}
function tube(c,r,points,n=9,s=7){
 put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,s,false),c)
}
function block(c,x,y,z,w,h,d,r=.005,a=0){
 put(new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,a)
}
// Each ring gives height, center X/Z and two elliptical radii in metres.
function loft(c,rings,fold=0){
 const pts=[],idx=[],N=48
 rings.forEach(([y,x,z,w,d],i)=>{
  for(let j=0;j<N;j++){
   const a=j*2*PI/N,t=i/(rings.length-1),phase=rings[0][1]*11
   const crease=(center,width,tilt)=>{
    const u=(t-center-tilt*sin(a+phase)-.014*cos(3*a+phase))/width
    return Math.exp(-u*u)-.55*Math.exp(-((u-1.6)**2))
   }
   const side=sin(a+phase)
   const folds=.39*sin(5*a+phase+2*t)+.18*cos(9*a-3*t)
    +(.55+.35*side)*crease(.09,.031,.042)
    +(.48-.4*side)*crease(.21,.036,-.104)
    +(.5+.45*cos(a))*crease(.46,.045,.086)
    +(.31-.24*side)*crease(.57,.027,.063)
    +.31*crease(.83,.065,-.14)
   const k=1+fold*folds
   pts.push(x+w*sin(a)*k,y+fold*.092*sin(3*a+phase+3*t),z+d*cos(a)*k)
   const l=i*N+j,m=i*N+(j+1)%N
   if(i)idx.push(l-N,m-N,l,m-N,m,l)
  }
 })
 for(let i=1,b=(rings.length-1)*N;i<N-1;i++)idx.push(0,i+1,i,b,b+i,b+i+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();put(g,c)
}
for(const s of [-1,1]){
 const z=s*.17,x=s*.148
 section='foot'+s
 // Heel to ball cross sections. Raise only the medial side of the arch.
 const profile=[[-.074,.004,.024,.044],[-.068,.022,.006,.064],[-.049,.034,.001,.1],[-.018,.038,.001,.122],[.015,.038,.003,.121],[.055,.039,.006,.093],[.096,.049,.001,.07],[.124,.056,.001,.06],[.148,.053,.001,.049],[.166,.042,.005,.038],[.176,.021,.012,.029]]
 const verts=[],faces=[],N=40
 const axis=new T.CatmullRomCurve3(profile.map(([d,w,,h])=>new V(d,w,h)))
 for(let j=0;j<=42;j++){
  const t=j/42,{x:d,y:w,z:h}=axis.getPoint(t)
  const k=Math.min(9,Math.floor(t*10)),floor=T.MathUtils.lerp(profile[k][2],profile[k+1][2],t*10-k)
  for(let i=0;i<N;i++){
   const a=2*PI*i/N,u=cos(a),v=sin(a)
   const arch=.025*Math.exp(-(((d-.047)/.043)**2))*((1-s*u)/2)**2
   verts.push(x+s*d*.11+w*u,floor+arch+(h-floor-arch)*((v+1)*.5)**1.37,z+d)
   const l=j*N+i,m=j*N+(i+1)%N
   if(j)faces.push(l-N,m-N,l,m-N,m,l)
  }
 }
 for(let i=1,b=42*N;i<N-1;i++)faces.push(0,i+1,i,b,b+i,b+i+1)
 const foot=new T.BufferGeometry()
 foot.setAttribute('position',new T.Float32BufferAttribute(verts,3));foot.setIndex(faces);foot.computeVertexNormals();put(foot,skin)
 loft(skin,[[.048,x,z-.013,.03,.044],[.081,x,z-.016,.038,.046],[.119,x,z-.012,.034,.042],[.202,x,z,.047,.058]])
 for(let side of [-1,1])oval(0xe2ab92,x+side*.031,.086-side*s*.008,z-.018,.011,.018,.016)
 const toes=[[-.036,.016,.208],[-.009,.0116,.206],[.012,.0108,.197],[.031,.0096,.187],[.047,.0087,.175]]
 for(const [offset,w,tip] of toes){
  const tx=x+s*(offset+.018),base=.132-Math.max(0,offset)*.32
  oval(0xe7b097,tx,w*1.07,z+(base+tip)/2,w*1.03,w*1.065,(tip-base)/2,0,s*.045)
  oval(0xf2cdbd,tx+s*.001,w*2.03,z+tip-w*1.22,w*.63,.0019,w*.65,.19)
 }
 section='leg'+s
 const leg=[]
 for(let i=0;i<=36;i++){
  const t=i/36,wrinkle=.004*cos(6*t+s)*Math.exp(-t*3)
  leg.push([.146+.812*t,x*(1-.36*t),z*(1-t)+.048*sin(PI*t),.078+wrinkle+.018*t,.089+wrinkle+.023*t])
 }
 loft(0xdac9ac,leg,.058)
}
section='coat'
const coat=[]
for(let j=0;j<=42;j++){
 const t=j/42
 coat.push([.79+.688*t,0,.108*t,.193+.014*cos(6*t)-.071*t**16,.149+.01*sin(t*4)-.052*t**12])
}
loft(linen,coat,.042)
tube(0xbba688,.004,coat.map(([y,,z,,d])=>[0,y,z+d+.003]),48)
for(let j=0;j<9;j++){
 const [y,,z,,d]=coat[5+j*4]
 oval(0xc5a574,.012,y,z+d+.008,.009,.011,.006)
}
for(let s of [-1,1]){
 section='sleeve'+s
 const sleeve=[]
 for(let j=0;j<35;j++){
  const t=j/34
  sleeve.push([.804+(s===1?.121:0)+t*(s===1?.53:.651),s*(.274-.067*t),.113+(s===1?.181:.047)*(1-t)**2-.059*sin(t*PI),.063+.009*t-.034*t**14,.077-.035*t**14])
 }
 loft(linen,sleeve,.068)
 const [y,x,z]=sleeve[0]
 loft(0xd7c5a6,[[y-.01,x,z,.066,.081],[y+.033,x,z-.008,.065,.08]],.02)
 const saved=seed
 hand(s,x,y,z)
 if(s<0){seed=saved;hand(s,x,y,z,true)}
 // Keep the original three small meshes' colour jitter independent of finger detail.
 seed=saved
 for(let j=0;j<6*21*15;j++)rnd()
}
function hand(s,x,y,z,blessing=false){
 const previous=section
 section=blessing?'blessing':'hand'+s
 const cane=s>0
 // Local coordinates run outwards from the wrist, down and towards the index.
 const at=(u,v,w)=>new V(x+s*u,y-v,z+w)
 const palm=[[.081,.024,.033,.005],[.069,.029,.045,.006],[.046,.033,.047,.003],[.021,.031,.038,0],[-.016,.036,.042,0]]
 loft(skin,palm.map(([v,w,d,u])=>[y-v,x+s*u,z,w,d]))
 const digit=(path,r,thumb=false)=>{
  const points=path.map(v=>at(...v)),curve=new T.CatmullRomCurve3(points)
  const verts=[],idx=[],N=16
  const sections=path.length-1,steps=sections*16
  const frames=[]
  let across=new V(0,0,1)
  for(let i=0;i<=steps;i++){
   const t=i/steps,u=t*sections,c=curve.getPoint(t),axis=curve.getTangent(t)
   across.addScaledVector(axis,-axis.dot(across)).normalize()
   const out=new V().crossVectors(across,axis)
   const tip=Math.max(0,(t-.86)/.14)
   const rad=r*(1.025-.219*t+.088*cos(2*PI*u))*Math.sqrt(Math.max(.0001,1-tip*tip))
   frames.push({c,axis,out,across:across.clone(),rad})
   for(let j=0;j<N;j++){
    const a=2*PI*j/N
    const v=c.clone().addScaledVector(across,rad*cos(a)).addScaledVector(out,rad*1.04*sin(a))
    verts.push(...v)
    const l=i*N+j,m=i*N+(j+1)%N
    if(i)idx.push(l-N,l,m-N,m-N,l,m)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals()
  put(g,skin)
  for(let i=1;i<sections&&!thumb;i++){
   for(const shift of [-1,1]){
    const f=frames[i*16+shift]
    const line=[-.79,-.4,0,.4,.79].map(a=>f.c.clone().addScaledVector(f.across,f.rad*sin(a)).addScaledVector(f.out,s*f.rad*1.029*cos(a)).addScaledVector(f.axis,.00045*cos(a*3)).toArray())
    tube(0xbd816f,.00043,line,8,5)
   }
  }
  const f=frames[steps-6],nail=new T.SphereGeometry(1,14,9)
  nail.scale(r*.59,r*.75,.0015)
  nail.applyMatrix4(new T.Matrix4().makeBasis(f.across,f.axis,f.out))
  const center=f.c.clone().addScaledVector(f.out,(thumb?-s:s)*f.rad*.94)
  put(nail,0xefc4b1,...center)
 }
 for(let i=0;i<4;i++){
  const w=[.034,.010,-.013,-.034][i],r=[.0114,.0115,.0105,.0094][i]
  const k=[.069,.071,.068,.061][i],l=[.039,.044,.041,.034][i]
  const v=k+l
  const bend=cane?.009:.023
  const path=[[.017,k-.006,w*.89],[.033,v,w*1.04],[bend,v+.022,w*1.03],[cane?-.009:.018,v+(cane?.012:.044),w*.99]]
  // Same joint and nail topology as the relaxed hand. Gather the first
  // two fingers against the thumb and fold the others into the palm.
  const curled=[
   [[.019,.098,.033],[.004,.118,.030],[-.002,.132,.029]],
   [[.021,.102,.01],[.004,.125,.013],[-.003,.1443,.0136]],
   [[.019,.097,-.013],[-.011,.109,-.013],[-.033,.087,-.012]],
   [[.017,.087,-.033],[-.009,.098,-.032],[-.028,.08,-.03]]
  ]
  digit(blessing?[path[0],...curled[i]]:path,r)
  oval(0xe4ad95,...at(.019,k-.003,w*.91),r*1.16,r*1.42,r*1.09)

 }
 oval(skin,...at(-.016,.051,.022),.025,.035,.023)
 digit(blessing?[[-.022,.038,.023],[-.031,.089,.026],[-.0138,.139,.021]]:[[-.022,.038,.023],[-.031,.074,.042],[-.015,.113,.034]],.0148,true)
 section=previous
}
section='staff'
// A straight grip with a slight natural bend towards the polished ends.
tube(0xa97b49,.014,[
 [.274,.84-belowGrip,.285],[.271,.34,.289],[.274,.75,.285],
 [.274,.93,.285],[.279,1.14,.282],[.274,.84+aboveGrip,.285]
],26,14)
oval(0x382a22,.274,.84-belowGrip,.285,tipRadius,tipRadius,tipRadius)
const staffSeed=seed
oval(0xa97b49,.274,.84+aboveGrip,.285,.014,.014,.014)
seed=staffSeed
section='hat'
const hatSeed=seed
// In the authored pose X points up the crown and negative Y is the front.
function hatSurface(profile,color,shape){
 const positions=[],faces=[],n=80
 for(const [i,[height,radius]] of profile.entries()){
  for(let j=0;j<n;j++){
   const a=j*2*PI/n
   const [h,r]=shape(height,radius,cos(a),sin(a))
   positions.push(-.28+h,.545+r*cos(a),.153+.945*r*sin(a))
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)faces.push(k-n,l-n,k,l-n,l,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(faces)
 g.computeVertexNormals()
 put(g,color)
}
// Shallow brim with a rolled edge, slightly lower above the eyes.
hatSurface([
 [-.006,0],[-.006,.126],[-.006,.167],[-.005,.189],[-.003,.198],
 [0,.20355],[.004,.20355],[.007,.201],[.007,.197],[.005,.191],
 [.005,.174],[.005,.144],[.005,.112]
],felt,(h,r,c,s)=>[h+(r/.20355)**4*(.013*s*s+.009*c),r])
// Pinch the front and fold the felt into a lengthwise centre crease.
hatSurface([
 [0,.128],[.01,.13],[.045,.128],[.066,.125],[.088,.12],[.106,.116],
 [.119,.112],[.128,.106],[.133,.096],[.134,.082],[.132,.063],
 [.128,.044],[.123,.023],[.12,0]
],0x342f30,(h,r,c,s)=>{
 const fold=T.MathUtils.smoothstep(h,.053,.131)
 const pinch=Math.exp(-((c+.78)**2)/.027)
 const dip=Math.exp(-((s*r/.037)**2))
 return [h-fold*(.029*dip+.007*c*r/.1),r*(1-.105*fold*pinch)]
})
hatSurface([
 [.006,.129],[.007,.132],[.009,.133],[.011,.1325],[.043,.1305],
 [.045,.131],[.047,.13],[.047,.126]
],0x201c1f,(h,r)=>[h,r])
block(0x282327,-.253,.55,.029,.043,.018,.006,.002)
seed=hatSeed
// Preserve the seeded details of the rest of the model.
for(let i=0;i<3*21*15+9*57;i++)rnd()
section='pack'
block(0x414832,0,1.25,-.252,.482,.68,.336,.023,.155)
for(let a of [-1,1]){
 block(0x303828,a*.231,1.275,-.414,.021,.675,.021,.007,.155)
 block(0x54583b,0,1.25+a*.319,-.252+a*.05,.495,.036,.351,.012,.155)
 // Keep the strap inside the swinging sleeve and curve it over the shoulder seam.
 const strap=[
  [a*.15,1.465,-.094],[a*.132,1.49,.075],[a*.125,1.486,.163],[a*.119,1.443,.212],
  [a*.116,1.36,.222],[a*.133,1.25,.204],[a*.194,1.165,.129],[a*.21,1.125,-.154]
 ]
 for(let i=-5;i<=5;i++)tube(0xbda071,.006,strap.map(([x,y,z])=>[x+i*.005,y,z]),24)
}
// The carried cabinet faces backwards and leans with the travel frame.
const fittings=[caseDetails(),doorDetails().translate(0,0,.168)]
for(const g of fittings){
 g.rotateY(PI).rotateX(.155).translate(0,1.25,-.252)
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 parts.get('pack').push(g)
}
section='head'
oval(skin,0,1.463,.143,.087,.113,.087)
loft(0xd2c1a6,[[1.437,0,.12,.111,.109],[1.49,0,.132,.096,.096]])
// A single facial surface blends the cheekbones, eye sockets and nose.
const contour=new T.CatmullRomCurve3([
 [1.435,.045,.244],[1.49,.092,.211],[1.55,.107,.199],[1.59,.112,.191],
 [1.63,.114,.186],[1.68,.105,.18],[1.715,.085,.173],[1.742,.052,.17],[1.753,.001,.169]
].map(v=>new V(...v)))
const bell=u=>Math.exp(-u*u)
const face=[],tri=[],N=200,rows=224
for(let j=0;j<=rows;j++){
 const {x:y,y:w,z}=contour.getPoint(j/rows)
 for(let i=0;i<N;i++){
  const a=2*PI*i/N,x=w*sin(a),u=Math.abs(x)
  const bump=(X,Y,W,H)=>bell((u-X)/W)*bell((y-Y)/H)
  let relief=.016*bump(.056,1.56,.038,.029)-.007*bump(.043,1.592,.032,.013)
   +.018*bump(.04,1.613+.004*sin(54*u),.045,.012)
   +.012*bump(.012,1.65,.083,.045)+.005*bump(0,1.616,.015,.017)+.011*bump(.022,1.521,.037,.021)
   +.041*bump(0,1.578,.016,.034)+.027*bump(0,1.553,.021,.017)
   +.017*bump(.019,1.553,.012,.011)
  for(const [h,width,depth] of [[1.635,.056,.0021],[1.648,.063,.0024],[1.662,.046,.0019]]){
   const line=h+.003*cos(67*x+h*61)+.001*sin(158*x+h*92)
   relief-=depth*bump(.014,line,width,.0022)
   relief+=depth*.28*bump(.014,line+.003,width,.0026)
  }
  relief-=.0018*bump(.008+(y-1.618)*.22,1.624,.003,.012)
  const depth=w*1.1+.012*bell((y-1.491)/.044)
  const hook=.010*bump(0,1.553,.013,.014)*Math.max(0,cos(a))
  face.push(x,y-hook,z+depth*cos(a)+relief*Math.max(0,cos(a)))
  const l=j*N+i,m=j*N+(i+1)%N
  if(j)tri.push(l-N,m-N,l,m-N,m,l)
 }
}
const skull=new T.BufferGeometry()
skull.setAttribute('position',new T.Float32BufferAttribute(face,3));skull.setIndex(tri);skull.computeVertexNormals();put(skull,skin)
// Broken capillary warmth on the cheeks, bridge of the nose and ears.
const cheeks=skull.attributes.color
for(let i=0;i<cheeks.count;i++){
 const x=Math.abs(face[i*3]),y=face[i*3+1],z=face[i*3+2]
 const warmth=(bell((x-.066)/.038)*bell((y-1.56)/.033)+.72*bell(x/.027)*bell((y-1.557)/.021))*T.MathUtils.smoothstep(z,.21,.3)
 cheeks.setXYZ(i,cheeks.getX(i)*(1+.045*warmth),cheeks.getY(i)*(1-.18*warmth),cheeks.getZ(i)*(1-.13*warmth))
}
function strand(c,width,points){
 const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 const steps=points.length>6?16:8
 const g=new T.TubeGeometry(path,steps,width,4,false),p=g.attributes.position
 for(let j=0;j<=steps;j++){
  const center=path.getPointAt(j/steps)
  for(let i=0;i<5;i++){
   const k=j*5+i,v=new V().fromBufferAttribute(p,k).lerp(center,.98*(j/steps)**2)
   p.setXYZ(k,...v)
  }
 }
 put(g,c)
}
for(const s of [-1,1]){
 const earVertices=ear(s,put,skin,shadow,.106,1.568,.178)
 // Preserve the deterministic brow and hair patterns of the original model.
 for(let i=earVertices;i<710;i++)rnd()
 oval(0x804632,s*.016,1.546,.348,.005,.0026,.004,0,s*.42)
 // A convex eye opening with lids blended back into the socket.
 const upper=[],lower=[],crease=[]
 const eyePoint=(t,v)=>{
  const u=.042+.022*t,arc=1-.999*t*t
  const y=1.591-.0006*t+arc*v*.0078
  return [s*u,y,.308-.009*t+.006*arc-.002*v*v*arc]
 }
 for(let j=0;j<=24;j++){
  const t=j/12-1
  upper.push(eyePoint(t,1));lower.push(eyePoint(t,-1))
  const [x,y,z]=eyePoint(t,1)
  crease.push([x,y+.005,z-.001])
 }
 function ribbon(lines,c){
  const g=new T.BufferGeometry(),pts=[],idx=[]
  for(let i=0;i<lines.length;i++)for(let j=0;j<25;j++){
   pts.push(...lines[i][j])
   const k=i*25+j
   if(i&&j)idx.push(...(s>0?[k-26,k-25,k,k-26,k,k-1]:[k-26,k,k-25,k-26,k-1,k]))
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();put(g,c)
 }
 ribbon(Array.from({length:9},(_,i)=>upper.map((_,j)=>eyePoint(j/12-1,i/4-1))),0xe1c7aa)
 for(const dir of [-1,1]){
  const edge=dir>0?upper:lower
  const layers=[edge]
  for(let j=1;j<=6;j++){
   const t=j/6
   layers.push(edge.map(([x,y,z])=>{
    const h=y+dir*.011*t
    return [x,h,z*(1-t)+(surface(x,h)-.002)*t+.0035*sin(t*PI)]
   }))
  }
  ribbon(dir>0?layers:layers.reverse(),dir>0?0xd59883:skin)
 }
 tube(0x613a28,.00145,upper,30)
 tube(0xda9e8d,.00125,lower,30)
 strand(0xaf7661,.00095,crease.slice(3,22))
 oval(0x573b26,s*.042,1.5915,.314,.0076,.0077,.002,0,s*.39)
 oval(0x231914,s*.042,1.5915,.3156,.004,.0046,.0014,0,s*.39)
 oval(0xfff0db,s*.042-.0016,1.594,.317,.00125,.00125,.001)
 for(let k=0;k<2;k++)strand(0xc28572,.001,[[s*.064,1.59,.299],[s*.073,1.592-.006*k,.287],[s*.082,1.594-.009*k,.273]])
 // Layer dark roots under lighter, swept brow hairs.
 for(let i=0;i<116;i++){
  const t=rnd(),x=.012+.059*t,y=1.605+.009*sin(t*PI)+(.014-.007*t)*rnd()
  const color=[0x554237,0x806954,0x695546,0xa18d79,0xc5b5a2][i%5]
  const points=[]
  for(let j=0;j<=4;j++){
   const k=j/4,u=x+k*(.009+.011*t),h=y+.003*sin(PI*k)+k*(.006-.015*t)
   points.push([s*u,h,surface(u,h)+.0004+.003*sin(k*PI)])
  }
  strand(color,.0013+.0007*rnd(),points)
 }
}
function surface(x,y){
 let k=0
 while(k<rows && face[k*N*3+1]<y)k++
 const w=face[(k*N+N/4)*3]
 const j=Math.round(Math.asin(Math.abs(x)/w)*N/(2*PI))
 return face[(k*N+j)*3+2]
}
for(const [offset,c,r] of [[-.004,0xbb7458,.005],[0,0x793f31,.0022]]){
 const smile=[]
 for(let i=-12;i<=12;i++){
  const x=i*.0035,y=1.512+.008*(i/12)**2+offset
  smile.push([x,y,surface(x,y)+.001])
 }
 tube(c,r,smile,32)
}
function beardPath(s,x,y,z,length,phase,freq,puff,scale=1,steps=10){
 const points=[]
 for(let j=0;j<=steps;j++){
  const t=j/steps,wave=phase+t*freq,amp=(.003+.004*t)*Math.min(1,t*5)
  const shift=amp*sin(wave)+.002*sin(2*wave)*t
  points.push([s*(x+scale*(shift-.29*x*t*t)),y-length*t+.003*scale*t*cos(wave),
   z+puff*sin(t*2.35)+scale*(.01*t+amp*cos(wave))])
 }
 return points
}
section='hair'
oval(0xb7aa99,0,1.463,.25,.085,.053,.077,.19)
for(let s of [-1,1]){
 oval(0xb7aa99,s*.063,1.494,.239,.027,.059,.054,.32)
 for(let i=0;i<390;i++){
  const a=rnd()*1.49,u=sin(a),v=cos(a),x=.102*u,z=.21+.107*v
  const y=1.502+.074*u**3+rnd()*.012,l=.083+.026*rnd()+.012*v
  const phase=1.2*sin(17*a)+rnd()*2.5,freq=8+6*rnd(),puff=.008+rnd()*.016
  const points=beardPath(s,x,y,z,l,phase,freq,puff)
  strand([hair,0xdacbb7,0xf5ebda,0xcac0b2][i%4],.0018+rnd()*.0018,points)
 }
 for(let i=0;i<178;i++){
  const t=rnd(),x=.022*t,y=1.531+rnd()*.009,d=rnd()*.009
  const end=.001+.059*t,tip=1.512-.012*t**2+rnd()*.006
  strand([0xe1d6c6,0xb8a894,0xf0e3ce][i%3],.0024,[
   [s*x,y,surface(x,y)-.003],[s*(x+.004),1.531,.345+d-.009*t],
   [s*(end*.72),1.524,.347+d-.015*t],[s*end,tip,.339+d-.022*t]])
 }
 // Lay short tapered silver locks along the skull, receding towards the temples.
 for(let i=0;i<440;i++){
  const a=rnd()*2.03-.46,h=1.65+.064*rnd()+.022*sin(a)-.035*bell((a+.46)/.31)
  const phase=rnd()*6.28, length=.061+rnd()*.047
  const points=[]
  for(let j=0;j<=8;j++){
   const t=j/8,wave=phase+t*9
   const y=h-length*t,b=a+.24*t+.054*sin(wave)
   let k=0
   while(k<rows && face[k*N*3+1]<y)k++
   const w=face[(k*N+N/4)*3]+.004+.0028*cos(wave)+.003*t
   const z=face[(k*N+N/4)*3+2]
   points.push([s*w*cos(b),y,z-w*1.1*sin(b)])
  }
  // Taper the temple hair just above the rim instead of crossing the ear.
  const clearance=([,y,z])=>((z-.175)/.028)**2+((y-1.568)/.041)**2-1
  const hit=points.findIndex(p=>clearance(p)<0)
  if(hit>0){
   const before=clearance(points[hit-1]),after=clearance(points[hit])
   const end=hit-1+before/(before-after)
   const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
   for(let j=0;j<=8;j++)points[j]=curve.getPoint(end*j/64).toArray()
  }
  strand([0xb3a99f,0x847970,0xded5c6][i%3],.0025,points)
 }
}
// Follow the same downward curl as the cheeks, with shorter locks at the neck.
for(const s of [-1,1]){
 for(let i=0;i<265;i++){
  const side=i<125
  const u=side?(i+rnd())/125:rnd()
  const z=.182+(side?.091:.124)*u
  const extent=Math.sqrt(Math.max(0,1-((z-.25)/.08)**2))
  const x=side?.064+.03*Math.sqrt(Math.max(0,1-((z-.239)/.058)**2)):.087*extent*rnd()
  const y=side?1.48+.034*u+.009*rnd():1.461-.042*extent*Math.sqrt(1-(x/.087)**2)
  const tip=1.453-.047*extent-.012*u-.011*rnd()+.017*(x/.094)**2
  const length=y-tip,scale=length/.1
  const points=beardPath(s,x,y,z,length,1.2*sin(17*u)+rnd()*2.5,8+6*rnd(),(.008+.016*rnd())*scale,scale,5)
  strand([0xc3b7a5,0xe2d6c3,0xd4c9b9,hair][i%4],.0019+.0013*rnd(),points)
 }
}
// Whiskers in front of the ear lead the hair of the temple into the beard.
// They start flat among the last locks and swell to the depth of the beard.
for(const s of [-1,1])for(let i=0;i<300;i++){
 const b=-.02-.52*rnd(),h=1.535+.085*rnd(),length=.05+.035*rnd(),phase=rnd()*6.28
 const points=[]
 for(let j=0;j<=5;j++){
  const t=j/5,y=h-length*t,wave=phase+t*8,thick=T.MathUtils.smoothstep(1.575-y,0,.075)
  let k=0
  while(k<rows&&face[k*N*3+1]<y)k++
  const w=face[(k*N+N/4)*3],z=face[(k*N+N/4)*3+2],a=b-.1*t+.05*sin(wave)*t
  const out=.0035+.0022*cos(wave)*t+(.009+.008*((i*.618)%1))*thick
  points.push([s*(w+out)*cos(a),y,z-(w+.5*out)*1.1*sin(a)])
 }
 const light=T.MathUtils.smoothstep(1.6-h+.03*(rnd()-.5),0,.06)
 strand((rnd()<light?[hair,0xdacbb7,0xf5ebda,0xcac0b2]:[0xb3a99f,0x847970,0xded5c6])[i%(3)],.0022+.0012*rnd(),points)
}
const blessing=mergeGeometries(parts.get('blessing'))
parts.delete('blessing')
for(const [name,geos] of parts){
 const mesh=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({vertexColors:true,roughness:.87}))
 if(name==='hand-1'){
  for(const key of ['position','normal'])mesh.geometry.morphAttributes[key]=[blessing.attributes[key]]
  mesh.updateMorphTargets()
  mesh.morphTargetDictionary={blessing:0}
 }
 mesh.name=name;root.add(mesh)
}
const glb=await new GLTFExporter().parseAsync(root,{binary:true})
// Hair keeps every strand and only the head loses triangles. The mouth stays
// dense, because articulation.js opens it vertex by vertex.
const mouth=(x,y,z)=>Math.abs(x)<.055&&y>1.46&&y<1.565&&z>.26
writeFileSync('kubinek.glb',await compress(glb,{
 hair:{bits:18},
 head:{bits:19,error:.00006,locked:mouth,fine:true}
}))
