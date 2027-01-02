// Apolena, Lojzík and Anežka with their baskets, and the benches where
// Šebestián puts down his case. Places are shared with the scenes.
import * as T from 'three'
import {masonry} from './brno-masonry.js'
import {apolenaLook,dressApolena} from './brno-apolena.js'

export const names={apolena:'Apolena',lojzik:'Lojzík',anezka:'Anežka'}
// at and yaw of the person, he: where Šebestián talks, bench with the case.
// side is where the wide camera stands, mine the shoulder for looking at him.
export const spotsOf={
 apolena:{at:[-6.75,-3.05],yaw:-PI(.5),he:[-8,-2.95],bench:[-7.45,-3.95],turn:PI(-.66),side:1,mine:1},
 lojzik:{at:[-1.5,-12.35],yaw:PI(1),he:[-1.4,-13.7],bench:[-.4,-12.35],turn:PI(.62),side:1,mine:-1},
 anezka:{at:[8.1,-11.75],yaw:0,he:[8.2,-10.45],bench:[9.25,-11.55],turn:PI(-.62),side:-1,mine:1}
}
// How they take a book: height and distance in front of them when it is given
// and when they hold it, half the space between the hands and the final slant.
export const taking={
 apolena:{give:[1.02,.5],hold:[1.13,.33],wide:.088,slant:.85},
 lojzik:{give:[.88,.37],hold:[.95,.29],wide:.085,slant:.9},
 anezka:{give:[.8,.33],hold:[.86,.27],wide:.08,slant:.9}
}
export const flowersAt=[7.5,-11.7]
function PI(k){return k*Math.PI}
const seat=.44

