import {undergrowth,trail} from './nature.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {species} from './journal.js?stack'

const V=T.Vector3,{sin,cos,PI}=Math
const clover=new V(1.86,.24,9.12),mushroom=new V(4.16,.25,-11.52)
const coin=new V(-1.18,.011,.24),letter=new V(4.91,.99,8.18)
export function clearFind(x,z){
 return Math.hypot(x-coin.x,z-coin.z)<.24||Math.hypot(x-clover.x,z-clover.z)<.27||Math.hypot(x-mushroom.x,z-mushroom.z)<.34
}
function krejcar(){
 // Map the photographed obverse onto the flat die, inside the rolled lip.
 // The two radii compensate for the slightly oblique reference photo.
 const face=new T.TextureLoader().load('krejcar.jpg')
 face.colorSpace=T.SRGBColorSpace
 face.repeat.set(596/676,606/684)
 face.offset.set((349-298)/676,1-(345+303)/684)
 const metal=new T.MeshStandardMaterial({color:0xb39465,metalness:.48,roughness:.48})
 const profile=[[0,-.005],[.058,-.005],[.0605,-.004],[.061,-.003],
  [.061,.0038],[.0605,.005],[.0595,.0057],[.0587,.0056],[.058,.0045]]
 const rim=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96),metal)
 const obverse=new T.Mesh(new T.CircleGeometry(.0581,96),new T.MeshStandardMaterial({
  map:face,bumpMap:face,bumpScale:.00028,metalness:.26,roughness:.57
 }))
 obverse.rotation.x=-PI/2
 obverse.position.y=.00455
 rim.add(obverse)
 rim.position.copy(coin)
 rim.rotation.set(0,Math.atan2(.02,.045),.09,'YXZ')
 return rim
}
function objects(scene,nest){
 const parts=[]
 function piece(g,c,x,y,z){
  const rgb=new T.Color(c),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3)rgb.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  parts.push(g.translate(x,y,z))
 }
 function oval(c,x,y,z,w,h,d,a=0){
  piece(new T.SphereGeometry(1,14,9).scale(w,h,d).rotateY(a),c,x,y,z)
 }
 function stick(c,a,b,r){
  const dir=b.clone().sub(a),mid=b.clone().lerp(a,.5)
  const g=new T.CylinderGeometry(r*.77,r,dir.length(),9)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()))
  piece(g,c,...mid)
 }
 undergrowth(scene,clover,mushroom)
 stick(0x648436,clover.clone().setY(0),clover,.004)
 const {x,y,z}=nest
 oval(0x64422b,x,y-.046,z,.19,.075,.19)
 for(let i=0;i<42;i++){
  const path=[]
  for(let j=0;j<=24;j++){
   const a=i*2.4+j*.21,r=.13+.067*(i%9)/8+.009*sin(7*a+i)
   path.push(new V(r*cos(a),-.074+.112*(i%9)/8+.014*sin(4*a+i)+.008*cos(9*a),r*sin(a)))
  }
  piece(new T.TubeGeometry(new T.CatmullRomCurve3(path),36,.004+.003*(i%4)/3,5),[0xaa783c,0x684627,0xc79962,0x775134][i%4],x,y,z)
 }
 for(let i=0;i<3;i++){
  const a=i*2.1,ex=x+.067*sin(a),ez=z+.067*cos(a)
  oval(0xb1dacf,ex,y+.033,ez,.043,.062,.043)
  for(let j=0;j<20;j++){
   const t=j*2.4+i,dy=(j+.5)/20,r=.043*Math.sqrt(1-dy*dy)
   oval(0x816451,ex+r*cos(t),y+.033+.062*dy,ez+r*sin(t),.0025,.002,.002)
  }
 }
 piece(new T.BoxGeometry(.152,.016,.259),0xffe0ab,...letter)
 piece(new T.CylinderGeometry(.026,.026,.014,14),0x982e17,letter.x,1.006,letter.z)
 for(const s of [-1,1])stick(0xb28b62,new V(4.84,1,letter.z+s*.126),new V(4.93,1,letter.z),.003)
 const money=krejcar()
 scene.add(money)
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return money
}
function glint(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const c=canvas.getContext('2d')
 c.translate(48,48)
 const light=c.createRadialGradient(0,0,1,0,0,48)
 light.addColorStop(0,'#ffec93');light.addColorStop(.33,'#ffab2888');light.addColorStop(1,'#ffab2800')
 c.fillStyle=light;c.fillRect(-48,-48,96,96)
 c.fillStyle='#fffaaf'
 for(let i=0;i<4;i++){
  c.beginPath();c.moveTo(-6,0);c.lineTo(0,-39);c.lineTo(6,0);c.fill();c.rotate(PI/2)
 }
 return new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false,toneMapped:false})
}
// Recordings in minivoice/ with the seconds each closeup lasts, in journal order.
// The letter is read on over the open journal, so its closeup stays short.
const spoken=[['clover',7.9],['nest',5.8],['butterflies',6.5],['cat',5],['coin',4.7],['letter',2],['mushroom',5.8],['tracks',5.7]]
export function discoveries(scene,book,cat,player,audio,nest){
 const money=objects(scene,nest),gold=glint(),targets=[]
 let current=null,time=0,pet=null,inspection=null
 // Camera offsets relative to the find, in journal order. The aim follows
 // moving subjects and the camera backs off on narrow screens.
 const shots=[
  new V(.03,.25,.085),new V(-.106,.432,.11),new V(.012,.122,.059),
  new V(.37,.32,.61),new V(.02,.153,.045),new V(-.25,.24,0),
  new V(-.24,.22,.35),new V(0,.82,.22)
 ]
 const aim=new V()
 function add(id,p,label,r=1.28,kind){
  const star=new T.Sprite(gold)
  star.visible=false
  scene.add(star)
  targets.push({id,p,label,r,kind,star})
 }
 add(0,clover,'Najít čtyřlístek')
 add(1,nest,'Prohlédnout hnízdo',1.72)
 add(3,cat.position,'Pohladit kocoura',1.13)
 add(4,coin,'Zvednout krejcar')
 add(5,letter,'Přečíst dopis')
 add(6,mushroom,'Prohlédnout hřib')
 trail.forEach((p,i)=>add(7,p,'Prozkoumat stopy · '+(i+1)+'/3',1.04,i))
 function butterfly(insect,id){add(2,insect.position,'Pozorovat · '+species[id],1.62,id)}
 function update(dt,pos,on){
  time+=dt
  const previous=current
  current=null
  money.visible=!book.found.has(4)
  let best=Infinity
  for(const [i,t] of targets.entries()){
   const {id,kind,p,star}=t
   const d=Math.hypot(pos.x-p.x,pos.z-p.z)
   star.visible=on&&d<5.6&&!book.found.has(id)&&!(id===2&&book.seen.has(kind))&&
    !(id===7&&book.tracks!==kind)&&!(id===3&&cat.drinking)
   if(!star.visible&&!(id===1&&on&&d<t.r))continue
   const phase=time*3+i*2.4
   star.position.copy(p)
   star.position.y+=(id===3?.56:id===2?.18:id===1?-.22:.32)+.042*sin(phase)
   if(id===1)star.position.z+=.24
   star.scale.setScalar((id===2?.16:.245)*(.84+.27*cos(phase))*Math.min(1,5.6-d))
   // Keep the offer steady during a short flight past the player.
   if(id===2&&d<t.r)t.until=time+2.6
   const lingering=id===2&&previous===t&&time<t.until&&d<3.6
   const score=d+(id===2?2:0)-(lingering?2:0)
   if((d<t.r||lingering)&&score<best){best=score;current=t}
  }
 }
 function inspect(target){
  const {id,kind}=target,[name,length]=spoken[id]
  // Butterflies and paw prints get their story with the last one of the three.
  const last=id===2?book.seen.size===2&&!book.seen.has(kind):id!==7||kind===2
  const told=!book.found.has(id)&&last&&audio.cue('journal-'+name,'replace')
  inspection={...target,remaining:told?length:2}
 }
 function closeInspection(){
  const {id,kind}=inspection
  inspection=null
  if(id!==5)audio.stopCues()
  if(!book.found.has(id))book.record(id,kind)
  if(id===3)cat.pet(false)
  if(id===5)book.launch.click()
 }
 function advance(dt){
  if(!inspection)return
  inspection.remaining-=dt
  if(inspection.remaining<=0)closeInspection()
 }
 function interact(pos){
  if(inspection){closeInspection();return}
  if(!current)return
  const target=current
  current=null
  if(target.id===3){
   pet={target,t:0,heading:Math.atan2(cat.position.x-pos.x,cat.position.z-pos.z),from:pos.clone()}
   cat.pet(true)
   audio.purr()
  }else inspect(target)
 }
 function stroke(dt,pos,free){
  if(!pet)return
  pet.t+=dt
  const {t,heading,from}=pet
  const ease=T.MathUtils.smoothstep
  const bend=ease(t,0,.65)*(1-ease(t,1.78,2.45))
  const forward=new V(sin(heading),0,cos(heading))
  const stance=cat.position.clone().addScaledVector(forward,-.64)
  if(free(stance.x,stance.z))pos.lerpVectors(from,stance,ease(t,0,.56))
  const hand=pos.clone().addScaledVector(forward,.23)
  hand.y=.84
  const back=cat.back().add(new V(0,.098,0)).addScaledVector(forward,.088*sin(10*t))
  player.reach(pos,hand.lerp(back,bend),bend,-.38,heading-.22)
  if(t>=2.45){
   inspect(pet.target)
   pet=null
  }
 }
 function frame(cam,pos){
  if(inspection){
   const {id,p}=inspection
   player.root.visible=false
   aim.copy(p)
   if(id===3)aim.y+=.23
   if(id===6)aim.y-=.065
   cam.position.copy(aim).addScaledVector(shots[id],1/Math.min(1,cam.aspect))
   cam.lookAt(aim)
   return
  }
  if(!pet)return
  const side=pet.heading+PI/2
  const p=cat.position
  // Stay on the courtyard side when the cat visits the bowl by the wall.
  const sign=sin(side)>0?1:-1
  const x=sign*1.52*sin(side),z=sign*1.52*cos(side)
  cam.position.set((p.x+pos.x)*.5+x,1.14,Math.max(1.48,(p.z+pos.z)*.5+z))
  cam.lookAt((p.x+pos.x)*.5,.51,(p.z+pos.z)*.5)
 }
 return {update,interact,advance,butterfly,stroke,frame,
  get watching(){
   const target=inspection||current
   return target?.id===2?target.p:null
  },
  get inspecting(){return !!inspection},
  get inspectingNest(){return inspection?.id===1},
  get busy(){return !!pet||!!inspection},
  get prompt(){return current?'E　·　'+current.label:''}
 }
}
