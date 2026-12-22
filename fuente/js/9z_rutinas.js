/* ═════════════ v6.2 · Rutinas: empezar en un toque cuando aún no hay ninguna ═════════════
   Debajo del aviso «Aún no tienes rutinas» salen tres planes de la web para tres situaciones distintas
   (empezar en el gimnasio, ganar músculo, entrenar en casa), con su semana dibujada y «Usar este plan». */
const EMPIEZA_PLANES=[['w_inicio','Si empiezas'],['w_ul4','Para ganar músculo'],['w_manc3','Si entrenas en casa']];
const _pintarMis=pintarMis;
pintarMis=function(){
  _pintarMis();
  if(E.rutinas.length)return;
  /* bajo el h1 de la pantalla, el aviso es de nivel 2 (antes saltaba de h1 a h3) */
  const av=$('.vacio h3',RC());if(av)av.setAttribute('aria-level','2');
  const l=EMPIEZA_PLANES.map(([id,por])=>[PLANES.find(p=>p.id===id),por]).filter(x=>x[0]);if(!l.length)return;
  const caja=document.createElement('section');caja.className='empieza';caja.setAttribute('aria-labelledby','h-empieza');
  caja.innerHTML=`<h3 id="h-empieza" aria-level="2">O empieza ya con uno de estos planes</h3><div class="planes">${l.map(([p,por])=>{const x=datosPlan(p);
    return `<article class="plan" data-p="${p.id}">
      <div><h3 aria-level="3"><button type="button" data-e="ver">${esc(p.n)}</button></h3><p>${esc(p.d)}</p></div>
      <div>${semanaPlan(x.r)}<div class="plan-cifras"><span><b>${x.dias}</b> días</span><span><b>≈ ${x.min}</b> min</span><span><b>${x.a.series}</b> series/sem</span></div><div class="plan-cab">${por}</div></div>
      <button class="btn btn-sec" type="button" data-e="cargar">Usar este plan</button></article>`}).join('')}</div>`;
  RC().appendChild(caja);
  caja.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;e.stopPropagation();
    const pl=PLANES.find(p=>p.id===b.closest('[data-p]').dataset.p);if(!pl)return;if(b.dataset.e==='ver')verPlan(pl);else cargarPlan(pl)});
};
