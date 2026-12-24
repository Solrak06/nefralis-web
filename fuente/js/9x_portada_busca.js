/* ═════════════ v6.1 · Buscador de la portada y alimentos en el buscador global ═════════════
   Los alimentos (2.118) y los ejercicios con baremo viven en assets/datos/sitio.json, el mismo archivo que
   usan las páginas de consulta. Se pide la primera vez que alguien va a buscar, no al cargar la portada. Después llegan las
   cadenas de restaurantes, y el supermercado solo si se escribe algo que no sale o que nombra una marca. */
const SITIO_B={d:null,p:null,ma:{}};
const cadenasB=()=>NefralisSitio.marcas('cadenas').catch(()=>{});
const superB=(t,l)=>{if(t.trim().length>3&&!NefralisSitio.MK.p.super&&(NefralisSitio.DE_MARCA.test(NefralisSitio.plano(t))||!l.length))NefralisSitio.marcas('super').catch(()=>{})};
function cargarSitioB(){
  if(SITIO_B.d)return Promise.resolve(SITIO_B.d);
  if(!window.NefralisSitio)return Promise.reject(new Error('sin datos'));
  return SITIO_B.p||(SITIO_B.p=NefralisSitio.datos().then(D=>{
    cadenasB();SITIO_B.d={D,al:D.al.map(a=>({s:a.s,n:a.n[0].toUpperCase()+a.n.slice(1),k:a.k,p:a.p,gr:a.gr,o:a})),ej:D.ej,pag:new Map(D.ej.map(e=>[e.id,e.s]))};return SITIO_B.d}).catch(e=>{SITIO_B.p=null;throw e}));
}
/* La portada entiende lo mismo que las tres pantallas: un alimento, un ejercicio, un plato entero («200 g de pollo y arroz»)
   o una rutina («3 días en casa»). Cada cosa con el buscador de su pantalla, en los seis idiomas. */
