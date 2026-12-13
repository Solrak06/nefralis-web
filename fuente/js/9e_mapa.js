/* ═════════════ Mapa muscular (frente y espalda) ═════════════
   Figura estilizada con zonas pulsables. Cada zona es un músculo del catálogo;
   el color indica intensidad (series) o selección. */
/* v5.1 · La figura es una estatua de mármol: se dibuja solo la mitad izquierda y se refleja.
   Cada zona: [músculo, forma, central]. «central» = no se refleja (ya está entera). */
const ZONAS_F=[
 ['Cuello','<path d="M93.500 50.500h13V60h-13z"/>',1],
 ['Trapecio','<path d="M93 57.500C88 62 79 64.500 72 67l20.500 1.500z"/>'],
 ['Hombros','<path d="M70 67c-10 2-17 9-18 19 0 7 3 12 7 14 5-4 9-12 11-20 1-5 2-9 0-13z"/>'],
 ['Pecho','<path d="M74.500 70.500H98.500v29c-8 4.500-20 3.500-27-3.500-2-8-1-18 3-25.500z"/>'],
 ['Bíceps','<path d="M53 92c-3 10-5 20-6 28 3 6 9 6 13 0 2-8 2-16 0-20-3-1-5-4-7-8z"/>'],
 ['Antebrazos','<path d="M46 124c-3 12-6 26-9 52 3 4 8 4 11 0 2-14 7-30 10-50-4 4-9 3-12-2z"/>'],
 ['Abdominales','<path d="M88 106h10v13H88zM88 122h10v13H88zM88.500 138H98v13h-9.500zM90 154h8v20c-4-2-7-8-8-20zM72 104c0 16 0 36-1 54 5 2 11 0 14-4v-46c-5 0-9-1-13-4z"/>'],
 ['Abductores','<path d="M68 164c-2 12-3 24-3 34 5-2 9-10 11-20 0-6-3-11-8-14z"/>'],
 ['Aductores','<path d="M99.500 202c-3 10-6 26-7.500 42 4-4 7-18 7.500-30z"/>'],
 ['Cuádriceps','<path d="M78 180c-6 16-12 34-12 52 1 16 4 26 8 32 8-2 15-10 16-20 2-18 2-40-2-58-3-4-6-6-10-6z"/>'],
 ['Gemelos','<path d="M70 276c-2 12-2 24 1 36 5 4 11 0 15-8 2-10 2-20 0-30-6 4-11 4-16 2z"/>']
];
const ZONAS_E=[
 ['Cuello','<path d="M93.500 50.500h13V57h-13z"/>',1],
 ['Trapecio','<path d="M100 54l-7 4c-7 5-15 8-21 9 12 5 22 21 28 43z"/>'],
 ['Hombros','<path d="M70 67c-10 2-17 9-18 19 0 7 3 12 7 14 5-4 9-12 11-20 1-5 2-9 0-13z"/>'],
 ['Espalda','<path d="M72 71c8 4 18 14 23.500 29L84 104c-6-6-11-14-14-22z"/>'],
 ['Dorsales','<path d="M70 87c6 10 16 18 27 20 1 17-2 33-6 45-10-6-20-20-23-40-1-10 0-18 2-25z"/>'],
 ['Lumbar','<path d="M93 128h14v35c-4.500 3.500-9.500 3.500-14 0z"/>',1],
 ['Tríceps','<path d="M53 92c-3 10-5 20-6 28 3 6 9 6 13 0 2-8 2-16 0-20-3-1-5-4-7-8z"/>'],
 ['Antebrazos','<path d="M46 124c-3 12-6 26-9 52 3 4 8 4 11 0 2-14 7-30 10-50-4 4-9 3-12-2z"/>'],
 ['Glúteos','<path d="M70 166c-2 12-2 24 2 32 8 6 20 4 27-2v-26c-9-6-21-7-29-4z"/>'],
 ['Femoral','<path d="M70 204c-4 16-4 36 0 58 8 4 16 0 20-8 2-16 3-34 2-48-8 2-16 1-22-2z"/>'],
 ['Gemelos','<path d="M69 274c-4 14-3 28 2 40 6 4 13 0 17-10 2-12 2-22 0-32-6 5-13 5-19 2z"/>']
];
/* media silueta (izquierda del espectador) y sus detalles de cincel */
const MEDIA='M100 16c-9 0-15 7-15 17 0 8 3 14 8 18v7c-5 4-15 6-23 9-10 2-17 9-18 19-1 10-3 18-5 28-2 12-5 22-7 34-2 12-4 22-5 32-1 8 1 15 6 15s7-6 7-13c2-12 6-24 8-36 2-12 5-22 7-34 1 10 3 24 5 38 1 10 0 20-1 30-2 16-3 32-2 50 1 16 3 28 5 38-3 12-3 26 0 40 2 12 4 22 4 30l-6 6v4h24v-6c-2-12-2-24-1-36 1-14 0-26-1-36 2-20 5-46 10-70z';
const CINCEL_F='<path d="M100 70v36M100 106v70M74 70c8-2 16-2 24 0M85 108v46M70 268c4 4 12 4 18 0M72 264c2-3 6-5 9-5s6 2 8 5"/>';
const CINCEL_E='<path d="M100 58v106M70 268c4 4 12 4 18 0M99 170v28M72 199c8 5 19 4 27-2"/>';
const LAUREL=[[-78,86.300,31.500],[-60,87.300,26.800],[-42,89.800,22.900],[-22,93.300,20.300],[-6,97.300,19.200]].map(([g,x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.100" ry="1.250" transform="rotate(${g} ${x} ${y})"/>`).join('');
const CARA='<path d="M92 34c2-1.500 4-1.500 6 0M100 33v8l-2 1.500M94.500 46c3 1.500 8 1.500 11 0" /><path d="M86 28c2-5 6-8 10-8M88 31c1-3 3-5 6-6" opacity=".6"/>';
const NUCA='<path d="M88 26c3-4 7-6 12-6M87 32c3-5 8-7 13-7M88 38c3-4 7-5 12-5M90 44c3-3 6-4 10-4" opacity=".7"/>';
const PEDESTAL='<g class="pedestal"><path d="M52 352h96v6H52z"/><path d="M44 358h112v10H44z"/><path class="greca" d="M50 365.500v-4h5v2.500h-2.500M60 365.500v-4h5v2.500h-2.500M70 365.500v-4h5v2.500h-2.500M80 365.500v-4h5v2.500h-2.500M90 365.500v-4h5v2.500h-2.500M100 365.500v-4h5v2.500h-2.500M110 365.500v-4h5v2.500h-2.500M120 365.500v-4h5v2.500h-2.500M130 365.500v-4h5v2.500h-2.500M140 365.500v-4h5v2.500h-2.500"/></g>';
const ESPEJO='transform="matrix(-1 0 0 1 200 0)"';
let nMapa=0;
function estatua(cara,zonas,vista,zona){
  const id='mm'+(++nMapa),cincel=cara?CINCEL_F:CINCEL_E;
  return `<svg viewBox="0 0 200 372" class="figura"><defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9E3D4"/><stop offset=".5" stop-color="#C3BDAF"/><stop offset="1" stop-color="#8C877C"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <clipPath id="${id}c"><path d="${MEDIA}"/><path d="${MEDIA}" ${ESPEJO}/></clipPath>
      <filter id="${id}v" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="${cara?7:19}"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .1  0 0 0 0 .08  0 0 0 -3.2 1.55"/></filter></defs>
    <text x="100" y="9" text-anchor="middle" class="etq-vista">${vista}</text>
    <ellipse class="sombra-suelo" cx="100" cy="352" rx="46" ry="5"/>${PEDESTAL}
    <g class="silueta" style="fill:url(#${id})"><path d="${MEDIA}"/><path d="${MEDIA}" ${ESPEJO}/></g>
    <g class="volumen" style="fill:url(#${id}s)"><path d="${MEDIA}"/><path d="${MEDIA}" ${ESPEJO}/></g>
    <rect class="vetas" x="30" y="14" width="140" height="340" clip-path="url(#${id}c)" filter="url(#${id}v)"/>
    <g class="cincel">${cincel}<g ${ESPEJO}>${cincel}</g>${cara?CARA:NUCA+`<g ${ESPEJO}>${NUCA}</g>`}</g>
    ${zonas.map(([m,f,c])=>zona(m,c?f:f+`<g ${ESPEJO}>${f}</g>`)).join('')}
    <g class="laurel">${LAUREL}<g ${ESPEJO}>${LAUREL}</g></g></svg>`;
}
/* grupos de volumen → zonas del mapa */
const ZONAS_DE_GRUPO={'Pecho':['Pecho'],'Espalda':['Espalda','Dorsales','Trapecio','Lumbar'],'Hombros':['Hombros'],'Bíceps':['Bíceps','Antebrazos'],'Tríceps':['Tríceps'],'Cuádriceps':['Cuádriceps'],'Femoral':['Femoral'],'Glúteos':['Glúteos','Abductores','Aductores'],'Gemelos':['Gemelos'],'Abdominales':['Abdominales']};
/* mapaSVG({valores:{músculo:0..1}, sel, clic}) */
function mapaSVG({valores={},sel='',titulo='Mapa muscular',leyenda=''}={}){
  const zona=(m,forma)=>{const v=valores[m]||0;const on=sel===m;
    return `<g class="zona${on?' sel':''}" data-musculo="${m}" role="button" tabindex="0" aria-label="${m}${v?': '+Math.round(v*100)+' %':''}" style="--v:${v.toFixed(3)}"><title>${m}</title>${forma}</g>`};
  return `<div class="mapa-musc" aria-label="${titulo}">
    ${estatua(true,ZONAS_F,'FRENTE',zona)}${estatua(false,ZONAS_E,'ESPALDA',zona)}
    ${leyenda?`<p class="nota mapa-ley">${leyenda}</p>`:''}</div>`;
}
/* de series por grupo a intensidad 0..1 por zona */
function valoresDeGrupos(vol,ref){const v={};Object.entries(vol).forEach(([g,n])=>{(ZONAS_DE_GRUPO[g]||[]).forEach(z=>{v[z]=Math.max(v[z]||0,Math.min(1,n/(ref||16)))})});return v}
function enlazarMapa(raiz,alPulsar){
  raiz.addEventListener('click',e=>{const z=e.target.closest('[data-musculo]');if(z)alPulsar(z.dataset.musculo)});
  raiz.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const z=e.target.closest('[data-musculo]');if(z){e.preventDefault();alPulsar(z.dataset.musculo)}});
}
