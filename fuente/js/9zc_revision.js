/* ═════════════ v6.4 · «Necesitan un vistazo» también en la web (dosier §06, ENT-03) ═════════════
   Las mismas tres razones, el mismo orden y las mismas frases que RevisionAlumnos.kt en la app,
   para que un alumno no salga por una cosa en el móvil y por otra en el ordenador:
   1. Lleva 10 días o más sin registrar nada.
   2. Tiene sesiones de los últimos 30 días sin comentar.
   3. Pasaron 5 días desde la última rutina que le mandaste y no hay sesiones registradas después.
   «Sin registros» no es «no ha entrenado»: las frases dicen solo lo que se ve.
   Lee lo mismo que la app (permisos del alumno, sus 40 últimas sesiones y las 5 últimas rutinas
   que le mandaste). No escribe nada en la cuenta: «Aplazar» se guarda en este navegador. */
const REV={sinAparecer:10,graciaRutina:5,ventana:30,recuerdo:30};
const REV_CRITERIOS=[`Lleva ${REV.sinAparecer} días o más sin registrar nada`,
  `Ha entrenado en los últimos ${REV.ventana} días y no le has comentado esas sesiones`,
  `Pasaron ${REV.graciaRutina} días desde que le mandaste una rutina y no ha registrado ninguna sesión`];
const REV_RAZONES=[['pausa','Pausa planificada'],['pocos_dias','Entrena menos días a propósito'],['hablado','Ya lo he hablado con mi alumno']];
const REV_DURACION=[[3,'3 días'],[7,'1 semana'],[14,'2 semanas']];
let REVISION=null,revN=0;

/* Copia de RevisionAlumnos.evaluar. ses: [{fecha, comentada}]; devuelve null o {motivo, prioridad, texto}.
   pausaHasta (I220, dosier §06): la pausa planificada que el alumno avisó desde la app. Mientras dura no se le reclama
   nada por no aparecer; al terminar, los días cuentan desde el final de la pausa. */
function evaluarRevision(ses,ultimaRutina,ahora=Date.now(),pausaHasta=0){
  const dias=ms=>Math.trunc(ms/864e5);
  const ult=ses.length?Math.max(...ses.map(s=>s.fecha)):null;
  const enPausa=pausaHasta>ahora,finPausa=pausaHasta>0&&pausaHasta<=ahora?pausaHasta:0;
  if(ult!=null&&!enPausa){const ref=finPausa>ult?finPausa:ult;const p=dias(ahora-ref);if(p>=REV.sinAparecer)return{motivo:'DESAPARECIDO',prioridad:3,texto:`Lleva ${p} días sin registrar nada`}}
  const sin=ses.filter(s=>!s.comentada&&dias(ahora-s.fecha)<=REV.ventana).length;
  if(sin>0)return{motivo:'SESIONES_SIN_COMENTAR',prioridad:2,texto:sin===1?'1 sesión reciente que no has comentado':`${sin} sesiones recientes que no has comentado`};
  const vencida=!enPausa&&ultimaRutina>0&&dias(ahora-Math.max(ultimaRutina,finPausa))>=REV.graciaRutina;
  if(ult==null)return vencida?{motivo:'RUTINA_SIN_ESTRENAR',prioridad:1,texto:'Aún no ha registrado ninguna sesión con la rutina que le mandaste'}:null;
  if(vencida&&ult<ultimaRutina)return{motivo:'RUTINA_SIN_ESTRENAR',prioridad:1,texto:'No ha registrado ninguna sesión desde que le mandaste la última rutina'};
  return null}

/* ── Aplazar (como AplazamientosRevision.kt, pero en este navegador) ── */
const revClave=()=>'aplazados_'+(CUENTA.estado==='demo'?'demo':(CUENTA.usuario&&CUENTA.usuario.uid)||'');
const revLeer=()=>{const l=leerLS(revClave(),[]);return Array.isArray(l)?l:[]};
const revGuardar=l=>{const ahora=Date.now();guardarLS(revClave(),l.filter(a=>ahora-a.hasta<=REV.recuerdo*864e5))};
function revEstado(uid,motivo,lista,ahora=Date.now()){
  const ap=lista.filter(a=>a.u===uid&&a.m===motivo).sort((a,b)=>b.desde-a.desde)[0];
  if(!ap)return null;
  if(ahora<ap.hasta)return{oculto:true,ap};
  return ahora-ap.hasta<=REV.recuerdo*864e5?{vuelve:true,ap}:null}
const revRazon=k=>(REV_RAZONES.find(r=>r[0]===k)||['',''])[1];
const revFecha=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'});

