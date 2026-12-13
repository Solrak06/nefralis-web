/* ═════════════ v5.0 · Presentación, barra, polvo de mármol, capturas, escalones y redes ═════════════ */

/* Redes de Nefralis. Un perfil sin `url` se enseña como «Próximamente». */
const REDES=[
 {id:'youtube',n:'YouTube',u:'@nefralisapp',url:'https://www.youtube.com/@nefralisapp',d:'Historias de quien volvió tras caer y cómo funciona la app por dentro.',
  ic:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.500 0-9.400.6A3 3 0 0 0 .5 6.200C0 8.100 0 12 0 12s0 3.900.5 5.800a3 3 0 0 0 2.100 2.100c1.900.6 9.400.6 9.400.6s7.500 0 9.400-.6a3 3 0 0 0 2.100-2.100C24 15.900 24 12 24 12s0-3.900-.5-5.800ZM9.500 15.600V8.400l6.300 3.600-6.300 3.600Z"/></svg>'},
 {id:'tiktok',n:'TikTok',u:'@nefralis',url:'https://www.tiktok.com/@nefralis',d:'El viaje de construir una app de gimnasio, documentado. Don’t Be Afraid.',
  ic:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.500 0c1.300 0 2.600 0 3.900 0 .1 1.500.6 3.100 1.800 4.200 1.100 1.100 2.700 1.600 4.200 1.800v4c-1.400 0-2.900-.3-4.200-1-.6-.3-1.100-.6-1.600-.9 0 2.900 0 5.800 0 8.700-.1 1.400-.5 2.800-1.400 3.900-1.300 1.900-3.600 3.200-5.900 3.200-1.400.1-2.900-.3-4.100-1-2-1.200-3.400-3.400-3.600-5.700 0-.5 0-1 0-1.500.2-1.900 1.100-3.700 2.600-5 1.700-1.400 4-2.100 6.100-1.700 0 1.500 0 3 0 4.400-1-.3-2.100-.2-3 .4-.6.4-1.100 1-1.400 1.700-.2.5-.1 1.100-.1 1.600.2 1.600 1.800 3 3.500 2.900 1.100 0 2.200-.7 2.800-1.600.2-.3.4-.7.4-1.100.1-1.800.1-3.600.1-5.400 0-4 0-8 0-12Z"/></svg>'},
 {id:'instagram',n:'Instagram',u:'',url:'',d:'Los mismos vídeos y el día a día de la marca.',
  ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.700" r=".6" fill="currentColor"/></svg>'}
];
/* Últimos vídeos del canal (títulos y miniaturas reales; se actualizan a mano al publicar) */
const VIDEOS=[
 ['3LiOgs59EbY','Entrenar solo está bien'],
 ['DrvyXCsBZWg','80 entrenos. Una sola leyenda'],
 ['M-5IgXTbHy4','El hombre que vuelve tras su derrota'],
 ['HyiFwW882Ug','Motivación vs Disciplina vs Obsesión'],
 ['Uo8o2vQfDro','¿En qué escalón estás tú?']
];
const FLECHA_FUERA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

/* la vista de la cuenta existe desde esta versión */
VISTAS.push('cuenta');

/* ───────── redes ───────── */
(function(){
  $$('[data-redes="iconos"]').forEach(c=>{c.innerHTML=REDES.filter(r=>r.url).map(r=>`<a class="red-ic" data-red="${r.id}" href="${r.url}" target="_blank" rel="noopener" aria-label="${r.n} de Nefralis (${r.u})" title="${r.n} · ${r.u}">${r.ic}</a>`).join('')});
  $$('[data-redes="tarjetas"]').forEach(c=>{c.innerHTML=REDES.map(r=>r.url
    ?`<a class="red-t rv8" data-red="${r.id}" href="${r.url}" target="_blank" rel="noopener"><span class="ic">${r.ic}</span><div><h3>${r.n}</h3><span class="usuario">${r.u}</span></div><p>${r.d}</p><span class="ir">Abrir ${r.n} ${FLECHA_FUERA}</span></a>`
    :`<div class="red-t pronto rv8" data-red="${r.id}"><span class="ic">${r.ic}</span><div><h3>${r.n}</h3><span class="usuario">Próximamente</span></div><p>${r.d}</p></div>`).join('')});
  const v=$('#videos');if(v)v.innerHTML=VIDEOS.map(([id,t],i)=>`<a class="video-t rv8" style="--rk:${i}" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener" aria-label="Ver en YouTube: ${esc(t)}"><img src="assets/videos/${id}.webp" alt="" loading="lazy" width="360" height="640"><i aria-hidden="true"></i><span>${esc(t)}</span></a>`).join('');
})();

/* ───────── barra: portada, progreso de lectura ───────── */
(function(){
  const prog=$('#naveProgreso');let pend=false;
  const f=()=>{pend=false;const h=document.documentElement.scrollHeight-innerHeight;
    prog.style.setProperty('--prog',h>0?Math.min(1,scrollY/h).toFixed(4):0);
    document.body.classList.toggle('en-portada',vistaActual==='inicio'&&scrollY<innerHeight*.55)};
  const pide=()=>{if(!pend){pend=true;requestAnimationFrame(f)}};
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
  {const _irA=irA;irA=function(v,o){_irA(v,o);pide();setTimeout(pide,80)}}
  $('#pieBuscar')&&($('#pieBuscar').onclick=()=>abrirBuscador());
})();

/* ───────── vídeo de la presentación ───────── */
(function(){
  const v=$('#introVideo'),b=$('#introPausa');if(!v)return;
  let quiereSonar=!sinMovimiento()&&leerLS('introPausa',false)!==true,visible=true;
  const pinta=()=>{b.setAttribute('aria-pressed',!quiereSonar);b.setAttribute('aria-label',quiereSonar?'Pausar el vídeo de fondo':'Reproducir el vídeo de fondo')};
  const ajusta=()=>{if(quiereSonar&&visible&&vistaActual==='inicio'&&!document.hidden){const p=v.play();p&&p.catch(()=>{})}else v.pause()};
  b.onclick=()=>{quiereSonar=!quiereSonar;guardarLS('introPausa',!quiereSonar);pinta();ajusta()};
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;ajusta()},{threshold:.05}).observe(v);
  document.addEventListener('visibilitychange',ajusta);
  {const _irA=irA;irA=function(x,o){_irA(x,o);ajusta()}}
  pinta();ajusta();
  $('#introBaja').onclick=e=>{e.preventDefault();$('.franja-frase').scrollIntoView({behavior:sinMovimiento()?'auto':'smooth'})};
})();

/* ───────── polvo de mármol en toda la web ─────────
   Motas doradas y marfil a tres profundidades que suben despacio, se apartan del cursor
   y aceleran con el scroll. Se para si la pestaña no se ve. */
(function(){
  const cv=$('#polvo');if(!cv||reducido)return;const cx=cv.getContext('2d');
  let W=0,H=0,P=[],mx=-9999,my=-9999,vs=0,ys=scrollY,t0=performance.now(),vivo=true;
  function tam(){const dpr=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(130,Math.round(W*H/16000));P=[];
    for(let i=0;i<n;i++){const z=Math.random();P.push({x:Math.random()*W,y:Math.random()*H,z:.3+z*.7,r:.5+z*1.5,f:Math.random()*6.28,oro:Math.random()<.42,vx:0,vy:0})}}
  function frame(t){
    requestAnimationFrame(frame);if(!vivo||ap.quieto)return;
    const T=(t-t0)/1000,k=Math.min(intensidad(),1.5);
    const dy=scrollY-ys;ys=scrollY;vs+=(dy-vs)*.2;
    cx.clearRect(0,0,W,H);if(k<=0)return;
    const [ar,ag,ab]=hexRgb(ap.color);
    for(const p of P){
      const ddx=p.x-mx,ddy=p.y-my,d2=ddx*ddx+ddy*ddy;
      if(d2<19600){const d=Math.sqrt(d2)||1,fz=(1-d/140)*.9;p.vx+=ddx/d*fz;p.vy+=ddy/d*fz}
      p.vx*=.93;p.vy*=.93;
      p.x+=Math.sin(T*.25+p.f)*.16*p.z+p.vx;
      p.y+=-(.1+.22*p.z)-vs*.12*p.z+p.vy;
      if(p.y<-8){p.y=H+8;p.x=Math.random()*W}else if(p.y>H+8){p.y=-8;p.x=Math.random()*W}
      if(p.x<-8)p.x=W+8;else if(p.x>W+8)p.x=-8;
      const al=(.16+.34*Math.sin(T*.9+p.f*2.3)**2)*p.z*k;
      if(p.z>.8){const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
        g.addColorStop(0,p.oro?`rgba(201,169,110,${al*.9})`:`rgba(${ar},${ag},${ab},${al*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');
        cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,p.r*5,0,6.283);cx.fill()}
      cx.fillStyle=p.oro?`rgba(226,198,140,${al})`:`rgba(244,236,221,${al})`;
      cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}
  }
  addEventListener('resize',tam);tam();
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY}},{passive:true});
  document.addEventListener('pointerleave',()=>{mx=my=-9999});
  document.addEventListener('visibilitychange',()=>{vivo=!document.hidden});
  requestAnimationFrame(frame);
})();

/* ───────── capturas reales de la app (Play Store) ───────── */
const CAPTURAS=[
 ['02','Sesión','Apunta','cada serie.','Sesión en curso de «Torso · Fuerza»: tu récord (82,5 kg × 5), lo que hiciste la última vez, las series ya apuntadas y el cronómetro de la sesión.'],
 ['03','Récords','Bate tu','récord.','Detalle del press banca: mejor marca de 82,5 kg × 5, 1RM estimado de 94,5 kg y la gráfica de progresión con su tendencia.'],
 ['04','Constancia','Cada','entreno.','Vista mensual del inicio: el calendario con los días entrenados, la racha y debajo el entreno y la nutrición de hoy.'],
 ['05','Rutinas','Tu plan.','Cada día.','Rutinas en «Vista Calzada»: la semana con la rutina de cada día, las ya hechas con su marca y el día de hoy señalado.'],
 ['06','Nutrición','Cada','caloría.','Nutrición del día: anillo de calorías, barras de proteínas, hidratos y grasas, peso corporal y las comidas registradas.'],
 ['08','Peso','Cada','kilo.','Peso corporal: peso actual (media de 7 pesajes), tendencia y la gráfica de evolución de agosto a noviembre.'],
 ['07','Músculos','Cada músculo,','puntuado.','Progreso muscular por nivel: los músculos puntuados, tu top 3 y cada uno con su escalón y su barra de progreso.'],
 ['01','Inicio','Tu día,','de un vistazo.','Inicio en vista diaria: racha, el entreno de hoy con su puntuación, la nutrición del día y las tareas hechas.']
];
(function(){
  const c=$('#carrete');if(!c)return;const pts=$('#carretePuntos');
  c.innerHTML=CAPTURAS.map(([f,k,a,b],i)=>`<button class="cap" type="button" data-i="${i}" aria-label="${k}: ${a} ${b} Ver en grande"><span class="cap-movil"><img src="assets/capturas/${f}.webp" alt="Captura de Nefralis: ${k}" loading="lazy" width="480" height="1067"></span><span class="cap-pie"><small>${String(i+1).padStart(2,'0')} · ${k}</small><b>${a} <em>${b}</em></b></span></button>`).join('');
  pts.innerHTML=CAPTURAS.map(()=>'<i></i>').join('');
  const caps=$$('.cap',c),puntos=$$('i',pts);let centro=-1,pend=false;
  function mide(){pend=false;const r=c.getBoundingClientRect(),mid=r.left+r.width/2;let mejor=0,dm=1e9;
    caps.forEach((el,i)=>{const b=el.getBoundingClientRect(),d=(b.left+b.width/2-mid)/b.width;const a=Math.min(1,Math.abs(d)/1.6);
      el.style.setProperty('--d',Math.max(-1,Math.min(1,d/1.6)).toFixed(3));el.style.setProperty('--a',a.toFixed(3));if(Math.abs(d)<dm){dm=Math.abs(d);mejor=i}});
    if(mejor!==centro){centro=mejor;caps.forEach((el,i)=>el.classList.toggle('centro',i===centro));puntos.forEach((p,i)=>p.classList.toggle('on',i===centro))}}
  const pide=()=>{if(!pend){pend=true;requestAnimationFrame(mide)}};
  c.addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);
  const irCap=i=>{i=Math.max(0,Math.min(caps.length-1,i));const el=caps[i];c.scrollTo({left:el.offsetLeft-(c.clientWidth-el.offsetWidth)/2,behavior:sinMovimiento()?'auto':'smooth'})};
  $('#carreteAntes').onclick=()=>irCap(centro-1);$('#carreteDespues').onclick=()=>irCap(centro+1);
  c.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){irCap(centro+1);e.preventDefault()}if(e.key==='ArrowLeft'){irCap(centro-1);e.preventDefault()}});
  c.addEventListener('click',e=>{const b=e.target.closest('.cap');if(!b)return;const i=+b.dataset.i;if(i!==centro){irCap(i);return}
    const [f,k,a,bb,d]=CAPTURAS[i];abrirDialogo({titulo:`${k} · ${a} ${bb}`,ancho:'760px',cuerpo:`<div class="visor-cap"><img src="assets/capturas/${f}.webp" alt="Captura de Nefralis: ${k}"><div><p>${d}</p><p class="nota" style="margin-top:12px">Captura real de Nefralis para Android, con los datos de una cuenta de ejemplo.</p><div class="fila-btns" style="margin-top:18px"><a class="btn btn-pri btn-peq" href="#app" data-cerrar>Recorrer la app</a></div></div></div>`})});
  /* arrastrar con el ratón */
  let ax=null,sl=0,movido=false;
  c.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;ax=e.clientX;sl=c.scrollLeft;movido=false});
  addEventListener('pointermove',e=>{if(ax==null)return;const d=e.clientX-ax;if(Math.abs(d)>6){movido=true;c.style.scrollSnapType='none';c.scrollLeft=sl-d}});
  addEventListener('pointerup',()=>{if(ax==null)return;ax=null;c.style.scrollSnapType='';if(movido){const i=centro;setTimeout(()=>irCap(i),0)}});
  c.addEventListener('click',e=>{if(movido){e.stopPropagation();e.preventDefault();movido=false}},true);
  {const _ai=alEntrar.inicio;alEntrar.inicio=()=>{_ai&&_ai();requestAnimationFrame(mide)}}
  requestAnimationFrame(()=>{const el=caps[1];c.scrollLeft=el.offsetLeft-(c.clientWidth-el.offsetWidth)/2;mide()});
})();

/* ───────── los doce escalones (LigaNefralis.kt) ───────── */
const ESCALONES=[['iniciado','Iniciado'],['aprendiz','Aprendiz'],['discipulo','Discípulo'],['hoplita','Hoplita'],['legionario','Legionario'],['centurion','Centurión'],['gladiador','Gladiador'],['espartano','Espartano'],['pretoriano','Pretoriano'],['heroe','Héroe'],['semidios','Semidiós'],['titan','Titán']];
(function(){
  const o=$('#escalones'),pie=$('#escalonPie');if(!o)return;
  o.innerHTML=ESCALONES.map(([id,n],i)=>`<li class="escalon" tabindex="0" data-i="${i}" style="--n:${i}"><b>${n}</b><img src="assets/escalones/${id}.webp" alt="Figura del escalón ${n}" loading="lazy"><span class="peana" data-n="${ROM[i]}"></span></li>`).join('');
  const els=$$('.escalon',o);let fijo=null,auto=0,t=null;
  const pon=i=>{els.forEach((e,k)=>e.classList.toggle('on',k===i));pie.innerHTML=i==null?'':`<b>${ROM[i]} · ${ESCALONES[i][1].toUpperCase()}</b>Escalón ${i+1} de 12`};
  o.addEventListener('pointerover',e=>{const el=e.target.closest('.escalon');if(el){fijo=+el.dataset.i;pon(fijo)}});
  o.addEventListener('focusin',e=>{const el=e.target.closest('.escalon');if(el){fijo=+el.dataset.i;pon(fijo)}});
  o.addEventListener('pointerleave',()=>{fijo=null});
  /* si nadie toca, la luz sube sola por la escalera */
  const paso=()=>{if(fijo==null&&vistaActual==='inicio'&&!document.hidden){pon(auto);auto=(auto+1)%12}};
  new IntersectionObserver(es=>{clearInterval(t);if(es[0].isIntersecting&&!sinMovimiento()){paso();t=setInterval(paso,1500)}},{threshold:.3}).observe(o);
  pon(sinMovimiento()?11:0);
})();

/* ───────── entradas suaves de lo nuevo ───────── */
const ioRv8='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('visto');ioRv8.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'}):null;
function prepararRv8(raiz=document){$$('.rv8:not(.visto)',raiz).forEach(el=>ioRv8?ioRv8.observe(el):el.classList.add('visto'))}
$$('.franja-frase .frase-dia,.escaparate .cabecera,.escalones-sec .cabecera,.redes-sec .cabecera').forEach(el=>el.classList.add('rv8'));
prepararRv8();

/* ───────── descargas de verdad fuera del visor de Claude ───────── */
{const _of=ofrecerArchivo;ofrecerArchivo=async function(nombre,texto,tipo){
  if(descargas)return _of(nombre,texto,tipo);
  try{const url=URL.createObjectURL(new Blob([texto],{type:tipo||'text/plain'}));const a=document.createElement('a');a.href=url;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Descargado: '+nombre)}
  catch(e){_of(nombre,texto,tipo)}}}
