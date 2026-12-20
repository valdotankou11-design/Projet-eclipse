// Brume de vallée + balancement du feuillage, ajoutés aux matériaux existants (un seul code partagé, très léger).
import * as THREE from 'three';
export const U={uMist:{value:0},uMistTop:{value:14},uMistH:{value:26},uMistDist:{value:260},uCamY:{value:0},uViewInv:{value:new THREE.Matrix4()},uTime:{value:0},uWind:{value:.9}};
export function patchMaterial(mat,{wind=false}={}){
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('void main() {','uniform mat4 uViewInv;uniform float uTime,uWind;varying float vWY;\nvoid main() {').replace('#include <fog_vertex>','#include <fog_vertex>\nvWY=(uViewInv*mvPosition).y;');
  if(wind)sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#if defined(USE_INSTANCING) && defined(USE_COLOR)
float gw=clamp((color.g-color.r)*5.,0.,1.);float ph=uTime*1.4+instanceMatrix[3].x*.17+instanceMatrix[3].z*.13;
transformed.x+=sin(ph)*.035*transformed.y*gw*uWind;transformed.z+=cos(ph*.9)*.03*transformed.y*gw*uWind;
#endif`);
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uMist,uMistTop,uMistH,uMistDist,uCamY;varying float vWY;\nvoid main() {').replace('#include <fog_fragment>',`#ifdef USE_FOG
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
float layer=clamp((uMistTop-vWY)/uMistH,0.,1.)*(1.-clamp((uCamY-uMistTop)/60.,0.,1.));
fogFactor=max(fogFactor,uMist*layer*clamp(vFogDepth/uMistDist,0.,1.));
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`)};
 mat.customProgramCacheKey=()=>'eclipse'+(wind?'w':'');mat.needsUpdate=true}
