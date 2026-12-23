/* ═════════════ Boxeo, ejercicios propios, planes y formatos de la app ═════════════ */
let EXTRA={box:[],pl:[]};
try{EXTRA=(window.__NEF_DATOS&&window.__NEF_DATOS.extra)||JSON.parse($('#datosExtra').textContent)}catch(e){}

/* Boxeo: se trabaja por asaltos (trabajo / descanso), igual que CatalogoBoxeo.kt */
const BOX=EXTRA.box||[];
const EQ_BOX={COMBA:'Comba',SACO_BOXEO:'Saco de boxeo',PERA_DOBLE_ELASTICO:'Pera de doble elástico',PERA_RAPIDA:'Pera rápida',MANOPLAS:'Manoplas',OTRO:'Sin material'};
Object.assign(MATERIAL,EQ_BOX);
BOX.forEach(b=>{CATID['box_'+b.id]={id:'box_'+b.id,n:b.n,m:'Boxeo',eq:b.eq||'OTRO',t:'ISOMETRICO',f:'boxeo',d:b.d,box:b}});

/* ejercicios que no están en el catálogo (vienen de un plan o de un texto importado) */
const MUSC_APP={'Pierna':'Cuádriceps','Pantorrilla':'Gemelos','Core':'Abdominales','Cardio':'Cuádriceps','Espalda':'Dorsales'};
function registrarPropio(nombre,musculo,tipo){
  const id='x_'+norm(nombre).replace(/[^a-z0-9]+/g,'_').slice(0,40);
  if(!CATID[id])CATID[id]={id,n:nombre,m:ICONO[musculo]?musculo:(MUSC_APP[musculo]||'Abdominales'),eq:'OTRO',t:tipo||'PESO_REPS',f:'',d:'Ejercicio propio, fuera del catálogo de Nefralis.',propio:true};
  return CATID[id];
}
function asegurarPropios(){[E.borrador,...E.rutinas].forEach(r=>r&&r.dias.forEach(d=>d.ejs.forEach(x=>{if(!CATID[x.id]&&x.propio)registrarPropio(x.propio.n,x.propio.m,x.propio.t)})))}

/* nombres de la app → catálogo */
const ALIAS={'l-sit':'w_l_sit','press de pecho con banda':'w_press_pecho_banda','remo con banda':'w_remo_sentado_banda','press hombro con banda':'w_press_militar_banda','curl de biceps con banda':'w_curl_banda','extension triceps con banda':'w_extension_triceps_banda','sentadilla con banda':'w_sentadilla_banda','peso muerto con banda':'w_peso_muerto_banda','puente de gluteo con banda':'w_puente_gluteo_miniband','renegade row':'w_remo_renegado_manc','slam ball':'w_lanzamiento_balon','handstand push-up':'w_flexiones_pino','superman':'w_superman','saltos de tijera':'w_saltos_tijera','sentadilla peso corporal':'w_sentadilla_peso_corporal','sentadilla sumo':'w_sentadilla_sumo_mancuerna','abducciones con banda':'w_abduccion_banda','sprints':'w_sprints','press banca':'press_banca_barra','press militar':'press_militar_barra','jalon al pecho':'jalon_pecho_polea','sentadilla':'sentadilla_barra','prensa de pierna':'prensa_piernas','curl femoral':'curl_femoral_maquina','peso muerto':'peso_muerto_barra','zancadas':'zancadas_mancuernas','puente de gluteo':'glute_bridge_barra','remo con mancuerna':'remo_mancuerna_unilateral','patada de gluteo':'patada_gluteo_polea','abducciones de cadera':'abducciones_maquina','encogimientos':'encogimientos_barra','curl de biceps con barra':'curl_barra','curl de biceps con mancuernas':'curl_mancuernas','curl de biceps':'curl_mancuernas','dominadas asistidas':'dominadas','elevaciones de gemelo':'gemelos_de_pie','gemelos':'gemelos_de_pie','extensiones de triceps':'extension_triceps_polea','extension de triceps con mancuerna':'dumbbell_tricep_extension','peso muerto rumano con mancuernas':'peso_muerto_rumano_mancuernas','pike push-up':'pike_push_ups','press hombro con mancuernas':'press_hombro_mancuernas','press inclinado mancuerna':'press_inclinado_mancuernas','salto de cajon':'box_jumps','sentadilla pistol':'pistol_squat','thrusters':'thruster_mancuernas','muscle-up asistido':'muscle_ups','jalon':'jalon_pecho_polea','remo':'remo_barra','press inclinado':'press_inclinado_barra','hip thrust':'hip_thrust','bench press':'press_banca_barra','squat':'sentadilla_barra','deadlift':'peso_muerto_barra','pull ups':'dominadas','pull-ups':'dominadas','dips':'fondos_paralelas','fondos':'fondos_paralelas','plancha':'plancha','face pull':'face_pulls','curl martillo':'curl_martillo','elevaciones laterales':'elevaciones_laterales','press frances':'press_frances_barra','remo con barra':'remo_barra','dominadas':'dominadas','flexiones':'flexiones'};
const PORNOMBRE={};CAT.forEach(e=>{if(!PORNOMBRE[norm(e.n)])PORNOMBRE[norm(e.n)]=e.id});BOX.forEach(b=>PORNOMBRE[norm(b.n)]='box_'+b.id);
function resolverNombre(nombre){
  const k=norm(nombre).replace(/\s+/g,' ').trim();if(!k)return null;
  if(PORNOMBRE[k])return CATID[PORNOMBRE[k]];
  if(ALIAS[k])return CATID[ALIAS[k]];
  // el más corto del catálogo que empieza por lo escrito (prefiere básicos)
  const c=CAT.filter(e=>norm(e.n).startsWith(k+' ')||norm(e.n)===k).sort((a,b)=>(!!a.b-!!b.b)||a.n.length-b.n.length);
  return c[0]||null;
}

