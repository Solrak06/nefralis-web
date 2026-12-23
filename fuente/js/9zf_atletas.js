/* ═════════════ v9.3 · Nefralis for Athletes ═════════════
   Planes de gimnasio por deporte: eliges deporte, momento de la temporada, días y nivel, y sale la parte de gimnasio que le
   falta a tu deporte (potencia, fuerza, una pierna, prevención de las lesiones típicas y core), con ejercicios del catálogo.
   Los datos están en datos/atletas.json. El plan tiene la misma forma que los planes de la web, así que se abre con verPlan,
   se guarda con cargarPlan (Usar este plan) y se pasa a la app con pasarAApp, sin código nuevo. */
VISTAS.push('atletas');
const ATL_NIV={princ:'Empezando',inter:'Intermedio',avanz:'Avanzado'};
const fAtl=Object.assign({dep:'',temp:'pre',dias:3,nivel:'inter'},leerLS('fAtl',{}));
const BLOQUE_PZ=['anillas','goma','esterilla','fuerza','trx'];   // si lo del bloque ya ha salido o es sin material
const BLOQUE_ETQ={pot:'Potencia',inf:'Fuerza',sup:'Tren superior',uni:'Una pierna',prev:'Prevención',core:'Core'};

/** El plan de un deporte con las respuestas de fAtl: un objeto de plan como los de PLANES (src.r con sus días). */
function planAtleta(dep,o=fAtl){
  const T=ATL.temporadas[o.temp],plantilla=ATL.dias[String(o.dias)],vetado=new Set((o.molestias||[]).flatMap(m=>[...(EVITAR[m]||[]),...(m==='rodilla'||m==='lumbar'?ATL_SALTOS:[])])),vale=e=>!!e&&!vetado.has(e.id)&&(!o.material||MATERIALES[o.material].ok(e));
  const yaCasa=new Set();   // para no repetir el mismo salto todos los días
  const dias=plantilla.map(dd=>{
    const usados=new Set();
    const ejs=dd.s.map(slot=>{
      const blq=slot.replace(/\d+$/,''),i=+slot.slice(blq.length);
      let id=dep[blq][i%dep[blq].length];
      if(o.nivel==='princ'&&ATL.facil[id]&&!usados.has(ATL.facil[id]))id=ATL.facil[id];
      /* sin gimnasio o con una molestia: el que hace lo mismo con lo que hay */
      if(!vale(CATID[id])||usados.has(id)&&o.material){const l=(ATL_CASA.find(x=>x[0].includes(id))||[[],[]])[1].filter(x=>vale(CATID[x])&&!usados.has(x)),f=l.filter(x=>o.nivel!=='princ'||!DIFICIL.princ.has(x));id=f.find(x=>!yaCasa.has(x))||f[0]||l[0]||'';yaCasa.add(id)}
      if(!id||usados.has(id))return null;usados.add(id);
      const e=CATID[id];if(!e)return null;
      let [s,r1,r2]=T[blq];
      if(o.nivel==='princ')s=Math.max(2,s-1);
      if(o.nivel==='avanz'&&(blq==='inf'||blq==='pot')&&o.temp!=='en')s+=1;
      if(o.material&&e.t==='SOLO_REPS'&&blq!=='pot')[r1,r2]=esquema(CFG_DEF,'A',e).reps;
      const iso=e.t==='ISOMETRICO';
      return E_(id,s,iso?(o.temp==='en'?[20,30]:[20,40]):[r1,r2],{rir:o.nivel==='princ'?3:T.rir,rol:blq==='pot'||blq==='inf'?'P':'A',blq});
    }).filter(Boolean);
    return {n:dd.n,ejs};
  });
  return {id:'atl_'+dep.id+'_'+o.temp+'_'+o.dias+'_'+o.nivel,cat:'Athletes',n:`${dep.n} · ${T.n}`,
    d:T.d,src:{r:dias},atl:true};
}

const FASE_ATL={fuera:'fuera de temporada',pre:'en pretemporada',en:'en temporada'};
/* v11 · La pantalla, como «Plantillas» en la web de ImpactWere: a la izquierda el título y un selector con flechas; a la derecha,
   el friso de los doce deportes, que se desplaza y enciende el elegido. Debajo está siempre su detalle, y la barra de apartados
   deja cambiar de deporte sin volver arriba. */
