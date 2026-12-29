// Townspeople of Brno in 1850: gentlemen in top hats, ladies in bonnets, maids
// with baskets, bakers' boys and the sentry. Each is one mesh. A number on every
// vertex says which limb it belongs to and the shader swings the limbs, so a
// person costs one draw call. The heads come from brno-heads.mjs.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onQuality} from './settings.js'
import {walkable} from './brno-ground.js'

const {sin,cos,PI,hypot,atan2,exp,max,min,abs,sqrt}=Math,{smoothstep,lerp,damp}=T.MathUtils,V=T.Vector3
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
// The face itself is FACE, everything else on the head HEAD. Both turn together.
const BODY=0,LEG=1,ARM=3,HEAD=5,FACE=5.25,SKIRT=7
const skin=0xe6b294

async function heads(){
 const response=await fetch('brno-heads.bin?portraits')
 if(!response.ok)throw new Error('brno-heads.bin HTTP '+response.status)
 const raw=await response.arrayBuffer(),sizes=new Uint32Array(raw,0,4),result={}
 let at=16
 const take=(Kind,n)=>{const a=new Kind(raw,at,n);at+=a.byteLength+3&~3;return a}
 for(const [k,name] of ['man','woman'].entries()){
  const v=sizes[2*k],p=take(Uint16Array,v*3),index=take(Uint16Array,sizes[2*k+1]),c=take(Uint8Array,v*3),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,(u,i)=>u/65535*.4+[-.2,1.47,-.2][i%3]),3))
  g.setAttribute('color',new T.BufferAttribute(Float32Array.from(c,u=>(u/255)**2),3))
  g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();result[name]=g
 }
 return result
}

// Cloth faces away from the body. Shadows are drawn wrong on turned surfaces.
function outward(g){
 const p=g.attributes.position,n=g.attributes.normal
 g.computeBoundingBox();const c=g.boundingBox.getCenter(new V());let sum=0
 for(let i=0;i<p.count;i++)sum+=n.getX(i)*(p.getX(i)-c.x)+n.getZ(i)*(p.getZ(i)-min(c.z,.02))
 if(sum<0){g.setIndex([...g.index.array].reverse());g.computeVertexNormals()}
}
// Pieces of clothes, everything in metres with the person looking to +z.
function tailor(){
 const list=[],tone=new T.Color()
 function put(g,color,limb,shade=null){
  g.deleteAttribute('uv')
  if(!g.attributes.normal)g.computeVertexNormals()
  const n=g.attributes.position.count,c=g.attributes.color?.array??new Float32Array(3*n)
  if(!g.attributes.color){tone.set(color);for(let i=0;i<n;i++){const k=shade?shade(i):1;c.set([tone.r*k,tone.g*k,tone.b*k],3*i)}}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('limb',new T.BufferAttribute(new Float32Array(n).fill(limb),1))
  if(!g.attributes.grow)g.setAttribute('grow',new T.BufferAttribute(new Float32Array(n).fill(-1),1))
  list.push(g)
 }
 // Rings [height, half width, half depth, z, x], open at the front by `gap`.
 function loft(color,rows,limb=BODY,{n=20,fold=0,folds=9,taper=.75,gap=0,bend=null}={}){
  const g=new T.PlaneGeometry(1,1,n,rows.length-1),p=g.attributes.position,lit=[]
  rows.forEach(([y,w,d,z=0,x=0,open=gap],j)=>{for(let i=0;i<=n;i++){
   const a=open+(2*PI-2*open)*i/n,f=sin(a*folds+.5*sin(3*a)),k=1+fold*f*(1-j/(rows.length-1)*taper)
   p.setXYZ(j*(n+1)+i,x+w*sin(a)*k,y+(bend?bend(a,j):0),z+d*cos(a)*k);lit.push(1+(fold?.16*f:0))
  }})
  g.computeVertexNormals();outward(g)
  // The seam of a closed ring has two rows of points with one normal.
  if(!gap){const m=g.attributes.normal;for(let j=0;j<rows.length;j++){const a=j*(n+1),b=a+n,v=new V(m.getX(a)+m.getX(b),m.getY(a)+m.getY(b),m.getZ(a)+m.getZ(b)).normalize();m.setXYZ(a,...v);m.setXYZ(b,...v)}}
  put(g,color,limb,i=>lit[i])
 }
 const oval=(color,x,y,z,a,b,c,limb=BODY,n=10,turn=0)=>put(new T.SphereGeometry(1,n,max(5,n*.6|0)).scale(a,b,c).rotateZ(turn).translate(x,y,z),color,limb)
 // A sleeve, a trouser leg or a stick along points [x, y, z, radius].
 function tube(color,points,limb,sides=9,steps=points.length*2){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p))),g=new T.CylinderGeometry(1,1,1,sides,steps,false),p=g.attributes.position,frames=path.computeFrenetFrames(steps,false),v=new V()
  for(let i=0;i<p.count;i++){
   const t=min(1,max(0,.5-p.getY(i))),k=Math.round(t*steps),f=t*(points.length-1),e=min(points.length-2,f|0),r=lerp(points[e][3],points[e+1][3],f-e)
   path.getPoint(k/steps,v).addScaledVector(frames.normals[k],p.getX(i)*r).addScaledVector(frames.binormals[k],p.getZ(i)*r);p.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals();put(g,color,limb)
 }
 // A piece of cloth lying on the front of a loft, between two edges.
 function patch(color,rows,from,to,left,right,lift=.006,limb=BODY){
  const g=new T.PlaneGeometry(1,1,8,8),p=g.attributes.position
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
   const y=lerp(from,to,j/8);let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++
   const [a,b]=[rows[k],rows[k+1]],t=(y-a[0])/(b[0]-a[0]),s=lerp(left(j/8),right(j/8),i/8)
   p.setXYZ(j*9+i,(lerp(a[1],b[1],t)+lift)*sin(s),y,(lerp(a[2],b[2],t)+lift)*cos(s)+lerp(a[3]??0,b[3]??0,t))
  }
  g.computeVertexNormals();outward(g);put(g,color,limb)
 }
 function sew(scale){
  const g=mergeGeometries(list.map(g=>g.index?g:g.setIndex([...Array(g.attributes.position.count).keys()])))
  g.userData.scale=scale;return g
 }
 return {put,loft,oval,tube,patch,sew}
}

