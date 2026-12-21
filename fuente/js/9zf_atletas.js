/* ═════════════ v9.3 · Nefralis for Athletes ═════════════
   Planes de gimnasio por deporte: eliges deporte, momento de la temporada, días y nivel, y sale la parte de gimnasio que le
   falta a tu deporte (potencia, fuerza, una pierna, prevención de las lesiones típicas y core), con ejercicios del catálogo.
   Los datos están en datos/atletas.json. El plan tiene la misma forma que los planes de la web, así que se abre con verPlan,
   se guarda con cargarPlan (Usar este plan) y se pasa a la app con pasarAApp, sin código nuevo. */
VISTAS.push('atletas');
const ATL=window.__NEF_DATOS.atletas;
const ATL_NIV={princ:'Empezando',inter:'Intermedio',avanz:'Avanzado'};
const fAtl=Object.assign({dep:'',temp:'pre',dias:3,nivel:'inter'},leerLS('fAtl',{}));
const BLOQUE_ETQ={pot:'Potencia',inf:'Fuerza',sup:'Tren superior',uni:'Una pierna',prev:'Prevención',core:'Core'};

/** El plan de un deporte con las respuestas de fAtl: un objeto de plan como los de PLANES (src.r con sus días). */
function planAtleta(dep,o=fAtl){
  const T=ATL.temporadas[o.temp],plantilla=ATL.dias[String(o.dias)];
  const dias=plantilla.map(dd=>{
    const usados=new Set();
    const ejs=dd.s.map(slot=>{
      const blq=slot.replace(/\d+$/,''),i=+slot.slice(blq.length);
      let id=dep[blq][i%dep[blq].length];
      if(o.nivel==='princ'&&ATL.facil[id]&&!usados.has(ATL.facil[id]))id=ATL.facil[id];
      if(usados.has(id))return null;usados.add(id);
      const e=CATID[id];if(!e)return null;
      let [s,r1,r2]=T[blq];
      if(o.nivel==='princ')s=Math.max(2,s-1);
      if(o.nivel==='avanz'&&(blq==='inf'||blq==='pot')&&o.temp!=='en')s+=1;
      const iso=e.t==='ISOMETRICO';
      return E_(id,s,iso?(o.temp==='en'?[20,30]:[20,40]):[r1,r2],{rir:o.nivel==='princ'?3:T.rir,rol:blq==='pot'||blq==='inf'?'P':'A',blq});
    }).filter(Boolean);
    return {n:dd.n,ejs};
  });
  return {id:'atl_'+dep.id+'_'+o.temp+'_'+o.dias+'_'+o.nivel,cat:'Athletes',n:`${dep.n} · ${T.n}`,
    d:T.d,src:{r:dias},atl:true};
}

function figAtl(dep,cls=''){return `<span class="atl-fig ${cls}" style="--f:url(assets/atletas/${dep.f}.webp)" aria-hidden="true"></span>`}

