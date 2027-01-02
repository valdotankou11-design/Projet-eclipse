// Pluie et neige sur TOUT le monde visible : trois couches autour du point regardé (proche, moyenne, lointaine) ; la couche lointaine couvre la zone vue
// depuis une caméra haute et dessine des traînées/flocons dont la taille à l'écran reste visible quelle que soit la distance. Les gouttes restent fixes dans le monde
// quand la caméra bouge. Tout l'animation se calcule dans le shader ; le nombre de gouttes suit l'intensité (bruine à torrentielle) et la qualité.
import * as THREE from 'three';
import {H} from '../world/worldData.js';
import {ENV,QUALITY} from './settings.js';
const RV=`attribute vec4 aR;uniform vec3 uCenter,uCam;uniform float uTime,uR,uH,uBase,uSpeed,uLen,uPix,uScale;uniform vec2 uWind;varying float vA;
void main(){float tile=2.*uR;vec2 xz=aR.xz*tile;xz=uCenter.xz-uR+mod(xz-uCenter.xz+uR,tile);float fall=fract(aR.y-uTime*uSpeed/uH*(.85+.3*aR.x));
 vec3 head=vec3(xz.x,uBase+fall*uH,xz.y);float dist=length(head-uCam);float len=max(uLen,uPix*dist/uScale);
 vec3 vel=normalize(vec3(uWind.x*.35,-1.,uWind.y*.35));vec3 pos=head-vel*len*aR.w;
 float edge=1.-smoothstep(.7,1.,length(xz-uCenter.xz)/uR);float vf=smoothstep(0.,.08,fall)*(1.-smoothstep(.9,1.,fall));
 vA=edge*vf*smoothstep(2.,9.,dist);gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`;
const RF=`uniform vec3 uCol;uniform float uA;varying float vA;void main(){gl_FragColor=vec4(uCol,uA*vA);}`;
const SV=`attribute vec4 aR;uniform vec3 uCenter,uCam;uniform float uTime,uR,uH,uBase,uSize,uScale,uMin,uMax;uniform vec2 uWind;varying float vA;
void main(){float tile=2.*uR;vec2 xz=aR.xz*tile;xz=uCenter.xz-uR+mod(xz-uCenter.xz+uR,tile);float fall=fract(aR.y-uTime*(1.1+aR.w*.9)/uH);
 xz+=vec2(sin(uTime*.7+aR.w*40.),cos(uTime*.6+aR.x*30.))*(.8+aR.w*1.4)+uWind*(1.-fall)*uH*.05;vec3 p=vec3(xz.x,uBase+fall*uH,xz.y);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float dist=length(p-uCam);gl_PointSize=clamp(uSize*(.6+aR.w*1.2)*uScale/max(dist,1.),uMin,uMax);
 vA=(1.-smoothstep(.7,1.,length(xz-uCenter.xz)/uR))*smoothstep(0.,.05,fall)*smoothstep(1.5,6.,dist);}`;
const SF=`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.12,.5,d);gl_FragColor=vec4(.96,.98,1.,a*vA*.95);}`;

const VV=`void main(){gl_Position=vec4(position.xy,0.,1.);}`;
const VF=`uniform float uS,uSlant,uAmt,uA;uniform vec3 uPh,uCol;
float hh(float n){return fract(sin(n*12.9898)*43758.5453);}
float lay(vec2 fc,float cell,float period,float ph,float dens,float seed){vec2 p=fc;p.x+=p.y*uSlant;float c=floor(p.x/cell);if(hh(c*1.31+seed)>dens)return 0.;
 float dx=(fract(p.x/cell)-.5)*cell;float lx=1.-smoothstep(.45*uS,1.5*uS,abs(dx));float f=fract(p.y/period+ph+hh(c*2.7+seed)*40.);float la=f<.3?1.-f/.3:0.;return lx*la;}
void main(){vec2 fc=gl_FragCoord.xy;float d=clamp(uAmt,0.,1.);
 float a=lay(fc,46.*uS,420.*uS,uPh.x,d*.55,1.)+.8*lay(fc,30.*uS,260.*uS,uPh.y,d*.75,7.)+.6*lay(fc,20.*uS,160.*uS,uPh.z,d*.95,13.);
 gl_FragColor=vec4(uCol,clamp(a,0.,1.)*uA);}`;
