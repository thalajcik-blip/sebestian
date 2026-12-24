// The old sandstone cross on the green by the bell tower, the same one in all
// three chapters. Only the flowers in the jugs follow the season.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {sculpt,matter,tint,dice} from './spring-find-models.js?carved'
import {crucifixModel} from './spring-crucifix.js?outdoors'

const {sin,cos,PI,abs,max}=Math
const {smoothstep}=T.MathUtils
export const oldCross=[-6.9,-3.6]
// Meadow blades would otherwise grow through the steps.
export const onSteps=(x,z)=>abs(x-oldCross[0])<.55&&abs(z-oldCross[1])<.65
const armAt=2.62

// Weathered sandstone: rain washes the edges, lichen settles on what faces the
// sky and moss climbs from the grass.
function weather(x,y,z,nx,ny,nz){
 const patch=.5+.25*sin(x*17+3*sin(z*11+y*5))+.25*sin(y*13+4*sin(x*7)+z*9)
 const stone=tint(0xc9b68d,0xfff3d6,.3+.55*patch+.2*ny)
 const streak=smoothstep(sin(x*41+z*37+2*sin(y*2)),.45,1)*(1-abs(ny))
 stone.lerp(new T.Color(0x8d7f63),.3*streak)
 if(ny<-.3)stone.lerp(new T.Color(0x8a7b5f),.4)
 stone.lerp(new T.Color(0xb8a552),.42*smoothstep(ny,.45,1)*smoothstep(patch,.5,.95))
 return stone.lerp(new T.Color(0x67713f),.7*smoothstep(.42-y,0,.42)*smoothstep(patch,.2,.75))
}

