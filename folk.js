import * as T from 'three'
import {paintedHouse} from './houses.mjs'

const red='#b51e2c',green='#197055',blue='#244f9d',gold='#e2a537',white='#ffefcf'
// The canvas has the proportions of the painted patch, so circles stay round.
// Vertically it spans -1 to 1, horizontally -aspect to aspect.
function mural(aspect,draw){
 const canvas=document.createElement('canvas')
 canvas.height=512;canvas.width=Math.round(512*aspect)
 const c=canvas.getContext('2d')
 c.translate(canvas.width/2,256);c.scale(245,245)
 function oval(x,y,rx,ry,angle,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill()
 }
 function flower(x,y,r,color=red){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   const u=x+Math.cos(a)*r*.64,v=y+Math.sin(a)*r*.64
   oval(u,v,r*.36,r*.216,a,color)
   oval(u,v,r*.2,r*.058,a,white)
  }
  for(const [k,col] of [[.45,green],[.34,white],[.275,blue],[.125,gold]])oval(x,y,r*k,r*k,0,col)
 }
 function sprig(x,y,k){
  for(const s of [-1,1]){
   c.save();c.translate(x,y);c.scale(s*k,k)
   c.strokeStyle=green;c.lineWidth=.024
   c.beginPath();c.moveTo(0,.35);c.quadraticCurveTo(.12,-.2,.66,-.42);c.stroke()
   for(let j=0;j<3;j++){
    oval(.135+j*.139,.006-j*.14,.128,.045,-1.47,green)
    oval(.255+j*.139,.116-j*.14,.123,.05,-.21,green)
   }
   flower(.695,-.45,.237)
   oval(.57,.24,.085,.064,-.6,red)
   oval(.43,.34,.049,.048,0,blue)
   c.restore()
  }
  flower(x,y-.385*k,k*.36)
 }
 draw(c,flower,sprig,oval)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const material=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.39,transparent:true,depthWrite:false,roughness:1})
 material.userData.aspect=aspect
 return material
}

function motifs(){
 // Two boughs reach out from the middle flower over the window.
 const garland=mural(2.35,(c,flower,sprig,oval)=>{
  for(const s of [-1,1]){
   c.save();c.scale(s,1)
   c.strokeStyle=green;c.lineWidth=.05
   c.beginPath();c.moveTo(.3,.3);c.bezierCurveTo(.8,.62,1.3,-.35,2.1,.2);c.stroke()
   for(const [x,y,a] of [[.82,-.27,-1],[.86,.62,.75],[1.5,-.5,-.55],[1.52,.5,.7],[1.78,-.28,-.9],[2.12,.5,1]])oval(x,y,.2,.075,a,green)
   flower(1.2,.02,.46)
   flower(1.94,.12,.3)
   oval(.74,-.62,.085,.085,0,blue);oval(1.02,.72,.075,.075,0,red)
   oval(1.7,.62,.07,.07,0,blue);oval(1.72,-.62,.06,.06,0,red)
   c.restore()
  }
  flower(0,0,.72)
 })
 const rose=mural(1,(c,flower)=>flower(0,0,.98))
 const bouquet=mural(.94,(c,flower,sprig,oval)=>{
  sprig(0,-.18,.88);sprig(0,.26,.95);sprig(0,.63,.63)
  flower(0,-.07,.35);flower(0,.39,.148,blue)
  c.fillStyle=red;c.fillRect(-.254,.65,.508,.054)
  for(let i=0;i<5;i++)oval(0,.73+i*.049,.224-i*.012,.029,0,[blue,white,green,white,red][i])
 })
 return {garland,rose,bouquet}
}

// The largest size with the painted proportions that fits the given patch.
function fit(material,w,h){
 const {aspect}=material.userData
 return [Math.min(w,h*aspect),Math.min(h,w/aspect)]
}

// Without the inn sign a garland fills the place above the door.
export function paintTavern(front,signed=true){
 const {garland,rose,bouquet}=motifs()
 const plane=new T.PlaneGeometry()
 function paint(material,x,y,w,h){
  const piece=new T.Mesh(plane,material)
  piece.position.set(x,y,.005)
  piece.scale.set(...fit(material,w,h),1)
  piece.receiveShadow=true
  front.add(piece)
 }
 if(!signed)paint(garland,0,2.59,1.08,.46)
 for(const side of [-1,1]){
  const windowX=side*1.83
  paint(garland,windowX,2.59,1.08,.46)
  paint(rose,side*1.075,2.56,.23,.23)
  for(let i=0;i<3;i++)paint(bouquet,side*.91,.87+i*.57,.52,.55)
  paint(bouquet,side*2.88,1.68,.86,.91)
 }
}

export function paintHouse(add,home=paintedHouse){
 const {x,z,door,windows,gate}=home
 function place(m,u,y,w,h,offset=.004){
  const o=add(new T.PlaneGeometry(...fit(m,w,h)),m,x-offset,y,z+u)
  o.rotation.y=-Math.PI/2;o.castShadow=false
 }
 const {garland,rose,bouquet}=motifs()
 place(bouquet,gate-2.95,1.66,1.24,1.36)
 for(const u of windows)place(garland,u,2.59,.78,.4)
 for(const u of [2.91,4.76])place(bouquet,u,1.91,.37,.53)
 for(const s of [-1,1]){
  const u=door+s*.66
  for(let j=0;j<3;j++)place(bouquet,u,.76+j*.43,.264,.41,.303)
  place(bouquet,u,2.121,.276,.44,.303)
 }
 for(let i=-3;i<=3;i++)place(rose,door+i*.219,2.48,.202,.193,.303)
 // Plastered spandrels above the planks and the recessed entry.
 for(const [u,w,y,rise,depth,offset] of [[gate,1.43,2.71,.132,.22,0],[door,.52,2.378,.095,.412,.297]]){
  const arch=new T.Shape()
  arch.moveTo(-w,-rise);arch.quadraticCurveTo(0,rise,w,-rise)
  arch.lineTo(w,.006);arch.lineTo(-w,.006);arch.closePath()
  const g=new T.ExtrudeGeometry(arch,{depth,bevelEnabled:false,curveSegments:26})
  g.rotateY(-Math.PI/2)
  add(g,new T.MeshStandardMaterial({color:0xfff1d8}),x+depth-offset,y,z+u)
 }
 // A shallow curved coping protects the painted entrance.
 const crown=new T.Shape()
 crown.moveTo(-.805,0);crown.lineTo(.805,0);crown.lineTo(.805,.047)
 crown.quadraticCurveTo(0,.27,-.805,.047);crown.closePath()
 add(new T.ExtrudeGeometry(crown,{depth:.298,bevelEnabled:false}).rotateY(-Math.PI/2),new T.MeshStandardMaterial({color:0xfff3dc}),x,2.573,z+door)
 const shape=new T.Shape()
 shape.moveTo(-.87,0);shape.quadraticCurveTo(0,.235,.87,0)
 shape.lineTo(.87,.047);shape.quadraticCurveTo(0,.282,-.87,.047);shape.closePath()
 for(const [base,scale,color] of [[2.568,1.14,0xffefd7],[2.62,1.13,0x345688]]){
  const g=new T.ExtrudeGeometry(shape,{depth:.415,bevelEnabled:false,curveSegments:26})
  g.scale(1,scale,1).rotateY(-Math.PI/2)
  add(g,new T.MeshStandardMaterial({color}),x,base,z+door)
 }
}
