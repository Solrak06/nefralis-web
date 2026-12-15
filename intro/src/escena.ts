/* La escena en WebGL2: se pinta entera a partir del segundo `t`, sin estado entre fotogramas (Remotion manda). */
import { CAMPO, GOLPES, Metas, Plano, V3, brasa, camara, cuerpo, fuerza, piezas, plano } from './guion';
import { ATLAS, BUSTO, NOMBRE } from './piezas';
import { PASOS, PASO_SIM, bloque, caida, cascotes, chispas, dado, motas, nubes, placas } from './rocas';
import * as S from './sombras';
import { T, claves, lim, reloj, suave, tramo } from './tiempos';

type GL = WebGL2RenderingContext;
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>; tipo: Record<string, number>; v: WebGLShader; f: WebGLShader; nombre: string };
type Lienzo = { f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number };
type M4 = Float32Array;

const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function vista(eye: V3, tar: V3, giro: number, asp: number) {
  const z = norma(resta(eye, tar)), x0 = norma(cruz([0, 1, 0], z)), y0 = cruz(z, x0), c = Math.cos(giro), s = Math.sin(giro);
  const x = x0.map((q, i) => q * c + y0[i] * s) as V3, y = y0.map((q, i) => q * c - x0[i] * s) as V3;
  const n = .1, l = 70, f = 1 / Math.tan(CAMPO / 2), a = (l + n) / (n - l), b = 2 * l * n / (n - l), v = [x, y, z];
  const m = new Float32Array(16), e = [-punto(x, eye), -punto(y, eye), -punto(z, eye)];
  for (let k = 0; k < 4; k++) {
    const q = (i: number) => k < 3 ? v[i][k] : e[i];
    m[k * 4] = f / asp * q(0); m[k * 4 + 1] = f * q(1); m[k * 4 + 2] = a * q(2) + (k === 3 ? b : 0); m[k * 4 + 3] = -q(2);
  }
  return { m, x, y, z };
}
const proyecta = (m: M4, p: V3) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w]; };

/** Ruido que encaja consigo mismo: R fbm, G y B su pendiente, A otro fbm para vetas. */
function ruido(N = 256) {
  const capa = (sem: number) => {
    const s = new Float32Array(N * N); let am = .5;
    for (let o = 0, c = 4; o < 6; o++, c *= 2, am *= .54) {
      const r = dado(sem + o * 17), g = Float32Array.from({ length: c * c }, r);
      for (let y = 0; y < N; y++) {
        const v = y / N * c, j = Math.floor(v), b = v - j, q = b * b * (3 - 2 * b), j0 = j * c, j1 = ((j + 1) % c) * c;
        for (let x = 0; x < N; x++) {
          const u = x / N * c, i = Math.floor(u), a = u - i, p = a * a * (3 - 2 * a), i1 = (i + 1) % c;
          s[y * N + x] += am * ((g[j0 + i] * (1 - p) + g[j0 + i1] * p) * (1 - q) + (g[j1 + i] * (1 - p) + g[j1 + i1] * p) * q);
        }
      }
    }
    let a = 9, b = -9; for (const q of s) { if (q < a) a = q; if (q > b) b = q; }
    return s.map((q) => (q - a) / (b - a));
  };
  const a = capa(3), v = capa(400), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = a[y * N + (x + 1) % N] - a[y * N + (x + N - 1) % N], dy = a[((y + 1) % N) * N + x] - a[((y + N - 1) % N) * N + x];
    d[i * 4] = a[i] * 255; d[i * 4 + 1] = lim(.5 - dx * 5) * 255; d[i * 4 + 2] = lim(.5 - dy * 5) * 255; d[i * 4 + 3] = v[i] * 255;
  }
  return d;
}

