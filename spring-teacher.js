import * as T from 'three'

const {sin,cos,PI}=Math
const V=T.Vector3
// A hussar moustache and round wire spectacles, in head coordinates.
// The mouth lies at y .062, the eyes at y .135 and the face looks along +z.
export function groom(root){
 const face=root.getObjectByName('head'),head=face.parent
 // Shaving reveals the bright lips of the shared face. Mute their tint.
 const {position:p,color:c}=face.geometry.attributes
 for(let i=face.userData.skinVertices;i<p.count;i++){
  const y=p.getY(i)
  if(y>1.58&&y<1.63&&Math.abs(p.getX(i))<.036&&c.getX(i)>c.getY(i)*2)c.setXYZ(i,.47,.21,.15)
 }
 const hair=color=>new T.MeshStandardMaterial({color,roughness:.88})
 // Thin a tube along its path: full under the nose, a point at the tip.
 function lock(points,radius,width,material){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p))),n=44,sides=10
  const g=new T.TubeGeometry(path,n,1,sides),p=g.attributes.position,c=new V(),v=new V()
  for(let i=0;i<=n;i++){
   path.getPointAt(i/n,c)
   const r=radius*width(i/n)
   for(let j=0;j<=sides;j++){
    const k=i*(sides+1)+j
    v.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c)
    p.setXYZ(k,v.x,v.y,v.z)
   }
  }
  g.computeVertexNormals()
  head.add(new T.Mesh(g,material))
 }
 const tones=[0x4d443c,0x625749,0x3f3730].map(hair)
 const body=t=>(.62+.5*sin(PI*Math.min(1,t*1.55)))*(1-t)**.72+.05
 for(const s of [-1,1]){
  const sweep=(y,z,spread=0)=>[[s*.001,.083+y,.133+z],[s*.018,.079+y,.134+z],[s*.036,.069+y+spread,.124+z],
   [s*.055,.066+y*.6+spread,.106+z],[s*.07,.076+spread,.092+z*.5],[s*.077,.092,.085],[s*.071,.103,.087],[s*.063,.099,.093]]
  lock(sweep(0,0),.0098,body,tones[0])
  // Separate combed strands lie over the full body of the moustache.
  for(let i=0;i<9;i++){
   const a=PI*(i/8-.42)
   lock(sweep(.0074*sin(a),.0074*cos(a),.0012*sin(i*4)),.0031,t=>(1-t)**.5*.95+.05,tones[(i+(s>0))%3])
  }
 }
 const steel=new T.MeshStandardMaterial({color:0x6d665c,metalness:.75,roughness:.32})
 const glass=new T.MeshStandardMaterial({color:0xdfeaf0,transparent:true,opacity:.13,roughness:.06,depthWrite:false})
 const wire=(points,r=.0014)=>head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),20,r,6),steel))
 for(const s of [-1,1]){
  const lens=new T.Group()
  lens.position.set(s*.036,.133,.127)
  lens.rotation.y=s*.16
  head.add(lens)
  lens.add(new T.Mesh(new T.TorusGeometry(.0225,.0017,8,40),steel),new T.Mesh(new T.CircleGeometry(.0222,32),glass))
  wire([[s*.0575,.136,.123],[s*.078,.138,.095],[s*.089,.138,.045],[s*.092,.133,.004],[s*.09,.112,-.008]])
 }
 wire([[-.0142,.137,.13],[-.006,.143,.136],[.006,.143,.136],[.0142,.137,.13]],.0017)
}
