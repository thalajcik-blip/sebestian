import * as T from 'three'
import {paintTavern} from './folk.js?round'

// The middle frontage of the north row, between the two neighbours. Returns the
// lights in its windows, two point lights that are hidden by day.
export function tavern(scene,wood){
 const front=new T.Group()
 front.position.z=-16.5
 scene.add(front)
 paintTavern(front)
 const sign=document.createElement('canvas')
 sign.width=768;sign.height=192
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#45220e';ctx.fillRect(0,0,768,192)
 ctx.strokeStyle=ctx.fillStyle='#ffdc90';ctx.lineWidth=5
 ctx.strokeRect(12,12,744,168)
 ctx.font='bold 130px Georgia';ctx.textAlign='center'
 ctx.fillText('Š E N K',384,150)
 const map=new T.CanvasTexture(sign)
 map.colorSpace=T.SRGBColorSpace
 const board=new T.Mesh(new T.BoxGeometry(1.66,.43,.115),new T.MeshStandardMaterial({color:0x85451e,map:wood}))
 board.position.set(0,2.59,.055)
 front.add(board)
 const label=new T.Mesh(new T.PlaneGeometry(1.58,.395),new T.MeshBasicMaterial({map}))
 label.position.set(0,2.59,.114);front.add(label)

 const lamps=new T.Group()
 lamps.visible=false;front.add(lamps)
 const c=document.createElement('canvas')
 c.width=256;c.height=384
 const b=c.getContext('2d')
 const light=b.createRadialGradient(128,260,5,128,260,290)
 light.addColorStop(0,'#fffada');light.addColorStop(.38,'#ffb346');light.addColorStop(1,'#993509')
 b.fillStyle=light;b.fillRect(0,0,256,384)
 const glow=new T.CanvasTexture(c)
 glow.colorSpace=T.SRGBColorSpace
 const pane=new T.MeshBasicMaterial({map:glow,color:new T.Color(3,2,1.2)})
 for(const x of [-1.83,1.83]){
  const lit=new T.Mesh(new T.PlaneGeometry(.788,1.325),pane)
  lit.position.set(x,1.6775,-.182);lamps.add(lit)
  const spill=new T.PointLight(0xff912e,1.65,2.65)
  spill.position.set(x,1.52,.46);lamps.add(spill)
 }
 return lamps
}
