// "Obrázky svatého Rocha": five small pictures fell out of the book. The player
// lays them in order and Šebestián says a sentence to each, a quick player cuts
// the last one short.
const pictures=[
 {about:'Mladík rozdává mince před bohatým domem',line:'Roch byl z bohatého domu. Všechno rozdal a šel do světa.',voice:['roch-story',0,4.8,1],file:'journal-art/roch-01-coins.webp'},
 {about:'Poutník u lůžka nemocného',line:'Staral se o nemocné morem, kterých se jiní báli.',voice:['roch-story',4.9,8.7,1.8],file:'journal-art/roch-02-sick.webp'},
 {about:'Pes nese v tlamě chleba',line:'Pak onemocněl sám. A chleba mu nosil pes.',voice:['roch-story',8.85,12.85,5],file:'journal-art/roch-03-dog.webp'},
 {about:'Poutník za mřížemi',line:'Když se vrátil domů, nikdo ho nepoznal. Zavřeli ho jako vyzvědače.',voice:['roch-story',12.92,17.95,.5],file:'journal-art/roch-04-prison.webp'},
 {about:'Světlo v cele, na prsou křížek',line:'Až když v žaláři zemřel, poznali ho podle křížku na prsou.',voice:['roch-story',18.05,22.35,4.4],file:'journal-art/roch-05-cross.webp'}
]
// Never in the right order from the start.
const order=[2,4,0,3,1]
export function rochDialog(touch,audio){
 const ui=document.createElement('dialog');ui.id='roch';ui.setAttribute('aria-labelledby','rochTitle')
 ui.innerHTML=`<h2 id="rochTitle">Obrázky svatého Rocha</h2><p role="status"></p><ol>${pictures.map((_,i)=>`<li><i>${i+1}</i></li>`).join('')}</ol><div class="loose"></div><button class="close" hidden>Pokračovat</button>`
 document.body.append(ui)
 const status=ui.querySelector('p'),slots=[...ui.querySelectorAll('li')],loose=ui.querySelector('.loose'),close=ui.querySelector('.close')
 let next=0,done=()=>{},wrong=0
 const cards=order.map((id,i)=>{
  const b=document.createElement('button'),p=pictures[id];b.className='card';b.dataset.id=id;b.setAttribute('aria-label',p.about)
  b.innerHTML=`<img src="${p.file}" width="480" height="360" alt="" draggable="false">${touch?'':`<kbd>${i+1}</kbd>`}`
  b.onclick=()=>place(id,b);loose.append(b);return b
 })
 const start='Jak to šlo za sebou? Vyber obrázek, který patří na řadu.'
 function place(id,b){
  if(b.disabled||next>=5)return
  if(id!==next){
   wrong++;audio.packSound('paper');b.classList.remove('no');void b.offsetWidth;b.classList.add('no')
   status.textContent=wrong<3?'To přišlo až později.':['Začíná to doma, v bohatém domě.','Potom potkal nemocné.','Potom onemocněl sám. Kdo mu pomohl?','Pak se vrátil domů.','Zbývá už jen poslední.'][next];return
  }
  wrong=0;audio.packSound('page');b.disabled=true;b.classList.add('laid');slots[next].append(b);status.textContent=pictures[id].line;audio.voices?.say(...pictures[id].voice);next++
  const k=b.querySelector('kbd');k?.remove()
  if(next===5){close.hidden=false;close.focus()}else cards.find(c=>!c.disabled)?.focus({preventScroll:true})
 }
 ui.oncancel=e=>e.preventDefault()
 ui.onkeydown=e=>{const i=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code.replace('Numpad','Digit'));if(i>=0&&!e.repeat)cards[i].click()}
 close.onclick=()=>{audio.voices?.stop();ui.close();done()}
 const api={
  // Whoever knows the saints of the column finds the first picture laid.
  ahead:false,
  get open(){return ui.open},onclose(){},
  ask(then){
   done=then;next=0;wrong=0;close.hidden=true;status.textContent=start
   cards.forEach((c,i)=>{c.disabled=false;c.classList.remove('laid','no');if(!touch&&!c.querySelector('kbd')){const k=document.createElement('kbd');k.textContent=i+1;c.append(k)}loose.append(c)})
   document.exitPointerLock?.();ui.showModal();audio.packSound('page')
   if(api.ahead){place(0,cards.find(c=>c.dataset.id==='0'));status.textContent='První obrázek už znáš ze sloupu. '+pictures[0].line}
  }
 }
 ui.onclose=()=>api.onclose()
 return api
}
