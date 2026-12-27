/* ═════════════ Biblioteca de ejercicios ═════════════ */
const MUSC_ORDEN=['Pecho','Dorsales','Espalda','Hombros','Trapecio','Bíceps','Tríceps','Antebrazos','Abdominales','Lumbar','Glúteos','Cuádriceps','Femoral','Gemelos','Abductores','Aductores','Cuello','Cardio'];
const FAMILIA_TXT={press_horizontal:'Empuje horizontal',press_inclinado:'Press inclinado',press_declinado:'Press declinado',flexiones:'Flexiones',aperturas_pecho:'Aperturas',press_vertical:'Empuje vertical',elevacion_lateral:'Elevación lateral',elevacion_frontal:'Elevación frontal',pajaro_posterior:'Deltoides posterior',remo_menton:'Remo al mentón',dominada:'Tracción vertical',jalon_dorsal:'Tracción vertical',remo_horizontal:'Tracción horizontal',sentadilla:'Sentadilla',zancada:'Zancada',prensa_piernas:'Prensa',extension_cuadriceps:'Extensión de rodilla',curl_femoral:'Flexión de rodilla',peso_muerto:'Bisagra de cadera',hip_thrust_familia:'Empuje de cadera',gemelos:'Gemelos',curl_biceps:'Curl de bíceps',extension_triceps:'Extensión de tríceps',press_triceps:'Press de tríceps',fondos_triceps:'Fondos',encogimiento:'Encogimientos',antebrazo:'Antebrazo',abdominal_dinamico:'Abdominal',abdominal_isometrico:'Isométrico de core',lumbar:'Lumbar',abductor:'Cadera',olimpico:'Olímpico / potencia',explosivo_piernas:'Pliometría',conditioning:'Acondicionamiento',cardio:'Cardio',core:'Core',antirotacion:'Core contra el giro',carga:'Paseos con peso',agarre:'Agarre',cuello:'Cuello',manguito_rotador:'Manguito rotador',gluteo_aislado:'Glúteo aislado',estiramiento:'Estiramientos y movilidad'};
const TIPO_TXT={PESO_REPS:'Peso y repeticiones',SOLO_REPS:'Solo repeticiones',ISOMETRICO:'Por tiempo'};
/* otros nombres corrientes de un ejercicio, para encontrarlo */
const ALIAS_EJ={plancha:'plank',fondos_paralelas:'dips'};
/* cómo los busca la gente cuando el nombre no lo dice */
CAT.forEach(e=>{const a=[[/^(w_)?hip_thrust/,'hip thrust empuje de cadera'],[/^w_pil_|^w_puente_marcha|^w_nadador/,'pilates'],[/^w_yoga_|^w_est_(cobra|nino|paloma)|^w_mov_(perro|gato_vaca)|^w_cuervo|^w_puente_completo/,'yoga postura asana'],[/^w_rodillo_/,'foam roller masaje automasaje'],[/^w_silla_|sentarse_silla/,'silla mayores sentado chair'],[/^w_suelo_pelvico/,'kegel periné posparto'],[/_desliz$/,'sliders toalla']].filter(([re])=>re.test(e.id)).map(x=>x[1]);if(e.f==='explosivo_piernas')a.push('pliometria pliometricos plyometrics explosivo');if(a.length)ALIAS_EJ[e.id]=[ALIAS_EJ[e.id]||'',...a].join(' ')});
const FAM_FICHA={curl_biceps:'curl de biceps',hip_thrust_familia:'hip thrust',dominada:'dominadas'};
function fichaBase(e){if(FICHAS_WEB[e.id])return FICHAS_WEB[e.id];if(e.web||e.propio)return null;const n=norm(e.n);const k=Object.keys(CATD.fi||{}).find(k=>n.includes(norm(k)))||(FAM_FICHA[e.f]&&CATD.fi[FAM_FICHA[e.f]]?FAM_FICHA[e.f]:null);return k?CATD.fi[k]:null}
const conFicha=new Set(CAT.filter(e=>fichaBase(e)).map(e=>e.id));
/* la técnica de los demás va en su archivo (datos/tecnica.txt) y se pide al entrar en Ejercicios o Rutinas */
let TECNICA=null,tecnicaP=null;
const cargarTecnica=()=>tecnicaP||(tecnicaP=Promise.all([fetch('assets/datos/tecnica.txt%TECV%').then(r=>{if(!r.ok)throw new Error(r.status);return r.text()}),window.__nefTecnica?.()]).then(([t])=>{
  const T={};t.split('\n').forEach(l=>{if(!l||l[0]==='#')return;if(!l.includes('|')){const[id,de]=l.split('=');T[id]=T[de]||FICHAS_WEB[de];return}
    const[id,...p]=l.split('|');T[id]=p.map(x=>x.split(';').map(y=>(y=y.trim(),/[.!?]$/.test(y)?y:y+'.')))});TECNICA=T}).catch(()=>{tecnicaP=null}));
