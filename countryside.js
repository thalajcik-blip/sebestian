import * as T from 'three'

const {sin,cos,hypot,PI}=Math
const {smoothstep}=T.MathUtils
// Gentle first rise, then two overlapping belts of higher, wooded ridges.
export function elevation(x,z){
 const r=hypot(x,z)
 const hills=sin(.043*x+.023*z)*cos(.049*z-.011*x)
 const fold=sin(.088*z+.035*x)+.46*cos(.126*x-.063*z)
 return -.025+.06*smoothstep(r,17,22)+smoothstep(r,23,71)*(4.1+2.45*hills+1.05*fold)
  +smoothstep(r,52,119)*(10+5.4*sin(.048*x-.03*z)+3.6*cos(.066*z+.013*x))
  +smoothstep(r,124,212)*(18+7*sin(.027*z+.057*x)+4*fold)
}
export const lane=x=>-11.65+smoothstep(-x,17,52)*(6*sin((-x-19)*.089)+.13*(x+20))

// Noise is mipmapped so plough lines and distant foliage soften with distance.
const atmosphere=`
 uniform sampler2D grain;
 uniform float dusk,haze,gold;
 // Evening darkens the unlit land and trees and cools them down.
 vec3 evening(vec3 c){return c*mix(vec3(1.),vec3(.2,.17,.26),dusk)*mix(vec3(1.),vec3(1.24,.95,.66),gold);}
 float n(vec2 p){return texture2D(grain,p/256.).r;}
 vec3 mist(vec3 c,vec3 p){
  float d=distance(p,cameraPosition);
  float veil=1.-exp(-(.0046+.04*haze)*max(0.,d-14.+6.*haze));
  vec3 air=mix(vec3(.56,.46,.32),vec3(.38,.47,.56),smoothstep(20.,155.,d));
  // Morning fog of a film shot hides the distance.
  air=mix(air,vec3(.74,.76,.72),haze);
  return mix(c,air,veil);
 }
`
// Chapter II adds the road north to Tvarožná and ripe, half harvested fields.
// Chapter III ploughs the fields for the autumn sowing.
const land=(summer,autumn)=>`
 varying vec3 world,normalW;
 uniform sampler2D earth,shade;
 float band(float u,float width){
  float aa=fwidth(u);
  return 1.-smoothstep(width,width+aa+.014,abs(u));
 }
 void main(){
  vec2 p=world.xz;
  float r=length(p);
  float fine=n(p*5.7),mottle=n(p*.64),large=n(p*.13);
  vec2 q=mat2(.91,.415,-.415,.91)*p;
  q+=vec2(2.4*sin(q.y*.069),1.6*cos(.068*q.x))+.23*mottle;
  float strip=floor(q.y/13.);
  float cell=q.x/44.+strip*.39;
  float seed=n(vec2(floor(cell),strip)+.5);
  float u=q.y+mod(strip,3.)*.11*q.x;
  vec3 crop=mix(vec3(.127,.151,.039),vec3(.33,.216,.063),seed);
  if(seed<.28)crop=vec3(.135,.076,.035);
  if(seed>.72)crop=vec3(.39,.284,.094);
  ${summer?'crop=mix(crop,vec3(.42,.305,.1),.62*step(.28,seed));':''}
  ${autumn?`// Fresh furrows, the first green of the winter corn and pale stubble.
  crop=seed<.5?vec3(.145,.082,.042):seed<.72?vec3(.17,.19,.06):vec3(.42,.3,.12);
  float tilled=smoothstep(20.,21.2,-p.x)*(1.-smoothstep(42.,43.,-p.x))*smoothstep(-9.4,-8.6,p.y)*(1.-smoothstep(-.9,-.1,p.y));
  crop=mix(crop,vec3(.15,.085,.043),tilled);u=mix(u,p.y,tilled);`:''}
  float rows=sin(u*12.)*(1.-smoothstep(.05,.4,fwidth(u)));
  float verge=max(band(mod(q.y+6.5,13.)-6.5,.28),band((fract(cell+.5)-.5)*44.,.37));
  crop=mix(crop*(${autumn?'.86+.3':'.93+.14'}*rows),vec3(.092,.115,.029),verge);
  vec3 grass=vec3(.142,.147,.036)*(.54+mottle*.65+large*.32);
  ${autumn?'grass*=vec3(1.5,1.12,1.);':''}
  vec3 c=mix(grass,crop,${autumn?'max(tilled,smoothstep(27.,38.,r))':'smoothstep(27.,38.,r)'});
  c=mix(c,vec3(.055,.085,.044),smoothstep(95.,155.,r)*(.6+.4*large));
  float bend=smoothstep(17.,52.,-p.x)*(6.*sin((-p.x-19.)*.089)+.13*(p.x+20.));
  float lane=abs(p.y+11.65-bend+.09*(fine-.5)+.12*(mottle-.5));
  vec3 dirt=texture2D(earth,p/3.8).rgb*vec3(.82,.66,.47);
  float path=band(lane,1.04)*smoothstep(13.,18.,-p.x)*(1.-smoothstep(82.,106.,-p.x));
  ${summer?`float north=p.x-17.2-.35*sin(p.y*.31)-5.*smoothstep(30.,75.,-p.y);
  float onward=smoothstep(20.,27.,-p.y)*(1.-smoothstep(82.,112.,-p.y))*step(0.,p.x);
  lane=mix(lane,abs(north),step(.01,onward));
  path=max(path,band(abs(north),1.04)*onward);`:''}
  float rut=band(lane-.65,.107);
  c=mix(c,dirt*(1.-rut*.33),path*(1.-.44*band(lane,.32)*smoothstep(20.,31.,r)));
  c=mix(dirt,c,smoothstep(18.,23.,r));
  float light=dot(normalize(normalW),normalize(vec3(-25.,26.,-16.)));
  c*= (.48+.87*light)*(.58+.43*fine+.29*mottle+.15*large);
  c*=1.-.52*texture2D(shade,.5+p/192.).a;
  gl_FragColor=vec4(evening(mist(c,world)),1.);
 }`
