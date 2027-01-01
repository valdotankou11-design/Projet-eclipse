// Point d’entrée : assemble le monde (équivalent de World_Main.tscn).
import * as THREE from 'three';
import {buildTerrain} from './world/terrain.js';
import {buildVegetation} from './environment/vegetation.js';
import {buildNature} from './environment/nature.js';
import {updateDetail} from './environment/scatter.js';
import {buildLandmarks} from './world/landmarks.js';
import {planNetwork} from './paths/network.js';
import {buildPaths} from './paths/pathBuilder.js';
import {planPOIs1,planPOIs2,buildPOIs,POIS} from './poi/pointsOfInterest.js';
import {planStructures,buildStructures,LAYOUT,BOXES} from './buildings/structures.js';
import {planSpecial,buildSpecial,PLACES,DOORS} from './buildings/specialPlaces.js';
import {TELEPORTERS,animateTeleporters} from './teleportation/teleporters.js';
import {EventManager} from './events/eventManager.js';
import {initDebug} from './atmosphere/debug.js';
import {ENV} from './atmosphere/settings.js';
import {createAtmosphere} from './world/atmosphere.js';
import {createMarkers} from './world/markers.js';
import {ViewerCamera} from './camera/viewerCamera.js';
import {initHud} from './ui/hud.js';
import {enterFullscreen,toggleFullscreen,fullscreenSupported} from './ui/screen.js';
let hud=null;
// Le bouton d’entrée est branché en premier : il fonctionne même si la construction du monde échoue
document.getElementById('enter').onclick=async()=>{await enterFullscreen();try{atmo.audio.resume()}catch{}document.getElementById('intro').classList.add('gone');if(hud)hud.showHint()};
const cv=document.getElementById('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.5,1600);
// Planification : lieux -> réseau de chemins -> lieux le long des chemins (avant la construction du terrain)
planNetwork(planPOIs1());planPOIs2();planStructures();planSpecial();
const {water,waterMat,waterTex,terrainMat}=buildTerrain(scene);buildLandmarks(scene);
// La végétation se construit juste après le premier affichage du terrain
setTimeout(()=>{try{const trees=buildVegetation(scene);buildNature(scene,trees);buildPaths(scene);buildPOIs(scene);buildStructures(scene);buildSpecial(scene);atmo.finish({scene,LAYOUT,PLACES,TELEPORTERS,POIS,BOXES,trees});updateDetail(cam.position)}catch(e){console.error(e);throw e}},30);
const atmo=createAtmosphere(scene,waterMat,R,terrainMat),marks=createMarkers(scene),view=new ViewerCamera(cam,cv);
hud=initHud({onView:m=>view.setMode(m),onTime:()=>atmo.next(),onMarkers:()=>(marks.visible=!marks.visible),onFullscreen:toggleFullscreen,onShadows:()=>atmo.toggleShadows(),onWeather:n=>atmo.weather.set(n),onClock:()=>(atmo.clock.paused=!atmo.clock.paused),onMode:()=>atmo.weather.cycleMode(),
 onTool:n=>{if(n==='strike'){const r=atmo.forceStrike(view.tg);return r?'Foudre sur un arbre':'Aucun arbre à proximité'}
  if(n==='speed'){const l=[1,5,20];ENV.sim.speed=l[(l.indexOf(ENV.sim.speed)+1)%3];hud.setLabels({time:atmo.clock.clock(),weather:atmo.weather.target,paused:atmo.clock.paused,mode:atmo.weather.mode,speed:ENV.sim.speed});return 'Vitesse du monde ×'+ENV.sim.speed}
  if(n==='reset'){atmo.resetEnvironment();return 'Monde réinitialisé'}
  if(n==='info'){const on=dbg.toggle();return on?'Infos affichées':'Infos masquées'}}});
const lbl=()=>hud.setLabels({time:atmo.clock.clock(),paused:atmo.clock.paused,weather:atmo.weather.target,mode:atmo.weather.mode,speed:ENV.sim.speed});setInterval(lbl,1000);lbl();
if(!fullscreenSupported())hud.hideFullscreen();
view.onMode=m=>hud.setView(m);hud.setView('tour',true);
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
['resize','orientationchange','fullscreenchange'].forEach(e=>addEventListener(e,resize));resize();
let t=0,f=0,lastNow=performance.now();R.setAnimationLoop(()=>{const nw=performance.now();t+=Math.min(.1,(nw-lastNow)/1000);lastNow=nw; // temps réel : le cycle jour/nuit ne dépend pas du nombre d'images par seconde
 animateTeleporters(t);waterTex.offset.x+=.0004*atmo.waterSpeed;waterTex.offset.y+=.00025*atmo.waterSpeed;if(++f%8===0)updateDetail(cam.position);water.position.y=-.2+Math.sin(t*1.5)*.04+atmo.waterLevel;view.update();atmo.update(t,view.tg,cam,view.dist);R.render(scene,cam)});

// Événements saisonniers : activables à la main, indépendamment de la date. Touche E : afficher les emplacements ; ?event=christmas : activer un événement.
EventManager.init(scene);
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e')EventManager.toggleSlots()});
const ev=new URLSearchParams(location.search).get('event');if(ev)EventManager.activate(ev);
const dbg=initDebug(atmo);
window.ECLIPSE={EventManager,PLACES,DOORS,TELEPORTERS,env:atmo,focus:view.tg}; // accès console pour les missions suivantes
