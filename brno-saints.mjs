// Carves the statues of the Marian column and writes brno-saints.glb. Run:
// node brno-saints.mjs [name …], names alone rebuild only those for a look.
//
// Modelled after photographs of the real column. Every figure is one smooth
// surface over bodies, folds and locks of hair, as horse.mjs does it. It faces
// +z, stands on y=0, about 1.5 m tall, and its right hand is at -x. Vertex
// colours are the stone with its weathered hollows.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {compress} from './compress.mjs'

const {min,max,abs,hypot,floor,sin,cos,PI,atan2,sign}=Math
const {smoothstep,clamp,lerp}=T.MathUtils,V=T.Vector3

// ---- Tools. A part has a distance f, softness k and a ball around it.
let parts=[],cuts=[],late=[],seed=1,sway=0
const dice=()=>(seed=seed*16807%2147483647)/2147483647
const join=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4}
function add(f,k,c,r,list=parts){list.push({f,k,x:c[0],y:c[1],z:c[2],r})}
// A chain of points [x, y, z, radius], rounded into a curve when smooth.
function chain(points,smooth=0){
 if(!smooth||points.length<3)return points
 const c=new T.CatmullRomCurve3(points.map(p=>new V(p[0],p[1],p[2])),false,'centripetal'),n=(points.length-1)*smooth
 return Array.from({length:n+1},(_,i)=>{const t=i/n,p=c.getPoint(t),f=t*(points.length-1),j=min(points.length-2,floor(f));return [p.x,p.y,p.z,lerp(points[j][3],points[j+1][3],f-j)]})
}
function bone(points,k=.02,{smooth=0,list=parts}={}){
 const p=chain(points,smooth),m=p.length,mid=[0,1,2].map(i=>p.reduce((s,q)=>s+q[i],0)/m)
 add((x,y,z)=>{
  let best=9
  for(let i=1;i<m;i++){
   const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=dx*dx+dy*dy+dz*dz
   let t=l?((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/l:0;t=t<0?0:t>1?1:t
   const d=hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-a[3]-(b[3]-a[3])*t
   if(d<best)best=d
  }
  return best
 },k,mid,max(...p.map(q=>hypot(q[0]-mid[0],q[1]-mid[1],q[2]-mid[2])+q[3])),list)
}
const turn=(r=[0,0,0])=>new T.Matrix4().makeRotationFromEuler(new T.Euler(...r))
// An ellipsoid with half sizes, turned by Euler angles.
function egg(c,[a,b,d],k=.02,r,list=parts){
 const e=turn(r).transpose().elements
 add((x,y,z)=>{
  x-=c[0];y-=c[1];z-=c[2]
  const u=(e[0]*x+e[4]*y+e[8]*z)/a,v=(e[1]*x+e[5]*y+e[9]*z)/b,w=(e[2]*x+e[6]*y+e[10]*z)/d,m=hypot(u,v,w),n=hypot(u/a,v/b,w/d)
  return n>1e-9?m*(m-1)/n:-min(a,b,d)
 },k,c,max(a,b,d),list)
}
function box(c,[a,b,d],k=.008,r,edge=.006,list=parts){
 const e=turn(r).transpose().elements
 add((x,y,z)=>{
  x-=c[0];y-=c[1];z-=c[2]
  const u=abs(e[0]*x+e[4]*y+e[8]*z)-a+edge,v=abs(e[1]*x+e[5]*y+e[9]*z)-b+edge,w=abs(e[2]*x+e[6]*y+e[10]*z)-d+edge
  return hypot(max(u,0),max(v,0),max(w,0))+min(0,max(u,v,w))-edge
 },k,c,hypot(a,b,d),list)
}
// Cloth between two curves: ropes of folds side by side, uneven and sagging.
function swath(A,B,n,r,{k=.007,sag=0,jitter=.7,taper=.7}={}){
 const curve=q=>new T.CatmullRomCurve3(q.map(p=>new V(...p)),false,'centripetal'),a=curve(A),b=curve(B),M=9
 // Never so few that daylight shows between them.
 n=max(n,Math.ceil(max(...[0,.25,.5,.75,1].map(q=>a.getPoint(q).distanceTo(b.getPoint(q))))/(1.45*r)))
 for(let i=0;i<=n;i++){
  const v=clamp((i+(dice()-.5)*jitter)/n,0,1),big=r*(.78+.62*dice()),out=(dice()-.35)*r*1.5,line=[]
  for(let j=0;j<=M;j++){
   const t=j/M,p=a.getPoint(t).lerp(b.getPoint(t),v),bow=sin(PI*t)
   line.push([p.x,p.y-sag*bow*v,p.z+out*bow,big*lerp(taper,1,bow)])
  }
  bone(line,k)
 }
}
// A garment standing around the body. Rows go from the bottom up: height, half
// width, half depth, shift x and z, depth of the folds, lean of the folds.
function robe(rows,{n=11,k=.02,phase=0,hem=0,sharp=.75,at=[0,0,0],from=-PI,to=PI}={}){
 const [low,high]=[rows[0][0],rows.at(-1)[0]],row=new Float64Array(7)
 function read(y){
  let i=0;while(i<rows.length-2&&y>rows[i+1][0])i++
  const p1=rows[i],p2=rows[i+1],p0=rows[i-1]??p1,p3=rows[i+2]??p2,t=clamp((y-p1[0])/(p2[0]-p1[0]),0,1),h=p2[0]-p1[0]
  for(let c=1;c<7;c++){
   const a=p1[c]??0,b=p2[c]??0,ma=p0===p1?(b-a)/h:(b-(p0[c]??0))/(p2[0]-p0[0]),mb=p3===p2?(b-a)/h:((p3[c]??0)-a)/(p3[0]-p1[0])
   row[c]=(2*t*t*t-3*t*t+1)*a+(t*t*t-2*t*t+t)*h*ma+(3*t*t-2*t*t*t)*b+(t*t*t-t*t)*h*mb
  }
 }
 const wide=max(...rows.map(r=>hypot(max(r[1],r[2])+(r[5]??0),0)+hypot(r[3]??0,r[4]??0)))
 add((x,y,z)=>{
  x-=at[0];y-=at[1];z-=at[2]
  read(clamp(y,low,high))
  const a=row[1],b=row[2],px=x-row[3],pz=z-row[4],u=atan2(px/a,pz/b),m=hypot(px/a,pz/b)
  // Uneven folds with round backs and narrow grooves.
  const s=n*(u+.2*sin(2*u+phase)+.11*sin(3*u-phase*2+y*2))+row[6]*y*n+phase
  const f=(abs(sin(s/2))**sharp-.62)*(.75+.35*sin(u*3+phase*3+y*3.1))
  const d=(m-1)*min(a,b)-row[5]*f,edge=hem*(.5+.5*sin(s))
  return max(d*.62,(y-high)*.9,(low+edge-y)*.9)
 },k,[at[0],at[1]+(low+high)/2,at[2]],hypot(wide,(high-low)/2)+.02)
}
// ---- The body.
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
// Parts inside `work` are described around the origin and then moved.
function placed(at,r,scale,work){
 const keep=[parts,cuts,late];parts=[];cuts=[];late=[];work();const made=[parts,cuts,late];[parts,cuts,late]=keep
 const m=turn(r),e=m.clone().transpose().elements,v=new V()
 made.forEach((list,i)=>{for(const p of list){
  v.set(p.x,p.y,p.z).applyMatrix4(m).multiplyScalar(scale)
  const f=p.f
  add((x,y,z)=>{x=(x-at[0])/scale;y=(y-at[1])/scale;z=(z-at[2])/scale;return f(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z)*scale},p.k*scale,[v.x+at[0],v.y+at[1],v.z+at[2]],p.r*scale,[parts,cuts,late][i])
 }})
}
// The head turns around the top of the neck: pitch down, yaw and roll.
function head(at,r,{hair='short',beard=0,female=false,scale=1.1,open=0}={}){
 placed(at,r,scale,()=>{
  const w=female?.93:1
  egg([0,.118,-.012],[.066*w,.077,.083],.02);egg([0,.068,.022],[.05*w,.068,.054],.03);egg([0,.018,.056],[.02,.015,.017],.022)
  bone([[-.044*w,.045,.0,.016],[-.018,.017,.045,.014],[.018,.017,.045,.014],[.044*w,.045,.0,.016]],.024)
  for(const s of [-1,1]){
   egg([s*.034*w,.06,.05],[.018,.02,.014],.02)
   // Socket, eyeball, both lids and the brow above.
   egg([s*.0255,.0895,.0755],[.0165,.0095,.0105],.012,[0,0,s*-.08],cuts)
   egg([s*.0255,.0885,.0592],[.0135,.0112,.0125],.002,undefined,late)
   bone([[s*.0105,.0885,.0688,.0024],[s*.0255,.0955,.0712,.0031],[s*.039,.0885,.0618,.0024]],.003,{smooth:3,list:late})
   bone([[s*.0115,.086,.0685,.002],[s*.0255,.0812,.0692,.0024],[s*.038,.086,.061,.002]],.003,{smooth:3,list:late})
   bone([[s*.009,.104,.0735,.0055],[s*.026,.111,.0715,.006],[s*.045,.102,.055,.005]],.014,{smooth:3})
   egg([s*.0095,.0555,.0805],[.0062,.0058,.0072],.007)
   egg([s*.066*w,.08,-.008],[.008,.021,.014],.008,[.25,0,s*.15])
  }
  bone([[0,.1,.0725,.0072],[0,.077,.083,.0072],[0,.0575,.0935,.0088]],.012)
  // Lips, a little apart when he prays aloud.
  bone([[-.0185,.0355,.0665,.0026],[-.006,.0395,.0765,.0043],[0,.0385,.0775,.0038],[.006,.0395,.0765,.0043],[.0185,.0355,.0665,.0026]],.006,{smooth:2})
  bone([[-.0155,.0335-open,.0665,.0026],[0,.0295-open,.0755,.0052],[.0155,.0335-open,.0665,.0026]],.006,{smooth:3})
  bone([[-.017,.0357-open/2,.0725,.0008],[0,.0352-open/2,.0815,.001],[.017,.0357-open/2,.0725,.0008]],.0035,{list:cuts,smooth:3})
  if(beard)for(let i=0;i<46;i++){
   const a=lerp(-1.75,1.75,dice()),tier=i%3,l=beard*(.72+.5*dice())*(1-.33*abs(a)/1.75),x=.053*sin(a),y=.05-.014*tier-.012*cos(a),z=.014+.058*cos(a),s=.006*(dice()-.5)
   const chin=.55*(1-.25*tier)
   bone([[x,y,z,.0072],[x*1.05+s,y-l*.42,z+.011*cos(a)+.006,.0088],[x*(1-chin*.4)-s*2,y-l*.76,z+.012*cos(a),.0068],[x*(1-chin)+s,y-l,z+.006*cos(a),.0022]],.0045,{smooth:2})
  }
  if(beard)for(const s of [-1,1])for(const h of [0,.006])bone([[s*.003,.0455-h*.4,.0835,.005],[s*.015,.042-h,.0775,.0062],[s*.03,.028-h,.061,.0035]],.004,{smooth:2})
  // Locks lie in rings around the skull and fall as long as they are.
  const long=hair==='long'?.17:hair==='curls'?.115:hair==='woman'?.13:.032
  if(hair!=='none')for(let ring=0;ring<4;ring++){
   const count=[17,15,11,6][ring],up=[.1,.135,.165,.187][ring],wide=[.068,.071,.06,.033][ring]
   for(let i=0;i<count;i++){
    const a=PI+lerp(-1,1,(i+.5*(ring%2)+.3*dice())/count)*[2.05,2.45,PI,PI][ring],sx=sin(a),cz=cos(a),x=wide*w*sx,z=wide*1.16*cz-.014,y=up-(cz>0?0:.012)
    const back=max(0,-cz),fall=ring<2?long*(.75+.45*dice())*(ring?1:.9):.035,q=(dice()-.5)*.02,wave=hair==='short'?.004:.011
    bone([[x,y+.008,z,.0085],[x*1.15+cz*q,y-fall*.28,z*1.12+wave*sin(i*2),.0125],[x*1.12-cz*wave,y-fall*.62,z*1.08-back*.004,.0115],[x*1.2+cz*wave,y-fall,z*1.1-back*.008+q*.5,.0045]],.007,{smooth:2})
   }
  }
 })
}
const neck=(a,b,r=.036)=>bone([[...a,r*1.25],[...mix(a,b,.45),r],[...b,r]],.035)
// A hand at the wrist: fingers point along `to`, the back of it faces `back`.
function hand(at,to,back,{curl=.35,spread=.12,scale=1}={}){
 const y=new V(...to).normalize(),z=new V(...back);z.addScaledVector(y,-z.dot(y)).normalize()
 const x=new V().crossVectors(y,z),p=(a,b,c)=>[at[0]+scale*(x.x*a+y.x*b+z.x*c),at[1]+scale*(x.y*a+y.y*b+z.y*c),at[2]+scale*(x.z*a+y.z*b+z.z*c)],s=scale
 return side=>{
  bone([[...p(0,-.01,0),.0165*s],[...p(.004*side,.022,.002),.0175*s],[...p(.008*side,.04,.001),.0135*s]],.012);bone([[...p(-.009*side,.022,.001),.013*s],[...p(-.012*side,.042,0),.0115*s]],.012)
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.0112*-side,q=u*(1+spread*3),l=[.036,.041,.038,.029][i],c=curl*(1+.15*i)
   bone([[...p(u,.044,.001),.0068*s],[...p(q,.044+l*.52*cos(c*.6),-l*.52*sin(c*.6)),.0062*s],[...p(q*1.1,.044+l*(.52*cos(c*.6)+.5*cos(c*1.7)),-l*(.52*sin(c*.6)+.5*sin(c*1.7))),.0046*s]],.0035)
  }
  bone([[...p(.015*side,.008,-.004),.0095*s],[...p(.029*side,.029,-.012),.0078*s],[...p(.031*side,.05,-.018-.012*curl),.0055*s]],.009)
 }
}
const bare=(a,b,c,r=1)=>{ // Shoulder, elbow, wrist of a naked arm.
 bone([[...a,.046*r],[...mix(a,b,.4),.04*r],[...mix(a,b,.9),.029*r],[...b,.028*r]],.03);bone([[...b,.029*r],[...mix(b,c,.28),.0325*r],[...c,.0175*r]],.018)
}
function leg(h,k,a,r=1){
 const back=(p,z)=>[p[0],p[1],p[2]+z]
 bone([[...h,.082*r],[...mix(h,k,.4),.072*r],[...mix(h,k,.85),.047*r],[...k,.045*r]],.035);egg(back(k,.018),[.032*r,.038*r,.03*r],.02)
 bone([[...k,.042*r],[...back(mix(k,a,.3),-.014),.047*r],[...back(mix(k,a,.62),-.004),.033*r],[...a,.0235*r]],.02);bone([[...back(k,.03),.014],[...back(a,.012),.01]],.022)
}
// Heel, ball and five toes.
function foot(a,dir,pitch=0,shod=false){
 const f=[sin(dir)*cos(pitch),-sin(pitch),cos(dir)*cos(pitch)],s=[cos(dir),0,-sin(dir)],p=(u,v,w)=>[a[0]+f[0]*u+s[0]*v,a[1]+f[1]*u-.034+w,a[2]+f[2]*u+s[2]*v]
 bone([[...p(-.024,0,0),.027],[...p(.03,0,.006),.026],[...p(.085,0,-.006),.022]],.022);bone([[...p(0,0,.03),.026],[...p(.06,0,.004),.024]],.02)
 if(shod)bone([[...p(.07,0,-.006),.027],[...p(.118,0,-.01),.019]],.02)
 else for(let i=0;i<5;i++)bone([[...p(.082,(i-2)*.0115,-.007),.011],[...p(.121-abs(i-1.5)*.006,(i-2)*.0128,-.013),.0078]],.006)
}
// A sleeve hanging from the arm: shoulder, elbow, wrist, how wide it opens.
function sleeve(a,b,c,wide=.055,hang=.05){
 bone([[...a,.056],[...mix(a,b,.5),.056],[...b,.052]],.035);bone([[...b,.05],[...mix(b,c,.45),.048],[...mix(b,c,.86),wide]],.03)
 const e=mix(b,c,.86)
 for(let i=0;i<5;i++){const t=i/4,o=(dice()-.5)*.03;bone([[...mix(a,b,.35+.4*t),.018],[lerp(b[0],e[0],t*.5)+o,b[1]-.032-hang*.25*t,lerp(b[2],e[2],t*.5)+.012-.02*t,.022],[lerp(b[0],e[0],.5+t*.5),lerp(b[1],e[1],.5+t*.5)-.03-hang*t,lerp(b[2],e[2],.5+t*.5),.016]],.014,{smooth:3})}
 for(let i=0;i<4;i++){const t=.2+.2*i,p=mix(a,b,t);bone([[p[0]-.02,p[1]+.02,p[2]+.05,.01],[p[0]+.02*sign(a[0]),p[1]-.015,p[2]+.055,.012],[p[0]+.045*sign(a[0]),p[1]-.03,p[2]+.02,.009]],.014,{smooth:3})}
}
const ground=(r=.23)=>{box([0,.012,0],[r,.026,r],.02,undefined,.012);for(let i=0;i<9;i++){const a=i*2.4;egg([r*.62*sin(a),.03,r*.62*cos(a)],[.075,.02+.012*dice(),.065],.03,[0,a,0])}}

const figures={
 // Bound to a tree, one hand on his hip, his foot on a stump, his head bowed.
 sebestian(){
  ground()
  leg([.07,.775,0],[.09,.42,.045],[.062,.082,.0],1.1);foot([.062,.075,0],.35)
  leg([-.072,.755,.012],[-.135,.45,.155],[-.205,.2,-.01],1.08);foot([-.207,.19,-.005],-.5,.5)
  bone([[-.215,0,-.03,.085],[-.215,.07,-.02,.075],[-.21,.125,-.01,.066]],.03)
  // Pelvis, belly, chest: the hips lean one way, the shoulders the other.
  egg([.004,.8,-.004],[.112,.088,.082],.05,[0,0,.12]);egg([0,.93,.002],[.104,.15,.074],.06,[0,0,-.05]);egg([-.012,1.095,-.004],[.126,.135,.086],.07,[.06,0,-.13])
  for(const s of [-1,1]){
   egg([-.018+s*.056,1.125+s*-.012,.062],[.059,.041,.028],.02,[.15,s*.35,-.1]);egg([-.012+s*.103,1.07,-.022],[.036,.11,.055],.07,[0,0,s*.12])
   for(let i=0;i<3;i++)egg([s*.025-.003,1.02-.047*i,.068-.004*i],[.024,.023,.013],.012);egg([s*.075,.88,.045],[.03,.055,.025],.03)
   bone([[-.012+s*.012,1.215,.05,.011],[-.012+s*.12,1.235-s*.018,.03,.012]],.02)
  }
  bone([[-.014,1.16,.096,.004],[-.004,1.08,.093,.004]],.02,{list:cuts});bone([[-.002,1.04,.09,.002],[.002,.93,.085,.002]],.022,{list:cuts});egg([.001,.9,.074],[.006,.008,.012],.008,undefined,cuts)
  egg([-.075,1.205,-.035],[.085,.05,.045],.05);egg([.06,1.185,-.035],[.085,.05,.045],.05)
  const R=[-.152,1.215,-.01],L=[.135,1.175,-.01]
  bare(R,[-.272,1.02,-.075],[-.142,.875,-.112],1.2);egg([-.158,1.215,-.004],[.05,.052,.05],.03);hand([-.142,.875,-.112],[.8,-.25,.0],[-.2,0,-1])(-1)
  bare(L,[.236,.975,-.035],[.262,.782,.035],1.2);egg([.142,1.175,-.004],[.048,.05,.05],.03);hand([.262,.782,.035],[.1,-.9,.4],[.8,.1,.5],{curl:.6})(1)
  neck([-.006,1.215,-.01],[.012,1.29,.008]);head([.014,1.272,.012],[.32,.38,-.3],{hair:'long'})
  // The tree with a broken crown and the branch that carries his hand.
  const bark=(points,n)=>{bone(points,.03,{smooth:3});for(let i=0;i<n;i++){const a=2*PI*i/n;bone(points.map(([x,y,z,r],j)=>[x+r*.9*sin(a+j*.35),y,z+r*.9*cos(a+j*.35),r*.24]),.012,{smooth:3})}}
  bark([[.04,0,-.13,.1],[.07,.3,-.15,.075],[.09,.7,-.155,.066],[.135,1.05,-.135,.06],[.15,1.32,-.13,.052],[.128,1.46,-.14,.042]],9)
  bark([[.1,.42,-.12,.05],[.2,.55,-.03,.045],[.27,.68,.035,.04],[.285,.74,.045,.036]],7);bark([[.09,.95,-.15,.04],[-.06,1.1,-.17,.034],[-.15,1.17,-.17,.026]],6)
  // Loincloth, tied at his left hip, and its end on the stump.
  swath([[-.122,.83,-.04],[-.1,.82,.07],[0,.802,.103],[.09,.83,.075],[.122,.86,-.02]],[[-.155,.67,-.03],[-.14,.63,.125],[-.02,.645,.13],[.085,.7,.095],[.13,.79,-.02]],8,.0165,{sag:.03})
  swath([[-.12,.83,-.03],[-.06,.83,-.1],[.06,.84,-.1],[.122,.86,-.02]],[[-.14,.67,-.02],[-.07,.66,-.11],[.06,.68,-.11],[.125,.76,-.02]],7,.018)
  egg([.128,.82,.03],[.032,.036,.032],.012);swath([[.128,.83,.045],[.15,.7,.075],[.135,.56,.06]],[[.16,.82,.02],[.2,.67,.04],[.19,.5,.045]],4,.0135)
  swath([[-.14,.72,-.07],[-.21,.5,-.1],[-.235,.24,-.07],[-.27,.09,-.03]],[[-.06,.72,-.13],[-.11,.45,-.15],[-.12,.2,-.14],[-.13,.05,-.12]],6,.021,{sag:0})
  for(const y of [.865,.885])bone([[-.17,y,-.1,.0065],[-.14,y+.01,-.085,.0065],[-.112,y,-.115,.0065]],.004,{smooth:3})
 },
 // A bearded pilgrim lifts his face, his hand on his heart. Boots, a short
 // cape and a wide cloak, the wound on his bare thigh and the dog with bread.
 roch(){
  sway=0.03
  ground(.235)
  leg([.07,.76,0],[.085,.42,.04],[.085,.09,-.015]);foot([.085,.082,-.012],.4,0,true);leg([-.07,.75,.02],[-.075,.425,.105],[-.045,.09,.055]);foot([-.045,.082,.058],-.15,0,true)
  // Tops of the boots turned down below the knees.
  for(const [x,z] of [[.087,.018],[-.068,.085]]){bone([[x,.355,z,.052],[x,.32,z-.004,.05]],.012);for(let i=0;i<9;i++){const a=2*PI*i/9;bone([[x+.044*sin(a),.365,z+.044*cos(a),.012],[x+.057*sin(a),.3,z+.055*cos(a),.01]],.008)}for(let i=0;i<3;i++)bone([[x-.036,.25-.055*i,z+.02,.006],[x,.235-.055*i,z+.036-.008*i,.007],[x+.036,.25-.055*i,z+.02,.006]],.01,{smooth:3})}
  // A tunic to the knees, gathered over his right thigh.
  robe([[.45,.165,.135,.02,.01,.036,.2],[.62,.16,.135,.012,.016,.034,.12],[.8,.142,.115,.004,.006,.022,.05],[.92,.122,.098,0,.004,.013,0],[1.08,.142,.105,0,0,.01,0],[1.2,.13,.085,0,-.006,.006,0],[1.25,.06,.055,0,-.004,0,0]],{n:13,phase:1.2,hem:.05})
  egg([-.112,.5,.15],[.075,.1,.085],.035,[.2,0,-.25],cuts)
  egg([-.087,.55,.128],[.0085,.019,.011],.006,[0,0,.2],cuts)
  swath([[-.15,.86,-.04],[-.17,.82,.04],[-.1,.76,.13],[.02,.67,.15],[.13,.58,.11],[.19,.54,-.01]],[[-.17,.72,-.05],[-.19,.66,.05],[-.12,.605,.17],[.0,.57,.165],[.13,.5,.115],[.19,.47,-.02]],6,.017,{sag:.02})
  bone([[-.122,.9,.03,.013],[-.06,.885,.098,.013],[.05,.885,.1,.013],[.124,.9,.03,.013]],.008,{smooth:3})
  // The cloak falls from the shoulders and bellies out behind him.
  robe([[.16,.205,.1,.05,-.115,.045,.12],[.4,.225,.105,.045,-.105,.045,.1],[.7,.215,.1,.03,-.085,.038,.06],[.95,.2,.09,.01,-.06,.026,0],[1.15,.165,.075,0,-.035,.012,0],[1.24,.08,.05,0,-.02,0,0]],{n:10,phase:.4,hem:.05})
  swath([[.17,1.14,.03],[.235,.95,.06],[.25,.7,.03],[.23,.42,-.02]],[[.2,1.12,-.04],[.27,.92,-.05],[.285,.65,-.06],[.26,.32,-.09]],5,.02)
  swath([[-.165,1.12,.02],[-.225,.93,.02],[-.23,.72,-.02],[-.2,.48,-.05]],[[-.18,1.1,-.05],[-.25,.9,-.06],[-.25,.66,-.08],[-.22,.35,-.1]],4,.02)
  const Re=[-.232,.985,.055],Rw=[-.055,1.085,.142],Le=[.245,.975,.03],Lw=[.235,.99,.175]
  sleeve([-.145,1.18,0],Re,Rw,.043,.03);hand(Rw,[.95,.35,.05],[-.1,.1,1],{curl:.25,spread:.2})(-1);sleeve([.145,1.18,0],Le,Lw,.045,.035);hand(Lw,[-.05,.45,.75],[1,.15,.2],{curl:1.5})(1)
  // A pilgrim's cape with shells and a round collar.
  robe([[1.03,.195,.135,0,.002,.018,0],[1.1,.19,.13,0,0,.013,0],[1.18,.155,.105,0,-.004,.007,0],[1.245,.075,.066,0,-.002,0,0]],{n:9,phase:2.2,hem:.022});bone([[-.055,1.25,.03,.014],[0,1.235,.062,.014],[.055,1.25,.03,.014]],.01,{smooth:3})
  for(const [x,y,z,a] of [[.085,1.12,.112,.3],[-.115,1.14,.1,-.35]])for(let i=0;i<6;i++){const b=a*.5+(i-2.5)*.36;bone([[x,y-.02,z+.012,.006],[x+.03*sin(b),y-.02+.04*cos(b),z+.008,.0085]],.003)}
  neck([0,1.215,-.005],[.004,1.295,.004]);head([.004,1.275,.004],[-.3,.12,.1],{hair:'long',beard:.085,open:.003})
  // His staff with a knob and a gourd.
  bone(Array.from({length:23},(_,i)=>{const y=.03+1.53*i/22;return [.262-.01*i/22-lean(y)+lean(.99),y,.203,.0135]}),.004);egg([.252,1.575,.2],[.023,.023,.023],.006);egg([.2535,1.47,.2],[.02,.012,.02],.006)
  egg([.262,1.31,.236],[.032,.038,.03],.008);egg([.262,1.362,.231],[.02,.022,.02],.012);bone([[.262,1.38,.23,.007],[.254,1.41,.212,.006]],.004)
  // The dog stands up against him and holds out the loaf.
  bone([[-.232,.15,-.02,.06],[-.226,.25,.035,.056],[-.212,.35,.085,.058],[-.2,.41,.105,.044]],.04,{smooth:2});egg([-.234,.15,-.02],[.05,.075,.062],.03)
  bone([[-.2,.41,.105,.038],[-.195,.462,.115,.036]],.03);egg([-.194,.485,.128],[.036,.034,.04],.02);bone([[-.194,.482,.15,.023],[-.193,.482,.196,.0165]],.014);egg([-.193,.49,.212],[.008,.006,.006],.004)
  for(const s of [-1,1]){egg([-.194+s*.034,.482,.112],[.0085,.032,.018],.008,[.2,0,s*.35]);egg([-.194+s*.017,.5,.158],[.005,.005,.005],.003);bone([[-.232+s*.036,.13,-.01,.036],[-.234+s*.044,.075,.03,.021],[-.234+s*.044,.045,-.01,.015],[-.234+s*.044,.036,.028,.014]],.018)}
  bone([[-.236,.34,.105,.026],[-.246,.25,.135,.018],[-.236,.2,.165,.014]],.015);bone([[-.185,.35,.115,.026],[-.15,.36,.165,.018],[-.115,.385,.18,.015]],.015);bone([[-.24,.12,-.075,.014],[-.27,.1,-.13,.012],[-.25,.16,-.17,.008]],.012,{smooth:3})
  egg([-.193,.465,.2],[.04,.021,.026],.005);for(let i=-1;i<2;i++)bone([[-.193+i*.018,.488,.19,.0022],[-.186+i*.018,.487,.212,.0022]],.003,{list:cuts})
 },
 // A bishop in his cape and lace, a book on his arm, the other hand at his waist.
 karel(){
  sway=-0.034
  ground(.24)
  robe([[.02,.235,.2,0,.0,.05,.08],[.12,.21,.178,0,0,.048,.05],[.3,.19,.16,0,0,.04,.03],[.55,.17,.14,0,0,.028,0],[.8,.14,.115,0,0,.01,0]],{n:12,phase:.7,hem:.018})
  foot([.075,.055,.13],.3,0,true);swath([[-.1,.2,.17],[-.15,.09,.2],[-.24,.035,.2]],[[.02,.14,.2],[-.02,.06,.23],[-.12,.03,.26]],4,.017);swath([[.1,.18,.16],[.16,.08,.17],[.25,.035,.15]],[[.16,.2,.08],[.21,.09,.08],[.27,.035,.04]],3,.018)
  bone([[.07,.76,.035,.075],[.08,.45,.118,.066],[.08,.18,.075,.055]],.06)
  // The rochet ends in a broad hem of lace.
  robe([[.415,.208,.172,.004,.002,.034,.16],[.55,.196,.163,.004,.002,.031,.12],[.72,.172,.143,.002,.002,.023,.06],[.9,.145,.115,0,.002,.012,0],[1.1,.14,.1,0,0,.006,0]],{n:15,phase:2.1,hem:.014})
  lace(.425,.208,.172,.004,.002,[.45,.49],26)
  const Re=[-.232,.985,.02],Rw=[-.19,1.03,.16],Le=[.232,.965,.04],Lw=[.045,.905,.165]
  sleeve([-.14,1.17,0],Re,Rw,.046,.05);hand(Rw,[-.05,.55,.45],[-.95,.1,.3],{curl:1.0})(-1);sleeve([.14,1.17,0],Le,Lw,.052,.06);hand(Lw,[-.95,-.05,.15],[0,.25,1],{curl:.4})(1)
  // The cape: smooth over the shoulders, long folds towards its edge.
  robe([[.925,.228,.17,.004,.004,.024,.1],[1.0,.226,.165,.002,.002,.02,.06],[1.1,.198,.14,0,0,.013,0],[1.19,.145,.1,0,-.002,.006,0],[1.25,.07,.062,0,0,0,0]],{n:9,phase:.2,hem:.02})
  swath([[-.13,1.19,.07],[-.03,1.1,.15],[.1,1.03,.165],[.2,.99,.1]],[[-.15,1.12,.09],[-.05,1.0,.17],[.08,.955,.18],[.2,.935,.11]],4,.012,{sag:.015})
  bone([[-.06,1.262,.024,.012],[0,1.248,.058,.013],[.06,1.262,.024,.012]],.008,{smooth:3});for(let i=0;i<5;i++)egg([.012,1.2-.034*i,.094+.0135*i],[.0055,.0055,.005],.004)
  // Book in his right hand, leaning on the shoulder.
  box([-.178,1.165,.165],[.062,.09,.021],.003,[-.16,.5,.1],.006);box([-.172,1.166,.166],[.061,.0845,.0155],.002,[-.16,.5,.1],.002)
  for(const h of [-.05,0,.05])bone([[-.236,1.165+h,.197,.0045],[-.2,1.168+h,.196,.0045]],.003)
  bone([[.012,1.05,.163,.006],[.02,.985,.183,.006]],.003);bone([[-.004,1.03,.17,.006],[.032,1.034,.172,.006]],.003)
  neck([0,1.215,-.006],[0,1.29,.004]);head([0,1.27,.006],[.08,-.18,.05],{hair:'short'})
  // Biretta with its three ridges.
  placed([0,1.27,.006],[.08,-.18,.05],1,()=>{robe([[.158,.066,.076,0,-.012,0,0],[.2,.069,.079,0,-.012,0,0],[.236,.08,.089,0,-.012,0,0]],{k:.006});for(const a of [0,PI*2/3,-PI*2/3,PI])bone([[0,.236,-.012,.009],[.05*sin(a),.246,-.012+.055*cos(a),.0105],[.075*sin(a),.24,-.012+.082*cos(a),.006]],.007,{smooth:3});egg([0,.251,-.012],[.012,.011,.012],.005);egg([0,.232,-.012],[.074,.01,.082],.004)})
 },
 // A missionary in a surplice with a stole looks up to the cross in his hand.
 frantisek(){
  sway=0.036
  ground(.235)
  robe([[.02,.215,.18,.0,.0,.046,.05],[.14,.192,.165,0,0,.043,.03],[.34,.172,.148,0,0,.036,0],[.6,.15,.125,0,0,.02,0]],{n:12,phase:1.9,hem:.018});foot([-.085,.055,.12],-.35,0,true);foot([.08,.055,.1],.4,0,true)
  robe([[.36,.198,.168,.004,.004,.036,.1],[.5,.188,.16,.004,.004,.034,.08],[.7,.17,.142,.002,.002,.027,.03],[.9,.146,.115,0,.002,.016,0],[1.08,.152,.108,0,0,.009,0],[1.2,.132,.085,0,-.004,.004,0],[1.25,.06,.055,0,0,0,0]],{n:16,phase:.5,hem:.012});lace(.37,.198,.168,.004,.004,[.395,.435],26)
  bone([[-.07,.76,.03,.075],[-.08,.44,.112,.066],[-.08,.16,.065,.055]],.06)
  const Re=[-.245,.99,.02],Rw=[-.275,.83,.135],Le=[.222,.965,.045],Lw=[.085,1.035,.165]
  // Wide sleeves with a hanging mouth.
  sleeve([-.145,1.18,0],Re,Rw,.05,.09);swath([[-.2,1.05,.0],[-.225,.86,.0],[-.225,.72,.05]],[[-.24,.97,.05],[-.285,.82,.09],[-.285,.7,.11]],5,.017);hand(Rw,[-.35,-.5,.75],[-.5,.75,.2],{curl:.25,spread:.22})(-1)
  sleeve([.145,1.18,0],Le,Lw,.055,.1);swath([[.2,1.05,.0],[.25,.86,.02],[.24,.7,.05]],[[.13,.98,.13],[.15,.86,.16],[.17,.74,.15]],6,.018);hand(Lw,[-.35,.8,.1],[-.2,.1,1],{curl:1.35})(1)
  // Stole: two flat bands with a rim, crosses and fringe at the ends.
  for(const s of [-1,1]){
   const line=[[s*.07,1.235,.03],[s*.066,1.15,.105],[s*.06,.95,.128],[s*.068,.75,.16],[s*.078,.56,.183],[s*.084,.45,.19]],c=new T.CatmullRomCurve3(line.map(p=>new V(...p)))
   for(let i=0;i<7;i++){const o=(i-3)/3;bone(line.map(([x,y,z],j)=>[x+o*(.022+(j>4?.007:0)),y,z+.003-o*s*.006,.0085]),.01,{smooth:3})}
   for(const o of [-1,1])bone(line.map(([x,y,z],i)=>[x+o*(.024+(i>4?.006:0)),y,z+.009-o*s*.007,.0045]),.004,{smooth:4})
   for(const t of [.3,.55,.86]){const p=c.getPoint(t);bone([[p.x,p.y+.018,p.z+.013,.0045],[p.x,p.y-.018,p.z+.015,.0045]],.003);bone([[p.x-.014,p.y,p.z+.014,.0045],[p.x+.014,p.y,p.z+.014,.0045]],.003)}
   for(let i=0;i<6;i++)bone([[line[5][0]+(i-2.5)*.0105,.45,.194,.0042],[line[5][0]+(i-2.5)*.0112,.418,.197,.0038]],.002)
  }
  bone([[-.055,1.255,.03,.012],[0,1.242,.058,.013],[.055,1.255,.03,.012]],.008,{smooth:3})
  // The cross he looks at.
  bone([[.05,.98,.2,.0105],[.108,1.33,.15,.0105]],.004);bone([[.03,1.265,.17,.01],[.158,1.24,.148,.01]],.004);for(const p of [[.11,1.342,.149],[.025,1.267,.171],[.163,1.239,.147]])egg(p,[.0145,.0145,.012],.005)
  neck([0,1.215,-.006],[.006,1.292,.006]);head([.006,1.272,.006],[-.24,.42,-.06],{hair:'short',beard:.05,open:.003})
 },
 // Our Lady with the Child on her left arm, a crown and a wide mantle. She
 // stands on the dragon among clouds.
 marie(){
  sway=0.04
  // Clouds and the coiled dragon with its head at her right foot.
  for(let i=0;i<15;i++){const a=2*PI*i/15,r=.19+.04*dice();egg([r*sin(a)*1.12,.05+.03*dice(),r*cos(a)*.86],[.075+.02*dice(),.055,.07],.018)}
  egg([0,.05,0],[.21,.065,.17],.03)
  bone([[.27,.07,.02,.014],[.29,.13,.1,.03],[.2,.13,.19,.045],[.05,.125,.215,.052],[-.1,.14,.2,.05],[-.21,.17,.15,.042],[-.275,.18,.14,.038]],.02,{smooth:4})
  for(let i=0;i<11;i++){const t=i/10;egg([lerp(.22,-.2,t),.175+.012*sin(t*9)+.014*t,lerp(.17,.16,t)+.045*sin(PI*t)],[.013,.017,.009],.006)}
  egg([-.295,.185,.15],[.047,.034,.036],.018,[0,0,.2]);bone([[-.32,.2,.16,.021],[-.375,.205,.175,.014]],.012);bone([[-.315,.165,.16,.017],[-.365,.15,.18,.009]],.01);egg([-.305,.21,.178],[.009,.008,.008],.004);for(const s of [0,1])bone([[-.275,.21,.135+.03*s,.011],[-.245,.25,.12+.04*s,.004]],.008)
  swath([[.18,.12,-.08],[.29,.2,-.05],[.36,.3,.0]],[[.17,.08,.06],[.28,.12,.08],[.37,.17,.09]],5,.013)
  // Gown and the free knee under it.
  robe([[.12,.215,.17,0,.0,.05,.05],[.24,.195,.158,0,0,.046,.03],[.45,.172,.148,0,.004,.036,0],[.7,.15,.125,0,.004,.022,0],[.9,.112,.092,0,0,.01,0],[1.05,.128,.1,0,0,.006,0],[1.18,.12,.08,0,-.004,.003,0],[1.235,.05,.048,0,0,0,0]],{n:12,phase:.9,hem:.015})
  bone([[-.07,.74,.05,.07],[-.085,.5,.15,.062],[-.08,.25,.115,.05]],.06);egg([-.05,1.095,.082],[.045,.042,.03],.03);egg([.05,1.095,.082],[.045,.042,.03],.03)
  bone([[-.1,.93,.05,.009],[0,.925,.095,.009],[.1,.93,.05,.009]],.008,{smooth:3})
  // The mantle: wide behind, over both shoulders, drawn across her body.
  robe([[.13,.265,.13,0,-.075,.05,.1],[.35,.27,.13,0,-.07,.048,.07],[.65,.25,.12,0,-.055,.04,.03],[.92,.21,.1,0,-.04,.025,0],[1.12,.165,.082,0,-.025,.012,0],[1.235,.075,.055,0,-.015,0,0]],{n:12,phase:2.6,hem:.03})
  swath([[-.15,1.13,.05],[-.24,.93,.07],[-.265,.62,.07],[-.235,.3,.09]],[[-.18,1.12,-.02],[-.285,.88,-.01],[-.305,.55,-.01],[-.29,.2,.0]],6,.021)
  swath([[-.27,.76,-.02],[-.225,.72,.1],[-.09,.7,.175],[.06,.76,.185],[.19,.9,.13]],[[-.28,.46,-.02],[-.215,.37,.12],[-.03,.35,.215],[.12,.5,.215],[.255,.8,.12]],13,.021,{sag:.045})
  swath([[.19,.95,.12],[.255,.8,.12],[.27,.55,.1],[.25,.25,.08]],[[.22,.97,.03],[.31,.78,.02],[.325,.48,.02],[.3,.17,.0]],6,.021)
  swath([[.16,.86,.17],[.19,.68,.2],[.15,.47,.2]],[[.24,.86,.13],[.27,.63,.15],[.24,.38,.15]],5,.0165)
  const Re=[-.235,.98,.03],Rw=[-.215,.93,.175],Le=[.215,.965,.05],Lw=[.09,.915,.2]
  sleeve([-.13,1.16,0],Re,Rw,.046,.05);hand(Rw,[.25,.1,.8],[-.6,.75,0],{curl:1.35})(-1);sleeve([.13,1.16,0],Le,Lw,.044,.05);hand(Lw,[-.95,.1,.1],[-.05,-.2,1],{curl:.35})(1)
  // Veil on her shoulders.
  swath([[-.058,1.4,.0],[-.085,1.3,-.005],[-.135,1.2,.02]],[[.0,1.42,-.085],[.0,1.28,-.095],[.0,1.17,-.1]],6,.017);swath([[.058,1.4,.0],[.085,1.3,-.005],[.135,1.2,.02]],[[.0,1.42,-.085],[.0,1.28,-.095],[.0,1.17,-.1]],6,.017)
  bone([[-.12,1.21,.03,.014],[-.05,1.16,.09,.014],[.03,1.14,.105,.014]],.012,{smooth:3});bone([[.12,1.21,.03,.014],[.07,1.17,.08,.013],[.03,1.14,.105,.013]],.012,{smooth:3})
  neck([0,1.205,-.004],[0,1.285,.006],.031);head([0,1.265,.008],[.1,-.05,.05],{hair:'woman',female:true})
  // The crown: a jewelled ring, leaves and arches under a small orb.
  placed([0,1.265,.008],[.1,-.05,.05],1,()=>{
   robe([[.15,.069,.078,0,-.012,0,0],[.18,.072,.08,0,-.012,0,0]],{k:.004});for(let i=0;i<28;i++){const a=2*PI*i/28;egg([.0725*sin(a),.151+.03*(i%2),-.012+.081*cos(a)],[.0062,.0062,.0062],.003)}
   for(let i=0;i<8;i++){const a=2*PI*i/8,x=sin(a),z=cos(a);bone([[.07*x,.175,-.012+.078*z,.011],[.081*x,.205,-.012+.088*z,.0085],[.085*x,.232,-.012+.092*z,.004]],.005);for(const s of [-1,1])egg([.079*x+s*.011*z,.206,-.012+.086*z-s*.011*x],[.0075,.0075,.0075],.004);if(i%2)bone([[.078*x,.2,-.012+.085*z,.006],[.055*x,.252,-.012+.06*z,.006],[0,.262,-.012,.006]],.004,{smooth:3})}
   egg([0,.276,-.012],[.0155,.0155,.0155],.004);bone([[0,.288,-.012,.004],[0,.318,-.012,.004]],.002);bone([[-.011,.306,-.012,.004],[.011,.306,-.012,.004]],.002)
  })
  // The Child leans against her and reaches for the sceptre.
  egg([.105,1.02,.165],[.052,.066,.045],.02,[.1,0,-.2]);egg([.115,.965,.185],[.052,.044,.05],.02);bone([[.1,.965,.205,.034],[.045,.95,.25,.029],[.04,.885,.245,.021]],.018);bone([[.135,.955,.205,.034],[.105,.92,.262,.029],[.1,.85,.258,.021]],.018)
  bone([[.04,.885,.245,.018],[.03,.868,.268,.0125]],.01);bone([[.1,.85,.258,.018],[.09,.833,.282,.0125]],.01);bone([[.075,1.06,.18,.024],[.02,1.035,.215,.019],[-.045,1.025,.225,.0135]],.014);egg([-.055,1.025,.226],[.015,.011,.011],.006);bone([[.14,1.055,.16,.024],[.165,1.0,.195,.018],[.125,.965,.225,.0135]],.014)
  neck([.1,1.075,.165],[.096,1.11,.17],.02);head([.095,1.095,.168],[.1,-.5,.12],{hair:'short',scale:.68})
  swath([[.07,.985,.21],[.12,.97,.235],[.165,.985,.2]],[[.07,.94,.225],[.13,.915,.25],[.18,.93,.2]],3,.011)
 },
 // Rosalia rests on a rock with her head in her hand, a skull at her side.
 rozalie(){
  for(let i=0;i<34;i++)box([-.7+1.42*(i+.5)/34,.035+.03*dice(),-.08+.34*dice()],[.05+.03*dice(),.035+.03*dice(),.06+.03*dice()],.014,[.5*dice(),dice()*3,.6*dice()-.3],.012);for(let i=0;i<9;i++)box([.55+.022*i,.08+.012*i,-.08+.2*dice()],[.055,.05,.07],.014,[dice(),dice()*3,dice()],.012)
  // The rib cage turns towards us, the pelvis stays on its side.
  egg([.006,.235,.092],[.164,.137,.126],.045,[0,0,.1])
  bone([[.045,.24,.08,.105],[.15,.248,.082,.092],[.29,.306,.088,.117],[.375,.345,.08,.091]],.05,{smooth:3})
  egg([.309,.309,.105],[.148,.111,.123],.04,[0,0,.36])
  bone([[.434,.242,.145,.06],[.37,.352,.09,.078],[.32,.46,.032,.063]],.04)
  // Two staggered knees and a calf beneath the drape, with the ankles clear.
  bone([[-.02,.246,.035,.108],[-.29,.255,.035,.068],[-.44,.186,.06,.062],[-.62,.137,.078,.032]],.039,{smooth:3})
  bone([[-.02,.234,.155,.091],[-.22,.215,.21,.076],[-.31,.199,.23,.061],[-.425,.16,.209,.059],[-.575,.126,.207,.032]],.034,{smooth:3})
  foot([-.62,.137,.078],-1.24,.15)
  foot([-.575,.126,.207],-.75,.025)
  // Wrap the cloth over the near knee before letting it fall to the ledge.
  swath([[-.54,.18,.075],[-.31,.318,.04],[-.12,.34,.058],[.1,.316,.08]],
        [[-.53,.161,.242],[-.31,.234,.29],[-.14,.25,.286],[.1,.239,.21]],10,.016,{sag:-.024})
  swath([[-.53,.161,.242],[-.31,.234,.29],[-.14,.25,.286],[.1,.239,.21]],
        [[-.515,.082,.24],[-.31,.079,.273],[-.14,.095,.284],[.13,.14,.205]],7,.014,{sag:.014})
  swath([[-.12,.345,.05],[-.052,.335,.167],[-.105,.206,.263],[-.17,.085,.29]],
        [[.153,.333,.04],[.143,.297,.172],[.107,.197,.212],[.07,.083,.237]],9,.015)
  swath([[.142,.329,.112],[.26,.402,.132],[.363,.427,.118]],
        [[.148,.188,.169],[.258,.211,.201],[.36,.27,.189]],8,.014,{sag:.022})
  // The lower shoulder bears her weight. The elbow rests directly below
  // the wrist and the hand supports the side of her head.
  bone([[.434,.242,.145,.058],[.533,.202,.16,.049],[.632,.18,.173,.04]],.025)
  bone([[.632,.18,.173,.04],[.641,.27,.157,.038],[.618,.382,.123,.023]],.019,{smooth:3})
  hand([.618,.382,.123],[-.12,.94,-.32],[.88,.22,.46],{curl:.33,scale:1.55})(-1)
  // The other elbow points towards the hip. The forearm falls forward
  // over the waist, with the back of the hand visible above the skull.
  bone([[.32,.46,.032,.063],[.217,.447,.072,.054],[.097,.414,.129,.048]],.023)
  bone([[.097,.414,.129,.048],[.069,.373,.207,.047],[.017,.274,.281,.026]],.017)
  for(let i=0;i<3;i++){
   const x=.033+i*.016,y=.302+i*.031,z=.262-i*.026
   bone([[x+.043,y+.014,z-.013,.012],[x+.024,y+.014,z+.036,.013],[x-.025,y,z+.04,.014],[x-.041,y-.014,z-.007,.013]],.009,{smooth:3})
  }
  hand([.017,.274,.281],[-.46,-.9,.26],[0,.25,1],{curl:.38,scale:1.46})(1)
  neck([.389,.359,.081],[.479,.428,.079],.044)
  placed([.47,.424,.075],[-.13,-.11,-.86],1,()=>{seed=77;head([0,0,0],[0,0,0],{hair:'woman',female:true})})
  // Skull and a little cross in front of her.
  egg([-.045,.135,.285],[.043,.042,.05],.01);egg([-.045,.1,.312],[.028,.024,.026],.014);for(const s of [-1,1])egg([-.045+s*.0165,.13,.332],[.0105,.0105,.012],.005,undefined,cuts);egg([-.045,.112,.338],[.005,.008,.01],.003,undefined,cuts)
  bone([[.2,.07,.27,.0095],[.36,.12,.25,.0095]],.004);bone([[.3,.145,.262,.009],[.325,.065,.25,.009]],.004)
 }
}
// A border of lace: scallops along the hem and rows of small holes above it.
function lace(y,a,b,x,z,rows,n){
 for(let i=0;i<n;i++){
  const u=2*PI*i/n
  for(const [j,h] of rows.entries())egg([x+(a+.004)*sin(u+j*PI/n),h,z+(b+.004)*cos(u+j*PI/n)],[.0095,.0105,.028],.005,[0,u,0],cuts)
 }
}

// ---- From the field to a surface.
const step=+process.env.STEP||(workerData==='rozalie' ? .005 : .0072),block=8
// The hips lean to one side and the shoulders to the other.
const lean=y=>y<0?0:y<1.05?sway*sin(PI*y/1.05):-.35*sway*sin(PI*min(1,(y-1.05)/.45))
// Order matters: bodies and cloth, then what is cut away, then eyes in sockets.
function measure(lists,x,y,z){
 let d=9
 for(let n=0;n<3;n++){const list=lists[n]
  for(let i=0;i<list.length;i++){
   const p=list[i],l=(n===1?-d:d)+p.k+p.r;if(l<0)continue
   const a=x-p.x,b=y-p.y,c=z-p.z;if(a*a+b*b+c*c>l*l)continue
   d=n===1?-join(-d,p.f(x,y,z),p.k):join(d,p.f(x,y,z),p.k)
  }
 }
 return d
}
// Each little cube of space keeps only the parts that can reach it.
const cube=.06,half=cube*.87,reach=new Map()
function field(x,y,z){
 x-=lean(y)
 const i=floor(x/cube),j=floor(y/cube),k=floor(z/cube),key=(i+99)*40000+(j+99)*200+k+99
 let near=reach.get(key)
 if(!near){
  const a=(i+.5)*cube,b=(j+.5)*cube,c=(k+.5)*cube,all=[parts,cuts,late],d=max(0,measure(all,a,b,c))
  near=all.map(list=>list.filter(p=>hypot(a-p.x,b-p.y,c-p.z)-p.r-p.k<d+2.2*half));reach.set(key,near)
 }
 return measure(near,x,y,z)
}
function carve(name){
 parts=[];cuts=[];late=[];sway=0;seed=4711;figures[name]()
 const low=[9,9,9],high=[-9,-9,-9];for(const p of parts)[p.x,p.y,p.z].forEach((v,i)=>{low[i]=min(low[i],v-p.r);high[i]=max(high[i],v+p.r)})
 low[1]=max(low[1],-.012);for(let i=0;i<3;i++){low[i]-=2*step+(i?0:abs(sway));high[i]+=2*step+(i?0:abs(sway))}
 const size=low.map((v,i)=>Math.ceil((high[i]-v)/step)),N=size.map(n=>n+1),values=new Float32Array(N[0]*N[1]*N[2]).fill(1),id=(i,j,k)=>i+N[0]*(j+N[1]*k)
 // The bounding balls make far values too large, never too small in sign.
 for(let c=0;c<N[2];c+=block)for(let b=0;b<N[1];b+=block)for(let a=0;a<N[0];a+=block){
  const half=block*step/2,d=field(low[0]+a*step+half,low[1]+b*step+half,low[2]+c*step+half),far=abs(d)>half*2.6
  for(let k=c;k<min(c+block,N[2]);k++)for(let j=b;j<min(b+block,N[1]);j++)for(let i=a;i<min(a+block,N[0]);i++)values[id(i,j,k)]=far?d:field(low[0]+i*step,low[1]+j*step,low[2]+k*step)
 }
 const points=[],faces=[],cell=new Map(),corners=[0,1,2,3,4,5,6,7].map(n=>[n&1,n>>1&1,n>>2]),edges=[]
 for(let a=0;a<8;a++)for(const bit of [1,2,4])if(!(a&bit))edges.push([a,a|bit])
 for(let k=0;k<size[2];k++)for(let j=0;j<size[1];j++)for(let i=0;i<size[0];i++){
  let mask=0;const v=corners.map(([a,b,c],n)=>{const q=values[id(i+a,j+b,k+c)];if(q<0)mask|=1<<n;return q})
  if(!mask||mask===255)continue
  const p=[0,0,0];let n=0
  for(const [a,b] of edges)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);n++;for(let q=0;q<3;q++)p[q]+=corners[a][q]+t*(corners[b][q]-corners[a][q])}
  cell.set(id(i,j,k),points.length/3);points.push(...p.map((q,c)=>low[c]+([i,j,k][c]+q/n)*step))
 }
 const get=(i,j,k)=>cell.get(id(i,j,k))
 for(let k=1;k<size[2];k++)for(let j=1;j<size[1];j++)for(let i=1;i<size[0];i++){
  const a=values[id(i,j,k)]<0,quad=(b,p,q,r,s,flip)=>{if(a===b)return;const l=a!==flip?[p,q,r,s]:[s,r,q,p];if(!l.includes(undefined))faces.push(l[0],l[1],l[2],l[0],l[2],l[3])}
  quad(values[id(i+1,j,k)]<0,get(i,j-1,k-1),get(i,j,k-1),get(i,j,k),get(i,j-1,k),false)
  quad(values[id(i,j+1,k)]<0,get(i-1,j,k-1),get(i,j,k-1),get(i,j,k),get(i-1,j,k),true)
  quad(values[id(i,j,k+1)]<0,get(i-1,j-1,k),get(i,j-1,k),get(i,j,k),get(i-1,j,k),false)
 }
 const e=.0014,normals=[],colors=[],light=new T.Color(0xcfc3ab),grime=new T.Color(0x6e6654),tone=new T.Color()
 const slope=(x,y,z)=>{const a=(field(x+e,y,z)-field(x-e,y,z))/(2*e),b=(field(x,y+e,z)-field(x,y-e,z))/(2*e),c=(field(x,y,z+e)-field(x,y,z-e))/(2*e);return [a,b,c,hypot(a,b,c)||1]}
 for(let i=0;i<points.length;i+=3){
  let x=points[i],y=points[i+1],z=points[i+2]
  for(let n=0;n<3;n++){const [a,b,c,l]=slope(x,y,z),d=clamp(field(x,y,z)/(l*l),-.003,.003);x-=d*a;y-=d*b;z-=d*c}
  const [a,b,c,l]=slope(x,y,z),n=[a/l,b/l,c/l];points[i]=x;points[i+1]=y;points[i+2]=z;normals.push(...n)
  let shut=0;for(const [h,w] of [[.009,.24],[.022,.3],[.05,.28],[.1,.18]])shut+=w*clamp(1-field(x+n[0]*h,y+n[1]*h,z+n[2]*h)/h,0,1)
  // Rain washes what looks up, soot stays in the hollows.
  tone.copy(light).lerp(grime,clamp(2.3*shut-.26-.14*n[1]+.05*sin(23*x+9*y)*sin(17*z-6*y),0,.92)).multiplyScalar(1.04-.62*shut);colors.push(tone.r,tone.g,tone.b)
 }
 return {name,points:Float32Array.from(points),normals:Float32Array.from(normals),colors:Float32Array.from(colors),faces:Uint32Array.from(faces)}
}
if(!isMainThread)parentPort.postMessage(carve(workerData))
else{
 const wanted=process.argv.slice(2),names=wanted.length?wanted:Object.keys(figures),out=wanted.length?process.env.OUT??'brno-saints-look.glb':'brno-saints.glb'
 globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
 const made=await Promise.all(names.map(name=>new Promise((yes,no)=>new Worker(new URL(import.meta.url),{workerData:name}).on('message',yes).on('error',no))))
 const root=new T.Group(),detail={}
 for(const {name,points,normals,colors,faces} of made){
  const g=new T.BufferGeometry();for(const [key,list] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(key,new T.BufferAttribute(list,3));g.setIndex(new T.BufferAttribute(faces,1))
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}));m.name=name;root.add(m);detail[name]={bits:13,error:.0015}
 }
 const glb=await compress(await new GLTFExporter().parseAsync(root,{binary:true}),detail);writeFileSync(out,glb)
 console.log(out,glb.length,'bytes',made.map(m=>m.name+' '+m.faces.length/3).join(', '))
}
