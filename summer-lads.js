// The four lads in their feast day costumes. Each has his own height, build,
// hair, waistcoat, trousers and footwear on the shared model.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {hands} from './summer-hands.js'

const {sin,cos,PI,abs,min,max,atan2,hypot}=Math
const {smoothstep,lerp,clamp}=T.MathUtils
const V=T.Vector3
const skin=0xe6b294,gold=0xd2a545,brass=0xc79a45
// size scales the whole man, head only his head. boots reach up to `top`.
const costumes={
 Tonda:{hair:0x3a2416,trousers:0xa9782f,size:[1.02,1.035,1.03],head:[.95,1.04,.99],style:'waves',
  vest:{color:0xb3201d,hem:-.1,trims:[[0,.007,0x7c1413]],buttons:11},
  feet:'boots',hat:'wide'},
 'Matěj':{hair:0xd6b374,trousers:0x1d1c20,size:[1.15,.905,1.14],head:[1.07,.97,1.02],style:'short',
  vest:{color:0x17171b,hem:.03,trims:[[0,.008,0xb3262a],[.008,.02,0x2c5a3c],[.02,.027,0xc9483c]],buttons:0},
  feet:'laced',hat:'round'},
 Vojta:{hair:0x1b1512,trousers:0x27344f,size:[.99,.965,1],head:[1,1,1],style:'parted',
  vest:{color:0xa51c1e,hem:-.045,trims:[[0,.007,0x1f4a31],[.007,.011,0xe6dcc4]],buttons:7,metal:0xd6d3ca},
  feet:'buckled',hat:'tall'},
 Jirka:{hair:0x9a4f22,trousers:0xb59d70,size:[.93,.86,.95],head:[.99,1.02,1],style:'tousled',
  vest:{color:0xbd2420,hem:-.02,trims:[[0,.007,0x27508a],[.011,.026,gold]],buttons:5},
  feet:'bare',hat:'loose'}
}
export const costume=name=>{
 const {hair,trousers,size}=costumes[name]
 return {hair,trousers,size,vest:false,shaven:true}
}
// How much higher or lower than the ordinary man his eyes are.
export const taller=name=>1.62*(costumes[name].size[1]-.96)

// Coloured pieces that end up in one mesh.
export function pieces(){
 const list=[],tone=new T.Color()
 function put(g,color){
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  g.deleteAttribute('uv')
  if(!g.attributes.color){
   const c=new Float32Array(g.attributes.position.count*3)
   tone.setHex(color)
   for(let i=0;i<c.length;i+=3)tone.toArray(c,i)
   g.setAttribute('color',new T.BufferAttribute(c,3))
  }
  list.push(g)
  return g
 }
 const ball=(color,x,y,z,a,b=a,c=a,n=8)=>put(new T.SphereGeometry(1,n,max(4,n*.7|0)).scale(a,b,c).translate(x,y,z),color)
 const cord=(color,r,points,n=12)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,5),color)
 // A grid of points, at(u,t) from 0 to 1.
 function sheet(color,n,m,at){
  const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.setXYZ(j*(n+1)+i,...at(i/n,j/m))
  g.computeVertexNormals()
  return put(g,color)
 }
 // Rings from the top down, or up for a hat: height, half width, half depth, x and z.
 const loft=(color,rows,n=24)=>sheet(color,n,rows.length-1,(u,t)=>{
  const [y,w,d=w,x=0,z=0]=rows[Math.round(t*(rows.length-1))],a=(rows[0][0]>rows.at(-1)[0]?2:-2)*PI*u
  return [x+w*sin(a),y,z+d*cos(a)]
 })
 const ribbon=(color,points,width,side=[1,0,0])=>{
  const c=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  return sheet(color,1,12,(u,t)=>{
   const p=c.getPoint(t),w=width*(u-.5)
   return [p.x+side[0]*w,p.y+side[1]*w,p.z+side[2]*w]
  })
 }
 function flower(color,x,y,z,r,heart=0xe9c04c){
  for(let i=0;i<5;i++){
   const a=2*PI*i/5+x*40
   ball(color,x+r*.62*cos(a),y+r*.62*sin(a),z,r*.52,r*.52,r*.36,6)
  }
  ball(heart,x,y,z+r*.22,r*.34,r*.34,r*.3,6)
 }
 // A twig of rosemary from a to b.
 function sprig(a,b,leaf=.02){
  const from=new V(...a),to=new V(...b),way=to.clone().sub(from),up=new V(0,1,0),out=new V(),q=new T.Quaternion()
  cord(0x55683a,.0016,[a,b],3)
  for(let i=0;i<22;i++){
   const t=.12+.88*i/22,ang=i*2.4
   out.copy(way).normalize().multiplyScalar(1.1).add(new V(cos(ang),.2,sin(ang))).normalize()
   const g=new T.ConeGeometry(.0028,leaf*(1.15-.4*t),4).translate(0,leaf*.5,0)
   g.applyQuaternion(q.setFromUnitVectors(up,out))
   const p=from.clone().addScaledVector(way,t)
   put(g.translate(p.x,p.y,p.z),i%3?0x4d7038:0x6b8a4a)
  }
 }
 function build(parent,name,shadow=true){
  const m=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}))
  m.name=name;m.castShadow=shadow;m.receiveShadow=true
  parent.add(m)
  return m
 }
 return {put,ball,cord,sheet,loft,ribbon,flower,sprig,build,list}
}

