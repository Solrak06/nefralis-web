/* ═════════════ Planes, pasar a la app e importar texto ═════════════ */
/* [valor, texto, pieza]: por dónde se entra a las plantillas. «Empezar» y «De la app» no son categorías: salen del nivel y del origen */
const LOSAS_PLAN=[['Empezar','Para empezar','empezar'],['Gimnasio','Gimnasio','musculo'],['Fuerza','Fuerza','fuerza'],['Glúteo y pierna','Glúteo y pierna','gluteo'],['Perder grasa','Perder grasa','grasa'],['Casa','En casa','casa'],['Gomas y TRX','Gomas y TRX','goma'],['Kettlebell','Kettlebell','kettlebell'],['Calistenia','Calistenia','anillas'],['Cardio','Cardio','running'],['Deporte','Deporte','futbol'],['Boxeo','Boxeo','boxeo'],['Pilates y yoga','Pilates y yoga','fitball'],['Estirar','Estirar','esterilla'],['Salud','Salud','salud'],['App','De la app','app']];
const CATS_PLAN=['Todos',...LOSAS_PLAN.map(l=>l[0]).filter(c=>c!=='Empezar'&&c!=='App')];
const deCat=(p,x,c)=>c==='Todos'||(c==='App'?!!p.app:c==='Empezar'?x.nivel==='princ':p.cat===c);
const NIV={princ:'Empezando',inter:'Intermedio',avanz:'Avanzado'};
let catPlan=leerLS('catPlan','Todos');if(catPlan!=='Todos'&&!LOSAS_PLAN.some(f=>f[0]===catPlan))catPlan='Todos';
const fPlan=Object.assign({dias:0,dur:0,q:''},leerLS('fPlan',{}));
const cachePlan={};
function vistaPlan(pl){if(!cachePlan[pl.id])cachePlan[pl.id]=rutinaDePlan(pl);return cachePlan[pl.id]}
function datosPlan(pl){const r=vistaPlan(pl),a=analizar(r);const nivel=pl.cfg?.nivel||pl.como?.nivel||(/inici|primeros|volver|fundamentos|salud/i.test(pl.n+pl.d)?'princ':/avanz|powerlifting|531|fuerte|phul/i.test(pl.n+pl.id)?'avanz':'inter');return{r,a,dias:r.dias.length,min:a.media,nivel,ejs:r.dias.reduce((s,d)=>s+d.ejs.length,0)}}
/* la semana del plan en siete piedras: encendidas, las de entrenar */
const semanaPlan=r=>`<div class="semana7" aria-hidden="true">${DIAS_SEM.map((d,i)=>`<i class="${r.dias.some(x=>x.dia===i)?'si':''}">${d}</i>`).join('')}</div>`;
let maxPlan=12;   /* v8.0: doce de entrada; el resto, a un toque */
function pintarPlanes(){
  guardarLS('fPlan',fPlan);
  const q=norm(fPlan.q).trim();
  let l=PLANES.map(p=>[p,datosPlan(p)])
    .filter(([p,x])=>deCat(p,x,catPlan)&&(!fPlan.dias||(fPlan.dias===6?x.dias>=6:x.dias===fPlan.dias))&&(!fPlan.dur||x.min<=fPlan.dur)&&(!q||norm(p.n+' '+p.d+' '+x.r.dias.map(d=>d.nombre).join(' ')).includes(q)));
  const cat=catPlan==='Todos'?'':catPlan,antes=$('.losas',RC()),op=(v,t,sel)=>`<option value="${v}"${sel?' selected':''}>${t}</option>`;
  RC().innerHTML=`<div id="pLosas">${antes?'':losas(LOSAS_PLAN,cat,'Tipo de rutina')}</div><div class="filtros">
     <label class="al-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="s-salto">Buscar un plan</span><input id="pQ" type="search" value="${esc(fPlan.q)}" placeholder="Glúteo, fuerza, casa…" autocomplete="off"></label>
     <label class="al-orden"><span class="s-salto">Días</span><select id="pDias">${op(0,'Días',!fPlan.dias)}${[1,2,3,4,5,6].map(n=>op(n,n===1?'1 día':n===6?'6 días o más':n+' días',fPlan.dias===n)).join('')}</select></label>
     <label class="al-orden"><span class="s-salto">Duración</span><select id="pDur">${op(0,'Duración',!fPlan.dur)}${[45,60,75,90].map(n=>op(n,`Hasta ${n} min`,fPlan.dur===n)).join('')}</select></label>
    </div>
   <p class="resultados-n" style="margin-top:20px">${l.length} ${l.length===1?'plan':'planes'}${fPlan.dias||fPlan.dur||q||catPlan!=='Todos'?' · <button class="link-btn" type="button" data-a="limpiar">Quitar filtros</button>':''}</p>
   <div class="planes">${l.slice(0,maxPlan).map(([p,x])=>filaPlan(p,x,2)).join('')||'<div class="tarjeta vacio"><h3 aria-level="2">Ningún plan con esos filtros</h3><p>Quita algún filtro o crea el tuyo.</p><button class="btn btn-pri" type="button" data-a="crear">Crear mi rutina</button></div>'}</div>${l.length>maxPlan?`<div class="al-pie"><span></span><button class="btn btn-sec" type="button" data-mas-planes>Ver ${l.length-maxPlan} más</button></div>`:''}`;
  if(antes){$('#pLosas').append(antes);marcaLosas(antes,cat)}
  let t=null;$('#pQ').oninput=e=>{fPlan.q=e.target.value;maxPlan=12;clearTimeout(t);t=setTimeout(()=>{const pos=e.target.selectionStart;pintarPlanes();const i=$('#pQ');i.focus();i.setSelectionRange(pos,pos)},200)};
  RC().onchange=e=>{const id=e.target.id;maxPlan=12;if(id==='pDias')fPlan.dias=+e.target.value;if(id==='pDur')fPlan.dur=+e.target.value;pintarPlanes()};
  RC().onclick=e=>{if(e.target.closest('[data-mas-planes]')){maxPlan+=12;const y=scrollY;pintarPlanes();scrollTo(0,y);return}
    const g=e.target.closest('[data-fr]');if(g){catPlan=catPlan===g.dataset.fr?'Todos':g.dataset.fr;guardarLS('catPlan',catPlan);maxPlan=12;pintarPlanes();g.focus({preventScroll:true});if(catPlan!=='Todos')bajaA($('.resultados-n',RC()));return}
    const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='limpiar'){Object.assign(fPlan,{dias:0,dur:0,q:''});catPlan='Todos';guardarLS('catPlan',catPlan);pintarPlanes();return}
    if(b.dataset.a==='crear'){irSub('crear');return}
    const pl=PLANES.find(x=>x.id===b.closest('[data-p]')?.dataset.p);if(!pl)return;
    if(b.dataset.a==='ver')verPlan(pl);
    if(b.dataset.a==='cargar')cargarPlan(pl);
    if(b.dataset.a==='app')pasarAApp(vistaPlan(pl));
  };
}
function cargarPlan(pl){
  const go=()=>{const r=rutinaDePlan(pl);marcarCopiaDePlantilla(r,pl);E.borrador=r;E.editandoId=null;guardar();irSub('crear');scrollTo({top:0,behavior:'auto'});toast('Plan cargado. Ajústalo y guárdalo')};
  if(E.borrador)confirmar('Sustituir el borrador','Tienes una rutina sin guardar en el constructor. Si cargas este plan, se sustituye.',go,'Sustituir');else go();
}
function verPlan(pl){
  const {r,a,dias,min,ejs}=datosPlan(pl);
  const c=abrirDialogo({titulo:esc(pl.n),ancho:'1080px',cuerpo:`
    <div class="vp"><div class="atl-fig vp-fig" aria-hidden="true">${estatua('frente',{toca:false,t:'g'})}${estatua('espalda',{toca:false,t:'g'})}<img src="assets/luz/f/running.webp" alt="" width="300" height="300"></div>
     <div class="vp-t"><p class="vp-d">${esc(pl.d)}</p>
      <p class="vp-n"><span><b>${dias}</b> ${dias===1?'día':'días'}</span><span><b>≈ ${min}</b> min</span><span><b>${ejs}</b> ejercicios</span></p>
      <div class="atl-dias">${r.dias.length>1?`<div class="carril vp-dias" role="radiogroup" aria-label="Día">${r.dias.map((d,i)=>`<button type="button" role="radio" data-v="${i}" aria-checked="${!i}" tabindex="${i?-1:0}">${d.dia!=null?`<small>${DIAS_LARGO[d.dia]}</small>`:''}${esc(d.nombre)}</button>`).join('')}</div>`:`<h3>${esc(r.dias[0].nombre)}</h3>`}<div id="vpDia"></div></div></div></div>
    ${fichaPlantilla(pl,r)}
    ${pl.app?'<p class="nota">Esta plantilla ya existe dentro de la app (Rutinas → Plantillas). Aquí puedes ajustarla antes de pasarla.</p>':''}`,
    pie:`<button class="btn btn-sec btn-peq" type="button" id="vpImg">Imagen</button><button class="btn btn-sec btn-peq" type="button" id="vpApp">${svg('copiar',2)}A la app</button><button class="btn btn-pri btn-peq" type="button" id="vpUsar">Usar este plan</button>`});
  $('#vpUsar',c).onclick=()=>{cerrarDialogo();cargarPlan(pl)};$('#vpApp',c).onclick=()=>pasarAApp(r);
  $('#vpImg',c).onclick=()=>{toast('Preparando la imagen…');tarjetaRutina(r).then(cv=>compartirImagen(cv,'nefralis-plan.png'))};
  /* un día a la vez: la lista cambia y la estatua enciende lo suyo; al pasar por un ejercicio, solo lo de ese ejercicio */
  const fig=$('.vp-fig',c),pon=i=>{const d=r.dias[i],sin=d.ejs.every(x=>{const e=CATID[x.id];return!e||e.box||!CARA_DE(e.m)});
    $('#vpDia',c).innerHTML=`<ol>${d.ejs.map(x=>{const e=CATID[x.id]||{n:x.id};return`<li data-e="${x.id}"><img src="assets/luz/f/${e.n&&e.m?piezaMat(e):'fuerza'}.webp" alt="" width="56" height="56"><div><button type="button" class="link-ej" data-ficha="${x.id}">${esc(e.n)}</button>${e.m?`<small>${esc(e.m)}</small>`:''}</div><span>${d.tiempos?rondasTxt(x):repsTxt(x)}</span></li>`}).join('')}</ol><p>≈ ${minutosDia(d)} min. ${d.tiempos?'':descansoTxt(d)}</p>`;
    fig.classList.toggle('pieza-sola',sin);if(sin)$('img',fig).src=`assets/luz/f/${d.ejs.some(x=>CATID[x.id]?.box)?'boxeo':'running'}.webp`;else encenderFig(fig,d.ejs)};
  let dia=0,uno='';pon(0);
  c.onclick=e=>{const f=e.target.closest('[data-ficha]');if(f){abrirFicha(f.dataset.ficha);return}
    const o=e.target.closest('.vp-dias [data-v]');if(!o)return;dia=+o.dataset.v;$$('[data-v]',o.parentNode).forEach(x=>{x.setAttribute('aria-checked',x===o);x.tabIndex=x===o?0:-1});pon(dia)};
  const l=$('#vpDia',c);l.addEventListener('pointerover',e=>{const x=e.pointerType==='mouse'&&e.target.closest('li[data-e]');if(x&&uno!==x.dataset.e){uno=x.dataset.e;encenderFig(fig,[uno])}});l.addEventListener('pointerleave',()=>{if(uno){uno='';encenderFig(fig,r.dias[dia].ejs)}});
}

