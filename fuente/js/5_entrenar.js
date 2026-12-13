/* ═════════════ Entrenar e historial ═════════════ */
const hoySem=()=>(new Date().getDay()+6)%7;
const INF=new Set(['Cuádriceps','Femoral','Glúteos','Gemelos','Abductores','Aductores']);

/* historial por ejercicio */
function ultimaVez(idEj){for(let i=E.sesiones.length-1;i>=0;i--){const s=E.sesiones[i];const x=s.ejs.find(e=>e.id===idEj);if(x&&x.series.length)return{s,series:x.series}}return null}
function mejor1RM(idEj,excluirSes){let m=0;E.sesiones.forEach(s=>{if(s.id===excluirSes)return;s.ejs.forEach(x=>{if(x.id===idEj)x.series.forEach(z=>{const v=rm(z.kg,z.reps);if(v&&v>m)m=v})})});return m}
function incremento(e){if(!e)return 2.5;if(e.eq==='MANCUERNAS'||e.eq==='KETTLEBELL')return 2;return INF.has(e.m)||e.f==='peso_muerto'?5:2.5}
/* doble progresión */
function sugerencia(x){
  const e=CATID[x.id],u=ultimaVez(x.id);if(e&&e.t==='ISOMETRICO')return{txt:u?`La última vez: ${u.series.map(z=>z.reps+' s').join(', ')}. Busca aguantar un poco más con buena postura.`:'Mide los segundos que aguantas con buena postura.',kg:null,reps:u?Math.max(...u.series.map(z=>+z.reps||0)):x.reps[0]};
  if(!u)return{txt:'Primera vez: elige un peso con el que llegues al rango dejando el RIR previsto.',kg:null,reps:x.reps[0]};
  const s=u.series,kg=Math.max(...s.map(z=>+z.kg||0)),reps=s.map(z=>+z.reps||0);
  const sinPeso=!kg||e?.t==='SOLO_REPS';
  if(sinPeso){const top=Math.max(...reps);return{txt:`La última vez: ${reps.join(', ')} repeticiones. Busca una más en alguna serie.`,kg:null,reps:Math.min(top+1,x.reps[1])}}
  const conKg=s.filter(z=>+z.kg===kg);
  const rirs=conKg.map(z=>z.rir).filter(Boolean).map(r=>parseInt(r)),holgado=rirs.length&&rirs.every(r=>r>=3);
  if(conKg.length>=Math.min(x.series,s.length)&&conKg.every(z=>+z.reps>=x.reps[1])){const nk=kg+incremento(e)*(holgado?2:1);if(holgado)return{txt:`Llegaste a ${x.reps[1]} reps con ${fmtKg(kg)} kg dejando 3 o más en reserva. Hoy prueba un salto mayor: ${fmtKg(nk)} kg.`,kg:nk,reps:x.reps[0],sube:true};return{txt:`Completaste ${x.reps[1]} reps con ${fmtKg(kg)} kg en todas las series. Hoy prueba ${fmtKg(nk)} kg.`,kg:nk,reps:x.reps[0],sube:true}}
  if(conKg.some(z=>+z.reps<x.reps[0]))return{txt:`Con ${fmtKg(kg)} kg te quedaste por debajo de ${x.reps[0]} reps. Mantén el peso y asienta el rango.`,kg,reps:x.reps[0]};
  return{txt:`Mantén ${fmtKg(kg)} kg e intenta una repetición más en alguna serie (última vez: ${conKg.map(z=>z.reps).join(', ')}).`,kg,reps:Math.min(Math.max(...conKg.map(z=>+z.reps))+1,x.reps[1])};
}

function empezarSesion(r,diaId){
  const d=r.dias.find(x=>x.id===diaId);if(!d)return;
  const sm=semanaMeso(r);
  const ajustar=x=>{let series=x.series,rir=x.rir;if(sm===4){series=Math.max(1,Math.ceil(series/2));rir='3–4'}else if((sm===2||sm===3)&&x.rol==='A')series++;if(sm===0)rir=rir+' (+1)';if(sm===3)rir=rir+' (−1)';return{series,rir}};
  const arrancar=()=>{
    E.enCurso={meso:sm,notaDia:d.nota||'',id:uid(),rutinaId:r.id,rutinaNombre:r.nombre,diaId:d.id,diaNombre:d.nombre,inicio:Date.now(),nota:'',tiempos:!!d.tiempos,
      ejs:d.ejs.map(x=>{const aj=d.tiempos?{series:x.series,rir:x.rir}:ajustar(x);return{id:x.id,u:x.u,reps:x.reps,seg:!!x.seg,rir:aj.rir,desc:x.desc,trab:x.trab,ss:!!x.ss,ind:x.ind||'',series:Array.from({length:aj.series},()=>({kg:'',reps:'',hecha:false}))}})};
    guardar();if(vistaActual!=='rutinas')location.hash='rutinas';irSub('entrenar');scrollTo({top:0,behavior:'auto'});
  };
  if(E.enCurso)confirmar('Ya tienes una sesión a medias',`Si empiezas “${esc(d.nombre)}”, la sesión de “${esc(E.enCurso.diaNombre)}” se descarta sin guardar.`,arrancar,'Descartar y empezar');
  else arrancar();
}

