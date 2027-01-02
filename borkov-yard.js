// The end of Borkov: the herdsman's cottage of pastouska.js with its yard, the
// road from the fields to the village and what lies around. The middle of the
// gate is at the origin, so places from the map are places in the world.
import * as T from 'three'
import {rise,dice,plain,trees,woods,chimneys} from './landscapes.js'
import {kit} from './spring-props.js'
import {blades} from './borkov-plants.js'
import {lane,earth,stone,sheaves,hills,noise,edge,tuft as ridgeAt} from './brno-fields.js'
import {pastouska,at,fenced} from './pastouska.js'
import {houses,homestead} from './borkov-houses.js'
import {road,roadside} from './borkov-ground.js'
import {yardDetails} from './borkov-seasons.js'
import {onQuality} from './settings.js'
import {windShadows,sway} from './breeze.js?canopy'
import {meadow as plants,turf,turfTuft} from './borkov-meadow.js'
import {cover,gloom,snowed,snowy,flakes} from './borkov-snow.js'

const {abs,max,sin,hypot,PI}=Math,{smoothstep,lerp}=T.MathUtils
// Level where one walks, rolling fields beyond.
const flat=(x,z)=>1-smoothstep(hypot(max(abs(x+2)-24,0),max(abs(z+7)-15,0)),0,9)
export const height=(x,z)=>lerp(rise(x*.9,z*.9),0,flat(x,z))
// Points the shadow map covers: the road, the yard and the roof.
export const seen=[[-15,8],[13.5,8],[-12,-18],[13,-18]].flatMap(([x,z])=>[0,6].map(y=>new T.Vector3(x,y,z)))
const to=([x,z])=>new T.Vector3(x,0,z)
// Trodden ways in the yard: to the window, to the door and on to the well.
const paths=[[[1.2,2.7],[.1,1.2],[.12,-.6],[.1,-2.6],[-.6,-6],[-1.9,-9.4],[-2.4,-11.2]],[[.1,-2.6],[.5,-5.5],[1.6,-9],[2.05,-11.5]],[[2.05,-11.2],[4,-9.2],[6.4,-8]]]
 .map(points=>new T.CatmullRomCurve3(points.map(to),false,'centripetal'))

