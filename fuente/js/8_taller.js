/* ═════════════ Taller ═════════════ */
const HERR=[
 ['rm','calc','1RM y carga de hoy','Tu máximo estimado y qué peso usar hoy'],
 ['rir','nivel','Cargas por RIR','Tabla de pesos según reps y reserva'],
 ['discos','disco','Discos por lado','La barra cargada, en kg o en libras'],
 ['aprox','escalera','Calentamiento','Series de aproximación con discos'],
 ['nivel','medalla','Nivel de fuerza','Los 12 escalones de la app con tu peso'],
 ['dots','resumen','Total y DOTS','Sentadilla, banca y muerto, comparables'],
 ['intervalos','alarma','Intervalos','EMOM, Tabata, AMRAP o a tu medida'],
 ['descanso','reloj','Descanso','Cuenta atrás entre series'],
 ['kcal','nutri','Calorías y proteína','Rango orientativo y reparto de macros']];
let herrSel=leerLS('herr','rm'),timerT=null;
$('#herrTabs').innerHTML=HERR.map(([id,ic,n,d])=>`<button class="herr-tab" role="tab" aria-selected="${id===herrSel}" data-h="${id}">${n}</button>`).join('');
$('#herrTabs').onclick=e=>{const b=e.target.closest('.herr-tab');if(!b)return;herrSel=b.dataset.h;guardarLS('herr',herrSel);$$('.herr-tab').forEach(x=>x.setAttribute('aria-selected',x===b));pintarHerr(herrSel);if(matchMedia('(max-width:900px)').matches)$('#herrPanel').scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})};
alEntrar.taller=()=>{$$('.herr-tab').forEach(x=>x.setAttribute('aria-selected',x.dataset.h===herrSel));pintarHerr(herrSel)};
/* inverso del 1RM: qué peso equivale a n repeticiones al fallo */
const factorRM=n=>n<=1?1:((1+n/30)+36/(37-n))/2;
const redondear=(kg,paso=2.5)=>Math.round(kg/paso)*paso;
function mejoresMarcas(){const m={};E.sesiones.forEach(s=>s.ejs.forEach(x=>x.series.forEach(z=>{const v=rm(z.kg,z.reps);if(v&&(!m[x.id]||v>m[x.id].rm))m[x.id]={rm:v,kg:z.kg,reps:z.reps}})));return m}
function pintarHerr(id){
  alaVista($('#herrTabs'));
  clearInterval(timerT);const H=$('#herrPanel');H.oninput=null;H.onchange=null;H.onclick=null;
  const marcas=mejoresMarcas(),conMarca=Object.keys(marcas).filter(k=>CATID[k]);
  const selMarca=`${conMarca.length?`<div class="campo" style="flex-basis:240px"><label for="hMarca">Usar mi mejor marca</label><select id="hMarca"><option value="">—</option>${conMarca.map(k=>`<option value="${k}">${esc(CATID[k].n)} · ${fmtKg(marcas[k].kg)}×${marcas[k].reps}</option>`).join('')}</select></div>`:''}`;
  if(id==='rm'){
    H.innerHTML=`<h3 aria-level="2">1RM y carga de hoy</h3><p class="desc">Media de Epley y Brzycki, la fórmula de la app. Solo es fiable entre 1 y 12 repeticiones.</p>
    <div class="campos">${selMarca}<div class="campo"><label for="rmP">Peso (kg)</label><input id="rmP" type="number" inputmode="decimal" value="${leerLS('rmP',80)}" min="0" step="0.5"></div>
    <div class="campo"><label for="rmR">Repeticiones</label><input id="rmR" type="number" inputmode="numeric" value="${leerLS('rmR',8)}" min="1" max="30"></div></div>
    <div class="resultado"><div class="gran num" id="rmRes">—</div><p class="res-pie" id="rmPie"></p></div>
    <div class="hoy-carga"><span class="sub">Carga para hoy</span><div class="campos"><div class="campo"><label for="hoyR">Repeticiones objetivo</label><input id="hoyR" type="number" inputmode="numeric" value="${leerLS('hoyR',8)}" min="1" max="12"></div><div class="campo"><label for="hoyRir">Dejando en reserva (RIR)</label><select id="hoyRir">${[0,1,2,3,4].map(n=>`<option ${n===leerLS('hoyRir',2)?'selected':''}>${n}</option>`).join('')}</select></div></div><p class="hoy-res" id="hoyRes"></p></div>
    <div class="tabla-pct" id="rmTabla"></div>`;
    const calc=()=>{const p=+$('#rmP').value,r=+$('#rmR').value;guardarLS('rmP',p);guardarLS('rmR',r);const v=rm(p,r);
      if(!v){$('#rmRes').textContent='—';$('#rmPie').textContent=r>12?'Con más de 12 repeticiones la estimación no es fiable; la app no la usa para récords.':'Introduce un peso y entre 1 y 12 repeticiones.';$('#rmTabla').innerHTML='';$('#hoyRes').textContent='';return}
      $('#rmRes').innerHTML=fmt(v)+'<small>kg</small>';
      $('#rmPie').textContent=`Con ${fmtKg(p)} kg × ${r}. Es una estimación: no equivale a una prueba máxima real.`;
      const hr=+$('#hoyR').value,hk=+$('#hoyRir').value;guardarLS('hoyR',hr);guardarLS('hoyRir',hk);const ef=hr+hk;
      $('#hoyRes').innerHTML=ef>12?'Esa combinación supera las 12 repeticiones efectivas; la estimación no es fiable.':`Para <b>${hr} repeticiones dejando ${hk}</b> en reserva: <b class="gran-inline">${fmtKg(redondear(v/factorRM(ef)))} kg</b>`;
      $('#rmTabla').innerHTML=[[100,1],[95,2],[90,4],[85,6],[80,8],[75,10],[70,12],[65,15]].map(([q,rr])=>`<div><span>${q} %</span><b>${fmtKg(redondear(v*q/100))}</b><em>≈ ${rr} reps</em></div>`).join('')};
    H.oninput=calc;H.onchange=e=>{if(e.target.id==='hMarca'&&e.target.value){const m=marcas[e.target.value];$('#rmP').value=m.kg;$('#rmR').value=m.reps}calc()};calc();
  }
  if(id==='rir'){
    H.innerHTML=`<h3 aria-level="2">Cargas por RIR</h3><p class="desc">Con tu 1RM, el peso aproximado para cada combinación de repeticiones y repeticiones en reserva. Redondeado a 2,5 kg.</p>
    <div class="campos">${selMarca}<div class="campo"><label for="rirRM">Tu 1RM (kg)</label><input id="rirRM" type="number" inputmode="decimal" value="${leerLS('rirRM',100)}"></div></div>
    <div class="scroll-x"><table class="tabla-rir" id="tRir"></table></div>
    <p class="fuente">Basado en la misma fórmula que el 1RM estimado. Las celdas vacías superan 12 repeticiones efectivas, donde la estimación deja de ser fiable.</p>`;
    const calc=()=>{const v=+$('#rirRM').value;guardarLS('rirRM',v);if(!(v>0)){$('#tRir').innerHTML='';return}
      $('#tRir').innerHTML=`<thead><tr><th>Reps</th>${[0,1,2,3,4].map(k=>`<th>RIR ${k}</th>`).join('')}</tr></thead><tbody>${Array.from({length:12},(_,i)=>i+1).map(n=>`<tr><th>${n}</th>${[0,1,2,3,4].map(k=>{const ef=n+k;return ef>12?'<td class="vacia">—</td>':`<td style="--p:${(1/factorRM(ef)).toFixed(3)}"><b>${fmtKg(redondear(v/factorRM(ef)))}</b><small>${Math.round(100/factorRM(ef))} %</small></td>`}).join('')}</tr>`).join('')}</tbody>`};
    H.oninput=calc;H.onchange=e=>{if(e.target.id==='hMarca'&&e.target.value){$('#rirRM').value=Math.round(marcas[e.target.value].rm*10)/10}calc()};calc();
  }
  if(id==='discos'){
    const KG=[[25,'#C8423B',150],[20,'#3B6FC8',140],[15,'#D9B13B',125],[10,'#3E9A57',108],[5,'#E7E8EA',86],[2.5,'#1b1b1b',70],[1.25,'#9AA0A6',58],[0.5,'#c0c4ca',48]];
    const LB=[[45,'#3B6FC8',140],[35,'#D9B13B',125],[25,'#3E9A57',108],[10,'#E7E8EA',86],[5,'#C8423B',72],[2.5,'#9AA0A6',58]];
    let st=Object.assign({u:'kg',tengo:{kg:[25,20,15,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]},cierre:0},leerLS('discosCfg',{}));
    H.innerHTML=`<h3 aria-level="2">Discos por lado</h3><p class="desc">Escribe el peso total y te dibujo la barra cargada. Marca solo los discos que hay en tu gimnasio.</p>
    <div class="campos"><div class="campo"><span class="etq">Unidad</span><div class="segmento" id="dU"><button type="button" data-u="kg" aria-pressed="${st.u==='kg'}">kg</button><button type="button" data-u="lb" aria-pressed="${st.u==='lb'}">lb</button></div></div>
     <div class="campo"><label for="dT">Peso total</label><input id="dT" type="number" inputmode="decimal" value="${leerLS('dT',102.5)}" min="0" step="0.5"></div>
     <div class="campo"><label for="dB">Barra</label><select id="dB"></select></div>
     <div class="campo"><label for="dC">Cierres (cada uno)</label><select id="dC"><option value="0">Sin cierres</option><option value="2.5" ${st.cierre==2.5?'selected':''}>2,5 kg (competición)</option><option value="0.5" ${st.cierre==0.5?'selected':''}>0,5 kg</option></select></div></div>
    <div style="margin-top:14px"><span class="etq">Discos disponibles</span><div class="chips" id="dTengo" style="margin-top:8px"></div></div>
    <svg class="barra-svg" id="dSvg" viewBox="0 0 640 170" role="img" aria-label="Barra cargada"></svg><div class="leyenda-discos" id="dLey"></div><p class="res-pie" id="dPie" style="margin-top:12px"></p>`;
    const pintaCfg=()=>{const D=st.u==='kg'?KG:LB;$('#dB').innerHTML=(st.u==='kg'?[[20,'Olímpica 20 kg'],[15,'Olímpica 15 kg'],[10,'Técnica 10 kg']]:[[45,'Olímpica 45 lb'],[35,'Olímpica 35 lb']]).map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
      $('#dTengo').innerHTML=D.map(([kg,c])=>`<button type="button" class="chip" data-p="${kg}" aria-pressed="${st.tengo[st.u].includes(kg)}"><i class="disco-mini" style="background:${c}"></i>${fmtKg(kg)}</button>`).join('');$('#dC').disabled=st.u!=='kg'};
    const calc=()=>{guardarLS('discosCfg',st);const D=(st.u==='kg'?KG:LB).filter(d=>st.tengo[st.u].includes(d[0]));const T=+$('#dT').value,B=+$('#dB').value,cie=st.u==='kg'?+$('#dC').value:0;guardarLS('dT',T);let lado=(T-B)/2-cie;const usados=[];
      if(lado<0){$('#dSvg').innerHTML='';$('#dLey').innerHTML='';$('#dPie').textContent='El total es menor que la barra'+(cie?' con los cierres.':'.');return}
      for(const d of D){while(lado>=d[0]-1e-9){usados.push(d);lado-=d[0]}}
      let s=`<rect x="10" y="78" width="620" height="14" rx="4" fill="#8D939B"/><rect x="210" y="81" width="220" height="8" fill="#6c7178"/><rect x="200" y="68" width="10" height="34" rx="2" fill="#BCC0C6"/><rect x="430" y="68" width="10" height="34" rx="2" fill="#BCC0C6"/>`;
      let xi=200,xd=440;
      usados.forEach(([kg,c,h])=>{const w=h>=108?18:h>=80?13:9;xi-=w+2;s+=`<rect x="${xi}" y="${85-h/2}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="rgba(255,255,255,.25)"/><rect x="${xd}" y="${85-h/2}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="rgba(255,255,255,.25)"/>`;xd+=w+2});
      if(cie){xi-=8;s+=`<rect x="${xi}" y="72" width="6" height="26" rx="2" fill="#E9A93A"/><rect x="${xd+2}" y="72" width="6" height="26" rx="2" fill="#E9A93A"/>`}
      const extra=Math.max(0,10-xi);$('#dSvg').setAttribute('viewBox',`${-extra} 0 ${640+2*extra} 170`);$('#dSvg').innerHTML=s;
      const cuenta={};usados.forEach(([kg])=>cuenta[kg]=(cuenta[kg]||0)+1);
      $('#dLey').innerHTML=Object.entries(cuenta).sort((a,b)=>b[0]-a[0]).map(([kg,n])=>`<span><i style="background:${(st.u==='kg'?KG:LB).find(d=>d[0]==kg)[1]};box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)"></i>${n} × ${fmtKg(+kg)} ${st.u}</span>`).join('')||'<span>Solo la barra</span>';
      const otra=st.u==='kg'?`${fmt(T*2.20462,1)} lb`:`${fmt(T/2.20462,1)} kg`;
      $('#dPie').textContent=(lado>.001?`Sobran ${fmtKg(+lado.toFixed(2))} ${st.u} por lado que no se pueden cargar con estos discos. `:`Por lado: ${fmtKg((T-B)/2-cie)} ${st.u}${cie?' más el cierre':''}. `)+`Equivale a ${otra}.`};
    H.oninput=calc;H.onchange=calc;
    H.onclick=e=>{const u=e.target.closest('[data-u]');if(u){st.u=u.dataset.u;$$('#dU button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===st.u));const T=+$('#dT').value;$('#dT').value=st.u==='lb'?Math.round(T*2.20462/5)*5:redondear(T/2.20462);pintaCfg();calc();return}
      const p=e.target.closest('[data-p]');if(p){const v=+p.dataset.p,l=st.tengo[st.u],i=l.indexOf(v);if(i>=0)l.splice(i,1);else l.push(v);l.sort((a,b)=>b-a);p.setAttribute('aria-pressed',i<0);calc()}};
    pintaCfg();calc();
  }
  if(id==='aprox'){
    H.innerHTML=`<h3 aria-level="2">Calentamiento</h3><p class="desc">Series de aproximación hasta tu peso de trabajo, redondeadas a 2,5 kg, con los discos de cada lado. No cuentan como volumen.</p>
    <div class="campos"><div class="campo"><label for="aW">Peso de trabajo (kg)</label><input id="aW" type="number" inputmode="decimal" value="${leerLS('aW',100)}" step="2.5"></div>
    <div class="campo"><label for="aB">Barra (kg)</label><input id="aB" type="number" inputmode="decimal" value="20"></div></div><div class="aprox" id="aL"></div>`;
    const calc=()=>{const w=+$('#aW').value,b=+$('#aB').value;guardarLS('aW',w);
      $('#aL').innerHTML=[[0,10,'Barra vacía'],[.4,8,''],[.6,5,''],[.8,3,''],[.9,1,'']].map(([p,r,n])=>{const kg=p?Math.max(b,redondear(w*p)):b;const d=discosPorLado(kg,b);return `<div><b>${kg?fmtKg(kg)+' kg':'—'}</b><span class="tenue">${r} reps${n?' · '+n:''}</span><span class="muy-tenue">${d&&d.l.length?'Por lado: '+d.l.map(fmtKg).join(' + '):''}</span></div>`}).join('')+
      `<div class="final"><b>${fmtKg(w)} kg</b><span>Serie de trabajo</span><span class="muy-tenue">${(()=>{const d=discosPorLado(w,b);return d&&d.l.length?'Por lado: '+d.l.map(fmtKg).join(' + '):''})()}</span></div>`};
    H.oninput=calc;calc();
  }
  if(id==='nivel'){
    const ops=CAT.filter(e=>e.h&&e.u==='RATIO_PESO_CORPORAL'&&!e.b).sort((a,b)=>a.n.localeCompare(b.n,'es')).map(e=>`<option value="${e.id}">${esc(e.n)}</option>`).join('');
    H.innerHTML=`<h3 aria-level="2">Nivel de fuerza</h3><p class="desc">Los 12 escalones de la app, calculados con tu sexo y tu peso corporal. Una referencia para ti, no una comparación entre cuerpos distintos.</p>
    <div class="campos"><div class="campo" style="flex-basis:240px"><label for="nE">Ejercicio</label><select id="nE">${ops}</select></div>
    <div class="campo"><label for="nKg">Peso (kg)</label><input id="nKg" type="number" inputmode="decimal" value="${leerLS('nKg',100)}"></div>
    <div class="campo"><label for="nR">Repeticiones</label><input id="nR" type="number" inputmode="numeric" value="${leerLS('nR',1)}" min="1" max="12"></div></div>
    <p class="nota" style="margin-top:10px">Perfil: ${E.perfil.sexo==='f'?'mujer':'hombre'}, ${fmtKg(E.perfil.peso)} kg. <button class="link-btn" type="button" id="nPerfil">Cambiar</button></p>
    <div class="resultado"><div class="gran" id="nRes" style="font-family:var(--f-display);font-size:clamp(32px,5vw,52px)">—</div><p class="res-pie" id="nPie"></p></div>
    <div class="escala10" id="nEsc" aria-hidden="true"></div>
    <div class="niveles10" id="nNiv"></div>
    <p class="fuente">Umbrales del catálogo de Nefralis, calibrados con Strength Level cuando hay datos. Son los 12 escalones de la app, de Iniciado a Titán.</p>`;
    $('#nE').value=leerLS('nE','press_banca_barra');if(!$('#nE').value)$('#nE').selectedIndex=0;
    const calc=()=>{const e=CATID[$('#nE').value];if(!e)return;guardarLS('nE',e.id);const kg=+$('#nKg').value,r=+$('#nR').value;guardarLS('nKg',kg);guardarLS('nR',r);
      const u=umbrales12(e,E.perfil.sexo,E.perfil.peso),pc=E.perfil.peso||75,v=rm(kg,r);if(!u){$('#nNiv').innerHTML='';$('#nRes').textContent='—';$('#nPie').textContent='Este ejercicio aún no tiene escalones.';$('#nEsc').innerHTML='';return}
      $('#nNiv').innerHTML=ESC12.map((n,i)=>`<div data-n="${i}"><span>${n}</span><b>${i?fmt(u[i],0)+' kg':'—'}</b></div>`).join('');
      if(!v){$('#nRes').textContent='—';$('#nPie').textContent='Introduce un peso y entre 1 y 12 repeticiones.';$('#nEsc').innerHTML='';return}
      const n=nivelDe(e,v);$$('#nNiv div').forEach(d=>d.classList.toggle('tuyo',+d.dataset.n===n));
      const pos=n>=11?1:(n+Math.min(1,(v-u[n])/((u[n+1]-u[n])||1)))/12;
      $('#nEsc').innerHTML=`${ESC12.map((x,i)=>`<i class="${i<=n?'on':''}"></i>`).join('')}<span class="marca-esc" style="left:${Math.min(100,pos*100)}%"></span>`;
      $('#nRes').textContent=ESC12[n];
      $('#nPie').textContent=`1RM estimado ${fmt(v)} kg (${fmt(v/pc,2)} × tu peso).`+(n<11?` Para ${ESC12[n+1]}: ${fmt(u[n+1],0)} kg.`:' El escalón más alto.')};
    H.oninput=calc;H.onchange=calc;$('#nPerfil').onclick=()=>abrirPerfil(()=>pintarHerr('nivel'));calc();
  }
  if(id==='dots'){
    const pre=k=>marcas[k]?Math.round(marcas[k].rm*2)/2:'';
    H.innerHTML=`<h3 aria-level="2">Total y DOTS</h3><p class="desc">Suma tus mejores marcas en sentadilla, press banca y peso muerto. La puntuación DOTS ajusta el total al peso corporal para poder comparar entre categorías, como en powerlifting.</p>
    <div class="campos"><div class="campo"><label for="dS">Sentadilla (kg)</label><input id="dS" type="number" inputmode="decimal" value="${leerLS('dS',pre('sentadilla_barra')||140)}"></div>
     <div class="campo"><label for="dBn">Press banca (kg)</label><input id="dBn" type="number" inputmode="decimal" value="${leerLS('dBn',pre('press_banca_barra')||100)}"></div>
     <div class="campo"><label for="dM">Peso muerto (kg)</label><input id="dM" type="number" inputmode="decimal" value="${leerLS('dM',pre('peso_muerto_barra')||170)}"></div>
     <div class="campo"><label for="dPc">Peso corporal (kg)</label><input id="dPc" type="number" inputmode="decimal" value="${E.perfil.peso}"></div></div>
    <p class="nota" style="margin-top:8px">Usa marcas de 1 repetición o tu 1RM estimado. ${E.perfil.sexo==='f'?'Mujer':'Hombre'} · <button class="link-btn" type="button" id="dotsPerfil">Cambiar</button></p>
    <div class="kcal-res" id="dotsRes"></div><div id="dotsRatio" class="ratios"></div>
    <p class="fuente">DOTS usa un polinomio de cuarto grado sobre el peso corporal, distinto para hombres y mujeres. Es una forma de comparar, no un nivel de salud ni de valía.</p>`;
    const coef=E.perfil.sexo==='f'?[-57.96288,13.6175032,-0.1126655495,0.0005158568,-0.0000010706]:[-307.75076,24.0900756,-0.1918759221,0.0007391293,-0.000001093];
    const calc=()=>{const s=+$('#dS').value||0,b=+$('#dBn').value||0,m=+$('#dM').value||0,pc=Math.min(210,Math.max(40,+$('#dPc').value||75));guardarLS('dS',s);guardarLS('dBn',b);guardarLS('dM',m);
      const tot=s+b+m,den=coef[0]+coef[1]*pc+coef[2]*pc**2+coef[3]*pc**3+coef[4]*pc**4,dots=den>0?tot*500/den:0;
      $('#dotsRes').innerHTML=`<div><span>Total</span><b>${fmtKg(tot)} kg</b><span>${fmt(tot/pc,2)} × tu peso</span></div><div><span>DOTS</span><b>${fmt(dots,1)}</b><span>${dots<200?'empezando':dots<300?'base sólida':dots<400?'avanzado':'muy avanzado'}</span></div><div><span>Mejor proporción</span><b>${[['Sentadilla',s],['Banca',b],['Muerto',m]].sort((x,y)=>y[1]-x[1])[0][0]}</b><span>el que más aporta</span></div>`;
      $('#dotsRatio').innerHTML=[['Sentadilla',s,2],['Press banca',b,1.5],['Peso muerto',m,2.5]].map(([n,v,ref])=>`<div class="vol"><span>${n}</span><span class="pista"><span class="relleno" style="width:${Math.min(100,v/pc/ref*100)}%"></span></span><b>${fmt(v/pc,2)}×</b></div>`).join('')};
    H.oninput=calc;$('#dotsPerfil').onclick=()=>abrirPerfil(()=>pintarHerr('dots'));calc();
  }
  if(id==='intervalos'){
    const MODOS={tabata:{n:'Tabata',d:'8 rondas de 20 s de trabajo y 10 s de descanso.',tr:20,de:10,ro:8},emom:{n:'EMOM',d:'Cada minuto, al empezar, haces tu bloque; descansas lo que sobre.',tr:60,de:0,ro:10},amrap:{n:'AMRAP',d:'Tantas rondas como puedas en el tiempo. Apunta cada una.',tr:600,de:0,ro:1},libre:{n:'A tu medida',d:'Elige trabajo, descanso y rondas.',tr:40,de:20,ro:6}};
    let cfg=Object.assign({modo:'tabata'},leerLS('intCfg',{}));const m0=MODOS[cfg.modo];
    const T={fase:'listo',r:0,fin:0,pausa:0,cuenta:0};
    H.innerHTML=`<h3 aria-level="2">Intervalos</h3><p class="desc">Temporizador para circuitos, cardio o acondicionamiento. Pitidos en los cambios y cuenta atrás de tres segundos.</p>
    <div class="opciones" id="iModos" style="margin-top:16px">${Object.entries(MODOS).map(([k,v])=>`<button type="button" class="opcion" data-m="${k}" aria-pressed="${cfg.modo===k}"><b>${v.n}</b><span>${v.d}</span></button>`).join('')}</div>
    <div class="campos" id="iCampos"></div>
    <div class="intervalo" id="iReloj"></div>`;
    const campos=()=>{const m=MODOS[cfg.modo],v=k=>cfg[cfg.modo+k]??m[k];
      $('#iCampos').innerHTML=cfg.modo==='amrap'?`<div class="campo"><label for="iTr">Minutos</label><input id="iTr" type="number" inputmode="numeric" min="1" max="90" value="${v('tr')/60}"></div>`
        :cfg.modo==='emom'?`<div class="campo"><label for="iRo">Minutos (rondas)</label><input id="iRo" type="number" inputmode="numeric" min="1" max="60" value="${v('ro')}"></div>`
        :`<div class="campo"><label for="iTr">Trabajo (s)</label><input id="iTr" type="number" inputmode="numeric" min="5" value="${v('tr')}"></div><div class="campo"><label for="iDe">Descanso (s)</label><input id="iDe" type="number" inputmode="numeric" min="0" value="${v('de')}"></div><div class="campo"><label for="iRo">Rondas</label><input id="iRo" type="number" inputmode="numeric" min="1" max="99" value="${v('ro')}"></div>`};
    const val=k=>{const m=MODOS[cfg.modo];return cfg[cfg.modo+k]??m[k]};
    const total=()=>val('ro')*(val('tr')+val('de'))-val('de');
    const durFase=()=>T.fase==='prep'?10:T.fase==='trabajo'?val('tr'):val('de');
    const reloj=()=>{const q=T.fase==='listo'?val('tr'):T.fase==='fin'?0:Math.max(0,Math.ceil(((T.pausa||T.fin)-(T.pausa?0:Date.now()))/1000));
      const qq=T.pausa?Math.ceil(T.pausa/1000):q;
      $('#iReloj').innerHTML=`<div class="asalto fase-${T.fase==='trabajo'?'trabajo':T.fase==='descanso'?'descanso':T.fase==='prep'?'prep':'listo'} "><div class="asalto-reloj"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" style="stroke:var(--inner)" stroke-width="10"/><circle cx="100" cy="100" r="92" fill="none" class="aro-fase" stroke-width="10" stroke-linecap="round" stroke-dasharray="578" stroke-dashoffset="${T.fase==='listo'||T.fase==='fin'?0:(1-qq/durFase())*578}" transform="rotate(-90 100 100)"/></svg>
        <div class="asalto-centro"><span class="fase">${{listo:'Preparado',prep:'Prepárate',trabajo:cfg.modo==='amrap'?'A por rondas':'Trabajo',descanso:'Descanso',fin:'Terminado'}[T.fase]}</span><b class="num">${T.fase==='fin'?'✓':Math.floor(qq/60)+':'+String(qq%60).padStart(2,'0')}</b><span class="num">${cfg.modo==='amrap'?`${T.cuenta} rondas`:`Ronda ${Math.min(T.r+1,val('ro'))} de ${val('ro')}`}</span></div></div>
        <div class="asalto-info"><span class="etq">${MODOS[cfg.modo].n}</span><h3 aria-level="2">${cfg.modo==='amrap'?`${val('tr')/60} minutos`:`${val('ro')} × ${tDesc(val('tr'))}${val('de')?' / '+tDesc(val('de')):''}`}</h3><p class="tenue">Duración total: ${tDesc(cfg.modo==='amrap'?val('tr'):total())}</p>
         <div class="fila-btns">${T.fase==='listo'||T.fase==='fin'?`<button class="btn btn-pri" type="button" data-i="go">${svg('play',2)}${T.fase==='fin'?'Otra vez':'Empezar'}</button>`:`<button class="btn btn-pri" type="button" data-i="pausa">${T.pausa?'Seguir':'Pausa'}</button>${cfg.modo==='amrap'&&T.fase==='trabajo'?'<button class="btn btn-sec" type="button" data-i="ronda">+1 ronda</button>':'<button class="btn btn-sec" type="button" data-i="saltar">Saltar</button>'}<button class="btn btn-peligro btn-peq" type="button" data-i="parar">Parar</button>`}</div></div></div>`};
    const avanzar=()=>{if(T.fase==='prep'){T.fase='trabajo';tono(880,.5,.25)}
      else if(T.fase==='trabajo'){T.r++;if(T.r>=val('ro')||cfg.modo==='amrap'){T.fase='fin';clearInterval(timerT);tono(660,.3);setTimeout(()=>tono(880,.6),350);reloj();return}if(val('de')>0){T.fase='descanso';tono(440,.6,.22)}else tono(880,.5,.25)}
      else{T.fase='trabajo';tono(880,.5,.25)}
      T.fin=Date.now()+durFase()*1000;reloj()};
    const tick=()=>{if(T.pausa||!['prep','trabajo','descanso'].includes(T.fase))return;const q=Math.ceil((T.fin-Date.now())/1000);if(q<=3&&q>0&&T.u!==q){T.u=q;tono(620,.12,.15)}if(q<=0){T.u=null;avanzar()}else reloj()};
    H.onclick=e=>{const mb=e.target.closest('[data-m]');if(mb){cfg.modo=mb.dataset.m;guardarLS('intCfg',cfg);$$('#iModos .opcion').forEach(b=>b.setAttribute('aria-pressed',b===mb));clearInterval(timerT);T.fase='listo';T.r=0;campos();reloj();return}
      const b=e.target.closest('[data-i]');if(!b)return;const a=b.dataset.i;
      if(a==='go'){try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)()}catch(err){}T.r=0;T.cuenta=0;T.pausa=0;T.fase='prep';T.fin=Date.now()+10000;clearInterval(timerT);timerT=setInterval(tick,250);reloj()}
      if(a==='pausa'){if(T.pausa){T.fin=Date.now()+T.pausa;T.pausa=0}else T.pausa=Math.max(0,T.fin-Date.now());reloj()}
      if(a==='saltar')avanzar();
      if(a==='ronda'){T.cuenta++;tono(760,.12,.15);reloj()}
      if(a==='parar'){clearInterval(timerT);T.fase='listo';T.r=0;reloj()}};
    H.oninput=e=>{const k={iTr:'tr',iDe:'de',iRo:'ro'}[e.target.id];if(!k)return;let v=+e.target.value;if(cfg.modo==='amrap'&&k==='tr')v*=60;if(v>=0){cfg[cfg.modo+k]=v;guardarLS('intCfg',cfg);if(T.fase==='listo'||T.fase==='fin')reloj()}};
    campos();reloj();
  }
  if(id==='descanso'){
    H.innerHTML=`<h3 aria-level="2">Descanso entre series</h3><p class="desc">Elige un tiempo; suena un aviso suave al acabar.</p>
    <div class="timer"><svg viewBox="0 0 200 200" role="img" aria-label="Cuenta atrás"><circle cx="100" cy="100" r="86" fill="none" stroke="var(--inner)" stroke-width="12"/><circle id="tAro" cx="100" cy="100" r="86" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="540.4" stroke-dashoffset="0" transform="rotate(-90 100 100)"/><text id="tTxt" x="100" y="112" text-anchor="middle" style="fill:var(--fg);font:800 40px var(--f-sans)">1:30</text></svg>
    <div style="display:flex;flex-direction:column;gap:14px"><div class="chips" id="tPres">${[45,60,90,120,180,240].map(s=>`<button class="chip num" type="button" data-s="${s}" aria-pressed="${s===90}">${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</button>`).join('')}</div>
    <div class="fila-btns"><button class="btn btn-pri" type="button" id="tGo">Empezar</button><button class="btn btn-sec" type="button" id="tReset">Reiniciar</button><button class="btn btn-sec btn-peq" type="button" id="tMas">+15 s</button></div></div></div>
    <p class="fuente">No hay un cronómetro mágico: busca poder repetir la siguiente serie con la calidad prevista. En el modo Entrenar el descanso arranca solo al marcar una serie.</p>`;
    let total=90,quedan=90,corre=false;
    const pinta=()=>{$('#tTxt').textContent=Math.floor(quedan/60)+':'+String(quedan%60).padStart(2,'0');$('#tAro').style.strokeDashoffset=540.4*(1-quedan/total)};
    $('#tPres').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;total=quedan=+b.dataset.s;$$('#tPres .chip').forEach(c=>c.setAttribute('aria-pressed',c===b));clearInterval(timerT);corre=false;$('#tGo').textContent='Empezar';pinta()};
    $('#tGo').onclick=()=>{try{audioCx=audioCx||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
      if(corre){clearInterval(timerT);corre=false;$('#tGo').textContent='Seguir';return}
      if(quedan<=0)quedan=total;corre=true;$('#tGo').textContent='Pausa';
      timerT=setInterval(()=>{quedan--;pinta();if(quedan<=0){clearInterval(timerT);corre=false;$('#tGo').textContent='Otra vez';pitido();toast('Descanso terminado')}},1000)};
    $('#tReset').onclick=()=>{clearInterval(timerT);corre=false;quedan=total;$('#tGo').textContent='Empezar';pinta()};
    $('#tMas').onclick=()=>{quedan+=15;total=Math.max(total,quedan);pinta()};
    pinta();
  }
  if(id==='kcal'){
    const p=E.perfil;
    H.innerHTML=`<h3 aria-level="2">Calorías y proteína</h3><p class="desc">Estimación con la fórmula de Mifflin-St Jeor y un rango de ±5 %, como el plan guiado de la app. Es un punto de partida: ajústalo según cómo evolucione tu peso en dos o tres semanas.</p>
    <div class="campos"><div class="campo"><span class="etq">Sexo</span><div class="segmento" id="kS"><button type="button" data-v="m" aria-pressed="${p.sexo==='m'}">Hombre</button><button type="button" data-v="f" aria-pressed="${p.sexo==='f'}">Mujer</button></div></div>
     <div class="campo"><label for="kEdad">Edad</label><input id="kEdad" type="number" inputmode="numeric" value="${p.edad}"></div>
     <div class="campo"><label for="kPeso">Peso (kg)</label><input id="kPeso" type="number" inputmode="decimal" value="${p.peso}"></div>
     <div class="campo"><label for="kAlt">Altura (cm)</label><input id="kAlt" type="number" inputmode="numeric" value="${p.altura}"></div></div>
    <div class="campos" style="margin-top:14px"><div class="campo" style="flex-basis:260px"><label for="kAct">Actividad</label><select id="kAct"><option value="1.375">Entreno 2–3 días, resto sentado</option><option value="1.55" selected>Entreno 3–5 días, algo de movimiento</option><option value="1.725">Entreno 6 días o trabajo activo</option></select></div>
     <div class="campo" style="flex-basis:220px"><label for="kObj">Objetivo</label><select id="kObj"><option value="-0.15">Perder grasa</option><option value="0" selected>Mantener</option><option value="0.08">Ganar músculo</option></select></div>
     <div class="campo"><label for="kCom">Comidas al día</label><select id="kCom">${[2,3,4,5].map(n=>`<option ${n===4?'selected':''}>${n}</option>`).join('')}</select></div></div>
    <div id="kRes"></div>
    <p class="fuente">No sustituye a un dietista-nutricionista. Por debajo de 18 años no se calcula, igual que en la app.</p>`;
    let sx=p.sexo;
    const calc=()=>{const ed=+$('#kEdad').value,pe=+$('#kPeso').value,al=+$('#kAlt').value,act=+$('#kAct').value,ob=+$('#kObj').value,com=+$('#kCom').value;
      if(ed<18){$('#kRes').innerHTML='<p class="aviso" style="margin-top:20px">Por debajo de 18 años la app no calcula un plan. Consulta con un profesional.</p>';return}
      if(!(ed<=90&&pe>=30&&pe<=250&&al>=120&&al<=230)){$('#kRes').innerHTML='<p class="aviso" style="margin-top:20px">Este cálculo cubre de 18 a 90 años, de 120 a 230 cm y de 30 a 250 kg. Fuera de ese rango no damos una cifra: sería inventada.</p>';return}
      const bmr=10*pe+6.25*al-5*ed+(sx==='m'?5:-161),k=bmr*act*(1+ob),lo=Math.round(k*.95/10)*10,hi=Math.round(k*1.05/10)*10;
      const prot=Math.round(pe*(ob<0?2:1.8)),gr=Math.round(k*.27/9),hc=Math.max(0,Math.round((k-prot*4-gr*9)/4));
      const tot=prot*4+gr*9+hc*4||1;
      $('#kRes').innerHTML=`<div class="kcal-res"><div><span>Calorías al día</span><b>${lo.toLocaleString('es-ES')}–${hi.toLocaleString('es-ES')}</b><span>kcal</span></div><div><span>Proteína</span><b>${Math.round(pe*1.6)}–${Math.round(pe*2.2)} g</b><span>1,6–2,2 g por kilo</span></div><div><span>Gasto en reposo</span><b>${Math.round(bmr).toLocaleString('es-ES')}</b><span>kcal (Mifflin-St Jeor)</span></div></div>
        <div class="reparto"><span class="sub">Un reparto posible</span><div class="barra-macros"><i style="width:${prot*4/tot*100}%;background:var(--protein)"></i><i style="width:${hc*4/tot*100}%;background:var(--carbs)"></i><i style="width:${gr*9/tot*100}%;background:var(--fat)"></i></div>
         <div class="macros-l"><span><i style="background:var(--protein)"></i>Proteína <b>${prot} g</b></span><span><i style="background:var(--carbs)"></i>Hidratos <b>${hc} g</b></span><span><i style="background:var(--fat)"></i>Grasas <b>${gr} g</b></span></div>
         <p class="nota">Por comida, con ${com}: unas ${Math.round(k/com)} kcal y ${Math.round(prot/com)} g de proteína. Los mismos colores que la pestaña Nutrición de la app.</p></div>`};
    H.oninput=calc;H.onchange=calc;$('#kS').onclick=e=>{const b=e.target.closest('button');if(!b)return;sx=b.dataset.v;$$('#kS button').forEach(x=>x.setAttribute('aria-pressed',x===b));calc()};calc();
  }
}
