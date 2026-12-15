/* La piedra: el bloque partido en esquirlas (Voronoi), su caída precalculada, los cascotes, las chispas, el polvo
   y las placas en que se rompe la oscuridad al final. Todo sale de una semilla fija: siempre es la misma piedra. */
import { GOLPES, V3 } from './guion';
import { T } from './tiempos';

type P2 = [number, number];
export function dado(semilla: number) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Celdas de Voronoi recortadas al contorno convexo. `corte[i]` dice si el lado i→i+1 es de rotura o del contorno. */
function celdas(sem: P2[], contorno: P2[]) {
  return sem.map((s, i) => {
    let pol = contorno.map((p) => ({ p, corte: false }));
    sem.forEach((o, j) => {
      if (i === j || pol.length < 3) return;
      const mx = (s[0] + o[0]) / 2, my = (s[1] + o[1]) / 2, dx = o[0] - s[0], dy = o[1] - s[1];
      const lado = (p: P2) => (p[0] - mx) * dx + (p[1] - my) * dy;
      const sal: typeof pol = [];
      pol.forEach((a, k) => {
        const b = pol[(k + 1) % pol.length], la = lado(a.p), lb = lado(b.p);
        const x = () => { const u = la / (la - lb); return [a.p[0] + (b.p[0] - a.p[0]) * u, a.p[1] + (b.p[1] - a.p[1]) * u] as P2; };
        if (la <= 0) { sal.push(a); if (lb > 0) sal.push({ p: x(), corte: true }); }
        else if (lb <= 0) sal.push({ p: x(), corte: a.corte });
      });
      pol = sal;
    });
    return pol.filter((a, k) => { const b = pol[(k + 1) % pol.length]; return Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) > 1e-4; });
  }).filter((p) => p.length > 2);
}
/** Parte cada lado en trozos y los tuerce con un ruido fijo: la celda vecina recibe el mismo quiebro y encajan. */
const quiebro = ([x, y]: P2, a: number): P2 => [
  x + a * (Math.sin(y * 8.7 + x * 3.1) * .5 + Math.sin(y * 23.3 - x * 14.9 + 1.7) * .34 + Math.sin(y * 47.1 + x * 31.7) * .2),
  y + a * (Math.sin(x * 7.9 - y * 2.7 + .8) * .5 + Math.sin(x * 21.1 + y * 17.3) * .34 + Math.sin(x * 43.9 - y * 37.3 + 2) * .2)];
function quebrada(pol: { p: P2; corte: boolean }[], c: P2, trozos: number, a: number, suelo = -9) {
  return pol.flatMap((o, i) => {
    const b = pol[(i + 1) % pol.length].p, d = distLado(c, o.p, b), l = Math.hypot(b[0] - o.p[0], b[1] - o.p[1]) || 1, ne: P2 = [(b[1] - o.p[1]) / l, (o.p[0] - b[0]) / l];
    return Array.from({ length: trozos }, (_, k) => { const u = k / trozos, p: P2 = [o.p[0] + (b[0] - o.p[0]) * u, o.p[1] + (b[1] - o.p[1]) * u], q = quiebro(p, a); if (p[1] <= suelo + .001) q[1] = suelo; return { p: q, corte: o.corte, d, ne }; });
  });
}
const medio = (pol: { p: P2 }[]): P2 => {
  let A = 0, x = 0, y = 0;
  pol.forEach(({ p: a }, k) => { const b = pol[(k + 1) % pol.length].p, c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; });
  return [x / (3 * A), y / (3 * A)];
};
const distLado = (p: P2, a: P2, b: P2) => Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);

export const CONTORNO: P2[] = [[-1.2, 0], [1.17, 0], [1.25, .7], [1.2, 1.75], [1.08, 2.55], [.72, 2.9], [.05, 3.0], [-.62, 2.9], [-1.04, 2.6], [-1.19, 1.9], [-1.27, .85]];
const FONDO = .43;
/** Relieve tosco de la cara: nunca por debajo de lo que sobresale el busto. */
const tosco = (x: number, y: number) => {
  const cresta = (q: number) => 1 - 2 * Math.abs(Math.sin(q));          // aristas donde se cruzan dos golpes de cincel
  const n = cresta(x * 1.5 + y * .9 + .4) * .42 + cresta(x * 1.1 - y * 1.9 + 1.3) * .40 + cresta(x * 3.3 + y * 2.1 + 2) * .2 + Math.sin(x * 4.2 - y * 5.3) * .14;
  let borde = 9; CONTORNO.forEach((a, k) => { if (k) borde = Math.min(borde, distLado([x, y], a, CONTORNO[(k + 1) % CONTORNO.length])); });
  return FONDO + n * .06 - .2 * Math.exp(-borde * 6);
};
const une = (a: number[], b: number[], u: number) => { const c = a.map((q, i) => q * (1 - u) + b[i] * u), l = Math.hypot(...c) || 1; return c.map((q) => q / l); };
const nTosca = ([x, y]: V3) => { const h = .02, k = 1.35; return une([(tosco(x - h, y) - tosco(x + h, y)) / (2 * h) * k, (tosco(x, y - h) - tosco(x, y + h)) / (2 * h) * k, 1], [0, 0, 1], 0); };

