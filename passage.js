import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {homes} from './houses.mjs'

// Cut a shallow, shaded passage into the render shell only. The original
// footprint still blocks the player and camera while the gate is moving.
export function passage(scene,boxes,map){
 const house=homes.find(h=>h.style==='kubinek')
 const seam=house.z-house.gate,hinge=seam-1.18
 const leaf=new T.Group()
 leaf.position.set(house.x-.2,0,hinge)
 scene.add(leaf)
 const fixed=[],panels=[]
 for(const box of boxes){
  const [x,y,z,w,h,d,m,c]=box
  if(w===5.73&&Math.abs(x+w/2-house.x+.27)<.001&&z===house.z){
   const depth=2.3
   fixed.push([x-depth/2,y,z,w-depth,h,d,m,c])
   for(const [a,b] of [[z-d/2,hinge],[seam,z+d/2]]){
    fixed.push([x+w/2-depth/2,y,(a+b)/2,depth,h,b-a,m,c])
   }
   fixed.push([x+w/2-depth/2,2.93,(seam+hinge)/2,depth,.74,1.18,m,c])
  }else if(m===1&&x<house.x&&x>house.x-.27&&z>hinge&&z<=seam+.001){
   if(c==='32251d'){
    fixed.push([x,y,seam+.59,w,h,1.18,m,c])
    panels.push([x,y,seam-.59,w,h,1.18,m,c])
   }else if(z<seam)panels.push(box)
   else fixed.push(box)
  }else fixed.push(box)
 }
 // Use the same grain scale as the stationary half of the gate.
 const parts=panels.map(([x,y,z,w,h,d,,c])=>{
  const g=new T.BoxGeometry(w,h,d)
  const {uv}=g.attributes
  const colors=[],color=new T.Color('#'+c)
  for(let i=0;i<uv.count;i++){
   const face=i>>3
   uv.setXY(i,uv.getX(i)*(face<2?d:w)/1.35,uv.getY(i)*(face===2||face===3?d:h)/1.35)
   colors.push(color.r,color.g,color.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return g.translate(x-leaf.position.x,y,z-hinge)
 })
 const planks=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.04,roughness:.88}))
 planks.castShadow=planks.receiveShadow=true
 leaf.add(planks)
 const inside=new T.Mesh(new T.BoxGeometry(2.28,2.55,1.17),
  new T.MeshStandardMaterial({color:0x39271d,side:T.BackSide,roughness:1}))
 inside.position.set(house.x-1.4,1.28,seam-.59)
 inside.geometry.setDrawRange(6,30)
 inside.receiveShadow=true
 scene.add(inside)
 const center=seam-.59
 const timber=new T.MeshStandardMaterial({map,color:0x684632,roughness:1})
 for(const [y,h] of [[1.24,2.46],[.36,.1],[1.97,.1]]){
  const beam=new T.Mesh(new T.BoxGeometry(.045,h,1.15),timber)
  beam.position.set(house.x-(h>1?2.45:2.4),y,center)
  scene.add(beam)
 }
 return {fixed,leaf,clear:(x,z)=>x<house.x+.18&&x>house.x-2.7&&Math.abs(z-center)<.82}
}
