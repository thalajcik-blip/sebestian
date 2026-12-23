// "Jak na chasu": the lads ask, the player picks one of two answers. A sermon
// only makes them laugh and the player may try the other one.
import {me,reading} from './summer-scenes.js'

export const rounds=[
 {who:'Tonda',ask:'Vy nám chcete zakázat muziku?',
  wrong:'Muzika je hřích. Zůstaňte doma!',laugh:'Svaťoušek!',
  right:'Kdepak. Taky jsem tancoval, a rád. Ale poctivě.'},
 {who:'Matěj',ask:'A co je špatného na kořalce? Trocha zahřeje.',
  wrong:'Kdo pije, půjde do pekla.',laugh:'No jo, to říká farář každou neděli.',
  right:'Zahřeje na chvilku. Pak vezme peníze, zdraví a nakonec i grunt. Kolik domů už v Blažovicích prodali?'},
 {who:'Vojta',ask:'A co by řekla ostatní chasa, kdybychom slíbili?',
  wrong:'Na chase nezáleží.',laugh:'Vám ne. Nám jo.',
  right:'Taky jsem se bál, co řeknou. A víte co? Pak šli se mnou.'}
]

export function answers(touch,play,view){
 const ui=document.createElement('section')
 ui.id='answers';ui.hidden=true
 ui.setAttribute('aria-label','Jak na chasu')
 ui.innerHTML='<p></p>'+[1,2].map(n=>`<button>${touch?'':`<kbd>${n}</kbd>`}<span></span></button>`).join('')
 document.body.append(ui)
 const question=ui.querySelector('p'),buttons=[...ui.querySelectorAll('button')]
 let round=0,stage='',time=0,tried=false,playing=false,visible=true
 // The honest answer is not always in the same place.
 const honest=()=>[1,0,1][round]
 function enter(next){
  stage=next;time=0
  const picking=stage==='pick'
  ui.hidden=!picking||!visible
  if(!picking)return
  const {who,ask,right,wrong}=rounds[round]
  const name=document.createElement('strong')
  name.textContent=who+':'
  question.replaceChildren(name,' '+ask)
  buttons.forEach((b,i)=>{
   const good=i===honest()
   b.querySelector('span').textContent=good?right:wrong
   b.disabled=tried&&!good
  })
 }
 function pick(i){
  if(!playing||!visible||stage!=='pick'||buttons[i].disabled)return
  play.audio.ready()
  if(i===honest())enter('right')
  else{tried=true;enter('wrong')}
 }
 buttons.forEach((b,i)=>{b.onclick=()=>pick(i)})
 addEventListener('keydown',e=>{
  const i=['Digit1','Digit2'].indexOf(e.code.replace('Numpad','Digit'))
  if(i>=0&&!e.repeat)pick(i)
 })
 const said=()=>{
  const {who,ask,wrong,laugh,right}=rounds[round]
  return {ask:[0,who,ask],right:[0,me,right],wrong:[0,me,wrong],laugh:[0,'Chasa',laugh]}[stage]
 }
 return {
  end:Infinity,skip:'Přeskočit rozhovor',live:said,
  begin(){playing=true;round=0;tried=false;enter('ask')},
  finish(){playing=false;stage='';ui.hidden=true},
  visible(on){visible=on;ui.hidden=!on||stage!=='pick'},
  act(dt){
   time+=dt
   const line=said()
   if(!line||time<reading(line[2]))return
   if(stage==='wrong')enter('laugh')
   else if(stage!=='right')enter('pick')
   else if(++round<rounds.length){tried=false;enter('ask')}
   else{round--;play.next()}
  },
  // Whoever asked stays in the picture while the player thinks.
  view(who,t){view(who??rounds[round].who,t)}
 }
}
