import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI,sin,cos}=Math
const tau=2*PI
const pots=[
 ['#bb603c','#ffe2ad','#63855e',.97,.048,.34],
 ['#1d3340','#fff0c8','#aeb85b',1.04,-.075,2.88],
 ['#ce744c','#fff0cb','#517967',.93,.085,.38],
 ['#738e98','#ffeabf','#bec65a',1.02,-.05,3.54],
 ['#8c3524','#ffdc99','#7d9a51',.96,.07,-.52]
]

function texture(width,height,draw){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 draw(canvas.getContext('2d'))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=T.RepeatWrapping
 map.anisotropy=4
 return map
}

// Slip painting is laid out in cylindrical coordinates around the belly.
function slipware([clay,cream,green],pattern){
 return texture(1024,512,c=>{
  c.fillStyle=clay;c.fillRect(0,0,1024,512)
  const wash=c.createLinearGradient(0,0,0,512)
  for(const [y,color] of [[0,'#2c120d68'],[.19,'#fffada16'],[.53,'#ffffff08'],[.76,'#1c120f50'],[.96,'#ffffff16'],[1,'#26110d50']])wash.addColorStop(y,color)
  c.fillStyle=wash;c.fillRect(0,0,1024,512)
  c.lineCap=c.lineJoin='round'
  function line(color,w,points){
   c.beginPath();c.strokeStyle=color;c.lineWidth=w
   for(const [x,y] of points)c.lineTo(x,y)
   c.stroke()
  }
  function dot(x,y,a,b,color,angle=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fill()
  }
  for(const y of [65,81,331,404,458,475]){
   line(cream,y===65||y===458?6:2,Array.from({length:129},(_,i)=>[i*8,y+1.6*sin(i*tau/32)]))
  }
  for(let i=0;i<16;i++){
   const x=i*64+32
   for(let j=0;j<3;j++){
    const r=28-8*j
    line([cream,green,'#f1ae55'][j],4,Array.from({length:19},(_,k)=>[x+r*cos(k*PI/18),395-r*1.52*sin(k*PI/18)]))
   }
   dot(x,390,4,5,cream)
   dot(x+32,358,3,5,cream)
  }
  if(pattern===0||pattern===2){
   for(let j=0;j<8;j++){
    const x=64+128*j
    line(cream,5,Array.from({length:90},(_,k)=>[x+12*sin(k*.36),102+k*2.35]))
    for(let i=0;i<12;i++)dot(x+(i%2?21:-21),111+i*17,3.5,4,cream)
   }
  }else{
   for(let j=0;j<6;j++){
    const x=1024*(j+.5)/6,y=194+9*sin(j*3)
    line(green,6,[[x,290],[x-8,254],[x,y]])
    for(const s of [-1,1]){
     dot(x+30*s,257,10,35,green,s*.97)
     line(cream,3,Array.from({length:45},(_,k)=>{
      const r=24-k*.44,a=k*.161
      return [x+s*(48-r*cos(a)),y+22+r*sin(a)]
     }))
     for(let k=0;k<4;k++)dot(x+s*(25+10*k),141+k*8,3,5,cream)
    }
    for(let k=0;k<7;k++){
     const a=tau*k/7
     dot(x+23*sin(a),y+23*cos(a),7,16,cream,-a)
    }
    dot(x,y,10,10,'#e0a13c')
    dot(x,y,5,5,'#8e3f27')
    dot(x,115,7,16,green)
   }
  }
  let seed=427+pattern
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<13000;i++)dot(rand()*1024,rand()*512,rand()*1.7,.9,i%2?'#ffffff23':'#391a1233')
 })
}

