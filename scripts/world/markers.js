// Repères visuels des emplacements libres (désactivables).
import * as THREE from 'three';
import {SITES} from './worldData.js';
export function createMarkers(scene){const grp=new THREE.Group();scene.add(grp);
SITES.forEach(s=>{if(s.hidden)return;const c=new THREE.Color(s.c);
const ring=new THREE.Mesh(new THREE.RingGeometry(s.r-.6,s.r,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.position.set(s.x,s.y+.3,s.z);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,40,8,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,depthWrite:false}));beam.position.set(s.x,s.y+20,s.z);
const cn=document.createElement('canvas');cn.width=320;cn.height=64;const g=cn.getContext('2d');g.font='bold 30px system-ui';g.textAlign='center';
g.fillStyle='rgba(10,16,30,.7)';g.fillRect(0,8,320,48);g.fillStyle='#fff';g.fillText(s.n,160,44);
const tex=new THREE.CanvasTexture(cn);tex.colorSpace=THREE.SRGBColorSpace;
const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,fog:false}));sp.scale.set(30,6,1);sp.position.set(s.x,s.y+30,s.z);
grp.add(ring,beam,sp)});
return grp}
