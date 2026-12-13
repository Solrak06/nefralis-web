/* ═════════════ Sesión por tiempos: asaltos de trabajo y descanso ═════════════ */
const AS={i:0,r:0,fase:'prep',fin:0,pausa:0,t:null,wake:null};
function tono(f,dur,vol){try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)();const o=audioCx.createOscillator(),g=audioCx.createGain();o.frequency.value=f;o.connect(g);g.connect(audioCx.destination);const t=audioCx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.start(t);o.stop(t+dur+.05)}catch(e){}}
function faseDur(S){const x=S.ejs[AS.i];return AS.fase==='prep'?10:AS.fase==='trabajo'?(x.trab||60):(x.desc||30)}
function avanzarFase(S){
  const x=S.ejs[AS.i];
  if(AS.fase==='prep'||AS.fase==='descanso'){AS.fase='trabajo';tono(880,.5,.25);try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}}
  else{const z=x.series[AS.r];if(z){z.hecha=true;z.reps=x.trab||60;z.kg=''}
    AS.r++;
    if(AS.r>=x.series.length){AS.r=0;AS.i++;
      if(AS.i>=S.ejs.length){clearInterval(AS.t);AS.fase='fin';guardar();tono(660,.3);setTimeout(()=>tono(880,.6),350);pintarAsaltos(S);celebrar($('.asalto-reloj'));return}
      AS.fase='prep';}else AS.fase='descanso';
    tono(440,.6,.22)}
  AS.fin=Date.now()+faseDur(S)*1000;guardar();pintarAsaltos(S);
}
function tickAsalto(S){
  if(AS.pausa||AS.fase==='fin')return;
  const q=Math.max(0,Math.ceil((AS.fin-Date.now())/1000));
  const el=$('#asT');if(!el){clearInterval(AS.t);return}
  el.textContent=Math.floor(q/60)+':'+String(q%60).padStart(2,'0');
  const tot=faseDur(S);$('#asAro').style.strokeDashoffset=(1-q/tot)*578;
  if(q<=3&&q>0&&AS.ultimo!==q){AS.ultimo=q;tono(620,.12,.15)}
  if(q<=0){AS.ultimo=null;avanzarFase(S)}
}
function pintarAsaltos(S){
  clearInterval(AS.t);
  if(S.id!==AS.ses){Object.assign(AS,{ses:S.id,i:0,r:0,fase:'listo',fin:0,pausa:0})}
  const x=S.ejs[Math.min(AS.i,S.ejs.length-1)],e=CATID[x.id]||{n:x.id},sig=AS.r+1<x.series.length?null:S.ejs[AS.i+1];
  const tot=S.ejs.reduce((a,y)=>a+y.series.length,0),hechas=S.ejs.reduce((a,y)=>a+y.series.filter(z=>z.hecha).length,0);
  const etq={listo:'Preparado',prep:'Prepárate',trabajo:'Trabajo',descanso:'Descanso',fin:'Sesión completa'}[AS.fase];
  RC().innerHTML=`<div class="entreno-cab"><div><span class="sub">${esc(S.rutinaNombre)}</span><h2 style="margin-top:6px">${esc(S.diaNombre)}</h2></div><div class="fila-btns"><span class="pill num">${hechas}/${tot} asaltos</span></div></div>
   <div class="tarjeta asalto fase-${AS.fase}">
    <div class="asalto-reloj"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" style="stroke:var(--inner)" stroke-width="10"/><circle id="asAro" cx="100" cy="100" r="92" fill="none" class="aro-fase" stroke-width="10" stroke-linecap="round" stroke-dasharray="578" stroke-dashoffset="${AS.fase==='listo'||AS.fase==='fin'?0:578}" transform="rotate(-90 100 100)"/></svg>
     <div class="asalto-centro"><span class="fase">${etq}</span><b id="asT" class="num">${AS.fase==='listo'?tDesc(x.trab||60):AS.fase==='fin'?'✓':''}</b><span class="num">${AS.fase==='fin'?'':`Asalto ${Math.min(AS.r+1,x.series.length)} de ${x.series.length}`}</span></div></div>
    <div class="asalto-info">${AS.fase==='fin'?`<h3>Buen trabajo</h3><p class="tenue">Has completado todos los asaltos. Guarda la sesión para que cuente en tu historial.</p>`:
      `<span class="etq">Ejercicio ${AS.i+1} de ${S.ejs.length}</span><h3>${esc(e.n)}</h3>${e.box?`<p class="consejo">“${esc(e.box.c)}”</p>`:''}<p class="tenue">${tDesc(x.trab||60)} de trabajo · ${tDesc(x.desc||30)} de descanso</p>
      ${sig?`<p class="nota">Después: ${esc(CATID[sig.id]?.n||'')}</p>`:''}`}
     <div class="fila-btns" style="margin-top:8px">${AS.fase==='fin'?`<button class="btn btn-pri" type="button" data-as="terminar">${svg('check',2)}Guardar sesión</button>`:
      AS.fase==='listo'?`<button class="btn btn-pri" type="button" data-as="go">${svg('play',2)}Empezar</button>`:
      `<button class="btn btn-pri" type="button" data-as="pausa">${AS.pausa?'Seguir':'Pausa'}</button><button class="btn btn-sec" type="button" data-as="saltar">Saltar fase</button>`}
      <button class="btn btn-peligro btn-peq" type="button" data-as="descartar">Descartar</button></div></div>
   </div>
   <div class="lista-asaltos">${S.ejs.map((y,i)=>`<div class="${i===AS.i&&AS.fase!=='fin'?'actual':''}"><b>${esc(CATID[y.id]?.n||'')}</b><span class="puntos">${y.series.map(z=>`<i class="${z.hecha?'ok':''}"></i>`).join('')}</span></div>`).join('')}</div>`;
  if(['prep','trabajo','descanso'].includes(AS.fase)&&!AS.pausa){AS.t=setInterval(()=>tickAsalto(S),250);tickAsalto(S)}
  RC().onclick=ev=>{const b=ev.target.closest('[data-as]');if(!b)return;const a=b.dataset.as;
    if(a==='go'){try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
      try{navigator.wakeLock?.request('screen').then(w=>{AS.wake=w},()=>{})}catch(e){}
      AS.fase='prep';AS.fin=Date.now()+10000;tono(660,.2);pintarAsaltos(S)}
    if(a==='pausa'){if(AS.pausa){AS.fin=Date.now()+AS.pausa;AS.pausa=0}else{AS.pausa=Math.max(0,AS.fin-Date.now())}pintarAsaltos(S)}
    if(a==='saltar'){avanzarFase(S)}
    if(a==='terminar'){try{AS.wake?.release()}catch(e){}terminarSesion()}
    if(a==='descartar')confirmar('Descartar sesión','Se borra lo que llevas de esta sesión.',()=>{clearInterval(AS.t);try{AS.wake?.release()}catch(e){}E.enCurso=null;AS.ses=null;guardar();pintarEntrenar()},'Descartar');
  };
}
