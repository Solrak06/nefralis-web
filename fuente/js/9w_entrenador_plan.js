/* ═════════════ v6.0 · Portal del entrenador: proponer el plan de nutrición y comentar sesiones ═════════════
   Lo único que la web escribe en la cuenta, y solo cuando el entrenador pulsa el botón. Son las dos
   cosas que firestore.rules deja hacer al entrenador en el árbol del alumno:
   · users/{alumno}/planNutricionAsignado/{entrenador}: mismos campos y límites que planNutricionValido.
   · users/{alumno}/sesiones/{id}: solo comentarioEntrenador, comentarioEntrenadorUid y comentarioEntrenadorNombre
     (y, al borrar el comentario, la respuesta del alumno, igual que hace la app en AlumnoDetalleScreen). */
const PLAN_LIM={kcalMin:[1200,4900],kcalMax:[1300,5000],proteina:[0,500],carbohidratos:[0,900],grasas:[0,400],agua:[4,20]};
{const _verPersona0=verPersona;
verPersona=async function(uid,rol){
  await _verPersona0(uid,rol);
  if(rol!=='alumno'||CUENTA.estado!=='dentro'||!fb||!CUENTA.usuario)return;
  const cuerpo=$('#dlgCaja .dlg-cuerpo');if(!cuerpo)return;
  const z=document.createElement('div');z.className='ent-zona';cuerpo.appendChild(z);
  panelEntrenador(z,uid);
}}
async function panelEntrenador(z,uid){
  const {fs,db}=fb,yo=CUENTA.usuario.uid,nombre=nombreCuenta().slice(0,80),ref=fs.doc(db,'users',uid,'planNutricionAsignado',yo);
  z.innerHTML=`<span class="sub" style="margin-top:24px">Plan de nutrición para tu alumno</span><div class="esqueleto" style="height:150px;margin-top:10px"></div>`;
  let plan=null,leido=true,ses=[];
  try{const d=await fs.getDoc(ref);plan=d.exists()?d.data():null}catch(e){leido=false}
  // Las sesiones para comentar, solo si las comparte contigo (dosier §12; el plan de nutrición no depende de eso, como en la app)
  let comparte=false;
  try{const m=await fs.getDoc(fs.doc(db,'users',uid,'mentores',yo));comparte=m.exists()&&!(m.data().permisos&&m.data().permisos.entrenamientos===false)}catch(e){}
  if(comparte)try{const q=await fs.getDocs(fs.query(fs.collection(db,'users',uid,'sesiones'),fs.orderBy('fecha','desc'),fs.limit(10)));ses=q.docs.map(x=>Object.assign({id:x.id},x.data()))}catch(e){}
  // I207 — patrones con las 10 últimas; para comentar se siguen enseñando las 6 primeras
  const pats=patronesDe(ses).cambios.slice(0,3),sesC=ses.slice(0,6);
  if(!z.isConnected)return;
  const v=k=>plan&&plan[k]!=null?plan[k]:'';
  const campo=(k,t,ph,extra='')=>`<label class="campo"><span class="etq">${t}</span><input name="${k}" type="number" inputmode="numeric" step="1" min="${PLAN_LIM[k][0]}" max="${PLAN_LIM[k][1]}" value="${esc(v(k))}" placeholder="${ph}" ${extra}></label>`;
  const estado=plan?({pendiente:'Pendiente: tu alumno aún no ha respondido',aceptado:'Aceptado por tu alumno',aceptada:'Aceptado por tu alumno',rechazado:'Rechazado por tu alumno',rechazada:'Rechazado por tu alumno'}[plan.estado]||String(plan.estado||'')):'';
  z.innerHTML=`<span class="sub" style="margin-top:24px">Plan de nutrición para tu alumno</span>
    ${!leido?'<p class="acceso-error" style="margin-top:10px">No se ha podido comprobar si ya le has propuesto un plan. Puedes enviarlo igualmente.</p>':plan?`<p class="acceso-ok" style="margin-top:10px">Ya le has propuesto un plan. ${esc(estado)}. Si envías otro, sustituye al anterior y vuelve a quedar pendiente.</p>`:'<p class="tenue" style="margin-top:8px;font-size:14px">Le llega a la app como propuesta: él decide si la acepta.</p>'}
    <form class="ent-plan" id="entPlan" novalidate>
      <div class="ent-plan-f">${campo('kcalMin','Calorías mínimas','2000')}${campo('kcalMax','Calorías máximas','2300')}${campo('proteina','Proteína (g)','150')}${campo('carbohidratos','Hidratos (g)','250')}${campo('grasas','Grasas (g)','70')}${campo('agua','Vasos de agua (opcional)','8')}</div>
      <label class="campo" style="margin-top:12px"><span class="etq">Nota para tu alumno (opcional)</span><textarea name="nota" maxlength="300" rows="2" class="input" placeholder="Por ejemplo: reparte la proteína en 4 comidas.">${esc(v('nota'))}</textarea></label>
      <p class="tenue" id="entPlanKcal" style="font-size:13px;margin-top:8px"></p>
      <div id="entPlanMsg" aria-live="polite" style="margin-top:10px"></div>
      <div class="fila-btns" style="margin-top:12px"><button class="btn btn-pri btn-peq" type="submit">${plan?'Enviar plan nuevo':'Enviar propuesta'}</button>${plan?'<button class="btn btn-sec btn-peq" type="button" id="entPlanQuitar">Retirar mi plan</button>':''}</div>
    </form>
    <div data-prop-rut></div>
    ${pats.length?`<div class="pat-ent"><span class="sub">Se repite en sus últimas sesiones</span>${pats.map((r,i)=>`<p class="pat-l">Cambió <b>${esc(r.de)}</b> por <b>${esc(r.a)}</b> en ${r.veces} sesiones.</p>
      <button type="button" class="btn btn-sec btn-peq" data-pat-preguntar="${i}">Escribirle la pregunta</button>`).join('')}<p class="tenue" style="font-size:13px;margin-top:8px">La pregunta se escribe en la sesión más reciente con ese cambio. Revísala y pulsa «Guardar comentario»: no se envía sola.</p></div>`:''}
    ${sesC.length?`<span class="sub" style="margin-top:24px">Comenta sus últimas sesiones</span><div class="ent-coms">${sesC.map(s=>`<div class="ent-com" data-id="${esc(s.id)}"><div class="ent-com-c"><b>${esc(String(s.rutinaNombre||'Sesión'))}</b><small>${Number(s.fecha)>0?new Date(Number(s.fecha)).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}):''}</small></div>
      <textarea class="input" rows="2" maxlength="500" placeholder="Escribe un comentario para tu alumno…">${esc(String(s.comentarioEntrenador||''))}</textarea>
      ${sustDe(s).length||ocupDe(s).length?`<div class="ent-cambios"><span>Cambios de ese día</span>${sustDe(s).map(c=>`<p>${esc(c.de)} → ${esc(c.a)}${c.fija?' · cambiado en su rutina':''}</p>`).join('')}${ocupDe(s).map(o=>`<p class="tenue">Estaba ocupado: ${esc(o)}</p>`).join('')}</div>`:''}
      ${s.respuestaAlumno?`<p class="ent-resp"><b>Su respuesta:</b> ${esc(String(s.respuestaAlumno))}</p>`:''}
      ${!s.respuestaAlumno&&vistaIndicacion(s)?`<p class="ent-vista">La vio al empezar a entrenar · ${new Date(vistaIndicacion(s)).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`:''}
      <div class="fila-btns"><button class="btn btn-sec btn-peq" type="button" data-guardar>Guardar comentario</button><span class="ent-com-msg" aria-live="polite"></span></div></div>`).join('')}</div>`:''}`;
  pintarProponerRutina($('[data-prop-rut]',z),uid);
  const f=$('#entPlan',z),msg=$('#entPlanMsg',z),pon=(t,ok)=>{msg.innerHTML=t?`<p class="${ok?'acceso-ok':'acceso-error'}">${esc(t)}</p>`:''};
  const leeN=k=>{const x=f.elements[k].value.trim();return x===''?null:Number(x)};
  const suma=()=>{const p=leeN('proteina'),h=leeN('carbohidratos'),g=leeN('grasas');$('#entPlanKcal',z).textContent=p!=null&&h!=null&&g!=null?`Esos macros suman ${Math.round(p*4+h*4+g*9).toLocaleString('es-ES')} kcal.`:''};
  f.addEventListener('input',suma);suma();
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    const d={};
    for(const k of ['kcalMin','kcalMax','proteina','carbohidratos','grasas']){const x=leeN(k);
      if(x==null||!Number.isInteger(x)||x<PLAN_LIM[k][0]||x>PLAN_LIM[k][1]){pon(`Revisa «${f.elements[k].closest('label').querySelector('.etq').textContent}»: un número entero entre ${PLAN_LIM[k][0]} y ${PLAN_LIM[k][1]}.`);f.elements[k].focus();return}d[k]=x}
    if(d.kcalMax-d.kcalMin<100){pon('Entre las calorías mínimas y las máximas tiene que haber al menos 100 kcal.');f.elements.kcalMax.focus();return}
    const agua=leeN('agua');
    if(agua!=null){if(!Number.isInteger(agua)||agua<4||agua>20){pon('Los vasos de agua van de 4 a 20. Déjalo vacío si no quieres indicarlo.');f.elements.agua.focus();return}d.agua=agua}
    Object.assign(d,{nota:f.elements.nota.value.trim().slice(0,300),entrenadorUid:yo,entrenadorNombre:nombre,creadoEn:fs.serverTimestamp(),estado:'pendiente'});
    const b=f.querySelector('[type=submit]');b.disabled=true;pon('');
    try{await fs.setDoc(ref,d);pon('Propuesta enviada. Tu alumno la verá en la app y decidirá si la acepta.',true);toast('Plan enviado')}
    catch(err){console.error(err);pon(err&&err.code==='permission-denied'?'El servidor no ha aceptado el plan. Comprueba que sigues siendo su entrenador en la app.':'No se ha podido enviar. Comprueba la conexión y vuelve a intentarlo.')}
    b.disabled=false;
  });
  const q=$('#entPlanQuitar',z);
  if(q)q.onclick=async()=>{q.disabled=true;try{await fs.deleteDoc(ref);toast('Plan retirado');const n=z.cloneNode(false);z.replaceWith(n);panelEntrenador(n,uid)}catch(err){pon('No se ha podido retirar el plan.');q.disabled=false}};
  z.addEventListener('click',async e=>{
    const pq=e.target.closest('[data-pat-preguntar]');
    if(pq){const r=pats[+pq.dataset.patPreguntar];if(!r)return;
      const s=sesC.find(x=>sustDe(x).some(c=>sustClave(c.de)===sustClave(r.de)&&sustClave(c.a)===sustClave(r.a)))||sesC[0];
      const caja=s&&z.querySelector(`.ent-com[data-id="${CSS.escape(String(s.id))}"]`);if(!caja)return;
      const ta=$('textarea',caja);ta.value=indicacionSugerida(r);caja.scrollIntoView({block:'center',behavior:'smooth'});ta.focus();
      $('.ent-com-msg',caja).textContent='Sin guardar';return}
    const b=e.target.closest('[data-guardar]');if(!b)return;
    const caja=b.closest('.ent-com'),txt=$('textarea',caja).value.trim(),m=$('.ent-com-msg',caja);b.disabled=true;m.textContent='';
    try{
      await fs.updateDoc(fs.doc(db,'users',uid,'sesiones',caja.dataset.id),txt?{comentarioEntrenador:txt,comentarioEntrenadorUid:yo,comentarioEntrenadorNombre:nombre}
        :{comentarioEntrenador:'',comentarioEntrenadorUid:'',comentarioEntrenadorNombre:'',respuestaAlumno:'',respuestaAlumnoEn:0});
      m.textContent=txt?'Guardado':'Comentario borrado';
    }catch(err){console.error(err);m.textContent=err&&err.code==='permission-denied'?'El servidor no lo ha permitido':'No se ha podido guardar'}
    b.disabled=false;
  });
}

