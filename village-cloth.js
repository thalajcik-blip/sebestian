// Clothes and skin of everybody who shares the body of tomas.glb: linen shirts
// and woollen trousers with folds, a weave and seams, faces with moist eyes.
// Folds are drawn in the shader from the place on the body at rest, so they
// cost no triangles and move with the cloth. Šebestián has his own linen in
// summer-linen.js.
import * as T from 'three'

const kinds={shirt:0,sleeve:1,forearm:2,trousers:3,vest:4,lap:5}
const pattern=`
uniform vec2 cut;
varying vec3 vRest;
float thread(float u){return sin(u)*(1.-smoothstep(.7,1.9,fwidth(u)));}
float seam(float u){return 1.-smoothstep(.0011,.0032+fwidth(u),abs(u));}
// Height of the cloth in metres, in y the share of a stitched seam.
vec2 cloth(vec3 p){
 float h=0.,line=0.,side=abs(p.x),s=p.x<0.?-1.:1.;
 if(cut.x<.5){
  float a=atan(p.x,p.z);
  // Gathered under the collar, drawn from the armpits, loose above the belt.
  h+=.0016*sin(a*27.+2.*sin(p.y*9.))*smoothstep(1.36,1.43,p.y);
  h+=.0032*sin((p.y*.8-side*1.4)*50.+1.3*sin(a*3.+s))*smoothstep(.05,.15,side)*smoothstep(1.12,1.24,p.y)*(1.-smoothstep(1.36,1.45,p.y));
  h+=.0036*sin(a*13.+1.7*sin(p.y*12.+a*2.))*(1.-smoothstep(1.,1.24,p.y));
  h+=.002*sin(p.y*43.+3.*sin(a*2.+1.))*(1.-smoothstep(1.04,1.18,p.y));
  line=.6*step(.03,p.z)*max(seam(p.x-.019),seam(p.x+.019));
  // The same mesh ends in the bare neck.
  float neck=1.-smoothstep(1.44,1.47,p.y);h*=neck;line*=neck;
 }else if(cut.x<1.5){
  // Gathers run down from the seam and vanish on top of the shoulder.
  float a=atan(p.x-s*.215,p.z),r=length(vec2(p.x-s*.215,p.z));
  h+=.0024*sin(a*11.+s+1.3*sin(p.y*17.))*smoothstep(1.3,1.38,p.y)*smoothstep(.04,.078,r);
  h+=.0034*sin((p.y+.05*sin(a+s))*66.+1.7*sin(a*2.+.7))*(1.-smoothstep(1.17,1.31,p.y));
  h+=.0024*sin(a*5.+p.y*31.+s)*smoothstep(1.2,1.28,p.y)*(1.-smoothstep(1.36,1.43,p.y));
 }else if(cut.x<2.5){
  // A cylinder around its own middle, .32 long. It is gathered at the cuff.
  float a=atan(p.x,p.z);
  h+=.003*sin(p.y*64.+1.9*sin(a+.5))*smoothstep(-.06,.1,p.y);
  h+=.0026*sin(a*12.+1.5*sin(p.y*14.))*(1.-smoothstep(-.12,.03,p.y));
  line=max(seam(p.y+.128),seam(p.y+.146));
 }else if(cut.x<3.5){
  float a=atan(p.x-s*.12,p.z);
  h+=.0042*sin(p.y*46.+1.8*sin(a+.4+s))*exp(-pow((p.y-.52)/.1,2.));
  h+=.0034*sin(a*6.+2.*sin(p.y*7.+s))*smoothstep(.56,.76,p.y);
  h+=.0032*sin(p.y*62.+2.*sin(a*2.+s))*(1.-smoothstep(.22,.36,p.y));
  line=seam((a-s*1.57)*.08)*step(.3,p.y);
 }else if(cut.x<4.5){
  float a=atan(p.x,p.z);
  h+=.0017*sin((p.y*.9-side*1.3)*44.+sin(a*3.))*smoothstep(.09,.17,side);
  h+=.0014*sin(p.y*52.+2.*sin(a*2.))*(1.-smoothstep(.06,.2,p.y));
 }else h+=.003*sin(p.z*38.+3.*sin(p.x*21.)+p.y*17.);
 return vec2(h,line);
}
`
export const bend=`#include <normal_fragment_maps>
 {
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
  vec3 r1=cross(sy,normal),r2=cross(normal,sx);
  float det=dot(sx,r1)*faceDirection,far=1.-smoothstep(6.,17.,length(vViewPosition));
  normal=normalize(abs(det)*normal-far*sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2));
 }`
