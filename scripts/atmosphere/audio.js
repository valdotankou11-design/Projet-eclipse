// Sons procéduraux (aucun fichier) : pluie, vent, tonnerre décalé selon la distance. Démarre au premier geste de l'utilisateur ; muet par défaut si l'audio est indisponible.
import {ENV} from './settings.js';
export function createAudio(){const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
 if(!AC)return{resume(){},update(){},thunder(){},toggle(){return false},get on(){return false}};
 let ctx=null,master,rainG,rainF,windG,windF,noise,on=ENV.audio.on;
 function init(){if(ctx)return;ctx=new AC();master=ctx.createGain();master.gain.value=on?ENV.audio.volume:0;master.connect(ctx.destination);
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;noise=buf;
  const mk=(type,f,q)=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start();return{g,fl}};
  const r=mk('bandpass',1800,.5),w=mk('lowpass',380,.7);rainG=r.g;rainF=r.fl;windG=w.g;windF=w.fl}
 return{resume(){init();if(ctx.state==='suspended')ctx.resume()},
  update(rain,wind,shelter){if(!ctx)return;const k=1-shelter*.85,t=ctx.currentTime;rainG.gain.setTargetAtTime(rain*.5*k,t,.4);rainF.frequency.setTargetAtTime(1500+rain*900-shelter*900,t,.5);windG.gain.setTargetAtTime(wind*.35*(1-shelter*.9),t,.6);windF.frequency.setTargetAtTime(240+wind*420,t,.8)},
  thunder(delay,amp){if(!ctx||!on)return;const s=ctx.createBufferSource();s.buffer=noise;const f=ctx.createBiquadFilter();f.type='lowpass';const g=ctx.createGain(),t0=ctx.currentTime+delay;
   f.frequency.setValueAtTime(1100,t0);f.frequency.exponentialRampToValueAtTime(70,t0+3.2);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.01,amp*1.1),t0+.08);g.gain.exponentialRampToValueAtTime(.0001,t0+3.6);s.connect(f);f.connect(g);g.connect(master);s.start(t0,Math.random(),3.8)},
  toggle(){on=!on;if(master)master.gain.value=on?ENV.audio.volume:0;return on},get on(){return on}}}
