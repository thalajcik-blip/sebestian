// Pictures a scene needs from its first moment. Always imported without a
// suffix, so that every module shares one queue.
import * as T from 'three'

// Textures on walls and props. They load while the chapter does, and the game
// waits for them, so no frame ever hangs empty. Shared by whoever asks again.
const prints={},arriving=[]
export function pictureMap(url,anisotropy=1){
 if(prints[url])return prints[url]
 let map
 arriving.push(new Promise(done=>{
  map=new T.TextureLoader().load(url,done,undefined,()=>{console.warn('Missing picture',url);done()})
 }))
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=anisotropy
 return prints[url]=map
}
export const picturesReady=()=>Promise.all(arriving)

// Pictures in dialogs and memories. They arrive quietly during play, the lower
// turn first, two at a time so that a voice needed right now has room. The
// images are kept, because the server lets the browser cache lapse in minutes.
const queue=[],kept=[]
let running=0,open=false
function next(){
 while(open&&running<2&&queue.length){
  const image=new Image()
  image.fetchPriority='low'
  image.onload=image.onerror=()=>{running--;next()}
  running++
  kept.push(image)
  image.src=queue.shift()[0]
 }
}
export function ahead(files,turn=1){
 for(const file of files)queue.push([file,turn])
 queue.sort((a,b)=>a[1]-b[1])
 next()
}
export function fetchPictures(){open=true;next()}
