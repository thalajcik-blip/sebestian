// The three apple trees that Šebestián grafted in spring 1843. They grow with
// the story: slim whips in chapter I (spring 1844), bushy young trees above his
// head in chapter II (summer 1845) and small crowns with their first apples in
// chapter III (autumn 1847), where the opening film shows them.
import * as T from 'three'
import {kit} from './spring-props.js'
import {tuft} from './garden.js?canopy'
import {soft} from './summer-dusk.js'
import {onQuality} from './settings.js'

const {sin,cos,PI}=Math
const {lerp}=T.MathUtils,V=T.Vector3
export const grafts=[[-12.5,25.6],[-9.5,26.4],[-6.5,25.6]]
// The apple he takes in his hand in the film, from the foot of the middle tree.
export const firstApple=[.4,1.43,-.27]

// height, trunk radius, where the crown begins, how far it reaches, branches,
// twigs on each and leaves on each twig. gone is the share of fallen leaves.
const ages={
 1845:{h:2.12,r:.03,low:1.06,reach:.42,branches:12,twigs:4,leaves:11,size:.105,gone:0,greens:[0x47702c,0x6d9236,0x88a547,0x587f35,0x7a963c]},
 1847:{h:3.05,r:.047,low:1.3,reach:.84,branches:15,twigs:6,leaves:13,size:.108,gone:.17,greens:[0x8c9634,0xa8a23c,0x7a8a30,0xc09f38,0xb58a30,0x6f8230,0xc4772a]}
}
// A leaf folded along its rib, lying along +x.
function blade(size){
 const g=new T.BufferGeometry(),w=size*.31
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, size*.5,.012,-w, size*.5,-.004,0, size,-.012,0, size*.5,.012,w],3))
 g.setIndex([0,2,1,1,2,3,0,4,2,2,4,3]);g.computeVertexNormals()
 return g
}
function apple(k,x,y,z,r){
 k.ball(0xb3281d,x,y,z,r,r*.92,r)
 k.ball(0xd9a23a,x+r*.12,y-r*.1,z+r*.1,r*.93,r*.86,r*.93)
 k.stick(0x5a3a22,[x,y+r*.7,z],[x-.006,y+r*1.7,z],.003,.002)
}
export function youngTree(scene,x,z,i,year){
 const {h:full,r,low,reach,branches,twigs,leaves,size,gone,greens}=ages[year]
 let seed=year*7+i*131
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 for(let j=0;j<5;j++)rand()
 // Brothers of one age, but each has grown a little differently.
 const k=kit(),h=full*[.96,1.04,1][i],bend=[.05,-.035,.045][i],turn=[.4,2.1,4.3][i],late=year===1847
 const spine=y=>new V(bend*sin(y/h*2.6)*cos(turn),y,bend*sin(y/h*2.6)*sin(turn))
 const thick=y=>lerp(r,.007,(y/h)**1.15)
 const bark=late?0x75604a:0x71503a,young=late?0x80664a:0x8b6748
 const limb=(points,from,to,color)=>{
  const c=new T.CatmullRomCurve3(points),n=points.length*2-1,at=q=>c.getPoint(q/n).toArray()
  for(let q=0;q<n;q++)k.stick(color,at(q),at(q+1),lerp(from,to,q/n),lerp(from,to,(q+1)/n))
 }
 for(let q=0;q<12;q++)k.stick(q<5?bark:young,spine(h*q/12).toArray(),spine(h*(q+1)/12).toArray(),thick(h*q/12),thick(h*(q+1)/12))
 // Root flare, and the healed union where the linen used to be.
 k.piece(new T.CylinderGeometry(r*1.02,r*(late?1.9:1.45),late?.13:.08,12,1,true),bark,0,late?.06:.035,0)
 const union=spine(1.0);k.ball(bark,union.x,.99,union.z,thick(1)*(late?1.22:1.5),late?.05:.045,thick(1)*(late?1.22:1.5))
 if(!late)k.piece(new T.CylinderGeometry(thick(1)*1.35,thick(1)*1.35,.02,10),0xb9a57c,union.x,1.035,union.z,.1,0,.08)
 const leafs=[]
 const put=(p,a,lift)=>{if(rand()>=gone)leafs.push([p,a,lift]);else rand()}
 function twig(from,to,n){
  k.stick(young,from.toArray(),to.toArray(),late?.0055:.004,.002)
  for(let l=0;l<n;l++){
   const p=from.clone().lerp(to,.2+.8*l/(n-1)),a=atan(to,from)+(l%2?1:-1)*(.5+.9*rand())
   put(p,a,.35-.8*rand())
  }
 }
 const atan=(b,a)=>Math.atan2(-(b.z-a.z),b.x-a.x)
 for(let b=0;b<branches;b++){
  const u=b/(branches-1),y=lerp(low,h*.9,u**.9),from=spine(y),a=turn+b*2.4+.3*rand()
  const l=reach*(1-.68*u)*(.82+.3*rand()),up=l*(.62+.5*u)
  const way=(f,g,o=0)=>from.clone().add(new V(l*f*cos(a+o),up*g,l*f*sin(a+o)))
  const path=[from,way(.35,.2),way(.72,.58,.06),way(1,1,.12)]
  limb(path,thick(y)*.62,.004,young)
  const c=new T.CatmullRomCurve3(path)
  for(let t=0;t<twigs;t++){
   const p=c.getPoint(.38+.62*t/(twigs-1)),d=a+(t%2?1:-1)*(.5+.6*rand()),e=reach*(.2+.16*rand())*(1-.35*u)
   twig(p,p.clone().add(new V(e*cos(d),e*(.25+.5*rand()),e*sin(d))),leaves)
  }
 }
 twig(spine(h*.86),spine(h).add(new V(0,.04,0)),leaves+3)
 if(late){
  // Few and precious: the first apples hang under the lower branches.
  for(let q=0;q<5;q++){
   const a=turn+q*2.4+.5,d=reach*(.42+.12*(q%3)),y=low+.27+.15*q
   const p=spine(y),end=[p.x+d*cos(a),y+.03,p.z+d*sin(a)]
   limb([p,new V(p.x+d*.6*cos(a),y+.09,p.z+d*.6*sin(a)),new V(...end)],.009,.004,young)
   apple(k,end[0],end[1]-.075,end[2],.041+.004*(q%2))
   for(let l=0;l<5;l++)put(new V(...end),a+l*1.3,.2)
  }
  if(i===1){
   const [ax,ay,az]=firstApple,from=spine(1.36)
   limb([from,new V(ax*.55,ay+.13,az*.55),new V(ax,ay+.085,az)],.012,.004,young)
   apple(k,ax,ay,az,.045)
   for(let l=0;l<9;l++)leafs.push([new V(ax,ay+.085,az).lerp(from,.07*l),l*1.9,.25])
  }
 }
 // The stake of the first years. Later only the tree nearest the wind keeps it.
 if(!late||i===0){
  k.stick(late?0x8c7a62:0x9a7a55,[.13,0,.02],[.13,late?1.2:1.26,.02],.019)
  const t=spine(.8);k.box(0xbfa56c,(t.x+.13)/2,.8,.01,.15,.024,late?.085:.07)
 }
 const c=new T.Color()
 for(const [p,a,lift] of leafs)k.piece(blade(size*(.75+.5*rand())),c.setHex(greens[Math.floor(rand()*greens.length)]).multiplyScalar(.95+.4*rand()).getHex(),p.x,p.y,p.z,.6*(rand()-.5),a,lift)
 const mesh=k.build(scene,x,0,z)
 mesh.name='graft'+i
 // The weeded circle closes with grass from year to year.
 if(!late){
  const soil=new T.Mesh(new T.CircleGeometry(.31,28).rotateX(-PI/2),new T.MeshStandardMaterial({color:0x7b6343,roughness:1}))
  soil.position.set(x,.012,z);soil.receiveShadow=true;scene.add(soil)
 }
 return mesh
}

