/* ═════════════ v5.0 · Asistente de Nefralis ═════════════
   Contesta al momento y sin servidor: usa lo que sabe esta web (catálogo de ejercicios con sus fichas,
   glosario, principios, guías, planes, herramientas y las preguntas sobre la app) y, si has entrado con
   tu cuenta, tus propios entrenos. Lo que no sabe lo dice y te ofrece buscarlo.
   Mismo patrón que el asistente de la web de ImpactWere (reglas + acciones), ampliado con datos vivos. */
const ASIS=(function(){
  const limpia=t=>norm(t).replace(/[^a-z0-9ñ.,×x ]+/g,' ').replace(/\s+/g,' ').trim();
  const ICO_ENVIA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11.3 20 4l-5.800 17-3.200-7.300z" fill="currentColor"/></svg>';
  const AVATAR='assets/busto.webp';
  const ir=(h,despues)=>()=>{location.hash=h;despues&&setTimeout(despues,90)};
  const A={
    rutina:['Crear mi rutina',ir('rutinas',()=>irSub('crear'))], pegar:['Pegar mi rutina',ir('rutinas',()=>irSub('pegar'))], planes:['Ver los planes',ir('rutinas',()=>irSub('planes'))],
    ejercicios:['Abrir la biblioteca',ir('ejercicios')], aprende:['Ir a Aprende',ir('aprende')], taller:['Abrir el taller',ir('taller')], app:['Recorrer la app',ir('app')],
    cuenta:['Entrar con mi cuenta',ir('cuenta')], entrenadores:['Para entrenadores',ir('entrenadores')], precios:['Ver los planes',ir('precios')], gimnasios:['Para gimnasios',ir('gimnasios')], privacidad:['Leer la privacidad',ir('privacidad')], versiones:['Ver las versiones',ir('versiones')],
    redes:['Ver las redes',()=>{location.hash='inicio';setTimeout(()=>$('#redes')?.scrollIntoView({behavior:reducido?'auto':'smooth'}),120)}],
    youtube:['YouTube','https://www.youtube.com/@nefralisapp'], tiktok:['TikTok','https://www.tiktok.com/@nefralis'],
    buscar:['Buscar en la web',()=>abrirBuscador()],
  };
  const herr=(id,txt)=>[txt,()=>{herrSel=id;guardarLS('herr',id);if(vistaActual==='taller')pintarHerr(id);location.hash='taller'}];
  const lista=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  const mini=e=>`<span class="mini"><img src="${icono(e.m)}" alt=""><span><b>${esc(e.n)}</b><small>${esc(e.m)} · ${MATERIAL[e.eq]||''}</small></span></span>`;

  /* ───── lo que sabe de la app y de la marca ───── */
  const SABE=[
   [/\b(eres|hablo con|es) (un |una )?(robot|bot|persona|humano|maquina|ia)\b|inteligencia artificial|chatgpt|quien eres|que eres|como funcionas/,
    'Soy el asistente de esta web. No hay un modelo de IA detrás ni se envía nada a ningún servidor: contesto con lo que sabe Nefralis (el catálogo de ejercicios, el glosario, las guías, los planes y las preguntas sobre la app). Si no sé algo, te lo digo.',['buscar']],
   [/que es nefralis|sobre nefralis|para que sirve|de que va|que hace la app|que ofrece|funciones|funcionalidades|caracteristicas|que puedo hacer/,
    '<b>Nefralis</b> es una app de gimnasio para Android. Con ella puedes:'+lista(['Registrar sesiones: series, kilos, repeticiones, notas y cronómetro, con lo que hiciste la última vez delante.','Ver tus récords y tu 1RM estimado, con la gráfica de progreso.','Organizar rutinas y la semana.','Llevar la nutrición: calorías, macros, comidas y análisis de fotos con IA.','Seguir tu peso corporal y su tendencia.','Mantener la racha con el calendario.','Subir cada músculo por doce escalones, de Iniciado a Titán.','Compartir resúmenes y entrenar con amigos, tu gymbro o tu entrenador.']),['app','cuenta']],
   [/significa|origen|por que se llama|de donde viene el nombre|nombre nefralis/,
    'Nefralis nació de una frase: <b>Don’t Be Afraid</b>. «NE» conserva la idea de negación y «FRA(L)IS» evoluciona desde el sonido de <i>afraid</i>. Es una derivación conceptual, no una etimología académica.\n\nNo porque el miedo desaparezca, sino porque no debería decidir por ti.',[['Ver la evolución',()=>{location.hash='origen'}]]],
   [/descarg|instalar|google play|play store|donde (la )?(consigo|bajo|encuentro)|apk|enlace de la app|disponible/,
    'Nefralis está disponible para <b>Android</b>. El enlace de descarga está en la bio de nuestras redes.',['tiktok','youtube','app']],
   [/iphone|ios\b|apple|ipad/,'Por ahora Nefralis es una app nativa solo para <b>Android</b>. Esta web sí funciona en cualquier móvil u ordenador: puedes crear rutinas, consultar ejercicios y ver tu cuenta.',['rutina','cuenta']],
   [/precio|cuanto (cuesta|vale)|gratis|de pago|suscripcion|premium|coste|pagar/,
    'Hoy la app no tiene ningún pago. Estamos diseñando <b>Nefralis Pro</b>, con un precio previsto de 4,99 € al mes: modo gymbro, fotos de tus comidas analizadas con IA, subir tus propias rutinas y planes personalizados ampliados. Los planes para entrenadores y para gimnasios también están en diseño y su precio se anunciará antes. Esta web es de uso libre.',['precios','app']],
   [/iniciar sesion|inicio de sesion|entrar con|login|loguear|acceder|mi cuenta|registr|crear( una)? cuenta|contrasena|clave olvid|no puedo entrar/,
    'Puedes entrar en la web con <b>la misma cuenta de la app</b> (correo y contraseña, o Google). Verás tu perfil, tus sesiones, tu volumen por semana, tus mejores marcas y tu constancia.\n\nLa web solo <b>lee</b> tus datos: no cambia nada de tu cuenta. Las cuentas nuevas se crean desde la app, y si olvidaste la contraseña puedes pedir un correo para cambiarla.',['cuenta']],
   [/pasar .*(a la app|al movil)|importar|exportar|codigo|nefralis_rutina|llevar.*rutina.*app|de la web a/,
    'Para pasar una rutina de la web a la app:'+'<ol><li>Crea o elige la rutina aquí.</li><li>Pulsa <b>A la app</b> y copia el código de cada día.</li><li>En la app: <b>Rutinas → Importar / Exportar</b> y pégalo.</li></ol>Se crea con sus ejercicios del catálogo, series, descansos y día de la semana.',['rutina','planes']],
   [/escalon|iniciado|titan|semidios|hoplita|gladiador|espartano|pretoriano|centurion|legionario|liga|nivel(es)? (de )?(musc|la app)|rango/,
    'Cada músculo sube por <b>doce escalones</b> según lo que levantas:\n'+ESCALONES.map((e,i)=>`${ROM[i]} ${e[1]}`).join(' · ')+'.',[['Ver los escalones',()=>{location.hash='inicio';setTimeout(()=>$('.escalones-sec')?.scrollIntoView({behavior:reducido?'auto':'smooth'}),120)}],herr('nivel','Mi nivel de fuerza')]],
   [/foto.*comida|comida.*foto|ia.*(comida|nutri)|analisis de (fotos|comida)|macros|nutricion|calorias de la app|codigo de barras/,
    'En la app, la IA analiza la <b>foto de tu comida</b> y propone alimentos, gramos y macros, que tú revisas y editas. Hay 10 análisis al día. Sin IA puedes usar el código de barras, apuntar a mano o repetir una comida reciente.\n\nAquí en la web tienes la calculadora de calorías y proteína.',[herr('kcal','Calcular mis calorías'),'app']],
   [/privacidad|mis datos|quien ve|rgpd|seguridad|se guarda|datos personales|borrar mis datos/,
    'Privado por defecto:'+lista(['<b>Diario personal</b>: solo en tu móvil; nunca se sube.','<b>Notas de cada ejercicio</b>: solo tú, salvo que lo actives.','<b>Sesiones</b>: las ven tus amigos, tu gymbro y tu entrenador.','<b>Fotos de comidas</b>: solo en el móvil.','<b>Email y fecha de nacimiento</b>: en un documento privado, separado del perfil.'])+'En esta web, tus rutinas se guardan en tu navegador.',['privacidad']],
   [/notificacion|avisos|recordatorio|me va a llenar/,'No te va a llenar de avisos: hay horas tranquilas, pausa de avisos y, si ya entrenaste hoy, el recordatorio no suena. Si pospones mucho uno, la app te propone cambiarlo de hora; nunca lo cambia sola.',['app']],
   [/entrenador(es)? personal|soy entrenador|modo entrenador|mis alumnos|alumno|para entrenadores|trainer/,
    'Nefralis tiene un <b>Modo Entrenador Personal</b>. Se activa en la app (Ajustes → Social → Modo Entrenador Personal; tu nombre debe empezar por «TRAINER »). Tu alumno te lo pide desde tu perfil y, al aceptarlo, ves sus sesiones serie a serie, le dejas comentarios, le asignas rutinas y le propones su plan y su nutrición.\n\nEn esta web, entrando con tu cuenta, tienes a tus alumnos en pantalla grande.',[['Nefralis para entrenadores',ir('entrenadores')],'cuenta']],
   [/nefralis gym|tengo un gimnasio|mi gimnasio|llevo un gimnasio|dueno de un gimnasio|dueño de un gimnasio|para gimnasios|codigo qr|qr de la maquina|maquinas del gimnasio|ajustes de la maquina/,
    'Estamos diseñando Nefralis para gimnasios. Primero, <b>tus máquinas</b>: les pones un nombre, guardas tus ajustes y cada una lleva su propio historial. Después, un piloto con un gimnasio y diez máquinas con su código QR: la ficha explica la máquina y, al identificarte, recuperas tus ajustes. Aún no está disponible; buscamos el primer gimnasio.',['gimnasios','precios']],
   [/gymbro|amigos|social|comunidad|entrenador|compartir|alumno|entrenar juntos/,
    'En <b>Social</b> puedes añadir amigos, elegir un <b>gymbro</b> para entrenar en directo y vincular a tu <b>entrenador</b>, que ve tus sesiones, te deja comentarios y te propone rutinas o un plan de nutrición que tú aceptas o rechazas. También puedes compartir resúmenes de tus entrenos.',['app','cuenta']],
   [/mentor|estoic|filosof|marco aurelio|seneca|epicteto/,
    'El <b>modo mentor</b> filtra la frase del día, los saludos y las despedidas de la app según el pensador que elijas. Aquí cambia la frase de la portada.',[['Elegir mentor',()=>{location.hash='mentores'}],['Dame una frase',()=>pregunta('Dime una frase')]]],
   [/redes|tiktok|youtube|instagram|seguir(os)?|videos|canal/,
    'Estamos en <b>YouTube</b> (@nefralisapp) y <b>TikTok</b> (@nefralis): historias de quien volvió tras caer, ciencia sin ruido y cómo se construye la app.',['youtube','tiktok','redes']],
   [/quien (la )?(hace|hizo|creo|desarroll)|creador|autor|equipo|empresa/,
    'Nefralis la hace una sola persona. Empezó como la app de gimnasio que quería usar y no encontraba; construirla fue el primer acto de la marca.',['redes','versiones']],
   [/contact|feedback|sugerencia|reportar|fallo|error en la|bug|queja|hablar con/,
    'Si algo falla o echas algo en falta, cuéntalo desde la app: <b>Ajustes → Información → Feedback</b>. También puedes escribirnos por las redes.',['tiktok','youtube']],
   [/medico|lesion|dolor|me duele|fisio|sustituye|embaraz|enfermedad|medicacion/,
    'Eso es terreno de un profesional. Nefralis no sustituye a un médico, fisioterapeuta, nutricionista ni entrenador cualificado; lo que ves aquí son orientaciones. Si hay dolor, para y consulta.',['aprende']],
   [/analytics|escritorio|ordenador|pc\b|excel|csv/,
    '<b>Nefralis Analytics</b> es un programa de escritorio con la misma estética: exportas tus datos desde el móvil, los arrastras a la ventana y exploras quince secciones (tu año en toneladas, mapa de constancia, radar muscular y CSV para Excel). Y en esta web, entrando con tu cuenta, ves tus sesiones sin instalar nada.',['cuenta','app']],
   [/apariencia|color|fondo|tema|modo oscuro|personaliz/,'Puedes cambiar el color de acento y el fondo de la web: son los mismos doce acentos y fondos de la app.',[['Abrir apariencia',()=>abrirPanel(true)]]],
   [/gracias|genial|perfecto|estupendo|buenisimo|me sirve/,'A ti. Recuerda: una herramienta no levanta por ti, pero hace más claro el trabajo. <b>Don’t Be Afraid.</b>',[]],
   [/adios|hasta luego|chao|nos vemos/,'Hasta la próxima. Entrena. Comparte. Progresa.',[]],
   [/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal|ey)\b/,
    'Hola. Pregúntame por un ejercicio, por un término de gimnasio, por la app o pídeme una cuenta rápida, por ejemplo «1RM 100x5».',[]],
  ];

  /* ───── búsquedas en los datos de la web ───── */
  const PARADA=new Set('de la el los las un una con en para por que como se hace hacer hago del al y o a mi me es son cual cuales ejercicio ejercicios tecnica explica explicame dime sobre quiero ver'.split(' '));
  const palabras=t=>limpia(t).split(' ').filter(p=>p.length>1&&!PARADA.has(p));
  const NVAR={};CAT.forEach(e=>{if(e.b)NVAR[e.b]=(NVAR[e.b]||0)+1});
  function mejorEjercicio(t){
    const ps=palabras(t);if(!ps.length)return null;let mejor=null,pm=0;
    for(const e of TODOS_EJ){const n=norm(e.n);let p=0;for(const w of ps){if(n.split(' ').includes(w))p+=2;else if(w.length>3&&n.includes(w))p+=1}
      if(!p)continue;p=p/(ps.length*2)-n.split(' ').filter(w=>!ps.includes(w)&&!PARADA.has(w)).length*.07-n.length/900+Math.min(.1,(NVAR[e.id]||0)*.025);/* si la pregunta no concreta, gana el ejercicio del que cuelgan más variantes: «sentadilla» → con barra, no hack */if(p>pm){pm=p;mejor=e}}
    return pm>=.5?mejor:null;
  }
  const MUSC_ALIAS={pecho:'Pecho',pectoral:'Pecho',pectorales:'Pecho',espalda:'Espalda',dorsal:'Dorsales',dorsales:'Dorsales',hombro:'Hombros',hombros:'Hombros',deltoides:'Hombros',trapecio:'Trapecio',trapecios:'Trapecio',biceps:'Bíceps',triceps:'Tríceps',antebrazo:'Antebrazos',antebrazos:'Antebrazos',abdominales:'Abdominales',abdomen:'Abdominales',abs:'Abdominales',core:'Abdominales',lumbar:'Lumbar',lumbares:'Lumbar',gluteo:'Glúteos',gluteos:'Glúteos',cuadriceps:'Cuádriceps',pierna:'Cuádriceps',piernas:'Cuádriceps',femoral:'Femoral',femorales:'Femoral',isquios:'Femoral',isquiotibiales:'Femoral',gemelo:'Gemelos',gemelos:'Gemelos',abductores:'Abductores',aductores:'Aductores',brazo:'Bíceps',brazos:'Bíceps'};
  const musculoDe=t=>{for(const w of limpia(t).split(' '))if(MUSC_ALIAS[w])return MUSC_ALIAS[w];return null};
  function respEjercicio(e){
    if(e.box)return{t:`<b>${esc(e.n)}</b> es un ejercicio de boxeo del catálogo.${e.d?'\n'+esc(e.d):''}`,acc:[['Abrir la ficha',()=>{location.hash='ejercicios';setTimeout(()=>abrirFicha(e.id),90)}]]};
    const fi=fichaTecnica(e);let t=mini(e)+(e.d?'\n'+esc(e.d):'');
    if(fi&&Array.isArray(fi)&&fi.length>=3){t+='\n\n<b>Ejecución</b>'+lista(fi[1].map(esc))+'<b>Errores típicos</b>'+lista(fi[2].map(esc))}
    const sim=CAT.filter(x=>x.f===e.f&&x.id!==e.id).slice(0,3);
    if(sim.length)t+='\nSimilares: '+sim.map(x=>esc(x.n)).join(', ')+'.';
    return{t,acc:[['Abrir la ficha completa',()=>{location.hash='ejercicios';setTimeout(()=>abrirFicha(e.id),90)}],['Más de '+e.m,()=>filtrarMusculo(e.m)]]};
  }
  function respMusculo(m){
    const l=CAT.filter(e=>e.m===m&&!e.b).slice(0,6);if(!l.length)return null;
    return{t:`Básicos de <b>${m}</b> en el catálogo:`+l.map(mini).join(''),acc:[[`Ver todos los de ${m}`,()=>filtrarMusculo(m)],'rutina']};
  }
  function respCalculo(t){
    const m=t.match(/(\d+(?:[.,]\d+)?)\s*(?:kg|kilos)?\s*(?:x|×|por)\s*(\d+)/);if(!m)return null;
    const p=+m[1].replace(',','.'),r=+m[2];if(!(p>0)||!(r>=1))return null;
    if(r>12)return{t:`Con ${r} repeticiones la estimación del 1RM deja de ser fiable: Nefralis solo la calcula con series de 1 a 12. Prueba con una serie más pesada y corta.`,acc:[herr('rm','Abrir la calculadora')]};
    const x=rm(p,r);const fila=k=>`${Math.round(k*100)} % → <b>${fmtKg(Math.round(x*k/2.5)*2.5)} kg</b>`;
    return{t:`Con <b>${fmtKg(p)} kg × ${r}</b>, tu 1RM estimado es de <b>${fmt(x)} kg</b> (media de Epley y Brzycki, como en la app).\n\nCargas orientativas:`+lista([fila(.9)+' · fuerza (3–4 reps)',fila(.8)+' · 6–8 reps',fila(.7)+' · 10–12 reps']),acc:[herr('rm','Abrir la calculadora'),herr('discos','Qué discos poner')]};
  }
  function respGlosario(t){
    const q=limpia(t).replace(/^(que es|que significa|que son|definicion de|significado de|explicame|explica)\s+(el |la |los |las |un |una )?/,'').trim();if(!q)return null;
    const g=GLOSARIO.find(([k])=>norm(k)===q)||GLOSARIO.find(([k])=>norm(k).split(/[ (/]/).includes(q))||(q.length>3&&GLOSARIO.find(([k])=>norm(k).includes(q)||q.includes(norm(k))));
    if(g)return{t:`<b>${esc(g[0])}</b>\n${esc(g[1])}`,acc:[['Ver el glosario',ir('aprende',()=>{const i=$('#buscaGlos');if(i){i.value=g[0];pintarGlosario();i.scrollIntoView({block:'center'})}})]]};
    const p=PRINCIPIOS.find(x=>norm(x.t).includes(q)||(q.length>5&&q.includes(norm(x.t))));
    if(p)return{t:`<b>${esc(p.t)}</b> · ${esc(p.r)}\n\n${esc(p.ev)}`+(p.ap?lista(p.ap.map(esc)):''),acc:['aprende']};
    return null;
  }
  function respGuia(t){
    const ps=palabras(t);if(!ps.length)return null;let mejor=null,pm=0;
    for(const g of GUIAS){const n=norm(g.t+' '+g.r);let p=0;for(const w of ps)if(w.length>3&&n.includes(w))p++;if(p>pm){pm=p;mejor=g}}
    if(!mejor||pm<Math.min(2,ps.length))return null;
    return{t:`<b>${esc(mejor.t)}</b>\n${esc(mejor.r)}`+'<ol>'+mejor.pasos.map(([a,b])=>`<li><b>${esc(a)}.</b> ${esc(b)}</li>`).join('')+'</ol>',acc:['aprende','planes']};
  }
  const HERR_RE=[[/disco|placas|cargar la barra|libras/,'discos','Discos por lado'],[/calentamiento|calentar|aproximacion/,'aprox','Series de calentamiento'],[/caloria|kcal|proteina|macros|deficit|volumen calorico|cuanto (debo )?comer/,'kcal','Calorías y proteína'],[/tabata|emom|amrap|intervalo/,'intervalos','Intervalos'],[/descanso|cuenta atras|temporizador|cronometro/,'descanso','Descanso entre series'],[/dots|wilks|total de/,'dots','Total y DOTS'],[/rir|reserva/,'rir','Cargas por RIR'],[/nivel de fuerza|que nivel tengo|soy fuerte/,'nivel','Nivel de fuerza'],[/1rm|rm\b|maximo|repeticion maxima/,'rm','1RM y carga de hoy']];
  function respCuenta(t){
    const c=(typeof CUENTA!=='undefined')?CUENTA:null;
    if(!/\b(mi|mis|llevo|he hecho|hice|tengo)\b/.test(t)||!/sesion|entren|record|marca|racha|volumen|tonelada|progreso|ultimo|ultima|cuant|semana/.test(t))return null;
    if(!c||!c.datos)return{t:'Para contestarte con tus datos necesito que entres con tu cuenta de la app. Solo se leen; no se cambia nada.',acc:['cuenta']};
    const r=c.datos.resumen,ej=mejorEjercicio(t);
    if(ej&&/record|marca|maximo|1rm|mejor/.test(t)){const m=r.marcas.find(x=>norm(x.nombre)===norm(ej.n))||r.marcas.find(x=>norm(x.nombre).includes(norm(ej.n).split(' ')[0]));
      return m?{t:`Tu mejor marca en <b>${esc(m.nombre)}</b>: <b>${fmtKg(m.peso)} kg × ${m.reps}</b> (1RM estimado ${fmt(m.rm)} kg), el ${new Date(m.fecha).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})}.`,acc:['cuenta']}
        :{t:`No encuentro series de <b>${esc(ej.n)}</b> entre tus sesiones subidas.`,acc:['cuenta']}}
    if(/ultim/.test(t)&&r.ultima){const s=r.ultima;return{t:`Tu última sesión fue <b>${esc(s.rutinaNombre||'Sesión')}</b>, el ${new Date(s.fecha).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}: ${s.ejercicios.length} ejercicios, ${s.series} series y ${fmt(s.volumen/1000)} t movidas.`,acc:['cuenta']}}
    if(/record|marca|mejor/.test(t)&&r.marcas.length)return{t:'Tus mejores marcas por 1RM estimado:'+lista(r.marcas.slice(0,5).map(m=>`<b>${esc(m.nombre)}</b>: ${fmtKg(m.peso)} kg × ${m.reps} → ${fmt(m.rm)} kg`)),acc:['cuenta']};
    return{t:`Llevas <b>${r.sesiones} sesiones</b> subidas, <b>${fmt(r.toneladas)} t</b> movidas y ${r.horas} h entrenando. Esta semana: ${r.estaSemana} ${r.estaSemana===1?'sesión':'sesiones'}. Racha: ${r.racha} ${r.racha===1?'semana':'semanas'} seguidas.`,acc:['cuenta']};
  }

  function responde(texto){
    const t=limpia(texto);if(!t)return null;
    let r;
    if((r=respCuenta(t)))return r;
    if((r=respCalculo(t)))return r;
    if(/frase|motiva|animo|inspira|cita\b/.test(t)){const l=frasesDisponibles(),f=l[Math.floor(Math.random()*l.length)];return{t:`<i>«${esc(f[0])}»</i>\n— <b>${esc(NOMBRE[f[1]]||'')}</b>${f[2]?' · '+esc(f[2]):''}`,acc:[['Otra',()=>pregunta('Dime otra frase')]]}}
    if(/^(que es|que significa|que son|definicion|significado)\b/.test(t)&&!/nefralis/.test(t)&&(r=respGlosario(t)))return r;
    const pideEj=/como (se )?(hace|hago|ejecut|realiz)|tecnica|ejecucion|errores|musculos? (trabaja|implica)|para que sirve (el|la)|alternativa|sustitu|similar/.test(t);
    const ej=mejorEjercicio(t),mus=musculoDe(t);
    if(pideEj&&ej)return respEjercicio(ej);
    if(/rutina|plan|programa|entrenamiento de|dias a la semana|principiante|empezar a entrenar|en casa|full ?body|torso|push|hipertrofia/.test(t)&&!ej){
      const d=(t.match(/(\d)\s*dias/)||[])[1];
      return{t:(d?`Para <b>${d} días</b> a la semana lo más rápido es el constructor: `:'Puedo llevarte por dos caminos: ')+'respondes cinco preguntas y te monta la rutina con el volumen por músculo a la vista, o partes de uno de los planes ya hechos (gimnasio, fuerza, casa, calistenia y boxeo). Después la pasas a la app con un código.',acc:['rutina','planes','pegar']}}
    if(mus&&/ejercicio|para|trabajar|entrenar|mejores|rutina|que hago/.test(t)&&(r=respMusculo(mus)))return r;
    for(const [re,id,n] of HERR_RE)if(re.test(t)&&!ej)return{t:`Para eso tienes <b>${n}</b> en el taller: hace las mismas cuentas que Nefralis por dentro.`,acc:[herr(id,'Abrir '+n)]};
    const regla=SABE.find(([re])=>re.test(t));
    if(regla&&!(ej&&/^(hola|buenas)/.test(regla[0].source)))return{t:regla[1],acc:regla[2]};
    if(ej)return respEjercicio(ej);
    if(mus&&(r=respMusculo(mus)))return r;
    if((r=respGlosario(t)))return r;
    if((r=respGuia(t)))return r;
    const nav=[[/inicio|portada/,'inicio'],[/rutina/,'rutinas'],[/ejercicio|biblioteca|catalogo/,'ejercicios'],[/aprende|principios|glosario/,'aprende'],[/taller|herramienta|calculadora/,'taller'],[/version|novedad|cambios/,'versiones']].find(([re])=>re.test(t));
    if(nav)return{t:'Te llevo.',acc:[['Abrir '+nav[1],ir(nav[1])]]};
    /* último recurso: el buscador de la web */
    const q=palabras(t).join(' ');
    if(q){const idx=indiceBusqueda(),res=idx.map(x=>{const n=norm(x.t);const p=n===q?0:n.startsWith(q)?1:n.includes(q)?2:palabras(t).some(w=>w.length>3&&n.includes(w))?3:9;return[p,x]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]);
      if(res.length)return{t:'No tengo una respuesta directa, pero en la web hay esto:',acc:res.map(x=>[`${x.tipo}: ${x.t}`,x.ir])}}
    return{t:'Eso no lo sé, y prefiero decírtelo antes que inventármelo. Puedo ayudarte con ejercicios y su técnica, términos de gimnasio, rutinas y planes, cuentas rápidas (1RM, discos, calorías) y con todo lo de la app.',acc:['buscar','redes']};
  }

  /* ───── interfaz ───── */
  const boton=document.createElement('button');boton.type='button';boton.className='as-boton';boton.id='asBoton';boton.setAttribute('aria-controls','asPanel');boton.setAttribute('aria-expanded','false');boton.setAttribute('aria-label','Abrir el asistente de Nefralis');
  boton.innerHTML=`<img src="${AVATAR}" alt="" width="46" height="46"><i class="punto" aria-hidden="true"></i><span class="txt">Pregúntame</span>`;
  const panel=document.createElement('section');panel.className='as-panel';panel.id='asPanel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','asTit');
  panel.innerHTML=`<header class="as-cab"><img src="${AVATAR}" alt="" width="44" height="44"><div><b id="asTit">ASISTENTE</b><small>Contesta al momento · sin servidor</small></div>
    <button type="button" class="icon-btn peq" id="asNuevo" aria-label="Empezar de nuevo" title="Empezar de nuevo">${svg('deshacer',2)}</button><button type="button" class="icon-btn peq" id="asX" aria-label="Cerrar el asistente">${svg('cerrar',2)}</button></header>
    <div class="as-msgs" id="asMsgs" aria-live="polite"></div>
    <div class="as-pie"><div class="as-chips" id="asChips"></div>
      <form class="as-form" id="asForm"><input id="asTxt" type="text" autocomplete="off" maxlength="300" placeholder="Pregunta lo que quieras…" aria-label="Tu pregunta" enterkeyhint="send"><button class="as-env" type="submit" aria-label="Enviar">${ICO_ENVIA}</button></form>
      <p class="as-nota">Orientativo. No sustituye a un profesional.</p></div>`;
  document.body.append(boton,panel);
  const msgs=$('#asMsgs',panel),txt=$('#asTxt',panel),chips=$('#asChips',panel);
  let charla=[];try{charla=JSON.parse(sessionStorage.getItem('nef_charla')||'[]')}catch(e){charla=[]}
  const guardaCharla=()=>{try{sessionStorage.setItem('nef_charla',JSON.stringify(charla.slice(-40).map(m=>({q:m.q,t:m.t}))))}catch(e){}};
  let ocupado=false,pintado=false;

  function accion(a){
    if(typeof a==='string')a=A[a];if(!a)return null;
    if(typeof a[1]==='string'){const el=document.createElement('a');el.textContent=a[0];el.href=a[1];el.target='_blank';el.rel='noopener';return el}
    const b=document.createElement('button');b.type='button';b.textContent=a[0];b.onclick=()=>{a[1]();if(matchMedia('(max-width:900px)').matches&&!/^(Otra|Dame)/.test(a[0]))cierra()};return b;
  }
  function pinta(m,animar){
    const b=document.createElement('div');b.className='as-m '+m.q;
    if(m.q==='bot')b.innerHTML=m.t;else b.textContent=m.t;   /* lo del visitante nunca entra como HTML */
    if(!animar)b.style.animation='none';msgs.append(b);
    if(m.acc&&m.acc.length){const f=document.createElement('div');f.className='as-acc';if(!animar)f.style.animation='none';m.acc.forEach(a=>{const el=accion(a);el&&f.append(el)});msgs.append(f)}
    msgs.scrollTop=msgs.scrollHeight;
  }
  const saludo=()=>({q:'bot',t:'Soy el asistente de Nefralis. Pregúntame por un ejercicio, un término, tu rutina o la app.\n\nPor ejemplo: «¿cómo se hace el peso muerto?», «1RM 100x5» o «ejercicios de hombro».'});
  function pintaTodo(){msgs.innerHTML='';if(!charla.length)charla.push(saludo());charla.forEach(m=>pinta(m,false));pintado=true}
  function pregunta(q){
    q=String(q||'').trim();if(!q||ocupado)return;if(panel.hidden)abre();
    const yo={q:'yo',t:q};charla.push(yo);pinta(yo,true);
    let r;try{r=responde(q)}catch(e){console.error(e);r=null}
    if(!r)r={t:'No he entendido la pregunta. ¿Puedes decirlo de otra forma?',acc:[]};
    const bot={q:'bot',t:r.t,acc:r.acc};
    const suelta=()=>{charla.push(bot);guardaCharla();pinta(bot,true);ocupado=false};
    if(reducido)return suelta();
    ocupado=true;const e=document.createElement('div');e.className='as-escribe';e.innerHTML='<i></i><i></i><i></i>';msgs.append(e);msgs.scrollTop=msgs.scrollHeight;
    setTimeout(()=>{e.remove();suelta()},420+Math.min(520,r.t.length*1.6));
  }
  const CHIPS=['¿Qué es Nefralis?','¿Cómo se hace la sentadilla?','1RM 100x5','Ejercicios de espalda','Hazme una rutina','¿Qué es el RIR?','Dime una frase','¿Cómo entro con mi cuenta?'];
  chips.innerHTML='';CHIPS.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>pregunta(c);chips.append(b)});
  $('#asForm',panel).addEventListener('submit',ev=>{ev.preventDefault();const q=txt.value;txt.value='';pregunta(q)});
  function abre(){if(!pintado)pintaTodo();panel.hidden=false;boton.classList.add('abierto');boton.classList.remove('nuevo');boton.setAttribute('aria-expanded','true');
    try{sessionStorage.setItem('nef_asis_visto','1')}catch(e){}
    const baja=()=>{msgs.style.scrollBehavior='auto';msgs.scrollTop=msgs.scrollHeight};baja();requestAnimationFrame(baja);if(conRaton)txt.focus({preventScroll:true})}
  function cierra(){if(panel.hidden)return;panel.hidden=true;boton.classList.remove('abierto');boton.setAttribute('aria-expanded','false')}
  boton.onclick=abre;$('#asX',panel).onclick=()=>{cierra();boton.focus()};
  $('#asNuevo',panel).onclick=()=>{charla=[];guardaCharla();pintaTodo()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!dlg.open){cierra();boton.focus()}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-asistente]');if(b){e.preventDefault();abre()}});
  let visto=false;try{visto=!!sessionStorage.getItem('nef_asis_visto')}catch(e){}
  if(!visto&&!reducido)setTimeout(()=>boton.classList.add('nuevo'),2600);
  return {abre,cierra,pregunta,responde};
})();
function pregunta(q){ASIS.pregunta(q)}
