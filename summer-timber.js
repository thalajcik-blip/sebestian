// The big oak cross of 1845 as its carpenter left it: hewn beams with
// chamfered edges, profiled ends, a pegged joint and a charred foot.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {canvas,texture} from './summer-logs.js'

const {sin,cos,PI,abs,min,max,exp}=Math,{smoothstep,lerp}=T.MathUtils
export const armAt=2.45
// Ridge of the small roof over the winter cross.
export const roofAt=3.25
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647

// Hewn oak, 2 m along the picture and 1 m across. Returns colour and relief.
function grainMaps(){
 const W=1024,H=512,random=dice(1846),[c,x]=canvas(W,H),[d,y]=canvas(W,H)
 x.fillStyle='#a57646';x.fillRect(0,0,W,H)
 y.fillStyle='#8c8c8c';y.fillRect(0,0,W,H)
 // Knots push the grain aside.
 const knots=Array.from({length:7},(_,i)=>[(i+.2+.6*random())*W/7,random()*H,7+8*random()])
 const flow=(u,v)=>{
  let q=v+5*sin(u*2*PI/W+v*.02)+2.2*sin(u*6*PI/W+v*.05)
  for(const [a,b,r] of knots)for(const dy of [-H,0,H]){const e=v-b-dy;q+=(e<0?-1:1)*r*1.15*exp(-(((u-a)/(r*3.2))**2)-((e/(r*2.4))**2))}
  return q
 }
 const line=(ctx,style,width,u,v,l)=>{
  ctx.strokeStyle=style;ctx.lineWidth=width
  for(const dx of u+l>W?[0,-W]:[0]){
   ctx.beginPath()
   for(let s=0;s<=l;s+=12)ctx[s?'lineTo':'moveTo'](u+s+dx,flow((u+s)%W,v))
   ctx.stroke()
  }
 }
 // Broad early and late wood first, then pores and pale rays.
 for(let v=0;v<H;v+=5+5*random())line(x,random()<.6?`rgba(112,70,34,${.16+.24*random()})`:`rgba(214,166,108,${.14+.2*random()})`,2+5*random(),0,v,W)
 for(let i=0;i<1500;i++){
  const u=random()*W,v=random()*H,l=20+130*random()
  line(x,`rgba(70,40,18,${.16+.3*random()})`,.6+.9*random(),u,v,l)
  if(i%2)line(y,`rgba(40,40,40,${.2+.3*random()})`,.8+random(),u,v,l)
 }
 for(let i=0;i<420;i++)line(x,`rgba(232,194,142,${.16+.22*random()})`,1+1.4*random(),random()*W,random()*H,8+22*random())
 // The adze left shallow scoops across the beam.
 for(let u=0;u<W;){
  const l=34+46*random(),v=random()*H
  for(const dy of [-H,0,H]){
   const f=y.createLinearGradient(u,0,u+l,0)
   f.addColorStop(0,'rgba(255,255,255,.3)');f.addColorStop(.12,'rgba(20,20,20,.3)');f.addColorStop(.6,'rgba(120,120,120,.05)');f.addColorStop(1,'rgba(255,255,255,.3)')
   y.fillStyle=f;y.beginPath();y.ellipse(u+l/2,v+dy,l/2,150+90*random(),.12*(random()-.5),0,2*PI);y.fill()
  }
  u+=l*.42
 }
 for(const [a,b,r] of knots)for(const dy of [-H,0,H]){
  const f=x.createRadialGradient(a,b+dy,0,a,b+dy,r)
  f.addColorStop(0,'#3d2412');f.addColorStop(.55,'#6b4223');f.addColorStop(.85,'#54321a');f.addColorStop(1,'rgba(84,50,26,0)')
  x.fillStyle=f;x.beginPath();x.ellipse(a,b+dy,r*1.25,r*.85,0,0,2*PI);x.fill()
 }
 // Long drying cracks.
 for(let i=0;i<15;i++){
  const u=random()*W,v=random()*H,l=90+260*random()
  line(x,'rgba(38,21,10,.85)',1.3+1.5*random(),u,v,l);line(y,'rgba(0,0,0,.95)',2.2+2*random(),u,v,l)
 }
 return [texture(c),texture(d,false)]
}