/* v6.5 · Dosier §13, «Rutinas de creadores»: «autor identificado, fecha, material y revisión de contenido… Compartir
   nunca publica el historial del autor». Sin fechas inventadas: las plantillas no llevan fecha de revisión, y se dice. */
//   El material de las plantillas de la app sale del nombre («con banda», «con barra»…) o de una coincidencia exacta:
//   resolverNombre aproxima para poder cargarlas, pero eso no basta para decir qué material hace falta.
const MAT_KW=[['banda','Gomas elásticas'],['mancuerna','Mancuernas'],['kettlebell','Kettlebell'],['multipower','Multipower'],['polea','Polea'],['maquina','Máquina'],['barra','Barra']];
function materialDeNombre(n){const k=norm(n).replace(/\s+/g,' ').trim();const kw=MAT_KW.find(([c])=>new RegExp('\\b'+c).test(k));if(kw)return kw[1];
  // del catálogo solo se cree el material del boxeo y «peso corporal» (su «Sentadilla búlgara» es con mancuernas; la de calistenia, no)
  const e=CATID[PORNOMBRE[k]];if(!e)return null;return e.box?(EQ_BOX[e.eq]||'Sin material'):(e.eq==='PESO_CORPORAL'?'Peso corporal':null)}
function materialDe(pl,r){
  const l=[];let dudas=0;const pon=k=>{if(k==null)dudas++;else if(!l.includes(k))l.push(k)};
  if(pl.app&&pl.src)pl.src.r.forEach(d=>d.ejs.forEach(z=>pon(materialDeNombre(z.n))));
  else r.dias.forEach(d=>d.ejs.forEach(x=>{const e=CATID[x.id];pon(!e?null:e.box?(EQ_BOX[e.eq]||'Sin material'):(e.eq!=='OTRO'?MATERIAL[e.eq]:null))}));
  // el peso corporal y «sin material» al final: lo importante es lo que hay que tener
  l.sort((a,b)=>(/Peso corporal|Sin material/.test(a))-(/Peso corporal|Sin material/.test(b)));
  return{l,dudas}}
