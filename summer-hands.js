// Hands with jointed fingers for the lads of chapter II: hanging loosely,
// closed around a rope, cupping the bowl of a pipe, holding a cap by its peak
// or a small picture by its corner, the thumb in front and the fingers behind. The carpenter borrows them while he takes his cap off.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,max}=Math
const {lerp,smoothstep}=T.MathUtils
const V=T.Vector3
// A hand is built along u to the fingertips, v to the index finger and n out
// of the palm, in metres from the wrist.
const wristAt=s=>new V(.008*s,-.295,.061)
const fingers=[
 // Where it leaves the palm along u and v, thickness and its three bones.
 [.086,.031,.0094,[.042,.026,.021]],[.091,.0105,.0098,[.046,.029,.022]],
 [.087,-.0098,.0093,[.042,.027,.021]],[.077,-.0285,.0081,[.033,.021,.018]]
]
// Bends of the three joints from the index to the little finger, then the
// thumb as points.
// Fingers and thumb of a hand that holds a sheet of paper.
const paper={bends:[[.07,.03,.03],[.07,.03,.03],[.08,.03,.03],[.1,.03,.03]],
 thumb:[[.012,.02,.009],[.037,.04,.022],[.066,.048,.032],[.095,.049,.0268]],nail:[0,-1,0]}
