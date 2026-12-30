// The green case of chapter IV: its full shelves with the four books he offers,
// the open case standing on a bench during a talk, and the dialog where the
// player picks a book.
import * as T from 'three'
import {doorDetails,caseDetails} from './cabinet-details.js'
import {shelfful,lying,offeredAt,spines} from './case-books.js'

export const books=[
 {id:'zpevnik',name:'Poutnický zpěvník',about:'Písně celé, od první sloky do poslední.',color:0x7a2b27},
 {id:'slabikar',name:'Slabikář',about:'Písmenka, slabiky a krátká slova.',color:0x3f6382},
 {id:'pribehy',name:'Knížka s příběhy',about:'Vyprávění na mnoho večerů, s obrázky.',color:0x47683c},
 {id:'rady',name:'Rady pro hospodáře',about:'O poli, dobytku a včelách.',color:0x86592c}
]

// ---- The case in the scene. It opens towards its local +x.
// Seen by its reader the spine is on the left and the top edge at +z.
// A worn one has pale corners and a leaf that sticks out.
function volume(color,worn=false){
 const book=new T.Group(),m=c=>new T.MeshStandardMaterial({color:c,roughness:.75})
 const add=(mat,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;book.add(o)}
 const cover=m(color),gold=m(0xcf9f55)
 add(m(0xeadbb6),-.004,0,0,.2,.036,.27);for(const s of [-1,1])add(cover,0,s*.022,0,.215,.007,.29);add(cover,.105,0,0,.012,.05,.29)
 for(const s of [-1,1])add(gold,.1115,0,s*.09,.002,.05,.006)
 if(worn){const pale=m(0xb3a07c);for(const a of [-1,1]){for(const s of [-1,1])add(pale,-.099,s*.0222,a*.136,.019,.0074,.02);add(pale,.105,0,a*.139,.0125,.0504,.014)}add(m(0xd8c69a),-.02,.004,.006,.196,.0012,.282)}
 add(gold,0,.0262,0,.008,.001,.09);add(gold,0,.0262,.018,.05,.001,.008)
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
 const volumes=Object.fromEntries(list.map((b,i)=>{const v=volume(b.color,b.worn);v.position.set(.012,.029+lying+.026+.163*(3-i),offeredAt(i));const rest=shelfful(i);rest.position.y=.0285+.163*(3-i);root.add(rest);v.userData.shelf=v.position.clone();root.add(v);return [b.id,v]}))
 for(let i=list.length;i<4;i++){const rest=shelfful(i);rest.position.y=.0285+.163*(3-i);root.add(rest)}
 // His own books of chapter V stand behind a loose board, `aside()` leans it
 // against the case.
 const board=list.some(b=>b.own)?new T.Group():null
 if(board){root.add(board);box(board,oak,0,0,0,.014,.318,.436);box(board,trim,.009,.02,0,.006,.02,.09)}
 const cover=()=>{board?.position.set(.146,.34,0);board?.rotation.set(0,0,0)}
 cover()
 // The hymnal has already gone to Apolena. Keep the Gospel in its place.
 const gospel=volume(0x632923)
 gospel.visible=false;root.add(gospel)
 const at=new T.Vector3(),first=volumes[list[0].id]
 return {
  root,gospel,
  aside(){board?.position.set(.1,.158,.34);board?.rotation.set(0,Math.PI/2-.25,0)},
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
const emblem={
 zpevnik:'<path d="M50 34v44M38 48h24"/><path d="M27 92q23-14 46 0M27 99q23-14 46 0"/>',
 slabikar:'<text x="50" y="72" text-anchor="middle" font-size="37" font-family="Georgia" fill="#ecd29a" stroke="none">A a</text><path d="M28 88h44M34 96h32"/>',
 pribehy:'<rect x="24" y="36" width="52" height="46" rx="2"/><path d="M27 78q12-15 23-5t23-7M61 71V53m0 2q-11-3-5-11 9-6 12 4 2 6-7 7"/><circle cx="36" cy="48" r="4"/>',
 trpelivost:'<path d="M50 40v44M36 54h28"/><path d="M31 62q19-17 38 0t-5 27-33-4M34 57l-6-4M66 57l6-4M30 80l-7 2M70 80l7 2"/>',
 cesta:'<path d="M24 92h52M30 92V70h40v22M37 70q13-26 26 0M50 57V47M45 51h10M46 92V80q4-6 8 0v12"/><path d="M50 105q-16 2-10 9t22 7"/>',
 rady:'<path d="M50 100V44"/><path d="M50 44q-7-9 0-17 7 8 0 17M50 58q-13-1-14-12 12 0 14 12q2-12 14-12-1 11-14 12M50 73q-13-1-14-12 12 0 14 12q2-12 14-12-1 11-14 12M50 88q-13-1-14-12 12 0 14 12q2-12 14-12-1 11-14 12"/>'
}
const cover=b=>`<svg viewBox="0 0 100 136" aria-hidden="true"><rect x="8" y="5" width="88" height="128" rx="3" fill="#e8d6ab"/><rect x="4" y="3" width="88" height="128" rx="4" fill="#${b.color.toString(16)}"/><path d="M13 3v128" stroke="#0003" stroke-width="5"/><g fill="none" stroke="#ecd29a" stroke-width="2" stroke-linecap="round"><rect x="19" y="13" width="65" height="108" rx="3"/><g transform="translate(1.5 4)">${emblem[b.id]}</g></g></svg>`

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
  x.innerHTML=`<i>${spines(6,i*9+2)}</i>`+cover(b)+`<span>${touch?'':`<kbd>${i+1}</kbd>`}<strong>${b.name}</strong><small>${b.about}</small></span>`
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
  note.textContent='';ui.showModal();audio.packSound('case-open')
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
