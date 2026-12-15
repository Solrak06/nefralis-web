/* W24 · Dosier §13, «Rutinas de creadores»: «empezar con enlaces de lectura y copia, autor identificado, fecha,
   material y revisión de contenido. Si el creador actualiza la plantilla, el usuario decide si incorporar cambios.
   Compartir nunca publica el historial del autor ni el de sus alumnos».
   El enlace lleva la rutina dentro (#ver=…): días, ejercicios, series, repeticiones y descansos. Nada de sesiones,
   pesos, notas de entreno ni datos de la cuenta, y no pasa por ningún servidor. Quien lo abre ve una ficha de lectura
   y decide si la copia. Si ya copió un enlace anterior de la misma rutina, ve qué ha cambiado y decide (como W22):
   la versión nueva entra como otra rutina y la suya no se toca.
   El enlace lo puede fabricar cualquiera: todo lo que trae se valida, se recorta y se escapa antes de pintarlo. */
const ENL_PREFIJO='ver=';
const ENL_TXT=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const ENL_NUM=(v,a,b,def)=>{const x=Math.round(Number(v));return Number.isFinite(x)?Math.min(b,Math.max(a,x)):def};
const enlB64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const enlDeB64=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return decodeURIComponent(escape(atob(s)))};
const idPropio=n=>'x_'+norm(n).replace(/[^a-z0-9]+/g,'_').slice(0,40);
const fechaEnl=t=>new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'});

/* Lo que viaja: solo la estructura de la rutina. */
function paqueteEnlace(r,autor,nota){
  if(!r.enlaceId){r.enlaceId=uid();guardar()}
  return{v:1,o:r.enlaceId,n:ENL_TXT(r.nombre,60),a:ENL_TXT(autor,40),f:Date.now(),t:ENL_TXT(nota,200),
    d:r.dias.map(d=>({n:ENL_TXT(d.nombre,40),t:d.tiempos?1:0,w:d.dia??null,
      e:d.ejs.map(x=>{const o={i:x.id,s:x.series};if(x.rol&&x.rol!=='A')o.l=x.rol;if(Array.isArray(x.reps))o.r=x.reps;
        if(x.rir!=null)o.ri=x.rir;if(x.desc!=null)o.de=x.desc;if(x.trab!=null)o.tr=x.trab;if(x.seg)o.sg=1;if(x.ss)o.ss=1;
        const e=CATID[x.id];if(x.propio||e?.propio)o.p={n:ENL_TXT(x.propio?.n||e?.n,60),m:ENL_TXT(x.propio?.m||e?.m,30),t:x.propio?.t||e?.t};
        return o})}))}}
function urlEnlace(p){return location.origin+location.pathname+'#'+ENL_PREFIJO+enlB64(JSON.stringify(p))}

/* Lo que llega: se valida campo a campo. null si no se puede leer. */
function leerPaqueteEnlace(code){
  let j;try{j=JSON.parse(enlDeB64(code))}catch(e){return null}
  if(!j||typeof j!=='object'||j.v!==1||!Array.isArray(j.d))return null;
  let fuera=0;
  const dias=j.d.slice(0,7).map(d=>{if(!d||typeof d!=='object')return null;const tiempos=!!d.t;
    const ejs=(Array.isArray(d.e)?d.e:[]).slice(0,40).map(x=>{if(!x||typeof x!=='object')return null;
      let id=typeof x.i==='string'?x.i.slice(0,60):'',propio=null;
      // hasOwnProperty: «__proto__» o «constructor» no son ejercicios aunque CATID[id] devuelva algo.
      if(!Object.prototype.hasOwnProperty.call(CATID,id)||CATID[id].propio){
        const pn=x.p&&typeof x.p==='object'?ENL_TXT(x.p.n,60):'';
        if(!pn){fuera++;return null}
        propio={n:pn,m:ENL_TXT(x.p.m,30)||'Abdominales',t:['PESO_REPS','SOLO_REPS','ISOMETRICO'].includes(x.p.t)?x.p.t:'PESO_REPS'};id=idPropio(pn)}
      const it={id,rol:/^[A-Z]$/.test(x.l||'')?x.l:'A',series:ENL_NUM(x.s,1,20,3)};
      if(Array.isArray(x.r)&&x.r.length)it.reps=[ENL_NUM(x.r[0],1,900,8),ENL_NUM(x.r[1]??x.r[0],1,900,12)];
      if(x.ri!=null)it.rir=ENL_NUM(x.ri,0,10,2);
      if(x.de!=null)it.desc=ENL_NUM(x.de,0,900,90);
      if(x.tr!=null)it.trab=ENL_NUM(x.tr,1,900,60);
      if(x.sg)it.seg=true;if(x.ss)it.ss=true;if(propio)it.propio=propio;
      return it}).filter(Boolean);
    return{n:ENL_TXT(d.n,40)||'Día',tiempos,dia:Number.isInteger(d.w)&&d.w>=0&&d.w<=6?d.w:null,ejs}}).filter(d=>d&&d.ejs.length);
  if(!dias.length)return null;
  return{o:ENL_TXT(j.o,40),n:ENL_TXT(j.n,60)||'Rutina compartida',a:ENL_TXT(j.a,40),f:ENL_NUM(j.f,0,Date.now(),0),t:ENL_TXT(j.t,200),dias,fuera}}

