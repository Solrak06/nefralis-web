/* ═════════════ La app: móvil interactivo, insignias, Analytics ═════════════ */
/* v8.9 · capturas reales de la app (Imágenes/Capturas_PlayStore/originales, en assets/app/*.webp) en un móvil.
   Cada fila del índice enseña su pantalla; en el móvil se cambia también deslizando sobre el teléfono. */
const ZONAS=[
 {id:'sesion',h:'Apunta cada serie.',t:'Sesión',d:'Kilos y repeticiones de cada serie, con tu récord y la última sesión delante.',mas:['Desliza para cambiar de ejercicio o añade otro justo después.','Avisa si una serie parece un dedo de más.','Cronómetro de la sesión y guardado automático.'],alt:'Sesión de Torso · Fuerza en curso: press banca con barra, récord 82,5 kg × 5, última sesión y tres series apuntadas.'},
 {id:'record',h:'Bate tu récord.',t:'Récords',d:'Tu mejor marca y el 1RM estimado de cada ejercicio, con su gráfica.',mas:['El récord se calcula por 1RM estimado, no solo por el peso.','La tendencia dice si vas subiendo.'],alt:'Detalle de press banca con barra: mejor marca 82,5 kg × 5, 1RM estimado 94,5 kg y la gráfica de su progresión.'},
 {id:'hoy',h:'Tu día, de un vistazo.',t:'Hoy',d:'El entreno, la nutrición y las tareas del día en una sola pantalla.',mas:['Peso, salud, diario y tareas de cada día en el mismo sitio.'],alt:'Inicio de la app: racha de 2 días, entreno de hoy Torso · Fuerza, nutrición del día y tareas.'},
 {id:'calendario',h:'Cada entreno.',t:'Constancia',d:'Cada entreno, marcado en el calendario. Y tu racha.',mas:['La racha celebra la continuidad; no castiga el descanso.'],alt:'Calendario mensual de octubre con los días entrenados marcados y la racha.'},
 {id:'rutinas',h:'Tu plan. Cada día.',t:'Rutinas',d:'Tu semana con la rutina de cada día; lo hecho, marcado.',mas:['Plantillas o tu propio plan, día a día.'],alt:'Vista de la semana: la rutina de cada día, las ya hechas con check y el día de descanso.'},
 {id:'nutricion',h:'Cada caloría.',t:'Nutrición',d:'Calorías con rango, macros y cada comida del día.',mas:['Foto, galería, código de barras, a mano o repetir una comida.','10 análisis de IA al día; lo que propone, lo revisas tú.'],alt:'Nutrición de hoy: anillo de 1.019 kcal de un objetivo de 2.850 a 3.150, macros, peso corporal y el desayuno.'},
 {id:'peso',h:'Cada kilo.',t:'Peso',d:'La media de tus pesajes y hacia dónde va la tendencia.',mas:[],alt:'Peso corporal: 77,7 kg de media de 7 pesajes, ha bajado 0,4 kg, con la gráfica de evolución.'},
 {id:'musculos',h:'Cada músculo, puntuado.',t:'Músculos',d:'Cada músculo, puntuado por escalones: de Iniciado a Titán.',mas:[],alt:'Progreso muscular por nivel: cinco de trece músculos puntuados y el escalón de cada uno.'}
];
let zonaApp=0;
$('#tabsApp').innerHTML=ZONAS.map((z,i)=>`<button class="fila-app" type="button" role="tab" id="tab-${z.id}" aria-selected="${i===0}" aria-controls="pantalla" tabindex="${i===0?0:-1}" data-z="${z.id}">${z.t}</button>`).join('');
const capHTML=z=>`<h2>${esc(z.h)}</h2><p>${esc(z.d)}</p>${z.mas.length?`<ul>${z.mas.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`;
$('#pantalla').innerHTML=ZONAS.map((z,i)=>`<img class="cap${i===0?' on':''}" data-src="assets/app/${z.id}.webp" alt="${esc(z.alt)}" width="600" height="1333" decoding="async"${i?' aria-hidden="true"':''}>`).join('');
function verZona(i,foco){
  zonaApp=(i+ZONAS.length)%ZONAS.length;const z=ZONAS[zonaApp];
  $$('#tabsApp .fila-app').forEach((b,k)=>{const on=k===zonaApp;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;if(on&&foco)b.focus()});
  $$('#pantalla .cap').forEach((im,k)=>{im.classList.toggle('on',k===zonaApp);if(k===zonaApp)im.removeAttribute('aria-hidden');else im.setAttribute('aria-hidden','true')});
  $('#pantalla').setAttribute('aria-labelledby','tab-'+z.id);
  $('#appPie').innerHTML=capHTML(z);const im=$('#pantalla .cap.on[data-src]');if(im&&vistaActual==='app')ponCap(im);
  const l=$('#tabsApp'),b=l.children[zonaApp];if(l.scrollWidth>l.clientWidth)l.scrollTo({left:b.offsetLeft-(l.clientWidth-b.offsetWidth)/2,behavior:reducido?'auto':'smooth'});
}
$('#tabsApp').onclick=e=>{const b=e.target.closest('.fila-app');if(b)verZona([...b.parentNode.children].indexOf(b))};
$('#tabsApp').onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(e.key==='Home'||e.key==='End'){e.preventDefault();verZona(e.key==='Home'?0:ZONAS.length-1,true)}else if(d){e.preventDefault();verZona(zonaApp+d,true)}};
{let x0=null;const t=$('#pantalla');t.addEventListener('pointerdown',e=>{x0=e.clientX},{passive:true});
 t.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)verZona(zonaApp+(dx<0?1:-1))},{passive:true});}
verZona(0);
/* la que se ve, la primera y con prioridad; las demás, cuando ya está: con mala conexión el móvil no se queda vacío */
const ponCap=im=>{im.src=im.dataset.src;im.removeAttribute('data-src')};
alEntrar.app=()=>{const l=$$('#pantalla img[data-src]');if(!l.length)return;
  const a=l.find(x=>x.classList.contains('on'))||l[0],resto=()=>$$('#pantalla img[data-src]').forEach(ponCap);a.fetchPriority='high';a.onload=a.onerror=resto;ponCap(a)};

/* insignias de la app (data/Insignia.kt) */
const RANGOS_M={bronce:['#C98A55','#7A4A26','Bronce'],plata:['#E3E6EA','#8E959E','Plata'],oro:['#E6C77A','#9A7428','Oro'],platino:['#DDEFF5','#6FA3B5','Platino']};
const GLIFO={diana:'<circle r="11"/><circle r="5"/><path d="M0-16v6M0 10v6M-16 0h6M10 0h6"/>',escudo:'<path d="M0-15 12-10v8c0 8-5 13-12 16-7-3-12-8-12-16v-8Z"/><path d="M0-9v18"/>',sol:'<circle cy="3" r="6"/><path d="M-14 11h28M0-12v5M-10-7l3 3M10-7l-3 3"/>',luna:'<path d="M5-12a12 12 0 1 0 7 17A10 10 0 0 1 5-12Z"/>',globo:'<circle r="12"/><path d="M-12 0h24M0-12c-6 6-6 18 0 24M0-12c6 6 6 18 0 24"/>',flecha:'<path d="M-12 10-3 0l5 5 10-13"/><path d="M5-8h7v7"/>',llama:'<path d="M0-14c2 6 9 8 9 16a9 9 0 0 1-18 0c0-5 3-6 4-10 1 3 3 4 4 4-1-4-1-6 1-10Z"/>',calendario:'<rect x="-11" y="-9" width="22" height="20" rx="3"/><path d="M-11-3h22M-5-13v6M5-13v6"/>',cuenco:'<path d="M-13-1h26a13 13 0 0 1-26 0Z"/><path d="M-4-6c0-4 4-6 8-6"/>'};
const INS=[['Primer paso','Completa tu primera sesión','bronce','diana',1],['Semana de hierro','Entrena 7 días seguidos','plata','llama',1],['Madrugador','Termina 10 sesiones antes de las 8:00','plata','sol',1],['Búho','Termina 10 sesiones a partir de las 22:00','plata','luna',.4],['Cazador de récords','Supera 10 veces tu mejor 1RM estimado de un ejercicio','plata','flecha',.7],['Mesa en orden','Registra tus comidas 7 días seguidos','bronce','cuenco',1],['Trimestre de acero','Entrena al menos 3 días por semana durante 12 semanas seguidas','oro','calendario',.58],['Atlas','Levanta 1.000 toneladas en total','platino','globo',.31],['Espartano','Completa 500 sesiones','platino','escudo',.24]];
$('#vitrina').innerHTML=INS.map(([n,d,r,g,p],i)=>{const [c1,c2,rn]=RANGOS_M[r],ok=p>=1,C=2*Math.PI*44;
  return `<div class="insignia"><svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="gm${i}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <circle r="44" fill="none" stroke="#26282C" stroke-width="4"/>${ok?'':`<circle r="44" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90)"/>`}
    <circle r="36" fill="${ok?`url(#gm${i})`:'#2c2e33'}" stroke="${ok?c2:'#45484f'}" stroke-width="2"/>
    <g fill="none" stroke="${ok?'rgba(20,16,10,.78)':'#8D939B'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${GLIFO[g]}</g></svg>
    <span class="rango" style="color:${ok?c1:'var(--fg-3)'}">${ok?rn:Math.round(p*100)+' %'}</span><h3>${n}</h3><p>${d}</p></div>`}).join('');
/* Prueba cerrada en Google Play: solo entran las cuentas invitadas. Cuando la app sea pública, poner aquí
   https://play.google.com/store/apps/details?id=com.carlosrodriguezromero.nefralis, el botón «Descargar para Android» y quitar #appPrueba. */
const DESCARGA='https://play.google.com/apps/testing/com.carlosrodriguezromero.nefralis';
if(DESCARGA){const b=$('#appBajar');b.href=DESCARGA;b.hidden=false}
