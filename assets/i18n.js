/* Nefralis · multilenguaje de la web (v9.3). Los mismos 6 idiomas que la app: es, en, pt, fr, it, de.
 *
 * Funciona como TraduccionDatos de la app: el texto se escribe en español y se traduce AL ENSEÑARLO.
 * Un diccionario por idioma (assets/i18n/<idioma>.json) y tres formas de encontrar cada texto:
 *   1. Tal cual.
 *   2. Como plantilla con números: "21 series" → "{n} series" → "{n} sets".
 *   3. Por trozos: "Pecho · Barra" → "Chest · Barbell".
 *   4. Como plantilla con un nombre: "Comparar con {x}" → "Compare with {x}" (el nombre se traduce aparte; {y} admite además un nombre puesto por la persona).
 * Un párrafo con negritas o enlaces dentro se traduce entero: sus etiquetas van con letras (<A>…</A>) y se reaprovechan los
 * mismos elementos, así no se pierden sus clases ni sus eventos. Lo que no está en el diccionario se queda en español
 * (lo que escribe el usuario, nombres propios…). Un MutationObserver traduce lo que la web pinta después.
 * El idioma lo decide la cabecera (window.__NEF_LANG): ?lang=xx, lo elegido antes o el idioma del navegador.
 * Con ?i18n-recoger en la URL apunta en window.__I18N_FALTA lo que no encuentra (lo usa herramientas/i18n_recoger.py).
 */
