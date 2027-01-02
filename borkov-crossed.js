// The kerchief Rézka and Baruša wear over their shoulders, crossed on the breast
// and tucked into the belt, with its point on the back. It is laid over whatever
// they have on: seen from the middle of the chest, every point of it lies a
// little outside the farthest cloth in that direction, so nothing comes through.
import * as T from 'three'

const {abs,sin,cos,PI,min,max}=Math,{smoothstep,lerp}=T.MathUtils,V=T.Vector3
// The inner and the outer edge of one half, from the nape over the shoulder to
// the belt on the other side. They only give directions, the body the distance.
const inner=[[0,.545,-.1],[.055,.545,-.08],[.098,.54,-.02],[.098,.52,.05],[.07,.42,.13],[.02,.29,.17],[-.05,.17,.17]]
const outer=[[0,.1,-.16],[.1,.25,-.16],[.166,.43,-.09],[.172,.465,.03],[.15,.31,.13],[.1,.17,.17],[.02,.07,.17]]
const heart=new V(0,.28,0)

export function crossed(root,wool,trim,flower){
 const body=root.getObjectByName('shirt').parent,into=new T.Matrix4(),p=new V(),q=new V()
 root.updateWorldMatrix(true,true);const back=body.matrixWorld.clone().invert()
 // How far the clothes reach, by direction: longitude and latitude in cells.
 const n=72,m=36,far=new Float32Array(n*m),cell=(d)=>[((Math.atan2(d.x,d.z)/(2*PI)+1)%1)*n,(Math.asin(max(-1,min(1,d.y)))/PI+.5)*m]
 for(const name of ['shirt','vest','collar','neckerchief','jacket','sleeve-1','sleeve1']){
  const o=body.getObjectByName(name);if(!o?.visible)continue
  into.multiplyMatrices(back,o.matrixWorld);const at=o.geometry.attributes.position,arm=name.startsWith('sleeve')
  for(let i=0;i<at.count;i++){
   p.fromBufferAttribute(at,i).applyMatrix4(into)
   // Only the top of the sleeve, the arm itself moves.
   if(arm&&(p.y<.34||abs(p.x)>.235))continue
   q.copy(p).sub(heart);const r=q.length(),[a,b]=cell(q.divideScalar(r)),j=min(m-1,b|0),i2=(a|0)%n
   far[j*n+i2]=max(far[j*n+i2],r)
  }
 }
 // Empty cells take the nearest full ones, then all of them lose their steps.
 const grow=(from,f)=>{const to=new Float32Array(from.length);for(let j=0;j<m;j++)for(let i=0;i<n;i++){let s=0,w=0,top=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const k=from[min(m-1,max(0,j+b))*n+(i+a+n)%n];if(k){s+=k;w++;top=max(top,k)}}to[j*n+i]=f(from[j*n+i],w?s/w:0,top)}return to}
 let hull=far;for(let i=0;i<4;i++)hull=grow(hull,(own,mean)=>own||mean)
 hull=grow(hull,(own,mean,top)=>lerp(own,top,.8));hull=grow(hull,(own,mean)=>mean);hull=grow(hull,(own,mean)=>mean)
 const reach=d=>{const [a,b]=cell(d),x=a-.5,y=min(m-1.001,max(0,b-.5)),i=Math.floor(x),j=y|0,u=x-i,v=y-j,k=(i,j)=>hull[min(m-1,j)*n+(i+n)%n];return lerp(lerp(k(i,j),k(i+1,j),u),lerp(k(i,j+1),k(i+1,j+1),u),v)}
 const edges=[inner,outer].map(list=>new T.CatmullRomCurve3(list.map(v=>new V(...v)))),main=new T.Color(wool),hem=new T.Color(trim),c=new T.Color(),a=new V(),b=new V()
 const group=new T.Group();group.name='crossed'
 // Small printed flowers. The colours of the vertices only shade them and dye the hem.
 const print=document.createElement('canvas');print.width=print.height=128
 {const x=print.getContext('2d');x.fillStyle='#'+main.getHexString();x.fillRect(0,0,128,128);x.fillStyle='#'+new T.Color(flower).getHexString();for(const [u,v] of [[32,32],[96,96]]){for(let i=0;i<5;i++){x.beginPath();x.arc(u+8.5*cos(i*1.2566),v+8.5*sin(i*1.2566),5,0,7);x.fill()}x.fillStyle='#'+hem.getHexString();x.beginPath();x.arc(u,v,4,0,7);x.fill();x.fillStyle='#'+new T.Color(flower).getHexString()}}
 const map=new T.CanvasTexture(print);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.95,side:T.DoubleSide})
 for(const s of [-1,1]){
  const across=26,along=84,g=new T.PlaneGeometry(1,1,across,along),at=g.attributes.position,uv=g.attributes.uv,tone=new Float32Array(at.count*3)
  let gone=0;const last=new V()
  for(let j=0;j<=along;j++)for(let i=0;i<=across;i++){
   const t=j/along,w=i/across,k=j*(across+1)+i
   edges[0].getPoint(t,a);edges[1].getPoint(t,b);p.lerpVectors(a,b,w);q.copy(p).sub(heart).normalize()
   if(!i){const mid=a.clone().add(b).multiplyScalar(.5);if(j)gone+=mid.distanceTo(last);last.copy(mid)}
   // Folds run along the cloth and gather where it is tucked in.
   const fold=(.0035+.004*t)*sin(w*(19+9*t)+2*sin(t*5))*smoothstep(w,0,.12)*(1-smoothstep(w,.9,1))
   const r=reach(q)+.009+fold+(s>0?.007*smoothstep(t,.55,.8):0)-.004*smoothstep(w,.93,1)
   p.copy(heart).addScaledVector(q,r);at.setXYZ(k,s*p.x,p.y,p.z)
   uv.setXY(k,w*a.distanceTo(b)/.085,gone/.085)
   c.setScalar(.92+.12*sin(w*(19+9*t)+2*sin(t*5)))
   if(w>.9||w<.05)c.setRGB(hem.r/main.r,hem.g/main.g,hem.b/main.b).multiplyScalar(.9);else if(w>.82&&w<.87)c.multiplyScalar(.72)
   c.toArray(tone,k*3)
  }
  g.setAttribute('color',new T.BufferAttribute(tone,3));g.computeVertexNormals()
  const o=new T.Mesh(g,material);o.castShadow=o.receiveShadow=true;group.add(o)
 }
 body.add(group);return group
}
