// Persistance environnementale : l'état du sol (humidité, boue, flaques, neige) et des arbres (frappés, brûlés, souches, pousses) est enregistré dans le navigateur
// et rechargé au démarrage ; le temps écoulé hors ligne fait sécher, fondre et repousser. Format réutilisable par un futur système de sauvegarde (serialize/restore).
import {ENV} from './settings.js';
export function createPersistence(env){const P=ENV.persist,ok=()=>P.on&&typeof localStorage!=='undefined';let acc=0;
 const api={
  save(){if(!ok())return false;try{localStorage.setItem(P.key,JSON.stringify({v:1,saved:Date.now(),hour:env.clock.hour,ground:env.ground.serialize(),fire:env.fire?env.fire.serialize():null}));return true}catch{return false}},
  restore(){if(!ok())return null;let d=null;try{const s=localStorage.getItem(P.key);d=s?JSON.parse(s):null}catch{}if(!d||d.v!==1)return null;
   const el=Math.max(0,Math.min(7*3600,(Date.now()-d.saved)/1000));env.ground.restore(d.ground,el);const n=env.fire?env.fire.restore(d.fire,el):0;if(Number.isFinite(d.hour))env.clock.setHour(d.hour);return{elapsed:el,trees:n}},
  clear(){try{localStorage.removeItem(P.key)}catch{}},
  tick(dt){acc+=dt;if(acc>=P.every){acc=0;api.save()}}};
 if(typeof addEventListener==='function'){addEventListener('pagehide',()=>api.save());if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(document.visibilityState==='hidden')api.save()})}
 return api}
