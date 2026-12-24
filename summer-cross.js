// The oak cross of 1845: the timber, its ropes, the small processional cross
// and the plumb line that shows whether the men hold the cross upright.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {steering} from './summer-steering.js'
import {kit} from './spring-props.js'

const {sin,cos,PI,abs}=Math
export const armAt=2.45
// How far behind the timber the carpenter leaves the hem of his canvas.
export const heapAt=2.15
// The peg above the joint and the middle of the wreath that hangs on it.
const pegAt=armAt+.165

// Hewn oak with its origin at ground level. The post reaches .7 m below.
export function timber(material){
 const parts=[]
 function beam(w,h,d,x,y,z,seed){
  const g=new T.BoxGeometry(w,h,d,1,1,1),uv=g.attributes.uv,n=g.attributes.normal,long=h>d
  for(let i=0;i<uv.count;i++){
   // The grain runs along the longest side of every beam.
   const u=uv.getX(i),v=uv.getY(i),end=long?abs(n.getY(i))>.5:abs(n.getZ(i))>.5
   if(end)uv.setXY(i,.1+u*.05,v*.12)
   else uv.setXY(i,(long?v:abs(n.getY(i))>.5?v:u)*(long?h:d)*.55+seed,(long?u:abs(n.getY(i))>.5?u:v)*.17+seed*.7)
  }
  const color=new Float32Array(uv.count*3)
  for(let i=0;i<uv.count;i++){const k=1.55+.12*sin(i*2.1+seed*9);color.set([k,k*1.02,k*.98],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3))
  parts.push(g.toNonIndexed().translate(x,y,z))
 }
 beam(.17,3.95,.18,0,1.275,0,.13)
 beam(.15,.17,1.72,-.02,armAt,0,.61)
 // Four pegs through the joint.
 for(const [y,z] of [[.045,.045],[-.045,-.045],[.045,-.045],[-.045,.045]])beam(.03,.022,.022,-.098,armAt+y,z,.4)
 const mesh=new T.Mesh(mergeGeometries(parts),material)
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}

export function oakCross(scene,material){
 const root=new T.Group(),rails=kit()
 root.add(timber(material));scene.add(root)
 // Two logs keep the timber off the grass behind the barn.
 for(const x of [2.75,4.3]){
  rails.stick(0x7d6245,[x,.12,18.7],[x+.05,.12,19.95],.12,.11)
  for(const z of [18.69,19.96])rails.piece(new T.CylinderGeometry(.1,.1,.02,12),0xc4a06d,x+(z>19?.05:0),.12,z,PI/2)
 }
 const logs=rails.build(scene)
 // The peg the wreath hangs on, and the ropes wound around the post.
 const peg=kit();peg.stick(0x8a6038,[-.08,pegAt,0],[-.185,pegAt+.025,0],.011,.01)
 peg.build(root)
 const coil=kit()
 for(let i=0;i<4;i++){
  const y=armAt-.17-.027*i,x=.098,z=.103
  for(const [a,b] of [[[-x,-z],[x,-z]],[[x,-z],[x,z]],[[x,z],[-x,z]],[[-x,z],[-x,-z]]])coil.stick(0xbda571,[a[0],y,a[1]],[b[0],y+.007,b[1]],.0135)
 }
 const wound=coil.build(root);wound.visible=false
 const ropes=[hemp(scene),hemp(scene)],from=new T.Vector3()
 return {root,logs,
  lie(x,y,z){
   scene.add(root)
   root.position.set(x,y,z);root.rotation.set(0,0,-PI/2)
  },
  // Carried by three men: the heights of its foot and of its arm.
  carry(x,foot,arm,z){
   scene.add(root)
   root.position.set(x,foot+(arm-foot)*.7/(armAt+.7),z);root.rotation.set(0,0,Math.atan2(arm-foot,armAt+.7)-PI/2)
  },
  // On top of the ladder sides, foot over the tail of the wagon.
  ride(wagon){
   wagon.add(root)
   root.position.set(1.5,1.5,0);root.rotation.set(0,0,PI/2)
  },
  // fall tips the head towards the road, side leans the arms.
  stand([x,z],fall=0,side=0){
   scene.add(root)
   root.position.set(x,0,z);root.rotation.set(side,0,fall)
  },
  // Where the rope of one side leaves the post, in the world.
  knot(s,out){root.updateWorldMatrix(true,false);return root.localToWorld(out.set(-.1,armAt-.2,s*.1))},
  // The points each rope runs through, from the hands of the first man on.
  tie(lines){
   wound.visible=!!lines
   ropes.forEach((rope,i)=>rope.run(lines&&[this.knot(i?1:-1,from),...lines[i]]))
  }
 }
}

