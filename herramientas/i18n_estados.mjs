#!/usr/bin/env node
// Recorre la web en otro idioma pulsándolo todo, con datos de ejemplo, y apunta los textos que se quedan en español.
//   node herramientas/i18n_estados.mjs <salida.json> [--lang de] [--datos semilla.json] [--seg 25] (segundos por vista)
// Lo que i18n_recoger.py no ve: errores, sugerencias, avisos, sesiones en marcha y diálogos de segundo nivel.
import fs from 'node:fs'; import { servir, abrir, cerrar, espera } from './servir.mjs';
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const sv = await servir(), lang = opt('lang', 'de'), datos = opt('datos') ? fs.readFileSync(opt('datos'), 'utf8') : '';
const nav = await abrir(), F = new Map();
const V = ['inicio', 'calorias', 'ejercicios', 'rutinas', 'rutinas/pegar', 'rutinas/planes', 'rutinas/mis', 'rutinas/entrenar', 'rutinas/historial', 'atletas=boxeo', 'atletas=running', 'app', 'aprende', 'taller', 'entrenadores', 'gimnasios', 'precios', 'cuenta', 'marca', 'versiones', 'privacidad'];
const RECORRE = async ([sub, seg]) => {
  const zz = ms => new Promise(r => setTimeout(r, ms)), ve = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && !e.disabled; };
  const NO = '.topbar *,footer *,.barra-movil *,#nefIdioma *,a[target=_blank],a[href*=".html"],a[download],input[type=file]', visto = new Set(), fin = Date.now() + seg * 1000;
  const firma = e => e.tagName + '.' + String(e.className).replace(/\b(on|activo|vista)\b/g, '') + JSON.stringify({ a: e.dataset.a, h: e.dataset.h, p: e.dataset.p, s: e.dataset.s, as: e.dataset.as }) + (e.dataset.a || e.dataset.h || e.dataset.p ? '' : e.textContent.trim().replace(/\d+/g, '#').slice(0, 24));
  const lista = z => [...z.querySelectorAll('button,summary,[role=tab],a[href^="#"],select,input:not([type=file])')].filter(e => !e.matches(NO) && ve(e));
  const usa = async e => { try { if (e.tagName === 'SELECT') { for (const o of [...e.options].slice(0, 8)) { e.value = o.value; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await zz(50); } } else if (e.tagName === 'INPUT') { if (/checkbox|radio/.test(e.type)) e.click(); else for (const v of ['zzz', '7', '900', '']) { e.value = e.type === 'number' || e.type === 'range' ? v.replace(/\D/g, '') : v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await zz(60); } } else e.click(); } catch (x) { } await zz(130); };
  const h0 = location.hash, vuelve = async () => { if (location.hash !== h0) { location.hash = h0; await zz(250); } if (sub) { document.querySelector(`#subRut [data-s=${sub}]`)?.click(); await zz(150); } };
  if (sub) { await vuelve(); }
  let n = 0, seco = 0;
  while (Date.now() < fin && seco < 2) {
    const d = document.querySelector('dialog[open]'), z = d || document.querySelector('.vista.activa,.vista.on') || document.querySelector('main') || document.body;
    const e = lista(z).find(x => !visto.has(firma(x)));
    if (e) { visto.add(firma(e)); n++; await usa(e); seco = 0; continue; }
    if (d) { d.close(); await zz(120); continue; }
    seco++; await vuelve();
  }
  return [n, [...(window.__I18N_FALTA || new Map()).entries()]];
};
for (const v of V) {
  const [h, sub] = v.split('/'), ctx = await nav.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 1280, height: 900 });
  p.on('dialog', d => d.accept().catch(() => { })); p.on('pageerror', e => console.log('ERR', v, e.message.slice(0, 160)));
  if (datos) await p.evaluateOnNewDocument(e => { try { if (!localStorage.getItem('nef_estado')) localStorage.setItem('nef_estado', e); } catch { } }, datos);
  try { await p.goto(sv.base + '?sinintro&i18n-falta&lang=' + lang + '#' + h, { waitUntil: 'load' }); await espera(700); const [n, l] = await p.evaluate(RECORRE, [sub || '', +opt('seg', 25)]); l.forEach(([k, c]) => F.set(k, (F.get(k) || 0) + c)); console.log(v, 'pulsados', n, 'sin traducir', l.length); } catch (e) { console.log('FALLO', v, e.message.slice(0, 120)); }
  await ctx.close(); fs.writeFileSync(args[0], JSON.stringify([...F.entries()].sort((a, b) => b[1] - a[1]), null, 0));
}
console.log(F.size, 'textos'); await cerrar(nav); sv.cerrar(); process.exit(0);
