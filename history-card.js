import {CHAPTER_2_HINTS} from './chapter-2-hints.js?kosmak'
import {dock} from './hud-stack.js'

const farewellIcons = {
  blazovice_bell: '<path d="M17 9V7a3 3 0 0 1 6 0v2M6 29c9-7 0-20 14-20s5 13 14 20v2H6zM16 31a4 4 0 0 0 8 0M5 13l-2 5m32-5 2 5"/>',
  farewell: '<path d="M4 18 20 5l16 13M8 16v19h24V16M15 35V19h10v16M21 27h1"/>',
  harmonica: '<path d="M4 10h7v20H4zM29 10h7v20h-7zM11 12h18v16H11zM15 10v20M20 10v20M25 10v20M7 15h1m-1 5h1m-1 5h1"/>',
  kosmak_boy: '<path d="M13 36V9m-6 7h12M4 36h32M31 5a6 6 0 1 0 4 10 7 7 0 0 1-4-10"/><circle cx="26" cy="23" r="3"/><path d="M21 36v-5q0-4 5-4t5 4v5"/>',
  departure: '<path d="M5 9h30v25H5zM5 16h30M12 5v8M28 5v8M12 25h16m-5-5 5 5-5 5"/>',
  tomas_money: '<circle cx="20" cy="20" r="15"/><circle cx="20" cy="20" r="12" stroke-dasharray="1 3"/><path d="m16 17 5-4v14m-5 0h10"/>',
  books_and_spolky: '<path d="M20 12Q12 7 4 9v22q8-2 16 3 8-5 16-3V9q-8-2-16 3v22M9 15l6 1m-6 4 6 1m10-5 6-1m-6 6 6-1"/>',
  green_almarka: '<path d="M8 6h24v27H8zM6 4h28M11 33v3m18-3v3M12 10h16v19H12zM12 20h16m-12-7v7m4-7v7m3-6 2 6m-9 5h8"/>',
  marianna_home: '<path d="M3 19 20 5l17 14M8 16v18h24V16M20 29c-15-9-4-16 0-10 4-6 15 1 0 10Z"/>',
  blazovice_road: '<path d="M4 35c22-13-3-12 15-21M19 35c21-14-11-12 3-21M28 34V4m-5 4h11l4 4-4 4H23zM3 22l6-9 5 6M9 13V9"/>'
}

// Without a set the badge shows the cards of the farewell chapter.
export function historyCard(onOpen,onClose,{cards=CHAPTER_2_HINTS,icons=farewellIcons,period='Blažovice · 1847–1848'}={}){
  const badge=document.createElement('button')
  badge.id='historyBadge'
  badge.hidden=true
  badge.setAttribute('aria-haspopup','dialog')
  badge.setAttribute('aria-keyshortcuts','I')
  badge.innerHTML='<kbd>I</kbd><span aria-hidden="true">?</span><em aria-hidden="true"></em><span>Zajímavosti</span>'
  const dialog=document.createElement('dialog')
  dialog.id='historyCard'
  dialog.setAttribute('aria-labelledby','historyTitle')
  dialog.innerHTML=`
    <div class="paper">
      <header>
        <svg viewBox="0 0 40 40" aria-hidden="true"></svg>
        <small>${period}</small>
        <button type="button" aria-label="Zavřít zajímavost" autofocus>×</button>
      </header>
      <section tabindex="0" aria-label="Zajímavost">
        <h2 id="historyTitle"></h2>
        <p></p>
        <details><summary>Dobový kontext</summary><p></p>
          <p class="source" data-default>Zdroj: Josef Jančík, <cite>Na toulkách Božích. Život a dílo Šebestiána Kubínka</cite> (Brno, 1941).</p>
          <p class="source" data-links hidden></p>
        </details>
      </section>
      <nav aria-label="Listovat zajímavostmi">
        <button aria-label="Předchozí zajímavost">←</button>
        <output></output>
        <button aria-label="Další zajímavost">→</button>
        <button class="back">Zpět do hry</button>
      </nav>
    </div>`
  document.body.append(badge,dialog)
  dock(badge)
  const el=q=>dialog.querySelector(q)
  const jancik=el('[data-default]').innerHTML
  const section=el('section'),details=el('details')
  const seen=new Set()
  let topic=null,page=0,timers=[]
  // A card nobody has read yet unrolls its title under the badge for a while.
  // Walking past quickly does not count, so it unrolls again next time.
  function announce(card){
    timers.forEach(clearTimeout);timers=[]
    badge.classList.remove('fresh')
    if(!card||seen.has(card.triggerKey))return
    badge.querySelector('em').textContent=card.title
    timers=[
      setTimeout(()=>badge.classList.add('fresh'),350),
      setTimeout(()=>seen.add(card.triggerKey),1800),
      setTimeout(()=>badge.classList.remove('fresh'),4800)
    ]
  }
  function update(key){
    if(key===topic)return
    topic=key
    const card=cards.find(c=>c.triggerKey===key)
    badge.hidden=!card
    if(card){
      badge.title=card.title
      badge.setAttribute('aria-label','Zajímavosti – '+card.title)
    }
    announce(card)
  }
  function show(index){
    page=(index+cards.length)%cards.length
    const card=cards[page]
    seen.add(card.triggerKey)
    el('svg').innerHTML=icons[card.id]
    el('h2').textContent=card.title
    el('section>p').textContent=card.forKids
    el('details p').textContent=card.context
    const links=el('[data-links]')
    const sources=card.sources||[]
    el('[data-default]').hidden=sources.length>0
    // Cards with and without a source of their own share one line.
    if(card.source)el('[data-default]').textContent='Zdroj: '+card.source
    else el('[data-default]').innerHTML=jancik
    el('header small').textContent=card.period??period
    links.hidden=!sources.length
    links.replaceChildren()
    for(const {title,url} of sources){
      const link=document.createElement('a')
      link.href=url
      link.target='_blank'
      link.rel='noopener noreferrer'
      link.textContent=title
      links.append(links.childElementCount?' · ':sources.length>1?'Zdroje: ':'Zdroj: ',link)
    }
    el('output').textContent=(page+1)+' / '+cards.length
    section.scrollTop=0
  }
  function open(){
    if(badge.hidden||dialog.open)return
    details.open=false
    announce(null)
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