export function friends(scene,play){
 const apolena=play.woman(names.apolena,apolenaLook)
 dressApolena(apolena.root)
 const lojzik=play.kid(names.lojzik,false,{scale:.0118,hair:0x6b4a2b,light:0x8f6a40,trousers:0x4d4a46,vest:0xd9cfb8})
 const anezka=play.kid(names.anezka,true,{portrait:'anezka',eyes:0x627548,scale:.0104,hair:0xa87838,light:0xc99a55,skirt:0x5b6f8c,apron:0xf0e6cf,vest:0x4f6b52,ribbon:0x4f79a8})
 const cloth=c=>new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide})
 const mesh=(parent,g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 // The apprentice wears a baker's cap and a long white apron.
 {
  const body=lojzik.root.children[0],neck=body.children[0].children[0].children[0],head=neck.children[0],white=cloth(0xf3ecdc)
  const cap=mesh(head,new T.LatheGeometry([[9.6,7.6],[10.2,9.4],[11.9,11.2],[11.4,13.8],[7,15.6],[0,16]].map(p=>new T.Vector2(...p)),28),white)
  const p=cap.geometry.attributes.position
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i);p.setXYZ(i,p.getX(i)*(1+.02*Math.sin(9*a)),y+.35*Math.sin(5*a)*(y>9?1:0),p.getZ(i)*1.05-1)}
  cap.geometry.computeVertexNormals();cap.rotation.x=-.12
  const g=new T.PlaneGeometry(1,1,24,8),q=g.attributes.position,rows=[[27,15.5,13],[36,15.2,12.6],[46,14.8,12.2],[56,14.3,11.8],[63,13.8,11.6],[66,13.6,11.5],[70,13.4,11.3],[80,12.6,11.2],[88,11,10.6]]
  for(let j=0;j<9;j++)for(let i=0;i<=24;i++){const w=j>6?.62:1.32,a=(i/12-1)*w,[y,rx,rz]=rows[j],k=1+.02*Math.sin(a*14)*(j<5);q.setXYZ(j*25+i,rx*Math.sin(a)*k,y,rz*Math.cos(a)*k)}
  g.setIndex([...g.index.array].reverse());g.computeVertexNormals();lojzik.apron(mesh(body,g,white));lojzik.walk(0,0)
 }
 // Benches and baskets stand still, so they are one piece of masonry each.
 const k=masonry()
 for(const {bench:[x,z],turn} of Object.values(spotsOf))k.at(x,0,z,turn+Math.PI/2,()=>{
  k.box('wood',0x8b6a45,0,seat-.025,0,.95,.05,.42);for(const s of [-1,1]){k.block('wood',0x6e5133,s*.38,0,0,.05,seat-.05,.36)}k.box('wood',0x6e5133,0,.2,0,.74,.05,.05)
 })
 function basket(x,z,r,h,fill){
  k.turned('wood',0xa98350,x,0,z,[[0,.01],[r*.78,.01],[r*.9,h*.4],[r,h],[r*1.05,h+.02],[r*.95,h+.02],[r*.9,h*.7],[0,h*.7]],16)
  for(let i=0;i<=8;i++){const a=i/8*Math.PI,b=(i+1)/8*Math.PI;if(i<8)k.stick('wood',0x8a6436,[x+r*Math.cos(a),h+r*.95*Math.sin(a),z],[x+r*Math.cos(b),h+r*.95*Math.sin(b),z],.012)}
  fill(x,h,z,r)
 }
 basket(-2.15,-12.3,.27,.26,(x,h,z,r)=>{for(let i=0;i<9;i++)k.ball('plaster',i%2?0xc78a48:0xb5763a,x+r*.6*Math.sin(i*2.4)*(i?1:0),h+.02+(i?0:.05),z+r*.6*Math.cos(i*2.4)*(i?1:0),.1,.065,.085)})
 basket(...flowersAt,.21,.2,(x,h,z,r)=>{for(let i=0;i<22;i++){const a=i*2.4,d=r*Math.sqrt(i/22)*.95,y=h+.07+.05*Math.sin(i*1.7);k.stick('plaster',0x5d7d42,[x+d*.5*Math.sin(a),h-.05,z+d*.5*Math.cos(a)],[x+d*Math.sin(a),y,z+d*Math.cos(a)],.006);k.ball('plaster',[0xf4ead6,0xc8443a,0x5d79b8,0xe5b84c][i%4],x+d*Math.sin(a),y,z+d*Math.cos(a),.034,.026,.034)}})
 k.build(scene)
 // A white and red posy flower, passed from her hand to his.
 const flower=new T.Group();flower.visible=false;scene.add(flower)
 mesh(flower,new T.CylinderGeometry(.004,.005,.22,6),cloth(0x55763c)).position.y=0
 for(let i=0;i<7;i++){const o=mesh(flower,new T.SphereGeometry(1,10,7),cloth(0xf6ecd9));o.scale.set(.026,.01,.016);o.position.set(.03*Math.cos(i*.9),.115,.03*Math.sin(i*.9));o.rotation.y=-i*.9}
 {const o=mesh(flower,new T.SphereGeometry(.015,10,8),cloth(0xe2b13f));o.position.y=.119}
 const actors={apolena,lojzik,anezka}
 for(const [id,a] of Object.entries(actors)){const {at,yaw}=spotsOf[id];a.stand(...at,yaw)}
 const v=new T.Vector3()
 const elbow=apolena.root.getObjectByName('forearm1').parent
 // Where the open hand of each of them is now, and how they hold it out.
 const palm={
  apolena(){apolena.root.updateMatrixWorld(true);return elbow.localToWorld(v.set(.012,-.4,.09))},
  lojzik(){return lojzik.root.localToWorld(v.set(...lojzik.grip))},
  anezka(){return anezka.root.localToWorld(v.set(...anezka.grip))}
 }
 const offer=(id,on)=>id==='apolena'?apolena.raise(on?[.62,.62,.12]:null):actors[id].lift(on)
 // Both palms led under a book, f blends them in. The eyes go to look, g is
 // how much. Without points the arms are free again.
 function take(id,points,f=1,look=null,g=0){
  const a=actors[id]
  if(id==='apolena')a.work(points?{hands:points,grip:f,roll:1.3,at:g?look:null,heed:g}:null)
  else{a.hands(points,f);a.gaze(points&&look,g)}
 }
 return {actors,palm,offer,take,flower,seat}
}
