/* Nefralis · calculadoras compartidas (páginas de consulta y web principal) y barra de la app.
   Cada calculadora se monta sobre un elemento con data-w="…". Los datos salen de assets/datos/sitio.json. */
(()=>{'use strict';
const RAIZ=document.documentElement.dataset.raiz||'';
/* AdSense: pon aquí el ID de editor (ca-pub-…) cuando esté aprobado. Vacío = sin anuncios y sin huecos. */
const ADS={cliente:''};

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
/* v8.7: un formateador reutilizado (toLocaleString crea uno nuevo en cada llamada y era lo más lento del arranque) */
const F0=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0}),F1=new Intl.NumberFormat('es-ES',{maximumFractionDigits:1});
const n0=n=>F0.format(Math.round(n));
const n1=n=>F1.format(Math.round(n*10)/10);
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:0};
const mayus=s=>s.charAt(0).toUpperCase()+s.slice(1);
const LS={leer(k,d){try{const v=localStorage.getItem('nef_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},guardar(k,v){try{localStorage.setItem('nef_'+k,JSON.stringify(v))}catch(e){}}};
let datos=null;
const cargar=()=>datos||(datos=fetch(RAIZ+'assets/datos/sitio.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{datos=null;throw e}));
const seg=(el,alCambiar)=>{el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));alCambiar(b.dataset.v)})};
const segHTML=(ops,act)=>ops.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===act}">${t}</button>`).join('');
const cifras=(k,p,h,g)=>`<div class="w-cifras"><div class="w-cifra k"><b>${n0(k)}</b><span>kcal</span></div><div class="w-cifra p"><b>${n1(p)} g</b><span>Proteína</span></div><div class="w-cifra h"><b>${n1(h)} g</b><span>Hidratos</span></div><div class="w-cifra g"><b>${n1(g)} g</b><span>Grasa</span></div></div>`;

/* ───────── gramos de un alimento (ficha) ───────── */
function wGramos(el){
  const d=el.dataset,a={k:+d.k,p:+d.p,h:+d.h,g:+d.g,u:+d.u,ra:+d.ra,n:d.n},UD=unidadDe({s:d.s||''});
  const past=(a.u?[1,2,3].map(x=>`<button type="button" data-g="${a.u*x}">${x} ${UD[x>1?1:0]}</button>`).join(''):a.ra?`<button type="button" data-g="${a.ra}">1 ración</button><button type="button" data-g="${a.ra/2}">Media ración</button>`:'')+(a.u||a.ra?[100,200]:[50,100,150,200]).filter(x=>x!==(a.u||a.ra)&&!(!a.u&&x===a.ra/2)).map(x=>`<button type="button" data-g="${x}">${x} g</button>`).join('');
  el.innerHTML=`<div class="w-tit"><b>Calcula tu ración</b><span>${esc(mayus(a.n))}</span></div>
    <label class="w-c"><span>Gramos</span><input class="w-in" type="text" inputmode="decimal" autocomplete="off" min="0" step="5" value="${a.u>=20?a.u:a.ra||a.u||100}"></label>
    <div class="w-pastillas">${past}</div><div class="w-res" aria-live="polite"></div>${d.id?'<button type="button" class="btn btn-pri w-suma">Añadir a mi comida</button>':''}`;
  const inp=$('input',el),res=$('.w-res',el);
  /* el alimento va al plato de Calorías, donde se le suma el resto de la comida */
  if(d.id)$('.w-suma',el).addEventListener('click',()=>{const g=num(inp.value);if(!(g>0)){inp.focus();return}
    const P=LS.leer('plato',[]),l=Array.isArray(P)?P:[],ya=l.find(x=>x.id===d.id);if(ya)ya.g=Math.round((ya.g+g)*10)/10;else l.push({id:d.id,g});LS.guardar('plato',l);location.href=RAIZ+'#calorias'});
  const pinta=()=>{const f=num(inp.value)/100;res.innerHTML=cifras(a.k*f,a.p*f,a.h*f,a.g*f)+(a.u?`<p class="w-ayuda">Una ${UD[0]} pesa unos ${n0(a.u)} g.</p>`:a.ra?`<p class="w-ayuda">Una ración pesa unos ${n0(a.ra)} g.</p>`:'');
    document.dispatchEvent(new CustomEvent('nef-gramos',{detail:{g:f*100,kcal:a.k*f}}))};
  inp.addEventListener('input',pinta);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){inp.value=b.dataset.g;pinta()}});
  pinta();
}

/* ───────── reparto de las calorías entre proteína, hidratos y grasa, en % ───────── */
const pcts=(p,h,g)=>{const v=[p*4,h*4,g*9],t=v[0]+v[1]+v[2]||1;return v.map(x=>Math.round(x/t*100))};
const barraObj=(n,v,obj,u)=>`<div class="w-ob"><div class="w-ob-t"><span>${n}</span><span><b>${u==='kcal'?n0(v):n1(v)}</b> de ${n0(obj)} ${u}</span></div><div class="w-barra"><i class="${v>obj*1.03?'pasado':''}" style="width:${Math.min(100,obj>0?v/obj*100:0)}%"></i></div></div>`;

/* ───────── leer una comida tal como se escribe: «200 g de pollo, 2 huevos y un plátano» ─────────
   Los nombres valen en español y en el idioma de la página (los traduce i18n.js). Cada palabra se compara por su raíz: «huevos» = «huevo». */
