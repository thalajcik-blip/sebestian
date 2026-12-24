import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rosaryModel} from './spring-find-models.js?carved'
import {crucifixModel} from './spring-crucifix.js'

// Soft outdoor silhouettes behind the small panes.
export function daylight(){
 const sky=document.createElement('canvas')
 sky.width=sky.height=256
 const c=sky.getContext('2d')
 const g=c.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#c7dfed')
 g.addColorStop(.58,'#fffae5')
 g.addColorStop(1,'#e1d4a0')
 c.fillStyle=g;c.fillRect(0,0,256,256)
 c.filter='blur(3px)'
 for(let i=0;i<96;i++){
  const x=128+130*Math.cos(i*13.4)
  c.fillStyle=['#afb57766','#8f9b6766','#efe2ad77'][i%3]
  c.beginPath()
  c.arc(x,215+30*Math.sin(i*3.4)-.004*(x-140)**2,9+i%22,0,Math.PI*2)
  c.fill()
 }
 const map=new T.CanvasTexture(sky)
 map.colorSpace=T.SRGBColorSpace
 const pane=new T.MeshBasicMaterial({map})
 pane.userData.outside=true
 return pane
}

// One continuous light map across the floor keeps the window bars aligned.
function floorboards(){
 const canvas=document.createElement('canvas')
 canvas.width=1792;canvas.height=1536
 const c=canvas.getContext('2d')
 let seed=127
 const noise=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<24;i++){
  const y=i*64
  c.fillStyle=['#cdae86','#c9a67d','#cba881','#d5b894','#c29f78'][i%5]
  c.fillRect(0,y,1792,64)
  const knot=150+noise()*1492
  for(let n=0;n<115;n++){
   c.strokeStyle=n%3?'#5e37161a':'#fff9e627'
   c.lineWidth=.2+noise()*1.5
   const dy=noise()*62
   c.beginPath()
   for(let x=0;x<=1800;x+=16){
    const bend=(dy-31)*.52*Math.exp(-(((x-knot)/94)**2))
    c.lineTo(x,y+dy+bend+Math.sin(x*.014+n)*1.6+noise())
   }
   c.stroke()
  }
  c.fillStyle='#522d1b86'
  c.beginPath();c.ellipse(knot,y+32,15,4,0,0,Math.PI*2);c.fill()
  c.fillRect(0,y,1792,2.5)
  c.fillRect(knot<896?1280:512,y,2,64)
 }
 const shade=c.createRadialGradient(896,768,200,896,768,1070)
 shade.addColorStop(0,'#40241000');shade.addColorStop(1,'#2f170cbc')
 c.fillStyle=shade;c.fillRect(0,0,1792,1536)
 c.save()
 c.transform(1,0,-.52,1,1000,186)
 c.filter='blur(8px)'
 c.globalCompositeOperation='screen'
 c.fillStyle='#ffdc956e'
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)c.fillRect(i*152,j*220,138,202)
 c.restore()
 // Bake soft occlusion beneath the legs and along the wall edges.
 function shadow(x,z,w,d,opacity){
  c.save()
  c.translate(896+x*256,768+z*256)
  c.scale(w*256,d*256)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(46,21,9,'+opacity+')')
  g.addColorStop(1,'rgba(46,21,9,0)')
  c.fillStyle=g;c.fillRect(-1,-1,2,2)
  c.restore()
 }
 for(const x of [1.44,2.68])for(const z of [-2,-1.16])shadow(x,z,.25,.18,.74)
 for(const x of [-3.19,-2.03])shadow(x,-.533,.31,.22,.74)
 for(const s of [-1,1]){
  shadow(3.38*s,0,.32,5,.54)
  shadow(0,2.92*s,6,.35,.54)
 }
 shadow(-2.54,-1.71,1.52,1.88,.84)
 shadow(2,-1.68,1.51,1.21,.47)
 shadow(2.94,2.18,.69,1.01,.7)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,color:0x684d41,roughness:.96})
}

