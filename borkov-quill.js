// The inkwell and the goose quill on the sill beside Verunka's bed. The quill
// stands in the ink until a hand takes it.
import * as T from 'three'
import {masonry} from './brno-masonry.js'

const {sin,cos,PI,abs}=Math,{lerp,smoothstep}=T.MathUtils,V=T.Vector3
export const length=.21
// The feather grows from its tip along +y.
function feather(){
 const rows=44,p=[],c=[],index=[],shade=new T.Color(),quill=new T.Color(0xcdb98c),white=new T.Color(0xc9c4b6),grey=new T.Color(0x8d897f)
 const spine=t=>[.016*t*t,t*length,0]
 for(let i=0;i<=rows;i++){
  const t=i/rows,[x,y]=spine(t),v=smoothstep(t,.3,.42)*(1-.82*smoothstep(t,.84,1)),split=1-.32*Math.max(0,sin(i*2.7))**9
  // The outer side of the vane is narrow, the inner one broad and torn.
  for(const w of [-.0085*v*split,-.0009,.0009,.0165*v*(1-.35*Math.max(0,sin(i*1.9+1))**11)]){
   p.push(x+w,y+.35*abs(w),.0035*sin(w*120)+(abs(w)<.001?.0012:0));shade.copy(abs(w)<.001?quill:white).lerp(grey,abs(w)<.001?0:.55*(i%3===0)+.25*t).toArray(c,c.length)
  }
  if(i)for(let j=0;j<3;j++){const a=4*(i-1)+j,b=4*i+j;index.push(a,a+1,b,a+1,b+1,b)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index);g.computeVertexNormals()
 const root=new T.Group(),vane=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}))
 const shaft=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([0,.25,.5,.75,.98].map(t=>new V(...spine(t)))),20,.0021,6),new T.MeshStandardMaterial({color:0xcdb98c,roughness:.5}))
 const nib=new T.Mesh(new T.ConeGeometry(.0022,.02,6).rotateX(PI).translate(0,.004,0),new T.MeshStandardMaterial({color:0x4a1614,roughness:.35}))
 root.add(vane,shaft,nib);return root
}
// place: the middle of the bottom of the inkwell in the group.
export function writing(parent,place){
 const k=masonry(),well=new T.Group();well.position.set(...place);parent.add(well)
 k.turned('stone',0x6d4a30,0,0,0,[[0,0],[.03,0],[.034,.006],[.034,.026],[.028,.036],[.015,.04],[.014,.05],[.018,.054],[.0165,.056],[.0115,.05],[.0115,.041],[0,.041]],28)
 k.ball('stone',0x4a1614,.0,.0415,0,.0112,.0012,.0112,12);k.build(well,false)
 const quill=feather(),up=new V(0,1,0),tip=new V(),dir=new V(),q=new T.Quaternion(),turn=new T.Quaternion();parent.add(quill)
 const api={
  well,quill,
  // Back in the ink, leaning on the neck.
  home(){quill.position.set(place[0],place[1]+.026,place[2]);quill.quaternion.setFromUnitVectors(up,dir.set(-.5,1,-.38).normalize())},
  // Where the nib stands in the ink, in the group.
  get nib(){return tip.set(place[0],place[1]+.026,place[2])},
  // The nib at a point of the group, the feather along a direction.
  hold(point,along,roll=0){quill.position.copy(point);quill.quaternion.setFromUnitVectors(up,dir.copy(along).normalize()).multiply(turn.setFromAxisAngle(up,roll))}
 }
 api.home();return api
}
