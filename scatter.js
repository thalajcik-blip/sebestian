import {grassMargin} from './terrain.js?chapter'
let s=317
const r=()=> (s=s*16807%2147483647)/2147483647
const data=[]
for(let i=0;i<125000;i++){
 const x=r()*19-9.5,z=r()*29-16
 const margin=grassMargin(x,z)
 const grass=margin>r()*.53-.25 && Math.hypot(x-2,z+8)>1.65 && r()<.86+.12*Math.sin(z*1.6+x)
 if(!grass&&r()>.039)continue
 data.push([x,z,grass,r(),r(),r()])
}
// Continue the meadow on both sides of the lane past the village wall.
for(let i=0;i<13000;i++){
 const x=-9.5-r()*10,z=-16+r()*9
 if(grassMargin(x,z)>r()*.53-.25)data.push([x,z,true,r(),r(),r()])
}
postMessage(data)
