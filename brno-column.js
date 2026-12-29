// The Marian column in the north-west corner of the square. A balustrade, a high
// block with carved panels, four saints on the corners, Rosalia in the grotto of
// the block and Our Lady before a burning oval on top. Saints, corners and gilding
// follow photographs of the real column, whose bases are signed.
import * as T from 'three'
import {masonry,opening,surface} from './brno-masonry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const {sin,cos,PI,abs,min,max}=Math,{lerp,smoothstep}=T.MathUtils
const pale=0xd9cfba,stone=0xc8bda6,worn=0xb2a78f,gold=0xd9ab45
export const saints={'Šebestián':[-1,1],Roch:[1,1],'Karel Boromejský':[1,-1],'František Xaverský':[-1,-1]}

// Which way each of them looks: the front pair to the south, the other two to
// the north, all a little out over their corner.
const facing=([a,b])=>(b>0?0:PI)+a*b*PI/8
// The statues are carved beforehand by brno-saints.mjs. carve() is awaited while
// the chapter loads, before the column is built.
let carved=null,loading=null
export const carve=()=>loading??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('brno-saints.glb').then(({scene})=>{carved=scene})
// A long gilded blade from r to r+h, straight or like a tongue of flame.
function ray(r,w,h,wavy=false){
 const n=wavy?14:1,p=[],index=[]
 for(let i=0;i<=n;i++){
  const t=i/n,x=wavy?.028*sin(t*3*PI)*(1-.3*t):0,half=w*(wavy?1-.75*t*t:1-.85*t)
  for(const s of [-1,1])p.push(x+s*half,r+h*t,0,x+s*half*.2,r+h*t,.012*(1-t))
 }
 // Two faces that meet in a ridge catch the light one after the other.
 for(let i=0;i<n;i++){const o=4*i;for(const [a,b,c,d] of [[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6]])index.push(o+a,o+b,o+c,o+a,o+c,o+d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
 const flat=g.toNonIndexed();flat.computeVertexNormals();return flat
}
// A burst of thin rays behind a head, leaning as the sculptor set it.
function halo(k,x,y,z,lean){
 for(let i=0;i<44;i++){
  const a=2*PI*i/44,h=[.17,.11,.2,.13][i%4]
  k.put('gilt',ray(.035,.0075,h).rotateZ(-a).rotateX(lean).translate(x,y,z),gold)
 }
 k.put('gilt',new T.CylinderGeometry(.045,.045,.012,14).rotateX(PI/2+lean).translate(x,y,z),gold)
}
// The middle of each head, the lean of its rays and what else is gilded.
const people={
 'Šebestián':{name:'sebestian',head:[.03,1.41,-.08],lean:-.75,extra(k){
  // Arrows with feathers, their heads deep in the stone.
  for(const [x,y,z,dx,dy,dz] of [[.05,1.1,.08,.22,.03,.13],[-.08,.98,.07,-.17,.05,.17],[.1,.6,.1,.12,.09,.19],[-.17,1.17,.02,-.15,.12,.13]]){
   k.stick('gilt',gold,[x,y,z],[x+dx,y+dy,z+dz],.0065,.0065,6)
   for(let i=0;i<3;i++)k.stick('gilt',gold,[x+dx*(.72+.12*i),y+dy*(.72+.12*i),z+dz*(.72+.12*i)],[x+dx*(.8+.12*i),y+dy*(.8+.12*i)+.022,z+dz*(.8+.12*i)],.013,.003,4)
  }}},
 Roch:{name:'roch',head:[-.005,1.42,-.09],lean:-.35},
 'Karel Boromejský':{name:'karel',head:[.01,1.42,-.1],lean:-.1,extra(k){k.stick('gilt',gold,[-.018,1.045,.185],[-.012,.975,.2],.007,.007,6);k.stick('gilt',gold,[-.038,1.022,.19],[.008,1.026,.19],.007,.007,6)}},
 'František Xaverský':{name:'frantisek',head:[-.01,1.42,-.09],lean:-.3}
}
export function column(root,x=0,z=0){
 const k=masonry(),statues=[]
 const statue=(name,sx,y,sz,yaw,scale)=>{const m=carved.getObjectByName(name).clone();m.material=surface('stone');m.position.set(x+sx,y,z+sz);m.rotation.y=yaw;m.scale.setScalar(scale);m.castShadow=m.receiveShadow=true;statues.push(m)}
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
   for(const q of i%2?[-half,-.62,.62]:[-half,0]){k.block('stone',stone,q,0,half,.38,.86,.38);k.block('stone',pale,q,.84,half,.46,.09,.46);k.ball('stone',pale,q,1.08,half,.15,.15,.15,20);k.turned('stone',pale,q,.92,half,[[.12,0],[.06,.06]],10)}
  })
  // Guard stones joined by a chain.
  for(const [a,b] of [[-3.25,-3.25],[0,-3.4],[3.25,-3.25],[-3.25,3.25],[0,3.4],[3.25,3.25]])k.turned('stone',worn,a,0,b,[[.17,0],[.15,.42],[.1,.53],[0,.56]],12)
  // The block.
  k.block('stone',stone,0,.28,0,2.9,.3,2.9);k.block('stone',pale,0,.55,0,2.56,1.55,2.56);k.box('stone',stone,0,2.12,0,2.86,.12,2.86);k.box('stone',pale,0,2.24,0,3.06,.14,3.06)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{
   for(const s of [-1,1]){
    k.block('stone',stone,s*1.12,.58,1.28,.5,1.46,.18)
    // Carved leaves and fruit hang on the corner pillars.
    for(let j=0;j<26;j++){const a=j*2.4,q=j/26,w=.125*sin(PI*min(1,.18+q*.95))*Math.sqrt((j%5+1)/5),r=.034+.018*((j*7)%5)/4;k.ball('stone',j%4?pale:stone,s*1.12+w*sin(a),1.58-q*.46+.02*cos(a),1.375,r,r,r*.9,9)}
    // Rosettes hold a drapery that falls in folds on both sides of the fruit.
    for(const o of [-1,1]){
     const px=s*1.12+o*.165;for(let j=0;j<6;j++){const a=j*PI/3;k.ball('stone',pale,px+.032*sin(a),1.88+.032*cos(a),1.385,.024,.024,.02,7)}k.ball('stone',stone,px,1.88,1.4,.018,.018,.018,7)
     for(let j=0;j<7;j++){const y=1.8-j*.135,w=j%2?.03:-.03;k.stick('stone',j%2?stone:pale,[px-w,y,1.378],[px+w,y-.135,1.378],.026-.002*j,.02-.002*j,7)}
     k.stick('stone',pale,[px,1.83,1.38],[s*1.12+o*.03,1.62,1.385],.018,.022,7)
    }
   }
   if(i===0)return
   k.cut('stone',worn,opening(1.3,1.1),0,.8,1.27,.03);k.box('stone',pale,0,1.96,1.3,1.5,.08,.1);for(let j=0;j<5;j++)k.box('stone',stone,0,1.05+j*.16,1.305,.9-.12*(j%2),.022,.012)
  })
  k.cut('stone',0x38322a,opening(1.7,1.28,'round'),0,.62,1.27,.02)
  for(const [r,w,z] of [[.89,.045,1.31],[.97,.028,1.33]]){k.put('stone',new T.TorusGeometry(r,w,8,40,PI).translate(0,1.05,z),pale);for(const s of [-1,1])k.stick('stone',pale,[s*r,.62,z],[s*r,1.05,z],w,w,8)}
  // Rough rock at the back of the grotto.
  for(let j=0;j<46;j++){const q=v=>{const w=sin(j*v)*43758.5453;return w-Math.floor(w)},px=1.5*(q(12.9)-.5),py=.68+q(7.3)*(.36+Math.sqrt(max(0,.6-px*px)));k.put('stone',new T.DodecahedronGeometry(.1+.07*q(3.1)).scale(1,.75,.35).rotateZ(q(5.7)*6).translate(px,py,1.285),q(9.1)>.5?0x5f574a:0x4d463b)}
  k.block('stone',stone,0,.5,1.45,1.9,.13,.55);statue('rozalie',0,.625,1.42,0,1)
  // Her wreath of roses.
  const rose=new T.Vector3(),incline=new T.Euler(-.13,-.11,-.86)
  for(let i=0;i<13;i++){
   const a=2*PI*i/13
   rose.set(.085*cos(a),.157,-.012+.096*sin(a)).applyEuler(incline)
   k.ball('stone',i%3?0xbd9079:0xa8705f,.47+rose.x,1.049+rose.y,1.495+rose.z,.024,.021,.024,7)
  }
  // A small offering on the ledge, clear of Rosalia's face.
  for(let j=0;j<7;j++){
   const a=j*2.4,u=-.59+.09*cos(a),h=.67+.05*sin(a)
   k.stick('stone',0x64613a,[-.34,.638,1.696],[u,h,1.69],.004,.003,5)
   for(let n=0;n<5;n++)k.ball('stone',j%2?0xa35b46:0xdcac76,u+.017*cos(n*1.257),h+.013*sin(n*1.257),1.702,.013,.012,.014,5)
  }
  for(const u of [.59,.71]){
   const h=u<.65?.091:.062
   k.turned('stone',0xf3dbab,u,.63,1.655,[[.033,0],[.031,h],[0,h]],10)
   k.ball('lit',0xffb335,u,.65+h,1.655,.009,.023,.009,7)
  }
  // Saints on their pedestals look away from the column.
  for(const [name,[a,b]] of Object.entries(saints)){
   k.at(a*1.12,2.3,b*1.12,0,()=>{
    k.block('stone',stone,0,0,0,.68,.07,.68);k.put('stone',new T.CylinderGeometry(.375,.47,.1,4,1).rotateY(PI/4).translate(0,.12,0),pale)
    k.block('stone',pale,0,.17,0,.52,.4,.52);k.block('stone',stone,0,.56,0,.58,.035,.58);k.block('stone',pale,0,.59,0,.64,.05,.64)
   })
   const {name:file,head,lean,extra}=people[name],yaw=facing([a,b])
   statue(file,a*1.12,2.93,b*1.12,yaw,1.12)
   k.at(a*1.12,2.93,b*1.12,yaw,()=>{const f=k.lists,had=Object.fromEntries(Object.entries(f).map(([q,l])=>[q,l.length]));halo(k,...head,lean);extra?.(k)
    // Gilding is measured on the figure, which stands a little larger.
    for(const q in f)for(const g of f[q].slice(had[q]??0))g.translate(-(x+a*1.12),-2.93,-(z+b*1.12)).scale(1.12,1.12,1.12).translate(x+a*1.12,2.93,z+b*1.12)})
  }
  // Pedestal of the column with an escutcheon on each side.
  k.block('stone',stone,0,2.3,0,1.36,.18,1.36);k.block('stone',pale,0,2.46,0,1.08,1.25,1.08);k.box('stone',stone,0,3.76,0,1.24,.1,1.24);k.box('stone',pale,0,3.86,0,1.4,.12,1.4)
  for(let i=0;i<4;i++)k.at(0,0,0,i*PI/2,()=>{
   k.ball('stone',stone,0,3.1,.54,.24,.33,.05,18);k.ball('stone',pale,0,3.1,.56,.18,.26,.045,18)
   for(const s of [-1,1])for(const [px,py,r,turn] of [[.27,3.38,.075,.4],[.32,3.16,.06,2],[.3,2.9,.075,3.4],[.17,2.74,.065,4.4],[.13,3.5,.055,0]]){k.put('stone',new T.TorusGeometry(r,.02,6,16,PI*1.6).rotateZ(turn).scale(s,1,1).translate(s*px,py,.55),pale);k.ball('stone',stone,s*px,py,.55,.024,.024,.03,7)}
   for(let j=0;j<5;j++)k.ball('stone',pale,(j-2)*.05,3.56-.012*abs(j-2),.555,.022,.045,.03,7)
   for(let j=0;j<7;j++)k.ball('stone',j%2?pale:stone,.055*sin(j*2.4),2.7-.018*j,.56,.034,.032,.03,7)
   if(i===0||i===2)for(let r=0;r<3;r++)k.box('gilt',gold,0,3.19-.085*r,.607-.006*abs(r-1),.17-.03*(r%2),.016,.006)
  })
  // The shaft: fluted below, smooth above, a crown of leaves on top.
  k.turned('stone',stone,0,3.92,0,[[.5,0],[.5,.1],[.43,.14],[.47,.2],[.47,.26],[.38,.32],[.36,.36]],28)
  const flutes=new T.CylinderGeometry(.352,.36,1.75,96,1,true),p=flutes.attributes.position
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),r=1-.075*max(0,cos(a*16));p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)}
  flutes.computeVertexNormals();k.put('stone',flutes.translate(0,5.15,0),pale)
  // Gold at the bottom of every flute.
  for(let i=0;i<16;i++)k.put('gilt',new T.BoxGeometry(.036,1.6,.012).translate(0,5.15,.33).rotateY(i*PI/8),gold)
  k.turned('stone',pale,0,6.02,0,[[.37,0],[.375,.05],[.352,.09],[.346,1.4],[.31,2.75],[.34,2.8],[.34,2.86],[.3,2.9]],28)
  k.turned('stone',pale,0,8.9,0,[[.29,0],[.285,.2],[.3,.42],[.36,.58],[.4,.62]],24);k.turned('gilt',gold,0,8.89,0,[[.3,0],[.325,.02],[.325,.045],[.3,.065]],24)
  // Two rows of gilded leaves that bend over, pale scrolls under the corners.
  const leaf=(h,w,bend)=>{const g=new T.PlaneGeometry(1,1,4,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,q=smoothstep(v,.55,1);p.setXYZ(i,u*w*(1-.55*v*v+.12*sin(v*16)),h*(v-.32*q*q),bend*(q*q+.25*v)+.022*(1-u*u))}g.computeVertexNormals();return g}
  for(let r=0;r<2;r++)for(let i=0;i<8;i++)k.put('gilt',leaf(.34,.115,.2).translate(0,8.95+r*.19,.285+.012*r).rotateY((i+r*.5)*PI/4),gold)
  for(let i=0;i<4;i++)for(const s of [-1,1]){
   k.put('stone',new T.TorusGeometry(.066,.026,7,16,PI*1.75).rotateZ(1).rotateY(-s*PI/4).translate(s*.075,9.4,.5).rotateY(PI/4+i*PI/2),pale);k.put('gilt',new T.SphereGeometry(.027,8,6).translate(s*.075,9.4,.5).rotateY(PI/4+i*PI/2),gold)
   k.put('gilt',new T.TorusGeometry(.045,.014,6,12,PI*1.7).translate(s*.06,9.4,.41).rotateY(i*PI/2),gold)
  }
  for(let i=0;i<4;i++)k.put('gilt',new T.SphereGeometry(1,9,7).scale(.06,.06,.035).translate(0,9.53,.455).rotateY(i*PI/2),gold)
  // The slab is hollowed between its corners.
  const slab=new T.Shape(),h=.52;slab.moveTo(-h,-h);for(const [mx,my,ex,ey] of [[0,-h*.72,h,-h],[h*.72,0,h,h],[0,h*.72,-h,h],[-h*.72,0,-h,-h]])slab.quadraticCurveTo(mx,my,ex,ey)
  k.put('stone',new T.ExtrudeGeometry(slab,{depth:.11,bevelEnabled:false,curveSegments:8}).rotateX(PI/2).translate(0,9.62,0),pale);k.put('stone',new T.CylinderGeometry(.4,.52,.08,20).translate(0,9.65,0),stone)
  // Our Lady looks west. Behind her the oval of rays, straight and flaming.
  statue('marie',0,9.66,0,-PI/2,1.22)
  k.at(0,10.62,0,-PI/2,()=>{
   const oval=(u,w,h)=>[w*sin(u),h*cos(u)],points=Array.from({length:48},(_,i)=>new T.Vector3(...oval(2*PI*i/48,.42,.72),-.2))
   k.put('gilt',new T.TubeGeometry(new T.CatmullRomCurve3(points,true),96,.026,7,true),gold)
   for(let i=0;i<40;i++){
    const u=2*PI*(i+.5)/40;if(abs(u-PI)<.42)continue
    const [px,py]=oval(u,.42,.72),flaming=i%5===2
    k.put('gilt',ray(0,flaming?.04:i%2?.013:.03,flaming?.42:i%2?.46:.4,flaming).rotateZ(-u).translate(px,py,-.2),gold)
   }
   // Her sceptre.
   k.stick('gilt',gold,[-.27,.13,.2],[-.13,.42,.27],.011,.009,7);k.ball('gilt',gold,-.123,.435,.273,.026,.03,.026,8);k.ball('gilt',gold,-.115,.47,.277,.014,.022,.014,6)
  })
 })
 // Rain streaks under ledges and lichen near the pavement.
 const lichen=new T.Color(0x73764e),tone=new T.Color()
 for(const g of k.lists.stone){
  const {position:p,color:c,normal:n}=g.attributes
  for(let i=0;i<p.count;i++){
   const h=p.getY(i),u=p.getX(i)-x,v=p.getZ(i)-z
   const grain=.5+.5*sin(u*15+v*13+2*cos(v*22-u*9))
   const wet=max(0,1-h/.72)*(.25+.44*grain)
   const drip=max(0,1-abs(2.07-h)/.56)*(.08+.21*grain)
   tone.fromBufferAttribute(c,i).lerp(lichen,wet).multiplyScalar(1-drip-.22*max(0,-n.getY(i)))
   tone.toArray(c.array,i*3)
  }
 }
 root.add(...statues)
 return k.build(root)
}
