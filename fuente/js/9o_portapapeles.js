/* ═════════════ Copiar y pegar rutinas: portapapeles, pestaña Pegar y bloques ═════════════ */
/* El portapapeles de Nefralis guarda un ejercicio (o varios), un día o una rutina entera.
   Se pega en el editor («Pegar aquí» en cada día, «Pegar día» abajo) o en Mis rutinas.
   Al copiar también va al portapapeles del sistema un código NEFRALIS_WEB_V1 que se puede
   pegar en otro navegador, y la pestaña Pegar entiende ese código, los de la app y texto libre. */
let CLIP=leerLS('clip',null);
const CLIP_TIPOS={ej:'Ejercicios',dia:'Día',rutina:'Rutina'};
const copiaProfunda=o=>JSON.parse(JSON.stringify(o));
function nuevosIds(x){if(x.dias){x.id=uid();x.dias.forEach(nuevosIds);return x}if(x.ejs){x.id=uid();x.dia=null;x.ejs.forEach(e=>e.u=uid());return x}x.u=uid();return x}
function resumenClip(c){if(!c)return '';if(c.tipo==='ej')return c.datos.length===1?(CATID[c.datos[0].id]?.n||'Ejercicio'):`${c.datos.length} ejercicios`;
  if(c.tipo==='dia')return `${c.nombre} · ${c.datos.ejs.length} ejercicios`;return `${c.nombre} · ${c.datos.dias.length} días`}

/* código para pasar entre navegadores: base64 de un JSON compacto (solo ids del catálogo y cifras) */
function codigoWeb(c){const ligero=JSON.stringify({t:c.tipo,n:c.nombre,d:c.datos});
  return 'NEFRALIS_WEB_V1:'+btoa(unescape(encodeURIComponent(ligero)))}
function leerCodigoWeb(t){const m=String(t).match(/NEFRALIS_WEB_V1:([A-Za-z0-9+/=]+)/);if(!m)return null;
  try{const j=JSON.parse(decodeURIComponent(escape(atob(m[1]))));if(!j||!CLIP_TIPOS[j.t])return null;return{tipo:j.t,nombre:j.n||'',datos:j.d}}catch(e){return null}}

function copiarAlClip(tipo,datos,nombre){
  const d=copiaProfunda(tipo==='ej'&&!Array.isArray(datos)?[datos]:datos);
  CLIP={tipo,datos:d,nombre:nombre||'',t:Date.now()};guardarLS('clip',CLIP);
  const legible=tipo==='rutina'?rutinaATexto(d):tipo==='dia'?`■ ${d.nombre}\n`+d.ejs.map((x,i)=>`  ${i+1}. ${CATID[x.id]?.n||x.id} — ${x.series} × ${x.reps?.[0]||''}–${x.reps?.[1]||''}`).join('\n'):d.map(x=>`${CATID[x.id]?.n||x.id} ${x.series}x${x.reps?.[1]||''}`).join('\n');
  try{navigator.clipboard.writeText(legible+'\n\n'+codigoWeb(CLIP)).catch(()=>{})}catch(e){}
  toast(`Copiado: ${resumenClip(CLIP)}. Pégalo donde quieras`);pintarDock(true);
  if(vistaActual==='rutinas')pintarRutinas();
}
function vaciarClip(){CLIP=null;guardarLS('clip',null);pintarDock();if(vistaActual==='rutinas')pintarRutinas()}

/* botones que pinta el editor y Mis rutinas */
function botonPegarAqui(d){if(!CLIP||CLIP.tipo==='rutina')return '';
  return `<button class="link-btn pegar-aqui" type="button" data-a="pegarAqui" title="Pegar ${esc(resumenClip(CLIP))}">${svg('subir',2).replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')} Pegar aquí</button>`}
function botonPegarDia(r){if(!CLIP||CLIP.tipo==='ej')return '';
  return `<button class="btn btn-sec pegar-aqui" type="button" data-a="pegarDia" ${r.dias.length>=7?'disabled':''}>${svg('subir',2)}${CLIP.tipo==='dia'?'Pegar día':'Pegar sus días'}</button>`}
function botonPegarRutina(){if(!CLIP||CLIP.tipo!=='rutina')return '';
  return `<button class="btn btn-sec btn-peq pegar-aqui" type="button" data-a="pegarRut">${svg('subir',2)}Pegar “${esc(CLIP.nombre.slice(0,22))}”</button>`}

