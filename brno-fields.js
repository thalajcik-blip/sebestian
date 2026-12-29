// The uneven field road, its stones and the sheaves of the last picture of
// chapter IV. Everything is scattered by one seed, so it looks the same each time.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,abs,floor,exp,hypot}=Math,{smoothstep,lerp}=T.MathUtils
const hash=(x,z)=>{const s=sin(x*127.1+z*311.7)*43758.5453;return s-floor(s)}
// Smooth noise between 0 and 1.
export function noise(x,z){
 const a=floor(x),b=floor(z),u=x-a,v=z-b,s=u*u*(3-2*u),t=v*v*(3-2*v)
 return lerp(lerp(hash(a,b),hash(a+1,b),s),lerp(hash(a,b+1),hash(a+1,b+1),s),t)
}
// Half the width of the road at this place, different on its two sides.
export const edge=(z,side)=>.98+.42*(noise(z*.55,side*7+3)-.5)+.2*(noise(z*1.9,side*5+11)-.5)
export const tuft=z=>smoothstep(noise(z*.62,41),.3,.62)

// A strip of ground along a line. shape(u, s, c) paints a point u metres to the
// side and s along the line, and returns how high it lies.
export function lane(root,rows,half,across,material,ground,height,shape){
 const v=[],color=[],uv=[],index=[],c=new T.Color(),n=across+1
 rows.forEach(({x,z,tx,tz,s},i)=>{
  for(let j=0;j<=across;j++){
   const u=(j/across*2-1)*half,px=x-tz*u,pz=z+tx*u
   ground(c,px,pz)
   const lift=shape(u,s,c,px,pz)
   v.push(px,height(px,pz)+lift,pz);color.push(c.r,c.g,c.b);uv.push(px/1.7,pz/1.7)
   if(i&&j){const a=i*n+j;index.push(a-n-1,a-n,a-1,a-1,a-n,a)}
  }
 })
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',v,3],['color',color,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(index);g.computeVertexNormals()
 if(g.attributes.normal.getY(floor(v.length/6))<0){g.setIndex(index.reverse());g.computeVertexNormals()}
 const o=new T.Mesh(g,material);o.receiveShadow=true;root.add(o)
}
// Trodden earth: grit, small clods and bits of straw in a nearly white picture.
export function earth(){
 let seed=77;const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d');c.fillStyle='#dedad2';c.fillRect(0,0,512,512)
 const spot=(x,y,r,color,a)=>{c.globalAlpha=a;c.fillStyle=color;for(const u of [x,x-512,x+512])for(const v of [y,y-512,y+512]){if(u<-r||u>512+r||v<-r||v>512+r)continue;c.beginPath();c.ellipse(u,v,r,r*(.6+.4*rand()),rand()*3,0,2*PI);c.fill()}}
 for(let i=0;i<260;i++)spot(rand()*512,rand()*512,14+rand()*42,rand()<.5?'#a8998a':'#fffaf0',.09)
 for(let i=0;i<5200;i++)spot(rand()*512,rand()*512,.6+2.6*rand()**3,rand()<.6?'#7d6d5e':'#ffffff',.2+.4*rand())
 c.lineWidth=1.2;for(let i=0;i<150;i++){const x=rand()*512,y=rand()*512,a=rand()*7;c.globalAlpha=.5;c.strokeStyle='#fff3cf';c.beginPath();c.moveTo(x,y);c.lineTo(x+13*cos(a),y+13*sin(a));c.stroke()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.05,roughness:1,vertexColors:true})
}
// One field stone with broken faces, half sunk in the ground.
export function stone(k,x,y,z,size){
 const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,q=x*3.7+z*5.1
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getY(i),c=p.getZ(i),r=.8+.42*hash(a*2.3+q,b*3.1+c*1.7)
  p.setXYZ(i,a*r,Math.min(.72,b*r),c*r)
 }
 g.scale(size*(1.05+.5*hash(q,1)),size*(.55+.35*hash(q,2)),size*(.8+.3*hash(q,3)));g.deleteAttribute('normal');g.computeVertexNormals()
 k.piece(g,[0xa79d8d,0x8f887c,0xb8a98f,0x9a8f86,0xb09a7c][floor(hash(q,4)*5)],x,y+size*.12,z,0,hash(q,5)*6)
}

