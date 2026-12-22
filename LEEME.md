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
| `datos/` | Ejercicios, alimentos, umbrales, boxeo, frases, Aprende y Athletes, sacados de la app. | Con sus extractores |
| `assets/luz/`, `assets/cuerpo/` | Las piezas de mármol de cada sección y la estatua de los músculos (qué va en cada pantalla: `DESIGN.md`). Se hacen con los guiones de `Recursos/gpt_web_v11_2026-12-22/` (`luz_piezas.py`, `tallar.py`, `hornacina.py`) y con `herramientas/cuerpo.py`. | No |
| `index.html`, `assets/app.js`, `assets/sitio.css` | Los escribe `construir.py`. | No |
| `calorias/ ejercicios/ rutinas/ atletas/ aprende/ entrenadores/ gimnasios/ planes/ 404.html sitemap.xml` | Las escribe `generar_paginas.py`. | No |

## Cómo actualizarla

1. Edita `fuente/`, `assets/sitio.js` o `datos/`.
2. Añade una entrada arriba del todo en `VERSIONES_WEB` (`fuente/js/9b_paginas.js`): sin prefijo es algo nuevo, `M:` mejora, `A:` arreglo.
3. `python herramientas/construir.py` y **después** `python herramientas/generar_paginas.py` (unos dos minutos y medio; las páginas llevan la huella de los
   archivos que escribe el primero). Para probar unas pocas: `SOLO="calorias/arroz-blanco/ rutinas/" python herramientas/generar_paginas.py`.
4. Míralo en local: `node herramientas/servir.mjs 8791` → `http://127.0.0.1:8791/nefralis-web/`.
5. `python herramientas/probar.py`: monta la web en Edge y recorre rutinas, sesiones, fichas, Aprende y Athletes. Tiene que salir sin errores.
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
- La web exporta cada día con el formato de `RutinasViewModel.exportarRutinaComoTexto` (`NEFRALIS_RUTINA_V1/Rutina_Name="…"/…`; lunes = 1; el boxeo
  lleva `Rutina_Dinamica=1` y `Rutina_PorTiempos=1`). Si cambia en la app, cambia `diaAApp` y `appADia` en `fuente/js/3b_formatos.js`.
- Los textos de Trainers y Gyms (`9zb_ecosistema.js` y `generar_paginas.py`) son los de `PropuestaScreen.kt`. Son propuestas: no se presentan como hechas.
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
   falta queda en `herramientas/i18n/pendiente_<idioma>.json`; tradúcelo, añádelo a `traducciones/` y repite.
3. `construir.py` y `generar_paginas.py`.
4. `python herramientas/i18n_comprobar.py <idioma> <n.º>` abre páginas al azar y lista lo que sigue en español.

El idioma se decide antes de pintar: `?lang=xx`, el elegido (`nef_idioma`) o el del navegador. Las direcciones y el SEO siguen en español.

## Nefralis for Athletes

`fuente/js/9zf_atletas.js` y `datos/atletas.json`: 12 deportes, con lo que piden, sus lesiones típicas y sus ejercicios por bloques, todos del catálogo.
Las series salen de la temporada; en «Empezando» se cambian los ejercicios técnicos por otros más fáciles (`facil`). `test_flujo.js` genera las 432
combinaciones. `#atletas=<deporte>` abre ese plan.

## Seguridad y letras

- `construir.py` calcula la huella de cada `<script>` en línea para la CSP. No uses `onclick=` en el HTML. Las páginas sueltas no llevan código en línea.
- Letras en `assets/fuentes/` (OFL): Jost para títulos y Roboto para el texto.
- Tráiler: `assets/video/trailer.mp4` (vídeo 033 v05). Música «Clash Defiant», Kevin MacLeod, CC BY 4.0, con su crédito en la página.
- Anuncios (AdSense): apagados. Para encenderlos hace falta dominio propio, `ads.txt`, aviso de cookies con consentimiento y cambiar Privacidad.

## La intro en 3D

Composición de Remotion sobre WebGL2 (`intro/src/`, se construye con `node intro/construir.mjs`). Desde la v10 no sale sola: la portada ya se enciende con el busto.
Se ve con `?intro`, y `?intro=4.9` la deja parada en ese segundo.
