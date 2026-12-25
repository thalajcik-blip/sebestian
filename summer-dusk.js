// The village at dusk in chapters I and II: candles behind the windows of the homes
// and smoke from the evening fires. No lamps here, only glowing surfaces, so
// that the number of point lights stays the same.
import * as T from 'three'

const {sin,cos,PI}=Math,{smoothstep}=T.MathUtils
// Middle of the glass, turn of its wall, width. Kubínek's home, then the
// neighbours on both sides of the tavern.
const panes=[[-3,7.14,PI/2,.838],[-3,5.38,PI/2,.838],[-8.83,-16.5,0,.788],[8.23,-16.5,0,.788]]
const chimneys=[[-6.8,6.25,7,0],[11.54,6.9,-13,.37],[7.2,6.25,8,.61]]
const puffs=6

export function soft(from,stops){
 const c=document.createElement('canvas');c.width=c.height=128
 const b=c.getContext('2d'),g=b.createRadialGradient(64,64,from,64,64,64)
 for(const [at,color] of stops)g.addColorStop(at,color)
 b.fillStyle=g;b.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
export function evenfall(scene,more=[]){
 const homes=new T.Group();homes.visible=false;scene.add(homes)
 const c=document.createElement('canvas');c.width=128;c.height=192
 const b=c.getContext('2d'),g=b.createRadialGradient(64,138,3,64,138,150)
 g.addColorStop(0,'#fff0c0');g.addColorStop(.3,'#ffae4c');g.addColorStop(1,'#7c2c0a')
 b.fillStyle=g;b.fillRect(0,0,128,192)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const lit=new T.MeshBasicMaterial({map,color:new T.Color(1.9,1.25,.75)})
 // Light that spills on the plaster around the frame.
 const halo=new T.MeshBasicMaterial({map:soft(20,[[0,'#ff9a4044'],[.5,'#ff8a3016'],[1,'#ff8a3000']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 for(const [x,z,turn,w] of [...panes,...more]){
  const at=(o,d,q)=>{o.position.set(x+d*sin(turn),1.6775+q,z+d*cos(turn));o.rotation.y=turn;homes.add(o)}
  // Just in front of the dark back of the window, see windows.js.
  at(new T.Mesh(new T.PlaneGeometry(w,1.325),lit),turn>0?-.167:turn?-.15:-.182,0)
  at(new T.Mesh(new T.PlaneGeometry(2.6,2.7),halo),.02,-.1)
 }
 const smoke=new T.SpriteMaterial({map:soft(2,[[0,'#fff'],[.5,'#fff8'],[1,'#fff0']]),transparent:true,depthWrite:false,opacity:0})
 const day=new T.Color(0xd9d6cc),night=new T.Color(0x6a6478),bright=new T.Color(0x8f9097)
 const drift=chimneys.flatMap(([x,y,z,o])=>Array.from({length:puffs},(_,i)=>{
  const s=new T.Sprite(smoke);s.visible=false;scene.add(s)
  return [s,x,y,z,i/puffs+o]
 }))
 // evening is the share of dusk, home says that candles are lit at home and
 // hearth how dense smoke rises by day, grey against the bright sky, as in the autumn of chapter III.
 return (t,evening,home,hearth=0)=>{
  homes.visible=home
  const on=evening>.2||hearth>0
  smoke.opacity=Math.max(hearth,.3*smoothstep(evening,.2,.45));smoke.color.lerpColors(hearth?bright:day,night,evening)
  for(const [s,x,y,z,o] of drift){
   s.visible=on
   if(!on)continue
   const f=(t*.055+o)%1
   s.position.set(x+1.9*f*f+.14*sin(8*f+o*9),y+.05+(hearth?6.5:3.4)*f,z+.7*f*f)
   s.scale.setScalar((.4+(hearth?3.4:2.1)*f)*smoothstep(f,0,.1)*(1-smoothstep(f,.65,1))+.001)
  }
 }
}
