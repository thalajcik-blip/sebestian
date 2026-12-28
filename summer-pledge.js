// The sheet of paper with the names of those who will take the pledge. On the
// left Šebestián writes every name in his own hand, on the right stands the
// signature. Those who cannot write draw three crosses.
import {signatures} from './summer-signatures.js'
const names=[
 {after:'marianka',name:'Marianna Kubínková'},
 {after:'forman',name:'Forman Vávra'},
 {after:'forman',name:'Franta Vávra',signs:true},
 {after:'sousedka',name:'Jakubova žena'},
 {after:'chasa',name:'Tonda',signs:true},
 {after:'chasa',name:'Matěj',signs:true},
 {after:'chasa',name:'Vojta'},
 {after:'chasa',name:'Jirka'},
 {after:'tesar',name:'Tesař Hladík',signs:true},
 {after:'vecer',name:'Jakub'},
 {after:'deti',name:'Kačenka',signs:true},
 {after:'deti',name:'Jeník',signs:true}
]
// Three crosses drawn by an unpractised hand, a little different each time.
function crosses(seed){
 const wobble=n=>(3*Math.sin(seed*7.3+n*2.9)).toFixed(1)
 return `<svg class="crosses" viewBox="0 0 86 28" aria-hidden="true">${[0,1,2].map(i=>{
  const x=15+i*30
  return `<path d="M${x+ +wobble(i)} 3Q${x-1} 14 ${x+ +wobble(i+4)} 26M${x-9} ${12+ +wobble(i+8)}Q${x} ${11+ +wobble(i+2)} ${x+9} ${12+ +wobble(i+6)}"/>`
 }).join('')}</svg>`
}

function signature(name){
 const own=signatures[name]
 if(!own)return `<i aria-hidden="true">${name}</i>`
 const [,,wide,high]=own.box.split(' ')
 return `<svg class="own" viewBox="${own.box}" style="--wide:${(wide/own.x).toFixed(2)};--high:${(high/own.x).toFixed(2)};--low:${((own.low??0)/own.x).toFixed(2)}" stroke-width="${own.pen}" aria-hidden="true">${own.d.map(d=>`<path d="${d}"/>`).join('')}</svg>`
}

export function pledge(touch){
 const dialog=document.createElement('dialog')
 dialog.id='pledge'
 dialog.setAttribute('aria-labelledby','pledgeTitle')
 dialog.innerHTML=`<form method="dialog"><button aria-label="Zavřít arch">×</button></form>
 <h2 id="pledgeTitle">Kdo slíbí střídmost</h2><p>Blažovice, 10. srpna 1845</p>
 <ol></ol><output></output>`
 document.body.append(dialog)
 const lines=dialog.querySelector('ol'),count=dialog.querySelector('output')
 const items=names.map((_,i)=>{
  const li=document.createElement('li')
  li.style.setProperty('--tilt',(.5*Math.sin(i*2.7)).toFixed(2)+'deg')
  lines.append(li)
  return li
 })
 dialog.onkeydown=e=>{
  e.stopPropagation()
  if((e.code==='KeyR'||e.code==='KeyE')&&!e.repeat)dialog.close()
 }
 dialog.onclick=e=>{
  if(e.target!==dialog)return
  const {left,right,top,bottom}=dialog.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close()
 }
 const launch=document.createElement('button')
 launch.id='pledgeButton'
 launch.innerHTML=(touch?'':'<kbd>R</kbd>')+'Arch<output></output>'
 launch.setAttribute('aria-haspopup','dialog')
 // Fills in the names that belong to the finished tasks. Those added after
 // the first call are fresh and write themselves.
 let settled=false
 function show(done){
  let signed=0
  names.forEach(({after,name,signs},i)=>{
   const here=done.has(after),li=items[i]
   signed+=here
   if(li.dataset.here===String(here))return
   li.dataset.here=here
   li.classList.toggle('fresh',here&&settled)
   li.innerHTML=!here?'':`<span>${name}</span>`+(signs?signature(name):crosses(i)+'<span class="unseen">, tři křížky</span>')
  })
  settled=true
  count.textContent=signed+' z '+names.length
  launch.querySelector('output').textContent=signed+' / '+names.length
  return [signed,names.length]
 }
 // Shows the sheet over a scene for a moment, without taking the keyboard.
 let signing=false
 function sign(on){
  signing=on
  dialog.classList.toggle('signing',on)
  dialog.inert=on
  if(on)dialog.show()
  else{dialog.close();for(const li of items)li.classList.remove('fresh')}
 }
 return {dialog,launch,show,sign,get open(){return dialog.open&&!signing},get signing(){return signing},get fresh(){return items.some(li=>li.classList.contains('fresh'))}}
}
