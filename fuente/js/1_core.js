/* ═════════════ Núcleo: utilidades, datos, apariencia, navegación, guardado ═════════════ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reducido=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FILAS=matchMedia('(max-width:800px)').matches?8:12;   // lo que enseña una lista antes de «Ver más»
// ancho de una gráfica: en el móvil se dibuja a su tamaño real y la letra no encoge
const anchoGraf=max=>Math.min(max,Math.max(280,innerWidth-40));
const tapada=()=>{const c=document.documentElement.classList;return c.contains('umbral-viva')&&!c.contains('umbral-posa')};   // mientras se ve la intro no se anima nada debajo: la portada arranca cuando la marca llega a su sitio
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=1)=>Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtKg=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const leerLS=(k,d)=>{try{const v=localStorage.getItem('nef_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const guardarLS=(k,v)=>{try{localStorage.setItem('nef_'+k,JSON.stringify(v))}catch(e){}};
let toastT;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}

let DATOS={m:[],f:[]},CATD={e:[],fi:{}};
try{DATOS=(window.__NEF_DATOS&&window.__NEF_DATOS.frases)||JSON.parse($('#datosFrases').textContent)}catch(e){}
try{CATD=(window.__NEF_DATOS&&window.__NEF_DATOS.catalogo)||JSON.parse($('#datosCatalogo').textContent)}catch(e){}
const CAT=CATD.e.filter(e=>e&&e.id&&e.n);
const CATID=Object.fromEntries(CAT.map(e=>[e.id,e]));

/* músculos e iconos */
const ICONO={'Pecho':'pecho','Espalda':'espalda','Dorsales':'dorsales','Hombros':'hombros','Trapecio':'trapecio','Bíceps':'biceps','Tríceps':'triceps','Antebrazos':'antebrazos','Abdominales':'abdominales','Lumbar':'lumbar','Glúteos':'gluteos','Cuádriceps':'cuadriceps','Femoral':'femoral','Gemelos':'gemelos','Abductores':'abductores','Aductores':'abductores','Cuello':'cuello','Cardio':'cuadriceps','Boxeo':'antebrazos'};
const icono=m=>`assets/musculos/${ICONO[m]||'pecho'}.webp`;
/* las losas: piezas de mármol para entrar por grupo de comida, material u objetivo (las mismas metopas de Deportes). l: [valor, texto, pieza] */
const losas=(l,sel,nom,cl='')=>`<ul class="metopas losas${cl?' '+cl:''}${sel?' con':''}" aria-label="${nom}">${l.map(([v,t,f])=>`<li${v===sel?' class="tuyo"':''}><button type="button" data-fr="${v}" aria-pressed="${v===sel}"><img src="assets/luz/f/${f}.webp" alt="" width="300" height="300" loading="lazy"><b>${t}</b></button></li>`).join('')}</ul>`;
/* al elegir solo cambian las marcas: las imágenes no se vuelven a pintar */
const marcaLosas=(ul,sel)=>{if(!ul)return;ul.classList.toggle('con',!!sel);ul.querySelectorAll('[data-fr]').forEach(b=>{const si=b.dataset.fr===sel;b.setAttribute('aria-pressed',si);b.parentNode.classList.toggle('tuyo',si)})};
/* en el móvil las categorías llenan la pantalla: al elegir una, la página baja a lo que ha salido, que si no parece que no pasa nada */
const bajaA=e=>{if(e&&innerWidth<801&&e.getBoundingClientRect().top>innerHeight*.5)e.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})};
/* un texto de la web en el idioma elegido (assets/i18n.js) */
const enIdioma=s=>window.__nefTr?window.__nefTr(String(s)):String(s);
const MATERIAL={BARRA:'Barra',MANCUERNAS:'Mancuernas',POLEA:'Polea',MAQUINA:'Máquina',MULTIPOWER:'Multipower',KETTLEBELL:'Kettlebell',PESO_CORPORAL:'Peso corporal',OTRO:'Otro'};
/* v9.1 · los 12 escalones de la app (LigaNefralis.kt). Umbrales reales en __NEF_DATOS.u12, los mismos que las fichas
   sueltas: en los ejercicios con peso son veces el peso corporal; en repeticiones y segundos, el número tal cual. */
