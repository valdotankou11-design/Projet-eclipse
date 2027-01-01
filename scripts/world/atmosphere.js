// Chef d'orchestre de l'environnement : horloge, météo, zones, ciel, lumières, ombres, brume, précipitations, son, lueurs, particules,
// ET les conséquences : état du sol (humidité, boue, flaques, neige, fonte), rivières, foudre, feu, état des arbres, persistance.
// Réglages : scripts/atmosphere/settings.js. Outils de test : scripts/atmosphere/debug.js et menu.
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
import {createGround} from '../atmosphere/groundState.js';
import {createFire} from '../atmosphere/fire.js';
import {createPersistence} from '../atmosphere/persistence.js';
import {createVegetationFx} from '../atmosphere/vegetationFx.js';
import {HALF,SIZE} from './worldData.js';
import {MAT} from '../environment/scatter.js';
import {BMAT} from '../buildings/kit.js';
const K=Math.PI,C=c=>new THREE.Color(c),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const grade=(c,grey,dark)=>{const l=c.r*.3+c.g*.59+c.b*.11;c.r+=(l*.95-c.r)*grey;c.g+=(l-c.g)*grey;c.b+=(l*1.05-c.b)*grey;return c.multiplyScalar(1-dark*.5)};
const BUILT=new Set(['house','relayHall','castle','outpost','observatory','watchTower','leanTo','tent']);
export function createAtmosphere(scene,waterMat,renderer,terrainMat){
 scene.fog=new THREE.Fog(0xc4dcee,ENV.fog.near,ENV.fog.far);
 const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6a7a46,.8*K),sun=new THREE.DirectionalLight(0xffe9c4,1.1*K),moon=new THREE.DirectionalLight(0x9fb4ff,0);scene.add(hemi,sun,moon,moon.target);
 const mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,autoQ=ENV.quality.level==='auto';
 let qName=autoQ?(mobile?'medium':'high'):ENV.quality.level,Q=QUALITY[qName];setupShadows(renderer,sun,scene,Q.shadowMap);
 function setQuality(n){if(!QUALITY[n])return false;qName=n;Q=QUALITY[n];ENV.particles.scale=Q.particles;if(sun.shadow.mapSize.x!==Q.shadowMap){sun.shadow.mapSize.set(Q.shadowMap,Q.shadowMap);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}return true}
 setQuality(qName);
 const clock=createClock(),weather=createWeather(),sky=createSky(scene),zones=createZones(),precip=createPrecip(scene,renderer),audio=createAudio(),ground=createGround();
 MU.uGA.value=ground.texA;MU.uGB.value=ground.texB;
 patchMaterial(MAT,{wind:true});patchMaterial(BMAT);if(terrainMat)patchMaterial(terrainMat,{terrain:true});patchMaterial(waterMat,{surface:false});
 let pools=null,parts=null,fire=null,persist=null,vfx=null,shadowsOn=ENV.shadows.on,last=0,waterSpeed=1,waterLevel=0,aAcc=0,aN=0,aCool=0,handled=null,info={};
 const p0=ENV.presets,top=C(0),hor=C(0),fogC=C(0),sunC=C(0),hemC=C(0),gcC=C(0),lit=C(0),shade=C(0),disc=C(0),tmp=C(0),white=C(0xfff7e8),flashC=C(0xcfd8ff),shadeTint=C(0x8a96b8),turb=C(0x6a5c44);
 const wdx=.94,wdz=.34;
 function update(t,focus,cam,dist){const dt=cl(t-last,0,.1);last=t;const simDt=dt*ENV.sim.speed;
  clock.update(dt);weather.update(dt,t,focus,clock.hour,simDt);const kf=clock.kf,w=weather.p,sd=clock.sun,md=clock.moon,nf=clock.night,z=zones.update(focus),h=clock.hour;
  top.copy(kf.top);grade(top,w.grey,w.dark);hor.copy(kf.hor);grade(hor,w.grey,w.dark).lerp(z.fog,z.fogW*.3);
  fogC.copy(kf.fog);grade(fogC,w.grey,w.dark).lerp(z.fog,z.fogW).lerp(flashC,weather.flash*.5);
  sunC.copy(kf.sun);grade(sunC,w.grey*.6,w.dark*.2).lerp(z.sun,z.sunW);hemC.copy(kf.hc);grade(hemC,w.grey*.5,w.dark*.2).lerp(z.hemi,z.hemiW).lerp(flashC,weather.flash*.6);gcC.copy(kf.gc);
  lit.copy(kf.cloud);grade(lit,w.grey*.8,w.dark*1.1);shade.copy(lit).multiply(shadeTint).multiplyScalar(.72);disc.copy(kf.sun).lerp(white,.35).multiplyScalar(1.5);
  const sunVis=ss(-.06,.02,sd.y),occ=sky.cloudOcclusion(sd),sunI=kf.si*K*(1+(w.sunMul-1)*.6)*z.sunMul*(1-.8*occ),moonVis=ss(-.05,.12,md.y)*nf;
  sun.color.copy(sunC);sun.intensity=sunI;hemi.color.copy(hemC);hemi.groundColor.copy(gcC);hemi.intensity=kf.hi*K*w.hemiMul*z.hemiMul+weather.flash*K*1.3;
  moon.intensity=moonVis*.34*K*(1-.5*w.cover);moon.position.copy(focus).addScaledVector(md,300);moon.target.position.copy(focus);
  const dawn=Math.exp(-Math.pow((h-6.6)/1.4,2));scene.fog.color.copy(fogC);scene.fog.near=ENV.fog.near*z.near*w.fog*(1-dawn*.3);scene.fog.far=ENV.fog.far*z.far*w.fog*(1-dawn*.25);
  const wind=weather.windNow*z.windMul;cam.updateMatrixWorld();
  MU.uMist.value=ENV.mist.amount*z.mist*w.mist*(1+dawn*ENV.mist.dawn);MU.uMistTop.value=w.mistTop;MU.uMistH.value=ENV.mist.height;MU.uMistDist.value=ENV.mist.dist;MU.uCamY.value=cam.position.y;MU.uViewInv.value.copy(cam.matrixWorld);MU.uTime.value=t;MU.uWind.value=wind;MU.uSky.value.copy(hor);MU.uRain.value=w.rain*(1-z.shelter);
  sky.update(t,dt,{top,hor,sunDir:sd,sunCol:sunC,sunDisc:disc,moonDir:md,lit,shade,sunVis,moonVis,stars:kf.st,cover:w.cover,low:.3+.55*w.cover+.3*dawn,ecl:ENV.sky.eclipse*nf,flash:weather.flash,layers:Q.layers,shade2:Q.shade,milky:Q.milky,windX:1,windY:.35,windSpeed:wind});
  updateShadows(sun,focus,dist,shadowsOn,sd);
  // --- le sol réagit à la météo : pluie, neige, température (heure + météo + altitude), ensoleillement ---
  const tDay=ss(-.05,.4,sd.y),T0=w.temp+ENV.temp.day*tDay+ENV.temp.night*(1-tDay),sunExp=cl(sd.y*1.25,0,1)*(1-occ);
  ground.update(simDt,{rain:w.rain,snow:w.snow,T0,sun:sunExp,wind});
  // rivières : le ruissellement fait monter un peu l'eau, la rend plus trouble et plus rapide ; retour progressif
  const ro=ground.runoff||0;waterLevel+=(ro*.32-waterLevel)*Math.min(1,dt*.5);
  // --- foudre : l'éclair choisit une cible plausible (arbres exposés), jamais le joueur ni les bâtiments ---
  if(fire){const env={rain:w.rain,wind,wx:wdx,wz:wdz,wetAt:(x,y)=>ground.at(x,y).wet};
   if(weather.bolt&&weather.bolt!==handled){handled=weather.bolt;const tr=Math.random()<.7?fire.pick(weather.bolt.x,weather.bolt.z,70):null;if(tr){weather.bolt.x=tr.x;weather.bolt.z=tr.z;fire.strike(tr,{wet:ground.at(tr.x,tr.z).wet,rain:w.rain})}}
   if(!weather.bolt)handled=null;fire.update(simDt,env,dt,cam.position,cam.fov)}
  const rain=w.rain*(1-z.shelter)*z.precip,snow=w.snow*(1-z.shelter)*z.precip;
  if(weather.thunder){audio.thunder(weather.thunder.delay,weather.thunder.amp);weather.thunder=null}
  precip.update({t,dt,focus,cam:cam.position,dist,rain,snow,wind,dx:wdx,dz:wdz,color:tmp.copy(fogC).lerp(white,.45),flash:weather.flash,bolt:weather.bolt,q:qName,fov:cam.fov});
  const here=ground.ready?ground.at(focus.x,focus.z):{built:0};audio.update(rain,wind,z.shelter,{roof:here.built,forest:zones.bio.forest,fire:fire?fire.fireLevel(focus.x,focus.z):0});
  waterMat.color.setRGB(.03*(1-nf*.7)*(1-w.dark*.4),.3*(1-nf*.6)*(1-w.dark*.4),.5*(1-nf*.4)*(1-w.dark*.3));waterMat.color.lerp(turb,ro*.45);waterMat.specular.copy(sunC).multiplyScalar(.9*(1-occ));waterSpeed=1+wind*1.2+w.rain*.6+ro*.9;
  if(pools)pools.update(Math.max(nf,w.dark*.55));if(parts)parts.update(t,focus,nf,zones.bio);
  if(vfx)vfx.update(dt,focus,cam.fov,{wind,rain,day:1-nf,forest:zones.bio.forest});
  if(persist)persist.tick(dt);
  if(autoQ){aAcc+=dt;aN++;if(aAcc>3){const fps=aN/aAcc;aAcc=0;aN=0;aCool--;if(fps<28&&qName!=='low'&&aCool<=0){setQuality(qName==='high'?'medium':'low');aCool=3}}}
  info={occ,sunI:sunI/K,moonI:moon.intensity/K,nf,wind,T0,ro}}
 function markBuilt(BOXES){const cells=[],cs=ground.cell;for(const o of BOXES){const b=o.b;if(!BUILT.has(b.it.k))continue;const r=Math.hypot(b.hx,b.hz),c=Math.cos(b.ry),s=Math.sin(b.ry);
  for(let x=b.cx-r;x<=b.cx+r;x+=cs/2)for(let y=b.cz-r;y<=b.cz+r;y+=cs/2){const dx=x-b.cx,dy=y-b.cz,u=dx*c-dy*s,v=dx*s+dy*c;if(Math.abs(u)<=b.hx&&Math.abs(v)<=b.hz)cells.push(ground.cellOf(x,y))}}ground.markBuilt(cells)}
 const api={next(){return clock.nextPeriod()},update,clock,weather,audio,zones,ground,setQuality,get quality(){return qName},get waterSpeed(){return waterSpeed},get waterLevel(){return waterLevel},get info(){return info},get fire(){return fire},get persist(){return persist},get vfx(){return vfx},
  precipStats:()=>precip.stats(),
  finish(ctx){zones.plan(ctx);pools=createPools(scene,ctx);parts=createParticles(scene,planParticles(ctx));if(ctx.BOXES)markBuilt(ctx.BOXES);
   if(ctx.trees){fire=createFire(scene,ctx.trees,renderer);vfx=createVegetationFx(scene,renderer,{trees:ctx.trees,BOXES:ctx.BOXES||[],ground});persist=createPersistence({clock,ground,get fire(){return fire}});if(ENV.persist.on)api.restored=persist.restore()}
   return{zones:zones.count(),pools:pools.count,particles:parts.count,trees:ctx.trees?ctx.trees.length:0}},
  // outils de test
  forceStrike(focus){if(!fire)return null;weather.strike(focus);const r=fire.testStrike(focus.x,focus.z,{force:true});if(r){weather.bolt.x=r.tree.x;weather.bolt.z=r.tree.z}handled=weather.bolt;return r},
  resetEnvironment(){ground.reset();if(fire)fire.reset();if(persist)persist.clear()},
  toggleShadows(){shadowsOn=!shadowsOn;return shadowsOn},get shadows(){return shadowsOn},restored:null};
 return api}
