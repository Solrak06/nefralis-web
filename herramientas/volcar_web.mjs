// Saca de la aplicación los ejercicios y las plantillas que solo tiene la web, ya resueltos, y los deja en datos/web.json.
// Lo lee generar_paginas.py para hacer sus páginas. Se pasa después de construir.py si cambian 3a*, 3b* o 3_generador.js.
//   node herramientas/volcar_web.mjs
import fs from 'node:fs'; import path from 'node:path';
import { WEB, servir, abrir, cerrar, espera } from './servir.mjs';
const DENTRO = `cargarTecnica().then(()=>{const ej=CAT.filter(e=>e.web).map(({id,n,m,eq,t,f,d})=>({id,n,m,eq,t,f,d}));
  const pl=PLANES.filter(p=>!p.app).map(p=>{const x=datosPlan(p),{l}=materialDe(p,x.r);return{id:p.id,n:p.n,d:p.d,cat:p.cat,niv:x.nivel,min:x.min,mat:l,
    r:x.r.dias.map(d=>({n:d.nombre,min:minutosDia(d),t:d.tiempos?1:0,ejs:d.ejs.map(e=>d.tiempos?{id:e.id,n:CATID[e.id].n,s:e.series,tr:e.trab,de:e.desc}:{id:CATID[e.id].id,n:CATID[e.id].n,s:e.series,r:e.reps,seg:e.seg?1:0,de:e.desc})}))}});
  return JSON.stringify({cats:CATS_PLAN.slice(1),app:Object.fromEntries(PLANES.filter(p=>p.app).map(p=>[p.src.id,[p.cat,datosPlan(p).min]])),fi:Object.fromEntries(CAT.filter(e=>!e.web&&!e.propio).map(e=>[e.id,fichaTecnica(e)]).filter(x=>x[1])),sin:CAT.filter(e=>soloCuerpo(e)&&e.f!=='estiramiento'&&e.m!=='Cardio').map(e=>e.id),ej,pl})})`;
const sv = await servir(), nav = await abrir(), p = await nav.newPage();
p.on('pageerror', (e) => console.log('ERROR', e.message));
await p.setRequestInterception(true);
p.on('request', (r) => { if (!/assets\/app\.js/.test(r.url())) return r.continue(); const t = fs.readFileSync(path.join(WEB, 'herramientas/app.legible.js'), 'utf8'), i = t.lastIndexOf('})()'); r.respond({ contentType: 'text/javascript', body: t.slice(0, i) + '\n;window.__e=x=>eval(x);' + t.slice(i) }); });
await p.goto(sv.base + '?sinintro&lang=es#rutinas', { waitUntil: 'load' }); await espera(500);
const d = JSON.parse(await p.evaluate((x) => window.__e(x), DENTRO));
// un ejercicio o una plantilla por línea: así los cambios se ven bien en git
fs.writeFileSync(path.join(WEB, 'datos/web.json'), `{"cats":${JSON.stringify(d.cats)},\n"app":${JSON.stringify(d.app)},\n"sin":${JSON.stringify(d.sin)},\n"fi":{\n${Object.entries(d.fi).map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v)).join(",\n")}\n},\n"ej":[\n${d.ej.map((x) => JSON.stringify(x)).join(',\n')}\n],\n"pl":[\n${d.pl.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
console.log(d.ej.length, 'ejercicios de la web,', d.pl.length, 'plantillas,', d.sin.length, 'sin material');
await p.close(); await cerrar(nav); sv.cerrar(); process.exit(0);
