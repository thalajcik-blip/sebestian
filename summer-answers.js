// "Jak na chasu": the lads ask, the player picks one of two answers. A sermon
// only makes them laugh and the player may try the other one.
import {me,reading} from './summer-scenes.js'

// They laugh first, longer at the first sermon than at the next ones.
const burst=[['laugh',0,1.5],['laugh',1.8,2.86],['laugh',1.8,2.86]]
// heard holds the recordings of each stage of the talk.
export const rounds=[
 {who:'Tonda',ask:'Vy nám chcete zakázat muziku?',
  wrong:'Muzika je hřích. Zůstaňte doma!',laugh:'Svaťoušek!',
  right:'Kdepak. Taky jsem tancoval, a rád. Ale poctivě.',
  heard:{ask:['lines-chasa',0,2.25],laugh:['lines-chasa',12,13.75],wrong:['lines-sebestian-2',0,2.95],right:['lines-sebestian-2',2.95,7.2]}},
 {who:'Matěj',ask:'A co je špatného na kořalce? Trocha zahřeje.',
  wrong:'Kdo pije, půjde do pekla.',laugh:'No jo, to říká farář každou neděli.',
  right:'Zahřeje na chvilku. Pak vezme peníze, zdraví a nakonec i grunt. Kolik domů už v Blažovicích prodali?',
  heard:{ask:['lines-chasa',2.36,5.45],laugh:['lines-chasa',14.3,17.55],wrong:['lines-sebestian-2',7.28,9.45],right:['lines-sebestian-2',9.58,17.2]}},
 {who:'Vojta',ask:'A co by řekla ostatní chasa, kdybychom slíbili?',
  wrong:'Na chase nezáleží.',laugh:'Vám ne. Nám jo.',
  right:'Taky jsem se bál, co řeknou. A víte co? Pak šli se mnou.',
  heard:{ask:['lines-chasa',6.1,9.15],laugh:['lines-chasa',17.9,19.75],wrong:['lines-sebestian-2',17.32,18.8],right:['lines-sebestian-2',18.95,22.65]}}
]

export function answers(touch,play,view){
 const ui=document.createElement('section')
 ui.id='answers';ui.hidden=true
 ui.setAttribute('aria-label','Jak na chasu')
 ui.innerHTML='<p></p>'+[1,2].map(n=>`<button>${touch?'':`<kbd>${n}</kbd>`}<span></span></button>`).join('')
 document.body.append(ui)
 const question=ui.querySelector('p'),buttons=[...ui.querySelectorAll('button')]
 let round=0,stage='',time=0,tried=false,playing=false,visible=true,voice=null
 // The honest answer is not always in the same place.
 const honest=()=>[1,0,1][round]
 function enter(next){
  stage=next;time=0
  voice=stage==='burst'?burst[round]:rounds[round].heard[stage]
  if(voice)play.audio.voices?.say(...voice)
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
  return {ask:[0,who,ask],right:[0,me,right],wrong:[0,me,wrong],burst:[0,'Chasa',''],laugh:[0,'Chasa',laugh]}[stage]
 }
 return {
  end:Infinity,skip:'Přeskočit rozhovor',live:said,
  get voice(){return voice},
  begin(){playing=true;round=0;tried=false;enter('ask')},
  finish(){playing=false;stage='';ui.hidden=true},
  visible(on){visible=on;ui.hidden=!on||stage!=='pick'},
  act(dt){
   time+=dt
   const line=said()
   if(!line||time<(voice&&play.audio.voices?.length(voice,0,stage==='burst'?.05:.4)||reading(line[2])))return
   if(stage==='wrong')enter(play.audio.voices?.has('laugh')?'burst':'laugh')
   else if(stage==='burst')enter('laugh')
   else if(stage!=='right')enter('pick')
   else if(++round<rounds.length){tried=false;enter('ask')}
   else{round--;play.next()}
  },
  // Whoever asked stays in the picture while the player thinks.
  view(who,t){view(who??rounds[round].who,t)}
 }
}
