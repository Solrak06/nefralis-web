/* ═════════════ Planes, pasar a la app e importar texto ═════════════ */
const CATS_PLAN=['Todos','Gimnasio','Fuerza','Salud','Casa','Calistenia','Boxeo'];
let catPlan=leerLS('catPlan','Todos');
const fPlan=Object.assign({dias:0,dur:0,origen:'',q:'',orden:'rec'},leerLS('fPlan',{}));
const cachePlan={};
function vistaPlan(pl){if(!cachePlan[pl.id])cachePlan[pl.id]=rutinaDePlan(pl);return cachePlan[pl.id]}
function datosPlan(pl){const r=vistaPlan(pl),a=analizar(r);const nivel=pl.cfg?.nivel||(/inici|primeros|volver|fundamentos|salud/i.test(pl.n+pl.d)?'princ':/avanz|powerlifting|531|fuerte|phul/i.test(pl.n+pl.id)?'avanz':'inter');return{r,a,dias:r.dias.length,min:a.media,nivel,ejs:r.dias.reduce((s,d)=>s+d.ejs.length,0)}}
function pintarPlanes(){
  guardarLS('fPlan',fPlan);
  const q=norm(fPlan.q).trim();
  let l=PLANES.filter(p=>(catPlan==='Todos'||p.cat===catPlan)).map(p=>[p,datosPlan(p)])
    .filter(([p,x])=>(!fPlan.dias||(fPlan.dias===6?x.dias>=6:x.dias===fPlan.dias))&&(!fPlan.dur||x.min<=fPlan.dur)&&(!fPlan.origen||(fPlan.origen==='app')===!!p.app)&&(!q||norm(p.n+' '+p.d+' '+x.r.dias.map(d=>d.nombre).join(' ')).includes(q)));
  if(fPlan.orden==='dias')l.sort((a,b)=>a[1].dias-b[1].dias);if(fPlan.orden==='min')l.sort((a,b)=>a[1].min-b[1].min);if(fPlan.orden==='az')l.sort((a,b)=>a[0].n.localeCompare(b[0].n,'es'));
  const NIV={princ:'Empezando',inter:'Intermedio',avanz:'Avanzado'};
  RC().innerHTML=`<div class="filtros-plan tarjeta">
     <div class="chips" role="group" aria-label="Tipo de plan">${CATS_PLAN.map(c=>`<button type="button" class="chip" data-cat="${c}" aria-pressed="${c===catPlan}">${c} <span class="muy-tenue num">${c==='Todos'?PLANES.length:PLANES.filter(p=>p.cat===c).length}</span></button>`).join('')}</div>
     <div class="campos">
      <div class="campo busca" style="flex:2 1 220px"><label for="pQ">Buscar</label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="top:auto;bottom:14px;transform:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="pQ" type="search" value="${esc(fPlan.q)}" placeholder="Glúteo, fuerza, casa…" autocomplete="off"></div>
      <div class="campo"><label for="pDias">Días</label><select id="pDias"><option value="0">Cualquiera</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${fPlan.dias===n?'selected':''}>${n}${n===6?' o más':''}</option>`).join('')}</select></div>
      <div class="campo"><label for="pDur">Sesiones de</label><select id="pDur"><option value="0">Cualquier duración</option>${[45,60,75,90].map(n=>`<option value="${n}" ${fPlan.dur===n?'selected':''}>Hasta ${n} min</option>`).join('')}</select></div>
      <div class="campo"><label for="pOrig">Origen</label><select id="pOrig"><option value="">Todos</option><option value="web" ${fPlan.origen==='web'?'selected':''}>Planes de la web</option><option value="app" ${fPlan.origen==='app'?'selected':''}>Plantillas de la app</option></select></div>
      <div class="campo"><label for="pOrd">Orden</label><select id="pOrd"><option value="rec">Recomendado</option><option value="dias" ${fPlan.orden==='dias'?'selected':''}>Menos días</option><option value="min" ${fPlan.orden==='min'?'selected':''}>Sesiones más cortas</option><option value="az" ${fPlan.orden==='az'?'selected':''}>A–Z</option></select></div>
     </div></div>
   <p class="resultados-n">${l.length} ${l.length===1?'plan':'planes'}${fPlan.dias||fPlan.dur||fPlan.origen||q||catPlan!=='Todos'?' · <button class="link-btn" type="button" data-a="limpiar">Quitar filtros</button>':''}</p>
   <div class="planes">${l.map(([p,x],i)=>`<article class="tarjeta plan" data-p="${p.id}">
      <div class="plan-cab"><span class="pill ${p.app?'opc':'acc'}">${p.app?'Plantilla de la app':'Plan Nefralis web'}</span><span class="pill">${p.cat}</span><span class="pill">${NIV[x.nivel]}</span></div>
      <h3>${esc(p.n)}</h3><p>${esc(p.d)}</p>
      <div class="plan-cifras"><span><b>${x.dias}</b> ${x.dias===1?'día':'días'}</span><span><b>≈ ${x.min}</b> min</span><span><b>${x.a.series}</b> series/sem</span></div>
      <div class="plan-dias">${x.r.dias.map(d=>`<span><b>${esc(d.nombre)}</b><small>${d.ejs.length} ${d.tiempos?'por tiempos':'ejercicios'}</small></span>`).join('')}</div>
      <div class="fila-btns" style="margin-top:auto"><button class="btn btn-pri btn-peq" type="button" data-a="cargar">Usar este plan</button><button class="btn btn-sec btn-peq" type="button" data-a="ver">Ver</button><button class="btn btn-sec btn-peq" type="button" data-a="app" title="Copiar el código para importar en la app">${svg('copiar',2)}A la app</button></div>
     </article>`).join('')||'<div class="tarjeta vacio"><h3>Ningún plan con esos filtros</h3><p>Prueba con otro número de días o quita algún filtro. También puedes crear el tuyo en cinco preguntas.</p><button class="btn btn-pri" type="button" data-a="crear">Crear mi rutina</button></div>'}</div>`;
  let t=null;$('#pQ').oninput=e=>{fPlan.q=e.target.value;clearTimeout(t);t=setTimeout(()=>{const pos=e.target.selectionStart;pintarPlanes();const i=$('#pQ');i.focus();i.setSelectionRange(pos,pos)},200)};
  RC().onchange=e=>{const id=e.target.id;if(id==='pDias')fPlan.dias=+e.target.value;if(id==='pDur')fPlan.dur=+e.target.value;if(id==='pOrig')fPlan.origen=e.target.value;if(id==='pOrd')fPlan.orden=e.target.value;pintarPlanes()};
  RC().onclick=e=>{const c=e.target.closest('[data-cat]');if(c){catPlan=c.dataset.cat;guardarLS('catPlan',catPlan);pintarPlanes();return}
    const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='limpiar'){Object.assign(fPlan,{dias:0,dur:0,origen:'',q:''});catPlan='Todos';guardarLS('catPlan',catPlan);pintarPlanes();return}
    if(b.dataset.a==='crear'){irSub('crear');return}
    const pl=PLANES.find(x=>x.id===b.closest('[data-p]')?.dataset.p);if(!pl)return;
    if(b.dataset.a==='ver')verPlan(pl);
    if(b.dataset.a==='cargar')cargarPlan(pl);
    if(b.dataset.a==='app')pasarAApp(vistaPlan(pl));
  };
}
function cargarPlan(pl){
  const go=()=>{const r=rutinaDePlan(pl);marcarCopiaDePlantilla(r,pl);E.borrador=r;E.editandoId=null;guardar();irSub('crear');scrollTo({top:0,behavior:'auto'});toast('Plan cargado. Ajústalo y guárdalo')};
  if(E.borrador)confirmar('Sustituir el borrador','Tienes una rutina sin guardar en el constructor. Si cargas este plan, se sustituye.',go,'Sustituir');else go();
}
function verPlan(pl){
  const {r,a,dias,min,ejs}=datosPlan(pl);
  const c=abrirDialogo({titulo:'Plan',ancho:'860px',cuerpo:`
    <div class="plan-ficha-cab"><div><div class="fila-btns"><span class="pill ${pl.app?'opc':'acc'}">${pl.app?'Plantilla de la app':'Plan Nefralis web'}</span><span class="pill">${pl.cat}</span></div><h2>${esc(pl.n)}</h2><p class="tenue">${esc(pl.d)}</p></div></div>
    <div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div><b>${dias}</b><span>${dias===1?'día':'días'}</span></div><div><b>≈ ${min}</b><span>min por sesión</span></div><div><b>${a.series}</b><span>series / semana</span></div><div><b>${ejs}</b><span>ejercicios</span></div></div>
    <div class="plan-ficha">
     <div><span class="sub">Semana sugerida</span><div class="ts-semana mini" style="margin-top:12px">${DIAS_SEM.map((d,i)=>{const dd=r.dias.find(x=>x.dia===i);return `<div class="${dd?'d-plan d-hecho':''}"><span>${d}</span><i></i><small>${dd?esc(dd.nombre.split(' ')[0]):''}</small></div>`}).join('')}</div>
      <span class="sub" style="margin-top:18px">Músculos que trabaja</span>${mapaSVG({valores:valoresDeGrupos(a.vol,16)})}</div>
     <div class="plan-dias-lista">${r.dias.map(d=>`<div class="tarjeta" style="padding:0;overflow:hidden"><div class="dia-cab" style="padding:10px 14px"><b style="letter-spacing:.1em;text-transform:uppercase;font-size:13px">${esc(d.nombre)}</b>${d.tiempos?'<span class="pill opc">Por tiempos</span>':''}<span class="meta num">≈ ${minutosDia(d)} min</span></div>
      ${d.ejs.map(x=>{const e=CATID[x.id]||{};return `<div class="ej" style="grid-template-columns:36px minmax(0,1fr);padding:8px 14px"><img src="${icono(e.m)}" alt="" style="width:36px;height:36px"><div><button type="button" class="link-ej" data-ficha="${x.id}">${esc(e.n)}</button>${e.propio?' <span class="rol">Propio</span>':e.web?' <span class="rol">Extra</span>':''}<br><small class="tenue">${d.tiempos?`${x.series} × ${tDesc(x.trab)} trabajo · ${tDesc(x.desc)} descanso`:`${x.series} × ${x.reps[0]}–${x.reps[1]}${x.seg?' s':''} · RIR ${x.rir}`}</small></div></div>`}).join('')}</div>`).join('')}</div>
    </div>
    ${fichaPlantilla(pl,r)}
    ${pl.app?'<p class="nota">Esta plantilla ya existe dentro de la app (Rutinas → Plantillas). Aquí puedes ajustarla antes de pasarla.</p>':''}`,
    pie:`<button class="btn btn-sec btn-peq" type="button" id="vpImg">Imagen</button><button class="btn btn-sec btn-peq" type="button" id="vpApp">${svg('copiar',2)}A la app</button><button class="btn btn-pri btn-peq" type="button" id="vpUsar">Usar este plan</button>`});
  $('#vpUsar',c).onclick=()=>{cerrarDialogo();cargarPlan(pl)};$('#vpApp',c).onclick=()=>pasarAApp(r);
  $('#vpImg',c).onclick=()=>{toast('Preparando la imagen…');tarjetaRutina(r).then(cv=>compartirImagen(cv,'nefralis-plan.png'))};
  c.querySelectorAll('[data-ficha]').forEach(b=>b.onclick=()=>abrirFicha(b.dataset.ficha));
}

/* v6.5 · Dosier §13, «Rutinas de creadores»: «autor identificado, fecha, material y revisión de contenido… Compartir
   nunca publica el historial del autor». Sin fechas inventadas: las plantillas no llevan fecha de revisión, y se dice. */
//   El material de las plantillas de la app sale del nombre («con banda», «con barra»…) o de una coincidencia exacta:
//   resolverNombre aproxima para poder cargarlas, pero eso no basta para decir qué material hace falta.
const MAT_KW=[['banda','Bandas elásticas'],['mancuerna','Mancuernas'],['kettlebell','Kettlebell'],['multipower','Multipower'],['polea','Polea'],['maquina','Máquina'],['barra','Barra']];
function materialDeNombre(n){const k=norm(n).replace(/\s+/g,' ').trim();const kw=MAT_KW.find(([c])=>new RegExp('\\b'+c).test(k));if(kw)return kw[1];
  // del catálogo solo se cree el material del boxeo y «peso corporal» (su «Sentadilla búlgara» es con mancuernas; la de calistenia, no)
  const e=CATID[PORNOMBRE[k]];if(!e)return null;return e.box?(EQ_BOX[e.eq]||'Sin material'):(e.eq==='PESO_CORPORAL'?'Peso corporal':null)}
function materialDe(pl,r){
  const l=[];let dudas=0;const pon=k=>{if(k==null)dudas++;else if(!l.includes(k))l.push(k)};
  if(pl.app&&pl.src)pl.src.r.forEach(d=>d.ejs.forEach(z=>pon(materialDeNombre(z.n))));
  else r.dias.forEach(d=>d.ejs.forEach(x=>{const e=CATID[x.id];pon(!e?null:e.box?(EQ_BOX[e.eq]||'Sin material'):(e.eq!=='OTRO'?MATERIAL[e.eq]:null))}));
  // el peso corporal y «sin material» al final: lo importante es lo que hay que tener
  l.sort((a,b)=>(/Peso corporal|Sin material/.test(a))-(/Peso corporal|Sin material/.test(b)));
  return{l,dudas}}
function fichaPlantilla(pl,r){
  const {l:mat,dudas}=materialDe(pl,r);
  return `<dl class="pl-ficha">
    <div><dt>Autor</dt><dd>${pl.app?'Nefralis · plantilla de la app':'Nefralis · plan de la web'}</dd></div>
    ${mat.length?`<div><dt>Material</dt><dd>${esc(mat.join(', '))}${dudas?' y lo que indique cada ejercicio':''}</dd></div>`:''}
    <div><dt>Revisión</dt><dd>Indicaciones generales, pendientes de revisión por un profesional cualificado.</dd></div>
    <div><dt>Tu copia</dt><dd>«Usar este plan» crea tu copia: lo que cambies es tuyo y no toca la plantilla. Si la plantilla cambia después, te lo diremos en Mis rutinas y decidirás si quieres la versión nueva. Compartir una rutina nunca publica tu historial.</dd></div>
  </dl>`}
/* #plan=<id>: las páginas de /rutinas/ abren su plantilla directamente («Abrir en el generador»). */
function abrirPlanDeHash(){
  const h=(location.hash||'').slice(1);if(!h.startsWith('plan='))return;
  const id=decodeURIComponent(h.slice(5)),pl=PLANES.find(p=>p.id===id);
  history.replaceState(null,'','#rutinas');
  if(!pl){toast('No se encuentra esa plantilla: aquí tienes todas');return}
  setTimeout(()=>{irSub('planes');verPlan(pl)},60);
}
addEventListener('hashchange',abrirPlanDeHash);
if(document.readyState==='complete')setTimeout(abrirPlanDeHash,0);else addEventListener('load',()=>setTimeout(abrirPlanDeHash,0));

/* ───────── pasar a la app ───────── */
function textoSimple(d){return d.ejs.map(x=>{const e=CATID[x.id]||{};return `${e.n} ${x.series}x${d.tiempos?x.trab:x.reps[0]}`}).join('\n')}
function pasarAApp(origen){
  // Fijamos el plan visible al abrir: la descarga y cada copia son de la misma revisión.
  const r=JSON.parse(JSON.stringify(origen));
  const copia=r.dias.map(d=>({d,codigo:diaAApp(d,r),simple:textoSimple(d)}));
  const ejercicios=r.dias.flatMap(d=>d.ejs);
  const sinId=new Set(ejercicios.filter(x=>{const e=CATID[x.id];return !e||e.web||e.propio||e.box}).map(x=>CATID[x.id]?.n||x.id));
  const sinSeries=copia.every(({d})=>!d.ejs.length);
  const nombre=norm(r.nombre||'mi-rutina').replace(/[^a-z0-9]+/g,'-');
  let modo='codigo';
  const c=abrirDialogo({titulo:'Llevar a Nefralis',ancho:'720px',cuerpo:`
    <div class="nf-traspaso">
      <div class="nf-balance">${svg('movil')}<div><b>${esc(r.nombre)}</b>
        <span>${copia.length} ${copia.length===1?'día':'días'} · ${ejercicios.length} ejercicios · ${ejercicios.reduce((sum,x)=>sum+Number(x.series||0),0)} series</span></div></div>
      <div class="segmento" id="paModo" role="group" aria-label="Formato de transferencia">
        <button type="button" data-m="codigo" aria-pressed="true">Código de la app</button>
        <button type="button" data-m="simple" aria-pressed="false">Texto simple</button>
      </div>
      <p class="nf-info-app" id="paPasos" aria-live="polite"></p>
      ${sinId.size?`<p class="nf-aviso-app">Revisa en la app estos ejercicios sin identificador de catálogo: ${[...sinId].map(esc).join(', ')}.</p>`:''}
      <div id="paDias"></div>
      <div class="nf-nota-app"><b>¿Todavía no tienes la app?</b><p>Descarga la guía con el orden, las series, las repeticiones y los descansos. Las notas del día y tu historial se quedan fuera.</p></div>
    </div>`,
    pie:`<button class="btn btn-sec btn-peq" type="button" id="paTodo" ${sinSeries?'disabled':''}>${svg('descargar',2)}Descargar códigos</button>
      <button class="btn btn-pri btn-peq" type="button" id="paGuia" ${sinSeries?'disabled':''}>${svg('ficha',2)}Guardar guía (.txt)</button>`});
  const pinta=()=>{
    $$('#paModo button',c).forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===modo));
    $('#paTodo',c).innerHTML=svg('descargar',2)+(modo==='codigo'?'Descargar códigos':'Descargar texto');
    $('#paPasos',c).innerHTML=sinSeries?'Añade ejercicios a tu rutina antes de pasarla a la app.':modo==='codigo'
      ?'Copia un día y pégalo en <b>Rutinas → Importar / Exportar</b>. Repite con cada día. El código conserva el orden, el día, las series, los descansos y los tiempos de boxeo. <strong>Las repeticiones objetivo y el RIR van en la guía aparte.</strong>'
      :'Pega cada día en <b>Rutinas → Importar rutina</b>. El texto usa el nombre, las series y el primer valor del rango. Revisa las repeticiones y los descansos antes de guardar.';
    $('#paDias',c).innerHTML=copia.map(({d,...formatos},i)=>`
      <div class="nf-dia-app">
        <div><div><b>${esc(d.nombre)}</b><small>${d.dia!=null?DIAS_LARGO[d.dia]+' · ':''}${d.ejs.length} ${d.ejs.length===1?'ejercicio':'ejercicios'}</small></div>
        <button class="btn btn-sec btn-peq" type="button" data-copiar="${i}" aria-label="Copiar ${esc(d.nombre)}" ${d.ejs.length?'':'disabled'}>${svg('copiar',2)}Copiar</button></div>
        ${d.ejs.length?`<details><summary>Revisar ${modo==='codigo'?'el código':'el texto'}</summary><pre class="codigo" tabindex="0">${esc(formatos[modo])}</pre></details>`:'<small>No se exportará este día vacío.</small>'}
      </div>`).join('');
  };
  pinta();
  c.onclick=async e=>{
    const m=e.target.closest('[data-m]');
    if(m){modo=m.dataset.m;pinta();return}
    const b=e.target.closest('[data-copiar]');
    if(b){
      const linea=copia[+b.dataset.copiar];
      try{await navigator.clipboard.writeText(linea[modo])}
      catch{
        const details=$('details',b.closest('.nf-dia-app'));details.open=true;
        const pre=$('pre',details);pre.focus();
        const range=document.createRange(),sel=window.getSelection();
        range.selectNodeContents(pre);sel.removeAllRanges();sel.addRange(range);
        toast('Copia la selección manualmente');return;
      }
      b.innerHTML=svg('check',2)+'Copiado';b.classList.add('copiado');
      toast(`Copiado: ${linea.d.nombre}. Pégalo en la app`);
      if(!E.flags?.app){E.flags=Object.assign({},E.flags,{app:true});guardar()}
      return;
    }
    if(e.target.closest('#paTodo')){
      const t=copia.filter(x=>x.d.ejs.length).map(x=>`■ ${x.d.nombre}\n${x[modo]}`).join('\n\n');
      ofrecerArchivo(nombre+'-para-nefralis.txt',t,'text/plain');
    }
    if(e.target.closest('#paGuia'))ofrecerArchivo(nombre+'-guia.txt',rutinaATexto(r),'text/plain;charset=utf-8');
  };
}

/* ───────── importar texto ───────── */
function importarTexto(){
  const c=abrirDialogo({titulo:'Importar texto',ancho:'760px',cuerpo:`
    <p class="tenue">Pega el código que genera <b>Exportar</b> en la app, tus notas tal cual («Sentadilla 3 x 8–10, 90 s», «Zancadas 3x12 por lado», «- Dominadas») o las columnas de una hoja de cálculo (ejercicio, series, reps, descanso). Las líneas que terminan en dos puntos son el nombre del día.</p>
    <textarea class="input" id="imTxt" rows="8" placeholder="Pierna:\nSentadilla con barra 4x6\nPeso muerto rumano 3x8\n- Curl femoral sentado 3 series\n\nTorso:\nPress banca 4x8\nRemo con barra x4"></textarea>
    <div id="imPrev"></div>`,
    pie:`<button class="btn btn-pri btn-peq" type="button" id="imOk" disabled>Crear rutina</button>`});
  let rutina=null;
  const analizarTxt=()=>{
    const t=$('#imTxt',c).value;rutina=null;
    if(!t.trim()){$('#imPrev',c).innerHTML='';$('#imOk',c).disabled=true;return}
    let dias=[];
    try{
      if(t.includes('NEFRALIS_RUTINA_V1/')){dias=t.split(/(?=NEFRALIS_RUTINA_V1\/)/).filter(x=>x.startsWith('NEFRALIS_RUTINA_V1/')).map(x=>appADia(x.split(/\r?\n/)[0]))}
      else{let d=null;parsearPegado(t).forEach(f=>{if(f.dia){d={id:uid(),nombre:f.dia,tipo:'FB',dia:null,ejs:[]};dias.push(d);return}
        if(!d){d={id:uid(),nombre:'Día 1',tipo:'FB',dia:null,ejs:[]};dias.push(d)}
        d.ejs.push(ejDePegado(f))});
        dias=dias.filter(d=>d.ejs.length)}
    }catch(err){$('#imPrev',c).innerHTML='<p class="aviso">Ese código no se ha podido leer. Copia el texto completo que genera Exportar en la app.</p>';$('#imOk',c).disabled=true;return}
    if(!dias.length){$('#imPrev',c).innerHTML='<p class="tenue">No encuentro ejercicios en el texto.</p>';$('#imOk',c).disabled=true;return}
    rutina={id:uid(),nombre:dias.length===1?dias[0].nombre:'Rutina importada',creada:Date.now(),cfg:Object.assign({},CFG_PLAN,{dias:dias.length}),dias};
    const nCat=dias.reduce((a,d)=>a+d.ejs.filter(x=>!CATID[x.id]?.propio).length,0),nTot=dias.reduce((a,d)=>a+d.ejs.length,0);
    $('#imPrev',c).innerHTML=`<div class="campo"><label for="imNom">Nombre de la rutina</label><input id="imNom" value="${esc(rutina.nombre)}" maxlength="60"></div>
      <p class="tenue" style="margin-top:10px">${nTot} ejercicios en ${dias.length} ${dias.length===1?'día':'días'} · ${nCat} reconocidos en el catálogo${nTot>nCat?`, ${nTot-nCat} como ejercicio propio`:''}.</p>
      ${dias.some(d=>d.ejs.some(x=>{const k=IMP_LEIDO.get(x);return k&&(!k.s||!k.r)}))?'<p class="nota imp-nota">Lo que va en gris no venía en el texto y lleva un valor por defecto. Lo puedes cambiar en el editor después de crearla.</p>':''}
      <div class="lista-sel" style="margin-top:8px">${dias.map(d=>`<p class="etq" style="margin-top:6px">${esc(d.nombre)}</p>`+d.ejs.map(x=>{const e=CATID[x.id];return `<div class="fila-imp"><img src="${icono(e.m)}" alt=""><span><b>${esc(e.n)}</b><br><small>${e.propio?'Propio: no está en el catálogo':esc(e.m)} · ${resumenPegado(x)}</small></span>${e.propio?'<span class="pill opc">Propio</span>':'<span class="pill local">✓</span>'}</div>`}).join('')).join('')}</div>`;
    $('#imOk',c).disabled=false;
  };
  let t=null;$('#imTxt',c).oninput=()=>{clearTimeout(t);t=setTimeout(analizarTxt,250)};
  $('#imOk',c).onclick=()=>{if(!rutina)return;rutina.nombre=($('#imNom',c)?.value||rutina.nombre).trim()||'Rutina importada';E.rutinas.push(rutina);if(!E.activa)E.activa=rutina.id;guardar();cerrarDialogo();toast('Rutina importada');irSub('mis')};
  setTimeout(()=>$('#imTxt',c).focus(),60);
}
