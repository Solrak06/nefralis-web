/* ═════════════ Historial ampliado, peso corporal, copia de seguridad y primeros pasos ═════════════ */
let histTab=leerLS('histTab','resumen');
const HIST_TABS=[['resumen','Resumen'],['anio','Tu año'],['calendario','Calendario'],['records','Récords'],['comparar','Comparar'],['peso','Peso corporal']];
function tabsHist(){return `<div class="chips hist-tabs" role="tablist" aria-label="Historial">${HIST_TABS.map(([k,n])=>`<button type="button" class="chip" role="tab" data-ht="${k}" aria-selected="${histTab===k}" aria-pressed="${histTab===k}">${n}</button>`).join('')}</div>`}
function enlazarTabsHist(){RC().querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{histTab=b.dataset.ht;guardarLS('histTab',histTab);pintarHistorial()})}

/* calendario mensual */
let calMes=null;
function histCalendario(ses){
  const hoy=new Date();if(!calMes)calMes=new Date(hoy.getFullYear(),hoy.getMonth(),1);
  const y=calMes.getFullYear(),m=calMes.getMonth(),d0=(new Date(y,m,1).getDay()+6)%7,dias=new Date(y,m+1,0).getDate();
  const porDia={};ses.forEach(s=>{const d=new Date(s.fin);if(d.getFullYear()===y&&d.getMonth()===m)(porDia[d.getDate()]=porDia[d.getDate()]||[]).push(s)});
  const nMes=Object.values(porDia).flat().length,vol=Object.values(porDia).flat().reduce((a,s)=>a+(s.volumen||0),0);
  return `<div class="hist-cal tarjeta"><div class="cal-cab"><button class="icon-btn peq" type="button" data-cal="-1" aria-label="Mes anterior">${svg('arriba',2).replace('<svg','<svg style="transform:rotate(-90deg)"')}</button>
     <h3>${(t=>t[0].toUpperCase()+t.slice(1))(calMes.toLocaleDateString('es-ES',{month:'long',year:'numeric'}))}</h3><button class="icon-btn peq" type="button" data-cal="1" aria-label="Mes siguiente">${svg('arriba',2).replace('<svg','<svg style="transform:rotate(90deg)"')}</button></div>
    <p class="tenue" style="text-align:center">${nMes} ${nMes===1?'sesión':'sesiones'} · ${fmt(vol/1000,1)} t de volumen</p>
    <div class="cal-grande">${DIAS_SEM.map(d=>`<b>${d}</b>`).join('')}${'<span class="vacio"></span>'.repeat(d0)}${Array.from({length:dias},(_,i)=>{const l=porDia[i+1]||[];const es=y===hoy.getFullYear()&&m===hoy.getMonth()&&i+1===hoy.getDate();
      return `<button type="button" class="${l.length?'con':''} ${es?'hoy':''}" data-dia="${i+1}" ${l.length?'':'disabled'}><span class="num">${i+1}</span>${l.length?`<small>${esc(l[0].diaNombre.split(' ')[0])}${l.length>1?' +'+(l.length-1):''}</small>${l.some(s=>s.prs?.length)?'<i class="pr-punto" title="Récord"></i>':''}`:''}</button>`}).join('')}</div>
    <div id="calDet"></div></div>`;
}
/* récords */
function histRecords(ses){
  const best={};const eventos=[];
  ses.forEach(s=>s.ejs.forEach(x=>{const b=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));if(!b)return;const prev=best[x.id];if(!prev||b>prev.rm){if(prev)eventos.push({t:s.fin,id:x.id,antes:prev.rm,rm:b});best[x.id]={rm:b,t:s.fin,serie:x.series.find(z=>rm(z.kg,z.reps)===b)}}}));
  const top=Object.entries(best).sort((a,b)=>b[1].rm-a[1].rm).slice(0,9);
  const meses={};eventos.forEach(e=>{const k=new Date(e.t).toISOString().slice(0,7);meses[k]=(meses[k]||0)+1});
  const ks=Object.keys(meses).sort().slice(-12),mx=Math.max(1,...ks.map(k=>meses[k]));
  return `${(E.objetivos||[]).length?`<div style="margin-bottom:14px"><span class="sub">Tus objetivos</span>${tarjetaObjetivos()}</div>`:'<p class="nota" style="margin-bottom:12px">Fija objetivos de fuerza desde la ficha de cualquier ejercicio.</p>'}<div class="salon">${top.map(([id,b],i)=>{const e=CATID[id]||{n:id,m:'Pecho'};return `<div class="tarjeta trofeo ${i<3?'podio p'+(i+1):''}"><span class="pos">${i+1}</span><img src="${icono(e.m)}" alt=""><b>${esc(e.n)}</b><span class="rm num">${fmt(b.rm)} kg</span><small>${b.serie?fmtKg(b.serie.kg)+' × '+b.serie.reps:''} · ${new Date(b.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</small></div>`}).join('')||'<p class="tenue">Aún no hay series con peso.</p>'}</div>
   <div class="hist-grid" style="margin-top:16px"><div class="tarjeta" style="padding:18px"><span class="sub">Récords por mes</span>
     ${ks.length?`<div class="barras-mes">${ks.map(k=>`<div><i style="height:${meses[k]/mx*100}%"><span>${meses[k]}</span></i><small>${new Date(k+'-01').toLocaleDateString('es-ES',{month:'short'})}</small></div>`).join('')}</div>`:'<p class="tenue" style="margin-top:10px">Cuando superes una marca, aparecerá aquí.</p>'}</div>
    <div class="tarjeta" style="padding:0;overflow:hidden"><div style="padding:16px 16px 6px"><span class="sub">Últimos récords</span></div>
     ${eventos.slice(-12).reverse().map(e=>`<div class="pr-linea"><span>${esc(CATID[e.id]?.n||e.id)}</span><span class="num">${fmt(e.antes)} → <b>${fmt(e.rm)}</b> kg</span><small>${new Date(e.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})} · +${fmt((e.rm/e.antes-1)*100,1)} %</small></div>`).join('')||'<p class="tenue" style="padding:0 16px 16px">Todavía no has batido ninguna marca registrada.</p>'}</div></div>`;
}
/* comparar periodos */
let cmpDias=leerLS('cmpDias',28);
function resumenPeriodo(ses,desde,hasta){
  const l=ses.filter(s=>s.fin>=desde&&s.fin<hasta),vol=Object.fromEntries(GRUPOS.map(g=>[g,0]));let series=0,prs=0,volumen=0,min=0;const dias=new Set();
  l.forEach(s=>{volumen+=s.volumen||0;prs+=s.prs?.length||0;min+=(s.fin-s.inicio)/60000;dias.add(new Date(s.fin).toDateString());s.ejs.forEach(x=>{series+=x.series.length;const e=CATID[x.id];if(e)Object.entries(credito(e)).forEach(([g,w])=>{if(g in vol)vol[g]+=x.series.length*w})})});
  return{n:l.length,volumen,series,prs,min,dias:dias.size,vol};
}
function histComparar(ses){
  const ahora=Date.now(),d=cmpDias*864e5,A=resumenPeriodo(ses,ahora-d,ahora+1),B=resumenPeriodo(ses,ahora-2*d,ahora-d);
  const fila=(n,a,b,f=x=>fmt(x,0))=>{const df=a-b,pct=b?df/b*100:null;return `<tr><td>${n}</td><td class="n">${f(b)}</td><td class="n"><b>${f(a)}</b></td><td class="n ${df>0?'sube':df<0?'baja':''}">${df>0?'▲':df<0?'▼':'='} ${pct!=null&&isFinite(pct)?fmt(Math.abs(pct),0)+' %':df?f(Math.abs(df)):''}</td></tr>`};
  return `<div class="fila-btns" style="margin-bottom:14px"><span class="tenue">Comparar</span><div class="segmento" id="cmpSel">${[[7,'Semana'],[28,'4 semanas'],[91,'Trimestre'],[365,'Año']].map(([n,t])=>`<button type="button" data-cmp="${n}" aria-pressed="${cmpDias===n}">${t}</button>`).join('')}</div><span class="tenue">con el periodo anterior</span></div>
   <div class="hist-grid"><div class="tarjeta" style="padding:0;overflow:hidden"><table class="records-t comparar-t"><thead><tr><th>Métrica</th><th style="text-align:right">Antes</th><th style="text-align:right">Ahora</th><th style="text-align:right">Cambio</th></tr></thead><tbody>
     ${fila('Sesiones',A.n,B.n)}${fila('Días entrenados',A.dias,B.dias)}${fila('Series',A.series,B.series)}${fila('Volumen (kg)',A.volumen,B.volumen,x=>Math.round(x).toLocaleString('es-ES'))}${fila('Récords',A.prs,B.prs)}${fila('Minutos entrenando',A.min,B.min)}</tbody></table></div>
    <div class="tarjeta" style="padding:18px"><span class="sub">Series por músculo</span><div class="vol-lista cmp-vol">${GRUPOS.map(g=>{const mx=Math.max(8,A.vol[g],B.vol[g]);return `<div class="vol"><span>${g}</span><span class="pista doble"><span class="relleno antes" style="width:${B.vol[g]/mx*100}%"></span><span class="relleno" style="width:${A.vol[g]/mx*100}%"></span></span><b>${fmt(A.vol[g],A.vol[g]%1?1:0)}</b></div>`}).join('')}</div>
     <div class="leyenda"><span><i style="background:#7d8590"></i>periodo anterior</span><span><i style="background:var(--accent)"></i>este periodo</span></div></div></div>`;
}
/* peso corporal */
function histPeso(){
  const l=[...(E.pesos||[])].sort((a,b)=>a.t-b.t);
  const media7=i=>{const t=l[i].t,v=l.filter(p=>p.t<=t&&p.t>t-7*864e5);return v.reduce((a,p)=>a+p.kg,0)/v.length};
  const medias=l.map((p,i)=>({t:p.t,kg:media7(i)}));
  let ritmo=null;const rec=l.filter(p=>p.t>Date.now()-28*864e5);if(rec.length>=3){const n=rec.length,mx=rec.reduce((a,p)=>a+p.t,0)/n,my=rec.reduce((a,p)=>a+p.kg,0)/n;const num=rec.reduce((a,p)=>a+(p.t-mx)*(p.kg-my),0),den=rec.reduce((a,p)=>a+(p.t-mx)**2,0);if(den)ritmo=num/den*7*864e5}
  const W=640,H=200;let graf='';
  if(l.length>1){const vs=l.map(p=>p.kg),mn=Math.min(...vs)-.5,mx=Math.max(...vs)+.5,t0=l[0].t,t1=l[l.length-1].t||t0+1,x=t=>30+(t-t0)/((t1-t0)||1)*(W-50),y=v=>H-25-(v-mn)/(mx-mn)*(H-50);
    graf=`<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso corporal"><text x="4" y="${y(mx-.5)+4}" style="fill:var(--fg-3);font-size:11px">${fmt(mx-.5,1)}</text><text x="4" y="${y(mn+.5)+4}" style="fill:var(--fg-3);font-size:11px">${fmt(mn+.5,1)}</text>
      ${l.map(p=>`<circle cx="${x(p.t)}" cy="${y(p.kg)}" r="3" style="fill:rgba(232,234,236,.35)"><title>${new Date(p.t).toLocaleDateString('es-ES')}: ${fmtKg(p.kg)} kg</title></circle>`).join('')}
      <polyline fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linejoin="round" points="${medias.map(p=>`${x(p.t)},${y(p.kg)}`).join(' ')}"/></svg>`}
  const ult=l[l.length-1];
  return `<div class="hist-grid"><div style="display:flex;flex-direction:column;gap:16px">
     <div class="tarjeta" style="padding:18px"><span class="sub">Apuntar peso</span><form class="campos" id="pesoForm" style="margin-top:10px;align-items:flex-end"><div class="campo"><label for="pesoKg">Peso (kg)</label><input id="pesoKg" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="${ult?ult.kg:E.perfil.peso}"></div><div class="campo"><label for="pesoF">Fecha</label><input id="pesoF" type="date" value="${new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)}"></div><button class="btn btn-pri" type="submit">Apuntar</button></form>
      <p class="nota" style="margin-top:8px">Pésate en condiciones parecidas: al levantarte, antes de comer. Lo que cuenta es la media de 7 días, no el dato de un día.</p></div>
     <div class="tarjeta" style="padding:18px"><span class="sub">Evolución</span>${graf||'<p class="tenue" style="margin-top:10px">Con dos pesajes empieza la gráfica.</p>'}<div class="leyenda"><span><i style="background:rgba(232,234,236,.35)"></i>pesajes</span><span><i style="background:var(--accent)"></i>media de 7 días</span></div></div></div>
    <div style="display:flex;flex-direction:column;gap:16px"><div class="kpis peso-kpis"><div><b>${ult?fmt(medias[medias.length-1].kg,1):'—'}</b><span>media 7 días (kg)</span></div><div><b>${ritmo==null?'—':(ritmo>0?'+':'')+fmt(ritmo,2)}</b><span>kg por semana (4 sem.)</span></div><div><b>${l.length}</b><span>pesajes</span></div><div><b>${l.length>1?(ult.kg-l[0].kg>0?'+':'')+fmt(ult.kg-l[0].kg,1):'—'}</b><span>desde el primero</span></div></div>
     <div class="tarjeta" style="padding:0;overflow:hidden"><div style="padding:16px 16px 6px"><span class="sub">Últimos pesajes</span></div>${l.slice(-10).reverse().map(p=>`<div class="pr-linea peso-l"><span>${new Date(p.t).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})}</span><b class="num">${fmtKg(p.kg)} kg</b><button class="link-btn" type="button" data-borrar-peso="${p.t}" aria-label="Borrar pesaje">Borrar</button></div>`).join('')||'<p class="tenue" style="padding:0 16px 16px">Sin pesajes todavía.</p>'}</div></div></div>`;
}
function pintarHistOtra(ses){
  const cont=RC().querySelector('#histOtra');if(!cont)return;
  cont.innerHTML=histTab==='anio'?histAnio(ses):histTab==='calendario'?histCalendario(ses):histTab==='records'?histRecords(ses):histTab==='comparar'?histComparar(ses):histPeso();
  cont.onclick=e=>{const an=e.target.closest('[data-anio]');if(an){guardarLS('anioSel',+an.dataset.anio);pintarHistOtra(ses);return}
    if(e.target.closest('[data-anio-img]')){const anios=[...new Set(ses.map(s=>new Date(s.fin).getFullYear()))].sort((a,b)=>b-a);const sel=anios.includes(+leerLS('anioSel',0))?+leerLS('anioSel',0):anios[0];const A=datosAnio(ses,sel);if(A){toast('Preparando la imagen…');tarjetaAnio(A).then(cv=>compartirImagen(cv,'nefralis-'+sel+'.png'))}return}
    const c=e.target.closest('[data-cal]');if(c){calMes=new Date(calMes.getFullYear(),calMes.getMonth()+ +c.dataset.cal,1);pintarHistOtra(ses);return}
    const d=e.target.closest('[data-dia]');if(d){const dia=+d.dataset.dia;const l=ses.filter(s=>{const f=new Date(s.fin);return f.getFullYear()===calMes.getFullYear()&&f.getMonth()===calMes.getMonth()&&f.getDate()===dia});
      $$('.cal-grande .sel',cont).forEach(x=>x.classList.remove('sel'));d.classList.add('sel');
      $('#calDet',cont).innerHTML=l.map(s=>`<div class="tarjeta cal-ses"><b>${esc(s.diaNombre)}</b><span class="tenue">${esc(s.rutinaNombre)} · ${Math.round((s.fin-s.inicio)/60000)} min · ${Math.round(s.volumen||0).toLocaleString('es-ES')} kg</span><span>${s.ejs.map(x=>esc(CATID[x.id]?.n||'')+' '+x.series.map(z=>(z.kg?fmtKg(z.kg)+'×':'')+z.reps).join(', ')).join(' · ')}</span>${s.nota?`<i class="tenue">“${esc(s.nota)}”</i>`:''}</div>`).join('');return}
    const cm=e.target.closest('[data-cmp]');if(cm){cmpDias=+cm.dataset.cmp;guardarLS('cmpDias',cmpDias);pintarHistOtra(ses);return}
    const bp=e.target.closest('[data-borrar-peso]');if(bp){E.pesos=(E.pesos||[]).filter(p=>p.t!=+bp.dataset.borrarPeso);guardar();pintarHistOtra(ses)}};
  const f=$('#pesoForm',cont);if(f)f.onsubmit=e=>{e.preventDefault();const kg=+$('#pesoKg',cont).value,fe=$('#pesoF',cont).value;if(!(kg>=30&&kg<=250)){toast('Revisa el peso');return}
    const t=fe?new Date(fe+'T08:00').getTime():Date.now();E.pesos=(E.pesos||[]).filter(p=>new Date(p.t).toDateString()!==new Date(t).toDateString());E.pesos.push({t,kg});
    const ultimo=[...E.pesos].sort((a,b)=>b.t-a.t)[0];E.perfil.peso=ultimo.kg;guardar();toast('Peso apuntado. Tu perfil usa ya este peso');pintarHistOtra(ses)};
}

