# Nefralis web · sistema de diseño (v10 «Luz rasante», 21/12/2026; «La sala», 22/12/2026; v11 «Como la portada», 23/12/2026; v12 «La piedra se toca», 24/12/2026)

Elegida por el usuario entre tres maquetas, con una condición: que se vea como la app. «La sala» la eligió después, también entre
tres, porque las pantallas interiores se quedaban «demasiado simples» al lado de la portada. Este archivo manda sobre el código.

## La idea en una frase
La web está tallada en la misma piedra que la app, a oscuras, y **la luz señala lo que importa**.

- **Mundo:** una sala de esculturas de noche. Losa de mármol gris, relieve, un foco que se mueve.
- **Carácter:** sobrio, firme, preciso.
- **Desde la v12, la interfaz también es piedra:** lo que se pulsa sobresale, el carril por el que corre está hundido y los paneles son losas.
  El usuario veía «cutre» y «feísimo el navego entre opciones» el texto suelto con rayas sobre negro. La construcción sale de la web de
  ImpactWere: una escena por sección, menú flotante, selector con pista y tarjetas con la figura dentro.
- **Referencias:** Teenage Engineering (relieves en una losa), Lusion (un objeto que responde), Le Labo (el objeto, a oscuras y
  grande, al lado del texto), Cereal (aire y poco texto). Y la
  app: `Theme.kt` y sus capturas.

## Color (los de la app, `ui/theme/Theme.kt`)
| Papel | Variable | Valor |
|---|---|---|
| Fondo | `--bg` | `#0E0F11` |
| Superficie: barra, campos | `--surface` | `#15171A` |
| Tarjeta: solo lo que se toca | `--card` | `#1C1E22` |
| Texto | `--fg` | `#E7E8EA` |
| Texto secundario | `--fg-2` | `#BCC0C6` |
| Texto auxiliar | `--fg-3` | `#969CA4` |
| Acento: acción, selección, tu dato | `--accent` | `#4AA6C4` (cambia con el color que elija la persona) |
| Bronce: escalones y récords | `--bronce` | `#D9A062` |
| Raya | `--line` | texto al 11 % |

Proteína, hidratos y grasa llevan los colores de la app, y solo en sus barras y puntos. Ningún degradado de un color a otro: los de la piedra
(`--piedra`, `--losa`) van del mismo gris a un punto más oscuro, como una arista que recibe la luz de arriba. La luz de las figuras es una imagen.

## Letra
- **Jost** (OFL, propia en `assets/fuentes/`): titulares y cifras grandes. Tiene las proporciones de las capitales talladas.
- **Roboto**: todo lo demás. Es la de la app, y sus cifras alinean en las tablas.
- Escala: 14 · 16 · 18 · 22 · 30 · 44 · 64 · 96. Ninguna otra. Pesos 400, 500 y 600.
- Frases en minúscula normal. Sin antetítulos, sin mayúsculas espaciadas (salvo la palabra NEFRALIS del logo), sin titulares de dos
  colores.

## Espacio y forma
- Múltiplos de 4. Dentro de un grupo, 8–24; entre grupos, 40–64; entre secciones, 96–160.
- Radios, siempre por variable y concéntricos (lo de dentro, más cerrado que lo que lo rodea): `--r-peq` 6 (marcas), `--r` 12 (botones y
  campos, el de la app), `--r-pista` 16 (carriles y campo grande), `--r-barra` 20 (menús y losas del móvil), `--r-losa` 28 (losas) y el círculo.
- Las listas van en filas con raya **dentro de una losa**; nunca sueltas sobre el fondo. Una tarjeta solo existe si se toca entera o si agrupa controles.
- Ancho máximo 1240 px; texto, 68 caracteres.