const sky=clear=>`
 varying vec3 world;
 void main(){
  vec3 d=normalize(world-cameraPosition);
  float h=max(0.,d.y);
  vec3 c=mix(vec3(.84,.72,.52),vec3(.245,.466,.72),smoothstep(.025,.55,h));
  vec2 p=d.xz/(h+.09)*1.75;
  float f=.48*n(p)+.28*n(p*2.35)+.16*n(p*5.1)+.08*n(p*13.);
  c=mix(c,vec3(1.12,1.03,.89),smoothstep(.52,.77,f)*smoothstep(.06,.29,h)*.82);
  float sun=max(0.,dot(d,normalize(vec3(-25.,26.,-16.))));
  c+=vec3(1.,.79,.44)*(.61*pow(sun,9.)+5.*pow(sun,450.));
  // The low sun of a late afternoon gilds the sky above the road.
  vec3 gilt=mix(vec3(.86,.4,.12),vec3(.17,.25,.4),smoothstep(.03,.42,h));
  gilt=mix(gilt,vec3(.95,.46,.24),smoothstep(.48,.72,f)*smoothstep(.05,.22,h)*.8);
  float disc=max(0.,dot(d,normalize(vec3(-.95,.2,-.27))));
  gilt+=vec3(1.,.52,.16)*(.35*pow(disc,10.)+3.5*pow(disc,1400.));
  c=mix(c,gilt,gold);
  // After sunset a warm band stays low above the hills.
  float glow=pow(max(0.,dot(normalize(vec3(d.x,0.,d.z)),vec3(-.84,0.,-.54))),2.);
  vec3 late=mix(mix(vec3(.17,.12,.17),vec3(.72,.3,.12),glow*.8+.1),vec3(.035,.045,.1),smoothstep(0.,.34,h));
  ${clear?`// Orange above the hills, rose and then deep blue with the first stars.
  vec3 rim=mix(vec3(.2,.13,.2),vec3(1.15,.44,.13),glow*.85+.12);
  late=mix(rim,mix(vec3(.12,.1,.19),vec3(.42,.17,.2),glow),smoothstep(.02,.17,h));
  late=mix(late,vec3(.028,.05,.135),smoothstep(.12,.46,h));
  vec3 cell=floor(d*95.),spot=fract(d*95.)-.5;
  float pick=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.5);
  float star=step(.988,pick)*(1.-smoothstep(.06,.3,length(spot)))*(.35+.65*fract(pick*913.));
  late+=star*vec3(.75,.8,1.)*smoothstep(.16,.42,h)*smoothstep(.75,1.,dusk)*(1.-smoothstep(.5,.66,f));`:''}
  late+=.05*smoothstep(.52,.77,f)*smoothstep(.06,.29,h);
  c=mix(c,vec3(.74,.76,.72),haze*(1.-smoothstep(.02,.42,h)));
  gl_FragColor=vec4(mix(c,late,dusk),1.);
 }`
