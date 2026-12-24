/* ═════════════ v10 · Gyms, Trainers y precios ═════════════
   Gyms y Trainers son propuestas: sus textos son los de ui/atletas/PropuestaScreen.kt de la app. Lo que no existe se dice.
   Precios previstos (23/12/2026): Pro 4,99 € al mes o 39,99 € al año, Trainers 14,99 € y Gyms 59 € por sala. Nada está a la venta. */
VISTAS.push('gimnasios','precios');
const TIKTOK_NEF='https://www.tiktok.com/@nefralis';
const PROPUESTAS={
  gym:{n:'Nefralis for Gyms',f:'gimnasio',alt:'Relieve de mármol con tres atletas entrenando',d:'Para gimnasios: tus socios entrenan con Nefralis y el gimnasio los acompaña.',
    ya:['Cada socio apunta sus sesiones y sus récords con Nefralis.','Rutinas, progreso muscular y constancia de cada socio, en su móvil.'],
    prop:['Las máquinas del gimnasio, ya cargadas en la app de cada socio.','Rutinas del gimnasio que el socio guarda con un toque.','Retos y clasificaciones entre los socios.','Un panel con la constancia del gimnasio, sin datos personales de nadie.']},
  ent:{n:'Nefralis for Trainers',f:'entrenador',alt:'Relieve de mármol con un entrenador que corrige la sentadilla de su alumna',d:'Para entrenadores personales: tus alumnos, sus rutinas y su progreso, en un mismo sitio.',
    ya:['Mis alumnos: invita con tu código y envía rutinas y planes de nutrición.','Revisión semanal y respuestas de tus alumnos en una bandeja.'],
    prop:['Un panel en el ordenador con todos tus alumnos a la vez.','Programas por semanas que envías a varios alumnos de golpe.','Tu nombre y tu logo en las rutinas que mandas.']}
};
function htmlPropuesta(p,h="h1"){
  const lista=l=>`<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  return `<section class="prop-cab"><picture>${p.f==='entrenador'?'<source media="(max-width:480px)" srcset="assets/luz/entrenador-m.webp" width="860" height="881">':''}<img src="assets/luz/${p.f}.webp" alt="${p.alt}" width="1536" height="1024" decoding="async"></picture><div class="wrap"><${h}>${p.n}</${h}><p>${p.d}</p><a class="btn btn-pri" href="${TIKTOK_NEF}" target="_blank" rel="noopener">Cuéntanos qué te parece</a></div></section>
  <section class="wrap prop-dos"><div><h2>Lo que ya tienes en la app</h2>${lista(p.ya)}</div><div><h2>Lo que proponemos</h2><p>Todavía no existe: dinos si te interesa y qué le pedirías.</p>${lista(p.prop)}</div></section>`;
}
/* la primera pantalla ya viene en el HTML (construir.py la saca de PROPUESTAS): se conserva la misma pieza, sin parpadeo */
function ponPropuesta(r,html){const v=$('.prop-cab:has(h1)',r);r.innerHTML=html;const n=$('.prop-cab:has(h1)',r);if(v&&n)n.replaceWith(v)}
alEntrar.gimnasios=()=>{const r=$('#gymRaiz');if(r)ponPropuesta(r,htmlPropuesta(PROPUESTAS.gym))};

const PLANES_NEF=[
  ['Nefralis','La app de hoy','Sesiones, récords, rutinas, calorías, peso, calendario, los 12 escalones y las rutinas que te mande tu entrenador.','Gratis','#app','Conocer la app'],
  ['Nefralis Pro','En diseño','Modo gymbro para entrenar a la vez, tus comidas analizadas con IA, tus propias rutinas, planes personalizados ampliados y Nefralis for Athletes: el gimnasio pensado para tu deporte.','4,99 €','#app','','al mes o 39,99 € al año, precio previsto'],
  ['Nefralis for Trainers','Propuesta','Para quien lleva a varios alumnos.','14,99 €','#entrenadores','Ver la propuesta','al mes, precio previsto'],
  ['Nefralis for Gyms','Propuesta','Para quien lleva una sala.','59 €','#gimnasios','Ver la propuesta','al mes por sala, precio previsto']
];
alEntrar.precios=()=>{const r=$('#preRaiz');if(!r)return;
  r.innerHTML=`<header class="sala"><img class="pieza" src="assets/luz/historial.webp" alt="" width="1248" height="832"><div class="wrap"><h1>Planes</h1><p>Ningún plan de pago está a la venta todavía. Estos precios son los previstos y pueden cambiar.</p></div></header><section class="wrap">
   <div class="pre-planes">${PLANES_NEF.map(([n,e,d,p,u,t,per])=>`<article><div><h2>${n}</h2><span>${e}</span></div><p>${d}</p><div class="pre-precio"><b>${p}</b>${per?`<span>${per}</span>`:''}</div>${t?`<a class="btn ${p==='Gratis'?'btn-pri':'btn-sec'}" href="${u}">${t}</a>`:'<span></span>'}</article>`).join('')}</div>
   <p class="nota">Tu historial es tuyo: si dejas a tu entrenador, cambias de gimnasio o terminas una suscripción, tus registros siguen contigo.</p></section>`};

/* buscador de la web */
{const _ib3=indiceBusqueda;indiceBusqueda=function(){const l=_ib3();l.unshift(
  {tipo:'Sección',t:'Precios y planes',d:'La app es gratis; Pro, entrenadores y gimnasios, con precio previsto',ir:()=>{location.hash='precios'}},
  {tipo:'Sección',t:'Nefralis for Gyms',d:'La propuesta para gimnasios',ir:()=>{location.hash='gimnasios'}});return l}}
