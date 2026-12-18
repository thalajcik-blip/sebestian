import {Vector3,MathUtils} from 'three'

const opening=[
 [0,'Na podzim roku 1847, v čase podzimního setí,'],
 [3.65,'se Šebestián odhodlal k velikému kroku.'],
 [7.6,'Chtěl věnovat všechen svůj čas dobrým knihám a lidem,'],
 [11.4,'a tak se domluvil na prodeji svého hospodářství'],
 [14.3,'se svým synovcem Tomášem, který dělal cestáře na velešovické silnici.'],
 [19.9,'V rodných Blažovicích už lidé měli rádi dobré knihy a vyhýbali se šenkům.'],
 [25.2,'A v Šebestiánově srdci teď uzrálo rozhodnutí odevzdat grunt'],
 [29.9,'a vyrazit s almárkou rozdávat radost ze čtení dál do světa.']
]
const closing=[
 [0,'Pane Bože, ty víš nejlíp, kam mě mají nohy zanést.'],
 [4.5,'Tak tedy, vesničko moje…'],
 [6.8,'S Pánem Bohem!']
]
// Camera positions and look targets in the live village, timed to the narrator.
const shots=[
 // The opening crane move is relative to Šebestián on the courtyard path.
 [0,[-1.85,5.75,-3.35],[-.59,1.96,-1.46],[.07,1.38,-.1]],
 [7.6,[-.57,1.56,5.25],[-.89,1.32,4.98],[-2,.91,4.55]],
 [14.3,[.38,1.63,-5.43],[-.24,1.55,-5.67],[-2.78,1.23,-6.54]],
 [19.9,[-1.4,2.35,-8.7],[-2.2,1.95,-9.6],[-5,1.63,-16]],
 [25.2,[-.68,1.62,6.42],[.46,1.42,6.86],[.7,1.25,9]]
]
export const road=new Vector3(-7.75,0,-11.65)
export function chapter(audio){
 const caption=document.querySelector('#dialogue'),film=document.querySelector('#film')
 const end=document.querySelector('#ending'),shade=film.querySelector('div'),title=film.querySelector('header')
 const origin=new Vector3(),target=new Vector3(),destination=new Vector3(-15,0,road.z)
 let state='',track,paused=false,t=0,fallback=false,stall=0
 function resume(){
  const current=track
  if(current&&!paused&&!document.hidden&&!fallback)current.play().catch(err=>{
   if(track===current&&err.name!=='AbortError')fallback=true
  })
 }
 function sync(){
  if(!track)return
  film.hidden=caption.hidden=!track||paused
  if(paused||document.hidden)track?.pause()
  else resume()
 }
 document.addEventListener('visibilitychange',sync)
 function begin(exit,p){
  state=exit?'exit':'intro'
  origin.copy(p)
  t=stall=0
  fallback=paused=false
  track=new Audio(exit?'farewell.mp3':'prolog.mp3')
  audio.dialogue(track)
  caption.dataset.speaker=exit?'Šebestián':'Vypravěč'
  title.hidden=exit
  sync()
 }
 function finish(){
  if(!track)return
  track.pause()
  track=null
  audio.dialogue(null)
  caption.hidden=film.hidden=true
  if(state==='exit'){
   state='end'
   end.hidden=false
   document.exitPointerLock?.()
   end.querySelector('button').focus()
  }else{
   state=''
   audio.say('morning')
  }
 }
 function update(dt,p){
  if(!track||paused||document.hidden)return
  // Preserve the subtitles and shots even if media decoding is unavailable.
  if(!fallback){
   stall=track.currentTime>t?0:stall+dt
   t=track.currentTime
   if(track.error||stall>3){fallback=true;track.pause()}
  }else t+=dt
  const exit=state==='exit',duration=exit?8.29:34.04
  // Walk a third farther in the same shot so the farewell stays in sync.
  if(exit)p.lerpVectors(origin,destination,Math.min(1,t/duration)*4/3)
  if(track.ended||t>=duration){finish();return}
  const text=(exit?closing:opening).findLast(([at])=>at<=t)[1]
  if(caption.textContent!==text)caption.textContent=text
  const cut=exit?t:Math.min(...shots.map(([at])=>Math.abs(t-at)))
  shade.style.opacity=1-MathUtils.smoothstep(Math.min(cut,(duration-t)*(exit?.32:1)),0,.46)
  title.style.opacity=1-MathUtils.smoothstep(t,5.6,7.3)
 }
 function frame(cam,p){
  if(!track)return
  if(state==='intro'){
   const i=shots.findLastIndex(([at])=>at<=t)
   const [start,a,b,look]=shots[i]
   const u=(t-start)/((shots[i+1]?.[0]??34.04)-start)
   if(i===0){
    // Ease into the portrait and keep the chapter title clear of his face.
    const move=1-(1-u)**2
    cam.position.fromArray(a).lerp(target.fromArray(b),move).add(origin)
    target.fromArray(look).add(origin)
    target.x+=.85*(1-move)*Math.min(1,cam.aspect)
    target.y-=.53*(1-move)
    cam.lookAt(target)
    return
   }
   cam.position.fromArray(a).lerp(target.fromArray(b),u)
   cam.lookAt(...look)
  }else{
   cam.position.set(origin.x+2.45-t*.39,1.43+t*.095,road.z-1.42)
   cam.lookAt(p.x,.95,p.z)
  }
 }
 return {begin,finish,update,frame,get active(){return !!state},get ended(){return state==='end'},
  pause(on){paused=on;if(track)sync()},
  get historyTopic(){
   if(state!=='intro'||t<7.6)return null
   if(t<14.3)return 'books_and_spolky'
   if(t<20)return 'blazovice_road'
   return t<29.9?'books_and_spolky':'green_almarka'
  },
  get prompt(){return state==='intro'?'E　·　Přeskočit úvod':'E　·　Přeskočit závěr'}}
}
