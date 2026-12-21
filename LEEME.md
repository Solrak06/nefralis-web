# Web de Nefralis

Publicada en: https://solrak06.github.io/nefralis-web/ (repositorio `Solrak06/nefralis-web`, GitHub Pages desde la rama `main`).
Versión anterior, privada, dentro de Claude: https://claude.ai/artifact/Dc5YghJqsyKM7zn57zmJwW

## Qué hay aquí

| Carpeta / archivo | Qué es |
|---|---|
| `index.html` | La página completa, lista para publicar. Se genera; no se edita a mano. |
| `assets/` | Logo, fondos y los 16 iconos de músculos, reducidos para la web. |
| `fuente/body.html` | Estructura de las vistas (Inicio, Rutinas, Ejercicios, Aprende, Taller, La app, Versiones, Privacidad). |
| `fuente/styles.css`, `styles2.css` | Estilos. Siguen el `DESIGN.md` de la app: fondo ilustrado con velo, superficies grafito, un solo acento. |
| `fuente/js/` | La lógica, en orden alfabético: núcleo, inicio, generador de rutinas, formatos de la app y planes, rutinas, entrenar, asaltos, biblioteca, aprende, taller, la app, versiones y animaciones. |
| `datos/catalogo.json` | Los 216 ejercicios y las fichas técnicas, sacados de `CatalogoEjercicios.kt` y `FichasTecnicas.kt`. |
| `datos/extra.json` | Boxeo (`CatalogoBoxeo.kt`), plantillas (`PlantillaRutina.kt`) y novedades (`NovedadesScreen.kt`). |
| `datos/frases.json` | Mentores y frases (`FilosofoMentor.kt`, `FrasesEstoicasRepository.kt`). |
| `herramientas/` | `construir.py` (genera `index.html`), `extraer_app.py` (vuelve a sacar los datos de la app), y la prueba automática. |

## Cómo actualizarla

1. Edita lo que toque en `fuente/`.
2. Añade una entrada arriba del todo en `VERSIONES_WEB` (`fuente/js/9b_paginas.js`).
3. `python herramientas/construir.py`
4. Pruébala en local: `python -m http.server 8765` y abre `http://127.0.0.1:8765/`.
5. `git add -A && git commit -m "…" && git push`. GitHub Pages la publica sola en un par de minutos.

Si cambian el catálogo, las plantillas o las novedades de la app:
`python herramientas/extraer_app.py datos/extra.json` (el catálogo y las frases se sacan con el mismo criterio; ver el código).

## Importar en la app

La web exporta cada día con el formato de `RutinasViewModel.exportarRutinaComoTexto`:
`NEFRALIS_RUTINA_V1/Rutina_Name="…"/Rutina_Dinamica=0/Rutina_DiaSemana=1/Rutina_NumEjercicios=N/Ejercicio_1_Nombre="…"/…`
(lunes = 1; las rutinas de boxeo llevan `Rutina_Dinamica=1`, `Rutina_PorTiempos=1` y `Ejercicio_i_Trabajo`).
Si cambias ese formato en la app, cambia también `diaAApp` y `appADia` en `fuente/js/3b_formatos.js`.

## Cuenta de la app (desde la v5.0)

- `fuente/js/9s_cuenta.js` inicia sesión con Firebase Authentication en el proyecto de la app (`nefralis-7e999`) y
  lee `users/{uid}` y `users/{uid}/sesiones`. No crea cuentas (eso se hace en la app). **Solo escribe en un caso** (v6.0,
  `9w_entrenador_plan.js`): cuando un entrenador pulsa enviar, guarda el plan de nutrición o el comentario en el árbol de su alumno.
- La clave que aparece en ese archivo es la clave pública de cliente de Firebase, la misma que va dentro de la app.
  No es un secreto: lo que protege los datos son las reglas de Firestore (`firestore.rules` del proyecto de la app).
