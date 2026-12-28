// The morning on the square: nobody returns his greeting, the church is locked,
// and three people each need one of the books he carries. Every line brings its
// part of a recording as [file, from, to, decibels].
import * as T from 'three'
import {friends,names,spotsOf,taking} from './brno-friends.js'
import {openCase,bookDialog} from './brno-books.js'
import {columnAt} from './brno-square.js'
import {spots as spotsAt} from './brno-people.js'
import {me} from './summer-scenes.js'

const {sin,cos,atan2,PI,hypot,abs,min,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const {apolena:ap,lojzik:lo,anezka:an}=names
// A camera over the shoulder of whoever listens.
export const shoulder=shot=>(listener,speaker,side,height,aside=.62,back=.5)=>{
 const dx=speaker[0]-listener[0],dz=speaker[1]-listener[1],l=hypot(dx,dz),ux=dx/l,uz=dz/l
 shot([listener[0]-ux*back-uz*side*aside,1.6,listener[1]-uz*back+ux*side*aside],[speaker[0],height,speaker[1]],0,1.25)
}
// How long a line takes to say.
const spoken=text=>.9+text.split(/\s+/).length/2.4
// Lines one after another, each as long as its recording [file, from, to,
// decibels] or as it takes to say.
export function talk(...lines){
 let t=0
 const timed=lines.map(([who,text,voice])=>{const at=t;t+=voice?voice[2]-voice[1]+.12:spoken(text);return [at,who,text,voice]})
 return {lines:timed,end:t+.3}
}
const wishes={
 apolena:{book:'zpevnik',her:true,who:ap,text:'Já si při práci pořád něco broukám. Jenže znám jen první sloky!',voice:['apolena',0.1,6.55,2.5]},
 lojzik:{book:'slabikar',her:false,who:lo,text:'Mistr mi píše, co mám komu odnést. A já… já to někdy popletu.',voice:['lojzik-2',0,6.05,8]},
 anezka:{book:'pribehy',her:true,who:an,text:'Bráška leží a pořád chce vyprávět. Já už žádnou pohádku neznám.',voice:['anezka',15.88,21.25,3]}
}
export const buyers=Object.keys(wishes)

export function forenoon({play,folk,touch,audio,done,sold,has,refresh,store,noon}){
 const {scene,player,pos,shot,tell,close,scenes,spots,views,remarks}=play
 const cast=friends(scene,play),kase=openCase(scene),shelf=bookDialog(touch,audio,sold)
 for(const a of Object.values(cast.actors))folk.others.push({p:a.root.position,mesh:{id:0},still:true,pace:0,rest:0})
 const wear=on=>{player.root.userData.booksPacked=on}

 // ---- Cameras. One looks over a shoulder of whoever listens.
 // In the hand shot he stands between the open case and the reader.
 const besideCase={apolena:new V(-7.87,0,-3.2),lojzik:new V(-.85,0,-13.16),anezka:new V(8.79,0,-10.93)}
 const over=shoulder(shot)
 const tall={apolena:1.42,lojzik:1.12,anezka:1.02}
 for(const id of buyers){
  const {at,he,side,mine}=spotsOf[id],mid=[(at[0]+he[0])/2,(at[1]+he[1])/2],dx=at[0]-he[0],dz=at[1]-he[1],l=hypot(dx,dz)
  views[id]=(who,t,first)=>{
   if(first)shot([mid[0]-dz/l*side*2.6-dx/l*1.1,1.65,mid[1]+dx/l*side*2.6-dz/l*1.1],[mid[0],1.02,mid[1]],.008*t,1.5)
   else if(who===me)over(at,he,mine,1.46)
   // His staff is in the left hand, so the camera looks past the right one.
   // With the case on his back it has to stand further aside.
   else if(player.root.userData.booksPacked!==false)over(he,at,1,tall[id],1.05,.1)
   else over(he,at,1,tall[id])
  }
  // From the side, while something goes from hand to hand.
  const x=(besideCase[id].x+at[0])/2,z=(besideCase[id].z+at[1])/2
  views[id+'Hands']=(who,t)=>shot([x-dz/l*side*1.65,1.64,z+dx/l*side*1.65],[x,1.04,z],.012*t,1.45)
 }

 // ---- A thing passed from one hand to the other.
 const from=new V(),to=new V(),chest=new V(),now=new V(),fist=new V()
 const arc=(a,b)=>atan2(sin(b-a),cos(b-a))
 function front(stance,h){
  chest.set(.49*sin(h)-.16*cos(h),1.04,.49*cos(h)+.16*sin(h)).add(stance)
 }
 // The book in front of its reader: k from 0 where it is given to 1 where it
 // is held, slanted towards the eyes. Writes the two places for the palms.
 const under=[new V(),new V()],middle=new V(),ahead=new V(),lateral=new V(),tip=new T.Quaternion(),flat=new T.Quaternion(),UP=new V(0,1,0)
 function before(id,yaw,k,out){
  const {give:[y,d],hold:[y2,d2]}=taking[id],{at}=spotsOf[id],r=lerp(d,d2,k)
  return out.set(at[0]+r*sin(yaw),lerp(y,y2,k)+.03*sin(PI*k),at[1]+r*cos(yaw))
 }
 function lay(thing,id,yaw,turned,slant){
  ahead.set(sin(yaw),0,cos(yaw));lateral.set(cos(yaw),0,-sin(yaw))
  tip.setFromAxisAngle(lateral,-slant)
  thing.quaternion.copy(tip).multiply(flat.setFromAxisAngle(UP,turned))
 }
 function palms(id,centre,slant){
  // Under the half that is nearer to the reader.
  for(const [i,s] of [[0,-1],[1,1]])under[i].set(0,-.034,0).addScaledVector(ahead,-.035).applyQuaternion(tip).add(centre).addScaledVector(lateral,s*taking[id].wide)
  return under
 }
 function give(id){
  const book=wishes[id].book,stance=besideCase[id],{turn,at,yaw}=spotsOf[id],child=id!=='apolena'
  const out=new V(cos(turn),0,-sin(turn)),actor=cast.actors[id]
  const bearing=p=>atan2(p.x-stance.x,p.z-stance.z)
  const reader=atan2(at[0]-stance.x,at[1]-stance.z)
  // The children turn to him, Apolena faces him already.
  const facing=child?yaw+arc(yaw,reader+PI):yaw
  const edge=new V()
  let thing=null,rack,feet
  return {end:4.7,view:id+'Hands',
   begin(){
    from.copy(kase.shelf(book));thing=kase.take(book);audio.packSound('page')
    rack=bearing(from)
    feet=rack+arc(rack,reader)*.5+.28
   },
   walk(){
    const t=play.time,pick=smoothstep(t,0,.6),slide=smoothstep(t,.6,1.15),pivot=smoothstep(t,1.05,2),offer=smoothstep(t,2,2.85)
    // Both hold it for a moment before he lets go.
    const release=smoothstep(t,3.2,3.95),draw=smoothstep(t,3.4,4.5),ready=smoothstep(t,1.75,2.7)
    const face=yaw+arc(yaw,facing)*smoothstep(t,.3,1.4)
    if(child)actor.face(face)
    before(id,facing,0,to)
    // Keep his feet planted and turn the free shoulder toward the book.
    const hand=bearing(to),h=rack+arc(rack,hand)*pivot+.28
    front(stance,h)
    // Slide the spine clear before lifting the book and turning to the reader.
    now.copy(from).addScaledVector(out,.31*slide).lerp(chest,pivot).lerp(to,offer)
    // Either short edge can lead. Avoid spinning a book half a turn in his grip.
    const lead=cos(hand-turn)<0?hand+PI:hand,rest=cos(lead-facing)<0?facing+PI:facing
    const turned=turn+arc(turn,lead)*pivot
    // His fingers stay on the edge that is nearest to him.
    const near=bearing(now)+PI-turned,x=abs(sin(near)),z=abs(cos(near)),r=min(.107/max(x,.01),.145/max(z,.01))-.012
    edge.copy(stance).sub(now).setY(0).normalize().multiplyScalar(r).add(now)
    if(draw)before(id,facing,draw,now)
    const slant=taking[id].slant*draw
    thing.position.copy(now)
    lay(thing,id,facing,turned+arc(turned,rest)*draw,slant)
    middle.lerpVectors(to,now,draw>0?1:0)
    cast.take(id,palms(id,middle,slant),ready,now,smoothstep(t,1.3,2)*.9)
    fist.copy(edge).setY(edge.y+.012).lerp(chest,1-pick*(1-release))
    const bend=.04+max(0,1.16-edge.y)*.8*pick*(1-release)
    player.leanTo(stance,fist,feet,bend,0,.7*(h-feet))
   },
   finish(){sold.add(book);if(child)actor.face(yaw);hold(id,thing)}}
 }
 // Until the talk ends the book stays in the new hands.
 let kept=null
 const long=new V(),turnOf=thing=>{long.set(0,0,1).applyQuaternion(thing.quaternion);return atan2(long.x,long.z)}
 function hold(id,thing){kept={id,thing,since:0}}
 function flower(){
  const stance=besideCase.anezka
  return {end:2.4,view:'anezkaHands',begin(){cast.flower.visible=true},
   walk(){
    const t=play.time,take=smoothstep(t,0,.7),draw=smoothstep(t,.8,1.65)
    cast.offer('anezka',smoothstep(t,0,.4)*(1-smoothstep(t,1.6,2.2)))
    from.copy(cast.palm.anezka())
    const h=atan2(from.x-stance.x,from.z-stance.z)+.28
    front(stance,h)
    now.lerpVectors(from,chest,draw)
    cast.flower.position.copy(now);cast.flower.rotation.set(.3,h,0)
    fist.lerpVectors(chest,now,take)
    player.leanTo(stance,fist,h,.05+.39*take*(1-draw))
   },
   finish(){cast.flower.visible=false}}
 }
 play.extras.push((dt,clock)=>{
  if(!kept)return
  if(!play.busy||!player){cast.take(kept.id,null);kept.thing.visible=false;kept=null;return}
  // First a look at the cover, later a glance at it now and then.
  const {id,thing}=kept,yaw=spotsOf[id].yaw,slant=taking[id].slant+.03*sin(clock*.9);kept.since+=dt
  before(id,yaw,1,now).y+=.006*sin(clock*1.9)
  lay(thing,id,yaw,cos(turnOf(thing)-yaw)<0?yaw+PI:yaw,slant);thing.position.copy(now)
  cast.take(id,palms(id,now,slant),1,now,.9*max(1-smoothstep(kept.since,1.6,2.5),smoothstep(sin(kept.since*.8+2.4),.55,.9)))
 })

 // ---- Scenes.
 const ask=id=>({game:{get open(){return shelf.open},show(){shelf.ask(wishes[id],()=>play.next())}},view:id})
 const start=id=>()=>{const {bench:[x,z],turn}=spotsOf[id];wear(false);kase.show(x,cast.seat,z,turn,sold)}
 const clue=id=>[wishes[id].who,wishes[id].text,wishes[id].voice]
 const end=id=>({end:.05,view:id,begin(){kase.hide();wear(true);done.add(id);store();refresh();if(has(buyers))noon()}})
 const [first,second]=[folk.people[0],folk.people[5]]
 const door=new V(-6,1.32,-.05)
 Object.assign(scenes,{
  prichod:[{...talk([me,'Pochválen buď Ježíš Kristus!',['arrival',0.3,2.8,-5.5]]),end:4.6,crowd:true,
   begin(){
    play.put(25.4,-1.7,-PI/2)
    // Two gentlemen walk past him into the street he came from.
    for(const [one,x,z,lane] of [[first,22,-.3,.85],[second,20.7,.1,1.3]]){one.usual??=one.lane;Object.assign(one,{from:'h',to:'x',rest:0,lane,yaw:PI/2,pace:1});one.p.set(x,0,z)}
   },view:(who,t)=>shot([21.9,1.75,-3.1],[25.3,1.3,-1.4],.012*t,1.4)},
   {...talk([me,'No… asi neslyšeli. Půjdu se nejdřív poklonit Pánu.',['arrival',2.95,7.5,1]]),view:t=>shot([23.3,1.62,-2.5],[25.4,1.46,-1.7],0,1.3),
    // They have gone their way and turn up elsewhere.
    finish(){for(const [one,a,b] of [[first,'n','o'],[second,'a','b']]){one.lane=one.usual;Object.assign(one,{from:a,to:b});one.p.set(spotsAt[a][0],0,spotsAt[a][1])}play.land(25.4,-1.7,-PI/2)}}],
  dvere:[{end:2.3,view:(who,t)=>shot([-7.5,1.75,1.75],[-6.2,1.28,-.05],.02*t,1.3),
   begin(){play.put(-6.72,-.02,PI/2);pos.y=.3;setTimeout(()=>audio.lockSound(false),650)},
   walk(){const t=play.time,f=smoothstep(t,0,.5)*(1-smoothstep(t,1.8,2.3));fist.set(-6.45,1.25,.12).lerp(door,f);fist.y-=.05*Math.max(0,sin((t-.6)*9))*(t>.6&&t<1.7);player.reach(pos,fist,0,0,PI/2)},
   finish(){pos.y=0;const {he,at}=spotsOf.apolena;play.put(...he,...at)}},
   {...talk([ap,'Tam se nedostanete, dědo! To už dávno není kostel.',['church',0.25,3.95,-5]],[me,'Jak to, není? Vždyť má věž.',['church',4.15,7.2,1.5]],[ap,'Věž má. Ale uvnitř má vojsko sklad.',['church',7.35,10.85,-3]],[ap,'Co já pamatuju, tak se tam nesloužila mše.',['church',11.15,14.2,2.5]],
    [me,'A kde se tady na náměstí lidé modlí?',['church',14.4,17.35,4]],[ap,'Tady? Tady se prodává, dědo. A pospíchá.',['church',17.42,21.65,-3]],[me,'Tak začnu tím, co nesu na zádech. Máte ráda knížky, panímámo?',['church',21.85,26.7,0]]),view:'apolena'},
   {end:.05,view:'apolena',begin(){done.add('kostel');store();refresh()}}],
  apolena:[{...talk(clue('apolena')),begin:start('apolena'),view:'apolena'},ask('apolena'),give('apolena'),
   {...talk([ap,'Tady je jich! To mi vydrží do zimy.',['apolena',6.66,9.3,-1.5]],[me,'Nechcete se zapsat do Dědictví? Každý rok dostanete novou knížku.',['apolena',9.36,14.6,1.5]],[ap,'To bude drahé, ne?',['apolena',14.68,16.3,4]],
    [me,'Dá se to po troškách. Zastavím se, kdykoli půjdu kolem.',['apolena',16.32,20.5,1]],[ap,'Tak mě pište. Apolena od zdi.',['apolena',20.54,23.3,-2.5]]),view:'apolena'},end('apolena')],
  lojzik:[{...talk([me,'Copak to luštíš, chlapče?',['lojzik',0,1.95,0]],clue('lojzik')),begin:start('lojzik'),view:'lojzik'},ask('lojzik'),give('lojzik'),
   {...talk([lo,'A nikomu to neřeknete, že ne? Já jsem Lojzík.',['lojzik-2',6.15,9.77,9]],[lo,'Ve škole jsem byl jen dvě zimy. Pak jsem musel do učení.',['lojzik-2',9.8,13.56,5.7]],
    [me,'Já jako kluk tři roky učil ty nejmenší slabikovat. Víš, na co jsme přišli? Písmenko po písmenku.',['lojzik',15.2,23.3,0.8]],[lo,'A jak dlouho?',['lojzik-2',13.6,14.66,4]],
    [me,'Víš, Lojzíku, učím se pořád. Peníze schovej. Zaplatíš tím, že ji přečteš.',['lojzik',24.5,30.74,0.5]]),view:'lojzik'},end('lojzik')],
  anezka:[{...talk([an,'Tyhle kytky zbyly od včerejška. Kupte si jednu, je za krejcar.',['anezka',0,4.9,2.3]],[me,'A komu je včera lidé nosili?',['anezka',5,7.15,1]],
    [an,'Paní Marii na sloupu. Celé město tu bylo. A dneska už nikdo.',['anezka',7.2,12.45,1.3]],[me,'Tak tady máš krejcar. Já jí jednu donesu.',['anezka',12.55,15.82,-1]]),begin:start('anezka'),view:'anezka'},flower(),
   {...talk(clue('anezka')),view:'anezka'},ask('anezka'),give('anezka'),
   {...talk([an,'Tahle má i obrázky! Přečtu mu ji dneska.',['anezka',21.28,24.68,0.5]]),view:'anezka'},end('anezka')]
 })
 for(const id of buyers)play.places[id]=[...spotsOf[id].he,...spotsOf[id].at]

 // ---- What E offers.
 // A greeting is a text, or a text with its recording.
 const later={},greeting={apolena:['Ještě u třetí písně a už ji umím!',['lines-apolena',0,2.98,0]],lojzik:['M, á, má. L, o, lo. Už mi to jde!',['lojzik-2',14.68,20.42,4.5]],anezka:['Kytku nesete paní Marii, viďte?',['lines-anezka',0,2.53,5.2]]}
 spots.push({near:()=>close(-6.95,0,1.25),prompt:()=>'Otevřít dveře',
  act(){done.has('kostel')?tell(me,'Zamčeno. Ale Pán Bůh se zamknout nedá.',['lines-sebestian',15.72,18.98,3.1]):play.begin('dvere')}})
 for(const id of buyers)spots.push({near:()=>cast.actors[id].near(1.95),
  prompt:()=>done.has(id)?'Pozdravit':'Promluvit si · '+names[id],
  act(){
   if(done.has(id))tell(names[id],...[].concat(later[id]?.()??greeting[id]))
   else if(!done.has('kostel'))tell(me,'Půjdu se nejdřív poklonit Pánu.',['lines-sebestian',13.4,15.5,2])
   else play.begin(id)
  }})
 Object.assign(remarks,{run:['Kam ten spěch? To už jsem jako oni.',['lines-sebestian',0,3.05,1.4]],rest:['Tolik lidí, a nikdo nepozdraví.',['lines-sebestian',3.25,6.2,9.5]],
  stone:['Samý kámen. Ani kousek trávy.',['lines-sebestian',6.4,9.5,7.8]],column:['Panno Maria. Tak ty jsi tady zůstala venku.',['lines-sebestian',9.7,13.25,8.7]]})
 let walked=0,warned=0
 return {
  shelf,cast,later,kase,sold,
  update(dt,moved){
   warned-=dt
   if(play.busy)return
   walked+=moved
   if(walked>11)play.remark('stone')
   // The church hides the column until he comes around a corner.
   if(pos.x<-6.2&&hypot(pos.x-columnAt[0],pos.z-columnAt[1])<14.6&&!play.speaking)play.remark('column')
  },
  // He does not leave before his work here is done.
  leaving(){if(warned<=0&&!play.busy&&!play.speaking){warned=7;tell(me,...done.has('klobouk')?['Do Vyškova vede ulička na východě.',['lines-sebestian',21.6,24,0.3]]:['Ještě ne. Něco tu mám udělat.',['lines-sebestian',19.08,21.56,7]])}}
 }
}
