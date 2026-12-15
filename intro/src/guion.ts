/* Dónde está cada cosa en cada segundo: encuadre, cámara, brasa y las piezas de la marca.
   Unidades del mundo: el suelo es y = 0 y la marca vive en el plano z = 0, que al final queda de frente a la cámara. */
import { Easing } from 'remotion';
import { BUSTO, ATLAS, NOMBRE } from './piezas';
import { T, claves, lim, mez, suave, tramo } from './tiempos';

export type V3 = [number, number, number];
/** Destinos en la web, en píxeles CSS de la ventana. Sin destino, la pieza se desvanece en su sitio. */
export type Metas = {
  busto?: { x: number; y: number; w: number; h: number } | null;
  nombre?: { x: number; base: number; em: number } | null;
  rombo?: { x: number; y: number; lado: number; linea: number } | null;
  lema?: { x: number; base: number; em: number } | null;
};
export type Plano = ReturnType<typeof plano>;

export const CAMPO = 30 * Math.PI / 180;                       // campo de visión vertical
const ANCHO_EM = NOMBRE.x1 - NOMBRE.x0;
const ARTE = (ATLAS.busto - 2 * BUSTO.margen) / ATLAS.busto;   // del recuadro del atlas, lo que ocupa el busto

export function plano(W: number, H: number) {
  const alto = W / H < .8;
  const nAncho = alto ? 2.95 : 3.95, bAlto = alto ? 2.12 : 1.96;
  const vis = alto ? Math.max(nAncho / .84 * H / W, 4.7) : Math.max(4.75, nAncho / .8 * H / W);   // altura visible en z = 0
  const em = nAncho / ANCHO_EM, cap = em * NOMBRE.cap, nBase = .035;
  const bCy = nBase + cap + (alto ? .2 : .17) + bAlto / 2;
  return {
    W, H, alto, vis, em, nBase, nAncho, yc: alto ? .86 : 1.0,
    nx: -nAncho / 2 - NOMBRE.x0 * em,                          // origen de la N
    nMedio: nBase + cap / 2, bCy, bAlto, bCaja: bAlto / ARTE,  // bCaja: alto del recuadro entero
    bx: .05, rombo: nBase - (alto ? .2 : .235), lema: nBase - (alto ? .5 : .6), lemaEm: alto ? .33 : .36,
    columnas: alto ? 1.95 : 3.15,
  };
}

export const GOLPES: V3[] = [[-.36, 2.02, .43], [.5, 1.16, .43], [.02, 1.66, .3]];

// ───────── cámara ─────────
const tiembla = (t: number, t0: number, a: number, cae: number) => t < t0 ? 0 : a * Math.exp(-(t - t0) * cae);
export function camara(t: number, L: Plano) {
  const D = L.vis / (2 * Math.tan(CAMPO / 2));
  const ac = claves(t, [[0, -.3], [T.golpe1, -.2], [T.golpe2, .1], [T.cae, .2], [T.golpe3 + .5, .27], [T.golpe3 + .85, .12], [T.nombre + .12, 0]]);
  const di = D * claves(t, [[0, 1.2], [T.golpe1, 1.1], [T.golpe2, 1.0], [T.cae, .88], [T.golpe3, .92], [T.golpe3 + .5, 1.0], [T.nombre + .1, 1.035], [T.sale, .985]]);
  const ey = claves(t, [[0, L.yc * .62], [T.golpe2, L.yc * .8], [T.cae, L.yc * 1.05], [T.golpe3 + .5, L.yc * .7], [T.nombre + .12, L.yc]]);
  const ty = claves(t, [[0, L.yc + .62], [T.golpe1, L.yc + .42], [T.golpe2, L.yc + .42], [T.cae, L.yc + .62], [T.golpe3 + .5, L.yc + .5], [T.nombre + .12, L.yc]]);
  const a = tiembla(t, T.golpe1, .05, 8) + tiembla(t, T.golpe2, .06, 8) + tiembla(t, T.golpe3, .17, 6.5) + tiembla(t, T.rombo, .012, 9);
  const s = t * 60, sx = a * (Math.sin(s * 1.31) + .5 * Math.sin(s * 2.17 + 1)), sy = a * (Math.cos(s * 1.57 + 2) + .5 * Math.sin(s * 2.63));
  const golpe = tiembla(t, T.golpe1, .22, 7) + tiembla(t, T.golpe2, .24, 7) - tiembla(t, T.golpe3, .5, 5);   // el empujón de cada golpe
  const d = di - golpe;
  const eye: V3 = [Math.sin(ac) * d + sx, ey + sy, Math.cos(ac) * d], tar: V3 = [sx * .6, ty + sy * .6, 0];
  return { eye, tar, giro: a * .12 * Math.sin(s * .9), k: L.H / (2 * d * Math.tan(CAMPO / 2)) };   // k: píxeles CSS por unidad en z = 0
}

