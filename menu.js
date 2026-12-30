import {touchDevice} from './touch.js?keycaps'

const start=document.querySelector('#startGame')
const guideButton=document.querySelector('#openGuide')
export let canvas,audioContext

// Every chapter needs the engine, so it loads while the title page is read.
for(const name of ['module','core']){
 const link=document.createElement('link')
 link.rel='modulepreload';link.href='node_modules/three/build/three.'+name+'.js'
 document.head.append(link)
}
// The largest files start on their way before the modules that ask for them,
// but let the code pass first.
function fetchAhead(){
 const files=['kubinek.glb?whiskers','tree.png']
 // The town of chapter IV shares neither the village nor its people.
 if(!town&&!borkov)files.push('tomas.glb?collar','atlas.png','light.bin?barn-trees','world.json?school-tree')
 if(!town)files.push('journal-art/holy-pictures.jpg')
 if(!town&&!borkov)files.push('journal-art/butterflies.png')
 if(borkov)files.push('tomas.glb?collar','dog.glb','cow.glb','goat.glb','chapter-five-opening.mp3')
 else if(town)files.push('brno-heads.bin?portraits','brno-saints.glb','tomas.glb?collar','chapter-four-opening-1.mp3')
 else if(spring)files.push('chapter-one-intro.mp3','journal-art/ferdinand.jpg','journal-art/brotherhood.jpg')
 else if(summer)files.push('chapter-two-opening.mp3','horse.glb?bones','journal-art/ferdinand.jpg')
 else files.push('krejcar.jpg')
 for(const href of files){
  const link=document.createElement('link')
  Object.assign(link,{rel:'preload',as:/\.(png|jpg)$/.test(href)?'image':'fetch',crossOrigin:'anonymous',fetchPriority:'low',href})
  document.head.append(link)
 }
}
start.onclick=async()=>{
 if(start.disabled)return
 start.disabled=guideButton.disabled=true
 start.setAttribute('aria-busy','true')
 loader.hidden=false
 journey=walkToVillage()
 fetchAhead()
 try{
  // Both APIs need the original user gesture, before the first await.
  canvas=document.createElement('canvas')
  document.body.prepend(canvas)
  if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
  if(window.AudioContext){
   audioContext=new AudioContext()
   audioContext.resume().catch(()=>{})
  }
  if(spring)await import('./spring.js?three')
  else if(summer)await import('./summer.js')
  else if(town)await import('./brno.js')
  else if(borkov)await import('./borkov.js')
  else await import('./main.js?three')
 }catch(error){
  journey.cancel()
  loader.hidden=true
  console.error('Game initialization failed',error)
  document.exitPointerLock?.()
  audioContext?.close()
  start.textContent='Zkusit načíst znovu ↻'
  start.removeAttribute('aria-busy')
  start.onclick=()=>location.reload()
  start.disabled=false
 }finally{
  guideButton.disabled=false
 }
}