/* ───────── formato NEFRALIS_RUTINA_V1 (RutinasViewModel.exportarRutinaComoTexto) ───────── */
const escApp=s=>String(s??'').replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\//g,'\\/').replace(/\n/g,'\\n');
function diaAApp(dia,rutina){
  const tiempos=!!dia.tiempos;
  const p=[`Rutina_Name="${escApp(dia.nombre)}"`,`Rutina_Dinamica=${tiempos?1:0}`,`Rutina_DiaSemana=${dia.dia!=null?dia.dia+1:0}`];
  if(tiempos)p.push('Rutina_PorTiempos=1','Rutina_Preparacion=10');
  p.push(`Rutina_NumEjercicios=${dia.ejs.length}`);
  dia.ejs.forEach((x,i)=>{const e=CATID[x.id]||{};const n=i+1;
    const desc=e.box?e.box.d:(e.d||'');
    p.push(`Ejercicio_${n}_Nombre="${escApp(e.n||x.id)}"`,`Ejercicio_${n}_CatalogoId="${e.propio||e.box||e.web?'':escApp(e.id)}"`,`Ejercicio_${n}_Musculo="${escApp(e.m||'')}"`,
      `Ejercicio_${n}_Tipo="${e.t||'PESO_REPS'}"`,`Ejercicio_${n}_Series=${x.series}`,`Ejercicio_${n}_Descanso=${x.desc||90}`);
    if(tiempos)p.push(`Ejercicio_${n}_Trabajo=${x.trab||60}`);
    p.push(`Ejercicio_${n}_Video=""`,`Ejercicio_${n}_Descripcion="${escApp(desc)}"`)});
  return 'NEFRALIS_RUTINA_V1/'+p.join('/');
}
function camposApp(s){const m={};let i=0;const n=s.length;
  while(i<n){let k='';while(i<n&&s[i]!=='='){k+=s[i];i++}if(i>=n)break;k=k.trim();i++;let v='';
    if(s[i]==='"'){i++;while(i<n){const c=s[i];if(c==='\\'&&i+1<n){const x=s[i+1];v+=x==='n'?'\n':['\\','"','/'].includes(x)?x:c+x;i+=2}else if(c==='"'){i++;break}else{v+=c;i++}}}
    else{while(i<n&&s[i]!=='/'){v+=s[i];i++}v=v.trim()}
    m[k]=v;while(i<n&&s[i]==='/')i++}
  return m}