- Para que funcione «Continuar con Google» en la web hay que añadir el dominio `solrak06.github.io` en
  Firebase → Authentication → Settings → Authorized domains. El acceso con correo y contraseña no lo necesita.
- «Ver un ejemplo» pinta el panel con datos inventados y rotulados como ejemplo.

## Asistente (desde la v5.0)

`fuente/js/9r_asistente.js`. No usa ningún modelo ni servidor: responde con reglas y con los datos de la propia web
(catálogo y fichas, glosario, principios, guías, planes, herramientas) y, con la sesión iniciada, con tus sesiones.
Para enseñarle algo nuevo, añade una regla a `SABE` (expresión regular sobre el texto sin tildes, respuesta y botones).

## Desde la v8.0: «calma» (19/12/2026)

Vuelta de diseño para quitar ruido. **Regla:** el marco se calla y el dato habla.

- **Dónde vive:** `fuente/styles_v80_calma.css` (la última hoja en cargarse: manda sobre las demás) y, para los widgets
  que también usan las páginas estáticas, el bloque «v8.0 · calma» al final de `assets/sitio.css`.
- **Fichas del sistema** (arriba de esa hoja): fondos grafito, líneas finas, radios 14 (tarjetas) y 10 (controles),
  tamaños 12·13·14·15·18·24·30, espacios múltiplos de 4, **una curva** (`--e`) y **tres duraciones** (`--t1/2/3`).
  Sin brillos, sombras de color, partículas ni animaciones en bucle (solo quedan las que avisan de una espera).
- **Calorías, Ejercicios y Rutinas** comparten estructura: buscador arriba, resultados y, al lado, lo tuyo en plegables
  (`.nutri`, `.nutri-lado`, `.plegable`; con `.fijo` se queda abierto en escritorio). En el móvil, lo tuyo va arriba plegado.
  - Calorías: `fuente/js/9y_calorias.js` (tabla `.al-*`; la búsqueda exige todas las palabras y ordena por parecido).
  - Ejercicios: `fuente/js/6_ejercicios.js` (24 de entrada y «Ver más»; los filtros finos, en «Más filtros»).
  - Rutinas: `4_rutinas.js` (asistente y editor), `4c_planes.js` (12 planes de entrada), `9o_portapapeles.js` (Pegar).
    En el editor, con ratón, la nota vacía y los botones de cada ejercicio aparecen al pasar por la fila.
- **Portada:** héroe con el vídeo, el lema y las tres herramientas (`nav.puertas`; sus cifras las pone
  `fuente/js/9zz_calma.js`), las capturas y los escalones. Manifiesto, origen, mentores y redes están en la vista
  **«La marca»** (`#marca`, en «Más»). Los contenedores que aún rellenan otros scripts (`#modulos`, `#cifrasHero`,
  `#planesDestacados`) siguen en la página, ocultos: no los borres sin quitar antes el script que los usa.
- «Tus medidas» y «Apariencia» pasan de la barra a «Más». El muelle flotante se queda solo con el asistente.
- `herramientas/construir.py` añade `?v=<huella>` a `sitio.css` y `sitio.js` para que el navegador no sirva los viejos.
- **v8.1:** la portada es una pantalla (héroe + tres herramientas); barra con las tres herramientas y «Más»; pie en una
  línea. En las páginas estáticas, `calmar()` de `generar_paginas.py` deja abierta solo la primera sección y pliega las
  demás (y los subbloques de las fichas de alimento) en `details.s-plega`; quita antetítulos y el banner de la app.
