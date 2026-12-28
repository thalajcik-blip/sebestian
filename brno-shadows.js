// "Stíny na zdi": the good Samaritan told with hands in front of the lamp. The
// player leads each shadow along the wall. Two of them cannot be stopped, the
// last one stays with the man on the ground when the player offers help.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {vincek} from './brno-prisoners.js'
import {wall} from './brno-jail.js'

const {PI,sin,abs,min,max}=Math,{clamp,smoothstep}=T.MathUtils
export const stage=[-1.15,1.42]
const half=1.12,ground=stage[1]-.42,size=.86
// Silhouettes in a square of 100, feet at 96. A figure walks to the right.
const head=(c,x,y,r=6.2)=>{c.beginPath();c.ellipse(x,y,r,r*1.12,0,0,2*PI);c.fill()}
const blob=(c,...p)=>{c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++){const q=p[i];q.length===2?c.lineTo(...q):c.quadraticCurveTo(...q)}c.closePath();c.fill()}
const line=(c,w,...p)=>{c.lineWidth=w;c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.stroke()}
const legs=(c,x,y,o)=>{line(c,7,[x-1,y],[x-2-o,y+15],[x-6-o*1.4,94],[x-1-o*1.4,95]);line(c,7,[x+1,y],[x+5+o,y+14],[x+5+o*1.2,94],[x+11+o*1.2,95])}
const drawings={
 // A traveller with a bundle and a stick.
 pocestny(c,o){head(c,52,20);blob(c,[43,15],[52,6,63,15],[66,17],[42,18]);blob(c,[44,28],[53,24,60,30],[62,60],[42,62]);legs(c,51,58,o);line(c,5,[56,33],[66,47],[72,45]);line(c,2.6,[73,28],[69,95]);blob(c,[44,30],[30,27,30,40],[31,51,43,49])},
 // Long robes: the priest with a tall cap, the Levite with a scroll.
 knez(c,o){head(c,53,21);blob(c,[45,17],[46,6],[53,2],[60,6],[61,17]);blob(c,[58,24],[62,36],[54,36]);blob(c,[44,28],[53,24,61,30],[66+o,95],[36-o,95],[40,60,44,28]);line(c,6,[57,34],[66,50],[60,54])},
 levita(c,o){head(c,52,20);blob(c,[44,20],[42,8,54,10],[62,12,61,18],[52,16,46,34],[40,34]);blob(c,[43,29],[52,24,60,30],[63+o,95],[38-o,95],[41,60,43,29]);line(c,5.5,[55,34],[64,46],[72,42]);blob(c,[68,34],[73,33],[76,49],[71,50])},
 // The Samaritan leads a donkey. Its ears come from somebody else's hands.
 samaritan(c,o){head(c,74,22);blob(c,[66,22],[64,10,76,12],[84,14,82,20],[74,18,68,36],[62,36]);blob(c,[66,30],[74,26,81,32],[83,64],[63,64]);legs(c,73,60,o);line(c,5,[72,36],[62,46],[56,42])},
 osel(c,o){blob(c,[8,50],[20,42,38,48],[46,38],[52,34],[60,42],[59,47],[50,48],[44,60],[42,68,24,68],[12,68,8,50]);for(const [x,s] of [[13,1],[19,-1],[36,-1],[41,1]])line(c,4.6,[x,60],[x+s*o*.8,78],[x+s*o*1.4,95]);line(c,2.4,[9,52],[4,64],[5,72])},
 usi(c){for(const [a,b] of [[-3,-7],[4,-2]]){blob(c,[47+a,38],[42+b,22,47+b,14],[53+b,22,51+a,37])}},
 raneny(c){head(c,22,85,6);blob(c,[27,83],[44,74,62,84],[88,89],[90,95],[26,96]);line(c,5,[40,86],[34,95],[26,95]);line(c,6,[64,88],[74,78],[84,94])},
 // The Samaritan on his knees beside the wounded man.
 sklonen(c){head(c,68,46);blob(c,[60,46],[60,35,71,37],[78,39,76,45],[68,43,62,58],[56,58]);blob(c,[58,53],[68,48,78,58],[86,84],[88,95],[60,95],[62,82]);line(c,5.5,[62,60],[50,72],[42,82])}
}
function silhouette(paint,o=0){
 const c=document.createElement('canvas');c.width=c.height=256
 const g=c.getContext('2d');g.scale(2.56,2.56);g.lineCap=g.lineJoin='round'
 // Shadows of hands have soft edges.
 g.shadowBlur=7;g.shadowColor='#000';g.fillStyle=g.strokeStyle='#000';paint(g,o)
 return new T.CanvasTexture(c)
}
// Every sentence with its recording [file, from, to, decibels].
const story=[
 {id:'pocestny',begin:['Jeden člověk šel z Jeruzaléma do Jericha.',['gospel-story',0,3,4.5]],tell:['Přepadli ho lupiči, všechno mu vzali a nechali ho ležet.',['gospel-story',3.25,7.22,1.8]],call:[vincek,'Co mu je?',['gospel-story',7.3,8.17,4]],how:'Veď pocestného po stěně.'},
 {id:'knez',begin:['Šel kolem kněz.',['gospel-story',8.2,9.6,2]],tell:['Viděl ho a šel dál.',['gospel-story',11.3,13.3,9]],call:[vincek,'Hej! Zastav!',['gospel-story',9.62,11.2,0.7]],how:'Veď kněze.'},
 {id:'levita',begin:['Šel kolem levita, sluha z chrámu.',['gospel-story',13.5,16.12,1]],tell:['Viděl ho a šel dál.',['gospel-story',16.25,18.3,10.5]],how:'Veď levitu.'},
 {id:'samaritan',begin:['A pak šel kolem cizinec, Samaritán, kterého tam nikdo neměl rád.',['gospel-story',18.45,24.1,4.4]],how:'Doveď Samaritána ke zraněnému.'}
]
const lasts=text=>1+text.split(' ').length/2.5

