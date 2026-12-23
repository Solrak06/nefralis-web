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

const FASE_ATL={fuera:'fuera de temporada',pre:'en pretemporada',en:'en temporada'};
/* cada deporte es una metopa del friso: apagada hasta que la señalas (m- pequeña, g- grande) */
const figAtl=(dep,t='m')=>`<img src="assets/luz/${t}-${dep.f}.webp" alt="" width="${t==='m'?480:960}" height="${t==='m'?480:960}">`;

const maxAtl=['w_dp_futbol','w_dp_correr','w_dp_padel','w_dp_senderismo','w_dp_esqui','w_dp_golf'].map(id=>PLANES.find(p=>p.id===id)).filter(Boolean);
function pintarAtletas(){
  const raiz=$('#atlRaiz');if(!raiz)return;
  {const h=location.hash.match(/^#atletas=([a-z]+)/);if(h){if(ATL.deportes.some(d=>d.id===h[1]))fAtl.dep=h[1];history.replaceState(null,'','#atletas')}}
  guardarLS('fAtl',fAtl);
  const dep=ATL.deportes.find(d=>d.id===fAtl.dep);
  raiz.innerHTML=`<section class="sala-atl${dep?' con-dep':''}"><div class="wrap"><h1>¿Qué deporte haces?</h1>${dep?'':'<p>Elígelo y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones.</p><p class="sala-nota">Gratis en la web. Formará parte de <a href="#precios">Nefralis Pro</a>.</p>'}</div>
   <ul class="metopas${dep?' tira':''}" aria-label="Tu deporte">${ATL.deportes.map(d=>`<li${d.id===fAtl.dep?' class="tuyo"':''}><button type="button" data-dep="${d.id}" aria-pressed="${d.id===fAtl.dep}">${figAtl(d)}<b>${d.n}</b></button></li>`).join('')}</ul></section>
   ${dep?`<section class="atl-plan" id="atlPlan">${htmlPlanAtleta(dep)}</section>`:`<section class="wrap baja" id="atlMas"><h2>Rutinas hechas, por deporte</h2><div class="planes">${maxAtl.map(p=>filaPlan(p,datosPlan(p),3)).join('')}</div><div class="al-pie"><span></span><button type="button" class="btn btn-sec" data-a="todas">Ver las ${PLANES.filter(p=>p.cat==='Deporte').length} rutinas</button></div></section>`}`;
  /* las rutinas ya hechas también valen para deportes que no están en las figuras: esquí, golf, surf, montaña… */
  {const s=$('#atlMas');if(s)s.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='todas'){catPlan='Deporte';guardarLS('catPlan',catPlan);location.hash='rutinas';setTimeout(()=>{irSub('planes');scrollTo({top:0,behavior:'auto'})},0);return}
    const pl=PLANES.find(p=>p.id===b.closest('[data-p]').dataset.p);if(b.dataset.a==='ver')verPlan(pl);else{location.hash='rutinas';setTimeout(()=>cargarPlan(pl),0)}}}
  {const s=$('.metopas.tira .tuyo',raiz),f=s?.parentNode;if(f&&f.scrollWidth>f.clientWidth)f.scrollLeft=s.offsetLeft-(f.clientWidth-s.offsetWidth)/2}
  raiz.querySelectorAll('[data-dep]').forEach(b=>b.onclick=()=>{fAtl.dep=b.dataset.dep;pintarAtletas();$(`#atlRaiz [data-dep="${fAtl.dep}"]`)?.focus({preventScroll:true});$('#atlPlan').scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})});
  raiz.querySelectorAll('select[data-g]').forEach(s=>s.onchange=()=>{const g=s.dataset.g;fAtl[g]=g==='dias'?+s.value:s.value;const y=scrollY;pintarAtletas();scrollTo({top:y,behavior:'auto'});$(`#atlRaiz [data-g="${g}"]`)?.focus({preventScroll:true})});
  const pl=dep&&planAtleta(dep);
  if(pl){
    $('#atlUsar').onclick=()=>cargarPlan(pl);
    $('#atlApp').onclick=()=>pasarAApp(rutinaDePlan(pl));
    $('#atlVer').onclick=()=>verPlan(pl);
    raiz.querySelectorAll('[data-ficha]').forEach(b=>b.onclick=()=>abrirFicha(b.dataset.ficha));
  }
}
function htmlPlanAtleta(dep){
  const pl=planAtleta(dep),rir=pl.src.r[0]?.ejs[0]?.rir;
  const sel=(g,ops,l)=>`<select data-g="${g}" aria-label="${l}">${ops.map(([v,n])=>`<option value="${v}"${String(v)===String(fAtl[g])?' selected':''}>${n}</option>`).join('')}</select>`;
  return `<header class="sala sala-dep">${figAtl(dep,'g').replace('<img ','<img class="pieza" ')}<div class="wrap"><h2>${dep.n}</h2>
      <p class="frase"><span>Estoy</span> ${sel('temp',Object.keys(ATL.temporadas).map(k=>[k,FASE_ATL[k]]),'Temporada')}<span>, voy al gimnasio</span> ${sel('dias',[1,2,3,4].map(n=>[n,n===1?'1 día':n+' días']),'Días de gimnasio por semana')} <span>por semana y mi nivel es</span> ${sel('nivel',Object.entries(ATL_NIV).map(([k,n])=>[k,n.toLowerCase()]),'Tu nivel en el gimnasio')}</p></div></header>
    <div class="wrap atl-cuerpo"><div class="atl-dias">
      ${fAtl.temp==='en'&&fAtl.dias>2?'<p class="aviso">En temporada, con 2 días basta para mantener la fuerza. Si haces más, que sean cortos.</p>':''}
      ${pl.src.r.map(d=>`<article class="atl-dia"><h3>${d.n}</h3><ol>${d.ejs.map(x=>{const e=CATID[x.id];return `<li><button type="button" class="link-ej" data-ficha="${x.id}">${esc(e.n)}</button><span>${BLOQUE_ETQ[x.blq]}</span><b>${x.s} × ${x.r[0]===x.r[1]?x.r[0]:x.r[0]+'–'+x.r[1]}${e.t==='ISOMETRICO'?' s':''}</b></li>`}).join('')}</ol></article>`).join('')}
      <div class="fila-btns atl-acciones"><button type="button" class="btn btn-pri" id="atlUsar">Guardar en mis rutinas</button><button type="button" class="btn btn-sec" id="atlApp">Pasar a la app</button><button type="button" class="btn btn-ter" id="atlVer">Ver la semana y los músculos</button></div>
      <p class="nota">Termina cada serie con ${rir} repeticiones en reserva. Calienta 10 minutos y haz la potencia al principio. Si tienes una lesión o dolor, consulta antes con un profesional.</p>
    </div>
    <aside class="lado atl-perfil"><h3>Lo que pide</h3><ul>${dep.pide.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h3>Lesiones que prevenimos</h3><ul>${dep.lesiones.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h3>En tu semana</h3><p>${dep.semana}</p><p>${dep.club}</p></aside></div>`;
}
alEntrar.atletas=pintarAtletas;

