// Chapter I progress. Only completed tasks are stored, never a half-finished
// scene, so a returning player always starts in the yard with free hands.
const key='sebestian-chapter-1',version=1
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

export const finishedBefore=()=>!!read()?.finished
export const savedProgress=()=>fresh?null:read()?.progress??null
// The old save survives until the new playthrough completes its first task.
export function startOver(){fresh=true}
export function saveProgress(progress){write(progress,finishedBefore())}
export function saveFinished(){write(null,true)}
