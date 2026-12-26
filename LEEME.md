# Web de Nefralis

Publicada en https://solrak06.github.io/nefralis-web/ (repositorio `Solrak06/nefralis-web`, GitHub Pages desde la rama `main`).
El diseño y sus porqués están en `DESIGN.md`. El historial de cambios, en la propia web (`#versiones`) y en git.

## Qué hay aquí

| Carpeta / archivo | Qué es | ¿Se edita? |
|---|---|---|
| `fuente/body.html` | Estructura de las vistas de la aplicación. | Sí |
| `fuente/nefralis.css` | **La única hoja de estilos.** | Sí |
| `fuente/sitio.css` | Lo que solo usan las páginas sueltas. | Sí |
| `fuente/js/` | La lógica, un archivo por tema; se juntan en orden alfabético. | Sí |
| `assets/sitio.js`, `assets/i18n.js`, `assets/idioma.js` | Calculadoras compartidas y traductor. | Sí |
| `datos/` | Ejercicios, alimentos, umbrales, boxeo, frases, Aprende y Athletes, sacados de la app; y lo que solo tiene la web (`alimentos_platos.json`, `web.json`). | Con sus extractores |
| `assets/luz/`, `assets/cuerpo/` | Las piezas de mármol de cada sección y la estatua de los músculos (qué va en cada pantalla: `DESIGN.md`). Se hacen con los guiones de `Recursos/gpt_web_v11_2026-12-22/` (`luz_piezas.py`, `tallar.py`, `hornacina.py`) y con `herramientas/cuerpo.py`. | No |
| `index.html`, `assets/app.js`, `assets/sitio.css` | Los escribe `construir.py`. | No |
| `calorias/ ejercicios/ rutinas/ atletas/ aprende/ entrenadores/ gimnasios/ planes/ 404.html sitemap.xml` | Las escribe `generar_paginas.py`. | No |

## Cómo actualizarla

1. Edita `fuente/`, `assets/sitio.js` o `datos/`.
2. Añade una entrada arriba del todo en `VERSIONES_WEB` (`fuente/js/9b_paginas.js`): sin prefijo es algo nuevo, `M:` mejora, `A:` arreglo.
3. `python herramientas/construir.py` y **después** `python herramientas/generar_paginas.py` (medio minuto; las páginas llevan la huella de los
   archivos que escribe el primero). Para probar unas pocas: `SOLO="calorias/arroz-blanco/ rutinas/" python herramientas/generar_paginas.py`.
4. Míralo en local: `node herramientas/servir.mjs 8791` → `http://127.0.0.1:8791/nefralis-web/`.
5. `python herramientas/probar.py`: monta la web en Edge y recorre rutinas, sesiones, fichas, Aprende y Deportes. Tiene que salir sin errores.
   `node herramientas/probar_frases.mjs` escribe las frases de `herramientas/frases.txt` (lo que pidieron las personas simuladas) y comprueba qué sale;
   añade ahí cada frase que falle. También recarga la web con un pedido guardado.
   `node herramientas/probar_idioma.mjs` cambia de idioma pulsando el globo; con la dirección pública detrás, prueba la web publicada.
6. Commit y push a `main`. GitHub Pages publica en un par de minutos. Si añades una carpeta de páginas, ponla también en
   `.github/workflows/`: solo se publica lo que está en esa lista.

**Las páginas sueltas no tienen hoja propia.** `herramientas/podar.py` recorta `nefralis.css` a las clases que usan (las lee de `generar_paginas.py`,
`sitio.js` e `i18n.js`), le suma `fuente/sitio.css` y escribe `assets/sitio.css`. Un cambio en un botón o una tabla se hace una vez.

Si la web cambia de dirección, cambia `BASE` en `generar_paginas.py` y en `construir.py`.

## Medir

| Orden | Qué hace |
|---|---|
| `node herramientas/revisar.mjs` | Recorre todas las vistas en escritorio y móvil: errores, desbordes y capturas. |
| `node herramientas/pulsar.mjs` | Pulsa cada botón y avisa de los que no hacen nada. |
| `node herramientas/peso.mjs` | Peso, peticiones, LCP y saltos de página. |

