/* ═════════════ v8.0 · Calma: los plegables del lado y las cifras de la portada ═════════════ */
(function(){
  /* un plegable que en escritorio va siempre abierto y en el móvil se resume en una línea */
  const ancho=matchMedia('(min-width:901px)');
  const fijo=id=>{const d=$('#'+id);if(!d)return;const pon=()=>{d.open=ancho.matches||d.dataset.abierto==='1'};pon();ancho.addEventListener('change',pon);
    d.addEventListener('toggle',()=>{if(!ancho.matches)d.dataset.abierto=d.open?'1':''})};
  document.addEventListener('nef-fuerza',e=>{const r=$('#ejNivelRes');if(r)r.textContent=(e.detail&&e.detail.nombre)||''});
  addEventListener('nef-perfil-total',e=>{const r=$('#ejPerfilRes'),d=e.detail||{};if(r)r.textContent=d.n?`${d.esc} · ${d.n} ${d.n===1?'marca':'marcas'}`:'sin marcas'});
  /* la portada dice cuánto hay de verdad */
  /* en el móvil el botón del asistente tapaba controles de las filas: se esconde al bajar y vuelve al subir */
  (function(){const m=$('#muelle');if(!m)return;const movil=matchMedia('(max-width:900px)');let y0=scrollY,tic=false;
    addEventListener('scroll',()=>{if(tic)return;tic=true;requestAnimationFrame(()=>{tic=false;const y=scrollY;
      if(Math.abs(y-y0)<8)return;m.classList.toggle('oculto',movil.matches&&y>y0&&y>120);y0=y})},{passive:true})})();
  /* iconos de las pestañas de Rutinas y la cuenta solo si hay rutinas */
  document.querySelectorAll('#subRut [data-ic]').forEach(i=>{i.outerHTML=svg(i.dataset.ic,1.7)});
  (function(){const c=$('#cuentaRut');if(!c)return;const ver=()=>{c.hidden=!(+c.textContent>0)};ver();new MutationObserver(ver).observe(c,{childList:true,characterData:true,subtree:true})})();
  const pon=(k,n)=>{if(n>0)$$(`[data-cuenta="${k}"]`).forEach(el=>el.textContent=n)};
  try{pon('ejercicios',(typeof TODOS_EJ!=='undefined'?TODOS_EJ:CAT).length);pon('planes',PLANES.length)}catch(e){}
})();