const BLOQUE_TXT={pot:'Saltos, lanzamientos y levantamientos rápidos. Van al principio, sin cansancio.',inf:'Piernas y cadera con peso: la base de todo lo demás.',uni:'Casi todo lo que haces en tu deporte lo haces sobre una pierna.',sup:'Empujar y tirar, para chocar, lanzar o sostenerte.',prev:'Refuerza lo que más se lesiona en tu deporte.',core:'Un tronco firme pasa la fuerza de las piernas a los brazos.'};
const FLECHA_I='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',FLECHA_D='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const maxAtl=['w_dp_futbol','w_dp_correr','w_dp_padel','w_dp_senderismo','w_dp_esqui','w_dp_golf'].map(id=>PLANES.find(p=>p.id===id)).filter(Boolean);
const depAtl=()=>ATL.deportes.find(d=>d.id===fAtl.dep)||ATL.deportes.find(d=>d.id==='futbol');
const selDep=()=>`<select data-dep-sel aria-label="Tu deporte">${ATL.deportes.map(d=>`<option value="${d.id}">${d.n}</option>`).join('')}</select>`;
let atlBaja=false;
function pintarAtletas(){
  const raiz=$('#atlRaiz');if(!raiz)return;
  {const h=location.hash.match(/^#atletas=([a-z]+)/);if(h){if(ATL.deportes.some(d=>d.id===h[1])){fAtl.dep=h[1];atlBaja=true}history.replaceState(null,'','#atletas')}}
  if(!$('#atlDet',raiz)){
    raiz.innerHTML=`<header class="hall-atl"><div class="desfile" aria-hidden="true"><ul>${ATL.deportes.map(d=>`<li data-dep="${d.id}"><img ${d===depAtl()?`src="assets/luz/g-${d.f}.webp" fetchpriority="high"`:`src="assets/luz/m-${d.f}.webp" data-g="assets/luz/g-${d.f}.webp" loading="lazy" fetchpriority="low"`} alt="" width="960" height="960"></li>`).join('')}</ul></div>
      <div class="wrap"><h1>¿Qué deporte haces?</h1><p>Elígelo y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones.</p>
      <div class="elige"><button type="button" class="el-f" data-paso="-1" aria-label="Deporte anterior">${FLECHA_I}</button><div class="el-c">${selDep()}<button type="button" class="btn btn-pri" data-ver>Ver el plan</button></div><button type="button" class="el-f" data-paso="1" aria-label="Deporte siguiente">${FLECHA_D}</button></div></div>
      <button type="button" class="mas-abajo" data-baja="#atlMas">Más deportes<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button></header>
      <div id="atlDet"></div>
      <section class="wrap baja" id="atlMas" data-guia="Más deportes"><h2>Rutinas hechas, por deporte</h2><div class="planes">${maxAtl.map(p=>filaPlan(p,datosPlan(p),3)).join('')}</div><div class="al-pie"><p class="nota">Gratis en la web. Formará parte de <a href="#precios">Nefralis Pro</a>.</p><button type="button" class="btn btn-sec" data-a="todas">Ver las ${PLANES.filter(p=>p.cat==='Deporte').length} rutinas</button></div></section>`;
    $('#guiaDep').innerHTML=`<button type="button" class="el-f" data-paso="-1" aria-label="Deporte anterior">${FLECHA_I}</button>${selDep()}<button type="button" class="el-f" data-paso="1" aria-label="Deporte siguiente">${FLECHA_D}</button>`;
    const h=$('.hall-atl',raiz),paso=n=>{const l=ATL.deportes,i=l.indexOf(depAtl());ponDep(l[(i+n+l.length)%l.length].id)};
    [h,$('#guiaDep')].forEach(c=>{c.addEventListener('click',e=>{const p=e.target.closest('[data-paso]');if(p){paso(+p.dataset.paso);return}
        if(e.target.closest('[data-ver]')){bajarA('#atlPlan');return}
        const m=e.target.closest('li[data-dep]');if(m)m.dataset.dep===depAtl().id?bajarA('#atlPlan'):ponDep(m.dataset.dep)});
      c.addEventListener('change',e=>{if(e.target.matches('[data-dep-sel]'))ponDep(e.target.value)})});
    /* con el dedo, el friso se pasa como una galería */
    let x0=null,y0=0;h.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    h.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)paso(dx<0?1:-1)},{passive:true});
    /* las rutinas ya hechas también valen para deportes que no están en el friso: esquí, golf, surf, montaña… */
    $('#atlMas').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='todas'){catPlan='Deporte';guardarLS('catPlan',catPlan);location.hash='rutinas';setTimeout(()=>{irSub('planes');scrollTo({top:0,behavior:'auto'})},0);return}
      const pl=PLANES.find(p=>p.id===b.closest('[data-p]').dataset.p);if(b.dataset.a==='ver')verPlan(pl);else{location.hash='rutinas';setTimeout(()=>cargarPlan(pl),0)}}}
  mueveFriso();pintarDep();
  if(atlBaja){atlBaja=false;setTimeout(()=>bajarA('#atlPlan'),120)}
}
/* cambiar de deporte: el friso se desplaza hasta él y el detalle cambia sin mover la página del apartado que se está leyendo */
function ponDep(id){
  const S=[...$$('#atlDet [data-guia]')],i=S.findIndex((s,k)=>s.getBoundingClientRect().bottom>200&&(k||s.getBoundingClientRect().top<=200)),dentro=i>=0&&S[0].getBoundingClientRect().top<=200;
  fAtl.dep=id;guardarLS('fAtl',fAtl);mueveFriso();pintarDep();
  if(dentro)$$('#atlDet [data-guia]')[i]?.scrollIntoView({behavior:'auto',block:'start'});
  else if(scrollY>innerHeight)bajarA('#atlPlan',{foco:false})}
