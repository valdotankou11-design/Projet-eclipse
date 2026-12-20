// Ciel fantastique : dégradé, halo du soleil, nuages doux, étoiles et l'ÉCLIPSE (disque sombre à couronne dorée) — l'emblème du monde.
import * as THREE from 'three';
import {ENV} from './settings.js';
const FRAG=`uniform vec3 top,hor,sunDir,sunCol,eclDir;uniform float uTime,uNight,uCloud,uSpeed,eclR,uEclI;varying vec3 p;
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 d=normalize(p);float y=clamp(d.y,0.,1.);vec3 col=mix(hor,top,pow(y,.55));
 float sd=max(dot(d,sunDir),0.);col+=sunCol*(pow(sd,64.)*.9+pow(sd,6.)*.18)*(1.-uNight*.9);
 vec2 uv=d.xz/(max(d.y,0.)+.25)*1.6+vec2(uTime*uSpeed,uTime*uSpeed*.4);float c=vn(uv)*.6+vn(uv*2.3)*.3+vn(uv*5.1)*.1;
 c=smoothstep(1.-uCloud,1.-uCloud+.28,c)*smoothstep(.02,.25,d.y);
 vec3 cc=mix(vec3(1.),sunCol,.35)*(1.-uNight*.75)+hor*uNight*.25;col=mix(col,cc,c*.75*(1.-.4*uNight));
 float a=acos(clamp(dot(d,eclDir),-1.,1.));float disc=1.-smoothstep(eclR*.96,eclR,a);float tr=(a-eclR)/(eclR*.16),tg=max(a-eclR,0.)/(eclR*1.2);float ring=exp(-tr*tr);float glow=exp(-tg*tg)*.35;
 vec3 ec=mix(vec3(1.,.86,.55),vec3(.5,.9,1.),.35);col=mix(col,vec3(.03,.02,.06),disc*.9)+ec*(ring*(.55+.9*uNight)+glow*(.3+.7*uNight))*uEclI;
 gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`;
export function createSky(scene){const V3=(...a)=>new THREE.Vector3(...a),u={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunDir:{value:V3(0,1,0)},sunCol:{value:new THREE.Color()},eclDir:{value:V3(...ENV.sky.eclipseDir).normalize()},
 uTime:{value:0},uNight:{value:0},uCloud:{value:.45},uSpeed:{value:ENV.sky.cloudSpeed},eclR:{value:ENV.sky.eclipseSize},uEclI:{value:.3}};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:u,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FRAG}));scene.add(dome);
 const sp=[];for(let i=0;i<300;i++){const a=Math.random()*6.283,b=Math.random()*1.4+.1;sp.push(Math.cos(a)*Math.cos(b)*850,Math.sin(b)*850,Math.sin(a)*Math.cos(b)*850)}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(stars);
 return{update(t,o){u.uTime.value=t;u.top.value.copy(o.top);u.hor.value.copy(o.hor);u.sunDir.value.copy(o.sunDir);u.sunCol.value.copy(o.sunCol);u.uNight.value=o.night;u.uCloud.value=o.cloud;u.uEclI.value=o.ecl;stars.material.opacity=Math.min(1,o.stars)}}}
