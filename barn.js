// A windowless timber barn between Kubínek's yard and the orchard.
// Walls are weathered planks on a frame, with a pair of large gates each side.
import * as T from 'three'

const {PI,tan,abs,min,atan2,hypot}=Math
export const gates={front:-.25,back:1.7}
const half=10.4,front=12.5,back=17.5,middle=15,wallTop=3.2,pitch=.56
// The corner facing the pond, measured at the face of the corner posts.
export const barnCorner=[half+.1,back+.1]
const gateWidth=3,gateHeight=2.66

// Old wood loses its brown and turns silver grey. Keep only a hint of warmth.
export function weathered(wood){
 const canvas=document.createElement('canvas')
 const {width,height}=wood.image
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(wood.image,0,0)
 const image=ctx.getImageData(0,0,width,height),p=image.data
 for(let i=0;i<p.length;i+=4){
  const grey=.3*p[i]+.59*p[i+1]+.11*p[i+2]
  p[i]=min(255,1.62*(.72*grey+.28*p[i])+9)
  p[i+1]=min(255,1.62*(.72*grey+.28*p[i+1])+9)
  p[i+2]=min(255,1.62*(.72*grey+.28*p[i+2])+9)
 }
 ctx.putImageData(image,0,0)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping
 map.anisotropy=8
 return map
}

