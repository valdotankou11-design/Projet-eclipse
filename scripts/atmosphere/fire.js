// Foudre, feu et état de la végétation. Chaque arbre a un état : intact → frappé/roussi ou en feu → brûlé (tronc carbonisé) → souche et cendres → disparu → jeune pousse → intact.
// Un incident de foudre ne peut jamais brûler plus de ENV.fire.max (5) arbres, arbre initial compris : la limite est tenue par l'incident, pas par l'arbre.
// La propagation est probabilistique (distance, vent, humidité, pluie) ; la pluie peut éteindre. Les états sont sérialisables et progressent même hors ligne (persistance).
import * as THREE from 'three';
import {H} from '../world/worldData.js';
import {MODELS as M} from '../environment/models.js';
import {ENV} from './settings.js';
export const ST={INTACT:0,SCORCHED:1,BURNING:2,BURNT:3,STUMP:4,CLEARED:5,SAPLING:6};
const HF={pineTall:2.2,pineYoung:1.2,oakGreen:1.6,oakAutumn:1.6,birch:1.6,ancient:2.4,magical:1.3},EXPO={pineTall:1.4,pineYoung:.6,oakGreen:1,oakAutumn:1,birch:1,ancient:2,magical:1.2};
const ZERO=new THREE.Matrix4().makeScale(0,0,0),CELL=12,idOf=t=>`${t.v}:${Math.round(t.x)},${Math.round(t.z)}`;
const FXV=`attribute float aA,aS;attribute vec3 aC;uniform float uScale;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aS*uScale/max(-mv.z,1.),1.,70.);vA=aA;vC=aC;}`;
const FXF=`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=1.-smoothstep(0.,.5,d);gl_FragColor=vec4(vC,a*vA);}`;
function fx(scene,n,blend){const pos=new Float32Array(n*3),A=new Float32Array(n),S=new Float32Array(n),C=new Float32Array(n*3),g=new THREE.BufferGeometry(),U={uScale:{value:600}};
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aA',new THREE.BufferAttribute(A,1));g.setAttribute('aS',new THREE.BufferAttribute(S,1));g.setAttribute('aC',new THREE.BufferAttribute(C,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
 const pts=new THREE.Points(g,new THREE.ShaderMaterial({vertexShader:FXV,fragmentShader:FXF,uniforms:U,transparent:true,depthWrite:false,blending:blend,fog:false}));pts.frustumCulled=false;scene.add(pts);
 return{pts,g,pos,A,S,C,U,n,life:new Float32Array(n),age:new Float32Array(n).fill(9),vel:new Float32Array(n*3),i:0,
  emit(x,y,z,vx,vy,vz,life,size,r,gr,b){const k=this.i;this.i=(k+1)%n;pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;this.vel[k*3]=vx;this.vel[k*3+1]=vy;this.vel[k*3+2]=vz;this.life[k]=life;this.age[k]=0;S[k]=size;C[k*3]=r;C[k*3+1]=gr;C[k*3+2]=b},
  step(dt,grow,fade){for(let k=0;k<n;k++){if(this.age[k]>=this.life[k]){A[k]=0;continue}this.age[k]+=dt;const f=this.age[k]/this.life[k];pos[k*3]+=this.vel[k*3]*dt;pos[k*3+1]+=this.vel[k*3+1]*dt;pos[k*3+2]+=this.vel[k*3+2]*dt;A[k]=fade(f);S[k]*=1+grow*dt}
   g.attributes.position.needsUpdate=g.attributes.aA.needsUpdate=g.attributes.aS.needsUpdate=g.attributes.aC.needsUpdate=true}}}
