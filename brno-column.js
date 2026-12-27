// The Marian column in the north-west corner of the square. A balustrade, a high
// block with carved panels, four saints on the corners, Rosalia in the grotto of
// the block and Our Lady in a burning oval on top. Which corner belongs to which
// saint is our guess until somebody compares it with the real one.
import * as T from 'three'
import {masonry,opening} from './brno-masonry.js'
import {pieces} from './summer-lads.js'

const {sin,cos,PI,abs,max}=Math,{lerp,smoothstep}=T.MathUtils
const pale=0xd9cfba,stone=0xc8bda6,worn=0xb2a78f,gold=0xd9ab45
export const saints={Roch:[-1,1],'Šebestián':[1,1],'Štěpán':[1,-1],'Karel Boromejský':[-1,-1]}

// A standing figure 1.5 m tall that faces +z. Carved from robes, arms and a head.
function figure(k,x,y,z,yaw,{robe='long',arms,beard,hair='short',extra,rays=true,scale=1}){
 const p=pieces()
 // Weight rests on one leg, so the folds and the shoulders lean apart.
 const rows=robe==='bare'
  ?[[0,.2,.17],[.05,.17,.14],[.42,.15,.12],[.66,.18,.13],[.78,.19,.14],[.86,.16,.115],[1.02,.185,.125],[1.17,.21,.12],[1.23,.15,.095],[1.27,.06,.06]]
  :[[0,.29,.24],[.06,.27,.22],[.35,.23,.19],[.66,.205,.165],[.84,.175,.135],[1.02,.2,.14],[1.16,.215,.13],[1.23,.155,.1],[1.27,.06,.06]]
 p.sheet(pale,72,36,(u,t)=>{
  const f=t*(rows.length-1),i=Math.min(rows.length-2,f|0),[h,w,d]=rows[i].map((v,j)=>lerp(v,rows[i+1][j],f-i)),a=2*PI*u
  const low=robe==='bare'?smoothstep(h,.9,.7):smoothstep(h,1.1,.5),fold=low*(.018*sin(a*9+h*3)+.012*sin(a*17-h*5)+.016*sin(a*4+h*7)),sway=.035*sin(h*2.6)
  return [(w+fold)*sin(a)+sway,h,(d+fold)*cos(a)]
 })
 if(robe==='bare')for(const s of [-1,1])p.cord(pale,.05,[[s*.08,.45,.08],[s*.09,.25,.1],[s*.09,.05,.11]],6)
 // A cloak over one shoulder.
 if(robe!=='bare')p.sheet(stone,26,18,(u,t)=>{const a=-.9+3.9*u,h=1.2-1.02*t,w=.235+.05*t+.02*sin(a*8+t*3);return [w*sin(a)+.02,h,(.165+.075*t+.02*sin(a*8+t*3))*cos(a)]})
 for(const [s,elbow,hand] of [[-1,...arms[0]],[1,...arms[1]]]){
  p.cord(robe==='bare'?pale:stone,robe==='bare'?.045:.062,[[s*.2,1.15,0],[s*.235,1.06,.02],elbow],8)
  p.cord(robe==='bare'?pale:stone,robe==='bare'?.038:.05,[elbow,elbow.map((v,i)=>lerp(v,hand[i],.6)),hand],6)
  p.ball(pale,...hand,.042,.05,.036)
 }
 p.cord(pale,.052,[[.02,1.22,0],[.025,1.33,.015]],3)
 p.ball(pale,.028,1.43,.02,.088,.118,.1,14);p.ball(pale,.03,1.432,.112,.011,.022,.014);p.ball(pale,.03,1.468,.098,.05,.014,.016);p.ball(worn,.029,1.388,.11,.022,.006,.007);for(const s of [-1,1])p.ball(worn,.028+s*.034,1.45,.107,.016,.009,.012)
 if(beard){for(let i=0;i<22;i++){const a=-1.25+2.5*(i%11)/10,l=i<11?0:.03;p.cord(stone,.017,[[.028+.082*sin(a),1.39-l,.02+.085*cos(a)],[.028+.07*sin(a),1.33-l,.045+.08*cos(a)],[.028+.03*sin(a),1.255-l+.03*abs(a),.06+.07*cos(a)]],4)}}
 for(let i=0;i<34;i++){const a=i*2.4,v=i/34;p.ball(stone,.028+.095*sin(a)*(1-.5*v),1.44+.11*v,.0+.098*cos(a)*(1-.5*v)-.015-(cos(a)>0?.03*(1-v):0),.034,.034,.034,6)}
 if(hair==='long')for(let i=0;i<9;i++){const a=PI*.55+PI*.9*i/8;p.cord(stone,.026,[[.028+.09*sin(a),1.46,.09*cos(a)],[.028+.13*sin(a),1.32,.11*cos(a)],[.028+.15*sin(a),1.16,.13*cos(a)-.02]],6)}
 extra?.(p)
 const halo=pieces()
 if(rays)for(let i=0;i<18;i++){const a=2*PI*i/18,r=i%2?.3:.24;halo.put(new T.ConeGeometry(.013,r-.13,4).translate(0,(r-.13)/2+.13,0).rotateZ(a).translate(.028,1.46,-.03),gold)}
 k.at(x,y,z,yaw,()=>{for(const [kind,list] of [['stone',p.list],['gilt',halo.list]])for(const g of list)k.put(kind,g.scale(scale,scale,scale))})
}
const people={
 // A pilgrim shows the sore on his thigh, his dog brings bread.
 Roch:{robe:'long',beard:true,hair:'long',arms:[[[-.33,.9,.1],[-.17,.72,.2]],[[.33,.95,.12],[.34,1.12,.24]]],extra(p){
  p.cord(worn,.017,[[.35,0,.25],[.34,.8,.245],[.34,1.62,.23]],4);p.ball(worn,.34,1.64,.23,.035);p.ball(worn,.345,1.38,.24,.045,.06,.045)
  p.loft(stone,[[1.52,.2,.2,.028,-.01],[1.55,.11,.115,.028,-.01],[1.62,.08,.085,.028,-.01],[1.64,.01,.01,.028,-.01]],18)
  p.ball(pale,-.3,.2,.12,.07,.12,.16);p.ball(pale,-.3,.36,.24,.055,.06,.085);p.ball(pale,-.3,.35,.33,.03,.028,.045);p.ball(stone,-.3,.335,.385,.07,.03,.035);for(const s of [-1,1]){p.cord(pale,.022,[[-.3+s*.045,.2,.22],[-.3+s*.045,.02,.25]],3);p.ball(stone,-.3+s*.055,.38,.2,.018,.045,.02)}
  p.cord(pale,.014,[[-.3,.16,-.02],[-.32,.26,-.12],[-.3,.38,-.12]],5)}},
 // A young man bound to a tree with arrows in his body.
 'Šebestián':{robe:'bare',hair:'long',arms:[[[-.36,1.32,-.04],[-.2,1.62,-.1]],[[.32,.92,-.1],[.16,.72,-.2]]],extra(p){
  p.cord(worn,.062,[[0,0,-.2],[.03,.8,-.22],[-.05,1.35,-.2],[-.12,1.85,-.16]],10);p.cord(worn,.035,[[-.02,1.3,-.2],[.2,1.6,-.24],[.3,1.82,-.24]],6)
  for(const [x,y,z,dx,dy] of [[.06,1.05,.1,.2,.12],[-.09,.9,.1,-.18,.1],[.09,.52,.12,.16,.06],[-.13,1.13,.08,-.2,.16]]){p.cord(gold,.0085,[[x,y,z],[x+dx,y+dy,z+.24]],1);p.ball(gold,x+dx,y+dy,z+.24,.018,.018,.04,6)}}},
 // A deacon with a palm and stones on his book.
 'Štěpán':{robe:'long',arms:[[[-.33,.92,.1],[-.13,.95,.24]],[[.33,.95,.08],[.3,1.12,.2]]],extra(p){
  p.put(new T.BoxGeometry(.24,.045,.18).rotateZ(.08).translate(-.1,.99,.24),stone);for(const [x,z] of [[-.16,.22],[-.06,.27],[-.1,.19]])p.ball(worn,x,1.045,z,.045,.036,.04)
  for(let i=0;i<13;i++){const t=i/12;p.cord(gold,.008,[[.3+.04*t,1.1+.5*t,.2],[.3+.04*t+(i%2?.13:-.1)*(1-t*.6),1.2+.5*t,.2]],2)}p.cord(gold,.01,[[.3,.9,.2],[.32,1.3,.2],[.35,1.62,.18]],5)
  for(const s of [-1,1])p.cord(stone,.014,[[s*.1,1.2,.13],[s*.13,.8,.15],[s*.16,.2,.22]],8)}},
 // A bishop in a cape. In his hands the cross he carried through the plague.
 'Karel Boromejský':{robe:'long',arms:[[[-.32,.93,.12],[-.07,.98,.24]],[[.32,.93,.12],[.1,1.03,.25]]],extra(p){
  p.loft(stone,[[1.25,.1,.1],[1.18,.24,.16],[1.02,.29,.2],[.9,.3,.215]],30);p.cord(gold,.016,[[.03,.86,.26],[.03,1.42,.2]],2);p.cord(gold,.015,[[-.08,1.27,.22],[.14,1.27,.22]],2)
  p.put(new T.BoxGeometry(.15,.075,.15).translate(.028,1.575,0),stone);for(const a of [0,PI/2])p.put(new T.BoxGeometry(.15,.045,.012).rotateY(a).translate(.028,1.625,0),stone)}}
}
function rosalia(k){
 // She lies in her grotto with a wreath of roses, her head in her hand.
 const p=pieces()
 p.sheet(pale,20,40,(u,t)=>{const a=2*PI*u,r=lerp(.13,.2,sin(PI*Math.min(1,t*1.1)))*(1-.55*smoothstep(t,.72,1)),f=.016*sin(a*7+t*22);return [-.62+1.22*t,.17+(r*.8+f)*cos(a)+.05*(1-t),(r+f)*sin(a)]})
 p.cord(pale,.055,[[.42,.26,.05],[.52,.36,.08],[.62,.45,.05]],5);p.ball(pale,.64,.52,.05,.085,.1,.09,14)
 p.cord(pale,.045,[[.5,.3,.12],[.7,.14,.22],[.7,.42,.12]],8);p.cord(pale,.042,[[.44,.28,.14],[.25,.2,.26],[.08,.24,.24]],6)
 for(let i=0;i<8;i++)p.cord(stone,.024,[[.6+.02*i,.58,.02],[.72,.5-.02*i,-.04+.01*i],[.76,.34,-.02+.02*i]],5)
 for(let i=0;i<13;i++){const a=2*PI*i/13;p.ball(i%3?gold:0xb97f6a,.645+.095*cos(a),.575,.05+.1*sin(a),.027)}
 p.ball(stone,.05,.14,.3,.07,.06,.07);p.ball(worn,-.4,.05,.2,.5,.07,.2)
 k.at(0,.62,1.42,0,()=>{for(const g of p.list)k.put('stone',g)})
}
const flame=(r,w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.quadraticCurveTo(-w*1.3,h*.5,w*.3,h);s.quadraticCurveTo(w*.2,h*.5,w,0);s.closePath();return new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:5}).translate(0,r,-.01)}