async function cargarRevision(){
  if(CUENTA.estado!=='dentro'||!fb||!CUENTA.usuario||!Array.isArray(SOCIAL.alumnos))return;
  const yo=CUENTA.usuario.uid;if(REVISION&&REVISION.para===yo)return;
  const lista=SOCIAL.alumnos.slice(0,40);
  REVISION={para:yo,cargando:true,avisos:[],respuestas:[],patrones:[],enPausa:[],incompleta:false};
  const {fs,db}=fb,ahora=Date.now(),respuestas=[],patrones=[],enPausa=[];let incompleta=false;
  const res=await Promise.all(lista.map(async a=>{
    let permisos,pausaHasta=0;
    try{const d=await fs.getDoc(fs.doc(db,'users',a.uid,'mentores',yo));if(!d.exists())return null;permisos=d.data().permisos;pausaHasta=Math.max(0,Number(d.data().pausaHasta)||0)}
    catch(e){incompleta=true;return null}
    if(pausaHasta>ahora)enPausa.push({nombre:a.nombre||'Alumno',hasta:pausaHasta});
    if(permisos&&permisos.entrenamientos===false)return null;
    let ses,datos;
    try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',a.uid,'sesiones'),fs.orderBy('fecha','desc'),fs.limit(40)));
      datos=q.docs.map(x=>x.data()).filter(s=>Number.isFinite(Number(s.fecha)));
      ses=datos.map(s=>({fecha:Number(s.fecha),comentada:!!String(s.comentarioEntrenador||'').trim()}))}
    catch(e){incompleta=true;return null}
    // Respuestas a MIS indicaciones (dosier §06, zona «Hoy»): que diez sesiones antiguas no tapen una respuesta reciente.
    respuestas.push(...datos.filter(s=>String(s.respuestaAlumno||'').trim()&&String(s.comentarioEntrenador||'').trim()&&(!s.comentarioEntrenadorUid||s.comentarioEntrenadorUid===yo))
      .map(s=>({uid:a.uid,nombre:a.nombre||'Alumno',fotoPerfilUrl:a.fotoPerfilUrl||'',fecha:Number(s.fecha),comentario:String(s.comentarioEntrenador),respuesta:String(s.respuestaAlumno),en:Number(s.respuestaAlumnoEn)||Number(s.fecha)})));
    // Cambios de ejercicio que se repiten en sus 10 últimas sesiones (los anota la app desde la 6.5, I207).
    const pat=patronesDe(datos.slice(0,10));
    if(pat.cambios.length||pat.ocupados.length)patrones.push({uid:a.uid,nombre:a.nombre||'Alumno',fotoPerfilUrl:a.fotoPerfilUrl||'',...pat});
    let ult=0;
    // Sin orderBy: filtro por emisor + orden en el navegador, para no depender de un índice compuesto (ver 9w).
    try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',a.uid,'rutinasCompartidas'),fs.where('emisorUid','==',yo)));
      ult=Math.max(0,...q.docs.map(x=>x.data()).sort((a,b)=>(Number(b.timestamp)||0)-(Number(a.timestamp)||0)).slice(0,5).filter(r=>String(r.estado||'').toLowerCase()!=='rechazada').map(r=>Number(r.timestamp)||0))}
    catch(e){incompleta=true}
    const av=evaluarRevision(ses,ult,ahora,pausaHasta);
    return av?Object.assign({uid:a.uid,nombre:a.nombre||'Alumno',fotoPerfilUrl:a.fotoPerfilUrl||''},av):null}));
  if(!REVISION||REVISION.para!==yo)return;
  REVISION={para:yo,avisos:res.filter(Boolean).sort((a,b)=>b.prioridad-a.prioridad),respuestas:respuestasRecientes(respuestas,ahora),patrones,enPausa:enPausa.sort((a,b)=>a.hasta-b.hasta),incompleta};
  if(vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores();
}

/* Datos de ejemplo para la cuenta de prueba: tres alumnos con una razón cada uno y uno al día. */
function revisionDemo(){
  const h=Date.now(),d=864e5,s=(dias,c)=>dias.map(x=>({fecha:h-x*d,comentada:c}));
  const al=[['Alejandro',s([12,15,19],true),0],['Marta',s([1,3,5],false).concat(s([8,10],true)),0],['David',[],h-7*d],['Lucía',s([2,4,6],true),0],
    // I220: Nuria lleva 16 días sin registrar, pero avisó de una pausa planificada: no sale como aviso.
    ['Nuria',s([16,18,21],true),0,h+5*d]];
  SOCIAL.alumnos=al.map(([n])=>({uid:'demo-'+n,nombre:n,friendCode:'',demo:true}));
  // Respuestas de ejemplo; la de Lucía es el caso del dosier (§06): la prensa que no existe en la sede nueva.
  const resp=[['Lucía',2,'Veo que cambiaste la prensa por sentadilla dos veces. ¿Estaba ocupada o no la tienes en esta sala?','En la sede nueva no hay prensa.',1],
    ['Marta',5,'Esta semana baja a 3 series de sentadilla y cuéntame cómo va la rodilla.','Hecho. La rodilla mucho mejor, sin molestias.',4]]
    .map(([n,dias,c,r,hace])=>({uid:'demo-'+n,nombre:n,fecha:h-dias*d,comentario:c,respuesta:r,en:h-hace*d}));
  // Patrón de ejemplo: Marta cambia el remo en máquina por el de mancuerna y encuentra ocupado el jalón.
  const sm=(de,a)=>({de,a,fija:false}),pm=patronesDe([
    {sustituciones:[sm('Remo en máquina','Remo con mancuerna')],ocupados:['Jalón al pecho']},{},
    {sustituciones:[sm('Remo en máquina','Remo con mancuerna')]},{ocupados:['Jalón al pecho']},
    {sustituciones:[sm('Remo en máquina','Remo con mancuerna')]}]);
  REVISION={para:'demo',enPausa:al.filter(x=>x[3]>h).map(x=>({nombre:x[0],hasta:x[3]})),avisos:al.map(([n,ses,r,p])=>{const av=evaluarRevision(ses,r,h,p||0);return av&&Object.assign({uid:'demo-'+n,nombre:n},av)}).filter(Boolean).sort((a,b)=>b.prioridad-a.prioridad),respuestas:respuestasRecientes(resp,h),patrones:[{uid:'demo-Marta',nombre:'Marta',...pm}],incompleta:false};
}

