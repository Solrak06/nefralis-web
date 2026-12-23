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
  if(!ej||ej.f==='estiramiento')return{};   // estirar no cuenta como serie de fuerza
  const c={},g=GRUPO_DE[ej.m];
  if(ej.f==='peso_muerto'){ if(g==='Femoral'){c.Femoral=1;c.Glúteos=.5;c.Espalda=.25}else{c.Espalda=.5;c.Glúteos=.5;c.Femoral=.5} return c}
  if(ej.f==='olimpico'){c[g||'Espalda']=.5;c.Glúteos=.25;return c}
  if(g)c[g]=1;
  Object.entries(SECUNDARIOS[ej.f]||{}).forEach(([k,v])=>c[k]=(c[k]||0)+v);
  return c;
}
const EMPUJE_F=new Set(['press_horizontal','press_inclinado','press_declinado','flexiones','press_vertical','fondos_triceps','press_triceps']);
const TIRON_F=new Set(['dominada','jalon_dorsal','remo_horizontal','pajaro_posterior']);

/* lo que pide algo más que el suelo: una barra fija, unas paralelas o un banco de gimnasio */
const BARRA_FIJA=new Set('dominadas dominadas_neutro dominadas_lastradas dominadas_negativas dominadas_agarre_ancho dominadas_pausa dominadas_supinas_lastradas chin_ups_supino muscle_ups colgado_barra elevacion_piernas_colgado elevacion_rodillas_colgado toes_to_bar toes_to_bar_kipping fondos_paralelas fondos_paralelas_lastrados fondos_pecho_inclinado fondos_pecho_lastrados'.split(' '));
const BANCO_GYM=new Set('hiperextensiones hiperextensiones_una_pierna hiperextension_45_grados hiperextension_redondeada reverse_hyper crunch_declinado elevacion_piernas_banco box_jumps'.split(' '));
const MESA=new Set(['remo_invertido','remo_invertido_supino','remo_invertido_pies_elevados']);   // hace falta una barra baja
const enSuelo=e=>e.eq==='PESO_CORPORAL'&&!BANCO_GYM.has(e.id);
/* con mancuernas pero sin banco (lo normal en casa) estos no se pueden hacer */
const CON_BANCO=new Set('press_plano_mancuernas press_plano_mancuernas_una press_inclinado_mancuernas press_inclinado_mancuernas_neutro press_declinado_mancuernas press_banca_agarre_cerrado_mancuernas press_pecho_agarre_neutro_mancuernas press_hombro_inclinado_mancuernas aperturas_mancuernas aperturas_inclinadas aperturas_declinadas pull_over_mancuerna remo_apoyado_mancuernas remo_mancuernas_banco_inclinado remo_mancuerna_rodilla_banco curl_inclinado curl_predicador_mancuerna curl_martillo_banco_inclinado curl_spider_mancuernas elevaciones_laterales_inclinado elevaciones_y encogimientos_mancuernas_inclinado pajaros_banco_inclinado'.split(' '));
const MATERIALES={
  gym:{n:'Gimnasio completo',d:'Barras, mancuernas, poleas y máquinas.',ok:e=>!['BANDA','SUSPENSION','FITBALL'].includes(e.eq)},
  barra:{n:'Barra y mancuernas en casa',d:'Barra, discos, mancuernas, banco y soporte.',ok:e=>['BARRA','MANCUERNAS','KETTLEBELL'].includes(e.eq)||enSuelo(e)},
  manc:{n:'Mancuernas y banco',d:'Unas mancuernas, un banco y el suelo.',ok:e=>e.eq==='MANCUERNAS'||enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id)},
  msb:{n:'Mancuernas, sin banco',d:'Unas mancuernas, el suelo y una silla.',ok:e=>e.eq==='MANCUERNAS'&&!CON_BANCO.has(e.id)||enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id)},
  kb:{n:'Una kettlebell',d:'Una pesa rusa y el suelo.',ok:e=>e.eq==='KETTLEBELL'||enSuelo(e)&&!BARRA_FIJA.has(e.id)},
  banda:{n:'Gomas elásticas',d:'Un juego de gomas y dónde engancharlas.',ok:e=>e.eq==='BANDA'||enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id)},
  trx:{n:'TRX o anillas',d:'Unas correas colgadas de una puerta o una barra.',ok:e=>e.eq==='SUSPENSION'||enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id)},
  bw:{n:'Barra de dominadas',d:'Tu peso, una barra fija y poco más.',ok:enSuelo},
  nada:{n:'Sin material',d:'El suelo, una silla y una puerta.',ok:e=>enSuelo(e)&&!BARRA_FIJA.has(e.id)&&!MESA.has(e.id)}
};
const OBJETIVOS={
  hipertrofia:{n:'Ganar músculo',d:'Series de 6 a 15 repeticiones, casi hasta no poder más.'},
  fuerza:{n:'Ganar fuerza',d:'Mucho peso, pocas repeticiones y más descanso.'},
  grasa:{n:'Perder grasa',d:'Pesas para conservar el músculo y unos minutos de cardio al final.'},
  salud:{n:'Salud y forma',d:'Entrenar bien, sin agotarte. Sostenible.'},
  volver:{n:'Volver tras un parón',d:'Retomar con margen y sin castigo.'}
};
const MINUTOS=[20,30,45,60,75,90];
const NIVELES={princ:{n:'Empezando',d:'Menos de 6 meses entrenando con constancia.'},inter:{n:'Intermedio',d:'Entre 6 meses y 2 años.'},avanz:{n:'Avanzado',d:'Más de 2 años con progresión.'}};
const DIAS_SEM=['L','M','X','J','V','S','D'],DIAS_LARGO=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const DIAS_DEF={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};

