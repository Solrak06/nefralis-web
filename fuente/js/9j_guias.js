/* ═════════════ Guías prácticas (Aprende) y sesión libre ═════════════ */
const GUIAS=[
 {t:'Tu primer día en el gimnasio',r:'Qué hacer cuando todo es nuevo.',ic:'inicio',pasos:[
  ['Llega con un plan corto','Cuatro o cinco ejercicios de cuerpo completo bastan. El plan «Primeros pasos» o «Cuerpo completo en 2 × 45 min» sirven.'],
  ['Empieza por las máquinas que conoces','Prensa, jalón, press de pecho en máquina y remo en polea son guiados y fáciles de ajustar. Pregunta cómo se regulan si dudas.'],
  ['Elige pesos con los que te sobren repeticiones','El primer día no buscas el límite: busca terminar cada serie con dos o tres repeticiones de margen y buena técnica.'],
  ['Apunta lo que haces','Peso y repeticiones. La próxima vez la web te propone si subir o mantener.'],
  ['Vete con ganas de volver','Mejor 45 minutos que te dejen bien que 90 que te quiten las ganas una semana.']]},
 {t:'Calentamiento general',r:'Cinco a diez minutos antes de cargar.',ic:'llama',pasos:[
  ['Sube la temperatura','Tres a cinco minutos de bici, remo o caminar rápido. Que notes que respiras más.'],
  ['Mueve las articulaciones del día','Círculos de hombro, cadera y tobillo; sentadillas sin peso; bisagras con un palo. Diez repeticiones de cada cosa.'],
  ['Activa lo que vas a usar','Unas pocas series ligeras de un ejercicio parecido: flexiones antes de press, puentes antes de peso muerto.'],
  ['Haz las series de aproximación','Del primer ejercicio pesado, sube en tres o cuatro escalones hasta tu peso de trabajo. El botón Calentar de la sesión te las calcula.']]},
 {t:'Cómo elegir el peso la primera vez',r:'Sin pruebas máximas ni adivinar.',ic:'calc',pasos:[
  ['Empieza ligero','Elige un peso que creas fácil para el rango que marca la rutina (por ejemplo, 8–12).'],
  ['Haz una serie y valora','Si al terminar podrías haber hecho más de cuatro repeticiones extra, sube un escalón.'],
  ['Ajusta en la siguiente serie','Sube o baja hasta que la última serie quede cerca del RIR objetivo. La tabla de cargas por RIR del Taller te orienta si conoces tu 1RM.'],
  ['Repite la semana siguiente','Con el dato apuntado, la doble progresión hace el resto: cuando llegues arriba del rango en todas las series, sube.']]},
 {t:'Volver tras un parón',r:'Retomar sin castigarte.',ic:'reloj',pasos:[
  ['Baja el volumen a la mitad','Las dos primeras semanas, menos series de las habituales y más repeticiones en reserva (RIR 3).'],
  ['Usa el 80–90 % de tus pesos de antes','La fuerza vuelve antes de lo que crees; las agujetas también, si te pasas.'],
  ['Prioriza la constancia','Dos o tres días fijos valen más que una semana heroica. El plan «Volver tras un parón» está hecho para esto.'],
  ['No cuentes los días perdidos','Cuenta los que vas sumando. Volver también cuenta.']]},
 {t:'Entrenar con poco tiempo',r:'Cuando solo tienes 30 o 45 minutos.',ic:'alarma',pasos:[
  ['Quita accesorios, no básicos','Mantén los dos o tres ejercicios principales y deja uno o dos accesorios.'],
  ['Usa superseries','Empareja ejercicios que no compiten (pecho con espalda, bíceps con tríceps) con el eslabón del editor: descansas mientras trabaja el otro.'],
  ['Elige el reparto correcto','Con poco tiempo, cuerpo completo dos o tres días rinde más que dividir mucho.'],
  ['Ajusta el asistente','Elige 30 o 45 minutos en el paso Semana y el generador recorta por ti.']]},
 {t:'Cuándo hacer una descarga',r:'Bajar para volver a subir.',ic:'escalera',pasos:[
  ['Señales','El rendimiento cae dos o tres sesiones seguidas, duermes peor, todo pesa más o te molestan las articulaciones.'],
  ['Cómo','Una semana con la mitad de series y RIR 3–4, manteniendo los ejercicios y más o menos los pesos.'],
  ['Cada cuánto','Muchas personas la hacen cada 4–8 semanas; el bloque de 5 semanas del editor la incluye al final.'],
  ['Después','Vuelve a tu rutina normal. Muchas veces la primera semana tras la descarga trae marcas nuevas.']]}
];
$('#guias').innerHTML=GUIAS.map((g,i)=>`<button type="button" class="tarjeta guia" data-guia="${i}"><span class="ic">${svg(g.ic)}</span><span><b>${g.t}</b><small>${g.r}</small></span><span class="guia-n">${g.pasos.length} pasos</span></button>`).join('');
$('#guias').onclick=e=>{const b=e.target.closest('[data-guia]');if(!b)return;const g=GUIAS[+b.dataset.guia];
  abrirDialogo({titulo:'Guía',ancho:'640px',cuerpo:`<h2 class="guia-tit">${g.t}</h2><p class="tenue">${g.r}</p><ol class="guia-pasos">${g.pasos.map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol><p class="nota">Orientaciones generales. Si tienes una lesión o una condición médica, consulta antes con un profesional.</p>`})};

/* sesión libre: sin rutina, añadiendo ejercicios sobre la marcha */
function empezarLibre(){
  const go=()=>{E.enCurso={id:uid(),rutinaId:null,rutinaNombre:'Sesión libre',diaId:'libre',diaNombre:'Sesión libre',inicio:Date.now(),nota:'',ejs:[]};guardar();if(vistaActual!=='rutinas')location.hash='rutinas';irSub('entrenar');setTimeout(()=>anadirEnSesion(),120)};
  if(E.enCurso)confirmar('Ya tienes una sesión a medias','Si empiezas una sesión libre, la que tienes a medias se descarta.',go,'Descartar y empezar');else go();
}
function anadirEnSesion(){
  const S=E.enCurso;if(!S)return;
  elegirEjercicio({titulo:'Añadir a la sesión',cfg:null,alElegir:e=>{const esq=esquema(CFG_PLAN,'A',e);S.ejs.push({id:e.id,u:uid(),reps:esq.reps,seg:!!esq.seg,rir:esq.rir,desc:esq.desc,series:Array.from({length:esq.series},()=>({kg:'',reps:'',hecha:false}))});guardar();pintarEntrenar();toast('Añadido: '+e.n)}});
}
function repetirUltima(){
  const u=E.sesiones[E.sesiones.length-1];if(!u)return;
  const r=E.rutinas.find(x=>x.id===u.rutinaId),d=r?.dias.find(x=>x.id===u.diaId);
  if(r&&d){empezarSesion(r,d.id);return}
  const go=()=>{E.enCurso={id:uid(),rutinaId:null,rutinaNombre:'Repetición',diaId:u.diaId,diaNombre:u.diaNombre,inicio:Date.now(),nota:'',ejs:u.ejs.map(x=>{const e=CATID[x.id]||{};const esq=esquema(CFG_PLAN,'A',e);return{id:x.id,u:uid(),reps:esq.reps,seg:!!esq.seg,rir:esq.rir,desc:esq.desc,series:x.series.map(()=>({kg:'',reps:'',hecha:false}))}})};guardar();irSub('entrenar')};
  if(E.enCurso)confirmar('Ya tienes una sesión a medias','Si repites la última, la que tienes a medias se descarta.',go,'Descartar y empezar');else go();
}
