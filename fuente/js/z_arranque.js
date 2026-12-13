/* ═════════════ Arranque ═════════════ */
aplicarColor(ap.color);aplicarFondo(ap.fondo);aplicarVelo(ap.velo);marcarEstilo();
pintarMentores();mostrarFrase(false);pintarModulos();pintarTuSemana();pintarPrimerosPasos();pintarVitrina();pintarTest();
{const _aa=alEntrar.app;alEntrar.app=()=>{_aa&&_aa();pintarVitrina()}}
{const _ai=alEntrar.inicio;alEntrar.inicio=()=>{_ai&&_ai();pintarTuSemana();pintarPrimerosPasos()}}
irA(vistaDeHash(),{scroll:false});
try{document.fonts&&document.fonts.ready.then(moverIndicador)}catch(e){}setTimeout(moverIndicador,400);
if(['origen','mentores'].includes(location.hash.slice(1)))setTimeout(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView(),60);
/* capacidades del visor: se encienden cuando responden, nunca bloquean la página */
(async function conectar(intento=0){
  if(!window.claude||!window.claude.use){if(intento<6)setTimeout(()=>conectar(intento+1),700);return}
  conectarNube();
  try{descargas=await window.claude.use('downloads')}catch(e){}
  try{iaSample=await window.claude.use('sample');if(iaSample&&vistaActual==='rutinas'&&subRut==='crear')pintarRutinas()}catch(e){}
})();
