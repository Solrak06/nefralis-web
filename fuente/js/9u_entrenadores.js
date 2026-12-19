/* ═════════════ v5.1 · Nefralis para entrenadores personales ═════════════
   Todo lo que se describe aquí es el Modo Entrenador Personal que ya tiene la app. La web añade,
   con la cuenta iniciada, la lista de alumnos y sus sesiones en solo lectura. */
VISTAS.push('entrenadores');
const ENT_PODERES=[
 ['resumen','Sus sesiones, serie a serie','Fecha, ejercicios, kilos y repeticiones de cada entreno de tu alumno, en cuanto lo termina.'],
 ['editar','Comenta cada sesión','Déjale una nota en el entreno. Él la ve en la app y puede responderte.'],
 ['rutina','Asígnale rutinas','Envíale una de tus rutinas: le llega una notificación y la añade a las suyas.'],
 ['calendario','Plan y objetivos','Escribe su plan por semanas («Semana 1-2: fuerza…») y lo tendrá siempre a mano.'],
 ['nutri','Plan de nutrición','Propón un rango de calorías, proteína, hidratos, grasas y agua. Él lo acepta o lo rechaza.'],
 ['medalla','Revisión técnica','Pídele una revisión y déjale comentarios técnicos sobre la ejecución y las sensaciones.']
];
const ENT_PASOS=[
 ['Activa el modo','En la app: Ajustes → Social → Modo Entrenador Personal. Tu nombre de perfil tiene que empezar por «TRAINER » (por ejemplo, «TRAINER Carlos»).'],
 ['Tu alumno te lo pide','Desde tu perfil en la app pulsa para vincularte como su entrenador. Solo puede pedírselo a quien tiene el modo activado.'],
 ['Aceptas y empiezas','Desde ese momento ves sus sesiones y puedes comentar, asignar rutinas y proponerle su plan. Él puede desvincularte cuando quiera.']
];
/* v6.3 · Lo que viene para entrenadores (dosier §06–07). Estados de la promesa editorial: «Ya en la app» y «En diseño». */
const TAG_YA='<span class="eco-tag ya">Ya en la app</span>',TAG_DISENO='<span class="eco-tag diseno">En diseño</span>',TAG_PRUEBA='<span class="eco-tag prueba">Lo estamos probando</span>';
/* Dosier §13, «Promesa editorial»: distinguir «lo estoy diseñando», «lo estamos probando» y «ya puedes usarlo».
   Cada tarjeta lleva su estado: web = ya en esta web con tu cuenta; prueba = en la versión de la app que estamos probando. */
