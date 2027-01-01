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
// turn first, two at a time so that a voice needed right now has room. A turn
// below zero does not even wait for the game to begin. The images are kept,
// because the server lets the browser cache lapse in minutes.
const queue=[],kept=new Map()
let running=0,open=false
function fetched(file,priority){
 let image=kept.get(file)
 if(!image){
  image=new Image()
  image.fetchPriority=priority
  // Painted together with the page, never a frame later.
  image.decoding='sync'
  kept.set(file,image)
  image.src=file
 }
 return image
}
function next(){
 while(running<2&&queue.length&&(open||queue[0][1]<0)){
  const [file]=queue.shift()
  if(kept.has(file))continue
  running++
  const image=fetched(file,'low'),done=()=>{running--;next()}
  image.addEventListener('load',done,{once:true});image.addEventListener('error',done,{once:true})
 }
}
export function ahead(files,turn=1){
 for(const file of files)queue.push([file,turn])
 queue.sort((a,b)=>a[1]-b[1])
 next()
}
// Pictures of the scene that has just begun: whatever has not come yet jumps
// the queue, and all are decoded before their page opens. The promise says when.
export const soon=files=>Promise.all(files.map(file=>fetched(file,'high').decode().catch(()=>{})))
// The kept image itself, to be put on a page. A fresh <img> would load and
// decode once more. It stands in one place only: whoever shows it takes it.
export function still(file){
 const image=fetched(file,'auto')
 image.removeAttribute('style');image.hidden=false
 return image
}
export function fetchPictures(){open=true;next()}
