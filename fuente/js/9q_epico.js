/* ═════════════ v5.0 · Redes, escalones y descargas ═════════════ */

/* Redes de Nefralis. Un perfil sin `url` se enseña como «Próximamente». */
const REDES=[
 {id:'youtube',n:'YouTube',u:'@nefralisapp',url:'https://www.youtube.com/@nefralisapp',d:'Historias de quien volvió tras caer y cómo funciona la app por dentro.',
  ic:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.500 0-9.400.6A3 3 0 0 0 .5 6.200C0 8.100 0 12 0 12s0 3.900.5 5.800a3 3 0 0 0 2.100 2.100c1.900.6 9.400.6 9.400.6s7.500 0 9.400-.6a3 3 0 0 0 2.100-2.100C24 15.900 24 12 24 12s0-3.900-.5-5.800ZM9.500 15.600V8.400l6.300 3.600-6.300 3.600Z"/></svg>'},
 {id:'tiktok',n:'TikTok',u:'@nefralis',url:'https://www.tiktok.com/@nefralis',d:'El viaje de construir una app de gimnasio, documentado. Don’t Be Afraid.',
  ic:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.500 0c1.300 0 2.600 0 3.900 0 .1 1.500.6 3.100 1.800 4.200 1.100 1.100 2.700 1.600 4.200 1.800v4c-1.400 0-2.900-.3-4.200-1-.6-.3-1.100-.6-1.600-.9 0 2.900 0 5.800 0 8.700-.1 1.400-.5 2.800-1.400 3.900-1.300 1.900-3.600 3.200-5.900 3.200-1.400.1-2.900-.3-4.100-1-2-1.200-3.400-3.400-3.600-5.700 0-.5 0-1 0-1.500.2-1.900 1.100-3.700 2.600-5 1.700-1.400 4-2.100 6.100-1.700 0 1.500 0 3 0 4.400-1-.3-2.100-.2-3 .4-.6.4-1.100 1-1.400 1.700-.2.5-.1 1.100-.1 1.600.2 1.600 1.800 3 3.500 2.900 1.100 0 2.200-.7 2.800-1.600.2-.3.4-.7.4-1.100.1-1.800.1-3.600.1-5.400 0-4 0-8 0-12Z"/></svg>'},
 {id:'instagram',n:'Instagram',u:'',url:'',d:'Los mismos vídeos y el día a día de la marca.',
  ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.700" r=".6" fill="currentColor"/></svg>'}
];
/* Últimos vídeos del canal (títulos y miniaturas reales; se actualizan a mano al publicar) */
const VIDEOS=[
 ['3LiOgs59EbY','Entrenar solo está bien'],
 ['DrvyXCsBZWg','80 entrenos. Una sola leyenda'],
 ['M-5IgXTbHy4','El hombre que vuelve tras su derrota'],
 ['HyiFwW882Ug','Motivación vs Disciplina vs Obsesión'],
 ['Uo8o2vQfDro','¿En qué escalón estás tú?']
];
const FLECHA_FUERA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

/* la vista de la cuenta existe desde esta versión */
VISTAS.push('cuenta');

/* ───────── redes ───────── */
(function(){
  $$('[data-redes="iconos"]').forEach(c=>{c.innerHTML=REDES.filter(r=>r.url).map(r=>`<a class="red-ic" data-red="${r.id}" href="${r.url}" target="_blank" rel="noopener" aria-label="${r.n} de Nefralis (${r.u})" title="${r.n} · ${r.u}">${r.ic}</a>`).join('')});
  $$('[data-redes="texto"]').forEach(c=>{c.innerHTML=REDES.filter(r=>r.url).map(r=>`<a class="enlace" href="${r.url}" target="_blank" rel="noopener">${r.n}, ${r.u}</a>`).join(' ')});
  const v=$('#videos');if(v)v.innerHTML=VIDEOS.map(([id,t],i)=>`<a class="video-t" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener" aria-label="Ver en YouTube: ${esc(t)}"><img src="assets/videos/${id}.webp" alt="" loading="lazy" width="360" height="640"><span>${esc(t)}</span></a>`).join('');
})();

$('#pieBuscar')&&($('#pieBuscar').onclick=()=>abrirBuscador());

/* ───────── los doce escalones (LigaNefralis.kt) ───────── */
const ESCALONES=[['iniciado','Iniciado'],['aprendiz','Aprendiz'],['discipulo','Discípulo'],['hoplita','Hoplita'],['legionario','Legionario'],['centurion','Centurión'],['gladiador','Gladiador'],['espartano','Espartano'],['pretoriano','Pretoriano'],['heroe','Héroe'],['semidios','Semidiós'],['titan','Titán']];

/* ───────── descargas de verdad fuera del visor de Claude ───────── */
{const _of=ofrecerArchivo;ofrecerArchivo=async function(nombre,texto,tipo){
  if(descargas)return _of(nombre,texto,tipo);
  try{const url=URL.createObjectURL(new Blob([texto],{type:tipo||'text/plain'}));const a=document.createElement('a');a.href=url;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Descargado: '+nombre)}
  catch(e){_of(nombre,texto,tipo)}}}