function htmlRevision(){
  if(!REVISION){cargarRevision();return `<div class="rev-caja"><div class="esqueleto" style="height:110px"></div></div>`}
  if(REVISION.cargando)return `<div class="rev-caja"><div class="rev-cab"><span class="sub">Necesitan un vistazo</span></div><div class="esqueleto" style="height:90px;margin-top:12px"></div></div>`;
  const lista=revLeer(),ahora=Date.now();
  const filas=REVISION.avisos.map(a=>Object.assign({est:revEstado(a.uid,a.motivo,lista,ahora)},a));
  const vis=filas.filter(a=>!(a.est&&a.est.oculto)),apl=filas.filter(a=>a.est&&a.est.oculto);
  const pf=a=>/^https:\/\//.test(a.fotoPerfilUrl||'')?`<img src="${esc(a.fotoPerfilUrl)}" alt="" referrerpolicy="no-referrer">`:esc((String(a.nombre||'?').trim()[0]||'?').toUpperCase());
  return `<div class="rev-caja">
    <div class="rev-cab"><span class="sub">Necesitan un vistazo${vis.length?' · '+vis.length:''}</span><button type="button" class="rev-por" data-rev-por aria-expanded="false" aria-controls="revCrit${++revN}">¿Por qué?</button></div>
    <div class="rev-crit" id="revCrit${revN}" hidden><p>Estas son las tres únicas razones. Ninguna es una nota sobre el alumno: son cosas pendientes tuyas.</p><ul>${REV_CRITERIOS.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>
    ${vis.length?`<ul class="rev-lista">${vis.map(a=>`<li class="rev-f m-${a.motivo.toLowerCase()}">
      <button type="button" class="rev-abrir" data-persona="${esc(a.uid)}" data-rol="alumno"><span class="pf">${pf(a)}</span><span class="rev-t"><b>${esc(a.nombre)}</b><small>${esc(a.texto)}</small>${a.est&&a.est.vuelve?`<em>Lo aplazaste el ${revFecha(a.est.ap.desde)} («${esc(revRazon(a.est.ap.r))}») y sigue igual</em>`:''}</span></button>
      <button type="button" class="btn btn-sec btn-peq" data-rev-aplazar="${esc(a.uid)}" data-motivo="${a.motivo}">Aplazar</button></li>`).join('')}</ul>`
      :`<p class="rev-vacio">${REVISION.avisos.length?'Lo que queda pendiente lo has aplazado tú.':'Todo al día: ninguno de tus alumnos cumple ahora ninguna de las tres razones.'}</p>`}
    ${REVISION.incompleta?'<p class="nota" style="margin-top:10px">De alguno de tus alumnos no se ha podido comprobar nada. Puede que falte red: la lista está incompleta.</p>':''}
    ${(REVISION.enPausa||[]).length?`<p class="rev-pausa">En pausa planificada: ${REVISION.enPausa.map(p=>`${esc(String(p.nombre).trim().split(/\s+/)[0])} hasta el ${revFecha(p.hasta)}`).join(', ')}. Te lo avisó desde la app: mientras dure no sale aquí por no registrar.</p>`:''}
    ${apl.length?`<details class="rev-apl"><summary>Revisiones aplazadas · ${apl.length}</summary><ul>${apl.map(a=>`<li><span><b>${esc(a.nombre)}</b><small>${esc(revRazon(a.est.ap.r))} · hasta el ${revFecha(a.est.ap.hasta)}</small></span><button type="button" class="btn btn-sec btn-peq" data-rev-mostrar="${esc(a.uid)}" data-motivo="${a.motivo}">Volver a mostrar</button></li>`).join('')}</ul></details>`:''}
  </div>`;
}

/* ── Respuestas de tus alumnos (dosier §06, zona «Hoy» del escritorio) ──
   Las de las tres últimas semanas a tus indicaciones, la más reciente primero. «Leída» se guarda solo
   en este navegador (clave alumno + sesión + momento de la respuesta): si responde otra vez, vuelve. */
