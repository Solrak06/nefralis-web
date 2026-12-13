/* ═════════════ La app: móvil interactivo, insignias, Analytics ═════════════ */
const ZONAS=[
 {id:'sesion',ic:'pesa',t:'Sesión',d:'Apunta series sin pensar. El récord se calcula por 1RM estimado.',mas:['Desliza para cambiar de ejercicio; añade otro justo después del actual.','Avisa con “Comprueba esto” si una serie parece un dedo de más.','Al terminar, una línea opcional: “¿Cómo ha ido?”.'],nav:0},
 {id:'inicio',ic:'calendario',t:'Inicio y racha',d:'Calendario, racha y lo de hoy de un vistazo.',mas:['Toca la racha: la llama prende y los días aparecen uno a uno.','Peso, nutrición, salud, diario y tareas de cada día en el mismo sitio.','La racha celebra la continuidad; no castiga el descanso.'],nav:2},
 {id:'nutricion',ic:'nutri',t:'Nutrición',d:'Anillo de kcal con rango, macros, agua y análisis con IA.',mas:['Foto, galería, código de barras, a mano o repetir una comida.','10 análisis de IA al día; lo que propone, lo revisas tú.','Tu entrenador puede proponerte un plan; tú lo aceptas o no.'],nav:3},
 {id:'social',ic:'social',t:'Social',d:'Amigos, gymbros, entrenador y un muro sin ranking agresivo.',mas:['Mira a tu gymbro entrenar en directo y entrenad juntos.','Reacciones propias, comentarios y bloqueo sin aviso.','“Ver mi perfil como…” amigo, gymbro o entrenador.'],nav:4},
 {id:'alarma',ic:'alarma',t:'Avisos y alarmas',d:'Recordatorios con plan y alarmas con misión.',mas:['Misiones para apagar la alarma: matemáticas, agitar, frase o memoria.','Horas tranquilas y pausa de avisos sin tocar tu configuración.','Si ya entrenaste hoy, no suena.'],nav:2},
 {id:'resumen',ic:'resumen',t:'Resumen mensual',d:'Tu mes en una imagen lista para compartir.',mas:['Cuatro cifras con ▲/▼ frente al mes anterior.','Récords “antes → ahora” y calendario a todo lo ancho.','Eliges qué partes salen; el orden es fijo.'],nav:4}
];
const NAVP=['EJERCICIOS','RUTINAS','INICIO','NUTRICIÓN','SOCIAL'];
$('#tabsApp').innerHTML=ZONAS.map((z,i)=>`<button class="tab-app" role="tab" aria-selected="${i===0}" aria-controls="pantalla" data-z="${z.id}"><span class="ic">${svg(z.ic)}</span><span><span class="t">${z.t}</span><span class="d">${z.d}</span><span class="mas">${z.mas.map(m=>'· '+m).join('<br>')}</span></span></button>`).join('');
$('#tabsApp').onclick=e=>{const b=e.target.closest('.tab-app');if(!b)return;$$('.tab-app').forEach(x=>x.setAttribute('aria-selected',x===b));pintarZona(b.dataset.z)};
function marco(z,titulo,cuerpo){const a=new Date();return `<div class="p-estado"><span class="num">${String(a.getHours()).padStart(2,'0')}:${String(a.getMinutes()).padStart(2,'0')}</span><span>●●● ▮</span></div>
  <div class="p-top"><i>${svg('medalla')}</i><span>${titulo}</span><i>${svg('ajustes')}</i></div><div class="p-cuerpo">${cuerpo}</div>
  <div class="p-nav">${NAVP.map((n,i)=>`<span class="${i===z.nav?'on':''}">${n}</span>`).join('')}</div>`}
