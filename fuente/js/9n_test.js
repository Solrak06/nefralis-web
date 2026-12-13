/* ═════════════ Test de Aprende ═════════════ */
const TEST=[
 ['¿Qué significa terminar una serie con RIR 2?',['Que has hecho dos series','Que te quedaban unas dos repeticiones con buena técnica','Que has descansado dos minutos','Que has llegado al fallo dos veces'],1,'RIR son las repeticiones en reserva: las que podrías haber hecho con buena técnica al terminar la serie.'],
 ['Con la doble progresión, ¿cuándo subes el peso?',['Cada sesión, pase lo que pase','Cuando completas todas las series en lo alto del rango','Cuando tienes agujetas','Cuando cambias de rutina'],1,'Primero subes repeticiones dentro del rango; al llegar arriba en todas las series, subes el peso y vuelves abajo.'],
 ['¿Las agujetas demuestran que el entrenamiento ha funcionado?',['Sí, siempre','No: pueden aparecer con un estímulo nuevo y su ausencia no significa que no haya servido','Solo si duran tres días','Solo en pierna'],1,'El progreso se ve en rendimiento, carga, técnica y tendencia durante semanas, no en el dolor del día siguiente.'],
 ['¿Qué ha encontrado una revisión sobre entrenar al fallo frente a quedarse cerca?',['Que el fallo da el doble de músculo','Que no hay diferencias globales significativas, y el fallo cuesta más recuperarse','Que quedarse lejos del fallo es mejor','Que el fallo es peligroso siempre'],1,'Quedarse a 1–3 repeticiones del fallo suele ser un buen compromiso entre estímulo y recuperación.'],
 ['Para ganar músculo, ¿cuántas series semanales por músculo usan con buenos resultados muchas personas?',['2–4','Unas 10–20, con menos al empezar','40–50','Da igual el número'],1,'Más series tienden a dar más hipertrofia, con rendimientos decrecientes. Los principiantes progresan con bastante menos.'],
 ['¿Cuánto descansar entre series de un básico pesado?',['15 segundos','2–4 minutos','10 minutos','No hace falta descansar'],1,'Descansar poco reduce las repeticiones de la siguiente serie. En básicos pesados, 2–4 minutos es lo habitual.'],
 ['¿Qué frecuencia por músculo es un buen punto de partida?',['Una vez al mes','Dos veces por semana','Todos los días','Una vez cada dos semanas'],1,'Con el mismo volumen, repartirlo en dos o más sesiones ayuda a que cada sesión sea de calidad.'],
 ['¿A partir de qué cantidad de proteína al día suele estabilizarse el beneficio para ganar músculo?',['0,5 g por kilo','Alrededor de 1,6 g por kilo, con margen hasta unos 2,2','4 g por kilo','No importa la proteína'],1,'Repartida en tres o cuatro comidas. No sustituye el consejo de un dietista-nutricionista.'],
 ['¿En qué consiste una semana de descarga?',['No entrenar nada','Mitad de series y RIR 3–4, con los mismos ejercicios','El doble de series','Cambiar todos los ejercicios'],1,'Bajas para volver a subir: muchas veces la semana siguiente trae marcas nuevas.'],
 ['¿Cómo calcula Nefralis el 1RM estimado?',['Con la media de Epley y Brzycki, solo con series de 1 a 12 repeticiones','Con el peso corporal','Con la serie más larga','Con una prueba máxima obligatoria'],0,'Por eso una serie de 100 kg × 5 puede ser récord aunque tengas 105 kg × 1.']
];
function pintarTest(){
  const cont=$('#test');if(!cont)return;
  const mejor=leerLS('testMejor',null);
  let orden=TEST.map((_,i)=>i).sort(()=>Math.random()-.5),i=0,aciertos=0,respondida=false;
  const pinta=()=>{
    if(i>=orden.length){const pct=aciertos/TEST.length;const m=Math.max(mejor??0,aciertos);guardarLS('testMejor',m);
      cont.innerHTML=`<div class="test-fin"><span class="etq">Resultado</span><b class="num">${aciertos} / ${TEST.length}</b><p class="tenue">${pct===1?'Perfecto. Ya sabes más que la mayoría del gimnasio.':pct>=.7?'Muy bien. Repasa las que fallaste en los principios de arriba.':'Buen comienzo: los principios de arriba lo explican con calma.'}</p><p class="nota">Tu mejor marca: ${m} / ${TEST.length}</p><button class="btn btn-pri" type="button" data-t="otra">Repetir el test</button></div>`;
      if(pct>=.7&&intensidad())celebrar(cont);return}
    const [p,ops,ok,exp]=TEST[orden[i]];respondida=false;
    cont.innerHTML=`<div class="test-cab"><span class="etq">Pregunta ${i+1} de ${TEST.length}</span><span class="etq" id="testAc">${aciertos} aciertos${mejor!=null?` · tu mejor marca ${mejor}`:''}</span></div><div class="pp-barra"><i style="width:${i/TEST.length*100}%;background:var(--accent)"></i></div>
      <h3 class="test-p">${p}</h3><div class="test-ops">${ops.map((o,k)=>[o,k]).sort(()=>Math.random()-.5).map(([o,k])=>`<button type="button" class="opcion" data-o="${k}">${o}</button>`).join('')}</div><p class="test-exp" id="testExp" hidden></p>
      <div class="fila-btns" style="justify-content:flex-end"><button class="btn btn-pri" type="button" data-t="sig" hidden>${i===orden.length-1?'Ver resultado':'Siguiente'}</button></div>`;
  };
  cont.onclick=e=>{const o=e.target.closest('[data-o]');
    if(o&&!respondida){respondida=true;const [,,ok,exp]=TEST[orden[i]];const k=+o.dataset.o;if(k===ok)aciertos++;const ac=$('#testAc',cont);if(ac)ac.textContent=`${aciertos} ${aciertos===1?'acierto':'aciertos'}${mejor!=null?` · tu mejor marca ${mejor}`:''}`;
      $$('[data-o]',cont).forEach(b=>{b.disabled=true;if(+b.dataset.o===ok)b.classList.add('correcta');else if(b===o)b.classList.add('fallo')});
      const ex=$('#testExp',cont);ex.hidden=false;ex.innerHTML=`<b>${k===ok?'Correcto.':'No exactamente.'}</b> ${exp}`;$('[data-t="sig"]',cont).hidden=false;return}
    const t=e.target.closest('[data-t]');if(!t)return;
    if(t.dataset.t==='sig'){i++;pinta()}
    if(t.dataset.t==='otra'){orden=TEST.map((_,j)=>j).sort(()=>Math.random()-.5);i=0;aciertos=0;pinta()}};
  pinta();
}
