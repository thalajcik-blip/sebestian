import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

// Weathered stone and the mortar between it, from one stream of random numbers.
function rock(random){
 // Periodic mineral grain at scales from broad inclusions to fine pits.
 const n=512,field=new Float32Array(n*n)
 for(let size=4;size<=n;size*=2){
  const grid=Float32Array.from({length:size*size},()=>random()-.5)
  const sample=(x,y)=>grid[(y%size)*size+x%size]
  const weight=.52*Math.pow(size/4,-.23)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*size/n,v=y*size/n,i=Math.floor(u),j=Math.floor(v)
   const row=k=>sample(i,k)*(1-u+i)+sample(i+1,k)*(u-i)
   field[y*n+x]+=weight*(row(j)*(1-v+j)+row(j+1)*(v-j))
  }
 }
 const pixels=new Uint8ClampedArray(n*n*4)
 field.forEach((v,i)=>{
  const t=176+v*205+(random()-.5)*34-(random()<.032?65:0)
  pixels[4*i]=t+5;pixels[4*i+1]=t;pixels[4*i+2]=t-8;pixels[4*i+3]=255
 })
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 const stone=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.018,roughness:.89,vertexColors:true})
 const mortar=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.009,color:0x665f50,roughness:1,side:T.DoubleSide})
 return {stone,mortar}
}

export function wellStone(add){
 let seed=1791
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const {stone,mortar}=rock(random)
 for(const r of [.87,1.117])add(new T.CylinderGeometry(r,r,.915,64,1,true),mortar,2,.4575,-8)
 const parts=[],tints=[0xc0b7a5,0xa7a39a,0xb4a089,0x948e80,0xbfb8ab,0xa9a89f]
 for(let row=0;row<4;row++)for(let i=0;i<16;i++){
  const a=(i+row*.5)*Math.PI/8,cap=row===3
  const g=new RoundedBoxGeometry(.382,.228,cap?.365:.309,2,.022+random()*.014)
  const {position:p,uv}=g.attributes,colors=[]
  const tint=new T.Color(tints[Math.floor(random()*tints.length)]).multiplyScalar(.69+row*.105)
  const phase=random()*20,u=random(),v=random()
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   // Fit wedge-shaped stones to the circular courses, including the inner rim.
   const rough=Math.sin(phase+x*34+y*19)*Math.cos(z*31-x*8)
   p.setXYZ(k,x*(1+z)+.006*Math.sin(y*32+phase+z*13),y+.006*Math.sin(x*27+phase+z*23),z+.009*rough)
   uv.setXY(k,u+uv.getX(k)*.49,v+uv.getY(k)*.38)
   const shade=(.91+.1*rough)*(z<-.12?.7:1)
   colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  parts.push(g.translate(0,.12+row*.24,1+random()*.012-.006).rotateY(a))
 }
 add(mergeGeometries(parts),stone,2,0,-8)
}

// The well of the poor cottage in Borkov: field stones of every size, laid the way
// they came out of the soil, with flat slabs on top and no roof. Its middle is at 0.
export function fieldWell(){
 let seed=2713
 const random=()=> (seed=seed*16807%2147483647)/2147483647,{sin,cos,PI,floor}=Math,mix=(a,b,f)=>a+(b-a)*f
 const {stone,mortar}=rock(random),group=new T.Group(),inner=.5,outer=.735,top=.7
 const bed=mortar.clone();bed.color.set(0x6d675b)
 const wall=new T.Mesh(mergeGeometries([new T.CylinderGeometry(outer-.068,outer-.032,top-.03,40,1,true),new T.CylinderGeometry(inner+.02,inner+.02,top-.03,40,1,true)]).translate(0,(top-.03)/2,0),bed)
 {const uv=wall.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i))}
 // The courses rise and fall around the ring, so no joint runs level.
 const rows=[0,.2,.37,.55,top],waves=rows.map((_,i)=>[random()*6,random()*6,i===0?0:i===4?.007:.02])
 const height=(j,a)=>rows[j]+waves[j][2]*(sin(2*a+waves[j][0])+.7*sin(5*a+waves[j][1]))
 const tints=[0xb9ae9b,0x9d998f,0xb09a80,0x8b8577,0xc4b9a4,0x96958f,0xa68f78,0x7f7c74],parts=[]
 const lay=(a0,a1,low,high,r0,r1,round,fine=2,dark=1)=>{
  const raw=new RoundedBoxGeometry(1,1,1,fine,round);raw.deleteAttribute('normal');raw.deleteAttribute('uv')
  const g=mergeVertices(raw,1e-4),{position:p}=g.attributes,uvs=[],colors=[],tint=new T.Color(tints[floor(random()*tints.length)]).multiplyScalar(dark*(.8+.3*random()))
  const phase=random()*20,u=random(),v=random(),skew=[0,1,2,3].map(()=>(random()-.5)*.16),out=random()*.03-.012,width=(a1-a0)*r1
  for(let k=0;k<p.count;k++){
   let x=p.getX(k)+.5,y=p.getY(k)+.5;const z=p.getZ(k)+.5
   x+=mix(skew[0],skew[1],y)*(x-.5)*2*.6;y+=mix(skew[2],skew[3],x)*(y-.5)*2*.6
   const a=mix(a0,a1,x),rough=sin(phase+x*7+y*5)*cos(z*6-x*4+phase),swell=.026*(1-(2*x-1)**2)*(1-(2*y-1)**2)
   const r=mix(r0,r1,z)+(z>.5?out+swell:-swell*.6)+.007*rough,h=mix(low(a),high(a),y)+.006*sin(phase+x*9+z*7)
   p.setXYZ(k,r*sin(a),h,r*cos(a));uvs.push(u+x*width*1.35+z*.3,v+y*.3+z*.2)
   const shade=(.92+.12*rough)*mix(.72,1,Math.min(1,h/.3))*(z<.3?.72:1);colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();parts.push(g)
 }
 for(let j=0;j<4;j++){
  // Big stones carry the ring, smaller ones fill it.
  const many=[9,12,11,13][j],sizes=Array.from({length:many},()=>.55+random()*.95),sum=sizes.reduce((a,b)=>a+b),joint=.004
  let a=random()*6
  for(const size of sizes){const b=a+size/sum*2*PI;lay(a+joint,b-joint,t=>height(j,t)-.003,t=>height(j+1,t)+.003,inner,outer-.011*j,.1+.09*random());a=b}
 }
 {
  // Worn slabs lie across the wall and hang a little over both edges.
  const sizes=Array.from({length:8},()=>.7+random()*.7),sum=sizes.reduce((a,b)=>a+b);let a=.4
  for(const size of sizes){const b=a+size/sum*2*PI,thick=.075+.025*random(),tilt=(random()-.5)*.016,m=(a+b)/2;lay(a+.012,b-.012,t=>top-.004,t=>top+thick+tilt*sin(t-m),inner-.03-.02*random(),outer+.015+.035*random(),.16,3,1.1);a=b}
 }
 group.add(wall,new T.Mesh(mergeGeometries(parts),stone));for(const m of group.children)m.castShadow=m.receiveShadow=true
 return group
}
