/* Banco de pruebas: window.ver(t) pinta un segundo concreto; window.hoja([...]) compone una hoja de contactos. No se publica. */
import { Escena } from './escena';
import { Metas } from './guion';
import { T } from './tiempos';

const q = new URLSearchParams(location.search), W = +(q.get('w') || innerWidth), H = +(q.get('h') || innerHeight), dpr = +(q.get('dpr') || 1);
const cv = document.createElement('canvas'); cv.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;display:block`;
document.body.append(cv);
const e = new Escena(cv, '../assets/intro/');
const metas: Metas = { busto: { x: 134, y: 16, w: 38.7, h: 40.2 }, nombre: { x: 125.9, base: 161.3 + .762 * 164.16, em: 164.16 }, rombo: { x: 130, y: 340, lado: 8, linea: 280 }, lema: null };
const g = window as unknown as Record<string, unknown>;
g.e = e; g.T = T;
g.ver = (t: number, conMetas = true) => { e.tam(W, H, dpr); e.pinta(t, conMetas ? metas : null); return t; };
g.hoja = async (ts: number[], cols = 3, ancho = 640, conMetas = true) => {
  await e.listo; e.tam(W, H, dpr);
  const alto = Math.round(ancho * H / W), c = document.createElement('canvas'); c.width = ancho * cols; c.height = alto * Math.ceil(ts.length / cols);
  const x = c.getContext('2d')!; x.fillStyle = '#24506a'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  ts.forEach((t, i) => { e.pinta(t, conMetas ? metas : null); x.drawImage(cv, (i % cols) * ancho, Math.floor(i / cols) * alto, ancho, alto); x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(t.toFixed(2), (i % cols) * ancho + 8, Math.floor(i / cols) * alto + 20); });
  document.querySelectorAll('canvas.hoja').forEach((n) => n.remove()); c.className = 'hoja'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:9'; document.body.append(c);
  return [c.width, c.height];
};
g.mide = async (ts: number[]) => { await e.listo; e.tam(W, H, dpr); return ts.map((t) => { e.mide(t, metas); e.mide(t, metas); return [t, +e.mide(t, metas).toFixed(1)]; }); };
g.estado = 'compilando'; e.listo.then(() => { g.estado = 'lista'; (g.ver as (t: number) => void)(+(q.get('t') || 1)); }, (x) => { g.estado = String(x); });
