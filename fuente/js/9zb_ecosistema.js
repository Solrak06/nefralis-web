/* ═════════════ v6.3 · Gimnasios, comunidad y planes ═════════════
   Sigue 00_NEFRALIS_ESTRATEGIA.md: primero la máquina privada (§08), después el piloto de sala (§09) y la
   comunidad por etapas (§10). Lo que no existe se marca «En diseño» (§13): una maqueta no es una función.
   Los planes de pago no tienen precio salvo Pro (4,99 €, previsto, decisión de Carlos). */
VISTAS.push('gimnasios','precios');
const TIKTOK_NEF='https://www.tiktok.com/@nefralis';
const ecoTag=e=>e==='ya'?TAG_YA:TAG_DISENO;

/* QR decorativo (no se puede escanear): 21 × 21 módulos con los tres cuadros de posición */
function qrDecorativo(semilla=11){
  let s=semilla;const r=()=>(s=(s*9301+49297)%233280)/233280,n=21;
  const esq=(x,y)=>(x<8&&y<8)||(x>=n-8&&y<8)||(x<8&&y>=n-8);
  let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!esq(x,y)&&r()<.47)d+=`M${x} ${y}h1v1h-1z`;
  const f=(x,y)=>`M${x} ${y}h7v7h-7zM${x+1} ${y+1}v5h5v-5zM${x+2} ${y+2}h3v3h-3z`;
  return `<svg class="gym-qr" viewBox="-1.5 -1.5 24 24" aria-hidden="true"><rect x="-1.5" y="-1.5" width="24" height="24" rx="2" fill="#F4ECDD"/><path fill="#15161A" fill-rule="evenodd" d="${f(0,0)}${f(n-7,0)}${f(0,n-7)}${d}"/></svg>`;
}

/* ───────── Gimnasios y comunidad ───────── */
const GYM_HIST=[
  ['Lunes','Prensa de la ventana','180 kg × 10',''],
  ['Jueves','Prensa del fondo','140 kg × 10','Otra máquina'],
  ['Lunes siguiente','Prensa de la ventana','Vuelven tus 180 kg y tu ajuste','']
];
const GYM_PILOTO=[
  ['Acuerdo','Quién mantiene las fichas, qué zonas entran, cuánto dura y qué datos verá el gimnasio. Nunca fotos de socios ni de vestuarios.'],
  ['Inventario','Alias, zona, foto, ejercicios y estado de cada máquina. Si se usa IA, propone y deja en blanco lo que no sabe; el encargado confirma la ficha.'],
  ['Señalización','Una etiqueta legible con un código QR que se puede retirar. Si se estropea, la máquina se busca por su nombre.'],
  ['Uso','La ficha pública explica para qué sirve la máquina y dónde está. Tus ajustes y tu historial solo aparecen cuando te identificas.'],
  ['Mantenimiento','Cualquiera puede avisar de una ficha equivocada, una máquina retirada o una avería. El responsable lo revisa antes de cambiar nada.'],
  ['Evaluación','Contamos quién vuelve a consultar una máquina y cuánto tiempo le cuesta al gimnasio. Si no compensa, se retira sin perder tu historial.']
];
const GYM_DEMOS=[
  ['medalla','Tu primer día','Encuentras la máquina de tu rutina sin saber su nombre técnico, ves cómo se usa y sabes a quién pedir ayuda. Funciona aunque haya poca cobertura. Don’t be afraid.','diseno'],
  ['cambiar','En otro gimnasio','Si no encuentras una máquina, Nefralis distingue «no registrada» de «no existe», te propone alternativas con lo que sí hay y, al volver, recuperas tu rutina de siempre. Las alternativas explicadas, con aviso si cambia el movimiento, ya están en la versión que estamos probando.','diseno'],
  ['reloj','Máquina ocupada','Un botón para dejar ese ejercicio para después y seguir con el siguiente; lo que ya habías registrado se queda y vuelves cuando quede libre. Usar la alternativa que dejó tu entrenador aún está en diseño.','prueba']
];
const GYM_ETAPAS=[
  ['social','Dos personas','Pide a un amigo ser tu gymbro, invítale a una sesión y entrenad a la vez. Cualquiera de los dos puede dejarlo sin dar explicaciones.','ya'],
  ['escalera','Un grupo privado','Amigos que preparan juntos una semana y comparten el logro que eligen, no todo lo que hacen.','diseno'],
  ['inicio','Tu gimnasio','Avisos oficiales, un reto opcional y la bienvenida a quien llega. Con alguien que modera de verdad.','diseno'],
  ['nivel','Entre gimnasios','Retos por equipos en los que cuenta la participación, no los kilos: así un gimnasio pequeño puede ganar a uno grande.','diseno']
];
const GYM_SEGURIDAD=[
  'Dónde y cuándo entrenas se comparte solo si tú lo decides, con quién y hasta cuándo.',
  'Nadie que no conozcas ve quién está entrenando ahora.',
  'Antes de abrir Nefralis a gente que no conoces, tienen que funcionar pedir, aceptar, silenciar, bloquear y denunciar.',
  'El gimnasio modera sus espacios, no tus mensajes ni tu historial.',
  'El resumen del año lo revisas antes de compartirlo y puedes quitar lo que quieras.'
];

