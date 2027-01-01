// Sons procéduraux (aucun fichier audio) : pluie selon la surface (herbe/sol, toiture, forêt), vent, crépitement du feu, tonnerre décalé selon la distance.
// Démarre au premier geste de l'utilisateur ; atténué sous abri (grotte). Les emplacements sont prêts pour de vrais fichiers : remplacer les générateurs par des échantillons.
import {ENV} from './settings.js';
export function createAudio(){const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
 if(!AC)return{resume(){},update(){},thunder(){},toggle(){return false},get on(){return false}};
 let ctx=null,master,noise,on=ENV.audio.on;const ch={};
 function init(){if(ctx)return;ctx=new AC();master=ctx.createGain();master.gain.value=on?ENV.audio.volume:0;master.connect(ctx.destination);
  const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;noise=buf;
  const mk=(type,f,q)=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=.9+Math.random()*.2;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start(0,Math.random()*1.5);return{g,fl}};
  ch.grass=mk('bandpass',1800,.5);ch.roof=mk('bandpass',900,1.1);ch.forest=mk('bandpass',3200,.4);ch.wind=mk('lowpass',380,.7);ch.fire=mk('highpass',2600,.6)}
 return{resume(){init();if(ctx.state==='suspended')ctx.resume()},
  // s : {roof, forest, fire} (0..1) ; la pluie sonne différemment sur l'herbe, une toiture ou sous les arbres
  update(rain,wind,shelter,s={}){if(!ctx)return;const k=1-shelter*.85,t=ctx.currentTime,r=Math.pow(Math.min(1.2,rain),.85),roof=(s.roof||0)*(1-shelter),forest=Math.min(1,s.forest||0)*(1-roof);
   ch.grass.g.gain.setTargetAtTime(r*.46*k*(1-roof)*(1-forest*.55),t,.4);ch.grass.fl.frequency.setTargetAtTime(1300+r*1000-shelter*800,t,.5);
   ch.roof.g.gain.setTargetAtTime(r*.5*roof*(.75+.25*Math.random()),t,.12);ch.forest.g.gain.setTargetAtTime(r*.34*forest*k,t,.5);
   ch.wind.g.gain.setTargetAtTime(wind*.35*(1-shelter*.9),t,.6);ch.wind.fl.frequency.setTargetAtTime(240+wind*420,t,.8);
   ch.fire.g.gain.setTargetAtTime((s.fire||0)*.22*(.4+.6*Math.random()),t,.08)},
  thunder(delay,amp){if(!ctx||!on)return;const sr=ctx.createBufferSource();sr.buffer=noise;const f=ctx.createBiquadFilter();f.type='lowpass';const g=ctx.createGain(),t0=ctx.currentTime+delay;
   f.frequency.setValueAtTime(1100,t0);f.frequency.exponentialRampToValueAtTime(70,t0+3.2);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.01,amp*1.1),t0+.08);g.gain.exponentialRampToValueAtTime(.0001,t0+3.6);sr.connect(f);f.connect(g);g.connect(master);sr.start(t0,Math.random(),3.8)},
  toggle(){on=!on;if(master)master.gain.value=on?ENV.audio.volume:0;return on},get on(){return on}}}
