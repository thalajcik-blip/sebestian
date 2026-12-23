// The oak cross of 1845: the timber, its ropes, the small processional cross
// and the plumb line that shows whether the men hold the cross upright.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {steering} from './summer-steering.js'
import {kit} from './spring-props.js'

const {sin,cos,PI,abs}=Math
export const armAt=2.45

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
 const root=new T.Group(),rails=kit(),lean=new T.Vector3()
 root.add(timber(material));scene.add(root)
 // Two logs keep the timber off the grass behind the barn.
 for(const x of [2.75,4.3]){
  rails.stick(0x7d6245,[x,.12,18.7],[x+.05,.12,19.95],.12,.11)
  for(const z of [18.69,19.96])rails.piece(new T.CylinderGeometry(.1,.1,.02,12),0xc4a06d,x+(z>19?.05:0),.12,z,PI/2)
 }
 const logs=rails.build(scene)
 const line=new T.CylinderGeometry(.013,.013,1,6),hemp=new T.MeshStandardMaterial({color:0xbda571,roughness:1})
 // Each rope runs from the arm to the first man's hands and on to the last.
 const ropes=[-1,1].map(s=>[s,[0,1].map(()=>{const rope=new T.Mesh(line,hemp);rope.castShadow=true;rope.visible=false;scene.add(rope);return rope})])
 const up=new T.Vector3(0,1,0),end=new T.Vector3()
 return {root,logs,
  lie(x,y,z){
   scene.add(root)
   root.position.set(x,y,z);root.rotation.set(0,0,-PI/2)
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
  // Ropes from the joint to the last man on each side.
  tie(hands){
   for(const [s,pair] of ropes){
    const ends=hands?.[s<0?0:1]
    root.updateMatrixWorld()
    root.localToWorld(lean.set(-.1,armAt-.2,s*.1))
    pair.forEach((rope,i)=>{
     rope.visible=!!ends
     if(!ends)return
     end.set(...ends[i])
     rope.position.lerpVectors(lean,end,.5)
     rope.scale.y=lean.distanceTo(end)
     rope.quaternion.setFromUnitVectors(up,end.sub(lean).normalize())
     lean.set(...ends[i])
    })
   }
  }
 }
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