// ───────── la brasa ─────────
const bez = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => {
  const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [0, 1, 2].map((i) => a[i] * w[0] + b[i] * w[1] + c[i] * w[2] + d[i] * w[3]) as V3;
};
const recta = (a: V3, b: V3, u: number): V3 => [mez(a[0], b[0], u), mez(a[1], b[1], u), mez(a[2], b[2], u)];
const caida = Easing.in(Easing.poly(3.2)), rebote = Easing.bezier(.12, .62, .5, 1), vuelo = Easing.bezier(.45, 0, .55, 1);
export function brasa(t: number, L: Plano): V3 {
  const [g1, g2, g3] = GOLPES, alta: V3 = [0, 3.36, .75], arriba: V3 = [.06, L.alto ? 3.7 : 3.42, 1.5];
  const n0: V3 = [-L.nAncho / 2 - .35, L.nMedio + .02, .3], n1: V3 = [L.nAncho / 2 + .18, L.nMedio, .3], r: V3 = [0, L.rombo, .02];
  const ini = T.golpe1 - .19;
  if (t < ini) return [alta[0], alta[1] + Math.sin(t * 3.1) * .025 + .16 * suave(ini - .24, ini, t), alta[2]];
  if (t < T.golpe1) return recta([alta[0], alta[1] + .16, alta[2]], g1, caida((t - ini) / .19));
  if (t < T.golpe2) return bez(g1, [-1.9, 2.75, 2.3], [2.3, 3.0, 2.1], g2, vuelo(tramo(T.golpe1, T.golpe2, t)));
  if (t < T.carga) return bez(g2, [2.3, .85, 2.2], [1.2, arriba[1] + .3, 2.0], arriba, rebote(tramo(T.golpe2, T.carga, t)));
  if (t < T.cae) return [arriba[0], arriba[1] + .12 * suave(T.carga, T.cae, t), arriba[2]];
  if (t < T.golpe3) return recta([arriba[0], arriba[1] + .12, arriba[2]], g3, caida(tramo(T.cae, T.golpe3, t)));
  const a = T.golpe3 + .5, detras: V3 = [.12, 1.95, -.75];
  if (t < a) return recta(g3, detras, Easing.out(Easing.cubic)(tramo(T.golpe3, a, t)));      // detrás del busto: contraluz
  if (t < T.nombre) return bez(detras, [.9, 3.5, -.6], [-L.nAncho / 2 - 1.0, 2.6, 1.4], n0, vuelo(tramo(a, T.nombre, t)));
  if (t < T.nombreFin) { const u = tramo(T.nombre, T.nombreFin, t); return [mez(n0[0], n1[0], u), n0[1] + Math.sin(u * Math.PI * 5) * .05, .3]; }
  if (t < T.rombo) return bez(n1, [n1[0] + .55, L.nMedio - .12, .5], [.75, L.rombo + .55, .5], r, Easing.bezier(.3, .1, .7, 1)(tramo(T.nombreFin, T.rombo, t)));
  return r;
}
const destello = (t: number, t0: number, a: number, cae: number) => t < t0 ? 0 : a * Math.exp(-(t - t0) * cae);
/** Cuánto alumbra. */
export const fuerza = (t: number) =>
  claves(t, [[0, .12], [.5, .9], [T.golpe1 - .25, 1], [T.golpe2, 1.1], [T.carga, 1.3], [T.cae, 1.9], [T.golpe3, 1.9], [T.golpe3 + .5, 1.6], [T.nombre, 1.15], [T.nombreFin, 1.1], [T.rombo, .95], [T.rombo + .8, .42], [T.sale, .4], [T.sale + .3, 0]])
  + destello(t, T.golpe1, 2.6, 9) + destello(t, T.golpe2, 3, 9) + destello(t, T.golpe3, 6, 5) + destello(t, T.rombo, 2.6, 7);
