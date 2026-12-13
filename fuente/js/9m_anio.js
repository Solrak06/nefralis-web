/* ═════════════ Tu año, accesibilidad, atajos y pantalla encendida ═════════════ */
const EQUIV=[[150,'ballenas azules','ballena azul'],[6,'elefantes africanos','elefante africano'],[1.5,'coches','coche'],[.6,'pianos de cola','piano de cola']];
function equivalencia(t){for(const [peso,pl,sg] of EQUIV){const n=t/peso;if(n>=1)return `lo que pesan ${fmt(n,n<10?1:0)} ${n>=1.05?pl:sg}`}return `más de ${fmt(t*1000,0)} kg`}
function datosAnio(ses,anio){
  const l=ses.filter(s=>new Date(s.fin).getFullYear()===anio);if(!l.length)return null;
  const dias=new Set(l.map(s=>new Date(s.fin).toDateString()));
  const ton=l.reduce((a,s)=>a+(s.volumen||0),0)/1000,horas=l.reduce((a,s)=>a+(s.fin-s.inicio),0)/3600e3;
  const porEj={},porG=Object.fromEntries(GRUPOS.map(g=>[g,0])),porMes=Array(12).fill(0),porHora={};
  l.forEach(s=>{porMes[new Date(s.fin).getMonth()]++;const h=new Date(s.inicio||s.fin).getHours();const fr=h<9?'por la mañana temprano':h<14?'por la mañana':h<18?'por la tarde':h<21?'a última hora de la tarde':'por la noche';porHora[fr]=(porHora[fr]||0)+1;
    s.ejs.forEach(x=>{porEj[x.id]=(porEj[x.id]||0)+x.series.length;const e=CATID[x.id];if(e)Object.entries(credito(e)).forEach(([g,w])=>{if(g in porG)porG[g]+=x.series.length*w})})});
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0];
  const d=[...dias].map(x=>new Date(x).getTime()).sort((a,b)=>a-b);let racha=0,c=0,prev=null;d.forEach(t=>{c=prev!=null&&Math.round((t-prev)/864e5)===1?c+1:1;racha=Math.max(racha,c);prev=t});
  const saltos=[];const primero={},ultimo={};l.forEach(s=>s.ejs.forEach(x=>{const b=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));if(!b)return;if(!primero[x.id])primero[x.id]=b;ultimo[x.id]=Math.max(ultimo[x.id]||0,b)}));
  Object.keys(primero).forEach(id=>{if(ultimo[id]>primero[id])saltos.push([id,primero[id],ultimo[id]])});saltos.sort((a,b)=>(b[2]/b[1])-(a[2]/a[1]));
  const ej=top(porEj),g=top(porG),mes=porMes.indexOf(Math.max(...porMes)),hora=top(porHora);
  return{anio,n:l.length,dias:dias.size,ton,horas,racha,ej:ej&&{id:ej[0],series:ej[1]},grupo:g&&g[1]>0?g[0]:null,mes,nMes:porMes[mes],hora:hora&&hora[0],saltos:saltos.slice(0,3),porMes};
}
function histAnio(ses){
  const anios=[...new Set(ses.map(s=>new Date(s.fin).getFullYear()))].sort((a,b)=>b-a);
  const sel=anios.includes(+leerLS('anioSel',0))?+leerLS('anioSel',0):anios[0];
  const A=datosAnio(ses,sel);if(!A)return '<p class="tenue">Sin sesiones este año.</p>';
  const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const mx=Math.max(1,...A.porMes);
  return `<div class="fila-btns" style="justify-content:space-between;margin-bottom:12px">${anios.length>1?`<div class="segmento">${anios.map(a=>`<button type="button" data-anio="${a}" aria-pressed="${a===sel}">${a}</button>`).join('')}</div>`:'<span></span>'}<button class="btn btn-sec btn-peq" type="button" data-anio-img>${svg('descargar',2)}Imagen de tu año</button></div>
   <div class="anio">
    <div class="anio-hero tarjeta"><span class="etq">Tu ${A.anio}</span><b class="anio-n num">${A.dias}</b><span>${A.dias===1?'día entrenando':'días entrenando'}</span><p class="tenue">${A.n} sesiones · ${fmt(A.horas,0)} horas</p></div>
    <div class="anio-c tarjeta"><span class="etq">Has levantado</span><b class="num">${fmt(A.ton,1)} t</b><p>${equivalencia(A.ton)}</p></div>
    <div class="anio-c tarjeta"><span class="etq">Mejor racha</span><b class="num">${A.racha} ${A.racha===1?'día':'días'}</b><p>${A.racha===1?'sin días seguidos todavía':'seguidos entrenando'}</p></div>
    ${A.ej?`<div class="anio-c tarjeta"><span class="etq">Tu ejercicio</span><b>${esc(CATID[A.ej.id]?.n||'')}</b><p>${A.ej.series} series en el año</p></div>`:''}
    ${A.grupo?`<div class="anio-c tarjeta"><span class="etq">El músculo que más trabajaste</span><b>${A.grupo}</b><p>contando las series de todo el año</p></div>`:''}
    <div class="anio-c tarjeta"><span class="etq">Tu mes</span><b>${MES[A.mes][0].toUpperCase()+MES[A.mes].slice(1)}</b><p>${A.nMes} sesiones</p><div class="anio-meses">${A.porMes.map((n,i)=>`<i style="height:${n/mx*100}%" class="${i===A.mes?'on':''}" title="${MES[i]}: ${n}"></i>`).join('')}</div></div>
    ${A.hora?`<div class="anio-c tarjeta"><span class="etq">Sueles entrenar</span><b>${A.hora}</b><p>la franja en la que más sesiones has hecho</p></div>`:''}
    ${A.saltos.length?`<div class="anio-c tarjeta anio-saltos"><span class="etq">Tus mayores saltos</span>${A.saltos.map(([id,a,b])=>`<div><span>${esc(CATID[id]?.n||id)}</span><span class="num">${fmt(a)} → <b>${fmt(b)}</b> kg</span><small class="sube">+${fmt((b/a-1)*100,0)} %</small></div>`).join('')}</div>`:''}
   </div>`;
}
async function tarjetaAnio(A){
  const {cv,c,W,H}=await lienzoBase();const [ra,ga,ba]=hexRgb(ap.color);
  c.font='800 26px Manrope, sans-serif';c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillText('MI AÑO EN NEFRALIS',72,120);
  c.font='700 200px Cinzel, Georgia, serif';c.fillStyle='#F4ECDD';c.fillText(String(A.anio),60,320);
  const filas=[[`${A.dias}`,'días entrenando'],[`${fmt(A.ton,1)} t`,equivalencia(A.ton)],[`${A.racha}`,'días seguidos, mi mejor racha'],[A.ej?CATID[A.ej.id]?.n||'':'—','mi ejercicio'],[A.grupo||'—','el músculo que más trabajé']];
  filas.forEach(([n,t],i)=>{const y=430+i*150;c.fillStyle='rgba(28,30,34,.85)';c.beginPath();c.roundRect?c.roundRect(72,y,W-144,124,20):c.rect(72,y,W-144,124);c.fill();
    c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillRect(72,y,6,124);
    c.font='800 52px Manrope, sans-serif';c.fillStyle='#E7E8EA';let s=n;while(c.measureText(s).width>W-220&&s.length>4)s=s.slice(0,-2);c.fillText(s,104,y+66);
    c.font='500 26px Manrope, sans-serif';c.fillStyle='#BCC0C6';c.fillText(t,104,y+104)});
  firma(c,W,H);return cv;
}

