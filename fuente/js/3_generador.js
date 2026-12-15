/* ═════════════ Generador de rutinas: datos y reglas ═════════════ */

/* Grupos que se cuentan en el volumen semanal */
const GRUPOS=['Pecho','Espalda','Hombros','Bíceps','Tríceps','Cuádriceps','Femoral','Glúteos','Gemelos','Abdominales'];
const GRUPO_DE={'Pecho':'Pecho','Espalda':'Espalda','Dorsales':'Espalda','Trapecio':'Espalda','Lumbar':'Espalda','Hombros':'Hombros','Bíceps':'Bíceps','Antebrazos':'Bíceps','Tríceps':'Tríceps','Cuádriceps':'Cuádriceps','Femoral':'Femoral','Glúteos':'Glúteos','Abductores':'Glúteos','Aductores':'Glúteos','Gemelos':'Gemelos','Abdominales':'Abdominales'};
const ICONO_GRUPO={'Pecho':'pecho','Espalda':'dorsales','Hombros':'hombros','Bíceps':'biceps','Tríceps':'triceps','Cuádriceps':'cuadriceps','Femoral':'femoral','Glúteos':'gluteos','Gemelos':'gemelos','Abdominales':'abdominales'};
/* Series que suma cada ejercicio: 1 al músculo principal, 0,5 a los que ayudan */
const SECUNDARIOS={press_horizontal:{Tríceps:.5,Hombros:.5},press_inclinado:{Tríceps:.5,Hombros:.5},press_declinado:{Tríceps:.5},flexiones:{Tríceps:.5,Hombros:.5},
  press_vertical:{Tríceps:.5},dominada:{Bíceps:.5},jalon_dorsal:{Bíceps:.5},remo_horizontal:{Bíceps:.5,Hombros:.25},
  sentadilla:{Glúteos:.5},zancada:{Glúteos:.5},prensa_piernas:{Glúteos:.5},fondos_triceps:{Pecho:.5},press_triceps:{Pecho:.5},hip_thrust_familia:{Femoral:.25}};
function credito(ej){
  if(!ej)return{};
  const c={},g=GRUPO_DE[ej.m];
  if(ej.f==='peso_muerto'){ if(g==='Femoral'){c.Femoral=1;c.Glúteos=.5;c.Espalda=.25}else{c.Espalda=.5;c.Glúteos=.5;c.Femoral=.5} return c}
  if(ej.f==='olimpico'){c[g||'Espalda']=.5;c.Glúteos=.25;return c}
  if(g)c[g]=1;
  Object.entries(SECUNDARIOS[ej.f]||{}).forEach(([k,v])=>c[k]=(c[k]||0)+v);
  return c;
}
const EMPUJE_F=new Set(['press_horizontal','press_inclinado','press_declinado','flexiones','press_vertical','fondos_triceps','press_triceps']);
const TIRON_F=new Set(['dominada','jalon_dorsal','remo_horizontal','pajaro_posterior']);

/* Casa: no asumir que todo el peso corporal se puede hacer sin accesorios.
   Usamos una lista explícita para no asignar barra, anclajes o kettlebells por error. */
const SIN_ACCESORIOS=new Set(['gemelos_bw','flexiones','flexiones_diamante','flexiones_declinadas','flexiones_inclinadas',
  'fondos_banco','plancha','crunch_abdominal','pistol_squat','sissy_squat','pike_push_ups']);