## Las piezas de la interfaz (v12)
| Pieza | Qué es | Dónde |
|---|---|---|
| **Pared** | `muro-luz.webp`, piedra con grano, fija detrás de toda la página, y una luz que la recorre al bajar (`body::after`, ligada al desplazamiento; quieta con «reducir movimiento») | fondo de la web |
| **Losa** (`--losa`, `--losa-s`) | panel de piedra pulida: canto claro arriba y sombra debajo. Un panel por asunto | resultados, tablas, cuenta, historial, planes |
| **Pista** (`--hueco`, `--hundido`) | carril hundido con una pieza que sobresale y **se desliza** hasta la opción elegida | menú, apartados, días, meses, segmentos, zonas del cuerpo, orden de una tabla |
| **Botón** (`--piedra`, `--canto`) | sobresale; al pulsar se hunde. En cian solo la acción principal de la pantalla; su sombra es de piedra, sin halo de color | toda la web |
| **Escena** | figura y texto en la misma composición, sin recuadro | cabeceras, Deportes, La app, Entrenadores, Gimnasios |
| **Moneda** (`assets/medallas/`) | medalla acuñada en bronce, plata, oro o platino, mate. Sin conseguir: la misma, sin metal y con el avance en un arco de bronce | logros de La app |
| **Tarjeta con figura** | arriba, la estatua encendida en lo que distingue a esa rutina; abajo, nombre, semana y «Usar» | plantillas de rutina |

- **Una figura nunca enseña el rectángulo de su foto.** O tiene transparencia (la estatua del cuerpo), o se funde multiplicando con la pared, o lleva
  máscara en los cuatro lados. Se comprueba mirando los bordes a tamaño real, no en miniatura.
- **Ninguna figura se corta en seco ni se mete bajo el menú**: la cabeza entra entera o el cuello se funde (`s-corte` en las fichas), y las piernas se
  funden con el suelo de la escena. Una figura no pisa la tarjeta de al lado.
- **Elegir una entre varias es siempre una pista**, nunca botones sueltos con el elegido en cian. Si la pista sigue por un lado, por ese lado se funde
  (`sigue-i` y `sigue-d`, los pone `bordes()` en `1_core.js`); con muchas opciones, en pantalla grande baja a otra línea (`.varias`).
- **La estatua no se repite igual en la misma pantalla**: cambia el encuadre o el músculo encendido.

- **Nada suelto sobre la pared** (v12.3): un formulario, una calculadora o un estado vacío van en su losa; el resultado, dentro, en un hueco.
- **El índice** (v12.3): las páginas sueltas con tres apartados o más llevan la misma barra que la web. Sale de los `[data-guia]` que escribe `generar_paginas.py` (`CORTOS` da el nombre corto).
- **El pie** agrupa por temas y acaba con el nombre tallado en la base de la pared.
- **Mezcla `lighten`:** va en la capa que lleva la máscara, no en la imagen de dentro; si no, queda aislada y se ve el recuadro negro.

## Gesto propio: lo tallado
- El busto de la portada es un relieve que se ilumina según el cursor (`fuente/js/9zz1_luz.js`, WebGL). Sin WebGL, o con «reducir
  movimiento», queda la misma imagen fija (`assets/luz/`).
- Los 12 escalones son figuras talladas en la losa (`.tallado`): apagadas en reposo, encendidas al pasar, al enfocar o cuando son
  las tuyas.
- El gesto no se usa en textos, botones ni fondos.

## La sala: cada sección, su pieza
Cada pantalla interior se abre con **una** pieza de mármol a sangre por la derecha, el título abajo a la izquierda y la herramienta
encima (`header.sala` + `img.pieza`; en las páginas sueltas, `cab()` y `pieza()` de `generar_paginas.py`).

| Pantalla | Pieza (`assets/luz/`) |
|---|---|
| Calorías, alimentos, rankings | `bodegon`: un bodegón en su repisa (ánfora, pan, pescado, uvas). **La única repisa de la web** |
| Ejercicios, fichas, músculos | la estatua (`assets/cuerpo/`): el músculo elegido se enciende y, si está detrás, se da la vuelta |
| Rutinas | `rutinas`: una escalera de seis peldaños, cada uno con más peso que el anterior; `entrenar`: dos manos en la barra, de cerca; `historial`: el muro de los días, visto en fuga, con una corona por día entrenado |
| Gimnasios | `gimnasio`: la fachada de un gimnasio griego, a todo lo ancho, con un aparato entre cada par de columnas y sin gente. Título centrado encima |
| Entrenadores | `entrenador`: un escultor talla a su atleta, que sale de la roca. Título a la izquierda; los tres pasos son tres momentos de la talla (`talla-1..3`) |
| Calorías, Ejercicios, Rutinas y sus páginas sueltas | **losas**: el tipo se elige en piezas pequeñas (`losas()` en `1_core.js`) |
| Página de un alimento o una rutina | la pieza de su grupo (`g-<pieza>`, 960 px); si el plato tiene figura propia (cuenco, taza, bocadillo, pizza, helado, tarta), la suya. Una figura que no es lo que dice el título parece un error |
| Deportes | el relieve del deporte elegido (`g-<deporte>`) en un friso que se desliza; abajo, los demás en pequeño (`mini-<deporte>`) |
| Listas de ejercicios | la miniatura es un primer plano de la estatua con ese músculo encendido (`assets/musculos/`, `herramientas/mini_musculos.py`) |
| La app | `hornacina`: un nicho de piedra con las capturas reales en el móvil |
| Aprende · Precios y 404 · Marca, Taller y 1RM | `aprende` (una lechuza que se posa con las alas abiertas) · `columnas` · `entrenar` |

