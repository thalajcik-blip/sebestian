// Progress of each chapter. Only completed tasks are stored, never a
// half-finished scene, so a returning player always starts in the yard with
// free hands.
const version=1,slots=new Map()

export function slot(chapter){
 if(slots.has(chapter))return slots.get(chapter)
 const key='sebestian-chapter-'+chapter
 let fresh=false
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key))
   return data?.version===version?data:null
  }catch{return null}
 }
 function write(progress,finished){
  // Storage can be full or blocked. The game stays playable without it.
  try{localStorage.setItem(key,JSON.stringify({version,progress,finished}))}catch{}
 }
 const finishedBefore=()=>!!read()?.finished
 const saves={
  finishedBefore,
  savedProgress:()=>fresh?null:read()?.progress??null,
  // The old save survives until the new playthrough completes its first task.
  startOver(){fresh=true},
  saveProgress(progress){write(progress,finishedBefore())},
  saveFinished(){write(null,true)}
 }
 slots.set(chapter,saves)
 return saves
}
// Chapter I uses its slot directly.
export const {finishedBefore,savedProgress,startOver,saveProgress,saveFinished}=slot(1)
