/* ═════════════ Biblioteca de ejercicios ═════════════ */
const MUSC_ORDEN=['Pecho','Dorsales','Espalda','Hombros','Trapecio','Bíceps','Tríceps','Antebrazos','Abdominales','Lumbar','Glúteos','Cuádriceps','Femoral','Gemelos','Abductores','Aductores','Cuello','Cardio'];
const FAMILIA_TXT={press_horizontal:'Empuje horizontal',press_inclinado:'Press inclinado',press_declinado:'Press declinado',flexiones:'Flexiones',aperturas_pecho:'Aperturas',press_vertical:'Empuje vertical',elevacion_lateral:'Elevación lateral',elevacion_frontal:'Elevación frontal',pajaro_posterior:'Deltoides posterior',remo_menton:'Remo al mentón',dominada:'Tracción vertical',jalon_dorsal:'Tracción vertical',remo_horizontal:'Tracción horizontal',sentadilla:'Sentadilla',zancada:'Zancada',prensa_piernas:'Prensa',extension_cuadriceps:'Extensión de rodilla',curl_femoral:'Flexión de rodilla',peso_muerto:'Bisagra de cadera',hip_thrust_familia:'Empuje de cadera',gemelos:'Gemelos',curl_biceps:'Curl de bíceps',extension_triceps:'Extensión de tríceps',press_triceps:'Press de tríceps',fondos_triceps:'Fondos',encogimiento:'Encogimientos',antebrazo:'Antebrazo',abdominal_dinamico:'Abdominal',abdominal_isometrico:'Isométrico de core',lumbar:'Lumbar',abductor:'Cadera',olimpico:'Olímpico / potencia',explosivo_piernas:'Pliometría',conditioning:'Acondicionamiento'};
const TIPO_TXT={PESO_REPS:'Peso y repeticiones',SOLO_REPS:'Solo repeticiones',ISOMETRICO:'Isométrico (segundos)'};
const FAM_FICHA={curl_biceps:'curl de biceps',hip_thrust_familia:'hip thrust',dominada:'dominadas'};
function fichaTecnica(e){if(FICHAS_WEB[e.id])return FICHAS_WEB[e.id];if(e.web||e.propio)return null;const n=norm(e.n);const k=Object.keys(CATD.fi||{}).find(k=>n.includes(norm(k)))||(FAM_FICHA[e.f]&&CATD.fi[FAM_FICHA[e.f]]?FAM_FICHA[e.f]:null);return k?CATD.fi[k]:null}
const conFicha=new Set(CAT.filter(e=>fichaTecnica(e)).map(e=>e.id));
const esFav=id=>(E.fav||[]).includes(id);
function alternarFav(id){E.fav=E.fav||[];const i=E.fav.indexOf(id);if(i>=0)E.fav.splice(i,1);else E.fav.push(id);guardar();toast(i>=0?'Quitado de favoritos':'Añadido a favoritos');if(vistaActual==='ejercicios')pintarBiblioteca()}

