// Pluie (traînées), neige (flocons), éclaboussures et éclair : tombent réellement autour du point regardé (les gouttes restent fixes dans le monde
// pendant que la caméra bouge). Animation entièrement dans le shader ; le nombre de gouttes suit l'intensité et le niveau de qualité.
import * as THREE from 'three';
import {H} from '../world/worldData.js';
import {ENV,QUALITY} from './settings.js';
const RV=`attribute vec4 aR;uniform vec3 uCenter;uniform float uTime,uR,uH,uSpeed,uLen;uniform vec2 uWind;varying float vA;
void main(){float tile=2.*uR;vec2 xz=aR.xz*tile;xz=uCenter.xz-uR+mod(xz-uCenter.xz+uR,tile);float fall=fract(aR.y-uTime*uSpeed/uH*(.85+.3*aR.x));float y=uCenter.y-8.+fall*uH;
 vec3 vel=normalize(vec3(uWind.x*.35,-1.,uWind.y*.35));vec3 pos=vec3(xz.x,y,xz.y)-vel*uLen*aR.w;
 vA=(1.-smoothstep(.65,1.,length(xz-uCenter.xz)/uR))*smoothstep(0.,.08,fall)*(1.-smoothstep(.9,1.,fall));gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`;
const RF=`uniform vec3 uCol;uniform float uA;varying float vA;void main(){gl_FragColor=vec4(uCol,uA*vA);}`;
const SV=`attribute vec4 aR;uniform vec3 uCenter;uniform float uTime,uR,uH,uSize,uScale;uniform vec2 uWind;varying float vA;
void main(){float tile=2.*uR;vec2 xz=aR.xz*tile;xz=uCenter.xz-uR+mod(xz-uCenter.xz+uR,tile);float fall=fract(aR.y-uTime*(1.4+aR.w)/uH);float y=uCenter.y-6.+fall*uH;
 xz+=vec2(sin(uTime*.7+aR.w*40.),cos(uTime*.6+aR.x*30.))*1.2+uWind*(1.-fall)*uH*.06;vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(uSize*uScale/-mv.z,1.,7.);vA=(1.-smoothstep(.65,1.,length(xz-uCenter.xz)/uR))*smoothstep(0.,.06,fall);}`;
const SF=`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.1,.5,d);gl_FragColor=vec4(1.,1.,1.,a*vA*.9);}`;
function attrs(n,per){const g=new THREE.BufferGeometry(),a=new Float32Array(n*per*4),p=new Float32Array(n*per*3);
 for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random(),w=Math.random();for(let k=0;k<per;k++){const j=(i*per+k)*4;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=per===2?k:w}}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aR',new THREE.BufferAttribute(a,4));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);return g}
