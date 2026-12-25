import * as T from 'three'
const {sin,cos,PI}=Math

// Five cupped petals around a warm centre. Each cluster follows a twig tip.
function blossom(){
 const points=[],colors=[]
 function face(a,b,c,hex){
  points.push(...a,...b,...c)
  const tint=new T.Color(hex)
  colors.push(...tint,...tint,...tint)
 }
 const point=(a,r,h)=>[r*cos(a),h,r*sin(a)]
 for(let i=0;i<5;i++){
  const a=i*2*PI/5
  const l=point(a-.48,.67,.15),r=point(a+.48,.67,.15),tip=point(a,1,.28)
  face([0,0,0],l,r,0xffd0db)
  face(l,tip,r,0xfffaf2)
  face([0,.18,0],point(a,.27,.12),point(a+2*PI/5,.27,.12),0xffb433)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
export function springLife(scene,crowns,submit){
 const flower=blossom(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const starts=[]
 let seed=1844,clock=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(const {geometry,x,z} of crowns){
  const p=geometry.attributes.position
  // Ten five-vertex leaves per near twig; pick a point near the outer end.
  for(let i=40;i<p.count;i+=50){
   if(rand()<.06)continue
   const base=new T.Vector3().fromBufferAttribute(p,i)
   base.x+=x;base.z+=z
   starts.push(base)
   for(let j=0;j<8;j++){
    const a=2.4*j,r=.046+.036*rand()
    submit('blossom',flower,mat,base.x+.093*cos(a),base.y+.05*sin(2*a),base.z+.093*sin(a),
     r,r,r,j%3?0xfff6ef:0xffcedf,rand()*PI,a,rand()*PI)
   }
  }
 }
 // Fallen petals lie in the grass, thickest under the crown.
 const fallen=new T.CircleGeometry(1,6).rotateX(-PI/2)
 fallen.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(24).fill(1),3))
 for(const {x,z} of crowns)for(let i=0;i<420;i++){
  const a=rand()*2*PI,r=.4+3.1*Math.sqrt(rand())*(.55+.45*rand()),s=.024+.018*rand()
  submit('petal',fallen,mat,x+r*cos(a),.016+(i%3?0:.05+.1*rand()),z+r*sin(a),s,s,s*.66,i%3?0xfff3ea:0xffc4d3,.35*sin(i),rand()*PI,.35*cos(i))
 }
 const petals=new T.InstancedMesh(new T.CircleGeometry(.019,6),
  new T.MeshBasicMaterial({side:T.DoubleSide}),120)
 const tmp=new T.Object3D()
 petals.frustumCulled=false
 scene.add(petals)
 const drops=Array.from({length:petals.count},(_,i)=>{
  petals.setColorAt(i,new T.Color(i%3?0xfff7ec:0xffc2d5))
  return {base:starts[Math.floor(rand()*starts.length)],phase:rand(),speed:.46+.38*rand()}
 })
 const birds=swallows(scene)
 return dt=>{
  clock+=dt
  drops.forEach(({base,phase,speed},i)=>{
   const u=(phase+clock*speed/base.y)%1,t=clock+i
   tmp.position.set(base.x+1.2*u+.25*sin(2*t),base.y*(1-u),base.z+.37*cos(t))
   tmp.rotation.set(t*3,t*2,t)
   tmp.scale.setScalar(Math.min(1,u*12,(1-u)*9))
   tmp.scale.x*=.63
   tmp.updateMatrix()
   petals.setMatrixAt(i,tmp.matrix)
  })
  petals.instanceMatrix.needsUpdate=true
  birds(clock)
 }
}

// Forked tails and swept, hinged wings above the lane.
export function swallows(scene){
 const mat=new T.MeshBasicMaterial({color:0x263346,side:T.DoubleSide})
 function shape(points){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  return g
 }
 const body=shape([0,0,.115,-.04,0,-.045,.04,0,-.045,
  -.04,0,-.04,.02,0,-.04,-.055,0,-.15,.04,0,-.04,-.02,0,-.04,.055,0,-.15])
 const wing=shape([0,0,.07,.12,0,.04,0,0,-.04,0,0,-.04,.12,0,.04,.235,0,-.085])
 const flock=Array.from({length:6},()=>{
  const bird=new T.Mesh(body,mat)
  for(const s of [-1,1]){
   const w=new T.Mesh(wing,mat)
   w.scale.x=s
   bird.add(w)
  }
  scene.add(bird)
  return bird
 })
 return time=>flock.forEach((bird,i)=>{
  const t=time*.71+i*.27+Math.floor(i/3)*PI
  const x=5+i*.4,z=11+i*.5
  bird.position.set(x*sin(t),6.6+.38*i+1.2*sin(2*t+i),z*cos(t)-2)
  bird.rotation.set(-.15*cos(2*t+i),Math.atan2(x*cos(t),-z*sin(t)),.45*sin(t),'YXZ')
  const flap=.13+.68*sin(time*32+i)*T.MathUtils.smoothstep(sin(time*2+i),-.55,.1)
  bird.children[0].rotation.z=-flap
  bird.children[1].rotation.z=flap
 })
}