/* copia de seguridad de todo */
function copiaSeguridad(){
  const datos=JSON.stringify({nefralis:'copia-web',v:1,fecha:new Date().toISOString(),estado:E},null,1);
  ofrecerArchivo('nefralis-copia-'+new Date().toISOString().slice(0,10)+'.json',datos,'application/json');
}
function restaurarCopia(){
  const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=()=>{const f=inp.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{try{const j=JSON.parse(fr.result);const st=j.estado;if(!st||!Array.isArray(st.rutinas)||!Array.isArray(st.sesiones))throw 0;
      confirmar('Restaurar copia',`La copia del ${j.fecha?new Date(j.fecha).toLocaleDateString('es-ES'):'—'} tiene ${st.rutinas.length} rutinas, ${st.sesiones.length} sesiones y ${(st.pesos||[]).length} pesajes. Se añade lo que falta; lo que ya tienes no se borra.`,()=>{
        const ids=new Set(E.rutinas.map(r=>r.id)),sids=new Set(E.sesiones.map(s=>s.id)),pts=new Set((E.pesos||[]).map(p=>p.t));
        let nr=0,ns=0,np=0;st.rutinas.forEach(r=>{if(!ids.has(r.id)){E.rutinas.push(r);nr++}});st.sesiones.forEach(s=>{if(!sids.has(s.id)){E.sesiones.push(s);ns++}});E.sesiones.sort((a,b)=>a.fin-b.fin);
        E.pesos=E.pesos||[];(st.pesos||[]).forEach(p=>{if(!pts.has(p.t)){E.pesos.push(p);np++}});E.fav=[...new Set([...(E.fav||[]),...(st.fav||[])])];
        asegurarPropios();guardar();refrescarTodo();toast(`Restaurado: ${nr} rutinas, ${ns} sesiones, ${np} pesajes`)},'Restaurar')}
    catch(e){toast('Ese archivo no es una copia de Nefralis web')}};fr.readAsText(f)};
  inp.click();
}
function borrarTodo(){confirmar('Borrar todos mis datos','Se borran tus rutinas, sesiones, pesajes, favoritos y perfil de esta web (en este navegador y en tu espacio privado). No afecta a la app. Haz antes una copia si la quieres.',()=>{E=ESTADO_VACIO();guardar();refrescarTodo();toast('Datos borrados')},'Borrar todo')}

