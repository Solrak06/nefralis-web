/* ═════════════ v9.3 · Nefralis for Athletes ═════════════
   Planes de gimnasio por deporte: eliges deporte, momento de la temporada, días y nivel, y sale la parte de gimnasio que le
   falta a tu deporte (potencia, fuerza, una pierna, prevención de las lesiones típicas y core), con ejercicios del catálogo.
   Los datos están en datos/atletas.json. El plan tiene la misma forma que los planes de la web, así que se abre con verPlan,
   se guarda con cargarPlan (Usar este plan) y se pasa a la app con pasarAApp, sin código nuevo. */
VISTAS.push('atletas');
const ATL_NIV={princ:'Empezando',inter:'Intermedio',avanz:'Avanzado'};
const fAtl=Object.assign({dep:'',temp:'pre',dias:3,nivel:'inter'},leerLS('fAtl',{}));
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

/* v12 · La sala de los atletas. Una sola pared de piedra: al elegir deporte, la figura cambia en su sitio y se enciende. Debajo, la
   cornisa con las doce, de pie, para cambiar de una a otra. Después, el plan: una sola estatua grande que enciende lo que toca cada día. */
const BLOQUE_TXT={pot:'Saltos, lanzamientos y levantamientos rápidos. Van al principio, sin cansancio.',inf:'Piernas y cadera con peso: la base de todo lo demás.',uni:'Casi todo lo que haces en tu deporte lo haces sobre una pierna.',sup:'Empujar y tirar, para chocar, lanzar o sostenerte.',prev:'Refuerza lo que más se lesiona en tu deporte.',core:'Un tronco firme pasa la fuerza de las piernas a los brazos.'};
const FLECHA_I='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',FLECHA_D='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const maxAtl=['w_dp_futbol','w_dp_correr','w_dp_padel','w_dp_senderismo','w_dp_esqui','w_dp_golf'].map(id=>PLANES.find(p=>p.id===id)).filter(Boolean);
const depAtl=()=>ATL.deportes.find(d=>d.id===fAtl.dep)||ATL.deportes.find(d=>d.id==='futbol');
const escenaDe=d=>`assets/sala/${d.f}${matchMedia('(max-width:800px),(max-width:1100px) and (orientation:portrait)').matches?'-m':''}.webp`;
let atlBaja=false,atlDia=0,atlBlq='pot',atlFig='';
/* un carril de opciones: se ve todo lo que hay y se elige con un toque */
const carrilAtl=(g,ops,sel,nom)=>`<div class="carril" role="radiogroup" aria-label="${nom}" data-g="${g}">${ops.map(([v,n])=>`<button type="button" role="radio" data-v="${v}" aria-checked="${String(v)===String(sel)}" tabindex="${String(v)===String(sel)?0:-1}">${n}</button>`).join('')}</div>`;
function pintarAtletas(){
  const raiz=$('#atlRaiz');if(!raiz)return;
  {const h=location.hash.match(/^#atletas=([a-z]+)/);if(h){if(ATL.deportes.some(d=>d.id===h[1])){fAtl.dep=h[1];atlBaja=true}history.replaceState(null,'','#atletas')}}
  if(!$('#atlDet',raiz)){
    raiz.innerHTML=`<header class="hall-atl"><div class="atl-esc" aria-hidden="true"></div>
      <div class="wrap"><h1><span>¿Qué deporte haces?</span> <span class="atl-n" id="atlN" role="status"></span></h1><p>Elígelo y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones.</p>
      <button type="button" class="btn btn-pri" data-ver>Ver el plan</button></div>
      <div class="cornisa"><div class="cor-l" role="radiogroup" aria-label="Tu deporte">${ATL.deportes.map(d=>`<button type="button" role="radio" data-dep="${d.id}"><img src="assets/sala/mini-${d.f}.webp" alt="" width="240" height="240"><b>${d.n}</b></button>`).join('')}</div></div></header>
      <div id="atlDet"></div>
      <section class="wrap baja" id="atlMas" data-guia="Más deportes"><h2>Rutinas hechas, por deporte</h2><div class="planes">${maxAtl.map(p=>filaPlan(p,datosPlan(p),3)).join('')}</div><div class="al-pie"><p class="nota">Gratis en la web. Formará parte de <a href="#precios">Nefralis Pro</a>.</p><button type="button" class="btn btn-sec" data-a="todas">Ver las ${PLANES.filter(p=>p.cat==='Deporte').length} rutinas</button></div></section>`;
    $('#guiaDep').innerHTML=`<button type="button" class="icon-btn" data-paso="-1" aria-label="Deporte anterior">${FLECHA_I}</button><button type="button" class="dep-act" data-sube aria-label="Cambiar de deporte"><img alt="" width="40" height="40"><span></span></button><button type="button" class="icon-btn" data-paso="1" aria-label="Deporte siguiente">${FLECHA_D}</button>`;
    const h=$('.hall-atl',raiz),paso=n=>{const l=ATL.deportes,i=l.indexOf(depAtl());ponDep(l[(i+n+l.length)%l.length].id)};
    [h,$('#guiaDep')].forEach(c=>c.addEventListener('click',e=>{const p=e.target.closest('[data-paso]');if(p){paso(+p.dataset.paso);return}
        if(e.target.closest('[data-sube]')){scrollTo({top:0,behavior:sinMovimiento()?'auto':'smooth'});$('.cornisa [aria-checked="true"]').focus({preventScroll:true});return}
        if(e.target.closest('[data-ver]')){bajarA('#atlPlan');return}
        const m=e.target.closest('[data-dep]');if(m)ponDep(m.dataset.dep)}));
    /* con las flechas del teclado, como en cualquier grupo de opciones */
    raiz.addEventListener('keydown',e=>{const g=e.target.closest('[role="radiogroup"]'),n={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!g||!n)return;e.preventDefault();const l=$$('[role="radio"]',g),x=l[(l.indexOf(e.target.closest('[role="radio"]'))+n+l.length)%l.length],q=x.dataset.dep?`.cornisa [data-dep="${x.dataset.dep}"]`:`.carril[data-g="${g.dataset.g}"] [data-v="${x.dataset.v}"]`;x.click();$(q)?.focus({preventScroll:!x.dataset.dep})});
    /* con el dedo, la sala se pasa como una galería */
    let x0=null,y0=0;h.addEventListener('touchstart',e=>{x0=e.target.closest('.cornisa')?null:e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    h.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)paso(dx<0?1:-1)},{passive:true});
    /* las rutinas ya hechas también valen para deportes que no están en la cornisa: esquí, golf, surf, montaña… */
    $('#atlMas').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='todas'){catPlan='Deporte';guardarLS('catPlan',catPlan);location.hash='rutinas';setTimeout(()=>{irSub('planes');scrollTo({top:0,behavior:'auto'})},0);return}
      const pl=PLANES.find(p=>p.id===b.closest('[data-p]').dataset.p);if(b.dataset.a==='ver')verPlan(pl);else{location.hash='rutinas';setTimeout(()=>cargarPlan(pl),0)}}}
  ponSala();pintarDep();
  if(atlBaja){atlBaja=false;setTimeout(()=>bajarA('#atlPlan'),120)}
}
/* cambiar de deporte: la figura cambia en la pared y el detalle, sin mover la página del apartado que se está leyendo */
function ponDep(id){
  const S=[...$$('#atlDet [data-guia]')],i=S.findIndex((s,k)=>s.getBoundingClientRect().bottom>200&&(k||s.getBoundingClientRect().top<=200)),dentro=i>=0&&S[0].getBoundingClientRect().top<=200;
  if(id===fAtl.dep&&$('.cornisa [aria-checked="true"]')){if(!dentro)bajarA('#atlPlan');return}
  fAtl.dep=id;atlDia=0;atlBlq='pot';guardarLS('fAtl',fAtl);ponSala();pintarDep();
  if(dentro)$$('#atlDet [data-guia]')[i]?.scrollIntoView({behavior:'auto',block:'start'})}
