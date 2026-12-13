/* ═════════════ v5.3 · Pulido: luz del cursor en las tarjetas nuevas y cifras de la cuenta que cuentan una vez ═════════════ */
(function(){
  if(!conRaton||sinMovimiento())return;
  const SEL='.cta-caja,.ej-card,.post,.ent-poder,.ent-u';
  let pend=null,ult=null;
  document.addEventListener('pointermove',e=>{
    if(e.pointerType&&e.pointerType!=='mouse')return;
    pend=e;if(ult)return;
    ult=requestAnimationFrame(()=>{ult=null;const c=pend.target.closest&&pend.target.closest(SEL);if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--lx',(pend.clientX-r.left)+'px');c.style.setProperty('--ly',(pend.clientY-r.top)+'px')});
  },{passive:true});
})();
let cifrasContadas='';
function contarCuenta(raiz){
  const quien=(CUENTA.usuario&&CUENTA.usuario.uid)||CUENTA.estado;if(cifrasContadas===quien||sinMovimiento())return;cifrasContadas=quien;
  $$('.atleta-cifras dd',raiz).forEach((b,i)=>{const n=b.firstChild;if(!n||n.nodeType!==3)return;const m=n.nodeValue.trim().match(/^([\d.]+(?:,\d+)?)$/);if(!m)return;
    const fin=parseFloat(m[1].replace(/\./g,'').replace(',','.'));if(!isFinite(fin)||fin===0)return;const dec=(m[1].split(',')[1]||'').length,dur=900,t0=performance.now()+i*60,texto=n.nodeValue;
    const cero=v=>v.toLocaleString('es-ES',{minimumFractionDigits:dec,maximumFractionDigits:dec});
    const paso=t=>{const k=Math.max(0,Math.min(1,(t-t0)/dur));if(!n.isConnected)return;if(k>=1){n.nodeValue=texto;return}n.nodeValue=cero(fin*(1-Math.pow(1-k,4)));requestAnimationFrame(paso)};
    n.nodeValue=cero(0);requestAnimationFrame(paso)});
}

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
