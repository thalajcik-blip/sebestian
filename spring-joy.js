// Optional spring chores A–D. None of them blocks the story.
import * as T from 'three'
import {garden,blooms,eggs,barn} from './spring-garden.js'
import {ladder} from './spring-ladder.js'
import {kit,glint} from './spring-props.js'
import {cx,cz} from './chapel.mjs'

const {smoothstep}=T.MathUtils
const lines={
 flower:'Květen je měsíc Panny Marie. Ať má na kapličce něco hezkého.',
 bound:'Tak, kytice je svázaná. Teď s ní do kapličky.',
 chapel:'Tak, Panenko Maria, to je od nás z Blažovic.',
 egg:'Kdepak mi ta slepice zase snesla?',
 nettle:'Au! Ale vejce mám.',
 basket:'Pět vajec. Bude z toho pořádná smaženice.',
 graft:'Loni na jaře jsem je štěpoval. Ať se jim daří.',
 heir:'Až jednou ponesou, bude to pro toho, kdo tu bude hospodařit po mně.',
 rung:'Drží jako nová.'
}
export function joy(scene,pos,cam,player,obstacles,{submit,audio,well,flush},{say,refresh,sister,go}){
 const plot=garden(scene,submit,obstacles)
 flush()
 const picked=new Set(),nest=new Set(),watered=new Set()
 let bound=false,basket=false,hauling=false,pour=null,current=null,time=0
 const mend=ladder(scene,obstacles,player,audio,say,success=>{if(success)say(lines.rung);refresh()})
 const k=kit()
 k.piece(new T.CylinderGeometry(.15,.115,.25,20,1,true),0x9c7146)
 k.piece(new T.CylinderGeometry(.115,.115,.012,20),0x80592f,0,-.12,0)
 for(const y of [-.085,.09])k.piece(new T.CylinderGeometry(.139+y*.14,.135+y*.14,.024,20,1,true),0x47403a,0,y,0)
 k.piece(new T.TorusGeometry(.15,.008,8,28,Math.PI),0x47403a,0,.115,0)
 const pail=k.build(player.carry,0,.05,.02)
 const water=new T.MeshStandardMaterial({color:0x7fb4bf,roughness:.1,transparent:true,opacity:.85})
 const pool=new T.Mesh(new T.CircleGeometry(.136,28).rotateX(-Math.PI/2),water)
 pool.position.y=.085;pail.add(pool);pail.visible=false
 const stream=new T.Mesh(new T.CylinderGeometry(.013,.024,1,12),water)
 stream.visible=false;scene.add(stream)
 const gold=glint()
 const stars=[...blooms.map(({at:[x,z]},i)=>[picked,i,x,.95,z]),...eggs.map(([x,y,z],i)=>[nest,i,x,y+(i===0||i===3?.75:.38),z])].map(([set,id,x,y,z])=>{
  const s=new T.Sprite(gold)
  s.position.set(x,y,z);s.visible=false;scene.add(s)
  return {set,id,y,s}
 })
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
   id=plot.grafts.findIndex((g,i)=>!watered.has(i)&&at(g.x,g.z,1.35))
   if(id>=0)return ['Zalít štěp',()=>{
    const {x,z}=plot.grafts[id]
    pour={id,x,z,t:0,heading:Math.atan2(x-pos.x,z-pos.z)}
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
  pour=null;hauling=false;stream.visible=false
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
  get heading(){return pour?.heading},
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
  get state(){return {flowers:[...picked],bouquet:bound,eggs:[...nest],basket,grafts:[...watered],ladder:mend.done}},
  restore(s){
   for(const i of s.flowers??[])if(plot.flowers[i]){picked.add(i);plot.flowers[i].visible=false}
   for(const i of s.eggs??[])if(plot.clutch[i]){nest.add(i);plot.clutch[i].visible=false}
   for(const i of s.grafts??[])if(plot.grafts[i]){watered.add(i);plot.grafts[i].wet()}
   bound=plot.bouquet.visible=!!s.bouquet
   basket=!!s.basket
   if(s.ladder)mend.restore()
  },
  update(dt,elapsed,on,evening,shown){
   time+=dt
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
   const {t,x,z,heading}=pour,tip=smoothstep(t,.3,1)*(1-smoothstep(t,2.3,2.8))
   pail.rotation.x=1.15*tip
   pail.position.y=.05+.05*tip
   pool.visible=t<2.1
   stream.visible=t>.75&&t<2.4
   if(t-elapsed<.75&&t>=.75)audio.pour(1.5)
   const lx=pos.x+.52*Math.sin(heading),lz=pos.z+.52*Math.cos(heading)
   stream.position.set(lx,.47,lz);stream.scale.y=.94
   const side=heading+1.9,far=Math.max(2.2,1.75/cam.aspect)
   cam.position.set((pos.x+x)/2+far*Math.sin(side),1.45,(pos.z+z)/2+far*Math.cos(side))
   cam.lookAt((pos.x+x)/2,.78,(pos.z+z)/2)
   if(t>=2.9){pail.rotation.x=0;pail.position.y=.05;pool.visible=true;finishPour()}
  }
 }
}
