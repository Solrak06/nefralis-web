/* ═════════════ v5.0 · Mi cuenta: la misma cuenta de la app (Firebase) ═════════════
   Inicio de sesión con Firebase Auth (correo y contraseña o Google) contra el proyecto de la app, y lectura
   de lo que la app ya sube: users/{uid} (perfil) y users/{uid}/sesiones (entrenos). La web SOLO LEE:
   no escribe nada en la cuenta. La clave de abajo es la clave pública de cliente de Firebase (la misma que
   va dentro de la app); lo que protege los datos son las reglas de Firestore, no esta clave. */
const FB_CFG={apiKey:'AIzaSyBvKt3154vdlkn5EC1MnhGHdP8Y89lk-Jk',authDomain:'nefralis-7e999.firebaseapp.com',projectId:'nefralis-7e999'};
const FB_SDK='https://www.gstatic.com/firebasejs/10.14.1/';
const CUENTA={estado:'fuera',usuario:null,perfil:null,datos:null,error:'',aviso:'',ocupado:false};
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
  if(!u){const estaba=CUENTA.estado==='dentro'||CUENTA.estado==='cargando';
    if(CUENTA.estado!=='demo'){CUENTA.estado='fuera';CUENTA.usuario=null;CUENTA.perfil=null;CUENTA.datos=null}
    guardarLS('sesionApp',false);pintarBotonCuenta();if(estaba||vistaActual==='cuenta')pintarCuenta();return}
  CUENTA.usuario=u;CUENTA.estado='cargando';CUENTA.error='';guardarLS('sesionApp',true);
  pintarBotonCuenta();if(vistaActual==='cuenta')pintarCuenta();
  try{await cargarDatosCuenta(u)}catch(e){console.error(e);CUENTA.error=e&&e.code==='permission-denied'?'Tu cuenta ha entrado, pero el servidor no ha dejado leer tus datos.':'No se han podido cargar tus datos. Comprueba la conexión y vuelve a intentarlo.'}
  CUENTA.estado='dentro';pintarBotonCuenta();if(vistaActual==='cuenta')pintarCuenta();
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
    return{fecha:Number(s.fecha),rutinaNombre:String(s.rutinaNombre||'Sesión'),duracion:Number(s.duracionSegundos)||0,conGymbro:!!s.conGymbro,ejercicios,series,volumen};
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

/* ───── acceso ───── */
const ERR_AUTH={'auth/invalid-credential':'El correo o la contraseña no coinciden.','auth/wrong-password':'El correo o la contraseña no coinciden.','auth/user-not-found':'No hay ninguna cuenta con ese correo.',
  'auth/invalid-email':'Ese correo no parece válido.','auth/missing-password':'Escribe tu contraseña.','auth/too-many-requests':'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  'auth/network-request-failed':'No hay conexión con el servidor. Comprueba tu red.','auth/user-disabled':'Esta cuenta está desactivada.',
  'auth/unauthorized-domain':'El acceso con Google todavía no está activado para esta dirección web. Entra con tu correo y contraseña.',
  'auth/popup-blocked':'El navegador ha bloqueado la ventana de Google. Permite las ventanas emergentes y vuelve a probar.','auth/operation-not-allowed':'Ese método de acceso no está activado.',
  'auth/account-exists-with-different-credential':'Ese correo ya tiene cuenta con otro método de acceso.'};
const textoError=e=>ERR_AUTH[e&&e.code]||'No se ha podido entrar. Vuelve a intentarlo.';
const G_LOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.400-4.700 3.400-8Z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200v2.800A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800l3.600-2.800Z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400Z"/></svg>';
const OJO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';

