import {motes,washes} from './brno-details.js'
// The cell in the guardhouse: 8 by 4 metres under a low vault, two plank beds,
// straw, a small window high in the end wall and a door with a hatch. It stands
// high above the square, which is hidden while he is inside. The door is at -x,
// the window at +x, the empty wall for shadows and crosses at -z.
import * as T from 'three'
import {masonry,dice} from './brno-masonry.js'
import {soft} from './summer-dusk.js'

const {sin,cos,PI,min,max,hypot}=Math,{clamp,damp,lerp}=T.MathUtils,V=T.Vector3
export const level=50
const wide=4,deep=2,spring=1.85,crown=2.75
// Height of the vault above a point across the room.
const vault=z=>spring+(crown-spring)*Math.sqrt(max(0,1-(z/deep)**2))
export const vaultProfile=Array.from({length:21},(_,i)=>{
 const z=-deep*cos(i/20*PI)
 return {z,y:vault(z)}
})
export const strawAt=[-1.35,1.25],caseAt=[-2.35,1.55],wall=-deep
// Where each cross is drawn on the empty wall.
export const crossAt=i=>[-2.35+.25*i,1.42+.025*sin(i*2.3)]
const beds=[[2.5,-1.47,1],[2.5,1.47,-1]]
const hole={low:1.4,high:1.7,half:.17}

