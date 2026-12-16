import * as T from 'three'
const {sin,cos,hypot,PI}=Math
const {clamp,smoothstep}=T.MathUtils
const sack=new T.Vector3(-2.42,.628,10.72),dish=new T.Vector3(-2.18,0,2.214)
const dist=(p,x,z)=>hypot(x-p.x,z-p.z)
const lathe=profile=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80)
export function feeding(scene,add,maps,audio){
 let seed=9761
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 // Cross woven hessian with two dyed stripes and an uneven folded cuff.
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(1024,512)
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
  const stripe=Math.abs(x%512-256)
  const k=(.77+.13*random()+.10*sin(x*1.57)*cos(y*1.57))*(y<45?.82:1)
  const dye=stripe<10||stripe>15&&stripe<19
  img.data.set([213*k,(dye?78:172)*k,(dye?39:118)*k,255],4*(x+y*1024))
 }
 ctx.putImageData(img,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const cloth=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.006,roughness:1,side:T.DoubleSide})
 const bag=lathe([[.01,0],[.212,0],[.248,.033],[.229,.075],[.256,.14],[.269,.24],[.258,.34],[.233,.43],[.225,.49],[.221,.56],[.218,.62],[.223,.68],[.248,.66],[.249,.633],[.237,.58],[.254,.568],[.252,.55],[.23,.544],[.211,.55],[.203,.603],[.198,.652],[.19,.53]])
 const p=bag.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(x,z)
  const f=smoothstep(y,.28,.66),r=1+.026*sin(7*a+.8*sin(y*13))+.014*cos(16*a-y*4)+.04*f*sin(5*a)
  p.setXYZ(i,x*r+.028*y,y+f*(.017*sin(3*a)+.011*cos(6*a))+.009*sin(2*a+y*14)*smoothstep(y,0,.14),z*r*.92)
 }
 bag.computeVertexNormals()
 add(bag,cloth,sack.x,0,sack.z).rotation.y=.02
 const grain=new T.MeshStandardMaterial({color:0xe1a348,roughness:.89})
 const mound=add(new T.SphereGeometry(1,36,16),grain,sack.x+.016,.586,sack.z)
 mound.scale.set(.208,.054,.19)
 const kernel=new T.SphereGeometry(1,6,4)
 const grainMat=new T.MeshStandardMaterial({roughness:.83})
 const heap=new T.InstancedMesh(kernel,grainMat,1120)
 const tmp=new T.Object3D(),tint=new T.Color()
 function speck(mesh,i,x,y,z){
  tmp.position.set(x,y,z);tmp.rotation.set(.45*random(),6.28*random(),.25*random())
  tmp.scale.set(.006,.004,.009+random()*.005)
  tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
  mesh.setColorAt(i,tint.setHex([0xffdb82,0xd18c2d,0xf5bd61,0xe3aa45][i%4]))
 }
 for(let i=0;i<heap.count;i++){
  const a=i*2.4,r=Math.sqrt(random())*.955
  if(i<1040)speck(heap,i,sack.x+.016+.208*r*sin(a),.588+.054*Math.sqrt(1-r*r)+.006*random(),sack.z+.19*r*cos(a))
  else speck(heap,i,sack.x+.31+random()*.48,.007,sack.z+.54*(random()-.5))
 }
 heap.receiveShadow=true;scene.add(heap)
 // Pressed tin with a rolled edge, water meniscus and reflected skylight.
 const tin=new T.MeshStandardMaterial({color:0xb1b5b2,metalness:.54,roughness:.32,bumpMap:maps[0],bumpScale:.002})
 const rim=new T.MeshStandardMaterial({color:0xe2e1cf,metalness:.36,roughness:.22})
 const basin=lathe([[0,.002],[.106,.002],[.111,.009],[.116,.034],[.139,.076],[.14,.083],[.136,.083],[.134,.076],[.109,.028],[.104,.009],[0,.009]])
 add(basin,tin,dish.x,0,dish.z)
 for(const [r,y,t] of [[.14,.082,.004],[.112,.014,.002],[.12,.044,.0018]])add(new T.TorusGeometry(r,t,8,64).rotateX(PI/2),rim,dish.x,y,dish.z)
 const water=new T.MeshStandardMaterial({color:0x669099,emissive:0x162224,roughness:.09,metalness:.23})
 water.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vBasin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBasin=position.xz/.128;')
  s.fragmentShader='varying vec2 vBasin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  vec2 q=vBasin;
  float sky=smoothstep(-.24,-.20,q.y+.12*q.x+.023*sin(q.x*19.));
  float shine=smoothstep(.72,.79,length(q))*(1.-smoothstep(.80,.86,length(q)));
  outgoingLight+=vec3(.42,.55,.68)*(.24*sky+edge+.32*shine*smoothstep(.05,.4,q.x));
  #include <opaque_fragment>`)}
 const surface=add(new T.CircleGeometry(.128,64).rotateX(-PI/2),water,dish.x,.064,dish.z)
 surface.castShadow=false
 const meniscus=add(new T.TorusGeometry(.126,.0012,6,60).rotateX(PI/2),rim,dish.x,.065,dish.z)
 function waterLevel(u){
  surface.visible=meniscus.visible=u>0
  surface.position.y=.014+.05*u
  meniscus.position.y=surface.position.y+.001
  surface.scale.setScalar(.85+.15*u)
  meniscus.scale.copy(surface.scale)
 }
 waterLevel(0)
 const scatter=new T.InstancedMesh(kernel,grainMat,132)
 scatter.receiveShadow=true;scene.add(scatter);scatter.frustumCulled=false;scatter.count=0
 const scatterSeed=seed
 const grains=Array.from({length:132},()=>{const a=random()*PI*2,r=Math.sqrt(random())*.63;return [sin(a)*r,cos(a)*r,random()*.14,random()*.13+.38]})
 const aim=new T.Vector3(),hand=new T.Vector3(),origin=new T.Vector3()
 let scattered=false,held=false,action='',time=0,age=Infinity,remaining=0
 function prompt(p){
  if(action)return action==='take'?'Nabírám zrní…':'Sypu zrní…'
  if(held&&p.z>1.8&&p.z<11.9)return 'Hrst zrní　·　E　 Nasypat slepicím'
  if(!held&&!remaining&&dist(sack,p.x,p.z)<1.17)return 'E　·　Nabrat hrst zrní'
  return ''
 }
 function interact(p,yaw){
  if(action||!prompt(p))return
  action=held?'throw':'take';time=0
  audio.say(held?'scatter':'grain','feed')
  if(held){
   // Find open ground in the yard, leaving room for the flock around the pile.
   let best=Infinity
   for(let i=0;i<32;i++){
    const a=yaw+i*PI/16
    const x=clamp(p.x-1.65*sin(a),-.65,1.18),z=clamp(p.z-1.65*cos(a),2.9,10.15)
    const d=dist(p,x,z)
    const score=Math.abs(d-1.65)+Math.max(0,1.42-d)*8+.55*(1-cos(a-yaw))
    if(score<best){best=score;aim.set(x,0,z)}
   }
   origin.copy(aim).sub(p).setLength(.61).add(p);origin.y=1.09
  }
 }
 function update(dt,p){
  time+=dt;age+=dt
  const take=action==='take'
  if(action&&!take&&time>=.36&&held){scattered=true;held=false;age=0;remaining=grains.length}
  if(age<1){
   seed=scatterSeed
   scatter.count=remaining
   grains.forEach(([x,z,delay,d],i)=>{
    const u=clamp((age-delay)/d,0,1)
    speck(scatter,i,T.MathUtils.lerp(origin.x,aim.x+x,u),.008+origin.y*(1-u)+4.905*d*d*u*(1-u),T.MathUtils.lerp(origin.z,aim.z+z,u))
   })
   scatter.instanceMatrix.needsUpdate=true
  }else scatter.count=remaining
  if(!action)return null
  const reach=smoothstep(time,0,.37)*(1-smoothstep(time,.54,.97))
  if(take)hand.copy(sack)
  else hand.copy(origin).lerp(p,.38*(1-smoothstep(time,.12,.36))).setY(1.09-.19*smoothstep(time,.36,.69))
  if(time>.97){held=take;action=''}
  return {grip:hand,reach,bend:take?.43*reach:0}
 }
 return {sack,dish,waterLevel,prompt,interact,update,get scattered(){return scattered},get busy(){return !!action},get food(){return age>.45&&remaining?aim:null},
  peck(){remaining=Math.max(0,remaining-3)},
  cleared:(x,z)=>dist(sack,x,z)<.69||dist(dish,x,z)<.4,
  blocked:(x,z)=>dist(sack,x,z)<.52||dist(dish,x,z)<.29}
}
