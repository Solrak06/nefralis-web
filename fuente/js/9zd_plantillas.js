/* W22 · Dosier §13, «Rutinas de creadores»: «Si el creador actualiza la plantilla, el usuario decide si incorporar
   cambios». Al usar una plantilla, la copia guarda de cuál viene y cómo era entonces (ejercicio, series y repeticiones
   por día; nada más). Si después la plantilla cambia, Mis rutinas lo dice y enseña lo que ha cambiado EN LA PLANTILLA,
   no lo que has cambiado tú. Decides tú: una copia nueva con la versión actual (la tuya no se toca) o seguir con la
   tuya. Nunca se sobrescribe nada. Las copias hechas antes de esta versión no llevan la marca: no avisan. */
function fotoPlantilla(r){
  return (r.dias||[]).map(d=>({n:String(d.nombre||''),e:(d.ejs||[]).map(x=>[String(x.id),CATID[x.id]?.n||String(x.id),Number(x.series)||0,Array.isArray(x.reps)?x.reps.join('–'):String(x.reps??'')])}))}
/* Lo que cuenta como cambio: días (por nombre) y, en cada uno, ejercicio, series y repeticiones. Un nombre de
   ejercicio corregido en el catálogo no es un cambio de la plantilla. */
function firmaFoto(f){return JSON.stringify((f||[]).map(d=>[claveRut(d.n),d.e.map(x=>[x[0],x[2],x[3]])]))}
function marcarCopiaDePlantilla(r,pl){r.plantilla={id:pl.id,n:pl.n,base:fotoPlantilla(r),en:Date.now()}}
function plantillaDe(r){return r?.plantilla?.id?PLANES.find(p=>p.id===r.plantilla.id)||null:null}
function plantillaCambiada(r){const pl=plantillaDe(r);if(!pl||!Array.isArray(r.plantilla.base))return null;
  const ahora=fotoPlantilla(vistaPlan(pl));return firmaFoto(ahora)===firmaFoto(r.plantilla.base)?null:{pl,ahora}}
/* Qué ha cambiado de la versión «antes» a la «ahora», día a día. */
function difPlantilla(antes,ahora){
  const out={diasNuevos:[],diasFuera:[],dias:[]},k=d=>claveRut(d.n);
  const viejos=new Map(antes.map(d=>[k(d),d])),nuevos=new Map(ahora.map(d=>[k(d),d]));
  ahora.forEach(d=>{if(!viejos.has(k(d)))out.diasNuevos.push(d)});
  antes.forEach(d=>{if(!nuevos.has(k(d)))out.diasFuera.push(d)});
  ahora.forEach(d=>{const v=viejos.get(k(d));if(!v)return;
    const ids=new Map(v.e.map(x=>[x[0],x])),idsN=new Set(d.e.map(x=>x[0]));
    const entran=d.e.filter(x=>!ids.has(x[0])).map(x=>x[1]),salen=v.e.filter(x=>!idsN.has(x[0])).map(x=>x[1]);
    const cambios=[];d.e.forEach(x=>{const o=ids.get(x[0]);if(!o)return;
      if(o[2]!==x[2])cambios.push(`${x[1]}: ${o[2]} → ${x[2]} series`);
      if(o[3]!==x[3]&&o[3]&&x[3])cambios.push(`${x[1]}: ${o[3]} → ${x[3]} repeticiones`)});
    if(entran.length||salen.length||cambios.length)out.dias.push({n:d.n,entran,salen,cambios})});
  out.igual=!out.diasNuevos.length&&!out.diasFuera.length&&!out.dias.length;
  return out}
function htmlDifPlantilla(dif){
  if(dif.igual)return '<p class="pl-cmb-nada">Solo han cambiado detalles que no afectan a tus ejercicios, series ni repeticiones.</p>';
  const li=(t,c)=>`<li class="${c}">${t}</li>`;
  return `<div class="pl-cmb-lista">
    ${dif.diasNuevos.map(d=>`<section><h4>${esc(d.n)} <small>día nuevo</small></h4><ul>${d.e.map(x=>li(esc(x[1])+` · ${x[2]} series`,'mas')).join('')}</ul></section>`).join('')}
    ${dif.dias.map(d=>`<section><h4>${esc(d.n)}</h4><ul>${d.entran.map(n=>li('Entra '+esc(n),'mas')).join('')}${d.salen.map(n=>li('Sale '+esc(n),'menos')).join('')}${d.cambios.map(t=>li(esc(t),'cambia')).join('')}</ul></section>`).join('')}
    ${dif.diasFuera.map(d=>`<section><h4>${esc(d.n)} <small>ya no está en la plantilla</small></h4></section>`).join('')}
  </div>`}
function avisoPlantilla(r){
  let c=null;try{c=plantillaCambiada(r)}catch(e){return ''}
  if(!c)return '';
  return `<div class="pl-cmb-aviso" role="status">${svg('cambiar',2)}<span>La plantilla «${esc(c.pl.n)}» ha cambiado desde tu copia.</span><button class="link-btn" type="button" data-a="plCambio">Ver qué cambia</button></div>`}
function nombreLibre(base){const usados=new Set(E.rutinas.map(r=>claveRut(r.nombre)));let n=base,i=2;while(usados.has(claveRut(n)))n=`${base} ${i++}`;return n}
function verCambioPlantilla(r){
  const c=plantillaCambiada(r);if(!c){toast('Tu copia está al día con la plantilla');pintarMis();return}
  const dif=difPlantilla(r.plantilla.base,c.ahora);
  const cuando=r.plantilla.en?new Date(r.plantilla.en).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}):'';
  const caja=abrirDialogo({titulo:'La plantilla ha cambiado',ancho:'560px',
    cuerpo:`<p class="pl-cmb-intro">Esto es lo que ha cambiado en «${esc(c.pl.n)}»${cuando?` desde que hiciste tu copia, el ${cuando}`:''}. Tus propios cambios no salen aquí: <b>«${esc(r.nombre)}» sigue igual</b> hasta que tú decidas.</p>${htmlDifPlantilla(dif)}`,
    pie:`<button class="btn btn-sec" type="button" data-pl="mia">Seguir con la mía</button><button class="btn btn-pri" type="button" data-pl="nueva">Crear una copia con la versión nueva</button>`});
  caja.onclick=e=>{const b=e.target.closest('[data-pl]');if(!b)return;
    if(b.dataset.pl==='nueva'){
      const n=rutinaDePlan(c.pl);marcarCopiaDePlantilla(n,c.pl);n.nombre=nombreLibre(`${c.pl.n} (versión nueva)`);
      E.rutinas.push(n);r.plantilla.base=fotoPlantilla(vistaPlan(c.pl));r.plantilla.en=Date.now();guardar();cerrarDialogo();
      toast('Copia nueva en Mis rutinas. La tuya sigue igual');pintarMis();
      requestAnimationFrame(()=>document.querySelector(`[data-r="${n.id}"]`)?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}))}
    else{r.plantilla.base=c.ahora;r.plantilla.en=Date.now();guardar();cerrarDialogo();toast('Vale: tu rutina sigue como está');pintarMis()}};
}
