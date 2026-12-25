// The chapel dressed for autumn in chapter III: a painted border on the plaster,
// Our Lady above the altar in a wreath of leaves and rowan, saints on glass,
// a linen cloth, asters and burning candles.
import * as T from 'three'
import {cx,cz} from './chapel.mjs'
import {kit,sheet,posy,flame} from './spring-decor.js'

const {sin,cos,PI}=Math
const inner=1.632,altar=1.062
// Ochre dado with a stencilled row of tulips and a thin red line.
function stencil(x,w,h){
 x.fillStyle='#c98f45b0';x.fillRect(0,h*.2,w,h*.8)
 for(let i=0;i<260;i++){x.fillStyle=i%2?'#fff0d014':'#5a331414';x.fillRect((i*97)%w,h*.2+(i*61)%(h*.8),30,3)}
 x.fillStyle='#8d3b26d0';x.fillRect(0,h*.185,w,7);x.fillRect(0,h*.02,w,4)
 for(let i=0;i<8;i++){
  const u=w*(i+.5)/8,v=h*.1
  x.save();x.translate(u,v)
  for(const s of [-1,1]){
   x.strokeStyle='#5c6b34d8';x.lineWidth=4
   x.beginPath();x.moveTo(0,h*.05);x.quadraticCurveTo(s*22,h*.04,s*40,-h*.012);x.stroke()
   x.fillStyle='#5c6b34d8';x.beginPath();x.ellipse(s*24,h*.012,11,4.5,-s*.8,0,7);x.fill()
   x.fillStyle='#2f4d78d8';x.beginPath();x.arc(s*41,-h*.018,5.5,0,7);x.fill()
  }
  x.fillStyle='#a5381fe0';x.beginPath();x.moveTo(0,h*.052);x.bezierCurveTo(-21,h*.03,-15,-h*.02,-13,-h*.045);x.lineTo(-5,-h*.012);x.lineTo(0,-h*.058);x.lineTo(5,-h*.012);x.lineTo(13,-h*.045);x.bezierCurveTo(15,-h*.02,21,h*.03,0,h*.052);x.fill()
  x.restore()
 }
}
// Homespun cloth with a drawn-thread border and a scalloped lace edge.
function lace(x,w,h){
 x.clearRect(0,0,w,h);x.fillStyle='#f4ecd8';x.fillRect(0,0,w,h*.66)
 for(let i=0;i<w;i+=4){x.fillStyle=i%8?'#d8cbb018':'#fff8';x.fillRect(i,0,1.5,h*.66)}
 x.fillStyle='#b8352a';for(let i=0;i<48;i++){const u=(i+.5)*w/48,v=h*.42;x.fillRect(u-3,v-13,6,26);x.fillRect(u-9,v-3,18,6)}
 for(let i=0;i<32;i++){
  const u=(i+.5)*w/32,r=w/64
  x.fillStyle='#f7f0de';x.beginPath();x.arc(u,h*.7,r,0,PI);x.fill();x.fillRect(u-r,h*.64,2*r,h*.07)
  x.globalCompositeOperation='destination-out'
  for(let j=0;j<5;j++){const a=PI*(j+.5)/5;x.beginPath();x.arc(u+r*.62*cos(a),h*.7+r*.62*sin(a),r*.15,0,7);x.fill()}
  x.globalCompositeOperation='source-over'
 }
}
export function chapelDecor(scene,wood){
 const room=new T.Group();room.position.set(cx,0,cz);scene.add(room)
 const matte=(map,more)=>new T.MeshStandardMaterial({map,roughness:.95,...more})
 const plane=(w,h,m,x,y,z,turn)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=turn;o.receiveShadow=true;room.add(o);return o}
 // The border runs around three walls, laid over the old plaster.
 const border=matte(sheet(1024,512,stencil),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 plane(3.26,1.36,border,0,.73,-inner,0);plane(3.26,1.36,border,0,.73,inner,PI);plane(3.26,1.36,border,-inner,.73,0,PI/2)

 const trim=new T.MeshStandardMaterial({color:0x8a5936,map:wood})
 const plank=(x,y,z,w,h,d,rz=0,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),trim);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=m.receiveShadow=true;room.add(m)}
 const art=new T.TextureLoader().load('journal-art/holy-pictures.jpg')
 art.colorSpace=T.SRGBColorSpace;art.anisotropy=4
 const glass=new T.MeshStandardMaterial({map:art,roughness:.42})
 function saint(i,h){
  const g=new T.PlaneGeometry(h*2/3,h),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+uv.getX(j))/5)
  return g
 }
 // Our Lady in a carved frame with a small gable.
 const top=1.99,tall=1.02,w=tall*2/3
 const lady=new T.Mesh(saint(1,tall),glass);lady.position.set(-inner+.05,top,0);lady.rotation.y=PI/2;room.add(lady)
 for(const s of [-1,1]){
  plank(-inner+.035,top,s*(w/2+.035),.07,tall+.14,.07)
  plank(-inner+.035,top+s*(tall/2+.035),0,.075,.07,w+.18)
  plank(-inner+.04,top+tall/2+.17,s*.21,.08,.05,.5,0,s*.52)
 }
 // Two smaller pictures on the wall across from the camera.
 for(const [x,y,h,i] of [[.62,1.98,.46,3],[-.42,2.02,.5,0]]){
  const m=new T.Mesh(saint(i,h),glass);m.position.set(x,y,-inner+.035);room.add(m)
  for(const s of [-1,1]){plank(x+s*(h/3+.016),y,-inner+.025,.036,h+.068,.05);plank(x,y+s*(h/2+.016),-inner+.025,h*2/3+.068,.036,.05)}
 }

 const k=kit()
 // A wreath of leaves, rowan berries and ears of wheat around the frame.
 for(let i=0;i<150;i++){
  const a=2*PI*i/150,q=.47+.035*sin(i*2.4),y=top+.02+1.42*q*cos(a),z=q*sin(a)*1.02,x=-inner+.1+.03*sin(i*1.7)
  if(y<altar+.32)continue
  k.piece(new T.SphereGeometry(1,7,5).scale(.05,.004,.021),[0xc9742a,0xd9a336,0x9c3f1f,0x7c7a2e,0xb5561f][i%5],x,y,z,.9*sin(i*3),0,PI/2-.8+a*.3+sin(i))
  if(i%4===0)for(let j=0;j<4;j++)k.ball(0xb3241c,x+.03,y+.017*cos(j*1.6),z+.017*sin(j*1.6),.0115)
  if(i%15===7)for(let j=0;j<7;j++)k.piece(new T.SphereGeometry(1,6,5).scale(.0055,.014,.006),0xd9b45a,x+.03,y+.013*j,z+.007*(j%2?1:-1))
 }
 posy(k,-1.38,altar,-.34,[0xb58be0,0xf3e4ee,0x8a5cc0,0xe0a236]);posy(k,-1.38,altar,.34,[0x9a6fd0,0xe8a13a,0xf3e4ee,0xb5452e])
 // Low candles in front of the cross.
 const flames=[]
 for(const [x,z,h] of [[-1.06,-.16,.1],[-1.03,.13,.07],[-1.1,.02,.13]]){
  k.turned(0x8f5430,x,altar,z,[[0,0],[.05,0],[.055,.014],[.018,.016],[0,.016]])
  k.piece(new T.CylinderGeometry(.015,.017,h,12),0xf3e6c0,x,altar+.016+h/2,z)
  flames.push(flame(room,x,altar+h+.045,z,.8))
 }
 // Apples and walnuts from the harvest.
 for(let i=0;i<6;i++)k.ball([0xb3331f,0xc9882e,0x9c2a1c][i%3],-1.1+.05*(i%2)-.03*(i>3),altar+.036,.42+.075*Math.floor(i/2)-.02*(i%2),.037)
 for(let i=0;i<5;i++)k.ball(0x9a6f42,-1.03+.03*sin(i*2),altar+.018,-.36-.05*i,.021,.019,.018)
 k.build(room).receiveShadow=true
 for(const s of [-1,1])flames.push(flame(room,-1.2,1.74,s*.6,1.25))

 const cloth=matte(sheet(1024,256,lace),{transparent:true,alphaTest:.4,side:T.DoubleSide})
 plane(1.64,.4,cloth,-.893,altar-.195,0,PI/2)
 const cover=plane(1.64,.72,new T.MeshStandardMaterial({color:0xeee4cd,roughness:.95}),-1.24,altar+.004,0,PI/2)
 cover.rotation.set(-PI/2,0,PI/2)
 return t=>{for(const f of flames)f(t)}
}