function fichaPlantilla(pl,r){
  const {l:mat,dudas}=materialDe(pl,r);
  return `<dl class="pl-ficha">
    <div><dt>Autor</dt><dd>${pl.app?'Nefralis · plantilla de la app':'Nefralis · plan de la web'}</dd></div>
    ${mat.length?`<div><dt>Material</dt><dd>${esc(mat.join(', '))}${dudas?' y lo que indique cada ejercicio':''}</dd></div>`:''}
    <div><dt>Revisión</dt><dd>Indicaciones generales, pendientes de revisión por un profesional cualificado.</dd></div>
    <div><dt>Tu copia</dt><dd>«Usar este plan» crea tu copia: lo que cambies es tuyo y no toca la plantilla. Si la plantilla cambia después, te lo diremos en Mis rutinas y decidirás si quieres la versión nueva. Compartir una rutina nunca publica tu historial.</dd></div>
  </dl>`}
/* #plan=<id>: las páginas de /rutinas/ abren su plantilla directamente («Abrir en el generador»). */
function abrirPlanDeHash(){
  const h=(location.hash||'').slice(1);if(!h.startsWith('plan='))return;
  const id=decodeURIComponent(h.slice(5)),pl=PLANES.find(p=>p.id===id);
  history.replaceState(null,'','#rutinas');
  if(!pl){toast('No se encuentra esa plantilla: aquí tienes todas');return}
  setTimeout(()=>{irSub('planes');verPlan(pl)},60);
}
addEventListener('hashchange',abrirPlanDeHash);
if(document.readyState==='complete')setTimeout(abrirPlanDeHash,0);else addEventListener('load',()=>setTimeout(abrirPlanDeHash,0));

