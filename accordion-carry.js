import * as T from 'three'
const {smoothstep}=T.MathUtils

// Reparent the playable instrument, retaining the bellows and all ten keys.
export function accordionCarry(player,instrument,bench,audio){
 const pack=player.root.getObjectByName('pack')
 const root=instrument.root,scene=root.parent
 const home=root.position.clone(),rest=root.quaternion.clone()
 const mount=new T.Group()
 mount.position.set(0,1.25,-.252)
 mount.rotation.x=.155
 pack.add(mount)
 const leather=new T.MeshStandardMaterial({color:0x62381e,roughness:.86})
 const brass=new T.MeshStandardMaterial({color:0xba884b,metalness:.45})
 for(const x of [-.055,.052]){
  const points=[[-.17,.145],[-.23,.172],[-.35,.174],[-.374,.14],[-.374,-.14],[-.35,-.177],[-.235,-.178],[-.17,-.15]]
  for(let i=1;i<points.length;i++){
   const [z,y]=points[i-1],[a,b]=points[i]
   const belt=new T.Mesh(new T.BoxGeometry(.019,Math.hypot(b-y,a-z)+.003,.005),leather)
   belt.position.set(x,(b+y)/2,(a+z)/2)
   belt.rotation.x=Math.atan2(a-z,b-y)
   mount.add(belt)
  }
  const buckle=new T.Mesh(new T.BoxGeometry(.028,.021,.009),brass)
  buckle.position.set(x,-.074,-.379);mount.add(buckle)
 }
 const stance=home.clone().add(new T.Vector3(.97,0,.19)).setY(0)
 const target=new T.Vector3()
 mount.visible=false
 let carried=false,time=0,busy=false
 function atEnd(p){return p.z>bench.z+.44}
 function attach(){
  mount.add(root)
  root.position.set(0,-.153,-.27)
  root.rotation.set(0,Math.PI,0)
  mount.visible=carried=true
 }
 function begin(){
  // The same insert runs backwards when taking it out for another song.
  scene.add(root)
  mount.visible=false
  busy=true
  time=0
 }
 function update(dt){
  const prev=time
  time+=dt
  const t=carried?1.64-time:time
  const reach=smoothstep(t,0,.42),lift=smoothstep(t,.42,1.64)
  root.position.copy(home)
  root.position.x+=.52*lift
  root.position.y+=.46*lift+.06*Math.sin(Math.PI*lift)
  root.rotation.y=Math.PI/2+.11-.34*lift
  target.copy(root.position)
  target.y+=.296+.19*(1-reach)
  target.x+=.055+.28*(1-reach)
  if(time<1.64)player.reach(stance,target,.49-.44*lift-.15*(1-reach),-.42)
  if(prev<.44&&time>=.44)audio.packSound('paper')
  if(time<1.64)return false
  busy=false
  if(carried){
   carried=false
   root.position.copy(home);root.quaternion.copy(rest)
  }else{
   attach()
   audio.packSound('close')
  }
  return true
 }
 function frame(cam){
  const scale=Math.max(1,.74/cam.aspect)
  cam.position.copy(home).add(new T.Vector3(.63,.83,-1.16).multiplyScalar(scale))
  cam.lookAt(home.x+.47,home.y+.53,home.z)
 }
 return {atEnd,begin,update,frame,get busy(){return busy},get carried(){return carried}}
}
