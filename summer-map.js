import {chart,places,picture,towns,ways,landmarks} from './journey-chart.js'

// The inn scene follows this recollection. The album keeps the full recording.
// Turn off at the shared junction on the road north from Mikulov.
const junction=ways[2].findIndex(([x,y])=>x===ways[3][0][0]&&y===ways[3][0][1])
const legs=[ways[0],[...ways[2].slice(0,junction),...ways[3]],ways[4],ways[6]]
// Measure the actual curves so hoofbeats keep the same pace on short segments.
const routes=legs.map(path=>{
 const distance=[0]
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i],a=path[i-1]
  distance.push(distance[i-1]+Math.hypot(x-a[0],y-a[1]))
 }
 return {path,distance,length:distance.at(-1)}
})

// The two rows of the supplied sheet are 588 source pixels apart.
// Keep the bottom of the wheels at y=296 in every 640 x 320 window.
function stride(sheet,n){
 const x=18+670*(n%4),y=n<4?300:888
 sheet.style.transform='translate('+(-100*x/2688)+'%,'+(-100*y/1512)+'%)'
}

// Axles in the 640 x 320 sprite window. Cut out the fixed spokes, keeping
// the load, shafts and the two horses on their original eight-frame cycle.
const wheels=[[92,235,61],[256,245,51]]
const cutouts=wheels.map(([x,y,r])=>
 `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`).join('')
const runningGear=`<svg viewBox="0 0 640 320" aria-hidden="true">
 <defs><clipPath id="wagonBody" clipPathUnits="objectBoundingBox">
  <path clip-rule="evenodd" transform="scale(.0015625 .003125)" d="M0 0H640V320H0Z${cutouts}"/>
 </clipPath></defs>
 <g fill="#b87538" stroke="#29180e" stroke-width="4">
  <path d="M35 213H292V226H35Z" fill="#573721"/>
  ${wheels.map(([x,y,r],i)=>`<g transform="translate(${x} ${y})">
   <g class="spokes">
    ${[0,45,90,135].map(angle=>`<rect transform="rotate(${angle})" x="-5" y="${5-r}" width="10" height="${2*r-10}"/>`).join('')}
    <circle r="${r-7}" fill="none" stroke-width="16"/>
    <circle r="${r-7}" fill="none" stroke="#db9b51" stroke-width="10"/>
    <path d="M0 ${-r+2}v10" stroke-width="3"/>
   </g>
   ${i?'<path d="M0 -12L51 -33L54 -23L0 0Z"/>':''}
   <circle r="14"/><circle r="6" fill="#59351d"/>
  </g>`).join('')}
 </g>
</svg>`

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
// Šebestián's lines in chapter-two-map.mp3: start, end and decibels.
const said={planks:[0,3.15,-1.5],moving:[3.2,6,-.5],healthy:[6.08,8.05,5.5],cracked:[8.25,9.9,10],splint:[10.05,13.5,-.7]}

