// Autumn clothes for the two neighbours of chapter III and the loaf that
// Marianna ties into a cloth for her brother.
import * as T from 'three'
import {pieces} from './summer-lads.js'
import {hands} from './summer-hands.js'

const {sin,cos,PI,abs}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
// A flowered woollen kerchief crossed over the chest and tied at the back.
export function shawl(root,wool=0x7d2230,trim=0xd9a43a){
 const body=root.getObjectByName('shirt').parent,k=pieces()
 // Follows the bodice from the shoulder to the opposite hip.
 for(const s of [-1,1]){
  const lift=s>0?.006:0
  const path=[[s*.128,.505,-.05],[s*.132,.512,.03],[s*.112,.47,.112],[s*.062,.38,.176+lift],[-s*.01,.27,.186+lift],[-s*.088,.16,.172],[-s*.165,.075,.118]].map(p=>new V(...p))
  const c=new T.CatmullRomCurve3(path)
  k.sheet(wool,14,30,(u,t)=>{
   const p=c.getPoint(t),g=c.getTangent(t),out=new V(p.x*.8,0,p.z).normalize(),side=new V().crossVectors(out,g).normalize()
   const w=.135*(1-.25*t)*(u-.5),round=.012*(1-(2*u-1)**2)+.004*sin(u*19+t*5)
   return [p.x+side.x*w+out.x*round,p.y+side.y*w,p.z+side.z*w+out.z*round]
  })
  for(let i=0;i<26;i++){
   // Woven roses along the band and a fringe on its lower edge.
   const t=(i+.5)/26,p=c.getPoint(t),g=c.getTangent(t),out=new V(p.x*.8,0,p.z).normalize(),side=new V().crossVectors(out,g).normalize()
   const w=.0675*(1-.25*t)
   if(i%4===1)k.flower([0xe7a0a4,0xf0dcc0][i%8===1?0:1],p.x+out.x*.017,p.y,p.z+out.z*.017,.013,trim)
   for(const e of [-1,1])k.ball(trim,p.x+side.x*w*e,p.y+side.y*w*e,p.z+side.z*w*e,.0045,.0045,.0045,5)
  }
 }
 // The point of the kerchief lies on the back.
 k.sheet(wool,12,12,(u,t)=>{const w=.15*(1-t)+.004;return [(u-.5)*2*w,.515-.36*t,-.115-.055*smoothstep(t,0,.4)+.02*(2*u-1)**2*(1-t)]})
 k.build(body,'shawl')
}
// A sheepskin waistcoat with the fleece showing at its edges.
export function curls(root){
 const body=root.getObjectByName('shirt').parent,k=pieces(),wool=[0xe9dcc0,0xd8c8a6,0xf2e8d2]
 let seed=31
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const tufts=(n,r,at)=>{for(let i=0;i<n;i++){const [x,y,z]=at((i+.5)/n);k.ball(wool[i%3],x+.006*(rand()-.5),y+.006*(rand()-.5),z+.006*(rand()-.5),r*(.8+.5*rand()),r*(.8+.5*rand()),r*(.8+.5*rand()),6)}}
 // Round the neck, down both sides of the opening and along the hem.
 tufts(44,.0125,t=>{const a=.62+(2*PI-1.24)*t;return [.112*sin(a),.525-.02*cos(a),.092*cos(a)]})
 for(const s of [-1,1]){
  tufts(30,.0105,t=>{const y=lerp(.52,-.03,t),a=lerp(.62,.27,smoothstep(t,0,.45)),w=lerp(.112,.214,smoothstep(t,0,.3)),d=lerp(.092,.176,smoothstep(t,0,.32));return [s*w*sin(a),y,d*cos(a)]})
  // Armholes.
  tufts(24,.0105,t=>{const a=2*PI*t;return [s*.196,.4+.088*cos(a),.012+.078*sin(a)]})
 }
 tufts(50,.012,t=>{const a=.3+(2*PI-.6)*t;return [.216*sin(a),-.034,.158*cos(a)]})
 k.build(body,'fleece')
}
// The same with jointed hands for a man of chapter III.
export function fleece(root){
 curls(root)
 return hands(root,0xe0a98a,{kinds:['loose']})
}
function plaid(){
 const c=document.createElement('canvas');c.width=c.height=128
 const x=c.getContext('2d');x.fillStyle='#efe6d2';x.fillRect(0,0,128,128)
 for(const v of [14,28,78,92]){x.fillStyle='#3c5a8a8c';x.fillRect(v,0,9,128);x.fillRect(0,v,128,9)}
 for(const v of [52,116]){x.fillStyle='#a53a32a0';x.fillRect(v,0,4,128);x.fillRect(0,v,128,4)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(5,3)
 return map
}
// The loaf hangs from the knot, which is the origin.
function bundle(){
 const g=new T.Group(),cloth=new T.MeshStandardMaterial({map:plaid(),roughness:.95,side:T.DoubleSide})
 const add=geometry=>{const m=new T.Mesh(geometry,cloth);m.castShadow=m.receiveShadow=true;g.add(m)}
 const skin=new T.SphereGeometry(1,40,26),p=skin.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),up=smoothstep(y,.1,1)
  // Below a round loaf, above it the corners gathered into the knot.
  const r=lerp(1,.2,up**1.6)/(Math.hypot(x,z)||1)*Math.sqrt(Math.max(0,1-Math.min(y,.1)**2*.9))*(1+.07*up*sin(9*a)+.02*sin(5*a+y*4))
  const flat=y>.999||y<-.999?0:1
  p.setXYZ(i,.125*x*r*flat,-.145+(y>0?.125*y:.066*y),.125*z*r*flat)
 }
 skin.computeVertexNormals();add(skin)
 add(new T.SphereGeometry(.024,14,10).scale(1,.85,1).translate(0,-.012,0))
 for(let i=0;i<4;i++){
  const a=i*PI/2+.4,ear=new T.PlaneGeometry(.045,.085,4,6),q=ear.attributes.position
  for(let j=0;j<q.count;j++){
   const u=q.getX(j),t=(q.getY(j)+.0425)/.085,w=u*(.35+1.5*t*(1.25-t))
   q.setXYZ(j,w,.004+.05*t-.045*t*t,.018+.07*t+.12*abs(w))
  }
  ear.rotateY(a);ear.computeVertexNormals();add(ear)
 }
 return g
}
export function loaf(scene,player,sister,bench){
 const root=bundle(),part=n=>sister.root.getObjectByName(n)
 scene.add(root)
 const shoulder=part('sleeve1').parent,elbow=part('forearm1').parent
 const hers=new V(),his=new V(),point=new V(),rest=new V(bench.x+.02,.66,bench.z-.52)
 let state='hers',lift=0,onBack=[]
 const flat=new T.Quaternion()
 // With the books packed it travels on the back of the case.
 function pack(){
  if(state!=='rest')return
  state='pack';root.visible=false
  player.root.traverse(o=>{if(o.name==='pack')onBack.push(o)})
  for(const o of onBack){
   const copy=root.clone();copy.visible=true;copy.quaternion.copy(flat)
   copy.position.set(...slot);copy.scale.setScalar(.92)
   o.add(copy)
  }
 }
 const slot=[-.3,1.36,-.3]
 return {
  root,slot,
  get given(){return state!=='hers'},
  // given is the share of the way from her hand to his, or null outside the talk.
  update(given,talking){
   if(state==='pack')return
   if(state==='rest'){if(player.root.userData.booksPacked)pack();return}
   lift=given===null?0:smoothstep(given,0,.35)*(1-smoothstep(given,.7,1))
   // She holds the bundle low and offers it with a straight arm.
   shoulder.rotation.set(lerp(-.12,-.98,lift),0,lerp(.1,-.02,lift))
   elbow.rotation.x=lerp(-.2,-.34,lift)
   sister.root.updateMatrixWorld(true)
   elbow.localToWorld(hers.set(.012,-.43,.075))
   root.position.copy(hers)
   if(given!==null&&given>.5){
    const f=smoothstep(given,.5,.58)
    root.position.lerp(his,f)
   }
   root.rotation.set(0,PI/2,.05*sin(performance.now()*.0021)*(1+lift))
  },
  // Where his left fist belongs during the talk.
  fist(given,target){
   const p=player.root,near=smoothstep(given,.12,.5)*(1-smoothstep(given,.62,1))
   point.set(-.29,.8,.16);p.localToWorld(point)
   his.copy(point)
   if(near)his.lerp(hers,near)
   if(near>.98)his.copy(hers)
   return target.copy(his)
  },
  settle(){
   if(state!=='hers')return
   state='rest';root.position.copy(rest).y=.47+.205;root.rotation.set(0,.7,0)
   if(player.root.userData.booksPacked)pack()
  },
  show(on){root.visible=on&&state!=='pack'}
 }
}