(() => {
  'use strict';
  const IDIOMAS = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', it: 'Italiano', de: 'Deutsch' };
  const CLAVE = 'nef_idioma';
  const raiz = document.documentElement;
  const recoger = /[?&]i18n-recoger\b/.test(location.search);
  const lang = recoger ? 'xx' : (IDIOMAS[window.__NEF_LANG] ? window.__NEF_LANG : 'es');
  const base = (document.currentScript && document.currentScript.src || '').replace(/i18n\.js.*$/, '');
  let D = null, PLANT = [];
  const BAJA = new Map();
  const comprobar = /[?&]i18n-falta\b/.test(location.search);   // con el diccionario puesto, apunta lo que se queda sin traducir
  const FALTA = window.__I18N_FALTA = recoger || comprobar ? new Map() : null;

  /* ── números: en inglés el punto y la coma se cambian (1.019 → 1,019 · 94,5 → 94.5) ── */
  const NUM = /\d+ h \d\d(?= min)|\d+(?:[.,]\d+)*/g;   // «3 h 26 min» cuenta como una cifra: así «{n} min» vale para todas las duraciones
  const fmt = n => lang === 'en' ? n.replace(/[.,]/g, c => (c === '.' ? ',' : '.')) : n;
  const LETRA = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]/;

  /* ── fechas: la web las escribe en español («martes, 22 de diciembre», «22 dic 2026»); aquí se rehacen en el idioma ── */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const RD = '(' + DIAS.join('|') + '|dom|lun|mar|mié|jue|vie|sáb)', RL = '(' + DIAS.join('|') + ')', RM = '(' + MESES.join('|') + '|ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)', FE = '(?:' + RD + ',? )?(\\d{1,2}) (?:de )?' + RM + '\\.?(?:,? (?:de )?(\\d{4}))?';
  const F_DIA = new RegExp('^' + FE + '$', 'i'), F_MES = new RegExp('^' + RM + '(?: (?:de )?(\\d{4}))?$', 'i'), F_SEM = new RegExp('^(?:' + RL + '|' + RD + '(?= \\d))(?: (\\d{1,2}))?$', 'i');
  const F_CABEZA = new RegExp('^' + RL + ', (.+)$', 'i'), F_COLA = new RegExp('^(.+?)(,? )(' + FE + '|' + RL + ')$', 'i');
  const quita = x => x.toLowerCase().slice(0, 3), nDia = x => DIAS.findIndex(d => quita(d) === quita(x)), nMes = x => MESES.findIndex(d => quita(d) === quita(x));
  const intl = (o, d, orig) => { const t = new Intl.DateTimeFormat({ pt: 'pt-BR' }[lang] || lang, o).format(d); return /^[A-ZÁÉÍÓÚ]/.test(orig) ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
  function fecha(s) {
    let m = F_DIA.exec(s);
    if (m) {
      const largo = x => ((MESES.includes(x.toLowerCase()) || DIAS.includes(x.toLowerCase())) ? 'long' : 'short'), hoy = new Date().getFullYear(), o = { day: 'numeric', month: largo(m[3]) };
      let y = +m[4] || hoy;
      if (m[1]) { o.weekday = largo(m[1]); if (!m[4]) for (let i = 0; i < 12; i++) { const a = hoy + (i % 2 ? (i + 1) / 2 : -i / 2); if (new Date(a, nMes(m[3]), +m[2], 12).getDay() === nDia(m[1])) { y = a; break; } } }   // el año en que ese día cae en ese día de la semana
      if (m[4]) o.year = 'numeric';
      return intl(o, new Date(y, nMes(m[3]), +m[2], 12), s);
    }
    if ((m = F_MES.exec(s))) return intl({ month: MESES.includes(m[1].toLowerCase()) ? 'long' : 'short', ...(m[2] ? { year: 'numeric' } : {}) }, new Date(+m[2] || 2026, nMes(m[1]), 1, 12), s);
    if ((m = F_SEM.exec(s))) return intl({ weekday: m[1] ? 'long' : 'short' }, new Date(2023, 0, 1 + nDia(m[1] || m[2]), 12), s) + (m[3] ? ' ' + m[3] : '');
    if ((m = F_CABEZA.exec(s))) { const t = buscar(m[2]); return t === undefined ? undefined : fecha(m[1]) + ', ' + t; }
    if ((m = F_COLA.exec(s))) {   // «última vez el 22 dic», «Hoy, martes», «60 kg × 5, 22 dic»
      const t = LETRA.test(m[1].replace(/\b(kg|kcal|g|min|h|s|t)\b/g, '')) ? buscar(m[1]) : m[1].replace(NUM, fmt);
      return t === undefined ? undefined : t + m[2] + fecha(m[3]);
    }
    return undefined;
  }
  const COMILLAS = { fr: ['« ', ' »'], de: ['„', '“'], it: ['«', '»'] };

  /** Un nombre dentro de una plantilla: tal cual, o en minúscula como en las páginas («press banca» sale de «Press banca»). */
  let enNombre = 0;   // dentro de un nombre no se parte por frases: «{x}.» no debe comerse la frase siguiente
  function nombre(x, lista = true) { enNombre++; try { return nombre2(x, lista); } finally { enNombre--; } }
  function nombre2(x, lista) {
    const t0 = nombre1(x);
    if (t0 !== undefined || !lista) return t0;
    // listas: «remo con barra (barra), remo pendlay (barra)» → cada nombre por separado, y lo que va entre paréntesis también
    const ys = x.split(', ').map(y => {
      const t = nombre1(y); if (t !== undefined) return t;
      const m = y.match(/^(.+) \(([^()]+)\)$/);
      if (!m) return undefined;
      const a = nombre1(m[1]), b = nombre1(m[2]);
      return a === undefined || b === undefined ? undefined : a + ' (' + b + ')';
    });
    return ys.includes(undefined) ? undefined : ys.join(', ');
  }
  function nombre1(x) {
    let t = buscar(x);
    if (t !== undefined) return t;
    const c = x.charAt(0), C = c.toUpperCase();
    if (c !== C && (t = buscar(C + x.slice(1))) !== undefined) return lang === 'de' ? t : t.charAt(0).toLowerCase() + t.slice(1);
    const k = BAJA.get(x.toLowerCase());   // «remo con barra t» sale de «Remo con barra T»
    if (k && (t = D[k]) !== undefined) return lang === 'de' || c === C ? t : t.charAt(0).toLowerCase() + t.slice(1);
    return undefined;
  }
  /** Un trozo con etiquetas que no está entero en el diccionario: «Tu escalón: <A>Hoplita</A>» → cada texto por su lado. */
  const trozos = x => { const t = buscar(x); return t !== undefined ? t : x.split(/(<\/?[A-Z]\/?>)/).map(q => (/^<\/?[A-Z]\/?>$/.test(q) || !q.trim() ? q : tr(q))).join(''); };
  function buscar(s) {
    let t = D[s];
    if (t !== undefined) return t;
    const nums = /\d/.test(s) ? s.match(NUM) : null;
    if (nums) {
      t = D[s.replace(NUM, '{n}')];
      if (t !== undefined) { let i = 0; return t.replace(/\{n\}/g, () => fmt(nums[i++] || '')); }
      // listas de cifras de largo variable: «última vez: 8, 8, 7» · «lado: 25+5+1,25» → {l}
      const ls = [], s2 = s.replace(/\d+(?:[.,]\d+)*(?: s)?(?:(?:, |\+| \+ )\d+(?:[.,]\d+)*(?: s)?)+/g, m => (ls.push(m), '{l}'));
      if (ls.length && (t = D[s2.replace(NUM, '{n}')]) !== undefined) { const ns = s2.match(NUM) || []; let i = 0, j = 0; return t.replace(/\{n\}/g, () => fmt(ns[i++] || '')).replace(/\{l\}/g, () => fmt(ls[j++] || '')); }
    }
    // días con letra: «Torso B» sale de «Torso»
    const letra = s.match(/^(.+) ([A-F])$/);
    if (letra && (t = D[letra[1]]) !== undefined) return t + ' ' + letra[2];
    if (s.startsWith('· ')) return (t = buscar(s.slice(2))) === undefined ? undefined : '· ' + t;
    const f = fecha(s);
    if (f !== undefined) return f;
    if (/^“[^“”]+”$/.test(s) && (t = buscar(s.slice(1, -1))) !== undefined) { const [a, z] = COMILLAS[lang] || ['“', '”']; return a + t + z; }
    if (s.includes(' · ')) {
      const p = s.split(/ · (?![^“]*”)(?![^«]*»)/);   // un « · » entre comillas es parte de un nombre
      let alguno = false;
      const r = p.length < 2 ? [] : p.map(x => { const y = /<[A-Z]>/.test(x) ? trozos(x) : tr(x); if (y !== x) alguno = true; return y; });
      if (alguno) return r.join(' · ');
    }
    // plantillas con nombres dentro: «Alternativas a {x}», «Con otro material…: {x} ({x}), {x} ({x})» → cada nombre se traduce también
    for (const [pre, re, tipos, dest] of PLANT) {
      if (!s.startsWith(pre)) continue;
      const m = re.exec(s);
      if (!m) continue;
      const xs = [], ns = [];
      let ok = true;
      for (let i = 1; i < m.length && ok; i++) {
        if (tipos[i - 1] === 'n') ns.push(m[i]);
        else { const y = nombre(m[i]); if (y !== undefined) xs.push(y); else if (tipos[i - 1] === 'y' || /[«“„]\s?\{x\}/.test(dest)) xs.push(m[i]); else ok = false; }   // entre comillas puede ir un nombre puesto por la persona
      }
      if (!ok) continue;
      let i = 0, j = 0;
      const r = dest.replace(/\{[xy]\}/g, () => xs[i++]).replace(/\{n\}/g, () => fmt(ns[j++] || ''));
      return /^[A-ZÁÉÍÓÚÑ¿¡]/.test(s) && /^[a-zà-ÿ]/.test(r) ? r[0].toUpperCase() + r.slice(1) : r;   // «Técnica de press banca» → «Bench press technique»
    }
    // «Texto:» y «Texto…»: la puntuación final no forma parte de la clave
    // varias frases seguidas: cada una por su lado
    const fr = s.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«“\d])/);
    if (!enNombre && fr.length > 1 && s.length > 24) { let ok = 0; const r = fr.map(x => { let y = buscar(x); if (y === undefined && x.length < 60 && x.endsWith('.')) { y = nombre(x.slice(0, -1)); if (y !== undefined) y += '.'; } if (y !== undefined) ok++; else if (FALTA) FALTA.set(x.replace(NUM, '{n}'), 1); return y === undefined ? x : y; }); if (ok) return r.join(' '); }
    const m = s.match(/^(.*?)([:…]|\.\.\.)$/);
    if (m && m[1] && D[m[1]] !== undefined) return D[m[1]] + m[2];
    return undefined;
  }
  /** Traduce un texto (o lo devuelve tal cual). Conserva los espacios de los bordes. */
  function tr(s) {
    if (!D || !s) return s;
    // cifras sueltas en inglés: 94,5 → 94.5 · 1.019 → 1,019 (solo números con formato español claro)
    if (!LETRA.test(s)) return lang === 'en' && /^\s*\d{1,3}(?:\.\d{3})*(?:,\d+)?\s*$/.test(s) && /[.,]/.test(s) ? s.replace(/[.,]/g, c => (c === '.' ? ',' : '.')) : s;
    const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0];
    const n = s.trim().replace(/\s+/g, ' ');
    if (!n) return s;
    const t = buscar(n);
    if (t === undefined) { if (FALTA && n.length < 4000) FALTA.set(n.replace(NUM, '{n}'), (FALTA.get(n.replace(NUM, '{n}')) || 0) + 1); return s; }
    return a + t + z;
  }

  /* ── el DOM ── */
  const SALTA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'svg', 'CODE', 'PRE', 'TEMPLATE', 'IFRAME']);
  const EN_LINEA = new Set(['B', 'I', 'EM', 'STRONG', 'A', 'SPAN', 'SMALL', 'BR', 'KBD', 'SUP', 'SUB', 'MARK', 'U', 'S', 'ABBR', 'TIME', 'DATA']);
  const ATRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tip'];
  const hecho = new WeakMap();   // nodo → el texto que le pusimos (para no traducirlo dos veces)

  function salta(el) {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (SALTA.has(e.tagName) || e.isContentEditable || e.getAttribute('translate') === 'no' || e.classList.contains('notranslate')) return true;
    }
    return false;
  }
  /** ¿Es un párrafo mezclado («Calorías de <b>562</b> alimentos»)? Hijos solo en línea y sin nietos. */
  function mezclado(el) {
    if (!el.firstChild || SALTA.has(el.tagName) || !el.childElementCount) return false;
    let texto = false;
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { if (c.data.trim()) texto = true; }
      else if (c.nodeType === 1) {
        if (!EN_LINEA.has(c.tagName)) return false;
        for (const g of c.children) if (g.tagName !== 'BR') return false;
        if (c.tagName !== 'BR' && !c.textContent.trim() && !c.getAttribute('aria-hidden')) return false;
      } else if (c.nodeType !== 8) return false;
    }
    return texto && LETRA.test(el.textContent);
  }
  function claveMezcla(el) {
    let k = 0, s = '';
    for (const c of el.childNodes) {
      if (c.nodeType === 3) s += c.data;
      else if (c.nodeType === 1) { k++; const L = String.fromCharCode(64 + k); s += c.tagName === 'BR' ? `<${L}/>` : `<${L}>${c.textContent}</${L}>`; }
    }
    return s;
  }
  function traduceMezcla(el) {
    const clave = claveMezcla(el);
    if (hecho.get(el) === clave) return true;
    const t = tr(clave);
    if (t === clave) return false;
    const hijos = [...el.childNodes].filter(c => c.nodeType === 1);
    const frag = document.createDocumentFragment();
    const rx = /<([A-Z])\/>|<([A-Z])>([\s\S]*?)<\/\2>/g;
    let i = 0, m;
    while ((m = rx.exec(t))) {
      if (m.index > i) frag.appendChild(document.createTextNode(t.slice(i, m.index)));
      const h = hijos[(m[1] || m[2]).charCodeAt(0) - 65];
      if (h) { if (!m[1] && h.textContent !== m[3] && h.getAttribute('translate') !== 'no') h.textContent = m[3]; frag.appendChild(h); }
      i = rx.lastIndex;
    }
    if (i < t.length) frag.appendChild(document.createTextNode(t.slice(i)));
    el.replaceChildren(frag);
    hecho.set(el, claveMezcla(el));
    return true;
  }
  function traduceTexto(n) {
    const v = n.data;
    if (hecho.get(n) === v) return;
    const t = tr(v);
    if (t !== v) n.data = t;
    hecho.set(n, n.data);
  }
  function traduceAtributos(el) {
    for (const a of ATRS) {
      const v = el.getAttribute(a);
      if (v && LETRA.test(v)) { const t = tr(v); if (t !== v) el.setAttribute(a, t); }
    }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { const t = tr(el.value); if (t !== el.value) el.value = t; }
  }
  function recorre(r) {
    if (!r) return;
    if (r.nodeType === 3) { const p = r.parentElement; if (p && !salta(p)) { if (mezclado(p)) traduceMezcla(p); else traduceTexto(r); } return; }
    if (r.nodeType !== 1 || salta(r)) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (n.nodeType === 1) {
          if (SALTA.has(n.tagName) || n.getAttribute('translate') === 'no' || n.classList.contains('notranslate') || n.isContentEditable) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
        return n.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const mezclas = new Set();
    let n = r;
    do {
      if (n.nodeType === 1) {
        traduceAtributos(n);
        if (mezclado(n)) { mezclas.add(n); }
      } else if (!mezclas.has(n.parentElement) && !mezclas.has(n.parentElement.parentElement)) traduceTexto(n);   // lo de dentro de un párrafo mixto va con el párrafo
    } while ((n = w.nextNode()));
    for (const el of mezclas) if (!traduceMezcla(el) && !recoger) for (const c of el.childNodes) { if (c.nodeType === 3 && c.data.trim()) traduceTexto(c); else if (c.nodeType === 1) for (const g of c.childNodes) if (g.nodeType === 3) traduceTexto(g); }
  }

  function observa() {
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'childList') for (const a of m.addedNodes) recorre(a);
        else if (m.type === 'characterData') recorre(m.target);
        else if (m.type === 'attributes' && m.target.nodeType === 1 && !salta(m.target)) traduceAtributos(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
    // los mensajes nativos y el título de la pestaña
    for (const f of ['alert', 'confirm', 'prompt']) { const o = window[f]; window[f] = (msg, ...r) => o.call(window, typeof msg === 'string' ? tr(msg) : msg, ...r); }
    const tit = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
    if (tit && tit.set) Object.defineProperty(document, 'title', { configurable: true, get() { return tit.get.call(this); }, set(v) { tit.set.call(this, tr(String(v))); } });
    document.title = document.title;
  }

  /* ── el selector de idioma: un botón con el código y un menú (popover) con los 6 ── */
  function selector() {
    const sitio = document.querySelector('.acciones #btnBuscar, .s-acc');
    if (!sitio || document.getElementById('nefIdioma')) return;
    const actual = recoger ? 'es' : lang;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'icon-btn idioma-btn notranslate'; b.id = 'nefIdioma';
    b.setAttribute('popovertarget', 'nefIdiomas');
    b.setAttribute('aria-label', actual.toUpperCase() + ', ' + ({ en: 'language', fr: 'langue', it: 'lingua', de: 'Sprache' }[actual] || 'idioma') + ': ' + IDIOMAS[actual]);
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.600 12 3Z"/></svg><span>' + actual.toUpperCase() + '</span>';
    const menu = document.createElement('div');
    menu.id = 'nefIdiomas'; menu.className = 'idioma-menu notranslate'; menu.setAttribute('popover', '');
    menu.setAttribute('role', 'menu');
    menu.innerHTML = Object.entries(IDIOMAS).map(([c, n]) =>
      `<button type="button" role="menuitemradio" lang="${c}" data-lang="${c}" aria-checked="${c === actual}"><b>${c.toUpperCase()}</b>${n}</button>`).join('');
    menu.addEventListener('click', e => {
      const x = e.target.closest('[data-lang]'); if (!x) return;
      try { localStorage.setItem(CLAVE, x.dataset.lang); } catch (_) { }
      const u = new URL(location.href); u.searchParams.delete('lang');
      /* con «#calorias» en la dirección, ir a la misma dirección no recarga: hay que pedirlo */
      history.replaceState(null, '', u.href); location.reload();
    });
    menu.addEventListener('toggle', e => {
      if (e.newState !== 'open') return;
      const r = b.getBoundingClientRect();
      menu.style.top = Math.round(r.bottom + 8) + 'px';
      menu.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
      (menu.querySelector('[aria-checked="true"]') || menu.firstChild).focus();
    });
    if (sitio.id === 'btnBuscar') sitio.before(b); else sitio.prepend(b);
    document.body.appendChild(menu);
  }

  const pide = cual => fetch(base + 'i18n/' + lang + cual + '.json' + (window.__NEF_I18NV || '')).then(r => r.ok ? r.json() : Promise.reject(r.status));
  function listo() { raiz.classList.remove('i18n-espera'); }
  function arranca() {
    selector();
    if (lang === 'es') return listo();
    const fin = () => { recorre(document.body); observa(); listo(); };
    const vuelca = () => setTimeout(() => { const p = document.createElement('pre'); p.id = 'I18N_FALTA'; p.hidden = true; p.textContent = JSON.stringify([...FALTA.entries()]); document.body.appendChild(p); }, 2500);
    if (recoger) {   // modo recoger: deja la lista de lo que falta en la página para herramientas/i18n_recoger*.py
      D = {}; fin();
      return vuelca();
    }
    const espera = setTimeout(listo, 2500);   // sin diccionario en 2,5 s, se enseña en español antes que dejarla en blanco
    /* en la página de un ejercicio la técnica se pide a la vez que lo demás */
    const tec = /\/ejercicios\/[^/]+\/(index\.html)?$/.test(location.pathname) ? pide('-tecnica').catch(() => ({})) : null;
    Promise.all([pide(''), tec])
      .then(([j, t]) => {
        D = t ? Object.assign(j, t) : j;
        const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const NUMS = NUM.source;
        PLANT = Object.keys(j).filter(k => /\{[xy]\}/.test(k)).sort((a, b) => b.length - a.length).map(k => {
          const tipos = [], partes = k.split(/(\{[xyn]\})/);
          const re = partes.map(q => q === '{x}' || q === '{y}' ? (tipos.push(q[1]), '(.+?)') : q === '{n}' ? (tipos.push('n'), '(' + NUMS + ')') : esc(q)).join('');
          return [k.slice(0, k.search(/\{[xyn]\}/)), new RegExp('^' + re + '$'), tipos, j[k]];
        });
        for (const k of Object.keys(j)) if (!/[{<]/.test(k) && k.length < 70) BAJA.set(k.toLowerCase(), k);
        clearTimeout(espera); fin(); if (comprobar) vuelca();
      })
      .catch(() => { clearTimeout(espera); listo(); });
  }
  /* la técnica de los ejercicios, aparte: la pide cargarTecnica (app.js) la primera vez que hace falta */
  window.__nefTecnica = () => lang === 'es' || recoger ? null : pide('-tecnica').then(t => { if (D) { Object.assign(D, t); recorre(document.body); } }).catch(() => { });
  window.__nefTr = s => tr(s);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();
