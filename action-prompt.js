// The touch HUD consumes the original prompt text, including hold/release cues.
// Only the keyboard HUD needs keycaps and a separate secondary action.
export function actionPrompt(panel,touch){
 let previous,secondary
 function action(key,label,verb=''){
  const group=document.createElement('span')
  group.className='keyAction'
  const cap=document.createElement('kbd')
  cap.textContent=key
  if(verb)group.append(verb+' ')
  group.append(cap)
  if(label){
   const text=document.createElement('span')
   text.textContent=label
   group.append(text)
  }
  panel.append(group)
 }
 return (text,bench=false)=>{
  if(previous===text&&secondary===bench)return
  previous=text
  secondary=bench
  panel.replaceChildren()
  if(touch){panel.textContent=text;return}
  // A status such as "Vědro je plné" can precede the key instruction.
  const match=text.match(/^(?:(.+?)\s+·\s+)?(?:(Držte|Uvolněte) )?([EF])(?:\s+(?:·\s+)?(.+))?$/u)
  const note=match?match[1]:text
  if(note){
   const status=document.createElement('span')
   status.className='actionNote'
   status.textContent=note
   panel.append(status)
  }
  if(match)action(match[3],match[4],match[2])
  if(bench)action('F','Zahrát si')
 }
}
