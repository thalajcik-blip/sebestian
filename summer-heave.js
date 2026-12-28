// "Hej – rup!": the men raise the oak cross together. A mark runs from "Hej"
// to "rup!" and the pull counts for more the closer it comes to the word.
// Three clean pulls are enough. Nothing is ever lost, a poor one only lifts less.
import * as T from 'three'

const {abs,min,sin,PI}=Math,{smoothstep}=T.MathUtils
const word=.72,golden=.04,lasts=1.25
const gains={clean:1/3,good:.25,weak:.1}

export function heave(touch){
 const ui=document.createElement('section')
 ui.id='heave';ui.className='steering';ui.hidden=true
 ui.setAttribute('aria-label','Zvednout kříž')
 ui.innerHTML=`<div><p role="status"></p><div class="beat" aria-hidden="true"><small>Hej</small><small class="rup">rup!</small><span></span><em></em><i></i></div>
 <p class="risen" aria-hidden="true">Kříž <i><b></b></i></p></div><button>${touch?'':'<kbd>Mezerník</kbd>'}<span>Zabrat</span></button>`
 document.body.append(ui)
 const q=s=>ui.querySelector(s),beat=q('.beat'),mark=q('.beat i'),field=q('.beat span'),gold=q('.beat em'),note=q('p'),risen=q('.risen b'),button=q('button')
 q('.rup').style.left=word*100+'%'
 gold.style.left=(word-golden)*100+'%';gold.style.width=golden*200+'%'
 let phase='',clock=0,at=0,from=0,to=0,pulls=0,clean=0,misses=0,grade='',visible=true,called=false,early=false,rests=0,onpull=()=>{},oncall=()=>{}
 const width=()=>min(.2,.1+.025*misses),period=()=>[2.1,1.9,1.75][min(2,pulls)]
 function aim(){
  phase='aim';clock=0;at=0;called=false
  field.style.left=(word-width())*100+'%';field.style.width=width()*200+'%'
  beat.className='beat'
 }
 function press(){
  if(phase!=='aim'||!visible||ui.hidden||at<.12)return
  const off=at-word
  early=off<0
  grade=abs(off)<=golden?'clean':abs(off)<=width()?'good':'weak'
  phase='pull';clock=0;from=to;to=min(1,to+gains[grade]);if(to>.985)to=1
  pulls++
  if(grade==='clean')clean++
  if(grade==='weak')misses++
  note.textContent=grade==='clean'?'Všichni naráz!':grade==='good'?'Dobře, chlapi!':off<0?'Moc brzy. Počkej na „rup!“':'Pozdě. Zaber hned na „rup!“'
  beat.classList.add(grade)
  button.classList.add('held')
  // Whoever explains a poor pull may ask for a moment before the next one.
  rests=onpull(grade,to===1)||0
 }
 button.onpointerdown=e=>{e.preventDefault();press()}
 // A key or a screen reader presses the button without a pointer.
 button.onclick=e=>{if(!e.detail)press()}
 button.oncontextmenu=e=>e.preventDefault()
 addEventListener('keydown',e=>{if(e.code==='Space'&&!ui.hidden){e.preventDefault();if(!e.repeat)press()}})
 addEventListener('pointerdown',()=>{if(document.pointerLockElement)press()})
 return {
  start(pulled,calls){
   onpull=pulled;oncall=calls;phase='wait';clock=from=to=pulls=clean=misses=0;grade='';at=0
   note.textContent='Zaber, až ryska dojede na „rup!“'
   aim();phase='wait'
   mark.style.left=0
   ui.hidden=!visible
  },
  stop(){phase='';ui.hidden=true;button.classList.remove('held')},
  visible(on){visible=on;ui.hidden=!on||!phase},
  update(dt,ready){
   clock+=dt
   if(phase==='wait'&&ready)aim()
   if(phase==='aim'){
    at=clock/period()
    if(!called&&clock>=.2){called=true;oncall()}
    if(at>=1){misses++;note.textContent='Zaber, až ryska dojede na „rup!“';aim()}
   }else if(phase==='pull'&&clock>=lasts+rests){
    button.classList.remove('held')
    if(to<1)aim()
    else{phase='done';clock=0;note.textContent=clean===3?'Třikrát naráz a stojí!':'Stojí!'}
   }
   mark.style.left=100*min(1,at)+'%'
   risen.style.width=100*this.lifted+'%'
  },
  get lifted(){return phase==='pull'?from+(to-from)*smoothstep(clock,.05,lasts-.1):to},
  // 0 to 1: the men lean in on "Hej" and pull on "rup!".
  get effort(){return phase==='pull'?sin(PI*min(1,clock/lasts))*(grade==='weak'?.5:1):phase==='aim'?.28*smoothstep(at,.1,word):0},
  get calling(){return phase==='aim'&&called&&clock<1.3},
  get crying(){return phase==='pull'&&clock<.95},
  get done(){return phase==='done'},get clean(){return clean},
  get pulling(){return phase==='pull'},
  get stroke(){return smoothstep(clock,.05,lasts-.1)},
  get weak(){return grade==='weak'},
  get early(){return early},
  get perfect(){return clean===3&&pulls===3},
  get standing(){return phase==='done'&&clock>1}
 }
}

// Gusts at the plumb line: a warning, then a push to one side. Straw flies
// past the men in the same direction.
export function gusts(scene,[px,pz]){
 const count=26,g=new T.BoxGeometry(.012,.012,.16),m=new T.MeshStandardMaterial({color:0xe0bd62,roughness:1})
 const straw=new T.InstancedMesh(g,m,count),o=new T.Object3D()
 straw.castShadow=false;straw.frustumCulled=false;straw.visible=false;scene.add(straw)
 let next=0,clock=0,side=1,heard=false,onblow=()=>{},ahead=new T.Vector3(0,0,1)
 const warning=.95,blows=1.35
 return {
  begin(towards,blow){onblow=blow;heard=false;ahead.copy(towards).setY(0).normalize();next=2.2;clock=0;side=Math.random()<.5?-1:1;straw.visible=false},
  end(){straw.visible=false},
  update(dt){
   clock+=dt
   const t=clock-next
   if(t>warning+blows+.5){next=clock+1.1+Math.random();heard=false;side=Math.random()<.7?-side:side}
   if(t>0&&!heard){heard=true;onblow()}
   straw.visible=t>0&&t<warning+blows+.5
   if(!straw.visible)return
   for(let i=0;i<count;i++){
    const a=i*2.399,along=side*(-5+4.6*t+1.7*sin(a*3)),across=2.3*sin(a),y=.4+2.4*((i*.618)%1)+.18*sin(t*5+a)
    o.position.set(px+ahead.x*along-ahead.z*across,y,pz+ahead.z*along+ahead.x*across)
    o.rotation.set(t*4+a,Math.atan2(ahead.x,ahead.z)+.5*sin(a+t*3),0)
    o.updateMatrix();straw.setMatrixAt(i,o.matrix)
   }
   straw.instanceMatrix.needsUpdate=true
  },
  // The side of the coming or blowing wind and its push.
  get side(){const t=clock-next;return t>0&&t<warning+blows?side:0},
  get push(){const t=clock-next-warning;return side*smoothstep(t,0,.25)*(1-smoothstep(t,blows-.3,blows))}
 }
}
