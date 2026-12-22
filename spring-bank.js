import * as T from 'three'
import {tuft} from './garden.js?canopy'
import {gates} from './barn.js'

const {sin,cos,hypot,PI}=Math
// Keep the launch and landing clear, with deeper coves on the flanks.
function shore(a){
 const side=T.MathUtils.smoothstep(Math.abs(cos(a)),.12,.69)
 return 1+.017*sin(6*a)+side*(.096*sin(3*a+.6)+.052*cos(5*a-.4)+.034*sin(9*a)+.014*cos(17*a))
}
function radius(x,z){
 const u=(x-9)/6.6,v=(z-26)/3.85
 return hypot(u,v)/shore(Math.atan2(v,u))
}
function surface(){
 const g=new T.CircleGeometry(1,256)
 const points=g.attributes.position
 for(let i=1;i<points.count;i++){
  const a=-2*PI*(i-1)/256,r=shore(a)
  points.setXY(i,r*cos(a),-r*sin(a))
 }
 return g
}
// The bow reaches the bank before the centre of the hull.
export const landed=(x,z)=>z>28.9&&radius(x,z+.31)>=1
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
export function bank(scene,submit,obstacles){
 // Facing east, then south, the two right turns lead behind the farm buildings.
 sign(scene,13.3,-1.7,-PI/2)
 sign(scene,13.65,20.55,PI)
 for(const [x,z] of [[13.3,-1.7],[13.65,20.55]])obstacles.push([x,0,z,.32,1,.32])
 let seed=1805
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const sphere=new T.IcosahedronGeometry(1,1),grass=tuft()
 const mat=new T.MeshStandardMaterial({roughness:.89})
 const leaf=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 for(let i=0;i<16500;i++){
  const x=rand()*22-1,z=rand()*36-1
  if(z<17.55&&x<11.15||radius(x,z)<1.01)continue
  // Bare mud around the brass button.
  if(Math.hypot(x-6.15,z-22.02)<.62)continue
  const path=Math.min(z<20?Math.abs(x-12.95-.4*sin(z*.56)):99,
   z>17?Math.abs(z-19.51):99,x<11&&z<22?Math.abs(x-9):99)
  if(path<1+rand()*.45)continue
  const h=.12+.34*rand()
  // Carts keep the ground bare in front of the barn gate.
  if(z<19&&Math.abs(x-gates.back)<1.35)continue
  submit('bankGrass',grass,leaf,x,0,z,.42,h,.42,i%3?0x8db04f:0xc2cb69,0,rand()*6)
  if(i%11===0)submit('daisy',sphere,mat,x,h*.68,z,.042,.026,.042,i%4?0xfffada:0xffbc22)
 }
 function clump(x,z){
  for(let i=0;i<32;i++){
   const a=rand()*6.28,r=.46*rand(),h=.27+rand()*.44
   const u=x+r*cos(a),v=z+r*sin(a)
   submit('rush',sphere,mat,u,h*.48,v,.033,h*.53,.027,i%3?0x728a38:0xa5ad4a,.39*sin(a),0,.38*cos(a))
   if(i%6===0){
    submit('rush',sphere,mat,u,h*.57,v,.012,h*.58,.012,0x596331)
    submit('rush',sphere,mat,u,h*1.13,v,.034,.116,.034,0x66371c)
   }
  }
 }
 for(const p of reeds)clump(...p)
 for(let i=0;i<155;i++){
  const a=2*PI*(i+.48*rand())/155,edge=shore(a)
  const x=9+6.6*edge*cos(a),z=26+3.85*edge*sin(a),r=.048+rand()**2*.28
  if(rand()>.36)submit('rush',sphere,mat,x,.014,z,r,r*.48,r*.76,i%2?0x908369:0xb5a889,0,rand()*6)
  if(rand()<.16&&Math.abs(x-9)>3.15)clump(x,z)
 }
 const water=new T.Mesh(surface(),new T.ShaderMaterial({
  uniforms:{time:{value:0},ice:{value:0}},
  vertexShader:`varying vec2 p;varying float depth;
   void main(){p=position.xy;depth=length(uv*2.-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;varying float depth;
   uniform float time,ice;
   void main(){
    float t=time*(1.-ice);
    float line=p.y*125.+sin(26.*p.x+t)+sin(11.*p.x-1.6*t+p.y*14.);
    float glint=smoothstep(.88,1.,sin(line))*smoothstep(.24,.95,cos(41.*p.x+line*.11+t));
    vec3 c=mix(vec3(.064,.146,.15),vec3(.168,.226,.103),smoothstep(.62,1.,depth));
    c+=.014*sin(line*.35)+.023*sin(11.*p.y+2.*p.x+t)+glint*.17;
    gl_FragColor=vec4(mix(c,c*.38+vec3(.38,.51,.6),ice),1.);
    #include <colorspace_fragment>
   }`
 }))
 water.position.set(9,.037,26);water.rotation.x=-PI/2;water.scale.set(6.6,3.85,1);scene.add(water)
 return water.material.uniforms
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
