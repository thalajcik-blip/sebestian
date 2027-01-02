// The two felled oaks of chapter II: the one by the pit where the lads sit and
// the one behind the barn where the carpenter waits. Furrowed bark, sawn ends
// with rings and cracks, knots and the stubs of lopped branches.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,exp,min,max,floor,hypot,atan2,abs}=Math,{smoothstep,lerp}=T.MathUtils
const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647

export function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return [c,c.getContext('2d')]
}
export function texture(c,color=true){
 const map=new T.CanvasTexture(c)
 if(color)map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}
// Oak bark: long broken plates between dark furrows. The furrows run along
// the picture, which repeats in both directions. Returns colour and relief.
function barkMaps(){
 const W=1024,H=512,random=dice(1845),[c,x]=canvas(W,H),[d,y]=canvas(W,H)
 x.fillStyle='#2a1c12';x.fillRect(0,0,W,H)
 y.fillStyle='#000';y.fillRect(0,0,W,H)
 const tones=[[112,88,64],[126,102,76],[98,75,53],[138,116,90],[106,90,70]]
 const rows=17
 for(let r=0;r<rows;r++){
  let u=random()*90
  const end=u+W
  while(u<end-12){
   const l=min(end-u,60+150*random()),v=(r+.5)*H/rows+5*(random()-.5),h=H/rows*(.62+.24*random())
   const [a,b,e]=tones[floor(random()*tones.length)],k=.82+.3*random()
   const n=9,top=[],low=[]
   for(let i=0;i<=n;i++){
    const f=i/n,taper=min(1,3.4*min(f,1-f)+.12)
    top.push([u+l*f,v-h/2*taper+4*(random()-.5)]);low.push([u+l*f,v+h/2*taper+4*(random()-.5)])
   }
   for(const dx of [-W,0,W])for(const dy of [-H,0,H]){
    if(u+l+dx<0||u+dx>W||v+h+dy<0||v-h+dy>H)continue
    const shape=ctx=>{ctx.beginPath();[...top,...low.toReversed()].forEach(([p,q],i)=>ctx[i?'lineTo':'moveTo'](p+dx,q+dy));ctx.closePath()}
    const paint=x.createLinearGradient(0,v-h/2+dy,0,v+h/2+dy)
    paint.addColorStop(0,`rgb(${a*k*1.16},${b*k*1.16},${e*k*1.16})`)
    paint.addColorStop(.6,`rgb(${a*k},${b*k},${e*k})`)
    paint.addColorStop(1,`rgb(${a*k*.55},${b*k*.52},${e*k*.5})`)
    x.fillStyle=paint;shape(x);x.fill()
    const relief=y.createLinearGradient(0,v-h/2+dy,0,v+h/2+dy)
    relief.addColorStop(0,'#555');relief.addColorStop(.35,'#e4e4e4');relief.addColorStop(.65,'#dadada');relief.addColorStop(1,'#444')
    y.fillStyle=relief;shape(y);y.fill()
   }
   u+=l+3+7*random()
  }
 }
 // Fine cracks across the plates and specks of grey lichen.
 for(let i=0;i<900;i++){
  const u=random()*W,v=random()*H,l=3+9*random(),a=(random()-.5)*2
  for(const [ctx,s] of [[x,'#20140c88'],[y,'#00000066']]){
   ctx.strokeStyle=s;ctx.lineWidth=.8+random();ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+a*3,v+l);ctx.stroke()
  }
 }
 for(let i=0;i<260;i++){
  x.fillStyle=i%4?'#a9a98a33':'#7f8d5540'
  x.beginPath();x.ellipse(random()*W,random()*H,2+9*random(),1+4*random(),random()*3,0,2*PI);x.fill()
 }
 return [texture(c),texture(d,false)]
}
// The sawn end: pale sapwood, brown heartwood, rings, rays and drying cracks.
function cutMap(){
 const S=512,random=dice(77),[c,x]=canvas(S,S),mx=S*.48,my=S*.53
 const wood=x.createRadialGradient(mx,my,4,mx,my,S*.52)
 wood.addColorStop(0,'#85562f');wood.addColorStop(.55,'#a87443');wood.addColorStop(.74,'#b9864f');wood.addColorStop(.8,'#dcb67e');wood.addColorStop(1,'#d2a870')
 x.fillStyle=wood;x.fillRect(0,0,S,S)
 x.save();x.translate(mx,my)
 for(let r=5;r<290;r+=3+5*random()){
  x.beginPath()
  for(let i=0;i<=120;i++){
   const a=i*PI/60,q=r*(1+.03*sin(3*a+1)+.016*sin(7*a+r*.02))+.7*random()
   x.lineTo(q*cos(a),q*sin(a))
  }
  x.strokeStyle=`rgba(74,38,14,${.16+.34*random()})`;x.lineWidth=.8+1.7*random();x.stroke()
 }
 for(let i=0;i<120;i++){
  const a=random()*2*PI,r=30+190*random(),l=14+40*random()
  x.strokeStyle='#e9c79035';x.lineWidth=1;x.beginPath();x.moveTo(r*cos(a),r*sin(a));x.lineTo((r+l)*cos(a),(r+l)*sin(a));x.stroke()
 }
 // Cracks start in the heart and open towards the bark.
 for(let i=0;i<8;i++){
  const a=i*.79+.5*random(),l=i%3?80+70*random():190+50*random(),w=i%3?2.4:5.5
  x.fillStyle='#24130a';x.beginPath();x.moveTo(3*cos(a),3*sin(a))
  for(let j=1;j<=6;j++){const r=l*j/6,b=a+.05*sin(j*2+i);x.lineTo(r*cos(b)-w*sin(PI*j/6)*sin(b),r*sin(b)+w*sin(PI*j/6)*cos(b))}
  for(let j=6;j>0;j--){const r=l*j/6,b=a+.05*sin(j*2+i);x.lineTo(r*cos(b)+w*.2*sin(b),r*sin(b)-w*.2*cos(b))}
  x.fill()
 }
 x.restore()
 // Marks of the saw run across the whole face.
 for(let i=0;i<70;i++){
  const v=random()*S
  x.strokeStyle=i%2?'#5a341626':'#ffe6b826';x.lineWidth=1+random();x.beginPath();x.moveTo(0,v);x.lineTo(S,v+14*(random()-.5));x.stroke()
 }
 return texture(c)
}

