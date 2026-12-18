import {thatch} from './thatch.js?seated'
import {actionPrompt} from './action-prompt.js'
import {historyCard} from './history-card.js?bell1955'
import {pawTexture} from './nature.js'
import {journal} from './journal.js?new-game'
import {discoveries,clearFind} from './discoveries.js?wings2'
import {countryside} from './countryside.js'
import {passage} from './passage.js'
import {melody} from './melody.js?gamevoices'
import {packing} from './packing.js?gamevoices'
import {chapter,road} from './chapter.js?departure'
import {journey} from './journey.js?farewell'
import {roadman} from './tomas.js?temple3'
import {meeting} from './meeting.js?jancik'
import {houseKeys} from './house-keys.js?family'
import {touchControls,touchDevice} from './touch.js?keycaps'
import {benchMusic} from './performance.js?bench'
import {accordion} from './accordion.js?music'
import {chapelPrayer} from './prayer.js?hat'
import {feeding} from './feeding.js?bench'
import {harvest} from './harvest.js?gamevoices'
import {appleTree} from './apples.js?gamevoices'
import {chopping} from './chopping.js?gamevoices'
import {woodpile,blockX,blockZ,blockDistance} from './woodpile.js?axe'
import {gardenBench,plainBench,doorstepSeat} from './bench.js?seat'
import {grapevine} from './grapevine.js'
import {paintHouse} from './folk.js?homes'
import {windlass} from './windlass.js?water'
import {wellStone} from './well-stone.js'
import {belfry} from './belfry.js?journey'
import {cx,cz} from './chapel.mjs'
import {fence} from './fence.js'
import {windows} from './windows.js?lime'
import {fallingLeaves} from './falling-leaves.js'
import {yardCat} from './cat.js?pet'
import {catWater} from './cat-water.js?lines'
import {poultry} from './chickens.js?voice'
import {songbirds} from './birds.js?voice'
import {butterflies} from './butterflies.js?wings2'
import {sway,advanceWind,windShadows} from './breeze.js?canopy'
import {grassMargin} from './terrain.js?chapter'
import {soundscape} from './sound.js?finds'
import {walker,packedWalkSpeed,freeWalkSpeed} from './walker.js?felt-low'
import {orchard} from './orchard.js?nestView'
import {tuft,flowers} from './garden.js?canopy'
import {views} from './view.js?hud'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {furnish} from './details.js?books'
import {bookPacking} from './books.js?cabinet'
import {post} from './post.js?hills'
const $=q=>document.querySelector(q),V=T.Vector3
const start=$('#startGame')
const meter=start.querySelector('progress')
const loadingLabel=start.querySelector('span')
function loading(percent){
 const value=Math.floor(percent)
 if(value===meter.value)return
 meter.value=value
 loadingLabel.textContent='Načítám hru　'+value+' %'
}
loading(5)
const render=new T.WebGLRenderer({antialias:false})
document.body.prepend(render.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.045,340)
// Progress measures startup work, including parsing and the first render.
async function loadData(url,format){
 const response=await fetch(url)
 if(!response.ok)throw new Error(url+' HTTP '+response.status)
 return response[format]()
}
let assetsReady=0
const [world,raw,atlas,tree]=await Promise.all([
 loadData('world.json?seated','json'),
 loadData('light.bin?seated','arrayBuffer'),
 ...['atlas.png','tree.png'].map(f=>new T.TextureLoader().loadAsync(f))
].map(async task=>{
 const result=await task
 loading(5+5*++assetsReady)
 return result
}))
const {boxes,trees,stops}=world
// Keep the full foundation footprint for navigation under the recessed facade.
const obstacles=boxes.filter(b=>b[9]).map(b=>{
 const [x,y,z,w,h,d]=b
 if(w===5.73)return [x-Math.sign(x)*.135,y,z,6,h,d]
 if(d===4.73)return [x,y,z-Math.sign(z)*.135,w,h,5]
 return b
})
const sun=new T.DirectionalLight(0xffda98,3.8)
sun.position.set(-25.2,26,-16.4);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:74})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
scene.add(sun,new T.HemisphereLight(0xfffaff,0xe5bd8c,.43))
scene.background=new T.Color(0xc9dcef);scene.fog=new T.FogExp2(0xe6d7bd,.026)
function add(g,m,x,y,z){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);windShadows(o);o.receiveShadow=o.castShadow=true;scene.add(o);return o
}
const maps=[]
for(let i=0;i<4;i++){
 let c=document.createElement('canvas');c.width=c.height=608
 c.getContext('2d').drawImage(atlas.image,i%2*627+10,Math.floor(i/2)*627+10,607,607,0,0,608,608)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;maps.push(t)
}
countryside(scene,maps[2],touchDevice)
function texture(t){t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
const ground=texture(new T.DataTexture(new Uint8Array(raw,0,65536),128,128))
const walls=texture(new T.DataTexture(new Uint8Array(raw,65536,9216),48,48))
const probes=texture(new T.Data3DTexture(new Uint8Array(raw,74752),5,3,48))
const pawMap=pawTexture()
const materials=maps.map((map,i)=>{
 let m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:[.035,.04,.085,.07][i],roughness:.88})
 m.customProgramCacheKey=()=>String(i)
 m.onBeforeCompile=s=>{
 if(i===2)s.uniforms.pawMap={value:pawMap}
 Object.assign(s.uniforms,{ground:{value:ground},walls:{value:walls},probes:{value:probes}})
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 ${i===0?`if(abs(normal.y)<.1){
  vMapUv=vec2(abs(normal.x)>.5?wp.z:wp.x,wp.y)/2.6;
  vBumpMapUv=vMapUv;
 }`:''}`)
 s.fragmentShader=`varying vec3 wp;uniform sampler2D ground,walls;
 ${i===2?'uniform sampler2D pawMap;':''}uniform highp sampler3D probes;
 vec3 probe(float a){vec3 q=clamp((wp-vec3(-8.,1.,-16.))/vec3(4.,3.,4.),vec3(0.),vec3(4.,2.,7.));q.z+=8.*a;return texture(probes,(q+.5)/vec3(5.,3.,48.)).rgb;}
 float stain(){return smoothstep(.3,.85,.53+.25*sin(wp.x*2.+sin(wp.z*3.))+.18*cos(wp.z*4.2+wp.x));}
 `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 ${i===0?'diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb,.33);':''}
 float wet=stain()*exp(-max(wp.y,0.)*4.);
 roughnessFactor-=.57*wet;
 diffuseColor.rgb*=1.-.38*wet-.14*exp(-abs(wp.y-.3)*2.);`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 vec3 gi=probe(N.x>0.?0.:1.)*N.x*N.x+probe(N.y>0.?2.:3.)*N.y*N.y+probe(N.z>0.?4.:5.)*N.z*N.z;
 if(wp.y<.01)gi=texture2D(ground,(wp.xz+vec2(20.,26.))/vec2(40.,44.)).rgb;
 ${world.surfaces.slice(1).map(([x,y,z,w,h],j)=>`if(abs(wp.x-(${x}))<.02 && wp.y<3.3 && abs(wp.z-(${z.toFixed(3)}))<${w/2}.)gi=texture2D(walls,vec2((wp.z-(${z.toFixed(3)}))/${w}.+.5,(clamp(wp.y/3.3,.042,.958)+${j}.)*.25)).rgb;`.replace('7.5.','7.5').replace('4.5.','4.5')).join('\n')}
 reflectedLight.indirectDiffuse+=gi*diffuseColor.rgb*.76;`)
 if(i===2)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 paw=texture2D(pawMap,vec2(wp.x/3.+.5,(-wp.z-1.)/6.)).rgb;
 vec2 slope=paw.gb-vec2(128./255.);
 normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*1.45);
 diffuseColor.rgb*=1.-.81*paw.r+.5*length(slope);
 roughnessFactor=max(.28,roughnessFactor-.17*paw.r);`)
 };return m
})
const batch=new Map(),tmp=new T.Object3D()
function submit(kind,g,m,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
 const key=[kind,Math.floor(x/8),Math.floor(z/8)].join('/')
 if(!batch.has(key))batch.set(key,{g,m,list:[]})
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
 const matrix=tmp.matrix.clone()
 batch.get(key).list.push([matrix,new T.Color(c)])
 return matrix
}
function flush(){
 for(let {g,m,list} of batch.values()){
 let o=new T.InstancedMesh(g,m,list.length)
 list.forEach(([a,c],i)=>{o.setMatrixAt(i,a);o.setColorAt(i,c)})
 windShadows(o);o.castShadow=o.receiveShadow=true;scene.add(o)
 }batch.clear()
}
const cube=new T.BoxGeometry()
thatch(add,boxes)
const gate=passage(scene,boxes,maps[1])
for(let [x,y,z,w,h,d,m,c,a=0,,tag] of gate.fixed){
 if(tag==='bench'||tag==='thatch-x'||tag==='thatch-z')continue
 // Replace only the placeholder latch at Kubínek’s entrance.
 if(x<0&&(c==='32271b'||c==='342618')&&Math.abs(z-3.21)<.12)continue
 if(c==='ad926e'||c==='886645')continue
 if(c==='243238'||c==='557779'||c==='f4e3c2')continue
 // Per-face world-scale UVs follow the local plank and tile axes.
 let key=[m,w,h,d].join(':'),g=cube.clone(),uv=g.attributes.uv
 for(let j=0;j<24;j++){
 const face=j>>3,u=face===0?d:w,v=face===1?d:h
 const scale=[2.6,1.35,3.8,1.9][m]
 uv.setXY(j,uv.getX(j)*u/scale,uv.getY(j)*v/scale)
 }
 submit(key,g,materials[m],x,y,z,w,h,d,'#'+c,a)
}
const fenceSeats=fence(boxes,submit,maps[1])
flush()
tree.colorSpace=T.SRGBColorSpace
const audio=soundscape(trees)
const story=chapter(audio)
loading(35)
// Weight the two parallel downloads by model size. Without Content-Length
// the completion of each parsed model still advances the meter.
const modelProgress=[0,0]
async function loadModel(index,load){
 function report(fraction){
  modelProgress[index]=fraction
  loading(35+32*modelProgress[0]+18*modelProgress[1])
 }
 const model=await load(event=>{
  if(event.total>0)report(.95*Math.min(1,event.loaded/event.total))
 })
 report(1)
 return model
}
const [player,tom]=await Promise.all([
 loadModel(0,progress=>walker(scene,audio.contact,progress)),
 loadModel(1,progress=>roadman(scene,progress))
])
const books=bookPacking(scene,player,maps[1],audio)
let minigame=null
function finishGame(success){
 const game=minigame
 minigame=null
 if(game!==diary.open&&(!success||game===openMelody))audio.stopCues()
 keys.clear()
 controls.show(active)
 if(success){
  if(game===openAlmara)books.start()
  else if(game===catching.open)apples.caught(success)
  else if(game===openMelody)music.interact(pos,true)
 }
 if(active&&!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
}
const openAlmara=packing(audio,finishGame)
const openMelody=melody(audio,finishGame,toggleAudio)
function startGame(open){
 if(minigame)return
 historyHints.update(null)
 minigame=open
 reading=false
 vel.set(0,0,0)
 keys.clear()
 controls.show(false)
 document.exitPointerLock?.()
 open()
}
const doorKeys=houseKeys(scene,player,audio)
const conversation=meeting(scene,tom,player,doorKeys,audio,books,gate.leaf)
const view=views(scene,cam,boxes,trees)
const apples=appleTree(add,audio,()=>startGame(catching.open))
const {seats:branches,crowns,nest,nestDepth,map:leafTexture}=orchard(trees,tree,add,view.overview,submit,apples)
const catching=harvest(scene,player,apples,audio,finishGame)
flush()
const birds=songbirds(scene,branches,fenceSeats,location.search.includes('stats'),()=>remark('birds'))
furnish(add,maps)
const feed=feeding(scene,add,maps,audio)
plainBench(add,gardenBench(add,world))
obstacles.push([doorstepSeat.x,0,doorstepSeat.z,doorstepSeat.width,.44,doorstepSeat.depth],
 [doorstepSeat.x,0,doorstepSeat.z+.38,.5,.5,.54])
const music=benchMusic(world.bench,accordion(add,world.bench),audio,player,books)
const firewood=chopping(scene,woodpile(add,maps),player,audio,finishGame)
const prayer=chapelPrayer(scene,audio)
const bell=belfry(add,maps,audio)
wellStone(add)
paintHouse(add)
grapevine(add)
const well=windlass(add,maps,audio)
const mirror=new Reflector(new T.CircleGeometry(.82,48),{textureWidth:512,textureHeight:512,color:0x657478})
mirror.rotation.x=-Math.PI/2;mirror.position.set(2,.64,-8);scene.add(mirror)
const updateWindows=windows(scene,boxes,submit,cam,mirror)
flush()
let flutter
const worker=new Worker('scatter.js?chapter',{type:'module'})
worker.onmessage=({data})=>{
 const meadow=sway(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}),'grass')
 if(location.search.includes('stats'))console.info('Grass blades',data.filter(v=>v[2]).length*7)
 let blade=tuft(),rock=new T.IcosahedronGeometry(.5,0),m=new T.MeshStandardMaterial({side:T.DoubleSide})
 for(let [x,z,b,r,s,t] of data){
  if(Math.abs(x-doorstepSeat.x)<1.02+.1*r&&Math.abs(z-doorstepSeat.z-.22)<.7+.1*r)continue
  if(clearFind(x,z)||gate.clear(x,z)||feed.cleared(x,z)||blockDistance(x,z)<.98+.11*r)continue
 if(x<-1.85+ .08*Math.sin(z*9)&&Math.abs(z-world.bench.z)<1.02&&x>-3)continue
 if(x<cx+2.15&&Math.abs(z-cz)<2.13)continue
 let h=b?.12+.25*r:.015+s*.045
 if(b&&Math.hypot(x-3,z-5)<1.86)h*=.22
 submit(b?'grass':'stone',b?blade:rock,b?meadow:m,x,b?0:h*.4,z,b?.32:h*2,h,b?.32:h,b?[0x82923b,0x989d48,0xb5ab60,0x697d37][Math.floor(t*4)]:0x968267,b?0:s*.7,t*6,b?0:r*.6)
 }
 flutter=butterflies(scene,flowers(submit,free,grassMargin),free,secrets.butterfly)
 flush();worker.terminate()
}
const draw=post(render,scene,cam,sun,probes,touchDevice),keys=new Set(),pos=new V(.7,0,9),vel=new V()
let yaw=.10,pitch=-.07,active=false,drag=false,step=0,near,reading=false
const canvas=render.domElement
const atSister=new URLSearchParams(location.search).has('marianna')
if(atSister){
 pos.copy(conversation.visits.sister.root.position)
 pos.x+=1.46
 yaw=Math.PI/2;pitch=-.14
 view.toggle()
}
const atKeys=new URLSearchParams(location.search).has('klice')
if(atKeys){
 pos.set(-1.48,0,3.21)
 yaw=Math.PI/2;pitch=-.22
 view.toggle()
}
const atFeed=new URLSearchParams(location.search).has('zrni')
const atDish=new URLSearchParams(location.search).has('miska')
if(atFeed||atDish){
 pos.set(...(atFeed?[feed.sack.x+.91,0,feed.sack.z-.45]:[-.72,0,2.17]))
 yaw=atFeed?2.03:1.603
 pitch=atFeed?-.81:-.788
 view.toggle()
}
const atApple=new URLSearchParams(location.search).has('jablon')
if(atApple){
 pos.set(1.83,0,5.25)
 yaw=Math.atan2(pos.x-3,pos.z-5)-1.12
 pitch=-.07
}
const atBlock=new URLSearchParams(location.search).has('spalek')
if(atBlock){
 pos.set(-.12,0,10.81)
 yaw=Math.atan2(pos.x-blockX,pos.z-blockZ)
 pitch=-.437
 view.toggle()
}
const atBench=new URLSearchParams(location.search).has('lavicka')
if(atBench){
 pos.set(.47,0,7.77)
 yaw=Math.atan2(pos.x-world.bench.x,pos.z-world.bench.z)
 pitch=-.304
 view.toggle()
}
const atAccordion=new URLSearchParams(location.search).has('harmonika')
if(atAccordion){
 pos.set(world.bench.x+.84,0,world.bench.z+.29)
 yaw=Math.atan2(.824,-.454)
 pitch=-.84
 if(!view.firstPerson)view.toggle()
}
const atVine=new URLSearchParams(location.search).has('vinic')
if(atVine){
 pos.set(5.65,0,-.38)
 yaw=-1.01
 pitch=.04
 view.toggle()
}
const atHome=new URLSearchParams(location.search).has('dum')
const atFolk=new URLSearchParams(location.search).has('naves')
if(atHome||atFolk){
 pos.set(...(atHome?[3.8,0,6.65]:[2.26,0,-10.55]))
 yaw=atHome?1.485:-1.65
 pitch=atHome?.069:.082
 view.toggle()
}
const atRope=new URLSearchParams(location.search).has('zvon')
const atCrank=new URLSearchParams(location.search).has('rumpal')
if(atCrank){
 pos.set(3.958,0,-8.58)
 yaw=1.74
 pitch=.03
 player.root.rotation.y=-.645
}
const atTracks=new URLSearchParams(location.search).has('stopy')
const atCap=new URLSearchParams(location.search).has('hrib')
if(atTracks||atCap){
 if(atCap)pos.set(3.55,0,-10.65)
 else pos.set(.45,0,-1.03)
 yaw=atCap?-.61:0;pitch=atCap?-.92:-.91
 if(!view.firstPerson)view.toggle()
}
const atNest=new URLSearchParams(location.search).has('hnizdo')
if(atNest){
 pos.set(nest.x+.48,0,nest.z+1.52)
 yaw=Math.atan2(pos.x-nest.x,pos.z-nest.z)
 pitch=.86
 if(!view.firstPerson)view.toggle()
}
const atClover=new URLSearchParams(location.search).has('ctyrlistek')
if(atClover){
 pos.set(1.86,0,10.22)
 yaw=0;pitch=-.82
 if(!view.firstPerson)view.toggle()
}
const atRoof=new URLSearchParams(location.search).has('krov')
const atWell=atRoof||new URLSearchParams(location.search).has('studna')
const atChapel=new URLSearchParams(location.search).has('kaplicka')
if(atChapel&&!atWell){
 pos.set(1.6,0,cz-3.55)
 yaw=Math.atan2(pos.x-cx,pos.z-cz)
 pitch=.312
 view.toggle()
}
if(atRoof){
 pos.set(5.1,0,-6.25)
 yaw=1.057;pitch=.435
 if(!view.firstPerson)view.toggle()
}else if(atWell){
 pos.set(4.08,0,-7.16)
 yaw=.86
 pitch=-.32
 view.toggle()
}
if(atRope){
 pos.set(cx+1.85,0,cz)
 yaw=Math.PI/2
 pitch=-.34
 if(!view.firstPerson)view.toggle()
}
const atPrayer=new URLSearchParams(location.search).has('modlitba')
if(atPrayer){
 pos.set(cx+.24,0,cz-.15)
 yaw=Math.PI/2
 pitch=.12
 view.toggle()
}
const atTom=new URLSearchParams(location.search).has('tomas')
if(atTom){
 pos.copy(tom.position);pos.z+=3.8
 yaw=0;pitch=-.19
 if(!view.firstPerson)view.toggle()
}
const atNeighbor=new URLSearchParams(location.search).get('soused')
if(atNeighbor==='1'||atNeighbor==='2'){
 const distant=new URLSearchParams(location.search).has('odstup')
 pos.set(conversation.visits.homes[Number(atNeighbor)-1].x,0,distant?-11.45:-14.3)
 yaw=0;pitch=atNeighbor==='2'?-.28:-.05
 if(distant&&atNeighbor==='2'){
  pos.set(3.42,0,-12.68)
  yaw=Math.atan2(pos.x-doorstepSeat.x,pos.z-doorstepSeat.z)
  pitch=-.22
 }
 if(!view.firstPerson)view.toggle()
}
const atBooks=new URLSearchParams(location.search).has('knihy')
if(atBooks){
 pos.set(-.94,0,4.63)
 yaw=Math.PI/2;pitch=-.38
 if(!view.firstPerson)view.toggle()
}
const atFields=new URLSearchParams(location.search).has('krajina')
if(atFields){
 pos.set(-7.3,0,road.z)
 yaw=Math.PI/2;pitch=.025
 if(!view.firstPerson)view.toggle()
}
const destination=atTracks?'Ke stopám　 →':atCap?'K hřibu　 →':atNest?'Ke hnízdu　 →':atClover?'Ke čtyřlístku　 →':atFields?'K polím　 →':atSister?'Za Mariannou　 →':atNeighbor?'K sousedům　 →':atBooks?'Ke knihám　 →':atTom?'Za Tomášem　 →':atKeys?'Ke dveřím　 →':atVine?'K vinné révě　 →':atAccordion?'K harmonice　 →':atPrayer?'K oltáři　 →':atFeed?'K pytli se zrním　 →':atDish?'K misce　 →':atCrank?'K rumpálu　 →':atApple?'K jabloni　 →':atBlock?'Ke špalku　 →':atBench?'K lavičce　 →':atHome?'Ke Kubínkovu domu　 →':atFolk?'Na náves　 →':atRope?'Ke zvonu　 →':atWell?'Ke studni　 →':atChapel?'Ke kapličce　 →':'Vstoupit na dvůr　 →'
const normalStart=![atTracks,atCap,atNest,atClover,atFields,atSister,atNeighbor,atBooks,atTom,atKeys,atVine,atAccordion,atPrayer,atFeed,atDish,atCrank,atApple,atBlock,atBench,atHome,atFolk,atRope,atWell,atChapel].some(Boolean)