export function createPrecip(scene,renderer){const NMAX=QUALITY.high;
 const common={uCenter:{value:new THREE.Vector3()},uTime:{value:0},uR:{value:60},uH:{value:ENV.precip.height},uWind:{value:new THREE.Vector2()}};
 const rainU={...common,uSpeed:{value:30},uLen:{value:1.7},uCol:{value:new THREE.Color(.72,.8,.9)},uA:{value:.42}},snowU={...common,uSize:{value:.1},uScale:{value:600}};
 const rain=new THREE.LineSegments(attrs(NMAX.rain,2),new THREE.ShaderMaterial({vertexShader:RV,fragmentShader:RF,uniforms:rainU,transparent:true,depthWrite:false,fog:false})),
  snow=new THREE.Points(attrs(NMAX.snow,1),new THREE.ShaderMaterial({vertexShader:SV,fragmentShader:SF,uniforms:snowU,transparent:true,depthWrite:false,fog:false}));
 rain.frustumCulled=snow.frustumCulled=false;rain.visible=snow.visible=false;scene.add(rain,snow);
 const NS=NMAX.splash,sp=new Float32Array(NS*3),sc=new Float32Array(NS*3),age=new Float32Array(NS).fill(9),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));sg.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const splash=new THREE.Points(sg,new THREE.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));splash.frustumCulled=false;scene.add(splash);let si=0;
 const NB=64,bp=new Float32Array(NB*6),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));bg.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const bolt=new THREE.LineSegments(bg,new THREE.LineBasicMaterial({color:0xd8e4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
 function makeBolt(bx,bz){const gy=H(bx,bz);let n=0;const seg=(a,b)=>{if(n<NB){bp.set([a[0],a[1],a[2],b[0],b[1],b[2]],n*6);n++}};let prev=[bx+(Math.random()-.5)*50,gy+280,bz+(Math.random()-.5)*50];const N=22,branch=[];
  for(let i=1;i<=N;i++){const t=i/N,p=[bx+(Math.random()-.5)*26*(1-t),gy+280*(1-t),bz+(Math.random()-.5)*26*(1-t)];seg(prev,p);if(i>5&&i<18&&Math.random()<.18)branch.push(p);prev=p}
  for(const b of branch){let q=b;for(let k=0;k<4;k++){const r=[q[0]+(Math.random()-.5)*30,q[1]-14-Math.random()*10,q[2]+(Math.random()-.5)*30];seg(q,r);q=r}}
  for(let i=n;i<NB;i++)bp.set([0,-9999,0,0,-9999,0],i*6);bg.attributes.position.needsUpdate=true}
 let lastBolt=null;
 return{update(o){const Q=QUALITY[o.q],R=Math.min(ENV.precip.radius[1],Math.max(ENV.precip.radius[0],o.dist*.18)),gy=H(o.focus.x,o.focus.z);
   for(const U of[rainU,snowU]){U.uCenter.value.set(o.focus.x,gy,o.focus.z);U.uTime.value=o.t;U.uR.value=R;U.uWind.value.set(o.wind*o.dx*4,o.wind*o.dz*4)}
   const nr=Math.floor(Q.rain*Math.min(1,o.rain)),ns=Math.floor(Q.snow*Math.min(1,o.snow));rain.visible=nr>8;rain.geometry.setDrawRange(0,nr*2);rainU.uCol.value.copy(o.color);rainU.uA.value=.3+.25*o.rain;rainU.uSpeed.value=26+8*o.rain;
   snow.visible=ns>8;snow.geometry.setDrawRange(0,ns);snowU.uScale.value=renderer.domElement.height/(2*Math.tan(o.fov*Math.PI/360));
   // éclaboussures : petits flashs au sol près du point regardé
   splash.visible=Q.splash>0&&o.rain>.12;if(splash.visible){const k=Math.min(8,o.rain*Q.splash*o.dt*1.6);for(let i=0;i<k;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*Math.min(R,50),x=o.focus.x+Math.cos(a)*r,z=o.focus.z+Math.sin(a)*r;sp.set([x,H(x,z)+.08,z],si*3);age[si]=0;si=(si+1)%Q.splash}
    for(let i=0;i<NS;i++){age[i]+=o.dt;const v=Math.max(0,1-age[i]/.3)*.8;sc[i*3]=sc[i*3+1]=sc[i*3+2]=v;if(v===0)sp[i*3+1]=-9999}sg.attributes.position.needsUpdate=true;sg.attributes.color.needsUpdate=true;sg.setDrawRange(0,Q.splash)}
   if(o.bolt&&o.bolt!==lastBolt){makeBolt(o.bolt.x+o.focus.x,o.bolt.z+o.focus.z);lastBolt=o.bolt}if(!o.bolt)lastBolt=null;
   bolt.visible=o.flash>.06;bolt.material.opacity=Math.min(1,o.flash*1.4)},
  stats(){return{rain:rain.visible?rain.geometry.drawRange.count/2:0,snow:snow.visible?snow.geometry.drawRange.count:0}}}}