const mock={series:[[60,10],[80,8]]};
function pintarZona(id){
  const z=ZONAS.find(x=>x.id===id)||ZONAS[0],P=$('#pantalla');
  if(id==='sesion'){
    const base=rm(80,8);
    const filas=()=>{let mejor=base;return mock.series.map(([k,r],i)=>{const v=rm(k,r);const pr=v&&v>mejor;if(pr)mejor=v;return `<div class="p-card p-row" style="padding:7px 10px"><span class="p-tenue num">${i+1}</span><span class="num">${fmtKg(k)} kg × ${r}</span><span class="num">${v?fmt(v):'—'}${pr?'<span class="pr-tag">PR</span>':''}</span></div>`}).join('')};
    P.innerHTML=marco(z,'SESIÓN',`<span class="p-sub">Empuje · ejercicio 1 de 5</span>
      <div class="p-card" style="display:flex;gap:10px;align-items:center"><img src="assets/musculos/pecho.webp" alt="" style="width:40px;height:40px;border-radius:50%"><div><b>PRESS BANCA CON BARRA</b><div class="p-tenue">1RM est. de referencia: ${fmt(base)} kg</div></div></div>
      <div id="mLista" style="display:flex;flex-direction:column;gap:5px">${filas()}</div>
      <form id="mForm" style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px" autocomplete="off"><input id="mKg" class="input" style="min-height:36px;padding:6px 8px;font-size:13px" inputmode="decimal" aria-label="Kilos" value="82.5"><input id="mR" class="input" style="min-height:36px;padding:6px 8px;font-size:13px" inputmode="numeric" aria-label="Repeticiones" value="7"><button class="p-btn" type="submit">+ Serie</button></form>
      <p class="p-tenue">Prueba 82,5 × 7: su 1RM estimado supera al de 80 × 8 y sale PR.</p>`);
    $('#mForm').onsubmit=e=>{e.preventDefault();const k=+$('#mKg').value.replace(',','.'),r=+$('#mR').value;if(!(k>0&&r>0))return;
      const antes=Math.max(base,...mock.series.map(([a,b])=>rm(a,b)||0));mock.series.push([k,r]);$('#mLista').innerHTML=filas();
      const v=rm(k,r);if(r>12)toast('Más de 12 reps: no cuenta como PR');else if(v>antes){toast('Nuevo récord: '+fmt(v)+' kg de 1RM estimado');celebrar(P)}};
  }
  if(id==='inicio'){
    const hoy=new Date(),y=hoy.getFullYear(),m=hoy.getMonth(),d0=(new Date(y,m,1).getDay()+6)%7,dias=new Date(y,m+1,0).getDate();
    const ent=new Set();for(let d=1;d<=hoy.getDate();d++)if([1,2,4,5].includes((d0+d-1)%7)||d>hoy.getDate()-4)ent.add(d);
    P.innerHTML=marco(z,'NEFRALIS',`<button class="p-card" id="mRacha" type="button" style="display:flex;gap:10px;align-items:center;text-align:left;border:0;width:100%"><span style="color:#F08A3C">${svg('llama',1.6).replace('<svg','<svg style="width:34px;height:34px"')}</span><span><span class="p-tenue">RACHA</span><br><b id="mRachaN" style="font-size:24px" class="num">12</b> <span class="p-tenue">días</span></span></button>
      <span class="p-sub">${hoy.toLocaleDateString('es-ES',{month:'long'}).toUpperCase()}</span>
      <div class="p-card"><div class="cal">${'LMXJVSD'.split('').map(x=>`<b>${x}</b>`).join('')}${'<span class="vacio">.</span>'.repeat(d0)}${Array.from({length:dias},(_,i)=>`<span class="${ent.has(i+1)?'h':''} ${i+1===hoy.getDate()?'hoy':''}">${i+1}</span>`).join('')}</div></div>
      <div class="p-card p-row"><span>Peso</span><b class="num">78,4 kg</b></div><div class="p-card p-row"><span>Nutrición</span><span class="num">2.140 kcal · <span style="color:var(--ok)">en rango</span></span></div>`);
    $('#mRacha').onclick=()=>{let i=0;const n=$('#mRachaN'),t=setInterval(()=>{n.textContent=++i;if(i>=12){clearInterval(t);celebrar(P)}},60)};
  }
  if(id==='nutricion'){
    let quedan=10;
    P.innerHTML=marco(z,'NUTRICIÓN',`<div class="p-card" style="display:flex;gap:12px;align-items:center"><svg viewBox="0 0 80 80" width="88" height="88" aria-hidden="true"><circle cx="40" cy="40" r="32" fill="none" style="stroke:var(--inner)" stroke-width="8"/><circle cx="40" cy="40" r="32" fill="none" style="stroke:var(--accent)" stroke-width="8" stroke-linecap="round" stroke-dasharray="161 201" transform="rotate(-90 40 40)"/><text x="40" y="44" text-anchor="middle" style="fill:var(--fg);font:800 14px var(--f-sans)">1.720</text></svg>
      <div style="flex:1;display:flex;flex-direction:column;gap:5px"><div class="macro"><span>Proteína</span><span class="barra"><i style="width:78%;background:var(--protein)"></i></span><span class="num">118 g</span></div><div class="macro"><span>Hidratos</span><span class="barra"><i style="width:64%;background:var(--carbs)"></i></span><span class="num">190 g</span></div><div class="macro"><span>Grasas</span><span class="barra"><i style="width:55%;background:var(--fat)"></i></span><span class="num">52 g</span></div><span class="p-tenue">Rango 2.050–2.260 kcal</span></div></div>
      <div class="escaner"><div class="plato"></div><div class="linea"></div></div><button class="p-btn" type="button" id="mIA">Analizar con IA</button><p class="p-tenue" id="mIARes" style="text-align:center">Te quedan 10 análisis de IA hoy</p>`);
    $('#mIA').onclick=()=>{if(quedan<=0){toast('Sin análisis hoy: usa código de barras o apúntalo a mano');return}quedan--;$('#mIARes').textContent='Analizando…';setTimeout(()=>{const el=$('#mIARes');if(el)el.innerHTML=`<b style="color:var(--fg)">Pollo, arroz y ensalada</b> · ≈ 640 kcal · confianza alta<br>Te quedan ${quedan} análisis de IA hoy`},1300)};
  }
  if(id==='social'){
    P.innerHTML=marco(z,'SOCIAL',`<span class="p-sub">Mis gymbros</span><div class="p-card p-row"><span style="display:flex;gap:8px;align-items:center"><span class="avatar">LU</span><span><b>Lucía</b><br><span class="vivo">ENTRENANDO · TORSO</span></span></span><button class="p-btn sec" type="button" id="mJuntos">Juntos</button></div>
      <span class="p-sub">Muro</span><div class="p-card"><div style="display:flex;gap:8px;align-items:center"><span class="avatar">DI</span><b>Diego</b><span class="p-tenue">· hace 2 h</span></div><p style="margin:6px 0">Peso muerto: <b class="num">160 kg × 3</b>. Antes 150 × 3. Despacio, pero sale.</p><div class="fila-btns" style="gap:6px" id="mReac">${['💪 4','🔥 2','👏 7'].map(r=>`<button class="chip" type="button" style="min-height:28px;padding:2px 10px;font-size:11px">${r}</button>`).join('')}</div></div>
      <div class="p-card"><b>Tu entrenador</b> <span class="p-tenue">· comentó tu sesión</span><p style="margin-top:4px">Buena bajada en la sentadilla. La semana que viene, mismo peso y una repetición más.</p></div>`);
    $('#mReac').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=b.textContent.replace(/\d+/,n=>+n+(on?1:-1))};
    $('#mJuntos').onclick=()=>toast('Invitación enviada a Lucía');
  }
  if(id==='alarma'){
    const a=6+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*7);let val='';
    P.innerHTML=marco(z,'ALARMA',`<div style="text-align:center"><div style="font-size:42px;font-weight:300" class="num">07:00</div><div style="font-family:var(--f-display);letter-spacing:.2em">HOY TOCA: PIERNA</div></div>
      <div class="p-card"><span class="p-tenue">MISIÓN · MATEMÁTICAS</span><div class="mision-num">${a} × ${b}</div><div class="mision-num" id="mVal" style="font-size:20px;color:var(--accent);min-height:28px">&nbsp;</div></div>
      <div class="teclado" id="mTec">${[1,2,3,4,5,6,7,8,9,'⌫',0,'OK'].map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('')}</div>`);
    $('#mTec').onclick=e=>{const k=e.target.dataset.k;if(k==null)return;if(k==='⌫')val=val.slice(0,-1);else if(k==='OK'){if(+val===a*b){$('#mVal').textContent='Apagada. Buen día.';celebrar(P);return}toast('No es correcto');val=''}else if(val.length<3)val+=k;$('#mVal').textContent=val||' '};
  }
  if(id==='resumen'){
    const mes=new Date(new Date().getFullYear(),new Date().getMonth()-1,1).toLocaleDateString('es-ES',{month:'long'}).toUpperCase();
    P.innerHTML=marco(z,'RESUMEN',`<div style="text-align:center;font-family:var(--f-display);font-size:28px;letter-spacing:.14em">‹ ${mes} ›</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${[['Sesiones','16','▲ 3'],['Volumen','48,2 t','▲ 6 %'],['Récords','7','▲ 2'],['Racha máx.','9 días','▼ 1']].map(([a,b,c])=>`<div class="p-card"><span class="p-tenue">${a}</span><br><b style="font-size:16px" class="num">${b}</b> <span style="font-size:9.5px;font-weight:800;color:${c[0]==='▲'?'var(--ok)':'var(--danger)'}">${c}</span></div>`).join('')}</div>
      <span class="p-sub">Récords</span><div class="p-card p-row"><span>Press banca</span><span class="num">80 × 8 → <b>82,5 × 7</b></span></div><div class="p-card p-row"><span>Sentadilla</span><span class="num">100 × 5 → <b>105 × 5</b></span></div>`);
  }
}
alEntrar.app=()=>{if(!$('#pantalla').innerHTML)pintarZona('sesion')};