/* acciones del editor; true si la ha gestionado */
function clipEditor(a,r,d,i,cambiado){
  if(a==='copiarDia'&&d){copiarAlClip('dia',d,d.nombre);return true}
  if(a==='copiarEj'&&d&&d.ejs[i]){copiarAlClip('ej',d.ejs[i],CATID[d.ejs[i].id]?.n);return true}
  if(a==='pegarAqui'&&d&&CLIP){const ejs=CLIP.tipo==='ej'?CLIP.datos:CLIP.tipo==='dia'?CLIP.datos.ejs:[];
    const nuevos=copiaProfunda(ejs).filter(x=>CATID[x.id]||x.propio).map(x=>{nuevosIds(x);delete x.ss;
      if(d.tiempos&&!x.trab){x.trab=CATID[x.id]?.box?.tr||60;x.seg=true;x.reps=[x.trab,x.trab]}return x});
    if(!nuevos.length){toast('No hay nada que pegar');return true}
    d.ejs.push(...nuevos);cambiado();toast(`Pegado en ${d.nombre}: ${nuevos.length} ${nuevos.length===1?'ejercicio':'ejercicios'}`);celebrar(.5,.6,.45);return true}
  if(a==='pegarDia'&&CLIP){const dias=CLIP.tipo==='dia'?[CLIP.datos]:CLIP.tipo==='rutina'?CLIP.datos.dias:[];
    const sitio=7-r.dias.length;if(sitio<=0){toast('Máximo siete días');return true}
    const nuevos=copiaProfunda(dias).slice(0,sitio).map(nuevosIds);r.dias.push(...nuevos);cambiado();
    toast(nuevos.length===1?`Día pegado: ${nuevos[0].nombre}`:`${nuevos.length} días pegados`);celebrar(.5,.7,.5);return true}
  return false;
}
function pegarRutinaClip(){if(!CLIP||CLIP.tipo!=='rutina')return;const r=nuevosIds(copiaProfunda(CLIP.datos));
  r.nombre=(CLIP.nombre||r.nombre||'Rutina')+(E.rutinas.some(x=>x.nombre===CLIP.nombre)?' (copia)':'');r.creada=Date.now();
  E.rutinas.push(r);if(!E.activa)E.activa=r.id;guardar();toast('Rutina pegada en Mis rutinas');celebrar();if(subRut!=='mis')irSub('mis');else pintarMis();pintarModulos()}

/* dock flotante con lo que hay copiado */
function pintarDock(saltar){let el=$('#clipDock');
  if(!CLIP){el&&el.remove();return}
  if(!el){el=document.createElement('div');el.id='clipDock';el.className='clip-dock';el.setAttribute('role','status');document.body.appendChild(el)}
  el.innerHTML=`<span class="ic">${svg('copiar',2)}</span><span class="txt"><small>${CLIP_TIPOS[CLIP.tipo].toUpperCase()} COPIADO</small><b>${esc(resumenClip(CLIP))}</b></span>
    <button type="button" class="link-btn" data-clip="ver">Pegar</button><button type="button" class="icon-btn peq" data-clip="x" aria-label="Vaciar el portapapeles">${svg('cerrar',2)}</button>`;
  el.onclick=e=>{const b=e.target.closest('[data-clip]');if(!b)return;if(b.dataset.clip==='x'){vaciarClip();return}
    location.hash='rutinas';irSub(CLIP.tipo==='rutina'?'mis':(rutinaEnEdicion()?'crear':'pegar'));toast(CLIP.tipo==='rutina'?'Pulsa «Pegar» arriba de tus rutinas':rutinaEnEdicion()?'Usa «Pegar aquí» en el día que quieras':'Abre una rutina para pegarlo en un día')};
  if(saltar&&!reducido){el.classList.remove('salta');void el.offsetWidth;el.classList.add('salta')}
}