// The waistcoat hangs on the chest, open in front: height, width, depth and
// the angle where its edge runs.
const cutOf=hem=>[[hem,hem<-.05?.224:.211,hem<-.05?.166:.153,.3],[.067,.224,.16,.29],[.162,.206,.155,.28],[.29,.211,.171,.27],[.37,.218,.174,.27],[.447,.2,.154,.47],[.498,.18,.115,.6],[.534,.106,.087,.64]]
function waistcoat(k,{color,hem,trims,buttons,metal=brass}){
 const rows=cutOf(hem)
 const row=t=>{
  const f=t*(rows.length-1),i=min(rows.length-2,f|0)
  return rows[i].map((v,j)=>lerp(v,rows[i+1][j],f-i))
 }
 const at=(a,t,lift=0)=>{const [y,w,d]=row(t);return [(w+lift)*sin(a),y,(d+lift)*cos(a)]}
 k.sheet(color,72,28,(u,t)=>{const o=row(t)[3];return at(o+(2*PI-2*o)*(1-u),t)})
 // Lining, so the edge has some thickness.
 k.sheet(0xe2d3b4,48,14,(u,t)=>{const o=row(t)[3]+.02;return at(o+(2*PI-2*o)*u,t,-.006)})
 for(const [from,to,c] of trims){
  for(const s of [-1,1])k.sheet(c,2,40,(u,t)=>{
   const r=row(t)
   return at(s*(r[3]+lerp(from,to,s>0?1-u:u)/r[2]),t,.0025)
  })
  k.sheet(c,72,2,(u,t)=>{
   const o=rows[0][3],a=o+(2*PI-2*o)*(1-u);return at(a,(lerp(from,to,t)+.001)/(rows[1][0]-hem)/(rows.length-1),.003)
  })
 }
 const edge=trims.at(-1)[1]
 for(let i=0;i<buttons;i++)for(const s of [-1,1]){
  const t=lerp(.05,.66,i/(buttons-1)),r=row(t)
  k.ball(metal,...at(s*(r[3]+(edge+.013)/r[2]),t,.004),.0082,.0082,.005,8)
 }
 return {at,row}
}