// Tileable layers of worn lime, exposed mortar and hairline fractures.
function wornLime(mesh){
 const rand=dice(421),n=1024,canvas=document.createElement('canvas')
 canvas.width=canvas.height=n
 const c=canvas.getContext('2d'),tile=document.createElement('canvas')
 const noise=tile.getContext('2d'),layers=[.29,.22,.16,.12,.09,.07,.05]
 c.fillStyle='#808080';c.fillRect(0,0,n,n)
 let total=0
 for(const [i,w] of layers.entries()){
  const m=8<<i
  tile.width=tile.height=m+2
  const pixels=noise.createImageData(m+2,m+2)
  const values=Uint8Array.from({length:m*m},()=>rand()*256)
  for(let y=0;y<m+2;y++)for(let x=0;x<m+2;x++){
   const j=4*(y*(m+2)+x)
   pixels.data[j]=values[y%m*m+x%m];pixels.data[j+1]=255
   pixels.data[j+2]=rand()*255;pixels.data[j+3]=255
  }
  noise.putImageData(pixels,0,0)
  total+=w;c.globalAlpha=w/total
  c.drawImage(tile,1,1,m,m,0,0,n,n)
 }
 c.globalAlpha=1
 const data=c.getImageData(0,0,n,n)
 for(let i=0;i<data.data.length;i+=4)data.data[i+2]=rand()*255
 c.putImageData(data,0,0)
 function crack(x,y,angle,length,width){
  const path=new Path2D();path.moveTo(x,y)
  for(let j=0;j<length;j++){
   const a=angle+(rand()-.5)*1.8,r=2+rand()*6
   x+=cos(a)*r;y+=sin(a)*r;path.lineTo(x,y)
   if(width>.8&&rand()<.085)crack(x,y,a+.9,6+rand()*9,.55)
  }
  c.lineWidth=width;c.strokeStyle='#800080';c.stroke(path)
 }
 for(let i=0;i<18;i++)crack(145+rand()*735,145+rand()*735,rand()*2*PI,12+rand()*24,.8+rand()*.65)
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 const material=mesh.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})
 material.onBeforeCompile=shader=>{
  shader.uniforms.wearMap={value:map}
  shader.vertexShader='varying vec3 plaster;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplaster=position;')
  shader.fragmentShader='varying vec3 plaster;uniform sampler2D wearMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 p=plaster;
   // Wrap one continuous strip from the back wall over the vault.
   float arch=p.z+.95*sign(p.z)*max(0.,2.75-p.y);
   vec2 st=abs(p.x)>3.999?vec2(p.z+sign(p.x)*1.7,p.y):vec2(p.x,arch);
   vec3 coat=texture2D(wearMap,st*.163).rgb;
   vec3 dust=texture2D(wearMap,st*.61+.37).rgb;
   float grit=coat.b-.5;
   float flakes=coat.r+.32*(dust.r-.5)+.055*grit;
   float wet=1.-smoothstep(.15,1.05,p.y+.88*(coat.r-.5));
   float corner=smoothstep(3.2,4.,abs(p.x))*smoothstep(1.35,2.,abs(p.z));
   float clearWall=(1.-smoothstep(1.1,1.8,abs(p.x+1.15)))*(1.-smoothstep(-2.,-1.6,p.z))*smoothstep(.6,1.,p.y);
   float tally=(1.-smoothstep(.48,.82,abs(p.x-.55)))*(1.-smoothstep(.11,.35,abs(p.y-1.3)))*smoothstep(1.7,2.,p.z);
   float erosion=flakes-.16*tally+.095*wet+.08*corner+.035*smoothstep(1.8,2.7,p.y)-.14*clearWall;
   float chipped=smoothstep(.662,.688,erosion);
   float edge=smoothstep(.63,.664,erosion)-chipped;
   vec3 base=mix(vec3(1.),vec3(.52,.49,.42),wet);
   base*=1.-.24*corner-.16*smoothstep(1.85,2.75,p.y);
   base*=1.+(.5-coat.r)*.88+grit*.17+.32*(dust.r-.5);
   base=mix(base,vec3(.43,.34,.26)*(.94+.54*grit),chipped);
   base+=edge*.16;
   base*=1.-.83*(1.-coat.g)*(1.-.8*clearWall);
   diffuseColor.rgb*=base;`)
 }
 material.customProgramCacheKey=()=>'jail-lime'
}

export function jail(scene){
 const root=new T.Group();root.position.y=level;root.visible=false;root.name='jail';scene.add(root)
 const k=masonry(),rand=dice(1850)
 const lime=0xc9c2b0,oak=0x77593a,dark=0x5a412a,iron=0x35312d,straw=0xd6c07f
 // ---- Walls. The end walls are cut out of the shape of the vault.
 const end=new T.Shape();end.moveTo(-deep,0);end.lineTo(deep,0);end.lineTo(deep,spring)
 for(let i=1;i<=24;i++){const z=deep*cos(i/24*PI);end.lineTo(z,vault(z))}
 end.closePath()
 const gap=(a,b,c,d)=>{const h=new T.Path();h.moveTo(a,c);h.lineTo(a,d);h.lineTo(b,d);h.lineTo(b,c);h.closePath();return h}
 const west=end.clone(),east=end.clone();west.holes.push(gap(-.5,.5,.02,1.95));east.holes.push(gap(-.38,.38,1.88,2.36))
 k.at(-wide,0,0,-PI/2,()=>k.cut('limewash',lime,west,0,0,0,.32,24))
 k.at(wide,0,0,PI/2,()=>k.cut('limewash',lime,east,0,0,0,.42,24))
 for(const s of [-1,1])k.box('limewash',lime,0,spring/2,s*(deep+.05),2*wide+.6,spring,.1)
 for(let i=vaultProfile.length-1;i>0;i--){
  const a=vaultProfile[i].z,b=vaultProfile[i-1].z,x=wide+.3
  k.face('limewash',lime,[-x,vault(a),a],[x,vault(a),a],[x,vault(b),b],[-x,vault(b),b])
 }
 // Stone flags underfoot.
 k.box('stone',0x2f2b26,0,-.07,0,2*wide+.7,.08,2*deep+.2)
 for(let i=0;i<10;i++)for(let j=0;j<6;j++){
  const c=new T.Color(0x8d8371).multiplyScalar(.78+.3*rand())
  k.box('stone',c.getHex(),-wide+.4+.8*i+(j%2?.2:-.1),-.025+.006*rand(),-deep+.33+.667*j,.785,.05,.652)
 }
 const marks=washes(root),age=dice(521)
 for(let i=0;i<36;i++){
  const x=age()*7.2-3.6,z=age()*3.5-1.75
  marks.spot(x,.008,z,.28+.94*age(),.13+.47*age(),0x251a11,.12+.26*age(),age()*PI)
 }
 marks.finish()
 // The window: a deep niche with iron bars, the sky behind it.
 for(const [y,z,h,w] of [[1.87,0,.03,.8],[2.37,0,.03,.8]])k.box('plaster',lime,wide+.2,y,z,.42,h,w)
 for(const z of [-.24,-.08,.08,.24])k.stick('stone',iron,[wide+.13,1.88,z],[wide+.13,2.36,z],.013)
 k.stick('stone',iron,[wide+.13,2.12,-.38],[wide+.13,2.12,.38],.012)
 for(const z of [-.24,-.08,.08,.24])
  k.stick('stone',0x99978c,[wide+.119,1.9,z+.007],[wide+.119,2.351,z+.007],.003,.003,4)
 const specks=[]
 for(let i=0;i<74;i++){
  const d=age()*3.6
  specks.push(wide-.23-d,2.09-.24*d+.54*(age()-.5),(.6+d*.24)*(age()-.5))
 }
 const dust=motes(root,specks,0xffecc5,.008)
 // Door frame and the passage behind it.
 for(const s of [-1,1])k.box('stone',0x9a8e78,-wide+.03,.98,s*.56,.1,1.96,.13)
 k.box('stone',0x9a8e78,-wide+.03,2.01,0,.1,.13,1.26)
 k.box('stone',0x6e6557,-wide-1.2,-.03,0,2.2,.06,3.4);k.box('plaster',0x8d7f63,-wide-1.75,1.2,0,.1,2.5,3.4)
 for(const s of [-1,1])k.box('plaster',0x8d7f63,-wide-1,1.2,s*1.65,1.6,2.5,.1)
 k.box('plaster',0x6b604c,-wide-1,2.35,0,1.6,.1,3.4)
 // ---- Plank beds with sacks of straw.
 for(const [x,z,s] of beds){
  for(let i=0;i<5;i++)k.box('wood',new T.Color(oak).multiplyScalar(.85+.3*rand()).getHex(),x,.41,z+(i-2)*.196,2.4,.045,.186)
  for(const a of [-1,0,1])for(const b of [-1,1])k.box('wood',dark,x+a*1.08,.195,z+b*.4,.08,.39,.08)
  for(let n=0;n<22;n++){
   const u=x+age()*2.2-1.1
   k.stick('wood',0xb19163,[u,.431,z+s*.485],[u+.015+.07*age(),.427,z+s*.485],.003,.005,4)
  }
  k.box('wood',dark,x,.33,z+s*.46,2.36,.1,.04)
  k.box('wood',dark,x+1.18,.55,z,.05,.26,.96)
  k.ball('plaster',0xa99a78,x+.86,.5,z-s*.08,.3,.085,.34,16);k.ball('plaster',0x6d6250,x-.55,.445,z-s*.3,.42,.028,.17,14)
 }
 // Loose stalks: a heap for him, some under the beds.
 function strew(x,z,rx,rz,count,high){
  for(let i=0;i<count;i++){
   const a=rand()*2*PI,r=Math.sqrt(rand()),px=x+rx*r*cos(a),pz=z+rz*r*sin(a),y=.012+high*(1-r*r)*(.75+.25*rand()),t=rand()*PI,l=.09+.1*rand()
   k.box('stone',new T.Color(straw).multiplyScalar(.7+.55*rand()).getHex(),px,y,pz,l,.005,.006,t,0,.5*(rand()-.5))
  }
 }
 k.ball('stone',0xb39c62,...[strawAt[0],0,strawAt[1]],.82,.12,.5,20)
 strew(...strawAt,.95,.6,420,.135);strew(2.4,-.95,1.2,.25,70,.01);strew(2.5,.95,1.2,.22,60,.01)
 for(let i=0;i<55;i++){
  const a=age()*PI,r=.7+.65*age(),x=strawAt[0]+r*cos(a),z=strawAt[1]-.78*r*sin(a)
  k.box('stone',i%3?0xb29052:straw,x,.011,z,.075+.147*age(),.003,.005,a+age())
 }
 // A covered bucket, a jug nobody filled and the days somebody counted.
 k.turned('wood',0x6d5338,-3.62,0,-1.6,[[0,0],[.15,0],[.185,.34],[.17,.34],[0,.3]],20)
 for(const [r,y] of [[.158,.07],[.181,.28]])k.turned('stone',iron,-3.62,y,-1.6,[[r,0],[r+.004,0],[r+.007,.03],[r,.03]],20)
 k.turned('wood',0x7d6243,-3.62,.34,-1.6,[[0,.03],[.19,.03],[.19,0],[0,0]],20)
 for(let i=0;i<23;i++){const g=Math.floor(i/5),x=.95-g*.2-(i%5)*.03,tilt=.01*sin(i*7);k.stick('stone',0x5e5544,[x+tilt,1.24+.01*sin(i*3),deep-.006],[x-tilt,1.36+.01*sin(i*5),deep-.006],.0035,.0035,4)}
 for(let i=0;i<4;i++){
  const x=.95-i*.2
  k.stick('stone',0x625747,[x+.023,1.257,deep-.006],[x-.15,1.339,deep-.006],.004,.003,4)
 }
 wornLime(k.build(root,false).getObjectByName('limewash'))

 // ---- The door leaf turns on its hinges, the flap of the hatch folds into a shelf.
 const door=new T.Group();door.position.set(-wide-.04,0,-.5);root.add(door)
 {
  const d=masonry(),z=.5,{low,high,half}=hole
  const piece=(a,b,c,e,i)=>d.box('wood',new T.Color(0x6a4b30).multiplyScalar(.88+.05*(i%5)).getHex(),0,(c+e)/2,z+(a+b)/2,.06,e-c,b-a-.004)
  for(let i=0;i<5;i++){const a=-.48+.192*i,b=a+.192
   if(b<=-half||a>=half)piece(a,b,.03,1.93,i)
   else{piece(a,b,.03,low,i);piece(a,b,high,1.93,i);if(a<-half)piece(a,-half,low,high,i);if(b>half)piece(half,b,low,high,i)}}
  for(const y of [.32,1.12,1.8])d.box('stone',iron,.036,y,z-.04,.014,.055,.86)
  for(const [y,h,q,w] of [[low-.02,.03,0,.4],[high+.02,.03,0,.4]])d.box('stone',iron,.036,y,z+q,.014,h,w)
  for(const s of [-1,1])d.box('stone',iron,.036,(low+high)/2,z+s*(half+.015),.014,high-low+.06,.03)
  d.box('stone',iron,.04,1.02,z+.37,.02,.16,.1);for(const y of [.32,1.12,1.8])for(let i=0;i<4;i++)d.ball('stone',0x4a443d,.045,y,z-.4+.24*i,.012)
  // The hook for the lamp, right under the hatch.
  d.stick('stone',iron,[.03,1.33,z],[.12,1.335,z],.007);d.stick('stone',iron,[.12,1.335,z],[.125,1.36,z],.006)
  d.build(door,false)
 }
 const flap=new T.Group();flap.position.set(.03,hole.low,.5);door.add(flap)
 {const f=masonry();f.box('wood',0x5c4029,0,.15,0,.025,.3,.34);f.box('stone',iron,-.016,.15,0,.01,.05,.3);f.build(flap,false)}

 // ---- A tin lantern with a candle.
 const lamp=new T.Group();lamp.visible=false;root.add(lamp)
 const flame=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:new T.Color(3.4,2,.8)}))
 {
  const l=masonry(),tin=0x4a443b
  l.box('stone',tin,0,-.3,0,.15,.022,.15);l.box('stone',tin,0,-.085,0,.15,.016,.15)
  for(const a of [-1,1])for(const b of [-1,1])l.box('stone',tin,a*.066,-.19,b*.066,.01,.21,.01)
  l.put('stone',new T.ConeGeometry(.112,.07,4).rotateY(PI/4).translate(0,-.045,0),tin)
  l.put('stone',new T.TorusGeometry(.03,.005,6,16).translate(0,0,0),tin)
  l.turned('plaster',0xeadfbe,0,-.29,0,[[0,0],[.018,0],[.017,.08],[0,.08]],12)
  l.build(lamp,false);flame.position.y=-.185;lamp.add(flame)
 }
 const halo=new T.Sprite(new T.SpriteMaterial({map:soft(1,[[0,'#ffd08aaa'],[.2,'#ffa84a40'],[1,'#ff9a3a00']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 halo.position.y=-.18;halo.scale.setScalar(.95);lamp.add(halo)
 const hook=new V(-wide+.085,1.335,0)
 // ---- The jug the constable passes through the hatch.
 const jug=new T.Group();jug.visible=false;root.add(jug)
 {const j=masonry();j.turned('stone',0x8a5a38,0,0,0,[[0,0],[.05,0],[.078,.06],[.08,.11],[.055,.175],[.045,.2],[.055,.225],[.048,.225],[.038,.2],[0,.18]],22)
  j.put('stone',new T.TorusGeometry(.045,.009,7,16,PI*1.1).rotateZ(-PI/2).translate(.066,.13,0),0x8a5a38);j.build(jug,false)}
 // ---- Charcoal crosses, all in one mesh that shows as many as are drawn.
 const strokes=[]
 for(let i=0;i<14;i++){
  const [x,y]=crossAt(i),h=.15+.02*sin(i*5),w=.095+.012*sin(i*3)
  for(const [a,b,c,e,r] of [[x,y+h*.38,x+.006*sin(i*4),y-h*.62,.0085],[x-w/2,y+.028+.006*sin(i),x+w/2,y+.03-.007*sin(i*2),.0075]]){
   const g=new T.PlaneGeometry(1,1,9,1),p=g.attributes.position,l=hypot(c-a,e-b),nx=-(e-b)/l,ny=(c-a)/l
   for(let q=0;q<p.count;q++){const t=p.getX(q)+.5,s=Math.sign(p.getY(q)),o=s*r*(.75+.35*sin(t*23+i*3+s))*min(1,.45+5*t*(1-t));p.setXYZ(q,lerp(a,c,t)+nx*o,lerp(b,e,t)+ny*o,wall+.006)}
   strokes.push(g.toNonIndexed())
  }
 }
 const points=strokes.flatMap(g=>[...g.attributes.position.array]),cg=new T.BufferGeometry(),each=strokes[0].attributes.position.count*2
 cg.setAttribute('position',new T.Float32BufferAttribute(points,3));cg.setAttribute('normal',new T.Float32BufferAttribute(points.map((_,i)=>i%3===2?1:0),3))
 const crosses=new T.Mesh(cg,new T.MeshStandardMaterial({color:0x1b1815,roughness:1,side:T.DoubleSide}));crosses.frustumCulled=false;root.add(crosses)
 let drawn=0
 function draw(n){drawn=n;cg.setDrawRange(0,6*Math.floor(n*each/6));crosses.visible=n>0}
 draw(0)

 // ---- Sky in the window and the first sun on the opposite end of the room.
 const pane=new T.Mesh(new T.PlaneGeometry(1.1,.9).rotateY(-PI/2),new T.MeshBasicMaterial({color:0x000000}));pane.position.set(wide+.41,2.1,0);root.add(pane)
 const patch=document.createElement('canvas');patch.width=256;patch.height=160
 {const c=patch.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,256,160);c.shadowBlur=14;c.shadowColor='#fff';c.fillStyle='#fff';for(let i=0;i<5;i++)for(const y of [24,86])c.fillRect(28+i*42,y,31,50)}
 const beam=new T.Mesh(new T.PlaneGeometry(1.25,.72),new T.MeshBasicMaterial({map:new T.CanvasTexture(patch),color:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 beam.position.set(-1.75,1.32,wall+.012);root.add(beam)

 // ---- Light. Two lamps in every look, as on the evening square.
 const bulbs=[0,1].map(()=>{const l=new T.PointLight(0xffffff,0,10,1.7);root.add(l);return l})
 // Light from everywhere, its colour, window, lamp or the passage, sky, sun.
 const looks={
  vecer:{all:.42,tint:0x98a0c4,win:4.6,warm:0xffb98c,lamp:1.5,pane:[1.7,.86,.46],sun:0},
  sero:{all:.52,tint:0x969ac0,win:3,warm:0x8f8fd0,lamp:1.2,pane:[.16,.17,.36],sun:0},
  noc:{all:.55,tint:0x9e9cb4,win:2.4,warm:0x7088d0,lamp:5.5,pane:[.03,.045,.1],sun:0},
  svitani:{all:.4,tint:0xb4aac6,win:4.5,warm:0xffb9ac,lamp:2.4,pane:[1.7,.95,.8],sun:.5},
  rano:{all:.7,tint:0xcfd2dc,win:6,warm:0xffdfba,lamp:1.2,pane:[2.6,2.1,1.6],sun:1}
 }
 const now={all:0,win:0,lamp:0,sun:0,tint:new T.Color(),warm:new T.Color(),pane:new T.Color()},goal={...now,tint:new T.Color(),warm:new T.Color(),pane:new T.Color()}
 let speed=0,held=null,swing=0,opened=0,wide1=0,ajar=0,peeping=0,power=1
 function look(name,seconds=0){
  const l=looks[name]
  Object.assign(goal,{all:l.all,win:l.win,lamp:l.lamp,sun:l.sun});goal.tint.setHex(l.tint);goal.warm.setHex(l.warm);goal.pane.setRGB(...l.pane)
  speed=seconds?3/seconds:0
  if(!seconds)settle(1)
 }
 function settle(f){
  for(const n of ['all','win','lamp','sun'])now[n]+=(goal[n]-now[n])*f
  for(const n of ['tint','warm','pane'])now[n].lerp(goal[n],f)
 }
 // ---- A soft shadow under everybody.
 const shade=new T.MeshBasicMaterial({map:soft(1,[[0,'#000000b8'],[.45,'#00000060'],[1,'#00000000']]),transparent:true,depthWrite:false})
 const spots=Array.from({length:8},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),shade);m.position.y=.008;m.renderOrder=1;m.visible=false;root.add(m);return m})
 const at=new V()
 const api={
  root,lamp,jug,look,draw,get drawn(){return drawn},looks,
  // Somebody holds the lamp, or it hangs on its hook.
  carry(p){held=p},dim(f){power=f},
  set door(f){opened=f},get door(){return opened},set hatch(f){ajar=f},
  // Both at once, without the movement.
  shut(){opened=wide1=ajar=peeping=0},
  open(){opened=wide1=1},
  shades(list){spots.forEach((m,i)=>{const s=list[i];m.visible=!!s;if(s){m.position.x=s[0];m.position.z=s[1];m.scale.setScalar(s[2]??1)}})},
  passable(x,z){
   if(Math.abs(x)>wide-.34||Math.abs(z)>deep-.32)return false
   if(x>1.05&&Math.abs(z)>.72)return false
   return hypot(x+3.62,z+1.6)>.45&&hypot(x-caseAt[0],z-caseAt[1])>.5
  },
  // The follow camera stays under the vault.
  camera(pos,cam,yaw,pitch,view){
   if(view.firstPerson){cam.position.set(pos.x,level+1.61,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ');return}
   const high=view.overview.value
   cam.position.set(sin(yaw),0,cos(yaw)).multiplyScalar(high?.7:2.2).add(pos)
   cam.position.x=clamp(cam.position.x,-wide+.2,wide-.2);cam.position.z=clamp(cam.position.z,-deep+.2,deep-.2)
   cam.position.y=level+min(vault(cam.position.z-pos.z*0)-.12,high?2.6:clamp(1.95-pitch,1.3,2.5))
   cam.lookAt(pos.x-.7*sin(yaw),level+1.05,pos.z-.7*cos(yaw))
  },
  // Keeps the camera of a scene inside the walls.
  keep(cam){cam.position.x=clamp(cam.position.x,-wide+.12,wide-.12);cam.position.z=clamp(cam.position.z,-deep+.1,deep-.1);cam.position.y=min(cam.position.y,level+vault(cam.position.z)-.1)},
  update(dt,t,sky){
   if(speed)settle(1-Math.exp(-dt*speed))
   wide1=damp(wide1,opened,2.6,dt);peeping=damp(peeping,ajar,7,dt)
   door.rotation.y=-1.75*wide1;flap.rotation.z=-1.56*peeping
   const f=1+.07*sin(t*9)*sin(t*5.3)+.03*sin(t*23)
   sky.intensity=now.all;sky.color.copy(now.tint);sky.groundColor.copy(now.tint).multiplyScalar(.55)
   dust(t,.1+.38*now.sun,.13)
   pane.material.color.copy(now.pane);beam.material.color.copy(now.warm).multiplyScalar(.3*now.sun)
   bulbs[0].color.copy(now.warm);bulbs[0].intensity=now.win;bulbs[0].position.set(wide-.55,2.05,0)
   const burns=lamp.visible
   swing=sin(t*1.1)*.012
   if(held)lamp.position.copy(held)
   else{at.copy(hook);door.updateMatrix();at.set(.12,1.335,.5).applyMatrix4(door.matrix);lamp.position.copy(at);lamp.rotation.x=swing}
   bulbs[1].color.setHex(burns?0xffb46c:0xffc490);bulbs[1].intensity=now.lamp*(burns?f*power*(held?.22:1):1)
   if(burns)bulbs[1].position.set(lamp.position.x+(held?0:.28),lamp.position.y-.12,lamp.position.z+(held?.18:0))
   else bulbs[1].position.set(-1.6,2.1,.1)
   flame.scale.set(.012,.028*f*(.6+.4*power),.012)
  }
 }
 return api
}
