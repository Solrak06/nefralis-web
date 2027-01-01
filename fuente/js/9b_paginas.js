/* ═════════════ Versiones, privacidad y menú «Más» ═════════════ */
/* Historial de la web: se añade una entrada arriba con cada mejora publicada.
   Cada punto empieza por N: (nuevo), M: (mejora) o A: (arreglo). */
const VERSIONES_WEB=[
 {v:'12.3',f:'1 de enero de 2027',t:'La luz recorre la pared',p:['Las páginas de alimentos, ejercicios y deportes llevan su índice al bajar: saltas a cualquier apartado sin buscarlo.','M:La pared de piedra se ve de verdad, y la luz la recorre mientras bajas.','M:Calculadoras y formularios van en su losa, y el pie está ordenado por temas.','A:En la portada, algunas figuras dejaban ver el recuadro negro de su foto.']},
 {v:'12.2',f:'27 de diciembre de 2026',t:'Menos texto',p:['M:Al entrenar, la nota de cada ejercicio sale solo si la pides, y en el móvil hay un único botón para terminar.','M:Las ayudas de rutinas, calorías, objetivos y cuenta dicen lo mismo en menos palabras.','La marca tiene su propia escena: del bloque de piedra al busto terminado.','M:En el móvil, la primera serie y el resultado de las calculadoras se ven sin bajar.','M:Al buscar ejercicios en casa, primero salen los básicos.','A:En tu cuenta, algunos ejercicios salían con el músculo cambiado.']},
 {v:'12.1',f:'25 de diciembre de 2026',t:'Cada sección, su escena',p:['Cada sección tiene ya su propia escena: un taller en Entrenadores, un gimnasio griego en Gimnasios, la sala de las rutinas y un muro de días en Historial.','M:En Calorías, al pedir una comida salen solo sus datos, sin las de todo el día.','Los planes de Nefralis Pro, Entrenador y Gimnasio, que llegan con la próxima versión de la app.','M:La web pesa menos y carga antes.','M:Tu cuenta, entera en los seis idiomas.','A:En tu cuenta no se veía la fecha de las sesiones ni de los eventos.']},
 {v:'12.0',f:'24 de diciembre de 2026',t:'Todo en la misma piedra',p:['Todas las pantallas comparten ya la misma pared de piedra, y las estatuas salen de ella sin recuadro.','M:Moverse es más fácil: opciones en relieve, y al bajar la barra de arriba cambia a los apartados de esa pantalla.','Cada rutina se presenta con su estatua: se encienden los músculos de cada día y de cada ejercicio.','Vídeo de presentación nuevo, y se puede ver por partes.','Los doce deportes, tallados de nuevo: se distingue cada músculo, y cada figura da su sombra en la pared.','Las medallas de la app son monedas de bronce, plata y oro, con su símbolo acuñado.','M:La miniatura de cada ejercicio es la estatua con ese músculo encendido.']},
 {v:'11.0',f:'23 de diciembre de 2026',t:'Busca y baja al detalle',p:['Calorías, Ejercicios y Rutinas abren con una sola pregunta. Pulsa Intro y la página baja sola a lo que has buscado.','Cada comida, ejercicio y rutina enseña mucho más: su figura, los músculos, cómo progresar y con qué cambiarlo.','Nefralis for Athletes: pasas de un deporte a otro con las flechas y una barra te lleva a cada apartado.','En el móvil, los días, las alternativas y las plantillas se pasan con el dedo.']},
 {v:'10.2',f:'23 de diciembre de 2026',t:'También lo que comes fuera',p:['Calorías busca ya 1.264 productos de 17 cadenas, como McDonald’s, Burger King o KFC, y más de 77.000 de supermercado.','Cada cadena tiene su página, con calorías y macros por unidad.','La tabla de alimentos se ordena por proteína, por calorías o por la proteína que da cada caloría.','M:Calorías, Ejercicios y Rutinas empiezan con un buscador y nada más. Todo lo demás está al bajar.','M:Entrenadores y Gimnasios están en el menú.','A:El idioma no cambiaba en algunas pantallas.']},
 {v:'10.1',f:'22 de diciembre de 2026',t:'Escribe y te sale',p:['Calorías: escribe lo que has comido como lo dirías («200 g de pollo, 2 huevos y un plátano») y sale sumado.','Rutinas: di qué buscas («3 días en casa», «empezar a correr», «mi primera dominada») y te la da hecha.','También por zonas («brazos en casa con mancuernas») y con cuidado de lo que te duele: dilo o elígelo en la frase, y lo que molesta no sale.','Envía una rutina por WhatsApp, con un enlace, como imagen o en papel, con huecos para apuntar cuatro semanas.','Ejercicios: un solo buscador que entiende músculo, material y lugar («espalda con gomas»).','Escribe tu marca («press banca 100 x 5») y sale tu nivel. Y si preguntas «cuántas calorías necesito, peso 80 kg y mido 1,75», la calculadora se abre con tus datos.','Los 489 ejercicios de la app explican ya cómo se hacen: preparación, ejecución y errores, cada uno con su material.','2.118 alimentos y platos, casi cuatro veces los que había: cachopo, pad thai, tortilla con cebolla, curry de tofu, café con leche… Los platos caseros enseñan la receta con la que están calculados.','Casi 500 ejercicios más: gomas, TRX, fitball, kettlebell, balón medicinal, saco, pilates, en casa sin material, cardio y estiramientos, todos con cómo se hacen.','Los grupos de alimentos, el material y los tipos de rutina se eligen en losas de mármol, en lugar de en desplegables.','415 rutinas listas (antes 39), cada una con su página, día a día.','Si haces un deporte, pídele su fuerza («fuerza para correr, 2 días en casa»): se ajusta a tu material y a lo que te molesta.','M:Las gráficas se dibujan y las cifras corren hasta su valor.','M:La calculadora diaria empieza vacía: no enseña calorías hasta que pones tus datos.','M:Desde la página de un alimento puedes añadirlo a tu comida.','M:Las rutinas por tiempos dicen cuánto se trabaja y cuánto se descansa.','M:En el editor, quitar un día está junto a su nombre.','A:Las patatas fritas marcaban 158 kcal por 100 g, que es el dato de las de horno. Fritas en aceite son 312.']},
 {v:'10.0',f:'22 de diciembre de 2026',t:'Luz rasante',p:['La web entera, rediseñada: figuras talladas en piedra, una luz que las recorre y los colores de la app.','Cada sección tiene su propia pieza de mármol y la herramienta trabaja sobre ella.','En Ejercicios, la luz cae en el músculo que eliges. En «Tu fuerza», cuanto más fuerte eres, más se enciende.','M:Cada alimento enseña su reparto de proteína, hidratos y grasa en una barra.','M:Una pantalla por herramienta. Pestañas e índices en lugar de secciones plegadas.','Nefralis for Trainers y Nefralis for Gyms tienen su página, presentadas como lo que son: propuestas.','M:Las páginas de alimentos, ejercicios y rutinas comparten diseño con el resto y son mucho más cortas en el móvil.']},
 {v:'9.3',f:'21 de diciembre de 2026',t:'Seis idiomas y Nefralis for Athletes',p:['La web habla los mismos idiomas que la app: español, inglés, portugués, francés, italiano y alemán. Se elige con el globo de la cabecera.','Nefralis for Athletes: elige tu deporte, tu temporada, tus días y tu nivel, y te da el trabajo de gimnasio que le falta, con prevención de lesiones.','Doce deportes, del boxeo al voleibol, cada uno con su página y su plan para pasar a la app.']},
 {v:'9.2',f:'20 de diciembre de 2026',t:'Con el lenguaje del tráiler',p:['La portada dice en una frase lo que ofrece la web, con el buscador de alimentos y ejercicios en el primer pantallazo.','Titulares como los del tráiler: dos líneas, la segunda en cian, o en oro para récords y escalones.','Los 12 escalones, de Iniciado a Titán, ahora también en la portada.','La app se cuenta por capítulos, del 01 · Sesión al 08 · Músculos, cada uno con su captura y un dato real.','Las páginas de alimentos y ejercicios tienen la misma cabecera que la web y ya no esconden secciones plegadas.']},
 {v:'9.1',f:'20 de diciembre de 2026',t:'Fichas e ítems como en la app',p:['Los ejercicios, las tarjetas de la portada y las opciones del generador son ahora filas como las de la app: icono en su casilla, nombre, dato y flecha.','La ficha de cada ejercicio se rehace: panel con el mapa muscular, la técnica en tarjetas y los 12 escalones de la app, de Iniciado a Titán, con su figura.','La web usa Roboto, la misma letra que la app.']},
 {v:'9.0',f:'20 de diciembre de 2026',t:'Como dentro de la app',p:['Menos ruido: fuera las secciones de métricas y mitos de Aprende, el programa de escritorio y el tráiler repetido de La app.','La web adopta la estética de la app: la estatua en gris de fondo, tarjetas grafito, títulos en letra recta y espaciada, y el cian de Nefralis.','Las siluetas de la app (el ánfora, el laurel, el reloj de sol, el búho…) marcan cada tarjeta principal, igual que en la app.','La portada enseña la pantalla de Inicio de la app, y las páginas de alimentos y ejercicios llevan el mismo estilo.']},
 {v:'8.9',f:'20 de diciembre de 2026',t:'La app, de verdad',p:['La sección La app enseña capturas reales de Nefralis dentro de un móvil, en vez de una recreación.','M:Las funciones van en un índice numerado: eliges una y el móvil cambia de pantalla; en el teléfono también puedes deslizar.']},
 {v:'8.8',f:'20 de diciembre de 2026',t:'Más limpio en el móvil',p:['En Ejercicios, el buscador y la lista van primero; tu nivel y tu perfil, debajo.','M:En esta página, la etiqueta solo aparece en las mejoras y los arreglos: lo nuevo ya no lleva una pastilla en cada línea.']},
 {v:'8.7',f:'20 de diciembre de 2026',t:'Menos trabajo al abrir',p:['Fuera dos barras de progreso ocultas y las cifras que «contaban» al aparecer: el móvil hace menos cálculos al abrir la web.','Las cifras de calorías y macros se formatean con un único formateador: las páginas de alimentos y ejercicios cargan antes.']},
 {v:'8.6',f:'20 de diciembre de 2026',t:'La portada, al instante',p:['La portada (o la sección del enlace) se ve sin esperar a que cargue el código, y sin fundido la primera vez.']},
 {v:'8.5',f:'20 de diciembre de 2026',t:'Abre antes',p:['El código y los datos de la web van en un archivo aparte que el navegador guarda: la página pesa un 70 % menos al abrirla.','La portada cuenta los mismos ejercicios que ves al entrar en Ejercicios (532, con los de boxeo).']},
 {v:'8.4',f:'20 de diciembre de 2026',t:'Segunda revisión a fondo',p:['Seguridad: la política de contenido ya no permite código en línea y las cifras de las publicaciones de amigos se tratan siempre como números.','Privacidad: base legal, servidores, conservación y cómo reclamar ante la AEPD; el apartado de la web describe la versión publicada.','En el móvil el asistente está en «Más»: la burbuja ya no tapa botones.','Aprende en una sola columna, Versiones sin cifras de relleno y sin antetítulos en Entrenadores, Gimnasios y Marca.','Arranque más ligero: los fondos, las figuras de los escalones y otras vistas ocultas se cargan al abrirlas.']},
 {v:'8.3',f:'20 de diciembre de 2026',t:'Más rápida y más limpia',p:['Fuera las partículas y los rayos animados: la portada se queda con el vídeo.','Letras servidas desde la propia web (antes, desde Google) y política de seguridad de contenido.','Titular sin degradados, sin antetítulo y las herramientas como un índice limpio.','Fondo sin imagen por defecto en las herramientas; la foto se puede elegir en Apariencia.']},
 {v:'8.2',f:'19 de diciembre de 2026',t:'Más datos, mejor orden',p:['562 alimentos (antes 311) y 489 ejercicios con su nivel de fuerza (antes 216).','Tráiler de la app en la portada y en «La app», en lugar del carrusel de pantallas.','Barra: «La app» junto al logo; Entrenadores y Gimnasios a la derecha. «Más» es un menú agrupado.','Rutinas: pestañas con icono y dos grupos (planificar y entrenar). Ejercicios usa todo el ancho.']},
 {v:'8.1',f:'19 de diciembre de 2026',t:'Menos todavía',p:[
  'M:Portada en una pantalla: el lema y las tres herramientas. Las capturas pasan a «La app» y los escalones a «La marca».',
  'M:Barra con solo Calorías, Ejercicios y Rutinas; Entrenadores y Gimnasios van a «Más». El pie, en una línea.',
  'M:Páginas de alimentos, ejercicios y rutinas: se ve la herramienta y lo demás se despliega al tocar su título.',
  'M:Ejercicios: filtros de músculo sin iconos y el nivel de fuerza plegado. Rutinas: vista previa sin muñecos.']},
 {v:'8.0',f:'19 de diciembre de 2026',t:'Calma',p:[
  'M:Toda la web más pequeña y con menos adornos: sin brillos, sin partículas, sin textos de relleno.',
  'M:Calorías: un solo buscador y una tabla con kcal, proteína, hidratos y grasa; tu plato y tu objetivo al lado.',
  'M:Ejercicios: buscador arriba, músculos en una fila y tu nivel de fuerza al lado. La ficha, más corta.',
  'M:Rutinas: el asistente y el editor caben en una pantalla; el mapa de la semana se pliega.',
  'M:Portada: las tres herramientas a la vista. La historia de la marca pasa a «Más → La marca».',
  'M:Intro: mármol con vetas y sombra propia en el busto, y una nave con muros, puerta y cornisa con greca.']},
 {v:'6.8',f:'15 de diciembre de 2026',t:'Nadie nace esculpido',p:[
  'N:Al entrar, una brasa parte un bloque de mármol a golpes, aparece el busto y la oscuridad se rompe para dejar ver la portada.',
  'N:Se ve una vez por visita y se salta con un clic, una tecla o la rueda.',
  'M:Con «menos movimiento», ahorro de datos o entrando por un enlace directo, la web se abre sin ella.']},
 {v:'6.7',f:'15 de diciembre de 2026',t:'Barra de arriba más clara',p:[
  'M:Logo del busto de perfil, el de la app.',
  'M:Entrenadores y Gimnasios pasan a la barra de arriba, con «La app» a la vista.',
  'M:El menú «Más» es una lista corta: solo lo que no está ya en la barra.']},
 {v:'6.6',f:'15 de diciembre de 2026',t:'Una portada más limpia',p:[
  'M:La portada ya no lleva el buscador de alimentos y ejercicios: se entra directo a Calorías, Ejercicios o Rutinas. El buscador general (lupa o Ctrl+K) sigue igual.',
  'M:Fuera el botón flotante de volver arriba.']},
 {v:'6.5',f:'15 de diciembre de 2026',t:'Las tres herramientas, más claras cuando algo no encaja',p:[
  'N:Generador de rutinas: si lo que pides no cabe en tu tiempo, te lo dice («No cabe todo en 45 minutos») y eliges qué reducir: menos ejercicios, menos series o descansos más cortos. Al crearla, la rutina recuerda qué se recortó.',
  'N:Biblioteca de ejercicios: busca por palabras sueltas, como «espalda mancuernas casa». «Espalda» abarca dorsales, trapecio y lumbar, y «casa» deja lo que se hace sin gimnasio.',
  'N:Si ningún ejercicio cumple todos los filtros, te dice cuál lo limita y cuántos aparecerían al quitarlo, con un botón para quitarlo.',
  'N:Importar texto entiende las repeticiones y el descanso («Sentadilla 3 x 8–10, 90 s», «1:30», «2 min»), «por lado», «AMRAP», el peso («@ 100 kg») y las columnas pegadas de una hoja de cálculo. La vista previa marca en gris lo que no venía en el texto.',
  'N:Compartir por enlace: cada rutina tiene «Enlace». Quien lo abre ve una ficha con autor, fecha, material y días, y decide si la copia. Si ya copió una versión anterior, ve qué ha cambiado. El enlace solo lleva la rutina: nada de tu historial ni de tu cuenta.',
  'M:Para entrenadores: si tu alumno te avisa desde la app de una pausa planificada, no te sale como «sin registrar nada» mientras dura; lo ves en «En pausa planificada» y, al terminar, los días cuentan desde el final de la pausa.',
  'N:Plantillas: si usas una plantilla y después cambia, Mis rutinas te lo dice y te enseña qué ha cambiado en ella. Decides tú: una copia nueva con la versión actual o seguir con la tuya, que nunca se toca.',
  'N:Nuevas páginas para entrenadores personales y gimnasios: qué puedes hacer ya y qué estamos probando o diseñando, función por función.',
  'N:Para entrenadores: desde la ficha del alumno puedes pedirle una revisión de la semana, con tres preguntas que puedes cambiar y una escala opcional.',
  'M:«Proponerle una rutina»: si ya le mandaste una con ese nombre, ves en qué quedó y qué cambia frente a esa versión antes de enviarla.',
  'M:Entrenadores y gimnasios: cada función dice en qué punto está (ya en la web, la estamos probando o en diseño), en lugar de ponerlo todo como «en diseño».',
  'N:Para entrenadores: en la ficha de cada alumno, «Proponerle una rutina» le manda uno de tus días guardados. Le llega a la app como propuesta y aquí ves si la añadió, te pidió cambios o no le encaja.',
  'M:Si un alumno deja de compartir sus entrenamientos desde la app, la web deja de enseñarle sus sesiones a su entrenador (antes solo lo respetaba la app). Si no se puede comprobar, tampoco se enseñan.',
  'N:Para entrenadores: la ficha del alumno enseña las revisiones que le mandaste desde la app, con sus respuestas, el resumen de su semana que él ha podido corregir y si la omitió (omitir no se penaliza).',
  'N:Cada plantilla dice quién la ha hecho, qué material nombran sus ejercicios (sin adivinar el resto), que sus indicaciones están pendientes de revisión profesional y que «Usar este plan» crea tu copia sin tocar la plantilla ni publicar tu historial.',
  'M:«Abrir en el generador», en las páginas de cada rutina, abre esa plantilla y no la sección de rutinas en general.',
  'N:Para entrenadores: la ficha de cada alumno empieza con «Últimos 7 días»: sesiones y series registradas, la semana anterior, ejercicios que cambió y máquinas ocupadas, cada dato con sus fechas (al tocarlas se abre esa sesión). Solo hechos: si no hay registros, dice eso y no que no haya entrenado. Si un cambio se repite, copia la pregunta para hacérsela.',
  'N:Fichas de ejercicio: «Alternativas» separa el mismo movimiento con otro material, las variantes con el mismo material y, para el mismo músculo, otros movimientos, avisando de que cambian el patrón y su peso no se compara. Las páginas de cada ejercicio enseñan también las rutinas que lo usan y responden «¿Qué puedo hacer en lugar de…?».',
  'M:Las páginas de rutinas enlazan ahora casi todos sus ejercicios a su ficha: «Press banca» o «Sentadilla» no se reconocían porque el catálogo los llama «Press banca con barra» y «Sentadilla con barra».',
  'N:Para entrenadores: «Invita a tus alumnos» enseña tu código y copia una invitación lista para enviar. Tu alumno lo escribe en la app (Social → «¿Tienes entrenador?»), ve qué vas a ver de él y te manda la solicitud, aunque no seáis amigos. Llega con la próxima versión de la app.',
  'N:Para entrenadores: «Cambios que se repiten» avisa cuando un alumno cambia el mismo ejercicio, o lo encuentra ocupado, en dos o más de sus últimas sesiones, y en la ficha de cada sesión se ve qué cambió ese día. «Escribirle la pregunta» deja escrita una pregunta para que la revises antes de guardarla. Hace falta la próxima versión de la app en el móvil del alumno.',
  'M:Importar texto: «Zancadas 3x12 por lado» o «Plancha 3x45 s» ya no crean un ejercicio propio con «por lado» o «s» en el nombre, y la fila de cabecera de una hoja no se toma como ejercicio.',
  'M:En el móvil, el gesto o el botón de atrás cierra la ficha o el diálogo abierto y te deja donde estabas, con tu búsqueda. Antes te sacaba de la sección y dejaba el diálogo abierto encima.',
  'M:Editor de rutinas: si eliges para un día un día de la semana que ya tenía otro, se intercambian (antes el otro se quedaba sin día). Los días se pueden subir y bajar, y al editar una rutina guardada puedes descartar todos los cambios de golpe.',
  'N:Entrenadores: debajo de «Necesitan un vistazo», las respuestas de tus alumnos a tus indicaciones de las tres últimas semanas, la más reciente primero, con la indicación a la que responden. «Marcar como leída» se guarda solo en este navegador.',
  'M:Calculadora de calorías: admite coma decimal en el peso (72,5) y, fuera de lo que cubre la fórmula (de 14 a 90 años, de 30 a 250 kg), lo explica en lugar de dar una cifra inventada.',
  'M:Fuera del gimnasio, el generador avisa de los ejercicios que piden algo más que mancuernas y banco, como una barra de dominadas.',
  'M:Mis máquinas pasa a «Lo estamos probando»: el historial por máquina ya funciona en la versión de la app que estamos probando.']},
 {v:'6.4',f:'14 de diciembre de 2026',t:'La revisión del entrenador, también aquí',p:[
  'N:Si eres entrenador, tu cuenta y la página de entrenadores te dicen qué alumnos necesitan un vistazo, con las mismas tres razones y las mismas frases que la app.',
  'N:Puedes aplazar una revisión con su motivo (pausa planificada, entrena menos días a propósito o ya lo has hablado). Si al terminar el motivo sigue, el aviso vuelve y te dice por qué.',
  'N:En los comentarios de cada sesión ves cuándo lo vio tu alumno al empezar a entrenar.',
  'M:La cuenta de ejemplo enseña también la parte del entrenador.',
  'M:Los avisos ya no dicen «no ha entrenado»: dicen «no ha registrado ninguna sesión», que es lo que se ve.']},
 {v:'6.3',f:'14 de diciembre de 2026',t:'Entrenadores, gimnasios y planes',p:[
  'N:Precios: lo que la app hace hoy, Nefralis Pro con un precio previsto de 4,99 € al mes y los planes para entrenadores y gimnasios, en diseño.',
  'N:Gimnasios y comunidad: tus máquinas con sus ajustes y su propio historial, el piloto de sala con códigos QR y la comunidad por etapas, de dos gymbros a retos entre gimnasios.',
  'N:Entrenadores: lo que ya hace el modo entrenador y lo que viene, con una maqueta de la revisión en el ordenador que usa los mismos avisos que la app.',
  'M:La portada presenta las tres partes de Nefralis: para ti, para tu entrenador y para tu gimnasio.',
  'M:El asistente responde sobre precios y gimnasios, y entiende «¿cómo se hace la sentadilla?» como la sentadilla con barra.'
 ]},
 {v:'6.2',f:'14 de diciembre de 2026',t:'Calorías, ejercicios y rutinas más útiles',p:[
  'N:Calorías: explora los 562 alimentos, ordénalos por proteína, calorías o proteína por caloría y añádelos al plato con un toque.',
  'N:Tu plato enseña sus macros en un anillo, cuántas calorías te quedan del día y cuánta proteína llevas.',
  'N:Tus calorías diarias, repartidas en 3, 4 o 5 comidas, con la proteína de cada una.',
  'N:Ejercicios: guarda tus marcas en tu perfil de fuerza y mira tu escalón en cada ejercicio y tu escalón medio.',
  'N:Rutinas: si aún no tienes ninguna, tres planes para empezar en un toque.',
  'M:La calculadora de nivel dibuja la escalera de los 12 escalones y marca dónde estás.',
  'M:En el plato, cada alimento se ajusta con − y + (por unidades cuando las tiene) y lo repetido se suma a su línea.',
  'M:En el ordenador, los accesos de redes y el asistente van en columna y ya no tapan los botones de la derecha.',
  'A:«Especialización de brazos» cargaba otro plan.',
  'A:En el móvil, la pantalla de Calorías se ensanchaba de lado y los filtros del catálogo se salían.']},
 {v:'6.1',f:'14 de diciembre de 2026',t:'Fichas que se entienden de un vistazo y un acceso más cuidado',p:[
  'N:Portada: busca un alimento o un ejercicio desde el primer momento y abre su ficha.',
  'N:Cada alimento enseña su reparto de macros en un anillo, cuánto cubre de lo que se recomienda al día en fibra, minerales y vitamina C, y cuánto ejercicio hace falta para gastar una ración.',
  'N:Cada ejercicio dibuja la escalera de los 12 escalones con tus kilos en cada peldaño; al escribir tu marca se ilumina el tuyo.',
  'N:Mi cuenta: tus escalones. Cada marca dice en qué escalón está y cuántos kilos faltan para el siguiente, en Resumen, en Marcas y en la ficha de cada marca.',
  'M:Entrar: recuperar la contraseña tiene su propio paso, puedes elegir si la sesión se queda abierta en ese navegador, avisa de Bloq Mayús y los errores dicen qué ha pasado.',
  'M:Si en esta web aún no se puede entrar con Google, se dice antes de pulsar el botón y se ofrece crear una contraseña para la misma cuenta.',
  'M:El buscador (Ctrl+K) también encuentra alimentos.',
  'A:Los títulos de las fichas ya no dan un salto al cargar la tipografía.',
  'A:El busto del cierre de la portada salía achatado.']},
 {v:'6.0',f:'14 de diciembre de 2026',t:'Tres grandes pantallas: calorías, ejercicios y rutinas',p:[
  'N:Calorías: busca un alimento, suma tu plato y compáralo con tus calorías y macros diarios. 562 alimentos y platos españoles (datos del USDA, los mismos de la app). Sin cuenta.',
  'N:Ejercicios: escribe tu marca y mira en qué escalón estás, de Iniciado a Titán, y a cuánta gente que entrena superas.',
  'N:Cada alimento, cada ejercicio y cada plantilla de rutina tiene ahora su propia página (más de 570 en total), con su calculadora, sus tablas y sus preguntas frecuentes.',
  'N:Cada alimento trae también fibra, azúcares, sal y minerales. Clasificaciones: más proteína, más proteína por caloría, bajos en calorías, más fibra, ricos en hierro, calcio, potasio y magnesio.',
  'N:Páginas por músculo (ejercicios de pecho, de espalda…) con el peso que marca un nivel medio y uno alto, y calculadoras de 1RM y de calorías diarias.',
  'N:Entrenadores: desde la ficha de un alumno puedes proponerle un plan de nutrición (calorías, macros, agua y nota) y comentar sus últimas sesiones. Le llega a la app y él decide.',
  'M:La barra superior se centra en las tres pantallas; el resto queda en segundo plano.',
  'N:Aprende también tiene páginas propias: los 10 principios, 6 guías paso a paso, el glosario y los mitos.',
  'M:Al deslizar en cualquier pantalla aparece abajo una barra para ver la app.']},
 {v:'5.3',f:'14 de diciembre de 2026',t:'Movimiento con oficio',p:[
  'A:Mi cuenta: si «Continuar con Google» todavía no está disponible en la web, el aviso ya no manda a usar una contraseña que las cuentas creadas con Google no tienen.',
  'A:Una curva de animación que nunca llegó a definirse dejaba sin efecto 24 animaciones de las últimas versiones (diálogos, puertas del Inicio, pestañas de la cuenta). Ya funcionan.',
  'M:Diálogos: entran en 350 ms y ahora también salen animados, más rápido de lo que entran. En el móvil son una hoja que sube desde abajo y se cierra arrastrando la cabecera.',
  'M:La vista previa de redes y el asistente nacen del botón que los abre y se recogen hacia él.',
  'M:Pestañas de Mi cuenta: el indicador azul viaja de una pestaña a otra, y las cifras de la cabecera cuentan la primera vez que entras.',
  'M:Tarjetas: sombras en capas, un filo dorado que sigue al cursor por el borde y respuesta al pulsar en todo lo que se puede tocar.',
  'M:Las listas entran más rápido y con retardos desiguales; lo que cambia mientras escribes ya no se anima.',
  'M:Ficha de ejercicio con la técnica en tres tarjetas (preparación, ejecución y errores), panel de apariencia que entra como un cajón y buscador que se abre al instante.',
  'M:En pantallas táctiles los efectos de pasar el ratón ya no se quedan pegados tras tocar. Con «reducir movimiento» se mantiene el fundido y desaparece el desplazamiento.']},
 {v:'5.2',f:'14 de diciembre de 2026',t:'Tu vida social de Nefralis, en la web',p:[
  'N:Amigos en directo: al entrar ves quién está entrenando ahora mismo y con qué rutina, tu gymbro destacado y las solicitudes de amistad pendientes.',
  'N:Muro: tus publicaciones y las últimas de tus amigos (sesiones, series, resúmenes del mes, encuestas y fotos), en orden.',
  'N:Ranking entre amigos por ejercicio, rutinas que te han enviado (con «Copiar como rutina») y próximos eventos.',
  'N:Pestaña Perfil: datos de tu cuenta, código de amigo, cambio de contraseña por correo y descarga de todo en JSON.',
  'M:Diálogos nuevos: entran con suavidad, fondo desenfocado, filo dorado y, en el móvil, suben como una hoja desde abajo.',
  'M:Más pulido: brillo al pasar por los botones principales, pulsación con respuesta, entrada de cada sección y de cada pestaña, y foco de teclado dorado.']},
 {v:'5.1',f:'14 de diciembre de 2026',t:'Estatuas de mármol, entrenadores y una cuenta con pestañas',p:[
  'N:Entrenadores: sección nueva para entrenadores personales, con lo que permite el Modo Entrenador de la app y, con tu cuenta, tus alumnos y sus sesiones en pantalla grande.',
  'N:Mi cuenta, rehecha: cabecera de atleta y seis pestañas (Resumen, Sesiones, Marcas, Músculos, Amigos y Entrenador). Al entrar se desbloquean el podio de tus marcas, el buscador de sesiones, la descarga en CSV, «Copiar como rutina», el mapa de tus músculos por periodo, el frente a frente con tus amigos y el plan de tu entrenador.',
  'N:Barra de accesos fija abajo a la derecha: YouTube, TikTok y la app abren una vista previa dentro de la web antes de salir, y al lado queda el asistente.',
  'M:El mapa muscular es ahora una estatua de mármol con laurel y pedestal: los músculos trabajados se iluminan sobre la piedra.',
  'M:Inicio rediseñado: cifras en la portada, siete puertas con imagen para entrar a cada parte de la web, manifiesto a pantalla completa y un cierre nuevo. Menos bloques repetidos.',
  'M:«Mi cuenta» sale de la barra superior (ya tiene su botón a la derecha) y entra «Entrenadores».',
  'M:Se retira el botón de pausa de la portada.']},
 {v:'5.0',f:'13 de diciembre de 2026',t:'Tu cuenta de la app, un asistente y una portada de cine',p:[
  'N:Mi cuenta: entra con la misma cuenta de la app (correo y contraseña, o Google) y mira tus sesiones serie a serie, el volumen por semana, tus mejores marcas con su progresión, la constancia de seis meses y los músculos trabajados. La web solo lee: no cambia nada de tu cuenta.',
  'N:Asistente: un botón siempre a mano al que preguntar por la técnica de un ejercicio, un término, una rutina, una cuenta rápida («1RM 100x5») o cualquier cosa de la app. Contesta al momento con lo que sabe esta web, sin enviar nada a ningún servidor, y si has entrado responde con tus datos.',
  'N:Portada con el vídeo de presentación de Nefralis de fondo, la marca en grande y acceso directo a tu cuenta y a las redes.',
  'N:Barra superior nueva: flota sobre la página, se vuelve de cristal al bajar, marca cuánto llevas leído y muestra tu cuenta.',
  'N:La app, por dentro: carrusel con las ocho pantallas reales de la app; toca una para verla en grande.',
  'N:De Iniciado a Titán: los doce escalones de la app con sus figuras.',
  'N:Redes: YouTube y TikTok con los últimos vídeos, en la portada y en el pie.',
  'M:Polvo dorado en movimiento por toda la web, que reacciona al cursor y al desplazamiento (se apaga con «Sin animaciones»).',
  'M:La web ya es una página completa y se publica en su propia dirección, además de dentro de Claude.',
  'M:Descargar una rutina como archivo funciona directamente desde el navegador.']},
 {v:'4.0',f:'20 de octubre de 2026',t:'Copiar y pegar rutinas, y una web con más vida',p:[
  'N:Pestaña Pegar en Rutinas: pega notas del móvil, códigos de la app o de esta web y mira la rutina montarse en vivo, con cada ejercicio buscado en el catálogo.',
  'N:Portapapeles de Nefralis: copia un ejercicio, un día o una rutina entera y pégalos en cualquier día («Pegar aquí»), como día nuevo o en Mis rutinas.',
  'N:Al copiar se lleva también un código NEFRALIS_WEB_V1 que se pega en otro navegador o se manda por mensaje.',
  'N:Ctrl+V en cualquier sitio de Rutinas lleva lo pegado a la pestaña Pegar.',
  'N:Bloques rápidos para pegar: calentamiento de hombro, core en 10 minutos, remate de brazos, pierna exprés, espalda y agarre.',
  'N:Inicio: cinta con el lema y una demo que escribe una nota y la convierte en rutina.',
  'M:Las figuras estoicas de la app en Inicio, en la pestaña Pegar y en los bloques.',
  'M:Aurora del color de acento, luz que sigue al cursor, tarjetas que se encienden, títulos que entran palabra a palabra, confeti al guardar y botón de volver arriba con el progreso.',
  'M:Indicador que se desliza bajo las pestañas de Rutinas y transiciones más suaves entre secciones.']},
 {v:'3.8',f:'16 de octubre de 2026',t:'Test de Aprende y RIR por serie',p:[
  'N:Test de diez preguntas en Aprende, con la explicación de cada respuesta y tu mejor marca guardada.',
  'N:RIR por serie en la sesión (opcional): apunta cuántas te quedaban en cada serie.',
  'M:La sugerencia de peso usa ese RIR: si llegaste arriba del rango dejando 3 o más en reserva, propone un salto mayor.',
  'A:En Aprende, al abrir un principio, el de al lado se estiraba y dejaba un hueco vacío.']},
 {v:'3.7',f:'16 de octubre de 2026',t:'Modo foco, discos en la sesión y mapa en cada ficha',p:[
  'N:Modo foco en la sesión: un ejercicio cada vez, deslizando o con las flechas, como en la app. Al completar las series pasa solo al siguiente. Activado de serie en el móvil.',
  'N:Discos por lado bajo el peso de cada serie en los ejercicios con barra.',
  'N:Mapa muscular en la ficha de cada ejercicio: principal resaltado y los que ayudan, más suaves.',
  'N:Una frase de tu mentor al terminar cada sesión.',
  'M:En el móvil, el descanso va en la barra inferior de la sesión y la cabecera se oculta para dejar sitio al ejercicio.']},
 {v:'3.6',f:'16 de octubre de 2026',t:'Indicaciones en la rutina y biblioteca por movimientos',p:[
  'N:Indicación por ejercicio en el editor (agarre, tempo, pausa…), que aparece durante la sesión y en el texto exportado.',
  'N:Nota por día en el editor, visible al empezar la sesión de ese día.',
  'N:Biblioteca: filtro «Puedo hacerlo con» (mancuernas y banco o solo peso corporal) y opción de agrupar por patrón de movimiento.',
  'M:«Tu año» con plurales correctos y saltos de récord a tamaño de lectura.']},
 {v:'3.5',f:'16 de octubre de 2026',t:'Tu año, lectura cómoda y atajos',p:[
  'N:Historial → Tu año: días entrenados, toneladas con su equivalencia, horas, mejor racha, tu ejercicio, músculo, mes y franja horaria, y tus mayores saltos de récord. Con imagen para compartir.',
  'N:Apariencia: tamaño del texto (pequeño, normal, grande, muy grande) y «Reducir movimiento», como en los ajustes de la app.',
  'N:Atajos de teclado: pulsa ? para verlos; Alt + 1…6 salta entre secciones.',
  'N:La pantalla se mantiene encendida durante la sesión si el navegador lo permite.',
  'N:«Ver técnica en vídeo» en cada ficha de ejercicio.']},
 {v:'3.4',f:'16 de octubre de 2026',t:'Comparar ejercicios y sesión más cómoda',p:[
  'N:Comparar dos ejercicios lado a lado: músculos que trabajan, material, tipo, umbrales de nivel con tu peso y tu mejor marca. Desde la ficha o desde la lista de similares.',
  'N:Barra fija durante la sesión con el progreso de series y el botón Terminar siempre a mano.',
  'A:La vitrina de insignias no se recalculaba al entrar en «La app».']},
 {v:'3.3',f:'16 de octubre de 2026',t:'Insignias reales, objetivos y constancia por semanas',p:[
  'N:Insignias calculadas con tus sesiones (Primer paso, Semana de hierro, Madrugador, Búho, Cazador de récords, Trimestre de acero, Atlas y Espartano), con el progreso de cada una.',
  'N:Objetivos de fuerza: fíjalos desde la ficha de un ejercicio y mira cuánto te falta y, con tu ritmo de las últimas ocho semanas, una estimación del plazo.',
  'N:Constancia por semanas seguidas en «Tu semana»: descansar unos días no la rompe.',
  'M:Los objetivos aparecen en Inicio y en Historial → Récords.',
  'A:El diálogo de calentamiento seguía calculando al abrir otro diálogo y daba un error al escribir.']},
 {v:'3.2',f:'16 de octubre de 2026',t:'Sesión libre y guías paso a paso',p:[
  'N:Sesión libre: entrena sin rutina y añade ejercicios sobre la marcha.',
  'N:Añadir ejercicios a mitad de cualquier sesión.',
  'N:Repetir tu última sesión con un toque.',
  'N:Aprende: seis guías paso a paso (primer día, calentamiento general, elegir el primer peso, volver tras un parón, entrenar con poco tiempo y cuándo descargar).',
  'M:Mis rutinas: mapa muscular, sesiones hechas, última vez y semana del bloque en cada tarjeta.',
  'A:Primeros pasos no se actualizaba al volver a Inicio; el mes del calendario salía con «De» en mayúscula.']},
 {v:'3.1',f:'16 de octubre de 2026',t:'Tu progreso, a fondo',p:[
  'N:Historial por pestañas: Resumen, Calendario, Récords, Comparar y Peso corporal.',
  'N:Calendario mensual de sesiones: toca un día para ver lo que hiciste, con los récords marcados.',
  'N:Récords: salón de la fama con tus nueve mejores 1RM estimados, récords por mes y los últimos que has batido.',
  'N:Comparar periodos: semana, 4 semanas, trimestre o año frente al anterior, métrica a métrica y músculo a músculo.',
  'N:Peso corporal: apunta tus pesajes, mira la media de 7 días y tu ritmo semanal. Tu perfil usa el último peso.',
  'N:Copia de seguridad de todos tus datos de la web, restaurar sin duplicar y borrar todo, desde tu perfil.',
  'N:Primeros pasos en Inicio: perfil, rutina, primera sesión y pasar a la app.']},
 {v:'3.0',f:'16 de octubre de 2026',t:'Constructor, planes, taller y versiones, a fondo',p:[
  'N:Asistente con los días exactos de la semana, preferencia entre peso libre y máquinas, y zonas que te molestan (hombro, rodilla, lumbar, codo, muñeca) para evitar los ejercicios que suelen dar guerra.',
  'N:Vista previa en vivo mientras respondes: días, series por semana, minutos y mapa muscular de la rutina que va a salir.',
  'N:Editor con deshacer (también Ctrl+Z), superseries con el eslabón, «Variar ejercicios» por día, días por tiempos y arrastrar y soltar entre días.',
  'N:Planes con filtros por días, duración, origen y búsqueda, nivel orientativo y cifras en cada tarjeta.',
  'M:Ficha de cada plan con semana sugerida, mapa muscular, minutos por día y enlace a la ficha de cada ejercicio.',
  'N:Taller: temporizador de intervalos (EMOM, Tabata, AMRAP y a tu medida), tabla de cargas por RIR y total con puntuación DOTS.',
  'M:Taller: carga para hoy según repeticiones y RIR, usar tus mejores marcas, discos en kg o libras con los que tengas y cierres, calentamiento con discos por lado y reparto de macros por comida.',
  'M:Historial de versiones con etiquetas, filtros, buscador y vista conjunta con las novedades de la app.',
  'M:Transiciones suaves entre secciones y detalles de estética más cercanos a la app.']},
 {v:'2.5',f:'16 de octubre de 2026',t:'Bloques de 5 semanas, calentamiento y tu semana',p:[
  'N:Progresión por bloques: adaptación, carga, carga +, semana fuerte y descarga. El modo Entrenar ajusta series y RIR según la semana.',
  'N:Calentamiento en la sesión: series de aproximación hasta tu peso de trabajo, con los discos de cada lado.',
  'N:Notas por ejercicio en la sesión; la próxima vez aparecen junto a la sugerencia de peso.',
  'N:La ficha de cada ejercicio enseña tu historial: evolución del 1RM estimado y tus últimas series.',
  'N:Inicio: «Tu semana», con lo que toca hoy, días hechos frente a planificados y tu última sesión.']},
 {v:'2.4',f:'16 de octubre de 2026',t:'Mapa muscular, tarjetas para compartir y buscador',p:[
  'N:Mapa muscular de frente y de espalda en la biblioteca, el constructor y el historial.',
  'N:Tarjetas para compartir tu rutina o una sesión en imagen 1080 × 1350, como el resumen de la app.',
  'N:Buscador global con la lupa, Ctrl+K o la tecla /.']},
 {v:'2.3',f:'16 de octubre de 2026',t:'Más ejercicios, más fichas y más planes',p:[
  'N:31 ejercicios extra que no están en la app: core, cuello, agarre, prehab y cardio por tiempos.',
  'N:33 fichas técnicas nuevas con preparación, ejecución y errores frecuentes.',
  'N:Favoritos en la biblioteca y primero al añadir ejercicios.',
  'N:Nueve planes nuevos con ejercicios concretos (PHUL, cuatro básicos, glúteo, brazos, core, acondicionamiento, cuello y agarre, calistenia y 2 × 45 min).']},
 {v:'2.2',f:'16 de octubre de 2026',t:'Guía de paso a la app y métricas explicadas',p:[
  'N:Inicio: cómo pasar tu rutina a la app en tres pasos y planes destacados.',
  'N:Aprende: «Cómo leer tus métricas».',
  'N:Historial: series hechas por músculo en los últimos 7 días.',
  'M:En el móvil, las pestañas de Rutinas caben en una fila que se desliza.',
  'A:El aviso flotante vacío asomaba sobre la barra inferior y algunas etiquetas verdes se deformaban.']},
 {v:'2.1',f:'16 de octubre de 2026',t:'Planes, boxeo y paso directo a la app',p:[
  'N:Pestaña Planes con los de la web y las 16 plantillas de la app.',
  'N:Pasar a Nefralis: código NEFRALIS_RUTINA_V1 por día para Rutinas → Importar / Exportar, y texto simple para Importar rutina.',
  'N:Importar texto: códigos exportados por la app o notas sueltas.',
  'N:Boxeo en la biblioteca y temporizador de asaltos.',
  'N:Ejercicios propios, versiones y política de privacidad.']},
 {v:'2.0',f:'16 de octubre de 2026',t:'La web se convierte en una herramienta',p:[
  'N:Constructor de rutinas con panel de análisis en vivo.',
  'N:Mis rutinas, modo Entrenar con doble progresión, récords y descanso automático.',
  'N:Historial con volumen semanal, constancia y 1RM por ejercicio.',
  'N:Biblioteca con los 489 ejercicios del catálogo de la app.',
  'N:Aprende y Taller ampliados. Guardado en tu cuenta cuando es posible.']},
 {v:'1.0',f:'15 de octubre de 2026',t:'Primera web',p:[
  'N:Presentación, origen del nombre, manifiesto y ritual.',
  'N:Móvil interactivo con la app, mentores, insignias y FAQ.',
  'N:Doce colores de acento y fondos clásicos.']}
];
const TIPOS_V={N:['Nuevo','nuevo'],M:['Mejora','mejora'],A:['Arreglo','arreglo']};
let verVer=6;
const fVer=Object.assign({tipo:'',fuente:'web',q:''},leerLS('fVer',{}));
function pintarVersiones(){
  guardarLS('fVer',fVer);
  const nov=EXTRA.nov||[];const q=norm(fVer.q).trim();
  const web=VERSIONES_WEB.map(x=>({...x,origen:'web',items:x.p.map(s=>{const t=s[1]===':'&&TIPOS_V[s[0]]?s[0]:'N';return{t,txt:s[1]===':'?s.slice(2):s}})}));
  const app=nov.map(x=>({v:x.v,f:x.f,t:x.t,origen:'app',items:x.p.map(s=>({t:'',txt:s}))}));
  const todas=(fVer.fuente==='web'?web:fVer.fuente==='app'?app:[...web,...app]);
  $('#versionesStats').textContent=`${VERSIONES_WEB.length} versiones de la web y ${nov.length} de la app.`;
  const op=(v,t,sel)=>`<option value="${v}"${sel?' selected':''}>${t}</option>`;
  $('#versionesFiltros').innerHTML=`<label class="al-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="s-salto">Buscar en el historial</span><input id="vQ" type="search" value="${esc(fVer.q)}" placeholder="Buscar un cambio…" autocomplete="off"></label>
    <label class="al-orden"><span class="s-salto">Dónde</span><select id="vFuente">${[['web','Web'],['app','App'],['todo','Web y app']].map(([k,n])=>op(k,n,fVer.fuente===k)).join('')}</select></label>
    <label class="al-orden"><span class="s-salto">Tipo</span><select id="vTipo"${fVer.fuente==='app'?' disabled':''}>${[['','Todos los cambios'],['N','Nuevo'],['M','Mejora'],['A','Arreglo']].map(([k,n])=>op(k,n,fVer.tipo===k)).join('')}</select></label>`;
  const filtradas=todas.map(x=>({...x,items:x.items.filter(i=>(!fVer.tipo||i.t===fVer.tipo)&&(!q||norm(i.txt+' '+x.t).includes(q)))})).filter(x=>x.items.length);
  $('#versionesWeb').innerHTML=filtradas.slice(0,verVer).map(x=>`<article class="version"><header><b>${x.origen==='web'?'v':'App '}${x.v}</b><span>${x.f}</span></header>
     <div><h2>${esc(x.t)}</h2><ul class="v-items">${x.items.map(it=>`<li>${esc(it.txt)}</li>`).join('')}</ul></div></article>`).join('')+(filtradas.length>verVer?'<button class="btn btn-sec" type="button" id="vMas">Ver más</button>':'')||'<p class="tenue">Ningún cambio coincide con la búsqueda.</p>';
  $('#vFuente').onchange=e=>{fVer.fuente=e.target.value;if(fVer.fuente==='app')fVer.tipo='';verVer=6;pintarVersiones();$('#vFuente').focus()};
  $('#vTipo').onchange=e=>{fVer.tipo=e.target.value;verVer=6;pintarVersiones();$('#vTipo').focus()};
  if($('#vMas'))$('#vMas').onclick=()=>{verVer=999;pintarVersiones()};
  let tq=null;$('#vQ').oninput=e=>{fVer.q=e.target.value;clearTimeout(tq);tq=setTimeout(()=>{const p=e.target.selectionStart;pintarVersiones();const i=$('#vQ');i.focus();i.setSelectionRange(p,p)},200)};
}
alEntrar.versiones=pintarVersiones;


