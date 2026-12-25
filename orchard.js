import * as T from 'three'
import {sway} from './breeze.js?canopy'

const V=T.Vector3,{sin,cos,PI}=Math
const tau=2*PI
const radial=(a,r,y)=>new V(r*sin(a),y,r*cos(a))

// Leaves of late October: walnuts and limes in gold, others in rust.
const turned={
 gold:[0xd9a22b,0xe3b53c,0xc98a22,0xeac45a,0xb9962f,0xcf9a30,0x9f9634],
 rust:[0xbd6a22,0xcf8429,0xa9531f,0xd89a35,0x9b5a24,0xc4772a,0x8f7a2e],
 apple:[0x8c9634,0xa8a23c,0x7a8a30,0xc09f38,0x95903a,0xb58a30,0x6f8230]
}
// One indexed draw per material per tree. All points are local to the root.
function batch(){
 const xyz=[],uv=[],rgb=[],indices=[],round=[]
 function vertex(p,u,v,c){
  xyz.push(p.x,p.y,p.z)
  uv.push(u,v)
  rgb.push(c.r,c.g,c.b)
  return xyz.length/3-1
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(round.length)g.setAttribute('round',new T.Float32BufferAttribute(round,4))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
 }
 return {vertex,indices,round,finish}
}

// autumn turns the leaves and thins them out, an apple tree stays greener.
export function grow(h,near,seed,spring,autumn=null){
 const wood=batch(),leaves=batch()
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const rot=rand()*tau
 const perch=[],apples=[]
 // Carry a perpendicular frame along each curved centreline to avoid twisting.
 function limb(points,radii,sides,steps){
  const path=new T.CatmullRomCurve3(points)
  path.arcLengthDivisions=steps*3
  const frame=path.computeFrenetFrames(steps,false)
  const length=path.getLength(),phase=rand()*tau
  const shade=new T.Color()
  let previous
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=path.getPointAt(t)
   const f=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(f))
   const r=T.MathUtils.lerp(radii[k],radii[k+1],f-k)
   let ring
   for(let j=0;j<sides;j++){
    const a=tau*j/sides
    const ridge=sin(5*a+phase+t*2)+.55*sin(9*a-t*3)
    const radius=r*(1+.063*ridge)
    const v=p.clone().addScaledVector(frame.normals[i],radius*cos(a)).addScaledVector(frame.binormals[i],radius*sin(a))
    const value=(.79+.1*ridge+.06*sin(a*3+phase))*(.62+.38*Math.min(1,p.y*3))
    shade.setRGB(value,value*.92,value*.81)
    // Mirror a strip of actual bark from the base of the orchard texture.
    const u=.485+.038*cos(a*3+.19*sin(6*t+phase))
    const id=wood.vertex(v,u,.024+.132*Math.abs((t*length*1.3+phase)%2-1),shade)
    // In chapters I and II the trees wear their own bark, wrapped around each limb.
    if(spring||autumn)wood.round.push(cos(a),sin(a),t*length+phase,Math.max(1,Math.round(radii[1]*tau/.52)))
    if(!j)ring=id
    if(i){
     const n=(j+1)%sides
     wood.indices.push(previous+j,previous+n,ring+j,ring+j,previous+n,ring+n)
    }
   }
   previous=ring
  }
  return path
 }
 const colors=(autumn?turned[autumn]:spring==='summer'?[0x47702c,0x6d9236,0x88a547,0x587f35,0x436a30,0x7a963c,0x95a04a]:spring?[0x4e862e,0x86b737,0xb6d55e,0x68a449,0x538638,0x99c445,0x749e32]:[0x566728,0x829330,0x879336,0xa0a33d,0xc0ad40,0xc7902d,0x617c32]).map(c=>new T.Color(c))
 const tint=new T.Color()
 function leaf(p,a,size,light){
  // Bare twigs come from the place, so that the branches keep their shape.
  const gone=autumn&&Math.abs(sin(p.x*91.7+p.y*57.3+p.z*33.1)*437.5)%1<(autumn==='apple'?.1:.24)
  const dir=radial(a,1,rand()*1.25-.77).normalize().multiplyScalar(size)
  const side=radial(a+PI/2,size*.39,(rand()-.5)*size*.37)
  const mid=p.clone().addScaledVector(dir,.48)
  mid.y+=size*.09
  const end=p.clone().add(dir)
  tint.copy(colors[Math.floor(rand()*colors.length)]).multiplyScalar(light*(.76+rand()*.45))
  if(gone)return
  const id=leaves.vertex(p,0,0,tint)
  leaves.vertex(mid.clone().sub(side),1,0,tint)
  leaves.vertex(end,1,1,tint)
  leaves.vertex(mid.clone().add(side),0,1,tint)
  if(near){
   mid.y+=.065*size
   leaves.vertex(mid,.5,.5,tint.multiplyScalar(1.23))
   leaves.indices.push(id,id+1,id+4,id+4,id+1,id+2,id+4,id+2,id+3,id+3,id,id+4)
  }else leaves.indices.push(id,id+1,id+2,id,id+2,id+3)
 }
 function spray(start,a,tilt){
  const end=start.clone().add(radial(a,h*(.05+rand()*.045),h*tilt))
  const mid=start.clone().lerp(end,.52)
  mid.y+=.024*h
  if(near)limb([start,mid,end],[.014,.008,.002],4,3)
  const count=near?6:4
  for(let i=0;i<count;i++){
   const t=(i+1)/count
   const base=start.clone().lerp(end,t)
   base.y+=.024*h*sin(PI*t)
   const angle=a+(i%2?1:-1)*(.51+rand()*.91)
   const tip=base.clone().add(radial(angle,h*.047,h*(rand()*.069-.02)))
   if(near)limb([base,tip],[.005,.0015],3,1)
   const outer=Math.min(1,Math.hypot(tip.x,tip.z)/(h*.34))
   const light=.29+.43*outer+.49*T.MathUtils.smoothstep(tip.y/h,.37,.93)
   const n=near?10:7
   for(let j=0;j<n;j++){
    const at=base.clone().lerp(tip,(j+1)/n)
    leaf(at,angle+(j%2?1:-1)*(.36+rand()*1.48),h*(near?.021:.048)*(.64+.67*rand()),light)
   }
  }
 }
 const centre=(t)=>radial(rot+t*7,h*(.013*sin(t*8)+.018*t),h*t)
 const trunk=limb([new V(0,-.12,0),... [.045,.16,.265,.36,.48,.62,.75,.86].map(centre)],
  [.073,.047,.039,.037,.032,.024,.016,.009,.002].map(r=>r*h),near?24:9,near?38:14)
 if(near)for(let i=0;i<7;i++){
  const a=rot+i*tau/7
  limb([centre(.115),radial(a,.034*h,.043*h),radial(a+.12,.078*h,.008*h),radial(a+.32,.125*h,-.07)],
   [.031*h,.027*h,.015*h,.002],10,10)
 }
 const branches=near?12:9
 for(let i=0;i<branches;i++){
  const u=i/(branches-1),a=rot+i*2.4+.22*rand()
  const t=.268+.51*u,origin=trunk.getPointAt(t)
  const radius=h*(.022-.013*u)
  const reach=h*(.245-.147*u+.035*rand())
  const elbow=origin.clone().add(radial(a,.52*reach,h*(.12+.05*rand())))
  const tip=origin.clone().add(radial(a+.31,reach,h*(.198+.045*rand())))
  const collar=origin.clone().add(radial(a,.19*reach,h*.046))
  const branch=limb([origin,collar,elbow,elbow.clone().lerp(tip,.51).add(radial(a+1.6,.024*h,.012*h)),tip],
   [radius*1.52,radius,radius*.65,radius*.36,.006],near?12:6,near?16:6)
  if(near&&i<6){
   const seat=branch.getPointAt(.57),axis=branch.getTangentAt(.57)
   seat.y+=radius*.57/Math.hypot(axis.x,axis.z)
   perch.push(seat)
  }
  const forks=near?5:3
  for(let j=0;j<forks;j++){
   const start=branch.getPointAt(.38+.6*(j+rand()*.35)/forks)
   const b=a+(j%2?1:-1)*(.34+rand()*1.52)
   const end=start.clone().add(radial(b,h*(.066+.045*rand()),h*(.035+.084*rand())))
   const mid=start.clone().lerp(end,.53).add(radial(b+.84,.015*h,-.015*h))
   const twig=limb([start,mid,end],[radius*.35,radius*.17,.004],near?7:4,near?6:2)
   if(near&&j===2&&i<9)apples.push(end,mid)
   const sprays=near?5:3
   for(let k=0;k<sprays;k++)spray(twig.getPointAt(.38+.62*k/(sprays-1)),b+k*2.4,rand()*.109-.045)
  }
 }
 return {wood:wood.finish(),leaves:leaves.finish(),perch,apples}
}