export function column(root,x=0,z=0){
 const k=masonry()
 k.at(x,0,z,0,()=>{
  // Steps, then the balustrade with a gap to the west and the east.
  k.block('stone',worn,0,0,0,5.5,.14,5.5);k.block('stone',stone,0,.14,0,4.3,.14,4.3)
  const half=2.55,baluster=[[.075,0],[.075,.05],[.045,.09],[.085,.24],[.05,.42],[.04,.47],[.075,.5],[.075,.54]]
  for(let i=0;i<4;i++)k.at(0,.14,0,i*PI/2,()=>{
   const runs=i%2?[[-half,-.62],[.62,half]]:[[-half,half]]
   for(const [a,b] of runs){
    const m=(a+b)/2,l=b-a
    k.block('stone',stone,m,0,half,l,.13,.3);k.block('stone',stone,m,.67,half,l,.12,.3)
    const n=Math.round(l/.27);for(let j=1;j<n;j++)if(abs(a+l*j/n)>.16||i%2)k.turned('stone',pale,a+l*j/n,.13,half,baluster,8)
   }
   for(const q of i%2?[-half,-.62,.62]:[-half,0]){k.block('stone',stone,q,0,half,.38,.86,.38);k.block('stone',pale,q,.84,half,.46,.09,.46);k.ball('stone',pale,q,1.08,half,.15);k.turned('stone',pale,q,.92,half,[[.12,0],[.06,.06]],10)}
  })
  // Guard stones joined by a chain.
  for(const [a,b] of [[-3.25,-3.25],[0,-3.4],[3.25,-3.25],[-3.25,3.25],[0,3.4],[3.25,3.25]])k.turned('stone',worn,a,0,b,[[.17,0],[.15,.42],[.1,.53],[0,.56]],12)
  // The block.
  k.block('stone',stone,0,.28,0,2.9,.3,2.9);k.block('stone',pale,0,.55,0,2.56,1.55,2.56);k.box('stone',stone,0,2.12,0,2.86,.12,2.86);k.box('stone',pale,0,2.24,0,3.06,.14,3.06)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{
   for(const s of [-1,1]){
    k.block('stone',stone,s*1.12,.58,1.28,.5,1.46,.18)
    // Carved leaves and fruit hang on the corner pillars.
    for(let j=0;j<15;j++){const a=j*2.4;k.ball('stone',j%3?pale:worn,s*1.12+.11*sin(a)*(1-j/22),1.86-j*.06,1.39,.06,.045,.035,7)}
   }
   if(i===0)return
   k.cut('stone',worn,opening(1.3,1.1),0,.8,1.27,.03);k.box('stone',pale,0,1.96,1.3,1.5,.08,.1);for(let j=0;j<5;j++)k.box('stone',stone,0,1.05+j*.16,1.305,.9-.12*(j%2),.022,.012)
  })
  k.cut('stone',0x38322a,opening(1.7,1.28,'round'),0,.62,1.27,.02)
  for(let j=0;j<15;j++){const a=PI*j/14;k.ball('stone',worn,.9*cos(a),.86+.98*sin(a)*.95,1.36,.15,.13,.14,7)}
  k.block('stone',stone,0,.5,1.45,1.9,.13,.55);rosalia(k)
  // Saints on their pedestals look away from the column.
  for(const [name,[a,b]] of Object.entries(saints)){
   k.at(a*1.12,2.3,b*1.12,0,()=>{k.block('stone',stone,0,0,0,.62,.1,.62);k.block('stone',pale,0,.1,0,.5,.46,.5);k.block('stone',stone,0,.55,0,.62,.08,.62)})
   figure(k,a*1.12,2.93,b*1.12,Math.atan2(a,b),people[name])
  }
  // Pedestal of the column with an escutcheon on each side.
  k.block('stone',stone,0,2.3,0,1.36,.18,1.36);k.block('stone',pale,0,2.46,0,1.08,1.25,1.08);k.box('stone',stone,0,3.76,0,1.24,.1,1.24);k.box('stone',pale,0,3.86,0,1.4,.12,1.4)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{k.ball('stone',stone,0,3.1,.54,.27,.36,.07);k.ball('stone',pale,0,3.1,.58,.19,.27,.06);for(let j=0;j<14;j++){const a=2*PI*j/14;k.ball('stone',pale,.31*sin(a),3.1+.42*cos(a),.55,.06,.06,.04,6)}})
  // The shaft: fluted below, smooth above, a crown of leaves on top.
  k.turned('stone',stone,0,3.92,0,[[.5,0],[.5,.1],[.43,.14],[.47,.2],[.47,.26],[.38,.32],[.36,.36]],28)
  const flutes=new T.CylinderGeometry(.352,.36,1.75,96,1,true),p=flutes.attributes.position
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),r=1-.075*max(0,cos(a*16));p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)}
  flutes.computeVertexNormals();k.put('stone',flutes.translate(0,5.15,0),pale)
  k.turned('stone',pale,0,6.02,0,[[.37,0],[.375,.05],[.352,.09],[.346,1.4],[.31,2.75],[.34,2.8],[.34,2.86],[.3,2.9]],28)
  k.turned('stone',stone,0,8.9,0,[[.29,0],[.31,.3],[.4,.56],[.44,.6]],20)
  for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=(i+r*.5)*PI/4,y=8.95+r*.23;k.put('stone',new T.SphereGeometry(1,8,6).scale(.1,.17,.04).rotateX(.28).translate(0,y+.12,.34).rotateY(a),pale);k.put('stone',new T.SphereGeometry(1,7,5).scale(.07,.045,.06).translate(0,y+.28,.42).rotateY(a),pale)}
  for(let i=0;i<4;i++)k.put('stone',new T.TorusGeometry(.075,.032,6,12).translate(0,9.42,.5).rotateY(PI/4+i*PI/2),pale)
  k.box('stone',stone,0,9.55,0,.94,.12,.94)
  // An angel's head under the oval of flames with Our Lady. It looks west and east.
  k.ball('stone',pale,0,9.86,0,.19,.21,.19);for(const s of [-1,1])k.at(0,9.8,0,PI/2,()=>{k.put('stone',new T.SphereGeometry(1,10,7).scale(.27,.1,.05).rotateZ(s*.55).translate(s*.29,.04,0),stone)})
  k.at(0,10.95,0,PI/2,()=>{
   k.put('gilt',new T.TorusGeometry(.5,.05,8,40).scale(.82,1.3,1),gold);k.put('gilt',new T.TorusGeometry(.42,.02,6,36).scale(.82,1.34,1),gold)
   for(let i=0;i<32;i++){const a=2*PI*i/32,g=flame(0,.05,i%2?.38:.25);k.put('gilt',g.rotateZ(-a).translate(.44*sin(a),.68*cos(a),0),gold)}
   figure(k,0,-.6,.02,0,{robe:'long',hair:'long',rays:false,scale:.74,arms:[[[-.33,.93,.1],[-.06,1.02,.22]],[[.33,.93,.1],[.06,1.03,.22]]],extra(p){for(let i=0;i<7;i++){const a=2*PI*i/7;p.put(new T.ConeGeometry(.02,.09,4).translate(.028+.075*sin(a),1.6,.075*cos(a)),gold)}p.put(new T.TorusGeometry(.08,.014,5,16).rotateX(PI/2).translate(.028,1.56,0),gold)}})
   k.put('gilt',new T.TorusGeometry(.16,.03,6,16,PI).rotateZ(PI).translate(0,-.58,.05),gold)
  })
 })
 return k.build(root)
}