## Datos de la app

- Catálogo: `extraer_catalogo.py`. Alimentos y umbrales: `extraer_nutricion.py`, `ampliar_alimentos.py`, `alimentos_mas.py` (USDA SR Legacy).
  Boxeo, plantillas y novedades: `extraer_app.py datos/extra.json`. Todos leen el proyecto Android sin tocarlo.
  Al publicar una versión de la app, solo las versiones: `extraer_app.py datos/extra.json --novedades` (salen de la pestaña Novedades de la app; sin fecha = «Próximamente»).
- **Platos y alimentos de la web** (de 562 a 2.118, y 2.158 desde el 26/12): `herramientas/alimentos_platos_*.txt` (alimentos del USDA con su nombre exacto),
  `alimentos_familias.txt` (familias enteras: crudo, asado, frito… El formato lo explica `alimentos_familias.py`),
  `alimentos_recetas.txt` (platos calculados con una receta tipo) y `alimentos_ajustes.txt` (retoques). `ampliar_platos.py` los convierte en
  `datos/alimentos_platos.json`; necesita los CSV del USDA (SR Legacy y FNDDS, dominio público).
- **Lo que se vende en España** (26/12/2026: 40 altas y 48 corregidos; 2.158 en total): `herramientas/alimentos_espana.txt` → `ampliar_espana.py` →
  `datos/alimentos_espana.json`. Calorías y macros son la mediana de `datos/super.json` (Open Food Facts, ODbL: hay que citarlo, y la página de cada uno lo hace).
  Después: `i18n_construir.py` de los cinco idiomas, `construir.py`, `generar_paginas.py` y, en la app, `herramientas/alimentos/generar_base.py`.
  **Ojo con el portugués:** las columnas `pt` de esos `.txt` están en portugués europeo y `herramientas/i18n/nombres_platos.json` ya está pasado a
  brasileño a mano. Si se regenera, hay que volver a pasarlo. Para un nombre suelto es mejor tocar `datos/alimentos_platos.json` y apuntarlo en `alimentos_ajustes.txt`.
