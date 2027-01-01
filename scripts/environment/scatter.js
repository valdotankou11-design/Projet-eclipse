// Outils de répartition : analyse du terrain, placement sans flottement, instances par blocs (distance d’affichage).
import * as THREE from 'three';
import {fbm,sm} from '../world/noise.js';
import {SIZE,SITES,H,slope,pathD,siteD} from '../world/worldData.js';
function seeded(a){return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export const rnd=seeded(20261219); // même monde à chaque chargement
const T=SITES[3],DJ=SITES[5];
// Caractéristiques d’un point : altitude, forêt, plaine, zone humide, zone mystérieuse...
export function sample(x,z,riverX){const h=H(x,z),dr=x-riverX(z);
 const alt=sm(20,44,h),forest=sm(.4,.55,fbm(x*.02+7,z*.02,3))*(1-alt),wet=Math.exp(-dr*dr/676)*sm(6,2.5,h);
 const my=Math.max(sm(.6,.72,fbm(x*.017+40,z*.017-20,3)),.9*Math.exp(-((x-T.x)**2+(z-T.z)**2)/3600),.7*Math.exp(-((x-DJ.x)**2+(z-DJ.z)**2)/2500))*(1-alt);
 return{h,alt,forest,wet,my,plain:(1-forest)*(1-alt),sl:slope(x,z),pd:pathD(x,z),sd:siteD(x,z)}}
import {riverX} from '../world/worldData.js';
export const river=()=>{const z=(rnd()-.5)*SIZE*.9;return[riverX(z)+(rnd()-.5)*36,z]};
// Placement : test(s,x,z) renvoie 0 (refus) ou {s:échelle, v:variante, sink:enfoncement}. Le pied suit le point le plus bas : rien ne flotte.
export function place(n,tries,rad,test,gen){const out=[],K=(SIZE/450)**2;if(!gen){n=Math.round(n*K*.85);tries=Math.round(tries*K)}else tries=Math.round(tries*1.5); // le monde est plus grand : même densité
 
 for(let i=0;i<tries&&out.length<n;i++){const[x,z]=gen?gen():[(rnd()-.5)*SIZE*.97,(rnd()-.5)*SIZE*.97],r=test(sample(x,z,riverX),x,z);if(!r)continue;
  const k=r.s??1,q=rad*k;out.push({x,z,s:k,v:r.v,c:rnd(),r:rnd(),y:Math.min(H(x,z),H(x+q,z),H(x-q,z),H(x,z+q),H(x,z-q))-(r.sink??.05)*k})}
 return out}
export const MAT=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),GLOW=new THREE.MeshBasicMaterial({vertexColors:true});
const DETAIL=[],D=new THREE.Object3D(),C=new THREE.Color();
// Crée des InstancedMesh (1 appel de rendu par variante/bloc). chunk+range : bloc visible seulement près de la caméra.
export function spawn(scene,geo,items,o={}){const{mat=MAT,chunk=0,range=0,fn,reg}=o,groups=new Map();
 for(const t of items){const k=chunk?Math.floor(t.x/chunk)+','+Math.floor(t.z/chunk):'a';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t)}
 for(const g of groups.values()){const im=new THREE.InstancedMesh(geo,mat,g.length);
  g.forEach((t,i)=>{D.position.set(t.x,t.y,t.z);D.scale.setScalar(t.s);D.rotation.set(0,t.c*6.283,0);if(fn)fn(t,D);D.updateMatrix();im.setMatrixAt(i,D.matrix);if(reg)reg(t,im,i);
   const v=.86+t.r*.26;im.setColorAt(i,C.setRGB(v,v,v*(.96+t.c*.08)))});
  im.castShadow=!range&&mat===MAT;im.receiveShadow=true;scene.add(im);if(range){let cx=0,cz=0;g.forEach(t=>{cx+=t.x;cz+=t.z});DETAIL.push({im,x:cx/g.length,z:cz/g.length,r:range+chunk*.75})}}}
export function updateDetail(p){for(const d of DETAIL)d.im.visible=Math.hypot(p.x-d.x,p.z-d.z)<d.r}
