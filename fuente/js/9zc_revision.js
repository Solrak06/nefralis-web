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

/* Copia de RevisionAlumnos.evaluar. ses: [{fecha, comentada}]; devuelve null o {motivo, prioridad, texto}. */
function evaluarRevision(ses,ultimaRutina,ahora=Date.now()){
  const dias=ms=>Math.trunc(ms/864e5);
  const ult=ses.length?Math.max(...ses.map(s=>s.fecha)):null;
  if(ult!=null){const p=dias(ahora-ult);if(p>=REV.sinAparecer)return{motivo:'DESAPARECIDO',prioridad:3,texto:`Lleva ${p} días sin registrar nada`}}
  const sin=ses.filter(s=>!s.comentada&&dias(ahora-s.fecha)<=REV.ventana).length;
  if(sin>0)return{motivo:'SESIONES_SIN_COMENTAR',prioridad:2,texto:sin===1?'1 sesión reciente que no has comentado':`${sin} sesiones recientes que no has comentado`};
  const vencida=ultimaRutina>0&&dias(ahora-ultimaRutina)>=REV.graciaRutina;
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
  REVISION={para:yo,cargando:true,avisos:[],incompleta:false};
  const {fs,db}=fb,ahora=Date.now();let incompleta=false;
  const res=await Promise.all(lista.map(async a=>{
    let permisos;
    try{const d=await fs.getDoc(fs.doc(db,'users',a.uid,'mentores',yo));if(!d.exists())return null;permisos=d.data().permisos}
    catch(e){incompleta=true;return null}
    if(permisos&&permisos.entrenamientos===false)return null;
    let ses;
    try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',a.uid,'sesiones'),fs.orderBy('fecha','desc'),fs.limit(40)));
      ses=q.docs.map(x=>x.data()).filter(s=>Number.isFinite(Number(s.fecha))).map(s=>({fecha:Number(s.fecha),comentada:!!String(s.comentarioEntrenador||'').trim()}))}
    catch(e){incompleta=true;return null}
    let ult=0;
    try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',a.uid,'rutinasCompartidas'),fs.where('emisorUid','==',yo),fs.orderBy('timestamp','desc'),fs.limit(5)));
      ult=Math.max(0,...q.docs.map(x=>x.data()).filter(r=>String(r.estado||'').toLowerCase()!=='rechazada').map(r=>Number(r.timestamp)||0))}
    catch(e){incompleta=true}
    const av=evaluarRevision(ses,ult,ahora);
    return av?Object.assign({uid:a.uid,nombre:a.nombre||'Alumno',fotoPerfilUrl:a.fotoPerfilUrl||''},av):null}));
  if(!REVISION||REVISION.para!==yo)return;
  REVISION={para:yo,avisos:res.filter(Boolean).sort((a,b)=>b.prioridad-a.prioridad),incompleta};
  if(vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores();
}

/* Datos de ejemplo para la cuenta de prueba: tres alumnos con una razón cada uno y uno al día. */
function revisionDemo(){
  const h=Date.now(),d=864e5,s=(dias,c)=>dias.map(x=>({fecha:h-x*d,comentada:c}));
  const al=[['Alejandro',s([12,15,19],true),0],['Marta',s([1,3,5],false).concat(s([8,10],true)),0],['David',[],h-7*d],['Lucía',s([2,4,6],true),0]];
  SOCIAL.alumnos=al.map(([n])=>({uid:'demo-'+n,nombre:n,friendCode:'',demo:true}));
  REVISION={para:'demo',avisos:al.map(([n,ses,r])=>{const av=evaluarRevision(ses,r,h);return av&&Object.assign({uid:'demo-'+n,nombre:n},av)}).filter(Boolean).sort((a,b)=>b.prioridad-a.prioridad),incompleta:false};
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
    ${apl.length?`<details class="rev-apl"><summary>Revisiones aplazadas · ${apl.length}</summary><ul>${apl.map(a=>`<li><span><b>${esc(a.nombre)}</b><small>${esc(revRazon(a.est.ap.r))} · hasta el ${revFecha(a.est.ap.hasta)}</small></span><button type="button" class="btn btn-sec btn-peq" data-rev-mostrar="${esc(a.uid)}" data-motivo="${a.motivo}">Volver a mostrar</button></li>`).join('')}</ul></details>`:''}
  </div>`;
}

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