function attrs(n,per){const g=new THREE.BufferGeometry(),a=new Float32Array(n*per*4),p=new Float32Array(n*per*3);
 for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random(),w=Math.random();for(let k=0;k<per;k++){const j=(i*per+k)*4;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=per===2?k:w}}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aR',new THREE.BufferAttribute(a,4));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);return g}
export function createPrecip(scene,renderer){const P=ENV.precip,HQ=QUALITY.high,layers=[];
 const shared={uCenter:{value:new THREE.Vector3()},uCam:{value:new THREE.Vector3()},uTime:{value:0},uWind:{value:new THREE.Vector2()},uScale:{value:600}};
 for(let L=0;L<3;L++){const rainU={...shared,uR:{value:P.near[1]},uH:{value:P.height[L]},uBase:{value:0},uSpeed:{value:30},uLen:{value:1.7},uPix:{value:P.pix[L]},uCol:{value:new THREE.Color(.72,.8,.9)},uA:{value:.4}},
   snowU={...shared,uR:{value:P.near[1]},uH:{value:P.height[L]},uBase:{value:0},uSize:{value:[.1,.2,.55][L]},uMin:{value:[2.4,2.6,3.2][L]},uMax:{value:[8,7,6][L]}};
  const rain=new THREE.LineSegments(attrs(Math.ceil(HQ.rain*P.share[L]),2),new THREE.ShaderMaterial({vertexShader:RV,fragmentShader:RF,uniforms:rainU,transparent:true,depthWrite:false,fog:false})),
   snow=new THREE.Points(attrs(Math.ceil(HQ.snow*P.share[L]),1),new THREE.ShaderMaterial({vertexShader:SV,fragmentShader:SF,uniforms:snowU,transparent:true,depthWrite:false,fog:false}));
  rain.frustumCulled=snow.frustumCulled=false;rain.visible=snow.visible=false;scene.add(rain,snow);layers.push({rain,snow,rainU,snowU})}
 const NS=HQ.splash,sp=new Float32Array(NS*3),sc=new Float32Array(NS*3),age=new Float32Array(NS).fill(9),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));sg.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const splash=new THREE.Points(sg,new THREE.PointsMaterial({size:2.6,sizeAttenuation:false,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));splash.frustumCulled=false;scene.add(splash);let si=0;
 const NB=64,bp=new Float32Array(NB*6),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));bg.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const bolt=new THREE.LineSegments(bg,new THREE.LineBasicMaterial({color:0xd8e4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
 function makeBolt(bx,bz){const gy=H(bx,bz);let n=0;const seg=(a,b)=>{if(n<NB){bp.set([a[0],a[1],a[2],b[0],b[1],b[2]],n*6);n++}};let prev=[bx+(Math.random()-.5)*50,gy+280,bz+(Math.random()-.5)*50];const N=22,branch=[];
  for(let i=1;i<=N;i++){const t=i/N,p=[bx+(Math.random()-.5)*26*(1-t),gy+280*(1-t),bz+(Math.random()-.5)*26*(1-t)];seg(prev,p);if(i>5&&i<18&&Math.random()<.18)branch.push(p);prev=p}
  for(const b of branch){let q=b;for(let k=0;k<4;k++){const r=[q[0]+(Math.random()-.5)*30,q[1]-14-Math.random()*10,q[2]+(Math.random()-.5)*30];seg(q,r);q=r}}
  for(let i=n;i<NB;i++)bp.set([0,-9999,0,0,-9999,0],i*6);bg.attributes.position.needsUpdate=true}
 const veilU={uS:{value:1},uSlant:{value:.1},uAmt:{value:0},uA:{value:.5},uPh:{value:new THREE.Vector3()},uCol:{value:new THREE.Color(.8,.86,.95)}},WHITE=new THREE.Color(1,1,1),
  veil=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:VV,fragmentShader:VF,uniforms:veilU,transparent:true,depthTest:false,depthWrite:false,fog:false}));
 veil.frustumCulled=false;veil.renderOrder=999;veil.visible=false;scene.add(veil);
 let lastBolt=null,cnt={rain:0,snow:0},coverage={rain:0,snow:0};
 return{update(o){const Q=QUALITY[o.q],gy=H(o.focus.x,o.focus.z),scale=renderer.domElement.height/(2*Math.tan(o.fov*Math.PI/360)),i1=Math.min(1,o.rain/1.1),dist=o.dist;
   const radii=[Math.min(P.near[1],Math.max(P.near[0],dist*.18)),Math.min(P.mid[1],Math.max(P.mid[0],dist*.55)),Math.min(P.far[1],Math.max(P.far[0],dist*1.1))];
   let tr=0,ts=0;coverage.rain=coverage.snow=0;
   layers.forEach((l,L)=>{const R=radii[L],base=gy-(L===2?25:8);
    for(const U of[l.rainU,l.snowU]){U.uCenter.value.set(o.focus.x,gy,o.focus.z);U.uCam.value.copy(o.cam);U.uTime.value=o.t;U.uR.value=R;U.uBase.value=base;U.uWind.value.set(o.wind*o.dx*4,o.wind*o.dz*4);U.uScale.value=scale}
    const nr=Math.floor(Q.rain*P.share[L]*i1),ns=Math.floor(Q.snow*P.share[L]*Math.min(1,o.snow));
    l.rain.visible=nr>6;l.rain.geometry.setDrawRange(0,nr*2);l.rainU.uCol.value.copy(o.color);l.rainU.uSpeed.value=20+16*o.rain;l.rainU.uLen.value=(.7+1.5*o.rain)*(L===0?1:1.2);l.rainU.uA.value=[.2+.32*o.rain,.14+.2*o.rain,.1+.14*o.rain][L];
    l.snow.visible=ns>6;l.snow.geometry.setDrawRange(0,ns);l.snowU.uMin.value=[2.4,2.6,3.2][L];tr+=l.rain.visible?nr:0;ts+=l.snow.visible?ns:0;if(l.rain.visible)coverage.rain=Math.max(coverage.rain,R);if(l.snow.visible)coverage.snow=Math.max(coverage.snow,R)});
   cnt.rain=tr;cnt.snow=ts;
   // voile de pluie en espace écran : visible partout où la caméra regarde, quelle que soit la distance (indépendant de la qualité)
   veil.visible=o.rain>.03;if(veil.visible){veilU.uS.value=Math.max(.8,renderer.domElement.height/1080);veilU.uSlant.value=.04+.16*Math.min(1,o.wind);veilU.uAmt.value=Math.min(1,o.rain/1.1);veilU.uA.value=.32+.3*Math.min(1,o.rain);
    veilU.uPh.value.set((o.t*5.714)%1,(o.t*6.538)%1,(o.t*6.875)%1);veilU.uCol.value.copy(o.color).lerp(WHITE,.3)}
   // éclaboussures près du point regardé
   splash.visible=Q.splash>0&&o.rain>.12;if(splash.visible){const k=Math.min(8,o.rain*Q.splash*o.dt*1.6);for(let i=0;i<k;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*Math.min(radii[0],50),x=o.focus.x+Math.cos(a)*r,z=o.focus.z+Math.sin(a)*r;sp.set([x,H(x,z)+.08,z],si*3);age[si]=0;si=(si+1)%Q.splash}
    for(let i=0;i<NS;i++){age[i]+=o.dt;const v=Math.max(0,1-age[i]/.3)*.8;sc[i*3]=sc[i*3+1]=sc[i*3+2]=v;if(v===0)sp[i*3+1]=-9999}sg.attributes.position.needsUpdate=true;sg.attributes.color.needsUpdate=true;sg.setDrawRange(0,Q.splash)}
   if(o.bolt&&o.bolt!==lastBolt){makeBolt(o.bolt.x,o.bolt.z);lastBolt=o.bolt}if(!o.bolt)lastBolt=null;bolt.visible=o.flash>.06;bolt.material.opacity=Math.min(1,o.flash*1.4)},
  stats(){return{rain:cnt.rain,snow:cnt.snow,rainRadius:coverage.rain,snowRadius:coverage.snow,veil:veil.visible}}}}