/* ═════════════ W16 · Proponerle una rutina (dosier §06, ciclo paso 3: «El profesional selecciona una plantilla, adapta
   ejercicios y la envía. El alumno revisa qué cambia y conserva la versión previa»).
   Escribe lo mismo que la app al compartir con un alumno (MisAlumnosScreen.compartirRutinaConAlumno):
   users/{alumno}/rutinasCompartidas con emisorUid = tú (firestore.rules: solo si eres su entrenador y no te ha bloqueado).
   En la app le llega como propuesta: ve qué cambia frente a la que ya tiene (I204) y la acepta, pide cambios o la rechaza.
   En la app cada día es una rutina, así que se manda un día. Los días por tiempos (boxeo) no: ese formato no lleva los
   tiempos de cada asalto. ═════════════ */
const PROP_ESTADO={pendiente:'Sin abrir todavía',aceptada:'La añadió a sus rutinas',rechazada:'No le encaja',revision:'Te ha pedido cambios'};
function diasProponibles(rutinas){
  const l=[];(rutinas||[]).forEach(r=>(r.dias||[]).forEach(d=>{if(!d.tiempos&&d.ejs&&d.ejs.length)l.push({k:r.id+'|'+d.id,r,d,nombre:(r.dias.length>1?r.nombre+' · '+d.nombre:r.nombre).slice(0,80)})}));
  return l}
