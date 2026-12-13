/* ═════════════ Insignias reales, objetivos de fuerza y racha de semanas ═════════════ */
function semanasSeguidas(){
  const sem=new Set(E.sesiones.map(s=>semanaDe(s.fin)));let n=0,w=semanaDe(Date.now());
  if(!sem.has(w))w-=7*864e5; // la semana actual aún puede llegar
  while(sem.has(w)){n++;w-=7*864e5}return n;
}
function diasSeguidosMax(){const d=[...new Set(E.sesiones.map(s=>{const x=new Date(s.fin);x.setHours(0,0,0,0);return x.getTime()}))].sort((a,b)=>a-b);let m=0,c=0,prev=null;d.forEach(t=>{c=prev!=null&&Math.round((t-prev)/864e5)===1?c+1:1;m=Math.max(m,c);prev=t});return m}
function trimestreAcero(){const porSem={};E.sesiones.forEach(s=>{const w=semanaDe(s.fin);porSem[w]=(porSem[w]||0)+1});let m=0,c=0;const ws=Object.keys(porSem).map(Number).sort((a,b)=>a-b);let prev=null;ws.forEach(w=>{if(porSem[w]>=3){c=prev!=null&&Math.round((w-prev)/(7*864e5))===1&&porSem[prev]>=3?c+1:1;m=Math.max(m,c)}prev=w});return m}
function contarPRs(){let n=0;const best={};E.sesiones.forEach(s=>s.ejs.forEach(x=>{const b=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));if(!b)return;if(best[x.id]&&b>best[x.id])n++;if(!best[x.id]||b>best[x.id])best[x.id]=b}));return n}
function insigniasReales(){
  const ses=E.sesiones,hora=s=>new Date(s.fin).getHours();
  const ton=ses.reduce((a,s)=>a+(s.volumen||0),0)/1000;
  return [
   ['Primer paso','Completa tu primera sesión','bronce','diana',ses.length,1],
   ['Semana de hierro','Entrena 7 días seguidos','plata','llama',diasSeguidosMax(),7],
   ['Madrugador','Termina 10 sesiones antes de las 8:00','plata','sol',ses.filter(s=>hora(s)<8).length,10],
   ['Búho','Termina 10 sesiones a partir de las 22:00','plata','luna',ses.filter(s=>hora(s)>=22).length,10],
   ['Cazador de récords','Supera 10 veces tu mejor 1RM estimado de un ejercicio','plata','flecha',contarPRs(),10],
   ['Trimestre de acero','Entrena al menos 3 días por semana durante 12 semanas seguidas','oro','calendario',trimestreAcero(),12],
   ['Atlas','Levanta 1.000 toneladas en total','platino','globo',ton,1000],
   ['Espartano','Completa 500 sesiones','platino','escudo',ses.length,500]
  ].map(([n,d,r,g,v,obj])=>[n,d,r,g,Math.min(1,v/obj),`${fmt(Math.min(v,obj),v%1&&v<obj?1:0)} / ${fmt(obj,0)}`]);
}
function pintarVitrina(){
  const reales=E.sesiones.length>0;
  const lista=reales?insigniasReales():INS.map(x=>[...x,'']);
  $('#vitrina').innerHTML=lista.map(([n,d,r,g,p,txt],i)=>{const [c1,c2,rn]=RANGOS_M[r],ok=p>=1,C=2*Math.PI*44;
    return `<div class="insignia ${ok?'ganada':''}"><svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="gm${i}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
      <circle r="44" fill="none" stroke="#26282C" stroke-width="4"/>${ok?'':`<circle r="44" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90)"/>`}
      <circle r="36" fill="${ok?`url(#gm${i})`:'#2c2e33'}" stroke="${ok?c2:'#45484f'}" stroke-width="2"/>
      <g fill="none" stroke="${ok?'rgba(20,16,10,.78)':'#8D939B'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${GLIFO[g]}</g></svg>
      <span class="rango" style="color:${ok?c1:'var(--fg-3)'}">${ok?rn:Math.round(p*100)+' %'}</span><h3>${n}</h3><p>${d}</p>${txt?`<small class="num muy-tenue">${txt}</small>`:''}</div>`}).join('');
  const t=$('#vitrinaNota');if(t)t.textContent=reales?'Calculadas con tus sesiones de esta web. En la app, además, cuentan las de nutrición y alguna más.':'Vitrina de ejemplo: en cuanto registres tu primera sesión, se calculan con tus datos.';
}
refrescos.push(pintarVitrina);

/* objetivos de fuerza */
function progresoObjetivo(o){
  const pts=[];E.sesiones.forEach(s=>s.ejs.forEach(x=>{if(x.id!==o.id)return;const b=Math.max(0,...x.series.map(z=>rm(z.kg,z.reps)||0));if(b)pts.push([s.fin,b])}));
  const actual=pts.length?Math.max(...pts.map(p=>p[1])):0;
  let semanas=null;const rec=pts.filter(p=>p[0]>Date.now()-56*864e5);
  if(rec.length>=3&&actual<o.kg){const n=rec.length,mx=rec.reduce((a,p)=>a+p[0],0)/n,my=rec.reduce((a,p)=>a+p[1],0)/n;const num=rec.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0),den=rec.reduce((a,p)=>a+(p[0]-mx)**2,0);const pend=den?num/den*7*864e5:0;if(pend>0.05)semanas=Math.ceil((o.kg-actual)/pend)}
  return{actual,p:o.kg?Math.min(1,actual/o.kg):0,semanas,hecho:actual>=o.kg};
}
function fijarObjetivo(id){
  const e=CATID[id],act=mejor1RM(id);
  const c=abrirDialogo({titulo:'Objetivo de fuerza',cuerpo:`<p class="tenue">${esc(e.n)}. Tu mejor 1RM estimado: <b>${act?fmt(act)+' kg':'sin registros todavía'}</b>.</p>
    <div class="campo"><label for="objKg">Quiero llegar a (1RM, kg)</label><input id="objKg" type="number" inputmode="decimal" step="2.5" value="${act?redondear(act*1.1):''}" placeholder="100"></div>
    <p class="nota">Un objetivo realista suele estar entre un 5 y un 15 % por encima de tu marca para los próximos dos o tres meses. La estimación de plazo usa tu ritmo de las últimas ocho semanas.</p>`,
    pie:`<button class="btn btn-pri btn-peq" type="button" id="objOk">Fijar objetivo</button>`});
  $('#objOk',c).onclick=()=>{const kg=+$('#objKg',c).value;if(!(kg>0)){toast('Escribe un peso');return}E.objetivos=(E.objetivos||[]).filter(o=>o.id!==id);E.objetivos.push({id,kg,creado:Date.now()});guardar();cerrarDialogo();toast('Objetivo fijado');refrescarTodo()};
}
function tarjetaObjetivos(){
  const l=E.objetivos||[];if(!l.length)return '';
  return `<div class="objetivos">${l.map(o=>{const e=CATID[o.id]||{n:o.id,m:'Pecho'},pr=progresoObjetivo(o);
    return `<div class="tarjeta objetivo ${pr.hecho?'hecho':''}"><img src="${icono(e.m)}" alt=""><div><b>${esc(e.n)}</b><div class="obj-barra"><i style="width:${pr.p*100}%"></i></div>
      <small>${pr.hecho?'Objetivo conseguido. Fija otro cuando quieras.':pr.actual?`${fmt(pr.actual)} de ${fmtKg(o.kg)} kg${pr.semanas?` · a tu ritmo, unas ${pr.semanas} semanas`:' · sigue sumando sesiones para estimar el plazo'}`:`Sin registros todavía · objetivo ${fmtKg(o.kg)} kg`}</small></div>
      <button class="icon-btn peq" type="button" data-quitar-obj="${o.id}" aria-label="Quitar objetivo">${svg('cerrar',2)}</button></div>`}).join('')}</div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-quitar-obj]');if(!b)return;E.objetivos=(E.objetivos||[]).filter(o=>o.id!==b.dataset.quitarObj);guardar();refrescarTodo();toast('Objetivo quitado')});