/* política de privacidad: la de la app (AuthScreen.PoliticaPrivacidadScreen) puesta al día y la de esta web */
const CONTACTO='';   /* correo de contacto: vacío en la versión pública; si se rellena, aparece con su botón de copiar */
const PRIVACIDAD=[
 ['1. Quiénes somos','Nefralis es una aplicación Android de entrenamiento y esta es su web. Las hace una sola persona como proyecto personal. Esta política explica qué datos se recogen, para qué y dónde se guardan.'],
 ['2. Datos en tu dispositivo','Entrenamientos, rutinas, ejercicios, comidas, peso corporal y fotos de progreso se guardan en la base de datos local de tu teléfono. Las tareas y el diario solo existen en versiones anteriores a la 2.0, y el diario nunca se sube a ningún servidor.'],
 ['3. Datos en la nube (opcional)','Si creas una cuenta para el módulo Social, se guardan en Firebase: tu correo y contraseña (gestionados por Firebase Authentication), un alias y un código de amigo, tus publicaciones, comentarios y reacciones, una foto de perfil opcional, tu lista de amigos y solicitudes, y tus sesiones de entrenamiento, que pueden ver tus amigos, tu gymbro y tu entrenador. Las notas de cada ejercicio no se suben salvo que lo actives en Social → Privacidad. Tu correo y tu fecha de nacimiento van en un documento privado que solo lees tú.'],
 ['4. Análisis de comidas con IA','Si analizas una foto de comida, la imagen se envía a un servidor propio en Cloudflare que la pasa a un modelo de IA para estimar alimentos y macros. La imagen no se guarda ni se escribe en ningún registro; solo se conserva el resultado durante 24 horas para no cobrarte dos veces el mismo análisis, y un contador diario de usos. Las fotos de comidas de días anteriores se borran del móvil salvo que elijas conservarlas.'],
 ['5. Para qué se usan','Los datos sociales sirven para enseñar tus publicaciones y sesiones a las personas que elijas y para mantener tus contactos. No se venden, alquilan ni ceden a terceros, ni se usan con fines publicitarios.'],
 ['6. Tus derechos','Puedes exportar todos tus datos en un archivo, restaurarlos, borrar tus publicaciones, bloquear a cualquier persona sin que se le avise, cerrar sesión y eliminar tu cuenta desde la propia app. Al eliminarla, la app te dice por separado qué se borra de la nube y qué de este móvil.'],
 ['7. Esta web',['La web no usa cookies de seguimiento ni analítica, y sus letras se sirven desde la propia web (no desde Google). La aloja GitHub Pages (GitHub, en EE. UU.), que como cualquier servidor anota la dirección IP de cada visita en sus registros técnicos.',
  'En este navegador se guardan tus rutinas, sesiones, perfil y preferencias, el idioma, tus metas y cálculos de calorías, las opciones de Deportes y, mientras dura la visita, la conversación con el asistente. Las calculadoras y el asistente funcionan dentro de la página: lo que escribes no se envía a ningún servidor. Para borrarlo todo, borra los datos del sitio.',
  'Si entras con tu cuenta de Nefralis, el acceso lo gestiona Firebase Authentication y la web no guarda tu contraseña. La página lee tu perfil, tus sesiones y lo que tus amigos o alumnos comparten contigo para enseñártelo, y no lo envía a ningún otro sitio. La sesión queda abierta en este navegador hasta que pulses Cerrar sesión.',
  'La web no modifica ni borra tus datos, con una excepción: si eres entrenador, guarda en la cuenta de tu alumno el comentario, la rutina, la revisión o el plan de nutrición que tú le envías.',
  'Si abres esta misma página dentro de claude.ai, tus datos se guardan además en un espacio privado de esa página que solo puedes leer tú, y la opinión de la IA sobre una rutina envía a Claude el texto de esa rutina y tu perfil (sexo, edad y peso).']],
 ['8. Base legal, servidores y conservación','La cuenta y el módulo Social se tratan para prestarte el servicio que pides al crearla; el análisis de comidas, solo cuando tú lo lanzas. Los servidores son de Firebase (Google, EE. UU.) y Cloudflare (EE. UU.), acogidos al Marco de Privacidad de Datos UE-EE. UU. Los datos de la nube se conservan mientras tengas la cuenta y se borran al eliminarla; el resultado de un análisis de comida, 24 horas.'],
 ['9. Si algo no te parece bien','Puedes pedir acceso, corrección, borrado, oposición o portabilidad de tus datos por la vía de Contacto. Si no te atendemos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).'],
 ['10. Cambios','Esta política se actualiza cuando cambia la app, la web o la ley. La fecha de abajo indica la última revisión, y los cambios relevantes se anotan en Versiones.'],
 ['11. Contacto','Para cualquier duda sobre privacidad o para pedir que se borre tu cuenta: '+(CONTACTO||'escribe desde la app (Ajustes → Información → Feedback) o por nuestras redes.')]
];
(function(){
  $('#privacidadTxt').innerHTML=PRIVACIDAD.map(([t,p],i)=>`<section class="ley" style="--i:${i}"><h2 class="sub">${esc(t)}</h2>${[].concat(p).map(p=>`<p>${!CONTACTO?esc(p):esc(p).replace(esc(CONTACTO),`<span class="correo">${esc(CONTACTO)}</span> <button class="link-btn" type="button" data-copiar-correo>Copiar</button>`)}</p>`).join('')}</section>`).join('')+
   '<p class="nota">Última actualización: 22 de diciembre de 2026. Texto pendiente de revisión legal.</p>';
  $('#privacidadTxt').onclick=e=>{if(e.target.closest('[data-copiar-correo]'))copiarTexto(CONTACTO,'Correo copiado')};
})();