// Hats replace the cap, so scenes that bare the heads need not know them.
function hat(kind){
 const k=pieces(),wide=kind==='wide',felt=0x17161a
 const [w,d,curl,h,band]={wide:[.168,.19,.024,.105,0x9c2326],round:[.132,.156,.034,.1,0xe8e0cd],tall:[.15,.174,.02,.114,0x27508a],loose:[.138,.162,.03,.096,0xb3262a]}[kind]
 // From the outer rim to the crown, over the head at .2.
 const rows=[[.205+curl,w,d],[.202+curl*.35,w*.95,d*.95],[.203,w*.83,d*.86],[.206,.1,.134],[.23,.099,.133],
  [.206+h*.75,.092,.124],[.206+h*.96,.078,.106],[.206+h,.055,.076],[.208+h*(wide?.93:1.02),.001,.001]]
 k.loft(felt,rows,40)
 k.loft(0x0e0d10,[[.203+curl,w,d],[.198+curl*.35,w*.95,d*.95],[.199,.09,.12]],40)
 k.loft(band,[[.209,.103,.137],[.232,.102,.136]],40)
 const rim=(a,y,out=0)=>[(.1+out)*sin(a),y,(.134+out)*cos(a)]
 if(wide){
  k.loft(0x2f6a43,[[.217,.1035,.1375],[.224,.103,.137]],40)
  const petals=[0xf2ece2,0xe48f9f,0xb51f2a,0xf2ece2,0xc92b36,0xeba5b0,0xf2ece2,0xb51f2a,0xe48f9f]
  petals.forEach((c,i)=>{
   const a=(i-4)*.2
   k.flower(c,...rim(a,.236+.012*(i%2),.012),.0175)
   if(i%2)k.flower(petals[(i+4)%9],...rim(a+.08,.262,.006),.013)
  })
  for(const [a,x] of [[-.75,-.085],[.05,.012],[.8,.09]]){
   const [px,py,pz]=rim(a,.25,.004),b=[px+x,py+.125-.3*abs(x),pz-.01]
   k.sprig([px,py,pz],b)
   const q=[lerp(px,b[0],.7),lerp(py,b[1],.7),lerp(pz,b[2],.7)+.006]
   for(const s of [-1,1]){
    k.ball(0xc4202b,q[0]+s*.011,q[1]+.003,q[2],.011,.006,.004,6)
    k.ribbon(0xc4202b,[q,[q[0]+s*.008,q[1]-.02,q[2]+.004],[q[0]+s*.013,q[1]-.038,q[2]]],.006)
   }
  }
 }else if(kind==='tall'){
  // A cock's tail feathers and rosemary on one side, ribbons down the back.
  k.loft(0xe6dcc4,[[.222,.1035,.1375],[.218,.1035,.1375]],40)
  const [x,y,z]=rim(1.05,.225,.006)
  for(let i=0;i<4;i++)k.ribbon([0x1d3a30,0x23324a,0x1a2420,0x2f5a3a][i],[[x,y,z],[x+.012,y+.085,z-.03-.012*i],[x+.016-.006*i,y+.135+.006*i,z-.085-.02*i],[x+.01-.01*i,y+.12-.012*i,z-.14-.016*i]],.015,[0,.5,.86])
  k.sprig([x,y,z],[x+.03,y+.09,z+.02])
  k.flower(0xc92b36,x+.004,y+.004,z+.012,.018);k.flower(0xf2ece2,x-.026,y+.002,z+.026,.014)
  for(const s of [-1,1])k.ribbon(s>0?0x27508a:0xe6dcc4,[[s*.014,.222,-.139],[s*.022,.212,-.166],[s*.024,.13,-.186],[s*.03,.035,-.176]],.022)
 }else if(kind==='loose'){
  // Field flowers all the way round and a bow at the side.
  for(let i=0;i<13;i++)k.flower([0xc92b36,0x4a76bd,0xf2ece2,0xf0cf45][i%4],...rim(2*PI*i/13,.25,.004),.018,i%4===3?0x6a4a24:0xe9c04c)
  const [x,y,z]=rim(-1.1,.25,.016)
  for(const s of [-1,1]){
   k.ball(0xf2ece2,x-.006,y+.004,z+s*.017,.007,.011,.018,8)
   k.ribbon(0xf2ece2,[[x-.006,y,z],[x-.03,y-.03,z+s*.014],[x-.03,y-.1,z+s*.02]],.014,[0,0,1])
  }
 }else{
  for(let i=0;i<26;i++){const a=2*PI*i/26;k.ball([0xb3262a,0x2f6a43,0x2c4d86][i%3],...rim(a,.221,.004),.0055,.0055,.004,6)}
  ;[0xf0cf45,0xe07f98,0xf2ece2,0x5b86c4,0xc92b36,0xf0cf45,0xf2ece2].forEach((c,i)=>k.flower(c,...rim((i-3)*.17,.25+.016*(i%2),.008),.0145))
 }
 const g=mergeGeometries(k.list)
 // The youngest got a hat a size too big, which leaves room for his hair.
 return kind==='loose'?g.scale(1.1,1,1.08):g
}