const PANTALLA_B=[[/^(calorias?|comidas?|alimentos?|nutricion|calories|food|calorie|kalorien)$/,'Qué has comido','Escribe tu comida y sale el total','calorias'],[/^(rutinas?|entrenamientos?|plan(es)?|routines?|workouts?|treinos?|programmes?|schede|trainingsplane?)$/,'Hacer una rutina','Di qué buscas y sale hecha','rutinas'],[/^(ejercicios?|exercises?|exercicios?|exercices?|esercizi|ubungen)$/,'Buscar un ejercicio','Por músculo, nombre o material','ejercicios'],[/^(deportes?|sports?|esportes?|atletas?|athletes)$/,'Elegir mi deporte','La parte de gimnasio que le falta','atletas'],[/^(app|aplicacion|android|descargar|download|baixar|telecharger)$/,'La app','Lo que hace, con capturas reales','app'],[/^((para|soy) )?((un|una|mi) )?(entrenador(a|es|as)?|coach(es)?|trainers?|personal trainers?|treinador(a|es)?|allenatori?)( personal(es)?)?$/,'Para entrenadores','La propuesta para llevar a tus alumnos','entrenadores'],[/^(((para|mi|tengo) )((un|los) )?(gimnasio|gym|academia)|(para )?(los )?(gimnasios|gyms|academias|palestre|fitnessstudios))$/,'Para gimnasios','La propuesta para tus socios','gimnasios']];
function buscarSitio(texto,max=7){
  const D=SITIO_B.d,t=texto.trim();if(!D||!t)return[];
  const nec=NefralisSitio.leerNecesidad(t),meta=nec&&{tipo:'meta',t,nec};if(nec&&nec.pide)return[meta];
  const S=window.NefralisSitio,out=[],q=norm(t),comida=S.leerComida(t,D.D),si=comida.filter(x=>x.l);
  const deEj=(x,e)=>!!e&&x.split(' ').filter(w=>w.length>2).every(w=>tieneEj(nombresEj(e),raizBusca(w))),M=leerMarca(t);
  /* una palabra que es una pantalla entera: «calorías», «rutinas» */
  const pag=PANTALLA_B.find(([re])=>re.test(norm(t)));if(pag)return[{tipo:'pantalla',t:pag[1],d:pag[2],h:pag[3]}];
  if(M&&(!M.n||deEj(M.resto,M.e)))return[{tipo:'marca',t,M},...ordenarEj(filtrarEj({q:M.resto}),M.resto).slice(0,max-1).map(x=>({tipo:'ej',x:{s:D.pag.get(x.id),id:x.id,n:x.n,m:x.m}}))];
  /* «remo con barra» es un ejercicio, no remolacha con una barrita */
  const esEj=(l=>l[0]&&!l.leido?.sobra&&l.leido?.pal.length&&deEj(l.leido.pal.map(x=>x.w).join(' '),l[0]))(ordenarEj(filtrarEj({q:t}),t));
  if(si.length>1&&si.length>=comida.length-1&&!(esEj&&!/\d/.test(t)))return[{tipo:'plato',t,k:si.reduce((a,x)=>a+x.l[0].k*S.gramosDe(x.l[0],x.n,x.f)/100,0),n:si.map(x=>x.l[0].n)}];
  const cd=S.cadenaDe(t);if(cd)return[{tipo:'cadena',cd},...si.flatMap(x=>x.l).filter(x=>x.ma).slice(0,max-1).map(x=>(SITIO_B.ma[x.id]=x,{tipo:'deMarca',x}))];
  const p=leerPedido(t),claves=Object.keys(p).length;
  const rut=claves>1||claves&&(p.dias||p.tema||p.deporte||/^((en|mi|un|el|at) )?(casa|gimnasio|gym|home)$/.test(q)||/\b(rutinas?|plan|planes|entrenamiento|routine|workout|programa?|programme|treino|entrainement|scheda|trainingsplan)\b/.test(q));
  if(rut)out.push({tipo:'rutina',t,c:p});if(meta)out.push(meta);
  const b=leerBusqueda(t),ej=claves&&rut&&!p.tema&&!b.pal.some(x=>x.g)?[]:ordenarEj(filtrarEj({q:t}),t);
  /* «dominadas» es un ejercicio: no se le busca un alimento que suene parecido */
  let al=si.length&&!rut?si[0].l:[];if(al.length&&b.pal.length&&deEj(b.pal.map(x=>x.w).join(' '),ej[0])&&!b.pal.some(x=>norm(al[0].n).split(' ').some(p=>raizBusca(p)===raizBusca(x.w))))al=[];
  /* algo de comer que no está con ese nombre: se enseña lo que se le parece, no un ejercicio que suena igual */
  let ejs=ej;if(!rut&&(b.sobra||!deEj(q,ej[0]))&&!b.pal.some(x=>x.g)){const w=S.raices(t).filter(x=>x.length>3&&S.esComida(x,D.D));if(w.length){if(!al.length)al=[...new Set(w.flatMap(x=>S.buscaAl([x],D.D).slice(0,4)))].slice(0,6);ejs=[]}}
  const fuerte=l=>l.length&&[l[0].n,enIdioma(l[0].n[0].toUpperCase()+l[0].n.slice(1))].some(n=>norm(n).startsWith(q)||(l[0].al||[]).some(x=>norm(x)===q));
  const A=al.map(x=>x.ma?(SITIO_B.ma[x.id]=x,{tipo:'deMarca',x}):({tipo:'al',x:{s:x.s,n:x.n[0].toUpperCase()+x.n.slice(1),k:x.k,p:x.p,gr:x.gr,o:x}})),J=ejs.map(x=>({tipo:'ej',x:{s:D.pag.get(x.id),id:x.id,n:x.n,m:x.m}})),sitio=max-out.length;
  const primero=(b.pal.some(x=>x.g)||fuerte(ej)&&!fuerte(al))?[J,A]:[A,J],n1=Math.min(primero[0].length,Math.max(sitio-3,sitio-primero[1].length));
  /* quien busca un plato suele haber comido algo más: la última fila lo lleva a Calorías, donde se suma */
  const l=[...out,...primero[0].slice(0,n1),...primero[1].slice(0,sitio-n1)];if(A.length&&primero[0]===A&&!rut)l.splice(max-1,9,{tipo:'suma',t});
  return l;
}
const FILA_FLECHA='<svg class="ib-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const resumenPedido=c=>c.tema?PLANES.find(p=>p.id===c.tema[0])?.n||'':[c.deporte&&`Fuerza para ${nomDep(c.deporte)}`,c.foco&&FOCOS[c.foco].n,c.objetivo&&OBJETIVOS[c.objetivo].n,c.dias&&(c.dias===1?'1 día':c.dias+' días'),c.minutos&&c.minutos+' min',c.material&&MATERIALES[c.material].n,...(c.prioridad||[])].filter(Boolean).join(' · ');
/* un alimento, con lo que se come de una vez: una unidad, una ración o 100 g */
const porcion=x=>{const o=x.o||x,g=o.u>=20?o.u:o.ra||100;return{k:x.k*g/100,t:o.u>=20?`1 ${NefralisSitio.unidadDe(o)[0]} · ${g} g`:o.ra?`1 ración · ${g} g`:'100 g'}};
const filaB=r=>r.tipo==='al'
  ?`<a class="ib-f" href="calorias/${r.x.s}/"><span class="ib-k"><b>${Math.round(porcion(r.x).k)}</b>kcal</span><span class="ib-n"><b>${esc(r.x.n)}</b><small>${porcion(r.x).t}</small></span><span class="ib-t">Alimento</span></a>`
  :r.tipo==='deMarca'?(g=>`<a class="ib-f" href="#calorias" data-pide="deMarca" data-id="${r.x.id}"><span class="ib-k"><b>${Math.round(r.x.k*g/100)}</b>kcal</span><span class="ib-n"><b translate="no">${esc(r.x.n[0].toUpperCase()+r.x.n.slice(1))}</b><small translate="no">${esc(r.x.ma)}${r.x.x?'':` · ${fx1(g)} g`}</small></span><span class="ib-t">${r.x.c?'Restaurante':'Supermercado'}</span></a>`)(NefralisSitio.racion(r.x))
  :r.tipo==='plato'?`<a class="ib-f" href="#calorias" data-pide="plato"><span class="ib-k"><b>${Math.round(r.k)}</b>kcal</span><span class="ib-n"><b>Sumar este plato</b><small>${r.n.map(esc).join(' · ')}</small></span><span class="ib-t">Calorías</span></a>`
  :r.tipo==='cadena'?`<a class="ib-f" href="#calorias" data-pide="cadena" data-id="${r.cd.id}"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>Toda la carta</b><small><span class="notranslate">${esc(r.cd.n)}</span> · <span>${r.cd.hay} productos</span></small></span><span class="ib-t">Restaurante</span></a>`
  :r.tipo==='suma'?`<a class="ib-f" href="#calorias" data-pide="plato"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>Súmalo a tu comida</b><small>Con lo demás que comiste</small></span><span class="ib-t">Calorías</span></a>`
  :r.tipo==='pantalla'?`<a class="ib-f" href="#${r.h}"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>${r.t}</b><small>${r.d}</small></span></a>`
  :r.tipo==='marca'&&!r.M.n?`<a class="ib-f" href="#ejercicios" data-pide="marca"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>¿Cuánto levantas?</b><small>${r.M.resto?esc(r.M.e.n):'Tu nivel según tu peso'}</small></span><span class="ib-t">Ejercicios</span></a>`
  :r.tipo==='meta'?`<a class="ib-f" href="#calorias" data-pide="meta"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>Cuánto necesitas al día</b><small>${NefralisSitio.necTxt(r.nec)||'Según tu peso, tu altura y tu actividad'}</small></span><span class="ib-t">Calorías</span></a>`
  :r.tipo==='marca'?`<a class="ib-f" href="#ejercicios" data-pide="marca"><span class="ib-k"><b>${r.M.kg?Math.round(r.M.reps<=1?r.M.kg:r.M.kg*(1+r.M.reps/30)):r.M.reps}</b>${r.M.kg?'kg':r.M.e.u==='SEGUNDOS'?'s':'reps'}</span><span class="ib-n"><b>${esc(r.M.e.n)}</b><small>${r.M.kg?`Tu máximo con ${fmtKg(r.M.kg)} kg × ${r.M.reps}`:'Qué nivel es'}</small></span><span class="ib-t">Tu nivel</span></a>`
  :r.tipo==='rutina'?`<a class="ib-f" href="#rutinas" data-pide="rutina"><span class="ib-k">${FILA_FLECHA}</span><span class="ib-n"><b>Te hacemos esta rutina</b><small>${esc(resumenPedido(r.c)||r.t)}</small></span><span class="ib-t">Rutina</span></a>`
  :`<a class="ib-f" href="${r.x.s?`ejercicios/${r.x.s}/`:'#ejercicios'}"${r.x.s?'':` data-pide="ficha" data-id="${r.x.id}"`}><img src="${icono(r.x.m)}" alt="" width="40" height="40"><span class="ib-n"><b>${esc(r.x.n)}</b><small>${esc(r.x.m)}</small></span><span class="ib-t">Ejercicio</span></a>`;