// The profile of a finished end: distance from the tip, width, thickness.
const tips=[[[0,.3,.5],[.012,.62,.78],[.034,.95,.95],[.066,1.2,1],[.098,1.27,1],[.128,1.17,1],[.148,.86,.95],[.158,.79,.92],[.172,.79,.92],[.182,.98,.98],[.196,1,1]],
 // Cut to a point above a collar, and a round knob on a narrow neck.
 [[0,.07,.6],[.03,.4,.8],[.075,.98,1],[.09,1,1],[.094,1.24,1.06],[.122,1.24,1.06],[.127,1,1],[.15,.97,1],[.172,1,1],[.196,1,1]],
 [[0,.32,.5],[.012,.78,.8],[.034,1.18,.98],[.062,1.42,1.04],[.09,1.45,1.04],[.118,1.24,1],[.14,.8,.92],[.156,.68,.88],[.17,.78,.92],[.184,.96,.98],[.196,1,1]]]
let tip=tips[0]
const plain=[0,1,1]
function ending(s){
 if(s>=tip.at(-1)[0])return plain
 const i=max(1,tip.findIndex(([q])=>q>=s)),a=tip[i-1],b=tip[i],f=(s-a[0])/(b[0]-a[0])
 return a.map((v,j)=>lerp(v,b[j],f))
}
// A beam from `from` to `to` along its own axis. wide lies in the plane of
// the cross, deep goes from front to back. place turns it into the cross.
function beam({from,to,wide,deep,ends,joint,reach,seed,place}){
 const at=new Set([from,to,joint-reach,joint+reach])
 for(let l=from;l<to;l+=.07)at.add(l)
 for(const [s] of tip){if(ends[0])at.add(from+s);if(ends[1])at.add(to-s)}
 for(const e of [.2,.23,.27,.31]){if(ends[0])at.add(from+e);if(ends[1])at.add(to-e)}
 for(const s of [-1,1])for(const e of [.02,.05,.09,.13])at.add(joint+s*(reach+e))
 const rows=[...at].filter(l=>l>=from&&l<=to).sort((a,b)=>a-b).filter((l,i,all)=>!i||l-all[i-1]>.001)
 const p=[],uv=[],color=[],index=[]
 const ring=rows.map(l=>{
  const near=min(ends[0]?l-from:9,ends[1]?to-l:9),[,w,d]=ending(near)
  const free=ends[0]?1:smoothstep(l,.3,.38),shy=smoothstep(abs(l-joint),reach+.045,reach+.1)
  const c=.003+.019*free*shy*smoothstep(near,.225,.28)
  const hewn=.0016*sin(l*31+seed)+.0012*sin(l*53+seed*3),a=wide*w+hewn,b=deep*d-hewn
  return [[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c],[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c]]
 })
 const tint=(l,q)=>{
  const near=min(ends[0]?l-from:9,ends[1]?to-l:9)
  // Darker by the joint, in the groove and where the foot was charred.
  let k=1.12-.3*exp(-(((abs(l-joint)-reach)/.022)**2))-.34*exp(-(((near-.165)/.012)**2))-.18*(1-smoothstep(near,0,.03))
  if(!ends[0])k*=lerp(.3,1,smoothstep(l+.05*sin(q*3+l*9),.05,.4))
  return k
 }
 let around=0
 for(let f=0;f<8;f++){
  const start=p.length/3,wideFace=Math.hypot(ring[rows.length>>1][f][0]-ring[rows.length>>1][(f+1)%8][0],ring[rows.length>>1][f][1]-ring[rows.length>>1][(f+1)%8][1])
  rows.forEach((l,j)=>{
   for(const e of [0,1]){
    const [a,b]=ring[j][(f+e)%8]
    p.push(...place(l,a,b));uv.push(l/2+seed,around+(e?wideFace:0)+seed*.37)
    const k=tint(l,f)*(f%2?1.1:1);color.push(k,k*.99,k*.97)
   }
   if(j){const i=start+2*j;index.push(i-2,i-1,i,i-1,i+1,i)}
  })
  around+=wideFace+.013
 }
 const ax=new T.Vector3(...place(1,0,0)).sub(new T.Vector3(...place(0,0,0))),sides=index.length
 for(const [j,l,way] of [[0,from,-1],[rows.length-1,to,1]]){
  const start=p.length/3
  p.push(...place(l,0,0));uv.push(seed,0);color.push(.8,.76,.7)
  ring[j].forEach(([a,b])=>{p.push(...place(l,a,b));uv.push(seed+a*.3,b*3);color.push(.8,.76,.7)})
  // Each end faces away from the beam.
  const corner=i=>new T.Vector3().fromArray(p,3*(start+i)),u=corner(1).sub(corner(0)),v=corner(2).sub(corner(0)),turn=u.cross(v).dot(ax)*way>0
  for(let i=0;i<8;i++){const a=start+1+i,b=start+1+(i+1)%8;index.push(start,...(turn?[a,b]:[b,a]))}
 }
 const g=new T.BufferGeometry()
 for(const [name,list,n] of [['position',p,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,n))
 g.setIndex(index);g.computeVertexNormals()
 // Outwards, whichever way the beam was turned.
 const q=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(...place(joint+.5,0,0))
 const i=2*(rows.findIndex(l=>l>joint+.45)),out=(q.getX(i)-v.x)*n.getX(i)+(q.getY(i)*(place===post?0:1)-v.y*(place===post?0:1))*n.getY(i)+(q.getZ(i)*(place===post?1:0)-v.z*(place===post?1:0))*n.getZ(i)
 if(out<0){for(let j=0;j<sides;j+=3)[index[j],index[j+1]]=[index[j+1],index[j]];g.setIndex(index);g.computeVertexNormals()}
 return g
}
const post=(l,a,b)=>[-b,l,a],arm=(l,a,b)=>[-.02-b,armAt+a,l]

// The origin is at ground level, the front faces -x and the arms run along z.
// The post reaches .7 m below the ground.
// shape picks one of the three crosses of the closing film: 0 is the one the
// men raise, 1 has a small roof and greyer wood, 2 is of fresh pale oak.
let maps=null
const shared=[],woods=[[1,1,1],[.56,.84,1.35],[1.55,1.62,1.6]]
export function timber(shape=0){
 if(!shared[shape]){
  tip=tips[shape]
  const parts=[
   beam({from:-.7,to:3.25,wide:.09,deep:.085,ends:[false,true],joint:armAt,reach:.085,seed:.13,place:post}),
   beam({from:-.86,to:.86,wide:.085,deep:.075,ends:[true,true],joint:0,reach:.09,seed:.61,place:arm})
  ]
  // Four oak pegs through the joint, their heads cut by hand.
  for(const [y,z] of [[.045,.045],[-.045,-.045],[.045,-.045],[-.045,.045]]){
   const g=new T.CylinderGeometry(.0115,.0135,.028,7).rotateZ(PI/2).rotateX(y*30).translate(-.099,armAt+y,z),n=g.attributes.position.count
   g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:3*n},(_,i)=>i%3?.62:.68),3))
   parts.push(g)
  }
  if(shape===1){
   const plank=(g,tone)=>{g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*g.attributes.position.count).fill(tone),3));parts.push(g)}
   // The boards rest on the pointed top of the post. A tie on either side of
   // it and two braces underneath carry them.
   for(const s of [-1,1]){
    plank(new T.BoxGeometry(.34,.032,1.24).translate(0,0,s*.6).rotateX(s*.56).translate(-.01,roofAt,0),.78)
    plank(new T.BoxGeometry(.03,.065,.7).translate(s*.099,roofAt-.265,0),.7)
    plank(new T.BoxGeometry(.05,.05,.56).rotateX(-s*.59).translate(0,roofAt-.485,s*.285),.7)
   }
  }
  const [map,bumpMap]=maps??=grainMaps()
  shared[shape]=[mergeGeometries(parts),new T.MeshStandardMaterial({color:new T.Color(...woods[shape]),map,bumpMap,bumpScale:2.2,roughness:.84,vertexColors:true})]
 }
 const mesh=new T.Mesh(...shared[shape])
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