/** 12 números por vértice: posición en reposo (3), normal (3), centro (3), esquirla, distancia al borde, dentro. */
export function bloque() {
  const r = dado(41), v: number[] = [], cen: V3[] = [], radio: number[] = [], masa: number[] = [];
  const capa = (n: number, cerca: number, z0: number, z1: number, cara: 1 | -1) => {
    const sem: P2[] = [];
    let k = 0;
    while (sem.length < n && k++ < 4000) {
      const g = GOLPES[sem.length % 3], junto = sem.length < cerca;
      const p: P2 = junto ? [g[0] + (r() - .5) * 1.0, g[1] + (r() - .5) * 1.0] : [(r() - .5) * 2.5, r() * 3];
      if (sem.every((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) > (junto ? .17 : .3))) sem.push(p);
    }
    celdas(sem, CONTORNO).forEach((lisa) => {
      const c2 = medio(lisa), pol = quebrada(lisa, c2, 4, cara > 0 ? .042 : .03, 0), id = cen.length, c: V3 = [c2[0], c2[1], (z0 + z1) / 2];
      const tri = (a: V3, b: V3, d: V3, ba: number, bb: number, bd: number, dentro: number, guia?: (p: V3) => number[], peso = .8) => {
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        let n3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(n3[0], n3[1], n3[2]) || 1; n3 = n3.map((q) => q / l);
        ([[a, ba], [b, bb], [d, bd]] as const).forEach(([p, bo]) => v.push(p[0], p[1], p[2], ...(guia ? une(n3, guia(p), peso) : n3), c[0], c[1], c[2], id, bo, dentro));
      };
      // cara vista: centro, anillo intermedio y borde, cada uno con su altura → facetas de cincel
      const zc = (x: number, y: number, tosca = 1) => cara > 0 ? tosco(x, y) + (r() - .5) * .014 * tosca : z0 - .02 * r();
      const zb = (x: number, y: number) => cara > 0 ? tosco(x, y) : z0;
      const ext = pol.map(({ p }) => [p[0], p[1], zb(p[0], p[1])] as V3);
      const med = pol.map(({ p }) => { const x = c2[0] + (p[0] - c2[0]) * .6, y = c2[1] + (p[1] - c2[1]) * .6; return [x, y, zc(x, y)] as V3; });
      const cc: V3 = [c2[0], c2[1], zc(c2[0], c2[1], 1.4)], n = pol.length;
      // por dentro la esquirla se estrecha y queda torcida, como la piedra rota; por fuera sigue el contorno del bloque
      const enc = .42 + r() * .4, ox = (r() - .5) * .12, oy = (r() - .5) * .12, zi = cara > 0 ? z0 : z1, hon = (zi === z0 ? 1 : -1) * .26;
      const int = pol.map(({ p }, i) => { const fuera = !pol[i].corte || !pol[(i + n - 1) % n].corte, e = fuera ? 1 : enc * (.93 + r() * .14); return fuera ? [p[0], p[1], zi] as V3 : [c2[0] + (p[0] - c2[0]) * e + ox, c2[1] + (p[1] - c2[1]) * e + oy, zi + hon * r() * r()] as V3; });
      const ci = int.reduce((s, q) => s.map((g, e) => g + q[e] / n) as V3, [0, 0, 0] as V3);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, d = pol[i].d, b0 = pol[i].corte ? 0 : d;
        const f = (a: V3, b: V3, e: V3, x: number, y: number, z: number) => cara > 0 ? tri(a, b, e, x, y, z, 0, nTosca) : tri(a, e, b, x, z, y, 0);
        f(cc, med[i], med[j], d, d * .4, d * .4);
        f(med[i], ext[i], ext[j], d * .4, b0, b0); f(med[i], ext[j], med[j], d * .4, b0, d * .4);
        // costados y trasera
        const a = int[i], b = int[j], q = pol[i].corte ? 1 : 0, s = cara > 0, bulto = q ? r() * .022 : 0, ne = [pol[i].ne[0], pol[i].ne[1], q ? (s ? -.35 : .35) : 0], gu = () => ne;
        const me = [0, 1, 2].map((e) => (a[e] + b[e] + ext[i][e] + ext[j][e]) / 4) as V3; me[0] += (me[0] - c2[0]) * bulto * 2; me[1] += (me[1] - c2[1]) * bulto * 2;
        const lados: [V3, V3][] = [[ext[i], a], [a, b], [b, ext[j]], [ext[j], ext[i]]];
        lados.forEach(([p1, p2]) => s ? tri(me, p1, p2, 9, 9, 9, q, gu, .72) : tri(me, p2, p1, 9, 9, 9, q, gu, .72));
        if (s) tri(ci, b, a, 9, 9, 9, 1); else tri(ci, a, b, 9, 9, 9, 1);
      }
      cen.push(c); radio.push(Math.min(.34, pol.reduce((s, { p }) => s + Math.hypot(p[0] - c2[0], p[1] - c2[1]), 0) / n)); masa.push(n);
    });
  };
  capa(44, 24, 0, FONDO, 1);
  capa(20, 0, -FONDO, 0, -1);
  return { datos: new Float32Array(v), vertices: v.length / 12, cen, radio };
}

