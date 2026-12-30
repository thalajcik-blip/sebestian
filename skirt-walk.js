// A woman's walk. Her boots, hips and arms move like a man's, see `pace()` in
// summer-labour.js, and the long skirt answers: the knee of the leading leg
// pushes it forward, the other heel drags it back and the hem swings after.
import * as T from 'three'

const {hypot,atan2,sin,cos,min,PI}=Math,{smoothstep,lerp}=T.MathUtils
export const cycle=.98
// One woman has one set of values, all skirts share the program.
export function skirt(root){
 const own={turn:{value:0},most:{value:0}},parts=[]
 for(const o of root.children){
  if(!o.isMesh)continue
  o.geometry.computeBoundingBox();const {min:a,max:b}=o.geometry.boundingBox
  if(a.y>.35||b.y<.9||a.y<-.2)continue
  // The apron was turned round to hide its seam.
  if(o.rotation.y){o.geometry.rotateY(o.rotation.y);o.rotation.y=0}
  o.material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,own)
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float turn,most;').replace('#include <begin_vertex>',`#include <begin_vertex>
{
 // 0 at the belt, 1 at the hem. The right leg, at -x, leads at the start of a turn.
 float low=clamp((1.0-position.y)/.8,0.,1.),bend=pow(low,1.25),side=clamp(-position.x/.17,-1.,1.);
 float lead=side*cos(turn),late=side*cos(turn-.55),front=smoothstep(-.12,.16,position.z);
 transformed.z+=most*bend*(.125*mix(min(0.,late),max(0.,lead),front)+.016*cos(turn*2.-.8));
 transformed.x+=most*low*low*.022*sin(turn-.7);
 // The cloth rises a little over the knee that goes ahead.
 transformed.y+=most*bend*(.03*max(0.,lead)*front-.012);
}`)
  }
  o.material.customProgramCacheKey=()=>'skirt-walk';o.material.needsUpdate=true;parts.push(o)
 }
 // The trousers under it would come through.
 for(const s of [-1,1]){const leg=root.getObjectByName('leg'+s);if(leg)leg.visible=false}
 return (phase,amount)=>{own.turn.value=phase;own.most.value=amount}
}
// From one place to another between two times: she turns to where she goes,
// walks and turns to what she looks at. Works for anybody with a stroll().
export function path(from,to,before,after,start,end,turning=.45){
 const dx=to[0]-from[0],dz=to[1]-from[1],long=hypot(dx,dz),way=atan2(dx,dz),near=(a,b)=>a+atan2(sin(b-a),cos(b-a)),way1=near(before,way),last=near(way1,after)
 return (a,t,then)=>{
  const f=min(1,Math.max(0,(t-start)/(end-start))),e=f*f*(3-2*f)*.35+f*.65,on=smoothstep(t,start-.12,start+.22)*(1-smoothstep(t,end-.25,end+.08))
  const yaw=lerp(lerp(before,way1,smoothstep(t,start-turning*.6,start+turning*.6)),last,smoothstep(t,end-turning*.5,end+turning*.7))
  a.stand(from[0]+dx*e,from[1]+dz*e,yaw);then?.();a.stroll(on>.003?long*e+.25:null,on);return f>=1
 }
}
