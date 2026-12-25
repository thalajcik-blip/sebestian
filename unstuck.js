// A scene may end where someone else now stands, and there he could not take a
// single step. Move him to the nearest free place, at most two metres away.
export function unstuck(pos,passable){
 if(passable(pos.x,pos.z))return false
 for(let r=.1;r<=2;r+=.1)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,x=pos.x+r*Math.sin(a),z=pos.z+r*Math.cos(a)
  if(passable(x,z)){pos.x=x;pos.z=z;return true}
 }
 return false
}