- **Restaurantes y supermercado** (Calorías): tres pasos, siempre en este orden.
  1. `leer_cadenas.py` lee la información nutricional que publica cada cadena (los PDF se bajan a una carpeta aparte y no se suben) → `datos/cadenas.json`.
     `super.py` filtra la descarga de Open Food Facts (España, con las cuatro cifras y que cuadren) → `datos/super.json`.
  2. `marcas.py` los convierte en lo que carga la web: `assets/datos/cadenas.json`, `super.json` (los 20.000 más escaneados) y `super2.json` (el resto).
     Quita cifras imposibles y pone delante lo más pedido (`ICONOS`). Lo llama también `generar_paginas.py`.
  3. `generar_paginas.py` hace una página por cadena (`/calorias/mcdonalds/`).
  `sitio.js` los busca (`marcas()`, `buscaMarca()`, `DE_MARCA`) y los pide solo cuando alguien escribe. Los nombres de producto no se traducen (`translate="no"`).
  Licencia: Open Food Facts es ODbL; hay que citarlo donde salgan sus datos, y `datos/super.json`, `assets/datos/super.json` y `super2.json` se comparten con
  esa misma licencia (https://opendatacommons.org/licenses/odbl/1-0/). Las marcas son de sus dueños y la web dice que no tiene relación con ellas.
  Domino's, Pizza Hut, Papa John's, Little Caesars, Wendy's, Chick-fil-A y TGI Friday's usan datos del USDA (recetas de Estados Unidos), y su página lo dice.
- **Ejercicios de la web** (gomas, TRX, fitball, en casa, cardio, estiramientos): una línea cada uno en `fuente/js/3a1_catalogo_web.js`.
  **Técnica de los ejercicios de la app**: `datos/tecnica.txt` (una línea por ejercicio; el formato está en su cabecera).
  **Zonas y molestias** del generador: `FOCOS`, `EVITAR` y `CUIDA` en `3_generador.js`.
  **Plantillas de la web**: `fuente/js/3b1_plantillas.js`. **Losas** (qué tipos hay y con qué figura): `EXPL_GRUPOS` en `9y_calorias.js`,
  `MAT_EJ` en `6_ejercicios.js` y `LOSAS_PLAN` en `4c_planes.js`. Las de comida se hacen con Blender en `Recursos/relieves_2026-12-23/`
  (`escenas.py` y después `tallar3d.py`): `p-*.webp` a 480 px, `g-*.webp` a 960 y `f/*.webp` a 300. Las de material y las de Rutinas,
  en `Recursos/figuras_2026-12-24/`: `bash todas.sh <pieza>` (2-7 min cada una) y `python exporta.py ../../Web/assets/luz <pieza>`; los atletas,
  con `bash genera.sh 768 <semilla> <deporte>` (dibujo → estatua; el encargo, en `atletas/prompt.txt` y `x.json`), a 1024 px en `atletas/`, y `atleta_foto.py`.
  Las cabeceras (edificio, escalera, muro de días): `bash escena3d.sh <ancho> <muestras> <salida.png> <escena>[:encuadre] [nueva]`; las figuras, `bash escena.sh <ancho> <alto>
  <encargo> <semilla>`; y `python publica.py` las deja en `assets/luz/` con sus copias para el móvil. No a la vez: cada una usa casi toda la memoria.
  Qué platos llevan figura propia: `PIEZA_NOMBRE` en `generar_paginas.py`. Al cambiarlos: `construir.py`, después `node herramientas/volcar_web.mjs`
  (los deja resueltos en `datos/web.json`) y por último `generar_paginas.py`. Los temas que entiende el campo de Rutinas, en `PIDE_TEMA` (`4b_pedir.js`).
- La web exporta cada día con el formato de `RutinasViewModel.exportarRutinaComoTexto` (`NEFRALIS_RUTINA_V1/Rutina_Name="…"/…`; lunes = 1; el boxeo
  lleva `Rutina_Dinamica=1` y `Rutina_PorTiempos=1`). Si cambia en la app, cambia `diaAApp` y `appADia` en `fuente/js/3b_formatos.js`.
- Los textos de Trainers, Gyms y los planes (`9zb_ecosistema.js`, `9u_entrenadores.js` y `generar_paginas.py`) cuentan lo que hace la app: salen de
  `data/PlanesNefralis.kt`. Cada una tiene su plantilla (`fig` = friso; sin `fig` = tabla). Lo que no existe va aparte y lo dice. Al publicar la versión
  de la app que trae los planes, quita «En pruebas» y «llega con la próxima versión».
- **Gimnasios comprobados:** `python herramientas/gimnasios.py` los trae de Firestore a `assets/gimnasios.json` (y sus logos, a 160 px). Pásalo cada vez que
  compruebes uno, y después `generar_paginas.py`. Con la lista vacía, esa parte no se ve.
- Capturas de La app: `assets/app/*.webp`, sacadas de `Imágenes/Capturas_PlayStore/originales/`. Para cambiar una, sustituye el archivo con el mismo nombre.

## Cuenta de la app

- `fuente/js/9s_cuenta.js` inicia sesión con Firebase en el proyecto de la app (`nefralis-7e999`) y lee los datos del usuario. No crea cuentas. Solo escribe
  en un caso (`9w_entrenador_plan.js`): cuando un entrenador envía un plan o un comentario a su alumno.
- La clave que aparece en ese archivo es la pública de cliente, la misma que va dentro de la app. Lo que protege los datos son las reglas de Firestore.
- El botón de Google aparece solo cuando `solrak06.github.io` está en Firebase → Authentication → Settings → Authorized domains.
- «Ver un ejemplo» pinta el panel con datos inventados y rotulados como ejemplo.
- Las calculadoras guardan en el navegador: `nef_necesidades`, `nef_metaMacros`, `nef_marcas` {id:{kg,reps,t}}. Se avisan con los eventos
  `nef-plato`, `nef-meta`, `nef-marcas`, `nef-fuerza` y `nef-elige`.

## Asistente

`fuente/js/9r_asistente.js`. No usa ningún modelo ni servidor: responde con reglas y con los datos de la propia web. Para enseñarle algo, añade una regla a
`SABE` (expresión regular sobre el texto sin tildes, respuesta y botones).

## Idiomas (es, en, pt, fr, it, de: los de la app)

La web se escribe en español y `assets/i18n.js` la traduce al enseñarla con `assets/i18n/<idioma>.json`: texto tal cual, plantilla con `{n}` para números,
`{x}` para un nombre dentro y trozos separados por ` · `. Los párrafos con negritas o enlaces se traducen enteros, con las etiquetas como `<A>…</A>`.

1. `python herramientas/i18n_recoger.py` y, con la web servida, `python herramientas/i18n_recoger_paginas.py`: apuntan todos los textos que se ven.
2. `python herramientas/i18n_construir.py`: los cruza con `herramientas/i18n/traducciones/<idioma>.json` y con el diccionario de la app (solo lectura). Lo que
   falta queda en `herramientas/i18n/pendiente_<idioma>.json`; tradúcelo, añádelo a `traducciones/partes/<idioma>_NN.json`, pasa `i18n_juntar.py` y repite.
   Esa lista apunta de más: `node herramientas/i18n_pendiente.mjs <salida.json>` pasa cada texto por el motor de verdad y deja solo los que casi seguro faltan
   (los títulos «… : rutina día a día» y las listas con nombres de ejercicios que quedan los compone el motor al enseñarlos).
   Con un idioma como argumento hace solo ese: se pueden lanzar los cinco a la vez. Quita los textos que ya no están en el código y deja la técnica
   de los ejercicios en `<idioma>-tecnica.json`, que se baja al abrir uno.
3. `construir.py` y `generar_paginas.py`.
4. `python herramientas/i18n_comprobar.py <idioma> <n.º>` abre páginas al azar y lista lo que sigue en español;
   `node herramientas/i18n_estados.mjs <salida.json> --lang de` lo hace pulsándolo todo, y `node herramientas/i18n_uso.mjs de` usa cada pantalla (escribe,
   abre fichas, entrena, envía…) y dice qué textos no ha encontrado el traductor: es el que saca los avisos y las frases que se arman por trozos.
   Lo que se traduzca a mano va en `herramientas/i18n/traducciones/partes/<idioma>_NN.json` (con el número siguiente; de la 10 a la 29 no se podan) y luego `i18n_juntar.py`.

El idioma se decide antes de pintar: `?lang=xx`, el elegido (`nef_idioma`) o el del navegador. Las direcciones y el SEO siguen en español.
- La cuenta, entera: `node herramientas/i18n_cuenta.mjs de` pulsa cada pestaña de la cuenta de ejemplo y lista lo que queda sin traducir.

## Dónde se descarga la app

La web todavía no lo dice: falta la dirección. Se pega en `DESCARGA` (final de `fuente/js/9_app.js`), se construye y sale el botón en «La app».

## Nefralis for Athletes

`fuente/js/9zf_atletas.js` y `datos/atletas.json`: 12 deportes, con lo que piden, sus lesiones típicas y sus ejercicios por bloques, todos del catálogo.
Las series salen de la temporada; en «Empezando» se cambian los ejercicios técnicos por otros más fáciles (`facil`). `test_flujo.js` genera las 432
combinaciones. `#atletas=<deporte>` abre ese plan. Los apartados de la barra salen de los `[data-guia]` (`9zz3_guia.js`).

## Seguridad y letras

- `construir.py` calcula la huella de cada `<script>` en línea para la CSP. No uses `onclick=` en el HTML. Las páginas sueltas no llevan código en línea.
- Letras en `assets/fuentes/` (OFL): Jost para títulos y Roboto para el texto.
- Tráiler: `assets/video/trailer.mp4` (vídeo 033 v05). Música «Clash Defiant», Kevin MacLeod, CC BY 4.0, con su crédito en la página.
- Anuncios (AdSense): apagados. Para encenderlos hace falta dominio propio, `ads.txt`, aviso de cookies con consentimiento y cambiar Privacidad.

## La intro en 3D

Composición de Remotion sobre WebGL2 (`intro/src/`, se construye con `node intro/construir.mjs`). Desde la v10 no sale sola: la portada ya se enciende con el busto.
Se ve con `?intro`, y `?intro=4.9` la deja parada en ese segundo.
