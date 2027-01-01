// Verunka's crutch, built after its painting in the journal: a saddle for the
// arm, two split uprights that bend together, a turned grip with its pegs and
// the foot held between them. It stands on its tip at the origin, its broad
// side looks along z. `height` is the top of the saddle in the middle.
import * as T from 'three'
import {sculpt,matter,tint} from './spring-find-models.js'

const {sin,cos,PI,abs,sign,hypot,exp}=Math
const {lerp,smoothstep}=T.MathUtils
export const height=.92

const dark=0x553719,mid=0x906739,light=0xcaa26c
// Long fibres run with the piece, `along` and `round` go from 0 to 1.
function grain(along,round,seed,worn=0){
 const fibre=.5+.3*sin(round*2*PI*5+seed+1.4*sin(along*7+seed))+.2*sin(round*2*PI*9+seed*3+2*sin(along*4))
 const knot=exp(-(((along-.37-.11*sin(seed))/.018)**2+((round-.22)/.05)**2))
 return tint(tint(dark,mid,.35+.75*fibre),light,.5*fibre*fibre+.45*worn).lerp(new T.Color(0x3d2412),.75*knot)
}

// A bent bar with rounded edges in the plane of x and y. points are [x,y],
// size(t) gives [half width in the plane, half depth].
function bar(points,size,paint,{along=36,round=20,square=.5}={}){
 const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal')
 const at=[],colours=[],index=[],p=new T.Vector3(),d=new T.Vector3()
 for(let i=0;i<=along;i++){
  const t=i/along;curve.getPointAt(t,p);curve.getTangentAt(t,d)
  const [w,h]=size(t)
  for(let j=0;j<round;j++){
   const a=2*PI*j/round,c=sign(cos(a))*abs(cos(a))**square,s=sign(sin(a))*abs(sin(a))**square
   at.push(p.x-d.y*w*c,p.y+d.x*w*c,h*s);colours.push(paint(t,j/round,c,p))
   if(i<along){const n=(j+1)%round,a=i*round;index.push(a+j,a+n,a+round+j,a+n,a+round+n,a+round+j)}
  }
 }
 // Both ends are closed by a fan.
 for(const [ring,flip] of [[0,1],[along,0]]){
  curve.getPointAt(ring/along,p);const m=at.length/3;at.push(p.x,p.y,0);colours.push(new T.Color(mid))
  for(let j=0;j<round;j++){const a=ring*round+j,b=ring*round+(j+1)%round;index.push(...flip?[m,b,a]:[m,a,b])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
 const list=index.map(i=>colours[i]);let k=0
 return [g,()=>list[k++]]
}
// Narrows to a rounded end within the first and the last part of the length.
const ends=(t,a,b=a)=>Math.sqrt(Math.max(.02,1-(1-Math.min(1,t/a))**2))*Math.sqrt(Math.max(.02,1-(1-Math.min(1,(1-t)/b))**2))

export function crutchModel(parent){
 const k=sculpt(),top=height
 // The saddle dips in the middle, polished there by her arm.
 k.add(...bar([[-.122,top+.014],[-.075,top-.012],[0,top-.021],[.075,top-.012],[.122,top+.014]],
  t=>{const e=ends(t,.13);return [.0215*e,.0205*e]},(t,r,c)=>grain(t,r,2.1,c>0?.9*smoothstep(.4-abs(t-.5),0,.3):0),{square:.72}))
 // Two uprights: nearly straight to the grip, then bent in to the foot.
 for(const s of [-1,1]){
  k.add(...bar([[s*.058,top-.03],[s*.066,.74],[s*.073,.57],[s*.071,.47],[s*.047,.385],[s*.0285,.32],[s*.026,.25],[s*.026,.165]],
   t=>{const e=ends(t,.004,.05);return [lerp(.0155,.012,t)*e,lerp(.0165,.0145,t)*e]},
   (t,r,c)=>grain(t,r,s>0?5.3:.7,.35*(c*s<0)).multiplyScalar(t<.03?.62:1),{along:46}))
  // The pegs through the foot and the ends of the grip.
  for(const y of [.285,.2])k.stick(tint(dark,mid,.5),[s*.034,y,0],[s*.045,y,0],.0066,.0052,10)
  k.stick(tint(dark,mid,.8),[s*.082,.57,0],[s*.1,.57,0],.0095,.0085,12);k.ball(tint(mid,light,.3),s*.1,.57,0,.0035,.0085,.0085)
 }
 // The turned grip, thickest where the palm lies.
 k.add(...bar([[-.066,.57],[0,.57],[.066,.57]],t=>{const r=.0115+.0062*sin(PI*t)**1.3-.002*exp(-(((abs(t-.5)-.38)/.03)**2));return [r,r]},(t,r)=>grain(t*.5,r,3.6,.7*sin(PI*t)),{along:28,round:16,square:1}))
 // The foot is wedged in between and ends in a thicker, trodden tip.
 k.add(...bar([[0,.335],[0,.2],[0,.03]],t=>{const e=ends(t,.05,.001);return [lerp(.0145,.0118,t)*e,lerp(.0135,.0118,t)*e]},(t,r)=>grain(t,r,4.4).multiplyScalar(t<.45?.86:1),{square:.75}))
 k.add(...bar([[0,.058],[0,.03],[0,0]],t=>{const r=lerp(.0155,.0185,smoothstep(t,0,.8))*ends(t,.1,.12);return [r,r]},(t,r)=>grain(t*.3,r,1.2).multiplyScalar(lerp(.95,.45,t)),{along:12,round:16,square:1}))
 return k.build(matter(.58),parent)
}