// A separate stream keeps a person's face stable without changing the route,
// pace or gestures. Dimensions are local to the two unscaled heads, in metres.
function portrait(rand,look){
 const vary=()=>rand()*2-1,child=look.child
 const width=vary()*.093,chin=child?-.008:vary()*.012
 const jaw=child?-.115:vary()*.105,cheek=child?.005:vary()*.004
 const spacing=.0038*vary(),tilt=.0028*vary(),opening=child?.16:.19*vary(),span=.13*vary()
 const nose=child?-.009:.011*vary(),noseWidth=.21*vary(),tip=child?.004:.004*vary()
 const mouth=.16*vary(),fullness=.21*vary(),corners=.003*vary()
 const arch=.0035*vary(),height=.003*vary(),weight=(look.woman||child ? .0021 : .00285)+.00085*vary()
 const hairHeight=look.bare?1.762:1.739+.015*vary(),peak=.008*rand(),part=.027*vary(),temple=.012*vary()
 const iris=new T.Color([0x624333,0x405e60,0x645137,0x59402b,0x4e573e][Math.floor(rand()*5)])
 const warmth=.075*vary(),flush=.05*rand()
 const bell=t=>exp(-t*t)
 function shape(x,y,z){
  const u=abs(x),side=Math.sign(x),front=smoothstep(z,.02,.08)
  // Leave the crown and neck joint fixed. Move eyelids, irises and glints
  // together, with the tilt measured from each eye's own centre.
  const sides=smoothstep(u,.012,.07)*(1-smoothstep(y,1.67,1.74))*smoothstep(z,-.075,.012)
  const lower=1-smoothstep(y,1.556,1.65)
  const eye=front*bell((y-1.675)/.021)*smoothstep(u,.005,.018)*(1-smoothstep(u,.053,.07))
  const dx=u-.035,dy=y-1.675
  const ridge=front*bell(u/.019)*bell((y-1.645)/.026)
  const lips=front*(1-smoothstep(u,.03,.051))*bell((y-1.603)/.016)
  const cheekbone=front*bell((u-.048)/.028)*bell((y-1.64)/.026)
  return [
   x*(1+sides*(width+jaw*lower)+noseWidth*ridge+mouth*lips)+side*eye*(spacing+dx*span),
   y-chin*lower+eye*(opening*dy+tilt*dx/.018)+tip*ridge+lips*((y-1.603)*fullness+corners*smoothstep(u,.006,.03)),
   z+nose*ridge+cheek*cheekbone+.009*fullness*lips
  ]
 }
 function hairline(x,z){
  const peakAtPart=peak*bell((x-part)/.02)
  const brow=hairHeight-peakAtPart+.007*sin(56*(x-part))+.009*bell((abs(x)-.049)/.019)
  // On uncovered ears the cut sweeps up from the nape to the temple.
  const base=look.woman?1.6:1.602+.083*smoothstep(z,-.057,.002)
  return lerp(base,brow,smoothstep(z,(look.woman?.01:.03)+temple,.083+temple))
 }
 function tint(c,i,x,y,z){
  if(z<.025)return
  const r=c.getX(i),g=c.getY(i),b=c.getZ(i)
  if(abs(y-1.675)<.008&&abs(abs(x)-.035)<.009&&r>.04&&r<.12){
   c.setXYZ(i,iris.r,iris.g,iris.b)
  }else if(r>.68&&g<.67){
   const blush=flush*bell((abs(x)-.046)/.027)*bell((y-1.641)/.021)
   const tint=warmth*smoothstep(z,.025,.078)
   c.setXYZ(i,r*(1+tint*.5),g*(1+tint-blush),b*(1+tint-blush))
  }
 }
 function brows(k){
  const tone=new T.Color(look.hair).lerp(new T.Color(0x39251c),.34)
  for(const s of [-1,1]){
   const points=[.124,.12,.114,.106,.094,.079].map((z,j)=>{
    const t=j/5,x=.014+t*.046
    const y=1.692+height+(look.woman?.004:0)+(.005+arch)*sin(PI*t)-.004*t+tilt*(2*t-1)
    return [...shape(s*x,y,z+.0015),weight*[.72,1,.95,.8,.55,.16][j]]
   })
   k.tube(tone,points,HEAD,5,10)
  }
 }
 return {shape,hairline,tint,brows}
}

// The bare head gets hair, whiskers or a scarf by lifting its skin. The attribute
// grow is a signed distance to the hairline, so the shader dyes it with a sharp edge.
function head(k,face,look,rand){
 const traits=portrait(rand,look)
 const g=face.clone(),{position:p,color:c}=g.attributes,scarf=!!look.scarf,edge=new Float32Array(p.count).fill(-1)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=abs(x),ear=look.woman?0:smoothstep(u,.074,.081)*smoothstep(y,1.615,1.63)*(1-(look.chops?smoothstep(y,1.681,1.689):smoothstep(y,1.692,1.704)))*(1-smoothstep(abs(z+.004),.026,.036))*(look.chops?1-smoothstep(z,.012,.02):1)
  // The hairline: high on the forehead, down past the temples to the nape.
  const line=traits.hairline(x,z)
  let cover=smoothstep(y,line-.004,line+.008)*(1-ear)
  if(look.bald)cover*=1-smoothstep(y,1.7,1.72)
  const jaw=smoothstep(z,-.015,.018)
  // Join whiskers to the temples in front of the ear, tapering at the cheek.
  let beard=look.chops||look.full?jaw*smoothstep(y,1.635,1.67)*(1-smoothstep(z,.034,.057)):0
  if(look.chops)beard=max(beard,jaw*smoothstep(u,.058,.068)*smoothstep(y,1.579,1.597)*(1-smoothstep(y,1.672,1.69))*(1-smoothstep(z,.052,.075)))
  // The few vertices at the temple differ from side to side. This strip in front
  // of the ear keeps the whiskers joined to the hair on both.
  if(look.chops)beard=max(beard,.8*smoothstep(u,.06,.068)*smoothstep(z,.008,.018)*(1-smoothstep(z,.052,.066))*smoothstep(y,1.645,1.66)*(1-smoothstep(y,1.715,1.735)))
  if(look.full)beard=max(beard,jaw*(1-smoothstep(y,1.592,1.602)),jaw*smoothstep(u,.053,.065)*(1-smoothstep(y,1.64,1.68))*(1-smoothstep(z,.058,.077)))
  const sideburns=beard*(1-ear)
  if(look.moustache)beard=max(beard,exp(-(((y-1.6205)/.0075)**2))*(1-smoothstep(u,.034,.042))*smoothstep(z,.07,.08))
  beard*=1-ear
  const hairEdge=look.bald||ear>.02?(cover-.5)*2:(y-line)/.024
  edge[i]=max(-1,min(1,max(hairEdge,(sideburns-.42)*2)))
  const lift=scarf?.017*cover:.011*cover+.009*beard
  traits.tint(c,i,x,y,z)
  const [a,b,d]=traits.shape(x,y,z)
  // Draw the hair close beneath the bonnet.
  const l=hypot(x,y-1.67,z)||1
  const hairWidth=look.woman&&!scarf?1-.6*cover*(1-smoothstep(z,0,.06)):1
  p.setXYZ(i,a*(1+hairWidth*lift/l),b+(y-1.67)*lift/l-(look.full?.016*beard*(1-smoothstep(y,1.56,1.6)):0),d*(1+lift/l))
 }
 g.computeVertexNormals();g.setAttribute('grow',new T.BufferAttribute(edge,1));k.put(g,0,FACE)
 traits.brows(k)
 k.loft(skin,[[1.43,.062,.06,-.012],[1.5,.051,.054,-.008],[1.585,.053,.056,-.006]],HEAD,{n:12})
}
function hand(k,x,y,z,limb,color=skin,turn=0){
 k.oval(color,x,y,z,.021,.047,.034,limb,8,turn);k.oval(color,x-Math.sign(x)*.012,y+.014,z+.03,.011,.026,.013,limb,6,turn)
}
const swinging=(k,s,color,cuff,glove,wide=1)=>{
 k.tube(color,[[s*.08,1.385,-.004,.02],[s*.135,1.412,-.004,.04*wide],[s*.176,1.375,-.005,.057*wide],[s*.215,1.27,-.01,.054*wide],[s*.232,1.13,-.014,.047*wide],[s*.238,1.01,.024,.04*wide],[s*.234,.905,.07,.036*wide]],s>0?ARM:ARM+1)
 k.tube(cuff,[[s*.234,.912,.066,.034],[s*.232,.885,.08,.032]],s>0?ARM:ARM+1,8,1);hand(k,s*.231,.842,.098,s>0?ARM:ARM+1,glove)
}
// Bent in front of the body, to carry something.
const bent=(k,s,color,cuff,glove,to=[s*.12,1.12,.24])=>{
 k.tube(color,[[s*.08,1.385,-.004,.02],[s*.135,1.412,-.004,.04],[s*.178,1.375,-.005,.057],[s*.225,1.27,-.01,.054],[s*.236,1.13,.01,.048],[lerp(s*.236,to[0],.55),lerp(1.12,to[1],.5),.14,.04],[to[0],to[1],to[2]-.05,.034]],BODY,9,14)
 k.oval(cuff,to[0]+s*.006,to[1],to[2]-.045,.036,.034,.02);hand(k,...to,BODY,glove,PI/2)
}
const chest=[[1,.172,.134],[1.12,.184,.142],[1.27,.206,.15],[1.37,.2,.132],[1.435,.145,.1],[1.47,.075,.075]]

