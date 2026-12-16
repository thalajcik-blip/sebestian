import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI,hypot}=Math
const plumage=new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
const red=0xcd2920,gold=0xd79a42,ink=0x20201f

function chicken(index){
 const rooster=index===3
 const [coat,neck,wing,tail]=[
  [0xb34e21,0xe39347,0x873815,0x42251c],
  [0xeee2ca,0xfff6df,0xd7c9ae,0x9b8166],
  [0x57443a,0xd6a259,0x352f30,0x242528],
  [0x273033,0xe48a29,0x9b381a,0x124443]
 ][index]
 const root=new T.Group(),parts=[]
 function add(g,color,x,y,z,rx=0,ry=0,rz=0){
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
  const rgb=new T.Color(color),colors=[]
  for(let i=0;i<g.attributes.position.count;i++)colors.push(...rgb)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(g)
 }
 function oval(c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
  add(new T.SphereGeometry(1,12,8).scale(a,b,d),c,x,y,z,rx,ry,rz)
 }
 function joint(parent,x,y,z){
  const mesh=new T.Mesh(mergeGeometries(parts),plumage)
  parts.length=0
  mesh.castShadow=mesh.receiveShadow=true
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 oval(coat,0,0,0,.112,.127,.187,.11)
 oval(coat,0,-.013,.09,.099,.111,.117)
 for(const s of [-1,1]){
  oval(coat,s*.05,-.076,0,.05,.083,.061)
  oval(wing,s*.083,.006,-.005,.047,.094,.141,.19)
  for(let k=0;k<6;k++){
   oval(k%3?wing:coat,s*(.113-.003*k),.042-.016*k,-.05-.009*k,.018,.023,.104,.33-.067*k)
  }
 }
 const body=joint(root,0,.239,0)
 for(let i=-3;i<=3;i++){
  const a=i*.19
  oval(tail,a*.071,.068,-.061,.024,.044,.114,.87-.52*Math.abs(a),-a*.48)
  if(rooster){
   const curve=new T.QuadraticBezierCurve3(new T.Vector3(),new T.Vector3(a*.08,.42,-.19),new T.Vector3(a*.18,.08+Math.abs(a)*.1,-.324+.14*Math.abs(a)))
   add(new T.TubeGeometry(curve,16,.014,7,false),i%2?tail:0x18272b,0,0,0)
  }
 }
 const fan=joint(body,0,.032,-.114)
 oval(neck,0,.092,0,.068,.145,.072)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  oval(i%3?neck:coat,.054*cos(a),.046,.054*sin(a),.014,.08,.015,-.26*sin(a),0,.26*cos(a))
 }
 const throat=joint(body,0,.014,.101)
 oval(neck,0,0,0,.052,.059,.059)
 add(new T.ConeGeometry(.023,.061,10),gold,0,-.011,.074,1.77)
 for(let i=0;i<5;i++){
  oval(red,0,.048+(rooster?.018:.003),.034-i*.018,.01,(rooster?.045:.022)-.003*Math.abs(i-2),.014,-.27)
 }
 for(const s of [-1,1]){
  oval(red,s*.012,-.048,.038,.012,rooster?.041:.022,.016)
  oval(gold,s*.046,.009,.023,.009,.012,.012)
  oval(ink,s*.052,.01,.024,.006,.008,.008)
  oval(0xfff8ec,s*.057,.013,.026,.002,.002,.002)
 }
 const head=joint(throat,0,.238,0)
 const legs=[-1,1].map(s=>{
  oval(gold,0,.066,-.01,.009,.077,.009,-.15)
  for(const a of [-.54,0,.54])oval(gold,sin(a)*.03,.005,cos(a)*.03,.004,.005,.037,0,a)
  return joint(root,s*.046,0,0)
 })
 root.scale.setScalar([.98,.93,1,1.15][index])
 root.name=rooster?'Rooster':'Hen '+index
 return {root,body,fan,throat,head,legs}
}