const nombreEjEnl=x=>x.propio?.n||CATID[x.id]?.n||x.id;
const repsEnl=x=>x.seg?`${x.trab||x.reps?.[0]||60} s`:Array.isArray(x.reps)?(x.reps[0]===x.reps[1]?x.reps[0]:`${x.reps[0]}–${x.reps[1]}`):'';
/* Misma forma que fotoPlantilla (W22), para reutilizar difPlantilla y htmlDifPlantilla. */
function fotoPaquete(P){return P.dias.map(d=>({n:d.n,e:d.ejs.map(x=>[x.id,nombreEjEnl(x),x.series,Array.isArray(x.reps)?x.reps.join('–'):''])}))}
function rutinaDePaquete(P){
  const r={id:uid(),nombre:nombreLibre(P.n),creada:Date.now(),cfg:Object.assign({},CFG_PLAN,{dias:P.dias.length}),
    dias:P.dias.map(d=>({id:uid(),nombre:d.n,tipo:'FB',dia:d.dia,tiempos:d.tiempos,ejs:d.ejs.map(x=>{const it=Object.assign({},x,{u:uid()});
      if(x.propio)it.id=registrarPropio(x.propio.n,x.propio.m,x.propio.t).id;return it})}))};
  r.enlace={o:P.o,a:P.a,f:P.f,base:fotoPaquete(P),en:Date.now()};
  return r}
function copiaDeEnlace(o){return o?E.rutinas.filter(r=>r.enlace?.o===o).sort((a,b)=>(b.enlace.f||0)-(a.enlace.f||0))[0]||null:null}

/* ── Compartir ── */
/* Dosier §14 (cambio de cuenta en el mismo dispositivo): el nombre con el que firmas un enlace es tuyo; con otra cuenta en este navegador no aparece. */
const claveAutorEnlace=()=>'autorEnlace_'+(CUENTA.usuario&&CUENTA.usuario.uid||'local');
function compartirPorEnlace(r){
  const autorPrevio=leerLS(claveAutorEnlace(),'')||(CUENTA.estado==='demo'?'':String((CUENTA.perfil&&CUENTA.perfil.nombre)||(CUENTA.usuario&&CUENTA.usuario.displayName)||''));
  const {l:mat}=materialDe({},r);
  const c=abrirDialogo({titulo:'Compartir por enlace',ancho:'560px',cuerpo:`
    <p class="tenue">Quien abra el enlace verá «${esc(r.nombre)}» y podrá copiarla en su navegador. Solo va la rutina: días, ejercicios, series, repeticiones y descansos. Ni tus sesiones, ni tus pesos, ni tu cuenta.</p>
    <div class="campo"><label for="enlAutor">Tu nombre, como autor</label><input id="enlAutor" maxlength="40" autocomplete="nickname" value="${esc(autorPrevio)}" placeholder="Por ejemplo, Carlos · entrenador"></div>
    <div class="campo"><label for="enlNota">Una nota para quien la reciba (opcional)</label><textarea class="input" id="enlNota" maxlength="200" rows="2" placeholder="Por ejemplo: «Descansa 2 min en los básicos»"></textarea></div>
    ${mat.length?`<p class="tenue enl-mat"><b>Material:</b> ${esc(mat.join(', '))}</p>`:''}
    <p class="nota">Si cambias la rutina, comparte el enlace otra vez: quien ya la copió verá qué ha cambiado y decidirá si quiere la versión nueva.</p>`,
    pie:`${navigator.share?`<button class="btn btn-sec btn-peq" type="button" id="enlShare">Compartir…</button>`:''}<button class="btn btn-pri btn-peq" type="button" id="enlOk">${svg('enlace',2)}Copiar enlace</button>`});
  const url=()=>{const a=$('#enlAutor',c).value,n=$('#enlNota',c).value;guardarLS(claveAutorEnlace(),ENL_TXT(a,40));return urlEnlace(paqueteEnlace(r,a,n))};
  $('#enlOk',c).onclick=()=>{const u=url();
    const ok=()=>{cerrarDialogo();toast('Enlace copiado. Quien lo abra podrá ver la rutina y copiarla')};
    try{navigator.clipboard.writeText(u).then(ok,()=>prompt('Copia el enlace:',u))}catch(e){prompt('Copia el enlace:',u)}};
  if(navigator.share)$('#enlShare',c).onclick=()=>{navigator.share({title:r.nombre,text:`Rutina «${r.nombre}» en Nefralis`,url:url()}).then(()=>cerrarDialogo(),()=>{})};
  setTimeout(()=>$('#enlAutor',c)?.focus(),60);
}

