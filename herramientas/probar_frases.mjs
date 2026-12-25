// Comprueba que la web entiende lo que la gente escribe (herramientas/frases.txt). Se pasa después de construir.py.
//   node herramientas/probar_frases.mjs [solo este tipo]
import fs from 'node:fs'; import path from 'node:path';
import { WEB, servir, abrir, cerrar, espera } from './servir.mjs';
const solo = process.argv[2], L = fs.readFileSync(path.join(WEB, 'herramientas/frases.txt'), 'utf8').split(/\r?\n/).filter((l) => l && l[0] !== '#').map((l) => l.split(' | ').map((x) => x.trim())).filter((l) => !solo || l[0] === solo);
const DENTRO = `cargarSitioB().then(()=>NefralisSitio.marcas('cadenas')).then(()=>NefralisSitio.marcas('super')).then(()=>{const S=NefralisSitio,D=SITIO_B.d,F={
  comida:t=>S.leerComida(t,D.D).map(x=>x.l?x.l[0].n+(x.l[0].ma?' ('+x.l[0].ma+')':'')+' '+S.gramosDe(x.l[0],x.n,x.f):'¿'+x.nada+'?').join(' + '),
  buscar:t=>{const r=buscarSitio(t)[0];return r?r.tipo+':'+(r.x?r.x.n.toLowerCase():r.M?r.M.e.n.toLowerCase():''):'nada'},
  rutina:t=>{pedidoAntes=leerPedido(t);aMano={};pedido=t;const {c,pl}=rutinaPedida();return pl?'plan:'+pl.n:[c.objetivo,c.nivel,c.foco||'-',c.material,c.dias+'d',c.minutos+'m',...(c.molestias||[]),c.deporte&&'deporte:'+c.deporte].filter(Boolean).join(' ')},
  marca:t=>{const M=leerMarca(t);return M?M.e.id+' '+(M.kg??'-')+' x '+M.reps:'nada'},
  ejercicio:t=>{const l=ordenarEj(filtrarEj({...fEj,q:t}),t);return l.length?(l.leido?.duele?'cuida '+l.leido.duele.join(' ')+': ':'')+l.slice(0,3).map(e=>e.id).join(' ')+(l.some(e=>e.id==='w_rodillas_arriba')?' +rodillas_arriba':''):'nada'},
  dia:t=>{const n=S.leerNecesidad(t);return n?[n.peso,n.alto,n.edad,n.sexo,n.obj].filter(Boolean).join(' '):'nada'}};
  return ${JSON.stringify(L)}.map(([k,t])=>{try{return F[k](t)}catch(e){return 'ERROR '+e.message}})})`;
const sv = await servir(), nav = await abrir(), p = await nav.newPage();
await p.setRequestInterception(true);
p.on('request', (r) => { if (!/assets\/app\.js/.test(r.url())) return r.continue(); const t = fs.readFileSync(path.join(WEB, 'herramientas/app.legible.js'), 'utf8'), i = t.lastIndexOf('})()'); r.respond({ contentType: 'text/javascript', body: t.slice(0, i) + '\n;window.__e=x=>eval(x);' + t.slice(i) }); });
await p.goto(sv.base + '?sinintro&lang=es#rutinas', { waitUntil: 'load' }); await espera(500);
const R = await p.evaluate((x) => window.__e(x), DENTRO);
const bien = ([k, , q], r) => k === 'rutina' ? (q.startsWith('plan:') ? r.startsWith(q) : q.split(' ').every((w) => r.split(' ').includes(w))) : k === 'buscar' || k === 'ejercicio' ? r.startsWith(q) : r === q;
let mal = 0; L.forEach((l, i) => { if (!bien(l, R[i])) { mal++; console.log(`MAL  ${l[0]} «${l[1]}»: esperaba «${l[2]}» y sale «${R[i]}»`); } });
console.log(`${L.length - mal} de ${L.length} frases bien`);
/* volver otro día con un pedido guardado: la página tiene que arrancar igual */
const fallos = []; p.on('pageerror', (e) => fallos.push(e.message));
for (const t of ['glúteo y pierna 2 días', 'brazos en casa', 'boxeo']) {
  await p.evaluate((x) => { localStorage.setItem('nef_pedido', JSON.stringify(x)); }, t); await p.goto(sv.base + '?sinintro&lang=es&v=' + encodeURIComponent(t) + '#rutinas', { waitUntil: 'load' }); await espera(400);
  const n = await p.evaluate(() => document.querySelectorAll('#rtRes .rt-dia').length); if (!n || fallos.length) { mal++; console.log(`MAL  al volver con «${t}» guardado: ${n} días en pantalla. ${fallos.join(' ')}`); }
}
await p.evaluate(() => localStorage.clear());
await p.close(); await cerrar(nav); sv.cerrar(); process.exit(mal ? 1 : 0);