function ponSala(){
  const d=depAtl(),c=$('#atlRaiz .atl-esc'),src=escenaDe(d);
  if(c.dataset.src!==src){c.dataset.src=src;const im=new Image();im.alt='';im.fetchPriority='high';im.src=src;
    const ya=()=>{if(c.dataset.src!==src)return;const viejas=[...c.children];c.append(im);im.offsetWidth;im.classList.add('ve');setTimeout(()=>viejas.forEach(v=>v.remove()),650)};
    im.decode?im.decode().then(ya,ya):im.onload=ya}
  const n=$('#atlN');if(n.textContent!==d.n){n.textContent=d.n;n.classList.toggle('largo',d.n.length>11);if(!sinMovimiento())n.animate([{opacity:0,transform:'translateY(.18em)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,0,0,1)'})}
  const l=$('#atlRaiz .cor-l');$$('[data-dep]',l).forEach(b=>{const s=b.dataset.dep===d.id;b.setAttribute('aria-checked',s);b.tabIndex=s?0:-1;if(s&&l.scrollWidth>l.clientWidth)l.scrollTo({left:b.offsetLeft-(l.clientWidth-b.offsetWidth)/2,behavior:sinMovimiento()?'auto':'smooth'})});
  const g=$('#guiaDep');$('img',g).src=`assets/sala/mini-${d.f}.webp`;$('.dep-act span',g).textContent=d.n;
  /* las de al lado, pedidas ya: al pasar de una a otra no se espera */
  const L=ATL.deportes,i=L.indexOf(d);setTimeout(()=>[1,-1].forEach(k=>{new Image().src=escenaDe(L[(i+k+L.length)%L.length])}),900)}
/* la estatua del plan: las dos caras en el mismo sitio; se ve la que trabaja y se enciende lo que toca */
const encenderAtl=ejs=>{const f=$('#atlFig');f&&encenderFig(f,ejs)};
function encenderFig(f,ejs){
  const v={};
  ejs.forEach(x=>{const e=CATID[x.id||x];if(e)Object.entries(luzDe(e)).forEach(([z,k])=>{if(CARA_DE(z))v[z]=Math.max(v[z]||0,k)})});
  const suma=c=>Object.keys(CUERPO[c]).reduce((s,m)=>s+(v[m]||0),0),cara=suma('espalda')>suma('frente')*1.05?'espalda':'frente';
  encenderMapa(f);$$('.estatua',f).forEach(s=>s.classList.toggle('ve',s.dataset.cara===cara));
  $$('.mu',f).forEach(g=>g.style.setProperty('--v',(v[g.dataset.musculo]||0).toFixed(2)))}
function pintarDep(){
  const c=$('#atlDet'),dep=depAtl(),pl=planAtleta(dep),r=rutinaDePlan(pl),a=analizar(r),rir=pl.src.r[0]?.ejs[0]?.rir;atlDia=Math.min(atlDia,pl.src.r.length-1);
  const lig=id=>`<button type="button" class="link-ej" data-ficha="${id}">${esc(CATID[id].n)}</button>`,bloques=['pot','inf','uni','sup','prev','core'].filter(b=>dep[b].some(id=>CATID[id]));
  c.innerHTML=`<section class="wrap baja" id="atlPlan" data-guia="Tu plan" aria-labelledby="h-atlp"><div class="atl-plan"><div class="atl-fig" id="atlFig" aria-hidden="true">${estatua('frente',{toca:false,t:'g'})}${estatua('espalda',{toca:false,t:'g'})}</div>
    <div class="atl-p"><h2 id="h-atlp" tabindex="-1">Fuerza para ${nomDep(dep.id)}</h2>
      <div class="ajustes"><div><span>Temporada</span>${carrilAtl('temp',[['fuera','Fuera'],['pre','Pretemporada'],['en','En temporada']],fAtl.temp,'Temporada')}</div><div><span>Días por semana</span>${carrilAtl('dias',[1,2,3,4].map(n=>[n,n]),fAtl.dias,'Días de gimnasio por semana')}</div><div><span>Nivel</span>${carrilAtl('nivel',Object.entries(ATL_NIV),fAtl.nivel,'Tu nivel en el gimnasio')}</div></div>
      <div class="losa atl-dias">${pl.src.r.length>1?carrilAtl('dia',pl.src.r.map((d,i)=>[i,d.n]),atlDia,'Día'):`<h3>${pl.src.r[0].n}</h3>`}<div id="atlDia"></div></div>
      ${fAtl.temp==='en'&&fAtl.dias>2?'<p class="aviso">En temporada, con 2 días basta para mantener la fuerza. Si haces más, que sean cortos.</p>':''}
      <div class="rt-acc"><button type="button" class="btn btn-pri" id="atlUsar">Guardar en mis rutinas</button><button type="button" class="btn btn-sec" id="atlApp">Pasar a la app</button><button type="button" class="discreto" id="atlVer">Ver la semana y los músculos</button></div>
      <p class="nota">Termina cada serie con ${rir} repeticiones en reserva. Calienta 10 minutos y haz la potencia al principio. Si tienes una lesión o dolor, consulta antes con un profesional.</p></div></div></section>
  <section class="wrap baja" id="atlBloques" data-guia="Qué trabajas"><h2>Qué trabajas</h2><div class="atl-blq"><div class="blq-l" role="radiogroup" aria-label="Qué trabajas">${bloques.map(b=>`<button type="button" role="radio" data-blq="${b}" aria-checked="${b===atlBlq}" tabindex="${b===atlBlq?0:-1}">${BLOQUE_ETQ[b]}</button>`).join('')}</div><div class="blq-v" id="blqV"></div></div></section>
  <section class="wrap baja" id="atlLes" data-guia="Lesiones"><div class="atl-les"><div><h2>Lesiones que prevenimos</h2><ul class="grande">${dep.lesiones.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="losa atl-prev"><h3>Con estos ejercicios</h3>${dep.prev.map(id=>CATID[id]).filter(Boolean).map(e=>`<button type="button" class="fila-r" data-ficha="${e.id}"><img src="assets/luz/f/${piezaMat(e)}.webp" alt="" width="72" height="72" loading="lazy"><b>${esc(e.n)}</b><small>${esc(e.m)}</small></button>`).join('')}</div></div></section>
  <section class="wrap baja" id="atlSem" data-guia="En tu semana"><div class="atl-sem"><h2>En tu semana</h2><p>${dep.semana}</p><p>${dep.club}</p></div></section>`;
  const dia=()=>{const d=pl.src.r[atlDia];$('#atlDia').innerHTML=`<ol>${d.ejs.map(x=>`<li data-e="${x.id}"><img src="assets/luz/f/${piezaMat(CATID[x.id])}.webp" alt="" width="56" height="56"><div>${lig(x.id)}<small>${esc(CATID[x.id].m)}</small></div><span>${x.s} × ${x.r[0]===x.r[1]?x.r[0]:x.r[0]+'–'+x.r[1]}${CATID[x.id].t==='ISOMETRICO'?' s':''}</span></li>`).join('')}</ol><p>≈ ${a.mins[atlDia]} min</p>`;encenderAtl(d.ejs)};
  const blq=()=>{const l=dep[atlBlq].map(id=>CATID[id]).filter(Boolean),m=l.map(piezaMat).find(x=>x!=='esterilla')||'esterilla',at=/^(running|ciclismo|natacion|boxeo)$/.test(m);$('#blqV').innerHTML=`<img src="assets/${at?`sala/mini-${m}`:`luz/g-${m}`}.webp" alt="" width="960" height="960"><div><h3>${BLOQUE_ETQ[atlBlq]}</h3><p>${BLOQUE_TXT[atlBlq]}</p><ul>${l.map(e=>`<li>${lig(e.id)}</li>`).join('')}</ul></div>`;$$('[data-blq]',c).forEach(b=>{const s=b.dataset.blq===atlBlq;b.setAttribute('aria-checked',s);b.tabIndex=s?0:-1})};
  dia();blq();
  $('#atlUsar').onclick=()=>cargarPlan(pl);$('#atlApp').onclick=()=>pasarAApp(rutinaDePlan(pl));$('#atlVer').onclick=()=>verPlan(pl);
  c.onclick=e=>{const b=e.target.closest('[data-ficha]');if(b){abrirFicha(b.dataset.ficha);return}
    const q=e.target.closest('[data-blq]');if(q){atlBlq=q.dataset.blq;blq();return}
    const o=e.target.closest('.carril [data-v]');if(!o)return;const g=o.parentNode.dataset.g,v=o.dataset.v;$$('[data-v]',o.parentNode).forEach(x=>{x.setAttribute('aria-checked',x===o);x.tabIndex=x===o?0:-1});
    if(g==='dia'){atlDia=+v;dia();return}
    fAtl[g]=g==='dias'?+v:v;guardarLS('fAtl',fAtl);if(g==='dias')atlDia=0;const y=scrollY;setTimeout(()=>{pintarDep();scrollTo({top:y,behavior:'auto'});$(`.carril[data-g="${g}"] [aria-checked="true"]`)?.focus({preventScroll:true})},sinMovimiento()?0:240)};
  /* al pasar por un ejercicio, la estatua enciende solo lo suyo */
  const lista=$('#atlDia'),uno=e=>{const l=e.target.closest('li[data-e]');if(l&&atlFig!==l.dataset.e){atlFig=l.dataset.e;encenderAtl([l.dataset.e])}},todo=()=>{if(atlFig){atlFig='';encenderAtl(pl.src.r[atlDia].ejs)}};
  lista.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')uno(e)});lista.addEventListener('pointerleave',todo);lista.addEventListener('focusin',uno);lista.addEventListener('focusout',todo);
}
alEntrar.atletas=pintarAtletas;
