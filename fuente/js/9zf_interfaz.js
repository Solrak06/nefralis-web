/* Controles compartidos. Los iconos usan el mismo trazo que la barra de la app. */
(function interfaz(){
  $$('[data-i]').forEach(n=>{n.innerHTML=svg(n.dataset.i,1.65);n.setAttribute('aria-hidden','true')});
  $('#masEscritorio').onclick=abrirMas;
  const tabs=$$('#subRut [role=tab]');
  const iconos={crear:'mas',pegar:'copiar',planes:'libro',mis:'rutina',entrenar:'pesa',historial:'historia'};
  tabs.forEach(b=>{
    b.insertAdjacentHTML('afterbegin',svg(iconos[b.dataset.s]));
    b.id='rt-'+b.dataset.s;
    b.setAttribute('aria-controls','rutContenido');
  });
  const actualizar=()=>{
    tabs.forEach(b=>b.tabIndex=b.getAttribute('aria-selected')==='true'?0:-1);
    const actual=tabs.find(b=>b.tabIndex===0);
    if(actual)$('#rutContenido').setAttribute('aria-labelledby',actual.id);
  };
  new MutationObserver(actualizar).observe($('#subRut'),{attributes:true,attributeFilter:['aria-selected'],subtree:true});
  actualizar();
  $('#subRut').addEventListener('keydown',e=>{
    const i=tabs.indexOf(e.target);
    if(i<0)return;
    const salto=matchMedia('(max-width:680px)').matches?3:0;
    const pos={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1};
    if(salto){pos.ArrowDown=i+salto;pos.ArrowUp=i-salto}
    if(!(e.key in pos))return;
    e.preventDefault();
    const b=tabs[(pos[e.key]+tabs.length)%tabs.length];
    b.focus();b.click();
  });
  $('[data-nuevo-plan]').onclick=()=>{subRut='crear';guardarLS('subRut',subRut)};
  $$('.nf-switch button').forEach(b=>b.onclick=()=>{
    $$('.nf-switch button').forEach(tab=>{
      tab.setAttribute('aria-pressed',tab===b);
      document.getElementById(tab.getAttribute('aria-controls')).hidden=tab!==b;
    });
  });
  $('#nfReset').onclick=()=>{quitarFiltroEj('todo');$('#buscaEj').focus({preventScroll:true})};
  $$('[data-ir]').forEach(b=>b.onclick=()=>{
    const destino=b.dataset.ir;
    const n=destino==='alimentos'?$('#explAl'):$('[data-w="'+destino+'"]');
    n.tabIndex=-1;
    n.focus({preventScroll:true});
    n.scrollIntoView({block:'start',behavior:sinMovimiento()?'instant':'smooth'});
  });
  /* Cuando el teclado ocupa parte de la pantalla las barras no deben tapar el campo ni sus opciones. */
  const vv=window.visualViewport;
  const teclado=()=>document.body.classList.toggle('nf-teclado',
    !!vv && vv.scale===1 && innerHeight-vv.height>135 && !!document.activeElement?.matches('input,textarea,[contenteditable=true]'));
  vv?.addEventListener('resize',teclado);
  document.addEventListener('focusin',teclado);
  document.addEventListener('focusout',()=>requestAnimationFrame(teclado));
})();