/* llevar lo escrito a su pantalla */
function llevarPedido(tipo,texto,id){
  if(tipo==='rutina'){const go=()=>{E.editandoId=null;E.borrador=null;subRut='crear';pasosAbiertos=false;$('#rutQ').value=texto;escribirPedido(texto);rutBaja=true;if(vistaActual==='rutinas')pintarRutinas();else location.hash='rutinas'};
    if(E.borrador)confirmar('Tienes una rutina sin guardar','Si haces otra, esa se pierde.',go,'Hacer otra');else go()}
  else if(tipo==='plato'){window.NefralisSitio.pendiente=texto;location.hash='calorias';dispatchEvent(new Event('nef-plato-texto'))}
  else if(tipo==='deMarca'){window.NefralisSitio.pendiente=SITIO_B.ma[id];location.hash='calorias';dispatchEvent(new Event('nef-plato-texto'))}
  else if(tipo==='cadena'){location.hash='calorias';setTimeout(()=>dispatchEvent(new CustomEvent('nef-cadena',{detail:NefralisSitio.cadenaDe(texto)})),350)}
  else if(tipo==='meta'){const n=NefralisSitio.leerNecesidad(texto);if(n)NefralisSitio.guardaNecesidad(n);location.hash='calorias';setTimeout(()=>$('#calMeta').scrollIntoView({behavior:'auto',block:'start'}),350)}
  else if(tipo==='marca'){location.hash='ejercicios';setTimeout(()=>{buscarEj(texto);const M=leerMarca(texto);if(M)eligeEj({marca:M})},60)}
  else if(tipo==='ficha'){location.hash='ejercicios';setTimeout(()=>abrirFicha(id),60)}
}

