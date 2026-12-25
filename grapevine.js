import * as T from 'three'
import {homes} from './houses.mjs'
import {barnCorner} from './barn.js'
import {sway} from './breeze.js?canopy'

const V=T.Vector3,{sin,cos,PI}=Math
// In spring the vine has leaves only.
export function grapevine(add,spring=false){
 const home=homes.find(h=>h.style==='school')
 const x=home.x,z=home.z+home.length/2
 let seed=873
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 // Unwrap the two walls around the corner. Negative distances follow the facade.
 function wall(u,y,d){
  const a=T.MathUtils.clamp(u/.24+.5,0,1)*PI/2
  return new V(Math.max(0,u-.12)-d*cos(a),y,Math.min(0,u+.12)+d*sin(a))
 }
 function batch(){
  const positions=[],colors=[],indices=[],uv=[]
  return {
   point(v,c,flex=0){
    positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);uv.push(flex,0)
    return positions.length/3-1
   },
   triangle(...ids){indices.push(...ids)},
   finish(mat){
    const g=new T.BufferGeometry()
    for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
     g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    g.setIndex(indices);g.computeVertexNormals()
    add(g,mat,x,0,z)
    // The same plant, turned a quarter, climbs the barn corner by the pond.
    // Its short side runs up the gable, the long one follows the back wall.
    add(g,mat,barnCorner[0],0,barnCorner[1]).rotation.y=PI/2
   }
  }
 }
 const stems=batch(),leaves=batch(),fruit=batch()
 function cane(points,radius,color,steps=points.length*4){
  const curve=new T.CatmullRomCurve3(points)
  const tube=new T.TubeGeometry(curve,steps,radius,6)
  const p=tube.attributes.position,c=new T.Color(color)
  const locations=curve.getSpacedPoints(steps)
  let base
  for(let i=0;i<p.count;i++){
   const j=Math.floor(i/7)
   const v=new V().fromBufferAttribute(p,i).lerp(locations[j],.76*j/steps)
   const id=stems.point(v,c.clone().multiplyScalar(.73+.24*sin(i%7*2.09)+.15*rand()))
   if(!i)base=id
  }
  for(const i of tube.index.array)stems.triangle(base+i)
  return curve
 }
 // A folded blade with five toothed lobes radiating from the petiole.
 const edge=[[0,1],[.14,.77],[.31,.82],[.36,.63],[.28,.45],[.59,.66],[.82,.54],[.74,.35],[.88,.27],[.71,.12],[.47,.08],[.78,-.01],[.69,-.21],[.49,-.23],[.38,-.36],[.18,-.27],[.07,-.12]]
 const rim=edge.concat(edge.slice(1).reverse().map(([u,v])=>[-u,v]))
 function leaf(p,n,size,angle){
  const across=new V(n.z,0,-n.x),down=new V(0,-1,0)
  const axis=down.clone().multiplyScalar(cos(angle)).addScaledVector(across,sin(angle))
  const width=across.multiplyScalar(cos(angle)).addScaledVector(down,-sin(angle))
  axis.applyAxisAngle(width,rand()*.78-.26)
  const tint=new T.Color().setHSL(.205+rand()*.085,.44+rand()*.28,.15+rand()*.14)
  const center=leaves.point(p,tint.clone().multiplyScalar(1.48))
  const count=rim.length*2
  for(let i=0;i<count;i++){
   const k=i>>1,a=rim[k],b=rim[(k+1)%rim.length]
   const u=i%2?(a[0]+b[0])*.46:a[0],v=i%2?(a[1]+b[1])*.46:a[1]
   const vein=[0,5,11,23,29].includes(k)&&i%2===0
   for(const t of [.56,1]){
    const fold=.17*Math.abs(u)+.092*sin(t*PI)+.028*rand()+(vein?.052:0)
    const q=p.clone().addScaledVector(width,size*t*u).addScaledVector(axis,size*t*v).addScaledVector(n,size*t*fold)
    leaves.point(q,tint.clone().multiplyScalar((vein?1.36:.78+rand()*.33)*(1-.19*t)),t*.86)
   }
   const j=center+1+i*2,l=center+1+((i+1)%count)*2
   leaves.triangle(center,j,l,j,j+1,l,l,j+1,l+1)
  }
 }
 const grape=new T.IcosahedronGeometry(1,0).attributes.position
 function bunch(p){
  const tip=p.clone().add(new V(.012,-.082,.015))
  cane([p,tip],.006,0x806129,3)
  for(let row=0;row<6;row++){
   const count=[5,7,6,5,3,1][row]
   for(let i=0;i<count;i++){
    const a=2*PI*i/count+row*2.4,r=count===1?0:count*.0066
    const v=tip.clone().add(new V(r*cos(a),-.036*row+.016*rand(),r*sin(a)))
    const c=new T.Color(rand()<.21?0x664259:0x40334f).multiplyScalar(.6+.65*rand())
    for(let j=0;j<grape.count;j++){
     const w=new V().fromBufferAttribute(grape,j)
     w.y*=1.14
     const id=fruit.point(w.multiplyScalar(.023+row*.0003).add(v),c)
     if(j%3===2)fruit.triangle(id-2,id-1,id)
    }
   }
  }
 }
 const trunk=[[-.42,-.06],[-.39,.31],[-.44,.58],[-.34,.83],[-.29,1.12],[-.13,1.37],[-.17,1.66],[-.05,1.92],[.04,2.25],[-.09,2.44],[-.05,2.63]]
 cane(trunk.map(([u,y])=>wall(u,y,.073)),.044,0x654425)
 const shoots=[
  [[-.39,.31],[-.23,.64],[.08,.94],[.49,1.04],[.85,1.44],[1.28,1.51],[1.61,1.28]],
  [[-.34,.83],[-.63,1.11],[-1.02,1.16],[-1.43,1.54],[-1.88,1.61],[-2.17,1.45]],
  [[-.29,1.12],[-.52,1.54],[-.52,1.88],[-.82,2.1],[-1.12,2.41],[-1.63,2.48],[-2.08,2.31]],
  [[-.13,1.37],[.21,1.68],[.63,2.12],[1.11,2.25],[1.46,2.59],[2,2.72],[2.43,2.52]],
  [[-.17,1.66],[-.12,2.16],[-.41,2.52],[-.85,2.73],[-1.46,2.66],[-2,2.77],[-2.58,2.65],[-2.83,2.45]],
  [[-.05,1.92],[.41,2.13],[.93,2.01],[1.61,1.92],[1.83,2.12],[2.14,2.05]],
  [[.04,2.25],[.38,2.66],[.88,2.91],[1.31,3.04],[1.72,3.4],[2.09,3.43],[2.47,3.72]],
  [[-.05,2.63],[.09,2.71],[.29,2.72],[.97,2.64],[1.27,2.32]],
  [[-.13,1.37],[-.52,1.83],[-1.08,1.96],[-1.57,2.23]],
  [[-.17,1.66],[.21,1.56],[.68,1.68],[1.1,1.37],[1.37,.97]],
  [[-.05,1.92],[-.29,2.09],[-.2,2.4],[.01,2.53],[.22,2.86]],
  [[.04,2.25],[.24,2.36],[.48,2.31],[.6,2.5]]
 ]
 for(const [id,path] of shoots.entries()){
  const branch=cane(path.map(([u,y],i)=>wall(u,y,i?.08+.054*rand():.073)),.018,0x815729)
  const count=Math.floor(branch.getLength()/.087)
  for(let j=1;j<=count;j++){
   const t=j/count,p=branch.getPointAt(t)
   const n=new V(-Math.max(.01,-p.x),0,Math.max(.01,p.z)).normalize()
   const side=new V(n.z,0,-n.x),s=j%2?1:-1
   const q=p.clone().addScaledVector(n,.068+rand()*.152).addScaledVector(side,(rand()-.5)*.23)
   q.y+=s*(.04+rand()*.16)
   cane([p,q],.0037,0x899043,2)
   leaf(q,n,(.105+rand()*.106)*(1-.35*t*t),s*(.18+rand()*1.14))
   if(!spring&&j===Math.floor(.61*count)&&id%2===0){
    const stem=p.clone().addScaledVector(n,.32)
    cane([p,stem],.006,0x808532,3)
    bunch(stem)
   }
  }
 }
 const material=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84})
 stems.finish(material())
 const blades=material()
 // Leaves right in front of the camera dissolve instead of filling the picture.
 blades.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
   if(smoothstep(.9,2.1,vViewPosition.z)<=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;`)
 }
 leaves.finish(sway(blades,'leaves'))
 if(!spring)fruit.finish(material())
}