// A rounded toe, a high instep tucked inside the trousers and a flat sole.
// Both pieces swing with the shin, even when the knee is bent.
function shoe(k,s,leather){
 const x=s*.089,leg=s>0?LEG:LEG+1
 k.loft(0x211917,[[0,.001,.001,.053,x],[.002,.054,.127,.053,x],[.018,.056,.129,.053,x]],leg,{n:12})
 k.loft(leather,[[.016,.054,.126,.053,x],[.046,.055,.123,.052,x],[.064,.052,.109,.04,x],[.086,.049,.071,.011,x],[.114,.047,.055,0,x],[.16,.045,.054,0,x]],leg,{n:12})
}
function gentleman(k,face,o,rand){
 const {coat,trousers,vest,hat=0x1d1b1c}=o
 for(const s of [-1,1]){
  k.loft(trousers,[[.1,.058,.07,.004,s*.088],[.3,.062,.068,0,s*.09],[.52,.073,.08,0,s*.09],[.94,.096,.11,0,s*.082]],s>0?LEG:LEG+1,{n:12})
  shoe(k,s,0x382a22)
 }
 k.loft(coat,o.short?[[.86,.19,.15],[1.01,.174,.136]]:[[.5,.232,.196,-.014],[.72,.215,.182,-.008],[.92,.188,.152],[1.01,.174,.136]],SKIRT+1,{n:26,fold:.022,folds:7,gap:o.short?0:.1})
 k.loft(coat,chest,BODY,{n:22})
 for(const s of [-1,1])k.oval(coat,s*.166,1.392,-.004,.062,.056,.062)
 // Shirt, waistcoat, lapels and buttons.
 k.patch(vest,chest,1.03,1.45,t=>-.14-.3*t,t=>.14+.3*t,.004);k.patch(0xece4d4,chest,1.27,1.46,t=>-.03-.32*t,t=>.03+.32*t,.008)
 for(const s of [-1,1]){k.patch(o.collar??coat,chest,1.02,1.462,t=>s*(.1+.33*t),t=>s*(.22+.42*t),.012);for(let j=0;j<3;j++)k.oval(0xb08d55,s*.062,1.05+j*.07,.146+.003*j,.007,.007,.004,BODY,5)}
 for(const side of [-1,1]){
  const lapel=new T.Color(o.collar??coat).multiplyScalar(1.48)
  k.patch(lapel,chest,1.18,1.434,t=>side*(.21+.23*t),t=>side*(.22+.23*t+.38*sin(t*2.35)),.016)
 }
 k.loft(0xf1ebdd,[[1.452,.066,.068],[1.525,.06,.063,-.002]],BODY,{n:14});k.oval(o.tie??0x3a2c38,0,1.468,.074,.034,.02,.018);k.loft(o.tie??0x3a2c38,[[1.455,.069,.071],[1.492,.066,.07]],BODY,{n:14})
 for(const side of [-1,1])k.oval(o.tie??0x3a2c38,side*.038,1.465,.088,.035,.02,.014,BODY,8,side*.22)
 if(o.cane){swinging(k,-1,coat,0xf1ebdd,0xd8cbb0);swinging(k,1,coat,0xf1ebdd,0xd8cbb0);k.tube(0x35241a,[[.236,.87,.115,.011],[.24,.45,.13,.009],[.246,.03,.145,.007]],ARM,6,2);k.oval(0xc9a75e,.235,.888,.114,.018,.018,.018,ARM,8)}
 else if(o.book){swinging(k,-1,coat,0xf1ebdd);bent(k,1,coat,0xf1ebdd,skin,[.14,1.08,.2]);k.put(new T.BoxGeometry(.045,.2,.15).rotateZ(.15).translate(.175,1.07,.16),0x6b2f28,BODY)}
 else for(const s of [-1,1])swinging(k,s,coat,0xf1ebdd)
 head(k,face,o,rand)
 if(o.cap){k.loft(hat,[[1.735,.106,.13,.004],[1.77,.118,.142,0],[1.81,.112,.132,-.006],[1.826,.03,.04,-.006]],HEAD,{n:18});k.oval(0x201c1a,0,1.742,.118,.078,.008,.05,HEAD,12)}
 else if(!o.bare)topper(k,o)
}
function topper(k,{hat=0x1d1b1c,band=0x0f0e10,tall=.165},y=1.742){
 const h=tall
 {
  k.loft(hat,[[y+.012,.142,.172],[y,.14,.17],[y+.002,.108,.134],[y+.05,.104,.13],[y+h*.7,.101,.127],[y+h,.112,.138],[y+h+.004,.06,.08],[y+h+.004,.001,.001]],HEAD,{n:24,bend:(a,j)=>j<2?.018*sin(a)**2:0})
  k.loft(band,[[y+.006,.1105,.1365],[y+.036,.108,.134]],HEAD,{n:24})
 }
}
// A top hat without a head, for the wind. Its brim lies at y=0.
export function topHat(look={}){const k=tailor();topper(k,look,0);const m=new T.Mesh(k.sew(1),new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m}
function lady(k,face,o,rand){
 const {dress,trim=0xe9dcc4}=o,rows=[[1.02,.128,.104],[1.14,.142,.118],[1.25,.168,.146],[1.35,.165,.122],[1.425,.115,.085],[1.46,.058,.06]]
 // Use the same pleat phase and amplitude for the braid and its skirt.
 const skirt=[[.038,.5,.48,-.03],[.12,.49,.47,-.03],[.36,.44,.42,-.025],[.65,.345,.33,-.015],[.88,.225,.215],[.99,.142,.12],[1.03,.13,.106]]
 const pleats={n:60,fold:.035,folds:15}
 k.loft(dress,skirt,SKIRT,pleats)
 if(o.flounce)for(const y of [.12,.16]){
  const edge=h=>[h,.494-(h-.12)*.208,.474-(h-.12)*.208,-.03+(h-.12)*.021]
  k.loft(trim,[edge(y),edge(y+(y===.12?.022:.008))],SKIRT,{...pleats,fold:.03,taper:.04})
 }
 k.loft(dress,rows,BODY,{n:20})
 for(const s of [-1,1])k.oval(0x1f1a18,s*.07,.026,.376,.035,.026,.068,SKIRT,7)
 for(let j=0;j<6;j++)k.oval(trim,0,1.07+j*.055,.112+.03*sin(j*.62),.006,.006,.004,BODY,5)
 if(!o.apron)k.loft(o.ribbon??o.shawl??trim,[[1.006,.147,.122],[1.044,.138,.114]],BODY)
 k.loft(0xf4eddf,[[1.418,.139,.108],[1.462,.072,.077],[1.506,.059,.063]],BODY,{n:20,gap:.05,bend:(a,j)=>j?0:-.042*sin(2*a)**2*max(0,cos(a))})
 k.oval(o.ribbon??trim,0,1.437,.106,.017,.021,.011,BODY,8)
 if(o.apron){k.patch(0xf0e8d6,[[.1,.5,.478,-.03],[.36,.445,.425,-.025],[.65,.35,.335,-.015],[.88,.23,.22],[1.03,.133,.11]],.16,1.02,()=>-.62,()=>.62,.016,SKIRT);k.loft(0xf0e8d6,[[1.005,.142,.12],[1.045,.137,.114]],BODY,{n:18})}
 // Whoever carries a parasol holds it over the right shoulder.
 if(o.parasol){
  bent(k,1,dress,trim,0xe9dcc4,[.13,1.16,.2]);swinging(k,-1,dress,trim,0xe9dcc4,.92)
  k.tube(0x5a3c26,[[.13,1.06,.205,.009],[.17,1.6,.13,.008],[.21,2.13,.06,.007]],BODY,6,2)
  const g=new T.ConeGeometry(.5,.23,16,3,true),p=g.attributes.position,c=new Float32Array(3*p.count),a=new T.Color(o.parasol),b=new T.Color(trim)
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z)/.5,n=Math.round(atan2(x,z)/(2*PI)*16+16);p.setY(i,.1-.24*r*r-(n%2?.02*r:0));(r>.9?b:a).toArray(c,3*i)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();k.put(g.rotateX(-.14).rotateZ(-.08).translate(.2,2.04,.07),0,BODY)
 }else if(o.basket){
  swinging(k,-1,dress,trim,skin,.92);bent(k,1,dress,trim,skin,[.17,1.1,.2])
  k.loft(0xa07a48,[[.86,.12,.09,.12,.27],[.9,.15,.115,.12,.27],[1,.165,.13,.12,.27],[1.02,.17,.135,.12,.27]],BODY,{n:16,fold:.02,folds:16});k.tube(0x8a6436,[[.27,1.01,.24,.009],[.265,1.15,.17,.009],[.27,1.16,.08,.009],[.27,1.01,0,.009]],BODY,5,10)
  for(let i=0;i<9;i++)k.oval([0xb8432f,0xd9a441,0x7f9348,0xe8dcc0][i%4],.27+.1*sin(i*2.4),1.02,.12+.08*cos(i*2.4),.04,.036,.04,BODY,6)
 }else for(const s of [-1,1]){
  if(o.reaching)swinging(k,s,dress,trim,0xe9dcc4,.92)
  else bent(k,s,dress,trim,0xe9dcc4,[s*.035,1.09,.2])
 }
 if(o.shawl){
  const gap=j=>[.8,.62,.52,.46,.36][j]
  k.loft(o.shawl,[[.93,.285,.235,-.05,0,gap(0)],[1.13,.262,.205,-.03,0,gap(1)],[1.31,.238,.165,-.012,0,gap(2)],[1.4,.188,.128,-.01,0,gap(3)],[1.455,.095,.082,-.012,0,gap(4)]],BODY,{n:30,fold:.03,folds:8,gap:.3,bend:(a,j)=>j?0:-.16*max(0,-cos(a))})
  k.loft(trim,[[.915,.289,.239,-.05,0,.8],[.95,.284,.234,-.048,0,.78]],BODY,{n:30,fold:.03,folds:8,gap:.3,bend:a=>-.16*max(0,-cos(a))})
 }
 head(k,face,{...o,woman:true},rand)
 if(o.scarf){for(const s of [-1,1])k.oval(o.scarf,s*.022,1.545,-.118,.03,.055,.014,HEAD,7,s*.35)}
 else{
  // A straw bonnet: rings from the crown at the back to the brim around the face.
  const g=new T.PlaneGeometry(1,1,22,6),p=g.attributes.position,lining=new T.Color(o.lining??0xe7d3c0),straw=new T.Color(o.bonnet??0xd9bf87),c=[]
  const ring=[[-.172,.045],[-.166,.085],[-.12,.113],[-.03,.124],[.05,.132],[.115,.152],[.122,.156]]
  ring.forEach(([z,r],j)=>{for(let i=0;i<=22;i++){const a=(i/11-1)*2.25,up=max(0,cos(a));p.setXYZ(j*23+i,r*sin(a)*.9,1.688+r*cos(a)*(1.02+.16*up*(j>3)),z-.05*(1-up)*(j>3));(j>5?lining:straw).toArray(c,c.length)}})
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex([...g.index.array].reverse());g.computeVertexNormals();k.put(g,0,HEAD)
  k.oval(o.bonnet??0xd9bf87,0,1.69,-.166,.05,.052,.018,HEAD,10)
  const band=o.ribbon??0x8a4a5a;for(const s of [-1,1]){k.tube(band,[[s*.091,1.703,.006,.011],[s*.103,1.68,.025,.01],[s*.094,1.6,.055,.01],[s*.02,1.535,.075,.008]],HEAD,5,6);k.oval(band,s*.032,1.525,.082,.032,.018,.012,HEAD,7,s*.4)}
  k.oval(band,0,1.53,.082,.014,.013,.014,HEAD,8)
  for(let i=0;i<5;i++)k.oval(i%2?0xe8c9c0:band,.111+.01*sin(i*2),1.72+.02*cos(i*2.3),.052+.01*i,.014,.014,.014,HEAD,6)
 }
}
function boy(k,face,o,rand){
 for(const s of [-1,1]){
  k.loft(o.trousers,[[.105,.062,.072,.002,s*.088],[.5,.075,.08,0,s*.09],[.95,.098,.112,0,s*.082]],s>0?LEG:LEG+1,{n:11});shoe(k,s,0x573822)
  k.oval(0xf0e8d8,s*.167,1.379,-.004,.056,.058,.06)
 }
 k.loft(0xf0e8d8,[[.93,.178,.14],...chest],BODY,{n:20})
 k.loft(o.vest,chest.map(([y,w,d],i)=>[y,w+.009,d+.009,0,0,[.1,.1,.13,.32,.56,.67][i]]),BODY,{n:22,gap:.1})
 k.loft(0xf0e8d8,[[1.426,.179,.119],[1.477,.069,.074],[1.51,.062,.065]],BODY,{n:16,gap:.08,bend:(a,j)=>j?0:-.052*max(0,cos(a))})
 for(let j=0;j<4;j++)k.oval(0xb99655,-.043,1.066+.062*j,.149+j*.002,.007,.007,.005,BODY,6)
 k.patch(0xf6f1e4,[[.45,.2,.2],[.93,.186,.148],...chest],.5,1.024,()=>-1,()=>1,.02);k.loft(0xf6f1e4,[[.986,.206,.164],[1.029,.203,.163]],BODY,{n:18})
 swinging(k,-1,0xf0e8d8,0xf0e8d8);bent(k,1,0xf0e8d8,0xf0e8d8,skin,[.17,1.1,.2])
 k.loft(0xa07a48,[[.86,.13,.1,.12,.29],[.98,.18,.14,.12,.29],[1.01,.185,.145,.12,.29]],BODY,{n:16,fold:.02,folds:16});k.tube(0x8a6436,[[.29,1,.26,.009],[.28,1.15,.18,.009],[.28,1.16,.08,.009],[.29,1,-.01,.009]],BODY,5,10)
 for(let i=0;i<8;i++)k.oval([0xc98d4a,0xb87a3a][i%2],.29+.1*sin(i*2.4),1.03,.12+.085*cos(i*2.4),.055,.04,.04,BODY,7)
 head(k,face,{...o,child:true},rand)
 k.loft(o.hat,[[1.735,.108,.13,.004],[1.77,.13,.152,-.004],[1.8,.128,.146,-.012],[1.822,.05,.06,-.014],[1.823,.001,.001,-.014]],HEAD,{n:18,fold:.02,folds:6})
}
// Line infantry of the garrison: white tunic, light blue trousers, a shako.
function soldier(k,face,o,rand){
 const white=0xe9e6dc,blue=0x7f9cb8,cuff=0x9c3a34
 for(const s of [-1,1]){
  k.loft(blue,[[.1,.058,.07,.004,s*.088],[.5,.074,.08,0,s*.09],[.95,.097,.112,0,s*.082]],s>0?LEG:LEG+1,{n:12});shoe(k,s,0x302725)
  k.oval(white,s*.166,1.392,-.004,.064,.056,.064);k.oval(cuff,s*.17,1.438,-.004,.05,.012,.03);for(let j=0;j<6;j++)k.oval(0xc9a75e,s*.055,1.05+j*.06,.148+.012*sin(j*.6),.008,.008,.005,BODY,5)
 }
 k.loft(white,[[.7,.215,.178],[.86,.196,.158],[1.01,.176,.138]],SKIRT+1,{n:24,fold:.015,folds:7});k.loft(white,chest,BODY,{n:22})
 k.loft(cuff,[[1.45,.07,.072],[1.52,.062,.065]],BODY,{n:14});k.loft(0xf4f1e8,[[.985,.182,.144],[1.03,.179,.142]],BODY,{n:20});k.oval(0xc9a75e,0,1.008,.146,.026,.022,.008)
 for(const s of [-1,1])k.patch(0xf4f1e8,chest,1.03,1.43,t=>s*(.62-1.05*t),t=>s*(.84-1.05*t),.011)
 swinging(k,-1,white,cuff,skin);bent(k,1,white,cuff,skin,[.205,1.02,.17])
 // The musket stands at his right shoulder.
 k.tube(0x5f3f28,[[.225,.86,.17,.03],[.222,1.02,.165,.021],[.222,1.62,.12,.017]],BODY,7,6);k.tube(0x8d9296,[[.222,1.1,.172,.011],[.222,2.02,.1,.01]],BODY,6,1);k.tube(0xb9bfc2,[[.232,2.0,.1,.006],[.232,2.4,.07,.002]],BODY,5,1)
 head(k,face,o,rand)
 k.loft(0x191718,[[1.735,.106,.132,.002],[1.83,.107,.13,-.002],[1.945,.112,.132,-.008],[1.95,.1,.12,-.008],[1.946,.001,.001,-.008]],HEAD,{n:22});k.oval(0x191718,0,1.735,.13,.08,.009,.05,HEAD,12)
 k.oval(0xc9a75e,0,1.84,.127,.036,.042,.008,HEAD,12);k.oval(0xc9a75e,0,1.945,.122,.02,.032,.02,HEAD,10);k.loft(0xc9a75e,[[1.742,.108,.134,.002],[1.754,.108,.134,.002]],HEAD,{n:22})
}

