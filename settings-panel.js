// The settings dialog for both title pages, which also serve as pause screens.
import {settings,level,names,setDetail,setVolume} from './settings.js'

const sheet=document.createElement('link')
sheet.rel='stylesheet'
sheet.href='settings-panel.css'
await new Promise(done=>{
 sheet.onload=sheet.onerror=done
 document.head.append(sheet)
})
const details={auto:'Automaticky',...names}
const notes={
 low:'Pro starší telefony a tablety. Řidší tráva, bez odrazů a slunečních paprsků.',
 medium:'Menší stíny, jednodušší odrazy a o něco méně trávy.',
 high:'Plný obraz se vším, co k Blažovicím patří.'
}
const volumes={music:'Hudba',effects:'Zvuky',voices:'Hlasy'}

const panel=document.createElement('dialog')
panel.id='settings'
panel.setAttribute('aria-labelledby','settingsTitle')
panel.innerHTML=`<form method="dialog"><h2 id="settingsTitle">Nastavení</h2><button aria-label="Zavřít" autofocus>×</button></form>
<fieldset aria-describedby="detailNote"><legend>Úroveň detailů</legend>
 <div class="choices">${Object.entries(details).map(([value,label])=>
  `<label><input type="radio" name="detail" value="${value}"><span>${label}</span></label>`).join('')}</div>
 <p id="detailNote" role="status"></p>
</fieldset>
<fieldset><legend>Hlasitost</legend>${Object.entries(volumes).map(([kind,label])=>
 `<label class="volume"><span>${label}</span><input type="range" name="${kind}" min="0" max="100" step="5"><output></output></label>`).join('')}
</fieldset>`
document.body.append(panel)
const note=panel.querySelector('#detailNote')

function show(){
 for(const input of panel.querySelectorAll('[name=detail]'))input.checked=input.value===settings.detail
 note.textContent=settings.detail==='auto'?
  'Hra hlídá plynulost a podle potřeby detaily sníží. Teď: '+names[level()]+'.':notes[settings.detail]
 for(const input of panel.querySelectorAll('[type=range]')){
  const percent=Math.round(settings[input.name]*100)
  if(+input.value!==percent)input.value=percent
  input.style.setProperty('--filled',percent+'%')
  input.nextElementSibling.textContent=percent+' %'
  input.setAttribute('aria-valuetext',percent+' %')
 }
}
panel.addEventListener('input',({target})=>{
 if(target.name==='detail')setDetail(target.value)
 else if(target.type==='range'){setVolume(target.name,target.value/100);show()}
})
addEventListener('settingschange',show)
panel.onkeydown=event=>event.stopPropagation()
panel.onclick=event=>{
 if(event.target!==panel)return
 const {left,right,top,bottom}=panel.getBoundingClientRect()
 if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)panel.close()
}

const open=document.createElement('button')
open.id='openSettings'
open.textContent='Nastavení'
open.setAttribute('aria-haspopup','dialog')
open.setAttribute('aria-controls','settings')
open.onclick=()=>{show();panel.showModal()}
document.querySelector('#openGuide').after(open)
