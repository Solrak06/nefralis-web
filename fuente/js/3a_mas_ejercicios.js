/* ═════════════ Ejercicios extra de la web y fichas técnicas ampliadas ═════════════
   Los extra NO están en el catálogo de la app: al pasarlos a la app se crean como
   ejercicios propios (CatalogoId vacío), con su músculo y su tipo. */
Object.assign(MATERIAL,{BANDA:'Goma elástica',SUSPENSION:'TRX o anillas',FITBALL:'Fitball',CARDIO:'Máquina de cardio',DISCO:'Disco',BALON:'Balón medicinal',SACO:'Saco de arena',DESLIZ:'Deslizadores',STEP:'Step',RODILLO:'Rodillo de espuma'});
const EXTRA_EJ=[
 // core
 ['plancha_lateral','Plancha lateral','Abdominales','PESO_CORPORAL','ISOMETRICO','core','De lado, apoyado en el antebrazo, con el cuerpo en línea recta de la cabeza a los pies.'],
 ['pallof_press','Press Pallof','Abdominales','POLEA','PESO_REPS','core','De pie y de lado a la polea, empuja el agarre al frente sin dejar que el tronco gire.'],
 ['dead_bug','Bicho muerto','Abdominales','PESO_CORPORAL','SOLO_REPS','core','Boca arriba, brazos al techo y rodillas a 90°. Estira brazo y pierna contrarios sin despegar la zona lumbar.'],
 ['bird_dog','Bird dog','Lumbar','PESO_CORPORAL','SOLO_REPS','core','A cuatro patas, estira brazo y pierna contrarios manteniendo la pelvis quieta.'],
 ['russian_twist','Giro ruso','Abdominales','PESO_CORPORAL','SOLO_REPS','core','Sentado con el tronco inclinado atrás, gira de un lado a otro controlando el movimiento.'],
 ['hollow_hold','Hollow hold','Abdominales','PESO_CORPORAL','ISOMETRICO','core','Boca arriba, lumbar pegada al suelo, piernas y hombros despegados en forma de barca.'],
 ['elevacion_rodillas_colgado','Elevación de rodillas colgado','Abdominales','PESO_CORPORAL','SOLO_REPS','core','Colgado de la barra, sube las rodillas hacia el pecho enrollando la pelvis, sin balanceo.'],
 ['crunch_bicicleta','Crunch bicicleta','Abdominales','PESO_CORPORAL','SOLO_REPS','core','Boca arriba, lleva codo hacia la rodilla contraria alternando, sin tirar del cuello.'],
 ['superman','Superman','Lumbar','PESO_CORPORAL','SOLO_REPS','lumbar','Boca abajo, despega brazos y piernas a la vez unos segundos y baja controlado.'],
 // carga, agarre y cuello
 ['paseo_granjero','Paseo del granjero','Antebrazos','MANCUERNAS','ISOMETRICO','carga','Camina erguido con una carga pesada en cada mano, hombros abajo y pasos cortos.'],
 ['paseo_maleta','Paseo con maleta','Abdominales','MANCUERNAS','ISOMETRICO','carga','Camina con peso en una sola mano sin inclinarte hacia ese lado.'],
 ['colgarse_barra','Colgarse de la barra','Antebrazos','PESO_CORPORAL','ISOMETRICO','carga','Cuelga de la barra con los brazos estirados y los hombros activos el máximo tiempo posible.'],
 ['wrist_roller','Rodillo de muñeca','Antebrazos','OTRO','SOLO_REPS','antebrazo','Enrolla y desenrolla la cuerda con un disco colgado girando las muñecas.'],
 ['flexion_cuello_disco','Flexión de cuello con disco','Cuello','DISCO','PESO_REPS','cuello','Tumbado boca arriba con la cabeza fuera del banco y un disco ligero en la frente, lleva la barbilla al pecho.'],
 ['extension_cuello_disco','Extensión de cuello con disco','Cuello','DISCO','PESO_REPS','cuello','Tumbado boca abajo con la cabeza fuera del banco y un disco ligero en la nuca, lleva la cabeza atrás sin forzar.'],
 ['isometrico_cuello','Isométrico de cuello con la mano','Cuello','PESO_CORPORAL','ISOMETRICO','cuello','Empuja la cabeza contra tu mano en cada dirección sin dejar que se mueva.'],
 ['y_raise','Elevación en Y','Hombros','MANCUERNAS','PESO_REPS','pajaro_posterior','Tumbado boca abajo en banco inclinado, sube los brazos en forma de Y con poco peso.'],
 // pierna y cadera
 ['sentadilla_peso_corporal','Sentadilla sin peso','Cuádriceps','PESO_CORPORAL','SOLO_REPS','sentadilla','Sentadilla con el propio peso, talones en el suelo y el pecho alto.'],
 ['sentadilla_sumo_mancuerna','Sentadilla sumo con mancuerna','Aductores','MANCUERNAS','PESO_REPS','sentadilla','Pies muy abiertos y puntas fuera, baja con una mancuerna colgando entre las piernas.'],
 ['sentadilla_cossack','Sentadilla cosaca','Aductores','PESO_CORPORAL','SOLO_REPS','zancada','Piernas muy abiertas, baja hacia un lado con la otra pierna estirada y la punta hacia arriba.'],
 ['elevacion_tibial','Elevación de tibial','Gemelos','PESO_CORPORAL','SOLO_REPS','gemelos','Espalda en la pared y talones adelantados, levanta las puntas de los pies todo lo posible.'],
 ['plancha_copenhague','Plancha Copenhague','Aductores','PESO_CORPORAL','ISOMETRICO','abductor','Plancha lateral con la pierna de arriba apoyada en un banco; la de abajo cuelga.'],
 ['frog_pump','Frog pump','Glúteos','PESO_CORPORAL','SOLO_REPS','hip_thrust_familia','Boca arriba con las plantas juntas y las rodillas abiertas, sube la cadera apretando glúteo.'],
 ['puente_gluteo_suelo','Puente de glúteo','Glúteos','PESO_CORPORAL','SOLO_REPS','hip_thrust_familia','Boca arriba, rodillas dobladas, sube la cadera hasta alinear rodillas, cadera y hombros.'],
 ['abduccion_banda','Abducción con goma','Abductores','BANDA','SOLO_REPS','abductor','Con una goma sobre las rodillas, ábrelas contra la resistencia, de pie, sentado o tumbado.'],
 // cardio y acondicionamiento (por tiempo)
 ['remo_ergometro','Remo ergómetro','Espalda','CARDIO','ISOMETRICO','conditioning','Piernas, tronco y brazos en ese orden al tirar; al volver, al revés. Ritmo constante.'],
 ['bici_estatica','Bicicleta estática','Cuádriceps','CARDIO','ISOMETRICO','conditioning','Sillín a la altura de la cadera; cadencia estable o intervalos.'],
 ['cinta_inclinada','Caminar en cinta inclinada','Gemelos','CARDIO','ISOMETRICO','conditioning','Camina con pendiente sin agarrarte a la barandilla.'],
 ['battle_ropes','Cuerdas de batalla','Hombros','OTRO','ISOMETRICO','conditioning','Ondas alternas o simultáneas con las cuerdas, rodillas flexionadas y tronco firme.'],
 ['empuje_trineo','Empuje de trineo','Cuádriceps','OTRO','ISOMETRICO','conditioning','Brazos estirados contra el trineo, cuerpo inclinado y pasos cortos y potentes.'],
 ['saltos_tijera','Saltos de tijera','Gemelos','PESO_CORPORAL','ISOMETRICO','conditioning','Abre y cierra brazos y piernas a la vez con saltos ligeros.']
];
/* v8.2: los que ya trae el catálogo ampliado de la app no se duplican; su id antiguo queda como alias (rutinas guardadas) */
const YA_ESTA={colgarse_barra:'colgado_barra',wrist_roller:'rodillo_muneca',battle_ropes:'cuerdas_batida',empuje_trineo:'trineo_empuje',bici_estatica:'bicicleta_estatica',elevacion_tibial:'tibial',plancha_copenhague:'aductor_copenhague',y_raise:'elevaciones_y'};
EXTRA_EJ.concat(MAS_EJ).forEach(([id,n,m,eq,t,f,d])=>{const ya=CATID[id]||CATID[YA_ESTA[id]]||CAT.find(e=>norm(e.n)===norm(n));if(ya){CATID['w_'+id]=ya;return}const e={id:'w_'+id,n,m,eq,t,f,d,web:true};CAT.push(e);CATID[e.id]=e});
/* los que piden una barra fija, y dónde entran los nuevos al hacer una rutina: siempre por delante de los que van sin peso */
'dominadas_escapulares dominadas_arquero dominadas_comando front_lever back_lever muscle_up dominadas_explosivas dominadas_l dominadas_mecanografo dominada_isometrica colgarse_una_mano rodillas_colgado_giro limpiaparabrisas_colgado bandera_humana est_dorsal_colgado'.split(' ').forEach(id=>BARRA_FIJA.add('w_'+id));
Object.entries({
 sentadilla:'sentadilla_banda sentadilla_miniband sentadilla_frontal_banda sentadilla_frontal_kettlebell sentadilla_trx sentadilla_una_pierna_trx',
 prensa:'prensa_banda zancada_banda sentadilla_una_pierna_trx bulgara_trx bulgara_pc zancada_atras',
 bisagra:'peso_muerto_rumano_banda buenos_dias_banda peso_muerto_una_pierna_kettlebell peso_muerto_una_pierna_banda curl_femoral_trx puente_trx',
 bisagra_p:'sumo_kettlebell peso_muerto_banda peso_muerto_rumano_banda curl_femoral_trx',
 unilateral:'zancada_pase_kettlebell zancada_atras_kettlebell zancada_banda bulgara_banda zancada_trx bulgara_trx bulgara_pc subida_silla',
 ext_cuad:'extension_cuad_banda sentadilla_una_pierna_trx',
 curl_femoral:'curl_femoral_banda curl_femoral_trx curl_femoral_toalla',
 gluteo:'hip_thrust_kettlebell hip_thrust_banda pull_through_banda puente_gluteo_miniband puente_trx',
 gluteo2:'hip_thrust_rana_mancuerna patada_gluteo_banda hidrante_miniband monster_walk puente_trx patada_burro puente_marcha',
 abduccion:'paso_lateral_banda abduccion_banda abduccion_sentado_banda abduccion_trx almeja_banda elevacion_pierna_lateral hidrante',
 gemelos:'gemelos_kettlebell gemelos_banda gemelos_escalon gemelos_una_pierna_pc',
 press_h:'press_suelo_kettlebell press_pecho_banda press_una_mano_banda flexiones_banda flexiones_trx',
 press_inc:'press_inclinado_banda flexiones_trx',
 pecho2:'aperturas_banda press_pecho_banda aperturas_trx',
 aperturas:'aperturas_banda aperturas_trx',
 press_v:'push_press_kettlebell cargada_press_kettlebell press_militar_banda',
 lateral:'elevacion_lateral_banda elevacion_frontal_banda y_trx',
 posterior:'face_pull_banda pull_apart pajaro_banda remo_abierto_trx face_pull_trx y_trx angel_suelo',
 jalon:'jalon_banda jalon_brazos_rectos_banda dominada_anillas remo_una_mano_trx',
 remo:'remo_alto_banda remo_sentado_banda remo_inclinado_banda remo_trx',
 remo2:'remo_una_mano_banda remo_inclinado_banda remo_una_mano_trx remo_trx',
 biceps:'curl_kettlebell curl_banda curl_trx',biceps2:'curl_martillo_banda curl_concentrado_banda curl_martillo_trx',
 triceps:'triceps_kettlebell extension_triceps_banda triceps_trx fondos_silla',triceps2:'triceps_nuca_banda patada_triceps_banda triceps_trx',
 trapecio:'encogimientos_banda',
 abdomen:'giro_ruso_kettlebell crunch_banda crunch_inverso_banda rodillas_trx pica_trx',core2:'arrastre_kettlebell paseo_maleta_kettlebell pallof_banda bicho_muerto_banda lenador_banda plancha_trx'
}).forEach(([k,l])=>{const s=SLOT[k],i=s.findIndex(id=>CATID[id]?.eq==='PESO_CORPORAL');s.splice(i<0?s.length:i,0,...l.split(' ').map(id=>'w_'+id))});
/* sin material: más donde elegir, detrás de los de siempre */
Object.entries({sentadilla:'sentadilla_sumo_pc sentadilla_pausa_pc',unilateral:'zancada_lateral_pc zancada_reverencia',bisagra:'peso_muerto_una_pierna_pc',curl_femoral:'puente_talones_lejos',gluteo2:'patada_atras_pie',triceps2:'flexiones_triceps_rodillas',biceps:'curl_toalla_pierna',press_h:'flexiones_rodillas flexiones_lentas flexiones_pausa flexiones_manos_despegadas',press_inc:'flexiones_spiderman',pecho2:'flexiones_abiertas',press_v:'flexiones_hindues',remo:'remo_mesa',remo2:'remo_mesa',posterior:'angel_suelo',abdomen:'tijeras limpiaparabrisas crunch_piernas_arriba bicicleta_aire',core2:'plancha_oso plancha_rodillas crunch_talones plancha_arriba_abajo plancha_lateral_cadera',cardio:'rodillas_arriba patinador talones_gluteo marcha_sitio'})
  .forEach(([k,l])=>SLOT[k].push(...l.split(' ').map(id=>'w_'+id).filter(id=>!SLOT[k].includes(id))));
