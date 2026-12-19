/* ═════════════ v8.0 · Calma: los plegables del lado y las cifras de la portada ═════════════ */
(function(){
  /* un plegable que en escritorio va siempre abierto y en el móvil se resume en una línea */
  const ancho=matchMedia('(min-width:901px)');
  const fijo=id=>{const d=$('#'+id);if(!d)return;const pon=()=>{d.open=ancho.matches||d.dataset.abierto==='1'};pon();ancho.addEventListener('change',pon);
    d.addEventListener('toggle',()=>{if(!ancho.matches)d.dataset.abierto=d.open?'1':''})};
  fijo('ejNivel');
  document.addEventListener('nef-fuerza',e=>{const r=$('#ejNivelRes');if(r)r.textContent=(e.detail&&e.detail.nombre)||''});
  addEventListener('nef-perfil-total',e=>{const r=$('#ejPerfilRes'),d=e.detail||{};if(r)r.textContent=d.n?`${d.esc} · ${d.n} ${d.n===1?'marca':'marcas'}`:'sin marcas'});
  /* la portada dice cuánto hay de verdad */
  /* en el móvil el botón del asistente tapaba controles de las filas: se esconde al bajar y vuelve al subir */
  (function(){const m=$('#muelle');if(!m)return;const movil=matchMedia('(max-width:900px)');let y0=scrollY,tic=false;
    addEventListener('scroll',()=>{if(tic)return;tic=true;requestAnimationFrame(()=>{tic=false;const y=scrollY;
      if(Math.abs(y-y0)<8)return;m.classList.toggle('oculto',movil.matches&&y>y0&&y>120);y0=y})},{passive:true})})();
  const pon=(k,n)=>{const el=$(`[data-cuenta="${k}"]`);if(el&&n>0)el.textContent=n};
  try{pon('ejercicios',CAT.filter(e=>!e.web).length);pon('planes',PLANES.length)}catch(e){}
})();
