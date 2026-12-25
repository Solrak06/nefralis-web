// De los textos recogidos, cuáles se quedan de verdad en español: pasa cada uno por el motor (assets/i18n.js) con el diccionario puesto, sin navegador.
//   node herramientas/i18n_pendiente.mjs [salida.json]      un segundo por idioma; se pasa después de i18n_construir.py
// pendiente_<idioma>.json apunta de más: no sabe de plantillas («Quitar «{x}»») ni de párrafos partidos en frases.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const AQ = path.dirname(fileURLToPath(import.meta.url)), lee = f => JSON.parse(fs.readFileSync(path.join(AQ, f), 'utf8')), MOTOR = fs.readFileSync(path.join(AQ, '../assets/i18n.js'), 'utf8');
const nada = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : nada, apply: () => nada, construct: () => nada, set: () => true });
const todo = {};
for (const lang of ['en', 'pt', 'fr', 'it', 'de']) {
  const w = { __NEF_LANG: lang };
  const doc = new Proxy({ readyState: 'complete', currentScript: { src: 'http://x/assets/i18n.js' } }, { get: (t, k) => k in t ? t[k] : nada, set: () => true });
  const mundo = { window: w, document: doc, Document: function () {}, location: { search: '?i18n-falta', pathname: '/', href: 'http://x/', hash: '' }, navigator: { language: lang }, localStorage: nada, MutationObserver: class { observe() {} disconnect() {} }, NodeFilter: {}, Node: {},
    addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, Intl, console, URL, URLSearchParams,
    fetch: async u => ({ ok: true, json: async () => lee('../assets/i18n/' + u.split('/').pop().split('?')[0]) }) };
  vm.runInNewContext(MOTOR, mundo); await new Promise(r => setTimeout(r, 400));
  const P = lee(`i18n/pendiente_${lang}.json`), L = Array.isArray(P) ? P.map(x => typeof x === 'string' ? x : x[0]) : Object.keys(P);
  if (w.__nefTr('Ejercicios') === 'Ejercicios') throw new Error('el motor no ha cargado el diccionario de ' + lang);
  w.__I18N_FALTA.clear();
  // Lo que el motor no conoce suelto puede estar dentro de un párrafo ya traducido entero, o con su cifra o su nombre exactos: eso no falta.
  const claves = []; const junta = o => { for (const [k, v] of Object.entries(o)) { claves.push(k.replace(/\d+(?:[.,]\d+)*/g, '{n}')); if (v && typeof v === 'object') junta(v); } };
  junta(lee(`../assets/i18n/${lang}.json`)); junta(lee(`../assets/i18n/${lang}-tecnica.json`)); const todas = claves.join('\n');
  const esta = s => { if (!s.includes('{x}')) return todas.includes(s);
    const r = s.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{n\}/g, '\\{n\\}').replace(/\{x\}/g, '[^\\n]{1,60}?'); return new RegExp(r).test(todas); };
  const falta = []; for (const s of L) { const n = w.__I18N_FALTA.size; w.__nefTr(s.replace(/\{n\}/g, '7')); if (w.__I18N_FALTA.size > n && !esta(s)) falta.push(s); }
  todo[lang] = falta;
  console.log(lang, L.length, 'apuntados ·', todo[lang].length, 'sin traducir de verdad');
}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(todo, null, 1));
