/* ═════════════ v10 · ¿En qué escalón estás? ═════════════
   Con la misma fórmula (media de Epley y Brzycki) y los mismos umbrales que la app: enciende tu escalón en el friso. */
(function(){
  const f=$('#escFrase'),friso=$('#esc12'),res=$('#escRes');if(!f||!friso)return;
  // en el móvil se desliza: que también se pueda con el teclado
  if(friso.scrollWidth>friso.clientWidth+4)friso.tabIndex=0;
  const N=[...friso.children].map(li=>li.querySelector('b').textContent),I={s:$('#esSexo'),w:$('#esPeso'),k:$('#esKg'),r:$('#esReps'),e:$('#esEj')};
  const p=E.perfil||{};if(E.flags&&E.flags.perfil&&p.peso){I.w.value=p.peso;I.s.value=p.sexo==='f'?'f':'m'}
  const ancho=()=>CSS.supports('field-sizing','content')||[I.w,I.k,I.r].forEach(i=>i.style.width=Math.max(2,i.value.length+.6)+'ch');
  let antes=-1;
  function pinta(mueve){
    ancho();const w=+I.w.value,k=+I.k.value,r=+I.r.value,u=umbrales12({id:I.e.value,u:'RATIO_PESO_CORPORAL'},I.s.value,w),max=w>=35&&w<=220&&k>0&&k<=500?rm(k,r):null;
    if(!u||!max){friso.querySelectorAll('.tuyo').forEach(x=>{x.classList.remove('tuyo');x.removeAttribute('aria-current')});antes=-1;res.innerHTML='<span>Escribe tu peso, los kilos y de 1 a 12 repeticiones.</span>';return}
    const n=u.filter(x=>max>=x).length-1,li=friso.children[n];
    if(n!==antes){friso.querySelectorAll('.tuyo').forEach(x=>{x.classList.remove('tuyo');x.removeAttribute('aria-current')});li.classList.add('tuyo');li.setAttribute('aria-current','true');
      if(friso.scrollWidth>friso.clientWidth+4)friso.scrollTo({left:li.offsetLeft-(friso.clientWidth-li.offsetWidth)/2,behavior:mueve&&!reducido?'smooth':'auto'});antes=n}
    res.innerHTML=`<span><b class="tu">${N[n]}</b></span> <span><i>Tu máximo ronda los</i> <b>${fmtKg(Math.round(max*2)/2)} kg</b></span>`+(u[n+1]?` <span><b>${N[n+1]}</b> <i>empieza en</i> <b>${fmtKg(u[n+1])} kg</b></span>`:'');
  }
  f.addEventListener('input',()=>pinta(true));pinta(false);
  const _i=alEntrar.inicio;alEntrar.inicio=()=>{_i&&_i();antes=-1;pinta(false)};
  document.querySelector('.pie').addEventListener('click',e=>{const b=e.target.closest('[data-mas]');if(b)accionMas(b.dataset.mas)});
})();
/* elegir un ejercicio en «Tu perfil» lleva a «Tu fuerza» con él puesto */
addEventListener('nef-elige',()=>irPestana('pestEj','fuerza'),true);