const fichaTecnica=e=>TECNICA&&TECNICA[e.id]||FICHAS_WEB[e.id]||(TECNICA?fichaBase(e):null);
{const pide=()=>{if(/^#(ejercicios|rutinas)/.test(location.hash))cargarTecnica()};addEventListener('hashchange',pide);setTimeout(pide,1200)}
const htmlTecnica=fi=>fi?`<span class="etq-app">Técnica</span><div class="tecnica"><div><h4>Preparación</h4><ul>${fi[0].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Ejecución</h4><ul>${fi[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="err"><h4>Errores frecuentes</h4><ul>${fi[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <p class="nota" style="margin-top:8px">Indicaciones generales: no sustituyen a que alguien te mire haciéndolo.</p>`:'';
const esFav=id=>(E.fav||[]).includes(id);
function alternarFav(id){E.fav=E.fav||[];const i=E.fav.indexOf(id);if(i>=0)E.fav.splice(i,1);else E.fav.push(id);guardar();toast(i>=0?'Quitado de favoritos':'Añadido a favoritos');if(vistaActual==='ejercicios')pintarBiblioteca()}

/* Todo sale de lo que se escribe: «espalda», «press banca», «piernas en casa con mancuernas». Las zonas, la estatua y otras
   pantallas escriben en el campo; el material y el orden solo afinan. */
const fEj={q:'',eq:'',mat:'',max:FILAS};
const TODOS_EJ=[...CAT,...Object.values(CATID).filter(e=>e.box)];
let caraMapa='',luzEj={};
/* sin nada escrito, el pecho y la espalda encendidos: se entiende que la estatua contesta */
const LUZ_INI={'Pecho':1,'Dorsales':1,'Espalda':1};
/* v = {músculo: 0..1}. En ancho se ven las dos caras; en el móvil, la de lo que más brilla */
const PIERNAS=/Cuádriceps|Femoral|Gemelos|Glúteos|Aductores|Abductores|Tibial/;   // en el móvil se enseña de la cintura abajo
function pintarEstatua(v={}){
  const caja=$('#mapaFiltroSvg'),alto=Object.keys(v).sort((a,b)=>v[b]-v[a])[0],cara=CARA_DE(alto)||caraMapa||'frente';
  if(!caja.querySelector('svg'))caja.innerHTML=estatua('frente',{t:'g'});   // hasta aquí se ve la misma imagen, puesta en el HTML
  if((innerWidth>800||cara==='espalda')&&!caja.querySelector('svg[data-cara="espalda"]'))caja.insertAdjacentHTML('beforeend',estatua('espalda',{t:'g'}));
  caja.querySelectorAll('.mu').forEach(g=>{if(v[g.dataset.musculo])encenderMapa(g)});
  caja.parentNode.classList.toggle('piernas',PIERNAS.test(alto||''));
  requestAnimationFrame(()=>{
    caja.querySelectorAll('.estatua').forEach(s=>s.classList.toggle('ve',s.dataset.cara===cara));
    caja.querySelectorAll('.mu').forEach(g=>{const x=v[g.dataset.musculo]||0;g.classList.toggle('on',x>=1);g.style.setProperty('--v',x.toFixed(2));g.setAttribute('aria-pressed',x>=1&&v!==LUZ_INI)})});
  caraMapa=cara;
}
const MAT_EJ=[['bw','Sin material','esterilla'],['MANCUERNAS','Mancuernas','mancuernas'],['BARRA','Barra','barra'],['MAQUINA','Máquina','maquina'],['POLEA','Polea','polea'],['BANDA','Gomas','goma'],['KETTLEBELL','Kettlebell','kettlebell'],['SUSPENSION','TRX','trx'],['FITBALL','Fitball','fitball'],['BALON','Balón','balon'],['SACO','Saco','saco'],['DISCO','Discos','fuerza']];
$('#ejMat').innerHTML=losas(MAT_EJ,'','Material','tira')+['‹','›'].map((f,i)=>`<button type="button" class="pasa" data-pasa="${i?1:-1}" aria-label="${i?'Más materiales':'Materiales anteriores'}">${f}</button>`).join('');
{const caja=$('#mapaFiltroSvg'),listo=()=>encenderMapa(caja);caja.addEventListener('pointerenter',listo);caja.addEventListener('focusin',listo)}
{const u=$('#ejMat .losas'),ve=()=>{$('#ejMat').classList.toggle('ini',u.scrollLeft<8);$('#ejMat').classList.toggle('fin',u.scrollLeft+u.clientWidth>u.scrollWidth-8)};u.addEventListener('scroll',ve,{passive:true});ve()}
$('#ejMat').onclick=e=>{const p=e.target.closest('[data-pasa]');if(p){$('#ejMat .losas').scrollBy({left:p.dataset.pasa*544,behavior:reducido?'auto':'smooth'});return}const v=e.target.closest('[data-fr]')?.dataset.fr;if(!v)return;const ya=(fEj.mat||fEj.eq)===v;fEj.mat=!ya&&v==='bw'?v:'';fEj.eq=!ya&&v!=='bw'?v:'';fEj.max=FILAS;pintarBiblioteca()};
$('#btnMasEj').onclick=()=>{fEj.max+=24;pintarBiblioteca()};
$('#rejillaEj').onclick=e=>{const q=e.target.closest('[data-quitar]');if(q){quitarFiltroEj(q.dataset.quitar);return}const h=e.target.closest('[data-rutina]');if(h){location.hash='rutinas='+encodeURIComponent(h.dataset.rutina);return}const b=e.target.closest('[data-id]');if(b)abrirFicha(b.dataset.id)};
/* ───────── buscar un ejercicio: se escribe, se elige (o Intro) y la página baja sola a su detalle ─────────
   La primera pantalla no cambia. Debajo quedan, en este orden: el ejercicio, cuánto levantas en él, con qué se puede cambiar y
   la lista de «Todos los ejercicios», que se filtra con lo que se escribe y vuelve a estar entera al elegir uno. */
let ejUno='',ejOps=[],ejAct=-1;
const quitaSugEj=()=>{const s=$('#ejSug'),i=$('#buscaEj');s.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant');ejAct=-1};
/* «pecho», «espalda en casa», «mancuernas», «me duele la rodilla»: no es un ejercicio, son muchos */
let matPal=null;
const sonMuchos=l=>{const b=l.leido;matPal=matPal||new Set(MAT_EJ.flatMap(([,n])=>norm(n).split(' ').map(raizBusca)));return !!b&&(!!b.duele||!!b.solo||b.pal.every(p=>p.g||matPal.has(p.r||raizBusca(p.w))))};
const marcaTxt=M=>M.n?(M.kg?`${fmtKg(M.kg)} kg × ${M.reps}`:M.e.u==='SEGUNDOS'?`${M.reps} s`:`${M.reps} reps`):'';
function sugiereEj(){
  const s=$('#ejSug'),q=fEj.q.trim();if(!q){quitaSugEj();return}
  const M=leerMarca(q);if(M){ejAct=-1;ejOps=[{marca:M}];s.innerHTML=`<button type="button" role="option" id="ejO0" tabindex="-1" data-i="0" class="todo"><b>${M.n?'Ver mi nivel':'¿Cuánto levantas?'}</b><small>${M.resto||M.n?`<span>${esc(M.e.n)}</span>`:''}${M.n?` · <span class="notranslate">${marcaTxt(M)}</span>`:''}</small></button>`;s.hidden=false;$('#buscaEj').setAttribute('aria-expanded','true');return}
  const l=ordenarEj(filtrarEj(fEj)),muchos=l.length>1&&sonMuchos(l);ejAct=-1;
  const todos={ver:true},uno=l.slice(0,muchos?5:6).map(e=>({e}));ejOps=!l.length?[]:muchos?[todos,...uno]:l.length>6?[...uno,todos]:uno;
  s.innerHTML=ejOps.map((o,i)=>`<button type="button" role="option" id="ejO${i}" tabindex="-1" data-i="${i}"${o.ver?' class="todo"':''}>${o.ver?`<b>Ver los ${l.length} ejercicios</b>`:`<b>${esc(o.e.n)}</b><small>${/hip.?thrust/i.test(q)&&!/hip thrust/i.test(o.e.n)?'<span class="notranslate">Hip thrust</span> · ':''}<span>${esc(o.e.m)}</span></small>`}</button>`).join('')||`<p>No encuentro «${esc(q)}». Prueba con un músculo o con otro nombre.</p>`;
  s.hidden=false;$('#buscaEj').setAttribute('aria-expanded','true')}
/* con teclado en pantalla se espera a que se cierre: si no, la página baja a donde ya no toca */
const bajaEj=s=>{const i=$('#buscaEj');quitaSugEj();i.blur();setTimeout(()=>bajarA(s),matchMedia('(pointer:coarse)').matches?160:40)};
const irListaEj=()=>bajaEj('#ejTodos');
function eligeEj(o){if(!o)return;if(o.ver){irListaEj();return}
  const i=$('#buscaEj'),M=o.marca,e=M?M.e:o.e;ejUno=M&&!M.resto?'':e.id;if(!M)i.value=enIdioma(e.n);ponIr();fEj.q='';fEj.max=FILAS;pintarBiblioteca();
  if(M||nivelable(e))dispatchEvent(new CustomEvent('nef-marca',{detail:M?{id:e.id,kg:M.kg,reps:M.reps}:{id:e.id}}));
  bajaEj(M?'#ejFuerzaSitio':'#ejDet')}
const ponIr=()=>{const i=$('#buscaEj');$('#ejX').hidden=!i.value;$('#ejIr').hidden=!i.value.trim()};
const nivelable=e=>!e.box&&!!umbrales12(e,E.perfil.sexo,E.perfil.peso);
/* ───────── el detalle: la estatua con sus músculos encendidos se queda a la izquierda mientras se lee cómo se hace ───────── */
const piezaMat=e=>e.box?({SACO_BOXEO:'saco',MANOPLAS:'boxeo',COMBA:'boxeo'}[e.eq]||'boxeo'):e.m==='Cardio'&&e.eq!=='MANCUERNAS'&&e.eq!=='KETTLEBELL'?(/bici|ciclo|spinning/.test(e.id)?'ciclismo':/nadar|aquagym/.test(e.id)?'natacion':'running'):(MAT_EJ.find(x=>x[0]===e.eq)||[])[2]||{MULTIPOWER:'maquina',TRINEO:'fuerza',OTRO:'fuerza'}[e.eq]||'esterilla';
const figEj=e=>e.box||!CARA_DE(e.m)?`<img class="relieve" src="assets/luz/g-${piezaMat(e)}.webp" srcset="assets/luz/g-${piezaMat(e)}-m.webp 560w,assets/luz/g-${piezaMat(e)}.webp 960w" sizes="(max-width:800px) 280px,480px" alt="" width="960" height="960">`:estatua(CARA_DE(e.m),{valores:luzDe(e),sel:e.m,t:'g',toca:false});
const htmlPasos=fi=>fi?`<div class="pasos">${[['Preparación',fi[0],'ol'],['Ejecución',fi[1],'ol'],['Errores frecuentes',fi[2],'ul']].map(([n,l,q])=>`<section><h3>${n}</h3><${q}>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</${q}></section>`).join('')}</div><p class="nota">Indicaciones generales: no sustituyen a que alguien te mire haciéndolo.</p>`:'';
let detDe='';
function pintarEjDet(){
  const c=$('#ejDet'),alt=$('#ejAlt'),F=$('#ejFuerzaSitio'),e=CATID[ejUno],k=e?[e.id,!!TECNICA,esFav(e.id)].join():'';
  /* «¿Cuánto levantas?» es de este ejercicio cuando hay uno elegido: va justo debajo; sin él, vuelve al final */
  const sin=e&&!nivelable(e);F.hidden=!!sin;if(e&&!sin){if(alt.previousElementSibling!==F)alt.before(F)}else if($('#ejTodos').nextElementSibling!==F)$('#ejTodos').after(F);
  const tit=e&&!sin&&!conPeso(e)?(e.u==='SEGUNDOS'?'¿Cuánto aguantas?':'¿Cuántas haces?'):'¿Cuánto levantas?';if(F.dataset.guia!==tit){F.dataset.guia=tit;$('#h-fuerza').textContent=tit}
  if(k===detDe)return;const otro=!e||e.id!==detDe.split(',')[0];detDe=k;c.hidden=alt.hidden=!e;if(!e){c.innerHTML=alt.innerHTML='';return}
  const b=e.box,fi=b?null:fichaTecnica(e),otros=b?[]:Object.entries(credito(e)).filter(([,w])=>w<1).map(([g])=>g),ojo=b?[]:Object.keys(QUE_DUELE).filter(m=>EVITAR[m].includes(e.id)).slice(0,2);
  const dato=(n,v)=>v?`<div><dt>${n}</dt><dd>${v}</dd></div>`:'';
  if(otro)c.innerHTML=`<div class="wrap det-par"><div class="det-fig${PIERNAS.test(e.m)?' piernas':''}" aria-hidden="true">${figEj(e)}</div><div class="det-txt"></div></div>`;
  $('.det-txt',c).innerHTML=`<h2 tabindex="-1">${esc(e.n)}</h2><p class="det-d">${esc(b?b.d:e.d)}</p>
    <dl class="det-datos">${b?dato('Rondas',b.a)+dato('Trabajo',tLargo(b.tr))+dato('Descanso',tLargo(b.de))+dato('Material',esc(b.mat)):dato('Trabaja',esc(e.m))+dato('Ayudan',otros.map(g=>`<span>${g}</span>`).join(''))+dato('Material',MATERIAL[e.eq]||'')}</dl>
    ${b?`<p class="f-empieza">“${esc(b.c)}”</p>`:`<p class="f-empieza">${paraEmpezar(e)}${ojo.map(m=>` <span>Si te molesta ${QUE_DUELE[m]}, elige otro.</span>`).join('')}</p>`}
    <div class="eu-acc"><button type="button" class="btn btn-pri" data-eu="anadir">Añadir a una rutina</button><button type="button" class="btn btn-sec" data-eu="fav" aria-pressed="${esFav(e.id)}">${esFav(e.id)?'★ En favoritos':'☆ Favorito'}</button>${b?'':`<a class="video-link" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' técnica')}" target="_blank" rel="noopener">Ver la técnica en vídeo</a>`}</div>${htmlPasos(fi)}`;
  c.dataset.guia=fi?'Cómo se hace':'El ejercicio';
  if(otro)pintarEjAlt(e);
  if(!TECNICA&&!e.propio&&!b)cargarTecnica().then(()=>{if(ejUno===e.id&&TECNICA)pintarEjDet()})}
/* con qué se puede cambiar: el mismo gesto con otro material, otro gesto para el mismo músculo, y las rutinas que lo llevan */
function pintarEjAlt(e){
  const s=$('#ejAlt'),fila=x=>`<button type="button" class="fila-r" data-ej="${x.id}"><img src="assets/luz/f/${piezaMat(x)}.webp" alt="" width="72" height="72" loading="lazy"><b>${esc(x.n)}</b><small>${esc(x.box?x.box.mat:MATERIAL[x.eq]||'')}</small></button>`;
  let g;if(e.box)g=[['Con el mismo material',TODOS_EJ.filter(x=>x.box&&x.eq===e.eq&&x.id!==e.id)]];
  else{const fam=CAT.filter(x=>e.f&&x.f===e.f&&x.id!==e.id).sort((a,b)=>(a.m!==e.m)-(b.m!==e.m)||DIFICIL.princ.has(a.id)-DIFICIL.princ.has(b.id)||(PRIMEROS.indexOf(a.id)<0)-(PRIMEROS.indexOf(b.id)<0)),eqs=new Set(),fs=new Set([e.f]),otroMat=[],otroMov=[];
    fam.forEach(x=>{if(x.eq!==e.eq&&!eqs.has(x.eq)){eqs.add(x.eq);otroMat.push(x)}});fam.forEach(x=>{if(otroMat.length<5&&x.eq!==e.eq&&!otroMat.includes(x))otroMat.push(x)});
    if(e.f!=='estiramiento')ordenarEj(CAT.filter(x=>x.m===e.m&&x.f&&x.f!=='estiramiento'),'').forEach(x=>{if(!fs.has(x.f)){fs.add(x.f);otroMov.push(x)}});
    g=[['Con otro material',otroMat],['Para el mismo músculo',otroMov]];if(!otroMat.length)g[0]=['Variantes',fam]}
  g=g.filter(([,l])=>l.length).map(([n,l])=>[n,l.slice(0,5)]);s.dataset.guia='Alternativas';
  s.innerHTML=`<h2>Alternativas</h2><div class="alt-par">${g.map(([n,l])=>`<section><h3>${n}</h3>${l.map(fila).join('')}</section>`).join('')}</div><div class="alt-rut" hidden><h3>Rutinas que lo llevan</h3><div class="planes"></div></div>`;
  if(!g.length)$('.alt-par',s).remove();
  /* mirar todas las plantillas cuesta un momento: se hace cuando el navegador está libre */
  (window.requestIdleCallback||setTimeout)(()=>{if(ejUno!==e.id)return;const l=[];for(const p of PLANES){if(vistaPlan(p).dias.some(d=>d.ejs.some(x=>x.id===e.id)))l.push(p);if(l.length===3)break}
    const r=$('.alt-rut',s);if(l.length&&r){$('.planes',r).innerHTML=l.map(p=>filaPlan(p,datosPlan(p),4)).join('');r.hidden=false}else if(!g.length)s.hidden=true})}
$('#ejAlt').onclick=ev=>{const a=ev.target.closest('[data-ej]');if(a){eligeEj({e:CATID[a.dataset.ej]});return}
  const b=ev.target.closest('[data-a]'),p=b&&PLANES.find(x=>x.id===b.closest('[data-p]').dataset.p);if(p){if(b.dataset.a==='ver')verPlan(p);else{location.hash='rutinas';setTimeout(()=>cargarPlan(p),0)}}};
$('#ejDet').onclick=ev=>{const a=ev.target.closest('[data-eu]');if(!a)return;if(a.dataset.eu==='anadir')anadirARutina(CATID[ejUno]);else{alternarFav(ejUno);$('#ejDet [data-eu="fav"]')?.focus({preventScroll:true})}};
{const i=$('#buscaEj'),s=$('#ejSug');let t;
  const lee=()=>{clearTimeout(t);buscarEj(i.value,false);sugiereEj()};
  i.addEventListener('input',()=>{ponIr();clearTimeout(t);t=setTimeout(lee,60)});
  i.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(!s.hidden)quitaSugEj();else if(i.value){e.preventDefault();ejUno='';buscarEj('')}return}
    if(e.key==='Enter'){e.preventDefault();if(ejAct>=0&&!s.hidden){eligeEj(ejOps[ejAct]);return}
      if(!i.value.trim())return;if(ejUno&&norm(i.value)===norm(enIdioma(CATID[ejUno].n))){bajaEj('#ejDet');return}lee();eligeEj(ejOps[0]);return}
    if(s.hidden||!ejOps.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();ejAct=(ejAct+(e.key==='ArrowDown'?1:-1)+ejOps.length+(ejAct<0&&e.key==='ArrowUp'?1:0))%ejOps.length;
      s.querySelectorAll('[role=option]').forEach((x,k)=>{x.classList.toggle('activa',k===ejAct);x.setAttribute('aria-selected',k===ejAct)});i.setAttribute('aria-activedescendant','ejO'+ejAct)}});
  i.addEventListener('focus',()=>{if(ejUno)i.select();else if(i.value)sugiereEj()});
  s.addEventListener('mousedown',e=>e.preventDefault());
  s.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)eligeEj(ejOps[+b.dataset.i])});
  document.addEventListener('click',e=>{if(!e.target.closest('#salaEj .pide'))quitaSugEj()});
  $('#ejIr').onclick=()=>{if(ejUno&&norm(i.value)===norm(enIdioma(CATID[ejUno].n))){bajaEj('#ejDet');return}lee();if(ejOps.length)eligeEj(ejOps[Math.max(ejAct,0)]);else i.focus()};
  /* mientras el campo enseña sus ejemplos, la estatua contesta a cada uno */
  addEventListener('nef-ejemplo',e=>{if(vistaActual!=='ejercicios'||i.value)return;const q=e.detail;pintarEstatua(q?luzDeBusca(ordenarEj(filtrarEj({q}),q)):LUZ_INI)});
  $('#ejX').onclick=()=>{ejUno='';buscarEj('');quitaSugEj();i.focus()}}
