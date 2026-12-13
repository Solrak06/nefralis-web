/* ═════════════ Comparar dos ejercicios ═════════════ */
function compararEjercicios(idA,idB){
  const A=CATID[idA],B=idB&&CATID[idB];
  const col=e=>{if(!e)return '<div class="cmp-col vacia"><p class="tenue">Elige el segundo ejercicio.</p><button class="btn btn-sec btn-peq" type="button" data-cmp-elegir>Elegir ejercicio</button></div>';
    const u=umbrales10(E.perfil.sexo==='f'?e.w:e.h),pc=E.perfil.peso||75,m=mejor1RM(e.id),cred=credito(e);
    const nv=m&&u&&e.u==='RATIO_PESO_CORPORAL'?nivelDe(e,m):-1;
    return `<div class="cmp-col"><img src="${icono(e.m)}" alt=""><h3>${esc(e.n)}</h3>
      <dl><dt>Músculo</dt><dd>${esc(e.m)}</dd><dt>Trabaja</dt><dd>${Object.entries(cred).map(([g,w])=>`${g}${w<1?' (ayuda)':''}`).join(', ')||'—'}</dd>
      <dt>Material</dt><dd>${MATERIAL[e.eq]||'—'}</dd><dt>Tipo</dt><dd>${TIPO_TXT[e.t]||'—'}</dd>
      <dt>Movimiento</dt><dd>${FAMILIA_TXT[e.f]||'—'}</dd>
      <dt>Ficha técnica</dt><dd>${fichaTecnica(e)?'Sí':'No'}</dd>
      ${u&&e.u==='RATIO_PESO_CORPORAL'?`<dt>Intermedio con tu peso</dt><dd class="num">${fmt(u[5]*pc,0)} kg</dd><dt>Élite con tu peso</dt><dd class="num">${fmt(u[8]*pc,0)} kg</dd>`:''}
      <dt>Tu mejor 1RM</dt><dd class="num">${m?fmt(m)+' kg':'Sin registros'}</dd>${nv>=0?`<dt>Tu nivel</dt><dd>${NIVELES10[nv]}</dd>`:''}</dl>
      <button class="link-btn" type="button" data-cmp-ficha="${e.id}">Ver ficha</button></div>`};
  const c=abrirDialogo({titulo:'Comparar ejercicios',ancho:'820px',cuerpo:`<div class="cmp-grid">${col(A)}<div class="cmp-vs">VS</div>${col(B)}</div>
    ${A&&B&&A.f===B.f?'<p class="nota">Son del mismo patrón de movimiento: puedes cambiar uno por otro en tu rutina sin descompensarla.</p>':A&&B?'<p class="nota">Son de patrones distintos: no son intercambiables, se complementan.</p>':''}`});
  c.onclick=e=>{const f=e.target.closest('[data-cmp-ficha]');if(f){abrirFicha(f.dataset.cmpFicha);return}
    if(e.target.closest('[data-cmp-elegir]'))elegirEjercicio({titulo:'Comparar con…',cfg:null,base:A,alElegir:x=>compararEjercicios(idA,x.id)})};
}
