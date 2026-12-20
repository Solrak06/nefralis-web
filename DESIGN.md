# Nefralis web · sistema de diseño (v9.0, 20/12/2026)

Dirección elegida por el usuario: **A · «Como dentro de la app»**. La web se diseña a partir de la app Android
(`AndroidStudioProjects/Nefralis`: `ui/theme/Theme.kt`, `data/ColorTema.kt`, `res/drawable-nodpi/`) y sus capturas.
Capa CSS: `fuente/styles_v90_app.css` (la SPA) y el bloque «v9.0» al final de `assets/sitio.css` (las páginas sueltas).

## Tokens
| Papel | Valor | De la app |
|---|---|---|
| Fondo | `#0E0F11` | `FondoOscuro` |
| Barra / superficie | `#15171A` | `SuperficieOscura` |
| Tarjeta | `rgba(28,30,34,.9)` sobre la foto | `TarjetaOscura #1C1E22` |
| Texto / tenue / borde | `#E7E8EA` / `#BCC0C6` / `#6C7075` | `TextoClaro`, `TextoTenue`, `BordeOscuro` |
| Acento (uno) | `#4AA6C4` con texto `#00212B` | `primary` / `onPrimary` (AUTOMATICO, oscuro) |
| Seleccionado | `#0E3A47` con texto `#BEE7F1` | `primaryContainer` / `onPrimaryContainer` |
| Escalones | oro `#E0A75E` | solo para escalones y logros |

- **Letra:** Manrope (local, OFL). Títulos en mayúsculas, 800, espaciado .08–.14em; la marca a .2em. Sin serif.
- **Radios:** botones y segmentos en cápsula; tarjetas 16 px; campos 10 px.
- **Movimiento:** una entrada corta del héroe (0,6 s) y respuestas al tocar. Nada en bucle.

## Reglas
1. **Fondo:** la foto en gris de la app (por defecto `assets/fondos/estatua.webp`) a pantalla completa con un velo
   oscuro (más denso a la izquierda en escritorio, donde va el texto). La persona puede cambiarla en el panel de fondos.
2. **Cabecera de pantalla:** nombre de la pantalla pequeño y muy espaciado encima de un título grande en mayúsculas
   (en Inicio: «INICIO» / «NEFRALIS»), como la app.
3. **Etiqueta de sección:** cápsula oscura con barra cian de 3 px a la izquierda (`.etq-app`, y los `h2` de las
   secciones siguientes). Es la «| SERIES» de la app.
4. **Firma:** silueta blanca de la app (`assets/siluetas/*.webp`) como marca de agua al 8–13 % en la esquina inferior
   derecha de las tarjetas clave. Cada tarjeta, la suya y siempre la misma: calorías → nutrición, ejercicios →
   entrenamiento, rutinas → calendario, plato → ánfora, objetivo → peso, nivel → laurel, perfil → busto,
   planes → casco, principios → búho, guías → biblioteca, 1RM → récord. **No** en botones, filas ni listas.
5. **Material real:** capturas de la app en el teléfono de CSS; las fotos de fondo de la app sin personajes con
   derechos (sí: estatua, Partenón, Olimpia, mar Egeo, amanecer espartano, biblioteca, cosmos; no: Guts, Ali,
   boxeador manga, Vegeta, Rock Lee, Ippo…).

## No se hace
Serif clásica, texto con degradado, brillos, partículas, vídeo de fondo, rejillas de tarjetas iguales sin jerarquía,
más de un acento, siluetas por todas partes (solo en las tarjetas de la regla 4).
