/* ═════════════ Mesociclo, calentamiento, notas, historial por ejercicio y «Tu semana» ═════════════ */

/* Bloque de 5 semanas: adaptación, carga progresiva y descarga */
const MESO=[
 {n:'Adaptación',rir:'+1',d:'Deja una repetición más en reserva de lo que marca cada ejercicio. Asienta pesos y técnica.',series:0},
 {n:'Carga',rir:'=',d:'El RIR que marca cada ejercicio.',series:0},
 {n:'Carga +',rir:'=',d:'Una serie más en los accesorios. Mismo RIR.',series:1},
 {n:'Semana fuerte',rir:'−1',d:'Una repetición menos en reserva: la semana más exigente del bloque.',series:1},
 {n:'Descarga',rir:'3–4',d:'Mitad de series y RIR 3–4. Recuperas para empezar el siguiente bloque más fuerte.',series:-1}
];
function semanaMeso(r){if(!r?.meso?.inicio)return null;const s=Math.floor((Date.now()-r.meso.inicio)/(7*864e5));return s>=0&&s<5?s:s>=5?5:null}
function tarjetaMeso(r){
  const s=semanaMeso(r);
  return `<div class="tarjeta"><span class="sub">Progresión de 5 semanas</span>
    <div class="meso">${MESO.map((m,i)=>`<div class="${s===i?'actual':s!=null&&i<s?'hecha':''}"><b>S${i+1}</b><span>${m.n}</span><small>RIR ${m.rir}</small></div>`).join('')}</div>
    <p class="nota" style="margin-top:8px">${s==null?'Un bloque de cinco semanas: adaptación, tres de carga y una de descarga. El modo Entrenar ajusta series y RIR según la semana.':s<5?`Semana ${s+1}: ${MESO[s].d}`:'Bloque terminado. Empieza otro: con lo que has ganado, los pesos de partida serán algo mayores.'}</p>
    <div class="fila-btns" style="margin-top:10px">${s==null||s>=5?'<button class="btn btn-sec btn-peq" type="button" data-a="mesoIni">Empezar bloque hoy</button>':'<button class="link-btn" type="button" data-a="mesoFin">Quitar el bloque</button>'}</div></div>`;
}

/* discos por lado y calentamiento */
const DISCOS=[25,20,15,10,5,2.5,1.25];
function discosPorLado(total,barra){let lado=(total-barra)/2;if(lado<0)return null;const l=[];for(const d of DISCOS){while(lado>=d-1e-9){l.push(d);lado-=d}}return{l,sobra:+lado.toFixed(2)}}
function dialogoCalentar(x,kgObjetivo){
  const e=CATID[x.id]||{},barra=e.eq==='BARRA'?20:0;
  let w=kgObjetivo||0;
  const c=abrirDialogo({titulo:'Calentamiento · '+(e.n||''),cuerpo:`<div class="campos"><div class="campo"><label for="calW">Peso de trabajo (kg)</label><input id="calW" type="number" inputmode="decimal" step="2.5" value="${w||''}" placeholder="80"></div>${barra?'<div class="campo"><label for="calB">Barra (kg)</label><input id="calB" type="number" inputmode="decimal" value="20"></div>':''}</div><div class="aprox" id="calL"></div><p class="nota">Las series de aproximación no cuentan como volumen. Descansa lo justo entre ellas.</p>`});
  const pinta=()=>{w=+$('#calW',c).value;const b=barra?+($('#calB',c)?.value||20):0;if(!(w>0)){$('#calL',c).innerHTML='<p class="tenue">Escribe el peso de la primera serie de trabajo.</p>';return}
    const pas=barra?[[0,10],[.4,8],[.6,5],[.8,3],[.9,1]]:[[.5,10],[.7,5],[.85,2]];
    $('#calL',c).innerHTML=pas.map(([p,r])=>{const kg=p?Math.max(b,Math.round(w*p/2.5)*2.5):b;const dl=barra?discosPorLado(kg,b):null;
      return `<div><b>${kg?fmtKg(kg)+' kg':'—'}</b><span class="tenue">${r} reps${p?'':' · barra vacía'}</span><span class="muy-tenue">${dl&&dl.l.length?'Por lado: '+dl.l.map(fmtKg).join(' + '):dl?'Solo la barra':''}</span></div>`}).join('')+
      `<div style="border:1px solid rgba(var(--accent-rgb),.6)"><b>${fmtKg(w)} kg</b><span>Serie de trabajo</span><span class="muy-tenue">${barra?(()=>{const d=discosPorLado(w,b);return d?'Por lado: '+(d.l.map(fmtKg).join(' + ')||'nada')+(d.sobra?` (sobran ${fmtKg(d.sobra)})`:''):''})():''}</span></div>`};
  c.oninput=pinta;pinta();
}