const enIdioma=s=>window.__nefTr?window.__nefTr(s):s;
const raiz=p=>p.length>3?p.replace(/s$/,'').replace(/e$/,''):p;
const plano=s=>norm(s).replace(/([a-z])['’`]s\b/g,'$1s').replace(/\bmc ?donalds?\b/g,'mcdonalds').replace(/\bburguer\b/g,'burger').replace(/\b(burger|taco)(king|bell)\b/g,'$1 $2').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/[yj]og?h?ourt|yoghurt|joghurt/g,'yogurt');
const raices=s=>plano(s).split(/[^a-z0-9.]+/).filter(Boolean).map(raiz);
const NUMERO={};
[[.5,'medio media meio meia half demi mezzo mezza halbe halber halbes'],[1,'un una uno um uma a an one une ein eine einen'],[2,'dos dois duas two deux due zwei'],[3,'tres three trois tre drei'],[4,'cuatro quatro four quatre quattro vier'],[5,'cinco five cinq cinque funf'],
 [6,'seis six sei sechs'],[7,'siete sete seven sept sette sieben'],[8,'ocho oito eight huit otto acht'],[9,'nueve nove nine neuf neun'],[10,'diez dez ten dix dieci zehn']].forEach(([n,l])=>l.split(' ').forEach(p=>NUMERO[p]=n));
/* gramos de cada medida (1 ml ≈ 1 g; las caseras son orientativas y se ven y se cambian en la línea) */
const MEDIDA={};
[[1,'g gr grs gramo gramos gram grams grama gramas gramme grammes grammo grammi gramm ml mililitro mililitros'],[10,'cl'],[1000,'kg kilo kilos kilogramo kilogramos l litro litros litre litres liter liters'],[28.35,'oz ounce ounces'],
 [5,'cucharadita cucharaditas teaspoon teaspoons tsp'],[10,'cucharada cucharadas tablespoon tablespoons tbsp colher colheres cuillere cuilleres cucchiaio cucchiai essloffel el'],[250,'plato platos prato pratos plate plates bowl bowls bol assiette assiettes piatto piatti teller'],[200,'vaso vasos taza tazas glass glasses cup cups copo copos xicara xicaras verre verres tasse tasses tassen bicchiere bicchieri tazza tazze glas cana canas'],[20,'loncha lonchas rodaja rodajas feta fetas slice slices fatia fatias tranche tranches fetta fette scheibe scheiben'],
 [30,'punado punados handful poignee manciata handvoll punhado cazo cazos cacito cacitos scoop scoops'],[150,'copa copas'],[568,'pint pints pinta pintas pinte pintes'],[40,'chupito chupitos shot shots'],[110,'porcion porciones porcao porcoes portion portions porzione porzioni portionen'],[500,'botella botellas jarra jarras bottle bottles garrafa bouteille bottiglia flasche'],[10,'onza onzas'],[250,'barrapan']].forEach(([n,l])=>l.split(' ').forEach(p=>MEDIDA[p]=n));
const NEXO=new Set('de del d di da do du des of von el la los las lo le les il i gli the der die das l x unidad unidades racion raciones rebanada rebanadas trozo trozos pieza piezas lata latas can cans tin tins dose dosen canette canettes lattina lattine'.split(' '));
/* ───────── marcas: cadenas de comida rápida (cadenas.json) y supermercado (super.json y super2.json) ─────────
   Van aparte y se piden cuando hacen falta: las cadenas con el buscador; el supermercado, al ponerse a escribir; su segunda mitad,
   solo si con la primera no basta. Cada archivo se busca sobre un único texto llano por producto: « nombre | marca ». */
const MK={F:[],p:{}};
const llano=s=>plano(s).replace(/[^a-z0-9\n|]+/g,' ');
const slugM=s=>llano(s).trim().replace(/[ |]+/g,'-');
function marcas(que){
  return MK.p[que]||(MK.p[que]=fetch(RAIZ+'assets/datos/'+que+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(J=>{
    const ma=J.cad?r=>J.cad[r[0]][1]:r=>J.marcas[r[1]],n=J.cad?r=>r[1]:r=>r[0],de=m=>m==='Hacendado'?m+' mercadona':m==='Burger King'?m+' bk':m;
    MK.F.push({que,J,al:J.al,o:[],T:llano(J.al.map(r=>n(r)+'|'+de(ma(r))).join('\n')).split('\n').map(t=>' '+t.trim().replace(/ ?\| ?/,' | ')+' ')});
    MK.F.sort((a,b)=>a.que<b.que?-1:1);dispatchEvent(new CustomEvent('nef-catalogo',{detail:que}));return J}).catch(e=>{delete MK.p[que];throw e}));
}
/* x = la cadena no dice cuánto pesa: se cuenta por unidades (100 = una). cu = cuántas piezas trae: «McNuggets (6 unidades)» */
function deMarca(f,i){
  if(f.o[i])return f.o[i];const r=f.al[i],J=f.J;let a;   // a.de: su fila, para la tabla de Calorías
  if(J.cad){const c=J.cad[r[0]];a={id:`c_${c[0]}_${slugM(r[1])}`,n:r[1],ma:c[1],c:c[0],cs:c[4],k:r[2],p:r[3],h:r[4],g:r[5],ra:r[6],u:0,x:r[8]||0,sec:J.sec[r[7]]}}
  else a={id:'m_'+slugM(J.marcas[r[1]]+' '+r[0]),n:r[0],ma:J.marcas[r[1]],k:r[2],p:r[3],h:r[4],g:r[5],ra:r[6],u:0,gr:J.gr[r[7]]};
  const m=a.n.match(/^(\d+) (?!%|quesos|cereales|chocolates)|\((\d+) (?:unidad|uds|pieza|tira|alita)/i);a.cu=m?+(m[1]||m[2]):0;a.de=f.que+i;
  return f.o[i]=a;
}
/* [parecido, producto]: .2 = se llama así; 1 = tiene todas las palabras; 2 = empiezan así. A igual parecido, los más consultados */
function buscaMarca(q,max=60,solo){
  const w=q.filter(x=>!NEXO.has(x)&&!/^(s|a|al|la|en|y|con)$/.test(x)).map(x=>DICHO[x]&&OTRO.has(x)?DICHO[x]:x),wl=[...w].sort((a,b)=>b.length-a.length).map(x=>' '+x),talla=w.some(x=>/^(pequen|median|grand|gigant|xxl|s|m|l)/.test(x)),out=[];if(!w.length)return out;
  const mira=pega=>{for(const f of MK.F){if(solo&&!solo(f))continue;const S=f.J.cad?0:.35,T=f.T,N=T.length;
    for(let i=0;i<N;i++){const t=T[i];let si=true;for(const x of wl)if(!t.includes(pega&&x.length>5?x.slice(1):x)){si=false;break}if(!si)continue;
      const c=t.indexOf(' | '),ns=t.slice(1,c).split(' '),bs=t.slice(c+3,-1).split(' '),en=(l,x)=>l.some(y=>raiz(y)===x),deN=w.filter(x=>ns.some(y=>pega?y.includes(x):y.startsWith(x))),bien=w.every(x=>en(ns,x)||en(bs,x));
      const extra=deN.length?llano(f.al[i][f.J.cad?1:0].replace(/\(.*/,'')).trim().split(' ').filter(y=>!/^\d+$|^(cm|de|con|y)$/.test(y)&&!deN.some(x=>pega?y.includes(x):y.startsWith(x))).length:0;
      out.push([(bien?extra<=0?.2:1:2)+S+Math.min(6,extra)*.1+(!deN.length?.5:0)-(!talla&&deN.length&&t.includes(' median')?.03:0)+i/N*.3*(S?1:.05),f,i])}}};
  mira();if(!out.length&&w.some(x=>x.length>4))mira(true);   // «nuggets» también es «McNuggets»
  return out.sort((a,b)=>a[0]-b[0]).slice(0,max).map(([m,f,i])=>[m,deMarca(f,i)]);
}
/* «kfc» a secas no es un plato: es la cadena, con todo lo que sirve */
function cadenaDe(t){const h=' '+llano(t).trim()+' ',q=h.replace(/ (?:mas|menos|menor|mayor|mejor|alt[oa]|que|hay|tiene|con|en|de|del|la|el|los|las|lo|todo|toda|carta|menu|productos?|comida|restaurante|proteinas?|protein|calorias?|calories|kcal|grasas?)(?= )/g,'').replace(/ +/g,' ').trim(),f=MK.F.find(x=>x.J.cad),c=f&&q&&f.J.cad.find(x=>q===llano(x[1]).trim()||q===x[4].replace(/-/g,' ')||q===x[0]&&q.length<4&&q!=='tim'&&q!=='sub'&&q!=='dom');
  return c?{id:c[0],n:c[1],s:c[4],hay:f.al.filter(r=>f.J.cad[r[0]]===c).length,or:/ prote/.test(h)?'prot':/ menos| gras/.test(h)?'menos':'comun'}:null}
/* lo escrito nombra una marca o un producto que solo es de una */
const DE_MARCA=/\b(mcdonalds?|mc[a-z]{4,}|big mac|big king|whopper|burger king|bk|kfc|telepizza|taco bell|starbucks|frappuccino|five guys|tim hortons|popeyes|subway|dominos|pizza hut|papa johns|little caesars|wendys|chick fil a|tgi fridays|hacendado|mercadona|carrefour|lidl|milbona|aldi|milsani|eroski|consum|auchan|alcampo|bonarea|alipende|alteza|eliges|hiperdino|supermercado|nestle|danone|activia|actimel|alpro|el ?pozo|campofrio|argal|gullon|cuetara|dulcesol|bimbo|pascual|asturiana|kaiku|puleva|danonino|kelloggs?|nutella|ferrero|nocilla|milka|lindt|oreo|kit ?kat|pringles|doritos|lays|cheetos|heinz|hellmanns?|litoral|carretilla|findus|pescanova|tarradellas|buitoni|barilla|gallina blanca|hsn|prozis|myprotein|philadelphia|monster|red bull|aquarius|nestea)\b/;
const ECLIPSA=new Set(['y_big_mac','y_whopper','y_whopper_con_queso','x_big_mac','x_whopper']);
const COCINADO=new Set('a la al en con sin plancha horno vapor hervido hervida asado asada cocido cocida cocinado cocinada crudo cruda natural grilled baked boiled roasted steamed cooked raw plain entera entero enteras enteros grande grandes mediana mediano pequena pequeno whole large small'.split(' ').map(raiz));
const NEXO_FIN=new Set('y e and und et ed mas plus con com with mit avec de of di on'.split(' '));
const PARTE_Y=/\s+(?:y|e|and|und|et|ed|mas|plus|\+|&)\s+/i,PARTE_CON=/\s+(?:con|com|with|mit|avec|on|auf|sur)\s+/i;
/* lo que casi siempre se quiere decir con la palabra suelta */
const COMUN={aceit:'aceite_oliva',tortilla:'tortilla_patatas',hamburguesa:'x_hamburguesa_completa',cola:'refresco',fruta:'y_macedonia_de_frutas',verdura:'x_menestra',carn:'ternera_filete',pescado:'merluza',marisco:'gambas',ensalada:'y_ensalada_mixta',sandwich:'y_sandwich_mixto',bocadillo:'bocadillo_jamon',cafe:'cafe'};
['coffee with milk','white coffee','milk coffee','kaffee mit milch','milchkaffee','caffe con latte','caffe e latte','cafe au lait','cafe avec du lait','cafe com leite'].forEach(x=>COMUN[raices(x).join(' ')]='y_cafe_con_leche');
['veggie burger','hamburguesa vegetal','hamburguesa vegana','vegan burger'].forEach(x=>COMUN[raices(x).join(' ')]='y_hamburguesa_vegetal_completa');
/* una medida que por sí sola ya dice qué es */
const SOLA={cana:'cerveza',canas:'cerveza',copa:'vino',copas:'vino'};
/* los alimentos más corrientes, dichos en los otros idiomas: valen en cualquiera */
const DICHO={},OTRO=new Set();
['pollo poyo chicken frango poulet hahnchen huhn','huevo egg ovo oeuf uovo uova ei eier','leche milk leite lait latte milch','pan bread pao pain pane brot','arroz rice riz riso reis','queso cheese queijo fromage formaggio kase','pasta nudeln pates','proteina whey',
 'pescado fish peixe poisson pesce fisch','ternera beef bife boeuf manzo rindfleisch','atún tuna atum thon tonno thunfisch','patata potato potatoes pommesdeterre patate kartoffel kartoffeln','aceite oil huile olio ol','yogur yogurt yaourt iogurte','cerveza beer biere birra bier','vino wine vinho vin wein','manzana apple maca pomme mela apfel','cafe coffee kaffee caffe']
  .forEach(l=>{const [es,...o]=l.split(' ');o.forEach(p=>{DICHO[raiz(p)]=raiz(norm(es));OTRO.add(raiz(p))})});
/* y los nombres de América: «jugo de naranja», «papas fritas», «torta de chocolate» */
['aguacate palta','patata papa','fresas frutilla','melocotón durazno','alubias poroto habichuela','maíz choclo elote','boniato camote batata','cacahuetes maní cacahuate','zumo jugo','calabaza zapallo auyama','tomate jitomate',
 'cerdo chancho puerco','gambas camarón langostino','champiñones hongo','guisantes arveja chícharo','tarta torta pastel','plátano banana guineo cambur','piña ananá','tortitas panqueque hotcake','judías ejote chaucha vainita',
 'albaricoque damasco','pomelo toronja','remolacha betabel','refresco gaseosa','sándwich sanguche sanduche emparedado','bocadillo bocata','batido licuado malteada','ternera res vaca','picada molida','palomitas pochoclo crispeta']
  .forEach(l=>{const [es,...o]=l.split(' ');o.forEach(p=>DICHO[raiz(norm(p))]=raiz(norm(es)))});
/* erratas: la palabra del vocabulario más parecida (cambiar, quitar, añadir o girar letras); con 4–6 letras, una errata; con más, dos */
function distancia(a,b){
  let p2=[],p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){const f=[i];for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,f[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);f[j]=v}p2=p;p=f}
  return p[b.length];
}
function parecida(w,voc){
  if(w.length<4)return w;const max=w.length>6?2:1;let m=max+1,r=w;
  voc.forEach(v=>{if(Math.abs(v.length-w.length)>max)return;const d=distancia(w,v);if(d<m||d===m&&v[0]===w[0]&&r[0]!==w[0]){m=d;r=v}});
  return r;
}
let nomIdioma='',NOM=new Map(),VOC=null;
function nombresDe(a){let v=NOM.get(a.id);if(!v){const n=mayus(a.n),t=enIdioma(n);v=[[raices(a.n),0]].concat(t!==n?[[raices(t),0]]:[],(a.al||[]).map(x=>[raices(x),.5]));NOM.set(a.id,v)}return v}
/* 0 = se llama así, .5 = se le llama así, 1 = tiene esas palabras, 2 = empiezan así, 3 = lo contiene, 9 = no es */
function encaja(a,q){
  const qs=q.join(' ');let m=9;
  for(const [n,al] of nombresDe(a)){const ns=n.join(' ');
    const p=ns===qs?al:q.every(w=>n.some(x=>x===w||w.length>3&&x.endsWith(w)))?1+al/2:q.every(w=>n.some(x=>x.startsWith(w)))?2+al/2:qs.length>3&&ns.includes(qs)?3:9;
    if(p<m)m=p}
  return m;
}
/* ¿esta palabra sale en el nombre de algún alimento? */
function esComida(w,D){puntua([w],D);VOC=VOC||new Set(D.al.flatMap(a=>nombresDe(a).flatMap(n=>n[0])));return VOC.has(w)||!!DICHO[w]}
/* con el mismo parecido manda el orden de la tabla: lo más común va antes */
function buscaAl(q,D){
  return puntua(q,D).map(x=>x[2]);
}
function puntua(q,D){
  const id=enIdioma('Huevo cocido');if(id!==nomIdioma){nomIdioma=id;NOM=new Map();VOC=null}
  const van=q=>{const c=COMUN[q.join(' ')];return D.al.map((a,i)=>[c===a.id?.1:encaja(a,q),i,a]).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]||x[1]-y[1])};
  let l=van(q);
  /* «hähnchen», «eier», «uova» a secas: el alimento corriente, no el primer plato que lo lleve en el nombre */
  if(q.length===1&&OTRO.has(q[0])&&!(l.length&&l[0][0]<=.5)){const o=van([DICHO[q[0]]]);if(o.length)return o}
  /* «papa» no es papaya: si ninguna palabra es exacta, se prueba con la que usamos aquí */
  if((!l.length||l[0][0]>=2)&&q.some(w=>DICHO[w])){const o=van(q.map(w=>DICHO[w]||w));if(o.length&&(!l.length||o[0][0]<l[0][0]))l=o}
  return l;
}
/* ración de partida cuando no se dice cuánto: una unidad si se conoce; una cucharada de lo que es casi todo grasa; un puñado de lo muy calórico */
/* cómo se llama una unidad: el pan va en rebanadas y el queso o el jamón, en lonchas */
const unidadDe=a=>/^pan-(?!de-pita|de-hamburguesa|bao|naan)/.test(a.s)?['rebanada','rebanadas']:/lonchas|^jamon-cocido/.test(a.s)?['loncha','lonchas']:['unidad','unidades'];
const racion=a=>a.x?100:a.ra||(a.u>=20?a.u:a.k>=700?10:a.k>=450?30:100);
/* «un plato» o «una porción» pesan lo que la ración de ese alimento, si se conoce */
const gramosDe=(a,n,f)=>a.ma?deLaMarca(a,n,f):(f===250&&a.ra>=25?f=a.ra:f===110&&(a.ra||a.u)>=20&&(f=a.ra||a.u),gramos_(a,n,f));
/* «6 nuggets» del envase de 9 son dos tercios; «2 whopper», dos; «200 g de…», 200 g */
const deLaMarca=(a,n,f)=>Math.round(10*(f&&!a.x&&!((f===110||f===250||f===200)&&a.ra)?n*f:n==null||n===a.cu?racion(a):n>=20&&!f&&!a.x?n:a.cu>1?n*racion(a)/a.cu:n*racion(a)))/10;
const gramos_=(a,n,f)=>Math.round(10*(f?n*f:n==null?racion(a):a.u?(n>=20&&a.u>=20?n:n*a.u):n>=20?n:n*racion(a)))/10;
/* «¿cuántas calorías tiene un cachopo?» → «un cachopo» */
const PREGUNTA=/^\s*(?:(?:cuant[ao]s?|how (?:many|much)|quant[aoei]s?|combien de|wie ?viele?) (?:calori[ae]s?|kcal|kalorien|proteinas?|protein|macros|hidratos|grasas?|proteines?)|(?:las )?(?:calorias?|kcal|calories|calorie|kalorien)(?= [a-z])|(?:proteinas?|proteines?|proteine?|protein|hidratos|carbs|macros|grasas?|fat|fibra|fibre)(?= (?:in|im|dans|del|de (?:la|las|los|un|una|unos|unas|\d)|nel|nell|nella|nelle|nei|no|na|nos|nas) )|cuanto engordan?|engordan?)(?: (?:hay en|tienen?|llevan?|aportan?|son|are (?:there )?in|in|im|nel|nell|nella|nelle|nei|no|na|nos|nas|does|do|has|tem|a|dans|contient|ha|hanno|contiene|hat|haben|de|del|di|von|of))?\b/;
/* «una lata de sardinas» es la lata entera, no una sardina */
const EN_LATA=[[/^sard/,'sardinas'],[/^(at|t[uho]|ton)/,'atún'],[/^(mac|cab|cava|maq|sgo|mak)/,'caballa'],[/^sal|^sau|^lac/,'salmón'],[/^(berb|alm|cla)/,'almejas']];
const LATA=/\b(?:latas?|latitas?|cans?|tins?|boites?|scatolett[ae]|dosen?) (?:de |of |di |d )?(sardin\w*|atun|atum|tuna|thon|tonno|thunfisch|caballa|mackerel|cavalinha|maquereau|sgombro|makrelen?|salmon|salmao|saumon|salmone|lachs|berberechos|almejas|clams)\b/g;
/* «200 g de pollo 2 huevos» → un trozo por cantidad; la cantidad puede ir delante o detrás */
function trozosDe(t){
  const p=plano(t).replace(/[¿?¡!]/g,' ').replace(PREGUNTA,' ').replace(/½/g,' 0.5 ').replace(/(\d+)\s*\/\s*(\d+)/g,(_,a,b)=>+b?' '+a/b+' ':' ').replace(/(\d)([a-z])/g,'$1 $2').replace(/['’`]/g,' ').replace(/\bbarras? de pan\b/g,'barrapan pan').replace(LATA,(_,x)=>EN_LATA.find(([re])=>re.test(x))[1]+' en lata').replace(/\bbolsas? de (?:patatas|papas)(?: fritas)?\b/g,'patatas chips').split(/\s+/).filter(Boolean);
  const out=[];let s={n:null,f:0,w:[]};const cierra=()=>{while(NEXO_FIN.has(s.w[s.w.length-1]))s.w.pop();if(!s.w.length&&s.sola)s.w.push(s.sola);if(s.w.length)out.push(s);s={n:null,f:0,w:[]}};
  if(p.length===1&&SOLA[p[0]])return[{n:1,f:MEDIDA[p[0]],w:[SOLA[p[0]]]}];
  if(p.length===1&&(NUMERO[p[0]]||MEDIDA[p[0]]))return out;
  for(let i=0;i<p.length;i++){
    const x=p[i],cifra=/^\d+(?:\.\d+)?$/.test(x),n=cifra?+x:!s.w.length&&i<p.length-1?NUMERO[x]:undefined;
    if(n!==undefined){
      const detras=s.w.length&&s.n==null;if(!detras)if(s.w.length)cierra();
      s.n=s.n!=null&&!s.w.length&&!cifra?s.n*n:n;
      if(MEDIDA[p[i+1]]){s.f=MEDIDA[p[++i]];s.sola=SOLA[p[i]]}
      if(detras)cierra();continue}
    if(!s.w.length&&s.sola&&x!=='de'&&NEXO_FIN.has(x)){cierra();continue}   // «dos cañas y una tarta»: la caña ya dice qué es
    if(!s.w.length&&NEXO.has(x))continue;
    if(!s.w.length&&s.n==null&&MEDIDA[x]>1&&p[i+1]){s.n=1;s.f=MEDIDA[x];continue}
    s.w.push(s.f&&!s.w.length&&p[i+1]!=='de'&&SOLA[x]||x)}   // «200 ml de caña» también es cerveza
  cierra();return out;
}
/* lo que se pide al lado: «un whopper con patatas» son dos cosas, «una pizza con queso» es una */
const ACOMPANA=/^(?:(?:unas?|un|el|la|los|las|sus?|some) )?(?:patat|papas|frit|fries|pommes|batata|coca|cola|pepsi|fanta|refresc|bebida|cervez|beer|bier|agua|water|nugget|alitas|aros|ensalad|salad|helado|sundae|batido|cafe|coffee)/;
const CON_FRITAS=/\b(kebab|durum|hamburguesa|perrito|nuggets?|alitas|empanad[oa]s?|milanesa|escalope|san jacobo|huevos? fritos?|filete|lomo|pollo frito|calamares|sandwich|bocadillo)\b/;
function leerComida(texto,D,deC){   // deC: en la página de una cadena, sus productos van primero
  const out=[];
  const uno=s=>{
    const txt=s.w.join(' '),q=raices(txt);if(!q.length)return;
    /* «menú Big Mac»: la hamburguesa, las patatas y el refresco medianos de esa cadena */
    if(q[0]==='menu'&&q.length>1&&MK.F.length){const m=buscaMarca(q.slice(1),1,f=>f.J.cad)[0];if(m&&m[0]<2){uno({n:s.n,f:s.f,w:s.w.slice(1)});const c=m[1].c;[['patata','frita','median'],['coca','cola','median']].forEach(w=>{const x=buscaMarca(w,40,f=>f.J.cad).find(y=>y[1].c===c);if(x)out.push({n:s.n,f:0,l:[x[1]],t:w[0]==='coca'?'refresco':'patatas'})});return}}
    const pt=puntua(q,D);let l=pt.map(x=>x[2]);const nombra=DE_MARCA.test(q.join(' '))||DE_MARCA.test(plano(txt));let ma=MK.F.length?buscaMarca(q):[];
    if(!ma.length&&nombra&&q[0]!=='menu'&&PARTE_CON.test(txt)){const p=txt.split(PARTE_CON).filter(x=>x.trim());if(p.length>1&&p.slice(1).every(x=>ACOMPANA.test(x.trim()))){uno({n:s.n,f:s.f,w:p[0].split(' ')});p.slice(1).forEach(x=>trozosDe(x).forEach(uno));return}}
    /* «cubo de pollo kfc»: si una palabra sobra, se busca sin ella */
    if(!ma.length&&nombra&&q.length>2&&!PARTE_Y.test(txt))for(let i=0;i<q.length&&!ma.length;i++){const r=q.filter((_,j)=>j!==i);if(DE_MARCA.test(r.join(' ')))ma=buscaMarca(r)}
    const mas=ma.map(x=>x[1]);
    /* con la cantidad justa, delante: «6 mcnuggets» es la caja de 6 */
    if(s.n!=null&&mas.some(a=>a.cu===s.n))mas.sort((a,b)=>(b.cu===s.n)-(a.cu===s.n));
    if(ma.length&&!(ma[0][0]>.4&&PARTE_Y.test(txt)&&llano(mas[0].n).trim()!==plano(txt).trim())&&(nombra||ma[0][0]<.3&&(!l.length||pt[0][0]>.5))){out.push({n:s.n,f:s.f,l:[...mas,...l.filter(a=>!ECLIPSA.has(a.id))],t:txt});return}
    /* «pollo y arroz» son dos cosas, salvo que el nombre entero exista tal cual */
    if(l.length&&pt[0][0]>.5&&PARTE_Y.test(txt))l=[];
    /* el nombre entero primero («pan con tomate»); si no existe, por partes: la cantidad es de la primera */
    if(!l.length)for(const re of [PARTE_Y,PARTE_CON]){const p=txt.split(re).filter(x=>x.trim());if(p.length>1){uno({n:s.n,f:s.f,w:p[0].split(' ')});p.slice(1).forEach(x=>trozosDe(x).forEach(uno));return}}
    if(!l.length){const c=q.filter(w=>!COCINADO.has(w));if(c.length&&c.length<q.length){l=buscaAl(c,D);if(s.n==null&&/\b(enter[ao]|whole)\b/.test(txt))s.n=1}}
    if(!l.length&&ma.length&&ma[0][0]<2)l=mas;
    if(!l.length){VOC=VOC||new Set(D.al.flatMap(a=>nombresDe(a).flatMap(n=>n[0])));const c=q.map(w=>VOC.has(w)?w:parecida(w,VOC));if(c.join()!==q.join())l=buscaAl(c,D)}
    if(l.length&&ECLIPSA.has(l[0].id)&&MK.F.length)l=[...buscaMarca(raices(l[0].n)).map(x=>x[1]),...l.filter(a=>!ECLIPSA.has(a.id))];   // «whoper»
    if(!l.length)l=mas;else if(!l[0].ma)l=l.concat(mas);
    out.push(l.length?{n:s.n,f:s.f,l,t:txt}:{nada:txt});
  };
  texto.replace(/(\d),(\d)/g,'$1.$2').split(/[,;\n]+/).forEach(x=>trozosDe(x).forEach(uno));
  /* «un whopper y patatas»: las patatas, el refresco o la salsa son de la misma cadena */
  const cad=out.map(x=>x.l&&DE_MARCA.test(plano(x.t))&&x.l[0].c).find(Boolean)||deC;
  if(cad)out.forEach(x=>{if(x.nada&&deC){x.t=x.nada;x.l=[]}if(!x.l||x.l[0]&&x.l[0].c===cad)return;const de=buscaMarca(raices(x.t),40,f=>f.J.cad).filter(y=>y[0]<2&&y[1].c===cad).map(y=>y[1]);if(de.length){x.l=[...de,...x.l.filter(a=>!de.includes(a))];delete x.nada}else if(x.nada)delete x.l});
  /* «un kebab con patatas»: ahí las patatas son fritas, no cocidas */
  if(out.some(x=>x.l&&CON_FRITAS.test(plano(x.l[0].n))))out.forEach(x=>{if(x.l&&/^(patatas|papas|patatitas)$/.test(plano(x.t))){const f=D.al.find(a=>a.id==='patatas_fritas');if(f)x.l=[f,...x.l.filter(a=>a!==f)]}});
  return out;
}

/* «cuántas calorías necesito, peso 110 kilos y mido 1,78»: no es una comida, es la otra pregunta. Devuelve los datos que se hayan dicho */
const NEC_PIDE=/\b(cuant[ao]s?|que|how (?:many|much)|quant[aoei]s?|combien|wie ?viele?)\b.*\b(necesit\w*|deb\w*|tengo que|tendria que|puedo|al dia|por dia|diari\w*|need|should|per day|a day|daily|preciso|devo|por dia|besoin|dois|par jour|al giorno|brauche|soll|pro tag|am tag)\b|\b(?:calorias?|kcal|calories|calorie|kalorien) (?:diari\w*|al dia|por dia|necesari\w*|para|per day|a day|to|par jour|pour|al giorno|per|pro tag|am tag|zum)\b|\b(?:metabolismo(?: basal)?|tmb|tdee|bmr|deficit(?: calorico)?|superavit|mantenimiento|maintenance|gasto calorico|necesidades|dietas?|diet|calculadora de (?:las )?(?:calorias|kcal|macros)|(?:calories?|macro|kcal) calculator|kalorienrechner|calculat(?:eur|rice) de calories|calcolatore (?:di )?calorie)\b/;
const NEC_OBJ=[['perder',/\b(adelgaz\w*|perder|bajar|deficit|lose|losing|cut|emagrecer|maigrir|perdre|dimagrire|perdere|abnehmen)\b/],['ganar',/\b(ganar|engordar|subir|superavit|gain|bulk|ganhar|prendre|grossir|prendere|aumentare|zunehmen)\b/],['mantener',/\b(manten\w*|maintain|maintenance|manter|maintenir|mantenere|halten)\b/]];
function leerNecesidad(texto){
  const q=plano(texto).replace(/(\d),(\d)/g,'$1.$2'),n={},peso=q.match(/\b(\d{2,3}(?:\.\d)?) ?(?:kg|kilos?)\b/)||q.match(/\bpeso (\d{2,3}(?:\.\d)?)\b/),alto=q.match(/\b([12])\.(\d{1,2})\b(?! ?(?:kg|kilos?|g|l)\b)/),cm=q.match(/\b(1[2-9]\d|2[0-2]\d) ?cm\b/)||q.match(/\bmido (1[2-9]\d|2[0-2]\d)\b/),ed=q.match(/\b(\d{2}) ?(?:anos|years?|ans|anni|jahre)\b/),
    s=/\b(mujer|chica|woman|female|girl|mulher|femme|donna|frau)\b/.test(q)?'m':/\b(hombre|chico|man|male|homem|homme|uomo|mann)\b/.test(q)?'h':'',o=NEC_OBJ.find(([,re])=>re.test(q));
  if(peso&&+peso[1]>=35&&+peso[1]<=250)n.peso=+peso[1];if(alto)n.alto=+alto[1]*100+ +alto[2].padEnd(2,'0');if(cm)n.alto=+cm[1];if(!(n.alto>=120&&n.alto<=230))delete n.alto;if(ed&&+ed[1]>=14&&+ed[1]<=90)n.edad=+ed[1];if(s)n.sexo=s;
  if(/\b(levant\w*|coger|entren\w*|series|repetici\w*|descans\w*|dormir|correr|lift\w*|train\w*|sleep|rest)\b/.test(q)&&!/\b(calor\w*|kcal|comer|eat)\b/.test(q))return null;
  const pide=NEC_PIDE.test(q),meta=o&&/\b(peso|weight|poids|gewicht|kilos|adelgaz\w*|engordar|emagrecer|maigrir|dimagrire|abnehmen|zunehmen)\b/.test(q);
  if(!pide&&!meta&&!(n.peso&&(n.alto||n.edad)))return null;
  if(o)n.obj=o[0];n.pide=pide||!!(n.peso&&(n.alto||n.edad));return n;
}
const necTxt=n=>[n.peso&&n1(n.peso)+' kg',n.alto&&n0(n.alto)+' cm',n.edad&&n.edad+' años'].filter(Boolean).join(' · ');
/* los datos dichos pasan a la calculadora diaria, que está al bajar en Calorías */
function guardaNecesidad(n){const {pide,...d}=n;if(!Object.keys(d).length)return;LS.guardar('necesidades',Object.assign({},LS.leer('necesidades',{}),d,d.peso||d.alto||d.edad?{mio:true}:{}));dispatchEvent(new Event('nef-necesidad'))}

/* ───────── tu comida: escribes, y la página baja al resultado ─────────
   El campo está en la primera pantalla, que no cambia. Debajo, el detalle: la columna (un sillar por alimento, tan alto como sus
   calorías), las cifras, las cantidades y por qué se puede cambiar lo que más pesa. */
const EJEMPLOS=['2 huevos','200 g de pollo y 150 g de arroz','Un plátano'];
const PIEZA_GR={'Carnes y aves':'carnes','Pescado y marisco':'pescado','Huevos':'huevos','Lácteos':'lacteos','Cereales, pan y féculas':'cereales','Legumbres':'legumbres','Verduras':'verduras','Frutas':'frutas','Frutos secos y grasas':'secos','Platos caseros':'caseros','Cocina del mundo':'mundo','Comida rápida y preparados':'rapida','Dulces y postres':'dulces','Bebidas':'bebidas','Salsas, especias y otros':'salsas'};
const PIEZA_N=[[/pizza/,'pizza'],[/bocadillo|sandwich|wrap|kebab|burrito/,'bocadillo'],[/helado|sundae|mcflurry/,'helado'],[/tarta|bizcocho|brownie/,'tarta'],[/\b(cafe|te|capuchino|latte|infusion)\b/,'taza'],[/ramen|sopa|gazpacho|crema de|pure/,'cuenco'],[/cola|zumo|cerveza|fanta|agua|refresco|batido/,'bebidas'],[/hamburguesa|burger|nugget|patatas/,'rapida'],[/ensalada/,'verduras']];
const piezaDe=a=>{const n=plano(a.n),x=PIEZA_N.find(([re])=>re.test(n));return x?x[1]:PIEZA_GR[a.gr]||(a.c?'rapida':'todos')};
/* 2.000 kcal: la ingesta de referencia de un adulto medio en las etiquetas de la Unión Europea (Reglamento 1169/2011) */
const DIA_MEDIO=2000;
const LUPA='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
async function wPlato(el){
  /* en la página de una cadena, sus productos: de ejemplo y los primeros al buscar */
  const deC=el.dataset.cadena||'',EJ=deC?el.dataset.ej.split('|'):EJEMPLOS,PIDE=deC?EJ.slice(0,2).join(', ')+'…':'200 g de pollo, 2 huevos…';
  el.classList.add('cm');
  /* el campo ya viene en la página, para que se pueda escribir antes de que llegue este archivo; el detalle va después de la primera pantalla */
  const IR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    CAMPO=n=>`<div class="pide"><label class="s-salto" for="wpB${n}">${n?'Añadir otro alimento':'Qué has comido'}</label>${LUPA}<input id="wpB${n}" type="text" autocomplete="off" autocapitalize="none" enterkeyhint="search" placeholder="${esc(n?'Añade algo más…':PIDE)}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="wpS${n}"><button type="button" class="pide-ir" hidden aria-label="Ver el resultado">${IR}</button><button type="button" class="pide-x" hidden aria-label="Borrar">×</button><div class="w-sug" id="wpS${n}" role="listbox" aria-label="Alimentos" hidden></div></div>`;
  if(!$('#wpB',el))el.innerHTML=CAMPO('');
  const hall=el.closest('.hall'),det=document.createElement('section');det.className='baja det det-cal';det.id='calTu';det.dataset.guia='Tu comida';det.hidden=true;det.setAttribute('aria-labelledby','h-tu');
  det.innerHTML=`<div class="wrap det-par"><div class="estela" id="wpE" aria-hidden="true"></div><div class="det-txt"><h2 id="h-tu" tabindex="-1">Tu comida</h2><div class="cm-res" id="wpR" aria-live="polite"></div><div class="w-plato" id="wpL"></div><button type="button" class="cm-antes" id="wpH" data-ac="sumar" hidden></button>${CAMPO(2)}
    <div class="cm-pie" id="wpA"><button type="button" data-ac="copiar">Copiar</button><button type="button" data-ac="vaciar">Vaciar</button><button type="button" data-ac="tabla" hidden>Todos los alimentos</button><span>Datos del USDA, de cada cadena y de Open Food Facts. Se guarda en este navegador, sin cuenta.</span></div></div></div>`;
  hall?hall.after(det):el.append(det);
  /* quien escribe antes de que lleguen los datos (red lenta) ve que se están cargando, y su Intro se cumple al llegar */
  let D,yaIntro=false;{const b=$('#wpB',el),s=$('#wpS',el),A=new AbortController(),o={signal:A.signal},di=()=>{if(b.value.trim()){s.innerHTML='<p>Cargando…</p>';s.hidden=false}else s.hidden=true};
    b.addEventListener('input',()=>{yaIntro=false;di()},o);b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();yaIntro=!!b.value.trim()}},o);cargar().catch(()=>{}).then(()=>A.abort());if(b.value.trim())di()}
  try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los alimentos. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.al.map(a=>[a.id,a]));
  /* lo de marca se guarda entero en el plato: así sale al volver, sin esperar a su catálogo */
  let plato=LS.leer('plato',[]).filter(x=>x&&(porId[x.id]||x.a&&x.a.n&&['k','p','h','g'].every(c=>x.a[c]>=0)));plato.forEach(x=>{if(!porId[x.id])porId[x.id]=x.a});
  const pesa=a=>a.x?100:1,ud=a=>a.x?'ud.':'g';
  const L=$('#wpL',det),R=$('#wpR',det),E=$('#wpE',det),H=$('#wpH',det),suave=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',tactil=()=>matchMedia('(pointer:coarse)').matches;
  /* el objetivo solo cuenta si la persona ha puesto sus datos: con los de partida sería una cifra ajena */
  const objetivo=()=>{if(!LS.leer('necesidades',{}).mio)return null;const M=LS.leer('metaMacros',null);return M&&M.k>0?M:null};
  const total=()=>plato.reduce((t,x)=>{const a=porId[x.id],f=x.g/100;t.k+=a.k*f;t.p+=a.p*f;t.h+=a.h*f;t.g+=a.g*f;return t},{k:0,p:0,h:0,g:0});
  /* con una comida apuntada, la tabla de los demás alimentos solo sale si se pide */
  let verTabla=false;const TB=document.getElementById('explAl')||$('section#todos'),tabla=()=>{if(!TB)return;const no=!!plato.length&&!verTabla;TB.hidden=no;$('[data-ac=tabla]',det).hidden=!no};
  const pintaTotal=()=>{
    const t=total(),hay=!!plato.length;det.hidden=!hay;tabla();dispatchEvent(new CustomEvent('nef-plato-total',{detail:{n:plato.length,k:t.k}}));
    /* con comida apuntada, el camino hacia abajo lleva a ella */
    const mas=hall&&$('.mas-abajo',hall);if(mas){const n=mas.firstChild;mas.dataset.de=mas.dataset.de||n.data;const x=hay?'Tu comida':mas.dataset.de;if(mas.dataset.va!==x){mas.dataset.va=x;n.data=x}if(mas.dataset.baja)mas.dataset.baja=hay?'#calTu':'#explAl';else mas.setAttribute('href',hay?'#calTu':'#todos')}
    if(!hay){R.innerHTML=E.innerHTML='';return}
    const pc=pcts(t.p,t.h,t.g),M=objetivo(),aqui=document.getElementById('calMeta');
    R.innerHTML=`<p class="w-kc"><b>${n0(t.k)}</b> kcal</p><div class="macros" role="img" aria-label="${pc[0]} % proteína, ${pc[1]} % hidratos, ${pc[2]} % grasa">${pc.map((p,i)=>p?`<i class="${'phg'[i]}" style="flex-grow:${p}"></i>`:'').join('')}</div><div class="w-macros">${[['p','Proteína',t.p],['h','Hidratos',t.h],['g','Grasa',t.g]].map(([c,n,gr],i)=>`<div class="w-mac ${c}"><b>${n1(gr)} g</b><span>${n}</span></div>`).join('')}</div>`+
      `<div class="w-obj">${M?barraObj('Calorías',t.k,M.k,'kcal')+barraObj('Proteína',t.p,M.p,'g'):barraObj('De un día medio',t.k,DIA_MEDIO,'kcal')}</div>`+
      (M?'':aqui?'<button type="button" class="cm-meta" data-ac="meta">¿Cuánto necesitas al día?</button>':`<a class="cm-meta" href="${RAIZ}calorias/calculadora-calorias-diarias/">¿Cuánto necesitas al día?</a>`);
    pintaColumna(t.k);
  };
  /* la repisa: cada alimento de pie, de más a menos calorías; su tamaño dice cuánto aporta (el área, no el alto: por eso la raíz) */
  const pintaColumna=k=>{
    const l=plato.map(x=>({a:porId[x.id],k:porId[x.id].k*x.g/100})).sort((a,b)=>b.k-a.k),ve=l.slice(0,6),resto=l.slice(6).reduce((s,x)=>s+x.k,0),R=v=>Math.sqrt(Math.max(.03,k>0?v/k:1/l.length)),suma=ve.reduce((s,x)=>s+R(x.k),0)+(resto?R(resto):0),parte=v=>(R(v)/suma).toFixed(3),fila=(p,n,v,no)=>`<div class="sillar" style="--v:${parte(v)}">${p?`<img src="${RAIZ}assets/luz/g-${p}.webp" alt="" width="960" height="960" loading="lazy">`:''}<div><b${no?' translate="no"':''}>${esc(n)}</b>${l.length>1&&k>0?`<span>${n0(v/k*100)} %</span>`:''}</div></div>`;
    const html=ve.map(x=>fila(piezaDe(x.a),mayus(x.a.n),x.k,x.a.ma)).join('')+(resto?fila('','Lo demás',resto):'');
    if(E.children.length===ve.length+(resto?1:0)&&[...E.children].every((d,i)=>ve[i]?$('b',d).textContent===enIdioma(mayus(ve[i].a.n))||$('b',d).textContent===mayus(ve[i].a.n):true))[...E.children].forEach((d,i)=>{const v=ve[i]?ve[i].k:resto;d.style.setProperty('--v',parte(v));const s=$('span',d);if(s)s.textContent=n0(v/k*100)+' %'});
    else E.innerHTML=html};
  /* los gramos, dichos como los ve la persona: «1 ración», «2 unidades» */
  const medida=(a,g)=>{if(a.ma)return a.ma;const n=a.u>=20?g/a.u:a.ra?g/a.ra:0,q=a.u>=20?unidadDe(a):['ración','raciones'];return n===.5?'media '+q[0]:n>0&&n===Math.round(n)&&n<=20?`${n} ${n===1?q[0]:q[1]}`:''};
  /* los nombres de marca no se traducen; lo que los acompaña, sí */
  const linea=(x,i)=>{const a=porId[x.id],nom=esc(a.n),no=a.ma?' translate="no"':'',di=t=>a.ma?enIdioma(t):t;return `<div class="w-linea" data-i="${i}"><img class="w-f" src="${RAIZ}assets/luz/p-${piezaDe(a)}.webp" alt="" width="480" height="480" loading="lazy">${a.s||a.cs?`<a class="w-n"${no} href="${RAIZ}calorias/${a.s||a.cs}/">${esc(mayus(a.n))}</a>`:`<span class="w-n"${no}>${esc(mayus(a.n))}</span>`}
      <div class="w-cant"><small class="w-que${a.ma?' notranslate':''}">${esc(medida(a,x.g))}</small><button type="button" class="w-paso" data-d="-1"${no} aria-label="${di('Menos')} ${nom}">−</button><input class="w-in" type="text" inputmode="decimal" autocomplete="off" value="${String(x.g/pesa(a)).replace('.',n1(.5)[1])}" ${no} aria-label="${di(a.x?'Unidades de':'Gramos de')} ${nom}"><span class="w-g" aria-hidden="true">${ud(a)}</span><button type="button" class="w-paso" data-d="1"${no} aria-label="${di('Más')} ${nom}">+</button></div>
      <output>${n0(a.k*x.g/100)} <small>kcal</small></output><button class="w-x" type="button"${no} aria-label="${di('Quitar')} ${nom}">×</button></div>`};
  /* un solo alimento: su nombre es el título, y no se repite en la línea ni bajo la figura */
  const pinta=()=>{const u=plato.length===1&&porId[plato[0].id],h=$('#h-tu',det);det.classList.toggle('uno',!!u);h.textContent=u?mayus(u.n):'Tu comida';u&&u.ma?h.setAttribute('translate','no'):h.removeAttribute('translate');
    L.innerHTML=plato.map(linea).join('');pintaTotal();
    const l=deHoy();H.hidden=!l.length;H.innerHTML=l.length?`<b>Sumar lo de antes</b><small>${l.slice(0,3).map(x=>{const a=x.a||porId[x.id];return `<span${a.ma?' translate="no"':''}>${esc(mayus(a.n))}</span>`}).join(', ')}${l.length>3?` +${l.length-3}`:''}</small>`:''};
  const guarda=()=>{LS.guardar('plato',plato);LS.guardar('platoDia',hoy())};
  /* lo que se pide arriba se enseña solo: lo apuntado antes hoy queda aparte, sin cifras, por si se quiere sumar */
  const hoy=()=>new Date().toLocaleDateString('sv'),deHoy=()=>{const v=LS.leer('platoAntes',null);return v&&v.d===hoy()?v.l.filter(x=>x&&(porId[x.id]||x.a)):[]},
    junta=(l,m)=>{l=l.map(x=>({...x}));m.forEach(x=>{const y=l.find(z=>z.id===x.id);if(y)y.g=Math.round((y.g+x.g)*10)/10;else l.push({...x})});return l},
    aparta=l=>LS.guardar('platoAntes',{d:hoy(),l}),
    pide=l=>{verTabla=false;if(plato.length&&LS.leer('platoDia','')===hoy())aparta(junta(deHoy(),plato));plato=[];anade(l)};
  const kc=(a,g)=>n0(a.k*g/100);
  /* «caña» sale como «Cerveza»: se repite lo que ha escrito la persona para que lo reconozca */
  const dicho=({a,t})=>{if(!t||t.length>24||/^\d+([.,]\d+)? ?g\b/.test(t))return '';const q=raices(t);return [a.n,enIdioma(a.n)].some(n=>raices(n).some(w=>q.includes(w)))?'':esc(t)};
  /* lo genérico y lo de marca, a la vista a la vez */
  const variadas=l=>{const a=l.filter(x=>!x.ma),m=l.filter(x=>x.ma);return l[0].ma?[...m.slice(0,a.length?5:7),...a].slice(0,7):[...a.slice(0,m.length?4:7),...m].slice(0,7)};
  /* si el alimento ya está, se suma a esa línea en lugar de repetirlo */
  const anade=lista=>{
    const tocadas=new Set();lista.forEach(({a,g})=>{const ya=plato.findIndex(x=>x.id===a.id);if(ya>=0)plato[ya].g=Math.round((plato[ya].g+g)*10)/10;else plato.push(a.ma?{id:a.id,g,a:{n:a.n,ma:a.ma,c:a.c,cs:a.cs,k:a.k,p:a.p,h:a.h,g:a.g,ra:a.ra,u:0,x:a.x,cu:a.cu}}:{id:a.id,g});if(!porId[a.id])porId[a.id]=a;tocadas.add(a.id)});
    guarda();pinta();$$('.w-linea',L).forEach(l=>l.classList.toggle('nueva',tocadas.has(plato[+l.dataset.i].id)))};
  const irMeta=()=>{const m=document.getElementById('calMeta');if(m)m.scrollIntoView({behavior:suave(),block:'start'});else location.href=RAIZ+'calorias/calculadora-calorias-diarias/'};
  /* baja al detalle: el teclado del móvil se cierra antes, para que la pantalla ya tenga su alto */
  const bajaTu=b=>{b&&b.blur();setTimeout(()=>{if(det.hidden)return;det.scrollIntoView({behavior:suave(),block:'start'});$('#h-tu',det).focus({preventScroll:true})},tactil()?160:40)};
  let siguen=false;const ponCampo=(caja,alto)=>{const b=$('input',caja),s=$('.w-sug',caja),X=$('.pide-x',caja),I=$('.pide-ir',caja),O=b.id==='wpB'?'wpO':'wpP';let act=-1,ops=[];
  const cierra=()=>{s.hidden=true;b.setAttribute('aria-expanded','false');b.removeAttribute('aria-activedescendant');act=-1};
  const botones=()=>{X.hidden=!b.value;if(I)I.hidden=!b.value.trim()},vacia=()=>{b.value='';botones();cierra()};
  /* una cosa: las opciones que encajan, ya con su cantidad. Varias: primero «añadir todo» y debajo qué se ha entendido */
  const sugiere=()=>{
    botones();const it=leerComida(b.value,D,deC),si=it.filter(x=>x.l),no=it.filter(x=>x.nada).map(x=>x.nada);
    if(!it.length){cierra();return}
    const nec=leerNecesidad(b.value);if(nec){ops=[{nec}];s.dataset.no='';act=-1;s.innerHTML=`<button type="button" role="option" id="${O}0" tabindex="-1" data-i="0" class="todo"><b>Cuánto necesitas al día</b><span>${necTxt(nec)}</span></button>`;s.hidden=false;b.setAttribute('aria-expanded','true');return}
    const fila=(o,i)=>o.cad?`<button type="button" role="option" id="${O}${i}" tabindex="-1" data-i="${i}" class="todo"><b>Toda la carta</b><small class="notranslate">${esc(o.cad.n)}</small><span>${o.cad.hay} productos</span></button>`:`<button type="button" role="option" id="${O}${i}" tabindex="-1" data-i="${i}"${o.todo?' class="todo"':''}>${o.todo?'<b>Añadir todo</b>':`<b${o.a.ma?' translate="no"':''}>${esc(mayus(o.a.n))}</b><small>${[o.a.ma?`<i class="notranslate">${esc(o.a.ma)}</i>`:dicho(o),ops[0].todo?`${n1(o.g/pesa(o.a))} ${ud(o.a)}`:''].filter(Boolean).join(' · ')}</small>`}</button>`;
    /* cada cosa, con las palabras de quien la escribe, si los trozos cuadran con lo entendido */
    const tr=[/[,;\n]+/,/[,;\n]+|\s(?:y|e|and|et|und)\s/i].map(re=>b.value.split(re).map(x=>x.trim()).filter(Boolean)).find(l=>l.length===it.length);
    const uno=it.map((x,i)=>x.l&&{a:x.l[0],g:gramosDe(x.l[0],x.n,x.f),t:tr?tr[i]:`${n1(gramosDe(x.l[0],x.n,x.f))} g ${x.t}`}).filter(Boolean);
    ops=si.length>1?[{todo:uno},...uno]:si.length?variadas(si[0].l).map(a=>({a,g:gramosDe(a,si[0].n,si[0].f)})):[];
    const cd=cadenaDe(b.value);if(cd&&cd.id!==deC)ops.unshift({cad:cd});
    const mas=!ops[0]?.cad&&si.length===1&&si[0].l.length>6&&document.getElementById('explAl');
    s.innerHTML=ops.map(fila).join('')+(no.length&&!ops[0]?.cad?`<p>${no.map(x=>`No encuentro «${esc(x)}».`).join(' ')} Prueba con otro nombre o con sus ingredientes.</p>`:'')+(mas?`<button type="button" class="ver" tabindex="-1" data-ver>${si[0].l.some(a=>a.ma)?'Ver todos en la tabla':`Ver los ${si[0].l.length} en la tabla`}</button>`:'');
    s.dataset.no=no.join(', ');s.hidden=false;b.setAttribute('aria-expanded','true');act=-1;b.removeAttribute('aria-activedescendant');
  };
  const elige=o=>{if(!o)return;if(o.cad){if(document.getElementById('explAl')){vacia();b.blur();verTabla=true;tabla();dispatchEvent(new CustomEvent('nef-cadena',{detail:o.cad}))}else location.href=RAIZ+'calorias/'+o.cad.s+'/';return}
    if(o.nec){guardaNecesidad(o.nec);vacia();b.blur();irMeta();return}/* de varias cosas toca una: las demás siguen escritas, para no perderlas sin avisar */
    const queda=o.todo?s.dataset.no:ops[0]&&ops[0].todo?[...ops.slice(1).filter(x=>x!==o).map(x=>x.t),s.dataset.no].filter(Boolean).join(', '):'';(alto&&!siguen?pide:anade)(o.todo||[o]);siguen=!!queda;b.value=queda||'';botones();
    if(queda){sugiere();b.focus();return}cierra();
    /* desde la primera pantalla, la página baja sola al resultado; en el detalle se sigue apuntando */
    if(alto)bajaTu(b);else if(tactil())b.blur();else b.focus()};
  b.addEventListener('input',()=>{if(!b.value.trim())siguen=false;pideMarcas();sugiere()});b.addEventListener('focus',()=>{marcas('cadenas').then(()=>marcas('super')).catch(()=>{});if(b.value)sugiere()});
  /* la segunda mitad del supermercado, solo si lo escrito no sale con la primera */
  const pideMarcas=()=>{if(MK.p.super2||b.value.trim().length<4||!MK.F.some(f=>f.que==='super'))return;const it=leerComida(b.value,D,deC);if(it.some(x=>x.nada||x.l.filter(a=>a.ma).length<4&&(x.l[0].ma||x.l.length<4)))marcas('super2').catch(()=>{})};
  addEventListener('nef-catalogo',()=>{if(document.activeElement===b&&b.value){pideMarcas();if(!s.hidden)sugiere()}});
  /* Intro con una marca escrita («big mac») y su catálogo aún en camino: se espera por él, que si no se suma el genérico */
  const leido=()=>{const it=leerComida(b.value,D,deC);return !it.some(x=>x.nada)&&(!DE_MARCA.test(plano(b.value))||it.some(x=>x.l&&x.l[0].ma))},hayCat=()=>MK.F.some(f=>f.que==='cadenas')&&MK.F.some(f=>f.que==='super');
  const conIntro=async()=>{const t=b.value;if(!leido())marcas('super').catch(()=>{});for(const q of ['cadenas','super'])if(!leido()&&!MK.F.some(f=>f.que===q)){s.innerHTML='<p>Cargando…</p>';s.hidden=false;await marcas(q).catch(()=>{})}
    if(b.value===t){sugiere();if(ops.length)elige(ops[0])}};
  b.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(!s.hidden)cierra();else{b.value='';botones()}return}
    if(e.key==='Enter'&&act<0&&b.value.trim()&&!hayCat()&&!leido()){e.preventDefault();conIntro();return}
    if(s.hidden||!ops.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+ops.length+(act<0&&e.key==='ArrowUp'?1:0))%ops.length;$$('[role=option]',s).forEach((x,i)=>{x.classList.toggle('activa',i===act);x.setAttribute('aria-selected',i===act)});b.setAttribute('aria-activedescendant',O+act)}
    else if(e.key==='Enter'){e.preventDefault();elige(ops[Math.max(act,0)])}
  });
  if(b.value.trim()){pideMarcas();if(alto&&yaIntro)conIntro();else sugiere()}
  X.addEventListener('click',()=>{vacia();b.focus()});I&&I.addEventListener('click',()=>{if(!b.value.trim())return;sugiere();if(!leido()&&!hayCat())conIntro();else if(ops.length)elige(ops[Math.max(act,0)]);else b.focus()});
  s.addEventListener('mousedown',e=>e.preventDefault());
  s.addEventListener('click',e=>{if(e.target.closest('[data-ver]')){const q=trozosDe(b.value).map(x=>x.w.join(' ')).join(' ');vacia();b.blur();verTabla=true;tabla();dispatchEvent(new CustomEvent('nef-plato-busca',{detail:q}));return}
    const x=e.target.closest('[data-i]');if(x)elige(ops[+x.dataset.i])});
  document.addEventListener('click',e=>{if(!e.composedPath().includes(caja))cierra()});return b};
  const alto=ponCampo($('.pide',el),true),bajo=ponCampo($('.pide',det),false);
  (window.requestIdleCallback||setTimeout)(()=>marcas('cadenas').catch(()=>{}));
  const ponGramos=(l,g)=>{const x=plato[+l.dataset.i];x.g=Math.max(0,Math.round(g*pesa(porId[x.id])*10)/10);guarda();$('output',l).innerHTML=`${kc(porId[x.id],x.g)} <small>kcal</small>`;$('.w-que',l).textContent=medida(porId[x.id],x.g);pintaTotal()};
  L.addEventListener('input',e=>{const l=e.target.closest('.w-linea');if(l&&e.target.matches('input'))ponGramos(l,num(e.target.value))});
  L.addEventListener('focusin',e=>{if(e.target.matches('input'))e.target.select()});
  L.addEventListener('click',e=>{
    const p=e.target.closest('.w-paso');
    if(p){const l=p.closest('.w-linea'),x=plato[+l.dataset.i],a=porId[x.id],paso=a.x?1:a.u>=20?a.u:a.c&&a.ra?a.ra:x.g>=100?25:x.g>=30?10:5,g=Math.max(0,x.g/pesa(a)+(+p.dataset.d)*paso);$('input',l).value=String(Math.round(g*10)/10).replace('.',n1(.5)[1]);ponGramos(l,g);return}
    const q=e.target.closest('.w-x');if(!q)return;const i=+q.closest('.w-linea').dataset.i;plato.splice(i,1);guarda();pinta();($(`.w-linea[data-i="${Math.min(i,plato.length-1)}"] .w-x`,L)||(plato.length?bajo:alto)).focus({preventScroll:true});if(!plato.length)scrollTo({top:0,behavior:suave()})});
  det.addEventListener('click',e=>{const a=e.target.closest('[data-ac]');if(!a)return;
    if(a.dataset.ac==='sumar'){plato=junta(deHoy(),plato);plato.forEach(x=>{if(!porId[x.id])porId[x.id]=x.a});aparta([]);guarda();pinta();$('#h-tu',det).focus({preventScroll:true})}
    else if(a.dataset.ac==='vaciar'){plato=[];aparta([]);guarda();pinta();scrollTo({top:0,behavior:suave()});alto.focus({preventScroll:true})}
    else if(a.dataset.ac==='tabla'){verTabla=true;tabla();dispatchEvent(new Event('resize'));TB.scrollIntoView({behavior:suave(),block:'start'});const h=$('h2',TB);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
    else if(a.dataset.ac==='meta')irMeta();
    else{const t=total(),txt=plato.map(x=>`${enIdioma(mayus(porId[x.id].n))}${porId[x.id].ma?` (${porId[x.id].ma})`:''} · ${n1(x.g/pesa(porId[x.id]))} ${ud(porId[x.id])} · ${kc(porId[x.id],x.g)} kcal`).join('\n')+`\n${n0(t.k)} kcal · P ${n1(t.p)} g · H ${n1(t.h)} g · G ${n1(t.g)} g\n(nefralis)`;
      (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{a.textContent='Copiado'},()=>{a.textContent='No se ha podido copiar'});setTimeout(()=>{a.textContent='Copiar'},1600)}});
  addEventListener('nef-meta',pintaTotal);
  /* otras partes de la página (la tabla de alimentos) añaden con este evento */
  /* un plato escrito en el buscador de la portada entra tal cual, esté ya esta pantalla abierta o no */
  const llega=async()=>{const S=window.NefralisSitio,t=S&&S.pendiente;if(!t)return;S.pendiente='';if(t.ma){pide([{a:t,g:racion(t)}]);bajaTu();return}
    await marcas('cadenas').catch(()=>{});const it=leerComida(t,D);if(it.some(x=>x.nada)||DE_MARCA.test(plano(t)))await marcas('super').catch(()=>{});const l=leerComida(t,D).filter(x=>x.l).map(x=>({a:x.l[0],g:gramosDe(x.l[0],x.n,x.f)}));if(l.length)pide(l);bajaTu()};addEventListener('nef-plato-texto',llega);
  addEventListener('nef-plato',e=>{verTabla=true;const a=e.detail&&(e.detail.a||porId[e.detail.id]);if(a)anade([{a,g:e.detail.g||racion(a)}])});
  pinta();llega();
}