const loader=document.querySelector('#journeyLoader')
const note=loader.querySelector('.loading-note')
const value=loader.querySelector('.loading-value')
const chapter=document.documentElement.dataset.chapter
const spring=chapter==='1',summer=chapter==='2',town=chapter==='4',borkov=chapter==='5'
import('./chapters.js?four').catch(error=>console.warn('Chapter menu unavailable',error))
import('./settings-panel.js').catch(error=>console.warn('Settings unavailable',error))
if(spring){
 const sheet=document.createElement('link')
 sheet.rel='stylesheet'
 sheet.href='spring-home.css?board'
 document.head.append(sheet)
 document.title='Šebestián · Dům číslo 30'
 document.querySelector('main > small').textContent='Blažovice　◆　Květen 1844'
 document.querySelector('main > em').textContent='Dům číslo 30'
 loader.querySelector('small').textContent='Kapitola I　◆　Jaro 1844'
 // The same road three years earlier, with the orchards in bloom.
 for(const image of loader.querySelectorAll('.landscape image')){
  const spring={landscape:'landscape',oak:'blossom',birch:'birch',tower:'school'}[image.getAttribute('href').match(/loader-(\w+)/)[1]]
  if(spring)image.setAttribute('href','loader-spring-'+spring+'.webp')
  // Lift the far tree so its blossom shows above the school roof.
  if(image.getAttribute('x')==='740')image.setAttribute('y',45)
  // He is taking the books to school, a wider building than the bell tower.
  if(spring==='school')for(const [key,value] of Object.entries({x:632,y:59,width:148,height:83,preserveAspectRatio:'xMidYMax meet'}))image.setAttribute(key,value)
 }
 // The walker is a CSS background, which would load only after Start.
 new Image().src='loader-spring-walk.webp'
 loader.querySelector('.loading-title').textContent='Dům číslo 30'
 for(const key of document.querySelectorAll('#guide kbd')){
  if(key.textContent==='J'){
   const row=key.closest('div').cloneNode(true)
   row.querySelector('dt').textContent='Album vzpomínek'
   row.querySelector('kbd').textContent='V'
   key.closest('div').after(row)
  }else if(key.textContent==='F')key.closest('div').remove()
 }
}
if(summer){
 // The album and its memory page look the same as in chapter I.
 for(const file of ['spring-home.css?board','summer.css']){
  const sheet=document.createElement('link')
  sheet.rel='stylesheet'
  sheet.href=file
  document.head.append(sheet)
 }
 document.title='Šebestián · Tři dubové kříže'
 document.querySelector('main > small').textContent='Blažovice　◆　Srpen 1845'
 document.querySelector('main > em').textContent='Tři dubové kříže'
 loader.querySelector('small').textContent='Kapitola II　◆　Léto 1845'
 loader.querySelector('.loading-title').textContent='Tři dubové kříže'
 // The harvest road leads to the oak cross, which stands alone in the fields.
 for(const image of loader.querySelectorAll('.landscape image')){
  const kind=image.getAttribute('href').match(/loader-(\w+)/)[1]
  if(kind==='landscape')image.setAttribute('href','loader-summer-landscape.webp')
  else if(kind==='tower')for(const [key,value] of Object.entries({href:'loader-summer-cross.webp',x:690,y:-27,width:94,height:175}))image.setAttribute(key,value)
  else if(kind==='birch'||kind==='oak'){
   if(+image.getAttribute('x'))image.remove()
   else image.setAttribute('href','loader-spring-birch.webp')
  }
 }
 // He carries Marianna's wreath to the cross.
 new Image().src='loader-summer-walk.webp'
 for(const key of document.querySelectorAll('#guide kbd')){
  const row=key.closest('div')
  // The journal, history cards and accordion are not part of this chapter yet.
  if(key.textContent==='F')row.remove()
  else if(key.textContent==='J'){row.querySelector('dt').textContent='Album vzpomínek';key.textContent='V'}
  else if(key.textContent==='I'){row.querySelector('dt').textContent='Arch se jmény';key.textContent='R'}
 }
}
if(town){
 document.title='Šebestián · Nač tu sochu máte?'
 document.querySelector('main > small').textContent='Brno　◆　Srpen 1850'
 document.querySelector('main > em').textContent='Nač tu sochu máte?'
 loader.querySelector('small').textContent='Kapitola IV　◆　Léto 1850'
 loader.querySelector('.loading-title').textContent='Nač tu sochu máte?'
 // From the village through the harvest to Brno, seen from below Petrov as on the map.
 new Image().src='loader-brno-walk.webp'
 for(const image of loader.querySelectorAll('.landscape image')){
  const kind=image.getAttribute('href').match(/loader-(\w+)/)[1]
  if(kind==='landscape')image.setAttribute('href','loader-summer-landscape.webp')
  else if(kind==='tower')for(const [key,value] of Object.entries({href:'journal-art/forman/brno.webp',x:660,y:-6,width:152,height:152}))image.setAttribute(key,value)
  else if(kind==='birch'||kind==='oak'){
   if(+image.getAttribute('x'))image.remove()
   else image.setAttribute('href','loader-spring-birch.webp')
  }
 }
 for(const file of ['spring-home.css?board','summer.css','brno.css']){
  const sheet=document.createElement('link')
  sheet.rel='stylesheet';sheet.href=file
  document.head.append(sheet)
 }
 // R opens the case here and V the album, the accordion has no key of its own.
 for(const key of document.querySelectorAll('#guide kbd')){
  const row=key.closest('div')
  if(key.textContent==='F'){row.querySelector('dt').textContent='Almárka s knihami';key.textContent='R'}
  if(key.textContent==='J'){const more=row.cloneNode(true);more.querySelector('dt').textContent='Album vzpomínek';more.querySelector('kbd').textContent='V';row.after(more)}
 }
}
// Reached only by its address until the chapter is finished.
if(borkov){
 document.title='Šebestián · Verunka'
 document.querySelector('main > small').textContent='Borkov　◆　Letní podvečer'
 document.querySelector('main > em').textContent='Verunka'
 loader.querySelector('small').textContent='Kapitola V　◆　Borkov'
 loader.querySelector('.loading-title').textContent='Verunka'
 new Image().src='loader-brno-walk.webp'
 for(const image of loader.querySelectorAll('.landscape image')){
  const kind=image.getAttribute('href').match(/loader-(\w+)/)[1]
  if(kind==='landscape')image.setAttribute('href','loader-summer-landscape.webp')
  else if(kind==='tower')image.remove()
  else if(kind==='birch'||kind==='oak')image.setAttribute('href','loader-spring-birch.webp')
 }
 for(const file of ['spring-home.css?board','summer.css','brno.css','borkov.css']){
  const sheet=document.createElement('link')
  sheet.rel='stylesheet';sheet.href=file
  document.head.append(sheet)
 }
 // R opens the case, J the journal and V the album. The history cards for places
 // are still to come.
 for(const key of document.querySelectorAll('#guide kbd')){
  const row=key.closest('div')
  if(key.textContent==='F'){row.querySelector('dt').textContent='Almárka s knihami';key.textContent='R'}
  else if(key.textContent==='J'){const more=row.cloneNode(true);more.querySelector('dt').textContent='Album vzpomínek';more.querySelector('kbd').textContent='V';row.after(more)}
  else if(key.textContent==='I')row.remove()
 }
}
const stages=borkov?[
 [0,'Vaříme zelnou polévku…'],
 [35,'Čížek ladí…'],
 [75,'Zaléváme mučenku…'],
 [95,'Na konci vesnice někdo zpívá…']
]:town?[
 [0,'Almárka je plná knížek…'],
 [35,'Cesta vede do Brna…'],
 [75,'Kramářky otvírají krámky…'],
 [95,'Na náměstí se slétají holubi…']
]:summer?[
 [0,'Na strništích se zlatí klasy…'],
 [35,'Marianka váže věnec…'],
 [75,'Vlaštovky se sbírají na hřebeni…'],
 [95,'Tesař dotesal dubový kříž…']
]:spring?[
 [0,'Kvetou sady…'],
 [35,'Marianka peče chleba…'],
 [75,'Vlaštovky se vracejí…'],
 [95,'Rovnáme lístky s tajemstvími…']
]:[
 [0,'Chystáme almárku…'],
 [35,'Rovnáme knížky…'],
 [75,'Oprašujeme klobouk…'],
 [95,'Už se vydáme na cestu…']
]
let journey