'dominada_anillas pica_trx sentadilla_una_pierna_trx bulgara_trx cargada_press_kettlebell flexiones_lentas flexiones_spiderman flexiones_hindues limpiaparabrisas plancha_arriba_abajo flexiones_banda flexiones_pausa flexiones_manos_despegadas peso_muerto_una_pierna_kettlebell peso_muerto_una_pierna_banda bulgara_banda arrastre_kettlebell muscle_up muscle_up_anillas dominadas_explosivas dominadas_l dominadas_mecanografo colgarse_una_mano bandera_humana limpiaparabrisas_colgado cuervo paseo_pared pica_elevada flexiones_esfinge flexiones_nudillos flexiones_anillas flexiones_una_mano_trx aguante_anillas sentadilla_patinador sentadilla_silla_una_pierna extension_rodilla_nordica hip_thrust_una_pierna_pc devil_press cluster_mancuernas press_invertido_kettlebell arm_bar_kettlebell swing_doble_kettlebell sentadilla_encima_kettlebell push_press_kettlebell puente_completo pil_teaser salto_profundidad subir_cuerda yoga_guerrero_3 yoga_media_luna'.split(' ').forEach(id=>DIFICIL.princ.add('w_'+id));
EVITAR.rodilla.push('saltos_tijera','mountain_climbers','burpees',...'zancada_banda extension_cuad_banda bulgara_trx bulgara_pc sentadilla_una_pierna_trx zancada_atras zancada_pase_kettlebell subida_silla patinador sentadilla_salto zancada_salto rodillas_arriba'.split(' ').map(id=>'w_'+id));
/* sin banco, los fondos son en una silla (y al revés): «Mancuernas, sin banco» no puede traer «Fondos en banco» */
Object.entries(MATERIALES).forEach(([k,m])=>{const no=['gym','barra','manc'].includes(k)?['w_fondos_silla']:['fondos_banco','fondos_banco_pies_elevados'],ok=m.ok;m.ok=e=>!no.includes(e.id)&&ok(e)});
/* lo nuevo de la fase 3 que carga cada zona, por cómo es el gesto */
CAT.forEach(e=>{if(!e.web)return;const i=e.id;if(e.f!=='estiramiento'&&/salto|zancada|bulgara|burpee|_step$|^w_step|patinador|patinar|bajada_escalon|subida_|pulsos|una_pierna$|nordica|cuestas|fartlek|pies_rapidos|desplazamiento|guerrero_[12]|yoga_silla|devil|cluster/.test(i)&&!/peso_muerto|equilibrio|hip_thrust|curl_femoral|gemelos/.test(i))EVITAR.rodilla.push(i);
  if(/swing_|_saco|saco_|golpe_lateral|lanzamiento_|maza|paseo_piedra|pil_roll_up|pil_cisne|puente_completo|camello|perro_arriba|boca_abajo|extension_lumbar|hiperext|devil|cluster|pull_through|remo_doble|remo_disco/.test(i))EVITAR.lumbar.push(i);
  if(/muscle_up|cuervo|paseo_pared|pica_|push_press|press_saco|press_disco_hombro|press_w_|esfinge|dominadas_|colgarse|colgado|devil|cluster|puente_completo|encima|disco_arriba|bandera|aguante_anillas|subir_cuerda|maza|press_doble_k|press_invertido/.test(i))EVITAR.hombro.push(i);
  if(/cuervo|paseo_pared|puente_completo|perro_arriba|flexiones_(una_mano|escalon|t$|pausa|manos|toque|esfinge)|press_invertido|apretar_pinza/.test(i))EVITAR.muneca.push(i)});
