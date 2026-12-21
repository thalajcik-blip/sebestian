import {homes} from './houses.mjs'
import {cx,cz} from './chapel.mjs'
export function grassMargin(x,z){
 const edge=Math.abs(x-.42*Math.sin(z))-(z>0?1.13:2.1)
 const road=Math.max(x,Math.abs(z+11.65)-1.04)
 const chapelPath=Math.max(Math.abs(z-cz)-.73,x+1.6,cx-x)
 let access=Infinity
 for(const h of homes){
  const u=(h.z-z)*h.side,v=(x-h.x)*h.side
  if(v<-.3||v>3.1)continue
  access=Math.min(access,Math.max(v-2.7,Math.min(Math.abs(u-h.door)-.77,h.gate==null?Infinity:Math.abs(u-h.gate)-1.21)))
 }
 return Math.min(edge,road,chapelPath,access)+.24*Math.sin(z*3+x)+.13*Math.cos(x*7-z*2)
}
