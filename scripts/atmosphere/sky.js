// Ciel dynamique : dégradé, SOLEIL (disque lumineux synchronisé avec la lumière), LUNE, étoiles, voie lactée, deux couches de nuages éclairés, nuages bas,
// éclipse nocturne, éclair. Le soleil passe derrière les nuages ; sa lumière est atténuée par le même calcul (cloudOcclusion).
import * as THREE from 'three';
import {ENV} from './settings.js';
const FRAG=`uniform vec3 top,hor,sunDir,sunCol,sunDisc,moonDir,eclDir,uLit,uShade;
uniform float uTime,uStars,uSunVis,uMoonVis,uCover,uLow,uEclI,eclR,uSunR,uMoonR,uFlash,uLayers,uShadeOn,uMilky;uniform vec2 uOff;varying vec3 p;
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float h3(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float cl(vec2 q){return vn(q)*.55+vn(q*2.3+3.1)*.3+vn(q*5.1+7.7)*.15;}
void main(){vec3 d=normalize(p);float y=clamp(d.y,0.,1.);float above=smoothstep(-.03,.03,d.y);vec3 col=mix(hor,top,pow(y,.55));
 if(uStars>.01){vec3 s1=d*70.;vec3 f1=fract(s1)-.5;vec3 c1=floor(s1);float h=h3(c1);float s=step(.985,h)*(1.-smoothstep(0.,.2,length(f1)))*(.4+.6*h3(c1+1.7))*(.7+.3*sin(uTime*2.+h*60.));
  vec3 s2=d*26.;vec3 f2=fract(s2)-.5;vec3 c2=floor(s2);float h4=h3(c2);s+=step(.97,h4)*(1.-smoothstep(0.,.3,length(f2)))*(.6+.4*h3(c2+4.1));
  col+=vec3(.85,.9,1.)*s*uStars*above;
  if(uMilky>.5){vec3 mn=normalize(vec3(.35,.75,.55));float t=dot(d,mn)*4.2;float mw=exp(-t*t)*(.35+.65*vn(d.xz*7.+d.y*5.));col+=vec3(.35,.4,.62)*mw*.28*uStars*above;}}
 {float ma=acos(clamp(dot(d,moonDir),-1.,1.));float md=1.-smoothstep(uMoonR*.93,uMoonR,ma);vec3 tx=normalize(cross(vec3(0.,1.,0.),moonDir));vec3 ty=cross(moonDir,tx);vec2 mp=vec2(dot(d,tx),dot(d,ty))/uMoonR;
  float mar=vn(mp*3.2+2.)*.55+vn(mp*7.)*.25;vec3 mc=mix(vec3(.95,.97,1.),vec3(.62,.68,.82),smoothstep(.45,.8,mar)*.7);
  col+=vec3(.5,.6,.9)*exp(-ma*ma/.012)*.3*uMoonVis*above;col=mix(col,mc,md*uMoonVis*above);}
 {float sa=acos(clamp(dot(d,sunDir),-1.,1.));float sd=1.-smoothstep(uSunR*.88,uSunR,sa);float halo=exp(-sa*sa/.02)*.65+exp(-sa*sa/.25)*.22;
  col+=sunCol*halo*uSunVis*above;col=mix(col,sunDisc,sd*uSunVis*above);}
 {float ea=acos(clamp(dot(d,eclDir),-1.,1.));float ed=1.-smoothstep(eclR*.96,eclR,ea);float et=(ea-eclR)/(eclR*.16);float eg=max(ea-eclR,0.)/(eclR*1.2);
  col=mix(col,vec3(.02,.015,.05),ed*.85*uEclI)+vec3(1.,.86,.55)*(exp(-et*et)*.9+exp(-eg*eg)*.3)*uEclI*above;}
 vec2 base=d.xz/(max(d.y,0.)+.28);float hz=smoothstep(0.,.2,d.y);vec2 so=normalize(sunDir.xz+vec2(1e-4))*.07;float dB=0.;float dA=0.;
 if(uLayers>1.5){vec2 uv=base*.75+uOff*1.1+vec2(11.3,4.7);float r0=cl(uv);float thr=1.-clamp(uCover*1.25-.3,0.,1.)*.95;dB=smoothstep(thr,thr+.25,r0)*hz;
  float l=uShadeOn>.5?clamp(.5+(r0-cl(uv+so))*3.5,0.,1.):.6;col=mix(col,mix(uShade*.75,uLit*.85,l),dB*.92);}
 {vec2 uv=base*1.15+uOff*.6;float r0=cl(uv);float thr=1.-uCover*.9;dA=smoothstep(thr,thr+.28,r0)*hz;
  float l=uShadeOn>.5?clamp(.5+(r0-cl(uv+so))*3.5,0.,1.):.65;col=mix(col,mix(uShade,uLit,l),dA*.82);}
 float lowc=cl(d.xz*3.1+uOff*2.)*(1.-smoothstep(0.,.2,d.y))*smoothstep(-.12,0.,d.y)*uLow;col=mix(col,mix(hor,uLit,.35),clamp(lowc*1.3,0.,.6));
 col+=vec3(.55,.62,.95)*uFlash*(.25+.75*max(dA,dB))*above;
 gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`;
