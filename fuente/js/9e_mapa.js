/* ═════════════ v11 · Mapa muscular: la estatua que se ilumina ═════════════
   Una estatua apagada (frente y espalda) y, encima, un recorte encendido por músculo (assets/cuerpo/, los genera
   herramientas/cuerpo.py; las zonas están en 5c_cuerpo.js). La luz es la opacidad del recorte: lo que eliges, o cuánto lo trabajas. */
const CARA_DE=m=>CUERPO.frente[m]?'frente':CUERPO.espalda[m]?'espalda':'';
/* una cara. t: 'g' (sala de Ejercicios) o 'p' (mapas pequeños). Los recortes apagados se piden cuando hacen falta (encenderMapa). */
function estatua(cara,{valores={},sel='',t='p',toca=true}={}){
  const ruta=n=>`assets/cuerpo/${t}/${n}.webp`;
  return `<svg class="estatua" viewBox="0 0 1024 1536" data-cara="${cara}" role="group" aria-label="${cara==='frente'?'De frente':'De espaldas'}"><image href="${ruta(cara)}" width="1024" height="1536"/>${Object.entries(CUERPO[cara]).map(([m,[zonas,luces]])=>{
    const v=valores[m]||0,on=sel===m,ver=on||v>0;
    return `<g class="mu${on?' on':''}" data-musculo="${m}"${toca?` role="button" tabindex="0" aria-label="${m}${v?': '+Math.round(v*100)+' %':''}"`:''} style="--v:${v.toFixed(2)}">${luces.map(([n,x,y,w,h])=>`<image ${ver?'':'data-'}href="${ruta(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}${toca?zonas.map(p=>`<polygon points="${p}"/>`).join('')+`<title>${m}</title>`:''}</g>`}).join('')}</svg>`;
}
const encenderMapa=raiz=>raiz.querySelectorAll('image[data-href]').forEach(i=>{i.setAttribute('href',i.dataset.href);i.removeAttribute('data-href')});
/* grupos de volumen → zonas del mapa */
const ZONAS_DE_GRUPO={'Pecho':['Pecho'],'Espalda':['Espalda','Dorsales','Trapecio','Lumbar'],'Hombros':['Hombros'],'Bíceps':['Bíceps','Antebrazos'],'Tríceps':['Tríceps'],'Cuádriceps':['Cuádriceps'],'Femoral':['Femoral'],'Glúteos':['Glúteos','Abductores','Aductores'],'Gemelos':['Gemelos'],'Abdominales':['Abdominales']};
/* las dos caras juntas: mapaSVG({valores:{músculo:0..1}, sel}) */
function mapaSVG({valores={},sel='',titulo='Mapa muscular'}={}){
  return `<div class="mapa-musc" role="img" aria-label="${titulo}">${['frente','espalda'].map(c=>estatua(c,{valores,sel,toca:false})).join('')}</div>`;
}
/* de series por grupo a intensidad 0..1 por zona */
function valoresDeGrupos(vol,ref){const v={};Object.entries(vol).forEach(([g,n])=>{(ZONAS_DE_GRUPO[g]||[]).forEach(z=>{v[z]=Math.max(v[z]||0,Math.min(1,n/(ref||16)))})});return v}
function enlazarMapa(raiz,alPulsar){
  raiz.addEventListener('click',e=>{const z=e.target.closest('[data-musculo]');if(z)alPulsar(z.dataset.musculo)});
  raiz.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const z=e.target.closest('g[data-musculo]');if(z){e.preventDefault();alPulsar(z.dataset.musculo)}});
}
