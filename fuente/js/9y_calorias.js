/* ═════════════ Tabla de alimentos de la pantalla de Calorías (v11) ═════════════
   Va debajo de «¿Qué has comido?». Tres catálogos: los alimentos de siempre (assets/datos/sitio.json), lo que publican las cadenas
   de comida rápida (cadenas.json) y el supermercado (super.json y super2.json); los dos últimos los carga sitio.js cuando se abren.
   Se filtra por grupo o por cadena, se ordena por lo que se busque y tiene su propio campo.
   El botón + lo añade a la comida (evento nef-plato, lo escucha sitio.js); «Ver los N en la tabla» llega con nef-plato-busca. */
const EXPL={d:null,fu:'al',q:'',gr:'',orden:'comun',ver:FILAS,montado:false,ma:{}};
const EXPL_FU=[['al','Alimentos'],['cad','Restaurantes'],['super','Supermercado']];
/* [clave, texto, orden, filtro, columna que destaca]; v = {k,p,h,g} de lo que enseña la fila */
const EXPL_ORDEN=[
  ['comun','Más habituales',null,()=>true,''],
  ['prot','Más proteína',v=>-v.p,()=>true,'p'],
  ['ppk','Más proteína por caloría',v=>-v.p/v.k,v=>v.k>=20&&v.p>=3,'p'],
  ['menos','Menos calorías',v=>v.k,()=>true,'k'],
  ['grasa','Menos grasa',v=>v.g,()=>true,'g'],
  ['hid','Más hidratos',v=>-v.h,()=>true,'h']
];
/* [grupo, texto corto, pieza] en el orden de un día: lo que más se come, delante */
const EXPL_GRUPOS=[['Carnes y aves','Carnes','carnes'],['Pescado y marisco','Pescado','pescado'],['Huevos','Huevos','huevos'],['Lácteos','Lácteos','lacteos'],['Cereales, pan y féculas','Pan y cereales','cereales'],['Legumbres','Legumbres','legumbres'],['Verduras','Verduras','verduras'],['Frutas','Frutas','frutas'],['Frutos secos y grasas','Frutos secos','secos'],['Platos caseros','Platos caseros','caseros'],['Cocina del mundo','Cocina del mundo','mundo'],['Comida rápida y preparados','Comida rápida','rapida'],['Dulces y postres','Dulces','dulces'],['Bebidas','Bebidas','bebidas'],['Salsas, especias y otros','Salsas','salsas'],['','Todos','todos']];
const EXPL_PIEZA=Object.fromEntries(EXPL_GRUPOS.map(([g,,f])=>[g,f]));
const fx1=n=>(Math.round(n*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const f0=n=>Math.round(n).toLocaleString("es-ES");
const mayus1=s=>s.charAt(0).toUpperCase()+s.slice(1);

const deMarcas=()=>EXPL.fu!=='al',catExpl=()=>EXPL.fu==='cad'?'cadenas':'super';
/* las filas de una marca, sin fabricar el producto entero hasta que se enseña: el supermercado tiene decenas de miles.
   En las cadenas las cifras son de la unidad que sirven; en el supermercado, de 100 g */
function filasMarca(){
  const F=NefralisSitio.MK.F.filter(f=>f.que.startsWith(catExpl())).sort((a,b)=>a.que<b.que?-1:1),k=EXPL.fu+F.length;if(EXPL.ma.k===k)return EXPL.ma.l;
  const n={},l=F.flatMap(f=>f.al.map((r,i)=>{const x=f.J.cad?(r[8]?1:(r[6]||100)/100):1;return {f,i:f.J.cad?(n[r[0]]=(n[r[0]]||0)+1)*50+r[0]:0,j:i,gr:f.J.cad?f.J.cad[r[0]][0]:f.J.gr[r[7]],k:r[2]*x,p:r[3]*x,h:r[4]*x,g:r[5]*x}}));
  EXPL.ma={k,l:EXPL.fu==='cad'?l.sort((a,b)=>a.i-b.i):l,pos:new Map(l.map(x=>[x.f.que+x.j,x]))};return EXPL.ma.l}
function listaExpl(){
  const o=EXPL_ORDEN.find(x=>x[0]===EXPL.orden)||EXPL_ORDEN[0],q=EXPL.q.trim(),vale=a=>(!EXPL.gr||a.gr===EXPL.gr)&&o[3](a);let l;
  /* buscando, sin otro orden elegido, manda el parecido con lo escrito */
  if(deMarcas()){filasMarca();l=q?NefralisSitio.buscaMarca(NefralisSitio.raices(q),600,f=>f.que.startsWith(catExpl())).map(([,a])=>EXPL.ma.pos.get(a.de)).filter(Boolean):EXPL.ma.l}
  else l=q?NefralisSitio.buscaAl(NefralisSitio.raices(q),{al:EXPL.d}):EXPL.d;
  l=l.filter(vale);
  if(o[2])l.sort((x,y)=>o[2](x)-o[2](y));else if(!q&&!deMarcas())l.sort((x,y)=>x.i-y.i);
  return {l,o};
}
/* las calorías repartidas entre proteína, hidratos y grasa: una barra de tres piedras */
const barraMacros=(p,h,g)=>{const v=[p*4,h*4,g*9],t=v[0]+v[1]+v[2]||1;return `<span class="macros" aria-hidden="true">${v.map((x,i)=>x/t>.004?`<i class="${'phg'[i]}" style="flex-grow:${(x/t*100).toFixed(1)}"></i>`:'').join('')}</span>`};
const BOTON_MAS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
function filaExpl(v){
  const ma=!!v.f,a=ma?NefralisSitio.deMarca(v.f,v.j):v,nom=esc(mayus1(a.n));
  const n=ma?`<div class="al-n notranslate"><span>${nom}</span><small>${esc(a.ma)}${a.c&&!a.x?` · ${fx1(a.ra)} g`:''}</small></div>`:`<img class="al-i" src="assets/luz/f/${EXPL_PIEZA[a.gr]}.webp" alt="" width="52" height="52" loading="lazy"><a class="al-n" href="calorias/${a.s}/">${nom}</a>`;
  return `<li class="al-f${ma?' al-ma':''}">${n}
    <div class="al-m">${barraMacros(v.p,v.h,v.g)}<span class="al-v" data-c="p">${fx1(v.p)}</span><span class="al-v" data-c="h">${fx1(v.h)}</span><span class="al-v" data-c="g">${fx1(v.g)}</span></div>
    <span class="al-k" data-c="k"><b>${f0(v.k)}</b> kcal</span>
    <button type="button" class="al-add" data-add="${ma?v.f.que+v.j:a.id}" aria-label="${ma?enIdioma('Añadir'):'Añadir'} ${esc(a.n)}" title="Añadir a tu comida"${ma?' translate="no"':''}>${BOTON_MAS}</button></li>`;
}
const chipExpl=(at,v,t,si,cl='')=>`<button type="button" ${at}="${esc(v)}" aria-pressed="${si}"${cl?` class="${cl}"`:''}>${esc(t)}</button>`;
/* los grupos del catálogo abierto: losas para los alimentos, nombres para las cadenas y el supermercado */
function pintarGrupos(){
  const c=$('#exGr'),F=NefralisSitio.MK.F.find(f=>f.que==='cadenas');
  if(EXPL.fu==='al'){if(!c.querySelector('.losas'))c.innerHTML=losas(EXPL_GRUPOS,EXPL.gr,'Grupos de alimentos');marcaLosas(c.querySelector('.losas'),EXPL.gr);return}
  const l=EXPL.fu==='cad'?(F?F.J.cad.map(x=>[x[0],x[1]]):[]):EXPL_GRUPOS.filter(g=>g[0]).map(g=>[g[0],g[1]]);
  c.innerHTML=`<div class="carril varias" role="group" aria-label="${EXPL.fu==='cad'?'Cadenas':'Grupos de alimentos'}">${l.map(([v,t])=>chipExpl('data-fr',v,t,v===EXPL.gr,EXPL.fu==='cad'?'notranslate':'')).join('')}</div>`;
}
const PIE_EXPL={al:()=>'Fuentes: USDA FoodData Central y Open Food Facts',
  cad:()=>{const F=NefralisSitio.MK.F.find(f=>f.que==='cadenas'),c=F&&F.J.cad.find(x=>x[0]===EXPL.gr);return c?`<a href="calorias/${c[4]}/">${c[3]?'La carta completa, con datos de Estados Unidos':'La carta completa y su fuente'}</a>`:'<span>Datos publicados por cada cadena.</span> <span>Nefralis no tiene relación con ellas.</span>'},
  super:()=>'<span>Fuente:</span> <a href="https://es.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> <span>(licencia ODbL). Compruébalo en el envase.</span>'};
function pintarExpl(){
  const caja=$('#explAl');if(!caja||!EXPL.montado)return;const ma=deMarcas(),listo=ma?NefralisSitio.MK.F.some(f=>f.que===catExpl()):EXPL.d;
  $$('#exFu button').forEach(b=>b.setAttribute('aria-selected',b.dataset.fu===EXPL.fu));pintarGrupos();
  $$('#exOrden button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===EXPL.orden));$('#exPie').innerHTML=PIE_EXPL[EXPL.fu]();$('#exPor').textContent=EXPL.fu==='cad'?'Por unidad':'Por 100 g';
  if(!listo){$('#exN').textContent='Cargando…';$('#exL').innerHTML='<li class="al-carga"><div class="esqueleto" style="height:420px"></div></li>';$('#exMas').hidden=true;return}
  const {l,o}=listaExpl(),q=EXPL.q.trim();
  $('#exTabla').dataset.orden=o[4];$('#exTabla').classList.toggle('mezcla',!ma&&!EXPL.gr);
  $('#exN').textContent=ma?(l.length===1?'1 producto':`${f0(l.length)} productos`):l.length===1?'1 alimento':`${f0(l.length)} alimentos`;
  $('#exL').innerHTML=l.length?l.slice(0,EXPL.ver).map(filaExpl).join(''):
    `<li class="al-vacio">${q?`Nada con «${esc(q)}»`:'Ningún alimento'}. <button type="button" data-limpia>${EXPL.gr||o[0]==='ppk'?'Buscar en todos':'Borrar la búsqueda'}</button></li>`;
  const resto=l.length-EXPL.ver,mas=$('#exMas');mas.hidden=resto<=0;if(resto>0)mas.textContent=`Ver ${Math.min(24,resto)} más`;
}
function abrirCatalogo(fu){
  EXPL.fu=fu;EXPL.gr='';EXPL.ver=FILAS;pintarExpl();if(fu==='al')return;
  const S=NefralisSitio,falla=()=>{if(EXPL.fu===fu)$('#exL').innerHTML='<li class="al-vacio">No se han podido cargar los productos. Recarga la página.</li>'};
  if(fu==='cad')S.marcas('cadenas').then(pintarExpl).catch(falla);else S.marcas('super').then(()=>{pintarExpl();return S.marcas('super2')}).then(pintarExpl).catch(falla)}
function montarExpl(){
  const caja=$('#explAl');if(!caja||EXPL.montado||!window.NefralisSitio)return;EXPL.montado=true;
  caja.innerHTML=`<h2 id="h-expl">Todos los alimentos</h2>
    <div class="subtabs" role="tablist" aria-label="Catálogo" id="exFu">${EXPL_FU.map(([v,t])=>`<button type="button" role="tab" data-fu="${v}" aria-selected="${v===EXPL.fu}">${t}</button>`).join('')}</div>
    <div id="exGr"></div>
    <div class="filtros"><label class="al-busca"><span class="s-salto">Buscar en la tabla</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="exQ" type="search" autocomplete="off" placeholder="Buscar en la tabla"></label>
      <div class="carril ex-orden" id="exOrden" role="group" aria-label="Ordenar por">${EXPL_ORDEN.map(([v,t])=>chipExpl('data-o',v,t,v===EXPL.orden)).join('')}</div></div>
    <div class="al-tabla" id="exTabla" data-orden="p">
      <p class="ex-n" id="exN" role="status"></p>
      <div class="al-cab" aria-hidden="true"><span id="exPor">Por 100 g</span><div class="al-m"><span class="p" data-c="p">Prot.</span><span class="h" data-c="h">Hidr.</span><span class="g" data-c="g">Grasa</span></div><span class="al-k">kcal</span></div>
      <ol class="al-lista" id="exL"></ol>
    </div>
    <div class="al-pie"><p id="exPie"></p><button type="button" class="btn btn-sec" id="exMas" hidden></button></div>`;
  pintarExpl();
  NefralisSitio.datos().then(D=>{/* sin grupo elegido, lo más corriente de cada uno por turnos: pollo, salmón, huevo, leche, arroz… */const n={};EXPL.d=D.al.map(a=>({...a,i:(n[a.gr]=(n[a.gr]||0)+1)*20+EXPL_GRUPOS.findIndex(g=>g[0]===a.gr)}));pintarExpl()})
    .catch(()=>{$('#exL').innerHTML='<li class="al-vacio">No se han podido cargar los alimentos. Recarga la página.</li>'});
  let t;$('#exQ').addEventListener('input',e=>{clearTimeout(t);const v=e.target.value;t=setTimeout(()=>{EXPL.q=v;EXPL.ver=FILAS;pintarExpl()},EXPL.fu==='super'?180:60)});
  $('#exMas').addEventListener('click',()=>{EXPL.ver+=24;pintarExpl()});
  let kcal=0;addEventListener('nef-plato-total',e=>{kcal=e.detail.k});
  caja.addEventListener('click',e=>{
    if(e.target.closest('[data-limpia]')){EXPL.gr='';EXPL.q='';$('#exQ').value='';if(EXPL.orden==='ppk')EXPL.orden='comun';EXPL.ver=FILAS;pintarExpl();return}
    const fu=e.target.closest('[data-fu]');if(fu){if(fu.dataset.fu!==EXPL.fu)abrirCatalogo(fu.dataset.fu);return}
    const o=e.target.closest('[data-o]');if(o){EXPL.orden=EXPL.orden===o.dataset.o?'comun':o.dataset.o;EXPL.ver=FILAS;pintarExpl();return}
    const g=e.target.closest('[data-fr]');if(g){EXPL.gr=EXPL.gr===g.dataset.fr?'':g.dataset.fr;EXPL.ver=FILAS;pintarExpl();c0(g.dataset.fr);if(EXPL.gr)bajaA($('#exTabla'));return}
    const b=e.target.closest('[data-add]');if(!b)return;const v=deMarcas()&&EXPL.ma.pos.get(b.dataset.add),a=v?NefralisSitio.deMarca(v.f,v.j):EXPL.d.find(x=>x.id===b.dataset.add);if(!a)return;
    dispatchEvent(new CustomEvent('nef-plato',{detail:v?{a}:{id:a.id}}));
    b.classList.add('hecho');setTimeout(()=>b.classList.remove('hecho'),900);
    toast(`${mayus1(a.n)}: añadido. Llevas ${f0(kcal)} kcal`);
  });
  /* al repintar los nombres el foco se queda donde estaba */
  const c0=v=>{const b=[...$('#exGr').querySelectorAll('[data-fr]')].find(x=>x.dataset.fr===v);if(b&&document.activeElement!==b)b.focus({preventScroll:true})};
  addEventListener('nef-cadena',e=>{EXPL.q=$('#exQ').value='';EXPL.orden=e.detail.or;abrirCatalogo('cad');EXPL.gr=e.detail.id;pintarExpl();caja.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})});
  addEventListener('nef-plato-busca',e=>{const S=NefralisSitio,q=e.detail,r=S.raices(q),al=S.buscaAl(r,{al:EXPL.d||[]}),m=S.buscaMarca(r,1)[0];
    EXPL.q=q;$('#exQ').value=q;EXPL.orden='comun';abrirCatalogo(m&&(!al.length||S.DE_MARCA.test(S.plano(q)))?(m[1].c?'cad':'super'):'al');caja.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})});
}
/* sitio.js (que trae los datos) se carga con defer, después de este script: si aún no está, se espera a load */
const entrarCalorias=()=>{if(window.NefralisSitio)montarExpl();else addEventListener('load',montarExpl,{once:true})};
alEntrar.calorias=entrarCalorias;