// Paint only the two walls meeting at the stove. Distances are in metres
// from the back left corner, with height measured from the floor.
function hearthPlaster(base,width,side){
 const canvas=document.createElement('canvas')
 const scale=224
 canvas.width=width*scale
 canvas.height=Math.round(3.1*scale)
 const c=canvas.getContext('2d')
 c.drawImage(base,0,0,canvas.width,canvas.height)
 c.setTransform(side?-scale:scale,0,0,-scale,side?canvas.width:0,canvas.height)
 let seed=side?983:179
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function smudge(x,y,w,h,alpha){
  c.save()
  c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(63,47,34,'+alpha+')')
  g.addColorStop(1,'rgba(63,47,34,0)')
  c.fillStyle=g;c.fillRect(-1,-1,2,2)
  c.restore()
 }
 const edge=side?2.16:1.55
 smudge(edge-.32,1.81,1.54,1.37,.32)
 smudge(edge,2.21,1.24,.42,.18)
 for(let i=0;i<130;i++){
  const y=.38+rand()*2.13
  smudge(edge+rand()*.92-.48,y,.07+.32*rand(),.1+.44*rand(),.026+rand()*.048)
 }
 function flake(x,y,r){
  const path=new Path2D()
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,d=r*(.48+rand()*.62)
   path.lineTo(x+d*Math.cos(a),y+.72*d*Math.sin(a))
  }
  path.closePath()
  c.fillStyle='#956b4473';c.fill(path)
  c.lineWidth=.004;c.strokeStyle='#6543255c';c.stroke(path)
  c.save();c.clip(path)
  c.translate(0,-.007);c.strokeStyle='#fff2d6ae';c.stroke(path)
  c.restore()
 }
 const chips=side?[[2.68,.78,.073],[2.53,.84,.034],[2.21,1.51,.053]]:
  [[1.77,.47,.12],[1.96,1.34,.067],[1.64,1.74,.043]]
 for(const [x,y,r] of chips){
  flake(x,y,r)
  for(let i=0;i<17;i++)flake(x+(rand()-.5)*r*3,y+(rand()-.5)*r*2,r*rand()*.35)
 }
 if(!side){
  function fissure(points,width){
   const path=new Path2D()
   for(const [x,y] of points)path.lineTo(x,y)
   c.lineJoin='round';c.lineWidth=width;c.strokeStyle='#503721aa';c.stroke(path)
   c.save();c.translate(.006,0);c.lineWidth=width*.6;c.strokeStyle='#fff8dc64';c.stroke(path);c.restore()
  }
  fissure([[2.15,2.5],[2.12,2.37],[2.14,2.32],[2.07,2.2],[2.08,2.16],[2.01,2.08],[2.03,1.99],[1.98,1.95],[1.99,1.84],[1.94,1.79]],.009)
  fissure([[2.01,2.08],[1.94,2.05],[1.87,1.98],[1.82,1.97]],.005)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return map
}