/* escribe en el campo (salvo que ya lo esté haciendo la persona) y enseña el resultado */
function buscarEj(q,escribe=true){
  fEj.q=q;fEj.max=FILAS;const i=$('#buscaEj');if(escribe)i.value=q;ejUno='';ponIr();pintarBiblioteca()}
/* otras pantallas (el asistente, el editor de rutinas) piden un músculo por su nombre */
function filtrarMusculo(m){fEj.eq=fEj.mat='';buscarEj(m?enIdioma(m):'');if(vistaActual!=='ejercicios')location.hash='ejercicios'}
enlazarMapa($('#mapaFiltroSvg'),m=>{const ya=leerBusqueda(fEj.q).solo===m;buscarEj(ya?'':enIdioma(m));if(ya)quitaSugEj();else sugiereEj()});

/* ───────── entender lo que se busca ─────────
   Cada palabra tiene que encajar en el nombre, el músculo, el movimiento o el material (en español o en el idioma de la web).
   Las partes del cuerpo se dicen como las dice cualquiera («brazos», «culo», «barriga») y «casa» o «sin material» filtran el material. */
const BUSCA_VACIAS=new Set('de del con en y e la el los las lo un una unos unas dos tres para a al mi mis por que quiero ejercicio ejercicios entrenar entreno trabajar mejor mejores hacer como se hace hacen que es sirve musculo musculos trabaja trabajan debo puedo how what does work the for with and to at my i want exercise exercises train workout best da do das dos com no na para uma um exercicio exercicios treinar les des du de avec pour un une exercice exercices il lo gli con per allenare esercizio esercizi der die das mit und fur im zu ubung ubungen trainieren'.split(' '));
const G_ESPALDA=['Espalda','Dorsales','Trapecio','Lumbar'],G_PIERNA=['Cuádriceps','Femoral','Glúteos','Gemelos','Abductores','Aductores'],G_BRAZO=['Bíceps','Tríceps','Antebrazos'],G_CORE=['Abdominales','Lumbar'];
const BUSCA_GRUPOS={};
[[G_ESPALDA,'espalda back costas dos schiena rucken'],[G_PIERNA,'pierna piernas leg legs perna pernas jambe jambes gamba gambe bein beine'],[G_BRAZO,'brazo brazos arm arms braco bracos bras braccio braccia arme'],
 [['Abdominales'],'abdomen abdominal abdominales abs barriga tripa vientre tableta sixpack cintura belly stomach barriga ventre pancia bauch addominali abdos'],[G_CORE,'core'],[['Hombros'],'hombro hombros deltoides shoulder shoulders ombro ombros epaule epaules spalla spalle schulter schultern'],
 [['Glúteos'],'gluteo gluteos culo trasero nalgas glute glutes butt booty fessiers gesass po'],[['Pecho'],'pecho pectoral pectorales pecs chest peito poitrine pectoraux petto brust'],[['Cuádriceps','Femoral'],'muslo muslos thigh thighs coxa cuisse cuisses coscia oberschenkel'],[['Lumbar'],'lumbar lumbares rinones'],
 [['Gemelos'],'gemelo gemelos pantorrilla pantorrillas calf calves panturrilha mollets polpacci waden'],[['Femoral'],'femoral femorales isquios isquiotibiales hamstring hamstrings isquiotibiais ischios'],[['Cuádriceps'],'cuadriceps quads quad'],
 [['Cardio'],'cardio adelgazar quemar correr grasa'],[['Cuello'],'cuello neck'],[['Antebrazos'],'antebrazo antebrazos agarre forearm forearms grip'],[['Bíceps'],'biceps bicep bizeps'],[['Tríceps'],'triceps tricep trizeps'],[['Trapecio'],'trapecio trapecios traps']]
  .forEach(([m,l])=>l.split(' ').forEach(p=>BUSCA_GRUPOS[p]=m));
