// The skin of the parlour in Borkov: uneven limewash on clay walls, worn floor
// boards with straw between them and the plain cross made of two pieces of wood.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dice} from './brno-masonry.js'

const {sin,cos,PI,min,max,abs,sqrt,exp}=Math
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function texture(c,color=true){
 const map=new T.CanvasTexture(c.canvas);map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.anisotropy=8
 if(color)map.colorSpace=T.SRGBColorSpace
 return map
}

// ---- Limewash. One picture is 6.6 m wide and as high as the room. The second
// canvas holds the relief: grey is the plain wall, dark lies deeper.
const span=6.6
function limewash(foot){
 const w=2048,h=640,c=canvas(w,h),r=canvas(w/2,h/2),rand=dice(1844);r.scale(.5,.5)
 const up=h/foot.high,line=x=>h-up*(foot.edge+.011*sin(x*.0061)+.006*sin(x*.017+2)+.0025*sin(x*.071))
 const base=c.createLinearGradient(0,0,0,h);[[0,'#e2d8c8'],[.14,'#f8f3ea'],[.7,'#fbf7ef'],[1,'#e9dfce']].forEach(a=>base.addColorStop(...a))
 c.fillStyle=base;c.fillRect(0,0,w,h);r.fillStyle='#808080';r.fillRect(0,0,w,h);c.lineCap=r.lineCap='round'
 // Hands smoothed the clay, so it swells and sinks.
 for(let i=0;i<260;i++){
  const x=rand()*w,y=rand()*h,a=26+rand()*90,b=a*(.4+.4*rand()),up=rand()<.5
  for(const [g,tone,deep] of [[c,up?'255,253,247':'150,132,104',up?.22:.21],[r,up?'255,255,255':'0,0,0',.21]]){
   const f=g.createRadialGradient(0,0,0,0,0,a);f.addColorStop(0,`rgba(${tone},${deep})`);f.addColorStop(1,`rgba(${tone},0)`)
   g.save();g.translate(x,y);g.rotate((i%7-3)*.2);g.scale(1,b/a);g.fillStyle=f;g.fillRect(-a,-a,2*a,2*a);g.restore()
  }
 }
 // Strokes of the brush, crossing each other.
 for(let i=0;i<1620;i++){
  const x=rand()*w,y=rand()*h,a=(rand()<.5?.5:-.6)+.7*(rand()-.5),l=16+rand()*54,light=rand()<.55
  for(const g of [c,r]){g.strokeStyle=light?'#fffdf6':g===c?'#a8977a':'#303030';g.globalAlpha=g===c?light?.16:.065:.105;g.lineWidth=1.5+(i%9);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5*cos(a),y+l*.5*sin(a)+5,x+l*cos(a),y+l*sin(a));g.stroke()}
 }
 // Grains of sand under the lime.
 for(let i=0;i<5200;i++){const x=rand()*w,y=rand()*h,q=.6+1.1*rand();c.globalAlpha=.1+.12*rand();c.fillStyle=i%2?'#8c7a5c':'#ffffff';c.fillRect(x,y,q,q);r.globalAlpha=.3;r.fillStyle=i%2?'#404040':'#d8d8d8';r.fillRect(x,y,2.4,2.4)}
 // The foot of the wall is painted brown and rubbed by feet and brooms.
 c.globalAlpha=1;c.fillStyle='#b99c72';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,line(x)+.8*sin(x*.93)*sin(x*.023)+1.7*sin(x*.19+3*sin(x*.031)));c.lineTo(w,h);c.fill()
 for(let i=0;i<900;i++){const x=rand()*w,y=line(x)+4+rand()*(h-line(x)),l=8+rand()*44;c.globalAlpha=.1+.14*rand();c.strokeStyle=['#7d6443','#d2b88e','#94784f'][i%3];c.lineWidth=1+rand()*4;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+3*(rand()-.5));c.stroke()}
 const damp=c.createLinearGradient(0,h-34,0,h);damp.addColorStop(0,'#5a432800');damp.addColorStop(1,'#5a432888');c.globalAlpha=1;c.fillStyle=damp;c.fillRect(0,h-34,w,34)
 // The same chipped outline in the pigment and the relief. Break up
 // the exposed clay with straw and a few small detached flakes.
 function chip(x,y,a,b){
  const outline=new Path2D()
  for(let i=0;i<38;i++){
   const q=i/38*2*PI,k=.86+.13*sin(q*3+x)+.11*sin(q*5+y)+.23*(rand()-.5)
   outline.lineTo(x+a*k*cos(q),y+b*k*sin(q))
  }
  outline.closePath()
  c.globalAlpha=.72;c.strokeStyle='#fffdf8';c.lineWidth=3;c.stroke(outline)
  c.globalAlpha=.88;c.fillStyle='#bda17e';c.fill(outline)
  c.save();c.clip(outline);for(let i=0;i<a*b*.09;i++){const q=rand()*PI,l=3+rand()*9,u=x+(rand()-.5)*2.3*a,v=y+(rand()-.5)*2.3*b;c.globalAlpha=.3+.4*rand();c.strokeStyle=['#866a45','#dcc48f','#9d7d52'][i%3];c.lineWidth=.8+rand();c.beginPath();c.moveTo(u,v);c.lineTo(u+l*cos(q),v+l*sin(q));c.stroke()}
  c.globalAlpha=.5;c.strokeStyle='#5d4526';c.lineWidth=3;c.translate(0,2);c.stroke(outline);c.restore()
  r.globalAlpha=1;r.fillStyle='#4a4a4a';r.fill(outline)
 }
 const px=w/span
 for(const [x,y,a,b] of [[190,552,30,13],[1190,560,38,12],[1790,548,25,14],[741,513,10,7],[1550,541,14,9],
  [.3*px,446,12,25],[6.3*px,96,16,8],[1.9*px,358,8,15],[3.6*px,521,18,8],[5.5*px,487,15,12]]){
  chip(x,y,a,b)
  for(let i=0;i<8;i++)chip(x+(rand()-.5)*a*3,y+(rand()-.5)*b*3,1+rand()*4,1+rand()*5)
 }
 // Tapered fissures, with a pale lip on the side catching the light.
 function fissure(x,y,dx,dy,n,weight){
  const path=new Path2D()
  path.moveTo(x,y)
  for(let i=0;i<n;i++){
   x+=dx+14*(rand()-.5);y+=dy+10*(rand()-.5)
   path.lineTo(x,y)
   if(i===4&&n>8)fissure(x,y,-dx*.8,dy*.6,5,.65)
  }
  const fade=c.createLinearGradient(0,y-dy*n,0,y)
  fade.addColorStop(0,'#705335');fade.addColorStop(1,'#70533500')
  c.save();c.translate(1,1);c.strokeStyle='#fffdf5';c.globalAlpha=.65;c.lineWidth=2*weight;c.stroke(path);c.restore()
  c.strokeStyle=fade;c.globalAlpha=.54;c.lineWidth=1.6*weight;c.stroke(path)
  r.strokeStyle='#333';r.globalAlpha=.32;r.lineWidth=2*weight;r.stroke(path)
 }
 for(let i=0;i<9;i++)fissure(rand()*w,rand()*h*.6,i%2?4:-5,8,7+i%6,.8)
 // The window wall runs backwards across the mirrored texture.
 for(const side of [-1,1])fissure((span/2-foot.wx+side*foot.halfWindow)*px,h-up*foot.top,side*6,-6,12,1.2)
 fissure(.3*px,446,6,-7,14,1.1)
 fissure(6.3*px,96,-5,9,16,1.15)
 return {map:texture(c),bumpMap:texture(r,false)}
}
// Dresses a mesh from masonry(). Every side of the room shows another part of the
// picture, faces that look up or down stay plain.
export function plastered(mesh,high,edge,wx,halfWindow,top){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
  if(abs(ny)>.6){uv[2*i]=x/span+.3;uv[2*i+1]=.55+z/12}
  else{const side=abs(nx)>abs(nz);uv[2*i]=(side?z+(nx>0?3.25:9.75):x+(nz>0?span/2:1.5*span))/span;uv[2*i+1]=max(.004,min(.996,y/high))}
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 mesh.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95,...limewash({high,edge,wx,halfWindow,top}),bumpScale:1.7})
}