const MATERIALES={
  gym:{n:'Gimnasio completo',d:'Barras, mancuernas, poleas y máquinas.',ok:()=>true},
  manc:{n:'Mancuernas y banco',d:'Solo mancuernas, banco y ejercicios sin accesorios.',ok:e=>e.eq==='MANCUERNAS'||(e.eq==='PESO_CORPORAL'&&SIN_ACCESORIOS.has(e.id))},
  bw:{n:'Peso corporal',d:'Suelo, una barra de dominadas y poco más.',ok:e=>e.eq==='PESO_CORPORAL'}
};
const OBJETIVOS={
  hipertrofia:{n:'Ganar músculo',d:'Hipertrofia: series moderadas, cerca del fallo.'},
  fuerza:{n:'Ganar fuerza',d:'Básicos pesados con más descanso.'},
  salud:{n:'Salud y forma',d:'Entrenar bien, sin agotarte. Sostenible.'},
  volver:{n:'Volver tras un parón',d:'Retomar con margen y sin castigo.'}
};
const NIVELES={princ:{n:'Empezando',d:'Menos de 6 meses entrenando con constancia.'},inter:{n:'Intermedio',d:'Entre 6 meses y 2 años.'},avanz:{n:'Avanzado',d:'Más de 2 años con progresión.'}};
const DIAS_SEM=['L','M','X','J','V','S','D'],DIAS_LARGO=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const DIAS_DEF={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};

const SLOT={
 sentadilla:['sentadilla_barra','sentadilla_hack','prensa_piernas','sentadilla_goblet','sentadilla_bulgara','sentadilla_mancuernas','sissy_squat','pistol_squat'],
 prensa:['prensa_piernas','sentadilla_hack','sentadilla_pendular','sentadilla_frontal_mancuernas','zancadas_caminando','sissy_squat'],
 bisagra:['peso_muerto_rumano','peso_muerto_rumano_mancuernas','buenos_dias_barra','hiperextensiones','nordic_curl'],
 bisagra_p:['peso_muerto_barra','peso_muerto_trap_bar','peso_muerto_rumano','peso_muerto_mancuernas','peso_muerto_rumano_mancuernas','hiperextensiones'],
 unilateral:['sentadilla_bulgara','zancadas_mancuernas','step_ups','zancadas_caminando','pistol_squat'],
 ext_cuad:['extensiones_cuadriceps','sentadilla_frontal_mancuernas','sissy_squat'],
 curl_femoral:['curl_femoral_sentado','curl_femoral_maquina','peso_muerto_rumano_mancuernas','nordic_curl'],
 gluteo:['hip_thrust','hip_thrust_maquina','patada_gluteo_polea','sentadilla_bulgara','hiperextensiones'],
 gemelos:['gemelos_de_pie','gemelos_sentado','gemelos_mancuernas','gemelos_bw'],
 press_h:['press_banca_barra','press_plano_mancuernas','press_pecho_maquina','floor_press_mancuernas','flexiones'],
 press_inc:['press_inclinado_mancuernas','press_inclinado_barra','press_inclinado_maquina','flexiones_declinadas'],
 aperturas:['cable_fly_polea','pec_deck','aperturas_mancuernas','flexiones_inclinadas'],
 press_v:['press_militar_barra','press_hombro_mancuernas','press_hombro_maquina','press_arnold','pike_push_ups'],
 lateral:['elevaciones_laterales','elevaciones_polea_lateral','elevaciones_laterales_maquina','pike_push_ups'],
 posterior:['face_pulls','pajaros_maquina','pajaros_deltoides','remo_invertido','plancha'],
 jalon:['jalon_pecho_polea','dominadas','jalon_maquina','pull_over_mancuerna','chin_ups_supino'],
 remo:['remo_bajo_polea','remo_barra','remo_apoyado_mancuernas','remo_mancuerna_unilateral','remo_invertido'],
 remo2:['remo_mancuerna_unilateral','remo_alto_maquina','remo_apoyado_mancuernas','remo_bajo_polea','remo_invertido','dominadas_neutro'],
 biceps:['curl_inclinado','curl_polea_alta','curl_barra','curl_mancuernas','chin_ups_supino'],
 biceps2:['curl_martillo','curl_predicador','curl_martillo_polea','curl_concentrado','chin_ups_supino'],
 triceps:['extension_triceps_polea','extension_triceps_overhead','press_frances_barra','skull_crushers_mancuernas','fondos_banco'],
 triceps2:['extension_triceps_overhead','press_cerrado_barra','patada_triceps','flexiones_diamante'],
 trapecio:['encogimientos_mancuernas','encogimientos_barra','hiperextensiones'],
 abdomen:['cable_crunch','elevacion_piernas_colgado','rueda_abdominal','plancha','crunch_abdominal']
};
const PRIORIDAD_SLOT={'Pecho':'aperturas','Espalda':'remo2','Hombros':'lateral','Bíceps':'biceps2','Tríceps':'triceps2','Cuádriceps':'ext_cuad','Femoral':'curl_femoral','Glúteos':'gluteo','Gemelos':'gemelos','Abdominales':'abdomen'};
const SUPERIOR=new Set(['Pecho','Espalda','Hombros','Bíceps','Tríceps']);