function fuste() {
  const per = [[.66, 0], [.66, .1], [.61, .12], [.62, .19], [.55, .235], [.5, .25], [.5, .275], [.455, .31], [.43, .36], [.36, 8]], v: number[] = [], N = 60;
  for (let k = 0; k < per.length - 1; k++) {
    const [r0, y0] = per[k], [r1, y1] = per[k + 1], l = Math.hypot(r1 - r0, y1 - y0), nr = (y1 - y0) / l, ny = (r0 - r1) / l;
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * Math.PI, b = (i + 1) / N * 2 * Math.PI, q = (r: number, y: number, g: number) => [r * Math.cos(g), y, r * Math.sin(g), nr, ny];
      v.push(...q(r0, y0, a), ...q(r1, y1, a), ...q(r1, y1, b), ...q(r0, y0, a), ...q(r1, y1, b), ...q(r0, y0, b));
    }
  }
  return new Float32Array(v);
}

export class Escena {
  private gl: GL; private pr: Record<string, Prog> = {}; private va: Record<string, { v: WebGLVertexArrayObject; n: number; i: number }> = {};
  private tx: Record<string, WebGLTexture> = {}; private li: Record<string, Lienzo> = {}; private brillo: Lienzo[] = [];
  private ms?: { f: WebGLFramebuffer; c: WebGLRenderbuffer; z: WebGLRenderbuffer }; private zR?: WebGLRenderbuffer;
  private L!: Plano; private w = 0; private h = 0; private esc = 1; private cfg = ''; private asp = 0; private paralelo: { COMPLETION_STATUS_KHR: number } | null;
  private quad: WebGLBuffer; private ult: { t: number; m: Metas | null } | null = null;
  listo: Promise<void>; calidad = 1; private fijada = ''; viva = true; puesta = false;