let materials
// Also worn by the standing trees, see orchard.js.
export const oakBark=()=>matter()[0]
// The sawn end with its heart at (.48, .47) of the picture.
export const oakCut=()=>matter()[1]
function matter(){
 if(materials)return materials
 const [map,relief]=barkMaps(),face=cutMap()
 return materials=[
  new T.MeshStandardMaterial({map,bumpMap:relief,bumpScale:3.2,roughness:.96,vertexColors:true}),
  new T.MeshStandardMaterial({map:face,bumpMap:face,bumpScale:.8,roughness:.88,vertexColors:true})
 ]
}

// Lies along x from `from` to `to` with its underside on the ground. `tall` is
// the height of its seat. Knots are [x, angle from the top, size], a stub adds
// its length as the fourth value.
export function felled(scene,{x,z,from,to,tall=.44,seed=1,knots=[],yaw=0}){
 const random=dice(seed),rest=tall/2,length=to-from
 const N=72,M=Math.round(length*30),bark=[],cuts=[]
 const wave=[random()*6,random()*6,random()*6]
 // Radius around the log. Both ends flare a little, the top stays level.
 function radius(u,a){
  const f=(u-from)/length,top=max(0,cos(a))**2
  let r=rest*(1.05-.11*f)
  const rough=.02*sin(2*a+wave[0]+u*.7)+.013*sin(3*a+wave[1]-u*1.3)+.01*sin(5*a+u*2.1+wave[2])
  // Furrows show in the outline as well.
  const ridge=.007*sin(17*a+1.7*sin(u*2.3)+u*.5)+.005*sin(29*a+2*sin(u*3.7))
  r+=(rough+ridge)*(1-.72*top)
  r=lerp(r,rest,.6*top)
  for(const [k,b,s,stub] of knots){
   const d=hypot((u-k)/s,r*atan2(sin(a-b),cos(a-b))/s)
   r+=(stub?.5:.34)*s*exp(-d*d*1.3)-(stub?0:.3*s*exp(-d*d*9))
  }
  return r
 }
 const point=(u,a,scale=1)=>{
  const r=radius(u,a)*scale
  // A slight bend, for no oak grows quite straight.
  const sway=.03*sin(PI*(u-from)/length)
  return [u,max(.004,rest+r*cos(a)),r*sin(a)+sway]
 }
 function mesh(p,uv,color,index){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 const p=[],uv=[],color=[],index=[]
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const a=2*PI*i/N,u=from+length*j/M
  p.push(...point(u,a))
  uv.push(u/1.5+seed*.13,i/N*2)
  // Darker near the ground, moss on the side away from the sun.
  const h=.5+.5*cos(a),light=.42+.72*smoothstep(h,0,.75)
  const moss=smoothstep(-sin(a),.25,.9)*smoothstep(sin(u*4.1+wave[0])+sin(u*9+a*3),-.3,1.1)*.75
  const dark=knots.reduce((v,[k,b,s,stub])=>v-(stub?0:.6*exp(-6*((u-k)**2+(rest*atan2(sin(a-b),cos(a-b)))**2)/s**2)),1)
  color.push(light*dark*lerp(1.12,.72,moss),light*dark*lerp(1.06,1.02,moss),light*dark*lerp(1,.42,moss))
  if(i&&j){const n=j*(N+1)+i;index.push(n-N-2,n,n-1,n-N-2,n-N-1,n)}
 }
 const shell=mesh(p,uv,color,index)
 // Join the seam below the log.
 const q=shell.attributes.normal
 for(let j=0;j<=M;j++){
  const a=j*(N+1),b=a+N,v=[0,1,2].map(k=>q.array[3*a+k]+q.array[3*b+k]),l=hypot(...v)
  q.setXYZ(a,...v.map(k=>k/l));q.setXYZ(b,...v.map(k=>k/l))
 }
 bark.push(shell)
 for(const [u,side] of [[from,-1],[to,1]]){
  // The bark ends in a ragged rim, the sawn wood sits a little deeper.
  const rim=[],ruv=[],rc=[],ri=[],face=[],fuv=[],fc=[],fi=[]
  face.push(u-side*.004,rest,0);fuv.push(.5,.5);fc.push(1,1,1)
  for(let i=0;i<=N;i++){
   const a=2*PI*i/N,out=point(u,a),inner=point(u,a,.925-.012*sin(11*a)),depth=u-side*.008
   rim.push(...out,depth,inner[1],inner[2]);ruv.push(0,i/N*2,.05,i/N*2);rc.push(.5,.42,.36,.34,.27,.21)
   face.push(depth,inner[1],inner[2])
   fuv.push(.5+.48*sin(a),.5+.48*cos(a));fc.push(.92,.9,.88)
   if(i){
    const n=2*i;ri.push(...(side>0?[n-2,n,n-1,n-1,n,n+1]:[n-2,n-1,n,n-1,n+1,n]))
    fi.push(...(side>0?[0,i,i+1]:[0,i+1,i]))
   }
  }
  bark.push(mesh(rim,ruv,rc,ri));cuts.push(mesh(face,fuv,fc,fi))
 }
 // Stubs where the branches were lopped off, with a slanted cut.
 for(const [k,b,s,stub] of knots){
  if(!stub)continue
  const n=20,sp=[],su=[],sc=[],si=[],cp=[],cu=[],cc=[],ci=[]
  const base=new T.Vector3(...point(k,b,.93)),axis=new T.Vector3(.42,cos(b),sin(b)).normalize()
  const side=new T.Vector3(0,-sin(b),cos(b)),along=new T.Vector3().crossVectors(side,axis),v=new T.Vector3()
  const ring=(f,r,i,slant)=>{
   const a=2*PI*i/n
   v.copy(base).addScaledVector(axis,f+slant*cos(a)).addScaledVector(along,r*cos(a)).addScaledVector(side,r*sin(a))
   return [v.x,max(.004,v.y),v.z]
  }
  for(let j=0;j<=4;j++)for(let i=0;i<=n;i++){
   const f=j/4,r=s*(.62-.14*f)*(1+.05*sin(5*i*2*PI/n+j))
   sp.push(...ring(stub*f,r,i,.16*s*f));su.push(f*.12,i/n*.5);sc.push(.85,.78,.72)
   if(i&&j){const m=j*(n+1)+i;si.push(m-n-2,m,m-1,m-n-2,m-n-1,m)}
  }
  cp.push(...ring(stub,0,0,0));cu.push(.48,.47);cc.push(.86,.82,.78)
  for(let i=0;i<=n;i++){
   const a=2*PI*i/n
   cp.push(...ring(stub,s*.485,i,.16*s));cu.push(.48+.3*cos(a),.47+.3*sin(a));cc.push(.8,.76,.72)
   if(i)ci.push(0,i,i+1)
  }
  bark.push(mesh(sp,su,sc,si));cuts.push(mesh(cp,cu,cc,ci))
 }
 // Flakes of bark and a few chips lie around both ends.
 const flake=(list,tone,n)=>{
  for(let i=0;i<n;i++){
   const end=i%2?to+.02:from-.02,w=.02+.035*random(),l=.03+.07*random()
   const g=new T.BoxGeometry(l,.008,w),t=g.attributes.uv,c=[]
   for(let j=0;j<t.count;j++){t.setXY(j,.3+t.getX(j)*.1,.3+t.getY(j)*.1);c.push(...tone)}
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.rotateZ(.3*(random()-.5)).rotateY(random()*6).translate(end+(i%2?1:-1)*.3*random(),.009,(random()-.5)*.75)
   list.push(g)
  }
 }
 flake(bark,[.75,.68,.6],14);flake(cuts,[1.05,1,.95],12)
 const root=new T.Group()
 root.position.set(x,0,z);root.rotation.y=yaw
 ;[bark,cuts].forEach((list,i)=>{
  const m=new T.Mesh(mergeGeometries(list),matter()[i])
  m.castShadow=m.receiveShadow=true;root.add(m)
 })
 scene.add(root)
 return root
}