// Shoes stand in the ankle joint, whose height is .17.
function footwear(kind,s,k){
 const h=.17
 if(kind==='bare'){
  k.loft(skin,[[.265,.04,.043],[.2,.036,.041],[.13,.034,.042],[.085,.037,.05,0,.004],[.05,.038,.052,0,.002],[.012,.034,.046,0,.004],[.002,.02,.03,0,.004]].map(([y,...r])=>[y-h,...r]),20)
  // From the ankle to the toes.
  const rows=[[-.03,.034,.055],[.02,.036,.088],[.06,.041,.07],[.1,.046,.05],[.135,.046,.035],[.152,.04,.025]]
  k.sheet(skin,20,rows.length-1,(u,t)=>{
   const [z,w,top]=rows[Math.round(t*(rows.length-1))],a=2*PI*u
   return [w*sin(a)-s*.004*z/.15,max(.003,top/2+top/2*cos(a))-h,z]
  })
  for(let i=0;i<5;i++)k.ball(skin,-s*(.031-.0165*i),.014-h,.166-.004*i*i*.6-.004*i,.0125-.0013*i,.0115-.001*i,.017-.0015*i,10)
  return
 }
 // Low shoes with a stocking above them.
 // The round ankle turns inside it when the shin leans.
 k.ball(0xe9e2d2,0,0,0,.043,.046,.047,16)
 k.loft(0xe9e2d2,[[.17,.043,.047],[.12,.041,.05],[.09,.042,.055]].map(([y,...r])=>[y-h,...r]),20)
 k.loft(0x211a17,[[.112,.05,.06,0,0],[.106,.056,.075,0,.012],[.09,.064,.115,0,.045],[.06,.071,.142,0,.058],[.022,.074,.147,0,.06]].map(([y,...r])=>[y-h,...r]),28)
 k.loft(0x120f0e,[[.024,.077,.151,0,.06],[.002,.077,.151,0,.06],[.001,.001,.001,0,.06]].map(([y,...r])=>[y-h,...r]),28)
 k.sheet(0x211a17,4,4,(u,t)=>[.05*(u-.5),.105-.02*t+.018*(1-t)-h,.07+.045*t])
 k.cord(0xc9c4b6,.003,[[-.022,.1,.108],[.022,.1,.108],[.022,.085,.126],[-.022,.085,.126],[-.022,.1,.108]].map(([x,y,z])=>[x,y-h+.006,z]),20)
}
// Below the knee the shared trousers turn into a boot leg or a stocking.
const calves={
 boots:{top:.45,color:0x1c1715,r:[[.19,.081],[.26,.081],[.31,.075],[.38,.084],[.45,.089]]},
 buckled:{top:.475,color:0xe9e2d2,r:[[.19,.045],[.27,.052],[.36,.063],[.43,.06],[.475,.062]]}
}
function trousers(root,{trousers:wool,feet}){
 const calf=calves[feet],upper=new T.Color(wool),lower=new T.Color(calf?.color)
 const radius=y=>{
  const r=calf.r,i=clamp(r.findIndex(([h])=>h>=y),1,r.length-1),j=y>r.at(-1)[0]?r.length-1:i
  return lerp(r[j-1][1],r[j][1],clamp((y-r[j-1][0])/(r[j][0]-r[j-1][0]),0,1))
 }
 for(const s of [-1,1])for(const name of ['leg','lap']){
  const mesh=root.getObjectByName(name+s)
  const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position,o=mesh.position
  mesh.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
  const lap=name==='lap',floor=lap?.76-seat/root.scale.y:0
  const height=i=>p.getY(i)+(lap?0:o.y+.91)-floor
  const colors=new Float32Array(p.count*3)
  let below=()=>false
  if(calf){
   // The two rings next to the edge move onto it to keep it sharp.
   const ring=i=>lap?i/33|0:Math.round(height(i)*2000)
   const levels=new Map()
   for(let i=0;i<p.count;i++)if(!lap||(i/33|0)>5)levels.set(ring(i),height(i))
   const over=[...levels].filter(([,y])=>y>=calf.top).sort((a,b)=>a[1]-b[1])[0]?.[0]
   const under=[...levels].filter(([,y])=>y<calf.top).sort((a,b)=>b[1]-a[1])
   const low=new Set(under.map(([r])=>r)),edge=under[0]?.[0]
   const rings=Array.from({length:p.count},(_,i)=>ring(i))
   below=i=>low.has(rings[i])
   for(let i=0;i<p.count;i++){
    const r=rings[i]
    if(r===over)p.setY(i,p.getY(i)+calf.top+.002-height(i))
    if(!below(i))continue
    if(r===edge)p.setY(i,p.getY(i)+calf.top-.002-height(i))
    const x=lap?s*.177:s*.023-o.x,z=lap?.392+.035*s:s*.035-o.z
    const dx=p.getX(i)-x,dz=p.getZ(i)-z,k=radius(height(i))/(hypot(dx,dz)||1)
    p.setX(i,x+dx*k);p.setZ(i,z+dz*k*1.06)
   }
  }
  for(let i=0;i<p.count;i++)(below(i)?lower:upper).toArray(colors,3*i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.computeVertexNormals()
 }
 // The seat of the trousers, with a dark belt above it.
 const waist=root.getObjectByName('waist'),g=waist.geometry=waist.geometry.clone(),n=g.attributes.position.count
 const c=new Float32Array(n*3),belt=new T.Color(0x2a211b)
 for(let i=0;i<n;i++)(g.attributes.position.getY(i)+waist.position.y<.97?upper:belt).toArray(c,3*i)
 g.setAttribute('color',new T.BufferAttribute(c,3))
}
let seat=.47

// Hair in head coordinates, the middle of the skull is at .13.
export function comb(root,style,tone){
 const hair=root.getObjectByName('hair'),head=hair.parent
 hair.updateMatrix()
 const back=hair.matrix.clone().invert(),g=hair.geometry=hair.geometry.clone(),p=g.attributes.position
 const v=new V(),out=new V(),points=[],edge=new Float32Array(72).fill(9)
 const slot=a=>min(71,(a+PI)/(2*PI)*72|0)
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(hair.matrix)
  points.push(v.clone())
  const n=slot(atan2(v.x,v.z));edge[n]=min(edge[n],v.y)
 }
 const base=new T.Color(tone),c=new Float32Array(p.count*3),shade=new T.Color()
 points.forEach((q,i)=>{
  const a=atan2(q.x,q.z),rise=smoothstep(q.y-edge[slot(a)],.001,.03),top=smoothstep(q.y,.17,.25),front=smoothstep(q.z,0,.09)
  out.set(q.x,(q.y-.13)*.85,q.z+.01).normalize()
  let lift=.004,light=1
  if(style==='waves'){
   const w=sin(95*q.y+4*sin(3*a)+a*2)
   lift=(.009+.0045*w)*(1-.45*top);light=.86+.2*w
  }else if(style==='parted'){
   // Combed over from the parting on his left.
   const cut=Math.exp(-(((q.x-.036)/.0045)**2))*smoothstep(q.y,.2,.215)*smoothstep(q.z,-.05,-.01)
   const strand=sin(170*q.z+22*q.x)
   lift=.004+.007*top*smoothstep(.036-q.x,-.004,.03)+.003*top*front-.011*cut+.0009*strand
   light=.95+.16*strand-.3*cut
  }else if(style==='tousled'){lift=.008+.004*sin(40*q.x+9)*sin(37*q.z)*top;light=.8}
  else if(style==='short'){const w=sin(210*q.x+60*q.z)*sin(170*q.z-40*q.x);lift=.0015+.004*top+.0007*w;light=.86+.1*w}
  v.copy(q).addScaledVector(out,lift*rise).applyMatrix4(back)
  p.setXYZ(i,v.x,v.y,v.z)
  shade.copy(base).multiplyScalar(light).toArray(c,3*i)
 })
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 hair.material=new T.MeshStandardMaterial({vertexColors:true,roughness:style==='parted'?.55:.95})
 const k=pieces()
 let seed=77
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const strands=(count,at)=>{for(let i=0;i<count;i++){const s=at(i);if(s)k.put(lock(...s),shade.copy(base).multiplyScalar(.75+.55*rand()).getHex())}}
 // A flat lock that narrows to its tip.
 function lock(points,r){
  const curve=new T.CatmullRomCurve3(points),g=new T.TubeGeometry(curve,6,r,5),q=g.attributes.position
  for(let j=0;j<=6;j++){
   const m=curve.getPointAt(j/6),f=(.55+.45*smoothstep(j,0,2))*(1-(j/6)**2.4)
   for(let i=j*6;i<j*6+6;i++)q.setXYZ(i,...v.fromBufferAttribute(q,i).sub(m).multiplyScalar(f).add(m))
  }
  g.computeVertexNormals()
  return g
 }
 if(style==='tousled')strands(230,i=>{
  const y=1-.86*(i+.5)/230,a=i*2.39996,r=Math.sqrt(1-y*y),n=new V(r*sin(a),y,r*cos(a))
  const q=new V(.093*n.x,.148+.137*n.y,(n.z>0?.119:.128)*n.z)
  if(q.y<edge[slot(atan2(q.x,q.z))]+.012)return
  // Out from the crown and down, over the forehead too.
  const fall=new V(n.x*.8+.5*(rand()-.5),-.5-.4*rand(),n.z*.8+.5*(rand()-.5)).multiplyScalar(.034)
  return [[q,q.clone().addScaledVector(n,.016).addScaledVector(fall,.4),q.clone().addScaledVector(n,.012+.008*rand()).add(fall)],.0085+.003*rand()]
 })
 if(style==='waves')for(const s of [-1,1])strands(34,i=>{
  const f=i/33,q=new V(s*(.088-.003*f),.132-.055*f,.026+.007*(i%3))
  return [[q,q.clone().add(new V(s*.004,-.008,.004)),q.clone().add(new V(s*.001,-.019,.002))],.0036]
 })
 // Clipped close at the sides, a little longer on top and brushed forward.
 if(style==='short')strands(330,i=>{
  const y=1-.5*(i+.5)/330,a=i*2.39996,r=Math.sqrt(1-y*y),n=new V(r*sin(a),y,r*cos(a))
  const q=new V(.094*n.x,.146+.138*n.y,(n.z>0?.12:.129)*n.z)
  if(q.y<edge[slot(atan2(q.x,q.z))]+.01)return
  const top=smoothstep(n.y,.5,.8),run=new V(.35+.5*(rand()-.5),0,.9).multiplyScalar(top).add(new V(0,-1+.7*top,0))
  run.addScaledVector(n,-run.dot(n)).normalize().multiplyScalar(lerp(.02,.026,top)*(.8+.4*rand()))
  const up=lerp(.0004,.006,top)
  return [[q,q.clone().addScaledVector(run,.5).addScaledVector(n,up),q.clone().add(run).addScaledVector(n,up*.8)],.0028+.0024*top]
 })
 if(k.list.length)k.build(head,'locks')
}

