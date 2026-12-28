// The old map of the carter's road again. In the winter of 1848 the player leads
// Šebestián with his case to Prague, then the snow melts and he wanders from
// village to village to Brno. In the epilogue he goes on to Vyškov. Every small
// cross is a village where he stopped to sing.
import {chart,places,landmarks,ways,smooth} from './journey-chart.js'
import {me} from './summer-scenes.js'

const {hypot,min,max,abs,sin,exp}=Math,clamp=(v,a,b)=>max(a,min(b,v))
const towns={
 ...places,
 brno:{...places.brno,said:'Brno. Velké město. Tady se jednou zastavím na dýl.'},
 jihlava:{...places.jihlava,said:'Jihlava. Zase zima, jako tenkrát.'},
 caslav:{...places.caslav,said:'Tady jsem kdysi vozil obilí vojákům.'},
 kolin:{...places.kolin,said:'Kolín. Dál už to neznám.'},
 praha:{...places.praha,said:'A tohle je Praha. Tady vám je tolik věží!'}
}
// Where each town is in the recording lines-map.
const spoken={brno:[0,5.25],jihlava:[5.5,9],caslav:[9.02,11.95],kolin:[12.2,15],praha:[15.2,19.72]}
const stops=['brno','jihlava','caslav','kolin','praha']
const last=smooth([[268,112],[226,142],[164,154],[100,140]]),onward=smooth([[684,478],[716,452],[764,444],[812,424]])
// A line with its length at every point.
function line(points){
 const p=points.filter((q,i)=>!i||hypot(q[0]-points[i-1][0],q[1]-points[i-1][1])>.05),l=[0]
 for(let i=1;i<p.length;i++)l.push(l[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const at=s=>{
  let i=l.findIndex(v=>v>=s);i=i<0?p.length-1:max(1,i)
  const f=clamp((s-l[i-1])/(l[i]-l[i-1]),0,1),[a,b]=[p[i-1],p[i]]
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/(l[i]-l[i-1]),(b[1]-a[1])/(l[i]-l[i-1])]
 }
 // The place on the line closest to a point, and how far it is from there.
 const near=(x,y,from=0,to=1e9)=>p.reduce((best,q,i)=>{const d=hypot(q[0]-x,q[1]-y);return l[i]>=from&&l[i]<=to&&d<best[1]?[l[i],d]:best},[0,1e9])
 return {at,near,length:l.at(-1)}
}
const winter=line([...ways[1],...ways[4],...ways[6],...last]),marks=stops.map(id=>winter.near(...towns[id].at)[0])
const wander=line(smooth([[100,140],[196,214],[268,262],[352,268],[318,392],[424,470],[520,412],[596,520],[546,596],[668,612],[764,588],[826,500],[772,390],[668,396],[684,478]]))
const away=line(onward)
// Villages with a cross, in the order he came to them, and those of the epilogue.
const villages=[[172,196],[214,236],[292,254],[250,298],[338,250],[372,292],[296,352],[338,410],[394,452],[446,494],[486,440],[532,398],[470,372],[566,444],[604,494],[640,540],[578,560],[520,606],[600,622],[648,646],[706,600],[736,632],[792,606],[772,552],[832,548],[846,480],[806,470],[758,416],[790,366],[716,380],[652,372],[614,350],[640,428],[712,524]]
const later=[[726,430],[748,468],[776,418],[790,452],[838,402],[836,440],[700,430],[866,376],[812,390]]
const crosses=list=>list.map(([x,y])=>`<g class="village" transform="translate(${x} ${y})"><g><path d="M0 7V-13M-6-7H6"/></g></g>`).join('')
// Šebestián with the case on his back, his feet at the origin, walking right.
const figure=`<ellipse cx="0" cy="1" rx="19" ry="4.5" class="shade"/>
 <g class="stick"><path d="M17-33L22 0"/></g>
 <g class="leg"><path d="M0-22L0-3L6-1"/></g><g class="leg"><path d="M0-22L0-3L6-1"/></g>
 <g class="man"><path d="M-9-47H-26V-19H-9Z" class="case"/><path d="M-22-43H-13V-23H-22Z" class="panel"/>
 <path d="M-9-48Q0-54 8-47L11-18Q1-13-10-18Z" class="shirt"/><path d="M-6-49Q3-40-3-19" class="strap"/><path d="M3-43L17-33" class="sleeve"/>
 <circle cx="3" cy="-57" r="8" class="face"/><path d="M-3-58Q-2-45 5-43Q12-46 11-56Q6-53 2-57Z" class="beard"/><path d="M-9-61Q3-66 15-61L11-64Q10-75 3-75Q-4-75-5-64Z" class="hat"/></g>`
// Snow lies in overlapping drifts, which melt from Prague towards Brno.
const drifts=Array.from({length:42},(_,i)=>{const x=(i%7)*160+20+44*sin(i*2.7),y=Math.floor(i/7)*140+22+30*sin(i*4.1);return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="150" ry="118" style="transition-delay:${(hypot(x-100,y-140)/330).toFixed(2)}s"/>`}).join('')
const flakes=Array.from({length:46},(_,i)=>`<i style="left:${(i*37.7)%104-2}%;--s:${(3+(i*7)%5).toFixed(0)}px;animation-duration:${(6+(i*13)%7).toFixed(1)}s;animation-delay:-${((i*29)%130)/10}s"></i>`).join('')

export function journeyMap(audio,touch){
 const ui=document.createElement('section')
 ui.id='journeyMap';ui.hidden=true;ui.setAttribute('aria-label','Mapa cesty')
 ui.innerHTML=`<div class="chart">${chart}<svg class="snow" viewBox="0 0 1000 750" aria-hidden="true"><defs><radialGradient id="drift"><stop offset=".35" stop-color="#f4f8ff"/><stop offset="1" stop-color="#eaf1ff" stop-opacity="0"/></radialGradient></defs>${drifts}</svg>
 <svg class="roads extra" viewBox="0 0 1000 750" aria-hidden="true">${[last,onward].map(w=>`<path d="M${w.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}"/>`).join('')}</svg>
 <svg class="crosses" viewBox="0 0 1000 750" aria-hidden="true">${crosses(villages)}${crosses(later)}</svg>
 ${landmarks}
 <div class="cartouche"><small></small><strong></strong></div>
 <svg class="live" viewBox="0 0 1000 750" aria-hidden="true"><polyline class="driven"/><g class="walker"><g>${figure}</g></g></svg></div><div class="flakes" aria-hidden="true">${flakes}</div><p role="status"></p>`
 // Below the subtitles, the curtain and the album.
 document.querySelector('#film').before(ui)
 const q=s=>ui.querySelector(s),map=q('.chart'),note=q('p'),walker=q('.walker'),driven=q('.driven'),legs=[...ui.querySelectorAll('.leg')],man=q('.man'),stick=q('.stick')
 const spots=Object.fromEntries(Object.keys(towns).map(id=>[id,q('.'+id)])),shrines=[...ui.querySelectorAll('.village')]
 let mode='',way=winter,s=0,speed=0,facing=-1,gone=0,step=0,wait=0,idle=0,time=0,said=null,saying=0,shown=true,pointer=null,target=null,trail=[],music=null,refused=0
 const keys=new Set()
 const see=(id,on=true)=>spots[id].classList.toggle('visited',on)
 let destination=null
 const hint=text=>{if(note.textContent!==text)note.textContent=text}
 const ask=()=>hint(step?'Kudy dál do Prahy?':touch?'Ťukni na Brno nebo veď Šebestiána prstem.':'Vyber Brno nebo veď Šebestiána myší či šipkami.')
 for(const [id,spot] of Object.entries(spots)){
  spot.onclick=()=>{
   if(mode!=='cesta'||step>=stops.length||destination)return
   if(id!==stops[step]){
    hint('Další zastávka je '+towns[stops[step]].name+'.')
    spots[stops[step]].classList.add('lit')
    return
   }
   destination=id
   hint('Na cestě · '+towns[id].name)
  }
 }
 function start(kind){
  destination=null;pressed=null
  for(const spot of Object.values(spots))spot.disabled=kind!=='cesta'
  const spring=kind==='jaro',end=kind==='vyskov'
  q('.cartouche small').textContent=spring||end?'Srpen 1850':'Zima 1848'
  q('.cartouche strong').textContent=spring?'Do Brna':end?'Do Vyškova':'Do Prahy'
  mode=kind;time=wait=idle=speed=0;said=null;trail=[];target=pointer=null;keys.clear();refused=0
  if(kind==='zima'){
   way=winter;s=step=0;facing=-1
   for(const id in towns)see(id,id==='blazovice')
   shrines.forEach(o=>o.classList.remove('on'))
  }
  if(kind==='cesta')ask()
  if(kind==='jaro'){way=wander;s=0;facing=1;shrines.forEach(o=>o.classList.remove('on'));for(const id of stops)see(id)}
  if(kind==='vyskov'){way=away;s=0;facing=1;for(const id in towns)see(id,id!=='mikulov'&&id!=='vyskov');shrines.forEach((o,i)=>o.classList.toggle('on',i<villages.length))}
  ui.dataset.mode=kind
  ui.classList.toggle('winter',kind==='zima'||kind==='cesta')
  ui.classList.toggle('melting',kind==='jaro')
  map.querySelectorAll('.lit').forEach(o=>o.classList.remove('lit'))
  note.hidden=kind!=='cesta'
  ui.hidden=!shown;document.body.classList.add('mapping')
  if(!music)audio.outdoors(0)
  place()
 }
 function hide(){mode='';ui.hidden=true;document.body.classList.remove('mapping');music?.stop(.8);music=null;audio.outdoors(1)}
 const tangle=()=>[way.at(s),way.at(min(way.length,s+4))]
 // Leads him along the road to the place nearest to the finger.
 function lead(dt){
  if((wait-=dt)>0){speed=0;return}
  idle+=dt;refused-=dt
  const [x,y,tx,ty]=way.at(s),from=step?marks[step-1]:0;let go=0
  if(destination)go=1
  else if(keys.size){
   const k=(...n)=>+n.some(c=>keys.has(c)),dx=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),dy=k('ArrowDown','KeyS')-k('ArrowUp','KeyW')
   const dot=(dx*tx+dy*ty)/(hypot(dx,dy)||1);go=abs(dot)>.2?Math.sign(dot):0
  }else if(target){
   const [to,off]=way.near(target[0],target[1],max(from,s-170),s+230)
   if(off<120&&abs(to-s)>6)go=Math.sign(to-s)
   else if(off>=120&&refused<=0){refused=3;hint('Tudy do Prahy cesta nevede.')}
  }
  speed+=(go*64-speed)*(1-exp(-dt*7))
  const before=s;s=clamp(s+speed*dt,from,marks[step]??way.length)
  if(abs(s-before)>.01){idle=min(idle,5);gone+=abs(s-before)}
  if(go&&refused<0&&note.textContent.startsWith('Tudy'))ask()
  if(idle>8&&!destination){spots[stops[step]].classList.add('lit');if(refused<=0)hint(step?'Další město svítí.':'Nejdřív do Brna. Město svítí.')}
  if(s>=marks[step]-.5){
   const id=stops[step++],{said:text}=towns[id]
   destination=null;s=marks[step-1];spots[id].classList.remove('lit');see(id);audio.packSound('place')
   // He looks around for a moment, the last town ends the way.
   said=[0,me,text,['lines-map',...spoken[id]]];saying=audio.voices?.length(said[3],0,.15)||1.4+text.split(' ').length/2.4;wait=step===stops.length?1e9:1.2;time=0;idle=0;speed=0
   if(step<stops.length)ask();else hint('')
  }
 }
 function place(){
  const [x,y,tx]=way.at(s),w=map.clientWidth||1000,k=max(1,540/w)
  if(abs(tx)>.15&&(mode!=='cesta'||abs(speed)>4))facing=tx*(speed<-4?-1:1)>0?1:-1
  const moving=mode==='cesta'?min(1,abs(speed)/30):walking?1:0,swing=26*sin(gone*.19)*moving
  walker.setAttribute('transform',`translate(${x.toFixed(1)} ${(y+3).toFixed(1)})scale(${(facing*k).toFixed(2)} ${k.toFixed(2)})`)
  legs.forEach((l,i)=>l.setAttribute('transform',`rotate(${(i?-swing:swing).toFixed(1)} 0 -22)`))
  man.setAttribute('transform',`translate(0 ${(-1.4*abs(sin(gone*.19))*moving).toFixed(2)})rotate(${ui.classList.contains('winter')?5:1})`)
  stick.setAttribute('transform',`rotate(${(-.45*swing).toFixed(1)} 17 -33)`)
  const [a,b]=trail.at(-1)??[1e9,0]
  if(hypot(a-x,b-y)>7){trail.push([x,y]);driven.setAttribute('points',trail.map(p=>p.map(v=>v.toFixed(0)).join()).join(' '))}

 }
 let walking=false
 // Walks the whole way by itself between two moments.
 function stroll(from,to){
  const f=clamp((time-from)/(to-from),0,1),next=way.length*(f*f*(3-2*f)*.35+f*.65)
  walking=f>0&&f<1;gone+=abs(next-s);s=next
 }
 const point=e=>{const r=map.getBoundingClientRect();target=[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*750]}
 let pressed=null
 ui.onpointerdown=e=>{
  if(mode!=='cesta'||e.button||pointer!==null)return
  pointer=e.pointerId
  // Starting on a landmark can be either a tap or a drag along the road.
  if(e.target.closest('.stop')){pressed=e;return}
  destination=null;e.preventDefault();point(e)
  ui.setPointerCapture(pointer)
 }
 ui.onpointermove=e=>{
  if(e.pointerId!==pointer)return
  if(pressed){
   if(hypot(e.clientX-pressed.clientX,e.clientY-pressed.clientY)<7)return
   pressed=destination=null
   ui.setPointerCapture(pointer)
  }
  point(e)
 }
 const release=e=>{if(!e||e.pointerId===pointer)pointer=target=pressed=null}
 ui.onpointerup=ui.onpointercancel=release
 ui.onlostpointercapture=e=>{if(e.target===ui)release(e)}
 ui.oncontextmenu=e=>e.preventDefault()
 addEventListener('keydown',e=>{if(mode==='cesta'&&!ui.hidden&&/^(Arrow|Key[WASD]$)/.test(e.code)&&!e.ctrlKey&&!e.metaKey){destination=null;keys.add(e.code);e.preventDefault()}})
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();release()})
 return {
  start,hide,
  visible(on){shown=on;ui.hidden=!on||!mode;if(!on){keys.clear();release()}},
  get on(){return !!mode},
  // What he says in a town, and whether he has said it in the last one.
  cue(){return said&&time<saying?said:undefined},
  get done(){return step===stops.length&&time>saying+.5},
  update(dt){
   if(!mode)return
   time+=dt;walking=false
   music??=audio.music(0,.22)
   if(music&&music.time&&music.time()>19.2)music=(music.stop(.6),null)
   if(mode==='cesta')lead(dt)
   else if(mode==='jaro'){
    stroll(1.2,12.6)
    const [x,y]=way.at(s);villages.forEach(([a,b],i)=>{if(hypot(a-x,b-y)<52)shrines[i].classList.add('on')})
    if(time>12)for(const o of shrines.slice(0,villages.length))o.classList.add('on')
   }else if(mode==='vyskov'){
    // The narrator names the town at 7.5 s.
    stroll(1.2,7.4)
    later.forEach((_,i)=>{if(time>2.4+.6*i)shrines[villages.length+i].classList.add('on')})
    if(time>7.4)see('vyskov')
   }
   place()
  }
 }
}