function pintarGimnasios(){
  const raiz=$('#gymRaiz');if(!raiz)return;
  raiz.innerHTML=`
  <section class="ent-hero gym-hero"><div class="ent-hero-fondo" aria-hidden="true"></div><div class="wrap">
    <span class="eyebrow-oro">Para gimnasios y su gente</span>
    <h1>La máquina<br><em>recuerda por ti.</em></h1>
    <p>¿En qué agujero ponías el asiento? Estamos probando en la app una forma de guardar cada máquina con tus ajustes y su propio historial. Primero para ti; el gimnasio entero, después.</p>
    <div class="fila-btns"><a class="btn btn-pri" href="#gym-sala" data-salto="gym-sala">Tengo un gimnasio</a><a class="btn btn-sec" href="#precios">Ver los planes</a></div>
  </div></section>

  <section class="bloque compacto"><div class="wrap gym-dos">
    <figure class="gym-placa personal rv8">
      <span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span>
      <div class="gym-placa-cab"><div><small>Prensa de piernas · mi máquina</small><h3>Prensa de la ventana</h3></div></div>
      <dl class="gym-ajustes"><div><dt>Respaldo</dt><dd>3</dd></div><div><dt>Asiento</dt><dd>4</dd></div><div><dt>Tope</dt><dd>2</dd></div><div><dt>Última vez</dt><dd>180 kg × 10</dd></div></dl>
      <p class="gym-nota"><b>Tu nota</b> Pies a la altura de la segunda línea.</p>
      <div class="gym-acc" aria-hidden="true"><span>Empezar serie</span><span>Cambiar de máquina</span></div>
      <figcaption>Maqueta con datos inventados.</figcaption>
    </figure>
    <div class="rv8">
      <span class="sub">Mis máquinas</span>
      <h2 class="gym-h2">Ponle un nombre que reconozcas</h2>
      <p class="lead">«Prensa de la ventana». Anotas cómo la ajustas y empiezas la serie. La próxima vez que la elijas, Nefralis te devuelve tus ajustes y tu última carga. No hace falta que tu gimnasio esté en Nefralis, y si entrenas en casa o con peso libre no tienes que configurar nada.</p>
      <p class="gym-estado">Ya funciona en la versión que estamos probando: se guarda solo en tu móvil y no se sube a ningún sitio. Llegará a todos con la próxima actualización.</p>
      ${TAG_PRUEBA}
    </div>
  </div></section>

  <section class="bloque compacto"><div class="wrap gym-dos inverso">
    <div class="rv8">
      <span class="sub">Cada máquina, su historial</span>
      <h2 class="gym-h2">Por qué hoy levantas menos en otra prensa</h2>
      <p class="lead">Dos prensas no pesan igual. Nefralis guarda el historial de cada máquina por separado dentro del mismo ejercicio: al elegir la de la ventana ves lo que hiciste en ella, no en la del fondo. Sin calcular una caída de fuerza que no existe ni inventar equivalencias entre una máquina y otra.</p>
      <p class="gym-estado">El historial por máquina y la gráfica que marca cada cambio de máquina ya están en la versión que estamos probando. Si apuntaste una sesión en la máquina equivocada, la corriges y ves antes qué cifras cambian.</p>
      ${TAG_PRUEBA}
    </div>
    <ol class="gym-hist rv8" aria-label="Ejemplo: prensa de piernas en dos máquinas">
      ${GYM_HIST.map(([d,m,v,t])=>`<li${t?' class="cambio"':''}><span class="d">${d}</span><span class="m">${m}${t?` <em>${t}</em>`:''}</span><b>${v}</b></li>`).join('')}
      <li class="pie">Ejemplo con datos inventados.</li>
    </ol>
  </div></section>

  <section class="bloque compacto" id="gym-sala"><div class="wrap">
    <div class="gym-dos sala">
      <div class="rv8">
        <span class="sub">Para el gimnasio · piloto de sala</span>
        <h2 class="gym-h2">Tus máquinas como guía de bienvenida</h2>
        <p class="lead">Empezaremos con un gimnasio independiente y diez máquinas. El objetivo es sencillo: que un socio identifique una máquina y vuelva a consultar su ajuste. Nada de cuotas, tornos ni reservas.</p>
        ${TAG_DISENO}
      </div>
      <figure class="gym-placa rv8">
        <span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span><span class="tornillo" aria-hidden="true"></span>
        <div class="gym-placa-cab">${qrDecorativo()}<div><small>Máquina 07 · Zona de piernas</small><h3>Extensión de cuádriceps</h3></div></div>
        <ul class="gym-ficha"><li>Para qué sirve y cómo se ajusta</li><li>Tus ajustes y tu última carga, al identificarte</li><li>Avisar de una avería o de una ficha equivocada</li></ul>
        <p class="gym-operativa"><i aria-hidden="true"></i>Operativa · revisada el 2 de diciembre</p>
        <figcaption>Maqueta: el código es decorativo. Escanear una etiqueta nunca da acceso a los datos de nadie.</figcaption>
      </figure>
    </div>
    <ol class="ent-pasos gym-pasos">${GYM_PILOTO.map(([t,d],i)=>`<li class="rv8" style="--rk:${i}"><span class="n">${ROM[i]}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
  </div></section>

  <section class="bloque compacto"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Tres pruebas que debe pasar</span><h2>Pensado para los momentos difíciles</h2></div>
    <div class="ent-poderes">${GYM_DEMOS.map(([ic,t,d,e],i)=>`<article class="ent-poder rv8" style="--rk:${i}"><span class="ic">${svg(ic)}</span><h3>${t}</h3><p>${d}</p>${e==='prueba'?TAG_PRUEBA:TAG_DISENO}</article>`).join('')}</div>
  </div></section>

  <section class="bloque compacto"><div class="wrap">
    <div class="cabecera rv8"><span class="sub">Comunidad</span><h2>Nadie llega solo</h2><p class="lead">La comunidad de Nefralis crece por etapas: primero dos personas que vuelven a entrenar juntas, después un grupo y después una sala. Abrir cincuenta grupos vacíos no es una comunidad.</p></div>
    <ol class="gym-etapas">${GYM_ETAPAS.map(([ic,t,d,e],i)=>`<li class="rv8 ${e}" style="--rk:${i}"><span class="ic">${svg(ic)}</span><h3>${t}</h3><p>${d}</p>${ecoTag(e)}</li>`).join('')}</ol>
    <div class="gym-reto rv8">
      <div><span class="sub">Un reto de ejemplo</span><h3>Volvemos juntos</h3><p>Cada pareja elige una sesión que quiere compartir esa semana. Cuenta una participación por pareja, sin importar los kilos ni la duración. No premia entrenar más que nadie, no castiga los descansos y no compara cuerpos.</p></div>
      <ul>${GYM_SEGURIDAD.map(x=>`<li>${svg('check',2.2)}<span>${x}</span></li>`).join('')}</ul>
    </div>
    <div class="eco-banda rv8"><div><span class="sub">Piloto de sala</span><h3>Buscamos el primer gimnasio</h3><p>Un gimnasio independiente, diez máquinas frecuentes y alguien que pueda mantener las fichas. Si llevas uno, escríbenos por TikTok. El plan para gimnasios no tiene precio todavía: lo publicaremos antes de que salga.</p></div><div class="eco-banda-acc"><a class="btn btn-pri" href="${TIKTOK_NEF}" target="_blank" rel="noopener">Escribir por TikTok</a></div></div>
  </div></section>`;
  /* «Tengo un gimnasio» baja al piloto sin cambiar de vista (el hash es del enrutador) */
  $$('[data-salto]',raiz).forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.dataset.salto)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
  requestAnimationFrame(()=>prepararRv8(raiz));
}
alEntrar.gimnasios=pintarGimnasios;

/* ───────── Precios ───────── */
const PLANES_NEF=[
  {id:'base',nombre:'Nefralis',para:'Para entrenar cada día',precio:'0 €',per:'lo que ya tiene la app',
    lista:['Registro de sesiones: series, kilos, descansos y notas','Récords, 1RM estimado y gráficas de progreso','Rutinas, plantillas y la vista de la semana','Calorías, macros, comidas y peso corporal','Calendario, racha y los 12 escalones','Amigos, muro y las rutinas que te mande tu entrenador'],
    cta:['Conocer la app','#app']},
  {id:'pro',nombre:'Nefralis Pro',para:'Para ir más lejos',precio:'4,99 €',per:'al mes · precio previsto',estado:'diseno',
    lista:['Modo gymbro: entrenad juntos, a la vez','Fotos de tus comidas analizadas con IA','Sube tus propias rutinas','Planes personalizados ampliados: más objetivos, más ajustes y adaptados a tu material','Y más funciones en camino'],
    cta:['Empezar con la app','#app']},
  {id:'ent',nombre:'Para entrenadores',para:'Si llevas a varios alumnos',precio:'Por anunciar',estado:'diseno',
    lista:['Tus alumnos en el ordenador, ordenados por quién necesita un vistazo','La indicación llega a su siguiente sesión','Editor de bloques que no reescribe lo ya entrenado','Revisión de la semana','Una IA que resume y tú apruebas'],
    cta:['Ver lo que viene','#entrenadores']},
  {id:'gym',nombre:'Para gimnasios',para:'Si llevas una sala',precio:'Por anunciar',estado:'diseno',
    lista:['Fichas de tus máquinas con su código QR','Tus socios recuperan sus ajustes y su historial','Modo «Tu primer día» para quien llega','Avisos, un reto opcional y bienvenida','Avisos de averías revisados por tu equipo'],
    cta:['Ver lo que viene','#gimnasios']}
];
const PRINCIPIOS_NEF=[
  ['Tu historial es tuyo','Si dejas a tu entrenador, cambias de gimnasio o terminas una suscripción, tus registros siguen contigo.'],
  ['Lo básico, siempre rápido','Registrar una serie seguirá funcionando sin comunidad, sin conexión y sin IA.'],
  ['Tú decides quién ve qué','Tu entrenador ve lo que compartes; un gimnasio no hereda sus permisos, y un amigo no ve tu peso por compartir una sesión.']
];
function pintarPrecios(){
  const raiz=$('#preRaiz');if(!raiz)return;
  raiz.innerHTML=`
  <section class="bloque pre-cab"><div class="wrap">
    <div class="cabecera centro rv8"><span class="sub">Planes</span><h1 class="pre-h1">Entrena hoy.<br><em>Ve más lejos con Pro.</em></h1>
    <p class="lead">Todo lo que la app hace hoy no tiene ningún pago. Nefralis Pro añadirá lo necesario para ir más allá a un precio pensado para que cualquiera pueda tenerlo. Quien entrena a otros o lleva un gimnasio tendrá su propio plan.</p></div>
    <div class="pre-planes">${PLANES_NEF.map((p,i)=>`<article class="pre-plan ${p.id} rv8" style="--rk:${i}" aria-labelledby="pp-${p.id}">
      <header>${p.estado?ecoTag(p.estado):TAG_YA}<h2 id="pp-${p.id}">${p.nombre}</h2><p>${p.para}</p></header>
      <div class="pre-precio${p.per?'':' texto'}"><b>${p.precio}</b>${p.per?`<span>${p.per}</span>`:''}</div>
      <ul>${p.lista.map(x=>`<li>${svg('check',2.2)}<span>${x}</span></li>`).join('')}</ul>
      <a class="btn ${p.id==='pro'?'btn-pri':'btn-sec'}" href="${p.cta[1]}">${p.cta[0]}</a>
    </article>`).join('')}</div>
    <div class="pre-principios">${PRINCIPIOS_NEF.map(([t,d],i)=>`<div class="rv8" style="--rk:${i}"><span class="n">${ROM[i]}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
    <p class="nota pre-nota">Ningún plan de pago está a la venta todavía. 4,99 € al mes es el precio previsto para Nefralis Pro. Los precios para entrenadores y gimnasios se publicarán aquí antes de que salgan.</p>
  </div></section>`;
  requestAnimationFrame(()=>prepararRv8(raiz));
}
alEntrar.precios=pintarPrecios;

/* buscador de la web */
{const _ib3=indiceBusqueda;indiceBusqueda=function(){const l=_ib3();l.unshift(
  {tipo:'Sección',t:'Precios y planes',d:'Nefralis Pro por 4,99 € al mes (previsto) y planes para entrenadores y gimnasios',ir:()=>{location.hash='precios'}},
  {tipo:'Sección',t:'Gimnasios y comunidad',d:'Tus máquinas con sus ajustes, historial por máquina, piloto de sala y gymbros',ir:()=>{location.hash='gimnasios'}});return l}}
