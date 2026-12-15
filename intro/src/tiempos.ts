/* Guion de la intro, en segundos. «Nadie nace esculpido»: tres golpes de luz sacan el busto del mármol. */
export const T = {
  golpe1: 1.08,     // la brasa cae sobre el bloque
  golpe2: 1.6,      // segundo golpe, por el otro lado
  carga: 2.12,      // arriba, coge fuerza
  cae: 2.34,
  golpe3: 2.48,     // la piedra revienta
  nombre: 3.5,      // la brasa graba NEFRALIS, letra a letra
  nombreFin: 4.06,
  rombo: 4.36,      // y se queda como el rombo del filete
  lema: 4.42,
  destapa: 4.9,     // la web empieza a pintarse debajo (aún tapada)
  sale: 5.45,       // cada pieza vuela a su sitio y la oscuridad se rompe
  llega: 6.17,
  fin: 6.75,
} as const;

/** Fotogramas por segundo en la web: 120 para que en pantallas de 60, 120 o 144 Hz no se repita ninguno. */
export const FPS_WEB = 120;
/** En Studio y para sacar vídeo. */
export const FPS_VIDEO = 60;

export const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mez = (a: number, b: number, u: number) => a + (b - a) * u;
export const suave = (a: number, b: number, x: number) => { const u = lim((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const tramo = (a: number, b: number, x: number) => lim((x - a) / (b - a));

/** Valor que pasa por varias claves [segundo, valor] sin frenar en cada una (Hermite con tangentes monótonas). */
export function claves(t: number, k: readonly (readonly [number, number])[]) {
  if (t <= k[0][0]) return k[0][1];
  const n = k.length - 1;
  if (t >= k[n][0]) return k[n][1];
  let i = 0; while (t > k[i + 1][0]) i++;
  const p = (j: number) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const m = (j: number) => { if (j === 0 || j === n) return 0; const a = p(j - 1), b = p(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * k[i + 1][1] + (u3 - u2) * h * m(i + 1);
}

/* El reloj de la piedra: estalla deprisa, se queda casi parada en el aire y vuelve a correr. */
const PASO = .002, TABLA: number[] = [0];
const RITMO = [[0, 2.5], [.085, 2.3], [.15, .13], [.46, .1], [.72, 1.15], [1, 1.25], [4, 1]] as const;
for (let u = 0; u < 4.4; u += PASO) TABLA.push(TABLA[TABLA.length - 1] + claves(u, RITMO) * PASO);
export function reloj(t: number) {
  if (t <= T.golpe3) return t;
  const x = Math.min((t - T.golpe3) / PASO, TABLA.length - 2), i = Math.floor(x);
  return T.golpe3 + mez(TABLA[i], TABLA[i + 1], x - i);
}
