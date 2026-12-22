import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
const up=new T.Vector3(0,1,0)
// Collect coloured primitives and merge them into one mesh.
export function kit(){
 const parts=[]
 function piece(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const tint=new T.Color(color),n=g.attributes.position.count,colors=new Float32Array(3*n)
  for(let i=0;i<n;i++)tint.toArray(colors,3*i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  parts.push(g)
 }
 function ball(color,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
  piece(new T.SphereGeometry(1,14,10).scale(w,h,d),color,x,y,z,rx,ry,rz)
 }
 function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  piece(new T.BoxGeometry(w,h,d),color,x,y,z,rx,ry,rz)
 }
 function stick(color,a,b,r,tip=r){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),axis=to.clone().sub(from)
  const g=new T.CylinderGeometry(tip,r,axis.length(),8)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
  piece(g,color,...from.add(to).multiplyScalar(.5))
 }
 function build(parent,x=0,y=0,z=0){
  const mesh=new T.Mesh(mergeGeometries(parts),material)
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {piece,ball,box,stick,build}
}

// The gold star that marks something to discover or pick up.
export function glint(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const c=canvas.getContext('2d')
 c.translate(48,48)
 const light=c.createRadialGradient(0,0,1,0,0,48)
 light.addColorStop(0,'#ffec93');light.addColorStop(.33,'#ffab2888');light.addColorStop(1,'#ffab2800')
 c.fillStyle=light;c.fillRect(-48,-48,96,96)
 c.fillStyle='#fffaaf'
 for(let i=0;i<4;i++){
  c.beginPath();c.moveTo(-6,0);c.lineTo(0,-39);c.lineTo(6,0);c.fill();c.rotate(Math.PI/2)
 }
 return new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false,toneMapped:false})
}
