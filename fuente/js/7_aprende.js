/* ═════════════ Aprende ═════════════ */
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
const PRINCIPIOS=[
 {t:'Sobrecarga progresiva',r:'El estímulo tiene que crecer contigo.',
  ev:'El cuerpo se adapta a lo que le pides de forma repetida. Si la carga, las repeticiones o el volumen no cambian nunca, la adaptación se frena. La progresión puede venir por más peso, más repeticiones con el mismo peso, mejor técnica o más series.',
  ap:['Usa un rango de repeticiones (por ejemplo, 8–12).','Cuando completes todas las series en lo alto del rango, sube el peso lo mínimo posible.','Si no puedes subir, sostener el rendimiento en una semana mala también es progreso.'],
  app:'El modo Entrenar te propone el peso de hoy con esta regla (doble progresión) y marca PR cuando tu 1RM estimado supera tu mejor marca.'},
 {t:'Volumen',r:'Cuántas series efectivas haces por músculo a la semana.',
  ev:'Los análisis que comparan distintos volúmenes sugieren que más series semanales tienden a dar más hipertrofia, con rendimientos decrecientes. Muchas personas progresan bien con unas 10–20 series semanales por músculo; los principiantes, con bastante menos.',
  ap:['Cuenta series cercanas al fallo, no las de calentamiento.','Empieza en la parte baja del rango y sube solo si recuperas bien.','Si el rendimiento cae varias semanas seguidas, puede sobrar volumen.'],
  app:'El panel del constructor suma las series de cada músculo en tiempo real y te muestra si estás dentro de un rango orientativo para tu objetivo.'},
 {t:'Esfuerzo y RIR',r:'Lo cerca del fallo que terminas cada serie.',
  ev:'Para ganar músculo, las series tienen que ser exigentes. Una revisión no encontró diferencias globales entre entrenar al fallo o quedarse cerca, y el fallo cuesta más recuperarse. Quedarse a 1–3 repeticiones del fallo suele ser un buen compromiso.',
  ap:['En básicos pesados (sentadilla, peso muerto), deja más margen: RIR 2–3.','En aislamientos y máquinas puedes acercarte más: RIR 0–2.','Aprender a estimar el RIR lleva semanas: apunta y compara.'],
  app:'Cada ejercicio de tu rutina lleva un RIR objetivo según su papel. Puedes cambiarlo en el editor.'},
 {t:'Frecuencia',r:'Cuántas veces por semana trabajas cada músculo.',
  ev:'Con el mismo volumen semanal, la frecuencia importa menos de lo que se pensaba. Repartir el volumen en dos o más sesiones ayuda sobre todo a que cada sesión sea de calidad y a practicar más los movimientos.',
  ap:['Dos veces por semana por músculo es un buen punto de partida.','Si haces muchas series de un músculo, repártelas en más días.','Elige el reparto que cabe en tu semana, no el que hace tu ídolo.'],
  app:'El asistente te propone repartos según los días que tienes: cuerpo completo, torso/pierna o empuje/tirón/pierna.'},
 {t:'Repeticiones y carga',r:'Pesado o ligero: depende de lo que busques.',
  ev:'Para hipertrofia, rangos amplios (aproximadamente de 5 a 30 repeticiones) funcionan si las series se llevan cerca del fallo. Para fuerza máxima conviene practicar con cargas altas, de 1 a 6 repeticiones.',
  ap:['Básicos: rangos bajos o medios (3–10).','Accesorios: rangos medios y altos (10–20).','Más de 20 repeticiones funciona, pero cansa más por serie.'],
  app:'El generador asigna rangos según el objetivo y el papel del ejercicio: principal, secundario o accesorio.'},
 {t:'Descanso entre series',r:'Descansar también es entrenamiento.',
  ev:'Hay ganancias con descansos cortos y largos, con cierta ventaja para los largos (más de 2 minutos) en ejercicios compuestos en algunas condiciones. Descansar poco reduce las repeticiones que salen en la serie siguiente.',
  ap:['Básicos pesados: 2–4 minutos.','Accesorios: 60–90 segundos.','La pregunta útil: ¿puedo repetir la siguiente serie con la calidad prevista?'],
  app:'El modo Entrenar arranca el temporizador al marcar cada serie, con el descanso que fijaste para ese ejercicio.'},
 {t:'Selección de ejercicios',r:'Patrones de movimiento antes que nombres.',
  ev:'No hay un ejercicio imprescindible. Lo que importa es cubrir los patrones (empuje horizontal y vertical, tracción, sentadilla, bisagra de cadera) y elegir variantes que puedas cargar con buena técnica y sin molestias.',
  ap:['Mantén los mismos ejercicios varias semanas para poder medir el progreso.','Cambia uno si te molesta o te estancas mucho tiempo, no por aburrimiento.','Los ejercicios con estiramiento bajo carga parecen especialmente útiles.'],
  app:'Al cambiar un ejercicio, el editor te ofrece primero variantes del mismo movimiento. La biblioteca agrupa los similares.'},
 {t:'Técnica y rango de movimiento',r:'Repeticiones que cuentan.',
  ev:'Recorridos completos o con énfasis en la posición estirada tienden a dar resultados iguales o mejores que los parciales. Controlar la bajada mejora la calidad y reduce el riesgo de perder la posición.',
  ap:['Baja controlado, sin rebotes.','Prioriza el rango que puedes controlar sobre el peso.','Graba una serie de vez en cuando y compara.'],
  app:'Los ejercicios más habituales tienen ficha con preparación, ejecución y errores frecuentes.'},
 {t:'Recuperación',r:'El músculo crece entre sesiones.',
  ev:'Dormir lo suficiente (en general, 7–9 horas en adultos) y comer proteína suficiente son la base. Los estudios sugieren que el beneficio de la proteína se estabiliza alrededor de 1,6 g por kilo de peso corporal al día, con margen hasta unos 2,2 g en algunos casos.',
  ap:['Reparte la proteína en tres o cuatro comidas.','Las semanas de estrés o poco sueño, baja un poco el volumen en vez de forzar.','Una semana de descarga cada cierto tiempo puede ayudar a volver con fuerza.'],
  app:'El taller incluye una calculadora orientativa de calorías y proteína, con el mismo rango que usa la app.'},
 {t:'Constancia',r:'La mejor rutina es la que repites.',
  ev:'La adherencia pesa más que casi cualquier variable de programación. Un plan razonable sostenido durante meses gana a uno perfecto abandonado en tres semanas.',
  ap:['Elige un número de días que puedas cumplir en tus peores semanas.','Si faltas, retoma donde lo dejaste. No hay deuda que pagar.','Mide la constancia por semanas, no por días.'],
  app:'Las rachas en Nefralis celebran la continuidad sin castigar el descanso. Al volver tras un parón, una línea de bienvenida y nada más.'}
];
$('#principios').innerHTML=`<div class="indice-t" role="tablist" aria-label="Principios">${PRINCIPIOS.map((p,i)=>`<button type="button" role="tab" data-pr="${i}" aria-selected="${i===0}">${p.t}</button>`).join('')}</div>
  <div>${PRINCIPIOS.map((p,i)=>`<article class="principio"${i?' hidden':''}><h2>${p.t}</h2><p class="entrada">${p.r}</p><p>${p.ev}</p><h3>Cómo aplicarlo</h3><ul>${p.ap.map(x=>`<li>${x}</li>`).join('')}</ul><h3>En Nefralis</h3><p>${p.app}</p></article>`).join('')}</div>`;
