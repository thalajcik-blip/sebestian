// The green case of chapter IV: its full shelves with the four books he offers,
// the open case standing on a bench during a talk, and the dialog where the
// player picks a book.
import * as T from 'three'
import {doorDetails,caseDetails} from './cabinet-details.js'
import {shelfful,lying,offeredAt,spines} from './case-books.js'
import {pictureMap,still} from './pictures.js'

// The painted covers, seen from the front with the spine on the left.
const painted=id=>`journal-art/kniha-${id}.webp`

export const books=[
 {id:'zpevnik',name:'Poutnický zpěvník',about:'Písně celé, od první sloky do poslední.',color:0x6f2024},
 {id:'slabikar',name:'Slabikář',about:'Písmenka, slabiky a krátká slova.',color:0x47718f},
 {id:'pribehy',name:'Knížka s příběhy',about:'Vyprávění na mnoho večerů, s obrázky.',color:0x2c4a33},
 {id:'rady',name:'Rady pro hospodáře',about:'O poli, dobytku a včelách.',color:0x5d3524}
]

// ---- The case in the scene. It opens towards its local +x.
// Seen by its reader the spine is on the left and the top edge at +z.
// A worn one has pale corners and a leaf that sticks out.
function volume(color,worn=false,id=null){
 const book=new T.Group(),m=c=>new T.MeshStandardMaterial({color:c,roughness:.75})
 const add=(mat,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;book.add(o)}
 const cover=m(color),gold=m(0xcf9f55)
 add(m(0xeadbb6),-.004,0,0,.2,.036,.27);for(const s of [-1,1])add(cover,0,s*.022,0,.215,.007,.29);add(cover,.105,0,0,.012,.05,.29)
 for(const s of [-1,1])add(gold,.1115,0,s*.09,.002,.05,.006)
 if(worn){const pale=m(0xb3a07c);for(const a of [-1,1]){for(const s of [-1,1])add(pale,-.099,s*.0222,a*.136,.019,.0074,.02);add(pale,.105,0,a*.139,.0125,.0504,.014)}add(m(0xd8c69a),-.02,.004,.006,.196,.0012,.282)}
 if(id){
  // The cover lies over the board, without the clasps that stick out beside it.
  const g=new T.PlaneGeometry(.2145,.2895),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.004+.953*uv.getX(i),.005+.989*uv.getY(i))
  const front=new T.Mesh(g.rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshStandardMaterial({map:pictureMap(painted(id),4),alphaTest:.5,roughness:.75}))
  front.position.y=.0263;front.receiveShadow=true;book.add(front)
 }else{add(gold,0,.0262,0,.008,.001,.09);add(gold,0,.0262,.018,.05,.001,.008)}
 return book
}
export function openCase(scene,list=books){
 const root=new T.Group(),door=new T.Group();root.name='almárka';root.visible=false;scene.add(root)
 const paint=(color,rough=.8)=>new T.MeshStandardMaterial({color,roughness:rough}),olive=paint(0x55633c),trim=paint(0x46502f),oak=paint(0xa67c4c)
 const box=(parent,m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o)}
 box(root,olive,-.157,.34,0,.026,.68,.48);for(const s of [-1,1])box(root,olive,0,.34,s*.232,.316,.68,.021)
 for(let i=0;i<5;i++){const end=i%4===0;box(root,end?trim:oak,0,.014+.163*i,0,end?.35:.306,.028,end?.495:.45)}
 door.position.set(.16,0,-.238);root.add(door);box(door,olive,0,.34,.238,.024,.62,.476)
 const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 for(const [parent,g,x,z] of [[door,doorDetails(),.012,.238],[root,caseDetails(),0,0]]){const o=new T.Mesh(g,finish);o.rotation.y=Math.PI/2;o.position.set(x,.34,z);o.castShadow=true;parent.add(o)}
 const volumes=Object.fromEntries(list.map((b,i)=>{const v=volume(b.color,b.worn,b.id);v.position.set(.012,.029+lying+.026+.163*(3-i),offeredAt(i));const rest=shelfful(i);rest.position.y=.0285+.163*(3-i);root.add(rest);v.userData.shelf=v.position.clone();root.add(v);return [b.id,v]}))
 for(let i=list.length;i<4;i++){const rest=shelfful(i);rest.position.y=.0285+.163*(3-i);root.add(rest)}
 // His own books of chapter V stand behind a removable board.
 const board=list.some(b=>b.own)?new T.Group():null
 if(board){root.add(board);box(board,oak,0,0,0,.014,.318,.436);box(board,trim,.009,.02,0,.006,.02,.09)}
 const cover=()=>{if(board){board.visible=true;board.position.set(.146,.34,0)}}
 cover()
 // The hymnal has already gone to Apolena. Keep the Gospel in its place.
 const gospel=volume(0x632923)
 gospel.visible=false;root.add(gospel)
 const at=new T.Vector3(),first=volumes[list[0].id]
 return {
  root,gospel,
  aside(){if(board)board.visible=false},
  knob:point=>door.localToWorld(point.set(.04,.34,.448)),
  swing(f){door.rotation.y=2.05*f},
  shelveGospel(){
   root.add(gospel);gospel.visible=true
   gospel.position.copy(first.userData.shelf);gospel.rotation.set(0,0,0)
  },
  show(x,y,z,yaw,sold,open=true){
   gospel.visible=false;root.visible=true;root.position.set(x,y,z);root.rotation.set(0,yaw,0);door.rotation.y=open?2.05:0;cover()
   for(const [id,v] of Object.entries(volumes)){root.add(v);v.position.copy(v.userData.shelf);v.rotation.set(0,0,0);v.visible=!sold.has(id)}
  },
  hide(){root.visible=false;for(const v of Object.values(volumes))v.visible=false},
  // A book taken out moves freely in the world.
  take(id){const v=volumes[id];scene.attach(v);return v},
  shelf:id=>root.localToWorld(at.copy(volumes[id].userData.shelf)).clone()
 }
}

