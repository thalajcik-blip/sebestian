// Local front is +Z, facing east toward the well.
export const cx=-8.7, cz=-8
export function chapel(box,surfaces){
 const lime='fff6df',trim='ffe6af'
 const block=(x,y,z,w,h,d,c=lime,solid=false,m=0)=>box(cx+z,y,cz-x,d,h,w,m,c,0,solid)
 const square=(y,w,h,c)=>block(0,y,0,w,h,w,c)
 surfaces.push([cx+2.005,1.65,cz,4,3.3,1])
 for(const s of [-1,1]){
  block(1.82*s,2.4,0,.36,4.8,4,lime,true)
  block(1.09*s,1.17,1.82,1.1,2.34,.36,lime,true)
  block(1.29*s,.31,2,1.5,.62,.14,'dac494')
  block(2*s,.31,0,.14,.62,4.1,'dac494')
  for(const t of [-1,1])block(1.87*s,2.55,1.87*t,.35,4.1,.35,trim)
  for(const [x,w,z] of [[.62,.16,2.055],[.731,.062,2.023]]){
   block(s*x,1.25,z,w,2.5,.13,trim)
   block(0,2.34+x-.54,z+.003,2*x+w,w,.13,trim)
  }
 }
 block(0,3.57,1.82,3.28,2.46,.36)
 block(0,2.4,-1.82,3.28,4.8,.36,lime,true)
 block(0,.31,-2,4.1,.62,.14,'dac494')
 block(0,.025,0,3.32,.05,3.32,'988370')
 block(0,.049,1.99,1.18,.098,.74,'baa381')
 block(0,4.53,0,3.35,.2,3.35,'785137',false,1)
 // Altar and open door against the inner wall
 block(0,.48,-1.24,1.47,.96,.58,'76452a',true,1)
 block(0,1,-1.24,1.61,.12,.68,'fff3d4')
 block(-.6,1.2,1.095,.085,2.29,1.08,'603c24',true,1)
 for(const y of [.39,1.99])block(-.55,y,1.1,.03,.075,1,'30271d',false,1)
 for(const [y,w,h] of [[4.62,4.1,.3],[4.8,4.19,.1],[4.9,4.32,.1],[4.98,4.46,.07],[6.1,2.52,2.2],[7.09,2.6,.18],[7.22,2.55,.09],[9.05,2.52,.23],[9.21,2.62,.11],[9.32,2.75,.11]])square(y,w,h,w===2.52?lime:trim)
 for(const s of [-1,1])for(const t of [-1,1]){
  block(s*.875,8.1,t*1.1,.77,1.68,.32)
  block(s*1.1,8.1,t*.715,.32,1.68,.45)
 }
 for(const s of [-1,1])block(0,8.635,s*1.04,1.58,.15,.15,'533b27',false,1)
 block(0,8.75,0,.22,.21,2.1,'533b27',false,1)
 // Leave the lane between the orchard walls open for the departure.
 for(const [y,h,depth,tint,solid,material] of [
  [.74,1.48,.36,'e5cc99',true,0],
  [1.51,.13,.48,'d89869',false,3]
 ]){
  // Turn the wall at the north end and meet the house at its outer corner.
  const corner=8.68, end=corner+depth/2, inner=-3+depth/2
  for(const [lo,hi] of [[-7.5,2.1],[5.2,end]]){
   block((lo+hi)/2,y,-3,hi-lo,h,depth,tint,solid,material)
  }
  block(corner,y,(inner-1.7)/2,depth,h,-1.7-inner,tint,solid,material)
 }
 for(const x of [2.1,5.2]){
  block(x,.92,-3,.55,1.84,.55,trim,true)
  block(x,1.83,-3,.66,.13,.66,lime)
  block(x,1.94,-3,.73,.11,.73,'c07651',false,3)
 }
}
