// "Růžence": ten beads and a cross on a thread, three times. The needle follows
// the finger over a board on her knees and every bead it touches slides down to
// the others. On the second, bad day one bead falls and the dog has to bring it.
// The kreutzers ring in the mug, whose bottom can always be seen.
import * as T from 'three'
import {level,inside} from './borkov-room.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {masonry} from './brno-masonry.js'
import {cover} from './borkov-verunka.js'

const {sin,cos,PI,abs,min,max,hypot}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils,V=T.Vector3
// On the board a goes to her right and b away from her, metres from the middle.
const middle=[-1.6,inside.bed[1]],y=level+.752,radius=.205,size=.0115
// The mug stands on the sill, between the seeds and the passion flower.
export const mugAt=[-1.36,.945,2.44],payment=[6,6,7]
const palettes=[[0xd89a54,0xbd7839,0xe2ae71],[0x673a23,0x552c1d,0x844b30],[0xb85937,0x934025,0xd17c42]]
const count=10,length=.4,links=44

export function beads({scene,cam,girl,audio,voice,touch,hint,area}){
 const root=new T.Group();root.visible=false;scene.add(root)
 {
  // A round board with a rim, worn smooth, on the blanket.
  const k=masonry();k.turned('wood',0x8f6f4a,middle[0],y-.03,middle[1],[[0,0],[radius+.012,0],[radius+.022,.012],[radius+.02,.034],[radius+.008,.034],[radius+.004,.019],[0,.019]],48)
  k.build(root,false)
 }
 const mug=new T.Group();scene.add(mug);mug.visible=false
 {
  const k=masonry();k.turned('stone',0x7c5a3c,0,0,0,[[0,0],[.04,0],[.047,.02],[.048,.062],[.044,.062],[.043,.02],[.036,.008],[0,.008]],30);k.put('stone',new T.TorusGeometry(.0175,.005,7,16,PI).scale(1,1.37,1).rotateZ(-PI/2).rotateY(PI/2).translate(0,.0385,-.0455),0x7c5a3c);k.turned('stone',0xd7c39a,0,.05,0,[[.0482,0],[.0486,.004],[.048,.006]],30)
  k.build(mug,false)
 }
 // The money: flat coins on the bottom and one button from her mother.
 const total=payment.reduce((a,b)=>a+b),coins=new T.InstancedMesh(new T.CylinderGeometry(.0092,.0092,.0016,18),new T.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:.15}),total),m=new T.Object3D(),tint=new T.Color()
 for(let i=0;i<total;i++){const a=i*2.4,r=.027*Math.sqrt(((i*7)%total)/total);m.position.set(r*cos(a),.0095+.0017*(i/7|0)+.0004*(i%3),r*sin(a));m.rotation.set(.12*sin(i*3),i,.12*cos(i*5));m.updateMatrix();coins.setMatrixAt(i,m.matrix);coins.setColorAt(i,tint.set(i%4?0xa05c36:0x7d4528))}
 coins.count=0;coins.frustumCulled=false;mug.add(coins)
 const button=new T.Mesh(new T.CylinderGeometry(.0078,.0078,.003,16),new T.MeshStandardMaterial({color:0xe6dcc6,roughness:.6}));button.position.set(.016,.0105,.02);mug.add(button)

 const disk=new T.Mesh(new T.CircleGeometry(radius+.004,48).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x99774d,roughness:.85}))
 disk.position.set(middle[0],y-.0106,middle[1]);root.add(disk)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d');ctx.fillStyle='#ffefd7';ctx.fillRect(0,0,256,256)
 for(let i=0;i<180;i++){
  ctx.strokeStyle=i%4?'#56311418':'#70432238';ctx.beginPath()
  for(let j=0;j<=256;j+=4)ctx.lineTo(j,i*1.45+2*sin(j*.033+i*.06)+4*sin(j*.012+i*.1))
  ctx.stroke()
 }
 disk.material.map=new T.CanvasTexture(canvas);disk.material.map.colorSpace=T.SRGBColorSpace
 // Both ends of the hole through each bead, on its axis z.
 const holes=new T.InstancedMesh(mergeGeometries([1,-1].map(s=>{const g=new T.CircleGeometry(.0034,12);if(s<0)g.rotateY(PI);return g.translate(0,0,s*size*1.004)})),new T.MeshBasicMaterial({color:0xffffff}),count)
 const shadows=new T.InstancedMesh(new T.CircleGeometry(.013,12).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.27,depthWrite:false,color:0x392012}),count)
 holes.frustumCulled=shadows.frustumCulled=false;root.add(holes,shadows)
 const wood=new T.MeshStandardMaterial({roughness:.55,color:0xffffff}),balls=new T.InstancedMesh(new T.SphereGeometry(size,18,12).rotateX(PI/2),wood,count);balls.frustumCulled=false;root.add(balls)
 const cross=new T.Group();root.add(cross)
 {const k=masonry();k.box('wood',0x5d3a22,0,0,0,.011,.008,.062);k.box('wood',0x5d3a22,0,0,-.012,.036,.008,.011);k.build(cross,false);for(const o of cross.children[0].children)o.position.z=.026}
 const needle=new T.Mesh(new T.CylinderGeometry(.0014,.0022,.062,10).rotateX(PI/2).translate(0,0,-.031),new T.MeshStandardMaterial({color:0x788898,roughness:.22,metalness:.38}));root.add(needle)
 const shine=new T.MeshBasicMaterial({color:0xfff8dc})
 const gleam=new T.Mesh(new T.CylinderGeometry(.00055,.00055,.054,6).rotateX(PI/2),shine)
 gleam.position.set(0,.00185,-.029);needle.add(gleam)
 const eye=new T.Mesh(new T.TorusGeometry(.002,.00065,6,14).rotateX(PI/2),shine)
 eye.position.z=-.062;needle.add(eye)
 const falling=new T.Mesh(coins.geometry,new T.MeshStandardMaterial({color:0xd08b4d,roughness:.36}))
 falling.visible=false;mug.add(falling)
 const cord=new T.BufferGeometry(),strip=new T.Mesh(cord,new T.MeshStandardMaterial({color:0xe9dfc6,roughness:.9,side:T.DoubleSide}))
 {const index=[];for(let i=0;i<links-1;i++)index.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);cord.setAttribute('position',new T.BufferAttribute(new Float32Array(6*links),3));cord.setAttribute('normal',new T.BufferAttribute(Float32Array.from({length:6*links},(_,i)=>+(i%3===1)),3));cord.setIndex(index)}
 strip.frustumCulled=false;root.add(strip)
 // The knot at its end keeps the beads on.
 const knot=new T.Mesh(new T.IcosahedronGeometry(.0036,1),strip.material);root.add(knot)
 // What is done lies beside the board.
 const work=[balls,holes,strip,knot,cross,shadows]
 const done=palettes.map((palette,i)=>{const g=new T.Group(),k=masonry();for(let j=0;j<count;j++){const a=-PI/2+.5+(2*PI-1)*j/(count-1);k.ball('wood',palette[j%3],.036*cos(a),0,.046*sin(a),size*.9,size*.9,size*.9,10)}k.box('wood',0x5d3a22,0,0,-.074,.009,.007,.05);k.box('wood',0x5d3a22,0,0,-.066,.03,.007,.009);k.put('plaster',new T.TorusGeometry(1,.02,5,40).rotateX(PI/2).scale(.036,.05,.046),0xe9dfc6);k.build(g,false);g.position.set(middle[0]-.09+.13*i,level+cover(middle[0]-.09+.13*i,-.31)+.016,middle[1]-.31);g.userData.rest=g.position.clone();g.rotation.y=.5+i;g.visible=false;root.add(g);return g})

 const goal=[0,0],tip=[0,-.12],aim=[0,1],chain=[],list=[],keys=new Set(),ray=new T.Raycaster(),mouse=new T.Vector2(),plane=new T.Plane(new V(0,1,0),-y),hit=new V()
 let round=0,phase='idle',since=0,clock=0,holds=false,resolve=null,lost=-1,crossed=0,paid=0,step=length/(links-1),fallen=new V()
 const world=(a,b,out,up=0)=>out.set(middle[0]+b,y+up,middle[1]+a)
 function find(e){const r=area.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mouse,cam);if(!ray.ray.intersectPlane(plane,hit))return;let a=hit.z-middle[1],b=hit.x-middle[0];const l=hypot(a,b),k=l>radius-.012?(radius-.012)/l:1;goal[0]=a*k;goal[1]=b*k}
 const active=()=>phase==='thread'
 area.addEventListener('pointerdown',e=>{if(!active())return;holds=true;area.setPointerCapture?.(e.pointerId);find(e)});area.addEventListener('pointermove',e=>{if(active()&&(holds||e.pointerType==='mouse'))find(e)});for(const n of ['pointerup','pointercancel'])area.addEventListener(n,()=>{holds=false})
 const codes={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}
 addEventListener('keydown',e=>{if(phase!=='idle'&&codes[e.code]){keys.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>keys.delete(e.code))
 const hints=['Provleč jehlu všemi zrnky.','Zlý den. Prsty se třesou.','Ještě jeden.']
 function lay(){
  let seed=[41,977,2203][round];const rand=()=>(seed=seed*16807%2147483647)/2147483647
  list.length=0
  for(let i=0;i<count;i++){let a,b,tries=0;do{const t=rand()*2*PI,r=.17*Math.sqrt(.06+.94*rand());a=r*cos(t);b=r*sin(t)}while(tries++<200&&(list.some(o=>hypot(o.a-a,o.b-b)<.052)||hypot(a,b+.12)<.05||hypot(a-crossAt[0],b-crossAt[1])<.06));list.push({a,b,on:-1,s:0,yaw:rand()*2*PI})}
  list.forEach((o,i)=>balls.setColorAt(i,tint.set(palettes[round][i%3])));balls.instanceColor.needsUpdate=true
  goal[0]=tip[0]=0;goal[1]=tip[1]=-.13;chain.length=0;for(let i=0;i<links;i++)chain.push([.0+.12*sin(i*.16),-.13-.02*sin(i*.3)-.0012*i])
  work.forEach(o=>o.visible=true);crossed=0;lost=-1;since=0;phase='thread';done.forEach((g,i)=>g.visible=i<round);cross.visible=true;hint(`Růženec ${round+1} ze 3 · ${hints[round]}`);girl.hold('work')
 }
 const threaded=()=>list.filter(o=>o.on>=0).length
 function catchBead(i){
  const o=list[i]
  // On the bad day the sixth one slips out of her fingers, once.
  if(round===1&&lost<0&&threaded()===5){lost=i;phase='lost';since=0;world(o.a,o.b,fallen,size);hint('Zrnko spadlo.');voice.click('bead',1.2);return}
  o.on=threaded();o.s=0;o.age=0;voice.thread(1)
  if(o.on<count-1)hint(`Růženec ${round+1} ze 3 · Zrnka ${o.on+1}/${count}`)
 }
 // A point on the thread, s metres behind the needle.
 function along(s,out){const f=clamp(s/step,0,links-1.001),i=f|0,t=f-i;out[0]=lerp(chain[i][0],chain[i+1][0],t);out[1]=lerp(chain[i][1],chain[i+1][1],t);return out}
 const ringed=(i,out)=>{const a=-PI/2+.42+(2*PI-.84)*i/(count-1);out[0]=.062*cos(a);out[1]=.02+.078*sin(a);return out},q=[0,0],w=[0,0],ends=[[0,0],[0,0]],toward=new V(),ahead=new V(0,0,1)
 return {
  root,mug,spot:(a,b)=>world(a,b,new V()),get crossed(){return crossed},crossAt,
  get phase(){return phase},get round(){return round},get since(){return since},list,goal,get paid(){return coins.count},
  show(on){root.visible=on;if(!on){keys.clear();holds=false;phase='idle';hint('')}},
  // The mug with what has been earned so far, wherever a scene wants it.
  money(at,n=total){mug.visible=!!at;if(at){mug.position.set(at[0],level+at[1],at[2]);coins.count=n}},
  start(done){round=0;resolve=done;this.money(mugAt,0);lay()},
  // The dog is back with the bead.
  returned(){const o=list[lost];o.a=.1;o.b=-.05;lost=99;phase='thread';hint('Trochu mokré, ale celé.');audio.discovery(true)},
  skip(){if(phase==='thread'){hint('');list.forEach((o,i)=>{if(o.on<0){o.on=i;o.s=0;o.age=0}});list.sort((a,b)=>a.on-b.on).forEach((o,i)=>o.on=i);if(lost<0)lost=99;crossed=1;phase='close';since=0}else if(phase==='close'||phase==='pay')since=99},
  view(){
   const f=phase==='pay'?smoothstep(since,0,.7)*(1-smoothstep(since,2.6,3.2)):0,far=max(1,.98/cam.aspect),[mx,my,mz]=mugAt
   const look=hit.set(lerp(middle[0]-.05,mx,f),lerp(y-.02,level+my+.02,f),lerp(middle[1],mz,f)),from=new V(lerp(-.36,-.1,f),lerp(.5,.27,f),lerp(0,-.02,f)).multiplyScalar(lerp(far,max(1,far*.7),f)).add(look)
   if(phase==='lost'){
    const t=min(1,since/1.1),f=smoothstep(t,0,.44)
    look.lerp(toward.set(fallen.x+.12*t,max(level+.23,fallen.y-max(0,t-.4)**2*2.2),fallen.z-.62*t),f)
    from.lerp(new V(-.28,.39,.04).multiplyScalar(far).add(look),f)
   }
   from.y=min(from.y,level+2.02);from.x=max(from.x,-2.75);cam.position.copy(from);cam.up.set(0,1,0);cam.lookAt(look)
  },
  update(dt){
   if(!root.visible)return
   clock+=dt;since+=dt
   if(active()&&keys.size){let a=0,b=0;for(const k of keys){a+=codes[k][0];b+=codes[k][1]}const l=hypot(a,b)||1;goal[0]=clamp(goal[0]+a/l*.3*dt,-.19,.19);goal[1]=clamp(goal[1]+b/l*.3*dt,-.19,.19);const r=hypot(...goal);if(r>.193){goal[0]*=.193/r;goal[1]*=.193/r}}
   const shaky=active()&&round===1?.0065:0,x=tip[0],z=tip[1]
   if(active()||phase==='lost'){
    tip[0]=damp(tip[0],goal[0]+shaky*(sin(clock*24)+sin(clock*39)),13,dt);tip[1]=damp(tip[1],goal[1]+shaky*(sin(clock*31+1)+sin(clock*43)),13,dt)
    const dx=tip[0]-x,dy=tip[1]-z,l=hypot(dx,dy);if(l>.0006){aim[0]=damp(aim[0],dx/l,12,dt);aim[1]=damp(aim[1],dy/l,12,dt)}
   }
   if(active()){
    list.forEach((o,i)=>{if(phase==='thread'&&o.on<0&&hypot(o.a-tip[0],o.b-tip[1])<.0165)catchBead(i)})
    if(phase==='thread'&&threaded()===count){
     if(!crossed&&since>0){crossed=.5;hint('A nakonec křížek.')}
     if(crossed===.5&&hypot(tip[0]-crossAt[0],tip[1]-crossAt[1])<.026){crossed=1;phase='close';since=0;voice.thread(1);audio.discovery(true);hint('')}
    }
   }
   // The thread trails behind the needle.
   chain[0][0]=tip[0]-aim[0]*.058;chain[0][1]=tip[1]-aim[1]*.058
   for(let i=1;i<links;i++){const [a,b]=chain[i-1],c=chain[i],dx=c[0]-a,dy=c[1]-b,l=hypot(dx,dy)||1e-6;if(l>step){c[0]=a+dx/l*step;c[1]=b+dy/l*step}const r=hypot(...c);if(r>radius-.006){c[0]*=(radius-.006)/r;c[1]*=(radius-.006)/r}}
   const closing=phase==='close'?smoothstep(since,0,1.1):phase==='pay'?1:0
   list.forEach((o,i)=>{
    let up=y+size-.0105,s=1
    const near=active()&&o.on<0?1-smoothstep(hypot(o.a-tip[0],o.b-tip[1]),.017,.055):0
    holes.setColorAt(i,tint.set(near>.3?0xffdc83:0x291409))
    toward.set(sin(o.yaw),.8,cos(o.yaw))
    if(near){
     const angle=Math.atan2(tip[1]-o.b,tip[0]-o.a)
     toward.lerp(hit.set(sin(angle),1,cos(angle)),near)
    }
    if(o.on>=0){
     o.age+=dt
     const end=length-.012-o.on*size*2
     o.s=min(end,o.s+dt*min(.76,9*(end-o.s)+.025))
     along(o.s,q)
     // Travel along the shaft before sliding onto the thread.
     const slide=smoothstep(o.age,0,.14)
     q[0]=lerp(o.a,q[0],slide);q[1]=lerp(o.b,q[1],slide)
     up+=.005*sin(PI*slide)
     if(closing){ringed(o.on,w);q[0]=lerp(q[0],w[0],closing);q[1]=lerp(q[1],w[1],closing)}
     m.position.set(middle[0]+q[1],up,middle[1]+q[0])
     // The hole follows the thread.
     along(max(0,o.s-size),ends[0]);along(o.s+size,ends[1]);let da=ends[0][0]-ends[1][0],db=ends[0][1]-ends[1][1]
     if(closing){ringed(o.on-.5,ends[0]);ringed(o.on+.5,ends[1]);const l=hypot(da,db)||1;da=lerp(da/l,(ends[0][0]-ends[1][0])/.03,closing);db=lerp(db/l,(ends[0][1]-ends[1][1])/.03,closing)}
     toward.set(db,0,da)
    }else if(i===lost&&phase==='lost'){
     // Over the rim, down the blanket and away.
     const t=min(1,since/1.1);m.position.set(fallen.x+.12*t,fallen.y+.05*sin(PI*min(1,t*2.2))-max(0,t-.4)**2*2.2,fallen.z-.62*t);s=t<1?1:0
    }else m.position.set(middle[0]+o.b,up,middle[1]+o.a)
    m.quaternion.setFromUnitVectors(ahead,toward.normalize());m.scale.setScalar(s||1e-4);m.updateMatrix();balls.setMatrixAt(i,m.matrix);holes.setMatrixAt(i,m.matrix);m.rotation.set(0,0,0)
    m.position.y=y-.0102;m.position.x+=.004
    if(hypot(m.position.x-middle[0],m.position.z-middle[1])>radius)m.scale.setScalar(0)
    m.updateMatrix();shadows.setMatrixAt(i,m.matrix)
   });m.scale.setScalar(1);holes.instanceColor.needsUpdate=true;balls.instanceMatrix.needsUpdate=holes.instanceMatrix.needsUpdate=shadows.instanceMatrix.needsUpdate=true
   // The cross waits at the edge of the board and glows when its turn comes.
   {const c=crossed===.5?.004*sin(clock*6)+.004:0;w[0]=0;w[1]=-.075;cross.position.set(middle[0]+lerp(crossAt[1],w[1],closing),y+.001+c,middle[1]+lerp(crossAt[0],w[0],closing));cross.rotation.y=lerp(.6,-PI/2,closing);cross.scale.setScalar(crossed===.5?1.12+.08*sin(clock*6):1)}
   const p=cord.attributes.position;for(let i=0;i<links;i++){
    let [a,b]=chain[i];if(closing){const f=i/(links-1)*(count-1)*.98,e=f|0;ringed(e,q);ringed(min(e+1,count-1),w);a=lerp(a,lerp(q[0],w[0],f-e),closing);b=lerp(b,lerp(q[1],w[1],f-e),closing)}
    const c=chain[min(i+1,links-1)],d=chain[max(i-1,0)],dx=c[0]-d[0],dy=c[1]-d[1],l=hypot(dx,dy)||1,h=.0011
    // It lies on the board and rises to run through the middle of each bead.
    let near=smoothstep(.07-i*step,0,.07);for(const o of list)if(o.on>=0)near=max(near,1-smoothstep(abs(i*step-o.s),size,size*2.6))
    const up=y+lerp(-.0092,size-.0105,max(near,closing))
    p.setXYZ(2*i,middle[0]+b+dx/l*h,up,middle[1]+a-dy/l*h);p.setXYZ(2*i+1,middle[0]+b-dx/l*h,up,middle[1]+a+dy/l*h)
    if(i===links-1)knot.position.set(middle[0]+b,up+.001,middle[1]+a)
   }p.needsUpdate=true
   needle.visible=closing<.05;world(tip[0],tip[1],needle.position,.006);needle.lookAt(hit.set(middle[0]+tip[1]+aim[1],needle.position.y,middle[1]+tip[0]+aim[0]))
   if(phase==='close'&&since<1.1)world(0,.02,done[round].position)
   if(phase==='close'&&since>=1.1){
    const g=done[round],t=smoothstep(since,1.1,1.9)
    work.forEach(o=>o.visible=false);g.visible=true
    world(0,.02,g.position).lerp(g.userData.rest,t);// Clear the rim before lowering the rosary onto the blanket.
    g.position.y=lerp(y,g.userData.rest.y,smoothstep(t,.8,1))+.045*sin(PI*t)
    g.scale.setScalar(lerp(1.6,1,t));g.rotation.y=lerp(PI/2,.5+round,t)
   }
   if(phase==='close'&&since>1.9){phase='pay';since=0;paid=0}
   if(phase==='pay'){
    const had=payment.slice(0,round).reduce((a,b)=>a+b,0),n=min(payment[round],max(0,Math.floor((since-.8)/.24)));
    falling.visible=since>=.8&&n<payment[round]
    if(falling.visible){
     const t=(since-.8)/.24-n
     coins.getMatrixAt(had+n,m.matrix);falling.position.setFromMatrixPosition(m.matrix)
     falling.position.y+=.115*(1-t*t);falling.rotation.x=(1-t)*PI
    }
    if(n>paid){paid=n;coins.count=had+n;voice.coin(.8);hint(`V hrnku · ${coins.count} z ${total} krejcarů`)}
    if(since>3.4){coins.count=had+payment[round];round++;if(round>2){phase='idle';hint('');keys.clear();resolve?.()}else lay()}
   }
   // The right hand leads the needle, the left one steadies the board.
   const gather=phase==='close'?smoothstep(since,0,1.1):phase==='pay'?1:0
   const hand=done[min(round,2)].position
   girl.point([lerp(middle[0]+tip[1],hand.x,gather)-.115,lerp(.752,hand.y-level,gather)+.05,lerp(middle[1]+tip[0],hand.z,gather)+.03],[middle[0]-.13,.76,middle[1]-radius-.03])
  }
 }
}
const crossAt=[.0,.165]