/* primeros pasos */
function pintarPrimerosPasos(){
  const c=$('#primerosPasos');if(!c)return;
  const f=E.flags||{};
  const pasos=[['Configura tu perfil','Sexo y peso para los niveles de fuerza.',!!f.perfil,'perfil'],['Crea tu rutina','Cinco preguntas o un plan.',E.rutinas.length>0,'rutina'],['Entrena una sesión','Apunta tus series y mira la sugerencia.',E.sesiones.length>0,'entrenar'],['Pásala a la app','Copia el código y pégalo en Nefralis.',!!f.app,'app']];
  const hechos=pasos.filter(p=>p[2]).length;
  if(f.ocultarPasos||hechos===pasos.length||!hechos){c.hidden=true;return}   /* v8.0: a quien llega de nuevas no se le pone una lista de tareas */
  c.hidden=false;
  c.innerHTML=`<div class="tarjeta primeros"><div class="fila-btns" style="justify-content:space-between"><span class="sub">Primeros pasos · ${hechos} de ${pasos.length}</span><button class="link-btn" type="button" data-pp="ocultar">Ocultar</button></div>
    <div class="pp-barra"><i style="width:${hechos/pasos.length*100}%"></i></div>
    <ol class="pp-lista">${pasos.map(([t,d,ok,k],i)=>`<li class="${ok?'ok':''}"><button type="button" data-pp="${k}" ${ok?'disabled':''}><span class="pp-n">${ok?'✓':i+1}</span><span><b>${t}</b><small>${d}</small></span></button></li>`).join('')}</ol></div>`;
  c.onclick=e=>{const b=e.target.closest('[data-pp]');if(!b)return;const k=b.dataset.pp;
    if(k==='ocultar'){E.flags=Object.assign({},E.flags,{ocultarPasos:true});guardar();pintarPrimerosPasos()}
    if(k==='perfil')abrirPerfil();if(k==='rutina'){location.hash='rutinas';setTimeout(()=>irSub('crear'),0)}
    if(k==='entrenar'){location.hash='rutinas';setTimeout(()=>irSub(E.rutinas.length?'entrenar':'crear'),0)}
    if(k==='app'){if(E.rutinas[0])pasarAApp(E.rutinas[0]);else{location.hash='rutinas';setTimeout(()=>irSub('planes'),0)}}};
}
refrescos.push(pintarPrimerosPasos);
