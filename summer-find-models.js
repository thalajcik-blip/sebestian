// Models of the finds of chapter II, each built around its own origin.
// summer-finds.js puts them in the house, the school and the village.
import * as T from 'three'
import {dice,matter,sculpt,tint} from './spring-find-models.js?carved'

const {sin,cos,PI,max,abs}=Math,{smoothstep}=T.MathUtils

// The first clay pipe on a folded cloth, next to the books from the chest.
export function pipeModel(){
 const g=new T.Group(),k=sculpt(),random=dice(1815)
 k.add(new T.BoxGeometry(.24,.008,.17,12,1,9),(x,y,z)=>tint(0xe9dcbd,0xb9a47c,.3+.3*sin(x*160)*sin(z*170)),0,.004,0,0,.15)
 k.add(new T.BoxGeometry(.2,.007,.13),0xe2d3b0,.004,.011,.004,0,.2)
 const clay=(x,y,z,nx,ny)=>tint(0xcfb894,0xf0e4c8,.4+.5*ny+.2*sin(x*300+z*200))
 k.limb(clay,[[-.085,.024,.012],[-.03,.022,.008],[.03,.021,0],[.058,.024,-.004]],t=>.0034+.0026*t,18,9)
 k.add(new T.CylinderGeometry(.0165,.0115,.038,18,1,true),clay,.066,.042,-.005,0,0,-.22)
 k.add(new T.CylinderGeometry(.0135,.0115,.03,16),0x24160f,.0665,.042,-.005,0,0,-.22)
 k.add(new T.TorusGeometry(.0162,.0019,8,20).rotateX(PI/2),(x,y,z)=>tint(0x3a2618,0xb39a78,.35+.35*sin(z*400)),.071,.061,-.005,0,0,-.22)
 k.ball(clay,.058,.021,-.004,.0105,.0085,.0095)
 for(const x of [-.012,.02])k.add(new T.TorusGeometry(.0057,.0013,6,14),0xa8845a,x,.0216,.003,0,PI/2)
 // Three worn books that were lying on top of it.
 for(const [i,color] of [0x5d3324,0x40503d,0x7a4a28].entries()){
  const y=.02+i*.041,a=.12*sin(i*2.6)+.1,x=-.235+.008*i
  k.add(new T.BoxGeometry(.17,.03,.23),(px,py)=>tint(0xe6d3a6,0xb99860,.4+.4*sin(py*2600)),x,y,0,0,a)
  for(const s of [-1,1])k.add(new T.BoxGeometry(.18,.005,.24),tint(color,0x1a100a,.12*random()),x,y+s*.017,0,0,a)
  k.add(new T.BoxGeometry(.008,.038,.24),color,x+.087*cos(a),y,-.087*sin(a),0,a)
 }
 k.build(matter(.72),g)
 return g
}

// A carter's whip leans against the wheel. The origin is the butt on the ground.
export function whipModel(){
 const g=new T.Group(),k=sculpt()
 k.limb((x,y)=>tint(0x7a5230,0xb68a55,.4+.35*sin(y*38)),[[0,0,0],[.012,.45,.02],[.02,.95,.05],[.045,1.42,.1]],t=>.0135-.0085*t,26,9)
 for(let i=0;i<9;i++)k.add(new T.TorusGeometry(.0148,.0032,6,16).rotateX(PI/2),i%2?0x2c1a10:0x8d3a24,.0012*i,.1+.019*i,.001*i)
 // The braided lash hangs from the tip and coils once around the stick.
 const lash=[[.045,1.42,.1],[.075,1.36,.13],[.09,1.12,.12],[.06,.9,.09],[-.015,.82,.045],[.01,.76,-.01],[.062,.72,.045],[.04,.62,.1],[.05,.38,.12],[.07,.2,.13]]
 k.limb((x,y,z)=>tint(0x2e1c11,0x6d4728,.5+.5*sin(y*330+x*200)),lash,t=>.0062-.0042*t,70,7)
 for(let i=0;i<5;i++)k.stick(0xd8c59b,[.07,.2,.13],[.07+.014*cos(i*1.3),.12,.13+.014*sin(i*1.3)],.0014,.0007,4)
 k.build(matter(.7),g)
 return g
}

