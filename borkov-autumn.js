// Chapter V, autumn: Šebestián has left and the player stays with Verunka. She
// looks around from her bed and reaches what is near: the window, the siskin, the
// passion flower, the bell on its cord and the book. Her mother darns by the oven
// until the storm on the lake stops her needle, they earn kreutzer after kreutzer, and in the end the cow goes.
// Lines without a recording last as long as they take to say.
import * as T from 'three'
import {villager} from './villagers.js?standing'
import {own as dress,looks} from './borkov-women.js'
import {labour} from './summer-labour.js'
import {masonry} from './brno-masonry.js'
import {at} from './pastouska.js'
import {level,inside,sideHeight} from './borkov-room.js'
import {name as ve,face} from './borkov-verunka.js'
import {touch as spotOn} from './borkov-palms.js'
import {talk} from './borkov-summer.js'
import {journey} from './borkov-journey.js'
import {character} from './summer-guests.js'
import {busy} from './borkov-pilna.js'
import {beads,mugAt} from './borkov-beads.js'
import {names} from './borkov-light.js'
import {cow} from './cow.js'
import {winter,order as snowy} from './borkov-winter.js'

const {sin,cos,abs,atan2,hypot,min,max,floor,PI,random}=Math,{smoothstep,lerp,clamp,damp}=T.MathUtils,V=T.Vector3
const narrator='Vypravěč',mother='Paní Pilná',farmer='Havelka',look=(a,b)=>atan2(b[0]-a[0],b[1]-a[1])
export const order=['postel','posluchac','mapa','zapis','ruzence','noc','rano','cteni',...snowy],extra=['zalozka']

