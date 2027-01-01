// Réactions de la végétation et des toits : gouttes qui tombent des feuilles et des gouttières tant que le feuillage est mouillé, feuilles qui tombent par vent modéré.
// Quelques dizaines de particules seulement, créées près du point regardé ; le nombre d'émissions suit l'humidité du feuillage lue dans la grille du sol.
import * as THREE from 'three';
import {H} from '../world/worldData.js';
const V=`attribute float aA,aS;attribute vec3 aC;uniform float uScale;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aS*uScale/max(-mv.z,1.),1.5,22.);vA=aA;vC=aC;}`;
const F=`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.15,.5,d);gl_FragColor=vec4(vC,a*vA);}`;
export function createVegetationFx(scene,renderer,{trees=[],BOXES=[],ground}){const N=110,pos=new Float32Array(N*3),A=new Float32Array(N),S=new Float32Array(N),Cc=new Float32Array(N*3),vel=new Float32Array(N*3),life=new Float32Array(N).fill(0),age=new Float32Array(N),kind=new Uint8Array(N);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aA',new THREE.BufferAttribute(A,1));g.setAttribute('aS',new THREE.BufferAttribute(S,1));g.setAttribute('aC',new THREE.BufferAttribute(Cc,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const U={uScale:{value:600}},pts=new THREE.Points(g,new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms:U,transparent:true,depthWrite:false,fog:false}));pts.frustumCulled=false;scene.add(pts);
 const grid=new Map(),K=20,key=(x,z)=>Math.floor(x/K)+','+Math.floor(z/K);for(const t of trees){const k=key(t.x,t.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)}
 const roofs=BOXES.filter(o=>o.b.it.k==='house').map(o=>o.b);let i0=0,acc=0,drips=0,leaves=0;
 const near=(x,z,r)=>{const o=[],c=Math.ceil(r/K);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const l=grid.get((Math.floor(x/K)+i)+','+(Math.floor(z/K)+j));if(l)for(const t of l)if(Math.hypot(t.x-x,t.z-z)<=r&&t.st!==2&&t.st!==3)o.push(t)}return o};
 const put=(x,y,z,vx,vy,vz,l,s,r,gg,b,kd)=>{const k=i0;i0=(i0+1)%N;pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;vel[k*3]=vx;vel[k*3+1]=vy;vel[k*3+2]=vz;life[k]=l;age[k]=0;S[k]=s;Cc[k*3]=r;Cc[k*3+1]=gg;Cc[k*3+2]=b;kind[k]=kd};
 return{count:()=>({drips,leaves}),update(dt,focus,fov,{wind,rain,day,forest}){U.uScale.value=renderer.domElement.height/(2*Math.tan(fov*Math.PI/360));acc+=dt;
   // émissions : seulement si le feuillage ou les toits sont mouillés et qu'il ne pleut pas trop fort (sous la pluie, c'est la pluie qui domine)
   const cell=ground&&ground.ready?ground.at(focus.x,focus.z):{leaf:0};const wetLeaf=cell.leaf*(rain>.6?.4:1);
   if(wetLeaf>.05){const n=wetLeaf*16*dt+Math.random();for(let e=0;e<n;e++){if(Math.random()<.7){const c=near(focus.x,focus.z,40);if(!c.length)continue;const t=c[Math.floor(Math.random()*c.length)],a=Math.random()*6.283,r=Math.random()*1.4*t.s;put(t.x+Math.cos(a)*r,t.y+(3+Math.random()*4)*t.s,t.z+Math.sin(a)*r,0,0,0,1.6,.1,.7,.85,1,0)}
     else if(roofs.length){const b=roofs[Math.floor(Math.random()*roofs.length)];if(Math.hypot(b.cx-focus.x,b.cz-focus.z)>45)continue;const s=Math.random()<.5?-1:1,e1=(Math.random()*2-1)*b.hx;const c=Math.cos(b.ry),sn=Math.sin(b.ry),lx=e1,lz=s*(b.hz+.2);put(b.cx+lx*c+lz*sn,b.it.y+3.3,b.cz-lx*sn+lz*c,0,0,0,1.4,.1,.7,.85,1,0)}}}
   // feuilles qui tombent : vent modéré, de jour, en forêt
   if(wind>.2&&day>.3&&forest>.3&&Math.random()<dt*(.4+wind*1.2)){const c=near(focus.x,focus.z,35);if(c.length){const t=c[Math.floor(Math.random()*c.length)];if(t.v!=='pineTall'&&t.v!=='pineYoung')put(t.x,t.y+(4+Math.random()*3)*t.s,t.z,wind*1.4,-.9,wind*.5,6,.16,Math.random()<.5?.85:.55,Math.random()<.5?.55:.7,.18,1)}}
   drips=0;leaves=0;for(let k=0;k<N;k++){if(age[k]>=life[k]){A[k]=0;continue}age[k]+=dt;const kd=kind[k];
    if(kd===0){vel[k*3+1]-=9*dt;drips++}else{vel[k*3]+=(Math.sin(age[k]*3+k)*.8)*dt;leaves++}
    pos[k*3]+=vel[k*3]*dt;pos[k*3+1]+=vel[k*3+1]*dt;pos[k*3+2]+=vel[k*3+2]*dt;const gy=H(pos[k*3],pos[k*3+2]);if(pos[k*3+1]<=gy){A[k]=0;age[k]=life[k];continue}A[k]=kd===0?.85:.95*Math.min(1,(1-age[k]/life[k])*4)}
   g.attributes.position.needsUpdate=g.attributes.aA.needsUpdate=g.attributes.aS.needsUpdate=g.attributes.aC.needsUpdate=true}}}
