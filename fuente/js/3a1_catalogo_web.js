/* ═════════════ Más ejercicios de la web: gomas, TRX, kettlebell, fitball, calistenia, cardio en casa y estiramientos ═════════════
   Una línea por ejercicio: id | nombre | músculo | tipo | familia | cómo se hace.   Tipo: P peso y reps · R solo reps · I por tiempo
   «# X» = material de las líneas que siguen. Se suman al catálogo en 3a_mas_ejercicios.js (con el prefijo w_). */
const MAS_EJ=(()=>{const T={P:'PESO_REPS',R:'SOLO_REPS',I:'ISOMETRICO'},out=[];let eq='';
`# BANDA
sentadilla_banda|Sentadilla con goma|Cuádriceps|R|sentadilla|Pisa la goma y pásala por los hombros. Baja con el pecho alto y sube empujando el suelo.
sentadilla_miniband|Sentadilla con minibanda|Glúteos|R|sentadilla|Minibanda por encima de las rodillas. Baja empujándolas hacia fuera todo el recorrido.
prensa_banda|Prensa de piernas con goma|Cuádriceps|R|prensa_piernas|Tumbado, goma en la planta del pie y sujeta con las manos. Estira la pierna y vuelve despacio.
zancada_banda|Zancada con goma|Cuádriceps|R|zancada|Pisa la goma con el pie de delante y sujétala a la altura de los hombros. Baja en vertical.
extension_cuad_banda|Extensión de cuádriceps con goma|Cuádriceps|R|extension_cuadriceps|Sentado, goma del tobillo a la pata de la silla. Estira la rodilla del todo y baja despacio.
peso_muerto_banda|Peso muerto con goma|Femoral|R|peso_muerto|Pisa la goma y cógela con las dos manos. Cadera atrás, espalda recta y sube apretando glúteo.
peso_muerto_rumano_banda|Peso muerto rumano con goma|Femoral|R|peso_muerto|Con la goma bajo los pies y las rodillas casi quietas, lleva la cadera atrás y vuelve.
curl_femoral_banda|Curl femoral con goma|Femoral|R|curl_femoral|Boca abajo, goma del tobillo a un punto fijo. Lleva el talón al glúteo sin levantar la cadera.
buenos_dias_banda|Buenos días con goma|Femoral|R|peso_muerto|Goma bajo los pies y tras la nuca. Inclina el tronco desde la cadera con la espalda recta.
hip_thrust_banda|Empuje de cadera con goma|Glúteos|R|hip_thrust_familia|Espalda en el sofá o banco y goma sobre la cadera. Sube hasta alinear tronco y muslos.
puente_gluteo_miniband|Puente de glúteo con minibanda|Glúteos|R|hip_thrust_familia|Boca arriba con la minibanda sobre las rodillas. Sube la cadera y ábrelas arriba un segundo.
patada_gluteo_banda|Patada de glúteo con goma|Glúteos|R|gluteo_aislado|Goma en el tobillo. Lleva la pierna atrás sin arquear la espalda y vuelve controlando.
monster_walk|Paso de monstruo con minibanda|Glúteos|R|abductor|Minibanda en los tobillos o sobre las rodillas. Camina adelante y atrás con las piernas abiertas.
paso_lateral_banda|Paso lateral con minibanda|Abductores|R|abductor|Medio agachado, da pasos hacia un lado sin que la goma pierda tensión.
almeja_banda|Almeja con minibanda|Abductores|R|abductor|De lado con las rodillas dobladas, abre la de arriba sin girar la cadera.
aduccion_banda|Aducción de cadera con goma|Aductores|R|abductor|De pie y de lado al anclaje, cruza la pierna por delante de la otra contra la goma.
gemelos_banda|Gemelos con goma|Gemelos|R|gemelos|Sentado, goma en la punta del pie. Empuja la punta hacia delante y vuelve despacio.
press_pecho_banda|Press de pecho con goma|Pecho|R|press_horizontal|Goma por detrás de la espalda. Empuja al frente hasta estirar los brazos y vuelve despacio.
press_inclinado_banda|Press inclinado con goma|Pecho|R|press_inclinado|Goma anclada abajo y detrás. Empuja hacia arriba y al frente, a la altura de los ojos.
aperturas_banda|Aperturas con goma|Pecho|R|aperturas_pecho|Goma anclada detrás a la altura del pecho. Junta las manos delante con los codos casi fijos.
flexiones_banda|Flexiones con goma|Pecho|R|flexiones|Goma cruzada por la espalda y sujeta bajo las manos. Haz la flexión con más resistencia arriba.
remo_sentado_banda|Remo sentado con goma|Dorsales|R|remo_horizontal|Sentado con las piernas estiradas, goma en los pies. Tira hacia el ombligo juntando escápulas.
remo_inclinado_banda|Remo inclinado con goma|Dorsales|R|remo_horizontal|Pisa la goma, inclina el tronco y tira de las dos asas hacia la cadera.
remo_una_mano_banda|Remo a una mano con goma|Dorsales|R|remo_horizontal|Goma anclada delante. Tira con un brazo llevando el codo atrás, sin girar el tronco.
jalon_banda|Jalón con goma|Dorsales|R|jalon_dorsal|Goma anclada arriba, en la puerta o la barra. Tira hacia el pecho llevando los codos abajo.
jalon_brazos_rectos_banda|Jalón de brazos rectos con goma|Dorsales|R|jalon_dorsal|Goma anclada arriba. Con los brazos estirados, bájala hasta los muslos.
dominada_banda|Dominada asistida con goma|Dorsales|R|dominada|Goma colgada de la barra y bajo una rodilla o un pie. Te ayuda abajo, donde más cuesta.
face_pull_banda|Face pull con goma|Hombros|R|pajaro_posterior|Goma anclada a la altura de la cara. Tira separando las manos y acaba con los codos altos.
pull_apart|Separación de goma al frente|Hombros|R|pajaro_posterior|Goma delante del pecho con los brazos estirados. Ábrela hasta tocar el pecho y vuelve despacio.
press_militar_banda|Press militar con goma|Hombros|R|press_vertical|Pisa la goma y empuja desde los hombros hacia arriba con el abdomen firme.
elevacion_lateral_banda|Elevaciones laterales con goma|Hombros|R|elevacion_lateral|Pisa la goma y sube los brazos a los lados hasta la altura del hombro.
rotacion_externa_banda|Rotación externa con goma|Hombros|R|manguito_rotador|Codo pegado al costado a 90°. Gira el antebrazo hacia fuera contra la goma.
curl_banda|Curl de bíceps con goma|Bíceps|R|curl_biceps|Pisa la goma y sube las manos sin mover los codos. Baja despacio.
curl_martillo_banda|Curl martillo con goma|Bíceps|R|curl_biceps|Igual que el curl, con las palmas mirándose todo el recorrido.
extension_triceps_banda|Extensión de tríceps con goma|Tríceps|R|extension_triceps|Goma anclada arriba. Con los codos pegados, estira los brazos hacia abajo.
triceps_nuca_banda|Extensión tras nuca con goma|Tríceps|R|extension_triceps|Goma sujeta abajo por detrás. Estira los codos por encima de la cabeza sin abrirlos.
encogimientos_banda|Encogimientos con goma|Trapecio|R|encogimiento|Pisa la goma con los brazos estirados y sube los hombros hacia las orejas.
crunch_banda|Crunch de rodillas con goma|Abdominales|R|abdominal_dinamico|Goma anclada arriba y sujeta junto a la cabeza. Enrolla el tronco sin mover la cadera.
pallof_banda|Press Pallof con goma|Abdominales|R|antirotacion|De lado al anclaje, lleva las manos al frente sin dejar que la goma te gire.
lenador_banda|Leñador con goma|Abdominales|R|abdominal_dinamico|Goma anclada arriba o abajo. Crúzala en diagonal girando el tronco con los brazos estirados.
# SUSPENSION
sentadilla_trx|Sentadilla en TRX|Cuádriceps|R|sentadilla|Cógete de las asas y siéntate atrás. Las correas ayudan a bajar más y a subir recto.
sentadilla_una_pierna_trx|Sentadilla a una pierna en TRX|Cuádriceps|R|sentadilla|Con las asas de apoyo, baja con una pierna y la otra estirada delante.
bulgara_trx|Sentadilla búlgara en TRX|Cuádriceps|R|zancada|El pie de atrás en la correa. Baja en vertical y sube con el pie de delante.
curl_femoral_trx|Curl femoral en TRX|Femoral|R|curl_femoral|Boca arriba con los talones en las correas, sube la cadera y llévalos hacia el glúteo.
puente_trx|Puente de glúteo en TRX|Glúteos|R|hip_thrust_familia|Talones en las correas y rodillas dobladas. Sube la cadera sin que las correas se muevan.
flexiones_trx|Flexiones en TRX|Pecho|R|flexiones|Manos en las asas y cuerpo recto. Cuanto más inclinado estés, más cuesta.
aperturas_trx|Aperturas en TRX|Pecho|R|aperturas_pecho|Inclinado hacia delante, abre los brazos con los codos casi fijos y ciérralos.
fondos_anillas|Fondos en anillas|Pecho|R|fondos_triceps|Anillas pegadas al cuerpo. Baja hasta que el hombro llegue al codo y gira las palmas al subir.
remo_trx|Remo en TRX|Dorsales|R|remo_horizontal|Cuerpo recto e inclinado atrás. Tira del pecho hacia las manos juntando escápulas.
remo_una_mano_trx|Remo a una mano en TRX|Dorsales|R|remo_horizontal|Como el remo, con un solo brazo y sin dejar que el tronco gire.
dominada_anillas|Dominadas en anillas|Dorsales|R|dominada|Las anillas giran solas: sube llevando los codos abajo y el pecho hacia las manos.
y_trx|Elevación en Y en TRX|Hombros|R|pajaro_posterior|Inclinado atrás, sube los brazos estirados en forma de Y.
face_pull_trx|Face pull en TRX|Hombros|R|pajaro_posterior|Inclinado atrás, lleva las manos a los lados de la cara con los codos altos.
curl_trx|Curl de bíceps en TRX|Bíceps|R|curl_biceps|Inclinado atrás con las palmas arriba, dobla los codos sin bajarlos.
triceps_trx|Extensión de tríceps en TRX|Tríceps|R|extension_triceps|Inclinado hacia delante, dobla solo los codos y vuelve a estirarlos.
rodillas_trx|Rodillas al pecho en TRX|Abdominales|R|abdominal_dinamico|En plancha con los pies en las correas, lleva las rodillas al pecho y estira.
pica_trx|Pica en TRX|Abdominales|R|abdominal_dinamico|En plancha con los pies en las correas, sube la cadera con las piernas estiradas.
plancha_trx|Plancha en TRX|Abdominales|I|abdominal_isometrico|Plancha con los pies en las correas. No dejes que la cadera caiga ni se balancee.
# KETTLEBELL
cargada_kettlebell|Cargada con kettlebell|Hombros|P|olimpico|Lanza la pesa con la cadera y recógela junto al hombro sin que golpee el antebrazo.
cargada_press_kettlebell|Cargada y press con kettlebell|Hombros|P|press_vertical|Lleva la pesa al hombro con la cadera y empújala por encima de la cabeza.
arrancada_kettlebell|Arrancada con kettlebell|Hombros|P|olimpico|En un solo gesto, de entre las piernas hasta el brazo estirado arriba.
thruster_kettlebell|Thruster con kettlebell|Hombros|P|press_vertical|Sentadilla con la pesa en el hombro y, al subir, empújala por encima de la cabeza.
molino_kettlebell|Molino con kettlebell|Abdominales|P|antirotacion|Pesa arriba con el brazo estirado. Lleva la cadera a un lado y la otra mano hacia el pie.
halo_kettlebell|Halo con kettlebell|Hombros|P|manguito_rotador|Rodea la cabeza con la pesa pegada, despacio y sin arquear la espalda.
sentadilla_doble_kettlebell|Sentadilla con dos kettlebells|Cuádriceps|P|sentadilla|Una pesa en cada hombro, codos cerca del cuerpo. Baja con el tronco recto.
sumo_kettlebell|Peso muerto sumo con kettlebell|Glúteos|P|peso_muerto|Pies abiertos y la pesa entre ellos. Sube empujando el suelo y apretando glúteo.
zancada_pase_kettlebell|Zancada con pase de kettlebell|Cuádriceps|P|zancada|En cada zancada, pasa la pesa por debajo de la pierna de delante a la otra mano.
remo_gorila|Remo gorila|Dorsales|P|remo_horizontal|Dos pesas en el suelo y el tronco inclinado. Tira de una mientras empujas la otra contra el suelo.
paseo_copa|Paseo con kettlebell al pecho|Abdominales|I|carga|Camina erguido con la pesa pegada al pecho y el abdomen firme.
paseo_camarero|Paseo del camarero|Hombros|I|carga|Camina con la pesa arriba y el brazo estirado, sin arquear la espalda.
ocho_kettlebell|Ocho entre las piernas|Abdominales|P|conditioning|Medio agachado, pasa la pesa entre las piernas dibujando un ocho.
renegado_kettlebell|Remo renegado|Abdominales|P|antirotacion|En plancha sobre dos pesas, rema con una sin que gire la cadera.
# FITBALL
curl_femoral_fitball|Curl femoral con fitball|Femoral|R|curl_femoral|Talones sobre la pelota y cadera arriba. Acércala al glúteo y aléjala sin bajar la cadera.
hiperextension_fitball|Extensión lumbar en fitball|Lumbar|R|lumbar|Abdomen sobre la pelota. Sube el tronco hasta alinearlo con las piernas.
crunch_fitball|Crunch en fitball|Abdominales|R|abdominal_dinamico|La parte baja de la espalda sobre la pelota. Sube el pecho hacia las rodillas y baja despacio.
pase_fitball|Pase de fitball manos a pies|Abdominales|R|abdominal_dinamico|Boca arriba, pasa la pelota de las manos a los pies y al revés sin despegar la lumbar.
remover_olla|Remover la olla en fitball|Abdominales|R|abdominal_isometrico|En plancha con los antebrazos en la pelota, dibuja círculos pequeños.
rodillas_fitball|Rodillas al pecho en fitball|Abdominales|R|abdominal_dinamico|Manos en el suelo y espinillas en la pelota. Lleva las rodillas al pecho.
sentadilla_pared_fitball|Sentadilla con fitball en la pared|Cuádriceps|R|sentadilla|La pelota entre la espalda y la pared. Baja rodándola con el tronco recto.
flexiones_fitball|Flexiones con pies en fitball|Pecho|R|flexiones|Pies sobre la pelota y cuerpo recto. Baja el pecho sin que la pelota se escape.
# PESO_CORPORAL
sentadilla_pared|Sentadilla isométrica en la pared|Cuádriceps|I|sentadilla|Espalda en la pared y muslos paralelos al suelo. Aguanta respirando con normalidad.
sentadilla_salto|Sentadilla con salto|Cuádriceps|R|explosivo_piernas|Baja a media sentadilla, salta y cae suave con las rodillas dobladas.
zancada_salto|Zancadas con salto|Cuádriceps|R|explosivo_piernas|Desde la zancada, salta y cambia de pierna en el aire.
zancada_atras|Zancada hacia atrás|Cuádriceps|R|zancada|Da el paso atrás y baja en vertical. Más amable con la rodilla que hacia delante.
zancada_caminando_pc|Zancadas caminando sin peso|Cuádriceps|R|zancada|Avanza de zancada en zancada sin pararte entre pasos y con el tronco recto.
bulgara_pc|Sentadilla búlgara sin peso|Cuádriceps|R|zancada|El empeine de atrás en una silla o el sofá. Baja en vertical y sube con el pie de delante.
subida_silla|Subidas a la silla|Cuádriceps|R|zancada|Pon el pie entero en una silla firme o un escalón y sube sin impulsarte con el de abajo.
fondos_silla|Fondos en una silla|Tríceps|R|fondos_triceps|Manos en el borde de una silla firme, apoyada en la pared. Baja doblando los codos y sube empujando.
sentarse_silla|Sentarse y levantarse de una silla|Cuádriceps|R|sentadilla|Siéntate despacio y levántate sin usar las manos. La sentadilla para empezar.
camaron|Sentadilla camarón|Cuádriceps|R|sentadilla|A una pierna, sujeta el otro pie por detrás y baja hasta que la rodilla roce el suelo.
puente_isometrico|Puente de glúteo aguantado|Glúteos|I|hip_thrust_familia|Sube la cadera y mantenla arriba apretando glúteo, sin arquear la lumbar.
patada_burro|Patada de burro|Glúteos|R|gluteo_aislado|A cuatro patas, lleva la planta del pie hacia el techo con la rodilla doblada.
hidrante|Elevación lateral a cuatro patas|Abductores|R|abductor|A cuatro patas, abre la rodilla hacia un lado sin inclinar el tronco.
elevacion_pierna_lateral|Elevación lateral de pierna tumbado|Abductores|R|abductor|De lado con el cuerpo en línea, sube la pierna de arriba con la punta al frente.
puente_marcha|Puente de glúteo con marcha|Glúteos|R|hip_thrust_familia|Con la cadera arriba, despega un pie y luego el otro sin que la pelvis baje.
curl_femoral_toalla|Curl femoral deslizante|Femoral|R|curl_femoral|Boca arriba con los talones en una toalla. Sube la cadera y desliza los pies hacia ti.
gemelos_escalon|Gemelos en escalón|Gemelos|R|gemelos|Puntas en un escalón. Baja el talón todo lo que puedas y sube hasta ponerte de puntillas.
gemelos_una_pierna_pc|Gemelos a una pierna sin peso|Gemelos|R|gemelos|Sobre un pie y con una mano en la pared, sube y baja despacio.
flexiones_rodillas|Flexiones de rodillas|Pecho|R|flexiones|Rodillas en el suelo y cuerpo recto de la rodilla a la cabeza. El paso previo a la flexión.
flexiones_pared|Flexiones en la pared|Pecho|R|flexiones|De pie, manos en la pared a la altura del pecho. La flexión más fácil para empezar.
flexiones_abiertas|Flexiones abiertas|Pecho|R|flexiones|Manos bastante más anchas que los hombros. Baja sin abrir los codos en cruz.
flexiones_hindues|Flexiones hindúes|Hombros|R|flexiones|De la pica a la cobra en un arco: baja el pecho rozando el suelo y sube la cabeza.
flexiones_spiderman|Flexiones spiderman|Pecho|R|flexiones|Al bajar, lleva una rodilla hacia el codo del mismo lado. Alterna.
flexiones_seudoplancha|Flexiones seudo-planche|Pecho|R|flexiones|Manos a la altura de la cadera e inclínate hacia delante. Mucho más hombro y pecho.
flexiones_lentas|Flexiones lentas|Pecho|R|flexiones|Tarda cuatro segundos en bajar y uno en subir.
flexiones_pino|Flexiones haciendo el pino|Hombros|R|press_vertical|Haz el pino con los pies en la pared y baja la cabeza hacia el suelo.
pino|Pino en la pared|Hombros|I|press_vertical|Manos a un palmo de la pared, cuerpo en línea y empujando el suelo.
paseo_oso|Paseo del oso|Hombros|I|conditioning|A cuatro patas con las rodillas a un palmo del suelo, avanza con mano y pie contrarios.
paseo_cangrejo|Paseo del cangrejo|Tríceps|I|conditioning|Boca arriba, apoyado en manos y pies con la cadera alta, camina adelante y atrás.
gusano|Gusano|Abdominales|R|conditioning|De pie, baja las manos al suelo, camina hasta la plancha y vuelve hasta los pies.
dominadas_escapulares|Dominadas escapulares|Dorsales|R|dominada|Colgado con los brazos estirados, baja los hombros y súbelos sin doblar los codos.
dominadas_arquero|Dominadas arquero|Dorsales|R|dominada|Sube hacia una mano mientras el otro brazo se queda casi estirado.
dominadas_comando|Dominadas comando|Dorsales|R|dominada|De lado a la barra con las manos seguidas, sube llevando la cabeza a cada lado.
front_lever|Front lever|Dorsales|I|dominada|Colgado, el cuerpo en horizontal boca arriba. Empieza con las rodillas al pecho.
back_lever|Back lever|Dorsales|I|dominada|Colgado, el cuerpo en horizontal boca abajo. Exige hombros preparados.
planche|Planche|Hombros|I|press_vertical|Manos en el suelo y el cuerpo en horizontal sin apoyar los pies. Empieza con las piernas recogidas.
l_sit|L-sit|Abdominales|I|abdominal_isometrico|Apoyado en las manos, piernas estiradas al frente sin tocar el suelo.
remo_mesa|Remo bajo la mesa|Dorsales|R|remo_horizontal|Tumbado bajo una mesa firme, agárrate del borde y sube el pecho con el cuerpo recto.
angel_suelo|Ángel de nieve boca abajo|Hombros|R|pajaro_posterior|Boca abajo con los brazos despegados, llévalos de los lados a encima de la cabeza.
crunch_talones|Toque de talones|Abdominales|R|abdominal_dinamico|Boca arriba con las rodillas dobladas, toca un talón y el otro doblando el costado.
tijeras|Tijeras|Abdominales|R|abdominal_dinamico|Boca arriba, piernas estiradas cerca del suelo. Crúzalas o súbelas alternando.
plancha_arriba_abajo|Plancha arriba y abajo|Abdominales|R|abdominal_isometrico|De los antebrazos a las manos y vuelta, sin mover la cadera.
plancha_inversa|Plancha inversa|Glúteos|I|abdominal_isometrico|Boca arriba apoyado en manos y talones, con la cadera arriba y el cuerpo recto.
plancha_lateral_cadera|Plancha lateral con bajada de cadera|Abdominales|R|abdominal_dinamico|En plancha lateral, baja la cadera casi hasta el suelo y sube.
vacio_abdominal|Vacío abdominal|Abdominales|I|abdominal_isometrico|Suelta todo el aire y mete el ombligo hacia dentro. Aguanta unos segundos.
limpiaparabrisas|Limpiaparabrisas|Abdominales|R|abdominal_dinamico|Boca arriba con las piernas arriba, bájalas a un lado y al otro sin despegar los hombros.
nadador|Nadador|Lumbar|R|lumbar|Boca abajo, sube brazo y pierna contrarios alternando rápido y sin tirones.
# MANCUERNAS
hombre_hecho|Levantarse y press con mancuernas|Hombros|P|conditioning|Flexión, salto a cuclillas, cargada y press. Todo el cuerpo en un solo gesto.
burpee_mancuernas|Burpee con mancuernas|Cuádriceps|P|conditioning|Baja a la flexión con las manos en las mancuernas y levántate cogiéndolas.
remo_renegado_manc|Remo renegado con mancuernas|Abdominales|P|antirotacion|En plancha sobre las mancuernas, rema con una sin que gire la cadera.
paseo_encima|Paseo con mancuernas arriba|Hombros|I|carga|Camina con los brazos estirados por encima de la cabeza y las costillas abajo.
zancada_cruzada|Zancada cruzada con mancuernas|Glúteos|P|zancada|Da el paso atrás y en diagonal, como en una reverencia. Baja en vertical.
elevacion_w|Elevación en W con mancuernas|Hombros|P|pajaro_posterior|Boca abajo en banco inclinado, sube los codos doblados y gira las manos hacia arriba.
curl_giro|Curl con giro|Bíceps|P|curl_biceps|Empieza con las palmas mirándose y gíralas hacia arriba mientras subes.
pullover_puente|Pull-over en puente de glúteo|Dorsales|P|jalon_dorsal|Boca arriba, con las rodillas dobladas y la cadera levantada. Con los brazos casi rectos, baja la mancuerna por detrás de la cabeza y vuelve.
# DISCO
elevacion_disco_volante|Volante con disco|Hombros|P|elevacion_frontal|Brazos al frente con el disco, gíralo a un lado y al otro como un volante.
press_disco_suelo|Press de disco apretado|Pecho|P|press_horizontal|Tumbado, aprieta el disco entre las palmas y empújalo sobre el pecho.
giro_ruso_disco|Giro ruso con disco|Abdominales|P|abdominal_dinamico|Sentado con el tronco inclinado, lleva el disco de un lado al otro.
# OTRO
volteo_neumatico|Volteo de neumático|Femoral|R|conditioning|Pecho pegado al neumático, empuja con las piernas y acaba empujando con los brazos.
paseo_yugo|Paseo con yugo|Espalda|I|carga|Carga pesada en la espalda, pasos cortos y rápidos con el abdomen firme.
arrastre_trineo|Arrastre de trineo de espaldas|Cuádriceps|I|conditioning|Camina hacia atrás tirando del trineo, con pasos cortos. Muy amable con la rodilla.
# PESO_CORPORAL
correr|Correr|Cardio|I|cardio|A un ritmo en el que puedas hablar. Empieza alternando un minuto corriendo y uno andando.
caminar_rapido|Caminar deprisa|Cardio|I|cardio|Paso vivo, brazos que acompañan y sin pararte. Cuenta más de lo que parece.
sprints|Sprints|Cardio|I|conditioning|Diez a veinte segundos a tope y descanso largo. Calienta bien antes.
subir_escaleras|Subir escaleras|Cardio|I|cardio|Sube a buen ritmo y baja andando para recuperar.
rodillas_arriba|Rodillas arriba|Cardio|I|conditioning|Corre en el sitio subiendo las rodillas a la altura de la cadera.
talones_gluteo|Talones al glúteo|Cardio|I|conditioning|Corre en el sitio llevando los talones hacia el glúteo.
patinador|Saltos de patinador|Cardio|I|conditioning|Salta de lado de una pierna a la otra y cae suave.
sprawl|Sprawl|Cardio|R|conditioning|Un burpee sin flexión ni salto: manos al suelo, piernas atrás y arriba.
escalador_cruzado|Escalador cruzado|Cardio|I|conditioning|En plancha, lleva cada rodilla hacia el codo contrario.
paso_boxeador|Paso de boxeador|Cardio|I|conditioning|Saltitos cambiando el peso de un pie al otro, con las manos en guardia.
salto_rana|Salto de rana|Cardio|R|explosivo_piernas|Agáchate, salta hacia delante todo lo que puedas y cae en cuclillas.
salto_estrella|Salto en estrella|Cardio|R|conditioning|Desde cuclillas, salta abriendo brazos y piernas.
marcha_sitio|Marcha en el sitio|Cardio|I|cardio|Anda sin moverte subiendo las rodillas. Sin saltos ni ruido.
nadar|Nadar|Cardio|I|cardio|Largos a ritmo cómodo con descansos cortos. Trabaja todo el cuerpo sin impacto.
# PESO_CORPORAL
est_isquios|Estiramiento de isquios sentado|Femoral|I|estiramiento|Una pierna estirada y la otra recogida. Inclínate desde la cadera con la espalda recta.
est_isquios_tumbado|Estiramiento de isquios tumbado|Femoral|I|estiramiento|Boca arriba, sube una pierna estirada ayudándote con una toalla en el pie.
est_cuadriceps|Estiramiento de cuádriceps de pie|Cuádriceps|I|estiramiento|Coge el pie por detrás y acércalo al glúteo con las rodillas juntas.
est_flexor|Estiramiento del flexor de cadera|Cuádriceps|I|estiramiento|Una rodilla en el suelo. Aprieta el glúteo de atrás y lleva la cadera adelante.
est_sofa|Estiramiento del sofá|Cuádriceps|I|estiramiento|Espinilla de atrás contra la pared o el sofá y tronco erguido. Muy intenso: entra despacio.
est_paloma|Postura de la paloma|Glúteos|I|estiramiento|Pierna de delante doblada en el suelo y la otra estirada atrás. Inclínate sobre ella.
est_figura4|Estiramiento de glúteo en cuatro|Glúteos|I|estiramiento|Boca arriba, tobillo sobre la rodilla contraria. Tira del muslo hacia ti.
est_9090|Cadera 90/90|Glúteos|I|estiramiento|Sentado con las dos rodillas a 90°, inclínate sobre la de delante y cambia de lado.
est_mariposa|Mariposa|Aductores|I|estiramiento|Sentado con las plantas juntas, deja caer las rodillas hacia los lados.
est_rana|Rana|Aductores|I|estiramiento|A cuatro patas con las rodillas muy abiertas, lleva la cadera atrás despacio.
est_gemelo|Estiramiento de gemelo en la pared|Gemelos|I|estiramiento|Pierna de atrás estirada y el talón en el suelo. Acerca la cadera a la pared.
est_soleo|Estiramiento de sóleo|Gemelos|I|estiramiento|Como el de gemelo, con la rodilla de atrás doblada.
est_tobillo|Movilidad de tobillo con rodilla a la pared|Gemelos|R|estiramiento|Pie a un palmo de la pared. Lleva la rodilla a tocarla sin levantar el talón.
est_pecho|Estiramiento de pecho en la puerta|Pecho|I|estiramiento|Antebrazo en el marco a la altura del hombro. Da un paso adelante y gira el tronco.
est_dorsal|Estiramiento de dorsal en banco|Dorsales|I|estiramiento|Manos en una silla o un banco y la cadera atrás. Deja caer el pecho entre los brazos.
est_nino|Postura del niño|Dorsales|I|estiramiento|De rodillas, siéntate en los talones y estira los brazos por delante.
est_hombro_cruzado|Estiramiento de hombro cruzado|Hombros|I|estiramiento|Cruza un brazo por delante del pecho y acércalo con el otro.
est_triceps|Estiramiento de tríceps|Tríceps|I|estiramiento|Codo hacia el techo y mano en la espalda. Empújalo suave con la otra mano.
est_biceps|Estiramiento de bíceps en la pared|Bíceps|I|estiramiento|Palma en la pared por detrás y brazo estirado. Gira el tronco hacia el otro lado.
est_antebrazo|Estiramiento de antebrazo|Antebrazos|I|estiramiento|Brazo estirado al frente. Con la otra mano, lleva los dedos hacia ti: palma arriba y palma abajo.
est_cuello|Estiramiento de cuello lateral|Cuello|I|estiramiento|Lleva la oreja al hombro y ayuda con la mano sin tirar. El otro hombro, abajo.
est_trapecio|Estiramiento de trapecio|Trapecio|I|estiramiento|Barbilla hacia la axila y la mano suave sobre la cabeza.
est_cobra|Cobra|Abdominales|I|estiramiento|Boca abajo, estira los brazos y sube el pecho con la cadera en el suelo.
est_lumbar_rodillas|Rodillas al pecho|Lumbar|I|estiramiento|Boca arriba, abraza las rodillas y balancéate un poco.
est_giro_tumbado|Giro de columna tumbado|Lumbar|I|estiramiento|Boca arriba, lleva las rodillas a un lado y mira al otro con los hombros en el suelo.
mov_gato_vaca|Gato y vaca|Lumbar|R|estiramiento|A cuatro patas, redondea y arquea la espalda siguiendo la respiración.
mov_toracica|Rotación torácica a cuatro patas|Espalda|R|estiramiento|Mano en la nuca. Lleva el codo hacia el techo y luego hacia el otro brazo.
mov_libro|Libro abierto|Espalda|R|estiramiento|De lado con las rodillas dobladas, abre el brazo de arriba hasta el suelo contrario.
mov_mejor_del_mundo|El mejor estiramiento del mundo|Cuádriceps|R|estiramiento|Zancada larga, codo al suelo y gira el brazo hacia el techo. Todo el cuerpo en uno.
mov_circulos_cadera|Círculos de cadera|Glúteos|R|estiramiento|De pie sobre una pierna, dibuja círculos grandes con la rodilla de la otra.
mov_balanceo_pierna|Balanceo de piernas|Femoral|R|estiramiento|Apoyado en la pared, balancea la pierna adelante y atrás, y luego de lado a lado.
mov_circulos_brazos|Círculos de brazos|Hombros|R|estiramiento|Brazos en cruz. Círculos de pequeños a grandes, hacia delante y hacia atrás.
mov_pase_hombro|Pase de hombros con palo o toalla|Hombros|R|estiramiento|Coge un palo o una toalla muy abierto y pásalo por encima de la cabeza hasta la espalda.
mov_cuclillas|Cuclillas profundas aguantadas|Aductores|I|estiramiento|Baja del todo con los talones en el suelo y abre las rodillas con los codos.
mov_angel_pared|Ángel en la pared|Hombros|R|estiramiento|Espalda y brazos pegados a la pared. Súbelos y bájalos sin despegarlos.
mov_perro|Perro boca abajo|Femoral|I|estiramiento|Manos y pies en el suelo y la cadera al techo. Empuja el pecho hacia los muslos.
mov_munecas|Movilidad de muñecas|Antebrazos|R|estiramiento|Manos en el suelo con los dedos en distintas direcciones. Balancea el peso con cuidado.
# BANDA
sentadilla_frontal_banda|Sentadilla frontal con goma|Cuádriceps|R|sentadilla|Pisa la goma y sujétala delante de los hombros. Baja con los codos altos.
bulgara_banda|Sentadilla búlgara con goma|Cuádriceps|R|zancada|Pie de atrás en una silla y goma bajo el de delante. Baja en vertical.
peso_muerto_una_pierna_banda|Peso muerto a una pierna con goma|Femoral|R|peso_muerto|Pisa la goma con un pie. Inclina el tronco mientras la otra pierna sube atrás.
pull_through_banda|Tirón entre las piernas con goma|Glúteos|R|hip_thrust_familia|De espaldas al anclaje bajo, pasa la goma entre las piernas y empuja la cadera al frente.
abduccion_sentado_banda|Abducción sentado con minibanda|Abductores|R|abductor|Sentado, minibanda sobre las rodillas. Ábrelas, aguanta un segundo y cierra despacio.
abduccion_pie_banda|Abducción de pie con goma|Abductores|R|abductor|Goma en los tobillos. Separa una pierna de lado sin inclinar el tronco.
hidrante_miniband|Hidrante con minibanda|Glúteos|R|gluteo_aislado|A cuatro patas con la minibanda sobre las rodillas, abre una pierna de lado.
flexion_cadera_banda|Marcha con minibanda|Abdominales|R|abdominal_dinamico|Minibanda en los pies. Sube una rodilla contra la goma sin perder la postura.
tibial_banda|Tibial con goma|Gemelos|R|gemelos|Sentado, goma en el empeine y anclada delante. Lleva la punta del pie hacia ti.
press_una_mano_banda|Press a una mano con goma|Pecho|R|press_horizontal|Goma anclada detrás. Empuja con un brazo sin dejar que el tronco gire.
press_declinado_banda|Press declinado con goma|Pecho|R|press_horizontal|Goma anclada arriba y detrás. Empuja hacia abajo y al frente.
pull_over_banda|Pull-over con goma|Dorsales|R|jalon_dorsal|Tumbado, goma anclada detrás de la cabeza. Baja los brazos estirados hasta la cadera.
remo_alto_banda|Remo alto con goma|Espalda|R|remo_horizontal|Goma a la altura del pecho. Tira con los codos abiertos juntando escápulas.
pajaro_banda|Pájaros con goma|Hombros|R|pajaro_posterior|Pisa la goma e inclina el tronco. Abre los brazos con los codos casi rectos.
elevacion_frontal_banda|Elevación frontal con goma|Hombros|R|elevacion_frontal|Pisa la goma y sube los brazos al frente hasta los hombros.
remo_menton_banda|Remo al mentón con goma|Hombros|R|elevacion_lateral|Pisa la goma y sube las manos hasta el pecho, con los codos por encima.
rotacion_interna_banda|Rotación interna con goma|Hombros|R|manguito_rotador|Codo pegado y a 90°. Lleva la mano hacia el ombligo contra la goma.
curl_concentrado_banda|Curl concentrado con goma|Bíceps|R|curl_biceps|Sentado, pisa la goma y apoya el codo en el muslo. Sube la mano al hombro.
patada_triceps_banda|Patada de tríceps con goma|Tríceps|R|extension_triceps|Tronco inclinado y codos altos. Estira los brazos hacia atrás.
crunch_inverso_banda|Crunch inverso con goma|Abdominales|R|abdominal_dinamico|Boca arriba, goma en los pies y anclada delante. Lleva las rodillas al pecho.
bicho_muerto_banda|Bicho muerto con goma|Abdominales|R|abdominal_isometrico|Sujeta la goma tensa sobre el pecho y baja una pierna sin arquear la espalda.
flexion_lateral_banda|Flexión lateral con goma|Abdominales|R|antirotacion|Pisa la goma con un pie. Inclínate hacia el otro lado y vuelve.
# KETTLEBELL
sentadilla_frontal_kettlebell|Sentadilla frontal con kettlebell|Cuádriceps|P|sentadilla|Kettlebell apoyada en un antebrazo, junto al hombro. Baja sin inclinarte de lado.
sentadilla_sumo_kettlebell|Sentadilla sumo con kettlebell|Aductores|P|sentadilla|Pies muy abiertos y pesa colgando entre las piernas. Baja con el tronco recto.
peso_muerto_una_pierna_kettlebell|Peso muerto a una pierna con kettlebell|Femoral|P|peso_muerto|De pie sobre una pierna, baja la pesa con la cadera atrás y la espalda recta.
zancada_atras_kettlebell|Zancada atrás con kettlebell|Cuádriceps|P|zancada|Pesa al pecho. Da un paso atrás y baja la rodilla hasta casi tocar el suelo.
zancada_lateral_kettlebell|Zancada lateral con kettlebell|Aductores|P|zancada|Pesa al pecho. Paso largo a un lado y cadera atrás; vuelve empujando.
subida_cajon_kettlebell|Subida al cajón con kettlebell|Cuádriceps|P|zancada|Pesa al pecho. Sube con una pierna y baja despacio con la misma.
hip_thrust_kettlebell|Empuje de cadera con kettlebell|Glúteos|P|hip_thrust_familia|Espalda en el banco y pesa sobre la cadera. Sube hasta quedar recto.
swing_doble_kettlebell|Balanceo con dos kettlebells|Glúteos|P|hip_thrust_familia|Una pesa en cada mano por fuera de las piernas. Golpe de cadera hasta el pecho.
swing_muerto_kettlebell|Balanceo desde parado con kettlebell|Glúteos|P|hip_thrust_familia|Deja la pesa en el suelo en cada repetición y arranca de nuevo con la cadera.
press_suelo_kettlebell|Press en el suelo con kettlebell|Pecho|P|press_horizontal|Tumbado, baja hasta que el codo toque el suelo y empuja hacia arriba.
flexiones_kettlebell|Flexiones sobre kettlebells|Pecho|R|flexiones|Manos en las asas. Baja el pecho por debajo de las manos y empuja.
push_press_kettlebell|Press de empuje con kettlebell|Hombros|P|press_vertical|Flexiona un poco las rodillas y usa las piernas para lanzar la pesa arriba.
press_doble_kettlebell|Press con dos kettlebells|Hombros|P|press_vertical|Una pesa en cada hombro. Empuja las dos sin arquear la espalda.
press_invertido_kettlebell|Press con la kettlebell boca arriba|Hombros|P|press_vertical|Agarra la pesa con la base hacia el techo y empuja sin que se tumbe.
remo_doble_kettlebell|Remo con dos kettlebells|Espalda|P|remo_horizontal|Tronco inclinado y espalda recta. Tira de las dos pesas hacia la cadera.
remo_alto_kettlebell|Tirón alto con kettlebell|Trapecio|P|encogimiento|Golpe de cadera y codos arriba hasta que la pesa llegue al pecho.
curl_kettlebell|Curl con kettlebell|Bíceps|P|curl_biceps|Agarra la pesa por los lados del asa y súbela al pecho con los codos quietos.
triceps_kettlebell|Extensión tras nuca con kettlebell|Tríceps|P|extension_triceps|Pesa detrás de la cabeza y codos al techo. Estira los brazos.
paseo_maleta_kettlebell|Paseo de maleta con kettlebell|Abdominales|I|carga|Una pesa en una mano. Camina recto, sin inclinarte hacia ningún lado.
arrastre_kettlebell|Plancha con arrastre de kettlebell|Abdominales|R|abdominal_isometrico|En plancha alta, pasa la pesa de un lado a otro sin girar la cadera.
giro_ruso_kettlebell|Giro ruso con kettlebell|Abdominales|P|abdominal_dinamico|Sentado y algo inclinado atrás, lleva la pesa de un lado a otro.
arm_bar_kettlebell|Brazo en barra con kettlebell|Hombros|I|manguito_rotador|Tumbado con la pesa arriba, gira el cuerpo de lado sin mover el brazo.
sentadilla_encima_kettlebell|Sentadilla con kettlebell arriba|Cuádriceps|P|sentadilla|Pesa sobre la cabeza con el brazo recto. Baja mirando al frente.
gemelos_kettlebell|Gemelos con kettlebell|Gemelos|P|gemelos|De pie en un escalón con la pesa en la mano. Sube de puntillas y baja el talón.
# SUSPENSION
zancada_trx|Zancada atrás en TRX|Cuádriceps|R|zancada|Sujeta las asas y da un paso atrás. Baja la rodilla ayudándote lo justo.
zancada_lateral_trx|Zancada lateral en TRX|Aductores|R|zancada|Sujeta las asas, baja hacia un lado y deja la otra pierna estirada.
sentadilla_salto_trx|Sentadilla con salto en TRX|Cuádriceps|R|explosivo_piernas|Baja sujeto a las asas, salta y cae suave sobre la punta de los pies.
abduccion_trx|Abducción en TRX|Abductores|R|abductor|Boca arriba con los talones en las asas. Sube la cadera, abre y cierra las piernas.
flexiones_pies_trx|Flexiones con los pies en TRX|Pecho|R|flexiones|Pies en las asas y manos en el suelo. Haz la flexión sin que la cadera caiga.
flexiones_una_mano_trx|Flexiones a una mano en TRX|Pecho|R|flexiones|De pie, inclinado y con una sola asa. Baja y sube sin girar el tronco.
flexiones_anillas|Flexiones en anillas|Pecho|R|flexiones|Anillas cerca del suelo. Baja con los codos a 45° y gira las manos arriba.
aguante_anillas|Apoyo en anillas|Tríceps|I|fondos_triceps|Brazos rectos sobre las anillas, pegadas al cuerpo. Aguanta sin que tiemblen.
remo_anillas|Remo invertido en anillas|Espalda|R|remo_horizontal|Cuerpo recto bajo las anillas. Lleva el pecho hasta las manos.
remo_abierto_trx|Pájaros en TRX|Hombros|R|pajaro_posterior|Inclínate atrás y abre los brazos casi rectos hasta quedar en cruz.
muscle_up_anillas|Muscle-up en anillas|Dorsales|R|dominada|Dominada fuerte, pasa el pecho por encima de las anillas y termina con un fondo.
curl_martillo_trx|Curl martillo en TRX|Bíceps|R|curl_biceps|Inclínate atrás con las palmas enfrentadas y lleva las manos a la frente.
rueda_trx|Desplazamiento de brazos en TRX|Abdominales|R|abdominal_isometrico|De rodillas, lleva las asas al frente con el cuerpo recto y vuelve.
escalador_trx|Escalador en TRX|Abdominales|I|conditioning|Pies en las asas y manos en el suelo. Alterna rodillas al pecho.
plancha_lateral_trx|Plancha lateral en TRX|Abdominales|I|abdominal_isometrico|Pies en las asas y antebrazo en el suelo. Sube la cadera y aguanta.
# FITBALL
hip_thrust_fitball|Empuje de cadera en fitball|Glúteos|R|hip_thrust_familia|Hombros sobre la pelota y pies en el suelo. Baja y sube la cadera.
puente_fitball|Puente de glúteo con los pies en fitball|Glúteos|R|hip_thrust_familia|Boca arriba con los talones en la pelota. Sube la cadera sin que ruede.
bulgara_fitball|Sentadilla búlgara con fitball|Cuádriceps|R|zancada|Empeine de atrás sobre la pelota. Baja mientras la llevas hacia atrás.
press_mancuernas_fitball|Press con mancuernas en fitball|Pecho|P|press_horizontal|Espalda alta en la pelota y cadera arriba. Empuja las mancuernas.
ytw_fitball|Y-T-W en fitball|Hombros|R|pajaro_posterior|Boca abajo sobre la pelota. Sube los brazos en Y, en T y en W.
rueda_fitball|Rodar los antebrazos en fitball|Abdominales|R|abdominal_isometrico|De rodillas con los antebrazos en la pelota. Ruédala al frente y vuelve.
pica_fitball|Pica en fitball|Abdominales|R|abdominal_dinamico|Manos en el suelo y espinillas en la pelota. Sube la cadera al techo.
bicho_muerto_fitball|Bicho muerto con fitball|Abdominales|R|abdominal_isometrico|Aprieta la pelota entre manos y rodillas. Estira brazo y pierna contrarios.
crunch_lateral_fitball|Crunch lateral en fitball|Abdominales|R|abdominal_dinamico|De lado sobre la pelota con los pies en la pared. Sube el tronco de costado.
hiperext_inversa_fitball|Hiperextensión inversa en fitball|Lumbar|R|lumbar|Boca abajo con la cadera en la pelota y manos en el suelo. Sube las piernas.
# PESO_CORPORAL
sentadilla_pausa_pc|Sentadilla con pausa sin peso|Cuádriceps|R|sentadilla|Baja, aguanta tres segundos abajo y sube sin tomar impulso.
sentadilla_pulsos|Sentadilla con rebotes cortos|Cuádriceps|R|sentadilla|Quédate abajo y sube y baja solo un palmo, sin estirar las piernas.
sentadilla_sumo_pc|Sentadilla sumo sin peso|Aductores|R|sentadilla|Pies muy abiertos y puntas hacia fuera. Baja con las rodillas siguiendo los pies.
sentadilla_silla_una_pierna|Sentarse en una silla con una pierna|Cuádriceps|R|sentadilla|Baja despacio con una sola pierna hasta la silla y levántate.
zancada_lateral_pc|Zancada lateral sin peso|Aductores|R|zancada|Paso largo a un lado, cadera atrás y la otra pierna estirada.
zancada_reverencia|Zancada de reverencia|Glúteos|R|zancada|Cruza una pierna por detrás de la otra y baja como en una reverencia.
zancada_reloj|Zancadas en reloj|Glúteos|R|zancada|Zancada al frente, al lado y atrás con la misma pierna, sin descansar.
subida_lateral_silla|Subida lateral a un escalón|Glúteos|R|zancada|De lado al escalón, sube empujando con la pierna que está arriba.
bajada_escalon|Bajada lenta de escalón|Cuádriceps|R|zancada|De pie en un escalón, baja un talón al suelo en tres segundos y vuelve.
sentadilla_patinador|Sentadilla del patinador|Cuádriceps|R|sentadilla|A una pierna, baja hasta tocar el suelo con la rodilla de atrás.
extension_rodilla_nordica|Nórdico inverso|Cuádriceps|R|extension_cuadriceps|De rodillas y con el cuerpo recto, inclínate hacia atrás y vuelve.
peso_muerto_una_pierna_pc|Peso muerto a una pierna sin peso|Femoral|R|peso_muerto|Sobre una pierna, inclina el tronco mientras la otra sube atrás.
hip_thrust_pc|Empuje de cadera sin peso|Glúteos|R|hip_thrust_familia|Espalda en el sofá, sube la cadera hasta quedar recto y aprieta.
hip_thrust_una_pierna_pc|Empuje de cadera a una pierna sin peso|Glúteos|R|hip_thrust_familia|Espalda en el sofá y una pierna en el aire. Sube con la otra.
puente_talones_lejos|Puente con los talones lejos|Femoral|R|curl_femoral|Boca arriba, aleja los pies y sube la cadera apoyado en los talones.
patada_atras_pie|Patada atrás de pie|Glúteos|R|gluteo_aislado|Manos en la pared. Lleva una pierna atrás sin arquear la espalda.
aduccion_tumbado|Aducción tumbado de lado|Aductores|R|abductor|De lado, cruza la pierna de arriba y levanta la de abajo estirada.
apretar_cojin|Apretar un cojín entre las rodillas|Aductores|I|abductor|Tumbado o sentado, aprieta un cojín con las rodillas y aguanta.
gemelos_sentado_pc|Gemelos sentado sin peso|Gemelos|R|gemelos|Sentado, empuja con la punta de los pies y sube los talones.
andar_puntillas|Andar de puntillas|Gemelos|I|gemelos|Camina con los talones muy altos y pasos cortos.
andar_talones|Andar de talones|Gemelos|I|gemelos|Camina con las puntas de los pies levantadas.
equilibrio_una_pierna|Equilibrio a una pierna|Gemelos|I|gemelos|Aguanta sobre un pie. Cuando sea fácil, cierra los ojos.
flexiones_escalonadas|Flexiones escalonadas|Pecho|R|flexiones|Una mano más adelantada que la otra. Cambia de lado a mitad de la serie.
flexiones_t|Flexiones con giro en T|Pecho|R|flexiones|Al subir, gira el cuerpo y lleva un brazo al techo.
flexiones_pausa|Flexiones con pausa|Pecho|R|flexiones|Aguanta dos segundos con el pecho cerca del suelo antes de subir.
flexiones_manos_despegadas|Flexiones despegando las manos|Pecho|R|flexiones|Baja hasta el suelo, levanta un momento las manos y empuja.
flexiones_toque_hombro|Flexiones con toque de hombro|Pecho|R|flexiones|Después de cada flexión, tócate un hombro con la mano contraria.
flexiones_negativas|Flexiones negativas|Pecho|R|flexiones|Baja en cuatro segundos y vuelve a subir apoyando las rodillas.
flexiones_triceps_rodillas|Flexiones cerradas de rodillas|Tríceps|R|flexiones|De rodillas, manos bajo los hombros y codos pegados al cuerpo.
flexiones_nudillos|Flexiones con los puños|Pecho|R|flexiones|Apoya los nudillos con la muñeca recta. Baja y sube como siempre.
extension_triceps_pc|Extensión de tríceps contra la pared|Tríceps|R|extension_triceps|Antebrazos en la pared. Estira los codos hasta separarlos.
flexiones_esfinge|Flexiones de esfinge|Tríceps|R|extension_triceps|Desde plancha de antebrazos, estira los codos hasta apoyar solo las manos.
pica_elevada|Pica con los pies elevados|Hombros|R|press_vertical|Pies en una silla y cadera alta. Baja la cabeza entre las manos y empuja.
paseo_pared|Paseo de manos en la pared|Hombros|R|press_vertical|Pies en la pared. Camina con las manos hasta casi ponerte vertical y vuelve.
cuervo|Equilibrio del cuervo|Hombros|I|press_vertical|Manos en el suelo y rodillas sobre los brazos. Despega los pies.
muscle_up|Muscle-up en barra|Dorsales|R|dominada|Dominada explosiva, pasa el pecho por encima y termina con los brazos rectos.
dominadas_explosivas|Dominadas explosivas|Dorsales|R|dominada|Sube tan rápido como puedas, hasta que el pecho toque la barra.
dominadas_l|Dominadas en L|Dorsales|R|dominada|Mantén las piernas estiradas al frente mientras subes y bajas.
dominadas_mecanografo|Dominadas de lado a lado|Dorsales|R|dominada|Arriba, desplázate de una mano a la otra con la barbilla sobre la barra.
dominada_isometrica|Aguantar arriba en la dominada|Dorsales|I|dominada|Barbilla sobre la barra y hombros abajo. Aguanta sin balancearte.
colgarse_una_mano|Colgarse de una mano|Antebrazos|I|carga|Cuelga de la barra con una mano y el hombro activo.
remo_toalla_suelo|Deslizamiento de dorsal en el suelo|Dorsales|R|jalon_dorsal|Boca abajo con las manos en una toalla. Tira de ti hacia delante.
curl_toalla_pierna|Curl con toalla y pierna|Bíceps|R|curl_biceps|Pasa una toalla bajo el muslo y súbelo con los brazos; la pierna hace de peso.
abrir_cerrar_manos|Abrir y cerrar las manos|Antebrazos|R|carga|Brazos al frente. Abre y cierra las manos rápido hasta que ardan.
plancha_antebrazos_balanceo|Plancha con balanceo|Abdominales|R|abdominal_isometrico|En plancha de antebrazos, mueve el cuerpo adelante y atrás desde los pies.
plancha_cadera_lados|Plancha con cadera a los lados|Abdominales|R|abdominal_isometrico|En plancha de antebrazos, gira la cadera hasta casi tocar el suelo por cada lado.
plancha_saltos|Plancha con saltos de pies|Abdominales|I|conditioning|En plancha, abre y cierra los pies saltando sin subir la cadera.
plancha_oso|Plancha del oso|Abdominales|I|abdominal_isometrico|A cuatro patas, despega las rodillas un palmo y aguanta.
plancha_rodillas|Plancha de rodillas|Abdominales|I|abdominal_isometrico|Antebrazos y rodillas en el suelo, cuerpo recto y abdomen firme.
plancha_lateral_rodillas|Plancha lateral de rodillas|Abdominales|I|abdominal_isometrico|De lado, apoya el antebrazo y las rodillas. Sube la cadera y aguanta.
plancha_lateral_giro|Plancha lateral con giro|Abdominales|R|abdominal_isometrico|En plancha lateral, pasa el brazo de arriba por debajo del cuerpo y vuelve.
crunch_piernas_arriba|Crunch con las piernas en alto|Abdominales|R|abdominal_dinamico|Piernas al techo. Sube los hombros como si quisieras tocarte los pies.
crunch_rana|Crunch de rana|Abdominales|R|abdominal_dinamico|Sentado sin apoyar los pies, abraza las rodillas y vuelve a estirarte.
sit_up_mariposa|Abdominales en mariposa|Abdominales|R|abdominal_dinamico|Plantas de los pies juntas y rodillas abiertas. Sube hasta tocar los pies.
bicicleta_aire|Bicicleta en el aire|Abdominales|I|abdominal_dinamico|Boca arriba con las manos bajo la cadera. Pedalea despacio en el aire.
navaja_lateral|Navaja lateral|Abdominales|R|abdominal_dinamico|De lado, sube a la vez el tronco y la pierna de arriba.
circulos_piernas|Círculos con las piernas|Abdominales|R|abdominal_dinamico|Boca arriba, piernas juntas y estiradas. Dibuja círculos sin arquear la espalda.
elevacion_cadera_abdomen|Elevación de cadera con piernas arriba|Abdominales|R|abdominal_dinamico|Piernas al techo. Despega la cadera del suelo empujando los pies hacia arriba.
rodillas_colgado_giro|Rodillas colgado con giro|Abdominales|R|abdominal_dinamico|Colgado de la barra, sube las rodillas hacia un lado y luego hacia el otro.
limpiaparabrisas_colgado|Limpiaparabrisas colgado|Abdominales|R|abdominal_dinamico|Colgado con las piernas en alto, llévalas de un lado a otro.
bandera_humana|Bandera humana|Abdominales|I|abdominal_isometrico|Agarrado a un poste, aguanta el cuerpo de lado en horizontal.
extension_lumbar_suelo|Extensión lumbar en el suelo|Lumbar|R|lumbar|Boca abajo, manos en las sienes. Sube el pecho un poco y baja despacio.
elevacion_piernas_boca_abajo|Elevación de piernas boca abajo|Lumbar|R|lumbar|Boca abajo, sube las dos piernas estiradas apretando el glúteo.
salto_vertical|Salto vertical|Cuádriceps|R|explosivo_piernas|Baja rápido, salta tan alto como puedas y cae con las rodillas dobladas.
salto_largo|Salto largo a pies juntos|Glúteos|R|explosivo_piernas|Balancea los brazos, salta hacia delante y clava la caída.
salto_rodillas_pecho|Salto con rodillas al pecho|Cuádriceps|R|explosivo_piernas|Salta y lleva las rodillas arriba en el aire. Cae suave.
salto_una_pierna|Saltos a una pierna|Gemelos|R|explosivo_piernas|Salta hacia delante sobre el mismo pie y controla cada caída.
saltos_tobillo|Saltos de tobillo|Gemelos|R|explosivo_piernas|Rebota con las rodillas casi rectas y el menor contacto posible con el suelo.
saltos_laterales|Saltos laterales sobre una línea|Gemelos|I|explosivo_piernas|Pies juntos, salta de un lado a otro de una línea sin parar.
salto_profundidad|Salto desde un cajón bajo|Cuádriceps|R|explosivo_piernas|Déjate caer del cajón y, al tocar el suelo, salta enseguida hacia arriba.
flexiones_explosivas_rodillas|Flexiones explosivas de rodillas|Pecho|R|flexiones|De rodillas, empuja con fuerza hasta que las manos dejen el suelo.
burpee_sin_salto|Burpee sin salto|Cuádriceps|I|conditioning|Manos al suelo, camina con los pies atrás, vuelve y ponte de pie.
burpee_salto_largo|Burpee con salto largo|Cuádriceps|I|conditioning|Burpee normal, pero termina saltando hacia delante.
pies_rapidos|Pies rápidos|Gemelos|I|conditioning|Medio agachado, mueve los pies tan rápido como puedas sin avanzar.
desplazamiento_lateral|Desplazamiento lateral|Cuádriceps|I|conditioning|Medio agachado, muévete de lado con pasos rápidos sin cruzar los pies.
punetazos_sitio|Puñetazos al aire|Hombros|I|conditioning|En guardia, lanza golpes rápidos y vuelve siempre a proteger la cara.
salto_banco_pies|Toques de escalón|Gemelos|I|conditioning|Toca el borde del escalón con la punta de un pie y del otro, rápido.
paso_oso_lateral|Paseo del oso lateral|Hombros|I|conditioning|A cuatro patas sin apoyar las rodillas, camina hacia un lado y vuelve.
# BALON
lanzamiento_balon|Lanzamiento de balón al suelo|Abdominales|P|conditioning|Sube el balón medicinal por encima de la cabeza y lánzalo al suelo con todo el cuerpo.
balon_pared_giro|Lanzamiento de balón con giro|Abdominales|P|conditioning|De lado a la pared, lanza el balón girando la cadera y recógelo.
pase_pecho_balon|Pase de pecho con balón medicinal|Pecho|R|press_horizontal|Lanza el balón a la pared desde el pecho con todas tus fuerzas y recógelo.
lanzamiento_atras_balon|Lanzamiento de balón hacia atrás|Glúteos|R|explosivo_piernas|De espaldas, baja y lanza el balón por encima de la cabeza con las piernas.
lanzamiento_vertical_balon|Lanzamiento de balón hacia arriba|Cuádriceps|R|explosivo_piernas|Baja con el balón al pecho y lánzalo tan alto como puedas.
golpe_lateral_balon|Golpe lateral de balón al suelo|Abdominales|R|abdominal_dinamico|Sube el balón por un lado y estréllalo contra el suelo por el otro.
giro_ruso_balon|Giro ruso con balón medicinal|Abdominales|P|abdominal_dinamico|Sentado y algo inclinado atrás, toca el suelo con el balón a cada lado.
sit_up_lanzamiento_balon|Abdominales lanzando el balón|Abdominales|R|abdominal_dinamico|Al subir, lanza el balón a la pared o a un compañero y recógelo para bajar.
lenador_balon|Leñador con balón medicinal|Abdominales|P|antirotacion|Lleva el balón de la cadera al hombro contrario girando los pies.
flexiones_balon|Flexiones con una mano en el balón|Pecho|R|flexiones|Una mano sobre el balón y la otra en el suelo. Cambia de lado.
sentadilla_press_balon|Sentadilla y empuje con balón|Cuádriceps|P|sentadilla|Baja con el balón al pecho y, al subir, estira los brazos arriba.
zancada_giro_balon|Zancada con giro y balón|Cuádriceps|P|zancada|Da una zancada y gira el tronco con el balón hacia la pierna de delante.
v_up_balon|V-up con balón medicinal|Abdominales|P|abdominal_dinamico|Sube piernas y brazos a la vez y pasa el balón de las manos a los pies.
burpee_balon|Burpee con balón medicinal|Cuádriceps|I|conditioning|Manos sobre el balón para el burpee y, al subir, llévalo por encima de la cabeza.
# SACO
saco_hombro|Saco al hombro|Femoral|P|conditioning|Levanta el saco del suelo hasta el hombro y déjalo caer. Alterna el lado.
sentadilla_saco|Sentadilla con saco al pecho|Cuádriceps|P|sentadilla|Abraza el saco contra el pecho y baja con la espalda recta.
sentadilla_saco_hombro|Sentadilla con saco en un hombro|Cuádriceps|P|sentadilla|Saco sobre un hombro. Baja sin inclinarte y cambia de lado.
peso_muerto_saco|Peso muerto con saco|Femoral|P|peso_muerto|Coge el saco del suelo con la espalda recta y ponte de pie.
cargada_saco|Cargada con saco|Trapecio|P|olimpico|Del suelo al pecho con un golpe de cadera, metiendo los brazos debajo.
zancada_saco|Zancada con saco|Cuádriceps|P|zancada|Saco abrazado o en los hombros. Paso atrás y baja en vertical.
remo_saco|Remo con saco|Espalda|P|remo_horizontal|Tronco inclinado y espalda recta. Lleva el saco al ombligo.
press_saco|Press de hombro con saco|Hombros|P|press_vertical|Saco en el pecho. Empújalo sobre la cabeza sin arquear la espalda.
paseo_saco|Paseo con saco abrazado|Abdominales|I|carga|Abraza el saco alto en el pecho y camina erguido.
arrastre_saco|Plancha con arrastre de saco|Abdominales|R|abdominal_isometrico|En plancha alta, arrastra el saco por debajo de un lado a otro.
giro_saco|Giro con saco|Abdominales|P|antirotacion|De pie, lleva el saco de una cadera a la otra girando los pies.
hip_thrust_saco|Empuje de cadera con saco|Glúteos|P|hip_thrust_familia|Espalda en el banco y saco sobre la cadera. Sube y aprieta.
turco_saco|Levantarse del suelo con saco|Abdominales|P|carga|Tumbado con el saco en un hombro, ponte de pie y vuelve a tumbarte.
# DESLIZ
zancada_atras_desliz|Zancada atrás deslizante|Glúteos|R|zancada|Un pie sobre el deslizador. Llévalo atrás mientras bajas y vuelve.
zancada_lateral_desliz|Zancada lateral deslizante|Aductores|R|zancada|Desliza un pie hacia el lado mientras la otra pierna baja.
aduccion_desliz|Aducción deslizante|Aductores|R|abductor|De pie, deja que los pies se separen y júntalos con fuerza.
curl_femoral_una_pierna_desliz|Curl femoral deslizante a una pierna|Femoral|R|curl_femoral|Cadera arriba y un talón en el deslizador. Estira y recoge la pierna.
rodillas_desliz|Rodillas al pecho deslizantes|Abdominales|R|abdominal_dinamico|En plancha con los pies en los deslizadores, lleva las rodillas al pecho.
pica_desliz|Pica deslizante|Abdominales|R|abdominal_dinamico|En plancha, sube la cadera arrastrando los pies hacia las manos.
escalador_desliz|Escalador deslizante|Abdominales|I|conditioning|En plancha, alterna las rodillas al pecho sin levantar los pies.
flexiones_brazo_desliz|Flexiones con brazo deslizante|Pecho|R|flexiones|Al bajar, desliza una mano hacia delante o al lado y recógela al subir.
# STEP
subida_step|Subir y bajar del step|Cuádriceps|I|conditioning|Sube un pie y luego el otro, baja igual. Cambia la pierna que empieza.
rodilla_step|Step con rodilla arriba|Cuádriceps|I|conditioning|Sube al step y lleva la otra rodilla hasta la cadera antes de bajar.
step_lateral|Step de lado a lado|Glúteos|I|conditioning|Cruza el step de lado apoyando los dos pies arriba en cada pasada.
salto_step|Saltos al step|Gemelos|I|explosivo_piernas|Salta con los dos pies al step y baja andando.
flexiones_step|Flexiones con las manos en el step|Pecho|R|flexiones|Manos en el step: más fáciles que en el suelo. Baja el pecho al borde.
fondos_step|Fondos en el step|Tríceps|R|fondos_triceps|Manos en el borde del step, detrás de ti. Baja la cadera y empuja.
# DISCO
sentadilla_disco|Sentadilla con disco al pecho|Cuádriceps|P|sentadilla|Abraza un disco contra el pecho y baja con el tronco recto.
zancada_disco_arriba|Zancada con disco sobre la cabeza|Cuádriceps|P|zancada|Brazos rectos con el disco arriba. Da la zancada sin arquear la espalda.
hip_thrust_disco|Empuje de cadera con disco|Glúteos|P|hip_thrust_familia|Espalda en el banco y un disco sobre la cadera. Sube y aprieta.
remo_disco|Remo con disco|Espalda|P|remo_horizontal|Coge el disco por los lados, inclina el tronco y tira hacia el ombligo.
press_disco_hombro|Press de hombro con disco|Hombros|P|press_vertical|Disco sujeto por los lados a la altura del pecho. Empuja arriba.
halo_disco|Círculos de disco alrededor de la cabeza|Hombros|P|manguito_rotador|Pasa el disco alrededor de la cabeza, cerca y despacio, en los dos sentidos.
curl_disco|Curl con disco|Bíceps|P|curl_biceps|Coge el disco por los lados y súbelo al pecho con los codos quietos.
triceps_disco|Extensión tras nuca con disco|Tríceps|P|extension_triceps|Disco detrás de la cabeza y codos al techo. Estira los brazos.
empujar_disco|Empujar un disco por el suelo|Cuádriceps|I|conditioning|Manos sobre el disco con una toalla debajo. Empuja con pasos cortos.
paseo_pinza_disco|Paseo con discos en pinza|Antebrazos|I|carga|Sujeta un disco en cada mano solo con los dedos y camina.
# MANCUERNAS
sentadilla_bulgara_pausa_manc|Sentadilla búlgara con pausa|Cuádriceps|P|zancada|Aguanta dos segundos abajo en cada repetición antes de subir.
sentadilla_salto_mancuernas|Sentadilla con salto y mancuernas|Cuádriceps|P|explosivo_piernas|Mancuernas ligeras a los lados. Baja un cuarto y salta.
curl_femoral_mancuerna|Curl femoral con mancuerna|Femoral|P|curl_femoral|Boca abajo en el banco con la mancuerna entre los pies. Lleva los talones al glúteo.
hip_thrust_rana_mancuerna|Puente de rana con mancuerna|Glúteos|P|hip_thrust_familia|Plantas juntas, rodillas abiertas y mancuerna en la cadera. Sube y aprieta.
press_apretado_manc|Press apretando las mancuernas|Pecho|P|press_horizontal|Junta las mancuernas y apriétalas una contra otra todo el recorrido.
press_alterno_manc|Press alterno con mancuernas|Pecho|P|press_horizontal|Mantén una mancuerna arriba mientras la otra baja y sube.
remo_foca_mancuernas|Remo foca con mancuernas|Espalda|P|remo_horizontal|Boca abajo en un banco alto. Tira de las mancuernas hacia la cadera.
remo_abierto_mancuernas|Remo abierto con mancuernas|Espalda|P|remo_horizontal|Tronco inclinado y codos a 90° del cuerpo. Junta las escápulas arriba.
elevacion_lateral_parcial|Elevaciones laterales parciales|Hombros|P|elevacion_lateral|Con más peso del habitual, sube solo hasta media altura.
elevacion_lateral_frontal|Elevación lateral y frontal seguidas|Hombros|P|elevacion_lateral|Sube por los lados, júntalas delante y baja al frente.
press_w_mancuernas|Press en W con mancuernas|Hombros|P|press_vertical|Codos abiertos y abajo formando una W. Empuja hasta juntar arriba.
rotacion_externa_tumbado|Rotación externa tumbado|Hombros|P|manguito_rotador|De lado con el codo pegado. Sube la mancuerna ligera girando el brazo.
curl_arrastre_mancuernas|Curl arrastrado con mancuernas|Bíceps|P|curl_biceps|Lleva los codos atrás y sube las mancuernas pegadas al cuerpo.
curl_isometrico_mancuerna|Curl aguantado a 90°|Bíceps|I|curl_biceps|Sube hasta que los codos hagan ángulo recto y quédate ahí.
curl_apoyado_pared_manc|Curl con mancuernas apoyado en la pared|Bíceps|P|curl_biceps|Espalda y codos contra la pared para no balancearte.
press_frances_suelo_manc|Rompecráneos en el suelo con mancuernas|Tríceps|P|extension_triceps|Tumbado en el suelo, baja las mancuernas junto a las orejas y estira.
gemelos_sentado_mancuerna|Gemelos sentado con mancuerna|Gemelos|P|gemelos|Sentado, mancuerna sobre las rodillas y puntas en un escalón. Sube los talones.
abdominal_mancuerna|Crunch con mancuerna al pecho|Abdominales|P|abdominal_dinamico|Boca arriba con la mancuerna en el pecho. Sube los hombros y baja despacio.
lenador_mancuerna|Leñador con mancuerna|Abdominales|P|antirotacion|Lleva la mancuerna de una cadera al hombro contrario girando los pies.
devil_press|Devil press|Cuádriceps|P|conditioning|Burpee sobre las mancuernas y, sin parar, llévalas del suelo a encima de la cabeza.
cluster_mancuernas|Cargada y thruster con mancuernas|Cuádriceps|P|olimpico|Del suelo a los hombros, sentadilla y empuje arriba en cada repetición.
paseo_rack_mancuernas|Paseo con mancuernas en los hombros|Abdominales|I|carga|Mancuernas apoyadas en los hombros. Camina sin arquear la espalda.
# OTRO
trineo_cuerda|Tirar del trineo con cuerda|Espalda|I|conditioning|Medio agachado, tira de la cuerda mano sobre mano hasta traer el trineo.
arrastre_trineo_lateral|Arrastre lateral de trineo|Aductores|I|conditioning|Enganchado al trineo, camina de lado con pasos firmes.
maza_neumatico|Golpes de maza a un neumático|Abdominales|I|conditioning|Sube la maza por un lado y golpea el neumático. Cambia de lado.
subir_cuerda|Subir la cuerda|Dorsales|R|dominada|Trepa con los brazos y ayúdate de los pies. Baja despacio.
paseo_piedra|Paseo con piedra o balón pesado|Lumbar|I|carga|Abraza la carga contra el pecho y camina con pasos cortos.
apretar_pinza|Pinza de mano|Antebrazos|R|carga|Cierra la pinza del todo, aguanta un segundo y abre despacio.
# PESO_CORPORAL
marcha_nordica|Marcha nórdica|Cardio|I|cardio|Camina con bastones, empujando el suelo hacia atrás en cada paso.
correr_cuestas|Correr en cuesta|Cardio|I|cardio|Sube corriendo con pasos cortos y baja andando para recuperar.
senderismo|Caminar por el monte|Cardio|I|cardio|Ritmo que te deje hablar. Las cuestas hacen el trabajo.
bici_calle|Bicicleta en la calle|Cardio|I|cardio|Pedalea a un ritmo cómodo y mete alguna cuesta.
patinar|Patinar|Cardio|I|cardio|Empuja de lado con cada pierna y mantén las rodillas dobladas.
bailar|Bailar|Cardio|I|cardio|Pon música y no pares: también cuenta como cardio.
aquagym|Correr en el agua|Cardio|I|cardio|En la piscina, corre sin avanzar con el agua por el pecho.
fartlek|Correr con cambios de ritmo|Cardio|I|cardio|Alterna un minuto deprisa y dos suaves, sin parar.
# PESO_CORPORAL
pil_cien|El cien de pilates|Abdominales|I|abdominal_isometrico|Boca arriba con piernas y cabeza en alto. Bombea los brazos mientras respiras.
pil_roll_up|Enrollarse de pilates|Abdominales|R|abdominal_dinamico|Desde tumbado, sube vértebra a vértebra hasta tocarte los pies y vuelve igual.
pil_circulo_pierna|Círculos con una pierna|Abdominales|R|abdominal_dinamico|Boca arriba, una pierna al techo. Dibuja círculos sin mover la cadera.
pil_balon|Rodar como una pelota|Abdominales|R|abdominal_dinamico|Hazte una bola, rueda hacia atrás hasta los hombros y vuelve al equilibrio.
pil_estira_una|Estirar una pierna de pilates|Abdominales|R|abdominal_dinamico|Cabeza en alto, abraza una rodilla mientras la otra pierna se estira. Alterna.
pil_estira_dos|Estirar las dos piernas de pilates|Abdominales|R|abdominal_dinamico|Abraza las rodillas, estira brazos y piernas a la vez y vuelve a recogerte.
pil_criss_cross|Cruzado de pilates|Abdominales|R|abdominal_dinamico|Manos tras la cabeza. Gira el tronco hacia la rodilla que se acerca, despacio.
pil_sierra|La sierra|Abdominales|R|estiramiento|Sentado con las piernas abiertas, gira y lleva una mano hacia el pie contrario.
pil_cisne|El cisne|Lumbar|R|lumbar|Boca abajo, sube el pecho con las manos ligeras y la mirada al frente.
pil_patada_lateral|Patada lateral de pilates|Glúteos|R|gluteo_aislado|De lado, lleva la pierna de arriba adelante y atrás sin mover el tronco.
pil_teaser|Teaser|Abdominales|I|abdominal_isometrico|Sube piernas y tronco hasta formar una V y aguanta con los brazos al frente.
pil_natacion|Natación de pilates|Lumbar|I|lumbar|Boca abajo, mueve brazo y pierna contrarios arriba y abajo, rápido y corto.
pil_tijera_alta|Tijera de pilates|Abdominales|R|abdominal_dinamico|Cabeza en alto y piernas estiradas. Acerca una a la cara mientras la otra baja.
pil_puente_articulado|Puente vértebra a vértebra|Glúteos|R|hip_thrust_familia|Sube la cadera despegando la espalda poco a poco y baja igual de despacio.
yoga_saludo_sol|Saludo al sol|Cuádriceps|I|estiramiento|Encadena de pie, plegado, plancha, cobra y perro boca abajo con la respiración.
yoga_guerrero_1|Guerrero 1|Cuádriceps|I|zancada|Zancada larga con el pie de atrás girado, cadera al frente y brazos arriba.
yoga_guerrero_2|Guerrero 2|Cuádriceps|I|zancada|Rodilla de delante doblada, brazos en cruz y mirada sobre la mano de delante.
yoga_guerrero_3|Guerrero 3|Glúteos|I|peso_muerto|Sobre una pierna, tronco y pierna de atrás en línea paralela al suelo.
yoga_triangulo|Triángulo|Abdominales|I|estiramiento|Piernas abiertas y rectas. Baja una mano hacia el tobillo y sube la otra al techo.
yoga_silla|Postura de la silla|Cuádriceps|I|sentadilla|Pies juntos, siéntate en el aire con los brazos arriba y aguanta.
yoga_arbol|El árbol|Gemelos|I|gemelos|Sobre una pierna, apoya el otro pie en la pantorrilla o el muslo, nunca en la rodilla.
yoga_barco|El barco|Abdominales|I|abdominal_isometrico|Sentado, inclínate atrás y levanta las piernas con los brazos al frente.
yoga_perro_arriba|Perro boca arriba|Abdominales|I|estiramiento|Manos en el suelo, pecho arriba y muslos despegados del suelo.
yoga_media_luna|Media luna|Glúteos|I|abductor|Una mano en el suelo y una pierna, abre la cadera y sube la otra pierna.
yoga_camello|El camello|Abdominales|I|estiramiento|De rodillas, manos en los talones o la cadera y pecho hacia el techo.
yoga_piernas_pared|Piernas en la pared|Femoral|I|estiramiento|Tumbado con las piernas apoyadas en la pared. Respira y descansa unos minutos.
est_banda_iliotibial|Estiramiento del lateral del muslo|Abductores|I|estiramiento|De pie, cruza una pierna por detrás e inclínate hacia el lado contrario.
est_aductor_pared|Piernas abiertas en la pared|Aductores|I|estiramiento|Tumbado con las piernas en la pared, deja que se abran por su peso.
est_isquios_pie|Estiramiento de isquios de pie|Femoral|I|estiramiento|Talón en un banco bajo y pierna recta. Inclina el tronco desde la cadera.
est_cuadriceps_tumbado|Estiramiento de cuádriceps tumbado|Cuádriceps|I|estiramiento|De lado, lleva el talón al glúteo con la mano y las rodillas juntas.
est_piriforme|Estiramiento del piriforme sentado|Glúteos|I|estiramiento|Sentado en una silla, tobillo sobre la otra rodilla. Inclina el pecho hacia delante.
est_dorsal_colgado|Colgarse para estirar la espalda|Dorsales|I|estiramiento|Cuelga de la barra con los pies apoyados si hace falta y suelta el peso.
est_lateral_pie|Estiramiento lateral de pie|Abdominales|I|estiramiento|Brazos arriba y manos cogidas. Inclínate hacia un lado y respira.
est_pecho_suelo|Estiramiento de pecho en el suelo|Pecho|I|estiramiento|Boca abajo con un brazo en cruz. Gira el cuerpo hacia el lado contrario.
est_hombro_toalla|Estiramiento de hombro con toalla|Hombros|I|estiramiento|Una toalla por la espalda, una mano arriba y otra abajo. Tira con suavidad.
est_dedos_pie|Estiramiento de la planta del pie|Gemelos|I|estiramiento|De rodillas con los dedos de los pies doblados, siéntate sobre los talones.
est_columna_silla|Giro de espalda en la silla|Lumbar|I|estiramiento|Sentado, gira el tronco agarrándote al respaldo. Mira por encima del hombro.
est_cuello_barbilla|Barbilla al pecho|Cuello|I|estiramiento|Deja caer la cabeza hacia delante y ayuda con las manos, sin tirar.
retraccion_barbilla|Meter la barbilla|Cuello|R|cuello|Lleva la cabeza atrás como si hicieras papada. Aguanta tres segundos.
mov_cuello_giros|Giros de cuello|Cuello|R|estiramiento|Mira a un hombro, al centro y al otro, despacio y sin forzar.
mov_hombros_circulos|Círculos de hombros|Hombros|R|estiramiento|Sube los hombros, llévalos atrás y bájalos. Diez veces en cada sentido.
mov_columna_segmentada|Enrollar la espalda de pie|Lumbar|R|estiramiento|De pie, baja la cabeza y ve doblando la espalda poco a poco. Sube igual.
mov_cadera_cuadrupedia|Círculos de cadera a cuatro patas|Glúteos|R|estiramiento|A cuatro patas, dibuja con la rodilla el círculo más grande que puedas.
mov_9090_cambio|Cambios de lado en 90/90|Glúteos|R|estiramiento|Sentado con las dos rodillas a 90°, pásalas de un lado a otro.
mov_sentadilla_abierta|Sentadilla profunda con giro|Aductores|R|estiramiento|Abajo del todo, apoya una mano y lleva la otra al techo. Alterna.
mov_zancada_giro|Zancada con giro de tronco|Cuádriceps|R|estiramiento|En zancada larga, gira el pecho hacia la pierna de delante con los brazos abiertos.
mov_tobillo_circulos|Círculos de tobillo|Gemelos|R|estiramiento|Levanta un pie y dibuja círculos lentos en los dos sentidos.
mov_escorpion|El escorpión|Lumbar|R|estiramiento|Boca abajo con los brazos en cruz, lleva un pie hacia la mano contraria.
mov_puente_brazo|Puente con brazo al suelo|Hombros|R|estiramiento|Sentado, sube la cadera y lleva un brazo por encima de la cabeza al lado contrario.
puente_completo|Puente completo|Lumbar|I|lumbar|Manos y pies en el suelo. Empuja hasta estirar los brazos con el pecho abierto.
respiracion_diafragma|Respiración con el abdomen|Abdominales|I|estiramiento|Una mano en la barriga. Coge aire por la nariz hinchándola y suéltalo despacio.
suelo_pelvico|Apretar el suelo pélvico|Abdominales|R|abdominal_isometrico|Aprieta como si cortaras el pis, aguanta tres segundos y suelta del todo.
silla_marcha|Marcha sentado|Cuádriceps|R|abdominal_dinamico|Sentado y erguido, sube una rodilla y luego la otra sin echarte atrás.
silla_extension_pierna|Estirar la pierna sentado|Cuádriceps|R|extension_cuadriceps|Sentado, estira una rodilla del todo, aguanta dos segundos y baja despacio.
silla_remo_aire|Juntar las escápulas sentado|Espalda|R|pajaro_posterior|Codos doblados junto al cuerpo. Llévalos atrás, aprieta la espalda y suelta.
# RODILLO
rodillo_cuadriceps|Rodillo en los cuádriceps|Cuádriceps|I|estiramiento|Boca abajo con el rodillo bajo los muslos. Rueda despacio y para donde moleste.
rodillo_espalda|Rodillo en la espalda alta|Espalda|I|estiramiento|Rodillo bajo las escápulas y manos en la nuca. Rueda corto sin bajar a la lumbar.
rodillo_gluteo|Rodillo en el glúteo|Glúteos|I|estiramiento|Sentado sobre el rodillo, cruza un tobillo sobre la rodilla y rueda despacio.
rodillo_gemelo|Rodillo en los gemelos|Gemelos|I|estiramiento|Rodillo bajo la pantorrilla. Levanta la cadera y rueda del tobillo a la rodilla.
`.split('\n').forEach(l=>{if(!l)return;if(l[0]==='#'){eq=l.slice(2);return}const[id,n,m,t,f,d]=l.split('|');out.push([id,n,m,eq,T[t],f,d])});
return out})();
