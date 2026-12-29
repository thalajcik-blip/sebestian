import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Local origin at the waterline. The brass pipes descend 7 cm in 28 cm.
const speed=1.86,g=9.81,quarter=Math.PI/2

// Heights relative to the main pool. Alternate the spillways so that the
// falling water clears the pipes and the hat floating on the west side.
const middle=1.138,upper=1.728
const flows=[
 {start:.62,height:.44,end:0,speed,down:speed*.25,angle:.5,radius:.022},
 {start:.878,height:middle+.016,end:0,speed:.58,down:0,angle:.2,radius:.03},
 {start:.37,height:upper+.014,end:middle,speed:.84,down:0,angle:.5,radius:.023}
].map(flow=>{
 const {start,height,end,speed,down}=flow
 const duration=(Math.sqrt(down*down+2*g*(height-end))-down)/g
 return {...flow,duration,hit:start+speed*duration}
})
const flight=flows[0].duration
export function fountainWater(){
 const time={value:0}
 const pool=new T.MeshStandardMaterial({color:0x255e62,roughness:.19,transparent:true,opacity:.78})
 pool.onBeforeCompile=s=>{
  s.uniforms.flowTime=time
  s.uniforms.impact={value:flows[0].hit/Math.SQRT2}
  s.uniforms.spill={value:flows.slice(1).map(f=>f.hit)}
  s.uniforms.turn={value:flows[1].angle*quarter}
  s.vertexShader='varying vec2 basin; varying float level;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   basin=position.xz; level=position.y;`)
  s.fragmentShader='varying vec2 basin; varying float level; uniform float flowTime,impact,turn,spill[2];\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   // Radial waves from the nearest impact meet smaller crossing ripples.
   vec2 offsetJet=abs(basin)-vec2(level>1.?spill[1]*.707107:impact);
   offsetJet*=sign(basin);
   if(level<1.){
    vec2 axis=vec2(cos(turn),-sin(turn));
    vec2 side=vec2(-axis.y,axis.x);
    vec2 dir=abs(dot(basin,axis))>abs(dot(basin,side))?axis:side;
    vec2 delta=basin-dir*sign(dot(basin,dir))*spill[0];
    if(length(delta)<length(offsetJet))offsetJet=delta;
   }
   float d=length(offsetJet);
   float t=flowTime;
   float a=sin(dot(basin,vec2(18.,11.))-3.2*t);
   float b=sin(dot(basin,vec2(-13.,26.))+4.5*t);
   float c=sin(dot(basin,vec2(39.,-31.))+2.*a-5.3*t);
   float rings=level>1.5?0.:sin(57.*d-12.*t+.55*b)*exp(-3.4*d);
   vec2 slope=.032*vec2(a+.5*c,b-.45*c)+.19*rings*offsetJet/max(.01,d);
   normal=normalize(mat3(viewMatrix)*vec3(slope.x,1.,slope.y));
   float foam=level>1.5?0.:(1.-smoothstep(.025,.135,d+.017*(a+b+c)))*(.69+.26*c);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.95,.94),foam);
   `)
   .replace('#include <opaque_fragment>',`
   // Reflect the sky, with the column and the overhanging bowl in silhouette.
   vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float bowl=level>1.?1.:smoothstep(.88,1.02,length(basin+ray.xz*1.12/max(.03,ray.y)));
   float sky=bowl*smoothstep(.38,.47,ray.y+.045*sin(ray.x*23.));
   float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   vec3 tint=mix(vec3(.085,.12,.12),vec3(.58,.8,1.),sky);
   outgoingLight+=tint*(.15+.45*fresnel)*(.38+length(reflectedLight.indirectDiffuse)*.14);
   float crest=smoothstep(.16,.68,rings+.09*c);
   outgoingLight+=vec3(.17,.24,.25)*crest;
   diffuseColor.a=min(1.,.86+fresnel*.25+foam*.35);
   #include <opaque_fragment>`)
 }
 const water=new T.Mesh(mergeGeometries([
  new T.CircleGeometry(1.425,8,Math.PI/8).rotateX(-Math.PI/2),
  new T.RingGeometry(.235,.881,20).rotateX(-Math.PI/2).translate(0,middle,0),
  new T.RingGeometry(.23,.375,20).rotateX(-Math.PI/2).translate(0,upper,0)
 ]),pool)
 water.receiveShadow=true
 // Sample in flight time so the stream narrows as it accelerates.
 const jets=[],spray=[]
 for(const {start,height,end,speed,down,angle,radius,duration,hit} of flows){
  const path=new T.Curve()
  path.getPoint=(u,p=new T.Vector3())=>{
   const t=duration*u
   return p.set(start+speed*t,height-down*t-.5*g*t*t,0)
  }
  path.getPointAt=path.getPoint
  for(let i=0;i<4;i++){
   const yaw=quarter*(i+angle)
   const tube=new T.TubeGeometry(path,36,radius,10,false)
   const {position,normal,uv}=tube.attributes
   for(let j=0;j<position.count;j++){
    const t=uv.getX(j)*duration,v=down+g*t
    const dr=radius*(Math.sqrt(Math.hypot(speed,down)/Math.hypot(speed,v))-1)
    position.setXYZ(j,position.getX(j)+dr*normal.getX(j),position.getY(j)+dr*normal.getY(j),position.getZ(j)+dr*normal.getZ(j))
    uv.setX(j,t/flight+i*.37)
   }
   jets.push(tube.rotateY(yaw))
   for(let n=0;n<16;n++){
    const id=spray.length,dir=id*2.4,r=.22+.65*((id*17)%47)/47
    spray.push({x:hit*Math.cos(yaw),y:end,z:-hit*Math.sin(yaw),vx:r*Math.cos(dir),vz:r*Math.sin(dir),
     life:.11+.19*((id*13)%53)/53,size:.004+.008*((id*31)%43)/43})
   }
  }
 }
 const clear=new T.MeshStandardMaterial({color:0x8abac5,roughness:.15,transparent:true,opacity:.7})
 clear.onBeforeCompile=s=>{
  s.uniforms.flowTime=time
  s.uniforms.duration={value:flight}
  s.vertexShader='uniform float flowTime,duration; varying float glint;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float phase=uv.x-flowTime/duration;
   glint=.5+.3*sin(24.*phase+6.283*uv.y)+.2*sin(43.*phase-12.566*uv.y);
   transformed+=normal*.006*(glint-.5);`)
  s.fragmentShader='varying float glint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=1.-abs(dot(normal,normalize(vViewPosition)));
   outgoingLight+=vec3(.46,.61,.68)*(glint*glint+edge*.6);
   diffuseColor.a=.28+.38*glint+.2*edge;
   #include <opaque_fragment>`)
 }
 const streams=new T.Mesh(mergeGeometries(jets),clear)
 streams.renderOrder=1
 water.add(streams)
 // Short ballistic splashes, staggered across the impact points.
 const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshStandardMaterial({color:0xd9f6ff,roughness:.12,transparent:true,opacity:.78}),spray.length)
 drops.boundingSphere=new T.Sphere(new T.Vector3(),1.85)
 drops.renderOrder=2
 water.add(drops)
 const matrix=new T.Matrix4()
 function advance(dt){
  time.value+=dt
  spray.forEach(({x,y,z,vx,vz,life,size},i)=>{
   const t=(time.value+i*.137)%life
   matrix.makeScale(size,size*(1+4*Math.abs(life-2*t)),size)
   matrix.setPosition(x+vx*t,y+.5*g*t*(life-t),z+vz*t)
   drops.setMatrixAt(i,matrix)
  })
  drops.instanceMatrix.needsUpdate=true
 }
 advance(0)
 return {water,advance}
}
