import {homes,facade} from './houses.mjs'
import {chapel} from './chapel.mjs'
import {writeFileSync} from 'node:fs'
let seed=1848
const r=()=> (seed=seed*16807%2147483647)/2147483647
const boxes=[], surfaces=[], trees=[], stops=[]
// center, dimensions, texture, tint, rotation about X, collision
function box(x,y,z,w,h,d,m=1,c='ffffff',a=0,solid=false){
 boxes.push([x,y,z,w,h,d,m,c,a,solid])
}
box(0,-.1,0,100,.2,100,2,'dbcaac')
surfaces.push([0,.005,-4,40,44,0])
function home(h){
 const {x:f,z,side,length:L,style}=h,x=f-side*3
 r() // Keep the landscape seed independent of facade finishes.
 const color=style==='kubinek'?'fff2db':style==='painted'?'fffefa':'fff7df'
 box(x-side*.135,1.65,z,5.73,3.3,L,0,color,0,true)
 surfaces.push([f+side*.005,1.65,z,L,3.3,side])
 facade(h,box)
 for(const s of [-1,1])box(x,.24,z+s*L/2,6,.48,.04,0,style==='painted'?'396ba9':style==='kubinek'?'af6445':'788a8f')
 for(let j=0;j<20;j++)box(x,3.35+j*.094,z,6-j*.3,.1,L,0,'f0dec1')
 for(let s of [-1,1]){
  box(x+s*1.68,4.14,z,4.05,.14,L+.9,3,'ffffff',s*.56)
  box(x+s*3.35,3,z,.14,.23,L+1,1,'775644')
  for(let i=0;i<L+.6;i+=.51)box(x+s*3.14,2.95,z-L/2-.3+i,.49,.15,.13,1,'866549')
 }
 box(x,5.25,z,.28,.21,L+1,3)
 box(x-.8,5,z+1, .65,2.25,.68,0,'dbccb2')
 box(x-.8,6.12,z+1,.78,.2,.81,3)
 }
home(homes[0]);home(homes[1]);r();chapel(box,surfaces);home(homes[2])
for(let s of [-1,1]){
 for(let i=0;i<20;i++){
 let x=s*(1.9+i*.35)
 box(x,.7,1,.29,1.35+r()*.19,.095,1,'ad926e')
 }
 for(let y of [.4,1.1])box(s*5.25,y,1.08,7,.14,.1,1,'836441',0,true)
 box(s*1.75,1,1,.24,2,.24,1,'886645',0,true)
}
for(let z of [-19,15])for(let x of [-7,0,7]){
 const side=-Math.sign(z)
 box(x,1.6,z-side*.135,6.8,3.2,4.73,0,'fff7df',0,true)
 facade({x,z:z+side*2.5,side,length:6.8,end:true,door:0,windows:[-1.83,1.83]},box)
 for(let s of [-1,1])box(x,4,z+s*1.44,7.2,.16,3.5,3,'ffffff',s*.56)
}
for(let i=0;i<43;i++){
 let a=i*2.4
 trees.push([Math.cos(a)*(14+r()*9),Math.sin(a)*22-3,7+r()*8])
}
trees.push([3,5,7],[-4,-5,9],[5,-12,10],[-5,-14,8],[4,11,8])
// Well roof. Measure the timber layers perpendicular to the tile plane.
const slope=.55, cos=Math.cos(slope), sin=Math.sin(slope)
const ridge=3.34+.76*Math.tan(slope)
const tile=.13, batten=.04, rafter=.125
const beamTop=ridge-(tile/2+batten)/cos
const postHeight=beamTop-.19
box(2,beamTop-.10,-8,3.18,.20,.20,1,'936e4e')
box(2,2.6,-8,2.6,.18,.18,1)
for(const s of [-1,1]){
 const post=2+s*1.15
 box(post,postHeight/2,-8,.17,postHeight,.19,1,'94765a')
 box(2,3.34,-8+s*.76,3.28,tile,1.92,3,'ffffff',s*slope)
 function layer(x,run,width,height,length,offset,tint){
  const y=ridge-run*sin-offset*cos
  box(x,y,-8+s*(run*cos-offset*sin),width,height,length,1,tint,s*slope)
 }
 for(let i=0;i<7;i++)layer(2,.22+i*.262,3.20,batten,.068,(tile+batten)/2,'c69d70')
 for(const x of [.85,1.62,2.38,3.15]){
  layer(x,1,.115,rafter,1.66,tile/2+batten+rafter/2,'a9825d')
 }
 // Knee braces connect each post to both slopes.
 for(const x of [.85,3.15])box(x,2.94,-8+s*.28,.098,.105,.76,1,'987452',-s*.89)
 box(-2.16,.38,4.64+s*.494,.66,.76,.13,1)
}
box(-2.16,.81,4.64,.9,.13,1.34,1,'cda175',0,true)
// The bench uses the same timbers for light baking, collisions and rendering.
const bench={x:-2.51,z:6.53}
function timber(x,y,z,w,h,d,angle=0,solid=false){
 boxes.push([bench.x+x,y,bench.z+z,w,h,d,1,'f5d6a5',angle,solid,'bench'])
}
timber(0,.448,0,.446,.052,1.89,0,true)
timber(-.196,.812,0,.048,.253,1.89)
for(const s of [-1,1]){
 timber(.162,.2,s*.79,.076,.4,.077)
 timber(-.212,.43,s*.79,.069,.86,.077)
 timber(-.023,.391,s*.79,.452,.065,.09)
 timber(-.024,.173,s*.79,.37,.075,.061)
 timber(.015,.282,s*.626,.056,.059,.402,s*.72)
}
stops.push([2,-8,'Na návsi','Na chvíli si odložím almárku do stínu. Od studny už vidím cestu mezi sady.'])
writeFileSync('world.json',JSON.stringify({boxes,surfaces,trees,stops,bench}))
writeFileSync('bake.in',[boxes.length,...boxes.map(b=>b.slice(0,7).concat(b[8]).join(' ')),surfaces.length,...surfaces.map(s=>s.join(' '))].join('\n'))