const BUSCA_CASA=new Set('casa hogar domicilio home house maison hause zuhause'.split(' ')),BUSCA_NADA=/\b(sin (material|nada|maquinas|pesas|equipo|equipamiento)|solo (mi|el) cuerpo|peso corporal|calistenia|no equipment|bodyweight|calisthenics|sem equipamento|sans materiel|senza attrezzi|ohne gerate)\b/;
/* «suave», «fácil», «para empezar»: fuera lo que un principiante aún no puede hacer y los saltos; delante, lo que cuida las articulaciones */
const BUSCA_SUAVE=/\b(suaves?|facil(es)?|sencill[oa]s?|liger[oa]s?|principiantes?|empezar|novat[oa]s?|basic[oa]s?|(personas )?mayores|bajo impacto|poco impacto|easy|gentle|light|beginners?|low impact|facile|facili|douce?|doux|debutants?|iniciantes?|leves?|leichte?|einfache?|anfanger)\b/g;
const DUROS=new Set([...DIFICIL.princ,...DIFICIL.inter,...EVITAR.rodilla,...EVITAR.lumbar,'saltos_tijera','box_jumps','jump_squat','w_sprints']),
  BLANDOS='w_sentarse_silla puente_gluteo bird_dog w_marcha_sitio w_flexiones_pared w_elevacion_pierna_lateral w_mov_gato_vaca sentadilla_peso_corporal flexiones_inclinadas dead_bug w_subida_silla superman plancha w_caminar_rapido w_mov_angel_pared w_puente_marcha'.split(' '),
  blando=e=>{const i=BLANDOS.indexOf(e.id);return i<0?99:i};
/* cómo se llaman en inglés los de siempre: en el gimnasio se dicen así aunque la web esté en español */
const EN_INGLES=[[/\bbench ?press\b/,'press banca'],[/\bdead ?lifts?\b/,'peso muerto'],[/\bsquats?\b/,'sentadilla'],[/\bpull ?ups?\b/,'dominadas'],[/\bchin ?ups?\b/,'dominadas supinas'],[/\bpush ?ups?\b/,'flexiones'],[/\blunges?\b/,'zancadas'],[/\bplanks?\b/,'plancha'],[/\bdips?\b/,'fondos'],[/\brows?\b/,'remo'],[/\blat pull ?downs?\b/,'jalon'],[/\b(ohp|overhead press|shoulder press)\b/,'press militar'],[/\bleg press\b/,'prensa'],[/\b(boxeo|boxing|boxe|boxen)\b/,'boxeo'],
  [/\b(estir(ar|arme|amiento|o)|stretch(es|ing)?|flexibilidad|flexibility|alongamentos?|etirements?|allungament[oi]|dehn(en|ung|ubungen))\b/,'estiramientos'],[/\b(calentar|calentamiento|warm ?up|mobility|mobilidade|mobilite|mobilita|mobilitat|aquecimento|echauffement|riscaldamento|aufwarmen)\b/,'movilidad'],
  [/\b(bandas?( elasticas?)?|elasticos?|resistance bands?|elastiques?|elastici)\b/,'goma'],[/\b(pelota|swiss ball|gymnastikball)\b/,'fitball'],[/\banillas?\b/,'trx']];