- **v8.2:** 562 alimentos (`herramientas/alimentos_mas.py`, USDA SR Legacy) y 489 ejercicios (`herramientas/extraer_catalogo.py` lee `CatalogoAmpliado.kt` de la app). Tráiler `assets/video/trailer.mp4` (033 v05 a 720×1280; música «Clash Defiant», Kevin MacLeod, CC BY 4.0, crédito en la página) en portada y «La app». Barra reordenada, menú «Más» agrupado (`abrirMas` en `9b_paginas.js`), pestañas de Rutinas con icono, Ejercicios a todo el ancho y sin la barra promocional al deslizar.
- **v8.3:** revisión profunda (skill `revision-web`). Sin partículas (`#polvo`, `#lienzo`), letras locales en `assets/fuentes/` (OFL, `fuentes.css` incrustado por `construir.py` y `generar_paginas.py`), CSP en todas las páginas, `sitio.css` sin bloquear en la SPA, vídeo del héroe a 960×540, fondo «Sin imagen» por defecto y capa `styles_v83_criterio.css` (sin texto degradado, antetítulo, puntos que laten ni marquesina). `probar.py` usa un perfil nuevo en cada ejecución.
- **v8.4:** segunda revisión. CSP sin `'unsafe-inline'` en `script-src`: `construir.py` calcula la huella SHA-256 de cada `<script>` en línea (si añades uno, se autoriza solo al compilar; nunca uses `onclick=` en el HTML). Las páginas estáticas no llevan código en línea. `construir.py` pone `loading="lazy"` a toda `<img>` salvo el logo; las figuras de escalones y las miniaturas de fondos usan `data-src` y se cargan al abrir. Política de privacidad ampliada (falta el aviso legal con los datos del titular).
- **v8.5:** `construir.py` escribe `assets/app.js` (datos en `window.__NEF_DATOS` + todo `fuente/js/`) y el index lo carga con `defer` y huella `?v=`. **Hay que publicar `assets/app.js` junto con `index.html`.** `probar.py` lo vuelve a meter en línea para la batería; sus esperas van x3 y el tiempo virtual es de 120 s (antes fallaban pasos al azar).
- **v8.6:** un `<script>` mínimo al final de `body.html` activa la vista del enlace (clase `primera`, sin animación) antes de `app.js`. **Batería:** `probar.py` anula `history.pushState`/`back` dentro de la prueba; los fallos al azar venían de que cerrar un diálogo vuelve atrás en el historial mientras la batería cambiaba la dirección a mano. Ahora pasa 5 de 5.
- **v8.7:** `9c_anim.js` (barra de lectura y `contar()`) y `9q_epico.js` (`--prog`) desactivados: estaban ocultos y medían la página. `assets/sitio.js`: `n0`/`n1` usan un `Intl.NumberFormat` reutilizado. La fuente de `sitio.js` es `assets/sitio.js` (la copia de `herramientas/assets/` es antigua).
- **v8.8:** en móvil (≤ 640 px) la columna de nivel y perfil de Ejercicios va después de la lista. Versiones solo pinta la etiqueta de las mejoras (`M:`) y los arreglos (`A:`): un punto sin prefijo es «Nuevo» y no lleva pastilla.
- **v8.9:** La app: `9_app.js` usa las capturas reales `assets/app/*.webp` (600×1333, sacadas de `Imágenes/Capturas_PlayStore/originales/01–08.png`) en un teléfono de CSS (`styles_v89_capturas.css`). Se cargan al entrar en la vista. Para cambiar una pantalla, sustituye su WebP con el mismo nombre. Social, alarmas y resumen no tienen captura todavía: van en una línea de texto.
- **v9.0:** estética de la app (dirección A, ver `DESIGN.md`). Capa `fuente/styles_v90_app.css` y bloque «v9.0» al final de `assets/sitio.css`. Fondo por defecto `estatua`; siluetas en `assets/siluetas/` (sacadas de `res/drawable-nodpi` de la app). El héroe ya no lleva vídeo ni lienzo. Las reglas de mayúsculas para la antigua letra de títulos están generadas: si se añade un selector con `var(--f-display)`, ponle `text-transform:uppercase`.
- **v9.1:** ítems y diálogos como en la app (`fuente/styles_v91_items.css`, ver `DESIGN.md`), Roboto (`assets/fuentes/roboto-normal-4.woff2`) y los 12 escalones en ficha, taller y comparación: `construir.py` incrusta `datos/umbrales.json` como `__NEF_DATOS.u12` y `umbrales12()` (1_core.js) da los umbrales en kg con el peso del perfil. `NIVELES10` ya no se pinta en ningún sitio.
- **Intro:** el fondo (`FONDO_F` en `intro/src/sombras.ts`) pinta los muros de la nave: sillería, puerta en arco con la
  noche detrás, hornacinas a los lados y cornisa con greca. El busto (`BUSTO_F`) lleva vetas, grano, huella de cincel,
  oclusión en los huecos y sombra propia; las columnas, juntas de tambor.

