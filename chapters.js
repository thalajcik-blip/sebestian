// Chapter dialog for all title pages, plus the restart link for chapters with saves.
import {slot} from './save.js?slots'

const sheet=document.createElement('link')
sheet.rel='stylesheet'
sheet.href='chapters.css?five'
await new Promise(done=>{
 sheet.onload=sheet.onerror=done
 document.head.append(sheet)
})
const start=document.querySelector('#startGame')
const chapter=document.documentElement.dataset.chapter
const links=document.querySelector('.menu-links')
const params=new URLSearchParams(location.search),touch=params.has('touch')
const extra=touch?'&touch':''
const status=number=>slot(number).savedProgress()?'Rozehráno':slot(number).finishedBefore()?'✓ Dohráno':''
const here=chapter?slot(Number(chapter)):null,saved=here?.savedProgress()

const current=on=>on?' aria-current="page" autofocus':''
const chapters=document.createElement('dialog')
chapters.id='chapters'
chapters.setAttribute('aria-labelledby','chaptersTitle')
chapters.innerHTML=`<form method="dialog"><h2 id="chaptersTitle">Kapitoly</h2><button aria-label="Zavřít">×</button></form>
<nav aria-label="Kapitoly">
 <a href="?chapter=1${extra}"${current(chapter==='1')}>
  <figure><img src="dum-30.jpg" alt=""></figure><span><small>Jaro 1844</small><strong>Dům číslo 30</strong><em>${status(1)}</em></span></a>
 <a href="?chapter=2${extra}"${current(chapter==='2')}>
  <figure><img class="trio" src="tri-krize.jpg?children" alt=""></figure><span><small>Léto 1845</small><strong>Tři dubové kříže</strong><em>${status(2)}</em></span></a>
 <a href="./${extra.replace('&','?')}"${current(!chapter)}>
  <figure><img src="blazovice-menu.jpg?hat" alt=""></figure><span><small>Podzim 1847</small><strong>Loučení s Blažovicemi</strong><em></em></span></a>
 <a href="?chapter=4${extra}"${current(chapter==='4')}>
  <figure><img src="brno-menu.webp" alt=""></figure><span><small>Léto 1850</small><strong>Nač tu sochu máte?</strong><em>${status(4)}</em></span></a>
 <a href="?chapter=5${extra}"${current(chapter==='5')}>
  <figure><img class="pair" src="borkov-menu.webp" alt=""><mark>Ve výrobě</mark></figure><span><small>Borkov</small><strong>Verunka</strong><em>${status(5)}</em></span></a>
</nav>`
document.body.append(chapters)
// The current chapter is already loaded behind the dialog.
const present=chapters.querySelector('[aria-current]')
if(present)present.onclick=event=>{event.preventDefault();chapters.close()}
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
if(saved&&!start.disabled){
 const again=document.createElement('button')
 again.id='startOver'
 again.textContent='Začít od začátku'
 again.onclick=()=>{here.startOver();start.click()}
 links.append(again)
 start.textContent='Pokračovat　 →'
}
// The pause screen reuses this menu, but restarting is only offered before Start.
start.addEventListener('click',()=>{document.documentElement.dataset.started=''})
if(start.disabled)document.documentElement.dataset.started=''