/** Tamaño de la bola de luz (0 cuando ya es el rombo o está dentro de la piedra). */
export const cuerpo = (t: number) =>
  claves(t, [[0, .15], [.45, 1], [T.carga, 1], [T.cae, 1.75], [T.golpe3, 1.9], [T.golpe3 + .5, 1.2], [T.nombre, 1], [T.nombreFin, .9], [T.rombo - .02, .8], [T.rombo + .22, 0]]);

// ───────── las piezas: en el mundo hasta que salen; después, viajan a su sitio en la web ─────────
const VIAJE = Easing.bezier(.66, 0, .12, 1), VIAJE_ALTO = Easing.bezier(.74, 0, .2, 1);
export type Pieza = { x: number; y: number; esc: number; plano: number; alfa: number };

export function piezas(t: number, L: Plano, k: number, m: Metas | null) {
  const e = t - T.sale, dur = T.llega - T.sale;
  const u = VIAJE(lim((e - .04) / (dur - .04))), v = VIAJE_ALTO(lim((e - .04) / (dur - .04)));
  const X = (px: number) => (px - L.W / 2) / k, Y = (py: number) => L.yc - (py - L.H / 2) / k;
  const nada = 1 - suave(0, .32, e), posa = 1 - tramo(dur + .02, dur + .16, e);
  const va = (x: number, y: number, esc: number, d: { x: number; y: number; esc: number } | null): Pieza =>
    d ? { x: mez(x, d.x, u), y: mez(y, d.y, v), esc: mez(esc, d.esc, u), plano: suave(.1, .9, u), alfa: e > 0 ? posa : 1 }
      : { x, y, esc, plano: 0, alfa: e > 0 ? nada : 1 };
  const b = m?.busto, n = m?.nombre, r = m?.rombo;
  return {
    busto: va(L.bx, L.bCy, L.bCaja, b ? { x: X(b.x + b.w / 2), y: Y(b.y + b.h / 2), esc: b.h / ARTE / k } : null),
    nombre: va(L.nx, L.nBase, L.em, n ? { x: X(n.x), y: Y(n.base), esc: n.em / k } : null),
    rombo: {
      ...va(0, L.rombo, .062, r ? { x: X(r.x), y: Y(r.y), esc: r.lado * Math.SQRT1_2 / k } : null),
      izq: mez(L.nAncho * .34, 0, u) * Easing.out(Easing.cubic)(tramo(T.rombo, T.rombo + .55, t)),
      der: mez(L.nAncho * .34, r ? r.linea / k : L.nAncho * .34, u) * Easing.out(Easing.cubic)(tramo(T.rombo, T.rombo + .55, t)),
    },
  };
}

/** El lema va en vectorial (HTML): su sitio en píxeles CSS. */
export function lema(t: number, L: Plano, k: number, m: Metas | null, anchoEm: number) {
  const e = t - T.sale, dur = T.llega - T.sale;
  const u = VIAJE(lim((e - .04) / (dur - .04))), v = VIAJE_ALTO(lim((e - .04) / (dur - .04)));
  const em = L.lemaEm * k, x = L.W / 2 - anchoEm * em / 2, base = L.H / 2 - (L.lema - L.yc) * k, d = m?.lema;
  return d ? { x: mez(x, d.x, u), base: mez(base, d.base, v), em: mez(em, d.em, u), alfa: e > 0 ? 1 - tramo(dur + .02, dur + .16, e) : 1 }
    : { x, base, em, alfa: e > 0 ? 1 - suave(0, .3, e) : 1 };
}
