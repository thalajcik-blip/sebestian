// The shawl of Verunka lies on her arms. The knitted shape of borkov-verunka.js is
// how it hangs with empty sleeves. Here it is pushed out by whatever is under it
// and stretches over the gap like cloth, so no sleeve ever comes through.
import * as T from 'three'

const {min,max,sqrt,abs}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
// The upper sleeve as balls along its middle, [height, sideways, forward, radius]
// in the pose the child is built in, and the forearm as balls along its own axis.
const sleeve=[[95,13,0,4.9],[92.5,14,0,6.5],[89.5,15,.1,7.3],[86.5,15.9,.2,7.6],[83.5,16.4,.6,7.4],[80.5,16.8,1.1,7.1],[77.5,17,1.7,6.2],[75,17,2,5.4]]
const forearm=[[0,5.4],[3.5,5.8],[7,5.7],[10.5,5.4],[14,5],[17.5,4.2],[21,3.8]]
// Twice as many balls lie closer together, so the shoulder has no waves.
const denser=list=>list.flatMap((a,i)=>i?[a.map((v,k)=>(v+list[i-1][k])/2),a]:[a]),upperArm=denser(sleeve),lowerArm=denser(forearm)
// The bodice and the frill at its neck: height, half width, half depth, middle.
const breast=[[66,14.9,12.1,0],[71,13.2,10.6,0],[83,14.9,11.6,0],[93,15.2,11,0],[96,12.6,10.4,.3],[98,10.6,9.9,.6],[99.3,9.2,8.7,.7],[100.6,6.9,6.7,.7]]
const rows=18,air=.55

export function draped(bust,{shawl,ends}){
 const arms=bust.children.filter(o=>o.isGroup&&o.position.y===94).map(shoulder=>({shoulder,elbow:shoulder.children.find(o=>o.isGroup),s:Math.sign(shoulder.position.x)}))
 // sheet() gives it fewer columns on the lower levels of detail.
 const wide=shawl.attributes.position.count/(rows+1),cols=wide-1
 const p=shawl.attributes.position,rest=p.array.slice(),count=p.count,out=new Float32Array(3*count),raw=new Float32Array(count),push=new Float32Array(count),next=new Float32Array(count),free=new Float32Array(count),worn=new Float32Array(count)
 // Outward without the folds: the slope of a smooth cape over the same body.
 {
  const n=shawl.attributes.normal,a=new V()
  for(let i=0;i<count;i++){
   a.set(0,0,0);const j=i/wide|0,c=i%wide
   for(let q=-3;q<=3;q++)for(let r=-1;r<=1;r++){const k=min(rows,max(0,j+r))*wide+((c+q)%cols+cols)%cols;a.x+=n.getX(k);a.y+=n.getY(k);a.z+=n.getZ(k)}
   // It looks away from the body whichever way the sheet was wound.
   if(a.x*rest[3*i]+a.z*rest[3*i+2]+a.y*6<0)a.negate()
   a.y=max(a.y,-.05*a.length());a.normalize().toArray(out,3*i);free[i]=smoothstep(j/rows,.02,.2)
   // What the body alone needs never changes.
   for(let f=0;f<6;f+=.15){
    const x=rest[3*i]+a.x*f,y=rest[3*i+1]+a.y*f,z=rest[3*i+2]+a.z*f;let q=1;while(q<breast.length&&breast[q][0]<y)q++
    if(q===breast.length||y<breast[0][0])break
    const l=breast[q-1],h=breast[q],m=(y-l[0])/(h[0]-l[0]);if((x/lerp(l[1],h[1],m))**2+((z-lerp(l[3],h[3],m))/lerp(l[2],h[2],m))**2>=1)break
    worn[i]=f+.15
   }
  }
 }
 const tails=ends.map(g=>({p:g.attributes.position,rest:g.attributes.position.array.slice(),g}))
 const balls=[],before=new Float32Array(16),v=new V(),spin=new T.Quaternion()
 let known=false
 return ()=>{
  let moved=!known;known=true
  arms.forEach((a,i)=>[...a.shoulder.quaternion.toArray(),...a.elbow.quaternion.toArray()].forEach((x,k)=>{if(abs(x-before[8*i+k])>4e-4)moved=true}))
  if(!moved)return
  balls.length=0
  arms.forEach(({shoulder,elbow,s},i)=>{
   shoulder.quaternion.toArray(before,8*i);elbow.quaternion.toArray(before,8*i+4)
   for(const [y,x,z,r] of upperArm){v.set(s*x,y,z).sub(shoulder.position).applyQuaternion(shoulder.quaternion).add(shoulder.position);balls.push([v.x,v.y,v.z,r+air,s,0])}
   spin.copy(shoulder.quaternion).multiply(elbow.quaternion)
   const at=elbow.position.clone().applyQuaternion(shoulder.quaternion).add(shoulder.position)
   for(const [y,r] of lowerArm){v.set(0,y,0).applyQuaternion(spin).add(at);balls.push([v.x,v.y,v.z,r+air,s,y])}
  })
  for(let i=0;i<count;i++){
   const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2],nx=out[3*i],ny=out[3*i+1],nz=out[3*i+2];let far=0
   for(const b of balls){
    if(b[4]*x<-3)continue
    const dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,along=dx*nx+dy*ny+dz*nz,off=dx*dx+dy*dy+dz*dz-along*along,rr=b[3]*b[3]
    // A forearm in front of the cloth has come out from under its hem.
    if(off>=rr)continue
    far=max(far,(along+sqrt(rr-off))*(b[5]>5?1-smoothstep(along,1,5):1))
   }
   raw[i]=push[i]=max(worn[i],min(17,far)*free[i])
  }
  // Between the arm and the body the wool hangs in a slope.
  for(let n=0;n<14;n++){
   for(let j=0;j<=rows;j++)for(let c=0;c<cols;c++){
    const k=j*wide+c,l=j*wide+(c+cols-1)%cols,r=j*wide+(c+1)%cols,u=max(0,j-1)*wide+c,d=min(rows,j+1)*wide+c
    next[k]=max(raw[k],.985*(push[l]+push[r]+push[u]+push[d])/4)
   }
   for(let j=0;j<=rows;j++){next[j*wide+cols]=next[j*wide];}
   push.set(next)
  }
  for(let i=0;i<count;i++)p.setXYZ(i,rest[3*i]+out[3*i]*push[i],rest[3*i+1]+out[3*i+1]*push[i],rest[3*i+2]+out[3*i+2]*push[i])
  p.needsUpdate=true;shawl.computeVertexNormals()
  // No crease where the sheet meets itself on the back.
  const n=shawl.attributes.normal
  for(let j=0;j<=rows;j++){const k=j*wide,l=k+cols;v.set(n.getX(k)+n.getX(l),n.getY(k)+n.getY(l),n.getZ(k)+n.getZ(l)).normalize();n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(l,v.x,v.y,v.z)}
  // The crossed ends give way to the breast when a forearm lies on them.
  for(const {p,rest,g} of tails){
   for(let i=0;i<p.count;i++){
    const x=rest[3*i],y=rest[3*i+1];let z=rest[3*i+2]
    for(const b of balls){const dx=b[0]-x,dy=b[1]-y,q=b[3]*b[3]-dx*dx-dy*dy;if(q>0&&b[2]>8)z=min(z,b[2]-sqrt(q))}
    p.setZ(i,max(min(rest[3*i+2],11.6+.02*(i%7)),z))
   }
   p.needsUpdate=true;g.computeVertexNormals()
  }
 }
}
