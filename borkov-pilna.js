// The hands of paní Pilná while she sits: darning over a wooden mushroom, around
// her mug, in her lap, stripping feathers and beside Verunka's hand on the bed.
// Every pose says where the fingers are and how they point, the arms follow.
import * as T from 'three'
import {hands as jointed} from './summer-hands.js'
import {masonry} from './brno-masonry.js'

const {sin,cos,PI,max}=Math,{lerp,smoothstep,damp}=T.MathUtils,V=T.Vector3
// Seconds one stitch takes.
const beat=2.3
export function busy({scene,root,arms,level}){
 const hand=jointed(root,0xecc0a8,{kinds:['loose','rope','pinch'],bare:true});hand.show(true)
 root.userData.palms=[hand.wrists[-1].position,hand.wrists[1].position]
 // For each hand: the wrist in the world, the fingers and the side of the thumb.
 const lead=[-1,1].map(s=>({s,wrist:new V(),along:new V(0,0,1),up:new V(0,1,0),goal:new V(),a:new V(),u:new V()})),x=new V(),y=new V(),z=new V(),n=new V(),look=new V(),grip=new V()
 let r=0,high=.48,fresh=true
 // From her own frame: to her left, up from the floor, forward.
 const own=(o,a,h,f)=>o.set(root.position.x+a*cos(r)+f*sin(r),level+h,root.position.z-a*sin(r)+f*cos(r)),way=(o,a,h,f)=>o.set(a*cos(r)+f*sin(r),h,-a*sin(r)+f*cos(r)).normalize()
 // `at` is what the hand touches: u along the fingers, v to the thumb and n out
 // of the palm, in metres from the wrist.
 function place(s,point,along,up,[u,v,out]){
  const q=lead[s>0?1:0];q.a.copy(along).normalize();z.copy(up).addScaledVector(q.a,-up.dot(q.a)).normalize();q.u.copy(z);y.copy(q.a).negate();x.crossVectors(y,z)
  q.goal.copy(point).addScaledVector(q.a,-u).addScaledVector(z,-v).addScaledVector(x,s*out)
 }
 // ---- The stocking over the mushroom. Its middle is where her fist holds it.
 const work=new T.Group();work.visible=false;scene.add(work)
 {
  const k=masonry(),wool=0x77726a,dark=0x67625a
  // The heel stretched over the cap, gathered into the fist and the leg below.
  k.turned('plaster',wool,0,0,0,[[.019,-.045],[.02,-.02],[.021,.0],[.024,.022],[.04,.044],[.0465,.058],[.046,.068],[.039,.079],[.024,.087],[0,.09]],30)
  const leg=new T.CylinderGeometry(1,1,1,26,18,true),p=leg.attributes.position
  for(let i=0;i<p.count;i++){const t=.5-p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),w=lerp(.02,.043,smoothstep(t,0,.45))*(1+.05*sin(a*5+t*9)*(1-t)+.03*sin(t*31)),d=lerp(.018,.015,t);p.setXYZ(i,w*cos(a),-.04-.17*t,d*sin(a)-.055*smoothstep(t,.15,1)-.004*sin(t*12))}
  leg.computeVertexNormals();k.put('plaster',leg,wool)
  for(let i=0;i<26;i++){const a=i/26*2*PI;k.ball('plaster',i%2?dark:wool,.0435*cos(a),-.2,.0155*sin(a)-.055,.0056,.016,.0036,6)}
  // The toe hangs over the back of her hand.
  k.ball('plaster',wool,.043,.028,-.02,.026,.038,.021,14);k.ball('plaster',dark,.05,-.002,-.023,.019,.022,.016,12)
  // What she has already woven: a small lattice in lighter wool.
  for(let i=0;i<6;i++){const u=-.0135+.0054*i;for(let j=0;j<5;j++){const v=-.0135+.0054*j+.0027,h=o=>.0898-3.6*o*o;k.stick('plaster',0xa9a08d,[u,h(Math.hypot(u,v-.0027)),v-.0027],[u,h(Math.hypot(u,v+.0027)),v+.0027],.0011,.0011,4);if(i<5)k.stick('plaster',0x948a76,[u,h(Math.hypot(u,v))+.0007,v],[u+.0054,h(Math.hypot(u+.0054,v))+.0007,v],.0011,.0011,4)}}
  k.build(work,false)
 }
 const steel=new T.Mesh(new T.CylinderGeometry(.0012,.0007,.052,6).translate(0,-.012,0),new T.MeshStandardMaterial({color:0xe2e2de,roughness:.3,metalness:.7}));steel.visible=false;scene.add(steel)
 // The yarn from the last stitch to the eye of the needle, two crossed strips.
 const knots=15,cord=new T.BufferGeometry(),line=new Float32Array(knots*12),index=[]
 for(let i=0;i<knots-1;i++)for(const k of [0,2]){const a=4*i+k,b=a+4;index.push(a,a+1,b,a+1,b+1,b)}
 cord.setAttribute('position',new T.BufferAttribute(line,3));cord.setAttribute('normal',new T.BufferAttribute(Float32Array.from({length:line.length},(_,i)=>i%3===1?1:0),3));cord.setIndex(index)
 const yarn=new T.Mesh(cord,new T.MeshStandardMaterial({color:0xa9a08d,roughness:.95,side:T.DoubleSide}));yarn.frustumCulled=false;scene.add(yarn)
 const from=new V(),to=new V(),q=new V(),spin=new T.Quaternion(),stem=new V()
 function thread(sag){
  for(let i=0;i<knots;i++){
   const t=i/(knots-1);q.lerpVectors(from,to,t);q.y-=sag*4*t*(1-t);q.addScaledVector(stem,.012*sin(PI*t));const w=.0009,j=12*i
   line.set([q.x-w,q.y,q.z,q.x+w,q.y,q.z,q.x,q.y-w,q.z,q.x,q.y+w,q.z],j)
  }
  cord.attributes.position.needsUpdate=true
 }
 const names={latani:['pinch','rope'],peri:['pinch','pinch']}

 let was='',stitch=0
 return {
  // Runs once a frame before her pose. what: the work, seat: height of the seat,
  // eye: whom she looks at, still: the hands stop, beside: a point on the blanket.
  // Returns the moment of a stitch for its sound.
  update(dt,{what,seat,eye,still,talks,beside}){
   r=root.rotation.y;high=seat;let tick=false,at=eye,heed=.9,extra=null
   if(what!==was){fresh=true;was=what;const [a,b]=names[what]??['loose','loose'];hand.hold(a,-1);hand.hold(b,1)}
   work.visible=steel.visible=yarn.visible=root.visible&&what==='latani'
   if(what==='latani'){
    const before=stitch%beat;if(!still)stitch+=dt;const t=stitch%beat;tick=!still&&before<.32&&t>=.32
    // The mushroom leans towards her, so that she sees the hole.
    own(grip,.03,high+.3,.3);way(stem,-.12,1,-.3)
    work.position.copy(grip);z.set(0,0,1);spin.setFromUnitVectors(y.set(0,1,0),stem);work.quaternion.setFromAxisAngle(y.set(0,1,0),r).premultiply(spin)
    place(1,grip,way(n,-.75,-.1,.62),stem,[.082,0,.031])
    // Under a few threads, through, a long pull and back again.
    const pass=smoothstep(t,.12,.5),pull=smoothstep(t,.62,1.25),back=smoothstep(t,1.45,2.2),out=pull*(1-back),row=.004*((stitch/beat|0)%5-2)
    from.set(row,.0905,.004);work.updateMatrixWorld();work.localToWorld(from)
    own(to,-.075+.05*pass*(1-pull)-.155*out,high+.392-.012*pass*(1-pull)+.13*out,.3+row-.05*out)
    way(n,.85,-.28-.2*out,.12);steel.position.copy(to).addScaledVector(n,.014);steel.quaternion.setFromUnitVectors(y.set(0,-1,0),n)
    place(-1,to,way(q,.78,-.42-.1*out,.3),way(look,.25,.8,.45),[.1,.03,.06])
    thread(lerp(.05,.002,Math.max(out,0))*(1-.7*pass*(1-pull)))
    own(look,.02,high+.36,.32);if(!still&&!talks)at=look;extra={softLook:true,stoop:.07,twist:0};heed=at===look?.95:.9
   }else if(what==='hrnek'){
    for(const s of [-1,1])place(s,own(q,s*.047,.822,.44),way(n,-s*.2,.05,1),way(look,-s*.1,1,.1),[.07,0,.012]);own(look,0,.8,.44);if(!talks)at=look
   }else if(what==='peri'){
    const before=stitch%1.8;if(!still)stitch+=dt;const t=stitch%1.8,go=still?0:smoothstep(t,.2,.7)-smoothstep(t,1.1,1.6)
    place(1,own(q,.03,.865,.35),way(n,-.6,-.3,.6),way(look,-.2,1,.2),[.1,.03,.06]);place(-1,own(q,-.02-.07*go,.875+.1*go,.355),way(n,.6,-.35,.6),way(look,.2,1,.2),[.1,.03,.06])
    own(look,0,.8,.42);if(!still&&!talks)at=look
   }else if(what==='ruka'){
    // The bed is on her left. That hand lies on the blanket next to Verunka's,
    // the other one stays in her lap.
    place(1,q.set(beside.x,beside.y,beside.z),n.set(-1,-.08,.2),look.set(-.15,0,-1),[.07,0,.017]);place(-1,own(q,-.075,high+.165,.27),way(n,.3,-.12,1),way(look,1,.1,-.2),[.07,0,.017]);extra={softLook:true,stoop:.05,twist:.16}
   }else{
    // One hand over the other in her lap.
    place(1,own(q,.035,high+.17,.27),way(n,-.72,-.1,.7),way(look,-.6,.25,-.7),[.07,0,.016]);place(-1,own(q,-.02,high+.198,.285),way(n,.72,-.1,.7),way(look,.6,.25,-.7),[.07,0,.016])
   }
   const k=what==='latani'?18:7
   for(const o of lead)if(fresh){o.wrist.copy(o.goal);o.along.copy(o.a);o.up.copy(o.u)}else{for(const c of ['x','y','z']){o.wrist[c]=damp(o.wrist[c],o.goal[c],k,dt);o.along[c]=damp(o.along[c],o.a[c],k,dt);o.up[c]=damp(o.up[c],o.u[c],k,dt)}}
   fresh=false
   arms.set({only:'arms',hands:[lead[0].wrist,lead[1].wrist],at,heed,...extra})
   return tick
  },
  hide(){work.visible=steel.visible=yarn.visible=false;was=''},
  // After the arms have been posed the wrists turn.
  wrists(){for(const o of lead)hand.turn(o.along,o.up,o.s)}
 }
}