export function borkov(scene,leaves,seasonal=false){
 const root=new T.Group(),k=kit(),rand=dice(1865);root.name='borkov';scene.add(root)
 const trodden=paths.map(p=>p.getSpacedPoints(60)),path=(x,z)=>{let d=99;for(const line of trodden)for(const p of line)d=Math.min(d,hypot(x-p.x,z-p.z));return d}
 const stubble=new T.Color(0xc4a25c),shade=new T.Color(0xaa8748),meadow=new T.Color(0x76873a),far=new T.Color(0x93a04a),soil=new T.Color(0x9c7a50),turned=new T.Color(0x8a6a48)
 const inside=(x,z)=>x>fenced.west&&x<fenced.east&&z<0&&z>fenced.north
 const bare=(x,z)=>.75*max(1-smoothstep(hypot((x-1.2)/8.4,(z+10.6)/2.4)+.5*(noise(x*.8,z*.8)-.5),.55,1.05),1-smoothstep(hypot((x-at.kennel[0])/2.4,(z+8.6)/2.6),.5,1.1),1-smoothstep(hypot(x-at.well[0],z-at.well[1]),1,2.2))
 const paint=(c,x,z)=>{
  const d=z-road(x),strip=((Math.floor((d>0?x+.2*z:z-.25*x)/6.5)%4)+4)%4
  c.copy(stubble).lerp(shade,.5+.5*sin((x+.2*z)*5))
  // Narrow fields in different colours further off.
  c.lerp([far,shade,meadow,turned][strip],.75*smoothstep(hypot(x+1,z+7),21,27))
  c.lerp(meadow,max(1-smoothstep(abs(d),1.6,2.8),smoothstep(x,-12,-9.5)*(1-smoothstep(x,13.5,17))*(1-smoothstep(d,.5,2))*smoothstep(z,-24,-21),.85*homestead(x,z)))
  if(inside(x,z))c.lerp(soil,bare(x,z)).multiplyScalar(.82+.31*noise(.58*x,.58*z))
 }
 plain(root,paint,height);const floor=root.children.at(-1),ground=floor.material=floor.material.clone()
 // The ground between its corners a metre apart, so the edges of the ways match.
 const corner=new Map(),mixed=new T.Color()
 const under=(c,x,z)=>{
  const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;c.setRGB(0,0,0)
  for(const [i,j,w] of [[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]]){
   const key=(a+i)+','+(b+j);if(!corner.has(key)){paint(mixed,a+i,b+j);corner.set(key,mixed.clone())}
   const q=corner.get(key);c.r+=q.r*w;c.g+=q.g*w;c.b+=q.b*w
  }
 }
 const dust=new T.Color(0xb3a586),clay=new T.Color(0x857660),worn=new T.Color(0x6a604f),weeds=new T.Color(0x7f8a3e),bell=(d,w)=>Math.exp(-d*d/(w*w)),skin=earth()
 // Ways fade into the ground at their edges. shares is how much of the earth
 // covers the ground at each vertex.
 const way=Object.assign(skin.clone(),{transparent:true,depthWrite:false})
 let shares=[]
 const fade=order=>{
  const mesh=root.children.at(-1),{geometry}=mesh,rgb=geometry.attributes.color,rgba=new Float32Array(4*rgb.count)
  for(let i=0;i<rgb.count;i++)rgba.set([rgb.getX(i),rgb.getY(i),rgb.getZ(i),shares[i]],4*i)
  geometry.setAttribute('color',new T.BufferAttribute(rgba,4));mesh.renderOrder=order;shares=[]
 }
 // The road with two ruts and grass between them.
 const rows=[];for(let x=-48,s=0;x<46;){const step=x>-22&&x<16?.2:.5,b=(road(x+.1)-road(x))/.1;rows.push({x,z:road(x),tx:1,tz:b,s});x+=step;s+=step}
 lane(root,rows,1.6,26,way,under,height,(u,s,c,x,z)=>{
  const side=u>0?1:-1,d=abs(u),lim=edge(x,side)+.16*(noise(x*4.3,z*4.3)-.5),on=1-smoothstep(d,lim-.22,Math.min(1.55,lim+.18))
  const rut=bell(d-.47-.13*(noise(x*.5,side*3)-.5),.13+.05*noise(x*.9,side+20))*(.45+.55*noise(x*.8,side*9+60)),ridge=(1-smoothstep(abs(u-.12*(noise(x*.7,90)-.5)),.08,.27))*ridgeAt(x)
  mixed.copy(clay).lerp(dust,noise(x*1.3,z*1.1)*.75+.35*noise(x*5.5,z*5.5)-.05).lerp(worn,.85*rut).lerp(weeds,.85*ridge)
  c.copy(mixed);shares.push(on);return .006+on*(.012+.02*noise(x*2.6,z*2.6)+.012*ridge-.014*rut)
 })
 fade(0)
 for(const [j,line] of paths.entries()){
  const whole=line.getLength(),n=Math.round(whole*9)
  lane(root,Array.from({length:n+1},(_,i)=>{const p=line.getPointAt(i/n),q=line.getTangentAt(i/n);return {x:p.x,z:p.z,tx:q.x,tz:q.z,s:i/n*whole}}),.72,12,way,under,height,(u,s,c,x,z)=>{
   const lim=.34+.2*(noise(s*.9+j*20,u>0?5:15)-.5)+.14*(noise(x*4,z*4)-.5),on=(1-smoothstep(abs(u),lim-.2,lim+.2))*smoothstep(s,0,1)*(1-smoothstep(s,whole-1.2,whole))
   c.copy(clay).lerp(dust,noise(x*1.7,z*1.7)*.8).lerp(worn,.3*bell(u,.16));shares.push(.88*on)
   return .009+.002*j+on*(.006+.012*noise(x*3,z*3))
  })
  fade(j+1)
 }
 for(let x=-23;x<16;x+=.5+1.6*rand()){
  const side=rand()<.5?-1:1,z=road(x)+side*(edge(x,side)+.12+.3*rand());if(path(x,z)<.6)continue
  stone(k,x,height(x,z),z,.05+.14*rand()**2)
 }
 for(let i=0;i<70;i++){const x=-22+36*rand(),z=road(x)+(rand()-.5)*1.7;stone(k,x,height(x,z)+.02,z,.012+.02*rand())}
 // Gravel, paw prints and chaff along the well-worn edges of the path.
 const detail=dice(912),[kenX,kenZ]=at.kennel
 for(let i=0;i<195;i++){
  const p=paths[i%3].getPoint(detail()),a=detail()*2*PI,w=.24+detail()*.56
  const x=p.x+w*Math.cos(a),z=p.z+w*sin(a),size=.012+.03*detail()
  // None where the hat lies beside Líza, they would stick out through its brim.
  if(Math.hypot(x-5.59,z+8.64)>.3)stone(k,x,.013,z,size)
 }
 for(let i=0;i<80;i++){
  const x=kenX-.72+detail()*1.28,z=kenZ+.48+detail()*.61
  k.piece(new T.PlaneGeometry(.006,.055+.09*detail()),i%2?0xa58044:0xc2a66b,x,.015,z,-PI/2,detail()*PI)
 }
 for(let i=0;i<10;i++){
  const x=kenX-.33*i,z=kenZ+.76+.12*(i%2)+.32*sin(i*.36)
  for(const a of [-1,0,1,2])k.piece(new T.CircleGeometry(a===2?.028:.012,7).rotateX(-PI/2),0x695335,x+(a===2?0:-.037),.031,z+(a===2?0:a*.025))
 }
 // The bowl's existing water disc is below its rim.
 k.piece(new T.CircleGeometry(.111,24).rotateX(-PI/2),0x78949a,kenX+.62,.071,kenZ+.55)
 k.piece(new T.TorusGeometry(.117,.012,6,22).rotateX(PI/2),0xa65f42,kenX+.62,.07,kenZ+.55)
 k.stick(0xe4cf9e,[kenX-.53,.035,kenZ+.69],[kenX-.32,.035,kenZ+.79],.017)
 for(const i of [0,1])for(const a of [-1,1])k.ball(0xe4cf9e,kenX-.53+.21*i,.035,kenZ+.69+.1*i+.018*a,.028,.022,.021)
 // Pin heads and the damp foot of the gateposts.
 for(const s of [-1,1]){
  for(const y of [.34,.86])k.piece(new T.IcosahedronGeometry(.014),0x472e1c,s*.72,y,.076)
  k.box(0x483a2b,s*.72,.098,0,.154,.195,.154,0,.08*s)
 }
 // The village lies behind the bend, only a picture from here.
 {
  // The chapel tower of Borkov above the roofs.
  const [x,z]=[36,-26],y=height(x,z);k.box(0xeee2c8,x,y+3.6,z,2.6,7.4,2.6);k.box(0x8a7a62,x,y+7.4,z,2.9,.25,2.9)
  k.piece(new T.ConeGeometry(2.05,3.1,4).rotateY(PI/4),0x7d4436,x,y+9.05,z);k.stick(0x4a4038,[x,y+10.5,z],[x,y+11.7,z],.05);k.box(0x4a4038,x,y+11.3,z,.5,.07,.07)
  for(const s of [-1,1])k.box(0x43392f,x+s*.62,y+6,z+1.31,.55,1.1,.05)
 }
 k.build(root)
 const harvest=new T.Group();root.add(harvest)
 sheaves(harvest,[[-17,9.4,'hat',8],[-11.2,10.6,'hat',7],[-5.6,9.6,'bare',6],[.8,11.2,'hat',8],[6.4,9.7,'lying',9],[12.4,11.6,'hat',7],[-21,12.6,'bare',7],[-8.4,14.4,'hat',7],[4,15.4,'hat',8],[-2.4,8.9,'fallen'],[-15,-4,'hat',8],[-18.4,-9,'bare',6],[-14.6,-12.4,'hat',7]],height)
 const home=pastouska(root,0,leaves),village=houses(root,home)
 for(const [o,shape] of woods(root,[[-38,6,.84,0,2],[-39,8,.95,2,3],[-37,9,.7,1,1],[9,27,.89,2,2],[13,28,.76,0,3],[-20,-14,1.1,1,3],[-17,-20,1.2,2,2],[17.6,-11,1.15,1,1],[19,2,1.05,2,5],[20,-17,1.2,0,.6],[-24,6.8,1.15,1,4],[3.5,-26,1.2,2,.4],[-7,-26,1.1,1,2.2],[27,-15,1.2,1,2],[30,-9,1.1,2,1]],0x8a7462,false)){
  o.position.y=height(o.position.x,o.position.z)-.05;o.add(new T.Mesh(trees()[shape].leaves,leaves))
  // Only the three trees of the closing shot throw a shadow that anybody sees.
  if(o.position.x<-36)for(const m of o.children){windShadows(m);m.castShadow=true}
 }
 // Grass on the verges and in the yard, thinner where people walk.
 const count=8200,grass=new T.InstancedMesh(turfTuft(),sway(blades(0),'grass'),count),m=new T.Object3D(),tint=new T.Color()
 for(let i=0;i<count;){
  const yard=rand()<.55,x=yard?fenced.west+.1+rand()*(fenced.east-fenced.west-.2):-23+rand()*38,z=yard?-rand()*20.4:7.6-rand()*9,d=z-road(x),side=d>0?1:-1
  if(abs(d)<edge(x,side)+.02&&(abs(d)>.15||ridgeAt(x)<.5||rand()<.4)||path(x,z)<.4||home.built(x,z)||inside(x,z)&&rand()<1.25*bare(x,z)||d>2.7&&rand()<.7)continue
  const cluster=noise(x*.73,z*.73),edgeHeight=.49+.51*smoothstep(path(x,z),.38,.86),green=d<2.7,v=.35+.25*rand();m.position.set(x,height(x,z),z);m.rotation.set(0,rand()*6,0);m.scale.set(v,abs(d)<.3?.09:green?(.17+.2*rand())*edgeHeight*(.56+.74*cluster):.13,v);m.updateMatrix()
  grass.setMatrixAt(i,m.matrix);grass.setColorAt(i++,tint.set(green?[0xa9b452,0x97a544,0xc3b95e][i%3]:0xe6c069).multiplyScalar(.84+.52*cluster))
 }
 grass.frustumCulled=false;grass.receiveShadow=true;root.add(grass);let share=1,dense=1;const mown=()=>{grass.count=Math.round(count*dense*share)};onQuality(q=>{dense=q.grass;mown()})
 const green=plants(root,{height,path,bare,edge,inside,built:home.built})
 // Low flowers in small groups along the verges, all in one mesh.
 const bloom=kit()
 for(const [x,z] of [[-1.6,-2],[1.2,-4],[-1.9,-6.5],[1.9,-7.2],[-5,-9],[6,-4],[-3,-.6],[3,-.5]]){
  for(let i=0;i<18;i++){
   const a=x+detail()-.5,b=z+detail()-.5,h=.18+.17*detail()
   bloom.stick(0x647432,[a,0,b],[a,h,b],.003)
   bloom.piece(new T.CircleGeometry(.032,9),i%4?0xf9edce:0xf9b636,a,h,b,-1.2+.22*sin(i),i)
   bloom.piece(new T.CircleGeometry(.013,7),0xe9a12a,a,h+.003,b,-1.2+.22*sin(i),i)
  }
 }
 const flowers=bloom.build(root);flowers.visible=flowers.castShadow=false
 const range=new T.Group();range.scale.set(1.75,1.5,1.75);range.position.y=-.4;root.add(range);hills(range,[-.93,-.37])

 // ---- Autumn: the sheaves are in the barns, the pear by the room is bare and
 // its leaves lie on the ground. Rain falls only while somebody looks out.
 const fall=new T.InstancedMesh(new T.PlaneGeometry(.075,.05,2,1),new T.MeshLambertMaterial({side:T.DoubleSide}),seasonal?1170:900)
 {
  const p=fall.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*(1-abs(p.getX(i))/.0375)-.004);fall.geometry.computeVertexNormals()
  const under=[[...at.pear,3.4,330],[-7.2,-2.6,1.7,110],[9.2,-19,2.4,40],[...roadside[1].slice(0,2),3.2,170],[...roadside[0].slice(0,2),3.2,110],[0,-6.5,8,140]]
  let i=0;for(const [x,z,r,n] of under)for(let j=0;j<n;j++){
   let u,v;do{const a=rand()*6.28,d=r*Math.sqrt(rand());u=x+d*Math.cos(a);v=z+d*sin(a)}while(home.built(u,v))
   m.position.set(u,height(u,v)+.02+.03*rand(),v);m.rotation.set(-PI/2+.5*(rand()-.5),.5*(rand()-.5),rand()*6);m.scale.setScalar(.8+.7*rand());m.updateMatrix()
   fall.setMatrixAt(i,m.matrix);fall.setColorAt(i++,tint.set([0xc98f2c,0xb5702a,0x8f5a28,0xd7a63c][j%4]).multiplyScalar(.8+.3*rand()))
  }
  // Windrows along the fence and the foot of the cottage.
  const gust=dice(97)
  if(seasonal)for(const [x,z,dx,dz] of [[-4,-.14,1.35,.13],[2.65,-.13,1.6,.12],[-8.84,-5,.14,1.2],[-5.17,-12.7,.16,.68],[.12,-11.86,.8,.12],[-7,-14.8,.68,.54]]){
   for(let j=0;j<45;j++){
    const a=gust()*6.28,r=Math.sqrt(gust())
    m.position.set(x+dx*r*Math.cos(a),.015+.043*(1-r)*gust(),z+dz*r*sin(a))
    m.rotation.set(-PI/2+.63*(gust()-.5),.3*(gust()-.5),gust()*6.28)
    m.scale.setScalar(.76+.63*gust());m.updateMatrix()
    fall.setMatrixAt(i,m.matrix);fall.setColorAt(i++,tint.set([0xc68726,0x904321,0x996c24][j%3]))
   }
  }
  fall.receiveShadow=true;fall.frustumCulled=false;fall.visible=false;root.add(fall)
 }
 const wet={value:0},time={value:0},streaks=new T.BufferGeometry(),drops=new T.LineSegments(streaks,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{wet,time},
  vertexShader:'attribute float tail;uniform float time;varying float vTail;void main(){vec3 p=position;float speed=8.+3.*fract(p.x*7.3);p.y=mod(p.y-time*speed,7.);p.x+=.05*p.y+.022*tail;p.y+=.34*tail;vTail=tail;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float wet;varying float vTail;void main(){gl_FragColor=vec4(.86,.9,.95,wet*(.34-.26*vTail));}'}))
 {
  // Between the window and the road, where she looks.
  const n=1500,p=[],tail=[];for(let i=0;i<n;i++){const x=-11+19*rand(),y=7*rand(),z=-11.2+15*rand();p.push(x,y,z,x,y,z);tail.push(0,1)}
  streaks.setAttribute('position',new T.Float32BufferAttribute(p,3));streaks.setAttribute('tail',new T.Float32BufferAttribute(tail,1));drops.frustumCulled=false;drops.visible=false;drops.renderOrder=8;root.add(drops)
 }
 // Winter: snow over everything, only the ruts and the ways stay greyer.
 snowy(ground,true);turf(ground);snowy(way,true,.8);snowy(skin,true,.8);snowy(grass.material,true,.72);snowed(range,{even:true,most:.8});snowed(root);const flurry=flakes(root)
 const leafed=leaves?.color.clone(),plainly=ground.color.clone(),meadowy=grass.material.color.clone()
 // One bounded set of snow impressions. Old steps fill up as new ones arrive.
 // A broad toe and a separate heel, both in the same instance.
 const sole=new T.Shape(),heel=new T.Shape()
 sole.moveTo(-.64,.08);sole.bezierCurveTo(-1.6,-1.34,1.6,-1.34,.64,.08);sole.closePath()
 heel.moveTo(-.67,.24);heel.lineTo(.67,.24);heel.lineTo(.67,.78);heel.quadraticCurveTo(0,1.12,-.67,.78);heel.closePath()
 const imprints=new T.InstancedMesh(new T.ShapeGeometry([sole,heel],6).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.37,depthWrite:false,color:0xffffff}),64)
 imprints.count=0;imprints.visible=false;imprints.frustumCulled=false;root.add(imprints)
 // A short dog trail along the verge. It stays when the boot buffer wraps.
 const pads=[[0,.012,.027],[-.032,-.01,.012],[-.012,-.027,.013],[.012,-.027,.013],[.032,-.01,.012]]
 const paws=new T.InstancedMesh(new T.CircleGeometry(1,7).rotateX(-PI/2),imprints.material.clone(),15*pads.length)
 const paw=new T.Object3D()
 for(let i=0;i<15;i++){
  const x=-4+i*.35,z=road(x)-.92+.19*sin(i*.43)+.055*(i%2?1:-1)
  pads.forEach(([u,v,r],j)=>{
   paw.position.set(x-v,.043,z+u);paw.scale.setScalar(r);paw.updateMatrix()
   paws.setMatrixAt(i*pads.length+j,paw.matrix)
  })
 }
 imprints.add(paws)
 const printAge=new Float32Array(64),ink=new T.Color()
 let cursor=0
 function settleSnow(dt){
  if(!imprints.visible)return
  paws.material.color.setRGB(.16,.21,.33).multiply(gloom.value)
  for(let i=0;i<imprints.count;i++){
   printAge[i]+=dt
   const age=smoothstep(printAge[i],3,34)
   imprints.setColorAt(i,ink.setRGB(.1+.54*age,.15+.55*age,.27+.53*age).multiply(gloom.value))
  }
  imprints.instanceColor.needsUpdate=true
 }
 function footprint(x,z,yaw,side){
  m.position.set(x+.097*side*Math.cos(yaw),.043,z-.097*side*sin(yaw))
  m.rotation.set(0,yaw+.12*side,0);m.scale.set(.062,1,.147);m.updateMatrix()
  printAge[cursor]=0;imprints.setColorAt(cursor,ink.setRGB(.1,.15,.27))
  imprints.setMatrixAt(cursor,m.matrix);cursor=(cursor+1)%64
  imprints.count=Math.min(64,imprints.count+1);imprints.instanceMatrix.needsUpdate=true
 }
 for(let i=0;i<25;i++)footprint(i*.61-7,road(i*.61-7)+.42,PI/2,i%2?1:-1)
 const details=seasonal?yardDetails(root,time,wet):null
 const hillside=new Set();range.traverse(o=>{if(o.material)hillside.add(o.material)})
 function season(name,rain=0,dusk=false){
  const autumn=name==='podzim',winter=name==='zima',spring=name==='jaro'
  imprints.visible=winter;flowers.visible=spring;village.plants.visible=!autumn&&!winter
  harvest.visible=name==='leto';green.season(name);home.shut(autumn||winter);fall.visible=autumn;home.bare(name!=='leto');home.beds(name);home.bloom(spring);drops.visible=(autumn||spring)&&rain>0;wet.value=rain;details?.(name)
  cover.value=+winter;gloom.value.setRGB(...dusk?[.3,.34,.56]:[1,1,1]);flurry.fall(winter?rain:0);share=winter?.3:1;mown();if(leaves)leaves.visible=!winter
  leaves?.color.copy(leafed);ground.color.copy(plainly);grass.material.color.copy(meadowy)
  if(autumn){leaves?.color.multiply(tint.setRGB(2.5,1.25,.55));ground.color.multiply(tint.setRGB(.82,.76,.72));grass.material.color.multiply(tint.setRGB(.98,.8,.62))}
  for(const m of hillside)m.color?.setRGB(...spring?[.62,.98,.62]:[1,1,1])
  // Young corn on the fields and leaves that have just opened.
  if(spring){leaves?.color.multiply(tint.setRGB(.82,1.3,.7));ground.color.multiply(tint.setRGB(.6,.92,.55));grass.material.color.multiply(tint.setRGB(.74,1.02,.6))}
 }
 const smoke=chimneys(root,[home.chimney,...village.tops.slice(0,2)],0xf0dcc8)
 return {root,home,season,footprint,update(dt,t){settleSnow(dt);smoke(t);time.value=home.glass.uniforms.time.value=t;flurry.update(t)}}
}
