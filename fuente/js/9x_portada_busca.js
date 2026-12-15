/* ═════════════ v6.1 · Buscador de la portada y alimentos en el buscador global ═════════════
   Los alimentos (311) y los ejercicios con baremo viven en assets/datos/sitio.json, el mismo archivo que
   usan las páginas de consulta. Se pide la primera vez que alguien va a buscar, no al cargar la portada. */
const SITIO_B={d:null,p:null};
function cargarSitioB(){
  if(SITIO_B.d)return Promise.resolve(SITIO_B.d);
  if(!window.NefralisSitio)return Promise.reject(new Error('sin datos'));
  return SITIO_B.p||(SITIO_B.p=NefralisSitio.datos().then(D=>{
    SITIO_B.d={al:D.al.map(a=>({s:a.s,n:a.n[0].toUpperCase()+a.n.slice(1),q:norm(a.n),alias:(a.al||[]).map(norm),k:a.k,p:a.p,gr:a.gr})),
      ej:D.ej.map(e=>({s:e.s,n:e.n,q:norm(e.n),m:e.m}))};return SITIO_B.d}).catch(e=>{SITIO_B.p=null;throw e}));
}
/* 0 igual · 1 es su otro nombre («pollo» → pechuga de pollo) · 2 empieza así · 3 una palabra empieza así · 4 lo contiene · 5 su otro nombre empieza así */
function puntosB(q,x){
  if(x.q===q)return 0;if(x.alias&&x.alias.includes(q))return 1;if(x.q.startsWith(q))return 2;
  if(x.q.split(/[\s,()-]+/).some(w=>w.startsWith(q)))return 3;if(q.length>2&&x.q.includes(q))return 4;
  if(q.length>2&&x.alias&&x.alias.some(a=>a.startsWith(q)))return 5;return 9;
}
function buscarSitio(texto,max){
  const D=SITIO_B.d,q=norm(texto).trim();if(!D||!q)return[];
  /* a igualdad de puntos: en alimentos, el nombre más corto (el alimento base); en ejercicios, el orden del catálogo (los básicos van primero) */
  const al=[],ej=[];
  D.al.forEach(a=>{const p=puntosB(q,a);if(p<9)al.push({p,tipo:'al',x:a})});
  D.ej.forEach(e=>{const p=puntosB(q,e);if(p<9)ej.push({p,tipo:'ej',x:e})});
  al.sort((a,b)=>a.p-b.p||a.x.n.length-b.x.n.length);
  return[...al,...ej].sort((a,b)=>a.p-b.p).slice(0,max||7);
}
const filaB=r=>r.tipo==='al'
  ?`<a class="ib-f" href="calorias/${r.x.s}/"><span class="ib-k"><b>${Math.round(r.x.k)}</b>kcal</span><span class="ib-n"><b>${esc(r.x.n)}</b><small>${fmt(r.x.p)} g de proteína por 100 g · ${esc(r.x.gr)}</small></span><span class="ib-t">Alimento</span></a>`
  :`<a class="ib-f" href="ejercicios/${r.x.s}/"><img src="${icono(r.x.m)}" alt="" width="40" height="40"><span class="ib-n"><b>${esc(r.x.n)}</b><small>${esc(r.x.m)} · técnica y niveles de fuerza</small></span><span class="ib-t">Ejercicio</span></a>`;

