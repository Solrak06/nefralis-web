/* ═════════════ v5.0 · Mi cuenta: la misma cuenta de la app (Firebase) ═════════════
   Inicio de sesión con Firebase Auth (correo y contraseña o Google) contra el proyecto de la app, y lectura
   de lo que la app ya sube: users/{uid} (perfil) y users/{uid}/sesiones (entrenos). Este archivo SOLO LEE;
   lo único que la web escribe está en 9w_entrenador_plan.js (plan y comentarios del entrenador). La clave de abajo es la clave pública de cliente de Firebase (la misma que
   va dentro de la app); lo que protege los datos son las reglas de Firestore, no esta clave. */
const FB_CFG={apiKey:'AIzaSyBvKt3154vdlkn5EC1MnhGHdP8Y89lk-Jk',authDomain:'nefralis-7e999.firebaseapp.com',projectId:'nefralis-7e999'};
const FB_SDK='https://www.gstatic.com/firebasejs/10.14.1/';
const CUENTA={estado:'fuera',usuario:null,perfil:null,datos:null,error:'',aviso:'',ocupado:false,resuelta:false,sinRestaurar:false,recien:false};
let fb=null,fbCargando=null;

function cargarFirebase(){
  if(fb)return Promise.resolve(fb);
  if(fbCargando)return fbCargando;
  fbCargando=Promise.all([import(FB_SDK+'firebase-app.js'),import(FB_SDK+'firebase-auth.js'),import(FB_SDK+'firebase-firestore.js')]).then(([a,au,fs])=>{
    const app=a.initializeApp(FB_CFG);fb={au,fs,auth:au.getAuth(app),db:fs.getFirestore(app)};
    return new Promise(res=>{let primera=true;au.onAuthStateChanged(fb.auth,u=>{alCambiarUsuario(u);if(primera){primera=false;res(fb)}})});
  }).catch(e=>{fbCargando=null;throw e});
  return fbCargando;
}

