import {bell} from './bell.js?journey'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cx,cz} from './chapel.mjs'

// A picture above the altar asks for a smaller cross on it.
export function belfry(add,maps,audio,picture=false){
 const clay=new T.MeshStandardMaterial({map:maps[3],bumpMap:maps[3],bumpScale:.065,side:T.DoubleSide})
 const ivory=new T.MeshStandardMaterial({map:maps[0],color:0xfff6df})
 const metal=(color,metalness=.35)=>new T.MeshStandardMaterial({color,metalness,roughness:.48})
 const bronze=metal(0x714931),gold=metal(0xe4ae54),iron=metal(0x403832),wax=metal(0xffefd0,0),ridge=metal(0xab5732,0)
 const groups=new Map()
 function piece(mat,g,x,y,z){
  if(!groups.has(mat))groups.set(mat,[])
  groups.get(mat).push((g.index?g.toNonIndexed():g).translate(x,y,z))
 }
 const rod=(m,x,y,z,r,h)=>piece(m,new T.CylinderGeometry(r,r,h,16),x,y,z)
 const ball=(m,x,y,z,r)=>piece(m,new T.SphereGeometry(r,20,14),x,y,z)
 function cross(m,y,z,h){
  piece(m,new T.BoxGeometry(h*.064,h,h*.06),0,y,z)
  piece(m,new T.BoxGeometry(h*.61,h*.064,h*.06),0,y+h*.17,z)
 }
 function roof(y,a,b,h){
  const length=Math.hypot(a-b,h),scale=1.85
  for(let i=0;i<4;i++){
   const angle=i*Math.PI/2
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([-a,0,a,a,0,a,b,h,b,-b,h,b],3))
   g.setAttribute('uv',new T.Float32BufferAttribute([-a,0,a,0,b,length,-b,length].map(v=>v/scale),2))
   g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
   piece(clay,g.rotateY(angle),0,y,0)
   const axis=new T.Vector3(b-a,h,b-a),n=Math.ceil(axis.length()/.225)
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize())
   for(let j=0;j<n;j++){
    const f=(j+.5)/n,u=a+(b-a)*f
    piece(ridge,new T.CylinderGeometry(.062,.079,axis.length()/n+.012,10).applyQuaternion(q).translate(u,h*f,u).rotateY(angle),0,y,0)
   }
  }
 }
 roof(5.015,2.32,1.235,.775)
 roof(9.375,1.48,.018,1.91)
 rod(iron,0,11.35,0,.035,.28)
 ball(gold,0,11.46,0,.093)
 cross(iron,11.87,0,.85)
 // The curved soffits extend through the full depth of each pier.
 const arch=new T.Shape()
 arch.moveTo(-.49,0);arch.absarc(0,0,.49,Math.PI,0,true)
 arch.lineTo(.49,.57);arch.lineTo(-.49,.57);arch.closePath()
 for(let i=0;i<4;i++){
  const g=new T.ExtrudeGeometry(arch,{depth:.32,bevelEnabled:false,curveSegments:18})
  piece(ivory,g.translate(0,0,.94).rotateY(i*Math.PI/2),0,8.38,0)
 }
 const profile=[[.37,.01],[.4,0],[.408,.036],[.36,.073],[.345,.1],[.35,.116],[.326,.13],[.284,.23],[.25,.4],[.245,.49],[.26,.5],[.26,.52],[.24,.535],[.23,.57],[.19,.608],[0,.64]]
 // Arched shrine and small ivory relief above the portal.
 const niche=new T.Shape()
 niche.moveTo(-.25,0);niche.lineTo(-.25,.56);niche.absarc(0,.56,.25,Math.PI,0,true)
 niche.lineTo(.25,0);niche.closePath()
 piece(iron,new T.ExtrudeGeometry(niche,{depth:.052,bevelEnabled:false}),0,3.04,2)
 piece(bronze,new T.TorusGeometry(.267,.041,10,32,Math.PI),0,3.6,2.066)
 for(const s of [-1,1])rod(bronze,.264*s,3.32,2.064,.026,.57)
 piece(bronze,new T.BoxGeometry(.61,.052,.18),0,3.04,2.07)
 cross(bronze,3.98,2.06,.22)
 piece(gold,new T.TorusGeometry(.101,.012,8,32),0,3.6,2.074)
 ball(wax,0,3.585,2.11,.07)
 piece(wax,new T.CylinderGeometry(.056,.123,.435,18),0,3.306,2.11)
 for(const s of [-1,1]){
  piece(wax,new T.CylinderGeometry(.036,.024,.18,12).rotateZ(-s*.36),s*.052,3.43,2.155)
  piece(wax,new T.CylinderGeometry(.018,.034,.3,12).rotateZ(-s*.18),s*.068,3.255,2.17)
 }
 if(picture)cross(bronze,1.27,-1.42,.42)
 else cross(bronze,2.13,-1.59,1.39)
 for(const s of [-1,1]){
  rod(gold,s*.56,1.09,-1.2,.087,.06)
  rod(gold,s*.56,1.21,-1.2,.037,.22)
  rod(gold,s*.56,1.32,-1.2,.074,.04)
  rod(wax,s*.56,1.46,-1.2,.04,.26)
 }
 for(const [mat,parts] of groups)add(mergeGeometries(parts).rotateY(Math.PI/2),mat,cx,0,cz)
 return bell(add,profile,bronze,iron,audio)
}