const RESP_DIAS=21;
function respuestasRecientes(l,ahora){return l.filter(r=>ahora-r.en<=RESP_DIAS*864e5).sort((a,b)=>b.en-a.en).slice(0,30)}
const respClave=r=>`${r.uid}|${r.fecha}|${r.en}`;
function respLeidas(){const v=leerLS('respLeidas_'+(CUENTA.usuario?.uid||'demo'),[]);return Array.isArray(v)?v:[]}
function respMarcar(k){const l=respLeidas().filter(x=>x!==k);l.push(k);guardarLS('respLeidas_'+(CUENTA.usuario?.uid||'demo'),l.slice(-200))}
function htmlRespuestas(){
  if(!REVISION||REVISION.cargando||!(REVISION.respuestas||[]).length)return'';
  const leidas=new Set(respLeidas()),nuevas=REVISION.respuestas.filter(r=>!leidas.has(respClave(r))),viejas=REVISION.respuestas.filter(r=>leidas.has(respClave(r)));
  const pf=a=>/^https:\/\//.test(a.fotoPerfilUrl||'')?`<img src="${esc(a.fotoPerfilUrl)}" alt="" referrerpolicy="no-referrer">`:esc((String(a.nombre||'?').trim()[0]||'?').toUpperCase());
  const fila=(r,nueva)=>`<li class="resp-f${nueva?' nueva':''}">
      <span class="pf">${pf(r)}</span>
      <div class="resp-t"><b>${esc(r.nombre)}</b> <small>respondió el ${revFecha(r.en)} a tu indicación del ${revFecha(r.fecha)}</small>
        <p class="resp-ind">«${esc(r.comentario.length>140?r.comentario.slice(0,137)+'…':r.comentario)}»</p>
        <p class="resp-txt">${esc(r.respuesta)}</p>
        <div class="resp-acc"><button type="button" class="btn btn-sec btn-peq" data-persona="${esc(r.uid)}" data-rol="alumno">Ver sus sesiones</button>${nueva?`<button type="button" class="btn-txt resp-leida" data-resp-leida="${esc(respClave(r))}">Marcar como leída</button>`:''}</div></div></li>`;
  return `<div class="rev-caja resp-caja">
    <div class="rev-cab"><span class="sub">Respuestas de tus alumnos${nuevas.length?' · '+nuevas.length+(nuevas.length===1?' nueva':' nuevas'):''}</span></div>
    ${nuevas.length?`<ul class="resp-lista">${nuevas.map(r=>fila(r,true)).join('')}</ul>`:'<p class="rev-vacio">Las has leído todas. Las nuevas aparecerán aquí, por delante de las sesiones antiguas.</p>'}
    ${viejas.length?`<details class="rev-apl"><summary>Ya leídas · ${viejas.length}</summary><ul class="resp-lista">${viejas.map(r=>fila(r,false)).join('')}</ul></details>`:''}
  </div>`;
}

/* ── Cambios que se repiten (dosier §06: «Veo que cambiaste la prensa por sentadilla dos veces…») ──
   Copia de SustitucionesSesion.kt: la app guarda en cada sesión los ejercicios cambiados (de → a) y los que
   estaban ocupados. Un cambio en 2 o más de sus 10 últimas sesiones se enseña con la pregunta propuesta,
   para revisarla y guardarla como comentario de una sesión. No se envía nada solo. */
const sustClave=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
function sustDe(s){return(Array.isArray(s&&s.sustituciones)?s.sustituciones:[]).map(x=>({de:String(x&&x.de||'').trim(),a:String(x&&x.a||'').trim(),fija:!!(x&&x.fija)})).filter(x=>x.de&&x.a)}
function ocupDe(s){return(Array.isArray(s&&s.ocupados)?s.ocupados:[]).map(x=>String(x||'').trim()).filter(Boolean)}
function patronesDe(sesiones,minimo=2){
  const cuenta=(listas,clave)=>{const m=new Map();for(const l of listas){const vistas=new Set();for(const x of l){const k=clave(x);if(vistas.has(k))continue;vistas.add(k);const e=m.get(k);if(e)e.veces++;else m.set(k,{x,veces:1})}}
    return[...m.values()].filter(e=>e.veces>=minimo).sort((a,b)=>b.veces-a.veces)};
  return{cambios:cuenta(sesiones.map(sustDe),x=>sustClave(x.de)+'>'+sustClave(x.a)).map(e=>({de:e.x.de,a:e.x.a,veces:e.veces})),
    ocupados:cuenta(sesiones.map(ocupDe),sustClave).map(e=>({e:e.x,veces:e.veces}))}}
