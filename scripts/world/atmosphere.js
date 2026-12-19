// Ciel, brouillard, lumières, étoiles, lucioles et cycle jour/crépuscule/nuit.
import * as THREE from 'three';
import {H} from './worldData.js';
const K=Math.PI; // intensités lumineuses (three r155+)
const PRE=[
{n:'Jour',top:0x3f86d6,hor:0xcfe6ff,fog:0xbcd8ee,sun:0xfff0cc,si:1.1,hi:.75,sp:[200,260,120],hc:0xbfe0ff,st:0,fd:0},
{n:'Crépuscule',top:0x4a3a7a,hor:0xff9a62,fog:0xd9a38a,sun:0xff8a50,si:.9,hi:.5,sp:[260,60,80],hc:0xffc9a0,st:.4,fd:.3},
{n:'Nuit',top:0x070b2a,hor:0x2a3770,fog:0x1b2650,sun:0x8fa8ff,si:.3,hi:.4,sp:[-150,200,100],hc:0x6f86d0,st:1,fd:1}];
export function createAtmosphere(scene,waterMat){
scene.fog=new THREE.Fog(0xbcd8ee,120,650);
const hemi=new THREE.HemisphereLight(0xbfe0ff,0x5c6b3a,.75*K),sun=new THREE.DirectionalLight(0xfff0cc,1.1*K);scene.add(hemi,sun);
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()}},
vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 top,hor;varying vec3 p;void main(){float h=clamp(normalize(p).y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.55)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
const sp=[];for(let i=0;i<300;i++){const a=Math.random()*6.283,b=Math.random()*1.4+.1;sp.push(Math.cos(a)*Math.cos(b)*850,Math.sin(b)*850,Math.sin(a)*Math.cos(b)*850)}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(stars);
const FN=180,fp=new Float32Array(FN*3),fb=[];for(let i=0;i<FN;i++){const x=(Math.random()-.5)*260,z=(Math.random()-.5)*260;fb.push([x,H(x,z)+1.5+Math.random()*3,z,Math.random()*6])}
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));
const fm=new THREE.PointsMaterial({color:0xfff2a0,size:3.5,sizeAttenuation:false,transparent:true,opacity:.9});scene.add(new THREE.Points(fg,fm));
const p0=PRE[0],cur={top:new THREE.Color(p0.top),hor:new THREE.Color(p0.hor),fog:new THREE.Color(p0.fog),sun:new THREE.Color(p0.sun),hc:new THREE.Color(p0.hc),si:p0.si,hi:p0.hi,st:0,fd:0,sp:new THREE.Vector3(...p0.sp)};
let pi=0,T=0;const tmp=new THREE.Color();
return{
 next(){pi=(pi+1)%3;return PRE[pi].n},
 update(){T+=.016;const p=PRE[pi];['top','hor','fog','sun','hc'].forEach(k=>cur[k].lerp(tmp.set(p[k]),.04));
 for(const k of['si','hi','st','fd'])cur[k]+=(p[k]-cur[k])*.04;cur.sp.lerp(new THREE.Vector3(...p.sp),.04);
 sky.material.uniforms.top.value.copy(cur.top);sky.material.uniforms.hor.value.copy(cur.hor);scene.fog.color.copy(cur.fog);
 sun.color.copy(cur.sun);sun.intensity=cur.si*K;sun.position.copy(cur.sp);hemi.intensity=cur.hi*K;hemi.color.copy(cur.hc);
 stars.material.opacity=cur.st;fm.opacity=.35+cur.fd*.65;fm.size=3+cur.fd*2;
 waterMat.color.setRGB(.03*(1-cur.fd*.7),.3*(1-cur.fd*.6),.5*(1-cur.fd*.4));
 for(let i=0;i<FN;i++){const f=fb[i];fp[i*3]=f[0]+Math.sin(T*.6+f[3])*3;fp[i*3+1]=f[1]+Math.sin(T+f[3]*2)*.8;fp[i*3+2]=f[2]+Math.cos(T*.5+f[3])*3}
 fg.attributes.position.needsUpdate=true}}}
