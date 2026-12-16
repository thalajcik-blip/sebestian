import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function wellStone(add){
 let seed=1791
 const random=()=> (seed=seed*16807%2147483647)/2147483647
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
