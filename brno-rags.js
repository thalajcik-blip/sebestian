// What life has done to two men in the cell. Blažej wears an old black jacket
// and trousers, faded, dusty and mended with whatever cloth he was given.
// Matouš came straight from a fight: a black eye, a cut brow and blood that has
// long dried on his shirt. All of it is drawn in the shaders of village-cloth.js
// from the place on the body, so it costs no triangles or textures.
import * as T from 'three'
import {tailored,complexion} from './village-cloth.js'

const noise=`
float grain(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float cloud(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(grain(i),grain(i+vec3(1,0,0)),f.x),mix(grain(i+vec3(0,1,0)),grain(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(grain(i+vec3(0,0,1)),grain(i+vec3(1,0,1)),f.x),mix(grain(i+vec3(0,1,1)),grain(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`
// q is the place on the cloth in metres from the middle of the patch.
const rags={key:'-rags',pars:noise+`
void sew(vec2 q,vec2 size,float turn,vec3 tone,inout vec3 c,inout float relief){
 float s=sin(turn),k=cos(turn);q=mat2(k,s,-s,k)*q;
 q+=.0025*vec2(sin(q.y*70.+turn*7.),sin(q.x*80.+turn*5.));
 vec2 e=abs(q)-size;
 float d=length(max(e,0.))+min(max(e.x,e.y),0.),w=max(.0007,fwidth(d)),on=1.-smoothstep(-w,w,d);
 c*=1.-.55*exp(-pow(d/.005,2.))*(1.-on);
 float weave=.5+.5*thread((q.x+q.y)*900.)*thread((q.x-q.y)*900.);
 c=mix(c,tone*(.82+.36*weave),on);relief+=.0022*on;
 // Coarse stitches over the edge, none too even.
 float along=e.x>e.y?q.y:q.x,row=floor(along/.0125),near=1.-smoothstep(.0045,.0065,abs(d+.0015+.0015*sin(row*2.4)));
 float stitch=near*(1.-smoothstep(.0011,.0024+fwidth(along),abs(fract(along/.0125)-.5)*.0125));
 c=mix(c,vec3(.36,.31,.23),.85*stitch);relief+=.0009*stitch;
}
`,dye:`
 {
  vec3 p=vRest;float s=p.x<0.?-1.:1.;vec3 c=diffuseColor.rgb;
  float dust=.55*cloud(p*13.)+.3*cloud(p*37.)+.15*cloud(p*110.),more=0.;
  if(cut.x<.5){c*=mix(vec3(1.),vec3(.6,.53,.43)*(.8+.4*cloud(p*21.)),worn);}
  else{
   // Black that the sun and the rain have turned brown.
   c=mix(c,c*vec3(1.75,1.5,1.25),smoothstep(.4,.75,cloud(p*8.+3.)));
   if(cut.x<1.5){
    float a=atan(p.x-s*.215,p.z);more=.22*smoothstep(1.3,1.42,p.y);
    if(s<0.)sew(vec2((a+.9)*.075,p.y-1.235),vec2(.034,.04),.16,vec3(.075,.062,.05),c,relief);
    else sew(vec2((a-1.)*.075,p.y-1.2),vec2(.038,.034),-.2,vec3(.05,.056,.068),c,relief);
   }else if(cut.x<2.5){
    float a=atan(p.x,p.z);more=.2*(1.-smoothstep(-.15,-.05,p.y));
    sew(vec2((a-.5)*.062,p.y-.03),vec2(.026,.036),.12,vec3(.1,.085,.066),c,relief);
   }else if(cut.x<3.5){
    more=.3*(1.-smoothstep(.2,.42,p.y))+.12*exp(-pow((p.y-.52)/.09,2.));
    if(p.z>0.){
     if(s<0.)sew(vec2(p.x+.135,p.y-.53),vec2(.046,.056),.1,vec3(.105,.083,.058),c,relief);
     else sew(vec2(p.x-.13,p.y-.56),vec2(.05,.046),-.14,vec3(.052,.058,.07),c,relief);
    }
   }else if(cut.x<4.5){
    more=.16*smoothstep(.4,.5,p.y);
    if(p.z>0.){
     sew(vec2(p.x-.125,p.y-.1),vec2(.036,.042),.13,vec3(.1,.08,.058),c,relief);
     sew(vec2(p.x+.13,p.y-.3),vec2(.03,.034),-.2,vec3(.052,.056,.066),c,relief);
    }else{
     sew(vec2(p.x+.05,p.y-.32),vec2(.05,.058),.09,vec3(.075,.062,.05),c,relief);
     sew(vec2(p.x-.09,p.y-.12),vec2(.04,.034),-.17,vec3(.052,.056,.066),c,relief);
    }
   }else{
    // Over the bent knee: the way along the cloth from the thigh to the shin.
    float u=(p.z-p.y+.62)*.72;more=.16+.2*(1.-smoothstep(.5,.7,p.y));
    if(p.y>.7){
     if(s<0.)sew(vec2(p.x+.165,u-.09),vec2(.046,.056),.1,vec3(.105,.083,.058),c,relief);
     else sew(vec2(p.x-.165,u-.07),vec2(.05,.046),-.14,vec3(.052,.058,.07),c,relief);
    }
   }
   c=mix(c,vec3(.27,.225,.165),.5*smoothstep(.4,.95,dust+more));
  }
  diffuseColor.rgb=c;
 }`}