(function(){
  const caja=$('#introBusca');if(!caja)return;
  const inp=$('#ibq',caja),res=$('#ibRes',caja),estado=$('#ibEstado',caja);
  const PRUEBA=[['al','arroz-blanco'],['al','huevo-cocido'],['al','platano'],['ej','press-banca-con-barra'],['ej','sentadilla-con-barra'],['ej','dominadas']];
  let pedido=0;
  const abre=si=>{res.hidden=!si};
  const pinta=()=>{
    const D=SITIO_B.d,t=inp.value.trim();
    if(!D){res.innerHTML='<p class="ib-nota">Cargando…</p>';abre(true);return}
    if(!t){
      const l=PRUEBA.map(([tipo,s])=>({tipo,x:(tipo==='al'?D.al:D.ej).find(x=>x.s===s)})).filter(r=>r.x);
      res.innerHTML=`<p class="ib-nota">Un alimento, un ejercicio, tu plato o la rutina que buscas</p><div class="ib-chips">${l.map(r=>`<a href="${r.tipo==='al'?'calorias':'ejercicios'}/${r.x.s}/">${esc(r.x.n)}</a>`).join('')}</div>`;
      estado.textContent='';abre(true);return}
    const l=buscarSitio(t,7);superB(t,l);
    res.innerHTML=l.length?l.map(filaB).join('')
      :`<p class="ib-nota">Nada coincide con «${esc(t)}». Mira la <a href="calorias/">tabla de calorías</a> o la <a href="ejercicios/">lista de ejercicios</a>.</p>`;
    estado.textContent=l.length?`${l.length} resultado${l.length>1?'s':''}`:'Sin resultados';abre(true)};
  const carga=()=>{const n=++pedido;if(!SITIO_B.d)pinta();
    cargarSitioB().then(()=>{if(n===pedido&&document.activeElement===inp)pinta()})
      .catch(()=>{res.innerHTML='<p class="ib-nota">No se ha podido cargar el buscador. Ve a la <a href="calorias/">tabla de calorías</a> o a los <a href="ejercicios/">ejercicios</a>.</p>';abre(true)})};
  /* si la lista no cabe debajo, sube el buscador hasta dejarle sitio. En el móvil manda lo que deja libre el teclado,
     que no cambia innerHeight: solo la ventana visual. La lista nunca pasa por debajo de él */
  const libre=()=>{const v=window.visualViewport;return v?[v.height,v.offsetTop]:[innerHeight,0]};
  const cabe=()=>{const[alto,corrido]=libre();res.style.maxHeight=Math.max(168,Math.min(420,alto+corrido-caja.getBoundingClientRect().bottom-20))+'px'};
  const sitio=()=>{const[alto,corrido]=libre(),r=caja.getBoundingClientRect();
    if(alto+corrido-r.bottom<340)scrollBy({top:r.top-corrido-(parseFloat(getComputedStyle(caja).scrollMarginTop)||0),behavior:sinMovimiento()?'auto':'smooth'});
    cabe()};
  const escribiendo=()=>document.activeElement===inp;
  inp.addEventListener('focus',()=>{carga();sitio()});
  /* el navegador también mueve la página al salir el teclado: al parar, se mide otra vez */
  document.addEventListener('scrollend',()=>{if(escribiendo())cabe()});
  if(window.visualViewport){visualViewport.addEventListener('resize',()=>{if(escribiendo())sitio()});visualViewport.addEventListener('scroll',()=>{if(escribiendo())cabe()})}
  inp.addEventListener('input',()=>{if(SITIO_B.d)pinta();else carga()});
  addEventListener('nef-catalogo',()=>{if(document.activeElement===inp&&inp.value.trim()&&!res.hidden)pinta()});
  const enlaces=()=>$$('a',res);
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){const a=enlaces()[0];if(a){e.preventDefault();a.focus()}}
    else if(e.key==='Enter'){e.preventDefault();if(inp.value.trim())cargarSitioB().then(()=>{pinta();$('a.ib-f',res)?.click()}).catch(()=>{})}
    else if(e.key==='Escape'&&!res.hidden){e.preventDefault();abre(false)}});
  res.addEventListener('click',e=>{const a=e.target.closest('[data-pide]');if(!a)return;e.preventDefault();const t=inp.value;abre(false);inp.value='';llevarPedido(a.dataset.pide,t,a.dataset.id)});
  res.addEventListener('keydown',e=>{const l=enlaces(),i=l.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(l[i+1]||l[i]).focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();(i>0?l[i-1]:inp).focus()}
    else if(e.key==='Escape'){e.preventDefault();abre(false);inp.focus()}});
  document.addEventListener('pointerdown',e=>{if(!caja.contains(e.target))abre(false)});
  /* en pantallas estrechas el muelle flotante cae encima del buscador: se aparta mientras el buscador está a la vista */
  if('IntersectionObserver' in window)new IntersectionObserver(l=>document.body.classList.toggle('busca-a-la-vista',l[0].isIntersecting),{threshold:.2}).observe(caja);
  caja.addEventListener('focusout',()=>setTimeout(()=>{if(!caja.contains(document.activeElement))abre(false)},0));
})();

