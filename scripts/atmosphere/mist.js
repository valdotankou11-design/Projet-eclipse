// Greffe sur les matériaux existants : brume de vallée, vent sur le feuillage, et réactions du sol/des surfaces lues dans la grille d'état (groundState.js) :
// terrain -> assombrissement selon la matière (terre, herbe, pierre, pavés), boue, flaques avec ondulations, neige au sol ;
// autres surfaces (arbres, rochers, toits) -> feuillage humide et neige sur les faces tournées vers le haut, avec variation d'un arbre à l'autre.
import * as THREE from 'three';
import {HALF,SIZE} from '../world/worldData.js';
export const U={uMist:{value:0},uMistTop:{value:14},uMistH:{value:26},uMistDist:{value:260},uCamY:{value:0},uViewInv:{value:new THREE.Matrix4()},uTime:{value:0},uWind:{value:.3},
 uGA:{value:null},uGB:{value:null},uGH:{value:HALF},uGS:{value:SIZE},uSky:{value:new THREE.Color(.7,.8,.9)},uRain:{value:0}};
export function patchMaterial(mat,{wind=false,terrain=false,surface=true}={}){
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=(terrain?'#define TERRAIN\n':'')+sh.vertexShader.replace('void main() {','uniform mat4 uViewInv;uniform float uTime,uWind;varying vec3 vWP;varying float vRnd;\n#ifdef TERRAIN\nattribute vec4 aSurf;varying vec4 vSurf;\n#endif\nvoid main() {')
   .replace('#include <fog_vertex>',`#include <fog_vertex>
vWP=(uViewInv*mvPosition).xyz;
#ifdef TERRAIN
vSurf=aSurf;vRnd=.5;
#elif defined(USE_INSTANCING)
vRnd=fract(sin(instanceMatrix[3].x*12.9898+instanceMatrix[3].z*78.233)*43758.5453);
#else
vRnd=.5;
#endif`);
  if(wind)sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#if defined(USE_INSTANCING) && defined(USE_COLOR)
float gw=clamp((color.g-color.r)*5.,0.,1.);float ph=uTime*(1.1+uWind*1.3)+instanceMatrix[3].x*.17+instanceMatrix[3].z*.13;
transformed.x+=sin(ph)*.035*transformed.y*gw*uWind;transformed.z+=cos(ph*.9)*.03*transformed.y*gw*uWind;
#endif`);
  sh.fragmentShader=(terrain?'#define TERRAIN\n':'')+(surface?'':'#define NOSURF\n')+sh.fragmentShader.replace('void main() {',`uniform float uMist,uMistTop,uMistH,uMistDist,uCamY,uGH,uGS,uTime,uRain;uniform sampler2D uGA,uGB;uniform vec3 uSky;varying vec3 vWP;varying float vRnd;
#ifdef TERRAIN
varying vec4 vSurf;
#endif
float eH(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float eN(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(eH(i),eH(i+vec2(1.,0.)),f.x),mix(eH(i+vec2(0.,1.)),eH(i+vec2(1.,1.)),f.x),f.y);}
void main() {`).replace('#include <fog_fragment>',`#ifndef NOSURF
{vec2 gu=clamp((vWP.xz+uGH)/uGS,0.,1.);vec4 ga=texture2D(uGA,gu);vec4 gb=texture2D(uGB,gu);
 float wetc=ga.r,snowg=ga.g,mudc=ga.b,pudc=ga.a,snowh=gb.r,leafw=gb.g;
 vec3 wn=normalize(cross(dFdx(vWP),dFdy(vWP)));float up=abs(wn.y);float lum=dot(gl_FragColor.rgb,vec3(.333));
#ifdef TERRAIN
 vec4 sf=vSurf;
 gl_FragColor.rgb*=1.-wetc*(.24*sf.x+.15*sf.y+.09*sf.z+.13*sf.w);
 vec3 mudCol=vec3(.2,.13,.08)*(.55+lum*1.6);gl_FragColor.rgb=mix(gl_FragColor.rgb,mudCol,clamp(mudc*sf.x*1.1,0.,.85));
 float flt=smoothstep(.96,.995,up);float nz=eN(vWP.xz*.33)*.6+eN(vWP.xz*.9+4.)*.4;
 float pm=smoothstep(0.,.08,nz-(1.-pudc*.85)+.05)*flt*step(.02,pudc)*(1.-sf.z);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,uSky*.55+vec3(.02,.04,.06),pm*.7);
 vec2 cg=fract(vWP.xz*.9)-.5;float rr=length(cg);float ph=fract(eH(floor(vWP.xz*.9))+uTime*1.3);float ring=(1.-smoothstep(0.,.05,abs(rr-ph*.5)))*(1.-ph);
 gl_FragColor.rgb+=vec3(.5,.55,.6)*ring*pm*uRain*.5;
 // ruissellement : de fines coulées claires qui descendent la pente quand le sol est mouillé et qu'il pleut
 vec2 dn=normalize(wn.xz+vec2(1e-4));float sl2=smoothstep(.05,.3,1.-up)*(1.-smoothstep(.45,.7,1.-up));float cx=dot(vWP.xz,vec2(-dn.y,dn.x));float cy=dot(vWP.xz,dn)-uTime*1.5;
 float fl=smoothstep(.55,1.,sin(cx*2.6+eN(vec2(cx*.7,floor(cy*.35)))*5.)*.5+.5)*smoothstep(.4,.9,eN(vec2(cx*.5,cy*.18)));gl_FragColor.rgb+=vec3(.18,.2,.24)*fl*sl2*wetc*uRain*.6;
 float sn=snowg*(sf.y+sf.x*.85+sf.z*.55+sf.w*.7);
 float cov=smoothstep(.03,.3,sn*1.2+(nz-.5)*.5)*smoothstep(.5,.88,up)*(1.-pm*.8);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.93,.96,1.)*clamp(lum*1.5+.3,0.,1.),cov*clamp(.55+snowg,0.,1.));
#else
 gl_FragColor.rgb*=1.-wetc*.12-leafw*.14;
 float sn=snowh*(.55+.9*vRnd);float cov=smoothstep(.03,.35,sn+(eN(vWP.xz*1.7+vWP.y*.8)-.5)*.3)*smoothstep(.45,.85,up);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.93,.96,1.)*clamp(lum*1.6+.28,0.,1.),cov*.92);
#endif
}
#endif
#ifdef NOSURF
{vec2 cg=fract(vWP.xz*1.1)-.5;float rr=length(cg);float ph=fract(eH(floor(vWP.xz*1.1))+uTime*1.4);float ring=(1.-smoothstep(0.,.05,abs(rr-ph*.5)))*(1.-ph);gl_FragColor.rgb+=vec3(.6,.65,.7)*ring*uRain*.45;} // ondulations de la pluie sur l'eau
#endif
#ifdef USE_FOG
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
float layer=clamp((uMistTop-vWP.y)/uMistH,0.,1.)*(1.-clamp((uCamY-uMistTop)/60.,0.,1.));
fogFactor=max(fogFactor,uMist*layer*clamp(vFogDepth/uMistDist,0.,1.));
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`)};
 mat.customProgramCacheKey=()=>'eclipse2'+(wind?'w':'')+(terrain?'t':'')+(surface?'':'n');mat.needsUpdate=true}
