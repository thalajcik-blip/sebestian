// "Formanská cesta": an old map of Moravia and Bohemia. The player leads the
// wagon along the roads to four unnamed towns in the order Šebestián drove
// there, looks for a ford and keeps the sacks out of the rain. Nothing is lost
// for good: rain, mud and fields only slow the wagon down.
const home=[748,504]
// said is heard in chapter-two-lines-sebestian.mp3 from and to these seconds.
const later=[39.5,42.18]
const towns=[
 {name:'Mikulov',clue:'Na jihu Moravy, zámek na kopci.',said:'Mikulov. Zámek bylo vidět z dálky.',heard:[28.32,31.05],at:[706,660],
  art:'<path d="M4 58Q22 34 50 32Q78 34 96 58Z" class="hill"/><path d="M30 38V22H44V14L50 6L56 14V22H70V38Z"/><path d="M28 22H46M54 22H72M36 38V30H40V38M60 38V30H64V38M48 20H52"/>'},
 {name:'Jihlava',clue:'Na západě, na hranici Moravy a Čech.',said:'Jihlava. Tam už byla zima.',heard:[31.07,33.42],at:[414,412],
  art:'<path d="M12 56V34L24 24L36 34V56M36 56V18L42 4L48 18V56M52 56V18L58 4L64 18V56M64 56V36L76 26L88 36V56Z"/><path d="M8 56H92M20 14V20M17 17H23M74 10V16M71 13H77M88 18V24M85 21H91M8 28V34M5 31H11"/>'},
 {name:'Čáslav',clue:'V Čechách, kus cesty za Jihlavou.',said:'Čáslav. Skoro týden cesty od domova.',heard:[33.45,36.52],at:[372,216],
  art:'<path d="M14 56V38L28 28L42 38V56M42 56V22L51 2L60 22V56M60 56V36H86V56Z"/><path d="M8 56H92M47 32H55M66 44H70M76 44H80M22 46H32"/>'},
 {name:'Kolín',clue:'Nejdál ze všech, u řeky Labe.',said:'Kolín. Tak daleko jsem do té doby nebyl.',heard:[36.55,39.5],at:[268,112],
  art:'<path d="M20 48V22L26 6L32 22V48M36 48V22L42 6L48 22V48M48 48V26Q66 14 82 28V48Z"/><path d="M4 54Q16 48 28 54T52 54T76 54T98 54M10 61Q22 56 34 61T58 61T82 61M56 48V34M64 48V32M72 48V34"/>'}
]
// Rivers stop the wagon, except at the crossings. Of the two fords on a small
// river one may be flooded, which shows only from close by.
const waters={
 labe:'M30 60Q90 40 120 70Q170 60 210 92Q260 118 330 78Q400 60 440 20',
 svratka:'M560 300Q610 400 660 470Q690 560 716 690',
 dyje:'M330 560Q430 640 540 620Q640 690 720 690Q790 700 846 690',
 jihlava:'M326 452Q420 474 500 492Q600 522 696 588',
 sazava:'M546 290Q440 334 370 310Q300 290 230 320Q160 340 84 312'
}
const fords=[['jihlava',612],['jihlava',462],['sazava',448],['sazava',322]].map(([river,x])=>({river,at:samples(waters[river]).reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)}))
const bridge=[663,480]
const [f1,f2,f3,f4]=fords.map(f=>f.at)
const ways=[
 [home,[782,566],[764,628],[706,660]],
 [home,[706,492],bridge,[590,448],[500,398],[414,412]],
 [[706,660],[650,622],[604,582],f1,[584,470],[500,398]],
 [[604,582],[530,556],[474,536],f2,[440,440],[414,412]],
 [[414,412],[436,372],f3,[424,262],[372,216]],
 [[414,412],[360,376],[326,350],f4,[322,258],[372,216]],
 [[372,216],[318,206],[282,164],[268,112]],
 [[372,216],[398,160],[340,130],[268,112]]
].map(smooth)
// Where a road may turn to deep mud, one of the two at a time.
const bogs=[[301,188],[378,142]]
// Points along a path of M and Q commands, and a curve through given points.
function samples(d){
 const n=d.match(/-?[\d.]+/g).map(Number),out=[]
 let x=n[0],y=n[1]
 for(let i=2;i<n.length;i+=4){
  const [a,b,c,e]=n.slice(i,i+4)
  for(let k=0;k<24;k++){const t=k/24,u=1-t;out.push([u*u*x+2*u*t*a+t*t*c,u*u*y+2*u*t*b+t*t*e])}
  x=c;y=e
 }
 return [...out,[x,y]]
}
function smooth(p){
 const out=[]
 for(let i=0;i<p.length-1;i++){
  const [a,b,c,d]=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]]
  for(let k=0;k<12;k++){
   const t=k/12
   out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))
  }
 }
 return [...out,p.at(-1)]
}
const river=(d,w=5)=>`<path d="${d}" class="river" style="stroke-width:${w}"/>`
function hills(list){
 return list.map(([x,y,s=1])=>`<path d="M${x-15*s} ${y}Q${x-6*s} ${y-17*s} ${x} ${y-15*s}Q${x+8*s} ${y-15*s} ${x+16*s} ${y}M${x+2*s} ${y-13*s}Q${x+3*s} ${y-6*s} ${x+8*s} ${y-2*s}" class="relief"/>`).join('')
}
const woods=list=>list.map(([x,y])=>`<path d="M${x} ${y}V${y-6}M${x-6} ${y-6}Q${x} ${y-22} ${x+6} ${y-6}Z" class="relief"/>`).join('')
const chart=`<svg viewBox="0 0 1000 750" aria-hidden="true">
 <path d="M610 30Q560 120 600 200Q520 250 480 330Q440 370 445 440Q400 520 330 560Q300 620 240 660" class="border"/>
 ${river(waters.labe,8)}
 ${river('M40 720Q90 620 80 520Q110 420 84 320Q100 220 92 150Q110 100 122 72',6)}
 ${river('M880 40Q850 140 880 230Q900 330 860 420Q880 520 850 600Q870 680 840 740',7)}
 ${river(waters.dyje,5)}
 ${river(waters.svratka,5)}${river(waters.jihlava,5)}${river(waters.sazava,5)}
 ${hills([[500,90,1.2],[545,120],[580,80,1.3],[940,120,1.4],[965,170,1.2],[930,200],[470,480],[520,455],[380,480],[560,540],[180,640,1.4],[140,680,1.5],[230,700,1.3],[60,650,1.2],[950,450,1.3],[925,520,1.4],[960,580,1.2],[790,300],[640,330],[690,620,1.1]])}
 ${woods([[480,260],[505,275],[455,285],[250,430],[275,445],[230,455],[640,250],[665,262],[820,540],[180,240],[205,250],[600,650],[570,665],[330,390],[930,330]])}
 <text x="212" y="330" class="land">Č E C H Y</text><text x="600" y="395" class="land">M O R A V A</text>
 <text x="140" y="50" class="water" transform="rotate(8 140 50)">Labe</text><text x="893" y="330" class="water" transform="rotate(80 893 330)">Morava</text><text x="460" y="652" class="water" transform="rotate(6 460 652)">Dyje</text>
 <g class="known"><circle cx="100" cy="140" r="9"/><text x="116" y="160">Praha</text><circle cx="684" cy="478" r="8"/><circle cx="748" cy="504" r="9" class="start"/><text x="670" y="468" text-anchor="end">Brno</text></g>
 <g transform="translate(925 660)" class="rose"><path d="M0-52L9-9L52 0L9 9L0 52L-9 9L-52 0L-9-9Z"/><text y="-60" text-anchor="middle">S</text></g>
 <g class="roads">${ways.map(w=>`<path d="M${w.map(p=>p.map(v=>v.toFixed(1)).join(" ")).join("L")}"/>`).join("")}</g>
 <path class="bridge" d="M648 472l30 17M644 480l30 17"/>
</svg>`


