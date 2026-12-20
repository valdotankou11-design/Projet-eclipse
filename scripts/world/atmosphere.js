// Chef d'orchestre de l'ambiance : ciel, lumières, brouillard, ombres, zones, brume, lueurs et particules.
// Les paramètres sont dans scripts/atmosphere/settings.js ; chaque effet a son module. Aucune météo ni cycle automatique pour l'instant.
import * as THREE from 'three';
import {ENV} from '../atmosphere/settings.js';
import {createSky} from '../atmosphere/sky.js';
import {createZones} from '../atmosphere/zones.js';
import {U as MU,patchMaterial} from '../atmosphere/mist.js';
import {setupShadows,updateShadows} from '../atmosphere/shadows.js';
import {createPools} from '../atmosphere/lightPools.js';
import {createParticles,planParticles} from '../atmosphere/particles.js';
import {MAT} from '../environment/scatter.js';
import {BMAT} from '../buildings/kit.js';
const K=Math.PI,C=c=>new THREE.Color(c);
export function createAtmosphere(scene,waterMat,renderer,terrainMat){
 scene.fog=new THREE.Fog(0xc4dcee,ENV.fog.near,ENV.fog.far);
 const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6a7a46,.8*K),sun=new THREE.DirectionalLight(0xffe9c4,1.1*K);scene.add(hemi,sun);
 const mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;setupShadows(renderer,sun,scene,mobile);
 const sky=createSky(scene),zones=createZones();
 patchMaterial(MAT,{wind:true});patchMaterial(BMAT);if(terrainMat)patchMaterial(terrainMat);patchMaterial(waterMat);
 let pools=null,parts=null,pi=0,shadowsOn=ENV.shadows.on;
 const p0=ENV.presets[0],cur={top:C(p0.top),hor:C(p0.hor),fog:C(p0.fog),sun:C(p0.sun),hc:C(p0.hc),gc:C(p0.gc),si:p0.si,hi:p0.hi,st:0,fd:0,cl:p0.cl,ei:p0.ei,sp:new THREE.Vector3(...p0.sp)};
 const tmp=C(0),a=C(0),b=C(0),c=C(0),d=C(0),dir=new THREE.Vector3(),v3=new THREE.Vector3();
 function update(t,focus,cam,dist){const p=ENV.presets[pi];
  for(const k of['top','hor','fog','sun','hc','gc'])cur[k].lerp(tmp.set(p[k]),.04);for(const k of['si','hi','st','fd','cl','ei'])cur[k]+=(p[k]-cur[k])*.04;cur.sp.lerp(v3.set(...p.sp),.04);
  const z=zones.update(focus),fogC=a.copy(cur.fog).lerp(z.fog,z.fogW),sunC=b.copy(cur.sun).lerp(z.sun,z.sunW),hemC=c.copy(cur.hc).lerp(z.hemi,z.hemiW);
  scene.fog.color.copy(fogC);scene.fog.near=ENV.fog.near*z.near*ENV.weather.fogMul;scene.fog.far=ENV.fog.far*z.far*ENV.weather.fogMul;
  sun.color.copy(sunC);sun.intensity=cur.si*K*z.sunMul;hemi.color.copy(hemC);hemi.groundColor.copy(cur.gc);hemi.intensity=cur.hi*K*z.hemiMul;
  dir.copy(cur.sp).normalize();
  sky.update(t,{top:cur.top,hor:d.copy(cur.hor).lerp(z.fog,z.fogW*.3),sunDir:dir,sunCol:sunC,night:cur.fd,cloud:cur.cl*ENV.weather.cloudMul,ecl:cur.ei,stars:cur.st});
  cam.updateMatrixWorld();MU.uMist.value=ENV.mist.amount*z.mist;MU.uMistTop.value=ENV.mist.top;MU.uMistH.value=ENV.mist.height;MU.uMistDist.value=ENV.mist.dist;MU.uCamY.value=cam.position.y;MU.uViewInv.value.copy(cam.matrixWorld);MU.uTime.value=t;MU.uWind.value=ENV.wind;
  updateShadows(sun,focus,dist,shadowsOn,cur.fd,dir);
  waterMat.color.setRGB(.03*(1-cur.fd*.7),.3*(1-cur.fd*.6),.5*(1-cur.fd*.4));waterMat.specular.copy(sunC).multiplyScalar(.9);
  if(pools)pools.update(cur.fd);if(parts)parts.update(t,focus,cur.fd,zones.bio)}
 return{next(){pi=(pi+1)%ENV.presets.length;return ENV.presets[pi].n},setPreset(i){pi=i},update,
  finish(ctx){zones.plan(ctx);pools=createPools(scene,ctx);parts=createParticles(scene,planParticles(ctx));return{zones:zones.count(),pools:pools.count,particles:parts.count}},
  toggleShadows(){shadowsOn=!shadowsOn;return shadowsOn},get shadows(){return shadowsOn},zones}}
