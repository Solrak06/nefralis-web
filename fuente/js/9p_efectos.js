/* ═════════════ v4.0 · Efectos: aurora, luz, títulos vivos, entradas, demo de pegar ═════════════ */
const sinMovimiento=()=>reducido||!!ap.quieto;
const conRaton=matchMedia('(hover:hover) and (pointer:fine)').matches;

/* telón con el nombre, solo la primera vez de cada sesión */
(function(){let visto=false;try{visto=sessionStorage.getItem('nef_telon')==='1';sessionStorage.setItem('nef_telon','1')}catch(e){visto=true}
  if(visto||sinMovimiento())return;const t=document.createElement('div');t.className='telon';t.setAttribute('aria-hidden','true');t.innerHTML='<span>NEFRALIS</span>';
  document.body.appendChild(t);const fuera=()=>t.remove();t.onclick=fuera;setTimeout(fuera,1900)})();

/* aurora del acento detrás de todo */
(function(){const a=document.createElement('div');a.className='aurora';a.setAttribute('aria-hidden','true');a.innerHTML='<i></i><i></i><i></i>';document.body.prepend(a)})();

/* luz que sigue al cursor y foco en la tarjeta de debajo */
(function(){if(!conRaton)return;const luz=document.createElement('div');luz.className='luz-cursor';luz.setAttribute('aria-hidden','true');document.body.appendChild(luz);
  let x=0,y=0,pend=false,ultima=null;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;
    const c=e.target.closest?.('.tarjeta');if(c!==ultima){ultima&&ultima.classList.remove('foco');ultima=c;c&&c.classList.add('foco')}
    if(c){const r=c.getBoundingClientRect();c.style.setProperty('--fx',(x-r.left)+'px');c.style.setProperty('--fy',(y-r.top)+'px')}
    if(sinMovimiento()){luz.classList.remove('on');return}
    if(!pend){pend=true;requestAnimationFrame(()=>{luz.style.transform=`translate(${x}px,${y}px)`;luz.classList.add('on');pend=false})}},{passive:true});
  document.addEventListener('pointerleave',()=>luz.classList.remove('on'));
})();

/* botones principales con un poco de imán */
(function(){if(!conRaton)return;
  document.addEventListener('pointermove',e=>{const b=e.target.closest?.('.btn-pri');if(!b||sinMovimiento())return;const r=b.getBoundingClientRect();
    b.style.translate=`${((e.clientX-r.left)/r.width-.5)*6}px ${((e.clientY-r.top)/r.height-.5)*5}px`},{passive:true});
  document.addEventListener('pointerout',e=>{const b=e.target.closest?.('.btn-pri');if(b&&!b.contains(e.relatedTarget))b.style.translate=''},{passive:true});
})();

/* barra superior al bajar y botón de volver arriba con el progreso */
(function(){const tb=$('.topbar');const b=document.createElement('button');b.type='button';b.className='arriba';b.setAttribute('aria-label','Volver arriba');
  b.innerHTML='<svg class="aro" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21" stroke="rgba(232,234,236,.12)"></circle><circle cx="23" cy="23" r="21" stroke="var(--accent)" stroke-dasharray="132" stroke-dashoffset="132" stroke-linecap="round" class="av"></circle></svg>'+svg('arriba',2.2).replace('<svg','<svg class="flecha"');
  document.body.appendChild(b);b.onclick=()=>scrollTo({top:0,behavior:sinMovimiento()?'auto':'smooth'});const av=$('.av',b);
  const f=()=>{const h=document.documentElement.scrollHeight-innerHeight,k=h>0?Math.min(1,scrollY/h):0;tb.classList.toggle('bajado',scrollY>12);b.classList.toggle('on',scrollY>innerHeight*.9);av.style.strokeDashoffset=132*(1-k)};
  addEventListener('scroll',f,{passive:true});f()})();

/* títulos que entran palabra a palabra (los fijos de la página) */
(function(){$$('.cabecera h1,.cabecera h2,.cierre h2').forEach(h=>{if(h.children.length||!h.textContent.trim())return;
  let w=0;h.innerHTML=h.textContent.trim().split(/(\s+)/).map(p=>/^\s+$/.test(p)?p:`<span class="palabra" style="--w:${w++}">${esc(p)}</span>`).join('');h.classList.add('titulo-vivo')})})();

/* entradas al bajar: al llegar a cada sección, sus piezas suben en cascada.
   Están visibles desde el principio; la animación solo se dispara al verlas. */
