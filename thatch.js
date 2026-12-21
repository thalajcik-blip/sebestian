import * as T from 'three'

// One repeating patch of straw. The long axis of the stems follows the pitch.
export function strawMap(random){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#987342'
 ctx.fillRect(0,0,512,512)
 const tones=['#5b4025','#876132','#ae8548','#d0aa67','#efd194','#b78e54','#796039']
 for(let i=0;i<6400;i++){
  const x=random()*512,y=random()*512,length=22+random()*173
  const lean=5*Math.sin(x*.061)+random()*9-4.5
  ctx.lineWidth=i<2000?3+random()*4:.5+random()*1.7
  ctx.strokeStyle=tones[Math.floor(random()*tones.length)]
  ctx.globalAlpha=.35+random()*.62
  ctx.beginPath()
  for(const u of [x,x<256?x+512:x-512])for(const v of [y,y-512]){
   ctx.moveTo(u,v)
   ctx.quadraticCurveTo(u+lean*.2,v+length*.6,u+lean,v+length)
  }
  ctx.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 return map
}

export function thatch(add,boxes){
 let seed=1847
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const map=strawMap(random)
 const mat=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.036,roughness:1,vertexColors:true,side:T.DoubleSide})
 const position=[],color=[],uv=[],indices=[]
 function vertex(p,u,v,light){
  position.push(...p)
  color.push(light,light,light)
  uv.push(u,v)
  return position.length/3-1
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 // The light baker sees each slope as a single slab. Build the visible
 // courses from the same footprint and leave its underside on the rafters.
 for(const [x,y,z,w,h,d,,,a,,tag] of boxes){
  if(tag!=='thatch-x'&&tag!=='thatch-z')continue
  const across=tag==='thatch-x',sign=Math.sign(a)
  const span=across?d:w,run=across?w:d
  const slope=Math.tan(Math.abs(a)),reach=run*Math.cos(a)/2
  const ridgeY=y+reach*slope,depth=h/Math.cos(a)
  // Slab coordinates describe the centre of each slope, not the ridge.
  const ridgeX=across?x-sign*reach:x,ridgeZ=across?z:z-sign*reach
  const tone=.88+.16*Math.sin(ridgeX*5+ridgeZ*2)
  const start=random(),rows=Math.round(run/.57),cols=Math.ceil(span/.065)
  // u runs along the ridge, v out towards the eaves.
  function point(u,v,lift){
   const t=v*sign
   const height=ridgeY-v*slope+lift
   return across?[ridgeX+t,height,ridgeZ-sign*u]:[ridgeX+sign*u,height,ridgeZ+t]
  }
  let previous
  for(let i=0;i<=cols;i++){
   const u=span*(i/cols-.5),s=u/1.82+start
   const wave=.022*Math.sin(u*3.2)+.012*Math.sin(u*12)+.016*(random()-.5)
   const light=tone*(.98+.055*Math.sin(u*15)+.04*random())
   const line=[]
   function row(v,lift,shade,offset=0){
    line.push(vertex(point(u,v,lift),s,offset-v/1.36,light*shade))
   }
   row(0,depth*.5+.074+.022*Math.sin(sign*u*3.2)+.012*Math.sin(sign*u*12),1.16)
   row(.16,depth*.5+.060+wave,1.09)
   for(let j=1;j<=rows;j++){
    const end=j===rows
    const v=2*reach*j/rows+.038*Math.sin(u*2+j*9)+.018*Math.cos(u*11+j)+.024*(random()-.5)
    const top=depth*.5+wave+.018*(random()-.5)
    row(v-.045,top,1)
    row(v,top-.018,.91)
    if(!end){
     row(v-.006,top-(j===1?.101:.062),.54)
     row(v+.059,top-.066,.85)
    }else{
     row(v+.01,0,.76,.14)
     row(v-.023,-depth*.44+wave,.53,.29)
     row(v-.087,-depth*.5,.41,.35)
     // Loose ends break up the silhouette without transparency sorting.
     for(let k=0;k<3&&i<cols;k++){
      const t=u+k*.021,r=.035+random()*.095
      const a=vertex(point(t,v,-.035),s,0,light)
      vertex(point(t+.014,v,-.035),s+.01,0,light)
      vertex(point(t+.025*random(),v+r,-depth*.47-r*.55),s,.15,light*.55)
      indices.push(a,a+1,a+2)
     }
    }
   }
   row(0,-depth*.5,.56)
   if(previous)for(let k=1;k<line.length;k++)quad(previous[k-1],previous[k],line[k],line[k-1])
   if(i===0||i===cols){
    // Close the verge with a cut edge of compressed straw.
    for(let k=1;k<line.length-1;k++){
     const side=[]
     for(const id of [line[k-1],line[k]]){
      const p=position.slice(id*3,id*3+3)
      const v=sign*(across?p[0]-ridgeX:p[2]-ridgeZ)
      side.push(vertex(p,v/1.3,p[1]/1.3,.85),vertex(point(u,v,-depth*.5),v/1.3,0,.64))
     }
     quad(side[0],side[1],side[3],side[2])
    }
   }
   previous=line
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,data,size] of [['position',position,3],['uv',uv,2],['color',color,3]])
  geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 add(geo,mat,0,0,0)
}