const {hypot,max,min,abs,sin}=Math
const nearest=(list,x,y)=>list.reduce((best,p)=>{const d=hypot(p[0]-x,p[1]-y);return d<best[0]?[d,p]:best},[Infinity,null])
const banks=Object.entries(waters).flatMap(([,d])=>samples(d)),road=ways.flat()
const sackArt='<path d="M22 14Q4 30 7 50Q10 61 30 61Q50 61 53 50Q56 30 38 14Z"/><path d="M20 4Q30 10 40 4L38 15H22Z"/><path d="M21 15H39"/>'
// The wagon faces right, its middle on the road.
const wagonArt=`<ellipse cx="0" cy="17" rx="50" ry="6" class="shade"/>
 <g class="horse"><path d="M14 2Q14-9 25-9H38L46-21L50-24L51-20L60-13L57-8L49-9L45 1V3H42L43 17H39L37 4H23L20 17H16L17 4Z"/><path d="M38-9L46-22" class="mane"/><path d="M14-6Q8-4 9 8" class="mane"/></g>
 <path d="M-6-1L36-3" class="pole"/><g class="cargo" transform="translate(-41-39)scale(.62)">${sackArt}</g>
 <path d="M-50-8H-4L-8 5H-46Z" class="box"/><g class="wheel"><circle cx="-39" cy="9" r="9"/><path d="M-48 9H-30M-39 0V18"/></g><g class="wheel"><circle cx="-14" cy="9" r="9"/><path d="M-23 9H-5M-14 0V18"/></g>`
