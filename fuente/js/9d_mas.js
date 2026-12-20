/* ═════════════ Planes destacados, métricas y series reales ═════════════ */
function pintarDestacados(){
  const ids=['w_ul4','a_ppl','w_manc','a_boxeo_saco'];
  const l=ids.map(id=>PLANES.find(p=>p.id===id)).filter(Boolean);
  $('#planesDestacados').innerHTML=l.map(p=>{const r=vistaPlan(p);return `<article class="tarjeta plan" data-p="${p.id}"><div class="plan-cab"><span class="pill ${p.app?'opc':'acc'}">${p.app?'Plantilla de la app':'Plan Nefralis web'}</span><span class="pill">${p.cat}</span></div>
    <h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><div class="plan-dias">${r.dias.map(d=>`<span><b>${esc(d.nombre)}</b><small>${d.ejs.length} ${d.tiempos?'técnicas':'ejercicios'}</small></span>`).join('')}</div>
    <div class="fila-btns" style="margin-top:auto"><button class="btn btn-pri btn-peq" type="button" data-a="cargar">Usar este plan</button><button class="btn btn-sec btn-peq" type="button" data-a="app">${svg('copiar',2)}A la app</button></div></article>`}).join('');
  const n=$('#planesDestacados').parentElement.querySelector('a[href="#planes"]');if(n)n.textContent=`Ver los ${PLANES.length} planes`;
}
$('#planesDestacados').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const pl=PLANES.find(x=>x.id===b.closest('[data-p]').dataset.p);if(!pl)return;
  if(b.dataset.a==='cargar'){location.hash='rutinas';setTimeout(()=>cargarPlan(pl),0)}
  if(b.dataset.a==='app')pasarAApp(vistaPlan(pl))};
pintarDestacados();

/* cómo leer las métricas (dossier, sección 35) */
const METRICAS=[
 ['1RM estimado','Una estimación de tu máximo a una repetición, con la media de Epley y Brzycki y solo con series de 1 a 12 repeticiones.','Que equivale a una prueba máxima real. Puede variar varios kilos.','Los PR se marcan cuando tu 1RM estimado supera tu mejor marca anterior.'],
 ['Nivel de fuerza','Dónde está tu marca frente a estándares de gimnasio para tu sexo y peso corporal, en los 12 escalones de la app.','Un diagnóstico de lo que vales ni una comparación justa entre cuerpos distintos.','Cada ficha de la biblioteca enseña los diez umbrales con tu peso.'],
 ['Volumen','Las series de trabajo que haces por músculo y semana; los músculos que ayudan cuentan media serie.','Que más volumen siempre es mejor. Hay un punto a partir del cual cuesta recuperar.','El constructor marca un rango orientativo según tu objetivo y tu nivel.'],
 ['Tonelaje','La suma de kilos por repeticiones de una sesión o una semana. Sirve para ver tendencias.','Que puedas comparar ejercicios distintos o a dos personas por esa cifra.','El historial lo enseña por semanas.'],
 ['Racha y constancia','Los días o semanas seguidos en los que has entrenado. Una sesión registrada cuenta; una serie suelta, no.','Que descansar es fracasar. Un descanso planificado no rompe nada importante.','El mapa de constancia mira semanas, no días sueltos.'],
 ['Sugerencia de peso','Una propuesta basada en tu última sesión: si completaste el rango, sube; si no, mantén.','Una prescripción. Si un día no estás, quédate en el peso de siempre.','Es la doble progresión del modo Entrenar.']
];
if($('#metricas'))$('#metricas').innerHTML=METRICAS.map(([t,si,no,en])=>`<div class="tarjeta metrica"><h3>${t}</h3><p class="si">${si}</p><p class="no">${no}</p><p class="en">${en}</p></div>`).join('');

/* historial: series hechas por músculo en los últimos 7 días */
function seriesReales(ses){
  const desde=Date.now()-7*864e5,vol=Object.fromEntries(GRUPOS.map(g=>[g,0]));
  ses.filter(s=>s.fin>=desde).forEach(s=>s.ejs.forEach(x=>{const e=CATID[x.id];if(!e)return;Object.entries(credito(e)).forEach(([g,w])=>{if(g in vol)vol[g]+=x.series.length*w})}));
  const max=Math.max(12,...Object.values(vol));
  return `<div class="tarjeta" style="padding:18px"><span class="sub">Series esta semana</span>${mapaSVG({valores:valoresDeGrupos(vol,16)})}<div class="vol-lista">${GRUPOS.map(g=>`<div class="vol"><span>${g}</span><span class="pista"><span class="relleno" style="width:${vol[g]/max*100}%"></span></span><b>${fmt(vol[g],vol[g]%1?1:0)}</b></div>`).join('')}</div><p class="nota" style="margin-top:10px">Series registradas en los últimos 7 días, contadas igual que en el constructor.</p></div>`;
}
