import * as T from 'three'
const {smoothstep}=T.MathUtils

// Work in the same bind coordinates as the two sculpted heads. The oral
// surface follows the curved lip seam, including the corners of the smile.
export function articulation(root,seb){
 const head=root.getObjectByName('head')
 const width=seb?.042:.02784
 const seam=u=>seb?1.512+.008*u*u:1.605+1.16*(-.003-.002*u*u-.00036*Math.cos(3*Math.PI*u))
 const front=seb?.337:.1307
 const throat=seb?.204:.004
 const hinge=seb?1.56:1.64
 const angle=seb?.112:.126
 // The source sculpts merge both lips into the face mesh. Recover the
 // lower lip by its pigment ratio, invariant under per-vertex shading.
 const pigment=new T.Color(seb?0xbb7458:0xc46b5d)
 const targets=[]
 function rig(mesh,kind){
  const g=mesh.geometry,p=g.attributes.position
  const jaw=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const round=kind==='beard'?null:new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const u=Math.min(1,Math.abs(x)/width),dy=y-seam(u)
   if(dy>.031||z<throat)continue
   const mask=smoothstep(z,throat,front-.036)
   const edge=1-smoothstep(u,.27,1)
   const lip=mask*edge*(1-smoothstep(Math.abs(dy),.005,.023))
   // Rotate the lower jaw around the ears. Blend out towards the cheeks
   // and keep the moustache on the upper lip.
   const color=g.attributes.color
   const lowerLip=kind==='face'&&Math.abs(dy)<.013&&
    Math.abs(color.getY(i)/color.getX(i)-pigment.g/pigment.r)<.001
   const lower=kind==='lining'?Number(i%2===0):lowerLip?1:1-smoothstep(dy,-.0016,0)
   const weight=mask*(1-smoothstep(dy,-.042,-.005)*(1-edge))
   const a=angle*weight*lower
   const lift=kind==='beard'?0:.0016*lip*(1-lower)
   jaw.setXYZ(i,0,(y-hinge)*(Math.cos(a)-1)-(z-throat)*Math.sin(a)+lift,
    (y-hinge)*Math.sin(a)+(z-throat)*(Math.cos(a)-1))
   round?.setXYZ(i,-x*.32*lip,0,.0036*lip)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=round?[jaw,round]:[jaw]
  mesh.updateMorphTargets()
  targets.push(mesh)
 }
 // A dark inner surface fills the opening between the moving lips.
 const pos=[],indices=[],colors=[]
 for(let j=0;j<=48;j++){
  const u=j/24-1,x=u*width,y=seam(u)
  const z=front+(seb?.002-.009*u**4:.0016-.011*u*u-.001*u**4)
  const h=.00035*(1-u*u)
  pos.push(x,y-h,z,x,y+h,z)
  colors.push(.068,.018,.014,.018,.004,.003)
  const k=j*2
  if(j)indices.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 const lining=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 head.add(lining)
 rig(lining,'lining')
 rig(head,'face')
 if(seb)rig(root.getObjectByName('hair'),'beard')
 return (open,round=0)=>{
  for(const mesh of targets){
   const weights=mesh.morphTargetInfluences
   weights[0]=open
   if(weights.length>1)weights[1]=round
  }
  lining.visible=open>.025
 }
}
