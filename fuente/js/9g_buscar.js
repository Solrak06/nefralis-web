/* ═════════════ Buscador global (Ctrl+K) ═════════════ */
function indiceBusqueda(){
  const l=[];
  [['inicio','Inicio','Portada'],['marca','La marca','Manifiesto, origen del nombre y mentores'],['rutinas','Crear rutina','Constructor de rutinas'],['planes','Planes','Planes listos para usar o pasar a la app'],['ejercicios','Biblioteca de ejercicios','Catálogo completo'],['aprende','Aprende','Principios, guías, RIR y glosario'],['taller','Taller','Calculadoras y temporizador'],['app','La app','Recorrido por la app Android'],['versiones','Versiones','Historial de cambios'],['privacidad','Privacidad','Política de privacidad']]
    .forEach(([h,t,d])=>l.push({tipo:'Sección',t,d,ir:()=>{location.hash=h}}));
  [...CAT,...Object.values(CATID).filter(e=>e.box)].forEach(e=>l.push({tipo:e.box?'Boxeo':e.web?'Ejercicio extra':'Ejercicio',t:e.n,d:`${e.m} · ${MATERIAL[e.eq]||''}`,img:icono(e.m),ir:()=>{location.hash='ejercicios';setTimeout(()=>abrirFicha(e.id),60)}}));
  PLANES.forEach(p=>l.push({tipo:'Plan',t:p.n,d:p.cat+(p.app?' · plantilla de la app':''),ir:()=>{location.hash='rutinas';setTimeout(()=>{irSub('planes');verPlan(p)},60)}}));
  E.rutinas.forEach(r=>l.push({tipo:'Mi rutina',t:r.nombre,d:`${r.dias.length} días`,ir:()=>{location.hash='rutinas';setTimeout(()=>irSub('mis'),0)}}));
  PRINCIPIOS.forEach(p=>l.push({tipo:'Principio',t:p.t,d:p.r,ir:()=>{location.hash='aprende'}}));
  GLOSARIO.forEach(([t,d])=>l.push({tipo:'Glosario',t,d,ir:()=>{location.hash='aprende';setTimeout(()=>{const i=$('#buscaGlos');i.value=t;pintarGlosario();irPestana('pestApr','glosario');i.scrollIntoView({block:'center'})},120)}}));
  HERR.forEach(([id,,n])=>l.push({tipo:'Herramienta',t:n,d:'Taller',ir:()=>{herrSel=id;guardarLS('herr',id);location.hash='taller'}}));
  return l;
}
function abrirBuscador(){
  let idx=indiceBusqueda(),sel=0,res=[];
  const c=abrirDialogo({titulo:'Buscar',ancho:'640px',cuerpo:`<div class="campo busca"><label for="gq" class="sr">Buscar</label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
    <input id="gq" class="input" type="search" placeholder="Alimento, ejercicio, plan, término…" autocomplete="off"></div><div class="res-busca" id="gRes" role="listbox"></div>`});
  const pinta=()=>{const q=norm($('#gq',c).value).trim();
    res=q?idx.map(x=>{const n=norm(x.t);const p=n===q?0:n.startsWith(q)?1:n.includes(q)?2:norm(x.d).includes(q)?3:9;return[p,x]}).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1].t.length-b[1].t.length).slice(0,24).map(x=>x[1])
      :idx.filter(x=>x.tipo==='Sección');
    sel=Math.min(sel,Math.max(0,res.length-1));
    $('#gRes',c).innerHTML=res.map((x,i)=>`<button type="button" role="option" aria-selected="${i===sel}" data-i="${i}">${x.img?`<img src="${x.img}" alt="">`:''}<span><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span>${x.tipo==='Sección'?'':`<span class="pill">${x.tipo}</span>`}</button>`).join('')||'<p class="tenue">Nada coincide.</p>'};
  const abrir=i=>{const x=res[i];if(!x)return;cerrarDialogo();x.ir()};
  $('#gq',c).oninput=()=>{sel=0;pinta()};
  $('#gq',c).onkeydown=e=>{if(e.key==='ArrowDown'){sel=Math.min(res.length-1,sel+1);pinta();e.preventDefault()}if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);pinta();e.preventDefault()}if(e.key==='Enter'){e.preventDefault();abrir(sel)}};
  $('#gRes',c).onclick=e=>{const b=e.target.closest('[data-i]');if(b)abrir(+b.dataset.i)};
  pinta();setTimeout(()=>$('#gq',c).focus(),50);
  /* los alimentos llegan de un archivo aparte: cuando están, se rehace el índice sin cerrar el diálogo */
  if(!SITIO_B.d)cargarSitioB().then(()=>{if($('#gq',c)){idx=indiceBusqueda();pinta()}}).catch(()=>{});
}
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();abrirBuscador()}else if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement?.tagName||'')&&!dlg.open){e.preventDefault();abrirBuscador()}});
/* las páginas sueltas enlazan a #buscar: se abre el buscador sobre la portada */
const irBuscar=()=>{if(location.hash==='#buscar'){history.replaceState(null,'','#inicio');abrirBuscador()}};
addEventListener('load',irBuscar);addEventListener('hashchange',irBuscar);