/* opciones de cada hueco, de más a menos preferida; el material, el nivel y las molestias van descartando */
const SLOT=Object.fromEntries(Object.entries({
 sentadilla:'sentadilla_barra sentadilla_hack prensa_piernas sentadilla_goblet sentadilla_mancuernas sentadilla_goblet_pausa sentadilla_peso_corporal w_sentarse_silla sentadilla_pistol_asistida sentadilla_cossack pistol_squat',
 prensa:'prensa_piernas sentadilla_hack sentadilla_pendular sentadilla_frontal_mancuernas zancadas_caminando sentadilla_goblet_pausa zancadas_goblet_kettlebell sentadilla_cossack zancadas_peso_corporal sissy_squat',
 bisagra:'peso_muerto_rumano peso_muerto_rumano_mancuernas buenos_dias_barra peso_muerto_rumano_kettlebell hiperextensiones puente_gluteo_una_pierna puente_gluteo nordic_curl_asistido nordic_curl',
 bisagra_p:'peso_muerto_barra peso_muerto_trap_bar peso_muerto_rumano peso_muerto_mancuernas peso_muerto_kettlebell peso_muerto_rumano_mancuernas hiperextensiones puente_gluteo_una_pierna puente_gluteo',
 unilateral:'sentadilla_bulgara zancadas_mancuernas step_ups zancadas_caminando sentadilla_bulgara_kettlebell zancadas_goblet_kettlebell zancadas_peso_corporal sentadilla_cossack pistol_squat',
 ext_cuad:'extensiones_cuadriceps sentadilla_frontal_mancuernas sentadilla_cossack sissy_squat',
 curl_femoral:'curl_femoral_sentado curl_femoral_maquina peso_muerto_rumano_mancuernas peso_muerto_rumano_kettlebell nordic_curl_asistido puente_gluteo_una_pierna nordic_curl',
 gluteo:'hip_thrust hip_thrust_maquina patada_gluteo_polea hip_thrust_mancuerna kettlebell_swing sentadilla_bulgara puente_gluteo_una_pierna puente_gluteo',
 gluteo2:'patada_gluteo_polea hip_thrust_unilateral_maquina patada_gluteo_maquina hip_thrust_unilateral_mancuerna swing_kettlebell_una_mano puente_gluteo_una_pierna puente_gluteo',
 abduccion:'abducciones_maquina abduccion_polea abduccion_maquina_inclinado sentadilla_sumo_mancuerna sentadilla_cossack',
 gemelos:'gemelos_de_pie gemelos_sentado gemelos_mancuernas gemelos_bw gemelos_burro',
 press_h:'press_banca_barra press_plano_mancuernas press_pecho_maquina floor_press_mancuernas flexiones flexiones_pies_elevados flexiones_arquero flexiones_inclinadas',
 press_inc:'press_inclinado_mancuernas press_inclinado_barra press_inclinado_maquina flexiones_pies_elevados flexiones_declinadas flexiones_inclinadas',
 pecho2:'fondos_pecho_inclinado press_pecho_maquina cable_fly_polea press_plano_mancuernas flexiones flexiones_inclinadas',
 aperturas:'cable_fly_polea pec_deck aperturas_mancuernas flexiones_arquero flexiones_inclinadas flexiones_palmada',
 press_v:'press_militar_barra press_hombro_mancuernas press_hombro_maquina press_arnold press_kettlebell_una_mano pike_push_ups plancha_toque_hombro',
 lateral:'elevaciones_laterales elevaciones_polea_lateral elevaciones_laterales_maquina pike_push_ups plancha_toque_hombro',
 posterior:'face_pulls pajaros_maquina pajaros_deltoides ytw_suelo remo_invertido',
 jalon:'jalon_pecho_polea dominadas jalon_maquina dominadas_negativas chin_ups_supino pull_over_mancuerna w_pullover_puente remo_toalla_puerta superman',
 remo:'remo_bajo_polea remo_barra remo_apoyado_mancuernas remo_mancuernas_bilateral remo_mancuerna_unilateral remo_kettlebell_unilateral remo_invertido remo_toalla_puerta',
 remo2:'remo_mancuerna_unilateral remo_alto_maquina remo_apoyado_mancuernas remo_bajo_polea remo_kettlebell_unilateral remo_invertido dominadas_neutro remo_toalla_puerta superman',
 biceps:'curl_inclinado curl_polea_alta curl_barra curl_mancuernas curl_zottman chin_ups_supino remo_invertido_supino',
 biceps2:'curl_martillo curl_predicador curl_martillo_polea curl_concentrado chin_ups_supino remo_invertido_supino',
 triceps:'extension_triceps_polea extension_triceps_overhead press_frances_barra skull_crushers_mancuernas fondos_banco flexiones_cerradas',
 triceps2:'extension_triceps_overhead press_cerrado_barra patada_triceps flexiones_diamante flexiones_cerradas fondos_banco',
 antebrazo:'wrist_curl wrist_curl_mancuernas reverse_wrist_curl_mancuernas paseo_granjero',
 trapecio:'encogimientos_mancuernas encogimientos_barra encogimientos_kettlebell superman hiperextensiones',
 abdomen:'cable_crunch elevacion_piernas_colgado rueda_abdominal plancha crunch_abdominal crunch_inverso dead_bug',
 core2:'plancha_lateral dead_bug giro_ruso hollow_hold crunch_bicicleta bird_dog',
 cardio:'cinta_correr bicicleta_estatica remo_ergometro eliptica bici_aire saltos_tijera mountain_climbers burpees'
}).map(([k,v])=>[k,v.split(' ')]));
/* lo que no se manda a quien empieza (o a quien aún no es avanzado) habiendo otra opción */
const DIFICIL={princ:new Set('flexiones pistol_squat sentadilla_pistol_asistida sissy_squat nordic_curl nordic_curl_asistido dominadas dominadas_neutro chin_ups_supino pike_push_ups flexiones_declinadas flexiones_arquero flexiones_palmada flexiones_pies_elevados fondos_pecho_inclinado elevacion_piernas_colgado rueda_abdominal buenos_dias_barra hollow_hold burpees peso_muerto_trap_bar'.split(' ')),inter:new Set('pistol_squat sissy_squat nordic_curl flexiones_palmada'.split(' '))};
const PRIORIDAD_SLOT={'Pecho':'aperturas','Espalda':'remo2','Hombros':'lateral','Bíceps':'biceps2','Tríceps':'triceps2','Cuádriceps':'ext_cuad','Femoral':'curl_femoral','Glúteos':'gluteo','Gemelos':'gemelos','Abdominales':'abdomen'};
const SUPERIOR=new Set(['Pecho','Espalda','Hombros','Bíceps','Tríceps']);