const PLANTILLA_DIA={
 FB_A:{n:'Cuerpo completo A',t:'FB',s:[['sentadilla','P'],['press_h','P'],['remo','S'],['bisagra','S'],['lateral','A'],['biceps','A'],['abdomen','A']]},
 FB_B:{n:'Cuerpo completo B',t:'FB',s:[['bisagra_p','P'],['press_v','P'],['jalon','S'],['unilateral','S'],['press_inc','A'],['triceps','A'],['gemelos','A']]},
 FB_C:{n:'Cuerpo completo C',t:'FB',s:[['prensa','P'],['press_inc','P'],['remo2','S'],['curl_femoral','S'],['posterior','A'],['biceps2','A'],['abdomen','A']]},
 TORSO_A:{n:'Torso A',t:'TORSO',s:[['press_h','P'],['remo','P'],['press_v','S'],['jalon','S'],['lateral','A'],['biceps','A'],['triceps','A']]},
 TORSO_B:{n:'Torso B',t:'TORSO',v:1,s:[['press_inc','P'],['jalon','P'],['remo2','S'],['press_h','S'],['posterior','A'],['biceps2','A'],['triceps2','A']]},
 PIERNA_A:{n:'Pierna A',t:'PIERNA',s:[['sentadilla','P'],['bisagra','S'],['unilateral','S'],['curl_femoral','A'],['ext_cuad','A'],['gemelos','A'],['abdomen','A']]},
 PIERNA_B:{n:'Pierna B',t:'PIERNA',v:1,s:[['bisagra_p','P'],['prensa','S'],['unilateral','S'],['curl_femoral','A'],['gluteo','A'],['gemelos','A'],['abdomen','A']]},
 EMPUJE_A:{n:'Empuje',t:'EMPUJE',s:[['press_h','P'],['press_v','S'],['press_inc','S'],['lateral','A'],['aperturas','A'],['triceps','A'],['triceps2','A']]},
 EMPUJE_B:{n:'Empuje B',t:'EMPUJE',v:1,s:[['press_v','P'],['press_inc','S'],['press_h','S'],['lateral','A'],['aperturas','A'],['triceps2','A'],['triceps','A']]},
 TIRON_A:{n:'Tirón',t:'TIRON',s:[['jalon','P'],['remo','S'],['remo2','S'],['posterior','A'],['biceps','A'],['biceps2','A'],['trapecio','A']]},
 TIRON_B:{n:'Tirón B',t:'TIRON',v:1,s:[['remo','P'],['jalon','S'],['remo2','S'],['posterior','A'],['biceps2','A'],['biceps','A'],['abdomen','A']]}
};
const SPLITS={
 1:[{id:'fb1',n:'Cuerpo completo',d:['FB_A'],p:'Un día que toca todo. Mejor que nada; con dos irías el doble de rápido.'}],
 2:[{id:'fb2',n:'Cuerpo completo ×2',d:['FB_A','FB_B'],p:'Cada músculo dos veces por semana con solo dos días. Ideal para empezar o volver.'}],
 3:[{id:'fb3',n:'Cuerpo completo ×3',d:['FB_A','FB_B','FB_C'],p:'Tres sesiones completas y distintas. Mucha práctica de los básicos.'},
    {id:'tpf',n:'Torso · Pierna · Completo',d:['TORSO_A','PIERNA_A','FB_C'],p:'Más volumen por sesión sin perder la frecuencia de dos.'},
    {id:'ppl3',n:'Empuje · Tirón · Pierna',d:['EMPUJE_A','TIRON_A','PIERNA_A'],p:'Cada músculo una vez por semana. Sesiones largas y enfocadas.'}],
 4:[{id:'ul4',n:'Torso · Pierna ×2',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B'],p:'El reparto más equilibrado para cuatro días: todo dos veces por semana.'},
    {id:'pplf',n:'Empuje · Tirón · Pierna · Completo',d:['EMPUJE_A','TIRON_A','PIERNA_A','FB_C'],p:'Tres días enfocados y uno completo para repasar.'}],
 5:[{id:'ulppl',n:'Torso · Pierna + Empuje · Tirón · Pierna',d:['TORSO_A','PIERNA_A','EMPUJE_B','TIRON_B','PIERNA_B'],p:'Combina frecuencia alta con días específicos. Pierna dos veces.'},
    {id:'ul5',n:'Torso · Pierna · Torso · Pierna · Torso',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B','TORSO_A'],p:'Prioriza el tren superior sin descuidar la pierna.'}],
 6:[{id:'ppl6',n:'Empuje · Tirón · Pierna ×2',d:['EMPUJE_A','TIRON_A','PIERNA_A','EMPUJE_B','TIRON_B','PIERNA_B'],p:'Seis días, cada músculo dos veces. Exige buena recuperación.'},
    {id:'ul6',n:'Torso · Pierna ×3',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B','TORSO_A','PIERNA_A'],p:'Frecuencia tres para todo con sesiones más cortas.'}]
};
function splitRecomendado(cfg){
  const l=SPLITS[cfg.dias]||SPLITS[3];
  if(cfg.dias===3&&(cfg.nivel==='princ'||cfg.objetivo==='volver'||cfg.objetivo==='fuerza'))return 'fb3';
  if(cfg.dias===3)return 'tpf';
  return l[0].id;
}

/* series, repeticiones, RIR y descanso según objetivo y papel del ejercicio */
const ESQ={
 hipertrofia:{P:[3,6,10,'1–3',150],S:[3,8,12,'1–2',120],A:[3,10,15,'0–2',75]},
 fuerza:{P:[4,3,5,'2–3',210],S:[3,5,8,'2',150],A:[2,8,12,'1–2',90]},
 salud:{P:[3,8,12,'2–3',120],S:[2,10,12,'2–3',90],A:[2,12,15,'2',60]},
 volver:{P:[2,8,12,'3',120],S:[2,10,12,'3',90],A:[2,12,15,'2–3',60]}
};
function esquema(cfg,rol,ej){
  const [s,a,b,rir,d]=(ESQ[cfg.objetivo]||ESQ.hipertrofia)[rol]||ESQ.hipertrofia.A;
  let series=s;
  if(cfg.nivel==='princ'&&rol!=='P')series=Math.max(2,s-1);
  if(cfg.nivel==='avanz'&&cfg.objetivo==='hipertrofia'&&rol==='A')series=s+1;
  if(ej&&ej.t==='ISOMETRICO')return{series,reps:[30,45],seg:true,rir:'2',desc:Math.min(d,90)};
  if(ej&&ej.t==='SOLO_REPS'){const r=ej.f==='dominada'?[5,10]:[8,15];return{series,reps:r,rir,desc:Math.min(d,120)}}
  return{series,reps:[a,b],rir,desc:d};
}
const minutosEj=x=>x.trab?x.series*(x.trab+(x.desc||60))/60+.5:x.series*(.75+(x.desc||90)/60)+1;
const minutosDia=dia=>Math.round(8+dia.ejs.reduce((a,x)=>a+(x.ss&&!x.trab?x.series*(.75+.25)+1:minutosEj(x)),0));

const EVITAR={
 hombro:['behind_the_neck_press','fondos_paralelas','fondos_pecho_inclinado','remo_menton_barra','remo_menton_polea','press_banca_agarre_ancho','press_militar_barra','push_press_barra','fondos_banco'],
 rodilla:['sissy_squat','pistol_squat','box_jumps','wall_balls','zancadas_caminando','sentadilla_pendular','sentadilla_overhead'],
 lumbar:['peso_muerto_barra','peso_muerto_deficit','buenos_dias_barra','remo_barra','remo_pendlay','sentadilla_barra','sentadilla_back','remo_yates','rack_pull','peso_muerto_snatch_grip'],
 codo:['press_frances_barra','skull_crushers_mancuernas','jm_press','curl_barra','curl_21s','press_cerrado_barra'],
 muneca:['wrist_curl','reverse_wrist_curl','curl_barra','curl_reverso','press_banca_barra']
};
const MOLESTIAS={hombro:'Hombro',rodilla:'Rodilla',lumbar:'Zona lumbar',codo:'Codo',muneca:'Muñeca'};
const PREF={mixto:{n:'Mixto',d:'Lo mejor de cada familia: básicos con barra y accesorios en polea o máquina.'},libre:{n:'Peso libre',d:'Barra y mancuernas siempre que se pueda.'},maquinas:{n:'Máquinas y poleas',d:'Más guiado y fácil de aprender o de entrenar con molestias.'}};
function puntoPref(e,pref){if(pref==='maquinas')return ['MAQUINA','POLEA','MULTIPOWER'].includes(e.eq)?0:1;if(pref==='libre')return ['BARRA','MANCUERNAS','KETTLEBELL','PESO_CORPORAL'].includes(e.eq)?0:1;return 0}
function elegir(slot,cfg,usados,v){
  const ok=MATERIALES[cfg.material]?.ok||(()=>true);
  const fuera=new Set((cfg.molestias||[]).flatMap(m=>EVITAR[m]||[]));
  const l=(SLOT[slot]||[]).map(id=>CATID[id]).filter(e=>e&&ok(e)&&!usados.has(e.id)&&!fuera.has(e.id)).map((e,i)=>[e,i]).sort((a,b)=>puntoPref(a[0],cfg.pref)-puntoPref(b[0],cfg.pref)||a[1]-b[1]).map(x=>x[0]);
  if(!l.length)return null;
  return l[Math.min(v||0,l.length-1)];
}
function crearDia(clave,cfg,diaSem){
  const p=PLANTILLA_DIA[clave],usados=new Set(),ejs=[];
  p.s.forEach(([slot,rol])=>{const e=elegir(slot,cfg,usados,p.v);if(!e)return;usados.add(e.id);ejs.push(Object.assign({u:uid(),id:e.id,rol,slot},esquema(cfg,rol,e)))});
  return{id:uid(),nombre:p.n,tipo:p.t,clave:clave,dia:diaSem??null,ejs};
}
function generarRutina(cfg){
  const sp=(SPLITS[cfg.dias]||[]).find(s=>s.id===cfg.split)||(SPLITS[cfg.dias]||SPLITS[3])[0];
  const dias=Array.isArray(cfg.diasSel)&&cfg.diasSel.length===cfg.dias?[...cfg.diasSel].sort((a,b)=>a-b):(DIAS_DEF[cfg.dias]||[]);
  const r={id:uid(),nombre:`${OBJETIVOS[cfg.objetivo].n} · ${sp.n}`,creada:Date.now(),cfg:{...cfg,split:sp.id},dias:sp.d.map((k,i)=>crearDia(k,cfg,dias[i]))};
  // nombres repetidos (p. ej. Torso A dos veces en la semana)
  const vistos={};r.dias.forEach(d=>{vistos[d.nombre]=(vistos[d.nombre]||0)+1;if(vistos[d.nombre]>1)d.nombre+=' '+['','','II','III'][vistos[d.nombre]]});
  // prioridades: un ejercicio más del grupo en hasta dos días compatibles
  (cfg.prioridad||[]).forEach(g=>{
    const slot=PRIORIDAD_SLOT[g];if(!slot)return;
    const sup=SUPERIOR.has(g);
    const aptos=r.dias.filter(d=>d.tipo==='FB'||(sup?['TORSO','EMPUJE','TIRON'].includes(d.tipo):d.tipo==='PIERNA'))
      .sort((a,b)=>{const pref=g==='Bíceps'||g==='Espalda'?'TIRON':['Pecho','Tríceps','Hombros'].includes(g)?'EMPUJE':'';return (b.tipo===pref)-(a.tipo===pref)});
    aptos.slice(0,2).forEach(d=>{const usados=new Set(d.ejs.map(x=>x.id));const e=elegir(slot,cfg,usados,1)||elegir(slot,cfg,usados,0);if(!e)return;
      const nuevo=Object.assign({u:uid(),id:e.id,rol:'A',slot,prio:true},esquema(cfg,'A',e));
      const iAbd=d.ejs.findIndex(x=>x.slot==='abdomen');iAbd>=0?d.ejs.splice(iAbd,0,nuevo):d.ejs.push(nuevo)});
  });
  // ajustar al tiempo disponible, y apuntar qué se recorta (dosier §04: una sesión inviable se explica)
  ajustarTiempo(r,cfg);
  return r;
}
/* Cómo se recorta una sesión que no cabe. «ejercicios» es lo de siempre (fuera accesorios y luego series);
   «series» deja todos los ejercicios con menos series; «descanso» acorta los descansos (sin bajar de 60 s en
   accesorios ni de 120 s en los principales) antes de tocar nada más. */
const REDUCIR={ejercicios:'Menos ejercicios',series:'Menos series',descanso:'Descansos más cortos'};
function ajustarTiempo(r,cfg){
  const modo=REDUCIR[cfg.reducir]?cfg.reducir:'ejercicios',lim=cfg.minutos||75;
  const quitarAcc=d=>{const iA=[...d.ejs].reverse().findIndex(x=>x.rol==='A'&&!x.prio);if(iA>=0&&d.ejs.length>4){return d.ejs.splice(d.ejs.length-1-iA,1)[0]}return null};
  const bajarSerie=d=>{const red=d.ejs.filter(x=>x.rol!=='P'&&x.series>2);if(red.length){red[red.length-1].series--;return true}return false};
  const bajarSeriesTodas=d=>{const red=d.ejs.filter(x=>x.series>(x.rol==='P'?3:2)).sort((a,b)=>b.series-a.series);if(red.length){red[0].series--;return true}return false};
  const acortar=d=>{const c=d.ejs.filter(x=>x.desc&&x.desc>(x.rol==='P'?120:60)).sort((a,b)=>b.desc-a.desc);if(c.length){c[0].desc=Math.max(c[0].rol==='P'?120:60,c[0].desc-30);return true}return false};
  const rec={modo,minutos:lim,dias:[]};
  r.dias.forEach(d=>{
    const antes=minutosDia(d),quitados=[],orig=new Map(d.ejs.map(x=>[x.u,x.series]));let desc=false,series=0,guard=60;
    const fuera=q=>{if(q){quitados.push(q.id);return true}return false};
    const menos=f=>{if(f(d)){series++;return true}return false};
    while(minutosDia(d)>lim&&guard--){
      if(modo==='series'){if(menos(bajarSeriesTodas)||fuera(quitarAcc(d)))continue;break}
      if(modo==='descanso'){if(acortar(d)){desc=true;continue}if(menos(bajarSerie)||fuera(quitarAcc(d)))continue;break}
      if(fuera(quitarAcc(d))||menos(bajarSerie))continue;break;
    }
    // devolver series mientras quepa (primero a los principales): recortar no debe dejar menos de lo necesario
    if(antes>lim){let otra=true;while(otra){otra=false;
      for(const x of [...d.ejs].sort((a,b)=>(a.rol==='P'?0:1)-(b.rol==='P'?0:1))){if(x.series<(orig.get(x.u)||0)){x.series++;if(minutosDia(d)<=lim){series--;otra=true;break}x.series--}}}}
    const despues=minutosDia(d);
    if(antes>lim)rec.dias.push({nombre:d.nombre,antes,despues,quitados,series,desc,cabe:despues<=lim});
  });
  r.recorte=rec.dias.length?rec:null;
}
/* «No cabe todo en 30 minutos»: qué se ha recortado, en una frase. */
function textoRecorte(rec){
  if(!rec)return'';
  const nombres=[...new Set(rec.dias.flatMap(d=>d.quitados))].map(id=>CATID[id]?.n).filter(Boolean);
  const partes=[];
  if(nombres.length>3)partes.push(`quitamos ${nombres.length} ejercicios (${nombres.slice(0,2).join(', ')}, entre otros)`);
  else if(nombres.length)partes.push(`quitamos ${nombres.join(', ').replace(/, ([^,]*)$/,' y $1')}`);
  if(rec.dias.some(d=>d.desc))partes.push('acortamos los descansos');
  const ser=rec.dias.reduce((a,d)=>a+d.series,0);if(ser)partes.push(`bajamos ${ser} ${ser===1?'serie':'series'}`);
  const noCabe=rec.dias.filter(d=>!d.cabe);
  const mins=noCabe.map(d=>d.despues),lo=Math.min(...mins),hi=Math.max(...mins);
  const aun=!noCabe.length?'':noCabe.length>1?` Aun así, ${noCabe.length} sesiones se quedan en unos ${lo===hi?lo:lo+'–'+hi} min: con menos tiempo habría que quitar trabajo importante.`:` Aun así, ${noCabe[0].nombre} se queda en unos ${hi} min.`;
  return`Para que quepa en ${rec.minutos} minutos, ${partes.join('; ').replace(/; ([^;]*)$/,' y $1')||'ajustamos el volumen'}.${aun}`;
}

/* ───────── análisis de una rutina ───────── */
const RANGOS={hipertrofia:{princ:[8,12],inter:[10,16],avanz:[12,20]},fuerza:{princ:[6,10],inter:[6,12],avanz:[8,14]},salud:{princ:[4,10],inter:[6,12],avanz:[6,12]},volver:{princ:[4,8],inter:[4,8],avanz:[4,10]}};
function rangoGrupo(cfg,g){const r=(RANGOS[cfg?.objetivo]||RANGOS.hipertrofia)[cfg?.nivel||'inter']||[10,16];return ['Gemelos','Abdominales'].includes(g)?[Math.round(r[0]*.6),Math.round(r[1]*.7)]:r}
function analizar(r){
  const vol=Object.fromEntries(GRUPOS.map(g=>[g,0]));let empuje=0,tiron=0,sup=0,inf=0,series=0;
  r.dias.forEach(d=>d.ejs.forEach(x=>{const e=CATID[x.id];if(!e)return;series+=x.series;
    Object.entries(credito(e)).forEach(([g,w])=>{if(g in vol)vol[g]+=x.series*w});
    if(EMPUJE_F.has(e.f))empuje+=x.series;if(TIRON_F.has(e.f))tiron+=x.series;
    const g=GRUPO_DE[e.m];if(SUPERIOR.has(g))sup+=x.series;else if(g&&g!=='Abdominales')inf+=x.series}));
  const mins=r.dias.map(minutosDia);
  return{vol,empuje,tiron,sup,inf,series,mins,media:mins.length?Math.round(mins.reduce((a,b)=>a+b,0)/mins.length):0};
}
function consejos(r,a){
  const out=[],cfg=r.cfg||{};
  const bajos=GRUPOS.filter(g=>a.vol[g]<rangoGrupo(cfg,g)[0]),altos=GRUPOS.filter(g=>a.vol[g]>rangoGrupo(cfg,g)[1]);
  if(!r.dias.length)return[['aviso-c','Añade al menos un día para empezar.']];
  if(r.recorte)out.push(['info-c',`Al crearla: ${textoRecorte(r.recorte).replace(/^P/,'p')} Si prefieres otro recorte, cámbialo en el asistente («No cabe todo… ¿Qué prefieres reducir?»).`]);
  if(bajos.length)out.push(['aviso-c',`Por debajo del rango orientativo: ${bajos.join(', ')}. Suma una serie aquí y allá o añade un ejercicio.`]);
  if(altos.length)out.push(['aviso-c',`Por encima del rango: ${altos.join(', ')}. Puede funcionar, pero vigila si recuperas entre sesiones.`]);
  if(a.empuje&&a.tiron&&(a.empuje/a.tiron>1.4||a.tiron/a.empuje>1.4))out.push(['aviso-c',`Empuje y tirón descompensados (${fmt(a.empuje,0)} frente a ${fmt(a.tiron,0)} series). Acércalos para cuidar los hombros.`]);
  const largos=r.dias.filter((d,i)=>a.mins[i]>(cfg.minutos||75)+10);
  if(largos.length)out.push(['aviso-c',`${largos.map(d=>d.nombre).join(', ')} pasa de tu tiempo (${cfg.minutos||75} min). Quita un accesorio o una serie.`]);
  // Fuera del gimnasio, avisar de lo que pide algo más que mancuernas y banco (barra fija, paralelas, un anclaje).
  if(cfg.material&&cfg.material!=='gym'){
    const PIDE={dominadas:'una barra fija',dominadas_neutro:'una barra fija',dominadas_lastradas:'una barra fija',chin_ups_supino:'una barra fija',muscle_ups:'una barra fija',elevacion_piernas_colgado:'una barra fija',fondos_paralelas:'unas paralelas',fondos_pecho_inclinado:'unas paralelas',nordic_curl:'algo firme donde anclar los talones'};
    const usa=[...new Set(r.dias.flatMap(d=>d.ejs.map(x=>x.id)).filter(id=>PIDE[id]))];
    if(usa.length){const que=[...new Set(usa.map(id=>PIDE[id]))];
      out.push(['info-c',`${usa.map(id=>CATID[id]?.n||id).join(', ').replace(/, ([^,]*)$/,' y $1')} ${usa.length===1?'pide':'piden'} ${que.join(' o ').replace(/ o ([^o]*) o /,', $1 o ')}. Si no tienes, ${usa.length===1?'sustitúyelo con el botón «Cambiar» de ese ejercicio':'sustitúyelos con el botón «Cambiar» de cada uno'}.`]);}
  }
  const sinBisagra=!r.dias.some(d=>d.ejs.some(x=>['peso_muerto','hip_thrust_familia'].includes(CATID[x.id]?.f)||x.id==='hiperextensiones'||x.id==='nordic_curl'));
  if(sinBisagra&&r.dias.some(d=>d.tipo!=='EMPUJE'))out.push(['info-c','No hay ningún ejercicio de bisagra de cadera (peso muerto, hip thrust). La cadena posterior lo agradecerá.']);
  const dsem=r.dias.map(d=>d.dia).filter(x=>x!=null).sort();
  for(let i=0;i<dsem.length-2;i++)if(dsem[i+2]-dsem[i]===2){out.push(['info-c','Tienes tres días seguidos. Si la tercera sesión llega cansada, mueve un día.']);break}
  if(!out.length)out.push(['','La rutina está equilibrada para tu objetivo. Ahora toca repetirla y apuntar.']);
  out.push(['info-c','Progresa así: cuando completes todas las series en lo alto del rango con el RIR previsto, sube el peso la próxima vez.']);
  return out;
}
