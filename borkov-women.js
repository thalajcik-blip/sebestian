// The three grown women of Borkov. They share the body of the village women,
// but each has a face, hair, kerchief and clothes of her own, so that none of
// them looks like the neighbour from Blažovice. Paní Pilná is a gaunt widow in
// a dark jacket, her black kerchief pushed back from tightly combed hair.
// Rézka is round and rosy, her brick-red kerchief tied in two horns over the
// forehead. Baruša is tiny and bent, white-haired and wrinkled, her kerchief
// tied under the chin.
import * as T from 'three'
import {tailored,complexion,bend} from './village-cloth.js'
import {pieces} from './summer-lads.js'

const {sin,cos,PI,abs,min,max,sqrt}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const bell=x=>Math.exp(-x*x)

// What villager() gets for each of them. It leaves out what own() sews.
export const looks={
 pilna:{kerchief:false,laces:false,vest:false,skirt:0x26252b,belt:0x2c2b31,apron:'#5d6470',size:[.82,.92,.92]},
 rezka:{kerchief:false,laces:false,vest:0x5b6a3c,skirt:0x4a3326,belt:0xb08a3e,apron:'#4f6a86',size:[.94,.9,1.03]},
 barusa:{kerchief:false,laces:false,vest:0x44414b,skirt:0x2b2a31,belt:0x3a3842,apron:'#6d5560',size:[.8,.86,.92],stoop:.26}
}
// Metres unless said otherwise. jaw, nose and mouth widen as a share, hollow
// sinks the cheek and bone lifts it, pale takes the red from the lips, tip is the end of the nose [up, forward],
// lips [corners up, back], chin [up, forward], brow [up, inner end up, thickness].
const faces={
 pilna:{jaw:-.1,hollow:.0065,bone:.003,nose:-.06,tip:[-.004,.005],mouth:-.07,lips:[-.0028,.0008],chin:[-.004,.002],brow:[-.0015,-.003,1.05],lid:.0012,skin:[.97,.9,.84],flush:.02,ring:.2,pale:.6,hair:0x2b221f,age:.42},
 rezka:{jaw:.055,hollow:-.003,bone:.006,nose:.05,tip:[.0022,.0015],mouth:.12,lips:[.0034,0],chin:[.004,.002],brow:[.004,.0015,.95],lid:0,skin:[1.02,.95,.88],flush:.17,ring:0,pale:.15,hair:0x7a3f1e,age:.08},
 barusa:{jaw:-.03,hollow:.0085,bone:.0035,nose:.12,tip:[-.0065,.006],mouth:-.12,lips:[.0012,.0055],chin:[.006,.008],brow:[-.001,.002,.8],lid:.0022,skin:[.95,.87,.79],flush:.06,ring:.12,pale:.7,hair:0xa9a49b,age:1}
}
function features(face,o){
 const lining=face.children[0],tone=new T.Color(o.hair)
 for(const g of [face.geometry,lining.geometry]){
  const {position:p,color:c}=g.attributes,own=g===face.geometry
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=abs(x),front=smoothstep(z,-.03,.06)
   if(!front)continue
   const jowl=bell((y-1.588)/.034)*smoothstep(u,.012,.06),cheek=bell((u-.05)/.026)*bell((y-1.64)/.02),sunk=bell((u-.052)/.02)*bell((y-1.606)/.022)
   const nose=bell(u/.02)*bell((y-1.642)/.015),tip=bell(u/.017)*bell((y-1.638)/.013),mouth=bell((y-1.602)/.017)*bell(u/.036)
   const corner=bell((u-.026)/.012)*bell((y-1.602)/.012),chin=bell(u/.034)*bell((y-1.553)/.017)
   const r=c.getX(i),n=c.getY(i),b=c.getZ(i),brow=own&&y>1.683&&y<1.722&&z>.05&&r<.2&&n<.16
   p.setX(i,x*(1+front*(o.jaw*jowl+.03*cheek*(o.bone>0)-1.6*max(0,o.hollow)*sunk/.05+o.nose*nose+o.mouth*mouth)))
   p.setY(i,y+front*(o.tip[0]*tip+o.lips[0]*corner+o.chin[0]*chin))
   p.setZ(i,z+front*(o.bone*cheek-o.hollow*sunk+o.tip[1]*tip-o.lips[1]*mouth+o.chin[1]*chin))
   if(!own)continue
   if(brow){
    p.setY(i,1.7+(y-1.7)*o.brow[2]+o.brow[0]+o.brow[1]*bell((u-.016)/.014));c.setXYZ(i,tone.r,tone.g,tone.b)
   }else if(i<face.userData.skinVertices){
    // Heavy lids come down over the outer half of the eye.
    p.setY(i,p.getY(i)-o.lid*bell((u-.04)/.018)*bell((y-1.688)/.007))
    const ring=o.ring*bell((u-.034)/.019)*bell((y-1.66)/.01),rosy=o.flush*cheek+.3*o.flush*tip,k=smoothstep(z,-.02,.035)
    const lip=o.pale*smoothstep(r/(n+.001),1.75,2.4)*bell((y-1.602)/.022)*(u<.045),r1=lerp(r,.56,lip),n1=lerp(n,.3,lip),b1=lerp(b,.225,lip)
    c.setXYZ(i,r1*lerp(1,o.skin[0],k)*(1-.7*ring),n1*lerp(1,o.skin[1]-rosy,k)*(1-ring),b1*lerp(1,o.skin[2]-rosy,k)*(1-.8*ring))
   }
  }
  g.computeVertexNormals()
 }
}
// Wrinkles drawn from the place on the face at rest, age 0 to 1.
const lines=`
uniform float age;
float fine(float d,float w){return exp(-d*d/(w*w));}
float part(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float wrinkles(vec3 p){
 vec2 q=vec2(abs(p.x),p.y);float s=p.x<0.?-1.:1.,h=0.;
 float fore=smoothstep(1.708,1.718,q.y)*(1.-smoothstep(.045,.07,q.x));
 h+=.8*fore*pow(.5+.5*cos((q.y+.0016*sin(q.x*95.+s))*640.),5.);
 h+=.8*fine(q.x-.0065,.0014)*smoothstep(1.682,1.69,q.y)*(1.-smoothstep(1.704,1.714,q.y));
 vec2 d=q-vec2(.047,1.676);float r=length(d);
 h+=.9*pow(.5+.5*cos(atan(d.y,d.x)*11.+.6*s),4.)*smoothstep(.007,.012,r)*(1.-smoothstep(.02,.032,r))*step(0.,d.x);
 vec2 e=(q-vec2(.034,1.672))*vec2(.62,1.);
 h+=.8*(fine(length(e)-.0135,.0014)+.7*fine(length(e)-.0185,.0013))*smoothstep(.002,.007,-e.y);
 h+=1.2*fine(part(q,vec2(.017,1.646),vec2(.031,1.618)),.0022)+1.1*fine(part(q,vec2(.031,1.618),vec2(.036,1.596)),.0021);
 h+=.9*fine(part(q,vec2(.03,1.594),vec2(.031,1.568)),.0019);
 float cheek=smoothstep(.036,.046,q.x)*smoothstep(1.565,1.58,q.y)*(1.-smoothstep(1.645,1.66,q.y));
 float bow=q.x*1.5-q.y*.55+.004*sin(q.y*95.+2.*s)+.002*sin(q.y*230.+q.x*60.);
 h+=.6*cheek*smoothstep(.35,1.,age)*pow(.5+.5*cos(bow*430.),4.)*(.55+.45*sin(q.y*170.+q.x*90.+s));
 float lip=smoothstep(1.576,1.584,q.y)*(1.-smoothstep(1.618,1.626,q.y))*(1.-smoothstep(.02,.028,q.x));
 h+=.5*lip*pow(.5+.5*cos(p.x*1050.+1.5*sin(q.y*210.)),4.);
 h+=.6*fine(part(q,vec2(0.,1.578),vec2(.014,1.575)),.002);
 return min(h,1.4)*smoothstep(.02,.055,p.z);
}
`
function aged(face,age){
 const m=face.material=face.material.clone(),years={value:age}
 complexion(m,{key:'aged',pars:lines,dye:'float crease=age*wrinkles(vRest),relief=-.0011*crease;diffuseColor.rgb*=1.-crease*vec3(.2,.3,.34);'})
 const before=m.onBeforeCompile
 m.onBeforeCompile=shader=>{before(shader);shader.uniforms.age=years;shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',bend)}
}

function pattern(size,paint,repeat){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.repeat.set(...repeat);map.anisotropy=4
 return map
}
// Dots or sprigs of a second colour on the ground of a kerchief.
const sprigs=(ground,dot,r,repeat)=>pattern(64,x=>{x.fillStyle=ground;x.fillRect(0,0,64,64);x.fillStyle=dot;for(const [u,v] of [[16,16],[48,48]])for(let i=0;i<(r>2?5:1);i++){const a=i*PI*.4;x.beginPath();x.arc(u+(r>2?5*cos(a):0),v+(r>2?5*sin(a):0),r,0,7);x.fill()}},repeat)
function cloth(parent,n,m,at,material,name){
 const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.setXYZ(j*(n+1)+i,...at(i/n,j/m))
 g.computeVertexNormals();const o=new T.Mesh(g,material);o.castShadow=o.receiveShadow=true;o.name=name;parent.add(o);return o
}
// A place on the head: a runs around from the face, phi down from the crown.
function skull(a,phi,r){
 const f=cos(a),back=(1-f)/2
 return [(.1+r+.012*back)*sin(phi)*sin(a),.141+(.15+r)*cos(phi),(.139+r+.026*back)*sin(phi)*f-.012*back]
}
const hairline=a=>{const b=(1-cos(a))/2;return 1.17+1.42*b-.2*sin(a)**2+.2*bell((abs(a)-.85)/.34)}
// Hair combed from a parting under the cloth, up to the line `upto`.
function combed(head,dark,light,upto,wave=0,round=1){
 const k=pieces(),g=k.sheet(0xffffff,160,18,(u,t)=>{
  const a=(2*PI*u-PI)*round,comb=.0022*sin(26*sqrt(abs(a))+9*t)*(1-t),part=.006*bell(a/.045)
  return skull(a,lerp(hairline(a),upto(a)*.8,t),.004+.007*sin(PI*min(1,.12+t))**.7+comb-part+wave*sin(9*abs(a)+7*t)*(1-t))
 })
 const c=g.attributes.color,tone=new T.Color(),d=new T.Color(dark),l=new T.Color(light)
 for(let i=0;i<c.count;i++){
  const a=(2*PI*(i%161)/160-PI)*round,t=(i/161|0)/18
  tone.copy(d).lerp(l,.38+.38*sin(52*sqrt(abs(a))+13*t));if(abs(a)<.022)tone.set(0xb98a72)
  tone.toArray(c.array,i*3)
 }
 k.build(head,'hair-own')
}
// A small neckerchief wound once around the neck and tied in front.
function muffled(k,color,dark,tied=true){
 k.sheet(color,64,10,(u,t)=>{const a=2*PI*u-PI,r=.004*sin(5*a+9*t)+.013*sin(PI*t),w=lerp(.072,.128,t*t)+r;return [w*sin(a),lerp(.6,.505,t)-.018*cos(a)*t-.012*(1+cos(a))*(1-t),.006+(w*.98+.012*t)*cos(a)]})
 if(!tied)return
 k.ball(dark,0,.522,.132,.02,.017,.014,10)
 for(const s of [-1,1])k.sheet(color,5,8,(u,t)=>[s*(.006+.05*t)+(u-.5)*(.02+.035*t),.518-.085*t-.012*abs(u-.5)*t,.138+.035*sin(PI*.55*t)+.004*sin(u*7)])
}
const woven=o=>new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide,...o})