// ---- The dialog.
// `more.board` is the label of a board in front of the books with `own`, `more.look`
// gives the words when he only looks.
export function bookDialog(touch,audio,sold,list=books,more={}){
 const ui=document.createElement('dialog');ui.id='bookcase';ui.setAttribute('aria-labelledby','bookcaseTitle')
 ui.innerHTML='<h2 id="bookcaseTitle">Almárka</h2><p></p><div class="shelves"></div><output aria-live="polite"></output><button class="close">Zavřít</button>'
 document.body.append(ui)
 const clue=ui.querySelector('p'),shelves=ui.querySelector('.shelves'),note=ui.querySelector('output'),close=ui.querySelector('.close')
 let asked=null,finished=null,taken=false,slid=!more.board
 const buttons=list.map((b,i)=>{
  const x=document.createElement('button');x.className='book'
  x.innerHTML=`<i>${spines(6,i*9+2)}</i>`+`<span>${touch?'':`<kbd>${i+1}</kbd>`}<strong>${b.name}</strong><small>${b.about}</small></span>`
  const cover=still(painted(b.id));cover.alt='';cover.draggable=false;x.insertBefore(cover,x.lastChild)
  x.onclick=()=>pick(b,x);shelves.append(x);return x
 })
 const own=buttons.filter((x,i)=>list[i].own),board=document.createElement('button')
 if(more.board){
  board.className='board';board.innerHTML=(touch?'':`<kbd>${list.findIndex(b=>b.own)+1}</kbd>`)+more.board;board.style.setProperty('--n',own.length);shelves.insertBefore(board,own[0]);for(const x of own)x.hidden=true
  board.onclick=()=>{slid=true;board.hidden=true;for(const x of own)x.hidden=false;audio.packSound('close');note.textContent='';own[0].focus()}
 }
 function pick(b,button){
  if(!asked||sold.has(b.id)||button.disabled)return
  if(b.id===asked.book){
   const done=finished;asked=null;taken=true;audio.packSound('page');ui.close();done();return
  }
  // The book goes back to its shelf with a smile.
  button.disabled=true;audio.packSound('close');button.classList.add('back');setTimeout(()=>button.classList.remove('back'),600)
  if(asked.reply?.[b.id])audio.voices?.say(...asked.reply[b.id])
  note.textContent=asked.no?.[b.id]??(asked.her?'Ta by se jí nehodila. Copak to říkala?':'Ta by se mu nehodila. Copak to říkal?')
  clue.classList.remove('again');void clue.offsetWidth;clue.classList.add('again')
 }
 function open(){
  document.exitPointerLock?.()
  buttons.forEach((x,i)=>{const gone=sold.has(list[i].id);x.disabled=gone;x.classList.toggle('gone',gone)})
  note.textContent='';ui.showModal();if(!asked?.opened)audio.packSound('case-open')
 }
 ui.oncancel=e=>{if(asked)e.preventDefault()}
 ui.onkeydown=e=>{
  const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code.replace('Numpad','Digit'))
  if(i>=0&&!e.repeat)(list[i]?.own&&!slid?board:buttons[i])?.click()
  // The square listens to the same key and would open the case again.
  if(e.code==='KeyR'&&!asked&&!e.repeat){e.stopPropagation();ui.close()}
 }
 close.onclick=()=>ui.close()
 const api={
  get open(){return ui.open},onclose(){},
  // wish: who, what they said, the right book and whether it is a woman.
  // `voice` is the recording of the words, `reply` those of the wrong books.
  ask(wish,done){
   asked=wish;finished=done;close.hidden=true;ui.classList.add('asking')
   clue.innerHTML='<strong></strong><q></q>';clue.firstChild.textContent=wish.who;clue.lastChild.textContent=wish.text
   open()
   if(wish.voice)audio.voices?.say(...wish.voice)
  },
  look(){
   asked=null;close.hidden=false;ui.classList.remove('asking')
   const left=list.length-sold.size
   clue.textContent=more.look?more.look():left===1?'Tyhle knížky si vezme někdo za Brnem.':'Tyhle knížky ještě čekají na své lidi.'
   open()
  }
 }
 // After a mere look the door shuts, a chosen book leaves it open.
 ui.onclose=()=>{if(!taken)audio.packSound('case-close');taken=false;api.onclose()}
 return api
}
