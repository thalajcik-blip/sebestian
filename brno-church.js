// Saint Nicholas on the Large Square of Brno as it stood in 1850: a gothic nave
// and choir, a baroque west front with a tower, the town weigh-house against its
// north side and the low main guard under the lime trees on the south side.
// Drawn after three old views and a photograph of 1866 (encyklopedie.brna.cz).
// x runs east, z south, the ground is y=0. Lengths are about half of the real ones.
import * as T from 'three'
import {masonry,opening,pane} from './brno-masonry.js'

const {sin,cos,PI,hypot,atan2}=Math
const lime=0xe6dcc6,trim=0xd2c4a6,aged=0xd9cdb4,tile=0xa07460,old=0x866253,copper=0x55695f,dark=0x23211f,oak=0x5a3c26
export const door=[-5.95,0],guardDoor=[-2.75,6.1]

// One turn of the wall: a pointed window between two buttresses.
function gothic(k,x,z,yaw,w=1.15,h=2.36,y=4.72){
 k.at(x,0,z,yaw,()=>{
  pane(k,0,y,0,w,h,{top:'pointed',edge:.14,bars:null,frame:trim})
  k.block('stone',trim,0,y,.05,.07,h*.66,.07)
  for(const s of [-1,1])k.stick('stone',trim,[0,y+h*.62,.05],[s*w*.3,y+h*.76,.05],.03)
  k.put('stone',new T.TorusGeometry(w*.19,.035,6,18).translate(0,y+h*.76,.05),trim)
  for(let i=1;i<5;i++)k.box('wood',0x4b4a46,0,y+i*h*.12,.035,w,.018,.018)
  k.box('stone',trim,0,y-.14,.08,w+.4,.12,.24)
 })
}
function buttress(k,x,z,yaw,h=6.7){
 k.at(x,0,z,yaw,()=>{
  k.block('plaster',aged,0,0,.5,.56,h*.62,1)
  k.face('tile',tile,[-.32,h*.62-.02,1.05],[.32,h*.62-.02,1.05],[.32,h*.62+.5,.5],[-.32,h*.62+.5,.5])
  k.block('plaster',aged,0,h*.6,.26,.5,h*.36,.52)
  k.face('tile',tile,[-.3,h*.94,.58],[.3,h*.94,.58],[.3,h*.94+.55,0],[-.3,h*.94+.55,0])
 })
}
// A saint in a niche of the front.
function niche(k,x,y,mitre){
 k.cut('plaster',0xb8ab92,opening(1,2.3,'round'),x,y,-.02,.04)
 const rim=opening(1,2.3,'round',.13);rim.holes.push(opening(1,2.3,'round'));k.cut('stone',trim,rim,x,y,-.02,.16)
 k.box('stone',trim,x,y-.12,.18,1.4,.16,.42)
 k.turned('stone',0xcfc6b4,x,y,.16,[[.3,0],[.27,.3],[.2,.9],[.25,1.18],[.23,1.35],[.09,1.46],[.07,1.52],[0,1.53]],14)
 k.ball('stone',0xcfc6b4,x,y+1.63,.17,.115,.145,.12)
 if(mitre){k.turned('stone',0xcfc6b4,x,y+1.72,.17,[[.12,0],[.125,.12],[0,.33]],4);k.stick('stone',0xb79a5a,[x+.3,y,.24],[x+.3,y+1.75,.24],.022);k.put('stone',new T.TorusGeometry(.09,.02,6,12,4.4).translate(x+.3,y+1.84,.24),0xb79a5a)}
 else{k.ball('stone',0xb9ae98,x,y+1.76,.17,.14,.06,.14);k.stick('stone',0xb8ab92,[x-.26,y+.5,.26],[x-.32,y+1.6,.26],.022)}
}
function tower(k){
 const w=3.3,cx=-3.9,top=14.9
 k.at(cx,0,0,0,()=>{
  k.block('plaster',lime,0,0,0,w,top,w)
  for(const [y,h,o] of [[8.55,.22,.14],[9.1,.16,.1],[13,.18,.12],[14.75,.24,.26],[14.97,.12,.4]])k.box('stone',trim,0,y,0,w+2*o,h,w+2*o)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{
   k.at(0,0,w/2,0,()=>{
    for(const s of [-1,1]){
     k.block('plaster',0xefe6d2,s*1.36,9.2,.05,.42,3.6,.14)
     k.box('stone',trim,s*1.36,12.75,.07,.56,.26,.22);k.box('stone',trim,s*1.36,9.3,.07,.54,.2,.2)
    }
    // Shutters of the belfry. The bells were sold long ago.
    pane(k,0,9.7,.02,1.02,2.7,{top:'round',frame:trim,edge:.16,bars:null,color:dark,fill:'wood'})
    for(let j=0;j<11;j++)k.box('wood',0x5d5548,0,9.86+j*.2,.05,.96,.03,.14,0,.6)
    // An empty dial under a round gable: the clock was sold as well.
    const arch=new T.Shape();arch.moveTo(-1.1,0);arch.lineTo(1.1,0);arch.lineTo(1.1,.55);arch.absarc(0,.55,1.1,0,PI);arch.closePath()
    k.cut('plaster',lime,arch,0,14.75,-.35,.42)
    k.put('stone',new T.TorusGeometry(1.14,.11,6,24,PI).translate(0,15.3,.05),trim)
    k.put('stone',new T.TorusGeometry(.68,.075,8,28).translate(0,14.72,.12),trim)
    k.put('plaster',new T.CylinderGeometry(.68,.68,.1,28).rotateX(PI/2).translate(0,14.72,.07),0xcabfa9)
   })
  })
  // The cap: a flared foot, a big onion, a lantern, a small onion and a needle.
  const cap=[[2.05,15.05],[1.72,15.35],[1.42,15.9],[1.12,16.6],[.92,17.25],[.95,17.45],[1.28,17.75],[1.47,18.2],[1.42,18.65],[1.1,19.05],[.74,19.35],[.62,19.55],[.66,19.62],[.56,19.7],[.5,20.6],[.62,20.68],[.6,20.78],[.72,21],[.74,21.25],[.55,21.55],[.34,21.75],[.26,22.6],[.4,22.7],[.36,22.8],[.12,23.35],[.05,23.9],[0,23.95]]
  k.turned('copper',copper,0,0,0,cap,8,PI/8)
  for(let i=0;i<8;i++){const a=i*PI/4+PI/8;for(let j=0;j<18;j++){const [r,y]=cap[j],[s,v]=cap[j+1];k.stick('copper',0x6d8175,[r*sin(a),y,r*cos(a)],[s*sin(a),v,s*cos(a)],.035,.035,5)}}
  for(let i=0;i<8;i+=2){const a=i*PI/4;k.box('wood',dark,.47*sin(a),20.15,.47*cos(a),.2,.62,.05,a)}
  k.ball('gilt',0xd0a443,0,24.05,0,.16)
  k.stick('gilt',0xd0a443,[0,24.1,0],[0,25.4,0],.04);k.box('gilt',0xd0a443,0,24.98,0,.07,.07,.72);k.box('gilt',0xd0a443,0,24.68,0,.06,.06,.46)
 })
}
// The west front with its half gables, portal and the two saints.
function front(k){
 k.at(-5.6,0,0,-PI/2,()=>{
  k.box('plaster',lime,0,3.95,-1.3,8.2,7.9,2.6)
  k.box('stone',0xb9ab90,0,.35,-1.28,8.36,.7,2.7)
  k.box('stone',trim,0,7.95,-1.25,8.5,.22,2.8);k.box('stone',trim,0,8.16,-1.22,8.72,.16,2.95)
  for(const s of [-1,1]){
   k.face('plaster',lime,[s*4.1,8.2,0],[s*1.6,8.2,0],[s*1.6,11.7,0])
   k.face('tile',tile,[s*4.35,8.05,.14],[s*4.35,8.05,-2.62],[s*1.6,11.95,-2.62],[s*1.6,11.95,.14])
   k.stick('stone',trim,[s*4.2,8.22,.03],[s*1.62,11.86,.03],.12,.12,6)
   k.cut('glass',dark,opening(.62,.42,'oval'),s*2.45,8.85,0,.03);k.put('stone',new T.TorusGeometry(.27,.06,6,20).scale(1.3,.95,1).translate(s*2.45,9.06,.03),trim)
   for(const a of [3.86,1.66]){
    k.block('plaster',0xf0e7d4,s*a,.7,.07,.46,6.75,.16)
    k.turned('stone',trim,s*a,7.36,.05,[[.26,0],[.3,.1],[.34,.36],[.4,.5],[0,.5]],4,PI/4)
    k.block('stone',trim,s*a,.7,.09,.6,.22,.24)
   }
   k.cut('glass',0x2a333a,opening(.72,.98,'oval'),s*2.75,6,0,.03);k.put('stone',new T.TorusGeometry(.42,.075,8,24).scale(1,1.24,1).translate(s*2.75,6.49,.04),trim)
   niche(k,s*2.75,2.75,s<0)
   pane(k,s*2.75,1.05,0,.72,.84,{cols:2,rows:2,frame:trim,edge:.1})
   k.at(s*4,8.3,-.1,0,()=>{k.block('stone',trim,0,0,0,.4,.4,.4);k.turned('stone',trim,0,.4,0,[[.1,0],[.22,.18],[.24,.4],[.1,.56],[.14,.64],[0,.86]],10)})
  }
  // The middle: a gable over a tall window and the portal.
  k.box('plaster',lime,0,8.05,.02,3.7,.5,.26);k.face('plaster',lime,[-1.85,8.3,.12],[1.85,8.3,.12],[0,9.5,.12])
  for(const s of [-1,1])k.stick('stone',trim,[s*2.02,8.28,.14],[0,9.62,.14],.11,.11,6)
  k.box('stone',trim,0,8.24,.1,4.1,.18,.4);k.put('stone',new T.TorusGeometry(.24,.05,6,18).translate(0,8.78,.14),trim)
  pane(k,0,4.55,0,1.05,2.5,{top:'round',frame:trim,edge:.16,rows:5})
  // Portal. The doors are locked, a chain hangs across them.
  const stone=0xc3b496
  for(const s of [-1,1]){k.block('stone',stone,s*1.02,0,.18,.4,3.05,.4);k.block('stone',stone,s*1.02,0,.2,.52,.35,.5);k.box('stone',stone,s*1.02,3.12,.2,.52,.16,.5)}
  k.box('stone',stone,0,3.34,.22,2.75,.3,.6);k.box('stone',stone,0,3.54,.24,2.95,.12,.72)
  for(const s of [-1,1])k.put('stone',new T.TorusGeometry(.62,.13,8,14,1.25).rotateZ(s>0?.25:PI-1.5).translate(s*.55,3.45,.24),stone)
  k.ball('stone',stone,0,4.02,.24,.27,.34,.12);k.turned('stone',stone,0,4.3,.24,[[.12,0],[.2,.1],[.04,.28],[0,.3]],10)
  k.cut('wood',oak,opening(1.64,2.98,'flat'),0,.12,.02,.09)
  for(const s of [-1,1])for(const [y,h] of [[.3,.75],[1.25,.75],[2.2,.7]]){k.box('wood',0x6b4a30,s*.4,.12+y+h/2,.13,.58,h,.05);k.box('wood',0x4c3220,s*.4,.12+y+h/2,.16,.4,h-.18,.03)}
  k.box('wood',0x3c2819,0,1.62,.15,.07,2.9,.07)
  k.box('gilt',0x5b5650,.16,1.38,.2,.16,.26,.05);k.stick('gilt',0x77716a,[.1,1.5,.24],[.32,1.5,.24],.022);k.ball('gilt',dark,.16,1.31,.23,.022,.035,.01,8)
  for(let i=0;i<13;i++)k.put('gilt',new T.TorusGeometry(.05,.013,5,9).rotateY(i%2?PI/2:0).scale(1.2,1,1).translate(-.66+i*.11,1.72-.2*sin(PI*i/12),.23),0x4d4a46)
  k.block('stone',0xb3a68e,0,0,.62,2.9,.13,1.1);k.block('stone',0xb3a68e,0,0,.42,2.5,.24,.8)
 })
}
function gothicBody(k){
 const nave=[-3,7.3],choir=12.1,w=4,c=3.25
 k.box('plaster',lime,2.1,3.75,0,10.4,7.5,8)
 // Nave roof, then the white gable that rises above the lower choir.
 for(const s of [-1,1]){
  k.face('tile',old,[nave[0]-.2,7.35,s*4.4],[nave[1],7.35,s*4.4],[nave[1],13.4,0],[nave[0]-.2,13.4,0])
  k.box('stone',trim,2.1,7.36,s*4.1,10.4,.2,.36)
  for(const x of [.4,4.2])k.at(x,8.8,s*3.25,s>0?0:PI,()=>{
   k.box('wood',oak,0,.32,.1,.62,.7,.5);k.box('wood',dark,0,.34,.36,.4,.42,.02);k.face('tile',old,[-.45,.62,.6],[.45,.62,.6],[.45,1.35,-.35],[-.45,1.35,-.35])
  })
 }
 k.stick('tile',tile,[nave[0]-.2,13.42,0],[nave[1],13.42,0],.13,.13,6)
 const gable=new T.Shape([[-4.35,7.2],[4.35,7.2],[4.35,7.6],[0,13.85],[-4.35,7.6]].map(p=>new T.Vector2(...p)))
 k.put('plaster',new T.ExtrudeGeometry(gable,{depth:.42,bevelEnabled:false}).rotateY(PI/2).translate(nave[1]-.1,0,0),0xefe7d6)
 // Choir with a five-sided end.
 const ring=[[7.3,c],[choir,c],[14.2,1.5],[14.2,-1.5],[choir,-c],[7.3,-c]],out=1.09
 for(let i=0;i<5;i++){const [a,b]=ring[i],[d,e]=ring[i+1];k.face('plaster',lime,[a,0,b],[d,0,e],[d,7.3,e],[a,7.3,b])}
 const eave=ring.map(([x,z])=>[choir+(x-choir)*(x>choir?1.17:1),7.15,z*1.12]),ridge=[7.3,11.6,0],tip=[choir+.2,11.6,0]
 k.face('tile',old,eave[0],eave[1],tip,ridge);for(let i=1;i<4;i++)k.face('tile',old,eave[i],eave[i+1],tip);k.face('tile',old,eave[4],eave[5],ridge,tip)
 k.stick('tile',tile,ridge,tip,.13,.13,6);k.stick('gilt',0x77716a,tip,[tip[0],12.8,0],.03);k.ball('gilt',0xd0a443,tip[0],12.85,0,.1)
 for(let i=0;i<5;i++){const [a,b]=ring[i],[d,e]=ring[i+1],n=hypot(d-a,e-b);k.box('stone',trim,(a+d)/2,7.16,(b+e)/2,n+.1,.2,.34,atan2(b-e,d-a))}
 for(const x of [-1.4,2,5.4]){gothic(k,x,w,0);if(x>4)gothic(k,x,-w,PI)}
 for(const x of [8.7,11.1]){gothic(k,x,c,0);gothic(k,x,-c,PI)}
 for(const [i,yaw] of [[1,PI/2-.695],[2,PI/2],[3,PI/2+.695]]){const [a,b]=ring[i],[d,e]=ring[i+1];gothic(k,(a+d)/2,(b+e)/2,yaw,1)}
 for(const x of [.3,3.7])buttress(k,x,w,0);for(const x of [3.4,7.1])buttress(k,x,-w,PI)
 buttress(k,7.1,w,0);buttress(k,9.9,c,0);buttress(k,9.9,-c,PI)
 for(const [i,yaw] of [[1,.4],[2,1.2],[3,PI-1.2],[4,PI-.4]])buttress(k,ring[i][0],ring[i][1],yaw)
 // A bricked-up strip of plinth around the east end.
 for(let i=0;i<5;i++){const [a,b]=ring[i],[d,e]=ring[i+1],n=hypot(d-a,e-b);k.box('stone',0xb9ab90,(a+d)/2,.35,(b+e)/2,n+.16,.7,.22,atan2(b-e,d-a))}
}
// The weigh-house: pilasters over two floors and a hipped roof, stalls at its foot.
function weigh(k){
 const [x,z,w,d]=[-1.6,-7.6,7.6,7.1],h=8.1,wall=0xdccfae,pale=0xefe5cd
 k.at(x,0,z,0,()=>{
  k.block('plaster',wall,0,0,0,w,h,d);k.box('stone',0xb9ab90,0,.4,0,w+.18,.8,d+.18)
  k.box('stone',trim,0,h-.62,0,w+.12,.14,d+.12);k.box('stone',trim,0,h,0,w+.5,.2,d+.5);k.box('stone',trim,0,h+.18,0,w+.8,.16,d+.8)
  const e=[w/2+.45,d/2+.45],y=h+.24,t=h+3.1,r=1.2
  k.face('tile',old,[-e[0],y,e[1]],[e[0],y,e[1]],[r,t,0],[-r,t,0]);k.face('tile',old,[e[0],y,-e[1]],[-e[0],y,-e[1]],[-r,t,0],[r,t,0])
  k.face('tile',old,[e[0],y,e[1]],[e[0],y,-e[1]],[r,t,0]);k.face('tile',old,[-e[0],y,-e[1]],[-e[0],y,e[1]],[-r,t,0])
  k.stick('tile',tile,[-r,t,0],[r,t,0],.12,.12,6);k.block('plaster',0xc9b99b,2.2,h+.9,-.9,.7,2.3,.6);k.block('stone',trim,2.2,h+3.2,-.9,.86,.14,.76)
  const wing=(yaw,deep,wide,bays,portal)=>k.at(0,0,0,yaw,()=>k.at(0,0,deep/2,0,()=>{
   const step=(wide-.6)/bays
   for(let i=0;i<=bays;i++){
    const a=-wide/2+.3+i*step
    k.block('plaster',pale,a,.8,.05,.42,h-1.75,.16);k.turned('stone',pale,a,h-1.2,.04,[[.24,0],[.27,.1],[.3,.36],[.38,.52],[0,.52]],4,PI/4);k.block('stone',trim,a,.8,.07,.54,.2,.22)
   }
   for(let i=0;i<bays;i++){
    const a=-wide/2+.3+(i+.5)*step,mid=portal&&i===(bays-1)/2
    pane(k,a,6.05,0,.82,.62,{cols:3,rows:1,frame:trim})
    pane(k,a,3.55,0,mid?1.1:.92,1.55,{cols:mid?3:2,rows:3,frame:trim,edge:.12});k.box('stone',trim,a,5.32,.12,mid?1.7:1.35,.12,.3);k.box('stone',trim,a,3.4,.1,1.25,.1,.24)
    if(mid){
     k.face('stone',trim,[a-.9,5.38,.2],[a+.9,5.38,.2],[a,5.85,.2]);k.ball('stone',pale,a,5.58,.2,.2,.18,.08)
     pane(k,a,.05,.02,1.35,2.5,{top:'round',frame:0xb9a88a,edge:.24,bars:null,color:oak,fill:'wood'});k.box('wood',0x3c2819,a,1.1,.05,.06,2.1,.05)
     k.box('stone',trim,a,3,.16,2.1,.14,.42)
    }else k.cut('plaster',pale,opening(1,1.1),a,1.35,-.02,.07)
   }
  }))
  wing(PI,d,w,5,true);wing(-PI/2,w,d,3,false);wing(PI/2,w,d,3,false)
 })
 // The row of little shops under one roof along the west wall.
 k.at(x-w/2,0,z,-PI/2,()=>{
  // The boards at the back cover the pilasters of the wall and their feet.
  const n=4,s=d/n
  k.block('wood',0x7d6146,0,0,.5,d-.1,.85,.95);k.block('wood',0x6b5038,0,.8,.12,d-.1,1.7,.2)
  k.face('tile',tile,[-d/2-.15,2.12,1.5],[d/2+.15,2.12,1.5],[d/2+.15,2.95,0],[-d/2-.15,2.95,0]);k.box('wood',oak,0,2.1,1.42,d+.2,.1,.1)
  for(let i=0;i<=n;i++){const a=-d/2+.06+i*(d-.12)/n;k.block('wood',oak,a,0,.96,.11,2.12,.11);k.block('wood',0x6b5038,a,.8,.5,.05,1.5,.9)}
  const cloth=[0xa8493c,0xe5dac2,0x4b6a72,0xc79648],rand=(i,j)=>((i*7+j*5)%11)/11
  for(let i=0;i<n;i++){
   const a=-d/2+(i+.5)*s
   k.box('wood',0x9a7a55,a,.88,.62,s-.2,.06,.86)
   if(i===0){for(let j=0;j<4;j++)k.box('wood',0x8a6a48,a-s/2+.24+j*(s-.48)/3,1.55,.92,.42,1.3,.05);continue}
   k.box('plaster',cloth[(i+1)%4],a,1.98,1.36,s-.14,.26,.02)
   for(let j=0;j<6;j++){const u=a-s/2+.28+j*(s-.5)/5
    if(i===3){k.stick('plaster',cloth[(j+1)%4],[u,.95,.7],[u,.95,.95],.07);k.box('plaster',cloth[j%4],u,1.75-.12*rand(i,j),.6,.035,.5,.01)}
    else if(i===1)k.turned('stone',[0x9c5b38,0x6e7d63,0xc9b48c][j%3],u,.91,.75,[[.05,0],[.09,.08],[.1,.17],[.05,.26],[.07,.3]],10)
    else k.ball('plaster',[0xc98d4a,0xb87a3a][j%2],u,.97,.72+.1*(j%2),.1,.07,.14)}
  }
 })
}
// The main guard: a long low house along the south wall, white under two roofs.
function guard(k){
 const a=-2.3,b=11.6,x=(a+b)/2,w=b-a,white=0xf0e9da,z=[4,5.5,8]
 k.box('plaster',white,x,1.35,(z[0]+z[2])/2,w,2.7,z[2]-z[0])
 k.box('plaster',white,x,1.95,(z[0]+z[1])/2,w,3.9,z[1]-z[0])
 k.face('tile',tile,[a-.2,2.6,z[2]+.4],[b+.2,2.6,z[2]+.4],[b+.2,3.55,z[1]],[a-.2,3.55,z[1]])
 k.face('tile',tile,[a-.15,3.85,z[1]+.28],[b+.15,3.85,z[1]+.28],[b+.15,4.55,z[0]],[a-.15,4.55,z[0]])
 for(const e of [a,b]){k.face('plaster',white,[e,2.6,z[1]],[e,2.6,z[2]],[e,3.5,z[1]]);k.face('plaster',white,[e,3.85,z[0]],[e,3.85,z[1]],[e,4.5,z[0]])}
 // The plinth leaves a gap at each of the three doors.
 const plinth=(x0,x1,z0,z1)=>k.box('stone',0xb3a68e,(x0+x1)/2,.25,(z0+z1)/2,x1-x0,.5,z1-z0),south=z[2]+.06,lock=guardDoor[1]
 for(const [m,n] of [[a-.04,-.17],[1.07,4.68],[5.92,b+.04]])plinth(m,n,south-.3,south)
 plinth(a-.04,a+.26,z[0],lock-.68);plinth(a-.04,a+.26,lock+.68,south);plinth(b-.26,b+.04,z[0],south)
 k.block('plaster',0xc9b99b,3.2,3.2,5.9,.55,1.7,.5);k.block('stone',trim,3.2,4.9,5.9,.7,.1,.65)
 k.at(0,0,z[2],0,()=>{
  for(const q of [-1.3,2,3.55,7,8.5,10.4])pane(k,q,1.05,0,.72,1.1,{frame:0xd8ccb4,cols:2,rows:3})
  for(const q of [.45,5.3]){pane(k,q,.05,0,1,2.1,{frame:0xb9a88a,edge:.12,bars:null,color:oak,fill:'wood'});for(let j=0;j<4;j++)k.box('wood',0x3c2819,q-.38+j*.25,1.1,.02,.03,2,.03);k.block('stone',0xb3a68e,q,0,.35,1.4,.12,.6)}
 })
 // Its west end has round windows and the door to the lock-up.
 k.at(a,0,0,-PI/2,()=>{
  const q=guardDoor[1]
  pane(k,q,.05,0,1.02,2.15,{frame:0xa39478,edge:.17,bars:null,color:0x4a3323,fill:'wood'})
  for(const y of [.45,1.2,1.9])k.box('gilt',0x4d4a46,q,y,.03,.98,.07,.03);k.ball('gilt',0x4d4a46,q+.34,1.08,.06,.045)
  k.block('stone',0xb3a68e,q,0,.35,1.4,.12,.6)
  for(const o of [4.75,7.3]){k.cut('glass',0x2a333a,opening(.74,.54,'oval'),o,1.42,0,.02);k.put('stone',new T.TorusGeometry(.32,.06,8,24).scale(1.28,.94,1).translate(o,1.69,.03),trim);for(const s of [-.16,0,.16])k.box('gilt',0x3a3835,o+s,1.69,.05,.025,.5,.025)}
 })
 // Rails and a sentry box in front, in the black and yellow of the empire.
 for(let i=0;i<4;i++){const u=.2+i*2.9
  k.block('wood',0x5c4a38,u,0,10,.13,1.12,.13)
  if(i<3)for(let j=0;j<12;j++)k.box('wood',j%2?0xd9a62e:0x1f1d1c,u+.12+j*.242,.92,10,.243,.1,.1)}
 k.at(-3.3,0,9.2,0,()=>{
  for(let j=0;j<8;j++)k.box('wood',j%2?0xd9a62e:0x1f1d1c,0,.14+j*.26,-.42,.95,.26,.06)
  for(const s of [-1,1])for(let j=0;j<8;j++)k.box('wood',j%2?0xd9a62e:0x1f1d1c,s*.46,.14+j*.26,0,.06,.26,.84)
  for(const s of [-1,1])k.face('wood',0x3b3530,[s*.62,2,.55],[s*.62,2,-.55],[0,2.6,-.55],[0,2.6,.55]);k.face('wood',0xe9e2d0,[-.5,2.1,.42],[.5,2.1,.42],[0,2.56,.42])
 })
}
export function church(root){
 const k=masonry()
 gothicBody(k);front(k);tower(k);weigh(k);guard(k)
 return k.build(root)
}