const swing=`
 attribute float limb,grow;uniform vec4 gait;varying vec3 vRest;varying float vLimb,vGrow;
 #ifdef REACHING
 // Right arm first. Each quaternion turns a part of the arm around its joint.
 uniform vec4 upper[2],fore[2];
 vec3 turned(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
 vec4 share(vec4 q,float w){return normalize(mix(vec4(0.,0.,0.,1.),q,w));}
 #endif
 void figure(inout vec3 p,inout vec3 n){
  float s=sin(gait.x)*gait.y,c=cos(gait.x)*gait.y;
  if(limb>.5&&limb<2.5){
   float side=limb<1.5?1.:-1.,bend=.95*max(0.,side*c),knee=bend*(1.-smoothstep(.42,.62,p.y));
   // The shin folds back while the thigh swings ahead.
   float a=sin(knee),b=cos(knee);p.yz=vec2(.5,0.)+mat2(b,a,-a,b)*(p.yz-vec2(.5,0.));n.yz=mat2(b,a,-a,b)*n.yz;
   float turn=-.4*side*s-.3*bend;a=sin(turn);b=cos(turn);p.yz=vec2(.92,0.)+mat2(b,a,-a,b)*(p.yz-vec2(.92,0.));n.yz=mat2(b,a,-a,b)*n.yz;
  }else if(limb>2.5&&limb<4.5){
   #ifdef REACHING
   int i=limb<3.5?0:1;float out1=limb<3.5?1.:-1.,low=1.-smoothstep(1.05,1.19,p.y);
   vec3 joint=vec3(out1*.19,1.38,-.004),bow=vec3(out1*.236,1.12,-.008);
   vec4 part=share(fore[i],low);p=bow+turned(part,p-bow);n=turned(part,n);
   part=share(upper[i],smoothstep(.09,.18,abs(vRest.x)));p=joint+turned(part,p-joint);n=turned(part,n);
   #endif
   float side=limb<3.5?1.:-1.,turn=.36*side*s;
   float a=sin(turn),b=cos(turn);p.yz=vec2(1.4,0.)+mat2(b,a,-a,b)*(p.yz-vec2(1.4,0.));n.yz=mat2(b,a,-a,b)*n.yz;
  }else if(limb>4.5&&limb<5.5){
   float a=sin(gait.w),b=cos(gait.w);p.yz=vec2(1.52,-.01)+mat2(b,-a,a,b)*(p.yz-vec2(1.52,-.01));n.yz=mat2(b,-a,a,b)*n.yz;
   a=sin(gait.z);b=cos(gait.z);p.xz=mat2(b,-a,a,b)*p.xz;n.xz=mat2(b,-a,a,b)*n.xz;
  }else if(limb>6.5){
   float low=1.-smoothstep(.1,1.05,p.y);
   p.x+=.035*cos(gait.x-.7)*gait.y*low;p.z+=.06*low*s*clamp(p.x*4.,-1.,1.)-.03*gait.y*low;
  }
  p.y+=.022*(cos(gait.x*2.)-1.)*gait.y*step(2.5,limb+step(limb,.5)*9.);
 }
`
// Folds of the cloth, hair with a clean edge and a faint weave.
const surface=`
 uniform vec3 hair,tash;uniform float scarf;varying vec3 vRest;varying float vLimb,vGrow;
 float crease(vec3 p,float limb){
  float a=atan(p.x,p.z),side=abs(p.x);
  if(limb<.5)return (1.-smoothstep(1.3,1.42,p.y))*(1.-smoothstep(.22,.3,side))*(.0026*sin((p.y*.8-side*1.4)*48.+1.4*sin(a*3.))*smoothstep(.06,.15,side)+.0018*sin(p.y*45.+3.*sin(a*2.))*(1.-smoothstep(1.05,1.2,p.y)));
  if(limb<2.5)return .0034*sin(p.y*46.+1.8*sin(a*2.))*exp(-pow((p.y-.52)/.11,2.))+.0026*sin(p.y*60.+2.*sin(a*2.))*(1.-smoothstep(.2,.34,p.y));
  if(limb<4.5)return .003*sin(p.y*62.+1.8*sin(a*5.))*exp(-pow((p.y-1.14)/.11,2.));
  if(limb<6.5)return 0.;
  return .0022*sin(a*24.+2.*sin(p.y*5.))*smoothstep(.55,.95,p.y);
 }
`
function costume(gait,look,rand,reach){
 const hair={value:new T.Color(look.scarf??look.hair)},tash={value:new T.Vector3(look.moustache ? .033+.012*rand() : 0,2+7*rand(),.004+.004*rand())},scarf={value:+!!look.scarf}
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}),depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 for(const m of [material,depth]){
  const lit=m===material
  m.onBeforeCompile=shader=>{
   shader.uniforms.gait=gait
   if(reach)Object.assign(shader.uniforms,reach)
   shader.vertexShader=(reach?'#define REACHING\n':'')+swing+shader.vertexShader.replace(lit?'#include <beginnormal_vertex>':'#include <begin_vertex>',lit?`#include <beginnormal_vertex>
    vRest=position;vec3 posed=position;figure(posed,objectNormal);`:'vRest=position;vec3 transformed=position,facing=vec3(0.);figure(transformed,facing);')
   if(!lit)return
   Object.assign(shader.uniforms,{hair,scarf,tash})
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed=posed;vRest=position;vLimb=limb;vGrow=grow;')
   shader.fragmentShader=surface+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float near=1.-smoothstep(5.,18.,length(vViewPosition)),relief=near*crease(vRest,vLimb);
    float round=atan(vRest.x,vRest.z+.01),strand=.45*sin(round*113.+5.*sin(vRest.y*47.))+.35*sin(round*71.-7.*sin(vRest.y*29.+1.))+.3*sin(round*187.+vRest.y*160.),soft=.006+fwidth(vGrow);
    float grown=step(5.1,vLimb)*step(vLimb,5.4)*smoothstep(-soft,soft,vGrow+.045*(strand+.7*sin(vRest.x*610.+vRest.y*90.))*near*(1.-scarf));
    // Too fine for the vertices of these small heads: a moustache hanging a little at its ends.
    float mx=abs(vRest.x),my=vRest.y-1.6215+tash.y*mx*mx;
    float thick=tash.z*(1.-smoothstep(.012,max(.02,tash.x),mx))+.0008;
    if(tash.x>0.&&vLimb>5.1&&vLimb<5.4&&vRest.z>.06)grown=max(grown,(1.-smoothstep(thick,thick+.0022,abs(my)+.00065*sin(vRest.x*900.)))*(1.-smoothstep(tash.x-.005,tash.x,mx)));
    vec3 dyed=hair*mix(.95+.2*strand*near,.95+.07*sin(vRest.y*70.+vRest.z*30.),scarf);
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.+24.*relief),dyed,grown);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
    float det=dot(sx,r1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2));`)
  }
  m.customProgramCacheKey=()=>'townsfolk'+lit+!!reach
 }
 return {material,depth}
}

// Everyone on the square. kind, looks, size and the parts of the day they skip.
const cast=[
 [gentleman,{coat:0x2b2f3a,trousers:0x8d8778,vest:0x7a5a35,hair:0x4a3524,chops:true,cane:true}],
 [lady,{dress:0x6c7f8f,trim:0xe9e0cc,hair:0x4b3220,parasol:0xe6d9bd,shawl:0x8a3f39,flounce:true,ribbon:0x7a3440}],
 [lady,{dress:0x7a5a46,trim:0xd8c7a4,hair:0x6e4a2c,scarf:0xa94438,apron:true,basket:true}],
 [gentleman,{coat:0x54452f,trousers:0x4b4842,vest:0x8c8463,hair:0x8b8276,full:true,book:true,hat:0x3b3027,tall:.12}],
 [boy,{trousers:0x5a5346,vest:0x5e6b52,hair:0x8a5a2e,hat:0xf2ecdd,size:.82,brisk:true}],
 [gentleman,{coat:0x3d4a3a,trousers:0x77705f,vest:0xb49a63,hair:0x2f221a,moustache:true,cane:true}],
 [lady,{dress:0x8f6d7d,trim:0xeadfd0,hair:0x2e2018,shawl:0xd9cdb2,bonnet:0xcdb27a,ribbon:0x4c6a78,flounce:true}],
 [lady,{dress:0x47586b,trim:0xcfc0a0,hair:0x7a5a38,scarf:0xd9c9a4,apron:true,basket:true}],
 [gentleman,{coat:0x6a5a48,trousers:0x3f3a36,vest:0x4a5560,hair:0x55402c,cap:true,short:true,hat:0x3e3a34,moustache:true,brisk:true}],
 [gentleman,{coat:0x23222a,trousers:0x5e6068,vest:0xc9bfa6,hair:0xa39b8e,chops:true,moustache:true,cane:true,tall:.185}],
 [lady,{dress:0xb59a6d,trim:0xf0e6d2,hair:0x96673a,parasol:0x8fa39a,bonnet:0xe3cf9c,ribbon:0x5d7a62}],
 [boy,{trousers:0x4a4f58,vest:0x7a4436,hair:0x4a3020,hat:0x54606a,size:.78,brisk:true}],
 [gentleman,{coat:0x5b4a5a,trousers:0x8a8574,vest:0xc2a56a,hair:0x3a2a1e,chops:true,cane:true}],
 [lady,{dress:0x5f7a68,trim:0xe6dcc4,hair:0x5a3a24,shawl:0xb98a4a,bonnet:0xd6c08c,ribbon:0x8a3f39,flounce:true}],
 [gentleman,{coat:0x7a6a52,trousers:0x4a453e,vest:0x5a4a3c,hair:0x7a6248,cap:true,short:true,hat:0x4a4038,full:true}],
 [lady,{dress:0x6b4a3e,trim:0xd9c9a6,hair:0x8b8276,scarf:0x4c6a78,apron:true,basket:true}],
 [lady,{dress:0xa9826a,trim:0xf0e4cf,hair:0x35241a,parasol:0xd9b9a4,bonnet:0xe0cfa2,ribbon:0x6c4a6a}],
 [gentleman,{coat:0x2f3b46,trousers:0x7d7868,vest:0x8a4a3a,hair:0x8a5a30,moustache:true,book:true}]
]
// Places people walk between and which of them are joined. A third number is the
// direction in which someone may stop to look at something.
export const spots={a:[-29,-17],b:[-13,-17],c:[-2,-17],d:[4,-17.2],e:[4.4,-9.2],f:[11.4,-7.6],g:[19.4,-6.9],h:[22.5,-1],i:[21.5,6],j:[17,13],k:[13.5,19.5],l:[5,20],m:[1,18],n:[-7.6,13.8],o:[-10,8.5],p:[-19,6],q:[-12,3],r:[-27.5,-4],s:[-9.6,-.6],t:[-8.9,-8],u:[24,43],v:[-2,-25],w:[-37,-4],x:[30,-1],y:[-26,.6],z:[-14.6,-6.5],A:[-12,8],B:[-16.4,1.6],C:[19,27],D:[24,33],E:[-12.4,19.4]}
export const ways='ab bc cd de ef fg gh hi ij jk kl lm mn no oq py yr ra qs st tb cv rw hx bz zt zs zB yB Bq pA An kC lC jC CD Du nE'.split(' ')
const stops={t:PI/2,z:-PI/2,o:-2.2,e:2.3,r:1.9,q:-2.6,n:-.6,k:-2.8,b:PI}

export async function townsfolk(scene){
 const faces=await heads(),people=[],root=new T.Group();root.name='townsfolk';scene.add(root)
 const next=Object.fromEntries(Object.keys(spots).map(k=>[k,ways.filter(w=>w.includes(k)).map(w=>w.replace(k,''))]))
 function person([build,look],seed){
  const rand=dice(seed),features=dice(seed*7919),k=tailor()
  build(k,faces[build===lady?'woman':'man'],look,features)
  const gait={value:new T.Vector4(rand()*6,0,0,0)},reach=look.reaching?{upper:{value:[new T.Vector4(0,0,0,1),new T.Vector4(0,0,0,1)]},fore:{value:[new T.Vector4(0,0,0,1),new T.Vector4(0,0,0,1)]}}:null,{material,depth}=costume(gait,look,features,reach),mesh=new T.Mesh(k.sew(1),material),size=(look.size??(build===lady?.93:.985))*(.98+.04*rand())
  mesh.scale.setScalar(size);mesh.customDepthMaterial=depth;mesh.castShadow=mesh.receiveShadow=true;mesh.name=build.name
  // Swinging arms may leave the bounds of the resting figure.
  mesh.geometry.computeBoundingSphere();mesh.geometry.boundingSphere.radius*=1.15
  root.add(mesh)
  return {mesh,reach,gait:gait.value,size,rand,p:mesh.position,yaw:0,pace:0,speed:(look.brisk?1.42:build===lady?1:1.14)*(.94+.12*rand()),rest:0,lane:.28+.3*rand()}
 }
 const ids=Object.keys(spots)
 for(const [i,who] of cast.entries()){
  const one=person(who,77+i*131);one.from=ids[(i*5+3)%19];one.to=next[one.from][i%next[one.from].length]
  const [a,b]=spots[one.from],[c,d]=spots[one.to],t=.15+.7*one.rand()
  one.p.set(lerp(a,c,t),0,lerp(b,d,t));one.yaw=atan2(c-a,d-b);people.push(one)
 }
 // Two friends talk by the column and a soldier stands in front of the guard.
 const talk=[[gentleman,{coat:0x3a3342,trousers:0x6d675a,vest:0x9a8a5c,hair:0x6a4a30,moustache:true,book:true},-24.75,-9.6,1.05],[gentleman,{coat:0x4d5a5c,trousers:0x3c3833,vest:0x7d4436,hair:0x37281e,chops:true,cane:true,hat:0x2a2624},-23.75,-9.25,-1.9]].map(([kind,look,x,z,yaw],i)=>{const one=person([kind,look],900+i*37);one.p.set(x,0,z);one.yaw=yaw;one.still=true;people.push(one);return one})
 const guard=person([soldier,{hair:0x4a3524,moustache:true}],1313);guard.p.set(-3.3,0,10.15);guard.yaw=-.5;guard.still=true;guard.sentry=true;people.push(guard)
 let share=1,limit=1
 function choose(){
  // The sentry never leaves. Of the others fewer come early, late and on weak devices.
  const n=Math.round(cast.length*share*limit)
  people.forEach((one,i)=>{one.mesh.visible=one.sentry||one.guest||(talk.includes(one)?share>.5:i<n)})
 }
 onQuality(({canopy,shafts})=>{limit=shafts?canopy?1:.85:.6;choose()})
 const here=()=>people.filter(o=>o.mesh.visible)
 // Story people and the camera of a scene, who are not part of the crowd.
 const others=[]
 // Onlookers: [x,z] places and the point everybody looks at. The nearest
 // people come, whoever is far away starts closer by. now puts them there.
 function gather(places,[lx,lz],now=false){
  for(const [x,z] of places){
   const one=people.filter(o=>o.mesh.visible&&!o.still&&!o.goal).sort((a,b)=>hypot(a.p.x-x,a.p.z-z)-hypot(b.p.x-x,b.p.z-z))[0]
   if(!one)return
   one.goal={x,z,yaw:atan2(lx-x,lz-z)};one.rest=0;one.held=0
   const dx=one.p.x-x,dz=one.p.z-z,d=hypot(dx,dz)
   if(now){one.p.set(x,0,z);one.yaw=one.goal.yaw}
   else if(d>9){const a=x+dx/d*8,b=z+dz/d*8;if(walkable(a,b,.3)&&free(a,b))one.p.set(a,0,b)}
  }
 }
 function scatter(){for(const one of people)one.goal=null}
 // Points of a way that has to stay free, or null. Whoever stands on it steps
 // off, whoever wants to cross it waits beside it.
 let way=null
 function clearing(points){way=points}
 function yielding(one,aim){
  let near=1.3,point=null
  for(const p of way){const d=hypot(one.p.x-p.x,one.p.z-p.z);if(d<near){near=d;point=p}}
  if(!point)return null
  const x=one.p.x-point.x,z=one.p.z-point.z
  if(near<.95)return [near>.05?atan2(x,z):one.yaw+PI/2,1]
  return x*sin(aim)+z*cos(aim)<0?[atan2(-x,-z),0]:null
 }
 // Would a step bring him into somebody? Walking away from people is fine.
 const blocked=(from,x,z,gap=.5)=>here().some(o=>{const d=hypot(o.p.x-x,o.p.z-z);return d<gap&&d<hypot(o.p.x-from.x,o.p.z-from.z)})
 let clock=0
 function update(dt,player){
  clock+=dt
  const all=here()
  for(const one of all){
   const px=player.x-one.p.x,pz=player.z-one.p.z,close=hypot(px,pz)
   let wish=0,aim=one.yaw
   if(!one.still){
    const [ax,az]=spots[one.from],[bx,bz]=spots[one.to],l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l
    // Everybody keeps to the right of the line between two places.
    const gx=one.goal?.x??bx-uz*one.lane,gz=one.goal?.z??bz+ux*one.lane,dx=gx-one.p.x,dz=gz-one.p.z,left=hypot(dx,dz)
    if(one.goal&&left<.3)aim=one.goal.yaw
    else if(one.rest>0){one.rest-=dt;aim=stops[one.from]??one.yaw}
    else{
     aim=atan2(dx,dz);wish=1
     // Step aside before someone who stands or comes the other way.
     for(const other of [...all,...others,null]){
      if(other===one)continue
      const ox=(other?other.p.x:player.x)-one.p.x,oz=(other?other.p.z:player.z)-one.p.z,d=hypot(ox,oz)
      if(d>1.9||d<.001)continue
      const ahead=(ox*sin(aim)+oz*cos(aim))/d
      if(ahead>.55){aim+=.75*(1-d/1.9)*(ox*cos(aim)-oz*sin(aim)>0?-1:1);if(d<.85&&(!other||other.mesh.id>one.mesh.id&&!other.still&&other.rest<=0))wish=other?.35:0}
     }
     if(left<.45&&!one.goal){
      const at=one.to,choice=next[at].filter(k=>k!==one.from)
      one.to=choice.length?choice[choice.length*one.rand()|0]:one.from;one.from=at
      if(stops[at]!==undefined&&one.rand()<.45)one.rest=4+7*one.rand()
     }
    }
   }
   const given=way&&!one.still&&yielding(one,aim)
   if(given)[aim,wish]=given
   one.pace=damp(one.pace,wish,wish?3:6,dt)
   const turn=atan2(sin(aim-one.yaw),cos(aim-one.yaw));one.yaw+=max(-2.6*dt,min(2.6*dt,turn*min(1,6*dt)*1.4))
   const step=one.pace*one.speed*dt,x=one.p.x+sin(one.yaw)*step,z=one.p.z+cos(one.yaw)*step
   if(step&&(hypot(player.x-x,player.z-z)>.62||hypot(player.x-x,player.z-z)>close)){
    // Nobody walks through anybody, only away from them.
    const crowded=[...all,...others].some(o=>o!==one&&hypot(o.p.x-x,o.p.z-z)<min(.5,hypot(o.p.x-one.p.x,o.p.z-one.p.z)))
    if(crowded)one.pace*=.5
    else if(walkable(x,z,.2)){one.p.x=x;one.p.z=z}
    // Slide along whatever is in the way.
    else if(walkable(x,one.p.z,.2))one.p.x=x
    else if(walkable(one.p.x,z,.2))one.p.z=z
    else one.pace*=.5
   }
   // Whoever gets nowhere for a while turns back, unless Šebestián is in the way.
   const moved=hypot(one.p.x-(one.lx??0),one.p.z-(one.lz??0));one.lx=one.p.x;one.lz=one.p.z
   one.held=!one.still&&one.rest<=0&&wish&&moved<.25*one.speed*dt&&close>1.2?(one.held??0)+dt:0
   if(one.held>1.6){one.held=0
    // An onlooker who cannot get any closer watches from where he is.
    if(one.goal)Object.assign(one.goal,{x:one.p.x,z:one.p.z})
    else [one.from,one.to]=[one.to,one.from]
   }
   one.gait.x+=step/one.size*2*PI/1.42;one.gait.y=one.pace
   // People look at the man with the green case, the sentry only ahead.
   const toward=atan2(sin(atan2(px,pz)-one.yaw),cos(atan2(px,pz)-one.yaw)),notice=one.sentry?0:(1-smoothstep(close,2.5,5))*(abs(toward)<1.5?1:0)
   one.gait.z=damp(one.gait.z,notice*max(-.95,min(.95,toward))+(1-notice)*.22*sin(clock*.5+one.size*300),4,dt)
   one.gait.w=.035*sin(clock*1.7+one.size*500)+(one.still&&!one.sentry&&(!one.guest||one.talking)?.07*max(0,sin(clock*2.6+one.yaw*3)):0)-(one.bowed??0)
   one.mesh.rotation.y=one.yaw
   // A loose hat sits on the head and follows it.
   if(one.wears)crown(one).decompose(one.wears.position,one.wears.quaternion,one.wears.scale)
  }
 }
 // Where a hat belongs on somebody's head, with the same turns as in the shader.
 const place=new T.Matrix4(),nodding=new T.Matrix4(),upright=new V(0,1,0),facing=new T.Quaternion(),large=new V()
 function crown({p,yaw,size,gait}){
  place.compose(large.copy(p).setY(p.y+size*.022*(cos(gait.x*2)-1)*gait.y),facing.setFromAxisAngle(upright,yaw+gait.z),new V(size,size,size))
  return place.multiply(nodding.makeRotationX(-gait.w).setPosition(0,1.52,-.01)).multiply(nodding.makeTranslation(0,.222,.01))
 }
 // Leads the palms of a guest made with `reaching` to points in the world, the
 // right one is first and lies at his +x. f from 0 to 1 blends it in.
 const to=new V(),pole=new V(),along=new V(),limbTo=new V(),q1=new T.Quaternion(),q2=new T.Quaternion(),none=new T.Quaternion(),pole2=new T.Quaternion()
 function lead(one,points,f=1){
  one.mesh.rotation.y=one.yaw;one.mesh.updateMatrixWorld(true)
  for(const [i,s] of [[0,1],[1,-1]]){
   const A=new V(s*.19,1.38,-.004),B=new V(s*.236,1.12,-.008),C=new V(s*.231,.842,.098)
   if(!points)f=0
   else{
    const U=A.distanceTo(B),L=B.distanceTo(C)
    to.copy(one.mesh.worldToLocal(along.copy(points[i]))).sub(A)
    const d=min(to.length(),U+L-.006);along.copy(to).normalize()
    const near=(d*d+U*U-L*L)/(2*d)
    pole.set(s*.75,-.6,.1);pole.addScaledVector(along,-pole.dot(along)).normalize()
    limbTo.copy(along).multiplyScalar(near).addScaledVector(pole,sqrt(max(0,U*U-near*near)))
    q1.setFromUnitVectors(pole.copy(B).sub(A).normalize(),to.copy(limbTo).normalize())
    q2.setFromUnitVectors(pole.copy(C).sub(B).normalize(),along.multiplyScalar(d).sub(limbTo).normalize()).premultiply(pole2.copy(q1).invert())
   }
   for(const [q,u] of [[q1,one.reach.upper],[q2,one.reach.fore]]){if(!points)q.identity();q.slerp(none.identity(),1-f);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);u.value[i].set(q.x,q.y,q.z,q.w)}
  }
 }
 const free=(x,z)=>here().every(o=>hypot(o.p.x-x,o.p.z-z)>.45)
 // Somebody of the story who looks like the crowd and stands still.
 function guest(kind,look,x,z,yaw,seed){const one=person([{gentleman,lady}[kind],look],seed);one.p.set(x,0,z);one.yaw=yaw;one.still=one.guest=true;people.push(one);return one}
 return {update,free,people,others,guest,lead,crown,gather,scatter,clearing,blocked,crowd(part){share=part;choose()},get count(){return here().length}}
}
