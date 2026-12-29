// Bricks for the town of chapter IV: coloured pieces sorted by surface and merged
// into one mesh each. The surfaces (plaster, stone, tiles, cobbles, wood) are
// small drawings laid along every wall and roof by its own slope, so nothing
// here needs texture coordinates.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,min,max,floor}=Math,V=T.Vector3
export const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647

function drawing(size,paint){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,size,size)
 paint(c,size,dice(91))
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return t
}
// Blots that run over the edge come back on the other side.
function blots(c,s,rand,count,colors,from,to,stretch=1){
 for(let i=0;i<count;i++){
  const x=rand()*s,y=rand()*s,r=from+(to-from)*rand();c.fillStyle=colors[i%colors.length]
  // Large blots fade out towards their rim.
  const rings=r>6?5:1;c.globalAlpha=rings>1?.36:1
  for(const dx of [-s,0,s])for(const dy of [-s,0,s])for(let q=1;q<=rings;q++){c.beginPath();c.ellipse(x+dx,y+dy,r*q/rings,r*stretch*q/rings,0,0,2*PI);c.fill()}
 }
 c.globalAlpha=1
}
const drawings={
 plaster:[.22,s=>drawing(s,(c,s,rand)=>{
  blots(c,s,rand,130,['#0000000a','#ffffff50','#5a4a3010'],8,60,1.5)
  blots(c,s,rand,1500,['#0000000e','#ffffff40'],.6,2.4)
 })],
 stone:[.42,s=>drawing(s,(c,s,rand)=>{
  blots(c,s,rand,150,['#00000012','#ffffff50','#4c4a4014'],8,46,1.2)
  blots(c,s,rand,2600,['#0000001c','#ffffff50','#30281c18'],.5,2.2)
 })],
 tile:[.5,s=>drawing(s,(c,s,rand)=>{
  const n=8,h=s/n,w=s/10
  for(let j=0;j<n;j++)for(let i=-1;i<11;i++){
   const x=(i+(j%2)*.5)*w,v=((i+10)%10*7+j*13)%17/17
   c.fillStyle=`hsl(${10+18*v} ${8+14*v}% ${70+26*v}%)`
   c.fillRect(x,j*h,w,h);c.fillStyle='#00000058';c.fillRect(x,j*h+h-4,w,4);c.fillRect(x,j*h,1.6,h)
   c.fillStyle='#ffffff2c';c.fillRect(x+2,j*h+h-9,w-3,4)
  }
  blots(c,s,rand,60,['#0000000e','#3c4a2014'],6,30)
 })],
 cobble:[.42,s=>drawing(s,(c,s,rand)=>{
  c.fillStyle='#756f61';c.fillRect(0,0,s,s)
  const n=12,a=s/n
  for(let j=0;j<n;j++)for(let i=-1;i<=n;i++){
   const k=((i+n)%n)*5+j*11,v=(k*37%23)/23,x=(i+(j%2)*.5)*a+1.5+(k%3),y=j*a+1.1+(k*7%5)*.4
   c.fillStyle=`hsl(${32+12*v} ${5+8*v}% ${69+29*v}%)`
   c.beginPath();c.roundRect(x,y,a-4-k%2,a-4-k*7%3,6);c.fill()
   c.fillStyle='#ffffff24';c.beginPath();c.roundRect(x+3,y+2,a-12,(a-8)*.4,5);c.fill()
  }
  blots(c,s,rand,170,['#52463624','#fbf3dd20'],1,10)
  for(let i=0;i<64;i++){
   const x=rand()*s,y=a*floor(rand()*n)
   for(let j=0;j<12;j++){
    c.fillStyle=j%2?'#50563186':'#72704488'
    c.fillRect(x+rand()*19,y+rand()*5-2,1+3*rand(),1+rand()*2)
   }
  }
 })],
 wood:[.9,s=>drawing(s,(c,s,rand)=>{
  for(let i=0;i<8;i++){c.fillStyle=`rgba(40,26,14,${.04+.13*rand()})`;c.fillRect(i*s/8,0,s/8,s);c.fillStyle='#00000070';c.fillRect(i*s/8,0,2.5,s)}
  for(let i=0;i<90;i++){c.fillStyle=`rgba(30,18,10,${.05+.1*rand()})`;c.fillRect(rand()*s,0,.7+rand(),s)}
 })]
}
const made={}
// Panes that light up in the evening and the glass of the street lamps.
export const glow={value:0}
const glass={roughness:.18,metalness:.1},gilt={roughness:.34,metalness:.75}
export function surface(name){
 if(made[name])return made[name]
 const drawn=drawings[name]
 const m=made[name]=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:name==='tile'?.82:.93,...name==='glass'||name==='lit'?glass:name==='gilt'?gilt:{}})
 if(name==='lit'||name==='lamp'){
  m.onBeforeCompile=shader=>{
   shader.uniforms.glow=glow
   shader.fragmentShader='uniform float glow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=glow*${name==='lamp'?'vec3(3.2,1.76,.64)':'mix(vec3(.58,.235,.065),vec3(1.34,.87,.45),clamp(vColor.r*8.,0.,1.))'};`)
  }
  m.customProgramCacheKey=()=>name
 }
 if(!drawn)return m
 const map=drawn[1](512),scale={value:drawn[0]}
 m.userData.map=map
 m.onBeforeCompile=shader=>{
  shader.uniforms.drawn={value:map};shader.uniforms.drawnScale=scale;shader.defines={...shader.defines,...name==='plaster'||name==='stone'?{SPOTTED:''}:{}}
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSpot;varying vec3 vFace;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvSpot=position;vFace=normal;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D drawn;uniform float drawnScale;varying vec3 vSpot;varying vec3 vFace;')
   .replace('#include <map_fragment>',`
    vec3 face=normalize(vFace);
    vec3 along=abs(face.y)>.96?vec3(1.,0.,0.):normalize(vec3(face.z,0.,-face.x));
    vec3 rising=cross(face,along);
    vec2 place=vec2(dot(vSpot,along),dot(vSpot,rising));
    #ifdef SPOTTED
     // Spots have no direction, so round shapes are painted from the nearest side.
     vec3 side=abs(face);
     place=side.y>max(side.x,side.z)?vSpot.xz:side.x>side.z?vSpot.zy:vSpot.xy;
    #endif
    diffuseColor.rgb*=texture2D(drawn,place*drawnScale).rgb;`)
 }
 m.customProgramCacheKey=()=>'masonry'+(name==='plaster'||name==='stone')
 return m
}

