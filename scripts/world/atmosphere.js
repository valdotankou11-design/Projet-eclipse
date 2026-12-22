// Chef d'orchestre de l'atmosphère : combine l'horloge (cycle jour/nuit), la météo, les zones, le ciel, les lumières, les ombres, la brume,
// les précipitations, le son, les lueurs et les particules. Réglages : scripts/atmosphere/settings.js. Contrôles de test : scripts/atmosphere/debug.js.
import * as THREE from 'three';
import {ENV,QUALITY} from '../atmosphere/settings.js';
import {createClock} from '../atmosphere/timeOfDay.js';
import {createWeather} from '../atmosphere/weather.js';
import {createSky} from '../atmosphere/sky.js';
import {createZones} from '../atmosphere/zones.js';
import {U as MU,patchMaterial} from '../atmosphere/mist.js';
import {setupShadows,updateShadows} from '../atmosphere/shadows.js';
import {createPools} from '../atmosphere/lightPools.js';
import {createParticles,planParticles} from '../atmosphere/particles.js';
import {createPrecip} from '../atmosphere/precipitation.js';
import {createAudio} from '../atmosphere/audio.js';
import {MAT} from '../environment/scatter.js';
import {BMAT} from '../buildings/kit.js';
const K=Math.PI,C=c=>new THREE.Color(c),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// ciel grisé et assombri par la météo
const grade=(c,grey,dark)=>{const l=c.r*.3+c.g*.59+c.b*.11;c.r+=(l*.95-c.r)*grey;c.g+=(l-c.g)*grey;c.b+=(l*1.05-c.b)*grey;return c.multiplyScalar(1-dark*.5)};
export function createAtmosphere(scene,waterMat,renderer,terrainMat){
 scene.fog=new THREE.Fog(0xc4dcee,ENV.fog.near,ENV.fog.far);
 const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6a7a46,.8*K),sun=new THREE.DirectionalLight(0xffe9c4,1.1*K),moon=new THREE.DirectionalLight(0x9fb4ff,0);scene.add(hemi,sun,moon,moon.target);
 const mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,autoQ=ENV.quality.level==='auto';
 let qName=autoQ?(mobile?'medium':'high'):ENV.quality.level,Q=QUALITY[qName];setupShadows(renderer,sun,scene,Q.shadowMap);
 function setQuality(n){if(!QUALITY[n])return false;qName=n;Q=QUALITY[n];ENV.particles.scale=Q.particles;if(sun.shadow.mapSize.x!==Q.shadowMap){sun.shadow.mapSize.set(Q.shadowMap,Q.shadowMap);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}return true}
 setQuality(qName);
 const clock=createClock(),weather=createWeather(),sky=createSky(scene),zones=createZones(),precip=createPrecip(scene,renderer),audio=createAudio();
 patchMaterial(MAT,{wind:true});patchMaterial(BMAT);if(terrainMat)patchMaterial(terrainMat,{puddles:true});patchMaterial(waterMat,{surface:false});
 let pools=null,parts=null,shadowsOn=ENV.shadows.on,last=0,waterSpeed=1,aAcc=0,aN=0,aCool=0;
 const top=C(0),hor=C(0),fogC=C(0),sunC=C(0),hemC=C(0),gcC=C(0),lit=C(0),shade=C(0),disc=C(0),tmp=C(0),white=C(0xfff7e8),flashC=C(0xcfd8ff),shadeTint=C(0x8a96b8),moonDirV=new THREE.Vector3(),fov=60;
 let info={};
 function update(t,focus,cam,dist){const dt=cl(t-last,0,.1);last=t;
  clock.update(dt);weather.update(dt,t,focus);const kf=clock.kf,w=weather.p,sd=clock.sun,md=clock.moon,nf=clock.night,z=zones.update(focus),h=clock.hour;
  // couleurs : heure -> météo -> zone
  top.copy(kf.top);grade(top,w.grey,w.dark);hor.copy(kf.hor);grade(hor,w.grey,w.dark).lerp(z.fog,z.fogW*.3);
  fogC.copy(kf.fog);grade(fogC,w.grey,w.dark).lerp(z.fog,z.fogW).lerp(flashC,weather.flash*.5);
  sunC.copy(kf.sun);grade(sunC,w.grey*.6,w.dark*.2).lerp(z.sun,z.sunW);hemC.copy(kf.hc);grade(hemC,w.grey*.5,w.dark*.2).lerp(z.hemi,z.hemiW).lerp(flashC,weather.flash*.6);gcC.copy(kf.gc);
  lit.copy(kf.cloud);grade(lit,w.grey*.8,w.dark*1.1);shade.copy(lit).multiply(shadeTint).multiplyScalar(.72);
  disc.copy(kf.sun).lerp(white,.35).multiplyScalar(1.5);
  // intensités : le même calcul de nuages gouverne le disque du ciel et la lumière directe
  const sunVis=ss(-.06,.02,sd.y),occ=sky.cloudOcclusion(sd),sunI=kf.si*K*(1+(w.sunMul-1)*.6)*z.sunMul*(1-.8*occ),moonVis=ss(-.05,.12,md.y)*nf;
  sun.color.copy(sunC);sun.intensity=sunI;hemi.color.copy(hemC);hemi.groundColor.copy(gcC);hemi.intensity=kf.hi*K*w.hemiMul*z.hemiMul+weather.flash*K*1.3;
  moon.color.set(0x9fb4ff);moon.intensity=moonVis*.34*K*(1-.5*w.cover);moon.position.copy(focus).addScaledVector(md,300);moon.target.position.copy(focus);
  // brouillard et brume : portée selon météo, zone et petit matin
  const dawn=Math.exp(-Math.pow((h-6.6)/1.4,2));scene.fog.color.copy(fogC);scene.fog.near=ENV.fog.near*z.near*w.fog*(1-dawn*.3);scene.fog.far=ENV.fog.far*z.far*w.fog*(1-dawn*.25);
  const wind=weather.windNow*z.windMul;cam.updateMatrixWorld();
  MU.uMist.value=ENV.mist.amount*z.mist*w.mist*(1+dawn*ENV.mist.dawn);MU.uMistTop.value=w.mistTop;MU.uMistH.value=ENV.mist.height;MU.uMistDist.value=ENV.mist.dist;MU.uCamY.value=cam.position.y;MU.uViewInv.value.copy(cam.matrixWorld);MU.uTime.value=t;MU.uWind.value=wind;
  MU.uWet.value=weather.wet*(1-z.shelter*.7);MU.uSnow.value=weather.snowAcc*(1-z.shelter);MU.uSnowLine.value=75-52*weather.snowAcc;
  sky.update(t,dt,{top,hor,sunDir:sd,sunCol:sunC,sunDisc:disc,moonDir:md,lit,shade,sunVis,moonVis,stars:kf.st,cover:w.cover,low:.3+.55*w.cover+.3*dawn,ecl:ENV.sky.eclipse*nf,flash:weather.flash,layers:Q.layers,shade2:Q.shade,milky:Q.milky,windX:1,windY:.35,windSpeed:wind});
  updateShadows(sun,focus,dist,shadowsOn,sd);
  // précipitations (abritées dans les grottes ; la neige tombe surtout en altitude)
  const rain=w.rain*(1-z.shelter)*z.precip,snow=w.snow*(1-z.shelter)*z.precip*(.3+.7*zones.bio.alt);
  if(weather.thunder){audio.thunder(weather.thunder.delay,weather.thunder.amp);weather.thunder=null}
  precip.update({t,dt,focus,dist,rain,snow,wind,dx:.94,dz:.34,color:tmp.copy(fogC).lerp(white,.45),flash:weather.flash,bolt:weather.bolt,q:qName,fov:cam.fov});audio.update(rain,wind,z.shelter);
  // eau et effets liés à la lumière
  waterMat.color.setRGB(.03*(1-nf*.7)*(1-w.dark*.4),.3*(1-nf*.6)*(1-w.dark*.4),.5*(1-nf*.4)*(1-w.dark*.3));waterMat.specular.copy(sunC).multiplyScalar(.9*(1-occ));waterSpeed=1+wind*1.2+w.rain*.6;
  const lamp=Math.max(nf,w.dark*.55); // les lanternes s'allument aussi par temps très sombre
  if(pools)pools.update(lamp);if(parts)parts.update(t,focus,nf,zones.bio);
  // qualité adaptative : si la fluidité chute, on allège les effets
  if(autoQ){aAcc+=dt;aN++;if(aAcc>3){const fps=aN/aAcc;aAcc=0;aN=0;aCool--;if(fps<28&&qName!=='low'&&aCool<=0){setQuality(qName==='high'?'medium':'low');aCool=3}}}
  info={occ,sunI:sunI/K,moonI:moon.intensity/K,nf,wind}}
 return{next(){return clock.nextPeriod()},update,clock,weather,audio,zones,setQuality,get quality(){return qName},get waterSpeed(){return waterSpeed},get info(){return info},precipStats:()=>precip.stats(),
  finish(ctx){zones.plan(ctx);pools=createPools(scene,ctx);parts=createParticles(scene,planParticles(ctx));return{zones:zones.count(),pools:pools.count,particles:parts.count}},
  toggleShadows(){shadowsOn=!shadowsOn;return shadowsOn},get shadows(){return shadowsOn}}}
