// A drawn scrollbar that looks the same in every browser. The view keeps its
// native scrolling, the rail only mirrors it and lets the mouse drag the thumb.
export function scrollbar(view){
 const rail=document.createElement('div'),thumb=document.createElement('div')
 rail.className='rail'
 rail.setAttribute('aria-hidden','true')
 rail.append(thumb)
 view.after(rail)
 const smallest=44
 let grip=null
 function update(){
  const {scrollTop,scrollHeight,clientHeight}=view,hidden=scrollHeight-clientHeight<2
  rail.classList.toggle('idle',hidden)
  if(hidden)return
  const length=rail.clientHeight,size=Math.max(smallest,length*clientHeight/scrollHeight)
  const at=Math.min(1,Math.max(0,scrollTop/(scrollHeight-clientHeight)))
  thumb.style.height=size+'px'
  thumb.style.transform=`translateY(${at*(length-size)}px)`
 }
 function drag(e){
  const room=rail.clientHeight-thumb.offsetHeight
  if(room>0)view.scrollTop=(e.clientY-rail.getBoundingClientRect().top-grip)/room*(view.scrollHeight-view.clientHeight)
 }
 rail.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  const box=thumb.getBoundingClientRect(),inside=e.clientY>=box.top&&e.clientY<=box.bottom
  // Pressing the empty rail brings the thumb under the pointer.
  grip=inside?e.clientY-box.top:box.height/2
  rail.setPointerCapture(e.pointerId)
  rail.classList.add('held')
  if(!inside)drag(e)
 }
 rail.onpointermove=e=>{if(grip!==null)drag(e)}
 rail.onlostpointercapture=()=>{grip=null;rail.classList.remove('held')}
 rail.addEventListener('wheel',e=>{e.preventDefault();view.scrollTop+=e.deltaY*(e.deltaMode?24:1)},{passive:false})
 view.addEventListener('scroll',update,{passive:true})
 // Pictures and late fonts can change the height of the page.
 view.addEventListener('load',update,true)
 new ResizeObserver(update).observe(view)
 return update
}