export function shadows({root,audio,touch}){
 const ui=document.createElement('section')
 ui.id='shade';ui.hidden=true;ui.setAttribute('aria-label','Stíny na zdi')
 ui.innerHTML=`<div class="steering"><div><p role="status"></p></div><button aria-label="Vést stín dál">${touch?'':'<kbd>→</kbd>'}<span>Vést stín</span></button></div>`
 document.body.append(ui)
 const status=ui.querySelector('p'),button=ui.querySelector('button')
 const group=new T.Group();group.visible=false;group.position.z=wall+.02;root.add(group)
 const sheet=(map,color,order)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false,opacity:.82}));m.renderOrder=order;group.add(m);return m}
 // The round light on the wall.
 const disc=document.createElement('canvas');disc.width=disc.height=256
 {const c=disc.getContext('2d'),g=c.createRadialGradient(128,128,20,128,128,127);g.addColorStop(0,'#ffcf8e');g.addColorStop(.62,'#f0a75a');g.addColorStop(.8,'#8a5423');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,256,256)}
 const glow=new T.Mesh(new T.PlaneGeometry(3.5,2.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(disc),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42}))
 glow.position.set(stage[0],stage[1],0);glow.renderOrder=2;group.add(glow)
 // A cut-paper horizon, kept below the hands and feathered into the light.
 const hills=silhouette(c=>{
  c.shadowBlur=3
  blob(c,[3,84],[22,76,39,83],[71,82,97,77],[86,85],[61,86,52,84],[34,82,16,87])
  for(const [x,side] of [[17,1],[84,-1]]){
   c.save();c.translate(x,82);c.scale(side,.95)
   line(c,1.3,[0,0],[-2,-8],[0,-17],[-2,-26])
   line(c,.8,[-1,-12],[4,-17],[6,-23])
   line(c,.8,[-1,-10],[-5,-14],[-7,-20])
   for(const [u,v] of [[-7,-20],[-2,-26],[6,-23],[-4,-15],[3,-19]]){
    for(let i=0;i<5;i++){
     c.save();c.translate(u,v);c.rotate(i*.76-1.6);c.beginPath();c.ellipse(0,-2,.75,3,0,0,2*PI);c.fill();c.restore()
    }
   }
   c.restore()
  }
 })
 const horizon=sheet(hills,0x231509,3);horizon.scale.set(3.15,1.38,1);horizon.position.set(stage[0],ground+.45,.001);horizon.material.opacity=.52
 const maps={}
 for(const [id,paint] of Object.entries(drawings)){
  const frames=['raneny','sklonen','usi'].includes(id)?1:8
  maps[id]=Array.from({length:frames},(_,i)=>silhouette(paint,5*sin(i*PI/4)))
 }
 const figure=sheet(maps.pocestny[0],0x000000,4),donkey=sheet(maps.osel[0],0,4),ears=sheet(maps.usi[0],0,4),lying=sheet(maps.raneny[0],0,3)
 for(const m of [figure,donkey,ears,lying])m.scale.setScalar(size)
 lying.position.set(stage[0],ground+size*.46,.002)
 let act=0,x=-half,goal=-half,phase='',t=0,pushing=false,drag=null,shown=true,gone=0,cue=null,clock=0,still=0,queue=[],earsUp=0,nudged=false
 const set=(p,at=0)=>{phase=p;t=at}
 const speak=(who,text,voice)=>{queue.push([who,text,audio.voices?.length(voice,lasts(text),.15)??lasts(text),voice])}
 function enter(i){
  let1();drag=null;button.querySelector('span').textContent='Vést stín'
  act=i;x=goal=-half+.27;gone=0;still=0;set(i===3?'usi':'cesta');nudged=false
  speak(me,...story[i].begin);status.textContent=i===3?'Osla Šebestián sám neudělá…':story[i].how+' Drž tlačítko nebo táhni doprava.'
  if(i===3)api.onears()
 }
 function help(){
  if(phase!=='pomoc')return false
  set('stoji');ui.hidden=true;return true
 }
 button.onclick=e=>{if(!e.detail)help()}
 ui.onpointerdown=e=>{if(e.target.closest('button')||phase!=='cesta')return;drag={id:e.pointerId,x:e.clientX,from:goal};ui.setPointerCapture(e.pointerId)}
 ui.onpointermove=e=>{if(drag?.id===e.pointerId)goal=max(goal,min(half,max(drag.from,x-.05)+(e.clientX-drag.x)/innerWidth*3.4))}
 ui.onpointerup=ui.onpointercancel=()=>{drag=null;goal=x}
 button.onpointerdown=e=>{e.preventDefault();if(help()||phase!=='cesta')return;pushing=true;button.classList.add('held');button.setPointerCapture?.(e.pointerId)}
 const let1=()=>{if(!pushing)return;pushing=false;goal=x;button.classList.remove('held')}
 button.onpointerup=button.onpointercancel=let1;button.oncontextmenu=e=>e.preventDefault()
 addEventListener('keydown',e=>{if(!ui.hidden&&!e.repeat&&['ArrowRight','KeyD','Space'].includes(e.code)){e.preventDefault();if(help()||phase!=='cesta')return;pushing=true;button.classList.add('held')}})
 addEventListener('keyup',e=>{if(['ArrowRight','KeyD','Space'].includes(e.code))let1()})
 addEventListener('blur',let1)
 const api={
  onears(){},ondone(){},group,
  // Until the first shadow only the light is there.
  light(on){group.visible=on;for(const m of [figure,donkey,ears,lying])m.visible=false},
  start(){group.visible=true;lying.visible=false;queue=[];cue=null;earsUp=0;ui.hidden=!shown;enter(0)},
  stop(){let1();drag=null;phase='';ui.hidden=true},
  hide(){group.visible=false},
  visible(on){shown=on;ui.hidden=!on||!phase;if(!on){let1();drag=null}},
  get act(){return act},get phase(){return phase},get x(){return x},
  cue:()=>cue&&[0,cue[0],cue[1],cue[3]],
  update(dt){
   clock+=dt
   if(!phase&&!group.visible)return
   t+=dt
   if(cue&&(cue[2]-=dt)<=0)cue=null
   if(!cue&&queue.length)cue=[...queue.shift()]
   const now=story[act]
   if(phase==='usi'){if(t>4.6){set('cesta');status.textContent=now.how+' Drž tlačítko.'}else if(t>2.2)earsUp=smoothstep(t,2.2,2.8)}
   if(phase==='cesta'){
    // Hands cannot follow a quick finger.
    let to=pushing?half+.3:min(goal,half+.3)
    // Neither the priest nor the Levite can be stopped beside him.
    const passing=(act===1||act===2)&&x>-.42&&x<.5
    if(passing)to=half
    const step=clamp(to-x,0,(passing?.42:.52)*dt);x+=step;gone+=step;if(!pushing&&!drag)goal=x
    still=step>.0004?0:still+dt
    if(act===0&&x>=0){set('pad');speak(me,...now.tell);audio.chop?.('knock')}
    if((act===1||act===2)&&x>-.3&&!nudged){nudged=true;if(now.call)speak(...now.call);status.textContent=act===1?'Zastavit se nedá.':'Ani tenhle se nezastaví.'}
    if((act===1||act===2)&&x>.5&&nudged!==2){nudged=2;speak(me,...now.tell)}
    if((act===1||act===2)&&x>=half)set('pryc')
    if(act===3){
     if(x>=-.12){
      let1();drag=null;goal=x;set('pomoc')
      status.textContent='Pocestný ještě dýchá. Co teď?'
      button.querySelector('span').textContent='Pomoci'
     }
     else if(still>4&&x<-.2){still=0;status.textContent='Veď ho k tomu, kdo leží.'}
    }
   }else if(phase==='pad'){if(t>3.8&&!cue&&!queue.length){speak(...now.call);set('co')}}
   else if(phase==='co'){if(t>1.9&&!cue&&!queue.length)enter(1)}
   else if(phase==='pryc'){if(t>.8&&!cue&&!queue.length)enter(act+1)}
   else if(phase==='stoji'){goal=x;if(t>.5){status.textContent='';ui.hidden=true}if(t>2.6){set('');ui.hidden=true;api.ondone()}}
   // ---- Pictures.
   const walk=Math.floor(gone/.055)%8,id=now.id,flip=act===3&&(phase==='stoji'&&t>.7||!phase)
   const fallen=act>0||phase==='pad'||phase==='co',fall=phase==='pad'?smoothstep(t,0,.6):1
   lying.visible=fallen&&(act>0||t>.35||phase==='co')
   figure.visible=!(act===0&&(phase==='co'||phase==='pad'&&t>.5))
   figure.material.map=flip?maps.sklonen[0]:maps[id][walk]
   figure.rotation.z=act===0&&phase==='pad'?-1.35*fall:.02*sin(gone*28)
   const lift=.012*abs(sin(gone*PI/.22)),bow=phase==='stoji'?smoothstep(t,0,.7):0
   figure.scale.set(size,size*(flip?1:1-.23*bow),1)
   figure.position.set(stage[0]+x+(flip?.24:0),ground+size*.46+lift-(flip?0:.09*bow)-(act===0&&phase==='pad'?.24*fall:0),.004)
   figure.material.opacity=.82*(1-smoothstep(abs(x),half-.24,half))
   donkey.visible=act===3;donkey.material.map=maps.osel[flip?0:walk];donkey.scale.set(size,size,1)
   donkey.position.set(stage[0]+x-.36,ground+size*.46+lift*.6,.003);donkey.material.opacity=figure.material.opacity
   ears.visible=act===3&&earsUp>0;ears.scale.set(size,size*(.3+.7*earsUp),1);ears.position.set(donkey.position.x,donkey.position.y-.11*(1-earsUp)+.004*sin(clock*3),.003);ears.material.opacity=donkey.material.opacity
   if(phase==='usi'){donkey.position.x=stage[0]-.62;ears.position.x=donkey.position.x;figure.visible=false;donkey.material.opacity=ears.material.opacity=.82}
   glow.material.opacity=.42+.012*sin(clock*5)+.008*sin(clock*11)
  }
 }
 return api
}
