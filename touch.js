export const touchDevice=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0||new URLSearchParams(location.search).has('touch')
document.documentElement.classList.toggle('touch',touchDevice)

export function touchControls(canvas,{look,interact,playSong,camera,audio,pause}){
 const get=id=>document.getElementById(id)
 const hud=get('controls'),stick=get('stick'),knob=stick.firstElementChild,action=get('action')
 const input={x:0,z:0,run:false,held:false}
 let playing=false,calm=false,walking=null,looking=null,using=null,lastX,lastY
 function stop(){
  walking=null
  input.x=input.z=0
  input.run=false
  knob.style.transform=''
  stick.classList.remove('run')
 }
 function reset(){
  stop()
  using=looking=null
  input.held=false
  action.classList.remove('pressed')
 }
 function steer(e){
  const r=stick.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
  const d=Math.hypot(x,z),radius=r.width*.35
  const k=Math.min(1,radius/(d||1))
  knob.style.transform='translate('+x*k+'px,'+z*k+'px)'
  const speed=Math.min(1,Math.max(0,(d/radius-.13)/.68))/(d||1)
  input.x=x*speed;input.z=z*speed
  input.run=!calm&&d>radius*(input.run?1.12:1.35)
  stick.classList.toggle('run',input.run)
 }
 if(touchDevice){
  // Separate captures allow a thumb to steer while another turns the camera.
  stick.onpointerdown=e=>{
   if(walking!==null)return
   walking=e.pointerId;stick.setPointerCapture(walking);steer(e)
  }
  stick.onpointermove=e=>{if(e.pointerId===walking)steer(e)}
  canvas.addEventListener('pointerdown',e=>{
   if(!playing||looking!==null||document.pointerLockElement)return
   looking=e.pointerId;lastX=e.clientX;lastY=e.clientY
   canvas.setPointerCapture(looking)
  })
  canvas.addEventListener('pointermove',e=>{
   if(e.pointerId!==looking)return
   const scale=2.65/Math.max(360,Math.min(innerWidth,innerHeight))
   look((e.clientX-lastX)*scale,(e.clientY-lastY)*scale)
   lastX=e.clientX;lastY=e.clientY
  })
  action.onpointerdown=e=>{
   if(using!==null)return
   using=e.pointerId;action.setPointerCapture(using)
   input.held=true;action.classList.add('pressed');interact()
  }
  action.onclick=e=>{if(e.detail===0&&!e.pointerType)interact()}
  function end(e){
   if(e.pointerId===walking)stop()
   if(e.pointerId===looking)looking=null
   if(e.pointerId===using){
    using=null;input.held=false;action.classList.remove('pressed')
   }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,end)
  for(const el of [canvas,hud])el.oncontextmenu=e=>e.preventDefault()
  get('playSong').onclick=playSong
  get('pause').onclick=pause
  get('camera').onclick=camera
  get('volume').onclick=audio
  window.addEventListener('blur',reset)
  window.addEventListener('resize',reset)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
 }
 function display(text,reading,praying,benchActions){
  if(!touchDevice)return text
  get('playSong').hidden=!benchActions
  stick.hidden=get('camera').hidden=praying
  if(praying&&walking!==null)stop()
  const hint=text.replace('Uvolněte E','Uvolněte tlačítko').replace('Držte E　·　','Podržte · ').replace(/E　[· ]?　?/,'')
  const available=reading||hint!==text||input.held
  action.hidden=!available
  const label=reading?'Zavřít':hint||'Použít'
  if(action.textContent!==label)action.textContent=label
  return reading||!available?hint:''
 }
 function show(on){
  playing=on
  reset()
  hud.hidden=!touchDevice||!on
 }
 // Where he must not run, the thumb may go past the edge and he keeps walking.
 function walkOnly(on){
  if(calm===on)return
  calm=on
  if(on){input.run=false;stick.classList.remove('run')}
 }
 return {input,display,show,walkOnly}
}
