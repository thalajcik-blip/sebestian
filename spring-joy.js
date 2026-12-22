// Optional spring chores A–D. None of them blocks the story.
import * as T from 'three'
import {garden,blooms,eggs,grafts,barn} from './spring-garden.js'
import {ladder} from './spring-ladder.js?voice'
import {kit,glint} from './spring-props.js'
import {waterfall} from './spring-water.js'
import {cx,cz} from './chapel.mjs'

const {smoothstep}=T.MathUtils
// Text, then its start and end in chapter-one-joy.mp3 or the named track.
const lines={
 flower:['Květen je měsíc Panny Marie. Ať má na kapličce něco hezkého.',0,4.5],
 bound:['Tak, kytice je svázaná. Teď s ní do kapličky.',4.5,8.33],
 chapel:['Tak, Panenko Maria, to je od nás z Blažovic.',8.33,12.16],
 egg:['Kdepak mi ta slepice zase snesla?',12.16,14.65],
 nettle:['Au! Ale vejce mám.',14.65,17.2],
 basket:['Pět vajec. Bude z toho pořádná smaženice.',0,3.78,'basket'],
 dry:['Podívejme, štěpy se ujaly. Jen zem mají suchou. Ještě dneska jim musím donést vodu ze studny.',0,7.78,'grafts'],
 graft:['Loni na jaře jsem je štěpoval. Ať se jim daří.',17.2,20.66],
 heir:['Až jednou ponesou, bude to pro toho, kdo tu bude hospodařit po mně.',20.66,25]
}
export function joy(scene,pos,cam,player,obstacles,{submit,audio,well,flush},{say,talk,refresh,sister,go}){
 const plot=garden(scene,submit,obstacles)
 flush()
 const picked=new Set(),nest=new Set(),watered=new Set()
 let bound=false,basket=false,hauling=false,noticed=false,pour=null,current=null,time=0,tip=0
 const mend=ladder(scene,obstacles,player,audio,talk,refresh)
 const k=kit()
 k.piece(new T.CylinderGeometry(.15,.115,.25,20,1,true),0x9c7146)
 k.piece(new T.CylinderGeometry(.115,.115,.012,20),0x80592f,0,-.12,0)
 for(const y of [-.085,.09])k.piece(new T.CylinderGeometry(.139+y*.14,.135+y*.14,.024,20,1,true),0x47403a,0,y,0)
 k.piece(new T.TorusGeometry(.15,.008,8,28,Math.PI),0x47403a,0,.115,0)
 const pail=k.build(player.bucket,0,-.268,0)
 // The bail runs fore and aft through the closed hand.
 pail.rotation.y=Math.PI/2
 const water=new T.MeshStandardMaterial({color:0x7fb4bf,roughness:.1,transparent:true,opacity:.85})
 const pool=new T.Mesh(new T.CircleGeometry(.136,28).rotateX(-Math.PI/2),water)
 pool.position.y=.085;pail.add(pool);pail.visible=false
 const stream=waterfall(scene)
 const gold=glint()
 const stars=[...blooms.map(({at:[x,z]},i)=>[picked,i,x,.95,z]),...eggs.map(([x,y,z],i)=>[nest,i,x,y+(i===0||i===3?.75:.38),z])].map(([set,id,x,y,z])=>{
  const s=new T.Sprite(gold)
  s.position.set(x,y,z);s.visible=false;scene.add(s)
  return {set,id,y,s}
 })
 const lip=new T.Vector3()
 const at=(x,z,r)=>Math.hypot(pos.x-x,pos.z-z)<r
 function pick(set,list,r){
  let best=r,id=-1
  list.forEach(([x,z],i)=>{
   const d=Math.hypot(pos.x-x,pos.z-z)
   if(!set.has(i)&&d<best){best=d;id=i}
  })
  return id
 }
 // The first matching offer wins, so nearby chores never compete.
 function offer(evening){
  let id=pick(picked,blooms.map(b=>b.at),1.2)
  if(id>=0)return ['Utrhnout '+blooms[id].name,()=>{
   picked.add(id);plot.flowers[id].visible=false;audio.rustle()
   if(picked.size===1)say(lines.flower)
   if(picked.size===5)say(lines.bound)
  }]
  if(picked.size===5&&!bound&&at(cx+.5,cz,1.75))return ['Položit kytici Panně Marii',()=>{
   bound=plot.bouquet.visible=true;audio.discovery(true);say(lines.chapel)
  }]
  id=pick(nest,eggs.map(([x,,z])=>[x,z]),1.25)
  if(id>=0)return ['Sebrat vejce',()=>{
   const first=!nest.size
   nest.add(id);plot.clutch[id].visible=false
   audio.poultry(1,pos,true,pos,0)
   if(id===3)say(lines.nettle)
   else if(first)say(lines.egg)
  }]
  if(nest.size===5&&!basket&&sister(evening))return [evening?'Nechat vejce Mariance na lavici':'Odevzdat vejce Mariance',()=>{
   basket=true;audio.discovery(true)
   if(!evening)say(lines.basket,'Marianna')
  }]
  if(hauling){
   id=plot.grafts.findIndex((g,i)=>!watered.has(i)&&at(g.x,g.z,1.2))
   if(id>=0)return ['Zalít štěp',()=>{
    const {x,z}=plot.grafts[id]
    pour={id,x,z,t:0,heading:Math.atan2(x-pos.x,z-pos.z),from:pos.clone()}
   }]
  }else if(watered.size<3&&well.ready&&well.near(pos))return ['Nabrat vodu do vědra',()=>{
   hauling=true;well.empty();audio.pour(.6)
  }]
  if(!mend.done&&mend.near(pos))return ['Spravit žebřinu',()=>mend.open()]
  if(at(...barn.front,1.35))return ['Projít stodolou na humna',()=>{audio.gateSound(false);go(1.7,20.5,Math.PI)}]
  if(at(...barn.back,1.75))return ['Projít stodolou na dvůr',()=>{audio.gateSound(false);go(0,9.7,0)}]
 }
 function finishPour(){
  const {id}=pour
  pour=null;tip=0;hauling=false;stream.hide()
  watered.add(id);plot.grafts[id].wet()
  if(watered.size===3)say(lines.heir)
  else if(watered.size===1)say(lines.graft)
  refresh()
 }
 return {
  mend,
  get rows(){
   return [
    ['Natrhat kvítí Panně Marii',bound,picked.size===5?'Do kapličky':picked.size?picked.size+'/5':'Sad za stodolou'],
    ['Posbírat vejce',basket,nest.size===5?'Mariance':nest.size?nest.size+'/5':'Na dvoře'],
    ['Zalít mladé štěpy',watered.size===3,watered.size?watered.size+'/3':'Voda ze studny'],
    ['Spravit žebřinu',mend.done,'U stodoly']
   ]
  },
  get busy(){return !!pour||mend.playing},
  get playing(){return mend.playing},
  get hauling(){return hauling},
  // Turn slightly so that the right hand, not the chest, faces the tree.
  get heading(){return pour&&pour.heading+.32},
  get tip(){return tip},
  // Water is needed only while a graft is still dry.
  get cranking(){return !hauling&&watered.size<3},
  get prompt(){return current?.[0]??''},
  note(){return hauling?'Voda pro štěpy　·　Sad je za stodolou':''},
  interact(){
   if(!current||pour||mend.playing)return
   const act=current[1]
   current=null;act();refresh()
  },
  drop(){hauling=false},
  get state(){return {flowers:[...picked],bouquet:bound,eggs:[...nest],basket,grafts:[...watered],noticed,ladder:mend.done}},
  restore(s){
   for(const i of s.flowers??[])if(plot.flowers[i]){picked.add(i);plot.flowers[i].visible=false}
   for(const i of s.eggs??[])if(plot.clutch[i]){nest.add(i);plot.clutch[i].visible=false}
   for(const i of s.grafts??[])if(plot.grafts[i]){watered.add(i);plot.grafts[i].wet()}
   bound=plot.bouquet.visible=!!s.bouquet
   basket=!!s.basket
   noticed=!!s.noticed
   if(s.ladder)mend.restore()
  },
  update(dt,elapsed,on,evening,shown,quiet){
   time+=dt
   // The first look at the dry grafts, unless he already brings them water.
   if(on&&quiet&&!evening&&!noticed&&!hauling&&!watered.size&&grafts.some(([x,z])=>at(x,z,3.6))){
    noticed=true;say(lines.dry);refresh()
   }
   current=on?offer(evening):null
   for(const {set,id,y,s} of stars){
    const d=Math.hypot(pos.x-s.position.x,pos.z-s.position.z)
    s.visible=on&&!set.has(id)&&d<7
    if(!s.visible)continue
    s.position.y=y+.04*Math.sin(time*3+id)
    s.scale.setScalar(.22*(.84+.27*Math.cos(time*3+id))*Math.min(1,7-d))
   }
   pail.visible=hauling&&shown
   if(mend.playing){mend.update(elapsed,cam);return}
   if(!pour)return
   pour.t+=elapsed
   const {t,x,z,heading}=pour
   // Step up to the graft so that the water reaches its roots.
   const near=Math.hypot(pour.from.x-x,pour.from.z-z),stride=(near-.8)*smoothstep(t,0,.5)
   pos.x=pour.from.x+stride*Math.sin(heading);pos.z=pour.from.z+stride*Math.cos(heading)
   tip=smoothstep(t,.3,1)*(1-smoothstep(t,2.3,2.8))
   // The surface sinks towards the rim as the pail empties.
   const left=1-smoothstep(t,.7,2.3)
   pool.visible=left>.03
   pool.position.y=.085-.18*(1-left);pool.scale.setScalar(1-.18*(1-left))
   if(t-elapsed<.75&&t>=.75)audio.pour(1.5)
   // The water leaves the lowest point of the tilted rim.
   player.bucket.updateWorldMatrix(true,false)
   player.bucket.localToWorld(lip.set(0,-.145,.15))
   stream.update(lip,heading+.32,t-.75,1.5)
   plot.grafts[pour.id].wet(smoothstep(t,1.3,2.9))
   const side=heading-1.75,far=Math.max(2.2,1.75/cam.aspect)
   cam.position.set((pos.x+x)/2+far*Math.sin(side),1.45,(pos.z+z)/2+far*Math.cos(side))
   cam.lookAt((pos.x+x)/2,.78,(pos.z+z)/2)
   if(t>=2.9){pool.visible=true;pool.position.y=.085;pool.scale.setScalar(1);finishPour()}
  }
 }
}