/* v8.2 · menú «Más»: desplegable agrupado en escritorio, hoja inferior en el móvil */
const MAS_GRUPOS=[
  ['Aprender',[['#aprende','Aprende'],['#taller','Taller','1RM, discos, calorías y descansos']]],
  ['Nefralis',[['#marca','La marca'],['#precios','Precios'],['#versiones','Versiones'],['#privacidad','Privacidad']]],
  ['Tú',[['perfil','Tus medidas'],['apariencia','Apariencia']]]];
function htmlMas(movil){
  const extra=movil?[['Web',[['#atletas','Deportes'],['#app','La app'],['#entrenadores','Entrenadores'],['#gimnasios','Gimnasios'],['asistente','Asistente']]]]:[];
  return [...extra,...MAS_GRUPOS].map(([g,l])=>`<div class="mas-grupo"><span class="mas-g">${g}</span>${l.map(([h,t,d])=>{
    const dentro=t+(d?`<small>${d}</small>`:'');
    return h.startsWith('#')?`<a href="${h}" role="menuitem">${dentro}</a>`:`<button type="button" role="menuitem" data-mas="${h}">${dentro}</button>`}).join('')}</div>`).join('');
}
function accionMas(k){if(k==='perfil')abrirPerfil();if(k==='asistente')ASIS.abre();if(k==='apariencia')abrirPanel(true)}
let masPop=null;
function cerrarMasPop(){if(!masPop)return;masPop.remove();masPop=null;$('#masEscritorio').setAttribute('aria-expanded','false')}
function abrirMas(){
  if(matchMedia('(max-width:900px)').matches){
    const c=abrirDialogo({titulo:'Más',cuerpo:`<div class="mas-menu mas-hoja">${htmlMas(true)}</div>`});
    c.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){cerrarDialogo();return}const b=e.target.closest('[data-mas]');if(b){cerrarDialogo();accionMas(b.dataset.mas)}});
    return;
  }
  if(masPop){cerrarMasPop();return}
  const btn=$('#masEscritorio'),r=btn.getBoundingClientRect();
  masPop=document.createElement('div');masPop.className='mas-menu mas-pop';masPop.setAttribute('role','menu');masPop.innerHTML=htmlMas(false);
  document.body.appendChild(masPop);
  const w=masPop.offsetWidth;masPop.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))+'px';masPop.style.top=(r.bottom+8)+'px';
  btn.setAttribute('aria-expanded','true');
  masPop.addEventListener('click',e=>{const b=e.target.closest('[data-mas]');if(b){cerrarMasPop();accionMas(b.dataset.mas)}else if(e.target.closest('a'))cerrarMasPop()});
  masPop.querySelector('a,button').focus({preventScroll:true});
}
document.addEventListener('pointerdown',e=>{if(masPop&&!masPop.contains(e.target)&&!e.target.closest('#masEscritorio'))cerrarMasPop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&masPop){cerrarMasPop();$('#masEscritorio').focus()}});
addEventListener('hashchange',cerrarMasPop);addEventListener('resize',cerrarMasPop);
$('#masEscritorio').onclick=abrirMas;