/* ───────── calorías y macros diarios (Mifflin-St Jeor, como el plan de la app) ───────── */
const COMIDAS={3:[['Desayuno',.3],['Comida',.4],['Cena',.3]],4:[['Desayuno',.25],['Comida',.35],['Merienda',.15],['Cena',.25]],5:[['Desayuno',.2],['Media mañana',.1],['Comida',.35],['Merienda',.1],['Cena',.25]]};
const RANGO_NEC=[['edad',14,90,'años','la edad'],['alto',120,230,'cm','la altura'],['peso',30,250,'kg','el peso']];
/* antes de tener los datos, la forma de lo que va a salir, sin cifras */
const FANTASMA=`<div class="w-fant" aria-hidden="true"><p class="w-kc"><b>0</b> kcal</p><div class="macros"><i class="p" style="flex-grow:26"></i><i class="h" style="flex-grow:48"></i><i class="g" style="flex-grow:26"></i></div><div class="w-com-lista">${COMIDAS[4].map(([n,f])=>`<div class="w-com"><span>${n}</span><i><em style="width:${Math.round(f/.35*100)}%"></em></i></div>`).join('')}</div></div>`;
function wNecesidades(el){
  /* sin datos suyos los campos van vacíos: una cifra con el peso de otra persona se lee como propia */
  const DE={sexo:'',edad:'',alto:'',peso:'',act:'1.375',obj:'mantener',comidas:4},suyos=()=>{const g=LS.leer('necesidades',{});return g.mio?g:{}};
  const v=Object.assign({},DE,suyos());
  if(!COMIDAS[v.comidas])v.comidas=4;
  el.innerHTML=`<div class="w-tit"><b>Tu objetivo diario</b></div>
    <div class="w-fila"><div class="w-c"><span>Sexo</span><div class="w-seg" data-k="sexo">${segHTML([['h','Hombre'],['m','Mujer']],v.sexo)}</div></div>
      <label class="w-c"><span>Edad</span><input class="w-in" data-k="edad" type="number" inputmode="numeric" min="14" max="90" value="${v.edad}"></label>
      <label class="w-c"><span>Altura · cm</span><input class="w-in" data-k="alto" type="number" inputmode="numeric" min="120" max="230" value="${v.alto}"></label>
      <label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="peso" type="text" inputmode="decimal" autocomplete="off" min="30" max="250" step="0.5" value="${v.peso}"></label></div>
    <div class="w-fila w-fila-act" style="margin-top:12px"><label class="w-c"><span>¿Cuánto te mueves?</span><select class="w-sel" data-k="act">
      ${[['1.2','Poco: casi todo el día sentado'],['1.375','Algo: deporte 1 o 2 días'],['1.55','Bastante: deporte 3 a 5 días'],['1.725','Mucho: deporte 6 o 7 días'],['1.9','Muchísimo: dos sesiones al día']].map(([a,t])=>`<option value="${a}"${a===v.act?' selected':''}>${t}</option>`).join('')}</select><small class="w-pista">Si trabajas de pie o cargando peso, elige uno más.</small></label>
      <div class="w-c"><span>Objetivo</span><div class="w-seg" data-k="obj">${segHTML([['perder','Perder peso'],['mantener','Mantener'],['ganar','Ganar peso']],v.obj)}</div></div></div>
    <div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    if(!v.sexo||RANGO_NEC.some(([k])=>!v[k])){$$('.w-in[data-k]',el).forEach(i=>i.removeAttribute('aria-invalid'));res.innerHTML='<p class="w-ayuda w-falta">Rellena los cuatro primeros datos y te sale aquí.</p>'+FANTASMA;LS.guardar('necesidades',v);LS.guardar('metaMacros',null);dispatchEvent(new Event('nef-meta'));return}
    const basal=10*v.peso+6.25*v.alto-5*v.edad+(v.sexo==='h'?5:-161),gasto=basal*num(v.act);
    const kcal=gasto*(v.obj==='perder'?.85:v.obj==='ganar'?1.1:1);
    const p=v.peso*(v.obj==='perder'?2:v.obj==='ganar'?1.8:1.6),g=Math.max(kcal*.25/9,v.peso*.6),h=Math.max(0,(kcal-p*4-g*9)/4);
    /* Dosier §04: si el método no cubre el caso, decirlo sin inventar una cifra. Mifflin-St Jeor es una
       fórmula de adultos: con un niño de 8 años o 300 kg daba un número que nadie debería seguir. */
    const fuera=RANGO_NEC.filter(([k,a,b])=>!(v[k]>=a&&v[k]<=b));
    $$('.w-in[data-k]',el).forEach(i=>{if(fuera.some(f=>f[0]===i.dataset.k))i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid')});
    if(fuera.length){res.innerHTML=`<p class="w-ayuda w-fuera">Este cálculo cubre ${RANGO_NEC.map(([,a,b,u])=>`de ${a} a ${b} ${u}`).join(', ').replace(/, ([^,]*)$/,' y $1')}. Fuera de ese rango no damos una cifra: sería inventada.${fuera.some(f=>f[0]==='edad')?' Para menores de 14 años, consulta con su pediatra.':''}</p>`;LS.guardar('necesidades',v);return}
    if(!(basal>0)||!(v.peso>0)){res.innerHTML='<p class="w-ayuda">Revisa los datos.</p>';return}
    const lista=COMIDAS[v.comidas],max=Math.max(...lista.map(x=>x[1])),pp=p/lista.length;
    const dif=Math.abs(Math.round(kcal)-Math.round(gasto));
    res.innerHTML=`<p class="w-meta">${v.obj==='perder'?'Para perder peso, come unas':v.obj==='ganar'?'Para ganar peso, come unas':'Para mantenerte, come unas'}</p>`+cifras(kcal,...[p,h,g].map(Math.round)).replace('<span>kcal</span>','<span>kcal al día</span>')+`<p class="w-ayuda">Gastas unas <b>${n0(gasto)} kcal</b> al día. ${v.obj==='perder'?`Son ${n0(dif)} menos, un 15 %.`:v.obj==='ganar'?`Son ${n0(dif)} más, un 10 %.`:'Comiendo lo mismo, tu peso no cambia.'} Es una estimación (fórmula de Mifflin-St Jeor). Si en 2 o 3 semanas tu peso no va como esperas, sube o baja 100 kcal.</p>
      <div class="w-comidas"><b class="w-com-tit">Repartir en comidas</b><div class="w-comidas-cab"><span>Comidas al día</span><div class="w-seg w-seg-peq" role="group" aria-label="Número de comidas">${[3,4,5].map(n=>`<button type="button" data-comidas="${n}" aria-pressed="${n===v.comidas}">${n}</button>`).join('')}</div></div>
        <div class="w-com-lista">${lista.map(([n,f])=>`<div class="w-com"><span>${n}</span><i aria-hidden="true"><em style="width:${Math.round(f/max*100)}%"></em></i><b>${n0(kcal*f)} kcal</b><small>${n0(pp)} g prot.</small></div>`).join('')}</div>
</div>`;
    LS.guardar('necesidades',v);LS.guardar('metaKcal',Math.round(kcal));LS.guardar('metaMacros',{k:Math.round(kcal),p:Math.round(p),h:Math.round(h),g:Math.round(g)});dispatchEvent(new Event('nef-meta'));
  };
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;v[k]=k==='act'?e.target.value:num(e.target.value);v.mio=true;pinta()});
  $$('.w-seg[data-k]',el).forEach(s=>seg(s,x=>{v[s.dataset.k]=x;v.mio=true;pinta()}));
  /* datos dichos en otro campo («peso 110 kilos y mido 1,78») */
  addEventListener('nef-necesidad',()=>{Object.assign(v,suyos());$$('.w-in[data-k]',el).forEach(i=>{i.value=v[i.dataset.k]});$$('.w-seg[data-k]',el).forEach(s=>$$('button',s).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v[s.dataset.k])));pinta()});
  res.addEventListener('click',e=>{const b=e.target.closest('[data-comidas]');if(!b)return;v.comidas=+b.dataset.comidas;pinta();const n=$(`[data-comidas="${v.comidas}"]`,res);if(n)n.focus()});
  pinta();
}

/* ───────── nivel de fuerza: escalón de Nefralis y top % ───────── */
const slugEsc=s=>norm(s);
function nivelDe(valor,umbrales,top){
  let i=0;for(let k=0;k<umbrales.length;k++)if(valor>=umbrales[k])i=k;
  const sig=umbrales[i+1],frac=sig!=null?Math.min(1,Math.max(0,(valor-umbrales[i])/(sig-umbrales[i]||1))):Math.min(1,(valor-umbrales[i])/(umbrales[i]*.15||1));
  const a=Math.log(top[i]),b=Math.log(i+1<top.length?top[i+1]:0.01);
  return {i,frac,top:Math.exp(a+(b-a)*frac),sig};
}
const fTop=t=>t>=10?n0(t):t>=1?n1(t):(Math.round(t*100)/100).toLocaleString('es-ES');
const fSup=s=>s>=99?(Math.floor(s*100)/100).toLocaleString('es-ES'):s>=90?n1(s):n0(s);
async function wFuerza(el){
  const fijo=el.dataset.id||'';
  /* la marca, solo si es suya: ni la de ejemplo ni la de otro ejercicio (60 kg de banca no son 60 kg de tríceps) */
  const v=Object.assign({id:'press_banca_barra',sexo:'h',pc:80,kg:'',reps:''},LS.leer('fuerza',{})),deAntes=v.id;if(fijo)v.id=fijo;{const m=guardadas()[v.id];if(m){v.reps=m.reps;v.kg=m.kg||''}else if(v.id!==deAntes)v.kg=v.reps=''}
  el.innerHTML='<div class="w-tit"><b>¿Qué nivel tienes?</b><span>Cargando…</span></div>';
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los ejercicios. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.ej.map(e=>[e.id,e]));if(!porId[v.id])v.id='press_banca_barra';
  el.innerHTML=`<div class="w-tit"><b>Tu nivel de fuerza</b></div>
    ${fijo?'':`<label class="w-c w-cual" style="margin-bottom:12px"><span>Ejercicio</span><select class="w-sel" data-k="id">${[...new Set(D.ej.map(e=>e.m))].map(m=>`<optgroup label="${esc(m)}">${D.ej.filter(e=>e.m===m).map(e=>`<option value="${e.id}"${e.id===v.id?' selected':''}>${esc(e.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>`}
    <div class="w-fila"><div class="w-c"><span>Sexo</span><div class="w-seg" data-k="sexo">${segHTML([['h','Hombre'],['m','Mujer']],v.sexo)}</div></div>
      <label class="w-c" data-solo="0"><span>Tu peso · kg</span><input class="w-in" data-k="pc" type="text" inputmode="decimal" autocomplete="off" min="30" max="250" step="0.5" value="${v.pc}"></label>
      <label class="w-c" data-solo="0"><span>Levantas · kg</span><input class="w-in" data-k="kg" type="text" inputmode="decimal" autocomplete="off" min="0" step="0.5" value="${v.kg}"></label>
      <label class="w-c"><span data-reps>Repeticiones</span><input class="w-in" data-k="reps" type="number" inputmode="numeric" min="1" max="200" value="${v.reps}"></label></div>
    <div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    const e=porId[v.id],peso=e.t===0;
    $$('[data-solo]',el).forEach(x=>x.hidden=!peso);$('[data-reps]',el).textContent=e.t===2?'Segundos':'Repeticiones';
    const base=v.sexo==='h'?e.h:e.f,um=peso?base.map(x=>Math.round(x*v.pc*2)/2):base,uni=peso?'kg':e.t===2?'s':'reps';
    const rm=peso?(v.reps<=1?v.kg:v.kg*(1+v.reps/30)):v.reps;
    /* qué pide cada escalón, a tu peso: se ve antes de escribir ninguna marca */
    const peld=i=>fijo||peso&&!(v.pc>0)?'':`<ol class="w-peld">${D.esc.map((n,k)=>`<li${k===i?' class="aqui"':k<i?' class="hecho"':''}><b>${peso?n1(um[k]):n0(um[k])}</b><span>${esc(n)}</span></li>`).join('')}</ol><p class="w-peld-n">${peso?(v.pc>0?`Kilos a una repetición con ${n1(v.pc)} kg de peso corporal.`:''):e.t===2?'Segundos seguidos.':'Repeticiones seguidas.'}</p>`;
    if(!(rm>0)||!(v.reps>0)||(peso&&!(v.pc>0))){res.innerHTML=`<p class="w-ayuda w-falta">${peso?'Escribe cuántos kilos levantas y cuántas veces, y te sale aquí.':e.t===2?'Escribe cuántos segundos aguantas, y te sale aquí.':'Escribe cuántas haces seguidas, y te sale aquí.'}</p>
      <div class="w-escalera" aria-hidden="true">${D.esc.map((n,i)=>`<i style="--h:${((i+2)/13).toFixed(3)}">${i===0||i===11?`<img src="${RAIZ}assets/escalones/m/${slugEsc(n)}.webp" alt="" width="100" height="100"${i?' class="falta"':''}>`:''}</i>`).join('')}</div>${peld(-1)||'<div class="w-escala-pie"><span>Iniciado</span><span>Titán</span></div>'}`;if(v.mio)LS.guardar('fuerza',v);return}
    const r=nivelDe(rm,um,D.top),nombre=D.esc[r.i];
    const falta=r.sig!=null?r.sig-rm:0;
    const gm=guardadas()[v.id],yaG=!!gm&&gm.reps===v.reps&&(!peso||gm.kg===v.kg);
    res.innerHTML=`<div class="w-nivel"><div>${fijo?'':`<em>${esc(e.n)}</em>`}<b>${esc(nombre)}</b><p>Superas al <strong>${fSup(100-r.top)} %</strong> de quienes entrenan</p>${peso?`<p>Tu máximo a una repetición: <b>${n1(rm)} kg</b> <small>(1RM, fórmula de Epley)</small></p>`:''}</div></div>
      <div class="w-escalera" role="img" aria-label="Escalón ${r.i+1} de 12: ${esc(nombre)}">${D.esc.map((n,i)=>`<i class="${i<r.i?'hecho':i===r.i?'aqui':''}" style="--h:${((i+2)/13).toFixed(3)}" title="${esc(n)}: ${peso?n1(um[i])+' kg':n0(um[i])+' '+uni}">${i===r.i?`<em style="--f:${r.frac.toFixed(2)}"></em><img src="${RAIZ}assets/escalones/m/${slugEsc(n)}.webp" alt="" width="100" height="100">`:''}${i===11&&r.i<10?`<img class="falta" src="${RAIZ}assets/escalones/m/titan.webp" alt="" width="100" height="100">`:''}</i>`).join('')}</div>${peld(r.i)||'<div class="w-escala-pie"><span>Iniciado</span><span>Titán</span></div>'}
      <p class="w-sig">${r.sig!=null?`<span>Siguiente: <b>${esc(D.esc[r.i+1])}</b>, a ${peso?n1(r.sig)+' kg de 1RM':n0(r.sig)+' '+uni}</span><span>Te ${!peso&&Math.ceil(falta)===1?'falta':'faltan'} <b>${peso?n1(falta)+' kg':n0(Math.ceil(falta))+' '+(Math.ceil(falta)===1?(e.t===2?'segundo':'rep'):(e.t===2?'segundos':'reps'))}</b></span>`:'<span>Último escalón: <b>Titán</b>. Menos del 0,1 % llega aquí.</span>'}</p>
      <div class="w-acciones"><button type="button" class="w-guardar" data-guardar aria-pressed="${yaG}">${yaG?'Guardada':'Guardar en mi perfil'}</button>
      ${fijo?'':`<a href="${RAIZ}ejercicios/${e.s}/">Ver la ficha</a>`}</div>`;
    LS.guardar('fuerza',v);
    document.dispatchEvent(new CustomEvent('nef-fuerza',{detail:{id:v.id,um,i:r.i,sexo:v.sexo,pc:v.pc,nombre}}));
  };
  /* mio: el peso y el sexo los ha escrito la persona (no son los de partida); otras partes de la web solo los usan entonces */
  el.addEventListener('input',x=>{const k=x.target.dataset.k;if(!k)return;v[k]=k==='id'?x.target.value:num(x.target.value);if(k==='pc')v.mio=true;pinta()});
  seg($('.w-seg',el),x=>{v.sexo=x;v.mio=true;pinta()});
  /* guardar la marca de este ejercicio en el perfil de fuerza (solo este navegador) */
  res.addEventListener('click',x=>{if(!x.target.closest('[data-guardar]'))return;const e=porId[v.id],M=guardadas();
    M[v.id]={kg:e.t===0?v.kg:0,reps:v.reps,t:Date.now()};LS.guardar('marcas',M);v.mio=true;pinta();dispatchEvent(new Event('nef-marcas'))});
  /* el perfil de fuerza pide calcular un ejercicio concreto */
  if(!fijo)addEventListener('nef-elige',x=>{const id=x.detail&&x.detail.id;if(!porId[id])return;v.id=id;const m=guardadas()[id];if(m){v.reps=m.reps;if(m.kg)v.kg=m.kg}else v.kg=v.reps='';
    const sel=$('[data-k="id"]',el);if(sel)sel.value=id;$('[data-k="kg"]',el).value=v.kg;$('[data-k="reps"]',el).value=v.reps;pinta();
    el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
    setTimeout(()=>{const f=$(porId[id].t===0?'[data-k="kg"]':'[data-k="reps"]',el);if(f){f.focus({preventScroll:true});f.select&&f.select()}},350)});
  /* «press banca 100 x 5» escrito en el buscador de Ejercicios */
  if(!fijo){const pon=d=>{if(!d||!porId[d.id])return;if(v.id!==d.id&&!(d.reps>0)){const m=guardadas()[d.id];v.reps=m?m.reps:'';v.kg=m&&m.kg||''}v.id=d.id;if(d.kg>0)v.kg=d.kg;if(d.reps>0)v.reps=d.reps;const s=$('[data-k="id"]',el);if(s)s.value=d.id;$('[data-k="kg"]',el).value=v.kg;$('[data-k="reps"]',el).value=v.reps;pinta()};
    addEventListener('nef-marca',x=>pon(x.detail));if(MARCA){pon(MARCA);return}}
  pinta();
}
let MARCA=null;addEventListener('nef-marca',x=>{MARCA=x.detail});
const guardadas=()=>LS.leer('marcas',{});

/* ───────── perfil de fuerza: las marcas guardadas, cada una con su escalón, y el escalón medio ───────── */
const BASICOS=['press_banca_barra','sentadilla_barra','peso_muerto_barra','press_militar_barra','dominadas'];
async function wPerfil(el){
  el.innerHTML='<div class="w-tit"><b>Tu perfil de fuerza</b><span>Cargando…</span></div>';
  let D;try{D=await cargar()}catch(e){el.innerHTML='<p class="w-hueco">No se han podido cargar los ejercicios. Recarga la página.</p>';return}
  const porId=Object.fromEntries(D.ej.map(e=>[e.id,e]));
  const img=(i,t)=>`<img src="${RAIZ}assets/escalones/${t>50?'m':'p'}/${slugEsc(D.esc[i])}.webp" alt="" width="${t}" height="${t}" loading="lazy">`;
  const pinta=()=>{
    const v=Object.assign({sexo:'h',pc:80},LS.leer('fuerza',{})),M=guardadas();
    const filas=Object.entries(M).filter(([id])=>porId[id]).map(([id,m])=>{const e=porId[id],peso=e.t===0,base=v.sexo==='h'?e.h:e.f,um=peso?base.map(x=>x*v.pc):base,
      rm=peso?(m.reps<=1?m.kg:m.kg*(1+m.reps/30)):m.reps;return {id,e,m,peso,r:nivelDe(rm,um,D.top)}}).sort((a,b)=>b.r.i-a.r.i||b.r.frac-a.r.frac);
    const faltan=BASICOS.filter(id=>porId[id]&&!M[id]);
    const chips=faltan.length?`<div class="w-perfil-anade"><span>${filas.length?'Añade':'Empieza por'}</span>${faltan.map(id=>`<button type="button" data-elige="${id}">${esc(porId[id].n)}</button>`).join('')}</div>`:'';
    if(!filas.length){el.innerHTML=`<div class="w-tit"><b>Tu perfil de fuerza</b></div>
      <p class="w-hueco">Guarda una marca y verás aquí tu escalón en cada ejercicio.</p>${chips}`;dispatchEvent(new CustomEvent('nef-perfil-total',{detail:{n:0}}));return}
    const media=filas.reduce((t,f)=>t+f.r.i+f.r.frac,0)/filas.length,gi=Math.min(11,Math.floor(media)),top=filas[0],floja=filas.length>1?filas[filas.length-1]:null;
    el.innerHTML=`<div class="w-tit"><b>Tu perfil de fuerza</b><span>${filas.length} ${filas.length===1?'ejercicio':'ejercicios'}</span></div>
      <div class="w-perfil-cab">${img(gi,84)}<div><em>${filas.length>1?'Escalón medio':'Tu escalón'}</em><b>${esc(D.esc[gi])}</b><p>${filas.length>1?`Tu punto fuerte: <strong>${esc(top.e.n)}</strong>${floja&&floja.r.i<top.r.i?` · por subir: ${esc(floja.e.n)}`:''}`:'Guarda más ejercicios para ver tu escalón medio.'}</p></div></div>
      <ul class="w-perfil-lista">${filas.map(f=>`<li>${img(f.r.i,40)}<button type="button" class="w-perfil-n" data-elige="${f.id}"><b>${esc(f.e.n)}</b><small>${esc(D.esc[f.r.i])} · top ${fTop(f.r.top)} % · ${f.peso?`${n1(f.m.kg)} kg × ${n0(f.m.reps)}`:`${n0(f.m.reps)} ${f.e.t===2?'s':'reps'}`}</small></button><span class="w-perfil-esc" aria-hidden="true">${f.r.i+1}</span><button type="button" class="w-x" data-quita="${f.id}" aria-label="Quitar ${esc(f.e.n)} del perfil">×</button></li>`).join('')}</ul>${chips}
      `;dispatchEvent(new CustomEvent('nef-perfil-total',{detail:{n:filas.length,esc:D.esc[gi],l:filas.map(f=>[f.id,f.r.i])}}));
  };
  el.addEventListener('click',e=>{const q=e.target.closest('[data-quita]');if(q){const M=guardadas();delete M[q.dataset.quita];LS.guardar('marcas',M);pinta();dispatchEvent(new Event('nef-marcas'));return}
    const c=e.target.closest('[data-elige]');if(c)dispatchEvent(new CustomEvent('nef-elige',{detail:{id:c.dataset.elige}}))});
  document.addEventListener('nef-fuerza',pinta);addEventListener('nef-marcas',pinta);
  pinta();
}
/* la tabla de escalones de la ficha sigue a la calculadora (tu peso y tu sexo) */
document.addEventListener('nef-fuerza',e=>{const t=$('[data-tabla-escalones]');if(!t)return;const d=e.detail;
  $$('tbody tr',t).forEach((tr,i)=>{tr.classList.toggle('yo',i===d.i);const c=$('[data-um]',tr);if(c)c.textContent=(Math.round(d.um[i]*10)/10).toLocaleString('es-ES')});
  const p=$('[data-tabla-pie]');if(p&&t.dataset.ratio)p.textContent=`Para ${d.sexo==='h'?'un hombre':'una mujer'} de ${n1(d.pc)} kg.`});

/* ───────── directorios: un grupo cada vez; al escribir se busca en todos ───────── */
function wFiltro(inp){
  const zona=document.getElementById(inp.dataset.filtra),vacio=$('.al-vacio',zona),gs=$$('.s-grupo',zona),bs=$$('[data-grupo]',zona);
  let elegido=gs[0].id;
  /* palabras sueltas, en cualquier orden, en español o en el idioma de la web; si no hay nada, se corrige la errata */
  const de=a=>norm((a.dataset.q||'')+' '+a.textContent),casa=q=>{const w=q.split(/\s+/).filter(x=>!/^(de|del|la|el|los|las|con|para|en|y|ejercicios?)$/.test(x));return a=>{const t=de(a);return w.every(x=>t.includes(x)||x.length>4&&/s$/.test(x)&&t.includes(x.slice(0,-1)))}};
  const pinta=()=>{const q=norm(inp.value.trim());let hay=0,es=casa(q);
    if(q){const l=$$('.s-item',zona);if(!l.some(es)){const voc=new Set(l.flatMap(a=>de(a).split(/[^a-z0-9]+/)).filter(w=>w.length>3)),c=q.split(/\s+/).map(w=>voc.has(w)||w.length<4?w:parecida(w,voc)).join(' ');es=casa(c)}}
    gs.forEach(g=>{let n=0;$$('.s-item',g).forEach(a=>{const ok=!q||es(a);a.hidden=!ok;if(ok)n++});g.hidden=q?!n:g.id!==elegido;g.toggleAttribute('data-solo',!q);const s=$('h3 span',g);if(s){s.dataset.n=s.dataset.n||s.textContent;s.textContent=q?n:s.dataset.n}if(!g.hidden)hay+=n});
    bs.forEach(b=>b.setAttribute('aria-selected',String(!q&&b.dataset.grupo===elegido)));zona.dataset.ve=q?'busca':elegido;vacio.hidden=!!hay};
  const elige=id=>{if(!gs.some(g=>g.id===id))return false;elegido=id;inp.value='';pinta();const b=bs.find(x=>x.dataset.grupo===id),t=b.parentNode;if(t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2});return true};
  zona.addEventListener('click',e=>{const b=e.target.closest('[data-grupo]');if(b)elige(b.dataset.grupo)});
  const hall=inp.closest('.hall'),ir=hall&&$('.pide-ir',hall),no=hall&&$('.pide-no',hall),baja=()=>zona.closest('section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  const dice=()=>{if(!hall)return;const q=!!inp.value.trim(),n=q?$$('.s-item:not([hidden])',zona).length:0;ir.hidden=!n;no.textContent=!q?'':n===1?'1 ejercicio':n?n0(n)+' ejercicios':vacio.textContent};
  inp.addEventListener('input',()=>{pinta();dice()});
  if(hall){ir.addEventListener('click',baja);inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!ir.hidden){e.preventDefault();inp.blur();baja()}})}
  const deHash=()=>{if(elige(decodeURIComponent(location.hash.slice(1))))zona.closest('section').scrollIntoView()};
  addEventListener('hashchange',deHash);pinta();if(location.hash)deHash();
}

