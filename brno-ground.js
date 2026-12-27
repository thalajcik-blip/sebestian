// Where one can walk on the square of chapter IV. Everything solid is a convex
// outline or a circle with a height, so the camera uses the same list.
import {columnAt,fountainAt,lamps,stands,limes,outline,streets} from './brno-square.js'
import {spotsOf,flowersAt} from './brno-friends.js'

const {hypot,sin,cos,min,max,PI}=Math
const rect=(a,b,c,d,h)=>({h,points:[[a,c],[b,c],[b,d],[a,d]]}),round=(x,z,r,h)=>({x,z,r,h})
function turned(x,z,yaw,w,d,h){
 return {h,points:[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+a*cos(yaw)+b*sin(yaw),z-a*sin(yaw)+b*cos(yaw)])}
}
const [cx,cz]=columnAt
export const solids=[
 // Benches for the case and the two baskets.
 ...Object.values(spotsOf).map(({bench:[x,z],turn})=>turned(x,z,turn+PI/2,.48,.22,.45)),round(-2.15,-12.3,.27,.5),round(...flowersAt,.22,.4),
 // Church: west front with the step of the portal, nave, choir with buttresses.
 rect(-5.8,7.5,-4.15,4.15,13),rect(-6.72,-5.8,-1.5,1.5,.3),rect(2.2,7.5,-5.05,-4,6),
 {h:9,points:[[7.3,-4.35],[12.6,-4.35],[13.5,-3.9],[15.2,-2],[15.2,2],[13.5,3.9],[12.6,4.35],[7.3,4.35]]},
 // Weigh-house with its shops, main guard, rails and sentry box.
 rect(-5.5,2.35,-11.3,-4.05,9),rect(-6.45,-5.4,-11.2,-4,2.9),
 rect(-2.4,11.7,4,8.05,3.2),rect(.13,8.97,9.92,10.08,1),rect(-3.82,-2.78,8.72,9.66,2.4),
 // Column: balustrade, block with the saints, shaft.
 rect(cx-2.74,cx+2.74,cz-2.74,cz+2.74,1),rect(cx-1.5,cx+1.5,cz-1.5,cz+1.5,4.3),round(cx,cz,.6,12),
 ...[[-3.25,-3.25],[0,-3.4],[3.25,-3.25],[-3.25,3.25],[0,3.4],[3.25,3.25]].map(([x,z])=>round(cx+x,cz+z,.17,.56)),
 round(...fountainAt,1.75,1),round(...fountainAt,.9,3.8),
 ...stands.map(([x,z,yaw])=>turned(x,z,yaw,1.25,.7,1.1)),
 ...lamps.map(([x,z])=>round(x,z,.18,3.4)),...limes.map(([x,z])=>round(x,z,.24,5))
]
// The striped roofs of the two stands, only in the way of the camera.
const covers=stands.map(([x,z,yaw])=>turned(x,z,yaw,1.5,1.05,2.8))
// The first steps of the streets, from two metres inside the square.
const lanes=streets.map(([x,z,yaw,w])=>turned(x-2*sin(yaw),z-2*cos(yaw),yaw,w/2,4,0))
const inside=(x,z,gap)=>outline.every(([a,b],i)=>{
 const [c,d]=outline[(i+1)%outline.length],l=hypot(c-a,d-b)
 return ((c-a)*(z-b)-(d-b)*(x-a))/l>gap
})
const open=(x,z,gap)=>inside(x,z,gap)||lanes.some(s=>distance(s,x,z)<-gap)
// Beyond the edge, where the streets lead nowhere.
export const away=(x,z)=>!inside(x,z,-.2)
// Distance to an outline, negative inside.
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
export const walkable=(x,z,gap=.3)=>open(x,z,gap+.12)&&solids.every(s=>distance(s,x,z)>gap)
// How far a camera may move from a point before it meets a wall.
export function reach(from,way,limit){
 for(let t=.15;t<=limit;t+=.08){
  const x=from.x+way.x*t,y=from.y+way.y*t,z=from.z+way.z*t
  // Awnings hang over the pavement, above head height.
  if(y<11&&!open(x,z,y>1.85&&y<3.2?1.4:.2)||solids.some(s=>y<s.h+.15&&distance(s,x,z)<.16)||y>1.75&&y<2.95&&covers.some(s=>distance(s,x,z)<.15)||y>2.15&&y<6&&limes.some(([a,b])=>hypot(x-a,z-b)<1.9))return max(.05,t-.1)
 }
 return limit
}