// Coordinates are relative to the worn boards in the middle of the room.
export function furnish(room,wood,contact){
 const furnishings=new Map()
 let batches=furnishings
 function assemble(parent){
  for(const [m,parts] of batches)parent.add(new T.Mesh(mergeGeometries(parts),m))
 }
 const material=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.91})
 const oak=material(0xe3c49f,wood),walnut=material(0xb88b63,wood),trim=material(0x69402b,wood)
 const iron=material(0x362c26),black=material(0x170e0a),brass=material(0xd59c53),clay=material(0x995333)
 const linen=material(0xead6ac)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fffaef';ctx.fillRect(0,0,256,256)
 for(let i=0;i<13000;i++){
  ctx.fillStyle=i<300?'#99582e05':'#84432110'
  ctx.beginPath()
  ctx.arc(128+128*Math.sin(i*i*17),128+128*Math.cos(i*i*13.7),i<300?14:.9,0,Math.PI*2)
  ctx.fill()
 }
 const limeMap=new T.CanvasTexture(canvas)
 limeMap.colorSpace=T.SRGBColorSpace
 const lime=material(0xfff0d7,limeMap),stove=material(0xe4c49c,limeMap)
 const glass=daylight()
 let origin=new T.Matrix4()
 function wall(x,z,angle){
  origin.makeRotationY(angle).setPosition(x,0,z)
 }
 function add(g,m,x,y,z,angle=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateZ(angle).translate(x,y,z).applyMatrix4(origin)
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(g)
 }
 function box(x,y,z,w,h,d,m=oak,r=0,a=0){
  add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,a)
 }
 function round(x,y,z,top,bottom,h,m){
  add(new T.CylinderGeometry(top,bottom,h,20),m,x,y,z)
 }
 function pot(x,y,z){
  const curve=[[0,0],[.074,0],[.105,.075],[.098,.114],[.058,.16],[.07,.185],[.051,.185],[.047,.139],[0,.12]]
  add(new T.LatheGeometry(curve.map(p=>new T.Vector2(...p)),24),clay,x,y,z)
  round(x,y+.136,z,.044,.044,.005,black)
 }
 add(new T.PlaneGeometry(7,6).rotateX(-Math.PI/2),floorboards(),0,0,0)
 for(let i=0;i<24;i++){
  box(0,3.09,2.875-i*.25,7,.1,.249,walnut)
 }
 for(const x of [-2.7,-1.35,0,1.35,2.7])box(x,2.935,0,.165,.225,6,trim,.012)
 function windowAt(x){
  box(x,1.72,.012,1.16,1.43,.04,glass)
  for(const s of [-1,1]){
   box(x+s*.63,1.72,.083,.11,1.63,.18,lime)
   box(x+s*.57,1.72,.085,.075,1.48,.08,walnut)
   box(x+s*.033,1.72,.097,.046,1.39,.075,oak)
   box(x,1.72+s*.706,.084,1.15,.082,.08,walnut)
   box(x,1.72+s*.225,.078,1.1,.036,.054)
  }
  box(x,2.49,.082,1.37,.11,.18,lime)
  box(x,.96,.132,1.48,.074,.32,walnut,.012)
  box(x,1.72,.15,.145,.024,.027,iron)
 }
 for(const [x,z,a,w,windows] of [[0,-2.92,0,7,[1.54]],[3.375,0,-Math.PI/2,6,[.92]],[-3.375,0,Math.PI/2,6,[-1.49]],[0,2.92,Math.PI,7,[]]]){
  wall(x,z,a)
  const finish=x<0||z<0?material(0xfff0d7,hearthPlaster(canvas,w,x<0)):lime
  box(0,1.55,-.08,w,3.1,.16,finish)
  box(0,.084,.025,w,.168,.055,walnut)
  windows.forEach(windowAt)
 }
 // Panelled door facing the prayer corner.
 box(0,1.16,.045,1.27,2.32,.08,trim)
 for(const s of [-1,1]){
  box(s*.69,1.2,.087,.13,2.4,.175,walnut,.01)
  for(const [y,h] of [[.5,.74],[1.61,1.14]]){
   box(s*.285,y,.102,.486,h,.04,oak)
   box(s*.285,y,.133,.411,h-.076,.04,walnut,.017)
  }
 }
 box(0,2.39,.085,1.53,.145,.18,walnut,.009)
 box(-.544,1,.15,.083,.31,.05,iron,.014)
 box(-.47,1.06,.22,.21,.036,.06,iron,.016)
 // Slatted benches along two walls, with pegged rails and a trestle table.
 function bench(x,len){
  box(x,.465,.33,len,.075,.49,oak,.016)
  for(let i=0;i<=Math.floor(len/.14);i++)
   box(x-len/2+.06+i*(len-.12)/Math.floor(len/.14),.71,.14,.055,.43,.045,walnut)
  box(x,.95,.14,len,.117,.075,oak,.014)
  for(const s of [-1,1]){
   const end=x+s*(len/2-.06)
   box(end,.51,.14,.09,1.02,.09,walnut,.01)
   box(end,.22,.509,.08,.44,.08,walnut)
  }
 }
 wall(0,-2.92,0);bench(1.91,2.79)
 wall(3.375,0,-Math.PI/2);bench(-1.39,1.87)
 // Reuse the painted devotional portraits as UV details inside real wood frames.
 const art=new T.TextureLoader().load('journal-art/family-prayer.jpg')
 art.colorSpace=T.SRGBColorSpace
 const print=new T.MeshBasicMaterial({map:art,color:0xffedd7})
 function portrait(x,y,h,u,v,w,d){
  const width=h*w/d
  box(x,y,.04,width+.069,h+.069,.072,trim,.009)
  box(x,y,.08,width+.021,h+.021,.021,brass)
  const g=new T.PlaneGeometry(width,h),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+uv.getX(i)*w)/2688,1-(v+(1-uv.getY(i))*d)/1512)
  add(g,print,x,y,.093)
 }
 portrait(-1.61,1.99,.53,1290,430,77,114)
 portrait(-2.16,1.8,.33,1176,513,43,69)
 portrait(-1.16,1.74,.26,1404,545,29,44)
 portrait(-.75,1.85,.35,1478,501,46,87)
 wall(0,-2.92,0)
 portrait(2.74,1.87,.37,1695,497,49,89)
 // Cross on the window wall, opposite the door.
 const crucifix=crucifixModel()
 crucifix.name='Crucifix'
 crucifix.position.set(-.23,2.105,-2.92)
 room.add(crucifix)
 // The loop tapers up to a separate forged nail on the plaster.
 const peg=.318
 box(peg,2.117,.063,.017,.017,.136,iron)
 add(new T.CylinderGeometry(.026,.026,.014,14).rotateX(Math.PI/2),iron,peg,2.117,.134)
 // The beads leave the nail once Šebestián takes them along.
 const rosary=rosaryModel()
 rosary.name='Rosary'
 rosary.position.set(peg,2.126,-2.9)
 room.add(rosary)
 wall(0,0,0)
 for(let i=0;i<5;i++)box(2.06,.805,-2.015+i*.218,1.52,.083,.217,oak,.009)
 for(const s of [-1,1]){
  const x=2.06+s*.62
  box(x,.697,-1.58,.08,.15,1,walnut)
  box(x,.12,-1.58,.07,.07,.88,walnut)
  box(2.06,.697,-1.58+s*.42,1.25,.134,.067,walnut)
  for(const z of [-2,-1.16]){
   box(x,.55,z,.098,.39,.098,walnut)
   round(x,.21,z,.065,.039,.42,walnut)
   round(x,.38,z,.074,.074,.05,oak)
  }
 }
 box(2.06,.18,-1.58,1.27,.065,.067,walnut)
 // Tin lantern with four panes and a tallow candle. Paraffin lamps came to
 // the villages only after 1853. The flame stays hidden until it is lit.
 const lantern=new T.Group()
 lantern.name='Candle lantern'
 lantern.position.set(2.39,.847,-1.96)
 batches=new Map()
 wall(0,0,0)
 const tin=new T.MeshStandardMaterial({color:0x433b32,roughness:.48,metalness:.27})
 const pane=new T.MeshStandardMaterial({color:0xfff8df,transparent:true,opacity:.16,
  depthWrite:false,roughness:.16,side:T.DoubleSide})
 const tallow=material(0xf0e2bd)
 // Four flat sides of a roof, wide at the bottom.
 function hipped(top,bottom,h,y){
  const g=new T.CylinderGeometry(top*Math.SQRT2,bottom*Math.SQRT2,h,4).rotateY(Math.PI/4).toNonIndexed()
  g.computeVertexNormals()
  add(g,tin,0,y,0)
 }
 box(0,.008,0,.176,.016,.176,tin)
 box(0,.024,0,.158,.018,.158,tin)
 box(0,.302,0,.162,.014,.162,tin)
 hipped(.036,.09,.066,.342)
 round(0,.388,0,.034,.034,.028,tin)
 for(let i=0;i<8;i++){
  const u=i*Math.PI/4
  round(.0335*Math.cos(u),.389,.0335*Math.sin(u),.0042,.0042,.013,black)
 }
 round(0,.409,0,.012,.05,.018,tin)
 for(const s of [-1,1]){
  for(const u of [-1,1])box(s*.0695,.164,u*.0695,.013,.264,.013,tin)
  box(s*.071,.164,0,.0022,.262,.128,pane);box(0,.164,s*.071,.128,.262,.0022,pane)
  // Thin bars hold the panes and guard the glass.
  box(s*.074,.17,0,.004,.005,.13,tin);box(0,.17,s*.074,.13,.005,.004,tin)
 }
 // The front pane opens as a door.
 for(const y of [.075,.255])round(-.0765,y,.0765,.0045,.0045,.026,brass)
 box(.071,.165,.079,.009,.024,.006,brass)
 round(0,.037,0,.034,.03,.008,brass)
 round(0,.051,0,.0165,.0165,.02,brass)
 round(0,.108,0,.0118,.0128,.106,tallow)
 round(0,.058,0,.0155,.018,.01,tallow)
 for(const [x,z,h] of [[.0115,.004,.04],[-.006,.0105,.026],[-.009,-.008,.054]])round(x,.158-h/2,z,.0028,.0036,h,tallow)
 round(0,.167,0,.0011,.0011,.014,black)
 function wire(points,r){
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  add(new T.TubeGeometry(path,24,r,8),tin,0,0,0)
 }
 wire([[-.084,.303,0],[-.101,.42,0],[-.07,.518,0],[0,.551,0],[.07,.518,0],[.101,.42,0],[.084,.303,0]],.0036)
 const flame=new T.Mesh(new T.SphereGeometry(.0085,10,8),new T.MeshBasicMaterial({color:0xffe6a3}))
 flame.name='flame';flame.position.y=.189;flame.scale.y=2;flame.visible=false
 lantern.add(flame)
 assemble(lantern)
 room.add(lantern)
 batches=furnishings
 pot(2.27,.847,-1.66)
 round(1.86,.884,-1.51,.138,.074,.074,clay)
 round(1.86,.922,-1.51,.125,.125,.004,walnut)
 contact(2,-1.69,3.4,2.8)
 contact(2,-2.58,4.2,1.22)
 contact(3,-1.39,1.12,3.4)
 // Blanket chest and iron hasp.
 wall(3.375,0,-Math.PI/2)
 for(const x of [1.71,2.68])box(x,.076,.4,.113,.151,.57,trim)
 for(let i=0;i<4;i++)box(2.19,.175+i*.116,.4,1.21,.115,.61,walnut,.006)
 box(2.19,.627,.4,1.29,.096,.68,oak,.018)
 for(const x of [1.72,2.66]){
  box(x,.383,.714,.055,.538,.025,iron)
  box(x,.68,.4,.055,.013,.64,iron)
 }
 box(2.19,.545,.746,.104,.215,.039,iron,.012)
 box(2.19,.508,.776,.06,.069,.037,brass,.012)
 contact(2.91,2.19,1.67,2.23)
 // Whitewashed bread oven, projecting hearth, and the sleeping platform.
 wall(-2.61,-1.89,0)
 box(0,.37,0,1.39,.74,1.84,stove,.07)
 box(0,.765,.015,1.46,.125,1.89,lime,.043)
 const dome=new RoundedBoxGeometry(1.34,1.32,1.65,6,.35)
 const p=dome.attributes.position
 for(let i=0;i<p.count;i++){
  const k=1-.19*T.MathUtils.smoothstep(p.getY(i),-.27,.66)
  p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)
 }
 dome.computeVertexNormals()
 add(dome,stove,0,1.296,-.063)
 box(-.23,2.24,-.56,.54,1.68,.64,stove,.036)
 box(.018,1.151,.786,.605,.496,.158,iron,.055)
 box(.018,1.151,.873,.505,.391,.046,black,.035)
 box(.018,1.151,.902,.446,.338,.026,iron,.023)
 for(const s of [-1,1])box(.265,1.15+s*.123,.912,.125,.043,.05,iron,.012)
 box(-.257,1.15,.935,.032,.17,.041,iron,.012)
 box(-.323,1.21,.96,.175,.038,.045,iron,.014)
 box(0,.269,.926,.64,.412,.035,black,.09)
 for(let i=0;i<5;i++){
  const x=(i%3-1)*.142+(i>2?.058:0)
  add(new T.CylinderGeometry(.065,.067,.37,9).rotateX(Math.PI/2),walnut,x,i>2?.206:.094,.926)
 }
 box(0,.546,1.21,1.48,.094,.582,oak,.016)
 for(const x of [-.58,.58])box(x,.26,1.357,.099,.52,.112,walnut)
 for(let i=0;i<8;i++)box(.073,2.185,-.849+i*.269,1.612,.067,.267,walnut)
 for(const z of [-.87,1.06]){
  box(.077,2.137,z,1.656,.135,.108,trim)
  box(.851,2.56,z,.086,1.048,.09,walnut)
  box(.851,2.16,z+.061,.059,.059,.052,trim)
 }
 // Linen follows the uneven straw bed and drapes over the two exposed edges.
 const straw=[material(0x986127),material(0xdca64c),material(0xf1c973)]
 box(.092,2.276,.12,1.27,.114,1.54,straw[0],.056)
 const sheet=new T.PlaneGeometry(2,2,64,76).rotateX(-Math.PI/2)
 const cloth=sheet.attributes.position
 const edge=t=>T.MathUtils.smoothstep(Math.abs(t),.76,1)
 const bend=t=>Math.sign(t)*(Math.abs(t)<=.76?Math.abs(t):.76+.24*Math.sin((Math.abs(t)-.76)*Math.PI/.48))
 for(let i=0;i<cloth.count;i++){
  const u=cloth.getX(i),v=cloth.getZ(i),ex=edge(u),ez=edge(v)
  const fold=t=>.015*Math.sin(21*t)+.009*Math.sin(39*t+1)
  const x=.092+bend(u)*(.776+ex*fold(v)-.036*ez)
  const z=.12+bend(v)*(.935+ez*fold(u)-.042*ex)
  const top=2.415+.019*Math.cos(6*u+v)+.013*Math.sin(8*v-u)+.008*Math.sin(19*u+4*v)
  const dropX=ex*(.174+.055*Math.cos(6*v)+.02*Math.sin(14*v))
  const dropZ=ez*(.175+.064*Math.sin(5*u)+.014*Math.cos(18*u))
  cloth.setXYZ(i,x,top-Math.hypot(dropX,dropZ),z)
 }
 sheet.computeVertexNormals()
 const fabric=material(0xf5ebd7,limeMap)
 fabric.side=T.DoubleSide
 add(sheet,fabric,0,0,0)
 // Short, bent stalks emerge in small tufts underneath the lifted hem.
 for(const [side,center] of [[true,.51],[true,-.52],[false,-.3],[false,.68]]){
  for(let i=0;i<15;i++){
   const t=center+.155*Math.sin(i*9.7)
   const length=.2+.045*Math.cos(i*13.4)
   const y=2.278+.021*Math.sin(i*3.71)
   const points=[0,.58,1].map(k=>{
    const d=length*k,h=y+.022*k*Math.cos(i*5)-.055*k*k
    const along=t+k*.078*Math.sin(i*2)
    return side?new T.Vector3(.706+d,h,.12+along):new T.Vector3(.092+along,h,.872+d)
   })
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points),3,.0045,4),straw[i%3],0,0,0)
  }
 }
 contact(-2.47,-1.48,3.54,4.14)
 // Use the existing hearth ledge beneath the oven door.
 wall(-2.61,-.68,0)
 const shelf=.593
 const ochre=material(0xc38342),glaze=material(0x5c3626),slip=material(0xedc891)
 function crock(x,z,r,h,finish,handles){
  const profile=[[0,0],[.64,0],[.73,.06],[.94,.34],[1,.54],[.96,.68],[.79,.83],
   [.77,.92],[.86,.96],[.86,1],[.74,1],[.69,.92],[.7,.83],[.86,.65],[.87,.49],[0,.43]]
  add(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*h)),32),finish,x,shelf,z)
  round(x,shelf+.58*h,z,.846*r,.846*r,.003,black)
  for(const [v,u] of [[.68,.96],[.72,.916]]){
   add(new T.TorusGeometry(u*r,.004,6,36).rotateX(Math.PI/2),slip,x,shelf+v*h,z)
  }
  for(const side of handles){
   const path=new T.CatmullRomCurve3([[.78,.88],[1.21,.88],[1.29,.69],[.96,.47]]
    .map(([u,v])=>new T.Vector3(side*u*r,v*h,0)))
   add(new T.TubeGeometry(path,14,.017,8),finish,x,shelf,z)
  }
 }
 crock(-.398,-.047,.182,.37,clay,[-1,1])
 crock(.385,-.064,.156,.255,glaze,[1])
 crock(.023,.107,.124,.198,ochre,[-1])
 const spoon=material(0xc9985b)
 add(new T.CylinderGeometry(.013,.01,.46,12),spoon,-.433,shelf+.46,-.047,.36)
 add(new T.SphereGeometry(1,18,12).scale(.047,.079,.014).rotateY(-.33),spoon,-.532,shelf+.724,-.047,.36)
 // Keep static geometry batched by finish.
 assemble(room)
}