function appADia(texto){
  const c=camposApp(texto.trim().replace(/^NEFRALIS_RUTINA_V1\//,''));
  const nombre=c.Rutina_Name;if(!nombre)throw new Error('sin nombre');
  const tiempos=c.Rutina_PorTiempos==='1';const ds=+c.Rutina_DiaSemana;
  const d={id:uid(),nombre,tipo:'FB',dia:ds>=1&&ds<=7?ds-1:null,ejs:[],tiempos};
  for(let i=1;i<=(+c.Rutina_NumEjercicios||0);i++){const nm=c[`Ejercicio_${i}_Nombre`];if(!nm)continue;
    const idc=c[`Ejercicio_${i}_CatalogoId`];let e=(idc&&CATID[idc])||resolverNombre(nm);
    const tipo=c[`Ejercicio_${i}_Tipo`]||'PESO_REPS';
    let propio=null;if(!e){e=registrarPropio(nm,c[`Ejercicio_${i}_Musculo`]||'',tipo);propio={n:nm,m:c[`Ejercicio_${i}_Musculo`]||'',t:tipo}}
    const x=Object.assign({u:uid(),id:e.id,rol:'A'},esquema(CFG_PLAN,'A',e),{series:+c[`Ejercicio_${i}_Series`]||3,desc:+c[`Ejercicio_${i}_Descanso`]||90});
    if(tiempos){x.trab=+c[`Ejercicio_${i}_Trabajo`]||60;x.seg=true}
    if(propio)x.propio=propio;d.ejs.push(x)}
  if(!d.ejs.length)throw new Error('sin ejercicios');
  return d;
}

/* ───────── texto pegado: mismo criterio que ParserRutinaPegada.kt ───────── */
/* ───────── Importador de texto y de hojas pegadas (dosier §07, «Importador») ─────────
   Una fila por ejercicio → {n, s, r:[min,max]|null, seg, d (segundos)|null, ind, sinSeries}; {dia} para un título.
   Entiende «3 x 8–10», «4x6-8», «3x45 s», «90 s», «1:30», «2 min», «1'30», «por lado», «AMRAP», y columnas pegadas
   de una hoja (tabuladores, «;» o tabla con «|»), con cabecera o en el orden ejercicio · series · reps · descanso ·
   notas. Una celda vacía deja el valor por defecto y se avisa en la vista previa. */
const IMP_CAB={n:/^(ejercicios?|exercises?|nombre|movimiento|exercise)$/i,s:/^(series|serie|sets?|s)$/i,r:/^(reps?|repeticiones|rep\.?|r)$/i,d:/^(descanso|desc\.?|rest|pausa|recuperaci[oó]n)$/i,ind:/^(notas?|indicaci[oó]n|indicaciones|comentarios?|observaciones|t[eé]cnica)$/i};
function leerDescanso(t){t=String(t||'').trim().toLowerCase().replace(/^(?:descanso|desc\.?|rest|pausa)\s*:?\s*/,'');let m;
  if(m=t.match(/^(\d{1,2}):(\d{2})(?:\s*min)?$/))return +m[1]*60+ +m[2];
  if(m=t.match(/^(\d{1,2})\s*'\s*(\d{1,2})?\s*(?:"|'')?$/))return +m[1]*60+(+m[2]||0);
  if(m=t.match(/^(\d{1,2}(?:[.,]\d)?)\s*(?:min|mins|minutos?|m)\.?$/))return Math.round(parseFloat(m[1].replace(',','.'))*60);
  if(m=t.match(/^(\d{1,3})\s*(?:s|seg|segs|segundos?|sec|secs|")\.?$/))return +m[1];
  if(m=t.match(/^(\d{2,3})$/))return +m[1];
  return null}
function leerReps(t){t=String(t||'').trim();let m;
  if(m=t.match(/^(\d{1,3})\s*(?:[–—-]|a|hasta)\s*(\d{1,3})\s*(s|seg|segundos|")?(?:\s*reps?)?$/i))return{r:[+m[1],+m[2]].sort((a,b)=>a-b),seg:!!m[3]};
  if(m=t.match(/^(\d{1,3})\s*(s|seg|segundos|")?(?:\s*reps?)?$/i))return{r:[+m[1],+m[1]],seg:!!m[2]};
  return null}
const IMP_LADO=/\b(?:por|cada|x)\s+(?:lado|pierna|brazo)\b|\/\s*lado\b/i,IMP_FALLO=/\bamrap\b|\bal fallo\b|\bm[aá]x(?:imo)?\.?\s+reps?\b/i;
function indPegado(t){const v=[];if(IMP_LADO.test(t))v.push('Por lado');const m=t.match(IMP_FALLO);if(m)v.push(/amrap/i.test(m[0])?'AMRAP':'Al fallo');return v}
function parsearPegado(texto){
  const SXR=/(\d{1,2})\s*[xX×]\s*(\d{1,3})(?:\s*(?:[–—-]|a)\s*(\d{1,3}))?(?:\s*(s|seg|segundos|")(?=\s|$|[,.;)]))?/,SX=/[xX×]\s*(\d{1,2})\b/,SL=/(\d{1,2})\s*(?:series?|sets?)\b/i,
    RL=/(\d{1,3})(?:\s*[–—-]\s*(\d{1,3}))?\s*(?:reps?|repeticiones)\b/i,PRE=/^\s*(?:\d{1,2}\s*[.)\-]\s+|\d{1,2}[.)]\s*|[-•*–—]\s*)/,
    DESC=/(?:descanso|desc\.?|rest)?\s*:?\s*(\b\d{1,2}:\d{2}\b|\b\d{1,2}\s*'\s*\d{0,2}\s*(?:"|'')?|\b\d{1,3}\s*(?:s|seg|segs|segundos|sec|secs|min|mins|minutos|")(?=\s|$|[,.;)]))/i,
    RUIDO=/\b(?:rpe|rir)\s*\d{1,2}(?:[–-]\d)?\b|\btempo\s*\d{4}\b/gi;
  const out=[];let cols=null;
  const limpiarNombre=l=>l.replace(IMP_LADO,' ').replace(IMP_FALLO,' ').replace(RUIDO,' ').replace(/\bdescanso\b/gi,' ')
    .replace(/^[\s\-–—:,.·|]+|[\s\-–—:,.·|]+$/g,'').replace(/\s{2,}/g,' ').trim();
  texto.split(/\r?\n/).forEach(l0=>{let l=l0.replace(/\u00a0/g,' ').trim();if(!l)return;
    if(/^(creada con nefralis|progresi[oó]n:|don.t be afraid)/i.test(l))return;
    if(/^\|?\s*:?-{3,}/.test(l))return;                                    // separador de tabla «|---|---|»
    // ── Columnas de una hoja: tabuladores, «;» o «|» ──
    const sep=l.includes('\t')?'\t':(l.match(/;/g)||[]).length>=1&&!/\d\s*[xX×]\s*\d/.test(l)?';':/^\|.*\|$/.test(l)?'|':null;
    if(sep){const c=l.replace(/^\||\|$/g,'').split(sep).map(x=>x.trim());
      const cab={};c.forEach((x,i)=>{for(const k in IMP_CAB)if(cab[k]==null&&IMP_CAB[k].test(x)){cab[k]=i;break}});
      if(Object.keys(cab).length>=2&&cab.n!=null){cols=cab;return}         // fila de cabecera
      const m=cols||{n:0,s:1,r:2,d:3,ind:4},nombre=(c[m.n]||'').replace(PRE,'');
      if(!nombre||/^\d+$/.test(nombre))return;
      if(c.filter(Boolean).length===1&&!cols&&/:$/.test(nombre)){out.push({dia:nombre.replace(/:$/,'').trim()});return}
      const sTxt=m.s!=null?c[m.s]||'':'',rTxt=m.r!=null?c[m.r]||'':'',dTxt=m.d!=null?c[m.d]||'':'',iTxt=m.ind!=null?c[m.ind]||'':'';
      let s=null,r=null,seg=false,mm;
      if(mm=sTxt.match(SXR)){s=+mm[1];r=mm[3]?[+mm[2],+mm[3]].sort((a,b)=>a-b):[+mm[2],+mm[2]];seg=!!mm[4]}
      else if(/^\d{1,2}$/.test(sTxt))s=+sTxt;
      const lr=leerReps(rTxt);if(lr){r=lr.r;seg=lr.seg}
      const ind=[...new Set([...indPegado(nombre+' '+rTxt),...(iTxt?[iTxt]:[])])];
      const n=limpiarNombre(nombre);if(!n)return;
      out.push({n,s:Math.min(20,Math.max(1,s||3)),r,seg,d:leerDescanso(dTxt),ind:ind.join(' · ').slice(0,80),sinSeries:s==null});return}
    // ── Texto libre ──
    const mayus=l.length>3&&l===l.toUpperCase()&&/[A-ZÁÉÍÓÚÑ]/.test(l)&&!/\d/.test(l);
    if((/^#+\s*|^■\s*|:$/.test(l)||mayus)&&!/\d\s*[xX×]/.test(l)){cols=null;out.push({dia:l.replace(/^#+\s*|^■\s*|:$/g,'').replace(/\(.*?\)|·.*$/g,'').trim()});return}
    l=l.replace(PRE,'');let s=null,r=null,seg=false,d=null,m;
    const ind=indPegado(l);
    if(m=l.match(SXR)){s=+m[1];r=m[3]?[+m[2],+m[3]].sort((a,b)=>a-b):[+m[2],+m[2]];seg=!!m[4];l=l.replace(m[0],' ')}
    else{if(m=l.match(SL)){s=+m[1];l=l.replace(m[0],' ')}else if(m=l.match(SX)){s=+m[1];l=l.replace(m[0],' ')}
      if((m=l.match(RL))||(s!=null&&(m=l.match(/\bde\s+(\d{1,3})(?:\s*[–—-]\s*(\d{1,3}))?\b/i)))){r=m[2]?[+m[1],+m[2]].sort((a,b)=>a-b):[+m[1],+m[1]];l=l.replace(m[0],' ')}}
    // El peso («@ 100 kg», «con 20kg») no es parte del nombre: va a la indicación.
    if(m=l.match(/(?:@|con)?\s*\b(\d{1,3}(?:[.,]\d{1,2})?)\s*kg\b/i)){ind.push(m[1].replace('.',',')+' kg');l=l.replace(m[0],' ')}
    if(m=l.match(DESC)){d=leerDescanso(m[1]);l=l.replace(m[0],' ')}
    l=l.split(/\s+[—·|]\s+/)[0];
    l=limpiarNombre(l.replace(/[–-]\s*\d{1,3}\b/g,' '));
    if(!l||/^\d+$/.test(l))return;
    out.push({n:l,s:Math.min(20,Math.max(1,s||3)),r,seg,d,ind:ind.join(' · '),sinSeries:s==null})});
  return out.slice(0,60);
}
/* El ejercicio de la rutina para una fila leída: lo del texto manda sobre los valores por defecto. */
function ejDePegado(f){
  let e=resolverNombre(f.n),propio=null;if(!e){e=registrarPropio(f.n,'','PESO_REPS');propio={n:f.n,m:'',t:'PESO_REPS'}}
  const x=Object.assign({u:uid(),id:e.id,rol:'A'},esquema(CFG_PLAN,'A',e),{series:f.s});if(propio)x.propio=propio;
  if(f.r&&f.r[1]>0){x.reps=f.r.slice();if(f.seg||e.t==='ISOMETRICO')x.seg=true}
  if(f.d&&f.d>=10&&f.d<=600)x.desc=f.d;
  if(f.ind)x.ind=f.ind.slice(0,80);
  IMP_LEIDO.set(x,{s:!f.sinSeries,r:!!(f.r&&f.r[1]>0),d:!!x.desc&&x.desc===f.d});
  return x}
/* Qué salió del texto y qué se puso por defecto, solo para la vista previa (no se guarda con la rutina). */
const IMP_LEIDO=new WeakMap();
function resumenPegado(x){const k=IMP_LEIDO.get(x),def=v=>k&&!v?' class="imp-def" title="No venía en el texto: valor por defecto"':'';
  const p=[`<span${def(k?.s)}>${x.series} series</span>`];
  if(x.reps)p.push(`<span${def(k?.r)}>${x.reps[0]===x.reps[1]?x.reps[0]:x.reps[0]+'–'+x.reps[1]}${x.seg?' s':' reps'}</span>`);
  if(x.desc)p.push(`<span${def(k?.d)}>${tDesc(x.desc)} desc.</span>`);
  if(x.ind)p.push(`<span class="imp-ind">${esc(x.ind)}</span>`);
  return p.join(' · ')}

/* ───────── planes: los de la web y las plantillas de la app ───────── */
const CFG_PLAN={objetivo:'hipertrofia',nivel:'inter',dias:3,minutos:60,material:'gym',prioridad:[]};
const PLANES_WEB=[
 {id:'w_inicio',cat:'Gimnasio',n:'Primeros pasos',d:'Tres días de cuerpo completo con máquinas y básicos para aprender los movimientos sin prisas.',cfg:{objetivo:'hipertrofia',nivel:'princ',dias:3,minutos:60,material:'gym',split:'fb3'}},
 {id:'w_ul4',cat:'Gimnasio',n:'Torso / Pierna',d:'Cuatro días, todo dos veces por semana. El reparto más equilibrado para ganar músculo.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:4,minutos:75,material:'gym',split:'ul4'}},
 {id:'w_ppl6',cat:'Gimnasio',n:'Empuje · Tirón · Pierna ×2',d:'Seis días con volumen alto. Para quien recupera bien y tiene tiempo.',cfg:{objetivo:'hipertrofia',nivel:'avanz',dias:6,minutos:75,material:'gym',split:'ppl6'}},
 {id:'w_ulppl',cat:'Gimnasio',n:'Híbrido de cinco días',d:'Torso y pierna al principio de la semana, empuje, tirón y pierna al final.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:5,minutos:70,material:'gym',split:'ulppl'}},
 {id:'w_brazos',cat:'Gimnasio',n:'Torso con brazos prioritarios',d:'Cuatro días de torso y pierna con un ejercicio extra de bíceps y tríceps.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:4,minutos:75,material:'gym',split:'ul4',prioridad:['Bíceps','Tríceps']}},
 {id:'w_gluteo',cat:'Glúteo y pierna',n:'Pierna y glúteo prioritarios',d:'Cuatro días con más trabajo de glúteo y femoral.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:4,minutos:75,material:'gym',split:'ul4',prioridad:['Glúteos','Femoral']}},
 {id:'w_fuerza3',cat:'Fuerza',n:'Fuerza en tres días',d:'Básicos pesados con descansos largos y accesorios justos.',cfg:{objetivo:'fuerza',nivel:'inter',dias:3,minutos:90,material:'gym',split:'fb3'}},
 {id:'w_fuerza4',cat:'Fuerza',n:'Fuerza en cuatro días',d:'Torso y pierna pesados, dos veces por semana.',cfg:{objetivo:'fuerza',nivel:'avanz',dias:4,minutos:90,material:'gym',split:'ul4'}},
 {id:'w_salud',cat:'Salud',n:'Salud en 45 minutos',d:'Tres sesiones cortas y completas, con margen. Para estar en forma sin vivir en el gimnasio.',cfg:{objetivo:'salud',nivel:'princ',dias:3,minutos:45,material:'gym',split:'fb3'}},
 {id:'w_volver',cat:'Salud',n:'Volver tras un parón',d:'Dos días cortos con margen de sobra para reconstruir la costumbre.',cfg:{objetivo:'volver',nivel:'inter',dias:2,minutos:45,material:'gym',split:'fb2'}},
 {id:'w_manc',cat:'Casa',n:'Mancuernas: torso / pierna',d:'Cuatro días con mancuernas y banco.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:4,minutos:60,material:'manc',split:'ul4'}},
 {id:'w_manc3',cat:'Casa',n:'Mancuernas: tres días',d:'Cuerpo completo con mancuernas, ideal para casa.',cfg:{objetivo:'hipertrofia',nivel:'princ',dias:3,minutos:50,material:'manc',split:'fb3'}},
 {id:'w_bw',cat:'Calistenia',n:'Solo peso corporal',d:'Tres días con flexiones, dominadas, sentadillas a una pierna y core.',cfg:{objetivo:'salud',nivel:'princ',dias:3,minutos:45,material:'bw',split:'fb3'}},
 {id:'w_bw4',cat:'Calistenia',n:'Calistenia empuje · tirón · pierna',d:'Tres días separados por patrones, solo con barra y suelo.',cfg:{objetivo:'hipertrofia',nivel:'inter',dias:3,minutos:50,material:'bw',split:'ppl3'}}
];
/* planes con ejercicios concretos (formato de las plantillas de la app, con ids del catálogo) */
const E_=(id,s,r,extra)=>Object.assign({id,s,r},extra||{});
const T_=(id,s,tr,de)=>({id,s,tr,de});
PLANES_WEB.push(
 {id:'w_phul',cat:'Fuerza',n:'PHUL · Fuerza e hipertrofia',d:'Cuatro días: torso y pierna pesados al principio de la semana, y torso y pierna con más repeticiones al final.',src:{r:[
  {n:'Torso · Fuerza',ejs:[E_('press_banca_barra',4,[3,5]),E_('remo_barra',4,[3,5]),E_('press_inclinado_mancuernas',3,[6,10]),E_('jalon_pecho_polea',3,[6,10]),E_('curl_barra',2,[6,10]),E_('press_frances_barra',2,[6,10])]},
  {n:'Pierna · Fuerza',ejs:[E_('sentadilla_barra',4,[3,5]),E_('peso_muerto_barra',3,[3,5]),E_('prensa_piernas',3,[10,15]),E_('curl_femoral_maquina',3,[6,10]),E_('gemelos_de_pie',4,[6,10])]},
  {n:'Torso · Hipertrofia',ejs:[E_('press_plano_mancuernas',4,[8,12]),E_('cable_fly_polea',3,[12,15]),E_('remo_bajo_polea',4,[8,12]),E_('remo_mancuerna_unilateral',3,[8,12]),E_('elevaciones_laterales',4,[12,15]),E_('curl_inclinado',3,[10,12]),E_('extension_triceps_polea',3,[10,12])]},
  {n:'Pierna · Hipertrofia',ejs:[E_('sentadilla_frontal',4,[8,12]),E_('zancadas_mancuernas',3,[10,12]),E_('extensiones_cuadriceps',3,[12,15]),E_('curl_femoral_sentado',3,[10,12]),E_('gemelos_sentado',4,[10,15])]}]}},
 {id:'w_531',cat:'Fuerza',n:'Cuatro básicos, cuatro días',d:'Un levantamiento principal por día con series pesadas y accesorios que lo apoyan. Al estilo de los programas 5/3/1: sube despacio, mes a mes.',src:{r:[
  {n:'Press militar',ejs:[E_('press_militar_barra',3,[3,5],{rir:'1–2'}),E_('press_banca_barra',5,[8,10],{rir:'3'}),E_('dominadas',5,[5,10]),E_('face_pulls',3,[15,20])]},
  {n:'Peso muerto',ejs:[E_('peso_muerto_barra',3,[3,5],{rir:'1–2'}),E_('sentadilla_barra',5,[8,10],{rir:'3'}),E_('elevacion_piernas_colgado',3,[8,15]),E_('w_paseo_granjero',3,[30,45])]},
  {n:'Press banca',ejs:[E_('press_banca_barra',3,[3,5],{rir:'1–2'}),E_('press_militar_barra',5,[8,10],{rir:'3'}),E_('remo_mancuerna_unilateral',5,[8,12]),E_('fondos_paralelas',3,[8,12])]},
  {n:'Sentadilla',ejs:[E_('sentadilla_barra',3,[3,5],{rir:'1–2'}),E_('peso_muerto_rumano',5,[8,10],{rir:'3'}),E_('curl_femoral_sentado',3,[10,12]),E_('w_plancha_lateral',3,[30,45])]}]}},
 {id:'w_gluteo3',cat:'Glúteo y pierna',n:'Glúteo y pierna · 3 días',d:'Tres días con el glúteo como protagonista: empuje de cadera, bisagra y trabajo unilateral, más un poco de torso.',src:{r:[
  {n:'Glúteo · Fuerza',ejs:[E_('hip_thrust',4,[6,10]),E_('peso_muerto_rumano',3,[8,10]),E_('sentadilla_bulgara',3,[8,12]),E_('abducciones_maquina',3,[12,20]),E_('jalon_pecho_polea',3,[10,12])]},
  {n:'Pierna completa',ejs:[E_('sentadilla_barra',4,[6,10]),E_('prensa_piernas',3,[10,15]),E_('curl_femoral_sentado',3,[10,12]),E_('w_frog_pump',3,[15,25]),E_('press_hombro_mancuernas',3,[8,12])]},
  {n:'Glúteo · Volumen',ejs:[E_('glute_bridge_barra',3,[10,15]),E_('zancadas_caminando',3,[10,12]),E_('patada_gluteo_polea',3,[12,15]),E_('w_abduccion_banda',3,[15,25]),E_('remo_bajo_polea',3,[10,12])]}]}},
 {id:'w_brazos_esp',cat:'Gimnasio',n:'Especialización de brazos',d:'Dos días solo de bíceps, tríceps y antebrazo para añadir a tu rutina durante unas semanas.',src:{r:[
  {n:'Brazos A',ejs:[E_('curl_barra',4,[6,10]),E_('press_cerrado_barra',4,[6,10]),E_('curl_inclinado',3,[10,12]),E_('extension_triceps_overhead',3,[10,12]),E_('curl_martillo',3,[10,15]),E_('wrist_curl',2,[15,20])]},
  {n:'Brazos B',ejs:[E_('curl_predicador',3,[8,12]),E_('fondos_paralelas',3,[8,12]),E_('curl_polea_alta',3,[12,15]),E_('extension_triceps_polea',3,[12,15]),E_('curl_reverso',3,[10,15]),E_('w_colgarse_barra',2,[30,60])]}]}},
 {id:'w_core',cat:'Salud',n:'Core y estabilidad',d:'Dos sesiones cortas para un tronco fuerte: anti-extensión, anti-rotación, carga y control. Para añadir a cualquier rutina.',src:{r:[
  {n:'Core A',ejs:[E_('plancha',3,[30,60]),E_('w_dead_bug',3,[8,12]),E_('w_pallof_press',3,[10,12]),E_('rueda_abdominal',3,[6,12]),E_('w_paseo_maleta',3,[30,45])]},
  {n:'Core B',ejs:[E_('w_plancha_lateral',3,[30,45]),E_('w_bird_dog',3,[8,12]),E_('elevacion_piernas_colgado',3,[8,15]),E_('cable_crunch',3,[10,15]),E_('w_hollow_hold',3,[20,40])]}]}},
 {id:'w_acond',cat:'Cardio',n:'Acondicionamiento por tiempos',d:'Dos sesiones que corren solas: intervalos de remo, bici, cuerdas y trineo. Sin peso ni repeticiones, solo trabajo y descanso.',src:{r:[
  {n:'Intervalos',t:true,ejs:[T_('w_remo_ergometro',4,240,60),T_('w_bici_estatica',8,30,30),T_('w_battle_ropes',6,30,30),T_('w_saltos_tijera',4,40,20)]},
  {n:'Motor',t:true,ejs:[T_('w_cinta_inclinada',1,600,60),T_('w_empuje_trineo',6,20,40),T_('w_remo_ergometro',3,300,90),T_('w_bici_estatica',1,300,30)]}]}},
 {id:'w_cuello',cat:'Salud',n:'Cuello, agarre y antebrazo',d:'Un día corto para lo que casi nadie entrena: cuello con cargas pequeñas, agarre y antebrazo.',src:{r:[
  {n:'Cuello y agarre',ejs:[E_('w_isometrico_cuello',2,[15,20]),E_('w_flexion_cuello_disco',2,[15,20]),E_('w_extension_cuello_disco',2,[15,20]),E_('w_paseo_granjero',3,[30,45]),E_('w_colgarse_barra',3,[30,60]),E_('w_wrist_roller',2,[2,4]),E_('reverse_wrist_curl',2,[15,20])]}]}},
 {id:'w_cal3',cat:'Calistenia',n:'Calistenia progresiva',d:'Tres días con tu peso corporal, con progresiones claras: de flexiones a fondos, de remo invertido a dominadas, de sentadilla a pistol.',src:{r:[
  {n:'Empuje',ejs:[E_('flexiones',4,[8,15]),E_('fondos_paralelas',3,[5,10]),E_('pike_push_ups',3,[6,12]),E_('flexiones_diamante',3,[8,12]),E_('w_hollow_hold',3,[20,40])]},
  {n:'Tirón',ejs:[E_('dominadas',4,[3,8]),E_('remo_invertido',4,[8,12]),E_('chin_ups_supino',3,[5,10]),E_('w_colgarse_barra',2,[30,60]),E_('w_elevacion_rodillas_colgado',3,[8,12])]},
  {n:'Pierna',ejs:[E_('w_sentadilla_peso_corporal',3,[15,25]),E_('sentadilla_bulgara',3,[8,12]),E_('w_sentadilla_cossack',3,[6,10]),E_('nordic_curl',3,[3,6]),E_('w_puente_gluteo_suelo',3,[15,20]),E_('gemelos_bw',3,[15,25])]}]}},
 {id:'w_fb2',cat:'Salud',n:'Cuerpo completo en 2 × 45 min',d:'Dos sesiones cortas que tocan todo. Para semanas con poco tiempo: mejor esto que nada.',src:{r:[
  {n:'Completo A',ejs:[E_('sentadilla_goblet',3,[8,12]),E_('press_plano_mancuernas',3,[8,12]),E_('remo_bajo_polea',3,[10,12]),E_('peso_muerto_rumano_mancuernas',2,[10,12]),E_('plancha',2,[30,45])]},
  {n:'Completo B',ejs:[E_('prensa_piernas',3,[10,15]),E_('jalon_pecho_polea',3,[10,12]),E_('press_hombro_mancuernas',3,[8,12]),E_('curl_femoral_sentado',2,[10,15]),E_('w_pallof_press',2,[10,12])]}]}}
);
PLANES_WEB.push(...MAS_PLANES);
const CAT_APP={ppl:'Gimnasio',upper_lower:'Gimnasio',full_body:'Gimnasio','5x5':'Fuerza',cali_inicio:'Calistenia',cali_avanzado:'Calistenia',mancuernas_casa:'Casa',bandas:'Gomas y TRX',gluteo_focus:'Glúteo y pierna',cardio_funcional:'Cardio',powerlifting:'Fuerza'};
const PLANES_APP=(EXTRA.pl||[]).map(p=>({id:'a_'+p.id,cat:p.r.some(r=>r.t)?'Boxeo':(CAT_APP[p.id]||(/box/.test(p.id)?'Boxeo':'Gimnasio')),n:p.n,d:p.d,app:true,src:p}));
const PLANES=[...PLANES_WEB,...PLANES_APP];
function rutinaDePlan(pl){
  if(pl.cfg){const r=generarRutina(Object.assign({},CFG_PLAN,pl.cfg,{prioridad:[...(pl.cfg.prioridad||[])]}));r.nombre=pl.n;return r}
  const dias=DIAS_DEF[pl.src.r.length]||[];
  const r={id:uid(),nombre:pl.n,creada:Date.now(),cfg:Object.assign({},CFG_PLAN,{dias:pl.src.r.length,minutos:60}),origen:pl.app?'app':'web',dias:pl.src.r.map((rr,i)=>{
    const d={id:uid(),nombre:rr.n,tipo:'FB',dia:dias[i]??null,ejs:[],tiempos:!!rr.t};
    rr.ejs.forEach(x=>{let e,propio=null;
      if(x.id)e=CATID[x.id];else if(x.box)e=CATID['box_'+x.box];else e=resolverNombre(x.n);
      if(!e){const tipo=/sprint|saltos de tijera|l-sit|plancha/i.test(x.n)?'ISOMETRICO':/flex|dominad|superman|slam|renegade|sentadilla/i.test(x.n)?'SOLO_REPS':'PESO_REPS';e=registrarPropio(x.n,x.cat,tipo);propio={n:x.n,m:x.cat,t:tipo}}
      const rol=x.rol||(d.ejs.length<2?'P':'A');const it=Object.assign({u:uid(),id:e.id,rol},esquema(pl.cfgEsq||CFG_PLAN,rol,e),{series:x.s});if(x.r)it.reps=x.r;if(x.rir)it.rir=x.rir;if((x.de||pl.como?.desc)&&!d.tiempos)it.desc=x.de||pl.como.desc;
      if(d.tiempos){it.trab=x.tr||e.box?.tr||60;it.desc=x.de||e.box?.de||60;it.seg=true;it.reps=[it.trab,it.trab]}
      if(propio)it.propio=propio;d.ejs.push(it)});
    return d})};
  return r;
}
