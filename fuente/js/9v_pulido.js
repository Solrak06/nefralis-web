/* ═════════════ v5.3 · Diálogos: arrastrar para cerrar y buscador sin espera ═════════════ */
/* hoja del móvil: arrastrar la cabecera hacia abajo cierra el diálogo (distancia o velocidad) */
(function(){
  const d=$('#dlg');if(!d)return;let y0=0,t0=0,dy=0,act=false;
  const movil=()=>matchMedia('(max-width:640px)').matches;
  d.addEventListener('pointerdown',e=>{const cab=e.target.closest&&e.target.closest('.dlg-cab');if(act||!movil()||!cab||e.target.closest('button'))return;act=true;y0=e.clientY;t0=performance.now();dy=0;d.style.transition='none';try{cab.setPointerCapture(e.pointerId)}catch(x){}});
  d.addEventListener('pointermove',e=>{if(!act)return;dy=e.clientY-y0;d.style.transform='translateY('+(dy>0?dy:dy*.12)+'px)'});
  const fin=()=>{if(!act)return;act=false;const v=dy/Math.max(1,performance.now()-t0);d.style.transition='';d.style.transform='';if(dy>120||(dy>12&&v>.11))cerrarDialogo()};
  d.addEventListener('pointerup',fin);d.addEventListener('pointercancel',fin);
})();

/* el buscador se abre muchas veces y desde el teclado: sin animación de entrada ni de salida */
let dlgRapido=false;
const _abrirDialogo9=abrirDialogo;abrirDialogo=function(o){if(!dlg.open||dlgRapido)dlg.classList.toggle('rapido',dlgRapido);dlgRapido=false;return _abrirDialogo9(o)};
const _abrirBuscador9=abrirBuscador;abrirBuscador=function(){dlgRapido=true;try{return _abrirBuscador9.apply(this,arguments)}finally{dlgRapido=false}};
