/* ═════════════ v6.2 · Explorador de alimentos en la pantalla de Calorías ═════════════
   Los 311 alimentos de assets/datos/sitio.json, filtrables por nombre y grupo y ordenables por lo que se busca
   (proteína, calorías…). El botón + los añade al plato de arriba (evento nef-plato, lo escucha la calculadora). */
const EXPL={d:null,q:'',gr:'',orden:'prot',ver:24,montado:false};
const EXPL_ORDEN=[
  ['prot','Más proteína',a=>-a.p,()=>true,a=>a.p],
  ['ppk','Más proteína por caloría',a=>-a.p/a.k,a=>a.k>=20&&a.p>=3,a=>a.p/a.k*100],
  ['menos','Menos calorías',a=>a.k,()=>true,a=>a.k],
  ['mas','Más calorías',a=>-a.k,()=>true,a=>a.k],
  ['hid','Más hidratos',a=>-a.h,()=>true,a=>a.h],
  ['grasa','Menos grasa',a=>a.g,()=>true,a=>a.g],
  ['az','Alfabético',null,()=>true,null]
];
const EXPL_GRUPOS=['Carnes y aves','Pescado y marisco','Huevos','Lácteos','Cereales, pan y féculas','Legumbres','Verduras','Frutas','Frutos secos y grasas','Dulces, bebidas y otros','Platos españoles','Comida rápida y preparados'];
const fx1=n=>(Math.round(n*10)/10).toLocaleString('es-ES',{maximumFractionDigits:1});
const f0=n=>Math.round(n).toLocaleString("es-ES");
const mayus1=s=>s.charAt(0).toUpperCase()+s.slice(1);

