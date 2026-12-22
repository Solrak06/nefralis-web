#!/usr/bin/env node
// Peso (KB transferidos, comprimidos), peticiones, LCP y CLS en móvil con CPU ×4 y red 4G lenta. Mediana de 3.
//   node herramientas/peso.mjs [ruta …]
import { servir, abrir, cerrar, espera } from './servir.mjs';
const s = await servir(), n = await abrir(); const R = process.argv.slice(2);
for (const ruta of R.length ? R : ['?sinintro&lang=es', '?sinintro&lang=es#calorias', 'calorias/huevo-cocido/?lang=es', 'ejercicios/press-banca-con-barra/?lang=es']) { const v = [];
  for (let i = 0; i < 3; i++) { const c = await n.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const k = await p.createCDPSession(); await k.send('Network.enable'); await k.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 1.0, uploadThroughput: 750e3 / 8 }); await k.send('Emulation.setCPUThrottlingRate', { rate: 4 }); let b = 0, q = 0; k.on('Network.loadingFinished', (e) => { b += e.encodedDataLength; q++; });
    await p.evaluateOnNewDocument(() => { window.__l = 0; window.__c = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__c += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(s.base + ruta, { waitUntil: 'load', timeout: 60000 }); await espera(1500); v.push({ b, q, ...(await p.evaluate(() => ({ l: __l, c: __c }))) }); await c.close(); }
  v.sort((a, b) => a.l - b.l); const m = v[1]; console.log(ruta.padEnd(46), `${Math.round(m.b / 1024)} KB · ${m.q} peticiones · LCP ${(m.l / 1000).toFixed(2)} s · CLS ${m.c.toFixed(3)}`); }
await cerrar(n); s.cerrar(); process.exit(0);
