import * as T from 'three'
export function furnish(add,maps){
 const oak=new T.MeshStandardMaterial({map:maps[1],color:0xb99365})
 for(let z of [1.71,11.38]){
 for(let i=0;i<11;i++)add(new T.CylinderGeometry(.084,.084,.62,10),oak,-2.46+(i%4)*.17,.085+Math.floor(i/4)*.164,z).rotation.x=Math.PI/2
 }
}
