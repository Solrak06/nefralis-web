/* ═════════════ v8.2 · Tráiler de la app (portada y «La app») ═════════════
   Se reproduce en silencio al verse y se pausa al salir; el botón activa el sonido (y lo quita en los demás). */
(function(){
  const secs=[...document.querySelectorAll('.trailer-sec')];if(!secs.length)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const todos=secs.map(s=>s.querySelector('video'));
  const pinta=()=>secs.forEach(s=>{const v=s.querySelector('video'),b=s.querySelector('.trailer-sonido');
    b.setAttribute('aria-pressed',String(!v.muted));b.textContent=v.muted?'Activar sonido':'Quitar sonido';s.classList.toggle('sonando',!v.paused)});
  const juega=v=>{const p=v.play();if(p&&p.catch)p.catch(()=>{});};
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;
    if(e.isIntersecting&&e.intersectionRatio>.45){if(!quieto||!v.muted)juega(v)}else if(!v.paused){v.pause();v.muted=true}
    pinta()}),{threshold:[0,.45,.8]});
  todos.forEach(v=>{io.observe(v);v.addEventListener('play',pinta);v.addEventListener('pause',pinta)});
  // las figuras de la portada y la primera imagen del vídeo se piden al acercarse, no al abrir la web
  const cerca=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const v=e.target;v.classList.add('cerca');if(v.dataset.poster)v.poster=v.dataset.poster;cerca.unobserve(v)}}),{rootMargin:'500px'});
  [...todos,...document.querySelectorAll('#v-inicio>.sec')].forEach(v=>cerca.observe(v));
  secs.forEach(s=>{const v=s.querySelector('video');
    s.querySelector('.trailer-sonido').addEventListener('click',()=>{const on=v.muted;todos.forEach(x=>{if(x!==v){x.muted=true}});v.muted=!on;if(on){if(v.ended||v.currentTime>v.duration-.3)v.currentTime=0;juega(v)}pinta()});
    s.querySelector('.trailer-play').addEventListener('click',()=>{v.muted=false;todos.forEach(x=>{if(x!==v)x.muted=true});juega(v);pinta()});
    v.addEventListener('click',()=>{v.paused?juega(v):v.pause()});
  });
  addEventListener('hashchange',()=>todos.forEach(v=>{if(!v.closest('.vista.activa')){v.pause();v.muted=true}}));
  pinta();
})();
