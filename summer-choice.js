// A question with two to five answers under it, in the look of #answers. The
// question may be a pair [what is asked, the words it is about], an answer a pair
// [name, short note].
export function choice(touch,label){
 const ui=document.createElement('section')
 ui.className='choice';ui.hidden=true
 ui.setAttribute('aria-label',label)
 document.body.append(ui)
 let buttons=[],visible=true,asking=false
 const press=i=>{const b=buttons[i];if(asking&&visible&&b&&!b.disabled)b.onclick()}
 addEventListener('keydown',e=>{
  const i=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code.replace('Numpad','Digit'))
  if(i>=0&&!e.repeat)press(i)
 })
 return {
  ask(question,options,answer,row=false,ruled=new Set()){
   asking=true;ui.hidden=!visible
   ui.classList.toggle('row',row)
   ui.style.setProperty('--n',options.length)
   const p=document.createElement('p')
   const [asked,about]=[].concat(question);p.textContent=asked
   if(about){const words=document.createElement('strong');words.textContent=about;p.append(words)}
   buttons=options.map((option,i)=>{
    const [text,note]=[].concat(option)
    const b=document.createElement('button')
    if(!touch){const k=document.createElement('kbd');k.textContent=i+1;b.append(k)}
    const s=document.createElement('span');s.textContent=text;b.append(s)
    if(note){const n=document.createElement('small');n.textContent=note;s.append(n)}
    b.disabled=ruled.has(i)
    b.onclick=()=>answer(i)
    return b
   })
   ui.replaceChildren(p,...buttons)
  },
  hide(){asking=false;ui.hidden=true},
  visible(on){visible=on;ui.hidden=!on||!asking}
 }
}