const carry=shader=>{shader.vertexShader='varying vec3 vRest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')}

// kind says which piece it is, wool makes the yarn soft instead of crisp. more
// adds stains or patches: {key,pars,dye} with GLSL that sees vRest, cut, worn,
// relief and diffuseColor.
export function tailored(material,kind,wool=false,more=null){
 const cut={value:new T.Vector2(kinds[kind],+wool)}
 material.roughness=.95
 material.onBeforeCompile=shader=>{
  shader.uniforms.cut=cut;carry(shader)
  shader.fragmentShader=pattern+(more?.pars??'')+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 fold=cloth(vRest);float relief=fold.x;
 float yarn=thread(vRest.y*2100.+1.2*sin(vRest.x*90.))+thread((vRest.x+vRest.z)*2100.);
 float twill=thread((vRest.x+vRest.z+vRest.y)*1500.);
 float slub=sin(vRest.y*390.+3.*sin(vRest.x*37.))*sin((vRest.x+vRest.z)*171.);
 float worn=cut.x<.5?1.-smoothstep(1.45,1.48,vRest.y):1.;
 diffuseColor.rgb*=(1.+worn*mix(.04*yarn,.1*twill,cut.y)+.024*slub+30.*clamp(fold.x,-.004,.0012))*(1.-.2*fold.y);
${more?.dye??''}`)
   .replace('#include <normal_fragment_maps>',bend)
 }
 material.customProgramCacheKey=()=>'village-cloth'+(more?.key??'')
 return material
}
// Skin with a little life: dry cheeks, a faint shine on the nose and forehead,
// wet eyes that catch the light and blood under the edge of the shadow.
export function complexion(material,more=null){
 material.onBeforeCompile=shader=>{
  carry(shader)
  shader.fragmentShader='varying vec3 vRest;\n'+(more?.pars??'')+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(more?.dye??''))
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 vec3 q=vRest;q.x=abs(q.x);
 float eye=(1.-smoothstep(.0125,.0165,length((q.xy-vec2(.035,1.675))*vec2(.85,1.5))))*step(.07,q.z);
 float shine=exp(-pow(q.x/.016,2.)-pow((q.y-1.645)/.03,2.))+.6*exp(-pow(q.x/.05,2.)-pow((q.y-1.735)/.022,2.));
 roughnessFactor=mix(roughnessFactor*(1.-.28*shine*step(.05,q.z)),.16,eye);`)
   .replace('#include <opaque_fragment>',`
 {
  float light=dot(reflectedLight.directDiffuse,vec3(.33))/max(.02,dot(diffuseColor.rgb,vec3(.33)));
  float edge=smoothstep(.0,.16,light)*(1.-smoothstep(.16,.62,light))*(1.-eye);
  outgoingLight*=1.+edge*vec3(.1,-.015,-.045);
 }
#include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=>'village-skin'+(more?.key??'')
 return material
}
// Lips keep their shape, but lose the red of a painted doll.
export function lips(geometry,amount=.55){
 const {position:p,color:c}=geometry.attributes
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i)),y=p.getY(i),r=c.getX(i),g=c.getY(i),b=c.getZ(i)
  if(p.getZ(i)<.06||x>.042||y<1.58||y>1.63||r<.12||g>r*.55)continue
  // Natural lips are only a deeper, rosier skin.
  c.setXYZ(i,r+(.62-r)*amount,g+(.31-g)*amount,b+(.235-b)*amount)
 }
}
// The loaded model, before anybody is cloned from it.
export function dressed(model){
 const own=(name,make)=>{const m=model.getObjectByName(name);if(m)m.material=make(m.material.clone())}
 own('shirt',m=>tailored(m,'shirt'))
 own('waist',m=>tailored(m,'trousers',true))
 own('head',complexion);lips(model.getObjectByName('head').geometry,.35)
 for(const s of [-1,1]){own('sleeve'+s,m=>tailored(m,'sleeve'));own('leg'+s,m=>tailored(m,'trousers',true))}
}
