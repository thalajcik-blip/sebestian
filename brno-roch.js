// "Obrázky svatého Rocha": five small pictures fell out of the book. The player
// lays them in order and Šebestián says a sentence to each, a quick player cuts
// the last one short. The drawings stand
// in for paintings, which are still to come.
const man=(x,y,s=1,more='')=>`<g transform="translate(${x} ${y}) scale(${s})">${more}</g>`
const ink='fill="none" stroke="#4a2f1b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'
// A pilgrim with a hat, a cape and a staff.
const pilgrim='<path d="M-9 0q9-7 18 0l5 42h-28z" fill="#7a5a3a"/><path d="M-10 1q10-8 20 0l3 17q-13 6-26 0z" fill="#8f3f2f"/><circle cy="-9" r="7" fill="#e8c79c"/><path d="M-6-5q6 9 12 0v5q-6 6-12 0z" fill="#5a3a22"/><path d="M-13-13q13-5 26 0-3-10-13-10t-13 10z" fill="#4c3a2a"/><path d="M17-20v66" stroke="#6b4a2c" stroke-width="2.6"/><path d="M8 8l9 5" stroke="#e8c79c" stroke-width="4" stroke-linecap="round"/><path d="M-6 42v7M6 42v7" stroke="#e8c79c" stroke-width="4"/>'
const pictures=[
 {about:'Mladík rozdává mince před bohatým domem',line:'Roch byl z bohatého domu. Všechno rozdal a šel do světa.',voice:['roch-story',0,4.8,1],art:`<path d="M8 104V30l26-16 26 16v74z" fill="#d9b27a"/><path d="M4 32l30-20 30 20" ${ink}/><path d="M26 104V76q8-10 16 0v28z" fill="#6b4a2c"/><path d="M17 42h10v14H17zM41 42h10v14H41z" fill="#5f7f93"/>${man(82,62,.86,'<path d="M-9 0q9-6 18 0l3 27h-24z" fill="#46688a"/><circle cy="-9" r="7" fill="#e8c79c"/><path d="M-7-10q7-11 14 0-7-5-14 0z" fill="#7a4e28"/><path d="M8 5l14 6" stroke="#e8c79c" stroke-width="4" stroke-linecap="round"/><path d="M-5 27v22M5 27v22" stroke="#7a5a3a" stroke-width="5"/>')}<g fill="#e0a93a" stroke="#8a5f1d"><circle cx="103" cy="76" r="3"/><circle cx="106" cy="84" r="3"/><circle cx="101" cy="90" r="3"/></g>${man(116,84,.62,'<path d="M-9 0q9-6 18 0l2 32h-22z" fill="#7d7460"/><circle cy="-9" r="7" fill="#e0bd92"/><path d="M-7 6l-14-5" stroke="#e0bd92" stroke-width="4" stroke-linecap="round"/>')}`},
 {about:'Poutník u lůžka nemocného',line:'Staral se o nemocné morem, kterých se jiní báli.',voice:['roch-story',4.9,8.7,1.8],art:`<path d="M44 70h84v26H44z" fill="#7a5636"/><path d="M46 62h80v14H46z" fill="#efe3c8"/><path d="M66 60q30-12 60 4v12H66z" fill="#8a9a72"/><circle cx="57" cy="58" r="8" fill="#e3c39d"/><path d="M50 55q7-9 14 0" ${ink}/><path d="M128 48v50M44 56v42" stroke="#5a3d25" stroke-width="5"/>${man(26,54,.96,pilgrim)}<path d="M36 62l14-2" stroke="#e8c79c" stroke-width="4" stroke-linecap="round"/><path d="M94 14h22v22H94z" fill="#7fa0b2"/><path d="M105 14v22M94 25h22" ${ink}/>`},
 {about:'Pes nese v tlamě chleba',line:'Pak onemocněl sám. A chleba mu nosil pes.',voice:['roch-story',8.85,12.85,5],art:`<path d="M20 104q-4-46 8-74M28 30Q8 34 8 18 26 4 40 14q14 4 8 18-8 6-20-2z" fill="#6f8450" stroke="#5a4326" stroke-width="3"/><path d="M34 78q14-10 26 2l22 12q8 4 5 10H36z" fill="#7a5a3a"/><path d="M36 76q12-8 22 2l-2 14H34z" fill="#8f3f2f"/><circle cx="46" cy="64" r="8" fill="#e8c79c"/><path d="M39 67q7 11 14 0v5q-7 7-14 0z" fill="#5a3a22"/><path d="M31 60q15-6 30 0-3-11-15-11t-15 11z" fill="#4c3a2a"/><path d="M92 78q4-10 14-8l14 1q8 1 9 10v21h-6V90h-15v12h-6V88q-6-2-10-10z" fill="#c9b08a" stroke="#4a2f1b" stroke-width="2"/><path d="M128 76q8-4 6-12" ${ink}/><path d="M91 70q-7 0-8 6 1 6 10 6 8-2 8-8 1-8-6-9z" fill="#c9b08a" stroke="#4a2f1b" stroke-width="2"/><path d="M96 66q6 0 5 9" fill="#8a6a42"/><circle cx="90" cy="74" r="1.3" fill="#2b1a0e"/><ellipse cx="80" cy="82" rx="8" ry="4.5" fill="#b5763a" stroke="#6b4220" stroke-width="1.6"/>`},
 {about:'Poutník za mřížemi',line:'Když se vrátil domů, nikdo ho nepoznal. Zavřeli ho jako vyzvědače.',voice:['roch-story',12.92,17.95,.5],art:`<path d="M12 8h112v96H12z" fill="#a39680"/><path d="M12 28h112M12 52h22M102 52h22M12 78h22M102 78h22M30 8v20M70 8v12M104 8v20" ${ink} opacity=".45"/><path d="M36 98V46q32-34 64 0v52z" fill="#2e2620"/>${man(68,62,.84,pilgrim.replace(/<path d="M17-20v66"[^>]*>/,''))}<path d="M44 40v58M56 32v66M68 29v69M80 32v66M92 40v58" stroke="#5b564e" stroke-width="3.6"/><path d="M36 66h64" stroke="#5b564e" stroke-width="3.6"/>`},
 {about:'Světlo v cele, na prsou křížek',line:'Až když v žaláři zemřel, poznali ho podle křížku na prsou.',voice:['roch-story',18.05,22.35,4.4],art:`<path d="M6 6h124v100H6z" fill="#4a4036"/><path d="M94 14h20v20H94z" fill="#ffe9a8"/><path d="M94 34L22 88h72L114 34z" fill="#ffe08a" opacity=".42"/><path d="M14 92h104v8H14z" fill="#6b4a2c"/><path d="M36 78q26-12 60 4l14 10H34z" fill="#8a6a48"/><path d="M36 78q14-9 28-2l-2 16H34z" fill="#8f3f2f"/><circle cx="28" cy="80" r="8" fill="#ecd0a8"/><path d="M27 88q10 4 9-6" fill="#5a3a22"/><path d="M52 74v13M47.500 78.500h9" stroke="#fff0c0" stroke-width="3.2" stroke-linecap="round"/><circle cx="28" cy="80" r="13" fill="none" stroke="#ffdf8c" stroke-width="2"/>`}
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
  b.innerHTML=`<svg viewBox="0 0 136 112" aria-hidden="true"><rect width="136" height="112" fill="#f0dfb8"/>${p.art}<rect x="2" y="2" width="132" height="108" fill="none" stroke="#8a5f35" stroke-width="3"/></svg>${touch?'':`<kbd>${i+1}</kbd>`}`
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
