/* ═════════════ Rutinas: se pide con palabras y sale debajo ═════════════
   «ganar músculo, 4 días, en casa con mancuernas» → la rutina, al momento. Lo que se entiende se ve en una frase que
   también se puede tocar; lo que no se dice lleva un valor de partida a la vista. Entiende los seis idiomas de la web. */
const PIDE_NUM={un:1,uno:1,una:1,one:1,um:1,uma:1,une:1,ein:1,eine:1,einen:1,einmal:1,once:1,dos:2,two:2,twice:2,dois:2,duas:2,deux:2,due:2,zwei:2,zweimal:2,tres:3,three:3,trois:3,tre:3,drei:3,dreimal:3,cuatro:4,four:4,quatro:4,quatre:4,quattro:4,vier:4,viermal:4,cinco:5,five:5,cinq:5,cinque:5,funf:5,seis:6,six:6,sei:6,sechs:6,siete:7,seven:7,sete:7,sept:7,sette:7,sieben:7};
const PIDE_SEM=['lunes|monday|mondays|segunda-feira|lundi|lunedi|montag|montags','martes|tuesday|tuesdays|terca|mardi|martedi|dienstag|dienstags','miercoles|wednesday|wednesdays|quarta|mercredi|mercoledi|mittwoch|mittwochs','jueves|thursday|thursdays|quinta|jeudi|giovedi|donnerstag|donnerstags','viernes|friday|fridays|sexta|vendredi|venerdi|freitag|freitags','sabado|sabados|saturday|saturdays|samedi|sabato|samstag|samstags','domingo|domingos|sunday|sundays|dimanche|domenica|sonntag|sonntags'].map(x=>new RegExp(`\\b(${x})\\b`));
const PIDE={
  /* objetivo */
  o:[['grasa',/\b(adelgaz\w*|quitar\w* (la |mi |el )?(barriga|tripa|grasa|michelines|panza)|vientre plano|flat (belly|stomach|tummy)|bajar (de )?peso|perder( \w+)? (peso|grasa|barriga|kilos|tripa)|quemar\w*|defini\w*|tonific\w*|secar(me)?|(lose|losing) (weight|fat|belly)|weight loss|fat loss|burn\w*|cut(ting)?|shred\w*|get lean|toned?|emagrec\w*|perder gordura|maigrir|perdre( du)? (poids|gras|ventre)|perte de poids|dimagri\w*|perdere peso|abnehmen|fett ?(verlieren|abbau|verbrennen)|definieren)\b/],
     ['volver',/\b(volver|vuelvo|retom\w*|paron|tiempo parad[oa]|sin entrenar|despues de (una lesion|vacaciones)|come ?back|coming back|return(ing)?|getting back|break|voltar|retornar|reprendre|reprise|ricomincia\w*|riprende\w*|wiedereinstieg|wieder anfangen|nach (einer )?pause)\b/],
     ['fuerza',/\b(fuerza|fuerte|strength|strong(er)?|powerlift\w*|forca|forte|force|fort|forza|kraft|starker|5x5|5\/3\/1|531)\b/],
     ['hipertrofia',/\b(musculo|muscular|musculos|masa|volumen|hipertrofia|crecer|mas grande|ponerme (fuerte|grande)|muscles?|mass|bulk\w*|bigger|gain|hypertrophy|musculos?|massa|crescer|muscle|masse|prise de masse|hypertrophie|muscoli|muscolo|ipertrofia|muskeln?|muskelaufbau|masse aufbauen|zunehmen)\b/],
     ['salud',/\b(salud|saludable|san[oa]|en forma|mantener\w*|moverme|moverse|movermos|activ(ar\w*|[oa])|hacer (algo de |un poco de )?ejercicio|bienestar|mayor(es)?|jubilad\w*|health\w*|fit|fitness|in shape|stay active|senior|saude|em forma|sante|en bonne|salute|benessere|gesund\w*|fit bleiben|senioren?)\b/]],
  n:[['princ',/\b(principiantes?|empez\w*|empiezo|empezando|desde cero|de cero|nunca|novat[oa]|nuev[oa]|primera vez|sin experiencia|beginner|beginners|start(ing)?|from scratch|never|newbie|new to|iniciante|comecar|comecando|do zero|debut\w*|commenc\w*|jamais|principianti|iniziare|inizio|da zero|mai|anfang\w*|einsteiger|noch nie|von null)\b/],
     ['avanz',/\b(avanzad\w*|expert\w*|muchos anos|advanced|experienced|avancado|avancee?|confirme|avanzato|esperto|fortgeschritten\w*|profi|erfahren)\b/],
     ['inter',/\b(intermedi\w*|nivel medio|intermediate|intermediario|intermediaire|mittel\w*)\b/]],
  /* material */
  m:[['kb',/\b(kettlebells?|pesas? rusas?|girya|kugelhantel)\b/],
     ['barra',/\b(garaje|home ?gym|garage|barra y (discos|mancuernas)|barbell at home|jaula|rack)\b/],
     ['banda',/\b(gomas?|(mini ?)?bandas?|elasticos?|resistance bands?|(mini)? ?bands?|elastiques?|bandes? elastiques?|elastici|bande elastiche|(widerstands|fitness|gummi)band(er)?)\b/],
     ['trx',/\b(trx|anillas?|suspension|sospensione|argolas?|anneaux|anelli|ringe|gymnastic rings|schlingentrainer)\b/],
     ['bw',/\b(calisten\w*|calisthenics|callisthenie|barra (fija|de dominadas)|parque|street ?workout|pull ?up bar|park|barre de traction|sbarra|klimmzugstange)\b/],
     ['nada',/\b(sin (nada|material|maquinas|pesas|equipo|equipamiento|gimnasio)|solo (con )?(mi|el) (propio )?(cuerpo|peso)|peso corporal|propio peso|no equipment|without equipment|body ?weight|no weights|sem (equipamento|material|nada)|peso (do )?corpo|sans (materiel|rien|equipement)|poids du corps|senza (attrezzi|niente)|corpo libero|ohne (gerate|equipment|geraete)|eigengewicht|korpergewicht)\b/],
     ['manc',/\b(mancuernas?|dumb ?bells?|halteres?|manubri\w*|kurzhantel\w*|hanteln?|en casa|a casa|at home|home|em casa|chez moi|a la maison|zu ?hause|daheim)\b/],
     ['gym',/\b(gimnasio|gym|academia|ginasio|salle|palestra|fitness ?studio|studio|maquinas?|machines?|macchin\w*|maschinen?)\b/]],
  /* reparto */
  s:[['fb',/\b(cuerpo (completo|entero)|todo el cuerpo|full ?body|whole body|corpo (inteiro|completo|intero)|corps (entier|complet)|total body|ganzkorper\w*)\b/],
     ['ppl',/\b(ppl|push\W+pull\W*(legs?)?|empuje\W+tiron\w*|empurrar\W+puxar)\b/],
     ['tp',/\b(torso\W+(y )?piernas?|upper\W+(and )?lower|superior\W+inferior|haut\W+bas|oberkorper\W+(und )?unterkorper)\b/],
     ['mus',/\b(un (musculo|grupo)( muscular)? (al|por|cada) dia|por musculos|weider|bro ?split|one muscle (a|per) day)\b/],
     ['arn',/\barnold\b/],['cl',/\b(pecho y triceps|espalda y biceps|chest and triceps|back and biceps)\b/]],
  dolor:/\b(duele\w*|dolor\w*|lesion\w*|lesionad\w*|molest\w*|operad\w*|operacion|cuid\w+|delicad\w*|mal (de|di|la|el|las|los|alla|al|alle|ai)|artrosis|artritis|tendinitis|sensibles?|tocad[ao]s?|fastidiad\w*|careful|gentle|arthrit\w*|problemas?|hernia|protusion|pain\w*|hurts?|hurting|injur\w*|sore|bad|surgery|dor|doi|doem|lesao|machucad\w*|douleur\w*|mal (a|au|aux)|blesse\w*|dolore|dolori|fa male|infortunio|schmerz\w*|verletz\w*|probleme?)\b/,
  zona:[['hombro',/\b(hombros?|shoulders?|ombros?|epaules?|spall[ae]|schultern?|manguito)\b/],['rodilla',/\b(rodillas?|knees?|joelhos?|genoux?|ginocchi\w*|knien?|menisco)\b/],['lumbar',/\b(lumbar\w*|lumbago|espalda|hernia|protusion|ciatica|back|costas|coluna|dos|schiena|rucken|wirbelsaule)\b/],['codo',/\b(codos?|elbows?|cotovelos?|coudes?|gomit\w*|ellenbogen)\b/],['muneca',/\b(munecas?|wrists?|punhos?|pulsos?|poignets?|pols[oi]|handgelenke?)\b/]],
  /* deporte: el nombre basta; correr, nadar y la bici, solo si se pide fuerza «para» eso (a secas son cardio) */
  dep:[['running',/\b(corredor(a|es|as)?|runners|(?<=(for|a|female|male) )runner|maratonian[oa]s?|coureu(r|se)s?|corridor[ei]s?|corredoras?|laufer(innen|in)?)\b/,/\b(correr|running|run|corrida|courir|correre|corsa|laufen|joggen|maraton|marathon|trail)\b/],['ciclismo',/\b(ciclistas?|cyclists?|cyclistes?|radfahrer(innen|in)?)\b/,/\b(ciclismo|bici|bicicleta|cycling|bike|velo|cyclisme|radfahren)\b/],['natacion',/\b(nadador(a|es|as)?|swimmers?|nageu(r|se)s?|nuotator[ei]|schwimmer(innen|in)?)\b/,/\b(nadar|natacion|swimming|natacao|natation|nuoto|schwimmen)\b/],
   ['futbol',/\b(futbol|futbolistas?|football(ers?|eurs?)?|soccer|futebol|calciator[ei]|(a|il) calcio|fussball(er)?)\b/],['baloncesto',/\b(baloncesto|basket(ball)?|basquet(e|bol)?|pallacanestro)\b/],['tenis',/\b(tenis(tas?)?|tennis|padel|paddle)\b/],['rugby',/\brugby\b/],['voleibol',/\b(voleibol|voley(bol|ball)?|volei(bol)?|volley(ball)?|pallavolo)\b/],
   ['escalada',/\b(escalada|escalador(a|es|as)?|escalar|boulder(ing)?|(?<!mountain |stair )climb(ing|ers?)|escalade|grimpeu(r|se)s?|arrampicata|klettern)\b/],['mma',/\b(mma|artes marciales|martial arts|judo|jiu ?jitsu|bjj|karate|taekwondo|lucha libre|wrestling|grappling|muay thai|kick ?boxing|arts martiaux|arti marziali|kampfsport)\b/],['atletismo',/\b(atletismo|velocistas?|athletics|track and field|athletisme|atletica|leichtathletik)\b/]],
  plan:/\b(boxe\w*|boxing|boxen|saco|5x5|stronglifts|powerlifting|phul|531|5\/3\/1|cuello|agarre|antebrazos?|fullbody)\b/
};
/* lo que no es «una rutina de pesas»: se contesta con la plantilla que ya está hecha para eso (la primera; las demás, debajo) */
const PIDE_TEMA=[
  ['py_noche x_dormir',/\byoga\b.*\b(dormir|noche|sleep|bed(time)?|night|dormire|notte|nuit|schlafen|abends)\b/],['py_espalda py_yogaini',/\byoga\b.*\b(espalda|lumbar(es)?|back|costas|dos|schiena|rucken)\b/],
  ['py_sol py_yogaini',/\b(saludos? al sol|sun salutations?|saudac\w* ao sol|salutations? au soleil|salut[oi] al sole|sonnengru\w*)\b/],['py_yogaini py_sol py_espalda py_fuerza py_equilibrio py_noche',/\byoga\b/],
  ['py_abdomen py_empezar',/\bpilates\b.*\b(abdom\w*|abs|core|barriga|ventre|addom\w*|bauch)\b/],['py_pierna py_empezar',/\bpilates\b.*\b(gluteos?|piernas?|glutes?|legs?|pernas?|fessiers?|jambes?|glutei|gambe|po|beine?)\b/],['py_empezar py_abdomen py_pierna py_completo',/\bpilates\b/],
  ['sa_pelvico py_empezar',/\b(suelo pelvico|kegel|pos ?-?t? ?-?parto|pelvic floor|post ?-?(partum|natal)|assoalho pelvico|perinee|pavimento pelvico|beckenboden\w*)\b/],
  ['sa_caidas x_mayores s_60',/\b(caidas|caerme|caerse|equilibrio|balance|falls|falling|quedas|chutes|cadute|sturz\w*|gleichgewicht)\b/],['sa_hueso s_60',/\b(osteop\w*|huesos|bones?|ossos|ossa|knochen)\b/],
  ['e_rodillo x_estirar',/\b(foam ?-?roll\w*|rodillo|rolo de espuma|rouleau|rullo|faszienrolle)\b/],
  ['dp_esqui',/\b(esqui\w*|esquiar|snowboard|ski\w*|sciare|sci)\b/],['dp_golf',/\bgolf\b/],['dp_surf',/\b(surf\w*|paddle ?surf)\b/],['dp_mano',/\b(balonmano|handball|andebol|handebol|pallamano)\b/],
  ['dp_judo',/\b(judo|jiu ?-?jitsu|bjj|grappling|lucha|wrestling|luta|lutte|lotta|ringen)\b/],['dp_baile',/\b(bail(ar|e|arin|arina)|ballet|danza|dance|dancing|dancers?|danca\w*|danse\w*|ballare|danzare|tanz\w*)\b/],
  ['dp_bici x_bici',/\b(bici(cleta)? de montana|mountain ?bik\w*|mtb|btt)\b/],['dp_trail dp_senderismo',/\btrail\b/],['dp_senderismo dp_trail',/\b(senderismo|montan(a|ismo)|trekking|hik(e|ing)|camino de santiago|trilhas?|randonnee|escursion\w*|wander\w*)\b/],['dp_remo x_remo',/\b(piragua\w*|kayak\w*|canoa|canoe\w*|kanu)\b/],
  ['x_dominada',/\b((primera|hacer|conseguir|lograr|sacar)( mi| una| unas)?( primera)? dominadas?|first (pull|chin) ?up|primeira barra|premiere traction|prima trazione|erste[rn]? klimmzug)\b/],
  ['x_flexion',/\b((primera|hacer|conseguir|lograr|sacar)( mi| una| unas)?( primera)? flexion(es)?|first push ?up|primeira flexao|premiere pompe|primo piegamento|erste[rn]? liegestutz)\b/],
  ['x_pino',/\b(el pino|parada de manos|handstand|pinheiro|parada de mao|poirier|equilibre|verticale|handstand)\b/],['x_front',/\b(front ?lever)\b/],['x_muscle',/\b(muscle ?-?ups?)\b/],
  ['x_pistol',/\b(pistol|sentadillas? a una pierna|one leg(ged)? squat)\b/],
  ['x_banca',/\b(subir|mejorar|aumentar|improve|increase|melhorar|ameliorer|migliorare|verbessern)\b.*\b(banca|bench|supino|couche|panca|bankdruck\w*)\b/],
  ['x_squat',/\b(subir|mejorar|aumentar|improve|increase|melhorar|ameliorer|migliorare|verbessern)\b.*\b(sentadillas?|squats?|agachamento|kniebeuge\w*)\b/],
  ['x_muerto',/\b(subir|mejorar|aumentar|improve|increase|melhorar|ameliorer|migliorare|verbessern)\b.*\b(peso muerto|dead ?lift|terra|souleve|stacco|kreuzheben)\b/],
  ['x_olimpico',/\b(halterofilia|olimpic[oa]s?|olympic( weight)?lifting|arrancada|snatch|halterophilie|gewichtheben)\b/],['x_strong',/\bstrong ?man\b/],
  ['x_espagat',/\b(espagat|spagat|abrir(me)? de piernas|(the|front|side) splits?|espacate|grand ecart|spaccata)\b/],
  ['x_calentar x_manana',/\b(calentar|calentamiento|warm ?up|aquec\w*|echauff\w*|riscald\w*|aufwarm\w*)\b/],
  ['x_dormir x_estirar',/\b(dormir|antes de acostarme|before bed|sleep|avant de dormir|prima di dormire|vor dem schlafen)\b/],
  ['x_trascorrer x_estirar',/\b(estir\w*|stretch\w*)\b.*\b(correr|running|run|bici)\b/],
  ['x_cadera x_espagat x_estirar',/\b(movilidad|estir\w*|mobility|stretch\w*|abrir)\b.*\b(caderas?|hips?)\b/],
  ['x_postura x_sentado x_torso',/\b(postura|encorvad\w*|chepa|joroba|posture|haltung)\b/],
  ['x_oficina x_sentado x_postura',/\b(oficina|escritorio|office|desk|escritorio|bureau|ufficio|scrivania|buro|todo el dia sentad\w*|muchas horas sentad\w*|teletrabaj\w*)\b/],
  ['x_estirar x_sentado x_torso x_cadera',/\b(estir\w*|flexibilidad|flexible|elastic[oa]|movilidad|stretch\w*|flexibility|mobility|alongamento|alongar|flexibilidade|mobilidade|etirements?|souplesse|mobilite|stretching|allungament\w*|mobilita|dehn\w*|beweglich\w*|mobilitat)\b/],
  ['x_manana x_calentar x_oficina',/\b(por las? mananas?|al levantarme|al despertar\w*|morning|de manha|le matin|al mattino|morgens)\b/,1],
  ['x_mayores s_60 x_sinsaltos',/\b(silla|sillas|abuel[oa]|ancian[oa]s?|tercera edad|personas mayores|chair|elderly|cadeira|idos[oa]s?|chaise|sedia|anziani|stuhl)\b/],
  ['x_hotel c_nada3 b_30',/\b(hotel|de viaje|viajando|viajes?|travel\w*|viagem|voyage|viaggio|reise\w*)\b/],
  ['x_fitball',/\b(fitball|pelota|swiss ball|gymnastikball)\b/],['x_swing k_3 x_complejo',/\b(swings?|levantamiento turco|turkish)\b/],
  ['x_comba',/\b(comba|saltar (a )?la cuerda|jump(ing)? rope|skipping|pular corda|corde a sauter|corda|seilspringen)\b/],
  ['x_sprints x_correr2',/\b(sprints?|cuestas)\b/],
  ['x_correr x_correr2 x_sprints x_trascorrer',/\b(correr|corro|runn?(ing|er)?|trotar|jogging|5 ?k|10 ?k|media maraton|maraton|corrida|courir|course a pied|correre|corsa|laufen|joggen)\b/],
  ['x_cinta x_correr',/\b(cinta|treadmill|esteira|tapis|laufband|12-3-30)\b/],['x_bici',/\b(bici|bicicleta|spinning|bike|cycling|velo|cyclette|fahrrad)\b/],
  ['x_remo',/\b(ergometro|remoergometro|maquina de remo|rowing( machine)?|rameur|vogatore|rudergerat)\b/],['x_nadar',/\b(nadar|natacion|piscina|swim\w*|pool|natacao|piscine|nager|nuot\w*|schwimm\w*)\b/],
  ['x_hyrox x_strong x_circuito',/\b(hyrox|cross ?fit)\b/],['x_tabata x_circuito x_hiit',/\btabata\b/],
  ['x_sinsaltos x_circuito',/\b(sin saltos|sin saltar|sin ruido|vecinos|bajo impacto|low impact|no jumping|sem saltos|sans sauts?|senza salti|ohne springen)\b/],
  ['x_circuito x_tabata x_hiit x_sinsaltos',/\b(hiit|intervalos?|circuitos?|metabolic[oa]|intervals?|circuit|intervall\w*|zirkel)\b/],
  ['x_circuito x_sinsaltos x_comba x_correr acond',/\b(cardio|resistencia|aguante|fondo fisico|endurance|stamina|ausdauer|endurance|resistenza)\b/],
  ['x_abs x_tronco core g_abdomen',/\b(core|abdominales|abdomen|abs|six ?pack|tableta|addominali|abdos|bauchmuskeln|sixpack)\b/,1]
];
const PIDE_FUERZA=/\b(fuerza|fuerte|pesas|gimnasio|gym|mancuernas?|dumb ?bells?|strength|strong(er)?|weights?|forca|musculacao|musculation|force|forza|palestra|kraft\w*|kurzhanteln?|complement\w*)\b/;
/* los planes por deporte (datos/atletas.json): la pantalla de Deportes y los pedidos «fuerza para corredores» */
const ATL=window.__NEF_DATOS.atletas,nomDep=id=>(ATL.deportes.find(d=>d.id===id)?.n||'').replace(/^[A-ZÁÉÍÓÚ](?=[a-zñáéíóú])/,c=>c.toLowerCase());
/* en casa, cada ejercicio de esos planes se cambia por el primero de su lista que se pueda hacer con lo que haya */
const ATL_CASA=[
 ['box_jumps trineo_empuje kettlebell_swing swing_kettlebell_una_mano hang_clean power_clean','kettlebell_swing w_sentadilla_salto w_patinador w_zancada_salto push_press_mancuernas dumbbell_snatch hip_thrust_mancuerna puente_gluteo'],
 ['lenador_polea','w_lenador_banda push_press_mancuernas w_cargada_press_kettlebell w_patinador w_sentadilla_salto puente_gluteo'],
 ['press_landmine_unilateral push_press_barra','push_press_mancuernas w_cargada_press_kettlebell w_press_militar_banda flexiones flexiones_inclinadas'],
 ['sentadilla_back sentadilla_frontal sentadilla_goblet','sentadilla_goblet sentadilla_mancuernas w_sentadilla_banda w_sentadilla_trx sentadilla_peso_corporal w_sentarse_silla'],
 ['peso_muerto_trap_bar peso_muerto_barra peso_muerto_rumano','peso_muerto_rumano_mancuernas peso_muerto_rumano_kettlebell w_hip_thrust_banda puente_gluteo_una_pierna puente_gluteo hip_thrust_mancuerna'],
 ['hip_thrust','hip_thrust_mancuerna w_hip_thrust_banda w_puente_trx puente_gluteo_una_pierna puente_gluteo'],
 ['dominadas dominadas_neutro dominadas_asistidas remo_barra remo_invertido remo_apoyado_mancuernas remo_mancuerna_unilateral jalon_pecho_polea jalon_brazos_rectos','remo_mancuerna_unilateral remo_mancuernas_bilateral remo_kettlebell_unilateral w_remo_sentado_banda w_remo_trx remo_invertido remo_toalla_puerta superman'],
 ['press_plano_mancuernas press_banca_barra fondos_paralelas fondos_maquina_asistida flexiones press_hombro_mancuernas','floor_press_mancuernas press_hombro_mancuernas w_press_pecho_banda w_flexiones_trx press_kettlebell_una_mano flexiones flexiones_inclinadas'],
 ['sentadilla_bulgara zancada_lateral zancadas_reversas_mancuernas step_ups step_up_lateral sentadilla_cossack','sentadilla_bulgara zancadas_reversas_mancuernas zancadas_mancuernas zancadas_goblet_kettlebell sentadilla_bulgara_kettlebell zancadas_peso_corporal sentadilla_cossack w_subida_silla puente_gluteo_una_pierna'],
 ['peso_muerto_rumano_una_pierna_mancuerna','puente_gluteo_una_pierna w_puente_marcha puente_gluteo'],
 ['gemelos_unilateral gemelos_sentado','gemelos_unilateral gemelos_mancuernas w_gemelos_banda w_gemelos_una_pierna_pc w_gemelos_escalon gemelos_bw'],
 ['face_pulls rotacion_externa_polea ytw_suelo reverse_wrist_curl_mancuernas colgado_barra','w_face_pull_banda w_face_pull_trx w_rotacion_externa_banda pajaros_deltoides ytw_suelo superman'],
 ['nordic_curl nordic_curl_asistido curl_femoral_maquina','puente_gluteo_una_pierna w_puente_trx nordic_curl_asistido puente_gluteo'],
 ['hiperextensiones','superman bird_dog'],['aductor_copenhague tibial','sentadilla_cossack bird_dog'],
 ['pallof_press plancha_lateral hollow_hold dead_bug rueda_abdominal_rodillas elevacion_rodillas_colgado plancha bird_dog giro_ruso_mancuerna','w_pallof_banda plancha_lateral dead_bug hollow_hold plancha bird_dog crunch_inverso'],
 ['paseo_granjero','w_paseo_maleta w_paseo_copa w_paseo_oso plancha'],['puente_cuello_isometrico cuello_lateral_isometrico','w_isometrico_cuello plancha']].map(l=>l.map(x=>x.split(' ')));