/* ───────── pasar a la app ───────── */
function textoSimple(d){return d.ejs.map(x=>{const e=CATID[x.id]||{};return `${e.n} ${x.series}x${d.tiempos?x.trab:x.reps[0]}`}).join('\n')}
function pasarAApp(r){
  let modo='codigo';
  const c=abrirDialogo({titulo:'Pasar a Nefralis',ancho:'760px',cuerpo:`
    <div class="segmento" id="paModo"><button type="button" data-m="codigo" aria-pressed="true">Código exacto</button><button type="button" data-m="simple" aria-pressed="false">Texto simple</button></div>
    <ol class="pasos-app" id="paPasos"></ol>
    <div class="codigo-dias" id="paDias"></div>`,
    pie:`<button class="btn btn-sec btn-peq" type="button" id="paTodo">${svg('descargar',2)}Descargar todo (.txt)</button>`});
  const pinta=()=>{
    $$('#paModo button',c).forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===modo));
    $('#paPasos',c).innerHTML=modo==='codigo'
      ?'<li>Copia el código de un día.</li><li>En la app: <b>Rutinas → Importar / Exportar</b>, pega el código e importa.</li><li>Repite con cada día: en Nefralis cada día es una rutina. Se conservan series, descansos, día de la semana y los tiempos de cada ronda. Los ejercicios que la app no tenga se crean como tuyos.</li>'
      :'<li>Copia el texto de un día.</li><li>En la app: <b>Rutinas → Importar rutina</b>, pégalo y ponle el nombre del día.</li><li>Revisa las filas antes de importar. Este formato solo lleva nombre y series.</li>';
    $('#paDias',c).innerHTML=r.dias.map((d,i)=>{const t=modo==='codigo'?diaAApp(d,r):textoSimple(d);
      return `<div class="codigo-dia"><header><span><b>${esc(d.nombre)}</b> <small class="muy-tenue">${d.ejs.length} ejercicios${d.dia!=null?' · '+DIAS_LARGO[d.dia]:''}</small></span><button class="btn btn-sec btn-peq" type="button" data-copiar="${i}">${svg('copiar',2)}Copiar</button></header>
        <pre class="codigo">${esc(t)}</pre></div>`}).join('');
  };
  pinta();
  c.onclick=e=>{const m=e.target.closest('[data-m]');if(m){modo=m.dataset.m;pinta();return}
    const b=e.target.closest('[data-copiar]');if(b){const d=r.dias[+b.dataset.copiar];copiarTexto(modo==='codigo'?diaAApp(d,r):textoSimple(d),`Copiado: ${d.nombre}. Pégalo en la app`);b.innerHTML=svg('check',2)+'Copiado';b.classList.add('copiado');if(!E.flags?.app){E.flags=Object.assign({},E.flags,{app:true});guardar()}return}
    if(e.target.closest('#paTodo')){const t=r.dias.map(d=>`■ ${d.nombre}\n${modo==='codigo'?diaAApp(d,r):textoSimple(d)}`).join('\n\n');ofrecerArchivo(norm(r.nombre).replace(/[^a-z0-9]+/g,'-')+'-para-nefralis.txt',t,'text/plain')}};
}

