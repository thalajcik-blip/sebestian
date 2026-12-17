import * as T from 'three'

// Cross sections from the curved cutting edge through the eye to the poll.
// Each ring gives the height, heel, toe, half thickness and curvature.
const sections=[
 [0,-.099,.116,.0007,.016],
 [.004,-.097,.114,.002,.016],
 [.022,-.089,.099,.009,.013],
 [.027,-.087,.094,.010,.012],
 [.058,-.074,.061,.016,.006],
 [.088,-.062,.042,.024,.002],
 [.113,-.056,.045,.031,0],
 [.126,-.054,.058,.035,0],
 [.178,-.049,.057,.034,0],
 [.192,-.048,.053,.028,0],
 [.228,-.044,.045,.025,0],
 [.232,-.040,.041,.021,0]
]

function forgedHead(){
 const points=[],uv=[],geo=new T.BufferGeometry()
 const rows=sections.map(([y,left,right,r,bow])=>{
  const row=[]
  for(const s of [-1,1]){
   for(let j=0;j<=16;j++){
    const u=s===-1?j/16:1-j/16
    const a=2*u-1
    row.push([left+(right-left)*u,y+bow*a*a,s*r*(1-.12*a*a)])
   }
  }
  return row
 })
 const put=p=>{points.push(...p);uv.push(p[0]*4+.5,p[1]*4)}
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   for(const p of [a[j],b[j],a[k],a[k],b[j],b[k]])put(p)
  }
  geo.addGroup((i-1)*a.length*6,a.length*6,i===1?0:i===2?1:i===3||i===11?2:3)
 }
 const last=rows.at(-1)
 const start=points.length/3
 for(const i of [0,17,16,0,33,17])put(last[i])
 geo.addGroup(start,6,2)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 return geo
}

function ashHandle(){
 const geo=new T.CylinderGeometry(1,1,1,24,44).rotateZ(-Math.PI/2)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const t=p.getX(i)+.5
  const flare=Math.exp(-((t-.976)**2)/.002)
  const r=.021+.007*Math.exp(-t*9)+.008*flare
  const y=.151+.13*t-.014*Math.sin(2*Math.PI*t)-.018*flare
  p.setXYZ(i,t*1.09-.063,y+p.getY(i)*r*1.2,p.getZ(i)*r*.86)
 }
 geo.computeVertexNormals()
 return geo
}

export function axe(place,maps){
 const steel=(color,emissive,roughness)=>new T.MeshStandardMaterial({
  color,emissive,roughness,metalness:.28,bumpMap:maps[0],bumpScale:.0015
 })
 const head=place(forgedHead(),[
  steel(0xffffff,0xdfebf0,.18),steel(0xe4edf2,0x89969f,.28),
  steel(0x9ea5a8,0x475159,.39),steel(0x687078,0x242c32,.57)
 ],.576)
 const grain=maps[1].clone()
 grain.repeat.set(.26,.64)
 const shaft=new T.Mesh(ashHandle(),new T.MeshStandardMaterial({
  color:0xf4c286,map:grain,bumpMap:grain,bumpScale:.003,roughness:.7
 }))
 shaft.castShadow=shaft.receiveShadow=true
 head.add(shaft)
 head.rotation.set(0,1.2,.46,'YXZ')
 return head
}