// A rope through any points: a thin tube whose rings stay in one buffer.
function hemp(scene){
 const most=40,sides=6,g=new T.PlaneGeometry(1,1,sides,most-1),p=g.attributes.position,n=g.attributes.normal
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xbda571,roughness:1}))
 mesh.castShadow=true;mesh.visible=mesh.frustumCulled=false;scene.add(mesh)
 const t=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),up=new T.Vector3(0,1,0)
 return {mesh,run(points){
  mesh.visible=!!points
  if(!points)return
  for(let j=0;j<most;j++){
   const k=Math.min(j,points.length-1),c=points[k]
   t.subVectors(points[Math.min(k+1,points.length-1)],points[Math.max(k-1,0)]).normalize()
   a.crossVectors(up,t).normalize();b.crossVectors(t,a)
   for(let i=0;i<=sides;i++){
    const f=2*PI*i/sides,x=cos(f),y=-sin(f),q=j*(sides+1)+i
    n.setXYZ(q,a.x*x+b.x*y,a.y*x+b.y*y,a.z*x+b.z*y)
    p.setXYZ(q,c.x+.013*n.getX(q),c.y+.013*n.getY(q),c.z+.013*n.getZ(q))
   }
  }
  p.needsUpdate=n.needsUpdate=true
 }}
}

// The ladder leans on the arm of the standing cross from the road, beside the
// post. at(d) is the point of its middle line d metres up along the sides.
export const rung=i=>.3+.33*i
export function leaning(scene,[px,pz]){
 const slope=.225,z=pz-.53,foot=px-.125-(armAt+.085)*Math.tan(slope)
 const k=kit()
 for(const s of [-1,1])k.box(0x9a744b,0,1.42,s*.235,.055,2.84,.06)
 for(let i=0;i<8;i++)k.stick(0xb58c5c,[0,rung(i),-.26],[0,rung(i),.26],.021)
 const mesh=k.build(scene,foot,0,z)
 mesh.rotation.z=-slope;mesh.visible=false
 return {mesh,z,at:(d,side=0)=>new T.Vector3(foot+d*sin(slope),d*cos(slope),z+side*.235)}
}

// The cross Šebestián once carried from one wayside cross to the next.
export function processionCross(scene){
 const k=kit(),pole=0x7a5532,wood=0x99683b,gold=0xd2a54b
 k.stick(pole,[0,0,0],[0,1.62,0],.017,.014)
 k.ball(gold,0,1.62,0,.03,.03,.03)
 k.box(wood,0,1.87,0,.036,.46,.024)
 k.box(wood,0,1.95,0,.29,.036,.024)
 for(const [x,y] of [[-.15,1.95],[.15,1.95],[0,2.1]])k.ball(gold,x,y,0,.024,.024,.018)
 k.ball(gold,0,1.95,.012,.032,.032,.012)
 // A ribbon tied under the cross.
 for(const s of [-1,1]){
  k.ball(0xa8322b,s*.035,1.6,.02,.034,.018,.011,0,0,s*.4)
  k.stick(0xa8322b,[s*.01,1.59,.02],[s*.05,1.36,.035],.009,.013)
 }
 return k.build(scene)
}