/* ───────── 1RM y porcentajes ───────── */
function wRm(el){
  const v=Object.assign({kg:80,reps:5},LS.leer('rm',{}));
  el.innerHTML=`<div class="w-tit"><b>Tu repetición máxima</b><span>Epley y Brzycki</span></div>
    <div class="w-fila"><label class="w-c"><span>Peso · kg</span><input class="w-in" data-k="kg" type="text" inputmode="decimal" autocomplete="off" min="0" step="0.5" value="${v.kg}"></label>
      <label class="w-c"><span>Repeticiones</span><input class="w-in" data-k="reps" type="number" inputmode="numeric" min="1" max="30" value="${v.reps}"></label></div><div class="w-res" aria-live="polite"></div>`;
  const res=$('.w-res',el);
  const pinta=()=>{
    if(!(v.kg>0)||!(v.reps>=1)){res.innerHTML='<p class="w-ayuda">Escribe el peso y las repeticiones.</p>';return}
    const ep=v.reps<=1?v.kg:v.kg*(1+v.reps/30),br=v.reps<=1?v.kg:v.reps<37?v.kg*36/(37-v.reps):ep;
    res.innerHTML=`<div class="w-cifras" style="grid-template-columns:1fr 1fr"><div class="w-cifra k"><b>${n1(ep)} kg</b><span>1RM · Epley</span></div><div class="w-cifra g"><b>${n1(br)} kg</b><span>1RM · Brzycki</span></div></div>
      <div class="s-tabla-caja" style="margin-top:14px"><table class="s-tabla"><thead><tr><th>% del 1RM</th><th>Peso</th><th>Reps aprox.</th></tr></thead><tbody>${[95,90,85,80,75,70,65,60,50].map(p=>`<tr><td>${p} %</td><td>${n1(Math.round(ep*p/100*2)/2)} kg</td><td>${Math.max(1,Math.round(30*(100/p-1)))}</td></tr>`).join('')}</tbody></table></div>
      <p class="w-ayuda">Pesos redondeados a medio kilo, sobre el 1RM de Epley.</p>`;
    LS.guardar('rm',v);
  };
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){v[k]=num(e.target.value);pinta()}});
  pinta();
}

