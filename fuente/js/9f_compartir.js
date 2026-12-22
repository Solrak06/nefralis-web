/* ═════════════ Tarjetas para compartir (PNG 1080 × 1350) ═════════════
   Como el resumen de la app: fondo ilustrado oscurecido, mes o rutina en grande,
   cifras claras y una firma discreta NEFRALIS en una esquina. */
const cargarImg=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
/* el lienzo no pasa por el traductor de la página: aquí se traduce texto a texto */
const enIdioma=s=>window.__nefTr?window.__nefTr(String(s)):String(s);
const LET={t:'Jost, sans-serif',c:'Roboto, sans-serif'},TINTA='#E7E8EA',TENUE='#A6ABB2',FILETE='#2A2D32',BRONCE='#D9A062';
function recorta(c,s,w){if(c.measureText(s).width<=w)return s;while(s.length>3&&c.measureText(s+'…').width>w)s=s.slice(0,-1).trimEnd();return s+'…'}
function escribe(c,s,x,y,{f=LET.c,p=400,t=26,k=TINTA,w=0,der=false}={}){c.font=`${p} ${t}px ${f}`;c.fillStyle=k;c.textAlign=der?'right':'left';c.fillText(w?recorta(c,s,w):s,x,y);const a=c.measureText(s).width;c.textAlign='left';return a}
function filete(c,x,y,w){c.fillStyle=FILETE;c.fillRect(x,y,w,2)}
/* base común: el busto con la luz de la portada (o el fondo que haya elegido la persona), un dato pequeño, el título y las cifras.
   Devuelve la altura a partir de la que se puede dibujar. */