let relojSes=null,descanso={fin:0,total:0,t:null},audioCx=null;
function pitido(){try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)();[0,.28].forEach(dl=>{const o=audioCx.createOscillator(),g=audioCx.createGain();o.frequency.value=660;o.connect(g);g.connect(audioCx.destination);const t=audioCx.currentTime+dl;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.start(t);o.stop(t+.25)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}}
function iniciarDescanso(s){descanso.total=s;descanso.fin=Date.now()+s*1000;tickDescanso();clearInterval(descanso.t);descanso.t=setInterval(tickDescanso,500)}
function tickDescanso(){
  const aro=$('#dAro'),txt=$('#dTxt'),t2=$('#dTxt2');if(!aro){clearInterval(descanso.t);return}
  setTimeout(()=>{if(t2)t2.textContent=txt.textContent;$('.bs-desc')?.classList.toggle('activo',descanso.total>0)},0);
  const q=Math.max(0,Math.round((descanso.fin-Date.now())/1000));
  if(!descanso.total){txt.textContent='—';aro.style.strokeDashoffset=251.3;return}
  txt.textContent=Math.floor(q/60)+':'+String(q%60).padStart(2,'0');aro.style.strokeDashoffset=251.3*(1-q/descanso.total);
  if(q<=0){clearInterval(descanso.t);descanso.total=0;txt.textContent='¡Listo!';pitido();toast('Descanso terminado')}
}
function celebrar(cont){
  const k=intensidad();if(!k||!cont)return;const n=Math.round(22*k),rc=cont.getBoundingClientRect();
  for(let i=0;i<n;i++){const s=document.createElement('i');const a=Math.random()*6.28,dd=50+Math.random()*80*k;
    s.style.cssText=`position:fixed;left:${rc.left+rc.width/2}px;top:${rc.top+rc.height/2}px;width:5px;height:5px;border-radius:50%;z-index:95;background:${i%3?'var(--accent)':'#C9A96E'};pointer-events:none`;
    document.body.appendChild(s);s.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*dd}px,${Math.sin(a)*dd}px)`,opacity:0}],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>s.remove()}
}

function pintarEntrenar(){
  clearInterval(relojSes);
  const S=E.enCurso;
  if(!S){
    if(!E.rutinas.length){RC().innerHTML=`<div class="tarjeta vacio"><h3>Tu próxima sesión empieza aquí</h3><p>Crea o importa una rutina, o empieza una sesión libre y añade los ejercicios sobre la marcha.</p><div class="fila-btns" style="justify-content:center"><button class="btn btn-pri" type="button" id="irCrear">Crear rutina</button><button class="btn btn-sec" type="button" id="irLibre">Sesión libre</button></div></div>`;$('#irCrear').onclick=()=>irSub('crear');$('#irLibre').onclick=()=>empezarLibre();return}
    const hoy=hoySem(),orden=[...E.rutinas].sort((a,b)=>(b.id===E.activa)-(a.id===E.activa));
    const deHoy=[];orden.forEach(r=>r.dias.forEach(d=>{if(d.dia===hoy)deHoy.push([r,d])}));
    const yaHoy=E.sesiones.some(s=>new Date(s.fin).toDateString()===new Date().toDateString());
    const ultS=E.sesiones[E.sesiones.length-1];
    RC().innerHTML=`<div class="fila-btns barra-entreno"><button class="btn btn-sec btn-peq" type="button" data-x="libre">${svg('mas',2)}Sesión libre</button>${ultS?`<button class="btn btn-sec btn-peq" type="button" data-x="repetir">${svg('cambiar',2)}Repetir «${esc(ultS.diaNombre)}»</button>`:''}</div>
      ${deHoy.length?`<div class="tarjeta" style="padding:20px;margin-bottom:16px;border-color:rgba(var(--accent-rgb),.6)"><span class="sub">Hoy, ${DIAS_LARGO[hoy].toLowerCase()}</span>
        <div class="fila-btns" style="justify-content:space-between;margin-top:12px">${deHoy.map(([r,d])=>`<div><b style="font-family:var(--f-display);font-size:22px;letter-spacing:.05em">${esc(d.nombre)}</b><br><span class="tenue" style="font-size:13px">${esc(r.nombre)} · ${d.ejs.length} ejercicios · ≈ ${minutosDia(d)} min</span></div><button class="btn btn-pri" type="button" data-r="${r.id}" data-d="${d.id}">${svg('play',2)}Empezar</button>`).join('')}</div>
        ${yaHoy?'<p class="nota" style="margin-top:10px">Ya registraste una sesión hoy. Si vuelves, que sea porque quieres.</p>':''}</div>`:
       `<p class="aviso" style="margin-bottom:16px">Hoy no tienes ningún día asignado. Puedes entrenar cualquiera de estos o descansar: el descanso también cuenta.</p>`}
      <div class="lista-rutinas">${orden.map(r=>`<div class="tarjeta rutina-card"><h3>${esc(r.nombre)}</h3><div class="dias-l">${r.dias.map(d=>{const u=E.sesiones.filter(s=>s.diaId===d.id).pop();
        return `<button type="button" data-r="${r.id}" data-d="${d.id}"><span>${esc(d.nombre)}<br><small>${u?'Última vez: '+new Date(u.fin).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'Sin registrar todavía'}${d.dia!=null?' · '+DIAS_LARGO[d.dia]:''}</small></span><span class="link-btn" style="padding:0">Empezar</span></button>`}).join('')}</div></div>`).join('')}</div>`;
    RC().onclick=e=>{const x=e.target.closest('[data-x]');if(x){if(x.dataset.x==='libre')empezarLibre();if(x.dataset.x==='repetir')repetirUltima();return}const b=e.target.closest('[data-r][data-d]');if(!b)return;const r=E.rutinas.find(x=>x.id===b.dataset.r);if(r)empezarSesion(r,b.dataset.d)};
    return;
  }
  mantenerPantalla(true);
  if(S.tiempos){pintarAsaltos(S);return}
  const filaSerie=(x,j,z,ant,sug)=>`<tr class="${z.hecha?'hecha':''}" data-j="${j}"><td>${j+1}</td>
     <td class="ant">${ant?`${ant.kg?fmtKg(ant.kg)+' × ':''}${ant.reps}`:'—'}</td>
     <td>${CATID[x.id]?.t==='SOLO_REPS'||x.seg?'<span class="muy-tenue">—</span>':`<input inputmode="decimal" aria-label="Kilos, serie ${j+1}" data-k="kg" value="${z.kg}" placeholder="${sug.kg!=null?fmtKg(sug.kg):'kg'}">${CATID[x.id]?.eq==='BARRA'?`<small class="discos-ses">${(()=>{const kg=+z.kg||sug.kg;const dl=kg>20?discosPorLado(kg,20):null;return dl&&dl.l.length?'lado: '+dl.l.map(fmtKg).join('+'):''})()}</small>`:''}`}</td>
     <td><input inputmode="numeric" aria-label="${x.seg?'Segundos':'Repeticiones'}, serie ${j+1}" data-k="reps" value="${z.reps}" placeholder="${sug.reps??x.reps[0]}"></td>
     ${conRir?`<td><select class="rir-sel" data-k="rir" aria-label="RIR, serie ${j+1}"><option value="">—</option>${['0','1','2','3','4+'].map(r=>`<option ${z.rir===r?'selected':''}>${r}</option>`).join('')}</select></td>`:''}
     <td><button class="check" type="button" data-a="check" aria-pressed="${z.hecha}" aria-label="Marcar serie ${j+1} como hecha">${svg('check',2.4)}</button>${z.pr?'<span class="pr-tag">PR</span>':''}</td></tr>`;
  const hechas=S.ejs.reduce((a,x)=>a+x.series.filter(z=>z.hecha).length,0),total=S.ejs.reduce((a,x)=>a+x.series.length,0);
  const foco=!!leerLS('modoFoco',matchMedia('(max-width:700px)').matches);const conRir=!!leerLS('rirSerie',false);S.focoI=Math.min(S.focoI||0,Math.max(0,S.ejs.length-1));
  RC().innerHTML=`<div class="entreno-cab"><div><span class="sub">${esc(S.rutinaNombre)}</span><h2 style="margin-top:6px">${esc(S.diaNombre)}</h2></div>
     <div class="fila-btns"><button class="chip" type="button" data-a="foco" aria-pressed="${foco}" title="Un ejercicio cada vez">Modo foco</button><button class="chip" type="button" data-a="rirSerie" aria-pressed="${conRir}" title="Apuntar las repeticiones en reserva de cada serie">RIR por serie</button>${S.meso!=null&&S.meso<5?`<span class="pill opc">Semana ${S.meso+1} · ${MESO[S.meso].n}</span>`:''}<span class="pill num" id="relojSes">0:00</span><span class="pill num">${hechas}/${total} series</span></div></div>
   ${S.notaDia?`<p class="aviso" style="margin-bottom:12px">${esc(S.notaDia)}</p>`:''}<div class="entreno"><div>
    ${foco&&S.ejs.length>1?`<div class="foco-nav"><button class="icon-btn" type="button" data-a="focoAnt" aria-label="Ejercicio anterior" ${S.focoI===0?'disabled':''}>${svg('arriba',2).replace('<svg','<svg style="transform:rotate(-90deg)"')}</button><div class="foco-puntos">${S.ejs.map((x,i)=>`<button type="button" data-foco="${i}" class="${i===S.focoI?'on':''} ${x.series.every(z=>z.hecha)?'hecho':''}" aria-label="Ejercicio ${i+1}"></button>`).join('')}</div><button class="icon-btn" type="button" data-a="focoSig" aria-label="Ejercicio siguiente" ${S.focoI>=S.ejs.length-1?'disabled':''}>${svg('arriba',2).replace('<svg','<svg style="transform:rotate(90deg)"')}</button></div>`:''}
    ${S.ejs.map((x,i)=>{if(foco&&i!==S.focoI)return '';const e=CATID[x.id]||{n:x.id,m:'Pecho'},sug=sugerencia(x),u=ultimaVez(x.id);
      return `<div class="tarjeta ej-sesion ${foco?'foco':''}" data-i="${i}"><div class="cab"><img src="${icono(e.m)}" alt="" width="46" height="46"><div style="flex:1;min-width:0"><h3>${esc(e.n)}</h3><p>${x.series.length} × ${x.reps[0]}–${x.reps[1]}${x.seg?' s':''} · RIR ${x.rir} · descanso ${tDesc(x.desc)}${x.ss?' · <b class="ss-txt">superserie con el siguiente</b>':''}</p>${x.ind?`<p class="ind-ses">${esc(x.ind)}</p>`:''}</div>${e.t==='PESO_REPS'?`<button class="btn btn-sec btn-peq" type="button" data-a="calentar">Calentar</button>`:''}<button class="icon-btn peq" type="button" data-a="ficha" aria-label="Ver ficha">${svg('libro',2)}</button></div>
       <p class="sugerencia">${sug.sube?'▲ ':''}${esc(sug.txt)}${(()=>{const n=u&&u.s.ejs.find(y=>y.id===x.id)?.nota;return n?`<br><span class="muy-tenue">Tu nota de la última vez: “${esc(n)}”</span>`:''})()}</p>
       <div style="overflow-x:auto"><table class="series-t"><thead><tr><th>#</th><th>Anterior</th><th>Kg</th><th>${x.seg?'Seg':'Reps'}</th>${conRir?'<th>RIR</th>':''}<th></th></tr></thead><tbody>
        ${x.series.map((z,j)=>filaSerie(x,j,z,u?.series[j],sug)).join('')}</tbody></table></div>
       <div class="pie"><div class="fila-btns"><button class="link-btn" type="button" data-a="s+">+ Serie</button>${x.series.length>1?'<button class="link-btn" type="button" data-a="s-">− Serie</button>':''}</div><span class="muy-tenue" style="font-size:12.5px">${mejor1RM(x.id)?'Mejor 1RM est.: '+fmt(mejor1RM(x.id))+' kg':''}</span></div>
       <details class="nota-ej" ${x.nota?'open':''}><summary>Nota del ejercicio</summary><textarea class="input" rows="2" data-nota placeholder="Agarre, molestias, sensaciones…" aria-label="Nota de ${esc(e.n)}">${esc(x.nota||'')}</textarea></details></div>`}).join('')}
    <button class="btn btn-sec anadir-ses" type="button" data-a="anadirEj">${svg('mas',2)}Añadir ejercicio a la sesión</button>
    <div class="tarjeta" style="padding:18px;display:flex;flex-direction:column;gap:12px"><label class="etq" for="notaSes">¿Cómo ha ido? (opcional)</label><textarea id="notaSes" class="input" rows="2" placeholder="Pesado pero limpio">${esc(S.nota)}</textarea>
     <div class="fila-btns" style="justify-content:space-between"><button class="btn btn-peligro btn-peq" type="button" data-a="descartar">Descartar</button><button class="btn btn-pri" type="button" data-a="terminar">${svg('check',2)}Terminar sesión</button></div></div>
   </div>
   <div class="barra-ses" role="region" aria-label="Progreso de la sesión"><button type="button" class="bs-desc" data-a="d+" aria-label="Descanso, toca para sumar 15 segundos"><small>Descanso</small><b id="dTxt2" class="num">—</b></button><div class="bs-prog"><span class="num">${hechas}/${total} series</span><i><b style="width:${total?hechas/total*100:0}%"></b></i></div><button class="btn btn-pri btn-peq" type="button" data-a="terminar">${svg('check',2)}Terminar</button></div>
   <aside class="reloj-flot"><div class="tarjeta"><div class="reloj"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--inner)" stroke-width="9"/><circle id="dAro" cx="50" cy="50" r="40" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-dasharray="251.3" stroke-dashoffset="251.3" transform="rotate(-90 50 50)"/></svg>
      <div class="reloj-txt"><small class="etq">Descanso</small><br><b id="dTxt" aria-live="off">—</b><div class="fila-btns" style="gap:4px;margin-top:4px"><button class="link-btn" type="button" data-a="d-">−15</button><button class="link-btn" type="button" data-a="d+">+15</button></div></div></div></div>
    <div class="tarjeta resumen-ses"><span class="sub">Esta sesión</span><div class="kpis"><div><b class="num" id="kVol">0</b><span>kg de volumen</span></div><div><b class="num" id="kPr">0</b><span>récords</span></div></div>
     <p class="nota" style="margin-top:10px">Al marcar una serie arranca el descanso. Si dejas un campo vacío, se usa el valor sugerido.</p></div></aside></div>`;
  const pintaKpis=()=>{let v=0,p=0;S.ejs.forEach(x=>x.series.forEach(z=>{if(z.hecha){v+=(+z.kg||0)*(+z.reps||0);if(z.pr)p++}}));const kv=$('#kVol');if(kv){kv.textContent=Math.round(v).toLocaleString('es-ES');$('#kPr').textContent=p}};
  pintaKpis();
  const pintaReloj=()=>{const el=$('#relojSes');if(!el)return clearInterval(relojSes);const s=Math.floor((Date.now()-S.inicio)/1000);el.textContent=(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(s>=3600?2:1,'0')+':'+String(s%60).padStart(2,'0')};
  pintaReloj();relojSes=setInterval(pintaReloj,1000);clearInterval(descanso.t);if(descanso.total){tickDescanso();descanso.t=setInterval(tickDescanso,500)}
  if(foco){let x0=null,y0=null;RC().ontouchstart=e=>{if(e.target.closest('input,textarea,select'))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY};RC().ontouchend=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){const n=(S.focoI||0)+(dx<0?1:-1);if(n>=0&&n<S.ejs.length){S.focoI=n;guardar();pintarEntrenar()}}}}else{RC().ontouchstart=null;RC().ontouchend=null}
  $('#notaSes').oninput=e=>{S.nota=e.target.value.slice(0,300);guardar()};
  RC().onchange=e=>{const el=e.target;if(el.dataset.k!=='rir')return;const i=+el.closest('[data-i]').dataset.i,j=+el.closest('[data-j]').dataset.j;S.ejs[i].series[j].rir=el.value;guardar()};
  RC().oninput=e=>{const el=e.target;if(el.dataset.k==='rir')return;if(el.dataset.k==='kg'){const sm=el.parentElement.querySelector('.discos-ses');if(sm){const dl=+el.value.replace(',','.')>20?discosPorLado(+el.value.replace(',','.'),20):null;sm.textContent=dl&&dl.l.length?'lado: '+dl.l.map(fmtKg).join('+'):''}}if(el.hasAttribute('data-nota')){S.ejs[+el.closest('[data-i]').dataset.i].nota=el.value.slice(0,200);guardar();return}if(!el.dataset.k)return;const i=+el.closest('[data-i]').dataset.i,j=+el.closest('[data-j]').dataset.j;S.ejs[i].series[j][el.dataset.k]=el.value.replace(',','.');guardar()};
  RC().onclick=e=>{const fp=e.target.closest('[data-foco]');if(fp){S.focoI=+fp.dataset.foco;guardar();pintarEntrenar();return}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='d-'){if(descanso.total){descanso.fin-=15000;tickDescanso()}return}
    if(a==='d+'){if(!descanso.total){iniciarDescanso(15)}else{descanso.fin+=15000;descanso.total+=15;tickDescanso()}return}
    if(a==='descartar'){confirmar('Descartar sesión','Se borra lo que llevas apuntado en esta sesión.',()=>{E.enCurso=null;descanso.total=0;guardar();pintarEntrenar()},'Descartar');return}
    if(a==='terminar'){terminarSesion();return}
    if(a==='anadirEj'){anadirEnSesion();return}
    if(a==='foco'){guardarLS('modoFoco',!foco);pintarEntrenar();return}
    if(a==='rirSerie'){guardarLS('rirSerie',!conRir);pintarEntrenar();return}
    if(a==='focoAnt'||a==='focoSig'){S.focoI=Math.max(0,Math.min(S.ejs.length-1,(S.focoI||0)+(a==='focoSig'?1:-1)));guardar();pintarEntrenar();return}
    const card=b.closest('[data-i]');if(!card)return;const i=+card.dataset.i,x=S.ejs[i];
    if(a==='ficha'){abrirFicha(x.id);return}
    if(a==='calentar'){const sug=sugerencia(x);dialogoCalentar(x,+x.series[0].kg||sug.kg||0);return}
    if(a==='s+'){const ult=x.series[x.series.length-1];x.series.push({kg:ult?.kg||'',reps:'',hecha:false});guardar();pintarEntrenar();return}
    if(a==='s-'){x.series.pop();guardar();pintarEntrenar();return}
    if(a==='check'){const j=+b.closest('[data-j]').dataset.j,z=x.series[j];
      try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)()}catch(err){}
      if(!z.hecha){const sug=sugerencia(x);const fila=b.closest('tr');
        if(z.kg===''){const ph=fila.querySelector('[data-k="kg"]')?.placeholder;z.kg=ph&&ph!=='kg'?ph.replace(',','.'):''}
        if(z.reps===''){z.reps=String(sug.reps??x.reps[0])}
        if(!(+z.reps>0)){toast('Pon las repeticiones');return}
        z.hecha=true;
        const v=rm(+z.kg,+z.reps),previo=Math.max(mejor1RM(x.id),...x.series.filter((o,k)=>k!==j&&o.hecha).map(o=>rm(+o.kg,+o.reps)||0));
        z.pr=!!(v&&+z.kg>0&&v>previo&&mejor1RM(x.id)>0);
        if(+z.reps>60||+z.kg>500)toast('Comprueba esto: '+z.kg+' kg × '+z.reps+' parece un dedo de más');
        else if(z.pr){toast(`Nuevo récord: ${fmt(v)} kg de 1RM estimado`);setTimeout(()=>celebrar(card),50)}
        iniciarDescanso(x.ss?15:(x.desc||90));if(x.ss)toast('Superserie: pasa al siguiente ejercicio');
        if(foco&&x.series.every(z=>z.hecha)&&i<S.ejs.length-1){S.focoI=i+1;setTimeout(()=>toast('Siguiente: '+(CATID[S.ejs[i+1].id]?.n||'')),400)}
      }else{z.hecha=false;z.pr=false}
      guardar();const y=scrollY;pintarEntrenar();scrollTo(0,y);
    }
  };
}
function terminarSesion(){
  const S=E.enCurso;if(!S)return;
  const ejs=S.ejs.map(x=>Object.assign({id:x.id,series:x.series.filter(z=>z.hecha&&+z.reps>0).map(z=>Object.assign({kg:+z.kg||0,reps:+z.reps},z.rir?{rir:z.rir}:{}))},x.nota?{nota:x.nota}:{})).filter(x=>x.series.length);
  if(!ejs.length){confirmar('Sin series marcadas','No has marcado ninguna serie como hecha. ¿Descartar la sesión?',()=>{E.enCurso=null;guardar();pintarEntrenar()},'Descartar');return}
  const vol=ejs.reduce((a,x)=>a+x.series.reduce((b,z)=>b+z.kg*z.reps,0),0);
  const prs=[];ejs.forEach(x=>{const prev=mejor1RM(x.id),best=Math.max(...x.series.map(z=>rm(z.kg,z.reps)||0));if(best>prev&&prev>0&&x.series.some(z=>z.kg>0))prs.push({id:x.id,rm:best,antes:prev})});
  const raras=[];ejs.forEach(x=>x.series.forEach(z=>{const m=mejor1RM(x.id);if(z.reps>60||z.kg>500||(m>0&&z.kg>m*1.6&&z.kg-m>25))raras.push(`${CATID[x.id]?.n}: ${z.kg} kg × ${z.reps}`)}));
  const dur=Math.round((Date.now()-S.inicio)/60000);
  const c=abrirDialogo({titulo:raras.length?'Comprueba esto':'Terminar sesión',cuerpo:`
    ${raras.length?`<p class="aviso">${raras.map(esc).join('<br>')}<br>Si es un dedo de más, se quedará en tus récords y gráficas. Vuelve y corrígelo, o guarda si es real.</p>`:''}
    <div class="kpis" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div><b>${dur}</b><span>minutos</span></div><div><b>${ejs.reduce((a,x)=>a+x.series.length,0)}</b><span>series</span></div><div><b>${Math.round(vol).toLocaleString('es-ES')}</b><span>kg de volumen</span></div><div><b>${prs.length}</b><span>récords</span></div></div>
    ${prs.length?`<ul class="consejos">${prs.map(p=>`<li>${esc(CATID[p.id]?.n)}: ${fmt(p.antes)} → <b>${fmt(p.rm)}</b> kg de 1RM estimado</li>`).join('')}</ul>`:''}
    ${(()=>{const l=frasesDisponibles();if(!l.length)return '';const [t,a]=l[Math.floor(Math.random()*l.length)];return `<blockquote class="cita-fin">“${esc(t)}”<small>${esc(NOMBRE[a]||a)}</small></blockquote>`})()}
    ${(()=>{const ant=E.sesiones.filter(s=>s.diaId===S.diaId).pop();if(!ant)return '';const d=vol-ant.volumen;return `<p class="tenue">Respecto a la vez anterior de este día: ${d>=0?'+':''}${Math.round(d).toLocaleString('es-ES')} kg de volumen.</p>`})()}`,
    pie:`<button class="btn btn-sec btn-peq" type="button" data-cerrar>Volver</button><button class="btn btn-pri btn-peq" type="button" id="okFin">Guardar sesión</button>`});
  $('#okFin',c).onclick=()=>{
    E.sesiones.push({id:S.id,rutinaId:S.rutinaId,rutinaNombre:S.rutinaNombre,diaId:S.diaId,diaNombre:S.diaNombre,inicio:S.inicio,fin:Date.now(),nota:S.nota,ejs,volumen:Math.round(vol),prs:prs.map(p=>p.id)});
    E.enCurso=null;descanso.total=0;mantenerPantalla(false);guardar();cerrarDialogo();const guardada=E.sesiones[E.sesiones.length-1];setTimeout(()=>{const t=$('#toast');t.innerHTML=`${t.textContent} · <button class="link-btn" type="button" id="tImg">Imagen</button>`;const bi=$('#tImg');if(bi)bi.onclick=()=>tarjetaSesion(guardada).then(cv=>compartirImagen(cv,'nefralis-sesion.png'))},30);
    const vuelta=E.sesiones.length>1&&(Date.now()-E.sesiones[E.sesiones.length-2].fin)>10*864e5;
    toast(vuelta?'Bienvenido de vuelta. Seguimos desde aquí.':prs.length?`Sesión guardada · ${prs.length} ${prs.length===1?'récord':'récords'}`:'Sesión guardada');
    pintarModulos();irSub('historial');
  };
}

/* ───────── historial ───────── */
function semanaDe(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
function datosEjemplo(){
  const out=[],base=Date.now()-11*7*864e5,plan=[['press_banca_barra',70,8],['remo_bajo_polea',55,10],['sentadilla_barra',90,6],['peso_muerto_rumano',80,8],['press_militar_barra',40,8]];
  for(let w=0;w<12;w++)for(const d of [0,2,4]){if(Math.random()<.12)continue;const t=base+(w*7+d)*864e5+18*3600e3;if(t>Date.now())continue;const ejs=plan.map(([id,kg,r])=>({id,series:[0,1,2].map(k=>({kg:kg+w*1.25-(k?0:0),reps:r-(k>1?1:0)}))}));
    out.push({id:'ej'+w+d,rutinaNombre:'Ejemplo',diaNombre:['Cuerpo completo A','Cuerpo completo B','Cuerpo completo C'][d/2],diaId:'x'+d,inicio:t-3600e3,fin:t,nota:'',ejs,volumen:Math.round(ejs.reduce((a,x)=>a+x.series.reduce((b,z)=>b+z.kg*z.reps,0),0)),prs:[]})}
  return out;
}
let verEjemplo=false;
function pintarHistorial(){
  const real=E.sesiones.length>0,ses=real?E.sesiones:(verEjemplo?datosEjemplo():[]);
  if(histTab!=='resumen'&&(ses.length||histTab==='peso')){RC().innerHTML=tabsHist()+(!real&&histTab!=='peso'?'<p class="aviso" style="margin-bottom:14px">Estás viendo datos de ejemplo.</p>':'')+'<div id="histOtra"></div>';enlazarTabsHist();pintarHistOtra(histTab==='peso'?E.sesiones:ses);return}
  if(!ses.length){RC().innerHTML=tabsHist()+`<div class="tarjeta vacio"><h3>Tres semanas registradas y ya puedes comparar</h3><p>Aquí verás tu volumen semanal, tu constancia y la evolución del 1RM estimado de cada ejercicio. Empieza con tu primera sesión.</p>
    <div class="fila-btns" style="justify-content:center"><button class="btn btn-pri" type="button" data-a="ent">Entrenar</button><button class="btn btn-sec" type="button" data-a="ejemplo">Ver con datos de ejemplo</button></div></div>`;
    enlazarTabsHist();RC().onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='ent')irSub('entrenar');if(a==='ejemplo'){verEjemplo=true;pintarHistorial()}};return}
  const ahora=Date.now(),mes=new Date();mes.setDate(1);mes.setHours(0,0,0,0);
  const vt=ses.reduce((a,s)=>a+(s.volumen||0),0);
  const nPR=real?ses.reduce((a,s)=>a+(s.prs?.length||0),0):0;
  // volumen por semana, 12 semanas
  const sem0=semanaDe(ahora),semanas=Array.from({length:12},(_,i)=>sem0-(11-i)*7*864e5);
  const volSem=semanas.map(w=>ses.filter(s=>semanaDe(s.fin)===w).reduce((a,s)=>a+(s.volumen||0),0));
  const maxV=Math.max(...volSem,1),W=600,H=200,bw=W/12;
  const barras=volSem.map((v,i)=>{const h=v/maxV*(H-40);return `<rect x="${i*bw+8}" y="${H-22-h}" width="${bw-16}" height="${Math.max(h,1)}" rx="4" style="fill:${i===11?'var(--accent)':'rgba(var(--accent-rgb),.45)'}"><title>${new Date(semanas[i]).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}: ${Math.round(v).toLocaleString('es-ES')} kg</title></rect>
     ${i%2===1||i===11?`<text x="${i*bw+bw/2}" y="${H-6}" text-anchor="middle" style="fill:var(--fg-3);font-size:11px">${new Date(semanas[i]).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</text>`:''}`}).join('');
  const maxTxt=`<text x="0" y="12" style="fill:var(--fg-3);font-size:11px">${Math.round(maxV/1000*10)/10} t</text><line x1="0" x2="${W}" y1="${H-22-(H-40)}" y2="${H-22-(H-40)}" style="stroke:var(--line)" stroke-dasharray="3 4"/>`;
  // mapa de constancia: 16 semanas
  const dias=new Set(ses.map(s=>new Date(s.fin).toDateString()));const inicioMapa=sem0-15*7*864e5;
  const celdas=Array.from({length:16*7},(_,k)=>{const t=inicioMapa+k*864e5;const ds=new Date(t).toDateString();const futuro=t>ahora;return `<i class="${dias.has(ds)?'n2':''}" style="${futuro?'opacity:.25':''}" title="${new Date(t).toLocaleDateString('es-ES')}"></i>`}).join('');
  // récords por ejercicio
  const porEj={};ses.forEach(s=>s.ejs.forEach(x=>{const b=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));if(!b)return;(porEj[x.id]=porEj[x.id]||[]).push([s.fin,b])}));
  const filasR=Object.entries(porEj).map(([id,l])=>{const best=l.reduce((a,b)=>b[1]>a[1]?b:a);const pts=l.slice(-10);const mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1]));
    const sp=pts.length>1?`<svg width="90" height="26" viewBox="0 0 90 26" aria-hidden="true"><polyline fill="none" style="stroke:var(--accent)" stroke-width="2" points="${pts.map((p,i)=>`${i/(pts.length-1)*86+2},${22-(mx>mn?(p[1]-mn)/(mx-mn)*18:9)}`).join(' ')}"/></svg>`:'';
    return [best[1],`<tr><td>${esc(CATID[id]?.n||id)}</td><td class="n"><b>${fmt(best[1])}</b> kg</td><td class="n muy-tenue">${new Date(best[0]).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</td><td>${sp}</td></tr>`]}).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');
  RC().innerHTML=tabsHist()+`${!real?'<p class="aviso" style="margin-bottom:14px">Estás viendo datos de ejemplo. Desaparecen en cuanto guardes tu primera sesión.</p>':''}
   <div class="hist-top"><div class="tarjeta"><b>${ses.length}</b><span>sesiones</span></div><div class="tarjeta"><b>${ses.filter(s=>s.fin>=mes.getTime()).length}</b><span>este mes</span></div><div class="tarjeta"><b>${fmt(vt/1000,1)} t</b><span>de volumen total</span></div><div class="tarjeta"><b>${real?nPR:'—'}</b><span>récords batidos</span></div></div>
   <div class="hist-grid">
    <div style="display:flex;flex-direction:column;gap:16px">
     <div class="tarjeta" style="padding:18px"><span class="sub">Volumen por semana</span><svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Volumen semanal de las últimas 12 semanas" style="margin-top:12px">${maxTxt}${barras}</svg></div>
     <div class="tarjeta" style="padding:0;overflow:hidden"><div style="padding:16px 16px 6px" class="fila-btns"><span class="sub">Sesiones</span>${real?`<button class="link-btn" type="button" data-a="csv" style="margin-left:auto">${svg('descargar',2).replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')} CSV</button>`:''}</div>
      ${[...ses].reverse().slice(0,30).map(s=>`<details class="sesion-h"><summary><span><b>${esc(s.diaNombre)}</b><small>${new Date(s.fin).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})} · ${esc(s.rutinaNombre)}</small></span><span class="num">${Math.round(s.volumen||0).toLocaleString('es-ES')} kg${s.prs?.length?' <span class="pr-tag">'+s.prs.length+' PR</span>':''}</span></summary>
        <div class="det">${s.ejs.map(x=>`<span><b style="color:var(--fg)">${esc(CATID[x.id]?.n||x.id)}</b>: ${x.series.map(z=>(z.kg?fmtKg(z.kg)+'×':'')+z.reps).join(', ')}${x.nota?` <i class="muy-tenue">· ${esc(x.nota)}</i>`:''}</span>`).join('')}${s.nota?`<span style="font-style:italic">“${esc(s.nota)}”</span>`:''}
        ${real?`<span class="fila-btns"><button class="link-btn" type="button" data-a="imgSes" data-s="${s.id}" style="padding-left:0">Imagen para compartir</button><button class="link-btn" type="button" data-a="borrarSes" data-s="${s.id}" style="color:#F2A29D">Eliminar sesión</button></span>`:''}</div></details>`).join('')}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
     ${seriesReales(ses)}
     <div class="tarjeta" style="padding:18px"><span class="sub">Constancia</span><div class="mapa" style="--cols:16">${celdas}</div><p class="nota" style="margin-top:10px">Últimas 16 semanas, de lunes a domingo. Descansar no rompe nada.</p></div>
     <div class="tarjeta" style="padding:0;overflow:hidden"><div style="padding:16px 16px 4px"><span class="sub">Mejor 1RM estimado</span></div><div style="overflow-x:auto"><table class="records-t"><thead><tr><th>Ejercicio</th><th style="text-align:right">1RM</th><th style="text-align:right">Fecha</th><th>Tendencia</th></tr></thead><tbody>${filasR||'<tr><td colspan="4" class="tenue">Sin series con peso todavía.</td></tr>'}</tbody></table></div></div>
    </div></div>`;
  enlazarTabsHist();
  RC().onclick=e=>{const z=e.target.closest('[data-musculo]');if(z){filtrarMusculo(z.dataset.musculo);return}const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='imgSes'){const s=E.sesiones.find(x=>x.id===b.dataset.s);if(s){toast('Preparando la imagen…');tarjetaSesion(s).then(cv=>compartirImagen(cv,'nefralis-sesion.png'))}return}
    if(b.dataset.a==='borrarSes'){const s=E.sesiones.find(x=>x.id===b.dataset.s);if(s)confirmar('Eliminar sesión',`Se elimina la sesión de “${esc(s.diaNombre)}” del ${new Date(s.fin).toLocaleDateString('es-ES')}. Sus series dejarán de contar en récords y gráficas.`,()=>{E.sesiones=E.sesiones.filter(x=>x!==s);guardar();pintarHistorial();pintarModulos()})}
    if(b.dataset.a==='csv'){const L=['fecha,rutina,dia,ejercicio,serie,kg,reps,1rm_estimado'];E.sesiones.forEach(s=>s.ejs.forEach(x=>x.series.forEach((z,k)=>L.push([new Date(s.fin).toISOString().slice(0,10),s.rutinaNombre,s.diaNombre,CATID[x.id]?.n||x.id,k+1,z.kg,z.reps,rm(z.kg,z.reps)?fmt(rm(z.kg,z.reps)).replace(',','.'):''].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(','))))); ofrecerArchivo('nefralis-sesiones.csv',L.join('\n'),'text/csv')}
  };
}