## Portada

El vídeo de fondo es `assets/video/presentacion.mp4` (los 7,5 primeros segundos de
`videos/001_presentacion/exports/presentacion.mp4`, sin audio y sin la tarjeta final) y su póster `presentacion.jpg`.
Redes y últimos vídeos: constantes `REDES` y `VIDEOS` en `fuente/js/9q_epico.js` (Instagram está sin enlace).

## La intro (desde la v6.8)

«Nadie nace esculpido»: una brasa golpea un bloque de mármol, lo parte, aparece el busto con oro en los surcos, graba
NEFRALIS y la oscuridad se rompe en placas; el busto, el nombre, el rombo y el lema vuelan a su sitio exacto en la portada.
Dura 6,75 s. Es una composición de **Remotion** que se reproduce en vivo en la página (no hay MP4) sobre un motor WebGL2 propio.

| Archivo | Qué es |
|---|---|
| `fuente/umbral.js` | Va en la cabecera: decide si se ve, la carga y abre la página pase lo que pase. |
| `fuente/styles_v73_umbral.css` | La brasa de espera, el botón «Saltar» y el relevo con la portada. |
| `intro/src/tiempos.ts`, `guion.ts` | **Lo que se toca para retocarla**: los tiempos, la cámara, la luz y los destinos. |
| `intro/src/rocas.ts`, `sombras.ts`, `escena.ts` | Bloque y física de los trozos, sombreadores y dibujo. |
| `intro/src/Intro.tsx`, `web.tsx`, `Root.tsx` | La composición, su montaje en la web y las de Remotion Studio. |
| `intro/piezas.py` | Saca del busto y de las fuentes las texturas de `assets/intro/` y `intro/src/piezas.ts`. |
| `assets/intro/` | Lo que se publica (unos 300 KB comprimido). Se genera; no se edita. |

- **Cambiarla:** edita `intro/src/`, luego `node intro/construir.mjs` y `python herramientas/construir.py`.
- **Verla en Remotion Studio:** `cd intro` y `npm run estudio`. `intro/node_modules` es un enlace al de
  `Videos/009_presentacion_escalones`; en otro equipo, `npm install` dentro de `intro/`.
- **Cuándo se ve:** una vez por sesión y solo entrando por la portada. No sale con «menos movimiento», ahorro de datos, red 2G/3G,
  equipos con menos de 3 GB, buscadores, ni si no hay WebGL2. Si no arranca en 6 s, la página se abre sin ella.
- **Para probar:** `?intro` la fuerza, `?intro=4.9` la deja parada en ese segundo y `?sinintro` la quita.
- La resolución se ajusta sola al equipo. El vídeo de la portada espera a que la marca aterrice.

## Desde la v5.1

- **Mapa muscular** (`fuente/js/9e_mapa.js`): estatua de mármol. Se dibuja media figura y se refleja; cada zona es `[músculo, forma, central]`.
- **Muelle** (`9t_muelle.js`): barra fija abajo a la derecha. YouTube, TikTok y Google Play abren una vista previa antes de salir.
  Cuando la ficha de Google Play sea pública, pon su dirección en `PLAY.url` y `publicada:true`. Instagram aparece solo si tiene `url` en `REDES`.
  TikTok no deja leer la lista de vídeos desde fuera: su vista previa usa las mismas miniaturas de `VIDEOS`.
