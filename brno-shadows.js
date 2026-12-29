// "Stíny na zdi": the good Samaritan told with hands in front of the lamp. The
// player leads each shadow along the wall. Two of them cannot be stopped, the
// last one stays with the man on the ground when the player offers help.
import * as T from 'three'
import {me} from './summer-scenes.js'
import {vincek} from './brno-prisoners.js'
import {wall,vaultProfile} from './brno-jail.js'

const {PI,sin,abs,min,max}=Math,{clamp,smoothstep}=T.MathUtils
export const stage=[-1.15,1.42]
const half=1.12,ground=stage[1]-.42,size=.86
// Silhouettes in a square of 100, feet at 96. A figure walks to the right.
const head=(c,x,y,r=6.2)=>{c.beginPath();c.ellipse(x,y,r,r*1.12,0,0,2*PI);c.fill()}
const blob=(c,...p)=>{c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++){const q=p[i];q.length===2?c.lineTo(...q):c.quadraticCurveTo(...q)}c.closePath();c.fill()}
const line=(c,w,...p)=>{c.lineWidth=w;c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.stroke()}
// The forward foot lands heel first, the trailing heel rises.
function legs(c,x,y,o){
 for(const side of [-1,1]){
  const stride=side*o,foot=x+side*2+stride*2.35
  const heel=94-max(0,-stride)*.78
  line(c,6.6,[x+side*3,y],[x+stride+4,y+16],[foot,heel])
  line(c,4.4,[foot-1,heel+1],[foot+6,96])
 }
}
function face(c,x,y){
 head(c,x,y,5.7)
 blob(c,[x+4,y-2],[x+7.5,y+2],[x+5,y+2],[x+5,y+6],[x+2,y+10],[x-3,y+5])
 line(c,6,[x-1,y+4],[x-2,y+10])
}
// A figure turned around its own axis x, k from 1 to -1. In between the hands
// show it from the front, so it never gets thinner than that.
const turned=(c,x,k,draw)=>{c.save();c.translate(x,0);c.scale(k<0?min(k,-.5):max(k,.5),1);c.translate(-x,0);draw();c.restore()}
const drawings={
 // A traveller with a bundle and a stick.
 pocestny(c,o){face(c,52,20);blob(c,[43,15],[52,6,63,15],[66,17],[42,18]);blob(c,[44,28],[53,24,60,30],[61,47],[66,67],[56,65],[52,68],[37,65],[43,45]);legs(c,51,58,o);line(c,5,[56,33],[66,47],[73+o*.5,45]);line(c,2.8,[75+o,26],[69-o,97]);blob(c,[44,30],[30,27,30,40],[31,51,43,49])},
 // Long robes: the priest with a tall cap, the Levite with a scroll.
 knez(c,o){face(c,53,21);blob(c,[45,17],[46,6],[53,2],[60,6],[61,17]);blob(c,[58,24],[62,36],[54,36]);blob(c,[44,28],[53,24,61,30],[66+o,95],[36-o,95],[40,60,44,28]);line(c,6,[57,34],[66,50],[60,54])},
 levita(c,o){face(c,52,20);blob(c,[44,20],[42,8,54,10],[62,12,61,18],[52,16,46,34],[40,34]);blob(c,[43,29],[52,24,60,30],[63+o,95],[38-o,95],[41,60,43,29]);line(c,5.5,[55,34],[64,46],[72,42]);blob(c,[68,34],[73,33],[76,49],[71,50])},
 // The Samaritan leads a donkey. Its ears come from somebody else's hands.
 samaritan(c,o){face(c,74,22);blob(c,[66,22],[64,10,76,12],[84,14,82,20],[74,18,68,36],[62,36]);blob(c,[66,30],[74,26,81,32],[80,47],[85,68],[74,66],[60,68],[65,48]);legs(c,73,60,o)},
 // His arm with the halter always reaches back to the donkey.
 // He lets the halter go before he kneels.
 uzda(c,holds){line(c,5,[72,36],[62,46],[56,42]);if(holds)line(c,1.35,[56,42],[48,49],[35,52],[17,46])},
 osel(c,o){blob(c,[8,50],[20,42,38,48],[46,38],[52,34],[60,42],[59,47],[50,48],[44,60],[42,68,24,68],[12,68,8,50]);for(const [x,s] of [[13,1],[19,-1],[36,-1],[41,1]])line(c,4.6,[x,60],[x+s*o*.8,78],[x+s*o*1.4,95]);line(c,2.4,[9,52],[4,64],[5,72])},
 usi(c){for(const [a,b] of [[-3,-13],[4,6]]){blob(c,[47+a,38],[42+b,24,47+b,19],[53+b,24,51+a,37])}},
 raneny(c){head(c,22,85,6);blob(c,[27,83],[44,74,62,84],[88,89],[90,95],[26,96]);line(c,5,[40,86],[34,95],[26,95]);line(c,6,[64,88],[74,78],[84,94])},
 // The Samaritan on his knees beside the wounded man, in the same square as
 // him: turned back to his head, with one hand under it and one on his chest.
 sklonen(c){turned(c,62,-1,()=>{face(c,73,47);blob(c,[65,47],[63,35,75,37],[83,39,81,45],[73,43,67,61],[61,61]);blob(c,[61,56],[70,50,78,58],[77,72],[80,95],[42,95],[45,83,54,77],[57,64]);line(c,5.2,[73,60],[84,71],[95,82]);line(c,5.2,[69,63],[76,77],[85,81])})}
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
 // All cutouts block the same lamp. Combine them before filtering so an
 // overlapping hand cannot darken either the ground or another figure.
 const mask=document.createElement('canvas')
 mask.width=touch?600:900;mask.height=mask.width*.6
 const ctx=mask.getContext('2d'),texture=new T.CanvasTexture(mask)
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 const power={value:1}
 // Follow the same facets as the plaster. Measure the falloff along
 // the surface so the lamp fades out before the last strip of ceiling.
 const rows=[{y:stage[1]-1.05,z:wall}]
 let distance=0
 for(const point of vaultProfile){
  const prev=rows.at(-1)
  distance+=Math.hypot(point.y-prev.y,point.z-prev.z)
  rows.push(point)
  if(distance>=2.1)break
 }
 const surface=new T.PlaneGeometry(3.5,2.1,1,rows.length-1)
 const {position,uv}=surface.attributes
 distance=0
 rows.forEach(({y,z},i)=>{
  if(i)distance+=Math.hypot(y-rows[i-1].y,z-rows[i-1].z)
  for(const j of [0,1]){
   const k=2*(rows.length-1-i)+j
   position.setY(k,y-stage[1]);position.setZ(k,z-wall)
   uv.setY(k,distance/2.1)
  }
 })
 const projection=new T.Mesh(surface,new T.ShaderMaterial({
  transparent:true,depthWrite:false,premultipliedAlpha:true,
  uniforms:{mask:{value:texture},power},
  vertexShader:`
   varying vec2 coord;
   void main(){
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D mask;
   uniform float power;
   void main(){
    vec2 p=coord*2.-1.;
    float r=dot(p,p);
    float lamp=(1.-smoothstep(.12,1.,r))/(1.+2.1*r);
    vec2 d=vec2(.0022,.00367);
    float cover=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     float w=float((2-abs(x))*(2-abs(y)));
     cover+=w*texture2D(mask,coord+vec2(float(x),float(y))*d).a;
    }
    cover*=.0625*(1.-smoothstep(.94,1.,abs(p.x)));
    // Add light to bare plaster and leave one ambient tone in the umbra.
    vec3 light=vec3(.34,.21,.098)*lamp*power;
    gl_FragColor=vec4(mix(light,vec3(.012,.006,.003),cover),cover);
   }`
 }))
 projection.position.set(stage[0],stage[1],0);projection.renderOrder=2;group.add(projection)
 function paint(draw,x,y,w,h,angle=0,stride=0){
  ctx.save()
  ctx.translate((.5+x/3.5)*mask.width,(.5-y/2.1)*mask.height)
  ctx.rotate(angle);ctx.scale(w*mask.width/350,h*mask.height/210)
  ctx.translate(-50,-50);draw(ctx,stride);ctx.restore()
 }
 ctx.lineCap=ctx.lineJoin='round'
 const samaritan=(c,o)=>{turned(c,74,Math.cos(PI*smoothstep(turn,0,1)),()=>drawings.samaritan(c,o));drawings.uzda(c,phase!=='stoji'||t===0)}
 function hills(c){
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
 }
 function background(){
  ctx.clearRect(0,0,mask.width,mask.height)
  paint(hills,0,ground+.45-stage[1],3.15,1.38)
  texture.needsUpdate=true
 }
 let act=0,x=-half,goal=-half,phase='',t=0,pushing=false,drag=null,shown=true,gone=0,cue=null,clock=0,still=0,queue=[],earsUp=0,nudged=false,turn=0
 const set=(p,at=0)=>{phase=p;t=at}
 const speak=(who,text,voice)=>{queue.push([who,text,audio.voices?.length(voice,lasts(text),.15)??lasts(text),voice])}
 function enter(i){
  let1();drag=null;button.querySelector('span').textContent='Vést stín'
  act=i;x=goal=-half+.27;gone=0;turn=0;still=0;set(i===3?'usi':'cesta');nudged=false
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
  light(on){group.visible=on;if(on)background()},
  start(){group.visible=true;queue=[];cue=null;earsUp=0;ui.hidden=!shown;enter(0)},
  stop(){let1();drag=null;phase='';ui.hidden=true},
  hide(){group.visible=false},
  visible(on){shown=on;ui.hidden=!on||!phase;if(!on){let1();drag=null}},
  get act(){return act},get phase(){return phase},get x(){return x},
  cue:()=>cue&&[0,cue[0],cue[1],cue[3]],
  update(dt){
   clock+=dt
   if(!phase)return
   t+=dt
   if(cue&&(cue[2]-=dt)<=0)cue=null
   if(!cue&&queue.length)cue=[...queue.shift()]
   const now=story[act]
   // He turns back to the man on the ground as soon as he stops, then kneels.
   if(phase==='pomoc'||phase==='stoji'){turn=min(1,turn+dt/.6);if(turn<1&&phase==='stoji')t=0}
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
   power.value=1+.022*sin(clock*5)+.011*sin(clock*11)
   const exit=phase==='pryc'?.83*smoothstep(t,0,.78):0
   const travel=(gone+exit)*PI/.22,step=5*Math.cos(travel),lift=.009*abs(sin(travel))
   const fall=phase==='pad'?smoothstep(t,0,.58):0
   const bow=phase==='stoji'?smoothstep(t,0,.78):phase?0:1
   const base=ground-stage[1]+size*.46
   background()
   if(act>0||phase==='co'||fall>=.96)paint(drawings.raneny,0,base,size,size)
   if(act===3){
    // Keep the ears rooted at the crown as Matouš raises his hands.
    const lead=phase==='usi'?-.62-.59*smoothstep(t,3.2,4.6):x-.36
    const y=base+lift*.6
    paint(drawings.osel,lead,y,size,size,0,step)
    if(earsUp>0)paint(drawings.usi,lead,y+.12*size*(1-earsUp),size,size*earsUp,.018*sin(clock*3))
   }
   if(phase!=='usi'&&phase!=='co'&&fall<.96){
    if(bow>.85)paint(drawings.sklonen,x+.12,base,size,size)
    else paint(act===3?samaritan:drawings[story[act].id],x+exit-.025*fall,base+lift-.105*bow-.31*fall,size,size*(1-.23*bow),.018*sin(travel)-1.48*fall-.22*bow,step)
   }
  }
 }
 return api
}
