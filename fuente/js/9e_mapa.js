/* ═════════════ Mapa muscular (frente y espalda) ═════════════
   Figura estilizada con zonas pulsables. Cada zona es un músculo del catálogo;
   el color indica intensidad (series) o selección. */
const ZONAS_F=[ // [músculo, forma]
 ['Cuello','<rect x="92" y="50" width="16" height="13" rx="4"/>'],
 ['Trapecio','<path d="M91 58 70 70 92 67Z"/><path d="M109 58 130 70 108 67Z"/>'],
 ['Hombros','<ellipse cx="65" cy="80" rx="13" ry="14"/><ellipse cx="135" cy="80" rx="13" ry="14"/>'],
 ['Pecho','<path d="M80 74c-10 2-15 12-13 22 3 10 13 13 23 9l9-4V77c-6-3-12-4-19-3Z"/><path d="M120 74c10 2 15 12 13 22-3 10-13 13-23 9l-9-4V77c6-3 12-4 19-3Z"/>'],
 ['Bíceps','<ellipse cx="57" cy="113" rx="8" ry="18" transform="rotate(8 57 113)"/><ellipse cx="143" cy="113" rx="8" ry="18" transform="rotate(-8 143 113)"/>'],
 ['Antebrazos','<ellipse cx="50" cy="152" rx="7" ry="21" transform="rotate(10 50 152)"/><ellipse cx="150" cy="152" rx="7" ry="21" transform="rotate(-10 150 152)"/>'],
 ['Abdominales','<rect x="88" y="108" width="24" height="60" rx="9"/><ellipse cx="77" cy="138" rx="7" ry="21"/><ellipse cx="123" cy="138" rx="7" ry="21"/>'],
 ['Abductores','<ellipse cx="72" cy="182" rx="8" ry="13"/><ellipse cx="128" cy="182" rx="8" ry="13"/>'],
 ['Aductores','<ellipse cx="93" cy="205" rx="6" ry="20"/><ellipse cx="107" cy="205" rx="6" ry="20"/>'],
 ['Cuádriceps','<ellipse cx="80" cy="222" rx="13" ry="35"/><ellipse cx="120" cy="222" rx="13" ry="35"/>'],
 ['Gemelos','<ellipse cx="80" cy="300" rx="8" ry="25"/><ellipse cx="120" cy="300" rx="8" ry="25"/>']
];
const ZONAS_E=[
 ['Cuello','<rect x="92" y="50" width="16" height="13" rx="4"/>'],
 ['Trapecio','<path d="M100 56 72 72 100 108 128 72Z"/>'],
 ['Hombros','<ellipse cx="65" cy="80" rx="13" ry="14"/><ellipse cx="135" cy="80" rx="13" ry="14"/>'],
 ['Espalda','<ellipse cx="84" cy="96" rx="9" ry="13"/><ellipse cx="116" cy="96" rx="9" ry="13"/>'],
 ['Dorsales','<path d="M74 98c-2 18 4 38 16 52l6-34c-6-7-14-14-22-18Z"/><path d="M126 98c2 18-4 38-16 52l-6-34c6-7 14-14 22-18Z"/>'],
 ['Lumbar','<rect x="89" y="128" width="22" height="36" rx="8"/>'],
 ['Tríceps','<ellipse cx="57" cy="112" rx="8" ry="18" transform="rotate(8 57 112)"/><ellipse cx="143" cy="112" rx="8" ry="18" transform="rotate(-8 143 112)"/>'],
 ['Antebrazos','<ellipse cx="50" cy="152" rx="7" ry="21" transform="rotate(10 50 152)"/><ellipse cx="150" cy="152" rx="7" ry="21" transform="rotate(-10 150 152)"/>'],
 ['Glúteos','<ellipse cx="86" cy="184" rx="15" ry="16"/><ellipse cx="114" cy="184" rx="15" ry="16"/>'],
 ['Femoral','<ellipse cx="81" cy="230" rx="12" ry="31"/><ellipse cx="119" cy="230" rx="12" ry="31"/>'],
 ['Gemelos','<ellipse cx="80" cy="298" rx="10" ry="25"/><ellipse cx="120" cy="298" rx="10" ry="25"/>']
];
const SILUETA='<circle cx="100" cy="32" r="17"/><path d="M80 60h40c12 0 22 6 26 16l10 34 6 44 2 22-10 2-8-36-8-30 2 38-4 30 6 42 2 50-4 34h-14l-2-36-6-52-4-28-4 28-6 52-2 36H82l-4-34 2-50 6-42-4-30 2-38-8 30-8 36-10-2 2-22 6-44 10-34c4-10 14-16 26-16Z"/>';
/* grupos de volumen → zonas del mapa */
const ZONAS_DE_GRUPO={'Pecho':['Pecho'],'Espalda':['Espalda','Dorsales','Trapecio','Lumbar'],'Hombros':['Hombros'],'Bíceps':['Bíceps','Antebrazos'],'Tríceps':['Tríceps'],'Cuádriceps':['Cuádriceps'],'Femoral':['Femoral'],'Glúteos':['Glúteos','Abductores','Aductores'],'Gemelos':['Gemelos'],'Abdominales':['Abdominales']};
/* mapaSVG({valores:{músculo:0..1}, sel, clic}) */
function mapaSVG({valores={},sel='',titulo='Mapa muscular',leyenda=''}={}){
  const zona=(m,forma)=>{const v=valores[m]||0;const on=sel===m;
    return `<g class="zona${on?' sel':''}" data-musculo="${m}" role="button" tabindex="0" aria-label="${m}${v?': '+Math.round(v*100)+' %':''}" style="--v:${v.toFixed(3)}"><title>${m}</title>${forma}</g>`};
  return `<div class="mapa-musc" aria-label="${titulo}">
    <svg viewBox="0 0 200 340" class="figura"><text x="100" y="12" text-anchor="middle" class="etq-vista">FRENTE</text><g class="silueta">${SILUETA}</g>${ZONAS_F.map(([m,f])=>zona(m,f)).join('')}</svg>
    <svg viewBox="0 0 200 340" class="figura"><text x="100" y="12" text-anchor="middle" class="etq-vista">ESPALDA</text><g class="silueta">${SILUETA}</g>${ZONAS_E.map(([m,f])=>zona(m,f)).join('')}</svg>
    ${leyenda?`<p class="nota mapa-ley">${leyenda}</p>`:''}</div>`;
}
/* de series por grupo a intensidad 0..1 por zona */
function valoresDeGrupos(vol,ref){const v={};Object.entries(vol).forEach(([g,n])=>{(ZONAS_DE_GRUPO[g]||[]).forEach(z=>{v[z]=Math.max(v[z]||0,Math.min(1,n/(ref||16)))})});return v}
function enlazarMapa(raiz,alPulsar){
  raiz.addEventListener('click',e=>{const z=e.target.closest('[data-musculo]');if(z)alPulsar(z.dataset.musculo)});
  raiz.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const z=e.target.closest('[data-musculo]');if(z){e.preventDefault();alPulsar(z.dataset.musculo)}});
}
