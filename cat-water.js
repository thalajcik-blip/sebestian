import * as T from 'three'

const {smoothstep}=T.MathUtils
export function catWater(scene,player,feed,well,audio,cat){
 const {dish,waterLevel}=feed
 const cup=new T.Group()
 scene.add(cup)
 const enamel=new T.MeshStandardMaterial({color:0xe1d7bc,side:T.DoubleSide,roughness:.36})
 const blue=new T.MeshStandardMaterial({color:0x25445e,roughness:.28})
 const water=new T.MeshStandardMaterial({color:0x94d0dc,roughness:.1,transparent:true,opacity:.76,side:T.DoubleSide})
 function part(parent,geometry,material,x=0,y=0){
  const mesh=new T.Mesh(geometry,material)
  parent.add(mesh)
  mesh.position.set(x,y,0)
  return mesh
 }
 const horizontal=g=>g.rotateX(-Math.PI/2)
 part(cup,new T.CylinderGeometry(.069,.06,.14,40,1,true),enamel)
 part(cup,horizontal(new T.CircleGeometry(.06,40)),enamel,0,-.07)
 part(cup,horizontal(new T.TorusGeometry(.069,.004,8,40)),blue,0,.07)
 part(cup,new T.TorusGeometry(.044,.009,10,32),blue,.086)
 const pool=part(cup,horizontal(new T.CircleGeometry(.065,36)),water)
 const target=new T.Vector3()
 const dipStance=new T.Vector3(3.14,0,-7.59)
 const pourStance=new T.Vector3(-1.11,0,2.38)
 function hold(stance,bend){
  target.set(.122,0,0).applyQuaternion(cup.quaternion).add(cup.position)
  player.reach(stance,target,bend,-.3-.67*cup.rotation.z)
 }
 const stream=part(scene,new T.CylinderGeometry(.011,.007,1,14),water)
 const ripple=part(scene,horizontal(new T.RingGeometry(.9,1,32)),water)
 cup.visible=stream.visible=ripple.visible=false
 const near=p=>Math.hypot(p.x-dish.x,p.z-dish.z)<1.6&&Math.abs(p.z-dish.z)<.78
 let served=false,action='',held=false,time=0,level=0
 function prompt(p){
  if(action)return action==='dip'?'Nabírám vodu…':'Nalévám vodu kocourovi…'
  if(held&&near(p))return 'E　·　Nalít vodu do misky'
  if(!held&&!level&&well.ready&&well.near(p))return 'E　·　Nabrat vodu pro kocoura'
  return ''
 }
 function interact(p){
  if(action||!prompt(p))return
  action=held?'pour':'dip'
  audio.say(held?'pour':'scoop','cat-water')
  if(!held)well.releaseCrank()
  time=0
  cup.visible=true
 }
 function update(dt){
  if(!action){
   if(level&&cat.drinking){
    level=Math.max(0,level-dt/4.7)
    waterLevel(level)
   }
   return
  }
  const prev=time
  time+=dt
  const ease=(a,b)=>smoothstep(time,a,b)
  if(action==='dip'){
   const dip=ease(.09,.78)-ease(.96,1.66)
   cup.position.copy(well.pail.position)
   cup.position.x+=.26*(1-dip)
   cup.position.z+=.088
   cup.position.y+=.39-.248*dip
   cup.rotation.z=.51*(ease(.15,.64)-ease(.79,1.09))
   if(time<1.8)hold(dipStance,.04+.18*dip)
   pool.visible=time>.73
   pool.position.y=.052
   if(prev<.67&&time>=.67)audio.pour(.42)
   if(time>=1.8){held=true;cup.visible=false;action=''}
   return
  }
  const reach=ease(0,.66)-ease(2.56,3.12)
  const tilt=.32*ease(.35,.8)+1.2*ease(.8,2.25)-1.52*ease(2.25,2.79)
  cup.rotation.z=tilt
  const lip=new T.Vector3(-.069,.07,0).applyQuaternion(cup.quaternion)
  cup.position.copy(dish)
  cup.position.x+=.019-lip.x+.36*(1-reach)
  cup.position.y=.61-.24*reach
  if(time<3.12)hold(pourStance,.62+.35*reach)
  lip.add(cup.position)
  level=ease(.8,2.25)
  waterLevel(level)
  pool.position.y=.052-.11*level
  pool.visible=level<.93
  if(prev<.8&&time>=.8)audio.pour(1.46)
  stream.visible=ripple.visible=time>.8&&time<2.25
  const height=.014+.05*level
  const flow=(ease(.8,.94)-ease(2.1,2.25))*(1+.09*Math.sin(time*38))
  stream.position.copy(lip)
  stream.position.y=(lip.y+height)/2
  stream.scale.set(flow,lip.y-height,flow)
  ripple.position.set(lip.x,height+.002,lip.z)
  ripple.scale.setScalar(.012+.078*((time*3)%1))
  if(time>=3.12){
   served=true;action='';held=false;cup.visible=false
   cat.invite()
  }
 }
 function frame(cam){
  if(!action)return
  const dip=action==='dip'
  const center=(dip?well.pail.position:dish).clone()
  center.y+=dip?.245:.49
  center.x+=.44
  const offset=dip?new T.Vector3(-.12,.54,1.08):new T.Vector3(.12,.85,-.83)
  cam.position.copy(center).addScaledVector(offset,Math.max(1,.76/cam.aspect))
  cam.lookAt(center)
 }
 function observe(p){
  if(action||held)return
  if(cat.drinking&&level>0&&p.distanceTo(dish)<4)audio.once('drinking')
  else if(!served&&near(p))audio.once('dry-bowl')
 }
 function hint(p){
  if(held)return 'Voda pro kocoura　·　Miska je u schodů do domu'
  return near(p)&&!level?'Pro vodu do misky zajdu ke studni na návsi.':''
 }
 return {prompt,interact,update,frame,hint,observe,get served(){return served},get held(){return held},get busy(){return !!action}}
}