// Horizontal rings [y, half width, half depth, chamfer] joined into a shaft.
function tower(rings,split=3){
 const points=[],corners=([y,w,d,c])=>[[w,c-d],[w,d-c],[w-c,d],[c-w,d],[-w,d-c],[-w,c-d],[c-w,-d],[w-c,-d]].map(([x,z])=>[x,y,z])
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 for(let i=1;i<rings.length;i++){
  const low=corners(rings[i-1]),high=corners(rings[i])
  // Long faces get more rows, so the weathering has vertices to paint.
  const rows=Math.max(1,Math.ceil((rings[i][0]-rings[i-1][0])/.09))
  for(let s=0;s<8;s++)for(let r=0;r<rows;r++)for(let k=0;k<split;k++){
   const at=(u,v)=>mix(mix(low[s],low[(s+1)%8],u/split),mix(high[s],high[(s+1)%8],u/split),v/rows)
   const a=at(k,r),b=at(k+1,r),c=at(k+1,r+1),d=at(k,r+1)
   points.push(...a,...c,...b,...a,...d,...c)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.computeVertexNormals()
 return g
}

function grain(random){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 c.fillStyle='#f7f5f0';c.fillRect(0,0,256,256)
 // Every speck is drawn on both sides of the seam, so the tile repeats.
 const speck=(x,y,w,h,a,color)=>{
  c.fillStyle=color
  for(const u of [-256,0,256])for(const v of [-256,0,256]){c.beginPath();c.ellipse(x+u,y+v,w,h,a,0,2*PI);c.fill()}
 }
 for(let i=0;i<60;i++)speck(random()*256,random()*256,14+26*random(),5+9*random(),.15*random(),random()<.5?'#ffffff16':'#8b8b8b14')
 for(let i=0;i<1700;i++)speck(random()*256,random()*256,.5+random(),.5+random(),0,random()<.5?'#ffffff70':'#70707055')
 for(let i=0;i<16;i++)speck(random()*256,random()*256,.8+1.2*random(),.6+.8*random(),random()*3,'#6a5f4c77')
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
 return map
}
// Project the grain along whichever axis a face looks.
function project(g){
 const p=g.attributes.position,n=g.attributes.normal,uv=[]
 for(let i=0;i<p.count;i++){
  const a=abs(n.getX(i)),b=abs(n.getY(i)),c=abs(n.getZ(i))
  uv.push((a>b&&a>c?p.getZ(i):p.getX(i))*1.9,(b>=a&&b>=c?p.getZ(i):p.getY(i))*1.9)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}

function inscription(){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=384
 const c=canvas.getContext('2d')
 c.textAlign='center';c.textBaseline='middle'
 // A light lower lip under dark strokes makes the letters look cut in.
 for(const [color,shift] of [['#fff6dcb0',3],['#4a3d2be8',0]]){
  c.fillStyle=color
  for(const [text,y,size] of [['POCHVÁLEN',86,68],['BUĎ',172,56],['JEŽÍŠ',252,68],['KRISTUS',330,68]]){
   c.font=`600 ${size}px Georgia, serif`
   c.fillText(text,256+shift*.6,y+shift,470)
  }
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.Mesh(new T.PlaneGeometry(.47,.3525),new T.MeshStandardMaterial({map,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
}

function masonry(group,random){
 const k=sculpt()
 const stack=rings=>k.add(tower(rings),weather)
 // Two worn steps, the plinth with its mouldings and a smaller upper stage.
 stack([[-.1,.68,.58,.03],[.17,.68,.58,.03],[.2,.65,.55,.03],[.2,.4,.3,.03]])
 stack([[.15,.52,.43,.025],[.345,.52,.43,.025],[.37,.495,.405,.025],[.37,.3,.2,.025]])
 stack([[.36,.43,.34,.02],[.45,.43,.34,.02],[.475,.41,.32,.02],[.49,.38,.29,.02],[.525,.36,.27,.02],[1.06,.345,.255,.02],
  [1.08,.36,.27,.02],[1.105,.39,.3,.02],[1.12,.44,.35,.02],[1.19,.44,.35,.02],[1.215,.4,.31,.02],[1.25,.3,.24,.03],[1.29,.24,.2,.04]])
 stack([[1.28,.215,.18,.03],[1.33,.215,.18,.03],[1.35,.19,.155,.03],[1.51,.165,.135,.03],[1.525,.2,.17,.03],[1.57,.2,.17,.03],[1.62,.12,.115,.035]])
 // The cross itself with chamfered edges and trefoil ends.
 stack([[1.6,.095,.09,.03],[3.02,.076,.074,.025]])
 for(const s of [-1,1])k.add(tower([[0,.078,.074,.025],[.5,.072,.07,.025]]).rotateZ(-s*PI/2),weather,0,armAt,0)
 for(const [x,y,a] of [[0,3.02,0],[-.5,armAt,PI/2],[.5,armAt,-PI/2]]){
  const spot=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]
  k.add(new RoundedBoxGeometry(.19,.035,.17,2,.012).rotateZ(a),weather,...spot(0,-.012),0)
  for(const [u,v,r] of [[-.066,.05,.056],[.066,.05,.056],[0,.112,.062]]){
   const [px,py]=spot(u,v)
   k.add(new T.CylinderGeometry(r,r,.13,16).rotateX(PI/2),weather,px,py,0)
   for(const s of [-1,1]){
    k.add(new T.TorusGeometry(r*.8,.009,5,16),weather,px,py,s*.066)
    k.ball(weather,px,py,s*.064,r*.32,r*.32,.012,0,0,0,10)
   }
  }
 }
 // Raised frames on the plinth: the inscription in front, plain fields beside.
 const bar=(w,h,x,y,z,turn)=>{
  const g=new RoundedBoxGeometry(w,h,.024,1,.007).translate(x,y,z)
  k.add(turn?g.rotateY(turn):g,weather)
 }
 for(const [half,out,turn] of [[.27,.268,0],[.185,.356,PI/2],[.185,.356,-PI/2]]){
  for(const s of [-1,1]){
   bar(2*half+.03,.028,0,.79+s*.215,out-s*.003,turn)
   bar(.028,.43,s*half,.79,out,turn)
  }
  if(turn){
   // A carved lozenge with a boss.
   for(const s of [-1,1])for(const t of [-1,1])k.add(new RoundedBoxGeometry(.165,.018,.02,1,.006).rotateZ(-s*t*.86).translate(s*.054,.79+t*.062,out-.006).rotateY(turn),weather)
   k.ball(weather,Math.sign(turn)*(out-.008),.79,0,.018,.03,.03,0,0,0,10)
  }
 }
 // A flower in relief on the upper stage.
 for(let i=0;i<6;i++){
  const a=i*PI/3
  k.ball(weather,.042*sin(a),1.432+.042*cos(a),.148,.017,.03,.014,0,0,-a,10)
 }
 k.ball(weather,0,1.432,.153,.019,.019,.017,0,0,0,10)
 // Chips broken off the steps lie at their feet.
 for(let i=0;i<9;i++){
  const a=i*2.4+random(),r=.02+.025*random()
  k.add(new T.IcosahedronGeometry(r,0),weather,.8*cos(a),r*.4,.7*sin(a),a,i)
 }
 const map=grain(random)
 const mesh=k.build(matter(.95,{map,bumpMap:map,bumpScale:1.6}),group)
 project(mesh.geometry)
}

function moss(group,random){
 const k=sculpt(),green=(x,y,z,nx,ny)=>tint(0x4c5a2b,0x92984e,.45+.35*ny+.2*sin(x*90+z*70))
 for(let i=0;i<34;i++){
  // Clumps of small cushions in the joints of the steps, fewer in front.
  const low=i%3,side=i%4,w=[.69,.525,.435][low],d=[.59,.435,.345][low],y=[0,.2,.37][low],t=2*random()-1
  if(side===0&&random()<.6)continue
  for(let j=0;j<7;j++){
   const along=(random()-.5)*.13,[x,z]=side%2?[side===1?w:-w,t*d+along]:[t*w+along,side?-d:d]
   const s=.006+.011*random()
   k.ball(green,x+.012*(random()-.5),y+.002,z+.012*(random()-.5),s*1.3,s*.8,s*1.3,0,0,0,5)
  }
 }
 k.build(matter(1),group)
}

// Two glazed jugs that the women keep filled.
function flowers(group,spring,random){
 const k=sculpt(),leaf=[0x587331,0x74893c]
 const colours=spring==='summer'?[0xd63a22,0xfff7e6,0x4a68cf,0xe0b04a]:spring?[0xf6f0ff,0xb48ad6,0xf0cf3c,0xf2b1c6]:[0x8d5fa8,0xc65a28,0xe2a62f,0xb53f4c]
 for(const s of [-1,1]){
  const x=s*.36,z=.5,glaze=(a,y)=>tint(s<0?0x4e6378:0x6b3a20,s<0?0xa9b7bd:0xb87443,.35+.3*sin(y*70)+.3*a)
  k.add(new T.LatheGeometry([[0,0],[.036,0],[.05,.03],[.053,.06],[.043,.095],[.029,.115],[.031,.132],[.037,.14],[.031,.138],[.024,.115]].map(p=>new T.Vector2(...p)),18),(a,y,b,nx)=>glaze(nx,y),x,.2,z)
  k.limb(()=>new T.Color(s<0?0x64788a:0x87502c),[[x+s*.032,.322,z],[x+s*.075,.315,z],[x+s*.078,.27,z],[x+s*.05,.245,z]],()=>.0065,10,6)
  for(let i=0;i<15;i++){
   const a=i*2.4+s,lean=.02+.075*Math.sqrt(i/15),top=[x+lean*sin(a),.5+.07*random()-lean*.5,z+lean*cos(a)*.8+.01]
   k.limb(leaf[i%2],[[x,.32,z],[x+lean*.4*sin(a),.42,z+lean*.35*cos(a)],top],()=>.0028,5,4)
   k.ball(leaf[(i+1)%2],x+lean*.7*sin(a+.5),.4+.04*random(),z+lean*.7*cos(a+.5),.009,.032,.004,.5*cos(a),a,-.6*sin(a),6)
   const colour=colours[(i+(s>0?1:0))%4]
   for(let j=0;j<6;j++){
    const b=j*PI/3+i
    k.ball(colour,top[0]+.0115*cos(b),top[1]+.003,top[2]+.0115*sin(b),.0088,.0042,.0088,.4*sin(b),0,-.4*cos(b),5)
   }
   k.ball(0xd99a24,top[0],top[1]+.005,top[2],.005,.004,.005,0,0,0,6)
  }
 }
 k.build(matter(.7),group)
}

export function waysideCross(scene,obstacles,spring){
 const [x,z]=oldCross,group=new T.Group(),random=dice(1817)
 group.name='Wayside cross'
 masonry(group,random)
 moss(group,random)
 flowers(group,spring,random)
 const words=inscription()
 words.position.set(0,.79,.2645);words.rotation.x=-.028;words.receiveShadow=true
 group.add(words)
 // Painted corpus with gilded rays, pinned to the face of the stone.
 const corpus=crucifixModel(true)
 corpus.scale.setScalar(1.7);corpus.position.set(0,armAt,-.05)
 corpus.traverse(mesh=>{if(mesh.name==='Corpus')mesh.castShadow=true})
 group.add(corpus)
 // It looks across the green to the well.
 group.position.set(x,0,z);group.rotation.y=PI/2-.12
 scene.add(group)
 // Nothing here ever moves.
 group.traverse(mesh=>{mesh.updateMatrix();mesh.matrixAutoUpdate=false})
 obstacles.push([x,0,z,1.25,3.2,1.4])
}
