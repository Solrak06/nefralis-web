/* ═════════════ Tabla de alimentos de la pantalla de Calorías (v8.0) ═════════════
   Un solo buscador: lo que escribes filtra la tabla (311 alimentos de assets/datos/sitio.json) y cada fila enseña
   kcal, proteína, hidratos y grasa por 100 g. El botón + lo añade al plato (evento nef-plato, lo escucha sitio.js). */
const EXPL={d:null,q:'',gr:'',orden:'prot',ver:12,montado:false};
/* [clave, texto, orden, filtro, columna que destaca] */
const EXPL_ORDEN=[
  ['prot','Más proteína',a=>-a.p,()=>true,'p'],
  ['ppk','Más proteína por caloría',a=>-a.p/a.k,a=>a.k>=20&&a.p>=3,'p'],
  ['menos','Menos calorías',a=>a.k,()=>true,'k'],
  ['mas','Más calorías',a=>-a.k,()=>true,'k'],
  ['hid','Más hidratos',a=>-a.h,()=>true,'h'],
  ['grasa','Menos grasa',a=>a.g,()=>true,'g'],
  ['az','Alfabético',null,()=>true,'']
];
const EXPL_GRUPOS=['Carnes y aves','Pescado y marisco','Huevos','Lácteos','Cereales, pan y féculas','Legumbres','Verduras','Frutas','Frutos secos y grasas','Dulces, bebidas y otros','Platos españoles','Comida rápida y preparados'];
const fx1=n=>(Math.round(n*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const f0=n=>Math.round(n).toLocaleString("es-ES");
const mayus1=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* Cada palabra de la búsqueda tiene que estar en el nombre o en un alias; «huevos» encuentra «huevo».
   Devuelve lo bien que encaja (0 = es ese alimento, 3 = lo contiene) o -1 si no encaja. */
function encajeAlimento(a,q,pals){
  const n=a._n||(a._n=norm(a.n)),al=a._al||(a._al=(a.al||[]).map(norm));
  if(n===q||al.includes(q))return 0;
  const todo=n+' '+al.join(' ');
  for(const p of pals){const s=p.length>3?p.replace(/e?s$/,''):p;if(!todo.includes(p)&&!todo.includes(s))return -1}
  return n.startsWith(pals[0])?1:(' '+n).includes(' '+pals[0])?2:3;
}
function listaExpl(){
  const o=EXPL_ORDEN.find(x=>x[0]===EXPL.orden)||EXPL_ORDEN[0],q=norm(EXPL.q.trim()),pals=q.split(/\s+/).filter(Boolean);
  let l=EXPL.d.filter(a=>(!EXPL.gr||a.gr===EXPL.gr)&&o[3](a));
  if(q){l=l.map(a=>[encajeAlimento(a,q,pals),a]).filter(x=>x[0]>=0);
    /* buscando, manda el parecido con lo escrito; el orden elegido desempata */
    l.sort((x,y)=>x[0]-y[0]||(o[2]?o[2](x[1])-o[2](y[1]):0)||x[1].n.length-y[1].n.length||x[1].n.localeCompare(y[1].n,'es'));
    l=l.map(x=>x[1])}
  else l=o[2]?l.sort((x,y)=>o[2](x)-o[2](y)||x.n.length-y.n.length):l.sort((x,y)=>x.n.localeCompare(y.n,'es'));
  return {l,o};
}
function filaExpl(a){
  const nom=esc(mayus1(a.n));
  return `<li class="al-f"><a class="al-n" href="calorias/${a.s}/">${nom}</a>
    <span class="al-v" data-c="k">${f0(a.k)}</span><span class="al-v" data-c="p">${fx1(a.p)}</span><span class="al-v" data-c="h">${fx1(a.h)}</span><span class="al-v" data-c="g">${fx1(a.g)}</span>
    <button type="button" class="al-add" data-add="${a.id}" aria-label="Añadir ${esc(a.n)} al plato" title="Añadir al plato"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></li>`;
}
function pintarExpl(){
  const caja=$('#explAl');if(!caja||!EXPL.d)return;
  const {l,o}=listaExpl(),q=EXPL.q.trim();
  $('#exTabla').dataset.orden=o[4];
  $('#exN').textContent=l.length===1?'1 alimento':`${f0(l.length)} alimentos`;
  $('#exL').innerHTML=l.length?l.slice(0,EXPL.ver).map(filaExpl).join(''):
    `<li class="al-vacio">${q?`Nada con «${esc(q)}»`:'Ningún alimento'}${EXPL.gr?` en ${esc(EXPL.gr.toLowerCase())}`:''}${o[0]==='ppk'&&q?' entre los que tienen proteína':''}. <button type="button" data-limpia>${EXPL.gr||o[0]==='ppk'?'Buscar en todos':'Borrar la búsqueda'}</button></li>`;
  const resto=l.length-EXPL.ver,mas=$('#exMas');mas.hidden=resto<=0;if(resto>0)mas.textContent=`Ver ${Math.min(24,resto)} más`;
  $$('#exGr button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gr===EXPL.gr)));
}
function montarExpl(){
  const caja=$('#explAl');if(!caja||EXPL.montado||!window.NefralisSitio)return;EXPL.montado=true;
  caja.innerHTML=`<h2 id="h-expl" class="s-salto">Tabla de alimentos</h2>
    <div class="al-ctrl"><label class="al-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="s-salto">Buscar un alimento</span><input id="exQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="Busca un alimento: pollo, arroz…"></label>
      <label class="al-orden"><span class="s-salto">Ordenar por</span><select id="exOrden">${EXPL_ORDEN.map(([v,t])=>`<option value="${v}"${v===EXPL.orden?' selected':''}>${t}</option>`).join('')}</select></label></div>
    <div class="al-grupos" id="exGr" role="group" aria-label="Grupo de alimentos"><button type="button" data-gr="" aria-pressed="true">Todos</button>${EXPL_GRUPOS.map(g=>`<button type="button" data-gr="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>
    <div class="al-tabla" id="exTabla" data-orden="p">
      <div class="al-cab" aria-hidden="true"><span>Por 100 g</span><span data-c="k">kcal</span><span data-c="p">Prot.</span><span data-c="h">Hidr.</span><span data-c="g">Grasa</span><span></span></div>
      <ol class="al-lista" id="exL"><li class="al-carga"><div class="esqueleto" style="height:420px"></div></li></ol>
    </div>
    <div class="al-pie"><span id="exN" aria-live="polite"></span><button type="button" class="btn btn-sec" id="exMas" hidden></button></div>`;
  NefralisSitio.datos().then(D=>{EXPL.d=D.al;pintarExpl()})
    .catch(()=>{$('#exL').innerHTML='<li class="al-vacio">No se han podido cargar los alimentos. Recarga la página.</li>'});
  let t;$('#exQ').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>{EXPL.q=e.target.value;EXPL.ver=12;pintarExpl()},90)});
  $('#exOrden').addEventListener('change',e=>{EXPL.orden=e.target.value;EXPL.ver=12;pintarExpl()});
  $('#exGr').addEventListener('click',e=>{const b=e.target.closest('[data-gr]');if(!b)return;EXPL.gr=b.dataset.gr;EXPL.ver=12;pintarExpl()});
  $('#exMas').addEventListener('click',()=>{EXPL.ver+=24;pintarExpl()});
  $('#exL').addEventListener('click',e=>{
    if(e.target.closest('[data-limpia]')){
      if(EXPL.gr||EXPL.orden==='ppk'){EXPL.gr='';if(EXPL.orden==='ppk'){EXPL.orden='prot';$('#exOrden').value='prot'}}else{EXPL.q='';$('#exQ').value=''}
      pintarExpl();$('#exQ').focus();return}
    const b=e.target.closest('[data-add]');if(!b)return;const a=EXPL.d.find(x=>x.id===b.dataset.add);if(!a)return;
    dispatchEvent(new CustomEvent('nef-plato',{detail:{id:a.id}}));
    b.classList.add('hecho');setTimeout(()=>b.classList.remove('hecho'),900);
    toast(`${mayus1(a.n)}: ${a.u?f0(a.u)+' g (1 unidad)':'100 g'} al plato`);
  });
  /* los dos plegables del lado: el plato abierto en escritorio y resumido en el móvil; el objetivo, con su cifra */
  const dp=$('#calPlato'),ancho=matchMedia('(min-width:901px)');
  if(dp){const pon=()=>{dp.open=ancho.matches||dp.dataset.abierto==='1'};pon();ancho.addEventListener('change',pon);
    dp.addEventListener('toggle',()=>{if(!ancho.matches)dp.dataset.abierto=dp.open?'1':''});
    addEventListener('nef-plato-total',e=>{const d=e.detail;$('#calPlatoRes').textContent=d.n?`${d.n} ${d.n===1?'alimento':'alimentos'} · ${f0(d.k)} kcal`:'vacío'})}
  const pm=()=>{let k=0;try{k=JSON.parse(localStorage.getItem('nef_metaKcal'))||0}catch(e){}const r=$('#calMetaRes');if(r)r.textContent=k?f0(k)+' kcal':''};
  addEventListener('nef-meta',pm);pm();
}
/* sitio.js (que trae los datos) se carga con defer, después de este script: si aún no está, se espera a load */
const entrarCalorias=()=>{if(window.NefralisSitio)montarExpl();else addEventListener('load',montarExpl,{once:true})};
alEntrar.calorias=entrarCalorias;
