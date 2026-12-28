// The books on the shelves of the green case, shared by the packing in chapter
// III and the open case of chapter IV. Each group of them is a single mesh.
// The spines face +x and y=0 is the shelf.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const covers=[0x752f25,0x34493e,0x784929,0x34394b,0x5c2a3a,0x8a6a33,0x2f4f5c,0x4d3a25,0x6b3b1f,0x46502f]
const paper=0xe5cc98,gold=0xcf9f55,twine=0xc9ae7c
export const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})

function pile(){
 const parts=[]
 function box(color,x,y,z,w,h,d){
  const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.deleteAttribute('uv');g.translate(x,y,z)
  const tint=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);return g
 }
 // front: x of the spine, thick: across the covers, deep: from spine to edge,
 // long: head to tail. A standing book is a lying one turned on its tail.
 function book(n,front,y,z,thick,deep,long,standing,turn=0){
  const from=parts.length,color=covers[n%covers.length],x=-deep/2
  box(paper,x-.003,0,0,deep-.008,thick-.008,long-.012)
  for(const s of [-1,1])box(color,x,s*(thick/2-.002),0,deep,.004,long)
  box(color,-.003,0,0,.006,thick,long)
  for(const s of n%3?[-1,1]:[-1,0,1])box(gold,.0004,0,s*long*(n%2?.3:.38),.0012,thick,.004)
  if(n%4===1)box(0xe3cfa0,.0004,0,long*.12,.0012,thick*.72,long*.2)
  for(const g of parts.slice(from)){if(standing)g.rotateX(-Math.PI/2);g.rotateY(turn).translate(front,y,z)}
 }
 return {box,book,finish(){const o=new T.Mesh(mergeGeometries(parts),finish);o.castShadow=o.receiveShadow=true;return o}}
}
const shake=n=>{const s=Math.sin(n*127.1+3.7)*43758.5;return s-Math.floor(s)}

// Two piles side by side, each tied with twine: what he lifts at once in
// chapter III. Seven or eight books, 0.115 m high.
export const bundleHeight=.115
export function bundle(k){
 const {box,book,finish}=pile()
 for(const [side,count] of [[-1,3+k%2],[1,4-k%2]]){
  const thick=bundleHeight/count,z=side*.108
  for(let i=0;i<count;i++){
   const n=k*3+i*2+(side>0?5:0)
   book(n,.13-.012*shake(n+k*9),thick*(i+.5),z,thick-.001,.2+.03*shake(n+4),.185+.02*shake(n+8),false,.03*(shake(n+k)-.5))
  }
  box(twine,.0325,bundleHeight+.0015,z,.205,.003,.005)
  box(twine,.1335,bundleHeight/2,z,.003,bundleHeight+.003,.005)
 }
 return finish()
}

// The rest of a shelf in chapter IV. Two lying books leave room on top for the
// one the player can offer, the others stand beside them.
export const lying=.058
export function shelfful(k){
 const {book,finish}=pile(),side=k%2?1:-1
 for(let i=0;i<2;i++)book(k*2+i*3+1,.124-.01*shake(k*5+i),lying/2*(i+.5),side*.072,lying/2-.001,.2+.02*shake(k+i),.27-.02*i,false,.03*(shake(k+i*3)-.5))
 let z=side*-.219
 for(let i=0;i<5;i++){
  const thick=.022+.008*shake(k*7+i)
  book(k*3+i,.128-.012*shake(k*11+i),(.106+.022*shake(k*13+i))/2,z+side*thick/2,thick-.001,.15+.04*shake(k+i),.106+.022*shake(k*13+i),true)
  z+=side*thick
 }
 return finish()
}
export const offeredAt=k=>(k%2?1:-1)*.072

// The same books as flat drawings for the dialogs: a row of spines.
const hex=c=>'#'+c.toString(16).padStart(6,'0')
export function spines(count,seed=0,height=40){
 let x=0,out=''
 for(let i=0;i<count;i++){
  const n=seed+i,w=9+Math.round(6*shake(n+2)),h=height-3-Math.round(height*.2*shake(n+6)),y=height-h
  out+=`<g transform="translate(${x} ${y})"><path fill="${hex(covers[(n*7+seed)%covers.length])}" d="M0 2q${w/2}-3 ${w} 0v${h-2}H0Z"/><path fill="#fff2" d="M1.5 2h1.6v${h-2}H1.5Z"/><path fill="#0004" d="M${w-1.4} 2h1.4v${h-2}h-1.4Z"/><path stroke="#dcb469" d="M0 ${(h*.2).toFixed(1)}h${w}M0 ${(h*.82).toFixed(1)}h${w}"/>${n%3===1?`<path fill="#ecd9ac" d="M2 ${(h*.33).toFixed(1)}h${w-4}v${(h*.2).toFixed(1)}H2Z"/>`:''}</g>`
  x+=w+.6
 }
 return `<svg class="spines" viewBox="0 0 ${x.toFixed(1)} ${height}" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`
}
