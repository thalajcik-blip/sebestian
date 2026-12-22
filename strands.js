// Locks of hair and beard are separate strands. Lower levels draw fewer of
// them, spread evenly, over the solid shapes that come first in the model.
import {onQuality} from './settings.js'

export function thinStrands(mesh){
 const {geometry}=mesh,index=geometry.index.array
 // Strands follow one another, each starting with vertices not used before.
 const parts=[]
 let highest=-1,from=0
 for(let i=0;i<index.length;i+=3){
  if(i&&Math.min(index[i],index[i+1],index[i+2])>highest){parts.push([from,i]);from=i}
  highest=Math.max(highest,index[i],index[i+1],index[i+2])
 }
 parts.push([from,index.length])
 const base=parts.splice(0,3)
 let seed=1844
 for(let i=parts.length-1;i>0;i--){
  seed=seed*16807%2147483647
  const j=seed%(i+1);[parts[i],parts[j]]=[parts[j],parts[i]]
 }
 const sorted=index.slice(),ends=[]
 let at=0
 for(const [a,b] of [...base,...parts]){
  sorted.set(index.subarray(a,b),at)
  ends.push(at+=b-a)
 }
 index.set(sorted)
 geometry.index.needsUpdate=true
 onQuality(({hair})=>geometry.setDrawRange(0,ends[Math.ceil(hair*ends.length)-1]))
 // The hat and head cover its shadow.
 mesh.castShadow=false
}