/* ───────── pestaña Pegar ───────── */
const EJEMPLOS_PEGAR=[
 ['Notas del móvil',`Empuje:\nPress banca 4x8 90s\nPress inclinado mancuernas 3x10\n- Elevaciones laterales 4x15\nFondos 3 al fallo\n\nTirón:\nDominadas 4x6\nRemo con barra 4x10\nFace pull 3x15\nCurl martillo 3x12`],
 ['Pierna en una línea',`PIERNA\nSentadilla 5x5 · Peso muerto rumano 3x8 · Prensa de pierna 3x12 · Curl femoral 3x12 · Gemelos 4x15`.replace(/ · /g,'\n')],
 ['Calistenia',`Día A\n1. Flexiones 4x15\n2. Dominadas asistidas 4x8\n3. Pike push-up 3x10\n4. Plancha 3x45s\n\nDía B\n1. Sentadilla pistol 3x6\n2. Zancadas 3x12\n3. Hip thrust 3x15`]
];
/* bloques listos para pegar en cualquier día */
const BLOQUES=[
 {n:'Calentamiento de hombro',d:'Rotadores y escápulas antes de empujar.',ils:'casco',ejs:[['face_pulls',2,[15,20]],['w_pallof_press',2,[10,12]]]},
 {n:'Core en 10 minutos',d:'Anti-extensión, anti-rotación y control.',ils:'escudo',ejs:[['plancha',3,[30,45]],['w_dead_bug',3,[8,12]],['w_plancha_lateral',2,[30,45]]]},
 {n:'Remate de brazos',d:'Bíceps y tríceps al final de un torso.',ils:'entrenamiento',ejs:[['curl_martillo',3,[10,12]],['extension_triceps_polea',3,[12,15]]]},
 {n:'Pierna exprés',d:'Lo básico de pierna cuando hay prisa.',ils:'record',ejs:[['sentadilla_goblet',3,[8,12]],['peso_muerto_rumano_mancuernas',3,[10,12]],['gemelos_de_pie',3,[12,15]]]},
 {n:'Espalda gruesa',d:'Dos remos y un jalón para el grosor.',ils:'racha',ejs:[['remo_barra',3,[6,10]],['remo_bajo_polea',3,[10,12]],['jalon_pecho_polea',3,[10,12]]]},
 {n:'Agarre de hierro',d:'Antebrazo y agarre para el peso muerto.',ils:'peso',ejs:[['w_paseo_granjero',3,[30,45]],['w_colgarse_barra',2,[30,60]]]}
];
function ejDeBloque([id,s,r]){const e=CATID[id];if(!e)return null;return Object.assign({u:uid(),id,rol:'A'},esquema(CFG_PLAN,'A',e),{series:s,reps:r})}

