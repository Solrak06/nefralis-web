/* ═════════════ Tabla de alimentos de la pantalla de Calorías (v8.0) ═════════════
   Va debajo de «¿Qué has comido?»: se recorre, se ordena o se filtra por grupo (assets/datos/sitio.json).
   El botón + lo añade a la comida (evento nef-plato, lo escucha sitio.js); «Ver los N en la tabla» llega con nef-plato-busca. */
const EXPL={d:null,q:'',gr:'',orden:'comun',ver:12,montado:false};
/* [clave, texto, orden, filtro, columna que destaca] */
const EXPL_ORDEN=[
  ['comun','Más habituales',a=>a.i,()=>true,''],
  ['prot','Más proteína',a=>-a.p,()=>true,'p'],
  ['ppk','Más proteína por caloría',a=>-a.p/a.k,a=>a.k>=20&&a.p>=3,'p'],
  ['menos','Menos calorías',a=>a.k,()=>true,'k'],
  ['mas','Más calorías',a=>-a.k,()=>true,'k'],
  ['hid','Más hidratos',a=>-a.h,()=>true,'h'],
  ['grasa','Menos grasa',a=>a.g,()=>true,'g'],
  ['az','Alfabético',null,()=>true,'']
];
/* [grupo, texto corto, pieza] en el orden de un día: lo que más se come, delante */
const EXPL_GRUPOS=[['Carnes y aves','Carnes','carnes'],['Pescado y marisco','Pescado','pescado'],['Huevos','Huevos','huevos'],['Lácteos','Lácteos','lacteos'],['Cereales, pan y féculas','Pan y cereales','cereales'],['Legumbres','Legumbres','legumbres'],['Verduras','Verduras','verduras'],['Frutas','Frutas','frutas'],['Frutos secos y grasas','Frutos secos','secos'],['Platos caseros','Platos caseros','caseros'],['Cocina del mundo','Cocina del mundo','mundo'],['Comida rápida y preparados','Comida rápida','rapida'],['Dulces y postres','Dulces','dulces'],['Bebidas','Bebidas','bebidas'],['Salsas, especias y otros','Salsas','salsas'],['','Todos','todos']];
const EXPL_PIEZA=Object.fromEntries(EXPL_GRUPOS.map(([g,,f])=>[g,f]));
const fx1=n=>(Math.round(n*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const f0=n=>Math.round(n).toLocaleString("es-ES");
const mayus1=s=>s.charAt(0).toUpperCase()+s.slice(1);

function listaExpl(){
  const o=EXPL_ORDEN.find(x=>x[0]===EXPL.orden)||EXPL_ORDEN[0],q=EXPL.q.trim(),vale=a=>(!EXPL.gr||a.gr===EXPL.gr)&&o[3](a);
  /* buscando manda el parecido con lo escrito; si no, el orden elegido */
  if(q)return {l:NefralisSitio.buscaAl(NefralisSitio.raices(q),{al:EXPL.d}).filter(vale),o};
  const l=EXPL.d.filter(vale);
  return {l:o[2]?l.sort((x,y)=>o[2](x)-o[2](y)||x.n.length-y.n.length):l.sort((x,y)=>x.n.localeCompare(y.n,'es')),o};
}
/* las calorías repartidas entre proteína, hidratos y grasa: una barra de tres piedras */
const barraMacros=(p,h,g)=>{const v=[p*4,h*4,g*9],t=v[0]+v[1]+v[2]||1;return `<span class="macros" aria-hidden="true">${v.map((x,i)=>x/t>.004?`<i class="${'phg'[i]}" style="flex-grow:${(x/t*100).toFixed(1)}"></i>`:'').join('')}</span>`};
function filaExpl(a){
  const nom=esc(mayus1(a.n));
  return `<li class="al-f"><img class="al-i" src="assets/luz/f/${EXPL_PIEZA[a.gr]}.webp" alt="" width="52" height="52" loading="lazy"><a class="al-n" href="calorias/${a.s}/">${nom}</a>
    <div class="al-m">${barraMacros(a.p,a.h,a.g)}<span class="al-v" data-c="p">${fx1(a.p)}</span><span class="al-v" data-c="h">${fx1(a.h)}</span><span class="al-v" data-c="g">${fx1(a.g)}</span></div>
    <span class="al-k" data-c="k"><b>${f0(a.k)}</b> kcal</span>
    <button type="button" class="al-add" data-add="${a.id}" aria-label="Añadir ${esc(a.n)}" title="Añadir a tu comida"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></li>`;
}
function pintarExpl(){
  const caja=$('#explAl');if(!caja||!EXPL.d)return;
  const {l,o}=listaExpl(),q=EXPL.q.trim();
  $('#exTabla').dataset.orden=o[4];$('#exTabla').classList.toggle('mezcla',!EXPL.gr);marcaLosas($('.losas',caja),EXPL.gr);
  $('#exN').textContent=l.length===1?'1 alimento':`${f0(l.length)} alimentos`;
  $('#exL').innerHTML=l.length?l.slice(0,EXPL.ver).map(filaExpl).join(''):
    `<li class="al-vacio">${q?`Nada con «${esc(q)}»`:'Ningún alimento'}${o[0]==='ppk'&&q?' entre los que tienen proteína':''}. <button type="button" data-limpia>${EXPL.gr||o[0]==='ppk'?'Buscar en todos':'Borrar la búsqueda'}</button></li>`;
  const resto=l.length-EXPL.ver,mas=$('#exMas');mas.hidden=resto<=0;if(resto>0)mas.textContent=`Ver ${Math.min(24,resto)} más`;
  const b=$('#exBusca');b.hidden=!q;b.innerHTML=q?`<span>«${esc(q)}»</span><button type="button" class="link-btn" data-limpia>Ver todos</button>`:'';
}
function montarExpl(){
  const caja=$('#explAl');if(!caja||EXPL.montado||!window.NefralisSitio)return;EXPL.montado=true;
  caja.innerHTML=`<h2 id="h-expl">Todos los alimentos</h2>${losas(EXPL_GRUPOS,EXPL.gr,'Grupos de alimentos')}
    <div class="filtros"><p class="ex-n"><span id="exN" aria-live="polite"></span></p>
      <label class="al-orden"><span class="s-salto">Ordenar por</span><select id="exOrden">${EXPL_ORDEN.map(([v,t])=>`<option value="${v}"${v===EXPL.orden?' selected':''}>${t}</option>`).join('')}</select></label><p class="ex-busca" id="exBusca" hidden></p></div>
    <div class="al-tabla" id="exTabla" data-orden="p">
      <div class="al-cab" aria-hidden="true"><span>Por 100 g</span><div class="al-m"><span class="p" data-c="p">Prot.</span><span class="h" data-c="h">Hidr.</span><span class="g" data-c="g">Grasa</span></div><span class="al-k">kcal</span></div>
      <ol class="al-lista" id="exL"><li class="al-carga"><div class="esqueleto" style="height:420px"></div></li></ol>
    </div>
    <div class="al-pie"><span>Fuente: USDA FoodData Central</span><button type="button" class="btn btn-sec" id="exMas" hidden></button></div>`;
  NefralisSitio.datos().then(D=>{/* sin grupo elegido, lo más corriente de cada uno por turnos: pollo, salmón, huevo, leche, arroz… */const n={};EXPL.d=D.al.map(a=>({...a,i:(n[a.gr]=(n[a.gr]||0)+1)*20+EXPL_GRUPOS.findIndex(g=>g[0]===a.gr)}));pintarExpl()})
    .catch(()=>{$('#exL').innerHTML='<li class="al-vacio">No se han podido cargar los alimentos. Recarga la página.</li>'});
  $('#exOrden').addEventListener('change',e=>{EXPL.orden=e.target.value;EXPL.ver=12;pintarExpl()});
  $('#exMas').addEventListener('click',()=>{EXPL.ver+=24;pintarExpl()});
  let kcal=0;addEventListener('nef-plato-total',e=>{kcal=e.detail.k});
  caja.addEventListener('click',e=>{
    if(e.target.closest('[data-limpia]')){EXPL.gr='';EXPL.q='';if(EXPL.orden==='ppk'){EXPL.orden='comun';$('#exOrden').value='comun'}EXPL.ver=12;pintarExpl();return}
    const g=e.target.closest('[data-fr]');if(g){EXPL.gr=EXPL.gr===g.dataset.fr?'':g.dataset.fr;EXPL.q='';EXPL.ver=12;pintarExpl();return}
    const b=e.target.closest('[data-add]');if(!b)return;const a=EXPL.d.find(x=>x.id===b.dataset.add);if(!a)return;
    dispatchEvent(new CustomEvent('nef-plato',{detail:{id:a.id}}));
    b.classList.add('hecho');setTimeout(()=>b.classList.remove('hecho'),900);
    toast(`${mayus1(a.n)}: añadido. Llevas ${f0(kcal)} kcal`);
  });
  addEventListener('nef-plato-busca',e=>{EXPL.q=e.detail;EXPL.gr='';EXPL.ver=12;pintarExpl();caja.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})});
}
/* sitio.js (que trae los datos) se carga con defer, después de este script: si aún no está, se espera a load */
const entrarCalorias=()=>{if(window.NefralisSitio)montarExpl();else addEventListener('load',montarExpl,{once:true})};
alEntrar.calorias=entrarCalorias;
