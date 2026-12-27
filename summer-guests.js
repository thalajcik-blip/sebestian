// Everybody in the tavern of chapter II is somebody: Jakub gone to seed, the
// stately keeper, a short fat man with a bald head, a slim neat
// man with a waxed moustache and a ginger one in a hat. All share the village man underneath.
import * as T from 'three'
import {comb,brows,pieces} from './summer-lads.js'
import {stout} from './summer-carpenter.js'

const {sin,cos,PI,abs,hypot}=Math
const {smoothstep}=T.MathUtils
const V=T.Vector3
// look goes to the villager. head scales only the head, hair is a style of
// comb(), bald or cropped, cap false leaves him bareheaded.
const people={
 jakub:{look:{vest:0x4b3a4a,hair:0x3e2c20,beard:0x432f21,trousers:0x37322f,size:[1.02,.97,1.02],whiskers:{length:.034}},head:[.98,1.03,1]},
 keeper:{look:{vest:0x6a3a24,hair:0x241a15,shaven:true,trousers:0x35302c,size:[1.13,1,1.15],whiskers:{style:'moustache',color:0x241a15,wax:1.1}},head:[1.05,.99,1.02],hair:'parted',cap:false,belly:.55},
 fat:{look:{vest:0x54632f,hair:0x6b4a30,shaven:true,trousers:0x4a4037,size:[1.2,.85,1.24],whiskers:{style:'moustache',color:0x74502f}},head:[1.09,1.02,1.07],hair:'bald',cap:false,belly:1.25,flush:1,tie:0xa8322a},
 slim:{look:{vest:0x3a3d42,hair:0x5a4635,shaven:true,trousers:0x3d3a38,size:[.95,.98,.96],whiskers:{style:'moustache',color:0x5e4530,wax:.35,fine:true}},head:[.94,1.03,.98],hair:'cropped',cap:false,tips:true,tie:0x59606b},
 ginger:{look:{vest:0x2c4456,hair:0x8f4a20,shaven:true,trousers:0x5a4630,size:[1.02,.93,1.02],whiskers:{style:'chops',color:0x9c5424}},head:[1.02,.96,1],hat:[0x33291f,0x7a3324],tie:0x2f6a55}
}
export const guest=name=>people[name].look