const ESC12=['Iniciado','Aprendiz','Discípulo','Hoplita','Legionario','Centurión','Gladiador','Espartano','Pretoriano','Héroe','Semidiós','Titán'];
const slugEsc12=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const conPeso=e=>e.u==='RATIO_PESO_CORPORAL'||e.u==='KG';
function umbrales12(e,sexo,peso){const d=((window.__NEF_DATOS||{}).u12||{})[e.id];if(!d)return null;const b=d[sexo==='f'?1:0];
  return conPeso(e)?b.map(x=>Math.round(x*(peso||75)*2)/2):b}
const NIVELES10=['Reposo','Novato','Principiante','Básico','Regular','Intermedio','Avanzado','Experto','Élite','Mítico'];
/* misma interpolación que CatalogoEjercicios.fromPct5 en la app */
function umbrales10(p){if(!p)return null;const[b,n,i,a,e]=p;return[0,b,b+.467*(n-b),n,n+.5*(i-n),i,i+.5*(a-i),a,a+.8*(e-a),e+.5*(e-a)]}
/* 1RM: media de Epley y Brzycki, solo de 1 a 12 repeticiones (Estimador1RM.kt) */
function rm(p,r){if(!(p>0)||!(r>=1)||r>12)return null;if(r===1)return p;return(p*(1+r/30)+p*36/(37-r))/2}

/* iconos de interfaz */
const I={
 pesa:'<path d="M6 7v10M3.5 9.5v5M18 7v10M20.5 9.5v5M6 12h12"/>',
 rutina:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
 movil:'<path d="M8 2.5h8A1.500 1.500 0 0 1 17.500 4v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500ZM10.500 18.500h3"/>',
 inicio:'<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5Z"/>',
 calendario:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 libro:'<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0Z"/><path d="M12 5.5V19"/>',
 nutri:'<path d="M12 21c4.5 0 8-3.2 8-8.5C20 8 16.5 5 12 5S4 8 4 12.5C4 17.8 7.5 21 12 21Z"/><path d="M12 5c0-1.5 1-2.5 2.5-2.5"/>',
 social:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.4.2 4 1.9 4.5 4.5"/>',
 diario:'<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M6 3.5v17M9.5 8h5.5M9.5 12h5.5"/>',
 alarma:'<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 2M4.5 5 7 3M19.5 5 17 3"/>',
 resumen:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5"/>',
 disco:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/>',
 nivel:'<path d="M4 20h16M6 20v-5M10 20V10M14 20V7M18 20V4"/>',
 reloj:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9.5 2.5h5"/>',
 escalera:'<path d="M4 20h4v-4h4v-4h4V8h4"/>',
 llama:'<path d="M12 3c1.5 4.5 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.5 2-5 3-8 .8 2 2 3 3 3-.8-3-.8-4.5.5-6.5Z"/>',
 ajustes:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.3 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z"/>',
 medalla:'<circle cx="12" cy="14" r="5.5"/><path d="M8.5 9.5 6 3h4l2 5 2-5h4l-2.5 6.5"/>',
 mas:'<path d="M12 5v14M5 12h14"/>',
 menos:'<path d="M5 12h14"/>',
 arriba:'<path d="m6 15 6-6 6 6"/>',
 abajo:'<path d="m6 9 6 6 6-6"/>',
 cambiar:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 borrar:'<path d="M5 7h14M10 11v6M14 11v6M7 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5L17 7M9.5 7V4.5h5V7"/>',
 cerrar:'<path d="M6 6l12 12M18 6 6 18"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 play:'<path d="M8 5.5v13l10.5-6.5Z"/>',
 descargar:'<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',
 copiar:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
 subir:'<path d="M12 20V9m0 0-4.5 4.5M12 9l4.5 4.5M5 4.5h14"/>',
 ia:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2"/><circle cx="12" cy="12" r="3.2"/>',
 editar:'<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
 duplicar:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5.5A1.5 1.5 0 0 1 5.5 4H16"/>',
 enlace:'<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
 deshacer:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 filtro:'<path d="M4 5h16l-6 8v6l-4-2v-4Z"/>'
};
const svg=(k,w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

/* ───────── v10 · Pestañas de una herramienta (data-tabs="id del contenedor"): una pantalla cada vez ───────── */
function irPestana(id,p){const c=$('#'+id),t=$(`[data-tabs="${id}"]`);if(!c||!t)return;c.dataset.ve=p;t.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.p===p)));alaVista(t)}
/* en el móvil la tira de pestañas se desplaza: la elegida queda siempre a la vista */
function alaVista(t){const b=t&&t.querySelector('[aria-selected="true"]');if(b&&t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2,behavior:reducido?'auto':'smooth'})}
$$('[data-tabs]').forEach(t=>t.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)irPestana(t.dataset.tabs,b.dataset.p)}));

