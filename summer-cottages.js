// Distant versions of the Blažovice farmsteads for the two seasonal shots.
// Keep the broad bands of colour from houses.mjs at about 16 pixels per metre.
import {rise} from './landscapes.js'

const {sin,cos,hypot,atan2}=Math
const white=0xf5f8ff,wood=0x52331f,shade=0x38251c
// Centre, width, angle and frontage. Leave a gap for the road between the yards.
const row=[
 [-31,-21,7,.54,'yard'],[-21.9,-25,5.1,.31,'gable'],[-13,-25,7.6,.18,'painted'],
 [-5.9,-28,5.7,-.14,'home'],[3.6,-29,7.7,.12,'yard'],[12.4,-26.3,5.6,-.29,'gable'],
 [21,-30,7.4,-.3,'home']
]

// Shade the ground at the foot of the walls, outside the village shadow map.
export function shadeYards(color,x,z){
 if(z>-17)return
 for(const [cx,cz,w,yaw,style] of row){
  const dx=x-cx,dz=z-cz
  if(Math.abs(dx)>7)continue
  const side=Math.abs(dx*cos(yaw)-dz*sin(yaw))-w/2
  const front=Math.abs(dx*sin(yaw)+dz*cos(yaw))-(style==='gable'?3.2:2)
  const d=Math.max(0,side,front)
  if(d<1.6)color.multiplyScalar(.52+.3*d)
 }
}

export function hamlet(k,lit){
 const snow=!!lit
 return row.map(([x,z,w,yaw,style],i)=>{
  const y=rise(x,z),c=cos(yaw),s=sin(yaw),half=w/2
  const at=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
  const box=(color,u,h,v,a,b,d,tilt=0,mesh=k)=>mesh.box(color,...at(u,h,v),a,b,d,tilt,yaw)
  const gable=style==='gable',painted=style==='painted',gate=painted||style==='yard'
  const lime=painted?0xfffefa:gate?0xf7e4c0:0xfff2db
  const base=painted?0x396ba9:gate?0x647981:0xa75a3e
  const eaves=gate?2.75:2.52,depth=gable?3.2:2
  box(lime,0,eaves/2-.17,0,w,eaves+.34,depth*2)
  box(base,0,.13,0,w+.04,.6,depth*2+.05)
  // Recessed-looking six-light windows with lime surrounds and projecting sills.
  const windowAt=(u,on)=>{
   const v=depth
   box(painted?0x53769a:0xc8ab89,u,1.42,v+.03,1.13,1.35,.09)
   box(wood,u,1.42,v+.08,.99,1.23,.08)
   box(on?0xffffff:0x26373e,u,1.42,v+.13,.8,1.04,.04,0,on?lit:k)
   box(wood,u,1.42,v+.16,.065,1.06,.04)
   for(const h of [1.24,1.6])box(wood,u,h,v+.16,.83,.06,.04)
   box(snow?white:0xb49371,u,.77,v+.09,1.22,.11,.31)
   if(gable||painted)for(const side of [-1,1]){
    box(gable?0x4d6355:0x84543a,u+side*.78,1.43,v+.07,.44,1.22,.08)
    for(const h of [1.05,1.8])box(shade,u+side*.78,h,v+.12,.41,.075,.05)
   }
  }
  if(gable){
   for(const side of [-1,1])windowAt(side*1.14,snow)
   // A narrow kitchen garden behind split oak pales, following the slope.
   const fence=depth+1.4
   for(let j=0;j<=18;j++){
    const u=(j/18-.5)*w,[px,,pz]=at(u,0,fence),ground=rise(px,pz)-y
    const h=j%6===0?1.03:.78+.055*sin(j*4)
    box(j%6===0?wood:0x805939,u,ground+h/2-.06,fence,.145,h+.12,.105)
   }
   for(let j=0;j<3;j++){
    const post=n=>{
     const [px,,pz]=at(w*(n/3-.5),0,fence-.08)
     return [px,rise(px,pz)+.61,pz]
    }
    const a=post(j),b=post(j+1)
    k.stick(wood,a,b,.059)
    if(snow){a[1]+=.075;b[1]+=.075;k.stick(white,a,b,.045)}
   }
  }else{
   const sign=i%2?1:-1,u=sign*(half-(gate?1.52:1.04)),b=gate?2.24:1.06,h=gate?2.25:2.02
   windowAt(-sign*(half-1.09),snow)
   windowAt(-sign*(half-2.85),snow&&i!==4)
   box(shade,u,h/2,depth+.045,b+.22,h+.18,.12)
   const n=gate?10:5
   for(let j=0;j<n;j++)box([0x905330,0x71432b,0x815134][j%3],u+b*((j+.5)/n-.5),h/2,depth+.12,b/n-.01,h,.06)
   for(const side of [-1,1]){
    for(const a of [.45,h-.42])box(shade,u+side*b*.36,a,depth+.17,b*.29,.09,.04)
    if(painted)box(base,u+side*(b/2+.18),h/2,depth+.12,.24,h+.2,.3)
   }
   box(shade,u,1.04,depth+.17,.075,2,.07)
   box(snow?white:0xa6947e,u,.08,depth+.25,b+.36,.18,.56)
  }
  // Turn the ridge through a quarter turn on the narrow, gable-fronted houses.
  const run=(gable?half:depth)+.39,length=(gable?depth:half)+.34
  const pitch=gable?.94:gate?.73:.88,angle=atan2(pitch,1),peak=eaves+run*pitch
  const tile=painted||i===0
  for(const side of [-1,1]){
   const roof=(colour,h,thickness,d=run/2,span=run)=>k.box(colour,
    ...at(gable?side*d:0,h+peak-d*pitch,gable?0:side*d),length*2,thickness,span*hypot(1,pitch),side*angle,yaw+(gable?Math.PI/2:0))
   roof(wood,-.11,.26)
   roof(snow?white:tile?0x98452c:0x987143,.06,.21)
   if(!snow)for(let j=1;j<6;j++)roof(tile?0x873a28:0x876037,.23,.04,j*run/6,.17)
   if(!gable){
    // Boarded ends, stepped under the verge.
    for(let j=0;j<10;j++){
     const a=(j+.5)*depth/10,h=(run-a)*pitch
     box(j%2?0x794b2e:0x644029,0,eaves+h/2,side*a,w,h,depth/10)
    }
   }
  }
  if(gable){
   for(let j=-9;j<=9;j++){
    const u=j*w/19,h=(run-Math.abs(u))*pitch
    box(j%2?0x69402a:0x845637,u,eaves+h/2,0,w/19,h,depth*2)
   }
   box(wood,0,eaves,depth+.08,w+.18,.2,.24)
   for(const side of [-1,1]){
    box(0x291e18,side*.5,eaves+.86,depth+.04,.42,.67,.1)
    k.stick(0xc69b69,at(0,peak-.11,length),at(side*run,eaves-.11,length),.08)
   }
  }else{
   box(shade,0,eaves-.12,depth+.12,w+.27,.22,.32)
   for(let j=0;j<8;j++)box(wood,(j-3.5)*w/8,eaves-.24,depth+.21,.13,.18,.42)
  }
  // Masonry stack with a projecting crown. Smoke starts at the actual pot.
  const a=gable?.66:(i%2?-1:1)*w*.22,v=gable?-.85:.28
  box(i%2?0xb19a83:0x93492e,a,peak+.19,v,.51,1.85,.54)
  box(wood,a,peak+1.04,v,.69,.17,.7)
  if(snow)box(white,a,peak+1.17,v,.72,.11,.74)
  return at(a,peak+1.17,v)
 })
}
