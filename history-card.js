import {CHAPTER_2_HINTS as cards} from './chapter-2-hints.js'

const icons = {
  tomas_money: '<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="12" stroke-dasharray="1 3"/><path d="m16 17 5-4v14m-5 0h10"/>',
  books_and_spolky: '<path d="M20 12Q12 7 4 9v22q8-2 16 3 8-5 16-3V9q-8-2-16 3v22M9 15l6 1m-6 4 6 1m10-5 6-1m-6 6 6-1"/>',
  green_almarka: '<path d="M8 6h24v27H8zM6 4h28M11 33v3m18-3v3M12 10h16v19H12zM12 20h16m-12-7v7m4-7v7m3-6 2 6m-9 5h8"/>',
  marianna_home: '<path d="M3 19 20 5l17 14M8 16v18h24V16M20 29c-15-9-4-16 0-10 4-6 15 1 0 10Z"/>',
  blazovice_road: '<path d="M4 35c22-13-3-12 15-21M19 35c21-14-11-12 3-21M28 34V4m-5 4h11l4 4-4 4H23zM3 22l6-9 5 6M9 13V9"/>'
}

export function historyCard(onOpen,onClose){
  const badge=document.createElement('button')
  badge.id='historyBadge'
  badge.hidden=true
  badge.setAttribute('aria-haspopup','dialog')
  badge.setAttribute('aria-keyshortcuts','I')
  badge.innerHTML='<span aria-hidden="true">?</span><span>Zajímavost</span><kbd>I</kbd>'
  const dialog=document.createElement('dialog')
  dialog.id='historyCard'
  dialog.setAttribute('aria-labelledby','historyTitle')
  dialog.innerHTML=`
    <div class="paper">
      <header>
        <svg viewBox="0 0 40 40" aria-hidden="true"></svg>
        <small>Blažovice · Podzim 1847</small>
        <button type="button" aria-label="Zavřít zajímavost" autofocus>×</button>
      </header>
      <section tabindex="0" aria-label="Zajímavost">
        <h2 id="historyTitle"></h2>
        <p></p>
        <details><summary>Dobový kontext</summary><p></p></details>
      </section>
      <nav aria-label="Listovat zajímavostmi">
        <button aria-label="Předchozí zajímavost">←</button>
        <output></output>
        <button aria-label="Další zajímavost">→</button>
        <button class="back">Zpět do hry</button>
      </nav>
    </div>`
  document.body.append(badge,dialog)
  const el=q=>dialog.querySelector(q)
  const section=el('section'),details=el('details')
  let topic=null,page=0
  function update(key){
    if(key===topic)return
    topic=key
    const card=cards.find(c=>c.triggerKey===key)
    badge.hidden=!card
    if(card){
      badge.title=card.title
      badge.setAttribute('aria-label','Zajímavost – '+card.title)
    }
  }
  function show(index){
    page=(index+cards.length)%cards.length
    const card=cards[page]
    el('svg').innerHTML=icons[card.id]
    el('h2').textContent=card.title
    el('section>p').textContent=card.forKids
    el('details p').textContent=card.context
    el('output').textContent=(page+1)+' / '+cards.length
    section.scrollTop=0
  }
  function open(){
    if(badge.hidden||dialog.open)return
    details.open=false
    show(cards.findIndex(c=>c.triggerKey===topic))
    dialog.showModal()
    onOpen()
  }
  badge.onclick=open
  const [prev,next,back]=dialog.querySelectorAll('nav button')
  prev.onclick=()=>show(page-1)
  next.onclick=()=>show(page+1)
  back.onclick=el('header button').onclick=()=>dialog.close()
  dialog.onkeydown=e=>{
    if(e.repeat)return
    if(e.code==='KeyI'){e.stopPropagation();dialog.close()}
    if(e.key==='ArrowLeft')show(page-1)
    if(e.key==='ArrowRight')show(page+1)
  }
  dialog.onclose=()=>{badge.blur();onClose()}
  return {update,open,get visible(){return dialog.open}}
}
