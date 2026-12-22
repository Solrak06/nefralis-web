/* ═════════════ Inicio: frase del día, origen, mentores ═════════════ */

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
  $('#mentoresLista').innerHTML=DATOS.m.map(m=>`<button class="mentor" type="button" data-m="${m.id}" aria-pressed="${m.id===mentor}">
    <b>${esc(m.n)}</b><span>${esc(m.c)}</span></button>`).join('');
  const mm=DATOS.m.find(x=>x.id===mentor);
  $('#mentorEstado').textContent=mm?`Mentor: ${mm.n}. ${mm.d}`:'Sin mentor: frases de todos.';
  $('#btnSinMentor').hidden=!mentor;
}
$('#mentoresLista').onclick=e=>{const b=e.target.closest('.mentor');if(!b)return;mentor=b.dataset.m===mentor?null:b.dataset.m;guardarLS('mentor',mentor);pintarMentores();mostrarFrase(false);
  toast(mentor?`${NOMBRE[mentor]} te acompaña: mira la frase de arriba`:'Mentor quitado');if(mentor)$('#fraseCaja').scrollIntoView({behavior:reducido?'auto':'smooth',block:'center'})};
$('#btnSinMentor').onclick=()=>{mentor=null;guardarLS('mentor',null);pintarMentores();mostrarFrase(false)};

