// A slip of paper for a new find, shared by the journals of all chapters. The
// quill writes its name, a tick follows and the slip flies into the journal
// button, which only then counts it.
const calm=matchMedia('(prefers-reduced-motion: reduce)')

export function journalNote(notice,launch,audio){
 let timers=[],arrive=null,flight=null
 const later=(seconds,f)=>timers.push(setTimeout(f,seconds*1000))
 // Whatever interrupts the slip, the find is counted.
 function clear(){
  timers.forEach(clearTimeout);timers=[]
  flight?.cancel();flight=null
  notice.hidden=true;notice.className=''
  const f=arrive;arrive=null;f?.()
 }
 function text(line){
  clear()
  notice.textContent=line;notice.hidden=false
  later(3.2,clear)
 }
 function land(whole){
  clear()
  if(calm.matches)return
  launch.animate([
   {transform:'scale(1)',filter:'brightness(1)'},
   {transform:'scale(1.13)',filter:'brightness(1.55)',offset:.3},
   {transform:'scale(.98)',filter:'brightness(1.15)',offset:.65},
   {transform:'scale(1)',filter:'brightness(1)'}
  ],{duration:whole?1100:620,easing:'ease-out'})
 }
 function fly(whole){
  const from=notice.getBoundingClientRect(),to=launch.getBoundingClientRect()
  audio.packSound('paper')
  // An open task list hides the button on a phone, so the slip just fades.
  const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height/2-from.top-from.height/2
  const end=to.width&&!calm.matches?`translate(${dx}px,${dy}px) rotate(7deg) scale(.12)`:'none'
  const middle=to.width&&!calm.matches?`translate(${dx*.3}px,${dy*.52-24}px) rotate(-5deg) scale(.66)`:'none'
  flight=notice.animate([
   {transform:'none',opacity:1},{transform:middle,opacity:1,offset:.5},{transform:end,opacity:0}
  ],{duration:720,easing:'cubic-bezier(.45,.05,.6,1)',fill:'forwards'})
  // A timer also lands the slip in a tab whose animations stand still.
  later(.72,()=>land(whole))
 }
 function show({name,picture,whole,count}){
  clear()
  arrive=count
  const plate=document.createElement(picture?'img':'span'),words=document.createElement('div')
  if(picture){plate.src=picture;plate.alt=''}else plate.textContent='✦'
  const small=document.createElement('small'),title=document.createElement('strong'),tick=document.createElement('i')
  small.textContent=whole?'Deník je úplný!':'Nový zápis v deníku'
  title.textContent=name;tick.textContent='✓';tick.setAttribute('aria-hidden','true')
  words.append(small,title)
  notice.replaceChildren(plate,words,tick)
  notice.className=whole?'slip whole':'slip'
  notice.hidden=false
  // Two strokes of the quill, or three for a long name.
  for(let i=0;i<(name.length>13?3:2);i++)later(.42+i*.36,()=>audio.scratch())
  later(1.5,()=>audio.discovery(true))
  if(whole)later(1.95,()=>audio.discovery(true))
  later(whole?4:3.1,()=>fly(whole))
 }
 return {show,text,clear}
}