// A gingerbread heart with sugar icing on a red ribbon.
export function heartModel(){
 const g=new T.Group(),k=sculpt()
 const s=new T.Shape()
 s.moveTo(0,-.075);s.bezierCurveTo(-.03,-.045,-.085,-.01,-.08,.034);s.bezierCurveTo(-.076,.074,-.022,.08,0,.044)
 s.bezierCurveTo(.022,.08,.076,.074,.08,.034);s.bezierCurveTo(.085,-.01,.03,-.045,0,-.075)
 const cake=new T.ExtrudeGeometry(s,{depth:.011,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:4,curveSegments:22})
 k.add(cake,(x,y,z,nx,ny,nz)=>tint(0x5e3013,0xa3602c,.55+.3*max(0,nz)+.16*sin(x*260)*sin(y*240)))
 const edge=s.getSpacedPoints(46)
 for(const [i,p] of edge.entries())k.ball(i%2?0xfff8ec:0xf6cdd0,p.x*.88,p.y*.88+.0005,.0168,.0044,.0044,.0026,0,0,0,8)
 for(let i=0;i<5;i++){const a=i*2*PI/5+PI/2;k.ball(0xc9364a,.017*cos(a),.008+.017*sin(a),.0168,.0098,.0098,.0036,0,0,0,10)}
 k.ball(0xffd25a,0,.008,.0185,.007,.007,.0035,0,0,0,10)
 for(const x of [-1,1])k.limb(0x6f8f45,[[x*.028,.0,.0165],[x*.044,.012,.0175],[x*.057,.006,.0165]],t=>.0052*sin(PI*(.1+.85*t))+.0006,8,7)
 for(const x of [-1,1])k.limb(0xa8242c,[[x*.03,.064,.006],[x*.05,.1,.012],[x*.062,.14,-.004],[x*.02,.172,.01],[0,.176,.004]],t=>[.0052,.0014],18,7)
 k.build(matter(.82),g)
 return g
}

// The empty bottle lies in the grass by the tavern wall.
export function bottleModel(){
 const g=new T.Group(),k=sculpt()
 const outline=[[0,.006],[.034,0],[.041,.006],[.042,.02],[.042,.135],[.038,.155],[.018,.182],[.0145,.2],[.0145,.236],[.0185,.24],[.0185,.25],[.0125,.252],[.0105,.236]]
 const glass=new T.LatheGeometry(outline.map(p=>new T.Vector2(...p)),30)
 const mesh=new T.Mesh(glass,new T.MeshStandardMaterial({color:0x5f8f66,roughness:.08,metalness:.12,transparent:true,opacity:.78,side:T.DoubleSide}))
 mesh.castShadow=true;mesh.rotation.z=PI/2-.09;mesh.position.set(.12,.05,0);g.add(mesh)
 // Grass blades grow around it and a cork lies near the neck.
 for(let i=0;i<46;i++){
  const a=i*2.4,x=.17*Math.sqrt(i/46)*cos(a)*1.35,z=(.052+.09*((i*7)%11)/11)*(i%2?1:-1),h=.05+.07*((i*5)%9)/9
  k.stick(tint(0x5f7f35,0xb5b45e,((i*3)%7)/7),[x,0,z],[x+.03*sin(i),h,z+.015*cos(i*2)],.0024,.0006,4)
 }
 k.add(new T.CylinderGeometry(.0105,.0095,.026,12),(x,y,z)=>tint(0xa87845,0xd2a872,.5+.5*sin(x*900+z*700)),-.17,.011,.045,PI/2,.7)
 k.build(matter(.85),g)
 return g
}

// "Kořaleční mor", a thin booklet in grey paper with a black title.
export function bookletModel(){
 const g=new T.Group(),k=sculpt(),random=dice(1844)
 const c=document.createElement('canvas');c.width=640;c.height=900
 const b=c.getContext('2d')
 b.fillStyle='#d9cba9';b.fillRect(0,0,640,900)
 for(let i=0;i<900;i++){b.fillStyle=random()<.5?'#7d673f12':'#fff6dc16';b.beginPath();b.ellipse(random()*640,random()*900,2+34*random(),1+9*random(),random()*3,0,7);b.fill()}
 b.strokeStyle=b.fillStyle='#1c1713';b.lineWidth=7;b.strokeRect(44,44,552,812);b.lineWidth=2;b.strokeRect(58,58,524,784)
 b.textAlign='center';b.font='700 104px Georgia';b.fillText('Kořaleční',320,300,480);b.font='700 150px Georgia';b.fillText('mor',320,440)
 b.lineWidth=4;b.beginPath();b.moveTo(190,520);b.lineTo(450,520);b.stroke()
 b.beginPath();b.moveTo(320,560);b.lineTo(320,700);b.moveTo(275,605);b.lineTo(365,605);b.lineWidth=11;b.stroke()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const w=.15,d=.211,cover=new T.PlaneGeometry(w,d,10,10).rotateX(-PI/2),p=cover.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,.012+.011*smoothstep(p.getX(i),-.01,w/2)*smoothstep(p.getZ(i),-.04,d/2))
 cover.computeVertexNormals()
 const page=new T.Mesh(cover,new T.MeshStandardMaterial({map,roughness:.93,side:T.DoubleSide}))
 page.receiveShadow=true;g.add(page)
 for(let i=0;i<9;i++)k.add(new T.BoxGeometry(w-.002+.002*sin(i*4),.0009,d-.003+.002*sin(i*3)),tint(0xeadbb4,0xb79b68,random()),0,.0006+.0012*i,0,0,.006*sin(i*5))
 k.stick(0x5b4630,[-w/2,.0115,-.03],[-w/2,.0115,.03],.0009)
 k.build(matter(.93),g)
 return g
}