  constructor(private cv: HTMLCanvasElement, base: string) {
    const gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('sin WebGL2');
    this.gl = gl;
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('sin luz en coma flotante');
    this.paralelo = gl.getExtension('KHR_parallel_shader_compile');
    this.quad = this.bufer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.viva = false; });
    this.listo = this.prepara(base);
  }

  // ───────── preparación ─────────
  private async prepara(base: string) {
    const gl = this.gl, P: [string, string, string][] = [
      ['col', S.COL_V, S.COL_F], ['fondo', S.PANT_V, S.FONDO_F], ['suelo', S.SUELO_V, S.SUELO_F], ['esq', S.ESQ_V, S.ESQ_F], ['cas', S.CAS_V, S.CAS_F],
      ['busto', S.BUSTO_V, S.BUSTO_F], ['nombre', S.NOMBRE_V, S.NOMBRE_F], ['filete', S.FILETE_V, S.FILETE_F], ['brasa', S.SPR_V, S.BRASA_F], ['estela', S.ESTELA_V, S.ESTELA_F],
      ['chispa', S.CHISPA_V, S.CHISPA_F], ['mota', S.MOTA_V, S.MOTA_F], ['nube', S.NUBE_V, S.NUBE_F], ['baja', S.PANT_V, S.BAJA_F], ['sube', S.PANT_V, S.SUBE_F],
      ['haces', S.PANT_V, S.HACES_F], ['comp', S.PANT_V, S.COMP_F], ['placa', S.PLACA_V, S.PLACA_F]];
    const im = Promise.all(['contornos', 'volumen'].map(async (n) => {
      const pedida = (window as unknown as { __umbral?: { img?: Record<string, Promise<Response>> } }).__umbral?.img?.[n];   // la web las pide antes de cargar este paquete
      const r = await (pedida ?? fetch(`${base}${n}.webp`)); if (!r.ok) throw new Error(`${n}: ${r.status}`);
      return createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    }));
    im.catch(() => {});
    for (const [n, v, f] of P) this.pr[n] = this.programa(n, v, f);
    // geometría
    const b = bloque(), c = caida(b.cen, b.radio);
    this.malla('esq', b.datos, 12, [[0, 3], [1, 3], [2, 3], [3, 3]]);
    this.tx.caida = this.textura(gl.RGBA32F, c.ancho, c.alto, gl.RGBA, gl.FLOAT, c.tex, gl.NEAREST);
    const oct = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].flatMap((_, __, e) => [1, -1].flatMap((x) => [1, -1].flatMap((y) => [1, -1].map((z) => [e[0].map((q) => q * x), e[1].map((q) => q * y), e[2].map((q) => q * z)])))).slice(0, 8).flat(2);
    this.copias('cas', new Float32Array(oct), [[0, 3]], cascotes(), 11, [[1, 3], [2, 3], [3, 3], [4, 2]]);
    this.copias('mota', null, [[0, 2]], motas(matchMedia('(pointer:coarse)').matches ? 190 : 330), 6, [[1, 3], [2, 3]]);
    this.copias('nube', null, [[0, 2]], nubes(), 9, [[1, 3], [2, 3], [3, 3]]);
    this.copias('quad', null, [[0, 2]], new Float32Array(1), 1, []);
    this.tx.ruido = this.textura(gl.RGBA8, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, ruido(), gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
    const [cont, vol] = await im;
    this.tx.cont = this.textura(gl.RGBA8, cont.width, cont.height, gl.RGBA, gl.UNSIGNED_BYTE, cont, gl.LINEAR_MIPMAP_LINEAR);
    this.tx.vol = this.textura(gl.RGBA8, vol.width, vol.height, gl.RGBA, gl.UNSIGNED_BYTE, vol, gl.LINEAR_MIPMAP_LINEAR);
    cont.close(); vol.close();
    // los programas se compilan en segundo plano si el navegador sabe
    if (this.paralelo) while (Object.values(this.pr).some((p) => !gl.getProgramParameter(p.p, this.paralelo!.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 12));
    for (const p of Object.values(this.pr)) {
      if (!gl.getProgramParameter(p.p, gl.LINK_STATUS)) throw new Error(`${p.nombre}: ${gl.getShaderInfoLog(p.v) || ''}${gl.getShaderInfoLog(p.f) || ''}${gl.getProgramInfoLog(p.p) || ''}`);
      const n = gl.getProgramParameter(p.p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p.p, i)!, k = a.name.replace('[0]', ''); p.u[k] = gl.getUniformLocation(p.p, a.name); p.tipo[k] = a.type; }
    }
    this.puesta = true;
    if (this.ult) this.pinta(this.ult.t, this.ult.m);
  }
  private programa(nombre: string, v: string, f: string): Prog {
    const gl = this.gl, p = gl.createProgram()!, c = (t: number, s: string) => { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; };
    const a = c(gl.VERTEX_SHADER, v), b = c(gl.FRAGMENT_SHADER, f); gl.linkProgram(p);
    return { p, u: {}, tipo: {}, v: a, f: b, nombre };
  }
  private bufer(d: Float32Array) { const gl = this.gl, b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }
  private atrib(a: number[][], paso: number, div: number) { const gl = this.gl; let o = 0; for (const [l, n] of a) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, paso * 4, o); gl.vertexAttribDivisor(l, div); o += n * 4; } }
  private malla(n: string, d: Float32Array, paso: number, a: number[][]) { const gl = this.gl, v = gl.createVertexArray()!; gl.bindVertexArray(v); this.bufer(d); this.atrib(a, paso, 0); this.quita(n); this.va[n] = { v, n: d.length / paso, i: 0 }; }
  private copias(n: string, base: Float32Array | null, ab: number[][], d: Float32Array, paso: number, a: number[][]) {
    const gl = this.gl, v = gl.createVertexArray()!, nb = ab.reduce((s, q) => s + q[1], 0); gl.bindVertexArray(v);
    if (base) this.bufer(base); else gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); this.atrib(ab, nb, 0);
    if (a.length) { this.bufer(d); this.atrib(a, paso, 1); }
    this.quita(n); this.va[n] = { v, n: base ? base.length / nb : 4, i: d.length / paso };
  }
  private quita(n: string) { if (this.va[n]) this.gl.deleteVertexArray(this.va[n].v); }
  private textura(fi: number, w: number, h: number, f: number, t: number, d: ArrayBufferView | ImageBitmap | null, filtro: number, borde?: number) {
    const gl = this.gl, x = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (d && 'close' in d) gl.texImage2D(gl.TEXTURE_2D, 0, fi, f, t, d as ImageBitmap); else gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, f, t, d as ArrayBufferView | null);
    const mip = filtro === gl.LINEAR_MIPMAP_LINEAR; if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, borde ?? gl.CLAMP_TO_EDGE);
    return x;
  }
  private lienzo(n: string | null, w: number, h: number, fi: number, filtro?: number): Lienzo {
    const gl = this.gl, hdr = fi === gl.RGBA16F, t = this.textura(fi, w, h, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null, filtro ?? gl.LINEAR), f = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const l = { f, t, w, h }; if (n) { this.suelta(this.li[n]); this.li[n] = l; } return l;
  }
  private suelta(l?: Lienzo) { if (l) { this.gl.deleteFramebuffer(l.f); this.gl.deleteTexture(l.t); } }

  /** Tamaño en píxeles CSS y densidad de la pantalla. */
  tam(W: number, H: number, dpr: number) {
    const gl = this.gl, k = `${W}x${H}@${dpr}*${this.calidad}`; if (k === this.cfg) return; this.cfg = k;
    this.L = plano(W, H); this.esc = Math.min(dpr, 2) * this.calidad;
    const w = this.w = Math.max(2, Math.round(W * this.esc)), h = this.h = Math.max(2, Math.round(H * this.esc));
    this.cv.width = w; this.cv.height = h;
    const R = gl.RGBA16F; this.lienzo('luz', w, h, R); this.lienzo('final', w, h, gl.RGBA8);
    const rw = Math.max(2, w >> 1), rh = Math.max(2, h >> 1), re = this.lienzo('reflejo', rw, rh, R, gl.LINEAR_MIPMAP_LINEAR);
    if (this.zR) gl.deleteRenderbuffer(this.zR); this.zR = gl.createRenderbuffer()!; gl.bindRenderbuffer(gl.RENDERBUFFER, this.zR); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, rw, rh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, re.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.zR);
    this.brillo.forEach((l) => this.suelta(l)); this.brillo = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 6 && Math.min(a, b) > 3; i++, a >>= 1, b >>= 1) this.brillo.push(this.lienzo(null, Math.max(2, a), Math.max(2, b), R));
    this.lienzo('haces', Math.max(2, w >> 2), Math.max(2, h >> 2), R);
    if (this.ms) { gl.deleteFramebuffer(this.ms.f); gl.deleteRenderbuffer(this.ms.c); gl.deleteRenderbuffer(this.ms.z); }
    const s = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, R, gl.SAMPLES) as Int32Array)[0] || 0), f = gl.createFramebuffer()!, c = gl.createRenderbuffer()!, z = gl.createRenderbuffer()!;
    gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, R, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    this.ms = { f, c, z };
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('lienzo incompleto');
    const asp = W / H; if (Math.abs(asp - this.asp) > .001) { this.asp = asp; this.malla('placa', placas(asp), 8, [[0, 2], [1, 2], [2, 4]]); }
    // la nave: dos hileras de columnas a cada lado y una pareja en primer término
    const L = this.L, D = L.vis / (2 * Math.tan(CAMPO / 2)), C: number[] = [], x0 = L.columnas;
    for (const s2 of [-1, 1]) { for (let i = 0; i < 7; i++) C.push(s2 * x0, -1.75 - 2.6 * i, 1); if (!L.alto) { for (let i = 0; i < 5; i++) C.push(s2 * (x0 + 2.9), -1.75 - 2.6 * i, 1); C.push(s2 * Math.min(4.6, L.vis / 2 * asp * (D - 3) / D * 1.03), 3, 1); } }
    this.copias('col', fuste(), [[0, 3], [1, 2]], new Float32Array(C), 3, [[2, 3]]);
    this.copias('chispa', null, [[0, 2]], chispas(L.rombo), 10, [[1, 3], [2, 3], [3, 4]]);
  }

  // ───────── dibujo ─────────
  private act!: Prog;
  private usa(n: string, u: Record<string, number | ArrayLike<number> | WebGLTexture>) {
    const gl = this.gl, p = this.act = this.pr[n]; gl.useProgram(p.p); let un = 0;
    const pon = (k: string, v: number | ArrayLike<number> | WebGLTexture) => {
      const l = p.u[k]; if (l === undefined || l === null) return;
      switch (p.tipo[k]) {
        case gl.FLOAT: if (typeof v === 'number') gl.uniform1f(l, v); else gl.uniform1fv(l, v as Float32List); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(l, v as Float32List); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(l, v as Float32List); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(l, v as Float32List); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v as Float32List); break;
        default: gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, v as WebGLTexture); gl.uniform1i(l, un++);
      }
    };
    for (const k in this.com) pon(k, this.com[k]); for (const k in u) pon(k, u[k]);
  }
  private com: Record<string, number | ArrayLike<number> | WebGLTexture> = {};
  private da(n: string, tiras = false, veces?: number) { const gl = this.gl, v = this.va[n]; gl.bindVertexArray(v.v); const m = tiras ? gl.TRIANGLE_STRIP : gl.TRIANGLES; if (v.i || veces) gl.drawArraysInstanced(m, 0, v.n, veces ?? v.i); else gl.drawArrays(m, 0, v.n); }
  private pant() { const gl = this.gl; gl.bindVertexArray(this.va.quad.v); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  private a(l: Lienzo | null) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, l ? l.f : null); gl.viewport(0, 0, l ? l.w : this.w, l ? l.h : this.h); }

  pinta(t: number, metas: Metas | null) {
    this.ult = { t, m: metas };
    if (!this.puesta || !this.viva || !this.ms) return;
    const gl = this.gl, L = this.L, asp = L.W / L.H, cam = camara(t, L), V = vista(cam.eye, cam.tar, cam.giro, asp), luz = brasa(t, L), F = fuerza(t), R = reloj(t);
    const pz = piezas(t, L, cam.k, metas), sale = t >= T.sale, roto = R > T.golpe3, foco = suave(T.golpe3 + .42, T.nombre + .55, t), cu = cuerpo(t);
    const tan = Math.tan(CAMPO / 2), esq = (sx: number, sy: number, e: number) => { const d = [0, 1, 2].map((i) => -V.z[i] + V.x[i] * sx * tan * asp + V.y[i] * sy * tan); return [d[0], d[1] * e, d[2]]; };
    const ms: V3 = [cam.eye[0], -cam.eye[1], cam.eye[2]], paso = roto ? Math.min((R - T.golpe3) / PASO_SIM, PASOS - 2.001) : -1;
    const barre = claves(t, [[T.rombo - .1, -.75], [T.rombo + .95, 1.15]]), q = this.esc * cam.k;   // q: píxeles reales por unidad
    const comun = (espejo: boolean, w: number, h: number) => ({ uVP: V.m, uOjo: espejo ? ms : cam.eye, uLuz: luz, uFuerza: F, uT: t, uR: R, uFoco: foco, uEspejo: espejo ? -1 : 1, uBloque: roto ? Math.exp(-(R - T.golpe3) * 14) : 1, uPx: this.esc * (espejo ? .5 : 1), uNieblaK: .075, uRuido: this.tx.ruido, uPant: [w, h], uCam: [...V.x, ...V.y] });
    const rompe = t > T.sale - .26;
    // en la salida la sala ya está a oscuras: se queda la última imagen y solo se mueven las placas y la marca
    const fija = t > T.sale + .3 && this.fijada === this.cfg; this.fijada = t > T.sale + .3 ? this.cfg : '';
    const dibuja = (espejo: boolean) => {
      const w = espejo ? this.li.reflejo.w : this.w, h = espejo ? this.li.reflejo.h : this.h, e = espejo ? -1 : 1;
      this.com = comun(espejo, w, h);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
      this.usa('esq', { uCaida: this.tx.caida, uPaso: paso, uG1: GOLPES[0], uG2: GOLPES[1], uG3: GOLPES[2], uTs: [T.golpe1, T.golpe2, T.carga, T.golpe3] });
      if (R - T.golpe3 < 1.9) this.da('esq');
      if (t > T.golpe1 && !espejo) { this.usa('cas', {}); this.da('cas'); }
      this.usa('col', {}); this.da('col');
      if (!espejo) { const on = [GOLPES[0], GOLPES[1], GOLPES[2], [0, 0, .1] as V3].flatMap((g, i) => [g[0], .5, [T.golpe1, T.golpe2, T.golpe3, T.rombo][i], [.9, 1.1, 2.6, .3][i]]); this.usa('suelo', { uReflejo: this.li.reflejo.t, uOnda: on, uRefl: (1 - suave(0, .3, t - T.sale)) * (1 - .6 * suave(T.lema - .1, T.lema + .7, t)) }); this.da('quad', true, 1); }
      this.usa('fondo', { uRayo: [...esq(-1, -1, e), ...esq(1, -1, e), ...esq(-1, 1, e), ...esq(1, 1, e)] }); this.pant();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (!sale || espejo) this.marca(t, espejo ? piezas(Math.min(t, T.sale), L, cam.k, null) : pz, 0, barre, roto, q * (espejo ? .5 : 1));
      gl.depthMask(false);
      if (roto || t > T.golpe1) { this.usa('nube', {}); this.da('nube', true); }
      if (!espejo && !sale) { gl.disable(gl.DEPTH_TEST); this.filete(t, pz, 0); gl.enable(gl.DEPTH_TEST); }
      gl.blendFunc(gl.ONE, gl.ONE);
      const viva2 = 1 - tramo(T.rombo - .02, T.rombo + .2, t);
      if (cu > .01) {
        const es: number[] = []; for (let i = 0; i < 25; i++) es.push(...brasa(Math.max(0, t - i * .0062), L));
        this.usa('estela', { uE: es, uTam: 13 * Math.min(cu, 1.5) * cam.k / 190, uAlfa: viva2 * lim(F) }); this.da('quad', true, 24);
        this.usa('brasa', { uTam: .95 * cu ** .6, uAlfa: viva2 * lim(.25 + F) * (.94 + .06 * Math.sin(t * 23)) }); this.da('quad', true, 1);
      }
      if (t > T.golpe1) { this.usa('chispa', {}); this.da('chispa', true); }
      if (!espejo) { this.usa('mota', {}); this.da('mota', true); }
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    };
    if (!fija) {
    // 1 · el reflejo, a media resolución y con niveles borrosos
    this.a(this.li.reflejo); dibuja(true); gl.bindTexture(gl.TEXTURE_2D, this.li.reflejo.t); gl.generateMipmap(gl.TEXTURE_2D);
    // 2 · la escena, con bordes suavizados
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.f); gl.viewport(0, 0, this.w, this.h); dibuja(false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.li.luz.f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    // 3 · brillo y haces
    let de: Lienzo = this.li.luz;
    this.brillo.forEach((l, i) => { this.a(l); this.usa('baja', { uA: de.t, uPaso: [.75 / de.w, .75 / de.h], uCorte: i ? 0 : 1.05 }); this.pant(); de = l; });
    const sl = proyecta(V.m, luz), haz = claves(t, [[T.cae, .10], [T.golpe3, .9], [T.golpe3 + .5, 1.0], [T.golpe3 + .95, .16], [T.rombo, .05], [T.rombo + .5, 0]]);
    this.a(this.li.haces); this.usa('haces', { uA: this.brillo[Math.min(1, this.brillo.length - 1)].t, uL: [sl[0] * .5 + .5, sl[1] * .5 + .5], uAsp: asp }); this.pant();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = this.brillo.length - 2; i >= 0; i--) { const o = this.brillo[i + 1]; this.a(this.brillo[i]); this.usa('sube', { uA: o.t, uPaso: [1 / o.w, 1 / o.h], uPeso: .82 }); this.pant(); }
    gl.disable(gl.BLEND);
    // 4 · tono final
    const g3 = t - T.golpe3, ab = g3 > 0 ? .0045 * Math.exp(-g3 * 7) : 0;
    this.a(rompe ? this.li.final : null);
    this.usa('comp', { uA: this.li.luz.t, uB: this.brillo[0].t, uH: this.li.haces.t, uK: [.10, haz * .34, ab, .58], uAsp: asp, uT: t, uTapa: suave(0, .42, t) }); this.pant();
    }
    if (!rompe) return;
    // 5 · la oscuridad se parte y deja ver la web; la marca vuela a su sitio
    this.a(null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const cen = proyecta(V.m, [0, L.bCy - .3, 0]); this.com = { ...comun(false, this.w, this.h), uEspejo: 1 };
    if (t < T.sale + 1.2) { this.usa('placa', { uA: this.li.final.t, uE: t - T.sale, uAsp: asp, uCentro: [cen[0] * asp, cen[1]], uPxN: 2 / L.H }); this.da('placa'); }
    // (justo antes de salir, la marca pasa a pintarse por encima de las grietas)
    const capa = suave(T.sale - .26, T.sale - .1, t); pz.busto.alfa *= capa; pz.nombre.alfa *= capa; pz.rombo.alfa *= capa;
    this.marca(t, pz, 1, barre, true, q); this.filete(t, pz, 1);
    gl.disable(gl.BLEND);
  }

  private marca(t: number, pz: ReturnType<typeof piezas>, modo: 0 | 1, barre: number, roto: boolean, q: number) {
    const L = this.L, b = pz.busto, n = pz.nombre, lod = (tex: number, p: number) => Math.max(0, Math.log2(tex / Math.max(1, p)));
    if (roto && b.alfa > 0) {
      const s = b.esc; this.usa('busto', { uCont: this.tx.cont, uVol: this.tx.vol, uCaja: [b.x, b.y, s * .54, s * .54], uZ: s * BUSTO.prof * (1 - b.plano), uC: [b.x, b.y, s], uPlano: b.plano, uAlfa: b.alfa, uMarca: modo, uNace: T.golpe3, uBarre: barre - .25, uLod: lod(ATLAS.busto, s * q) });
      this.da('quad', true, 1);
    }
    if (t > T.nombre - .1 && n.alfa > 0) {
      const e = n.esc, x0 = n.x + NOMBRE.x0 * e, x1 = n.x + NOMBRE.x1 * e, y0 = n.y + NOMBRE.y0 * e, y1 = n.y + NOMBRE.y1 * e, m = .06 * e;
      // la brasa pasa por cada letra a esta hora
      const W = L.nAncho + .53, a = T.nombre + .35 / W * (T.nombreFin - T.nombre), z = T.nombre + (L.nAncho + .35) / W * (T.nombreFin - T.nombre);
      this.usa('nombre', { uCont: this.tx.cont, uCaja: [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + m, (y1 - y0) / 2 + m], uZ: .0, uN: [n.x, n.y, e], uPasa: [a, z], uPlano: n.plano, uAlfa: n.alfa, uMarca: modo, uBarre: barre, uLod: lod(NOMBRE.em, e * q) });
      this.da('quad', true, 1);
    }
  }
  private filete(t: number, pz: ReturnType<typeof piezas>, modo: 0 | 1) {
    const r = pz.rombo, e = t - T.rombo; if (e < -.02 || r.alfa <= 0) return;
    const nace = lim((e + .02) / .12), m = r.esc * nace * (1 + .5 * Math.exp(-Math.max(e, 0) * 8)), largo = Math.max(r.izq, r.der, m * 4) + m, k = 1 / camara(t, this.L).k;
    this.usa('filete', { uCaja: [r.x, r.y, largo, Math.max(m * 4.5, k * 6)], uZ: 0, uF: [m, r.izq, r.der, Math.max(k, k / this.esc) * 1.0], uPlano: r.plano, uAlfa: r.alfa, uMarca: modo, uCal: Math.exp(-Math.max(e, 0) * 3.1), uMun: k / this.esc });
    this.da('quad', true, 1);
  }

  /** Pinta un fotograma de los caros y espera a la GPU: calienta los sombreadores y dice cuánto tarda (ms). */
  mide(t: number, metas: Metas | null) { const gl = this.gl, p = new Uint8Array(4), t0 = performance.now(); this.pinta(t, metas); this.a(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return performance.now() - t0; }
  libera() { this.viva = false; this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