// Dried blood is brown and darkest where the edge of the stain stopped.
const blood={key:'-blood',pars:noise+`
void stain(vec2 q,float r,inout vec3 c){
 vec3 at=vec3(q*95.,r*900.);
 q+=r*.55*(vec2(cloud(at),cloud(at+7.))-.5)+.0016*(vec2(cloud(at*4.),cloud(at*4.+7.))-.5);
 float d=length(q)-r*.8,w=max(.0009,fwidth(d)),on=1.-smoothstep(-w,w,d);
 float rim=smoothstep(-.0045,-.0005,d),thick=.75+.5*cloud(at*1.7);
 c=mix(c,c*mix(vec3(.3,.1,.06),vec3(.17,.045,.03),rim)*thick,on*.94);
}
`,dye:`
 {
  vec3 p=vRest;float s=p.x<0.?-1.:1.;vec3 c=diffuseColor.rgb;
  if(cut.x<.5&&p.z>0.){
   vec3 k=c;
   stain((p.xy-vec2(.036,1.395))*vec2(1.,.72),.017,k);stain((p.xy-vec2(.052,1.345))*vec2(1.,.6),.014,k);
   stain(p.xy-vec2(.012,1.335),.007,k);stain(p.xy-vec2(-.022,1.375),.006,k);stain(p.xy-vec2(.028,1.29),.008,k);stain(p.xy-vec2(-.04,1.32),.004,k);
   c=mix(c,k,worn);
  }else if(cut.x>.5&&cut.x<1.5&&s>0.){
   float a=atan(p.x-.215,p.z)*.075;
   stain((vec2(a,p.y-1.3))*vec2(1.,.7),.013,c);stain(vec2(a-.03,p.y-1.255),.006,c);stain(vec2(a+.024,p.y-1.24),.004,c);
  }else if(cut.x>1.5&&cut.x<2.5){
   // The sleeve he wiped his face with.
   float a=atan(p.x,p.z)*.06;
   stain(vec2(a-.02,p.y+.03)*vec2(.55,1.),.018,c);stain(vec2(a+.03,p.y+.075),.008,c);stain(vec2(a-.05,p.y-.03),.005,c);
  }
  diffuseColor.rgb=c;
 }`}