export function autumn({play,summer,yard,light,touch,audio,done,store,refresh,template,ended}){
 const {scene,cam,pos,shot,scenes,spots,tell}=play,{room,girl,voice,dog}=summer
 const bed=[face[0],face[2]],bz=inside.bed[1],eye=new V(face[0]+.03,level+1.235,bz)
 const save=id=>{done.add(id);store()}
 const her2=new V();let astray=false
 // The winter goes on in the same bed.
 let year='podzim',cold=null
 let on=false,out=false,yaw=-PI/2,pitch=-.12,aimed=null,clock=0,hour='dest',outlook='',rained=0

 // ---- Her mother sits: by the oven, on the stool, over the mug or on the bed.
 const height=.48,sitting=villager(scene,template,0,true,false,{z:0,height,yaw:0,wrists:true,look:{name:mother,...looks.pilna}})
 dress(sitting.root,'pilna')
 const base=sitting.root.position.y,arms=labour(sitting.root)
 const pilna=play.seated(mother,{root:sitting.root,raise:sitting.raise,pose(...a){arms.release();sitting.pose(...a);arms.apply();chores.wrists()}});pilna.show(false)
 sitting.root.traverse(o=>{if(o.isMesh)o.castShadow=false})
 const seats={
  pec:[1.5,-1.3,-PI/2+.35,.52],stolicka:[-.98,1.08,look([-.98,1.08],[-2.1,1.75]),.445],stul:[-1.35,-2.12,0,.478],postel:[-1.52,1.5,-PI/2-.42,.56],drani:[-.36,-1.36,-PI/2+.42,.445]
 }
 let seat='pec',work='latani',quiet=false
 function sit(name,does='klid'){
  seat=name;work=does;const [x,z,turn,h]=seats[name]
  sitting.place(x,z,turn,false,level+base+h-height);pilna.show(true)
  const pull=name==='stolicka'||name==='drani';room.stool.position.set(pull?x:.02,0,pull?z:-1.2);room.pushed(name==='stolicka'?[-1.72,.72]:null);room.sided(name==='postel')
 }
 // What her hands do, from the stocking to Verunka's side of the bed.
 const chores=busy({scene,root:sitting.root,arms,level}),forward=new V(),side=new V(),blanket=new V(-1.93,level+.735,bz-.2)
 const hands=dt=>{if(chores.update(dt,{what:pilna.on?work:'',seat:seats[seat][3],eye,still:quiet,talks:pilna.talking,beside:blanket}))voice.stitch(seat==='pec'?.8:1.2)}

 // ---- The book on the blanket, closed or open.
 const volume=summer.volume(),open=new T.Group();scene.add(open);open.visible=volume.visible=false
 {
  const k=masonry(),page=(s,lift)=>{const g=new T.PlaneGeometry(.118,.17,12,1).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=p.getX(i)/.118+.5;p.setXYZ(i,s*(.002+f*.116),.006+lift*max(0,sin(PI*min(1,f*1.15)))**.8*(1-.55*f)+.002,p.getZ(i))}g.computeVertexNormals();return g}
  for(const s of [-1,1]){k.box('wood',0x274d5f,s*.064,.002,0,.126,.004,.18);k.put('plaster',page(s,.026),0xe9dcb8);k.put('plaster',page(s,.021),0xcdbc92);const sheet=page(s,.026)
   const ink=document.createElement('canvas');ink.width=256;ink.height=384
   const c=ink.getContext('2d');c.fillStyle='#ecd9af';c.fillRect(0,0,256,384)
   c.fillStyle='#833e28';c.font='bold 53px Georgia';c.fillText(s<0?'A':'V',28,73)
   c.fillStyle='#574330'
   for(let i=0;i<19;i++)for(let j=i<3?4:0;j<(i%7===6?8:13);j++)c.fillRect(28+15*j,32+17*i,9+4*sin(7*i+j),3.7)
   const uv=sheet.attributes.uv
   if(s<0)for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
   const map=new T.CanvasTexture(ink);map.colorSpace=T.SRGBColorSpace
   const leaf=new T.Mesh(sheet,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96}))
   leaf.position.y=.0008;open.add(leaf)}
  k.build(open,false)
 }
 girl.leaf(open,.128,.092,.002);girl.leaf(summer.almanac.root,.116,.082,.003)
 // The ribbon from the fair marks the page once she has untied it, at the latest
 // from the evening before Christmas on.
 const slips=[[volume,.03,.012,-.165,PI],[open,.004,.03,.1,0]].map(([o,x,y,z,turn])=>{const g=new T.PlaneGeometry(.013,.09,1,6).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,-.5*max(0,p.getZ(i)+.02)**1.3);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb3242a,roughness:.7,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=turn;m.visible=false;o.add(m);return m})
 // Worn gilt tooling, scuffed corners and uneven page edges.
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=352
 const c=canvas.getContext('2d')
 c.fillStyle='#fffcf6';c.fillRect(0,0,256,352)
 for(let i=0;i<4500;i++){
  const u=(i*173.37)%256,v=(i*78.7189)%352
  c.fillStyle=i%3?'#3a241321':'#56331640';c.fillRect(u,v,1.4,2)
 }
 c.strokeStyle='#bc8c43';c.lineWidth=2
 for(const d of [12,17])c.strokeRect(d,d,256-2*d,352-2*d)
 c.beginPath();c.ellipse(128,176,49,77,0,0,2*PI);c.stroke()
 for(const x of [30,226])for(const y of [30,322]){c.beginPath();c.arc(x,y,9,0,2*PI);c.stroke()}
 const binding=new T.CanvasTexture(canvas);binding.colorSpace=T.SRGBColorSpace
 volume.children[1].material.map=binding
 const edges=masonry()
 for(let i=0;i<9;i++)edges.box('stone',0xc2aa7f,-.1042,-.016+i*.004,0,.0007,.0007,.265)
 edges.build(volume,false)
 const mark=(on=true)=>{for(const m of slips)m.visible=on;room.ribbon.visible=!on}
 // Closed on her knees (1), at her elbow (0) or on the way between them. Her left
 // hand has it by its lower edge.
 const from=new V(),end=new V(-1.86,level+.765,bz),gripped=[new V(),new V(),new V()]
 function lapped(f){
  room.lay(volume);from.copy(volume.position);volume.position.lerp(end,smoothstep(f,.12,1));volume.position.y+=.1*sin(PI*smoothstep(f,0,.92))
  volume.rotation.set(0,lerp(PI/2+.16,PI/2,f),.12*sin(PI*f)+.1*f)
 }
 const under=()=>{
  const [p,a,b]=gripped;volume.updateMatrixWorld();a.setFromMatrixColumn(volume.matrixWorld,2).normalize();b.setFromMatrixColumn(volume.matrixWorld,1).normalize()
  p.copy(volume.position).addScaledVector(a,-.142).addScaledVector(b,-.026);p.z-=.03
  return {shape:'book',at:p,along:a,back:b.negate(),touch:spotOn.book}
 }
 // She takes the book from the stool, or puts it back (`away`). The eyes go along.
 const fetching=(away=false)=>({end:2.1,
  begin(){book('klin');lapped(away?1:0);girl.hold('work');girl.point([-1.99,.76,bz+.19]);girl.reach(true);girl.grip(1,under,away?.4:.7)},
  act(dt,t){const f=away?1-smoothstep(t,.35,1.5):smoothstep(t,.75,1.95);lapped(f);if(away&&t>1.55&&t-dt<=1.55){audio.packSound('close');girl.hold('rest')}},
  view(){const f=away?1-smoothstep(play.time,.1,1.3):smoothstep(play.time,.75,2);sight(lerp(-2.02,-1.88,f),lerp(.6,.72,f),lerp(inside.side[1],bz-.03,f),.02)},
  finish(){girl.reach(false);if(away){book('zavrena');girl.hold('rest')}}
 })
 // The open book in her lap is closed at `start`, then her left hand carries it
 // to the stool. The left hand changes its hold at once and the right one goes
 // around the edge, or their fingers would pass through the cover. It never stays on the blanket, where it would hang in the air.
 // finish: shelved.
 const shelving=2.2
 function shelve(dt,t,start){
  const at=s=>t>=start+s&&t-dt<start+s
  if(at(0)){book('klin');girl.hold('work');girl.point([-1.98,.88,bz+.2]);girl.grip(1,under,.02);audio.packSound('close')}
  if(at(.35)){girl.reach(true);girl.point([-1.99,.76,bz+.19])}
  if(t>=start)lapped(1-smoothstep(t,start+.45,start+1.6))
  if(at(1.7))girl.hold('rest')
 }
 function shelved(){girl.reach(false);book('zavrena');girl.hold('rest')}
 function book(state){volume.visible=state==='zavrena';open.visible=state==='otevrena'||state==='nad';volume.visible||=state==='klin';if(state==='klin')lapped(1);else if(volume.visible)room.lay(volume);else if(open.visible){open.position.set(-1.9,level+.845,bz);open.rotation.set(0,-PI/2,0);open.rotation.order='YXZ';open.rotation.x=.95;if(state==='nad'){open.position.set(-2.03,level+.905,bz);open.rotation.x=1.12}}}

 // ---- Both games are played with a finger over the whole picture.
 const area=document.createElement('div');area.id='finger';area.hidden=true;document.body.append(area)
 const note=document.createElement('p');note.id='whisper';note.hidden=true;note.setAttribute('role','status');document.body.append(note)
 let written=''
 const hint=text=>{written=text;note.textContent=text;note.hidden=!text||area.hidden}
 const bench={scene,cam,room,girl,audio,voice,touch,hint,area},road=journey(bench),rosary=beads(bench)
 const reach=show=>{area.hidden=!show;note.hidden=!show||!written}

 // On a tall screen the camera stands so far back that it sees her from behind.
 const lap=new V(-1.5,level+.6,bz),above=()=>girl.eyes(cam.aspect>.9)

 // ---- The room and the yard behind the window.
 function enter(name){
  hour=name;summer.enter(name);summer.almanac.show(null);room.season(year,1,done.has('beseda'));out=false;play.put(...bed,0);pos.y=level;girl.eyes(false);girl.watch(null)
  road.show(false);rosary.show(false);reach(false);girl.hold('rest',false);book('zavrena')
 }
 const window1=[at.window[0]+.06,1.48,at.window[1]-1],glass=yard.home.glass.uniforms
 function outside(name){
  out=true;outlook=name;summer.leave(name);room.season(year,1,done.has('beseda'));yard.season(year,name==='dest'||name==='zima'?1:0,name==='podvecer');pilna.show(false);chores.hide();volume.visible=open.visible=false;rosary.money(null);road.show(false);rosary.show(false)
  // How wet or icy the panes are. On the evening before Christmas nobody sees
  // through them until she has breathed a hole.
  const icy=name==='podvecer',[r,g,b]=icy?[.3,.36,.62]:name==='dest'?[.72,.78,.86]:[.95,1,1.08]
  glass.rain.value=name==='dest'?1:name==='podzim'?.12:name==='rano'?.18:0;glass.frost.value=icy?.98:year==='zima'?.7:0;glass.edge.value=icy?0:1;glass.hole.value=0;glass.wiping.value=0
  glass.bright.value.setRGB(r,g,b);glass.dark.value.setRGB(r*.2,g*.2,b*.19)
 }
 function inner(name){enter(name);seated()}
 // Where everybody and everything is between the scenes.
 function seated(){
  if(!done.has('posluchac'))sit('pec','latani');else sit('stolicka','latani');quiet=false
  if(done.has('ruzence'))rosary.money(mugOn);else rosary.money(null)
 }
 const mugOn=[inside.table[0]+.22,.768,inside.table[1]-.18]

 // ---- Cameras: through her eyes, or at her from where her mother sits.
 const target=new V(),sight=(x,y,z,push=0)=>{girl.eyes(true);const wide=max(0,1.12/cam.aspect-1);cam.position.copy(eye).add(girl.shift);cam.position.y+=.006*sin(clock*1.3);target.set(x,level+y,z);cam.position.addScaledVector(forward.copy(target).sub(eye).normalize(),push);cam.up.set(0,1,0);cam.lookAt(target);return wide}
 const view=(a,b,push=0,far=1.35)=>{girl.eyes(false);shot([a[0],level+a[1],a[2]],[b[0],level+b[1],b[2]],push,far);room.keep(cam)}
 const her=[-2.29,.98,1.86]
 const toMother=(push=0)=>{const [x,z,,h]=seats[seat];sight(x-.02,h+.5,z,push)}
 const toHer=()=>view([-1.44,1.08,1.05],her,.006*play.time,1.3),beside=()=>view([-.74,1.34,2.16],[-1.92,.92,1.62],.012*play.time,1.3),near=()=>view([-1.5,1.06,1.22],[her[0],1.03,her[2]],.012*play.time,1.3)
 const between=who=>who===mother?toMother():toHer()
 const both=()=>view([.55,1.42,-.35],[-1.7,.78,1.55],.01*play.time)

 // ---- The leaves turn yellow, it starts to rain and we look through her eyes.
 const plant=[inside.window[0]+.12,1.5,2.42],a0=new V(),q0=new T.Quaternion(),q1=new T.Quaternion()
 scenes.podzim=[
  {...talk([narrator,'Šebestián odešel. Verunka zůstala. A od té chvíle zůstaneme s ní.',1.6,['autumn',0,6.12,3]]),cut:'in',skip:'Přeskočit vyprávění',
   begin(){enter('vecer');sit('pec','latani');room.pushed([-.62,.36]);room.yellow(0)},
   act(dt,t){const f=smoothstep(t,.8,5.6);room.yellow(f);if(t>1.6&&hour!=='dest')room.look(hour='dest',4.5)},
   view:()=>view([plant[0]+.42-.05*play.time,1.42,1.58-.035*play.time],plant,0,1.15),finish(){room.yellow(1);room.look(hour='dest')}},
  // The picture turns away from the window into her bed, to her own hands.
  {end:5.4,begin(){a0.copy(cam.position);q0.copy(cam.quaternion)},
   view(who,t){const h=smoothstep(t,3.6,5.2);sight(lerp(-1.93,.3,h),lerp(.74,.62,h),lerp(bz-.02,.75,h));const f=smoothstep(t,0,2.6);girl.eyes(f>.72);q1.copy(cam.quaternion);cam.quaternion.copy(q0).slerp(q1,f);cam.position.lerpVectors(a0,eye,f)}},
  ...rising()
 ]
 // Back to looking around, the eyes in the middle of the room.
 function settle(turn=-PI/2+.2,tilt=-.2){play.land(...bed,turn+PI);pos.y=level;yaw=turn;api.tilt=tilt;aimed=null}

 // She sits up, puts her legs down, bears it for a while and lies back again.
 // Nobody can prevent it and it comes only once.
 const legs=new T.Group();legs.visible=false;scene.add(legs)
 {
  // Two knees under the linen and bare feet that reach for the floor.
  const k=masonry()
  for(const s of [-1,1]){
   k.stick('plaster',0xe4dac6,[s*.07,.03,.2],[s*.078,.02,-.05],.074,.062,16);k.ball('plaster',0xe4dac6,s*.078,.02,-.05,.064,.06,.066,16);k.stick('plaster',0xddd2bc,[s*.078,.02,-.06],[s*.082,-.13,-.15],.064,.07,16)
   k.stick('plaster',0xe3b493,[s*.08,-.1,-.13],[s*.088,-.44,-.36],.043,.027,14);k.ball('plaster',0xe3b493,s*.09,-.475,-.42,.031,.026,.08,14);for(let i=0;i<5;i++)k.ball('plaster',0xe6b99a,s*(.068+.0105*i),-.482,-.497+.005*i,.0075,.0085,.014,8)
  }
  k.build(legs,false)
 }
 function rising(){return [
  // The low stool stands aside for this, or her left foot would go through it.
  {end:6.6,skip:'Přeskočit',begin(){rained=0;girl.hold('work');girl.point([-1.8,.66,bz-.42],[-1.95,.62,bz-.46])},
   view(who,t){
    const up=smoothstep(t,.2,1.9)*(1-smoothstep(t,4.7,6.3)),over=smoothstep(t,1.5,2.9)*(1-smoothstep(t,4.5,5.6)),jolt=smoothstep(t,4.25,4.35)*(1-smoothstep(t,4.35,5)),bears=smoothstep(t,2.9,3.4)*(1-smoothstep(t,4.4,4.9))
    sight(lerp(lerp(.3,-.6,up),-2.12,over),lerp(lerp(.62,.4,up),0,over),lerp(lerp(.75,.62,up),1.42,over))
    legs.visible=over>.12;legs.position.set(-1.88,level+lerp(.72,.6,over)+.004*bears*sin(t*46),bz-.42-.06*over)
    cam.position.x+=.26*up+.1*over;cam.position.z-=.36*over+.08*up;cam.position.y+=.09*up-.04*jolt+.0035*bears*sin(t*46);cam.rotation.z+=.09*over+.05*jolt+.004*bears*sin(t*39)
   },act(dt,t){const at=s=>t>=s&&t-dt<s;if(at(.25))voice.bed(0);if(t>4.25&&rained!==1){rained=1;voice.wince(1)}if(at(5))voice.bed(2)},finish(){legs.visible=false;girl.hold('rest')}},
  {...talk([ve,'Dneska ne. Dneska půjdeme jinudy.',.5,['autumn',6.22,9.3,3.7]]),view:()=>toHer(),finish(){save('postel');settle(-1.95,-.32)}}
 ]}

 // ---- What she can reach. The window shows another day each time.
 const days=[
  ['dest','Prší. Cesta je celá rozmočená. Ani pes by nešel.',['lines-verunka',10.55,14.9,5.1]],
  ['podzim','Dneska je vidět až na mez. Někdo tam pálí nať.',['lines-verunka',14.98,18.45,3.2]],
  ['rano','Mlha. Vidím jen branku. Zbytek světa si musím domyslet.',['lines-verunka',18.53,23.15,4.1]]
 ]
 // Rain on the thatch from inside, the open rain in front of the window.
 const none={},wet={'autumn-rain':1},airs={get venku(){return outlook==='dest'?wet:none},dest:{'rain-window':1},noc:{'rain-window':.7},svicka:{'rain-window':.55}}
 let day=0
 // She looks out of the real window of the cottage, from the dark inside. The
 // more she wants to see, the closer she leans to one of the panes: the wood
 // stays where it is and slides out of the picture. push 0 to 1 is how near the
 // far things come, by leaning and by narrowing her eyes.
 function seenOut(tx=.2,tz=-.4,push=0){
  yard.home.within(true)
  // Far to the side she would only see the deep frame, so there she leans still
  // closer and turns no more than half a right angle.
  const lean=smoothstep(push,0,.24),[x,y,z]=window1,wish=(tx-x)/(tz-z),aside=smoothstep(abs(wish),.45,.8),dz=lerp(.883,lerp(.3,.15,aside),lean),slope=clamp(wish,-.56,.56);tx=x+slope*(tz-z)
  cam.position.set(lerp(x,at.window[0]+.225+.05*aside-.55*dz*slope,lean),lerp(y,1.665,lean)+.004*sin(clock*1.3),lerp(z,at.window[1]-.117-dz,lean))
  cam.fov=2*Math.atan(Math.tan(69*PI/360)*(1-push))*180/PI;cam.updateProjectionMatrix();cam.up.set(0,1,0);cam.lookAt(tx,lerp(1,1.15,lean),tz)
 }
 function lookOut(){const [name,line,heard]=days[done.has('mapa')?1+day%2:day%3];day++
  scenes.okno2=[{end:.4,cut:'out',view:()=>sight(-1.42,1.42,2.6,.12*smoothstep(play.time,0,.4)),finish(){outside(name)}},
   {...talk([ve,line,2.2,heard]),cut:'in',skip:'Přeskočit',view:()=>seenOut(.6-.12*play.time,-.4)},
   {end:.4,cut:'out',view:()=>seenOut(.6-.12*(play.time+4),-.4),finish(){inner(done.has('mapa')?'podzim':'dest');settle(-2.1,.02)}}]
  play.begin('okno2')
 }
 const lately={}
 let visiting=false,taught=null
 const say=(id,...lines)=>{if(year==='zima')lines=cold.lines[id];const i=lately[id]??=0;lately[id]=(i+1)%lines.length;tell(ve,...lines[i]);const [,from,to]=lines[i][1];return to-from}
 const things={
  okno:{at:[-1.42,1.42,2.62],r:.3,prompt:'Podívat se z okna',act:lookOut},
  cizek:{at:[room.cage[0],1.62,room.cage[2]],r:.17,get prompt(){return lately.cizek!==undefined&&taught?.()||'Promluvit na čížka'},act(){if(lately.cizek!==undefined&&taught?.())return play.begin('pisnicka');const long=say('cizek',['Ty jsi taky zavřený. Ale zpíváš, jako bys to nevěděl.',['lines-verunka',28.29,32.02,5.1]],['No co. Dneska prší i tobě.',['lines-verunka',32.06,34.32,5.6]]);setTimeout(()=>{if(on&&!out&&!play.busy)room.sing(voice.chirp(1)??0)},1000*long+250)}},
  // Only on the evening before Christmas, see the winter.
  kalendar:{at:[-1.9,.85,bz],r:.2,prompt:'',act(){}},
  mucenka:{at:[-1.14,1.08,2.54],r:.2,prompt:'Podívat se na mučenku',act(){say('mucenka',['Roste. Pomalu. To znám.',['lines-verunka',34.38,37.05,5.5]],['Listy ti žloutnou. Ale zelená jsi pořád dost.',['lines-verunka',37.09,40.5,4]])}},
  zvonek:{at:[-1.6,1.33,1.6],r:.17,prompt:'Zazvonit',act(){room.ring();voice.ring('cord',1,-.4);play.begin('zvonek')}},
  kniha:{get at(){return [room.side.position.x,sideHeight+.04,room.side.position.z]},r:.26,get prompt(){return done.has('ruzence')?'Otevřít knihu':done.has('mapa')?'Vzít si knihu':'Otevřít knihu'},act:()=>api.openBook()},
  stuzka:{at:[-.86,.74,1.465],r:.2,get prompt(){return year==='podzim'&&done.has('postel')&&!done.has('zalozka')?'Odvázat stužku':''},act(){play.begin('zalozka')}},
  maminka:{get at(){const [x,z,,h]=seats[seat];return [x,h+.45,z]},r:.2,get prompt(){return done.has('mapa')&&!done.has('zapis')?'Říct mamince o Dědictví':year==='podzim'&&done.has('postel')&&pilna.on?'Promluvit na maminku':''},act(){play.begin(done.has('mapa')&&!done.has('zapis')?'zapis':'maminka')}}
 }
 // The ribbon leaves the post for the book. Whoever misses it in autumn sees her
 // do it before Christmas.
 scenes.zalozka=[
  {end:2.2,cut:'out',begin(){quiet=astray=true;girl.hold('work');girl.point([-1.9,.8,bz+.1],[-1.5,.84,bz-.32])},act(dt,t){const f=smoothstep(t,1.1,2);room.ribbon.rotation.z=.5*f;room.ribbon.position.y=.74-.05*f},view:()=>sight(-.86,.76,1.465,.55*smoothstep(play.time,.1,1.5))},
  {end:1.9+shelving,cut:'in',begin(){book('otevrena');mark();girl.point([-1.965,.932,bz+.03]);girl.grip(1,'leaf');audio.packSound('page')},act(dt,t){shelve(dt,t,1.9)},finish:shelved,view(){const f=smoothstep(play.time,2.1,3.4);sight(lerp(-1.86,-2.02,f),lerp(.72,.6,f),lerp(bz,inside.side[1],f),.02)}},
  {...talk([ve,'Tancovat neumíme. Ale cestovat budeme.',.8,['lines-verunka',25.16,28.22,4]]),begin(){girl.watch(volume.position)},view:toHer,finish(){girl.watch(null);book('zavrena');quiet=astray=false;save('zalozka');settle(-1.35,-.45)}}
 ]
 let rung=0
 scenes.zvonek=[{...talk(),lines:undefined,end:1.1,view:()=>sight(-1.6,1.33,1.6),begin(){quiet=true}},
  {get lines(){return rang.lines},get end(){return rang.end},view:between,finish(){quiet=false;rung++;settle()}}]
 let rang=talk([mother,'Copak?',['lines-bell',0,.98,5.9]],[ve,'Nic. Jen jsem zkoušela, jestli zvoní.',['lines-bell',1,4.03,5.3]],[mother,'Zvoní.',.5,['lines-bell',4.05,5.2,6.4]])
 const later=[talk([mother,'Už jdu, už jdu.',['lines-bell',5.35,6.66,3.7]],[ve,'Mami, vždyť sedíte.',['lines-bell',6.7,9.2,4.5]],[mother,'To já jen ze zvyku.',.5,['lines-bell',9.22,11.2,4.6]])]
 later.push(talk([mother,'Copak zas?',.1,['mother-talk',.08,1.28,3.3]],[ve,'Nic. Jen jestli tu jste.',.2,['mother-talk',1.44,3.5,5.5]],[mother,'A kde bych byla.',.5,['mother-talk',3.82,5.1,10]]))
 scenes.zvonek[0].finish=()=>{rang=rung?later[(rung-1)%later.length]:rang}
 // A word with her mother over the darning. Her needle does not stop for it.
 const words=[talk([ve,'Mami, vy si zpíváte.',.1,['mother-talk',5.37,7.52,3.2]],[mother,'Nezpívám. To ten čížek.',.7,['mother-talk',7.55,9.8,3.6]]),talk([ve,'Co to látáte?',.1,['mother-talk',10.05,11.2,3.4]],[mother,'Díru. Kolem ní to ještě drží.',.7,['mother-talk',11.24,13.62,3.8]])]
 let worded=0
 scenes.maminka=[{get lines(){return words[worded%2].lines},get end(){return words[worded%2].end},view:between,finish(){worded++;settle(yaw,pitch)}}]

 // ---- "Cesta po přikrývce", with a break at the lake.
 const walking=(from,to,after)=>({mouse:true,end:Infinity,live:()=>road.cue(),get skip(){return 'Přeskočit'},press(){road.skip()},
  begin(){reach(true);astray=true;girl.watch(lap);book('');road.start(from,to,()=>play.next());if(from)road.raise(true,false)},visible(v){reach(v)},act(dt){road.update(dt)},view(){girl.eyes(true);road.view()},finish(){road.stop();reach(false);astray=false;after?.()}})
 const unfolding={end:2.8,begin(){girl.hold('book');audio.packSound('page');road.show(true);road.raise(false,false);road.unfold(0);book('klin')},act(dt,t){volume.position.lerp(target.set(-1.5,level+.74,bz),1-Math.exp(-dt*5));if(t>.7)volume.visible=false;road.unfold(smoothstep(t,.55,2.1));if(t>1)road.raise(true);road.update(dt)},view:()=>{girl.eyes(true);road.view()},finish(){road.unfold(1);audio.packSound('page')}}
 // The journey only holds its breath here, so no other piece comes in between.
 const listener=()=>[
  // The needle by the oven stays in the air, and her mother asks in that same shot.
  {end:1.9,begin(){quiet=true;road.raise(false,false);road.update(0);girl.hold('rest')},view:()=>toMother(2.3*smoothstep(play.time,.1,1.9))},
  {...talk([mother,'A co bylo dál?',.2,['listener',0.04,1.28,2]],[ve,'Vy posloucháte?',.2,['listener',1.34,2.78,2.6]],[mother,'Já látám. Tak co bylo dál?',.3,['listener',2.82,5.5,2.5]]),view:who=>who===mother?toMother(2.3):toHer()},
  {end:.5,cut:'out',view:()=>toMother(2.3),finish(){sit('stolicka','latani');quiet=true;voice.click('bead',1.4);save('posluchac')}},
  {...talk([mother,'A potopili se?',.3,['listener-2',0,1.9,0.3]],[ve,'Kdyby se utopili, končila by kniha v půlce.',.4,['listener-2',2.1,5.95,2.8]],[mother,'Nesměj se a čti.',1.2,['listener-2',6.1,8.82,2.8]]),cut:'in',view:both}
 ].map(s=>Object.assign(s,{silent:true}))
 const rest=()=>[walking(4,5),
  {end:.5,cut:'out',view:()=>{girl.eyes(true);road.view()},finish(){road.show(false);book('zavrena');girl.hold('rest',false);room.look(hour='podzim');save('mapa');quiet=false}},
  {...talk([mother,'Tak daleko jsem ještě nebyla.',['listener',5.66,7.64,9]],[ve,'Já taky ne. A bolely mě u toho prsty, ne nohy.',.6,['listener',7.7,11.77,4.2]]),cut:'in',view:between,finish(){settle(-.95,-.22)}}]
 scenes.mapa=[fetching(),unfolding,walking(0,4),...listener(),...rest()]
 scenes.mapa2=[fetching(),unfolding,...rest()]

 // ---- Kreutzer after kreutzer.
 const good=['lines-verunka',23.28,25.15,5.4]
 // What is said over the beads while her hands go on: before the first rosary, when
 // it is finished and by the candle. The dog with the lost bead comes before that.
 const strung=[talk([ve,'Nejdřív zrnka. A nakonec křížek.',['games-verunka',3.07,6.14,6.6]]),
  talk([ve,'První. Kdo se na něj asi bude modlit?',.2,['beads-talk',.06,2.85,4.4]],[mother,'Někdo, koho neznáme. Tak ho udělej pořádně.',['beads-talk',3.27,6.75,4.8]]),
  talk([mother,'Nech toho. Bolí tě ruce.',.3,['beads-talk',7.24,9.35,10.5]],[ve,'Bolí, i když nic nedělám. Takhle z toho aspoň něco je.',['beads-talk',9.73,13.55,4.2]])]
 let chat=null,chatAt=0
 const threading=()=>[
  {end:.45,cut:'out',view:()=>toMother(),finish(){pilna.show(false);room.look(hour='podzim');rosary.show(true);book('zavrena')}},
  {mouse:true,end:Infinity,cut:'in',get skip(){return rosary.phase==='lost'?'':'Přeskočit'},press(){if(rosary.phase!=='lost')rosary.skip()},
   live:()=>chat&&fetched<0?chat.lines.findLast(([t])=>chatAt>=t):fetched>=0?fetched<2.2?undefined:fetched<4?[2.2,ve,'Pozore! Dej.',give]:[4,ve,'No vidíš. Děkuju.',good]:undefined,
   begin(){fetched=-1;chat=strung[0];chatAt=-.5;reach(true);astray=true;girl.watch(lap);rosary.start(()=>play.next())},visible(v){reach(v)},
   act(dt){
    if(rosary.phase==='lost'&&fetched<0&&rosary.since>1.2){fetched=gone2=0;if(chat)audio.voices?.stop();chat=null;hint('');girl.hold('rest');dog.root.visible=true;dog.root.position.y=level;dog.pose('stand',false);dog.wag(.9)}
    if(fetched>=0){fetched+=dt;bring(dt);if(fetched>5.8){fetched=-1;girl.hold('work');rosary.returned();dog.root.visible=false}}
    if(chat&&(chatAt+=dt)>chat.end)chat=null
    const previous=rosary.round,was=rosary.phase
    rosary.update(dt)
    if(was==='close'&&rosary.phase==='pay'&&!previous){chat=strung[1];chatAt=-.2}
    if(previous===1&&rosary.round===2){chat=strung[2];chatAt=-1}
    if(previous!==rosary.round&&rosary.round<3)room.look(hour=rosary.round===1?'dest':'svicka',1.2)
   },view(){if(fetched>=0){
    const f=smoothstep(fetched,.5,2.4)
    view([lerp(-2.5,-2.16,f),lerp(1.12,.91,f),lerp(.25,1.56,f)],[lerp(-.6,mouth.x,f),lerp(.58,mouth.y-level+.04,f),lerp(.5,mouth.z,f)],0,1.25)
   }else{above();rosary.view()}},finish(){reach(false);astray=false;dog.root.visible=false}},
  {end:.5,cut:'out',view:()=>rosary.view(),finish(){rosary.show(false);girl.hold('rest',false);save('ruzence')}},
  {...talk([narrator,'Uskrovňovaly se. Skládaly krejcar ke krejcaru. A pořád to bylo málo.',.6,['cow-1',0,5.88,3.2]]),cut:'in',skip:'Přeskočit vyprávění',begin(){table();voice.coin(.5)},act(dt,t){if(t>2.6&&t-dt<=2.6||t>4.2&&t-dt<=4.2)voice.coin(.35)},view:()=>purse()}
 ]
 // He trots to the bed with the bead in his teeth and puts his chin on it.
 let fetched=-1
 const give=['farewell',6.04,7.5,5.2]
 const mouth=new V(),pearl=new T.Mesh(new T.SphereGeometry(.0125,12,9),new T.MeshStandardMaterial({color:0x673a23,roughness:.3}));pearl.visible=false;scene.add(pearl)
 const trot=new T.CatmullRomCurve3([[1.15,-.5],[.3,-.28],[-.7,.1],[-1.3,.62],[-1.44,1.06]].map(([x,z])=>new V(x,0,z))),whole2=trot.getLength();let gone2=0
 function bring(dt){
  // From the oven round the stool. Every half turn of his legs two paws meet the boards.
  const at=t=>trot.getPointAt(min(1,max(0,t)/way1),spot),way1=2.05,f=min(1,fetched/way1),{x,z}=at(fetched),ta=trot.getTangentAt(min(.999,f)),h=atan2(ta.x,ta.z),step=whole2*dt/way1
  if(f<1){dog.gait(step,dt);if(floor((gone2+step)/.31)!==floor(gone2/.31))voice.paws(.45+.55*f,lerp(.45,-.05,f));gone2+=step}else if(fetched-dt<way1)dog.pose('sit')
  dog.stand(x,z,h);dog.watch(eye);dog.update(dt);dog.mouth(mouth);pearl.position.copy(mouth);pearl.visible=fetched<4.2
 }
 const evening=(who,first)=>who===mother?toMother():toHer()
 const cattleTalk=talk([mother,'Prodám Stračenu.',.4,['cow-1',5.98,7.26,2.7]],[ve,'Ne! Mami, to ne. Kvůli knížkám?',.1,['cow-1',7.27,10.84,2.7]],[mother,'Kvůli senu. Na zimu ho nemáme ani pro půl krávy. Prodat ji musím tak jako tak.',.3,['cow-1',10.86,17.4,3.5]],[mother,'Koupím kozu a mouku. A co zbyde, dáme na to pražské Dědictví.',.1,['cow-1',17.7,22.46,3.8]],[ve,'To ne! Slyšíte? Já za krávu nestojím!',1.2,['cow-1',22.5,26,2.6]])
 const worth=talk([mother,'Verunko, o tom, co stojíš ty, se tu vůbec nemluví. To se penězi nepočítá.',.9,['cow-2',.05,6.45,3.5]],[mother,'Roky sedím u téhle postele. A nemůžu ti vzít ani kousek té bolesti.',1,['cow-2',6.73,11.9,5]],[mother,'Tohle ti ale dát můžu. Tak mi to neber.',1.8,['cow-2',12.24,15.3,8.5]])
 const table=()=>{enter('noc');book('zavrena');sit('stul','hrnek');rosary.money(mugOn)}
 const purse=()=>view([mugOn[0]+.62-.02*play.time,1.2,mugOn[2]+.52],[mugOn[0]-.1,.93,mugOn[2]-.12],.01*play.time,1.3)
 const quarrel=()=>[
  {end:4.2,cut:'in',begin(){table()},act(dt,t){if(t>2.3&&rained!==2){rained=2;voice.coin(.4)}},view:()=>sight(lerp(.9,-1.3,smoothstep(play.time,.4,3)),lerp(.8,.93,smoothstep(play.time,.4,3)),lerp(-.6,-2,smoothstep(play.time,.4,3)),.9*smoothstep(play.time,.6,4))},
  {...cattleTalk,
   act(){girl.hold(play.time>cattleTalk.lines.at(-1)[0]?'smooth':'rest')},view:who=>who===mother?toMother(.95):near()},
  // The mug goes down on the table and she comes over to the bed.
  {end:1.5,cut:'out',view:()=>toMother(.95),begin(){sit('stul','klid');voice.jug(1,.45)},finish(){sit('postel','ruka');girl.hold('rest',false)}},
  {end:1.8,cut:'in',view:()=>toMother()},
  {...worth,view:(who,t)=>t<worth.lines[1][0]-.4?toMother():beside()},
  {end:1,cut:'out',view:beside,finish(){save('noc')}}
 ]

 // ---- In the morning the cow leaves. Verunka can only watch.
 const stracena=cow(scene);stracena.root.visible=false
 // The farmer: broad and ruddy, bald on top, with a heavy fair moustache, a green
 // waistcoat and a wide hat, so that nobody takes him for Jakub of chapter II.
 const wealthy={look:{vest:0x4c5b34,hair:0xa08a66,shaven:true,trousers:0x75603f,size:[1.12,.98,1.13],whiskers:{style:'moustache',color:0xb39a6e,length:.05}},head:[1.05,1,1.04],hair:'bald',flush:.8,tie:0x96342a,hat:[0x2b2621,0x5d4a30]}
 const havelka=play.man(farmer,wealthy.look);character(havelka.root,wealthy);havelka.away()
 const lady=summer.lady,path=new T.CatmullRomCurve3([[4.6,-8.1],[3.5,-6.4],[1.9,-4.2],[.35,-1.9],[0,-.2],[.35,1.7],[1.9,3],[4.6,3.45],[11.5,3.5]].map(([x,z])=>new V(x,0,z)),false,'centripetal'),whole=path.getLength()
 const rope=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0xb09a70,roughness:.95}));rope.visible=false;rope.frustumCulled=false;scene.add(rope)
 {const g=new T.CylinderGeometry(.009,.009,1,6,8,true);rope.geometry=g;rope.userData.rest=g.attributes.position.array.slice()}
 const ha=new V(),hb=new V(),pa=new V(),pb=new V(),ta=new V()
 // They part in the middle of her window, not behind its frame.
 const setOff=4.7,farewellAt=[-1.15,-3.3];let gone=0,clang=0
 // The rope sags between his hand and the ring under her chin.
 function tie(a,b){
  const p=rope.geometry.attributes.position,r=rope.userData.rest;side.subVectors(b,a);const l=side.length()||1;side.set(-side.z/l,0,side.x/l)
  for(let i=0;i<p.count;i++){const f=r[3*i+1]+.5;p.setXYZ(i,lerp(a.x,b.x,f)+r[3*i]*side.x,lerp(a.y,b.y,f)-.16*sin(PI*f)+r[3*i+2],lerp(a.z,b.z,f)+r[3*i]*side.z)}
  p.needsUpdate=true;rope.geometry.computeVertexNormals()
 }
 function lead(dt,speed){
  gone=min(whole-2.4,gone+speed*dt);const s=gone/whole,h=(gone+2.05)/whole
  path.getPointAt(min(1,s),pa);path.getTangentAt(min(1,s),ta);stracena.stand(pa.x,pa.z,atan2(ta.x,ta.z));if(speed)stracena.gait(speed*dt,dt)
  path.getPointAt(min(1,h),pb);path.getTangentAt(min(1,h),ta);const turn=atan2(ta.x,ta.z);havelka.stand(pb.x-.32*cos(turn),pb.z+.32*sin(turn),speed?turn:look([pb.x,pb.z],farewellAt))
  if(speed)havelka.stroll(gone)
  clang-=dt*(speed?1:.25);if(clang<0){clang=.62+.3*random();const far=hypot(pa.x-window1[0],pa.z-window1[2]);voice.ring('cow',.95/(1+(far/6.5)**2.4),clamp((pa.x-window1[0])/14,-.2,.7))}
 }
 function drove(dt){
  if(!stracena.root.visible)return
  stracena.watch(play.step?.lines?ha.set(farewellAt[0],1.4,farewellAt[1]):null);stracena.update(dt);havelka.root.updateMatrixWorld(true)
  const r=havelka.root.rotation.y;hb.set(havelka.root.position.x+.3*cos(r)-.12*sin(r),.98,havelka.root.position.z-.3*sin(r)-.12*cos(r));tie(hb,stracena.halter(ha))
 }
 const cattle=v=>{stracena.root.visible=rope.visible=v;if(!v)havelka.away()}
 const farewell=()=>[
  {end:3,cut:'in',begin(){outside('rano');cattle(true);gone=setOff;clang=.3;lady.stand(...farewellAt,look(farewellAt,[1.1,-2.6]));summer.load.visible=false;dog.root.visible=true;dog.root.position.y=0;dog.pose('sit',false);dog.wag(.1)},act(dt){lead(dt,0);watchful(dt)},view:()=>seenOut(1.5,-3.9,.2+.012*play.time)},
  {...talk([farmer,'A kus z toho prý dáte za knížky? To jsem ještě neslyšel.',['farewell',0,4.15,3.4,2000]],[mother,'Tak to slyšíte poprvé.',.8,['farewell',4.2,6,2.8,2000]]),act(dt){lead(dt,0);watchful(dt)},view:who=>cam.aspect>1?seenOut(1.2,-3.6,.236+.01*play.time):who===mother?seenOut(-.3,-4.2,.15):seenOut(1.2,-2.8,.2)},
  {end:16,cut:'out',skip:'Přeskočit',act(dt,t){if(t>=2.6&&t-dt<2.6)voice.moo(0,.8,.25);lead(dt,.72*smoothstep(play.time,0,1.6));watchful(dt)},
   view(who,t){path.getPointAt(min(1,(gone+.6)/whole),pb);seenOut(lerp(1.2,pb.x,smoothstep(t,.5,4)),lerp(-3.6,pb.z,smoothstep(t,.5,4)),.26)},
   finish(){cattle(false);lady.away();dog.root.visible=false;save('rano');inner('svicka');settle(-1.75,-.34)}}
 ]
 function watchful(dt){dog.stand(1.1,-8.6,look([1.1,-8.6],[pa.x,pa.z]));dog.watch(ha);dog.update(dt)}
 const contract=talk([ve,'Mami, knihu znám nazpaměť. A další přijde až za rok.',.2,['contract',0.2,5.65,3.2]],[mother,'Vždyť tě strýček zapsal.',.2,['contract',5.72,7.54,4.4]],[ve,'Do moravského. V Praze je ještě jedno, svatého Jana. Má jiné knihy.',.2,['contract',7.55,12.8,3.4]],[ve,'Kdybychom byly v obou, měly bychom čtení do smrti.',.2,['contract',13.06,16.84,4.3]],[mother,'Do smrti ano. A co do jara? Knihou se nenajíme.',.5,['contract',16.87,20.99,3.2]],[ve,'Vydělám si na to. Ruce mám. Bolí, ale jsou moje.',.7,['contract',21,25.12,3.4]])
 scenes.zapis=[{...contract,begin(){quiet=true},view:between,finish(){quiet=false;save('zapis')}},...threading(),...quarrel(),...farewell()]
 scenes.ruzence=[...threading(),...quarrel(),...farewell()]
 scenes.noc=[...quarrel(),...farewell()]
 scenes.rano=farewell()

 // ---- The winter, played on the same stage.
 const stage={play,summer,yard,touch,audio,done,save,ended,refresh,havelka,voice,room,girl,dog,sight,view,eye,window1,seenOut,hint,area,settle,enter,outside,inner,seated,sit,book,fetching,shelve,shelved,shelving,mark,reach,
  // Her mother goes for wood or comes back to her seat by `sit()`.
  alone(){pilna.show(false);chores.hide()},pages:()=>open.position,toMother,toHer,near,both,side:beside,
  get year(){return year},set year(y){year=y},set astray(v){astray=v},set quiet(v){quiet=v}}
 cold=winter(stage)
 for(const [id,w] of Object.entries(cold.things)){
  const t=things[id],{act}=t,get=Object.getOwnPropertyDescriptor(t,'prompt'),old=get.get??(()=>get.value)
  Object.defineProperty(t,'prompt',{get:()=>year==='zima'?w.prompt():old()});t.act=()=>{if(year!=='zima'||w.act(act)===false)act()}
 }
 // ---- The closed book.
 scenes.cteni=[
  // She touches it and turns her head to the window.
  {end:2.4,begin(){quiet=true;girl.hold('work');girl.reach(true);girl.point([-1.99,.76,bz+.1],[-2.12,sideHeight+.075,inside.side[1]+.06])},view(who,t){const f=smoothstep(t,.9,2.2);sight(lerp(-2.02,-1.5,f),lerp(.62,1.3,f),lerp(inside.side[1],2.6,f))},finish(){girl.reach(false);girl.hold('rest')}},
  {...talk([mother,'Čti.',.7,['evening',0.06,0.95,7]],[ve,'Nechce se mi.',.8,['evening',1.2,2.35,7.5]],[mother,'Mně je po ní taky smutno. Tak čti nahlas, ať to přejde oběma.',.6,['evening',2.63,7.36,4.4]]),begin(){astray=true;girl.watch(new V(-1.4,level+1.35,2.6))},view:who=>who===mother?toMother():toHer(),finish(){astray=false}},
  // Her mother comes to sit on the bed, not by the oven.
  {end:.5,cut:'out',view:()=>toMother(),finish(){sit('postel','klid')}},
  {end:2.6,cut:'in',begin(){book('otevrena');girl.hold('book',false);astray=true;girl.read(open.position);audio.packSound('page')},view:beside},
  {...talk([ve,'Kapitola první. O tom, jak jsme ráno zavřeli branku a šli za sluncem.',.7,['evening',7.44,13,5.2]],[ve,'Cesta byla dlouhá. Ale nikdo z nás nešel sám.',1.6,['evening',13.36,17.14,3.4]]),skip:'Přeskočit',view:beside,begin(){room.look('noc',9)},cut:'out'},
  {end:.05,view:()=>beside(),finish(){save('cteni');book('zavrena');quiet=astray=false}},
  ...cold.opening()
 ]
 // Within reach of her eyes. The finds and the pastimes add things of their own.
 const offer=(id,t)=>{things[id]=t;spots.push({inside:true,near:()=>on&&!out&&aimed===id&&!!t.prompt,prompt:()=>t.prompt,act:()=>t.act()})}
 for(const [id,t] of Object.entries(things))offer(id,t)

 play.extras.push((dt,t)=>{
  // Whoever looks out of the window says so in every frame.
  yard.home.within(false)
  if(!on)return
  clock+=dt
  if(!out){hands(dt)}else drove(dt)
  girl.onBlanket(rosary.phase!=='idle')
  if(year==='zima')cold.update(dt,t)
  if(!play.busy){girl.eyes(true);girl.watch(null)}
  // In a talk she looks at her mother.
  else if(!astray&&!out)girl.watch(pilna.on?her2.set(sitting.root.position.x,level+seats[seat][3]+.62,sitting.root.position.z):null)
  pearl.visible&&=fetched>=0
 })
 const way=new V(),spot=new V()
 const api={
  tilt:null,stage,offer,mark,teach(f){taught=f},road,rosary,cold,area,whisper:hint,reach,book,
  // The spring is told by Šebestián again. Nothing of her stage stays behind.
  end(){room.tidy();girl.onBlanket(false);on=out=visiting=false;reach(false);pilna.show(false);chores.hide();rosary.money(null);road.show(false);rosary.show(false);cold.end();girl.eyes(false);girl.watch(null);dog.root.visible=true;dog.root.position.y=0},
  get on(){return on},get outside(){return out},get lying(){return on&&!out&&!play.busy},get air(){return year==='zima'?cold.air(out):airs[out?'venku':hour]??none},
  // The finger walks to music, before Jerusalem it falls silent. The quarrel in
  // the night and the morning when the cow leaves have none.
  get tune(){
   if(year==='zima')return !out&&hour==='beseda'?'evening':'winter'
   if(road.phase!=='idle')return road.phase==='stop'&&road.next===4?null:'journey'
   return out||hour==='noc'?null:'parlour'
  },
  get name(){return names[hour]??''},
  // From the end of the summer, or after a reload.
  begin(){
   on=true;if(done.has('zalozka'))mark();year=done.has('cteni')?'zima':'podzim';yard.season(year,0);dog.root.visible=false;dog.pose('sit',false)
   if(year==='zima')return cold.begin()
   if(!done.has('postel'))return play.begin('podzim')
   enter(done.has('ruzence')?'svicka':done.has('mapa')?'podzim':'dest');seated();settle()
   if(!done.has('rano')){if(done.has('noc'))play.begin('rano');else if(done.has('ruzence'))play.begin('noc');else if(done.has('zapis'))play.begin('ruzence')}
  },
  openBook(){
   if(visiting)return tell(ve,'Už ji umím skoro celou. A pořád tam je něco nového.',['lines-verunka',40.57,44.35,3.4])
   if(year==='zima')return cold.things.kniha.act()
   if(!done.has('mapa'))return play.begin(done.has('posluchac')?'mapa2':'mapa')
   if(!done.has('zapis'))return play.begin('zapis')
   if(done.has('rano'))return play.begin('cteni')
   tell(ve,'Už ji umím skoro celou. A pořád tam je něco nového.',['lines-verunka',40.57,44.35,3.4])
  },
  // A look back from the spring: an autumn day with the mug on the table, or the
  // evening at the heap of feathers.
  get year(){return year},get visiting(){return visiting},
  visit(name){
   on=visiting=true;year=name;yard.season(year,0);dog.root.visible=false;dog.pose('sit',false);mark(name==='zima'||done.has('zalozka'))
   if(name==='zima')cold.visit();else{cold.bare();enter('podzim');seated();settle()}
  },
  // Looking around between the oven on her left and the window on her right.
  camera(a,b){
   yaw=a;pitch=b;cam.position.copy(eye).add(girl.shift);cam.position.y+=.006*sin(clock*1.3);cam.up.set(0,1,0);cam.rotation.set(b,a,0,'YXZ');girl.eyes(true)
   way.set(0,0,-1).applyQuaternion(cam.quaternion);aimed=null;let best=9
   for(const [id,t] of Object.entries(things)){if(!t.prompt)continue;const [x,y,z]=t.at,off=spot.set(x,level+y,z).sub(cam.position).normalize().angleTo(way)/t.r;if(off<1.15&&off<best){best=off;aimed=id}}
  },
  clamp:(a,b)=>[clamp(a,-2.62,.12),clamp(b,-.95,.6)],
  hint(){
   if(!done.has('postel'))return 'Podzim.'
   if(!done.has('mapa'))return done.has('posluchac')?'Kniha leží na stoličce u postele. Co bylo dál?':'Rozhlédni se. Co máš na dosah ruky?'
   if(!done.has('ruzence'))return 'Kniha je dočtená potřetí. Promluv si s maminkou.'
   if(!done.has('cteni'))return 'Kniha leží zavřená na stoličce.'
   return cold.hint()
  },
  show(v){if(!v){reach(false)}}
 }
 return api
}