let textoPegar=leerLS('textoPegar','');
function analizarTextoRutina(t){
  const web=leerCodigoWeb(t);
  if(web){const dias=web.tipo==='rutina'?web.datos.dias:web.tipo==='dia'?[web.datos]:[{id:uid(),nombre:'Ejercicios copiados',tipo:'FB',dia:null,ejs:web.datos}];
    return{formato:'Código de la web',nombre:web.nombre||(web.tipo==='rutina'?web.datos.nombre:''),dias:copiaProfunda(dias).map(nuevosIds)}}
  if(t.includes('NEFRALIS_RUTINA_V1/')){const dias=t.split(/(?=NEFRALIS_RUTINA_V1\/)/).filter(x=>x.startsWith('NEFRALIS_RUTINA_V1/')).map(x=>appADia(x.split(/\r?\n/)[0]));
    return{formato:'Código de la app',nombre:dias.length===1?dias[0].nombre:'',dias}}
  const dias=[];let d=null;
  parsearPegado(t).forEach(f=>{if(f.dia){d={id:uid(),nombre:f.dia,tipo:'FB',dia:null,ejs:[]};dias.push(d);return}
    if(!d){d={id:uid(),nombre:'Día 1',tipo:'FB',dia:null,ejs:[]};dias.push(d)}
    let e=resolverNombre(f.n),propio=null;if(!e){e=registrarPropio(f.n,'','PESO_REPS');propio={n:f.n,m:'',t:'PESO_REPS'}}
    const x=Object.assign({u:uid(),id:e.id,rol:'A'},esquema(CFG_PLAN,'A',e),{series:f.s});if(propio)x.propio=propio;d.ejs.push(x)});
  return{formato:'Texto libre',nombre:'',dias:dias.filter(x=>x.ejs.length)};
}
function pintarPegar(){
  let res=null,err='';
  if(textoPegar.trim()){try{res=analizarTextoRutina(textoPegar);if(!res.dias.length){err='No encuentro ejercicios. Escribe uno por línea, por ejemplo «Press banca 4x8».';res=null}}catch(e){err='Ese código no se ha podido leer. Copia el texto completo.'}}
  const nTot=res?res.dias.reduce((a,d)=>a+d.ejs.length,0):0,nCat=res?res.dias.reduce((a,d)=>a+d.ejs.filter(x=>!CATID[x.id]?.propio).length,0):0;
  const ed=rutinaEnEdicion();
  RC().innerHTML=`<div class="pegar-grid">
    <div class="tarjeta pegar-zona ${textoPegar.trim()?'con-texto':''}">
      <img class="pegar-ils" src="assets/ilustraciones/escudo.webp" alt="" aria-hidden="true">
      <span class="sub">Pegar rutina</span>
      <h2>Pega tu rutina y se monta sola</h2>
      <p class="tenue">Notas del móvil, una foto pasada a texto, el código que exporta la app o lo que copias con el botón ${svg('copiar',2).replace('<svg','<svg style="width:15px;height:15px;vertical-align:-3px"')} de esta web. Cada línea con un ejercicio; las líneas que acaban en dos puntos son días.</p>
      <label class="sr" for="pgTxt">Texto de la rutina</label>
      <textarea class="input" id="pgTxt" rows="9" spellcheck="false" placeholder="Torso:\nPress banca 4x8\nRemo con barra 4x10\nElevaciones laterales 3x15">${esc(textoPegar)}</textarea>
      <div class="fila-btns" style="justify-content:space-between">
        <div class="chips">${EJEMPLOS_PEGAR.map(([n],i)=>`<button type="button" class="chip" data-ej="${i}">${n}</button>`).join('')}</div>
        ${textoPegar?'<button type="button" class="link-btn" data-a="limpiarPg">Borrar</button>':''}
      </div>
      <p class="nota">También puedes pulsar Ctrl+V en cualquier sitio de Rutinas.</p>
    </div>
    <div class="pegar-prev" aria-live="polite">${!textoPegar.trim()?`<div class="tarjeta pegar-vacio"><div class="pv-demo" aria-hidden="true"><span></span><span></span><span></span></div><h3>Aquí verás tu rutina</h3><p class="tenue">Cada ejercicio se busca en el catálogo de la app: los que encuentra se marcan con ✓ y el resto entra como ejercicio propio.</p></div>`
      :err?`<div class="tarjeta pegar-vacio"><h3>Todavía no</h3><p class="aviso">${err}</p></div>`
      :`<div class="tarjeta pegar-res"><div class="fila-btns" style="justify-content:space-between"><span class="pill acc">${res.formato}</span><span class="tenue" style="font-size:13.5px">${nTot} ejercicios · ${res.dias.length} ${res.dias.length===1?'día':'días'} · ${nCat} del catálogo</span></div>
        <div class="campo" style="margin-top:12px"><label for="pgNom">Nombre de la rutina</label><input id="pgNom" maxlength="60" value="${esc(res.nombre||leerLS('pgNom','')||(res.dias.length===1?res.dias[0].nombre:'Rutina pegada'))}"></div>
        <div class="pegar-dias">${res.dias.map((d,di)=>`<div class="pegar-dia" style="--i:${di}"><h4>${esc(d.nombre)}<small>${d.ejs.length} ejercicios</small></h4>${d.ejs.map((x,i)=>{const e=CATID[x.id];return `<div class="fila-imp" style="--i:${i}"><img src="${icono(e.m)}" alt=""><span><b>${esc(e.n)}</b><br><small>${e.propio?'No está en el catálogo: entra como propio':esc(e.m)} · ${x.series} series${x.reps?` · ${x.reps[0]}–${x.reps[1]}${x.seg?' s':''}`:''}</small></span>${e.propio?'<span class="pill opc">Propio</span>':'<span class="pill local">✓</span>'}</div>`}).join('')}</div>`).join('')}</div>
        <div class="fila-btns" style="margin-top:14px;justify-content:flex-end">${ed?`<button class="btn btn-sec btn-peq" type="button" data-a="pgAnadir" ${ed.r.dias.length>=7?'disabled':''}>Añadir a “${esc(ed.r.nombre.slice(0,20))}”</button>`:''}<button class="btn btn-sec btn-peq" type="button" data-a="pgCopiar">${svg('copiar',2)}Al portapapeles</button><button class="btn btn-pri" type="button" data-a="pgCrear">${svg('check',2)}Crear rutina</button></div></div>`}
    </div></div>
   <section class="bloques-sec"><div class="cabecera" style="margin:34px 0 16px"><span class="sub">Bloques rápidos</span><h2>Piezas para pegar en cualquier día</h2>
     <p><span class="placa">Cópialos y usa «Pegar aquí» en el día que quieras de tu rutina. Se añaden al final, con sus series y repeticiones.</span></p></div>
    <div class="bloques">${BLOQUES.map((b,i)=>{const ejs=b.ejs.map(ejDeBloque).filter(Boolean);return `<article class="tarjeta bloque-r" style="--i:${i}"><img src="assets/ilustraciones/${b.ils}.webp" alt="" aria-hidden="true"><h3>${b.n}</h3><p class="tenue">${b.d}</p>
      <ul>${ejs.map(x=>`<li><span>${esc(CATID[x.id].n)}</span><b class="num">${x.series}×${x.reps[0]}–${x.reps[1]}${x.seg?' s':''}</b></li>`).join('')}</ul>
      <button class="btn btn-sec btn-peq" type="button" data-bloque="${i}">${svg('copiar',2)}Copiar bloque</button></article>`}).join('')}</div></section>`;
  const ta=$('#pgTxt');let tt=null;
  ta.oninput=()=>{textoPegar=ta.value;guardarLS('textoPegar',textoPegar);clearTimeout(tt);tt=setTimeout(()=>{const p=ta.selectionStart;pintarPegar();const n=$('#pgTxt');n.focus();n.setSelectionRange(p,p)},300)};
  const nom=$('#pgNom');if(nom)nom.oninput=()=>guardarLS('pgNom',nom.value);
  RC().onclick=e=>{const ej=e.target.closest('[data-ej]');if(ej){textoPegar=EJEMPLOS_PEGAR[+ej.dataset.ej][1];guardarLS('textoPegar',textoPegar);guardarLS('pgNom','');pintarPegar();return}
    const bl=e.target.closest('[data-bloque]');if(bl){const b=BLOQUES[+bl.dataset.bloque];copiarAlClip('ej',b.ejs.map(ejDeBloque).filter(Boolean),b.n);bl.innerHTML=svg('check',2)+'Copiado';bl.classList.add('copiado');return}
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='limpiarPg'){textoPegar='';guardarLS('textoPegar','');guardarLS('pgNom','');pintarPegar();return}
    if(!res)return;
    const nombre=($('#pgNom')?.value||'').trim()||'Rutina pegada';
    if(a==='pgCrear'){const r={id:uid(),nombre,creada:Date.now(),cfg:Object.assign({},CFG_PLAN,{dias:res.dias.length}),dias:res.dias};
      E.rutinas.push(r);if(!E.activa)E.activa=r.id;textoPegar='';guardarLS('textoPegar','');guardarLS('pgNom','');guardar();toast(`Rutina creada: ${nombre}`);celebrar();irSub('mis');pintarModulos()}
    if(a==='pgCopiar')copiarAlClip('rutina',{id:uid(),nombre,dias:res.dias,cfg:Object.assign({},CFG_PLAN,{dias:res.dias.length})},nombre);
    if(a==='pgAnadir'&&ed){const sitio=7-ed.r.dias.length;ed.r.dias.push(...res.dias.slice(0,sitio));if(ed.nueva)E.borrador=ed.r;textoPegar='';guardarLS('textoPegar','');guardar();toast('Días añadidos a tu rutina');irSub('crear')}
  };
}