// UVs span the folded blade diagonally, with the stalk at (0,0).
function leafMap(){
 const n=128,rgba=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const t=(x+y+1)/(2*n),d=Math.abs(x-y)/n
  const w=.57*sin(PI*t)**1.17*(1.12-.25*t)
  const edge=d/Math.max(.001,w)
  const rib=Math.abs(sin(PI*(9*t-2.8*d)))
  const vein=d<.015||rib<.092
  const value=Math.min(255,185+41*t+19*edge+(vein?41:0)+6*sin(137*t+57*d))
  const alpha=edge<1+.025*sin(144*t)?255:0
  rgba.set([value,value,Math.floor(value*.92),alpha],4*(x+y*n))
 }
 const texture=new T.DataTexture(rgba,n,n)
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true
 texture.needsUpdate=true
 return texture
}

export function orchard(trees,tree,add,overview,submit,appleTree,summer=null,oak=null,dusk=summer){
 // Chapter II passes its share of dusk, a uniform that also marks the summer.
 // Chapter I passes it last and keeps its spring leaves. Its lower sun asks
 // for a softer bark.
 const bark=new T.MeshStandardMaterial({map:tree,bumpMap:oak?null:tree,bumpScale:.028,roughness:1,vertexColors:true})
 const foliage=new T.MeshLambertMaterial({map:leafMap(),alphaTest:.39,vertexColors:true,side:T.DoubleSide})
 foliage.name='foliage'
 const fruit=new T.SphereGeometry(1,10,8)
 const skin=new T.MeshStandardMaterial({roughness:.48})
 const nestDepth={value:0}
 for(const mat of [bark,foliage]){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.overview=overview
   if(dusk)shader.uniforms.dusk=dusk
   shader.uniforms.nestDepth=nestDepth
   if(oak&&mat===bark){
    shader.uniforms.oakMap={value:oak.map};shader.uniforms.oakRelief={value:oak.bumpMap}
    shader.vertexShader='attribute vec4 round;varying vec4 vRound;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRound=round;')
    shader.fragmentShader='uniform sampler2D oakMap,oakRelief;varying vec4 vRound;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    // The furrows run along the limb. Of two angles whose seams lie opposite
    // each other, the one that is smooth here gives the texture its scale.
    float a0=atan(vRound.y,vRound.x)/6.28318,a1=fract(a0),turns=floor(vRound.w+.5);
    float ax=dFdx(a0),bx=dFdx(a1),ay=dFdy(a0),by=dFdy(a1);
    vec2 grain=vec2(vRound.z/1.15,a0*turns);
    vec2 gx=vec2(dFdx(vRound.z)/1.15,(abs(ax)<abs(bx)?ax:bx)*turns),gy=vec2(dFdy(vRound.z)/1.15,(abs(ay)<abs(by)?ay:by)*turns);
    diffuseColor.rgb*=${summer?'textureGrad(oakMap,grain,gx,gy).rgb':'mix(textureGrad(oakMap,grain,gx,gy).rgb,vec3(.3,.265,.22),.5)'}*vec3(1.75,1.72,1.7);
    float relief=${summer?'.014':'.0065'}*textureGrad(oakRelief,grain,gx,gy).r;`).replace('#include <normal_fragment_maps>',`
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
    float det=dot(sx,r1);
    normal=normalize(abs(det)*normal-(1.-smoothstep(9.,24.,length(vViewPosition)))*sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2));`)
   }
   if(mat===foliage)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    // Warm transmitted light on the shaded side of the leaf.
    vec3 sunDirection=mat3(viewMatrix)*normalize(vec3(-25.2,26.,-16.4));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.65,.56,.25)*max(0.,-dot(normal,sunDirection))${dusk?'*(1.-.9*dusk)':''};
   `)
   shader.vertexShader='varying vec3 eyeSpace;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n eyeSpace=mvPosition.xyz;')
   shader.fragmentShader=(dusk?'uniform float dusk;':'')+'varying vec3 eyeSpace;uniform bool overview;uniform float nestDepth;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    // Clear only the camera side of the fork while inspecting the eggs.
    if(nestDepth>0. && -eyeSpace.z<nestDepth && length(eyeSpace.xy)<.225)discard;
    if(overview && eyeSpace.z > -5.8){
     float fade=smoothstep(.32,.54,length(eyeSpace.xy)/max(.1,-eyeSpace.z));
     if(fade<=fract(dot(gl_FragCoord.xy,vec2(.75488,.56984))))discard;
    }`)
  }
 }
 sway(foliage,'leaves')
 const seats=[],crowns=[]
 let nest
 for(const [i,[x,z,h]] of trees.entries()){
  const near=Math.hypot(x,z+3)<16&&Math.abs(x)<9
  const treeData=grow(h,near,1597+i*317,summer?'summer':!appleTree,
   appleTree&&oak?(x===3&&z===5?'apple':i%3===1?'rust':'gold'):null)
  const trunk=add(treeData.wood,bark,x,0,z)
  const canopy=add(treeData.leaves,foliage,x,0,z)
  if(near){
   crowns.push({x,z,geometry:treeData.leaves})
   if(appleTree&&x===3&&z===5)appleTree.attach(trunk,canopy,treeData.apples)
   else if(appleTree)treeData.apples.forEach((p,j)=>{
    const r=.045+.01*sin(j*4)
    submit('apple',fruit,skin,x+p.x,p.y-r,z+p.z,r,r*.94,r,j%3?0xad3320:0xc96023)
   })
   // Reserve the lowest fork of the square tree before birds choose their perches.
   if(x===-4&&z===-5){
    nest=treeData.perch.shift().add(new V(x,.106,z+.06))
   }
   const seat=treeData.perch.sort((a,b)=>Math.abs(a.x+x)-Math.abs(b.x+x))[0]
   seats.push(seat.add(new V(x,0,z)))
  }
 }
 return {seats,crowns,nest,nestDepth,map:foliage.map}
}
