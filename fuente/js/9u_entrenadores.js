/* ═════════════ v5.1 · Nefralis para entrenadores personales ═════════════
   Todo lo que se describe aquí es el Modo Entrenador Personal que ya tiene la app. La web añade,
   con la cuenta iniciada, la lista de alumnos y sus sesiones en solo lectura. */
VISTAS.push('entrenadores');
const ENT_PASOS=[
 ['Activa el modo','En la app: Ajustes → Social → Modo Entrenador Personal. Tu nombre de perfil tiene que empezar por «TRAINER » (por ejemplo, «TRAINER Carlos»).'],
 ['Tu alumno te lo pide','Desde tu perfil en la app pulsa para vincularte como su entrenador. Solo puede pedírselo a quien tiene el modo activado.'],
 ['Aceptas y empiezas','Desde ese momento ves sus sesiones y puedes comentar, asignar rutinas y proponerle su plan. Él puede desvincularte cuando quiera.']
];
function pintarEntrenadores(){
  const raiz=$('#entRaiz');if(!raiz)return;
  const dentro=CUENTA.estado==='dentro',p=CUENTA.perfil||{},esEnt=dentro&&p.modoEntrenador,al=SOCIAL.alumnos;
  /* con sesión de entrenador, lo primero es el trabajo: el panel de alumnos va antes que la propuesta */
  let panel='';
  if(esEnt&&al===null)panel='<div class="esqueleto" style="height:90px"></div>';
  else if(esEnt)panel=`<h1>Tus alumnos</h1>${al.length?`${htmlRevision()+htmlRespuestas()+htmlPatrones()}<div class="personas">${al.map(a=>persona(a,'alumno')).join('')}</div>`:'<p class="tenue">Cuando un alumno te lo pida y lo aceptes, aparecerá aquí.</p>'}${htmlInvitar()}`;
  ponPropuesta(raiz,`${panel?`<section class="pagina wrap ent-panel">${panel}</section>`:''}${htmlPropuesta(PROPUESTAS.ent,panel?'h2':'h1')}
  <section class="sec wrap"><div class="cab-dos"><h2>Empieza con el modo entrenador</h2><p>${esEnt?'Ya lo tienes activado.':dentro?'Tu cuenta todavía no lo tiene activado.':'Si ya lo usas, entra y verás a tus alumnos en esta página. <a class="enlace" href="#cuenta">Entrar</a>'}</p></div>
   <ol class="pasos3">${ENT_PASOS.map(([t,d])=>`<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></section>`);
  $$('[data-persona]',raiz).forEach(b=>b.onclick=()=>verPersona(b.dataset.persona,b.dataset.rol));
  if(esEnt&&al===null)cargarSocial();
}
alEntrar.entrenadores=pintarEntrenadores;
{const _ib2=indiceBusqueda;indiceBusqueda=function(){const l=_ib2();l.unshift({tipo:'Sección',t:'Nefralis for Trainers',d:'Modo entrenador, tus alumnos y la propuesta',ir:()=>{location.hash='entrenadores'}});return l}}