**Cada sección, su composición.** El usuario lo pidió el 24/12/2026: Gimnasios y Entrenadores eran la misma estatua en sentadilla con las mismas dos tarjetas. Dos
pantallas no comparten motivo, ni encuadre (edificio de frente, dos figuras de cerca, escalera de perfil, muro en fuga, manos en primer plano, bodegón), ni el
esqueleto de lo que va debajo. Lo que sí comparten, para que sea una sola web: la piedra, la luz de arriba a la izquierda, el fondo que se apaga y las letras.
Antes de dar por buena una pieza se ponen todas juntas en una hoja y se miran a la vez.

- **Cómo se hacen los relieves de Deportes** (`Recursos/figuras_2026-12-24/`): una estatua de mármol con cara, dedos y telas de verdad, en la **misma postura** que el
  dibujo original, recortada y puesta en nuestra pared con nuestra luz (`atleta_foto.py`, que saca las seis medidas). Boxeo es de Gemini, fútbol y rugby de FireRed y los
  demás de FLUX.2 klein en este equipo (`genera.sh`, unos 8 min cada una). Se mira siempre de cerca manos, rodillas y pies, y si algo no es anatómico se repite. El método
  anterior (`versiones_deportes_2026-12-24/guiones/talla.py`, que hincha un dibujo de línea) queda solo para las medallas: en un cuerpo deja músculos de gusano y caras sin rasgos.
- **El material se modela, no se dibuja** (`piedra.py`, `piezas.py`, `piezas2.py`, en Blender): cada objeto lleva lo que tiene el de verdad (moleteado, cierres, costuras,
  tornillos, hebillas, eslabones, los kilos en relieve) y **la marca una sola vez**. Piedra clara para el cuerpo del objeto y oscura para gomas, cintas y tapizados: así se
  entiende a 100 px. Si a 92 px no se sabe qué es, se cambia la vista, no se añade detalle.
- **Las escenas se construyen** (`escenas.py` y `escenas_montaje.py`, en Blender, con las mismas piezas): la arquitectura en piedra oscura y los aparatos en piedra clara, para
  que se lea primero lo que se usa. Las figuras humanas (el escultor, las tres fases de la talla) y la lechuza son de FLUX.2 klein en este equipo (`escena.sh`; los encargos, en `escenas/*.txt`),
  y `publica.py` las iguala de tono. Nunca un desnudo: la roca o la tela cubren de la cintura para abajo.
- **El charco de luz muere antes del borde.** En las páginas de cada deporte la pared se apaga hasta negro dentro de la propia imagen (`talla.py losa`; boxeo y running, que son
  imágenes con su pared, con `losa_foto.py`). Con la mezcla `lighten`, lo negro desaparece y no se ve dónde acaba la foto.
- **La luz es un dato.** En la estatua, más luz es más series o más fuerza; en las metopas, la encendida es la tuya. Nunca se
  enciende algo por adorno.
- **Las losas sustituyen a los desplegables.** Un filtro con pocas opciones que se pueden dibujar (carnes, mancuernas, yoga) se elige viendo
  la figura, con su nombre siempre escrito. Una fila de 8 en escritorio y de 4 en el móvil; la elegida se enciende y lleva la raya cian. Es el
  mismo gesto que las metopas de Deportes, no un estilo nuevo. Miniaturas de 300 px (`assets/luz/f/`, hasta 18 KB cada una, y se piden al llegar a ellas).
- Una pieza por pantalla. La pieza nunca queda debajo de un texto largo ni de un campo; por debajo de 1.100 px se aparta y en el
  móvil va en su propia franja, bajo el título.
