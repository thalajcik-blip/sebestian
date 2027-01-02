// Small plants around the cottage of chapter V, shared by the yard in
// borkov-meadow.js and the last fields in borkov-way.js: a clump of bent blades
// for the foreground, a metre of a row of corn, flowers, and distant bushes.
import * as T from 'three'
import {dice} from './landscapes.js'

const {sin,cos,PI,sqrt}=Math,{smoothstep}=T.MathUtils
export function shape(build){
 const p=[],c=[],tint=new T.Color()
 const face=(a,b,d,ca,cb,cd)=>{p.push(...a,...b,...d);for(const v of [ca,cb,cd])tint.set(v).toArray(c,c.length)}
 build(face,(x,z,a,high,lean,wide,low,mid,top)=>{
  // A blade is widest at the foot and bends over near its tip.
  const u=cos(a),v=sin(a),w=wide/2,m=[x+u*lean*.35,high*.62,z+v*lean*.35],t=[x+u*lean,high,z+v*lean]
  const at=(q,k)=>[q[0]-v*w*k,q[1],q[2]+u*w*k],foot=[x,0,z]
  face(at(foot,1),at(foot,-1),at(m,.8),low,low,mid);face(at(foot,-1),at(m,-.8),at(m,.8),low,mid,mid);face(at(m,-.8),t,at(m,.8),mid,top,mid)
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 // Lit like the ground they grow from, so no blade turns black.
 const n=new Float32Array(p.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new T.BufferAttribute(n,3));return g
}
export const clump=seed=>{const r=dice(seed);return shape((face,blade)=>{
 for(let i=0;i<17;i++){const a=i*2.4+r(),q=.15*sqrt(i/17);blade(q*cos(a),q*sin(a),a+r()-.5,.5+.5*r(),.03+.13*r()**2,.011+.008*r(),0x4c5c2c,0xa2ab62,i%5?0xe0e096:0xf2dfa0)}
})}
export const drill=seed=>{const r=dice(seed);return shape((face,blade)=>{
 for(let i=0;i<30;i++)blade((i+r())/30-.5,.05*(r()-.5),r()*6.28,.5+.5*r(),.06+.12*r(),.012+.006*r(),0x56702f,0x9dba55,0xd2df86)
})}
export function blossom(kind){
 const r=dice(90+kind),color=[0xffd32e,0xfffaf0,0xd9bfe6,0xffe04a,0xe0402c,0x5a74d8][kind],heart=[0xf0a818,0xf2b822,0xe7dcae,0xe9b51e,0x33201c,0x33408e][kind],petals=[11,10,4,5,5,8][kind],wide=[.019,.021,.017,.015,.032,.02][kind]
 return shape((face,blade)=>{
  for(let n=0;n<3;n++){
   const a=n*2.2+r(),x=.09*n*cos(a),z=.09*n*sin(a),h=1-.24*n*r(),lean=.05,u=x+lean*cos(a),v=z+lean*sin(a)
   blade(x,z,a,h,lean,.007,0x5b7030,0x7c8f43,0x8aa04c);blade(x,z,a+2,.3,.13,.03,0x55702c,0x8aa048,0xa5b85a);blade(x,z,a+4.2,.26,.12,.03,0x55702c,0x8aa048,0xa5b85a)
   // The heads are drawn in metres, the stems in shares of the height.
   for(let i=0;i<petals;i++){
    const b=i/petals*2*PI,s=PI/petals*.92,q=(o,d,up)=>[u+d*cos(b+o),h+up+.9*d*cos(b+o),v+d*sin(b+o)]
    face(q(0,.004,.01),q(-s,wide,.05),q(s,wide,.05),heart,color,color)
   }
   face([u+.008,h+.05,v],[u-.004,h+.04,v+.007],[u-.004,h+.04,v-.007],heart,heart,heart)
  }
 })
}
// A distant tree or bush: small leaves on a few round clouds, light on top.
export function crown(seed,bush){
 const r=dice(seed),clouds=Array.from({length:bush?5:7},(_,i)=>{const a=i*2.4+r(),q=(bush?.75:.62)*sqrt(i/7);return bush?[q*cos(a),.42+.42*r()*(1-q),q*sin(a),.42+.2*r()]:[.62*q*cos(a),1.05+1.15*(1-i/7)+.2*r(),.62*q*sin(a),.4+.16*r()-.1*(1-i/7)]})
 const p=[],n=[],c=[],v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),tint=new T.Color(),low=new T.Color(0x46602e),top=new T.Color(0x9fb25a)
 const put=(q,m,color)=>{p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);c.push(color.r,color.g,color.b)}
 for(let i=0;i<(bush?210:300);i++){
  const [x,y,z,s]=clouds[i%clouds.length];v.set(r()-.5,r()-.42,r()-.5).normalize();const m=v.clone();m.y+=.35;m.normalize()
  u.set(r()-.5,r()-.5,r()-.5).cross(v).normalize().multiplyScalar(.13+.07*r());w.crossVectors(u,v).multiplyScalar(.8)
  const o=v.clone().multiplyScalar(s*(.82+.25*r()));o.x+=x;o.y+=y;o.z+=z;tint.copy(low).lerp(top,smoothstep(m.y,-.4,1)*(.7+.3*r()))
  put(o.clone().add(u),m,tint);put(o.clone().sub(u),m,tint);put(o.clone().add(w),m,tint)
 }
 if(!bush){tint.set(0x5c4a38);const g=new T.CylinderGeometry(.045,.085,1.1,5,1,true).toNonIndexed(),q=g.attributes.position,m=g.attributes.normal;for(let i=0;i<q.count;i++)put(v.fromBufferAttribute(q,i).setY(q.getY(i)+.5),w.fromBufferAttribute(m,i),tint)}
 const g=new T.BufferGeometry();for(const [name,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));return g
}
// Both faces of a blade take the light from above, and the low sun shines through.
// Where it also gets dark `through` has to be 0.
export const blades=(through=.3)=>{
 const o=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 o.customProgramCacheKey=()=>'blades'+through
 o.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.55)*${through.toFixed(2)};`)}
 return o
}