// An oak seedling with five leaves beside last year's acorn.
export function seedlingModel(){
 const g=new T.Group(),k=sculpt()
 const bark=(x,y)=>tint(0x5b4029,0x7f8a4b,smoothstep(y,.03,.16))
 k.limb(bark,[[0,-.01,0],[.004,.05,.003],[-.003,.11,.001],[.004,.17,.004]],t=>.0052-.0028*t,16,8)
 // The lobed outline of an oak leaf, folded a little along its middle rib.
 function leaf(at,yaw,rise,size,tone){
  const n=34,g=new T.BufferGeometry(),xyz=[],index=[]
  const width=t=>.36*Math.sqrt(max(0,sin(PI*Math.min(1,.04+t*.96))))*(.45+.62*smoothstep(t,.05,.62))*(1-.27*max(0,cos(t*7.4*PI)))
  for(let i=0;i<=n;i++){
   const t=i/n,q=width(t)
   for(const s of [-1,0,1])xyz.push(t*size,size*(.16*sin(PI*t)-.12*t*t+(s?.1*q:0)),s*q*size)
   if(i)for(const s of [0,1]){const a=3*(i-1)+s,b=3*i+s;index.push(a,a+1,b,b,a+1,b+1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(index);g.computeVertexNormals()
  g.rotateZ(rise)
  g.rotateY(yaw)
  k.add(g,(x,y,z)=>{const u=-(z-at[2])*cos(yaw)-(x-at[0])*sin(yaw);return tint(tone,0xa9bd5c,.6*(1-smoothstep(abs(u),.0008,.004))+.12)},...at)
 }
 leaf([.004,.168,.004],.3,.62,.105,0x3f6a22)
 leaf([.003,.16,.003],2.5,.3,.1,0x4c7a28)
 leaf([.002,.15,.002],4.5,.26,.098,0x3a641e)
 leaf([-.002,.118,.001],1.35,.12,.088,0x467022)
 leaf([-.002,.108,.001],3.6,.1,.08,0x55802c)
 // The acorn, split where the shoot came out.
 k.ball((x,y,z)=>tint(0x8a5a2b,0xc9954f,.5+.5*sin(x*500)),.026,.009,.018,.0165,.0095,.0095,0,.6,.1)
 k.ball((x,y,z)=>tint(0x6d5334,0xa98a5c,.5+.5*sin(x*900)*sin(z*900)),.0385,.0098,.0095,.0085,.0112,.0112,0,.6,.1)
 for(let i=0;i<38;i++){
  const a=i*2.4,r=.05+.14*Math.sqrt(i/38),h=.035+.05*((i*5)%9)/9
  k.stick(tint(0x64853a,0xb9b661,((i*3)%7)/7),[r*cos(a),0,r*sin(a)],[r*cos(a)+.02*sin(i),h,r*sin(a)+.02*cos(i*2)],.0022,.0006,4)
 }
 k.build(matter(.78),g)
 return g
}

// Birds in a row share one geometry. The perched one folds its wings, the
// flying one spreads them. Both look along +z.
function bird(spread){
 const k=sculpt(),night=0x1b2a47,steel=0x46689f,cream=0xf2e4ca,rust=0xa4452a
 const coat=(x,y,z,nx,ny)=>z>.05&&y<.022?rust:ny<-.1||y<-.012?cream:tint(night,steel,.2+.7*max(0,ny))
 k.limb(coat,[[0,-.02,-.075],[0,-.01,-.04],[0,0,0],[0,.012,.035],[0,.024,.066]],t=>.005+.031*sin(PI*Math.min(1,t*.93+.05))**.7,16,12)
 k.ball((x,y,z)=>z>.084&&y<.034?rust:tint(night,steel,.3),0,.034,.073,.0235,.022,.025,0,0,0,12)
 k.stick(0x17151a,[0,.031,.094],[0,.028,.112],.0052,.0006,6)
 for(const s of [-1,1]){
  k.ball(0x08080a,s*.0205,.038,.083,.004,.004,.004,0,0,0,6)
  k.stick(night,[s*.008,-.018,-.07],[s*.022,-.05,-.19],.0052,.001,5)
  if(spread){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([0,.012,.045,s*.1,.03,.04,0,.008,-.035, s*.1,.03,.04,s*.21,.045,-.05,0,.008,-.035],3))
   g.computeVertexNormals();k.add(g,(x,y,z)=>tint(night,steel,.25))
  }else k.limb(night,[[s*.026,.012,.03],[s*.034,.004,-.02],[s*.02,-.016,-.1],[s*.008,-.028,-.15]],t=>[.012*(1-t)+.002,.021*(1-t)+.002],12,8)
 }
 return k.build(matter(.55,{color:new T.Color(1.5,1.5,1.5)}))
}
export const perched=()=>bird(false),flying=()=>bird(true)
