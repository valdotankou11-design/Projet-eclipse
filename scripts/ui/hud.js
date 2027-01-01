// Interface : un seul bouton discret qui ouvre le menu, et se referme après chaque choix.
import {WEATHER} from '../atmosphere/settings.js';
const $=id=>document.getElementById(id);
const IC={clair:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',nuageux:'<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4 4 0 0 1 17 18z"/>',couvert:'<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4 4 0 0 1 17 18z"/><path d="M5 21h14"/>',
 brouillard:'<path d="M4 9h16M3 13h18M6 17h12"/>',neige:'<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/>',orage:'<path d="M7 13a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 3.5 4 4 0 0 1 17 13z"/><path d="M12 13l-2 4h3l-2 4"/>'},
 RAIN='<path d="M7 14a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 4.5 4 4 0 0 1 17 14z"/><path d="M9 17v2M13 17v2"/>',MODE={manuel:'Manuel',auto:'Automatique',neutre:'Neutre'};
export function initHud(cb){
  const hud=$('hud'),fab=$('fab'),toast=$('toast'),hint=$('hint');
  const views=[...document.querySelectorAll('[data-view]')],act=n=>document.querySelector(`[data-act="${n}"]`);
  let idleT,toastT;
  const isOpen=()=>hud.classList.contains('open');
  const open=v=>{if(!v){$('weatherList').classList.remove('open');$('toolsList').classList.remove('open')}hud.classList.toggle('open',v);fab.setAttribute('aria-expanded',v);wake()};
  const say=t=>{toast.textContent=t;toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),1600)};
  const wake=()=>{fab.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>{if(!isOpen())fab.classList.add('idle')},3000)};
  const doTime=()=>{const n=cb.onTime();$('timeLbl').textContent=n;say('Ambiance · '+n)};
  const doShadows=()=>{const on=cb.onShadows();act('shadows').classList.toggle('on',on);say(on?'Ombres activées':'Ombres désactivées')};
  const doMarks=()=>{const on=cb.onMarkers();act('markers').classList.toggle('on',on);say(on?'Emplacements affichés':'Emplacements masqués')};
  fab.onclick=()=>open(!isOpen());
  views.forEach(b=>b.onclick=()=>{cb.onView(b.dataset.view);open(false)});
  act('time').onclick=()=>{doTime();open(false)};
  // la liste des météos est construite à partir des réglages : ajouter une météo dans settings.js suffit à la faire apparaître
  const list=$('weatherList');for(const[k,v]of Object.entries(WEATHER)){const b=document.createElement('button');b.className='item sub-item';b.dataset.weather=k;b.dataset.label=v.label;b.innerHTML='<svg viewBox="0 0 24 24">'+(IC[k]||RAIN)+'</svg>'+v.label;list.appendChild(b)}
  const W=[...document.querySelectorAll('[data-weather]')],T=[...document.querySelectorAll('[data-tool]')];
  act('wmode').onclick=()=>{const m=cb.onMode();$('wmodeLbl').textContent=MODE[m];say('Mode météo · '+MODE[m]);open(false)};
  act('tools').onclick=()=>$('toolsList').classList.toggle('open');
  T.forEach(b=>b.onclick=()=>{const r=cb.onTool(b.dataset.tool);if(typeof r==='string')say(r);open(false)});
  act('weather').onclick=()=>$('weatherList').classList.toggle('open'); // la liste s'ouvre sous le bouton ; le menu reste ouvert
  W.forEach(b=>b.onclick=()=>{cb.onWeather(b.dataset.weather);say('Météo · '+b.dataset.label);open(false)});
  act('clock').onclick=()=>{const p=cb.onClock();$('clockLbl').textContent=p?'Figé':'Animé';act('clock').classList.toggle('on',p);say(p?'Temps figé':'Temps animé');open(false)};
  act('markers').onclick=()=>{doMarks();open(false)};act('shadows').onclick=()=>{doShadows();open(false)};
  act('fullscreen').onclick=()=>{cb.onFullscreen();open(false)};
  document.addEventListener('pointerdown',e=>{wake();if(isOpen()&&!hud.contains(e.target))open(false)});
  addEventListener('keydown',e=>{wake();const k=e.key.toLowerCase(),v=['tour','aerial','ground','free'];
    if(k==='v')open(!isOpen());else if(k==='escape')open(false);
    else if(k>='1'&&k<='4')cb.onView(v[k-1]);else if(k==='t')doTime();else if(k==='m')doMarks();else if(k==='o')doShadows();else if(k==='f')cb.onFullscreen()});
  wake();
  return{
    setLabels(o){if(o.mode)$('wmodeLbl').textContent=MODE[o.mode];if(o.speed)$('speedLbl').textContent='×'+o.speed;$('timeLbl').textContent=o.time;const b=W.find(x=>x.dataset.weather===o.weather);if(b)$('weatherLbl').textContent=b.dataset.label;W.forEach(x=>x.classList.toggle('on',x===b));$('clockLbl').textContent=o.paused?'Figé':'Animé';act('clock').classList.toggle('on',!!o.paused)},
    setView(id,silent){views.forEach(b=>b.classList.toggle('on',b.dataset.view===id));
      if(!silent)say(views.find(b=>b.dataset.view===id).dataset.label)},
    showHint(){hint.classList.add('show');setTimeout(()=>hint.classList.remove('show'),5000)},
    hideFullscreen(){act('fullscreen').style.display='none'}}}
