// Fabric folds continue over the turned edge and into the dark lining.
import * as T from 'three'
const {sin,cos,PI}=Math
export function linenSack(parent,x,z,plume){
 const bag=new T.Group(),fill=new T.Group()
 parent.add(bag);bag.position.set(x,0,z);bag.add(fill)
 const rings=[[.16,0],[.225,.03],[.25,.12],[.254,.21],[.24,.31],[.218,.4],[.19,.46],[.194,.5],[.222,.49],[.23,.505],[.225,.55],[.211,.563],[.19,.56],[.174,.54],[.173,.48],[.166,.35],[.001,.3]]
 // The stitched seam and the cloth share the same wrinkles.
 function cloth(a,h,r){
  const fold=sin(9*a+5*h)+.45*sin(15*a-4*h)+.32*sin(22*a+16*h)
  const slack=sin(4*a+21*h)*sin(PI*h/.56)
  const radius=r+(.004+.014*h)*fold+.008*slack+.009*sin(2*a+.8)
  const y=h*(1+.035*sin(3*a)+.019*fold+.012*sin(6*a+1))
  return {radius,y,fold,slack}
 }
 const n=96,g=new T.PlaneGeometry(1,1,n,rings.length-1),p=g.attributes.position,colors=[],c=new T.Color()
 rings.forEach(([r,h],j)=>{
  for(let i=0;i<=n;i++){
   const a=2*PI*i/n,seam=Math.abs(sin(a-.46))<.035
   const {radius,y,fold,slack}=cloth(a,h,r),width=radius+(seam?.003:0)
   p.setXYZ(j*(n+1)+i,width*sin(a),y,width*cos(a))
   c.setHex(j>12?0x765034:j===8||j===9?0xa47748:j>=10?0xeac690:0xc89b66)
   c.multiplyScalar((seam?.55:1)*(1+.105*fold+.09*slack));colors.push(c.r,c.g,c.b)
  }
 })
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 // Uneven warp and weft in a small repeating linen swatch.
 const swatch=document.createElement('canvas');swatch.width=swatch.height=64
 const ctx=swatch.getContext('2d')
 ctx.fillStyle='#fff9eb';ctx.fillRect(0,0,64,64)
 for(let i=0;i<64;i+=4){
  ctx.fillStyle=i%12?'#775a3529':'#775a3545'
  ctx.fillRect(i,0,1.3,64);ctx.fillRect(0,i,64,1)
 }
 const weave=new T.CanvasTexture(swatch);weave.wrapS=weave.wrapT=T.RepeatWrapping
 weave.repeat.set(18,9)
 bag.add(new T.Mesh(g,new T.MeshStandardMaterial({map:weave,vertexColors:true,side:T.DoubleSide,roughness:1})))
 // Running stitches on the front seam follow the bulge of the cloth.
 const stitch=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xf7d8a1}),20)
 const pin=new T.Object3D()
 for(let i=0;i<20;i++){
  const h=.046+.022*i,a=.46+.01*sin(i*PI/2)
  const j=rings.findIndex(([,y])=>y>=h),[r0,h0]=rings[j-1],[r1,h1]=rings[j]
  const {radius,y}=cloth(a,h,T.MathUtils.lerp(r0,r1,(h-h0)/(h1-h0))),r=radius+.005
  pin.position.set(r*sin(a),y,r*cos(a));pin.scale.set(.0028,.006,.003)
  pin.rotation.z=-.42;pin.updateMatrix();stitch.setMatrixAt(i,pin.matrix)
 }
 bag.add(stitch)
 const down=new T.MeshStandardMaterial({color:0xfff6df,emissive:0x49382a,side:T.DoubleSide})
 const mound=new T.Mesh(new T.SphereGeometry(.162,18,10),down)
 mound.scale.y=.48;fill.add(mound)
 const tuft=new T.InstancedMesh(plume(.077),down,40),m=new T.Object3D()
 for(let i=0;i<40;i++){
  const r=.137*Math.sqrt(i/40)
  m.position.set(r*cos(i*2.4),.065-.28*r,r*sin(i*2.4))
  m.rotation.set(sin(i)*.9,i,cos(5*i));m.updateMatrix();tuft.setMatrixAt(i,m.matrix)
 }
 fill.add(tuft);fill.visible=false
 let amount=0,bounce=0
 return {
  set(f){if(f>amount)bounce=1;amount=f;fill.visible=f>0
   if(!f){bounce=0;bag.scale.setScalar(1);fill.position.y=.33}},
  update(dt){
   if(!amount)return
   bounce=Math.max(0,bounce-dt*2.8)
   const q=.055*bounce*sin(bounce*PI*2)
   bag.scale.set(1-q,1+q,1-q)
   fill.position.y=T.MathUtils.damp(fill.position.y,.34+.184*amount,9,dt)
  }
 }
}

// The spine, scalloped edges and barbs share one bent surface.
export function flightPlume(){
 const g=new T.PlaneGeometry(1,1,16,36),p=g.attributes.position,colors=[],c=new T.Color()
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)*2,t=p.getY(i)+.5,r=Math.abs(u),v=Math.max(0,(t-.15)/.85)
  const edge=Math.pow(Math.max(0,sin(v*PI)),.58)*(.265-.14*v)
  const notch=Math.pow(Math.max(0,sin(55*t+u*4)),10)*r*r
  p.setXYZ(i,.15*(.12*t*t+u*(.014+edge*(1-.35*notch))),.15*(t-.5+.11*r*edge),.016*(t*t-r*edge))
  c.setHex(!r||!v?0xad7949:r>.86?0xfffef5:u>0?0xfff5dc:0xf7deba)
  c.multiplyScalar(1-.29*Math.pow(cos(t*42-r*3),6));colors.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
}
