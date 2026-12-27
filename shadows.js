// Sunlight shadows in two layers. Houses, trees and everything else at rest
// are drawn into a cached depth map only when something there changes. Each
// frame copies that map and adds the people, animals and moving leaves.
import {onQuality} from './settings.js'

const watched=16
export function layeredShadows(renderer,sun){
 const map=renderer.shadowMap,native=map.render,gl=renderer.getContext()
 const known=new Map()
 let cache=null,stale=true,due=false,canopy=true,still=[],moving=[]
 map.autoUpdate=false
 onQuality(({shadow,canopy:leaves})=>{
  if(sun.shadow.map&&sun.shadow.mapSize.x!==shadow){
   sun.shadow.map.depthTexture?.dispose()
   sun.shadow.map.dispose()
   sun.shadow.map=null
   cache?.depthTexture.dispose()
   cache?.dispose()
   cache=null
  }
  sun.shadow.mapSize.set(shadow,shadow)
  canopy=leaves
  stale=true
 })

 // A mesh that moved, changed shape, appeared or left since the last look.
 function changed(mesh,seen){
  const e=mesh.matrixWorld.elements,p=mesh.geometry.attributes.position
  const shape=(p?.version??0)+(mesh.instanceMatrix?.version??0)
  let moved=seen.shape!==shape||seen.geometry!==mesh.geometry
  // Fewer blades or blossoms after a change of level.
  if(seen.count!==mesh.count)stale=true
  seen.shape=shape;seen.geometry=mesh.geometry;seen.count=mesh.count
  for(let i=0;i<watched;i++)if(seen.at[i]!==e[i]){seen.at[i]=e[i];moved=true}
  return moved
 }
 let look=0
 function collect(object){
  if(!object.visible)return
  if(object.isMesh&&object.castShadow){
   let seen=known.get(object)
   if(!seen){
    known.set(object,seen={at:new Float64Array(watched),moves:0,look:-1,
     lively:object.isSkinnedMesh||!!object.morphTargetInfluences})
    changed(object,seen)
    stale=true
   }else if(changed(object,seen)&&!seen.lively){
    stale=true
    // Setting a scene moves things once. Whoever keeps moving is alive.
    if(++seen.moves>2)seen.lively=true
   }
   const leaves=canopy&&!!object.customDepthMaterial&&!/^(grass|bankGrass|daisy|buttercup)$/.test(object.name)
   if(seen.lively||leaves)moving.push(object)
   else{
    still.push(object)
    if(seen.look!==look-1)stale=true
    seen.look=look
   }
  }
  for(const child of object.children)collect(child)
 }
 function copy(from,to){
  const framebuffer=target=>renderer.properties.get(target).__webglFramebuffer
  const size=sun.shadow.mapSize.x
  // The target is already bound for drawing. Three.js does not track the
  // read binding reliably, so it is set directly and put back.
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,framebuffer(from))
  gl.blitFramebuffer(0,0,size,size,0,0,size,size,gl.DEPTH_BUFFER_BIT,gl.NEAREST)
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,framebuffer(to))
 }
 function draw(lights,scene,camera,hidden){
  for(const mesh of hidden)mesh.castShadow=false
  map.needsUpdate=true
  try{native.call(map,lights,scene,camera)}
  finally{for(const mesh of hidden)mesh.castShadow=true}
 }
 let resting=0,course=0
 map.render=function(lights,scene,camera){
  if(!due||!lights.length)return
  due=false
  still=[];moving=[];look++
  collect(scene)
  if(still.length!==resting)stale=true
  // A scene that moves the sun raises this number.
  if((sun.userData.course??0)!==course){course=sun.userData.course;stale=true}
  resting=still.length
  if(stale||!cache){
   // Three.js creates a missing map, so both layers have the same format.
   if(!sun.shadow.map)draw(lights,scene,camera,moving)
   const live=sun.shadow.map
   sun.shadow.map=cache
   try{draw(lights,scene,camera,moving)}
   finally{cache=sun.shadow.map;sun.shadow.map=live}
   stale=false
  }
  const clear=renderer.clear
  // The copied depth stands in for clearing the map.
  renderer.clear=()=>copy(cache,sun.shadow.map)
  try{draw(lights,scene,camera,still)}
  finally{renderer.clear=clear}
 }
 return {request(){due=true},get counts(){return [still.length,moving.length]}}
}
