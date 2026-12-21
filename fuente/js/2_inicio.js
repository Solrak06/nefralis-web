/* ═════════════ Inicio: presentación, frase del día, origen, mentores ═════════════ */

/* lienzo: rayos, polvo en tres profundidades y brasas, como la presentación de la app */
(function lienzo(){
  const cv=$('#lienzo');if(cv)cv.remove();return;   /* v8.3: sin rayos ni brasas: el vídeo es la única imagen */const cx=cv.getContext('2d');let W,H,part=[],brasas=[],vivo=true;const t0=performance.now();
  function tam(){const dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    part=[];const n=Math.round(W*H/9000);for(let i=0;i<n;i++)part.push({x:Math.random()*W,y:Math.random()*H,z:[.35,.65,1][i%3],r:Math.random()*1.4+.3,f:Math.random()*6.28})}
  function frame(t){
    requestAnimationFrame(frame);
    if(!vivo||vistaActual!=='inicio'||!W||tapada())return;
    const k=intensidad(),T=(t-t0)/1000,[r,g,b]=hexRgb(ap.color);
    cx.clearRect(0,0,W,H);cx.save();cx.globalCompositeOperation='lighter';
    for(let i=0;i<5;i++){const a=-.55+i*.27+Math.sin(T*.12+i)*.05,len=H*1.4,ox=W*.72,oy=-40;
      const gr=cx.createLinearGradient(ox,oy,ox+Math.sin(a)*len,oy+Math.cos(a)*len);
      gr.addColorStop(0,`rgba(${r},${g},${b},${.07*k})`);gr.addColorStop(1,'rgba(0,0,0,0)');
      cx.fillStyle=gr;cx.beginPath();cx.moveTo(ox,oy);cx.lineTo(ox+Math.sin(a-.05)*len,oy+Math.cos(a-.05)*len);cx.lineTo(ox+Math.sin(a+.05)*len,oy+Math.cos(a+.05)*len);cx.fill()}
    for(const p of part){p.x+=Math.sin(T*.3+p.f)*.12*p.z;p.y-=.08*p.z;if(p.y<-5)p.y=H+5;
      const al=(.25+.35*Math.sin(T*1.3+p.f*3)**2)*p.z*Math.min(k,1.2);
      cx.fillStyle=`rgba(244,236,221,${al})`;cx.beginPath();cx.arc(p.x,p.y,p.r*p.z,0,6.28);cx.fill()}
    if(Math.random()<.18*k)brasas.push({x:Math.random()*W,y:H+10,vx:(Math.random()-.5)*.4,vy:-(Math.random()*1.1+.5),v:1,r:Math.random()*1.8+.6});
    for(let i=brasas.length-1;i>=0;i--){const e=brasas[i];e.x+=e.vx+Math.sin(T*2+i)*.2;e.y+=e.vy;e.v-=.0035;
      if(e.v<=0){brasas.splice(i,1);continue}
      const gl=cx.createRadialGradient(e.x,e.y,0,e.x,e.y,e.r*5);gl.addColorStop(0,`rgba(255,${170},80,${e.v*.9})`);gl.addColorStop(1,'rgba(255,120,40,0)');
      cx.fillStyle=gl;cx.beginPath();cx.arc(e.x,e.y,e.r*5,0,6.28);cx.fill()}
    cx.restore()}
  addEventListener('resize',tam);alEntrar.inicio=()=>setTimeout(tam,0);
  new IntersectionObserver(es=>{vivo=es[0].isIntersecting}).observe(cv);
  if(!reducido)requestAnimationFrame(frame);
})();

/* frase del día, filtrada por mentor */
const NOMBRE={};DATOS.m.forEach(m=>NOMBRE[m.id]=m.n);
let mentor=leerLS('mentor',null),idxFrase=null,tecleo;
function frasesDisponibles(){const l=DATOS.f.filter(f=>!mentor||f[1]===mentor);return l.length?l:DATOS.f}
function diaDelAño(){const d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)}
function mostrarFrase(nueva){
  const l=frasesDisponibles();if(!l.length)return;
  idxFrase=nueva&&l.length>1?((idxFrase??0)+1+Math.floor(Math.random()*(l.length-1)))%l.length:diaDelAño()%l.length;
  const [t,a,o]=l[idxFrase];
  $('#fraseCab').textContent=mentor?'Tu mentor · '+(NOMBRE[mentor]||''):'Frase del día';
  $('#fraseAutor').innerHTML=`<b>${esc(NOMBRE[a]||a)}</b>${o?' · '+esc(o):''}`;
  const el=$('#fraseTexto');clearInterval(tecleo);
  if(reducido){el.textContent=t;return}
  // v9.3: en otro idioma se teclea ya traducida; mientras se teclea, el traductor no mira los trozos (translate=no)
  const t2=window.__nefTr?window.__nefTr(t):t;
  el.textContent='';let i=0;el.setAttribute('translate','no');
  tecleo=setInterval(()=>{i++;if(i>=t2.length){clearInterval(tecleo);el.removeAttribute('translate');el.textContent=t2}else el.textContent=t2.slice(0,i)},34);
  const completar=()=>{clearInterval(tecleo);el.removeAttribute('translate');el.textContent=t2};
  $('#fraseCaja').onclick=e=>{if(!e.target.closest('#btnOtra'))completar()};
  $('#fraseCaja').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();completar()}};
}
$('#btnOtra').onclick=e=>{e.stopPropagation();mostrarFrase(true)};

