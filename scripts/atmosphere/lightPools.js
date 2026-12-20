// Lueurs au sol : un disque lumineux (un seul objet 3D) sous chaque source de lumière logique, plus marqué la nuit. Aucune lumière dynamique.
import * as THREE from 'three';
import {H} from '../world/worldData.js';
import {loc} from '../buildings/structures.js';
import {ENV} from './settings.js';
const TCOL={forest:0x66e0ff,village:0xb48cff,east:0xffb35a};
function tex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)}
export function createPools(scene,{LAYOUT,PLACES,TELEPORTERS,POIS}){const L=[],add=(x,z,r,c,k=1,y)=>L.push({x,z,r,y:y??H(x,z)+.12,c:new THREE.Color(c).multiplyScalar(k)});
 for(const it of LAYOUT){const k=it.k;
  if(k==='lantern')add(it.x,it.z,5,0xffb866,.9);else if(k==='festivalPillar')add(it.x,it.z,7,0xffc870,1);else if(k==='fireRing')add(it.x,it.z,6.5,0xff9a52,1.1);else if(k==='well')add(it.x,it.z,9,0xffd7a0,.5);
  else if(k==='castle')for(const g of[-1,1]){const[x,z]=loc(it.x,it.z,it.ry,g*3.4,16.5);add(x,z,6,0xffb86b,1)}
  else if(k==='outpost'){const[x,z]=loc(it.x,it.z,it.ry,0,11);add(x,z,8,0xffb86b,.9)}
  else if(k==='sanctuary'){add(it.x,it.z,11,0xffe0a0,.8,it.y+1.25);for(const g of[-1,1]){let[x,z]=loc(it.x,it.z,it.ry,g*5.4,18.6);add(x,z,5,0xffa860,1);[x,z]=loc(it.x,it.z,it.ry,g*13.2,5);add(x,z,3,0xffa860,1,it.y+.65)}}
  else if(k==='relayHall')add(it.x,it.z,5,0xffc880,1,it.y+.45);
  else if(k==='monolith'||k==='observatory')add(it.x,it.z,k==='monolith'?10:7,0x7fd8ff,.7)}
 for(const t of TELEPORTERS)add(t.x,t.z,6.4,TCOL[t.variant]||0x66e0ff,1.1,t.y+1.62);
 for(const p of PLACES){if(p.type==='dungeon'||p.type==='cave'){const a=p.trigger;if(!a)continue;const d=p.type==='dungeon';add(a.x,a.z,d?9:5,p.id==='dungeon_ancient'?0xffb56b:p.variant==='magic'?0xb48cff:p.variant==='deep'?0x7fd8ff:0x9fb8d0,d?1:.5)}
  else if(p.id==='event_plaza')add(p.x,p.z,14,0xffd98a,.45,H(p.x,p.z)+.26)}
 for(const p of POIS)if(p.t==='rest')add(p.x,p.z,5,0xff9a52,.9);
 const mat=new THREE.MeshBasicMaterial({map:tex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:ENV.pools.day,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  im=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),mat,L.length),D=new THREE.Object3D();
 L.forEach((p,i)=>{D.position.set(p.x,p.y,p.z);D.scale.set(p.r,1,p.r);D.updateMatrix();im.setMatrixAt(i,D.matrix);im.setColorAt(i,p.c)});im.frustumCulled=false;scene.add(im);
 return{count:L.length,update(night){mat.opacity=ENV.pools.day+(ENV.pools.night-ENV.pools.day)*night}}}