/* Ctrl+V en Rutinas (fuera de un campo): lleva lo pegado a la pestaña Pegar */
document.addEventListener('paste',e=>{
  if(vistaActual!=='rutinas'||dlg.open||/input|textarea|select/i.test(document.activeElement?.tagName||''))return;
  const t=(e.clipboardData||window.clipboardData)?.getData('text')||'';if(!t.trim())return;e.preventDefault();
  const web=leerCodigoWeb(t);
  if(web){CLIP={tipo:web.tipo,datos:web.datos,nombre:web.nombre,t:Date.now()};guardarLS('clip',CLIP);pintarDock(true)}
  textoPegar=t;guardarLS('textoPegar',t);guardarLS('pgNom','');irSub('pegar');toast(web?'Código de Nefralis leído: también está en tu portapapeles':'Texto pegado: revisa la vista previa')});

/* confeti con los colores del acento (respeta el estilo de celebraciones) */
function celebrar(fx=.5,fy=.45,escala=1){const k=intensidad()*escala;if(!k)return;
  const cv=document.createElement('canvas');cv.className='confeti';cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);const g=cv.getContext('2d');
  const ac=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#4AA6C4';const cols=[ac,'#F4ECDD','#C9A96E',ac];
  const P=Array.from({length:Math.round(90*k)},()=>({x:innerWidth*fx,y:innerHeight*fy,vx:(Math.random()-.5)*14,vy:-Math.random()*13-4,r:Math.random()*6+3,a:Math.random()*6,va:(Math.random()-.5)*.4,c:cols[Math.floor(Math.random()*cols.length)],v:1}));
  const t0=performance.now();const paso=n=>{const dt=(n-t0)/1000;g.clearRect(0,0,cv.width,cv.height);
    P.forEach(p=>{p.vy+=.42;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;p.v=Math.max(0,1-dt/1.8);g.save();g.globalAlpha=p.v;g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);g.restore()});
    if(dt<1.9)requestAnimationFrame(paso);else cv.remove()};requestAnimationFrame(paso)}

pintarDock();
