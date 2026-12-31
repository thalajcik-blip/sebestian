// The narrow flower bed under the front wall of the herdsman's cottage:
// hollyhocks, blue larkspur and marigolds in summer, dry stalks with seeds in
// autumn and winter, young leaves and cowslips in spring. Each season is one mesh.
import * as T from 'three'
import {dice} from './brno-masonry.js'

const {sin,cos,PI,abs,min,max,sqrt}=Math,V=T.Vector3
// A small shape with a weight at each vertex: 0 takes the inner colour, 1 the outer.
function shape(points,faces,weights){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(faces.flat());g.computeVertexNormals()
 return {p:g.attributes.position.array,n:g.attributes.normal.array,faces:faces.flat(),weights}
}
// Rings around a centre. at(f,a) gives [radius, height, weight].
function round(rings,around,at){
 const points=[[0,at(0,0)[1],0]],weights=[at(0,0)[2]],faces=[]
 rings.forEach((f,i)=>{for(let j=0;j<around;j++){
  const a=j/around*2*PI,[r,y,w]=at(f,a),b=1+i*around+j,c=1+i*around+(j+1)%around
  points.push([r*sin(a),y,r*cos(a)]);weights.push(w);faces.push(i?[b-around,b,c,b-around,c,c-around]:[0,b,c])
 }})
 return shape(points,faces,weights)
}
const petal=a=>abs(cos(2.5*a))
// Five overlapping petals of a wide silken funnel. Everything opens towards +y.
const mallow=round([.22,.72,1],15,(f,a)=>[f*(1-.13*(1-petal(a))**2*f),.5*f**1.5+.05*f*f*sin(5*a+1)-.03*f*sin(10*a),f<.1?.1:f<.3?0:min(1,.5+.55*f)])
const bud=round([.7,1,.05],5,(f,a)=>[0,0,0]),lobed=round([.45,1],15,(f,a)=>{
 const notch=max(0,1-abs(a-PI)/.45),r=f<1?.45:(.8+.2*petal(a)**.7)*(1-.6*notch)
 return [r,f*f*(.12*cos(5*a)-.17)+.07*f,f<1?.45:.6+.4*(1-petal(a))]})
{
 // The bud is an egg, drawn from its foot to the tip.
 const r=[.85,.95,.1],y=[.4,1.15,1.8];for(let i=0;i<3;i++)for(let j=0;j<5;j++){const a=j/5*2*PI,q=3*(1+5*i+j);bud.p[q]=r[i]*sin(a);bud.p[q+1]=y[i];bud.p[q+2]=r[i]*cos(a);bud.n[q]=sin(a);bud.n[q+1]=.5*(i-1);bud.n[q+2]=cos(a);bud.weights[1+5*i+j]=i?1:0}
}
// Two wreaths of narrow petals around a dark heart.
const daisy=(()=>{
 const p=[],f=[],w=[]
 for(const [n,r,y,shift] of [[13,1,.02,0],[8,.66,.13,.3]])for(let i=0;i<n;i++){
  const a=i/n*2*PI+shift,b=p.length,o=(s,t,h)=>[s*sin(a+t),h,s*cos(a+t)]
  p.push(o(.1,0,y),o(r*.75,n>9?.2:.32,y+.16*r),o(r*.75,n>9?-.2:-.32,y+.16*r),o(r,0,y+.1*r));w.push(.35,1,1,1);f.push([b,b+1,b+2,b+2,b+1,b+3])
 }
 const b=p.length;p.push([0,.27,0]);w.push(0);for(let j=0;j<6;j++){const a=j/6*2*PI;p.push([.27*sin(a),.17,.27*cos(a)]);w.push(.12);f.push([b,b+1+j,b+1+(j+1)%6])}
 return shape(p,f,w)
})()
const floret=round([.4,1],10,(f,a)=>[f*(f<1?1.1:.8+.2*petal(a)),.4*f*f,f<1?.55:1])
// A long leaf folded along its middle, one long from its foot.
const blade=shape([[0,0,0],[.11,.09,.35],[0,.05,.38],[-.11,.09,.35],[.1,.13,.68],[0,.09,.7],[-.1,.13,.68],[0,.02,1]],[[0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6]],[0,1,.3,1,1,.3,1,1])
const pod=round([.75,1,.7],9,(f,a)=>[f===.75?.8:f===1?1:.45,f===0?0:f===.75?.1:f===1?.3:.52,f===.7?1:.3])