/* apariencia: tamaño de texto y movimiento */
ap.escala=leerLS('escala',1);ap.quieto=leerLS('quieto',false);
function aplicarAcces(){document.documentElement.style.setProperty('--escala',ap.escala);document.documentElement.classList.toggle('quieto',!!ap.quieto);
  $$('#escalaSel button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.e===ap.escala));const q=$('#quietoSel');if(q)q.checked=!!ap.quieto}
(function(){const cuerpo=$('.panel-cuerpo');if(!cuerpo)return;const d=document.createElement('div');
  d.innerHTML=`<span class="sub">Lectura</span><div class="segmento" id="escalaSel" style="margin-top:14px">${[[.9,'Pequeño'],[1,'Normal'],[1.1,'Grande'],[1.2,'Muy grande']].map(([e,n])=>`<button type="button" data-e="${e}" aria-pressed="false">${n}</button>`).join('')}</div>
   <label class="tenue" style="display:flex;gap:10px;align-items:center;margin-top:14px;font-size:14px"><input type="checkbox" id="quietoSel"> Reducir movimiento (sin brasas, rayos ni transiciones)</label>`;
  cuerpo.appendChild(d);
  $('#escalaSel').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;ap.escala=+b.dataset.e;guardarLS('escala',ap.escala);aplicarAcces()};
  $('#quietoSel').onchange=e=>{ap.quieto=e.target.checked;guardarLS('quieto',ap.quieto);aplicarAcces();toast(ap.quieto?'Movimiento reducido':'Movimiento normal')};
  aplicarAcces()})();

/* atajos de teclado */
const ATAJOS=[['Ctrl + K  o  /','Buscar en toda la web'],['Alt + 1 … 6','Inicio, Rutinas, Ejercicios, Aprende, Taller y La app'],['Ctrl + Z','Deshacer en el editor de rutinas'],['Esc','Cerrar un diálogo o el panel de apariencia'],['?','Ver estos atajos']];
function abrirAtajos(){abrirDialogo({titulo:'Atajos de teclado',cuerpo:`<dl class="atajos">${ATAJOS.map(([k,d])=>`<dt><kbd>${k.replace(/ \+ /g,'</kbd> + <kbd>').replace(/ o /,'</kbd> o <kbd>').replace(/ … /,'</kbd> … <kbd>')}</kbd></dt><dd>${d}</dd>`).join('')}</dl>`})}
addEventListener('keydown',e=>{if(/input|textarea|select/i.test(document.activeElement?.tagName||''))return;
  if(e.key==='?'&&!dlg.open){e.preventDefault();abrirAtajos();return}
  if(e.altKey&&/^[1-6]$/.test(e.key)){e.preventDefault();location.hash=['inicio','rutinas','ejercicios','aprende','taller','app'][+e.key-1]}});

/* pantalla encendida mientras hay una sesión en marcha */
let bloqueoPantalla=null;
function mantenerPantalla(si){
  if(si&&!bloqueoPantalla&&navigator.wakeLock){navigator.wakeLock.request('screen').then(w=>{bloqueoPantalla=w;w.addEventListener('release',()=>{bloqueoPantalla=null})},()=>{})}
  if(!si&&bloqueoPantalla){try{bloqueoPantalla.release()}catch(e){}bloqueoPantalla=null}
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&E.enCurso&&vistaActual==='rutinas')mantenerPantalla(true)});