export function carterMap(audio,closed){
 const board=document.createElement('dialog')
 board.id='carterMap'
 board.setAttribute('aria-labelledby','carterTitle')
 board.innerHTML=`<header><h2 id="carterTitle"></h2><output></output><button class="leave" aria-label="Přeskočit hru">×</button></header>
 <p role="status"></p><div class="sheet"></div><footer></footer>`
 document.body.append(board)
 const q=s=>board.querySelector(s),stage=q('.sheet'),note=q('p'),footer=q('footer')
 const voices=audio.voices,fx=voices?.effects
 let step,frame,timer,music,rain,session=0,level=1,prepared=false
 const playing=new Map()
 function score(value){
  level=value
  music?.gain(value)
 }
 function play(name,attack){
  playing.get(name)?.(.08)
  const stop=fx?.start(name,attack)
  if(stop)playing.set(name,stop)
  return stop
 }
 function prepare(){
  if(prepared)return fx?.prepareRoad()
  prepared=true
  for(const id of [...Object.keys(places),'team','mud','wheel']){
   const image=new Image()
   image.fetchPriority='low';image.src=picture(id)
  }
  return fx?.prepareRoad()
 }
 function screen(title,text,html){
  q('h2').textContent=title
  q('output').textContent=step+' / 4'
  note.textContent=text
  stage.innerHTML=html
  footer.replaceChildren()
 }
 function action(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn
  footer.append(b)
  return b
 }
 function focus(el){el.focus({preventScroll:true})}
 function map(){
  score(1)
  const target=towns[step]
  const points=legs.slice(0,step).flat()
  const here=step?towns[step-1].name:places.blazovice.name
  screen('Formanská cesta',target?.clue??'Z Blažovic až do Kolína. A kde jsme s koňmi nocovali?',
   `<div class="chart" tabindex="-1" aria-label="Mapa Čech a Moravy">${chart}<svg viewBox="0 0 1000 750" aria-hidden="true"><polyline class="driven" points="${points.join(' ')}"/></svg>${landmarks}
   <div class="cartouche"><small>Podzim 1813</small><strong>${here}</strong></div>
   <span class="cart" hidden><span class="team"><img src="${picture('team')}" alt=""></span>${runningGear}</span></div>`)
  const panel=q('.chart'),cart=q('.cart'),trail=q('.driven')
  const stops=[...panel.querySelectorAll('button')]
  for(const b of stops){
   const id=b.dataset.id
   b.classList.toggle('visited',id==='blazovice'||towns.slice(0,step).some(t=>t.id===id))
   b.disabled=!target
   b.onclick=()=>{
    if(id!==target.id){
     note.textContent=places[id].name+'? '+target.clue
     b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')
     voices?.say('lines-sebestian',39.5,42.18)
     return
    }
    voices?.stop()
    b.classList.remove('hint')
    panel.inert=true
    footer.textContent=here+' → '+target.name
    note.textContent='S obilím pro vojsko · podzim 1813'
    if(reduced.matches){step++;arrival(target);return}
    const {path,distance,length}=routes[step],sheet=cart.querySelector('img')
    const spokes=cart.querySelectorAll('.spokes')
    cart.hidden=false
    const pixelsPerUnit=panel.getBoundingClientRect().width/1000
    const spriteScale=cart.getBoundingClientRect().width/640
    const degrees=wheels.map(([,,r])=>pixelsPerUnit*180/(Math.PI*r*spriteScale))
    const speed=64,ramp=.38,duration=length/speed+ramp
    const road=play('wagon-road',ramp),start=performance.now()
    let i=0,last=-1,facing=path[1][0]>path[0][0]?1:-1
    function travel(now){
     const t=Math.max(0,Math.min(duration,(now-start)/1000))
     // Constant cruising speed with matching acceleration and braking.
     const left=duration-t
     const gone=t<ramp?speed*t*t/(2*ramp):left<ramp?length-speed*left*left/(2*ramp):speed*(t-ramp/2)
     while(i<path.length-2&&distance[i+1]<=gone)i++
     const a=path[i],c=path[i+1],fraction=(gone-distance[i])/(distance[i+1]-distance[i])
     const pt=a.map((v,j)=>v+(c[j]-v)*fraction)
     const dx=c[0]-a[0]
     if(Math.abs(dx)>.12*Math.abs(c[1]-a[1]))facing=Math.sign(dx)
     const pose=Math.floor(gone/7)%8
     if(pose!==last){stride(sheet,pose);last=pose}
     cart.style.transform='translate('+pt[0]/10+'cqw,'+pt[1]/10+'cqw) scaleX('+facing+')'
     // Mirroring the whole cart also reverses the wheels.
     spokes.forEach((g,j)=>g.setAttribute('transform','rotate('+gone*degrees[j]+')'))
     trail.setAttribute('points',points.concat(path.slice(0,i+1),[pt]).join(' '))
     if(t<duration)frame=requestAnimationFrame(travel)
     else{
      road?.(ramp);play('wagon-stop')?.gain(.5)
      step++;arrival(target)
     }
    }
    travel(start)
   }
  }
  if(!target){focus(action('K zájezdní hospodě',()=>board.close()));return}
  footer.append('Vyber město podle nápovědy.')
  action('Poradit',()=>{
   const right=q('.'+target.id)
   right.classList.add('hint');focus(right)
   note.textContent=target.name+' · '+target.clue
  })
  focus(panel)
 }
 function arrival(t){
  score(.36)
  screen(t.name,t.said,`<div class="vista"><img src="${picture(t.id)}" alt="${t.name}"></div>`)
  voices?.say('lines-sebestian',...t.heard)
  const next=[null,map,mud,wheel,map][step]
  focus(action(['','Dál na cestu','Vůz zapadl do bláta','Prohlédnout kolo','Prohlédnout cestu'][step],()=>{
   playing.get('wagon-stop')?.(.25)
   voices?.stop();next()
  }))
 }
 function scene(id){
  return `<div class="vista"><div class="detail ${id}"><img src="${picture(id)}" alt=""></div></div>`
 }
 function mud(){
  score(.45)
  rain=play('autumn-rain',.6)
  play('wagon-mud')
  screen('V podzimním blátě','Klikni na + před každým kolem. Položíš tam prkno, aby vůz vyjel.',scene('mud'))
  const ground=q('.mud')
  footer.innerHTML='<span class="planks" aria-hidden="true"><i></i><i></i></span><span>Podloženo 0 ze 2 kol</span>'
  let count=0
  for(const [x,y,good,label] of [[10,71,false,'Za zadní kolo'],[19,70,true,'Před zadní kolo'],[30,76,false,'Za přední kolo'],[40,76,true,'Před přední kolo']]){
   const b=document.createElement('button')
   b.style.cssText='left:'+x+'%;top:'+y+'%'
   b.textContent='+'
   b.setAttribute('aria-label','Položit prkno: '+label)
   b.onclick=()=>{
    if(!good){
     note.textContent='Koně táhnou doprava. Zkus + vpravo od kola.'
     b.nextElementSibling.classList.add('hint')
     focus(b.nextElementSibling)
     return
    }
    play('wagon-board')
    b.previousElementSibling.hidden=true
    b.disabled=true;b.textContent='';b.setAttribute('aria-label','Prkno položeno')
    q('.planks i:not(.used)').classList.add('used')
    if(++count===1){
     note.textContent='První prkno drží. Klikni na + před druhým kolem.'
     footer.lastElementChild.textContent='Podloženo 1 ze 2 kol'
     focus(ground.querySelector('button:nth-of-type(even):enabled'))
     return
    }
    clearTimeout(timer)
    footer.replaceChildren()
    note.textContent='Obě prkna drží. Teď mohou koně zabrat.'
    voices?.say('map',...said.planks)
    focus(action('Pobídnout koně',()=>{
     footer.replaceChildren();play('wagon-free')
     note.textContent='Už jedeme! Kola se zachytila o prkna.'
     voices?.say('map',...said.moving)
     rain?.(2)
     timer=setTimeout(map,4300)
    }))
   }
   ground.append(b)
  }
  timer=setTimeout(()=>play('horse-snort'),4800)
 }
 function wheel(){
  playing.get('wagon-free')?.(.2)
  score(.04)
  screen('Prasklý paprsek','Poklepej na paprsky kola. Který zní dutě a krátce?',scene('wheel'))
  const rim=q('.wheel')
  let selected,knock,praised=false
  // The wood sounds first, he speaks after it. Healthy spokes get his words
  // only once, so the other taps can be compared.
  const after=(line,wait)=>{clearTimeout(timer);voices?.stop();if(line)timer=setTimeout(()=>voices?.say('map',...line),wait)}
  for(let hour=1;hour<=12;hour++){
   const angle=hour*Math.PI/6,b=document.createElement('button')
   b.setAttribute('aria-label','Paprsek na '+hour+'. hodině')
   b.style.cssText=`left:${50+12.6*Math.sin(angle)}%;top:${50.2-22.4*Math.cos(angle)}%;--angle:${hour*30}deg`
   b.onclick=()=>{
    selected?.classList.remove('struck')
    selected=b;b.classList.add('struck')
    knock?.(.02)
    const cracked=hour===10
    knock=play(cracked?'wood-cracked':'wood-healthy',.001)
    note.textContent=cracked?'Tuk. Tady zvuk hned zanikl.':'Ťuk! Dřevo pěkně zazvonilo.'
    after(cracked?said.cracked:praised?null:said.healthy,650);praised||=!cracked
    footer.replaceChildren()
    const repair=action('Zpevnit provazem',()=>{
     if(!cracked){note.textContent='Tenhle je pevný. Hledej tlumený zvuk.';focus(b);return}
     rim.inert=true;b.classList.add('bound')
     play('rope-tighten');after(said.splint,700)
     note.textContent='Dlaha drží. S takhle spraveným kolem už dojedeme.'
     footer.replaceChildren()
     focus(action('Dál na cestu',()=>{after();playing.get('rope-tighten')?.(.2);map()}))
    })
    if(cracked)focus(repair)
   }
   rim.append(b)
  }
  footer.textContent='Zdravé dřevo zazvoní.'
  focus(q('.wheel button'))
 }
 q('.leave').onclick=()=>board.close()
 board.onclose=()=>{
  session++;cancelAnimationFrame(frame);clearTimeout(timer)
  for(const stop of playing.values())stop(.3)
  playing.clear();music=rain=null
  stage.replaceChildren();voices?.stop();closed()
 }
 return {hush:true,get open(){return board.open},prepare,show(){
  const token=++session
  step=0;board.showModal();map()
  Promise.resolve(prepare()).then(()=>{
   if(board.open&&session===token){
    music=play('journey',.7)
    if(level!==1)score(level)
   }
  })
 }}
}
