/* ═════════════ Rutinas: asistente, editor, mis rutinas ═════════════ */
/* por el menú se entra siempre a pedir una rutina (o a la sesión a medias); al recargar se sigue donde se estaba */
let subRut=(()=>{try{return sessionStorage.subRut||'crear'}catch(e){return'crear'}})();
let iaSample=null;
const RC=()=>$('#rutContenido');
const TIT_RUT={planes:'Plantillas',pegar:'Pega tu rutina',mis:'Mis rutinas',entrenar:'Entrenar',historial:'Historial'};

function marcarSub(){const s=TIT_RUT[subRut]&&!['planes','pegar'].includes(subRut)?subRut:'crear';$$('#subRut button').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===s))}
function irSub(s){subRut=s;pasosAbiertos=false;try{sessionStorage.subRut=s}catch(e){}marcarSub();pintarRutinas();alaVista($('#subRut'))}
$('#subRut').onclick=e=>{const b=e.target.closest('button');if(b)irSub(b.dataset.s)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#rutinas"]');if(!a)return;subRut=E.enCurso?'entrenar':'crear';pasosAbiertos=false;try{sessionStorage.subRut=subRut}catch(e){}if(vistaActual==='rutinas'){marcarSub();pintarRutinas()}},true);
alEntrar.rutinas=()=>{marcarSub();pintarRutinas();alaVista($('#subRut'));if(rutBaja){rutBaja=false;setTimeout(()=>{if(hayPedido())bajarA('#rtRes')},120)}};
function pintarRutinas(){
  $('#cuentaRut').textContent=E.rutinas.length;$('#cuentaRut').hidden=!E.rutinas.length;
  if(vistaActual!=='rutinas')return;
  asegurarPropios();
  const ed=subRut==='crear'&&rutinaEnEdicion(),pide=subRut==='crear'&&!ed&&!pasosAbiertos;
  $('#v-rutinas').classList.toggle('en-sesion',subRut==='entrenar'&&!!E.enCurso);
  $('#salaRut').className=(pide?'hall':'sala')+' sala-rut';$('#rutPide').hidden=!pide;
  /* las pestañas aparecen cuando hay algo que ver en ellas: la primera vez solo se pregunta qué rutina quieres */
  $('#subRut').hidden=pide&&!E.rutinas.length&&!E.sesiones.length&&!E.enCurso;
  $('#h-rut').textContent=ed?(ed.nueva?'Tu rutina':'Editar rutina'):pasosAbiertos?'Tu rutina, paso a paso':TIT_RUT[subRut]||'¿Qué rutina quieres?';
  /* cada pestaña tiene su pieza: el hierro para crear, las manos para entrenar y el laurel para lo que ya has hecho */
  $$('#salaRut .pieza').forEach(i=>{const ve=i.dataset.de.split(' ').includes(subRut)&&!ed&&!(pasosAbiertos&&subRut==='crear');if(ve&&i.dataset.src){i.srcset=i.dataset.srcset;i.src=i.dataset.src;i.removeAttribute('data-src')}i.classList.toggle('ve',ve)});
  RC().onchange=null;
  ({crear:pintarCrear,pegar:pintarPegar,planes:pintarPlanes,mis:pintarMis,entrenar:pintarEntrenar,historial:pintarHistorial}[subRut]||pintarCrear)();
}
refrescos.push(pintarRutinas);

/* rutina que se está editando */
function rutinaEnEdicion(){
  if(E.editandoId){const r=E.rutinas.find(x=>x.id===E.editandoId);if(r)return{r,nueva:false};E.editandoId=null}
  if(E.borrador)return{r:E.borrador,nueva:true};
  return null;
}
function pintarCrear(){const ed=rutinaEnEdicion();ed?pintarEditor(ed):pasosAbiertos?pintarAsistente():pintarPide()}

/* ───────── asistente ───────── */
const CFG_DEF={objetivo:'hipertrofia',nivel:'inter',dias:4,diasSel:[0,1,3,4],minutos:60,material:'gym',pref:'mixto',molestias:[],prioridad:[],split:null,paso:0};
function cfgDe(c){const dias=Math.max(1,(c.diasSel||[]).length||c.dias||3);return{objetivo:c.objetivo,nivel:c.nivel,dias,diasSel:(c.diasSel||[]).length?[...c.diasSel]:DIAS_DEF[dias],minutos:c.minutos,material:c.material,reducir:c.reducir||'ejercicios',pref:c.pref||'mixto',molestias:[...(c.molestias||[])],prioridad:[...(c.prioridad||[])],foco:dias<3&&FOCOS[c.foco]?c.foco:'',split:(SPLITS[dias]||[]).some(s=>s.id===c.split)?c.split:splitRecomendado({...c,dias})}}
function vistaPrevia(c){
  const r=generarRutina(cfgDe(c)),a=analizar(r);
  return `<div class="tarjeta previa"><span class="previa-etq">Vista previa</span>
    <h3 aria-level="2">${esc(r.nombre)}</h3>
    <div class="ts-semana mini">${DIAS_SEM.map((d,i)=>{const dd=r.dias.find(x=>x.dia===i);return `<div class="${dd?'d-plan d-hecho':''}"${dd?` title="${esc(dd.nombre)}"`:''}><span>${d}</span><i></i></div>`}).join('')}</div>
    <div class="kpis"><div><b>${a.series}</b><span>series / semana</span></div><div><b>≈ ${a.media}</b><span>min por sesión</span></div></div>
    ${htmlRecortePrevia(r,c)}
</div>`;   /* v8.1: sin muñecos ni lista: los días y dos cifras bastan */
}
/* Dosier §04: «No cabe todo en 30 minutos. ¿Qué prefieres reducir?» antes de crear la rutina. */
function htmlRecortePrevia(r,c){
  const rec=r.recorte;if(!rec||!c.paso||c.minutos>=60&&rec.dias.every(d=>d.cabe))return'';
  // el tiempo más corto en el que ya cabe lo que queda (si recortando no llega); si llega, el que evita recortar
  const noCabe=rec.dias.filter(d=>!d.cabe),objetivo=noCabe.length?Math.max(...noCabe.map(d=>d.despues)):Math.max(...rec.dias.map(d=>d.antes));
  const mas=[45,60,75,90].find(m=>m>rec.minutos&&m>=objetivo)||null;
  return`<div class="recorte" role="group" aria-label="Qué reducir para que quepa">
    <p><b>No cabe todo en ${rec.minutos} minutos.</b> ¿Qué prefieres reducir?</p>
    <div class="chips">${Object.entries(REDUCIR).map(([k,n])=>`<button type="button" class="chip" data-g="reducir" data-v="${k}" aria-pressed="${rec.modo===k}">${n}</button>`).join('')}${mas?`<button type="button" class="chip chip-mas" data-g="minutos" data-v="${mas}">Mejor ${mas} min</button>`:''}</div>
    <p class="nota">${esc(textoRecorte(rec))}</p></div>`;
}
function pintarAsistente(){
  const c=E.asistente=Object.assign({},CFG_DEF,E.asistente||{});
  if(!Array.isArray(c.diasSel))c.diasSel=[...(DIAS_DEF[c.dias]||[])];
  const pasos=['Objetivo','Semana','Material','Cuidados','Reparto'];
  const op=(grupo,obj,sel)=>Object.entries(obj).map(([k,v])=>`<button type="button" class="opcion" data-g="${grupo}" data-v="${k}" aria-pressed="${sel===k}"><b>${v.n}</b><span>${v.d}</span></button>`).join('');
  let cuerpo='';
  if(c.paso===0)cuerpo=`
    <div class="pregunta"><h3 aria-level="2">¿Qué buscas ahora mismo?</h3><div class="opciones">${op('objetivo',OBJETIVOS,c.objetivo)}</div></div>
    <div class="pregunta"><h3 aria-level="2">¿Cuánto llevas entrenando?</h3><div class="opciones">${op('nivel',NIVELES,c.nivel)}</div></div>`;
  if(c.paso===1)cuerpo=`
    <div class="pregunta"><h3 aria-level="2">¿Qué días puedes entrenar?</h3>
      <div class="dias-sel semana-sel">${DIAS_LARGO.map((n,i)=>`<button type="button" data-g="dia" data-v="${i}" aria-pressed="${c.diasSel.includes(i)}" aria-label="${n}"><b>${DIAS_SEM[i]}</b><small>${n.slice(0,3)}</small></button>`).join('')}</div>
      <p class="nota">${c.diasSel.length} ${c.diasSel.length===1?'día':'días'} por semana.${c.diasSel.length===7?' Siete días seguidos no dejan descanso: el asistente usará seis.':''}${(()=>{const s=[...c.diasSel].sort((a,b)=>a-b);for(let i=0;i<s.length-2;i++)if(s[i+2]-s[i]===2)return ' Tienes tres días seguidos: si puedes, separa uno.';return ''})()}</p></div>
    <div class="pregunta"><h3 aria-level="2">¿Cuánto tiempo por sesión?</h3><div class="chips">${MINUTOS.map(m=>`<button type="button" class="chip" data-g="minutos" data-v="${m}" aria-pressed="${c.minutos===m}">${m} min</button>`).join('')}</div></div>`;
  if(c.paso===2)cuerpo=`<div class="pregunta"><h3 aria-level="2">¿Con qué material cuentas?</h3><div class="opciones">${op('material',MATERIALES,c.material)}</div></div>
    ${c.material==='gym'?`<div class="pregunta"><h3 aria-level="2">¿Qué prefieres?</h3><div class="opciones">${op('pref',PREF,c.pref)}</div></div>`:''}`;
  if(c.paso===3)cuerpo=`<div class="pregunta"><h3 aria-level="2">¿Alguna zona que te moleste?</h3><p>Se evitan los ejercicios que suelen molestar ahí. Si duele, consulta a un fisioterapeuta.</p>
      <div class="chips">${Object.entries(MOLESTIAS).map(([k,n])=>`<button type="button" class="chip" data-g="molestias" data-v="${k}" aria-pressed="${c.molestias.includes(k)}">${n}</button>`).join('')}</div></div>
    ${c.foco?'':`<div class="pregunta"><h3 aria-level="2">¿Priorizar algún grupo?</h3><p>Hasta dos. Suma un ejercicio de ese grupo dos días por semana.</p>
      <div class="chips">${GRUPOS.map(g=>`<button type="button" class="chip" data-g="prioridad" data-v="${g}" aria-pressed="${c.prioridad.includes(g)}"><img src="assets/musculos/${ICONO_GRUPO[g]}.webp" alt="">${g}</button>`).join('')}</div></div>`}`;
  if(c.paso===4){
    const cf=cfgDe(c),l=SPLITS[cf.dias]||[],rec=splitRecomendado(cf);if(!c.split||!l.some(s=>s.id===c.split))c.split=rec;
    cuerpo=`<div class="pregunta"><h3 aria-level="2">¿Cómo repartimos tus ${cf.dias} ${cf.dias===1?'día':'días'}?</h3>
      <div class="splits">${cf.foco?`<button type="button" class="split" data-g="foco" data-v="${cf.foco}" aria-pressed="true"><h4>${FOCOS[cf.foco].n}</h4><p>Una sesión para esa zona.</p></button>`:''}${l.map(s=>`<button type="button" class="split" data-g="split" data-v="${s.id}" aria-pressed="${!cf.foco&&c.split===s.id}">${s.id===rec&&!cf.foco?'<span class="rec">Recomendado</span>':''}<h4>${s.n}</h4>
        <span class="dias-mini">${s.d.map((k,i)=>`<i>${cf.diasSel[i]!=null?DIAS_SEM[[...cf.diasSel].sort((a,b)=>a-b)[i]]+' · ':''}${PLANTILLA_DIA[k].n}</i>`).join('')}</span><p>${s.p}</p></button>`).join('')}</div></div>`;
  }
  RC().innerHTML=`<div class="pasos-asis">${pasos.map((p,i)=>`<button type="button" data-paso="${i}" class="${i===c.paso?'on':i<c.paso?'hecho':''}"${i===c.paso?' aria-current="step"':''}><i>${i+1}</i>${p}</button>`).join('')}</div>
   <div class="asis-grid"><div class="tarjeta asis">${cuerpo}
    <div class="asis-pie"><div class="fila-btns">${c.paso>0?'<button class="btn btn-sec" type="button" data-a="atras">Atrás</button>':''}</div>
     <div class="fila-btns">${c.paso<4?'<button class="link-btn" type="button" data-a="saltar">Ver la rutina</button>':''}${c.paso<4?'<button class="btn btn-pri" type="button" data-a="sig">Siguiente</button>':'<button class="btn btn-pri" type="button" data-a="generar">Ver mi rutina</button>'}</div></div>
   </div><aside class="asis-previa">${vistaPrevia(c)}</aside></div>`;
  RC().onclick=e=>{
    const p=e.target.closest('[data-paso]');if(p){c.paso=+p.dataset.paso;guardar();pintarAsistente();return}
    const b=e.target.closest('[data-g],[data-a]');if(!b)return;
    if(b.dataset.g){const g=b.dataset.g,v=b.dataset.v;
      if(g==='prioridad'){const i=c.prioridad.indexOf(v);if(i>=0)c.prioridad.splice(i,1);else{if(c.prioridad.length>=2)c.prioridad.shift();c.prioridad.push(v)}}
      else if(g==='molestias'){const i=c.molestias.indexOf(v);if(i>=0)c.molestias.splice(i,1);else c.molestias.push(v)}
      else if(g==='dia'){const n=+v,i=c.diasSel.indexOf(n);if(i>=0){if(c.diasSel.length>1)c.diasSel.splice(i,1)}else{c.diasSel.push(n);if(c.diasSel.length>6){c.diasSel.sort((a,b)=>a-b);toast('Seis días como mucho: dejamos uno de descanso');c.diasSel.splice(c.diasSel.indexOf(n===6?5:6),1)}}c.diasSel.sort((a,b)=>a-b);c.dias=c.diasSel.length;c.split=null;if(c.foco&&c.dias>2){c.prioridad=FOCOS[c.foco].g.slice(0,2);c.foco=''}}
      else{c[g]=g==='minutos'?+v:v;if(g==='split')c.foco=''}
      guardar();const y=scrollY;pintarAsistente();scrollTo(0,y);return}
    const a=b.dataset.a;
    if(a==='planes'){irSub('planes');return}
    if(a==='atras')c.paso=Math.max(0,c.paso-1);
    if(a==='sig')c.paso=Math.min(4,c.paso+1);
    if(a==='saltar'||a==='generar'){crearDesdeCfg(c);return}
    guardar();pintarAsistente();
  };
}
/* el paso a paso acaba en el mismo sitio que el campo: la rutina a la vista, para guardarla o retocarla */
function crearDesdeCfg(c){
  aMano=Object.fromEntries(['objetivo','nivel','dias','diasSel','minutos','material','reducir','pref','molestias','prioridad','split','foco'].filter(k=>c[k]!=null).map(k=>[k,c[k]]));
  guardarLS('pedidoMano',aMano);E.asistente=Object.assign({},c,{paso:0});pasosAbiertos=false;guardar();
  if(vistaActual!=='rutinas')location.hash='rutinas';
  irSub('crear');scrollTo({top:0,behavior:'auto'});
}

/* ───────── editor ───────── */
const REPS_OP=[[3,5],[4,6],[5,8],[6,8],[6,10],[8,10],[8,12],[10,12],[10,15],[12,15],[12,20],[15,20],[15,25],[5,10]];
const SEG_OP=[[20,30],[30,45],[45,60]];
const RIR_OP=['0','0–1','0–2','1–2','1–3','2','2–3','3','3–4'];
const DESC_OP=[45,60,75,90,120,150,180,210,240];
/* un tiempo de trabajo, dicho como se dice: «40 s», «90 s», «5 min», «2 min 30 s» */
const tLargo=s=>s<60||s%60&&s<120?`${s} s`:`${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`;
const rondasTxt=x=>`${x.series>1?x.series+' × ':''}${tLargo(x.trab||60)}`;
const tDesc=s=>s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:`${s} s`;
const PILA_ED={};
/* WEB-03 (dosier §16): cómo estaba cada rutina guardada al abrirla, para «Descartar cambios». Solo en esta pestaña. */
const ORIG_ED={};
/* en el móvil el editor enseña un día cada vez */
let diaEd=0,diasEd='';
function pintarEditor({r,nueva}){
  if(diasEd.split('|')[0]!==r.id)diaEd=0;else if(+diasEd.split('|')[1]<r.dias.length)diaEd=r.dias.length-1;diaEd=Math.min(diaEd,Math.max(0,r.dias.length-1));diasEd=r.id+'|'+r.dias.length;
  const a=analizar(r),cfg=r.cfg||{};const antes=JSON.stringify(r);const pila=PILA_ED[r.id]||(PILA_ED[r.id]=[]);
  const TRAB_OP=[30,45,60,90,120,150,180],novato=cfg.nivel==='princ';   /* el RIR, solo a quien ya entrena */
  const filaEj=(x,i,d)=>{const e=CATID[x.id]||{n:x.id,m:'Pecho'};const ops=(x.seg?SEG_OP:REPS_OP).slice();
    if(!ops.some(o=>o[0]===x.reps[0]&&o[1]===x.reps[1]))ops.push(x.reps);
    const cab=`<img src="${icono(e.m)}" alt="" width="44" height="44" loading="lazy">
      <div style="min-width:0"><div class="nombre"><button type="button" data-a="ficha">${esc(e.n)}</button>${e.propio?'<span class="rol">Propio</span>':d.tiempos||novato?'':`<span class="rol ${x.rol}">${{P:'Principal',S:'Secundario',A:'Accesorio'}[x.rol]||'Accesorio'}</span>`}</div>`;
    const acc=`<div class="ej-acc">
       <button class="ej-txt" type="button" data-a="swap" aria-label="${esc('Cambiar '+e.n)}">Cambiar</button><button class="ej-txt" type="button" data-a="del" aria-label="${esc('Quitar '+e.n)}">Quitar</button>
       <button class="icon-btn peq" type="button" data-a="up" aria-label="Subir" ${i===0?'disabled':''}>${svg('arriba',2)}</button>
       <button class="icon-btn peq" type="button" data-a="down" aria-label="Bajar" ${i===d.ejs.length-1?'disabled':''}>${svg('abajo',2)}</button>
       <button class="icon-btn peq" type="button" data-a="copiarEj" aria-label="Copiar ejercicio" title="Copiar">${svg('copiar',2)}</button></div>`;
    if(d.tiempos){const tr=x.trab||60;const tops=TRAB_OP.includes(tr)?TRAB_OP:[...TRAB_OP,tr].sort((a,b)=>a-b);
      return `<div class="ej" data-u="${x.u}" draggable="true">${cab}<div class="pres">
        <span class="contador" aria-label="Rondas"><button type="button" data-a="s-" aria-label="Quitar una ronda">−</button><span class="num">${x.series}</span><button type="button" data-a="s+" aria-label="Añadir una ronda">+</button></span><span>${x.series===1?'ronda':'rondas'}</span>
        <label class="sr" for="t-${x.u}">Trabajo</label><select class="mini" id="t-${x.u}" data-c="trab">${tops.map(o=>`<option value="${o}" ${o===tr?'selected':''}>${tLargo(o)}</option>`).join('')}</select><span>trabajo</span>
        <label class="sr" for="d-${x.u}">Descanso</label><select class="mini" id="d-${x.u}" data-c="desc">${[15,20,30,45,60,90,120].map(o=>`<option value="${o}" ${o===x.desc?'selected':''}>${tLargo(o)}</option>`).join('')}</select><span>descanso</span>
       </div></div>${acc}</div>`}
    const prev=d.ejs[i-1];const letra=x.ss||prev?.ss?String.fromCharCode(65+d.ejs.slice(0,i+1).filter((y,k)=>!(d.ejs[k-1]?.ss)).length-1)+(prev?.ss?'2':'1'):'';
    return `<div class="ej ${x.ss?'ss-ini':''} ${prev?.ss?'ss-fin':''}" data-u="${x.u}" draggable="true">
      ${letra?`<span class="ss-letra" title="Superserie">${letra}</span>`:''}${cab}
       <div class="pres">
        <span class="contador" aria-label="Series"><button type="button" data-a="s-" aria-label="Quitar una serie">−</button><span class="num">${x.series}</span><button type="button" data-a="s+" aria-label="Añadir una serie">+</button></span><span>series</span>
        <label class="sr" for="r-${x.u}">Repeticiones</label><select class="mini" id="r-${x.u}" data-c="reps">${ops.map(o=>`<option value="${o[0]}-${o[1]}" ${o[0]===x.reps[0]&&o[1]===x.reps[1]?'selected':''}>${o[0]===o[1]?o[0]:o[0]+'–'+o[1]}${x.seg?' s':''}</option>`).join('')}</select>${x.seg?'':'<span>reps</span>'}
        ${novato?'':`<label class="sr" for="i-${x.u}">RIR</label><select class="mini" id="i-${x.u}" data-c="rir">${RIR_OP.map(o=>`<option ${o===x.rir?'selected':''}>${o}</option>`).join('')}</select><span>RIR</span>`}
        <label class="sr" for="d-${x.u}">Descanso</label><select class="mini" id="d-${x.u}" data-c="desc">${(DESC_OP.includes(x.desc)||!x.desc?DESC_OP:[...DESC_OP,x.desc].sort((p,q)=>p-q)).map(o=>`<option value="${o}" ${o===x.desc?'selected':''}>${tDesc(o)}</option>`).join('')}</select><span>descanso</span>
       </div><label class="sr" for="ind-${x.u}">Indicación</label><input class="indicacion" id="ind-${x.u}" data-c="ind" value="${esc(enCampo(x.ind||''))}" maxlength="80" placeholder="Añadir nota: agarre, tempo, pausa…"></div>
      <div class="ej-acc">
       <button class="ej-txt" type="button" data-a="swap" aria-label="${esc('Cambiar '+e.n)}">Cambiar</button><button class="ej-txt" type="button" data-a="del" aria-label="${esc('Quitar '+e.n)}">Quitar</button>
       <button class="icon-btn peq" type="button" data-a="up" aria-label="Subir" ${i===0?'disabled':''}>${svg('arriba',2)}</button>
       <button class="icon-btn peq" type="button" data-a="down" aria-label="Bajar" ${i===d.ejs.length-1?'disabled':''}>${svg('abajo',2)}</button>
       <button class="icon-btn peq ${x.ss?'activo':''}" type="button" data-a="ss" aria-pressed="${!!x.ss}" aria-label="Superserie con el siguiente" title="Superserie con el siguiente" ${i===d.ejs.length-1?'disabled':''}>${svg('enlace',2)}</button>
       <button class="icon-btn peq" type="button" data-a="copiarEj" aria-label="Copiar ejercicio" title="Copiar">${svg('copiar',2)}</button></div></div>`};
  const sem=Array.from({length:7},(_,i)=>{const d=r.dias.find(x=>x.dia===i);return `<div>${DIAS_SEM[i]}<span class="${d?'on':''}" title="${d?esc(d.nombre):'Descanso'}">${d?esc(d.nombre.split(' ')[0].slice(0,6)):''}</span></div>`}).join('');
  const volHtml=GRUPOS.map(g=>{const v=a.vol[g],[lo,hi]=rangoGrupo(cfg,g),max=Math.max(hi*1.4,24),est=v<lo?'bajo':v>hi?'alto':'';
    return `<div class="vol"><span>${g}</span><span class="pista"><span class="rango" style="left:${lo/max*100}%;width:${(hi-lo)/max*100}%"></span><span class="relleno ${est}" style="width:${Math.min(v/max,1)*100}%"></span></span><b>${fmt(v,v%1?1:0)}</b></div>`}).join('');
  const tot=a.empuje+a.tiron||1,tot2=a.sup+a.inf||1,soloTiempos=r.dias.length>0&&r.dias.every(d=>d.tiempos);
  RC().innerHTML=`
   <div class="editor-cab"><div class="ed-nom"><label class="sr" for="nomRut">Nombre de la rutina</label><input class="titulo-rutina" id="nomRut" value="${esc(enCampo(r.nombre))}" maxlength="60"></div>
    <div class="fila-btns"><button class="btn btn-sec btn-peq" type="button" data-a="deshacer" ${pila.length?'':'disabled'} title="Deshacer (Ctrl+Z)">${svg('deshacer',2)}Deshacer</button>${nueva?`<button class="btn btn-sec btn-peq" type="button" data-a="nueva">Empezar de nuevo</button><button class="btn btn-pri" type="button" data-a="guardarR">${svg('check',2)}Guardar rutina</button>`:`<span class="estado-guardado"></span><button class="btn btn-sec btn-peq" type="button" data-a="enviarEd">${svg('enlace',2)}Enviar</button><button class="btn btn-sec btn-peq" type="button" data-a="aApp">${svg('copiar',2)}A la app</button>${ORIG_ED[r.id]&&ORIG_ED[r.id]!==JSON.stringify(r)?'<button class="btn btn-sec btn-peq" type="button" data-a="descartarEd">Descartar cambios</button>':''}<button class="btn btn-pri btn-peq" type="button" data-a="cerrarEd">Hecho</button>`}</div></div>
   ${cfg.objetivo&&!r.origen?`<div class="fila-btns ed-cfg"><span class="pill acc">${OBJETIVOS[cfg.objetivo]?.n||''}</span><span class="pill">${NIVELES[cfg.nivel]?.n||''}</span><span class="pill">${MATERIALES[cfg.material]?.n||''}</span><span class="pill">${cfg.minutos||'—'} min/sesión</span></div>`:''}
   <div class="editor">
    <div class="dias-editor">
     ${r.dias.length>1?`<div class="dias-tabs" role="tablist" aria-label="Día">${r.dias.map((d,di)=>`<button type="button" role="tab" data-dia="${di}" aria-selected="${di===diaEd}">${esc(d.nombre)}</button>`).join('')}</div>`:''}
     ${r.dias.map((d,di)=>`<div class="dia${di===diaEd?' vis':''}" data-d="${d.id}">
       <div class="dia-cab"><label class="sr" for="dn-${d.id}">Nombre del día</label><input id="dn-${d.id}" data-c="dnombre" value="${esc(enCampo(d.nombre))}" maxlength="30">
        <span class="meta"><label class="sr" for="ds-${d.id}">Día de la semana</label><select id="ds-${d.id}" data-c="dsem"><option value="">Sin día</option>${DIAS_LARGO.map((n,i)=>`<option value="${i}" ${d.dia===i?'selected':''}>${n}</option>`).join('')}</select>
        ${d.tiempos?'<span class="pill opc">Por tiempos</span>':''}<span class="num">≈ ${a.mins[di]} min</span>${d.tiempos?'':`<span class="num">${d.ejs.reduce((s,x)=>s+x.series,0)} series</span>`}${r.dias.length>1?`<span class="dia-orden"><button class="icon-btn peq" type="button" data-a="diaUp" aria-label="Subir «${esc(d.nombre)}»" title="Subir el día" ${di===0?'disabled':''}>${svg('arriba',2)}</button><button class="icon-btn peq" type="button" data-a="diaDown" aria-label="Bajar «${esc(d.nombre)}»" title="Bajar el día" ${di===r.dias.length-1?'disabled':''}>${svg('abajo',2)}</button><button class="icon-btn peq" type="button" data-a="delDia" aria-label="Quitar «${esc(d.nombre)}»" title="Quitar el día">${svg('borrar',2)}</button></span>`:''}</span></div>
       <label class="sr" for="dno-${d.id}">Nota del día</label><input class="nota-dia" id="dno-${d.id}" data-c="dnota" value="${esc(enCampo(d.nota||''))}" maxlength="200" placeholder="Nota del día">
       <div class="ejs">${d.ejs.map((x,i)=>filaEj(x,i,d)).join('')||'<p class="tenue" style="padding:16px">Sin ejercicios. Añade el primero.</p>'}</div>
       <div class="dia-pie"><button class="btn btn-sec btn-peq" type="button" data-a="add">${svg('mas',2)}Añadir ejercicio</button>
        <div class="fila-btns">${d.ejs.some(x=>x.slot)?'<button class="link-btn" type="button" data-a="variar" title="Cambia cada ejercicio por otro del mismo patrón">Variar ejercicios</button>':''}${botonPegarAqui(d)}<button class="link-btn" type="button" data-a="copiarDia">Copiar día</button><button class="link-btn" type="button" data-a="dupDia">Duplicar día</button></div></div>
      </div>`).join('')}
     <div class="fila-btns">${botonPegarDia(r)}<button class="btn btn-sec" type="button" data-a="addDia" ${r.dias.length>=7?'disabled':''}>${svg('mas',2)}Añadir día</button><button class="btn btn-sec" type="button" data-a="addDiaT" ${r.dias.length>=7?'disabled':''}>${svg('reloj',2)}Añadir día por tiempos</button></div>
     <p class="nota">Arrastra para reordenar, también entre días.${soloTiempos?'':(novato?'':' RIR son las repeticiones que te guardas antes de no poder más.')+' El eslabón une dos ejercicios seguidos, sin descanso (superserie).'}</p>
    </div>
    <aside class="analisis" aria-label="Análisis de la rutina">
     <div class="an-parte"><span class="sub">Tu semana</span>
      <div class="semana">${sem}</div>
      <div class="kpis"><div><b>${r.dias.length}</b><span>${r.dias.length===1?'día':'días'}</span></div>${soloTiempos?'':`<div><b>${a.series}</b><span>series / semana</span></div>`}<div><b>≈ ${a.media}</b><span>min por sesión</span></div><div><b>${r.dias.reduce((s,d)=>s+d.ejs.length,0)}</b><span>ejercicios</span></div></div></div>
     ${soloTiempos?'':`${tarjetaMeso(r)}
     <div class="an-parte"><span class="sub">Series por músculo</span>
      ${mapaSVG({valores:valoresDeGrupos(a.vol,(rangoGrupo(cfg,'Pecho')[1]||16))})}<div class="vol-lista">${volHtml}</div>
      <div class="leyenda"><span><i style="border:1px dashed rgba(232,234,236,.5)"></i>rango</span><span><i style="background:#7d8590"></i>bajo</span><span><i style="background:var(--accent)"></i>en rango</span><span><i style="background:var(--warn)"></i>alto</span></div></div>
     <div class="an-parte"><span class="sub">Equilibrio</span>
      <div class="balanza"><div class="barra"><i style="width:${a.empuje/tot*100}%;background:var(--accent)"></i><i style="width:${a.tiron/tot*100}%;background:var(--sepia)"></i></div><div class="etqs"><span>Empuje ${fmt(a.empuje,0)}</span><span>Tirón ${fmt(a.tiron,0)}</span></div></div>
      <div class="balanza"><div class="barra"><i style="width:${a.sup/tot2*100}%;background:var(--accent)"></i><i style="width:${a.inf/tot2*100}%;background:#7d8590"></i></div><div class="etqs"><span>Tren superior ${a.sup}</span><span>Pierna ${a.inf}</span></div></div>
      <ul class="consejos">${consejos(r,a).map(([c,t])=>`<li class="${c}">${t}</li>`).join('')}</ul>
      ${iaSample?`<button class="btn btn-sec btn-peq" type="button" data-a="ia" style="margin-top:14px;width:100%">${svg('ia',2)}Pedir opinión a la IA</button>`:''}
     </div>`}
    </aside>
   </div>`;
  $$('[data-dia]',RC()).forEach(b=>b.onclick=()=>{diaEd=+b.dataset.dia;$$('[data-dia]',RC()).forEach(x=>x.setAttribute('aria-selected',x===b));$$('.dias-editor>.dia',RC()).forEach((d,i)=>d.classList.toggle('vis',i===diaEd))});alaVista($('.dias-tabs',RC()));
  pintarEstadoGuardado();
  const cambiado=()=>{pila.push(antes);if(pila.length>40)pila.shift();if(nueva)E.borrador=r;guardar();pintarEditor({r,nueva})};
  const deshacer=()=>{const p=pila.pop();if(!p)return;const prev=JSON.parse(p);Object.keys(r).forEach(k=>delete r[k]);Object.assign(r,prev);asegurarPropios();if(nueva)E.borrador=r;guardar();pintarEditor({r,nueva});toast('Deshecho')};
  document.onkeydown=e=>{if(vistaActual==='rutinas'&&subRut==='crear'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/input|textarea|select/i.test(document.activeElement?.tagName||'')&&!dlg.open){e.preventDefault();deshacer()}};
  /* arrastrar y soltar */
  let arr=null;
  RC().ondragstart=e=>{const row=e.target.closest?.('.ej[data-u]');if(!row)return;const {d,i}=ejDe(row);arr={d,i};row.classList.add('arrastrando');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',row.dataset.u)}catch(err){}};
  RC().ondragend=()=>{$$('.arrastrando,.soltar-antes,.soltar-despues',RC()).forEach(el=>el.classList.remove('arrastrando','soltar-antes','soltar-despues'))};
  RC().ondragover=e=>{if(!arr)return;const row=e.target.closest('.ej[data-u]'),cont=e.target.closest('.dia');if(!cont)return;e.preventDefault();
    $$('.soltar-antes,.soltar-despues',RC()).forEach(el=>el.classList.remove('soltar-antes','soltar-despues'));
    if(row){const rc=row.getBoundingClientRect();row.classList.add(e.clientY<rc.top+rc.height/2?'soltar-antes':'soltar-despues')}};
  RC().ondrop=e=>{if(!arr)return;e.preventDefault();const cont=e.target.closest('.dia');if(!cont){arr=null;return}
    const dd=r.dias.find(x=>x.id===cont.dataset.d);const row=e.target.closest('.ej[data-u]');let j=dd.ejs.length;
    if(row){const {i}=ejDe(row);const rc=row.getBoundingClientRect();j=i+(e.clientY<rc.top+rc.height/2?0:1)}
    const [x]=arr.d.ejs.splice(arr.i,1);if(arr.d===dd&&arr.i<j)j--;
    if(dd.tiempos!==arr.d.tiempos&&!(CATID[x.id]?.box||CATID[x.id]?.t==='ISOMETRICO')){arr.d.ejs.splice(arr.i,0,x);arr=null;toast('Ese ejercicio no va en un día por tiempos');pintarEditor({r,nueva});return}
    if(dd.tiempos&&!x.trab){x.trab=CATID[x.id]?.box?.tr||60;x.seg=true;x.reps=[x.trab,x.trab]}
    delete x.ss;dd.ejs.splice(j,0,x);arr=null;cambiado()};
  const ejDe=el=>{const d=r.dias.find(x=>x.id===el.closest('[data-d]')?.dataset.d);const u=el.closest('[data-u]')?.dataset.u;return{d,i:d?d.ejs.findIndex(x=>x.u===u):-1}};
  $('#nomRut').oninput=e=>{r.nombre=e.target.value||'Mi rutina';if(nueva)E.borrador=r;guardar()};
  RC().onchange=e=>{const el=e.target,c=el.dataset.c;if(!c)return;const {d,i}=ejDe(el);if(!d)return;
    if(c==='dnombre'){d.nombre=el.value||'Día';guardar();return}
    if(c==='dnota'){d.nota=el.value.slice(0,200);if(!d.nota)delete d.nota;guardar();return}
    if(c==='dsem'){const viejo=d.dia;d.dia=el.value===''?null:+el.value;
      // Si ese día de la semana ya era de otro, se intercambian: el otro pasa al que tenía este (antes se quedaba sin día).
      const otro=d.dia!=null&&r.dias.find(o=>o!==d&&o.dia===d.dia);
      if(otro){otro.dia=viejo;toast(viejo!=null?`Intercambiados: «${otro.nombre}» pasa al ${DIAS_LARGO[viejo].toLowerCase()}`:`«${otro.nombre}» se queda sin día de la semana`)}
      cambiado();return}
    const x=d.ejs[i];if(!x)return;
    if(c==='ind'){x.ind=el.value.trim().slice(0,80);if(!x.ind)delete x.ind;guardar();return}
    if(c==='reps'){const [lo,hi]=el.value.split('-').map(Number);x.reps=[lo,hi]}
    if(c==='rir')x.rir=el.value;
    if(c==='desc')x.desc=+el.value;
    if(c==='trab'){x.trab=+el.value;x.reps=[x.trab,x.trab]}
    cambiado();
  };
  RC().onclick=e=>{const z=e.target.closest('[data-musculo]');if(z){filtrarMusculo(z.dataset.musculo);return}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const {d,i}=ejDe(b);if(clipEditor(a,r,d,i,cambiado))return;
    if(a==='nueva'){confirmar('Empezar de nuevo','Se descarta esta rutina sin guardar.',()=>{E.borrador=null;guardar();pintarRutinas()},'Descartar');return}
    if(a==='guardarR'){r.nombre=$('#nomRut').value.trim()||r.nombre;if(E.rutinas.some(x=>x.id===r.id)){E.borrador=null;guardar();irSub('mis');return}E.rutinas.push(r);E.activa=r.id;E.borrador=null;guardar();escribirPedido('');$('#rutQ').value='';toast('Rutina guardada. Pulsa «Entrenar» en el día que toque');irSub('mis');return}
    if(a==='cerrarEd'){delete ORIG_ED[r.id];E.editandoId=null;guardar();irSub('mis');return}
    if(a==='descartarEd'){const o=ORIG_ED[r.id];if(!o)return;
      confirmar('Descartar los cambios',`«${esc(r.nombre)}» vuelve a como estaba cuando la abriste. Lo que has cambiado desde entonces se pierde.`,()=>{
        const prev=JSON.parse(o);Object.keys(r).forEach(k=>delete r[k]);Object.assign(r,prev);asegurarPropios();
        delete ORIG_ED[r.id];PILA_ED[r.id]=[];E.editandoId=null;guardar();irSub('mis');toast('Cambios descartados')},'Descartar');return}
    if(a==='addDia'){const nd={id:uid(),nombre:'Día '+(r.dias.length+1),tipo:'FB',dia:null,ejs:[]};r.dias.push(nd);cambiado();return}
    if(a==='ia'){revisarConIA(r);return}
    if(a==='aApp'){pasarAApp(r);return}
    if(a==='deshacer'){deshacer();return}
    if(a==='addDiaT'){r.dias.push({id:uid(),nombre:'Intervalos',tipo:'FB',dia:null,ejs:[],tiempos:true});cambiado();return}
    if(a==='mesoIni'){r.meso={inicio:semanaDe(Date.now())};cambiado();toast('Bloque empezado: semana 1, adaptación');return}
    if(a==='mesoFin'){delete r.meso;cambiado();return}
    if(a==='enviarEd'){enviarRutina(r);return}
    if(!d)return;
    if(a==='variar'){const cf=Object.assign({},CFG_DEF,r.cfg||{});const usados=new Set(d.ejs.map(x=>x.id));let n=0;
      d.ejs.forEach(x=>{if(!x.slot)return;const ok=MATERIALES[cf.material]?.ok||(()=>true);const fuera=new Set((cf.molestias||[]).flatMap(m=>EVITAR[m]||[]));
        const alt=(SLOT[x.slot]||[]).map(id=>CATID[id]).filter(e=>e&&ok(e)&&!usados.has(e.id)&&!fuera.has(e.id));if(!alt.length)return;const e=alt[Math.floor(Math.random()*alt.length)];usados.delete(x.id);usados.add(e.id);x.id=e.id;n++});
      cambiado();toast(n?`${n} ejercicios cambiados por variantes`:'No hay variantes disponibles');return}
    if(a==='dupDia'){if(r.dias.length>=7){toast('Máximo siete días');return}const c=JSON.parse(JSON.stringify(d));c.id=uid();c.dia=null;c.nombre+=' (copia)';c.ejs.forEach(x=>x.u=uid());r.dias.splice(r.dias.indexOf(d)+1,0,c);cambiado();return}
    if(a==='diaUp'||a==='diaDown'){const k=r.dias.indexOf(d),j=k+(a==='diaUp'?-1:1);if(j<0||j>=r.dias.length)return;
      [r.dias[k],r.dias[j]]=[r.dias[j],r.dias[k]];cambiado();
      requestAnimationFrame(()=>{const b=$(`[data-d="${d.id}"] [data-a="${a}"]`,RC());(b&&!b.disabled?b:$(`[data-d="${d.id}"] [data-a="${a==='diaUp'?'diaDown':'diaUp'}"]`,RC()))?.focus()});return}
    if(a==='delDia'){confirmar('Quitar día',`Se quita “${esc(d.nombre)}” con sus ${d.ejs.length} ejercicios.`,()=>{r.dias.splice(r.dias.indexOf(d),1);cambiado()},'Quitar');return}
    if(a==='add'){elegirEjercicio({titulo:'Añadir ejercicio',cfg:r.cfg,tiempos:d.tiempos,alElegir:e2=>{const it=Object.assign({u:uid(),id:e2.id,rol:'A'},esquema(r.cfg||CFG_DEF,'A',e2));if(d.tiempos){it.trab=e2.box?.tr||60;it.desc=e2.box?.de||30;it.series=e2.box?.a||3;it.seg=true;it.reps=[it.trab,it.trab]}d.ejs.push(it);cambiado();toast('Añadido: '+e2.n)}});return}
    const x=d.ejs[i];if(!x)return;
    if(a==='ficha'){abrirFicha(x.id);return}
    if(a==='ss'){x.ss=!x.ss;if(!x.ss)delete x.ss;cambiado();return}
    if(a==='s-'){x.series=Math.max(1,x.series-1);cambiado();return}
    if(a==='s+'){x.series=Math.min(10,x.series+1);cambiado();return}
    if(a==='up'&&i>0){[d.ejs[i-1],d.ejs[i]]=[d.ejs[i],d.ejs[i-1]];cambiado();return}
    if(a==='down'&&i<d.ejs.length-1){[d.ejs[i+1],d.ejs[i]]=[d.ejs[i],d.ejs[i+1]];cambiado();return}
    if(a==='del'){const quitado=d.ejs.splice(i,1)[0];if(i>0&&d.ejs[i-1]?.ss&&!d.ejs[i])delete d.ejs[i-1].ss;cambiado();toast('Quitado: '+(CATID[quitado.id]?.n||'')+'. Puedes deshacerlo');return}
    if(a==='swap'){const act=CATID[x.id];elegirEjercicio({titulo:'Cambiar '+(act?.n||'ejercicio'),cfg:r.cfg,base:act,tiempos:d.tiempos,alElegir:e2=>{const tipoCambia=(act?.t)!==e2.t;x.id=e2.id;delete x.propio;if(d.tiempos){x.trab=e2.box?.tr||x.trab||60}else if(tipoCambia)Object.assign(x,esquema(r.cfg||CFG_DEF,x.rol,e2));else delete x.seg;cambiado();toast('Cambiado por '+e2.n)}});return}
  };
}

/* selector de ejercicios (para añadir o cambiar) */
function elegirEjercicio({titulo,cfg,base,alElegir,tiempos}){
  let soloMaterial=!!cfg?.material&&cfg.material!=='gym'&&!tiempos,q='',grupo=base?(base.box?'Boxeo':GRUPO_DE[base.m]||''):(tiempos?'Boxeo':'');
  const FUENTE=[...CAT,...Object.values(CATID).filter(e=>e.box)];
  const noVa=new Set((cfg?.molestias||[]).flatMap(m=>EVITAR[m]||[])),dif=DIFICIL[cfg?.nivel]||new Set();
  const c=abrirDialogo({titulo,cuerpo:`
    ${base?`<p class="tenue">Primero las variantes del mismo movimiento; después, otros ejercicios para ${esc(base.m.toLowerCase())}.</p>`:''}
    <div class="campos"><div class="campo busca"><label for="selQ">Buscar</label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="selQ" type="search" autocomplete="off" placeholder="Nombre del ejercicio"></div>
     <div class="campo"><label for="selG">Grupo</label><select id="selG"><option value="">Todos</option>${[...GRUPOS,'Boxeo'].map(g=>`<option ${g===grupo?'selected':''}>${g}</option>`).join('')}</select></div></div>
    ${cfg?.material&&cfg.material!=='gym'?`<label class="tenue" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="selMat" ${soloMaterial?'checked':''}> Solo con mi material (${MATERIALES[cfg.material].n.toLowerCase()})</label>`:''}
    <div class="lista-sel" id="selLista"></div>`});
  const pinta=()=>{
    let l=FUENTE.filter(e=>(!grupo||(grupo==='Boxeo'?!!e.box:GRUPO_DE[e.m]===grupo))&&(!soloMaterial||MATERIALES[cfg.material].ok(e))&&(q?norm(e.n).includes(norm(q)):!noVa.has(e.id)));
    if(base&&base.f)l.sort((a,b)=>(esFav(b.id)-esFav(a.id))||((b.f===base.f)-(a.f===base.f))||(dif.has(a.id)-dif.has(b.id))||((b.eq===base.eq)-(a.eq===base.eq))||((!b.b)-(!a.b))||a.n.localeCompare(b.n,'es'));else l.sort((a,b)=>(esFav(b.id)-esFav(a.id))||((!b.b)-(!a.b))||a.n.localeCompare(b.n,'es'));
    if(base)l=l.filter(e=>e.id!==base.id);
    $('#selLista',c).innerHTML=l.slice(0,80).map(e=>`<button type="button" data-id="${e.id}"><img src="${icono(e.m)}" alt="" loading="lazy"><span><b>${esc(e.n)}</b><br><small>${esFav(e.id)?'★ ':''}${esc(e.m)} · ${MATERIAL[e.eq]||''}${base&&e.f===base.f?' · mismo movimiento':''}${e.web?' · extra web':''}</small></span><span class="link-btn">Elegir</span></button>`).join('')||'<p class="tenue">Nada coincide. Prueba otra palabra o quita el filtro.</p>';
  };
  pinta();
  $('#selQ',c).oninput=e=>{q=e.target.value;pinta()};$('#selG',c).onchange=e=>{grupo=e.target.value;pinta()};
  const m=$('#selMat',c);if(m)m.onchange=e=>{soloMaterial=e.target.checked;pinta()};
  $('#selLista',c).onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;cerrarDialogo();alElegir(CATID[b.dataset.id])};
  setTimeout(()=>$('#selQ',c)?.focus(),60);
}

/* ───────── mis rutinas ───────── */
function pintarMis(){
  if(!E.rutinas.length){RC().innerHTML=`<div class="vacio"><h3 aria-level="2">Aún no tienes rutinas</h3><p>Di qué buscas y sale hecha, o parte de una plantilla.</p>
    <div class="fila-btns" style="justify-content:center"><button class="btn btn-pri" type="button" data-a="crear">Crear rutina</button><button class="btn btn-sec" type="button" data-a="planes">Ver plantillas</button><button class="btn btn-sec" type="button" data-a="importarTxt">Traer una rutina</button></div></div>`;
    RC().onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='crear')irSub('crear');if(a==='importar')$('#fileImport').click();if(a==='importarTxt')importarTexto();if(a==='planes')irSub('planes')};return}
  RC().innerHTML=`<div class="mis-cab"><span class="estado-guardado"></span>${botonPegarRutina()}<button class="btn btn-sec" type="button" data-a="importarTxt">Traer una rutina</button><button class="btn btn-pri" type="button" data-a="crear">Nueva rutina</button></div>
   <div class="lista-rutinas">${E.rutinas.map(r=>{const a=analizar(r),ss=E.sesiones.filter(s=>s.rutinaId===r.id),u=ss[ss.length-1];return `<article class="rutina-card" data-r="${r.id}">
     <div class="rut-cab"><h2>${esc(r.nombre)}</h2>${E.activa===r.id?'<span class="pill acc">Activa</span>':`<button class="link-btn" type="button" data-a="activa">Marcar activa</button>`}</div>
     ${avisoPlantilla(r)}${origenEnlace(r)}
     <div class="rut-cuerpo"><div class="dias-l">${r.dias.map(d=>`<button type="button" data-a="empezar" data-d="${d.id}"><span>${esc(d.nombre)}<small>${d.dia!=null?DIAS_LARGO[d.dia]+', ':''}${d.ejs.length} ejercicios</small></span><em>Entrenar</em></button>`).join('')}</div>
      <aside class="rut-lado"><div class="mapa-mini" aria-hidden="true">${mapaSVG({valores:valoresDeGrupos(a.vol,16)})}</div>
       <ul>${r.cfg?.objetivo&&!r.origen?`<li>${OBJETIVOS[r.cfg.objetivo].n}</li>`:''}<li><b>${a.series}</b> series por semana</li><li><b>≈ ${a.media}</b> min por sesión</li><li>${ss.length?`<b>${ss.length}</b> ${ss.length===1?'sesión hecha':'sesiones hechas'}`:'Sin estrenar todavía'}</li>${u?`<li>Última: ${new Date(u.fin).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})}</li>`:''}${r.meso?.inicio&&semanaMeso(r)<5?`<li>Bloque: semana ${semanaMeso(r)+1}</li>`:''}</ul></aside></div>
     <div class="rut-acc"><button class="btn btn-pri" type="button" data-a="app">Pasar a la app</button><button class="btn btn-sec" type="button" data-a="editar">Editar</button>${[['enviar','Compartir'],['exportar','Exportar'],['copiarRut','Copiar'],['duplicar','Duplicar'],['borrar','Eliminar']].map(([k,n])=>`<button class="discreto" type="button" data-a="${k}">${n}</button>`).join('')}</div>
    </article>`}).join('')}</div>`;
  pintarEstadoGuardado();
  RC().onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='crear'){E.editandoId=null;guardar();irSub('crear');scrollTo({top:0,behavior:'auto'});return}
    if(a==='importar'){$('#fileImport').click();return}
    if(a==='importarTxt'){importarTexto();return}
    if(a==='irPegar'){irSub('pegar');return}
    if(a==='pegarRut'){pegarRutinaClip();return}
    const r=E.rutinas.find(x=>x.id===b.closest('[data-r]')?.dataset.r);if(!r)return;
    if(a==='plCambio'){verCambioPlantilla(r);return}
    if(a==='activa'){E.activa=r.id;guardar();pintarMis();}
    if(a==='editar'){ORIG_ED[r.id]=JSON.stringify(r);E.editandoId=r.id;guardar();irSub('crear')}
    if(a==='empezar')empezarSesion(r,b.dataset.d);
    if(a==='duplicar'){const c=JSON.parse(JSON.stringify(r));c.id=uid();c.nombre+=' (copia)';c.creada=Date.now();c.dias.forEach(d=>{d.id=uid();d.ejs.forEach(x=>x.u=uid())});E.rutinas.push(c);guardar();pintarMis();toast('Rutina duplicada')}
    if(a==='borrar')confirmar('Eliminar rutina',`Se elimina “${esc(r.nombre)}”. Las sesiones que ya registraste se quedan en el historial.`,()=>{E.rutinas=E.rutinas.filter(x=>x!==r);if(E.activa===r.id)E.activa=E.rutinas[0]?.id||null;guardar();pintarMis();toast('Rutina eliminada')});
    if(a==='copiarRut'){copiarAlClip('rutina',r,r.nombre);return}
    if(a==='exportar')exportarRutina(r);
    if(a==='app')pasarAApp(r);
    if(a==='enviar'){enviarRutina(r);return}
  };
}

