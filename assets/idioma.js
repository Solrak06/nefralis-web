/* v9.3 · Idioma de la página, antes de pintarla (páginas sueltas: su CSP no admite código en línea; la portada lo lleva en línea).
   ?lang=xx, lo elegido antes o el idioma del navegador. Fuera del español, la página espera oculta (máx. 2,5 s) a su diccionario. */
(()=>{const L=["es","en","pt","fr","it","de"],h=document.documentElement;let l=new URLSearchParams(location.search).get("lang");
try{if(L.includes(l))localStorage.setItem("nef_idioma",l);else l=localStorage.getItem("nef_idioma")}catch(e){}
if(!L.includes(l)){l="es";for(const x of navigator.languages||[navigator.language]){const c=(x||"").slice(0,2).toLowerCase();if(L.includes(c)){l=c;break}}}
window.__NEF_LANG=l;window.__NEF_I18NV=(document.currentScript&&document.currentScript.dataset.v)||"";h.lang=l;if(l!=="es")h.classList.add("i18n-espera")})();
