import * as T from 'three'

// The class is seen from the aisle. Batch repeated shapes across all desks.
export function pupils(room,desk){
 const sphere=new T.SphereGeometry(1,16,12)
 const cube=new T.BoxGeometry()
 const vest=new T.LatheGeometry([[.13,0],[.157,.034],[.14,.11],[.155,.24],[.15,.297],[.118,.33],[.062,.353],[0,.356]].map(p=>new T.Vector2(...p)),24)
 const batches=new Map(),part=new T.Object3D(),pose=new T.Group()
 function shape(geometry,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  part.position.set(x,y,z);part.scale.set(w,h,d)
  part.rotation.set(rx,ry,rz)
  part.updateMatrix()
  if(!batches.has(geometry))batches.set(geometry,[])
  batches.get(geometry).push([part.matrix.clone().premultiply(pose.matrix),color])
 }
 const hairColors=[0x653d21,0xb07c45,0x493024,0x86512b,0x412b20,0xc09760,0x794229]
 const waistcoats=[0x663b33,0x3c5143,0x4c3a2f,0x344455,0x795335,0x584e39,0x583442]
 const skin=0xe1ac85,linen=0xefe1c3
 for(let row=0;row<3;row++)for(const side of [-1,1]){
  const cx=side*1.34,z=1.05+row*.94
  // The legs stand at the very ends, clear of the grown-ups who sit here at night.
  desk(cx,z,2.1,.355,.32,.045)
  desk(cx,z-.43,2.1,.625,.36,.045)
  for(let seat=-1;seat<=1;seat++){
   const i=row*6+(side>0?3:0)+seat+1
   // Two places at the back belong to Kačenka and Jeník.
   if(i===13||i===14)continue
   const x=cx+seat*.61,hair=hairColors[(5*i+row)%7],cloth=waistcoats[i%7]
   const height=.96+.056*Math.sin(i*7.7)+row*.024
   pose.position.set(x,.385,z)
   pose.rotation.y=.055*x+.067*Math.sin(i*4)
   pose.scale.set(1,height,1)
   pose.updateMatrix()
   shape(vest,cloth,0,.056,0,1,1,.77,-.085)
   shape(sphere,linen,0,.397,-.027,.105,.032,.085)
   shape(sphere,skin,0,.43,-.03,.057,.068,.058)
   const tilt=.02*Math.sin(i*3),headZ=-.05-.026*Math.cos(i*5)
   shape(sphere,skin,tilt,.526,headZ,.095,.118,.105)
   shape(sphere,hair,tilt,.552,headZ+.018,.107,.116,.116)
   for(const s of [-1,1]){
    shape(sphere,skin,tilt+s*.093,.51,headZ,.014,.026,.021)
    shape(sphere,linen,s*.164,.261,-.094,.06,.065,.148,.49,0,s*.14)
    shape(sphere,linen,s*.145,.231,-.266,.048,.045,.112,.29,s*.32)
    shape(sphere,skin,s*.099,.286,-.365,.04,.027,.059)
    shape(sphere,0x443630,s*.079,.058,-.125,.074,.061,.185)
    shape(sphere,0x493b32,s*.079,-.102,-.255,.054,.178,.052)
    shape(sphere,0x38271c,s*.079,-.295,-.281,.052,.045,.09)
   }
   if(i%5===1||i%5===3||i%5===4){
    for(const s of [-1,1]){
     for(let j=0;j<8;j++){
      const r=.036-.002*j
      shape(sphere,hair,tilt+s*(.063+.008*Math.sin(j*3.5)),.503-j*.029,.048+.048*Math.min(1,j/4),r,r*1.38,r)
     }
     shape(sphere,i%2?0xa73d30:0x355673,tilt+s*.064,.326,.098,.032,.012,.026)
    }
   }else{
    for(let j=-3;j<=3;j++)shape(sphere,hair,tilt+.024*j,.493+.008*Math.cos(i+j),headZ+.094-.004*j*j,.024,.044,.023)
   }
   pose.position.set(x,.656,z-.43);pose.scale.setScalar(1)
   pose.rotation.y=.12*Math.sin(i);pose.updateMatrix()
   shape(cube,0x97633e,0,.003,0,.303,.014,.208)
   shape(cube,i%3?0x393e39:0xf1dfb8,0,.012,0,.28,.006,.185)
   shape(cube,0xfdf1d9,.08,.019,-.05,.072,.009,.009,0,.25)
  }
 }
 const material=new T.MeshStandardMaterial({roughness:.9})
 for(const [geometry,instances] of batches){
  const mesh=new T.InstancedMesh(geometry,material,instances.length)
  instances.forEach(([matrix,color],i)=>{
   mesh.setMatrixAt(i,matrix)
   mesh.setColorAt(i,new T.Color(color))
  })
  room.add(mesh)
 }
}