function propuestaDeDia(o){return {rutinaNombre:o.nombre,ejercicios:o.d.ejs.map((x,i)=>{const e=CATID[x.id]||{};return {nombre:String(e.n||x.id).slice(0,80),categoria:String(e.m||''),numSeries:Math.max(1,Math.min(20,Number(x.series)||3)),orden:i}})}}
function htmlPropuestasEnviadas(l){
  if(!l.length)return '';
  return `<div class="prop-env"><span class="sub">Lo que le has propuesto</span>${l.map(p=>{const est=String(p.estado||'pendiente').toLowerCase();
    return `<div class="prop-env-f"><b>${esc(String(p.rutinaNombre||'Rutina'))}</b><small>${[p.timestamp?new Date(Number(p.timestamp)).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'',(p.ejercicios||[]).length+' ejercicios'].filter(Boolean).join(' · ')}</small>
      <span class="prop-est prop-${esc(est)}">${esc(PROP_ESTADO[est]||est)}</span>${est==='revision'&&String(p.notaDestinatario||'').trim()?`<p class="prop-nota">«${esc(String(p.notaDestinatario).slice(0,300))}»</p>`:''}</div>`}).join('')}</div>`}
/* W18 · «Comparar antes de proponer» (dosier §06), como DiferenciasRutina.kt en la app (I204/I217):
   se empareja por nombre sin mayúsculas, tildes ni espacios de más; cada aparición con una sola de la otra versión. */
