// Shrinks an exported character without touching how it moves. Meshes without
// a rule are packed bit for bit, since the game deforms them vertex by vertex.
//
// articulation.js reads face and beard coordinates in metres and finds the
// lower lip by its exact pigment ratio. Positions therefore decode back to
// floats in model space, never to integers behind a node transform.
//
// Rules by mesh name:
//  bits     mantissa of the packed positions
//  error    largest simplification error in metres, none by default
//  locked   test for vertices that simplification must keep
//  exact    keep positions, colours and the order of vertices and triangles
//  normals  mantissa of normals that decode to floats, compact integers by default
//  fine     16-bit colours and normals instead of 8-bit ones
import {MeshoptEncoder as encoder,MeshoptSimplifier as simplifier} from 'meshoptimizer'

const FLOAT=5126,EXT='EXT_meshopt_compression'

// Copy the vertices listed in `order` out of a tightly packed array.
function pick(source,width,order){
 const out=new source.constructor(order.length*width)
 order.forEach((from,to)=>out.set(source.subarray(from*width,(from+1)*width),to*width))
 return out
}
// Tubes repeat the first vertex of each ring only for its colour grain.
function weld(index,position,normal){
 const first=new Map()
 const target=Array.from({length:position.length/3},(_,i)=>{
  const key=[...position.subarray(i*3,i*3+3),...normal.subarray(i*3,i*3+3)].map(v=>Math.round(v*1e6)).join()
  if(!first.has(key))first.set(key,i)
  return first.get(key)
 })
 return index.map(v=>target[v])
}

function refine({index,streams},{error,locked}){
 let [position,normal]=streams
 index=weld(index,position,normal)
 if(error){
  const lock=Uint8Array.from({length:position.length/3},(_,i)=>+!!locked?.(...position.subarray(i*3,i*3+3)))
  const scale=simplifier.getScale(position,3)
  index=simplifier.simplifyWithAttributes(index,position,3,normal,3,[.02,.02,.02],lock,0,error/scale)[0]
 }
 const [remap,count]=encoder.reorderMesh(index,true,true)
 const keep=Array(count)
 remap.forEach((to,from)=>{if(to!==0xffffffff)keep[to]=from})
 return {index,streams:streams.map(s=>pick(s,3,keep))}
}