// The orchard in autumn 1847. The player cannot walk there, so all of it is
// shown only for one shot of the opening film.
export function lateOrchard(scene){
 let seed=1847
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const film=new T.Group();film.visible=false;scene.add(film)
 // The unlit country takes no shadows, soft patches below stand in for them.
 grafts.forEach(([x,z],i)=>{youngTree(film,x,z,i,1847).castShadow=false})
 const wood=kit(),tones=[0x83664a,0x8f7454,0x75593f]
 for(let x=-15.3;x<-.9;x+=.17){const h=.98+.08*sin(x*5+95.85);wood.box(tones[Math.floor(rand()*3)],x,h/2,31.95,.085,h,.03,0,0,.04*(rand()-.5))}
 for(let z=20.9;z<31.9;z+=.17){const h=.98+.08*sin(z*3-76.5);wood.box(tones[Math.floor(rand()*3)],-15.3,h/2,z,.03,h,.085,0,0,.04*(rand()-.5))}
 for(const y of [.3,.76]){wood.box(0x6e533c,-8.1,y,31.99,14.5,.07,.05);wood.box(0x6e533c,-15.34,y,26.4,.05,.07,11.1)}
 wood.build(film).castShadow=false
 const o=new T.Object3D(),c=new T.Color()
 function many(g,m,n,place,colors,grass=false){
  const mesh=new T.InstancedMesh(g,m,n)
  for(let i=0;i<n;i++){place(i);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,c.setHex(colors[i%colors.length]).multiplyScalar(.8+.35*rand()))}
  if(grass)onQuality(level=>{mesh.count=Math.ceil(n*level.grass)})
  mesh.castShadow=false;mesh.receiveShadow=true;film.add(mesh)
 }
 many(tuft(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),7800,()=>{
  o.position.set(-15+rand()*11.5,0,22.6+rand()*9.2);o.rotation.set(0,rand()*6,0);o.scale.set(.42,.12+.24*rand(),.42)
 },[0xd0c06a,0xdcc67c,0xb9b45c,0xc2ad58],true)
 // Its own leaves lie under each tree.
 const leaf=blade(1)
 many(leaf,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:false}),330,i=>{
  const [x,z]=grafts[i%3],a=rand()*2*PI,r=.15+1.25*Math.sqrt(rand())
  o.position.set(x+r*cos(a)+.2,.05+.16*rand(),z+r*sin(a)+.1);o.rotation.set(.5*(rand()-.5),rand()*6,.5*(rand()-.5));o.scale.setScalar(.09+.03*rand())
 },[0xc09f38,0xb5561f,0xd99a2e,0x9c6a2a])
 const dark=new T.MeshBasicMaterial({map:soft(4,[[0,'#120a04'],[.55,'#120a0488'],[1,'#120a0400']]),transparent:true,depthWrite:false,opacity:.5})
 const patch=(x,z,w,d)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),dark);m.position.set(x+.5,.03,z+.32);m.rotation.y=-.57+PI/2;film.add(m);return m}
 for(const [x,z] of grafts)patch(x,z,1.5,2.6)
 const his=patch(0,0,.75,1.9)
 return {show(on){film.visible=on},shade(x,z){his.position.set(x+.42,.032,z+.27)}}
}