/* buscador global (Ctrl+K): también alimentos, y la sección de Calorías */
{const _ib3=indiceBusqueda;indiceBusqueda=function(){const l=_ib3();
  l.splice(1,0,{tipo:'Sección',t:'Calorías',d:'Tabla de calorías, tu plato y lo que necesitas al día',ir:()=>{location.hash='calorias'}});
  if(SITIO_B.d)SITIO_B.d.al.forEach(a=>l.push({tipo:'Alimento',t:a.n,d:`${Math.round(a.k)} kcal por 100 g · ${a.gr}`,ir:()=>{location.href='calorias/'+a.s+'/'}}));
  /* los productos de las cadenas, y cada cadena con su página */
  const C=window.NefralisSitio&&NefralisSitio.MK.F.find(f=>f.J.cad);
  if(C){C.J.cad.forEach(c=>l.push({tipo:'Restaurante',t:c[1],d:'Sus productos, con calorías y macros',ir:()=>{location.href='calorias/'+c[4]+'/'}}));
    C.al.forEach((r,i)=>{const a=NefralisSitio.deMarca(C,i);l.push({tipo:'Restaurante',t:a.n,d:`${Math.round(a.k*NefralisSitio.racion(a)/100)} kcal · ${a.ma}`,ir:()=>{SITIO_B.ma[a.id]=a;llevarPedido('deMarca','',a.id)}})})}
  return l}}
