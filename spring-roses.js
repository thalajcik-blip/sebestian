// The film at the start of chapter I explains the living rosary: one rose
// opens, fifteen people bring theirs and the roses join into a whole rosary
// with ten beads, one decade, between each two of them.
const {sin,cos,PI,min,max,hypot}=Math,tau=2*PI
function smoothstep(x,from,to){
 const t=min(1,max(0,(x-from)/(to-from)))
 return t*t*(3-2*t)
}
// A painting of the brotherhood in Zábrdovice in journal-art/,
// shown before the roses.
const painting='brotherhood.jpg'

// A folk rose as on the paintings on glass, seen from the front.
function rose(size,seed){
 const c=document.createElement('canvas');c.width=c.height=size
 const x=c.getContext('2d'),s=size/200
 x.translate(size/2,size/2);x.scale(s,s);x.rotate(seed*.7)
 x.lineJoin='round'
 // Leaves in pairs with a pale rib.
 for(let i=0;i<3;i++){
  x.save();x.rotate(i*tau/3+.5)
  const g=x.createLinearGradient(40,0,98,0);g.addColorStop(0,'#3d5a2c');g.addColorStop(1,'#86a04e')
  x.fillStyle=g;x.strokeStyle='#2f4523';x.lineWidth=2
  for(const k of [-1,1]){
   x.save();x.rotate(k*.27)
   x.beginPath();x.moveTo(44,0);x.quadraticCurveTo(72,-19,96,0);x.quadraticCurveTo(72,19,44,0);x.fill();x.stroke()
   x.beginPath();x.moveTo(50,0);x.lineTo(90,0);x.strokeStyle='#c4d08c';x.lineWidth=1.2;x.stroke();x.strokeStyle='#2f4523';x.lineWidth=2
   x.restore()
  }
  x.restore()
 }
 const rings=[[7,58,31,'#c9474a','#eba39a'],[6,40,27,'#b9343b','#e2867f'],[5,24,21,'#a3262f','#d4666a']]
 rings.forEach(([n,r,w,dark,light],j)=>{
  for(let i=0;i<n;i++){
   x.save();x.rotate(i*tau/n+j*.45+.06*sin(seed+i*3))
   const g=x.createRadialGradient(r*.55,0,2,r*.55,0,w*1.35);g.addColorStop(0,dark);g.addColorStop(1,light)
   x.fillStyle=g;x.strokeStyle='#7a1f26';x.lineWidth=1.8
   x.beginPath();x.moveTo(4,0)
   x.bezierCurveTo(r*.4,-w*1.15,r*1.12,-w*.95,r*1.16,-w*.1);x.bezierCurveTo(r*1.16,w*.95,r*.4,w*1.15,4,0)
   x.fill();x.stroke()
   x.restore()
  }
 })
 x.fillStyle='#8d1d28';x.beginPath();x.arc(0,0,11,0,tau);x.fill()
 x.fillStyle='#f0c25a'
 for(let i=0;i<9;i++){x.beginPath();x.arc(6.5*cos(i*2.4)*Math.sqrt(i/8),6.5*sin(i*2.4)*Math.sqrt(i/8),1.9,0,tau);x.fill()}
 return c
}
// Warm paper with a darker edge.
function paper(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const x=c.getContext('2d'),g=x.createRadialGradient(w/2,h*.44,min(w,h)*.1,w/2,h*.44,hypot(w,h)*.56)
 g.addColorStop(0,'#fbf0d6');g.addColorStop(.6,'#ecd9ae');g.addColorStop(1,'#b08a55')
 x.fillStyle=g;x.fillRect(0,0,w,h)
 let seed=1844
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<1500;i++){
  x.fillStyle=i%3?'#8a5c2a0b':'#fffaf014'
  x.beginPath();x.ellipse(rand()*w,rand()*h,1+rand()*w*.012,1+rand()*3,rand()*PI,0,tau);x.fill()
 }
 return c
}