// ---- Eight boards of spruce side by side, 2.4 m long, with grain and knots.
const lanes=8,run=2.4
let spruce=null
function grain(){
 if(spruce)return spruce
 const w=1024,h=lanes*88,c=canvas(w,h),rand=dice(77),q=h/lanes
 for(let n=0;n<lanes;n++){
  c.save();c.beginPath();c.rect(0,n*q,w,q);c.clip();c.translate(0,n*q)
  c.fillStyle=`hsl(${32+5*rand()} ${20+12*rand()}% ${82+8*rand()}%)`;c.fillRect(0,0,w,q)
  const knots=Array.from({length:n%3},()=>[rand()*w,q*(.2+.6*rand()),4+5*rand()]),heart=q*(.2+.6*rand()),bend=.004+.004*rand(),off=rand()*6
  for(let i=0;i<34;i++){
   const y0=(i+rand()*.6)/34*q
   c.strokeStyle=i%4?'#6b4a28':'#4a2f17';c.globalAlpha=.14+.24*rand();c.lineWidth=.7+1.5*rand();c.beginPath()
   for(let x=0;x<=w;x+=8){let y=y0+(y0-heart)*.22*sin(x*bend+off)+1.6*sin(x*.013+n+i*.12);for(const [a,b,s] of knots){const d=y-b;y+=(d<0?-1:1)*s*1.25*exp(-(((x-a)/(s*5))**2))*exp(-abs(d)/(s*2.6))}c.lineTo(x,y)}
   c.stroke()
  }
  for(const [x,y,s] of knots)for(let j=0;j<5;j++){c.globalAlpha=.2;c.fillStyle='#5b3a1e';c.beginPath();c.ellipse(x,y,s*1.35*(1-j*.17),s*(1-j*.17),0,0,7);c.fill()}
  // Scrubbed pale in the middle, dirt keeps to the edges.
  for(let i=0;i<150;i++){c.globalAlpha=.05+.09*rand();c.fillStyle=i%2?'#ffffff':'#3b2817';c.fillRect(rand()*w,rand()*q,20+rand()*130,.8+rand()*1.8)}
  c.globalAlpha=1;for(const [a,b] of [[0,6],[q,q-6]]){const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,'#2c1a0c70');g.addColorStop(1,'#2c1a0c00');c.fillStyle=g;c.fillRect(0,min(a,b),w,6)}
  c.restore()
 }
 const map=texture(c);map.wrapS=T.RepeatWrapping
 return spruce=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.9})
}
// Boards of one size each, joined into one mesh. `axis` is the way of the grain.
export function boards(seed=5){
 const rand=dice(seed),parts=[],tone=new T.Color()
 function board(color,x,y,z,w,h,d,axis='x',worn=false){
  const divisions=a=>!worn?1:a===axis?8:3
  const g=new T.BoxGeometry(w,h,d,divisions('x'),divisions('y'),divisions('z')),p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,colors=new Float32Array(3*p.count)
  const lane=Math.floor(rand()*lanes),shift=rand(),size={x:w,y:h,z:d},get={x:i=>p.getX(i),y:i=>p.getY(i),z:i=>p.getZ(i)}
  tone.set(color)
  for(let i=0;i<p.count;i++){
   // Compress the outer rows into a narrow bevel across the grain.
   const facing=abs(n.getX(i))>.5?'x':abs(n.getY(i))>.5?'y':'z'
   let wear=0
   if(worn){
    const axes=['x','y','z'],normal=new T.Vector3(),point=new T.Vector3()
    for(const a of axes){
     const t=get[a](i),sign=Math.sign(t),edge=size[a]/2
     const outside=abs(t)>edge-.00001
     point[a]=a===axis?t:sign*(edge-.004)
     normal[a]=outside&&a!==axis?sign:0
    }
    const corner=normal.lengthSq()>1
    normal.normalize()
    point.addScaledVector(normal,.004)
    p.setXYZ(i,point.x,point.y,point.z)
    if(facing!==axis)n.setXYZ(i,normal.x,normal.y,normal.z)
    if(corner)wear=.45+.3*sin(24*point[axis]+shift*12)+.22*cos(61*point[axis])
   }
   const across=['x','y','z'].filter(a=>a!==axis),v=across.find(a=>a!==facing)
   uv.setXY(i,shift+get[axis](i)/run,(lane+.5+.98*get[v](i)/size[v])/lanes);tone.toArray(colors,3*i)
   if(wear){colors[i*3]+=.14*wear;colors[i*3+1]+=.078*wear;colors[i*3+2]+=.032*wear}
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g.translate(x,y,z))
 }
 return {board,rand,build(root){const m=new T.Mesh(mergeGeometries(parts),grain());m.receiveShadow=true;root.add(m);return m}}
}