const VECES={2:'dos veces',3:'tres veces',4:'cuatro veces'};
const indicacionSugerida=r=>`Veo que cambiaste ${r.de} por ${r.a} ${VECES[r.veces]||r.veces+' veces'}. ¿Estaba ocupado o no lo hay en tu sala?`;
function htmlPatrones(){
  if(!REVISION||REVISION.cargando||!(REVISION.patrones||[]).length)return'';
  const pf=a=>/^https:\/\//.test(a.fotoPerfilUrl||'')?`<img src="${esc(a.fotoPerfilUrl)}" alt="" referrerpolicy="no-referrer">`:esc((String(a.nombre||'?').trim()[0]||'?').toUpperCase());
  return `<div class="rev-caja pat-caja">
    <div class="rev-cab"><span class="sub">Cambios que se repiten · ${REVISION.patrones.length}</span></div>
    <p class="pat-int">Ejercicios que tus alumnos cambian o encuentran ocupados una y otra vez. Antes de suponer nada, pregúntales.</p>
    <ul class="resp-lista">${REVISION.patrones.map(p=>`<li class="resp-f"><span class="pf">${pf(p)}</span><div class="resp-t"><b>${esc(p.nombre)}</b>
      ${p.cambios.slice(0,3).map(c=>`<p class="pat-l">Cambió <b>${esc(c.de)}</b> por <b>${esc(c.a)}</b> en ${c.veces} sesiones</p>`).join('')}
      ${p.ocupados.slice(0,3).map(o=>`<p class="pat-l pat-o">${esc(o.e)} estaba ocupado en ${o.veces} sesiones</p>`).join('')}
      <div class="resp-acc"><button type="button" class="btn btn-sec btn-peq" data-persona="${esc(p.uid)}" data-rol="alumno">Ver sus sesiones y preguntarle</button></div></div></li>`).join('')}</ul>
  </div>`;
}

/* ── Últimos 7 días (dosier §11, «Resumir semana») ──
   Lo mismo que la app (ResumenSemanaAlumno.kt): solo hechos de las sesiones que comparte, cada uno con las fechas
   de donde sale, y cada fecha abre esa sesión. Nunca una conclusión sobre la persona. Sin registros no es «no ha
   entrenado». Recibe las sesiones de prepararDatos (con sust, ocup y notas). */
function resumenSemanaDe(sesiones,ahora,dias=7,inicioHoy=new Date(ahora).setHours(0,0,0,0)){
  // Días de calendario: hoy y los 6 anteriores (no 7 × 24 h). La semana anterior, los 7 de antes.
  const D=864e5,desde=inicioHoy-(dias-1)*D,hasta=inicioHoy+D,semana=sesiones.filter(s=>s.fecha>=desde&&s.fecha<hasta).sort((a,b)=>a.fecha-b.fecha);
  const agrupa=(pares,clave)=>{const m=new Map();for(const[x,f]of pares){const k=clave(x),e=m.get(k);if(e)e.fechas.push(f);else m.set(k,{x,fechas:[f]})}return[...m.values()].sort((a,b)=>b.fechas.length-a.fechas.length)};
  const cambios=agrupa(semana.flatMap(s=>{const v=new Set();return(s.sust||[]).filter(c=>{const k=sustClave(c.de)+'>'+sustClave(c.a);if(v.has(k))return false;v.add(k);return true}).map(c=>[Object.assign({notas:s.notas},c),s.fecha])}),c=>sustClave(c.de)+'>'+sustClave(c.a))
    .map(e=>({de:e.x.de,a:e.x.a,fechas:e.fechas,conMotivo:semana.some(s=>e.fechas.includes(s.fecha)&&s.notas)}));
  const ocupados=agrupa(semana.flatMap(s=>[...new Map((s.ocup||[]).map(o=>[sustClave(o),o])).values()].map(o=>[o,s.fecha])),sustClave).map(e=>({e:e.x,fechas:e.fechas}));
  const porRutina=[...semana.reduce((m,s)=>m.set(s.rutinaNombre||'Sesión',(m.get(s.rutinaNombre||'Sesión')||0)+1),new Map())].sort((a,b)=>b[1]-a[1]);
  return{sesiones:semana,anterior:sesiones.filter(s=>s.fecha>=desde-dias*D&&s.fecha<desde).length,series:semana.reduce((t,s)=>t+(s.series||0),0),
    porRutina,cambios,ocupados,sinComentar:semana.filter(s=>!String(s.comentario||'').trim()).length,respuestas:semana.filter(s=>String(s.respuesta||'').trim()).length}}
