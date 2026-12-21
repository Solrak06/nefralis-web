/* El umbral: decide, antes de pintar nada, si esta visita ve la intro. Va en la cabecera (lo mete construir.py).
   Se ve una vez por sesión y solo al entrar por la portada. ?intro la fuerza y ?sinintro la quita. */
(function(){
  var d=document,h=d.documentElement,q=location.search,fuerza=/[?&]intro\b/.test(q),c=navigator.connection||{},
    lee=function(k){try{return sessionStorage.getItem(k)}catch(e){return '1'}};
  /* v10: la portada ya se enciende sola con el busto; la intro en 3D solo se ve si se pide con ?intro */
  if(!fuerza)return;
  if(/[?&]sinintro\b/.test(q)||!('WebGL2RenderingContext' in window)||!window.createImageBitmap||!window.Promise)return;
  if(!fuerza){
    var quieto=false;try{quieto=localStorage.getItem('nef_quieto')==='true'}catch(e){}
    if((location.hash&&location.hash!=='#inicio')||lee('nef_umbral')||quieto||navigator.webdriver||c.saveData||/2g|3g/.test(c.effectiveType||'')||(navigator.deviceMemory||8)<3
      ||matchMedia('(prefers-reduced-motion: reduce)').matches||/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent))return;
  }
  try{sessionStorage.setItem('nef_umbral','1')}catch(e){}
  h.classList.add('con-umbral','umbral','umbral-tapa');
  var B='assets/intro/',V='%VERSION%',U=window.__umbral={viva:false,abierta:false,img:{}},vigila=0;
  ['contornos','volumen'].forEach(function(n){(U.img[n]=fetch(B+n+'.webp'+V)).catch(function(){})});
  var s=d.createElement('script');s.src=B+'intro.js'+V;s.async=true;s.onerror=function(){U.fuera('red')};d.head.appendChild(s);
  U.paso=function(k){
    h.classList.add(k);
    if(k==='umbral-destapa')h.classList.remove('umbral-tapa');
    if(k==='umbral-abre')suelta();
    d.dispatchEvent(new Event('nefralis:umbral'));   /* el vídeo y las partículas de la portada se paran o siguen */
  };
  /* Salir: al acabar, al saltarla o si algo falla. Deja la página como si nada. */
  U.fuera=function(porque){
    if(U.abierta)return;U.abierta=true;clearTimeout(vigila);suelta();
    U.paso('umbral-destapa');U.paso('umbral-entra');U.paso('umbral-posa');
    var o=d.getElementById('umbral'),acaba=function(){o&&o.remove();h.classList.remove('umbral','umbral-viva','umbral-destapa','umbral-abre','umbral-va');d.dispatchEvent(new CustomEvent('nefralis:intro-fin',{detail:porque}))};
    if(porque==='fin'||!o)acaba();else{h.classList.add('umbral-va');setTimeout(acaba,480)}
  };
  var salta=function(e){
    if(e.type==='keydown'&&(/^(Shift|Control|Alt|Meta|Tab|F\d+)$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey))return;
    if(e.type==='keydown'&&/^( |Enter|Escape|Arrow|Page)/.test(e.key))e.preventDefault();
    U.fuera('salta')},
    oye=['pointerdown','keydown','wheel','touchmove'];
  function suelta(){oye.forEach(function(t){removeEventListener(t,salta,true)})}
  oye.forEach(function(t){addEventListener(t,salta,{capture:true,passive:t!=='keydown'})});
  /* si la intro no ha arrancado a tiempo, o se atasca, la página se abre igual */
  var arma=function(){
    if(d.hidden){d.addEventListener('visibilitychange',arma,{once:true});return}
    vigila=setTimeout(function(){if(U.viva)vigila=setTimeout(function(){if(!U.quieta)U.fuera('atasco')},9000);else U.fuera('tarde')},6000);
  };arma();
  d.addEventListener('visibilitychange',function(){if(d.hidden&&U.viva)U.fuera('oculta')});
})();