export function timberBarn(submit,material){
 let seed=1811
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 // Every variant shows one whole plank of the texture, never a seam.
 const strips=[[.02,.13],[.165,.25],[.295,.37],[.405,.6],[.635,.735],[.775,.85],[.885,.985]]
 const kinds=new Map()
 function geometry(strip,stretch,shift){
  const key=[strip,stretch,shift].join()
  if(!kinds.has(key)){
   const g=new T.BoxGeometry(),uv=g.attributes.uv,[a,b]=strips[strip]
   for(let i=0;i<uv.count;i++)uv.setXY(i,a+(b-a)*uv.getX(i),shift*.37+stretch*uv.getY(i))
   kinds.set(key,g)
  }
  return ['barn'+key,kinds.get(key)]
 }
 const tones=[0xd8d0c5,0xc3b9ac,0xe6dfd4,0xb0a598,0xcfc3b3,0xbcb4aa,0xa99a88]
 const doors=[0xc8b9a2,0xb7a893,0xd6c8b3]
 const oak=[0xa09384,0x94887a,0xaa9d8d]
 // u runs along the wall, out points away from it, angle turns within the wall.
 function wall(side){
  const gable=side==='left'||side==='right',sign=side==='front'||side==='left'?-1:1
  return function plank(u,y,out,width,length,depth,angle=0,tints=tones){
   const variant=Math.floor(rand()*strips.length),stretch=length>4?3:length>1.5?1.4:.55
   const [key,g]=geometry(variant,stretch,Math.floor(rand()*3))
   const x=gable?sign*(half+out):u,z=gable?middle+u:(sign<0?front:back)+sign*out
   const color=new T.Color(tints[Math.floor(rand()*tints.length)]).multiplyScalar(.93+.14*rand())
   submit(key,g,material,x,y,z,width,length,depth,color,0,gable?-PI/2:0,angle)
  }
 }
 const iron=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:.35}),block=new T.BoxGeometry()
 function boards(plank,from,to,top){
  for(let u=from;u<to-.02;){
   let width=.17+.12*rand()
   if(to-u-width<.12)width=to-u
   const centre=u+width/2,height=top(u,u+width)
   // Uneven lower ends and small steps between neighbours show their age.
   const foot=.13+.035*rand()
   plank(centre,(height+foot)/2,.028+.016*rand(),width-.007-.008*rand(),height-foot,.036,.004*(rand()-.5))
   u+=width
  }
 }
 function rail(plank,from,to,y,out,width,depth){
  plank((from+to)/2,y,out,width,to-from,depth,PI/2,oak)
 }
 function gate(plank,at,side){
  const sign=side==='front'?-1:1,face=sign<0?front:back
  const a=at-gateWidth/2,b=at+gateWidth/2
  for(const u of [a-.11,b+.11])plank(u,1.42,.075,.22,2.84,.17,0,oak)
  rail(plank,a-.42,b+.42,gateHeight+.13,.09,.25,.2)
  for(const s of [-1,1]){
   const centre=at+s*gateWidth/4,leaf=gateWidth/2-.018
   for(let i=0;i<7;i++){
    const w=leaf/7
    plank(centre+(i-3)*w,gateHeight/2+.02,.05+.008*rand(),w-.009,gateHeight-.07-.03*rand(),.045,0,doors)
   }
   // Ledges and a brace that carries the weight down to the hinge post.
   for(const y of [.42,1.36,2.26])rail(plank,centre-leaf/2+.03,centre+leaf/2-.03,y,.093,.15,.04)
   for(const [low,high] of [[.5,1.28],[1.44,2.18]]){
    const run=leaf-.2,rise=high-low
    plank(centre,(low+high)/2,.09,.12,hypot(run,rise),.034,s*atan2(run,rise),oak)
   }
   for(const y of [.42,2.26]){
    submit('barn-iron',block,iron,at+s*(gateWidth/2-.34),y,face+sign*.119,.68,.05,.012,0x3b3632)
    submit('barn-iron',block,iron,at+s*(gateWidth/2+.02),y,face+sign*.15,.06,.15,.06,0x2f2b28)
   }
   // The bar rests in two wooden brackets.
   plank(at+s*.36,1.12,.15,.08,.24,.1,0,oak)
  }
  rail(plank,at-.62,at+.62,1.12,.168,.105,.06)
  plank(at,gateHeight/2+.02,.082,.07,gateHeight-.08,.03,0,oak)
  rail(plank,a-.02,b+.02,.045,.1,.24,.09)
 }
 for(const side of ['front','back']){
  const plank=wall(side),at=gates[side],a=at-gateWidth/2-.2,b=at+gateWidth/2+.2
  const top=()=>wallTop
  boards(plank,-half,a,top);boards(plank,b,half,top)
  // Boards above the lintel.
  for(let u=a+.1;u<b;u+=.21)plank(u,3,.04,.2,.4,.036)
  for(const [from,to] of [[-half-.06,a],[b,half+.06]]){
   // Long timbers are joined over the posts.
   const parts=Math.ceil((to-from)/4.4),step=(to-from)/parts
   for(let i=0;i<parts;i++){
    const l=from+i*step,r=l+step
    rail(plank,l,r-.006,.09,.06,.18,.18)
    rail(plank,l+.02,r-.02,1.72,.078,.14,.055)
    if(i)plank(l,1.6,.082,.19,2.95,.075,0,oak)
   }
  }
  for(const s of [-1,1])plank(s*(half-.03),1.6,.082,.21,3.1,.1,0,oak)
  gate(plank,at,side)
 }
 for(const side of ['left','right']){
  const plank=wall(side)
  const height=u=>wallTop+(2.5-abs(u))*tan(pitch)
  boards(plank,-2.5,2.5,(a,b)=>min(height(a),height(b))-.02)
  rail(plank,-2.58,2.58,.09,.06,.18,.18)
  rail(plank,-2.5,2.5,1.72,.078,.14,.055)
  rail(plank,-2.5,2.5,wallTop-.1,.085,.18,.08)
  for(const u of [-2.47,0,2.47])plank(u,1.6,.08,.19,3.05,.08,0,oak)
  // Rake boards cover the stepped plank ends under the straw.
  for(const s of [-1,1])plank(s*1.25,wallTop+1.25*tan(pitch)-.1,.09,.17,2.5/Math.cos(pitch)+.1,.05,s*(PI/2-pitch),oak)
 }
}