export async function compress(glb,detail){
 await encoder.ready;await simplifier.ready
 const bytes=new Uint8Array(glb),view=new DataView(bytes.buffer,bytes.byteOffset)
 const jsonLength=view.getUint32(12,true)
 const gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLength)))
 const bin=bytes.subarray(28+jsonLength)
 const {accessors,bufferViews}=gltf
 function read(i){
  const a=accessors[i],v=bufferViews[a.bufferView]
  const type=a.componentType===FLOAT?Float32Array:a.componentType===5125?Uint32Array:Uint16Array
  const start=(v.byteOffset||0)+(a.byteOffset||0),width=a.type==='VEC3'?3:1
  return new type(bin.slice(start,start+a.count*width*type.BYTES_PER_ELEMENT).buffer)
 }
 const views=[],chunks=[],list=[]
 let packed=0,unpacked=0
 function store(data,count,stride,mode,filter,target){
  const source=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  const code=encoder.encodeGltfBuffer(source,count,stride,mode)
  views.push({buffer:1,byteOffset:unpacked,byteLength:count*stride,target,
   ...(mode==='ATTRIBUTES'&&{byteStride:stride}),
   extensions:{[EXT]:{buffer:0,byteOffset:packed,byteLength:code.length,byteStride:stride,count,mode,...(filter&&{filter})}}})
  chunks.push([packed,code])
  packed=(packed+code.length+3)&~3
  unpacked=(unpacked+count*stride+3)&~3
  return views.length-1
 }
 function attribute(data,old,extra={},stride=12,filter){
  const count=data.byteLength/stride
  const {min,max,name}=old
  list.push({bufferView:store(data,count,stride,'ATTRIBUTES',filter,34962),componentType:FLOAT,count,type:'VEC3',
   ...(name&&{name}),...(min&&{min,max}),...extra})
  return list.length-1
 }
 const padded=(source,Type,scale)=>{
  const out=new Type(source.length/3*4)
  for(let i=0;i<source.length;i++)out[Math.floor(i/3)*4+i%3]=Math.round(source[i]*scale)
  return out
 }
 const unit=source=>{
  const out=new Float32Array(source.length/3*4)
  for(let i=0;i<source.length;i++)out[Math.floor(i/3)*4+i%3]=source[i]
  return out
 }
 const shading=(normal,bits)=>attribute(encoder.encodeFilterExp(normal,normal.length/3,12,bits,'SharedComponent'),{},{},12,'EXPONENTIAL')
 for(const node of gltf.nodes){
  if(node.mesh===undefined)continue
  const primitive=gltf.meshes[node.mesh].primitives[0]
  const {POSITION,NORMAL,COLOR_0}=primitive.attributes
  const targets=primitive.targets||[]
  let index=new Uint32Array(read(primitive.indices)),streams=[POSITION,NORMAL,COLOR_0].map(read)
  const rule=detail[node.name]
  if(rule&&!rule.exact){
   ({index,streams}=refine({index,streams},rule))
   const [position,normal,color]=streams,count=position.length/3
   const low=[0,1,2].map(k=>position.reduce((m,v,i)=>i%3===k?Math.min(m,v):m,Infinity))
   const high=[0,1,2].map(k=>position.reduce((m,v,i)=>i%3===k?Math.max(m,v):m,-Infinity))
   const {fine}=rule
   primitive.attributes={
    POSITION:attribute(encoder.encodeFilterExp(position,count,12,rule.bits,'SharedComponent'),{min:low,max:high},{},12,'EXPONENTIAL'),
    NORMAL:rule.normals?shading(normal,rule.normals)
     :fine?attribute(encoder.encodeFilterOct(unit(normal),count,8,12),{},{componentType:5122,normalized:true},8,'OCTAHEDRAL')
     :attribute(encoder.encodeFilterOct(unit(normal),count,4,8),{},{componentType:5120,normalized:true},4,'OCTAHEDRAL'),
    COLOR_0:fine?attribute(padded(color,Uint16Array,65535),{},{componentType:5123,normalized:true},8)
     :attribute(padded(color,Uint8Array,255),{},{componentType:5121,normalized:true},4)
   }
  }else{
   const plain=i=>attribute(read(i),accessors[i])
   primitive.attributes={POSITION:plain(POSITION),NORMAL:rule?shading(streams[1],rule.normals):plain(NORMAL),COLOR_0:plain(COLOR_0)}
   primitive.targets=targets.map(t=>Object.fromEntries(Object.entries(t).map(([k,i])=>[k,plain(i)])))
   if(!targets.length)delete primitive.targets
  }
  const wide=streams[0].length/3>65535
  list.push({bufferView:store(wide?index:Uint16Array.from(index),index.length,wide?4:2,'TRIANGLES',null,34963),
   componentType:wide?5125:5123,count:index.length,type:'SCALAR'})
  primitive.indices=list.length-1
 }
 gltf.accessors=list
 gltf.bufferViews=views
 gltf.buffers=[{byteLength:packed},{byteLength:unpacked,extensions:{[EXT]:{fallback:true}}}]
 gltf.extensionsUsed=gltf.extensionsRequired=[EXT,'KHR_mesh_quantization']
 const text=new TextEncoder().encode(JSON.stringify(gltf)),jsonSize=(text.length+3)&~3
 const out=new Uint8Array(28+jsonSize+packed).fill(32,20,20+jsonSize),head=new DataView(out.buffer)
 for(const [at,value] of [[0,0x46546c67],[4,2],[8,out.length],[12,jsonSize],[16,0x4e4f534a],[20+jsonSize,packed],[24+jsonSize,0x4e4942]])head.setUint32(at,value,true)
 out.set(text,20)
 for(const [at,code] of chunks)out.set(code,28+jsonSize+at)
 return out
}
