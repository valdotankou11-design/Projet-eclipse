// Horloge du monde : heure de jeu continue, positions du soleil et de la lune, couleurs interpolées entre les heures clés.
import * as THREE from 'three';
import {ENV,KEYS,PERIODS} from './settings.js';
const C=h=>new THREE.Color(h),ss=t=>t*t*(3-2*t),cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const K=KEYS.map(k=>({...k,top:C(k.top),hor:C(k.hor),fog:C(k.fog),sun:C(k.sun),hc:C(k.hc),gc:C(k.gc),cloud:C(k.cloud)}));
export function createClock(){let hour=((ENV.time.start%24)+24)%24,paused=ENV.time.paused,jump=null,speed=1;
 const kf={top:C(0),hor:C(0),fog:C(0),sun:C(0),hc:C(0),gc:C(0),cloud:C(0),si:0,hi:0,st:0},sun=new THREE.Vector3(),moon=new THREE.Vector3();
 function sample(h){let i=0;while(i<K.length-2&&K[i+1].h<=h)i++;const a=K[i],b=K[i+1],u=cl((h-a.h)/(b.h-a.h),0,1),t=u*.55+ss(u)*.45; // mélange linéaire/doux : pas de palier brusque aux heures clés
  
  for(const k of['top','hor','fog','sun','hc','gc','cloud'])kf[k].copy(a[k]).lerp(b[k],t);for(const k of['si','hi','st'])kf[k]=a[k]+(b[k]-a[k])*t}
 function dirs(h){const a=(h-6)/12*Math.PI,s=Math.sin(a);sun.set(Math.cos(a),.9*s,.4*s).normalize();moon.set(-Math.cos(a),-.85*s+.05,-.4*s+.15).normalize()}
 const api={kf,sun,moon,night:0,
  get hour(){return hour},get paused(){return paused},set paused(v){paused=!!v},get speed(){return speed},set speed(v){speed=Math.max(0,v)},
  update(dt){if(jump){jump.t+=dt;const e=ss(cl(jump.t/jump.dur,0,1));hour=((jump.from+jump.d*e)%24+24)%24;if(jump.t>=jump.dur)jump=null}else if(!paused)hour=(hour+dt*speed*24/ENV.time.dayLength)%24;
   sample(hour);dirs(hour);api.night=1-ss(cl((sun.y+.1)/.24,0,1))},
  setHour(h){hour=((h%24)+24)%24;jump=null;sample(hour);dirs(hour);api.night=1-ss(cl((sun.y+.1)/.24,0,1))},
  jumpTo(h,dur=ENV.time.jump){const d=(((h-hour+12)%24)+24)%24-12;jump={from:hour,d,t:0,dur:Math.max(.01,dur)}},
  step(dh){api.jumpTo(hour+dh,1.2)},
  periodIndex(){let k=PERIODS.length-1;for(let i=0;i<PERIODS.length;i++)if(PERIODS[i].h<=hour)k=i;if(hour<PERIODS[0].h)k=PERIODS.length-1;return k},
  periodName(){return PERIODS[api.periodIndex()].n},
  nextPeriod(){const n=(api.periodIndex()+1)%PERIODS.length;api.jumpTo(PERIODS[n].j);return PERIODS[n].n},
  clock(){const h=Math.floor(hour),m=Math.floor((hour-h)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')}};
 api.setHour(hour);return api}
