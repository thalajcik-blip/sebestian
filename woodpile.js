import {axe} from './axe.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const blockX=-1.38,blockZ=11.57
export const blockDistance=(x,z)=>Math.hypot(x-blockX,z-blockZ)

// Chapter V sets its own block at another place.
export function woodpile(add,maps,[blockX_,blockZ_]=[blockX,blockZ]){
 let seed=692
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const tau=2*Math.PI
 const place=(g,m,y=0)=>add(g,m,blockX_,y,blockZ_)
 const bark=new T.MeshStandardMaterial({map:maps[1],bumpMap:maps[1],bumpScale:.042,vertexColors:true})
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#d5a26c';ctx.fillRect(0,0,512,512)
 ctx.translate(228,265)
 for(let r=4;r<322;r+=2+rand()*5){
  ctx.beginPath()
  for(let i=0;i<=150;i++){
   const a=tau*i/150,R=r*(1+.029*Math.sin(5*a+r*.014)+.017*Math.sin(9*a))+.9*rand()
   ctx.lineTo(R*Math.cos(a),R*Math.sin(a)*.94)
  }
  ctx.strokeStyle='rgba(102,52,18,'+(.15+rand()*.36)+')'
  ctx.lineWidth=.8+rand()*2.2;ctx.stroke()
 }
 for(let i=0;i<80;i++){
  ctx.save();ctx.translate(rand()*250-95,rand()*250-130);ctx.rotate(rand()*3)
  ctx.fillStyle='#68442255';ctx.fillRect(0,0,rand()*65,1+rand()*2);ctx.restore()
 }
 for(let i=0;i<9;i++){
  ctx.rotate(.4+rand()*.58);ctx.beginPath()
  const r=90+rand()*116
  ctx.moveTo(r,0);ctx.lineTo(r+35,-5);ctx.lineTo(287,5);ctx.lineTo(287,11);ctx.lineTo(r+35,-2)
  ctx.fillStyle='#392619';ctx.fill()
 }
 const end=new T.CanvasTexture(canvas)
 end.colorSpace=T.SRGBColorSpace;end.anisotropy=8
 const cut=new T.MeshStandardMaterial({map:end,bumpMap:end,bumpScale:.006})
 const trunk=new T.CylinderGeometry(.31,.345,.57,96,6,true)
 const p=trunk.attributes.position,colors=[]
 const ridges=Array.from({length:96},()=>rand())
 for(let i=0;i<p.count;i++){
  const a=i%97/96*tau,u=ridges[i%97%96],h=p.getY(i)
  const k=.95+u*.065+.029*Math.sin(5*a+2*h)+.013*Math.sin(9*a)+rand()*.009
  p.setXYZ(i,p.getX(i)*k,h,p.getZ(i)*k)
  const shade=.21+.71*u
  colors.push(shade,shade*.88,shade*.74)
 }
 trunk.setAttribute('color',new T.Float32BufferAttribute(colors,3));trunk.computeVertexNormals()
 place(trunk,bark,.278)
 const top=new T.CircleGeometry(.31,96)
 for(let i=0;i<=96;i++)top.attributes.position.setXYZ(i+1,p.getX(i),0,p.getZ(i))
 top.attributes.position.setXYZ(0,0,0,0)
 top.setIndex(Array.from({length:96},(_,i)=>[0,i+1,i+2]).flat())
 top.computeVertexNormals()
 place(top,cut,.563)
 const tool=axe(place,maps)
 const wood=new T.MeshStandardMaterial({map:end,color:0xefbc83,roughness:.74})
 const chips=[]
 for(let i=0;i<45;i++){
  const a=rand()*tau,r=.35+rand()*.41,l=.03+rand()*.105
  const g=new T.ConeGeometry(.009+rand()*.012,l,4)
  g.rotateZ(1.48).rotateY(rand()*tau).translate(r*Math.cos(a),.013,r*Math.sin(a))
  chips.push(g)
 }
 place(mergeGeometries(chips),wood)
 return {tool,cut,wood}
}
