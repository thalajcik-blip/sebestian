import {Vector3} from 'three'
import {cx,cz} from './chapel.mjs'

export function journey({books,music,doorKeys,conversation,feed,waterRun,apples,prayer,bell,tom,bench,touch}){
 const panel=document.querySelector('#journey'),toggle=panel.querySelector('button')
 const list=panel.querySelector('section'),pins=document.querySelector('#places')
 const title=panel.querySelector('strong'),score=panel.querySelector('output')
 const main=4
 const tasks=[
  ['Zabalit knihy','U stolu',-2,4.55,()=>books.packed],
  ['Vzít harmoniku','U lavičky',bench.x+.25,bench.z+.78,()=>music.carrying],
  ['Zamknout dům a vzít klíče','U dveří',-2.85,3.21,()=>doorKeys.carried||conversation.done],
  ['Předat klíče Tomášovi','Na návsi',0,0,()=>conversation.done],
  ['Nasypat slepicím','Pytel u vrat',-2.04,7.99,()=>feed.scattered],
  ['Sebrat jablko','Jabloň',3,5,()=>apples.collected],
  ['Dát vodu kocourovi','U studny',2,-8,()=>waterRun.served],
  ['Pomodlit se','Kaplička',cx+.16,cz-.15,()=>prayer.completed],
  ['Zazvonit','Provaz',cx+1.24,cz-.29,()=>bell.rang]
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
 let expanded=false,wasMap=false,prior='',lastNotice=0
 const projected=new Vector3()
 function expand(on){
  expanded=on
  list.hidden=!on
  toggle.setAttribute('aria-expanded',String(on))
 }
 function switchList(){if(!panel.hidden)expand(!expanded)}
 toggle.onclick=switchList
 function update(active,cinematic,map,cam,dt){
  panel.hidden=!active||cinematic
  pins.hidden=panel.hidden||!map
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
    r.pin.hidden=complete
    if(complete&&prior[i]==='0'){
     title.textContent='✓ '+r.name
     lastNotice=3
    }
   }
   prior=states
  }
  if(panel.hidden)return
  lastNotice=Math.max(0,lastNotice-dt)
  const next=states.indexOf('0')
  const label=next<0||next>=main?'Připraven na cestu':expanded?rows[next].mark+' · '+rows[next].place:rows[next].name
  if(!lastNotice&&title.textContent!==label)title.textContent=label
  if(!map)return
  cam.updateMatrixWorld()
  rows[3].point.copy(tom.position).setY(2.07)
  rows[6].point.set(waterRun.held?-2.18:2,.45,waterRun.held?2.21:-8)
  for(const {point,pin} of rows){
   if(pin.hidden)continue
   projected.copy(point).project(cam)
   const {x,y,z}=projected
   pin.style.visibility=z>1||z< -1||Math.abs(x)>.96||Math.abs(y)>.94?'hidden':'visible'
   pin.style.left=(50+x*50)+'%'
   pin.style.top=(50-y*50)+'%'
  }
 }
 return {update,switchList}
}
