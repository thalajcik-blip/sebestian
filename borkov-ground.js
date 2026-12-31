// Where one can walk around the cottage of chapter V, in metres from the middle
// of the gate. Everything solid is a convex outline or a circle with a height,
// so the feet, the dog and the camera use the same list.
import {house,fenced,at} from './pastouska.js'

const {hypot,min,max,sin}=Math
const rect=(a,b,c,d,h)=>({h,points:[[a,c],[b,c],[b,d],[a,d]]}),round=([x,z],r,h)=>({x,z,r,h})
const {west,east,north}=fenced
// The road from the fields in the west to the village in the east.
export const road=x=>3.5+.35*sin(x*.17+.6)
export const roadside=[[-13.2,6.6,5.2],[12.6,7.1,5.6]]
export const solids=[
 rect(house.west-.05,house.east+1.3,house.back,house.front,2.2),
 // The fence with its gap, the posts and the wicket that stands open.
 rect(west,-.72,-.07,.07,1.05),rect(.72,east,-.07,.07,1.05),rect(west-.07,west+.07,north,0,1.05),rect(east-.07,east+.07,north,0,1.05),
 round([-.74,0],.1,1.45),round([.74,0],.1,1.45),{h:1.1,points:[[-.68,-.02],[-.24,-1.2],[-.17,-1.17],[-.6,0]]},
 // The flower bed on both sides of the door.
 rect(-1.72,1.3,house.front,house.front+.42,.3),rect(2.8,3.66,house.front,house.front+.36,.3),
 rect(at.bench[0]-.8,at.bench[0]+.8,at.bench[1]-.2,at.bench[1]+.2,.5),
 rect(at.kennel[0]-.4,at.kennel[0]+.4,at.kennel[1]-.5,at.kennel[1]+.5,.95),
 round(at.well,.8,1.6),rect(at.well[0]-1.7,at.well[0]-.7,at.well[1]+.28,at.well[1]+.72,.3),
 round([9.4,-10.7],.42,.9),round(at.pear,.3,5),round([-7.2,-2.6],.14,3),
 ...roadside.map(([x,z])=>round([x,z],.34,5))
]
// The thatch hangs low, only in the way of the camera.
const eaves=rect(house.west-.5,house.east+.5,house.back-.5,house.front+.55,0)
const floors=[
 // Road with its verges, the grass in front of the fence, the gate, the yard.
 [-24,13.5,1.4,5.7],[-10,12,.32,5.7],[-.7,.7,-.6,.6],[west,east,house.front,-.07],[west,house.west,at.pear[1]-1.2,house.front]
]
function distance(s,x,z){
 if(s.r)return hypot(x-s.x,z-s.z)-s.r
 let near=1e9,within=true
 for(let i=0;i<s.points.length;i++){
  const [a,b]=s.points[i],[c,d]=s.points[(i+1)%s.points.length],ex=c-a,ez=d-b,t=max(0,min(1,((x-a)*ex+(z-b)*ez)/(ex*ex+ez*ez)))
  near=min(near,hypot(x-a-ex*t,z-b-ez*t))
  if(ex*(z-b)-ez*(x-a)<0)within=false
 }
 return within?-near:near
}
const on=(x,z)=>floors.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
export const walkable=(x,z,gap=.27)=>on(x,z)&&solids.every(s=>distance(s,x,z)>gap)
// The road goes on, only the chapter does not.
export const away=(x,z)=>x<-23.6||x>13.1
export function reach(from,way,limit){
 for(let t=.15;t<=limit;t+=.08){
  const x=from.x+way.x*t,y=from.y+way.y*t,z=from.z+way.z*t
  if(y<.12||solids.some(s=>y<s.h+.12&&distance(s,x,z)<.14)||y>1.7&&y<4.6&&distance(eaves,x,z)<.1||y>2.1&&y<6&&roadside.some(([a,b])=>hypot(x-a,z-b)<2)||y>2.2&&hypot(x-at.pear[0],z-at.pear[1])<2.2)return max(.05,t-.1)
 }
 return limit
}
