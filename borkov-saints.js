// "Obrázky v kalendáři": small pictures of saints fell out of Verunka's calendar.
// One day is asked at a time: its date, the name, one sentence about the saint and
// three pictures to choose from. Eleven days in the autumn, from March to Christmas,
// and in spring Šebestián finds out whose name she has scribbled over.
// Children who tried the first version, with pages to turn and notes to match,
// did not know what to do. So there is always only one question, one tap answers
// it, and a wrong picture goes away and says what to look for.
import {ahead,soon,still as kept} from './pictures.js'

// What is printed in the calendar she holds, and the days with her own notes.
const months=[
 {title:'Březen',days:{12:'Řehoře',21:'Benedikta',25:'Zvěstování P. Marie'}},
 {title:'Duben',count:30,days:{23:'Vojtěcha',25:'Marka'}},
 {title:'Červen',count:30,days:{13:'Antonína',15:'Víta',24:'Jana Křtitele'}},
 {title:'Srpen',days:{10:'Vavřince',15:'Nanebevzetí P. Marie',24:'Bartoloměje',28:'Augustina'}},
 {title:'Září',count:30,days:{8:'Narození P. Marie',21:'Matouše',29:'Michala'}},
 {title:'Říjen',days:{15:'Terezie',16:'Havla',18:'Lukáše',28:'Šimona a Judy'}},
 {title:'Listopad',count:30,days:{1:'Všech svatých',2:'Dušiček',22:'Cecílie',30:'Ondřeje'}},
 {title:'Prosinec',days:{4:'Barbory',24:'Adama a Evy',25:'Narození Páně',31:'Silvestra'}},
 {title:'Leden',days:{1:'Nový rok',6:'Tří králů',17:'Antonína',21:'Anežky',25:'Obrácení sv. Pavla'}}
]
// `clue` is the question: a legend (with "prý") or what the saint is known by, and
// it always names something that can be seen. `mine` is fiction, her own words.
// `cards` are the three pictures in the order on the table. Each has its
// own painting of 2:3, also the four whom Šebestián gave away in chapter IV.
const saints={
 josef:{month:0,day:19,of:'března',name:'Svatý Josef',file:'journal-art/saint-josef.webp',
  clue:'Byl tesař. V evangeliu neřekne ani slovo.',look:'Hledej tesaře s hoblíkem.',mine:'Ani slovo? To bych nevydržela.',about:'Tesař v modré košili hobluje prkno.',cards:['petr','josef','lucie']},
 jiri:{month:1,day:24,of:'dubna',name:'Svatý Jiří',file:'journal-art/saint-jiri.webp',
  clue:'Jel na koni a prý přemohl draka.',look:'Hledej draka.',mine:'Draka bych chtěla vidět. Aspoň malého.',about:'Rytíř na bílém koni a pod ním zelený drak.',cards:['jiri','mikulas','frantisek']},
 petr:{month:2,day:29,of:'června',name:'Svatý Petr',file:'journal-art/saint-petr.webp',
  clue:'Byl rybář. Ježíš mu svěřil klíče od nebe.',look:'Hledej dva klíče.',mine:'U nás klíče nepotřebuje. Stačí zaklepat.',about:'Muž se dvěma klíči, vedle něj kohout.',cards:['katerina','stepan','petr']},
 roch:{month:3,day:16,of:'srpna',name:'Svatý Roch',file:'journal-art/saint-roch.webp',
  clue:'Když byl nemocný, prý mu pes nosil do lesa chleba.',look:'Hledej psa s chlebem.',mine:'Pozor by mu ten chleba snědl.',about:'Poutník sedí pod stromem a pes mu nese chleba.',cards:['mikulas','roch','katerina']},
 vaclav:{month:4,day:28,of:'září',name:'Svatý Václav',file:'journal-art/saint-vaclav.webp',
  clue:'Byl kníže. V noci prý nosil chudým dříví.',look:'Hledej hromadu dříví.',mine:'Dříví by se nám taky hodilo.',about:'Kníže jde bosý sněhem a nese na zádech dříví.',cards:['lucie','petr','vaclav']},
 frantisek:{month:5,day:4,of:'října',name:'Svatý František',file:'journal-art/saint-frantisek.webp',
  clue:'Ptákům prý kázal a oni ho poslouchali.',look:'Hledej muže s holubicí na ruce.',mine:'Čížek neposlouchá nikoho.',about:'Muž v hnědém hábitu drží na ruce holubici.',cards:['frantisek','jiri','katerina']},
 martin:{month:6,day:11,of:'listopadu',name:'Svatý Martin',file:'journal-art/saint-martin-kalendar.webp',
  clue:'Půlku svého pláště prý dal promrzlému žebrákovi.',look:'Hledej jezdce na koni a červený plášť.',mine:'Půlka hřeje taky. A hřeje dva.',about:'Jezdec na koni a žebrák drží jeden plášť.',cards:['lucie','martin','josef']},
 katerina:{month:6,day:25,of:'listopadu',name:'Svatá Kateřina',file:'journal-art/saint-katerina.webp',
  clue:'Na obrázcích ji poznáš podle velkého kola.',look:'Hledej velké dřevěné kolo.',mine:'Má kolo, a stejně nikam nejede.',about:'Žena s korunou stojí u velkého dřevěného kola.',cards:['stepan','roch','katerina']},
 mikulas:{month:7,day:6,of:'prosince',name:'Svatý Mikuláš',file:'journal-art/saint-mikulas.webp',
  clue:'Chudým sestrám prý hodil v noci oknem tři měšce zlata.',look:'Hledej tři měšce.',mine:'Kdyby něco hodil oknem, chytím to.',about:'Biskup podává oknem měšec, dva další drží v ruce.',cards:['lucie','mikulas','martin']},
 lucie:{month:7,day:13,of:'prosince',name:'Svatá Lucie',file:'journal-art/saint-lucie.webp',
  clue:'Přichází se světlem, když je noc dlouhá.',look:'Hledej svíčku.',mine:'Tu svíčku mi tu nechte. Noc je dlouhá.',about:'Dívka v bílých šatech drží hořící svíčku.',cards:['lucie','petr','katerina']},
 stepan:{month:7,day:26,of:'prosince',name:'Svatý Štěpán',file:'journal-art/saint-stepan.webp',
  clue:'Házeli po něm kamením. On se za ně modlil.',look:'Hledej kameny.',mine:'Kamení? Já bych je hodila zpátky.',about:'Mladý muž drží knihu se třemi kameny a zelenou ratolest.',cards:['frantisek','martin','stepan']},
 sebestian:{month:8,day:20,of:'ledna',name:'Svatý Šebestián',file:'journal-art/saint-sebestian.webp',
  clue:'Byl voják. Šípy ho prý nezabily.',look:'',mine:'Tenhle přijde. Jen neví kdy.',about:'Mladý voják drží tři šípy svázané stuhou.'}
}
const ids=Object.keys(saints),autumn=ids.slice(0,-1),own='sebestian'
// The three names of the spring, and what she says to the wrong ones.
const names=[['roch','Roch už tu je. Ten měl psa.',['saints-last',10.5,12.97,2.7]],[own],['stepan','Štěpán už tu je. Ten měl kameny.',['saints-last',13.19,16.04,2.5]]]
// Her voice, so that children who cannot read yet can play as well: from, to and
// decibels in chapter-five-saints-clues, -hints and -answers. An answer begins with
// "Ano, to je on.", `again` is where her own remark starts.
const voiced={
 josef:{clue:[2.34,7.3,3.3],look:[0.1,3.05,2.5],mine:[0.07,4.74,2.7],again:1.93},
 jiri:{clue:[7.72,12.3,1.1],look:[3.3,5.36,2.5],mine:[4.92,9.69,3.8],again:6.64},
 petr:{clue:[12.9,17.7,3.3],look:[5.64,7.97,3.3],mine:[9.87,14.2,3.6],again:11.57},
 roch:{clue:[18.34,23.12,1.8],look:[8.27,10.82,3.2],mine:[14.5,17.93,3.1],again:16.12},
 vaclav:{clue:[23.72,28.62,3.3],look:[11.03,13.83,1.9],mine:[18.1,21.46,3.7],again:19.73},
 frantisek:{clue:[29.14,33.75,2.9],look:[14.03,17.18,2.3],mine:[21.67,25.28,4.2],again:23.3},
 martin:{clue:[34.25,39.07,2.5],look:[17.4,21.32,2.8],mine:[25.48,29.21,3.3],again:27.08},
 katerina:{clue:[39.58,44,2.9],look:[21.55,24.66,2],mine:[29.41,33.32,3.5],again:31.03},
 mikulas:{clue:[44.5,50.08,3.3],look:[24.87,27.4,1.7],mine:[33.52,37.54,3],again:35.12},
 lucie:{clue:[50.62,54.96,3],look:[27.63,29.89,2.2],mine:[37.72,41.92,4.4],again:39.32},
 stepan:{clue:[55.5,60.2,2.7],look:[30.08,32.22,0.9],mine:[42.15,46.27,2],again:43.79}
}
const asking=['saints-clues',0,1.72,1.2],eleven=['saints-answers',46.4,50.4,5.8],riddle=['saints-last',7.56,10.3,2.2],found=['saints-last',16.25,18.2,3.7],wait=['saints-last',18.56,20.9,10],drawn=['saints-last',21.24,22.85,3.3],twelve=['saints-last',30.29,31.8,4.3]
const clueOf=id=>id===own?riddle:['saints-clues',...voiced[id].clue],remark=id=>{const [,to,db]=voiced[id].mine;return ['saints-answers',voiced[id].again,to,db]}
// The case he carries, in green pencil beside his day.
const almara='<svg class="almara" viewBox="0 0 46 52" role="img" aria-label="Nakreslená almárka"><path pathLength="1" d="M7 47 8 9Q23 1 39 8l-1 39Q22 50 7 47"/><path pathLength="1" d="M23 6l-1 42"/><path pathLength="1" d="M11 20h9M26 20h10M11 33h9M26 33h10"/><path pathLength="1" d="M13 20v-7M16 20v-6M30 20v-7M33 20v-6M14 33v-7M31 33v-7"/><path pathLength="1" d="M8 14Q-1 24 7 38M39 14q8 10 0 24"/></svg>'
// Attribute centre and diameter as percentages of each 2:3 print (diameter in widths).
const marks={
 josef:[54,58,39],jiri:[50,85,54],petr:[23,35,35],roch:[82,77,39],
 vaclav:[26,34,37],frantisek:[24,35,30],martin:[43,60,37],katerina:[27,74,45],
 mikulas:[44,58,55],lucie:[49,43,27],stepan:[47,50,24],sebestian:[24,41,31]
}
const files=list=>list.map(id=>saints[id].file)