// ---- The floor: long boards from the door to the bed, nailed to the joists.
export function floor(root,k,wide,deep){
 const {board,rand,build}=boards(1851),nail=new T.CircleGeometry(.0055,7).rotateX(-PI/2)
 k.box('stone',0x1b120b,0,-.06,0,2*wide+.4,.05,2*deep+.4)
 const joists=[-2.75,-1.4,0,1.4,2.75]
 for(let z=-deep-.05,row=0;z<deep;row++){
  const w=.185+.085*rand(),joint=joists[1+(row*2+(row%3))%3],y=-.02-.0016*rand()
  for(const [a,b] of [[-wide-.05,joint],[joint,wide+.1]]){
   const c=new T.Color([0xae9270,0xa28768,0xb69c7a,0x987d60,0xa98f70][Math.floor(rand()*5)]).multiplyScalar(.88+.2*rand())
   board(c,(a+b)/2,y,z+w/2,b-a-.003,.04,w-.005)
  }
  for(const x of joists)for(const s of x===joint?[-.022,.022]:[0])for(const f of [.2,.8])k.put('stone',nail.clone().translate(x+s,.0012,z+w*f),0x2b2019)
  z+=w
 }
 return build(root)
}
// Loose stalks: `heaps` as [x, z, half width, half depth, count, height].
// `ground(x,z,i)` tells how high it lies there, null leaves the stalk out.
export function straw(k,heaps,seed=9,ground=()=>0){
 const rand=dice(seed),tone=new T.Color(),hues=[0xd8bf7c,0xc7a75e,0xe3cf94,0xb8954f,0xcdb06c]
 for(const [x,z,rx,rz,count,high=0] of heaps)for(let i=0;i<count;i++){
  const a=rand()*2*PI,q=sqrt(rand()),u=x+rx*q*cos(a),v=z+rz*q*sin(a),y=.004+.006*rand()+high*(1-q*q)*rand(),l=.05+.13*rand()**1.4,t=rand()*PI,lift=(high?.03:.012)*rand(),r=.0018+.0011*rand()
  const c=tone.set(hues[i%5]).multiplyScalar(.75+.35*rand()).getHex(),end=[u+l*cos(t),y+lift,v+l*sin(t)],b=t+.5+rand(),on=ground(u,v,i)
  if(on===null||ground(end[0],end[2],0)===null)continue
  end[1]+=on
  k.stick('stone',c,[u,y+on,v],end,r,r*.8,4)
  // Every fourth one is broken.
  if(i%4===0){k.stick('stone',c,end,[end[0]+.6*l*cos(b),y+on,end[2]+.6*l*sin(b)],r,r*.7,4)}
 }
}
// Two pieces of wood, one let into the other and held by a peg. Looks along +z.
export function plainCross(){
 const group=new T.Group(),{board,build}=boards(33)
 board(0x7a5532,0,-.045,.013,.03,.36,.022,'y');board(0x835c37,0,.035,.015,.205,.029,.022,'x')
 build(group)
 const peg=new T.Mesh(new T.CylinderGeometry(.0045,.0045,.005,8).rotateX(PI/2),new T.MeshStandardMaterial({color:0x3d2816,roughness:.9}));peg.position.set(0,.035,.028);group.add(peg)
 return group
}