function pintarAtletas(){
  const raiz=$('#atlRaiz');if(!raiz)return;
  {const h=location.hash.match(/^#atletas=([a-z]+)/);if(h){if(ATL.deportes.some(d=>d.id===h[1]))fAtl.dep=h[1];history.replaceState(null,'','#atletas')}}
  guardarLS('fAtl',fAtl);
  const dep=ATL.deportes.find(d=>d.id===fAtl.dep);
  const chips=(g,ops,act)=>`<div class="chips atl-chips" role="radiogroup" aria-label="${g}">${ops.map(([v,n])=>`<button type="button" class="chip" role="radio" data-g="${g}" data-v="${v}" aria-checked="${String(v)===String(act)}">${n}</button>`).join('')}</div>`;
  raiz.innerHTML=`
  <section class="atl-hero"><div class="wrap">
    <span class="intro-ante">Nefralis for Athletes</span>
    <h1 class="titulo-cond"><span>Entrena para</span> <span class="clave">tu deporte.</span></h1>
    <p>Elige tu deporte y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones, ajustadas a tu temporada.</p>
  </div></section>
  <section class="bloque compacto"><div class="wrap">
    <h2 class="atl-paso"><b>1</b>Tu deporte</h2>
    <div class="atl-deportes" role="radiogroup" aria-label="Tu deporte">${ATL.deportes.map(d=>`<button type="button" class="atl-dep" role="radio" data-dep="${d.id}" aria-checked="${d.id===fAtl.dep}">${figAtl(d)}<span class="atl-dep-n">${d.n}</span></button>`).join('')}</div>
  </div></section>
  <section class="bloque compacto atl-ajustes" ${dep?'':'hidden'}><div class="wrap">
    <h2 class="atl-paso"><b>2</b>Tu momento</h2>
    <div class="atl-preguntas">
      <div><span class="etq">Temporada</span>${chips('Temporada',Object.entries(ATL.temporadas).map(([k,v])=>[k,v.n]),fAtl.temp)}</div>
      <div><span class="etq">Días de gimnasio por semana</span>${chips('Días',[[1,'1'],[2,'2'],[3,'3'],[4,'4']],fAtl.dias)}</div>
      <div><span class="etq">Tu nivel en el gimnasio</span>${chips('Nivel',Object.entries(ATL_NIV),fAtl.nivel)}</div>
    </div>
    ${fAtl.temp==='en'&&fAtl.dias>2?'<p class="atl-aviso">En temporada, con 2 días basta para mantener la fuerza. Si haces más, que sean cortos.</p>':''}
  </div></section>
  <section class="bloque compacto" id="atlPlan" ${dep?'':'hidden'}><div class="wrap">${dep?htmlPlanAtleta(dep):''}</div></section>
  ${dep?'':`<section class="bloque compacto"><div class="wrap atl-vacio"><p>Elige un deporte y verás tu plan aquí: qué pide tu deporte, qué lesiones prevenimos y tus días de gimnasio, ejercicio a ejercicio.</p></div></section>`}`;
  raiz.querySelectorAll('[data-dep]').forEach(b=>b.onclick=()=>{const nuevo=fAtl.dep!==b.dataset.dep;fAtl.dep=b.dataset.dep;pintarAtletas();if(nuevo)setTimeout(()=>$('.atl-ajustes')?.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'}),30)});
  raiz.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g,v=b.dataset.v;if(g==='Temporada')fAtl.temp=v;else if(g==='Días')fAtl.dias=+v;else fAtl.nivel=v;
    const y=scrollY;pintarAtletas();scrollTo({top:y,behavior:'auto'});$(`#atlRaiz [data-g="${g}"][data-v="${v}"]`)?.focus()});
  const pl=dep&&planAtleta(dep);
  if(pl){
    $('#atlUsar').onclick=()=>cargarPlan(pl);
    $('#atlApp').onclick=()=>pasarAApp(rutinaDePlan(pl));
    $('#atlVer').onclick=()=>verPlan(pl);
    raiz.querySelectorAll('[data-ficha]').forEach(b=>b.onclick=()=>abrirFicha(b.dataset.ficha));
  }
}
function htmlPlanAtleta(dep){
  const pl=planAtleta(dep),T=ATL.temporadas[fAtl.temp];
  const series=pl.src.r.reduce((s,d)=>s+d.ejs.reduce((a,x)=>a+x.s,0),0);
  return `<div class="atl-plan">
    <aside class="atl-perfil">
      ${figAtl(dep,'grande')}
      <span class="intro-ante">${T.n}</span>
      <h2 class="titulo-cond atl-dep-titulo">${dep.n}</h2>
      <div class="atl-cifras"><span><b class="num">${fAtl.dias}</b> ${fAtl.dias===1?'día':'días'}</span><span><b class="num">${series}</b> series / semana</span><span><b>${ATL_NIV[fAtl.nivel]}</b></span></div>
      <h3>Lo que pide</h3>
      <ul class="atl-pide">${dep.pide.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h3>Lesiones que prevenimos</h3>
      <div class="atl-les">${dep.lesiones.map(x=>`<span>${x}</span>`).join('')}</div>
      <h3>Cómo encaja en tu semana</h3>
      <p>${dep.semana}</p>
      <p class="tenue">${dep.club}</p>
    </aside>
    <div class="atl-dias">
      ${pl.src.r.map((d,i)=>`<article class="atl-dia"><header><span class="atl-dia-n num">${String(i+1).padStart(2,'0')}</span><h3>${d.n}</h3><span class="tenue num">${d.ejs.length} ejercicios</span></header>
        <ol>${d.ejs.map(x=>{const e=CATID[x.id];return `<li><span class="atl-blq">${BLOQUE_ETQ[x.blq]}</span><button type="button" class="link-ej" data-ficha="${x.id}">${esc(e.n)}</button><span class="atl-dosis num">${x.s} × ${x.r[0]===x.r[1]?x.r[0]:x.r[0]+'–'+x.r[1]}${e.t==='ISOMETRICO'?' s':''}</span></li>`}).join('')}</ol></article>`).join('')}
      <p class="atl-nota">RIR ${pl.src.r[0]?.ejs[0]?.rir}: termina cada serie con ${pl.src.r[0]?.ejs[0]?.rir} repeticiones en reserva. Calienta 10 minutos antes y haz la potencia al principio, fresco. Si tienes una lesión o dolor, consulta antes con un profesional.</p>
      <div class="fila-btns atl-acciones"><button type="button" class="btn btn-pri" id="atlUsar">Guardar en mis rutinas</button><button type="button" class="btn btn-sec" id="atlApp">${svg('copiar',2)}Pasar a la app</button><button type="button" class="btn btn-sec" id="atlVer">Ver la semana y los músculos</button></div>
    </div>
  </div>`;
}
alEntrar.atletas=pintarAtletas;