const PLANTILLA_DIA={
 FB_A:{n:'Cuerpo completo A',t:'FB',s:[['sentadilla','P'],['press_h','P'],['remo','S'],['bisagra','S'],['lateral','A'],['biceps','A'],['abdomen','A']]},
 FB_B:{n:'Cuerpo completo B',t:'FB',s:[['bisagra_p','P'],['press_v','P'],['jalon','S'],['unilateral','S'],['press_inc','A'],['triceps','A'],['gemelos','A']]},
 FB_C:{n:'Cuerpo completo C',t:'FB',s:[['prensa','P'],['press_inc','P'],['remo2','S'],['curl_femoral','S'],['posterior','A'],['biceps2','A'],['abdomen','A']]},
 FB_D:{n:'Cuerpo completo D',t:'FB',s:[['bisagra','P'],['press_inc','P'],['jalon','S'],['unilateral','S'],['lateral','A'],['triceps2','A'],['core2','A']]},
 TORSO_A:{n:'Torso A',t:'TORSO',s:[['press_h','P'],['remo','P'],['press_v','S'],['jalon','S'],['lateral','A'],['biceps','A'],['triceps','A']]},
 TORSO_B:{n:'Torso B',t:'TORSO',v:1,s:[['press_inc','P'],['jalon','P'],['remo2','S'],['press_h','S'],['triceps2','A'],['biceps2','A'],['posterior','A']]},
 PIERNA_A:{n:'Pierna A',t:'PIERNA',s:[['sentadilla','P'],['bisagra','S'],['unilateral','S'],['curl_femoral','A'],['ext_cuad','A'],['gemelos','A'],['abdomen','A']]},
 PIERNA_B:{n:'Pierna B',t:'PIERNA',v:1,s:[['bisagra_p','P'],['prensa','S'],['unilateral','S'],['curl_femoral','A'],['gluteo','A'],['gemelos','A'],['abdomen','A']]},
 EMPUJE_A:{n:'Empuje',t:'EMPUJE',s:[['press_h','P'],['press_v','S'],['press_inc','S'],['lateral','A'],['aperturas','A'],['triceps','A'],['triceps2','A']]},
 EMPUJE_B:{n:'Empuje B',t:'EMPUJE',v:1,s:[['press_v','P'],['press_inc','S'],['press_h','S'],['lateral','A'],['aperturas','A'],['triceps2','A'],['triceps','A']]},
 TIRON_A:{n:'Tirón',t:'TIRON',s:[['jalon','P'],['remo','S'],['remo2','S'],['posterior','A'],['biceps','A'],['biceps2','A'],['trapecio','A']]},
 TIRON_B:{n:'Tirón B',t:'TIRON',v:1,s:[['remo','P'],['jalon','S'],['remo2','S'],['posterior','A'],['biceps2','A'],['biceps','A'],['abdomen','A']]},
 PECHO:{n:'Pecho',t:'EMPUJE',s:[['press_h','P'],['press_inc','P'],['pecho2','S'],['aperturas','A'],['aperturas','A'],['abdomen','A']]},
 ESPALDA:{n:'Espalda',t:'TIRON',s:[['jalon','P'],['remo','P'],['remo2','S'],['jalon','S'],['posterior','A'],['trapecio','A']]},
 HOMBRO:{n:'Hombro',t:'EMPUJE',s:[['press_v','P'],['lateral','S'],['posterior','S'],['press_v','S'],['lateral','A'],['core2','A']]},
 BRAZO:{n:'Bíceps y tríceps',t:'TORSO',s:[['triceps2','S'],['biceps','S'],['triceps','A'],['biceps2','A'],['triceps','A'],['biceps','A']]},
 BICEPS:{n:'Bíceps',t:'TORSO',s:[['biceps','S'],['biceps2','S'],['biceps','A'],['biceps2','A'],['antebrazo','A']]},
 TRICEPS:{n:'Tríceps',t:'TORSO',s:[['triceps','S'],['triceps2','S'],['triceps','A'],['triceps2','A']]},
 GEMELOS:{n:'Gemelos',t:'PIERNA',s:[['gemelos','S'],['gemelos','A'],['gemelos','A']]},
 ABDOMEN:{n:'Abdomen',t:'TORSO',s:[['abdomen','A'],['core2','A'],['abdomen','A'],['core2','A'],['abdomen','A']]},
 PECHO_BI:{n:'Pecho y bíceps',t:'TORSO',s:[['press_h','P'],['press_inc','S'],['aperturas','A'],['biceps','A'],['biceps2','A'],['abdomen','A']]},
 ESP_TRI:{n:'Espalda y tríceps',t:'TORSO',s:[['jalon','P'],['remo','S'],['remo2','S'],['triceps','A'],['triceps2','A'],['posterior','A']]},
 ESP_HOM:{n:'Espalda y hombro',t:'TORSO',s:[['jalon','P'],['press_v','P'],['remo','S'],['lateral','A'],['posterior','A'],['trapecio','A']]},
 BRAZO_ABD:{n:'Brazo y abdomen',t:'TORSO',s:[['triceps2','S'],['biceps','S'],['triceps','A'],['biceps2','A'],['abdomen','A'],['core2','A']]},
 PECHO_TRI:{n:'Pecho y tríceps',t:'EMPUJE',s:[['press_h','P'],['press_inc','P'],['aperturas','S'],['triceps','A'],['triceps2','A'],['abdomen','A']]},
 ESPALDA_BI:{n:'Espalda y bíceps',t:'TIRON',s:[['jalon','P'],['remo','P'],['remo2','S'],['posterior','A'],['biceps','A'],['biceps2','A']]},
 HOMBRO_ABD:{n:'Hombro y abdomen',t:'EMPUJE',s:[['press_v','P'],['lateral','S'],['posterior','S'],['lateral','A'],['trapecio','A'],['abdomen','A'],['core2','A']]},
 PECHO_ESP:{n:'Pecho y espalda',t:'TORSO',s:[['press_h','P'],['jalon','P'],['press_inc','S'],['remo','S'],['aperturas','A'],['remo2','A'],['abdomen','A']]},
 HOMBRO_BRA:{n:'Hombro y brazo',t:'TORSO',s:[['press_v','P'],['lateral','S'],['biceps','S'],['triceps','S'],['posterior','A'],['biceps2','A'],['triceps2','A']]},
 GLUTEO_A:{n:'Glúteo y pierna A',t:'PIERNA',s:[['gluteo','P'],['sentadilla','P'],['unilateral','S'],['curl_femoral','A'],['abduccion','A'],['gluteo2','A'],['abdomen','A']]},
 GLUTEO_B:{n:'Glúteo y pierna B',t:'PIERNA',v:1,s:[['bisagra','P'],['gluteo','S'],['prensa','S'],['gluteo2','A'],['abduccion','A'],['gemelos','A'],['core2','A']]},
 GLUTEO_1:{n:'Glúteo y pierna',t:'PIERNA',s:[['gluteo','P'],['sentadilla','P'],['unilateral','S'],['gluteo2','A'],['abduccion','A'],['curl_femoral','A']]},
 GLUTEO_2:{n:'Glúteo y pierna B',t:'PIERNA',v:1,s:[['bisagra','P'],['gluteo','S'],['prensa','S'],['gluteo2','A'],['abduccion','A'],['curl_femoral','A']]}
};
const SPLITS={
 1:[{id:'fb1',n:'Cuerpo completo',d:['FB_A'],p:'Un día que toca todo. Mejor que nada; con dos irías el doble de rápido.'}],
 2:[{id:'fb2',n:'Cuerpo completo ×2',d:['FB_A','FB_B'],p:'Cada músculo dos veces por semana con solo dos días. Ideal para empezar o volver.'},
    {id:'tp2',n:'Torso · Pierna',d:['TORSO_A','PIERNA_A'],p:'Un día para la parte de arriba y otro para la de abajo. Más series por músculo en cada sesión.'}],
 3:[{id:'fb3',n:'Cuerpo completo ×3',d:['FB_A','FB_B','FB_C'],p:'Tres sesiones completas y distintas. Mucha práctica de los básicos.'},
    {id:'tpf',n:'Torso · Pierna · Completo',d:['TORSO_A','PIERNA_A','FB_C'],p:'Más volumen por sesión sin perder la frecuencia de dos.'},
    {id:'ppl3',n:'Empuje · Tirón · Pierna',d:['EMPUJE_A','TIRON_A','PIERNA_A'],p:'Cada músculo una vez por semana. Sesiones largas y enfocadas.'},
    {id:'glu3',n:'Glúteo y pierna ×2 · Torso',d:['GLUTEO_A','TORSO_A','GLUTEO_B'],p:'Dos días de glúteo y pierna y uno de torso para no dejar nada atrás.'}],
 4:[{id:'ul4',n:'Torso · Pierna ×2',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B'],p:'El reparto más equilibrado para cuatro días: todo dos veces por semana.'},
    {id:'pplf',n:'Empuje · Tirón · Pierna · Completo',d:['EMPUJE_A','TIRON_A','PIERNA_A','FB_C'],p:'Tres días enfocados y uno completo para repasar.'},
    {id:'cl4',n:'Pecho y tríceps · Espalda y bíceps · Pierna · Hombro',d:['PECHO_TRI','ESPALDA_BI','PIERNA_A','HOMBRO_ABD'],p:'El reparto por parejas de siempre: cada día, un músculo grande y uno pequeño.'},
    {id:'fb4',n:'Cuerpo completo ×4',d:['FB_A','FB_B','FB_C','FB_D'],p:'Cuatro sesiones completas y distintas, con pocas series de cada músculo al día.'},
    {id:'glu4',n:'Glúteo y pierna ×2 · Torso ×2',d:['GLUTEO_A','TORSO_A','GLUTEO_B','TORSO_B'],p:'La mitad de la semana para glúteo y pierna y la otra mitad para el torso.'}],
 5:[{id:'ulppl',n:'Torso · Pierna + Empuje · Tirón · Pierna',d:['TORSO_A','PIERNA_A','EMPUJE_B','TIRON_B','PIERNA_B'],p:'Combina frecuencia alta con días específicos. Pierna dos veces.'},
    {id:'ul5',n:'Torso · Pierna · Torso · Pierna · Torso',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B','TORSO_A'],p:'Prioriza el tren superior sin descuidar la pierna.'},
    {id:'mus5',n:'Un músculo al día',d:['PECHO','ESPALDA','PIERNA_A','HOMBRO','BRAZO'],p:'El clásico de gimnasio: pecho, espalda, pierna, hombro y brazo. Cada músculo se entrena una vez por semana.'}],
 6:[{id:'ppl6',n:'Empuje · Tirón · Pierna ×2',d:['EMPUJE_A','TIRON_A','PIERNA_A','EMPUJE_B','TIRON_B','PIERNA_B'],p:'Seis días, cada músculo dos veces. Exige buena recuperación.'},
    {id:'ul6',n:'Torso · Pierna ×3',d:['TORSO_A','PIERNA_A','TORSO_B','PIERNA_B','TORSO_A','PIERNA_A'],p:'Frecuencia tres para todo con sesiones más cortas.'},
    {id:'arn6',n:'Pecho y espalda · Hombro y brazo · Pierna ×2',d:['PECHO_ESP','HOMBRO_BRA','PIERNA_A','PECHO_ESP','HOMBRO_BRA','PIERNA_B'],p:'Músculos opuestos el mismo día, dos vueltas por semana. Para quien recupera bien.'}]
};
/* una sesión para una zona: «rutina de brazos», «día de pierna». Un día (o dos, el segundo con otra versión) */
const FOCOS={pecho:{n:'Pecho',g:['Pecho'],d:['PECHO','PECHO']},espalda:{n:'Espalda',g:['Espalda'],d:['ESPALDA','ESPALDA']},hombros:{n:'Hombros',g:['Hombros'],d:['HOMBRO','HOMBRO']},
 brazos:{n:'Brazos',g:['Bíceps','Tríceps'],d:['BRAZO','BRAZO']},biceps:{n:'Bíceps',g:['Bíceps'],d:['BICEPS','BICEPS']},triceps:{n:'Tríceps',g:['Tríceps'],d:['TRICEPS','TRICEPS']},
 abdomen:{n:'Abdomen',g:['Abdominales'],d:['ABDOMEN','ABDOMEN']},gemelos:{n:'Gemelos',g:['Gemelos'],d:['GEMELOS','GEMELOS']},pierna:{n:'Pierna',g:['Cuádriceps','Glúteos'],d:['PIERNA_A','PIERNA_B']},gluteo:{n:'Glúteo y pierna',g:['Glúteos','Cuádriceps'],d:['GLUTEO_1','GLUTEO_2']},
 torso:{n:'Torso',g:['Pecho','Espalda','Hombros'],d:['TORSO_A','TORSO_B']},pecho_tri:{n:'Pecho y tríceps',g:['Pecho','Tríceps'],d:['PECHO_TRI','PECHO_TRI']},espalda_bi:{n:'Espalda y bíceps',g:['Espalda','Bíceps'],d:['ESPALDA_BI','ESPALDA_BI']},
 pecho_bi:{n:'Pecho y bíceps',g:['Pecho','Bíceps'],d:['PECHO_BI','PECHO_BI']},espalda_tri:{n:'Espalda y tríceps',g:['Espalda','Tríceps'],d:['ESP_TRI','ESP_TRI']},pecho_esp:{n:'Pecho y espalda',g:['Pecho','Espalda'],d:['PECHO_ESP','PECHO_ESP']},
 pecho_hom:{n:'Pecho y hombro',g:['Pecho','Hombros'],d:['EMPUJE_A','EMPUJE_B']},espalda_hom:{n:'Espalda y hombro',g:['Espalda','Hombros'],d:['ESP_HOM','ESP_HOM']},hombro_brazo:{n:'Hombro y brazo',g:['Hombros','Bíceps','Tríceps'],d:['HOMBRO_BRA','HOMBRO_BRA']},
 hombro_abd:{n:'Hombro y abdomen',g:['Hombros','Abdominales'],d:['HOMBRO_ABD','HOMBRO_ABD']},brazo_abd:{n:'Brazo y abdomen',g:['Bíceps','Tríceps','Abdominales'],d:['BRAZO_ABD','BRAZO_ABD']}};
/* la zona que mejor encaja con los músculos nombrados (el orden solo distingue «glúteo y pierna» de «pierna») */
function focoDe(gs){
  if(gs[0]==='Glúteos'||gs.includes('Glúteos')&&gs.length>2)return'gluteo';
  return Object.entries(FOCOS).map(([k,f])=>{const a=f.g.filter(x=>gs.includes(x)).length;return[k,a*2-(f.g.length-a)-(gs.length-a)]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])[0]?.[0]||''}
function splitRecomendado(cfg){
  const l=SPLITS[cfg.dias]||SPLITS[3];
  if((cfg.prioridad||[]).includes('Glúteos')&&(cfg.dias===3||cfg.dias===4))return 'glu'+cfg.dias;
  if(cfg.dias===3&&(cfg.nivel==='princ'||cfg.objetivo==='volver'||cfg.objetivo==='fuerza'))return 'fb3';
  if(cfg.dias===3)return 'tpf';
  return l[0].id;
}

/* series, repeticiones, RIR y descanso según objetivo y papel del ejercicio */
const ESQ={
 hipertrofia:{P:[3,6,10,'1–3',150],S:[3,8,12,'1–2',120],A:[3,10,15,'0–2',75]},
 fuerza:{P:[4,3,5,'2–3',210],S:[3,5,8,'2',150],A:[2,8,12,'1–2',90]},
 grasa:{P:[3,6,10,'2',120],S:[3,8,12,'2',90],A:[2,12,15,'1–2',60]},
 salud:{P:[3,8,12,'2–3',120],S:[2,10,12,'2–3',90],A:[2,12,15,'2',60]},
 volver:{P:[2,8,12,'3',120],S:[2,10,12,'3',90],A:[2,12,15,'2–3',60]}
};
/* con el propio peso hay movimientos que piden más repeticiones (o menos) */
const REPS_DE={sentadilla_peso_corporal:[15,25],puente_gluteo:[15,25],puente_gluteo_una_pierna:[10,15],gemelos_bw:[15,25],zancadas_peso_corporal:[10,15],dominadas_negativas:[3,6],superman:[12,15],ytw_suelo:[8,12],mountain_climbers:[20,30],saltos_tijera:[30,40],flexiones_arquero:[5,10],pistol_squat:[4,8],nordic_curl:[3,6]};
function esquema(cfg,rol,ej){
  const [s,a,b,rir,d]=(ESQ[cfg.objetivo]||ESQ.hipertrofia)[rol]||ESQ.hipertrofia.A;
  let series=s;
  if(cfg.nivel==='princ'&&rol!=='P')series=Math.max(2,s-1);
  if(cfg.nivel==='avanz'&&cfg.objetivo==='hipertrofia'&&rol==='A')series=s+1;
  if(ej&&ej.m==='Cardio')return{series:cfg.nivel==='princ'?5:8,reps:[45,60],seg:true,rir:'2',desc:cfg.nivel==='princ'?75:60};
  if(ej&&ej.t==='ISOMETRICO')return{series,reps:[30,45],seg:true,rir:'2',desc:Math.min(d,90)};
  if(ej&&ej.t==='SOLO_REPS'){const r=REPS_DE[ej.id]||(ej.eq==='BANDA'?[12,20]:ej.f==='dominada'?[5,10]:[8,15]);return{series,reps:r,rir,desc:Math.min(d,120)}}
  return{series,reps:[a,b],rir,desc:d};
}
const minutosEj=x=>x.trab?x.series*(x.trab+(x.desc||60))/60+.5:x.series*(.75+(x.desc||90)/60)+1;
/* en los días por tiempos cuenta el reloj, sin nada más; en los de pesas, ocho minutos para calentar (seis si son tres ejercicios) */
const minutosDia=dia=>dia.tiempos?Math.max(1,Math.round(dia.ejs.reduce((a,x)=>a+x.series*((x.trab||60)+(x.desc||0)),0)/60)):Math.round((dia.ejs.length<4?6:8)+dia.ejs.reduce((a,x)=>a+(x.ss&&!x.trab?x.series*(.75+.25)+1:minutosEj(x)),0));

const EVITAR={
 hombro:['behind_the_neck_press','fondos_paralelas','fondos_pecho_inclinado','remo_menton_barra','remo_menton_polea','press_banca_agarre_ancho','press_militar_barra','push_press_barra','fondos_banco'],
 rodilla:['sissy_squat','pistol_squat','box_jumps','wall_balls','zancadas_caminando','sentadilla_pendular','sentadilla_overhead','sentadilla_bulgara','sentadilla_bulgara_kettlebell','zancadas_mancuernas','zancadas_goblet_kettlebell','zancadas_peso_corporal','step_ups','sentadilla_cossack','sentadilla_pistol_asistida','extensiones_cuadriceps','sentadilla_hack'],
 lumbar:['peso_muerto_barra','peso_muerto_rumano','peso_muerto_rumano_mancuernas','peso_muerto_rumano_kettlebell','peso_muerto_mancuernas','peso_muerto_kettlebell','peso_muerto_trap_bar','hiperextensiones','kettlebell_swing','swing_kettlebell_una_mano','giro_ruso','superman','burpees','peso_muerto_deficit','buenos_dias_barra','remo_barra','remo_pendlay','sentadilla_barra','sentadilla_back','remo_yates','rack_pull','peso_muerto_snatch_grip'],
 codo:['press_frances_barra','skull_crushers_mancuernas','jm_press','curl_barra','curl_21s','press_cerrado_barra'],
 muneca:['wrist_curl','reverse_wrist_curl','curl_barra','curl_reverso','press_banca_barra']
};
/* con esa molestia, estos van los primeros de su hueco: menos recorrido o más guiados */
const CUIDA={rodilla:new Set(['w_sentarse_silla','prensa_piernas','puente_gluteo','hip_thrust','hip_thrust_mancuerna']),lumbar:new Set(['prensa_piernas','sentadilla_goblet','remo_apoyado_mancuernas','remo_alto_maquina','puente_gluteo','hip_thrust_maquina','dead_bug','plancha']),hombro:new Set(['press_pecho_maquina','floor_press_mancuernas','press_hombro_maquina'])};
const MOLESTIAS={hombro:'Hombro',rodilla:'Rodilla',lumbar:'Zona lumbar',codo:'Codo',muneca:'Muñeca'};
/* lo que se deja fuera, dicho con sus nombres (sale de EVITAR) */
const SIN_ESO={hombro:'Sin press militar con barra, fondos ni remo al mentón.',rodilla:'Sin zancadas, saltos ni sentadillas a una pierna.',lumbar:'Sin peso muerto, remo con barra ni sentadilla con barra.',codo:'Sin press francés, press cerrado ni curl con barra.',muneca:'Sin press banca con barra ni curl con barra.'};
const PREF={mixto:{n:'Mixto',d:'Lo mejor de cada familia: básicos con barra y accesorios en polea o máquina.'},libre:{n:'Peso libre',d:'Barra y mancuernas siempre que se pueda.'},maquinas:{n:'Máquinas y poleas',d:'Más guiado y fácil de aprender o de entrenar con molestias.'}};
function puntoPref(e,pref){if(pref==='maquinas')return ['MAQUINA','POLEA','MULTIPOWER'].includes(e.eq)?0:1;if(pref==='libre')return ['BARRA','MANCUERNAS','KETTLEBELL','PESO_CORPORAL'].includes(e.eq)?0:1;return 0}
function elegir(slot,cfg,usados,v,rol){
  const ok=MATERIALES[cfg.material]?.ok||(()=>true),dif=DIFICIL[cfg.nivel]||new Set();
  const fuera=new Set((cfg.molestias||[]).flatMap(m=>EVITAR[m]||[]));
  let l=(SLOT[slot]||[]).map(id=>CATID[id]).filter(e=>e&&ok(e)&&!usados.has(e.id)&&!fuera.has(e.id));
  const guiado=cfg.nivel==='princ'&&cfg.pref==='maquinas',cuida=e=>(cfg.molestias||[]).some(m=>CUIDA[m]?.has(e.id))?0:1;
  const f=l.filter(e=>!dif.has(e.id)&&!(guiado&&(e.eq==='BARRA'||/^(sentadilla_(bulgara|hack)|zancadas)/.test(e.id))));if(f.length)l=f;
  l=l.map((e,i)=>[e,i]).sort((a,b)=>cuida(a[0])-cuida(b[0])||puntoPref(a[0],cfg.pref)-puntoPref(b[0],cfg.pref)||(cfg.objetivo==='fuerza'&&rol==='P'?(b[0].eq==='BARRA')-(a[0].eq==='BARRA'):0)||a[1]-b[1]).map(x=>x[0]);
  if(!l.length)return null;
  /* «Otra versión»: cada vuelta corre la elección un puesto dentro de las primeras opciones */
  /* en casa, el segundo día no cambia una pesa por un ejercicio sin peso */
  if(v&&!cfg.version&&cfg.material!=='gym'&&l[0].eq!=='PESO_CORPORAL'&&l[Math.min(v,l.length-1)].eq==='PESO_CORPORAL')v=0;
  const n=Math.min(l.length,4);return cfg.version?l[((v||0)+cfg.version)%n]:l[Math.min(v||0,l.length-1)];
}
function crearDia(clave,cfg,diaSem,vez){
  const p=PLANTILLA_DIA[clave],usados=new Set(),ejs=[];
  p.s.forEach(([slot,rol])=>{const e=elegir(slot,cfg,usados,p.v||(vez?1:0),rol);if(!e)return;usados.add(e.id);ejs.push(Object.assign({u:uid(),id:e.id,rol,slot},esquema(cfg,rol,e)))});
  /* sin material hay días que se quedan cortos (brazo): se completan con empuje, tirón y abdomen */
  ['press_h','jalon','abdomen','core2'].forEach(slot=>{if(ejs.length>3||clave==='GEMELOS')return;const e=elegir(slot,cfg,usados,0);if(e){usados.add(e.id);ejs.push(Object.assign({u:uid(),id:e.id,rol:'A',slot},esquema(cfg,'A',e)))}});
  return{id:uid(),nombre:p.n,tipo:p.t,clave:clave,dia:diaSem??null,ejs};
}
function generarRutina(cfg){
  const F=cfg.dias<3&&FOCOS[cfg.foco],sp=F?{id:null,n:F.n,d:F.d.slice(0,cfg.dias)}:(SPLITS[cfg.dias]||[]).find(s=>s.id===cfg.split)||(SPLITS[cfg.dias]||SPLITS[3])[0];
  const dias=Array.isArray(cfg.diasSel)&&cfg.diasSel.length===cfg.dias?[...cfg.diasSel].sort((a,b)=>a-b):(DIAS_DEF[cfg.dias]||[]);
  const r={id:uid(),nombre:F?F.n:`${OBJETIVOS[cfg.objetivo].n} · ${sp.n}`,creada:Date.now(),cfg:{...cfg,split:sp.id},dias:sp.d.map((k,i)=>crearDia(k,cfg,dias[i],sp.d.indexOf(k)<i))};
  // «Torso A» solo tiene sentido si también hay «Torso B»
  {const base=n=>n.replace(/ [A-D]$/,'');r.dias.forEach(d=>{const b=base(d.nombre);if(r.dias.filter(o=>base(o.nombre)===b).length===1)d.nombre=b})}
  // nombres repetidos (p. ej. Torso A dos veces en la semana)
  const vistos={};r.dias.forEach(d=>{vistos[d.nombre]=(vistos[d.nombre]||0)+1;if(vistos[d.nombre]>1)d.nombre+=' '+['','','II','III'][vistos[d.nombre]]});
  // prioridades: un ejercicio más del grupo en hasta dos días compatibles
  (F?[]:cfg.prioridad||[]).forEach(g=>{
    const slot=PRIORIDAD_SLOT[g];if(!slot)return;
    const sup=SUPERIOR.has(g);
    const aptos=r.dias.filter(d=>d.tipo==='FB'||(sup?['TORSO','EMPUJE','TIRON'].includes(d.tipo):d.tipo==='PIERNA'))
      .sort((a,b)=>{const pref=g==='Bíceps'||g==='Espalda'?'TIRON':['Pecho','Tríceps','Hombros'].includes(g)?'EMPUJE':'';return (b.tipo===pref)-(a.tipo===pref)});
    aptos.slice(0,2).forEach(d=>{const usados=new Set(d.ejs.map(x=>x.id));const e=elegir(slot,cfg,usados,1)||elegir(slot,cfg,usados,0);if(!e)return;
      const nuevo=Object.assign({u:uid(),id:e.id,rol:'A',slot,prio:true},esquema(cfg,'A',e));
      const iAbd=d.ejs.findIndex(x=>x.slot==='abdomen');iAbd>=0?d.ejs.splice(iAbd,0,nuevo):d.ejs.push(nuevo)});
  });
  // perder grasa: unos intervalos de cardio para acabar cada día
  if(cfg.objetivo==='grasa')r.dias.forEach((d,i)=>{const e=elegir('cardio',{...cfg,version:0},new Set(d.ejs.map(x=>x.id)),i%2);if(e)d.ejs.push(Object.assign({u:uid(),id:e.id,rol:'A',slot:'cardio',prio:true},esquema(cfg,'A',e)))});
  // ajustar al tiempo disponible, y apuntar qué se recorta (dosier §04: una sesión inviable se explica)
  // quien empieza y entrena una zona: seis ejercicios al día, no siete
  if(F&&cfg.nivel==='princ')r.dias.forEach(d=>{while(d.ejs.length>6){const i=[...d.ejs].reverse().findIndex(x=>x.rol==='A'&&!/^(abdomen|core2)$/.test(x.slot));if(i<0)break;d.ejs.splice(d.ejs.length-1-i,1)}});
  ajustarTiempo(r,cfg);
  return r;
}
/* Cómo se recorta una sesión que no cabe. «ejercicios» es lo de siempre (fuera accesorios y luego series);
   «series» deja todos los ejercicios con menos series; «descanso» acorta los descansos (sin bajar de 60 s en
   accesorios ni de 120 s en los principales) antes de tocar nada más. */
const REDUCIR={ejercicios:'Menos ejercicios',series:'Menos series',descanso:'Descansos más cortos'};
function ajustarTiempo(r,cfg){
  const modo=REDUCIR[cfg.reducir]?cfg.reducir:'ejercicios',lim=(cfg.minutos||75)+(cfg.foco?3:0);   // una sesión de una zona puede pasarse tres minutos antes que perder un ejercicio
  const quitarAcc=d=>{if(lim<=20&&d.ejs.length>3&&!d.ejs.some(x=>x.rol==='A'&&!x.prio))return d.ejs.pop();const iA=[...d.ejs].reverse().findIndex(x=>x.rol==='A'&&!x.prio);if(iA>=0&&d.ejs.length>(lim<=20?3:4)){return d.ejs.splice(d.ejs.length-1-iA,1)[0]}return null};
  const bajarSerie=d=>{const red=d.ejs.filter(x=>x.rol!=='P'&&x.series>2);if(red.length){red[red.length-1].series--;return true}return false};
  const bajarSeriesTodas=d=>{const red=d.ejs.filter(x=>x.series>(x.rol==='P'?3:2)).sort((a,b)=>b.series-a.series);if(red.length){red[0].series--;return true}return false};
  const minP=lim<=20&&cfg.objetivo!=='fuerza'?60:120,acortar=d=>{const c=d.ejs.filter(x=>x.desc&&x.desc>(x.rol==='P'?minP:60)).sort((a,b)=>b.desc-a.desc);if(c.length){c[0].desc=Math.max(c[0].rol==='P'?minP:60,c[0].desc-30);return true}return false};
  const bajarP=d=>{const p=d.ejs.filter(x=>x.rol==='P'&&x.series>2);if(p.length){p[p.length-1].series--;return true}return false};
  const rec={modo,minutos:lim,dias:[]};
  r.dias.forEach(d=>{
    const antes=minutosDia(d),quitados=[],orig=new Map(d.ejs.map(x=>[x.u,x.series]));let desc=false,series=0,guard=60;
    const fuera=q=>{if(q){quitados.push(q.id);return true}return false};
    const menos=f=>{if(f(d)){series++;return true}return false};
    while(minutosDia(d)>lim&&guard--){
      if(modo==='series'){if(menos(bajarSeriesTodas)||fuera(quitarAcc(d)))continue;break}
      if(modo==='descanso'){if(acortar(d)){desc=true;continue}if(menos(bajarSerie)||fuera(quitarAcc(d)))continue;break}
      if(fuera(quitarAcc(d))||menos(bajarSerie))continue;
      /* con media hora o tres cuartos, además se descansa menos y los principales bajan a dos series */
      if(lim<60&&acortar(d)){desc=true;continue}
      if(lim<=30&&menos(bajarP))continue;break;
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
  if(nombres.length>3)partes.push(`Quitados ${nombres.length} ejercicios.`);
  else if(nombres.length)partes.push(`Quitados: ${nombres.join(', ')}.`);
  if(rec.dias.some(d=>d.desc))partes.push('Descansos más cortos.');
  const ser=rec.dias.reduce((a,d)=>a+d.series,0);if(ser)partes.push(`${ser} ${ser===1?'serie':'series'} menos.`);
  const noCabe=rec.dias.filter(d=>!d.cabe),mins=noCabe.map(d=>d.despues),lo=Math.min(...mins),hi=Math.max(...mins);
  if(noCabe.length>1)partes.push(`Aun así, ${noCabe.length} sesiones se quedan en unos ${lo===hi?lo:lo+'–'+hi} min: con menos tiempo habría que quitar trabajo importante.`);
  else if(noCabe.length)partes.push(`Aun así, «${noCabe[0].nombre}» se queda en unos ${hi} min.`);
  return`Recortado para que quepa en ${rec.minutos} minutos. ${partes.join(' ')}`.trim();
}

/* ───────── análisis de una rutina ───────── */
const RANGOS={hipertrofia:{princ:[8,12],inter:[10,16],avanz:[12,20]},fuerza:{princ:[6,10],inter:[6,12],avanz:[8,14]},grasa:{princ:[6,12],inter:[8,14],avanz:[10,16]},salud:{princ:[4,10],inter:[6,12],avanz:[6,12]},volver:{princ:[4,8],inter:[4,8],avanz:[4,10]}};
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
  if(FOCOS[cfg.foco])return[['info-c','Esta sesión trabaja una zona. Deja al menos dos días antes de repetirla y entrena el resto del cuerpo otro día.'],['info-c','Cuando completes todas las series en lo alto del rango, sube el peso la próxima vez.']];
  if(r.recorte)out.push(['info-c',`${textoRecorte(r.recorte)} Si prefieres otro recorte, cámbialo en el asistente («No cabe todo… ¿Qué prefieres reducir?»).`]);
  if(bajos.length)out.push(['aviso-c',`Por debajo del rango orientativo: ${bajos.join(', ')}. Suma una serie aquí y allá o añade un ejercicio.`]);
  if(altos.length)out.push(['aviso-c',`Por encima del rango: ${altos.join(', ')}. Puede funcionar, pero vigila si recuperas entre sesiones.`]);
  if(a.empuje&&a.tiron&&(a.empuje/a.tiron>1.4||a.tiron/a.empuje>1.4))out.push(['aviso-c',`Empuje y tirón descompensados (${fmt(a.empuje,0)} frente a ${fmt(a.tiron,0)} series). Acércalos para cuidar los hombros.`]);
  const largos=r.dias.filter((d,i)=>a.mins[i]>(cfg.minutos||75)+10);
  if(largos.length)out.push(['aviso-c',`${largos.map(d=>d.nombre).join(', ')} pasa de tu tiempo (${cfg.minutos||75} min). Quita un accesorio o una serie.`]);
  // Fuera del gimnasio, avisar de lo que pide algo más que mancuernas y banco (barra fija, paralelas, un anclaje).
  if(cfg.material&&cfg.material!=='gym'){
    const PIDE={dominadas:'barra fija',dominadas_neutro:'barra fija',dominadas_lastradas:'barra fija',chin_ups_supino:'barra fija',muscle_ups:'barra fija',elevacion_piernas_colgado:'barra fija',fondos_paralelas:'paralelas',fondos_pecho_inclinado:'paralelas',nordic_curl:'algo firme donde anclar los talones'};
    const usa=[...new Set(r.dias.flatMap(d=>d.ejs.map(x=>x.id)).filter(id=>PIDE[id]))];
    if(usa.length){const que=[...new Set(usa.map(id=>PIDE[id]))];
      out.push(['info-c',`Material aparte para ${usa.map(id=>CATID[id]?.n||id).join(', ')}: ${que.join(', ')}. ${usa.length===1?'Si no lo tienes, cámbialo.':'Si no lo tienes, cámbialos.'}`]);}
  }
  const sinBisagra=!r.dias.some(d=>d.ejs.some(x=>['peso_muerto','hip_thrust_familia'].includes(CATID[x.id]?.f)||x.id==='hiperextensiones'||x.id==='nordic_curl'));
  if(sinBisagra&&r.dias.some(d=>d.tipo!=='EMPUJE'))out.push(['info-c','No hay ningún ejercicio de bisagra de cadera (peso muerto, hip thrust). La cadena posterior lo agradecerá.']);
  const dsem=r.dias.map(d=>d.dia).filter(x=>x!=null).sort();
  for(let i=0;i<dsem.length-2;i++)if(dsem[i+2]-dsem[i]===2){out.push(['info-c','Tienes tres días seguidos. Si la tercera sesión llega cansada, mueve un día.']);break}
  if(!out.length)out.push(['','La rutina está equilibrada para tu objetivo. Ahora toca repetirla y apuntar.']);
  out.push(['info-c','Progresa así: cuando completes todas las series en lo alto del rango con el RIR previsto, sube el peso la próxima vez.']);
  return out;
}
