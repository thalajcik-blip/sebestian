import {road} from './chapter.js'
import {Vector3} from 'three'
import {cx,cz} from './chapel.mjs'

export function journey({firewood,books,music,doorKeys,conversation,feed,waterRun,apples,prayer,bell,tom,bench,touch}){
 const panel=document.querySelector('#journey'),toggle=panel.querySelector('button')
 const list=panel.querySelector('section'),pins=document.querySelector('#places')
 const title=panel.querySelector('strong'),score=panel.querySelector('output')
 const visits=conversation.visits
 const main=6
 const tasks=[
  ['Zabalit knihy','U stolu',-2,4.55,()=>books.packed],
  ['Zabalit harmoniku','U lavičky',bench.x+.25,bench.z+.78,()=>music.carrying],
  ['Vzít klíče ze dveří','U dveří',-2.85,3.21,()=>doorKeys.taken],
  ['Rozloučit se s Mariannou','Na dvoře',visits.sister.x,visits.sister.root.position.z,()=>visits.sister.done],
  ['Předat klíče Tomášovi','Na návsi',0,0,()=>conversation.done],
  ['Rozloučit se se sousedy','Za studnou',0,0,()=>visits.done],
  ['Nasypat slepicím','Pytel u vrat',feed.sack.x,feed.sack.z,()=>feed.scattered],
  ['Chytit 10 jablek','Jabloň',3,5,()=>apples.collected],
  ['Dát vodu kocourovi','U studny',2,-8,()=>waterRun.served],
  ['Pomodlit se','Kaplička',cx+.16,cz-.15,()=>prayer.completed],
  ['Zazvonit','Provaz',cx+1.24,cz-.29,()=>bell.rang],
  ['Naštípat dříví','Špalek na dvoře',firewood.x,firewood.z,()=>firewood.done]
 ]
 const rows=tasks.map(([name,place,x,z,done],i)=>{
  const mark=i<main?String(i+1):String.fromCharCode(65+i-main)
  const row=document.createElement('li'),pin=document.createElement('span')
  row.innerHTML='<i>'+mark+'</i><span>'+name+'</span>'
  list.querySelectorAll('ul')[+(i>=main)].append(row)
  pin.textContent=mark
  pin.className=i<main?'required':'extra'
  pins.append(pin)
  return {row,pin,done,mark,name,place,point:new Vector3(x,.75,z)}
 })
 const exitPin=document.createElement('span')
 exitPin.id='roadPin'
 pins.append(exitPin)
 const required=rows.slice(0,main)
 const ready=()=>required.every(r=>r.done())
 const visitRow=rows[5]
 const countLabel=document.createElement('span')
 countLabel.style.marginLeft='auto'
 visitRow.row.append(countLabel)
 const doors=visits.homes.map((home,i)=>{
  const pin=i?visitRow.pin.cloneNode():visitRow.pin
  if(i)pins.append(pin)
  pin.textContent=visitRow.mark+(i?'b':'a')
  return {pin,point:home.root.position.clone().setY(2.36),home}
 })
 const markers=[...rows.filter(r=>r!==visitRow),...doors]
 let visited=-1
 let expanded=false,wasMap=false,prior='',lastNotice=0
 const projected=new Vector3()
 function expand(on){
  expanded=on
  list.hidden=!on
  toggle.setAttribute('aria-expanded',String(on))
 }
 function switchList(){if(!panel.hidden)expand(!expanded)}
 toggle.onclick=switchList
 function update(active,cinematic,map,cam,dt,atExit=false){
  panel.hidden=!active||cinematic
  pins.hidden=panel.hidden||(!map&&(!ready()||atExit))
  pins.classList.toggle('roadOnly',!map)
  if(map!==wasMap){expand(map&&(!touch||innerWidth>=760&&innerHeight>=580));wasMap=map}
  if(!active)return
  const states=rows.map(r=>Number(r.done())).join('')
  if(prior!==states){
   const count=states.slice(0,main).split('1').length-1
   score.textContent=count+' / '+main
   panel.querySelector('#extraCount').textContent=states.slice(main).split('1').length-1+' / '+(rows.length-main)
   for(const [i,r] of rows.entries()){
    const complete=states[i]==='1'
    r.row.classList.toggle('checked',complete)
    r.row.firstChild.textContent=complete?'✓':r.mark
    r.row.setAttribute('aria-label',r.name+(complete?' – hotovo':' – zbývá'))
    if(r!==visitRow)r.pin.hidden=complete
    if(complete&&prior[i]==='0'){
     title.textContent='✓ '+r.name
     lastNotice=3
    }
   }
   prior=states
  }
  if(visited!==visits.count){
   visited=visits.count
   countLabel.textContent=visited+'/2'
   visitRow.row.setAttribute('aria-label',visitRow.name+' '+visited+' ze 2')
   for(const {pin,home} of doors)pin.hidden=home.done
   if(visited===1){
    title.textContent='Rozloučení se sousedy · 1/2'
    lastNotice=3
   }
  }
  if(panel.hidden)return
  lastNotice=Math.max(0,lastNotice-dt)
  const next=states.indexOf('0')
  const label=rows[next]===visitRow?(visited?'Ještě '+(doors[0].home.done?'soused vpravo':'sousedka vlevo'):'Oba domy za studnou'):next<0||next>=main?'Cesta za kapličkou':expanded?rows[next].mark+' · '+rows[next].place:rows[next].name
  if(!lastNotice&&title.textContent!==label)title.textContent=label
  if(pins.hidden)return
  cam.updateMatrixWorld()
  exitPin.hidden=!ready()
  if(!exitPin.hidden){
   projected.copy(road).setY(1.38).project(cam)
   const visible=projected.z<=1&&projected.z>=-1&&Math.abs(projected.x)<.8&&Math.abs(projected.y)<.64
   const right=(road.x-cam.position.x)*cam.matrixWorld.elements[0]+(road.z-cam.position.z)*cam.matrixWorld.elements[2]>=0
   exitPin.style.left=(visible?50+50*projected.x:right?86:14)+'%'
   exitPin.style.top=(visible?50-50*projected.y:50)+'%'
   exitPin.textContent=visible?'Cesta ↓':right?'Cesta →':'← Cesta'
  }
  if(!map)return
  rows[3].point.setY(1.95)
  rows[4].point.copy(tom.position).setY(2.07)
  rows[8].point.set(waterRun.held?-2.18:2,.45,waterRun.held?2.21:-8)
  for(const {point,pin} of markers){
   if(pin.hidden)continue
   projected.copy(point).project(cam)
   const {x,y,z}=projected
   pin.style.visibility=z>1||z< -1||Math.abs(x)>.96||Math.abs(y)>.94?'hidden':'visible'
   pin.style.left=(50+x*50)+'%'
   pin.style.top=(50-y*50)+'%'
  }
 }
 return {update,switchList,ready}
}