- Se funde con `--bg` con máscaras, nunca con un velo encima. Misma piedra, misma luz (arriba a la izquierda) y mismo filete frío.
- Peso: hasta 65 KB cada pieza (con copia `-m` de 800 px para el móvil), 25 KB cada metopa. La cabecera precarga solo la pieza de la
  sección por la que se entra (`PRECARGA` en `construir.py`), y su hueco existe en el HTML antes de que llegue el código. `alt=""`: es decorado, el nombre ya está en el título.
- Privacidad y Versiones no llevan pieza: son para leer.

Datos con forma: los macros son **una barra** de tres colores (`.macros`), la semana son **siete piedras** (`.semana7`) y la cifra
que importa va grande en Jost.

## La primera pantalla de cada sección
Calorías, Ejercicios, Rutinas y Deportes se abren como la portada (`.hall`; en las páginas sueltas, `hall()`): **el título, un campo y su piedra a sangre**,
y abajo un enlace a lo que hay después. Nada más: ni ejemplos en botones ni explicaciones. El usuario la eligió entre ocho versiones (la H).
- El título y el campo van a la izquierda; en Ejercicios, en el centro, entre la estatua de frente y la de espaldas. En el móvil, título y campo arriba y la piedra debajo.
- El ejemplo se escribe solo dentro del campo (`data-ej`) y se calla en cuanto se toca. La luz sigue al cursor (`.viva`); con «reducir movimiento», quieta.
- **Intro baja sola al detalle** (`bajarA`): el título del resultado queda justo bajo el menú y el foco va con él. Si no se encuentra, la pantalla no se mueve
  y lo dice debajo del campo. La flecha del campo hace lo mismo para quien no tiene Intro a mano.
- El campo va antes que las estatuas en el orden del teclado, aunque se vea encima.

## El detalle
Lo que sale al bajar junta siempre **figura y texto** (`.det-par`), como las escenas de la web de ImpactWere: la figura se queda a la vista mientras se lee.

| Pantalla | Primero | Después |
|---|---|---|
| Calorías | tu comida: total, macros, cuánto es de un día y cada línea editable; al lado, sus figuras con lo que pesa cada una | todos los alimentos y tu día |
| Ejercicios | qué trabaja (encendido en la estatua), con qué, por dónde empezar y los pasos | cuánto levantas, alternativas, rutinas que lo llevan y la lista |
| Rutinas | la frase que se puede cambiar y cada día con su estatua | series por músculo, cómo progresar, parecidas y otras formas |
| Deportes | el plan de la semana, bloque a bloque | qué trabajas, lesiones, tu semana y más deportes |

- **Calorías enseña solo lo que se ha pedido** (el usuario, 24/12/2026). La lista al escribir lleva nombres, sin cifras; al elegir, el título es ese alimento y las kcal son las suyas.
  Una búsqueda nueva empieza de cero y lo anterior queda en «Sumar lo de antes», sin números. Ni comparaciones ni sugerencias con calorías de otra comida; la tabla
  completa se aparta en cuanto hay una comida apuntada y vuelve con «Todos los alimentos» o al vaciar.
- **La barra de apartados** (`.aparta`, `9zz3_guia.js`) sale bajo el menú al pasar la primera pantalla: dice qué hay y dónde estás, y a la derecha lleva de
  vuelta al buscador. Los apartados son los `[data-guia]` que se ven; no hay que apuntarlos en ningún sitio.
- **Una sola barra.** Al bajar en escritorio el menú deja su sitio a la de apartados, en la misma barra flotante; vuelve cuando la persona sube un poco (rueda,
  teclas o barra de desplazamiento), no cuando sube la página sola. En las pantallas donde se busca, «Entrar» va sin marco: lo único enmarcado es el campo.
- **La tira (móvil).** Lo que son iguales entre sí (días, bloques, alternativas, cambios, plantillas) se pasa con el pulgar: uno en pantalla y el siguiente
  asomando 40 px. Lo que se lee seguido (los pasos de un ejercicio) va en vertical. Un listado enseña 8 o 12 filas y «Ver más».
