/* ═════════════ v8.0 · Calma: las cifras de la portada y la cuenta de rutinas ═════════════ */
(function(){
  (function(){const c=$('#cuentaRut');if(!c)return;const ver=()=>{c.hidden=!(+c.textContent>0)};ver();new MutationObserver(ver).observe(c,{childList:true,characterData:true,subtree:true})})();
  const pon=(k,n)=>{if(n>0)$$(`[data-cuenta="${k}"]`).forEach(el=>el.textContent=n)};
  try{pon('ejercicios',(typeof TODOS_EJ!=='undefined'?TODOS_EJ:CAT).length);pon('tecnica',CAT.filter(e=>!e.web&&!e.propio).length+%TECN%);pon('planes',PLANES.length)}catch(e){}
})();