function pintarAcceso(raiz){
  raiz.innerHTML=`<div class="acceso">
    <div class="acceso-arte"><img src="assets/video/presentacion.jpg" alt="">
      <h2>Tu progreso,<br><em>también aquí.</em></h2>
      <ul><li>Tus sesiones de la app, serie a serie.</li><li>Mejores marcas y 1RM estimado de cada ejercicio.</li><li>Volumen por semana, constancia y músculos trabajados.</li><li>Solo lectura: la web no cambia nada de tu cuenta.</li></ul>
    </div>
    <form class="acceso-form" id="accForm" novalidate>
      <span class="sub">Mi cuenta</span>
      <h1>Entra con tu cuenta de Nefralis</h1>
      <p class="tenue">La misma del móvil. Tus datos se leen directamente de tu cuenta.</p>
      <div id="accMsg" role="alert"></div>
      <div class="campo"><label for="accCorreo">Correo</label><input id="accCorreo" type="email" autocomplete="username" inputmode="email" required placeholder="tu@correo.com"></div>
      <div class="campo campo-clave"><label for="accClave">Contraseña</label><input id="accClave" type="password" autocomplete="current-password" required placeholder="Tu contraseña"><button type="button" id="accVer" aria-label="Mostrar la contraseña" aria-pressed="false">${OJO}</button></div>
      <button class="btn btn-pri" type="submit" id="accEntrar">Entrar</button>
      <div class="separa">o</div>
      <button class="btn btn-google" type="button" id="accGoogle">${G_LOGO}Continuar con Google</button>
      <div class="acceso-pie"><button class="link-btn" type="button" id="accOlvido">He olvidado mi contraseña</button><button class="link-btn" type="button" id="accDemo">Ver un ejemplo</button></div>
      <p class="nota">¿Aún no tienes cuenta? Se crea desde la app, en Social. Aquí no se guarda tu contraseña: el acceso lo gestiona Firebase, igual que en el móvil.</p>
    </form></div>`;
  const msg=$('#accMsg',raiz),pon=(t,ok)=>{msg.innerHTML=t?`<p class="${ok?'acceso-ok':'acceso-error'}">${esc(t)}</p>`:''};
  if(CUENTA.error){pon(CUENTA.error);CUENTA.error=''}
  const bE=$('#accEntrar',raiz),bG=$('#accGoogle',raiz);
  const ocupado=(si,b)=>{[bE,bG].forEach(x=>x.disabled=si);if(b){if(si){b.dataset.t=b.innerHTML;b.innerHTML='<span class="giro"></span>'}else if(b.dataset.t)b.innerHTML=b.dataset.t}};
  $('#accVer',raiz).onclick=e=>{const i=$('#accClave',raiz),ver=i.type==='password';i.type=ver?'text':'password';e.currentTarget.setAttribute('aria-pressed',ver);e.currentTarget.setAttribute('aria-label',ver?'Ocultar la contraseña':'Mostrar la contraseña')};
  $('#accForm',raiz).onsubmit=async ev=>{ev.preventDefault();const correo=$('#accCorreo',raiz).value.trim(),clave=$('#accClave',raiz).value;
    if(!correo){pon('Escribe tu correo.');$('#accCorreo',raiz).focus();return}if(!clave){pon('Escribe tu contraseña.');$('#accClave',raiz).focus();return}
    pon('');ocupado(true,bE);
    try{const f=await cargarFirebase();await f.au.signInWithEmailAndPassword(f.auth,correo,clave)}
    catch(e){ocupado(false,bE);pon(e&&e.code?textoError(e):'No se ha podido conectar con el servidor de cuentas. Comprueba tu conexión.')}};
  bG.onclick=async()=>{pon('');ocupado(true,bG);
    try{const f=await cargarFirebase();const p=new f.au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await f.au.signInWithPopup(f.auth,p)}
    catch(e){ocupado(false,bG);if(e&&(e.code==='auth/popup-closed-by-user'||e.code==='auth/cancelled-popup-request'))return;pon(e&&e.code?textoError(e):'No se ha podido conectar con el servidor de cuentas.')}};
  $('#accOlvido',raiz).onclick=async()=>{const correo=$('#accCorreo',raiz).value.trim();if(!correo){pon('Escribe arriba tu correo y vuelve a pulsar: te mandamos un enlace para cambiar la contraseña.');$('#accCorreo',raiz).focus();return}
    try{const f=await cargarFirebase();await f.au.sendPasswordResetEmail(f.auth,correo);pon('Si hay una cuenta con ese correo, te llegará un mensaje para cambiar la contraseña.',true)}catch(e){pon(e&&e.code==='auth/invalid-email'?textoError(e):'Si hay una cuenta con ese correo, te llegará un mensaje para cambiar la contraseña.',e&&e.code!=='auth/invalid-email')}};
  $('#accDemo',raiz).onclick=()=>{CUENTA.estado='demo';CUENTA.perfil={nombre:'Cuenta de ejemplo',gimnasio:'',friendCode:''};CUENTA.datos=prepararDatos(datosDemo());pintarCuenta();scrollTo({top:0,behavior:'auto'})};
}

