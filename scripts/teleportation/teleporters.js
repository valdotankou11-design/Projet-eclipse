// Installations de téléportation : base architecturale statique + dispositif central animé discrètement (anneaux, cristal, lucioles).
// Chaque installation a un identifiant, une destination (à définir), un état d’activation et une zone d’interaction : le système de voyage viendra plus tard.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {P,G} from '../environment/models.js';
import {GLOW} from '../environment/scatter.js';
import {piece,put,B,Y,stairs,BMAT} from '../buildings/kit.js';
import {boxRing,Rg} from '../buildings/kitSpecial.js';
export const TELEPORTERS=[];
const PI=Math.PI,TOP=1.55,CORE=3.3;
const PAL={forest:{glow:0x66e0ff,hi:0xcfffff,stone:0x56607a,stone2:0x7a86a4,metal:0x4fa59a},village:{glow:0xb48cff,hi:0xf0e0ff,stone:0x62587a,stone2:0x8a7fa8,metal:0xa58fd0},east:{glow:0xffb35a,hi:0xffe8b8,stone:0x5f5a58,stone2:0x8d857c,metal:0xc99a4a}};
export function teleporterBase(variant='forest'){const p=PAL[variant],c=piece(),R=6;
 c.s.push(Y(0x3a4256,0,-1.7,0,R+1.2,4,12,p.stone),Y(p.stone,0,.22,0,R+.8,.45,12,p.stone2),Y(p.stone,0,.9,0,R,1.3,12,p.stone2),Y(p.metal,0,TOP+.03,0,R+.05,.1,12));
 for(let k=0;k<4;k++){const a=k*PI/2;put(c,stairs(3,3.2,p.stone,p.stone2,.52,.75),Math.cos(a)*R,0,Math.sin(a)*R,Math.atan2(Math.cos(a),Math.sin(a)))}
 const y=TOP+.06;c.g.push(Rg(R-.9,R-.75,p.glow,y),Rg(3.1,3.22,p.glow,y),Rg(1.9,2,p.metal,y));
 for(let i=0;i<12;i++){const a=i/12*PI*2;c.g.push(B(i%3?p.metal:p.glow,Math.cos(a)*R*.65,y,Math.sin(a)*R*.65,.14,.03,.9,undefined,[0,PI/2-a,0]))}
 for(let i=0;i<6;i++){const a=i/6*PI*2+PI/6,x=Math.cos(a)*(R-.7),z=Math.sin(a)*(R-.7);c.s.push(Y(p.stone,x,TOP+2.6,z,.36,5.2,8,p.stone2),Y(p.metal,x,TOP+1.2,z,.44,.18,8),Y(p.metal,x,TOP+4.6,z,.44,.18,8),B(p.stone2,x,TOP+5.3,z,.8,.25,.8));
  c.g.push(P(new THREE.OctahedronGeometry(.3,0),p.glow,[x,TOP+5.85,z],[1,1.7,1],G,p.hi))}
 c.s.push(Y(p.stone,0,TOP+.6,0,1.5,1.2,12,p.stone2),Y(p.metal,0,TOP+1.25,0,1.6,.15,12));return c}
export function registerTeleporter(o){TELEPORTERS.push({destination:null,state:'inactive',platformR:6,...o,trigger:{x:o.x,z:o.z,y:o.y+TOP,r:2.6}});return o.id}
const ringGeo=(R,n,t,c1,c2,rotY=0)=>{const g=mergeGeometries(boxRing(R,n,t,c1,c2));g.rotateY(rotY);return g};
// construit les parties animées ; à appeler après le terrain
export function buildTeleporters(scene){for(const T of TELEPORTERS){const p=PAL[T.variant]||PAL.forest,grp=new THREE.Group();grp.position.set(T.x,T.y+TOP+CORE,T.z);grp.rotation.y=T.ry||0;
  const crystal=new THREE.Mesh(P(new THREE.OctahedronGeometry(1,0),p.glow,G,[.75,1.6,.75],G,p.hi),GLOW),a=new THREE.Mesh(ringGeo(2.3,28,.18,p.metal,p.stone2),BMAT),b=new THREE.Mesh(ringGeo(1.8,24,.16,p.metal,p.stone2,PI/2),BMAT);
  grp.add(crystal,a,b);scene.add(grp);
  const N=22,pos=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const motes=new THREE.Points(geo,new THREE.PointsMaterial({color:p.glow,size:2.4,sizeAttenuation:false,transparent:true,opacity:.75,fog:true}));motes.frustumCulled=false;scene.add(motes);
  Object.assign(T,{group:grp,crystal,ringA:a,ringB:b,motes,seed:Math.random()*6})}}
// animation légère : deux anneaux qui tournent lentement, cristal qui respire, quelques lucioles magiques
export function animateTeleporters(t){for(const T of TELEPORTERS){if(!T.group)continue;T.ringA.rotation.y=t*.35+T.seed;T.ringB.rotation.x=t*.5;T.crystal.rotation.y=t*.8;T.crystal.position.y=Math.sin(t*1.2+T.seed)*.12;
  const P2=T.motes.geometry.attributes.position,y0=T.y+TOP;for(let i=0;i<22;i++){const a=t*(.25+i%5*.06)+i*2.4+T.seed,r=2.6+(i%4)*.7;P2.setXYZ(i,T.x+Math.cos(a)*r,y0+1.2+((i*.37+t*.25)%1)*4.2,T.z+Math.sin(a)*r)}P2.needsUpdate=true}}
