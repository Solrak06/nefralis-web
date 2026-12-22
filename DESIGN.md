# Nefralis web · sistema de diseño (v10 «Luz rasante», 21/12/2026; «La sala», 22/12/2026)

Elegida por el usuario entre tres maquetas, con una condición: que se vea como la app. «La sala» la eligió después, también entre
tres, porque las pantallas interiores se quedaban «demasiado simples» al lado de la portada. Este archivo manda sobre el código.

## La idea en una frase
La web está tallada en la misma piedra que la app, a oscuras, y **la luz señala lo que importa**.

- **Mundo:** una sala de esculturas de noche. Losa de mármol gris, relieve, un foco que se mueve.
- **Carácter:** sobrio, firme, preciso.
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

Proteína, hidratos y grasa llevan los colores de la app, y solo en sus barras y puntos. Ningún degradado de un color a otro. La luz
es una imagen, no un `gradient`.

## Letra
- **Jost** (OFL, propia en `assets/fuentes/`): titulares y cifras grandes. Tiene las proporciones de las capitales talladas.
- **Roboto**: todo lo demás. Es la de la app, y sus cifras alinean en las tablas.
- Escala: 14 · 16 · 18 · 22 · 30 · 44 · 64 · 96. Ninguna otra. Pesos 400, 500 y 600.
- Frases en minúscula normal. Sin antetítulos, sin mayúsculas espaciadas (salvo la palabra NEFRALIS del logo), sin titulares de dos
  colores.

## Espacio y forma
- Múltiplos de 4. Dentro de un grupo, 8–24; entre grupos, 40–64; entre secciones, 96–160.
- Radios: 6 (controles pequeños), 12 (campos, botones y tarjetas, el de la app) y el círculo. Ninguno más.
- Las listas van en filas con raya, no en tarjetas. Una tarjeta solo existe si se toca entera o si agrupa controles.
- Ancho máximo 1240 px; texto, 68 caracteres.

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
| Calorías, alimentos, rankings | `bodegon`: ánfora, pan, pescado, uvas |
| Ejercicios, fichas, músculos | la estatua (`assets/cuerpo/`): el músculo elegido se enciende y, si está detrás, se da la vuelta |
| Rutinas | `rutinas` al crear, `entrenar` al entrenar, `historial` en Historial |
| Athletes | doce metopas (`m-<deporte>`); al elegir una, su relieve grande (`g-<deporte>`) |
| La app | `hornacina`: un nicho de piedra con las capturas reales en el móvil |
| Aprende · Precios y 404 · Marca, Taller y 1RM | `aprende` · `historial` · `entrenar` |

- **La luz es un dato.** En la estatua, más luz es más series o más fuerza; en las metopas, la encendida es la tuya. Nunca se
  enciende algo por adorno.
- Una pieza por pantalla. La pieza nunca queda debajo de un texto largo ni de un campo; por debajo de 1.100 px se aparta y en el
  móvil va en su propia franja, bajo el título.
- Se funde con `--bg` con máscaras, nunca con un velo encima. Misma piedra, misma luz (arriba a la izquierda) y mismo filete frío.
- Peso: hasta 65 KB cada pieza (con copia `-m` de 800 px para el móvil), 25 KB cada metopa. La cabecera precarga solo la pieza de la
  sección por la que se entra (`PRECARGA` en `construir.py`), y su hueco existe en el HTML antes de que llegue el código. `alt=""`: es decorado, el nombre ya está en el título.
- Privacidad y Versiones no llevan pieza: son para leer.

Datos con forma: los macros son **una barra** de tres colores (`.macros`), la semana son **siete piedras** (`.semana7`) y la cifra
que importa va grande en Jost.

## Movimiento
- Una curva (`--ease: cubic-bezier(.2,.7,.2,1)`) y dos tiempos: 160 ms (respuesta) y 420 ms (cambio).
- Una sola entrada: la luz se enciende en la portada. Nada aparece al deslizar; todo está visible desde el principio.
- Con «reducir movimiento», nada se mueve.

## Marco
- Cabecera: logo, 5 secciones (Calorías, Ejercicios, Rutinas, Athletes, La app), idioma, buscar y Entrar. Lo demás, en el pie.
- La misma cabecera, la misma barra inferior y el mismo pie en la web y en las 1.138 páginas sueltas.
- Nada flota encima del contenido.

## No se hace
Antetítulos, rejillas de tarjetas iguales, etiquetas flotantes sobre el móvil, haces, partículas, brillos, cristal, dos piezas en la misma pantalla, desplegables para
esconder ruido, cifras de ejemplo presentadas como tuyas, «gratis» o «en Google Play» sin confirmar.
