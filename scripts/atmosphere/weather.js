// Météo : 11 états, transitions progressives, vent et rafales, éclairs, et trois modes (manuel / automatique / neutre).
// Le mode automatique suit un calendrier interne : parts de temps configurables (le temps dégagé domine), durées variables, enchaînements plausibles
// (pas d'orage sans ciel chargé, pas deux orages rapprochés, brouillard le matin, neige par temps froid). L'état du sol (humidité, neige...) n'est pas ici : voir groundState.js.
import {ENV,WEATHER} from './settings.js';
const ss=t=>t*t*(3-2*t),NUM=Object.keys(WEATHER.clair).filter(k=>k!=='label'),NAMES=Object.keys(WEATHER);
const g=x=>x<0?0:x<.04?x/.04:Math.exp(-(x-.04)*11);
// météos autorisées juste avant chaque état ('*' = toutes)
const AFTER={clair:['nuageux','brouillard','couvert','bruine','pluieLegere','pluie','neige'],nuageux:['clair','couvert','brouillard','bruine','pluieLegere','neige'],couvert:['nuageux','clair','brouillard','bruine','pluieLegere','pluie','orage','neige'],
 bruine:['couvert','nuageux','brouillard','pluieLegere'],pluieLegere:['bruine','couvert','nuageux','pluie','pluieForte','orage'],pluie:['pluieLegere','couvert','pluieForte','orage','bruine'],
 pluieForte:['pluie','pluieLegere','orage','torrentielle','couvert'],torrentielle:['pluieForte','pluie','orage'],orage:['couvert','pluie','pluieForte','torrentielle'],
 brouillard:['clair','nuageux','couvert','bruine'],neige:['couvert','nuageux','brouillard']};
export function createWeather(){let target=ENV.weather.start,name=target,from=null,tt=1,dur=1,boltT=5,ev=null,mode=ENV.weather.mode,autoLeft=0,gameH=0,lastStorm=-1e9,last=target;
 const p={};for(const k of NUM)p[k]=WEATHER[target][k];
 const sec=h=>h*ENV.time.dayLength/24,mean=n=>{const d=ENV.weather.duration[n];return(d[0]+d[1])/2};
 function allowed(n,hour){const cur=target;if(n===cur)return false;if(!(AFTER[n].includes('*')||AFTER[n].includes(cur)))return false;
  if(n==='orage'&&(gameH-lastStorm<ENV.weather.stormGap||!(hour>=12||hour<=1)))return false;
  if(n==='neige'&&!(hour>=19||hour<=9))return false;if(n==='brouillard'&&!(hour>=3.5&&hour<=9.5))return false;return true}
 function pickNext(hour){const o=NAMES.filter(n=>allowed(n,hour));if(!o.length)return target==='clair'?'nuageux':'clair';
  const wts=o.map(n=>ENV.weather.weights[n]*(ENV.weather.bias[n]||1)/mean(n));let r=Math.random()*wts.reduce((a,b)=>a+b,0);for(let i=0;i<o.length;i++){r-=wts[i];if(r<=0)return o[i]}return o[o.length-1]}
 const w={p,windNow:0,flash:0,bolt:null,thunder:null,
  get name(){return name},get target(){return target},get label(){return WEATHER[target].label},get names(){return NAMES},get mode(){return mode},get gameHours(){return gameH},
  setMode(m){if(!['manuel','auto','neutre'].includes(m))return false;mode=m;if(m==='neutre')w.set('clair',4);if(m==='auto')autoLeft=0;return true},
  cycleMode(){const l=['manuel','auto','neutre'];w.setMode(l[(l.indexOf(mode)+1)%3]);return mode},
  set(n,s=ENV.weather.transition){if(!WEATHER[n])return false;from={...p};tt=0;dur=Math.max(.01,s);last=target;target=n;return true},
  cycle(d=1){const i=(NAMES.indexOf(target)+d+NAMES.length)%NAMES.length;w.set(NAMES[i]);return NAMES[i]},
  // éclair : coordonnées absolues dans le monde, autour du point regardé ; le tonnerre arrive avec un retard proportionnel à la distance
  strike(focus={x:0,z:0}){const a=Math.random()*6.283,dist=140+Math.random()*380;ev={age:0,amp:.7+Math.random()*.3};w.thunder={delay:Math.min(7,dist/343*1.4),amp:ev.amp,dist};w.bolt={x:focus.x+Math.cos(a)*dist,z:focus.z+Math.sin(a)*dist}},
  update(dt,t,focus,hour=12,simDt=dt){
   if(tt<1){tt=Math.min(1,tt+dt/dur);const e=ss(tt);for(const k of NUM)p[k]=from[k]+(WEATHER[target][k]-from[k])*e;if(tt>=.5)name=target}
   gameH+=simDt*24/ENV.time.dayLength;w.windNow=Math.min(1,p.wind*(.8+ENV.wind.gust*(Math.sin(t*.37)+.5*Math.sin(t*1.3))))*ENV.wind.max;
   if(mode!=='neutre'&&p.bolt>.3&&p.rain>.4){boltT-=dt;if(boltT<=0&&!ev){w.strike(focus);boltT=(4+Math.random()*12)/p.bolt}}
   if(ev){ev.age+=dt;w.flash=ev.amp*Math.max(g(ev.age),.65*g(ev.age-.17));if(ev.age>.9){ev=null;w.flash=0;w.bolt=null}}else w.flash=0;
   if(mode==='auto'){autoLeft-=simDt;if(autoLeft<=0){const n=pickNext(hour);w.set(n,sec(ENV.weather.autoTransition));const d=ENV.weather.duration[n];autoLeft=sec(d[0]+Math.random()*(d[1]-d[0]));if(n==='orage')lastStorm=gameH}}}};
 return w}
