/* Nefralis · calculadoras compartidas (páginas de consulta y web principal) y barra de la app.
   Cada calculadora se monta sobre un elemento con data-w="…". Los datos salen de assets/datos/sitio.json. */
(()=>{'use strict';
const RAIZ=document.documentElement.dataset.raiz||'';
/* AdSense: pon aquí el ID de editor (ca-pub-…) cuando esté aprobado. Vacío = sin anuncios y sin huecos. */
const ADS={cliente:''};

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const n0=n=>Math.round(n).toLocaleString('es-ES');
const n1=n=>(Math.round(n*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:0};
const mayus=s=>s.charAt(0).toUpperCase()+s.slice(1);
const LS={leer(k,d){try{const v=localStorage.getItem('nef_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},guardar(k,v){try{localStorage.setItem('nef_'+k,JSON.stringify(v))}catch(e){}}};
let datos=null;
const cargar=()=>datos||(datos=fetch(RAIZ+'assets/datos/sitio.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{datos=null;throw e}));
const seg=(el,alCambiar)=>{el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));alCambiar(b.dataset.v)})};
const segHTML=(ops,act)=>ops.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===act}">${t}</button>`).join('');
const cifras=(k,p,h,g)=>`<div class="w-cifras"><div class="w-cifra k"><b>${n0(k)}</b><span>kcal</span></div><div class="w-cifra p"><b>${n1(p)} g</b><span>Proteína</span></div><div class="w-cifra h"><b>${n1(h)} g</b><span>Hidratos</span></div><div class="w-cifra g"><b>${n1(g)} g</b><span>Grasa</span></div></div>`;
const reparto=(p,h,g)=>{const t=p*4+h*4+g*9||1;const a=[p*4/t*100,h*4/t*100,g*9/t*100];return `<div class="s-reparto" role="img" aria-label="Reparto de las calorías: ${n0(a[0])} % proteína, ${n0(a[1])} % hidratos, ${n0(a[2])} % grasa"><i class="p" style="width:${a[0]}%"></i><i class="h" style="width:${a[1]}%"></i><i class="g" style="width:${a[2]}%"></i></div><div class="s-leyenda"><span class="p">Proteína ${n0(a[0])} %</span><span class="h">Hidratos ${n0(a[1])} %</span><span class="g">Grasa ${n0(a[2])} %</span></div>`};

/* ───────── gramos de un alimento (ficha) ───────── */
function wGramos(el){
  const d=el.dataset,a={k:+d.k,p:+d.p,h:+d.h,g:+d.g,u:+d.u,n:d.n};
  const past=[50,100,150,200,300].map(x=>`<button type="button" data-g="${x}">${x} g</button>`).join('')+(a.u?[1,2,3].map(x=>`<button type="button" data-g="${a.u*x}">${x} ${x>1?'unidades':'unidad'}</button>`).join(''):'');
  el.innerHTML=`<div class="w-tit"><b>Calcula tu ración</b><span>${esc(mayus(a.n))}</span></div>
    <label class="w-c"><span>Gramos</span><input class="w-in" type="number" inputmode="decimal" min="0" step="5" value="${a.u||100}"></label>
    <div class="w-pastillas">${past}</div><div class="w-res" aria-live="polite"></div>`;
  const inp=$('input',el),res=$('.w-res',el);
  const pinta=()=>{const f=num(inp.value)/100;res.innerHTML=cifras(a.k*f,a.p*f,a.h*f,a.g*f)+(a.u?`<p class="w-ayuda">Una unidad pesa unos ${n0(a.u)} g.</p>`:'');
    document.dispatchEvent(new CustomEvent('nef-gramos',{detail:{g:f*100,kcal:a.k*f}}))};
  inp.addEventListener('input',pinta);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){inp.value=b.dataset.g;pinta()}});
  pinta();
}

/* ───────── plato: buscador de alimentos y suma ───────── */
async function wPlato(el){
  el.innerHTML=`<div class="w-tit"><b>Analiza tu comida</b><span>Sin cuenta · se guarda en este navegador</span></div>
    <div class="w-busca"><label class="s-salto" for="wpB">Busca un alimento</label><input class="s-campo" id="wpB" style="width:100%" type="search" autocomplete="off" placeholder="Busca un alimento: pollo, arroz, tortilla de patatas…" role="combobox" aria-expanded="false" aria-controls="wpS"><div class="w-sug" id="wpS" role="listbox" hidden></div></div>
    <div class="w-plato" id="wpL"></div><div class="w-res" id="wpR" aria-live="polite"></div>`;
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los alimentos. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.al.map(a=>[a.id,a]));
  let plato=LS.leer('plato',[]).filter(x=>porId[x.id]);
  const b=$('#wpB',el),s=$('#wpS',el),L=$('#wpL',el),R=$('#wpR',el);let act=-1,ops=[];
  const meta=()=>LS.leer('metaKcal',0);
  const total=()=>plato.reduce((t,x)=>{const a=porId[x.id],f=x.g/100;t.k+=a.k*f;t.p+=a.p*f;t.h+=a.h*f;t.g+=a.g*f;return t},{k:0,p:0,h:0,g:0});
  const pintaTotal=()=>{
    if(!plato.length){R.innerHTML='';return}
    const t=total(),m=meta();
    R.innerHTML=cifras(t.k,t.p,t.h,t.g)+reparto(t.p,t.h,t.g)+(m?`<p class="w-meta">Es el <b>${n0(t.k/m*100)} %</b> de tus ${n0(m)} kcal diarias.</p><div class="w-barra"><i class="${t.k>m?'pasado':''}" style="width:${Math.min(100,t.k/m*100)}%"></i></div>`:'')+
      `<div class="w-pastillas"><button type="button" data-ac="copiar">Copiar resumen</button><button type="button" data-ac="vaciar">Vaciar</button></div>`;
  };
  const pinta=()=>{
    L.innerHTML=plato.length?plato.map((x,i)=>{const a=porId[x.id];return `<div class="w-linea" data-i="${i}"><div style="min-width:0"><a href="${RAIZ}calorias/${a.s}/">${esc(mayus(a.n))}</a><small>${n0(a.k)} kcal / 100 g</small></div><input class="w-in" type="number" inputmode="decimal" min="0" step="5" value="${x.g}" aria-label="Gramos de ${esc(a.n)}"><output>${n0(a.k*x.g/100)} <small>kcal</small></output><button class="w-x" type="button" aria-label="Quitar ${esc(a.n)}">×</button></div>`}).join(''):'<div class="w-hueco">Añade lo que has comido y verás calorías, proteína, hidratos y grasa al momento.</div>';
    pintaTotal();
  };
  const guarda=()=>LS.guardar('plato',plato);
  const cierra=()=>{s.hidden=true;b.setAttribute('aria-expanded','false');act=-1};
  const sugiere=()=>{
    const q=norm(b.value.trim());if(!q){cierra();return}
    ops=D.al.map(a=>{const nn=norm(a.n);const al=(a.al||[]).map(norm);let p=nn===q?0:al.includes(q)?.5:nn.startsWith(q)?1:nn.includes(q)?2:al.some(x=>x.includes(q))?3:9;return [p,a]}).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]||x[1].n.length-y[1].n.length).slice(0,8).map(x=>x[1]);
    s.innerHTML=ops.length?ops.map((a,i)=>`<button type="button" role="option" data-i="${i}">${esc(mayus(a.n))}<span>${n0(a.k)} kcal · ${n1(a.p)} g prot.</span></button>`).join(''):'<p>No lo tenemos todavía. Prueba con otro nombre.</p>';
    s.hidden=false;b.setAttribute('aria-expanded','true');act=-1;
  };
  const anade=a=>{plato.push({id:a.id,g:a.u||100});guarda();pinta();b.value='';cierra();b.focus()};
  b.addEventListener('input',sugiere);b.addEventListener('focus',sugiere);
  b.addEventListener('keydown',e=>{
    if(s.hidden||!ops.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+ops.length)%ops.length;$$('button',s).forEach((x,i)=>x.classList.toggle('activa',i===act))}
    else if(e.key==='Enter'){e.preventDefault();anade(ops[Math.max(act,0)])}
    else if(e.key==='Escape')cierra();
  });
  s.addEventListener('click',e=>{const x=e.target.closest('[data-i]');if(x)anade(ops[+x.dataset.i])});
  document.addEventListener('click',e=>{if(!el.contains(e.target))cierra()});
  L.addEventListener('input',e=>{const l=e.target.closest('.w-linea');if(!l)return;const x=plato[+l.dataset.i];x.g=Math.max(0,num(e.target.value));guarda();$('output',l).innerHTML=`${n0(porId[x.id].k*x.g/100)} <small>kcal</small>`;pintaTotal()});
  L.addEventListener('click',e=>{const q=e.target.closest('.w-x');if(!q)return;plato.splice(+q.closest('.w-linea').dataset.i,1);guarda();pinta()});
  R.addEventListener('click',e=>{const a=e.target.closest('[data-ac]');if(!a)return;
    if(a.dataset.ac==='vaciar'){plato=[];guarda();pinta()}
    else{const t=total();const txt=plato.map(x=>`${mayus(porId[x.id].n)} · ${n0(x.g)} g · ${n0(porId[x.id].k*x.g/100)} kcal`).join('\n')+`\nTotal: ${n0(t.k)} kcal · P ${n1(t.p)} g · H ${n1(t.h)} g · G ${n1(t.g)} g\n(nefralis)`;
      (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{a.textContent='Copiado'},()=>{a.textContent='No se ha podido copiar'});setTimeout(()=>{a.textContent='Copiar resumen'},1600)}});
  addEventListener('nef-meta',pintaTotal);
  pinta();
}

