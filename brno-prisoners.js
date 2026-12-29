// Four men in the cell. All share the village man underneath, looks as in
// summer-guests.js. They sit on the plank beds, get up and kneel down.
import * as T from 'three'
import {character} from './summer-guests.js'
import {level} from './brno-jail.js'
import {ragged,beaten} from './brno-rags.js'
import {hands} from './summer-hands.js'

const {sin,cos,atan2,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
export const blazej='Blažej',vincek='Vincek',ferda='Ferda',matous='Matouš'
const people={
 // An old tramp in a cap and patched black clothes, a boy of seventeen who plays the hero, a card
 // player without his coat and a silent giant after a fight.
 blazej:{name:blazej,look:{vest:0x242222,hair:0xa9a294,beard:0xb3ac9c,trousers:0x211f20,size:[.97,.95,.97],whiskers:{length:.05}},head:[.97,1.03,1],hair:'bald',tie:0x47423a,dress:ragged},
 vincek:{name:vincek,look:{vest:false,hair:0x8a5f34,shaven:true,trousers:0x5b5140,size:[.88,.93,.88]},head:[.97,.98,.98],hair:'short',cap:false},
 ferda:{name:ferda,look:{vest:0x6d2630,hair:0x1f1916,shaven:true,trousers:0x33323a,size:[.96,1,.95],whiskers:{style:'moustache',color:0x1f1916,wax:1.1,fine:true}},head:[.94,1.02,.98],hair:'parted',cap:false,tips:true,tie:0xb08a35},
 matous:{name:matous,look:{vest:0x34332f,hair:0x35261b,beard:0x3a291d,trousers:0x3b3833,size:[1.24,1.09,1.24],whiskers:{length:.022}},head:[1.02,.98,1.02],hair:'cropped',cap:false,belly:.25,dress:beaten}
}
// A quarter of the resting cycle in villagers.js (19.3 s) lies between any two
// of them. Nobody waves at Šebestián and the shaven boy has nothing to stroke.
for(const [i,id] of ['blazej','ferda','vincek','matous'].entries())people[id].look.habit={start:4.8*i,greets:false,strokes:id!=='vincek'}
// Place on the bed and the place where he kneels.
export const seats={blazej:[1.75,-1.2,-.35],vincek:[2.75,-1.2,-.3],ferda:[1.8,1.2,Math.PI+.35],matous:[2.85,1.2,Math.PI+.25]}
export const prays=[-.85,.05]
const knees={blazej:[.35,-.6],vincek:[.65,.62],ferda:[1.45,-.55],matous:[1.75,.35]}
// How each of them holds his folded hands: the slope of the fingers, then the
// middle of the palms above the ground and in front of him.
const folded={blazej:[.75,.76,.33],vincek:[1.12,.84,.3],ferda:[.95,.8,.32],matous:[.6,.74,.36]}

export function prisoners(play){
 const list={}
 for(const [id,p] of Object.entries(people)){
  const a=play.man(p.name,p.look,true);character(a.root,p);p.dress?.(a.root);a.away();list[id]=a
  // Jointed hands in place of the simple ones: folded here, brno-night.js
  // lends them for the small pictures.
  a.hand=hands(a.root,0xf0bda2,{kinds:['loose','card','pray'],bare:true});a.hand.show(false)
  a.pray={f:0,along:new V(),up:new V()}
 }
 const wrists=[-1,1].map(s=>new V(.008*s,-.295,.061))
 function part(a){if(a.pray.f){a.pray.f=0;a.hand.show(false);a.root.userData.palms=null}}
 play.extras.push(()=>{for(const {hand,pray:{f,along,up}} of Object.values(list))if(f)for(const s of [-1,1])hand.turn(along,up,s,f)})
 const sit=id=>{part(list[id]);const a=list[id],[x,z,yaw]=seats[id];a.work(null);a.stroll(null);a.stand(x,z,yaw,true,level);a.p=null}
 const local=(a,u,y,v,out=new V())=>{const {x,z}=a.root.position,s=sin(a.way),c=cos(a.way);return out.set(x+u*c+v*s,level+y,z-u*s+v*c)}
 function stand(id,x,z,yaw,work=null){const a=list[id];part(a);a.way=yaw;a.stand(x,z,yaw,false,level);a.work(work)}
 // f from 0 standing to 1 on his knees with folded hands.
 function kneel(id,f,[x,z]=knees[id],yaw=atan2(prays[0]-x,prays[1]-z)){
  const a=list[id],size=a.root.scale.y,down=smoothstep(f,0,1),h=smoothstep(f,.35,1),[slope,high,ahead]=folded[id],{pray}=a
  a.way=yaw;a.stand(x,z,yaw,false,level)
  const hang=s=>local(a,s*.27*size,lerp(.76,.45,down)*size,.08)
  // The palms meet in one plane in the middle. Each wrist lies half a palm
  // beside it and below the middle, against the direction of the fingers.
  const wide=a.root.scale.x,rise=lerp(.3,0,down)*size
  const palm=s=>local(a,s*lerp(.075,.0236,smoothstep(f,.72,1))*wide,high*size+rise-.07*size*sin(slope),ahead*size-.07*size*cos(slope))
  if(!pray.f)a.hand.show(true)
  a.hand.hold(h>.3?'pray':'loose');a.root.userData.palms=wrists
  pray.f=max(h,.001)
  pray.along.set(sin(yaw)*cos(slope),sin(slope),cos(yaw)*cos(slope))
  pray.up.set(-sin(yaw)*sin(slope),cos(slope),-cos(yaw)*sin(slope))
  a.work({kneel:down,stoop:.05+.16*sin(Math.PI*down),hands:[-1,1].map(s=>hang(s).lerp(palm(s),h)),at:local(a,0,lerp(1.4,.35,h)*size,1.1)})
 }
 const ids=Object.keys(people)
 return {list,ids,sit,stand,kneel,local,knees,away(){for(const a of Object.values(list)){part(a);a.away()}},seat(){ids.forEach(sit)}}
}