function bed(){
 const position=[],normal=[],color=[],m=new T.Matrix4(),turn=new T.Matrix3(),v=new V(),q=new T.Quaternion(),a=new T.Color(),b=new T.Color(),c=new T.Color(),up=new V(0,1,0),d=new V(),s=new V(),o=new V(),spin=new T.Quaternion()
 return {
  // Puts a shape at a point so that its +y looks along `to`.
  put(form,at,to,size,inner,outer,roll=0){
   m.compose(o.set(...at),q.setFromUnitVectors(up,d.set(...to).normalize()).multiply(spin.setFromAxisAngle(up,roll)),s.set(...Array.isArray(size)?size:[size,size,size]));turn.getNormalMatrix(m);a.set(inner);b.set(outer)
   for(const i of form.faces){v.fromArray(form.p,3*i).applyMatrix4(m);position.push(v.x,v.y,v.z);v.fromArray(form.n,3*i).applyMatrix3(turn).normalize();normal.push(v.x,v.y,v.z);c.lerpColors(a,b,form.weights[i]);color.push(c.r,c.g,c.b)}
  },
  // A stem through points given by path(f).
  stem(path,r,tip,tone,n=6){
   a.set(tone)
   const ring=(f,k)=>{const p=path(f),w=r+(tip-r)*f,t=k/5*2*PI;return [p[0]+w*sin(t),p[1],p[2]+w*cos(t),sin(t),cos(t)]}
   for(let i=0;i<n;i++)for(let k=0;k<5;k++){const x=[ring(i/n,k),ring(i/n,k+1),ring((i+1)/n,k+1),ring((i+1)/n,k)];for(const j of [0,1,2,0,2,3]){position.push(x[j][0],x[j][1],x[j][2]);normal.push(x[j][3],0,x[j][4]);color.push(a.r,a.g,a.b)}}
  },
  build(root,material){const g=new T.BufferGeometry();for(const [name,list] of [['position',position],['normal',normal],['color',color]])g.setAttribute(name,new T.Float32BufferAttribute(list,3));const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh}
 }
}
const rose=[[0x8c2745,0xd9607f],[0xf6e6bf,0xf8e9dc],[0x4c1024,0x9b2340],[0xc9596f,0xf1b3b8],[0x7a1a30,0xc83c4c]]
// Hollyhocks as [x, distance from the wall, height, colour].
const tall=[[-1.5,.2,1.42,3],[-1.24,.16,1.74,0],[-.98,.24,1.55,1],[-.28,.17,1.72,4],[-.02,.23,1.36,3],[.72,.18,1.76,2],[.97,.23,1.58,1],[3.02,.17,1.66,0],[3.28,.22,1.38,3]]
const spires=[[-.76,.27,.8],[-.62,.2,.95],[-.5,.3,.72],[.24,.21,.92],[.38,.3,.76],[.5,.22,.84]]
// Low ones as [from, to, count].
const rows=[[-3.28,-1.72,9],[-1.62,1.22,19],[2.86,3.6,6]]

