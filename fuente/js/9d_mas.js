/* ═════════════ Series reales de la semana ═════════════ */
/* historial: series hechas por músculo en los últimos 7 días */
function seriesReales(ses){
  const desde=Date.now()-7*864e5,vol=Object.fromEntries(GRUPOS.map(g=>[g,0]));
  ses.filter(s=>s.fin>=desde).forEach(s=>s.ejs.forEach(x=>{const e=CATID[x.id];if(!e)return;Object.entries(credito(e)).forEach(([g,w])=>{if(g in vol)vol[g]+=x.series.length*w})}));
  const max=Math.max(12,...Object.values(vol));
  return `<section><span class="sub">Series esta semana</span>${mapaSVG({valores:valoresDeGrupos(vol,16)})}<div class="vol-lista">${GRUPOS.map(g=>`<div class="vol"><span>${g}</span><span class="pista"><span class="relleno" style="width:${vol[g]/max*100}%"></span></span><b>${fmt(vol[g],vol[g]%1?1:0)}</b></div>`).join('')}</div><p class="nota">Series registradas en los últimos 7 días, contadas igual que en el constructor.</p></section>`;
}
