import * as T from 'three'

// One clock and wind field for the main camera, well reflection and shadow pass.
const clock={value:0}
export function advanceWind(dt){clock.value+=dt}

const masks={
 grass:'position.y * position.y * length(instanceMatrix[1].xyz) * .145',
 flower:'pow(clamp(position.y / .46, 0., 1.), 2.) * .056',
 leaves:'smoothstep(.0, 2., uv.x + uv.y) * .046',
 distant:'smoothstep(.43, .9, uv.y) * .115'
}
const depthMaterials=new WeakMap()
export function windShadows(mesh){
 const depth=depthMaterials.get(mesh.material)
 if(depth)mesh.customDepthMaterial=depth
}

export function sway(material,kind){
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 depthMaterials.set(material,depth)
 for(const mat of [material,depth]){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-breeze-'+kind
  mat.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer)
   shader.uniforms.windTime=clock
   shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float flex=${masks[kind]};
    if(flex>0.){
     // Instance and model axes are orthogonal but can have different lengths.
     mat4 basisWind=modelMatrix;
     #ifdef USE_INSTANCING
      basisWind*=instanceMatrix;
     #endif
     vec3 atWind=(basisWind*vec4(position,1.)).xyz;
     float along=dot(atWind.xz,vec2(.91,.42));
     float gust=.62+.29*sin(along*.79-windTime*1.16+atWind.z*.2);
     float ripple=sin(2.42*along-3.32*windTime+atWind.y*.64);
     float flutter=sin(dot(atWind,vec3(5.1,3.8,-2.7))-5.6*windTime);
     float bend=flex*gust*(.47+.61*ripple+.22*flutter);
     vec3 drift=vec3(.91*bend,-.10*abs(bend),.42*bend+.18*flex*flutter);
     mat3 axes=mat3(basisWind);
     transformed+=(drift*axes)/vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
    }
   `)
  }
 }
 return material
}

// CPU counterpart of the vertex displacement at a flower's pollen disc.
export function pollenPosition(point,out){
 const {x,y,z}=point,t=clock.value,along=.91*x+.42*z
 const gust=.62+.29*Math.sin(along*.79-t*1.16+z*.2)
 const ripple=Math.sin(2.42*along-3.32*t+y*.64)
 const flutter=Math.sin(5.1*x+3.8*y-2.7*z-5.6*t)
 const bend=.056*gust*(.47+.61*ripple+.22*flutter)
 return out.set(x+.91*bend,y-.10*Math.abs(bend),z+.42*bend+.18*.056*flutter)
}