/* ───────── cuánto ejercicio quema la ración: sigue a la calculadora de gramos y a tu peso, si ya lo has escrito en otra calculadora ───────── */
function quemar(){
  const z=$('[data-quemar]');if(!z)return;
  const fz=LS.leer('fuerza',{}),nc=LS.leer('necesidades',{}),pcG=[fz.mio&&fz.pc,nc.mio&&nc.peso].map(Number).find(x=>x>=30&&x<=250),pc=pcG||70;
  const dur=m=>{m=Math.max(1,Math.round(m));return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'};
  const pinta=(g,kcal)=>{
    $('[data-q-kcal]',z).textContent=n0(kcal)+' kcal';
    $('[data-q-de]',z).textContent=`tienen ${n0(g)} g de ${z.dataset.n}. Para gastarlas hacen falta, más o menos:`;
    $$('[data-met]',z).forEach(b=>{b.textContent=kcal>=1?dur(kcal/(+b.dataset.met*3.5*pc/200)):'—'})};
  const s=$('[data-q-pc]');if(s)s.textContent=n1(pc);
  /* la primera vez se deja el texto de la página (la ración habitual), salvo que haya un peso tuyo guardado */
  let primera=true;
  document.addEventListener('nef-gramos',e=>{const ini=primera;primera=false;if(ini&&!pcG)return;pinta(e.detail.g,e.detail.kcal)});
}

/* ───────── la rutina se pide aquí y se abre hecha en la aplicación ───────── */
function wRutina(el){
  el.classList.remove('w');
  el.innerHTML=`<form class="pide"><label class="s-salto" for="wrQ">Describe la rutina que quieres</label>${LUPA}<input id="wrQ" type="text" autocomplete="off" autocapitalize="none" enterkeyhint="go" placeholder="Ganar músculo, 4 días…" data-ej="Ganar músculo, 4 días|Empezar de cero, 3 días|Fuerza, 5 días|En casa, 2 días"><button type="submit" class="pide-ir" hidden aria-label="Ver el resultado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>`;
  const i=$('input',el),va=t=>{location.href=RAIZ+'#rutinas'+(t.trim()?'='+encodeURIComponent(t.trim()):'')};
  $('form',el).addEventListener('submit',e=>{e.preventDefault();if(i.value.trim())va(i.value)});i.addEventListener('input',()=>{$('.pide-ir',el).hidden=!i.value.trim()});
}
/* ───────── deportes: el friso se desplaza hasta el elegido y el botón lleva a su plan ───────── */
/* en el móvil, un listado largo enseña doce y se abre entero al pedirlo; los enlaces están siempre en la página */
function acorta(raiz){
  $$('.s-rejilla',raiz).forEach(r=>{if(r.dataset.corta||r.children.length<17)return;r.dataset.corta='si';
    const b=document.createElement('button');b.type='button';b.className='btn btn-sec s-mas';b.textContent='Ver más';r.after(b);
    b.addEventListener('click',()=>{r.dataset.corta='no';b.hidden=true;r.children[12].focus({preventScroll:true})})})}
const W={rutina:wRutina,gramos:wGramos,plato:wPlato,necesidades:wNecesidades,fuerza:wFuerza,rm:wRm,perfil:wPerfil};
function montar(raiz=document){
  $$('[data-w]',raiz).forEach(el=>{if(el.dataset.listo)return;el.dataset.listo='1';el.classList.add('w');W[el.dataset.w]&&W[el.dataset.w](el)});
  $$('[data-filtra]',raiz).forEach(i=>{if(i.dataset.listo)return;i.dataset.listo='1';wFiltro(i)});
  if(raiz===document)acorta(raiz);
}
window.NefralisSitio={piezaDe,cadenaDe,marcas,buscaMarca,deMarca,MK,DE_MARCA,plano,leerNecesidad,necTxt,guardaNecesidad,montar,datos:cargar,nivelDe,leerComida,parecida,buscaAl,esComida,raices,gramosDe,racion,unidadDe};

/* ───────── anuncios ───────── */
function anuncios(){
  if(!ADS.cliente)return;
  const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.cliente;document.head.appendChild(s);
  $$('.anuncio').forEach(a=>{a.classList.add('activo');a.innerHTML=`<ins class="adsbygoogle" style="display:block" data-ad-client="${ADS.cliente}" data-ad-format="auto" data-full-width-responsive="true"${a.dataset.hueco?` data-ad-slot="${a.dataset.hueco}"`:''}></ins>`;(window.adsbygoogle=window.adsbygoogle||[]).push({})});
}

/* ═════════════ Las gráficas se dibujan ═════════════
   La primera vez que una gráfica entra en pantalla, se dibuja: las barras crecen, la curva se traza, los escalones suben de uno
   en uno y las cifras corren. Si cambia mientras se mira, va del valor de antes al de ahora. Al escribir en un campo el
   resultado cambia al momento, sin animación. Con «menos movimiento» no se mueve nada.
   El texto no se toca (la cifra que corre es un ::after), así que ni el lector de pantalla ni los idiomas se enteran. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate||!window.IntersectionObserver)return;
  const SALE='cubic-bezier(.2,.7,.2,1)',LARGO=800,CORTO=350,suave=x=>1-Math.pow(1-x,3);
  const BARRA='.relleno,.obj-barra>i,.esc-b>i,.pista>i,.w-barra>i,.w-com em,.bs-prog b,.s-vr>i',PILA='.macros,.barra,.barra-macros',
    CIFRA='.w-kc>b,.w-cifra b,.w-mac b,.kpis b,.w-nivel strong,.s-mac b',TODO=[BARRA,PILA,CIFRA,'svg.grafico','.w-escalera','.mapa-musc','.mapa','.semana'].join();
  let antes=new Map(),tecla=-1e9;
  addEventListener('input',()=>{tecla=performance.now()},true);addEventListener('hashchange',()=>{antes=new Map()});
  /* la misma gráfica repintada se reconoce por su sitio: el contenedor con id más cercano, su clase y su orden dentro de él */
  const clave=el=>{const c=el.closest('[id]')||document.body,t=el.tagName+'.'+(el.getAttribute('class')||'').split(' ')[0];return c.id+'|'+t+'|'+[...c.getElementsByTagName(el.tagName)].indexOf(el)};
  /* lo que aún no se ve espera quieto en su primer fotograma y arranca al asomar */
  const vigia=new IntersectionObserver(l=>l.forEach(x=>{if(!x.isIntersecting)return;vigia.unobserve(x.target);const f=x.target._mueve;delete x.target._mueve;f&&f()}),{rootMargin:'0px 0px -6% 0px'});
  const espera=(el,f)=>{el._mueve=f;vigia.observe(el)};
  /* un dato que cambia fuera de la vista ya está cambiado cuando se llega a él: nunca se queda enseñando el de antes */
  const seVe=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight*.94&&r.width>0};
  const anima=(el,cuadros,o)=>{const a=el.animate(cuadros,Object.assign({duration:LARGO,easing:SALE,fill:'backwards'},o));a.pause();return a};
  const juntas=(el,l)=>{if(l.length)espera(el,()=>l.forEach(a=>a.play()))};
  const escalon=(n,max=420)=>i=>Math.min(i*(max/Math.max(n,1)),i*45);

  const NUM=/\d[\d.,]*/;
  function lee(t){const m=t.match(NUM);if(!m)return null;let s=m[0].replace(/[.,]$/,'');const d=s.match(/([.,])(\d{1,2})$/),dec=d?d[2].length:0,coma=d?d[1]:',',mil=coma===','?'.':',';
    return{v:parseFloat(s.split(mil).join('').replace(coma,'.')),di:x=>{let[e,f]=x.toFixed(dec).split('.');if(s.includes(mil))e=e.replace(/\B(?=(\d{3})+$)/g,mil);return t.replace(s,f?e+coma+f:e)}}}
  function cifra(el,k){
    if(el.childElementCount)return;const n=lee(el.textContent);if(!n)return;
    const a=antes.get(k),de=a?a.ahora():0,toca=a?CORTO+100:LARGO;let t0=0,v=n.v;
    antes.set(k,{ahora:()=>t0?de+(v-de)*suave(Math.min(1,(performance.now()-t0)/toca)):v});
    if(Math.abs(de-v)<1e-6||performance.now()-tecla<80||a&&!seVe(el))return;
    el.style.setProperty('--tinta',getComputedStyle(el).color);el.dataset.corre=n.di(de);
    espera(el,()=>{t0=performance.now();const paso=()=>{const p=(performance.now()-t0)/toca;if(p>=1||!el.isConnected){delete el.dataset.corre;el.style.removeProperty('--tinta');return}
      el.dataset.corre=n.di(de+(v-de)*suave(p));requestAnimationFrame(paso)};paso()});
  }
  function barra(el,k,i){
    const v=parseFloat(el.style.width)||0,a=antes.get(k);antes.set(k,v);if(!v||a===v||performance.now()-tecla<80||a!=null&&!seVe(el.parentNode))return;
    el.style.transformOrigin='0 50%';juntas(el.parentNode,[anima(el,{transform:[`scaleX(${(a||0)/v})`,'scaleX(1)']},{duration:a==null?LARGO:CORTO,delay:a==null?Math.min(i,8)*40:0})]);
  }
  function pila(el,k){
    const h=[...el.children],v=h.map(x=>parseFloat(x.style.flexGrow||x.style.width)||0),a=antes.get(k);antes.set(k,v);
    if(!h.length||a&&(a.join()===v.join()||!seVe(el))||performance.now()-tecla<80)return;
    if(a&&a.length===v.length){const p=h[0].style.flexGrow?'flexGrow':'width',u=p==='width'?'%':'';juntas(el,h.map((x,i)=>anima(x,{[p]:[a[i]+u,v[i]+u]},{duration:CORTO})))}
    else if(!a)juntas(el,[anima(el,{clipPath:['inset(0 100% 0 0)','inset(0)']})]);
  }
  /* curva: el trazo avanza y los puntos salen a su paso; columnas: crecen desde abajo, de izquierda a derecha */
  function grafico(el,k){
    const firma=el.innerHTML.length+':'+(el.querySelector('polyline')?.getAttribute('points')||'');if(antes.get(k)===firma)return;antes.set(k,firma);
    const l=[],r=[...el.querySelectorAll('rect')],c=[...el.querySelectorAll('circle')],er=escalon(r.length);
    r.forEach((x,i)=>{x.style.transformBox='fill-box';x.style.transformOrigin='50% 100%';l.push(anima(x,{transform:['scaleY(0)','scaleY(1)']},{duration:600,delay:er(i)}))});
    el.querySelectorAll('polyline').forEach(x=>{const n=x.getTotalLength?.()||0;if(!n)return;const g=anima(x,{strokeDasharray:[`${n} ${n}`,`${n} ${n}`],strokeDashoffset:[n,0]},{duration:1000,easing:'cubic-bezier(.45,0,.2,1)'});l.push(g)});
    el.querySelectorAll('polygon').forEach(x=>l.push(anima(x,{opacity:[0,1]},{duration:700,delay:450})));
    c.forEach((x,i)=>{x.style.transformBox='fill-box';x.style.transformOrigin='center';l.push(anima(x,{opacity:[0,1],transform:['scale(.25)','scale(1)']},{duration:260,delay:120+i/Math.max(c.length-1,1)*760}))});
    if(c.length)el.querySelectorAll('text').forEach(x=>l.push(anima(x,{opacity:[0,1]},{duration:300,delay:x===el.lastElementChild?820:0})));
    juntas(el,l);
  }
  function escalera(el,k){
    const h=[...el.children],n=h.findIndex(x=>x.classList.contains('aqui')),a=antes.get(k);antes.set(k,n);if(a===n||performance.now()-tecla<80||a!=null&&!seVe(el))return;
    const de=a==null?-1:Math.min(a,n),l=[];
    h.forEach((x,i)=>{if(i<=de&&i!==n||i>Math.max(n,a??n))return;x.style.transformOrigin='50% 100%';l.push(anima(x,{transform:['scaleY(.12)','scaleY(1)'],opacity:[.3,1]},{duration:420,delay:(i-Math.max(de,0))*45}))});
    juntas(el,l);
  }
  function luces(el,k,hijos){
    const v=hijos.map(x=>x.getAttribute('style')||x.className).join('|')+hijos.length,a=antes.get(k);antes.set(k,v);if(a!=null||!hijos.length)return;
    const e=escalon(hijos.length,520);juntas(el,hijos.map((x,i)=>anima(x,{opacity:[0,1]},{duration:420,easing:'ease-out',delay:e(i)})));
  }
  function mira(raiz){
    const l=[...(raiz.matches?.(TODO)?[raiz]:[]),...raiz.querySelectorAll(TODO)];
    l.forEach((el,i)=>{const k=(el.matches(CIFRA)?'n':el.matches(BARRA)?'b':'g')+clave(el);
      if(el.matches(CIFRA))cifra(el,k);else if(el.matches(BARRA))barra(el,k,i);else if(el.matches(PILA))pila(el,k);else if(el.matches('svg'))grafico(el,k);
      else if(el.matches('.w-escalera'))escalera(el,k);else if(el.matches('.mapa-musc'))luces(el,k,[...el.querySelectorAll('.mu')].filter(g=>parseFloat(g.style.getPropertyValue('--v'))>0));
      else if(el.matches('.mapa'))luces(el,k,[...el.querySelectorAll('.n2')]);else luces(el,k,[...el.children])});
  }
  new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType===1&&n.isConnected)mira(n)}))).observe(document.body,{childList:true,subtree:true});
  mira(document.body);
  addEventListener('beforeprint',()=>{document.querySelectorAll('[data-corre]').forEach(x=>delete x.dataset.corre);document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}})});
})();

