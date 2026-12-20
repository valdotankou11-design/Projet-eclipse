// Interface : un seul bouton discret qui ouvre le menu, et se referme après chaque choix.
const $=id=>document.getElementById(id);
export function initHud(cb){
  const hud=$('hud'),fab=$('fab'),toast=$('toast'),hint=$('hint');
  const views=[...document.querySelectorAll('[data-view]')],act=n=>document.querySelector(`[data-act="${n}"]`);
  let idleT,toastT;
  const isOpen=()=>hud.classList.contains('open');
  const open=v=>{hud.classList.toggle('open',v);fab.setAttribute('aria-expanded',v);wake()};
  const say=t=>{toast.textContent=t;toast.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('show'),1600)};
  const wake=()=>{fab.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>{if(!isOpen())fab.classList.add('idle')},3000)};
  const doTime=()=>{const n=cb.onTime();$('timeLbl').textContent=n;say('Ambiance · '+n)};
  const doShadows=()=>{const on=cb.onShadows();act('shadows').classList.toggle('on',on);say(on?'Ombres activées':'Ombres désactivées')};
  const doMarks=()=>{const on=cb.onMarkers();act('markers').classList.toggle('on',on);say(on?'Emplacements affichés':'Emplacements masqués')};
  fab.onclick=()=>open(!isOpen());
  views.forEach(b=>b.onclick=()=>{cb.onView(b.dataset.view);open(false)});
  act('time').onclick=()=>{doTime();open(false)};
  act('markers').onclick=()=>{doMarks();open(false)};act('shadows').onclick=()=>{doShadows();open(false)};
  act('fullscreen').onclick=()=>{cb.onFullscreen();open(false)};
  document.addEventListener('pointerdown',e=>{wake();if(isOpen()&&!hud.contains(e.target))open(false)});
  addEventListener('keydown',e=>{wake();const k=e.key.toLowerCase(),v=['tour','aerial','ground','free'];
    if(k==='v')open(!isOpen());else if(k==='escape')open(false);
    else if(k>='1'&&k<='4')cb.onView(v[k-1]);else if(k==='t')doTime();else if(k==='m')doMarks();else if(k==='o')doShadows();else if(k==='f')cb.onFullscreen()});
  wake();
  return{
    setView(id,silent){views.forEach(b=>b.classList.toggle('on',b.dataset.view===id));
      if(!silent)say(views.find(b=>b.dataset.view===id).dataset.label)},
    showHint(){hint.classList.add('show');setTimeout(()=>hint.classList.remove('show'),5000)},
    hideFullscreen(){act('fullscreen').style.display='none'}}}
