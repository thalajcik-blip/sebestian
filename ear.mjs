import * as T from 'three'
const V=T.Vector3,bell=u=>Math.exp(-u*u)

// A continuous pinna, from the ear bowl over the rim to the skull.
// Profile pairs are forward/up in millimetres, clockwise from the crown.
export function ear(side,put,skin,shadow,x0,y0,z0,scale=1){
 const mm=.001*scale
 const outline=new T.CatmullRomCurve3([
  [-5,37],[8,34],[16,23],[17,9],[15,-4],[17,-17],
  [15,-31],[6,-37],[-5,-34],[-14,-21],[-21,-6],[-24,12],[-19,29]
 ].map(([z,y])=>new V(0,y,z)),true)
 const count=26,pts=[],idx=[],shade=[]
 // Fraction of the outline and projection from the temple in mm.
 const rings=[[.18,5],[.34,6],[.49,11],[.61,12],[.72,8],[.8,11],
  [.87,17],[.94,17],[1,13],[.97,7],[.78,-1],[.5,-11]]
 pts.push(side*(x0+5*mm),y0-6*mm,z0+4*mm)
 shade.push(.85)
 for(const [i,[r,depth]] of rings.entries()){
  for(let j=0;j<count;j++){
   const p=outline.getPointAt(j/count)
   const z=4+(p.z-4)*r,y=-6+(p.y+6)*r
   const lobe=bell((y+30)/11),front=bell((z-15)/7)
   const tragus=bell((z-11)/5)*bell((y+7)/7)
   const fold=bell((r-.52)/.13)*bell((y-10)/13)
   const outer=i<9
   const relief=outer?T.MathUtils.lerp(depth,14,lobe)-front*5+tragus*13+fold*3:depth
   pts.push(side*(x0+mm*(relief-.22*z)),y0+mm*y,z0+mm*z)
   shade.push(outer?Math.max(0,(14-relief)/10)*(1-lobe):0)
   const k=1+i*count+j,next=1+i*count+(j+1)%count
   if(i===0)idx.push(0,k,next)
   else idx.push(k-count,k,next,k-count,next,next-count)
  }
 }
 const back=pts.length/3
 pts.push(side*(x0-16*mm),y0,z0)
 shade.push(0)
 for(let j=0;j<count;j++)idx.push(back,back-count+(j+1)%count,back-count+j)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setIndex(side===1?idx:idx.reverse())
 g.computeVertexNormals()
 put(g,skin)
 const tint=new T.Color(skin),warm=new T.Color(shadow)
 shade.forEach((v,i)=>g.attributes.color.setXYZ(i,...tint.set(skin).lerp(warm,.78*v)))
 return g.attributes.position.count
}