const ATL_SALTOS='box_jumps w_sentadilla_salto w_salto_rana w_zancada_salto w_patinador trineo_empuje'.split(' ');
/* lo que se ha entendido: solo las claves que la persona ha dicho */
function leerPedido(texto){
  const t=' '+norm(texto).replace(/[’`]/g,"'").replace(/(knie|schulter|rucken|ellbogen|handgelenk)s?(schmerz)/g,'$1 $2').replace(/\s+/g,' ')+' ',c={};if(t.trim().length<2)return c;
  const num=t.replace(/[a-z]+/g,w=>PIDE_NUM[w]||w);
  const D='(dias?|days?|jours?|giorn[oi]|tage?n?|veces|vez|vezes|times?|fois|volte|volta|mal|sesion(es)?|sessions?|entrenos?|entrenamientos?|treinos?|allenamenti|workouts?|x|/)';
  let m=[...num.matchAll(new RegExp(`(?:(\\d)\\s*(?:-|–|a|o|or|to|ou|bis|oder)\\s*)?(\\d)\\s*${D}(?=[\\s,.;:/!)]|$|sem)`,'g'))].filter(x=>!/^\d x$/.test(x[0].trim())||/x (a la |por |per |a )?(sem|week|woche)/.test(num))[0];
  if(m)c.dias=Math.min(6,Math.max(1,+m[2]));
  if(/\b(todos los dias|cada dia|a diario|every ?day|daily|todos os dias|tous les jours|ogni giorno|tutti i giorni|jeden tag|taglich)\b/.test(t))c.dias=6;
  let ds=PIDE_SEM.map((re,i)=>re.test(t)?i:-1).filter(i=>i>=0);
  const ran=ds.length===2&&/\b(de|from|von|da|du)\b.*\b(a|to|bis|al?|au)\b/.test(t)&&ds[1]-ds[0]>1&&!/ y | and | e | et | und /.test(t);
  if(ran)ds=Array.from({length:ds[1]-ds[0]+1},(_,i)=>ds[0]+i);
  if(/\b(fin(es)? de semana|weekends?|fim de semana|week-?end|wochenende)\b/.test(t)&&!ds.length)ds=[5,6];
  if(ds.length&&!(m&&+m[2]!==ds.length)){c.diasSel=ds.slice(0,6);c.dias=c.diasSel.length}
  /* «para mañana», «hoy»: una sesión y en ese día de la semana («por la mañana» es otra cosa) */
  const man=/\b(manana|tomorrow|amanha|demain|domani|morgen)\b/.test(t.replace(/\b((por|de|en|cada|a) la|la|las|am|jeden|esta) (manana|morgen)\b/g,' ')),hoy=/\b(hoy|today|hoje|aujourd'?hui|oggi|heute|esta tarde|esta noche|tonight)\b/.test(t);
  if((man||hoy)&&!ds.length){c.cuando=(new Date().getDay()+6+(man?1:0))%7;if(!c.dias&&!/\b(emp[ie]*[cz]\w*|start\w*|begin\w*|comec\w*|commenc\w*|inizi\w*|anfang\w*)\b/.test(t))c.dias=1}
  const mi=num.match(/(\d{2,3})\s*(min\w*|')/),h=num.match(/(\d)(?:[.,](\d))?\s*(h|hora|horas|hours?|hrs?|heures?|or[ae]|stunden?)\b\s*(y media|and a half|e meia|et demie|e mezza|(\d{2})\b)?/);
  let min=mi?+mi[1]:/\b(media hora|half (an )?hour|meia hora|demi-?heure|mezz'?ora|halbe stunde)\b/.test(t)?30:/\b(hora y media|hour and a half|hora e meia|heure et demie|ora e mezza|anderthalb stunden)\b/.test(t)?90:h?+h[1]*60+(h[5]?+h[5]:h[4]?30:h[2]?+h[2]*6:0):/\b(una hora|an hour|uma hora|une heure|un'?ora)\b/.test(t)?60:/\b(poco tiempo|rapid\w*|cort[oa]s?|short|quick|pouco tempo|peu de temps|poco tempo|wenig zeit|kurz(e[mnrs]?)?)\b/.test(t)?30:0;
  if(min)c.minutos=MINUTOS.reduce((a,b)=>Math.abs(b-min)<Math.abs(a-min)?b:a);
  const uno=l=>(l.find(([,re])=>re.test(t))||[])[0];
  const o=uno(PIDE.o),n=uno(PIDE.n),ma=uno(PIDE.m);let s=uno(PIDE.s);if(s==='cl'&&c.dias!==4)s='';   // «pecho y tríceps» a secas es una sesión, no el reparto de cuatro días
  if(o)c.objetivo=o;if(n)c.nivel=n;if(ma)c.material=ma;
  /* con mancuernas, sin banco salvo que se diga; «en casa» a secas, sin nada: así lo puede hacer cualquiera */
  if(ma==='manc'&&!/\b(banco|bench|banc|panca|bank)\b/.test(t))c.material=/\b(mancuernas?|dumb ?bells?|halteres?|manubri\w*|kurzhantel\w*|hanteln?|pesas)\b/.test(t)?'msb':'nada';
  const a=num.match(/(\d{1,2})\s*(anos?|years?|yrs?|ans?|ann[oi]|jahren?)\b/)||num.match(/\b(?:mayor(?:es)? de|a partir de(?: los)?|over|maior(?:es)? de|plus de|oltre i|uber)\s*([6-9]\d)\b/);
  if(a&&!n){if(+a[1]>=60){c.nivel='princ';c.pref='maquinas';if(!o)c.objetivo='salud'}else if(+a[1]<14&&/\b(llevo|entren\w*|train\w*|treino|entraine|alleno|trainiere|for|seit)\b/.test(t))c.nivel=+a[1]>=3?'avanz':'inter'}
  if(ma==='gym'&&/\b(maquinas?|machines?|macchin\w*|maschinen?)\b/.test(t)&&!/sin maquinas/.test(t))c.pref='maquinas';
  else if(/\b(peso libre|free weights?|pesos livres|poids libres|pesi liberi|freihantel\w*)\b/.test(t))c.pref='libre';
  if(s){const N=c.dias||{ppl:3,tp:4,mus:5,arn:6,cl:4,fb:3}[s],id={fb:'fb'+N,ppl:{3:'ppl3',4:'pplf',5:'ulppl',6:'ppl6'}[N],tp:{2:'tp2',4:'ul4',5:'ul5',6:'ul6'}[N],mus:N===5?'mus5':'',arn:N===6?'arn6':'',cl:N===4?'cl4':''}[s];
    if((SPLITS[N]||[]).some(x=>x.id===id)){c.dias=N;c.split=id}}
  /* partes del cuerpo: con «me duele» se evitan; sin ello, se les da prioridad */
  const pr=[],mo=[];let ini=1e9;
  /* «me duele la espalda y el hombro»: el dolor sigue en la zona de al lado */
  let dolia=false;t.split(/[,;.+]| y | and | e | et | und | pero | but | mas | mais | ma | aber /).forEach(f=>{
    let cl=` ${f} `;dolia=PIDE.dolor.test(cl)||dolia&&/^\s*((el|la|los|las|mi|the|my|o|a|os|as|le|les|l|il|der|die|das) )?[a-z]+\s*$/.test(f);if(dolia){PIDE.zona.forEach(([k,re])=>{if(re.test(cl)){mo.push(k);cl=cl.replace(new RegExp(re.source,'g'),' ')}})}
    if(/\b(cuerpo|body|corpo|corps|barra|bar)\b/.test(cl)&&!/\b(mas|more|sobre todo|enfoc|foco)/.test(cl))return;
    cl.split(/[^a-z]+/).forEach(w=>(BUSCA_GRUPOS[w]||[]).slice(0,w.startsWith('brazo')||w==='arms'?2:9).forEach(x=>{const g=GRUPO_DE[x];if(g&&!pr.includes(g)&&!['Femoral','Gemelos'].includes(g)||g&&BUSCA_GRUPOS[w].length===1&&!pr.includes(g)){pr.push(g);ini=Math.min(ini,t.indexOf(w))}}))});
  if(mo.length)c.molestias=[...new Set(mo)];
  const de=PIDE.dep.find(([,re,act])=>re.test(t)||act&&PIDE_FUERZA.test(t)&&new RegExp(`\\b(para|for|pour|per|fur|pra)\\b[^,;]*${act.source}`).test(t));
  if(de&&!['grasa','hipertrofia'].includes(c.objetivo)&&!PIDE.plan.test(t)){c.deporte=de[0];return c}
  /* «rutina de brazos», «día de pierna»: una sesión para esa zona. Con días de sobra o «más pecho», la semana entera con eso delante */
  const mas=/\b(mas|sobre todo|enfoc\w*|prioriz\w*|more|focus|mais|foco|plus|surtout|piu|soprattutto|mehr|fokus)\b/.test(t),zon=/\b(torso|tren superior|parte (de arriba|superior)|upper body|haut du corps|oberkorper|parte superiore)\b/.test(t)?'torso':/\b(tren inferior|parte (de abajo|inferior)|lower body|bas du corps|unterkorper|parte inferiore)\b/.test(t)?'pierna':'';
  if((pr.length||zon)&&!s&&!mas&&!(c.dias>2)&&!['grasa','volver'].includes(c.objetivo)){c.foco=zon||focoDe(pr);if(mo.length&&!zon&&t.search(PIDE.dolor)<ini&&!/\b(rutina|dia|entren\w*|routine|day|workout|train\w*|treino|entrain\w*|allen\w*|train\w*)\b/.test(t))delete c.foco}
  else if(pr.length&&(!s||/\b(mas|sobre todo|enfoc\w*|prioriz\w*|more|focus|mais|foco|plus|surtout|piu|soprattutto|mehr|fokus)\b/.test(t)))c.prioridad=pr.slice(0,2);
  const p=t.match(PIDE.plan);if(p)c.plan=p[0].trim();
  /* embarazo: nada de semanas de gimnasio; algo suave y, delante, que lo vea quien la lleva */
  if(/\b(embaraz\w*|pregnan\w*|gravid\w*|gestante|enceinte|grossesse|incinta|schwanger\w*)\b/.test(t)){c.embarazo=1;c.nivel='princ';c.objetivo='salud';c.minutos=c.minutos||30;c.dias=Math.min(3,c.dias||2);c.pref='maquinas';delete c.foco;return c}
  /* un tema propio (correr, estirar, tu primera dominada…) manda si no se está pidiendo ganar músculo o fuerza por días */
  if(!p&&!(c.dias>1&&c.objetivo&&c.objetivo!=='grasa')){const te=PIDE_TEMA.find(([,re,solo])=>re.test(t)&&!(solo&&(c.objetivo||c.dias||c.nivel||c.minutos>30)))||(min&&min<=12&&!c.objetivo&&!c.foco&&!c.dias&&!mo.length?['ca_siete e_cinco x_manana x_abs']:null);
    if(te){c.tema=te[0].split(' ').map(x=>'w_'+x);if(c.nivel&&c.nivel!=='princ'&&c.tema[0]==='w_x_correr')c.tema=['w_x_correr2','w_x_correr','w_x_sprints'];if(['manc','msb'].includes(c.material)&&/mancuern|dumbbell|halter|manubri|hantel/.test(t)&&c.tema.includes('w_x_hiit'))c.tema=['w_x_hiit',...c.tema.filter(x=>x!=='w_x_hiit')];if(c.material==='gym'&&c.tema.includes('w_acond'))c.tema=['w_acond','w_x_bici','w_x_remo','w_x_cinta']}}
  return c;
}
/* ───────── la configuración: lo dicho, lo tocado a mano y, para el resto, un valor de partida ───────── */
let pedido=leerLS('pedido',''),aMano=leerLS('pedidoMano',{})||{},pedidoAntes={},versionRut=0,pasosAbiertos=false;
const hayPedido=()=>!!Object.keys(pedidoAntes).length||!!Object.keys(aMano).length;
function cfgPedido(){
  const c=Object.assign({},CFG_DEF,{molestias:[],prioridad:[],split:null},pedidoAntes,aMano);
  const dicho=k=>pedidoAntes[k]||aMano[k];
  if(!dicho('dias')){if(FOCOS[c.foco])c.dias=1;else if(c.nivel==='princ'||['nada','kb','banda','trx','msb'].includes(c.material))c.dias=3}
  // quien no dice cuánto lleva y pide poco (hasta 3 días) casi siempre empieza; con 4 días o más, o buscando fuerza, ya entrena
  if(!dicho('nivel')&&c.dias<=3&&c.objetivo!=='fuerza')c.nivel='princ';
  // veinte o treinta minutos, sin más: es ponerse en marcha, no un plan para ganar músculo
  if(!dicho('objetivo')&&dicho('minutos')&&c.minutos<=30&&!c.foco&&!c.prioridad.length)c.objetivo='salud';
  if(FOCOS[c.foco]){if(c.dias>2)c.foco='';else{c.prioridad=[];if(!dicho('minutos'))c.minutos=/^(brazos|biceps|triceps|abdomen|gemelos)$/.test(c.foco)?45:60}}
  /* la fuerza de un deporte acompaña a su entrenamiento: dos días si no se dice otra cosa */
  if(c.deporte){if(!dicho('dias'))c.dias=2;c.dias=Math.min(4,c.dias);if(!dicho('nivel'))c.nivel='princ';c.foco='';c.prioridad=[]}
  if(!Array.isArray(c.diasSel)||c.diasSel.length!==c.dias||!(pedidoAntes.diasSel||aMano.diasSel))c.diasSel=[...(aMano.diasSel?.length===c.dias?aMano.diasSel:pedidoAntes.diasSel?.length===c.dias?pedidoAntes.diasSel:c.dias===1&&c.cuando!=null?[c.cuando]:DIAS_DEF[c.dias])];
  return c;
}
function escribirPedido(q){
  const nuevo=leerPedido(q);
  /* lo tocado a mano manda hasta que el texto vuelve a hablar de ello */
  Object.keys(nuevo).forEach(k=>{if(JSON.stringify(nuevo[k])!==JSON.stringify(pedidoAntes[k]))delete aMano[k]});if(nuevo.dias!==pedidoAntes.dias){delete aMano.diasSel;delete aMano.split}
  if(!q.trim())aMano={};
  pedido=q;pedidoAntes=nuevo;versionRut=0;guardarLS('pedido',q);guardarLS('pedidoMano',aMano);
}
function ponerPedido(k,v){
  /* una zona entrenada tres días o más ya es una semana entera con esa zona por delante */
  if(k==='dias'&&v>2){const c=cfgPedido();if(FOCOS[c.foco]){aMano.foco='';aMano.prioridad=(FOCOS[c.foco].g||[]).slice(0,2);if(!aMano.minutos)aMano.minutos=60}}
  aMano[k]=v;if(k==='dias'){delete aMano.diasSel;delete aMano.split}versionRut=0;guardarLS('pedidoMano',aMano);pintarPedido()}
/* la rutina que sale: la plantilla que se nombra («boxeo», «5x5») o una generada */
function rutinaPedida(){
  const c=cfgPedido(),dep=c.deporte&&ATL.deportes.find(d=>d.id===c.deporte);
  if(dep){const r=rutinaDePlan(planAtleta(dep,{temp:'pre',dias:c.dias,nivel:c.nivel,material:c.material,molestias:c.molestias})),s=[...c.diasSel].sort((a,b)=>a-b);r.nombre=`Fuerza para ${nomDep(dep.id)}`;r.dias.forEach((d,i)=>d.dia=s[i]??d.dia);return{r,c,dep}}
  const te=pedidoAntes.tema&&!Object.keys(aMano).length&&PLANES.find(p=>p.id===pedidoAntes.tema[0]);
  if(te)return{r:rutinaDePlan(te),pl:te,c};
  const pl=pedidoAntes.plan&&!Object.keys(aMano).length&&planesParecidos(c,pedido)[0];
  if(pl&&pl.nombrada)return{r:rutinaDePlan(pl.p),pl:pl.p,c};
  /* en el embarazo se quita además lo que carga la zona lumbar, sin decir que le duele */
  return{r:generarRutina({...cfgDe(c),version:versionRut,...(c.embarazo?{molestias:[...new Set([...(c.molestias||[]),'lumbar'])]}:{})}),c};
}
/* las plantillas que más se parecen a lo pedido */
function planesParecidos(c,texto){
  const mk=m=>m==='msb'?'manc':m,pal=norm(texto).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!BUSCA_VACIAS.has(w)&&!/^(dias?|casa|gimnasio|minutos?|horas?|semana|sin|material|ganar|musculo|manana|hoy|rutina|quiero)$/.test(w)).map(raizBusca),te=pedidoAntes.tema||[];
  return PLANES.map((p,i)=>{const x=datosPlan(p),n=norm(p.n+' '+p.cat+' '+p.id.replace(/_/g,' ')),d=norm(p.d),k=p.cfg||p.como||{};let s=0;
    const nombrada=!!pedidoAntes.plan&&(n.includes(raizBusca(pedidoAntes.plan))||/^box/.test(pedidoAntes.plan)&&p.cat==='Boxeo');
    if(nombrada)s+=12+(!pedidoAntes.nivel&&/inicia/.test(n)?4:0);pal.forEach(w=>{if(n.includes(w))s+=3;else if(d.includes(w))s+=1});if(te.includes(p.id))s+=20-te.indexOf(p.id);else if(te.length&&p.cat===PLANES.find(z=>z.id===te[0])?.cat)s+=8;
    if((k.molestias||[]).some(m=>c.molestias.includes(m)))s+=8;
    if(pedidoAntes.dias||aMano.dias)s-=Math.abs(x.dias-c.dias)*2;
    if(pedidoAntes.minutos||aMano.minutos)s-=Math.max(0,x.min-c.minutos-10)/10;
    const casa=c.material!=='gym',pc=k.material?k.material!=='gym':['Casa','Calistenia','Gomas y TRX'].includes(p.cat);if(casa!==!!pc)s-=p.cat==='Boxeo'?1:6;else if(casa&&k.material)s+=mk(k.material)===mk(c.material)?6:-3;
    if(k.objetivo?k.objetivo===c.objetivo:c.objetivo==='fuerza'&&p.cat==='Fuerza'||c.objetivo==='grasa'&&p.cat==='Perder grasa')s+=3;if((k.nivel||x.nivel)===c.nivel)s+=2;
    (FOCOS[c.foco]?.g||c.prioridad||[]).forEach((g,j)=>{if((k.prioridad||[]).includes(g)||n.includes(norm(g).slice(0,5)))s+=j?2:7});
    return{p,x,s,i,nombrada}}).sort((a,b)=>b.s-a.s||a.i-b.i);
}
/* ───────── la pantalla ───────── */
const PIDE_EJ=['Ganar músculo, 4 días en el gimnasio','Empezar de cero','Brazos en casa con mancuernas','En casa, con cuidado de la rodilla','Glúteo y pierna','Pilates en casa'];
const FRASE_OBJ={hipertrofia:'ganar músculo',fuerza:'ganar fuerza',grasa:'perder grasa',salud:'estar en forma',volver:'volver tras un parón'};
const FRASE_MAT={gym:'en un gimnasio',barra:'en casa, con barra y mancuernas',msb:'en casa, con mancuernas',manc:'en casa, con mancuernas y banco',kb:'en casa, con una kettlebell',banda:'en casa, con gomas',trx:'con TRX o anillas',bw:'con una barra de dominadas',nada:'en casa, sin material'};
const FRASE_MOL={'':'No me duele nada',hombro:'Me molesta el hombro',rodilla:'Me molesta la rodilla',lumbar:'Me molesta la zona lumbar',codo:'Me molesta el codo',muneca:'Me molesta la muñeca'};
const FRASE_NIV={princ:'Estoy empezando',inter:'Llevo menos de 2 años',avanz:'Llevo más de 2 años'};
/* en minúscula dentro de una frase (el alemán escribe los nombres con mayúscula) */
const minusIdioma=s=>{const t=enIdioma(s);return/^de/.test(document.documentElement.lang)?t:t.toLowerCase()};
const repsTxt=x=>`${x.series} × ${x.reps[0]===x.reps[1]?x.reps[0]:x.reps[0]+'–'+x.reps[1]}${x.seg?' s':''}`;
/* cuánto se descansa, dicho una vez por día: los pesados primero y el resto después */
function descansoTxt(d){
  const l=d.ejs.map(x=>x.desc||0).filter(Boolean);if(!l.length)return'';const a=Math.min(...l),b=Math.max(...l),n=d.ejs.findIndex(x=>(x.desc||0)<=(a+b)/2);
  const r=tLargo;
  if(b-a<=30)return`Descansa ${r(b)} entre serie y serie.`;
  return`Entre serie y serie, descansa ${n>0?`${r(b)} en ${n===1?'el primer ejercicio':`los ${n} primeros ejercicios`} y ${r(a)} en los demás`:`de ${r(a)} a ${r(b)}`}.`}
/* la estampa de una plantilla: un primer plano de la estatua, con lo que la distingue de las demás encendido.
   Si va de otra cosa (un deporte, correr, boxeo, kettlebell…), su pieza. Dos seguidas no llevan la misma */
const PIEZA_PLAN=[[/futbol/,'futbol'],[/padel|tenis/,'tenis'],[/correr|run|maraton|10k|5k/,'running'],[/cicl|bici/,'ciclismo'],[/nata|nadar/,'natacion'],[/basket|baloncesto/,'baloncesto'],[/escalad/,'escalada'],[/voley|voleibol/,'voleibol']];
const PIEZA_CAT={Kettlebell:'kettlebell','Gomas y TRX':'goma',Calistenia:'anillas','Pilates y yoga':'fitball'};
/* cara, centro y ancho del encuadre, en los puntos de la estatua (1024 × 1536) */
const ENCUADRE={Pecho:['frente',505,455,640],Espalda:['espalda',512,480,720],Hombros:['frente',340,420,560],'Bíceps':['frente',700,590,580],'Tríceps':['espalda',330,570,580],'Cuádriceps':['frente',505,1215,640],Femoral:['espalda',512,1235,640],'Glúteos':['espalda',512,985,700],Gemelos:['espalda',512,1320,580],Abdominales:['frente',505,700,660]};
/* lo que pesa cada músculo en la plantilla media: medido sobre las 415 */
const MEDIA_VOL={Pecho:.091,Espalda:.138,Hombros:.14,'Bíceps':.086,'Tríceps':.087,'Cuádriceps':.13,Femoral:.073,'Glúteos':.151,Gemelos:.05,Abdominales:.077};
/* si la plantilla lo dice en su nombre o en su descripción, manda eso */
const PISTA=[[/glute/,'Glúteos'],[/brazo|biceps/,'Bíceps'],[/triceps/,'Tríceps'],[/hombro/,'Hombros'],[/pecho|empuje/,'Pecho'],[/espalda|dominada|tiron|postura/,'Espalda'],[/abdom|core|lumbar/,'Abdominales'],[/femoral|isquio|peso muerto|cadera/,'Femoral'],[/gemelo|tobillo/,'Gemelos'],[/pierna|sentadilla|rodilla|cuadriceps/,'Cuádriceps']];
const estampas={};let ultFig=[];
const fam=k=>k==='Femoral'?'Cuádriceps':k,otraFig=l=>{const x=l.find(k=>!ultFig.includes(fam(k)))||l[0];ultFig=[fam(x),...ultFig].slice(0,2);return x};
function figPlan(p,x){
  const mismo=catPlan===p.cat||catIni===p.cat,k=p.id+mismo;if(estampas[k])return estampas[k];
  const ejs=x.r.dias.flatMap(d=>d.ejs).map(e=>CATID[e.id]).filter(Boolean),cuenta=l=>Object.entries(l.reduce((o,v)=>(o[v]=(o[v]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]).map(e=>e[0]);
  const dep=(p.cat==='Deporte'||p.cat==='Cardio')&&(PIEZA_PLAN.find(([r])=>r.test(norm(p.n)))||[])[1];
  const pieza=dep||(!mismo&&PIEZA_CAT[p.cat])||((p.cat==='Cardio'||p.cat==='Boxeo')&&otraFig([...cuenta(ejs.map(piezaMat).filter(m=>/^(running|ciclismo|natacion|boxeo|saco)$/.test(m))).slice(0,3),'running']));
  if(pieza)return estampas[k]=`<div class="plan-fig pz" aria-hidden="true"><img src="assets/${/tenis|baloncesto|escalada|voleibol/.test(pieza)?'sala/mini-':'luz/f/'}${pieza}.webp" alt="" width="240" height="240" loading="lazy"></div>`;
  let vol=x.a.vol,tot=Object.values(vol).reduce((s,v)=>s+v,0);
  if(tot<4){vol={};ejs.forEach(e=>{const g=Object.keys(ZONAS_DE_GRUPO).find(g=>ZONAS_DE_GRUPO[g].includes(e.m));if(g)vol[g]=(vol[g]||0)+1});tot=Object.values(vol).reduce((s,v)=>s+v,0)||1}
  const rel=g=>(vol[g]||0)/tot/MEDIA_VOL[g],l=Object.keys(ENCUADRE).filter(g=>(vol[g]||0)/tot>=.07).sort((a,b)=>rel(b)-rel(a)),pista=s=>PISTA.filter(([r])=>r.test(norm(s))).map(x=>x[1]),dice=[pista(p.n),pista(p.d)].find(x=>x.length),g=otraFig(dice||(l.length?l.filter(m=>rel(m)>=rel(l[0])*.7).slice(0,4):['Espalda']));
  const [cara,cx,cy,w]=ENCUADRE[g],mas=Math.max(...Object.values(vol)),z=valoresDeGrupos(vol,mas),im=(n,s='',o='')=>`<img src="assets/cuerpo/g/${n}.webp" alt="" loading="lazy"${s?` style="${s}"`:''}${o}>`;
  const luces=Object.entries(CUERPO[cara]).map(([m,[,l]])=>{const v=ZONAS_DE_GRUPO[g].includes(m)?1:z[m]>.6?.5:0;return v?l.map(([n,X,Y,A,H])=>im(n,`left:${(X/10.24).toFixed(2)}%;top:${(Y/15.36).toFixed(2)}%;width:${(A/10.24).toFixed(2)}%;height:${(H/15.36).toFixed(2)}%;opacity:${v}`)).join(''):''}).join('');
  return estampas[k]=`<div class="plan-fig" aria-hidden="true"><div class="est-d" style="--k:${(1024/w).toFixed(3)};--cx:${(cx/10.24).toFixed(1)}%;--cy:${(cy/15.36).toFixed(1)}%">${im(cara)}${luces}</div></div>`}
/* una rutina guardada: la misma estampa. Si cambian sus series, se vuelve a dibujar */
const figRutina=(r,a)=>figPlan({id:r.id+'·'+a.series,n:r.nombre,d:'',cat:'·'},{r,a});
/* la estatua de un día: encendido lo que trabaja, por la cara donde más trabaja. Un día por tiempos lleva su relieve */
function figDia(d){
  if(d.tiempos&&d.ejs.every(x=>{const e=CATID[x.id];return!e||e.box||!CARA_DE(e.m)}))return`<img class="relieve" src="assets/luz/m-${d.ejs.some(x=>CATID[x.id]?.box)?'boxeo':'running'}.webp" alt="" width="480" height="480" loading="lazy">`;
  const vol=analizar({dias:[d]}).vol,v=valoresDeGrupos(vol,Math.max(3,...Object.values(vol))),suma=cara=>Object.keys(CUERPO[cara]).reduce((s,m)=>s+(v[m]||0),0);
  return estatua(suma('espalda')>suma('frente')*1.05?'espalda':'frente',{valores:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x>.12?.35+.65*x:0])),t:'p',toca:false})}
function htmlDiasRutina(r,editable,nivel=3){
  return`<div class="rt-dias" style="--n:${Math.min(r.dias.length,4)}">${r.dias.map((d,i)=>`<article class="rt-dia" style="--i:${i}"><div class="rt-fig" aria-hidden="true">${figDia(d)}</div><header>${editable&&d.dia!=null?`<select data-dia-sem="${i}" aria-label="Día de «${esc(d.nombre)}»">${DIAS_LARGO.map((n,k)=>`<option value="${k}"${k===d.dia?' selected':''}>${n}</option>`).join('')}</select>`:d.dia!=null&&r.dias.length>1?`<span>${DIAS_LARGO[d.dia]}</span>`:''}<h3 aria-level="${nivel}">${esc(d.nombre)}</h3></header>
    <ol>${d.ejs.map(x=>{const e=CATID[x.id]||{n:x.id};return`<li><button type="button" class="link-ej" data-ficha="${x.id}">${esc(e.n)}</button><span>${d.tiempos?rondasTxt(x)+(x.series>1&&x.desc>=15?`<small>${tLargo(x.desc)} de pausa</small>`:''):repsTxt(x)}</span></li>`}).join('')}</ol><p>≈ ${minutosDia(d)} min${d.tiempos?'':`. <span>${descansoTxt(d)}</span>`}</p></article>`).join('')}</div>`}
const filaPlan=(p,x,h,por)=>`<article class="plan" data-p="${p.id}">${figPlan(p,x)}<h3 aria-level="${h}"><button type="button" data-a="ver">${esc(p.n)}</button></h3><p>${por||esc(p.d)}</p>
  ${semanaPlan(x.r)}<div class="plan-pie"><span><b>${x.dias}</b> ${x.dias===1?'día':'días'}</span><span><b>≈ ${x.min}</b> min</span><button class="btn btn-sec" type="button" data-a="cargar">Usar</button></div></article>`;
/* las series de cada músculo a la semana, sobre la franja recomendada para quien entrena así (la misma cuenta que el editor) */
const barrasVol=(cfg,a)=>GRUPOS.map(g=>{const v=a.vol[g],[lo,hi]=rangoGrupo(cfg,g),max=Math.max(hi*1.4,24),est=v<lo?'bajo':v>hi?'alto':'';
  return `<div class="vol"><span>${g}</span><span class="pista"><span class="rango" style="left:${lo/max*100}%;width:${(hi-lo)/max*100}%"></span><span class="relleno ${est}" style="width:${Math.min(v/max,1)*100}%"></span></span><b>${fmt(v,v%1?1:0)}</b></div>`}).join('');
/* subir de repeticiones y, al llegar arriba, de peso: con los números del primer ejercicio de la rutina */
function htmlProgreso(r,pe){
  const e=CATID[pe.id],[lo,hi]=pe.reps,n=Math.min(5,hi-lo+1),l=Array.from({length:n},(_,i)=>Math.round(lo+(hi-lo)*i/(n-1))),con=conPeso(e);
  return `<section class="baja det-prog" data-guia="Cómo progresar"><div class="det-par"><div><h2>Cómo progresar</h2><p class="det-d">${con?'Empieza con un peso que te cueste en las últimas repeticiones. Suma una más cuando puedas y, al llegar arriba en todas las series, sube el peso.':'Suma una repetición cuando puedas y, al llegar arriba en todas las series, pasa a una variante más difícil.'}</p></div>
    <figure class="prog"><figcaption>${esc(e.n)}</figcaption><ol>${l.map(x=>`<li style="--h:${(x/hi).toFixed(3)}"><b>${pe.series} × ${x}</b><i></i></li>`).join('')}<li class="sube" style="--h:${(lo/hi).toFixed(3)}"><b>${con?'Más peso':'Más difícil'}</b><i></i></li></ol></figure></div></section>`}
let rutPedida=null;
function pintarPedido(){
  const caja=$('#rtRes');if(!caja)return;const hay=hayPedido(),q=pedido.trim();
  ponRutIr();caja.hidden=!hay;$('#rutNo').textContent='';
  {const b=$('#salaRut .mas-abajo'),n=b.firstChild,x=hay?'Tu rutina':'Plantillas';b.dataset.baja=hay?'#rtRes':'#rtPlan';if(b.dataset.va!==x){b.dataset.va=x;n.data=x}}
  if(!hay){rutPedida=null;caja.innerHTML='';pintarParecidas();return}
  const {r,pl,c,dep}=rutinaPedida(),a=analizar(r);rutPedida=r;
  const sel=(g,ops,l)=>`<select data-g="${g}" aria-label="${l}">${ops.map(([v,n])=>`<option value="${v}"${String(v)===String(c[g])?' selected':''}>${n}</option>`).join('')}</select>`;
  const quita=(g,v,t)=>`<button type="button" data-quita="${g}" data-v="${v}">${t}<i aria-hidden="true">×</i></button>`;
  const F=FOCOS[c.foco],rg=r.dias.flatMap(d=>d.tiempos?[]:d.ejs).filter(x=>!x.seg&&x.reps[0]!==x.reps[1]),pe=rg.find(x=>conPeso(CATID[x.id]))||rg[0];
  const extra=[...c.prioridad.map(g=>quita('prioridad',g,`Más ${g.toLowerCase()}`))].join('');
  const diasSel=sel('dias',(dep?[1,2,3,4]:[1,2,3,4,5,6]).map(n=>[n,n===1?'1 día':n+' días']),'Días por semana'),varias=c.molestias.length>1;
  const mol=`<span class="fj"><select data-g="molestias" aria-label="Si te molesta algo">${varias?`<option value="varias" selected>Me molesta: ${c.molestias.map(m=>MOLESTIAS[m].toLowerCase()).join(', ')}</option>`:''}${Object.entries(FRASE_MOL).map(([v,n])=>`<option value="${v}"${!varias&&v===(c.molestias[0]||'')?' selected':''}>${n}</option>`).join('')}</select>.</span>`;
  caja.innerHTML=`<h2 class="rt-nom" id="h-rt" tabindex="-1">${pl?esc(pl.n):dep?`Fuerza para ${nomDep(dep.id)}`:'Tu rutina'}</h2>`+(pl?`<p class="rt-sub">${esc(pl.d)}</p>`:dep?`<p class="frase"><span>Quiero fuerza para</span> <span class="fj">${sel('deporte',ATL.deportes.map(d=>[d.id,d.n]),'Tu deporte')},</span> <span class="fj">${sel('material',Object.entries(FRASE_MAT),'Dónde y con qué')},</span> ${diasSel} <span>a la semana.</span> <span class="fj">${sel('nivel',Object.entries(FRASE_NIV),'Cuánto llevas entrenando')}.</span> ${mol}</p>`:F?`<p class="frase"><span>Quiero entrenar</span> ${sel('foco',Object.entries(FOCOS).map(([k,f])=>[k,minusIdioma(f.n)]),'Qué zona')} <span class="fj">${sel('material',Object.entries(FRASE_MAT),'Dónde y con qué')},</span> ${diasSel} <span>a la semana,</span> ${sel('minutos',MINUTOS.map(n=>[n,n+' minutos']),'Minutos por sesión')} <span>cada día.</span> <span class="fj">${sel('nivel',Object.entries(FRASE_NIV),'Cuánto llevas entrenando')}.</span> ${mol}</p>`:`<p class="frase"><span>Quiero</span> ${sel('objetivo',Object.entries(FRASE_OBJ),'Qué buscas')} <span class="fj">${sel('material',Object.entries(FRASE_MAT),'Dónde y con qué')},</span> ${diasSel} <span>a la semana,</span> ${sel('minutos',MINUTOS.map(n=>[n,n+' minutos']),'Minutos por sesión')} <span>cada día.</span> <span class="fj">${sel('nivel',Object.entries(FRASE_NIV),'Cuánto llevas entrenando')}.</span> ${mol}</p>`)+
    (c.embarazo?'<p class="rt-ojo">En el embarazo, enséñasela antes a tu matrona o a tu ginecólogo.</p>':'')+(extra&&!pl?`<div class="rt-extra">${extra}</div>`:'')+
    `<div class="rt-acc"><button type="button" class="btn btn-pri" data-a="guardar">Guardar rutina</button><button type="button" class="btn btn-sec" data-a="editar">Cambiar ejercicios</button><button type="button" class="discreto" data-a="enviar">Compartir</button>${pl||dep?'':`<button type="button" class="discreto" data-a="otra">Otra versión</button><button type="button" class="discreto" data-a="pasos">Más ajustes</button>`}</div>
    ${pe?`<p class="nota rt-lee">${repsTxt(pe)} son ${pe.series} series de ${pe.reps[0]} a ${pe.reps[1]} repeticiones${!c.embarazo&&r.dias.some(d=>d.ejs.some(x=>conPeso(CATID[x.id])))?c.nivel==='princ'||pl?'. Elige un peso con el que te cuesten las últimas repeticiones':`, parando ${pe.rir===1?'una':pe.rir||2} antes de no poder más (RIR ${pe.rir||2})`:''}.</p>`:''}
    ${dep?`<p class="nota rt-lee">${dep.club} ${dep.semana}</p>`:''}
    ${c.molestias.length&&!pl?`<p class="nota rt-lee">${c.molestias.map(m=>SIN_ESO[m]).join(' ')}</p>`:''}
    ${htmlDiasRutina(r,!pl&&!(F&&c.dias===1),pl?3:2)}
    <p class="nota rt-ojo2">${r.dias.every(d=>d.tiempos)?'Al entrenar, la web lleva el reloj y te avisa de cuándo empezar y cuándo parar.':`${(c.molestias.length||c.embarazo)&&!pl?'Si algo te duele, para y consúltalo con tu médico o fisio. ':''}<a href="aprende/calentamiento-general/">Calienta cinco minutos</a> antes.${c.embarazo?'':` Cuando completes todas las series con las repeticiones más altas, ${r.dias.some(d=>d.ejs.some(x=>conPeso(CATID[x.id])))?'sube el peso':'pasa a una variante más difícil'}.`}`}</p>`+
    (a.series>0&&!r.dias.every(d=>d.tiempos)&&!F?`<section class="baja det-vol" data-guia="Por músculo"><div class="det-par"><div class="det-fig2">${mapaSVG({valores:valoresDeGrupos(a.vol,rangoGrupo(r.cfg||c,'Pecho')[1]||16),titulo:'Músculos que trabaja la semana'})}</div><div><h2>Series por músculo</h2><p class="det-d">En una semana. La franja marca lo recomendable para tu nivel.</p><div class="vol-lista">${barrasVol(r.cfg||c,a)}</div></div></div></section>`:'')+
    (pe&&!c.embarazo?htmlProgreso(r,pe):'');
  pintarParecidas();
}
/* quien no sabe qué escribir contesta cinco preguntas y llega al mismo sitio */
function abrirPasos(){E.asistente=Object.assign({},CFG_DEF,cfgPedido(),{paso:0});pasosAbiertos=true;guardar();pintarRutinas();scrollTo({top:0,behavior:'auto'})}
let catIni='';   /* el tipo elegido en las losas de la primera pantalla */
function pintarParecidas(){
  const s=$('#rtPlan');if(!s)return;const hay=hayPedido(),c=cfgPedido();s.hidden=!!c.embarazo;
  const l=hay?planesParecidos(c,pedido).filter(x=>(x.p.cat!=='Boxeo'||/bo[xk]/i.test(pedido))&&x.p.id!==(rutPedida&&rutPedida.origen&&PLANES.find(p=>p.n===rutPedida.nombre)?.id)).slice(0,3):catIni?PLANES.map(p=>({p,x:datosPlan(p)})).filter(({p,x})=>deCat(p,x,catIni)).slice(0,6):['w_inicio','w_ul4','w_manc3','w_gluteo3','w_bw','a_boxeo_iniciacion'].map(id=>PLANES.find(p=>p.id===id)).filter(Boolean).map(p=>({p,x:datosPlan(p)}));
  $('#h-plan').textContent=hay?'Plantillas parecidas':'Plantillas';
  $('.planes',s).innerHTML=l.map(({p,x})=>filaPlan(p,x,3)).join('');
  const f=$('.losas',s);f.hidden=hay;marcaLosas(f,catIni);
  const n=!hay&&catIni?PLANES.filter(p=>deCat(p,datosPlan(p),catIni)).length:PLANES.length,b=$('[data-a="planes"]',s);b.hidden=n<=l.length;b.textContent=`Ver las ${n} plantillas`;
}
function pintarPide(){
  const mias=E.rutinas.slice(-3).reverse();
  RC().innerHTML=`<section id="rtRes" class="rt baja det det-rut" data-guia="Tu rutina" aria-labelledby="h-rt" hidden></section>
    ${mias.length?`<section class="baja" id="rtMias" data-guia="Mis rutinas"><h2>Tus rutinas</h2><div class="rt-filas">${mias.map(r=>`<button type="button" data-mia="${r.id}"><b>${esc(r.nombre)}</b><span>${r.dias.length} ${r.dias.length===1?'día':'días'}</span><em>Entrenar</em></button>`).join('')}</div></section>`:''}
    <section class="baja" id="rtPlan" data-guia="Plantillas" aria-labelledby="h-plan"><h2 id="h-plan">Plantillas</h2>${losas(LOSAS_PLAN,catIni,'Tipo de rutina')}<div class="planes"></div><div class="al-pie"><span></span><button type="button" class="btn btn-sec" data-a="planes">Ver las ${PLANES.length} plantillas</button></div></section>
    <section class="baja rt-otra" data-guia="Otras formas"><div><h2>¿Ya tienes una rutina?</h2><p>Pégala como la tengas escrita y la convertimos en días y ejercicios.</p><button type="button" class="btn btn-sec" data-a="pegar">Pegar mi rutina</button></div><div><h2>¿No sabes qué pedir?</h2><p>Cinco preguntas cortas y te la hacemos.</p><button type="button" class="btn btn-sec" data-a="pasos">Prefiero que me preguntes</button></div></section>`;
  pintarPedido();
  RC().onchange=e=>{const s=e.target;if(s.dataset.g){const v=s.value;if(v==='varias')return;ponerPedido(s.dataset.g,s.dataset.g==='molestias'?(v?[v]:[]):/dias|minutos/.test(s.dataset.g)?+v:v);$(`#rtRes [data-g="${s.dataset.g}"]`)?.focus({preventScroll:true})}
    else if(s.dataset.diaSem){const c=cfgPedido(),d=[...c.diasSel].sort((a,b)=>a-b),i=+s.dataset.diaSem,v=+s.value,j=d.indexOf(v);if(j>=0)d[j]=d[i];d[i]=v;aMano.dias=c.dias;aMano.diasSel=[...new Set(d)].sort((a,b)=>a-b);guardarLS('pedidoMano',aMano);pintarPedido()}};
  RC().onclick=e=>{
    const f=e.target.closest('[data-ficha]');if(f){abrirFicha(f.dataset.ficha);return}
    const fr=e.target.closest('[data-fr]');if(fr){catIni=catIni===fr.dataset.fr?'':fr.dataset.fr;pintarParecidas();if(catIni)bajaA($('#rtPlan .planes'));return}
    const mia=e.target.closest('[data-mia]');if(mia){E.activa=mia.dataset.mia;guardar();irSub('entrenar');return}
    const x=e.target.closest('[data-quita]');if(x){const k=x.dataset.quita;ponerPedido(k,cfgPedido()[k].filter(v=>v!==x.dataset.v));return}
    const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    const pl=PLANES.find(p=>p.id===b.closest('[data-p]')?.dataset.p);
    if(pl){a==='ver'?verPlan(pl):cargarPlan(pl);return}
    if(a==='guardar'&&rutPedida){const r=rutPedida;E.rutinas.push(r);E.activa=r.id;guardar();escribirPedido('');$('#rutQ').value='';toast('Rutina guardada. Pulsa «Entrenar» en el día que toque');irSub('mis');scrollTo({top:0,behavior:'auto'})}
    if(a==='editar'&&rutPedida){E.borrador=rutPedida;E.editandoId=null;guardar();irSub('crear');scrollTo({top:0,behavior:'auto'})}
    if(a==='enviar'&&rutPedida)enviarRutina(rutPedida);
    if(a==='otra'){versionRut++;pintarPedido();toast('Mismos días, otros ejercicios')}
    if(a==='pasos')abrirPasos();
    if(a==='planes'){catPlan=!hayPedido()&&catIni||'Todos';guardarLS('catPlan',catPlan)}
    if(a==='planes'||a==='pegar'){irSub(a);scrollTo({top:0,behavior:'auto'})}
  };
}
const ponRutIr=()=>{const v=$('#rutQ').value;$('#rutX').hidden=!v;$('#rutIr').hidden=!v.trim()};
/* Intro o la flecha: si se entiende, la página baja a la rutina; si no, se dice aquí mismo qué falta */
function bajaRut(){
  const i=$('#rutQ');if(!i.value.trim())return;
  if(!hayPedido()){$('#rutNo').innerHTML='<b>Todavía no sé qué quieres.</b> <span>Dime qué buscas, cuántos días o dónde entrenas: «ganar fuerza», «3 días», «en casa».</span> <button type="button" class="discreto">Prefiero que me preguntes</button>';return}
  i.blur();setTimeout(()=>bajarA('#rtRes'),matchMedia('(pointer:coarse)').matches?160:40)}
