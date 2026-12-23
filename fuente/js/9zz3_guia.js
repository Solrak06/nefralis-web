/* ═════════════ v11 · La barra de apartados ═════════════
   Como en la web de ImpactWere: al pasar la primera pantalla sale, bajo el menú, una línea con lo que hay en esta y dónde estás.
   Los apartados son los [data-guia] que se ven; cada pantalla pone los suyos y aquí no hay que apuntar nada. */
const GUIA=$('#guia'),guiaL=$('#guiaL'),GUIA_BUSCA={calorias:'Buscar comida',ejercicios:'Buscar ejercicio',rutinas:'Pedir otra rutina'};
let guiaS=[],guiaTxt='',guiaAct=-1,guiaRaf=0,guiaVa=0,guiaY=0,guiaSube=0,guiaQuiere=0;
function pintarGuia(){
  const v=$('.vista.activa');guiaS=v?[...v.querySelectorAll('[data-guia]')].filter(s=>!s.closest('[hidden]')):[];
  const hay=guiaS.length>1,txt=hay?guiaS.map(s=>s.dataset.guia).join('|'):'';
  document.documentElement.classList.toggle('con-guia',hay);
  if(txt!==guiaTxt){guiaTxt=txt;guiaAct=-1;guiaL.innerHTML=hay?guiaS.map((s,i)=>`<li><button type="button" data-i="${i}">${s.dataset.guia}</button></li>`).join(''):''}
  const b=GUIA_BUSCA[vistaActual],t=$('#guiaBusca span');$('#guiaBusca').hidden=!b;if(b&&t.dataset.t!==b){t.dataset.t=b;t.textContent=b}
  $('#guiaDep').hidden=vistaActual!=='atletas';
  mirarGuia();
}
function mirarGuia(){
  guiaRaf=0;const hay=guiaS.length>1,alto=innerHeight,ve=hay&&guiaS[0].getBoundingClientRect().top<alto*.55;
  if(GUIA.classList.contains('ve')!==ve){GUIA.classList.toggle('ve',ve);GUIA.inert=!ve}
  /* mientras se baja queda una sola barra; el menú vuelve cuando la persona sube un poco (no cuando sube la página sola) */
  const y=scrollY,d=y-guiaY,ahora=performance.now(),R=document.documentElement;guiaY=y;
  if(d>0)guiaSube=0;else if(d<0)guiaSube=ahora-guiaQuiere<1200?guiaSube-d:0;
  if(!ve||guiaSube>90)R.classList.remove('una-barra');else if(d>0)R.classList.add('una-barra');
  if(!ve||performance.now()<guiaVa)return;   // al pulsar un apartado, la raya va a él y no pasa por los de en medio
  let i=0;guiaS.forEach((s,k)=>{if(s.getBoundingClientRect().top<=Math.max(190,alto*.34))i=k});
  if(scrollY+alto>=document.documentElement.scrollHeight-4)i=guiaS.length-1;
  marcaGuia(i);
}
function marcaGuia(i){
  if(i===guiaAct)return;guiaAct=i;
  [...guiaL.children].forEach((l,k)=>{const b=l.firstChild;if(k!==i){b.removeAttribute('aria-current');return}
    b.setAttribute('aria-current','true');if(guiaL.scrollWidth>guiaL.clientWidth)guiaL.scrollTo({left:l.offsetLeft-guiaL.offsetLeft-(guiaL.clientWidth-l.offsetWidth)/2,behavior:sinMovimiento()?'auto':'smooth'})});
}
const pideGuia=()=>{if(!guiaRaf)guiaRaf=requestAnimationFrame(mirarGuia)};
const quiereSubir=()=>{guiaQuiere=performance.now()};
addEventListener('wheel',e=>{if(e.deltaY<0)quiereSubir()},{passive:true});addEventListener('keydown',e=>{if(/^(ArrowUp|PageUp|Home)$/.test(e.key)||e.key===' '&&e.shiftKey)quiereSubir()});addEventListener('touchmove',quiereSubir,{passive:true});
/* la barra de desplazamiento también es de la persona */
let guiaArr=0;addEventListener('mousedown',e=>{if(e.clientX>=document.documentElement.clientWidth)guiaArr=1});addEventListener('mouseup',()=>{guiaArr=0});
addEventListener('scroll',()=>{if(guiaArr)quiereSubir();pideGuia()},{passive:true});addEventListener('resize',pideGuia);
let guiaPide=0;const pideGuiaS=()=>{if(!guiaPide)guiaPide=requestAnimationFrame(()=>{guiaPide=0;pintarGuia()})};
/* un apartado que aparece, se va o cambia de nombre: la barra se rehace sola */
const guiaToca=n=>n.nodeType===1&&(!!n.dataset?.guia||!!n.querySelector?.('[data-guia]'));
new MutationObserver(m=>{if(m.some(x=>x.type==='attributes'||[...x.addedNodes,...x.removedNodes].some(guiaToca)))pideGuiaS()}).observe($('main')||document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-guia']});
/* bajar a un apartado: la pantalla se mueve y el foco va detrás, para que quien usa teclado o lector siga donde mira */
function bajarA(s,{foco=true}={}){
  s=typeof s==='string'?$(s):s;if(!s||s.hidden)return;
  s.scrollIntoView({behavior:sinMovimiento()?'auto':'smooth',block:'start'});
  if(foco){const h=s.querySelector('h2')||s;if(!h.hasAttribute('tabindex'))h.tabIndex=-1;h.focus({preventScroll:true})}
}
guiaL.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;guiaVa=performance.now()+900;marcaGuia(i);bajarA(guiaS[i])});
$('#guiaBusca').addEventListener('click',()=>{const i=$('.vista.activa .hall .pide input');if(!i)return;scrollTo({top:0,behavior:sinMovimiento()?'auto':'smooth'});i.focus({preventScroll:true});i.select()});
[...Object.keys(GUIA_BUSCA),'atletas'].forEach(v=>{const antes=alEntrar[v];alEntrar[v]=()=>{antes&&antes();pideGuiaS()}});
addEventListener('hashchange',pideGuiaS);