const raizBusca=w=>w.length>4?w.replace(/(es|s)$/,''):w;
function leerBusqueda(texto){
  let t=norm(texto).trim();const nada=BUSCA_NADA.test(t),suave=BUSCA_SUAVE.test(t);t=t.replace(BUSCA_NADA,' ').replace(BUSCA_SUAVE,' ');
  if(!CAT.some(e=>nombresEj(e).includes(t)))EN_INGLES.forEach(([re,x])=>t=t.replace(re,x));
  const pal=t.split(/[^a-z0-9]+/).filter(w=>w&&!BUSCA_VACIAS.has(w)),casa=pal.some(w=>BUSCA_CASA.has(w)),resto=pal.filter(w=>!BUSCA_CASA.has(w));
  /* el nombre exacto de un músculo es ese músculo y nada más; «espalda» o «piernas», todo su grupo */
  const exacto=!BUSCA_GRUPOS[t]&&MUSC_ORDEN.find(m=>norm(m)===t||norm(enIdioma(m))===t);
  return{casa,nada,suave,solo:exacto||(MUSC_ORDEN.find(m=>norm(m)===t||norm(enIdioma(m))===t)||''),pal:exacto?[{w:t,g:[exacto]}]:resto.map(w=>({w,r:raizBusca(w),g:BUSCA_GRUPOS[w]||null}))};
}
let EJ_TXT=new Map(),ejIdioma='';
const nombresEj=e=>{const id=enIdioma('Pecho');if(id!==ejIdioma){ejIdioma=id;EJ_TXT=new Map()}let v=EJ_TXT.get(e.id);
  if(!v){const x=[e.n,e.m,FAMILIA_TXT[e.f]||'',MATERIAL[e.eq]||''];v=norm([...x,...x.map(s=>s&&enIdioma(s)),e.box?'boxeo '+e.box.tl:'',(ALIAS_EJ[e.id]||'')].join(' '));EJ_TXT.set(e.id,v)}return v};
const AL_AIRE=new Set(['w_correr','w_sprints','w_nadar','w_caminar_rapido','w_subir_escaleras','w_marcha_nordica','w_correr_cuestas','w_senderismo','w_bici_calle','w_patinar','w_aquagym','w_fartlek']);
const enCasa=e=>e.box?['OTRO','COMBA'].includes(e.eq):['MANCUERNAS','PESO_CORPORAL','KETTLEBELL','BANDA','SUSPENSION','FITBALL','DISCO','DESLIZ','STEP','RODILLO'].includes(e.eq)&&!BANCO_GYM.has(e.id)&&!AL_AIRE.has(e.id);
const soloCuerpo=e=>e.box?e.eq==='OTRO':enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id);
/* las palabras cortas, desde el principio: «pino» no es «supino» */
const tieneEj=(h,w)=>w.length>4?h.includes(w):(' '+h).includes(' '+w);
/* «press banca 100 x 5», «100 kg a 5 en sentadilla», «dominadas 12»: una marca y el ejercicio al que pertenece */
const MARCA_SOBRA=/\b(cuanto (?:peso )?(?:levanto|(?:debo|deberia|tengo que|puedo) (?:levantar|coger|poner))|1 ?rm|rm|maximo?|max|marca|nivel|mi|en|de|con|hago|levanto|kilos?|kg|reps?|repeticiones|repeticion)\b/g;
function leerMarca(texto){
  const q=norm(texto).replace(/,(?=\d)/g,'.').replace(/×/g,'x').trim(),rm1=/\b(1 ?rm|repeticion maxima|cuanto (peso )?(levanto|(debo|deberia|tengo que|puedo) (levantar|coger|poner)))\b/.test(q),R=' *(?:reps?\\b|repetici\\w*|veces|times|seguidas)?',N='(\\d+(?:\\.\\d+)?) *';
  let kg,reps,m=q.match(new RegExp(N+'(?:kg|kilos?)? *(?:x|por|a|de|for|by) *(\\d{1,2})\\b'+R));
  if(m&&+m[1]>=20){kg=+m[1];reps=+m[2]}
  else if(m=q.match(new RegExp(N+'(?:kg|kilos?)\\b(?: *(\\d{1,2})\\b'+R+')?'))){kg=+m[1];reps=+(m[2]||1)}
  else if(!rm1&&(m=q.match(new RegExp('^(\\d{1,3})'+R+' +(?=[a-z]{4})'))||q.match(new RegExp('(?<=[a-z]{4}.*) (\\d{1,3})'+R+'$'))))reps=+m[1];
  if(!m&&!rm1)return null;
  const resto=(m?q.slice(0,m.index)+' '+q.slice(m.index+m[0].length):q).replace(MARCA_SOBRA,' ').replace(/ +/g,' ').trim();
  const l=resto?ordenarEj(filtrarEj({q:resto}),resto):[],ok=e=>umbrales12(e,'m',75)&&(m&&kg==null?!conPeso(e):conPeso(e)),
    e=!resto?CATID.press_banca_barra:l.leido?.sobra?null:l.slice(0,m&&kg==null?1:8).find(ok);
  return e?{e,kg,reps,resto,n:!!m}:null;
}
/* «rodilla», «me duele la rodilla», «silla, estoy operado de la rodilla»: no se buscan «Rodillas arriba», se quitan los que la castigan */
const QUE_DUELE={hombro:'el hombro',rodilla:'la rodilla',lumbar:'la zona lumbar',codo:'el codo',muneca:'la muñeca'};
function dolorEj(q){
  const t=norm(q).replace(/(knie|schulter|rucken|ellbogen|handgelenk)s?(schmerz)/g,'$1 $2').trim(),solo=/^(la )?rodillas?( (derecha|izquierda|mala))?$|^(bad )?knees?$|^joelhos?$|^genoux?$|^ginocchi[oa]?$|^knie$/.test(t),m=solo?['rodilla']:PIDE.dolor.test(t)?PIDE.zona.filter(([k,re])=>QUE_DUELE[k]&&re.test(t)).map(x=>x[0]):[];
  if(!m.length)return null;
  let r=t.replace(new RegExp(PIDE.dolor.source,'g'),' ');PIDE.zona.forEach(([k,re])=>{if(m.includes(k))r=r.replace(new RegExp(re.source,'g'),' ')});
  return{m,resto:r.replace(/\b(me|mi|la|el|las|los|un|una|de|del|con|sin|para|por|que|y|a|en(?! casa)|tengo|estoy|soy|ejercicios?|derecha|izquierda|my|the|for|with|exercises?|have|ho|il|lo|al|j|ai|au|le|pour|avec|meu|minha|no|na|mein|mir|tut|weh|das|die|der|fur|bei|mit)\b/g,' ').replace(/ +/g,' ').trim()}}