const bruise={key:'-bruise',pars:noise,dye:`
 {
  // On his right side, which the camera sees when he gets his picture.
  vec3 p=vRest*vec3(-1.,1.,1.),c=diffuseColor.rgb;
  if(p.z>.03&&p.x>-.02&&p.y>1.58&&p.y<1.74){
   float ball=1.-smoothstep(.0125,.0155,length((p.xy-vec2(.035,1.675))*vec2(.85,1.5)));
   vec2 e=(p.xy-vec2(.038,1.668))*vec2(.92,1.12);
   float r=length(e)+.006*(cloud(p*70.)-.5);
   float deep=1.-smoothstep(.016,.033,r),old=(1.-smoothstep(.026,.043,r))*(1.-deep);
   c*=mix(vec3(1.),vec3(.88,.8,.66),old);
   c*=mix(vec3(1.),mix(vec3(.5,.24,.38),vec3(.32,.15,.33),smoothstep(.004,-.012,e.y)),deep*(1.-ball));
   c*=mix(vec3(1.),vec3(1.,.62,.58),ball*.8);
   // A cut through the brow and the blood that ran from it down the temple.
   float along=(p.x-.052)*.93+(p.y-1.703)*.36,off=(p.y-1.703)*.93-(p.x-.052)*.36;
   float cutting=(1.-smoothstep(.0012,.0026,abs(off)+.0008*sin(p.x*900.)))*(1.-smoothstep(.009,.012,abs(along)));
   float path=.0595+.0035*sin((p.y-1.62)*62.)+.006*smoothstep(1.67,1.62,p.y),wide=.0021+.0016*cloud(vec3(p.y*160.,1.,4.));
   float run=(1.-smoothstep(wide*.7,wide*1.25,abs(p.x-path)))*step(p.y,1.704)*smoothstep(1.612,1.62,p.y);
   float smear=.55*(1.-smoothstep(.004,.012,length((p.xy-vec2(.057,1.7))*vec2(.7,1.2))+.006*cloud(p*160.)));
   float dried=max(max(cutting,run*.9),smear);
   c=mix(c,vec3(.115,.016,.011)*(.75+.5*cloud(p*240.)),dried);
  }
  diffuseColor.rgb=c;
 }`}

function sewn(root,more,colours={}){
 const own=(name,kind,wool,color)=>{
  const m=root.getObjectByName(name);if(!m)return
  m.material=m.material.clone();if(color!==undefined)m.material.color.set(color)
  tailored(m.material,kind,wool,more)
 }
 own('shirt','shirt',false)
 for(const s of [-1,1]){
  own('sleeve'+s,'sleeve',!!colours.sleeve,colours.sleeve)
  const forearm=root.getObjectByName('forearm'+s).parent.children.find(m=>m.geometry?.type==='CylinderGeometry')
  forearm.material=forearm.material.clone();if(colours.sleeve!==undefined)forearm.material.color.set(colours.forearm)
  tailored(forearm.material,'forearm',!!colours.sleeve,more)
 }
 return own
}
export function ragged(root){
 const own=sewn(root,rags,{sleeve:0x2a2828,forearm:0x242222})
 for(const s of [-1,1]){own('leg'+s,'trousers',true);own('lap'+s,'lap',true)}
 const body=root.getObjectByName('shirt').parent
 // The jacket is the only large cloth on the body with coloured borders.
 for(const m of body.children)if(m.isMesh&&m.geometry.type==='BufferGeometry'&&m.material.vertexColors&&m.material.color.getHex()===0x242222)tailored(m.material=m.material.clone(),'vest',true,rags)
 // Horn buttons instead of brass, one of them long lost.
 const buttons=body.children.filter(m=>m.material?.color?.getHex()===0xb38c58)
 buttons.forEach((b,i)=>{b.material.color.set(0x5a5044);b.visible=i!==1})
 const cap=root.getObjectByName('cap');cap.material=cap.material.clone();cap.material.color.set(0x5c5856)
}
export function beaten(root){
 sewn(root,blood)
 const face=root.getObjectByName('head')
 face.material=complexion(face.material.clone(),bruise)
}
