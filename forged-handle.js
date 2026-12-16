import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Millimetres in the plane of the left door leaf, measured from the keyhole.
export function forgedHandle(root){
 const parts=[],iron=0x5d5b55,wear=0x969184,cut=0x201e1b
 function add(g,x,y,z,tint=iron){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv')
  g.translate(x,y,z)
  const p=g.attributes.position,c=new T.Color(tint),rgb=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
   const scale=.94+.085*Math.sin(1.7*u+.31*v+w)+.07*Math.sin(u*4.3+w*2.7)
   rgb.set([scale*c.r,scale*c.g,scale*c.b],3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  parts.push(g)
 }
 const pin=(r,d,n=32)=>new T.CylinderGeometry(r,r,d,n).rotateX(Math.PI/2)
 const rim=(r,d)=>new T.TorusGeometry(r,d,8,40)
 const block=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r)
 // Recessed lock case, rolled perimeter and stamped lozenges.
 add(block(62,256,98,5),0,80,-49,0x38352e)
 add(block(74,270,16,8),0,80,0)
 for(const y of [44,165]){
  for(const s of [-1,1])for(const offset of [-9,9]){
   add(block(2.3,46,1.4,.6).rotateZ(s*Math.PI/4),offset,y,8,cut)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<20;j++){
   const x=s*30,y=-40+j*12.6
   add(new T.SphereGeometry(1,10,6).scale(3,5.4,1.2),x,y,7.35,cut)
   add(new T.SphereGeometry(1,10,6).scale(1,4.2,.7),x-s*2.4,y,8,wear)
  }
 }
 for(const y of [-40,199]){
  add(pin(5.5,2),0,y,8,wear)
  add(new T.BoxGeometry(8,1.2,.8).rotateZ(y*.023),0,y,9,cut)
 }
 add(pin(10,1),0,0,8,0x100e0c)
 add(block(10,22,2,1),0,-11,8,0x100e0c)
 add(rim(10.5,1.1),0,0,8,wear)
 const hub=109
 add(pin(26,7),0,hub,11,cut)
 add(rim(23,2),0,hub,15,wear)
 add(pin(18,54),0,hub,39)
 for(const z of [21,55,61])add(rim(18,1.8),0,hub,z,wear)
 add(pin(24,13),0,hub,69)
 add(rim(22,1.5),0,hub,75,wear)
 add(pin(11,7,8),0,hub,78,wear)
 // Sweep a flattened bar out of the boss and twist it into a broad grip.
 const path=new T.CatmullRomCurve3([[0,100,68],[-17,88,68],[-40,93,69],
  [-61,117,70],[-79,130,71],[-122,136,72],[-167,132,73],[-205,121,73],[-217,117,73]].map(p=>new T.Vector3(...p)))
 const vertices=[],faces=[],steps=100,n=16
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=path.getPoint(t),axis=path.getTangent(t)
  const twist=1.27*T.MathUtils.smoothstep(t,.18,.45)
  const across=new T.Vector3(axis.y,-axis.x,0).normalize().applyAxisAngle(axis,twist)
  const normal=new T.Vector3().crossVectors(axis,across)
  const taper=Math.sqrt(Math.max(.001,1-T.MathUtils.smoothstep(t,.923,1)))
  const width=(13+5*Math.sin(t*2.2)**2+2*Math.cos(t*7)-1.4*Math.cos(2*Math.PI*t*19))*taper
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
   const v=p.clone().addScaledVector(across,width*Math.sign(c)*Math.sqrt(Math.abs(c)))
    .addScaledVector(normal,5.3*Math.sign(s)*Math.sqrt(Math.abs(s))*taper)
   vertices.push(...v)
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)faces.push(k-n,l-n,k,k,l-n,l)
  }
 }
 const bar=new T.BufferGeometry()
 bar.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 bar.setIndex(faces);bar.computeVertexNormals()
 add(bar,0,0,0,0x79776f)
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.57,roughness:.48})
 // Soft sky glints on burnished edges in the shaded doorway.
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 skyDir=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   outgoingLight+=vColor.rgb*(.18+.58*smoothstep(-.25,.84,skyDir.y));
   #include <opaque_fragment>`)
 }
 const mesh=new T.Mesh(mergeGeometries(parts),mat)
 mesh.scale.setScalar(.001);mesh.rotation.y=Math.PI/2
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
}