/* origen del nombre */
(function(){
  const piezas=[['D'],['O'],['N','c'],['’'],['T'],[' ','e'],['B'],['E','c'],[' ','e'],['A'],['F','c'],['R','c'],['A','c'],['L','n'],['I','c'],['D'],['S','n']];
  const cont=$('#letras');
  cont.innerHTML=piezas.map(([l,t])=>`<span class="${t==='c'?'clave':t==='n'?'nueva':t==='e'?'esp':''}" aria-hidden="true">${l===' '?'&nbsp;':l}</span>`).join('');
  let fase=0;const pie=$('#morphPie'),btn=$('#btnMorph');
  const textos=['Toca el botón: las letras que sobreviven son las que dieron forma al nombre.','N de don’t, E de be, FRA·I de afraid. El sonido se queda; el miedo, no.','Aparecen la L y la S. Una frase íntima convertida en palabra propia: NEFRALIS.'];
  btn.onclick=()=>{fase=(fase+1)%3;cont.className='letras'+(fase>=1?' fase1':'')+(fase===2?' fase2':'');pie.textContent=textos[fase];btn.textContent=fase===2?'Volver a la frase':'Siguiente paso'};
})();

/* mentores */
function pintarMentores(){
  $('#mentoresLista').innerHTML=DATOS.m.map(m=>`<button class="tarjeta mentor" type="button" data-m="${m.id}" aria-pressed="${m.id===mentor}">
    <span class="ini">${esc(m.n.replace(/^(Marco |Catón el |Zenón de )/,'')[0])}</span><span class="esp">${esc(m.e)}</span><span class="nm">${esc(m.n)}</span><span class="per">${esc(m.p)}</span><q>${esc(m.c)}</q></button>`).join('');
  const mm=DATOS.m.find(x=>x.id===mentor);
  $('#mentorEstado').textContent=mm?`Mentor: ${mm.n}. ${mm.d}`:'Sin mentor: frases de todos.';
  $('#btnSinMentor').hidden=!mentor;
}
$('#mentoresLista').onclick=e=>{const b=e.target.closest('.mentor');if(!b)return;mentor=b.dataset.m===mentor?null:b.dataset.m;guardarLS('mentor',mentor);pintarMentores();mostrarFrase(false);
  toast(mentor?`${NOMBRE[mentor]} te acompaña: mira la frase de arriba`:'Mentor quitado');if(mentor)scrollTo({top:0,behavior:reducido?'auto':'smooth'})};
$('#btnSinMentor').onclick=()=>{mentor=null;guardarLS('mentor',null);pintarMentores();mostrarFrase(false)};

/* módulos y cifras */
function pintarModulos(){
  const r=E.rutinas.find(x=>x.id===E.activa)||E.rutinas[0];
  const mods=[
    ['#rutinas','rutina','Crea tu rutina',r?`Sigue con “${esc(r.nombre)}” o diseña otra en cinco preguntas.`:'Cinco preguntas, un reparto semanal y cada ejercicio editable. Con volumen por músculo en tiempo real.',r?'Abrir mis rutinas':'Empezar'],
    ['#planes','libro','Planes',`${PLANES.length} planes listos: gimnasio, fuerza, casa, calistenia y boxeo. Cárgalos o pásalos a la app.`,'Ver planes'],
    ['#ejercicios','pesa','Biblioteca',`${CATD.e.length} ejercicios del catálogo de la app, ${EXTRA_EJ.length} extra y ${BOX.length} técnicas de boxeo, con fichas y niveles de fuerza.`,'Explorar'],
    ['#aprende','escalera','Aprende','Volumen, RIR, frecuencia, descanso y progresión, explicados sin ruido.','Leer']];
  $('#modulos').innerHTML=mods.map(([h,k,t,d,c])=>`<a class="tarjeta modulo" href="${h}"><span class="ic">${svg(k)}</span><h3>${t}</h3><p>${d}</p><span class="ir">${c} →</span></a>`).join('');
  const ses=E.sesiones;
  const semana=ses.filter(s=>Date.now()-s.fin<7*864e5).length;
  const cifras=ses.length?[[ses.length,'sesiones registradas'],[semana,'esta semana'],[fmt(ses.reduce((a,s)=>a+(s.volumen||0),0)/1000,1)+' t','levantadas en total'],[E.rutinas.length,E.rutinas.length===1?'rutina guardada':'rutinas guardadas']]
    :[[CAT.length+BOX.length,'ejercicios y técnicas'],[PLANES.length,'planes para importar'],[BOX.length,'técnicas de boxeo'],[DATOS.m.length,'mentores filosóficos']];
  $('#cifrasHero').innerHTML=cifras.map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('');
}
refrescos.push(pintarModulos);
