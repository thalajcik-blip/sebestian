// Small heads for the townspeople of chapter IV. Takes the shared face from
// tomas.glb, shapes it into a man and a woman like villagers.js does, thins both
// out and packs them into brno-heads.bin. Run `node brno-heads.mjs` after a
// change of tomas.glb.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier as simplifier} from 'meshoptimizer'
globalThis.self=globalThis
globalThis.localStorage??={getItem:()=>null,setItem(){}}
globalThis.matchMedia=()=>({matches:false})
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js')
const {soften}=await import('./villagers.js')
const {lips}=await import('./village-cloth.js')
const T=await import('three')

const file=readFileSync(new URL('tomas.glb',import.meta.url)),triangles=3000
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
const source=scene.getObjectByName('head')
await simplifier.ready
const parts=[],list=[]
for(const [name,woman] of [['man',false],['woman',true]]){
 const face=new T.Mesh(source.geometry.clone());face.userData=source.userData
 soften(face,new T.Mesh(source.geometry.clone()),woman)
 lips(face.geometry,woman?.35:.7)
 const {position:p,color:c,normal:n}=face.geometry.attributes
 // Individual brow hairs collapse into specks at crowd resolution. Retain
 // the lids, but reserve those triangles for the face and fit brows in game.
 const raw=face.geometry.index.array,kept=[]
 for(let i=0;i<raw.length;i+=3){
  const v=raw[i]
  // The headscarf and bonnet cover the ears. Exclude the separate pinnae
  // so their relief cannot print through the fabric.
  if(woman&&v>=face.userData.skinVertices&&p.getZ(v)<.04)continue
  if(p.getZ(v)>.065&&p.getY(v)>1.684&&p.getY(v)<1.715&&Math.abs(c.getX(v)-(woman?.18:.12))<.0001)continue
  kept.push(v,raw[i+1],raw[i+2])
 }
 const index=new Uint32Array(kept)
 // Colour counts almost as much as shape, so eyes and lips stay sharp.
 const looks=new Float32Array(p.count*6)
 for(let i=0;i<p.count;i++)looks.set([c.getX(i),c.getY(i),c.getZ(i),n.getX(i),n.getY(i),n.getZ(i)],i*6)
 const [thin,error]=simplifier.simplifyWithAttributes(index,p.array,3,looks,6,[.75,.75,.75,.055,.055,.055],null,triangles*3,.2)
 const used=new Map(),order=[]
 const faces=Uint16Array.from(thin,v=>{if(!used.has(v)){used.set(v,order.length);order.push(v)}return used.get(v)})
 const at=new Uint16Array(order.length*3),tint=new Uint8Array(order.length*3)
 // The whole head fits into a cube of 0.4 m around x=0, y=1.67, z=0.
 order.forEach((v,i)=>{
  at.set([p.getX(v)+.2,p.getY(v)-1.47,p.getZ(v)+.2].map(u=>Math.round(u/.4*65535)),i*3)
  tint.set([c.getX(v),c.getY(v),c.getZ(v)].map(u=>Math.round(Math.sqrt(Math.min(1,Math.max(0,u)))*255)),i*3)
 })
 console.log(name,order.length,'vertices',faces.length/3,'triangles, error',error.toFixed(4))
 list.push(order.length,faces.length);parts.push(at,faces,tint)
}
const pad=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);return Buffer.concat([b,Buffer.alloc(-b.length&3)])}
writeFileSync(new URL('brno-heads.bin',import.meta.url),Buffer.concat([pad(Uint32Array.from(list)),...parts.map(pad)]))