export function poultry(scene,free,debug=false,voice,onAlarm){
 let seed=976,time=0
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const clear=(x,z)=>x> -2.35&&x<4.4&&z>1.65&&z<11.85&&free(x,z)&&
  !(x< -1.49&&[2,8,11].some(row=>Math.abs(row-z)<.81))
 const flock=[[-.62,6.1],[1.16,5.36],[-.84,3.38],[.47,3.88]].map(([x,z],i)=>{
  const model=chicken(i)
  scene.add(model.root)
  model.root.position.set(x,0,z)
  model.root.rotation.y=i*2-1.25
  return {...model,id:i,mode:'peck',remaining:0,wait:.65+i*.62,phase:i,step:0,speed:0,tilt:0,heading:model.root.rotation.y}
 })
 function choose(f,player,escape){
  const p=f.root.position
  const away=Math.atan2(p.x-player.x,p.z-player.z)
  const base=escape?away:f.root.rotation.y+(rand()-.5)*3
  let best=-Infinity
  // Probe a fan of routes, keeping a clear landing space between flock mates.
  for(let k=0;k<16;k++){
   const angle=base+k*2.4+(rand()-.5)*.49
   const sx=sin(angle),sz=cos(angle)
   const range=escape?2.3+rand()*1.45:.66+rand()*1.4
   let length=0
   for(let d=.12;d<range;d+=.12){
    const x=p.x+d*sx,z=p.z+d*sz
    if(!clear(x,z)||flock.some(o=>o!==f&&hypot(o.root.position.x-x,o.root.position.z-z)<.42))break
    length=d
   }
   if(!length)continue
   const x=p.x+length*sx,z=p.z+length*sz
   const score=escape?hypot(x-player.x,z-player.z)+.44*cos(angle-away)+rand()*.65:
    length+.45*cos(angle-base)-.31*Math.abs(x)-.15*Math.abs(z-5.8)+rand()
   if(score>best){best=score;f.heading=angle;f.remaining=length}
  }
  if(best===-Infinity){f.wait=.15;return}
  f.mode=escape?'flee':'walk'
  if(escape)onAlarm?.()
  if(debug&&escape)console.info('Poultry startled',f.root.name,p.x,p.z,f.heading)
 }
 return (dt,player,food,onPeck)=>{
  if(dt<=0)return
  time+=dt
  for(const f of flock){
   const {root,body,fan,head,throat,legs}=f,p=root.position
   const near=hypot(p.x-player.x,p.z-player.z)<(food?.68:2.13)
   f.wait-=dt
   const wasFeeding=f.feeding
   f.feeding=false
   if(food&&!near){
    const a=f.id*PI/2
    const dx=food.x+.42*sin(a)-p.x,dz=food.z+.42*cos(a)-p.z
    const distance=hypot(dx,dz)
    if(distance<.14||hypot(food.x-p.x,food.z-p.z)<.51){
     if(debug&&!wasFeeding)console.info('Eating grain',root.name,p.x,p.z)
     f.feeding=true
     f.heading=Math.atan2(food.x-p.x,food.z-p.z)
     f.mode='peck';f.wait=.75;f.speed=0
    }else if(!f.detour||f.detour<=time){
     f.heading=Math.atan2(dx,dz)
     f.mode='approach';f.remaining=distance
    }
   }else if(near&&f.mode!=='flee')choose(f,player,true)
   else if(f.mode==='peck'&&f.wait<=0)choose(f,player,false)
   if(!food&&f.mode==='approach')f.mode='walk'
   const running=f.mode==='flee'
   voice?.(f.id,p,running,player,dt)
   const diff=f.heading-root.rotation.y
   root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*(running?21:8)))
   const speed=f.mode==='peck'?0:running?2.55:f.mode==='approach'?1.96:.46
   f.speed+=(speed-f.speed)*(1-Math.exp(-dt*12))
   const distance=f.speed*dt
   const obstructed=(x,z)=>!clear(x,z)||flock.some(o=>o!==f&&hypot(o.root.position.x-x,o.root.position.z-z)<.37&&
    hypot(o.root.position.x-p.x,o.root.position.z-p.z)>hypot(o.root.position.x-x,o.root.position.z-z))
   const x=p.x+distance*sin(root.rotation.y),z=p.z+distance*cos(root.rotation.y)
   const blocked=obstructed(x,z)
   if(!blocked){
    p.set(x,0,z)
    f.remaining-=distance
    f.step+=distance*2*PI/(running?.49:.31)
   }
   if(blocked&&f.mode==='approach'){
    // Skirt the bird in front instead of wandering away from the pile.
    const bearing=Math.atan2(food.x-p.x,food.z-p.z)
    if(!f.detour||time>=f.detour){
     const side=f.id%2?1:-1
     for(const turn of [0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.5,-2.5,PI]){
      const angle=bearing+turn*side
      if([.06,.24].some(d=>obstructed(p.x+d*sin(angle),p.z+d*cos(angle))))continue
      f.heading=angle
      f.detour=time+.47
      break
     }
    }
   }else if(f.mode!=='peck'&&(blocked||f.remaining<=0)){
    f.mode='peck';f.wait=1.6+rand()*2.9
    f.speed=0
   }
   const pace=Math.min(1,f.speed/.42),wave=time*(f.feeding?11:9)+f.phase*2.37
   // Count a single beak strike even when a slow frame skips the peak.
   if(f.feeding&&Math.floor((wave-PI/2)/(2*PI))!==Math.floor((wave-11*dt-PI/2)/(2*PI)))onPeck()
   const peck=f.mode==='peck'?Math.max(0,sin(wave))**2:0
   f.tilt+=((f.mode==='peck'?.35+1.618*peck:running?.82:.4)-f.tilt)*(1-Math.exp(-dt*42))
   body.position.y=.239+.012*pace*sin(2*f.step)-.018*peck
   body.rotation.x=.18*peck+.14*f.speed/2.55
   throat.rotation.x=f.tilt+.08*pace*sin(2*f.step)
   head.rotation.x=-f.tilt*.54
   head.rotation.y=.27*sin(time*2.3+f.phase)*(1-pace)*(1-peck)
   fan.rotation.x=.075*sin(wave*.55)-.12*pace
   for(let i=0;i<2;i++){
    const u=f.step+i*PI
    legs[i].position.y=.046*Math.max(0,sin(u))*pace
    legs[i].position.z=-.064*cos(u)*pace
   }
  }
 }
}