/* ── caída de las esquirlas: simulada una vez y guardada como textura (posición y giro por paso) ── */
export const PASO_SIM = 1 / 90, PASOS = 216;
export function caida(cen: V3[], radio: number[]) {
  const n = cen.length, tex = new Float32Array(n * 2 * PASOS * 4), r = dado(977), foco: V3 = [.02, 1.58, -.5];
  cen.forEach((c, i) => {
    const p = [...c], d = c.map((q, k) => q - foco[k]), l = Math.hypot(d[0], d[1], d[2] * 1.2);
    const v = 3.1 + 2.2 * r() + 1.2 / (.35 + l), delante = c[2] > 0;
    const vel = [d[0] / l * v * 1.35 + (r() - .5) * .9, d[1] / l * v * .95 + 1.5 + r() * 1.3, delante ? Math.abs(d[2] / l) * v * 1.1 + r() * 2.2 : -1.4 - r() * 3.2];
    if (delante && i % 9 === 4) { vel[0] *= .9; vel[1] = 1.4 + r(); vel[2] = 10.5 + r() * 3; }        // estas pasan rozando la cámara
    const w = [(r() - .5) * 11, (r() - .5) * 11, (r() - .5) * 9]; let q = [0, 0, 0, 1]; const alto = radio[i] * .55;
    for (let s = 0; s < PASOS; s++) {
      const o = (s * n * 2 + i * 2) * 4; tex.set([p[0], p[1], p[2], 0, q[0], q[1], q[2], q[3]], o);
      const sub = 2, h = PASO_SIM / sub;
      for (let k = 0; k < sub; k++) {
        vel[1] -= 9.8 * h; for (let e = 0; e < 3; e++) p[e] += vel[e] * h;
        if (p[1] < alto && vel[1] < 0) { p[1] = alto; vel[1] *= -.28; vel[0] *= .72; vel[2] *= .72; w[0] = w[0] * .6 + vel[2] * 1.2; w[1] *= .6; w[2] = w[2] * .6 - vel[0] * 1.2; if (Math.abs(vel[1]) < .5) { vel[1] = 0; w[0] *= .5; w[1] *= .5; w[2] *= .5; } }
        const [x, y, z, u] = q, a = w[0] * h / 2, b = w[1] * h / 2, c3 = w[2] * h / 2;
        q = [x + a * u + b * z - c3 * y, y + b * u + c3 * x - a * z, z + c3 * u + a * y - b * x, u - a * x - b * y - c3 * z];
        const m = Math.hypot(q[0], q[1], q[2], q[3]); q = q.map((g) => g / m);
      }
    }
  });
  return { tex, ancho: n * 2, alto: PASOS };
}

