/* ═════════════ v10 · Gyms, Trainers y precios ═════════════
   Lo que dicen Gyms, Trainers y los planes es lo que hace la app (data/PlanesNefralis.kt). Lo que no existe se dice.
   Los gimnasios comprobados salen de assets/gimnasios.json (herramientas/gimnasios.py); sin ninguno, esa parte no se pinta. */
/* Precios previstos (23/12/2026): Pro 4,99 € al mes o 39,99 € al año, Trainers 14,99 € y Gyms 59 € por sala. Nada está a la venta. */
VISTAS.push('gimnasios','precios');
const TIKTOK_NEF='https://www.tiktok.com/@nefralis';
const PROPUESTAS={
  gym:{n:'Nefralis for Gyms',f:'gimnasio',alt:'Fachada de un gimnasio griego de mármol, con un aparato entre cada par de columnas',d:'Registra tu sala y dale a tus socios su muro, sus retos y tus máquinas, en la misma app con la que entrenan.',w:1920,h:564,mh:826,cta:'Quiero registrar mi gimnasio',
    tya:'Lo que ganan tus socios',ya:['En Ejercicios, solo lo que se puede hacer en su sala.','Quién está dentro, quién va hoy y a qué horas hay sitio.','Un muro con avisos, clases y averías, y las rutinas de la sala.','Retos entre todos o para cada uno, que se cuentan solos.','Una tabla de constancia y los récords de la sala, solo con quien quiera salir.'],
    tprop:'Lo que ganas tú',nota:'Está en pruebas y llega con la próxima versión de la app.',prop:['Tus máquinas en la app, también las que no están en ningún catálogo.','Tu ficha donde cada persona elige gimnasio, y un cartel con tu código para imprimir.','Un reto al mes con un toque, sin apuntar nada a mano.','Tu gimnasio recomendado en la app y en esta página, cuando comprobamos que es tuyo.'],fig:['maquina','empezar','fuerza','salud']},
  ent:{n:'Nefralis for Trainers',f:'entrenador',alt:'Escultura de mármol: un maestro talla con maza y cincel a un atleta que sale del bloque de piedra',d:'Para entrenadores personales: tus alumnos, sus rutinas y su progreso, en un mismo sitio.',w:1344,h:896,mh:764,cta:'Cuéntanos qué te falta',
    tya:'Lo que hace la app',ya:['Todo tu equipo en una lista: arriba, quien espera algo de ti.','Rutinas para uno o para varios a la vez, nutrición, revisiones y cómo va de fuerza cada alumno.','Tu insignia de entrenador, en tu perfil y cuando te buscan.'],tprop:'Lo que viene después',nota:'Todavía no existe. Dinos qué harías primero.',
    prop:['Un panel en el ordenador con todos tus alumnos a la vez.','Programas por semanas que envías a varios alumnos de golpe.','Tu nombre y tu logo en las rutinas que mandas.']}
};
/* cada una con su idea. Gyms es un edificio: el título encima y la fachada a todo lo ancho; debajo, un friso con una pieza por propuesta.
   Trainers es el taller de un escultor: el alumno sale de la piedra; debajo, una sola tabla y los tres pasos como tres momentos de la talla */
