// The fire in the oven of the parlour: one sheet in the mouth of the oven whose
// shader looks into a brick chamber behind it. The logs, the bed of embers and the
// flames lie at their own depth, so they shift against each other as the eye moves.
// Metres everywhere, the origin is the middle of the lower edge of the mouth.
import * as T from 'three'
import {onQuality,quality} from './settings.js'

export function ovenFire(parent,[x,y,z],turn,w,h){
 const uniforms={time:{value:0},flames:{value:0},heat:{value:0},day:{value:new T.Color()},size:{value:new T.Vector2(w,h)}}
 const material=new T.ShaderMaterial({uniforms,defines:{SHEETS:4,SPARKS:7},
  vertexShader:`varying vec3 p,eye;
  void main(){p=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 p,eye;uniform float time,flames,heat;uniform vec3 day;uniform vec2 size;
  const float deep=.46;
  float r1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(r1(i),r1(i+vec2(1.,0.)),f.x),mix(r1(i+vec2(0.,1.)),r1(i+1.),f.x),f.y);}
  float rough(vec2 q){return .6*noise(q)+.28*noise(q*2.1+7.)+.12*noise(q*4.3+3.);}
  // Cells of the cinders: the distance to the nearest middle and to the seam.
  vec3 cells(vec2 q){
   vec2 i=floor(q),f=fract(q);float a=9.,b=9.,id=0.;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(r1(i+g),r1(i+g+17.));float d=length(g+.15+.7*o-f);if(d<a){b=a;a=d;id=r1(i+g+5.);}else b=min(b,d);}
   return vec3(a,b-a,id);
  }
  // A lying log from a to b. Returns the way along the ray, or -1.
  float log_(vec3 o,vec3 d,vec3 a,vec3 b,float r,out vec3 n,out vec2 skin){
   vec3 ba=b-a,oa=o-a;float bb=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),A=bb-bd*bd,B=bb*dot(oa,d)-bo*bd,C=bb*dot(oa,oa)-bo*bo-r*r*bb,D=B*B-A*C;
   n=vec3(0.);skin=vec2(0.);if(D<0.)return -1.;
   float t=(-B-sqrt(D))/A,s=(bo+t*bd)/bb;
   if(s<0.||s>1.){
    // The sawn end that looks at us.
    float e=s<0.?0.:1.;t=(e*bb-bo)/bd;vec3 c=oa+d*t-ba*e;if(t<0.||dot(c,c)>r*r)return -1.;
    n=normalize(ba)*(e*2.-1.);skin=vec2(length(c)/r,9.);return t;
   }
   vec3 c=oa+d*t-ba*s;n=c/r;skin=vec2(s*sqrt(bb),acos(clamp(n.y,-1.,1.))*(n.x+n.z<0.?-1.:1.));return t;
  }
  vec3 fire(float f){return f<.5?mix(vec3(.55,.035,.004),vec3(1.75,.36,.025),f*2.):mix(vec3(1.75,.36,.025),vec3(2.2,1.15,.22),f*2.-1.);}
  void main(){
   vec3 d=normalize(p-eye),o=vec3(p.xy,0.);vec2 slope=d.xy/max(-d.z,.05);
   float flick=.82+.12*sin(time*7.3+sin(time*3.1))+.1*sin(time*12.7)*sin(time*4.9),burn=flames*flick;
   // ---- The chamber: floor, back, sides and a low vault.
   float side=size.x*.5+.05,top=size.y+.02;
   float tf=d.y<0.?-o.y/d.y:9.,tb=deep/max(-d.z,.001),hand=d.x<0.?-1.:1.,ts=(hand*side-o.x)/(hand*max(abs(d.x),.0001)),tt=d.y>0.?(top-o.y)/d.y:9.;
   float t=min(min(tf,tb),min(ts,tt));vec3 q=o+d*t;vec2 wall=t==tb?q.xy:t==ts?q.zy:q.xz;
   vec2 b=wall*vec2(7.5,15.);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);
   float joint=max(smoothstep(.42,.49,e.x),smoothstep(.36,.47,e.y)),soot=rough(wall*13.);
   vec3 stone=mix(mix(vec3(.15,.082,.058),vec3(.085,.052,.042),r1(floor(b))),vec3(.07,.06,.053),joint*.8)*(.25+.95*soot)*mix(1.,.3,smoothstep(.1,.34,q.y));
   // The flames and the embers light the bricks from the middle of the chamber.
   vec3 from=q-vec3(.0,.1,-.24);float near_=1./(1.+26.*dot(from,from));
   vec3 warmth=vec3(1.5,.62,.2)*burn*near_*1.5+vec3(1.,.24,.06)*heat*heat*exp(-q.y*11.)*.7;
   vec3 c=stone*(warmth*3.2+day*exp(q.z*7.)*.55);
   float far_=t;
   // ---- A heap of embers under a skin of ash.
   if(d.y<0.){
    float lie=.004;
    float g=max((lie-o.y)/d.y,0.);vec3 a=o+d*g;
    if(g<=t&&abs(a.x)<side&&a.z>-deep){
     vec3 k=cells(a.xz*vec2(34.,30.)),m=cells(a.xz*61.+4.);float slow=noise(a.xz*13.+vec2(time*.16,-time*.11)),beat=.5+.5*sin(time*(.7+k.z)+k.z*40.);
     float middle=1.-smoothstep(.05,.27,length((a.xz-vec2(0.,-.2))*vec2(.95,1.15)));
     float glow_=heat*middle*(.3+.95*slow)*(.72+.28*beat),seam=1.-smoothstep(.0,.2,k.y);
     vec3 ash=mix(vec3(.2,.17,.15),vec3(.055,.045,.04),smoothstep(.2,.8,m.x+.35*k.z))*(1.-.45*seam);
     c=ash*(warmth*.62+day*exp(a.z*7.)*.8);
     c+=fire(clamp(glow_*(.55+.5*k.z)-.12*k.x,0.,1.))*glow_*(.12+.5*seam+.75*smoothstep(.45,.95,k.z)*(1.-smoothstep(.1,.6,k.x)));
     far_=g;
    }
   }
   // ---- Three split logs, charred, with cracks that glow.
   vec3 n,best=vec3(0.);vec2 s,skin=vec2(0.);float hit=far_,which=0.;
   float l=log_(o,d,vec3(-.17,.036,-.13),vec3(.13,.042,-.2),.026,n,s);if(l>0.&&l<hit){hit=l;best=n;skin=s;which=1.;}
   l=log_(o,d,vec3(-.1,.04,-.31),vec3(.18,.036,-.23),.029,n,s);if(l>0.&&l<hit){hit=l;best=n;skin=s;which=2.;}
   l=log_(o,d,vec3(-.055,.088,-.14),vec3(.045,.1,-.33),.024,n,s);if(l>0.&&l<hit){hit=l;best=n;skin=s;which=3.;}
   if(which>0.){
    vec3 a=o+d*hit;bool sawn=skin.y>8.;
    vec3 k=sawn?vec3(.5):cells(vec2(skin.x*44.+which*9.,skin.y*3.2));
    float bark=sawn?.6+.4*sin(skin.x*22.):.5+.5*noise(vec2(skin.x*28.,skin.y*9.+which*5.)),under=.5-.5*best.y;
    vec3 wood=mix(vec3(.13,.075,.045),vec3(.035,.028,.026),sawn?.35:.75)*(.5+bark);
    // White ash settles on top of what has burnt.
    wood=mix(wood,vec3(.27,.245,.225),.55*smoothstep(.45,.95,best.y)*smoothstep(.45,.75,noise(skin*vec2(60.,7.)+which)));
    float crack=sawn?0.:(1.-smoothstep(.02,.2,k.y))*smoothstep(.42,.8,noise(vec2(skin.x*17.+which*3.,skin.y*1.4)+time*.07));
    vec3 to=normalize(vec3(0.,.17,-.22)-a);
    c=wood*(vec3(2.6,.95,.24)*burn*(.35+.65*max(0.,dot(best,to)))+vec3(1.7,.3,.05)*heat*under*under*1.6+day*exp(a.z*7.)*(.35+.45*max(0.,best.z+.4*best.y)));
    c+=fire(.3+.35*crack)*crack*heat*heat*(.3+.7*under);
    far_=hit;
   }
   // ---- Tongues of flame, the far ones first.
   if(flames>.01){
    for(int i=0;i<SHEETS;i++){
     float f=float(i),dz=mix(.33,.1,f/float(SHEETS-1)),go=dz/max(-d.z,.05);if(go>far_+.03)continue;
     vec2 a=o.xy+slope*dz;float up=a.y-.045-.02*step(1.,f)*step(f,2.);
     if(abs(a.x)>side||up<-.03)continue;
     float seed=f*13.7,speed=1.15+.13*f;
     // The hotter air bends every tongue more the higher it is.
     float v=max(up,0.),bend=(noise(vec2(a.x*7.+seed,v*9.-time*speed*1.5))-.5)*.75*v+(noise(vec2(seed,time*.7-v*3.))-.5)*.35*v;
     float u=a.x+bend,spread=1.-smoothstep(.07,.185,abs(u-.05*sin(seed)));
     float tongue=noise(vec2(u*21.+seed,time*.55+seed)),hi=(.05+.25*tongue*tongue+.07*noise(vec2(u*9.-seed,time*1.3)))*spread*(.3+.7*flames)*(.92+.16*flick);
     float rise=v/max(hi,.004),lick=rough(vec2(u*30.+seed,v*15.-time*speed*2.4));
     float body=1.-rise-.42*lick*smoothstep(.1,.9,rise)+.1;
     float a_=smoothstep(.0,.2,body)*smoothstep(-.03,.012,up)*smoothstep(.0,.25,spread)*smoothstep(0.,.18,flames);
     vec3 hue=fire(clamp(body*1.2-.1+.3*(lick-.5)-.22*smoothstep(.55,1.,1.-spread),0.,1.));
     // The gas right above the wood burns blue and clear.
     float root=1.-smoothstep(.0,.028,v);hue=mix(hue,vec3(.3,.2,.6),.45*root);
     a_*=mix(.74,.16,root)*mix(.72,1.,f/float(SHEETS-1));
     c=mix(c,hue,a_);
    }
    // ---- Sparks that fly up and go out.
    for(int i=0;i<SPARKS;i++){
     float f=float(i),turn=time*(.42+.13*r1(vec2(f,1.)))+r1(vec2(f,2.))*9.,lap=floor(turn),k=fract(turn),r=r1(vec2(lap,f));
     vec2 a=o.xy+slope*(.1+.16*r1(vec2(f,lap+3.)));
     vec2 at=vec2((r-.5)*.24+.02*sin(k*9.+f*4.)*k*2.,.07+.34*k);
     float s_=1.-smoothstep(.0006,.0021,length((a-at)*vec2(1.,.55)));
     c+=vec3(3.2,1.3,.3)*s_*(1.-k)*(1.-k)*flames*step(r1(vec2(f,lap)),.6);
    }
   }
   // The haze of the fire inside the mouth.
   c+=vec3(.55,.15,.025)*burn*.22*exp(-3.*length((p.xy-vec2(0.,.12))*vec2(3.,3.4)));
   // The reveal of the mouth keeps the edges dark.
   vec2 rim=smoothstep(vec2(0.),vec2(.022),size*vec2(.5,1.)-vec2(abs(p.x),p.y));
   gl_FragColor=vec4(clamp(c,0.,6.)*mix(.35,1.,rim.x)*mix(.35,1.,rim.y),1.);
  }`})
 const sheet=new T.Mesh(new T.PlaneGeometry(w,h).translate(0,h/2,0),material)
 sheet.name='oven-fire';sheet.position.set(x,y,z);sheet.rotation.y=turn;sheet.castShadow=sheet.receiveShadow=false;parent.add(sheet)
 onQuality(()=>{const low=!quality().mirror;material.defines.SHEETS=low?3:4;material.defines.SPARKS=low?3:7;material.needsUpdate=true})
 return {
  // flames 0 to 1, heat is the glow of the embers, day the light that falls in
  // from the room. Returns the flicker for the lamp in front of the oven.
  update(t,flames,heat,r,g,b){
   uniforms.time.value=t%2000;uniforms.flames.value=flames;uniforms.heat.value=heat;uniforms.day.value.setRGB(r,g,b)
   return 1+(.07*Math.sin(t*7.3+Math.sin(t*3.1))+.055*Math.sin(t*12.7)*Math.sin(t*4.9)+.05*Math.sin(t*2.3))*(.35+.65*flames)
  }
 }
}