$('#principios').onclick=e=>{const b=e.target.closest('[data-pr]');if(!b)return;$$('[data-pr]').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.principio').forEach((a,i)=>a.hidden=i!==+b.dataset.pr)};

/* RIR interactivo */
(function(){
  const T=[['RIR 0','Fallo. No sale ni una más con buena técnica.','Úsalo con moderación, sobre todo en aislamientos y máquinas.'],['RIR 1','Quedaba una. La última fue muy lenta.','Zona habitual en accesorios para ganar músculo.'],['RIR 2','Quedaban dos. Exigente pero controlado.','Buen punto para la mayoría de series de trabajo.'],['RIR 3','Quedaban tres. Se nota el esfuerzo.','Básicos pesados, técnica nueva o semanas de vuelta.'],['RIR 4','Quedaban cuatro o más.','Calentamiento o series de técnica. Cuenta poco como estímulo.']];
  $('#rir').innerHTML=`<div><h3 id="rirT"></h3><p id="rirD"></p><p class="tenue" id="rirU"></p>
    <label class="sr" for="rirR">Repeticiones en reserva</label><input type="range" id="rirR" min="0" max="4" step="1" value="2"><div class="rir-escala"><span>0</span><span>1</span><span>2</span><span>3</span><span>4+</span></div></div>
    <div><div class="rir-vis" id="rirV" aria-hidden="true"></div><p class="nota">Una serie de 10 repeticiones posibles: las rellenas son las que haces, las discontinuas las que te guardas.</p></div>`;
  const pinta=v=>{const[t,d,u]=T[v];$('#rirT').textContent=t;$('#rirD').textContent=d;$('#rirU').textContent=u;
    $('#rirV').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<10-v?'hecha':'reserva'}" style="height:${30+i*7}%"></i>`).join('')};
  $('#rirR').oninput=e=>pinta(+e.target.value);pinta(2);
})();

if($('#irPlanes'))$('#irPlanes').onclick=e=>{e.preventDefault();location.hash='rutinas';setTimeout(()=>irSub('planes'),0)};


/* glosario */
const GLOSARIO=[
 ['1RM','El peso máximo que podrías levantar una sola vez. Nefralis lo estima con la media de Epley y Brzycki a partir de series de 1 a 12 repeticiones.'],
 ['RIR','Repeticiones en reserva: las que te quedaban al terminar la serie con buena técnica.'],
 ['RPE','Esfuerzo percibido del 1 al 10. Un RPE 8 equivale aproximadamente a RIR 2.'],
 ['Serie efectiva','Una serie de trabajo terminada cerca del fallo (por ejemplo, RIR 0–3). Las de calentamiento no cuentan.'],
 ['Volumen','Series efectivas por músculo y semana. También se usa para el tonelaje: peso × repeticiones.'],
 ['Tonelaje','Suma de kilos por repeticiones en una sesión o semana. Útil para ver tendencias, no para comparar ejercicios distintos.'],
 ['Doble progresión','Primero subes repeticiones dentro de un rango; cuando llegas arriba en todas las series, subes peso y vuelves abajo.'],
 ['Sobrecarga progresiva','Aumentar poco a poco la exigencia para que el cuerpo siga adaptándose.'],
 ['Frecuencia','Veces por semana que trabajas un músculo o un movimiento.'],
 ['Split','Forma de repartir los músculos en los días: cuerpo completo, torso/pierna, empuje/tirón/pierna…'],
 ['Cuerpo completo','Sesiones que trabajan todo el cuerpo. Encaja con 2 o 3 días por semana.'],
 ['Torso / Pierna','Reparto en días de tren superior y de tren inferior. Habitual con 4 días.'],
 ['Empuje / Tirón / Pierna','Pecho, hombro y tríceps; espalda y bíceps; piernas. Habitual con 3 o 6 días.'],
 ['Compuesto','Ejercicio que mueve varias articulaciones: sentadilla, press, remo, peso muerto.'],
 ['Aislamiento','Ejercicio de una sola articulación: curl, extensión de tríceps, elevación lateral.'],
 ['Bisagra de cadera','Patrón de flexionar la cadera con la espalda neutra: peso muerto, rumano, hip thrust.'],
 ['Fallo muscular','El punto en que no puedes completar otra repetición con buena técnica.'],
 ['Descarga','Semana con menos volumen o intensidad para recuperar y volver con más fuerza.'],
 ['Superserie','Dos ejercicios seguidos sin descanso entre ellos. Ahorra tiempo; mejor con músculos que no compiten.'],
 ['Calentamiento','Series de aproximación con cargas crecientes antes de las de trabajo. No cuentan como volumen.'],
 ['Rango de movimiento','El recorrido de la repetición. Completo o con énfasis en el estiramiento suele rendir más que el parcial.'],
 ['Excéntrica','La fase de bajada o de alargamiento del músculo. Conviene controlarla.'],
 ['Concéntrica','La fase de subida o de acortamiento del músculo.'],
 ['PR','Récord personal. En Nefralis, una serie es PR si su 1RM estimado supera tu mejor marca anterior.'],
 ['Racha','Días o semanas seguidas entrenando. En Nefralis celebra la continuidad sin castigar el descanso.'],
 ['Gymbro','En la app, la persona con la que entrenas y que puede verte entrenar en directo.']
];
function pintarGlosario(){const q=norm($('#buscaGlos').value).trim();const l=GLOSARIO.filter(([t,d])=>!q||norm(t).includes(q)||norm(d).includes(q));
  $('#glosario').innerHTML=l.map(([t,d])=>`<div class="termino"><dt>${t}</dt><dd>${d}</dd></div>`).join('')||'<p class="tenue">Ningún término coincide.</p>'}
$('#buscaGlos').oninput=pintarGlosario;pintarGlosario();