/* insignias de la app (data/Insignia.kt) */
const RANGOS_M={bronce:['#C98A55','#7A4A26','Bronce'],plata:['#E3E6EA','#8E959E','Plata'],oro:['#E6C77A','#9A7428','Oro'],platino:['#DDEFF5','#6FA3B5','Platino']};
const GLIFO={diana:'<circle r="11"/><circle r="5"/><path d="M0-16v6M0 10v6M-16 0h6M10 0h6"/>',escudo:'<path d="M0-15 12-10v8c0 8-5 13-12 16-7-3-12-8-12-16v-8Z"/><path d="M0-9v18"/>',sol:'<circle cy="3" r="6"/><path d="M-14 11h28M0-12v5M-10-7l3 3M10-7l-3 3"/>',luna:'<path d="M5-12a12 12 0 1 0 7 17A10 10 0 0 1 5-12Z"/>',globo:'<circle r="12"/><path d="M-12 0h24M0-12c-6 6-6 18 0 24M0-12c6 6 6 18 0 24"/>',flecha:'<path d="M-12 10-3 0l5 5 10-13"/><path d="M5-8h7v7"/>',llama:'<path d="M0-14c2 6 9 8 9 16a9 9 0 0 1-18 0c0-5 3-6 4-10 1 3 3 4 4 4-1-4-1-6 1-10Z"/>',calendario:'<rect x="-11" y="-9" width="22" height="20" rx="3"/><path d="M-11-3h22M-5-13v6M5-13v6"/>',cuenco:'<path d="M-13-1h26a13 13 0 0 1-26 0Z"/><path d="M-4-6c0-4 4-6 8-6"/>'};
const INS=[['Primer paso','Completa tu primera sesión','bronce','diana',1],['Semana de hierro','Entrena 7 días seguidos','plata','llama',1],['Madrugador','Termina 10 sesiones antes de las 8:00','plata','sol',1],['Búho','Termina 10 sesiones a partir de las 22:00','plata','luna',.4],['Cazador de récords','Supera 10 veces tu mejor 1RM estimado de un ejercicio','plata','flecha',.7],['Mesa en orden','Registra tus comidas 7 días seguidos','bronce','cuenco',1],['Trimestre de acero','Entrena al menos 3 días por semana durante 12 semanas seguidas','oro','calendario',.58],['Atlas','Levanta 1.000 toneladas en total','platino','globo',.31],['Espartano','Completa 500 sesiones','platino','escudo',.24]];
$('#vitrina').innerHTML=INS.map(([n,d,r,g,p],i)=>{const [c1,c2,rn]=RANGOS_M[r],ok=p>=1,C=2*Math.PI*44;
  return `<div class="insignia"><svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="gm${i}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <circle r="44" fill="none" stroke="#26282C" stroke-width="4"/>${ok?'':`<circle r="44" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90)"/>`}
    <circle r="36" fill="${ok?`url(#gm${i})`:'#2c2e33'}" stroke="${ok?c2:'#45484f'}" stroke-width="2"/>
    <g fill="none" stroke="${ok?'rgba(20,16,10,.78)':'#8D939B'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${GLIFO[g]}</g></svg>
    <span class="rango" style="color:${ok?c1:'var(--fg-3)'}">${ok?rn:Math.round(p*100)+' %'}</span><h3>${n}</h3><p>${d}</p></div>`}).join('');
$('#romanos').innerHTML=['Inicio','Tu año','Ejercicios','Récords','Grupos musculares','Rutinas','Sesiones','Constancia','Comparar periodos','Peso corporal','Nutrición','Diario y salud','Calculadoras','Exportar a Excel','Ajustes'].map((a,i)=>`<div><b>${ROM[i]}</b><span>${a}</span></div>`).join('');
