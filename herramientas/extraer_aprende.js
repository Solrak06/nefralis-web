// Saca de fuente/js los textos de «Aprende» (principios, mitos, glosario y guías) → datos/aprende.json
// Uso: node herramientas/extraer_aprende.js
const fs=require('fs'),path=require('path'),web=path.dirname(__dirname);
const lee=f=>fs.readFileSync(path.join(web,'fuente','js',f),'utf8');
const corta=(s,n)=>{const i=s.indexOf('const '+n+'=[');if(i<0)throw new Error('falta '+n);const j=s.indexOf('\n];',i);return s.slice(i+('const '+n+'=').length,j+2)};
const a=lee('7_aprende.js'),g=lee('9j_guias.js'),o={};
for(const n of ['PRINCIPIOS','MITOS','GLOSARIO'])o[n]=eval(corta(a,n));
o.GUIAS=eval(corta(g,'GUIAS'));
fs.writeFileSync(path.join(web,'datos','aprende.json'),JSON.stringify(o));
console.log(Object.entries(o).map(([k,v])=>k+': '+v.length).join(' · '));