// The pages of the calendar in her hands, see calendar().
const printed=m=>({...months[m],notes:ids.filter(id=>saints[id].month===m).map(id=>[saints[id].day,saints[id].mine,'italic 26px Georgia,serif'])})
export const leaves=months.slice(0,-1).map((_,m)=>printed(m)),january=printed(months.length-1)
export const lastCard=saints.sebestian.file

export function pictures(touch,audio){
 const ui=document.createElement('dialog'),placed=new Set();ui.id='saints';ui.setAttribute('aria-labelledby','saintsTitle')
 ui.innerHTML=`<header><h2 id="saintsTitle" tabindex="-1"></h2><p role="status"></p></header>
  <section class="sheet"><div class="frame"></div><div class="words"><div class="heading"><p class="date"></p><h3></h3><button class="replay" aria-label="Zopakovat otázku" title="Zopakovat otázku"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6M19 6q6 6 0 12"/></svg></button></div><p class="clue"></p><p class="hers"></p></div></section>
  <div class="all"></div>
  <div class="tray"><div class="choices" role="group" aria-label="Na výběr"></div><button class="prev" aria-label="Předchozí obrázek">‹</button><button class="next"></button><button class="forward" aria-label="Další obrázek">›</button></div>
  <footer><div class="steps"></div><button class="close">Zavřít kalendář</button></footer>`
 document.body.append(ui)
 const $=q=>ui.querySelector(q),title=$('h2'),status=$('header p'),sheet=$('.sheet'),frame=$('.frame'),name=$('h3'),hers=$('.hers'),all=$('.all'),choices=$('.choices'),next=$('.next'),steps=$('.steps'),close=$('.close')
 let id=null,done=()=>{},changed=()=>{},onward=()=>{},timers=[]
 const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,rest=()=>autumn.filter(x=>!placed.has(x)),full=()=>!rest().length
 const later=(f,s)=>timers.push(setTimeout(()=>{if(ui.open)f()},s*1000)),hush=()=>{timers.forEach(clearTimeout);timers=[];audio.voices?.stop()}
 // One recording after another, the first one after `s` seconds.
 const speak=(s,...cuts)=>{for(const cut of cuts){later(()=>audio.voices?.say(...cut),s);s+=cut[2]-cut[1]+.15}}
 const say=(big,small='')=>{title.textContent=big;status.textContent=small}
 // The image fetched ahead moves from card to card, a saint is never seen twice at
 // once. One that is still on its way comes in softly.
 const card=id=>{
  const o=document.createElement('div'),image=kept(saints[id].file);o.className='picture';image.alt='';image.draggable=false;o.append(image)
  if(!image.complete){image.style.opacity=0;image.addEventListener('load',()=>{image.style.opacity='';image.animate([{opacity:0},{opacity:1}],240)},{once:true})}
  return o
 }
 // What the dialog shows first: his picture, the gallery or the three of the next day.
 const first=last=>last&&!placed.has(own)?[own]:full()?[...placed]:saints[rest()[0]].cards
 let ready=false
 function go(text,f){next.textContent=text;next.hidden=false;onward=f}
 function question(delay=0,intro=false){
  hush();speak(delay,...intro?[asking]:[],clueOf(id))
  if(id!==own&&!choices.querySelector('.no'))later(()=>{
   status.textContent=saints[id].look
   audio.voices?.say('saints-hints',...voiced[id].look)
  },8)
 }
 $('.replay').onclick=()=>question()
 function mark(){
  const [x,y,size]=marks[id],ring=document.createElement('i')
  ring.className='ring';Object.assign(ring.style,{left:x+'%',top:y+'%',width:size+'%'})
  frame.querySelector('.picture').append(ring)
  frame.insertAdjacentHTML('beforeend','<svg class="tick" viewBox="0 0 40 36" aria-hidden="true"><path pathLength="1" d="M4 17 Q10 22 14 31 Q22 14 36 4"/></svg>')
  if(!still()&&id!==own)later(()=>audio.scratch?.(),.85)
 }
 function show(view){ui.dataset.view=view;next.hidden=true;steps.replaceChildren(...(view==='all'||view==='detail'||id===own?[]:autumn).map(x=>{const o=document.createElement('i');o.className=placed.has(x)?'on':x===id?'now':'';return o}));if(steps.children.length)steps.setAttribute('aria-label',`Den ${autumn.indexOf(id)+1} z ${autumn.length}`);steps.setAttribute('role','img');close.classList.toggle('ready',view==='all')}

 // ---- One day.
 function day(to,s0=.35){
  hush();id=to;const s=saints[id],mystery=id===own&&!placed.has(id),laid=placed.has(id)
  show(laid?'detail':'ask')
  $('.date').innerHTML=`<strong>${s.day}.</strong> ${s.of}`
  name.innerHTML=mystery?'<i role="img" aria-label="začmárané jméno"></i>':s.name
  $('.clue').textContent=s.clue;hers.replaceChildren()
  s.mine.split(' ').forEach((word,i)=>{
   const part=document.createElement('span');part.textContent=word;part.style.animationDelay=(.85+i*.16)+'s'
   hers.append(i?' ':'',part)
  })
  frame.replaceChildren(...laid||mystery?[card(id)]:[]);choices.classList.toggle('names',mystery);choices.replaceChildren()
  // The next day gets ready while this one is played.
  if(!laid&&!mystery){const after=rest()[1];soon(files(after?saints[after].cards:autumn))}
  if(laid){
   speak(s0,clueOf(id),...id===own?[]:[remark(id)])
   say('Obrázky v kalendáři',`${album().indexOf(id)+1} / ${placed.size}`)
   if(id===own)name.insertAdjacentHTML('beforeend',almara)
   go('Zpět',()=>{const index=album().indexOf(id);gallery();all.children[index].focus({preventScroll:true})})
   return
  }
  question(s0,!placed.size)
  if(mystery){say('Kdo je na obrázku?','Jméno jsem začmárala.');choices.append(...names.map(([x,no,cut])=>choice(x,saints[x].name,b=>{b.textContent=saints[x].name},no,cut)))}
  else{say('Který obrázek sem patří?','Vyber jeden ze tří.');choices.append(...s.cards.map(x=>choice(x,saints[x].about,b=>b.append(card(x)),'Ten to není. '+s.look,['saints-hints',...voiced[id].look])))}
  if(!still())sheet.animate([{opacity:0,transform:'perspective(800px) rotateY(-16deg) translateX(24px)',transformOrigin:'left'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
 }
 function choice(x,label,fill,no,cut){
  const b=document.createElement('button');b.setAttribute('aria-label',label);fill(b)
  b.onclick=()=>{
   if(ui.dataset.view!=='ask'||b.classList.contains('no'))return
   if(x===id)return right(b)
   b.classList.add('no');b.setAttribute('aria-disabled','true');audio.packSound('card');status.textContent=no;hush();speak(.15,cut)
  }
  return b
 }
 function right(b){
  const s=saints[id],from=b.querySelector('.picture')?.getBoundingClientRect();placed.add(id);show('told');b.classList.add('yes');audio.packSound('card');audio.discovery(id===own||full())
  if(from){
   const o=card(id);frame.replaceChildren(o);b.style.visibility='hidden';const to=o.getBoundingClientRect()
   if(!still())o.animate([{transform:`translate(${from.x+from.width/2-to.x-to.width/2}px,${from.y+from.height/2-to.y-to.height/2}px) scale(${from.width/to.width})`},{transform:'translateY(-3px) scale(1.035)',offset:.8},{transform:'none'}],{duration:500,easing:'ease-in-out'})
  }
  changed();hush();mark();speak(.2,...id===own?[found,wait]:[['saints-answers',...voiced[id].mine]])
  if(id===own){name.textContent=s.name;say('Ano, svatý Šebestián.','Počkejte. Něco tu ještě chybí.');later(draw,still()?0:1.9);close.focus({preventScroll:true});return}
  say('Ano, to je '+(s.name.startsWith('Svatá')?'ona.':'on.'));const to=rest()[0];go(to?'Další den':'Hotovo',()=>{audio.packSound('page');to?day(to):gallery(.3);title.focus({preventScroll:true})});next.focus({preventScroll:true})
 }
 // His day is found: she draws the case beside it, line after line.
 function draw(){
  name.insertAdjacentHTML('beforeend',almara);name.lastChild.classList.add('drawn');close.classList.add('ready')
  for(const t of [0,.5,.95,1.4,1.85])later(()=>audio.scratch?.(),t);later(()=>{status.textContent='Tak. Teď je to on.';speak(0,drawn)},2.7)
 }

 // ---- All that is laid, for looking again.
 function gallery(s=null){
  hush();id=null;show('all');const whole=placed.has(own);if(s!==null)speak(s,whole?twelve:eleven);say(whole?'Všech dvanáct je doma.':'Jedenáct jich je doma.',whole?'':'Dvanáctý si nechám. Ten má čas.')
  all.replaceChildren(...album().map(x=>{
   const b=document.createElement('button'),o=document.createElement('span')
   o.textContent=saints[x].name.split(' ')[1];b.append(card(x),o);b.setAttribute('aria-label',saints[x].name)
   b.onclick=()=>{audio.packSound('page');day(x);next.focus({preventScroll:true})}
   return b
  }))
  if(!whole)all.insertAdjacentHTML('beforeend','<div class="secret" aria-label="Poslední obrázek je zatím schovaný" role="img">?</div>')
 }
 function album(){return ids.filter(x=>placed.has(x))}
 function turn(step){
  if(ui.dataset.view!=='detail')return
  const list=album()
  audio.packSound('page');day(list[(list.indexOf(id)+step+list.length)%list.length])
 }
 $('.prev').onclick=()=>turn(-1);$('.forward').onclick=()=>turn(1)
 let start=null
 sheet.onpointerdown=e=>{
  if(ui.dataset.view!=='detail'||!e.isPrimary)return
  sheet.setPointerCapture(e.pointerId);start=e
 }
 sheet.onpointercancel=()=>{start=null}
 sheet.onpointerup=e=>{
  if(start?.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;start=null
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))turn(dx<0?1:-1)
 }
 next.onclick=()=>onward();close.onclick=()=>ui.close()

 // Arrows lead through whatever can be pressed, Enter and the space bar press it.
 ui.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)ui.close();return}
  const way={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!way)return
  if(ui.dataset.view==='detail'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(way);return}
  e.preventDefault();const list=[...ui.querySelectorAll('button:not(.no)')].filter(b=>b.checkVisibility({visibilityProperty:true})),at=list.indexOf(document.activeElement)
  list[at<0?0:(at+way+list.length)%list.length].focus()
 }
 ui.oncancel=e=>e.preventDefault()
 const api={
  get open(){return ui.open},onclose(){},list:()=>[...placed],
  // How far she is: 0 at the start, 1 among the eleven, 2 before the last, 3 at the end.
  get stage(){return full()?placed.has(own)?3:2:rest().length<autumn.length?1:0},
  // The page she opens and the day on it, the one to come.
  get leaf(){return saints[rest()[0]??'stepan'].month},get day(){return saints[rest()[0]??'stepan'].day},autumn,
  // The pictures arrive in the order in which they are asked for, see ahead().
  fetch(turn){ahead(files([...rest().flatMap(x=>saints[x].cards),...ids]),turn)},
  // She opens the calendar: the dialog waits for its first pictures, but not for ever.
  prepare(last=false){ready=false;soon(files(first(last))).then(()=>{ready=true})},wait:(seconds,time)=>ready||time>6?seconds:99,
  restore(list){for(const x of list??[])if(saints[x])placed.add(x)},
  ask(save,then,last=false){
   changed=save;done=then;if(last&&!placed.has(own))day(own,.5);else if(full())gallery(.4);else day(rest()[0],.5)
   document.exitPointerLock?.();ui.showModal();title.focus({preventScroll:true})
  }
 }
 ui.onclose=()=>{hush();audio.packSound('close');done();api.onclose()}
 return api
}
