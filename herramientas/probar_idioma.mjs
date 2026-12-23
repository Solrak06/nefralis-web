// Cambia de idioma pulsando el globo, como una persona, en cinco pantallas (móvil y escritorio). El 23/12/2026 este cambio no
// funcionaba en las vistas de la web y ninguna prueba lo veía, porque todas entraban ya con ?lang=.
//   node herramientas/probar_idioma.mjs [https://solrak06.github.io/nefralis-web/]     sin dirección, la prueba en local
import { servir, abrir, cerrar, espera } from './servir.mjs';
const sv = process.argv[2] ? null : await servir(), U = process.argv[2] || sv.base, nav = await abrir(); let mal = 0;
for (const [ruta, w, l] of [['#inicio', 390, 'en'], ['#calorias', 390, 'fr'], ['#rutinas', 1440, 'de'], ['calorias/pizza/', 1440, 'it'], ['#ejercicios', 1440, 'pt']]) {
  const c = await nav.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: w, height: 844, hasTouch: w < 500, isMobile: w < 500 });
  await p.goto(U + ruta, { waitUntil: 'domcontentloaded', timeout: 20000 }); await p.waitForSelector('#nefIdioma', { timeout: 8000 });
  await p.click('#nefIdioma'); await espera(250);
  await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 8000 }).catch(() => 0), p.click(`#nefIdiomas [data-lang="${l}"]`)]);
  await espera(1200); const r = await p.evaluate(() => [document.documentElement.lang, location.hash]);
  if (r[0] !== l) mal++; console.log(r[0] === l ? 'bien' : 'MAL', ruta, w, l, JSON.stringify(r)); await c.close();
}
console.log(mal ? `FALLOS ${mal}` : 'idioma: todo bien'); await cerrar(nav); sv?.cerrar(); process.exit(mal ? 1 : 0);