const claveRut=t=>norm(String(t||'').trim()).replace(/\s+/g,' ');
function difRutina(ant,nue){
  const libres=ant.map((_,i)=>i),parejas=[],entran=[];
  nue.forEach((l,j)=>{const k=libres.findIndex(i=>claveRut(ant[i].nombre)===claveRut(l.nombre));if(k<0)entran.push(l);else{parejas.push([libres[k],j]);libres.splice(k,1)}});
  const salen=libres.sort((a,b)=>a-b).map(i=>ant[i]);
  const series=parejas.filter(([i,j])=>ant[i].numSeries!==nue[j].numSeries).map(([i,j])=>({nombre:nue[j].nombre,antes:ant[i].numSeries,ahora:nue[j].numSeries}));
  const orden=parejas.slice().sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  const cambiaOrden=orden.some((x,i)=>i>0&&orden[i-1]>x);
  return {entran,salen,series,cambiaOrden,igual:!entran.length&&!salen.length&&!series.length&&!cambiaOrden}}
function ultimaEnviadaCon(nombre,env){const k=claveRut(nombre);if(!k)return null;
  return env.filter(p=>claveRut(p.rutinaNombre)===k).sort((a,b)=>(Number(b.timestamp)||0)-(Number(a.timestamp)||0))[0]||null}
function htmlQueCambia(prev,pr){
  if(!prev||!(prev.ejercicios||[]).length)return '';
  const ant=prev.ejercicios.slice().sort((a,b)=>(a.orden||0)-(b.orden||0)).map(e=>({nombre:String(e.nombre||''),numSeries:Number(e.numSeries)||3}));
  const d=difRutina(ant,pr.ejercicios),est=String(prev.estado||'pendiente').toLowerCase();
  const f=prev.timestamp?new Date(Number(prev.timestamp)).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'';
  return `<div class="prop-cmp"><p>Ya le enviaste «${esc(String(prev.rutinaNombre))}»${f?' el '+esc(f):''}: <b class="prop-est prop-${esc(est)}">${esc(PROP_ESTADO[est]||est)}</b>.${est==='revision'&&String(prev.notaDestinatario||'').trim()?` <i>«${esc(String(prev.notaDestinatario).slice(0,300))}»</i>`:''}</p>
    <span class="prop-cmp-t">Qué cambia frente a esa versión</span>
    ${d.igual?'<p class="tenue">Nada: es la misma rutina. Si la envías, le llegará otra vez igual.</p>':`<ul>${d.entran.map(e=>`<li class="mas">+ Entra ${esc(e.nombre)} · ${e.numSeries} series</li>`).join('')}${d.salen.map(e=>`<li class="menos">− Sale ${esc(e.nombre)}</li>`).join('')}${d.series.map(e=>`<li>• ${esc(e.nombre)}: de ${e.antes} a ${e.ahora} series</li>`).join('')}${d.cambiaOrden?'<li>• Cambia el orden de los ejercicios</li>':''}</ul>`}</div>`}