function mueveFriso(){
  const d=depAtl(),l=ATL.deportes,i=l.indexOf(d),f=$('#atlRaiz .desfile ul');f.style.setProperty('--i',i);
  const grande=li=>{const m=li&&li.firstChild;if(m&&m.dataset.g){m.loading='eager';m.src=m.dataset.g;delete m.dataset.g}},suyo=f.children[i],vecinos=()=>{grande(f.children[i-1]);grande(f.children[i+1])};
  [...f.children].forEach((li,k)=>li.classList.toggle('tuyo',k===i));grande(suyo);
  /* las de al lado, en grande cuando la elegida ya se ve */
  if(suyo.firstChild.complete)vecinos();else suyo.firstChild.addEventListener('load',vecinos,{once:true});
  $$('[data-dep-sel]').forEach(s=>s.value=d.id)}
function pintarDep(){
  const c=$('#atlDet'),dep=depAtl(),pl=planAtleta(dep),r=rutinaDePlan(pl),a=analizar(r),rir=pl.src.r[0]?.ejs[0]?.rir;
  const sel=(g,ops,l)=>`<select data-g="${g}" aria-label="${l}">${ops.map(([v,n])=>`<option value="${v}"${String(v)===String(fAtl[g])?' selected':''}>${n}</option>`).join('')}</select>`,
    lig=id=>`<button type="button" class="link-ej" data-ficha="${id}">${esc(CATID[id].n)}</button>`;
  const yaMat=new Set();   // cada bloque, con un material que no haya salido ya
  c.innerHTML=`<section class="wrap baja rt" id="atlPlan" data-guia="Tu plan" aria-labelledby="h-atlp"><div class="atl-cab"><div><h2 id="h-atlp" tabindex="-1">Fuerza para ${nomDep(dep.id)}</h2>
      <p class="frase"><span>Estoy</span> ${sel('temp',Object.keys(ATL.temporadas).map(k=>[k,FASE_ATL[k]]),'Temporada')}<span>, voy al gimnasio</span> ${sel('dias',[1,2,3,4].map(n=>[n,n===1?'1 día':n+' días']),'Días de gimnasio por semana')} <span>por semana y mi nivel es</span> ${sel('nivel',Object.entries(ATL_NIV).map(([k,n])=>[k,n.toLowerCase()]),'Tu nivel en el gimnasio')}<span>.</span></p></div>
      <div class="atl-pide"><h3>Lo que pide</h3><ul class="checks">${dep.pide.map(x=>`<li>${x}</li>`).join('')}</ul></div></div>
    ${fAtl.temp==='en'&&fAtl.dias>2?'<p class="aviso">En temporada, con 2 días basta para mantener la fuerza. Si haces más, que sean cortos.</p>':''}
    <div class="rt-dias" style="--n:${pl.src.r.length}">${pl.src.r.map((d,i)=>`<article class="rt-dia" style="--i:${i}"><div class="rt-fig" aria-hidden="true">${figDia(r.dias[i])}</div><header><h3>${d.n}</h3></header>
      <ol>${d.ejs.map(x=>`<li>${lig(x.id)}<span>${x.s} × ${x.r[0]===x.r[1]?x.r[0]:x.r[0]+'–'+x.r[1]}${CATID[x.id].t==='ISOMETRICO'?' s':''}</span></li>`).join('')}</ol><p>≈ ${a.mins[i]} min</p></article>`).join('')}</div>
    <div class="rt-acc"><button type="button" class="btn btn-pri" id="atlUsar">Guardar en mis rutinas</button><button type="button" class="btn btn-sec" id="atlApp">Pasar a la app</button><button type="button" class="discreto" id="atlVer">Ver la semana y los músculos</button></div>
    <p class="nota">Termina cada serie con ${rir} repeticiones en reserva. Calienta 10 minutos y haz la potencia al principio. Si tienes una lesión o dolor, consulta antes con un profesional.</p></section>
  <section class="wrap baja" id="atlBloques" data-guia="Qué trabajas"><h2>Qué trabajas</h2><div class="filas-b">${['pot','inf','uni','sup','prev','core'].filter(b=>dep[b].some(id=>CATID[id])).map(b=>{const l=dep[b].map(id=>CATID[id]).filter(Boolean);const m=l.map(piezaMat).find(x=>x!=='esterilla'&&!yaMat.has(x))||BLOQUE_PZ.find(x=>!yaMat.has(x))||'esterilla';yaMat.add(m);return`<article><div><h3>${BLOQUE_ETQ[b]}</h3><p>${BLOQUE_TXT[b]}</p></div><ul>${l.map(e=>`<li>${lig(e.id)}</li>`).join('')}</ul><img src="assets/luz/${/^(running|ciclismo|natacion|boxeo)$/.test(m)?'m':'p'}-${m}.webp" alt="" width="480" height="480" loading="lazy"></article>`}).join('')}</div></section>
  <section class="baja atl-les" id="atlLes" data-guia="Lesiones"><div class="wrap"><div><h2>Lesiones que prevenimos</h2><ul class="grande">${dep.lesiones.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="atl-fig" aria-hidden="true">${figDia({ejs:dep.prev.filter(id=>CATID[id]).map(id=>({id,series:3}))})}</div><div class="atl-prev"><h3>Con estos ejercicios</h3>${dep.prev.map(id=>CATID[id]).filter(Boolean).map(e=>`<button type="button" class="fila-r" data-ficha="${e.id}"><img src="assets/luz/f/${piezaMat(e)}.webp" alt="" width="72" height="72" loading="lazy"><b>${esc(e.n)}</b><small>${esc(e.m)}</small></button>`).join('')}</div></div></section>
  <section class="baja atl-sem" id="atlSem" data-guia="En tu semana"><div class="fondo-h" aria-hidden="true"><img src="assets/luz/g-${dep.f}.webp" alt="" width="960" height="960" loading="lazy"></div><div class="wrap"><h2>En tu semana</h2><p>${dep.semana}</p><p>${dep.club}</p></div></section>`;
  $$('select[data-g]',c).forEach(s=>s.onchange=()=>{const g=s.dataset.g,y=scrollY;fAtl[g]=g==='dias'?+s.value:s.value;guardarLS('fAtl',fAtl);pintarDep();scrollTo({top:y,behavior:'auto'});$(`#atlDet [data-g="${g}"]`)?.focus({preventScroll:true})});
  $('#atlUsar').onclick=()=>cargarPlan(pl);$('#atlApp').onclick=()=>pasarAApp(rutinaDePlan(pl));$('#atlVer').onclick=()=>verPlan(pl);
  c.onclick=e=>{const b=e.target.closest('[data-ficha]');if(b)abrirFicha(b.dataset.ficha)};
}
alEntrar.atletas=pintarAtletas;