function htmlPropuesta(p,h="h1"){
  const lista=l=>`<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  return `<section class="prop-cab prop-${p.f}"><picture><source media="(max-width:800px)" srcset="assets/luz/${p.f}-m.webp" width="860" height="${p.mh}"><img src="assets/luz/${p.f}.webp" alt="${p.alt}" width="${p.w}" height="${p.h}" decoding="async"></picture><div class="wrap"><${h}>${p.n}</${h}><p>${p.d}</p><a class="btn btn-pri" href="${TIKTOK_NEF}" target="_blank" rel="noopener">${p.cta}</a></div></section>
  `+(p.fig?`<section class="wrap prop-ya"><h2>${p.tya}</h2>${lista(p.ya)}</section>
  <section class="wrap prop-friso"><div class="cab-dos"><h2>${p.tprop}</h2><p>${p.nota}</p></div><ul>${p.prop.map((x,i)=>`<li><img src="assets/luz/p-${p.fig[i]}.webp" alt="" width="480" height="480" loading="lazy"><span>${x}</span></li>`).join('')}</ul></section>`
  :`<section class="wrap prop-tabla"><div><h2>${p.tya}</h2>${lista(p.ya)}</div><div><h2>${p.tprop}</h2><p>${p.nota}</p>${lista(p.prop)}</div></section>`);
}
/* los tres pasos, como tres momentos de la misma talla: el bloque, el desbaste y la figura acabada */
const htmlPasosEnt=l=>`<ol class="talla3">${l.map(([t,d],i)=>`<li><img src="assets/luz/talla-${i+1}.webp" alt="" width="560" height="640" loading="lazy"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`;
/* la primera pantalla ya viene en el HTML (construir.py la saca de PROPUESTAS): se conserva la misma pieza, sin parpadeo */
function ponPropuesta(r,html){const v=$('.prop-cab:has(h1)',r);r.innerHTML=html;const n=$('.prop-cab:has(h1)',r);if(v&&n)n.replaceWith(v)}
/* los gimnasios comprobados: un directorio, una línea por sala. Los datos los escribe otra persona: siempre con esc() */
const htmlGimnasios=l=>`<section class="wrap gym-dir"><h2>Gimnasios en Nefralis</h2><ul>${l.map(g=>`<li>${g.l?`<img src="${esc(g.l)}" alt="" width="72" height="72" loading="lazy">`:`<span aria-hidden="true">${esc(g.n[0])}</span>`}<div><h3>${esc(g.n)}</h3><p>${esc([g.c,g.h].filter(Boolean).join(' · '))}</p></div>${g.w?`<a class="enlace" href="${esc(g.w)}" target="_blank" rel="noopener nofollow">Su web</a>`:''}</li>`).join('')}</ul></section>`;
alEntrar.gimnasios=()=>{const r=$('#gymRaiz');if(!r)return;ponPropuesta(r,htmlPropuesta(PROPUESTAS.gym));
  fetch('assets/gimnasios.json').then(x=>x.json()).then(l=>{if(l.length&&!$('.gym-dir',r))$('.prop-cab',r).insertAdjacentHTML('afterend',htmlGimnasios(l))}).catch(()=>{})};

const PLANES_NEF=[
  ['Nefralis','La app de hoy','Sesiones, récords, rutinas, calorías, peso, calendario, los 12 escalones y la comunidad de tu gimnasio.','Gratis','#app','Conocer la app'],
  ['Nefralis Pro','En pruebas',['Entrenar a la vez con tu gymbro','Comidas con IA','Un plan para tu deporte, con sus medallas','Un informe que ajusta tus próximas sesiones','Un plan de nutrición que se ajusta solo','Importar rutinas y el vídeo de tu progreso','Ninguna promoción'],'4,99 €','#app','','al mes o 39,99 € al año, precio previsto'],
  ['Nefralis for Trainers','En pruebas','Todos tus alumnos en una lista, con sus rutinas, su nutrición y sus revisiones, y tu insignia en el perfil. Pro, incluido.','14,99 €','#entrenadores','Ver Trainers','al mes, precio previsto'],
  ['Nefralis for Gyms','En pruebas','Tu catálogo, tus rutinas, tu horario y tus noticias, el muro y los retos, y tu gimnasio recomendado en la app y en la web. Pro, incluido.','59 €','#gimnasios','Ver Gyms','al mes por sala, precio previsto']
];
alEntrar.precios=()=>{const r=$('#preRaiz');if(!r)return;
  r.innerHTML=`<header class="sala"><img class="pieza" src="assets/luz/columnas.webp" alt="" width="1248" height="832"><div class="wrap"><h1>Planes</h1><p>Ningún plan de pago está a la venta todavía. Estos precios son los previstos y pueden cambiar.</p></div></header><section class="wrap">
   <div class="pre-planes">${PLANES_NEF.map(([n,e,d,p,u,t,per])=>`<article><div><h2>${n}</h2><span>${e}</span></div>${Array.isArray(d)?`<ul>${d.map(x=>`<li>${x}</li>`).join('')}</ul>`:`<p>${d}</p>`}<div class="pre-precio"><b>${p}</b>${per?`<span>${per}</span>`:''}</div>${t?`<a class="btn ${p==='Gratis'?'btn-pri':'btn-sec'}" href="${u}">${t}</a>`:'<span></span>'}</article>`).join('')}</div>
   <p class="nota">Tu historial es tuyo: si dejas a tu entrenador, cambias de gimnasio o terminas una suscripción, tus registros siguen contigo.</p></section>`};

/* buscador de la web */
{const _ib3=indiceBusqueda;indiceBusqueda=function(){const l=_ib3();l.unshift(
  {tipo:'Sección',t:'Precios y planes',d:'La app es gratis; Pro, entrenadores y gimnasios, con precio previsto',ir:()=>{location.hash='precios'}},
  {tipo:'Sección',t:'Nefralis for Gyms',d:'Registra tu sala: muro, retos y tus máquinas en la app',ir:()=>{location.hash='gimnasios'}});return l}}
