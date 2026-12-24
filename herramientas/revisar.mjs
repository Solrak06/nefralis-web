#!/usr/bin/env node
// Revisión de la web en un Chrome de verdad: capturas, consola, red, desbordes, textos cortados y accesibilidad (axe).
//   node herramientas/revisar.mjs <carpeta de salida> [--anchos 1440,390] [--a-la-vez 3] [--idiomas es,en] [--solo calorias,app] [--sin-capturas] [--sin-axe]
// Escribe <salida>/<ancho>/<vista>[.<idioma>].jpg (página entera), «…-p1.jpg» (primera pantalla) y una línea por vista en <salida>/informe.ndjson.
import fs from 'node:fs';
import path from 'node:path';
import { servir, abrir, cerrar, espera, GLOBAL } from './servir.mjs';
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SALIDA = path.resolve(args[0]);
const AXE = fs.readFileSync(path.join(GLOBAL, 'axe-core', 'axe.min.js'), 'utf8');
const servidor = await servir();
const BASE = opt('base', servidor.base);
const ANCHOS = opt('anchos', '1440,390').split(',').map(Number);
const IDIOMAS = opt('idiomas', 'es').split(',');
const SOLO = opt('solo', '') ? opt('solo').split(',') : null;
const CAPTURAS = !args.includes('--sin-capturas'), CON_AXE = !args.includes('--sin-axe');
const S = (h) => '?sinintro#' + h;
// [nombre, ruta, acción opcional en la página antes de medir]
const clic = (sel) => async (p) => { await p.evaluate((s) => document.querySelector(s)?.click(), sel); await espera(700); };
const escribe = (sel, x, intro) => async (p) => { await p.focus(sel); await p.keyboard.type(x); if (intro) await p.keyboard.press('Enter'); await espera(900); };
// varios clics por texto: [selector, texto]…
const pulsa = (...l) => async (p) => { for (const [s, x] of l) { const r = await p.evaluate((s, x) => { const e = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length && (!x || e.textContent.includes(x))); e?.click(); return !!e; }, s, x); if (!r) throw Error('no está «' + (x || s) + '»'); await espera(800); } };
const GUARDADA = [['.plan .btn', 'Usar'], ['button', 'Guardar rutina']], EJEMPLO = [['#v-cuenta a,#v-cuenta button', 'Ver un ejemplo']];
let VISTAS = [
  ['editor', S('rutinas'), pulsa(GUARDADA[0])], ['mis', S('rutinas'), pulsa(...GUARDADA)], ['sesion', S('rutinas'), pulsa(...GUARDADA, ['.subtabs button', 'Entrenar'], ['.dias-l button'])],
  ['historial-datos', S('rutinas'), pulsa(...GUARDADA, ['.subtabs button', 'Historial'], ['#v-rutinas button', 'Ver con datos'])], ['plan-abierto', S('rutinas'), pulsa(['.plan [data-a=ver]', ''])],
  ...['Resumen', 'Sesiones', 'Marcas', 'Músculos', 'Amigos', 'Muro', 'Entrenador', 'Perfil'].map((x, i) => ['cta' + i, S('cuenta'), pulsa(...EJEMPLO, ['.cta-pest button', x])]),
  ['inicio', S('inicio')], ['calorias', S('calorias')], ['ejercicios', S('ejercicios')],
  ['rutinas-crear', S('rutinas')], ['rutinas-importar', S('rutinas'), clic('#rutContenido [data-a=pegar]')], ['rutinas-planes', S('rutinas'), clic('#rutContenido [data-a=planes]')],
  ['rutinas-pedida', S('rutinas'), escribe('#rutQ', 'ganar músculo, 4 días, en casa, más glúteo')], ['rutinas-pasos', S('rutinas'), clic('[data-a=pasos]')], ['rutinas-enviar', S('rutinas'), async (p) => { await escribe('#rutQ', 'glúteo y pierna 2 días, me molesta la zona lumbar')(p); await clic('[data-a=enviar]')(p); }], ['ejercicios-busca', S('ejercicios'), escribe('#buscaEj', 'espalda en casa')], ['calorias-plato', S('calorias'), escribe('#wpB', '200 g de pollo, 2 huevos y una manzana', true)],
  ['rutinas-mis', S('rutinas'), clic('#subRut [data-s=mis]')], ['rutinas-entrenar', S('rutinas'), clic('#subRut [data-s=entrenar]')], ['rutinas-historial', S('rutinas'), clic('#subRut [data-s=historial]')],
  ['atletas', S('atletas')], ['atletas-boxeo', S('atletas=boxeo')], ['app', S('app')], ['aprende', S('aprende')], ['taller', S('taller')],
  ['entrenadores', S('entrenadores')], ['gimnasios', S('gimnasios')], ['precios', S('precios')], ['cuenta', S('cuenta')], ['marca', S('marca')], ['versiones', S('versiones')], ['privacidad', S('privacidad')],
  ['p-calorias', 'calorias/'], ['p-alimento', 'calorias/huevo-cocido/'], ['p-ejercicios', 'ejercicios/'], ['p-ejercicio', 'ejercicios/press-banca-con-barra/'], ['p-rutinas', 'rutinas/'], ['p-rutina', 'rutinas/full-body/'],
  ['p-atletas', 'atletas/'], ['p-atleta', 'atletas/boxeo/'], ['p-entrenadores', 'entrenadores/'], ['p-gimnasios', 'gimnasios/'], ['p-planes', 'planes/'], ['p-aprende', 'aprende/'], ['p-musculo', 'ejercicios/ejercicios-de-pecho/'], ['p-clasificacion', 'calorias/alimentos-con-mas-proteina/'], ['p-diarias', 'calorias/calculadora-calorias-diarias/'], ['p-1rm', 'ejercicios/calculadora-1rm/'],
  ['p-principio', 'aprende/volumen/'], ['p-guia', 'aprende/tu-primer-dia-en-el-gimnasio/'], ['p-glosario', 'aprende/glosario/'], ['p-mitos', 'aprende/mitos/'], ['p-404', '404.html'],
];
if (SOLO) VISTAS = VISTAS.filter(([n]) => SOLO.includes(n));
const informe = [];
function medir() {
  const W = innerWidth, H = innerHeight, vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05; };
  const nom = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' «' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '»';
  const todos = [...document.body.querySelectorAll('*')].filter(vis);
  const texto = todos.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  const enScroll = (e) => { let p = e.parentElement; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if ((o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') && p.scrollWidth > p.clientWidth) return true; p = p.parentElement; } return false; };
  const fuera = todos.filter((e) => { const r = e.getBoundingClientRect(); return (r.right > W + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !enScroll(e) && !e.closest('[aria-hidden=true]'); }).slice(0, 6).map(nom);
  const cortados = texto.filter((e) => { const s = getComputedStyle(e); return (s.overflowX === 'hidden' || s.overflowX === 'clip') && e.scrollWidth > e.clientWidth + 1 && !/sr|s-salto/.test(e.className) && e.clientWidth > 4; }).slice(0, 8).map((e) => nom(e) + (getComputedStyle(e).textOverflow === 'ellipsis' ? ' (…)' : ''));
  const altoCorto = texto.filter((e) => { const s = getComputedStyle(e); return (s.overflowY === 'hidden' || s.overflowY === 'clip') && e.scrollHeight > e.clientHeight + 3 && e.clientHeight > 4 && !/sr|s-salto/.test(e.className); }).slice(0, 5).map(nom);
  const dedo = W < 700 ? todos.filter((e) => /^(A|BUTTON|INPUT|SELECT|SUMMARY)$/.test(e.tagName) || e.getAttribute('role') === 'button').filter((e) => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).filter((e) => !(e.tagName === 'A' && e.closest('p,li,td'))).slice(0, 8).map((e) => nom(e) + ` ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`) : [];
  const tam = {}; texto.forEach((e) => { const f = Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10; tam[f] = (tam[f] || 0) + 1; });
  const fam = {}; texto.forEach((e) => { const f = getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, ''); fam[f] = (fam[f] || 0) + 1; });
  const pal = (l) => l.map((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).join(' ').split(/\s+/).filter((x) => /[a-zà-ü]{2}/i.test(x)).length;
  const p1 = texto.filter((e) => { const r = e.getBoundingClientRect(); return r.top < H && r.bottom > 0; });
  return { ancho: document.documentElement.scrollWidth, W, alto: document.documentElement.scrollHeight, h1: [...document.querySelectorAll('h1')].filter(vis).map((e) => e.textContent.trim().replace(/\s+/g, ' ')), fuera, cortados, altoCorto, dedo, tam, fam, palabras: pal(texto), palabras1: pal(p1), titulo: document.title, rotas: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.src).map((i) => i.src).slice(0, 4) };
}
// Antes de empezar: que el puerto sirva esta web y no otra cosa
{ const t = await (await fetch(BASE)).text(); if (!/<title>[^<]*Nefralis/.test(t)) { console.error('En ' + BASE + ' no está la web de Nefralis'); process.exit(2); } }
// Un solo Chrome y varias ventanas aisladas a la vez
const cola = ANCHOS.flatMap((ancho) => IDIOMAS.flatMap((idioma) => VISTAS.map((v) => ({ ancho, idioma, v }))));
const nav = await abrir();
fs.mkdirSync(SALIDA, { recursive: true });
async function obrero() {
  while (cola.length) {
    const { ancho, idioma, v: [nombre, ruta, accion] } = cola.shift();
    const dir = path.join(SALIDA, String(ancho)); fs.mkdirSync(dir, { recursive: true });
    const ctx = await nav.createBrowserContext(); const p = await ctx.newPage(); const avisos = [];
    await p.setViewport({ width: ancho, height: ancho < 700 ? 844 : 900, deviceScaleFactor: 1, isMobile: ancho < 700, hasTouch: ancho < 700 });
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') avisos.push(m.type() + ': ' + m.text().slice(0, 200)); });
    p.on('pageerror', (x) => avisos.push('EXCEPCIÓN ' + x.message.slice(0, 200)));
    p.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') avisos.push('RED ' + r.url().slice(0, 140) + ' ' + r.failure()?.errorText); });
    p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) avisos.push(r.status() + ' ' + r.url().slice(0, 160)); });
    const r = { nombre, idioma, pantalla: ancho }; let t0 = Date.now(); const T = {}, marca = (n) => { T[n] = Date.now() - t0; t0 = Date.now(); };
    try {
      const u = new URL(ruta, BASE); if (idioma !== 'es' || IDIOMAS.length > 1) u.searchParams.set('lang', idioma); else u.searchParams.set('lang', 'es');
      await p.goto(u.href, { waitUntil: 'load', timeout: 30000 }); marca('carga');
      await espera(900); if (accion) await accion(p);
      const suf = idioma === 'es' ? '' : '.' + idioma;
      if (CAPTURAS) await p.screenshot({ path: path.join(dir, nombre + suf + '-p1.jpg'), type: 'jpeg', quality: 80 });
      // recorre la página para que cargue lo diferido
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight && y < 30000; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); });
      await espera(300);
      marca('recorrido'); Object.assign(r, await p.evaluate(medir)); marca('medir');
      if (CAPTURAS) await p.screenshot({ path: path.join(dir, nombre + suf + '.jpg'), type: 'jpeg', quality: 72, fullPage: true }); marca('captura');
      if (CON_AXE) { const cdp = await p.createCDPSession(); await cdp.send('Page.setBypassCSP', { enabled: true }); await p.evaluate(AXE); r.axe = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => ({ id: v.id, imp: v.impact, n: v.nodes.length, ej: v.nodes.slice(0, 2).map((n) => n.target.join(' ') + (n.any[0]?.message ? ' — ' + n.any[0].message.slice(0, 160) : '')) }))); }
    } catch (x) { r.fallo = String(x).slice(0, 300); }
    marca('axe'); r.tiempos = T; r.avisos = [...new Set(avisos)]; informe.push(r); fs.appendFileSync(path.join(SALIDA, 'informe.ndjson'), JSON.stringify(r) + '\n'); await ctx.close();
    const m = []; if (r.fallo) m.push('FALLO ' + r.fallo); if (r.ancho > r.W) m.push(`DESBORDE ${r.ancho}>${r.W}`); if (r.fuera?.length) m.push('fuera ' + r.fuera.length); if (r.cortados?.length) m.push('cortados ' + r.cortados.length); if (r.altoCorto?.length) m.push('altoCorto ' + r.altoCorto.length); if (r.dedo?.length) m.push('dedo<24 ' + r.dedo.length); if (r.avisos.length) m.push('consola ' + r.avisos.length); if (r.axe?.length) m.push('axe ' + r.axe.map((a) => a.id + '×' + a.n).join(',')); if (r.rotas?.length) m.push('img rotas ' + r.rotas.length);
    console.log(`${ancho} ${idioma} ${nombre.padEnd(18)} alto ${String(r.alto ?? '-').padStart(6)} pal ${String(r.palabras1 ?? '-').padStart(4)}/${String(r.palabras ?? '-').padStart(5)} letras ${Object.keys(r.tam || {}).length} fam ${Object.keys(r.fam || {}).length} ${m.join(' | ')}${args.includes('--tiempos') ? ' ' + JSON.stringify(T) : ''}`);
  }
}
await Promise.all(Array.from({ length: Math.min(+opt('a-la-vez', 3), cola.length) }, obrero));
await cerrar(nav);
servidor.cerrar(); process.exit(0);
