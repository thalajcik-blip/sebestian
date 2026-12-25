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
export const road=new Vector3(-7.75,0,-11.65)
// The farewell is spoken in the middle of the closing film. Before it the player
// sees who stays behind, after it the road.
const lead=8.6,spoken=8.29,tail=8.4
export function chapter(audio){
 const caption=document.querySelector('#dialogue'),film=document.querySelector('#film')
 const end=document.querySelector('#ending'),shade=film.querySelector('div'),title=film.querySelector('header')
 const origin=new Vector3()
 // Set by main.js once the people and the light of the films are ready.
 let films=null,shot=null,step=0
 let state='',track,paused=false,t=0,fallback=false,stall=0
 function resume(){
  const current=track
  if(current&&!paused&&!document.hidden&&!fallback&&!current.ended&&(state!=='exit'||t>=lead))current.play().catch(err=>{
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
  films.begin(exit)
  sync()
 }
 function finish(){
  if(!track)return
  track.pause()
  track=null
  audio.dialogue(null)
  caption.hidden=film.hidden=true
  shot?.leave?.();shot=null
  films.finish(state==='exit')
  if(state==='exit'){
   state='end'
   end.oncancel=e=>e.preventDefault()
   end.showModal()
   document.exitPointerLock?.()
  }else{
   state=''
   audio.say('morning')
  }
 }
 function update(dt,p){
  if(!track||paused||document.hidden)return
  const exit=state==='exit',duration=exit?lead+spoken+tail:34.04
  step=dt
  // Preserve the subtitles and shots even if media decoding is unavailable.
  const silent=fallback||exit&&(t<lead||track.ended||t>=lead+spoken)
  if(silent){
   const before=t
   t+=dt
   if(exit&&before<lead&&t>=lead)resume()
  }else{
   const now=(exit?lead:0)+track.currentTime
   stall=now>t?0:stall+dt
   t=Math.max(t,now)
   if(track.error||stall>3){fallback=true;track.pause()}
  }
  if(!exit&&track.ended||t>=duration){finish();return}
  const at=exit?t-lead:t
  const text=exit&&(at<0||at>spoken)?'':(exit?closing:opening).findLast(([s])=>s<=at)[1]
  caption.hidden=!text
  if(text&&caption.textContent!==text)caption.textContent=text
  const shots=films.shots(exit),next=shots.findLast(s=>s.at<=t)
  if(next!==shot){shot?.leave?.();shot=next;shot.enter?.(p)}
  shot.move?.(t-shot.at,p,dt)
  const cut=Math.min(...shots.map(s=>s.soft?9:Math.abs(t-s.at)))
  shade.style.opacity=1-MathUtils.smoothstep(Math.min(cut,(duration-t)*(exit?.2:1)),0,exit?.3:.4)
  title.style.opacity=1-MathUtils.smoothstep(t,5.6,7.3)
 }
 function frame(cam,p){
  if(!track)return
  shot?.view(t-shot.at,cam,p,origin,paused?0:step)
 }
 return {begin,finish,update,frame,stage(all){films=all},get active(){return !!state},get ended(){return state==='end'},
  pause(on){paused=on;if(track)sync()},
  get historyTopic(){
   if(state!=='intro'||t<7.6)return null
   if(t<14.3)return 'books_and_spolky'
   if(t<20)return 'blazovice_road'
   return t<29.9?'books_and_spolky':'green_almarka'
  },
  get prompt(){return state==='intro'?'E　·　Přeskočit úvod':'E　·　Přeskočit závěr'}}
}
