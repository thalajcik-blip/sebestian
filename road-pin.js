import {Vector3} from 'three'

// One pill on the screen that leads to a place in the village. It sits on the
// place while that is in view, otherwise at the side the player should turn to.
export function roadPin(pins,label){
 const pin=document.createElement('span'),projected=new Vector3()
 pin.id='roadPin';pin.hidden=true
 pins.append(pin)
 let half=0,measured=0
 return (point,cam)=>{
  pin.hidden=!point
  if(!point)return
  cam.updateMatrixWorld()
  projected.copy(point).project(cam)
  const visible=projected.z<=1&&projected.z>=-1&&Math.abs(projected.x)<.8&&Math.abs(projected.y)<.64
  const right=(point.x-cam.position.x)*cam.matrixWorld.elements[0]+(point.z-cam.position.z)*cam.matrixWorld.elements[2]>=0
  const text=visible?label+' ↓':right?label+' →':'← '+label
  if(pin.textContent!==text||measured!==innerWidth){
   pin.textContent=text;measured=innerWidth
   half=pin.offsetWidth/2+10
  }
  // Keep a long label on a narrow screen.
  pin.style.left='clamp('+half+'px,'+(visible?50+50*projected.x:right?86:14)+'%,calc(100% - '+half+'px))'
  pin.style.top=(visible?50-50*projected.y:50)+'%'
 }
}