function listaExpl(){
  const o=EXPL_ORDEN.find(x=>x[0]===EXPL.orden)||EXPL_ORDEN[0],q=norm(EXPL.q.trim());
  let l=EXPL.d.filter(a=>(!EXPL.gr||a.gr===EXPL.gr)&&o[3](a)&&(!q||norm(a.n).includes(q)||(a.al||[]).some(x=>norm(x).includes(q))));
  l=o[2]?l.sort((x,y)=>o[2](x)-o[2](y)||x.n.length-y.n.length):l.sort((x,y)=>x.n.localeCompare(y.n,'es'));
  return {l,o};
}
function filaExpl(a,i,o,max){
  const destaca=o[0],v=o[4]?o[4](a):0,ancho=o[4]&&max>0?Math.max(3,Math.round(v/max*100)):0;
  const m=(c,t,x)=>`<span class="ex-m ${c}${(destaca==='prot'||destaca==='ppk')&&c==='p'||destaca==='hid'&&c==='h'||destaca==='grasa'&&c==='g'?' on':''}"><i aria-hidden="true"></i>${t} ${fx1(x)} g</span>`;
  return `<li class="ex-f" style="--v:${(ancho/100).toFixed(2)}"><span class="ex-pos" aria-hidden="true">${i+1}</span>
    <a class="ex-n" href="calorias/${a.s}/"><b>${esc(mayus1(a.n))}</b><small>${esc(a.gr)}${a.u?` · 1 ud ≈ ${f0(a.u)} g`:''}</small></a>
    <span class="ex-k${destaca==='menos'||destaca==='mas'?' on':''}"><b>${f0(a.k)}</b> kcal</span>
    <span class="ex-ms">${m('p','P',a.p)}${m('h','H',a.h)}${m('g','G',a.g)}</span>
    <button type="button" class="ex-add" data-add="${a.id}" aria-label="Añadir ${esc(a.n)} al plato" title="Añadir al plato">+</button></li>`;
}
function pintarExpl(){
  const caja=$('#explAl');if(!caja||!EXPL.d)return;
  const {l,o}=listaExpl(),max=o[4]?Math.max(...l.slice(0,EXPL.ver).map(o[4]),0):0;
  $('#exN').textContent=(l.length===1?'1 alimento':`${f0(l.length)} alimentos`)+(o[0]==='ppk'?' con proteína':'');
  $('#exL').innerHTML=l.length?l.slice(0,EXPL.ver).map((a,i)=>filaExpl(a,i,o,max)).join(''):
    `<li class="ex-vacio">Ningún alimento coincide${EXPL.gr?` en «${esc(EXPL.gr)}»`:''}. <button type="button" class="ex-limpia" data-limpia>Quitar los filtros</button></li>`;
  const resto=l.length-EXPL.ver,mas=$('#exMas');mas.hidden=resto<=0;if(resto>0)mas.textContent=`Ver ${Math.min(24,resto)} más · quedan ${f0(resto)}`;
  $$('#exGr button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gr===EXPL.gr)));
}
function montarExpl(){
  const caja=$('#explAl');if(!caja||EXPL.montado||!window.NefralisSitio)return;EXPL.montado=true;
  const cuenta=g=>EXPL.d?EXPL.d.filter(a=>!g||a.gr===g).length:'';
  caja.innerHTML=`<div class="expl-cab"><div><h2 id="h-expl">Explora los alimentos</h2><p>Ordena la tabla por lo que buscas y añade al plato con el botón +. Cada nombre abre su ficha con vitaminas y minerales.</p></div><span class="expl-n" id="exN" aria-live="polite"></span></div>
    <div class="expl-ctrl"><label class="s-salto" for="exQ">Filtrar alimentos</label><input class="s-campo" id="exQ" type="search" autocomplete="off" placeholder="Filtra: queso, merluza, garbanzos…">
      <label class="expl-orden"><span>Ordenar por</span><select class="w-sel" id="exOrden">${EXPL_ORDEN.map(([v,t])=>`<option value="${v}"${v===EXPL.orden?' selected':''}>${t}</option>`).join('')}</select></label></div>
    <div class="expl-grupos" id="exGr" role="group" aria-label="Grupo de alimentos"><button type="button" data-gr="" aria-pressed="true">Todos</button>${EXPL_GRUPOS.map(g=>`<button type="button" data-gr="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>
    <ol class="expl-lista" id="exL"><li class="ex-carga"><div class="esqueleto" style="height:340px"></div></li></ol>
    <button type="button" class="btn btn-sec expl-mas" id="exMas" hidden></button>`;
  NefralisSitio.datos().then(D=>{EXPL.d=D.al;
    $$('#exGr button').forEach(b=>{const n=cuenta(b.dataset.gr);if(n)b.insertAdjacentHTML('beforeend',` <small>${n}</small>`)});pintarExpl()})
    .catch(()=>{$('#exL').innerHTML='<li class="ex-vacio">No se han podido cargar los alimentos. Recarga la página.</li>'});
  let t;$('#exQ').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>{EXPL.q=e.target.value;EXPL.ver=24;pintarExpl()},120)});
  $('#exOrden').addEventListener('change',e=>{EXPL.orden=e.target.value;EXPL.ver=24;pintarExpl()});
  $('#exGr').addEventListener('click',e=>{const b=e.target.closest('[data-gr]');if(!b)return;EXPL.gr=b.dataset.gr;EXPL.ver=24;pintarExpl()});
  $('#exMas').addEventListener('click',()=>{EXPL.ver+=24;pintarExpl()});
  $('#exL').addEventListener('click',e=>{
    if(e.target.closest('[data-limpia]')){EXPL.q='';EXPL.gr='';$('#exQ').value='';pintarExpl();return}
    const b=e.target.closest('[data-add]');if(!b)return;const a=EXPL.d.find(x=>x.id===b.dataset.add);if(!a)return;
    dispatchEvent(new CustomEvent('nef-plato',{detail:{id:a.id}}));
    b.textContent='✓';b.classList.add('hecho');setTimeout(()=>{b.textContent='+';b.classList.remove('hecho')},1100);
    toast(`${mayus1(a.n)} añadido al plato (${a.u?f0(a.u)+' g, 1 unidad':'100 g'})`);
  });
}
/* sitio.js (que trae los datos) se carga con defer, después de este script: si aún no está, se espera a load */
const entrarCalorias=()=>{if(window.NefralisSitio)montarExpl();else addEventListener('load',montarExpl,{once:true})};
alEntrar.calorias=entrarCalorias;
