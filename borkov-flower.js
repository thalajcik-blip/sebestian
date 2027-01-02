// The passion flower of chapter V. In spring it blooms on the vine by Verunka's
// window, and while she names them the player finds four things in it: the ring
// of threads, the three styles, the five anthers and the pointed leaves. The
// finger, the mouse or the arrows point, nothing can be wrong and the order is
// free. What each part is called follows the old reading of the flower.
import * as T from 'three'
import {masonry,dice} from './brno-masonry.js'

const {sin,cos,PI,max,min,hypot,sqrt}=Math,{lerp,smoothstep,damp}=T.MathUtils,V=T.Vector3
// borkov-room.js borrows the leaf from here, so its floor and who names the
// parts come as arguments. Its middle and where it looks, metres in the room.
export const bloomAt=[-1.0,1.33,2.36],faces=[-1.42,1.52,1.2]
const size=.058
// One leaf of five pointed lobes, hanging from its stalk at the origin.
export function leafBlade(curve=4){
 const lobes=new T.Shape()
 lobes.moveTo(0,0);for(const [a,l] of [[-2.05,.62],[-1.05,.9],[0,1.12],[1.05,.9],[2.05,.62]]){const at=(q,r)=>[r*sin(a+q),-r*cos(a+q)];lobes.lineTo(...at(-.42,.3));lobes.quadraticCurveTo(...at(-.34,l*.72),...at(0,l));lobes.quadraticCurveTo(...at(.34,l*.72),...at(.42,.3))}
 const blade=new T.ShapeGeometry(lobes,curve),q=blade.attributes.position
 for(let i=0;i<q.count;i++)q.setZ(i,.22*hypot(q.getX(i),q.getY(i))**2-.1*Math.abs(q.getX(i)))
 blade.computeVertexNormals();return blade
}
const parts={
 koruna:{says:'Trnová koruna.',voice:['flower',0,1.3,.8],label:'Věnec vláken – trnová koruna',hint:'Najdi věnec modrých vláken.'},
 hreby:{says:'Tři hřeby.',voice:['flower',1.57,2.62,6.5],label:'Tři hlavičky – tři hřeby',hint:'Hledej tři tmavé hlavičky uprostřed.'},
 rany:{says:'Pět ran.',voice:['flower',2.82,3.76,3.9],label:'Pět prašníků – pět ran',hint:'Najdi pět žlutých prašníků.'},
 kopi:{says:'A tohle je kopí.',voice:['flower',3.77,5.86,2.9],label:'Špičatý list – kopí',hint:'Najdi špičatý zelený list.'}
}
export const names=Object.keys(parts)