/* exportar e importar */
function rutinaATexto(r){
  const L=[`${r.nombre.toUpperCase()}`,`Creada con Nefralis${r.cfg?.objetivo?` · ${OBJETIVOS[r.cfg.objetivo].n} · ${NIVELES[r.cfg.nivel]?.n||''} · ${MATERIALES[r.cfg.material]?.n||''}`:''}`,''];
  r.dias.forEach(d=>{L.push(`■ ${d.nombre}${d.dia!=null?' ('+DIAS_LARGO[d.dia]+')':''} · ≈ ${minutosDia(d)} min`);
    d.ejs.forEach((x,i)=>{const e=CATID[x.id];L.push(d.tiempos?`  ${i+1}. ${e?e.n:x.id} — ${x.series} ${x.series===1?'ronda':'rondas'} · ${tLargo(x.trab||60)} trabajo · ${tLargo(x.desc)} descanso`:`  ${i+1}. ${e?e.n:x.id} — ${x.series} × ${x.reps[0]}–${x.reps[1]}${x.seg?' s':''} · RIR ${x.rir} · descanso ${tLargo(x.desc)}${x.ind?' · '+x.ind:''}`)});L.push('')});
  L.push('Progresión: cuando completes todas las series en lo alto del rango con el RIR previsto, sube el peso la siguiente sesión.','Don’t Be Afraid.');
  return L.join('\n');
}
function exportarRutina(r){
  const nombre=norm(r.nombre).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'rutina';
  const c=abrirDialogo({titulo:'Exportar rutina',cuerpo:`<p class="tenue">Elige el formato. El texto sirve para pasarla a la app o compartirla; el archivo .json se puede volver a importar aquí.</p>
    <pre class="codigo">${esc(rutinaATexto(r))}</pre>`,
    pie:`<button class="btn btn-sec btn-peq" type="button" data-x="app">${svg('copiar',2)}Para la app</button><button class="btn btn-sec btn-peq" type="button" data-x="copiar">${svg('copiar',2)}Copiar texto</button><button class="btn btn-sec btn-peq" type="button" data-x="txt">${svg('descargar',2)}.txt</button><button class="btn btn-pri btn-peq" type="button" data-x="json">${svg('descargar',2)}.json</button>`});
  c.onclick=e=>{const x=e.target.closest('[data-x]')?.dataset.x;if(!x)return;
    if(x==='app'){pasarAApp(r);return}
    if(x==='copiar')copiarTexto(rutinaATexto(r),'Rutina copiada');
    if(x==='txt')ofrecerArchivo(nombre+'.txt',rutinaATexto(r),'text/plain');
    if(x==='json')ofrecerArchivo(nombre+'.json',JSON.stringify({nefralis:'rutina',v:1,rutina:r},null,1),'application/json')};
}
$('#fileImport').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();
  fr.onload=()=>{try{const j=JSON.parse(fr.result);const r=j.rutina||j;if(!r||!Array.isArray(r.dias))throw 0;
      r.id=uid();r.dias.forEach(d=>{d.id=uid();(d.ejs||[]).forEach(x=>{if(!CATID[x.id]&&x.propio)registrarPropio(x.propio.n,x.propio.m,x.propio.t)});d.ejs=(d.ejs||[]).filter(x=>CATID[x.id]).map(x=>Object.assign({u:uid(),rol:'A',series:3,reps:[8,12],rir:'1–2',desc:90},x,{u:uid()}))});
      r.nombre=String(r.nombre||'Rutina importada').slice(0,60);E.rutinas.push(r);if(!E.activa)E.activa=r.id;guardar();toast('Rutina importada');irSub('mis')}
    catch(err){toast('Ese archivo no es una rutina de Nefralis')}};
  fr.readAsText(f);e.target.value=''};

