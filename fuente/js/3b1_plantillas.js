/* ═════════════ Más plantillas de la web ═════════════
   Hechas con el generador, una por línea:  id | tipo | nombre | qué es | objetivo | nivel | días | minutos | material | reparto | prioridad | extra
   (extra: maquinas o libre = preferencia; hombro, rodilla o lumbar = lo que se cuida; foco=pecho… = una sesión para esa zona; ver=1… = otra selección de ejercicios). Se suman a PLANES_WEB en 3b_formatos.js. */
const MAS_PLANES=`g_full2|Gimnasio|Dos días para todo|Cuerpo completo dos veces por semana. Poco tiempo y todo el cuerpo trabajado.|hipertrofia|inter|2|60|gym|fb2
g_tp2|Gimnasio|Torso y pierna en dos días|Un día arriba y otro abajo, con más series en cada uno.|hipertrofia|inter|2|75|gym|tp2
g_princ2|Gimnasio|Empezar con dos días|Lo básico, bien hecho y sin agobios. Para tus primeros meses.|hipertrofia|princ|2|45|gym|fb2
g_princ4|Gimnasio|Primeros meses, cuatro días|Torso y pierna alternos con pocos ejercicios por sesión.|hipertrofia|princ|4|60|gym|ul4
g_tpf|Gimnasio|Torso, pierna y un día completo|Tres días: dos centrados y uno que lo repasa todo.|hipertrofia|inter|3|70|gym|tpf
g_ppl3|Gimnasio|Empuje, tirón y pierna en tres días|Cada músculo una vez por semana, en sesiones largas.|hipertrofia|inter|3|75|gym|ppl3
g_full4|Gimnasio|Cuerpo completo, cuatro días|Pocas series de cada músculo cada día y mucha práctica.|hipertrofia|inter|4|60|gym|fb4
g_pplf|Gimnasio|Empuje, tirón, pierna y completo|Tres días centrados y uno para dar una segunda vuelta.|hipertrofia|inter|4|70|gym|pplf
g_cl4|Gimnasio|Por parejas de músculos|Pecho y tríceps, espalda y bíceps, pierna, hombro y abdomen.|hipertrofia|inter|4|75|gym|cl4
g_mus5|Gimnasio|Un músculo al día|Pecho, espalda, pierna, hombro y brazo. El clásico de cinco días.|hipertrofia|inter|5|75|gym|mus5
g_ul5|Gimnasio|Torso tres veces, pierna dos|Cinco días con más trabajo arriba.|hipertrofia|inter|5|70|gym|ul5
g_ul6|Gimnasio|Torso y pierna, seis días|Todo tres veces por semana en sesiones de una hora.|hipertrofia|avanz|6|60|gym|ul6
g_arn6|Gimnasio|Pecho con espalda, hombro con brazo|Músculos opuestos el mismo día, dos vueltas por semana.|hipertrofia|avanz|6|75|gym|arn6
g_maq3|Gimnasio|Solo máquinas, tres días|Todo guiado: te sientas, ajustas el peso y a entrenar.|hipertrofia|princ|3|60|gym|fb3||maquinas
g_maq4|Gimnasio|Máquinas y poleas, cuatro días|Torso y pierna sin tocar una barra.|hipertrofia|inter|4|70|gym|ul4||maquinas
g_libre4|Gimnasio|Barras y mancuernas, cuatro días|Torso y pierna con peso libre.|hipertrofia|inter|4|75|gym|ul4||libre
g_30|Gimnasio|Media hora, tres días|Lo que más cunde cuando no hay tiempo.|hipertrofia|inter|3|30|gym|fb3
g_45|Gimnasio|45 minutos, cuatro días|Torso y pierna sin pasarte de hora.|hipertrofia|inter|4|45|gym|ul4
g_pecho|Gimnasio|Más pecho|Cuatro días de torso y pierna con trabajo extra de pecho.|hipertrofia|inter|4|75|gym|ul4|Pecho
g_espalda|Gimnasio|Más espalda|Cuatro días de torso y pierna con remos y jalones de más.|hipertrofia|inter|4|75|gym|ul4|Espalda
g_hombro|Gimnasio|Hombros más anchos|Cuatro días con elevaciones laterales de sobra.|hipertrofia|inter|4|75|gym|ul4|Hombros
g_brazo3|Gimnasio|Más brazo en tres días|Tres días con un extra de bíceps y tríceps.|hipertrofia|inter|3|70|gym|tpf|Bíceps,Tríceps
g_abdomen|Gimnasio|Más abdomen|Tres días de cuerpo completo con abdomen extra.|hipertrofia|inter|3|60|gym|fb3|Abdominales
g_gemelo|Gimnasio|Gemelos que no crecen|Cuatro días con gemelos dos veces por semana, y de más.|hipertrofia|inter|4|75|gym|ul4|Gemelos
g_lumbar|Gimnasio|Sin cargar la zona lumbar|Tres días sin peso muerto pesado, remo con barra ni sentadilla con barra.|hipertrofia|inter|3|60|gym|fb3||lumbar
g_rodilla|Gimnasio|Con cuidado de las rodillas|Tres días sin zancadas profundas ni extensiones.|hipertrofia|inter|3|60|gym|fb3||rodilla
g_hombro_c|Gimnasio|Con cuidado del hombro|Tres días sin fondos ni press militar con barra.|hipertrofia|inter|3|60|gym|fb3||hombro
f_princ|Fuerza|Fuerza desde cero|Tres días para aprender los básicos y subir peso poco a poco.|fuerza|princ|3|60|gym|fb3
f_2|Fuerza|Fuerza en dos días|Básicos pesados, descansos largos y a casa.|fuerza|inter|2|75|gym|fb2
f_5|Fuerza|Fuerza en cinco días|Torso y pierna pesados, y tres días de apoyo.|fuerza|avanz|5|90|gym|ulppl
f_barra|Fuerza|Fuerza en el garaje|Tres días con barra, discos y un soporte.|fuerza|inter|3|75|barra|fb3
d_3|Perder grasa|Perder grasa en tres días|Pesas para no perder músculo y un final de cardio corto.|grasa|inter|3|60|gym|fb3
d_princ|Perder grasa|Perder grasa desde cero|Tres días sencillos de 45 minutos.|grasa|princ|3|45|gym|fb3
d_4|Perder grasa|Perder grasa en cuatro días|Torso y pierna con intervalos al terminar.|grasa|inter|4|60|gym|ul4
d_nada|Perder grasa|Perder grasa en casa sin material|Tres días cortos en el salón, con un final de cardio.|grasa|princ|3|30|nada|fb3
d_manc|Perder grasa|Perder grasa con mancuernas|Tres días de cuerpo completo y un final de cardio.|grasa|inter|3|45|manc|fb3
d_kb|Perder grasa|Perder grasa con una kettlebell|Tres días de cuerpo completo con una sola pesa.|grasa|inter|3|40|kb|fb3
p_3|Glúteo y pierna|Glúteo y pierna, tres días|Dos días de pierna y glúteo y uno de torso.|hipertrofia|princ|3|60|gym|glu3|Glúteos
p_4|Glúteo y pierna|Glúteo y pierna, cuatro días|Dos de pierna y glúteo y dos de torso.|hipertrofia|inter|4|70|gym|glu4|Glúteos
p_manc|Glúteo y pierna|Glúteo en casa con mancuernas|Tres días con un par de mancuernas y un banco.|hipertrofia|inter|3|50|manc|glu3|Glúteos
p_banda|Glúteo y pierna|Glúteo con gomas|Tres días con minibanda y goma larga.|hipertrofia|princ|3|45|banda|glu3|Glúteos
p_cuad|Glúteo y pierna|Más cuádriceps|Cuatro días de torso y pierna con extensiones de más.|hipertrofia|inter|4|75|gym|ul4|Cuádriceps
p_fem|Glúteo y pierna|Más femoral|Cuatro días con curl femoral y bisagra de más.|hipertrofia|inter|4|75|gym|ul4|Femoral
c_manc2|Casa|Mancuernas: dos días|Cuerpo completo dos veces por semana.|hipertrofia|princ|2|45|manc|fb2
c_manc30|Casa|Mancuernas en media hora|Tres días cortos de cuerpo completo.|hipertrofia|inter|3|30|manc|fb3
c_mancppl|Casa|Mancuernas: empuje, tirón y pierna|Tres días con más series por músculo.|hipertrofia|inter|3|60|manc|ppl3
c_manc5|Casa|Mancuernas: cinco días|Torso, pierna, empuje, tirón y pierna.|hipertrofia|avanz|5|50|manc|ulppl
c_barra3|Casa|Barra en casa: tres días|Cuerpo completo con barra, mancuernas y banco.|hipertrofia|inter|3|60|barra|fb3
c_barra4|Casa|Barra en casa: cuatro días|Torso y pierna con barra, mancuernas y banco.|hipertrofia|inter|4|70|barra|ul4
c_nada3|Casa|Sin material, tres días|Media hora en el suelo del salón. Para empezar hoy.|salud|princ|3|30|nada|fb3
c_nada4|Casa|Sin material, cuatro días|Torso y pierna solo con tu cuerpo.|hipertrofia|inter|4|45|nada|ul4
c_nada5|Casa|Sin material, cinco días|Sesiones de media hora casi a diario.|hipertrofia|inter|5|30|nada|ul5
c_nada45|Casa|Sin material, tres días más largos|Cuerpo completo en 45 minutos con variantes más duras.|hipertrofia|avanz|3|45|nada|fb3
b_3|Gomas y TRX|Gomas: cuerpo completo|Tres días con un juego de gomas. Cabe en una mochila.|hipertrofia|princ|3|45|banda|fb3
b_4|Gomas y TRX|Gomas: torso y pierna|Cuatro días con gomas y algo más de volumen.|hipertrofia|inter|4|50|banda|ul4
b_2|Gomas y TRX|Gomas: dos días|Uno arriba y otro abajo, sin salir de casa.|hipertrofia|princ|2|45|banda|tp2
b_30|Gomas y TRX|Gomas en media hora|Tres días cortos para viajes y semanas malas.|salud|princ|3|30|banda|fb3
t_3|Gomas y TRX|TRX: cuerpo completo|Tres días con las correas y el suelo.|hipertrofia|inter|3|45|trx|fb3
t_4|Gomas y TRX|TRX: torso y pierna|Cuatro días con las correas.|hipertrofia|inter|4|50|trx|ul4
t_princ|Gomas y TRX|TRX para empezar|Dos días. Tú eliges la dificultad con la inclinación.|salud|princ|2|40|trx|fb2
k_2|Kettlebell|Kettlebell: dos días|Cuerpo completo con una pesa. Para aprender a usarla.|salud|princ|2|40|kb|fb2
k_3|Kettlebell|Kettlebell: tres días|Cuerpo completo con una sola pesa.|hipertrofia|inter|3|45|kb|fb3
k_4|Kettlebell|Kettlebell: torso y pierna|Cuatro días con una pesa.|hipertrofia|inter|4|45|kb|ul4
v_bw4|Calistenia|Calistenia: torso y pierna|Cuatro días con una barra de dominadas.|hipertrofia|inter|4|50|bw|ul4
v_bw6|Calistenia|Calistenia: seis días|Empuje, tirón y pierna, dos vueltas.|hipertrofia|avanz|6|50|bw|ppl6
v_bw2|Calistenia|Calistenia: dos días|Cuerpo completo en el parque.|salud|princ|2|45|bw|fb2
s_2|Salud|Media hora, dos días|Lo mínimo que ya se nota. Cuerpo completo.|salud|princ|2|30|gym|fb2
s_4|Salud|En forma en cuatro días|Torso y pierna en 45 minutos y con margen.|salud|inter|4|45|gym|ul4
s_60|Salud|Fuerza a partir de los 60|Dos días en máquinas, con peso cómodo y descansos largos.|salud|princ|2|45|gym|fb2||maquinas,lumbar,rodilla
s_volver3|Salud|Volver al gimnasio en tres días|Cuerpo completo con margen para no acabar con agujetas de una semana.|volver|inter|3|45|gym|fb3
s_volverc|Salud|Volver a moverse en casa|Dos días de media hora sin material.|volver|princ|2|30|nada|fb2
m_gym2_30|Gimnasio|Gimnasio: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|gym|fb2||ver=1
m_gym3_45|Gimnasio|Gimnasio: 3 días de 45 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|45|gym|fb3||ver=1
m_gym4_30|Gimnasio|Gimnasio: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|gym|ul4||ver=1
m_gym5_45|Gimnasio|Gimnasio: 5 días de 45 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|45|gym|ulppl
m_gym5_60|Gimnasio|Gimnasio: 5 días de 60 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|60|gym|ulppl||ver=1
m_gym6_45|Gimnasio|Gimnasio: 6 días de 45 minutos|Empuje, tirón y pierna, dos vueltas.|hipertrofia|inter|6|45|gym|ppl6
m_gym3_90|Gimnasio|Gimnasio: 3 días de 70 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|90|gym|fb3||ver=1
m_gym4_90|Gimnasio|Gimnasio: 4 días de 70 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|90|gym|ul4||ver=1
m_manc2_30|Casa|Mancuernas: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|manc|fb2||ver=1
m_manc3_20|Casa|Mancuernas: 3 días de 20 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|20|manc|fb3||ver=1
m_manc4_30|Casa|Mancuernas: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|manc|ul4||ver=1
m_manc4_45|Casa|Mancuernas: 4 días de 45 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|45|manc|ul4||ver=2
m_manc5_30|Casa|Mancuernas: 5 días de 30 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|30|manc|ulppl||ver=1
m_manc6_30|Casa|Mancuernas: 6 días de 30 minutos|Empuje, tirón y pierna, dos vueltas.|hipertrofia|inter|6|30|manc|ppl6
m_msb2_30|Casa|Mancuernas sin banco: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|msb|fb2
m_msb3_30|Casa|Mancuernas sin banco: 3 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|30|msb|fb3
m_msb4_45|Casa|Mancuernas sin banco: 4 días de 45 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|45|msb|ul4
m_barra2_60|Casa|Barra en casa: 2 días de 60 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|60|barra|fb2
m_barra3_45|Casa|Barra en casa: 3 días de 45 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|45|barra|fb3||ver=1
m_barra4_45|Casa|Barra en casa: 4 días de 45 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|45|barra|ul4
m_barra5_60|Casa|Barra en casa: 5 días de 60 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|60|barra|ulppl
m_nada2_30|Casa|Sin material: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|nada|fb2
m_nada3_20|Casa|Sin material: 3 días de 20 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|20|nada|fb3||ver=1
m_nada4_20|Casa|Sin material: 4 días de 20 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|20|nada|ul4||ver=1
m_nada5_20|Casa|Sin material: 5 días de 20 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|20|nada|ulppl
m_nada6_30|Casa|Sin material: 6 días de 30 minutos|Empuje, tirón y pierna, dos vueltas.|hipertrofia|inter|6|30|nada|ppl6
m_banda2_30|Gomas y TRX|Gomas: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|banda|fb2
m_banda3_20|Gomas y TRX|Gomas: 3 días de 20 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|20|banda|fb3||ver=1
m_banda4_30|Gomas y TRX|Gomas: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|banda|ul4||ver=1
m_banda5_30|Gomas y TRX|Gomas: 5 días de 30 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|30|banda|ulppl
m_trx2_30|Gomas y TRX|TRX: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|trx|fb2
m_trx3_30|Gomas y TRX|TRX: 3 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|30|trx|fb3||ver=1
m_trx4_30|Gomas y TRX|TRX: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|trx|ul4||ver=1
m_kb2_30|Kettlebell|Kettlebell: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|kb|fb2||ver=1
m_kb3_30|Kettlebell|Kettlebell: 3 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|30|kb|fb3||ver=1
m_kb4_30|Kettlebell|Kettlebell: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|kb|ul4||ver=1
m_kb5_20|Kettlebell|Kettlebell: 5 días de 20 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|20|kb|ulppl
m_bw2_30|Calistenia|Calistenia: 2 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|2|30|bw|fb2
m_bw3_30|Calistenia|Calistenia: 3 días de 30 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|30|bw|fb3
m_bw3_60|Calistenia|Calistenia: 3 días de 60 minutos|Cuerpo completo en cada sesión.|hipertrofia|inter|3|60|bw|fb3
m_bw4_30|Calistenia|Calistenia: 4 días de 30 minutos|Un día arriba y otro abajo.|hipertrofia|inter|4|30|bw|ul4||ver=1
m_bw5_45|Calistenia|Calistenia: 5 días de 45 minutos|Torso y pierna, y luego empuje, tirón y pierna.|hipertrofia|inter|5|45|bw|ulppl
mg_gym2|Perder grasa|Perder grasa en el gimnasio, 2 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|2|45|gym|fb2||ver=2
mg_gym5|Perder grasa|Perder grasa en el gimnasio, 5 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|5|45|gym|ul5
mg_manc4|Perder grasa|Perder grasa con mancuernas, 4 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|4|30|manc|ul4
mg_msb3|Perder grasa|Perder grasa con mancuernas y sin banco, 3 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|3|30|msb|fb3||ver=1
mg_barra3|Perder grasa|Perder grasa con barra en casa, 3 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|3|45|barra|fb3||ver=2
mg_banda3|Perder grasa|Perder grasa con gomas, 3 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|3|30|banda|fb3||ver=1
mg_trx3|Perder grasa|Perder grasa con TRX, 3 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|3|30|trx|fb3||ver=2
mg_kb4|Perder grasa|Perder grasa con kettlebell, 4 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|4|30|kb|ul4
mg_bw3|Perder grasa|Perder grasa con una barra fija, 3 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|3|40|bw|fb3||ver=1
mg_nada4|Perder grasa|Perder grasa sin material, 4 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|4|30|nada|ul4
mg_nada5|Perder grasa|Perder grasa sin material, 5 días|Fuerza para conservar el músculo y cardio corto al final.|grasa|inter|5|20|nada|ul5||ver=1
mf_barra2|Fuerza|Fuerza con barra en casa, 2 días|Pocas repeticiones, descansos largos y peso que sube.|fuerza|inter|2|60|barra|fb2||ver=1
mf_barra4|Fuerza|Fuerza con barra en casa, 4 días|Pocas repeticiones, descansos largos y peso que sube.|fuerza|inter|4|75|barra|ul4||ver=1
mf_manc3|Fuerza|Fuerza con mancuernas, 3 días|Pocas repeticiones, descansos largos y peso que sube.|fuerza|inter|3|50|manc|fb3||ver=2
mf_bw3|Fuerza|Fuerza con una barra fija, 3 días|Pocas repeticiones, descansos largos y peso que sube.|fuerza|inter|3|50|bw|fb3||ver=2
mf_gym4|Fuerza|Fuerza en el gimnasio, 4 días|Pocas repeticiones, descansos largos y peso que sube.|fuerza|inter|4|75|gym|ul4||ver=2
mz_manc_pec|Casa|Más pecho con mancuernas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|manc|ul4|Pecho|ver=3
mz_manc_esp|Casa|Más espalda con mancuernas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|manc|ul4|Espalda|ver=4
mz_manc_abd|Casa|Más abdomen con mancuernas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|manc|ul4|Abdominales|ver=3
mz_manc_pie|Casa|Más pierna con mancuernas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|manc|ul4|Cuádriceps|ver=4
mz_banda_pec|Gomas y TRX|Más pecho con gomas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|banda|ul4|Pecho|ver=2
mz_banda_esp|Gomas y TRX|Más espalda con gomas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|banda|ul4|Espalda|ver=3
mz_banda_hom|Gomas y TRX|Más hombro con gomas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|banda|ul4|Hombros|ver=4
mz_banda_abd|Gomas y TRX|Más abdomen con gomas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|banda|ul4|Abdominales|ver=2
mz_banda_pie|Gomas y TRX|Más pierna con gomas|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|banda|ul4|Cuádriceps|ver=3
mz_nada_pec|Casa|Más pecho sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Pecho|ver=1
mz_nada_esp|Casa|Más espalda sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Espalda|ver=2
mz_nada_hom|Casa|Más hombro sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Hombros|ver=3
mz_nada_bra|Casa|Más brazo sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Bíceps,Tríceps|ver=4
mz_nada_abd|Casa|Más abdomen sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Abdominales|ver=2
mz_nada_pie|Casa|Más pierna sin material|Cuatro días de cuerpo entero con series de más para esa zona.|hipertrofia|inter|4|45|nada|ul4|Cuádriceps|ver=4
mc_manc_rod|Salud|Cuidar la rodilla con mancuernas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|manc|fb3||rodilla
mc_manc_lum|Salud|Cuidar la zona lumbar con mancuernas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|manc|fb3||lumbar
mc_manc_hom|Salud|Cuidar el hombro con mancuernas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|manc|fb3||hombro,ver=3
mc_banda_rod|Salud|Cuidar la rodilla con gomas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|banda|fb3||rodilla
mc_banda_lum|Salud|Cuidar la zona lumbar con gomas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|banda|fb3||lumbar
mc_banda_hom|Salud|Cuidar el hombro con gomas|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|banda|fb3||hombro,ver=2
mc_nada_rod|Salud|Cuidar la rodilla sin material|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|nada|fb3||rodilla
mc_nada_lum|Salud|Cuidar la zona lumbar sin material|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|nada|fb3||lumbar
mc_nada_hom|Salud|Cuidar el hombro sin material|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|40|nada|fb3||hombro,ver=2
mc_gym_codo|Salud|Cuidar el codo en el gimnasio|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|50|gym|fb3||codo,ver=2
mc_gym_muneca|Salud|Cuidar la muñeca en el gimnasio|Tres días sin los ejercicios que más cargan esa zona. Con dolor, consulta antes.|hipertrofia|inter|3|50|gym|fb3||muneca,ver=3
mp_banda|Gomas y TRX|Primeros meses con gomas|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|banda|fb3||ver=1
mp_trx|Gomas y TRX|Primeros meses con TRX|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|trx|fb3
mp_kb|Kettlebell|Primeros meses con kettlebell|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|kb|fb3||ver=1
mp_bw|Calistenia|Primeros meses con una barra fija|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|bw|fb3||ver=1
mp_barra|Casa|Primeros meses con barra en casa|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|barra|fb3||ver=1
mp_msb|Casa|Primeros meses con mancuernas y sin banco|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|msb|fb3||ver=1
mp_nada|Casa|Primeros meses sin material|Tres días sencillos para aprender y coger el hábito.|hipertrofia|princ|3|35|nada|fb3||ver=1
mv_manc|Salud|Volver a entrenar con mancuernas|Dos días suaves para las primeras semanas tras un parón.|volver|princ|2|35|manc|fb2||ver=2
mv_banda|Salud|Volver a entrenar con gomas|Dos días suaves para las primeras semanas tras un parón.|volver|princ|2|35|banda|fb2||ver=1
mv_kb|Salud|Volver a entrenar con kettlebell|Dos días suaves para las primeras semanas tras un parón.|volver|princ|2|35|kb|fb2||ver=1
h_pecho|Gimnasio|Día de pecho|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pecho
h_espalda|Gimnasio|Día de espalda|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=espalda
h_hombros|Gimnasio|Día de hombro|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=hombros
h_brazos|Gimnasio|Día de brazo|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=brazos
h_pierna|Glúteo y pierna|Día de pierna|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pierna
h_gluteo|Glúteo y pierna|Día de glúteo y pierna|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=gluteo
h_torso|Gimnasio|Día de torso|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=torso
h_abdomen|Gimnasio|Día de abdomen|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|30|gym|fb1||foco=abdomen
h_pecho_tri|Gimnasio|Día de pecho y tríceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pecho_tri
h_espalda_bi|Gimnasio|Día de espalda y bíceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=espalda_bi
h_pecho_bi|Gimnasio|Día de pecho y bíceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pecho_bi
h_espalda_tri|Gimnasio|Día de espalda y tríceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=espalda_tri
h_pecho_esp|Gimnasio|Día de pecho y espalda|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pecho_esp
h_pecho_hom|Gimnasio|Día de pecho y hombro|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=pecho_hom
h_espalda_hom|Gimnasio|Día de espalda y hombro|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=espalda_hom
h_hombro_brazo|Gimnasio|Día de hombro y brazo|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=hombro_brazo
h_hombro_abd|Gimnasio|Día de hombro y abdomen|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=hombro_abd
h_brazo_abd|Gimnasio|Día de brazo y abdomen|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|60|gym|fb1||foco=brazo_abd
h_biceps|Gimnasio|Día de bíceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|30|gym|fb1||foco=biceps
h_triceps|Gimnasio|Día de tríceps|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|30|gym|fb1||foco=triceps
h_gemelos|Glúteo y pierna|Día de gemelo|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|30|gym|fb1||foco=gemelos
h_manc_pecho|Casa|Día de pecho con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=pecho
h_manc_espalda|Casa|Día de espalda con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=espalda
h_manc_hombros|Casa|Día de hombro con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=hombros
h_manc_brazos|Casa|Día de brazo con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=brazos
h_manc_pierna|Glúteo y pierna|Día de pierna con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=pierna
h_manc_gluteo|Glúteo y pierna|Día de glúteo y pierna con mancuernas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|manc|fb1||foco=gluteo
h_banda_pecho|Gomas y TRX|Día de pecho con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=pecho
h_banda_espalda|Gomas y TRX|Día de espalda con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=espalda
h_banda_hombros|Gomas y TRX|Día de hombro con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=hombros
h_banda_brazos|Gomas y TRX|Día de brazo con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=brazos
h_banda_pierna|Glúteo y pierna|Día de pierna con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=pierna
h_banda_gluteo|Glúteo y pierna|Día de glúteo y pierna con gomas|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|banda|fb1||foco=gluteo
h_nada_pecho|Casa|Día de pecho sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=pecho
h_nada_espalda|Casa|Día de espalda sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=espalda
h_nada_hombros|Casa|Día de hombro sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=hombros
h_nada_brazos|Casa|Día de brazo sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=brazos
h_nada_pierna|Glúteo y pierna|Día de pierna sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=pierna
h_nada_gluteo|Glúteo y pierna|Día de glúteo y pierna sin material|Una sesión suelta, para hacerla hoy o sumarla a tu semana.|hipertrofia|inter|1|40|nada|fb1||foco=gluteo`.split('\n').map(l=>{
  const[id,cat,n,d,objetivo,nivel,dias,min,material,split,pr,ex]=l.split('|'),cfg={objetivo,nivel,dias:+dias,minutos:+min,material,split,prioridad:pr?pr.split(','):[]};
  if(ex)ex.split(',').forEach(x=>/^ver=/.test(x)?cfg.version=+x.slice(4):/^foco=/.test(x)?cfg.foco=x.slice(5):/maquinas|libre/.test(x)?cfg.pref=x:(cfg.molestias=cfg.molestias||[]).push(x));
  return{id:'w_'+id,cat,n,d,cfg}});