- **Entrenadores** (`9u_entrenadores.js`): describe el Modo Entrenador Personal de la app y, con la cuenta de un entrenador, lista sus alumnos (`users/{uid}/alumnos`) y sus sesiones.
- **Mi cuenta** (`9s_cuenta.js`): pestañas Resumen, Sesiones, Marcas, Músculos, Amigos y Entrenador. Lee además `friends`, `alumnos`, `mentores` y `planNutricionAsignado`. Sigue siendo solo lectura.
- Después de publicar, comprueba que GitHub no ha servido archivos vacíos (compara tamaños con `curl`).

## Desde la v6.0: tres pantallas y páginas para buscadores

- **Barra superior:** Calorías, Ejercicios y Rutinas delante; Aprende, Taller, Entrenadores y La app, en pequeño.
- **Páginas de consulta** (`calorias/`, `ejercicios/`, `rutinas/`, `sitemap.xml`, `robots.txt`, `404.html`): las genera
  `python herramientas/generar_paginas.py`. No se editan a mano. Una dirección por alimento, ejercicio, músculo, plantilla,
  clasificación y calculadora. Si la web cambia de dirección (dominio propio), cambia `BASE` en `generar_paginas.py` y en `construir.py`.
- **Calculadoras compartidas:** `assets/sitio.js` y `assets/sitio.css` (plato de comida, calorías diarias, nivel de fuerza, 1RM,
  gramos de un alimento). Las usan las páginas de consulta y también `index.html`. Los datos están en `assets/datos/sitio.json`.
- **Datos:**
  - `datos/alimentos.json` y `datos/umbrales.json`: `python herramientas/extraer_nutricion.py` (de `TablaAlimentos.kt`,
    `UmbralesEscalones.kt` y `CatalogoAmpliado.kt` de la app).
  - `datos/alimentos_extra.json`: `python herramientas/ampliar_alimentos.py CARPETA_USDA` añade alimentos que la app no tiene
    y la fibra, azúcares, sodio y minerales de todos. Para añadir uno, pon una línea en `EXTRA` y mira con `ver` qué fila elige.
- **Barra de la app:** sube al deslizar en cualquier pantalla (`barraApp` en `sitio.js`). El mensaje cambia según la sección.
- **Anuncios (AdSense):** apagados. Para encenderlos, pon el ID de editor en `ADS.cliente` (`assets/sitio.js`). Los huecos son los
  `<div class="anuncio">` de las páginas de consulta. Antes hay que: tener dominio propio, añadir `ads.txt`, un aviso de cookies
  con consentimiento y actualizar el apartado 7 de Privacidad (ahora dice que no hay cookies de seguimiento).
- **Portal del entrenador:** en la ficha de un alumno, proponer plan de nutrición y comentar sesiones (`9w_entrenador_plan.js`).
  Los campos y límites son los de `firestore.rules` (`planNutricionValido`).
- **Orden para publicar:** `extraer_nutricion.py` (si cambió la app) → `ampliar_alimentos.py` (si cambian alimentos) →
  `generar_paginas.py` → `construir.py` → commit y push. El workflow copia también `calorias ejercicios rutinas sitemap.xml robots.txt 404.html`.

## Desde la v6.2: calorías, ejercicios y rutinas

- **Plato** (`wPlato`, `assets/sitio.js`): anillo de macros, −/+ por línea, añadir rápido (`RAPIDOS`) y objetivo del día
  (`nef_metaMacros`, que guarda `wNecesidades`). Otras partes de la página añaden con el evento `nef-plato` ({id, g}).
- **Calorías diarias:** reparto por comidas (`COMIDAS`, 3/4/5); el número de comidas se guarda en `nef_necesidades.comidas`.
- **Explorador de alimentos** (`fuente/js/9y_calorias.js`): monta `#explAl` al entrar en `#calorias`; espera a `load` si
  `sitio.js` (defer) aún no está.
