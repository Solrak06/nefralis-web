/* ═════════════ v5.1 · Muelle: barra fija de accesos abajo a la derecha ═════════════
   Botones siempre visibles (no se despliegan). YouTube, TikTok y Google Play abren primero una
   vista previa dentro de la web; desde ahí se decide abrir la pestaña. El último es el asistente. */
const PLAY={url:'https://play.google.com/store/apps/details?id=com.carlosrodriguezromero.nefralis',publicada:false};   /* pon publicada:true cuando la ficha sea pública */
const IC_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.600 2.300c-.4.300-.6.800-.6 1.400v16.600c0 .6.2 1.100.6 1.400l9.300-9.700-9.300-9.700Zm10.700 8.300L5.700 1.800l11.300 6.500-2.700 2.300Zm0 2.800 2.700 2.300-11.300 6.500 8.600-8.800Zm4.100-4 3 1.700c.9.500.9 1.300 0 1.800l-3 1.700-3-3.100 3-2.100Z"/></svg>';
const MUELLE=(function(){
  const yt=REDES.find(r=>r.id==='youtube'),tk=REDES.find(r=>r.id==='tiktok'),ig=REDES.find(r=>r.id==='instagram');
  const tiras=(lista)=>`<div class="mp-tira">${lista.join('')}</div>`;
  const PANEL={
    youtube:()=>({marca:'YouTube',usuario:yt.u,ic:yt.ic,color:'#FF3D3D',txt:'Historias de quien volvió tras caer y cómo funciona la app por dentro.',sub:'Últimos vídeos del canal',
      cuerpo:tiras(VIDEOS.map(([id,t])=>`<a class="mp-v" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener" title="${esc(t)}"><img src="assets/videos/${id}.webp" alt="" loading="lazy"><i aria-hidden="true"></i><span>${esc(t)}</span></a>`)),
      boton:['Abrir YouTube',yt.url]}),
    tiktok:()=>({marca:'TikTok',usuario:tk.u,ic:tk.ic,color:'#25F4EE',txt:'«Documenting the journey while building a gym app. Don’t Be Afraid.»',sub:'Los vídeos de Nefralis',
      cuerpo:tiras(VIDEOS.map(([id,t])=>`<a class="mp-v" href="${tk.url}" target="_blank" rel="noopener" title="${esc(t)}"><img src="assets/videos/${id}.webp" alt="" loading="lazy"><i aria-hidden="true"></i><span>${esc(t)}</span></a>`)),
      boton:['Abrir TikTok',tk.url]}),
    instagram:()=>({marca:'Instagram',usuario:ig.u,ic:ig.ic,color:'#E1306C',txt:ig.d,sub:'',cuerpo:'',boton:['Abrir Instagram',ig.url]}),
    play:()=>({marca:'Google Play',usuario:'Nefralis para Android',ic:IC_PLAY,color:'#34D399',txt:'Registra cada serie, bate tus récords y sube los doce escalones, de Iniciado a Titán.',sub:'La app, por dentro',
      cuerpo:tiras(CAPTURAS.map((c,i)=>`<button type="button" class="mp-v cap" data-cap="${i}" title="${esc(c[1])}"><img src="assets/capturas/${c[0]}.webp" alt="" loading="lazy"></button>`)),
      boton:PLAY.publicada?['Abrir Google Play',PLAY.url]:null,
      nota:PLAY.publicada?'':'La ficha de Google Play todavía no es pública. El enlace de descarga está en la bio de nuestras redes.'})
  };
  const botones=[['youtube','YouTube',yt.ic],['tiktok','TikTok',tk.ic]];
  if(ig&&ig.url)botones.push(['instagram','Instagram',ig.ic]);
  botones.push(['play','Google Play',IC_PLAY]);
  const nav=document.createElement('nav');nav.className='muelle';nav.id='muelle';nav.setAttribute('aria-label','Redes, descarga y asistente');
  nav.innerHTML=botones.map(([id,n,ic])=>`<button type="button" class="mu-b" data-mu="${id}" aria-haspopup="dialog" aria-expanded="false" aria-label="${n}: vista previa" title="${n}">${ic}</button>`).join('')
    +`<span class="mu-sep" aria-hidden="true"></span><button type="button" class="mu-b mu-asis" data-asistente aria-label="Abrir el asistente de Nefralis" title="Asistente"><img src="assets/busto.webp" alt="" width="40" height="40"><i class="punto" aria-hidden="true"></i></button>`;
  const pop=document.createElement('section');pop.className='muelle-pop';pop.id='muellePop';pop.hidden=true;pop.setAttribute('role','dialog');pop.setAttribute('aria-labelledby','mpTit');
  document.body.append(pop,nav);
  let abierto='';
  function cierra(){if(!abierto)return;const b=$(`[data-mu="${abierto}"]`,nav);b&&b.setAttribute('aria-expanded','false');abierto='';pop.hidden=true}
  function abre(id){
    if(abierto===id)return cierra();
    cierra();const d=PANEL[id]();abierto=id;$(`[data-mu="${id}"]`,nav).setAttribute('aria-expanded','true');
    pop.style.setProperty('--mc',d.color);
    pop.innerHTML=`<header class="mp-cab"><span class="mp-ic">${d.ic}</span><div><b id="mpTit">${d.marca}</b><small>${esc(d.usuario)}</small></div><button type="button" class="icon-btn peq" id="mpX" aria-label="Cerrar la vista previa">${svg('cerrar',2)}</button></header>
      <p class="mp-txt">${d.txt}</p>${d.sub?`<span class="mp-sub">${d.sub}</span>`:''}${d.cuerpo}
      ${d.nota?`<p class="mp-nota">${d.nota}</p>`:''}
      <div class="mp-pie">${d.boton?`<a class="btn btn-pri" href="${d.boton[1]}" target="_blank" rel="noopener">${d.boton[0]} ${FLECHA_FUERA}</a>`:`<a class="btn btn-pri" href="#app" data-mp-cierra>Recorrer la app</a><button class="btn btn-sec" type="button" data-mu-ir="tiktok">Ver redes</button>`}</div>`;
    pop.hidden=false;$('#mpX',pop).onclick=()=>{cierra();$(`[data-mu="${id}"]`,nav).focus()};
    ASIS.cierra();
  }
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-mu]');if(b)abre(b.dataset.mu);else if(e.target.closest('[data-asistente]'))cierra()});
  pop.addEventListener('click',e=>{
    const c=e.target.closest('[data-cap]');if(c){const i=+c.dataset.cap,x=CAPTURAS[i];cierra();abrirDialogo({titulo:esc(x[1]+" · "+x[2]+" "+x[3]),ancho:'440px',cuerpo:`<img class="visor-cap" src="assets/capturas/${x[0]}.webp" alt="">`});return}
    const ir=e.target.closest('[data-mu-ir]');if(ir){abierto='';abre(ir.dataset.muIr);return}
    if(e.target.closest('[data-mp-cierra]'))cierra()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&abierto&&!dlg.open)cierra()});
  document.addEventListener('pointerdown',e=>{if(abierto&&!pop.contains(e.target)&&!nav.contains(e.target))cierra()});
  return {abre,cierra};
})();