export function countryside(scene,earth,mobile,spring=false){
 const summer=spring==='summer'
 let state=1847
 const rand=()=> (state=state*16807%2147483647)/2147483647
 const grain=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true
 grain.magFilter=T.LinearFilter
 grain.minFilter=T.LinearMipmapLinearFilter
 grain.needsUpdate=true
 // Bake soft contact shadows into a small ground mask, outside the village shadow map.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=mobile?512:1024
 const ctx=canvas.getContext('2d')
 ctx.translate(canvas.width/2,canvas.height/2)
 ctx.scale(canvas.width/192,-canvas.height/192)
 const shade=new T.CanvasTexture(canvas)
 function shadow(x,z,w,d){
  if(Math.abs(x)>89||Math.abs(z)>89)return
  ctx.save()
  ctx.translate(x,z)
  ctx.rotate(.58)
  ctx.scale(w,d)
  const gradient=ctx.createRadialGradient(0,0,0,0,0,1)
  gradient.addColorStop(0,'#000')
  gradient.addColorStop(.63,'#000b')
  gradient.addColorStop(1,'#0000')
  ctx.fillStyle=gradient
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
 }
 // Scenes set the share of dusk through scene.userData.dusk.
 const uniforms={dusk:scene.userData.dusk={value:0},haze:scene.userData.haze={value:0},gold:scene.userData.gold={value:0},grain:{value:grain},earth:{value:earth},shade:{value:shade}}
 const vertexShader=`
 varying vec3 world,normalW;
 void main(){
  world=position;
  normalW=normal;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
 const dome=new T.Mesh(new T.SphereGeometry(290,48,24),new T.ShaderMaterial({
  uniforms,vertexShader,fragmentShader:atmosphere+sky(true),side:T.BackSide,depthWrite:false
 }))
 dome.name='sky'
 dome.renderOrder=10
 scene.add(dome)
 // Concentric rings concentrate vertices near the village and share the seam.
 const segments=mobile?144:240,rings=mobile?80:120
 const vertices=[],indices=[]
 for(let j=0;j<=rings;j++){
  const r=15+244*(j/rings)**1.62
  for(let i=0;i<segments;i++){
   const a=2*PI*i/segments,x=r*cos(a),z=r*sin(a)
   // The playable spring lane and pond share the village floor at y = 0.
   const edge=Math.min(Math.max(Math.abs(x-10)-12,Math.abs(z-16)-19),
    Math.max(Math.abs(x+8)-10,Math.abs(z-26)-9),
    // The fields by the first oak cross.
    summer?Math.max(Math.abs(x-20)-8,Math.abs(z+14)-19):99)
   vertices.push(x,spring?T.MathUtils.lerp(-.06,elevation(x,z),smoothstep(edge,0,5)):elevation(x,z),z)
   const k=j*segments+i,l=j*segments+(i+1)%segments
   if(j)indices.push(k-segments,l-segments,k,k,l-segments,l)
  }
 }
 const terrain=new T.BufferGeometry()
 terrain.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 terrain.setIndex(indices)
 terrain.computeVertexNormals()
 scene.add(new T.Mesh(terrain,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:atmosphere+land(summer,!spring)})))

 const crowns=[],nearby=[],wood=[]
 function tree(x,z,h){
  // The field by the road is ploughed for the sower of chapter III.
  if(!spring&&x>-46&&x<-15&&z>-11&&z<.8)return
  if(spring&&(x>-2&&x<22&&z>0&&z<35||x>-18&&x<0&&z>17&&z<35))return
  if(summer&&(x>9&&x<33&&z<6&&z>-38||x>12&&x<30&&z<=-38&&z>-90))return
  if(x<0&&Math.abs(z-lane(x))<2.8)return
  const y=elevation(x,z)
  const tint=(summer?[0x5c7a3a,0x4b6f2e,0x74853f,0x7d8f42,0x4d672b,0x687f38]:spring?[0x658845,0x538432,0x809747,0x8aac48,0x52722b,0x72923e]:[0xbf7322,0xd2962d,0xa95220,0x8c7a2c,0xc0862a,0xd8ab3c])[Math.floor(rand()*6)]
  const tall=rand()<.13
  const w=h*(tall?.17:.35)
  shadow(x+.34*h,z+.24*h,w+.42*h,w)
  const foliage=hypot(x,z)<59?nearby:crowns
  wood.push([x,y+h*.24,z,h*.022,h*.65,h*.024,0x54402a])
  foliage.push([x,y+h*.66,z,w,h*.36,w*.93,tint])
  for(let j=0;j<5;j++){
   const a=2.4*j
   foliage.push([x+.62*w*cos(a),y+h*(.48+.34*rand()),z+.6*w*sin(a),.58*w,h*(.15+.09*rand()),.6*w,tint])
  }
 }
 // Orchard rows, a sparse avenue along the road and irregular hedgerows.
 for(let i=0;i<4;i++)for(let j=0;j<7;j++)tree(-26-j*5.1+rand(),-23-i*5.4+rand(),3.4+rand()*1.7)
 for(let x=-28;x>-82;x-=9+rand()*8)tree(x,lane(x)+(rand()<.5?-1:1)*3.9,4+rand()*3)
 for(let i=0;i<65;i++){
  const a=rand()*2*PI,r=36+rand()*122
  for(let j=0;j<7;j++)tree(r*cos(a)+j*2.7,r*sin(a)+rand()*5,3+rand()*5)
 }
 for(let row=0;row<8;row++){
  for(let i=0;i<30;i++){
   const x=-25-i*1.03,z=1+row*2.36+.19*i,y=elevation(x,z)
   if(i%4===0)wood.push([x,y+.61,z,.04,1.46,.04,0x825c35])
   shadow(x+.25,z+.22,1,.65)
   nearby.push([x,y+.78,z,.78,.42+rand()*.23,.47,spring?(rand()<.32?0x759442:0x609032):rand()<.32?0xb08731:0x88802c])
  }
 }
 function grove(list,g){
  const material=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 world,paint;
   void main(){
    vec3 local=position;
    #ifdef LEAVES
     local*=1.+.115*sin(13.*position.y+instanceMatrix[3].x)*cos(10.*position.z+instanceMatrix[3].z);
    #endif
    world=(instanceMatrix*vec4(local,1.)).xyz;
    float sun=dot(normal,normalize(vec3(-25.,26.,-16.)));
    paint=instanceColor*(.41+.62*max(0.,sun)+.18*normal.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,fragmentShader:atmosphere+`
   varying vec3 world,paint;
   void main(){
    vec2 uv=world.xy+world.z*vec2(.53,.71);
    float fleck=n(uv*8.6);
    #ifdef LEAVES
     if(fleck<.19)discard;
    #endif
    gl_FragColor=vec4(evening(mist(paint*(.32+.78*fleck+.49*n(uv*2.7)),world)),1.);
   }`})
  if(list===nearby)material.defines.LEAVES=1
  const obj=new T.InstancedMesh(g,material,list.length),m=new T.Matrix4(),color=new T.Color()
  list.forEach(([x,y,z,w,h,d,c],i)=>{
   obj.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z))
   obj.setColorAt(i,color.setHex(c).multiplyScalar(.77+.35*rand()))
  })
  scene.add(obj)
 }
 grove(nearby,new T.IcosahedronGeometry(1,1))
 grove(crowns,new T.IcosahedronGeometry(1,0))
 grove(wood,new T.CylinderGeometry(.76,1,1,5))
}