/* ───────── importar texto ───────── */
function importarTexto(){
  const c=abrirDialogo({titulo:'Importar texto',ancho:'760px',cuerpo:`
    <p class="tenue">Pega el código que genera <b>Exportar</b> en la app, tus notas tal cual («Sentadilla 3 x 8–10, 90 s», «Zancadas 3x12 por lado», «- Dominadas») o las columnas de una hoja de cálculo (ejercicio, series, reps, descanso). Las líneas que terminan en dos puntos son el nombre del día.</p>
    <textarea class="input" id="imTxt" rows="8" placeholder="Pierna:\nSentadilla con barra 4x6\nPeso muerto rumano 3x8\n- Curl femoral sentado 3 series\n\nTorso:\nPress banca 4x8\nRemo con barra x4"></textarea>
    <div id="imPrev"></div>`,
    pie:`<button class="btn btn-pri btn-peq" type="button" id="imOk" disabled>Crear rutina</button>`});
  let rutina=null;
  const analizarTxt=()=>{
    const t=$('#imTxt',c).value;rutina=null;
    if(!t.trim()){$('#imPrev',c).innerHTML='';$('#imOk',c).disabled=true;return}
    let dias=[];
    try{
      if(t.includes('NEFRALIS_RUTINA_V1/')){dias=t.split(/(?=NEFRALIS_RUTINA_V1\/)/).filter(x=>x.startsWith('NEFRALIS_RUTINA_V1/')).map(x=>appADia(x.split(/\r?\n/)[0]))}
      else{let d=null;parsearPegado(t).forEach(f=>{if(f.dia){d={id:uid(),nombre:f.dia,tipo:'FB',dia:null,ejs:[]};dias.push(d);return}
        if(!d){d={id:uid(),nombre:'Día 1',tipo:'FB',dia:null,ejs:[]};dias.push(d)}
        d.ejs.push(ejDePegado(f))});
        dias=dias.filter(d=>d.ejs.length)}
    }catch(err){$('#imPrev',c).innerHTML='<p class="aviso">Ese código no se ha podido leer. Copia el texto completo que genera Exportar en la app.</p>';$('#imOk',c).disabled=true;return}
    if(!dias.length){$('#imPrev',c).innerHTML='<p class="tenue">No encuentro ejercicios en el texto.</p>';$('#imOk',c).disabled=true;return}
    rutina={id:uid(),nombre:dias.length===1?dias[0].nombre:'Rutina importada',creada:Date.now(),cfg:Object.assign({},CFG_PLAN,{dias:dias.length}),dias};
    const nCat=dias.reduce((a,d)=>a+d.ejs.filter(x=>!CATID[x.id]?.propio).length,0),nTot=dias.reduce((a,d)=>a+d.ejs.length,0);
    $('#imPrev',c).innerHTML=`<div class="campo"><label for="imNom">Nombre de la rutina</label><input id="imNom" value="${esc(enCampo(rutina.nombre))}" maxlength="60"></div>
      <p class="tenue" style="margin-top:10px">${nTot} ejercicios en ${dias.length} ${dias.length===1?'día':'días'} · ${nCat} reconocidos en el catálogo${nTot>nCat?`, ${nTot-nCat} como ejercicio propio`:''}.</p>
      ${dias.some(d=>d.ejs.some(x=>{const k=IMP_LEIDO.get(x);return k&&(!k.s||!k.r)}))?'<p class="nota imp-nota">Lo que va en gris no venía en el texto y lleva un valor por defecto. Lo puedes cambiar en el editor después de crearla.</p>':''}
      <div class="lista-sel" style="margin-top:8px">${dias.map(d=>`<p class="etq" style="margin-top:6px">${esc(d.nombre)}</p>`+d.ejs.map(x=>{const e=CATID[x.id];return `<div class="fila-imp"><img src="${icono(e.m)}" alt=""><span><b>${esc(e.n)}</b><br><small>${e.propio?'Propio: no está en el catálogo':esc(e.m)} · ${resumenPegado(x)}</small></span>${e.propio?'<span class="pill opc">Propio</span>':'<span class="pill local">✓</span>'}</div>`}).join('')).join('')}</div>`;
    $('#imOk',c).disabled=false;
  };
  let t=null;$('#imTxt',c).oninput=()=>{clearTimeout(t);t=setTimeout(analizarTxt,250)};
  $('#imOk',c).onclick=()=>{if(!rutina)return;rutina.nombre=($('#imNom',c)?.value||rutina.nombre).trim()||'Rutina importada';E.rutinas.push(rutina);if(!E.activa)E.activa=rutina.id;guardar();cerrarDialogo();toast('Rutina importada');irSub('mis')};
  setTimeout(()=>$('#imTxt',c).focus(),60);
}