const fEj={m:leerLS('fEjM',''),q:'',eq:'',orden:'base',max:24,mat:leerLS('fEjMat',''),agrupar:leerLS('fEjAgr',false)};
const TODOS_EJ=[...CAT,...Object.values(CATID).filter(e=>e.box)];
/* v11 · la lista de músculos: a la izquierda los que se ven de frente, a la derecha los de espaldas; luego lo que no está en el cuerpo */
const MUSC_LISTA=[['','Todos'],...Object.keys(CUERPO.frente),...Object.keys(CUERPO.espalda).filter(m=>!CUERPO.frente[m]),'Cardio',...(BOX.length?['Boxeo']:[]),'Favoritos',['Extra','Extra web']].map(m=>Array.isArray(m)?m:[m,m]);
const cuantosMusc=m=>m==='Favoritos'?TODOS_EJ.filter(e=>esFav(e.id)).length:m==='Boxeo'?TODOS_EJ.filter(e=>e.box).length:m==='Extra'?CAT.filter(e=>e.web).length:(m?CAT.filter(e=>e.m===m):TODOS_EJ).length;
let caraMapa='';
/* la estatua de la sala: enciende el músculo elegido y se da la vuelta si está detrás */
function pintarEstatua(cara,m=fEj.m){
  const caja=$('#mapaFiltroSvg');cara=cara||CARA_DE(m)||caraMapa||'frente';
  if(!caja.querySelector('svg'))caja.innerHTML=estatua('frente',{t:'g'});   // hasta aquí se ve la misma imagen, puesta en el HTML
  if(cara==='espalda'&&!caja.querySelector('[data-cara="espalda"]'))caja.insertAdjacentHTML('beforeend',estatua('espalda',{t:'g'}));
  if(m)caja.querySelectorAll(`[data-musculo="${m}"]`).forEach(encenderMapa);
  requestAnimationFrame(()=>{
    caja.querySelectorAll('.estatua').forEach(s=>s.classList.toggle('ve',s.dataset.cara===cara));
    caja.querySelectorAll('.mu').forEach(g=>{const on=g.dataset.musculo===m;g.classList.toggle('on',on);g.setAttribute('aria-pressed',on)})});
  caraMapa=cara;$$('#giraMapa button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cara===cara));
}
$('#filtroEq').innerHTML='<option value="">Material</option><option value="mat:manc">En casa: mancuernas y banco</option><option value="mat:bw">En casa: solo mi cuerpo</option>'+Object.entries(MATERIAL).filter(([k])=>TODOS_EJ.some(e=>e.eq===k)).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#listaMusc').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;filtrarMusculo(b.dataset.m);$(`#listaMusc [data-m="${b.dataset.m}"]`).focus({preventScroll:true})};
/* pasar por un nombre adelanta la luz sobre la estatua */
{const caja=$('#mapaFiltroSvg'),antes=m=>caja.querySelectorAll('.mu').forEach(g=>g.classList.toggle('antes',!!m&&g.dataset.musculo===m));
  const listo=()=>encenderMapa(caja);caja.addEventListener('pointerenter',listo);caja.addEventListener('focusin',listo);$('#listaMusc').addEventListener('pointerenter',listo);
  $('#listaMusc').addEventListener('pointerover',e=>antes(e.target.closest('[data-m]')?.dataset.m));$('#listaMusc').addEventListener('pointerleave',()=>antes(''))}
$('#giraMapa').onclick=e=>{const b=e.target.closest('[data-cara]');if(b){caraMapa=b.dataset.cara;pintarEstatua(b.dataset.cara)}};
$('#buscaEj').oninput=e=>{fEj.q=e.target.value;fEj.max=24;pintarBiblioteca()};
$('#filtroEq').onchange=e=>{const v=e.target.value,m=v.startsWith('mat:');fEj.eq=m?'':v;fEj.mat=m?v.slice(4):'';guardarLS('fEjMat',fEj.mat);fEj.max=24;pintarBiblioteca()};
$('#filtroOrden').onchange=e=>{const v=e.target.value;fEj.agrupar=v==='mov';fEj.orden=fEj.agrupar?'base':v;guardarLS('fEjAgr',fEj.agrupar);pintarBiblioteca()};
/* las tres listas enseñan siempre lo que está filtrado */
function ponerFiltrosEj(){
  $('#listaMusc').innerHTML=MUSC_LISTA.map(([m,t])=>`<li><button type="button" data-m="${m}" aria-pressed="${fEj.m===m}">${t}<small>${cuantosMusc(m)}</small></button></li>`).join('');
  {const l=$('#listaMusc'),b=l.querySelector('[aria-pressed="true"]');if(b&&l.scrollWidth>l.clientWidth)l.scrollLeft=b.offsetLeft-(l.clientWidth-b.offsetWidth)/2}
  $('#ejTit').textContent=fEj.m==='Extra'?'Extra de la web':fEj.m||'Todos los ejercicios';$('#filtroEq').value=fEj.mat?'mat:'+fEj.mat:fEj.eq;$('#filtroOrden').value=fEj.agrupar?'mov':fEj.orden}
$('#btnMasEj').onclick=()=>{fEj.max+=48;pintarBiblioteca()};
$('#rejillaEj').onclick=e=>{const q=e.target.closest('[data-quitar]');if(q){quitarFiltroEj(q.dataset.quitar);return}const b=e.target.closest('[data-id]');if(b)abrirFicha(b.dataset.id)};
function filtrarMusculo(m){fEj.m=m;fEj.max=24;guardarLS('fEjM',m);if(vistaActual!=='ejercicios')location.hash='ejercicios';else pintarBiblioteca();irPestana('pestEj','tabla')}
enlazarMapa($('#mapaFiltroSvg'),m=>filtrarMusculo(fEj.m===m?'':m));
/* Búsqueda por palabras (dosier §04: «espalda + dos mancuernas + casa»): cada palabra tiene que encajar en el
   nombre, el músculo, el movimiento o el material; «espalda», «pierna» o «brazo» abarcan sus músculos y «casa»
   deja lo que se puede hacer sin gimnasio (mancuernas, kettlebell, peso corporal). */
const BUSCA_VACIAS=new Set('de del con en y e la el los las un una unos unas dos tres para sin a al mi mis por ejercicio ejercicios solo que'.split(' '));
const BUSCA_GRUPOS={espalda:['Espalda','Dorsales','Trapecio','Lumbar'],pierna:['Cuádriceps','Femoral','Glúteos','Gemelos','Abductores','Aductores'],brazo:['Bíceps','Tríceps','Antebrazos'],abdomen:['Abdominales'],abdominal:['Abdominales'],abs:['Abdominales'],core:['Abdominales','Lumbar'],hombro:['Hombros'],gluteo:['Glúteos'],pectoral:['Pecho'],espaldas:['Espalda','Dorsales','Trapecio','Lumbar']};
const BUSCA_CASA=new Set(['casa','hogar','domicilio']);
const raizBusca=w=>w.length>4?w.replace(/(es|s)$/,''):w;
function leerBusqueda(texto){
  const pal=norm(texto).split(/[^a-z0-9]+/).filter(w=>w&&!BUSCA_VACIAS.has(w));
  const casa=pal.some(w=>BUSCA_CASA.has(w)),resto=pal.filter(w=>!BUSCA_CASA.has(w));
  return{casa,pal:resto.map(w=>({w,r:raizBusca(w),g:BUSCA_GRUPOS[w]||BUSCA_GRUPOS[raizBusca(w)]||null}))};
}
const pajarEj=e=>norm(`${e.n} ${e.m} ${FAMILIA_TXT[e.f]||''} ${MATERIAL[e.eq]||''} ${e.box?e.box.tl:''}`);
const enCasa=e=>e.box?['OTRO','COMBA'].includes(e.eq):MATERIALES.manc.ok(e);
function filtrarEj(f){
  const esp=['Boxeo','Favoritos','Extra'].includes(f.m),b=leerBusqueda(f.q);
  let l=(f.m==='Boxeo'?TODOS_EJ.filter(e=>e.box):f.m==='Favoritos'?TODOS_EJ.filter(e=>esFav(e.id)):f.m==='Extra'?CAT.filter(e=>e.web):f.m?CAT:TODOS_EJ)
    .filter(e=>(esp||!f.m||e.m===f.m)&&(!f.eq||e.eq===f.eq));
  if(b.pal.length)l=l.filter(e=>{const h=pajarEj(e);return b.pal.every(p=>p.g?p.g.includes(e.m):h.includes(p.r))});
  if(b.casa)l=l.filter(enCasa);
  if(f.orden==='tec')l=l.filter(e=>conFicha.has(e.id));
  if(f.mat&&MATERIALES[f.mat])l=l.filter(e=>e.box?['OTRO','COMBA'].includes(e.eq):MATERIALES[f.mat].ok(e));
  return l;
}
/* Qué se entendió de la búsqueda, para que no sea una caja negra. */
function lecturaBusqueda(b){
  const t=b.pal.filter(p=>p.g&&p.g.length>1).map(p=>`«${p.w}» = ${p.g.map(m=>m.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' y $1')}`);
  if(b.casa)t.push('en casa: mancuernas, kettlebell y peso corporal');
  return t.join(' · ');
}
/* Dosier §04: si no hay coincidencias, decir qué filtro limita el resultado y dejar quitarlo. */
function filtrosActivosEj(){
  const a=[];
  if(fEj.m&&fEj.m!=='Favoritos')a.push({k:'m',t:['Boxeo','Extra'].includes(fEj.m)?`el grupo «${fEj.m==='Extra'?'Extra web':fEj.m}»`:`el músculo «${fEj.m}»`});
  if(fEj.eq)a.push({k:'eq',t:`el material «${MATERIAL[fEj.eq]}»`});
  if(fEj.mat&&MATERIALES[fEj.mat])a.push({k:'mat',t:`«${$('#filtroEq').selectedOptions[0]?.text||MATERIALES[fEj.mat].n}»`});
  if(fEj.orden==='tec')a.push({k:'tec',t:'«Solo con ficha técnica»'});
  if(fEj.q.trim())a.push({k:'q',t:`la búsqueda «${fEj.q.trim()}»`});
  return a.map(x=>({...x,n:filtrarEj({...fEj,[x.k==='tec'?'orden':x.k]:x.k==='tec'?'base':''}).length}));
}
function htmlSinResultadosEj(){
  const a=filtrosActivosEj();
  if(!a.length)return'<p class="tenue">Nada coincide.</p>';
  const utiles=a.filter(x=>x.n>0).sort((x,y)=>y.n-x.n);
  return`<div class="ej-vacio"><p><b>Ningún ejercicio cumple todo a la vez.</b> ${a.length>1?'Tienes activos '+a.map(x=>x.t).join(', ').replace(/, ([^,]*)$/,' y $1')+'.':'Lo limita '+a[0].t+'.'}</p>
    ${utiles.length?`<div class="ej-vacio-btns">${utiles.map(x=>`<button type="button" class="ej-quitar" data-quitar="${x.k}"><span aria-hidden="true">×</span> Quitar ${x.t}<small>${x.n} ${x.n===1?'ejercicio':'ejercicios'}</small></button>`).join('')}</div>`:'<p class="tenue">Ni quitando uno solo aparece nada: prueba a quitar varios.</p>'}
    ${a.length>1?'<button type="button" class="ej-quitar-todo" data-quitar="todo">Quitar todos los filtros</button>':''}</div>`;
}
function quitarFiltroEj(k){
  const todo=k==='todo';
  if(todo||k==='m'){fEj.m='';guardarLS('fEjM','')}
  if(todo||k==='eq')fEj.eq='';
  if(todo||k==='mat'){fEj.mat='';guardarLS('fEjMat','')}
  if(todo||k==='tec'){if(fEj.orden==='tec')fEj.orden='base'}
  if(todo||k==='q'){fEj.q='';$('#buscaEj').value=''}
  fEj.max=24;pintarBiblioteca();
}
function pintarBiblioteca(){
  ponerFiltrosEj();
  pintarEstatua();
  const busq=leerBusqueda(fEj.q);
  let l=filtrarEj(fEj);
  l.sort(fEj.orden==='az'?(a,b)=>a.n.localeCompare(b.n,'es'):(a,b)=>(!!a.box-!!b.box)||((!b.b)-(!a.b))||(conFicha.has(b.id)-conFicha.has(a.id))||a.n.localeCompare(b.n,'es'));
  const lect=lecturaBusqueda(busq);
  $('#resN').textContent=fEj.m==='Favoritos'&&!l.length?'Aún no tienes favoritos. Ábrelos desde la ficha de cualquier ejercicio.':fEj.m==='Favoritos'?`${l.length} ${l.length===1?'favorito':'favoritos'}`:`${l.length} ${l.length===1?'ejercicio':'ejercicios'}${lect?' · '+lect:''}`;
  const tarj=e=>`<button type="button" class="ej-card" data-id="${e.id}"><span><b>${esc(e.n)}</b><small>${fEj.m===e.m?'':esc(e.m)+' · '}${MATERIAL[e.eq]||''}${esFav(e.id)?'<span class="tec fav" aria-label="favorito">★</span>':''}</small></span></button>`;
  if(fEj.agrupar&&l.length){const grupos={};l.forEach(e=>{const k=e.box?'Boxeo':FAMILIA_TXT[e.f]||'Otros';(grupos[k]=grupos[k]||[]).push(e)});
    $('#rejillaEj').innerHTML=Object.entries(grupos).sort((a,b)=>(['Boxeo','Otros'].includes(a[0])-['Boxeo','Otros'].includes(b[0]))||b[1].length-a[1].length).map(([k,v])=>`<div class="grupo-mov"><h3 class="sub">${esc(k)} <span class="muy-tenue">${v.length}</span></h3><div class="rejilla-ej">${v.map(tarj).join('')}</div></div>`).join('');$('#btnMasEj').hidden=true;$('#rejillaEj').classList.add('agrupada');return}
  $('#rejillaEj').classList.remove('agrupada');
  $('#rejillaEj').innerHTML=l.slice(0,fEj.max).map(tarj).join('')||(fEj.m==='Favoritos'&&!(E.fav||[]).length?'':htmlSinResultadosEj());
  $('#btnMasEj').hidden=l.length<=fEj.max;
}
alEntrar.ejercicios=pintarBiblioteca;
/* «Tu fuerza» y «Tu perfil»: cuanto más alto es tu escalón en un ejercicio, más luz recibe su músculo */
const luzFuerza={uno:{},todos:{}};
function luzEstatua(p){
  const caja=$('#mapaFiltroSvg'),v=(p==='fuerza'?luzFuerza.uno:p==='perfil'?luzFuerza.todos:null),alto=v&&Object.keys(v).sort((a,b)=>v[b]-v[a])[0];
  pintarEstatua(v?CARA_DE(alto):'',v?'':fEj.m);
  if(v&&Object.keys(v).some(m=>CARA_DE(m)==='espalda')&&!caja.querySelector('[data-cara="espalda"]'))caja.insertAdjacentHTML('beforeend',estatua('espalda',{t:'g'}));
  caja.querySelectorAll('.mu').forEach(g=>{const x=(v||{})[g.dataset.musculo]||0;if(x)encenderMapa(g);g.style.setProperty('--v',x?(.3+.7*x).toFixed(2):0)});
}
document.addEventListener('nef-fuerza',e=>{const x=CATID[e.detail.id];luzFuerza.uno=x?{[x.m]:(e.detail.i+1)/12}:{};if($('#pestEj').dataset.ve==='fuerza')luzEstatua('fuerza')});
addEventListener('nef-perfil-total',e=>{const v={};(e.detail.l||[]).forEach(([id,i])=>{const x=CATID[id];if(x)v[x.m]=Math.max(v[x.m]||0,(i+1)/12)});luzFuerza.todos=v;if($('#pestEj').dataset.ve==='perfil')luzEstatua('perfil')});
$('[data-tabs="pestEj"]').addEventListener('click',()=>luzEstatua($('#pestEj').dataset.ve));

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
  const fam=CAT.filter(x=>e.f&&x.f===e.f&&x.id!==e.id),otroMat=fam.filter(x=>x.eq!==e.eq).slice(0,8),mismoMat=fam.filter(x=>x.eq===e.eq).slice(0,8);
  const famsVistas=new Set(),otroMov=[];CAT.forEach(x=>{if(x.m===e.m&&x.f&&x.f!==e.f&&!famsVistas.has(x.f)&&otroMov.length<8){famsVistas.add(x.f);otroMov.push(x)}});
  const sinMat=e.eq==='PESO_CORPORAL'||e.eq==='OTRO',matTxt=(MATERIAL[e.eq]||'').toLowerCase();
  const chipsAlt=l=>`<div class="alt-filas">${l.map(x=>`<span class="chip-par"><button type="button" class="chip" data-sim="${x.id}">${esc(x.n)}<small class="alt-mat">${esc(MATERIAL[x.eq]||'')}</small></button><button type="button" class="chip cmp-mini" data-cmp="${x.id}" title="Comparar" aria-label="Comparar con ${esc(x.n)}">VS</button></span>`).join('')}</div>`;
  const cred=credito(e);
  const unidad=conPeso(e)?'kg':e.u==='SEGUNDOS'?'s':'reps';
  const valNivel=t=>fmt(t,conPeso(e)?1:0);
  const mejor=mejor1RM(e.id);
  const c=abrirDialogo({titulo:esc(e.n),ancho:'720px',cuerpo:`
    <div class="ficha-cab"><div class="ficha-top"><div><span class="etq">${esc(e.m)} · ${MATERIAL[e.eq]||''}</span><p>${esc(e.d)}</p><a class="video-link" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' técnica')}" target="_blank" rel="noopener">Ver la técnica en vídeo</a></div></div>
    <div class="ficha-mapa">${mapaSVG({valores:Object.fromEntries(Object.entries(cred).flatMap(([g,w])=>(ZONAS_DE_GRUPO[g]||[]).filter(z=>z===e.m||w<1||ZONAS_DE_GRUPO[g].length===1||!ZONAS_DE_GRUPO[g].includes(e.m)).map(z=>[z,w>=1?1:.45]))),sel:ICONO[e.m]?e.m:''})}</div></div>
    <div class="fila-btns ficha-pills">${e.web?'<span class="pill opc">Extra de la web · al pasarlo a la app se crea como ejercicio propio</span>':''}<span class="pill">${FAMILIA_TXT[e.f]||'Otro'}</span><span class="pill">${TIPO_TXT[e.t]||''}</span>${Object.entries(cred).map(([g,w])=>`<span class="pill ${w>=1?'acc':''}">${g} ${w>=1?'':'(ayuda)'}</span>`).join('')}</div>
    ${fi?`<div><span class="etq-app">Técnica</span><div class="tecnica"><div><h4>Preparación</h4><ul>${fi[0].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Ejecución</h4><ul>${fi[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="err"><h4>Errores frecuentes</h4><ul>${fi[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <p class="nota" style="margin-top:8px">Indicaciones generales: no sustituyen a que alguien te mire haciéndolo.</p></div>`:''}
    ${historialEjercicio(e.id)}
    ${u?`<div><div class="fila-btns" style="justify-content:space-between"><span class="etq-app">Niveles de fuerza</span><button class="link-btn" type="button" id="fPerfil">${E.perfil.sexo==='f'?'Mujer':'Hombre'} · ${fmtKg(peso)} kg · cambiar</button></div>
      <p class="tenue" style="margin-top:6px">Los 12 escalones de Nefralis. ${conPeso(e)?'1RM necesario para cada uno con tu peso corporal.':e.u==='SEGUNDOS'?'Segundos aguantados para cada uno.':'Repeticiones seguidas para cada uno.'}</p>
      <div class="escalones12" id="fNiv">${ESC12.map((n,i)=>`<div data-n="${i}"><img src="assets/escalones/p/${slugEsc12(n)}.webp" alt="" width="40" height="40" loading="lazy"><span>${n}</span><b>${i===0?'—':valNivel(u[i])+' '+unidad}</b></div>`).join('')}</div>
      <div class="campos" style="margin-top:14px;align-items:flex-end">${conPeso(e)?`<div class="campo"><label for="fKg">Tu mejor peso (kg)</label><input id="fKg" type="number" inputmode="decimal" placeholder="80"></div><div class="campo"><label for="fReps">Repeticiones</label><input id="fReps" type="number" inputmode="numeric" placeholder="5" min="1" max="12"></div>`:`<div class="campo"><label for="fReps">Tu mejor marca (${unidad})</label><input id="fReps" type="number" inputmode="numeric" placeholder="10"></div>`}
       <p class="tenue" id="fRes" style="flex:2 1 200px">${mejor&&conPeso(e)?'':'Escribe tu mejor marca para ver tu escalón.'}</p></div></div>`:''}
    ${otroMat.length||mismoMat.length||otroMov.length?`<div class="alt"><span class="etq-app">Alternativas</span>
      ${otroMat.length?`<h4>${sinMat?'El mismo movimiento con material':'El mismo movimiento con otro material'}</h4><p class="tenue">${sinMat?'El gesto es el mismo; con carga, el peso depende de lo que uses.':`Por si no tienes ${esc(matTxt)} o no está libre. El gesto es el mismo; el peso cambia según el material.`}</p>${chipsAlt(otroMat)}`:''}
      ${mismoMat.length?`<h4>${e.eq==='OTRO'?'Variantes':'Variantes con '+esc(matTxt)}</h4>${chipsAlt(mismoMat)}`:''}
      ${otroMov.length?`<h4>Para ${esc(e.m.toLowerCase())}, con otro movimiento</h4><p class="tenue">Cambian el patrón: trabajan el mismo músculo con otro gesto, así que su peso no se compara con este.</p>${chipsAlt(otroMov)}`:''}</div>`:''}`,
    pie:`${u&&conPeso(e)?`<button class="btn btn-ter btn-peq" type="button" id="fObj">Fijar objetivo</button>`:''}<button class="btn btn-sec btn-peq fav-btn" type="button" id="fFav" aria-pressed="${esFav(e.id)}">${esFav(e.id)?'★ En favoritos':'☆ Favorito'}</button><button class="btn btn-sec btn-peq" type="button" id="fCmp">Comparar</button><button class="btn btn-pri btn-peq" type="button" id="fAdd">${svg('mas',2)}Añadir a una rutina</button>`});
  $('#fCmp',c).onclick=()=>compararEjercicios(e.id,null);
  const fo=$('#fObj',c);if(fo)fo.onclick=()=>fijarObjetivo(e.id);
  $('#fFav',c).onclick=ev=>{alternarFav(e.id);ev.currentTarget.setAttribute('aria-pressed',esFav(e.id));ev.currentTarget.textContent=esFav(e.id)?'★ En favoritos':'☆ Favorito'};
  const calcular=v=>{const n=nivelDe(e,v);if(n<0)return;$$('#fNiv div',c).forEach(d=>d.classList.toggle('tuyo',+d.dataset.n===n));
    const sig=u[n+1];$('#fRes',c).innerHTML=`Tu escalón: <b class="esc-oro">${ESC12[n]}</b>${sig!=null?` · para ${ESC12[n+1]}: ${valNivel(sig)} ${unidad}`:' · el más alto'}`};
  if(u){const kg=$('#fKg',c),rp=$('#fReps',c);
    const leer=()=>{if(conPeso(e)){const v=rm(+kg.value,+rp.value||1);if(v)calcular(v);else if(+rp.value>12)$('#fRes',c).textContent='Con más de 12 repeticiones el 1RM no es fiable.'}else if(+rp.value>0)calcular(+rp.value)};
    kg&&(kg.oninput=leer);rp.oninput=leer;
    if(mejor&&conPeso(e)){calcular(mejor);$('#fRes',c).innerHTML+=` <span class="muy-tenue">(con tu mejor registro: ${fmt(mejor)} kg)</span>`}
    $('#fPerfil',c).onclick=()=>abrirPerfil(()=>abrirFicha(id));}
  c.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>abrirFicha(b.dataset.sim));
  c.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>compararEjercicios(e.id,b.dataset.cmp));
  $('#fAdd',c).onclick=()=>anadirARutina(e);
}
function fichaBoxeo(e){
  const b=e.box,sim=TODOS_EJ.filter(x=>x.box&&x.eq===e.eq&&x.id!==e.id).slice(0,8);
  const c=abrirDialogo({titulo:'Ficha de boxeo',ancho:'700px',cuerpo:`
    <div class="ficha-top"><div><span class="etq">Boxeo · ${esc(b.mat)}</span><h2>${esc(e.n)}</h2>${b.tl?`<p class="muy-tenue">También: ${esc(b.tl)}</p>`:''}</div></div>
    <p>${esc(b.d)}</p>
    <blockquote class="consejo-grande">“${esc(b.c)}”<small>Lo que dice el narrador al empezar el primer asalto</small></blockquote>
    <div class="kpis"><div><b>${b.a}</b><span>asaltos sugeridos</span></div><div><b>${tDesc(b.tr)}</b><span>de trabajo</span></div><div><b>${tDesc(b.de)}</b><span>de descanso</span></div></div>
    ${sim.length?`<div><span class="sub">Con el mismo material</span><div class="chips">${sim.map(x=>`<button type="button" class="chip" data-sim="${x.id}">${esc(x.n)}</button>`).join('')}</div></div>`:''}
    <p class="nota">Se entrena por tiempo, sin peso ni repeticiones. En la app va en rutinas por tiempos, que corren solas.</p>`,
    pie:`<button class="btn btn-pri btn-peq" type="button" id="fAdd">${svg('mas',2)}Añadir a un día por tiempos</button>`});
  c.querySelectorAll('[data-sim]').forEach(x=>x.onclick=()=>abrirFicha(x.dataset.sim));
  $('#fAdd',c).onclick=()=>anadirARutina(e);
}
function anadirARutina(e){
  let ruts=[...E.rutinas];if(E.borrador)ruts.unshift(E.borrador);
  if(e.box){const con=ruts.filter(r=>r.dias.some(d=>d.tiempos));
    if(!con.length){const c=abrirDialogo({titulo:'Añadir a un día por tiempos',cuerpo:'<p class="tenue">Ninguna de tus rutinas tiene un día por tiempos. Empieza desde un plan de boxeo y añade lo que quieras.</p>',pie:'<button class="btn btn-pri btn-peq" type="button" id="irBox">Ver planes de boxeo</button>'});$('#irBox',c).onclick=()=>{cerrarDialogo();catPlan='Boxeo';fPlan.origen='';guardarLS('catPlan','Boxeo');location.hash='rutinas';irSub('planes')};return}
    ruts=con.map(r=>Object.assign(Object.create(null),r,{dias:r.dias.filter(d=>d.tiempos)}))}
  if(!ruts.length){abrirDialogo({titulo:'Añadir a una rutina',cuerpo:'<p class="tenue">Todavía no tienes rutinas. Crea una y vuelve a añadir este ejercicio cuando quieras.</p>',pie:'<a class="btn btn-pri btn-peq" href="#rutinas" data-cerrar>Crear rutina</a>'});return}
  const c=abrirDialogo({titulo:'Añadir '+e.n,cuerpo:`<p class="tenue">Elige el día.</p><div class="lista-sel">${ruts.map(r=>r.dias.map(d=>`<button type="button" data-r="${r.id}" data-d="${d.id}"><img src="${icono(e.m)}" alt=""><span><b>${esc(d.nombre)}</b><br><small>${esc(r.nombre)}${r===E.borrador?' · sin guardar':''}</small></span><span class="link-btn">Añadir</span></button>`).join('')).join('')}</div>`});
  c.onclick=ev=>{const b=ev.target.closest('[data-d]');if(!b)return;const r0=ruts.find(x=>x.id===b.dataset.r),r=[E.borrador,...E.rutinas].find(x=>x&&x.id===b.dataset.r),d=r?.dias.find(x=>x.id===b.dataset.d);if(!d)return;
    const it=Object.assign({u:uid(),id:e.id,rol:'A'},esquema(r.cfg||CFG_DEF,'A',e));if(d.tiempos){it.trab=e.box?.tr||60;it.desc=e.box?.de||30;it.series=e.box?.a||3;it.seg=true;it.reps=[it.trab,it.trab]}d.ejs.push(it);guardar();cerrarDialogo();toast(`${e.n} añadido a ${d.nombre}`);pintarRutinas()};
}
