// The siskin in Verunka's window, a male in his full colours: a black cap and bib,
// a yellow face and breast, an olive back with dark streaks, two yellow bars on
// each black wing, streaked white flanks and a forked tail. He sits at the origin
// with his toes around the perch, looks along z and is seven centimetres tall.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sheet,strand} from './spring-girl.js'

const {sin,cos,PI,abs,max,min,pow}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const c=Object.fromEntries(Object.entries({olive:0x7c8436,dusk:0x3c3f20,yellow:0xcdb92b,lime:0xb3b83c,white:0xeeead2,black:0x1b1b18,grey:0x8b9060,bill:0xb7a48c,tip:0x5f544a,leg:0x6b4c3a}).map(([k,v])=>[k,new T.Color(v)]))
const streak=(a,b,w)=>smoothstep(pow(abs(sin(a)),3)*(.55+.45*sin(b)),w,w+.22)

export function siskin(){
 const root=new T.Group(),head=new T.Group(),jaw=new T.Group(),material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})
 const join=(list,to)=>{const o=new T.Mesh(mergeGeometries(list),material);o.receiveShadow=true;to.add(o);return o}
 const body=[],skull=[],below=[],wings=[]
 // Plain pieces get one colour, so that everything fits into one mesh.
 const dye=(g,hex)=>{const k=new T.Color(hex),n=g.attributes.position.count,f=new Float32Array(3*n);for(let i=0;i<n;i++)k.toArray(f,3*i);g.setAttribute('color',new T.BufferAttribute(f,3));g.deleteAttribute('uv');return g}
 const put=(g,hex)=>body.push(hex===undefined?g:dye(g,hex))
 // ---- The body: an egg that leans back, from the breast to the rump.
 const lean=-.42,at=new V(),axis=new V(1,0,0)
 sheet(put,72,44,(u,v,tone)=>{
  const a=2*PI*u,t=PI*v,side=sin(a),up=cos(a),z=cos(t),w=sin(t)
  // Full in front, tapering to the tail.
  const full=lerp(.72,1,smoothstep(z,-1,.25)),ruffle=1+.014*sin(a*17+v*30)*sin(v*47)*w
  at.set(.0215*side*w*full,.0235*up*w*full,.0345*z).multiplyScalar(ruffle).applyAxisAngle(axis,lean);at.y+=.0325;at.z-=.004
  const back=smoothstep(up,-.05,.35),rear=smoothstep(-z,.05,.75),low=smoothstep(-up,-.1,.6)
  tone.copy(c.yellow).lerp(c.lime,.35*smoothstep(abs(side),.4,1))
  tone.lerp(c.white,rear*(.35+.65*low)*(1-back))
  // Dark strokes on the flanks, none on the breast.
  tone.lerp(c.dusk,.9*streak(a*9,v*58+a*3,.2)*(1-back)*smoothstep(abs(side),.3,.6)*smoothstep(-z,-.35,.05))
  const mantle=at.z<-.024?c.lime:c.olive
  tone.lerp(mantle,back);tone.lerp(c.dusk,.7*back*streak(a*8,v*64,.42)*(1-smoothstep(-z,.55,.85)))
  return [at.x,at.y,at.z]
 })
 // ---- The folded wings: olive shoulder, two yellow bars, dark flight feathers
 // with fine pale edges, and their points crossing above the tail.
 for(const s of [-1,1])sheet(g=>{
  const pivot=new V(s*.016,.042,.009),wing=join([g.translate(-pivot.x,-pivot.y,-pivot.z)],root)
  wing.position.copy(pivot);wings.push(wing)
 },20,40,(u,v,tone)=>{
  const wide=.0135*pow(sin(PI*min(1,.1+.62*v)),.8)*(1-.9*smoothstep(v,.6,1)),q=2*u-1,along=lerp(.014,-.05,v)
  const drop=lerp(.041,.0215,v)-.003*sin(PI*v),out=.0195*Math.sqrt(max(.02,1-((along+.006)/.05)**2))*lerp(1,.84,smoothstep(v,.15,.6))+.0026*(1-q*q)
  const bar=max(smoothstep(.055-abs(v-.3-.05*q),.0,.02)*.95,smoothstep(.05-abs(v-.5-.07*q),0,.02))
  tone.copy(c.black)
  // Each flight feather is edged with yellow.
  const edge=pow(abs(sin(q*7.5+v*5)),14)*smoothstep(v,.5,.62);tone.lerp(c.lime,.75*edge)
  tone.lerp(c.olive,1-smoothstep(v,.12,.24));tone.lerp(c.yellow,bar)
  return [s*(out-.004*smoothstep(v,.7,1)+.0008*sin(q*9+v*14)),drop+q*wide,along-.003*q]
 })
 // ---- Six tail feathers, the outer ones longer, so that a fork stays between.
 for(let i=0;i<6;i++){
  const k=i-2.5,long=.026+.0046*abs(k),turn=.075*k
  sheet(put,4,12,(u,v,tone)=>{
   const w=.0036*(1-.55*smoothstep(v,.8,1)),x=(u-.5)*2*w+.0016*k+sin(turn)*long*v,l=cos(turn)*long*v
   tone.copy(c.black);if(abs(k)>1)tone.lerp(c.yellow,1-smoothstep(v,.42,.56));if(u===0||u===1)tone.lerp(c.lime,.45)
   return [x,.0195-.42*l-.0006*abs(k)+.0006*(1-(2*u-1)**2),-.033-.91*l]
  })
 }
 // ---- Thin legs, three toes over the perch and one behind it.
 for(const s of [-1,1]){
  strand(put,c.leg.getHex(),()=>.0013,[[s*.0085,.013,-.002],[s*.0092,.006,-.0045],[s*.0088,.0016,-.001]],6)
  for(const k of [-1,0,1])strand(put,c.leg.getHex(),t=>.0011-.0006*t,[[s*.0088,.0016,-.001],[s*.0088+k*.0026,.0012,.0035],[s*.0088+k*.0036,-.0036,.0062],[s*.0088+k*.0036,-.0076,.005]],5)
  strand(put,c.leg.getHex(),t=>.0011-.0006*t,[[s*.0088,.0016,-.001],[s*.0088,-.001,-.0054],[s*.0088,-.0066,-.0055]],5)
 }
 // ---- The head turns on its own, so a collar of the breast covers the seam.
 head.position.set(0,.052,.0095);root.add(head)
 sheet(g=>skull.push(g),48,32,(u,v,tone)=>{
  const a=2*PI*u,t=PI*v,x=sin(t)*sin(a),y=cos(t),z=sin(t)*cos(a),neck=smoothstep(-y,.2,.9)
  const r=1+.01*sin(a*19+v*33)*sin(t)
  const p=[.0158*x*r*(1+.16*neck),.0152*y*r+.0062-.004*neck,.0172*z*r-.001*neck]
  // Yellow with a greyer cheek, a black cap to the nape and a small bib.
  tone.copy(c.yellow).lerp(c.olive,.6*smoothstep(-z,-.1,.55)*smoothstep(y,-.7,.1))
  tone.lerp(c.grey,.55*smoothstep(.34-Math.hypot(z-.3,(y+.06)*1.15),0,.14)*smoothstep(abs(x),.5,.8))
  tone.lerp(c.black,smoothstep(y-.43+.16*smoothstep(z,.3,1)+.05*sin(a*23),0,.07))
  tone.lerp(c.black,smoothstep(.27-Math.hypot(x*1.1,(y+.4)*1.05),0,.06)*smoothstep(z,.3,.6))
  return p
 })
 // A short pointed bill, its lower half opens while he sings.
 const half=(list,up)=>sheet(list,12,8,(u,v,tone)=>{const a=PI*u,r=.0037*pow(1-v,.72);tone.copy(c.bill).lerp(c.tip,smoothstep(v,.45,1)*(up>0?1:.6));return [r*cos(a),up*r*1.02*sin(a)*(up>0?1:.72)+(up>0?-.0006*v:.0002),.0125*v]})
 const upper=[];half(g=>upper.push(g),1);for(const g of upper)skull.push(g.translate(0,.0052,.0146))
 half(g=>below.push(g),-1);jaw.position.set(0,.0052,.0146);head.add(jaw);join(below,jaw)
 // Eyes with a lighter rim and a glint.
 const bead=(x,y,z,r,hex,flat=1)=>skull.push(dye(new T.SphereGeometry(r,12,9).scale(flat,1,1).translate(x,y,z),hex))
 for(const s of [-1,1]){bead(s*.0135,.0085,.0078,.0029,0x8f8a3a,.5);bead(s*.0141,.0086,.0081,.0024,0x0b0908,.62);bead(s*.0152,.0096,.0089,.0006,0xffffff)}
 join(skull,head);join(body,root)
 return {root,head,
  focus(on){material.color.setScalar(on?1.55:1)},
  flutter(f){wings[0].rotation.y=.58*f;wings[1].rotation.y=-.58*f},
  sing(f){jaw.rotation.x=.55*max(0,f)}}
}
