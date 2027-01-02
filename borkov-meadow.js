// What grows around the cottage of chapter V besides the thin grass of
// borkov-yard.js: clumps along the ways, long blades at the foot of the fence,
// leaves of plantain, flowers of the season, stubble or young corn on the nearest
// fields, and hedges in the distance. Everything comes from its own dice, so the
// stones and trees of the yard stay where they are.
import * as T from 'three'
import {dice} from './landscapes.js'
import {noise} from './brno-fields.js'
import {tuft} from './garden.js?canopy'
import {sway} from './breeze.js?canopy'
import {clump,drill,blossom,crown,blades,shape} from './borkov-plants.js'
import {fenced,at} from './pastouska.js'
import {road} from './borkov-ground.js'
import {homesteads} from './borkov-houses.js'
import {snowy} from './borkov-snow.js'
import {onQuality} from './settings.js'

const {abs,min,hypot,cos,sin,floor,round}=Math,{smoothstep}=T.MathUtils

// The tuft of the other chapters, lit like the ground, so no blade turns black.
export const turfTuft=()=>{const g=tuft(),n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g}
// A metre of cut straw in its row, and broad leaves pressed to the ground.
const stubs=seed=>{const r=dice(seed);return shape(face=>{
 for(let i=0;i<22;i++){const x=(i+r())/22-.5,z=.05*(r()-.5),h=.55+.45*r(),a=r()*6.28,u=.006*cos(a),v=.006*sin(a),l=.05*(r()-.5);face([x-u,0,z-v],[x+u,0,z+v],[x+l,h,z+.3*l],0x8a6c3a,0x8a6c3a,i%4?0xe3c27a:0xf1d898)}
})}
const plantain=seed=>{const r=dice(seed);return shape((face,blade)=>{
 for(let i=0;i<9;i++)blade(0,0,i*2.4+.5*r(),.25+.5*r(),.1+.05*r(),.045+.02*r(),0x4f6a2c,0x789a45,0x9ab45c)
 for(let i=0;i<2;i++)blade(0,0,r()*6.28,2.3+r(),.05,.007,0x66713a,0x8a7c48,0x6c5232)
})}

// Mottled turf and rows of straw, drawn into the plain ground of the yard. The
// colours of the seasons stay those of borkov-yard.js. Called after snowy(), so
// that the snow lies on top of it.
export function turf(m){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-turf'
 m.onBeforeCompile=function(s,r){
  before.call(this,s,r)
  s.vertexShader='varying vec2 vTurf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTurf=position.xz;')
  s.fragmentShader=`varying vec2 vTurf;
  float turfDot(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float turfSoft(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(turfDot(i),turfDot(i+vec2(1.,0.)),f.x),mix(turfDot(i+vec2(0.,1.)),turfDot(i+vec2(1.,1.)),f.x),f.y);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {
   vec2 p=vTurf;float d=p.y-(3.5+.35*sin(p.x*.17+.6)),near=1.-smoothstep(16.,34.,length(vViewPosition));
   float mid=turfSoft(p*1.7),fine=turfSoft(p*6.3),grain=mix(.5,turfSoft(p*23.),near);
   float yard=step(${fenced.west.toFixed(1)},p.x)*step(p.x,${fenced.east.toFixed(1)})*step(${fenced.north.toFixed(1)},p.y)*step(p.y,0.);
   float meadow=max(yard,max(1.-smoothstep(2.3,2.8,abs(d)),smoothstep(-12.,-9.5,p.x)*(1.-smoothstep(13.5,17.,p.x))*(1.-smoothstep(.5,2.,d))*smoothstep(-24.,-21.,p.y)));meadow=max(meadow,${homesteads('p')});
   // Rows too fine to see run together.
   float q=d/.24,w=fwidth(q),row=mix(.5+.5*cos(6.2832*q),.5,smoothstep(.22,.6,w));
   float strips=.8+.34*row+.3*(fine-.5)+.16*(mid-.5);
   float sward=(.72+.56*grain)*(.84+.32*fine);
   vec3 tone=mix(vec3(.84,.95,.72),vec3(1.12,1.06,.98),smoothstep(.25,.75,mid));
   diffuseColor.rgb*=mix(vec3(strips*(.86+.28*grain)),tone*sward,meadow);
  }`)
 }
}

