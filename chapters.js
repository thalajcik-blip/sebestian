// Chapter dialog for both title pages, plus the restart link for chapter I.
import {savedProgress,finishedBefore,startOver} from './save.js'

const sheet=document.createElement('link')
sheet.rel='stylesheet'
sheet.href='chapters.css?settings'
await new Promise(done=>{
 sheet.onload=sheet.onerror=done
 document.head.append(sheet)
})
const start=document.querySelector('#startGame')
const spring=document.documentElement.dataset.chapter==='1'
const links=document.querySelector('.menu-links')
const touch=new URLSearchParams(location.search).has('touch')
const saved=savedProgress()
const status=saved?'Rozehráno':finishedBefore()?'✓ Dohráno':''

const current=on=>on?' aria-current="page" autofocus':''
const chapters=document.createElement('dialog')
chapters.id='chapters'
chapters.setAttribute('aria-labelledby','chaptersTitle')
chapters.innerHTML=`<form method="dialog"><h2 id="chaptersTitle">Kapitoly</h2><button aria-label="Zavřít">×</button></form>
<nav aria-label="Kapitoly">
 <a href="?chapter=1${touch?'&touch':''}"${current(spring)}>
  <figure><img src="dum-30.jpg" alt=""></figure><span><small>Jaro 1844</small><strong>Dům číslo 30</strong><em>${status}</em></span></a>
 <a href="./${touch?'?touch':''}"${current(!spring)}>
  <figure><img src="blazovice-menu.jpg?barefoot" alt=""></figure><span><small>Podzim 1847</small><strong>Loučení s Blažovicemi</strong><em></em></span></a>
</nav>`
document.body.append(chapters)
// The current chapter is already loaded behind the dialog.
chapters.querySelector('[aria-current]').onclick=event=>{event.preventDefault();chapters.close()}
chapters.onkeydown=event=>event.stopPropagation()
chapters.onclick=event=>{
 if(event.target!==chapters)return
 const {left,right,top,bottom}=chapters.getBoundingClientRect()
 if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)chapters.close()
}
const open=document.createElement('button')
open.id='openChapters'
open.textContent='Kapitoly'
open.setAttribute('aria-haspopup','dialog')
open.setAttribute('aria-controls','chapters')
open.onclick=()=>chapters.showModal()
links.prepend(open)
if(spring&&saved&&!start.disabled){
 const again=document.createElement('button')
 again.id='startOver'
 again.textContent='Začít od začátku'
 again.onclick=()=>{startOver();start.click()}
 links.append(again)
 start.textContent='Pokračovat　 →'
}
// The pause screen reuses this menu, but restarting is only offered before Start.
start.addEventListener('click',()=>{document.documentElement.dataset.started=''})
if(start.disabled)document.documentElement.dataset.started=''
