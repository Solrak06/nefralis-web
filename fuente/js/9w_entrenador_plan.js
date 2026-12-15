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
    ${pats.length?`<div class="pat-ent"><span class="sub">Se repite en sus últimas sesiones</span>${pats.map((r,i)=>`<p class="pat-l">Cambió <b>${esc(r.de)}</b> por <b>${esc(r.a)}</b> en ${r.veces} sesiones.</p>
      <button type="button" class="btn btn-sec btn-peq" data-pat-preguntar="${i}">Escribirle la pregunta</button>`).join('')}<p class="tenue" style="font-size:13px;margin-top:8px">La pregunta se escribe en la sesión más reciente con ese cambio. Revísala y pulsa «Guardar comentario»: no se envía sola.</p></div>`:''}
    ${sesC.length?`<span class="sub" style="margin-top:24px">Comenta sus últimas sesiones</span><div class="ent-coms">${sesC.map(s=>`<div class="ent-com" data-id="${esc(s.id)}"><div class="ent-com-c"><b>${esc(String(s.rutinaNombre||'Sesión'))}</b><small>${Number(s.fecha)>0?new Date(Number(s.fecha)).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}):''}</small></div>
      <textarea class="input" rows="2" maxlength="500" placeholder="Escribe un comentario para tu alumno…">${esc(String(s.comentarioEntrenador||''))}</textarea>
      ${sustDe(s).length||ocupDe(s).length?`<div class="ent-cambios"><span>Cambios de ese día</span>${sustDe(s).map(c=>`<p>${esc(c.de)} → ${esc(c.a)}${c.fija?' · cambiado en su rutina':''}</p>`).join('')}${ocupDe(s).map(o=>`<p class="tenue">Estaba ocupado: ${esc(o)}</p>`).join('')}</div>`:''}
      ${s.respuestaAlumno?`<p class="ent-resp"><b>Su respuesta:</b> ${esc(String(s.respuestaAlumno))}</p>`:''}
      ${!s.respuestaAlumno&&vistaIndicacion(s)?`<p class="ent-vista">La vio al empezar a entrenar · ${new Date(vistaIndicacion(s)).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</p>`:''}
      <div class="fila-btns"><button class="btn btn-sec btn-peq" type="button" data-guardar>Guardar comentario</button><span class="ent-com-msg" aria-live="polite"></span></div></div>`).join('')}</div>`:''}`;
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