/* Con los ejercicios elegidos a mano. «@» abre una plantilla (id | tipo | nombre | qué es | nivel | material); cada línea es un día:
   «4x6-10» = series x repeticiones (o segundos) y, en los días por tiempos («~»), «8x20/40» = rondas x trabajo/descanso.
   El séptimo campo, si está, es el descanso entre series de toda la plantilla. */
`@ x_vol|Fuerza|Volumen, ligero e intenso|Tres días: uno de muchas series, uno suave y uno para subir el peso.|avanz|gym
Volumen: sentadilla_barra 5x5; press_banca_barra 5x5; remo_barra 5x5; plancha 3x40-60
Ligero: sentadilla_barra 2x5; press_militar_barra 3x5; dominadas 3x5-8; hiperextensiones 3x10-12
Intenso: sentadilla_barra 1x5; press_banca_barra 1x5; peso_muerto_barra 1x5; curl_barra 3x8-10; fondos_paralelas 3x6-10
@ x_banca|Fuerza|Subir el press banca|Tres días para añadir a tu semana: pesado, técnica y volumen.|inter|gym
Pesado: press_banca_barra 5x3-5; press_cerrado_barra 3x6-8; remo_barra 4x6-8; face_pulls 3x15-20
Técnica: press_banca_pausa 4x4-6; press_inclinado_mancuernas 3x8-12; jalon_pecho_polea 4x8-12; extension_triceps_polea 3x10-15
Volumen: press_banca_barra 4x8-10; fondos_paralelas 3x6-10; remo_mancuerna_unilateral 3x8-12; elevaciones_laterales 3x12-15
@ x_squat|Fuerza|Subir la sentadilla|Dos días de sentadilla: uno pesado y otro con pausa.|inter|gym
Pesado: sentadilla_barra 5x3-5; peso_muerto_rumano 3x6-8; prensa_piernas 3x8-12; plancha 3x40-60
Pausa y volumen: sentadilla_pausa 4x4-6; sentadilla_frontal 3x6-8; curl_femoral_sentado 3x10-12; gemelos_de_pie 3x10-15; hiperextensiones 3x10-12
@ x_muerto|Fuerza|Subir el peso muerto|Dos días: uno pesado desde el suelo y otro con déficit y espalda.|inter|gym
Pesado: peso_muerto_barra 4x3-5; sentadilla_frontal 3x5-8; remo_barra 4x6-8; w_paseo_granjero 3x30-45
Déficit y espalda: peso_muerto_deficit 3x5-6; peso_muerto_rumano 3x8-10; dominadas 3x5-8; hiperextensiones_lastradas 3x8-12; cable_crunch 3x10-15
@ x_olimpico|Fuerza|Arrancada y dos tiempos|Tres días para practicar los movimientos olímpicos con poco peso y buena técnica.|avanz|gym
Arrancada: power_snatch 5x2-3; snatch_pull 4x3; sentadilla_overhead 3x4-6; plancha 3x40-60
Dos tiempos: clean 5x2-3; push_jerk 4x2-3; sentadilla_frontal 4x3-5; remo_barra 3x6-8
Los dos: snatch 5x1-2; clean_and_jerk 5x1-2; sentadilla_barra 4x3-5; hiperextensiones 3x10-12
@ x_strong|Fuerza|Estilo strongman|Dos días de cargar, empujar y arrastrar cosas pesadas.|avanz|gym
Empujar y cargar: log_press 4x4-6; peso_muerto_trap_bar 4x4-6; w_paseo_granjero 4x30-40; w_saco_hombro 3x4-6
Arrastrar y aguantar: w_empuje_trineo 5x20-30; w_paseo_yugo 4x20-30; remo_barra_t 4x6-10; w_volteo_neumatico 3x4-6
@ x_circuito|Perder grasa|Circuito de 20 minutos|Sin material y sin pensar: 40 segundos de trabajo y 20 de descanso.|inter|nada
~ Circuito A: w_sentadilla_peso_corporal 4x40/20; flexiones_inclinadas 4x40/20; mountain_climbers 4x40/20; w_puente_gluteo_suelo 4x40/20; plancha 4x40/20
~ Circuito B: w_zancada_atras 4x40/20; w_plancha_arriba_abajo 4x40/20; w_patinador 4x40/20; superman 4x40/20; w_crunch_bicicleta 4x40/20
@ x_tabata|Perder grasa|Tabata, 20 y 10|Bloques de cuatro minutos: 20 segundos a tope y 10 de descanso.|inter|nada
~ Cuatro bloques: w_sentadilla_salto 8x20/10; flexiones 8x20/10; mountain_climbers 8x20/10; w_saltos_tijera 8x20/10
@ x_abs|Salud|Abdominales en diez minutos|En el suelo y sin material. Para el final de cualquier día.|princ|nada
~ Diez minutos: w_crunch_talones 2x40/20; plancha 2x40/20; crunch_bicicleta 2x40/20; plancha_lateral 2x30/15; w_tijeras 2x40/20
@ x_sinsaltos|Perder grasa|Intervalos sin saltos|Suda sin ruido y sin castigar las rodillas ni a los vecinos.|princ|nada
~ Sin saltos: w_marcha_sitio 3x60/20; w_sentarse_silla 3x40/20; w_flexiones_pared 3x40/20; w_puente_gluteo_suelo 3x40/20; w_gusano 3x40/20; w_marcha_sitio 3x60/20
@ x_hiit|Perder grasa|Intervalos con mancuernas|Veinte minutos de cuerpo entero con un par de mancuernas.|inter|manc
~ Veinte minutos: thruster_mancuernas 4x40/20; w_remo_renegado_manc 4x40/20; sentadilla_goblet 4x40/20; w_burpee_mancuernas 4x30/30; giro_ruso 4x40/20
@ x_gluteocasa|Glúteo y pierna|Glúteo en casa sin material|Dos días en la esterilla, sin comprar nada.|princ|nada|45
Día A: puente_gluteo_una_pierna 3x10-15; w_bulgara_pc 3x10-15; w_patada_burro 3x15-20; w_hidrante 3x15-20; w_puente_isometrico 3x30-45
Día B: w_puente_marcha 3x12-20; w_zancada_atras 3x10-15; w_curl_femoral_toalla 3x8-12; w_elevacion_pierna_lateral 3x15-20; w_frog_pump 3x20-30
@ x_mayores|Casa|Con una silla, para mayores|Levantarse, empujar, andar y equilibrio. Dos días sin prisa.|princ|nada|45
Día A: w_sentarse_silla 3x8-12; w_flexiones_pared 3x8-12; w_puente_gluteo_suelo 2x10-15; w_gemelos_escalon 2x10-15; w_marcha_sitio 3x45-60
Día B: w_subida_silla 2x8-10; bird_dog 2x8-10; w_flexiones_pared 3x8-12; w_elevacion_pierna_lateral 2x10-15; w_marcha_sitio 3x45-60
@ x_manana|Casa|Diez minutos por la mañana|Para despertar el cuerpo antes de la ducha.|princ|nada
~ Diez minutos: w_mov_gato_vaca 1x60/10; w_mov_mejor_del_mundo 2x45/10; w_sentadilla_peso_corporal 2x40/20; flexiones_inclinadas 2x40/20; w_puente_gluteo_suelo 2x40/20; plancha 2x30/20
@ x_oficina|Casa|Pausa en la oficina|Nueve minutos de pie, sin sudar y sin material.|princ|nada
~ Nueve minutos: w_est_cuello 2x30/5; w_mov_circulos_brazos 1x45/10; w_sentarse_silla 2x40/20; w_flexiones_pared 2x40/20; w_est_pecho 2x30/5; w_est_flexor 2x30/5; w_gemelos_escalon 1x45/10
@ x_hotel|Casa|De viaje, en el hotel|Dos sesiones entre la cama y la pared.|inter|nada
Día A: w_bulgara_pc 4x10-15; flexiones_pies_elevados 4x8-15; w_curl_femoral_toalla 3x8-12; pike_push_ups 3x6-12; w_sentadilla_pared 3x40-60
Día B: w_zancada_salto 3x10-16; flexiones_diamante 4x6-12; puente_gluteo_una_pierna 3x12-15; superman 3x12-15; plancha_lateral 3x30-45
@ x_fitball|Casa|Fitball: tronco y pierna|Dos días con una pelota grande.|princ|nada|60
Día A: w_sentadilla_pared_fitball 3x12-15; w_curl_femoral_fitball 3x8-12; w_crunch_fitball 3x12-15; w_hiperextension_fitball 3x12-15
Día B: w_flexiones_fitball 3x6-12; w_rodillas_fitball 3x8-12; w_pase_fitball 3x8-12; w_remover_olla 3x8-12; w_curl_femoral_fitball 3x8-12
@ x_anillas|Gomas y TRX|Anillas: torso|Dos días de anillas para quien ya hace dominadas y fondos.|avanz|trx
Tirón: w_dominada_anillas 4x4-8; w_remo_trx 4x8-12; w_face_pull_trx 3x10-15; w_curl_trx 3x8-12; w_l_sit 4x10-20
Empuje: w_fondos_anillas 4x4-8; w_flexiones_trx 4x8-12; w_aperturas_trx 3x6-10; w_triceps_trx 3x8-12; w_pica_trx 3x8-12
@ x_swing|Kettlebell|Swing y levantamiento turco|Dos ejercicios, tres días. Potencia y hombros a prueba de todo.|inter|kb|45
Día A: kettlebell_swing 10x10; turkish_get_up 5x1
Día B: swing_kettlebell_una_mano 10x10; turkish_get_up 5x1
Día C: kettlebell_swing 10x10; w_molino_kettlebell 3x5; w_halo_kettlebell 2x8
@ x_complejo|Kettlebell|Complejo con una pesa|Cinco ejercicios seguidos sin soltar la pesa. Veinte minutos.|avanz|kb
~ Complejo: kettlebell_swing 4x40/20; w_cargada_kettlebell 4x40/20; w_cargada_press_kettlebell 4x40/20; sentadilla_goblet 4x40/20; w_paseo_copa 4x40/40
@ x_dominada|Calistenia|Tu primera dominada|Tres días cortos hasta subir una vez la barbilla por encima de la barra.|princ|bw
Día A: colgado_barra 3x20-40; w_dominadas_escapulares 3x6-10; dominadas_negativas 4x3-5; remo_invertido 3x8-12
Día B: w_dominada_banda 4x5-8; remo_invertido_supino 3x8-12; colgado_barra 3x20-40; hollow_hold 3x20-30
Día C: dominadas_negativas 5x2-4; w_dominada_banda 3x6-10; w_dominadas_escapulares 3x8-12; superman 3x12-15
@ x_flexion|Calistenia|Tu primera flexión|Tres días cortos: de la pared al suelo, sin prisa.|princ|nada|60
Día A: w_flexiones_pared 3x12-20; flexiones_inclinadas 3x6-10; plancha 3x20-40
Día B: w_flexiones_rodillas 4x5-10; w_plancha_arriba_abajo 3x6-8; w_puente_gluteo_suelo 3x12-20
Día C: flexiones_inclinadas 4x8-12; w_flexiones_lentas 3x2-4; w_fondos_silla 3x6-10
@ x_pino|Calistenia|Aprender el pino|Tres días de muñecas, hombros y equilibrio en la pared.|inter|nada
Día A: w_mov_munecas 2x10-15; pike_push_ups 3x5-10; w_pino 5x15-30; hollow_hold 3x20-40
Día B: w_mov_munecas 2x10-15; w_pino 6x20-40; plancha_toque_hombro 3x10-20; w_paseo_oso 3x20-30
Día C: w_mov_munecas 2x10-15; w_flexiones_pino 4x2-5; w_pino 4x20-40; w_flexiones_seudoplancha 3x5-8
@ x_front|Calistenia|Camino al front lever|Tres días de tirón y tronco. Para quien ya hace diez dominadas.|avanz|bw
Día A: w_front_lever 6x8-15; dominadas_lastradas 4x4-6; remo_invertido_pies_elevados 3x8-12; hollow_hold 3x30-45
Día B: w_dominadas_arquero 4x4-6; w_front_lever 5x8-15; toes_to_bar 3x6-10; w_dominadas_escapulares 3x10-12
Día C: dominadas_pausa 4x4-6; dragon_flag 4x3-6; w_front_lever 5x8-15; remo_invertido 3x10-15
@ x_pistol|Calistenia|Sentadilla a una pierna|Dos días para llegar a la pistol sin perder el equilibrio.|inter|nada
Día A: sentadilla_pistol_asistida 4x4-8; w_bulgara_pc 3x10-15; w_est_tobillo 2x10-12; w_mov_cuclillas 3x30-60
Día B: w_subida_silla 4x8-12; sentadilla_cossack 3x6-10; w_camaron 3x3-6; gemelos_unilateral 3x10-15
@ x_muscle|Calistenia|Camino al muscle-up|Tres días de dominadas explosivas, fondos y transición.|avanz|bw
Tirón: dominadas 5x3-5; dominadas_lastradas 4x3-5; toes_to_bar 3x6-10; w_dominadas_escapulares 3x8-12
Empuje: fondos_paralelas_lastrados 4x4-6; fondos_paralelas 3x8-12; flexiones_palmada 4x4-6; hollow_hold 3x30-45
Transición: muscle_ups 5x1-3; dominadas_pausa 4x3-5; w_fondos_anillas 3x5-8; colgado_barra 3x30-60
@ x_tronco|Salud|Tronco firme|Tres sesiones cortas de estabilidad para acompañar lo que ya hagas.|princ|nada|30
Día A: dead_bug 3x8-12; plancha_lateral 3x20-40; bird_dog 3x8-10; w_puente_gluteo_suelo 3x12-15
Día B: plancha 3x20-45; w_puente_marcha 3x10-16; w_mov_gato_vaca 2x8-10; superman 3x10-12
Día C: w_plancha_lateral_cadera 3x8-12; dead_bug 3x8-12; bird_dog 3x8-10; w_plancha_inversa 3x20-30
@ x_postura|Salud|Hombros y espalda alta|Para quien pasa el día sentado: abrir el pecho y tirar atrás.|princ|banda|45
Día A: w_pull_apart 3x15-20; w_remo_sentado_banda 3x12-15; w_mov_angel_pared 2x8-12; w_est_pecho 2x30-45
Día B: w_face_pull_banda 3x12-20; w_rotacion_externa_banda 3x12-15; w_mov_toracica 2x8-10; w_nadador 3x10-15
@ x_correr|Cardio|De cero a correr|Tres días: andar y trotar a ratos, cada vez un poco más.|princ|nada
~ Suave: w_caminar_rapido 1x300/10; w_correr 6x60/90; w_caminar_rapido 1x300/10
~ Un poco más: w_caminar_rapido 1x300/10; w_correr 5x90/90; w_caminar_rapido 1x300/10
~ El largo: w_caminar_rapido 1x300/10; w_correr 4x180/90; w_caminar_rapido 1x300/10
@ x_correr2|Cardio|Correr más rápido|Tres días: series, ritmo y una tirada tranquila.|inter|nada
~ Intervalos: w_correr 1x600/60; w_correr 6x120/90; w_correr 1x300/10
~ Ritmo: w_correr 1x600/60; w_correr 3x480/120; w_correr 1x300/10
~ Tranquilo: w_correr 1x2700/10
@ x_sprints|Cardio|Cuestas y sprints|Dos días cortos y muy intensos. Calienta bien.|avanz|nada
~ Cuestas: w_correr 1x600/60; w_sprints 8x15/90; w_caminar_rapido 1x300/10
~ Sprints: w_correr 1x600/60; w_sprints 6x20/120; w_caminar_rapido 1x300/10
@ x_cinta|Cardio|Cinta inclinada, media hora|Andar cuesta arriba a buen paso. Fácil de repetir.|princ|gym
~ Media hora: w_cinta_inclinada 1x300/10; w_cinta_inclinada 1x1200/10; w_cinta_inclinada 1x300/10
@ x_bici|Cardio|Bici: base e intervalos|Dos días: uno largo y suave, otro de cambios de ritmo.|inter|gym
~ Base: bicicleta_estatica 1x2400/10
~ Intervalos: bicicleta_estatica 1x480/30; bicicleta_estatica 8x60/60; bicicleta_estatica 1x300/10
@ x_remo|Cardio|Remo: tres sesiones|Técnica, intervalos y una pieza larga en el ergómetro.|inter|gym
~ Técnica: remo_ergometro 6x120/60
~ Intervalos: remo_ergometro 1x300/60; remo_ergometro 8x60/60; remo_ergometro 1x300/10
~ Larga: remo_ergometro 1x1800/10
@ x_comba|Cardio|Comba en 15 minutos|Rondas cortas para aprender y para sudar.|princ|nada
~ Para aprender: box_comba 10x30/30; w_gemelos_escalon 2x40/20
~ Para sudar: box_comba 6x90/30; w_rodillas_arriba 3x30/30
@ x_hyrox|Cardio|Correr y fuerza, estilo Hyrox|Dos días que mezclan carrera, trineo, remo y zancadas.|avanz|gym
~ Mitad A: w_correr 1x300/30; w_empuje_trineo 4x30/30; w_correr 1x300/30; burpees 4x40/20; w_correr 1x300/30; remo_ergometro 1x300/30
~ Mitad B: w_correr 1x300/30; w_paseo_granjero 4x40/30; w_correr 1x300/30; zancadas_caminando 4x40/20; w_correr 1x300/30; wall_balls 5x40/20
@ x_nadar|Cardio|Nadar tres días|Largos cortos con descanso. De menos a más.|princ|nada
~ Técnica: w_nadar 10x45/30
~ Ritmo: w_nadar 1x300/60; w_nadar 8x60/30; w_nadar 1x300/10
~ Continuo: w_nadar 3x480/60
@ x_estirar|Estirar|Estirar todo el cuerpo|Doce minutos, de los gemelos al cuello. Una ronda por lado.|princ|nada
~ De abajo arriba: w_est_gemelo 2x30/5; w_est_isquios 2x40/5; w_est_flexor 2x40/5; w_est_figura4 2x40/5; w_est_mariposa 1x60/5; w_est_giro_tumbado 2x30/5; w_est_pecho 2x30/5; w_est_dorsal 1x45/5; w_est_hombro_cruzado 2x30/5; w_est_cuello 2x30/5
@ x_trascorrer|Estirar|Después de correr|Diez minutos para gemelos, isquios y cadera. Una ronda por lado.|princ|nada
~ Piernas: w_est_gemelo 2x40/5; w_est_soleo 2x40/5; w_est_isquios_tumbado 2x45/5; w_est_cuadriceps 2x40/5; w_est_flexor 2x45/5; w_est_figura4 2x45/5
@ x_sentado|Estirar|Si pasas el día sentado|Cuello, pecho, cadera e isquios en diez minutos.|princ|nada
~ Diez minutos: w_est_cuello 2x30/5; w_est_trapecio 2x30/5; w_est_pecho 2x40/5; w_mov_toracica 2x40/5; w_est_flexor 2x45/5; w_est_figura4 2x40/5; w_mov_gato_vaca 1x60/5
@ x_cadera|Estirar|Caderas más sueltas|Tres días de movilidad para sentarte en cuclillas sin caerte.|princ|nada
~ Día A: w_mov_circulos_cadera 2x40/10; w_est_9090 2x45/10; w_est_flexor 2x45/10; w_mov_cuclillas 3x40/20
~ Día B: w_est_rana 2x60/15; w_est_paloma 2x45/10; w_mov_mejor_del_mundo 2x45/10; w_mov_cuclillas 3x40/20
~ Día C: w_est_mariposa 2x60/10; w_est_9090 2x45/10; w_est_sofa 2x45/15; w_mov_cuclillas 3x45/20
@ x_espagat|Estirar|Hacia el espagat|Tres días de estiramientos largos. Meses, no semanas.|inter|nada
~ Día A: w_mov_balanceo_pierna 2x40/10; w_est_isquios_tumbado 3x60/10; w_est_flexor 3x60/10; w_est_sofa 2x60/15
~ Día B: w_est_rana 3x60/15; w_est_mariposa 2x90/10; sentadilla_cossack 2x40/20; w_est_isquios 3x60/10
~ Día C: w_mov_balanceo_pierna 2x40/10; w_est_paloma 3x60/10; w_est_sofa 3x60/15; w_mov_perro 2x60/10
@ x_calentar|Estirar|Calentar antes de las pesas|Ocho minutos para llegar con las articulaciones despiertas.|princ|nada
~ Ocho minutos: w_saltos_tijera 1x60/10; w_mov_circulos_brazos 1x40/10; w_mov_gato_vaca 1x40/10; w_mov_mejor_del_mundo 2x40/10; w_mov_balanceo_pierna 2x30/10; w_sentadilla_peso_corporal 1x45/10; w_mov_angel_pared 1x40/10
@ x_dormir|Estirar|Antes de dormir|Nueve minutos en la alfombra, respirando despacio.|princ|nada
~ Nueve minutos: w_est_nino 2x60/5; w_est_giro_tumbado 2x60/5; w_est_figura4 2x45/5; w_est_lumbar_rodillas 1x60/5; w_est_isquios_tumbado 2x45/5
@ x_torso|Estirar|Hombros y espalda sueltos|Movilidad de hombro y columna en diez minutos.|princ|nada
~ Diez minutos: w_mov_pase_hombro 2x40/10; w_mov_angel_pared 2x40/10; w_mov_libro 2x40/10; w_mov_toracica 2x40/10; w_est_dorsal 2x40/10; w_est_triceps 2x30/5
@ x_munecas|Estirar|Muñecas y antebrazos|Cinco minutos para quien teclea mucho o hace flexiones.|princ|nada
~ Cinco minutos: w_mov_munecas 2x45/10; w_est_antebrazo 4x30/5; w_est_biceps 2x30/5
@ dp_futbol|Deporte|Fuerza para fútbol|Dos días para correr más y cuidar isquios y aductores.|inter|gym
Día A: w_salto_largo 4x3-5; sentadilla_barra 3x5-6; nordic_curl_asistido 3x4-6; w_aduccion_tumbado 3x10-15; plancha_lateral 3x30-40
Día B: box_jumps 4x3-5; peso_muerto_rumano 3x6-8; sentadilla_bulgara 3x6-8; w_zancada_lateral_pc 3x8-10; w_gemelos_una_pierna_pc 3x10-15; w_pallof_banda 3x10-12
@ dp_futcasa|Deporte|Fútbol, en casa|Sin material: isquios, aductores, tobillo y tronco.|princ|nada
Día A: w_zancada_atras 3x8-12; w_puente_talones_lejos 3x10-15; w_aduccion_tumbado 3x12-15; w_equilibrio_una_pierna 3x30-45; plancha 3x30-45
Día B: w_zancada_lateral_pc 3x8-12; w_peso_muerto_una_pierna_pc 3x8-12; w_saltos_laterales 3x10-15; w_gemelos_escalon 3x12-20; plancha_lateral 3x20-40
@ dp_basket|Deporte|Fuerza para baloncesto|Dos días de saltos, pierna y hombro.|inter|gym
Día A: box_jumps 5x3; peso_muerto_trap_bar 4x4-6; press_hombro_mancuernas 3x6-8; dominadas 3x5-8; gemelos_de_pie 3x8-12
Día B: w_salto_vertical 4x4-6; sentadilla_barra 3x5-6; step_ups 3x8-10; remo_mancuerna_unilateral 3x8-10; w_desplazamiento_lateral 3x20-30; w_pallof_banda 3x10-12
@ dp_voley|Deporte|Fuerza para voleibol|Saltar más y tener el hombro a punto.|inter|gym
Día A: w_salto_vertical 5x3-5; sentadilla_barra 4x4-6; jalon_pecho_polea 3x8-10; w_rotacion_externa_banda 3x12-15; plancha 3x40-60
Día B: box_jumps 4x3-5; peso_muerto_rumano 3x6-8; press_hombro_mancuernas 3x8-10; face_pulls 3x12-15; gemelos_de_pie 3x10-15
@ dp_correr|Deporte|Fuerza para correr|Dos días cortos: pierna a una pierna, gemelo y tronco.|inter|gym
Día A: sentadilla_barra 3x5-6; w_peso_muerto_una_pierna_kettlebell 3x8-10; gemelos_de_pie 3x10-12; plancha_lateral 3x30-45
Día B: step_ups 3x8-10; hip_thrust 3x8-10; gemelos_sentado 3x12-15; w_paseo_maleta 3x30-45
@ dp_corrercasa|Deporte|Correr sin lesiones, en casa|Dos veces por semana, sin material.|princ|nada
Día A: w_bajada_escalon 3x8-10; w_puente_isometrico 3x30-45; w_gemelos_una_pierna_pc 3x10-15; w_elevacion_pierna_lateral 3x12-20; plancha 3x30-45
Día B: w_zancada_atras 3x8-12; w_peso_muerto_una_pierna_pc 3x8-10; w_gemelos_sentado_pc 3x15-20; w_andar_talones 3x20-30; plancha_lateral 3x20-40
@ dp_trail|Deporte|Montaña y trail|Subir con fuerza y bajar sin romperte las piernas.|inter|gym
Día A: step_ups 4x8-10; w_bajada_escalon 3x8-10; peso_muerto_rumano 3x6-8; gemelos_de_pie 4x8-12; plancha 3x40-60
Día B: sentadilla_bulgara 4x6-8; nordic_curl_asistido 3x4-6; gemelos_sentado 3x12-15; w_equilibrio_una_pierna 3x30-45; w_paseo_maleta 3x30-45
@ dp_bici|Deporte|Fuerza para la bici|Pierna pesada, espalda y tronco para aguantar la postura.|inter|gym
Día A: sentadilla_barra 4x4-6; peso_muerto_rumano 3x6-8; remo_bajo_polea 3x8-12; plancha 3x40-60
Día B: prensa_piernas 4x6-8; hip_thrust 3x8-10; press_plano_mancuernas 3x8-12; face_pulls 3x12-15; dead_bug 3x8-12
@ dp_nadar|Deporte|Fuerza para nadar|Dorsal, hombro sano y tronco firme.|inter|gym
Día A: dominadas 4x5-8; press_plano_mancuernas 3x6-8; w_jalon_brazos_rectos_banda 3x12-15; w_rotacion_externa_banda 3x12-15; hollow_hold 3x20-40
Día B: jalon_pecho_polea 4x8-10; sentadilla_barra 3x5-6; face_pulls 3x12-15; w_salto_vertical 3x5; plancha 3x40-60
@ dp_escalar|Deporte|Fuerza para escalar|Tirar, agarrar y equilibrar con empuje.|inter|gym
Día A: dominadas 5x3-5; w_dominada_isometrica 3x10-20; press_hombro_mancuernas 3x8-10; colgado_barra 3x20-40; elevacion_piernas_colgado 3x6-12
Día B: remo_invertido 4x8-10; fondos_paralelas 3x6-10; w_rotacion_externa_banda 3x12-15; reverse_wrist_curl_mancuernas 3x15-20; hollow_hold 3x20-40
@ dp_tenis|Deporte|Fuerza para tenis|Giro, piernas rápidas y un hombro que aguante.|inter|gym
Día A: w_balon_pared_giro 4x5-8; sentadilla_bulgara 3x6-8; remo_mancuerna_unilateral 3x8-10; w_rotacion_externa_banda 3x12-15; w_paseo_maleta 3x30-45
Día B: w_desplazamiento_lateral 4x20-30; peso_muerto_trap_bar 3x5-6; press_plano_mancuernas 3x8-10; w_lenador_banda 3x10-12; reverse_wrist_curl_mancuernas 3x15-20
@ dp_padel|Deporte|Fuerza para pádel|Dos días para codo, rodilla y giros.|princ|gym
Día A: sentadilla_goblet 3x8-10; w_zancada_lateral_pc 3x8-10; remo_bajo_polea 3x8-12; w_pallof_banda 3x10-12; wrist_curl_mancuernas 2x15-20
Día B: step_ups 3x8-10; peso_muerto_rumano_mancuernas 3x8-10; press_hombro_mancuernas 3x8-12; w_lenador_banda 3x10-12; reverse_wrist_curl_mancuernas 3x15-20
@ dp_golf|Deporte|Fuerza para golf|Cadera móvil, espalda firme y giro con fuerza.|princ|gym
Día A: w_mov_toracica 2x8-10; peso_muerto_kettlebell 3x8-10; w_balon_pared_giro 3x6-8; remo_bajo_polea 3x10-12; plancha_lateral 3x20-40
Día B: w_mov_9090_cambio 2x8-10; sentadilla_goblet 3x8-10; w_lenador_banda 3x10-12; press_plano_mancuernas 3x8-12; dead_bug 3x8-12
@ dp_rugby|Deporte|Fuerza para rugby|Tres días de masa, empuje y choque.|avanz|gym
Día A: sentadilla_barra 5x3-5; press_banca_barra 5x3-5; remo_barra 4x5-8; w_isometrico_cuello 3x15-20
Día B: power_clean 5x2-3; press_militar_barra 4x4-6; dominadas 4x5-8; trineo_empuje 4x20-30
Día C: peso_muerto_barra 4x3-5; press_inclinado_mancuernas 3x6-8; w_saco_hombro 3x4-6; paseo_granjero 3x30-40; plancha 3x40-60
@ dp_judo|Deporte|Fuerza para judo y lucha|Agarre, tirón, cadera y cuello.|inter|gym
Día A: peso_muerto_barra 4x3-5; dominadas 4x5-8; press_plano_mancuernas 3x6-8; w_isometrico_cuello 3x15-20; colgado_barra 3x20-40
Día B: w_saco_hombro 4x4-6; sentadilla_frontal 3x5-6; remo_barra 3x6-8; w_turco_saco 3x3-5; paseo_granjero 3x30-40
@ dp_mma|Deporte|Fuerza y fondo para MMA|Dos días de fuerza y uno de asaltos.|avanz|gym
Día A: peso_muerto_trap_bar 4x3-5; press_banca_barra 3x5-6; dominadas 4x5-8; w_isometrico_cuello 3x15-20; w_pallof_banda 3x10-12
Día B: w_swing_doble_kettlebell 4x8-10; sentadilla_bulgara 3x6-8; press_hombro_mancuernas 3x6-8; w_turco_saco 3x3-5; paseo_granjero 3x30-40
~ Asaltos: w_golpe_lateral_balon 3x60/30; w_sprawl 3x60/30; w_punetazos_sitio 3x60/30; w_paseo_oso 3x40/30; burpees 3x40/60
@ dp_esqui|Deporte|A punto para esquiar|Seis semanas antes de la nieve: piernas que no arden.|inter|nada
Día A: w_sentadilla_pared 4x40-60; w_saltos_laterales 4x10-15; w_zancada_atras 3x10-12; plancha_lateral 3x30-45
Día B: w_sentadilla_pulsos 3x15-20; w_sentadilla_patinador 3x5-8; w_puente_talones_lejos 3x12-15; w_patinador 4x20-30; plancha 3x40-60
@ dp_surf|Deporte|Fuerza para surf|Remar más y ponerte de pie de un salto.|inter|nada
Día A: flexiones 4x8-15; w_nadador 3x12-20; w_burpee_sin_salto 4x6-10; w_mov_cuclillas 3x30-45; plancha 3x40-60
Día B: w_flexiones_explosivas_rodillas 4x5-8; w_remo_toalla_suelo 3x10-15; w_sentadilla_salto 3x6-10; w_equilibrio_una_pierna 3x30-45; hollow_hold 3x20-40
@ dp_mano|Deporte|Fuerza para balonmano|Lanzar fuerte, saltar y aguantar el contacto.|inter|gym
Día A: w_pase_pecho_balon 4x5-8; press_banca_barra 4x4-6; dominadas 4x5-8; w_rotacion_externa_banda 3x12-15; plancha 3x40-60
Día B: box_jumps 4x3-5; sentadilla_barra 4x4-6; nordic_curl_asistido 3x4-6; press_hombro_mancuernas 3x6-8; w_balon_pared_giro 3x6-8
@ dp_senderismo|Deporte|Preparar una ruta de montaña|Piernas y espalda para caminar con mochila.|princ|nada
Día A: w_subida_silla 4x10-12; puente_gluteo 3x12-20; w_gemelos_escalon 3x15-20; bird_dog 3x8-12; plancha 3x20-40
Día B: w_bajada_escalon 3x8-12; w_zancada_atras 3x8-12; superman 3x10-15; w_equilibrio_una_pierna 3x30-45; plancha_lateral 3x20-30
@ dp_baile|Deporte|Fuerza para bailar|Puntas, equilibrio, cadera suelta y tronco firme.|princ|nada
Día A: w_gemelos_escalon 4x15-20; w_sentadilla_sumo_pc 3x12-15; w_equilibrio_una_pierna 3x30-45; w_pil_circulo_pierna 3x8-10; hollow_hold 3x20-30
Día B: w_andar_puntillas 3x20-30; w_zancada_lateral_pc 3x8-12; w_yoga_guerrero_3 3x20-30; w_pil_patada_lateral 3x12-15; plancha_lateral 3x20-40
@ dp_remo|Deporte|Fuerza para remo y piragua|Pierna, espalda y tronco: la cadena entera.|inter|gym
Día A: peso_muerto_barra 4x4-6; remo_barra 4x6-8; prensa_piernas 3x8-12; plancha 3x40-60
Día B: sentadilla_barra 4x4-6; dominadas 4x5-8; press_plano_mancuernas 3x8-10; w_giro_ruso_balon 3x12-20; hiperextensiones 3x10-12
@ dp_velocidad|Deporte|Más rápido en la salida|Salidas, saltos y series cortas con descanso largo.|avanz|nada
~ Sprints: w_caminar_rapido 1x300/10; w_pies_rapidos 4x10/50; w_sprints 6x10/120; w_salto_largo 5x15/60
~ Cuestas: w_correr 1x480/60; w_correr_cuestas 8x12/108; w_salto_una_pierna 4x15/45
@ py_empezar|Pilates y yoga|Pilates para empezar|En el suelo y despacio, para aprender a sujetar el abdomen.|princ|nada
~ En el suelo: w_respiracion_diafragma 1x60/10; w_pil_puente_articulado 2x45/15; w_pil_circulo_pierna 2x40/10; w_pil_estira_una 2x40/20; w_pil_patada_lateral 2x45/10; w_pil_natacion 2x30/20; w_pil_sierra 2x40/10; w_est_nino 1x60/5
@ py_abdomen|Pilates y yoga|Pilates: abdomen|Las cinco clásicas del abdomen, seguidas.|inter|nada
~ Quince minutos: w_pil_cien 1x100/20; w_pil_estira_una 3x40/15; w_pil_estira_dos 3x30/20; w_pil_tijera_alta 3x40/15; w_pil_criss_cross 3x40/20; w_pil_teaser 3x20/30; w_est_cobra 1x45/5
@ py_pierna|Pilates y yoga|Pilates: glúteo y pierna|De lado y boca arriba, sin saltos y sin peso.|princ|nada
~ Veinte minutos: w_pil_puente_articulado 3x45/15; w_puente_marcha 3x40/20; w_pil_patada_lateral 4x45/10; w_aduccion_tumbado 4x40/10; w_hidrante 4x35/10; w_est_figura4 2x45/5
@ py_completo|Pilates y yoga|Pilates de cuerpo completo|Tres días cortos, cada uno con su acento.|inter|nada
~ Abdomen: w_pil_cien 1x100/20; w_pil_roll_up 3x40/20; w_pil_estira_una 3x40/15; w_pil_criss_cross 3x40/20; plancha 3x40/20; w_pil_balon 3x30/20; w_pil_sierra 2x40/10
~ Espalda: w_pil_natacion 4x30/20; w_pil_cisne 4x30/20; superman 3x30/20; bird_dog 3x40/15; w_mov_libro 2x45/10; w_est_nino 1x60/5
~ Piernas: w_pil_puente_articulado 3x45/15; w_puente_marcha 3x40/20; w_pil_circulo_pierna 4x40/10; w_pil_patada_lateral 4x45/10; w_aduccion_tumbado 4x40/10; w_est_figura4 2x45/5
@ py_yogaini|Pilates y yoga|Yoga para empezar|Quince minutos con las posturas que más se repiten.|princ|nada
~ Quince minutos: w_mov_gato_vaca 1x60/10; w_mov_perro 2x45/10; w_yoga_guerrero_1 2x40/10; w_yoga_guerrero_2 2x40/10; w_yoga_triangulo 2x40/10; w_yoga_arbol 2x40/10; w_est_cobra 1x40/10; w_est_nino 1x60/10; w_respiracion_diafragma 1x120/5
@ py_sol|Pilates y yoga|Saludos al sol, ocho minutos|La misma secuencia, a tu ritmo, para despertar el cuerpo.|princ|nada
~ Ocho minutos: w_yoga_saludo_sol 6x60/10; w_est_nino 1x60/5
@ py_espalda|Pilates y yoga|Yoga para la espalda|Doce minutos suaves después de estar sentado.|princ|nada
~ Doce minutos: w_mov_gato_vaca 2x60/10; w_est_nino 1x60/10; w_est_cobra 2x30/10; w_mov_perro 2x45/10; w_est_paloma 2x45/10; w_est_giro_tumbado 2x45/5; w_yoga_piernas_pared 1x120/5
@ py_fuerza|Pilates y yoga|Yoga con fuerza|Piernas, equilibrio y brazos, sin prisa.|inter|nada
~ De pie: w_yoga_saludo_sol 4x60/10; w_yoga_silla 3x40/15; w_yoga_guerrero_2 4x40/10; w_yoga_guerrero_3 4x25/15; w_yoga_media_luna 4x25/15
~ En el suelo: w_mov_perro 2x45/10; w_plancha_arriba_abajo 3x30/20; w_yoga_barco 3x30/20; w_cuervo 5x15/30; w_yoga_camello 2x30/15; w_est_nino 1x60/5
@ py_equilibrio|Pilates y yoga|Yoga: equilibrio|Diez minutos sobre una pierna, con la pared cerca.|princ|nada
~ Diez minutos: w_yoga_arbol 4x40/10; w_equilibrio_una_pierna 4x30/10; w_yoga_guerrero_3 4x20/15; w_yoga_silla 2x30/15; w_mov_tobillo_circulos 2x30/5
@ py_noche|Pilates y yoga|Yoga antes de dormir|Diez minutos tumbado, con luz baja y sin prisa.|princ|nada
~ Diez minutos: w_est_nino 1x90/5; w_est_giro_tumbado 2x60/5; w_est_mariposa 1x90/5; w_yoga_piernas_pared 1x180/5; w_respiracion_diafragma 1x120/5
@ e_rodillo|Estirar|Rodillo, diez minutos|Piernas, glúteo y espalda con el rodillo de espuma.|princ|nada
~ Diez minutos: w_rodillo_gemelo 2x45/5; w_rodillo_cuadriceps 2x60/5; w_rodillo_gluteo 2x45/5; w_rodillo_espalda 2x60/5; w_est_nino 1x60/5
@ e_cinco|Estirar|Movilidad diaria, cinco minutos|Lo mínimo para no oxidarte. Cualquier día, a cualquier hora.|princ|nada
~ Cinco minutos: w_mov_gato_vaca 1x45/5; w_mov_mejor_del_mundo 2x40/5; w_mov_cuclillas 1x45/5; w_mov_circulos_brazos 1x30/5; w_mov_columna_segmentada 1x45/5
@ e_tobillo|Estirar|Tobillos más sueltos|Para bajar más en sentadilla y pisar mejor.|princ|nada
~ Doce minutos: w_mov_tobillo_circulos 2x30/5; w_est_tobillo 4x40/10; w_est_soleo 2x45/5; w_est_gemelo 2x45/5; w_mov_cuclillas 3x40/20; w_andar_talones 2x30/10
@ e_lumbar|Estirar|Aliviar la espalda baja|Diez minutos tranquilos, sin forzar. Si el dolor sigue, consulta.|princ|nada
~ Diez minutos: w_mov_gato_vaca 2x60/5; w_est_lumbar_rodillas 2x45/5; w_est_piriforme 2x45/5; w_est_flexor 2x45/5; w_est_giro_tumbado 2x45/5; w_est_nino 1x60/5
@ e_cuello|Estirar|Cuello y hombros, en la silla|Cuatro minutos sin levantarte del escritorio.|princ|nada
~ Cinco minutos: w_mov_cuello_giros 1x40/5; w_retraccion_barbilla 1x40/5; w_est_trapecio 2x30/5; w_mov_hombros_circulos 1x40/5; w_est_hombro_cruzado 2x30/5; w_est_columna_silla 2x30/5
@ e_postpierna|Estirar|Después de un día de pierna|Ocho minutos para cuádriceps, femoral, glúteo y gemelo.|princ|nada
~ Ocho minutos: w_est_cuadriceps 2x40/5; w_est_isquios_tumbado 2x45/5; w_est_figura4 2x45/5; w_est_gemelo 2x35/5; w_est_mariposa 1x60/5
@ e_posttorso|Estirar|Después de un día de torso|Pecho, dorsal, hombro y brazos en ocho minutos.|princ|nada
~ Ocho minutos: w_est_pecho 2x40/5; w_est_dorsal 2x40/5; w_est_hombro_cruzado 2x35/5; w_est_triceps 2x30/5; w_est_biceps 2x30/5; w_mov_libro 2x40/5
@ e_antescorrer|Estirar|Calentar antes de correr|Cinco minutos en movimiento. Los estiramientos largos, después.|princ|nada
~ Cinco minutos: w_marcha_sitio 1x45/5; w_mov_balanceo_pierna 2x30/5; w_mov_zancada_giro 1x45/5; w_talones_gluteo 1x30/10; w_rodillas_arriba 1x30/10; w_saltos_tobillo 2x20/10
@ e_bici|Estirar|Después de la bici|Cadera, espalda y cuello, que pasan horas encogidos.|princ|nada
~ Ocho minutos: w_est_flexor 2x45/5; w_est_cuadriceps_tumbado 2x40/5; w_est_isquios_pie 2x40/5; w_est_cobra 2x30/5; w_mov_toracica 2x40/5; w_est_trapecio 2x30/5
@ e_nadar|Estirar|Después de nadar|Hombros, dorsal y tobillos en siete minutos.|princ|nada
~ Siete minutos: w_est_dorsal 2x40/5; w_est_hombro_cruzado 2x35/5; w_est_pecho_suelo 2x40/5; w_est_hombro_toalla 2x30/5; w_est_dedos_pie 2x30/5; w_mov_libro 2x40/5
@ e_silla|Estirar|Estirar en una silla|Para quien no puede o no quiere tumbarse en el suelo.|princ|nada
~ Diez minutos: w_mov_cuello_giros 2x30/5; w_mov_hombros_circulos 2x30/5; w_est_columna_silla 4x30/5; w_mov_tobillo_circulos 2x40/5; w_est_antebrazo 2x30/5; w_abrir_cerrar_manos 2x30/5; w_respiracion_diafragma 1x60/5
@ e_puente|Estirar|Camino al puente|Hombros y espalda para levantarte en arco.|inter|nada
~ Día A: w_mov_pase_hombro 3x40/10; w_est_pecho_suelo 2x45/10; w_est_cobra 3x30/10; w_mov_puente_brazo 4x30/15; w_puente_isometrico 3x30/20
~ Día B: w_mov_toracica 2x45/10; w_est_flexor 2x45/10; w_yoga_camello 3x30/15; w_puente_completo 4x15/40; w_est_nino 1x60/5
@ c_bici|Cardio|Bici: quince minutos intensos|Ocho sprints con descanso largo. Corto y de verdad.|inter|gym
~ Quince minutos: bicicleta_estatica 1x240/10; bicicleta_estatica 8x20/45; bicicleta_estatica 1x120/10
@ c_eliptica|Cardio|Elíptica sin aburrirte|Veinticinco minutos cambiando de ritmo cada poco.|princ|gym
~ Intervalos: eliptica 1x300/10; eliptica 6x60/90; eliptica 1x240/10
@ c_escaleras|Cardio|Las escaleras de casa|Doce minutos subiendo y bajando. Baja andando.|inter|nada
~ Doce minutos: w_marcha_sitio 1x60/10; w_subir_escaleras 10x30/30; w_est_gemelo 2x30/5
@ c_5k|Cardio|Tus primeros 5 km|Tres días: ya trotas veinte minutos y quieres llegar a cinco.|princ|nada
~ Suave: w_caminar_rapido 1x180/10; w_correr 3x480/60; w_caminar_rapido 1x180/10
~ Intervalos: w_correr 1x480/60; w_correr 6x60/90; w_correr 1x300/10
~ El largo: w_correr 2x900/60; w_caminar_rapido 1x300/10
@ c_10k|Cardio|Preparar 10 km|Cuatro días: series, ritmo, suave y tirada larga.|inter|nada
~ Intervalos: w_correr 1x720/60; w_correr 6x240/90; w_correr 1x480/10
~ Suave: w_correr 1x2400/10
~ Ritmo: w_correr 1x600/60; w_correr 2x900/120; w_correr 1x480/10
~ El largo: w_correr 1x4200/10
@ c_media|Cardio|Hacia la media maratón|Cuatro días con la tirada larga como sesión central.|avanz|nada
~ Intervalos: w_correr 1x900/60; w_correr 5x360/120; w_correr 1x600/10
~ Suave: w_correr 1x2700/10
~ Ritmo: w_correr 1x720/60; w_correr 1x1800/60; w_correr 1x600/10
~ El largo: w_correr 1x6000/10
@ c_fartlek|Cardio|Fartlek de media hora|Cambios de ritmo sin mirar el reloj cada metro.|inter|nada
~ Media hora: w_correr 1x480/10; w_fartlek 8x60/60; w_correr 1x360/10
@ c_andar|Cardio|Andar con intención|Tres paseos por semana: uno largo, uno rápido y uno con cuestas.|princ|nada
~ El largo: w_caminar_rapido 1x3600/10
~ Ritmo: w_caminar_rapido 1x300/10; w_caminar_rapido 5x180/60; w_caminar_rapido 1x300/10
~ Cuestas: w_marcha_nordica 1x2400/10
@ c_salon|Cardio|Cardio en el salón, sin saltos|Quince minutos de pie. Los vecinos ni se enteran.|princ|nada
~ Quince minutos: w_marcha_sitio 2x60/10; w_punetazos_sitio 3x45/15; w_paso_boxeador 3x45/15; w_desplazamiento_lateral 3x40/20; w_talones_gluteo 3x40/20; w_marcha_sitio 1x60/5
@ c_bailar|Cardio|Bailar veinte minutos|Pon cinco canciones y no te sientes entre una y otra.|princ|nada
~ Veinte minutos: w_bailar 5x220/20
@ c_step|Cardio|Step en veinte minutos|Subir y bajar un escalón de mil maneras.|princ|nada
~ Veinte minutos: w_subida_step 4x60/15; w_rodilla_step 4x45/15; w_step_lateral 4x45/15; w_flexiones_step 3x30/20; w_fondos_step 3x30/20
@ c_agua|Cardio|En la piscina, sin nadar|Media hora en el agua que no castiga las rodillas.|princ|nada
~ Media hora: w_aquagym 1x300/20; w_aquagym 8x120/30; w_aquagym 1x240/10
@ c_sombra|Cardio|Boxeo de sombra, cinco asaltos|Asaltos de dos minutos y tronco para terminar.|inter|nada
~ Asaltos: w_paso_boxeador 1x120/30; w_punetazos_sitio 5x120/60; plancha 2x45/15; crunch_bicicleta 2x40/20
@ c_mezcla|Cardio|Un poco de cada máquina|Diez minutos en cada una y a casa.|princ|gym
~ Media hora: w_cinta_inclinada 1x600/60; bicicleta_estatica 1x600/60; eliptica 1x600/10
@ d_depie|Perder grasa|De pie, sin tirarte al suelo|Veinte minutos sin tumbarte ni una vez.|princ|nada
~ Veinte minutos: w_marcha_sitio 2x60/10; sentadilla_peso_corporal 4x40/20; w_flexiones_pared 4x40/20; w_zancada_atras 4x40/20; w_punetazos_sitio 4x40/20; w_patinador 2x40/20
@ d_kb15|Perder grasa|Kettlebell en quince minutos|Swing, sentadilla y press, sin soltar casi la pesa.|inter|kb
~ Quince minutos: kettlebell_swing 5x30/30; w_sentadilla_frontal_kettlebell 4x30/30; w_push_press_kettlebell 4x30/30; w_remo_gorila 2x40/20
@ d_banda|Perder grasa|Circuito con gomas|Veinte minutos de cuerpo entero con una goma larga.|princ|banda
~ Veinte minutos: w_sentadilla_banda 4x40/20; w_remo_inclinado_banda 4x40/20; w_press_militar_banda 4x40/20; w_peso_muerto_banda 4x40/20; w_marcha_sitio 4x40/20
@ d_balon|Perder grasa|Circuito con balón medicinal|Lanzar, golpear y levantarte del suelo.|inter|gym
~ Veinte minutos: w_lanzamiento_balon 4x30/30; w_sentadilla_press_balon 4x40/20; w_giro_ruso_balon 4x40/20; w_golpe_lateral_balon 4x30/30; w_burpee_balon 4x30/30
@ d_metab|Perder grasa|Barra y sudor|Dos días de complejos con barra y remo al final.|avanz|gym
Día A: peso_muerto_rumano 4x8-10; remo_barra 4x8-10; press_militar_barra 4x6-8; trineo_empuje 4x20-30
Día B: sentadilla_frontal 4x6-8; press_banca_barra 4x8-10; dominadas 4x5-8; paseo_granjero 4x30-40
@ d_manc4|Perder grasa|Mancuernas y pulso arriba|Tres días de parejas de ejercicios sin descansos largos.|inter|manc
~ Día A: sentadilla_goblet 4x40/20; w_remo_abierto_mancuernas 4x40/20; w_zancada_atras 4x40/20; flexiones 4x30/30; plancha 3x40/20
~ Día B: peso_muerto_rumano_mancuernas 4x40/20; press_hombro_mancuernas 4x40/20; w_zancada_cruzada 4x40/20; mountain_climbers 4x30/30; crunch_bicicleta 3x40/20
~ Día C: w_cluster_mancuernas 4x30/30; w_remo_renegado_manc 4x30/30; zancadas_mancuernas 4x40/20; curl_martillo 3x40/20; w_burpee_mancuernas 4x20/40
@ gg_primer|Gimnasio|Tu primer día de gimnasio|Seis máquinas, poco peso y cuarenta minutos. Repítelo tres veces.|princ|gym
Cuerpo completo: prensa_piernas 2x10-15; press_pecho_maquina 2x10-15; jalon_pecho_polea 2x10-15; curl_femoral_sentado 2x10-15; press_hombro_maquina 2x10-15; plancha 2x20-30
@ gg_polea|Gimnasio|Todo en la polea|Dos días sin moverte de la torre de poleas.|inter|gym
Día A: jalon_pecho_polea 4x8-12; cable_fly_polea 4x10-15; elevaciones_polea_lateral 3x12-15; extension_triceps_polea 3x10-15; cable_crunch 3x10-15
Día B: remo_bajo_polea 4x8-12; patada_gluteo_polea 3x12-15; abduccion_polea 3x12-15; face_pulls 3x12-20; curl_polea_alta 3x10-15
@ gg_super|Gimnasio|Superseries de opuestos|Parejas de ejercicios opuestos: haces el doble en el mismo rato.|inter|gym
Día A: press_banca_barra 4x6-10; remo_barra 4x6-10; elevaciones_laterales 3x12-15; face_pulls 3x12-15; curl_mancuernas 3x10-12; extension_triceps_polea 3x10-12
Día B: sentadilla_barra 4x6-10; peso_muerto_rumano 3x8-10; extensiones_cuadriceps 3x10-15; curl_femoral_sentado 3x10-15; gemelos_de_pie 3x10-15; cable_crunch 3x10-15
@ gg_alto|Gimnasio|Pecho alto|Dos días para añadir, con el banco siempre inclinado.|inter|gym
Día A: press_inclinado_barra 4x6-8; press_inclinado_mancuernas 3x8-12; cable_fly_polea 3x12-15; elevaciones_laterales 3x12-15
Día B: press_inclinado_mancuernas 4x8-10; press_inclinado_maquina 3x10-12; flexiones_pies_elevados 3x8-15; extension_triceps_overhead 3x10-15
@ gg_ancha|Gimnasio|Espalda más ancha|Dos días de tirar desde arriba.|inter|gym
Día A: dominadas 4x5-8; jalon_pecho_polea 3x8-12; remo_mancuerna_unilateral 3x8-12; pull_over_mancuerna 3x10-12; curl_inclinado 3x8-12
Día B: jalon_maquina 4x8-12; chin_ups_supino 3x5-10; remo_bajo_polea 3x10-12; face_pulls 3x12-15; curl_martillo 3x10-12
@ gg_densa|Gimnasio|Espalda más densa|Dos días de remos y peso muerto.|inter|gym
Día A: peso_muerto_barra 3x4-6; remo_barra 4x6-8; remo_apoyado_mancuernas 3x8-12; encogimientos_mancuernas 3x10-15
Día B: remo_barra_t 4x6-10; remo_bajo_polea 3x8-12; remo_alto_maquina 3x10-12; hiperextensiones 3x10-15; pajaros_maquina 3x12-15
@ gg_vtaper|Gimnasio|Hombro ancho y cintura firme|Tres días: hombro, dorsal y abdomen por delante de todo.|inter|gym
Día A: press_hombro_mancuernas 4x6-10; jalon_pecho_polea 4x8-12; elevaciones_laterales 4x12-20; cable_crunch 3x10-15
Día B: sentadilla_barra 3x6-10; peso_muerto_rumano 3x8-10; elevaciones_polea_lateral 3x12-20; elevacion_piernas_colgado 3x8-15; gemelos_de_pie 3x10-15
Día C: dominadas 4x5-8; press_inclinado_mancuernas 3x8-12; pajaros_maquina 4x12-20; remo_bajo_polea 3x10-12; plancha_lateral 3x30-45
@ gg_brazo20|Gimnasio|Brazos por parejas|Tres parejas de bíceps y tríceps para el final del día.|inter|gym
Bíceps y tríceps: curl_barra 3x8-10; extension_triceps_polea 3x10-12; curl_inclinado 2x10-12; extension_triceps_overhead 2x10-12; curl_martillo 2x10-15; patada_triceps 2x12-15
@ gg_trapecio|Gimnasio|Trapecio y cuello|Un día corto para añadir una o dos veces por semana.|inter|gym
Cuello y agarre: encogimientos_barra 4x8-12; paseo_granjero 3x30-45; face_pulls 3x12-20; w_isometrico_cuello 3x15-20; w_retraccion_barbilla 2x10-15
@ gg_hotel|Gimnasio|Gimnasio de hotel|Mancuernas, un banco y una cinta. Dos días que valen.|inter|gym
Día A: sentadilla_goblet 4x10-15; press_plano_mancuernas 4x8-12; remo_mancuerna_unilateral 4x8-12; elevaciones_laterales 3x12-20; plancha 3x40-60
Día B: sentadilla_bulgara 3x8-12; peso_muerto_rumano_mancuernas 4x8-12; press_hombro_mancuernas 3x8-12; curl_mancuernas 3x10-12; extension_triceps_overhead 3x10-12
@ gg_piernamaq|Gimnasio|Pierna solo con máquinas|Un día completo sin barra en la espalda.|princ|gym
Pierna: prensa_piernas 4x8-12; curl_femoral_sentado 3x10-12; extensiones_cuadriceps 3x10-15; hip_thrust_maquina 3x8-12; abducciones_maquina 3x12-20; gemelos_sentado 3x12-15
@ gg_german|Gimnasio|Diez series de diez|Dos días de mucho volumen con poco peso. Un mes y a otra cosa.|avanz|gym
Torso: press_banca_barra 10x10; remo_barra 10x10; elevaciones_laterales 3x12-15
Pierna: sentadilla_barra 10x10; curl_femoral_sentado 5x10; gemelos_de_pie 3x12-15
@ ff_531|Fuerza|Un básico al día|Cuatro días: cada uno gira en torno a un solo levantamiento.|inter|gym
Press militar: press_militar_barra 5x3-5; press_hombro_mancuernas 4x8-10; dominadas 5x5-8; fondos_paralelas 3x6-10
Peso muerto: peso_muerto_barra 3x3-5; peso_muerto_rumano 4x8-10; elevacion_piernas_colgado 4x8-12
Press banca: press_banca_barra 5x3-5; press_plano_mancuernas 4x8-10; remo_mancuerna_unilateral 5x8-10; curl_barra 3x8-10
Sentadilla: sentadilla_barra 5x3-5; prensa_piernas 4x8-10; curl_femoral_sentado 4x10-12; gemelos_de_pie 3x10-15
@ ff_militar|Fuerza|Subir el press militar|Dos días: uno pesado y otro de volumen, con espalda alta.|inter|gym
Pesado: press_militar_barra 5x3-5; press_cerrado_barra 3x6-8; dominadas 4x5-8; elevaciones_laterales 3x12-15
Volumen: press_militar_barra 4x6-8; press_inclinado_mancuernas 3x8-10; face_pulls 4x12-15; extension_triceps_overhead 3x10-12
@ ff_domlastre|Fuerza|Dominadas con lastre|Tres días de tirón cuando ya haces diez seguidas.|avanz|gym
Pesado: dominadas_lastradas 5x3-5; remo_barra 3x6-8; w_dominadas_escapulares 3x8-10
Volumen: dominadas 5x5-8; remo_bajo_polea 3x8-12; curl_martillo 3x8-12
Técnica: w_dominadas_explosivas 5x2-4; dominadas_pausa 3x3-5; hollow_hold 3x30-45
@ ff_agarre|Fuerza|Agarre de hierro|Un día corto: aplastar, pinzar, colgarse y cargar.|inter|gym
Cuello y agarre: paseo_granjero 4x30-45; w_paseo_pinza_disco 3x20-30; colgado_barra 3x30-60; w_apretar_pinza 3x8-12; reverse_wrist_curl_mancuernas 3x15-20
@ ff_potencia|Fuerza|Potencia: saltar y lanzar|Dos días para ser más explosivo, con mucho descanso.|avanz|gym
Día A: box_jumps 5x3; w_lanzamiento_atras_balon 5x3-5; power_clean 5x2-3; sentadilla_barra 3x3-5
Día B: w_salto_largo 5x3; w_pase_pecho_balon 5x3-5; w_sentadilla_salto_mancuernas 4x3-5; push_press_barra 4x3-5
@ ff_kb|Fuerza|Fuerza con kettlebells|Tres días con dos pesas y pocas repeticiones.|inter|kb
Día A: w_press_doble_kettlebell 5x3-5; w_sentadilla_doble_kettlebell 4x5-6; w_remo_doble_kettlebell 4x6-8
Día B: w_swing_doble_kettlebell 5x8-10; w_press_suelo_kettlebell 4x5-8; w_paseo_camarero 3x30-40
Día C: w_cargada_press_kettlebell 5x3-5; w_peso_muerto_una_pierna_kettlebell 3x6-8; w_remo_gorila 4x6-8; w_paseo_maleta_kettlebell 3x30-40
@ ff_powerini|Fuerza|Primeros meses de powerlifting|Tres días para aprender sentadilla, banca y peso muerto.|princ|gym
Sentadilla: sentadilla_barra 4x5; press_banca_barra 3x6-8; remo_bajo_polea 3x8-12; plancha 3x30-45
Press banca: press_banca_barra 4x5; sentadilla_goblet 3x8-10; jalon_pecho_polea 3x8-12; face_pulls 3x12-15
Peso muerto: peso_muerto_barra 4x4-5; press_hombro_mancuernas 3x8-10; prensa_piernas 3x8-12; hiperextensiones 3x10-12
@ gl_polea|Glúteo y pierna|Glúteo en la polea|Un día para añadir: patadas, abducciones y tirón entre piernas.|inter|gym
Glúteo y pierna A: patada_gluteo_polea 4x10-15; abduccion_polea 3x12-15; hip_thrust 4x8-12; hiperextensiones 3x12-15
@ gl_sinrodilla|Glúteo y pierna|Glúteo sin cargar la rodilla|Dos días de cadera: puentes, bisagras y abducción.|princ|gym
Glúteo y pierna A: hip_thrust 4x8-12; peso_muerto_rumano_mancuernas 3x8-12; abducciones_maquina 3x15-20; w_frog_pump 3x20-30
Glúteo y pierna B: hip_thrust_maquina 4x10-12; hiperextensiones 3x12-15; patada_gluteo_polea 3x12-15; w_almeja_banda 3x15-20
@ gl_20|Glúteo y pierna|Glúteo en veinte minutos|Una minibanda y la alfombra, tres veces por semana.|princ|banda
~ Día A: w_puente_gluteo_miniband 5x45/25; w_hidrante_miniband 5x40/20; w_monster_walk 5x40/20; w_frog_pump 4x40/20
~ Día B: w_sentadilla_miniband 5x45/25; w_almeja_banda 5x40/20; w_patada_gluteo_banda 5x40/20; w_abduccion_sentado_banda 4x40/20
~ Día C: puente_gluteo_una_pierna 5x45/25; w_abduccion_sentado_banda 5x40/20; w_frog_pump 5x40/20; w_hidrante_miniband 4x40/20
@ gl_avanz|Glúteo y pierna|Glúteo: tres días serios|Pesado, medio y de muchas repeticiones.|avanz|gym
Pesado: hip_thrust 5x4-6; sentadilla_barra 4x5-6; peso_muerto_rumano 3x6-8
Volumen: sentadilla_bulgara 4x8-10; hip_thrust 4x8-12; hiperextensiones 3x10-15; abducciones_maquina 3x12-20
Ligero: step_ups 3x10-12; patada_gluteo_polea 3x15-20; w_abduccion_banda 3x20-30; w_frog_pump 3x25-40
@ gl_kb|Glúteo y pierna|Glúteo y femoral con kettlebell|Dos días de swing, bisagra y puente.|inter|kb
Día A: kettlebell_swing 5x12-15; w_hip_thrust_kettlebell 4x10-15; w_zancada_atras_kettlebell 3x8-10; w_paseo_maleta_kettlebell 3x30-40
Día B: w_peso_muerto_una_pierna_kettlebell 4x8-10; w_sentadilla_sumo_kettlebell 4x10-12; w_swing_muerto_kettlebell 4x8-10; w_gemelos_kettlebell 3x12-20
@ gl_aductor|Glúteo y pierna|Aductores y abductores|Un día corto para la cara interna y externa del muslo.|inter|gym
Pierna: sentadilla_sumo_mancuerna 4x10-12; w_zancada_lateral_kettlebell 3x8-10; abducciones_maquina 3x12-20; w_aduccion_banda 3x12-20; w_monster_walk 3x20-30
@ ca_unamanc|Casa|Con una sola mancuerna|Dos días de cuerpo completo. Una mancuerna y ya.|princ|manc
Día A: sentadilla_goblet 3x10-15; remo_mancuerna_unilateral 3x8-12; hip_thrust_mancuerna 3x10-15; extension_triceps_overhead 3x10-15; w_lenador_mancuerna 3x10-12
Día B: sentadilla_sumo_mancuerna 3x10-15; w_pullover_puente 3x10-12; w_paseo_maleta 3x30-40; curl_concentrado 3x10-12; giro_ruso 3x12-20
@ ca_step|Casa|Con un step o un escalón|Cuerpo completo dos días, con una altura de veinte centímetros.|princ|nada
Día A: w_subida_step 3x12-15; w_flexiones_step 3x8-15; puente_gluteo 3x15-20; w_gemelos_escalon 3x15-20; plancha 3x20-40
Día B: w_step_lateral 3x12-15; w_fondos_step 3x8-12; w_bajada_escalon 3x8-10; superman 3x10-15; crunch_bicicleta 3x15-20
@ ca_desliz|Casa|Con dos paños en el suelo|Deslizadores, o dos trapos: abdomen, femoral y pecho.|inter|nada
Día A: w_zancada_atras_desliz 3x8-12; w_flexiones_brazo_desliz 3x5-8; w_rodillas_desliz 3x10-15; w_aduccion_desliz 3x8-12
Día B: w_zancada_lateral_desliz 3x8-12; w_curl_femoral_una_pierna_desliz 3x6-10; w_pica_desliz 3x6-10; w_escalador_desliz 3x20-30
@ ca_saco|Casa|Con un saco de arena|Tres días de cargar, abrazar y levantar.|inter|nada
Día A: w_sentadilla_saco 4x8-12; w_press_saco 4x6-10; w_remo_saco 4x8-12; w_paseo_saco 3x30-45
Día B: w_peso_muerto_saco 4x8-10; w_zancada_saco 3x8-10; flexiones 3x8-15; w_arrastre_saco 3x8-10
Día C: w_saco_hombro 5x3-5; w_hip_thrust_saco 3x10-15; w_giro_saco 3x8-10; w_turco_saco 3x2-4
@ ca_disco|Casa|Con un disco de diez kilos|Un solo disco para mover todo el cuerpo.|princ|nada
Cuerpo completo: w_sentadilla_disco 3x12-15; w_press_disco_suelo 3x10-15; w_remo_disco 3x10-15; w_hip_thrust_disco 3x15-20; w_elevacion_disco_volante 3x10-15; w_giro_ruso_disco 3x12-20
@ ca_parque|Casa|En el parque|Un banco y una barra. Cuerpo completo dos días.|princ|bw
Día A: flexiones_inclinadas 3x8-15; remo_invertido 3x6-12; w_subida_silla 3x10-12; w_gemelos_escalon 3x15-20; plancha 3x30-45
Día B: dominadas_negativas 4x3-5; w_fondos_silla 3x6-12; w_zancada_caminando_pc 3x10-14; elevacion_rodillas_colgado 3x6-12
@ ca_silla|Casa|Sentado en una silla|Quince minutos sin levantarte. Para quien está de pie con dificultad.|princ|nada
~ Quince minutos: w_silla_marcha 3x40/20; w_silla_extension_pierna 4x35/15; w_silla_remo_aire 3x40/20; w_gemelos_sentado_pc 2x40/20; w_apretar_cojin 2x30/15; w_abrir_cerrar_manos 2x30/10; w_mov_hombros_circulos 1x40/5
@ ca_siete|Casa|Siete minutos, sin excusas|Una vuelta de cuerpo completo. Dos si te animas.|princ|nada
~ Siete minutos: saltos_tijera 1x30/10; w_sentadilla_pared 1x30/10; flexiones 1x30/10; crunch_abdominal 1x30/10; w_subida_silla 1x30/10; sentadilla_peso_corporal 1x30/10; w_fondos_silla 1x30/10; plancha 1x30/10; w_rodillas_arriba 1x30/10; w_zancada_atras 1x30/10; plancha_lateral 1x30/5
@ ca_mancfuerza|Casa|Mancuernas sin banco|Tres días en el suelo y de pie. Sin banco no pasa nada.|inter|msb
Día A: floor_press_mancuernas 4x8-12; w_remo_abierto_mancuernas 4x8-12; sentadilla_mancuernas 3x10-15; curl_mancuernas 3x10-12
Día B: peso_muerto_rumano_mancuernas 4x8-12; press_hombro_mancuernas 4x8-10; w_zancada_cruzada 3x8-12; w_press_frances_suelo_manc 3x10-12
Día C: sentadilla_goblet 4x10-15; remo_mancuernas_bilateral 4x8-12; elevaciones_laterales 3x12-20; curl_martillo 3x10-12; w_abdominal_mancuerna 3x12-15
@ go_espalda|Gomas y TRX|Espalda con gomas|Dos días de tirar: dorsal, espalda alta y hombro posterior.|princ|banda
Día A: w_jalon_banda 4x10-15; w_remo_sentado_banda 4x10-15; w_pull_apart 3x15-20; w_curl_banda 3x12-15
Día B: w_remo_alto_banda 4x10-15; w_pull_over_banda 3x12-15; w_face_pull_banda 3x12-20; w_curl_martillo_banda 3x12-15
@ go_brazo|Gomas y TRX|Brazo y hombro con gomas|Para cuando no hay pesas.|princ|banda
Hombro y brazo: w_press_militar_banda 3x10-15; w_elevacion_lateral_banda 3x12-20; w_curl_banda 3x12-15; w_extension_triceps_banda 3x12-15; w_pajaro_banda 3x12-20
@ go_hombro|Gomas y TRX|Manguito rotador|Diez minutos con goma floja, antes o después de entrenar.|princ|banda
~ Hombro: w_rotacion_externa_banda 3x40/20; w_rotacion_interna_banda 2x40/20; w_face_pull_banda 3x40/20; w_pull_apart 2x40/20
@ go_pierna|Gomas y TRX|Pierna con gomas|Cuádriceps, femoral y glúteo sin una sola pesa.|inter|banda
Día A: w_sentadilla_frontal_banda 4x12-15; w_peso_muerto_rumano_banda 4x12-15; w_extension_cuad_banda 3x15-20; w_gemelos_banda 3x15-20
Día B: w_bulgara_banda 3x8-12; w_curl_femoral_banda 3x12-15; w_pull_through_banda 3x12-20; w_paso_lateral_banda 3x15-20; w_tibial_banda 3x15-20
@ go_trxabs|Gomas y TRX|TRX: abdomen|Con los pies en las correas.|inter|trx
~ Abdomen: w_plancha_trx 3x30/20; w_rodillas_trx 3x30/30; w_plancha_lateral_trx 4x25/15; w_escalador_trx 3x30/20; w_rueda_trx 3x20/30
@ go_trxpierna|Gomas y TRX|TRX: pierna|Las cintas te sujetan mientras aprendes a bajar.|princ|trx
Pierna: w_sentadilla_trx 3x12-15; w_zancada_trx 3x8-12; w_curl_femoral_trx 3x8-12; w_zancada_lateral_trx 3x8-10; w_puente_trx 3x12-15
@ go_trx20|Gomas y TRX|TRX en veinte minutos|Empujar, tirar, piernas y tronco, sin tocar el reloj.|inter|trx
~ Veinte minutos: w_remo_trx 4x40/20; w_sentadilla_salto_trx 4x30/30; w_flexiones_trx 4x40/20; w_curl_femoral_trx 4x30/30; w_plancha_trx 4x30/30
@ kt_quince|Kettlebell|Kettlebell: tu primera semana|Tres días cortos para aprender a cogerla y a mover la cadera.|princ|kb
Día A: peso_muerto_kettlebell 4x8-10; sentadilla_goblet 3x8-10; w_paseo_maleta_kettlebell 3x20-30
Día B: w_swing_muerto_kettlebell 5x5-6; remo_kettlebell_unilateral 3x8-10; w_halo_kettlebell 3x6-8
Día C: kettlebell_swing 5x8-10; press_kettlebell_una_mano 3x5-8; w_hip_thrust_kettlebell 3x10-15
@ kt_cien|Kettlebell|Cien swings al día|Diez tandas de diez, una cada minuto.|inter|kb
~ Cuerpo completo: w_halo_kettlebell 1x40/20; kettlebell_swing 10x25/35; w_paseo_maleta_kettlebell 2x30/20
@ kt_arranca|Kettlebell|Aprender la arrancada|Dos días para llevar la pesa del suelo a la cabeza de un tirón.|avanz|kb
Técnica: swing_kettlebell_una_mano 4x8-10; w_remo_alto_kettlebell 4x6-8; w_arrancada_kettlebell 5x3-5; w_arm_bar_kettlebell 2x3-5
Volumen: w_arrancada_kettlebell 8x5; w_sentadilla_frontal_kettlebell 3x8-10; w_paseo_camarero 3x30-40
@ kt_movil|Kettlebell|Kettlebell para moverte mejor|Poco peso y recorridos largos: hombro, cadera y espalda.|princ|kb
Cuerpo completo: w_halo_kettlebell 3x6-8; w_molino_kettlebell 3x4-6; w_paseo_copa 3x30-40; w_zancada_lateral_kettlebell 3x6-8; w_arm_bar_kettlebell 2x3-5
@ cl_barras|Calistenia|Barras del parque|Tres días con barra y paralelas, nada más.|inter|bw
Empuje: fondos_paralelas 4x6-10; flexiones_pies_elevados 3x10-15; pike_push_ups 3x6-10; w_l_sit 4x10-20
Tirón: dominadas 5x4-8; chin_ups_supino 3x5-8; remo_invertido 3x8-12; w_rodillas_colgado_giro 3x8-12
Pierna: w_zancada_caminando_pc 4x12-16; w_sentadilla_salto 4x6-10; w_hip_thrust_una_pierna_pc 3x8-12; w_gemelos_una_pierna_pc 3x12-20
@ cl_sinbarra|Calistenia|Calistenia sin barra|Tres días en el suelo, con palancas cada vez más duras.|inter|nada
Empuje: w_flexiones_seudoplancha 4x6-10; w_flexiones_escalonadas 3x8-12; pike_push_ups 4x6-10; w_flexiones_esfinge 3x6-10
Tirón: w_remo_mesa 4x8-12; w_remo_toalla_suelo 3x10-15; ytw_suelo 3x8-12; w_curl_toalla_pierna 3x8-12
Pierna: w_sentadilla_silla_una_pierna 4x5-8; w_extension_rodilla_nordica 3x5-8; w_puente_talones_lejos 3x12-15; hollow_hold 3x30-45
@ cl_cien|Calistenia|Llegar a cien flexiones|Tres días: máximo, volumen y variantes.|inter|nada
Intenso: flexiones 5x15-30; pike_push_ups 3x6-10; plancha 3x45-60
Volumen: flexiones 10x8-12; superman 3x12-15; w_puente_talones_lejos 3x12-15
Técnica: w_flexiones_pausa 4x6-10; flexiones_diamante 3x6-12; w_flexiones_abiertas 3x10-15; w_flexiones_lentas 3x5-8
@ cl_veinte|Calistenia|De cinco a veinte dominadas|Tres días de tirón con descansos largos y mucha paciencia.|avanz|bw
Pesado: dominadas 6x3-5; dominadas_pausa 3x3-4; colgado_barra 2x40-60
Volumen: dominadas 10x3-4; remo_invertido 4x10-15; flexiones 3x10-15
Ligero: chin_ups_supino 4x5-8; w_dominadas_escapulares 3x8-12; hollow_hold 3x30-45
@ cl_lsit|Calistenia|Aguantar la L|Dos días de abdomen, cadera y tríceps para sentarte en el aire.|inter|nada
Día A: w_l_sit 6x8-15; w_yoga_barco 4x20-30; w_fondos_silla 3x8-12; w_est_isquios 2x40-60
Día B: w_l_sit 5x10-20; w_elevacion_cadera_abdomen 3x8-12; hollow_hold 3x30-45; w_est_isquios_pie 2x40-60
@ cl_planche|Calistenia|Camino a la plancha en el aire|Muñecas, hombros e inclinación. Meses de trabajo.|avanz|nada
Día A: w_mov_munecas 2x40-60; w_planche 6x5-12; w_flexiones_seudoplancha 4x5-8; hollow_hold 3x30-45
Día B: w_mov_munecas 2x40-60; w_cuervo 5x10-20; w_pica_elevada 4x5-8; w_paseo_pared 3x3-5; superman 3x12-15
@ cl_anillas|Calistenia|Primeras semanas con anillas|Dos días para estabilizar antes de hacer nada vistoso.|inter|trx
Día A: w_aguante_anillas 5x10-20; w_remo_anillas 4x8-12; w_flexiones_anillas 3x6-10; w_rodillas_trx 3x8-12
Día B: w_aguante_anillas 4x15-25; w_dominada_anillas 4x3-6; w_curl_trx 3x8-12; w_face_pull_trx 3x10-15
@ sa_espalda|Salud|Espalda baja fuerte|Doce minutos, cuatro días por semana. Sin dolor y sin prisa.|princ|nada
~ Doce minutos: w_mov_gato_vaca 1x60/10; bird_dog 4x35/10; plancha_lateral 4x25/15; dead_bug 3x40/15; w_puente_isometrico 3x35/15; w_est_lumbar_rodillas 1x45/5
@ sa_rodilla|Salud|Rodillas más fuertes|Dos días de cuádriceps, glúteo y gemelo con recorridos cortos.|princ|nada
Día A: w_sentadilla_pared 4x20-40; puente_gluteo 3x12-20; w_elevacion_pierna_lateral 3x12-15; w_gemelos_escalon 3x12-20
Día B: w_sentarse_silla 3x8-12; w_silla_extension_pierna 3x10-15; w_puente_talones_lejos 3x8-12; w_equilibrio_una_pierna 3x20-40
@ sa_tobillo|Salud|Tobillos que no se tuercen|Diez minutos, tres veces por semana, tras un esguince ya curado.|princ|nada
~ Diez minutos: w_equilibrio_una_pierna 3x40/15; w_gemelos_una_pierna_pc 3x40/15; w_andar_talones 2x30/10; w_andar_puntillas 2x30/10; w_saltos_laterales 2x20/20
@ sa_caidas|Salud|Equilibrio para no caerse|Para mayores, junto a una encimera donde agarrarse.|princ|nada
~ Diez minutos: w_sentarse_silla 2x40/20; w_equilibrio_una_pierna 3x30/15; w_andar_talones 2x30/15; w_andar_puntillas 2x30/15; w_elevacion_pierna_lateral 2x40/15; w_marcha_sitio 2x40/10
@ sa_hueso|Salud|Huesos fuertes|Dos días de carga e impacto suave. Consulta si tienes osteoporosis.|inter|gym
Día A: peso_muerto_trap_bar 4x5-6; press_hombro_mancuernas 3x6-8; w_saltos_tobillo 3x10-15; paseo_granjero 3x30-40
Día B: sentadilla_goblet 4x6-8; remo_bajo_polea 3x8-10; step_ups 3x8-10; plancha 3x20-40
@ sa_pelvico|Salud|Suelo pélvico y abdomen|Corto y suave. Tras un parto, primero el visto bueno de tu matrona o fisio.|princ|nada
~ Diez minutos: w_respiracion_diafragma 1x60/10; w_suelo_pelvico 4x30/20; w_vacio_abdominal 3x20/20; w_puente_marcha 2x30/15; w_crunch_talones 2x30/15
@ sa_minimo|Salud|Lo mínimo de la semana|Veinte minutos, dos veces. Mejor esto que nada.|princ|nada
~ Día A: sentadilla_peso_corporal 4x45/30; flexiones_inclinadas 4x40/35; puente_gluteo 4x45/30; plancha 4x30/30
~ Día B: w_zancada_atras 4x45/30; superman 4x40/35; w_flexiones_rodillas 4x40/35; crunch_bicicleta 4x30/30
@ sa_manos|Salud|Manos y antebrazos|Seis minutos para manos rígidas o cansadas de teclear.|princ|nada
~ Cinco minutos: w_abrir_cerrar_manos 3x30/10; w_mov_munecas 2x40/10; w_est_antebrazo 4x25/5
@ sa_core15|Salud|Tronco en quince minutos|Quince minutos que alternan aguantar y moverse.|inter|nada
~ Quince minutos: plancha 3x40/20; w_bicicleta_aire 3x40/20; w_plancha_oso 3x30/20; w_plancha_lateral_giro 4x30/15; hollow_hold 3x25/25; superman 3x30/15`.split('\n@ ').forEach(b=>{
  const[cab,...dias]=b.replace(/^@ /,'').split('\n'),[id,cat,n,d,nivel,material,desc]=cab.split('|');
  MAS_PLANES.push({id:'w_'+id,cat,n,d,como:{nivel,material,desc:+desc||0},src:{r:dias.map(l=>{const t=l[0]==='~',i=l.indexOf(':');
    return{n:l.slice(t?2:0,i).trim(),t,ejs:l.slice(i+1).split(';').map(x=>{const m=x.trim().match(/^(\S+) (\d+)x(\d+)(?:-(\d+)|\/(\d+))?$/),[,ej,s,a,z,de]=m;
      return t?{id:ej,s:+s,tr:+a,de:+de}:{id:ej,s:+s,r:[+a,+(z||a)]}})}})}})});
