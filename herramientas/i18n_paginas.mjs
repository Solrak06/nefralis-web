#!/usr/bin/env node
// Textos sin traducir de las páginas sueltas y de las vistas de la aplicación, en un solo navegador. Lo usan i18n_recoger_paginas.py e i18n_comprobar.py.
//   node herramientas/i18n_paginas.mjs <recoger|en|pt|fr|it|de> <salida.json> < lista de rutas en JSON
// Escribe {ruta: [[texto, veces], …]}. «recoger» = diccionario vacío, sale todo; con un idioma, solo lo que sigue en español.
import fs from 'node:fs'; import { servir, abrir, cerrar, espera } from './servir.mjs';
const [modo, salida] = process.argv.slice(2), rutas = JSON.parse(fs.readFileSync(0, 'utf8')), q = modo === 'recoger' ? 'i18n-recoger' : `lang=${modo}&i18n-falta`;
const s = await servir(), n = await abrir(), r = {};
async function obrero() {
  const p = await n.newPage(); await p.setViewport({ width: 1280, height: 900 });
  while (rutas.length) {
    const ruta = rutas.shift(), [u, h] = ruta.split('#');
    try { if (h) await p.goto('about:blank'); await p.goto(`${s.base}${u}${u.includes('?') ? '&' : '?'}${q}${h ? '#' + h : ''}`, { waitUntil: 'load', timeout: 45000 }); await espera(h ? 1500 : 500); r[ruta] = await p.evaluate(() => [...(window.__I18N_FALTA || new Map())]); }
    catch (x) { console.log('sin datos', ruta, String(x).slice(0, 80)); }
  }
}
await Promise.all(Array.from({ length: 4 }, obrero)); fs.writeFileSync(salida, JSON.stringify(r)); await cerrar(n); s.cerrar(); process.exit(0);
