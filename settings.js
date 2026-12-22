// Settings shared by both chapters: the detail level and three volumes.
// Every importer uses the same URL, so there is one state per page.
const key='sebestian-settings'
export const names={low:'Nízké',medium:'Střední',high:'Vysoké'}
const order=['low','medium','high']
// pixels limits the rendered picture on touch and desktop. canopy lets the
// shadows of leaves move. mirror is the number of frames per reflection.
const levels={
 low:{pixels:[330000,620000],shadow:1024,canopy:false,mirror:0,grass:.4,blossom:.55,hair:.5,occlusion:0,mist:4,shafts:0},
 medium:{pixels:[480000,1000000],shadow:1536,canopy:false,mirror:3,grass:.7,blossom:.8,hair:.65,occlusion:6,mist:7,shafts:9},
 high:{pixels:[620000,1500000],shadow:2048,canopy:true,mirror:1,grass:1,blossom:1,hair:1,occlusion:10,mist:12,shafts:18}
}
const defaults={detail:'auto',music:1,effects:1,voices:1}

function read(){
 let stored
 try{stored=JSON.parse(localStorage.getItem(key))}catch{}
 const result={...defaults}
 if(stored?.detail==='auto'||levels[stored?.detail])result.detail=stored.detail
 for(const kind of ['music','effects','voices']){
  const value=stored?.[kind]
  if(Number.isFinite(value))result[kind]=Math.min(1,Math.max(0,value))
 }
 // The level found on an earlier visit saves a slow device a rough start.
 if(levels[stored?.found])result.found=stored.found
 return result
}
export const settings=read()
function store(){
 // Storage can be full or blocked. The choice then lasts until the page closes.
 try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
}

function guess(){
 const memory=navigator.deviceMemory
 if(!matchMedia('(pointer: coarse)').matches||!memory)return 'high'
 return memory<=2?'low':memory<=4?'medium':'high'
}
let automatic=settings.found??guess()
export const level=()=>settings.detail==='auto'?automatic:settings.detail
export const quality=()=>levels[level()]
const listeners=new Set()
// Calls back at once, and again whenever the level changes.
export function onQuality(listener){
 listeners.add(listener)
 listener(quality())
}
function apply(before){
 store()
 if(level()!==before)for(const listener of listeners)listener(quality())
 dispatchEvent(new Event('settingschange'))
}
export function setDetail(detail){
 const before=level()
 settings.detail=detail
 if(detail==='auto'){
  delete settings.found
  automatic=guess()
  restart()
 }
 apply(before)
}

// Automatic detail. Average frame times over a few seconds of play decide,
// and only downwards, so the picture never flips back and forth.
const slow=25,capped=ms=>ms>31&&ms<36
let last=0,sum=0,count=0,settle=0,origin,settled=false
function restart(){last=sum=count=0;settle=1500;origin=null;settled=false}
restart()
export function measureFrame(now=performance.now()){
 const ms=now-last
 last=now
 if(settings.detail!=='auto'||settled||document.hidden)return
 // A pause, a dialog or loading is not a slow frame.
 if(ms>400){sum=count=0;settle=1500;return}
 if(settle>0){settle-=ms;return}
 sum+=ms;count++
 if(sum<3000)return
 const average=sum/count
 sum=count=0
 if(average<slow)return
 const before=level()
 if(before==='low'){
  settled=true
  // Some devices never draw more than 30 frames. Less detail cannot help them.
  if(origin&&capped(origin.average)&&capped(average))automatic=origin.level
  else return
 }else{
  origin??={level:before,average}
  automatic=order[order.indexOf(before)-1]
  settle=2500
 }
 settings.found=automatic
 apply(before)
}

// One gain node per volume and audio context. The ear hears level
// logarithmically, so the slider position is squared.
const gains=[]
const loudness=kind=>settings[kind]**2
export function volume(ctx,kind,destination){
 const node=ctx.createGain()
 node.gain.value=loudness(kind)
 node.connect(destination)
 gains.push([ctx,kind,node])
 return node
}
export function setVolume(kind,value){
 settings[kind]=value
 store()
 for(const [ctx,name,node] of gains)if(name===kind)node.gain.setTargetAtTime(loudness(kind),ctx.currentTime,.03)
}
