// Merge thin washes into one draw per setting. The same gradient gives soft
// edges to contact shadows, damp stone and pools of lamplight.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

let wash
function gradient(){
 if(!wash){
  const c=document.createElement('canvas');c.width=c.height=64
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [x,a] of [[0,1],[.35,.72],[.72,.17],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);wash=new T.CanvasTexture(c)
 }
 return wash
}
export function washes(parent,light=false){
 const parts=[]
 function spot(x,y,z,w,h,color,alpha,angle=0,vertical=false){
  const g=new T.PlaneGeometry(w,h)
  if(!vertical)g.rotateX(-Math.PI/2)
  g.rotateY(angle).translate(x,y,z)
  const rgb=new T.Color(color),a=new Float32Array(16)
  for(let i=0;i<16;i+=4)a.set([rgb.r,rgb.g,rgb.b,alpha],i)
  g.setAttribute('color',new T.BufferAttribute(a,4));parts.push(g)
 }
 function finish(){
  const m=new T.Mesh(mergeGeometries(parts),new T.MeshBasicMaterial({map:gradient(),vertexColors:true,transparent:true,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending}))
  parent.add(m);return m
 }
 return {spot,finish}
}

// Dust or gnats drifting about fixed centres without changing simulation state.
export function motes(parent,centres,color,size){
 const g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(centres,3)
 g.setAttribute('position',p)
 const dust=new T.Points(g,new T.PointsMaterial({color,size,map:gradient(),transparent:true,depthWrite:false,opacity:.55}))
 dust.material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <clipping_planes_vertex>',`
   gl_PointSize=min(gl_PointSize,4.);
   #include <clipping_planes_vertex>`)
 }
 parent.add(dust)
 return (t,strength,r)=>{
  dust.visible=strength>.01
  if(!dust.visible)return
  dust.material.opacity=strength
  for(let i=0;i<p.count;i++){
   const a=t*(.31+.07*(i%7))+i*13
   p.setXYZ(i,centres[i*3]+r*Math.sin(a),centres[i*3+1]+r*.55*Math.sin(a*1.7),centres[i*3+2]+r*Math.cos(a*.81))
  }
  p.needsUpdate=true
 }
}