function htmlSemana(r){
  const dia=f=>new Date(f).toLocaleDateString('es-ES',{weekday:'short',day:'numeric'}).replace('.','');
  const fechas=l=>`<div class="sem-f">${l.slice().sort((a,b)=>a-b).map(f=>`<button type="button" class="sem-d" data-sem-abrir="${f}">${esc(dia(f))}</button>`).join('')}</div>`;
  if(!r.sesiones.length)return `<div class="sem-caja"><span class="sub">Últimos 7 días</span><p class="sem-t">Sin sesiones registradas estos 7 días.</p>
    <p class="tenue">Solo quiere decir que no hay registros: puede haber entrenado sin apuntarlo.${r.anterior?` La semana anterior: ${r.anterior}.`:''}</p></div>`;
  const n=r.sesiones.length,rep=r.cambios.find(c=>c.fechas.length>=2);
  return `<div class="sem-caja"><span class="sub">Últimos 7 días</span>
    <p class="sem-t">${n===1?'1 sesión registrada':n+' sesiones registradas'} · ${r.series} series</p>
    <p class="tenue">${r.porRutina.map(([x,c])=>esc(x)+(c>1?' ×'+c:'')).join(', ')}</p><p class="tenue">La semana anterior: ${r.anterior}</p>${fechas(r.sesiones.map(s=>s.fecha))}
    ${r.cambios.slice(0,3).map(c=>`<div class="sem-b"><p>Cambió <b>${esc(c.de)}</b> por <b>${esc(c.a)}</b>${c.fechas.length>1?` en ${c.fechas.length} sesiones`:''}</p>${c.conMotivo?'':'<p class="tenue">No hay ninguna nota en esas sesiones.</p>'}${fechas(c.fechas)}
      ${c===rep?`<button type="button" class="btn btn-sec btn-peq" data-sem-preguntar="${esc(indicacionSugerida({de:c.de,a:c.a,veces:c.fechas.length}))}">Copiar la pregunta</button>`:''}</div>`).join('')}
    ${r.ocupados.slice(0,2).map(o=>`<div class="sem-b"><p>${esc(o.e)} estaba ocupado</p>${fechas(o.fechas)}</div>`).join('')}
    ${r.sinComentar||r.respuestas?`<p class="tenue sem-pie">${[r.sinComentar?(r.sinComentar===1?'1 sin comentar':r.sinComentar+' sin comentar'):'',r.respuestas?(r.respuestas===1?'1 respuesta suya':r.respuestas+' respuestas suyas'):''].filter(Boolean).join(' · ')}</p>`:''}
  </div>`;
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-sem-abrir]');
  if(a){const d=a.closest('.dlg-cuerpo')||document,s=d.querySelector(`details.ses[data-fecha="${a.dataset.semAbrir}"]`);
    if(s){s.open=true;s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});s.classList.add('ses-marca');setTimeout(()=>s.classList.remove('ses-marca'),1600)}
    else toast('Esa sesión no está entre las que se ven aquí');return}
  const q=e.target.closest('[data-sem-preguntar]');
  if(q)copiarTexto(q.dataset.semPreguntar,'Pregunta copiada. Pégala en el comentario de su sesión.');
});

/* ── Revisiones periódicas (app I100 + I213, dosier §07 «Revisión semanal») ──
   Las que TÚ le mandaste desde la app: sus respuestas, el resumen de su semana (que él ha podido corregir) y si
   la omitió. Solo lectura: firestore.rules deja al entrenador crearlas y leerlas, no cambiarlas. */
function htmlRevisionesPeriodicas(l){
  if(!l.length)return'';
  const f=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  return `<span class="sub" style="margin-top:18px">Revisiones que le mandaste</span><div class="revp-l">${l.slice(0,4).map(r=>{
    const resp=Number(r.respondidaEn)>0,omit=!resp&&Number(r.omitidaEn)>0,pre=Array.isArray(r.preguntas)?r.preguntas:[],res=Array.isArray(r.respuestas)?r.respuestas:[];
    return `<div class="revp"><div class="revp-c"><b>Revisión del ${esc(f(Number(r.enviadaEn)||0))}</b><span class="${resp?'ok':''}">${resp?'Contestada':omit?'Omitida':'Sin contestar'}</span></div>
      ${resp&&String(r.resumenSemana||'').trim()?`<p class="revp-et">Su semana (la ha podido corregir)</p><p>${esc(String(r.resumenSemana))}</p>`:''}
      ${resp&&r.usaEscala&&Number(r.escala)>0?`<p class="revp-et">${esc(String(r.etiquetaEscala||'Escala'))}</p><p>${Number(r.escala)} de 5</p>`:''}
      ${resp?pre.map((q,i)=>String(res[i]||'').trim()?`<p class="revp-et">${esc(String(q))}</p><p>${esc(String(res[i]))}</p>`:'').join(''):''}</div>`}).join('')}</div>`}
/* W19 · Pedirle una revisión de la semana desde la web (dosier §07: «Formular pocas preguntas: qué pudo completar,
   qué tuvo que sustituir y qué necesita del entrenador»). Escribe lo mismo que RevisionesPeriodicas.enviar en la app:
   users/{alumno}/revisiones con autorUid = tú (firestore.rules: solo su entrenador), máx. 3 preguntas de 120. */
const REVP_PREG=['¿Qué has podido completar esta semana?','¿Has tenido que cambiar algún ejercicio? ¿Por qué?','¿Qué necesitas de mí?'];
function htmlPedirRevision(l,demo){
  const f=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
  const pend=l.find(r=>!(Number(r.respondidaEn)>0)&&!(Number(r.omitidaEn)>0));
  return `<details class="revp-pedir"${l.length?'':' open'}><summary>Pedirle una revisión de la semana</summary>
    <p class="tenue">La verá la próxima vez que abra la app, donde ya te lee: no le suena ni le tapa nada. Con la versión que estamos probando, le llega con su semana precargada para corregirla y puede omitirla sin penalización.</p>
    ${pend?`<p class="revp-aviso">Tiene una sin contestar del ${esc(f(Number(pend.enviadaEn)||0))}. Si mandas otra, verá las dos.</p>`:''}
    ${REVP_PREG.map((q,i)=>`<label class="campo"><span class="etq">Pregunta ${i+1}</span><textarea class="input" rows="2" maxlength="120" data-revp-q>${esc(q)}</textarea></label>`).join('')}
    <label class="revp-esc"><input type="checkbox" data-revp-escala> Añadir una escala del 1 al 5</label>
    <label class="campo" data-revp-etq hidden><span class="etq">Qué mide la escala</span><input class="input" maxlength="120" value="¿Cómo de dura fue la semana?"></label>
    <div class="fila-btns" style="margin-top:10px"><button class="btn btn-pri btn-peq" type="button" data-revp-enviar${demo?' disabled':''}>Enviar la revisión</button><span class="ent-com-msg" data-revp-msg aria-live="polite">${demo?'En la cuenta de prueba no se envía nada.':''}</span></div></details>`}