export function masonry(){
 const lists={},stack=[new T.Matrix4()],tone=new T.Color()
 const now=()=>stack.at(-1)
 function put(kind,g,color){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  if(!g.attributes.normal)g.computeVertexNormals()
  if(!g.attributes.color){
   const n=g.attributes.position.count,c=new Float32Array(3*n);tone.set(color)
   for(let i=0;i<n;i++)tone.toArray(c,3*i)
   g.setAttribute('color',new T.BufferAttribute(c,3))
  }
  g.applyMatrix4(now());(lists[kind]??=[]).push(g)
 }
 // Everything built inside `work` stands at x, y, z and is turned by yaw.
 function at(x,y,z,yaw,work){
  stack.push(now().clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)));work();stack.pop()
 }
 const box=(kind,color,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>put(kind,new T.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z),color)
 // Standing on y instead of centred on it.
 const block=(kind,color,x,y,z,w,h,d)=>box(kind,color,x,y+h/2,z,w,h,d)
 const turned=(kind,color,x,y,z,rows,n=24,ry=0)=>put(kind,new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),n).rotateY(ry).translate(x,y,z),color)
 const ball=(kind,color,x,y,z,a,b=a,c=a,n=12)=>put(kind,new T.SphereGeometry(1,n,max(5,n*.7|0)).scale(a,b,c).translate(x,y,z),color)
 function stick(kind,color,a,b,r,tip=r,n=8){
  const from=new V(...a),to=new V(...b),axis=to.clone().sub(from),g=new T.CylinderGeometry(tip,r,axis.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()))
  const p=from.add(to).multiplyScalar(.5);put(kind,g.translate(p.x,p.y,p.z),color)
 }
 // A flat convex wall or roof from its corners.
 function face(kind,color,...points){
  const g=new T.BufferGeometry(),p=[]
  for(let i=1;i<points.length-1;i++)p.push(...points[0],...points[i],...points[i+1])
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();put(kind,g,color)
 }
 // A cut-out in the xy plane, `deep` thick towards +z.
 function cut(kind,color,shape,x,y,z,deep=.05,curve=10){
  put(kind,new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false,curveSegments:curve}).translate(x,y,z),color)
 }
 function build(root,cast=true){
  const group=new T.Group();root.add(group)
  for(const [kind,list] of Object.entries(lists)){
   const m=new T.Mesh(mergeGeometries(list),surface(kind));m.name=kind
   m.castShadow=cast&&!['glass','lit','lamp','cobble'].includes(kind);m.receiveShadow=true;group.add(m)
  }
  return group
 }
 return {put,at,box,block,turned,ball,stick,face,cut,build,lists}
}

// Outlines of openings standing on y=0: straight, round or pointed at the top.
export function opening(w,h,top='flat',grow=0){
 const s=new T.Shape(),a=w/2+grow,b=-grow
 if(top==='oval'){s.absellipse(0,h/2,a,h/2+grow,0,2*PI);return s}
 s.moveTo(-a,b);s.lineTo(a,b)
 if(top==='flat'){s.lineTo(a,h+grow);s.lineTo(-a,h+grow)}
 else if(top==='round'){s.lineTo(a,h-w/2);s.absarc(0,h-w/2,a,0,PI)}
 else{s.lineTo(a,h-w*.95);s.quadraticCurveTo(a,h-w*.3,0,h+grow);s.quadraticCurveTo(-a,h-w*.3,-a,h-w*.95)}
 s.closePath()
 return s
}
// A window or a door on a wall that looks to +z.
export function pane(k,x,y,z,w,h,{top='flat',frame=0xe9dfca,edge=.09,bars=0xe8e2d2,cols=2,rows=3,color=0x2a333a,fill='glass'}={}){
 const outer=opening(w,h,top,edge);outer.holes.push(opening(w,h,top))
 k.cut('stone',frame,outer,x,y,z-.02,.1)
 k.cut(fill,color,opening(w,h,top),x,y,z-.01,.025)
 if(bars===null)return
 const high=top==='oval'?h:top==='flat'?h:h-w*.12
 for(let i=1;i<cols;i++)k.block('wood',bars,x-w/2+w*i/cols,y,z+.03,.035,high,.03)
 for(let j=1;j<rows;j++)k.box('wood',bars,x,y+h*j/rows,z+.03,w,.03,.03)
}
