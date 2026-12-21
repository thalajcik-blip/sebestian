import * as T from 'three'
import {homes} from './houses.mjs'
import {strawMap} from './thatch.js?seated'

export function schoolExterior(add,submit,wood){
 const home=homes.find(h=>h.style==='school')
 const {x,z,door}=home
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=1000
 const ctx=canvas.getContext('2d')
 const enamel=ctx.createRadialGradient(330,260,32,370,410,590)
 enamel.addColorStop(0,'#2d4b99');enamel.addColorStop(.55,'#182e7e');enamel.addColorStop(1,'#10164b')
 ctx.fillStyle=enamel;ctx.fillRect(0,0,768,1000)
 ctx.strokeStyle='#e2ba64';ctx.lineWidth=13
 ctx.beginPath();ctx.ellipse(384,500,362,478,0,0,2*Math.PI);ctx.stroke()
 ctx.fillStyle='#ffda78';ctx.font='bold 255px Georgia, serif'
 ctx.textAlign='center'
 ctx.fillText('OBECNÁ',384,450,486)
 ctx.fillText('ŠKOLA',384,712,500)
 const sign=new T.CanvasTexture(canvas)
 sign.colorSpace=T.SRGBColorSpace;sign.anisotropy=8
 const plate=new T.MeshStandardMaterial({map:sign,emissiveMap:sign,emissive:0xffffff,emissiveIntensity:.46,metalness:.28,roughness:.27})
 const y=1.575,rx=.27,ry=.35
 const rim=new T.CylinderGeometry(1,1,.022,80).rotateX(Math.PI/2).scale(rx,ry,1)
 add(rim,new T.MeshStandardMaterial({color:0x101944,metalness:.45}),x+.035,y,z+door).rotation.y=-Math.PI/2
 add(new T.CircleGeometry(1,80).scale(rx,ry,1),plate,x+.023,y,z+door).rotation.y=-Math.PI/2
 const brass=new T.MeshStandardMaterial({metalness:.45,roughness:.32})
 const pin=new T.SphereGeometry(1,12,8)
 for(const i of [-1,1])
  submit('school rivets',pin,brass,x+.022,y+i*ry*.956,z+door,.007,.01,.01,0xffe6aa)

 let seed=1844
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const map=strawMap(rand)
 const straw=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.042,side:T.DoubleSide,vertexColors:true})
 const points=[],uv=[],colors=[],indices=[]
 function band(n,row,flip=false){
  const start=points.length/3
  for(let i=0;i<=n;i++){
   for(const [a,b,c,u,v,shade] of row(i/n)){
    points.push(a,b,c);uv.push(u,v);colors.push(shade,shade,shade*.92)
   }
   if(i){
    const j=start+2*i
    const face=[j-2,j,j+1,j-2,j+1,j-1]
    indices.push(...(flip?face.reverse():face))
   }
  }
 }
 const half=home.length/2+.5,reach=3.56
 const height=t=>3.27+2.94*t
 const arch=u=>.64*Math.max(0,1-((Math.abs(u)-2.46)/.96)**2)**1.55
 // Split the front slope at the dormer sills, lifting only the upper courses.
 for(const side of [-1,1]){
  const front=side<0
  function point(f,t,lift,shade,upper){
   const u=(2*f-1)*(half-reach*t)
   const rise=front&&upper?arch(u)*Math.max(0,1-(t-.25)/.47)**2:0
   return [side*reach*(1-t),height(t)+lift+rise+.024*Math.sin(f*91)*Math.sin(f*Math.PI),u,u/1.53,t*3+lift*.68,shade]
  }
  for(let k=0;k<16;k++){
   const t=k/16,q=t+1/16
   band(144,f=>{
    return [point(f,t,0,k===0?.81:1,k>=4),point(f,q,0,1.12,k>=4)]
   },!front)
  }
  band(144,f=>[point(f,0,-.31-rand()*.08,.42,false),point(f,0,0,.8,false)],!front)
  for(let k=0;k<16;k++){
   const end=(f,t,lift,shade)=>[(2*f-1)*reach*(1-t),height(t)+lift,side*(half-reach*t),f*4*(1-t),t*3+lift*.68,shade]
   band(64,f=>[end(f,k/16,0,.97),end(f,(k+1)/16,0,1.1)],front)
   if(!k)band(64,f=>[end(f,0,-.33-rand()*.05,.43),end(f,0,0,.77)],front)
  }
  if(front)band(144,f=>[point(f,.25,0,.27,false),point(f,.25,0,.54,true)])
 }
 const soffit=new T.MeshStandardMaterial({map:wood,color:0x63442c})
 add(new T.BoxGeometry(reach*2-.04,.055,half*2-.04),soffit,x+3,2.95,z)
 const geo=new T.BufferGeometry()
 for(const [key,data,size] of [['position',points,3],['uv',uv,2],['color',colors,3]])
  geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
 geo.setIndex(indices);geo.computeVertexNormals()
 add(geo,straw,x+3,0,z)
 const timber=new T.MeshStandardMaterial({map:wood})
 const rod=new T.CylinderGeometry(1,1,1,9)
 const frame=new T.BoxGeometry()
 for(const s of [-1,1]){
  const center=z+s*2.46
  const shape=new T.Shape()
  shape.moveTo(-.65,0);shape.quadraticCurveTo(0,.96,.65,0);shape.closePath()
  add(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0x263031,emissive:0x293637}),x+.31,height(.25),center).rotation.y=-Math.PI/2
  for(const i of [-1,1])submit('dormer bars',frame,timber,x+.298,4.18,center+i*.27,.07,.37,.056,0xa1754c)
  submit('dormer bars',frame,timber,x+.29,4.035,center,.14,.075,1.43,0xb8895b)
  submit('ridge poles',rod,timber,x+3+s*.45,5.91,z,.049,9.96,.049,0xb88454,Math.PI/2)
  for(let i=-4;i<=4;i++){
   if(i===-3)continue
   submit('ridge poles',rod,timber,x+3+s*.34,6.015,z+i*1.08,.059,1.59,.059,0xb5895c,0,0,s*.866)
  }
 }
}