function enlazarPedirRevision(z,uid){
  const b=$('[data-revp-enviar]',z),chk=$('[data-revp-escala]',z),etq=$('[data-revp-etq]',z);
  if(chk&&etq)chk.onchange=()=>{etq.hidden=!chk.checked};
  if(!b||b.disabled)return;
  b.onclick=async()=>{const m=$('[data-revp-msg]',z);
    const preguntas=[...z.querySelectorAll('[data-revp-q]')].map(i=>i.value.trim().slice(0,120)).filter(Boolean).slice(0,3);
    if(!preguntas.length){m.textContent='Escribe al menos una pregunta.';return}
    b.disabled=true;m.textContent='Enviando…';
    const {fs,db}=fb;
    try{await fs.addDoc(fs.collection(db,'users',uid,'revisiones'),{autorUid:CUENTA.usuario.uid,autorNombre:nombreCuenta().slice(0,80),enviadaEn:Date.now(),preguntas,
        usaEscala:chk.checked,etiquetaEscala:chk.checked?$('input',etq).value.trim().slice(0,120):'',respuestas:[],escala:0,respondidaEn:0});
      toast('Revisión enviada');const n=z.cloneNode(false);z.replaceWith(n);pintarRevisionesPeriodicas(n,uid,false)}
    catch(e){console.error(e);m.textContent=e&&e.code==='permission-denied'?'El servidor no la ha aceptado: comprueba que sigues siendo su entrenador en la app.':'No se ha podido enviar. Comprueba la conexión y vuelve a intentarlo.';b.disabled=false}};
}
async function pintarRevisionesPeriodicas(z,uid,demo){
  if(!z)return;
  if(demo){if(uid!=='demo-Marta')return;const h=Date.now(),d=864e5;
    z.innerHTML=htmlRevisionesPeriodicas([
      {enviadaEn:h-d,preguntas:['¿Has podido con las cargas de esta semana?','¿Qué necesitas de mí?'],respuestas:['Sí, salvo el remo.','Saber si cambio el remo en máquina por el de mancuerna.'],respondidaEn:h-2*36e5,
       resumenSemana:'Esta semana: 2 sesiones registradas (Torso · Fuerza, Pierna · Fuerza). Cambié Remo en máquina por Remo con mancuerna en las dos. Jalón al pecho estaba ocupado un día (lo he corregido yo).'},
      {enviadaEn:h-9*d,preguntas:['¿Te molesta algo al entrenar?'],omitidaEn:h-8*d},
      {enviadaEn:h-16*d,preguntas:['¿Te has saltado alguna sesión? ¿Por qué?'],respuestas:['Una, por trabajo.'],respondidaEn:h-15*d}])+htmlPedirRevision([{respondidaEn:1}],true);
    enlazarPedirRevision(z,uid);return}
  if(CUENTA.estado!=='dentro'||!fb||!CUENTA.usuario)return;
  const {fs,db}=fb,yo=CUENTA.usuario.uid;
  try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',uid,'revisiones'),fs.orderBy('enviadaEn','desc'),fs.limit(8)));
    const l=q.docs.map(x=>x.data()).filter(r=>r.autorUid===yo);
    if(z.isConnected){z.innerHTML=htmlRevisionesPeriodicas(l)+htmlPedirRevision(l,false);enlazarPedirRevision(z,uid)}}
  catch(e){if(z.isConnected){z.innerHTML='<p class="tenue" style="margin-top:14px">No se han podido leer las revisiones que le mandaste.</p>'+htmlPedirRevision([],false);enlazarPedirRevision(z,uid)}}
}

/* ── Invita a tus alumnos (dosier §06 «Perfil profesional», orden D) ──
   El mismo mensaje que comparte la app (InvitacionEntrenador.kt): el código de la cuenta del entrenador,
   sin enlaces. La web no envía nada: copia el texto para que el entrenador lo mande por donde quiera. */
const invitacionTexto=(nombre,codigo)=>[nombre?`Te invito a entrenar conmigo en Nefralis, soy ${nombre}.`:'Te invito a entrenar conmigo en Nefralis.',
  `En la app: Social → «¿Tienes entrenador?» → escribe mi código: ${codigo}`,'Tú eliges qué compartes conmigo y puedes cortarlo cuando quieras.'].join('\n');