// A crown without hair: what is left runs from ear to ear around the back.
function bald(root,tone){
 const hair=root.getObjectByName('hair'),head=hair.parent
 hair.updateMatrix()
 const back=hair.matrix.clone().invert(),g=hair.geometry=hair.geometry.clone(),p=g.attributes.position,v=new V()
 const rim=(x,z)=>.158+.012*smoothstep(-z,0,.1)+.003*sin(x*190)*sin(z*170)
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(hair.matrix)
  const over=smoothstep(v.y-rim(v.x,v.z),-.006,.006),ahead=smoothstep(v.z+.006*sin(v.y*260),.006,.024)
  const k=1-.17*Math.max(over,ahead)
  v.set(v.x*k,.13+(v.y-.13)*k,v.z*k).applyMatrix4(back)
  p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 // Short locks combed back from the ears soften its edge.
 const k=pieces(),base=new T.Color(tone),c=new T.Color()
 let seed=59
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<330;i++){
  const a=.47*PI+1.06*PI*i/329,s=sin(a),f=cos(a),y=rim(.09*s,.12*f)-.05*rand()**1.5+.004
  const at=(d,h,o)=>new V((.0875+o)*sin(a+d),y+h,(f>0?.112:.127+o)*cos(a+d))
  const back=a<PI?1:-1,ear=smoothstep(abs(cos(a)),.12,.5)
  k.cord(c.copy(base).multiplyScalar(.7+.6*rand()).getHex(),.0021,[at(0,.002,.002),at(back*.1,-.004,.0065),at(back*.2,-.004-(.014+.01*rand())*ear,.004)],5)
 }
 // A few hairs he still combs across the top.
 for(let i=0;i<7;i++){
  const z=-.012+.011*i
  k.cord(c.copy(base).multiplyScalar(.8+.4*rand()).getHex(),.0009,[-1,-.6,-.2,.2,.6].map(u=>new V(.083*sin(u*1.25),.13+.1405*cos(u*1.25)*Math.sqrt(1-(z/.15)**2)+.0015,z+.01*u)),12)
 }
 k.build(head,'fringe',false)
}
// Short hair combed back from a high forehead, thinner at the temples.
function cropped(root,tone){
 const hair=root.getObjectByName('hair'),head=hair.parent
 hair.updateMatrix()
 const back=hair.matrix.clone().invert(),g=hair.geometry=hair.geometry.clone(),p=g.attributes.position,v=new V()
 // Where the hair begins: farthest forward in the middle, deep bays beside it.
 const line=x=>.112-.044*smoothstep(abs(x),.02,.062)+.003*sin(x*310)
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(hair.matrix)
  const bare=smoothstep(v.z-line(v.x),-.007,.005)*smoothstep(v.y,.165,.185),k=(1-.008*smoothstep(v.y,.1,.16))*(1-.14*bare)
  v.set(v.x*k,.13+(v.y-.13)*k,v.z*k).applyMatrix4(back)
  p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 const k=pieces(),base=new T.Color(tone),c=new T.Color()
 let seed=83
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 // Locks lie close to the skull and run back from the forehead.
 const skull=new T.Mesh(g);skull.matrixAutoUpdate=false;skull.matrixWorld.copy(hair.matrix)
 skull.material.side=T.DoubleSide
 const ray=new T.Raycaster(),from=new V(0,.13,0),way=new V()
 const surface=(x,z,lift)=>{
  way.set(x,Math.sqrt(Math.max(.0004,1-(x/.1)**2-(z/.135)**2))*.14,z).normalize()
  ray.set(from,way)
  const hit=ray.intersectObject(skull).at(-1)
  return hit&&hit.point.clone().addScaledVector(way,lift)
 }
 for(let i=0;i<260;i++){
  const x=.078*(2*rand()-1),z=line(x)-.004-.15*rand()**1.5,l=.026+.014*rand(),d=.005*(rand()-.5)+.05*x
  const lock=[surface(x,z,-.001),surface(x+d,z-l*.5,.0022),surface(x+2*d,z-l,.0004)]
  if(lock.every(Boolean))k.cord(c.copy(base).multiplyScalar(.75+.55*rand()).getHex(),.0014,lock,5)
 }
 skull.material.dispose()
 k.build(head,'locks',false)
}
// The ends of a moustache twisted with wax into two fine curls.
function tips(head,tone){
 const k=pieces(),c=new T.Color()
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const o=.0011*sin(i*2.4),q=.0011*cos(i*2.4),end=5-(i%3)*.5
  const path=[[.024,.075,.122],[.037,.0705,.1165],[.05,.0705,.1085],[.0605,.0775,.101],[.061,.088,.0985]]
  k.cord(c.set(tone).multiplyScalar(.8+.07*i).getHex(),.0015,path.slice(0,Math.ceil(end)).map(([x,y,z],j)=>{const n=1-j/5;return new V(s*(x+o*n),y+q*n,z+o*n)}),12)
 }
 k.build(head,'tips',false)
}
// Red cheeks and nose of a man who likes his table, over the baked skin.
function flush(face,amount){
 face.updateMatrix()
 const {position:p,color:c}=face.geometry.attributes,v=new V()
 for(let i=0;i<face.userData.skinVertices;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(face.matrix)
  if(v.z<.04)continue
  const u=abs(v.x),k=amount*(.3*Math.exp(-(((u-.047)/.02)**2)-(((v.y-.1)/.02)**2))+.34*Math.exp(-((u/.017)**2)-(((v.y-.105)/.017)**2)))
  c.setXYZ(i,c.getX(i)*(1-.06*k),c.getY(i)*(1-k),c.getZ(i)*(1-.9*k))
 }
}
function hat(head,[felt,band]){
 const k=pieces()
 k.loft(felt,[[.222,.158,.186],[.214,.142,.168],[.208,.112,.145],[.209,.103,.138],[.232,.101,.136],[.285,.094,.126],[.308,.084,.112],[.314,.06,.085],[.3,.001,.001]],44)
 k.loft(new T.Color(felt).multiplyScalar(.6).getHex(),[[.219,.158,.186],[.209,.141,.167],[.203,.1,.13]],44)
 k.loft(band,[[.211,.1045,.1395],[.234,.1025,.1375]],44)
 k.build(head,'hat',false)
}
function kerchief(body,color){
 const k=pieces(),dark=new T.Color(color).multiplyScalar(.75).getHex()
 k.loft(color,[[.572,.086,.09],[.556,.0935,.098],[.538,.093,.099]],30)
 k.ball(dark,0,.538,.108,.017,.015,.014,10)
 for(const s of [-1,1])k.ribbon(s>0?color:dark,[[s*.005,.534,.114],[s*.022,.505,.144],[s*.034,.462,.168]],.03)
 k.build(body,'kerchief',false)
}

// name is one of the people above or a description of the same shape.
export function character(root,name){
 const {look,head:size,hair,cap,belly,flush:red,tie,hat:felt,tips:waxed}=people[name]??name
 const part=n=>root.getObjectByName(n),head=part('head').parent
 head.scale.set(...size)
 if(belly)stout(root,belly)
 if(hair==='bald')bald(root,look.hair);else if(hair==='cropped')cropped(root,look.hair);else if(hair)comb(root,hair,look.hair)
 if(hair!=='bald')brows(root,look.hair)
 if(waxed)tips(head,look.whiskers.color)
 if(red)flush(part('head'),red)
 if(felt||cap===false)part('cap').visible=false
 if(felt)hat(head,felt)
 if(tie){kerchief(part('shirt').parent,tie);part('collar').visible=false}
}