function pitcher(index,submit,x,y,z){
 const spec=pots[index], [clay,,,size,tilt,yaw]=spec
 const glazed=index!==0&&index!==2
 const paint=new T.MeshStandardMaterial({map:slipware(spec,index),roughness:glazed?.22:.67})
 const plain=new T.MeshStandardMaterial({color:clay,roughness:paint.roughness})
 // Hollow mouth, rolled rim, narrow neck, full shoulders and unglazed foot.
 const profile=[[.084,.119],[.084,.013],[.088,.002],[.105,0],[.112,.009],[.11,.02],
  [.098,.034],[.093,.071],[.098,.097],[.127,.13],[.155,.171],[.171,.227],
  [.172,.267],[.165,.308],[.146,.352],[.114,.389],[.096,.399],[.101,.41],[.098,.42]]
 const shape=new T.SplineCurve(profile.map(p=>new T.Vector2(...p))).getPoints(96)
 const body=new T.LatheGeometry(shape,64)
 const uv=body.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setY(j,shape[j%shape.length].y/.42)
 const loop=new T.CatmullRomCurve3([[.09,.043],[.158,.048],[.216,.099],[.222,.18],[.195,.237],[.16,.261]].map(p=>new T.Vector3(...p,0)))
 const handle=new T.TubeGeometry(loop,32,.019,12,false)
 const foot=new T.CylinderGeometry(.098,.099,.012,48).translate(0,.419,0)
 const base=new T.MeshStandardMaterial({color:glazed?0xb98460:0xd5996f,roughness:.89})
 for(const [name,g,m] of [['glaze',body,paint],['handle',handle,plain],['foot',foot,base]]){
  submit(name+index,g,m,x,y-.134*size,z,size,size,size,0xffffff,0,yaw,tilt)
 }
}

export function fence(boxes,submit,wood){
 const seats=[]
 const timber=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.035,roughness:.96})
 const cap=new T.MeshStandardMaterial({map:texture(128,128,c=>{
  c.fillStyle='#b69268';c.fillRect(0,0,128,128)
  c.strokeStyle='#65432574'
  for(let i=1;i<=17;i++){
   c.beginPath();c.ellipse(62,69,i*4.4,i*4,.08,0,tau);c.stroke()
  }
  for(const a of [.4,2.8,4.6]){
   c.beginPath();c.moveTo(64+cos(a)*26,64+sin(a)*26);c.lineTo(64+cos(a)*70,64+sin(a)*70);c.stroke()
  }
 }),roughness:1})
 const iron=new T.MeshStandardMaterial({color:0x493428,roughness:.78,metalness:.48})
 const nail=new T.SphereGeometry(.012,7,5)
 const poles=[],ends=[]
 for(const [x,y,z,,h,,,color] of boxes){
  if(color!=='ad926e'&&color!=='886645')continue
  const gate=color==='886645',side=Math.sign(x)
  const i=Math.round((Math.abs(x)-1.9)/.35)
  const px=gate?x:side*(2.03+.34*i)
  const pot=gate?-1:side<0?(i===1?0:-1):[1,3,5,7].indexOf(i)
  const jug=side>0&&pot>=0?pot+1:pot
  const phase=x*19.74
  const top=gate?2:y+h/2+.065*sin(phase)
  const radius=gate?.121:jug>=0?.063:.078+.009*cos(phase)
  const pz=z+.05-radius*.74
  const trunk=new T.CylinderGeometry(radius,radius*1.22,top+.05,14,9,true)
  const {position,uv}=trunk.attributes
  for(let k=0;k<position.count;k++){
   const t=uv.getY(k),a=uv.getX(k)*tau
   const warp=1+.042*sin(5*a+phase+t)+.021*cos(3*a+phase)
   position.setXYZ(k,px+position.getX(k)*warp+.017*sin(phase+4*t)*(1-t),
    position.getY(k)+(top-.05)/2,pz+position.getZ(k)*warp+.009*sin(phase+t*5)*(1-t))
   uv.setXY(k,.14+.091*Math.abs(sin(phase))+.17*uv.getX(k),t*.85+.14*cos(phase))
  }
  trunk.computeVertexNormals()
  poles.push(trunk)
  ends.push(new T.CircleGeometry(radius*1.015,14).rotateX(-PI/2).translate(px,top,pz))
  for(const level of [.4,1.1])submit('nails',nail,iron,px,level,pz+radius*1.09,1,1,.62,0xffffff)
  if(jug>=0)pitcher(jug,submit,px,top,pz)
  else if(gate||Math.abs(px)<4.5&&side>0)seats.push(new T.Vector3(px,top,pz))
 }
 submit('timber',mergeGeometries(poles),timber,0,0,0,1,1,1,0xd1c1a8)
 submit('end grain',mergeGeometries(ends),cap,0,0,0,1,1,1,0xffffff)
 return seats
}
