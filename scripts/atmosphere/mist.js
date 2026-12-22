// Greffe sur les matériaux existants : brume de vallée, balancement du feuillage (vent), humidité, flaques, neige accumulée.
// Un seul code partagé, très léger ; les valeurs viennent de l'orchestrateur (uniforms partagés U).
import * as THREE from 'three';
export const U={uMist:{value:0},uMistTop:{value:14},uMistH:{value:26},uMistDist:{value:260},uCamY:{value:0},uViewInv:{value:new THREE.Matrix4()},uTime:{value:0},uWind:{value:.3},uWet:{value:0},uSnow:{value:0},uSnowLine:{value:75}};
export function patchMaterial(mat,{wind=false,puddles=false,surface=true}={}){
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('void main() {','uniform mat4 uViewInv;uniform float uTime,uWind;varying vec3 vWP;\nvoid main() {').replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(uViewInv*mvPosition).xyz;');
  if(wind)sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#if defined(USE_INSTANCING) && defined(USE_COLOR)
float gw=clamp((color.g-color.r)*5.,0.,1.);float ph=uTime*(1.1+uWind*1.3)+instanceMatrix[3].x*.17+instanceMatrix[3].z*.13;
transformed.x+=sin(ph)*.035*transformed.y*gw*uWind;transformed.z+=cos(ph*.9)*.03*transformed.y*gw*uWind;
#endif`);
  sh.fragmentShader=(puddles?'#define PUDDLES\n':'')+(surface?'':'#define NOSURF\n')+sh.fragmentShader.replace('void main() {',`uniform float uMist,uMistTop,uMistH,uMistDist,uCamY,uWet,uSnow,uSnowLine;varying vec3 vWP;
float eH(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float eN(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(eH(i),eH(i+vec2(1.,0.)),f.x),mix(eH(i+vec2(0.,1.)),eH(i+vec2(1.,1.)),f.x),f.y);}
void main() {`).replace('#include <fog_fragment>',`#ifndef NOSURF
{vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP)));float up=abs(wn.y);float lum=dot(gl_FragColor.rgb,vec3(.333));
 gl_FragColor.rgb*=1.-uWet*.2*(.55+.45*(1.-up));
#ifdef PUDDLES
 float pud=step(.6,eN(vWP.xz*.28))*smoothstep(.97,.995,up)*(1.-smoothstep(10.,26.,vWP.y))*uWet;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.42,.48,.58),pud*.5);
#endif
 float sl=smoothstep(uSnowLine,uSnowLine+22.,vWP.y);float acc=uSnow*(.22+.78*sl)*smoothstep(.55,.9,up);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.9,.95,1.)*clamp(lum*1.7+.18,0.,1.),acc);}
#endif
#ifdef USE_FOG
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
float layer=clamp((uMistTop-vWP.y)/uMistH,0.,1.)*(1.-clamp((uCamY-uMistTop)/60.,0.,1.));
fogFactor=max(fogFactor,uMist*layer*clamp(vFogDepth/uMistDist,0.,1.));
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`)};
 mat.customProgramCacheKey=()=>'eclipse'+(wind?'w':'')+(puddles?'p':'')+(surface?'':'n');mat.needsUpdate=true}