function face(root,name,tone){
 const mesh=root.getObjectByName('head'),head=mesh.parent
 mesh.updateMatrix()
 const {position:p,color:c}=mesh.geometry.attributes,v=new V(),brow=new T.Color(tone).multiplyScalar(.55)
 const spots=[]
 let seed=11
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 if(name==='Jirka')for(let i=0;i<46;i++)spots.push([.075*(rand()*2-1),.085+.035*rand()])
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix)
  if(v.z<.05)continue
  if(i>=mesh.userData.skinVertices){
   if(v.y>.143&&c.getX(i)<.2)c.setXYZ(i,brow.r,brow.g,brow.b)
  }else if(spots.some(([x,y])=>hypot(v.x-x,v.y-y)<.0017))c.setXYZ(i,c.getX(i)*.72,c.getY(i)*.55,c.getZ(i)*.48)
 }
 if(name!=='Vojta')return
 const k=pieces()
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const f=i/8
  k.cord(i%2?tone:0x2b211b,.0021,[[s*(.003+.012*f),.0815+.003*(1-f),.1375-.002*f],[s*(.016+.012*f),.079-.001*f,.133-.004*f],[s*(.031+.004*f),.0735+.004*f,.119-.002*f]],6)
 }
 k.build(head,'moustache',false)
}

