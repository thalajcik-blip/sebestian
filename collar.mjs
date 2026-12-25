// The turned-down collar of the shared village shirt. It folds over the neckband,
// lies on the shoulders or the waistcoat and ends in two points at the front.
// A separate mesh, so a scarf or a festive collar can take its place. Used by
// tomas.mjs when the model is built.
import * as T from 'three'

const {sin,cos,PI,abs}=Math
const {smoothstep,lerp}=T.MathUtils
// The nearest a point may come to the shirt, measured along a line from the
// middle of the chest. A waistcoat counts too, as most of the men wear one.
const heart=new T.Vector3(0,.43,-.005)
function surface(shirt){
 const turns=48,rows=[[.447,.2,.153,.53],[.498,.18,.114,.63],[.534,.106,.086,.64]],p=[],index=[]
 rows.forEach(([y,w,d,open],j)=>{
  for(let i=0;i<=turns;i++){
   const a=open+(2*PI-2*open)*i/turns,k=(turns+1)*j+i
   p.push(w*sin(a),y,d*cos(a))
   if(i&&j)index.push(k-turns-2,k-1,k-turns-1,k-1,k,k-turns-1)
  }
 })
 const vest=new T.BufferGeometry(),both=new T.MeshBasicMaterial({side:T.DoubleSide})
 vest.setAttribute('position',new T.Float32BufferAttribute(p,3));vest.setIndex(index)
 // Only the upper part of the shirt matters, so the rest is not searched.
 const from=shirt,at=from.attributes.position,v=new T.Vector3(),places=[],near=[]
 for(let i=0;i<at.count;i++){v.fromBufferAttribute(at,i);places.push(v.x,v.y,v.z)}
 for(let i=0;i<from.index.count;i+=3){
  const q=[0,1,2].map(k=>from.index.getX(i+k))
  if(q.some(k=>places[3*k+1]>.45&&abs(places[3*k])<.17))near.push(...q)
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(places,3));cloth.setIndex(near)
 const solid=[new T.Mesh(cloth,both),new T.Mesh(vest,both)],ray=new T.Raycaster(),way=new T.Vector3()
 return (x,y,z,gap)=>{
  way.set(x,y,z).sub(heart)
  const d=way.length()
  ray.set(heart,way.divideScalar(d))
  const hit=ray.intersectObjects(solid,false).at(-1)
  return hit?Math.max(1,(hit.distance+gap)/d):1
 }
}
// Heights are measured from the belt, as everywhere on the moving body.
// Every column runs from inside the band over the fold down to the hem.
// Takes the finished geometry of the shirt with the belt at the origin.
export function collar(shirt){
 const reach=surface(shirt)
 const n=72,top=.07,p=[],c=[],index=[],spots=[]
 const cloth=new T.Color(0xf3e8d0),seam=new T.Color(0xa98f68),tone=new T.Color()
 const rows=[[0,0],[0,1],[.06,1],[.22,1],[.42,1],[.62,1],[.8,1],[.885,1],[.9,1],[.92,1],[1,1],[1,.965]],m=rows.length
 for(let i=0;i<=n;i++){
  // Denser at the front, where the edge slants to the point.
  const u=2*i/n-1,q=abs(u)**.8,s=u<0?1:-1
  const a=lerp(PI,top,q),front=Math.max(0,(q-.56)/.44)
  // The hem, wide on the shoulders and drawn down to the points.
  const b=lerp(PI,.52,q),y1=.529-.07*front**1.25,w1=.131-.012*front,z1=.1*cos(b)+.036*front
  const y0=.569-.006*front,w0=.09,d0=.086
  spots.push(rows.map(([f,out],j)=>{
   if(j===0)return new T.Vector3(s*.079*sin(a),.535,.075*cos(a))
   if(j===1)return new T.Vector3(s*.083*sin(a),y0-.004,.08*cos(a))
   const k=f*out,round=.007*sin(PI*Math.min(1,k*1.15))
   return new T.Vector3(s*(lerp(w0*sin(a),w1*sin(b),k)+round*sin(a)),lerp(y0,y1,k),lerp(d0*cos(a),z1,k)+round*cos(a))
  }))
 }
 // Below the fold it rests on the cloth instead of sinking into it. Every
 // point also follows its neighbours, so the hem runs smoothly.
 const lift=spots.map(col=>col.map((v,j)=>rows[j][0]>.3?reach(v.x,v.y,v.z,j===m-1?.004:.0085):1))
 spots.forEach((col,i)=>col.forEach((v,j)=>{
  let k=0
  for(let d=-2;d<3;d++)k=Math.max(k,lerp(1,lift[Math.min(n,Math.max(0,i+d))][j],1-.12*abs(d)))
  v.sub(heart).multiplyScalar(k).add(heart)
  p.push(v.x,v.y,v.z)
  tone.copy(cloth).lerp(seam,rows[j][0]===.9?.7:0).multiplyScalar(j===0?.6:j===1?.85:j===m-1?.55:1)
  c.push(tone.r,tone.g,tone.b)
  if(i&&j){const q=i*m+j;index.push(q-m-1,q-m,q-1,q-m,q,q-1)}
 }))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
