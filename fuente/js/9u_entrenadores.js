/* ═════════════ v5.1 · Nefralis para entrenadores personales ═════════════
   Todo lo que se describe aquí es el modo entrenador de la app (plan Entrenador desde el 25/12/2026). La web añade,
   con la cuenta iniciada, la lista de alumnos y sus sesiones en solo lectura. */
VISTAS.push('entrenadores');
const ENT_PASOS=[
 ['Activa el plan','En la app: menú → Planes → Entrenador. Tu insignia aparece en tu perfil al momento.'],
 ['Tu alumno te encuentra','Le das tu código o te busca, y te pide entrenar contigo. Tú decides si lo aceptas.'],
 ['Empezáis','Ves sus sesiones, las comentas y le mandas rutinas y su plan. Tu alumno elige qué te enseña y puede dejarlo cuando quiera.']
];
function pintarEntrenadores(){
  const raiz=$('#entRaiz');if(!raiz)return;
  const dentro=CUENTA.estado==='dentro',p=CUENTA.perfil||{},esEnt=dentro&&p.modoEntrenador,al=SOCIAL.alumnos;
  /* con sesión de entrenador, lo primero es el trabajo: el panel de alumnos va antes que la propuesta */
  let panel='';
  if(esEnt&&al===null)panel='<div class="esqueleto" style="height:90px"></div>';
  else if(esEnt)panel=`<h1>Tus alumnos</h1>${al.length?`${htmlRevision()+htmlRespuestas()+htmlPatrones()}<div class="personas">${al.map(a=>persona(a,'alumno')).join('')}</div>`:'<p class="tenue">Cuando un alumno te lo pida y lo aceptes, aparecerá aquí.</p>'}${htmlInvitar()}`;
  ponPropuesta(raiz,`${panel?`<section class="pagina wrap ent-panel">${panel}</section>`:''}${htmlPropuesta(PROPUESTAS.ent,panel?'h2':'h1')}
  <section class="sec wrap"><div class="cab-dos"><h2>Empieza con el modo entrenador</h2><p>${esEnt?'Ya lo tienes activado.':dentro?'El plan llega con la próxima versión de la app.':'El plan llega con la próxima versión de la app. Si ya llevas alumnos con Nefralis, entra y los verás aquí. <a class="enlace" href="#cuenta">Entrar</a>'}</p></div>
   ${htmlPasosEnt(ENT_PASOS)}</section>`);
  $$('[data-persona]',raiz).forEach(b=>b.onclick=()=>verPersona(b.dataset.persona,b.dataset.rol));
  if(esEnt&&al===null)cargarSocial();
}
alEntrar.entrenadores=pintarEntrenadores;
{const _ib2=indiceBusqueda;indiceBusqueda=function(){const l=_ib2();l.unshift({tipo:'Sección',t:'Nefralis for Trainers',d:'Modo entrenador: tu equipo, sus rutinas y su progreso',ir:()=>{location.hash='entrenadores'}});return l}}