- **El móvil tumbado:** en un Android real, Chrome deja unos 308 px de alto (866 × 308), no los 390 de las medidas de escritorio. Ahí la barra baja a 54 px y el titular a 36 px: el campo o el botón se ven siempre sin bajar.
- **El móvil, de arriba abajo:** nombre, cifra o qué trabaja, y la figura al lado o en su línea; nunca una figura antes del nombre.
- **Letra en el móvil:** 12 (barra de abajo), 14, 16, 18, 22, 30, 46 y la cifra grande. Ni un tamaño más.
- **En Deportes la barra lleva el selector**: se cambia de deporte desde cualquier punto sin perder el apartado. En la primera pantalla, flechas, lista y el
  friso de figuras hacen lo mismo.
- La sala (arriba) sigue en las demás pantallas y en las fichas.

## Tableta (801–1100 px)
Tiene composición propia: ni la de escritorio encogida ni la del móvil estirada.
- **En vertical, un cartel:** texto y campo arriba, y el relieve entero debajo. **En horizontal**, como el escritorio, con el buscador más estrecho.
- El menú se ve entero; el botón de la cuenta se queda en su icono. «La app» pasa a dos columnas por debajo de 1220 px.

## El vídeo de presentación
Vive dentro del arco de piedra y **se puede ver por partes**: se pulsa «Récords» y va a ese momento, y se para al acabar. Está hecho con las mismas figuras,
con una lámpara que las recorre (`Videos/044_presentacion_luz_rasante`). Cifras, solo de capturas reales. No suena hasta que se pide.

## Escribir primero
Calorías, Ejercicios y Rutinas funcionan igual: **un campo, el resultado debajo y lo demás al bajar**. La pregunta es el título
(«¿Qué has comido?», «¿Qué quieres entrenar?», «¿Qué rutina quieres?») y el campo entiende lo que se escribe tal cual.

| Pantalla | Se escribe | Sale | Al bajar |
|---|---|---|---|
| Calorías | «200 g de pollo, 2 huevos y un plátano» | el plato sumado, línea a línea y editable | tu objetivo diario y la tabla de alimentos |
| Ejercicios | «espalda con gomas» | la lista, y la estatua se enciende | cuánto levantas y tu perfil de fuerza |
| Rutinas | «ganar músculo, 4 días, en casa», «empezar a correr» | la semana hecha, con una frase que se puede cambiar | rutinas parecidas, las listas y pegar la tuya |

- **Una zona es una sesión**: «brazos en casa con mancuernas» da un día de brazo, no la semana. Con más días, la semana lleva esa zona delante.
- **Quien pide poco casi siempre empieza**: hasta 3 días y sin decir nivel, «Estoy empezando». Con una molestia («cuidado con la rodilla»), lo que la
  fuerza no sale y lo guiado va primero. Con 60 años o más, máquinas y nada de barra.
- **Palabras de la calle**: «Deportes», no «Athletes»; «Descansa 2 min entre serie y serie», no «desc.»; «de uno en uno», no «modo foco». El RIR y el 1RM,
  solo a quien los pide. Lo comprobaron personas simuladas que no sabían nada de gimnasio.
- **Cada campo entiende la pregunta de al lado**: una marca en Ejercicios da el nivel (`leerMarca`), «cuántas calorías necesito» en Calorías abre la
  calculadora con lo que se haya dicho (`leerNecesidad`), «¿cuántas calorías tiene un cachopo?» busca el cachopo (`PREGUNTA`) y «rutinas» a secas lleva a
  su pantalla (`PANTALLA_B`). Antes de decir que no hay nada, se mira si pertenece a otra sección.
- **Lo que duele va en la frase** («Me molesta la zona lumbar»): se quita por nombre y material (`EVITAR`, `CUIDA` en `3_generador.js`), se dice qué se
  ha quitado (`SIN_ESO`) y tampoco se ofrece al cambiar un ejercicio.
- **«Enviar» es un solo botón** (`9ze_enlace_rutina.js`): WhatsApp, enlace, imagen y papel, con nota y nombre opcionales. El enlace va comprimido
  (`#ver=~…`, unas 850 letras para seis días) y los antiguos se siguen abriendo. La hoja (`#hoja`) lleva huecos para cuatro semanas.
- **Un plato, entero; un alimento, por 100 g**: la página del cachopo dice 1071 kcal por ración y debajo las de 100 g; la del garbanzo, al revés.
- **El tiempo pedido se cumple**: veinte minutos son tres ejercicios con descansos cortos, no los de media hora. Sin objetivo dicho y con 30 minutos o
  menos, «estar en forma».
