// The long hand-woven rug in Verunka's parlour, from the door past the whole bed:
// strips of old linen beaten between linen threads, dyed with indigo, madder and
// walnut, with twisted cords between the bands and a fringe at both ends.
import * as T from 'three'
import {dice} from './brno-masonry.js'

const {sin,cos,PI,abs,min,max,floor}=Math
const rgb=h=>[h>>16&255,h>>8&255,h&255]
// Ends of the rug in x, its middle in z, half its width and how high it lies.
export const rug={from:-2.74,to:2.74,z:.93,half:.36,top:.0068}
// Is this place on the rug?
export const covered=(x,z,gap=.03)=>x>rug.from-gap&&x<rug.to+gap&&abs(z-rug.z)<rug.half+gap

const linen=0xe6dcc4,madder=0x9a3b38,rose=0xbd7f76,indigo=0x3d5478
// Width in metres, colour, colour of the flecks, how many flecks, colour of the arrows.
const bands=[
 [.17,0x36425b,0x7d8799,.14],[.24,0xd9cdb6,0x9c7468,.45],[.18,0x6f2c38,0xa35a58,.12],[.2,0xe4dac3,0xcfc2a4,.12,indigo],
 [.17,0x4f6789,0x8496b0,.24],[.22,0xd6c6a4,0xa8814f,.4],[.15,0xcbb795,0xdccdb0,.15],[.2,0x9fae92,0xbcc5ab,.12,madder],
 [.15,0x8a7564,0x4d4a55,.5],[.17,0xc9a79b,0xe0cdbd,.25],[.15,0x374259,0x6f7c97,.16],[.2,0xc3c8c6,linen,.2,0x5d6f52],
 [.16,0xd8c8aa,0xc2ac84,.15],[.17,0xb39a63,0x7d6a45,.4],[.15,0x5d7191,0x98a5b6,.24],[.18,0xd2ab86,0xe2ccb0,.2]
]
function woven(){
 const w=3072,h=404,rand=dice(1862),c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d'),image=g.createImageData(w,h),data=image.data,scale=w/(rug.to-rug.from),pick=4,warp=5
 // The order of the bands runs on, a cord lies between every two of them.
 const plan=[];let x=0,n=0
 while(x<w){const b=bands[n%bands.length],wide=b[0]*scale*(.92+.16*rand());plan.push([x,x+wide,b]);x+=wide;plan.push([x,x+15,null,n%3]);x+=15;n++}
 const cream=rgb(linen),red=rgb(madder),cords=[[rgb(rose),rgb(indigo)],[rgb(madder),rgb(0x8d9bb0)],[rgb(0x46506a),rgb(rose)]]
 const lines=[.16,.36,.66,.85].map(f=>[f*h-6,f*h+7])
 let at=0
 for(let p=0;p*pick<w;p++){
  const px=p*pick;while(at<plan.length-1&&px>=plan[at][1])at++
  const [a,b,band,kind]=plan[at],base=band&&rgb(band[1]),fleck=band&&rgb(band[2]),arrow=band?.[4]&&rgb(band[4])
  // One throw of the shuttle: its own shade, short pieces of another strip in it.
  const tone=.93+.12*rand(),spots=[];let y=-rand()*40
  while(y<h){const l=8+rand()*34;if(band&&rand()<band[3])spots.push([y,y+l]);y+=l}
  for(let i=0;i<pick&&px+i<w;i++)for(let j=0;j<h;j++){
   const u=px+i;let q
   if(!band)q=u-a<3||b-u<3?cream:(j+1.5*(u-a)+4000)%28<14?cords[kind][0]:cords[kind][1]
   else{
    q=spots.some(s=>j>=s[0]&&j<s[1])?fleck:base
    if(arrow){const d=abs(u-(a+b)/2);if(d<9)q=(j+1.7*d)%22<10?arrow:d<7?rgb(rose):q}
   }
   const under=(p+floor(j/warp))&1,line=lines.some(([e,f])=>j>=e&&j<f),dark=q[0]+q[1]+q[2]<330
   // Linen threads show between the strips, the red ones make the four lines.
   const thread=line?red:cream,share=line?under?.72:.3:under&&j%warp===2?dark?.42:.2:0
   const shade=tone*(under?.9:1.04)*(i===0?.8:1)*(j<5||j>h-6?.86:1)*(.95+.05*sin(u*.011+1.7*sin(j*.02)))*(1-.07*Math.exp(-(((j-h/2)/70)**2)))
   const o=4*(j*w+u);for(let k=0;k<3;k++)data[o+k]=min(255,(q[k]*(1-share)+thread[k]*share)*shade);data[o+3]=255
  }
 }
 g.putImageData(image,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
// `k` is the masonry of the room, which takes the fringe.
export function pokrovec(root,k){
 const {from,to,z,half,top}=rug,cols=120,rows=10,rand=dice(41)
 const g=new T.PlaneGeometry(to-from,2*half,cols,rows).rotateX(-PI/2),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),q=p.getZ(i)/half,edge=abs(q)>.99||abs(x)>to-.001
  // The edges are never quite straight and lie down on the boards.
  p.setXYZ(i,x+(abs(x)>to-.001?.006*sin(q*7):0),edge?.0014:top+.0005*sin(x*13+q*4)*sin(q*5+x*3),z+q*half*(1+.016*sin(x*2.3)+.012*sin(x*6.1+2*q))+.016*sin(x*1.1+.4))
 }
 g.computeVertexNormals()
 const cloth=new T.Mesh(g,new T.MeshStandardMaterial({map:woven(),roughness:.98}));cloth.name='rug';cloth.receiveShadow=true;root.add(cloth)
 // A narrow shade where the edge meets the boards.
 const shade=new T.Mesh(g.clone().scale(1.003,.12,1.05).translate(0,.0006,-z*.05),new T.MeshBasicMaterial({color:0x1d120a,transparent:true,opacity:.42,depthWrite:false}));root.add(shade)
 for(const s of [-1,1])for(let i=0;i<46;i++){
  const q=2*(i+.5)/46-1,x=s>0?to:from,a=z+q*half*.985+.016*sin(x*1.1+.4),l=.035+.035*rand(),b=a+.03*(rand()-.5),mid=[x+s*l*.55,.005+.004*rand(),(a+b)/2+.008*(rand()-.5)],c=i%12===4?0xa8514b:i%3?0xe6dcc6:0xd3c6aa
  k.stick('stone',c,[x-s*.004,.004,a],mid,.0026,.0021,4);k.stick('stone',c,mid,[x+s*l,.003,b],.0021,.0011,4)
 }
 return cloth
}
