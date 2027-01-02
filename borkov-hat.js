// What Líza did to the hat of Šebestián: a bite out of its brim, drawn in the
// shader of the felt, and the piece that hangs from her mouth afterwards.
import * as T from 'three'

const {sin,cos,PI}=Math,V=T.Vector3
// The middle of the hat in its own geometry. Its crown points to +x, the brim
// lies in the plane of y and z and reaches about 20 cm, the crown 13 cm, which
// the teeth must not touch. The bite is where Líza stands in borkov-joy.js.
const middle=new V(-.28,.545,.153),reach=.2

export function eatenHat(player,scene){
 const hat=player.root.getObjectByName('hat'),brim=hat.parent,bite=new T.Vector3(.277,-.961,0),own=hat.material,felt=own.clone(),before=own.onBeforeCompile,key=own.customProgramCacheKey?.()??''
 felt.side=T.DoubleSide
 felt.onBeforeCompile=(s,r)=>{
  before?.call(own,s,r);s.uniforms.bite={value:bite}
  s.vertexShader='varying vec2 vBrim;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n vBrim=position.yz-vec2(${middle.y},${middle.z});`)
  // Three round teeth marks side by side, their torn edge is lighter.
  s.fragmentShader=`varying vec2 vBrim;uniform vec3 bite;
   float gnaw(float turn,float r){float c=cos(turn),n=sin(turn);vec2 d=vec2(c*bite.x-n*bite.y,n*bite.x+c*bite.y)*${reach};return length(vBrim-d)-r;}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(bite.z>.5){
    float torn=min(gnaw(0.,.062),min(gnaw(.34,.05),gnaw(-.36,.054)));
    if(torn<0.)discard;
    diffuseColor.rgb=mix(vec3(.34,.27,.2),diffuseColor.rgb,smoothstep(.002,.009,torn));
   }`)
 }
 felt.customProgramCacheKey=()=>key+'bitten'
 hat.material=felt
 // The piece hangs by its upper edge, ragged below.
 const patch=new T.PlaneGeometry(.13,.12,14,12).translate(0,-.06,0),p=patch.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),f=-y/.12
  p.setXYZ(i,x*(1-.45*f*f)+.006*sin(9*f),y*(1-.2*Math.abs(sin(x*50))),.022*sin(x*30+1)*f+.018*f*f)
 }
 patch.computeVertexNormals()
 const piece=new T.Mesh(patch,new T.MeshStandardMaterial({color:0x2c2521,roughness:.95,side:T.DoubleSide}));piece.castShadow=true;piece.visible=false;scene.add(piece)
 const w=new V(),x=new V(),y=new V(),z=new V(),side=new V(),m=new T.Matrix4()
 return {
  piece,
  // On the trodden ground of the yard it lies a little higher than on a floor.
  // Call it after his pose.
  rest(up){if(brim.parent===player.root)brim.position.y+=up},
  get bitten(){return bite.z>.5},set bitten(on){bite.z=+on},
  // Holds it in his hands instead of the ground: the middle of the brim, where
  // the crown points and on which side the bite is, all in his own space. Call
  // it after his pose. The two points are the edges for the right and left hand.
  lift(at,crown,gap,edges){
   if(brim.parent!==player.root)return
   x.copy(crown).normalize();z.copy(gap).addScaledVector(x,-gap.dot(x)).normalize()
   // The bite looks along `gap`: y and z of the brim are turned to it.
   y.crossVectors(z,x)
   side.copy(z).multiplyScalar(bite.x).addScaledVector(y,bite.y)
   brim.quaternion.setFromRotationMatrix(m.makeBasis(x,side,w.crossVectors(x,side)));brim.position.copy(at)
   edges?.forEach((e,i)=>e.copy(y).multiplyScalar(i?.185:-.185).add(at))
  }
 }
}