const TAG_COACH={web:'<span class="eco-tag ya">Ya en la web</span>',prueba:TAG_PRUEBA,diseno:TAG_DISENO};
const COACH_DISENO=[
 ['resumen','Tus alumnos, en el ordenador','La misma bandeja que ordena a tus alumnos en la app, en pantalla grande: quién necesita un vistazo y por qué, sus respuestas y los cambios que se repiten. Desde su ficha comentas una sesión o le propones una rutina.','web'],
 ['diario','La indicación llega a la siguiente sesión','Dejas el comentario en la sesión y tu alumno lo ve al empezar a entrenar, no perdido en un chat. Y sabes si le ha llegado.','prueba'],
 ['calendario','La revisión de la semana','Tres preguntas: qué pudo completar, qué tuvo que cambiar y qué necesita de ti. Le llega precargada con lo que registró, la corrige si hace falta y puede saltarse una semana sin penalización.','prueba'],
 ['enlace','Tu código para invitar a los tuyos','Un código privado para traer a tus alumnos: lo compartes y te llega su solicitud. El directorio público llegará cuando haya entrenadores suficientes.','prueba'],
 ['rutina','Un editor de bloques','Duplica una semana, cambia una variable en varias series y compara antes de enviar. Lo que tu alumno ya entrenó no se reescribe.','diseno'],
 ['ia','Una IA que resume, no que decide','Te cuenta hechos enlazados a cada sesión y te propone cambios. Nada le llega a tu alumno sin tu aprobación, y puedes apagarla. Mientras tanto, «Últimos 7 días» ya te da los hechos de su semana con sus fechas, sin IA.','diseno']
];
/* Los motivos y sus frases son los de RevisionAlumnos.kt en la app: la web no inventa otro criterio. */
const COACH_AVISOS=[
 ['rojo','Alejandro','Lleva 12 días sin registrar nada','Revisar'],
 ['oro','Marta','3 sesiones recientes que no has comentado','Revisar'],
 ['cian','David','Aún no ha registrado ninguna sesión con la rutina que le mandaste','Aplazar']
];
function htmlCoachFuturo(){
  return `<section class="bloque compacto coach-futuro"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Lo que viene · en pruebas y en diseño</span><h2>Abre la semana sabiendo a quién revisar</h2><p class="lead">El modo entrenador ya ordena a tus alumnos según quién necesita un vistazo. Esa revisión ya está también en esta web, y tu indicación llegará a la siguiente sesión del alumno, no a un chat. Cada tarjeta dice en qué punto está.</p></div>
    <figure class="coach-demo rv8">
      <div class="coach-barra" aria-hidden="true"><i></i><i></i><i></i><span>Nefralis · Mis alumnos</span></div>
      <div class="coach-cuerpo">
        <div class="coach-kpis"><div><b>12</b><span>alumnos</span></div><div><b>3</b><span>necesitan un vistazo</span></div><div><b>1</b><span>solicitud nueva</span></div></div>
        <div class="coach-cols">
          <div><h3>Necesitan un vistazo</h3><ul class="coach-aten">${COACH_AVISOS.map(([c,n,t,a])=>`<li><i class="pt ${c}" aria-hidden="true"></i><div><b>${n}</b><span>${t}</span></div><em>${a}</em></li>`).join('')}</ul>
            <p class="coach-orden">Ordenados con el criterio de la app, y cada aviso dice por qué.</p></div>
          <div class="coach-ficha"><h3>Marta · próxima sesión: pierna</h3>
            <p class="coach-sesion"><span>Jueves</span> Prensa 160 kg × 10 · 10 · 8</p>
            <div class="coach-nota"><small>Tu indicación</small><p>Mantén 160 y busca las tres series de 10 antes de subir. Baja más despacio.</p></div>
            <p class="coach-estado">${svg('check',2.2)}<span>La verá al empezar su próxima sesión de pierna</span></p></div>
        </div>
      </div>
      <figcaption>Maqueta con datos inventados, no una función disponible. Los avisos usan las mismas frases que la app.</figcaption>
    </figure>
    <div class="ent-poderes">${COACH_DISENO.map(([ic,t,d,e],i)=>`<article class="ent-poder rv8" style="--rk:${i}"><span class="ic">${svg(ic)}</span><h3>${t}</h3><p>${d}</p>${TAG_COACH[e]||TAG_DISENO}</article>`).join('')}</div>
    <div class="eco-banda rv8"><div><span class="sub">Piloto para entrenadores</span><h3>Buscamos entrenadores para probarlo</h3><p>Cuatro semanas con tres a cinco entrenadores y dos alumnos voluntarios cada uno, para medir si de verdad te ahorra tiempo. Si llevas a varios alumnos, escríbenos por TikTok. El plan para entrenadores no tiene precio todavía: lo publicaremos antes de que salga.</p></div><div class="eco-banda-acc"><a class="btn btn-pri" href="${'https://www.tiktok.com/@nefralis'}" target="_blank" rel="noopener">Escribir por TikTok</a><a class="btn btn-sec" href="#precios">Ver los planes</a></div></div>
  </div></section>`;
}
function pintarEntrenadores(){
  const raiz=$('#entRaiz');if(!raiz)return;
  const dentro=CUENTA.estado==='dentro',p=CUENTA.perfil||{},esEnt=dentro&&p.modoEntrenador,al=SOCIAL.alumnos;
  let panel;
  if(!dentro)panel=`<div class="ent-panel"><div><span class="sub">Tu panel de alumnos</span><h3>Entra con tu cuenta de entrenador</h3><p>Verás aquí a tus alumnos, con sus últimas sesiones, su constancia y sus mejores marcas, en una pantalla grande.</p></div><a class="btn btn-pri" href="#cuenta">Entrar</a></div>`;
  else if(!esEnt)panel=`<div class="ent-panel"><div><span class="sub">Tu panel de alumnos</span><h3>Tu cuenta no tiene activado el modo entrenador</h3><p>Actívalo en la app (Ajustes → Social → Modo Entrenador Personal) y vuelve: tus alumnos aparecerán aquí.</p></div><a class="btn btn-sec" href="#cuenta">Mi cuenta</a></div>`;
  else if(al===null)panel=`<div class="ent-panel"><div class="esqueleto" style="height:90px;flex:1"></div></div>`;
  else panel=`<div class="ent-panel col"><div><span class="sub">Tus alumnos · ${al.length}</span><h3>${al.length?'Toca a un alumno para revisar su trabajo':'Todavía no tienes alumnos'}</h3></div>${al.length?htmlRevision()+htmlRespuestas()+htmlPatrones():''}${al.length?`<div class="personas">${al.map(a=>persona(a,'alumno')).join('')}</div>`:'<p>Cuando un alumno te lo pida y lo aceptes, aparecerá aquí.</p>'}${htmlInvitar()}</div>`;
  raiz.innerHTML=`
  <section class="ent-hero"><div class="ent-hero-fondo" aria-hidden="true"></div><div class="wrap">
    <span class="eyebrow-oro">Para entrenadores personales</span>
    <h1>Tus alumnos.<br>Sus series.<br><em>Tu criterio.</em></h1>
    <p>Nefralis tiene un Modo Entrenador Personal: tus alumnos entrenan con la app y tú ves lo que hacen de verdad, sin hojas de cálculo ni capturas por WhatsApp.</p>
    <div class="fila-btns"><a class="btn btn-pri" href="#cuenta">${dentro?'Mi cuenta':'Entrar como entrenador'}</a><a class="btn btn-sec" href="#rutinas">Crear una rutina para un alumno</a></div>
  </div></section>
  <section class="bloque compacto"><div class="wrap">${panel}</div></section>
  <section class="bloque compacto"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Modo Entrenador Personal</span><h2>Lo que puedes hacer con cada alumno</h2>${TAG_YA}</div>
    <div class="ent-poderes">${ENT_PODERES.map(([ic,t,d],i)=>`<article class="ent-poder rv8" style="--rk:${i}"><span class="ic">${svg(ic)}</span><h3>${t}</h3><p>${d}</p><i aria-hidden="true">${ROM[i]}</i></article>`).join('')}</div>
  </div></section>
  <section class="bloque compacto"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Cómo empezar</span><h2>Tres pasos, todos en la app</h2></div>
    <ol class="ent-pasos">${ENT_PASOS.map(([t,d],i)=>`<li class="rv8" style="--rk:${i}"><span class="n">${ROM[i]}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
  </div></section>
  <section class="bloque compacto"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Desde esta web</span><h2>Prepara el trabajo en grande</h2><p class="lead">Monta la rutina en el ordenador y pásala a la app con un código. Tu alumno la importa en segundos.</p></div>
    <div class="ent-util">
      <a class="ent-u rv8" href="#rutinas"><img src="assets/ilustraciones/entrenamiento.webp" alt=""><div><h3>Constructor de rutinas</h3><p>Cinco preguntas, el volumen por músculo a la vista y cada ejercicio editable.</p></div></a>
      <a class="ent-u rv8" href="#ejercicios"><img src="assets/ilustraciones/casco.webp" alt=""><div><h3>489 ejercicios con ficha</h3><p>Ejecución, errores típicos y alternativas para explicar la técnica.</p></div></a>
      <a class="ent-u rv8" href="#taller"><img src="assets/ilustraciones/estadisticas.webp" alt=""><div><h3>Calculadoras</h3><p>1RM y carga del día, calorías y proteína, discos por lado y calentamiento.</p></div></a>
    </div>
    <p class="nota" style="margin-top:18px">El alumno decide: es él quien pide vincularse y puede quitarte como entrenador cuando quiera. Desde la web puedes ver sus sesiones, comentarlas y proponerle un plan de nutrición; las rutinas se le envían desde la app.</p>
  </div></section>
  ${htmlCoachFuturo()}`;
  $$('[data-persona]',raiz).forEach(b=>b.onclick=()=>verPersona(b.dataset.persona,b.dataset.rol));
  requestAnimationFrame(()=>prepararRv8(raiz));
  if(esEnt&&al===null)cargarSocial();
}
alEntrar.entrenadores=pintarEntrenadores;
{const _ib2=indiceBusqueda;indiceBusqueda=function(){const l=_ib2();l.unshift({tipo:'Sección',t:'Entrenadores',d:'Modo Entrenador Personal: alumnos, comentarios, rutinas y plan',ir:()=>{location.hash='entrenadores'}});return l}}