const poses={
 loose:{bends:[[.2,.32,.2],[.26,.42,.26],[.32,.5,.3],[.36,.52,.32]],
  thumb:[[.012,.02,.007],[.044,.041,.014],[.073,.05,.021],[.097,.048,.027]]},
 rope:{bends:[[1.05,1.5,.95],[1.1,1.5,.95],[1.12,1.52,.95],[1.1,1.5,.95]],
  thumb:[[.012,.02,.01],[.04,.038,.03],[.066,.03,.047],[.084,.01,.05]]},
 bowl:{bends:[[.42,.95,.8],[.55,1.02,.85],[.72,1.15,.9],[.9,1.25,.95]],
  thumb:[[.012,.02,.009],[.036,.042,.028],[.05,.046,.055],[.066,.036,.078]]},
 pinch:{bends:[[.55,.75,.35],[.6,.8,.4],[.7,.85,.45],[.8,.9,.5]],
  thumb:[[.012,.02,.009],[.038,.04,.028],[.062,.04,.047],[.084,.03,.06]],bent:true},
 // Three fingers around a quill, the other two folded under them.
 quill:{bends:[[.5,.78,.32],[.62,.92,.45],[.86,1.12,.6],[.98,1.18,.65]],
  thumb:[[.012,.02,.009],[.04,.041,.026],[.068,.041,.042],[.093,.028,.053]]},
 brim:{bends:[[.06,.26,.24],[.08,.28,.26],[.1,.3,.28],[.14,.32,.3]],
  thumb:[[.012,.02,.009],[.03,.044,.032],[.046,.046,.06],[.077,.034,.08]]},
 card:{bends:[[-.04,.02,.03],[-.05,.02,.03],[-.04,.02,.03],[-.02,.04,.05]],
  thumb:[[.012,.02,.009],[.038,.044,.02],[.064,.046,.0275],[.088,.038,.0268]]},
 // A sheet of paper by its edge: the palm stays beside it, the straight fingers
 // lie behind it at n .0165 and the thumb lies flat on its front.
 sheet:{...paper,bent:true},page:paper,
 // A small picture shown to somebody: it stands between the thumb and the side of
 // the curled index finger, in the plane v .0415, and looks out of the fist along n.
 show:{bends:[[1,1.15,.6],[1.06,1.25,.7],[1.12,1.3,.75],[1.12,1.3,.75]],
  thumb:[[.012,.02,.009],[.033,.045,.013],[.06,.0545,.021],[.086,.0515,.033]],nail:[0,0,1],bent:true},
 // Pressed against the other palm at n .0235, which no part of it crosses. The
 // fingers lean over to the plane and the thumb lies along the index finger.
 pray:{bends:[[.12,.06,.03],[.11,.06,.03],[.12,.06,.03],[.14,.06,.03]],
  thumb:[[.012,.02,.006],[.04,.041,.0085],[.068,.0515,.0095],[.093,.0535,.0105]]},
 // A book five centimetres thick lies on the straight fingers, its edge at
 // u .066 and its lower cover at n .01, and the thumb rests on its top.
 book:{bends:[[-.02,.03,.04],[-.03,.03,.04],[-.02,.03,.04],[0,.05,.05]],
  thumb:[[.012,.02,.01],[.034,.043,.04],[.057,.041,.069],[.094,.026,.0735]]}
}
function build(s,pose,skin){
 const list=[],tone=new T.Color(),base=new T.Color(skin)
 const at=(u,v,n)=>[-s*n,-u,v]
 function add(g,color=base){
  const c=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<c.length;i+=3)color.toArray(c,i)
  if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(c,3))
  g.deleteAttribute('uv');list.push(g)
 }
 // Rings of a limb, wound so that both hands face outwards.
 function skinOver(rings,sides,shade){
  const m=rings.length-1,g=new T.PlaneGeometry(1,1,sides,m),p=g.attributes.position,colors=[]
  rings.forEach((ring,j)=>{for(let i=0;i<=sides;i++){
   const [u,v,n]=ring(2*PI*i/sides)
   p.setXYZ(j*(sides+1)+i,...at(u,v,n))
   tone.copy(base)
   const k=shade?.(j/m,2*PI*i/sides)??0
   tone.r*=1-.1*k;tone.g*=1-.26*k;tone.b*=1-.26*k
   colors.push(tone.r,tone.g,tone.b)
  }})
  if(s>0){const x=g.index.array;for(let i=0;i<x.length;i+=3)[x[i],x[i+1]]=[x[i+1],x[i]]}
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  add(g)
 }
 // The palm: along u, its middle on v, half width, half thickness.
 const rows=[[-.045,0,.027,.021],[-.015,0,.0265,.0205],[.006,0,.029,.0205],[.028,.0015,.0355,.0205],[.052,.0015,.0405,.0165],[.068,.0015,.041,.0125],[.08,.001,.0395,.0095],[.088,.001,.036,.0065],[.094,.001,.03,.001]]
 // A hand on a strongly bent wrist starts right at the joint.
 if(pose.bent)rows.splice(0,2,[-.024,0,.004,.003],[-.017,0,.018,.014],[-.006,0,.0265,.0195])
 const flat=a=>Math.sign(a)*Math.abs(a)**.8
 skinOver(rows.map(([u,m,w,d])=>a=>{
  const v=m+w*flat(sin(a))
  // The little finger's edge lies lower than the knuckle of the middle one.
  return [u-max(0,u-.05)*.32*((v-.01)/.04)**2,v,-d*flat(cos(a))-.003*smoothstep(u,.03,.08)*cos(a)*cos(v*300)*(cos(a)>0?1:0)]
 }),28)
 const pad=(u,v,n,a,b,c)=>{const g=new T.SphereGeometry(1,14,10);g.scale(c,a,b);g.translate(...at(u,v,n));add(g)}
 pad(.034,.021,.0105,.029,.0155,.0125);pad(.036,-.021,.0085,.031,.0135,.0105)
 // A finger follows its joints. Knuckles are a little thicker than bones.
 function finger(points,r,nailed,out){
  const c=new T.CatmullRomCurve3(points.map(p=>new V(...p)),false,'catmullrom',.35),N=20
  const lengths=points.map((_,i)=>c.getUtoTmapping?i/(points.length-1):0)
  const rings=[],side=new V(...out),t=new V(),w=new V(),q=new V()
  for(let j=0;j<=N;j++){
   // The rings crowd together towards the rounded tip.
   const f=j<15?j/15*.9:.9+.1*Math.sin((j-14)/6*PI/2),p=c.getPoint(f),k=f*(points.length-1)
   c.getTangent(f,t);w.crossVectors(side,t).normalize();q.crossVectors(t,w).normalize()
   const joint=lengths.slice(1,-1).reduce((m,l)=>max(m,Math.exp(-(((f-l)/.055)**2))),0)
   const tip=f>.9?Math.sqrt(max(0,1-((f-.9)/.1)**2)):1,radius=r*(1-.2*f)*(1+.07*joint)*(nailed&&out[1]===1?1+.16*(1-smoothstep(f,.12,.36)):1)*tip+.0002
   const a0=p.clone(),b0=w.clone(),c0=q.clone()
   rings.push(a=>{const o=a0.clone().addScaledVector(c0,radius*sin(a)).addScaledVector(b0,radius*.94*cos(a));return [o.x,o.y,o.z]})
  }
  skinOver(rings,14,j=>{const f=j<.75?j/.75*.9:.9+.1*Math.sin((j-.7)/.3*PI/2);return .55*smoothstep(f,.82,1)+.3*lengths.slice(1,-1).reduce((m,l)=>max(m,Math.exp(-(((f-l)/.03)**2))),0)})
  // The nail sits on the back of the last bone.
  if(!nailed)return
  const f=.895,p=c.getPoint(f);c.getTangent(f,t);w.crossVectors(side,t).normalize()
  const back=w.clone(),g=new T.SphereGeometry(1,10,8)
  g.scale(r*.56,r*.66,r*.16)
  const X=new V(...at(...side.toArray())),Y=new V(...at(...t.toArray())),Z=new V(...at(...back.toArray()))
  g.applyMatrix4(new T.Matrix4().makeBasis(X,Y,Z))
  p.addScaledVector(back,r*.7)
  g.translate(...at(p.x,p.y,p.z))
  if(new V().crossVectors(X,Y).dot(Z)<0){const x=g.index.array;for(let i=0;i<x.length;i+=3)[x[i],x[i+1]]=[x[i+1],x[i]]}
  add(g,new T.Color(0xf0c9b4))
 }
 fingers.forEach(([u,v,r,bones],i)=>{
  let a=0,x=u,n=-.001
  const points=[[u-.034,v*.93,-.001],[x,v,n]],closed=pose.bends[i][0]>.4
  bones.forEach((l,j)=>{
   a+=pose.bends[i][j]
   // Fingers spread a little when loose and close up in a fist.
   const y=v*(closed?1-.03*(j+1):1+.035*(j+1))
   x+=l*cos(a);n+=l*sin(a);points.push([x,y,n])
  })
  finger(points,r,true,[0,1,0])
 })
 finger(pose.thumb,pose.thick??.0122,true,pose.nail??[.25,.35,-.9])
 return mergeGeometries(list)
}