$('#rutNo').onclick=e=>{if(e.target.closest('button'))abrirPasos()};
{const i=$('#rutQ');i.value=pedido;let t;
  i.addEventListener('focus',()=>['frente','espalda'].forEach(c=>{new Image().src=`assets/cuerpo/p/${c}.webp`}),{once:true});   // las estatuas de cada día, antes de que hagan falta
  const lee=()=>{clearTimeout(t);escribirPedido(i.value);pintarPedido()};
  i.addEventListener('input',()=>{ponRutIr();$('#rutNo').textContent='';clearTimeout(t);t=setTimeout(lee,140)});
  i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();lee();bajaRut()}else if(e.key==='Escape'&&i.value){e.preventDefault();i.value='';lee()}});
  $('#rutIr').onclick=()=>{lee();bajaRut()};
  /* una rutina entera pegada en el campo (varias líneas) va a «Pegar mi rutina», ya leída */
  i.addEventListener('paste',e=>{const x=e.clipboardData?.getData('text')||'';if(x.trim().split(/\n/).length>2||x.includes('NEFRALIS_RUTINA_V1/')){e.preventDefault();textoPegar=x;guardarLS('textoPegar',x);irSub('pegar')}});
  $('#rutX').onclick=()=>{i.value='';lee();i.focus()};
}