// ---- Sheaves. A few models of tied straw with loose stalks and heavy ears.
function sheaf(seed,roof=false){
 let r=seed;const rand=()=>(r=r*16807%2147483647)/2147483647
 const parts=[],up=new T.Vector3(0,1,0),turn=new T.Quaternion(),c=new T.Color()
 const put=(g,color,shade=1)=>{
  if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv')
  const n=g.attributes.position.count,a=new Float32Array(3*n);c.setHex(color).multiplyScalar(shade)
  for(let i=0;i<n;i++)c.toArray(a,3*i)
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 }
 const between=(a,b,ra,rb,sides,color,shade)=>{
  const axis=b.clone().sub(a),g=new T.CylinderGeometry(rb,ra,axis.length(),sides,1,true)
  g.applyQuaternion(turn.setFromUnitVectors(up,axis.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);put(g,color,shade)
 }
 const tones=[0xcba862,0xbf9a55,0xd6b872,0xb48f4e,0xd0b069],bow=.05*(rand()-.5)
 // An upright sheaf is tied in the middle. The one that serves as a roof is tied
 // near the cut end and its ears fan out: it is put on upside down.
 const tie=roof?.27:.56+.1*rand(),shape=roof?[[.001,0],[.1,.01],[.075,tie],[.2,.6],[.34,.86],[.001,.62]]:[[.001,.05],[.12,.055],[.1,.32],[.075,tie],[.11,.84],[.15,1.02],[.001,1.08]]
 // The heart of the bundle, striped like straw, its cut end speckled.
 const core=new T.LatheGeometry(shape.map(([a,b])=>new T.Vector2(a,b)),18);put(core,0xb08c4e,1)
 {const a=parts[0].attributes.color,p=parts[0].attributes.position;for(let i=0;i<a.count;i+=3){const f=.72+.4*hash(Math.round(Math.atan2(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2),p.getX(i)+p.getX(i+1)+p.getX(i+2))*9),seed);for(let k=i;k<i+3;k++)a.setXYZ(k,a.getX(k)*f,a.getY(k)*f,a.getZ(k)*f)}}
 const n=roof?64:46
 for(let i=0;i<n;i++){
  const a=i*2.4+rand()*.5,q=.78+.32*rand(),at=(rad,y,twist=0)=>new T.Vector3(rad*q*cos(a+twist)+bow*y*y,y,rad*q*sin(a+twist))
  const high=roof?.84+.16*rand():1.02+.22*rand(),shade=.9+.17*rand(),tone=tones[i%5]
  const foot=at(roof?.115:.165+.03*rand(),.03*rand()-.01),waist=at(.083,tie,.35),top=at(roof?.42+.06*rand():.17+.07*rand(),high,.6)
  between(foot,waist,.0105,.0095,3,tone,shade);between(waist,top,.0095,.007,3,tone,shade)
  // The ear nods outwards.
  const tip=top.clone().add(new T.Vector3((.05+.05*rand())*cos(a+.6),roof?.08:.075-.1*rand(),(.05+.05*rand())*sin(a+.6)))
  const ear=new T.OctahedronGeometry(1).scale(.018,.07,.018);ear.applyQuaternion(turn.setFromUnitVectors(up,tip.clone().sub(top).normalize())).translate(tip.x,tip.y,tip.z);put(ear,0xdcb866,shade)
 }
 // Cut ends of the stalks at the foot, each at its own length.
 for(let i=0;i<30;i++){const a=i*2.4,d=(roof?.09:.135)*Math.sqrt((i+.5)/30),h=.06+.03*rand();put(new T.CylinderGeometry(.013,.013,h,4,1).translate(d*cos(a),h/2-.015-.02*rand(),d*sin(a)),i%3?0xd9c08a:0xa98a52,.85+.3*rand())}
 const band=new T.TorusGeometry(.086,.014,5,12).rotateX(PI/2+.12).translate(bow*tie*tie,tie,0);put(band,0x8a6a38)
 const g=mergeGeometries(parts);g.computeVertexNormals();return g
}
// places: x, z, how they stand and how many hold together.
export function sheaves(root,places,height){
 const models=[sheaf(911),sheaf(2203),sheaf(3571),sheaf(4099,true)],heaps=models.map(()=>[]),o=new T.Object3D(),lean=new T.Object3D();o.add(lean)
 let seed=1850;const rand=()=>(seed=seed*16807%2147483647)/2147483647
 // A sheaf at a distance r from the middle in direction a, tipped inwards.
 function add(x,y,z,a,r,tip,spin,scale,shade=1,model=floor(rand()*3)){
  o.position.set(x+r*cos(a),y,z+r*sin(a));o.rotation.set(0,-a,0);lean.rotation.set(0,0,tip);lean.position.set(0,0,0)
  const inner=new T.Matrix4().makeRotationY(spin).scale(new T.Vector3(...scale))
  o.updateMatrixWorld(true)
  heaps[model].push([lean.matrixWorld.clone().multiply(inner),new T.Color().setHSL(.108+.018*(rand()-.5),.16+.2*rand(),.7+.16*rand()).multiplyScalar(shade)])
 }
 for(const [x,z,kind,count=7] of places){
  const y=height(x,z)-.02,size=.92+.2*rand(),start=rand()*6
  const s=()=>{const k=size*(.94+.14*rand());return [k,k*(.94+.13*rand()),k]}
  if(kind==='lying'){
   // Sheaves laid in a cross, the ears in the middle and off the ground.
   for(let i=0;i<count;i++){
    const layer=floor(i/4),a=start+i*PI/2+.16*(rand()-.5)+layer*.12
    add(x,y+.17+layer*.21,z,a,1.02+.12*rand(),PI/2-.1-.07*layer,rand()*6,s())
   }
  }else if(kind==='fallen')add(x,y+.15,z,start,.5,PI/2+.02,rand()*6,s(),.95)
  else{
   for(let i=0;i<count;i++){
    const a=start+(i+.35*(rand()-.5))*2*PI/count
    add(x,y,z,a,.37+.012*count+.05*rand(),.24+.09*rand(),rand()*6,s())
   }
   // A spread sheaf turned upside down keeps the rain off.
   if(kind==='hat')add(x+.03,y+1.6*size,z,start,.04,PI+.2*(rand()-.5),rand()*6,[1.25*size,.95*size,1.25*size],.97,3)
   // Now and then one has slipped down beside the others.
   if(rand()<.3)add(x,y+.14,z,start+1,1.05,PI/2+.12,rand()*6,s(),.93)
  }
 }
 const straw=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide})
 heaps.forEach((list,i)=>{
  if(!list.length)return
  const mesh=new T.InstancedMesh(models[i],straw,list.length);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
  list.forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,c)});root.add(mesh)
 })
}