(function(){
  const caja=$('#introBusca');if(!caja)return;
  const inp=$('#ibq',caja),res=$('#ibRes',caja),estado=$('#ibEstado',caja);
  const PRUEBA=[['al','arroz-blanco'],['al','huevo-cocido'],['al','platano'],['ej','press-banca-con-barra'],['ej','sentadilla-con-barra'],['ej','dominadas']];
  let pedido=0;
  const abre=si=>{res.hidden=!si;if(!si)pedido++};
  const pinta=()=>{
    const D=SITIO_B.d,t=inp.value.trim();
    if(!D){res.innerHTML='<p class="ib-nota">Cargando…</p>';abre(true);return}
    if(!t){
      const l=PRUEBA.map(([tipo,s])=>({tipo,x:(tipo==='al'?D.al:D.ej).find(x=>x.s===s)})).filter(r=>r.x);
      res.innerHTML=`<p class="ib-nota">Prueba con</p><div class="ib-chips">${l.map(r=>`<a href="${r.tipo==='al'?'calorias':'ejercicios'}/${r.x.s}/">${esc(r.x.n)}</a>`).join('')}</div>`;
      estado.textContent='';abre(true);return}
    const l=buscarSitio(t,6),b=leerBusqueda(t);
    const n=(b.casa||b.pal.length)&&t.length>=2?filtrarEj({q:t}).length:0;
    const todos=n?`<a class="ib-f nf-busqueda" href="#ejercicios" data-catalogo><span class="ib-k">${svg('pesa')}</span><span class="ib-n"><b>Ver ${n} ${n===1?'ejercicio':'ejercicios'}</b><small>Filtrar la biblioteca por «${esc(t)}»</small></span>${svg('avance')}</a>`:'';
    res.innerHTML=l.length||n?(l.length?l.slice(0,2).map(filaB).join(''):'')+todos+l.slice(2).map(filaB).join('')
      :`<p class="ib-nota">Sin coincidencias para «${esc(t)}». Prueba «press», «espalda en casa» o «arroz». También puedes abrir la <a href="calorias/">tabla de alimentos</a> o la <a href="#ejercicios">biblioteca</a>.</p>`;
    estado.textContent=String(l.length+(n?1:0))+' opciones';abre(true)};
  res.addEventListener('click',e=>{
    if(!e.target.closest('[data-catalogo]')||e.ctrlKey||e.metaKey||e.shiftKey)return;
    $('[aria-controls=nfCatalogo]').click();
    quitarFiltroEj('todo');
    $('#buscaEj').value=fEj.q=inp.value.trim();
    pintarBiblioteca();abre(false);
  });
  const carga=()=>{const n=++pedido;if(!SITIO_B.d)pinta();
    cargarSitioB().then(()=>{if(n===pedido&&document.activeElement===inp)pinta()})
      .catch(()=>{if(n!==pedido||document.activeElement!==inp)return;res.innerHTML='<p class="ib-nota">No se ha podido cargar el buscador. Ve a la <a href="calorias/">tabla de calorías</a> o a los <a href="ejercicios/">ejercicios</a>.</p>';abre(true)})};
  /* si la lista no cabe debajo, sube el buscador hasta dejarle sitio */
  const sitio=()=>{if(innerHeight-caja.getBoundingClientRect().bottom<340)caja.scrollIntoView({behavior:sinMovimiento()?'auto':'smooth',block:'start'})};
  inp.addEventListener('focus',()=>{carga();sitio()});
  inp.addEventListener('input',()=>{if(SITIO_B.d)pinta();else carga()});
  const enlaces=()=>$$('a',res);
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){if(res.hidden)pinta();const a=enlaces()[0];if(a){e.preventDefault();a.focus()}}
    else if(e.key==='Enter'){e.preventDefault();if(res.hidden)pinta();const a=$('a.ib-f',res);if(a)a.click()}
    else if(e.key==='Escape'&&!res.hidden){e.preventDefault();abre(false)}});
  res.addEventListener('keydown',e=>{const l=enlaces(),i=l.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(l[i+1]||l[i]).focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();(i>0?l[i-1]:inp).focus()}
    else if(e.key==='Escape'){e.preventDefault();inp.focus({preventScroll:true});abre(false)}});
  document.addEventListener('pointerdown',e=>{if(!caja.contains(e.target))abre(false)});
  caja.addEventListener('focusout',()=>setTimeout(()=>{if(!caja.contains(document.activeElement))abre(false)},0));
})();

/* buscador global (Ctrl+K): también alimentos, y la sección de Calorías */
{const _ib3=indiceBusqueda;indiceBusqueda=function(){const l=_ib3();
  l.splice(1,0,{tipo:'Sección',t:'Calorías',d:'Tabla de calorías, tu plato y lo que necesitas al día',ir:()=>{location.hash='calorias'}});
  if(SITIO_B.d)SITIO_B.d.al.forEach(a=>l.push({tipo:'Alimento',t:a.n,d:`${Math.round(a.k)} kcal por 100 g · ${a.gr}`,ir:()=>{location.href='calorias/'+a.s+'/'}}));
  return l}}
