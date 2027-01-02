// The neck of Verunka. The shared child turns the head like a ball on a post, and
// that shows on somebody who is seen close by for a whole chapter. Here the head
// sits on the top of a neck that bends and twists with it, and the skin between
// them stretches. The head turns first, the neck follows and the chest comes last.
import * as T from 'three'

const {sin,cos,PI,min,max,abs,exp,atan2,hypot}=Math,{smoothstep,lerp,clamp}=T.MathUtils,V=T.Vector3
// Centimetres of the child: the root of the neck, the joint under the skull and
// the middle of the head.
const root=new V(0,96.5,-.4),joint=new V(0,106.5,.2),middle=new V(0,113,1.9)
const rows=17,sides=44,foot=93.6,top=110.6
// Height, half width, half depth, middle.
const shape=[[93.6,7.2,6,-.2],[96.5,5.7,5.3,.1],[99.5,4.6,4.7,.5],[103,4.2,4.4,.9],[107,4.45,4.7,1.2],[110.6,4.9,5.1,1.5]]
const at=y=>{let i=1;while(i<shape.length-1&&shape[i][0]<y)i++;const a=shape[i-1],b=shape[i],f=smoothstep(y,a[0],b[0]);return [1,2,3].map(k=>lerp(a[k],b[k],f))}
// Looking down she stops before the chin sinks into the shawl, eyes do the rest.
const low=(a,most=.27)=>a>.3?.3+most*(1-exp(-(a-.3)/most)):max(-.45,a)
// Settles without overshooting, `w` says how fast.
const spring=(v=0)=>({v,s:0})
function settle(o,goal,w,dt){const d=o.v-goal,k=o.s+w*d,e=exp(-w*dt);o.v=goal+(d+k*dt)*e;o.s=(o.s-w*k*dt)*e}

