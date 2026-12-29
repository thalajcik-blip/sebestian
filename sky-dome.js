// The sky above Brno and Borkov: clouds from one small noise picture, a golden
// west, and after sunset the last glow and the first stars.
import * as T from 'three'

const V=T.Vector3
// The uniforms: sunward, the direction of the sun, gold and dusk from 0 to 1.
export function skyDome(scene){
 // Clouds come from one small noise picture.
 let seed=1850;const grain=new T.DataTexture(Uint8Array.from({length:65536},()=>(seed=seed*16807%2147483647)&255),256,256,T.RedFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 const uniforms={grain:{value:grain},sunward:{value:new V(0,1,0)},gold:{value:0},dusk:{value:0}}
 const dome=new T.Mesh(new T.SphereGeometry(150,40,20),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 way;void main(){way=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 way;uniform sampler2D grain;uniform vec3 sunward;uniform float gold,dusk;
  float n(vec2 p){return texture2D(grain,p/256.).r;}
  void main(){
   vec3 d=normalize(way);float h=max(0.,d.y);
   vec3 c=mix(vec3(.8,.76,.64),vec3(.23,.45,.72),smoothstep(.02,.6,h));
   vec2 p=d.xz/(h+.12)*2.;
   float f=.48*n(p)+.28*n(p*2.35)+.16*n(p*5.1)+.08*n(p*13.);
   float cloud=smoothstep(.5,.76,f)*smoothstep(.06,.3,h),near=max(0.,dot(d,sunward));
   c=mix(c,vec3(1.1,1.04,.93),cloud*.8);
   vec3 warm=mix(vec3(1.05,.7,.36),vec3(.27,.42,.62),smoothstep(.02,.62,h));
   c=mix(c,mix(warm,vec3(1.15,.86,.6),cloud*.8),gold*(.45+.55*near));
   c+=vec3(1.,.8,.46)*(.45*pow(near,9.)+4.*pow(near,500.))*(1.-dusk);
   // After sunset the west still glows above the roofs and the first stars come out.
   float west=pow(max(0.,dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sunward.x,0.,sunward.z)))),2.);
   vec3 late=mix(mix(vec3(.13,.12,.2),vec3(.95,.4,.15),west),mix(vec3(.05,.065,.15),vec3(.26,.15,.21),west),smoothstep(.12,.42,h));
   late=mix(late,vec3(.022,.036,.1),smoothstep(.35,.85,h));
   vec3 cell=floor(d*95.),spot=fract(d*95.)-.5;float pick=fract(sin(dot(cell,vec3(12.99,78.23,37.72)))*43758.5);
   late+=step(.988,pick)*(1.-smoothstep(.06,.3,length(spot)))*(.3+.6*fract(pick*913.))*vec3(.75,.8,1.)*smoothstep(.3,.6,h)*(1.-cloud);
   late+=.04*cloud;
   gl_FragColor=vec4(mix(c,late,dusk),1.);
  }`}))
 dome.name='sky';dome.renderOrder=10;scene.add(dome)
 return uniforms
}