/* ═════════════ La primera pantalla: la luz sigue al cursor y el campo enseña qué se puede escribir ═════════════
   La luz cruza el relieve una vez al llegar y después solo se mueve con el cursor o el dedo. El campo escribe sus ejemplos una
   vuelta y se queda en el primero. Con «menos movimiento» no pasa ninguna de las dos cosas. */
const quieta=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('quieto');
function primera(h){
  const li=$('.lienzo',h),b=$('.pide input[data-ej]',h);let visto=false,luz=null;
  if(li){let x=.46,y=.32,tx=x,ty=y,ini=0,suyo=false,raf=0;
    const paso=t=>{raf=0;if(!visto||quieta())return;ini=ini||t;const s=t-ini,va=!suyo&&s<8400;
      if(va){tx=.5-.24*Math.cos(s/8400*Math.PI*2)*(1-s/12000);ty=.36+.1*Math.sin(s/8400*Math.PI*2)}
      x+=(tx-x)*.07;y+=(ty-y)*.07;li.style.setProperty('--x',(x*100).toFixed(1)+'%');li.style.setProperty('--y',(y*100).toFixed(1)+'%');
      if(va||Math.abs(tx-x)+Math.abs(ty-y)>.002)luz()};
    luz=()=>{if(!raf)raf=requestAnimationFrame(paso)};
    h.addEventListener('pointermove',e=>{const r=li.getBoundingClientRect();suyo=true;tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;luz()},{passive:true})}
  let escrito=false;
  const espera=ms=>new Promise(r=>setTimeout(r,ms)),para=()=>!visto||!!b.value||document.activeElement===b,di=t=>dispatchEvent(new CustomEvent('nef-ejemplo',{detail:t}));
  const escribe=async()=>{
    if(escrito||!b||quieta()||b.value)return;escrito=true;const fijo=b.placeholder;await espera(2200);
    for(const e of b.dataset.ej.split('|')){const t=enIdioma(e);
      for(let i=1;i<=t.length&&!para();i++){b.placeholder=t.slice(0,i);await espera(52)}
      if(para())break;di(t);await espera(2600);
      for(let i=t.length;i>0&&!para();i-=2){b.placeholder=t.slice(0,i);await espera(20)}
      if(para())break}
    b.placeholder=fijo;if(!b.value)di('')};
  new IntersectionObserver(l=>{visto=l[l.length-1].isIntersecting;if(visto){if(luz)luz();escribe()}},{threshold:.3}).observe(h);
}
/* encima del relieve la cabecera no tiene fondo; en cuanto se baja, sí */
{const f=()=>document.documentElement.classList.toggle('bajado',scrollY>12);addEventListener('scroll',f,{passive:true});f()}