// `yard` tells about the ground: height, path, bare, edge and inside.
export function meadow(root,{height,path,bare,edge,inside,built}){
 const all=new T.Group(),rand=dice(4127),m=new T.Object3D(),tint=new T.Color();all.name='meadow';root.add(all)
 const {west,east,north}=fenced,greens=[0x9fb04e,0x8a9f42,0xb7b45a,0x7f9440]
 const blade=sway(blades(0),'grass'),still=blades(0),leafy=blades(0),hedge=blades(0)
 for(const o of [blade,still])snowy(o,true,.72)
 // `fields` gives way to borkov-way.js, which draws its own in the last shots.
 const seasons=[],fields=[]
 const scatter=(geometry,material,list,share,when,base)=>{
  const o=new T.InstancedMesh(geometry,material,list.length);o.frustumCulled=false;o.receiveShadow=true
  for(let i=list.length-1;i>0;i--){const j=floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  list.forEach(([x,z,yaw,wide,high,color,shade=1],i)=>{m.position.set(x,height(x,z)-.01,z);m.rotation.set(0,yaw,0);m.scale.set(wide,high,wide);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,tint.set(color).multiplyScalar(shade))})
  all.add(o);const one={o,when,some:1,dense:1};seasons.push(one)
  const count=()=>{o.count=round(list.length*one.dense*one.some)};one.count=count
  if(share)onQuality(q=>{one.dense=q[share];count()})
  return o
 }
 // Nothing grows through the hat beside Líza, the chopping block or the pail.
 const spared=(x,z)=>hypot(x-5.59,z+8.64)<.5||hypot(x-9.4,z+10.7)<.5||hypot(x-6.7,z+10.6)<.45||hypot(x-at.well[0],z-at.well[1])<.86||hypot(x-at.kennel[0],z-at.kennel[1])<.95
 const grows=(x,z)=>{
  if(built(x,z)||spared(x,z)||path(x,z)<.42)return 0
  const d=z-road(x);if(abs(d)<edge(x,d>0?1:-1)+.03)return 0
  return inside(x,z)?(z<-11.3&&z>-17.4&&x<9?0:1-Math.min(1,1.7*bare(x,z))):d<3.25?1:0
 }
 // ---- Grass that stays all year.
 {
  const clumps=[],low=[],yaw=()=>rand()*6.28,add=(list,x,z,wide,high,shade)=>list.push([x,z,yaw(),wide,high,greens[floor(rand()*4)],shade])
  const spot=()=>rand()<.58?[west+.1+rand()*(east-west-.2),-.1-rand()*20.3]:[-23+36*rand(),7.5-rand()*8.7]
  for(let i=0;i<9000&&clumps.length<1400;i++){
   const [x,z]=spot(),f=grows(x,z);if(rand()>f)continue
   const patch=noise(x*.8+5,z*.8),near=path(x,z),gate=hypot(x,z-.8)<3.2;if(patch<.3&&rand()<.7)continue
   add(clumps,x,z,.7+.5*rand(),(gate?.05:.07)+(gate?.05:.15)*patch*smoothstep(near,.4,1.2)+.05*rand(),.74+.5*patch)
  }
  for(let i=0;i<16000&&low.length<4600;i++){
   const [x,z]=spot(),f=grows(x,z);if(rand()>f)continue
   const patch=noise(x*.9,z*.9+8);add(low,x,z,.22+.2*rand(),.07+.1*patch+.05*rand(),.72+.55*patch)
  }
  // Long blades where no scythe reaches: along the fence and around the trunks.
  const along=(x,z,nx,nz)=>{const s=rand()<.5?-1:1,q=s*(.07+.2*rand());x+=nx*q;z+=nz*q;if(path(x,z)<.5||hypot(x,z)<1.15||built(x,z))return;add(clumps,x,z,.6+.4*rand(),.14+.2*rand()*noise(x*1.1,z*1.1+3)+.04,.7+.35*rand())}
  for(let i=0;i<260;i++)along(west+(east-west)*rand(),0,0,1)
  for(let i=0;i<150;i++)along(west,north*rand(),1,0)
  for(let i=0;i<150;i++)along(east,north*rand(),1,0)
  for(const [x,z] of [at.pear,[-7.2,-2.6],[-13.2,6.6],[12.6,7.1]])for(let i=0;i<26;i++){const a=yaw(),r=.3+.4*rand();add(clumps,x+r*cos(a),z+r*sin(a),.7+.4*rand(),.16+.16*rand(),.7+.35*rand())}
  scatter(clump(71),blade,clumps,'grass',()=>1);scatter(turfTuft(),blade,low,'grass',name=>name==='zima'?.3:1)
 }
 {
  const list=[]
  for(let i=0;i<6000&&list.length<150;i++){
   const yard=rand()<.6,x=yard?west+1+rand()*(east-west-2):-22+34*rand(),z=yard?-.6-rand()*10.4:road(x)+(rand()<.5?-1:1)*(1.15+.5*rand())
   if(spared(x,z)||built(x,z)||yard&&(path(x,z)<.4||path(x,z)>1.1)||z<0&&z>-.3)continue
   list.push([x,z,rand()*6.28,.75+.6*rand(),.07+.05*rand(),0xffffff,.8+.35*rand()])
  }
  scatter(plantain(33),still,list,'grass',name=>name==='zima'?0:1)
 }
 // ---- Flowers: dandelions, daisies, lady's smock, buttercups, poppies and
 // cornflowers. Each kind keeps to its own patches.
 const kinds={jaro:[[0,80],[1,70],[2,44],[3,50]],leto:[[1,110],[3,70],[4,64],[5,60]],podzim:[[1,26]]}
 const heads=[0,1,2,3,4,5].map(blossom)
 for(const [season,rows] of Object.entries(kinds))for(const [kind,many] of rows){
  const list=[],field=kind>3
  for(let i=0;i<14000&&list.length<many;i++){
   const yard=!field&&rand()<.5,x=yard?west+.3+rand()*(east-west-.6):-23+36*rand(),z=yard?-.4-rand()*10.6:road(x)+(rand()<(field?.8:.55)?1.3+(field?2.3:1.3)*rand():-1.3-1.1*rand())
   if(spared(x,z)||built(x,z)||path(x,z)<.5||hypot(x,z)<1.5||z>-.25&&z<.25||inside(x,z)&&rand()<1.6*bare(x,z)||z<-11.3)continue
   if(noise(x*.55+kind*17,z*.55+kind*9)<(field?.52:.5))continue
   list.push([x,z,rand()*6.28,.95+.3*rand(),(season==='podzim'?.1:.15)+.15*rand()+(field?.14:0),0xffffff,season==='podzim'?.85:1+.15*rand()])
  }
  scatter(heads[kind],leafy,list,'blossom',name=>name===season?1:0)
 }
 // ---- The nearest fields: straw that the sickle has left, green rows in spring.
 {
  const list=[]
  for(let row=-46;row<40;row++)for(let x=-27;x<17;x++){
   const d=.24*row+.06,z=road(x)+d
   if(d<2.85&&!(x<-12.4&&d<-2.7))continue
   // Thinner the further they lie from where anybody walks.
   if(rand()<.24+.68*smoothstep(min(abs(d-2.8),abs(d+2.7)),.5,d>0?6:8.5))continue
   list.push([x+.5*rand(),z+.03*(rand()-.5),-.06*cos(x*.17+.6)+(rand()<.5?Math.PI:0),1,1,[0xffffff,0xf2e2c2,0xe4cfa4][row&1],.85+.3*rand()])
  }
  const tall=(lo,hi,colors)=>list.map(v=>{const q=v.slice();q[4]=lo+hi*noise(q[0]*.6,q[1]*.6);if(colors)q[5]=colors[floor(rand()*3)];return q})
  scatter(stubs(19),still,tall(.07,.07),'grass',name=>name==='leto'||name==='podzim'?1:0)
  fields.push(scatter(drill(37),blade,tall(.1,.08,[0x9cc04c,0x8db445,0xadc75a]),'grass',name=>name==='jaro'?.62:0))
 }
 // ---- Hedges on the balks and single trees between them, all further than
 // anybody walks.
 {
  const trees=[],bushes=[],far=[],farther=[],put=(x,z,size)=>(rand()<.28?trees:bushes).push([x,z,rand()*6.28,size*(.9+.5*rand()),size*(.85+.5*rand()),0xffffff,.8+.35*rand()])
  for(let x=-26;x<22;x+=1.3+2.6*rand())if(rand()<.7)put(x,-27.5-1.2*noise(x*.3,2)-.02*x,.9)
  for(let z=-25;z<-3;z+=1.5+2.4*rand())if(rand()<.62)put(-24.6-1.1*noise(z*.3,7),z,.8)
  for(let x=-30;x<30;x+=1.6+3*rand())if(rand()<.6)put(x,25+2*noise(x*.2,5),.95)
  for(let i=0;i<46;i++){const a=rand()*6.28,r=34+12*rand(),x=r*cos(a)-1,z=r*sin(a)-5;if(x>18&&z<4||noise(x*.13,z*.13)<.42||abs(z-road(x))<3)continue;if(x<-29)(rand()<.5?far:farther).push([x,z,rand()*6.28,1.1+.8*rand(),1.1+.9*rand(),0xffffff,.8+.3*rand()]);else put(x,z,1.35)}
  const tree=crown(611),bush=crown(907,true),green=name=>name==='zima'?0:1
  scatter(tree,hedge,trees,null,green);scatter(bush,hedge,bushes,null,green)
  fields.push(scatter(tree,hedge,far,null,green),scatter(bush,hedge,farther,null,green))
 }
 all.userData.fields=fields
 const plain=blade.color.clone()
 return {
  root:all,
  season(name){
   for(const one of seasons){one.some=one.when(name);one.o.visible=one.some>0;one.count()}
   const t=name==='podzim'?[.98,.8,.62]:name==='jaro'?[.8,1.06,.66]:[1,1,1]
   for(const o of [blade,still])o.color.copy(plain).multiply(tint.setRGB(...t))
   if(name==='leto')blade.color.multiply(tint.setRGB(1.12,1.08,.98))
   hedge.color.setRGB(...name==='podzim'?[1.75,1.02,.52]:name==='jaro'?[.95,1.15,.8]:[.92,.9,.72])
  }
 }
}
