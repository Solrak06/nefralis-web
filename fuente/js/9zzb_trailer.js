/* ═════════════ v8.2 · Tráiler de la app (portada y «La app») ═════════════
   Se reproduce en silencio al verse y se pausa al salir; el botón activa el sonido (y lo quita en los demás). */
(function(){
  const secs=[...document.querySelectorAll('.trailer-sec')];if(!secs.length)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const todos=secs.map(s=>s.querySelector('video'));
  const pinta=()=>secs.forEach(s=>{const v=s.querySelector('video'),b=s.querySelector('.trailer-sonido');
    b.setAttribute('aria-pressed',String(!v.muted));s.classList.toggle('sonando',!v.paused)});
  /* las partes: la pastilla va con el vídeo; al pulsar una, se ve esa parte y se para con el dato ya completo */
  const sigue=s=>{const v=s.querySelector('video'),l=[...s.querySelectorAll('.caps button')],va=s.querySelector('.trailer-va');if(!l.length)return;let raf=0;
    const mira=()=>{raf=0;const t=v.currentTime;if(v.duration)va.style.setProperty('--va',(t/v.duration).toFixed(4));
      if(v._tope&&t>=v._tope-.07){v.pause();v._tope=0;return}
      if(!v._tope){const b=l.find(b=>t>=+b.dataset.de&&t<+b.dataset.a);l.forEach(x=>{if(x===b){if(!x.hasAttribute('aria-current'))x.setAttribute('aria-current','true')}else x.removeAttribute('aria-current')})}
      if(!v.paused)raf=requestAnimationFrame(mira)};
    const empieza=()=>{if(!raf)raf=requestAnimationFrame(mira)};v.addEventListener('play',empieza);v.addEventListener('seeked',empieza);
    l.forEach(b=>b.addEventListener('click',()=>{l.forEach(x=>x===b?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));v._tope=+b.dataset.a;const ve=()=>{v.currentTime=+b.dataset.de+.03;juega(v)};if(v.readyState>0)ve();else{v.addEventListener('loadedmetadata',ve,{once:true});v.load()}
      if(innerWidth<801)s.querySelector('.trailer-arco').scrollIntoView({block:'center',behavior:quieto?'auto':'smooth'})}))};
  const juega=v=>{const p=v.play();if(p&&p.catch)p.catch(()=>{});};
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;
    if(e.isIntersecting&&e.intersectionRatio>.45){if(!quieto||!v.muted)juega(v)}else if(!v.paused){v.pause();v.muted=true}
    pinta()}),{threshold:[0,.45,.8]});
  todos.forEach(v=>{io.observe(v);v.addEventListener('play',pinta);v.addEventListener('pause',pinta)});
  // las figuras de la portada y la primera imagen del vídeo se piden al acercarse, no al abrir la web
  const cerca=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const v=e.target;v.classList.add('cerca');if(v.dataset.poster)v.poster=v.dataset.poster;cerca.unobserve(v)}}),{rootMargin:'500px'});
  [...todos,...document.querySelectorAll('#v-inicio>.sec')].forEach(v=>cerca.observe(v));
  secs.forEach(s=>{const v=s.querySelector('video');
    s.querySelector('.trailer-sonido').addEventListener('click',()=>{const on=v.muted;todos.forEach(x=>{if(x!==v){x.muted=true}});v.muted=!on;if(on){v._tope=0;if(v.ended||v.currentTime>v.duration-.3)v.currentTime=0;juega(v)}pinta()});
    s.querySelector('.trailer-play').addEventListener('click',()=>{v.muted=false;v._tope=0;todos.forEach(x=>{if(x!==v)x.muted=true});juega(v);pinta()});
    v.addEventListener('click',()=>{v._tope=0;v.paused?juega(v):v.pause()});sigue(s);
  });
  addEventListener('hashchange',()=>todos.forEach(v=>{if(!v.closest('.vista.activa')){v.pause();v.muted=true}}));
  pinta();
})();