async function alCambiarUsuario(u){
  CUENTA.resuelta=true;
  if(!u){CUENTA.recien=false;const estaba=CUENTA.estado==='dentro'||CUENTA.estado==='cargando';
    if(CUENTA.estado!=='demo'){CUENTA.estado='fuera';CUENTA.usuario=null;CUENTA.perfil=null;CUENTA.datos=null;Object.assign(SOCIAL,SOCIAL_VACIO())}
    guardarLS('sesionApp',false);pintarBotonCuenta();if(estaba||vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores();return}
  CUENTA.usuario=u;CUENTA.estado='cargando';CUENTA.error='';guardarLS('sesionApp',true);
  pintarBotonCuenta();if(vistaActual==='cuenta')pintarCuenta();
  try{await cargarDatosCuenta(u)}catch(e){console.error(e);CUENTA.error=e&&e.code==='permission-denied'?'Tu cuenta ha entrado, pero el servidor no ha dejado leer tus datos.':'No se han podido cargar tus datos. Comprueba la conexión y vuelve a intentarlo.'}
  CUENTA.estado='dentro';pintarBotonCuenta();if(vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores();
  if(CUENTA.recien){CUENTA.recien=false;toast('Hola, '+nombreCuenta().split(' ')[0]);
    if(vistaActual==='cuenta'){scrollTo({top:0,behavior:'auto'});const h=$('#cuentaRaiz h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
}

async function cargarDatosCuenta(u){
  const {fs,db}=fb;
  const [perfil,ses]=await Promise.all([
    fs.getDoc(fs.doc(db,'users',u.uid)),
    fs.getDocs(fs.query(fs.collection(db,'users',u.uid,'sesiones'),fs.orderBy('fecha','desc'),fs.limit(400)))]);
  const cuenta=async sub=>{try{return (await fs.getCountFromServer(fs.collection(db,'users',u.uid,sub))).data().count}catch(e){return null}};
  const [amigos,gymbros]=await Promise.all([cuenta('friends'),cuenta('gymbros')]);
  CUENTA.perfil=Object.assign({amigos,gymbros},perfil.exists()?perfil.data():{});
  CUENTA.datos=prepararDatos(ses.docs.map(d=>d.data()));
}

/* ───── de las sesiones de la app a lo que se pinta ───── */
const lunesDe=ms=>{const d=new Date(ms);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()};
const claveDia=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const CAT_NOMBRE=Object.fromEntries(CAT.map(e=>[norm(e.n),e]));
function prepararDatos(crudas){
  const ses=crudas.filter(s=>s&&Number(s.fecha)>0).map(s=>{
    const ejercicios=(Array.isArray(s.ejercicios)?s.ejercicios:[]).map(e=>({nombre:String(e.nombre||'Ejercicio'),
      series:(Array.isArray(e.series)?e.series:[]).map(x=>({peso:Number(x.peso)||0,reps:Number(x.repeticiones)||0,cal:!!x.esCalentamiento})).filter(x=>x.reps>0)})).filter(e=>e.series.length);
    let series=0,volumen=0;ejercicios.forEach(e=>e.series.forEach(x=>{if(!x.cal){series++;volumen+=x.peso*x.reps}}));
    return{fecha:Number(s.fecha),rutinaNombre:String(s.rutinaNombre||'Sesión'),duracion:Number(s.duracionSegundos)||0,conGymbro:!!s.conGymbro,comentario:String(s.comentarioEntrenador||''),respuesta:String(s.respuestaAlumno||''),ejercicios,series,volumen,
      sust:sustDe(s),ocup:ocupDe(s),notas:(Array.isArray(s.ejercicios)?s.ejercicios:[]).some(e=>String(e&&e.notas||'').trim())};
  }).sort((a,b)=>a.fecha-b.fecha);
  /* marcas: mejor 1RM estimado por ejercicio, con su historia; y qué series fueron récord en su día */
  const porEj={};
  for(const s of ses)for(const e of s.ejercicios){
    const k=norm(e.nombre);const m=porEj[k]||(porEj[k]={nombre:e.nombre,rm:0,peso:0,reps:0,fecha:0,hist:[],n:0});m.n++;
    let mejorHoy=0;
    for(const x of e.series){if(x.cal)continue;const r=rm(x.peso,x.reps);if(!r)continue;if(r>mejorHoy)mejorHoy=r;
      if(r>m.rm+1e-6){if(m.rm>0)x.pr=true;m.rm=r;m.peso=x.peso;m.reps=x.reps;m.fecha=s.fecha}}
    if(mejorHoy)m.hist.push([s.fecha,mejorHoy]);
  }
  const marcas=Object.values(porEj).filter(m=>m.rm>0).sort((a,b)=>b.rm-a.rm);
  /* semanas */
  const hoy=Date.now(),esta=lunesDe(hoy),SEM=6048e5,conSes=new Set(ses.map(s=>lunesDe(s.fecha)));
  let racha=0;for(let w=conSes.has(esta)?esta:lunesDe(esta-864e5);conSes.has(w);w=lunesDe(w-864e5))racha++;
  const semanas=[];for(let i=11;i>=0;i--){const w=lunesDe(esta-i*SEM+36e5);semanas.push({w,v:0,n:0})}
  ses.forEach(s=>{const o=semanas.find(x=>x.w===lunesDe(s.fecha));if(o){o.v+=s.volumen;o.n++}});
  const dias={};ses.forEach(s=>{const k=claveDia(s.fecha);dias[k]=(dias[k]||0)+1});
  /* músculos, últimos 30 días */
  const musc={};ses.filter(s=>s.fecha>hoy-30*864e5).forEach(s=>s.ejercicios.forEach(e=>{const c=CAT_NOMBRE[norm(e.nombre)];if(!c)return;const n=e.series.filter(x=>!x.cal).length;musc[c.m]=(musc[c.m]||0)+n}));
  const toneladas=ses.reduce((a,s)=>a+s.volumen,0)/1000,segundos=ses.reduce((a,s)=>a+s.duracion,0);
  return{sesiones:ses.slice().reverse(),resumen:{sesiones:ses.length,toneladas,horas:Math.round(segundos/3600),racha,estaSemana:ses.filter(s=>s.fecha>=esta).length,
    marcas,semanas,dias,musculos:Object.entries(musc).sort((a,b)=>b[1]-a[1]),ultima:ses[ses.length-1]||null,primera:ses[0]||null,series:ses.reduce((a,s)=>a+s.series,0)}};
}

/* ───── datos de ejemplo, para ver el panel sin cuenta (siempre rotulados como ejemplo) ───── */
function datosDemo(){
  const R=[['Torso · Fuerza',[['Press banca con barra',60,5],['Remo con barra',55,6],['Press militar con barra',35,6],['Dominadas',0,6]]],
           ['Pierna · Fuerza',[['Sentadilla con barra',80,5],['Peso muerto rumano',70,8],['Prensa de piernas',140,10]]],
           ['Torso · Volumen',[['Press inclinado con mancuernas',20,10],['Jalón al pecho',50,10],['Elevaciones laterales',8,14],['Curl de bíceps con barra',25,10]]],
           ['Pierna · Volumen',[['Peso muerto',90,5],['Zancadas con mancuernas',14,10],['Curl femoral tumbado',35,12]]]];
  const out=[],hoy=new Date();hoy.setHours(19,0,0,0);let sem=0;
  for(let d=83;d>=0;d--){const f=new Date(hoy.getTime()-d*864e5),dia=(f.getDay()+6)%7;if(dia===0)sem++;
    const i=[0,1,-1,2,3,-1,-1][dia];if(i<0)continue;if((d*7+dia*3)%11===0)continue;
    const [nombre,ejs]=R[i],k=1+sem*.022;
    out.push({sesionId:out.length+1,rutinaNombre:nombre,fecha:f.getTime(),duracionSegundos:3300+((d*37)%900),conGymbro:d%9===0,
      ejercicios:ejs.map(([n,p,r])=>({nombre:n,series:[{peso:p?Math.round(p*.6/2.5)*2.5:0,repeticiones:8,esCalentamiento:!!p},
        ...[0,1,2].map(j=>({peso:p?Math.round(p*k/2.5)*2.5:0,repeticiones:Math.max(3,r+((d+j)%3)-j),esCalentamiento:false}))]}))});
  }
  return out;
}

/* ───── barra: el botón de la cuenta ───── */
const nombreCuenta=()=>CUENTA.estado==='demo'?'Ejemplo':String((CUENTA.perfil&&CUENTA.perfil.nombre)||(CUENTA.usuario&&(CUENTA.usuario.displayName||(CUENTA.usuario.email||'').split('@')[0]))||'Mi cuenta');
const fotoCuenta=()=>{const f=(CUENTA.perfil&&CUENTA.perfil.fotoPerfilUrl)||(CUENTA.usuario&&CUENTA.usuario.photoURL)||'';return /^https:\/\//.test(f)?f:''};
function avatarHTML(){const f=fotoCuenta();return f?`<img src="${esc(f)}" alt="" referrerpolicy="no-referrer">`:esc((nombreCuenta().trim()[0]||'N').toUpperCase())}
function pintarBotonCuenta(){
  const b=$('#btnCuenta'),dentro=CUENTA.estado==='dentro'||CUENTA.estado==='cargando';
  b.classList.toggle('dentro',dentro);
  $('#ncAvatar').innerHTML=dentro?avatarHTML():'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5"/></svg>';
  $('#ncTxt').textContent=dentro?nombreCuenta().split(' ')[0]:'Entrar';
  b.setAttribute('aria-label',dentro?'Tu cuenta de Nefralis':'Entrar con tu cuenta de Nefralis');
  const ic=$('#introCuenta');if(ic)ic.textContent=dentro?'Ver mi cuenta':'Entrar con mi cuenta';
}

/* ───── acceso (v6.1) ───── */
const ERR_AUTH={'auth/invalid-credential':'El correo o la contraseña no coinciden.','auth/invalid-login-credentials':'El correo o la contraseña no coinciden.','auth/wrong-password':'El correo o la contraseña no coinciden.','auth/user-not-found':'El correo o la contraseña no coinciden.',
  'auth/invalid-email':'Ese correo no parece válido.','auth/missing-email':'Escribe tu correo.','auth/missing-password':'Escribe tu contraseña.',
  'auth/too-many-requests':'Demasiados intentos seguidos. Espera unos minutos o cambia la contraseña con «He olvidado mi contraseña».',
  'auth/network-request-failed':'No hay conexión con el servidor de cuentas. Comprueba tu red y vuelve a probar.','auth/user-disabled':'Esta cuenta está desactivada.',
  'auth/unauthorized-domain':'El acceso con Google aún no está activado en esta web. Entra con tu correo y tu contraseña.',
  'auth/popup-blocked':'El navegador ha bloqueado la ventana de Google. Permite las ventanas emergentes para esta página y vuelve a probar.','auth/operation-not-allowed':'Ese método de acceso no está activado.',
  'auth/operation-not-supported-in-this-environment':'Este navegador no deja abrir la ventana de Google. Abre la página en Chrome, Safari o Firefox.',
  'auth/web-storage-unsupported':'Tu navegador tiene bloqueado el almacenamiento de esta página. Actívalo para poder entrar.',
  'auth/internal-error':'El servidor de cuentas ha dado un error. Vuelve a intentarlo en un momento.','auth/timeout':'El servidor ha tardado demasiado. Vuelve a intentarlo.',
  'auth/account-exists-with-different-credential':'Ese correo ya tiene cuenta con otro método de acceso.'};
const textoError=e=>ERR_AUTH[e&&e.code]||'No se ha podido entrar. Vuelve a intentarlo.';
const SIN_SDK='No se ha podido cargar el acceso. Comprueba tu conexión; si usas un bloqueador de anuncios, prueba a desactivarlo en esta página.';
const G_LOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.400-4.700 3.400-8Z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200v2.800A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800l3.600-2.800Z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400Z"/></svg>';
const OJO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

/* modo del formulario: entrar · recuperar (he olvidado la contraseña) · crear (cuenta de Google que aún no tiene contraseña) */
const ACC={modo:'entrar',correo:'',esperaHasta:0,recordar:true};
/* ¿Deja Firebase entrar con Google desde esta dirección? Solo en los dominios autorizados del proyecto. Se pregunta
   al mismo servicio público que consulta el SDK antes de abrir la ventana, para no ofrecer un botón que va a fallar. */
const GOOGLE={ok:null,p:null};
function comprobarGoogle(){
  if(GOOGLE.p)return GOOGLE.p;
  GOOGLE.p=fetch('https://identitytoolkit.googleapis.com/v1/projects?key='+FB_CFG.apiKey).then(r=>r.ok?r.json():Promise.reject(new Error(r.status)))
    .then(j=>{const h=location.hostname.toLowerCase(),l=(j.authorizedDomains||[]).map(d=>String(d).toLowerCase());GOOGLE.ok=l.some(d=>h===d||h.endsWith('.'+d));return GOOGLE.ok})
    .catch(()=>{GOOGLE.p=null;return null});
  return GOOGLE.p;
}
/* navegadores metidos dentro de otra app: Google no deja iniciar sesión desde ahí */
const navegadorDeApp=()=>/(Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Snapchat|MicroMessenger|; wv\))/i.test(navigator.userAgent);
const correoValido=c=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c);

function pintarAcceso(raiz){
  const rec=ACC.modo!=='entrar',crear=ACC.modo==='crear';
  raiz.innerHTML=`<div class="acceso">
    <div class="acceso-arte"><img src="assets/video/presentacion.jpg" alt="">
      <h2>Tu progreso,<br><em>también aquí.</em></h2>
      <ul><li>Tus sesiones de la app, serie a serie.</li><li>Tus marcas, tu 1RM y el escalón de cada levantamiento.</li><li>Volumen por semana, constancia y músculos trabajados.</li><li>Tus amigos, el muro y, si eres entrenador, tus alumnos.</li></ul>
    </div>
    <form class="acceso-form" id="accForm" novalidate>
      <span class="sub">Mi cuenta</span>
      <h1>${crear?'Crea una contraseña para la web':rec?'Recupera tu contraseña':'Entra con tu cuenta de Nefralis'}</h1>
      <p class="tenue">${crear?'Escribe el correo de tu cuenta de Nefralis. Te enviamos un enlace para ponerle una contraseña y después entras aquí con ese correo. En la app puedes seguir entrando con Google.'
        :rec?'Escribe el correo de tu cuenta y te enviamos un enlace para cambiarla.':'La misma del móvil: tus sesiones, tus marcas y tus amigos.'}</p>
      <div id="accMsg" role="alert"></div>
      <div class="campo"><label for="accCorreo">Correo</label><input id="accCorreo" name="email" type="email" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" enterkeyhint="${rec?'send':'next'}" required placeholder="tu@correo.com" value="${esc(ACC.correo)}"></div>
      ${rec?'':`<div class="campo campo-clave"><label for="accClave">Contraseña</label><input id="accClave" name="password" type="password" autocomplete="current-password" enterkeyhint="go" required placeholder="Tu contraseña" aria-describedby="accMayus"><button type="button" id="accVer" aria-label="Mostrar la contraseña" aria-pressed="false">${OJO}</button></div>
      <p class="campo-pista" id="accMayus" hidden>Bloq Mayús está activado.</p>
      <label class="acc-recordar"><input type="checkbox" id="accRecordar"${ACC.recordar?' checked':''}><span>Mantener la sesión en este navegador</span></label>`}
      <button class="btn btn-pri" type="submit" id="accEntrar">${rec?'Enviarme el enlace':'Entrar'}</button>
      ${rec?`<div class="acceso-pie"><button class="link-btn" type="button" data-modo="entrar">Volver a entrar</button></div>`
        :`<div class="separa">o</div><div id="accGZona"><button class="btn btn-google" type="button" id="accGoogle">${G_LOGO}Continuar con Google</button></div>
      <div class="acceso-pie"><button class="link-btn" type="button" data-modo="recuperar">He olvidado mi contraseña</button><button class="link-btn" type="button" id="accDemo">Ver un ejemplo</button></div>`}
      <p class="nota">${rec?'Si no llega en unos minutos, mira en la carpeta de correo no deseado.':'¿Aún no tienes cuenta? Se crea en la app, en Social. <a href="#app">Ver la app</a>. Tu contraseña no pasa por esta web: el acceso lo gestiona Firebase, igual que en el móvil.'}</p>
    </form></div>`;
  const $r=s=>$(s,raiz),msg=$r('#accMsg'),iC=$r('#accCorreo'),iP=$r('#accClave'),bE=$r('#accEntrar');
  const pon=(t,ok)=>{msg.innerHTML=t?`<p class="${ok?'acceso-ok':'acceso-error'}">${esc(t)}</p>`:''};
  const marca=(i,mal)=>{if(!i)return;if(mal)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid')};
  if(CUENTA.error){pon(CUENTA.error);CUENTA.error=''}
  const ocupado=(si,b,txt)=>{$$('button.btn',raiz).forEach(x=>x.disabled=si);if(!b)return;
    if(si){b.dataset.t=b.innerHTML;b.innerHTML='<span class="giro"></span>'+(txt?`<span>${txt}</span>`:'')}else if(b.dataset.t!=null){b.innerHTML=b.dataset.t;delete b.dataset.t}};
  const cambia=m=>{ACC.modo=m;pintarAcceso(raiz);const i=$('#accCorreo',raiz);(i.value&&m!=='entrar'?$('#accEntrar',raiz):i).focus()};
  $$('[data-modo]',raiz).forEach(b=>b.onclick=()=>cambia(b.dataset.modo));
  iC.oninput=()=>{ACC.correo=iC.value.trim();marca(iC,false)};
  /* tras enviar el enlace: un minuto antes de poder pedir otro */
  let tic=0;
  const cuenta=()=>{if(!bE.isConnected||!rec){clearInterval(tic);return}const q=Math.ceil((ACC.esperaHasta-Date.now())/1000);
    if(q>0){bE.disabled=true;bE.textContent=`Enviar otro en ${q} s`}else{clearInterval(tic);bE.disabled=false;bE.textContent='Enviarme otro enlace'}};
  if(rec&&ACC.esperaHasta>Date.now()){cuenta();tic=setInterval(cuenta,1000)}

  $r('#accForm').onsubmit=async ev=>{ev.preventDefault();
    const correo=iC.value.trim();ACC.correo=correo;
    if(!correo){pon('Escribe tu correo.');marca(iC,true);iC.focus();return}
    if(!correoValido(correo)){pon('Ese correo no parece válido. Revisa que no le falte nada.');marca(iC,true);iC.focus();return}
    if(navigator.onLine===false){pon('Ahora mismo no tienes conexión a internet.');return}
    if(rec){pon('');ocupado(true,bE,'Enviando…');
      try{const f=await cargarFirebase();await f.au.sendPasswordResetEmail(f.auth,correo)}
      catch(e){const c=e&&e.code;if(!c||c==='auth/invalid-email'||c==='auth/network-request-failed'||c==='auth/too-many-requests'){ocupado(false,bE);pon(c?textoError(e):SIN_SDK);return}}
      ocupado(false,bE);ACC.esperaHasta=Date.now()+60000;
      pon('Si hay una cuenta con ese correo, en unos minutos te llegará un mensaje con el enlace. Cuando tengas la contraseña, vuelve aquí y entra con tu correo.',true);
      cuenta();tic=setInterval(cuenta,1000);return}
    const clave=iP.value;
    if(!clave){pon('Escribe tu contraseña.');marca(iP,true);iP.focus();return}
    pon('');ocupado(true,bE,'Entrando…');
    try{const f=await cargarFirebase();ACC.recordar=$r('#accRecordar').checked;
      await f.au.setPersistence(f.auth,ACC.recordar?f.au.browserLocalPersistence:f.au.browserSessionPersistence);
      CUENTA.recien=true;await f.au.signInWithEmailAndPassword(f.auth,correo,clave)}
    catch(e){CUENTA.recien=false;ocupado(false,bE);const c=(e&&e.code)||'',cred=/invalid-credential|invalid-login-credentials|wrong-password|user-not-found/.test(c);
      pon(c?textoError(e)+(cred&&GOOGLE.ok===false?' Si en la app entras con Google, tu cuenta todavía no tiene contraseña: créala con el botón de abajo.':''):SIN_SDK);
      if(cred){marca(iP,true);iP.focus();iP.select()}}};

  if(rec)return;
  const may=$r('#accMayus'),mira=e=>{if(e.getModifierState)may.hidden=!e.getModifierState('CapsLock')};
  iP.addEventListener('keydown',mira);iP.addEventListener('keyup',mira);iP.addEventListener('blur',()=>{may.hidden=true});iP.addEventListener('input',()=>marca(iP,false));
  iC.addEventListener('keydown',e=>{if(e.key==='Enter'&&!iP.value){e.preventDefault();iP.focus()}});
  $r('#accVer').onclick=e=>{const ver=iP.type==='password';iP.type=ver?'text':'password';e.currentTarget.setAttribute('aria-pressed',ver);e.currentTarget.setAttribute('aria-label',ver?'Ocultar la contraseña':'Mostrar la contraseña');iP.focus()};
  /* Google: botón, o aviso con salida si esta dirección aún no está autorizada */
  const zona=$r('#accGZona');
  const pintaG=()=>{
    if(!zona.isConnected)return;
    if(GOOGLE.ok===false){
      zona.innerHTML=`<div class="acc-aviso"><b>${G_LOGO}Con Google, todavía no desde esta web</b><p>¿En la app entras con Google? Ponle una contraseña a tu cuenta y entra aquí con tu correo. En la app nada cambia.</p><button class="btn btn-sec btn-peq" type="button" id="accCrear">Crear mi contraseña</button></div>`;
      $('#accCrear',zona).onclick=()=>cambia('crear');return}
    const bG=$('#accGoogle',zona);
    if(navegadorDeApp()&&!$('.acc-pista',zona)){
      zona.insertAdjacentHTML('beforeend','<p class="acc-pista">Estás en el navegador de otra app (Instagram, TikTok…) y Google no deja entrar desde ahí. Abre esta página en Chrome o Safari. <button class="link-btn" type="button" id="accCopiaUrl">Copiar el enlace</button></p>');
      $('#accCopiaUrl',zona).onclick=()=>copiarTexto(location.href,'Enlace copiado')}
    bG.onclick=async()=>{pon('');ocupado(true,bG);
      try{const f=await cargarFirebase();const p=new f.au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});CUENTA.recien=true;await f.au.signInWithPopup(f.auth,p)}
      catch(e){CUENTA.recien=false;ocupado(false,bG);const c=(e&&e.code)||'';if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request'||c==='auth/user-cancelled')return;
        if(c==='auth/unauthorized-domain'){GOOGLE.ok=false;pintaG()}
        pon(c?textoError(e):SIN_SDK)}};
  };
  pintaG();comprobarGoogle().then(()=>pintaG());
  $r('#accDemo').onclick=()=>{CUENTA.estado='demo';CUENTA.perfil={nombre:'Cuenta de ejemplo',gimnasio:'',friendCode:''};CUENTA.datos=prepararDatos(datosDemo());pintarCuenta();scrollTo({top:0,behavior:'auto'})};
}
/* mientras Firebase comprueba si ya había sesión en este navegador */
function pintarEsperaSesion(raiz){raiz.innerHTML='<div class="acceso-espera" role="status"><span class="giro"></span><h2>Recuperando tu sesión</h2><p class="tenue">Un momento: comprobamos tu cuenta.</p></div>'}

/* ───── v6.1 · escalones: en qué peldaño de los 12 está cada marca. Mismo baremo y misma fórmula que la app
   (Epley sobre la mejor serie, umbrales en veces el peso corporal). El peso y el sexo salen de lo que ya
   has escrito en la web (perfil o calculadora de fuerza) y no se envían a ningún sitio. ───── */
const ESCAL={d:null,p:null,editar:false,c:null,demo:null};
function cargarEscalones(){
  if(ESCAL.d||ESCAL.p||!window.NefralisSitio)return;
  ESCAL.p=NefralisSitio.datos().then(D=>{ESCAL.d={esc:D.esc,top:D.top,por:Object.fromEntries(D.ej.filter(e=>e.t===0).map(e=>[norm(e.n),e]))};
    if(vistaActual==='cuenta'&&CUENTA.estado!=='fuera')pintarCuenta()}).catch(()=>{ESCAL.p=null});
}
/* sexo: 'h' hombre · 'm' mujer (el perfil de la web guarda 'm' masculino · 'f' femenino) */
function cuerpoMio(){
  const f=leerLS('fuerza',{}),p=(typeof E!=='undefined'&&E.flags&&E.flags.perfil&&E.perfil)||null;
  let pc=Number(f.pc)||0,sexo=f.sexo==='h'||f.sexo==='m'?f.sexo:'';
  if(!f.mio&&p){pc=Number(p.peso)||pc;sexo=p.sexo==='f'?'m':p.sexo==='m'?'h':sexo}
  return{pc:pc>=30&&pc<=250?pc:0,sexo};
}
function escalonDe(m,c){
  const D=ESCAL.d;if(!D||!c||!c.pc||!c.sexo||!window.NefralisSitio)return null;const e=D.por[norm(m.nombre)];if(!e)return null;
  const um=(c.sexo==='h'?e.h:e.f).map(x=>Math.round(x*c.pc*2)/2),rm=m.reps<=1?m.peso:m.peso*(1+m.reps/30),r=NefralisSitio.nivelDe(rm,um,D.top);
  return{i:r.i,nombre:D.esc[r.i],sigNombre:D.esc[r.i+1]||'',falta:r.sig!=null?Math.max(0,r.sig-rm):0,frac:r.frac,supera:100-r.top,rm,slug:e.s,img:'assets/escalones/'+norm(D.esc[r.i])+'.webp'};
}
const fmtSup=s=>s>=99?(Math.floor(s*100)/100).toLocaleString('es-ES'):s>=90?(Math.round(s*10)/10).toLocaleString('es-ES'):Math.round(s).toLocaleString('es-ES');
const escFila=(m,e)=>`<a class="esc-f" href="ejercicios/${e.slug}/" title="Técnica y tabla completa de ${esc(m.nombre)}"><img src="${e.img}" alt="" width="42" height="42" loading="lazy"><span class="esc-n"><b>${esc(m.nombre)}</b><small>${esc(e.nombre)} · escalón ${e.i+1} de 12</small></span><span class="esc-b" aria-hidden="true"><i style="width:${Math.round(e.frac*100)}%"></i></span><span class="esc-s">${e.sigNombre?`${fmtKg(Math.max(.5,Math.ceil(e.falta*2)/2))} kg para ${esc(e.sigNombre)}`:'Último escalón'}</span></a>`;
function escalonesHTML(r,demo){
  if(!r.marcas.length)return '';
  const cab='<span class="sub">Tus escalones</span>';
  if(!ESCAL.d)return window.NefralisSitio?`<div class="cta-caja">${cab}<div class="esqueleto" style="height:170px;margin-top:12px"></div></div>`:'';
  const c=ESCAL.c;
  if(!c.pc||!c.sexo||ESCAL.editar)return `<div class="cta-caja">${cab}<p class="tenue" style="margin:10px 0 14px">El baremo va en veces tu peso corporal, así que hacen falta tu peso y tu sexo para situar ${demo?'las marcas del ejemplo':'tus marcas'}.${demo?'':' Se guardan solo en este navegador.'}</p>
    <form class="esc-datos" id="escDatos"><div class="cta-periodo" role="group" aria-label="Sexo"><button type="button" data-sx="h" aria-pressed="${c.sexo!=='m'}">Hombre</button><button type="button" data-sx="m" aria-pressed="${c.sexo==='m'}">Mujer</button></div>
      <label class="campo"><span class="sr">Tu peso en kilos</span><input id="escPeso" type="number" inputmode="decimal" min="30" max="250" step="0.5" placeholder="Tu peso · kg" value="${c.pc||''}"></label><button class="btn btn-pri btn-peq" type="submit">Ver mis escalones</button></form></div>`;
  const l=r.marcas.map(m=>({m,e:escalonDe(m,c)})).filter(x=>x.e).sort((a,b)=>b.e.i-a.e.i||b.e.frac-a.e.frac);
  if(!l.length)return '';
  const t=l[0];
  return `<div class="cta-caja esc-caja"><div class="cta-barra" style="justify-content:space-between;align-items:center">${cab}<button class="link-btn" type="button" id="escCambiar">${c.sexo==='h'?'Hombre':'Mujer'} · ${fmtKg(c.pc)} kg · cambiar</button></div>
    <div class="esc-top"><img src="${t.e.img}" alt="" width="104" height="104"><div><small>Tu mejor escalón</small><b>${esc(t.e.nombre)}</b><span>${esc(t.m.nombre)}: superas al ${fmtSup(t.e.supera)} % de quienes entrenan</span></div></div>
    <div class="esc-lista">${l.slice(0,5).map(x=>escFila(x.m,x.e)).join('')}</div>
    <p class="nota" style="margin-top:12px">Los 12 escalones de la app, de Iniciado a Titán, calculados con tu mejor serie de cada ejercicio y tu peso corporal. Toca uno para ver su tabla completa.${l.length>5?` Tienes ${l.length} ejercicios con escalón: están todos en Marcas.`:''}</p></div>`;
}

/* ───── panel (v5.1): cabecera de atleta + pestañas ───── */
const fechaCorta=ms=>new Date(ms).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const fechaLarga=ms=>new Date(ms).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
function chispa(hist,w=92,h=30){if(hist.length<2)return '';const xs=hist.map(p=>p[0]),ys=hist.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const pts=hist.map(([x,y])=>`${((x-x0)/((x1-x0)||1)*w).toFixed(1)},${(h-3-(y-y0)/((y1-y0)||1)*(h-6)).toFixed(1)}`);const u=pts[pts.length-1].split(',');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${u[0]}" cy="${u[1]}" r="3" fill="var(--oro)"/></svg>`}
const PEST=[['resumen','Resumen'],['sesiones','Sesiones'],['marcas','Marcas'],['musculos','Músculos'],['amigos','Amigos'],['muro','Muro'],['entrenador','Entrenador'],['perfil','Perfil']];
let pestPintada='',pestUlt=null;
function indPest(raiz){const c=$('.cta-pest',raiz);if(!c)return;const a=$('[aria-selected="true"]',c);if(!a)return;const i=document.createElement('i');i.className='pest-ind';i.setAttribute('aria-hidden','true');c.prepend(i);c.classList.add('con-ind');
  const pon=(x,w)=>{i.style.width=w+'px';i.style.transform='translateX('+x+'px)'},x=a.offsetLeft,w=a.offsetWidth;
  if(pestUlt&&pestUlt.x!==x&&!sinMovimiento()){i.style.transition='none';pon(pestUlt.x,pestUlt.w);void i.offsetWidth;i.style.transition='';pon(x,w)}else pon(x,w);pestUlt={x,w}}
let pestCta=leerLS('pestCta','resumen'),ctaVer=12,ctaBusca='',ctaDias=30,ctaRank='';
const SOCIAL_VACIO=()=>({amigos:null,alumnos:null,mentores:null,planes:null,solicitudes:null,recibidas:null,eventos:null,muro:null,ranking:null});
const SOCIAL=SOCIAL_VACIO();

function sesionHTML(s,abierta){const f=new Date(s.fecha);return `<details class="ses" data-fecha="${s.fecha}"${abierta?' open':''}><summary><span class="dia"><b>${f.getDate()}</b><small>${f.toLocaleDateString('es-ES',{month:'short'}).replace('.','')}</small></span>
    <span><h4>${esc(s.rutinaNombre)}</h4><small>${f.toLocaleDateString('es-ES',{weekday:'long'})} · ${s.ejercicios.length} ejercicios · ${s.series} series${s.duracion?` · ${Math.round(s.duracion/60)} min`:''}${s.conGymbro?' · con gymbro':''}</small></span><span class="ton">${fmt(s.volumen/1000)} t</span></summary>
    <div class="ses-cuerpo">${s.ejercicios.map(e=>`<div class="ses-ej"><b>${esc(e.nombre)}</b><div>${e.series.map(x=>`<span class="${x.cal?'cal':x.pr?'pr':''}"${x.pr?' title="Récord ese día"':x.cal?' title="Calentamiento"':''}>${x.peso?fmtKg(x.peso)+' kg × ':''}${x.reps}${x.pr?' ★':''}</span>`).join('')}</div></div>`).join('')}
      ${s.comentario?`<p class="ses-nota"><b>Tu entrenador:</b> ${esc(s.comentario)}</p>`:''}${s.respuesta?`<p class="ses-nota"><b>Respuesta:</b> ${esc(s.respuesta)}</p>`:''}
      <div class="ses-acc"><button class="link-btn" type="button" data-copiar-ses="${s.fecha}">Copiar como rutina</button></div></div></details>`}
function sesionATexto(s){return s.rutinaNombre+'\n'+s.ejercicios.map(e=>{const t=e.series.filter(x=>!x.cal);const reps=t.length?Math.round(t.reduce((a,x)=>a+x.reps,0)/t.length):8;return `${e.nombre} ${t.length||e.series.length}x${reps}`}).join('\n')}
function sesionesCSV(l){const q=v=>'"'+String(v).replace(/"/g,'""')+'"';return 'fecha;rutina;ejercicio;serie;peso_kg;repeticiones;calentamiento\n'+l.slice().reverse().flatMap(s=>s.ejercicios.flatMap(e=>e.series.map((x,i)=>[new Date(s.fecha).toISOString().slice(0,10),q(s.rutinaNombre),q(e.nombre),i+1,String(x.peso).replace('.',','),x.reps,x.cal?'si':'no'].join(';')))).join('\n')}
function barrasSemana(r){const vmax=Math.max(...r.semanas.map(s=>s.v),1);return r.semanas.map((s,i)=>`<div title="Semana del ${fechaCorta(s.w)}: ${fmt(s.v/1000)} t en ${s.n} ${s.n===1?'sesión':'sesiones'}"><i style="height:${Math.max(2,s.v/vmax*100)}%;--k:${i}"></i><small>${i%2||i===11?fechaCorta(s.w):''}</small></div>`).join('')}
function calorHTML(r){const hoy=new Date();hoy.setHours(0,0,0,0);const l0=new Date(lunesDe(hoy.getTime()));let cal='';
  for(let i=-25*7;i<7;i++){const f=new Date(l0.getFullYear(),l0.getMonth(),l0.getDate()+i);if(f>hoy){cal+='<i style="visibility:hidden"></i>';continue}
    const n=r.dias[claveDia(f.getTime())]||0;cal+=`<i data-n="${Math.min(n,2)}"${f.getTime()===hoy.getTime()?' class="hoy"':''} title="${f.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}${n?' · '+n+(n===1?' sesión':' sesiones'):''}"></i>`}
  return `<div class="calor">${cal}</div><div class="calor-pie"><span>Hace 6 meses</span><span>Hoy</span></div>`}
function marcaHTML(m,i){const c=CAT_NOMBRE[norm(m.nombre)],e=ESCAL.editar?null:escalonDe(m,ESCAL.c);return `<button class="marca-f" type="button" data-m="${i}"><img src="${icono(c?c.m:'Pecho')}" alt=""><span><b>${esc(m.nombre)}</b><small>${fmtKg(m.peso)} kg × ${m.reps} · ${fechaCorta(m.fecha)}${e?` · <em class="esc-chip"><img src="${e.img}" alt="" width="18" height="18">${esc(e.nombre)}</em>`:''}</small></span>${chispa(m.hist)}<span class="rm">${fmt(m.rm)}<i>kg 1RM</i></span></button>`}
function musculosDe(d,dias){const hoy=Date.now(),musc={};d.sesiones.filter(s=>s.fecha>hoy-dias*864e5).forEach(s=>s.ejercicios.forEach(e=>{const c=CAT_NOMBRE[norm(e.nombre)];if(!c)return;const n=e.series.filter(x=>!x.cal).length;musc[c.m]=(musc[c.m]||0)+n}));return Object.entries(musc).sort((a,b)=>b[1]-a[1])}
function podio(marcas){const o=[marcas[1],marcas[0],marcas[2]],cl=['plata','oro','bronce'],n=['II','I','III'];
  return `<div class="podio">${o.map((m,i)=>m?`<button type="button" class="podio-p ${cl[i]}" data-m="${marcas.indexOf(m)}"><span class="pm-rm">${fmt(m.rm)}<i>kg</i></span><b>${esc(m.nombre)}</b><small>${fmtKg(m.peso)} kg × ${m.reps}</small><span class="peana-p">${n[i]}</span></button>`:'<span></span>').join('')}</div>`}
const persona=(p,extra='')=>{const f=/^https:\/\//.test(p.fotoPerfilUrl||'')?`<img src="${esc(p.fotoPerfilUrl)}" alt="" referrerpolicy="no-referrer">`:esc((String(p.nombre||'?').trim()[0]||'?').toUpperCase());
  return `<button type="button" class="persona${p.vivo?' vivo-p':''}${p.gymbro?' gymbro':''}" data-persona="${esc(p.uid)}" data-rol="${extra}"><span class="pf">${f}</span><span><b>${esc(p.nombre||'Sin nombre')}</b><small>${p.vivo?'<em class="en-vivo">Entrenando ahora</em>':p.gymbro?'Tu gymbro':p.friendCode?'Código '+esc(p.friendCode):''}${p.demo?(p.vivo||p.gymbro||p.friendCode?' · ejemplo':'Ejemplo'):''}</small></span><span class="ir">Ver ›</span></button>`};

function vistaPest(d,r,demo){
  const p=CUENTA.perfil||{};ESCAL.c=demo?(ESCAL.demo||{pc:80,sexo:'h'}):cuerpoMio();
  if(pestCta==='sesiones'){const q=norm(ctaBusca),l=d.sesiones.filter(s=>!q||norm(s.rutinaNombre).includes(q)||s.ejercicios.some(e=>norm(e.nombre).includes(q)));
    return `<div class="cta-barra"><div class="campo"><label for="ctaQ">Buscar</label><input id="ctaQ" type="search" placeholder="Rutina o ejercicio…" value="${esc(ctaBusca)}"></div><button class="btn btn-sec btn-peq" type="button" id="ctaCSV">Descargar CSV</button></div>
      <div class="cta-caja"><div class="sesiones-l">${l.slice(0,ctaVer).map((s,i)=>sesionHTML(s,i===0&&!q)).join('')||'<p class="tenue">Ninguna sesión coincide.</p>'}</div>
      ${l.length>ctaVer?`<div class="fila-btns" style="justify-content:center;margin-top:14px"><button class="btn btn-sec btn-peq" type="button" id="ctaMas">Ver ${Math.min(20,l.length-ctaVer)} más · ${l.length} en total</button></div>`:''}</div>`}
  if(pestCta==='marcas'){const q=norm(ctaBusca),l=r.marcas.filter(m=>!q||norm(m.nombre).includes(q));
    return `${r.marcas.length>=3?podio(r.marcas):''}<div class="cta-barra"><div class="campo"><label for="ctaQ">Buscar ejercicio</label><input id="ctaQ" type="search" placeholder="Press, sentadilla…" value="${esc(ctaBusca)}"></div></div>
      <div class="cta-caja"><div class="marcas">${l.map(m=>marcaHTML(m,r.marcas.indexOf(m))).join('')||'<p class="tenue">Aún no hay series con peso entre 1 y 12 repeticiones.</p>'}</div><p class="nota" style="margin-top:12px">1RM estimado con la media de Epley y Brzycki, como en la app. Toca una marca para ver su progresión.</p></div>`}
  if(pestCta==='musculos'){const ms=musculosDe(d,ctaDias),mmax=Math.max(...ms.map(x=>x[1]),1),vals={};ms.forEach(([m,n])=>vals[m]=n/mmax);
    return `<div class="cta-rejilla mus"><div class="cta-caja"><div class="cta-periodo" role="group" aria-label="Periodo">${[7,30,90].map(n=>`<button type="button" data-dias="${n}" aria-pressed="${ctaDias===n}">${n} días</button>`).join('')}</div>${mapaSVG({valores:vals,titulo:'Tus músculos trabajados'})}</div>
      <div class="cta-caja"><span class="sub">Series por músculo</span><div class="musc-barras">${ms.map(([m,n])=>`<div class="musc-b"><img src="${icono(m)}" alt=""><span>${esc(m)}</span><span class="pista"><i style="width:${n/mmax*100}%"></i></span><span>${n} series</span></div>`).join('')||'<p class="tenue">Sin series en este periodo.</p>'}</div><p class="nota" style="margin-top:12px">Series de trabajo de los ejercicios que están en el catálogo, por su músculo principal.</p></div></div>`}
  if(pestCta==='amigos')return vistaSocial(p);
  if(pestCta==='muro')return vistaMuro();
  if(pestCta==='perfil')return vistaPerfil(p,demo);
  if(pestCta==='entrenador'){
    if(SOCIAL.alumnos===null)return `<div class="cta-caja"><div class="esqueleto" style="height:150px"></div></div>`;
    let h='';
    if(p.modoEntrenador||CUENTA.estado==='demo')h+=(SOCIAL.alumnos.length?htmlRevision()+htmlRespuestas()+htmlPatrones():'')+`<div class="cta-caja"><span class="sub">Tus alumnos · ${SOCIAL.alumnos.length}</span>${SOCIAL.alumnos.length?`<div class="personas">${SOCIAL.alumnos.map(a=>persona(a,'alumno')).join('')}</div><p class="nota" style="margin-top:12px">Toca a un alumno para revisar sus sesiones y sus marcas, comentarle un entreno o proponerle un plan de nutrición.</p>`:'<p class="tenue" style="margin-top:10px">Todavía no tienes alumnos. Pásales tu código de abajo o que te lo pidan desde tu perfil en la app.</p>'}</div>`+htmlInvitar();
    h+=`<div class="cta-caja"><span class="sub">Tu entrenador</span>${SOCIAL.mentores.length?`<div class="personas">${SOCIAL.mentores.map(a=>`<div class="persona fija"><span class="pf">${esc((String(a.nombre||'?')[0]||'?').toUpperCase())}</span><span><b>${esc(a.nombre||'Entrenador')}</b><small>Ve tus sesiones y te deja comentarios</small></span></div>`).join('')}</div>`:'<p class="tenue" style="margin-top:10px">No tienes entrenador vinculado. Si el tuyo usa Nefralis, pídele su código y escríbelo en la app, en Social → «¿Tienes entrenador?».</p>'}
      ${p.planEntrenador?`<div class="plan-ent"><span class="etq">Plan y objetivos</span><p>${esc(p.planEntrenador).replace(/\n/g,'<br>')}</p></div>`:''}
      ${(SOCIAL.planes||[]).map(n=>`<div class="plan-ent"><span class="etq">Plan de nutrición · ${esc(n.entrenadorNombre||'')} · ${n.estado==='pendiente'?'pendiente de aceptar en la app':esc(n.estado||'')}</span><div class="cifras mini"><div class="cifra"><small>Calorías</small><b>${n.kcalMin}–${n.kcalMax}</b></div><div class="cifra"><small>Proteína</small><b>${n.proteina}<i>g</i></b></div><div class="cifra"><small>Hidratos</small><b>${n.carbohidratos}<i>g</i></b></div><div class="cifra"><small>Grasas</small><b>${n.grasas}<i>g</i></b></div></div>${n.nota?`<p>${esc(n.nota)}</p>`:''}</div>`).join('')}</div>
      <div class="cta-caja cta-enlace"><div><span class="sub">¿Eres entrenador personal?</span><p class="tenue" style="margin-top:8px">Mira cómo llevar a tus alumnos con Nefralis: sesiones, comentarios, rutinas y plan de nutrición.</p></div><a class="btn btn-pri btn-peq" href="#entrenadores">Nefralis para entrenadores</a></div>`;
    return h}
  /* resumen */
  const u=r.ultima;
  return `<div class="cta-rejilla"><div class="cta-col">
      ${escalonesHTML(r,demo)}
      <div class="cta-caja"><span class="sub">Volumen por semana</span><div class="barras">${barrasSemana(r)}</div><p class="nota" style="margin-top:12px">Kilos × repeticiones de las series de trabajo, últimas doce semanas.</p></div>
      ${r.marcas.length>=3?`<div class="cta-caja"><span class="sub">Tu podio</span>${podio(r.marcas)}<div class="fila-btns" style="justify-content:center"><button class="link-btn" type="button" data-pest="marcas">Ver las ${r.marcas.length} marcas</button></div></div>`:''}
    </div><div class="cta-col">
      <div class="cta-caja"><span class="sub">Constancia</span>${calorHTML(r)}</div>
      ${u?`<div class="cta-caja"><span class="sub">Última sesión</span><div class="sesiones-l" style="margin-top:12px">${sesionHTML(d.sesiones[0],false)}</div><div class="fila-btns" style="justify-content:center;margin-top:10px"><button class="link-btn" type="button" data-pest="sesiones">Ver todas las sesiones</button></div></div>`:''}
      <div class="cta-caja"><span class="sub">Sigue desde aquí</span><div class="fila-btns"><a class="btn btn-pri btn-peq" href="#rutinas">Crear rutina</a><button class="btn btn-sec btn-peq" type="button" id="ctaPreguntar">Preguntar por mis datos</button><a class="btn btn-sec btn-peq" href="#taller">Taller</a></div></div>
    </div></div>`;
}
function pintarPanel(raiz){
  const demo=CUENTA.estado==='demo',p=CUENTA.perfil||{},d=CUENTA.datos,r=d?d.resumen:null,nombre=nombreCuenta();
  const pastillas=[p.modoEntrenador&&'<span class="pill oro">Entrenador personal</span>',p.gimnasio&&`<span class="pill">${esc(p.gimnasio)}</span>`,p.friendCode&&`<button class="pill" type="button" id="ctaCodigo" title="Copiar tu código de amigo">Código ${esc(p.friendCode)}</button>`,
    typeof p.xp==='number'&&`<span class="pill acc">${Math.round(p.xp).toLocaleString('es-ES')} XP</span>`,
    p.createdAt>0&&`<span class="pill">Desde ${new Date(p.createdAt).toLocaleDateString('es-ES',{month:'long',year:'numeric'})}</span>`].filter(Boolean).join('');
  let h=demo?`<div class="cta-demo"><span><b>Datos de ejemplo.</b> Así se ve el panel; ninguna cifra es de una persona real.</span><button class="btn btn-pri btn-peq" type="button" id="ctaSalirDemo">Entrar con mi cuenta</button></div>`:'';
  h+=`<header class="atleta"><div class="atleta-fondo" aria-hidden="true"></div>
    <div class="atleta-id"><div class="cta-foto">${demo?'N':avatarHTML()}</div>
      <div><span class="atleta-ante">Mi cuenta</span><h1>${esc(nombre)}</h1><div class="datos">${pastillas}</div></div>
      <div class="acc">${demo?'':`<button class="btn btn-sec btn-peq" type="button" id="ctaRecargar">Actualizar</button><button class="btn btn-sec btn-peq" type="button" id="ctaSalir">Cerrar sesión</button>`}</div></div>
    ${r&&r.sesiones?`<dl class="atleta-cifras">
      <div><dt>Sesiones</dt><dd class="cuenta-n" data-n="${r.sesiones}">${r.sesiones}</dd><small>${r.estaSemana} esta semana</small></div>
      <div><dt>Peso movido</dt><dd>${fmt(r.toneladas)}<i>t</i></dd><small>${r.series.toLocaleString('es-ES')} series</small></div>
      <div><dt>Racha</dt><dd>${r.racha}<i>${r.racha===1?'sem':'sem'}</i></dd><small>seguidas entrenando</small></div>
      <div><dt>Tiempo</dt><dd>${r.horas}<i>h</i></dd><small>bajo la barra</small></div>
      <div><dt>Marcas</dt><dd>${r.marcas.length}</dd><small>ejercicios con récord</small></div></dl>`:''}</header>`;
  if(CUENTA.estado==='cargando'||!d){
    h+=CUENTA.error?`<div class="cta-caja" style="margin-top:14px"><p class="acceso-error">${esc(CUENTA.error)}</p></div>`
      :`<div class="cta-rejilla"><div class="esqueleto" style="height:320px"></div><div class="esqueleto" style="height:320px"></div></div>`;
    raiz.innerHTML=h;enlazarPanel(raiz);return}
  const sinSes=!r.sesiones;
  h+=`<div class="cta-pest" role="tablist" aria-label="Tu cuenta">${PEST.map(([id,n])=>`<button type="button" role="tab" data-pest="${id}" aria-selected="${pestCta===id}">${n}</button>`).join('')}</div><div class="cta-vista${pestCta!==pestPintada?' entra':''}" id="ctaVista">`;pestPintada=pestCta;
  if(sinSes&&!['amigos','entrenador','muro','perfil'].includes(pestCta))h+=`<div class="cta-caja"><div class="cta-vacio"><img src="assets/ilustraciones/calendario.webp" alt=""><h3>Todavía no hay sesiones en tu cuenta</h3><p>Cuando termines un entreno en la app con la sesión iniciada, aparecerá aquí.</p><div class="fila-btns" style="justify-content:center;margin-top:16px"><a class="btn btn-pri btn-peq" href="#rutinas">Crear una rutina</a></div></div></div>`;
  else h+=vistaPest(d,r,demo);
  h+='</div>';
  raiz.innerHTML=h;enlazarPanel(raiz);
  if(['amigos','entrenador','muro'].includes(pestCta)&&SOCIAL.amigos===null)cargarSocial();
  cargarEscalones();
  if(!sinMovimiento()&&!pintarPanel.contado){pintarPanel.contado=true;$$('.cuenta-n',raiz).forEach(el=>{const n=+el.dataset.n,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
}
/* ───── v5.2 · lo social de la cuenta: amigos en directo, muro, ranking, rutinas recibidas, eventos y perfil ───── */
const hace=ms=>{const d=(Date.now()-ms)/1000;if(d<90)return 'ahora';if(d<3600)return 'hace '+Math.round(d/60)+' min';if(d<86400)return 'hace '+Math.round(d/3600)+' h';if(d<86400*7)return 'hace '+Math.round(d/86400)+' d';return fechaCorta(ms)};
const inicial=n=>esc((String(n||'?').trim()[0]||'?').toUpperCase());
const fotoDe=(url,n)=>/^https:\/\//.test(url||'')?`<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" loading="lazy">`:inicial(n);
const fotoB64=b=>{b=String(b||'');if(!b||b.length>900000||!/^[A-Za-z0-9+/=\s]+$/.test(b))return '';return `<img class="post-foto" src="data:image/jpeg;base64,${b.replace(/\s+/g,'')}" alt="Foto de la publicación" loading="lazy">`};
function postHTML(p){
  let extra='';const N=v=>Number(v)||0;   /* v8.4: las cifras de otra persona, siempre como número (nunca HTML) */
  const ss=p.serieSuelta,se=p.sesion,rm_=p.resumenMensual,en=p.encuesta;
  if(ss&&ss.ejercicioNombre)extra+=`<div class="post-serie"><span>${esc(ss.ejercicioNombre)}</span><b>${N(ss.peso)?fmtKg(N(ss.peso))+' kg × ':''}${N(ss.repeticiones)}</b>${ss.rutinaNombre?`<small>${esc(ss.rutinaNombre)}</small>`:''}</div>`;
  if(se&&Array.isArray(se.ejercicios)&&se.ejercicios.length)extra+=`<details class="post-ses"><summary><b>${esc(se.rutinaNombre||'Sesión')}</b><small>${se.ejercicios.length} ejercicios · ${se.ejercicios.reduce((a,e)=>a+((e.series||[]).length),0)} series</small></summary><div class="ses-cuerpo">${se.ejercicios.map(e=>`<div class="ses-ej"><b>${esc(e.nombre||'')}</b><div>${(e.series||[]).map(x=>`<span>${N(x.peso)?fmtKg(N(x.peso))+' kg × ':''}${N(x.repeticiones)}</span>`).join('')}</div></div>`).join('')}</div></details>`;
  if(rm_&&rm_.nombreMes)extra+=`<div class="post-mes"><span class="etq">Resumen de ${esc(rm_.nombreMes)} ${N(rm_.anio)||''}</span><div class="cifras mini"><div class="cifra acc"><small>Sesiones</small><b>${N(rm_.sesiones)}</b></div><div class="cifra"><small>Días</small><b>${N(rm_.diasEntrenados)}</b></div><div class="cifra"><small>Racha</small><b>${N(rm_.rachaMaxima)}</b></div><div class="cifra oro"><small>Volumen</small><b>${fmt(N(rm_.volumenKg)/1000)}<i>t</i></b></div></div>${rm_.mejorEjercicio?`<p class="nota">Mejor marca: ${esc(rm_.mejorEjercicio)} · ${fmtKg(N(rm_.mejorPeso))} kg × ${N(rm_.mejorReps)}</p>`:''}</div>`;
  if(typeof p.pesoKg==='number'&&p.pesoKg>0)extra+=`<div class="post-serie"><span>Peso corporal</span><b>${fmtKg(p.pesoKg)} kg</b></div>`;
  if(en&&en.pregunta){const vot=(en.opciones||[]).map((_,i)=>Object.values(en.votos||{}).filter(v=>Array.isArray(v)&&v.includes(i)).length),tot=Math.max(1,vot.reduce((a,b)=>a+b,0));
    extra+=`<div class="post-enc"><b>${esc(en.pregunta)}</b>${(en.opciones||[]).map((o,i)=>`<div class="enc-o"><i style="width:${vot[i]/tot*100}%"></i><span>${esc(o)}</span><em>${vot[i]}</em></div>`).join('')}</div>`}
  return `<article class="post${p.mio?' mio':''}"><header><span class="pf">${fotoDe(p.autorFotoUrl,p.autorNombre)}</span><div><b>${esc(p.autorNombre||'Sin nombre')}${p.mio?' <i>tú</i>':''}</b><small>${hace(Number(p.timestamp)||0)}</small></div></header>${p.texto?`<p>${esc(p.texto).replace(/\n/g,'<br>')}</p>`:''}${fotoB64(p.fotoBase64)}${extra}</article>`;
}
function vistaSocial(p){
  if(SOCIAL.amigos===null)return `<div class="cta-caja"><div class="esqueleto" style="height:180px"></div></div>`;
  const am=SOCIAL.amigos,vivos=am.filter(a=>a.vivo),sol=SOCIAL.solicitudes||[],rec=SOCIAL.recibidas||[],ev=(SOCIAL.eventos||[]).filter(e=>Number(e.fechaInicio)>Date.now()-864e5).sort((a,b)=>a.fechaInicio-b.fechaInicio);
  let h='';
  if(sol.length)h+=`<div class="cta-aviso"><b>${sol.length} ${sol.length===1?'solicitud de amistad pendiente':'solicitudes de amistad pendientes'}</b><span>${sol.map(s=>esc(s.nombre||'Alguien')).join(', ')}. Acéptalas o recházalas en la app, en Social.</span></div>`;
  if(vivos.length)h+=`<div class="cta-caja vivo-caja"><span class="sub">Entrenando ahora</span><div class="vivos">${vivos.map(a=>`<button type="button" class="ahora" data-persona="${esc(a.uid)}" data-rol="amigo"><span class="vf">${fotoDe(a.fotoPerfilUrl,a.nombre)}<i></i></span><span><b>${esc(a.nombre)}</b><small>${esc(a.vivo.rutinaNombre||'Sesión')} · ${hace(Number(a.vivo.iniciadaEn)||Date.now()).replace('hace ','desde hace ')}</small></span></button>`).join('')}</div></div>`;
  h+=`<div class="cta-caja"><span class="sub">Tus amigos · ${am.length}</span>${am.length?`<div class="personas">${am.map(a=>persona(a,'amigo')).join('')}</div><p class="nota" style="margin-top:12px">Toca a un amigo para ver sus últimas sesiones y comparar vuestras marcas. Solo ves lo que comparte contigo en la app.</p>`
    :`<div class="cta-vacio"><img src="assets/ilustraciones/escudo.webp" alt=""><h3>Aún no tienes amigos añadidos</h3><p>Añádelos en la app, en Social, con su código de amigo${p.friendCode?` (el tuyo es <b>${esc(p.friendCode)}</b>)`:''}.</p></div>`}</div>`;
  /* ranking */
  const tabla=SOCIAL.ranking;
  if(am.length){
    if(!tabla)h+=`<div class="cta-caja"><span class="sub">Ranking entre amigos</span><div class="esqueleto" style="height:120px;margin-top:12px"></div></div>`;
    else{const ejs=Object.keys(tabla).filter(k=>tabla[k].length>1).sort((a,b)=>tabla[b].length-tabla[a].length||a.localeCompare(b,'es'));
      if(!ejs.includes(ctaRank))ctaRank=ejs[0]||'';
      const fila=(tabla[ctaRank]||[]).slice().sort((a,b)=>b.pesoKg-a.pesoKg||b.reps-a.reps);
      h+=`<div class="cta-caja"><div class="cta-barra"><span class="sub">Ranking entre amigos</span>${ejs.length?`<div class="campo" style="max-width:320px"><label for="ctaRank" class="sr">Ejercicio</label><select id="ctaRank">${ejs.map(e=>`<option${e===ctaRank?' selected':''}>${esc(e)}</option>`).join('')}</select></div>`:''}</div>
        ${fila.length?`<ol class="ranking">${fila.map((r,i)=>`<li class="${r.yo?'yo':''}"><span class="pos p${i+1}">${ROM[i]||i+1}</span><span class="pf">${fotoDe(r.foto,r.nombre)}</span><b>${esc(r.nombre)}${r.yo?' <i>tú</i>':''}</b><span class="marca">${fmtKg(r.pesoKg)} kg${r.reps?' × '+r.reps:''}</span></li>`).join('')}</ol><p class="nota" style="margin-top:10px">Mejor serie de cada uno en este ejercicio, según los récords que cada cuenta comparte.</p>`
        :'<p class="tenue" style="margin-top:12px">Todavía no hay un ejercicio con récord tuyo y de algún amigo a la vez.</p>'}</div>`}
  }
  if(rec.length)h+=`<div class="cta-caja"><span class="sub">Rutinas que te han enviado · ${rec.length}</span><div class="recibidas">${rec.slice().sort((a,b)=>(b.timestamp||0)-(a.timestamp||0)).map((r,i)=>`<article class="recibida"><header><b>${esc(r.rutinaNombre||'Rutina')}</b><small>de ${esc(r.emisorNombre||'un amigo')} · ${hace(Number(r.timestamp)||0)}${r.estado?' · '+esc(r.estado):''}</small></header><ul>${(r.ejercicios||[]).slice().sort((a,b)=>(a.orden||0)-(b.orden||0)).map(e=>`<li>${esc(e.nombre||'')}<span>${e.numSeries||3} series</span></li>`).join('')}</ul><button class="link-btn" type="button" data-copiar-rec="${i}">Copiar como rutina</button></article>`).join('')}</div></div>`;
  if(ev.length)h+=`<div class="cta-caja"><span class="sub">Próximos eventos</span><div class="eventos">${ev.map(e=>{const f=new Date(Number(e.fechaInicio));return `<article class="evento"><span class="dia"><b>${f.getDate()}</b><small>${f.toLocaleDateString('es-ES',{month:'short'}).replace('.','')}</small></span><div><b>${esc(e.titulo||'Evento')}</b><small>${f.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}${e.gimnasio?' · '+esc(e.gimnasio):''} · ${esc(e.autorNombre||'')} · ${(e.asistentes||[]).length} van</small>${e.descripcion?`<p>${esc(e.descripcion)}</p>`:''}</div></article>`}).join('')}</div></div>`;
  return h;
}
function vistaMuro(){
  if(SOCIAL.muro===null)return `<div class="muro"><div class="esqueleto" style="height:150px"></div><div class="esqueleto" style="height:150px"></div></div>`;
  return SOCIAL.muro.length?`<div class="muro">${SOCIAL.muro.map(postHTML).join('')}</div><p class="nota" style="margin-top:14px;text-align:center">Tus publicaciones y las últimas de tus amigos. Para publicar, comentar o reaccionar, usa la app.</p>`
    :`<div class="cta-caja"><div class="cta-vacio"><img src="assets/ilustraciones/racha.webp" alt=""><h3>El muro está vacío</h3><p>Cuando tú o tus amigos publiquéis una sesión, una serie o un resumen del mes en la app, aparecerá aquí.</p></div></div>`;
}
function vistaPerfil(p,demo){
  const u=CUENTA.usuario||{},prov=(u.providerData||[]).map(x=>x.providerId==='google.com'?'Google':x.providerId==='password'?'Correo y contraseña':x.providerId).join(' y ')||'—';
  const f=ms=>ms?new Date(ms).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}):'—';
  const fila=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<div class="cta-rejilla"><div class="cta-col"><div class="cta-caja"><span class="sub">Tu cuenta</span><dl class="ficha-cta">
      ${fila('Nombre',esc(nombreCuenta()))}${demo?'':fila('Correo',esc(u.email||'—'))}${demo?'':fila('Acceso con',esc(prov))}
      ${fila('Gimnasio',esc(p.gimnasio||'Sin indicar'))}${p.friendCode?fila('Código de amigo',`<button class="link-btn" type="button" id="ctaCodigo2">${esc(p.friendCode)} · copiar</button>`):''}
      ${fila('Cuenta',p.cuentaPrivada?'Privada':'Visible para tus amigos')}${fila('Modo entrenador',p.modoEntrenador?'Activado':'Desactivado')}
      ${typeof p.xp==='number'?fila('Experiencia',Math.round(p.xp).toLocaleString('es-ES')+' XP'):''}${(p.createdAt||u.metadata)?fila('En Nefralis desde',f(p.createdAt||(u.metadata&&Date.parse(u.metadata.creationTime)))):''}${demo?'':fila('Último acceso',f(u.metadata&&Date.parse(u.metadata.lastSignInTime)))}</dl>
      <p class="nota" style="margin-top:12px">El nombre, la foto, el gimnasio y la privacidad se cambian en la app, en tu perfil.</p></div></div>
    <div class="cta-col"><div class="cta-caja"><span class="sub">Tus datos, a mano</span><p class="tenue" style="margin:10px 0 14px">Llévate una copia de lo que esta página ha leído de tu cuenta.</p>
      <div class="fila-btns"><button class="btn btn-pri btn-peq" type="button" id="ctaJSON">Descargar todo (JSON)</button><button class="btn btn-sec btn-peq" type="button" id="ctaCSV">Sesiones en CSV</button></div></div>
      ${demo?'':`<div class="cta-caja"><span class="sub">Seguridad</span><p class="tenue" style="margin:10px 0 14px">La contraseña la gestiona Firebase: esta web no la ve ni la guarda. ${/password/.test((u.providerData||[]).map(x=>x.providerId).join())?'Para cambiarla te enviamos un enlace a tu correo.':'Entras con Google; si quieres entrar también con correo y contraseña, te enviamos un enlace para crearla.'}</p><div class="fila-btns"><button class="btn btn-sec btn-peq" type="button" id="ctaClave">${/password/.test((u.providerData||[]).map(x=>x.providerId).join())?'Cambiar mi contraseña':'Crear una contraseña'}</button><button class="btn btn-sec btn-peq" type="button" id="ctaSalir2">Cerrar sesión</button></div></div>`}
      <div class="cta-caja"><span class="sub">Qué lee esta web</span><ul class="lee-lista"><li>Tu perfil y tus sesiones subidas.</li><li>Tus amigos, gymbro, solicitudes y eventos.</li><li>Las publicaciones y récords que tus amigos comparten contigo.</li><li>Tus alumnos o tu entrenador, si los tienes.</li></ul><p class="nota" style="margin-top:10px">No publica ni cambia nada tuyo. Si eres entrenador, puedes comentar las sesiones de tus alumnos y proponerles un plan de nutrición. Eliminar la cuenta se hace desde la app.</p></div></div></div>`;
}
async function cargarSocial(){
  if(CUENTA.estado==='demo'){
    const ej=(n,x)=>Object.assign({uid:'demo-'+n,nombre:n,friendCode:'',demo:true},x||{}),h=Date.now();
    SOCIAL.amigos=[ej('Lucía',{vivo:{rutinaNombre:'Pierna · Fuerza',iniciadaEn:h-25*6e4}}),ej('Mateo'),ej('Sara')];revisionDemo();SOCIAL.mentores=[];SOCIAL.planes=[];SOCIAL.solicitudes=[{nombre:'Diego'}];
    SOCIAL.recibidas=[{rutinaNombre:'Torso express',emisorNombre:'Mateo',timestamp:h-3*864e5,estado:'pendiente',ejercicios:[{nombre:'Press banca con barra',numSeries:4,orden:0},{nombre:'Remo con barra',numSeries:4,orden:1},{nombre:'Press militar con barra',numSeries:3,orden:2}]}];
    SOCIAL.eventos=[{titulo:'Sábado de pierna',fechaInicio:h+3*864e5,gimnasio:'Gimnasio de ejemplo',autorNombre:'Lucía',asistentes:['a','b','c'],descripcion:'Sentadilla pesada y después café.'}];
    SOCIAL.ranking={'Press banca con barra':[{nombre:'Ejemplo',yo:true,pesoKg:75,reps:6},{nombre:'Mateo',pesoKg:85,reps:5},{nombre:'Lucía',pesoKg:50,reps:8},{nombre:'Sara',pesoKg:57.5,reps:6}],'Sentadilla con barra':[{nombre:'Ejemplo',yo:true,pesoKg:100,reps:7},{nombre:'Mateo',pesoKg:120,reps:5},{nombre:'Lucía',pesoKg:80,reps:6}]};
    SOCIAL.muro=[{autorNombre:'Lucía',timestamp:h-2*36e5,texto:'Hoy tocaba pesado y salió.',serieSuelta:{ejercicioNombre:'Sentadilla con barra',peso:80,repeticiones:6,rutinaNombre:'Pierna · Fuerza'}},
      {autorNombre:'Ejemplo',mio:true,timestamp:h-26*36e5,texto:'Semana completa. A por la siguiente.',sesion:{rutinaNombre:'Torso · Fuerza',ejercicios:[{nombre:'Press banca con barra',series:[{peso:75,repeticiones:6},{peso:75,repeticiones:5},{peso:72.5,repeticiones:6}]},{nombre:'Remo con barra',series:[{peso:67.5,repeticiones:8},{peso:67.5,repeticiones:7}]}]}},
      {autorNombre:'Mateo',timestamp:h-4*864e5,texto:'',resumenMensual:{nombreMes:'noviembre',anio:2026,sesiones:17,diasEntrenados:17,rachaMaxima:5,volumenKg:84200,mejorEjercicio:'Peso muerto',mejorPeso:150,mejorReps:3}},
      {autorNombre:'Sara',timestamp:h-6*864e5,texto:'',encuesta:{pregunta:'¿Sábado por la mañana o por la tarde?',opciones:['Mañana','Tarde'],votos:{a:[0],b:[0],c:[1]}}}];
    pintarCuenta();return}
  if(!fb||!CUENTA.usuario)return;
  const {fs,db}=fb,uid=CUENTA.usuario.uid,col=(u,sub)=>fs.collection(db,'users',u,sub);
  const lee=async(u,sub,q)=>{try{return (await fs.getDocs(q?fs.query(col(u,sub),...q):col(u,sub))).docs.map(x=>Object.assign({uid:x.id},x.data()))}catch(e){return []}};
  const [am,al,me,pl,sol,gy,rec,ev,posts,prs]=await Promise.all([lee(uid,'friends'),lee(uid,'alumnos'),lee(uid,'mentores'),lee(uid,'planNutricionAsignado'),lee(uid,'friendRequests'),lee(uid,'gymbros'),lee(uid,'rutinasCompartidas'),lee(uid,'eventos'),
    lee(uid,'publicaciones',[fs.orderBy('timestamp','desc'),fs.limit(12)]),lee(uid,'prsPublicos')]);
  const orden=(a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es'),gyb=new Set(gy.map(g=>g.uid));
  am.forEach(a=>{a.gymbro=gyb.has(a.uid)});
  SOCIAL.amigos=am.sort((a,b)=>(b.gymbro-a.gymbro)||orden(a,b));SOCIAL.alumnos=al.sort(orden);REVISION=null;SOCIAL.mentores=me;SOCIAL.planes=pl;SOCIAL.solicitudes=sol;SOCIAL.recibidas=rec;SOCIAL.eventos=ev;
  SOCIAL.muro=null;SOCIAL.ranking=null;
  const repinta=()=>{if(vistaActual==='cuenta')pintarCuenta();if(vistaActual==='entrenadores')pintarEntrenadores()};
  repinta();
  /* segunda tanda: lo que cada amigo comparte (hasta 25 amigos) */
  const lista=am.slice(0,25),yo=nombreCuenta(),miFoto=fotoCuenta();
  const partes=await Promise.all(lista.map(async a=>{
    const [viva,pp,rr,ee]=await Promise.all([fs.getDoc(fs.doc(db,'users',a.uid,'estado','sesionViva')).then(d=>d.exists()?d.data():null).catch(()=>null),
      lee(a.uid,'publicaciones',[fs.orderBy('timestamp','desc'),fs.limit(4)]),lee(a.uid,'prsPublicos'),lee(a.uid,'eventos')]);
    a.vivo=viva&&viva.entrenando?viva:null;return {a,pp,rr,ee}}));
  const muro=posts.map(p=>Object.assign(p,{mio:true,autorNombre:p.autorNombre||yo,autorFotoUrl:p.autorFotoUrl||miFoto}));
  const rank={},mete=(n,r)=>{const k=String(r.nombre||'').trim();if(!k||!(Number(r.pesoKg)>0))return;(rank[k]=rank[k]||[]).push(Object.assign({pesoKg:Number(r.pesoKg),reps:Number(r.reps)||0},n))};
  prs.forEach(r=>mete({nombre:yo,yo:true,foto:miFoto},r));
  partes.forEach(({a,pp,rr,ee})=>{pp.forEach(p=>muro.push(Object.assign(p,{autorNombre:p.autorNombre||a.nombre,autorFotoUrl:p.autorFotoUrl||a.fotoPerfilUrl})));rr.forEach(r=>mete({nombre:a.nombre,foto:a.fotoPerfilUrl},r));ee.forEach(e=>SOCIAL.eventos.push(e))});
  const vistos=new Set();SOCIAL.eventos=SOCIAL.eventos.filter(e=>{const k=(e.titulo||'')+'|'+e.fechaInicio;if(vistos.has(k))return false;vistos.add(k);return true});
  SOCIAL.muro=muro.filter(p=>Number(p.timestamp)>0).sort((a,b)=>b.timestamp-a.timestamp).slice(0,40);SOCIAL.ranking=rank;
  repinta();
}
/* ficha de otra persona (amigo o alumno): solo lo que las reglas de la app dejan leer */
async function verPersona(uid,rol){
  const lista=rol==='alumno'?SOCIAL.alumnos:SOCIAL.amigos,p=(lista||[]).find(x=>x.uid===uid)||{nombre:'Perfil'};
  const c=abrirDialogo({titulo:esc(p.nombre||'Perfil'),ancho:'860px',cuerpo:`<div class="esqueleto" style="height:260px"></div>`});
  const cuerpo=$('.dlg-cuerpo',c)||c;let d;
  try{
    if(p.demo){const base=datosDemo();d=prepararDatos(base.filter((_,i)=>i%3!==(p.nombre==='Mateo'?0:1)).map(s=>Object.assign({},s,{ejercicios:s.ejercicios.map(e=>Object.assign({},e,{series:e.series.map(x=>Object.assign({},x,{peso:Math.round(x.peso*(p.nombre==='Mateo'?1.12:.72)/2.5)*2.5}))}))})))}
    else{const {fs,db}=fb;
      // Dosier §12, «Cambio de permiso»: las reglas dejan al entrenador leer sus sesiones, pero si el alumno ha dejado
      //   de compartir sus entrenamientos no se enseñan (igual que la app, I102). Sin poder comprobarlo, tampoco.
      if(rol==='alumno'&&CUENTA.usuario){let m;
        try{m=await fs.getDoc(fs.doc(db,'users',uid,'mentores',CUENTA.usuario.uid))}
        catch(e){cuerpo.innerHTML='<p class="acceso-error">No se ha podido comprobar qué comparte contigo. Mientras tanto no se enseña nada suyo.</p>';return}
        const pm=m.exists()?m.data().permisos:null;
        if(!m.exists()){cuerpo.innerHTML='<p class="acceso-error">Ya no eres su entrenador en la app, así que no se enseña nada suyo.</p>';return}
        if(pm&&pm.entrenamientos===false){cuerpo.innerHTML=`<p class="acceso-error">${esc(p.nombre||'Tu alumno')} no comparte sus entrenamientos contigo. Lo desactivó desde su móvil y solo se puede volver a activar desde allí.</p>`;return}}
      const q=await fs.getDocs(fs.query(fs.collection(db,'users',uid,'sesiones'),fs.orderBy('fecha','desc'),fs.limit(120)));d=prepararDatos(q.docs.map(x=>x.data()))}
  }catch(e){cuerpo.innerHTML=`<p class="acceso-error">${e&&e.code==='permission-denied'?'Esta persona no comparte sus sesiones contigo.':'No se han podido cargar sus sesiones.'}</p>`;return}
  // Cuenta de prueba: Marta es la del ejemplo de «Cambios que se repiten» (remo en máquina → con mancuerna, jalón ocupado)
  if(p.demo&&p.nombre==='Marta')d.sesiones.filter(s=>s.fecha>Date.now()-7*864e5).slice(0,2).forEach((s,i)=>{s.sust=[{de:'Remo en máquina',a:'Remo con mancuerna',fija:false}];s.notas=false;if(!i)s.ocup=['Jalón al pecho']});
  const r=d.resumen,mias=CUENTA.datos?CUENTA.datos.resumen.marcas:[];
  const comunes=r.marcas.map(m=>[m,mias.find(x=>norm(x.nombre)===norm(m.nombre))]).filter(x=>x[1]).slice(0,8);
  cuerpo.innerHTML=!r.sesiones?'<p class="tenue">Todavía no tiene sesiones subidas.</p>':`
    <div class="cifras mini"><div class="cifra acc"><small>Sesiones</small><b>${r.sesiones}</b><span>${r.estaSemana} esta semana</span></div><div class="cifra oro"><small>Peso movido</small><b>${fmt(r.toneladas)}<i>t</i></b></div><div class="cifra"><small>Racha</small><b>${r.racha}<i>sem</i></b></div><div class="cifra"><small>Última</small><b style="font-size:20px">${fechaCorta(r.ultima.fecha)}</b></div></div>
    ${rol==='alumno'?htmlSemana(resumenSemanaDe(d.sesiones,Date.now()))+'<div class="revp-zona" data-revp></div>':''}
    <span class="sub" style="margin-top:18px">Constancia</span>${calorHTML(r)}
    ${rol!=='alumno'&&comunes.length?`<span class="sub" style="margin-top:18px">Frente a frente · 1RM estimado</span><div class="duelo">${comunes.map(([o,yo])=>{const t=Math.max(o.rm,yo.rm);return `<div class="duelo-f"><b>${esc(o.nombre)}</b><div><span class="yo" style="width:${yo.rm/t*100}%">Tú · ${fmt(yo.rm)}</span><span class="el" style="width:${o.rm/t*100}%">${esc(String(p.nombre||'').split(' ')[0])} · ${fmt(o.rm)}</span></div></div>`}).join('')}</div>`:''}
    ${rol==='alumno'&&r.marcas.length?`<span class="sub" style="margin-top:18px">Mejores marcas</span><div class="marcas" style="margin-top:10px">${r.marcas.slice(0,5).map(m=>`<div class="marca-f fija"><img src="${icono((CAT_NOMBRE[norm(m.nombre)]||{m:'Pecho'}).m)}" alt=""><span><b>${esc(m.nombre)}</b><small>${fmtKg(m.peso)} kg × ${m.reps} · ${fechaCorta(m.fecha)}</small></span>${chispa(m.hist)}<span class="rm">${fmt(m.rm)}<i>kg 1RM</i></span></div>`).join('')}</div>`:''}
    <span class="sub" style="margin-top:18px">Últimas sesiones</span><div class="sesiones-l" style="margin-top:10px">${d.sesiones.slice(0,8).map(s=>sesionHTML(s,false).replace(/<div class="ses-acc">.*?<\/div>/,'')).join('')}</div>`;
  if(rol==='alumno')pintarRevisionesPeriodicas($('[data-revp]',cuerpo),uid,!!p.demo);
}
function enlazarPanel(raiz){
  indPest(raiz);if(typeof contarCuenta==='function')contarCuenta(raiz);
  const on=(id,f)=>{const b=$('#'+id,raiz);if(b)b.onclick=f};
  on('ctaSalir',async e=>{const b=e.currentTarget;b.disabled=true;try{const f=await cargarFirebase();ACC.modo='entrar';await f.au.signOut(f.auth);toast('Sesión cerrada')}catch(err){b.disabled=false;toast('No se ha podido cerrar la sesión')}});
  on('ctaSalirDemo',()=>{CUENTA.estado='fuera';CUENTA.perfil=null;CUENTA.datos=null;Object.assign(SOCIAL,SOCIAL_VACIO());if(fb&&fb.auth.currentUser)alCambiarUsuario(fb.auth.currentUser);else pintarCuenta()});
  on('ctaRecargar',async e=>{const b=e.currentTarget;b.disabled=true;try{await cargarDatosCuenta(CUENTA.usuario);SOCIAL.amigos=null;toast('Datos actualizados')}catch(err){toast('No se han podido actualizar')}pintarCuenta()});
  on('ctaCodigo',()=>copiarTexto(CUENTA.perfil.friendCode,'Código de amigo copiado'));
  on('ctaPreguntar',()=>ASIS.pregunta('¿Cuántas sesiones llevo?'));
  on('escCambiar',()=>{ESCAL.editar=true;pintarCuenta();const i=$('#escPeso');if(i)i.focus()});
  const fe=$('#escDatos',raiz);if(fe){let sx=$('[data-sx][aria-pressed="true"]',fe).dataset.sx;
    $$('[data-sx]',fe).forEach(b=>b.onclick=()=>{sx=b.dataset.sx;$$('[data-sx]',fe).forEach(x=>x.setAttribute('aria-pressed',x===b))});
    fe.onsubmit=ev=>{ev.preventDefault();const i=$('#escPeso',fe),pc=parseFloat(String(i.value).replace(',','.'));
      if(!(pc>=30&&pc<=250)){toast('Escribe tu peso: entre 30 y 250 kg');i.focus();return}
      if(CUENTA.estado==='demo')ESCAL.demo={pc,sexo:sx};else guardarLS('fuerza',Object.assign({},leerLS('fuerza',{}),{sexo:sx,pc,mio:true}));ESCAL.editar=false;pintarCuenta()}}
  on('ctaCSV',()=>ofrecerArchivo('nefralis_sesiones.csv',sesionesCSV(CUENTA.datos.sesiones),'text/csv'));
  on('ctaMas',()=>{ctaVer+=20;pintarCuenta()});
  on('ctaCodigo2',()=>copiarTexto(CUENTA.perfil.friendCode,'Código de amigo copiado'));
  on('ctaSalir2',()=>$('#ctaSalir',raiz)&&$('#ctaSalir',raiz).click());
  on('ctaJSON',()=>{const d=CUENTA.datos,limpia=p=>{const o=Object.assign({},p);delete o.fotoBase64;return o};ofrecerArchivo('nefralis_mi_cuenta.json',JSON.stringify({exportado:new Date().toISOString(),perfil:CUENTA.perfil,sesiones:d?d.sesiones:[],marcas:d?d.resumen.marcas.map(m=>({ejercicio:m.nombre,pesoKg:m.peso,reps:m.reps,rmEstimado:Math.round(m.rm*10)/10,fecha:new Date(m.fecha).toISOString().slice(0,10)})):[],amigos:(SOCIAL.amigos||[]).map(a=>({nombre:a.nombre,codigo:a.friendCode||''})),publicaciones:(SOCIAL.muro||[]).filter(p=>p.mio).map(limpia)},null,1),'application/json')});
  on('ctaClave',async e=>{const b=e.currentTarget;b.disabled=true;try{const f=await cargarFirebase();await f.au.sendPasswordResetEmail(f.auth,CUENTA.usuario.email);toast('Enlace enviado a '+CUENTA.usuario.email);b.textContent='Enlace enviado'}catch(err){b.disabled=false;toast(err&&err.code==='auth/too-many-requests'?'Demasiados intentos: espera unos minutos':'No se ha podido enviar el correo')}});
  const sr=$('#ctaRank',raiz);if(sr)sr.onchange=()=>{ctaRank=sr.value;pintarCuenta()};
  $$('[data-copiar-rec]',raiz).forEach(b=>b.onclick=()=>{const r=(SOCIAL.recibidas||[]).slice().sort((a,b)=>(b.timestamp||0)-(a.timestamp||0))[+b.dataset.copiarRec];if(r)copiarTexto((r.rutinaNombre||'Rutina')+'\n'+(r.ejercicios||[]).slice().sort((a,b)=>(a.orden||0)-(b.orden||0)).map(e=>`${e.nombre} ${e.numSeries||3}x10`).join('\n'),'Copiada: pégala en Rutinas → Pegar')});
  const q=$('#ctaQ',raiz);if(q){let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{ctaBusca=q.value;ctaVer=12;const pos=q.selectionStart;pintarCuenta();const n=$('#ctaQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}},180)}}
  $$('[data-pest]',raiz).forEach(b=>b.onclick=()=>{pestCta=b.dataset.pest;guardarLS('pestCta',pestCta);ctaBusca='';ctaVer=12;pintarCuenta();const v=$('.cta-pest');if(v&&v.getBoundingClientRect().top<0)v.scrollIntoView({block:'start',behavior:'auto'})});
  $$('[data-dias]',raiz).forEach(b=>b.onclick=()=>{ctaDias=+b.dataset.dias;pintarCuenta()});
  $$('.marca-f[data-m],.podio-p[data-m]',raiz).forEach(b=>b.onclick=()=>verMarca(CUENTA.datos.resumen.marcas[+b.dataset.m]));
  $$('[data-persona]',raiz).forEach(b=>b.onclick=()=>verPersona(b.dataset.persona,b.dataset.rol));
  $$('[data-copiar-ses]',raiz).forEach(b=>b.onclick=()=>{const s=CUENTA.datos.sesiones.find(x=>String(x.fecha)===b.dataset.copiarSes);if(s)copiarTexto(sesionATexto(s),'Copiada: pégala en Rutinas → Pegar')});
}
function verMarca(m){
  const W=640,H=260,P=38,hist=m.hist;let grafica='<p class="tenue">Solo hay una sesión con este ejercicio: la gráfica aparece a partir de la segunda.</p>';
  if(hist.length>1){const xs=hist.map(p=>p[0]),ys=hist.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.floor(Math.min(...ys)/5)*5,y1=Math.ceil(Math.max(...ys)/5)*5||y0+5;
    const X=x=>P+(x-x0)/((x1-x0)||1)*(W-P-14),Y=y=>H-26-(y-y0)/((y1-y0)||1)*(H-44);const pts=hist.map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
    const guias=[0,.5,1].map(k=>{const v=y0+(y1-y0)*k;return `<line x1="${P}" x2="${W-14}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(232,234,236,.1)"/><text x="${P-8}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#8D939B">${Math.round(v)}</text>`}).join('');
    grafica=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Progresión del 1RM estimado">${guias}<polygon points="${X(x0)},${H-26} ${pts.join(' ')} ${X(x1)},${H-26}" fill="rgba(var(--accent-rgb),.14)"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${hist.map(([x,y])=>`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="3.5" fill="var(--oro)"><title>${fechaCorta(x)}: ${fmt(y)} kg</title></circle>`).join('')}
      <text x="${P}" y="${H-6}" font-size="11" fill="#8D939B">${fechaCorta(x0)}</text><text x="${W-14}" y="${H-6}" text-anchor="end" font-size="11" fill="#8D939B">${fechaCorta(x1)}</text></svg>`}
  const sube=hist.length>1?hist[hist.length-1][1]-hist[0][1]:0;
  const e=ESCAL.editar?null:escalonDe(m,ESCAL.c);
  abrirDialogo({titulo:esc(m.nombre),ancho:'720px',cuerpo:`<div class="cifras" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 16px"><div class="cifra oro"><small>Mejor marca</small><b>${fmtKg(m.peso)}<i>kg × ${m.reps}</i></b></div><div class="cifra acc"><small>1RM estimado</small><b>${fmt(m.rm)}<i>kg</i></b></div><div class="cifra"><small>Desde la primera</small><b>${sube>=0?'+':''}${fmt(sube)}<i>kg</i></b></div></div>${grafica}${e?`<div class="esc-lista" style="margin-top:14px">${escFila(m,e)}</div>`:''}<p class="nota" style="margin-top:10px">Mejor 1RM estimado de cada sesión (${m.n} ${m.n===1?'sesión':'sesiones'}). Es una estimación, no un máximo real.</p>`});
}
function pintarCuenta(){
  const raiz=$('#cuentaRaiz');if(!raiz)return;
  if(CUENTA.estado!=='fuera')pintarPanel(raiz);
  else if(leerLS('sesionApp',false)&&!CUENTA.resuelta&&!CUENTA.sinRestaurar){pintarEsperaSesion(raiz);clearTimeout(pintarCuenta.t);
    pintarCuenta.t=setTimeout(()=>falloSesion('No se ha podido recuperar tu sesión. Entra de nuevo.'),9000)}
  else pintarAcceso(raiz);
  requestAnimationFrame(()=>prepararRv8(raiz));
}
/* si Firebase no contesta (sin red, SDK bloqueado), se deja de esperar y se enseña el formulario */
function falloSesion(t){if(CUENTA.estado!=='fuera'||CUENTA.resuelta||CUENTA.sinRestaurar)return;CUENTA.sinRestaurar=true;CUENTA.error=t;if(vistaActual==='cuenta')pintarCuenta()}
const sinServidor=()=>falloSesion('No se ha podido recuperar tu sesión: no hay conexión con el servidor de cuentas.');
alEntrar.cuenta=()=>{pintarCuenta();cargarFirebase().catch(sinServidor)};
/* si la última vez había sesión, se recupera al abrir la web (Firebase la guarda en el navegador) */
pintarBotonCuenta();
if(leerLS('sesionApp',false))setTimeout(()=>cargarFirebase().catch(sinServidor),600);

/* la cuenta, en el menú «Más» del móvil y en el buscador */
{const _ib=indiceBusqueda;indiceBusqueda=function(){const l=_ib();l.unshift({tipo:'Sección',t:'Mi cuenta',d:'Entra con tu cuenta de la app y mira tus sesiones',ir:()=>{location.hash='cuenta'}});return l}}