export function suppleNeck(bust,neck,head,material,size=1){
 // The first piece of the bodice is the stiff neck of the shared child, four rings.
 const old=bust.children.find(o=>o.isMesh).geometry.attributes.position
 for(let i=0;i<4*49;i++)old.setXYZ(i,0,93,0)
 old.needsUpdate=true
 const rest=[],color=[],index=[],skin=new T.Color(0xe9b08b),shade=new T.Color(0xb0704f),tone=new T.Color()
 for(let j=0;j<rows;j++){
  const f=j/(rows-1),y=lerp(foot,top,f),[w,d,z]=at(y)
  for(let i=0;i<=sides;i++){
   const a=PI*(2*i/sides-1),front=max(0,cos(a))
   // Two tendons run from behind the ears to the hollow between the collarbones.
   const line=lerp(.22,1.75,smoothstep(y,96,109)),cord=exp(-(((abs(a)-line)/.2)**2))*smoothstep(y,95,98)
   const hollow=exp(-((a/.3)**2))*exp(-(((y-97.6)/1.5)**2)),k=.34*cord-.6*hollow
   rest.push((w+k)*sin(a),y,z+(d+k)*cos(a))
   tone.copy(skin).lerp(shade,min(.55,.42*smoothstep(y,102.5,107)*(.35+.65*front)+.3*hollow));color.push(tone.r,tone.g,tone.b)
   const b=j*(sides+1)+i;if(i&&j)index.push(b-sides-2,b-sides-1,b,b-sides-2,b,b-1)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(rest,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals()
 const throat=new T.Mesh(g,material);throat.receiveShadow=true;throat.frustumCulled=false;throat.name='throat';bust.add(throat)

 // The head follows its own matrix from now on, whatever listen() turns.
 neck.rotation.set(0,0,0);head.matrixAutoUpdate=false
 const lips=head.children.find(o=>o.isMesh&&o.position.y<-5),plaits=head.children.filter(o=>o.isGroup)
 const yaw=spring(),pitch=spring(.2),tilt=spring(),follow=spring(),bow=spring(.1),lean=spring(),chest=spring(),voice=spring()
 const to=new V(),p=new V(),q=new V(),up=new V(),scale=head.scale.clone().multiplyScalar(size),none=new T.Quaternion(),neckTurn=new T.Quaternion(),headTurn=new T.Quaternion(),part=new T.Quaternion(),hang=new T.Quaternion(),e=new T.Euler()
 const parts=Array.from({length:rows},()=>new T.Quaternion())
 let first=true,page=0,eyeX=0,eyeY=0
 // Over a book the upper lids come down to the middle of the eyes: the closed
 // lids of the blink, pressed up under the brows.
 const closed=head.children.find(o=>o.isMesh&&!o.visible),heavy=closed.clone(),crease=1.04
 heavy.visible=false;head.add(heavy)
 return {
  // How far the chest turns after the head, for the hips.
  get chest(){return chest.v},
  // Looks at a point in the world. t is the clock, glad from 0 to 1 her laugh,
  // reads from 0 to 1 bends her lower over a page and lowers her lids.
  update(dt,t,point,glad=0,reads=0,tired=0){
   dt=min(dt,.05);bust.updateWorldMatrix(true,false);bust.worldToLocal(to.copy(point)).sub(middle)
   page=lerp(page,reads,1-exp(-6*dt));const lid=max(.56*page,.28*tired,.09*glad)
   heavy.visible=lid>.025&&!closed.visible;heavy.scale.y=lid;heavy.position.y=closed.position.y+crease*(1-heavy.scale.y)
   const talk=lips?clamp((lips.scale.y-.1)/.62,0,1):0;settle(voice,talk,7,dt)
   // Somebody behind her never makes the head whip over to the other side.
   const slow=.6*sin(t*.53)+.4*sin(t*1.17+1),round=atan2(to.x,to.z),aside=clamp(abs(round)>2.4&&abs(yaw.v)>.3?Math.sign(yaw.v)*4:round,-1.25,1.25)
   const wantYaw=aside+.025*slow+.03*voice.v*sin(t*2.3),wantPitch=low(atan2(-to.y,hypot(to.x,to.z)),.27+.2*page)+.018*sin(t*.71+2)+.11*voice.v-.07*glad
   // Turning aside, a head also leans a little, and more when she is curious.
   const wantTilt=-.1*aside+.035*sin(t*.37+.6)+.06*glad*sin(t*.9)+.02*voice.v*sin(t*1.9+1)
   if(first){yaw.v=follow.v=wantYaw;pitch.v=wantPitch;first=false;follow.v*=.42;bow.v=.5*pitch.v}
   // Eyes lead the slower neck and scan a short line when reading.
   const scan=.09*sin(t*3.6)*page
   eyeX=lerp(eyeX,clamp(.85*(aside-yaw.v)+scan,-.39,.39),1-exp(-20*dt))
   eyeY=lerp(eyeY,clamp(.72*(pitch.v-atan2(-to.y,hypot(to.x,to.z)))-.1*page,-.22,.16),1-exp(-18*dt))
   head.userData.expression?.(eyeX,eyeY,glad,tired)
   settle(yaw,wantYaw,4.9,dt);settle(pitch,wantPitch,5.4,dt);settle(tilt,wantTilt,3.4,dt)
   settle(follow,.42*yaw.v,7,dt);settle(bow,.5*pitch.v,7,dt);settle(lean,.55*tilt.v-.07*yaw.v,5,dt)
   settle(chest,clamp(.2*(aside+chest.v),-.2,.2),2.4,dt)
   neckTurn.setFromEuler(e.set(bow.v,follow.v,lean.v,'YXZ'));headTurn.setFromEuler(e.set(pitch.v,yaw.v,tilt.v,'YXZ'))
   // Top of the neck and the middle of the head above it.
   up.copy(joint).sub(root).applyQuaternion(neckTurn).add(root)
   p.copy(middle).sub(joint).applyQuaternion(headTurn).add(up).sub(neck.position)
   head.matrix.compose(p,headTurn,scale);head.matrixWorldNeedsUpdate=true
   // The plaits are heavy: they lie on the shoulders and come after.
   part.copy(none).slerp(headTurn,.5);hang.slerp(part,1-exp(-6*dt));part.copy(headTurn).invert().multiply(hang)
   for(const o of plaits)o.quaternion.copy(part)
   // Skin: fast at the collar, one with the head at the top.
   const a=g.attributes.position
   for(let j=0;j<rows;j++){
    const y=lerp(foot,top,j/(rows-1)),f=(y-root.y)/(joint.y-root.y),own=smoothstep(f,-.15,.95),with2=smoothstep(f,.5,1.3)
    parts[j].copy(none).slerp(neckTurn,own)
    for(let i=0;i<=sides;i++){
     const k=j*(sides+1)+i;p.set(rest[3*k],rest[3*k+1],rest[3*k+2]);q.copy(p).sub(joint).applyQuaternion(headTurn).add(up)
     p.sub(root).applyQuaternion(parts[j]).add(root).lerp(q,with2);a.setXYZ(k,p.x,p.y,p.z)
    }
   }
   a.needsUpdate=true;g.computeVertexNormals()
  }
 }
}