export const brows=(root,tone)=>face(root,'',tone)

export function dress(root,name,bench){
 seat=bench
 const look=costumes[name],part=n=>root.getObjectByName(n)
 const body=part('shirt').parent,head=part('head').parent,cap=part('cap')
 head.scale.set(...look.head)
 trousers(root,look)
 comb(root,look.style,look.hair)
 face(root,name,look.hair)
 cap.updateMatrix()
 cap.geometry=hat(look.hat).applyMatrix4(cap.matrix.clone().invert())
 cap.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide})
 for(const s of [-1,1]){
  const boot=part('boot'+s)
  if(look.feet==='boots'){
   const g=boot.geometry=boot.geometry.clone(),c=g.attributes.color
   const dark=new T.Color(0x1c1715),n=c.count,a=new Float32Array(n*3)
   for(let i=0;i<n;i++)dark.toArray(a,3*i)
   g.setAttribute('color',new T.BufferAttribute(a,3))
   boot.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.5})
  }else if(look.feet!=='laced'){
   boot.visible=false
   const k=pieces()
   footwear(look.feet,s,k)
   k.build(boot.parent,'shoe'+s)
  }
 }
 const k=pieces(),{at,row}=waistcoat(k,look.vest)
 const chest=(x,y,lift=.004)=>{
  let lo=0,hi=1
  for(let i=0;i<14;i++){const t=(lo+hi)/2;if(row(t)[0]<y)lo=t;else hi=t}
  const r=row(lo),a=Math.asin(clamp(x/r[1],-1,1))
  return at(a,lo,lift)
 }
 // A scarf goes around the neckband alone.
 part('collar').visible=name==='Jirka'
 const neck=(color,y,w,h)=>k.loft(color,[[y+h,w*.93,w*.95],[y+h/2,w,w*1.02],[y,w*1.02,w*1.04]],28)
 if(name==='Tonda'){
  // Black scarf with long ends, rosette with rosemary and two ribbons.
  neck(0x141316,.535,.09,.035)
  k.ball(0x141316,0,.535,.108,.021,.019,.016,10)
  k.ribbon(0x141316,[[-.004,.53,.118],[-.012,.47,.158],[-.02,.4,.176],[-.022,.31,.174]],.042)
  k.ribbon(0x1d1b20,[[.008,.53,.12],[.012,.47,.161],[.012,.4,.179],[.016,.27,.176]],.046)
  const [x,y,z]=chest(.125,.37)
  k.ribbon(0xf1ece2,[[x+.006,y,z+.012],[x+.016,y-.12,z+.026],[x+.03,y-.27,z+.012]],.026)
  k.ribbon(0x9c2a72,[[x-.008,y,z+.014],[x-.012,y-.1,z+.03],[x-.004,y-.22,z+.018]],.022)
  k.sprig([x,y,z+.01],[x-.014,y+.1,z+.004]);k.sprig([x,y,z+.01],[x+.03,y+.085,z-.004])
  for(const [dx,dy,c] of [[0,.012,0xe48f9f],[-.02,.002,0xf2ece2],[.02,.004,0xb51f2a],[-.008,-.018,0xeba5b0],[.013,-.016,0xf2ece2],[0,.034,0xf2ece2]])k.flower(c,x+dx,y+dy,z+.018-abs(dx)*.3,.0125)
 }else if(name==='Matěj'){
  // Red and flowered collar, embroidered blossoms, a twig with a ribbon.
  neck(0xb3262a,.547,.0905,.028)
  for(let i=0;i<20;i++){const a=2*PI*i/20;k.ball([0xf2ece2,0xf0cf45,0x3b7a4c][i%3],.0925*sin(a),.561,.0945*cos(a),.0048,.0048,.003,6)}
  for(const s of [-1,1]){
   for(const [x,y,c] of [[.105,.4,0xd9664a],[.098,.375,0xe39a3c],[.09,.03,0xc92b36],[.105,.012,0xe39a3c]])k.flower(c,...chest(s*x,y),.0115)
   for(let i=0;i<9;i++)k.ball(i%2?0xe39a3c:0xc9483c,...chest(s*.083,.07+.032*i),.0032,.007,.002,6)
  }
  const [x,y,z]=chest(.135,.36)
  k.sprig([x,y,z+.004],[x+.018,y+.11,z+.002],.03);k.sprig([x,y,z+.004],[x-.02,y+.085,z+.008],.03)
  k.ribbon(0xeef0f4,[[x,y+.004,z+.012],[x+.012,y-.12,z+.02],[x+.02,y-.3,z+.012]],.028)
  for(let i=0;i<11;i++)k.ball(i%2?0x3b62a8:0xc92b36,x+.002+.0018*i,y-.018-.026*i,z+.0165+.003*sin(i*.3),.005,.005,.002,6)
  for(const s of [-1,1])k.ball(0xeef0f4,x+s*.018,y+.004,z+.012,.018,.01,.006,8)
  // Straw coloured belt with a rolled, embroidered kerchief under it.
  const b=pieces()
  b.loft(0xc9a566,[[1.022,.199,.147],[1.0,.206,.154],[.976,.207,.153]],40)
  for(const y of [.984,1.012])b.loft(0x8a6a35,[[y+.0025,.2075,.1555],[y-.0025,.2075,.1555]],40)
  const roll=a=>[.205*sin(a),.935-.012*cos(a),.147*cos(a)+.012]
  b.cord(0xf0ebdf,.03,Array.from({length:9},(_,i)=>roll((i-4)*.3)),28)
  for(let i=0;i<34;i++){const a=(i-16.5)*.066,[x,y,z]=roll(a);b.ball(0x1b1a1e,x+.028*sin(a),y+.014*sin(i*2.1),z+.0275*cos(a),.0036+.002*(i%3),.0036,.0025,5)}
  b.build(part('waist').parent,'belt')
 }else if(name==='Vojta'){
  neck(0x2b4f8c,.54,.09,.03)
  k.ball(0x2b4f8c,0,.538,.107,.015,.014,.012,10)
  for(const s of [-1,1])k.ribbon(s>0?0x2b4f8c:0x345b9c,[[s*.006,.536,.115],[s*.02,.5,.143],[s*.032,.462,.16]],.024)
  const [x,y,z]=chest(.125,.37)
  k.sprig([x,y-.03,z+.004],[x+.01,y+.06,z+.004]);k.flower(0xc92b36,x,y-.02,z+.012,.016)
 }else{
  // Red lace tied into a bow at the collar.
  for(const s of [-1,1]){
   k.cord(0xc4202b,.0032,[[0,.53,.118],[s*.026,.546,.122],[s*.036,.533,.12],[s*.022,.523,.124],[0,.53,.118]],16)
   k.cord(0xc4202b,.0028,[[0,.53,.118],[s*.012,.5,.146],[s*.02,.455,.166]],8)
  }
  const b=pieces()
  for(const s of [-1,1])b.cord(0x2b4f8c,.0045,[[s*.1,.965,.125],[s*.115,.9,.139],[s*.105,.85,.142],[s*.094,.9,.143],[s*.09,.965,.13]],20)
  b.build(part('waist').parent,'cords',false)
 }
 k.build(body,'waistcoat')
 return hands(root,skin)
}