'remo_foca_mancuernas press_apretado_manc press_alterno_manc curl_femoral_mancuerna'.split(' ').forEach(id=>CON_BANCO.add('w_'+id));BANCO_GYM.add('w_salto_profundidad');
EVITAR.hombro.push('w_fondos_silla','w_flexiones_hindues','w_dominada_anillas','w_pica_trx');
EVITAR.lumbar.push('w_buenos_dias_banda','w_peso_muerto_banda');
/* y todo lo que se llame igual, para que «sin peso muerto» sea verdad con cualquier material */
{const CARGA={lumbar:/peso muerto|buenos días|swing|hiperextensi|superman|burpee|giro ruso/i,rodilla:/zancada|con salto|^saltos? |sentadilla (búlgara|a una pierna|sissy|cossack)|burpee|subir escaleras/i,hombro:/fondos|mentón|tras nuca|press militar con barra/i,codo:/press francés|press cerrado|^curl con barra/i,muneca:/curl de muñeca|^curl con barra|^press banca con barra/i};
  CAT.forEach(e=>{if(!e.propio)Object.entries(CARGA).forEach(([k,re])=>{if(re.test(e.n)&&!EVITAR[k].includes(e.id))EVITAR[k].push(e.id)})})}

/* fichas técnicas escritas para la web (la app tiene diez; estas amplían) */
const FICHAS_WEB={
 peso_muerto_rumano:[['Barra en las manos, de pie, rodillas ligeramente dobladas.','Escápulas atrás y abdomen firme.'],['Lleva la cadera atrás mientras la barra baja rozando los muslos.','Baja hasta notar el estiramiento del femoral, sin redondear la espalda.','Sube empujando la cadera al frente.'],['Doblar las rodillas como en una sentadilla.','Separar la barra de las piernas.','Bajar más de lo que permite una espalda neutra.']],
 sentadilla_bulgara:[['Empeine de la pierna trasera sobre un banco.','Pie delantero lo bastante adelantado para que la rodilla no se vaya muy por delante.'],['Baja en vertical hasta que la rodilla trasera casi toque el suelo.','Empuja con todo el pie delantero.','Inclinar un poco el tronco carga más el glúteo.'],['Rebotar abajo.','Que la rodilla delantera se meta hacia dentro.','Empujar con la pierna de atrás.']],
 press_inclinado_mancuernas:[['Banco a 30–45°.','Escápulas juntas y pies firmes.'],['Baja las mancuernas a la altura de la parte alta del pecho.','Codos a unos 45–60° del tronco.','Sube sin chocarlas arriba.'],['Inclinar demasiado el banco y convertirlo en press de hombro.','Separar las escápulas: tienen que seguir juntas.','Bajar sin control.']],
 press_hombro_mancuernas:[['Sentado o de pie con el abdomen firme.','Mancuernas a la altura de los hombros, palmas al frente o neutras.'],['Empuja hacia arriba hasta casi estirar los codos.','Baja controlado hasta la altura de las orejas o un poco más.'],['Arquear mucho la zona lumbar.','Bajar solo unos centímetros.','Dejar que los codos se vayan muy atrás.']],
 elevaciones_laterales:[['De pie, mancuernas a los lados, ligera flexión de codo.','Tronco un poco inclinado al frente.'],['Sube los brazos hacia los lados hasta la altura del hombro.','Piensa en llevar las mancuernas lejos, no arriba.','Baja despacio.'],['Balancear el cuerpo para subir.','Encoger los hombros hacia las orejas.','Usar demasiado peso y acortar el recorrido.']],
 face_pulls:[['Polea a la altura de la cara con cuerda.','Un paso atrás con los brazos estirados.'],['Tira de la cuerda hacia la cara separando las manos.','Termina con los codos altos y las manos a la altura de las orejas.','Aprieta un segundo atrás.'],['Tirar con la espalda baja.','Bajar los codos y convertirlo en un remo.','Peso que obliga a dar tirones.']],
 jalon_pecho_polea:[['Muslos bien sujetos bajo los rodillos.','Agarre algo más ancho que los hombros.'],['Baja la barra hacia la parte alta del pecho llevando los codos abajo.','Pecho alto, tronco apenas inclinado atrás.','Sube controlado hasta estirar los brazos.'],['Tirar con el impulso del tronco.','Llevar la barra detrás de la nuca.','Recorrido corto arriba.']],
 remo_bajo_polea:[['Pies apoyados y rodillas ligeramente dobladas.','Espalda neutra y pecho alto.'],['Tira del agarre hacia el abdomen juntando escápulas.','Codos pegados y hacia atrás.','Vuelve estirando los brazos sin encorvarte.'],['Balancear el tronco adelante y atrás.','Encoger los hombros.','Tirar solo con los brazos.']],
 remo_mancuerna_unilateral:[['Mano y rodilla del mismo lado sobre el banco.','Espalda plana, paralela al suelo.'],['Sube la mancuerna hacia la cadera, no hacia el hombro.','Codo cerca del cuerpo.','Baja estirando del todo.'],['Girar el tronco para subir.','Redondear la espalda.','Tirar hacia el pecho con el codo abierto.']],
 fondos_paralelas:[['Brazos estirados en las paralelas, hombros abajo.','Ligera inclinación del tronco al frente.'],['Baja hasta que los hombros queden a la altura de los codos o un poco más abajo.','Sube empujando hasta estirar los brazos.'],['Bajar tanto que el hombro se adelante y duela.','Encoger los hombros.','Balancear las piernas.']],
 extension_triceps_polea:[['Polea alta con cuerda o barra.','Codos pegados a los costados.'],['Estira los codos hasta abajo del todo.','Separa la cuerda al final.','Sube hasta unos 90° sin mover los codos.'],['Mover los codos adelante y atrás.','Echar el cuerpo encima del peso.','Recorrido muy corto.']],
 extension_triceps_overhead:[['Mancuerna o polea por encima de la cabeza.','Abdomen firme para no arquear la espalda.'],['Baja el peso detrás de la cabeza doblando los codos.','Estira hasta arriba sin abrir los codos en exceso.'],['Arquear la zona lumbar.','Abrir mucho los codos.','Bajar poco: el estiramiento es lo que la hace útil.']],
 curl_martillo:[['De pie, una mancuerna en cada mano y las palmas enfrentadas.','Codos junto al cuerpo.'],['Sube la mancuerna sin girar la muñeca.','Baja del todo.','Alterna o a la vez.'],['Balancear el tronco.','Adelantar los codos.','Subir solo media repetición.']],
 curl_inclinado:[['Banco a 45–60°, brazos colgando por detrás del tronco.','Espalda apoyada.'],['Sube las mancuernas sin adelantar los codos.','Baja hasta estirar el brazo del todo.'],['Despegar la espalda del banco.','Mover los codos hacia delante.','Peso que impide estirar abajo.']],
 aperturas_mancuernas:[['Tumbado en banco plano, mancuernas sobre el pecho.','Codos ligeramente doblados y fijos.'],['Abre los brazos en arco hasta notar el estiramiento.','Cierra como si abrazaras un barril.'],['Doblar y estirar los codos: se convierte en un press.','Bajar demasiado con mucho peso.','Chocar las mancuernas arriba.']],
 cable_fly_polea:[['Poleas a la altura del hombro o algo por encima.','Un paso adelante, pecho alto.'],['Junta las manos delante del pecho en arco.','Vuelve hasta notar el estiramiento.'],['Doblar los codos para mover más peso.','Inclinarse mucho hacia delante.','Perder la tensión arriba.']],
 curl_femoral_sentado:[['Rodilla alineada con el eje de la máquina.','Muslos bien sujetos.'],['Dobla las rodillas hasta el final.','Vuelve despacio hasta casi estirar.'],['Levantar la cadera del asiento.','Soltar el peso de golpe.','Recorrido parcial.']],
 curl_femoral_maquina:[['Tumbado boca abajo, rodilla alineada con el eje.','Cadera pegada al banco.'],['Lleva los talones hacia el glúteo.','Baja controlado.'],['Despegar la cadera.','Rebotar abajo.','Usar impulso.']],
 extensiones_cuadriceps:[['Respaldo ajustado para que la rodilla quede en el eje.','Agárrate a los asideros.'],['Estira las rodillas del todo.','Aguanta un instante arriba y baja despacio.'],['Dar patadas.','Levantar la cadera del asiento.','Bajar el peso sin control.']],
 gemelos_de_pie:[['Puntas en el borde de la plataforma.','Rodillas casi estiradas.'],['Baja el talón todo lo posible.','Sube hasta ponerte de puntillas.','Pausa breve abajo y arriba.'],['Rebotar abajo.','Recorrido corto.','Doblar las rodillas para ayudarte.']],
 zancadas_mancuernas:[['De pie, mancuernas a los lados.','Tronco erguido.'],['Da un paso largo y baja hasta que la rodilla de atrás casi toque el suelo.','Empuja con el pie delantero para volver o avanzar.'],['Paso demasiado corto.','Rodilla delantera hacia dentro.','Inclinarse demasiado.']],
 sentadilla_goblet:[['Mancuerna o kettlebell pegada al pecho.','Pies algo más abiertos que la cadera.'],['Baja entre las piernas con el pecho alto.','Codos por dentro de las rodillas al final.','Sube empujando todo el pie.'],['Despegar los talones.','Separar el peso del pecho.','Rodillas hacia dentro.']],
 plancha:[['Antebrazos bajo los hombros, cuerpo en línea.','Aprieta glúteos y abdomen.'],['Mantén la posición respirando con normalidad.','Empuja el suelo con los antebrazos.'],['Cadera caída o demasiado alta.','Aguantar la respiración.','Alargar el tiempo a costa de la postura.']],
 elevacion_piernas_colgado:[['Colgado de la barra, hombros activos.','Piernas juntas.'],['Sube las piernas enrollando la pelvis.','Baja despacio sin balancearte.'],['Balanceo para ganar impulso.','Subir solo con la cadera sin enrollar.','Soltar las piernas de golpe.']],
 rueda_abdominal:[['De rodillas, rueda bajo los hombros.','Pelvis en retroversión.'],['Rueda hacia delante hasta donde mantengas la lumbar sin arquear.','Vuelve tirando desde el abdomen.'],['Hundir la zona lumbar.','Ir más lejos de lo que controlas.','Sacar el culo hacia atrás al volver.']],
 flexiones:[['Manos algo más abiertas que los hombros.','Cuerpo en línea, abdomen y glúteo apretados.'],['Baja el pecho hasta casi tocar el suelo.','Codos a unos 45° del tronco.','Empuja hasta estirar los brazos.'],['Cadera hundida.','Codos abiertos en cruz.','Recorrido corto.']],
 remo_invertido:[['Barra a la altura de la cadera.','Cuerpo recto bajo la barra, talones apoyados.'],['Tira del pecho hacia la barra.','Junta escápulas arriba.','Baja controlado.'],['Cadera caída.','Tirar con el cuello por delante.','Recorrido parcial.']],
 encogimientos_mancuernas:[['De pie con una mancuerna en cada mano.','Brazos estirados.'],['Sube los hombros hacia las orejas.','Pausa arriba y baja del todo.'],['Girar los hombros en círculo.','Doblar los codos.','Recorrido corto.']],
 pajaros_deltoides:[['Tronco inclinado al frente, espalda neutra.','Mancuernas colgando bajo el pecho.'],['Abre los brazos hacia los lados con los codos ligeramente doblados.','Baja despacio.'],['Juntar escápulas en exceso y convertirlo en remo.','Balancear el tronco.','Peso excesivo.']],
 sentadilla_hack:[['Espalda pegada al respaldo, pies en la mitad de la plataforma.','Hombros bajo las almohadillas.'],['Baja hasta donde mantengas la espalda apoyada.','Sube empujando toda la planta.'],['Despegar la espalda o la cadera.','Bloquear las rodillas de golpe.','Recorrido muy corto.']],
 peso_muerto_trap_bar:[['De pie en el centro de la barra hexagonal.','Agarre en las asas, espalda neutra.'],['Empuja el suelo con las piernas mientras la cadera sube.','Termina erguido sin echar el tronco atrás.'],['Redondear la espalda al empezar.','Que la cadera suba antes que los hombros.','Hiperextender arriba.']],
 cable_crunch:[['De rodillas frente a la polea alta, cuerda junto a la cabeza.','Cadera quieta.'],['Enrolla el tronco llevando los codos a los muslos.','Vuelve despacio.'],['Tirar con los brazos.','Mover la cadera en vez de enrollar.','Peso que obliga a dar tirones.']],
 kettlebell_swing:[['Kettlebell un poco por delante de los pies.','Espalda neutra, cadera atrás.'],['Lanza la pesa entre las piernas y extiende la cadera de forma explosiva.','La pesa sube hasta el pecho por inercia.'],['Hacer una sentadilla: aquí se mueve la cadera, casi nada la rodilla.','Levantar la pesa con los brazos.','Redondear la espalda abajo.']],
 nordic_curl:[['De rodillas, talones sujetos.','Cuerpo recto de rodillas a cabeza.'],['Déjate caer hacia delante lo más despacio posible.','Frena con las manos y vuelve ayudándote si hace falta.'],['Doblar la cadera.','Caer sin frenar.','Empezar sin asistencia si aún no controlas la bajada.']]
};