function pilna(root,body,head){
 const edge=a=>{const b=(1-cos(a))/2;return .74+1.78*b-.08*sin(a)**2},black=woven({color:0x3e3c45})
 combed(head,0x2b2320,0x85807c,edge)
 cloth(head,128,26,(u,t)=>{
  const a=2*PI*u-PI,b=(1-cos(a))/2
  return skull(a,edge(a)*(1-t),.0135+.0035*b+.0022*sin(17*a+9*t)*(1-t)*smoothstep(t,0,.1)+.003*bell((t-.04)/.03))
 },black,'kerchief')
 // The hair is knotted low under the cloth, two short ends hang from it.
 const k=pieces()
 k.ball(0x35333b,0,.052,-.148,.047,.042,.034,14);k.ball(0x2a282f,0,.012,-.158,.017,.014,.014,10)
 for(const s of [-1,1])k.ribbon(0x35333b,[[.004*s,.012,-.163],[.022*s,-.035,-.176],[.038*s,-.095,-.17]],.04,[.9,.15*s,.3])
 k.build(head,'kerchief-knot')
 // A widow's jacket buttoned up to the neck, a grey neckerchief tucked into it.
 const wool=woven({color:0x4b4751}),rows=[[-.075,.23,.18],[-.02,.214,.16],[.067,.214,.158],[.162,.2,.158],[.27,.208,.176],[.35,.216,.176],[.43,.204,.158],[.49,.18,.122],[.53,.112,.092],[.556,.088,.08]]
 cloth(body,72,rows.length-1,(u,t)=>{const j=Math.round(t*(rows.length-1)),[y,w,d]=rows[j],a=-2*PI*u,k=1+(j<2?.03*sin(14*a):0);return [w*sin(a)*k,y,d*cos(a)*k]},tailored(wool,'vest',true),'jacket')
 for(const s of [-1,1])root.getObjectByName('sleeve'+s).material=tailored(woven({color:0x4b4751}),'sleeve',true)
 root.getObjectByName('collar').visible=false
 const own=pieces()
 for(const [y,z] of [[.02,.166],[.1,.163],[.18,.166],[.26,.18],[.34,.18],[.41,.168]])own.ball(0x15141a,0,y,z,.0085,.0085,.005,8)
 muffled(own,0x8b8790,0x6b6872)
 own.build(body,'neckerchief')
}
function rezka(root,body,head){
 const edge=a=>{const b=(1-cos(a))/2;return .93+1.5*b-.14*sin(a)**2}
 combed(head,0x5e2f18,0xb06a35,edge,.0035)
 const red=woven({map:sprigs('#9c4030','#ecd3a4',2.1,[8,4])}),plain=0x8f3a2c
 cloth(head,128,26,(u,t)=>{
  const a=2*PI*u-PI,b=(1-cos(a))/2,puff=.02*b*sin(PI*min(1,t*1.2))
  return skull(a,edge(a)*(1-t),.0145+puff+.003*sin(13*a+11*t)*(1-t)*smoothstep(t,0,.1)+.004*bell((t-.05)/.035))
 },red,'kerchief')
 // Tied "na rožky": the knot above the forehead with two ends like small horns.
 const k=pieces(),[x,y,z]=skull(0,.78,.026)
 k.ball(plain,x,y,z,.021,.017,.016,12)
 for(const s of [-1,1]){
  const c=new T.CatmullRomCurve3([[.008*s,y,z],[.036*s,y+.03,z+.006],[.075*s,y+.044,z-.004],[.105*s,y+.032,z-.016]].map(v=>new V(...v)))
  k.sheet(plain,8,14,(u,t)=>{const q=c.getPoint(t),w=.05*sin(PI*min(1,.22+.8*t))*(u-.5);return [q.x-.3*s*w,q.y+.9*w,q.z+.012*sin(PI*u)+.25*w]})
  // Rolled cloth from the knot along the hairline.
  k.cord(plain,.0095,[0,.35,.8,1.25,1.6].map(a=>skull(s*a,edge(a)-.02-.14*bell(a/.25),.017)),20)
  // Hair that never stays where it was combed.
  for(let i=0;i<4;i++){const a=s*(1.12+.07*i),q=skull(a,hairline(a)-.12,.012);k.cord([0x9a5a2c,0x7a4322][i%2],.0017,[q,[q[0]+.007*s,q[1]-.03,q[2]+.01-.003*i],[q[0]+.001*s,q[1]-.055-.006*i,q[2]+.013],[q[0]+.008*s,q[1]-.073-.006*i,q[2]+.007]],14)}
 }
 k.build(head,'kerchief-knot')
 // Checked sleeves, brass hooks on the bodice and red beads.
 const check=pattern(64,x=>{x.fillStyle='#ece4d2';x.fillRect(0,0,64,64);x.fillStyle='rgba(92,120,152,.5)';x.fillRect(0,0,26,64);x.fillRect(0,0,64,26)},[16,14]),linen=tailored(woven({map:check}),'sleeve')
 for(const s of [-1,1]){
  const m=root.getObjectByName('sleeve'+s),g=m.geometry=m.geometry.clone(),p=g.attributes.position,uv=new Float32Array(p.count*2)
  for(let i=0;i<p.count;i++){uv[2*i]=Math.atan2(p.getZ(i),p.getX(i)-s*.215)/(2*PI)*.55;uv[2*i+1]=p.getY(i)*1.7}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));m.material=linen
 }
 const own=pieces()
 for(let i=0;i<21;i++){const a=(i/20-.5)*1.1;own.ball(0xb03a2a,.09*sin(a),.548-.026*cos(a),.014+.088*cos(a),.0085,.0085,.0085,8)}
 own.build(body,'beads')
}
function barusa(root,body,head){
 const edge=a=>{const b=(1-cos(a))/2;return .95+1.4*b-.1*sin(a)**2}
 combed(head,0xa8a39a,0xf1ede4,a=>.84*edge(a),0,.62)
 // From the forehead over the ears down under the chin, like a small hood.
 const grey=woven({map:sprigs('#67626f','#c5c0cc',1.7,[9,6])}),dark=0x5b5664
 const front=new V(0,-.12,1).normalize(),side=new V(1,0,0),up=new V().crossVectors(front,side),d=new V()
 cloth(head,128,30,(u,v)=>{
  const a=2*PI*u,th=lerp(.98+.06*bell((cos(a)-1)/.2),PI,v),low=smoothstep(-cos(a),.2,1)
  d.set(0,0,0).addScaledVector(front,cos(th)).addScaledVector(side,sin(th)*sin(a)).addScaledVector(up,sin(th)*cos(a))
  const back=smoothstep(-d.z,0,.8),fold=1+(.016*sin(a*11+v*5)+.008*sin(a*23))*sin(PI*min(1,v*1.4))
  return [d.x*.13*fold*(1-.16*low*(1-back)),.134+d.y*(d.y>0?.166:.17+.03*back)*fold,-.014+d.z*(.16+.018*back)*fold]
 },grey,'kerchief')
 const k=pieces()
 k.ball(dark,0,-.03,.09,.019,.016,.015,12)
 for(const s of [-1,1])k.sheet(dark,6,12,(u,t)=>{const w=(.016+.05*t)*(u-.5);return [s*(.006+.05*t)+w,-.038-.1*t-.012*abs(u-.5)*t,.088+.03*sin(PI*.6*t)+.006*sin(u*7)]})
 // A few white hairs at the temples.
 for(const s of [-1,1])for(let i=0;i<5;i++){const a=s*(.95+.08*i),q=skull(a,hairline(a)-.1,.01);k.cord([0xf4f0e8,0xcfc9bf][i%2],.0013,[q,[q[0]+.002*s,q[1]-.026,q[2]+.007],[q[0]-.003*s,q[1]-.05-.004*i,q[2]+.005]],8)}
 k.build(head,'kerchief-knot')
 for(const s of [-1,1])root.getObjectByName('sleeve'+s).material=tailored(woven({color:0x5a5662}),'sleeve',true)
 root.getObjectByName('collar').visible=false
 const own=pieces();muffled(own,0x6f5a66,0x574650,false);own.build(body,'neckerchief')
}
const dress={pilna,rezka,barusa}
export function own(root,id){
 const face=root.getObjectByName('head'),head=face.parent,body=root.getObjectByName('shirt').parent,o=faces[id]
 features(face,o);aged(face,o.age);dress[id](root,body,head)
 // The hands are as old and weathered as the face.
 const [r,g,b]=o.skin
 for(const s of [-1,1])root.getObjectByName('forearm'+s).parent.traverse(m=>{
  const c=m.isMesh&&m.material.color;if(!c||m.material.map||c.r<.6||c.b>c.r*.9)return
  m.material=m.material.clone();m.material.color.setRGB(c.r*r,c.g*g,c.b*b)
 })
 return root
}
