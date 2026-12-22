import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {soften} from './villagers.js?desk'

const {sin,cos,PI,abs}=Math
const {damp,clamp,smoothstep}=T.MathUtils
const bell=x=>Math.exp(-x*x)

// Weather a softened face with the creases and sunken cheeks of old age.
export function age(face){
 const {position:p,color:c}=face.geometry.attributes
 for(let i=0;i<p.count;i++){
  const u=abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
  if(z<.025)continue
  if(i>=face.userData.skinVertices){
   if(y<1.62&&y>1.585&&u<.033&&c.getX(i)>c.getY(i)*2)c.setXYZ(i,.39,.148,.098)
   if(abs(c.getX(i)-.12)<.0001&&y>1.675)c.setXYZ(i,.39,.33,.26)
   continue
  }
  const cheek=bell((u-.057)/.023)*bell((y-1.618)/.025)
  const tip=bell(u/.017)*bell((y-1.637)/.02)
  const eye=bell((u-.037)/.026)
  const bag=eye*bell((y-1.661-.006*cos(88*u))/.003)
  const fold=bell((u-.026+.49*(y-1.618))/.003)*bell((y-1.613)/.029)
  const brow=bell(u/.052)*bell((y-1.72)/.016)*Math.pow(.5+.5*cos(y*580+1.6*cos(68*u)),4)
  const fan=bell((u-.067)/.011)*bell((y-1.672)/.012)*(.5+.5*cos(510*y+3*sin(78*u)))
  const lines=fold+bag+.65*brow+.6*fan
  const shade=.91-.43*lines-.23*cheek-.32*eye*bell((y-1.668)/.014)
  c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
  p.setZ(i,z+.014*tip-.009*cheek-.0023*lines)
  p.setY(i,y-.006*tip-.008*cheek)
 }
 face.geometry.computeVertexNormals()
}

// Keep the mouth lining and the two speech targets of the shared portrait.
function portrait(template,head){
 const face=template.getObjectByName('head').clone(),lining=face.children[0]
 face.geometry=face.geometry.clone()
 soften(face,lining,false)
 age(face)
 face.position.set(0,-1.54,0)
 head.add(face)
 return voice=>{
  for(const part of [face,lining]){
   part.morphTargetInfluences[0]=voice.open
   part.morphTargetInfluences[1]=voice.round
  }
  lining.visible=voice.open>.025
 }
}

function weave(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=96
 const ctx=tile.getContext('2d')
 ctx.fillStyle='#eee5da';ctx.fillRect(0,0,96,96)
 for(let i=0;i<96;i+=4){
  ctx.fillStyle=i%24?'#39271935':'#39271990'
  ctx.fillRect(i,0,2,96);ctx.fillRect(0,i,96,2)
 }
 const map=new T.CanvasTexture(tile)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(16,4)
 map.colorSpace=T.SRGBColorSpace
 return map
}