// One such hand by itself, in the colour of a glove. Fingertips along -y, the
// index finger towards z, the palm looks to -x for the hand s=1.
// Another material may use the colours of the skin instead.
export const glove=(s,name,color,material)=>new T.Mesh(build(s,poses[name],color),material??new T.MeshStandardMaterial({color,roughness:.85}))

// Replaces both hands. hold(name) picks a pose, turn() leads a wrist.
// Below rolled sleeves the arm stays bare, without a cuff. bent is for wrists that
// bend a lot, every hand then starts right at the joint.
export function hands(root,skin=0xe6b294,{kinds=['loose','rope','bowl'],bare=false,bent=false}={}){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const linen=new T.MeshStandardMaterial({color:0xefe4cb,roughness:.95,side:T.DoubleSide})
 const list=[-1,1].map(s=>{
  const old=root.getObjectByName('hand'+s),elbow=root.getObjectByName('forearm'+s).parent
  if(!bare)old.visible=false
  // The bare forearm must not show through the sleeve when the arm is bent.
  if(!bare)root.getObjectByName('forearm'+s).scale.set(.86,1,.86)
  const wrist=new T.Group()
  wrist.position.copy(wristAt(s));elbow.add(wrist)
  const shapes=Object.fromEntries(Object.entries(poses).filter(([name])=>kinds.includes(name)&&(s===1||name==='loose'||name==='rope'||name==='pinch'||name==='card'||name==='pray')).map(([name,pose])=>{
   const m=new T.Mesh(build(s,bent?{...pose,bent}:pose,skin),material)
   m.castShadow=m.receiveShadow=true;m.visible=name==='loose'
   wrist.add(m)
   return [name,m]
  }))
  // A gathered cuff closes the sleeve above the wrist.
  const ring=(r1,r2,h,y,z)=>{
   const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,24,1,true),linen)
   m.position.set(.007*s,y,z);m.rotation.x=-.19;m.receiveShadow=true;elbow.add(m)
  }
  if(!bare){ring(.047,.041,.03,-.287,.0575);ring(.041,.0475,.014,-.308,.0615)}
  return {s,elbow,wrist,shapes,old}
 })
 const inverse=new T.Quaternion(),straight=new T.Quaternion(),basis=new T.Matrix4(),x=new V(),y=new V(),z=new V()
 function hold(name,only){
  for(const {s,wrist,shapes} of list){
   if(only&&s!==only)continue
   for(const n in shapes)shapes[n].visible=n===name
   wrist.rotation.set(0,0,0)
  }
 }
 // Gives the hands of the shared model back, or takes them away again.
 function show(on){for(const {wrist,old} of list){wrist.visible=on;old.visible=!on}}
 // Fingers along `along`, the index finger towards `up`, both in the world.
 // amount below 1 turns the wrist only part of the way.
 function turn(along,up,s=1,amount=1){
  const {elbow,wrist}=list[s>0?1:0]
  y.copy(along).normalize().negate()
  z.copy(up).addScaledVector(y,-up.dot(y)).normalize()
  x.crossVectors(y,z)
  wrist.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
  elbow.getWorldQuaternion(inverse).invert()
  wrist.quaternion.premultiply(inverse)
  if(amount<1)wrist.quaternion.slerp(straight,1-amount)
 }
 return {hold,turn,show,wrist:list[1].wrist,wrists:{'-1':list[0].wrist,1:list[1].wrist}}
}