/* El índice: en una página suelta, al pasar la cabecera sale la misma barra de apartados que en la web (9zz3_guia.js) */
const indice=()=>{
  const barra=document.querySelector('.topbar'),R=document.documentElement,S=$$('main [data-guia]'),seVe=s=>s.getClientRects().length>0;if(!RAIZ||!barra||S.filter(seVe).length<3)return;
  const n=document.createElement('nav');n.className='aparta';n.inert=true;n.setAttribute('aria-label','En esta pantalla');
  n.innerHTML='<div class="guia-caja"><ul>'+S.map((s,i)=>`<li><button type="button" data-i="${i}"></button></li>`).join('')+'</ul></div>';
  const B=$$('button',n),ul=n.querySelector('ul');B.forEach((b,i)=>{b.textContent=S[i].dataset.guia});barra.append(n);R.classList.add('con-guia');
  const orilla=()=>{ul.classList.toggle('sigue-i',ul.scrollLeft>4);ul.classList.toggle('sigue-d',ul.scrollLeft+ul.clientWidth<ul.scrollWidth-4)};ul.addEventListener('scroll',orilla,{passive:true});addEventListener('resize',orilla);orilla();
  let act=-1,y0=scrollY,sube=0,raf=0,fijo=0;
  const marca=i=>{if(i===act)return;act=i;B.forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
    const b=B[i];ul.scrollTo({left:b.offsetLeft-(ul.clientWidth-b.offsetWidth)/2,behavior:quieta()?'auto':'smooth'})};
  /* un apartado escondido (el resultado, antes de buscar) no sale en la barra hasta que se ve */
  const mira=()=>{raf=0;const V=S.map(seVe);B.forEach((b,k)=>{if(b.parentNode.hidden===V[k]){b.parentNode.hidden=!V[k];orilla()}});
    const y=scrollY,d=y-y0,ve=S[V.indexOf(true)]?.getBoundingClientRect().top<innerHeight*.4;y0=y;
    n.classList.toggle('ve',ve);n.inert=!ve;sube=d<0?sube-d:d>0?0:sube;
    if(!ve||(sube>90&&performance.now()>fijo))R.classList.remove('una-barra');else if(d>0)R.classList.add('una-barra');
    if(performance.now()<fijo)return;let i=V.indexOf(true);S.forEach((s,k)=>{if(V[k]&&s.getBoundingClientRect().top<=Math.max(190,innerHeight*.34))i=k});
    if(y+innerHeight>=R.scrollHeight-4)i=V.lastIndexOf(true);marca(i)};
  n.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const s=S[+b.dataset.i],h=s.querySelector('h2,h3')||s;fijo=performance.now()+900;marca(+b.dataset.i);
    s.scrollIntoView({behavior:quieta()?'auto':'smooth',block:'start'});h.tabIndex=-1;h.focus({preventScroll:true})});
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(mira)},{passive:true});mira()};
const arranca=()=>{quemar();montar();$$('.hall').forEach(primera);indice();anuncios()};
/* en las páginas sueltas, primero se pinta y después se arranca: el texto y la figura salen antes en móviles lentos */
const luego=()=>RAIZ&&!document.hidden?requestAnimationFrame(()=>window.requestIdleCallback?requestIdleCallback(arranca,{timeout:1200}):setTimeout(arranca,80)):arranca();
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',luego):luego();
})();
/* En un móvil lento se toca o se escribe en un campo antes de que llegue el código: aquí se recupera */
(() => { const a = document.activeElement; if (!a || !a.matches('input:not([type=checkbox]):not([type=radio]),textarea')) return;
  a.dispatchEvent(new FocusEvent('focus')); if (a.value) a.dispatchEvent(new Event('input', { bubbles: true })); })();
