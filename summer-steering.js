// Two buttons to hold, left and right, with something to watch between them.
// The keys A, D and the arrows do the same.
export function steering(touch,id,label,[left,right],middle,onPress){
 const ui=document.createElement('section')
 ui.id=id;ui.className='steering';ui.hidden=true
 ui.setAttribute('aria-label',label)
 ui.innerHTML=`<button aria-label="${left}">${touch?'':'<kbd>A</kbd>'}<span>←</span></button>
 <div>${middle}</div>
 <button aria-label="${right}"><span>→</span>${touch?'':'<kbd>D</kbd>'}</button>`
 document.body.append(ui)
 const buttons=[...ui.querySelectorAll('button')]
 const held=[new Set(),new Set()],keys={KeyA:0,ArrowLeft:0,KeyD:1,ArrowRight:1}
 const release=()=>held.forEach((h,i)=>{h.clear();buttons[i].classList.remove('held')})
 function press(i,key,on){
  if(on&&!held[i].has(key))onPress?.(i)
  if(on)held[i].add(key)
  else held[i].delete(key)
  buttons[i].classList.toggle('held',held[i].size>0)
 }
 buttons.forEach((b,i)=>{
  b.onpointerdown=e=>{
   e.preventDefault()
   try{b.setPointerCapture(e.pointerId)}catch{}
   press(i,e.pointerId,true)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>press(i,e.pointerId,false)
  b.oncontextmenu=e=>e.preventDefault()
 })
 addEventListener('keydown',e=>{if(!ui.hidden&&e.code in keys){press(keys[e.code],e.code,true);if(e.code.startsWith('Arrow'))e.preventDefault()}})
 addEventListener('keyup',e=>{if(e.code in keys)press(keys[e.code],e.code,false)})
 addEventListener('blur',release)
 return {ui,show(on){ui.hidden=!on;if(!on)release()},pull:()=>Math.sign(held[1].size)-Math.sign(held[0].size)}
}