function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
export function createFire(scene,trees,renderer){const F=ENV.fire,grid=new Map(),active=new Set(),incidents=[];let incId=0,time=0,seq=0;
 const key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);for(const t of trees){t.st=ST.INTACT;t.tS=0;t.id=idOf(t);const k=key(t.x,t.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)}
 const byId=new Map(trees.map(t=>[t.id,t])),near=(x,z,r)=>{const o=[],c=Math.ceil(r/CELL);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const l=grid.get((Math.floor(x/CELL)+i)+','+(Math.floor(z/CELL)+j));if(l)for(const t of l)if(Math.hypot(t.x-x,t.z-z)<=r)o.push(t)}return o};
 const charMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),sapMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),scorchMat=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,color:0x8a7a70});
 const flames=fx(scene,520,THREE.AdditiveBlending),smoke=fx(scene,260,THREE.NormalBlending);
 const lightG=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),lightM=new THREE.MeshBasicMaterial({map:glowTex(),color:0xff7a28,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.9}),lights=new THREE.InstancedMesh(lightG,lightM,8),Dm=new THREE.Object3D();lights.frustumCulled=false;lights.count=0;scene.add(lights);
 function hide(t){if(!t.im)return;if(!t.m0){t.m0=new THREE.Matrix4();t.im.getMatrixAt(t.i,t.m0)}t.im.setMatrixAt(t.i,ZERO);t.im.instanceMatrix.needsUpdate=true}
 function show(t){if(t.im&&t.m0){t.im.setMatrixAt(t.i,t.m0);t.im.instanceMatrix.needsUpdate=true}}
 function proxy(t,geo,mat,sc){if(t.mesh){scene.remove(t.mesh);if(t.mat&&t.mat!==charMat&&t.mat!==sapMat&&t.mat!==scorchMat)t.mat.dispose()}t.mat=mat;if(!geo){t.mesh=null;return}const m=new THREE.Mesh(geo,mat);m.position.set(t.x,t.y,t.z);m.scale.setScalar(sc);m.rotation.y=t.c*6.283;m.castShadow=m.receiveShadow=true;scene.add(m);t.mesh=m}
 function setState(t,s){t.st=s;t.tS=0;const sc=t.s,hf=HF[t.v]||1.6;
  if(s===ST.INTACT){proxy(t,null,null);show(t);active.delete(t);t.inc=null;t.partial=false}
  else{active.add(t);hide(t);
   if(s===ST.SCORCHED)proxy(t,M[t.v],scorchMat,sc);
   else if(s===ST.BURNING)proxy(t,M[t.v],new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0xff5a10,emissiveIntensity:.55}),sc);
   else if(s===ST.BURNT)proxy(t,M.burnt,charMat,sc*hf);
   else if(s===ST.STUMP)proxy(t,M.charStump,charMat,sc*1.2);
   else if(s===ST.CLEARED){/* la souche s'efface progressivement (voir update) */}
   else if(s===ST.SAPLING)proxy(t,M[t.v],sapMat,sc*.12)}}
 function ignite(t,inc){if(t.st!==ST.INTACT&&t.st!==ST.SCORCHED)return false;if(inc.count>=F.max)return false;inc.count++;inc.trees.push(t.id);t.inc=inc;setState(t,ST.BURNING);return true}
 function newIncident(){const inc={id:++incId,count:0,trees:[]};incidents.push(inc);return inc}
 const api={ST,trees,
  // foudre sur un arbre : s'enflamme selon l'humidité et la pluie (ou force=true pour les tests)
  strike(t,{force=false,wet=0,rain=0}={}){if(t.st!==ST.INTACT)return null;const inc=newIncident(),p=Math.min(1,Math.max(0,F.ignite*(1-wet*.8)*(1-rain*.7)));
   if(force||Math.random()<p){ignite(t,inc);return{tree:t,incident:inc,burning:true}}setState(t,ST.SCORCHED);return{tree:t,incident:inc,burning:false}},
  // choisit un arbre plausible près du point visé (les arbres hauts et exposés attirent la foudre) ; renvoie null si aucun
  pick(x,z,r=60){const c=near(x,z,r).filter(t=>t.st===ST.INTACT);if(!c.length)return null;const w=c.map(t=>(EXPO[t.v]||1)*t.s*(1+Math.max(0,t.y)*.02));let a=Math.random()*w.reduce((p,q)=>p+q,0);for(let i=0;i<c.length;i++){a-=w[i];if(a<=0)return c[i]}return c[c.length-1]},
  nearest(x,z,r=140){let b=null,d=1e9;for(const t of near(x,z,r)){if(t.st!==ST.INTACT)continue;const e=Math.hypot(t.x-x,t.z-z);if(e<d){d=e;b=t}}return b},
  // avance la simulation (dt en secondes de simulation) ; env : {rain, wind, wx, wz, wetAt(x,z)}
  update(dt,env,realDt,cam,fov){time+=realDt;const rain=env.rain||0;
   for(const t of active){t.tS+=dt;const s=t.st;
    if(s===ST.SCORCHED&&t.tS>F.scarDecay)setState(t,ST.INTACT);
    else if(s===ST.BURNING){if(t.tS>F.burn||(t.partial&&t.tS>F.burn*.35))setState(t,ST.BURNT);else if(rain>.5&&Math.random()<dt*.05*rain){t.partial=true}}
    else if(s===ST.BURNT&&t.tS>F.burnt)setState(t,ST.STUMP);
    else if(s===ST.STUMP&&t.tS>F.collapse)setState(t,ST.CLEARED);
    else if(s===ST.CLEARED){if(t.mesh){const k=1-t.tS/F.clear;if(k<=0)proxy(t,null,null);else t.mesh.scale.setScalar(Math.max(.001,t.s*1.2*k))}if(t.tS>F.regenDelay)setState(t,ST.SAPLING)}
    else if(s===ST.SAPLING){const k=Math.min(1,t.tS/F.grow);if(t.mesh)t.mesh.scale.setScalar(t.s*(.12+.88*k));if(k>=1)setState(t,ST.INTACT)}
    if(t.st===ST.BURNING&&t.inc&&t.tS>4){ // propagation limitée : voisins proches, vent, humidité ; jamais au-delà de 5 arbres pour l'incident
     if(t.inc.count<F.max)for(const n of near(t.x,t.z,F.radius)){if(n===t||n.st!==ST.INTACT)continue;const d=Math.hypot(n.x-t.x,n.z-t.z)||1,wd=Math.max(0,((n.x-t.x)*(env.wx||0)+(n.z-t.z)*(env.wz||0))/d),wet=env.wetAt?env.wetAt(n.x,n.z):0;
      const p=F.spread*dt*(1+(env.wind||0)*1.5*wd)*(1-wet*.8)*(1-Math.min(1,rain)*.9)*(1-d/F.radius*.5);if(Math.random()<p&&!ignite(n,t.inc))break}}}
   // effets visuels : flammes, fumée, braises, lumière orangée
   const sc=fov?renderer.domElement.height/(2*Math.tan(fov*Math.PI/360)):600;flames.U.uScale.value=smoke.U.uScale.value=sc;let li=0;
   for(const t of active){const s=t.st;if(s===ST.BURNING){const p=t.tS/F.burn,h=(4+3*(1-p))*t.s*(HF[t.v]>1.8?1.2:1),r=1.6*t.s,rate=Math.min(40,26*(1-p*.5)*Math.min(1.5,t.s));
     t.mat.color.setRGB(1-.65*p,.62-.42*p,.42-.3*p);t.mat.emissiveIntensity=(.5*(1-p*.6))*(.8+.2*Math.sin(time*18+t.x));
     for(let e=0;e<rate*realDt+Math.random();e++){const a=Math.random()*6.283,q=Math.random()*r;flames.emit(t.x+Math.cos(a)*q,t.y+h*(.3+Math.random()*.6),t.z+Math.sin(a)*q,(Math.random()-.5)*.6+(env.wx||0)*.8,1.6+Math.random()*1.6,(Math.random()-.5)*.6+(env.wz||0)*.8,.7+Math.random()*.7,(.9+Math.random()*1.2)*t.s,1,.45+Math.random()*.3,.1)}
     if(Math.random()<realDt*7)smoke.emit(t.x+(Math.random()-.5)*r,t.y+h,t.z+(Math.random()-.5)*r,(env.wx||0)*1.5+(Math.random()-.5)*.4,1.4+Math.random(),(env.wz||0)*1.5+(Math.random()-.5)*.4,3.2+Math.random()*2.5,1.8*t.s,.32,.3,.29)}
    else if(s===ST.SCORCHED){if(Math.random()<realDt*2)smoke.emit(t.x,t.y+3*t.s,t.z,(env.wx||0),1.2,(env.wz||0),2.4,1.2,.4,.4,.4)}
    else if(s===ST.BURNT){if(Math.random()<realDt*3)smoke.emit(t.x,t.y+3*t.s*(HF[t.v]||1.6)*.8,t.z,(env.wx||0)*1.2,1.1,(env.wz||0)*1.2,3,1.2*t.s,.36,.35,.34);if(Math.random()<realDt*4)flames.emit(t.x+(Math.random()-.5)*.5,t.y+(.4+Math.random()*1.6)*t.s,t.z+(Math.random()-.5)*.5,0,.5,0,.8,.45*t.s,1,.4,.1)}
    if((s===ST.BURNING||s===ST.BURNT)&&li<8){const f=s===ST.BURNING?1:.35*Math.max(0,1-t.tS/F.burnt);if(f>.02){Dm.position.set(t.x,t.y+.2,t.z);const r=(5+Math.sin(time*9+t.z)*.7)*t.s*(s===ST.BURNING?1.3:.8);Dm.scale.set(r,1,r);Dm.updateMatrix();lights.setMatrixAt(li++,Dm.matrix)}}}
   lights.count=li;lights.instanceMatrix.needsUpdate=true;flames.step(realDt,.4,f=>Math.sin(Math.PI*Math.min(1,f*1.1))*.9);smoke.step(realDt,.35,f=>.5*(1-f)*Math.min(1,f*6))},
  burning(){let n=0;for(const t of active)if(t.st===ST.BURNING)n++;return n},
  stats(){const c=[0,0,0,0,0,0,0];for(const t of trees)c[t.st]++;return{counts:c,incidents:incidents.map(i=>({id:i.id,count:i.count})),active:active.size}},
  get incidents(){return incidents},
  // proximité du feu pour le son
  fireLevel(x,z){let l=0;for(const t of active)if(t.st===ST.BURNING){const d=Math.hypot(t.x-x,t.z-z);l=Math.max(l,1-Math.min(1,d/70))}return l},
  serialize(){return{inc:incidents.map(i=>({id:i.id,count:i.count})),trees:[...active].map(t=>({id:t.id,st:t.st,tS:Math.round(t.tS*10)/10,inc:t.inc?t.inc.id:0,p:t.partial?1:0}))}},
  restore(d,elapsed=0){if(!d)return 0;const map=new Map();for(const i of d.inc||[]){map.set(i.id,{id:i.id,count:i.count,trees:[]});incidents.push(map.get(i.id));incId=Math.max(incId,i.id)}
   let n=0;for(const r of d.trees||[]){const t=byId.get(r.id);if(!t)continue;setState(t,r.st);t.tS=r.tS;t.inc=map.get(r.inc)||null;t.partial=!!r.p;n++}
   // temps écoulé hors ligne : les états progressent (sans propagation ni foudre)
   let left=Math.min(elapsed,F.regenDelay+F.grow+600);while(left>0){const st=Math.min(5,left);left-=st;api.update(st,{rain:0,wind:0},0);}return n},
  reset(){for(const t of [...active])setState(t,ST.INTACT);incidents.length=0},
  // test : frappe l'arbre intact le plus proche du point (ignition forcée)
  testStrike(x,z,{force=true}={}){const t=api.nearest(x,z,200);return t?api.strike(t,{force}):null}};
 return api}
