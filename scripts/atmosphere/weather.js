// Météo contrôlable : états, transitions progressives, humidité et neige accumulées, vent, éclairs. Jamais purement aléatoire (auto désactivé par défaut).
import {ENV,WEATHER} from './settings.js';
const ss=t=>t*t*(3-2*t),NUM=Object.keys(WEATHER.clair).filter(k=>k!=='label'),NAMES=Object.keys(WEATHER);
const g=x=>x<0?0:x<.04?x/.04:Math.exp(-(x-.04)*11);
export function createWeather(){let target=ENV.weather.start,name=target,from=null,tt=1,dur=1,autoT=60,boltT=5,ev=null;
 const p={};for(const k of NUM)p[k]=WEATHER[target][k];
 const w={p,wet:0,snowAcc:0,windNow:0,flash:0,bolt:null,thunder:null,
  get name(){return name},get target(){return target},get label(){return WEATHER[target].label},get names(){return NAMES},
  set(n,sec=ENV.weather.transition){if(!WEATHER[n])return false;from={...p};tt=0;dur=Math.max(.01,sec);target=n;return true},
  cycle(d=1){const i=(NAMES.indexOf(target)+d+NAMES.length)%NAMES.length;w.set(NAMES[i]);return NAMES[i]},
  strike(){const a=Math.random()*6.283,dist=140+Math.random()*380;ev={age:0,amp:.7+Math.random()*.3,x:Math.cos(a)*dist,z:Math.sin(a)*dist,dist};w.thunder={delay:Math.min(7,dist/343*1.4),amp:ev.amp,dist};w.bolt={x:ev.x,z:ev.z}},
  update(dt,t,focus){
   if(tt<1){tt=Math.min(1,tt+dt/dur);const e=ss(tt);for(const k of NUM)p[k]=from[k]+(WEATHER[target][k]-from[k])*e;if(tt>=.5)name=target}
   const wetT=Math.max(p.wet,p.rain),k1=wetT>w.wet?ENV.weather.wetUp:ENV.weather.wetDown;w.wet+=(wetT-w.wet)*Math.min(1,k1*dt);
   const k2=p.snowAcc>w.snowAcc?ENV.weather.snowUp:ENV.weather.snowDown;w.snowAcc+=(p.snowAcc-w.snowAcc)*Math.min(1,k2*dt);
   w.windNow=Math.min(1,p.wind*(.8+ENV.wind.gust*(Math.sin(t*.37)+.5*Math.sin(t*1.3))))*ENV.wind.max;
   if(p.bolt>.3&&p.rain>.4){boltT-=dt;if(boltT<=0&&!ev){w.strike();boltT=(4+Math.random()*12)/p.bolt}}
   if(ev){ev.age+=dt;w.flash=ev.amp*Math.max(g(ev.age),.65*g(ev.age-.17));if(ev.age>.9){ev=null;w.flash=0;w.bolt=null}}else w.flash=0;
   if(ENV.weather.auto){autoT-=dt;if(autoT<=0){const o=NAMES.filter(n=>n!=='neige'&&n!==target);w.set(o[Math.floor(Math.random()*o.length)]);autoT=ENV.weather.autoEvery[0]+Math.random()*(ENV.weather.autoEvery[1]-ENV.weather.autoEvery[0])}}
  }};
 return w}