// A separate set above the village keeps the exterior collision mesh intact.
export function roomSet(scene,wood){
 const room=new T.Group()
 room.position.y=50
 scene.add(room)
 // Worn grain follows the floorboards, fading out around each knee.
 const wear=document.createElement('canvas')
 wear.width=512;wear.height=256
 const brush=wear.getContext('2d')
 for(let i=0;i<2400;i++){
  const x=256+114*Math.sin(i*17.73)+76*Math.sin(i*3.1)
  const y=128+56*Math.sin(i*4.77)+43*Math.sin(i*2.013)
  const grain=brush.createLinearGradient(x-52,y,x+52,y)
  grain.addColorStop(0,'#ffe0ab00')
  grain.addColorStop(.5,'#ffdea52a')
  grain.addColorStop(1,'#ffdea500')
  brush.fillStyle=grain
  brush.fillRect(x-52,y,104,1+i%3)
 }
 const worn=new T.Mesh(new T.PlaneGeometry(1.48,.96),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(wear),transparent:true,color:0xc0834e,opacity:.18,depthWrite:false}))
 worn.rotation.x=-Math.PI/2;worn.position.y=.003;room.add(worn)
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const ctx=shade.getContext('2d')
 const shadow=ctx.createRadialGradient(64,64,0,64,64,64)
 shadow.addColorStop(0,'#1f0b04e0')
 shadow.addColorStop(.64,'#1f0b0470')
 shadow.addColorStop(1,'#1f0b0400')
 ctx.fillStyle=shadow
 ctx.fillRect(0,0,128,128)
 const shadeMap=new T.CanvasTexture(shade)
 function contact(x,z,w,d){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
   map:shadeMap,transparent:true,opacity:.92,depthWrite:false}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(x,.006,z)
  mesh.renderOrder=2
  room.add(mesh)
  return mesh
 }
 furnish(room,wood,contact)
 room.userData.shadow=contact(0,0,1.35,.96)
 room.userData.shadow.visible=false
 const light=new T.PointLight(0xffedce,1.85,7)
 light.position.set(.36,2.32,-1.93);room.add(light)
 room.visible=false
 return room
}

