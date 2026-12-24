#!/usr/bin/env node
// Sirve la web en local bajo /nefralis-web/, como en GitHub Pages, y aguanta muchas conexiones (el de Python no).
//   node herramientas/servir.mjs [puerto]      · también lo usan revisar.mjs, pulsar.mjs y peso.mjs
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import zlib from 'node:zlib';
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
export const WEB = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'text/xml', '.txt': 'text/plain' };
const cache = new Map(); // comprimido en memoria, como lo entrega GitHub Pages
export async function servir(puerto = 0) {
  const s = http.createServer((q, r) => {
    // fuera de /nefralis-web/ no hay nada, igual que en GitHub Pages: así una ruta mal formada falla también aquí
    const ruta = decodeURIComponent(q.url.split(/[?#]/)[0]); if (!ruta.startsWith('/nefralis-web/')) { r.writeHead(404); return r.end(); }
    let f = path.join(WEB, ruta.slice('/nefralis-web'.length));
    if (f.startsWith(WEB) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(WEB) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    const ext = path.extname(f), h = { 'content-type': TIPOS[ext] || 'application/octet-stream', 'cache-control': 'no-cache' };
    if (/html|js|css|json|svg|xml/.test(ext) && /gzip/.test(q.headers['accept-encoding'] || '')) { const m = fs.statSync(f).mtimeMs, k = f + m; if (!cache.has(k)) cache.set(k, zlib.gzipSync(fs.readFileSync(f), { level: 6 })); const b = cache.get(k); r.writeHead(200, { ...h, 'content-encoding': 'gzip', 'content-length': b.length }); return r.end(b); }
    // por trozos, como GitHub Pages: sin esto no se puede saltar a un punto de un vídeo
    const tam = fs.statSync(f).size, tr = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''); h['accept-ranges'] = 'bytes';
    if (tr && +tr[1] < tam) { const de = +tr[1], a = Math.min(tr[2] ? +tr[2] : tam - 1, tam - 1); r.writeHead(206, { ...h, 'content-range': `bytes ${de}-${a}/${tam}`, 'content-length': a - de + 1 }); return fs.createReadStream(f, { start: de, end: a }).pipe(r); }
    r.writeHead(200, { ...h, 'content-length': tam }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => s.listen(puerto, '127.0.0.1', 1024, ok));
  return { base: `http://127.0.0.1:${s.address().port}/nefralis-web/`, cerrar: () => s.close() };
}
// «npm root -g» tarda 45 s en este equipo: primero se mira la carpeta de siempre
export const GLOBAL = [path.join(process.env.APPDATA || '', 'npm', 'node_modules')].find((d) => fs.existsSync(path.join(d, 'hyperframes'))) || execSync('npm root -g').toString().trim();
export const puppeteer = createRequire(path.join(GLOBAL, 'hyperframes', 'package.json'))('puppeteer-core');
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
// NEF_WS=<dirección ws> reutiliza un navegador que ya está abierto: con el equipo cargado, arrancar uno cuesta más de un minuto
export async function abrir(n = 3) { if (process.env.NEF_WS) { try { return await puppeteer.connect({ browserWSEndpoint: process.env.NEF_WS, defaultViewport: null, protocolTimeout: 120000 }); } catch {} } try { return await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, timeout: 90000, protocolTimeout: 120000, args: ['--hide-scrollbars', '--force-color-profile=srgb'] }); } catch (x) { if (!n) throw x; await espera(2000); return abrir(n - 1); } }
// con el equipo cargado, close() puede no volver nunca: se le dan 3 s y se mata solo el navegador que abrimos nosotros
export async function cerrar(n) { if (!n.process()) return void (await n.disconnect()); await Promise.race([n.close().catch(() => {}), espera(3000)]); try { n.process()?.kill('SIGKILL'); } catch {} }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const s = await servir(+process.argv[2] || 8791); console.log(s.base); }
