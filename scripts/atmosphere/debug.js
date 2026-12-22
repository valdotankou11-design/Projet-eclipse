// Outils de test (pas d'interface joueur) : contrôle du temps et de la météo par le clavier, l'adresse (?time=18&weather=orage&debug=1&test=1) ou la console (ECLIPSE.env).
// Touches : P pause · , et . heure -1 / +1 · G météo suivante (Maj+G précédente) · L éclair · N son · Q qualité · B affichage de contrôle · J visite de test
import {ENV,PERIODS,WEATHER} from './settings.js';
export function initDebug(env){const q=new URLSearchParams(location.search),clock=env.clock,weather=env.weather;
 if(q.has('speed'))ENV.time.dayLength=Math.max(10,+q.get('speed'));if(q.has('time'))clock.setHour(+q.get('time'));if(q.get('pause')==='1')clock.paused=true;
 if(q.has('weather'))weather.set(q.get('weather'),.01);if(q.has('quality'))env.setQuality(q.get('quality'));
 let box=null;const show=on=>{if(on&&!box){box=document.createElement('pre');box.style.cssText='position:fixed;left:8px;top:calc(8px + env(safe-area-inset-top,0px));margin:0;padding:6px 9px;background:rgba(10,14,24,.7);color:#dfe8f5;font:11px/1.35 monospace;border-radius:8px;z-index:6;pointer-events:none;white-space:pre';document.body.appendChild(box)}
  if(box)box.style.display=on?'block':'none'};
 const text=()=>{const p=weather.p,i=env.info||{},s=env.precipStats();return`${clock.clock()} · ${clock.periodName()}${clock.paused?' (pause)':''}\n${weather.label}${weather.name!==weather.target?' → '+weather.label:''}  nuages ${(p.cover*100)|0}%  vent ${(weather.windNow*100)|0}%\npluie ${s.rain}  neige ${s.snow}  humide ${(weather.wet*100)|0}%  neige au sol ${(weather.snowAcc*100)|0}%\nsoleil ${(i.sunI||0).toFixed(2)}  lune ${(i.moonI||0).toFixed(2)}  qualité ${env.quality}  ombres ${env.shadows?'oui':'non'}`};
 let on=q.get('debug')==='1'||q.get('test')==='1';show(on);setInterval(()=>{if(on&&box)box.textContent=text()},250);
 let tour=null;const TIMES=[5.5,6.25,9,12,15,17,18,18.8,20.5,.5],WEATHERS=['nuageux','couvert','pluieLegere','pluieForte','orage','brouillard','neige','clair'];
 function runTour(){if(tour){clearInterval(tour);tour=null;return}on=true;show(true);let k=0;weather.set('clair',3);clock.paused=true;
  tour=setInterval(()=>{if(k<TIMES.length)clock.jumpTo(TIMES[k]);else if(k===TIMES.length){clock.jumpTo(14);weather.set(WEATHERS[0],5)}else if(k-TIMES.length<WEATHERS.length)weather.set(WEATHERS[k-TIMES.length],5);else{clearInterval(tour);tour=null;clock.paused=false}k++},7000)}
 if(q.get('test')==='1')runTour();
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='p')clock.paused=!clock.paused;else if(k===',')clock.step(-1);else if(k==='.')clock.step(1);else if(k==='g')weather.cycle(e.shiftKey?-1:1);else if(k==='l')weather.strike();
  else if(k==='n')env.audio.toggle();else if(k==='q'){const l=['low','medium','high'];env.setQuality(l[(l.indexOf(env.quality)+1)%3])}else if(k==='b'){on=!on;show(on)}else if(k==='j')runTour()})}
