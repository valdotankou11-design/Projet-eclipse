// Éléments de la Mission 1 conservés : cristaux magiques, menhirs de la téléportation, ouvertures de grottes.
import * as THREE from 'three';
import {SITES,H,pathD,siteD} from './worldData.js';
import {SIZE} from './worldData.js';
import {rnd,place,spawn} from '../environment/scatter.js';
export function buildLandmarks(scene){
 const oct=new THREE.OctahedronGeometry(1,0),cr=place(45,1200,.5,s=>s.h>.5&&s.pd>3&&s.sd>2?{s:.5+rnd()*.9,v:rnd()<.5?0:1,sink:-1.2}:0);
 [0x66e0ff,0xc08cff].forEach((c,i)=>spawn(scene,oct,cr.filter(t=>t.v===i),{mat:new THREE.MeshBasicMaterial({color:c}),fn:(t,d)=>{d.scale.set(t.s*.6,t.s*1.5,t.s*.6)}}));
 const s=SITES[3],mh=[];for(let i=0;i<8;i++){const a=i/8*6.283,x=s.x+Math.cos(a)*s.r*.8,z=s.z+Math.sin(a)*s.r*.8;mh.push({x,z,y:H(x,z)+2.4,s:1,c:rnd(),r:.5})}
 spawn(scene,new THREE.BoxGeometry(1.4,5,1),mh,{mat:new THREE.MeshLambertMaterial({color:0x9a9a92,flatShading:true}),fn:(t,d)=>d.rotation.set(.06,t.c*6,.05)});
}
