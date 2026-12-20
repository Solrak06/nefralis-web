/* ═════════════ Movimiento ═════════════ */
/* barra de progreso de lectura */
(function(){return;   /* v8.7: la barra de lectura estaba oculta y medía la página en cada desplazamiento */
  const b=document.createElement('div');b.className='progreso-lectura';b.setAttribute('aria-hidden','true');document.body.appendChild(b);
  const f=()=>{const h=document.documentElement.scrollHeight-innerHeight;b.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()})();

/* cifras que cuentan */
function contar(raiz){return;   /* v8.7: las cifras ya no «cuentan» al aparecer (decoración y CPU al arrancar) */
  if(reducido)return;$$('b',raiz).forEach(b=>{const t=b.textContent.trim();const m=t.match(/^([\d.,]+)(.*)$/);if(!m)return;
  const fin=parseFloat(m[1].replace(/\./g,'').replace(',','.'));if(!isFinite(fin)||fin===0)return;const dec=(m[1].split(',')[1]||'').length,t0=performance.now(),dur=900;
  const paso=n=>{const k=Math.max(0,Math.min(1,(n-t0)/dur)),v=fin*(1-Math.pow(1-k,3));b.textContent=v.toLocaleString('es-ES',{minimumFractionDigits:dec,maximumFractionDigits:dec})+m[2];if(k<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)})}
const _pm=pintarModulos;pintarModulos=function(){_pm();contar($('#cifrasHero'))};

/* busto que sigue al cursor y tarjetas con relieve */
(function(){if(reducido||matchMedia('(hover:none)').matches)return;
  const busto=$('.busto');
  addEventListener('pointermove',e=>{if(vistaActual!=='inicio'||!busto)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;busto.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*8}deg) translate(${x*10}px,${y*8}px)`},{passive:true});
  document.addEventListener('pointermove',e=>{const c=e.target.closest('.modulo,.plan,.insignia,.mentor');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.setProperty('--rx',(-y*6)+'deg');c.style.setProperty('--ry',(x*8)+'deg');c.style.setProperty('--mx',((x+.5)*100)+'%');c.style.setProperty('--my',((y+.5)*100)+'%')},{passive:true});
  document.addEventListener('pointerout',e=>{const c=e.target.closest('.modulo,.plan,.insignia,.mentor');if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty('--rx');c.style.removeProperty('--ry')}},{passive:true});
})();

/* onda al pulsar botones principales */
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn-pri,.p-btn');if(!b||reducido)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='onda';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.appendChild(s);setTimeout(()=>s.remove(),600)});

/* las secciones largas aparecen al llegar (ya visibles si no hay observador) */
(function(){if(reducido||!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('visto');io.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.cabecera,.ritual,.origen,.manif-txt,.mentores').forEach(el=>{const r=el.getBoundingClientRect();if(r.top>innerHeight){el.classList.add('por-ver');io.observe(el)}});
})();
