import * as T from 'three'
import {tuft} from './garden.js?canopy'
import {gates} from './barn.js'
import {surface,earthBank,plants,daisy} from './spring-shore.js'

const {sin,cos,hypot,PI}=Math
// Keep the launch and landing clear, with deeper coves on the flanks.
function shore(a){
 const side=T.MathUtils.smoothstep(Math.abs(cos(a)),.12,.69)
 return 1+.017*sin(6*a)+side*(.096*sin(3*a+.6)+.052*cos(5*a-.4)+.034*sin(9*a)+.014*cos(17*a))
}
export function radius(x,z){
 const u=(x-9)/6.6,v=(z-26)/3.85
 return hypot(u,v)/shore(Math.atan2(v,u))
}
function outline(){
 const g=new T.CircleGeometry(1,256)
 const points=g.attributes.position
 for(let i=1;i<points.count;i++){
  const a=-2*PI*(i-1)/256,r=shore(a)
  points.setXY(i,r*cos(a),-r*sin(a))
 }
 return g
}
export function outskirts(x,z){
 return ((x>8&&x<15.5&&z>-2&&z<.6)||(x>11.4&&x<15.5&&z>-.8&&z<20.8)||
  (x>1&&x<16.7&&z>18&&z<32.45)||
  (x>-14.9&&x<=1&&z>19.2&&z<31.5))&&radius(x,z)>1.04
}

function sign(scene,x,z,yaw){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=112
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#774629';ctx.fillRect(0,0,512,112)
 ctx.fillStyle='#ffedbe';ctx.font='bold 70px Georgia';ctx.textAlign='center'
 ctx.fillText('Broďák →',256,81)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const post=new T.Mesh(new T.BoxGeometry(.105,1.66,.105),new T.MeshStandardMaterial({color:0x694026}))
 post.position.set(x,.83,z);post.rotation.y=yaw
 const plank=new T.Mesh(new T.BoxGeometry(1.48,.33,.06),post.material)
 plank.position.set(0,.52,.08)
 const label=new T.Mesh(new T.PlaneGeometry(1.47,.32),new T.MeshBasicMaterial({map}))
 label.position.z=.031
 plank.add(label);post.add(plank);scene.add(post)
}

export const reeds=[[9,24],[7.55,26],[10.45,26.8],[9,28.25]]
const button=[6.15,22.02]
export function bank(scene,submit,obstacles,cam,sun,touch){
 // Facing east, then south, the two right turns lead behind the farm buildings.
 sign(scene,13.3,-1.7,-PI/2)
 sign(scene,13.65,20.55,PI)
 for(const [x,z] of [[13.3,-1.7],[13.65,20.55]])obstacles.push([x,0,z,.32,1,.32])
 let seed=1805
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const grass=tuft(),white=daisy(0xf2b52a,0xfffaf0),yellow=daisy(0xd99a12,0xffcf2e)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 for(let i=0;i<16500;i++){
  const x=rand()*22-1,z=rand()*36-1
  if(z<17.55&&x<11.15||radius(x,z)<1.01)continue
  // Bare mud around the brass button.
  if(hypot(x-button[0],z-button[1])<.62)continue
  const path=Math.min(z<20?Math.abs(x-12.95-.4*sin(z*.56)):99,
   z>17?Math.abs(z-19.51):99,x<11&&z<22?Math.abs(x-9):99)
  if(path<1+rand()*.45)continue
  const h=.12+.34*rand()
  // Carts keep the ground bare in front of the barn gate.
  if(z<19&&Math.abs(x-gates.back)<1.35)continue
  submit('bankGrass',grass,leaf,x,0,z,.42,h,.42,i%3?0x8db04f:0xc2cb69,0,rand()*6)
  if(i%11===0){
   const s=.85+.5*(i%7)/7
   submit(i%4?'daisy':'buttercup',i%4?white:yellow,mat,x,h*.72,z,s,s,s,0xffffff,.3*sin(i),i,.3*cos(i))
  }
 }
 const grow=plants(submit)
 for(const [x,z] of reeds)grow.reeds(x,z,.74)
 for(let i=0;i<190;i++){
  const a=2*PI*(i+.48*rand())/190,edge=shore(a),out=1+.03*(rand()-.35)
  const x=9+6.6*edge*out*cos(a),z=26+3.85*edge*out*sin(a),r=.045+rand()**2.4*.27
  const flank=Math.abs(x-9)>3.15
  // Only pebbles lie on the beach where the boats are launched.
  if(rand()>.4)grow.rock(x,.02,z,!flank&&z<26?Math.min(r,.085):r)
  // Leave the brass button's mud and the launch open.
  if(!flank||hypot(x-button[0],z-button[1])<1)continue
  const kind=rand()
  if(kind<.15)grow.reeds(x,z,.95+.3*rand())
  else if(kind<.24)grow.iris(9+(x-9)*1.02,26+(z-26)*1.03)
  else if(kind<.38)grow.marigold(9+(x-9)*1.025,26+(z-26)*1.04)
 }
 earthBank(scene,shore,button)
 return surface(scene,outline(),cam,sun,touch)
}

const oval=new T.SphereGeometry(1,16,12)
function piece(group,color,x,y,z,w,h,d,geometry=oval){
 const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}))
 part.scale.set(w,h,d);part.position.set(x,y,z);group.add(part)
 return part
}
export function skiff(scene,color){
 const boat=new T.Group()
 scene.add(boat)
 piece(boat,0x703d21,0,0,0,.135,.072,.325)
 piece(boat,0xc28343,0,.035,0,.118,.043,.307)
 piece(boat,0x754321,0,.28,0,.011,.265,.011,new T.CylinderGeometry(1,1,2,8))
 const sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,.5,0,-.204,.119,0,.203,.119,0,0,.25,.082],3))
 sail.setIndex([0,1,3,1,2,3,2,0,3]);sail.computeVertexNormals()
 piece(boat,color,0,0,0,1,1,1,sail)
 piece(boat,0xb73221,.056,.512,0,.13,.05,.005,new T.BoxGeometry())
 return boat
}
