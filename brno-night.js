// The night in the cell: the rosary with four prisoners, the good Samaritan in
// shadows, the pictures of Saint Roch, the Stations of the Cross and singing
// until the morning, then the way out with an eighth voice. The scenes play
// their recordings, every line cut out as [file, from, to, decibels].
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {jail,level,strawAt,caseAt} from './brno-jail.js'
import {doorstepSeat} from './bench.js?seat'
import {prisoners,seats,prays,blazej,vincek,ferda,matous} from './brno-prisoners.js'
import {rosary} from './brno-rosary.js'
import {shadows,stage} from './brno-shadows.js'
import {rochDialog} from './brno-roch.js'
import {phrases} from './brno-song.js'
import {guardName,inside as gate} from './brno-guard.js'
import {names} from './brno-friends.js'
import {talk,shoulder} from './brno-forenoon.js'
import {choice} from './summer-choice.js'
import {me} from './summer-scenes.js'
import {pictureMap} from './pictures.js'
import {glove} from './summer-hands.js'
import {rosaryModel} from './spring-find-models.js?carved'

const {sin,cos,PI,atan2,hypot,min,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
const {lojzik:lo,anezka:an}=names
export const haystack={
 title:'Noc ve stohu',where:'Na cestách',hint:'V šatlavě si složíš almárku na slámu.',
 lines:[
  [0,'Slámy se nebojím. Když mě ještě nikdo neznal, spával jsem ve stohu.'],
  [5.45,'V noci tam šustily myši a ráno mě budil mráz. Ale nad hlavou jsem měl celé nebe.'],
  [12.4,'A když mi pak lidé nabídli postel, stejně jsem si lehl na zem. Už jsem to jinak neuměl.']
 ],
 art:[[0,'haystack','Stoh v měsíčním světle, z něj kouká kraj almárky'],[1,'sky','V slámě pod hvězdami, na prsou kniha'],[2,'floor','Teplá světnice s postelí, a slamník na zemi']]
}
// The answer to Blažej. Three pictures that do not go into the album.
// Its lines come from three men, so each brings its own part of the recording.
const thieves=talk([me,'Mně jednou v noci odvedli zloději koně.',['memory-horses',0,3,2.4]],[vincek,'A chytils je?',['memory-horses',3.13,4.45,0]],[me,'Prosil jsem je, ať mi nechají aspoň jednoho. Vzali i toho.',['memory-horses',4.6,9.65,5.4]],
 [ferda,'A cos udělal?',['memory-horses',9.8,11.1,6]],[me,'Klekl jsem si a modlil se za ně.',['memory-horses',11.3,14.02,5.7]])
const told=thieves.lines.map(([at,who,,voice])=>[at,who,'',voice])
export const horses={
 title:'Zloději koní',label:'Šebestián vypráví',
 lines:thieves.lines.map(([at,who,text])=>[at,text,who]),
 art:[[0,'horses-night','Noční dvůr v Blažovicích, tmavé postavy vedou koně ze stáje'],[2,'horses-gate','Šebestián ve vratech s otevřenýma rukama, poslední kůň odchází'],[4,'horses-dawn','Prázdná stáj za svítání, Šebestián klečí na slámě']]
}
// What the fourteen stations are called.
const stations=['Odsouzen k smrti','Bere na sebe kříž','Padá poprvé','Potkává svou Matku','Šimon pomáhá nést kříž','Veronika podává roušku','Padá podruhé','Utěšuje plačící ženy','Padá potřetí','Vzali mu i šaty','Přibíjejí ho na kříž','Dal za nás život','V náručí své Matky','Uložen do hrobu']
const thanks={blazej:['Dám si ho do čepice. Tam mi neprší.',['thanks',0,3.1,-.8]],vincek:['Poprvé se těším do práce.',['thanks',3.12,5.1,1]],ferda:['První list, co jsem dneska vyhrál.',['thanks',5.12,7.65,-1.3]],matous:['Děkuju.',['thanks',7.7,8.9,5.5]]}

// The small holy pictures he gives away: a saint for each man, Our Lady for the
// lady on the square. The back is bare paper.
const gifts={
 blazej:['martin','Blažeji, svatý Martin dal půl pláště promrzlému žebrákovi. Ani tebe by neminul.',['gifts',0,6.62,2.8]],
 vincek:['joseph','Vincku, to je svatý Josef. Tesař. I on měl večer ruce plné třísek.',['gifts',6.78,12.58,1.5]],
 ferda:['peter','Ferdo, svatý Petr třikrát zapřel Ježíše. A Pán mu přece nechal klíče od nebe.',['gifts',12.74,19.05,6]],
 matous:['francis','Matouši, svatý František říkal lidem „Pokoj a dobro“. To ti přeju i já.',['gifts',19.27,25.39,4.6]]
}
const sheet=new T.PlaneGeometry(.08,.12)
export function smallPicture(id){
 const face=pictureMap(`journal-art/saint-${gifts[id]?.[0]??'mary'}.webp`,4)
 const m=new T.Mesh(sheet,new T.MeshStandardMaterial({map:face,roughness:.8}))
 // In the dim cell it is lighter than its paper, so that it can be read.
 m.material.color.setScalar(id?2:1.08)
 const back=new T.Mesh(sheet,new T.MeshStandardMaterial({color:0xe6d6b4,roughness:.9}))
 back.rotation.y=PI;m.add(back);m.visible=false;return m
}
// The card as its new owner sees it, a little above the middle of the screen,
// so that the subtitles stay below. The camera slowly comes closer.
const eye=new V(),onto=new V()
export function readPicture(cam,card,t){
 card.updateWorldMatrix(true,false)
 card.localToWorld(onto.set(0,-.045,0))
 card.localToWorld(eye.set(0,-.045,Math.max(.172,.073/cam.aspect)*(1-.012*min(t,6))))
 cam.position.copy(eye);cam.lookAt(onto)
}

export function night({play,touch,audio,light,done,has,refresh,store,early,day}){
 const {scene,cam,player,pos,shot,tell,close,scenes,spots}=play
 const {officer,tune}=day,{kase,cast}=early,{actors}=cast
 const cell=jail(scene),men=prisoners(play),{list,ids}=men
 const beadsGame=rosary({audio,touch}),shade=shadows({root:cell.root,audio,touch}),roch=rochDialog(touch,audio),ask=choice(touch,'Odchod')
 const over=shoulder(shot)
 let on=false,name='Večer',clock=0

 // ---- Going in hides the square, coming out brings it back.
 const keep=new Set([cell.root,player.root,officer.man.root,day.instrument.root,kase.root,...ids.map(id=>list[id].root)])
 let hidden=[]
 function enter(){
  on=true;hidden=scene.children.filter(o=>o.visible&&!o.isLight&&!keep.has(o));for(const o of hidden)o.visible=false
  light.shut();cell.root.visible=true;cell.shut();audio.outdoors(0)
  play.remark('rest',true);play.remark('run',true);play.remark('stone',true);play.remark('column',true)
 }
 function leave(){
  on=false;for(const o of hidden)o.visible=true;hidden=[]
  cell.root.visible=false;men.away();kase.hide();day.instrument.root.visible=false;player.root.userData.booksPacked=true
  shade.hide();audio.outdoors(1);light.set('rano')
 }
 const here=(x,z,yaw)=>{pos.set(x,level,z);player.root.rotation.y=yaw}
 const free=(x,z,yaw)=>{play.land(x,z,yaw);pos.y=level}
 // A camera in the cell. It never leaves the walls.
 const target=new V()
 function see(a,b,push=0,reach=1.45){shot([a[0],a[1]+level,a[2]],[b[0],b[1]+level,b[2]],push,reach);cell.keep(cam);cam.lookAt(target.set(b[0],b[1]+level,b[2]))}
 function post(x,z,yaw){
  officer.man.work(null);officer.man.stroll(null);officer.man.stand(x,z,yaw,false,level)
 }
 // Step across the threshold, pass the leading foot and bring it alongside.
 // Keep each support boot at its landing point while the hips advance.
 function crossThreshold(t){
  const man=officer.man,scale=man.root.scale
  const f=smoothstep(t,2.7,3.98),distance=.95*f
  const first=smoothstep(t,2.7,3.08),pass=smoothstep(t,3.1,3.58),last=smoothstep(t,3.6,3.98)
  const left=.475*(first+last),right=.95*pass
  const foot=(at,u)=>({x:0,z:(at-distance)/scale.z,yaw:0,lift:.074*sin(PI*u)})
  const weight=sin(PI*first)-sin(PI*pass)+sin(PI*last)
  man.stand(-4.5+distance,0,PI/2,false,level)
  man.work({feet:{'-1':foot(left,t<3.6?first:last),1:foot(right,pass)},
   tilt:.026*weight,twist:.32*(left-right),stoop:.05*sin(PI*f),
   drop:.042*sin(PI*f)+.018*Math.abs(sin(PI*(first+pass+last)))})
 }

 const fist=new V()
 // ---- A book in his right hand. The jointed hands take the colour of his skin.
 {
  const {geometry:{attributes:{color:c}},material}=player.fist,skin=new T.Color(0,0,0)
  for(let i=0;i<c.count;i++){skin.r+=c.getX(i)/c.count;skin.g+=c.getY(i)/c.count;skin.b+=c.getZ(i)/c.count}
  for(const name of ['loose','book'])player.lend(name,glove(-1,name,skin,material))
 }
 const wrist=new V(),wristTurn=new T.Quaternion(),turnA=new T.Quaternion(),turnB=new T.Quaternion(),frame=new T.Matrix4()
 const along=new V(),out=new V(),index=new V()
 // Fingers along u, the palm looks along n, both roughly, in the world.
 function handTurn(u,n,q){
  along.set(...u).normalize();out.set(...n).addScaledVector(along,-out.dot(along)).normalize()
  index.crossVectors(along,out)
  return q.setFromRotationMatrix(frame.makeBasis(out,along.negate(),index))
 }
 const palmAxis=new V(),fingerAxis=new V(),spine=new V()
 // The turn of a book held by its spine: its x runs against the fingers and its
 // y out of the palm.
 function bookIn(q,to){
  along.set(0,1,0).applyQuaternion(q);out.set(1,0,0).applyQuaternion(q);index.crossVectors(along,out)
  return to.setFromRotationMatrix(frame.makeBasis(along,out,index))
 }
 // The wrist of a hand that holds the edge of a book at the given point halfway
 // through its thickness, see the pose 'book' in summer-hands.js.
 const wristFor=(edge,q,to)=>to.copy(edge).addScaledVector(fingerAxis.set(0,-1,0).applyQuaternion(q),-.066).addScaledVector(palmAxis.set(1,0,0).applyQuaternion(q),-.036)
 // ---- His poses: on his knees with folded hands, a hand that looks for the hat.
 const knee={prayer:true,phase:3.12,sign:99,join:1,lean:0,release:1,instrument:null,case:null}
 const kneeling=(f=1,bow=.22,heading=player.root.rotation.y)=>Object.assign(knee,{heading,kneel:f,place:f,bow})
 const search={prayer:true,kneel:0,place:0,release:0,lean:0,sign:0,join:0,bow:0,instrument:null,case:null}
 const down=t=>kneeling(smoothstep(t,.1,1.5),.22*smoothstep(t,.8,1.7))

 // ---- Things: the loaf in six pieces, small pictures and the basket.
 const crust=new T.MeshStandardMaterial({color:0xa9682f,roughness:.9}),crumb=new T.MeshStandardMaterial({color:0xe6cfa2,roughness:1})
 const put=(g,m,parent=cell.root)=>{const o=new T.Mesh(g,m);o.visible=false;parent.add(o);return o}
 // A round country loaf dusted with flour and cut across the top. slice() is
 // the part of it between two angles, with crumb where it was broken.
 const baked=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
 function slice(from,length,w=.135,h=.082){
  const whole=length>6.2,parts=[new T.SphereGeometry(1,Math.ceil(length*6),16,from,length)]
  if(!whole)for(const end of [from,from+length]){
   const face=new T.PlaneGeometry(1,1,8,10),q=face.attributes.position
   for(let i=0;i<q.count;i++){const v=(q.getY(i)+.5)*PI,u=(q.getX(i)+.5)*sin(v),rough=.035*sin(i*7.3)*(u<.9);q.setXYZ(i,-cos(end)*u+sin(end)*rough,cos(v),sin(end)*u+cos(end)*rough)}
   parts.push(face)
  }
  const tone=new T.Color(),flour=new T.Color(0xe8d3ab),brown=new T.Color(0xa4602b),dark=new T.Color(0x7c431d),soft=new T.Color(0xead7ae)
  parts.forEach((g,k)=>{
   const p=g.attributes.position,c=new Float32Array(p.count*3)
   for(let i=0;i<p.count;i++){
    let [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];const out=hypot(x,z)
    const cut=min(Math.abs(x+z),Math.abs(x-z)),slash=(1-smoothstep(cut,.05,.17))*smoothstep(y,.35,.7)
    if(k)tone.copy(soft).lerp(brown,smoothstep(max(out,Math.abs(y)),.86,1)*.8).multiplyScalar(.93+.1*sin(i*3.7))
    else tone.copy(brown).lerp(dark,smoothstep(-y,.1,.5)).lerp(flour,.62*smoothstep(y,.35,.85)*(1-slash)).lerp(soft,.75*slash)
    c.set([tone.r,tone.g,tone.b],3*i)
    p.setXYZ(i,x*w,(y<0?max(y,-.42):y-.1*slash)*h*(1+.04*sin(5*atan2(x,z))),z*w*.95)
   }
   g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv');g.computeVertexNormals()
  })
  return parts.length>1?mergeGeometries(parts):parts[0]
 }
 const loaf=put(slice(0,2*PI),baked)
 // The two halves lie left and right of the hands that break the loaf.
 const halves=[slice(-PI/2,PI),slice(PI/2,PI)].map(g=>put(g,baked))
 const pieces=ids.concat('sebestian').map((id,i)=>{const o=put(slice(-.55,1.1).translate(.075,0,0),baked);o.userData.turn=i*1.7;return o})

 // Father's rosary from chapter I.
 const beadsOf=rosaryModel();beadsOf.visible=false;cell.root.add(beadsOf)
 const basket=new T.Group();basket.visible=false;cell.root.add(basket)
 {const b=new T.Mesh(new T.LatheGeometry([[0,0],[.13,0],[.16,.14],[.185,.3],[.172,.3],[0,.24]].map(p=>new T.Vector2(...p)),20),new T.MeshStandardMaterial({color:0xa98350,roughness:.95,side:T.DoubleSide}));basket.add(b)
  for(let i=0;i<6;i++){const o=new T.Mesh(loaf.geometry,baked);o.scale.setScalar(.62);o.position.set(.085*cos(i*1.05),.29+.02*(i%2),.085*sin(i*1.05));o.rotation.y=i;basket.add(o)}}

 // His challenge has been heard, whose objections he has answered already.
 let challenged=false
 const heard=new Set()

 // ---- What the cell looks like at each point of the story.
 const closedCase=open=>{player.root.userData.booksPacked=false;kase.show(caseAt[0],level,caseAt[1],PI/2,early.sold,open)}
 function state(){
  packed=false;challenged=false;heard.clear();beadsOf.visible=false
  men.seat();cell.shut();officer.man.away()
  const after=id=>done.has(id)
  name=after('pisen')?'Ráno':after('ruzenec')?'Noc':'Večer'
  cell.look(after('pisen')?'rano':after('ruzenec')?'noc':'vecer')
  cell.lamp.visible=after('ruzenec');cell.carry(null);cell.dim(after('krizky')?.45:after('roch')?.7:1)
  cell.draw(after('krizky')?14:0);cell.jug.visible=after('pisen');if(after('pisen'))floorJug()
  if(after('ruzenec')){closedCase(false)}
  if(after('pisen')){lay();cell.open();post(-4.75,.75,PI/2+.5)}
 }
 const floorJug=()=>cell.jug.position.set(-3.3,0,1.3)
 function lay(){
  for(const o of [loaf,...halves])o.visible=false
  pieces.forEach((o,i)=>{const id=ids[i],s=id&&seats[id];o.visible=!!s;if(s){o.position.set(s[0]-.34,.49,s[1]*.96);o.rotation.set(0,o.userData.turn,0)}})
 }

 // ---- Cameras of the talks.
 const at=id=>seats[id]
 const face={
  [blazej]:()=>see([.75,1.28,.05],[at('blazej')[0],1.02,-1.12]),[vincek]:()=>see([1.75,1.28,.1],[at('vincek')[0],1,-1.12]),
  [ferda]:()=>see([.75,1.3,-.15],[at('ferda')[0],1.05,1.1]),[matous]:()=>see([1.65,1.4,-.35],[at('matous')[0],1.14,1.08])
 }
 const wide=()=>see([-3.6,1.95,-1.35],[1.5,.85,.35],.008*play.time)
 const beds=()=>see([-.2,1.4,-.1],[2.4,.95,0],.008*play.time)
 // Laughing, or later a murmur of talking.
 // Three takes, or the voices made by the game until they are loaded.
 let laughing=null
 const hush=()=>{laughing?.(.35);laughing=null}
 function laugh(take=2,loud=1){hush();laughing=audio.voices?.effects.start('laugh-'+take);if(!laughing)for(const [j,hz] of [110,175,140].entries())for(let i=0;i<6;i++)audio.sing(hz*(1.35-.07*i),'a',.11,{delay:.1+i*.2+j*.09,level:.34*loud,side:.25*(j-1),size:j===1?1.05:.95})}
 const merry=n=>(n===blazej||n===vincek||n===ferda)&&Math.sin(clock*11+n.charCodeAt(0))>-.2

 // ---- Evening: the prisoners, the haystack, the rosary.
 const met=talk([ferda,'Podívejme! Přivedli nám svaťouška i s oltářem.',['jail-1',0,4.25,-2]],[me,'Svaťoušek. Toho slova jsem se kdysi bál víc než strašidla. Už ne.',['jail-1',4.3,10.15,2.3]],[vincek,'Za co sedíš, dědo? A kdo ti vzal boty?',['jail-1',10.25,13.1,3.5]],
  [me,'Za písničku. A boty v létě nenosím.',['jail-1',13.2,16.38,.8]],[ferda,'Za písničku! A kolik ti za ni dají? Rok?',['jail-1',16.42,20.8,-.5]],[me,'To ví Pán Bůh. A za co jste tu vy?',['jail-1',20.85,23.7,2.9]],[vincek,'Za bochník.',['jail-1',23.78,24.75,5]],
  [ferda,'Za karty. Prohrál jsem i kabát.',['jail-1',24.8,27.6,3.5]],[me,'Já taky jednou prohrál. Vím, jak je to potom zima.',['jail-1',27.63,31.2,1]],[blazej,'Mě berou vždycky, když nemám kde spát. A Matouš se popral. Ten ti nic neřekne.',['jail-1',31.25,38.33,.8]])
 // Blažej speaks about Matouš in the second half of his line.
 const aboutMatous=met.lines.at(-1)[0]+3.55
 const prayed=talk([me,'Pane Bože, tady to nejde jako doma. Zpívali tři a mě zavřeli.',['jail-2',.05,5.35,3.2]],[me,'Tak co tu mám dělat?',['jail-2',5.4,7.2,6]])
 const seeds=talk([me,'Jedno zrno padlo na cestu.',['jail-2',7.35,9.95,4.5]],[me,'Druhé na skálu.',['jail-2',10.05,11.65,7.5]],[me,'Třetí do trní.',['jail-2',11.75,13.25,8.5]],[me,'Až čtvrté do dobré půdy.',['jail-2',13.35,15.5,6]])
 const objection=talk([ferda,'A proč bychom tě měli poslouchat? Farář nejsi.',['ferda',0,3.45,-2.7]],[me,'Nejsem. Sedím na stejné slámě jako vy.',['ferda',3.6,7.1,1.3]],[ferda,'A co za to chceš? Nikdo nedělá nic za nic.',['ferda',7.15,11.2,.3]],
  [me,'Nic. Měl jsem dům a pole a prodal jsem je. Kdybych chtěl vydělat, sedím doma.',['ferda',11.27,18,-.9]],[ferda,'A k čemu ti to modlení bylo?',['ferda',18.08,20.2,4.3]],
  [me,'Když jsem prohrál peníze, táta se za mě nepřestal modlit. Dlouho jsem o to nestál. Jako ty teď.',['ferda',20.3,27.55,1.2]],[ferda,'A pomohlo to?',['ferda',27.62,28.95,7]],[me,'Karty už v ruce nemám. Jeho růženec ano.',['ferda',29,32.82,1]])
 const doubts=talk([vincek,'A pustí nás za to?',['vincek',.03,1.38,2.9]],[me,'Nepustí. Ani mě ne.',['vincek',1.4,3.72,4.5]],[vincek,'Tak k čemu to je?',['vincek',3.77,5.35,11.5]],
  [me,'Dveře ti to neotevře. Ale nebudeš za nimi sám.',['vincek',5.45,9.6,7]],[vincek,'Máma ani neví, kde jsem.',['vincek',9.9,11.87,8.5]])
 const lampLines=talk([guardName,'Tady máte světlo. Já mám dneska i noční.',['lamp',0,3.4,-3.5]],[guardName,'A za mě se modlit nemusíte.',['lamp',3.45,5.82,2.5]],[me,'Už se stalo.',['lamp',5.84,7.2,4]])
 const beadsAt=objection.lines.at(-1)[0]-.6
 const myFace=()=>see([-1.35,1.5,.5],[-2.75,1.42,0])
 let sound=0
 // The hatch with its latch, heard once each way.
 let ajar=false
 function hatch(on){
  cell.hatch=on?1:0
  if(on===ajar)return
  ajar=on
  if(!audio.voices?.effects.start('hatch',.01,on?[.04,1.3]:[2.2,3.75]))audio.lockSound(false)
 }
 const sounds=(t,...plan)=>{while(plan[sound]&&t>=plan[sound][0])plan[sound++][1]()}
 const since={}
 beadsGame.onjoin=id=>{since[id]=0}
 // Steps in the corridor come closer and stop.
 const doorstep=new V(-5.2,level,0);let paced=null
 beadsGame.onsteps=()=>{paced=0}
 function pace(dt){
  if(paced===null)return
  const before=paced;paced+=dt
  for(let i=0;i<4;i++)if(before<=i*.52&&paced>i*.52)audio.contact(doorstep,0,i%2?1:-1,.06,.35+.12*i,'steps-boots')
  if(paced>1.7)paced=null
 }
 beadsGame.onlaugh=()=>laugh(3,.4)
 beadsGame.ondone=()=>play.next()
 const straws=[[.04,.98],[1.16,2.17],[2.35,3.37],[3.55,4.7]]
 let rustled=0
 const rustle=(loud=1)=>audio.voices?.effects.start('straw',.02,straws[rustled++%4],loud)
 function join(dt){
  for(const id of beadsGame.joined){
   since[id]=(since[id]??9)+dt
   const wait=id==='blazej'?1.7:id==='matous'?1.1:.15,t=since[id]-wait
   if(t<0){if(id==='matous'){men.stand('matous',2.2,.45,-PI/2-.2)}}
   else men.kneel(id,min(1,t/1.5))
   // His knees reach the straw.
   if(t>=.7&&t-dt<.7)rustle()
  }
 }
 const kneelView=(id,name,a,b)=>since[id]!==undefined&&since[id]>(id==='blazej'?1.75:.2)?see(a,b):face[name]()
 const prayerViews={
  modlitba:()=>since.blazej===undefined?see([.45,1,-.55],[-.85,.86,.05]):see([.62,1.36,0],[-.85,.84,.05]),
  smich:()=>see([-.05,1.44,.68],[2.3,.95,0],.012*play.time%.05),
  spolu:()=>see([-1.85,1.65,-1.65],[.45,.7,.05]),
  vsichni:()=>see([-2.35,1.76,1.62],[.8,.7,0]),
  [blazej]:()=>kneelView('blazej',blazej,[-.05,1.2,.72],[.35,.84+.42*(1-smoothstep(since.blazej??9,1.9,3.1)),-.6]),
  vincek2:()=>kneelView('vincek',vincek,[.02,1.34,-.27],[.65,.8,.62]),
  [ferda]:()=>kneelView('ferda',ferda,[.1,1.05,.3],[1.45,.8,-.55]),
  ticho:()=>face[matous](),ticho2:()=>face[matous](),dvere:()=>guardLooks(),dvere2:()=>guardLooks(),
  [matous]:()=>see([.02,1.43,0],[1.75,.95+.35*(1-smoothstep(since.matous??0,1.1,2.4)),.35])
 }
 function allKneel(){for(const id of ids)men.kneel(id,1)}
 const guardLooks=()=>see([-2.75,1.55,.42],[-4,1.5,0])
 function hang(){cell.lamp.visible=true;cell.carry(null);cell.look('noc',1.2);if(!audio.voices?.effects.start('lantern',.01))audio.packSound()}
 // Matouš turns his broad back on everybody and later looks round.
 // Lean over the planted boots before lifting the hips. Each landing
 // records the centre and heading of the stance for that foot.
 function toWindow(t){
  const [sx,sz,start]=seats.matous,a=list.matous.root
  const lean=smoothstep(t,.06,.65),rise=smoothstep(t,.44,1.36)
  const turn=smoothstep(t,1.12,2.88),go=smoothstep(t,1.25,2.86)
  const yaw=lerp(start,PI/2,turn),c=cos(yaw),s=sin(yaw)
  const weight=.041*(sin(PI*smoothstep(t,1.1,1.69))-sin(PI*smoothstep(t,1.69,2.31))+sin(PI*smoothstep(t,2.31,2.92)))
  const x=lerp(sx+.38*a.scale.z*sin(start)*rise,3.35,go)+weight*c
  const z=lerp(sz+.38*a.scale.z*cos(start)*rise,.05,go)-weight*s
  const feet={}
  function plant(side,f,from,to){
   const dx=lerp(from[0],to[0],f)-x,dz=lerp(from[1],to[1],f)-z
   feet[side]={x:(c*dx-s*dz)/a.scale.x,z:(s*dx+c*dz)/a.scale.z,yaw:lerp(from[2],to[2],f)-yaw,lift:.074*sin(PI*f)}
  }
  const base=[sx+.38*a.scale.z*sin(start),sz+.38*a.scale.z*cos(start),start]
  const first=[2.92,.38,2.55],end=[3.35,.05,PI/2]
  if(t<2.31)plant(-1,smoothstep(t,1.26,1.69),base,first)
  else plant(-1,smoothstep(t,2.31,2.84),first,end)
  plant(1,smoothstep(t,1.73,2.28),base,end)
  const bend=lean*(1-smoothstep(t,.69,1.54)),stride=sin(PI*go)
  men.stand('matous',x,z,yaw,{feet,drop:(.76-doorstepSeat.height/a.scale.y)*(1-rise)+.056*stride,
   stoop:.38*bend+.06*stride,twist:-.17*sin(PI*turn),
   at:new V(4,level+1.79,0),heed:smoothstep(t,.86,1.96)})
 }
 function riseView(){
  const p=list.matous.root.position
  see([1.37,1.45,-.58],[p.x,lerp(.98,1.37,smoothstep(play.time,.44,1.36)),p.z])
 }
 const backView=()=>see([2,1.5,-.45],[3.35,1.4,.05],.01*play.time)
 // Where he stands with each of them and where the camera sees him from there.
 const talks={ferda:[[1.72,-.58],[2.3,1.35,.55]],vincek:[[2.35,.58],[3,1.35,-.6]],blazej:[[1.3,.55],[2.15,1.35,-.6]]}
 const stands=id=>{const [x,z]=talks[id][0],[sx,sz]=seats[id];here(x,z,atan2(sx-x,sz-z))}
 const facing=(id,name)=>who=>{if(who===me){const [[x,z],from]=talks[id];see(from,[x,1.42,z])}else face[who===undefined||who===null?name:who]()}
 const leaveTalk=id=>{heard.add(id);const [x,z]=talks[id][0];beadsOf.visible=false;free(min(x,1.6),z*.3,PI/2);refresh()}
 // He takes the rosary out and holds it up.
 function showBeads(at){
  const f=smoothstep(play.time,at,at+1.1),h=player.root.rotation.y,s=sin(h),c=cos(h)
  beadsOf.visible=f>.3
  fist.set(pos.x+(.2+.2*f)*s-.16*c,level+.95+.42*f,pos.z+(.2+.2*f)*c+.16*s)
  beadsOf.position.copy(fist).y-=level+.03;beadsOf.rotation.y=h+PI*.5
  if(f>0)player.reach(pos,fist,.04,0,h)
 }
 const lampFace=()=>see([-2.8,1.5,-.1],[-1.5,1.42,.35])
 scenes.cela=[
  {end:3.6,cut:'in',crowd:true,view:()=>see([2.9,1.75,.25],[-3.2,1.15,0],.01*play.time),begin(){sound=0;state();cell.open();here(-2.85,0,PI/2);post(-4.55,.1,PI/2);refresh()},
   act(dt,t){if(t>.7)cell.door=0;if(t>2)officer.man.away();sounds(t,[1.5,()=>audio.gateSound(true)],[2.6,()=>audio.lockSound(false)])}},
  {...met,end:met.end+.5,crowd:true,view:(who,t)=>who===me?myFace():who===blazej&&t>aboutMatous?face[matous]():t<1.6?wide():face[who]?.(),finish(){free(-2.6,.1,PI/2+.5)}}
 ]
 scenes.ruzenec=[
  {end:2.8,view:()=>see([-3.73,1.43,-.62],[-2.23,.85,1]),begin(){here(-2.13,.77,0);closedCase(false);sound=0},
   walk(){
    const t=play.time,swing=smoothstep(t,0,1.28),lower=smoothstep(t,1.22,2.24),release=smoothstep(t,2.28,2.78)
    const box=kase.root
    box.position.set(pos.x-.22*swing-.54*sin(PI*swing),level+(.93+.08*sin(PI*swing))*(1-lower),pos.z+lerp(-.26,.78,swing))
    box.rotation.set(.16*sin(PI*lower),PI/2,-.18*sin(PI*swing))
    fist.copy(box.position).y+=.69
    fist.lerp(target.set(pos.x-.26,level+.95,pos.z+.25),release)
    player.leanTo(pos,fist,0,.49*lower*(1-release),-.4)
    sounds(t,[.35,()=>audio.packSound('open')],[2.2,()=>{rustle(.7);audio.packSound('case-down')}])
   },finish(){closedCase(false)}},
  {memory:haystack,voice:['memory-haystack',0,18.4],end:19.8},
  {end:4.6,cut:'in',begin(){here(...prays,PI/2);cell.look('sero')},pose:t=>(search.heading=PI/2,search.phase=.6*smoothstep(t,.8,1.9)*(1-smoothstep(t,3.4,4.4)),search),view:()=>see([.55,1.55,-.5],[-.85,1.46,.05],.012*play.time)},
  {...prayed,end:prayed.end+1.9,silent:true,pose:down,view:()=>see([.3,1.05,-.6],[-.85,1.02,.05],.014*play.time)},
  {...seeds,end:seeds.end+.6,crowd:true,pose:()=>kneeling(),view:(who,t)=>face[[blazej,vincek,ferda,matous][seeds.lines.findLastIndex(([at])=>t>=at)]??blazej]()},
  {...talk([me,'Zdá se mi, že se málo modlíváte. Jinak byste se sem nedostali. Nuže, klekněte, pomodlíme se růženec.',['jail-2',15.62,22.78,.3]],[ferda,'Slyšeli jste ho? My a růženec!',['jail-2',22.8,26.75,-3.3]]),crowd:true,
   view:who=>who===me?see([.75,1.6,.45],[-.85,1.45,.05]):face[ferda]()},
  {end:2.8,crowd:true,singing:merry,begin(){laugh()},view:beds,finish:hush},
  // Nobody kneels. He stays on his feet and does not blink.
  {end:3.4,crowd:true,act:(dt,t)=>toWindow(t),view:riseView,finish(){toWindow(3.4);challenged=true;free(-.3,.1,PI/2);refresh()}}
 ]
 scenes['namitka-ferda']=[
  {...objection,end:objection.end+.6,crowd:true,
   begin(){stands('ferda');audio.packSound('page')},walk(){if(play.time>beadsAt)showBeads(beadsAt)},view:facing('ferda',ferda)},
  {end:2.8,crowd:true,begin(){beadsOf.visible=false},view:()=>see([1.25,1.32,.3],[1.66,.84,.86],.02*play.time),finish(){leaveTalk('ferda')}}
 ]
 scenes['namitka-vincek']=[{...doubts,end:doubts.end+1.6,crowd:true,
  begin(){stands('vincek')},view:facing('vincek',vincek),finish(){leaveTalk('vincek')}}]
 scenes['namitka-blazej']=[
  {...talk([blazej,'Nech nás, dědo. Kázat nám chodili jiní. A zloděj zůstal zlodějem.',['blazej-1',0,7.45,2.3]]),crowd:true,begin(){stands('blazej')},view:facing('blazej',blazej)},
  {memory:horses,end:thieves.end+1.2,view:()=>facing('blazej',blazej)(me),live:()=>told.findLast(([at])=>play.time>=at)},
  {end:3.4,crowd:true,cut:'in',act(dt,t){
    const glance=smoothstep(t,.6,2.15)
    men.stand('matous',3.35,.05,PI/2,{twist:.39*smoothstep(t,.94,2.4),at:new V(.3,level+1.4,-.8),heed:glance})
   },view:backView},
  {...talk([blazej,'Za zloděje?',['blazej-2',0,1.8,-2.4]],[me,'Mně vzali koně. Oni přišli o víc.',['blazej-2',1.95,5.25,4.7]],[blazej,'Za mě se nikdo nemodlil třicet let.',['blazej-2',5.38,8.6,-1]],[me,'Tak dneska ano.',['blazej-2',8.68,10.15,0]]),crowd:true,view:facing('blazej',blazej)},
  {...talk([me,'Klečet nikdo nemusí. Já se budu modlit a vy mi řekněte, za koho.',['blazej-2',10.22,15.58,-2]],[ferda,'Za můj kabát!',['blazej-2',15.62,17.25,-4]],[me,'Dobře. První zrno za Ferdův kabát.',['blazej-2',17.28,21,-1.3]]),crowd:true,begin(){heard.add('blazej');men.sit('matous');here(...prays,PI/2)},
   view:who=>who===me?see([.75,1.6,.45],[-.85,1.45,.05]):face[ferda]()},
  // They laugh again, but not at him.
  {end:2.2,crowd:true,singing:merry,begin(){laugh(1,.5)},view:beds,finish:hush},
  {end:2,silent:true,pose:down,crowd:true,view:()=>see([.6,1.2,-.75],[-.85,.95,.05])},
  {end:Infinity,mouse:true,crowd:true,silent:true,begin(){for(const k in since)delete since[k];document.body.classList.add('singing');beadsGame.start()},finish(){document.body.classList.remove('singing');beadsGame.stop();hush();allKneel()},
   visible:v=>beadsGame.visible(v),live:()=>beadsGame.cue(),singing:n=>beadsGame.laugh&&n!==ferda?merry(n):beadsGame.singing(n),pose:()=>kneeling(1,.22+.05*sin(clock*.8)),skip:'Přeskočit růženec',
   act(dt){beadsGame.update(dt);join(dt);pace(dt)},view:()=>prayerViews[beadsGame.view]?.()},
  {end:6.5,cut:'out',crowd:true,silent:true,begin(){allKneel();cell.look('noc',5)},pose:()=>kneeling(1,.4),view:()=>see([-3.1,1.76,1.65],[1.6,.96,-.05],.01*play.time),
   finish(){done.add('ruzenec');store();state();cell.lamp.visible=false}},
  {end:4.4,cut:'in',begin(){sound=0;here(-1.5,.35,-PI/2);cell.look('sero');post(-4.55,0,PI/2)},view:guardLooks,
   act(dt,t){hatch(true);sounds(t,[2.2,hang])},finish(){if(!cell.lamp.visible)hang()}},
  {...lampLines,end:lampLines.end+1.2,view:who=>who===me?lampFace():guardLooks(),finish(){hatch(false);officer.man.away();cell.look('noc');free(-1.6,.35,PI/2)}}
 ]

 // ---- Night: the Samaritan on the wall and Saint Roch.
 const lampHand=new V(),hands2=[new V(),new V()]
 function holdLamp(){
  men.stand('vincek',.75,-.75,-PI/2-.35,{hands:[men.local(Object.assign(list.vincek,{way:-PI/2-.35}),-.05,1.17,.42,hands2[0]),men.local(list.vincek,.07,1.2,.4,hands2[1])]})
  lampHand.copy(hands2[0]).y-=level+.01;cell.lamp.visible=true;cell.carry(lampHand)
 }
 function ears(up){
  const a=list.matous;a.way=PI+.5;const s=[-1,1].map(q=>men.local(a,q*lerp(.3,.1,up),lerp(.95,1.5,up),lerp(.2,.48,up)))
  men.stand('matous',.35,.35,PI+.5,{hands:s})
 }
 const wallView=()=>see([stage[0],1.5,.28],[stage[0],1.32,-2],0,1.72)
 function audience(){men.stand('ferda',-3.15,.55,2.5);sitAgain('blazej');here(-3,-.75,2.3);officer.man.away()}
 const sitAgain=id=>men.sit(id)
 let eared=9
 shade.onears=()=>{eared=0};shade.ondone=()=>play.next()
 const said=talk([matous,'Zastavil se.',['gospel-2',0,1.65,3.5]],[ferda,'Podívejme, Matouš mluví.',['gospel-2',1.68,4.3,.3]],[blazej,'Kolem mě taky chodí. Celý život.',['gospel-2',4.33,7.5,-2.5]],[me,'Já se zastavil, Blažeji.',['gospel-2',7.52,9.55,-.3]],
  [blazej,'To je fakt. Ale ty máš zamčeno.',['gospel-2',9.58,12.6,-2.3]],[me,'I tak. Zastavit se může každý. I ten, kdo sám nic nemá.',['gospel-2',12.62,17.7,-.3]])
 const group={
  [matous]:()=>see([-.75,1.6,-.9],[.35,1.58,.35]),[ferda]:()=>see([-2,1.55,-.45],[-3.15,1.42,.55]),[blazej]:face[blazej],
  [vincek]:()=>see([-.45,1.45,.1],[.75,1.33,-.75]),[me]:()=>see([-1.75,1.55,.1],[-3,1.46,-.75])
 }
 const reading=()=>see([-.98,1.5,-.12],[-2.35,.99,.76])
 scenes.stiny=[
  // He opens the door, draws the Gospel out by its spine, puts his palm under
  // it and only then lifts it off the shelf.
  {end:5.1,begin(){here(-2.2,.6,0);closedCase(false);kase.shelveGospel();scene.attach(kase.gospel);sound=0},
   view:()=>see([-3.6,1.3,.12],[-2.3,.79,1.12],.02*play.time),
   walk(){
    const t=play.time,book=kase.gospel,step=(a,b)=>smoothstep(t,a,b)
    const swing=1.95*step(.62,1.5);kase.swing(swing/2.05)
    // Over the free corner of the door, the fingers behind it.
    const follow=Math.min(swing,1.2),[hx,hz]=[caseAt[0]-.238,caseAt[1]-.16]
    handTurn([sin(.75*follow),-.35,cos(.75*follow)],[-.2*sin(follow),-1,-.35],wristTurn)
    const corner=[hx+.43*cos(follow)-.1*sin(follow),level+.72,hz-.43*sin(follow)-.1*cos(follow)]
    wrist.set(pos.x-.27,level+.86,pos.z+.2).lerp(target.set(...corner),step(0,.62))
    // Flat on the book, fingers over the spine. It comes halfway out.
    const pull=.125*step(1.95,2.45),over=step(1.12,1.8)
    spine.copy(kase.shelf('zpevnik'));spine.z-=.111+pull
    wristTurn.slerp(handTurn([.04,-.16,1],[0,-1,0],turnA),over)
    wrist.lerp(target.set(spine.x,spine.y+.052,spine.z-.115),over)
    // Out in front of the spine, the palm turns up and slides underneath.
    const turned=step(2.5,2.86),beneath=step(2.8,3.12),held=t>=3.12
    if(t>2.45){
     handTurn([.02,-.1,1],[1,.1,0],turnB);handTurn([0,-.04,1],[0,1,0],turnA)
     if(turned<.5)wristTurn.slerp(turnB,2*turned);else wristTurn.copy(turnB).slerp(turnA,2*turned-1)
     const back=step(2.45,2.72)
     wrist.lerp(target.set(spine.x-.03,spine.y-.03,spine.z-.2),back)
     wrist.lerp(wristFor(spine,turnA,target),beneath)
    }
    book.position.copy(spine);book.position.z+=.111;book.rotation.set(0,PI/2,0)
    // From now on the book goes with the hand: out, up and to his chest.
    if(held){
     const clear=step(3.16,3.62),lift=step(3.42,4.6)
     spine.z-=.13*clear;spine.y+=.03*clear-.012*sin(PI*step(3.12,3.42))
     wristTurn.copy(turnA).slerp(handTurn([.3,.12,.94],[-.08,1,-.42],turnB),lift)
     spine.lerp(target.set(pos.x-.2,level+1.06,pos.z+.3),lift)
     wristFor(spine,wristTurn,wrist)
     bookIn(wristTurn,book.quaternion)
     book.position.copy(spine).addScaledVector(fingerAxis.set(0,-1,0).applyQuaternion(wristTurn),.111)
    }
    const bow=.4*step(0,.62)+.14*over,rise=step(3.45,4.6)
    player.handle(pos,wrist,wristTurn,t<2.68?'loose':'book',0,bow*(1-rise),{twist:-.1,low:(step(0,.62)+over)/2*(1-rise)})
    sounds(t,[.62,()=>audio.packSound('open')],[1.97,()=>audio.packSound('page')])
   }},
  {...talk([me,'Myslím, že také málo chodíváte na kázání. Tak vám přečtu evangelium, které se četlo minulou neděli.',['gospel-1',0,7.45,.8]],[vincek,'A je to dlouhé?',['gospel-1',7.5,9.4,2.5]],[me,'Je o člověku, kterého okradli. A o třech, kteří šli kolem.',['gospel-1',9.72,14.65,.8]]),crowd:true,begin(){here(-2.1,.45,PI/2+.15)},
   walk(){
    const book=kase.gospel,h=PI/2+.15
    book.position.set(pos.x+.38,level+1.2+.008*sin(play.time*1.7),pos.z+.02)
    book.rotation.set(-.7,h,0,'YXZ')
    // At its lower right corner, the thumb on the cover.
    spine.set(-.1,0,-.075).applyQuaternion(book.quaternion).add(book.position)
    index.set(.8,0,.6).applyQuaternion(book.quaternion);palmAxis.set(0,1,0).applyQuaternion(book.quaternion)
    handTurn(index.toArray(),palmAxis.toArray(),wristTurn)
    player.handle(pos,wristFor(spine,wristTurn,wrist),wristTurn,'book',h,.05)
   },finish(){kase.gospel.visible=false},view:who=>who===me?reading():face[vincek]()},
  {end:2.6,cut:'in',crowd:true,begin(){audience();shade.light(true);ears(0)},act:holdLamp,view:wallView},
  {end:Infinity,mouse:true,crowd:true,begin(){document.body.classList.add('singing');eared=9;shade.start()},finish(){document.body.classList.remove('singing');shade.stop()},visible:v=>shade.visible(v),
   live:()=>shade.cue(),skip:'Přeskočit příběh',act(dt){holdLamp();eared+=dt;shade.update(dt);ears(shade.act<3?0:smoothstep(eared,.5,1.9))},
   view:()=>shade.phase==='usi'&&eared<2.3?group[matous]():wallView()},
  {...said,end:said.end+.4,crowd:true,act:holdLamp,view:who=>(group[who]??wallView)(),finish(){shade.hide();done.add('stiny');store();cell.carry(null);men.seat();refresh()}},
  {end:4,begin(){here(-1.4,.3,PI/2);post(-4.52,0,PI/2);hatch(true)},view:()=>see([-2.6,1.6,.3],[-4.1,1.55,0],.02*play.time),finish(){hatch(false);officer.man.away()}}
 ]
 const confession=talk([vincek,'Tak on seděl taky? A nic neudělal?',['roch-2',0,2.95,8.5]],[me,'Nic. A pět let se za ty druhé modlil.',['roch-2',2.97,6.55,4.2]],[vincek,'Já ten bochník vzal, strýčku. Doma jsou čtyři malí.',['roch-2',6.6,10.62,12.5]],[me,'Vím, že to tíží. Až tě pustí, řekni to pekaři a odpracuj mu ho.',['roch-2',10.67,16.43,3.3]])
 const roch1=[{...talk([me,'A teď život svatého, jehož památka je dnes. Abyste měli příklad, jak máme na světě žít. Vincku, pomůžeš mi?',['roch-1',0,9.95,.2]],[vincek,'Já? Já neumím číst.',['roch-1',10.02,12.68,1.5]],[me,'Ale vidět umíš. Srovnej ty obrázky.',['roch-1',12.75,16.1,-1.6]]),crowd:true,
   begin(){here(1.95,-.25,PI-.85)},view:who=>who===vincek?see([2.95,1.4,.1],[at('vincek')[0]-.12,1.02,-1.12]):see([3.05,1.45,-.5],[1.95,1.42,-.25])},
  {game:{get open(){return roch.open},show(){roch.ask(()=>play.next())}}},
  {...confession,end:confession.end+.6,crowd:true,
   view:who=>who===vincek?see([2.95,1.4,.1],[at('vincek')[0]-.12,1.02,-1.12]):see([3.05,1.45,-.5],[1.95,1.42,-.25]),finish(){done.add('roch');store();cell.dim(.7);closedCase(false);refresh();free(.9,.1,-PI/2)}}]
 scenes.stiny.push(...roch1);scenes.roch=roch1

 // The cards stay on the floor while the prisoners follow the Passion.
 const ui=document.createElement('section')
 ui.id='stations';ui.hidden=true;ui.setAttribute('aria-label','Křížová cesta')
 ui.innerHTML=`<header><span>Křížová cesta</span><button class="skip">Přeskočit</button></header>
  <div class="stationTrail"></div><h2></h2><div class="hand"></div>
  <footer><span role="status"></span><button class="advance"></button></footer>`
 document.body.append(ui)
 const hand=ui.querySelector('.hand'),trail=ui.querySelector('.stationTrail'),title=ui.querySelector('h2')
 const advance=ui.querySelector('.advance'),hint=ui.querySelector('[role=status]')
 const art=name=>'journal-art/stations/'+name+'.webp'
 const faces=stations.map((_,i)=>art(String(i+1).padStart(2,'0')))
 // Small rounds fit a phone, and no round holds two of the nearly identical falls.
 const groups=[[0,4],[4,8],[8,11],[11,14]],falls=2
 let round,phase,elapsed,picked,misses,dragged=false
 const cards=()=>[...hand.querySelectorAll('.card')],loose=()=>cards().filter(c=>!c.disabled)
 const placeOf=c=>+c.parentNode.dataset.place
 const explain=()=>hint.textContent='Seřaď obrázky, jak šly za sebou. Přetáhni jeden na druhý, nebo na oba postupně ťukni.'
 function pick(c){picked?.classList.remove('picked');picked?.setAttribute('aria-pressed','false');picked=c;c?.classList.add('picked');c?.setAttribute('aria-pressed','true')}
 const calm=matchMedia('(prefers-reduced-motion:reduce)')
 // Two pictures change places. They pass each other in an arc, the one the
 // player moved on top, and both glow for a while where they have landed.
 function swap(a,b){
  if(a===b||a.disabled||b.disabled)return
  const from=[a,b].map(c=>c.getBoundingClientRect()),pa=a.parentNode,pb=b.parentNode,focus=document.activeElement
  for(const c of [a,b]){for(const run of c.getAnimations())run.cancel();c.classList.remove('landed');c.style.transform=''}
  pa.append(b);pb.append(a);audio.packSound('card')
  // Whatever has come to its own place stays there. It is locked at once and
  // gets its tick when it lands.
  const right=[a,b].filter(c=>+c.dataset.id===placeOf(c))
  for(const c of right)c.disabled=true
  if(focus===a||focus===b)(focus.disabled?loose()[0]:focus)?.focus({preventScroll:true})
  if(right.length){misses=0;hint.textContent='Správně: '+right.map(c=>`${placeOf(c)+1}. ${stations[c.dataset.id]}`).join(', ')+'.'}
  else if(++misses<3)hint.textContent=`Vyměněno: ${stations[a.dataset.id]} a ${stations[b.dataset.id]}.`
  else{const next=Math.min(...loose().map(placeOf));hint.textContent=`${next+1}. zastavení: ${stations[next]}.`}
  let rang=false
  const settle=c=>{
   if(!c.isConnected||c.classList.contains('right'))return
   c.classList.add('right');c.setAttribute('aria-label',`${placeOf(c)+1}. zastavení, ${stations[c.dataset.id]}, na svém místě`)
   trail.children[placeOf(c)].classList.add('done')
   if(!rang){rang=true;audio.discovery(true)}
   if(!loose().length&&cards().every(c=>c.classList.contains('right'))&&phase==='choose'){phase='done';elapsed=0}
  }
  ;[a,b].forEach((c,i)=>{
   const r=c.getBoundingClientRect(),dx=from[i].left-r.left,dy=from[i].top-r.top,far=Math.hypot(dx,dy)
   const glow=()=>{if(c.disabled)settle(c);else if(c.isConnected)c.classList.add('landed')}
   if(calm.matches||far<2){glow();return}
   const side=(i?-.16:.16)/far*Math.min(far,r.width),bow=far>r.width*.6?1:0
   const run=c.animate([
    {transform:`translate(${dx}px,${dy}px)`,zIndex:3-i},
    {transform:`translate(${dx/2+dy*side*bow}px,${dy/2-dx*side*bow}px) scale(${1+(i?-.06:.06)*bow})`,zIndex:3-i},
    {transform:'none',zIndex:3-i}],{duration:T.MathUtils.clamp(far*2.2,180,620),easing:'ease-in-out'})
   run.onfinish=glow
  })
 }
 function card(id){
  const c=document.createElement('button'),img=new Image(),name=document.createElement('span')
  c.type='button';c.className='card';c.dataset.id=id;c.setAttribute('aria-pressed','false')
  img.alt='';img.src=faces[id];img.draggable=false;name.textContent=stations[id];c.append(img,name)
  c.onanimationend=()=>c.classList.remove('landed')
  // Where the drag began, the places as they lay then and the one aimed at.
  let start=null,places=[],aim=null
  // The other picture moves over at once, so the swap shows before the drop.
  function aimAt(to){
   if(aim===to)return
   if(aim){aim.slot.classList.remove('aim');aim.card.style.transform=''}
   aim=to
   if(aim){
    const own=places.find(p=>p.card===c)
    aim.slot.classList.add('aim')
    aim.card.style.transform=`translate(${own.x-aim.x}px,${own.y-aim.y}px)`
   }
  }
  function letGo(){start=null;c.classList.remove('held');c.parentNode.classList.remove('source');hand.classList.remove('sorting')}
  c.onclick=()=>{
   if(dragged){dragged=false;return}
   if(phase!=='choose')return
   if(!picked){pick(c);hint.textContent='A teď ťukni na obrázek, se kterým si vymění místo.';return}
   const other=picked;pick(null)
   if(other===c)explain();else swap(other,c)
  }
  c.onpointerdown=e=>{dragged=false;if(phase==='choose'&&e.isPrimary&&e.button===0){start=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}}
  c.onpointermove=e=>{
   if(!start)return
   const dx=e.clientX-start[0],dy=e.clientY-start[1]
   if(!dragged&&Math.hypot(dx,dy)<8)return
   if(!dragged){
    dragged=true;pick(null)
    for(const o of loose()){for(const run of o.getAnimations())run.cancel();o.classList.remove('landed')}
    places=loose().map(o=>{const r=o.getBoundingClientRect();return {card:o,slot:o.parentNode,x:r.left,y:r.top,w:r.width}})
    c.classList.add('held');c.parentNode.classList.add('source');hand.classList.add('sorting')
   }
   c.style.transform=`translate(${dx}px,${dy}px) rotate(1.5deg) scale(1.04)`
   const own=places.find(p=>p.card===c),away=p=>Math.hypot(p.x-own.x-dx,p.y-own.y-dy)
   const near=places.reduce((a,b)=>away(b)<away(a)?b:a)
   aimAt(near!==own&&away(near)<near.w?near:null)
  }
  c.onpointerup=()=>{
   if(!start)return
   const over=aim?.card
   if(over){
    aim.slot.classList.remove('aim');aim=null
    // Measure before the classes go, the pictures slide on from there.
    const slot=c.parentNode;swap(c,over);slot.classList.remove('source');letGo()
   }else{letGo();c.style.transform=''}
  }
  c.onpointercancel=()=>{aimAt(null);if(start)letGo();c.style.transform='';dragged=false}
  // The arrows move a picture to the nearest place that is still open.
  c.onkeydown=e=>{
   dragged=false
   const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!step||phase!=='choose')return
   e.preventDefault();const open=loose(),to=open[open.indexOf(c)+step];if(to){pick(null);swap(c,to)}
  }
  return c
 }
 function deal(){
  for(let i=0;i<3;i++)setTimeout(()=>audio.packSound('card'),150*i)
  const [from,to]=groups[round],ids=stations.map((_,i)=>i).slice(from,to)
  phase='choose';ui.dataset.phase=phase;pick(null);misses=0
  title.textContent=`${from+1}. až ${to}. zastavení`;explain()
  // Every picture starts away from its place.
  let mixed;do{mixed=ids.slice().sort(()=>Math.random()-.5)}while(mixed.some((id,i)=>id===ids[i]))
  hand.dataset.count=ids.length
  hand.replaceChildren(...ids.map((place,i)=>{
   const slot=document.createElement('div'),n=document.createElement('div')
   slot.className='place';slot.dataset.place=place;n.textContent=place+1+'.';slot.append(n,card(mixed[i]));return slot
  }))
  advance.hidden=true
 }
 function complete(){
  const end=groups[round][1]
  phase='view';elapsed=0;ui.dataset.phase=phase;audio.packSound('page')
  for(let i=0;i<end;i++)trail.children[i].classList.add('done')
  // Each cross is two strokes of charcoal on the wall.
  cell.draw(end);hint.textContent=''
  if(!audio.voices?.effects.start('charcoal',.02,[1.51,4.74],.8))audio.packSound('charcoal')
  advance.textContent=round===groups.length-1?'Dokončit':'Další zastavení'
  advance.hidden=round===falls
  if(!advance.hidden)advance.focus({preventScroll:true})
 }
 function proceed(){
  if(phase==='bundle')return deal()
  if(phase!=='view'||advance.hidden)return
  if(++round===groups.length)return play.next()
  deal()
 }
 advance.onclick=proceed
 ui.querySelector('.skip').onclick=()=>play.next()
 const passion=talk([me,'Teď půjdeme s Pánem Ježíšem. Čtrnáct zastavení.',['stations',0,4.08,6.3]],[ferda,'Kam bys chtěl chodit? Je tu osm kroků.',['stations',4.1,7.32,.5]],[me,'Stačí. On taky nešel daleko. A šel to za nás.',['stations',7.34,11.65,6.5]])
 // Once the round with the third fall is in order.
 const fell=[0,me,'Třikrát upadl, Ferdo.',['stations',11.9,13.72,5.7]],rose=[0,me,'A třikrát vstal.',['stations',13.82,15.35,5.3]]
 scenes.krizky=[
  {...passion,end:passion.end+.5,crowd:true,
   begin(){here(-.6,.1,PI/2)},view:who=>who===me?see([.65,1.55,-.4],[-.6,1.45,.1]):face[ferda]()},
  {end:Infinity,mouse:true,crowd:true,
   begin(){
    round=0;phase='bundle';ui.dataset.phase=phase;ui.hidden=false
    for(const src of faces){const img=new Image();img.src=src}
    here(-2.14,.73,0);closedCase(true);audio.packSound('case-open')
    title.textContent='Čtrnáct zastavení';hint.textContent='';advance.hidden=false;advance.textContent='Rozvázat balíček'
    trail.replaceChildren(...stations.map(()=>document.createElement('i')))
    const pack=document.createElement('button'),img=new Image();pack.type='button';pack.setAttribute('aria-label','Rozvázat balíček');img.alt='';img.src=art('cards_bundle');pack.append(img);pack.onclick=proceed;hand.replaceChildren(pack)
   },
   act(dt){
    // A moment for the last tick before the crosses.
    if(phase==='done'&&(elapsed+=dt)>.9)complete()
    if(phase==='view'&&round===falls){
     elapsed+=dt
     if(elapsed>=3.65&&advance.hidden){advance.hidden=false;advance.focus({preventScroll:true})}
    }
   },
   live:()=>phase==='view'&&round===falls&&elapsed<3.65?elapsed<1.92?fell:rose:undefined,
   press:proceed,visible(v){ui.hidden=!v},
   view:()=>see([-3.73,1.43,-.62],[-2.23,.85,1]),
   finish(){phase='';ui.hidden=true;closedCase(false);cell.draw(14)}},
  {end:3,cut:'out',crowd:true,begin(){here(-1.4,.3,PI)},view:()=>see([-.5,1.62,1.5],[-.75,1.3,-2],.01*play.time,1.1),
   finish(){done.add('krizky');store();state();refresh();free(-1.4,.3,PI/2)}}
 ]

 // ---- Before the dawn: the song without an aim, the key, the bread.
 // The men know it from the window, he sang it on the square. Each of them
 // starts the phrase that lies best in his voice.
 const rounds=[
  {phrase:0,lead:matous,view:'zpev3'},{phrase:1,lead:ferda,view:'zpev4',after:[[guardName,'Abyste neochraptěl.','dvirka',['night-song',.05,2.1,1.3]]]},
  {phrase:2,lead:vincek,view:'zpev2'},{phrase:3,lead:blazej,view:'zpev1'},{together:true,view:['zpev5','zpev2','zpev1']},{together:true,view:['zpev4','zpev3','zpev5']}
 ]
 const songViews={
  hra:()=>see([.35,1.02,-.7],[-.85,.72,.05]),
  zpev1:()=>face[blazej](),zpev2:()=>see([-.4,1.3,.1],[2.3,.95,-.1]),zpev3:()=>face[matous](),zpev4:()=>see([-2.6,1.55,-1],[1,.85,.1]),zpev5:()=>see([-3.3,1.5,.6],[3.6,1.55,0],.004*play.time%.1),
  dvirka:guardLooks,okno:()=>see([.2,1.35,.3],[3.9,1.75,0],.02*play.time)
 }
 let passed=false,lit=0,torn=false
 const doorTalk={[guardName]:()=>see([-2.35,1.5,-.55],[-3.55,1.5,0]),[me]:()=>see([-2.35,1.15,.55],[-.85,.98,.05])}
 const bread=talk([lo,'Chleba pro šatlavu. Od mistra… Strýčku! Vy jste tady?',['bread',0,5.4,4.5]],[vincek,'Ty jsi od pekaře? Ten bochník minulý týden… to jsem vzal já.',['bread',5.42,10.75,6.8]],[lo,'To jsi byl ty? Mistr z toho byl celý červený!',['bread',10.78,14.85,2.8]],
  [vincek,'Řekni mu, že ho odpracuju. Jen… neumím ani číst.',['bread',14.88,18.85,3.4]],[lo,'Já taky skoro ne. Ale mám slabikář. Naučíme se to spolu.',['bread',18.86,23.24,3.7]])
 // The constable needs a while: he looks at the men in silence, then gives in.
 const waking=talk([guardName,'Pane Kubínku. Je ráno, můžete jít po svých.',['morning',0,3.62,-2.2]],[me,'Bylo to dobře, že jste mě sem zavřel. Prosím vás, nechte mě tu ještě chvíli.',['morning',3.65,9.13,2.2]],[guardName,'Cože? Sem se lidé dobrovolně nehlásí.',['morning',9.15,12.72,-3.8]],
  [me,'Sám Pán Bůh to tak dopustil, aby tito lidé přece jednou na něj vzpomněli.',['morning',12.72,18.2,3]])
 const silent=waking.end-.2,givesIn=silent+4.2
 let heel=0
 const boyAt=[.35,.05,1.92],lads=[1.45,-.35,-1.22]
 // He carries the basket in front of him. right is where his free hand goes
 // instead of the rim, eyes what he looks at.
 let right=null,eyes=null
 const rim=[new V(),new V()]
 function boy(x,z,yaw,walked=null){
  const a=actors.lojzik;a.way=yaw;a.stand(x,z,yaw,false,level);if(walked===null)a.walk(0,0);else a.walk(walked*PI/.5,1)
  basket.visible=true;basket.position.copy(men.local(a,.03,.56,.33)).y-=level;basket.rotation.y=yaw
 }
 play.extras.push(()=>{
  if(!basket.visible||!on)return
  const a=actors.lojzik
  men.local(a,-.165,.8,.31,rim[0]);men.local(a,.215,.8,.31,rim[1])
  a.hands([right??rim[0],rim[1]],1);a.gaze(eyes,eyes?.46:0)
 })
 function boyLeaves(){const a=actors.lojzik;right=eyes=null;a.hands(null);a.gaze(null);a.away();basket.visible=false}
 const vincekUp=(work=null,where=lads)=>men.stand('vincek',...where,work&&{...work,softLook:true,stoop:.055+(work.stoop??0)})
 // Bread between two people: k is 0 in the hands of the giver, 1 in the lap of
 // the man who takes it, and half way both of them hold it.
 const lap=id=>{const a=list[id],size=a.root.scale.y;a.way=seats[id][2];return men.local(a,0,.86*size,.36*size)}
 const middle=new V(),palmOf=new V(),others=new V(),toMan=new V()
 // Vincek offers it with the hand on the side s, right -1 or left 1.
 function share(id,s,t){
  const piece=pieces[ids.indexOf(id)],a=list[id],v=list.vincek
  const offer=smoothstep(t,.1,.85),take=smoothstep(t,.45,1.2),leave=smoothstep(t,1.4,1.95),pull=smoothstep(t,1.5,2.3)
  const from=men.local(v,s*.13,1.04,.3),end=lap(id)
  toMan.copy(end).sub(from);middle.copy(from).lerp(end,.5).setY(level+1.02)
  palmOf.copy(from).lerp(middle,offer).lerp(end,pull)
  piece.visible=true;piece.position.copy(palmOf).setY(palmOf.y-level);piece.rotation.set(0,v.way+PI/2+(s>0?PI:0)*(1-offer),0)
  toMan.setY(0).normalize()
  // Both palms under it, each on the side of its own man.
  const his=palmOf.clone().addScaledVector(toMan,.055);his.y-=.045
  const near=men.local(a,.14,.84*a.root.scale.y,.34*a.root.scale.y)
  const reach=smoothstep(t,.32,1.22),settle=smoothstep(t,1.38,2.4)
  a.work({only:'arms',softLook:true,stoop:.16*reach-.095*settle,twist:(id==="ferda"?-.06:id==="matous"?.13:.06)*reach*(1-settle),hands:[his,near.lerp(his.clone().add(men.local(a,.09,0,0,others)).sub(a.root.position).setY(his.y),pull)],grip:take,roll:[1.2*take,1.2*pull],at:pull>.6?palmOf.clone():palmOf.clone().lerp(men.local(v,0,1.5,0,others),pull<.05?.5*(1-offer):0),heed:smoothstep(t,.2,.8)})
  const own=middle.addScaledVector(toMan,-.06);own.y-=.045
  return from.addScaledVector(toMan,-.05).setY(from.y-.045).lerp(own,offer*(1-leave))
 }
 const rest=s=>men.local(list.vincek,s*.16,.95,.24)
 const breadViews={[lo]:()=>see([1.25,1.4,.55],[boyAt[0],.98,boyAt[1]]),[vincek]:()=>see([.2,1.45,.45],[lads[0],1.36,lads[1]])}
 scenes.pisen=[
  {end:2.6,silent:true,view:()=>see([.35,1.2,-.8],[-.85,.9,.05]),begin(){here(...prays,PI/2);cell.look('noc');player.root.userData.booksPacked=false},pose:down},
  {end:Infinity,mouse:true,crowd:true,silent:true,singing:tune.singing,live:()=>tune.cue(),pose:()=>day.playing(PI/2),
   begin(){document.body.classList.add('singing');passed=false;lit=0;tune.start(rounds,ids.map(id=>list[id].name))},
   finish(){document.body.classList.remove('singing');tune.stop();cell.look('svitani');hatch(false);officer.man.away();cell.jug.visible=true;floorJug()},
   visible:v=>tune.visible(v),get skip(){return tune.mode==='listen'?'Dál':'Přestat hrát'},
   press(){if(tune.mode==='listen')tune.skip();else play.next()},
   view:()=>(tune.free?songViews.okno:songViews[tune.view]??songViews.hra)(),
   walk(dt){
    day.during(dt);tune.update(dt)
    if(tune.round>=3&&!lit){lit=1;cell.look('svitani',26)}
    if(tune.view==='dvirka'){
     if(!passed){passed=true;post(-4.55,0,PI/2);hatch(true)}
     cell.jug.visible=true;cell.jug.position.set(-3.82,1.425,0)
    }else if(passed===true){passed='gone';hatch(false);officer.man.away();floorJug()}
    if(tune.free&&tune.idle>5)play.next()
   }},
  {end:4,begin(){sound=0;cell.look('svitani');hatch(false)},pose:()=>day.playing(PI/2),view:()=>see([-1.1,1.55,-.6],[-3.9,1.2,.05],.01*play.time),
   act(dt,t){sounds(t,[.2,()=>audio.lockSound(true)],[1.4,()=>audio.lockSound(false)],[2.1,()=>{audio.gateSound(false);cell.door=1;post(-4.5,0,PI/2)}]);if(t>2.7)crossThreshold(t)},
   finish(){cell.open();day.instrument.root.visible=false}},
  {lines:[...waking.lines,[silent,null,''],[givesIn,guardName,'Tak chvíli. Než přijde pan komisař.',['morning',20.1,23.4,2.7]]],end:givesIn+3.9,crowd:true,
   begin(){here(...prays,-PI/2);post(-3.55,0,PI/2)},pose:()=>kneeling(1,.05,-PI/2),view:(who,t)=>t>silent+1.2&&t<givesIn?see([-.2,1.5,-.75],[-3.4,1.25,.05],.012*(t-silent-1.2)):doorTalk[who??guardName]?.()},
  {end:3.4,cut:'in',crowd:true,begin(){heel=0;right=eyes=null;cell.look('rano');here(-2.5,-.75,PI/2);post(-4.75,.75,PI/2+.5);vincekUp()},view:()=>see([2.6,1.6,.55],[-1.6,1,0],.01*play.time),
   act(dt,t){const f=smoothstep(t,.2,2.9),x=lerp(-4.4,boyAt[0],f);boy(x,boyAt[1],lerp(PI/2,boyAt[2],smoothstep(t,2.5,3.1)),f<.99?x:null)
    if(f*10>heel+.35)audio.contact(actors.lojzik.root.position,PI/2,heel++%2?1:-1,.06,.56+.22*f)
   }},
  {...bread,end:bread.end+.6,crowd:true,begin(){boy(...boyAt);vincekUp()},view:who=>breadViews[who]?.()},
  // Lojzík takes a loaf out of the basket and Vincek receives it in both hands.
  {end:4.3,crowd:true,begin(){boy(...boyAt);basket.children[1].visible=false},view:()=>see([.62,1.42,1.12],[.93,1,-.2],.012*play.time),
   act(dt,t){
    const v=list.vincek,a=actors.lojzik
    const dip=smoothstep(t,.15,.75),lift=smoothstep(t,.85,1.45),offer=smoothstep(t,1.35,2.15),ready=smoothstep(t,1.2,2.05),leave=smoothstep(t,2.75,3.3),pull=smoothstep(t,2.9,3.8)
    const inside=men.local(a,.02,.86,.33),up=men.local(a,-.03,1.08,.36),between=men.local(a,-.02,1.06,.6),chest=men.local(v,0,1.08,.31)
    const at=inside.clone().lerp(up,lift).lerp(between,offer).lerp(chest,pull),way=lerp(boyAt[2],lads[2]+PI,pull)
    loaf.visible=t>.7;loaf.position.copy(at).setY(at.y-level);loaf.rotation.set(0,way,0);loaf.scale.setScalar(lerp(.62,1,lift))
    // His small hand carries it from below, on his own side.
    const under=at.clone().add(men.local(a,-.02,-.05,-.055,others).sub(a.root.position)).setY(at.y-.052)
    right=rim[0].clone();men.local(a,-.165,.8,.31,right);right.lerp(under,dip*(1-leave))
    eyes=at.clone().lerp(men.local(v,0,1.5,0),smoothstep(t,2.55,3.55))
    vincekUp({stoop:.1*ready*(1-pull),hands:[-1,1].map(s=>at.clone().add(men.local(v,s*.115,0,-.02,others).sub(v.root.position)).setY(at.y-.045)),grip:ready,roll:1.2,at:men.local(a,0,1.3,0).lerp(at,smoothstep(t,.55,1.45)),heed:smoothstep(t,0,.6)})
   },finish(){right=eyes=null}},
  // He breaks it in two.
  {end:3.1,crowd:true,begin(){loaf.scale.setScalar(1);torn=false},view:()=>see([.72,1.36,.32],[1.42,1.14,-.33],.012*play.time),
   act(dt,t){
    // The crust cracks a second into the recording.
    if(t>.45&&!torn){torn=true;audio.voices?.effects.start('bread-tear',.02)}
    const v=list.vincek,raise=smoothstep(t,.1,.7)*(1-smoothstep(t,1,1.5)),grab=smoothstep(t,.75,1.25),strain=smoothstep(t,1.15,1.5),apart=smoothstep(t,1.5,2.15)
    const at=men.local(v,0,1.08+.1*raise,.31-.05*raise),q=lads[2],broken=t>1.45
    loaf.visible=!broken;loaf.position.copy(at).setY(at.y-level);loaf.rotation.set(.12*raise,q,0,'YXZ')
    halves.forEach((o,i)=>{const s=i?1:-1,p=men.local(v,s*.075*apart,1.08+.015*apart,.31);o.visible=broken;o.position.copy(p).setY(p.y-level);o.rotation.set(.1*apart,q,-s*.85*apart,'YXZ')})
    const shake=broken?0:.004*sin(t*55)*strain
    vincekUp({stoop:.065*strain*(1-apart)-.035*smoothstep(t,2.35,3.1),hands:[-1,1].map(s=>men.local(v,s*(lerp(.115,.135,grab)+.085*apart)+shake,at.y-level-lerp(.045,.012,grab),.3)),roll:lerp(1.2,.65,grab),at:at.lerp(men.local(v,.1,1.35,1.2),smoothstep(t,2.2,3))})
   },finish(){loaf.visible=false;for(const o of halves)o.visible=false}},
  // Everybody gets a piece straight into his hands, the old man first.
  {end:2.7,crowd:true,view:()=>see([.62,1.34,-.05],[1.75,.98,-.62],.012*play.time),
   act(dt,t){
    const v=list.vincek;halves[0].visible=false;vincekUp(null,[1.68,-.12,PI]);const hand=share('blazej',-1,t),half=halves[1],p=rest(1);half.visible=true;half.position.copy(p).setY(p.y-level+.05);half.rotation.set(0,PI,-.7,'YXZ')
    vincekUp({stoop:.12*smoothstep(t,.1,.8)*(1-smoothstep(t,1.5,2.2)),hands:[hand,p],roll:1.2,at:lap('blazej').lerp(men.local(list.blazej,0,1.1,0,others),.7)},[1.68,-.12,PI])
   },
   // A step cut short still leaves the bread in his lap.
   finish(){halves[1].visible=false;share('blazej',-1,9)}},
  {end:3.6,crowd:true,view:()=>see([1.12,1.42,-.62],[2.35,.98,.72],.012*play.time),
   act(dt,t){
    for(const o of halves)o.visible=false
    const where=[2.32,.12,0];vincekUp(null,where);const one=share('ferda',-1,t),two=share('matous',1,t-.95),f=smoothstep(t,.95,1.7)
    vincekUp({stoop:.12*smoothstep(t,.1,.8)*(1-smoothstep(t,2.5,3.2)),twist:lerp(-.18,.18,f),hands:[one,two],roll:1.2,at:lap('ferda').lerp(lap('matous'),f).setY(level+1.05)},where)
   },finish(){share('ferda',-1,9);share('matous',1,9)}},
  {end:3.4,crowd:true,view:()=>see([-1.98,1.45,-1.62],[-2.02,1.1,-.3],.012*play.time),
   begin(){here(-2.5,-.35,PI/2)},
   walk(){
    const t=play.time;for(const o of halves)o.visible=false
    const where=[-1.52,-.3,-PI/2],piece=pieces[4],own=pieces[1],v=list.vincek;vincekUp(null,where)
    const offer=smoothstep(t,.1,.95),take=smoothstep(t,.6,1.35),leave=smoothstep(t,1.55,2.1),pull=smoothstep(t,1.7,2.5)
    const from=men.local(v,-.13,1.06,.3),between=new V(-2.03,level+1.08,-.42),end=new V(-2.2,level+1.12,-.47),p=from.clone().lerp(between,offer).lerp(end,pull)
    piece.visible=own.visible=true;piece.position.copy(p).setY(p.y-level);piece.rotation.set(0,PI,0)
    const left=rest(1);own.position.copy(left).setY(left.y-level+.05);own.rotation.set(0,-PI/2,0)
    const hand=p.clone();hand.x+=.055;hand.y-=.045
    vincekUp({stoop:.08*offer*(1-leave),hands:[hand.lerp(men.local(v,-.16,.95,.24),leave),left],roll:1.2,at:p.clone().lerp(new V(-2.5,level+1.5,-.35),.8*(1-smoothstep(t,.2,1))+smoothstep(t,1.85,2.75))},where)
    palmOf.copy(p);palmOf.x-=.05;palmOf.y-=.035
    others.set(-2.12,level+1.02,-.5).lerp(palmOf,take)
    player.reach(pos,others,.05*take*(1-pull),0,PI/2)
   },finish(){for(const a of Object.values(list))a.work(null);basket.children[1].visible=true;boyLeaves();done.add('pisen');store();state();refresh();free(.2,.1,PI/2)}}
 ]

 // ---- A small picture for everybody, then the door.
 const gift=id=>{const [x,z]=seats[id],s=Math.sign(z);see([x+.23,1.35,-s*.47],[x-.3,.95,s*.8])}
 let packed=false
 const given=new Set(),chest=new V(),mine=new V()
 for(const id of ids){
  const card=smallPicture(id),[x,z]=seats[id],s=Math.sign(z),h=atan2(.62,s*.62),a=list[id]
  card.scale.setScalar(1.55);cell.root.add(card)
  // He takes the lower corner on the side of his own hand s: the thumb in
  // front of the picture, straight fingers behind it.
  const {hand}=a,wrist=new V(.008*s,-.295,.061)
  const fingers=new V(),index=new V(),face=new V(),wristTo=new V(),slope=.5
  let held=0
  hand.show(false)
  play.extras.push(()=>{if(held)hand.turn(fingers,index,s,held)})
  function letGo(){held=0;hand.show(false);a.root.userData.palms=null;card.visible=false;men.sit(id)}
  function give(t){
   const offer=smoothstep(t,.25,1.35),take=smoothstep(t,.72,1.36),pull=smoothstep(t,1.58,2.52)
   lap(id);const size=a.root.scale.y,end=men.local(a,0,.96*size,.47*a.root.scale.z)
   mine.set(pos.x+.29*sin(h)-.14*cos(h),level+1.12,pos.z+.29*cos(h)+.14*sin(h))
   chest.set(x-.32,level+1.06,z-s*.39)
   const print=mine.clone().lerp(chest,offer).lerp(end,pull)
   card.position.copy(print).y-=level
   card.rotation.set(-.42-.44*pull,h-s*.57*(1-pull),.13*offer*(1-.6*pull),'YXZ')
   card.translateZ(.012*pull)
   fingers.set(s*sin(slope),cos(slope),0).applyQuaternion(card.quaternion)
   index.set(-s*cos(slope),sin(slope),0).applyQuaternion(card.quaternion)
   face.set(0,0,1).applyQuaternion(card.quaternion)
   // The tip of the thumb rests on this point of the card.
   wristTo.set(-s*.0255,-.047,0).multiply(card.scale).applyQuaternion(card.quaternion).add(card.position)
   wristTo.y+=level
   wristTo.addScaledVector(fingers,-.088*size).addScaledVector(index,-.038*size).addScaledVector(face,-.0137*size)
   held=take;hand.hold(take>.4?'card':'loose')
   a.root.userData.palms=s<0?[wrist,null]:[null,wrist]
   a.work({only:'arms',hands:s<0?[wristTo,null]:[null,wristTo],grip:take,at:print,heed:take})
   if(t<2.6){
    fist.copy(mine).lerp(chest,offer);fist.x-=.04;fist.y-=.035
    fist.lerp(mine,smoothstep(t,1.56,2.52))
    player.leanTo(pos,fist,h,.12*offer*(1-pull),.55)
   }
  }
  scenes['obrazek-'+id]=[
   {...talk([me,...gifts[id].slice(1)]),crowd:true,begin(){men.sit(id);here(x-.68,s*.5,h);card.visible=true;hand.show(true);audio.packSound('card')},
    view:()=>play.time<2.75?gift(id):readPicture(cam,card,play.time-2.75),walk:()=>give(play.time)},
   {...talk([a.name,...thanks[id]]),crowd:true,begin(){give(3)},view:()=>gift(id),
    finish(){letGo();given.add(id);free(pos.x-.15,.1*s,player.root.rotation.y)}}
  ]
 }
 // The constable hums the end of the song. Every tone has its note in the
 // recording: from, to and how much faster it plays to be in tune.
 const notesOf={2:[8.55,9.01,1.011],3:[13.02,13.43,.992],4:[2.31,2.76,1.015]},last=phrases[3].map(([,tone])=>tone)
 const hum=i=>{const [from,to,rate]=notesOf[i];if(!audio.voices?.effects.start('hum',.03,[from,to],1,rate))audio.sing({2:130.8,3:146.8,4:164.8}[i],'u',.42,{level:.75,size:.9})}
 // The men go on without him.
 function behindDoor(){for(const [file,side] of [['blazej',-.2],['vincek',.1],['ferda',.25],['matous',0]])audio.voices?.effects.start('sing-'+file,1.2,[0,6],.22,1,side)}
 // He never leaves without the books. The case goes on his back first.
 scenes.almarka=[
  {end:2.1,begin(){here(caseAt[0]+.05,caseAt[1]-.88,0);closedCase(false);audio.packSound('case-close')},view:()=>see([-.85,1.5,.05],[-2.3,.8,1.1],.012*play.time),
   walk(){const t=play.time;fist.set(caseAt[0],level+lerp(1.05,.62,smoothstep(t,.1,.9)),caseAt[1]-.3);player.reach(pos,fist,.34*smoothstep(t,.1,1),0,0)}},
  {end:.45,cut:'out',view:()=>see([-.85,1.5,.05],[-2.3,.8,1.1]),walk(){fist.set(caseAt[0],level+.62,caseAt[1]-.3);player.reach(pos,fist,.34,0,0)}},
  {end:1.8,cut:'in',begin(){packed=true;kase.hide();player.root.userData.booksPacked=true;audio.packSound('case-back');here(caseAt[0]+.05,caseAt[1]-.88,-PI/2-.35)},view:()=>see([-3.35,1.5,-.75],[-2.35,1.08,.65],.012*play.time),
   finish(){free(caseAt[0]+.05,caseAt[1]-.88,-PI/2-.35);refresh()}}
 ]
 let asked=null
 scenes.dvere2=[{end:Infinity,mouse:true,press(){},view:()=>see([-1.1,1.65,-.6],[-3.7,1.2,.1]),visible:v=>ask.visible(v),
  begin(){asked=null;ask.ask('Ještě se tu rozhlédnout, nebo jít?',['Ještě se rozhlédnout','Jít'],i=>{asked=i;play.next()},true)},
  finish(){ask.hide();if(asked!==1)free(-2.6,0,PI/2)}}]
 scenes.sbohem=[
  {end:3.4,cut:'out',crowd:true,begin(){here(-2.6,0,-PI/2)},view:()=>see([1.05,1.55,.3],[-3.6,1.1,0],.012*play.time),walk(dt,delta){const x=-2.6-1.7*smoothstep(play.time,.5,3.4);delta.set(x-pos.x,0,0);pos.x=x}},
  {end:6.2,black:true,begin(){audio.gateSound(true);behindDoor()},view(){},finish(){done.add('sbohem');store();leave();day.scatterFriends();day.waitWithHat()}},
  {...talk([guardName,'A u té sochy už ne, pane Kubínku. Předpis je předpis.',['goodbye',0,4.65,-.7]],[me,'To vám slíbit nemůžu. Kde uvidím kříž nebo sochu, tam kleknu.',['goodbye',4.68,9.6,0]],[guardName,'To jsem neslyšel.',['goodbye',9.62,11.45,1.4]],[me,'Děkuju za tu vodu.',['goodbye',11.46,13,-.3]]),cut:'in',begin(){officer.set(gate[0]-.2,gate[1],-PI/2);play.put(-5.2,6.25,PI/2)},
   view:who=>who===guardName?over([-5.2,6.25],[gate[0]-.2,gate[1]],1,1.5):over([gate[0]-.2,gate[1]],[-5.2,6.25],-1,1.46,1,.2)},
  {end:7.4,crowd:true,singing:n=>n===guardName&&play.time>2.2&&play.time<4.8,begin(){sound=0},view:()=>shot([-6.4,1.65,7.35],[-3.6,1.4,6.1],.012*play.time,1.2),
   act(dt,t){
    officer.rest(PI/2-.25,dt)
    // He locks up and does not notice what he is humming.
    sounds(t,[.6,()=>audio.lockSound(false)],...last.map((tone,n)=>[2+.5*n,()=>hum(tone)]))
   },
   walk(dt,delta){const t=play.time,f=min(1,t/3.6),x=lerp(-5.2,-9.6,f),z=lerp(6.25,4.2,f);delta.set(x-pos.x,0,z-pos.z);pos.x=x;pos.z=z},
   finish(){officer.man.away();play.land(-9.6,4.2,-PI/2-.25);glow()}}
 ]
 // The panel jumps to an eighth voice nobody had promised.
 function glow(){refresh();const p=document.querySelector('#journey');p.classList.add('eighth');setTimeout(()=>p.classList.remove('eighth'),6000)}
 const hatPlace=[-19.6,-.95]
 const hat=talk([an,'Vzala jsem ho na noc domů. Aby nezmokl.',['hat',0,2.95,3.8]],[me,'Pán Bůh ti to oplať, Anežko. Jak je bráškovi?',['hat',2.96,6.82,2.8]],[an,'Přečetla jsem mu tu knížku dvakrát. A ptal se, kdy zase přijdete.',['hat',6.84,11.14,4.2]],[me,'Přijdu. V Brně mám teď známé.',['hat',11.15,14.28,0]])
 scenes.klobouk=[
  {...hat,end:hat.end+.8,
   begin(){play.put(-18.45,-.25,...hatPlace);actors.anezka.face(atan2(-18.45-hatPlace[0],-.25-hatPlace[1]))},
   act(dt,t){if(t>hat.lines[1][0]&&player.root.userData.hatless)day.hatBack()},
   view:who=>who===an?over([-18.45,-.25],hatPlace,1,.76,.72,.07):over(hatPlace,[-18.45,-.25],-1,1.5),finish(){day.hatBack();done.add('klobouk');store();refresh();play.land(-18.45,-.25,PI/2)}}
 ]

 // ---- What E offers. Spots marked inside belong to the cell.
 const next=()=>['ruzenec','stiny','roch','krizky','pisen'].find(id=>!done.has(id))
 const spot=(id,x,z,r,text)=>({inside:true,near:()=>on&&next()===id&&close(x,z,r),prompt:()=>text,act:()=>play.begin(id)})
 spots.unshift(
  {...spot('ruzenec',...strawAt,1.35,'Složit almárku'),near:()=>on&&!challenged&&next()==='ruzenec'&&close(...strawAt,1.35)},
  spot('stiny',...caseAt,1.35,'Vytáhnout knihu'),spot('roch',...caseAt,1.35,'Vytáhnout knihu'),
  spot('krizky',...caseAt,1.35,'Vytáhnout obrázky'),spot('pisen',...caseAt,1.35,'Vzít harmoniku'),
  ...ids.map(id=>({inside:true,near:()=>on&&done.has('pisen')&&!given.has(id)&&close(seats[id][0],seats[id][1]*.6,.72),prompt:()=>'Podat obrázek · '+list[id].name,act:()=>play.begin('obrazek-'+id)})),
  {inside:true,near:()=>on&&done.has('pisen')&&given.size===4&&!packed&&close(...caseAt,1.35),prompt:()=>'Vzít almárku na záda',act:()=>play.begin('almarka')},
  {inside:true,near:()=>on&&close(-3.6,0,1),prompt:()=>done.has('pisen')?'Odejít':'Zkusit dveře',
   act(){if(!done.has('pisen'))tell(me,'Zamčeno. Tak máme na všechno dost času.',['lines-sebestian',27.62,30.55,1.1]);else if(given.size<4)tell(me,'Ještě dám každému obrázek na cestu.',['lines-sebestian',30.6,33.14,-0.7]);else if(!packed)tell(me,'Almárku tu nenechám. Je v ní ještě spousta knížek pro lidi.',['extras',0,4.4,.4]);else play.begin('dvere2')}},
  {near:()=>!on&&done.has('sbohem')&&!done.has('klobouk')&&close(...hatPlace,2),prompt:()=>'Vzít si klobouk',act:()=>play.begin('klobouk')}
 )
 // The day puts these before the finds, so a mouse does not get the answer.
 const objecting=[['ferda','Odpovědět Ferdovi',.55],['vincek','Odpovědět Vinckovi',-.55],['blazej','Odpovědět Blažejovi',-.55]].map(([id,text,z])=>({inside:true,near:()=>on&&challenged&&!done.has('ruzenec')&&!heard.has(id)&&(id!=='blazej'||heard.size===2)&&close(seats[id][0]-.2,z,.95),prompt:()=>text,act:()=>play.begin('namitka-'+id)}))
 const hints={ruzenec:'Slož almárku na slámu.',stiny:'V almárce je kniha. Lampa už svítí.',roch:'V almárce je kniha. Lampa už svítí.',krizky:'V almárce je balíček obrázků křížové cesty.',pisen:'Okno je ještě tmavé. Vezmi si harmoniku.'}
 const people=[]
 return {
  // The cell for the finds and for the letter of Vincek.
  objections:objecting,cell,men,see,free,sitAll:()=>{men.seat()},
  get inside(){return on},get name(){return name},get reading(){return roch.open},roch,
  get voices(){return done.has('sbohem')?8:done.has('ruzenec')?7:null},
  passable:(x,z)=>cell.passable(x,z)&&!(challenged&&!done.has('ruzenec')&&x>2.8),camera:(yaw,pitch,view)=>cell.camera(pos,cam,yaw,pitch,view),
  hint:()=>on?challenged&&next()==='ruzenec'?heard.size<2?'Ferda a Vincek mají své námitky. Dojdi za nimi.':'Ještě Blažej. Dojdi za ním.':next()?hints[next()]:given.size<4?'Obrázky už máš u sebe. Podej každému jeden.':packed?'Dveře jsou otevřené.':'Vezmi si almárku na záda.':null,
  // Where he stands when a saved night is opened again.
  resume(){
   if(!done.has('satlava')||done.has('sbohem'))return false
   enter();state();free(-1.4,.2,PI/2)
   if(!done.has('ruzenec'))play.begin('cela')
   return true
  },
  update(dt){
   clock+=dt
   // The door of the guardhouse has closed behind him.
   if(!on&&!play.busy&&done.has('satlava')&&!done.has('sbohem')){document.querySelector('#curtain').style.opacity=1;enter();state();play.begin('cela')}
   if(!play.busy&&asked===1){asked=null;play.begin('sbohem')}
   if(!on)return
   cell.update(dt,clock,light.sky)
   people.length=0;people.push([pos.x,pos.z,.95])
   for(const id of ids){const a=list[id];if(a.on){const p=a.root.position,seated=p.y<level-.05;people.push([p.x,p.z,seated?.8:id==='matous'?1.15:.9])}}
   if(officer.man.on)people.push([officer.man.root.position.x,officer.man.root.position.z,.9])
   if(basket.visible)people.push([basket.position.x,basket.position.z,.7])
   cell.shades(people)
  }
 }
}