// `front` is the plane of the wall. Shows the summer until season() is called.
export function beds(root,front){
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}),rand=dice(1850),near=(a,f=.12)=>new T.Color(a).multiplyScalar(1-f+2*f*rand())
 const full=bed(),dry=bed(),late=bed(),young=bed(),z=d=>front+d
 for(const [x,d,h,n] of tall){
  const lean=.16*(rand()-.5),sway=rand()*6,path=f=>[x+lean*f*f+.018*sin(5*f+sway),h*f,z(d)+.1*f*f+.012*cos(4*f+sway)],[inner,outer]=rose[n]
  full.stem(path,.014,.005,0x6c8443)
  // Large leaves at the foot on long stalks, smaller ones on the way up.
  for(let i=0;i<9;i++){
   const f=.05+.052*i,a=i*2.4+sway,p=path(f),l=.17-.011*i,to=[p[0]+l*sin(a),p[1]+.05+.02*i,max(z(.07),p[2]+l*abs(cos(a))*.9)]
   full.stem(t=>p.map((v,j)=>v+(to[j]-v)*t),.004,.003,0x77904c,1);full.put(lobed,to,[.45*sin(a),1,.35+.3*cos(a)],.112-.0075*i,near(0x8aa35a),near(i%3?0x57773a:0x6b8a45),a)
  }
  // Open flowers around the stalk, facing the light, then buds up to the tip.
  const count=Math.round(9*h/1.6)
  for(let i=0;i<count;i++){
   const f=.4+.42*i/count,a=(i%3-1)*.95+.35*(rand()-.5),p=path(f),size=.066*(1.06-.5*i/count)*(.9+.2*rand()),o=[sin(a),.16+.2*rand(),cos(a)]
   full.put(mallow,[p[0]+.022*o[0],p[1],p[2]+.022*o[2]],o,size,near(inner),near(outer,.07),rand()*6)
   full.put(bud,[p[0]+.028*o[0],p[1]+.004,p[2]+.028*o[2]],o,[.006,.017,.006],0xe8d68a,0xf5e7a8)
  }
  for(let i=0;i<13;i++){const f=.8+.2*i/12,a=i*2.4,p=path(f),r=.026*(1-.6*i/12);full.put(bud,[p[0]+.4*r*sin(a),p[1],p[2]+.4*r*cos(a)],[sin(a),.7,cos(a)],r*.62,0x7c9650,i<5?outer:0x94a862)}
  // What stays of them over the winter leans more and carries seeds.
  if(n===1||x===-.02)continue
  const old=f=>[x+2.6*lean*f*f+.03*sin(5*f+sway),.86*h*f,z(d)+.16*f*f+.02*cos(4*f+sway)]
  dry.stem(old,.012,.004,0x8d7350)
  // Withered leaves hang along them.
  for(let i=0;i<5;i++){const a=i*2.4+sway,p=old(.1+.09*i);dry.put(lobed,[p[0]+.035*sin(a),p[1]-.03,p[2]+.02+.03*abs(cos(a))],[sin(a),.15,.5+abs(cos(a))],[.045,.09,.06],near(0x8a6b42),near(0x6d5233),a)}
  for(let i=0;i<9;i++){const f=.42+.06*i,a=i*2.4,p=old(f);dry.put(pod,[p[0]+.014*sin(a),p[1],p[2]+.014*cos(a)],[sin(a),.5,cos(a)],.02-.001*i,near(0x9a7d55),near(0x6f573a))}
 }
 for(const [x,d,h] of spires){
  const s=rand()*6,path=f=>[x+.05*f*f*sin(s),h*f,z(d)+.07*f*f],hue=rand()<.5?0x4a55a8:0x6a55ad
  full.stem(path,.007,.003,0x6d8a4b)
  // Feathery leaves.
  for(let i=0;i<12;i++){const a=i*2.4,p=path(.05+.035*i);full.put(blade,p,[sin(a)*.4,1,.3],[.2,.2,.1+.05*rand()],0x7f9c5a,near(0x5f8246),a)}
  for(let i=0;i<34;i++){const f=.36+.64*i/34,a=i*2.4,p=path(f),r=.029*(1.1-.75*i/34);full.put(floret,[p[0]+.7*r*sin(a),p[1],p[2]+.7*r*cos(a)],[sin(a),.3,cos(a)],r,0xdcd9ee,near(hue),a)}
 }
 for(const [from,to,count] of rows)for(let i=0;i<count;i++){
  const c=(i/3|0)*3+1,x=from+(to-from)*(c+.5+(i-c)*(.55+.3*rand())+.5*(rand()-.5))/count,open=x<-1.7,d=open?.15+.14*rand():.26+.18*rand(),h=.13+.17*rand()
  for(let j=0;j<9;j++){const a=j*2.4+i,l=.1+.05*rand();full.put(blade,[x,.01+.006*j,z(d)],[0,1,0],[.21,l*.9,l],0x93ad63,near(0x65853f),a)}
  for(let j=0;j<5;j++)late.put(blade,[x,.01+.008*j,z(d)],[.2*(rand()-.5),1,0],[.2,.05,.09+.05*rand()],0xa59655,near(j%2?0x7f8246:0x96804a),j*2.4+i)
  for(let j=0;j<4+i%2;j++){
   const a=j*2.1+i,r=.05+.05*rand(),top=[x+r*sin(a),h*(.8+.35*rand()),z(d)+.03+r*.8*cos(a)],tone=[0xf0951a,0xf6bf33,0xe87d1a][(i/2|0)%3]
   const path=f=>[x+(top[0]-x)*f,top[1]*f,z(d)+(top[2]-z(d))*f];full.stem(path,.0035,.003,0x7c9a50,2)
   const look=[.6*(rand()-.5),1,.75+.3*rand()];full.put(daisy,top,look,.034+.008*rand(),0x9a4d14,near(tone,.06),a)
   // The last ones still bloom in autumn.
   if(j<1+i%2){late.stem(path,.0035,.003,0x8b8b4c,2);late.put(daisy,top,look,.031,0x7d4216,near(0xdd8a22),a)}
  }
 }
 // Spring: fresh rosettes where the hollyhocks will be, cowslips between them.
 for(const [x,d,,] of tall)for(let i=0;i<7;i++){const a=i*2.4+x,l=.045+.012*i;young.put(lobed,[x+l*sin(a),.05+.012*(7-i),z(d)+.04+l*cos(a)],[.5*sin(a),1,.3+.4*cos(a)],.05+.005*i,0xa9c46c,near(0x7fa24b),a)}
 for(const [from,to,count] of rows)for(let i=0;i<count;i++){
  const x=from+(to-from)*(i+.2+.6*rand())/count,d=.2+.2*rand()
  for(let j=0;j<7;j++)young.put(blade,[x,.008,z(d)],[0,1,0],[.3,.07,.075+.04*rand()],0xb2c97a,near(0x7ea350),j*2.4+i)
  if(i%2===0)for(let j=0;j<2;j++){
   const s=.05*(j-.5),h=.13+.05*rand(),path=f=>[x+s*f,h*f,z(d)+.03*f];young.stem(path,.003,.0025,0x9db86c,2)
   for(let k=0;k<6;k++){const a=k*1.05;young.put(floret,[x+s+.017*sin(a),h+.004,z(d)+.03+.017*cos(a)],[sin(a),.25,.4+cos(a)],.0145,0xe9a53a,0xf5dc6a,a)}
  }
 }
 const meshes={leto:full.build(root,material),podzim:late.build(root,material),jaro:young.build(root,material)},stalks=dry.build(root,material)
 const season=name=>{for(const n in meshes)meshes[n].visible=n===name;stalks.visible=name==='podzim'||name==='zima'}
 season('leto')
 return {season}
}