/* ───── panel ───── */
const fechaCorta=ms=>new Date(ms).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
function chispa(hist,w=92,h=30){if(hist.length<2)return '';const xs=hist.map(p=>p[0]),ys=hist.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const pts=hist.map(([x,y])=>`${((x-x0)/((x1-x0)||1)*w).toFixed(1)},${(h-3-(y-y0)/((y1-y0)||1)*(h-6)).toFixed(1)}`);const u=pts[pts.length-1].split(',');
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${u[0]}" cy="${u[1]}" r="3" fill="var(--oro)"/></svg>`}
function pintarPanel(raiz){
  const demo=CUENTA.estado==='demo',p=CUENTA.perfil||{},d=CUENTA.datos,r=d?d.resumen:null,nombre=nombreCuenta();
  const pastillas=[p.gimnasio&&`<span class="pill">${esc(p.gimnasio)}</span>`,p.friendCode&&`<button class="pill" type="button" id="ctaCodigo" title="Copiar tu código de amigo">Código ${esc(p.friendCode)}</button>`,
    typeof p.xp==='number'&&`<span class="pill acc">${Math.round(p.xp).toLocaleString('es-ES')} XP</span>`,p.amigos!=null&&`<span class="pill">${p.amigos} ${p.amigos===1?'amigo':'amigos'}</span>`,
    p.gymbros?`<span class="pill">${p.gymbros} ${p.gymbros===1?'gymbro':'gymbros'}</span>`:'',p.modoEntrenador&&'<span class="pill">Entrenador</span>',
    p.createdAt>0&&`<span class="pill">Desde ${new Date(p.createdAt).toLocaleDateString('es-ES',{month:'long',year:'numeric'})}</span>`].filter(Boolean).join('');
  let h=demo?`<div class="cta-demo"><span><b>Datos de ejemplo.</b> Así se ve el panel; ninguna cifra es de una persona real.</span><button class="btn btn-pri btn-peq" type="button" id="ctaSalirDemo">Entrar con mi cuenta</button></div>`:'';
  h+=`<div class="cta-cab"><div class="cta-foto">${demo?'N':avatarHTML()}</div>
    <div><span class="sub">Mi cuenta</span><h1>${esc(nombre)}</h1><div class="datos">${pastillas}</div></div>
    <div class="acc">${demo?'':`<button class="btn btn-sec btn-peq" type="button" id="ctaRecargar">Actualizar</button><button class="btn btn-sec btn-peq" type="button" id="ctaSalir">Cerrar sesión</button>`}</div></div>`;
  if(CUENTA.estado==='cargando'||!d){
    h+=CUENTA.error?`<div class="cta-caja" style="margin-top:14px"><p class="acceso-error">${esc(CUENTA.error)}</p></div>`
      :`<div class="cifras">${'<div class="esqueleto" style="height:108px"></div>'.repeat(5)}</div><div class="cta-rejilla"><div class="esqueleto" style="height:320px"></div><div class="esqueleto" style="height:320px"></div></div>`;
    raiz.innerHTML=h;enlazarPanel(raiz);return}
  if(!r.sesiones){
    h+=`<div class="cta-caja" style="margin-top:14px"><div class="cta-vacio"><img src="assets/ilustraciones/calendario.webp" alt=""><h3>Todavía no hay sesiones en tu cuenta</h3><p>Cuando termines un entreno en la app con la sesión iniciada, aparecerá aquí.</p><div class="fila-btns" style="justify-content:center;margin-top:16px"><a class="btn btn-pri btn-peq" href="#rutinas">Crear una rutina</a></div></div></div>`;
    raiz.innerHTML=h;enlazarPanel(raiz);return}
  h+=`<div class="cifras">
    <div class="cifra acc"><small>Sesiones</small><b class="cuenta-n" data-n="${r.sesiones}">${r.sesiones}</b><span>${r.estaSemana} esta semana</span></div>
    <div class="cifra oro"><small>Peso movido</small><b>${fmt(r.toneladas)}<i>t</i></b><span>${r.series.toLocaleString('es-ES')} series</span></div>
    <div class="cifra"><small>Racha</small><b>${r.racha}<i>${r.racha===1?'semana':'semanas'}</i></b><span>seguidas entrenando</span></div>
    <div class="cifra"><small>Tiempo</small><b>${r.horas}<i>h</i></b><span>bajo la barra</span></div>
    <div class="cifra"><small>Ejercicios</small><b>${r.marcas.length}</b><span>con marca registrada</span></div></div>`;
  /* constancia: 26 semanas */
  const hoy=new Date();hoy.setHours(0,0,0,0);const l0=new Date(lunesDe(hoy.getTime()));let cal='';
  for(let i=-25*7;i<7;i++){const f=new Date(l0.getFullYear(),l0.getMonth(),l0.getDate()+i);if(f>hoy){cal+='<i style="visibility:hidden"></i>';continue}
    const n=r.dias[claveDia(f.getTime())]||0;cal+=`<i data-n="${Math.min(n,2)}"${f.getTime()===hoy.getTime()?' class="hoy"':''} title="${f.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}${n?' · '+n+(n===1?' sesión':' sesiones'):''}"></i>`}
  const vmax=Math.max(...r.semanas.map(s=>s.v),1);
  const barras=r.semanas.map((s,i)=>`<div title="Semana del ${fechaCorta(s.w)}: ${fmt(s.v/1000)} t en ${s.n} ${s.n===1?'sesión':'sesiones'}"><i style="height:${Math.max(2,s.v/vmax*100)}%;--k:${i}"></i><small>${i%2||i===11?fechaCorta(s.w):''}</small></div>`).join('');
  const marcas=r.marcas.slice(0,8).map((m,i)=>{const c=CAT_NOMBRE[norm(m.nombre)];return `<button class="marca-f" type="button" data-m="${i}"><img src="${icono(c?c.m:'Pecho')}" alt=""><span><b>${esc(m.nombre)}</b><small>${fmtKg(m.peso)} kg × ${m.reps} · ${fechaCorta(m.fecha)}</small></span>${chispa(m.hist)}<span class="rm">${fmt(m.rm)}<i>kg 1RM</i></span></button>`}).join('');
  const mmax=Math.max(...r.musculos.map(x=>x[1]),1);
  const musc=r.musculos.slice(0,8).map(([m,n])=>`<div class="musc-b"><img src="${icono(m)}" alt=""><span>${esc(m)}</span><span class="pista"><i style="width:${n/mmax*100}%"></i></span><span>${n} series</span></div>`).join('');
  const sesiones=d.sesiones.slice(0,12).map(s=>{const f=new Date(s.fecha);return `<details class="ses"><summary><span class="dia"><b>${f.getDate()}</b><small>${f.toLocaleDateString('es-ES',{month:'short'}).replace('.','')}</small></span>
    <span><h4>${esc(s.rutinaNombre)}</h4><small>${f.toLocaleDateString('es-ES',{weekday:'long'})} · ${s.ejercicios.length} ejercicios · ${s.series} series${s.duracion?` · ${Math.round(s.duracion/60)} min`:''}${s.conGymbro?' · con gymbro':''}</small></span><span class="ton">${fmt(s.volumen/1000)} t</span></summary>
    <div class="ses-cuerpo">${s.ejercicios.map(e=>`<div class="ses-ej"><b>${esc(e.nombre)}</b><div>${e.series.map(x=>`<span class="${x.cal?'cal':x.pr?'pr':''}"${x.pr?' title="Récord ese día"':x.cal?' title="Calentamiento"':''}>${x.peso?fmtKg(x.peso)+' kg × ':''}${x.reps}${x.pr?' ★':''}</span>`).join('')}</div></div>`).join('')}</div></details>`}).join('');
  h+=`<div class="cta-rejilla"><div class="cta-col">
      <div class="cta-caja"><span class="sub">Volumen por semana</span><div class="barras">${barras}</div><p class="nota" style="margin-top:12px">Kilos × repeticiones de las series de trabajo, últimas doce semanas.</p></div>
      <div class="cta-caja"><span class="sub">Mejores marcas</span><div class="marcas">${marcas||'<p class="tenue">Aún no hay series con peso entre 1 y 12 repeticiones.</p>'}</div><p class="nota" style="margin-top:12px">1RM estimado con la media de Epley y Brzycki, como en la app. Toca una marca para ver su progresión.</p></div>
      <div class="cta-caja"><span class="sub">Últimas sesiones</span><div class="sesiones-l">${sesiones}</div>${d.sesiones.length>12?`<p class="nota" style="margin-top:12px">Se muestran las 12 más recientes de ${d.sesiones.length}.</p>`:''}</div>
    </div><div class="cta-col">
      <div class="cta-caja"><span class="sub">Constancia</span><div class="calor">${cal}</div><div class="calor-pie"><span>Hace 6 meses</span><span>Hoy</span></div></div>
      <div class="cta-caja"><span class="sub">Músculos · 30 días</span><div class="musc-barras">${musc||'<p class="tenue">Sin series en los últimos 30 días.</p>'}</div><p class="nota" style="margin-top:12px">Series de trabajo de los ejercicios que están en el catálogo.</p></div>
      <div class="cta-caja"><span class="sub">Sigue desde aquí</span><div class="fila-btns"><a class="btn btn-pri btn-peq" href="#rutinas">Crear rutina</a><button class="btn btn-sec btn-peq" type="button" id="ctaPreguntar">Preguntar por mis datos</button><a class="btn btn-sec btn-peq" href="#taller">Taller</a></div></div>
    </div></div>`;
  raiz.innerHTML=h;enlazarPanel(raiz);
  if(!sinMovimiento())$$('.cuenta-n',raiz).forEach(el=>{const n=+el.dataset.n,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
}
function enlazarPanel(raiz){
  const on=(id,f)=>{const b=$('#'+id,raiz);if(b)b.onclick=f};
  on('ctaSalir',async()=>{try{const f=await cargarFirebase();await f.au.signOut(f.auth);toast('Sesión cerrada')}catch(e){toast('No se ha podido cerrar la sesión')}});
  on('ctaSalirDemo',()=>{CUENTA.estado='fuera';CUENTA.perfil=null;CUENTA.datos=null;if(fb&&fb.auth.currentUser)alCambiarUsuario(fb.auth.currentUser);else pintarCuenta()});
  on('ctaRecargar',async e=>{const b=e.currentTarget;b.disabled=true;try{await cargarDatosCuenta(CUENTA.usuario);toast('Datos actualizados')}catch(err){toast('No se han podido actualizar')}pintarCuenta()});
  on('ctaCodigo',()=>copiarTexto(CUENTA.perfil.friendCode,'Código de amigo copiado'));
  on('ctaPreguntar',()=>ASIS.pregunta('¿Cuántas sesiones llevo?'));
  $$('.marca-f',raiz).forEach(b=>b.onclick=()=>verMarca(CUENTA.datos.resumen.marcas[+b.dataset.m]));
}
function verMarca(m){
  const W=640,H=260,P=38,hist=m.hist;let grafica='<p class="tenue">Solo hay una sesión con este ejercicio: la gráfica aparece a partir de la segunda.</p>';
  if(hist.length>1){const xs=hist.map(p=>p[0]),ys=hist.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.floor(Math.min(...ys)/5)*5,y1=Math.ceil(Math.max(...ys)/5)*5||y0+5;
    const X=x=>P+(x-x0)/((x1-x0)||1)*(W-P-14),Y=y=>H-26-(y-y0)/((y1-y0)||1)*(H-44);const pts=hist.map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
    const guias=[0,.5,1].map(k=>{const v=y0+(y1-y0)*k;return `<line x1="${P}" x2="${W-14}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(232,234,236,.1)"/><text x="${P-8}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#8D939B">${Math.round(v)}</text>`}).join('');
    grafica=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Progresión del 1RM estimado">${guias}<polygon points="${X(x0)},${H-26} ${pts.join(' ')} ${X(x1)},${H-26}" fill="rgba(var(--accent-rgb),.14)"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${hist.map(([x,y])=>`<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="3.5" fill="var(--oro)"><title>${fechaCorta(x)}: ${fmt(y)} kg</title></circle>`).join('')}
      <text x="${P}" y="${H-6}" font-size="11" fill="#8D939B">${fechaCorta(x0)}</text><text x="${W-14}" y="${H-6}" text-anchor="end" font-size="11" fill="#8D939B">${fechaCorta(x1)}</text></svg>`}
  const sube=hist.length>1?hist[hist.length-1][1]-hist[0][1]:0;
  abrirDialogo({titulo:esc(m.nombre),ancho:'720px',cuerpo:`<div class="cifras" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 16px"><div class="cifra oro"><small>Mejor marca</small><b>${fmtKg(m.peso)}<i>kg × ${m.reps}</i></b></div><div class="cifra acc"><small>1RM estimado</small><b>${fmt(m.rm)}<i>kg</i></b></div><div class="cifra"><small>Desde la primera</small><b>${sube>=0?'+':''}${fmt(sube)}<i>kg</i></b></div></div>${grafica}<p class="nota" style="margin-top:10px">Mejor 1RM estimado de cada sesión (${m.n} ${m.n===1?'sesión':'sesiones'}). Es una estimación, no un máximo real.</p>`});
}
function pintarCuenta(){
  const raiz=$('#cuentaRaiz');if(!raiz)return;
  if(CUENTA.estado==='fuera')pintarAcceso(raiz);else pintarPanel(raiz);
  requestAnimationFrame(()=>prepararRv8(raiz));
}
alEntrar.cuenta=()=>{pintarCuenta();cargarFirebase().catch(()=>{})};
/* si la última vez había sesión, se recupera al abrir la web (Firebase la guarda en el navegador) */
pintarBotonCuenta();
if(leerLS('sesionApp',false))setTimeout(()=>cargarFirebase().catch(()=>{}),600);

/* la cuenta, en el menú «Más» del móvil y en el buscador */
{const _ib=indiceBusqueda;indiceBusqueda=function(){const l=_ib();l.unshift({tipo:'Sección',t:'Mi cuenta',d:'Entra con tu cuenta de la app y mira tus sesiones',ir:()=>{location.hash='cuenta'}});return l}}