const SEL_RV='.modulos>*,.cifras-hero>*,.pasos-pasar>*,.planes>*,.ritual>*,.mentores>*,.principios>*,.guias>*,.metricas>*,.mitos>*,.vitrina>*,.bloques>*,.lista-rutinas>*,.rejilla-ej>*,.demo-pegar>*,.faq>*,.origen>*,.romanos>*';
const ioRv='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;ioRv.unobserve(el);
  if(el.matches('.titulo-vivo')){el.classList.add('entra');return}
  const her=[...el.parentElement.children].filter(x=>x.dataset.rvp==='1');const i=Math.max(0,her.indexOf(el));el.style.setProperty('--rv',Math.min(i,8));el.classList.add('rv-on')}),{rootMargin:'0px 0px -6% 0px'}):null;
function prepararEntradas(){if(!ioRv||sinMovimiento())return;const raiz=$('.vista.activa');if(!raiz)return;
  $$(SEL_RV,raiz).forEach(el=>{if(el.dataset.rvp)return;el.dataset.rvp='1';ioRv.observe(el)});
  $$('.titulo-vivo:not(.entra)',raiz).forEach(h=>ioRv.observe(h))}
{const _irA=irA;irA=function(v,o){_irA(v,o);requestAnimationFrame(prepararEntradas)}}

/* indicador deslizante bajo la pestaña de Rutinas */
function moverSubInd(){const t=$('#subRut');if(!t||!t.offsetParent)return;let ind=$('.sub-ind',t);if(!ind){ind=document.createElement('span');ind.className='sub-ind';ind.setAttribute('aria-hidden','true');t.appendChild(ind)}
  const b=$('button[aria-selected="true"]',t);if(!b){ind.style.width=0;return}ind.style.width=(b.offsetWidth-24)+'px';ind.style.transform=`translateX(${b.offsetLeft+12}px)`}
{const _pr=pintarRutinas;pintarRutinas=function(){_pr();requestAnimationFrame(moverSubInd)}}
addEventListener('resize',moverSubInd);

/* figuras estoicas en los módulos de Inicio */
{const ILS=['escudo','estadisticas','entrenamiento','resumen'];const _pm2=pintarModulos;pintarModulos=function(){_pm2();
  $$('#modulos .modulo').forEach((m,i)=>{if(!$('.ils',m))m.insertAdjacentHTML('beforeend',`<img class="ils" src="assets/ilustraciones/${ILS[i%ILS.length]}.webp" alt="" aria-hidden="true" loading="lazy">`)})}}

/* demo de Inicio: una nota que se escribe sola y se convierte en rutina */
(function(){const nota=$('#dpNota'),filas=$('#dpFilas');if(!nota||!filas)return;
  const guion=[['Torso:',null],['Press banca 4x8','press_banca_barra'],['Remo con barra 4x10','remo_barra'],['- Elevaciones laterales 3x15','elevaciones_laterales'],['Dominadas x4','dominadas'],['Curl martillo 3x12','curl_martillo']];
  const fila=([txt,id])=>{const e=CATID[id];if(!e)return '';const s=(txt.match(/(\d+)\s*x/i)||txt.match(/x\s*(\d+)/i)||[0,3])[1];
    return `<div class="dp-fila"><img src="${icono(e.m)}" alt=""><span><b>${esc(e.n)}</b><small>${esc(e.m)} · ${s} series</small></span><span class="ok">✓</span></div>`};
  const estatico=()=>{nota.innerHTML=esc(guion.map(g=>g[0]).join('\n'));filas.innerHTML=guion.filter(g=>g[1]).map(fila).join('')};
  if(sinMovimiento()){estatico();return}
  estatico();let corriendo=false;
  const ciclo=async()=>{if(corriendo)return;corriendo=true;const espera=ms=>new Promise(r=>setTimeout(r,ms));
    while(true){if(vistaActual!=='inicio'||document.hidden){await espera(800);continue}
      nota.innerHTML='<span class="cursor" aria-hidden="true"></span>';filas.innerHTML='';let escrito='';
      for(const g of guion){for(const ch of g[0]+'\n'){escrito+=ch;nota.innerHTML=esc(escrito)+'<span class="cursor" aria-hidden="true"></span>';await espera(ch==='\n'?260:38)}
        if(g[1]){filas.insertAdjacentHTML('beforeend',fila(g))}}
      await espera(4200)}};
  const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();setTimeout(ciclo,3500)}});io.observe(nota);
})();
requestAnimationFrame(prepararEntradas);
{const b=$('#irPegarInicio');if(b)b.onclick=e=>{e.preventDefault();location.hash='rutinas';setTimeout(()=>irSub('pegar'),0)}}