function filtrarEj(f){
  const du=dolorEj(f.q);if(du){const b=filtrarEj({...f,q:du.resto}),l=b.filter(e=>!e.box&&e.f!=='estiramiento'&&!du.m.some(m=>EVITAR[m].includes(e.id)));l.leido={...b.leido,duele:du.m};return l}
  const b=leerBusqueda(f.q);if(/^(favoritos|favourites|favorites|preferiti|favoris|favoriten)$/.test(norm(f.q).trim()))return TODOS_EJ.filter(e=>esFav(e.id));
  let l=TODOS_EJ.filter(e=>!f.eq||e.eq===f.eq);
  if(b.pal.length){
    const da=pal=>l.filter(e=>{const h=nombresEj(e);return pal.every(p=>p.g&&p.g.includes(e.m)||(!p.g||p.g.length===1)&&tieneEj(h,p.r||p.w))});
    let r=da(b.pal);
    /* sin resultados: se corrige cada palabra que no exista por la más parecida («sentadila» → «sentadilla») */
    if(!r.length&&window.NefralisSitio){const voc=vocabularioEj(),pal=b.pal.map(p=>{if(p.g||[...voc].some(v=>v.includes(p.r)))return p;const w=NefralisSitio.parecida(p.w,voc);return w===p.w?p:{w,r:raizBusca(w),g:BUSCA_GRUPOS[w]||null}});r=da(pal);if(r.length)b.pal=pal;
      /* una palabra que no es de aquí no estropea el resto: se dice y se enseña lo demás */
      else{const si=pal.filter(p=>p.g||[...voc].some(v=>v.includes(p.r))),no=pal.filter(p=>!si.includes(p));if(no.length&&(si.length||b.casa||b.nada||b.suave)){r=si.length?da(si):l;if(r.length){b.pal=si;b.sobra=no.map(p=>p.w).join(' ')}}}}
    l=r}
  if(b.nada||f.mat==='bw')l=l.filter(soloCuerpo);if(b.casa||f.mat)l=l.filter(enCasa);
  if(b.suave)l=l.filter(e=>!DUROS.has(e.id)&&e.eq!=='BARRA'&&!e.box);
  l.leido=b;return l;
}
let VOC_EJ=null;const vocabularioEj=()=>VOC_EJ||(VOC_EJ=new Set([...TODOS_EJ.flatMap(e=>nombresEj(e).split(/[^a-z0-9]+/)),...Object.keys(BUSCA_GRUPOS)].filter(w=>w.length>3)));
/* los que casi todo el mundo busca, delante */
const PRIMEROS=['press_banca_barra','sentadilla_barra','peso_muerto_barra','dominadas','press_militar_barra','remo_barra','hip_thrust','curl_barra','flexiones','jalon_pecho_polea','press_inclinado_mancuernas','elevaciones_laterales','prensa_piernas','peso_muerto_rumano','plancha','fondos_paralelas','curl_mancuernas','crunch_abdominal','puente_gluteo','zancadas_mancuernas','remo_mancuerna_unilateral','press_hombro_mancuernas','gemelos_de_pie','extension_triceps_polea','sentadilla_goblet','kettlebell_swing','cinta_correr','bicicleta_estatica','w_correr','saltos_tijera','burpees','mountain_climbers','w_est_isquios','w_est_flexor','w_est_pecho','w_mov_gato_vaca','w_est_cuadriceps','w_est_dorsal','w_sentadilla_banda','w_press_pecho_banda','w_remo_sentado_banda','w_press_militar_banda','w_remo_trx','w_flexiones_trx','w_sentadilla_trx','cuello_flexion_disco','sentadilla_bulgara','sentadilla_frontal','sentadilla_peso_corporal','encogimientos_mancuernas','encogimientos_barra'];
/* en casa o sin material, lo básico delante: ni planche de gimnasta ni sentadilla sissy */
const PRIMEROS_CASA=['flexiones','sentadilla_peso_corporal','puente_gluteo','zancadas_peso_corporal','w_remo_mesa','pike_push_ups','plancha','superman','crunch_abdominal','w_fondos_silla','gemelos_bw','w_puente_talones_lejos','w_subida_silla','bird_dog','w_flexiones_rodillas','remo_toalla_puerta','w_zancada_atras','puente_gluteo_una_pierna','w_curl_femoral_toalla','w_curl_toalla_pierna','w_angel_suelo','ytw_suelo','w_nadador','plancha_lateral','w_flexiones_triceps_rodillas'];
/* al pedir una zona, primero lo que la entrena; estirar, el yoga y el cardio, detrás */
const flojo=e=>+(['estiramiento','conditioning'].includes(e.f)||/^w_(yoga_|andar_|saltos?_)/.test(e.id));
function ordenarEj(l,texto=fEj.q){
  const q=norm(texto).trim(),b=l.leido,pal=(b?b.pal:[]).filter(p=>!p.g),zon=(b?b.pal:[]).filter(p=>p.g),otro=enIdioma('Pecho')!=='Pecho',pts=e=>{const n=/hip thrust/.test(q)?norm(e.n).replace('empuje de cadera','hip thrust'):norm(e.n),m=otro?norm(enIdioma(e.n)):n;if(q&&(n===q||m===q))return -1;if(zon.some(p=>!p.g.includes(e.m)))return 4;if(!pal.length)return 0;return m.startsWith(q)?1:otro&&pal.every(p=>tieneEj(m,p.r||p.w))?1.5:n.startsWith(q)?1.7:pal.every(p=>tieneEj(n,p.r||p.w))?2:3},casero=b&&(b.casa||b.nada)||fEj.mat==='bw',p1=e=>{const c=casero?PRIMEROS_CASA.indexOf(e.id):-1,i=PRIMEROS.indexOf(e.id);return c>=0?c-50:i<0?99:i};
  const bien=e=>b&&b.duele&&b.duele.some(m=>CUIDA[m]?.has(e.id))?0:1;
  return l.sort((a,z)=>(b&&b.duele?bien(a)-bien(z)||blando(a)-blando(z):0)||pts(a)-pts(z)||(b&&b.casa&&zon.length?flojo(a)-flojo(z):0)||(b&&b.casa?!soloCuerpo(a)-!soloCuerpo(z):0)||(b&&b.suave?blando(a)-blando(z):0)||(zon.length&&!pal.length?flojo(a)-flojo(z):(a.f==='estiramiento')-(z.f==='estiramiento'))||p1(a)-p1(z)||(!!a.box-!!z.box)||((!z.b)-(!a.b))||(conFicha.has(z.id)-conFicha.has(a.id))||a.n.length-z.n.length||a.n.localeCompare(z.n,'es'))}
