import * as T from 'three'
export function furnish(add,maps){
 const oak=new T.MeshStandardMaterial({map:maps[1],color:0xb99365})
 const iron=new T.MeshStandardMaterial({color:0x383432,roughness:.58,metalness:.45})
 const brass=new T.MeshStandardMaterial({color:0xd9a74b,roughness:.36,metalness:.36})
 const plank=(x,y,z,w,h,d,m=oak)=>add(new T.BoxGeometry(w,h,d),m,x,y,z)
 // Hand-bound travelling cabinet with raised rails and a brass catch.
 plank(-2,.875+.445,4.33,.43,.89,.53)
 for(let z of [4.09,4.57])plank(-1.77,1.32,z,.045,.89,.045)
 for(let y of [.918,1.32,1.716])plank(-1.77,y,4.33,.06,.05,.54)
 for(let y of [1.03,1.61])plank(-2,y,4.33,.49,.055,.56,iron)
 plank(-1.72,1.32,4.33,.04,.13,.09,brass)
 for(let z of [1.71,11.38]){
 for(let i=0;i<11;i++)add(new T.CylinderGeometry(.084,.084,.62,10),oak,-2.46+(i%4)*.17,.085+Math.floor(i/4)*.164,z).rotation.x=Math.PI/2
 }
}