/* ───────── calorías y macros diarios (Mifflin-St Jeor, como el plan de la app) ───────── */
function wNecesidades(el){
  const v=Object.assign({sexo:'h',edad:30,alto:175,peso:75,act:'1.55',obj:'mantener'},LS.leer('necesidades',{}));
  el.innerHTML=`<div class="w-tit"><b>Tus calorías diarias</b><span>Mifflin-St Jeor</span></div>
    <div class="w-fila"><div class="w-c"><span>Sexo</span><div class="w-seg" data-k="sexo">${segHTML([['h','Hombre'],['m','Mujer']],v.sexo)}</div></div>
      <label class="w-c"><span>Edad</span><input class="w-in" data-k="edad" type="number" inputmode="numeric" min="14" max="90" value="${v.edad}"></label>
      <label class="w-c"><span>Altura · cm</span><input class="w-in" data-k="alto" type="number" inputmode="numeric" min="120" max="230" value="${v.alto}"></label>
      <label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="peso" type="number" inputmode="decimal" min="30" max="250" step="0.5" value="${v.peso}"></label></div>
    <div class="w-fila" style="margin-top:12px"><label class="w-c"><span>Actividad</span><select class="w-sel" data-k="act">
      ${[['1.2','Sedentario: trabajo sentado'],['1.375','Ligero: deporte 1-2 días'],['1.55','Moderado: deporte 3-5 días'],['1.725','Alto: deporte 6-7 días'],['1.9','Muy alto: doble sesión']].map(([a,t])=>`<option value="${a}"${a===v.act?' selected':''}>${t}</option>`).join('')}</select></label>
      <div class="w-c"><span>Objetivo</span><div class="w-seg" data-k="obj">${segHTML([['perder','Perder'],['mantener','Mantener'],['ganar','Ganar']],v.obj)}</div></div></div>
    <div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    const basal=10*v.peso+6.25*v.alto-5*v.edad+(v.sexo==='h'?5:-161),gasto=basal*num(v.act);
    const kcal=gasto*(v.obj==='perder'?.85:v.obj==='ganar'?1.1:1);
    const p=v.peso*(v.obj==='perder'?2:v.obj==='ganar'?1.8:1.6),g=Math.max(kcal*.25/9,v.peso*.6),h=Math.max(0,(kcal-p*4-g*9)/4);
    if(!(basal>0)){res.innerHTML='<p class="w-ayuda">Revisa los datos.</p>';return}
    res.innerHTML=cifras(kcal,p,h,g)+`<p class="w-ayuda">Metabolismo basal: <b>${n0(basal)} kcal</b> · gasto diario: <b>${n0(gasto)} kcal</b>. ${v.obj==='perder'?'Déficit del 15 %.':v.obj==='ganar'?'Superávit del 10 %.':'Para mantener el peso.'} Es una estimación: ajústala según cómo cambie tu peso en 2-3 semanas.</p>`;
    LS.guardar('necesidades',v);LS.guardar('metaKcal',Math.round(kcal));dispatchEvent(new Event('nef-meta'));
  };
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;v[k]=k==='act'?e.target.value:num(e.target.value);v.mio=true;pinta()});
  $$('.w-seg',el).forEach(s=>seg(s,x=>{v[s.dataset.k]=x;v.mio=true;pinta()}));
  pinta();
}

/* ───────── nivel de fuerza: escalón de Nefralis y top % ───────── */
const slugEsc=s=>norm(s);
function nivelDe(valor,umbrales,top){
  let i=0;for(let k=0;k<umbrales.length;k++)if(valor>=umbrales[k])i=k;
  const sig=umbrales[i+1],frac=sig!=null?Math.min(1,Math.max(0,(valor-umbrales[i])/(sig-umbrales[i]||1))):Math.min(1,(valor-umbrales[i])/(umbrales[i]*.15||1));
  const a=Math.log(top[i]),b=Math.log(i+1<top.length?top[i+1]:0.01);
  return {i,frac,top:Math.exp(a+(b-a)*frac),sig};
}
const fTop=t=>t>=10?n0(t):t>=1?n1(t):(Math.round(t*100)/100).toLocaleString('es-ES');
const fSup=s=>s>=99?(Math.floor(s*100)/100).toLocaleString('es-ES'):s>=90?n1(s):n0(s);
async function wFuerza(el){
  const fijo=el.dataset.id||'';
  const v=Object.assign({id:'press_banca_barra',sexo:'h',pc:80,kg:60,reps:5},LS.leer('fuerza',{}));if(fijo)v.id=fijo;
  el.innerHTML='<div class="w-tit"><b>¿Qué nivel tienes?</b><span>Cargando…</span></div>';
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los ejercicios. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.ej.map(e=>[e.id,e]));if(!porId[v.id])v.id='press_banca_barra';
  el.innerHTML=`<div class="w-tit"><b>¿Qué nivel tienes?</b><span>Los 12 escalones de la app</span></div>
    ${fijo?'':`<label class="w-c" style="margin-bottom:12px"><span>Ejercicio</span><select class="w-sel" data-k="id">${[...new Set(D.ej.map(e=>e.m))].map(m=>`<optgroup label="${esc(m)}">${D.ej.filter(e=>e.m===m).map(e=>`<option value="${e.id}"${e.id===v.id?' selected':''}>${esc(e.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`}
    <div class="w-fila"><div class="w-c"><span>Sexo</span><div class="w-seg" data-k="sexo">${segHTML([['h','Hombre'],['m','Mujer']],v.sexo)}</div></div>
      <label class="w-c" data-solo="0"><span>Tu peso · kg</span><input class="w-in" data-k="pc" type="number" inputmode="decimal" min="30" max="250" step="0.5" value="${v.pc}"></label>
      <label class="w-c" data-solo="0"><span>Levantas · kg</span><input class="w-in" data-k="kg" type="number" inputmode="decimal" min="0" step="0.5" value="${v.kg}"></label>
      <label class="w-c"><span data-reps>Repeticiones</span><input class="w-in" data-k="reps" type="number" inputmode="numeric" min="1" max="200" value="${v.reps}"></label></div>
    <div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    const e=porId[v.id],peso=e.t===0;
    $$('[data-solo]',el).forEach(x=>x.hidden=!peso);$('[data-reps]',el).textContent=e.t===2?'Segundos':'Repeticiones';
    const base=v.sexo==='h'?e.h:e.f,um=peso?base.map(x=>Math.round(x*v.pc*2)/2):base,uni=peso?'kg':e.t===2?'s':'reps';
    const rm=peso?(v.reps<=1?v.kg:v.kg*(1+v.reps/30)):v.reps;
    if(!(rm>0)||(peso&&!(v.pc>0))){res.innerHTML='<p class="w-ayuda">Escribe tu marca para ver tu nivel.</p>';return}
    const r=nivelDe(rm,um,D.top),nombre=D.esc[r.i];
    const falta=r.sig!=null?r.sig-rm:0;
    res.innerHTML=`<div class="w-nivel"><img src="${RAIZ}assets/escalones/${slugEsc(nombre)}.webp" alt="" width="96" height="96"><div><em>${esc(e.n)}</em><b>${esc(nombre)}</b><p>Superas aproximadamente al <strong>${fSup(100-r.top)} %</strong> de quienes entrenan${peso?` · 1RM estimado: <b>${n1(rm)} kg</b> (${(Math.round(rm/v.pc*100)/100).toLocaleString('es-ES')} × tu peso)`:''}</p></div></div>
      <div class="w-escala" role="img" aria-label="Escalón ${r.i+1} de 12">${D.esc.map((_,i)=>`<i class="${i<r.i?'hecho':i===r.i?'aqui':''}"></i>`).join('')}</div><div class="w-escala-pie"><span>Iniciado</span><span>Titán</span></div>
      <p class="w-sig">${r.sig!=null?`Para subir a <b>${esc(D.esc[r.i+1])}</b> (top ${fTop(D.top[r.i+1])} %) necesitas <b>${peso?n1(r.sig)+' kg de 1RM':n0(r.sig)+' '+uni}</b>: te ${falta===1&&!peso?'falta':'faltan'} <b>${peso?n1(falta)+' kg':n0(Math.ceil(falta))+' '+uni}</b>.`:'Estás en el último escalón: <b>Titán</b>. Menos del 0,1 % llega aquí.'}</p>
      ${fijo?'':`<p class="w-ayuda"><a href="${RAIZ}ejercicios/${e.s}/">Técnica, variantes y tabla completa de ${esc(e.n.toLowerCase())} →</a></p>`}`;
    LS.guardar('fuerza',v);
    document.dispatchEvent(new CustomEvent('nef-fuerza',{detail:{id:v.id,um,i:r.i,sexo:v.sexo,pc:v.pc}}));
  };
  /* mio: el peso y el sexo los ha escrito la persona (no son los de partida); otras partes de la web solo los usan entonces */
  el.addEventListener('input',x=>{const k=x.target.dataset.k;if(!k)return;v[k]=k==='id'?x.target.value:num(x.target.value);if(k==='pc')v.mio=true;pinta()});
  seg($('.w-seg',el),x=>{v.sexo=x;v.mio=true;pinta()});
  pinta();
}
/* la tabla de escalones de la ficha sigue a la calculadora (tu peso y tu sexo) */
document.addEventListener('nef-fuerza',e=>{const t=$('[data-tabla-escalones]');if(!t)return;const d=e.detail;
  $$('tbody tr',t).forEach((tr,i)=>{tr.classList.toggle('yo',i===d.i);const c=$('[data-um]',tr);if(c)c.textContent=(Math.round(d.um[i]*10)/10).toLocaleString('es-ES')});
  const es=$('[data-escalera]');if(es){$$('.s-esc-p',es).forEach((x,i)=>{x.classList.toggle('yo',i===d.i);x.classList.toggle('hecho',i<d.i);const b=$('[data-um]',x);if(b)b.textContent=(Math.round(d.um[i]*10)/10).toLocaleString('es-ES')});
    const yo=$('.s-esc-p.yo',es);if(yo&&es.scrollWidth>es.clientWidth+4)es.scrollLeft=yo.offsetLeft-es.offsetLeft-es.clientWidth/2+yo.offsetWidth/2}
  const p=$('[data-tabla-pie]');if(p&&t.dataset.ratio)p.textContent=`Para ${d.sexo==='h'?'un hombre':'una mujer'} de ${n1(d.pc)} kg.`});

/* ───────── buscador de los directorios ───────── */
function wFiltro(inp){
  const zona=document.getElementById(inp.dataset.filtra),vacio=$('.s-vacio',zona.parentNode);
  inp.addEventListener('input',()=>{const q=norm(inp.value.trim());let hay=0;
    $$('.s-grupo',zona).forEach(g=>{let n=0;$$('.s-item',g).forEach(a=>{const ok=!q||norm(a.dataset.q||a.textContent).includes(q);a.hidden=!ok;if(ok)n++});g.hidden=!n;hay+=n});
    if(vacio)vacio.hidden=!!hay});
}

/* ───────── 1RM y porcentajes ───────── */
function wRm(el){
  const v=Object.assign({kg:80,reps:5},LS.leer('rm',{}));
  el.innerHTML=`<div class="w-tit"><b>Tu repetición máxima</b><span>Epley y Brzycki</span></div>
    <div class="w-fila"><label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="kg" type="number" inputmode="decimal" min="0" step="0.5" value="${v.kg}"></label>
      <label class="w-c"><span>Repeticiones</span><input class="w-in" data-k="reps" type="number" inputmode="numeric" min="1" max="30" value="${v.reps}"></label></div><div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    if(!(v.kg>0)||!(v.reps>=1)){res.innerHTML='<p class="w-ayuda">Escribe el peso y las repeticiones.</p>';return}
    const ep=v.reps<=1?v.kg:v.kg*(1+v.reps/30),br=v.reps<=1?v.kg:v.reps<37?v.kg*36/(37-v.reps):ep;
    res.innerHTML=`<div class="w-cifras" style="grid-template-columns:1fr 1fr"><div class="w-cifra k"><b>${n1(ep)} kg</b><span>1RM · Epley</span></div><div class="w-cifra g"><b>${n1(br)} kg</b><span>1RM · Brzycki</span></div></div>
      <div class="s-tabla-caja" style="margin-top:14px"><table class="s-tabla"><thead><tr><th>% del 1RM</th><th>Peso</th><th>Reps aprox.</th></tr></thead><tbody>${[95,90,85,80,75,70,65,60,50].map(p=>`<tr><td>${p} %</td><td>${n1(Math.round(ep*p/100*2)/2)} kg</td><td>${Math.max(1,Math.round(30*(100/p-1)))}</td></tr>`).join('')}</tbody></table></div>
      <p class="w-ayuda">Pesos redondeados a medio kilo, sobre el 1RM de Epley.</p>`;
    LS.guardar('rm',v);
  };
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){v[k]=num(e.target.value);pinta()}});
  pinta();
}

/* ───────── cuánto ejercicio quema la ración: sigue a la calculadora de gramos y a tu peso, si ya lo has escrito en otra calculadora ───────── */
function quemar(){
  const z=$('[data-quemar]');if(!z)return;
  const fz=LS.leer('fuerza',{}),nc=LS.leer('necesidades',{}),pcG=[fz.mio&&fz.pc,nc.mio&&nc.peso].map(Number).find(x=>x>=30&&x<=250),pc=pcG||70;
  const dur=m=>{m=Math.max(1,Math.round(m));return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'};
  const pinta=(g,kcal)=>{
    $('[data-q-kcal]',z).textContent=n0(kcal)+' kcal';
    $('[data-q-de]',z).textContent=`tienen ${n0(g)} g de ${z.dataset.n}. Para gastarlas hacen falta, más o menos:`;
    $$('[data-met]',z).forEach(b=>{b.textContent=kcal>=1?dur(kcal/(+b.dataset.met*3.5*pc/200)):'—'})};
  const s=$('[data-q-pc]');if(s)s.textContent=n1(pc);
  /* la primera vez se deja el texto de la página (la ración habitual), salvo que haya un peso tuyo guardado */
  let primera=true;
  document.addEventListener('nef-gramos',e=>{const ini=primera;primera=false;if(ini&&!pcG)return;pinta(e.detail.g,e.detail.kcal)});
}

const W={gramos:wGramos,plato:wPlato,necesidades:wNecesidades,fuerza:wFuerza,rm:wRm};
function montar(raiz=document){
  $$('[data-w]',raiz).forEach(el=>{if(el.dataset.listo)return;el.dataset.listo='1';el.classList.add('w');W[el.dataset.w]&&W[el.dataset.w](el)});
  $$('[data-filtra]',raiz).forEach(i=>{if(i.dataset.listo)return;i.dataset.listo='1';wFiltro(i)});
}
window.NefralisSitio={montar,datos:cargar,nivelDe};

/* ───────── barra de la app: sube al deslizar en cualquier pantalla ───────── */
const MSJ={calorias:['Haz una foto a tu plato','La app calcula calorías y macros de tu comida y lleva tu día.'],
  ejercicios:['Registra cada serie','La app apunta tus marcas y te dice en qué escalón está cada músculo.'],
  rutinas:['Lleva tu rutina en el móvil','Series, descansos, récords y tu semana, sin papel.'],
  _:['Nefralis para Android','Entrena. Comparte. Progresa.']};
function barraApp(){
  if(sessionStorage.getItem('nef_appbar_cerrada'))return;
  const bar=document.createElement('aside');bar.className='appbar';bar.setAttribute('aria-label','La app de Nefralis');
  bar.innerHTML=`<img src="${RAIZ}assets/logo64.png" alt="" width="42" height="42"><div style="min-width:0"><b></b><span></span></div><a href="${RAIZ}#app">Ver la app</a><button type="button" aria-label="Cerrar">×</button>`;
  document.body.appendChild(bar);
  const seccion=()=>document.body.dataset.seccion||(location.hash||'').slice(1)||'_';
  const texto=()=>{const m=MSJ[seccion()]||MSJ._;$('b',bar).textContent=m[0];$('span',bar).textContent=m[1]};
  let cerrada=false,t=0;
  const mira=()=>{t=0;if(cerrada)return;const enApp=!document.documentElement.classList.contains('sitio')&&['#app','#cuenta'].includes(location.hash);
    const ver=scrollY>360&&!enApp&&!document.querySelector('dialog[open]');if(ver&&!bar.classList.contains('sube'))texto();bar.classList.toggle('sube',ver)};
  addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(mira)},{passive:true});addEventListener('hashchange',()=>setTimeout(()=>{texto();mira()},60));
  $('button',bar).addEventListener('click',()=>{cerrada=true;bar.classList.remove('sube');try{sessionStorage.setItem('nef_appbar_cerrada','1')}catch(e){}});
  mira();
}

/* ───────── anuncios ───────── */
function anuncios(){
  if(!ADS.cliente)return;
  const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.cliente;document.head.appendChild(s);
  $$('.anuncio').forEach(a=>{a.classList.add('activo');a.innerHTML=`<ins class="adsbygoogle" style="display:block" data-ad-client="${ADS.cliente}" data-ad-format="auto" data-full-width-responsive="true"${a.dataset.hueco?` data-ad-slot="${a.dataset.hueco}"`:''}></ins>`;(window.adsbygoogle=window.adsbygoogle||[]).push({})});
}

const arranca=()=>{quemar();montar();barraApp();anuncios()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',arranca):arranca();
})();