async function lienzoBase(arriba,titulo,cifras=[],{alto=560,tam=84}={}){
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  try{await Promise.all(['500 60px '+LET.t,'400 30px '+LET.c,'500 30px '+LET.c].map(x=>document.fonts.load(x)))}catch(e){}
  c.fillStyle='#0E0F11';c.fillRect(0,0,W,H);
  const mio=ap.fondo!=='liso'&&FONDOS.find(x=>x[0]===ap.fondo&&x[2]),h=alto+90;let x0=0;
  try{const i=await cargarImg(mio?mio[2]:'assets/luz/busto.webp'),z=mio?Math.max(W/i.width,h/i.height):h*1.12/i.height,w=i.width*z;x0=mio?0:Math.max(0,W-w+40);
    c.globalAlpha=mio?.6:1;c.drawImage(i,mio?(W-w)/2:W-w+40,mio?(h-i.height*z)/2:0,w,i.height*z);c.globalAlpha=1}catch(e){}
  let g=c.createLinearGradient(0,h*.35,0,h);g.addColorStop(0,'rgba(14,15,17,0)');g.addColorStop(1,'#0E0F11');c.fillStyle=g;c.fillRect(0,h*.35,W,H);
  g=c.createLinearGradient(x0,0,Math.max(W*.7,x0+260),0);g.addColorStop(0,x0?'#0E0F11':'rgba(14,15,17,.92)');g.addColorStop(1,'rgba(14,15,17,0)');c.fillStyle=g;c.fillRect(0,0,W,h);
  c.font=`500 ${tam}px ${LET.t}`;const pal=titulo.split(' '),lin=[''];pal.forEach(p=>{const q=lin[lin.length-1]?lin[lin.length-1]+' '+p:p;if(c.measureText(q).width>W-144&&lin[lin.length-1]&&lin.length<2)lin.push(p);else lin[lin.length-1]=q});
  let y=alto-(lin.length-1)*tam;escribe(c,arriba,72,y-tam-6,{t:30,k:TENUE,w:W-144});
  lin.forEach((l,n)=>escribe(c,l,72,y+n*tam,{f:LET.t,p:500,t:tam,w:W-144}));y=alto+84;
  if(cifras.length){const a=(W-144)/cifras.length;cifras.forEach(([n,q,k],m)=>{escribe(c,n,72+m*a,y,{f:LET.t,p:500,t:52,k:k||TINTA,w:a-16});escribe(c,q,72+m*a,y+40,{t:26,k:TENUE,w:a-16})});y+=96}
  /* firma */
  filete(c,72,H-124,W-144);escribe(c,'NEFRALIS',72,H-68,{p:500,t:28});escribe(c,'Don’t be afraid.',W-72,H-68,{f:LET.t,t:28,k:TENUE,der:true});
  return{c,cv,W,H,y,fin:H-150};
}
async function tarjetaRutina(r){
  const a=analizar(r),{c,cv,W,y,fin}=await lienzoBase(enIdioma('Mi rutina'),enIdioma(r.nombre),[[String(r.dias.length),enIdioma(r.dias.length===1?'día':'días')],[String(a.series),enIdioma('series por semana')],['≈ '+a.media,enIdioma('min por sesión')]],{alto:340,tam:72});
  const cols=r.dias.length>2?2:1,cw=(W-144-(cols-1)*48)/cols,filas=Math.ceil(r.dias.length/cols),paso=(fin-y)/filas,mas=Math.max(...r.dias.map(d=>d.ejs.length)),ren=Math.max(33,Math.min(40,(paso-100)/mas)),caben=Math.max(1,Math.floor((paso-96)/ren));
  r.dias.forEach((d,n)=>{const x=72+(n%cols)*(cw+48);let v=y+Math.floor(n/cols)*paso;const m=d.ejs.length>caben?caben-1:d.ejs.length;
    escribe(c,enIdioma(d.nombre),x,v+30,{f:LET.t,p:500,t:32,w:cw});filete(c,x,v+46,cw);v+=84;
    d.ejs.slice(0,m).forEach((q,i)=>{const s=d.tiempos?`${q.series}×${tDesc(q.trab||60)}`:`${q.series}×${q.reps[0]}–${q.reps[1]}`;c.font='500 24px '+LET.c;const o=c.measureText(s).width;
      escribe(c,enIdioma((CATID[q.id]||{n:''}).n),x,v+i*ren,{t:24,k:'#C9CDD2',w:cw-o-20});escribe(c,s,x+cw,v+i*ren,{p:500,t:24,der:true})});
    if(m<d.ejs.length)escribe(c,enIdioma(`+${d.ejs.length-m} más`),x,v+m*ren,{t:24,k:TENUE})});
  return cv;
}
async function tarjetaSesion(s){
  const dur=Math.max(1,Math.round((s.fin-s.inicio)/60000)),ser=s.ejs.reduce((a,x)=>a+x.series.length,0),pr=s.prs?.length||0,dia=new Date(s.fin).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  const {c,cv,W,y,fin}=await lienzoBase(enIdioma(dia[0].toUpperCase()+dia.slice(1)),enIdioma(s.diaNombre),
    [[dur+' min',enIdioma('duración')],[String(ser),enIdioma('series')],[enIdioma(Math.round(s.volumen||0).toLocaleString('es-ES')+' kg'),enIdioma('peso movido')],...(pr?[[String(pr),enIdioma(pr===1?'récord':'récords'),BRONCE]]:[])]);
  const alto=fin-y-(s.nota?70:0),n=Math.min(s.ejs.length,8),paso=Math.min(76,alto/n);
  s.ejs.slice(0,n).forEach((x,i)=>{const v=y+i*paso,rec=(s.prs||[]).includes(x.id),b=x.series.reduce((a,z)=>(rm(z.kg,z.reps)||0)>(rm(a.kg,a.reps)||0)?z:a,x.series[0]);
    filete(c,72,v,W-144);const t=enIdioma((b.kg?fmtKg(b.kg)+' kg × ':'')+b.reps);escribe(c,t,W-72,v+paso*.62,{p:500,t:30,k:rec?BRONCE:TINTA,der:true});
    escribe(c,enIdioma((CATID[x.id]||{n:x.id}).n),72,v+paso*.62,{t:30,w:W-430})});
  if(s.nota)escribe(c,`«${s.nota}»`,72,fin,{f:LET.t,t:32,k:'#C9CDD2',w:W-144});
  return cv;
}
async function compartirImagen(cv,nombre){
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));
  const url=URL.createObjectURL(blob);
  const caja=abrirDialogo({titulo:'Tarjeta para compartir',ancho:'560px',cuerpo:`<img src="${url}" alt="Tarjeta de Nefralis para compartir" style="width:100%;border-radius:var(--r)"><p class="nota">${descargas?'Descárgala y compártela donde quieras.':'Mantén pulsada la imagen (o clic derecho) para guardarla.'}</p>`,
    pie:descargas?`<button class="btn btn-pri btn-peq" type="button" id="dlImg">${svg('descargar',2)}Descargar PNG</button>`:''});
  const b=$('#dlImg',caja);if(b)b.onclick=async()=>{try{await descargas.save({filename:nombre,data:blob});toast('Imagen lista')}catch(e){if(e&&e.code!=='declined')toast('No se ha podido descargar aquí')}};
  dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
}