/* historial de un ejercicio, para la ficha */
function historialEjercicio(id){
  const pts=[];E.sesiones.forEach(s=>s.ejs.forEach(x=>{if(x.id!==id)return;const best=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));pts.push({t:s.fin,rm:best,series:x.series,nota:x.nota})}));
  if(!pts.length)return '';
  const conRm=pts.filter(p=>p.rm>0).slice(-14),W=600,H=150;
  let graf='';
  if(conRm.length>1){const mn=Math.min(...conRm.map(p=>p.rm)),mx=Math.max(...conRm.map(p=>p.rm)),y=v=>H-20-(mx>mn?(v-mn)/(mx-mn):.5)*(H-50),x=i=>20+i*(W-40)/(conRm.length-1);
    const pts2=conRm.map((p,i)=>`${x(i)},${y(p.rm)}`).join(' ');
    graf=`<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del 1RM estimado"><polygon points="${x(0)},${H-20} ${pts2} ${x(conRm.length-1)},${H-20}" style="fill:rgba(var(--accent-rgb),.15)"/><polyline points="${pts2}" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linejoin="round"/>
      ${conRm.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.rm)}" r="${i===conRm.length-1?6:4}" style="fill:${i===conRm.length-1?'var(--ivory)':'var(--accent)'}"><title>${new Date(p.t).toLocaleDateString('es-ES')}: ${fmt(p.rm)} kg</title></circle>`).join('')}
      <text x="${x(conRm.length-1)}" y="${y(conRm[conRm.length-1].rm)-12}" text-anchor="end" style="fill:var(--fg);font:700 13px var(--f-sans)">${fmt(conRm[conRm.length-1].rm)} kg</text></svg>`}
  return `<div><span class="sub">Tu historial</span>${graf}
    <div class="hist-ej">${pts.slice(-5).reverse().map(p=>`<div><span class="muy-tenue">${new Date(p.t).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span><span>${p.series.map(z=>(z.kg?fmtKg(z.kg)+'×':'')+z.reps).join(', ')}</span>${p.rm?`<b>${fmt(p.rm)}</b>`:''}${p.nota?`<small>“${esc(p.nota)}”</small>`:''}</div>`).join('')}</div></div>`;
}

/* Tu semana (Inicio) */
function pintarTuSemana(){
  const cont=$('#tuSemana');if(!cont)return;
  const r=E.rutinas.find(x=>x.id===E.activa)||E.rutinas[0];
  if(!r&&!E.sesiones.length){cont.hidden=true;return}
  cont.hidden=false;
  const hoy=hoySem(),lunes=semanaDe(Date.now());
  const hechos=new Set(E.sesiones.filter(s=>s.fin>=lunes).map(s=>(new Date(s.fin).getDay()+6)%7));
  const plan=r?r.dias.filter(d=>d.dia!=null):[];const deHoy=r?r.dias.find(d=>d.dia===hoy):null;
  const ult=E.sesiones[E.sesiones.length-1];const sm=r?semanaMeso(r):null;
  const enCurso=E.enCurso;
  cont.innerHTML=`<div class="tu-semana">
    <div class="ts-hoy"><span class="etq">${enCurso?'Sesión a medias':'Hoy, '+DIAS_LARGO[hoy].toLowerCase()}</span>
      <h3>${enCurso?esc(enCurso.diaNombre):deHoy?esc(deHoy.nombre):hechos.has(hoy)?'Hecho por hoy':'Día libre'}</h3>
      <p class="tenue">${enCurso?'Sigue donde lo dejaste.':deHoy?`${deHoy.ejs.length} ejercicios · ≈ ${minutosDia(deHoy)} min${sm!=null&&sm<5?' · semana '+(sm+1)+' del bloque: '+MESO[sm].n.toLowerCase():''}`:hechos.has(hoy)?'Ya has entrenado hoy. Descansar también cuenta.':r?'Hoy no tienes nada asignado. Puedes entrenar cualquier día de tu rutina o descansar.':'Crea una rutina para ver aquí lo que toca cada día.'}</p>
      <div class="fila-btns">${enCurso?'<button class="btn btn-pri" type="button" data-ts="seguir">Continuar</button>':deHoy&&!hechos.has(hoy)?`<button class="btn btn-pri" type="button" data-ts="hoy">${svg('play',2)}Empezar</button>`:''}<a class="btn btn-sec" href="#rutinas">Mis rutinas</a></div></div>
    <div class="ts-semana">${DIAS_SEM.map((d,i)=>{const p=plan.find(x=>x.dia===i);return `<div class="${hechos.has(i)?'d-hecho':''} ${i===hoy?'d-hoy':''} ${p?'d-plan':''}"><span>${d}</span><i>${hechos.has(i)?'✓':''}</i><small>${p?esc(p.nombre.split(' ')[0]):''}</small></div>`}).join('')}</div>
    <div class="ts-ult"><span class="etq">Constancia</span><b>${(n=>n===1?'1 semana seguida':n+' semanas seguidas')(semanasSeguidas())}</b><span class="tenue">con al menos una sesión. Descansar unos días no la rompe.</span>${ult?`<span class="etq" style="margin-top:8px">Última sesión</span><b>${esc(ult.diaNombre)}</b><span class="tenue">${new Date(ult.fin).toLocaleDateString('es-ES',{weekday:'long',day:'numeric'})} · ${Math.round(ult.volumen||0).toLocaleString('es-ES')} kg</span>`:''}</div>
    ${''&&ult?`<div class="ts-ult"><span class="etq">Última sesión</span><b>${esc(ult.diaNombre)}</b><span class="tenue">${new Date(ult.fin).toLocaleDateString('es-ES',{weekday:'long',day:'numeric'})} · ${Math.round(ult.volumen||0).toLocaleString('es-ES')} kg${ult.prs?.length?` · ${ult.prs.length} ${ult.prs.length===1?'récord':'récords'}`:''}</span></div>`:''}
   </div>${tarjetaObjetivos()}`;
  cont.onclick=e=>{const b=e.target.closest('[data-ts]');if(!b)return;if(b.dataset.ts==='hoy'&&deHoy)empezarSesion(r,deHoy.id);if(b.dataset.ts==='seguir'){location.hash='rutinas';setTimeout(()=>irSub('entrenar'),0)}};
}
refrescos.push(pintarTuSemana);