/* ── cascotes: 11 números → origen, velocidad, nacimiento, giro, tamaño, azar ×2 ── */
export function cascotes() {
  const r = dado(5), v: number[] = [], golpe = (g: V3, t0: number, n: number, f: number, abre: number) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, b = Math.sqrt(r());
      v.push(g[0] + (r() - .5) * .34 * abre, g[1] + (r() - .5) * .34 * abre, g[2] + (abre > 1 ? -.3 * r() : -.02), Math.cos(a) * b * f * 1.1, Math.sin(a) * b * f + f * .35, (.35 + r()) * f * .9, t0, 6 + r() * 16, (.012 + .04 * r() ** 2.2) * (abre > 1 ? 1.45 : 1), r(), r());
    }
  };
  golpe(GOLPES[0], T.golpe1, 46, 2.3, 1); golpe(GOLPES[1], T.golpe2, 56, 2.6, 1); golpe(GOLPES[2], T.golpe3, 230, 5.2, 4.2);
  return new Float32Array(v);
}

/* ── chispas: 10 números → origen, velocidad, nacimiento, vida, grosor, azar ── */
export function chispas(romboY: number) {
  const r = dado(19), v: number[] = [];
  const golpe = (g: V3, t0: number, n: number, f: number, z: number, vida: number) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, b = r() ** .6, h = f * (.25 + r() ** 1.6 * 1.1);
      v.push(g[0], g[1], g[2], Math.cos(a) * b * h, Math.sin(a) * b * h + f * .22, (z + r() * .8) * h * .7, t0, vida * (.35 + r()), .6 + r() ** 3 * 1.7, r());
    }
  };
  golpe(GOLPES[0], T.golpe1, 110, 6, .1, .5); golpe(GOLPES[1], T.golpe2, 130, 6.6, .1, .55); golpe(GOLPES[2], T.golpe3, 460, 12, -.25, .85);
  golpe([0, romboY, .05], T.rombo, 46, 2.6, .05, .42);
  return new Float32Array(v);
}

/* ── polvo suspendido: posición, fase, tamaño, azar ── */
export function motas(n: number) {
  const r = dado(88), v: number[] = [];
  for (let i = 0; i < n; i++) v.push((r() - .5) * 9, r() * 4.8 - .1, r() * 10 - 4.4, r() * 6.283, .4 + r() ** 4 * 2.2, r());
  return new Float32Array(v);
}
/* ── polvareda de mármol: origen, velocidad, nacimiento, tamaño, azar ── */
export function nubes() {
  const r = dado(61), v: number[] = [];
  const g = (o: V3, t0: number, n: number, f: number, s: number) => { for (let i = 0; i < n; i++) { const a = r() * 6.283; v.push(o[0] + (r() - .5) * s * .6, o[1] + (r() - .5) * s * .8, o[2] - r() * .2, Math.cos(a) * f * (.4 + r()), Math.sin(a) * f * (.3 + r() * .6) + f * .2, (r() - .25) * f * .8, t0, s * (.6 + r() * .7), r()); } };
  g(GOLPES[0], T.golpe1, 4, 1.1, .42); g(GOLPES[1], T.golpe2, 4, 1.2, .46); g([0, 1.3, -.1], T.golpe3, 15, 2.5, 1.25);
  return new Float32Array(v);
}

/* ── placas en que se rompe la oscuridad: punto, centro, distancia al borde, azar ×3 ── */
export function placas(asp: number) {
  const r = dado(7), m = 1.04, n = asp < .8 ? 44 : 64, cont: P2[] = [[-asp * m, -m], [asp * m, -m], [asp * m, m], [-asp * m, m]], sem: P2[] = [];
  let k = 0, sep = .46 * Math.sqrt(Math.max(asp, .55));
  // más menudas junto a la marca, grandes hacia los bordes
  while (sem.length < n && k++ < 9000) { const p: P2 = [(r() * 2 - 1) * asp, r() * 2 - 1]; if (k % 300 === 0) sep *= .93; const lejos = .34 + 1.25 * Math.hypot(p[0] / Math.max(asp, 1), p[1] - .1) * (.7 + .6 * r()); if (sem.every((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) > sep * lejos)) sem.push(p); }
  const v: number[] = [];
  celdas(sem, cont).forEach((lisa) => {
    const c = medio(lisa), z = [r(), r(), r()], pol = quebrada(lisa, c, 6, .034);
    pol.forEach((a, i) => { const b = pol[(i + 1) % pol.length], d = a.d, e = a.corte ? 0 : d; v.push(...c, ...c, d, ...z, ...a.p, ...c, e, ...z, ...b.p, ...c, e, ...z); });
  });
  return new Float32Array(v);
}
