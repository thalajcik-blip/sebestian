// The glass in Verunka's window, in the yard as well as in the room. The rain
// runs down its outer side, behind the wood of the wings: beads that sit and
// slowly grow, and heavy drops that stick, slip and leave a wet trace. A drop
// shows the world upside down, the sky below and the ground above. In winter
// ferns of ice cover it and her breath melts a hole into them.
import * as T from 'three'

const {sin,cos,ceil,max,PI}=Math
let ferns=null
// One picture of ice for every pane, drawn when it is first needed.
function ice(rand){
 if(ferns)return ferns
 const w=1536,h=1536,canvas=document.createElement('canvas'),c=canvas.getContext('2d');canvas.width=w;canvas.height=h
 c.fillStyle='#8d9dbd';c.fillRect(0,0,w,h);c.lineCap='round'
 for(let i=0;i<1300;i++){c.fillStyle=i%3?'#eef4ff':'#6f7fa6';c.globalAlpha=.03+.05*rand();c.beginPath();c.arc(w*rand(),h*rand(),6+80*rand()**2,0,7);c.fill()}
 c.strokeStyle='#f4f8ff'
 const fern=(x,y,a,l,wide,deep)=>{
  const n=ceil(l/7),bend=(rand()-.5)*.05;let px=x,py=y
  for(let i=0;i<n;i++){
   const f=1-i/n;a+=bend;const qx=px+7*cos(a),qy=py+7*sin(a);c.globalAlpha=.2+.38*f;c.lineWidth=max(.5,wide*f);c.beginPath();c.moveTo(px,py);c.lineTo(qx,qy);c.stroke();px=qx;py=qy
   if(deep&&i>1)for(const s of [-1,1])fern(px,py,a+s*(.85+.12*rand()),l*(deep>1?.3:.22)*f*(.7+.5*rand()),wide*.55,deep-1)
  }
 }
 for(let i=0;i<34;i++){const e=i%4,u=rand();fern(e<2?w*u:e===2?0:w,e===0?h:e===1?0:h*u,(e===0?-PI/2:e===1?PI/2:e===2?0:PI)+(rand()-.5)*1.1,300+420*rand(),3.4,2)}
 ferns=new T.CanvasTexture(canvas);ferns.colorSpace=T.SRGBColorSpace;ferns.anisotropy=4;return ferns
}
// w and h in metres, seen from the inside with +z behind the glass.
export function glazing(w,h,rand){
 const uniforms={wipe:{value:null},wiping:{value:0},size:{value:new T.Vector2(w,h)},time:{value:0},rain:{value:0},frost:{value:0},hole:{value:0},edge:{value:1},spot:{value:new T.Vector2(.5,.5)},bright:{value:new T.Color(1,1,1)},dark:{value:new T.Color(.2,.22,.22)},shine:{value:.05},ferns:{value:ice(rand)}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 vUv;varying vec3 vEye;void main(){vUv=vec2(1.-uv.x,uv.y);vec4 p=modelViewMatrix*vec4(position,1.);vEye=p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 vUv;varying vec3 vEye;uniform vec2 size,spot;uniform float time,rain,frost,hole,edge,shine;uniform vec3 bright,dark;uniform sampler2D ferns,wipe;uniform float wiping;
  float r1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4373.7);}
  vec3 r3(vec2 p){return vec3(r1(p),r1(p+17.3),r1(p+51.9));}
  // xy leans the light inside a drop, z says how much of it is there.
  vec3 bead(vec2 d,float r){float q=length(d)/r,m=1.-smoothstep(.82,1.,q);return vec3(d/r,m);}
  vec3 still(vec2 p,float n,float share,float small){
   vec2 g=p*n;g.x+=r1(vec2(floor(g.y),n));vec2 c=floor(g);vec3 k=r3(c+n);if(k.z>share)return vec3(0.);
   // Every bead grows, falls away and comes again somewhere in its cell.
   float life=time*(.012+.03*k.x)+k.y,age=fract(life);k.xy=r3(c+floor(life)*7.+n).xy;
   float r=small*(.3+.7*k.x*k.x)*smoothstep(0.,.3,age)*(1.-smoothstep(.96,1.,age));
   vec2 d=fract(g)-.5-(k.xy-.5)*(1.-2.*small);d.y*=.88;d.x+=.12*r*sin(d.y/r*3.+k.x*9.);return r<.01?vec3(0.):bead(d,r);
  }
  vec3 sliding(vec2 p,float n,float share){
   float c=floor(p.x*n),k=r1(vec2(c,n)),turn=time*(.035+.05*k)+r1(vec2(c,n+3.)),lap=floor(turn);vec3 o=r3(vec2(c+lap*13.,n));if(o.z>share)return vec3(0.);
   // It waits, gathers water and slips a little further.
   float f=fract(turn),steps=3.+floor(4.*o.x),q=f*steps,go=(floor(q)+smoothstep(.55,1.,fract(q)))/steps,head=1.08-1.2*go;
   float x=(c+.5+.32*(o.y-.5))/n+.006*sin(p.y*21.+o.x*40.)+.003*sin(p.y*57.+o.y*9.),r=.0078*(.75+.5*o.x);
   vec2 d=vec2(p.x-x,p.y-head);vec3 m=bead(vec2(d.x*(1.+.45*smoothstep(0.,r,d.y)),d.y*(d.y>0.?.62:.95)),r);
   if(m.z>0.)return m;
   // The trace breaks up into beads the longer it is.
   float up=p.y-head,row=floor(p.y*120.),w=r1(vec2(row,c+lap)),t=bead(vec2(d.x-.002*(w-.5),(fract(p.y*120.)-.5)/120.),.0034*w*(1.-smoothstep(.05,.42,up))).z*step(.3,w);
   float film=(1.-smoothstep(.0022,.0042,abs(d.x)))*(1.-smoothstep(.0,.16,up))*.38;
   return up>0.?vec3(d.x/.004,0.,max(t*.8,film)):vec3(0.);
  }
  void main(){
   vec2 p=vUv*size;vec4 c=vec4(0.);
   if(rain>0.){
    vec3 a=still(p,52.,.55*rain,.25),b=still(p+.37,118.,.8*rain,.24),s=sliding(p,11.,.62*rain),t=sliding(p+vec2(.043,.31),7.,.42*rain);
    vec3 m=s.z>0.05?s:t.z>.05?t:a.z>0.?a:vec3(b.xy,b.z*.7);
    if(m.z>0.){
     // Clear in the middle, dark along the top and bright along the bottom.
     float low=smoothstep(.0,.95,-m.y),top=smoothstep(-.1,.95,m.y),glint=1.-smoothstep(.06,.24,length(m.xy-vec2(-.28,.4)));
     vec3 body=mix(mix(bright*.62,dark*.6,top),bright*.95,max(low*.8,glint));
     c=vec4(body,m.z*(.13+.42*low+.5*top*(1.-glint)+.5*glint));
    }
   }
   // The room leaves a faint slanting shine on the glass that moves with the eye.
   float slant=fract((vUv.x+vUv.y*.6)*.9+vEye.x*.35),lit=smoothstep(.3,.42,slant)*(1.-smoothstep(.46,.62,slant));
   c=vec4(mix(bright,c.rgb,c.a),max(c.a,shine*lit));
   if(frost>0.){
    vec4 f=texture2D(ferns,vUv);vec2 q=vUv-.5;float rim=smoothstep(.12,.62,length(q*vec2(1.,.95)));
    float open=1.-smoothstep(.62,1.,length((vUv-spot)*size)/max(.0001,hole)),k=frost*mix(1.,rim*(.16+.84*smoothstep(.29,.81,f.b)),edge)*(1.-open*step(.0001,hole));
    if(wiping>0.)k*=1.-texture2D(wipe,vUv).a;
    c=mix(c,vec4(f.rgb*bright,1.),clamp(k,0.,1.));
   }
   float mist=smoothstep(.39,.5,max(abs(vUv.x-.5),abs(vUv.y-.5)));
   c.a+=mist*.12*(1.-c.a)*max(rain,frost);
   float glimmer=max(0.,1.-length((vUv-vec2(.31+.025*vEye.x,.42))*vec2(16.,8.)));
   c.rgb+=vec3(.48,.23,.05)*glimmer*glimmer*(1.-min(bright.r,1.));
   gl_FragColor=c;
  }`})
 const pane=new T.Mesh(new T.PlaneGeometry(w,h).rotateY(PI),material);pane.renderOrder=3
 return Object.assign(pane,{uniforms})
}