// ---- Low hills around the plain, three ranges fading into the evening haze.
// They carry their own light, so nothing has to shine or cast shadows so far away.
export function hills(root,west){
 const near=new T.Color(0xd9a273),blue=new T.Color(0xa9939f),c=new T.Color(),patch=new T.Color(),fields=[0xb58a48,0x857b3a,0xa3743a,0x707236,0x9a8444].map(v=>new T.Color(v)),wood=new T.Color(0x3f4a2a)
 const n=240,rows=7
 for(const [k,[from,to,low,high,mist]] of [[31,41,.9,3.3,.1],[37,46,1.7,5.6,.34],[42,50,3,7.8,.6]].entries()){
  const v=[],color=[],index=[],crest=a=>low+(high-low)*(.72*noise(cos(a)*3.1+9*k+20,sin(a)*3.1+30)+.28*noise(cos(a)*7.3+50,sin(a)*7.3+9*k+40))
  for(let i=0;i<=n;i++){
   const a=i/n*2*PI,top=crest(a),slope=(crest(a+.03)-crest(a-.03))/.06/to
   for(let j=0;j<rows;j++){
    const f=j/(rows-1),r=lerp(from,to,f),x=r*cos(a),z=r*sin(a)
    // Woods lie on some of the backs and roughen the skyline.
    const trees=smoothstep(noise(cos(a)*4+70+k*8,sin(a)*4+70),.56,.66)*smoothstep(f,.55,.8)
    v.push(x,-.6+(top+.6)*smoothstep(f,-.15,1.08)+trees*(.22+.06*k)*(.6+noise(a*60,k*9)),z)
    patch.copy(fields[floor(noise(a*9+k*13,f*2.4+k*5)*4.99)])
    c.copy(patch).lerp(wood,.85*trees)
    // Slopes turned to the sun are lighter.
    c.multiplyScalar(1+.35*Math.max(-1,Math.min(1,(sin(a)*west[0]-cos(a)*west[1])*slope*9))-.12*cos(a-Math.atan2(west[1],west[0])))
    c.lerp(patch.copy(near).lerp(blue,k*.42),mist+.16*(1-f));color.push(c.r,c.g,c.b)
    if(i&&j){const q=i*rows+j;index.push(q-rows-1,q-1,q-rows,q-rows,q-1,q)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index)
  const o=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));o.castShadow=false;root.add(o)
 }
}
