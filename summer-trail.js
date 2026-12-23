// Footsteps of Šebestián for those who follow him, so they never cut a corner.
const {hypot}=Math
export function trail(pos){
 const path=[]
 return {
  start(...points){path.length=0;path.push(...points,[pos.x,pos.z])},
  step(){
   const [x,z]=path.at(-1)
   if(hypot(pos.x-x,pos.z-z)>.12)path.push([pos.x,pos.z])
   if(path.length>90)path.shift()
  },
  // The point d metres back along the trail.
  behind(d){
   let {x,z}=pos
   for(let i=path.length-1;i>=0;i--){
    const [a,b]=path[i],l=hypot(a-x,b-z)
    if(l>=d)return [x+(a-x)*d/l,z+(b-z)*d/l]
    d-=l;x=a;z=b
   }
   return [x,z]
  }
 }
}