/* si no sale nada, se dice qué lo limita y se deja quitar */
function filtrosActivosEj(){
  const a=[];
  if(fEj.eq)a.push({k:'eq',t:`el material «${MATERIAL[fEj.eq]}»`});
  if(fEj.mat)a.push({k:'mat',t:'«Sin material»'});
  return a.map(x=>({...x,n:filtrarEj({...fEj,[x.k]:''}).length}));
}
function htmlSinResultadosEj(){
  const a=filtrosActivosEj().filter(x=>x.n>0);
  return`<div class="ej-vacio"><p><b>No encuentro «${esc(fEj.q.trim())}».</b> Prueba con el nombre del ejercicio o con la parte del cuerpo: «pecho», «sentadilla», «espalda en casa».</p>
    ${a.length?`<div class="ej-vacio-btns">${a.map(x=>`<button type="button" class="ej-quitar" data-quitar="${x.k}">Quitar ${x.t}<small>${x.n} ${x.n===1?'ejercicio':'ejercicios'}</small></button>`).join('')}</div>`:''}</div>`;
}
function quitarFiltroEj(k){fEj[k]='';fEj.max=FILAS;pintarBiblioteca()}
const ZONAS_EJ=['En casa','Pecho','Espalda','Hombros','Brazos','Abdomen','Glúteos','Piernas','Cardio','Boxeo'];
function pintarBiblioteca(){
  marcaLosas($('#ejMat .losas'),fEj.mat||fEj.eq);
  const M=leerMarca(fEj.q);
  const l=M?ordenarEj(filtrarEj({...fEj,q:M.resto}),M.resto):ordenarEj(filtrarEj(fEj)),q=norm(fEj.q).trim(),favs=(E.fav||[]).length;
  $('#ejZonas').innerHTML=[...ZONAS_EJ,...(favs?['Favoritos']:[])].map(z=>`<button type="button" data-z="${z}" aria-pressed="${q===norm(z)||q===norm(enIdioma(z))}">${z}</button>`).join('');
  $('#resN').textContent=`${l.length} ${l.length===1?'ejercicio':'ejercicios'}`+(l.length&&l.leido?.sobra?` (no entiendo «${l.leido.sobra}»)`:'');
  const tarj=e=>`<button type="button" class="ej-card" data-id="${e.id}"><img src="${e.box?'assets/luz/f/boxeo.webp':e.m==='Cardio'?'assets/luz/f/running.webp':icono(e.m)}" alt="" width="56" height="56" loading="lazy"><b>${esc(e.n)}${esFav(e.id)?'<span class="fav" aria-label="favorito">★</span>':''}</b><small>${esc(e.m)} · ${MATERIAL[e.eq]||(e.box?esc(e.box.mat):'')}</small></button>`,caja=$('#rejillaEj');
  const du=l.leido?.duele,pideR=du?`me duele ${du.map(m=>QUE_DUELE[m]).join(' y ')}${l.leido.casa?', en casa':''}`:l.leido?.casa&&!l.leido.pal.length?'en casa':'';
  /* «pilates», «yoga», «fitball»: además de los ejercicios, la rutina que ya está hecha */
  const tq=norm(fEj.q||''),tm=!pideR&&tq&&PIDE_TEMA.find(([,re,solo])=>!solo&&re.test(tq)),pt=tm&&PLANES.find(p=>p.id==='w_'+tm[0].split(' ')[0]);
  const hecha=pt?`<button type="button" class="ej-card ej-hecha" data-rutina="${esc(fEj.q)}"><b>${esc(pt.n)}</b><small>Rutina hecha, día a día</small></button>`:pideR?`<button type="button" class="ej-card ej-hecha" data-rutina="${esc(pideR)}"><b>${du?(du.length===1?`Hazme una rutina que cuide ${QUE_DUELE[du[0]]}`:'Hazme una rutina que lo cuide'):'Hazme una rutina para casa'}</b><small>${du?du.map(m=>SIN_ESO[m]).join(' '):''}</small></button>`:'';
  caja.innerHTML=(hecha&&l.length?hecha:'')+l.slice(0,fEj.max).map(tarj).join('')||htmlSinResultadosEj();
  $('#btnMasEj').hidden=l.length<=fEj.max;
  pintarEjDet();luzEj=q&&!M?luzDeBusca(l):ejUno?luzDe(CATID[ejUno]):M?luzDe(M.e):LUZ_INI;pintarEstatua(luzEj);
}
$('#ejZonas').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z,ya=b.getAttribute('aria-pressed')==='true';buscarEj(ya?'':enIdioma(z));$(`#ejZonas [data-z="${z}"]`)?.focus({preventScroll:true})};

/* ───────── la luz de la estatua: lo que se está buscando o el ejercicio elegido ───────── */
/* el músculo del ejercicio, encendido; los que ayudan, a media luz */
const luzDe=e=>Object.assign(Object.fromEntries(e.box?[]:Object.entries(credito(e)).flatMap(([g,w])=>(ZONAS_DE_GRUPO[g]||[]).filter(z=>w<1&&!ZONAS_DE_GRUPO[g].includes(e.m)).map(z=>[z,.45]))),{[e.m]:1});
function luzDeBusca(l){const b=l.leido,g=b&&[...new Set(b.pal.flatMap(p=>p.g||[]))];if(g&&g.length)return Object.fromEntries(g.map(m=>[m,1]));return l[0]?luzDe(l[0]):{}}
alEntrar.ejercicios=pintarBiblioteca;

/* nivel en 10 escalones con el peso corporal del perfil */
function nivelDe(e,valor){
  const u=umbrales12(e,E.perfil.sexo,E.perfil.peso);if(!u)return -1;
  let n=0;u.forEach((t,i)=>{if(valor>=t)n=i});return n;
}
function abrirFicha(id){
  const e=CATID[id];if(!e)return;
  if(e.box)return fichaBoxeo(e);
  const fi=fichaTecnica(e),u=umbrales12(e,E.perfil.sexo,E.perfil.peso),peso=E.perfil.peso||75;
  // v6.5 · Dosier §04: alternativas explicadas. Mismo gesto con otro material, variantes con el mismo, y el mismo
  //   músculo con otro movimiento (eso cambia el patrón y se dice). Igual que las páginas de /ejercicios/.
  const fam=CAT.filter(x=>e.f&&x.f===e.f&&x.id!==e.id).sort((a,b)=>(a.m!==e.m)-(b.m!==e.m)||DIFICIL.princ.has(a.id)-DIFICIL.princ.has(b.id)),otroMat=fam.filter(x=>x.eq!==e.eq).slice(0,8),mismoMat=fam.filter(x=>x.eq===e.eq).slice(0,8);
  const famsVistas=new Set(),otroMov=[];CAT.forEach(x=>{if(e.f!=='estiramiento'&&x.f!=='estiramiento'&&x.m===e.m&&x.f&&x.f!==e.f&&!famsVistas.has(x.f)&&otroMov.length<8){famsVistas.add(x.f);otroMov.push(x)}});
  const sinMat=e.eq==='PESO_CORPORAL'||e.eq==='OTRO',matTxt=(MATERIAL[e.eq]||'').toLowerCase();
  const chipsAlt=l=>`<div class="alt-filas">${l.map(x=>`<span class="chip-par"><button type="button" class="chip" data-sim="${x.id}">${esc(x.n)}<small class="alt-mat">${esc(MATERIAL[x.eq]||'')}</small></button></span>`).join('')}</div>`;
  const OO=otroMat.length?`<h4>${sinMat?'El mismo movimiento con material':'El mismo movimiento con otro material'}</h4><p class="tenue">${sinMat?'El gesto es el mismo; con carga, el peso depende de lo que uses.':`Por si no tienes ${esc(matTxt)} o no está libre. El gesto es el mismo; el peso cambia según el material.`}</p>${chipsAlt(otroMat)}`:'',
    MM=mismoMat.length?`<h4>${e.eq==='OTRO'?'Variantes':'Variantes con '+esc(matTxt)}</h4>${chipsAlt(mismoMat)}`:'';
  const cred=credito(e);
  const unidad=conPeso(e)?'kg':e.u==='SEGUNDOS'?'s':'reps';
  const valNivel=t=>fmt(t,conPeso(e)?1:0);
  const mejor=mejor1RM(e.id);
  const c=abrirDialogo({titulo:esc(e.n),ancho:'720px',cuerpo:`
    <div class="ficha-cab"><div class="ficha-top"><div><span class="etq">${esc(e.m)} · ${MATERIAL[e.eq]||''}</span><p>${esc(e.d)}</p><a class="video-link" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' técnica')}" target="_blank" rel="noopener">Ver la técnica en vídeo</a>${u?'<button type="button" class="video-link" id="fNivel">Calcular mi nivel</button>':''}</div></div>
    <div class="ficha-mapa">${mapaSVG({valores:Object.fromEntries(Object.entries(cred).flatMap(([g,w])=>(ZONAS_DE_GRUPO[g]||[]).filter(z=>z===e.m||w<1||ZONAS_DE_GRUPO[g].length===1||!ZONAS_DE_GRUPO[g].includes(e.m)).map(z=>[z,w>=1?1:.45]))),sel:ICONO[e.m]?e.m:''})}</div></div>
    <div class="fila-btns ficha-pills"><span class="pill">${FAMILIA_TXT[e.f]||'Otro'}</span><span class="pill">${TIPO_TXT[e.t]||''}</span>${Object.entries(cred).map(([g,w])=>`<span class="pill ${w>=1?'acc':''}">${w>=1?g:'También '+g.toLowerCase()}</span>`).join('')}</div>
    <div id="fTec">${htmlTecnica(fi)}</div>
    <p class="f-empieza">${paraEmpezar(e)}${Object.keys(QUE_DUELE).filter(m=>EVITAR[m].includes(e.id)).slice(0,2).map(m=>` <span>Si te molesta ${QUE_DUELE[m]}, elige otro.</span>`).join('')}</p>
    ${historialEjercicio(e.id)}
    ${u?`<div id="fFuerza"><span class="etq-app">¿Cuánto levantas?</span><div class="hoja" data-w="fuerza" data-id="${e.id}"></div>${conPeso(e)?'<button class="btn btn-sec btn-peq" type="button" id="fObj">Fijar objetivo</button>':''}</div>`.replace('¿Cuánto levantas?',conPeso(e)?'¿Cuánto levantas?':e.u==='SEGUNDOS'?'¿Cuánto aguantas?':'¿Cuántas haces?'):''}
    ${otroMat.length||mismoMat.length||otroMov.length?`<div class="alt"><span class="etq-app">Alternativas</span>
      ${(sinMat?[MM,OO]:[OO,MM]).join('')}
      ${otroMov.length?`<h4>Para ${esc(e.m.toLowerCase())}, con otro movimiento</h4><p class="tenue">Cambian el patrón: trabajan el mismo músculo con otro gesto, así que su peso no se compara con este.</p>${chipsAlt(otroMov)}`:''}</div>`:''}
    <div><button class="btn btn-sec btn-peq" type="button" id="fCmp">Comparar con otro ejercicio</button></div>`,
    pie:`<button class="btn btn-sec btn-peq fav-btn" type="button" id="fFav" aria-pressed="${esFav(e.id)}">${esFav(e.id)?'★ En favoritos':'☆ Favorito'}</button><button class="btn btn-pri btn-peq" type="button" id="fAdd">${svg('mas',2)}Añadir a una rutina</button>`});
  if(!TECNICA&&!e.propio)cargarTecnica().then(()=>{const d=$('#fTec',c);if(d)d.innerHTML=htmlTecnica(fichaTecnica(e))});
  $('#fCmp',c).onclick=()=>compararEjercicios(e.id,null);
  const fo=$('#fObj',c);if(fo)fo.onclick=()=>fijarObjetivo(e.id);
  $('#fFav',c).onclick=ev=>{alternarFav(e.id);ev.currentTarget.setAttribute('aria-pressed',esFav(e.id));ev.currentTarget.textContent=esFav(e.id)?'★ En favoritos':'☆ Favorito'};
  if(u){window.NefralisSitio?.montar(c);$('#fNivel',c).onclick=()=>$('#fFuerza',c).scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})}
  c.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>abrirFicha(b.dataset.sim));
  $('#fAdd',c).onclick=()=>anadirARutina(e);
}
/* cuánto hacer la primera vez: lo mismo que pone el generador a quien empieza */
function paraEmpezar(e){
  if(e.f==='estiramiento')return e.t==='ISOMETRICO'?'Para empezar: dos veces 30 segundos, sin rebotes.':'Para empezar: una o dos series de 8 a 10 repeticiones, despacio.';
  if(e.m==='Cardio')return e.t!=='ISOMETRICO'?'Para empezar: 3 series de 8 a 10 repeticiones.':e.id==='w_sprints'?'Para empezar: 4 carreras de 10 segundos, con dos minutos de descanso.':AL_AIRE.has(e.id)||['MAQUINA'].includes(e.eq)?'Para empezar: de 10 a 20 minutos, a un ritmo en el que puedas hablar.':'Para empezar: 5 rondas de 30 segundos, con 30 de descanso.';
  if(e.t==='ISOMETRICO')return'Para empezar: 2 o 3 series de 20 a 30 segundos.';
  return'Para empezar: 2 o 3 series de 8 a 12 repeticiones, con dos minutos de descanso.'}
