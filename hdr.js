// Optional linear half-float bridge. Keep the SDR canvas live for fallback.
export async function hdr(renderer){
 if(!navigator.gpu || !matchMedia('(dynamic-range: high)').matches)return
 const adapter=await navigator.gpu.requestAdapter()
 if(!adapter)return
 const device=await adapter.requestDevice(),el=document.createElement('canvas'),ctx=el.getContext('webgpu')
 if(!ctx)return
 ctx.configure({device,format:'rgba16float',usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT,toneMapping:{mode:'extended'}})
 if(ctx.getConfiguration?.()?.toneMapping?.mode!=='extended')return
 el.style.cssText='width:100%;height:100%;pointer-events:none;transform:scaleY(-1)'
 renderer.domElement.after(el)
 let busy=false,lost=false
 device.lost.then(()=>{lost=true;el.remove()})
 return async target=>{
 if(busy||lost)return
 busy=true
 try{
 const w=target.width,h=target.height
 const data=await renderer.readRenderTargetPixelsAsync(target,0,0,w,h,new Uint16Array(w*h*4))
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 device.queue.writeTexture({texture:ctx.getCurrentTexture()},data,{bytesPerRow:w*8},[w,h])
 }catch(e){lost=true;el.remove();console.warn(e)}
 finally{busy=false}
 }
}