export function passion({scene,cam,area,hint,audio,level,ve}){
 const root=new T.Group(),flower=new T.Group(),rand=dice(613);root.visible=false;scene.add(root);root.add(flower)
 flower.position.set(bloomAt[0],level+bloomAt[1],bloomAt[2]);flower.lookAt(faces[0],level+faces[1],faces[2]);flower.scale.setScalar(size)
 const restingAngle=flower.rotation.z
 const mesh=(name,k)=>{
  // Each part has a surface of its own, so that it can light up alone.
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,emissive:0xffc65a,emissiveIntensity:0}),g=k.build(flower,false)
  g.traverse(o=>{if(o.isMesh)o.material=m});g.name=name;return m
 }
 const shine={},points={},tint=new T.Color(),painted=(g,paint)=>{
  const p=g.attributes.position,c=new Float32Array(3*p.count);for(let i=0;i<p.count;i++){paint(tint,p.getX(i),p.getY(i),p.getZ(i));tint.toArray(c,3*i)}
  g.setAttribute('color',new T.BufferAttribute(c,3));return g
 }
 // ---- Ten petals, every other one with a green tip.
 {
  const k=masonry(),cream=new T.Color(0x9c9a8c),green=new T.Color(0x7d9560),deep=new T.Color(0x77756a)
  for(let i=0;i<10;i++){
   const a=i*PI/5,g=new T.PlaneGeometry(1,1,8,14),p=g.attributes.position,back=i%2
   for(let j=0;j<p.count;j++){const u=p.getX(j)*2,t=p.getY(j)+.5,w=.2*sqrt(max(0,sin(PI*min(1,.1+.88*t))))*(back?1.04:.94);p.setXYZ(j,u*w,.12+.92*t,-.05-.05*back-.16*t*t+.07*u*u*(1-.5*t)+.012*sin(u*8+i))}
   painted(g,(c,x,y)=>{const t=(y-.12)/.92;c.copy(cream).lerp(deep,.35*(.5+.5*sin(x*70))*(1-t)).lerp(green,back?.8*smoothstep(t,.72,1):.1)})
   g.computeVertexNormals();g.rotateZ(a);k.put('stone',g)
  }
  k.stick('stone',0x5d7a34,[0,0,-.1],[.1,-.35,-.9],.06,.05,8);k.ball('stone',0x6d8a44,0,0,-.08,.17,.17,.09)
  mesh('okvetni',k)
 }
 // ---- The ring of threads: dark at the root, white, blue at the tips.
 {
  const k=masonry(),dark=new T.Color(0x3a1f49),pale=new T.Color(0xb9b6bd),blue=new T.Color(0x3d49a0)
  for(const [n,from,to,up,w] of [[84,.17,.76,.07,.014],[64,.17,.52,.13,.013],[46,.15,.26,.2,.012]])for(let i=0;i<n;i++){
   const a=(i+.5*(n%3))/n*2*PI+.03*(rand()-.5),l=to*(.95+.09*rand()),g=new T.PlaneGeometry(1,1,1,7),p=g.attributes.position
   for(let j=0;j<p.count;j++){const u=p.getX(j)*2,t=p.getY(j)+.5;p.setXYZ(j,u*w*(1-.55*t)+.012*sin(t*7+i)*t,lerp(from,l,t),up*sin(PI*min(1,t*.8+.05))+.05*t*t)}
   painted(g,(c,x,y)=>{const r=y;c.copy(dark).lerp(pale,smoothstep(r,.3,.36)).lerp(blue,smoothstep(r,.5,.6))})
   g.computeVertexNormals();g.rotateZ(a);k.put('stone',g)
  }
  shine.koruna=mesh('koruna',k);points.koruna=[.17,...Array.from({length:30},(_,i)=>[.6*cos(i*PI/15),.6*sin(i*PI/15),.08])]
 }
 // ---- The column with five anthers, the seed box and the three styles on top.
 {
  const k=masonry();points.rany=[.15]
  k.stick('stone',0x8f9a56,[0,0,0],[0,0,.36],.05,.042,10)
  for(let i=0;i<5;i++){
   const a=i*2*PI/5+.32,r=.37,x=r*cos(a),y=r*sin(a),g=new T.SphereGeometry(1,14,10).scale(.115,.045,.03).rotateX(.25).translate(0,r,.31)
   k.put('stone',new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,.33],[.5*x,.5*y,.39],[x,y,.335]].map(p=>new V(...p))),12,.018,6),0x93a35a)
   k.put('stone',painted(g.rotateZ(a-PI/2),(c,x,y,z)=>c.set(z>.315?0xb98a1c:0x8a8f36)));points.rany.push([x,y,.32])
  }
  shine.rany=mesh('rany',k)
 }
 {
  const k=masonry();points.hreby=[.12,[0,0,.5]]
  k.ball('stone',0x77893f,0,0,.43,.082,.082,.105,14)
  for(let i=0;i<3;i++){
   const a=i*2*PI/3+PI/2,x=.25*cos(a),y=.25*sin(a)
   k.put('stone',new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,.52],[.35*x,.35*y,.6],[.75*x,.75*y,.62],[x,y,.57]].map(p=>new V(...p))),14,.02,7),0x4a1f3c)
   k.ball('stone',0x2c1023,x*1.03,y*1.03,.565,.056,.056,.045,12);points.hreby.push([x,y,.57])
  }
  shine.hreby=mesh('hreby',k)
 }
 // ---- Pointed leaves behind it on their stalks.
 {
  const k=masonry(),lit=new T.Color(0x2b4a1c),vein=new T.Color(0x5d7a3a),dim=new T.Color(0x1c3214);points.kopi=[.3]
  for(const [x,y,z,s,turn] of [[-.95,-.62,-.5,1.12,-.75],[.98,-.42,-.55,1.05,.95],[.62,1.12,-.62,.98,2.5],[-.98,.72,-.7,.9,-2.25]]){
   const g=leafBlade(8);painted(g,(c,u,v)=>{const a=Math.atan2(u,-v),r=hypot(u,v),near=min(...[-2.05,-1.05,0,1.05,2.05].map(q=>Math.abs(a-q)*r));c.copy(dim).lerp(lit,.55+.45*sin(r*9+a*4)).lerp(vein,.75*(1-smoothstep(near,.006,.03)))})
   g.scale(s,s,s*.7).rotateX(-.22).rotateZ(turn).translate(x,y,z);k.put('stone',g)
   k.stick('stone',0x3f5a26,[x,y,z],[.12*x,.12*y-.1,-.75],.024,.028,6)
   for(const [a,l] of [[0,1],[0,.55],[-1.05,.75],[1.05,.75]]){const u=sin(a)*l*s,v=-cos(a)*l*s;points.kopi.push([x+u*cos(turn)-v*sin(turn),y+u*sin(turn)+v*cos(turn),z])}
  }
  shine.kopi=mesh('kopi',k)
 }

 // Fine rings follow the actual parts, so children can count the three and five.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.beginPath();ctx.arc(64,64,53,0,2*PI)
 ctx.strokeStyle='#58330f';ctx.lineWidth=12;ctx.stroke()
 ctx.strokeStyle='#ffed9d';ctx.lineWidth=7;ctx.stroke()
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const marks={}
 for(const id of names){
  const material=new T.SpriteMaterial({map:texture,transparent:true,opacity:0,depthTest:false,depthWrite:false})
  const spots=id==='koruna'?[[0,0,.08]]:points[id].slice(1).filter((_,i)=>id==='kopi'?i%4===1:id!=='hreby'||i!==0)
  const diameter={koruna:1.88,hreby:.205,rany:.335,kopi:.46}[id]
  for(const p of spots){
   const ring=new T.Sprite(material);ring.position.set(...p);ring.scale.setScalar(diameter);ring.renderOrder=8;flower.add(ring)
  }
  marks[id]=material
 }

 // ---- The game.
 const found=[],queue=[],mouse=new T.Vector2(9,9),at=new V(),side=new V(),right=new V(),n=new V()
 let phase='',since=0,idle=0,chosen=null,line=null,resolve=null,missed=false
 const left=()=>names.filter(o=>!found.includes(o))
 const progress=text=>hint(found.length+' / '+names.length+'  ·  '+text)
 const prompt=()=>progress(found.length?'Hledej dál na květu i listech.':'Najdi čtyři znamení na květu a listech.')
 function explain(){
  const id=queue.shift(),part=parts[id]
  line={id,text:part.says,voice:part.voice,from:since+.12,end:since+max(2,part.voice[2]-part.voice[1]+.5)}
  if(!missed)progress(part.label)
 }
 // The part that lies closest to a point on the screen, or null.
 function under(minimum=0){
  let best=1,id=null;right.setFromMatrixColumn(cam.matrixWorld,0)
  for(const o of names){
   const [r,...list]=points[o]
   for(const p of list){
    at.set(...p).applyMatrix4(flower.matrixWorld);side.copy(at).addScaledVector(right,r*size).project(cam);at.project(cam)
    const radius=hypot((side.x-at.x)*cam.aspect,side.y-at.y)*1.3
    const d=hypot((at.x-mouse.x)*cam.aspect,at.y-mouse.y)/max(radius,minimum)
    const distance=found.includes(o)?d*1.35:d
    if(distance<best){best=distance;id=o}
   }
  }
  return id
 }
 const place=e=>{const r=area.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)}
 function take(id){
  if(phase!=='find')return
  if(!id||found.includes(id)){
   missed=true;progress((id?'To už máš. ':'')+parts[left()[0]].hint)
   return
  }
  found.push(id);audio.discovery(true);idle=0;missed=false;chosen=null
  // Accept taps immediately but never cut off another explanation.
  queue.push(id)
  if(!line)explain()
  else progress(parts[id].label)
  if(found.length===names.length)phase='close'
 }
 area.addEventListener('pointermove',e=>{if(phase==='find'){place(e);chosen=e.pointerType==='mouse'?under():null}})
 area.addEventListener('pointerdown',e=>{if(phase==='find'&&e.isPrimary&&e.button===0){place(e);take(under(e.pointerType==='mouse'?0:36/area.clientHeight))}})
 addEventListener('keydown',e=>{
  if(phase!=='find'||area.hidden||e.repeat)return
  const way={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.code]
  if(way){e.preventDefault();const list=left(),i=list.indexOf(chosen);chosen=list[i<0?(way>0?0:list.length-1):(i+way+list.length)%list.length];idle=0;missed=false;progress('Potvrď výběr klávesou Enter.')}
  if(e.code==='Enter'||e.code==='Space'){e.preventDefault();take(chosen)}
 })
 // ---- Before it opens: a pale green bud held by its three small leaves.
 const bud=new T.Group();bud.visible=false;flower.add(bud)
 {
  const k=masonry(),pale=new T.Color(0x66783a),rib=new T.Color(0x3a5220),tip=new T.Color(0x8e8c70)
  k.put('stone',painted(new T.SphereGeometry(.25,24,18).scale(1,1,1.75),(c,x,y,z)=>c.copy(rib).lerp(pale,.5+.5*Math.abs(sin(2.5*Math.atan2(y,x)))).lerp(tip,smoothstep(z,.2,.44))).translate(0,0,.3))
  for(let i=0;i<3;i++){const g=new T.SphereGeometry(.21,14,10).scale(.72,.14,1.2).translate(0,.2,.14).rotateZ(i*2*PI/3+.3);k.put('stone',g,0x35501f)}
  k.stick('stone',0x5d7a34,[0,0,0],[.1,-.35,-.9],.05,.05,8);k.build(bud,false)
 }
 const blossom=flower.children.filter(o=>o!==bud&&o.name!=='kopi')
 return {
  root,found,
  closed(on){bud.visible=on;for(const o of blossom)o.visible=!on},
  // One point of a part in the room.
  spot:id=>new V(...points[id].at(-1)).applyMatrix4(flower.matrixWorld),
  show(on){root.visible=on},
  start(done){found.length=queue.length=0;missed=false;phase='find';since=idle=0;chosen=null;line={text:'Je v ní schované celé umučení. Najdete ho?',voice:['games-verunka',6.53,9.8,5],from:.4,end:4};resolve=done;prompt()},
  stop(){phase='';chosen=line=null;queue.length=0;for(const id of names)marks[id].opacity=0;hint('')},
  // E points at what the arrows have chosen, otherwise it moves on.
  get prompt(){return phase==='find'&&chosen&&!found.includes(chosen)?'Ukázat':'Přeskočit'},
  press(){if(phase==='find'&&chosen&&!found.includes(chosen))take(chosen);else if(phase)resolve?.()},
  cue(){return line&&since>=line.from&&since<line.end?[0,ve,line.text,line.voice]:undefined},
  update(dt,t){
   if(!root.visible)return
   since+=dt
   if(line&&since>=line.end){
    line=null
    if(queue.length)explain()
    else if(phase==='close'){resolve?.();return}
    else if(!missed)prompt()
   }
   if(phase==='find'&&!line){
    idle+=dt
    if(idle>5&&idle-dt<=5&&!missed)progress(parts[left()[0]].hint)
   }
   const waits=phase==='find'&&(missed||idle>5)?left()[0]:null
   for(const o of names){
    const focus=chosen===o&&!found.includes(o),speaking=line?.id===o&&!missed
    const pulse=.5+.5*sin(t*3.2)
    const goal=!phase?0:speaking?.35:found.includes(o)?.075:focus?.26:waits===o?.08+.17*pulse:0
    const alpha=(!phase?0:speaking||focus?1:waits===o?.45+.5*pulse:0)*(o==='koruna'?.55:1)
    marks[o].opacity=damp(marks[o].opacity,alpha,12,dt)
    // The anthers are yellow by themselves and have to glow more.
    shine[o].emissiveIntensity=damp(shine[o].emissiveIntensity,goal*(o==='rany'?2.4:1),7,dt)
   }
   flower.rotation.z=restingAngle+.025*(1-cos(t*1.1))
  },
  view(t=0,back=1){
   if(phase){cam.fov=cam.aspect<.8?58:49;cam.updateProjectionMatrix()}
   flower.getWorldDirection(n)
   const far=.21*max(1,.98/cam.aspect)*back
   cam.position.copy(flower.position).addScaledVector(n,far);cam.position.x-=.03+.008*sin(t*.4);cam.position.y+=.022+.005*sin(t*.53)
   // Keep the centre above the dialogue on shorter screens.
   cam.up.set(0,1,0);cam.lookAt(flower.position.x,flower.position.y-(phase?.013*smoothstep(cam.aspect,.9,1.35):0),flower.position.z)
  }
 }
}