// The bob hangs from the arm. Inside the green field |lean| stays below 1.
export function plumbLine(touch){
 const wedge=(a,b,r,q)=>{
  const p=(t,r)=>[(120+r*sin(t)).toFixed(1),(8+r*cos(t)).toFixed(1)].join(' ')
  return `M${p(a,q)}L${p(a,r)}A${r} ${r} 0 0 0 ${p(b,r)}L${p(b,q)}A${q} ${q} 0 0 1 ${p(a,q)}Z`
 }
 const edge=.36,far=.62
 const {ui,show,...hands}=steering(touch,'plumb','Olovnice',['Přitáhnout doleva','Přitáhnout doprava'],`<svg viewBox="0 0 240 128" aria-hidden="true"><path class="out" d="${wedge(-far,-edge,112,74)}${wedge(edge,far,112,74)}"/><path class="in" d="${wedge(-edge,edge,112,74)}"/>
 <path class="mark" d="M120 82V122"/><g><path d="M120 8V84"/><path class="bob" d="M113 84H127L126 96L120 110L114 96Z"/></g><circle cx="120" cy="8" r="4"/></svg>
 <p>Jáma <i><b></b></i></p>`)
 const bob=ui.querySelector('g'),bar=ui.querySelector('b')
 return {
  show,get pull(){return hands.pull()},
  draw(lean,progress,caught){
   // On the screen the bob swings to the side the cross leans to.
   bob.setAttribute('transform',`rotate(${(-lean*edge*180/PI).toFixed(2)} 120 8)`)
   bar.style.width=100*progress+'%'
   ui.classList.toggle('caught',caught)
  }
 }
}

// The canvas the carpenter spreads over the finished cross. pull(0) covers all
// of it, pull(1) leaves the cloth in a heap by the foot. held is the point where
// the carpenter has its hem in his hands.
export function cover(scene,[left,,middle]){
 const across=72,along=30,g=new T.PlaneGeometry(1,1,across,along),p=g.attributes.position,uv=g.attributes.uv
 const cloth=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb9aa8b,roughness:1,side:T.DoubleSide}))
 cloth.castShadow=cloth.receiveShadow=true
 scene.add(cloth)
 const near=(v,a,b)=>Math.max(a-v,0,v-b)
 // Height over the timber and over the two logs below it.
 function drape(x,z){
  const side=abs(z-middle)
  const beam=Math.min(Math.hypot(side,near(x,left-.7,left+3.25)),Math.hypot(near(side,0,.86),x-left-armAt))
  const log=Math.min(...[2.77,4.33].map(l=>Math.hypot(x-l,near(side,0,.62))))
  const fall=(d,flat,width)=>Math.exp(-((Math.max(0,d-flat)/width)**2))
  return Math.max(.05+.41*fall(beam,.1,.2),.05+.22*fall(log,.12,.16))
 }
 return {
  cloth,
  pull(f,held){
   for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i)*2-1
    // The hem by the head comes last, the rest gathers in front of it.
    const gather=Math.min(1,Math.max(0,f*1.25-.25*u)),edge=1-.42*gather
    const x=(left-.95)*(1-gather)+(left-heapAt)*gather+u*(4.45*(1-gather)+.5*gather)+.03*sin(v*7+u*3)
    const z=middle+v*edge*(1.02+.035*sin(u*23))
    const fold=(.5+.5*sin(u*46+v*2.2))*(.02+.17*gather*(1-v*v*.8))+.012*sin(u*31+v*9)
    const y=drape(x,z)*(1-gather*(x<left-.72?.75:0))+fold
    const h=held?(1-T.MathUtils.smoothstep(u,0,.13+.5*gather))*Math.exp(-(((z-held.z)/.42)**2)):0
    p.setXYZ(i,h?x+(held.x-x)*h:x,h?y+(held.y-y)*h:y,h?z+(held.z-z)*.35*h:z)
   }
   p.needsUpdate=true
   g.computeVertexNormals();g.computeBoundingSphere()
  }
 }
}
