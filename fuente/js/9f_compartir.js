/* ═════════════ Tarjetas para compartir (PNG 1080 × 1350) ═════════════
   Como el resumen de la app: fondo ilustrado oscurecido, mes o rutina en grande,
   cifras claras y una firma discreta NEFRALIS en una esquina. */
const cargarImg=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
async function lienzoBase(){
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  try{await document.fonts.load('700 60px Cinzel');await document.fonts.load('600 40px Manrope');await document.fonts.load('italic 500 40px "Cormorant Garamond"')}catch(e){}
  c.fillStyle='#0E0F11';c.fillRect(0,0,W,H);
  try{const f=FONDOS.find(x=>x[0]===ap.fondo&&x[2])||FONDOS.find(x=>x[0]==='partenon');const img=await cargarImg(f[2]);const esc=Math.max(W/img.width,H/img.height);c.globalAlpha=.55;c.drawImage(img,(W-img.width*esc)/2,(H-img.height*esc)/2,img.width*esc,img.height*esc);c.globalAlpha=1}catch(e){}
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(14,15,17,.55)');g.addColorStop(.45,'rgba(14,15,17,.82)');g.addColorStop(1,'rgba(14,15,17,.96)');c.fillStyle=g;c.fillRect(0,0,W,H);
  return{cv,c,W,H};
}
function textoAjustado(c,t,x,y,maxW,lh,maxL){const pal=String(t).split(' ');let l='',n=0;for(const p of pal){const prueba=l?l+' '+p:p;if(c.measureText(prueba).width>maxW&&l){c.fillText(l,x,y+n*lh);n++;l=p;if(maxL&&n>=maxL)return n}else l=prueba}if(l){c.fillText(l,x,y+n*lh);n++}return n}
function firma(c,W,H){
  const [r,g,b]=hexRgb(ap.color);
  c.fillStyle=`rgb(${r},${g},${b})`;c.fillRect(72,H-118,46,4);
  c.font='700 30px Cinzel, Georgia, serif';c.fillStyle='#E7E8EA';c.textAlign='left';c.fillText('NEFRALIS',72,H-72);
  c.font='italic 500 30px "Cormorant Garamond", Georgia, serif';c.fillStyle='#BCC0C6';c.textAlign='right';c.fillText('Don’t Be Afraid.',W-72,H-72);c.textAlign='left';
}
async function tarjetaRutina(r){
  const {cv,c,W,H}=await lienzoBase();const [ra,ga,ba]=hexRgb(ap.color);
  c.font='800 24px Manrope, sans-serif';c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillText('MI RUTINA',72,110);
  c.font='700 68px Cinzel, Georgia, serif';c.fillStyle='#F4ECDD';const nl=textoAjustado(c,r.nombre.toUpperCase(),72,190,W-144,78,2);
  let y=190+nl*78+10;const a=analizar(r);
  c.font='600 28px Manrope, sans-serif';c.fillStyle='#BCC0C6';c.fillText(`${r.dias.length} días · ${a.series} series por semana · ≈ ${a.media} min`,72,y);y+=56;
  const cols=r.dias.length>3?2:1,colW=(W-144-(cols-1)*28)/cols;let col=0,yCol=[y,y];
  r.dias.forEach(d=>{const x=72+col*(colW+28);let yy=yCol[col];
    c.fillStyle='rgba(28,30,34,.88)';const alto=58+Math.min(d.ejs.length,7)*38+16;c.beginPath();c.roundRect?c.roundRect(x,yy,colW,alto,18):c.rect(x,yy,colW,alto);c.fill();
    c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillRect(x,yy,6,alto);
    c.font='800 26px Manrope, sans-serif';c.fillStyle='#E7E8EA';c.fillText(d.nombre.toUpperCase().slice(0,26),x+26,yy+42);
    c.font='500 24px Manrope, sans-serif';d.ejs.slice(0,7).forEach((x2,i)=>{const e=CATID[x2.id]||{n:''};c.fillStyle='#BCC0C6';
      const t=`${e.n}`;let s=t;while(c.measureText(s).width>colW-150&&s.length>4)s=s.slice(0,-2);if(s!==t)s+='…';c.fillText(s,x+26,yy+84+i*38);
      c.fillStyle='#E7E8EA';c.textAlign='right';c.fillText(d.tiempos?`${x2.series}×${tDesc(x2.trab||60)}`:`${x2.series}×${x2.reps[0]}–${x2.reps[1]}`,x+colW-22,yy+84+i*38);c.textAlign='left'});
    if(d.ejs.length>7){c.fillStyle='#8D939B';c.fillText(`+${d.ejs.length-7} más`,x+26,yy+84+7*38)}
    yCol[col]=yy+alto+(d.ejs.length>7?38:0)+22;if(cols===2)col=1-col});
  firma(c,W,H);return cv;
}
async function tarjetaSesion(s){
  const {cv,c,W,H}=await lienzoBase();const [ra,ga,ba]=hexRgb(ap.color);
  c.font='800 24px Manrope, sans-serif';c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillText(new Date(s.fin).toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}).toUpperCase(),72,110);
  c.font='700 76px Cinzel, Georgia, serif';c.fillStyle='#F4ECDD';const nl=textoAjustado(c,s.diaNombre.toUpperCase(),72,196,W-144,84,2);
  let y=196+nl*84+30;
  const dur=Math.max(1,Math.round((s.fin-s.inicio)/60000)),ser=s.ejs.reduce((a,x)=>a+x.series.length,0);
  const cifras=[[dur+' min','duración'],[String(ser),'series'],[Math.round(s.volumen||0).toLocaleString('es-ES')+' kg','volumen'],[String(s.prs?.length||0),'récords']];
  const cw=(W-144-3*20)/4;cifras.forEach(([n,t],i)=>{const x=72+i*(cw+20);c.fillStyle='rgba(28,30,34,.88)';c.beginPath();c.roundRect?c.roundRect(x,y,cw,130,18):c.rect(x,y,cw,130);c.fill();
    c.font='800 38px Manrope, sans-serif';c.fillStyle='#E7E8EA';let tn=n;while(c.measureText(tn).width>cw-30&&tn.length>3)tn=tn.slice(0,-1);c.fillText(tn,x+20,y+64);c.font='600 22px Manrope, sans-serif';c.fillStyle='#8D939B';c.fillText(t,x+20,y+104)});
  y+=170;
  c.font='800 24px Manrope, sans-serif';c.fillStyle=`rgb(${ra},${ga},${ba})`;c.fillText('EJERCICIOS',72,y);y+=20;
  s.ejs.slice(0,9).forEach((x,i)=>{const e=CATID[x.id]||{n:x.id};const pr=(s.prs||[]).includes(x.id);const yy=y+i*72;
    c.fillStyle='rgba(28,30,34,.82)';c.beginPath();c.roundRect?c.roundRect(72,yy+12,W-144,60,14):c.rect(72,yy+12,W-144,60);c.fill();
    c.font='700 26px Manrope, sans-serif';c.fillStyle='#E7E8EA';let n=e.n;while(c.measureText(n).width>560&&n.length>4)n=n.slice(0,-2);c.fillText(n,96,yy+51);
    c.font='500 24px Manrope, sans-serif';c.fillStyle='#BCC0C6';c.textAlign='right';const best=x.series.reduce((a,z)=>(rm(z.kg,z.reps)||0)>(rm(a.kg,a.reps)||0)?z:a,x.series[0]);
    c.fillText((best.kg?fmtKg(best.kg)+' kg × ':'')+best.reps+(pr?'   PR':''),W-96,yy+51);c.textAlign='left';
    if(pr){c.fillStyle='#C9A96E';c.fillRect(72,yy+12,6,60)}});
  if(s.nota){c.font='italic 500 34px "Cormorant Garamond", Georgia, serif';c.fillStyle='#F4ECDD';textoAjustado(c,`“${s.nota}”`,72,H-190,W-144,40,2)}
  firma(c,W,H);return cv;
}
async function compartirImagen(cv,nombre){
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));
  const url=URL.createObjectURL(blob);
  const caja=abrirDialogo({titulo:'Tarjeta para compartir',ancho:'560px',cuerpo:`<img src="${url}" alt="Tarjeta de Nefralis para compartir" style="width:100%;border-radius:14px;border:1px solid var(--line)"><p class="nota">${descargas?'Descárgala y compártela donde quieras.':'Mantén pulsada la imagen (o clic derecho) para guardarla.'}</p>`,
    pie:descargas?`<button class="btn btn-pri btn-peq" type="button" id="dlImg">${svg('descargar',2)}Descargar PNG</button>`:''});
  const b=$('#dlImg',caja);if(b)b.onclick=async()=>{try{await descargas.save({filename:nombre,data:blob});toast('Imagen lista')}catch(e){if(e&&e.code!=='declined')toast('No se ha podido descargar aquí')}};
  dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
}
