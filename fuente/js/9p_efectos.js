/* ═════════════ Movimiento: qué se permite y la barra superior al bajar ═════════════
   v10: fuera el telón, la aurora, la luz del cursor, el imán de los botones y las entradas en cascada. */
const sinMovimiento=()=>reducido||!!ap.quieto;
const conRaton=matchMedia('(hover:hover) and (pointer:fine)').matches;
(function(){const tb=$('.topbar');const f=()=>tb.classList.toggle('bajado',scrollY>12);addEventListener('scroll',f,{passive:true});f()})();