function htmlInvitar(){
  const p=CUENTA.perfil||{},codigo=String(p.friendCode||'').trim();
  if(!codigo&&CUENTA.estado!=='demo')return'';
  const c=codigo||'NEF-QW7X9Z';
  return `<div class="rev-caja inv-caja">
    <div class="rev-cab"><span class="sub">Invita a tus alumnos</span></div>
    <p class="pat-int">Pásales tu código. Lo escriben en la app, en Social → «¿Tienes entrenador?», ven qué vas a ver de ellos y te llega su solicitud, aunque no seáis amigos.</p>
    <p class="inv-cod">${esc(c)}</p>
    <div class="fila-btns"><button type="button" class="btn btn-pri btn-peq" data-inv-copiar="msg">Copiar invitación</button><button type="button" class="btn btn-sec btn-peq" data-inv-copiar="cod">Copiar código</button></div>
    <p class="nota" style="margin-top:10px">Tú decides a quién aceptas. Llega con la próxima versión de la app.${codigo?'':' (Código de ejemplo.)'}</p>
  </div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-inv-copiar]');if(!b)return;
  const p=CUENTA.perfil||{},c=String(p.friendCode||'').trim()||'NEF-QW7X9Z',n=String(p.nombre||'').trim();
  if(b.dataset.invCopiar==='cod')copiarTexto(c,'Código copiado');else copiarTexto(invitacionTexto(CUENTA.estado==='demo'?'':n,c),'Invitación copiada')});

function revRepintar(){if(vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores()}
function dialogoAplazar(uid,motivo){
  const a=REVISION&&REVISION.avisos.find(x=>x.uid===uid&&x.motivo===motivo);if(!a)return;
  const c=abrirDialogo({titulo:'Aplazar la revisión',ancho:'520px',cuerpo:`<form id="revForm" class="rev-form" novalidate>
    <p class="rev-quien"><b>${esc(a.nombre)}</b><small>${esc(a.texto)}</small></p>
    <fieldset><legend>¿Por qué lo aplazas?</legend>${REV_RAZONES.map(([k,t])=>`<label class="rev-op"><input type="radio" name="r" value="${k}"><span>${t}</span></label>`).join('')}</fieldset>
    <fieldset><legend>¿Hasta cuándo?</legend><div class="rev-dur">${REV_DURACION.map(([d,t])=>`<label class="rev-op"><input type="radio" name="d" value="${d}"${d===7?' checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
    <p class="nota">Si al terminar el motivo sigue, el aviso vuelve y te dice que lo aplazaste. Solo se guarda en este navegador.</p>
    <p class="acceso-error" id="revErr" hidden>Elige por qué lo aplazas.</p>
    <div class="fila-btns"><button class="btn btn-pri btn-peq" type="submit">Aplazar</button><button class="btn btn-sec btn-peq" type="button" data-cerrar>Cancelar</button></div></form>`});
  const f=$('#revForm',c);
  f.onsubmit=e=>{e.preventDefault();const r=f.elements.r.value,d=Number(f.elements.d.value)||7;
    if(!r){$('#revErr',c).hidden=false;f.querySelector('input[name=r]').focus();return}
    const desde=Date.now(),l=revLeer().filter(x=>!(x.u===uid&&x.m===motivo));
    l.push({u:uid,m:motivo,r,desde,hasta:desde+d*864e5});revGuardar(l);cerrarDialogo();toast('Revisión aplazada');revRepintar()};
}
document.addEventListener('click',e=>{
  const por=e.target.closest('[data-rev-por]');
  if(por){const k=por.closest('.rev-caja').querySelector('.rev-crit');if(k){k.hidden=!k.hidden;por.setAttribute('aria-expanded',String(!k.hidden))}return}
  const ap=e.target.closest('[data-rev-aplazar]');if(ap){dialogoAplazar(ap.dataset.revAplazar,ap.dataset.motivo);return}
  const rl=e.target.closest('[data-resp-leida]');if(rl){respMarcar(rl.dataset.respLeida);revRepintar();return}
  const mo=e.target.closest('[data-rev-mostrar]');
  if(mo){revGuardar(revLeer().filter(x=>!(x.u===mo.dataset.revMostrar&&x.m===mo.dataset.motivo)));revRepintar()}
});

/* ── I200 · «La vio al empezar a entrenar»: el alumno marca en su sesión la huella del comentario
   que vio (IndicacionProximaSesion.kt). Huella = Integer.toHexString(comentario.trim().hashCode()).
   Si el entrenador cambia el comentario, la huella ya no coincide y vuelve a contar como no vista. */
function huellaIndicacion(t){
  let s=String(t||''),i=0,j=s.length;
  while(i<j&&s.charCodeAt(i)<=32)i++;while(j>i&&s.charCodeAt(j-1)<=32)j--;s=s.slice(i,j);
  let h=0;for(let k=0;k<s.length;k++)h=(Math.imul(31,h)+s.charCodeAt(k))|0;
  return (h>>>0).toString(16)}
function vistaIndicacion(s){
  const c=String(s.comentarioEntrenador||'');
  return c.trim()&&s.indicacionVista===huellaIndicacion(c)&&Number(s.indicacionVistaEn)>0?Number(s.indicacionVistaEn):0}
