import {homes,facade} from './houses.mjs'
import {chapel} from './chapel.mjs'
import {writeFileSync} from 'node:fs'
let seed=1848
const r=()=> (seed=seed*16807%2147483647)/2147483647
const boxes=[], surfaces=[], trees=[], stops=[]
// center, dimensions, texture, tint, rotation about X, collision
function box(x,y,z,w,h,d,m=1,c='ffffff',a=0,solid=false,tag){
 const b=[x,y,z,w,h,d,m,c,a,solid]
 if(tag)b.push(tag)
 boxes.push(b)
}
box(0,-.1,0,100,.2,100,2,'dbcaac')
surfaces.push([0,.005,-4,40,44,0])
// Position the underside just inside the wall, measured at its outer face.
function roof(x,z,span,run,halfWidth,wallTop,axis){
 const pitch=.56,h=.36,reach=run*Math.cos(pitch)/2
 const y=wallTop-.05+(halfWidth-reach)*Math.tan(pitch)+h/(2*Math.cos(pitch))
 const across=axis==='x'
 for(const s of [-1,1]){
  box(x+(across?s*reach:0),y,z+(across?0:s*reach),across?run:span,h,across?span:run,4,'ffffff',s*pitch,false,'thatch-'+axis)
 }
}
function home(h){
 const {x:f,z,side,length:L,style}=h,x=f-side*3
 r() // Keep the landscape seed independent of facade finishes.
 const color=style==='kubinek'?'fff2db':style==='painted'?'fffefa':'fff7df'
 box(x-side*.135,1.65,z,5.73,3.3,L,0,color,0,true)
 surfaces.push([f+side*.005,1.65,z,L,3.3,side])
 facade(h,box)
 if(style==='school'){
  for(const s of [-1,1])box(x,.245,z+s*L/2,6,.49,.04,0,'cb9373')
  for(const [y,w,height] of [[2.88,6.16,.08],[2.99,6.27,.14],[3.1,6.39,.08]])box(x,y,z,w,height,L+w-6,0,'f0d9b4')
  // Simplified roof volume for indirect lighting. The visible thatch is curved.
  for(let i=0;i<10;i++)box(x,3.43+i*.29,z,6.62-i*.66,.29,L+.8-i*.66,0,'b08a54',0,false,'school-roof')
  box(x-.46,6,z-3,.53,1.55,.56,0,'d7a07a')
  box(x-.46,6.76,z-3,.65,.16,.68,0,'a77155')
  return
 }
 for(const s of [-1,1])box(x,.24,z+s*L/2,6,.48,.04,0,style==='painted'?'396ba9':style==='kubinek'?'af6445':'788a8f')
 for(let j=0;j<20;j++)box(x,3.35+j*.094,z,6-j*.3,.1,L,0,'f0dec1')
 roof(x,z,L+.9,4.05,3,3.3,'x')
 for(let s of [-1,1]){
  box(x+s*3.35,3,z,.14,.23,L+1,1,'775644')
  for(let i=0;i<L+.6;i+=.51)box(x+s*3.14,2.95,z-L/2-.3+i,.49,.15,.13,1,'866549')
 }
 box(x-.8,5,z+1, .65,2.25,.68,0,'dbccb2')
 box(x-.8,6.12,z+1,.78,.2,.81,0,'998670')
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
for(const x of [-7,0,7]){
 const z=-19,side=1
 box(x,1.6,z-side*.135,6.8,3.2,4.73,0,'fff7df',0,true)
 facade({x,z:z+side*2.5,side,length:6.8,end:true,door:0,windows:[-1.83,x===7?1.23:1.83]},box)
 if(x===0){
  // Continuous roof over the three adjoining houses, with closed gable ends.
  for(let j=0;j<16;j++)box(x,3.25+j*.095,z,20.8,.10,5-j*.30,0,'f0dec1')
  roof(x,z,21.5,3.5,2.5,3.2,'z')
  for(const s of [-1,1]){
   box(x,2.91,z+s*2.78,21.37,.19,.14,1,'775644')
   for(let i=-20;i<=20;i++)box(i*.52,2.88,z+s*2.61,.13,.15,.48,1,'866549')
  }
 }
}
// The timber barn closes the yard. Its planks and gates are built in barn.js,
// the light baker and collisions only need the dark core behind them.
box(0,1.6,15,20.7,3.2,4.9,1,'3a332d',0,true,'barn')
for(let j=0;j<16;j++)box(0,3.25+j*.095,15,20.7,.10,4.9-j*.30,1,'3a332d',0,false,'barn')
roof(0,15,21.5,3.5,2.5,3.2,'z')
for(const s of [-1,1]){
 box(0,2.91,15+s*2.78,21.37,.19,.14,1,'b3a89b',0,false,'barn')
 for(let i=-20;i<=20;i++)box(i*.52,2.88,15+s*2.61,.13,.15,.48,1,'c4b8aa',0,false,'barn')
}
for(let i=0;i<43;i++){
 let a=i*2.4
 trees.push([Math.cos(a)*(14+r()*9),Math.sin(a)*22-3,7+r()*8])
}
// Trees that would grow through the barn stand by the fields instead. Keep their
// order, because the index seeds the shape of every tree.
for(const [i,x,z] of [[1,-16.6,12.4],[3,18.6,15.4],[6,-10.8,35.8],[11,18.8,26.4],[14,-18,22.6],
 [19,-17.6,33.4],[24,18.4,20.7],[27,-18.2,28],[32,19,31.4],[40,-3.4,36.4]])trees[i].splice(0,2,x,z)
// The third one keeps its crown clear of the school roof.
trees.push([3,5,7],[-4,-5,9],[2.6,-12.2,7.5],[-5,-14,8],[4,10.3,7])
// Well roof. Measure the timber layers perpendicular to the board plane.
const slope=.55, cos=Math.cos(slope), sin=Math.sin(slope)
const ridge=3.34+.76*Math.tan(slope)
const deck=.13, batten=.04, rafter=.125
const beamTop=ridge-(deck/2+batten)/cos
const postHeight=beamTop-.19
box(2,beamTop-.10,-8,3.18,.20,.20,1,'936e4e')
box(2,2.6,-8,2.6,.18,.18,1)
for(const s of [-1,1]){
 const post=2+s*1.15
 box(post,postHeight/2,-8,.17,postHeight,.19,1,'94765a')

 function layer(x,run,width,height,length,offset,tint){
  const y=ridge-run*sin-offset*cos
  box(x,y,-8+s*(run*cos-offset*sin),width,height,length,1,tint,s*slope)
 }
 // Cover the seams between boards with narrow raised battens.
 for(let i=0;i<16;i++){
  const x=2+(i-7.5)*.205
  layer(x,.95,.204,.069,1.94+.024*Math.sin(i*17),deck/2-.0345,['a17b55','ba9167','aa805e','b78d61'][i%4])
  if(i)layer(x-.1025,.95,.044,.032,1.94,deck/2-.083,'956c47')
 }
 for(let i=0;i<7;i++)layer(2,.22+i*.262,3.20,batten,.068,(deck+batten)/2,'c69d70')
 for(const x of [.85,1.62,2.38,3.15]){
  layer(x,1,.115,rafter,1.66,deck/2+batten+rafter/2,'a9825d')
 }
 // Knee braces connect each post to both slopes.
 for(const x of [.85,3.15])box(x,2.94,-8+s*.28,.098,.105,.76,1,'987452',-s*.89)
 box(-2.16,.38,4.64+s*.494,.66,.76,.13,1)
}
box(2,ridge+.06,-8,3.38,.13,.21,1,'906744')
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
stops.push([2,-8,'Na návsi','Od studny už vidím cestu mezi sady.'])
writeFileSync('world.json',JSON.stringify({boxes,surfaces,trees,stops,bench}))
writeFileSync('bake.in',[boxes.length,...boxes.map(b=>b.slice(0,7).concat(b[8]).join(' ')),surfaces.length,...surfaces.map(s=>s.join(' '))].join('\n'))