/* ───────── Apariencia ───────── */
const COLORES=[["Predeterminado","#4AA6C4"],["Rojo","#CB6A6A"],["Granate","#A8546B"],["Naranja","#CB8243"],["Mostaza","#CFA84D"],["Verde","#59A565"],["Teal","#4DB6AC"],["Cian","#3FA6BB"],["Azul","#5398D4"],["Morado","#BA68C8"],["Marrón","#A1887F"],["Grafito","#90A4AE"]];
const FONDOS=[["liso","Sin imagen",""],["wallpaper2","La espalda","assets/wallpaper2.webp"],["estatua","Estatua","assets/fondos/estatua.webp"],["partenon","Partenón","assets/fondos/partenon.webp"],["olimpia","Olimpia","assets/fondos/olimpia.webp"],["amanecer_espartano","Amanecer espartano","assets/fondos/amanecer_espartano.webp"],["angel_caido","Ángel caído","assets/fondos/angel_caido.webp"],["biblioteca_estoica","Biblioteca estoica","assets/fondos/biblioteca_estoica.webp"],["estoico_cosmos","Cosmos estoico","assets/fondos/estoico_cosmos.webp"],["mar_egeo","Mar Egeo","assets/fondos/mar_egeo.webp"],["ronin","Ronin","assets/fondos/ronin.webp"]];
const ap={color:leerLS('color','#4AA6C4'),fondo:leerLS('fondo','liso'),velo:leerLS('velo',.5),estilo:leerLS('estilo','clasico')};
function hexRgb(h){const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function aplicarColor(h){
  const [r,g,b]=hexRgb(h),R=document.documentElement.style;
  R.setProperty('--accent',h);R.setProperty('--accent-rgb',`${r},${g},${b}`);
  $$('.color').forEach(c=>c.setAttribute('aria-pressed',c.dataset.c===h));
  const nm=COLORES.find(c=>c[1]===h);if(nm)$('#nombreColor').textContent='Acento: '+nm[0];
}
function aplicarFondo(id){
  const f=FONDOS.find(x=>x[0]===id)||FONDOS[0];const img=f[2]?`url("${f[2]}")`:'none';
  $('#fondoPagina').style.backgroundImage=img;
  $$('.fondo-op').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f[0]));
}
function aplicarVelo(v){document.documentElement.style.setProperty('--veil',v);$('#velo').value=v}
function marcarEstilo(){$$('#estilo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ap.estilo))}
const intensidad=()=>reducido||ap.quieto?0:({sobrio:.35,clasico:1,expresivo:1.9})[ap.estilo]||1;
$('#colores').innerHTML=COLORES.map(([n,h])=>`<button class="color" type="button" data-c="${h}" style="background:${h}" aria-label="${n}" title="${n}"></button>`).join('');
$('#fondos').innerHTML=FONDOS.map(([id,n,src])=>`<button class="fondo-op" type="button" data-f="${id}" data-src="${src}" aria-label="Fondo ${n}"><span>${n}</span></button>`).join('');
$('#colores').addEventListener('click',e=>{const b=e.target.closest('.color');if(!b)return;ap.color=b.dataset.c;guardarLS('color',ap.color);aplicarColor(ap.color)});
$('#fondos').addEventListener('click',e=>{const b=e.target.closest('.fondo-op');if(!b)return;ap.fondo=b.dataset.f;guardarLS('fondo',ap.fondo);aplicarFondo(ap.fondo)});
$('#velo').addEventListener('input',e=>{ap.velo=+e.target.value;guardarLS('velo',ap.velo);aplicarVelo(ap.velo)});
$('#estilo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ap.estilo=b.dataset.v;guardarLS('estilo',ap.estilo);marcarEstilo();toast('Estilo '+b.textContent.toLowerCase())});
function abrirPanel(si){const p=$('#panel');if(si)$$('.fondo-op[data-src]').forEach(b=>{if(b.dataset.src)b.style.setProperty('--img',`url('${b.dataset.src}')`);b.removeAttribute('data-src')});   /* v8.4: miniaturas solo al abrir */
  p.classList.toggle('abierto',si);p.setAttribute('aria-hidden',!si);$('#veloPanel').classList.toggle('on',si);$('#btnApariencia').setAttribute('aria-expanded',si);if(si)setTimeout(()=>$('#cerrarPanel').focus(),60);else $('#btnApariencia').focus()}
$('#btnApariencia').onclick=()=>abrirPanel(true);$('#cerrarPanel').onclick=()=>abrirPanel(false);$('#veloPanel').onclick=()=>abrirPanel(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#panel').classList.contains('abierto'))abrirPanel(false)});

/* ───────── Diálogo único ───────── */
const dlg=$('#dlg');
function abrirDialogo({titulo,cuerpo,pie='',ancho}){
  {const k=$('#dlgCaja');k.oninput=null;k.onchange=null;k.onclick=null;k.onsubmit=null}
  $('#dlgCaja').innerHTML=`<div class="dlg-cab"><h3>${titulo}</h3><button class="icon-btn peq" type="button" data-cerrar aria-label="Cerrar">${svg('cerrar',2)}</button></div><div class="dlg-cuerpo">${cuerpo}</div>${pie?`<div class="dlg-pie">${pie}</div>`:''}`;
  dlg.style.maxWidth=ancho||'';
  if(!dlg.open){dlgEnHistorial();try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
  return $('#dlgCaja');
}
function cerrarDialogo(){if(dlg.open)dlg.close()}
/* WEB-04 (dosier §16) · «Atrás» cierra el diálogo. En el móvil, el gesto de atrás sacaba de la sección
   y dejaba la ficha abierta encima de otra. Al abrir se añade una entrada al historial con la misma URL;
   «Atrás» la quita y cierra el diálogo. Si se cierra con la X o con Esc, se quita esa entrada, salvo que
   desde el diálogo se haya ido a otra sección (entonces no se deshace esa navegación). */
let dlgSaltarPop=false;
function dlgEnHistorial(){if(!(history.state&&history.state.nefDlg)){try{history.pushState({nefDlg:1},'',location.href)}catch(e){}}}
if(history.state&&history.state.nefDlg){try{history.replaceState(null,'',location.href)}catch(e){}}
dlg.addEventListener('close',()=>setTimeout(()=>{if(!dlg.open&&history.state&&history.state.nefDlg){dlgSaltarPop=true;history.back()}},0));
addEventListener('popstate',()=>{if(dlgSaltarPop){dlgSaltarPop=false;return}
  const enEntrada=!!(history.state&&history.state.nefDlg);
  if(dlg.open&&!enEntrada)dlg.close();
  // La entrada que dejó un diálogo desde el que se fue a otra sección (p. ej. «Más → Mi cuenta»): se salta, para
  //   que un solo «Atrás» devuelva a la sección de antes.
  else if(!dlg.open&&enEntrada){dlgSaltarPop=true;history.back()}});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-cerrar]'))cerrarDialogo()});
function confirmar(titulo,texto,accion,etq='Eliminar'){
  const c=abrirDialogo({titulo,cuerpo:`<p class="tenue">${texto}</p>`,pie:`<button class="btn btn-sec btn-peq" data-cerrar type="button">Cancelar</button><button class="btn btn-peligro btn-peq" type="button" id="dlgOk">${etq}</button>`});
  $('#dlgOk',c).onclick=()=>{cerrarDialogo();accion()};
}

/* ───────── Estado y guardado ─────────
   Siempre se guarda en este navegador. Si el visitante tiene sesión en claude.ai y puede
   escribir, además se sincroniza en su espacio privado del artefacto (data/users/<id>). */
const ESTADO_VACIO=()=>({v:2,actualizado:0,perfil:{sexo:'m',peso:75,altura:175,edad:28},rutinas:[],activa:null,sesiones:[],enCurso:null,asistente:null});
/* W27 — Dosier §14, «operación prudente»: «una reversión que elimina sesiones no es aceptable». Si lo guardado en este
   navegador no se entiende (dañado, o de una versión que lo guardó de otra forma), se aparta en nef_estado_danado
   antes de que el primer guardado lo pise, y se avisa una vez. Igual que ArchivoLocal en la app (I224). */
function cargarEstadoLocal(){
  let crudo=null;try{crudo=localStorage.getItem('nef_estado')}catch(e){}
  if(crudo==null)return ESTADO_VACIO();
  let d=null;try{d=JSON.parse(crudo)}catch(e){}
  const ok=d&&typeof d==='object'&&!Array.isArray(d)&&['rutinas','sesiones'].every(k=>d[k]==null||Array.isArray(d[k]));
  if(!ok){
    try{if(localStorage.getItem('nef_estado_danado')==null)localStorage.setItem('nef_estado_danado',crudo)}catch(e){}
    setTimeout(()=>toast('No se ha podido leer lo guardado en este navegador. Se ha apartado una copia: no se ha borrado nada.'),1500);
    return ESTADO_VACIO()}
  ['rutinas','sesiones'].forEach(k=>{if(d[k]==null)delete d[k]});
  if(!d.perfil||typeof d.perfil!=='object'||Array.isArray(d.perfil))delete d.perfil;
  return Object.assign(ESTADO_VACIO(),d);
}
let E=cargarEstadoLocal();
const nube={db:null,ref:null,ok:false};
let tGuardar=null;
function guardar(){
  E.actualizado=Date.now();
  if(E.sesiones.length>400)E.sesiones=E.sesiones.slice(-400);
  guardarLS('estado',E);
  clearTimeout(tGuardar);
  if(nube.ok)tGuardar=setTimeout(async()=>{try{await nube.ref.set(JSON.parse(JSON.stringify(E)))}catch(e){if(e&&e.code==='invalid_argument'||e&&e.code==='quota_exceeded'){nube.ok=false;pintarEstadoGuardado()}}},1200);
  pintarEstadoGuardado();
}
function pintarEstadoGuardado(){$$('.estado-guardado').forEach(el=>{el.classList.toggle('nube',nube.ok);el.textContent=nube.ok?'Guardado en tu cuenta':'Guardado en este navegador'})}
async function conectarNube(){
  try{
    if(!window.claude||!window.claude.use)return;
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user)return;
    const id=await user.id();if(!id)return;
    nube.db=db;nube.ref=db.doc('data/users/'+id+'/nefralis');
    const snap=await nube.ref.get();
    if(snap.exists){const d=snap.data();if(d&&d.actualizado>(E.actualizado||0)){E=Object.assign(ESTADO_VACIO(),d);guardarLS('estado',E);nube.ok=true;refrescarTodo();pintarEstadoGuardado();return}}
    try{await nube.ref.set(JSON.parse(JSON.stringify(E)));nube.ok=true}catch(e){nube.ok=false}
    pintarEstadoGuardado();
  }catch(e){}
}

/* descargas: capacidad del visor si existe; si no, se copia al portapapeles */
let descargas=null;
async function ofrecerArchivo(nombre,texto,tipo){
  if(descargas){try{await descargas.save({filename:nombre,data:new Blob([texto],{type:tipo||'text/plain'})});toast('Archivo listo: '+nombre);return}catch(e){if(e&&e.code==='declined')return}}
  copiarTexto(texto,'No se puede descargar aquí; lo he copiado al portapapeles');
}
function copiarTexto(t,msg){
  const ok=()=>toast(msg||'Copiado');
  const fallo=()=>{abrirDialogo({titulo:'Copiar',cuerpo:`<p class="tenue">Selecciona el texto y cópialo.</p><textarea class="input" rows="12" readonly>${esc(t)}</textarea>`});setTimeout(()=>{const ta=$('#dlgCaja textarea');ta&&ta.select()},50)};
  try{navigator.clipboard.writeText(t).then(ok,fallo)}catch(e){fallo()}
}

/* ───────── Navegación entre vistas ───────── */
const VISTAS=['inicio','calorias','rutinas','ejercicios','aprende','taller','app','versiones','privacidad','marca'];
/* v10: las mismas cinco que en la cabecera y en las páginas sueltas; lo demás está en el pie */
const NAVB=[['calorias','Calorías','llama'],['ejercicios','Ejercicios','pesa'],['rutinas','Rutinas','rutina'],['atletas','Deportes','medalla'],['app','La app','movil']];
/* «Todos los alimentos», «Plantillas»: de la primera pantalla a lo que hay debajo */
document.addEventListener('click',e=>{const b=e.target.closest('[data-baja]');if(b)$(b.dataset.baja)?.scrollIntoView({behavior:reducido?'auto':'smooth',block:'start'})});
$('#navBajo').innerHTML=NAVB.map(([v,n,k])=>`<a href="#${v}" data-v="${v}">${svg(k)}${n}</a>`).join('');
$('#menuMas').addEventListener('click',e=>{if(e.target.closest('a'))e.currentTarget.hidePopover?.()});
const alEntrar={};
let vistaActual=null;
function irA(v,{scroll=true}={}){
  if(!VISTAS.includes(v))v='inicio';
  const antes=vistaActual;vistaActual=v;
  const cambiar=()=>{
    $$('.vista').forEach(x=>x.classList.toggle('activa',x.dataset.vista===v));
    const enMas=['aprende','taller','app','versiones','privacidad','entrenadores','gimnasios','precios','marca'].includes(v);
    $$('#navTop a,.acc-app,#navBajo a,.nf-sec').forEach(a=>{if(a.dataset.v===v||(enMas&&a.dataset.v==='mas'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    if(antes!==v&&scroll)scrollTo({top:0,behavior:'auto'});
    alEntrar[v]&&alEntrar[v]();
    moverIndicador();
  };
  if(antes&&antes!==v&&document.startViewTransition&&!reducido&&!ap.quieto){try{const vt=document.startViewTransition(cambiar);[vt.ready,vt.finished,vt.updateCallbackDone].forEach(p=>p&&p.catch(()=>{}))}catch(e){cambiar()}}else cambiar();
}
/* la pastilla: en cada carril (menú, apartados, pestañas) corre hasta lo elegido. Un solo código para todos: mira qué opción
   lleva aria-current, aria-selected, aria-pressed o aria-checked, y se coloca debajo */
const CARRILES='.nav-top,.nav-bajo,.aparta ul,.subtabs,.segmento,.w-seg,.carril,.cta-pest,.blq-l,.caps,.indice-t:not(.losas)',ELEGIDA='[aria-current],[aria-selected="true"],[aria-pressed="true"],[aria-checked="true"]';
let pideCarril=0;
/* si el carril sigue por un lado, por ese lado se funde: así se ve que hay más */
function bordes(c){const m=c.scrollWidth-c.clientWidth,i=m>2&&c.scrollLeft>4,d=m>2&&c.scrollLeft<m-4;if(c.classList.contains('sigue-i')!==i)c.classList.toggle('sigue-i',i);if(c.classList.contains('sigue-d')!==d)c.classList.toggle('sigue-d',d)}
document.addEventListener('scroll',e=>{const c=e.target;if(c.nodeType===1&&c.matches(CARRILES+',.app-indice'))bordes(c)},{capture:true,passive:true});
function moverIndicador(){pideCarril=0;$$('.app-indice').forEach(bordes);$$(CARRILES).forEach(c=>{
  if(!c.offsetWidth)return;bordes(c);const a=c.querySelector(ELEGIDA);let p=c.querySelector(':scope>.pildora');
  if(!a){p&&p.remove();c.classList.remove('con-pildora');return}
  if(!p){p=document.createElement(c.tagName==='UL'?'li':'i');p.className='pildora';p.setAttribute('aria-hidden','true');p.setAttribute('role','presentation');c.append(p);c.classList.add('con-pildora')}
  const x=a.offsetLeft+'px',w=a.offsetWidth+'px',y=a.offsetTop+'px',h=a.offsetHeight+'px',k=x+w+y+h;if(p.dataset.x===k)return;const primera=!p.dataset.x;p.dataset.x=k;
  /* los que van en vertical: la pastilla también baja */
  if(c.matches('.blq-l,.caps,.indice-t,.varias')){p.classList.add('en-v');p.style.setProperty('--py',y);p.style.setProperty('--ph',h)}
  p.style.setProperty('--px',x);p.style.setProperty('--pw',w);if(primera)requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('ya')));
  /* lo elegido, siempre a la vista si el carril se desliza */
  if(c.scrollWidth>c.clientWidth+2)c.scrollTo({left:a.offsetLeft-(c.clientWidth-a.offsetWidth)/2,behavior:primera||sinMovimiento()?'auto':'smooth'})})}
const pideIndicador=()=>{if(!pideCarril)pideCarril=requestAnimationFrame(moverIndicador)};
addEventListener('resize',pideIndicador);document.fonts?.ready.then(pideIndicador);
new MutationObserver(m=>{if(m.some(x=>x.type==='attributes'?x.target.closest?.(CARRILES)||x.attributeName==='hidden':[...x.addedNodes].some(n=>n.nodeType===1&&!n.classList.contains('pildora')&&(n.matches(CARRILES)||n.querySelector(CARRILES)||n.closest(CARRILES)))))pideIndicador()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','aria-selected','aria-pressed','aria-checked','hidden']});
let rutBaja=false;   /* se llega con la rutina ya pedida: al pintarla se baja a ella */
function vistaDeHash(){const h=(location.hash||'').slice(1);if(VISTAS.includes(h))return h;if(h==='planes'||h.startsWith('plan=')){subRut='planes';return 'rutinas'}if(h.startsWith('ver=')){subRut='mis';return 'rutinas'}if(['origen','mentores'].includes(h))return 'marca';if(h.startsWith('atletas='))return 'atletas';
  /* una rutina pedida desde otra página: #rutinas=3 días en casa */
  if(h.startsWith('rutinas=')){let t='';try{t=decodeURIComponent(h.slice(8)).slice(0,300)}catch(e){}subRut='crear';pasosAbiertos=false;if(!E.borrador){$('#rutQ').value=t;escribirPedido(t);rutBaja=true}history.replaceState(null,'','#rutinas');return 'rutinas'}
  return 'inicio'}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);const v=vistaDeHash();irA(v,{scroll:!['origen','mentores'].includes(h)});if(['origen','mentores'].includes(h))setTimeout(()=>document.getElementById(h)?.scrollIntoView({behavior:reducido?'auto':'smooth'}),30)});

/* ───────── Perfil ───────── */
function abrirPerfil(despues){
  const p=E.perfil;
  const c=abrirDialogo({titulo:'Tu perfil',cuerpo:`<p class="tenue">Se usa para los niveles de fuerza, la calculadora de calorías y la revisión de rutinas. Se guarda contigo.</p>
   <div class="campos"><div class="campo"><span class="etq">Sexo</span><div class="segmento" id="pfSexo"><button type="button" data-v="m" aria-pressed="${p.sexo==='m'}">Hombre</button><button type="button" data-v="f" aria-pressed="${p.sexo==='f'}">Mujer</button></div></div>
   <div class="campo"><label for="pfPeso">Peso corporal (kg)</label><input id="pfPeso" type="number" inputmode="decimal" min="30" max="250" step="0.1" value="${p.peso}"></div></div>
   <div class="campos"><div class="campo"><label for="pfAltura">Altura (cm)</label><input id="pfAltura" type="number" inputmode="numeric" min="120" max="230" value="${p.altura}"></div>
   <div class="campo"><label for="pfEdad">Edad</label><input id="pfEdad" type="number" inputmode="numeric" min="14" max="99" value="${p.edad}"></div></div>
   <p class="nota"><span class="estado-guardado"></span></p>
   <div class="copia"><span class="sub">Tus datos</span><p class="tenue">Rutinas, sesiones, pesajes y favoritos de esta web. La app tiene su propia copia en Ajustes → Exportar mis datos.</p><div class="fila-btns"><button class="btn btn-sec btn-peq" type="button" id="pfCopia">Copia de seguridad</button><button class="btn btn-sec btn-peq" type="button" id="pfRest">Restaurar copia</button><button class="btn btn-peligro btn-peq" type="button" id="pfBorrar">Borrar todo</button></div></div>`,
   pie:`<button class="btn btn-pri btn-peq" type="button" id="pfOk">Guardar</button>`});
  let sx=p.sexo;
  $('#pfSexo',c).onclick=e=>{const b=e.target.closest('button');if(!b)return;sx=b.dataset.v;$$('#pfSexo button',c).forEach(x=>x.setAttribute('aria-pressed',x===b))};
  pintarEstadoGuardado();
  $('#pfCopia',c).onclick=()=>copiaSeguridad();$('#pfRest',c).onclick=()=>{cerrarDialogo();restaurarCopia()};$('#pfBorrar',c).onclick=()=>{cerrarDialogo();borrarTodo()};
  $('#pfOk',c).onclick=()=>{
    const peso=+$('#pfPeso',c).value,alt=+$('#pfAltura',c).value,edad=+$('#pfEdad',c).value;
    if(!(peso>=30&&peso<=250)){toast('Revisa el peso: entre 30 y 250 kg');return}
    E.perfil={sexo:sx,peso,altura:alt||175,edad:edad||28};E.flags=Object.assign({},E.flags,{perfil:true});guardar();cerrarDialogo();toast('Perfil guardado');despues&&despues();refrescarTodo();
  };
}
$('#btnPerfil').onclick=()=>abrirPerfil();
$('#btnBuscar').onclick=()=>abrirBuscador();

const refrescos=[];
function refrescarTodo(){refrescos.forEach(f=>{try{f()}catch(e){console.error(e)}})}
