import {motes} from './brno-details.js'
// The last picture of chapter IV: a field road beyond Vyškov on a summer
// evening. Somebody sings alone by the open window of a lonely farmstead, or of the old
// herdsman's cottage of chapter V when the address says ?pastouska.
import * as T from 'three'
import {rise,bend,dice,plain,trees,woods,evening,chimneys} from './landscapes.js'
import {farmstead} from './brno-farm.js'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {lane,earth,stone,sheaves,hills,noise,edge,tuft as ridgeAt} from './brno-fields.js'
import {onQuality} from './settings.js'

const {sin,cos,PI,abs,max,hypot}=Math,{smoothstep,lerp}=T.MathUtils
// The cottage is not public yet. Without the switch it is not even loaded.
const cottage=new URLSearchParams(location.search).has('pastouska')?await import('./pastouska.js'):null
const ground=[0,70,150]
// What differs around the two houses: the place and turn of the gate, the level
// yard, the footpath to the door, the trodden earth, sheaves, trees and grass.
const {gate,turn,flat,door,samples,strips,bare,heaps,far:distant,tufts,scatter,thin,covered,centre}=cottage?{
 gate:[5.2,-4],turn:-.8,flat:[1,10.6,-10.3,10.9],
 door:[[.9,-1.9],[-.1,1.7],[0,.1],[.15,-2.2],[.9,-6.5],[2.05,-10],[cottage.at.door[0],-11.6]],samples:120,strips:260,
 bare:(a,b)=>.6*max(1-smoothstep(hypot((a-1.6)/8.4,(b+10.2)/2.6)+.5*(noise(a*.8,b*.8)-.5),.55,1.05),1-smoothstep(hypot((a-cottage.at.kennel[0])/2.4,(b+8.6)/2.6),.5,1.1)),
 heaps:[[8.6,3.6],[14.6,5.6],[10.6,5.4]],far:[[1.5,-24],[-5.2,-24]],
 tufts:4600,scatter:rand=>[rand()<.5?(rand()-.42)*20:rand()*26-1,7-rand()*27],thin:b=>b<-8&&b>-12?.85:0,
 covered:[[cottage.fenced.west,1],[cottage.fenced.east,1],[cottage.fenced.west,-18],[cottage.fenced.east,-18]],centre:[1,-6]
}:{
 gate:[3.7,-4.9],turn:-.42,flat:[3.6,9,-4.7,5.2],
 door:[[.1,-2.3],[-.05,1.6],[0,.1],[.04,-1.8],[.04,-3.6]],samples:80,strips:150,
 bare:(a,b)=>.55*(1-smoothstep(hypot((a-3)/6,(b+2)/2.2),.5,1.1)),
 heaps:[[10.2,2.8],[16.5,1.5],[7.9,3.9]],far:[[19,-15],[-4.2,-23]],
 tufts:3000,scatter:rand=>[(rand()-.42)*20,7-rand()*18],thin:b=>b<-.6?.8:0,
 covered:[[-7.5,2.5],[13.5,2.5],[-7.5,-11],[13.5,-11]],centre:[2,-3]
}
// The yard lies level, the fields around it roll a little.
const level=rise(...gate)
const local=(x,z)=>{const a=x-gate[0],b=z-gate[1];return [a*cos(turn)-b*sin(turn),a*sin(turn)+b*cos(turn)]}
const yard=(x,z)=>{const [a,b]=local(x,z);return 1-smoothstep(hypot(max(abs(a-flat[0])-flat[1],0),max(abs(b-flat[2])-flat[3],0)),0,2.4)}
const height=(x,z)=>lerp(rise(x,z),level,yard(x,z))
export function eveningRoad(scene){
 const root=new T.Group(),k=kit(),rand=dice(1850);scene.add(root)
 root.position.set(...ground);root.visible=false
 const toWorld=([x,y,z])=>[x+ground[0],y+ground[1],z+ground[2]]
 const out=(a,b)=>[gate[0]+a*cos(turn)+b*sin(turn),gate[1]-a*sin(turn)+b*cos(turn)]
 // The footpath leaves the road, passes the gate and ends at the door. He
 // walks its first part and stops between the jugs.
 const point=([x,z])=>new T.Vector3(x,0,z)
 const track=new T.CatmullRomCurve3([[bend(.8),.8],[bend(-.6)+.25,-.6],door[0],...door.slice(1).map(p=>out(...p))].map(point),false,'centripetal')
 track.arcLengthDivisions=cottage?600:400
 const whole=track.getLength(),steps=Array.from({length:samples+1},(_,i)=>track.getPointAt(i/samples)),halt=cottage?whole*steps.findIndex(p=>local(p.x,p.z)[1]<.4)/samples:whole-3.95
 const path=(x,z)=>{let d=99;for(const p of steps)d=Math.min(d,hypot(x-p.x,z-p.z));return d}
 const stubble=new T.Color(0xc4a25c),shade=new T.Color(0xaa8748),meadow=new T.Color(0x7d8a3a),far=new T.Color(0x9aa24c),soil=new T.Color(0x9c7a50)
 const paint=(c,x,z)=>{
  c.copy(stubble).lerp(shade,.5+.5*sin((x+.2*z)*5))
  const n=((Math.floor((x+.3*z)/6.5)%3)+3)%3
  c.lerp([far,shade,meadow][n],.8*smoothstep(-z,16,19))
  c.lerp(meadow,max(yard(x,z),1-smoothstep(abs(x-bend(z)),1.5,2.3)))
  // Trodden earth inside the fence.
  const [a,b]=local(x,z)
  c.lerp(soil,bare(a,b))
 }
 plain(root,paint,height)
 // The ground between its corners a metre apart, so the edges of the road match.
 const corner=new Map(),mixed=new T.Color()
 const under=(c,x,z)=>{
  const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;c.setRGB(0,0,0)
  for(const [i,j,w] of [[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]]){
   const key=(a+i)+','+(b+j);if(!corner.has(key)){paint(mixed,a+i,b+j);corner.set(key,mixed.clone())}
   const q=corner.get(key);c.r+=q.r*w;c.g+=q.g*w;c.b+=q.b*w
  }
 }
 const dust=new T.Color(0xb3a586),clay=new T.Color(0x857660),worn=new T.Color(0x6a604f),weeds=new T.Color(0x858a40),bell=(d,w)=>Math.exp(-d*d/(w*w)),soilskin=earth()
 // Two wandering ruts, a patchy ridge of grass between them and frayed edges.
 const rows=[];for(let z=9,s=0;z>-37;){const step=z>-9?.16:.42;rows.push({x:bend(z),z,tx:(bend(z)-bend(z+.1))/.1,tz:-1,s});z-=step;s+=step}
 lane(root,rows,1.5,26,soilskin,under,height,(u,s,c,x,z)=>{
  const side=x>bend(z)?1:-1,d=abs(x-bend(z)),lim=edge(z,side)+.16*(noise(x*4.3,z*4.3)-.5),on=1-smoothstep(d,lim-.2,lim+.1)
  const rut=bell(d-.47-.13*(noise(z*.5,side*3)-.5),.13+.05*noise(z*.9,side+20))*(.45+.55*noise(z*.8,side*9+60)),ridge=(1-smoothstep(abs(x-bend(z)-.12*(noise(z*.7,90)-.5)),.08,.27))*ridgeAt(z)
  mixed.copy(clay).lerp(dust,noise(x*1.3,z*1.1)*.75+.35*noise(x*5.5,z*5.5)-.05).lerp(worn,(cottage?.8:1.04)*rut).lerp(weeds,(cottage?.85:.98)*ridge)
  c.lerp(mixed,on)
  return .006+on*(.03+.034*noise(x*2.6,z*2.6)+.018*ridge-.036*rut)
 })
 // The footpath: narrow, trodden, a little hollow.
 const first=steps.findIndex(p=>p.x-bend(p.z)>.7),walked=[]
 for(let i=0,n=strips,f0=first/samples;i<=n;i++){const f=lerp(f0,1,i/n),p=track.getPointAt(f),q=track.getTangentAt(f);walked.push({x:p.x,z:p.z,tx:q.x,tz:q.z,s:f*whole})}
 lane(root,walked,.62,10,soilskin,under,height,(u,s,c,x,z)=>{
  const lim=.3+.16*(noise(s*.9,u>0?5:15)-.5)+.12*(noise(x*4,z*4)-.5),ends=smoothstep(s,walked[0].s,walked[0].s+.5),on=(1-smoothstep(abs(u),lim-.13,lim+.13))*(.35+.65*ends)
  mixed.copy(clay).lerp(dust,noise(x*1.7,z*1.7)*.8).lerp(worn,.3*bell(u,.16))
  c.lerp(mixed,.92*on)
  return .012+on*(.012+.02*noise(x*3,z*3))
 })
 // Field stones that the plough has turned up lie along both, pebbles on the road.
 for(let i=0,z=7;z>-26;i++){
  z-=.35+1.5*rand();const side=rand()<.5?-1:1,x=bend(z)+side*(edge(z,side)+.1+.28*rand()),size=.06+.17*rand()**2
  if(path(x,z)<.55)continue
  stone(k,x,height(x,z),z,size)
  if(rand()<.4)stone(k,x+side*.2*rand()+.12,height(x,z),z+.24,size*.55)
 }
 for(let i=0;i<9;i++){const p=walked[Math.floor(12+rand()*105)],side=rand()<.5?-1:1,x=p.x-p.tz*side*(.42+.2*rand()),z=p.z+p.tx*side*(.42+.2*rand());stone(k,x,height(x,z),z,.04+.06*rand())}
 for(let i=0;i<60;i++){const z=7-rand()*17,x=bend(z)+(rand()-.5)*1.7;stone(k,x,height(x,z)+.025,z,.012+.022*rand())}
 let map=null;scene.traverse(o=>{if(o.material?.name==='foliage')map=o.material.map})
 const green=new T.MeshLambertMaterial({map,alphaTest:.39,vertexColors:true,side:T.DoubleSide,color:new T.Color(1.75,1.8,1.2),emissive:0x2c3a10})
 let farm
 if(cottage){
  farm=cottage.pastouska(root,level,green);farm.root.position.set(gate[0],level,gate[1]);farm.root.rotation.y=turn
  const [a,y,b]=farm.chimney,[x,z]=out(a,b);farm.chimney=[x,y,z]
 }else farm=farmstead(root,[...gate,level],turn,green)
 // Every heap of sheaves is a little different: with a hat, bare, laid in a
 // cross, or just one that has been forgotten.
 sheaves(root,[[-6.2,1.5,'hat',7],[-8.4,-3,'bare',5],[-6.9,-8.5,'hat',8],[-11.5,-.5,'lying',9],[-12.6,-7,'hat',6],[-9.6,-13,'bare',7],[1.9,4.4,'hat',6],[5.4,2.6,'lying',9],[...heaps[0],'hat',8],[...heaps[1],'bare',6],[-4.7,-2.6,'fallen'],[2.7,2.2,'fallen'],[...heaps[2],'bare',4]],height)
 if(!cottage){
  const gravel=dice(397)
  for(let i=0;i<65;i++){
   const z=6-gravel()*18,x=bend(z)+(i%2?1:-1)*(.57+.36*gravel())
   stone(k,x,height(x,z)+.038,z,.016+.031*gravel())
  }
 }
 k.build(root)
 // Trees in full leaf along the road.
 for(const [o,shape] of woods(root,[[-9.5,-17,1.1,2,2],[...distant[0],1.1,1,3],[...distant[1],1,2,.6],[-15,-9,1.1,1,4]],0x8a7462,false)){const m=new T.Mesh(trees()[shape].leaves,green);o.add(m)}
 const blade=tuft(),m=new T.Object3D(),count=tufts,grass=new T.InstancedMesh(blade,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),count)
 for(let i=0;i<count;){
  const [x,z]=scatter(rand),r=abs(x-bend(z)),home=yard(x,z)>.45,green=r<2.2||home,[a,b]=local(x,z)
  if(r<edge(z,x>bend(z)?1:-1)+.02&&(r>.15||ridgeAt(z)<.5||rand()<.4)||path(x,z)<.36||farm.built(a,b)||home&&thin(b)&&rand()<thin(b)||!green&&rand()<.55)continue
  const v=.35+.25*rand();m.position.set(x,height(x,z),z);m.rotation.set(0,rand()*6,0);m.scale.set(v,r<.3?.09:green?.2+.2*rand():.13,v);m.updateMatrix()
  grass.setMatrixAt(i,m.matrix);grass.setColorAt(i++,new T.Color(green?[0xb9c25c,0xa3b04a,0xd3c867][i%3]:0xe6c069).multiplyScalar(1.3))
 }
 const smoke=chimneys(root,[farm.chimney],0xf0dcc8)
 let update=smoke
 if(!cottage){
  // Bend only blade tips. Position-dependent phase keeps neighbouring
  // tufts moving together without updating the instance transforms.
  const wind={value:0}
  grass.material.onBeforeCompile=shader=>{
   shader.uniforms.breeze=wind
   shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    float wave=sin(instanceMatrix[3].x*.9+instanceMatrix[3].z*.56-breeze*1.7);
    vec3 gust=vec3(.11*wave+.045*sin(breeze*3.+wave),0.,.04*wave)*position.y;
    transformed+=transpose(mat3(instanceMatrix))*gust;
    #include <project_vertex>`)
  }
  const insects=[],seed=dice(351)
  for(let i=0;i<40;i++){
   const [x,z]=out(seed()*7-3.5,seed()*6-1)
   insects.push(x,height(x,z)+.44+seed()*1.34,z)
  }
  const drift=motes(root,insects,0xffedb5,.019)
  update=t=>{smoke(t);wind.value=t;drift(t,.73,.32)}
 }
 grass.frustumCulled=false;grass.receiveShadow=true;root.add(grass);onQuality(q=>{grass.count=Math.round(count*q.grass)})
 hills(root,[-.93,-.37])
 evening(root,[[-1,0xd8b48a],[0,0xf2c48c],[.07,0xf3b585],[.2,0xd9b3ab],[.42,0x9db1cf],[1,0x5f86b8]])
 // What the low sun has to cover: the road he walks and the whole yard.
 const seen=[[bend(6.6)-1.4,7],[bend(6.6)+4,7],...covered.map(p=>out(...p))].flatMap(([x,z])=>[0,6.4].map(y=>new T.Vector3(...toWorld([x,y,z]))))
 return {cottage:!!cottage,root,toWorld,out,seen,centre:new T.Vector3(...toWorld([out(...centre)[0],0,out(...centre)[1]])),halt,road:z=>[bend(z),height(bend(z),z)+.035,z],height,
  way(s){const p=track.getPointAt(Math.min(1,s/whole));return [p.x,height(p.x,p.z)+.03,p.z]},update}
}
