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
  lee `users/{uid}` y `users/{uid}/sesiones`. **Solo lee**: no escribe nada en la cuenta. No crea cuentas (eso se hace en la app).
- La clave que aparece en ese archivo es la clave pública de cliente de Firebase, la misma que va dentro de la app.
  No es un secreto: lo que protege los datos son las reglas de Firestore (`firestore.rules` del proyecto de la app).
- Para que funcione «Continuar con Google» en la web hay que añadir el dominio `solrak06.github.io` en
  Firebase → Authentication → Settings → Authorized domains. El acceso con correo y contraseña no lo necesita.
- «Ver un ejemplo» pinta el panel con datos inventados y rotulados como ejemplo.

## Asistente (desde la v5.0)

`fuente/js/9r_asistente.js`. No usa ningún modelo ni servidor: responde con reglas y con los datos de la propia web
(catálogo y fichas, glosario, principios, guías, planes, herramientas) y, con la sesión iniciada, con tus sesiones.
Para enseñarle algo nuevo, añade una regla a `SABE` (expresión regular sobre el texto sin tildes, respuesta y botones).

## Portada

El vídeo de fondo es `assets/video/presentacion.mp4` (los 7,5 primeros segundos de
`videos/001_presentacion/exports/presentacion.mp4`, sin audio y sin la tarjeta final) y su póster `presentacion.jpg`.
Redes y últimos vídeos: constantes `REDES` y `VIDEOS` en `fuente/js/9q_epico.js` (Instagram está sin enlace).

## Desde la v5.1

- **Mapa muscular** (`fuente/js/9e_mapa.js`): estatua de mármol. Se dibuja media figura y se refleja; cada zona es `[músculo, forma, central]`.
- **Muelle** (`9t_muelle.js`): barra fija abajo a la derecha. YouTube, TikTok y Google Play abren una vista previa antes de salir.
  Cuando la ficha de Google Play sea pública, pon su dirección en `PLAY.url` y `publicada:true`. Instagram aparece solo si tiene `url` en `REDES`.
  TikTok no deja leer la lista de vídeos desde fuera: su vista previa usa las mismas miniaturas de `VIDEOS`.
- **Entrenadores** (`9u_entrenadores.js`): describe el Modo Entrenador Personal de la app y, con la cuenta de un entrenador, lista sus alumnos (`users/{uid}/alumnos`) y sus sesiones.
- **Mi cuenta** (`9s_cuenta.js`): pestañas Resumen, Sesiones, Marcas, Músculos, Amigos y Entrenador. Lee además `friends`, `alumnos`, `mentores` y `planNutricionAsignado`. Sigue siendo solo lectura.
- Después de publicar, comprueba que GitHub no ha servido archivos vacíos (compara tamaños con `curl`).