/* ── Abrir un enlace ── */
function verEnlaceRutina(P){
  const mia=E.rutinas.find(r=>r.enlaceId&&r.enlaceId===P.o);
  const previa=mia?null:copiaDeEnlace(P.o);
  const dif=previa&&Array.isArray(previa.enlace.base)?difPlantilla(previa.enlace.base,fotoPaquete(P)):null;
  const tmp={dias:P.dias.map(d=>({ejs:d.ejs}))};const {l:mat,dudas}=materialDe({},tmp);
  const nEj=P.dias.reduce((a,d)=>a+d.ejs.length,0);
  let estado='';
  if(mia)estado=`<p class="nota enl-estado">Este enlace es de tu rutina «${esc(mia.nombre)}». Así la verá quien lo abra.</p>`;
  else if(previa&&dif.igual)estado=`<p class="nota enl-estado">Ya tienes esta versión: «${esc(previa.nombre)}», copiada el ${fechaEnl(previa.enlace.en)}.</p>`;
  else if(previa)estado=`<div class="enl-estado enl-nueva"><p><b>Ya copiaste una versión de esta rutina</b> («${esc(previa.nombre)}», del ${fechaEnl(previa.enlace.f)}). ${P.f>=previa.enlace.f?'Esta es más reciente':'Ojo: este enlace es más antiguo que tu copia'}. Lo que cambia frente a la tuya:</p>${htmlDifPlantilla(dif)}<p class="tenue">Tu copia no se toca: si la copias, entra como otra rutina.</p></div>`;
  const c=abrirDialogo({titulo:esc(P.n),ancho:'640px',cuerpo:`
    <p class="enl-de">${svg('enlace',2)}<span>Compartida por <b>${esc(P.a||'alguien que no puso su nombre')}</b> · ${P.f?fechaEnl(P.f):'sin fecha'}</span></p>
    <p class="tenue enl-aviso-nombre">El nombre lo escribió quien compartió el enlace: Nefralis no lo ha comprobado.</p>
    ${P.t?`<blockquote class="enl-nota">«${esc(P.t)}»</blockquote>`:''}
    ${estado}
    <dl class="pl-ficha">
      <div><dt>Qué es</dt><dd>${P.dias.length} ${P.dias.length===1?'día':'días'} · ${nEj} ejercicios</dd></div>
      ${mat.length?`<div><dt>Material</dt><dd>${esc(mat.join(', '))}${dudas?' y lo que indique cada ejercicio':''}</dd></div>`:''}
      <div><dt>Revisión</dt><dd>Rutina de un usuario: no la ha revisado Nefralis ni un profesional.</dd></div>
      <div><dt>Tu copia</dt><dd>Al copiarla se crea la tuya en este navegador: lo que cambies es tuyo. El enlace no trae el historial de nadie.</dd></div>
    </dl>
    <div class="enl-dias">${P.dias.map(d=>`<section><h4>${esc(d.n)}${d.tiempos?' <small>por tiempos</small>':''}</h4><ol>${d.ejs.map(x=>`<li><span>${esc(nombreEjEnl(x))}${x.propio?' <small>ejercicio propio</small>':''}</span><b>${repsEnl(x)?`${x.series} × ${esc(String(repsEnl(x)))}`:`${x.series} series`}</b></li>`).join('')}</ol></section>`).join('')}</div>
    ${P.fuera?`<p class="nota">${P.fuera===1?'1 ejercicio no se reconoce':`${P.fuera} ejercicios no se reconocen`} en esta web y no se copiará${P.fuera===1?'':'n'}.</p>`:''}`,
    pie:mia?`<button class="btn btn-sec btn-peq" type="button" data-cerrar>Cerrar</button>`
      :`<button class="btn btn-sec btn-peq" type="button" data-cerrar>Ahora no</button><button class="btn btn-pri btn-peq" type="button" id="enlCopiar">${svg('copiar',2)}${previa&&!dif.igual?'Crear una copia con esta versión':previa?'Copiar otra vez':'Copiar a mis rutinas'}</button>`});
  const b=$('#enlCopiar',c);if(b)b.onclick=()=>{const r=rutinaDePaquete(P);E.rutinas.push(r);if(!E.activa)E.activa=r.id;guardar();cerrarDialogo();
    toast(`Copiada «${r.nombre}». Está en Mis rutinas`);irSub('mis')};
}
function origenEnlace(r){
  if(!r.enlace)return '';
  return `<p class="enl-origen">${svg('enlace',2)}<span>De ${esc(r.enlace.a||'un enlace')} · versión del ${fechaEnl(r.enlace.f||r.enlace.en)}</span></p>`}

function abrirEnlaceDeHash(){
  const h=(location.hash||'').slice(1);if(!h.startsWith(ENL_PREFIJO))return;
  const P=leerPaqueteEnlace(h.slice(ENL_PREFIJO.length));
  history.replaceState(null,'','#rutinas');
  if(!P){toast('Ese enlace de rutina no se ha podido leer. Pide que te lo vuelvan a mandar entero');return}
  setTimeout(()=>{irSub('mis');verEnlaceRutina(P)},80);
}
addEventListener('hashchange',abrirEnlaceDeHash);
if(document.readyState==='complete')setTimeout(abrirEnlaceDeHash,0);else addEventListener('load',()=>setTimeout(abrirEnlaceDeHash,0));