export function rozalie(scene,template,{seated=false}={}){
 const root=new T.Group(),body=new T.Group(),head=new T.Group()
 root.name='Rozálie'
 scene.add(root);root.add(body);body.add(head)
 // Upper body coordinates are relative to the seated pose.
 body.position.y=seated?0:.155
 const wool=0x493f37,skirt=0x38312e,hood=0x302d2b,skin=0xd79c7a,wood=0x97633b
 const plaid=weave()
 // Batch rigid details (fringe, beads, stitches) per joint and fabric.
 const batches=new Map()
 function add(parent,color,g,map=null){
  const rgb=new T.Color(),colors=[]
  for(let i=0;i<g.attributes.position.count;i++){
   rgb.set(typeof color==='function'?color(i,g.attributes.position):color)
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const key=parent.id+'-'+(map?.id??0)
  if(!batches.has(key))batches.set(key,{parent,map,parts:[]})
  batches.get(key).parts.push(g)
 }
 function oval(parent,color,x,y,z,w,h,d){
  add(parent,color,new T.SphereGeometry(1,12,9).scale(w,h,d).translate(x,y,z))
 }
 function line(parent,color,r,points,n=12){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  add(parent,color,new T.TubeGeometry(path,n,r,8))
 }
 function sheet(parent,color,w,h,point,map){
  const g=new T.PlaneGeometry(1,1,w,h)
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)
   g.attributes.position.setXYZ(j*(w+1)+i,...point(i/w,j/h))
  g.computeVertexNormals()
  add(parent,color,g,map)
 }
 // Each cross section gives height, half width, depth and forward offset.
 function loft(parent,color,rows,fold=.012,start=-PI,end=PI){
  sheet(parent,color,96,rows.length-1,(u,v)=>{
   const [y,w,d,z]=rows[Math.round(v*(rows.length-1))]
   const a=start+u*(end-start),k=1+fold*(sin(18*a+v)+.42*cos(29*a-2*v))
   return [w*k*sin(a),y,z+d*k*cos(a)]
  })
 }
 const hem=seated?
  [[.14,.242,.178,.31],[.22,.236,.17,.31],[.44,.207,.158,.3],[.54,.207,.264,.17],[.62,.20,.27,.15],[.675,.19,.24,.135],[.693,.18,.165,.058],[.72,.17,.14,.025]]:
  [[.14,.263,.223,0],[.22,.254,.216,0],[.48,.232,.183,0],[.69,.211,.167,0],[.8,.189,.15,.016],[.87,.17,.14,.025]]
 loft(root,skirt,hem,.029)
 // Repaired apron with an uneven hem, following the knees when seated.
 const apron=hem.slice(1).map(([y,w,d,z])=>[y,w+.01,d+.012,z])
 loft(root,0x897561,apron,.021,-.99,.99)
 function patch(u,v){
  const a=.39+.292*u,t=(.054+.092*v+.014*u)/(apron[1][0]-.22)
  const w=T.MathUtils.lerp(apron[0][1],apron[1][1],t)
  const d=T.MathUtils.lerp(apron[0][2],apron[1][2],t)
  const z=T.MathUtils.lerp(apron[0][3],apron[1][3],t)
  const k=1.015+.021*(sin(18*a+t/(apron.length-1))+.42*cos(29*a-2*t/(apron.length-1)))
  return [w*k*sin(a),.274+.092*v+.014*u,z+d*k*cos(a)]
 }
 sheet(root,0x695343,12,6,patch)
 for(let i=0;i<6;i++)for(const v of [0,1]){
  const [x,y,z]=patch(i/6,v)
  line(root,0xc3aa85,.0014,[[x,y-.004,z+.001],[x+.002,y+.004,z+.001]],2)
 }
 for(const s of [-1,1]){
  const x=s*.104,z=seated?.322:0
  line(root,0x594e43,.047,[[x,.06,z],[x,.15,z],[x,.31,z+.02]])
  for(let i=0;i<4;i++)oval(root,0x473d35,x,.09+i*.017,z,.05,.009,.05)
  oval(root,0x2d201a,x,.019,z+.037,.063,.018,.118)
  oval(root,0x513627,x,.05,z+.042,.062,.043,.115)
  oval(root,0x483024,x,.067,z,.061,.054,.072)
  for(let i=0;i<3;i++)line(root,0x281b15,.003,[[x-.032,.084-i*.004,z+.043+i*.014],[x,.104-i*.006,z+.044+i*.014],[x+.032,.084-i*.004,z+.043+i*.014]])
 }
 loft(body,wool,[[.632,.208,.163,.025],[.69,.195,.154,.03],[.744,.17,.142,.046],[.822,.189,.161,.064],[.922,.202,.164,.083],[.988,.195,.149,.106],[1.046,.155,.112,.127],[1.071,.078,.073,.152],[1.072,0,0,.152]])
 for(let j=0;j<5;j++)oval(body,0x271f19,0,.71+j*.058,.186+j*.017,.011,.011,.007)
 // A single shawl slopes from the rounded back to two long front points.
 function shawl(u,v){
  const a=.39+u*(2*PI-.78),f=cos(a),front=Math.max(0,f)
  const k=sin(v*PI*.58),pleat=.005*sin(a*22+v*3)*v
  const y=1.069-.021*f-.22*v*v-.171*v*v*Math.pow(abs(f),4)
  return [sin(a)*(.109+.185*k+pleat)*(1-.32*front*v),y,.128-.026*v+f*(.109+.102*k+pleat)]
 }
 sheet(body,0x886345,96,28,shawl,plaid)
 for(let i=0;i<=92;i++){
  const [x,y,z]=shawl(i/92,1)
  line(body,i%2?0x493426:0x634732,.0026,[[x,y,z],[x*1.025,y-.021,z],[x*1.04,y-.043-.013*sin(i*7),z+.006*sin(i)]],4)
 }
 head.position.set(0,.957,.213)
 head.scale.setScalar(.94)
 const speak=portrait(template,head)
 // A hood open around the face, gathered at the chin.
 for(const hair of [true,false]){
  const silver=(i,p)=>p.getY(i)<.113?hood:[0xdbcdbb,0xc0b29f,0xeee3d3][i%3]
  sheet(head,hair?silver:hood,112,40,(u,v)=>{
   const a=2*PI*u,f=cos(a),phi=(hair?1.13:1.04)+v*(PI-(hair?1.13:1.04))
   const fold=hair?.001*sin(96*a+12*v):.002*sin(14*a+7*v)
   const r=(hair?-.013:0)+fold
   const x=(.12+r)*sin(a)*sin(phi)*(1+.12*f)
   const y=.129+(.174+r)*f*sin(phi)
   const z=(.174+r)*cos(phi)+.023*f*f*(1-v)
   const rim=1-smoothstep(v,0,.26)
   const edge=hair?.077+.053*f*f:.093+.043*f*f
   return [x*(1-rim*(hair?.22:.1)),y-rim*(hair?.032:.019)*f,
    z+rim*(edge-z)+.007*rim*sin(4*a)**2]
  })
 }
 for(const s of [-1,1]){
  sheet(head,hood,10,12,(u,v)=>[s*(.055*v+(u-.5)*.045*sin(PI*v)),.006-.114*v,.109+.026*v+.009*sin(u*6)])
  for(let i=0;i<6;i++)line(head,i%2?0xc1b4a4:0xf1e3cf,.0016,[[s*.053,.21,.114],[s*(.078+i*.002),.166,.075],[s*(.087+i*.002),.118,.066],[s*(.094+i*.002),.074+i*.006,.072]])
 }
 oval(head,hood,0,.003,.111,.023,.02,.021)
 const caneX=seated?-.404:-.232,grip=seated?.825:.685
 for(const s of [-1,1]){
  const right=s<0,x=right?caneX:(seated?.155:.047),y=right?grip:(seated?.957:.747),z=right?.302:(seated?.319:.364)
  const elbow=[s*(right&&seated?.281:.239),seated?.832:.748,.175]
  const wrist=[x+s*(right&&seated?-.053:.055),y+.015,z-.046]
  const path=new T.CatmullRomCurve3([[s*.169,.955,.094],elbow,wrist].map(p=>new T.Vector3(...p)))
  const frames=path.computeFrenetFrames(32,false)
  sheet(body,wool,24,32,(u,v)=>{
   const j=Math.round(v*32),r=.074-.024*v+.004*sin(v*37+3*cos(PI*2*u))+.005*cos(6*PI*u)
   return path.getPointAt(v).addScaledVector(frames.normals[j],r*cos(2*PI*u)).addScaledVector(frames.binormals[j],r*sin(2*PI*u)).toArray()
  })
  oval(body,wool,...wrist,.051,.05,.05)
  line(body,skin,.03,[wrist,[x,y+.016,z],[x,y+.014,z+.017]])
  oval(body,skin,x,y+.015,z,.043,.027,.039)
  for(let i=0;i<4;i++){
   const dx=x+(i-1.5)*.016
   line(body,skin,.008,[[dx,y+.029,z],[dx,y+.02,z+.032],[dx,y-.005,z+.043],[dx,y-.019+i*.002,z+.029]])
  }
  line(body,skin,.011,[[x-s*.024,y+.014,z-.015],[x-s*.044,y,z+.004],[x-s*.03,y-.012,z+.025]])
  if(!right){
   const bead=t=>[x+.035*sin(t),y-.083+.084*cos(t),z+.025+.009*sin(t)]
   const loop=Array.from({length:33},(_,i)=>bead(2*PI*i/32))
   line(body,0x382216,.002,loop,64)
   for(let i=0;i<32;i++)oval(body,i%5?0x8c4c26:0xb27540,...loop[i],.006,.007,.006)
   for(let j=1;j<=3;j++)oval(body,wood,x,y-.167-j*.012,z+.025,.006,.007,.006)
   for(const [w,h,dy] of [[.009,.063,.23],[.041,.009,.219]])
    add(body,wood,new T.BoxGeometry(w,h,.008).translate(x,y-dy,z+.025))
  }
 }
 const top=grip+body.position.y,foot=caneX-.026
 line(root,wood,.014,[[foot,.008,.319],[caneX-.015,.19,.3],[caneX-.024,.37,.31],[caneX,.57,.305],[caneX-.006,.69,.299],[caneX,top,.302]])
 for(const [dx,y,z] of [[-.015,.19,.3],[-.024,.37,.31],[0,.57,.305]])
  oval(root,0x79502f,caneX+dx,y,z,.019,.024,.016)
 line(root,0x87542e,.018,[[caneX-.067,top-.041,.302],[caneX-.054,top-.008,.302],[caneX,top,.302],[caneX+.048,top-.009,.302]])
 for(const {parent,map,parts} of batches.values()){
  const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.93}))
  m.castShadow=m.receiveShadow=true
  parent.add(m)
 }
 batches.clear()
 let time=0
 function pose(dt,target,voice){
  time+=dt
  const bearing=Math.atan2(target.x-root.position.x,target.z-root.position.z)-root.rotation.y
  const turn=Math.atan2(Math.sin(bearing),Math.cos(bearing))
  head.rotation.y=damp(head.rotation.y,clamp(turn,-.57,.57),4,dt)
  head.rotation.x=.066+.022*sin(time*1.86)+.045*voice.open
  head.position.y=.957+.003*sin(time*1.86)
  speak(voice)
 }
 return {root,pose}
}