/* revisión con IA (solo si el visor la ofrece) */
async function revisarConIA(r){
  if(!iaSample)return;
  const a=analizar(r),p=E.perfil;
  const c=abrirDialogo({titulo:'Opinión de la IA',cuerpo:`<p class="tenue" id="iaTxt">Leyendo tu rutina…</p><div id="iaRes"></div>`});
  const datos=`Perfil: ${p.sexo==='f'?'mujer':'hombre'}, ${p.edad} años, ${p.peso} kg. Objetivo: ${OBJETIVOS[r.cfg?.objetivo]?.n||'sin indicar'}. Nivel: ${NIVELES[r.cfg?.nivel]?.n||'sin indicar'}. Material: ${MATERIALES[r.cfg?.material]?.n||'sin indicar'}. Tiempo por sesión: ${r.cfg?.minutos||'?'} min.
Series semanales por grupo: ${GRUPOS.map(g=>g+' '+fmt(a.vol[g],1)).join(', ')}. Empuje ${a.empuje} / tirón ${a.tiron}.
Rutina:
${rutinaATexto(r)}`;
  const prompt=`Eres el revisor de rutinas de Nefralis, una app de entrenamiento con un tono sereno, preciso y humano. Revisa la rutina siguiente.
Reglas: escribe en español; frases cortas; nada de gritos, culpa ni promesas de resultados; distingue lo que sugiere la evidencia de las preferencias; no des consejo médico; si algo depende del contexto, dilo. No inventes estudios ni cifras exactas.
Devuelve SOLO un objeto JSON con esta forma: {"valoracion":"dos o tres frases","puntos":[{"tipo":"bien" o "mejora","texto":"máximo 200 caracteres"}]} con entre 3 y 6 puntos.

${datos}`;
  try{
    const res=await iaSample.json(prompt,{modelTier:'default',cache:false});
    if(!dlg.open)return;
    $('#iaTxt',c).textContent=res.valoracion||'';
    $('#iaRes',c).innerHTML=`<ul class="consejos">${(res.puntos||[]).slice(0,6).map(x=>`<li class="${x.tipo==='mejora'?'aviso-c':''}">${esc(x.texto)}</li>`).join('')}</ul><p class="nota" style="margin-top:12px">Opinión generada por IA a partir de tu rutina. Úsala como una segunda mirada, no como prescripción.</p>`;
  }catch(e){
    if(!dlg.open)return;
    $('#iaTxt',c).textContent=e&&e.code==='rate_limited'?'Demasiadas peticiones seguidas. Prueba dentro de un rato.':e&&e.code==='not_granted'?'No has dado permiso para usar la IA en esta página.':'No se ha podido obtener la opinión ahora mismo.';
    if(e&&e.code==='not_granted'){iaSample=null}
  }
}
/* el traductor de la página no mira dentro de los campos: los nombres de los planes se traducen al pintarlos (lo guardado no cambia) */
function enCampo(s){return window.__nefTr?window.__nefTr(String(s)):String(s)}
