/* Nefralis · calculadoras compartidas (páginas de consulta y web principal).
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
const LS={leer(k,d){try{const v=localStorage.getItem('nef_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},guardar(k,v){try{localStorage.setItem('nef_'+k,JSON.stringify(v));return true}catch(e){return false}}};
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
    <label class="w-c"><span>Gramos</span><input class="w-in" type="text" inputmode="decimal" autocomplete="off" min="0" step="5" value="${a.u||100}"></label>
    <div class="w-pastillas">${past}</div><div class="w-res" aria-live="polite"></div>`;
  const inp=$('input',el),res=$('.w-res',el);
  const pinta=()=>{const f=num(inp.value)/100;res.innerHTML=cifras(a.k*f,a.p*f,a.h*f,a.g*f)+(a.u?`<p class="w-ayuda">Una unidad pesa unos ${n0(a.u)} g.</p>`:'');
    document.dispatchEvent(new CustomEvent('nef-gramos',{detail:{g:f*100,kcal:a.k*f}}))};
  inp.addEventListener('input',pinta);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){inp.value=b.dataset.g;pinta()}});
  pinta();
}

/* ───────── anillo de macros (el mismo dibujo que la ficha de cada alimento) ───────── */
const pcts=(p,h,g)=>{const v=[p*4,h*4,g*9],t=v[0]+v[1]+v[2]||1;return v.map(x=>Math.round(x/t*100))};
const anillo=(p,h,g,k)=>{
  const v=[p*4,h*4,g*9],t=v[0]+v[1]+v[2],C=2*Math.PI*52,pc=pcts(p,h,g);let off=0;
  const arcos=t>0?v.map((x,i)=>{const l=x/t*C,s=`<circle class="${'phg'[i]}" r="52" cx="70" cy="70" stroke-dasharray="${l.toFixed(2)} ${(C-l+.01).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;off+=l;return s}).join(''):'';
  return `<svg class="w-anillo" viewBox="0 0 140 140" role="img" aria-label="${n0(k)} kcal: ${pc[0]} % proteína, ${pc[1]} % hidratos, ${pc[2]} % grasa"><g transform="rotate(-90 70 70)"><circle class="t" r="52" cx="70" cy="70"/>${arcos}</g><text class="n" x="70" y="76" text-anchor="middle">${n0(k)}</text><text class="u" x="70" y="96" text-anchor="middle">kcal</text></svg>`;
};
const barraObj=(n,v,obj,u)=>`<div class="w-ob"><div class="w-ob-t"><span>${n}</span><span><b>${u==='kcal'?n0(v):n1(v)}</b> de ${n0(obj)} ${u}</span></div><div class="w-barra"><i class="${v>obj*1.03?'pasado':''}" style="width:${Math.min(100,obj>0?v/obj*100:0)}%"></i></div></div>`;

/* ───────── plato: buscador de alimentos y suma ───────── */
/* añadir rápido: alimentos que casi todo el mundo come; si alguno desaparece de los datos, simplemente no sale */
const RAPIDOS=['huevo','pollo_pechuga','arroz_blanco','platano','avena','yogur_natural','pan_integral','aceite_oliva','salmon','lentejas'];
/* En 6.x se guardaba incluso el ejemplo al abrir la web. Aceptamos los objetivos
   previos que el visitante sí ajustó, y a partir de ahora solo los que confirma. */
function metaActiva(){
  const m=LS.leer('metaMacros',null);
  if(m?.confirmada===false)return null;
  if(m?.confirmada!==true&&!LS.leer('necesidades',{})?.mio)return null;
  if(m?.k>0)return m;
  const k=LS.leer('metaKcal',0);return k>0?{k}:null;
}
function copiarResultado(b,t){
  const texto=b.textContent;
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject())
    .then(()=>{b.textContent='Copiado'},()=>{
      let caja=b.parentElement.querySelector('.w-copia');
      if(!caja){
        caja=document.createElement('textarea');caja.readOnly=true;
        caja.className='w-in w-copia';caja.setAttribute('aria-label','Resumen listo para copiar');
        b.parentElement.append(caja);
      }
      caja.value=t;caja.select();b.textContent='Copia la selección';
    });
  setTimeout(()=>{b.textContent=texto},2000);
}
async function wPlato(el){
  el.innerHTML=`<div class="w-tit"><b>Mi plato</b><span class="w-tit-meta">Se guarda en este navegador</span></div>
    <div class="w-busca"><label class="s-salto" for="wpB">Busca un alimento</label><input class="s-campo" id="wpB" style="width:100%" type="search" autocomplete="off" placeholder="Busca pollo, arroz, avena…" aria-autocomplete="list" role="combobox" aria-expanded="false" aria-controls="wpS"><div class="w-sug" id="wpS" role="listbox" hidden></div></div>
    <div class="w-rapidos" id="wpQ"></div>
    <div id="wpDeshacer" role="status" hidden></div><div class="w-plato" id="wpL"></div><div class="w-res" id="wpR" aria-live="polite"></div>`;
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los alimentos. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.al.map(a=>[a.id,a]));
  const anterior=LS.leer('plato',[]);
  let plato=(Array.isArray(anterior)?anterior:[]).filter(x=>x&&Object.hasOwn(porId,x.id)&&Number.isFinite(x.g)&&x.g>=0);
  let deshacer=null;
  const aviso=$('#wpDeshacer',el);
  const cerrarAviso=()=>{deshacer=null;aviso.hidden=true};
  const retirar=i=>{
    deshacer=plato.map(x=>({...x}));
    const mensaje=i===null?'Has vaciado el plato.':mayus(porId[plato[i].id].n)+' fuera del plato.';
    if(i===null)plato=[];else plato.splice(i,1);
    guarda();pinta();
    aviso.innerHTML=esc(mensaje)+' <button type="button">Deshacer</button>';aviso.hidden=false;
    $('button',aviso).focus();
  };
  aviso.onclick=e=>{if(!deshacer||!e.target.closest('button'))return;plato=deshacer;cerrarAviso();guarda();pinta();b.focus()};
  const b=$('#wpB',el),s=$('#wpS',el),Q=$('#wpQ',el),L=$('#wpL',el),R=$('#wpR',el);let act=-1,ops=[];
  const objetivo=metaActiva;
  const total=()=>plato.reduce((t,x)=>{const a=porId[x.id],f=x.g/100;t.k+=a.k*f;t.p+=a.p*f;t.h+=a.h*f;t.g+=a.g*f;return t},{k:0,p:0,h:0,g:0});
  const pintaRapidos=()=>{
    const l=RAPIDOS.filter(id=>porId[id]&&!plato.some(x=>x.id===id)).slice(0,plato.length?3:6);
    Q.innerHTML=l.length?`<span>${plato.length?'Añade':'Prueba con'}</span>${l.map(id=>`<button type="button" data-rapido="${id}">${esc(mayus(porId[id].n))}</button>`).join('')}`:'';
  };
  const pintaTotal=()=>{
    if(!plato.length){R.innerHTML='';R.hidden=true;return}
    R.hidden=false;
    const t=total(),pc=pcts(t.p,t.h,t.g),M=objetivo();
    R.innerHTML=`<div class="w-total">${anillo(t.p,t.h,t.g,t.k)}<div class="w-macros">${[['p','Proteína',t.p,pc[0]],['h','Hidratos',t.h,pc[1]],['g','Grasa',t.g,pc[2]]].map(([c,n,gr,p])=>`<div class="w-mac ${c}"><span>${n}</span><b>${n1(gr)} g</b><em>${p} %</em></div>`).join('')}</div></div>`+
      (M?`<div class="w-obj">${barraObj('Calorías',t.k,M.k,'kcal')}${M.p?barraObj('Proteína',t.p,M.p,'g'):''}<p class="w-meta">${t.k<=M.k?`Te quedan <b>${n0(M.k-t.k)} kcal</b> de tus ${n0(M.k)} diarias.`:`El plato supera en <b>${n0(t.k-M.k)} kcal</b> el objetivo diario de ${n0(M.k)} kcal.`}</p></div>`:(document.querySelector('[data-w="necesidades"]')?'<p class="w-meta">Guarda tu objetivo diario para compararlo con este plato.</p>':''))+
      `<div class="w-pastillas"><button type="button" data-ac="copiar">Copiar resumen</button><button type="button" data-ac="vaciar">Vaciar el plato</button></div>`;
  };
  const linea=(x,i)=>{const a=porId[x.id],nom=esc(a.n);return `<div class="w-linea" data-i="${i}"><div class="w-n"><a href="${RAIZ}calorias/${a.s}/">${esc(mayus(a.n))}</a><small>${n0(a.k)} kcal · ${n1(a.p)} g prot. por 100 g${a.u?` · 1 ud ≈ ${n0(a.u)} g`:''}</small></div>
      <div class="w-cant"><button type="button" class="w-paso" data-d="-1" aria-label="Menos ${nom}">−</button><input class="w-in" type="text" inputmode="decimal" autocomplete="off" min="0" step="5" value="${x.g}" aria-label="Gramos de ${nom}"><span class="w-g" aria-hidden="true">g</span><button type="button" class="w-paso" data-d="1" aria-label="Más ${nom}">+</button></div>
      <output>${n0(a.k*x.g/100)} <small>kcal</small></output><button class="w-x" type="button" aria-label="Quitar ${nom}">×</button></div>`};
  const pinta=()=>{
    L.innerHTML=plato.length?plato.map(linea).join(''):'<div class="w-hueco"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="23" cy="24" r="13"/><circle cx="23" cy="24" r="8"/><path d="M5 8v32M2 8v8q0 6 6 0V8M43 40V8q-5 5-4 16h4"/></svg><strong>¿Qué vas a comer?</strong>Añade un alimento y ajusta los gramos para ver las calorías y los macros.</div>';
    pintaRapidos();pintaTotal();
  };
  const guarda=()=>LS.guardar('plato',plato);
  const cierra=()=>{s.hidden=true;b.setAttribute('aria-expanded','false');b.removeAttribute('aria-activedescendant');act=-1};
  const sugiere=()=>{
    const q=norm(b.value.trim());if(!q){cierra();return}
    ops=D.al.map(a=>{const nn=norm(a.n);const al=(a.al||[]).map(norm);let p=nn===q?0:al.includes(q)?.5:nn.startsWith(q)?1:nn.includes(q)?2:al.some(x=>x.includes(q))?3:9;return [p,a]}).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]||x[1].n.length-y[1].n.length).slice(0,8).map(x=>x[1]);
    s.innerHTML=ops.length?ops.map((a,i)=>`<button type="button" id="op-al-${i}" role="option" tabindex="-1" aria-selected="false" data-i="${i}">${esc(mayus(a.n))}<span>${n0(a.k)} kcal · ${n1(a.p)} g prot.</span></button>`).join(''):'<p>No lo tenemos todavía. Prueba con otro nombre.</p>';
    s.hidden=false;b.setAttribute('aria-expanded','true');b.removeAttribute('aria-activedescendant');act=-1;
  };
  /* si el alimento ya está en el plato, se suma a esa línea en lugar de repetirlo */
  const anade=(a,g,foco)=>{cerrarAviso();const r=Number.isFinite(g)&&g>0?g:(a.u||100),ya=plato.findIndex(x=>x.id===a.id);
    if(ya>=0)plato[ya].g=Math.round((plato[ya].g+r)*10)/10;else plato.push({id:a.id,g:r});
    guarda();pinta();const l=$(`.w-linea[data-i="${ya>=0?ya:plato.length-1}"]`,L);if(l){l.classList.remove('nueva');void l.offsetWidth;l.classList.add('nueva')}
    if(foco){b.value='';cierra();b.focus()}};
  b.addEventListener('input',sugiere);b.addEventListener('focus',sugiere);
  b.addEventListener('keydown',e=>{
    if(!s.hidden&&e.key==='Escape'){e.preventDefault();cierra();return}
    if(s.hidden||!ops.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      act=(act+(e.key==='ArrowDown'?1:act===-1?0:-1)+ops.length)%ops.length;
      $$('button',s).forEach((x,i)=>{
        x.classList.toggle('activa',i===act);x.setAttribute('aria-selected',i===act);
        if(i===act){b.setAttribute('aria-activedescendant',x.id);x.scrollIntoView({block:'nearest'})}
      });
    }else if(e.key==='Enter'){e.preventDefault();anade(ops[Math.max(act,0)],0,true)}
    else if(e.key==='Tab')cierra();
  });
  s.addEventListener('click',e=>{const x=e.target.closest('[data-i]');if(x)anade(ops[+x.dataset.i],0,true)});
  Q.addEventListener('click',e=>{const x=e.target.closest('[data-rapido]');if(x)anade(porId[x.dataset.rapido],0,false)});
  document.addEventListener('click',e=>{if(!b.parentElement.contains(e.target))cierra()});
  const ponGramos=(l,g)=>{cerrarAviso();const x=plato[+l.dataset.i];x.g=Math.max(0,Math.round(g*10)/10);guarda();$('output',l).innerHTML=`${n0(porId[x.id].k*x.g/100)} <small>kcal</small>`;pintaTotal()};
  L.addEventListener('input',e=>{const l=e.target.closest('.w-linea');if(l&&e.target.matches('input')){
      const campo=e.target,ok=/^\d{1,5}(?:[.,]\d?)?$/.test(campo.value.trim());
      campo.setAttribute('aria-invalid',!ok);
      if(ok)ponGramos(l,num(campo.value));
    }});
  L.addEventListener('focusout',e=>{
    const l=e.target.closest('.w-linea');
    if(l&&e.target.matches('input')){e.target.value=n1(plato[+l.dataset.i].g).replaceAll('.','');e.target.removeAttribute('aria-invalid')}
  });
  L.addEventListener('click',e=>{
    const p=e.target.closest('.w-paso');
    if(p){const l=p.closest('.w-linea'),x=plato[+l.dataset.i],a=porId[x.id],paso=a.u||(x.g>=100?25:10),g=Math.max(0,x.g+(+p.dataset.d)*paso);$('input',l).value=Math.round(g*10)/10;ponGramos(l,g);return}
    const q=e.target.closest('.w-x');if(!q)return;retirar(+q.closest('.w-linea').dataset.i)});
  R.addEventListener('click',e=>{const a=e.target.closest('[data-ac]');if(!a)return;
    if(a.dataset.ac==='vaciar'){retirar(null)}
    else{const t=total();const txt=plato.map(x=>`${mayus(porId[x.id].n)} · ${n1(x.g)} g · ${n0(porId[x.id].k*x.g/100)} kcal`).join('\n')+`\nTotal: ${n0(t.k)} kcal · P ${n1(t.p)} g · H ${n1(t.h)} g · G ${n1(t.g)} g\n(nefralis)`;
      copiarResultado(a,txt)}});
  addEventListener('nef-meta',pintaTotal);
  /* otras partes de la página (el explorador de alimentos) añaden con este evento */
  addEventListener('nef-plato',e=>{const a=porId[e.detail&&e.detail.id];if(a)anade(a,e.detail.g,false)});
  pinta();
}

/* ───────── calorías y macros diarios (Mifflin-St Jeor, como el plan de la app) ───────── */
const COMIDAS={3:[['Desayuno',.3],['Comida',.4],['Cena',.3]],4:[['Desayuno',.25],['Comida',.35],['Merienda',.15],['Cena',.25]],5:[['Desayuno',.2],['Media mañana',.1],['Comida',.35],['Merienda',.1],['Cena',.25]]};
const RANGO_NEC=[['edad',14,90,'años','la edad'],['alto',120,230,'cm','la altura'],['peso',30,250,'kg','el peso']];
function wNecesidades(el){
  const inicial={sexo:'h',edad:30,alto:175,peso:75,act:'1.55',obj:'mantener',comidas:4};
  const leida=metaActiva();
  const v=Object.assign({},inicial,leida?.entrada||(leida?LS.leer('necesidades',{}):{}));
  ['edad','alto','peso'].forEach(k=>{if(!Number.isFinite(v[k]))v[k]=inicial[k]});
  let propuesta=null;
  if(!COMIDAS[v.comidas])v.comidas=4;
  el.innerHTML=`<div class="w-tit"><b>Mi objetivo diario</b><span class="w-tit-meta">Mifflin-St Jeor</span></div>
    <p class="w-aviso-meta" role="status"></p>
    <div class="w-fila"><div class="w-c"><span>Sexo</span><div class="w-seg" data-k="sexo" role="group" aria-label="Sexo">${segHTML([['h','Hombre'],['m','Mujer']],v.sexo)}</div></div>
      <label class="w-c"><span>Edad</span><input class="w-in" data-k="edad" type="number" inputmode="numeric" min="14" max="90" value="${v.edad}"></label>
      <label class="w-c"><span>Altura · cm</span><input class="w-in" data-k="alto" type="number" inputmode="numeric" min="120" max="230" value="${v.alto}"></label>
      <label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="peso" type="text" inputmode="decimal" autocomplete="off" min="30" max="250" step="0.5" value="${v.peso}"></label></div>
    <div class="w-fila w-fila-act" style="margin-top:12px"><label class="w-c"><span>Actividad</span><select class="w-sel" data-k="act">
      ${[['1.2','Sedentario · oficina'],['1.375','Ligero · 1–2 días'],['1.55','Moderado · 3–5 días'],['1.725','Alto · 6–7 días'],['1.9','Muy alto · doble sesión']].map(([a,t])=>`<option value="${a}"${a===v.act?' selected':''}>${t}</option>`).join('')}</select></label>
      <div class="w-c"><span>Objetivo</span><div class="w-seg" data-k="obj" role="group" aria-label="Objetivo">${segHTML([['perder','Perder'],['mantener','Mantener'],['ganar','Ganar']],v.obj)}</div></div></div>
    <div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el),aviso=$('.w-aviso-meta',el);
  const pinta=()=>{
    propuesta=null;
    const previa=metaActiva();
    aviso.textContent=previa?'Objetivo guardado en este navegador: '+n0(previa.k)+' kcal'+(previa.p?' · '+n1(previa.p)+' g de proteína.':'.'):
      v.mio?'Estimación sin guardar. Solo se usará aquí si la confirmas.':'Ejemplo sin guardar. Cambia las medidas para hacer tu cálculo.';
    const basal=10*v.peso+6.25*v.alto-5*v.edad+(v.sexo==='h'?5:-161),gasto=basal*num(v.act);
    const kcal=gasto*(v.obj==='perder'?.85:v.obj==='ganar'?1.1:1);
    const p=v.peso*(v.obj==='perder'?2:v.obj==='ganar'?1.8:1.6),g=Math.max(kcal*.25/9,v.peso*.6),h=Math.max(0,(kcal-p*4-g*9)/4);
    /* Dosier §04: si el método no cubre el caso, decirlo sin inventar una cifra. Mifflin-St Jeor es una
       fórmula de adultos: con un niño de 8 años o 300 kg daba un número que nadie debería seguir. */
    const fuera=RANGO_NEC.filter(([k,a,b])=>!(v[k]>=a&&v[k]<=b)||(k==='edad'&&!Number.isInteger(v[k])));
    $$('.w-in[data-k]',el).forEach(i=>{if(fuera.some(f=>f[0]===i.dataset.k))i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid')});
    if(fuera.length){res.innerHTML=`<p class="w-ayuda w-fuera">Este cálculo cubre ${RANGO_NEC.map(([,a,b,u])=>`de ${a} a ${b} ${u}`).join(', ').replace(/, ([^,]*)$/,' y $1')}. Con ${fuera.map(f=>f[4]).join(' y ')} fuera de ese rango no te damos una cifra: sería inventada.${fuera.some(f=>f[0]==='edad')?' Para menores de 14 años, consulta con su pediatra.':''}</p>`;return}
    if(!(basal>0)||!(v.peso>0)){res.innerHTML='<p class="w-ayuda">Revisa los datos.</p>';return}
    propuesta={k:Math.round(kcal),p:Math.round(p),h:Math.round(h),g:Math.round(g)};
    const guardada=previa?.confirmada&&Object.keys(inicial).every(k=>previa.entrada?.[k]===v[k]);
    const lista=COMIDAS[v.comidas],max=Math.max(...lista.map(x=>x[1])),pp=p/lista.length;
    res.innerHTML=cifras(kcal,p,h,g)+`<p class="w-ayuda">Metabolismo basal: <b>${n0(basal)} kcal</b> · gasto diario: <b>${n0(gasto)} kcal</b>. ${v.obj==='perder'?'Déficit del 15 %.':v.obj==='ganar'?'Superávit del 10 %.':'Para mantener el peso.'} Es una estimación: ajústala según cómo cambie tu peso en 2-3 semanas.</p>
      <div class="w-pastillas w-meta-acciones">
        <button type="button" class="w-aceptar" data-meta="guardar" ${guardada?'disabled':''}>${guardada?'Objetivo guardado':previa?'Cambiar de '+n0(previa.k)+' a '+n0(kcal)+' kcal':'Usar '+n0(kcal)+' kcal como objetivo'}</button>
        <button type="button" data-meta="copiar">Copiar estimación</button>
      </div>
      <p class="w-ayuda w-privado">Solo en este navegador. No modifica la app ni el plan de tu entrenador.</p>
      <div class="w-comidas"><div class="w-comidas-cab"><span>Repartido en</span><div class="w-seg w-seg-peq" role="group" aria-label="Número de comidas">${[3,4,5].map(n=>`<button type="button" data-comidas="${n}" aria-pressed="${n===v.comidas}">${n} comidas</button>`).join('')}</div></div>
        <div class="w-com-lista">${lista.map(([n,f])=>`<div class="w-com"><span>${n}</span><i aria-hidden="true"><em style="width:${Math.round(f/max*100)}%"></em></i><b>${n0(kcal*f)} kcal</b><small>${n0(pp)} g prot.</small></div>`).join('')}</div>
        <p class="w-ayuda">Reparto orientativo de las calorías. La proteína, a partes iguales: unos ${n0(pp)} g por comida (${n1(pp/v.peso)} g por kilo). Repartirla en varias tomas ayuda a aprovecharla (Schoenfeld y Aragon, 2018).</p></div>`;
  };
  res.addEventListener('click',e=>{
    const b=e.target.closest('[data-meta]');
    if(!b||!propuesta)return;
    const {k,p,h,g}=propuesta;
    if(b.dataset.meta==='copiar'){
      copiarResultado(b,`Estimación diaria · NEFRALIS\n${n0(k)} kcal · proteína: ${p} g · hidratos: ${h} g · grasa: ${g} g\n${COMIDAS[v.comidas].map(([n,f])=>n+': '+n0(k*f)+' kcal').join('\n')}`);return;
    }
    const ok=LS.guardar('metaMacros',{...propuesta,entrada:{...v,mio:true},confirmada:true});
    if(!ok){aviso.textContent='El navegador no permite guardar. Copia la estimación para conservarla.';return}
    LS.guardar('necesidades',{...v,mio:true});LS.guardar('metaKcal',k);
    dispatchEvent(new Event('nef-meta'));pinta();
    $('[data-meta="copiar"]',res).focus({preventScroll:true});
  });
  el.addEventListener('input',e=>{
    const k=e.target.dataset.k;if(!k)return;
    v[k]=k==='act'?e.target.value:/^\d+(?:[.,]\d+)?$/.test(e.target.value.trim())?num(e.target.value):0;
    v.mio=true;pinta()
  });
  $$('.w-seg[data-k]',el).forEach(s=>seg(s,x=>{v[s.dataset.k]=x;v.mio=true;pinta()}));
  res.addEventListener('click',e=>{const b=e.target.closest('[data-comidas]');if(!b)return;v.comidas=+b.dataset.comidas;pinta();const n=$(`[data-comidas="${v.comidas}"]`,res);if(n)n.focus()});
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
      <label class="w-c" data-solo="0"><span>Tu peso · kg</span><input class="w-in" data-k="pc" type="text" inputmode="decimal" autocomplete="off" min="30" max="250" step="0.5" value="${v.pc}"></label>
      <label class="w-c" data-solo="0"><span>Levantas · kg</span><input class="w-in" data-k="kg" type="text" inputmode="decimal" autocomplete="off" min="0" step="0.5" value="${v.kg}"></label>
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
    const gm=guardadas()[v.id],yaG=!!gm&&gm.reps===v.reps&&(!peso||gm.kg===v.kg);
    res.innerHTML=`<div class="w-nivel"><img src="${RAIZ}assets/escalones/${slugEsc(nombre)}.webp" alt="" width="96" height="96"><div><em>${esc(e.n)}</em><b>${esc(nombre)}</b><p>Superas aproximadamente al <strong>${fSup(100-r.top)} %</strong> de quienes entrenan${peso?` · 1RM estimado: <b>${n1(rm)} kg</b> (${(Math.round(rm/v.pc*100)/100).toLocaleString('es-ES')} × tu peso)`:''}</p></div></div>
      <div class="w-escalera" role="img" aria-label="Escalón ${r.i+1} de 12: ${esc(nombre)}">${D.esc.map((n,i)=>`<i class="${i<r.i?'hecho':i===r.i?'aqui':''}" style="--h:${((i+2)/13).toFixed(3)}" title="${esc(n)}: ${peso?n1(um[i])+' kg':n0(um[i])+' '+uni}">${i===r.i?`<em style="--f:${r.frac.toFixed(2)}"></em>`:''}</i>`).join('')}</div><div class="w-escala-pie"><span>Iniciado</span><span>Titán</span></div>
      <p class="w-sig">${r.sig!=null?`Para subir a <b>${esc(D.esc[r.i+1])}</b> (top ${fTop(D.top[r.i+1])} %) necesitas <b>${peso?n1(r.sig)+' kg de 1RM':n0(r.sig)+' '+uni}</b>: te ${!peso&&Math.ceil(falta)===1?'falta':'faltan'} <b>${peso?n1(falta)+' kg':n0(Math.ceil(falta))+' '+(Math.ceil(falta)===1?(e.t===2?'segundo':'rep'):(e.t===2?'segundos':'reps'))}</b>.`:'Estás en el último escalón: <b>Titán</b>. Menos del 0,1 % llega aquí.'}</p>
      <div class="w-acciones"><button type="button" class="w-guardar" data-guardar aria-pressed="${yaG}">${yaG?'Guardada en tu perfil':'Guardar en tu perfil de fuerza'}</button>
      ${fijo?'':`<a href="${RAIZ}ejercicios/${e.s}/">Técnica y tabla completa de ${esc(e.n.toLowerCase())}</a>`}</div>`;
    LS.guardar('fuerza',v);
    document.dispatchEvent(new CustomEvent('nef-fuerza',{detail:{id:v.id,um,i:r.i,sexo:v.sexo,pc:v.pc}}));
  };
  /* mio: el peso y el sexo los ha escrito la persona (no son los de partida); otras partes de la web solo los usan entonces */
  el.addEventListener('input',x=>{const k=x.target.dataset.k;if(!k)return;v[k]=k==='id'?x.target.value:num(x.target.value);if(k==='pc')v.mio=true;pinta()});
  seg($('.w-seg',el),x=>{v.sexo=x;v.mio=true;pinta()});
  /* guardar la marca de este ejercicio en el perfil de fuerza (solo este navegador) */
  res.addEventListener('click',x=>{if(!x.target.closest('[data-guardar]'))return;const e=porId[v.id],M=guardadas();
    M[v.id]={kg:e.t===0?v.kg:0,reps:v.reps,t:Date.now()};LS.guardar('marcas',M);v.mio=true;pinta();dispatchEvent(new Event('nef-marcas'))});
  /* el perfil de fuerza pide calcular un ejercicio concreto */
  if(!fijo)addEventListener('nef-elige',x=>{const id=x.detail&&x.detail.id;if(!porId[id])return;v.id=id;const m=guardadas()[id];if(m){v.reps=m.reps;if(m.kg)v.kg=m.kg}
    const sel=$('[data-k="id"]',el);if(sel)sel.value=id;$('[data-k="kg"]',el).value=v.kg;$('[data-k="reps"]',el).value=v.reps;pinta();
    el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
    setTimeout(()=>{const f=$(porId[id].t===0?'[data-k="kg"]':'[data-k="reps"]',el);if(f){f.focus({preventScroll:true});f.select&&f.select()}},350)});
  pinta();
}
const guardadas=()=>LS.leer('marcas',{});

/* ───────── perfil de fuerza: las marcas guardadas, cada una con su escalón, y el escalón medio ───────── */
const BASICOS=['press_banca_barra','sentadilla_barra','peso_muerto_barra','press_militar_barra','dominadas'];
async function wPerfil(el){
  el.innerHTML='<div class="w-tit"><b>Tu perfil de fuerza</b><span>Cargando…</span></div>';
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los ejercicios. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.ej.map(e=>[e.id,e]));
  const img=(i,t)=>`<img src="${RAIZ}assets/escalones/${slugEsc(D.esc[i])}.webp" alt="" width="${t}" height="${t}" loading="lazy">`;
  const pinta=()=>{
    const v=Object.assign({sexo:'h',pc:80},LS.leer('fuerza',{})),M=guardadas();
    const filas=Object.entries(M).filter(([id])=>porId[id]).map(([id,m])=>{const e=porId[id],peso=e.t===0,base=v.sexo==='h'?e.h:e.f,um=peso?base.map(x=>x*v.pc):base,
      rm=peso?(m.reps<=1?m.kg:m.kg*(1+m.reps/30)):m.reps;return {id,e,m,peso,r:nivelDe(rm,um,D.top)}}).sort((a,b)=>b.r.i-a.r.i||b.r.frac-a.r.frac);
    const faltan=BASICOS.filter(id=>porId[id]&&!M[id]);
    const chips=faltan.length?`<div class="w-perfil-anade"><span>${filas.length?'Añade':'Empieza por'}</span>${faltan.map(id=>`<button type="button" data-elige="${id}">${esc(porId[id].n)}</button>`).join('')}</div>`:'';
    if(!filas.length){el.innerHTML=`<div class="w-tit"><b>Tu perfil de fuerza</b><span>En este navegador</span></div>
      <div class="w-perfil-vacio">${img(0,72)}<p>Calcula tu nivel en un ejercicio y pulsa <b>Guardar en tu perfil</b>. Con varios verás tu escalón en cada uno y tu escalón medio.</p></div>${chips}`;return}
    const media=filas.reduce((t,f)=>t+f.r.i+f.r.frac,0)/filas.length,gi=Math.min(11,Math.floor(media)),top=filas[0],floja=filas.length>1?filas[filas.length-1]:null;
    el.innerHTML=`<div class="w-tit"><b>Tu perfil de fuerza</b><span>${filas.length} ${filas.length===1?'ejercicio':'ejercicios'}</span></div>
      <div class="w-perfil-cab">${img(gi,84)}<div><em>${filas.length>1?'Escalón medio':'Tu escalón'}</em><b>${esc(D.esc[gi])}</b><p>${filas.length>1?`Tu punto fuerte: <strong>${esc(top.e.n)}</strong>${floja&&floja.r.i<top.r.i?` · por subir: ${esc(floja.e.n)}`:''}`:'Guarda más ejercicios para ver tu escalón medio.'}</p></div></div>
      <ul class="w-perfil-lista">${filas.map(f=>`<li>${img(f.r.i,40)}<button type="button" class="w-perfil-n" data-elige="${f.id}"><b>${esc(f.e.n)}</b><small>${esc(D.esc[f.r.i])} · top ${fTop(f.r.top)} % · ${f.peso?`${n1(f.m.kg)} kg × ${n0(f.m.reps)}`:`${n0(f.m.reps)} ${f.e.t===2?'s':'reps'}`}</small></button><span class="w-perfil-esc" aria-hidden="true">${f.r.i+1}</span><button type="button" class="w-x" data-quita="${f.id}" aria-label="Quitar ${esc(f.e.n)} del perfil">×</button></li>`).join('')}</ul>${chips}
      <p class="w-ayuda">Con tu peso (${n1(v.pc)} kg) y sexo de la calculadora. Toca un ejercicio para cambiar su marca.</p>`;
  };
  el.addEventListener('click',e=>{const q=e.target.closest('[data-quita]');if(q){const M=guardadas();delete M[q.dataset.quita];LS.guardar('marcas',M);pinta();dispatchEvent(new Event('nef-marcas'));return}
    const c=e.target.closest('[data-elige]');if(c)dispatchEvent(new CustomEvent('nef-elige',{detail:{id:c.dataset.elige}}))});
  document.addEventListener('nef-fuerza',pinta);addEventListener('nef-marcas',pinta);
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
    <div class="w-fila"><label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="kg" type="text" inputmode="decimal" autocomplete="off" min="0" step="0.5" value="${v.kg}"></label>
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

const W={gramos:wGramos,plato:wPlato,necesidades:wNecesidades,fuerza:wFuerza,rm:wRm,perfil:wPerfil};
function montar(raiz=document){
  $$('[data-w]',raiz).forEach(el=>{if(el.dataset.listo)return;el.dataset.listo='1';el.classList.add('w');W[el.dataset.w]&&W[el.dataset.w](el)});
  $$('[data-filtra]',raiz).forEach(i=>{if(i.dataset.listo)return;i.dataset.listo='1';wFiltro(i)});
}
window.NefralisSitio={montar,datos:cargar,nivelDe};

/* La app tiene un enlace contextual en el flujo, nunca por encima de un campo. */
/* ───────── anuncios ───────── */
function anuncios(){
  if(!ADS.cliente)return;
  const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.cliente;document.head.appendChild(s);
  $$('.anuncio').forEach(a=>{a.classList.add('activo');a.innerHTML=`<ins class="adsbygoogle" style="display:block" data-ad-client="${ADS.cliente}" data-ad-format="auto" data-full-width-responsive="true"${a.dataset.hueco?` data-ad-slot="${a.dataset.hueco}"`:''}></ins>`;(window.adsbygoogle=window.adsbygoogle||[]).push({})});
}

const arranca=()=>{quemar();montar();anuncios()};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',arranca):arranca();
})();
