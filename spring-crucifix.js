// The carved crucifix on the window wall of the Kubínek parlour: painted
// limewood in the folk manner on a dark walnut cross with brass ends.
// The stone cross on the green borrows the figure without the beams.
// The origin is where the beams meet, on the plaster. The room looks along +z.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {sculpt,matter,tint,dice} from './spring-find-models.js?carved'

const {sin,cos,PI,abs,max,min,exp}=Math
const {smoothstep,lerp}=T.MathUtils
const V=T.Vector3
const bump=(x,centre,width)=>exp(-(((x-centre)/width)**2))

// Stack horizontal rings [y, x, z, half width, half depth] into one skin.
// relief(angle, t) pushes the surface out, angle 0 faces the room.
function loft(rings,relief=()=>0,rows=56,sides=40){
 const curves=[0,1,2,3,4].map(k=>new T.CatmullRomCurve3(rings.map((r,i)=>new V(i,r[k],0)),false,'catmullrom',.5))
 const at=(k,t)=>{
  const f=t*(rings.length-1),i=min(rings.length-2,Math.floor(f))
  return curves[k].getPoint((i+(f-i))/(rings.length-1)).y
 }
 const points=[],index=[]
 for(let i=0;i<=rows;i++){
  const t=i/rows,[y,x,z,w,d]=[0,1,2,3,4].map(k=>at(k,t))
  for(let j=0;j<=sides;j++){
   const a=j/sides*2*PI,out=relief(a>PI?a-2*PI:a,t)
   points.push(x+sin(a)*(w+out),y,z+cos(a)*(d+out))
   if(i&&j){
    const q=i*(sides+1)+j,p=q-sides-1
    index.push(p-1,q-1,q,p-1,q,p)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

export function crucifixModel(bare=false){
 const group=new T.Group(),wood=sculpt(),figure=sculpt(),metal=sculpt(),random=dice(1844)

 // Walnut beams: a dark moulded edge around a lighter, raised heart.
 const grain=(dark,light,along)=>(x,y,z,nx,ny,nz)=>{
  const u=along?x:y,v=along?y:x
  return tint(dark,light,.42+.2*sin(v*620+3*sin(u*17))+.13*sin(v*1430+u*31)+.24*nz)
 }
 const beam=(w,h,d,r,x,y,z,dark,light)=>{
  // Extra segments along the grain carry the vertex colours.
  const g=new RoundedBoxGeometry(w,h,d,3,r)
  wood.add(g,grain(dark,light,w>h),x,y,z)
 }
 const front=(w,h)=>new T.PlaneGeometry(1,1,w>h?56:10,w>h?8:56)
 function face(w,h,x,y,z,dark,light){
  wood.add(front(w,h).scale(w,h,1),grain(dark,light,w>h),x,y,z)
 }
 if(!bare){
  beam(.09,.92,.05,.008,0,-.225,.04,0x2b160c,0x563019)
  beam(.51,.086,.05,.008,0,0,.042,0x2b160c,0x563019)
  beam(.058,.87,.012,.004,0,-.225,.068,0x4b2814,0x8c5630)
  beam(.462,.054,.012,.004,0,0,.0695,0x4b2814,0x8c5630)
  face(.05,.86,0,-.225,.0745,0x4b2814,0x99623a)
  face(.454,.046,0,0,.0761,0x4b2814,0x99623a)
 }

 const cast=(x,y,z,nx,ny,nz)=>tint(0x71501f,0xf0cd80,.3+.55*nz+.3*ny)
 // A trefoil on three ends. The foot has a turned moulding instead.
 if(!bare)for(const [x,y,a] of [[0,.235,0],[-.255,0,PI/2],[.255,0,-PI/2]]){
  const spot=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]
  const [px,py]=spot(0,-.004)
  metal.add(new RoundedBoxGeometry(.099,.017,.061,2,.004).rotateZ(a),cast,px,py,.042)
  for(const [u,v,r] of [[-.029,.02,.0205],[.029,.02,.0205],[0,.042,.0225]]){
   const [cx,cy]=spot(u,v)
   // A flat lobe with a raised rim and a small boss, like pressed brass.
   metal.add(new T.CylinderGeometry(r*.94,r,.03,20).rotateX(PI/2),cast,cx,cy,.042)
   metal.add(new T.TorusGeometry(r*.84,.0026,5,20),cast,cx,cy,.057)
   metal.ball(cast,cx,cy,.057,r*.3,r*.3,.004,0,0,0,8)
  }
  for(const s of [-1,1]){
   const [cx,cy]=spot(s*.036,-.004)
   metal.ball(cast,cx,cy,.0735,.0042,.0042,.003,0,0,0,8)
  }
 }
 if(!bare){
  metal.add(new RoundedBoxGeometry(.102,.016,.062,2,.004),cast,0,-.681,.042)
  metal.ball(cast,0,-.7,.042,.027,.017,.022)
 }

 // Gilded rays between the arms, longest on the diagonal.
 for(let q=0;q<4;q++)for(let i=-3;i<=3;i++){
  const a=q*PI/2+PI/4+i*.155,length=.168-.017*abs(i)-(i%2?.022:0)
  const g=new T.ConeGeometry(.0085,length,4).rotateY(PI/4).scale(1,1,.38).translate(0,.035+length/2,0)
  metal.add(g,(x,y,z,nx,ny,nz)=>tint(0x8a6124,0xffdf95,.35+.5*nz+.3*nx),0,0,.036,0,0,a)
 }

 // Skin keeps the warm wood in its hollows, as old polychrome does.
 const skin=(x,y,z,nx,ny,nz)=>tint(0x98613a,0xf0cda3,.3+.5*nz+.24*ny+.05*sin(x*260+y*190))
 const Z=.108
 // The torso hangs from the arms and leans a little to his right.
 const torso=[
  [-.018,-.003,Z+.006,.017,.017],[-.036,-.002,Z+.003,.026,.019],[-.05,-.001,Z,.051,.024],
  [-.07,0,Z+.002,.059,.031],[-.1,.002,Z+.006,.056,.034],[-.13,.005,Z+.005,.047,.031],
  [-.158,.008,Z+.001,.038,.025],[-.182,.009,Z,.0375,.025],[-.205,.008,Z+.002,.043,.029],[-.24,.005,Z+.004,.042,.029]]
 figure.add(loft(torso,(a,t)=>{
  const facing=max(0,cos(a)),side=abs(a)
  // Breast, breastbone, five ribs each side, the arch below them, the navel.
  let out=.0042*bump(t,.34,.075)*bump(side,.62,.42)-.0022*bump(a,0,.13)*bump(t,.36,.16)
  for(let i=0;i<5;i++)out+=.0021*bump(t,.41+.047*i+.055*(side-.75),.013)*smoothstep(side,.2,.45)*(1-smoothstep(side,1.5,1.9))
  out-=.0034*bump(t,.6+.09*max(0,side-.1),.04)*bump(a,0,.52)
  out-=.0035*bump(t,.735,.012)*bump(a,.0,.085)
  return out*(facing>0||side<1.9?1:0)
 },64,40),skin)
 // The wound in his right side is only a short dark cut.
 figure.ball(0x7c261b,-.036,-.106,Z+.0305,.0085,.0021,.0018,0,-.65,-.45,10)

 for(const s of [-1,1]){
  const hand=[s*.212,.016,.09]
  figure.limb(skin,[[s*.034,-.05,Z],[s*.062,-.047,Z+.002],[s*.115,-.03,Z+.005],[s*.128,-.025,Z+.005],[s*.168,-.008,Z-.004],[s*.2,.01,.093]],
   t=>[.0135,lerp(.0165,.0078,smoothstep(t,.03,.96))+.0023*bump(t,.28,.12)-.0014*bump(t,.51,.05)+.0018*bump(t,.67,.1)],22,12)
  figure.ball(skin,...hand,.0145,.0115,.0062,0,0,s*.45)
  for(let i=0;i<4;i++){
   const y=.0085-.0055*i
   figure.limb(skin,[[hand[0]+s*.008,hand[1]+y*.8,.092],[hand[0]+s*.0185,hand[1]+y*1.05+.003,.096],[hand[0]+s*(.0235-.001*abs(i-1)),hand[1]+y*1.1-.001,.1035]],t=>.0032-.0009*t,7,7)
  }
  figure.limb(skin,[[hand[0]-s*.004,hand[1]+.008,.093],[hand[0]+s*.003,hand[1]+.016,.0985],[hand[0]+s*.0085,hand[1]+.0165,.1025]],t=>.0036-.001*t,7,7)
  // Forged nails with faceted heads.
  metal.add(new T.CylinderGeometry(.0068,.0052,.0055,6).rotateX(PI/2),0x33291f,hand[0],hand[1],.099)
  figure.ball(0x85301f,hand[0]-s*.001,hand[1]-.0075,.0966,.0024,.0052,.0012,0,0,0,8)
 }

 // Legs bend forward at the knee, his right foot over the left.
 const foot=[0,-.505]
 for(const s of [1,-1]){
  const over=s<0?.017:0
  figure.limb(skin,[[s*.021+.005,-.222,Z+.002],[s*.0235+.006,-.275,Z+.013],[s*.0175+.008,-.34,Z+.028+over*.3],[s*.0165+.007,-.358,Z+.028+over*.4],[s*.014+.004,-.42,Z+.006+over*.8],[s*.004,-.482,Z-.012+over]],
   t=>[.0135+.0085*(1-smoothstep(t,.05,.5))+.0033*bump(t,.7,.1)+.0021*bump(t,.485,.05)-.0032*smoothstep(t,.78,1),.012],24,12)
  figure.ball(skin,s*.0168+.0075,-.35,Z+.0365+over*.35,.0098,.0135,.0062,0,0,0,12)
  figure.limb(skin,[[s*.004,-.474,Z-.014+over],[s*.003,-.496,Z-.009+over],[s*.0015-.001,-.52,Z-.004+over],[-s*.001,-.542,Z-.006+over]],
   t=>[lerp(.0118,.0155,smoothstep(t,.15,.8)),.01],14,14)
  for(let i=0;i<5;i++)figure.ball(skin,-s*.001+(i-2)*.0058,-.5445+.0011*abs(i-(s<0?3:1)),Z-.003+over,i===(s<0?3:1)?.0037:.003,.0056,.0044,0,0,0,9)
 }
 metal.add(new T.CylinderGeometry(.0076,.0056,.006,6).rotateX(PI/2),0x33291f,0,-.513,Z+.0275)
 figure.ball(0x85301f,.001,-.523,Z+.0262,.0024,.0062,.0014,0,0,0,8)
 // The small block that carries his feet.
 beam(.062,.034,.044,.005,0,-.551,.086,0x3a1f10,0x74441f)

 // A gathered loincloth with a gilt hem, knotted on his left hip.
 const cloth=(x,y,z,nx,ny,nz)=>tint(0x9c8259,0xfff2d4,.28+.52*nz+.3*ny)
 const drape=[[-.194,.0085,Z+.001,.0425,.0295],[-.208,.0082,Z+.003,.0475,.034],[-.235,.007,Z+.007,.05,.0375],[-.268,.0065,Z+.012,.0495,.039],[-.298,.006,Z+.016,.047,.037]]
 const folds=(a,t)=>{
  const sweep=a*8.5+t*3.4*sin(a+.6)+1.5*t
  return .0029*sin(sweep)*(.45+.75*t)+.0013*sin(a*19+t*9)*t+.0035*bump(t,.04,.05)
 }
 figure.add(loft(drape,folds,20,72),cloth)
 figure.add(loft([[-.296,.006,Z+.0158,.0474,.0374],[-.3005,.006,Z+.0162,.0474,.0374]],a=>folds(a,1)+.0006,1,72),0xc79a45)
 figure.ball(cloth,.054,-.207,Z+.02,.0125,.0105,.0115,.3,.4,.3)
 for(const [dx,length,lean] of [[.002,.1,.016],[.011,.076,.03]]){
  const g=new T.PlaneGeometry(.026,length,12,22),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const t=.5-p.getY(i)/length,x=p.getX(i)*(.45+.85*t)
   p.setXYZ(i,.054+dx+x+lean*t*t,-.21-length*t,Z+.021+.0042*sin(x*430+t*4)-.008*t+.003*sin(t*7))
  }
  g.computeVertexNormals();figure.add(g,(x,y,z,nx,ny,nz)=>cloth(x,y,z,nx,ny,abs(nz)))
 }

 // The head is bowed towards his right shoulder.
 const head=new T.Matrix4().compose(new V(-.011,.014,Z+.026),new T.Quaternion().setFromEuler(new T.Euler(.36,-.3,.27,'ZYX')),new V(1,1,1))
 const place=(g,color)=>figure.add(g.applyMatrix4(head),color)
 const orb=(color,x,y,z,w,h,d,rx=0,ry=0,rz=0,detail=20)=>
  place(new T.SphereGeometry(1,detail,Math.round(detail*.75)).scale(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),color)
 const strand=(color,points,r0,r1,segments=14)=>{
  const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p))),g=new T.TubeGeometry(curve,segments,1,5),p=g.attributes.position,c=new V()
  for(let i=0;i<=segments;i++){
   curve.getPointAt(i/segments,c)
   const r=lerp(r0,r1,(i/segments)**1.6)
   for(let j=0;j<6;j++){const k=i*6+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r)}
  }
  g.computeVertexNormals();place(g,color)
 }
 const hair=(x,y,z,nx,ny,nz)=>tint(0x23120a,0x6d4123,.24+.42*nz+.3*ny+.12*sin(x*900+y*300))
 place(loft([[.031,0,-.002,.004,.005],[.027,0,-.001,.016,.018],[.015,0,0,.0228,.0258],[.002,0,0,.0226,.0252],[-.012,0,.002,.0196,.0222],[-.024,0,.005,.0145,.0165],[-.0335,0,.0085,.0065,.0085]],
  (a,t)=>-.0036*bump(t,.47,.055)*(bump(a,.4,.2)+bump(a,-.4,.2))+.0016*bump(t,.39,.035)*bump(a,0,.7),26,26),skin)
 orb(skin,0,-.0035,.0268,.0033,.0092,.0052,-.16)
 orb(skin,0,-.0098,.0285,.0044,.0031,.0038)
 for(const s of [-1,1]){
  orb(skin,s*.0091,.0005,.0211,.0048,.0033,.0034,0,s*.32)
  strand(0x4a2816,[[s*.0045,-.0012,.0246],[s*.009,-.0024,.0249],[s*.0137,-.0009,.0222]],.00062,.0004,7)
  strand(hair,[[s*.0038,.0063,.0262],[s*.009,.0082,.0254],[s*.0158,.0052,.0208]],.0012,.0007,8)
 }
 strand(0x8a4231,[[-.0052,-.0172,.0252],[0,-.0163,.0274],[.0052,-.0172,.0252]],.0012,.0008,7)
 // Moustache and a forked beard, then long locks over both shoulders.
 for(const s of [-1,1])for(let i=0;i<3;i++)strand(hair,[[s*.0012,-.0136-.0006*i,.0276],[s*.006,-.0152-.001*i,.0258],[s*(.0105+.0012*i),-.022-.0022*i,.0205]],.0016,.0007,9)
 for(let i=0;i<26;i++){
  const u=(i/25-.5)*2,row=i%3
  strand(hair,[[u*.0168,-.019-.0035*(1-abs(u))+.007*abs(u),.0225-.0135*u*u-.0025*row],[u*.0142,-.03-.002*row,.0225-.009*u*u-.002*row],[u*.0075+.0032*Math.sign(u),-.043-.004*(1-abs(u))-.0022*row+.002*random(),.0185-.002*row]],.0035,.0008,7)
 }
 // A cap under the locks leaves no bare scalp at the parting.
 orb(hair,0,.0135,-.0032,.0246,.0205,.0262,.3,0,0,16)
 for(let i=0;i<46;i++){
  const u=i/45,a=lerp(.5,2*PI-.5,u),s=sin(a)>0?1:-1,back=max(0,-cos(a)),wave=.0024*sin(i*2.4)
  strand(hair,[[sin(a)*.006,.0318,cos(a)*.006-.002],[sin(a)*.0215,.0215,cos(a)*.0245-.001],[sin(a)*.0262+wave,-.004,cos(a)*.0252-.002],
   [sin(a)*.0268-wave,-.026,cos(a)*.021+.001-.004*back],[sin(a)*.0255+s*.003+wave,-.046-.009*random(),cos(a)*.0165+.004]],.0046,.0015,11)
 }
 // The crown is three wound briars with thorns all round.
 const crown=(a,k)=>{
  const w=a*5+k*2*PI/3
  return [sin(a)*(.0272+.0021*cos(w)),.0148+.0027*sin(w)+.0016*cos(a),cos(a)*(.0296+.0021*cos(w))]
 }
 const briar=(x,y,z,nx,ny,nz)=>tint(0x2c2413,0x877047,.3+.42*nz+.3*ny)
 for(let k=0;k<3;k++){
  const curve=new T.CatmullRomCurve3(Array.from({length:42},(_,i)=>new V(...crown(i/42*2*PI,k))),true)
  place(new T.TubeGeometry(curve,64,.0017,5,true),briar)
 }
 for(let i=0;i<30;i++){
  const a=i/30*2*PI+.12*random(),[x,y,z]=crown(a,i%3),out=new V(sin(a),(random()-.35)*1.3,cos(a)).applyAxisAngle(new V(0,1,0),(random()-.5)*1.1).normalize()
  const g=new T.ConeGeometry(.0011,.0105,5).translate(0,.0045,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),out)).translate(x,y,z)
  place(g,briar)
 }

 wood.build(matter(.62),group).name='Cross'
 figure.build(matter(.66),group).name='Corpus'
 metal.build(matter(.38,{metalness:.35}),group)

 // A curling parchment label, lettered by hand.
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=136
 const c=canvas.getContext('2d'),paper=c.createLinearGradient(0,0,320,0)
 paper.addColorStop(0,'#b58f55');paper.addColorStop(.16,'#efd9a6');paper.addColorStop(.82,'#ecd29a');paper.addColorStop(1,'#a57f48')
 c.fillStyle=paper;c.fillRect(0,0,320,136)
 for(let i=0;i<260;i++){
  c.fillStyle=random()<.5?'#7a52220e':'#fff6d914'
  c.beginPath();c.ellipse(random()*320,random()*136,2+random()*17,1+random()*4,random()*3,0,2*PI);c.fill()
 }
 c.strokeStyle='#7d5524a0';c.lineWidth=4;c.strokeRect(9,9,302,118)
 c.fillStyle='#3a1d0e';c.font='bold 80px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
 c.fillText('I·N·R·I',160,72,258)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const label=new T.PlaneGeometry(.118,.05,24,4),p=label.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/.059
  p.setXYZ(i,p.getX(i)-.004*u*smoothstep(abs(u),.8,1),p.getY(i)+.0035*sin(u*2.4),.0835+.012*u**6+.002*cos(u*3))
 }
 label.translate(0,.137,0).rotateZ(-.03);label.computeVertexNormals()
 const scroll=new T.Mesh(label,new T.MeshStandardMaterial({map,roughness:.85,side:T.DoubleSide}))
 scroll.receiveShadow=true
 group.add(scroll)
 if(bare){
  group.traverse(mesh=>mesh.castShadow=false)
  return group
 }
 // The room lamp casts no shadows, so the soft shade on the plaster is painted.
 const shade=document.createElement('canvas')
 shade.width=192;shade.height=320
 const s=shade.getContext('2d')
 // Draw outside the canvas and keep only the blurred shadow.
 s.shadowColor='#3a1e0e';s.shadowBlur=16;s.shadowOffsetX=400
 s.fillRect(80-400,28,32,264);s.fillRect(18-400,98,156,30)
 const soft=new T.Mesh(new T.PlaneGeometry(.72,1.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,opacity:.5,depthWrite:false}))
 soft.position.set(-.02,-.25,.004)
 group.add(soft)
 group.traverse(mesh=>mesh.castShadow=false)
 return group
}