// begin is the first word about the brotherhood, many the fifteen people,
// whole the complete rosary, end the return into the parlour.
export function rosePainting(film,{begin,many,whole,end}){
 const canvas=document.createElement('canvas'),x=canvas.getContext('2d')
 canvas.id='rosePainting';canvas.hidden=true
 film.prepend(canvas)
 let picture=null,flowers=null,sheet=null
 if(painting){picture=new Image();picture.crossOrigin='anonymous';picture.src='journal-art/'+painting;picture.decode?.().catch(()=>{})}
 function draw(t){
  const k=min(devicePixelRatio||1,1.5,1600/max(innerWidth,innerHeight)),w=Math.round(innerWidth*k),h=Math.round(innerHeight*k)
  if(canvas.width!==w||canvas.height!==h||!sheet){
   canvas.width=w;canvas.height=h;sheet=paper(w,h)
   flowers=Array.from({length:5},(_,i)=>rose(Math.round(min(w,h)*.36),i*1.9+.3))
  }
  x.globalAlpha=1;x.drawImage(sheet,0,0)
  const m=min(w*.92,h*.78),cx=w/2,cy=h*.405,R=m*.36
  const join=smoothstep(t,whole-1.1,whole+1.1),turn=.05*(t-whole)
  // One rose opens in the middle. It takes the first place among the others.
  const flower=(i,px,py,size,angle,alpha=1)=>{
   if(size<1||alpha<=0)return
   x.save();x.globalAlpha=alpha;x.translate(px,py);x.rotate(angle)
   x.shadowColor='#5a341866';x.shadowBlur=size*.05;x.shadowOffsetY=size*.03
   x.drawImage(flowers[i%5],-size/2,-size/2,size,size);x.restore()
  }
  // Beads appear between the roses once they stand in the circle.
  const string=smoothstep(t,whole+.2,whole+1.7)
  if(string>0){
   x.globalAlpha=string;x.strokeStyle='#6b4526';x.lineWidth=max(1,m*.0022)
   x.beginPath();x.arc(cx,cy,R,0,tau);x.stroke()
   const bead=(px,py,r)=>{
    const g=x.createRadialGradient(px-r*.35,py-r*.35,r*.1,px,py,r);g.addColorStop(0,'#d89a62');g.addColorStop(1,'#5e3018')
    x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,tau);x.fill()
   }
   for(let i=0;i<150;i++){
    const a=turn-PI/2+((Math.floor(i/10)+.5)+((i%10)-4.5)*.062)*tau/15
    if(i/150<string)bead(cx+R*cos(a),cy+R*sin(a),m*.0052)
   }
   // The cross rests in the middle of the finished rosary.
   const s=m*.105*string
   x.fillStyle='#6d4122';x.strokeStyle='#3d2210';x.lineWidth=max(1,m*.002)
   x.beginPath();for(const [u,v] of [[-.11,-1],[.11,-1],[.11,-.42],[.58,-.42],[.58,-.2],[.11,-.2],[.11,1],[-.11,1],[-.11,-.2],[-.58,-.2],[-.58,-.42],[-.11,-.42]])x.lineTo(cx+u*s,cy+v*s)
   x.closePath();x.fill();x.stroke()
  }
  const single=1-smoothstep(t,many-.3,many+.9),open=smoothstep(t,begin+.3,begin+2.8)
  const wide=w>h,columns=wide?5:3,rows=15/columns,step=min(w*.86/columns,h*.6/rows)
  for(let i=0;i<15;i++){
   const n=(i*7)%15,q=n%columns,r=Math.floor(n/columns)
   const from=[cx+(q-(columns-1)/2)*step+step*.09*sin(i*5),cy+(r-(rows-1)/2)*step*.98+step*.08*cos(i*3)]
   const a=turn-PI/2+n*tau/15,at=many+.15+i*.24
   const born=i?smoothstep(t,at,at+.7):1
   const u=i?1:1-single
   const px=cx+(from[0]-cx)*u,py=cy+(from[1]-cy)*u
   const grown=step*.86*born*(1+.1*sin(PI*born))
   const size=i?grown:grown+(m*.62*open*(1+.015*sin(t*1.4))-grown)*single
   flower(i,px+(cx+R*cos(a)-px)*join,py+(cy+R*sin(a)-py)*join,size+(R*.46-size)*join,.12*sin(t*.7+i)+(i?0:.5*(1-open)))
  }
  if(picture?.complete&&picture.naturalWidth){
   // The painting comes first, covers the sheet and dissolves into the roses.
   x.globalAlpha=1-smoothstep(t,many-1.1,many-.2)
   if(x.globalAlpha>0){
    const z=max(w/picture.naturalWidth,h/picture.naturalHeight)*(1.02+.006*(t-begin)),pw=picture.naturalWidth*z,ph=picture.naturalHeight*z
    x.drawImage(sheet,0,0);
    // A narrow screen looks from the altar to Šebestián kneeling before it.
    const focus=.3+.32*smoothstep(t,begin+1,many-1.3),left=pw>1.4*w?min(0,max(w-pw,w/2-focus*pw)):(w-pw)/2
    // On a low one his face stays above the subtitles.
    x.drawImage(picture,left,(h-ph)*(ph>1.1*h?.97:.5),pw,ph)
   }
  }
  x.globalAlpha=1
 }
 return t=>{
  const alpha=smoothstep(t,begin-.1,begin+.7)*(1-smoothstep(t,end-.35,end+.45))
  canvas.hidden=alpha<=0
  if(canvas.hidden)return
  canvas.style.opacity=alpha
  draw(t)
 }
}