- **Perfil de fuerza** (`wPerfil`, `data-w="perfil"`): marcas guardadas en `nef_marcas` {id:{kg,reps,t}} con el botón
  «Guardar en tu perfil» de `wFuerza`; eventos `nef-marcas` y `nef-elige` (el perfil pide calcular un ejercicio).
- **Rutinas** (`fuente/js/9z_rutinas.js`): envuelve `pintarMis` para ofrecer tres planes cuando no hay rutinas.
- **Muelle:** en columna desde 901 px; en móvil, con la barra de la app subida (`html.con-appbar`), solo el asistente.
- Estilos nuevos de la SPA en `fuente/styles_v62.css`.

## Desde la v6.1: fichas ilustradas, acceso y escalones en la cuenta

- **Fichas de alimento** (`generar_paginas.py`): anillo de macros (`anillo`), columna «% VR» (`VR`, valores de referencia del
  Reglamento UE 1169/2011; fibra, 25 g de la EFSA) y «¿cuánto ejercicio hace falta?» (`ACT`, valores MET del Compendio de
  Actividades Físicas; kcal/min = MET × 3,5 × kg / 200). Los minutos se recalculan en `quemar()` de `assets/sitio.js` con los
  gramos de la calculadora y con el peso de quien visita, si lo ha escrito en alguna calculadora (si no, 70 kg).
- **Fichas de ejercicio:** escalera de los 12 escalones (`[data-escalera]`); se ilumina con el evento `nef-fuerza`.
- **Acceso** (`9s_cuenta.js`, `pintarAcceso`): tres modos (`entrar`, `recuperar`, `crear`). Antes de enseñar el botón de Google
  pregunta a Firebase qué dominios están autorizados (`comprobarGoogle`): si el de la web no está, enseña un aviso y la salida
  «Crear mi contraseña» (un correo de cambio de contraseña, que da contraseña a una cuenta creada con Google). Cuando se
  añada `solrak06.github.io` a los dominios autorizados, el botón vuelve solo: no hay que tocar código.
- **Escalones en la cuenta:** `escalonDe` usa el baremo de `assets/datos/sitio.json` y Epley sobre la mejor serie, como la app.
  El peso y el sexo salen del perfil local o de la calculadora de fuerza (`cuerpoMio`); no se leen de la cuenta ni se envían.
- **Buscador de la portada** (`9x_portada_busca.js`): alimentos y ejercicios de `sitio.json`, con enlace a su ficha. El buscador
  global (Ctrl+K) usa el mismo índice para los alimentos.
- **Tipografía de reserva:** `Cinzel Reserva` (en `assets/sitio.css`) es Georgia negrita al 107,5 %; evita el salto de los títulos
  cuando llega Cinzel. Si se cambia la tipografía de los títulos, hay que volver a medir ese porcentaje.
- **Estilos:** lo nuevo de la web principal va en `fuente/styles_v61.css` (se carga el último).

## v9.2 · Con el lenguaje del tráiler (20/12/2026)
- `fuente/styles_v92_trailer.css`: portada (titular Anton, haces cian, rejilla en perspectiva, tarjetas `.dato-flota` con datos de las capturas), sección `.esc12` (los 12 escalones teñidos de oro con máscara CSS sobre `assets/escalones/*.webp`) y La app por capítulos (`.vitrina-app.v92`).
- Anton (OFL) en `assets/fuentes/anton-normal-5.woff2`, solo para titulares grandes; el resto sigue en Roboto.
- `generar_paginas.py`: las secciones de las páginas sueltas quedan abiertas (solo «Preguntas frecuentes» se pliega). `assets/sitio.css`: cabecera igual que la de la web principal.