function fichaBoxeo(e){
  const b=e.box,sim=TODOS_EJ.filter(x=>x.box&&x.eq===e.eq&&x.id!==e.id).slice(0,8);
  const c=abrirDialogo({titulo:'Ficha de boxeo',ancho:'700px',cuerpo:`
    <div class="ficha-top"><div><span class="etq">Boxeo · ${esc(b.mat)}</span><h2>${esc(e.n)}</h2>${b.tl?`<p class="muy-tenue">También: ${esc(b.tl)}</p>`:''}</div></div>
    <p>${esc(b.d)}</p>
    <blockquote class="consejo-grande">“${esc(b.c)}”<small>Lo que dice el narrador al empezar el primer asalto</small></blockquote>
    <div class="kpis"><div><b>${b.a}</b><span>rondas sugeridas</span></div><div><b>${tLargo(b.tr)}</b><span>de trabajo</span></div><div><b>${tLargo(b.de)}</b><span>de descanso</span></div></div>
    ${sim.length?`<div><span class="sub">Con el mismo material</span><div class="chips">${sim.map(x=>`<button type="button" class="chip" data-sim="${x.id}">${esc(x.n)}</button>`).join('')}</div></div>`:''}
    <p class="nota">Se entrena por tiempo, sin peso ni repeticiones. En la app va en rutinas por tiempos, que corren solas.</p>`,
    pie:`<button class="btn btn-pri btn-peq" type="button" id="fAdd">${svg('mas',2)}Añadir a un día por tiempos</button>`});
  c.querySelectorAll('[data-sim]').forEach(x=>x.onclick=()=>abrirFicha(x.dataset.sim));
  $('#fAdd',c).onclick=()=>anadirARutina(e);
}
function anadirARutina(e){
  let ruts=[...E.rutinas];if(E.borrador)ruts.unshift(E.borrador);
  if(e.box){const con=ruts.filter(r=>r.dias.some(d=>d.tiempos));
    if(!con.length){const c=abrirDialogo({titulo:'Añadir a un día por tiempos',cuerpo:'<p class="tenue">Ninguna de tus rutinas tiene un día por tiempos. Empieza desde un plan de boxeo y añade lo que quieras.</p>',pie:'<button class="btn btn-pri btn-peq" type="button" id="irBox">Ver planes de boxeo</button>'});$('#irBox',c).onclick=()=>{cerrarDialogo();catPlan='Boxeo';guardarLS('catPlan','Boxeo');location.hash='rutinas';irSub('planes')};return}
    ruts=con.map(r=>Object.assign(Object.create(null),r,{dias:r.dias.filter(d=>d.tiempos)}))}
  if(!ruts.length){abrirDialogo({titulo:'Añadir a una rutina',cuerpo:'<p class="tenue">Todavía no tienes rutinas. Crea una y vuelve a añadir este ejercicio cuando quieras.</p>',pie:'<a class="btn btn-pri btn-peq" href="#rutinas" data-cerrar>Crear rutina</a>'});return}
  const c=abrirDialogo({titulo:'Añadir '+e.n,cuerpo:`<p class="tenue">Elige el día.</p><div class="lista-sel">${ruts.map(r=>r.dias.map(d=>`<button type="button" data-r="${r.id}" data-d="${d.id}"><img src="${icono(e.m)}" alt=""><span><b>${esc(d.nombre)}</b><br><small>${esc(r.nombre)}${r===E.borrador?' · sin guardar':''}</small></span><span class="link-btn">Añadir</span></button>`).join('')).join('')}</div>`});
  c.onclick=ev=>{const b=ev.target.closest('[data-d]');if(!b)return;const r0=ruts.find(x=>x.id===b.dataset.r),r=[E.borrador,...E.rutinas].find(x=>x&&x.id===b.dataset.r),d=r?.dias.find(x=>x.id===b.dataset.d);if(!d)return;
    const it=Object.assign({u:uid(),id:e.id,rol:'A'},esquema(r.cfg||CFG_DEF,'A',e));if(d.tiempos){it.trab=e.box?.tr||60;it.desc=e.box?.de||30;it.series=e.box?.a||3;it.seg=true;it.reps=[it.trab,it.trab]}d.ejs.push(it);guardar();cerrarDialogo();toast(`${e.n} añadido a ${d.nombre}`);pintarRutinas()};
}
/* lo que se pidió la última vez se lee aquí, cuando ya existen las palabras del buscador que usa leerPedido */
pedidoAntes=leerPedido(pedido);