function walkToVillage(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const traveller=loader.querySelector('.traveller')
 const prints=loader.querySelector('.footprints')
 const duration=4500
 let ready=0, frame, motion, reveal, counter, from=0, to=0
 // A strip of percentages can advance even when the main thread is busy.
 const digits=document.createElement('span')
 if(!reduced){
  digits.textContent=Array.from({length:101},(_,i)=>i+' %').join('\n')
  digits.setAttribute('aria-hidden','true')
  value.append(digits)
 }

 // Keep the movement on the compositor while Three.js parses the scene.
 function move(a,b,ms,easing='linear'){
  from=a
  to=b
  const options={duration:ms,fill:'forwards',easing}
  motion?.cancel()
  reveal?.cancel()
  counter?.cancel()
  const first=Math.floor(a)
  counter=digits.animate(Array.from({length:b-first+1},(_,i)=>({
   transform:'translateY(-'+(first+i)+'em)',
   offset:i===0?0:(first+i-a)/(b-a),
   easing:'steps(1,end)'
  })),options)
  motion=traveller.animate([a,b].map(x=>({transform:'translateX('+x+'%)'})),options)
  reveal=prints.animate([a,b].map(x=>({clipPath:'inset(0 '+(100-x)+'% 0 0)'})),options)
 }
 function position(){
  const fraction=motion?.effect.getComputedTiming().progress??0
  return from+(to-from)*fraction
 }
 function display(distance){
  const percent=Math.floor(distance)
  if(value.getAttribute('aria-valuenow')===String(percent))return
  value.setAttribute('aria-valuenow',percent)
  if(reduced)value.textContent=percent+' %'
  const message=stages.findLast(([at])=>at<=percent)[1]
  if(note.textContent!==message)note.textContent=message
 }
 function update(){
  display(position())
  frame=requestAnimationFrame(update)
 }
 if(!reduced){
  move(0,80,duration*.8)
  motion.onfinish=()=>{if(ready<100)move(80,98,8500,'cubic-bezier(.08,.84,.32,1)')}
  update()
 }else display(0)

 return {
  report(percent){
   ready=percent
   if(reduced){
    display(percent)
    traveller.style.transform='translateX('+percent+'%)'
    prints.style.clipPath='inset(0 '+(100-percent)+'% 0 0)'
   }
  },
  async finish(){
   if(reduced)return
   if(to===80){
    motion.onfinish=null
    await motion.finished
   }
   const at=position()
   move(at,100,duration*(100-at)/100)
   await motion.finished
   cancelAnimationFrame(frame)
   display(100)
  },
  cancel(){
   cancelAnimationFrame(frame)
   motion?.cancel()
   reveal?.cancel()
   counter?.cancel()
  }
 }
}

export async function loading(percent){
 journey.report(percent)
 if(percent!==100)return
 await journey.finish()
 start.removeAttribute('aria-busy')
 const menu=loader.parentElement
 menu.style.opacity=0
 Promise.allSettled(menu.getAnimations().map(a=>a.finished)).then(()=>loader.remove())
}