## v9.3 · Seis idiomas y Nefralis for Athletes (21/12/2026)
**Multilenguaje (es, en, pt, fr, it, de: los mismos que la app).** Igual que `TraduccionDatos` de la app, la web se escribe en
español y se traduce al enseñarla:
- `assets/i18n.js` traduce el DOM con `assets/i18n/<idioma>.json` (tal cual, plantilla con `{n}` para números, plantilla con
  `{x}` para un nombre dentro y por trozos con ` · `). Los párrafos con negritas o enlaces se traducen enteros, con las etiquetas
  marcadas con letras (`<A>…</A>`). Un MutationObserver traduce lo que se pinta después; también `alert`, `confirm` y el título.
- El idioma lo decide la cabecera antes de pintar (`?lang=xx`, lo elegido en `nef_idioma` o el del navegador). En la portada va
  en línea (`IDIOMA_JS` de `construir.py`) y en las páginas sueltas en `assets/idioma.js`, porque su CSP no admite código en línea.
- El selector (botón con el globo y el código) lo pone `i18n.js` en la cabecera; elegir idioma recarga la página.
- **Cómo se actualizan los diccionarios:** `python herramientas/i18n_recoger.py` (monta la web con el traductor en modo recoger,
  recorre el test de flujo, todas las vistas y Athletes, y apunta cada texto) → `python herramientas/i18n_construir.py` (cruza con
  las traducciones propias `herramientas/i18n/traducciones/<idioma>.json` y con el diccionario de la app,
  `AndroidStudioProjects/Nefralis/.../assets/i18n/datos_<idioma>.tsv`, solo lectura) → lo que falta queda en
  `herramientas/i18n/pendiente_<idioma>.json`. Después, `construir.py` y `generar_paginas.py` (la huella de los diccionarios va en
  la URL).
- Lo que no está en el diccionario se queda en español. Las páginas sueltas se traducen en el navegador; sus URL y su SEO siguen
  en español.
- **Páginas sueltas:** `python herramientas/i18n_recoger_paginas.py` (con la web servida en local) recoge una muestra de cada tipo
  de página. `i18n_construir.py` convierte en plantilla toda frase con nombres dentro (ejercicios, alimentos, grupos, músculos,
  material, deportes y escalones, también en minúscula), así que basta una muestra. El traductor entiende plantillas con varios
  `{x}` y `{n}`, listas («a (barra), b (polea)») y duraciones («3 h 26 min» cuenta como una cifra).
- **Comprobar:** `python herramientas/i18n_comprobar.py <idioma> <n.º de páginas>` abre páginas al azar con `?i18n-falta` y lista
  lo que sigue en español (las unidades y la marca no cuentan).
- Las frases de las fichas de alimentos que combinan partes (densidad × proteína × macro) se generan todas como claves
  (`EXTRA_CLAVES` de `i18n_construir.py`).

**Nefralis for Athletes** (`#atletas`, `fuente/js/9zf_atletas.js`, `datos/atletas.json`, `fuente/styles_v93_atletas.css`):
- 12 deportes. Cada uno con lo que pide, las lesiones típicas que se previenen, cómo encajar el gimnasio en la semana y sus
  ejercicios por bloques (potencia, fuerza, tren superior, una pierna, prevención y core), todos del catálogo.
- Preguntas: temporada (fuera, pretemporada, en temporada), días (1–4) y nivel. Las series y repeticiones salen de la temporada;
  en «Empezando» se cambian los ejercicios técnicos por otros más fáciles (`facil`).
- El plan tiene la forma de los planes de la web: «Guardar en mis rutinas» usa `cargarPlan`, «Pasar a la app» usa `pasarAApp` y
  «Ver la semana y los músculos» abre `verPlan`.
- Portada: sección «Entrena para tu deporte» con la tira de deportes (`#atletas=<deporte>` abre ese plan). Páginas sueltas:
  `atletas/` y `atletas/<deporte>/` (plan de pretemporada, 3 días, intermedio).
- Las siluetas van en `assets/atletas/<deporte>.webp` (blancas sobre transparente, se tiñen con máscara CSS). Si falta una, no se
  ve nada en su sitio.
- Pruebas: `test_flujo.js` genera las 432 combinaciones y guarda una. La batería pasa a **135 líneas**.
