// Terrain coloré (herbe, sable, roche, neige, chemins) + eau.
import * as THREE from 'three';
import {sm,hash,fbm,clamp} from './noise.js';
import {HALF,MESH,H,riverX} from './worldData.js';
import {pathAt} from '../paths/network.js';
export function buildTerrain(scene){
const ax=[],oh=MESH/2-HALF;for(let x=-MESH/2;x<-HALF-.01;x+=oh/12)ax.push(x);for(let x=-HALF;x<HALF-.01;x+=3.2)ax.push(x);for(let x=HALF;x<=MESH/2+.01;x+=oh/12)ax.push(x);
const nn=ax.length,pos0=new Float32Array(nn*nn*3),idx=[];for(let i=0;i<nn;i++)for(let j=0;j<nn;j++){const k=(i*nn+j)*3;pos0[k]=ax[i];pos0[k+2]=ax[j]}
for(let i=0;i<nn-1;i++)for(let j=0;j<nn-1;j++){const a=i*nn+j,b=a+1,c=a+nn,d=c+1;idx.push(a,b,c,b,d,c)}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos0,3));geo.setIndex(idx);
const P=geo.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,H(P.getX(i),P.getZ(i)));
geo.computeVertexNormals();
const N=geo.attributes.normal,col=new Float32Array(P.count*3),surf=new Float32Array(P.count*4),C=new THREE.Color(); // surf : terre/boue, herbe, roche, pavés (réactions à la pluie et à la neige)
const k=h=>new THREE.Color(h),g1=k(0x78b84c),g2=k(0x4a8a3a),sand=k(0xdccb8c),r1=k(0x8d8578),r2=k(0x5f5a58),snow=k(0xf3f6fb),dirt=k(0xb48f5c),forest=k(0x3d6a33),mud=k(0x6e6048),grassP=k(0x93a55a),rockP=k(0x9a948a),gravel=k(0xa8a28e),cobble=k(0xa39a88),bed=k(0x1d4954),foam=k(0xe2ece6);
for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),sl=1-N.getY(i),f=fbm(x*.03+3,z*.03,3);let pmud=0,pcob=0;
C.copy(g1).lerp(g2,sm(.3,.7,fbm(x*.05,z*.05,2))).lerp(forest,sm(.55,.75,f)*.7);
C.lerp(sand,1-sm(.2,1,y));C.lerp(mud,(1-sm(-.3,.9,y))*.65); // berges humides
C.lerp(hash(x,z)>.5?r1:r2,Math.max(sm(.18,.38,sl),sm(32,48,y)));
C.lerp(snow,sm(72,90,y)*(1-sm(.3,.5,sl)*.5));
C.lerp(bed,sm(-.1,-2.4,y)*.9);C.lerp(foam,(1-sm(0,.34,Math.abs(y+.2)))*.55); // profondeur de l'eau et liseré d'écume sur les berges
const pa=pathAt(x,z);if(pa&&y>.4){ // chemin : bords irréguliers, matière selon le milieu (terre, herbe, roche, gravier de berge)
 const e=pa.d-pa.hw+(fbm(x*.35,z*.35,2)-.5)*pa.hw*.7,k=1-sm(-pa.hw*.3,pa.hw*.35,e);
 if(k>0){const kind=pa.cls==='street'?cobble:y>22||sl>.3?rockP:(Math.abs(x-riverX(z))<14&&y<3)?gravel:f<.5?grassP:dirt;
  const al=pa.cls==='ancient'?clamp(.3+fbm(x*.15,z*.15,2)*1.1,0,.8):pa.cls==='secret'?.4:pa.cls==='sec'?.88:.96;C.lerp(kind,k*al);if(kind===cobble)pcob=k*al;else if(kind!==rockP)pmud=k*al}}
const shore=(1-sm(-.3,.9,y))*.65+(1-sm(.2,1,y))*.3,rk=Math.max(sm(.18,.38,sl),sm(32,48,y))*(1-Math.max(pmud,pcob)),mdw=Math.min(1,pmud+shore*(1-rk)),cb=Math.min(1,pcob),rw=Math.min(1-cb,rk);surf.set([mdw,Math.max(0,1-mdw-cb-rw),rw,cb],i*4);
const j=.94+hash(x*3,z*3)*.12;col.set([C.r*j,C.g*j,C.b*j],i*3)}
geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('aSurf',new THREE.BufferAttribute(surf,4));
const terrainMat=new THREE.MeshLambertMaterial({vertexColors:true}),tm=new THREE.Mesh(geo,terrainMat);tm.receiveShadow=true;scene.add(tm);
// Eau : reflets spéculaires + texture de rides qui défile lentement
const cn=document.createElement('canvas');cn.width=cn.height=128;const g=cn.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='rgba(120,150,170,.45)';g.lineWidth=2;
for(let i=0;i<26;i++){const y=Math.random()*128,x=Math.random()*128;g.beginPath();g.moveTo(x-22,y);g.quadraticCurveTo(x,y-5,x+22,y);g.stroke()}
const tex=new THREE.CanvasTexture(cn);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(213,213);tex.colorSpace=THREE.SRGBColorSpace;
const mat=new THREE.MeshPhongMaterial({color:0x2f93bd,map:tex,transparent:true,opacity:.82,shininess:100,specular:0xcfefff});
const water=new THREE.Mesh(new THREE.PlaneGeometry(3200,3200).rotateX(-Math.PI/2),mat);water.position.y=-.2;scene.add(water);
return {water,waterMat:mat,waterTex:tex,terrainMat}}