- **Cada ejercicio explica cómo se hace** (preparación, ejecución y errores) con su propio material: `datos/tecnica.txt`.
- Lo que se supone (una ración, 60 minutos, tu nivel) **se ve y se cambia en el sitio**. Nada de formularios antes del resultado.
- **Nada con datos de otra persona**: la calculadora diaria empieza vacía (ni sexo marcado ni un peso de ejemplo) y no da cifra hasta que se rellena.
- **Una molestia manda en Ejercicios** (`dolorEj`): «rodilla» o «me duele el hombro» no buscan la palabra, buscan qué se puede hacer. Salen fuera los de
  `EVITAR`, delante los de `CUIDA`, y la primera fila ofrece la rutina que cuida esa zona. «Rodillas arriba» sigue encontrando el ejercicio.
- **La ficha contesta «¿cuánto hago?»** (`paraEmpezar`): una frase con series, repeticiones y descanso, y qué hacer si molesta.
- **Quien empieza no ve jerga**: con «Estoy empezando», el editor no enseña RIR ni las etiquetas Principal y Secundario.
- **Un deporte también se pide**: «fuerza para correr, 2 días en casa» da la fuerza de ese deporte (`planAtleta`), con su material y sus molestias, y dice
  qué pasa con los entrenos de siempre.
- **«Mañana» y «hoy» son un día**: una sesión y colocada en ese día de la semana.
- **Lo que se come junto se entiende junto**: las patatas de un kebab son fritas (`CON_FRITAS` en `sitio.js`).
- **Un número, una fórmula**: el escalón sale de Epley en la portada, en la ficha y en la app; los récords, de la media de Epley y Brzycki.
- Las páginas sueltas `/calorias/`, `/ejercicios/` y `/rutinas/` empiezan con el mismo campo. La de un alimento lleva «Añadir a mi comida».
- Un tiempo se escribe como se dice: «40 s», «90 s», «5 min». Las rutinas por tiempo van por **rondas**; no enseñan series por músculo ni progresión de pesas.

## Movimiento
- **Las gráficas se dibujan** al asomar por primera vez (`assets/sitio.js`, «Las gráficas se dibujan»): barras que crecen (800 ms), curva que se
  traza, columnas y escalones de uno en uno (45 ms entre ellos), músculos que se encienden y cifras que corren. Si el dato cambia, van
  del valor de antes al de ahora (350 ms). **Mientras se escribe en un campo, el resultado cambia al momento.**
- La cifra que corre es un `::after`: el texto de verdad no cambia, así que ni el lector de pantalla ni las traducciones se enteran.
- Una curva (`--ease: cubic-bezier(.2,.7,.2,1)`) y dos tiempos: 160 ms (respuesta) y 420 ms (cambio).
- Una sola entrada: la luz se enciende en la portada. Nada aparece al deslizar; todo está visible desde el principio.
- Con «reducir movimiento», nada se mueve.

## Marco
- Cabecera flotante: logo, seis secciones en una pista (Calorías, Ejercicios, Rutinas, Deportes, Entrenadores, Gimnasios) y, a la derecha, La app, idioma, buscar
  y Entrar. Lo demás, en el pie. En el móvil, barra inferior con la misma pista.
- La misma cabecera, la misma barra inferior y el mismo pie en la web y en las páginas sueltas.
- Aparte de la barra, nada flota encima del contenido.
- Ningún panel lleva barra de desplazamiento propia: el análisis del editor baja con la página y se queda quieto cuando ya se ha visto entero.
- Cada pantalla baja solo su imagen de cabecera, y la adelanta (`PRECARGA` en `construir.py`). En móvil, su recorte (`-m`).

## No se hace
Texto suelto con rayas sobre negro, figuras con el rectángulo de su foto, rayas de color a un lado, antetítulos, rejillas de tarjetas iguales, etiquetas flotantes sobre el móvil, haces, partículas, brillos, cristal, dos piezas en la misma pantalla, desplegables para
esconder ruido, cifras de ejemplo presentadas como tuyas, «gratis» o «en Google Play» sin confirmar.

## Fichas de alimentos y ejercicios: cada dato, una vez
- Una pregunta frecuente solo entra si su respuesta no está ya en la cabecera, en una tabla o en la calculadora.
- Alimento: 7 filas en la comparativa y las clasificaciones donde sale (hasta cinco en total si son pocas). Ejercicio: 6 alternativas por grupo, 4 con otro movimiento y 3 rutinas.