// Where the player can walk in the room.
export function roomFloor(x,z){
 return Math.abs(x)<3.05&&Math.abs(z)<2.57
  &&!(x< -1.48&&z< -.04) // Oven and hearth
  &&!(x>.98&&z< -.71) // Table
  &&!(x>.2&&z< -2.02)&&!(x>2.48&&z< -.13) // Corner benches
  &&!(x>2.3&&z>1.21) // Chest
}
// Follows the player between the walls and around the oven.
export function roomCamera(pos,cam){
 const {clamp}=T.MathUtils
 // Only the oven and its overhead platform reach the follow camera.
 const oven=new T.Box3(new T.Vector3(-3.5,50,-3),new T.Vector3(-1.6,53,-.59))
 const ray=new T.Ray(),hit=new T.Vector3()
 return (yaw,pitch,view)=>{
  if(view.firstPerson){
   cam.position.copy(pos);cam.position.y+=1.61
   cam.rotation.set(pitch,yaw,0,'YXZ')
  }else{
   const high=view.overview.value
   cam.position.set(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(high?.75:2.33).add(pos)
   cam.position.x=clamp(cam.position.x,-3.18,3.18)
   cam.position.z=clamp(cam.position.z,-2.61,2.72)
   cam.position.y=high?52.8:clamp(52.18-pitch,51.45,52.74)
   ray.origin.copy(pos)
   ray.origin.y+=1.35
   ray.direction.subVectors(cam.position,ray.origin).normalize()
   if(ray.intersectBox(oven,hit)&&hit.distanceToSquared(ray.origin)<cam.position.distanceToSquared(ray.origin)){
    cam.position.copy(hit).addScaledVector(ray.direction,-.08)
   }
   cam.lookAt(pos.x-.72*Math.sin(yaw),51.04,pos.z-.72*Math.cos(yaw))
  }
 }
}
