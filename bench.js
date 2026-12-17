import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Longitudinal grain follows the longest axis of each timber.
function ash(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height)
 let seed=917
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const i=4*(y*c.width+x)
  const u=x/1024,v=y/512
  const d=Math.hypot((u-.34)*2.3,v-.385)
  const grain=100*(v+.013*Math.sin(10*u+7*v)+.02*Math.sin(u*4-v*9)+.05*Math.exp(-d*13))
  seed=seed*16807%2147483647
  const t=11*Math.sin(grain)+23*((1+Math.cos(grain*4+.9*Math.sin(grain)))/2)**7+57*Math.exp(-d*98)+15*seed/2147483647
  im.data.set([237-t,201-t,154-t,255],i)
 }
 ctx.putImageData(im,0,0)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.anisotropy=8
 return new T.MeshStandardMaterial({color:0x84583f,map,bumpMap:map,bumpScale:.004,roughness:.81,vertexColors:true})
}

export function gardenBench(add,{boxes,bench}){
 const parts=[],pins=[]
 for(const [x,y,z,w,h,d,,,a,,tag] of boxes){
  if(tag!=='bench')continue
  const g=new RoundedBoxGeometry(w,h,d,2,.006)
  const {position:p,uv,normal:n}=g.attributes,colors=[]
  const back=y>.7
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
   const long=d>h&&d>w?Z:h>w?Y:X
   const across=d>h&&d>w?Y+X:h>w?X+Z:Y+Z
   uv.setXY(i,.5+long*.51,.51+across+parts.length*.173)
   if(back){
    const curve=(Z/.945)**2
    p.setY(i,Y+curve*(Y>0?.018:-.026))
    p.setX(i,X-.14*Y+.018*curve)
   }
   const shade=(.74+.26*T.MathUtils.smoothstep(y+Y,0,.24))*(.96+.04*n.getY(i))
   colors.push(shade,shade,shade)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  parts.push(g.rotateX(a).translate(x-bench.x,y,z-bench.z))
 }
 for(const s of [-1,1]){
  for(const y of [.744,.837])pins.push(new T.CylinderGeometry(.007,.007,.008,12).rotateZ(Math.PI/2).translate(-.158-.14*(y-.812),y,s*.79))
  for(const y of [.17,.375])pins.push(new T.CylinderGeometry(.006,.006,.008,12).rotateZ(Math.PI/2).translate(.2,y,s*.79))
 }
 const timber=ash()
 add(mergeGeometries(parts),timber,bench.x,0,bench.z)
 add(mergeGeometries(pins),new T.MeshStandardMaterial({color:0x684630,roughness:.72}),bench.x,0,bench.z)
 return timber
}

// The neighbour sits beneath the window, clear of the two entrance steps.
export const doorstepSeat={x:5.17,z:-15.91,height:.44,width:1.75,depth:.39}
export function plainBench(add,material){
 const {x,z,height,width,depth}=doorstepSeat
 const parts=[]
 function board(X,Y,Z,w,h,d,angle=0){
  const g=new RoundedBoxGeometry(w,h,d,2,.006)
  const {position:p,uv}=g.attributes,colors=[]
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),r=p.getZ(i)
   uv.setXY(i,.51*(w>h?u:v)+.5,(w>h?v:u)+r+parts.length*.17)
   const light=.71+.29*T.MathUtils.smoothstep(Y+v,0,.4)
   colors.push(light,light,light)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(g.rotateZ(angle).translate(X,Y,Z))
 }
 for(const s of [-1,1]){
  board(0,height-.032,s*depth/4,width,.064,depth/2-.004)
  board(s*.65,.323,0,.089,.106,.363)
  for(const side of [-1,1])board(s*.65,.184,.128*side,.087,.368,.085,-s*.105)
  board(s*.496,.261,0,.346,.066,.059,-s*.71)
 }
 board(0,.15,0,1.35,.087,.068)
 add(mergeGeometries(parts),material,x,0,z)
}