let entered=false,walked=0,running=0,trip=0
let flockQuiet=0
function remark(name){
 if(story.active||minigame||music.active||prayer.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy||feed.busy)return
 if(name==='birds'||name==='hens'){
  // Share a minute of gameplay between alarms, even from different flocks.
  if(flockQuiet<=0&&audio.once(name))flockQuiet=60
  return
 }
 audio.say(name,name,true)
}
function journeyVoice(lastPos){
 const ready=checklist.ready()
 if(lastPos.z>=1&&pos.z<1){
  if(books.packed&&music.carrying&&doorKeys.taken)audio.once('bless-home','home',false)
  else remark('journey')
 }
 // Only prompt for missing items on the road out, never on a trip to the well.
 if(!ready&&pos.distanceTo(road)<2.5){
  if(!books.packed)audio.once('empty-pack')
  else if(!music.carrying)audio.once('forgot-music')
  else if(doorKeys.taken&&!conversation.done)audio.once('find-tomas')
  return
 }
 if(!books.packed){
  if(books.prompt(pos))audio.once('choose-books','books')
  else if(music.near(pos))audio.once('books-first')
 }
 waterRun.observe(pos)
 const dx=tom.position.x-pos.x,dz=tom.position.z-pos.z,d=Math.hypot(dx,dz)
 if(!conversation.done&&d<6&&(-dx*Math.sin(yaw)-dz*Math.cos(yaw))>.55*d){
  audio.once('spot-tomas')
 }
 if(doorKeys.taken&&books.packed&&music.carrying&&pos.z>1&&pos.z<4&&Math.sin(yaw)>.6)
  audio.once('goodbye-home','home')
 if(ready)audio.once('ready-to-go')
}
function travelVoice(dt,speed){
 if(!dt||music.active||prayer.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)return
 if(speed>.16){
  walked+=dt
  if(speed>1.2){
   if(running<2&&running+dt>=2)remark('run')
   running+=dt
  }else if(walked>=9){
   remark(books.packed&&trip++%2?'load':'walking')
   walked=0
  }
 }else{
  if(running>1.5)remark('rest')
  running=0;walked=0
 }
}
function play(v){
 if(story.ended)return
 story.pause(!v)
 conversation.pause(!v)
 if(!v){music.stop();historyHints.update(null)}
 controls.show(v)
 audio.play(v)
 if(v&&!entered){
  entered=true
  if(normalStart)story.begin(false,pos)
 }
 $('#view').hidden=!v;active=v;vel.set(0,0,0);$('main').inert=v;keys.clear();$('main').style.opacity=v?0:1;start.disabled=v;$('b').hidden=!v||!view.firstPerson
 if(!v){showAction('');$('aside').textContent='';start.textContent='Pokračovat　 →'}
}
function look(dx,dy){
 if(secrets.busy||historyHints.visible)return
 if(story.active)return
 if(!active||conversation.active||books.busy||waterRun.busy||doorKeys.busy||music.active||prayer.active)return
 yaw-=dx;pitch=T.MathUtils.clamp(pitch-dy,-1.45,1.45)
}
function camera(){
 if(secrets.busy||historyHints.visible)return
 if(story.active)return
 if(active&&!conversation.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!music.active&&!prayer.active){view.toggle();$('b').hidden=!view.firstPerson}
}
function toggleAudio(){
 const enabled=audio.toggle()
 $('#muted').hidden=enabled
 $('#sound').textContent=enabled?'Vypnout zvuk':'Zapnout zvuk'
 $('#volume').setAttribute('aria-pressed',String(!enabled))
}
function atBenchActions(){
 return active&&!story.active&&!music.active&&!conversation.active&&!prayer.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!feed.busy&&music.near(pos)
}
function playSong(){
 if(!atBenchActions()||secrets.busy||minigame)return
 startGame(openMelody)
}
function canLeave(){
 return checklist.ready()&&pos.distanceTo(road)<1.55&&!feed.busy&&!apples.gathering&&!prayer.active&&!music.active&&!conversation.active&&!waterRun.busy&&!doorKeys.busy
}
function interact(){
 if(active&&secrets.inspecting){secrets.interact(pos);return}
 if(!active||minigame||secrets.busy)return
 if(story.active){story.finish();return}
 if(canLeave()){
  vel.set(0,0,0);keys.clear();reading=false
  story.begin(true,pos)
  return
 }
 if(active&&conversation.active){conversation.finish();return}
 if(active&&!feed.busy&&!music.active&&!prayer.active&&!doorKeys.busy&&!books.busy&&!waterRun.busy&&conversation.start(pos)){
  vel.set(0,0,0);reading=false;return
 }
 if(!active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)return
 if(conversation.prompt(pos))return
  if(music.active||atBenchActions()){music.interact(pos);vel.set(0,0,0);reading=false}
  else if(prayer.active||prayer.prompt(pos)){prayer.interact(pos);vel.set(0,0,0);reading=false}
  else if(!feed.busy&&waterRun.prompt(pos)){waterRun.interact(pos);vel.set(0,0,0);reading=false}
  else if(feed.prompt(pos)){feed.interact(pos,yaw);vel.set(0,0,0)}
  else if(!books.packed&&books.prompt(pos))startGame(openAlmara)
  else if(doorKeys.prompt(pos)){doorKeys.interact(pos);vel.set(0,0,0);reading=false}
  else if(firewood.prompt(pos))startGame(firewood.open)
  else if(apples.prompt(pos)){apples.interact(pos);if(apples.gathering)vel.set(0,0,0)}
  else if(bell.prompt(pos))bell.pull(pos)
  else if(secrets.prompt&&!well.prompt(pos)){
   vel.set(0,0,0);reading=false;secrets.interact(pos)
  }
  else if(near&&!well.near(pos)){
   reading=!reading
   if(reading)audio.say('orchard-road')
  }
}
const promptPanel=$('article')
const showAction=actionPrompt(promptPanel,touchDevice)
const controls=touchControls(canvas,{look,camera,interact,playSong,audio:toggleAudio,pause:()=>play(false)})
start.onclick=()=>{
 play(true)
 if(!touchDevice)canvas.requestPointerLock?.()?.catch(()=>{})
}
document.onpointerlockchange=()=>{if(active&&!document.pointerLockElement&&!touchDevice&&!minigame&&!historyHints.visible)play(false)}
if(!touchDevice){
 // Pointer lock routes mouse clicks to the canvas instead of the HUD.
 promptPanel.onclick=()=>{if(promptPanel.dataset.discovery)interact()}
 canvas.onclick=()=>{if(document.pointerLockElement===canvas&&promptPanel.dataset.discovery)interact()}
 canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>drag=false
 document.onmousemove=e=>{
  if(drag||document.pointerLockElement)look(e.movementX*.0023,e.movementY*.0023)
 }
}
window.onkeydown=e=>{
 if(!active||minigame||historyHints.visible)return
 if(active&&e.code==='KeyI'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  historyHints.open()
  return
 }
 keys.add(e.code)
 if(e.repeat)return
 if(e.code==='KeyJ')diary.launch.click()
 if(e.code==='KeyQ')checklist.switchList()
 if(e.code==='KeyC')camera()
 if(e.code==='KeyM')toggleAudio()
 if(e.code==='Escape')play(false)
 if(e.code==='KeyE')interact()
 if(e.code==='KeyF')playSong()
}
window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear()
function free(x,z){
 return (Math.abs(x)<8.7||(x>cx-1.6&&x<cx+2&&Math.abs(z-cz)<1.64))&&z>-16&&z<12.15&&!feed.blocked(x,z)&&blockDistance(x,z)>.63&&Math.hypot(x-2,z+8)>1.49&&!trees.some(([a,b])=>Math.hypot(x-a,z-b)<.94)&&!obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2+.29&&Math.abs(z-b)<d/2+.29)
}
const windView=new V()
const drift=fallingLeaves(crowns,leafTexture,add,free,location.search.includes('stats'))
const cat=yardCat(scene,free,(p,q)=>{audio.meow(p,q);remark("cat")},location.search.includes('stats'))
const diary=journal(finishGame,audio)
const secrets=discoveries(scene,diary,cat,player,audio,nest)
diary.launch.onclick=()=>{
 if(!active||minigame||story.active||conversation.active||prayer.active||music.active||books.busy||waterRun.busy||doorKeys.busy||apples.gathering||feed.busy||secrets.busy)return
 startGame(diary.open)
}
const waterRun=catWater(scene,player,feed,well,audio,cat)
const hens=poultry(scene,(x,z)=>free(x,z)&&Math.hypot(x-cat.position.x,z-cat.position.z)>.51,location.search.includes('stats'),audio.poultry,()=>remark("hens"))
const checklist=journey({firewood,books,music,doorKeys,conversation,feed,waterRun,apples,prayer,bell,tom,bench:world.bench,touch:touchDevice})
// Looking at a card suspends the current scene without entering the pause
// menu, advancing dialogue, or changing story and journal progress.
let restoreLock=false
const historyHints=historyCard(()=>{
 restoreLock=document.pointerLockElement===canvas
 drag=false
 keys.clear()
 vel.set(0,0,0)
 controls.show(false)
 story.pause(true)
 conversation.pause(true)
 if(restoreLock)document.exitPointerLock()
},()=>{
 keys.clear()
 if(!active)return
 story.pause(false)
 conversation.pause(false)
 controls.show(true)
 if(restoreLock)canvas.requestPointerLock?.()?.catch(()=>{})
})
function currentHistoryTopic(){
 if(!active)return null
 if(story.active)return story.historyTopic
 if(secrets.busy||music.active||prayer.active||waterRun.busy||doorKeys.busy||feed.busy||apples.gathering)return null
 if(books.busy)return 'green_almarka'
 const topic=conversation.historyTopic(pos)
 if(topic||conversation.active)return topic
 if(books.prompt(pos))return books.packed?'green_almarka':'books_and_spolky'
 if(music.near(pos))return 'harmonica'
 if(Math.abs(pos.x-cx)<3.2&&Math.abs(pos.z-cz)<2.5)return 'blazovice_bell'
 if(pos.distanceTo(road)<2.6)return 'departure'
 return null
}
let prev=performance.now(),frames=[]
function tick(now){
 if(historyHints.visible){prev=now;requestAnimationFrame(tick);return}
 const dt=active?Math.min(.06,(now-prev)/1000):0;frames.push(now-prev);prev=now
 secrets.advance(dt)
 if(minigame){
  if(frames.length===90){
   if((minigame===catching.open||minigame===firewood.open)&&location.search.includes('stats')){
    frames.sort((a,b)=>a-b)
    console.info('Minigame 90 frames median/p95 ms',frames[45],frames[85])
   }
   frames=[]
  }
  audio.update(pos,yaw,minigame===openMelody)
  if(minigame===catching.open||minigame===firewood.open){
   const elapsed=document.hidden?0:dt
   if(minigame===firewood.open)firewood.update(elapsed,cam)
   else{
    catching.update(elapsed,cam)
    hens(elapsed,player.root.position,catching.food,()=>{})
   }
   advanceWind(elapsed)
   updateWindows()
   draw(true)
  }
  requestAnimationFrame(tick)
  return
 }
 const lastPos=pos.clone()
 const pad=controls.input
 const walkSpeed=books.packed?packedWalkSpeed:freeWalkSpeed
 const input=new V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW')).normalize()
 if(pad.x||pad.z)input.set(pad.x,0,pad.z)
 input.applyAxisAngle(new V(0,1,0),yaw)
 const crankKey=active&&!story.active&&!conversation.active&&(keys.has('KeyE')||pad.held)&&!input.lengthSq()
 if(well.approach(pos,dt,crankKey))vel.set(0,0,0)
 vel.lerp(input.multiplyScalar(active&&!story.active&&!conversation.active&&!books.busy&&!waterRun.busy&&!doorKeys.busy&&!music.active&&!prayer.active&&!apples.gathering&&!secrets.busy&&!feed.busy?(keys.has('ShiftLeft')||pad.run?3.7:walkSpeed):0),1-Math.exp(-dt*10))
 for(let a of ['x','z']){
 let t=pos.clone();t[a]+=vel[a]*dt
 if(free(t.x,t.z)&&t.distanceTo(tom.position)>.84&&t.distanceTo(conversation.visits.sister.root.position)>.69)pos.copy(t);else vel[a]=0
 }
 story.update(dt,pos)
 if(story.ended){
  historyHints.update(null)
  controls.show(false)
  showAction('');$('aside').textContent=''
  $('#view').hidden=$('b').hidden=true
  checklist.update(false,true,false,cam,0)
  audio.play(false)
  return
 }
 const praying=prayer.update(dt,pos)
 const performing=music.update(dt,pos)
 doorKeys.update(dt)
 books.update(dt)
 waterRun.update(dt)
 conversation.update(dt,pos)
 const cinematic=!!(secrets.busy||story.active||praying||music.active||conversation.active||books.busy||waterRun.busy||doorKeys.busy)
 const picking=apples.update(dt,pos,free)
 const delta=pos.clone().sub(lastPos)
 const speed=Math.min(1,delta.length()/Math.max(.001,dt)*.5)
 step+=delta.length()*4.4
 if(!story.active)travelVoice(dt,speed)
 if(dt&&!cinematic&&!feed.busy&&!apples.gathering)journeyVoice(lastPos)
 audio.update(pos,yaw,music.playing)
 const turning=well.update(dt,pos,crankKey)
 const feedingArm=feed.update(dt,pos)
 const ringing=bell.update(pos)
 secrets.stroke(dt,pos,free)
 player.update(pos,delta,dt,cinematic||!view.firstPerson,active,performing||praying||ringing||turning||feedingArm||picking)
 view.update(pos,yaw,pitch,step,speed,dt,story.active)
 flutter?.(dt,secrets.watching,secrets.inspecting)
 secrets.frame(cam,pos)
 nestDepth.value=secrets.inspectingNest?cam.position.distanceTo(nest)+.02:0
 prayer.frame(cam)
 music.frame(cam)
 doorKeys.frame(cam)
 books.frame(cam)
 waterRun.frame(cam)
 conversation.frame(cam,pos)
 story.frame(cam,pos)
 secrets.update(dt,pos,active&&!cinematic&&!feed.busy&&!apples.gathering&&!turning&&!ringing)
 historyHints.update(currentHistoryTopic())
 checklist.update(active,cinematic,view.overview.value,cam,dt,canLeave())
 $('#houseKeys').hidden=secrets.inspecting||!active||!doorKeys.carried
 if(active){
 $('#view').hidden=cinematic
 $('b').hidden=cinematic||!view.firstPerson
 near=stops.find(([x,z])=>Math.hypot(x-pos.x,z-pos.z)<(x===-2?1.9:2.45))
 if(!near||well.near(pos)||books.busy)reading=false
 const chapelHint=prayer.prompt(pos)
 const benchActions=atBenchActions()
 const hint=secrets.inspecting?'E　·　Zpět do hry':secrets.busy?'Kocour spokojeně přede…':story.active?story.prompt:canLeave()?'E　·　Vyrazit na cestu a ukončit kapitolu':benchActions?music.prompt(pos):books.busy?books.prompt(pos):conversation.prompt(pos)|| (music.active?music.prompt(pos):praying||chapelHint?chapelHint:(!feed.busy&&waterRun.prompt(pos))||feed.prompt(pos)||books.prompt(pos)||doorKeys.prompt(pos)||firewood.prompt(pos)||apples.prompt(pos)||bell.prompt(pos)||well.prompt(pos)||secrets.prompt||(near?(reading?near[3]:'E　·　'+near[2]+(near[0]===2?'　·　Klika je na východní straně':'')):'')||waterRun.hint(pos)||(doorKeys.carried&&!books.packed?'Zabal knihy u stolu před domem.':books.packed&&!music.carrying?'Zabal harmoniku u lavičky.':doorKeys.carried?'Najdi Tomáše na návsi mezi studnou a kapličkou.':conversation.done&&!conversation.visits.sister.done?'Marianna čeká na dvoře u vrat.':conversation.done&&!conversation.visits.done?conversation.visits.hint():''))
 if(!touchDevice){
  const clickable=secrets.inspecting||!!secrets.prompt&&hint===secrets.prompt
  if(clickable!==!!promptPanel.dataset.discovery){
   if(clickable)promptPanel.dataset.discovery='true'
   else delete promptPanel.dataset.discovery
   promptPanel.style.pointerEvents=clickable?'auto':''
   promptPanel.style.cursor=clickable?'pointer':''
  }
 }
 showAction(controls.display(hint,reading&&!story.active,cinematic,benchActions),benchActions)
 $('aside').textContent=secrets.inspecting||story.active||conversation.active?'':performing?(music.playing?'Hra na harmoniku':''):praying?'':pos.z<1?'Blažovická náves':'Kubínkův dvůr'
 }

 advanceWind(dt)
 drift(dt,pos,cam.getWorldDirection(windView))
 if(flockQuiet>0)flockQuiet-=dt
 birds(dt,pos)
 cat.update(dt,pos)
 hens(dt,pos,feed.food,feed.peck)
 updateWindows()
 draw(cinematic)
 if(frames.length===90){
 if(location.search.includes('stats'))audio.stats()
 frames.sort((a,b)=>a-b);if(location.search.includes('stats'))console.info('90 frames median/p95 ms, x,z',frames[45],frames[85],pos.x,pos.z,cam.position.y,view.mode,player.legs.map(l=>l.foot.position.toArray().map(n=>n.toFixed(3)).join(",")).join(" / "));frames=[]
 }
 requestAnimationFrame(tick)
}
loading(95)
tick(prev)
start.textContent=normalStart?'Začít příběh　 →':destination
start.removeAttribute('aria-busy')
start.disabled=false
