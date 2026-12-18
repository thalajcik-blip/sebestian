import {touchDevice} from './touch.js?keycaps'

const start=document.querySelector('#startGame')
const guideButton=document.querySelector('#openGuide')
export let canvas,audioContext

start.onclick=async()=>{
 if(start.disabled)return
 start.disabled=guideButton.disabled=true
 start.setAttribute('aria-busy','true')
 start.querySelector('span').textContent='Načítám hru…'
 start.querySelector('progress').hidden=false
 try{
  // Both APIs need the original user gesture, before the first await.
  canvas=document.createElement('canvas')
  document.body.prepend(canvas)
  if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
  if(window.AudioContext){
   audioContext=new AudioContext()
   audioContext.resume().catch(()=>{})
  }
  await import('./main.js?courtyard')
 }catch(error){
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
