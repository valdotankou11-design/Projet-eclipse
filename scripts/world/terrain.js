// Terrain coloré (herbe, sable, roche, neige, chemins) + eau.
import * as THREE from 'three';
import {sm,hash,fbm} from './noise.js';
import {SIZE,H,pathD} from './worldData.js';
export function buildTerrain(scene){
const geo=new THREE.PlaneGeometry(SIZE,SIZE,150,150);geo.rotateX(-Math.PI/2);
const P=geo.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,H(P.getX(i),P.getZ(i)));
geo.computeVertexNormals();
const N=geo.attributes.normal,col=new Float32Array(P.count*3),C=new THREE.Color();
const k=h=>new THREE.Color(h),g1=k(0x78b84c),g2=k(0x4a8a3a),sand=k(0xdccb8c),r1=k(0x8d8578),r2=k(0x5f5a58),snow=k(0xf3f6fb),dirt=k(0xb48f5c),forest=k(0x3d6a33),mud=k(0x6e6048);
for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),sl=1-N.getY(i),f=fbm(x*.03+3,z*.03,3);
C.copy(g1).lerp(g2,sm(.3,.7,fbm(x*.05,z*.05,2))).lerp(forest,sm(.55,.75,f)*.7);
C.lerp(sand,1-sm(.2,1,y));C.lerp(mud,(1-sm(-.3,.9,y))*.65); // berges humides
C.lerp(hash(x,z)>.5?r1:r2,Math.max(sm(.18,.38,sl),sm(32,48,y)));
C.lerp(snow,sm(72,90,y)*(1-sm(.3,.5,sl)*.5));
const pd=pathD(x,z);if(pd<4&&y>.5)C.lerp(dirt,(1-sm(1.6,4,pd))*(1-sm(.15,.3,sl)));
const j=.94+hash(x*3,z*3)*.12;col.set([C.r*j,C.g*j,C.b*j],i*3)}
geo.setAttribute('color',new THREE.BufferAttribute(col,3));
scene.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true})));
// Eau : reflets spéculaires + texture de rides qui défile lentement
const cn=document.createElement('canvas');cn.width=cn.height=128;const g=cn.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='rgba(120,150,170,.45)';g.lineWidth=2;
for(let i=0;i<26;i++){const y=Math.random()*128,x=Math.random()*128;g.beginPath();g.moveTo(x-22,y);g.quadraticCurveTo(x,y-5,x+22,y);g.stroke()}
const tex=new THREE.CanvasTexture(cn);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(60,60);tex.colorSpace=THREE.SRGBColorSpace;
const mat=new THREE.MeshPhongMaterial({color:0x2f93bd,map:tex,transparent:true,opacity:.82,shininess:100,specular:0xcfefff});
const water=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE).rotateX(-Math.PI/2),mat);water.position.y=-.2;scene.add(water);
return {water,waterMat:mat,waterTex:tex}}