function htmlVistaPropuesta(o,env){
  if(!o)return '';const pr=propuestaDeDia(o);
  return `<ol class="prop-ejs">${pr.ejercicios.map(e=>`<li>${esc(e.nombre)} <small>${e.numSeries} ${e.numSeries===1?'serie':'series'}</small></li>`).join('')}</ol>${htmlQueCambia(ultimaEnviadaCon(pr.rutinaNombre,env||[]),pr)}`}
async function pintarProponerRutina(z,uid){
  if(!z)return;const {fs,db}=fb,yo=CUENTA.usuario.uid,col=fs.collection(db,'users',uid,'rutinasCompartidas');
  let env=[],leidas=true;
  // Solo el filtro por emisor (índice de un campo, automático) y el orden aquí: con orderBy en otro campo Firestore
  //   exige un índice compuesto que el proyecto no declara, y sin él la consulta falla.
  try{const q=await fs.getDocs(fs.query(col,fs.where('emisorUid','==',yo)));env=q.docs.map(x=>x.data()).sort((a,b)=>(Number(b.timestamp)||0)-(Number(a.timestamp)||0)).slice(0,5)}catch(e){leidas=false}
  if(!z.isConnected)return;
  const dias=diasProponibles(E.rutinas);
  z.innerHTML=`<span class="sub" style="margin-top:24px">Proponerle una rutina</span>
    ${dias.length?`<label class="campo" style="margin-top:10px"><span class="etq">Uno de tus días guardados en Rutinas</span><select class="input" data-prop-sel>${dias.map(o=>`<option value="${esc(o.k)}">${esc(o.nombre)} · ${o.d.ejs.length} ejercicios</option>`).join('')}</select></label>
      <div data-prop-vista>${htmlVistaPropuesta(dias[0],env)}</div>
      <p class="tenue" style="font-size:13px">Le llega a la app como propuesta: ve qué cambia frente a la rutina que ya tiene y la acepta, te pide cambios o la rechaza. Viajan los ejercicios y las series, como cuando la mandas desde la app. Para adaptarla antes, edítala en <button type="button" class="link-btn" style="padding:0" data-prop-ir>Rutinas</button>.</p>
      <div class="fila-btns" style="margin-top:12px"><button class="btn btn-pri btn-peq" type="button" data-prop-env>Enviar la propuesta</button><span class="ent-com-msg" data-prop-msg aria-live="polite"></span></div>`
      :`<p class="tenue" style="margin-top:8px">Crea o guarda una rutina en <button type="button" class="link-btn" style="padding:0" data-prop-ir>Rutinas</button> (con una plantilla, el generador o importando tus notas) y aquí podrás mandársela. Los días por tiempos, como los de boxeo, no se pueden enviar desde aquí.</p>`}
    ${!leidas?'<p class="tenue" style="font-size:13px">No se ha podido comprobar lo que ya le has propuesto.</p>':htmlPropuestasEnviadas(env)}`;
  z.querySelectorAll('[data-prop-ir]').forEach(b=>b.onclick=()=>{cerrarDialogo();location.hash='rutinas';setTimeout(()=>irSub('mis'),60)});
  const sel=$('[data-prop-sel]',z),elegido=()=>dias.find(o=>o.k===(sel&&sel.value));
  if(sel)sel.onchange=()=>{$('[data-prop-vista]',z).innerHTML=htmlVistaPropuesta(elegido(),env)};
  const b=$('[data-prop-env]',z);if(!b)return;
  b.onclick=async()=>{const o=elegido();if(!o||b.disabled)return;const m=$('[data-prop-msg]',z);
    // Como la app (I148): dos toques no mandan la rutina dos veces
    b.disabled=true;m.textContent='Enviando…';
    try{await fs.addDoc(col,Object.assign(propuestaDeDia(o),{emisorUid:yo,emisorNombre:nombreCuenta().slice(0,80),emisorFotoUrl:String(CUENTA.perfil&&CUENTA.perfil.fotoPerfilUrl||CUENTA.usuario.photoURL||''),timestamp:Date.now(),estado:'pendiente'}));
      toast('Propuesta enviada');const n=z.cloneNode(false);z.replaceWith(n);pintarProponerRutina(n,uid)}
    catch(err){console.error(err);m.textContent=err&&err.code==='permission-denied'?'El servidor no la ha aceptado: comprueba que sigues siendo su entrenador en la app.':'No se ha podido enviar. Comprueba la conexión y vuelve a intentarlo.';b.disabled=false}};
}