// Même calcul que le shader (nuages), côté CPU : sert à atténuer la lumière du soleil quand un nuage le recouvre
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vnj=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy),a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy};
const clj=(x,y)=>vnj(x,y)*.55+vnj(x*2.3+3.1,y*2.3+3.1)*.3+vnj(x*5.1+7.7,y*5.1+7.7)*.15;
const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export function createSky(scene){const V=(...a)=>new THREE.Vector3(...a),C=()=>new THREE.Color(),u={top:{value:C()},hor:{value:C()},sunDir:{value:V(0,1,0)},sunCol:{value:C()},sunDisc:{value:C()},moonDir:{value:V(0,-1,0)},eclDir:{value:V(...ENV.sky.eclipseDir).normalize()},uLit:{value:C()},uShade:{value:C()},
  uTime:{value:0},uStars:{value:0},uSunVis:{value:0},uMoonVis:{value:0},uCover:{value:.2},uLow:{value:.3},uEclI:{value:0},eclR:{value:ENV.sky.eclipseSize},uSunR:{value:ENV.sky.sunSize},uMoonR:{value:ENV.sky.moonSize},uFlash:{value:0},uLayers:{value:2},uShadeOn:{value:1},uMilky:{value:1},uOff:{value:new THREE.Vector2()}};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FRAG}));scene.add(dome);
 const off=u.uOff.value;
 return{update(t,dt,o){u.uTime.value=t;u.top.value.copy(o.top);u.hor.value.copy(o.hor);u.sunDir.value.copy(o.sunDir);u.sunCol.value.copy(o.sunCol);u.sunDisc.value.copy(o.sunDisc);u.moonDir.value.copy(o.moonDir);u.uLit.value.copy(o.lit);u.uShade.value.copy(o.shade);
   u.uSunVis.value=o.sunVis;u.uMoonVis.value=o.moonVis;u.uStars.value=o.stars;u.uCover.value=o.cover;u.uLow.value=o.low;u.uEclI.value=o.ecl;u.uFlash.value=o.flash;u.uLayers.value=o.layers;u.uShadeOn.value=o.shade2;u.uMilky.value=o.milky;
   off.x+=o.windX*dt*ENV.sky.cloudSpeed*(1+o.windSpeed*5);off.y+=o.windY*dt*ENV.sky.cloudSpeed*(1+o.windSpeed*5)},
  // part de la direction (0 = ciel libre, 1 = entièrement masqué) occultée par les nuages
  cloudOcclusion(dir){if(dir.y<=0)return 1;const bx=dir.x/(dir.y+.28),bz=dir.z/(dir.y+.28),hz=sst(0,.2,dir.y),cov=u.uCover.value;let a=0,b=0;
   {const x=bx*1.15+off.x*.6,y=bz*1.15+off.y*.6,thr=1-cov*.9;a=sst(thr,thr+.28,clj(x,y))*hz}
   if(u.uLayers.value>1.5){const x=bx*.75+off.x*1.1+11.3,y=bz*.75+off.y*1.1+4.7,thr=1-Math.min(1,Math.max(0,cov*1.25-.3))*.95;b=sst(thr,thr+.25,clj(x,y))*hz}
   return 1-(1-a*.82)*(1-b*.92)},
  uniforms:u}}
