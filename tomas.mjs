import {ear} from './ear.mjs'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {compress} from './compress.mjs'

const {sin,cos,PI,sqrt,exp}=Math,V=T.Vector3
let seed=1847,section='shirt'
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const skin=0xe9b59b,linen=0xefe1c4,leather=0x603720,edge=0x975a31,iron=0xb88b4d
const wool=0x443b34,cap=0x443e35,hair=0x39251c,boot=0x3c271d
const parts=new Map()
function put(g,c){
 g.deleteAttribute('uv')
 const tone=new T.Color(c),colors=[]
 for(let i=0;i<g.attributes.position.count;i++){
  const k=.95+rand()*.1
  colors.push(tone.r*k,tone.g*k,tone.b*k)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(!parts.has(section))parts.set(section,[])
 parts.get(section).push(g)
}
function oval(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 put(new T.SphereGeometry(1,18,12).scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),c)
}
function line(c,r,points,n=12){
 put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,7),c)
}
function grid(c,n,m,point,wrap=false){
 const positions=[],indices=[],stride=wrap?n:n+1
 for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
  positions.push(...point(i/n,j/m))
  const a=j*stride+i,b=j*stride+(i+1)%stride
  if(j&&i<n)indices.push(a-stride,b-stride,a,b-stride,b,a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices);g.computeVertexNormals();put(g,c)
}
// Cross-sections in metres, interpolated from the hem upwards.
function shape(c,rows,wrinkle=0){
 const path=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new V(y,w,d)) ,false,'catmullrom',.36)
 const centers=new T.CatmullRomCurve3(rows.map(([y,,,x=0,z=0])=>new V(x,y,z)),false,'catmullrom',.36)
 const at=(a,t)=>{
  const {x:y,y:w,z:d}=path.getPoint(t),p=centers.getPoint(t)
  const k=1+wrinkle*(.32*sin(a*7+t*4)+.24*cos(12*a-3*t)+.43*sin(27*t+4*sin(3*a+t))*(.6+.4*cos(a*3+12*t)))
  return [p.x+w*k*sin(a),y,p.z+d*k*cos(a)]
 }
 grid(c,48,rows.length*4,(u,t)=>at(u*PI*2,t),true)
 return at
}
const shirt=shape(linen,[
 [.957,.167,.112],[1.016,.181,.126],[1.042,.206,.143],[1.082,.202,.137],
 [1.16,.19,.134],[1.25,.211,.144],[1.35,.245,.152],[1.418,.236,.132],
 [1.468,.211,.106],[1.494,.147,.086],[1.511,.086,.079]
],.041)
shape(skin,[[1.46,.103,.085],[1.519,.063,.068,0,-.013],[1.598,.055,.062,0,-.012],[1.643,.058,.065]])
shape(linen,[[1.465,.118,.098],[1.5,.095,.089],[1.54,.088,.081]])
for(const s of [-1,1]){
 // Folded collar points.
 grid(0xfaf0da,18,18,(u,t)=>{
  const v=s>0?u:1-u
  return [s*(.026+.059*v+t*(.054-.022*v)),1.521-.028*v-t*(.104-.079*v),.085-.049*v+t*(.061+.004*v)+.009*sin(PI*v)]
 })
 line(0xd2bc98,.0016,[[s*.026,1.521,.085],[s*.053,1.476,.127],[s*.08,1.417,.146],[s*.117,1.468,.101]])
}
for(let i=0;i<4;i++){
 const [x,y,z]=shirt(0,.54+i*.092)
 oval(0xa98252,x,y,z+.003,.007,.007,.003)
}
for(const s of [-1,1]){
 section='sleeve'+s
 shape(linen,[[1.115,.071,.071,.296*s,.014],[1.158,.085,.081,.294*s,.008],[1.22,.082,.085,.288*s],
 [1.31,.092,.098,.268*s],[1.407,.091,.092,.242*s],[1.458,.062,.066,.22*s],[1.476,.005,.01,.202*s]],.071)
 for(let i=0;i<2;i++){
  const y=1.114+i*.038
  shape(i?0xe5d1b0:linen,[[y,.068,.066,s*.299,.012],[y+.008,.088,.085,s*.298,.012],[y+.035,.09,.087,s*.295,.01],[y+.047,.08,.08,s*.294,.009]],.046)
 }
 section='forearm'+s
 shape(skin,[[.824,.036,.035,s*.313,.079],[.886,.039,.042,s*.319,.061],[.952,.05,.055,s*.32,.043],[1.044,.066,.068,s*.311,.025],[1.096,.065,.063,s*.303,.012],[1.16,.059,.058,s*.293,.011]])
 section='hand'+s
 shape(skin,[[.732,.023,.039,s*.306,.095],[.76,.033,.05,s*.31,.094],[.798,.031,.047,s*.313,.087],[.855,.035,.038,s*.316,.068]])
 for(let j=0;j<4;j++){
  const z=.128-j*.022,h=[.087,.094,.086,.069][j]
  line(skin,.0116-j*.0006,[[s*.31,.762,z],[s*.311,.735,z],[s*.306,.746-h*.61,z+.002],[s*.288,.746-h,z-.004]])
  oval(skin,s*.288,.746-h,z-.004,.011,.011,.01)
  oval(skin,s*.327,.752,z,.01,.014,.011)
 }
 line(skin,.016,[[s*.308,.808,.105],[s*.291,.782,.13],[s*.28,.743,.144],[s*.272,.724,.139]])
 oval(skin,s*.272,.724,.139,.016,.015,.016)
 section='leg'+s
 const x=s*.133,z=s*.035
 shape(wool,[[.19,.079,.084,x,z],[.238,.09,.091,x,z],[.276,.082,.082,x,z],[.39,.085,.089,x,z],
 [.494,.092,.099,x,z+.017],[.55,.091,.098,x,z+.014],[.674,.107,.116,s*.12,z*.7],
 [.804,.118,.124,s*.108,z*.31],[.92,.109,.117,s*.093],[.98,.088,.109,s*.087]],.058)
 section='boot'+s
 shape(boot,[[.044,.068,.096,x,z],[.107,.071,.097,x,z],[.16,.065,.077,x,z],[.212,.074,.079,x,z],[.254,.075,.08,x,z]],.032)
 shape(boot,[[.021,.078,.151,x,z+.061],[.055,.078,.151,x,z+.061],[.091,.074,.137,x,z+.054],[.113,.069,.112,x,z+.031],[.152,.06,.073,x,z],[.162,.014,.018,x,z]])
 shape(0x261d17,[[0,.001,.001,x,z+.061],[.003,.081,.156,x,z+.061],[.026,.082,.157,x,z+.061],[.032,.078,.152,x,z+.061]])
 for(let j=0;j<5;j++){
  const y=.115+.015*j,d=z+[.143,.12,.101,.085,.08][j]
  line(0x805536,.003,[[x-.034,y,d-.011],[x,y+.004,d],[x+.034,y+.009,d-.012]])
 }
}
section='waist'
shape(wool,[[.793,.112,.083],[.866,.197,.128],[.93,.196,.136],[1.026,.178,.128]],.021)
shape(0x352d27,[[.972,.197,.14],[1.023,.189,.139]])
section='braces'
for(const s of [-1,1]){
 const strap=(u,t)=>{
  const front=t<=.5,v=front?t*2:2-2*t
  const side=front?1:-1
  const h=.077+v*.78
  const width=shirt(PI/2,h)[0]
  const x=s*(front?.108+.046*sin(v*1.77):-.103+.257*v)+u*.018
  const a=Math.asin(T.MathUtils.clamp(x/width,-.99,.99))
  const [,y,z]=shirt(front?a:PI-a,h)
  return [x,y,z+side*(.008+.017*(1-v)**8)+(s===1&&!front?.006:0)]
 }
 for(const front of [true,false]){
  const side=front?1:-1
  const at=(u,t)=>{
   const v=T.MathUtils.lerp(front?.424:.326,1,t)
   return strap(u,front?v*.5:1-v*.5)
  }
  grid(leather,8,90,(u,v)=>at((front?1:-1)*(2*u-1),v))
  for(const u of [-1,1]){
   line(edge,.0019,Array.from({length:42},(_,i)=>at(u,i/41)),70)
  }
  const [x,y,z]=at(0,0)
  // Fold each strap around the straight bar of a small D-ring.
  const metal=0x9b713d
  const ringZ=z+side*.009
  line(metal,.0024,[[-.015,0],[0,0],[.015,0],[.014,-.011],[0,-.018],[-.014,-.011],[-.015,0]].map(([dx,dy])=>[x+dx,y+dy,ringZ]),32)
  line(leather,.005,[[x-.018,y,z+side*.005],[x,y,z+side*.005],[x+.018,y,z+side*.005]])
  for(let i=-3;i<=3;i++){
   const [a,b,c]=at(i/4,.021)
   line(0xc29a68,.00065,[[a-.0014,b,c+side*.001],[a+.0014,b,c+side*.001]],2)
  }
  // The cord passes behind the button head and around its shank.
  const bx=side*s*.091,by=.994,bz=side*.132
  oval(0x39271b,bx,by,bz-side*.006,.006,.006,.012)
  oval(metal,bx,by,bz+side*.005,.012,.012,.004)
  oval(0x5e4129,bx,by,bz+side*.008,.008,.008,.002)
  for(const dx of [-.003,.003])oval(0x261d17,bx+dx,by,bz+side*.01,.0015,.0015,.001)
  const cord=[]
  for(const d of [-1,1]){
   const strand=[]
   for(let j=0;j<=12;j++){
    const t=j/12
    strand.push([T.MathUtils.lerp(x,bx,t)+d*(.003+.005*t),
     T.MathUtils.lerp(y-.018,by,t),T.MathUtils.lerp(ringZ,bz,t)+side*(front?.015:.012)*sin(PI*t)])
   }
   if(d<0)cord.push(...strand,[bx,by-.008,bz])
   else cord.push(...strand.reverse())
  }
  cord.push([x,y-.015,ringZ+side*.002],cord[0])
  line(0xdbc69e,.0023,cord,64)
  for(let j=0;j<4;j++)oval(0x947047,x+(bx-x)*.04,y-.021-j*.002,ringZ,.006,.0014,.004)

 }
 const bridge=(u,t)=>{
  const a=strap(u,.5),b=strap(u,.500001)
  const x=T.MathUtils.lerp(a[0],b[0],t)
  return [x,T.MathUtils.lerp(a[1],b[1],t)+(.019-.006*u*s)*sin(t*PI),T.MathUtils.lerp(a[2],b[2],t)]
 }
 grid(leather,10,24,(u,t)=>bridge(u*2-1,t))
 for(const u of [-1,1])line(edge,.0019,Array.from({length:15},(_,j)=>bridge(u,j/14)),20)
 for(const v of [.292,.313,.333]){
  const [x,y,z]=strap(0,v)
  line(iron,.003,[[-.024+x,y,z+.016],[x,y,z+.016],[.024+x,y,z+.016]],4)
 }
 for(const u of [-1,1])line(iron,.003,[.292,.313,.333].map(v=>{
  const [x,y,z]=strap(0,v);return [x+u*.024,y,z+.016]
 }))
}
section='head'
const bell=x=>exp(-x*x)
// Match horizontal slices across the frontal and lateral reference views.
// Height, half width, anterior and posterior limits in metres.
const slices=[
 [1.547,.001,.079,.077],[1.55,.02,.094,.051],[1.558,.035,.101,.017],
 [1.571,.047,.102,-.019],[1.585,.056,.102,-.047],[1.603,.06,.104,-.077],
 [1.623,.064,.107,-.091],[1.646,.068,.103,-.101],[1.666,.069,.101,-.105],
 [1.684,.07,.104,-.105],[1.71,.07,.098,-.098],[1.739,.065,.09,-.088],
 [1.763,.048,.067,-.069],[1.778,.022,.035,-.04],[1.781,.001,.003,.001]
]
const profile=new T.CatmullRomCurve3(slices.map(([y,w,f])=>new V(y,w,f)),false,'catmullrom')
const rear=new T.CatmullRomCurve3(slices.map(([y,,,z])=>new V(y,0,z)),false,'catmullrom')
function point(t,a){
 const {x:y,y:w,z:f}=profile.getPoint(t),back=rear.getPoint(t).z
 const x=w*sin(a),u=Math.abs(x),v=cos(a)
 const b=(a,h,r,l)=>bell((u-a)/r)*bell((y-h)/l)
 const relief=.009*b(.042,1.644,.022,.02)-.006*b(.03,1.665,.017,.01)
  +.006*b(.026,1.682,.031,.009)+.005*b(0,1.679,.012,.014)
  +.019*b(0,1.65,.011,.022)+.013*b(0,1.639,.012,.01)
  +.011*b(.011,1.633,.007,.007)-.002*b(.018,1.63,.003,.005)
  +.003*b(.005,1.616,.004,.01)+.003*b(.013,1.604,.02,.014)
  -.002*b(.006,1.587,.016,.005)+.002*b(.008,1.567,.017,.01)
 return [x,y,(f+back)/2+(f-back)/2*v+Math.max(0,v)*(relief+.009*b(.049,1.606,.023,.042))]
}
function slice(y){
 let lo=0,hi=1
 for(let i=0;i<16;i++){
  const t=(lo+hi)/2
  if(profile.getPoint(t).x<y)lo=t
  else hi=t
 }
 return hi
}
function surface(x,y){
 const t=slice(y)
 return point(t,Math.asin(T.MathUtils.clamp(x/profile.getPoint(t).y,-1,1)))[2]
}
grid(skin,192,185,(u,t)=>point(t,2*PI*u),true)
const skull=parts.get('head')[0].attributes
for(let i=0;i<skull.position.count;i++){
 const x=Math.abs(skull.position.getX(i)),y=skull.position.getY(i),z=skull.position.getZ(i)
 const beard=bell((y-1.566-.044*(x/.065)**2)/.022)*(.25+.16*rand())
 const moustache=bell((y-1.619+.012*(x/.026)**2)/.005)*bell(x/.027)*.35
 const tint=1-(beard+moustache)*T.MathUtils.smoothstep(z,-.01,.058)
 const flush=bell((x-.044)/.025)*bell((y-1.641)/.019)*T.MathUtils.smoothstep(z,.01,.065)
 skull.color.setY(i,skull.color.getY(i)*(1-.16*flush))
 skull.color.setZ(i,skull.color.getZ(i)*(1-.10*flush))
 skull.color.setXYZ(i,skull.color.getX(i)*tint,skull.color.getY(i)*tint,skull.color.getZ(i)*tint)
}
for(const s of [-1,1]){
 const earVertices=ear(s,put,skin,0xb87764,.068,1.641,-.006,.78)
 // Preserve the seeded eyebrows and stubble when changing ear topology.
 for(let i=earVertices;i<702;i++)rand()
 oval(0x75392a,s*.009,1.631,surface(.009,1.631),.0035,.0012,.0014,-.37,s*.25)
 const eye=(u,v)=>{
  const t=u*2-1,x=.03+.0155*t,y=1.665-.0003*t+v*(1-t*t)**.79*(v>0?.0052:.0043)
  return [x*s,y,.093-.006*t+.003*(1-t*t)-.002*v*v]
 }
 grid(0xe4cdb6,32,12,(u,v)=>eye(s>0?u:1-u,2*v-1))
 for(const sign of [-1,1]){
  grid(sign>0?0xd69881:skin,32,10,(u,v)=>{
   const [x,y,z]=eye(s*sign>0?u:1-u,sign),h=y+sign*v*.008
   return [x,h,T.MathUtils.lerp(z,surface(x,h)-.001,v)+.0014*sin(PI*v)]
  })
  line(sign>0?0x48261d:0xb87866,sign>0?.001:.00065,Array.from({length:19},(_,i)=>eye(i/18,sign)),24)
 }
 oval(0x56372a,.03*s,1.665,.096,.0057,.0053,.0013,0,s*.38)
 oval(0x201916,.03*s,1.665,.097,.003,.0033,.0012,0,s*.38)
 oval(0xffefd9,.03*s-.0016,1.667,.0984,.0008,.0008,.0007)
 for(let i=0;i<85;i++){
  const t=i/85,x=.011+.038*t,y=1.675+.003*sin(PI*t)+rand()*.005*(1-.55*t)
  line(i%3?hair:0x573724,.0011,[0,.5,1].map(k=>{
   const a=x+.007*k,b=y+.001*sin(k*PI)+.004*k*(1-2*t)
   return [a*s,b,surface(a,b)+.00065]
  }),4)
 }
}
const mouth=t=>1.602-.002*t*t-.00036*cos(t*PI*3)
for(const s of [-1,1]){
 grid(s>0?0xa64e44:0xc46b5d,48,10,(u,v)=>{
  const t=s*(2*u-1),x=.024*t
  const y=mouth(t)+s*v*(1-t*t)*(s>0?.006+.002*sin(PI*Math.abs(t)):.008)
  return [x,y,surface(x,y)+(1-t*t)*(.0035*(1-v)+.0039*sin(PI*v))]
 })
}
line(0x6a362d,.00075,Array.from({length:33},(_,i)=>{
 const t=i/16-1,x=.024*t,y=mouth(t)
 return [x,y,surface(x,y)+.004*(1-t*t)]
}),32)
// The last face primitives are optional whiskers, excluded on the neighbor.
const bareFaceIndices=parts.get('head').reduce((n,g)=>n+g.index.count,0)
for(let i=0;i<1980;i++){
 const x=(rand()-.5)*.123,u=Math.abs(x),y=i<880?1.618-.012*(u/.026)**2+rand()*.006:1.55+rand()*.073
 if(i<880?(u>.03||u<.003):(y>1.581+.04*(u/.065)**2||y<1.552+.042*(u/.065)**2))continue
 const z=surface(x,y)
 if(z<.046)continue
 put(new T.SphereGeometry(1,4,3).scale(.0003,.00077,.00033).rotateZ(Math.sign(x)*.44).translate(x,y,z),i%3?0x714431:0x925941)
}
section='hair'
// Trace the temple, sideburn, upper ear rim and nape in profile.
const hairline=[
 [0,1.732],[.53,1.732],[1.08,1.704],[1.18,1.668],[1.23,1.635],
 [1.25,1.629],[1.29,1.627],[1.34,1.629],[1.39,1.644],[1.43,1.655],[1.48,1.666],[1.57,1.672],
 [1.68,1.673],[1.78,1.669],[1.86,1.657],[1.91,1.631],[2.05,1.612],
 [2.4,1.597],[2.86,1.587],[PI,1.587]
]
function hairEdge(a){
 const k=Math.min(PI,Math.abs(a))
 const i=hairline.findIndex(([angle],i)=>i&&angle>=k)
 const [start,lo]=hairline[i-1],[end,hi]=hairline[i]
 return T.MathUtils.lerp(lo,hi,(k-start)/(end-start))+.0008*sin(41*a)+.0005*cos(75*a)
}
function crop(a,v){
 const [x,h,z]=point(T.MathUtils.lerp(slice(hairEdge(a)),1,v),a)
 const volume=T.MathUtils.smoothstep(v,0,.1)
 return [x*(.999+.067*volume),h+.005*v,z*(.999+.054*volume)]
}
grid(hair,256,40,(u,v)=>crop((u*2-1)*PI,v*.998),true)
// Keep each lock on the scalp as it sweeps across the arch. The tips
// soften the cut without leaving blunt tube ends beside the ears.
for(const side of [-1,1])for(let i=0;i<320;i++){
 const a=side*PI*(i+rand())/320
 const end=hairEdge(a)-.003*rand(),length=.026+.039*rand()
 const sweep=.045+.095*rand(),phase=rand()*2*PI
 const path=[]
 for(let j=0;j<=6;j++){
  const t=j/6,b=a+side*(sweep*t+.013*sin(5*t+phase))
  const y=Math.min(1.775,Math.max(end+length*t,hairEdge(b)-.002))
  const [x,h,z]=point(slice(y),b)
  const lift=T.MathUtils.smoothstep(y-hairEdge(b),-.003,.014)*(1-.42*T.MathUtils.smoothstep(t,.68,1))
  path.push(new V(x*(1.008+.063*lift),h,z*(1.008+.049*lift)))
 }
 const curve=new T.CatmullRomCurve3(path),g=new T.TubeGeometry(curve,8,.00072,4)
 const p=g.attributes.position
 for(let j=0;j<=8;j++){
  const center=curve.getPointAt(j/8)
  for(let k=j*5;k<j*5+5;k++)
   p.setXYZ(k,...new V().fromBufferAttribute(p,k).lerp(center,.98*(1-j/8)**3))
 }
 put(g,[0x4a2d21,0x382119,0x573728,0x41281b][i%4])
}
section='cap'
shape(0x302a23,[[1.7,.098,.115,0,.005],[1.723,.101,.116,0,.005]])
shape(cap,[[1.714,.098,.116],[1.724,.112,.129,0,.009],[1.74,.116,.135,0,.014],[1.767,.102,.115],[1.79,.069,.081,0,-.009],[1.8,.002,.003]],.022)
oval(0x352e26,0,1.709,.106,.096,.008,.065,-.14)
oval(cap,0,1.714,.106,.096,.006,.065,-.14)
oval(0x312c26,0,1.801,0,.011,.005,.011)
for(let i=0;i<8;i++){
 const a=PI*i/4
 line(0x5b5042,.0012,[[0,1.8,0],[.069*sin(a),1.791,.081*cos(a)-.009],[.103*sin(a),1.768,.116*cos(a)],[.117*sin(a),1.74,.136*cos(a)+.014],[.111*sin(a),1.724,.129*cos(a)+.009]])
}
// Keep the collar and waistband fitted while narrowing the shoulder line.
function fitProportions(name,g){
 if(['head','hair','cap'].includes(name)){
  const pivot=1.605
  g.translate(0,-pivot,0).scale(1.16,1.16,1.16).translate(0,pivot,0)
  return
 }
 const arm=/^(sleeve|forearm|hand)/.test(name)
 if(!arm&&name!=='shirt'&&name!=='braces')return
 const p=g.attributes.position
 const {smoothstep}=T.MathUtils
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)
  const shoulder=smoothstep(y,1.1,1.36)
  const inset=arm
   ? Math.sign(x)*(.044+.015*shoulder)+.065*(x-Math.sign(x)*.27)
   : x*.21*smoothstep(y,1,1.34)*smoothstep(Math.abs(x),.065,.16)
  p.setX(i,x-inset)
 }
 g.computeVertexNormals()
}
const root=new T.Group()
root.name='Tomáš'
for(const [name,geos] of parts){
 const mesh=new T.Mesh(mergeGeometries(geos),new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}))
 if(name==='cap')mesh.geometry.scale(.82,1,.97).translate(0,.022,-.006)
 fitProportions(name,mesh.geometry)
 if(name==='head')Object.assign(mesh.userData,{bareFaceIndices,skinVertices:skull.position.count})
 mesh.name=name;root.add(mesh)
}
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
// villagers.js and rozalie.js reshape this head into other people by vertex
// order and exact pigment, so it stays exact apart from its shading.
// Hair normals decode to floats, because spring-gathering.js merges them.
writeFileSync('tomas.glb',await compress(await new GLTFExporter().parseAsync(root,{binary:true}),{
 head:{exact:true,normals:14},
 hair:{bits:18,normals:12},
 braces:{bits:18,normals:12,error:.00006}
}))
