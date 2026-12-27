import * as T from 'three'

// `reach` replaces the village boxes: it returns how far the camera may go from
// a point in a direction.
export function views(scene,cam,boxes,trees,reach=null){
 const marker=new T.Group()
 const ring=new T.Mesh(new T.RingGeometry(.25,.32,48),new T.MeshBasicMaterial({color:0xffe6ae}))
 ring.rotation.x=-Math.PI/2
 const pointer=new T.Mesh(new T.ConeGeometry(.15,.43,3),ring.material)
 pointer.rotation.x=-Math.PI/2
 pointer.position.z=-.42
 const disk=new T.Mesh(new T.CircleGeometry(.33,48),new T.MeshBasicMaterial({color:0x30271c}))
 disk.rotation.x=-Math.PI/2
 disk.position.y=-.008
 marker.add(ring,pointer,disk)
 scene.add(marker)
 const hint=document.querySelector('#view span')
 for(const o of marker.children){
  o.material.depthTest=true
  o.material.depthWrite=false
  o.renderOrder=o===disk?90:91
 }
 const overview={value:false}
 const obstacles=boxes.filter(b=>b[9]).map(([x,y,z,w,h,d])=>new T.Box3(
  new T.Vector3(x-w/2-.15,0,z-d/2-.15),
  new T.Vector3(x+w/2+.15,h>2?5.4:y+h/2+.2,z+d/2+.15)))
 for(const [x,z] of trees)obstacles.push(new T.Box3(new T.Vector3(x-.55,0,z-.55),new T.Vector3(x+.55,5,z+.55)))
 obstacles.push(new T.Box3(new T.Vector3(.5,0,-9.6),new T.Vector3(3.5,4,-6.4)))
 const ray=new T.Ray(),hit=new T.Vector3()
 const names=['Za postavou','Vlastní pohled','Nadhled']
 let mode=0,distance=3.45,tight=false
 function label(){hint.textContent=names[mode]}
 label()
 function toggle(){
  mode=(mode+1)%3
  overview.value=mode===2
  label()
 }
 function update(pos,yaw,pitch,step,speed,dt,film=false){
  marker.visible=false
  if(mode)tight=false
  if(film)return
  if(mode===0){
   const tilt=T.MathUtils.clamp(.235-pitch*.7,.02,.91)
   cam.rotation.set(-tilt,yaw,0,'YXZ')
   ray.origin.copy(pos);ray.origin.y=1.09
   ray.direction.set(0,0,1).applyQuaternion(cam.quaternion)
   let limit=3.45
   if(reach)limit=reach(ray.origin,ray.direction,limit)
   else for(const box of obstacles){
    if(ray.intersectBox(box,hit))limit=Math.min(limit,ray.origin.distanceTo(hit)-.09)
   }
   distance=Math.min(limit,distance+dt*4)
   // Preserve framing as the boom retracts by trading horizontal reach for height.
   const radius=Math.max(2.5,distance)
   const lift=Math.acos(Math.max(.05,distance)*Math.cos(tilt)/radius)
   cam.rotation.x=-(distance<2.5?lift:tilt)
   ray.direction.set(0,0,1).applyQuaternion(cam.quaternion)
   ray.at(radius,cam.position)
   if(reach){
    // Under an awning or a tree there is no room above him either: stay close
    // behind his back, and with a wall right there look through his eyes.
    const covered=distance<2.5&&reach(ray.origin,ray.direction,radius)<radius-.12
    tight=covered&&limit<(tight?1.35:1.1)
    if(tight)eyes(pos,yaw,pitch,step,speed)
    else if(covered){cam.rotation.x=-tilt;ray.direction.set(0,0,1).applyQuaternion(cam.quaternion);ray.at(distance,cam.position)}
   }
   return
  }
  if(overview.value){
   marker.position.copy(pos);marker.position.y=.055;marker.rotation.y=yaw
   const angle=T.MathUtils.clamp(1.09-pitch*.25,.89,1.36)
   cam.rotation.set(-angle,yaw,0,'YXZ')
   cam.position.copy(pos);cam.position.y=.35;cam.translateZ(6.6)
  }else eyes(pos,yaw,pitch,step,speed)
 }
 function eyes(pos,yaw,pitch,step,speed){
  cam.position.copy(pos);cam.position.y=1.61+Math.sin(step*2)*speed*.023
  cam.rotation.set(pitch+speed*.003*Math.cos(step*2),yaw,.006*speed*Math.sin(step),'YXZ')
 }
 return {toggle,update,overview,get firstPerson(){return mode===1||tight},get mode(){return names[mode]}}
}