const cloudArt=`<ellipse cx="0" cy="34" rx="84" ry="46" class="shower"/><path class="drops" d="${Array.from({length:14},(_,i)=>`M${-62+i*9.6} ${8+(i*29)%44}l-5 15`).join('')}"/><path class="cloud" d="M-66 4Q-88 0-80-18Q-74-34-54-29Q-44-54-16-48Q6-64 28-46Q56-50 60-28Q86-28 80-8Q76 5 56 4Z"/>`
const splashArt='<path d="M-24-6q6-6 12 0t12 0 12 0 12 0M-24 4q6-6 12 0t12 0 12 0 12 0"/>',stones='<path d="M-15-3a5 4 0 1 0 .1 0M-2 2a5 4 0 1 0 .1 0M11-2a5 4 0 1 0 .1 0"/>'
const sacks=n=>n===1?'suchý pytel':n>1&&n<5?'suché pytle':'suchých pytlů'

export function carterMap(audio,closed,touch=false){
 const board=document.createElement('dialog')
 board.id='carterMap'
 board.setAttribute('aria-labelledby','carterTitle')
 board.innerHTML=`<header><h2 id="carterTitle">Formanská cesta</h2><output></output><button class="leave" aria-label="Přeskočit hru">×</button></header>
 <p role="status"></p><div class="sheet"><div class="chart" tabindex="0" aria-label="Mapa. Voz veď šipkami.">${chart}</div></div>
 <footer><small></small><button class="again" hidden>Jet znovu</button><button class="done" hidden>Zpět k vozu</button></footer>`
 document.body.append(board)
 const q=s=>board.querySelector(s),map=q('.chart'),note=q('p'),done=q('.done'),again=q('.again'),how=q('small'),load=q('output')
 const place=(el,[x,y])=>{el.style.left=x/10+'%';el.style.top=y/7.5+'%'}
 const tag=document.createElement('span')
 tag.className='home';tag.textContent='Blažovice';place(tag,home);map.append(tag)
 const spots=towns.map(town=>{
  const b=document.createElement('div')
  b.className='town'
  b.innerHTML=`<svg viewBox="0 0 100 64" aria-hidden="true">${town.art}</svg><i></i><span></span>`
  place(b,town.at);map.append(b)
  return b
 })
 // What moves lies above the towns: the driven way, the wagon and the rain.
 map.insertAdjacentHTML('beforeend',`<svg class="live" viewBox="0 0 1000 750" aria-hidden="true"><polyline class="driven"/>
  ${fords.map(f=>`<g class="ford" transform="translate(${f.at.map(v=>v.toFixed(1)).join(' ')})"><circle r="17"/><text text-anchor="middle" y="9">?</text><g class="open">${stones}</g><g class="high">${splashArt}</g></g>`).join('')}
  ${bogs.map(b=>`<g class="bog" transform="translate(${b.join(' ')})"><path d="M-34 2Q-30-14-10-11Q6-20 20-11Q38-10 34 5Q26 17 6 13Q-18 19-34 2Z"/><path d="M-18 0q8-5 16 0M4 5q8-5 16 0" class="ruts"/></g>`).join('')}
  <g class="wagon"><g>${wagonArt}</g></g>${'<g class="rain">'+cloudArt+'</g>'}${'<g class="rain">'+cloudArt+'</g>'}${'<g class="rain">'+cloudArt+'</g>'}</svg>`)
 const driven=q('.driven'),wagon=q('.wagon'),body=q('.wagon>g'),wheels=board.querySelectorAll('.wheel'),rains=[...board.querySelectorAll('.rain')],crossings=[...board.querySelectorAll('.ford')],mires=[...board.querySelectorAll('.bog')]
 load.innerHTML=towns.map(()=>`<svg viewBox="0 0 60 64" aria-hidden="true">${sackArt}</svg>`).join('')
 const cargo=[...load.children]
 let step=0,misses=0,x=0,y=0,facing=1,gone=0,wet=0,dry=0,since=0,shown=0,blocked=0,frame=0,last=0,time=0,trail=[],inside=-1,soaked=false,stuck=false,high=[],mud=0,clouds=[]
 let pointer=null,target=null,keys=new Set()
 function tell(title,text,stays=0){
  const strong=document.createElement('strong')
  strong.textContent=title
  note.replaceChildren(strong,' '+text)
  shown=stays
 }
 const speak=times=>audio.voices?.say('lines-sebestian',...times)
 const ask=()=>tell((step?'Teď ':'Nejdřív ')+towns[step].name+'.',towns[step].clue)
 function render(){
  spots.forEach((b,i)=>{
   b.classList.toggle('seen',i<step)
   b.classList.toggle('lit',i===step&&(misses>0||since>22))
   b.querySelector('span').textContent=i<step?towns[i].name:''
  })
  cargo.forEach((c,i)=>c.classList.toggle('left',i<step))
  load.setAttribute('aria-label',`Složeno ${step} ze ${towns.length} pytlů, ${dry} ${sacks(dry)}`)
  const over=step===towns.length
  done.hidden=again.hidden=!over;how.hidden=over
 }
 function reset(){
  step=misses=wet=dry=since=time=gone=shown=blocked=0;inside=-1;soaked=stuck=false
  ;[x,y]=home;facing=-1;trail=[[x,y]];target=pointer=null;keys.clear()
  // One ford of each river is always low, and one of the two roads firm.
  high=[0,2].flatMap(()=>{const n=Math.floor(Math.random()*3);return [n===0,n===1]})
  mud=Math.floor(Math.random()*2)
  clouds=[[600,556],[230,424],[60,212]].map(([a,b],i)=>({x:a+Math.random()*120,y:b,pace:19+4*i}))
  crossings.forEach(c=>c.setAttribute('class','ford'))
  mires.forEach(m=>m.setAttribute('class','bog'))
  cargo.forEach(c=>{c.removeAttribute('class');c.removeAttribute('style')})
  wagon.classList.remove('wet');driven.setAttribute('points','')
  how.textContent=touch?'Polož prst na mapu a veď voz po cestě. Dešti se vyhni, nebo ho přečkej.':'Drž tlačítko myši a veď voz po cestě, nebo použij šipky. Dešti se vyhni, nebo ho přečkej.'
  render();ask();draw()
 }
 function deliver(){
  const kept=wet<.5
  dry+=kept
  cargo[step].classList.add(kept?'dry':'soaked')
  speak(towns[step].heard)
  audio.packSound('place')
  const at=step++
  misses=since=wet=0;soaked=false;wagon.classList.remove('wet')
  render()
  if(step===towns.length){
   target=pointer=null
   tell(towns[at].said,(dry===4?'Všechny čtyři pytle suché!':dry+' '+sacks(dry)+' ze čtyř.')+' A pak zase domů, blátem a deštěm.')
   done.focus({preventScroll:true})
  }else tell(towns[at].said,(kept?'Pytel je suchý. ':'Pytel trochu promokl. ')+'Teď '+towns[step].name+'. '+towns[step].clue)
 }
 // The river lets the wagon through at a bridge, in a town and at a low ford.
 const crossing=(a,b)=>hypot(a-bridge[0],b-bridge[1])<24||towns.some(t=>hypot(a-t.at[0],b-t.at[1])<34)||fords.some((f,i)=>!high[i]&&hypot(a-f.at[0],b-f.at[1])<24)
 function free(a,b){
  if(a<16||a>984||b<16||b>734)return false
  if(crossing(a,b))return true
  const d=nearest(banks,a,b)[0]
  return d>11||d>nearest(banks,x,y)[0]
 }
 function drive(dt){
  let dx=0,dy=0
  const key=(...names)=>names.some(n=>keys.has(n))
  if(keys.size){dx=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA');dy=key('ArrowDown','KeyS')-key('ArrowUp','KeyW')}
  else if(target){dx=target[0]-x;dy=target[1]-y;if(hypot(dx,dy)<9)dx=dy=0}
  const l=hypot(dx,dy)
  if(!l)return
  dx/=l;dy/=l
  const [off]=nearest(road,x,y),raining=rainy(),deep=hypot(x-bogs[mud][0],y-bogs[mud][1])<34
  if(deep&&!stuck){stuck=true;mires[mud].classList.add('found');tell('Bláto!','Druhou cestou by to šlo líp.',2.6)}
  const speed=70*(off<15?1:.45)*(raining?.6:1)*(deep?.28:1),go=min(speed*dt,target&&!keys.size?l:99)
  let nx=x+dx*go,ny=y+dy*go
  // The horses keep to the road as long as it leads the same way.
  if(off<30){
   const ahead=nearest(road,x+dx*20,y+dy*20)[1],pull=min(1,3.2*dt)
   nx+=(ahead[0]-(x+dx*20))*pull*.6;ny+=(ahead[1]-(y+dy*20))*pull*.6
  }
  if(!free(nx,ny)){
   if(free(nx,y))ny=y
   else if(free(x,ny))nx=x
   else{
    nx=x;ny=y
    if(blocked<=0){tell('Tudy to nejde.','Přes řeku jen brodem nebo po mostě.',2.6);audio.packSound('place')}
    blocked=1.5
   }
  }
  const moved=hypot(nx-x,ny-y)
  if(abs(nx-x)>.12)facing=nx>x?1:-1
  x=nx;y=ny;gone+=moved
  const [a,b]=trail.at(-1)
  if(hypot(a-x,b-y)>7){trail.push([x,y]);driven.setAttribute('points',trail.map(p=>p.map(v=>v.toFixed(0)).join()).join(' '))}
 }
 const rainy=()=>clouds.some(c=>hypot((x-c.x)/84,(y-c.y-34)/46)<1)
 function look(){
  fords.forEach((f,i)=>{
   const c=crossings[i].classList
   if(c.contains('low')||c.contains('flood')||hypot(f.at[0]-x,f.at[1]-y)>72)return
   c.add(high[i]?'flood':'low')
   if(high[i])tell('Voda je vysoká.','Musíme najít jiný brod.',3)
  })
  spots.forEach((b,i)=>b.classList.toggle('near',hypot(towns[i].at[0]-x,towns[i].at[1]-y)<95))
  const i=towns.findIndex(t=>hypot(t.at[0]-x,t.at[1]-y)<24)
  if(i===inside)return
  inside=i
  if(i===step)deliver()
  else if(i>step){
   misses++;speak(later);audio.packSound('place')
   const b=spots[i]
   b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')
   tell('Tam jsme jeli až potom.','Teď '+towns[step].name+'. '+towns[step].clue)
   render()
  }
 }
 function draw(){
  // On a small screen the wagon keeps a size the finger does not lose.
  const size=max(1,46/(max(200,map.clientWidth||900)/1000*100))
  wagon.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})scale(${(facing*size).toFixed(3)} ${size.toFixed(3)})`)
  body.setAttribute('transform',`translate(0 ${(-7-1.3*abs(sin(gone*.16))).toFixed(2)})`)
  wheels.forEach((w,i)=>w.setAttribute('transform',`rotate(${(gone*6%360).toFixed(1)} ${i?-14:-39} 9)`))
  rains.forEach((r,i)=>r.setAttribute('transform',`translate(${clouds[i].x.toFixed(1)} ${clouds[i].y})`))
 }
 function tick(now){
  frame=board.open?requestAnimationFrame(tick):0
  const dt=min(.05,(now-last)/1000);last=now
  if(!frame||document.hidden)return
  time+=dt
  for(const c of clouds){c.x+=c.pace*dt;if(c.x>1090)c.x=-90}
  if(step<towns.length){
   const before=since;since+=dt
   if(before<=22&&since>22)render()
   blocked-=dt
   drive(dt);look()
   if(step<towns.length){
    if(rainy()){
     wet=min(1,wet+dt/5)
     if(!soaked){soaked=true;tell('Prší!','Rychle z deště, ať pytle nepromoknou.',2.6)}
    }else if(soaked&&!clouds.some(c=>hypot((x-c.x)/110,(y-c.y-34)/70)<1))soaked=false
    wagon.classList.toggle('wet',wet>=.5)
    cargo[step].style.setProperty('--wet',Math.round(100*min(1,wet/.5))+'%')
   }
   if(shown>0&&(shown-=dt)<=0)ask()
  }
  draw()
 }
 const point=e=>{const r=map.getBoundingClientRect();target=[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*750]}
 map.onpointerdown=e=>{
  if(e.button||pointer!==null)return
  e.preventDefault();map.focus({preventScroll:true})
  pointer=e.pointerId;point(e)
  try{map.setPointerCapture(pointer)}catch{}
 }
 map.onpointermove=e=>{if(e.pointerId===pointer)point(e)}
 const release=e=>{if(!e||e.pointerId===pointer)pointer=target=null}
 map.onpointerup=map.onpointercancel=map.onlostpointercapture=release
 board.oncontextmenu=e=>e.preventDefault()
 board.onkeydown=e=>{
  e.stopPropagation()
  if(/^(Arrow|Key[WASD])/.test(e.code)&&!e.ctrlKey&&!e.metaKey){keys.add(e.code);e.preventDefault()}
 }
 board.onkeyup=e=>{keys.delete(e.code)}
 addEventListener('blur',()=>{keys.clear();release()})
 q('.leave').onclick=done.onclick=()=>board.close()
 again.onclick=()=>{reset();map.focus({preventScroll:true})}
 board.onclose=()=>{cancelAnimationFrame(frame);keys.clear();release();audio.voices?.stop();closed()}
 return {get open(){return board.open},show(){
  board.showModal();reset()
  map.focus({preventScroll:true})
  last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }}
}
