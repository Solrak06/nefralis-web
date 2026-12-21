"""Genera las páginas de consulta (una dirección por alimento, ejercicio y plantilla), pensadas para buscadores.

Uso:  python herramientas/generar_paginas.py
Lee datos/alimentos.json, datos/umbrales.json, datos/catalogo.json y datos/extra.json y escribe:
  calorias/…  ejercicios/…  rutinas/…  sitemap.xml  robots.txt  assets/datos/sitio.json
Si la web cambia de dirección (dominio propio), cambia BASE y vuelve a ejecutar.
"""
import os, json, re, html, shutil, unicodedata, datetime

BASE = 'https://solrak06.github.io/nefralis-web/'
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import hashlib
def _huella(rel):
    # v9.2: versión en la URL para que nadie se quede con el estilo o el código de antes en caché
    with open(os.path.join(web, rel), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:8]
V_CSS, V_JS = _huella('assets/sitio.css'), _huella('assets/sitio.js')
# v9.3: multilenguaje, el mismo traductor que la portada (assets/i18n.js) y su diccionario con huella
V_ID, V_I18N = _huella('assets/idioma.js'), _huella('assets/i18n.js')
import glob as _glob
V_DIC = hashlib.sha1(b''.join(open(f, 'rb').read() for f in sorted(_glob.glob(os.path.join(web, 'assets', 'i18n', '*.json'))))).hexdigest()[:8]
FUENTES = open(os.path.join(web, 'assets', 'fuentes', 'fuentes.css'), encoding='utf8').read().replace('\n', '')
cargar = lambda n: json.load(open(os.path.join(web, 'datos', n), encoding='utf8'))
HOY = datetime.date.today().isoformat()
e = html.escape

def slug(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
may = lambda s: s[:1].upper() + s[1:]
def num(x, d=1):
    x = round(float(x), d)
    t = f'{x:.{d}f}'.rstrip('0').rstrip('.') if d else f'{x:.0f}'
    return t.replace('.', ',')
n0 = lambda x: num(x, 0)

# ─────────── datos ───────────
AL = cargar('alimentos.json'); _X = cargar('alimentos_extra.json'); AL += _X['nuevos']; MICRO = _X['micro']; UM = cargar('umbrales.json'); CAT = cargar('catalogo.json'); EXTRA = cargar('extra.json')
REGRUPO = {'Huevos': 'huevo clara huevo_frito huevo_revuelto',
  'Cereales, pan y féculas': 'avena_cocida pan_centeno tortitas gofre granola tortilla_maiz patata_asada',
  'Verduras': 'coliflor zanahoria_cocida esparragos pimiento_verde espinacas_crudas lechuga_iceberg col remolacha',
  'Pescado y marisco': 'trucha tilapia calamares mejillones pulpo', 'Carnes y aves': 'carne_picada_magra pavo_picado pollo_picado',
  'Lácteos': 'yogur_desnatado kefir parmesano feta queso_cabra queso_crema',
  'Dulces, bebidas y otros': 'chocolate_leche crema_cacao bebida_soja bebida_almendra patatas_chips salsa_tomate',
  'Frutos secos y grasas': 'anacardos pistachos chia pipas'}
reg = {i: g for g, ids in REGRUPO.items() for i in ids.split()}
ORDEN_G = ['Carnes y aves', 'Pescado y marisco', 'Huevos', 'Lácteos', 'Cereales, pan y féculas', 'Legumbres', 'Verduras', 'Frutas',
           'Frutos secos y grasas', 'Dulces, bebidas y otros', 'Comida rápida y preparados', 'Platos españoles']
usados = set()
for a in AL:
    a['gr'] = reg.get(a['id'], 'Platos españoles' if a['gr'] == 'Platos' else a['gr'])
    assert a['gr'] in ORDEN_G, a
    s = slug(a['n']); assert s not in usados, s; usados.add(s); a['s'] = s
    a['mi'] = MICRO.get(a['id'], {})
    a['es'] = a['al'] if a['id'].startswith('x_') else [x for x in a['al'] if not re.fullmatch(r"[a-z' -]+", x) or x in ('pollo','pavo','ternera','cerdo','bistec','solomillo','entrecot','hamburguesa','contramuslo','beicon','panceta','cordero','bacalao','langostinos','camarones','huevo','huevos','claras','leche','yogur','queso','arroz','espaguetis','macarrones','pan','frijoles','potaje','repollo','lombarda','quinua')]
    a['es'] = [x for x in a['es'] if slug(x) != slug(a['n'])]

ESC, TOP = UM['esc'], UM['top']
EQ = {'BARRA': 'Barra', 'MANCUERNAS': 'Mancuernas', 'MAQUINA': 'Máquina', 'PESO_CORPORAL': 'Peso corporal', 'POLEA': 'Polea',
      'MULTIPOWER': 'Multipower', 'OTRO': 'Otro material', 'KETTLEBELL': 'Kettlebell'}
TIPO = {'PESO_REPS': 0, 'SOLO_REPS': 1, 'ISOMETRICO': 2}
FAM_FICHA = {'curl_biceps': 'curl de biceps', 'hip_thrust_familia': 'hip thrust', 'dominada': 'dominadas'}
EJ = CAT['e']; usados = set()
for x in EJ:
    s = slug(x['n'])
    if s in usados: s = slug(x['id'])
    assert s not in usados, s; usados.add(s); x['s'] = s
    u = UM['u'][x['id']]; x['uh'], x['um'], x['t0'] = u['h'], u['m'], TIPO[x['t']]
porId = {x['id']: x for x in EJ}
def ficha(x):
    n = slug(x['n']).replace('-', ' ')
    k = next((k for k in CAT['fi'] if k in n), None) or (FAM_FICHA.get(x['f']) if FAM_FICHA.get(x['f']) in CAT['fi'] else None)
    return CAT['fi'][k] if k else None
PL = EXTRA['pl']
for p in PL: p['s'] = slug(p['n'])
porNombreEj = {slug(x['n']): x for x in EJ}
# v6.5 · El mismo resolutor que la web (resolverNombre y ALIAS de fuente/js/3b_formatos.js): las plantillas
#   dicen «Press banca» o «Sentadilla» y el catálogo «Press banca con barra». Sin esto, 70 de sus 92 nombres
#   no enlazaban a su ficha, ni la ficha a sus rutinas. Se lee el ALIAS del propio JS para que no se separen.
_js_fmt = open(os.path.join(web, 'fuente', 'js', '3b_formatos.js'), encoding='utf8').read()
ALIAS_WEB = dict(re.findall(r"'([^']+)':'([^']+)'", re.search(r"const ALIAS=\{(.*?)\};", _js_fmt, re.S).group(1)))
def norm(t):
    t = unicodedata.normalize('NFD', str(t).lower())
    return ''.join(c for c in t if unicodedata.category(c) != 'Mn')
_porNorm = {}
for _x in EJ: _porNorm.setdefault(norm(_x['n']), _x)
_porIdEj = {x['id']: x for x in EJ}
MAT_KW = [('banda', 'Bandas elásticas'), ('mancuerna', 'Mancuernas'), ('kettlebell', 'Kettlebell'), ('multipower', 'Multipower'),
          ('polea', 'Polea'), ('maquina', 'Máquina'), ('barra', 'Barra')]
def material_por_nombre(nombre):
    k = re.sub(r'\s+', ' ', norm(nombre)).strip()
    for clave, txt in MAT_KW:
        if re.search(r'\b' + clave, k): return txt
    # El catálogo solo se cree cuando dice «peso corporal»: su «Sentadilla búlgara» es con mancuernas y la de una
    # plantilla de calistenia no; su «Sentadilla copa» es con kettlebell y la de «Mancuernas en casa» no.
    x = _porNorm.get(k)
    return 'Peso corporal' if x and x['eq'] == 'PESO_CORPORAL' else None
def resolver_ej(nombre):
    k = re.sub(r'\s+', ' ', norm(nombre)).strip()
    if not k: return None
    if k in _porNorm: return _porNorm[k]
    if k in ALIAS_WEB: return _porIdEj.get(ALIAS_WEB[k])
    c = sorted((x for x in EJ if norm(x['n']).startswith(k + ' ') or norm(x['n']) == k), key=lambda x: (bool(x.get('b')), len(x['n'])))
    return c[0] if c else None

os.makedirs(os.path.join(web, 'assets', 'datos'), exist_ok=True)
json.dump({'esc': ESC, 'top': TOP,
           'al': [{k: a[k] for k in ('id', 's', 'n', 'k', 'p', 'h', 'g', 'u', 'gr')} | {'al': a['es']} for a in AL],
           'ej': [{'id': x['id'], 's': x['s'], 'n': x['n'], 'm': x['m'], 't': x['t0'], 'h': x['uh'], 'f': x['um']} for x in EJ]},
          open(os.path.join(web, 'assets', 'datos', 'sitio.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# ─────────── plantilla común ───────────
IC = {'calorias': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3.500 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4 .2 1.600 1 2.500 2 3 0-3.500-.5-6 1-9Z"/></svg>',
      'ejercicios': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.500 6.500v11M17.500 6.500v11M3.500 9v6M20.500 9v6M6.500 12h11"/></svg>',
      'atletas': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="15" r="5"/><path d="m8 3 3 7M16 3l-3 7M12 13v4"/></svg>',
      'rutinas': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4.500" width="16" height="16" rx="3"/><path d="M8 3v3M16 3v3M8 11h8M8 15h5"/></svg>'}
NAV = [('calorias', 'Calorías'), ('ejercicios', 'Ejercicios'), ('rutinas', 'Rutinas'), ('atletas', 'Athletes')]
FONDO = {'calorias': 'olimpia', 'ejercicios': 'estatua', 'rutinas': 'partenon', 'aprende': 'biblioteca_estoica',
         'entrenadores': 'amanecer_espartano', 'gimnasios': 'mar_egeo', 'planes': 'estoico_cosmos', 'atletas': 'estatua'}
APP = {'calorias': ('Deja de calcular a mano', 'En la app de Nefralis haces una foto a tu plato y la IA estima calorías, proteína, hidratos y grasa. Tu día, tus comidas y tu peso, en el mismo sitio que tus entrenos.'),
       'ejercicios': ('Tu progreso, medido de verdad', 'La app de Nefralis apunta cada serie, calcula tu 1RM, guarda tus récords y te dice en qué escalón, de Iniciado a Titán, está cada músculo.'),
       'aprende': ('De la teoría a la barra', 'La app de Nefralis aplica estas reglas por ti: te propone el peso de hoy, cuenta tus series efectivas por músculo y te avisa cuando bates un récord.'),
       'entrenadores': ('Tus alumnos, en tu bolsillo', 'Con el Modo Entrenador Personal de la app ves las sesiones de tus alumnos serie a serie, las comentas y les mandas rutinas y su plan de nutrición.'),
       'gimnasios': ('Tu máquina, tus ajustes', 'En la app de Nefralis apuntas cada serie con su peso y sus repeticiones. En la versión que estamos probando, además guardas cada máquina con su alias, tus ajustes y su propio historial.'),
       'planes': ('Empieza hoy con la app', 'Registra tus series, tus récords, tus comidas y tu semana con la app de Nefralis. Todo lo que hace hoy no tiene ningún pago.'),
       'atletas': ('Tu deporte y tu gimnasio, juntos', 'Pasa tu plan a la app de Nefralis: apunta cada serie, mira cómo sube tu fuerza y lleva tu semana de entreno en el móvil.'),
       'rutinas': ('Llévala en el móvil', 'Importa esta rutina en la app de Nefralis y entrena con ella: series, descansos, última sesión, récords y tu semana de un vistazo.')}
SITEMAP = []

def calmar(cuerpo):
    """v8.1: menos ruido. Fuera antetítulos y relleno. v9.2: las secciones se quedan abiertas (los clientes simulados
    las creían vacías al verlas plegadas); solo «Preguntas frecuentes» se pliega
    con su título a la vista (el contenido sigue en la página para buscadores y lectores)."""
    cuerpo = re.sub(r'\s*<span class="s-ante">.*?</span>', '', cuerpo, flags=re.S)
    cuerpo = cuerpo.replace(', gratis y sin cuenta', '')
    # subbloques de la primera sección (fichas de alimento): también plegados
    def sub(mm):
        bloques = re.split(r'\n\s*<h2 style="margin-top:38px">', mm.group(2))
        out = bloques[0]
        for b in bloques[1:]:
            t, resto = b.split('</h2>', 1)
            out += f'\n  <details class="s-plega s-plega-sub" open><summary><h2>{t}</h2></summary>{resto.rstrip()}</details>'
        return mm.group(1) + out + mm.group(3)
    cuerpo = re.sub(r'(<section class="s-sec">)(.*?)(\n?</div></section>)', sub, cuerpo, count=1, flags=re.S)
    primera = cuerpo.find('<section class="s-sec"')
    partes, pos, n = [], 0, 0
    for m in re.finditer(r'<section class="s-sec"([^>]*)><div class="s-wrap">\s*<h2([^>]*)>(.*?)</h2>', cuerpo, flags=re.S):
        if m.start() < pos:
            continue
        n += 1
        fin = cuerpo.find('</section>', m.end())
        if m.start() == primera or fin < 0:
            continue
        cierre = cuerpo.rfind('</div>', m.end(), fin)
        partes.append(cuerpo[pos:m.start()])
        abierto = '' if 'Preguntas frecuentes' in m.group(3) else ' open'   # v9.2: nada escondido (norma del usuario); solo las preguntas se pliegan
        partes.append(f'<section class="s-sec s-sec-plega"{m.group(1)}><div class="s-wrap"><details class="s-plega"{abierto}><summary><h2{m.group(2)}>{m.group(3)}</h2></summary>'
                      + cuerpo[m.end():cierre] + '</details>' + cuerpo[cierre:fin])
        pos = fin
    partes.append(cuerpo[pos:])
    return ''.join(partes)

def pagina(ruta, sec, titulo, desc, cuerpo, migas, ld=None, fondo=True):
    """ruta: 'calorias/pollo/' (acaba en /). Escribe ruta/index.html."""
    cuerpo, fondo = calmar(cuerpo), False
    r = '../' * ruta.count('/')
    url = BASE + ruta
    lds = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + u} for i, (n, u) in enumerate([('Nefralis', '')] + migas)]}] + (ld or [])
    migas_html = '<ol class="s-migas"><li><a href="%s">Nefralis</a></li>%s</ol>' % (r, ''.join(
        f'<li><a href="{r}{u}">{e(n)}</a></li>' if i < len(migas) - 1 else f'<li aria-current="page">{e(n)}</li>' for i, (n, u) in enumerate(migas)))
    doc = f'''<!DOCTYPE html>
<html lang="es" class="sitio" data-raiz="{r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#0E0F11">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Nefralis">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/video/presentacion.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="max-image-preview:large">
<link rel="icon" href="{r}assets/logo64.png">
<script src="{r}assets/idioma.js?v={V_ID}" data-v="?v={V_DIC}"></script>
<style>html.i18n-espera body{{visibility:hidden}}</style>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; media-src 'self'; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://www.gstatic.com; frame-src https://nefralis-7e999.firebaseapp.com https://accounts.google.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<link rel="preload" as="font" type="font/woff2" href="{r}assets/fuentes/roboto-normal-4.woff2" crossorigin>
<style>{FUENTES.replace('url(assets/', 'url(' + r + 'assets/')}</style>
<link rel="stylesheet" href="{r}assets/sitio.css?v={V_CSS}">
{''.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) + '</script>' for x in lds)}
</head>
<body data-seccion="{sec}">
<a class="s-salto" href="#contenido">Saltar al contenido</a>
<header class="s-top"><div class="s-wrap s-top-in">
  <a class="s-marca" href="{r}" aria-label="Nefralis, inicio"><img src="{r}assets/logo64.png" alt="" width="34" height="34"><span>NEFRALIS</span></a>
  <nav class="s-nav" aria-label="Secciones">{''.join(f'<a href="{r}{k}/"{" aria-current=page" if k == sec else ""}>{IC[k]}{n}</a>' for k, n in NAV)}</nav>
  <div class="s-acc"><a class="s-btn sec peq" href="{r}#app">La app</a><a class="s-btn peq" href="{r}#cuenta">Entrar</a></div>
</div></header>
<main id="contenido">
{cuerpo.replace('{MIGAS}', migas_html).replace('{R}', r).replace('{FONDO}', f' style="--hero-img:url({r}assets/fondos/{FONDO[sec]}.webp)"' if fondo else '')}
</main>
<footer class="s-pie s-pie-corto"><div class="s-wrap s-pie-linea">
  <a class="s-marca" href="{r}"><img src="{r}assets/logo64.png" alt="" width="28" height="28" loading="lazy"><span>NEFRALIS</span></a>
  <nav aria-label="Pie"><a href="{r}calorias/">Calorías</a><a href="{r}ejercicios/">Ejercicios</a><a href="{r}rutinas/">Rutinas</a><a href="{r}aprende/">Aprende</a><a href="{r}#app">La app</a><a href="{r}#privacidad">Privacidad</a></nav>
  <p>Nefralis no sustituye el consejo de un profesional sanitario o deportivo.</p>
</div></footer>
<nav class="s-bajo" aria-label="Secciones">{''.join(f'<a href="{r}{k}/"{" aria-current=page" if k == sec else ""}>{IC[k]}{n}</a>' for k, n in NAV)}<a href="{r}#app"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M10.500 18.500h3"/></svg>La app</a></nav>
<script src="{r}assets/i18n.js?v={V_I18N}" defer></script>
<script src="{r}assets/sitio.js?v={V_JS}" defer></script>
</body>
</html>
'''
    d = os.path.join(web, ruta)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf8', newline='\n').write(doc)
    SITEMAP.append(url)

def faq(pares):
    h = '<div class="s-faq">' + ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in pares) + '</div>'
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in pares]}
    return h, ld
ANUNCIO = '<div class="s-wrap"><div class="anuncio" data-anuncio></div></div>'
for c in ('calorias', 'ejercicios', 'rutinas', 'aprende', 'entrenadores', 'gimnasios', 'planes'):
    shutil.rmtree(os.path.join(web, c), ignore_errors=True)

# ─────────── CALORÍAS ───────────
def fila_al(a, r='{R}'):
    return f'<a class="s-item" href="{r}calorias/{a["s"]}/" data-q="{e(a["n"] + " " + " ".join(a["es"]))}"><b>{e(may(a["n"]))}</b><span><strong>{n0(a["k"])}</strong> kcal</span></a>'
def tabla_al(lista, extra=None, pos=False):
    cab = ('<th class="pos">#</th>' if pos else '') + '<th>Alimento</th><th>kcal</th><th>Proteína</th><th>Hidratos</th><th>Grasa</th>' + (f'<th>{extra[0]}</th>' if extra else '')
    filas = ''.join('<tr>' + (f'<td class="pos">{i + 1}</td>' if pos else '') + f'<td><a href="{{R}}calorias/{a["s"]}/">{e(may(a["n"]))}</a></td><td>{n0(a["k"])}</td><td>{num(a["p"])} g</td><td>{num(a["h"])} g</td><td>{num(a["g"])} g</td>' + (f'<td>{extra[1](a)}</td>' if extra else '') + '</tr>' for i, a in enumerate(lista))
    return f'<div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr>{cab}</tr></thead><tbody>{filas}</tbody></table></div>'

RANKINGS = [
 ('alimentos-con-mas-proteina', 'Alimentos con más proteína', 'Los alimentos con más proteína por cada 100 g', lambda a: -a['p'], lambda a: a['p'] > 0, None,
  'Ordenados por gramos de proteína en 100 g de alimento tal y como se come (cocinado, si se come cocinado).'),
 ('alimentos-con-mas-proteina-por-caloria', 'Más proteína por caloría', 'Alimentos con más proteína y menos calorías', lambda a: -a['p'] / a['k'], lambda a: a['k'] >= 20 and a['p'] >= 3,
  ('Proteína / 100 kcal', lambda a: num(a['p'] / a['k'] * 100) + ' g'),
  'Lo que interesa cuando quieres comer mucha proteína sin pasarte de calorías: gramos de proteína por cada 100 kcal. Solo alimentos con al menos 3 g de proteína por 100 g.'),
 ('alimentos-bajos-en-calorias', 'Alimentos bajos en calorías', 'Los alimentos con menos calorías por cada 100 g', lambda a: a['k'], lambda a: True, None,
  'Ordenados de menos a más calorías por 100 g. Arriba, los que más llenan el plato por menos energía.'),
 ('alimentos-con-mas-calorias', 'Alimentos con más calorías', 'Los alimentos más calóricos por cada 100 g', lambda a: -a['k'], lambda a: True, None,
  'Los más densos en energía: útiles para ganar peso y fáciles de pasarse sin darse cuenta.'),
 ('alimentos-con-mas-fibra', 'Alimentos con más fibra', 'Alimentos ricos en fibra: los que más tienen por 100 g', lambda a: -a['mi'].get('fi', 0), lambda a: a['mi'].get('fi', 0) > 0,
  ('Fibra', lambda a: num(a['mi']['fi']) + ' g'), 'Ordenados por gramos de fibra en 100 g de alimento.'),
 ('alimentos-ricos-en-hierro', 'Alimentos ricos en hierro', 'Alimentos ricos en hierro: tabla por 100 g', lambda a: -a['mi'].get('fe', 0), lambda a: a['mi'].get('fe', 0) > 0,
  ('Hierro', lambda a: num(a['mi']['fe']) + ' mg'), 'Ordenados por miligramos de hierro en 100 g de alimento.'),
 ('alimentos-ricos-en-calcio', 'Alimentos ricos en calcio', 'Alimentos ricos en calcio: tabla por 100 g', lambda a: -a['mi'].get('ca', 0), lambda a: a['mi'].get('ca', 0) > 0,
  ('Calcio', lambda a: n0(a['mi']['ca']) + ' mg'), 'Ordenados por miligramos de calcio en 100 g de alimento.'),
 ('alimentos-ricos-en-potasio', 'Alimentos ricos en potasio', 'Alimentos ricos en potasio: tabla por 100 g', lambda a: -a['mi'].get('pot', 0), lambda a: a['mi'].get('pot', 0) > 0,
  ('Potasio', lambda a: n0(a['mi']['pot']) + ' mg'), 'Ordenados por miligramos de potasio en 100 g de alimento.'),
 ('alimentos-ricos-en-magnesio', 'Alimentos ricos en magnesio', 'Alimentos ricos en magnesio: tabla por 100 g', lambda a: -a['mi'].get('mg', 0), lambda a: a['mi'].get('mg', 0) > 0,
  ('Magnesio', lambda a: n0(a['mi']['mg']) + ' mg'), 'Ordenados por miligramos de magnesio en 100 g de alimento.'),
 ('alimentos-con-vitamina-c', 'Alimentos con vitamina C', 'Alimentos con más vitamina C por 100 g', lambda a: -a['mi'].get('vc', 0), lambda a: a['mi'].get('vc', 0) > 0,
  ('Vitamina C', lambda a: num(a['mi']['vc']) + ' mg'), 'Ordenados por miligramos de vitamina C en 100 g de alimento.'),
 ('alimentos-con-menos-azucar', 'Dulces y bebidas: cuánto azúcar tienen', 'Azúcar de dulces, bebidas y salsas por 100 g', lambda a: -a['mi'].get('az', 0), lambda a: a['gr'] == 'Dulces, bebidas y otros' and 'az' in a['mi'],
  ('Azúcares', lambda a: num(a['mi']['az']) + ' g'), 'Gramos de azúcares en 100 g de dulces, bebidas y salsas, de más a menos.'),
 ('alimentos-ricos-en-hidratos', 'Alimentos ricos en hidratos', 'Alimentos con más hidratos de carbono por cada 100 g', lambda a: -a['h'], lambda a: a['h'] > 0, None,
  'Ordenados por gramos de hidratos de carbono en 100 g.'),
]
FUENTE = 'Valores por 100 g de alimento tal y como se come. Fuente: USDA FoodData Central, conjunto SR Legacy (dominio público). Los platos preparados se calculan con una receta tipo y son orientativos.'

# % de la ingesta de referencia de un adulto (Reglamento UE 1169/2011, anexo XIII; fibra: 25 g/día, EFSA)
VR = {'fi': 25, 'az': 90, 'sat': 20, 'pot': 2000, 'ca': 800, 'fe': 14, 'mg': 375, 'vc': 80, 'sal': 6}
LIM = {'az', 'sat', 'sal'}
def vr(c, v):
    if c not in VR: return '<td></td>'
    pc = v / VR[c] * 100
    txt = '0' if pc == 0 else '&lt;1' if pc < 1 else n0(pc)
    return f'<td class="vr"><span class="s-vr{" lim" if c in LIM else ""}"><i style="width:{min(100, pc):.0f}%"></i></span><b>{txt} %</b></td>'
# gasto por minuto = MET × 3,5 × kg / 200 (valores MET del Compendio de Actividades Físicas, 2011)
ACT = [('andando', 'a 4,8 km/h', 3.5, '<circle cx="12.6" cy="4.2" r="1.9"/><path d="M12 8.300 10.400 13l2.600 2.900V21M10.400 13 8 20.600M11.600 9.600 8.600 11.600v2.800M12.300 9.700l2.500 2.600 2.700.7"/>'),
       ('corriendo', 'a 9,7 km/h', 9.8, '<circle cx="15.200" cy="4.200" r="1.900"/><path d="M14 8.400 10.500 9.500 8.700 12.500M14 8.400l-1.900 4.800 3.200 2.600-.9 5M12.100 13.200 9.500 16.400l-4 .4M14.200 9.700l2 2.400 3 .1"/>'),
       ('en bici', 'a ritmo medio', 7.5, '<circle cx="6" cy="16.500" r="3.500"/><circle cx="18" cy="16.500" r="3.500"/><path d="M6 16.500 9.500 9.500h5l3.500 7M9.500 9.500l2.500 7H6M14.500 9.500l-1-2.500h-2M15 6.500h2.500"/>'),
       ('de pesas', 'a ritmo intenso', 6.0, '<path d="M6.500 6.500v11M17.500 6.500v11M3.500 9v6M20.500 9v6M6.500 12h11"/>')]
def mins(kcal, met, kg=70):
    m = max(1, round(kcal / (met * 3.5 * kg / 200)))
    return f'{m} min' if m < 60 else f'{m // 60} h {m % 60:02d} min'
def anillo(p, h, g, k, nombre):
    """Anillo de macros: tres arcos proporcionales a las calorías de cada macro y las kcal en el centro."""
    R = 52; C = 2 * 3.141592653589793 * R
    tot = p * 4 + h * 4 + g * 9
    arcos = ''; ini = 0.0
    if tot > 0:
        for cl, v in (('p', p * 4), ('h', h * 4), ('g', g * 9)):
            lon = v / tot * C
            if lon > 0.5:
                vis = max(0.5, lon - (2.2 if lon > 6 else 0))
                arcos += f'<circle class="{cl}" cx="70" cy="70" r="{R}" stroke-dasharray="{vis:.2f} {C:.2f}" stroke-dashoffset="{-ini:.2f}" transform="rotate(-90 70 70)"/>'
            ini += lon
    pct = [round(x / tot * 100) if tot else 0 for x in (p * 4, h * 4, g * 9)]
    return (f'<svg viewBox="0 0 140 140" role="img" aria-label="Reparto de las calorías de {e(nombre)}: {pct[0]} % proteína, {pct[1]} % hidratos y {pct[2]} % grasa">'
            f'<circle class="t" cx="70" cy="70" r="{R}"/>{arcos}<text class="n" x="70" y="73" text-anchor="middle">{n0(k)}</text><text class="u" x="70" y="92" text-anchor="middle">kcal</text></svg>')

def densidad(k): return 'muy bajo en calorías' if k < 60 else 'bajo en calorías' if k < 150 else 'de densidad calórica media' if k < 300 else 'muy denso en calorías'
for a in AL:
    N = may(a['n']); k, p, h, g, u = a['k'], a['p'], a['h'], a['g'], a['u']
    tot = (p * 4 + h * 4 + g * 9) or 1
    pct = {'proteína': p * 4 / tot * 100, 'hidratos': h * 4 / tot * 100, 'grasa': g * 9 / tot * 100}
    domina = max(pct, key=pct.get)
    pk = p / k * 100 if k else 0
    prot_txt = ('es una fuente de proteína muy densa' if pk >= 10 else 'es una buena fuente de proteína' if pk >= 5 else 'aporta poca proteína para sus calorías')
    cant = [(f'{c} g', c) for c in (50, 100, 150, 200)] + ([(f'1 unidad <small>({n0(u)} g)</small>', u), (f'2 unidades <small>({n0(u * 2)} g)</small>', u * 2)] if u else [])
    filas = ''.join(f'<tr><td>{et}</td><td>{n0(k * c / 100)}</td><td>{num(p * c / 100)} g</td><td>{num(h * c / 100)} g</td><td>{num(g * c / 100)} g</td></tr>' for et, c in cant)
    mi = a['mi']
    FM = [('fi', 'Fibra', 'g', 1), ('az', 'Azúcares', 'g', 1), ('sat', 'Grasas saturadas', 'g', 1), ('col', 'Colesterol', 'mg', 0), ('na', 'Sodio', 'mg', 0),
          ('pot', 'Potasio', 'mg', 0), ('ca', 'Calcio', 'mg', 0), ('fe', 'Hierro', 'mg', 2), ('mg', 'Magnesio', 'mg', 0), ('vc', 'Vitamina C', 'mg', 1), ('ag', 'Agua', 'g', 0)]
    racion = u or 100
    mas = ''
    if mi:
        fm = ''.join(f'<tr><td>{t}</td><td>{num(mi[c], d)} {un}</td>{vr(c, mi[c])}' + (f'<td>{num(mi[c] * u / 100, d)} {un}</td>' if u else '') + '</tr>' for c, t, un, d in FM if c in mi)
        if 'na' in mi: fm += f'<tr><td>Sal (equivalente)</td><td>{num(mi["na"] * 2.5 / 1000, 2)} g</td>{vr("sal", mi["na"] * 2.5 / 1000)}' + (f'<td>{num(mi["na"] * 2.5 / 1000 * u / 100, 2)} g</td>' if u else '') + '</tr>'
        if mi.get('alc'): fm += f'<tr><td>Alcohol</td><td>{num(mi["alc"])} g</td><td></td>' + ('<td></td>' if u else '') + '</tr>'
        mas = (f'<h2 style="margin-top:38px">Fibra, azúcares, sal y minerales de {e(a["n"])}</h2><div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr><th>Nutriente</th><th>Por 100 g</th><th><abbr title="Porcentaje de la ingesta de referencia de un adulto">% VR</abbr></th>{"<th>Por unidad</th>" if u else ""}</tr></thead><tbody>{fm}</tbody></table></div>'
               '<p class="s-nota">% VR: parte de la ingesta diaria de referencia de un adulto que cubren 100 g (Reglamento UE 1169/2011; fibra, 25 g al día según la EFSA). En azúcares, grasas saturadas y sal es un máximo orientativo, no un objetivo.</p>')
    kr = k * racion / 100
    rtxt = f'1 unidad de {a["n"]}' if u else f'100 g de {a["n"]}'
    quemar = ''
    if kr >= 5:
        quemar = (f'<h2 style="margin-top:38px">¿Cuánto ejercicio hace falta para quemar {e(rtxt)}?</h2>'
                  f'<div class="s-quemar" data-quemar data-k="{k}" data-u="{u}" data-n="{e(a["n"])}"><p class="s-quemar-t"><b data-q-kcal>{n0(kr)} kcal</b> <span data-q-de>tiene {e(rtxt)}{f" ({n0(u)} g)" if u else ""}. Para gastarlas hacen falta, más o menos:</span></p>'
                  '<div class="s-quemar-f">' + ''.join(f'<div class="s-quemar-a"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ic}</svg><b data-met="{met}">{mins(kr, met)}</b><span>{act}</span><small>{det}</small></div>' for act, det, met, ic in ACT) + '</div></div>'
                  '<p class="s-nota">Estimación del gasto total para una persona de <span data-q-pc>70</span> kg, con los valores MET del Compendio de Actividades Físicas. Cambia los gramos en la calculadora de arriba y se recalcula. No es una cuenta que haya que saldar: sirve para hacerse una idea de la energía.</p>')
    grupo = sorted([b for b in AL if b['gr'] == a['gr']], key=lambda b: b['k'])
    pos = grupo.index(a) + 1
    pares = [(f'¿Cuántas calorías tienen 100 g de {a["n"]}?', f'100 g de {a["n"]} tienen {n0(k)} kcal, con {num(p)} g de proteína, {num(h)} g de hidratos de carbono y {num(g)} g de grasa.')]
    if u:
        pares.append((f'¿Cuántas calorías tiene 1 unidad de {a["n"]}?', f'Una unidad de {a["n"]} pesa unos {n0(u)} g y aporta {n0(k * u / 100)} kcal y {num(p * u / 100)} g de proteína. Dos unidades: {n0(k * u / 50)} kcal.'))
    pares.append((f'¿Cuánta proteína tiene {a["n"]}?', f'{N} tiene {num(p)} g de proteína por cada 100 g, es decir, {num(pk)} g de proteína por cada 100 kcal: {prot_txt}.'))
    if 'fi' in mi and 'az' in mi:
        pares.append((f'¿Cuánta fibra y cuánto azúcar tiene {a["n"]}?', f'Por cada 100 g, {a["n"]} tiene {num(mi["fi"])} g de fibra y {num(mi["az"])} g de azúcares' + (f', además de {n0(mi["na"])} mg de sodio ({num(mi["na"] * 2.5 / 1000, 2)} g de sal).' if 'na' in mi else '.')))
    if kr >= 5:
        pares.append((f'¿Cuánto ejercicio hace falta para quemar {rtxt}?', f'{may(rtxt)} aporta {n0(kr)} kcal. Una persona de 70 kg las gasta con unos {mins(kr, 3.5)} andando, {mins(kr, 9.8)} corriendo o {mins(kr, 6.0)} de pesas a ritmo intenso. Es una estimación con valores MET: depende de tu peso y de la intensidad.'))
    pares.append((f'¿{N} engorda?', f'Ningún alimento engorda por sí solo: depende de las calorías totales del día. {N} es {densidad(k)} ({n0(k)} kcal por 100 g) y el {n0(pct[domina])} % de sus calorías viene de {"la" if domina != "hidratos" else "los"} {domina}.'))
    fq, fld = faq(pares)
    cuerpo = f'''<section class="s-hero"{{FONDO}}><div class="s-wrap s-hero-dos"><div>{{MIGAS}}
  <span class="s-ante">{e(a["gr"])}</span>
  <h1>{e(N)}: <em class="s-kcal">{n0(k)} kcal</em></h1>
  <p class="s-lead">Calorías y macros de <b>{e(a["n"])}</b> por 100 g: <b>{num(p)} g</b> de proteína, <b>{num(h)} g</b> de hidratos y <b>{num(g)} g</b> de grasa.</p>
  {('<div class="s-chips">' + ''.join(f'<span class="s-chip">{e(x)}</span>' for x in a["es"][:5]) + '</div>') if a["es"] else ''}
  </div><div data-w="gramos" data-n="{e(a["n"])}" data-k="{k}" data-p="{p}" data-h="{h}" data-g="{g}" data-u="{u}"></div></div></section>
<section class="s-sec"><div class="s-wrap">
  <h2>Valor nutricional por 100 g</h2>
  <div class="s-nutri"><figure class="s-anillo">{anillo(p, h, g, k, a["n"])}
    <figcaption class="s-leyenda"><span class="p">Proteína <b>{n0(pct["proteína"])} %</b></span><span class="h">Hidratos <b>{n0(pct["hidratos"])} %</b></span><span class="g">Grasa <b>{n0(pct["grasa"])} %</b></span><small>de las calorías</small></figcaption></figure>
  <div><div class="s-macros"><div class="s-macro k"><b>{n0(k)}<small>kcal</small></b><span>Energía</span></div><div class="s-macro p"><b>{num(p)}<small>g</small></b><span>Proteína</span></div><div class="s-macro h"><b>{num(h)}<small>g</small></b><span>Hidratos</span></div><div class="s-macro g"><b>{num(g)}<small>g</small></b><span>Grasa</span></div></div>
  <div class="s-prosa"><p><b>{e(N)}</b> es {densidad(k)} y {prot_txt}: <b>{num(pk)} g de proteína por cada 100 kcal</b>. La mayor parte de su energía viene de {"la" if domina != "hidratos" else "los"} {domina} ({n0(pct[domina])} %).</p>
  <p>Dentro de <a href="{{R}}calorias/#{slug(a["gr"])}">{e(a["gr"].lower())}</a> ocupa el puesto {pos} de {len(grupo)} de menos a más calorías.</p></div></div></div>
  <h2 style="margin-top:38px">Calorías de {e(a["n"])} según la cantidad</h2>
  <div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr><th>Cantidad</th><th>kcal</th><th>Proteína</th><th>Hidratos</th><th>Grasa</th></tr></thead><tbody>{filas}</tbody></table></div>
  {quemar}
  {mas}
  <p class="s-nota">{"Valores orientativos calculados con una receta tipo a partir de sus ingredientes (datos del USDA): cada casa lo prepara a su manera." if a["r"] else f'Valores del alimento tal y como se come. Fuente: <a href="https://fdc.nal.usda.gov/food-details/{a["fdc"]}/nutrients" rel="nofollow noopener" target="_blank">USDA FoodData Central, n.º {a["fdc"]}</a> (SR Legacy, dominio público).'}</p>
</div></section>
{ANUNCIO}
<section class="s-sec"><div class="s-wrap">
  <h2>{e(a["gr"])}: comparativa</h2>
  <p>Por 100 g, de menos a más calorías.</p>
  {tabla_al(grupo).replace(f'<tr><td><a href="{{R}}calorias/{a["s"]}/">', f'<tr class="yo"><td><a href="{{R}}calorias/{a["s"]}/">')}
</div></section>
<section class="s-sec"><div class="s-wrap">
  <h2>Preguntas frecuentes</h2>{fq}
  <div class="s-chips" style="margin-top:26px"><a class="s-chip" href="{{R}}calorias/">Analizar una comida completa</a><a class="s-chip" href="{{R}}calorias/alimentos-con-mas-proteina/">Alimentos con más proteína</a><a class="s-chip" href="{{R}}calorias/alimentos-bajos-en-calorias/">Alimentos bajos en calorías</a><a class="s-chip" href="{{R}}calorias/alimentos-con-mas-fibra/">Alimentos con más fibra</a><a class="s-chip" href="{{R}}calorias/alimentos-ricos-en-hierro/">Alimentos ricos en hierro</a></div>
</div></section>'''
    pagina(f'calorias/{a["s"]}/', 'calorias', f'{N}: calorías y macros por 100 g | Nefralis',
           f'{N}: {n0(k)} kcal por 100 g, {num(p)} g de proteína, {num(h)} g de hidratos y {num(g)} g de grasa. Calcula las calorías de tu ración' + (f' o por unidad ({n0(k * u / 100)} kcal).' if u else '.'),
           cuerpo, [('Calorías', 'calorias/'), (N, f'calorias/{a["s"]}/')], [fld])

for s, corto, titulo, clave, filtro, extra, intro in RANKINGS:
    lista = sorted([a for a in AL if filtro(a)], key=clave)[:50]
    cuerpo = f'''<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Clasificación · {len(lista)} alimentos</span><h1>{e(titulo)}</h1><p class="s-lead">{e(intro)}</p></div></section>
<section class="s-sec"><div class="s-wrap">{tabla_al(lista, extra, True)}<p class="s-nota">{FUENTE}</p>
<div class="s-chips" style="margin-top:22px">{''.join(f'<a class="s-chip" href="{{R}}calorias/{x[0]}/">{x[1]}</a>' for x in RANKINGS if x[0] != s)}</div></div></section>{ANUNCIO}'''
    pagina(f'calorias/{s}/', 'calorias', f'{titulo} (tabla) | Nefralis', f'{titulo}: tabla de {len(lista)} alimentos con sus calorías, proteína, hidratos y grasa. {intro}'[:158],
           cuerpo, [('Calorías', 'calorias/'), (corto, f'calorias/{s}/')])

grupos = ''.join(f'<div class="s-grupo" id="{slug(g)}"><h3>{e(g)} <span>{sum(1 for a in AL if a["gr"] == g)}</span></h3><div class="s-rejilla">{"".join(fila_al(a) for a in sorted((a for a in AL if a["gr"] == g), key=lambda a: slug(a["n"])))}</div></div>' for g in ORDEN_G)
fq, fld = faq([
 ('¿De dónde salen los datos?', 'De USDA FoodData Central (conjunto SR Legacy), una base de datos pública del Departamento de Agricultura de Estados Unidos. Son los mismos valores que usa la app de Nefralis. Los platos españoles se calculan con una receta tipo y son orientativos.'),
 ('¿Los valores son en crudo o cocinado?', 'Del alimento tal y como se come: el arroz, la pasta, la carne o las legumbres aparecen ya cocinados, porque es lo que pesas en el plato.'),
 ('¿Cómo se calculan mis calorías diarias?', 'Con la fórmula de Mifflin-St Jeor para el metabolismo basal, multiplicada por tu nivel de actividad. Para perder peso se resta un 15 % y para ganar se suma un 10 %. Es una estimación de partida: ajústala según cómo cambie tu peso.'),
 ('¿Necesito cuenta?', 'No. Todo funciona sin registrarte y lo que apuntas se queda en tu navegador. Si quieres llevar tus comidas cada día, con foto y con tu historial, eso lo hace la app.')])
pagina('calorias/', 'calorias', 'Calorías y macros de los alimentos: tabla y calculadora | Nefralis',
       f'Tabla de calorías de {len(AL)} alimentos y platos españoles con proteína, hidratos y grasa. Suma tu comida, calcula tus calorías diarias y tus macros. Gratis y sin cuenta.',
       f'''<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Análisis de calorías</span><h1>Calorías y macros de <em>lo que comes</em></h1>
<p class="s-lead">Busca un alimento, suma tu plato y compáralo con lo que necesitas. <b>{len(AL)} alimentos y platos</b>, gratis y sin cuenta.</p></div></section>
<section class="s-sec"><div class="s-wrap s-dos"><div data-w="plato"></div><div data-w="necesidades"></div></div></section>
{ANUNCIO}
<section class="s-sec"><div class="s-wrap"><h2>Tabla de calorías por alimento</h2><p>Kilocalorías por 100 g. Entra en cada alimento para ver sus macros, calcular tu ración y compararlo con los de su grupo.</p>
<div class="s-chips"><a class="s-chip" href="{{R}}calorias/calculadora-calorias-diarias/">Calculadora de calorías diarias y macros</a></div>
<div class="s-filtro"><label class="s-salto" for="fAl">Filtrar alimentos</label><input class="s-campo" id="fAl" type="search" placeholder="Filtrar la tabla: queso, arroz, lentejas…" data-filtra="dirAl"></div>
<div id="dirAl">{grupos}</div><p class="s-vacio" hidden>Ningún alimento coincide.</p>
<p class="s-nota">{FUENTE}</p></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Clasificaciones</h2><div class="s-tarjetas">{''.join(f'<a class="s-tarjeta" href="{{R}}calorias/{x[0]}/"><b>{x[1]}</b><p>{x[6]}</p><i>Ver la tabla →</i></a>' for x in RANKINGS)}</div></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>''',
       [('Calorías', 'calorias/')], [fld])

# ─────────── EJERCICIOS ───────────
MUSC_IMG = lambda m: f'assets/musculos/{slug(m)}.webp' if os.path.exists(os.path.join(web, 'assets', 'musculos', slug(m) + '.webp')) else None
uni = lambda x: ('kg', 'reps', 's')[x['t0']]
def umbral(x, sexo, i, pc):
    b = (x['uh'] if sexo == 'h' else x['um'])[i]
    return round(b * pc * 2) / 2 if x['t0'] == 0 else b
for x in EJ:
    N = x['n']; n = N[0].lower() + N[1:]; t = x['t0']; f = ficha(x)
    var = [y for y in EJ if y['f'] == x['f'] and y is not x]
    # v6.5 · Dosier §04: alternativas explicadas («si una alternativa cambia el patrón, explicarlo»)
    otro_mat = [y for y in var if y['eq'] != x['eq']]
    mismo_mat = [y for y in var if y['eq'] == x['eq']]
    _fams = set(); otro_mov = []
    for y in EJ:
        if y['m'] == x['m'] and y['f'] != x['f'] and y['f'] not in _fams:
            _fams.add(y['f']); otro_mov.append(y)
    otro_mov = otro_mov[:8]
    # …y enlace a una rutina compatible: las plantillas que lo usan
    en_pl = [q for q in PL if any((resolver_ej(z['n']) or {}).get('id') == x['id'] for d in q['r'] if not d.get('t') for z in d['ejs'])]
    base = porId.get(x['b']) if x.get('b') else None
    filas = ''.join(f'<tr{" class=yo" if False else ""}><td><span class="s-esc"><img src="{{R}}assets/escalones/{slug(ESC[i])}.webp" alt="" width="30" height="30" loading="lazy"><b>{ESC[i]}</b></span></td><td>{num(TOP[i], 1)} %</td><td>{num(umbral(x, "h", i, 80))}{" kg" if t == 0 else ""}</td><td>{num(umbral(x, "m", i, 65))}{" kg" if t == 0 else ""}</td><td data-um>{num(umbral(x, "h", i, 80))}</td></tr>' for i in range(12))
    escalera = ('<div class="s-escalera" data-escalera aria-hidden="true">' + ''.join(
        f'<div class="s-esc-p" style="--i:{i}"><img src="{{R}}assets/escalones/{slug(ESC[i])}.webp" alt="" width="46" height="46" loading="lazy"><div class="b"><b data-um>{num(umbral(x, "h", i, 80))}</b><small>top {num(TOP[i], 1)} %</small></div><span>{ESC[i]}</span></div>' for i in range(12)) + '</div>')
    porpeso = ''
    if t == 0:
        NIV = [1, 3, 5, 6, 7]
        def tb(sexo, pesos):
            return f'<div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr><th>{"Hombre" if sexo == "h" else "Mujer"} · peso corporal</th>{"".join(f"<th>{ESC[i]}</th>" for i in NIV)}</tr></thead><tbody>' + ''.join(f'<tr><td><b>{pc} kg</b></td>{"".join(f"<td>{num(umbral(x, sexo, i, pc))} kg</td>" for i in NIV)}</tr>' for pc in pesos) + '</tbody></table></div>'
        porpeso = f'''<section class="s-sec"><div class="s-wrap"><h2>{e(N)}: kilos por peso corporal</h2><p>1RM con el que se entra en cada escalón según lo que pesas. Hoplita es el nivel medio (top 50 %); Gladiador, el 10 % mejor.</p>{tb("h", (60, 70, 80, 90, 100, 110))}{tb("m", (50, 60, 70, 80, 90))}<p class="s-nota">Redondeado a medio kilo. Para repeticiones distintas de 1, usa la calculadora de arriba: estima tu 1RM.</p></div></section>'''
    que = '1RM en kg' if t == 0 else 'segundos' if t == 2 else 'repeticiones seguidas'
    medio = f'{num(umbral(x, "h", 3, 80))} {uni(x)}'; medio_m = f'{num(umbral(x, "m", 3, 65))} {uni(x)}'
    bueno = f'{num(umbral(x, "h", 6, 80))} {uni(x)}'; bueno_m = f'{num(umbral(x, "m", 6, 65))} {uni(x)}'
    if t == 0:
        pares = [(f'¿Cuánto {n} debería levantar?', f'Según los escalones de Nefralis, un hombre de 80 kg entra en el nivel medio (Hoplita, la mitad de quienes entrenan) con un 1RM de {medio} y una mujer de 65 kg con {medio_m}. Un nivel alto (Gladiador, top 10 %) empieza en {bueno} y {bueno_m}.'),
                 (f'¿Cuánto es un buen {n} para mi peso?', f'Depende de tu peso corporal: los umbrales se expresan en veces tu peso. En {n}, el nivel medio para un hombre es {num(x["uh"][3], 2)} × su peso y para una mujer {num(x["um"][3], 2)} × su peso. Usa la calculadora de arriba con tus datos.'),
                 ('¿Cómo se calcula el 1RM?', 'Con la fórmula de Epley, la misma que usa la app: peso × (1 + repeticiones / 30). Con 1 repetición, el 1RM es el propio peso. Cuantas menos repeticiones, más fiable es la estimación.')]
    else:
        pares = [(f'¿Cuántas {"repeticiones" if t == 1 else "segundos"} de {n} son un buen nivel?', f'Según los escalones de Nefralis, el nivel medio (Hoplita) empieza en {medio} para un hombre y {medio_m} para una mujer. Un nivel alto (Gladiador, top 10 %) empieza en {bueno} y {bueno_m}.')]
    if otro_mat or otro_mov:
        _r = (f'Con otro material, el mismo movimiento: {", ".join(y["n"].lower() + " (" + EQ[y["eq"]].lower() + ")" for y in otro_mat[:3])}. ' if otro_mat else '') + \
             (f'Si no puedes hacer ese gesto, para {x["m"].lower()} hay otros movimientos, como {", ".join(y["n"].lower() for y in otro_mov[:3])}; cambian el patrón, así que su peso no se compara con el de {n}.' if otro_mov else '')
        pares.append((f'¿Qué puedo hacer en lugar de {n}?', _r.strip()))
    pares.append((f'¿Qué músculo trabaja {n}?', f'El músculo principal de {n} es {x["m"].lower()}. Se hace con {EQ[x["eq"]].lower()}.' + (f' Es una variante de {base["n"].lower()}.' if base else '')))
    fq, fld = faq(pares)
    img = MUSC_IMG(x['m'])
    tecnica = ''
    if f:
        tecnica = f'''<section class="s-sec"><div class="s-wrap"><h2>Técnica de {e(n)}</h2><p>Lo esencial del movimiento, en tres pasos.</p>
<div class="s-tres" style="margin-top:20px"><div class="s-caja"><h3>Preparación</h3><ul class="s-lista oro">{''.join(f'<li>{e(s)}</li>' for s in f[0])}</ul></div><div class="s-caja"><h3>Ejecución</h3><ul class="s-lista ok">{''.join(f'<li>{e(s)}</li>' for s in f[1])}</ul></div><div class="s-caja"><h3>Errores frecuentes</h3><ul class="s-lista err">{''.join(f'<li>{e(s)}</li>' for s in f[2])}</ul></div></div></div></section>'''
    variantes = ''
    rej = lambda l: '<div class="s-rejilla" style="margin-top:14px">' + ''.join(f'<a class="s-item" href="{{R}}ejercicios/{y["s"]}/"><b>{e(y["n"])}</b><span>{EQ[y["eq"]]}</span></a>' for y in l) + '</div>'
    if otro_mat or mismo_mat or otro_mov:
        bloques = ''
        if otro_mat:
            _sin = x['eq'] in ('PESO_CORPORAL', 'OTRO')
            bloques += f'<h3 style="margin-top:22px">{"El mismo movimiento con material" if _sin else "El mismo movimiento con otro material"}</h3><p>{"El gesto es el mismo; con carga, el peso depende de lo que uses." if _sin else f"Por si no tienes {EQ[x[chr(101)+chr(113)]].lower()} o no está libre. El gesto es el mismo; el peso cambia según el material."}</p>{rej(otro_mat[:12])}'
        if mismo_mat:
            bloques += f'<h3 style="margin-top:30px">{"Variantes" if x["eq"] == "OTRO" else "Variantes con " + EQ[x["eq"]].lower()}</h3>{rej(mismo_mat[:12])}'
        if otro_mov:
            bloques += f'<h3 style="margin-top:30px">Para {e(x["m"].lower())}, con otro movimiento</h3><p>Cambian el patrón: trabajan el mismo músculo con otro gesto. Su peso no se compara con el de {e(n)}.</p>{rej(otro_mov)}'
        variantes = f'''<section class="s-sec"><div class="s-wrap"><h2>Alternativas a {e(n)}</h2>{bloques}</div></section>'''
    rutinas_con = ''
    if en_pl:
        rutinas_con = f'''<section class="s-sec" id="rutinas-con"><div class="s-wrap"><h2>Rutinas con {e(n)}</h2><p>{"La plantilla" if len(en_pl) == 1 else "Las plantillas"} de Nefralis que {"lo usa" if len(en_pl) == 1 else "lo usan"}, con sus series día a día.</p>
<div class="s-tarjetas" style="margin-top:20px">{''.join(f'<a class="s-tarjeta" href="{{R}}rutinas/{q["s"]}/"><b>{e(q["n"])}</b><p>{e(q["d"])}</p><i>{len(q["r"])} {"sesión" if len(q["r"]) == 1 else "sesiones"} · ver la rutina</i></a>' for q in en_pl[:6])}</div></div></section>'''
    cuerpo = f'''<section class="s-hero"{{FONDO}}><div class="s-wrap s-hero-dos"><div>{{MIGAS}}
  <span class="s-ante">Ejercicio · {e(x["m"])}</span><h1>{e(N)}</h1>
  <p class="s-lead">{e(x["d"])}</p>
  <div class="s-chips"><a class="s-chip" href="{{R}}ejercicios/{"ejercicios-de-" + slug(x["m"]) + "/" if sum(1 for y in EJ if y["m"] == x["m"]) >= 3 else "#" + slug(x["m"])}">{f'<img src="{{R}}{img}" alt="" width="22" height="22">' if img else ''}{e(x["m"])}</a><span class="s-chip">{EQ[x["eq"]]}</span><span class="s-chip">{"Peso y repeticiones" if t == 0 else "Repeticiones" if t == 1 else "Tiempo"}</span>{f'<a class="s-chip" href="{{R}}ejercicios/{base["s"]}/">Variante de {e(base["n"].lower())}</a>' if base else ''}</div>
  </div><div data-w="fuerza" data-id="{x["id"]}"></div></div></section>
{tecnica}
<section class="s-sec"><div class="s-wrap"><h2>¿Cuánto {e(n)} es mucho? Niveles por {que}</h2>
  <p>Los 12 escalones de Nefralis, de Iniciado a Titán. «Top» es el porcentaje de quienes entrenan que alcanza ese escalón.{" Los kilos son de 1RM y cambian con tu peso corporal." if t == 0 else ""}</p>
  {escalera}
  <div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla" data-tabla-escalones{" data-ratio=1" if t == 0 else ""}><thead><tr><th>Escalón</th><th>Top</th><th>Hombre{" · 80 kg" if t == 0 else ""}</th><th>Mujer{" · 65 kg" if t == 0 else ""}</th><th>Tú</th></tr></thead><tbody>{filas}</tbody></table></div>
  <p class="s-nota"><span data-tabla-pie>{"La columna «Tú» usa los datos de la calculadora." if t == 0 else ""}</span> <span>Baremo propio de la app Nefralis, pensado para gente que entrena con regularidad: es una referencia orientativa, no un estudio de población. Cada cuerpo progresa a su ritmo.</span></p>
</div></section>
{porpeso}
{ANUNCIO}
{variantes}
{rutinas_con}
<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}
  <div class="s-chips" style="margin-top:26px"><a class="s-chip" href="{{R}}ejercicios/">Todos los ejercicios</a><a class="s-chip" href="{{R}}#ejercicios">Mapa muscular interactivo</a>{'<a class="s-chip" href="#rutinas-con">Rutinas con este ejercicio</a>' if en_pl else '<a class="s-chip" href="{R}rutinas/">Rutinas</a>'}</div>
</div></section>'''
    pagina(f'ejercicios/{x["s"]}/', 'ejercicios', f'{N}: técnica y niveles de fuerza | Nefralis',
           (f'{N}: cuánto deberías levantar según tu peso (nivel medio: {medio} con 80 kg), ' if t == 0 else f'{N}: cuántas {"repeticiones" if t == 1 else "segundos"} son un buen nivel (medio: {medio}), ') + f'{"técnica paso a paso, " if f else ""}músculo trabajado ({x["m"].lower()}) y variantes.',
           cuerpo, [('Ejercicios', 'ejercicios/'), (N, f'ejercicios/{x["s"]}/')], [fld])

MUSCULOS = sorted({x['m'] for x in EJ}, key=lambda m: (-sum(1 for x in EJ if x['m'] == m), m))
grupos = ''.join(f'<div class="s-grupo" id="{slug(m)}"><h3>{f"<img src={{R}}{MUSC_IMG(m)} alt= width=30 height=30 loading=lazy>" if MUSC_IMG(m) else ""}{e(m)} <span>{sum(1 for x in EJ if x["m"] == m)}</span></h3><div class="s-rejilla">{"".join(f"""<a class="s-item" href="{{R}}ejercicios/{x["s"]}/" data-q="{e(x["n"] + " " + EQ[x["eq"]] + " " + m)}"><b>{e(x["n"])}</b><span>{EQ[x["eq"]]}</span></a>""" for x in EJ if x["m"] == m)}</div></div>' for m in MUSCULOS)
fq, fld = faq([
 ('¿Cómo sé si levanto mucho o poco?', 'Compara tu 1RM con tu peso corporal. La calculadora estima tu 1RM a partir del peso y las repeticiones, lo divide entre tu peso y lo sitúa en uno de los 12 escalones de Nefralis, con el porcentaje aproximado de gente que entrena a la que superas.'),
 ('¿Qué son los escalones?', 'El baremo de la app Nefralis: Iniciado, Aprendiz, Discípulo, Hoplita, Legionario, Centurión, Gladiador, Espartano, Pretoriano, Héroe, Semidiós y Titán. Cada uno empieza en un top % de quienes entrenan: Hoplita es la mitad; Gladiador, el 10 %; Titán, el 0,1 %.'),
 ('¿Los niveles valen para cualquier persona?', 'Son una referencia orientativa entre gente que entrena con regularidad, separada por sexo y ajustada a tu peso corporal. No tienen en cuenta edad, altura ni años de entrenamiento.'),
 ('¿Cómo se estima el 1RM?', 'Con la fórmula de Epley: peso × (1 + repeticiones / 30). Es más fiable con series de 1 a 10 repeticiones.')])
pagina('ejercicios/', 'ejercicios', 'Ejercicios de gimnasio: técnica y niveles de fuerza por peso | Nefralis',
       f'{len(EJ)} ejercicios con su técnica, variantes y niveles de fuerza. Calcula tu 1RM, descubre en qué escalón estás y a qué porcentaje de quienes entrenan superas.',
       f'''<section class="s-hero"{{FONDO}}><div class="s-wrap s-hero-dos"><div>{{MIGAS}}<span class="s-ante">Análisis de ejercicios</span><h1>¿Cuánto <em>deberías levantar</em>?</h1>
<p class="s-lead">Elige un ejercicio, escribe tu marca y mira en qué escalón estás y a cuánta gente superas. Después, entra en cada ejercicio: técnica, variantes y la tabla completa de niveles. <b>{len(EJ)} ejercicios.</b></p></div><div data-w="fuerza"></div></div></section>
<section class="s-sec"><div class="s-wrap s-dos"><div><h2>Tus marcas, escalón a escalón</h2><p>Guarda tu marca en varios ejercicios y verás tu escalón en cada uno, tu punto fuerte y tu escalón medio. Se queda en este navegador: no hace falta cuenta.</p>
<p>Son los mismos 12 escalones de la app, de Iniciado a Titán, con los kilos de cada uno calculados con tu peso corporal.</p>
<div class="s-chips"><a class="s-chip" href="{{R}}ejercicios/press-banca-con-barra/">Press banca</a><a class="s-chip" href="{{R}}ejercicios/sentadilla-con-barra/">Sentadilla</a><a class="s-chip" href="{{R}}ejercicios/peso-muerto-con-barra/">Peso muerto</a><a class="s-chip" href="{{R}}ejercicios/press-militar-con-barra/">Press militar</a><a class="s-chip" href="{{R}}ejercicios/dominadas/">Dominadas</a></div></div><div data-w="perfil"></div></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Todos los ejercicios, por músculo</h2><p>Cada ficha tiene su calculadora de nivel, los umbrales de los 12 escalones y sus variantes.</p>
<div class="s-filtro"><label class="s-salto" for="fEj">Filtrar ejercicios</label><input class="s-campo" id="fEj" type="search" placeholder="Filtrar: press, sentadilla, mancuernas, bíceps…" data-filtra="dirEj"><a class="s-btn sec" href="{{R}}ejercicios/calculadora-1rm/">Calculadora de 1RM</a></div>
<div class="s-chips">{''.join(f'<a class="s-chip" href="{{R}}ejercicios/ejercicios-de-{slug(m)}/">Ejercicios de {e(m.lower())}</a>' for m in MUSCULOS if sum(1 for x in EJ if x["m"] == m) >= 3)}</div>
<div id="dirEj">{grupos}</div><p class="s-vacio" hidden>Ningún ejercicio coincide.</p></div></section>
{ANUNCIO}
<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>''',
       [('Ejercicios', 'ejercicios/')], [fld])

# ─────────── RUTINAS ───────────
def enlace_ej(nombre):
    x = resolver_ej(nombre)
    return f'<a href="{{R}}ejercicios/{x["s"]}/">{e(nombre)}</a>' if x else e(nombre)
mmss = lambda s: f'{s // 60}:{s % 60:02d}'
for p in PL:
    dias = ''
    total_ej = sum(len(d['ejs']) for d in p['r'])
    for d in p['r']:
        if d.get('t'):
            cab = '<th>Ejercicio</th><th>Asaltos</th><th>Trabajo</th><th>Descanso</th>'
            fil = ''.join(f'<tr><td>{e(x["n"])}</td><td>{x.get("s", "")}</td><td>{mmss(x["tr"]) if x.get("tr") else "—"}</td><td>{mmss(x["de"]) if x.get("de") else "—"}</td></tr>' for x in d['ejs'])
        else:
            cab = '<th>Ejercicio</th><th>Grupo</th><th>Series</th>'
            fil = ''.join(f'<tr><td>{enlace_ej(x["n"])}</td><td>{e(x.get("cat", ""))}</td><td>{x.get("s", "")}</td></tr>' for x in d['ejs'])
        dias += f'<div style="margin-top:30px"><h3>{e(d["n"])} <span style="color:var(--fg-3);font-weight:600">· {len(d["ejs"])} ejercicios</span></h3><div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr>{cab}</tr></thead><tbody>{fil}</tbody></table></div></div>'
    boxeo = any(d.get('t') for d in p['r'])
    # v6.5 · Dosier §13: autor, material y revisión, y que la copia es tuya. Sin fecha de revisión inventada.
    #   El material sale del nombre («con banda», «con barra»…) o de una coincidencia exacta con el catálogo; si de algún
    #   ejercicio no se sabe, se dice en vez de adivinarlo (la coincidencia aproximada vale para enlazar, no para esto).
    _mat, _dudas = [], 0
    for d in p['r']:
        if d.get('t'): continue
        for z in d['ejs']:
            k = material_por_nombre(z['n'])
            if k is None: _dudas += 1
            elif k not in _mat: _mat.append(k)
    _mat.sort(key=lambda k: k == 'Peso corporal')
    _mtxt = ('Material de boxeo según la sesión' if boxeo and not _mat else
             ', '.join(_mat) + (' y lo que indique cada ejercicio' if _dudas else '') if _mat else '')
    ficha_pl = f'''<dl class="s-ficha-pl"><div><dt>Autor</dt><dd>Nefralis · plantilla de la app</dd></div>{f'<div><dt>Material</dt><dd>{e(_mtxt)}</dd></div>' if _mtxt else ''}<div><dt>Revisión</dt><dd>Indicaciones generales, pendientes de revisión por un profesional cualificado.</dd></div><div><dt>Tu copia</dt><dd>Al abrirla en el generador creas tu copia: lo que cambies es tuyo y no toca la plantilla. Compartir una rutina nunca publica tu historial.</dd></div></dl>'''
    fq, fld = faq([
        (f'¿Cuántos días tiene la rutina {p["n"]}?', f'{len(p["r"])} {"sesión distinta" if len(p["r"]) == 1 else "sesiones distintas"}, con {total_ej} ejercicios en total. {p["d"]}'),
        ('¿Cuántas repeticiones hago?', 'La plantilla fija los ejercicios y las series. Como referencia general: 5-8 repeticiones para fuerza, 8-12 para ganar músculo y 12-20 en ejercicios de aislamiento, dejando 1-3 repeticiones en reserva.' if not boxeo else 'En las sesiones por tiempos no se cuentan repeticiones: se trabaja durante el asalto y se descansa el tiempo indicado.'),
        ('¿Puedo cambiar ejercicios?', 'Sí. Ábrela en el generador de rutinas de la web para cambiar ejercicios, días y series, y pásala a la app para entrenar con ella.')])
    cuerpo = f'''<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Rutina · {len(p["r"])} {"sesión" if len(p["r"]) == 1 else "sesiones"} · {total_ej} ejercicios</span><h1>{e(p["n"])}</h1><p class="s-lead">{e(p["d"])}</p>
<div class="s-chips"><a class="s-btn" href="{{R}}#plan=a_{p["id"]}">Abrir en el generador</a><a class="s-btn sec" href="{{R}}rutinas/">Más rutinas</a></div>{ficha_pl}</div></section>
<section class="s-sec"><div class="s-wrap"><h2>La rutina, día a día</h2><p>{"Entra en cada ejercicio para ver su técnica y qué peso corresponde a tu nivel." if not boxeo else "Sesiones por asaltos: trabajo y descanso en minutos."}</p>{dias}</div></section>
{ANUNCIO}
<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>'''
    pagina(f'rutinas/{p["s"]}/', 'rutinas', f'Rutina {p["n"]}: ejercicios y series día a día | Nefralis',
           f'Rutina {p["n"]}: {len(p["r"])} sesiones y {total_ej} ejercicios con sus series. {p["d"]}'[:158],
           cuerpo, [('Rutinas', 'rutinas/'), (p['n'], f'rutinas/{p["s"]}/')], [fld])

fq, fld = faq([
 ('¿Qué rutina elijo si empiezo?', 'Una de cuerpo completo (full body) tres días por semana: pocos ejercicios, grandes movimientos y tiempo para recuperar. Cuando lleves unos meses, torso-pierna o push/pull/legs.'),
 ('¿Cuántos días hay que entrenar?', 'Con 3 días bien hechos se progresa. Con 4-6 puedes repartir más el volumen. Lo que cuenta es poder mantenerlo semanas seguidas.'),
 ('¿Puedo hacer mi propia rutina?', 'Sí: el generador de la web monta una rutina según tus días, tu objetivo y tu material, y la puedes editar ejercicio a ejercicio. Funciona sin cuenta.')])
pagina('rutinas/', 'rutinas', 'Rutinas de gimnasio: plantillas y generador gratis | Nefralis',
       f'{len(PL)} rutinas listas (push pull legs, torso-pierna, full body, 5x5, calistenia, en casa, boxeo) con ejercicios y series, y un generador según tus días y tu objetivo.',
       f'''<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Generador de rutinas</span><h1>Tu rutina, <em>hecha en un minuto</em></h1>
<p class="s-lead">Dinos cuántos días entrenas, tu objetivo y el material que tienes: el generador monta la semana y puedes cambiar cada ejercicio. O empieza por una de las <b>{len(PL)} plantillas</b>.</p>
<div class="s-chips"><a class="s-btn" href="{{R}}#rutinas">Generar mi rutina</a><a class="s-btn sec" href="{{R}}ejercicios/">Ver ejercicios</a></div></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Plantillas listas para entrenar</h2><p>Las mismas que trae la app. Cada una, con sus ejercicios y series día a día.</p>
<div class="s-tarjetas">{''.join(f'<a class="s-tarjeta" href="{{R}}rutinas/{p["s"]}/"><b>{e(p["n"])}</b><p>{e(p["d"])}</p><i>{len(p["r"])} {"sesión" if len(p["r"]) == 1 else "sesiones"} · {sum(len(d["ejs"]) for d in p["r"])} ejercicios →</i></a>' for p in PL)}</div></div></section>
{ANUNCIO}
<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>''',
       [('Rutinas', 'rutinas/')], [fld])


# ─────────── páginas por músculo ───────────
CON_PAGINA = {m for m in {x['m'] for x in EJ} if sum(1 for x in EJ if x['m'] == m) >= 3}
for m in sorted(CON_PAGINA):
    lista = [x for x in EJ if x['m'] == m]
    porEq = {}
    for x in lista: porEq.setdefault(EQ[x['eq']], []).append(x)
    def fila(x):
        t = x['t0']; un = uni(x)
        return f'<tr><td><a href="{{R}}ejercicios/{x["s"]}/">{e(x["n"])}</a></td><td>{EQ[x["eq"]]}</td><td>{num(umbral(x, "h", 3, 80))} {un}</td><td>{num(umbral(x, "m", 3, 65))} {un}</td><td>{num(umbral(x, "h", 6, 80))} {un}</td></tr>'
    tablas = ''.join(f'<h3 style="margin-top:30px">Con {eq.lower()} <span style="color:var(--fg-3);font-weight:600">· {len(xs)}</span></h3><div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr><th>Ejercicio</th><th>Material</th><th>Nivel medio · hombre 80 kg</th><th>Nivel medio · mujer 65 kg</th><th>Nivel alto · hombre 80 kg</th></tr></thead><tbody>{"".join(fila(x) for x in xs)}</tbody></table></div>' for eq, xs in sorted(porEq.items(), key=lambda kv: -len(kv[1])))
    img = MUSC_IMG(m); ml = m.lower()
    fq, fld = faq([
        (f'¿Cuántos ejercicios de {ml} hay que hacer?', f'Para la mayoría basta con 2 o 3 ejercicios de {ml} por sesión y entre 10 y 20 series a la semana, repartidas en dos días. Aquí tienes {len(lista)} para elegir según tu material.'),
        (f'¿Cuál es el mejor ejercicio de {ml}?', f'El que puedes hacer con buena técnica, cargar cada vez más y repetir semana tras semana. Empieza por un básico pesado y añade uno o dos de aislamiento.'),
        ('¿Qué significa «nivel medio»?', 'Es el escalón Hoplita de Nefralis: la marca que alcanza la mitad de quienes entrenan. En ejercicios con peso es el 1RM; en los de peso corporal, repeticiones seguidas. «Nivel alto» es Gladiador, el 10 % mejor.')])
    pagina(f'ejercicios/ejercicios-de-{slug(m)}/', 'ejercicios', f'Ejercicios de {ml}: {len(lista)} ejercicios con sus niveles de fuerza | Nefralis',
           f'{len(lista)} ejercicios de {ml} con barra, mancuernas, máquina, polea y peso corporal. Cada uno con su técnica y con el peso que marca un nivel medio y un nivel alto.',
           f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">{len(lista)} ejercicios</span><h1>Ejercicios de <em>{e(ml)}</em></h1>'
           f'<p class="s-lead">Todos los ejercicios de {e(ml)} del catálogo de Nefralis, ordenados por material, con la marca que separa un nivel medio de uno alto.</p>'
           f'<div class="s-chips">{"".join(f"""<a class="s-chip" href="{{R}}ejercicios/ejercicios-de-{slug(o)}/">{e(o)}</a>""" for o in MUSCULOS if o in CON_PAGINA and o != m)}</div></div></section>'
           f'<section class="s-sec"><div class="s-wrap"><h2>Los {len(lista)} ejercicios de {e(ml)}</h2><p>Entra en cada uno para ver su técnica, sus variantes y la tabla completa de escalones con tu peso.</p>{tablas}'
           f'<p class="s-nota">Nivel medio = escalón Hoplita (top 50 %); nivel alto = Gladiador (top 10 %). Baremo propio de la app Nefralis, orientativo.</p></div></section>{ANUNCIO}'
           f'<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>',
           [('Ejercicios', 'ejercicios/'), (f'Ejercicios de {ml}', f'ejercicios/ejercicios-de-{slug(m)}/')], [fld])

# ─────────── calculadoras ───────────
fq, fld = faq([
 ('¿Qué es el 1RM?', 'La repetición máxima: el mayor peso que puedes levantar una sola vez con buena técnica. Se usa para medir tu fuerza y para programar los pesos de entrenamiento como porcentajes.'),
 ('¿Qué fórmula se usa?', 'Epley: peso × (1 + repeticiones / 30), y Brzycki: peso × 36 / (37 − repeticiones). Con pocas repeticiones dan casi lo mismo; la app de Nefralis usa Epley para tus niveles.'),
 ('¿Es fiable?', 'Bastante con series de 1 a 10 repeticiones cerca del fallo. Con series muy largas, la estimación se aleja de la realidad.'),
 ('¿Tengo que probar mi 1RM real?', 'No hace falta. Estimarlo con una serie de 3 a 6 repeticiones es más seguro y suficiente para programar.')])
pagina('ejercicios/calculadora-1rm/', 'ejercicios', 'Calculadora de 1RM: repetición máxima y porcentajes | Nefralis',
       'Calcula tu 1RM (repetición máxima) a partir del peso y las repeticiones con las fórmulas de Epley y Brzycki, y la tabla de porcentajes para programar tus series.',
       f'''<section class="s-hero"{{FONDO}}><div class="s-wrap s-hero-dos"><div>{{MIGAS}}<span class="s-ante">Calculadora</span><h1>Calculadora de <em>1RM</em></h1>
<p class="s-lead">Escribe el peso y las repeticiones de tu mejor serie y obtén tu repetición máxima estimada y los kilos de cada porcentaje.</p>
<div class="s-chips"><a class="s-chip" href="{{R}}ejercicios/">¿En qué nivel estoy?</a><a class="s-chip" href="{{R}}ejercicios/press-banca-con-barra/">Niveles de press banca</a><a class="s-chip" href="{{R}}ejercicios/sentadilla-con-barra/">Niveles de sentadilla</a></div></div><div data-w="rm"></div></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Cómo usar tu 1RM</h2><div class="s-prosa"><p><b>Fuerza:</b> series de 1 a 5 repeticiones entre el 85 y el 95 % de tu 1RM, con descansos largos.</p><p><b>Músculo:</b> series de 6 a 12 repeticiones entre el 65 y el 85 %, cerca del fallo.</p><p><b>Resistencia:</b> más de 12 repeticiones por debajo del 65 %.</p><p>Vuelve a calcularlo cada pocas semanas: si con el mismo peso haces más repeticiones, tu 1RM ha subido.</p></div></div></section>
{ANUNCIO}<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>''',
       [('Ejercicios', 'ejercicios/'), ('Calculadora de 1RM', 'ejercicios/calculadora-1rm/')], [fld])
fq, fld = faq([
 ('¿Cuántas calorías necesito al día?', 'Depende de tu sexo, edad, altura, peso y actividad. La calculadora estima tu metabolismo basal con la fórmula de Mifflin-St Jeor y lo multiplica por tu nivel de actividad.'),
 ('¿Cuántas calorías para adelgazar?', 'Un déficit moderado, en torno al 15 % por debajo de tu gasto, permite perder grasa sin perder mucho músculo ni pasar hambre. La calculadora lo aplica al elegir «Perder».'),
 ('¿Cuánta proteína necesito?', 'Si entrenas fuerza, entre 1,6 y 2,2 g por kilo de peso corporal al día. La calculadora usa 1,6 g/kg para mantener, 1,8 para ganar y 2 para perder.'),
 ('¿Y los hidratos y la grasa?', 'La grasa, alrededor del 25 % de las calorías, con un mínimo de 0,6 g por kilo. Los hidratos, el resto.')])
pagina('calorias/calculadora-calorias-diarias/', 'calorias', 'Calculadora de calorías diarias y macros | Nefralis',
       'Calcula cuántas calorías necesitas al día para perder, mantener o ganar peso, y tu reparto de proteína, hidratos y grasa. Fórmula de Mifflin-St Jeor. Gratis y sin cuenta.',
       f'''<section class="s-hero"{{FONDO}}><div class="s-wrap s-hero-dos"><div>{{MIGAS}}<span class="s-ante">Calculadora</span><h1>Calorías diarias y <em>macros</em></h1>
<p class="s-lead">Tu gasto diario, las calorías de tu objetivo y cuánta proteína, hidratos y grasa te tocan. Después, suma tus comidas en el analizador.</p>
<div class="s-chips"><a class="s-chip" href="{{R}}calorias/">Analizar una comida</a><a class="s-chip" href="{{R}}calorias/alimentos-con-mas-proteina-por-caloria/">Más proteína por caloría</a></div></div><div data-w="necesidades"></div></div></section>
<section class="s-sec"><div class="s-wrap"><h2>Cómo se calcula</h2><div class="s-prosa"><p><b>Metabolismo basal (Mifflin-St Jeor):</b> 10 × peso (kg) + 6,25 × altura (cm) − 5 × edad, más 5 en hombres o menos 161 en mujeres.</p><p><b>Gasto diario:</b> el basal multiplicado por tu actividad: 1,2 sedentario, 1,375 ligero, 1,55 moderado, 1,725 alto y 1,9 muy alto.</p><p><b>Objetivo:</b> un 15 % menos para perder y un 10 % más para ganar.</p><p>Es un punto de partida. Pésate varios días por semana y, si en 2-3 semanas el peso no se mueve como esperas, sube o baja 100-200 kcal.</p></div></div></section>
{ANUNCIO}<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>''',
       [('Calorías', 'calorias/'), ('Calculadora de calorías diarias', 'calorias/calculadora-calorias-diarias/')], [fld])

# ─────────── APRENDE: principios, guías, glosario y mitos (textos de la propia web) ───────────
AP = cargar('aprende.json')
for x in AP['PRINCIPIOS']: x['s'] = slug(x['t'])
for x in AP['GUIAS']: x['s'] = slug(x['t'])
def chip(href, t): return f'<a class="s-chip" href="{{R}}{href}">{e(t)}</a>'
def tarjeta(href, t, d, ir): return f'<a class="s-tarjeta" href="{{R}}{href}"><b>{e(t)}</b><p>{e(d)}</p><i>{ir}</i></a>'
def otros_ap(actual):
    return '<div class="s-chips" style="margin-top:26px">' + ''.join(chip(f'aprende/{x["s"]}/', x['t']) for x in AP['PRINCIPIOS'] + AP['GUIAS'] if x['s'] != actual) + chip('aprende/glosario/', 'Glosario') + chip('aprende/mitos/', 'Mitos') + '</div>'
for i, x in enumerate(AP['PRINCIPIOS']):
    lista = ''.join(f'<li>{e(a)}</li>' for a in x['ap'])
    enapp = f'<div class="s-caja" style="margin-top:30px;max-width:760px"><h3>En la app de Nefralis</h3><p style="color:var(--fg-2)">{e(x["app"])}</p></div>' if x.get('app') else ''
    pagina(f'aprende/{x["s"]}/', 'aprende', f'{x["t"]}: qué es y cómo aplicarlo al entrenar | Nefralis', f'{x["t"]}. {x["r"]} {x["ev"]}'[:157].rsplit(' ', 1)[0] + '…',
           f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Principio {i + 1} de {len(AP["PRINCIPIOS"])}</span><h1>{e(x["t"])}</h1><p class="s-lead">{e(x["r"])}</p></div></section>'
           f'<section class="s-sec"><div class="s-wrap"><h2>Qué dice la evidencia</h2><div class="s-prosa"><p>{e(x["ev"])}</p></div>'
           f'<h2 style="margin-top:38px">Cómo aplicarlo</h2><ul class="s-lista ok" style="margin-top:18px;max-width:70ch">{lista}</ul>{enapp}{otros_ap(x["s"])}</div></section>{ANUNCIO}',
           [('Aprende', 'aprende/'), (x['t'], f'aprende/{x["s"]}/')])
for x in AP['GUIAS']:
    ld = {'@context': 'https://schema.org', '@type': 'HowTo', 'name': x['t'], 'description': x['r'], 'step': [{'@type': 'HowToStep', 'name': a, 'text': b} for a, b in x['pasos']]}
    pasos = ''.join(f'<li><b>{e(a)}</b><p>{e(b)}</p></li>' for a, b in x['pasos'])
    pagina(f'aprende/{x["s"]}/', 'aprende', f'{x["t"]}: guía paso a paso | Nefralis', (f'{x["t"]}. {x["r"]} ' + ' '.join(a + '.' for a, _ in x['pasos']))[:157].rsplit(' ', 1)[0] + '…',
           f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Guía · {len(x["pasos"])} pasos</span><h1>{e(x["t"])}</h1><p class="s-lead">{e(x["r"])}</p></div></section>'
           f'<section class="s-sec"><div class="s-wrap"><h2>Paso a paso</h2><ol class="s-pasos">{pasos}</ol>{otros_ap(x["s"])}</div></section>{ANUNCIO}',
           [('Aprende', 'aprende/'), (x['t'], f'aprende/{x["s"]}/')], [ld])
ld = {'@context': 'https://schema.org', '@type': 'DefinedTermSet', 'name': 'Glosario de entrenamiento de fuerza', 'hasDefinedTerm': [{'@type': 'DefinedTerm', 'name': a, 'description': b} for a, b in AP['GLOSARIO']]}
indice = ''.join(f'<a class="s-chip" href="#{slug(a)}">{e(a)}</a>' for a, _ in AP['GLOSARIO'])
terminos = ''.join(f'<div id="{slug(a)}"><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in AP['GLOSARIO'])
pagina('aprende/glosario/', 'aprende', 'Glosario de gimnasio: 1RM, RIR, RPE, volumen y más | Nefralis',
       f'Glosario de entrenamiento de fuerza: {len(AP["GLOSARIO"])} términos explicados en una frase. Qué es el 1RM, el RIR, el RPE, una serie efectiva, la doble progresión, una descarga…',
       f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">{len(AP["GLOSARIO"])} términos</span><h1>Glosario de <em>gimnasio</em></h1><p class="s-lead">Las palabras que oyes en la sala, explicadas en una frase.</p>'
       f'<div class="s-chips">{indice}</div></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><dl class="s-glosario">{terminos}</dl>'
       f'<div class="s-chips" style="margin-top:26px">{chip("ejercicios/calculadora-1rm/", "Calculadora de 1RM")}{chip("aprende/", "Principios y guías")}</div></div></section>{ANUNCIO}',
       [('Aprende', 'aprende/'), ('Glosario', 'aprende/glosario/')], [ld])
mitos = ''.join(f'<article class="s-caja"><span class="s-ante">{e(c)}</span><h3 style="font-size:19px">«{e(m)}»</h3><p style="color:var(--fg-2);margin-top:10px">{e(ex)}</p><p style="margin-top:12px"><b>Pruébalo:</b> {e(ac)}</p></article>' for c, m, ex, ac in AP['MITOS'])
pagina('aprende/mitos/', 'aprende', 'Mitos del gimnasio: lo que dice la evidencia | Nefralis',
       'Mitos frecuentes del gimnasio y lo que dice la evidencia: entrenar al fallo, las agujetas y más. Cada uno, con algo concreto que puedes probar.',
       f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">{len(AP["MITOS"])} ideas a revisar</span><h1>Mitos del <em>gimnasio</em></h1><p class="s-lead">Frases que se repiten en la sala y lo que se sabe de verdad.</p></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><div class="s-dos">{mitos}</div>'
       f'<div class="s-chips" style="margin-top:26px">{chip("aprende/", "Principios y guías")}{chip("aprende/glosario/", "Glosario")}</div></div></section>{ANUNCIO}',
       [('Aprende', 'aprende/'), ('Mitos', 'aprende/mitos/')])
t_pr = ''.join(tarjeta(f'aprende/{x["s"]}/', x['t'], x['r'], 'Leer →') for x in AP['PRINCIPIOS'])
t_gu = ''.join(tarjeta(f'aprende/{x["s"]}/', x['t'], x['r'], f'{len(x["pasos"])} pasos →') for x in AP['GUIAS'])
t_co = tarjeta('aprende/glosario/', 'Glosario', f'{len(AP["GLOSARIO"])} términos: 1RM, RIR, RPE, serie efectiva, descarga…', 'Abrir →') + tarjeta('aprende/mitos/', 'Mitos', 'Lo que se repite en la sala y lo que dice la evidencia.', 'Abrir →') + tarjeta('ejercicios/calculadora-1rm/', 'Calculadora de 1RM', 'Tu repetición máxima y la tabla de porcentajes.', 'Abrir →')
pagina('aprende/', 'aprende', 'Aprende a entrenar: principios, guías y glosario | Nefralis',
       f'Los {len(AP["PRINCIPIOS"])} principios del entrenamiento de fuerza, {len(AP["GUIAS"])} guías paso a paso para empezar, un glosario y los mitos más repetidos. Claro y sin ruido.',
       f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Aprende</span><h1>Ciencia <em>sin ruido</em></h1><p class="s-lead">Lo que de verdad mueve el progreso, explicado corto y con algo que puedes aplicar hoy.</p></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><h2>Los {len(AP["PRINCIPIOS"])} principios</h2><div class="s-tarjetas">{t_pr}</div></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><h2>Guías paso a paso</h2><div class="s-tarjetas">{t_gu}</div></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><h2>Para consultar</h2><div class="s-tarjetas">{t_co}</div></div></section>{ANUNCIO}',
       [('Aprende', 'aprende/')])

# ─────────── ENTRENADORES Y GIMNASIOS (dosier §06–§10; §13 «promesa editorial») ───────────
# Páginas que Google puede leer (las vistas #entrenadores y #gimnasios de la web no se indexan). Mismos textos que la
# web (9u_entrenadores.js, 9zb_ecosistema.js) y cada función con su estado: «Ya en la app», «Ya en la web», «Lo estamos
# probando» o «En diseño». Sin precios: el dosier §12 dice que sus importes no son tarifas vigentes.
ESTADO = {'ya': 'Ya en la app', 'web': 'Ya en la web', 'prueba': 'Lo estamos probando', 'diseno': 'En diseño'}
def func(t, d, est):
    return f'<div class="s-tarjeta s-func"><span class="s-estado {est}">{ESTADO[est]}</span><b>{e(t)}</b><p>{e(d)}</p></div>'
def bloque_funcs(lista):
    return '<div class="s-tarjetas">' + ''.join(func(t, d, est) for t, d, est in lista) + '</div>'

ENT_YA = [('Sus sesiones, serie a serie', 'Fecha, ejercicios, kilos y repeticiones de cada entreno de tu alumno, en cuanto lo termina.', 'ya'),
          ('Comenta cada sesión', 'Déjale una nota en el entreno. Tu alumno la ve en la app y puede responderte.', 'ya'),
          ('Asígnale rutinas', 'Envíale una de tus rutinas: le llega como propuesta y decide si la añade a las suyas.', 'ya'),
          ('Plan y objetivos', 'Escribe su plan por semanas («Semana 1-2: fuerza…») y lo tendrá siempre a mano.', 'ya'),
          ('Plan de nutrición', 'Propón un rango de calorías, proteína, hidratos, grasas y agua. Tu alumno lo acepta o lo rechaza.', 'ya'),
          ('Quién necesita un vistazo', 'La app ordena a tus alumnos y cada aviso dice por qué: «Lleva 12 días sin registrar nada» no es lo mismo que «3 sesiones que no has comentado».', 'ya')]
ENT_SIG = [('Tus alumnos, en el ordenador', 'La misma bandeja en pantalla grande: quién necesita un vistazo y por qué, sus respuestas y los cambios que se repiten. Desde su ficha comentas una sesión, le propones una rutina o le pides una revisión.', 'web'),
           ('La indicación llega a la siguiente sesión', 'Dejas el comentario en la sesión y tu alumno lo ve al empezar a entrenar, no perdido en un chat. Y sabes si le ha llegado.', 'prueba'),
           ('La revisión de la semana', 'Tres preguntas: qué pudo completar, qué tuvo que cambiar y qué necesita de ti. Le llega precargada con lo que registró, la corrige si hace falta y puede saltarse una semana sin penalización.', 'prueba'),
           ('Comparar antes de enviar', 'Si ya le mandaste una rutina con ese nombre, ves en qué quedó y qué cambia antes de mandarle la nueva. Lo que ya entrenó no se reescribe.', 'prueba'),
           ('Tu código para invitar a los tuyos', 'Un código privado para traer a tus alumnos: lo compartes y te llega su solicitud.', 'prueba'),
           ('Un editor de bloques', 'Duplica una semana, cambia una variable en varias series y compara antes de enviar.', 'diseno'),
           ('Una IA que resume, no que decide', 'Te cuenta hechos enlazados a cada sesión y te propone cambios. Nada le llega a tu alumno sin tu aprobación, y puedes apagarla.', 'diseno')]
ENT_PASOS_S = [('Activa el modo', 'En la app: Ajustes → Social → Modo Entrenador Personal. Tu nombre de perfil tiene que empezar por «TRAINER » (por ejemplo, «TRAINER Carlos»).'),
               ('Tu alumno te lo pide', 'Desde tu perfil en la app pulsa para vincularte como su entrenador. Solo puede pedírselo a quien tiene el modo activado.'),
               ('Aceptas y empiezas', 'Desde ese momento ves lo que comparte contigo y puedes comentar, asignar rutinas y proponerle su plan. Tu alumno puede desvincularte cuando quiera.')]
h_ent, ld_ent = faq([
    ('¿Cómo activo el modo entrenador en Nefralis?', 'En la app, en Ajustes → Social → Modo Entrenador Personal. Tu nombre de perfil tiene que empezar por «TRAINER ». Después tus alumnos te piden vincularte desde tu perfil.'),
    ('¿Qué ve el entrenador de su alumno?', 'Lo que el alumno decide compartir: sus entrenamientos, cuándo está entrenando y su progreso por músculo. Su peso corporal no se comparte salvo que lo active. Lo puede cambiar o retirar cuando quiera desde su móvil.'),
    ('¿Puedo revisar a mis alumnos desde el ordenador?', 'Sí. Entra en la web de Nefralis con tu cuenta de entrenador: verás quién necesita un vistazo, sus respuestas y, en la ficha de cada alumno, sus sesiones para comentarlas, proponerle una rutina o pedirle una revisión de la semana.'),
    ('¿Cuánto cuesta el plan para entrenadores?', 'Aún no tiene precio. Lo publicaremos antes de que salga.'),
    ('¿Qué pasa si mi alumno deja de entrenar conmigo?', 'Puede desvincularte cuando quiera. Dejas de ver lo suyo y él conserva todos sus registros.')])
pagina('entrenadores/', 'entrenadores', 'App para entrenadores personales: tus alumnos y sus series | Nefralis',
       'Modo Entrenador Personal de Nefralis: ves las sesiones de tus alumnos serie a serie, las comentas, les mandas rutinas y su plan de nutrición, y sabes a quién revisar primero.',
       '<section class="s-hero"{FONDO}><div class="s-wrap">{MIGAS}<span class="s-ante">Para entrenadores personales</span><h1>Tus alumnos. Sus series. <em>Tu criterio.</em></h1>'
       '<p class="s-lead">Tus alumnos entrenan con la app de Nefralis y tú ves lo que hacen de verdad, sin hojas de cálculo ni capturas por WhatsApp.</p>'
       '<p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="s-btn" href="{R}#cuenta">Entrar como entrenador</a><a class="s-btn sec" href="{R}#entrenadores">Ver el panel en la web</a></p></div></section>'
       '<section class="s-sec"><div class="s-wrap"><h2>Lo que ya puedes hacer con cada alumno</h2>' + bloque_funcs(ENT_YA) +
       '<h2 style="margin-top:44px">Cómo empezar</h2><ol class="s-pasos">' + ''.join(f'<li><b>{e(a)}</b><p>{e(b)}</p></li>' for a, b in ENT_PASOS_S) + '</ol>'
       '<h2 style="margin-top:44px">En pruebas y en diseño</h2><p class="s-nota" style="max-width:70ch">Cada función dice en qué punto está. «Lo estamos probando» quiere decir que funciona en la versión de la app que estamos probando y llegará a todos con la próxima actualización.</p>' + bloque_funcs(ENT_SIG) +
       '<h2 style="margin-top:44px">Preguntas frecuentes</h2>' + h_ent +
       '<p class="s-nota" style="margin-top:18px">Qué incluye cada plan, el de entrenadores y lo que ya tiene la app: <a href="{R}planes/">Planes y precios</a>.</p></div></section>',
       [('Entrenadores', 'entrenadores/')], ld=[ld_ent])

GYM_YA = [('Mis máquinas', 'Ponle a cada máquina un nombre que reconozcas («Prensa de la ventana») y anota cómo la ajustas. La próxima vez que la elijas, Nefralis te devuelve tus ajustes y tu última carga. No hace falta que tu gimnasio esté en Nefralis, y se guarda solo en tu móvil.', 'prueba'),
          ('Cada máquina, su historial', 'Dos prensas no pesan igual: el historial de cada máquina va por separado dentro del mismo ejercicio, y la gráfica marca cada cambio de máquina. Sin inventar equivalencias entre una y otra.', 'prueba'),
          ('Máquina ocupada', 'Un botón para dejar ese ejercicio para después y seguir con el siguiente; lo que ya habías registrado se queda y vuelves cuando quede libre.', 'prueba'),
          ('En otro gimnasio', 'Alternativas explicadas con lo que sí hay, con aviso si cambia el movimiento, y al volver recuperas tu rutina de siempre. Distinguir «no registrada» de «no existe» necesita el inventario del gimnasio: eso está en diseño.', 'prueba'),
          ('Tu primer día', 'Encuentras la máquina de tu rutina sin saber su nombre técnico, ves cómo se usa y sabes a quién pedir ayuda. Funciona aunque haya poca cobertura. Don’t be afraid.', 'diseno')]
GYM_PILOTO_S = [('Acuerdo', 'Quién mantiene las fichas, qué zonas entran, cuánto dura y qué datos verá el gimnasio. Nunca fotos de socios ni de vestuarios.'),
                ('Inventario', 'Alias, zona, foto, ejercicios y estado de cada máquina. Si se usa IA, propone y deja en blanco lo que no sabe; el encargado confirma la ficha.'),
                ('Señalización', 'Una etiqueta legible con un código QR que se puede retirar. Si se estropea, la máquina se busca por su nombre.'),
                ('Uso', 'La ficha pública explica para qué sirve la máquina y dónde está. Tus ajustes y tu historial solo aparecen cuando te identificas.'),
                ('Mantenimiento', 'Cualquiera puede avisar de una ficha equivocada, una máquina retirada o una avería. El responsable lo revisa antes de cambiar nada.'),
                ('Evaluación', 'Contamos quién vuelve a consultar una máquina y cuánto tiempo le cuesta al gimnasio. Si no compensa, se retira sin perder tu historial.')]
GYM_COM = [('Dos personas', 'Pide a un amigo ser tu gymbro, invítale a una sesión y entrenad a la vez. Cualquiera de los dos puede dejarlo sin dar explicaciones.', 'ya'),
           ('Un grupo privado', 'Amigos que preparan juntos una semana y comparten el logro que eligen, no todo lo que hacen.', 'diseno'),
           ('Tu gimnasio', 'Avisos oficiales, un reto opcional y la bienvenida a quien llega. Con alguien que modera de verdad.', 'diseno'),
           ('Entre gimnasios', 'Retos por equipos en los que cuenta la participación, no los kilos: así un gimnasio pequeño puede ganar a uno grande.', 'diseno')]
h_gym, ld_gym = faq([
    ('¿Tiene que estar mi gimnasio en Nefralis para guardar mis máquinas?', 'No. Mis máquinas es tuyo: le pones un nombre a cada máquina, anotas tus ajustes y Nefralis te los devuelve la próxima vez. Está en la versión de la app que estamos probando.'),
    ('¿Dónde se guardan mis máquinas y mis ajustes?', 'Solo en tu móvil. No se suben a ningún sitio.'),
    ('¿El gimnasio verá mis entrenamientos?', 'No. El plan para gimnasios está en diseño y parte de esa regla: el gimnasio modera sus espacios, no tus mensajes ni tu historial.'),
    ('¿Cuánto cuesta el plan para gimnasios?', 'Aún no tiene precio. Lo publicaremos antes de que salga.'),
    ('Tengo un gimnasio, ¿cómo participo en el piloto?', 'Buscamos un gimnasio independiente, diez máquinas frecuentes y alguien que pueda mantener las fichas. Escríbenos por TikTok (@nefralis).')])
pagina('gimnasios/', 'gimnasios', 'Nefralis para gimnasios: guarda cada máquina y tus ajustes | Nefralis',
       'Ponle nombre a cada máquina, guarda tus ajustes y su propio historial sin que tu gimnasio tenga que estar en Nefralis. Y el piloto de sala para gimnasios.',
       '<section class="s-hero"{FONDO}><div class="s-wrap">{MIGAS}<span class="s-ante">Para gimnasios y su gente</span><h1>La máquina <em>recuerda por ti.</em></h1>'
       '<p class="s-lead">¿En qué agujero ponías el asiento? Estamos probando en la app una forma de guardar cada máquina con tus ajustes y su propio historial. Primero para ti; el gimnasio entero, después.</p>'
       '<p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="s-btn" href="{R}#app">Ver la app</a><a class="s-btn sec" href="{R}#gimnasios">Tengo un gimnasio</a></p></div></section>'
       '<section class="s-sec"><div class="s-wrap"><h2>Para ti, ya en pruebas</h2>' + bloque_funcs(GYM_YA) +
       '<h2 style="margin-top:44px">Para el gimnasio: piloto de sala</h2><p class="s-nota" style="max-width:70ch">En diseño. Empezaremos con un gimnasio independiente y diez máquinas: que un socio identifique una máquina y vuelva a consultar su ajuste. Nada de cuotas, tornos ni reservas.</p>'
       '<ol class="s-pasos">' + ''.join(f'<li><b>{e(a)}</b><p>{e(b)}</p></li>' for a, b in GYM_PILOTO_S) + '</ol>'
       '<h2 style="margin-top:44px">Nadie llega solo</h2><p class="s-nota" style="max-width:70ch">La comunidad crece por etapas: primero dos personas que vuelven a entrenar juntas, después un grupo y después una sala. Antes de abrir Nefralis a gente que no conoces, tienen que funcionar pedir, aceptar, silenciar, bloquear y denunciar.</p>' + bloque_funcs(GYM_COM) +
       '<h2 style="margin-top:44px">Preguntas frecuentes</h2>' + h_gym +
       '<p class="s-nota" style="margin-top:18px">Qué incluye cada plan, el de gimnasios y lo que ya tiene la app: <a href="{R}planes/">Planes y precios</a>.</p></div></section>',
       [('Gimnasios', 'gimnasios/')], ld=[ld_gym])

# ─────────── /planes/ (W25): lo mismo que «Precios y planes» de la web y «Planes» de la app (I222) ───────────
# Solo información: nada está a la venta. Sin schema Product/Offer, que haría creer que se puede comprar.
PLANES_S = [
    ('base', 'Nefralis', 'Para entrenar cada día', '0 €', 'lo que ya tiene la app', 'ya',
     ['Registro de sesiones: series, kilos, descansos y notas', 'Récords, 1RM estimado y gráficas de progreso', 'Rutinas, plantillas y la vista de la semana',
      'Calorías, macros, comidas y peso corporal', 'Calendario, racha y los 12 escalones', 'Amigos, muro y las rutinas que te mande tu entrenador']),
    ('pro', 'Nefralis Pro', 'Para ir más lejos', '4,99 €', 'al mes · precio previsto', 'diseno',
     ['Modo gymbro: entrenad juntos, a la vez', 'Fotos de tus comidas analizadas con IA', 'Sube tus propias rutinas',
      'Planes personalizados ampliados: más objetivos, más ajustes y adaptados a tu material', 'Y más funciones en camino']),
    ('ent', 'Para entrenadores', 'Si llevas a varios alumnos', 'Por anunciar', '', 'diseno',
     ['Tus alumnos en el ordenador, ordenados por quién necesita un vistazo', 'La indicación llega a su siguiente sesión',
      'Editor de bloques que no reescribe lo ya entrenado', 'Revisión de la semana', 'Una IA que resume y tú apruebas']),
    ('gym', 'Para gimnasios', 'Si llevas una sala', 'Por anunciar', '', 'diseno',
     ['Fichas de tus máquinas con su código QR', 'Tus socios recuperan sus ajustes y su historial', 'Modo «Tu primer día» para quien llega',
      'Avisos, un reto opcional y bienvenida', 'Avisos de averías revisados por tu equipo'])]
PRINCIPIOS_S = [('Tu historial es tuyo', 'Si dejas a tu entrenador, cambias de gimnasio o terminas una suscripción, tus registros siguen contigo.'),
                ('Lo básico, siempre rápido', 'Registrar una serie seguirá funcionando sin comunidad, sin conexión y sin IA.'),
                ('Tú decides quién ve qué', 'Tu entrenador ve lo que compartes; un gimnasio no hereda sus permisos, y un amigo no ve tu peso por compartir una sesión.')]
ENLACE_PLAN = {'ent': ('entrenadores/', 'Ver lo que viene para entrenadores'), 'gym': ('gimnasios/', 'Ver lo que viene para gimnasios')}
def tarjeta_plan(pid, n, para, precio, per, est, lista):
    mas = ENLACE_PLAN.get(pid)
    return (f'<article class="s-tarjeta s-plan {pid}"><span class="s-estado {est}">{ESTADO[est]}</span><h3>{e(n)}</h3><p class="s-plan-para">{e(para)}</p>'
            f'<p class="s-plan-precio{"" if any(ch.isdigit() for ch in precio) else " txt"}"><b>{e(precio)}</b>{f"<span>{e(per)}</span>" if per else ""}</p>'
            '<ul>' + ''.join(f'<li>{e(x)}</li>' for x in lista) + '</ul>'
            + (f'<a class="s-plan-mas" href="{{R}}{mas[0]}">{e(mas[1])}</a>' if mas else '') + '</article>')
h_pla, ld_pla = faq([
    ('¿Cuánto cuesta Nefralis?', 'Lo que la app hace hoy no tiene ningún pago: registro de sesiones, récords, rutinas, calorías, peso, calendario, los 12 escalones y la comunidad. Nefralis Pro tendrá un precio previsto de 4,99 € al mes.'),
    ('¿Qué incluirá Nefralis Pro?', 'El modo gymbro para entrenar a la vez con un amigo, el análisis de las fotos de tus comidas con IA, subir tus propias rutinas y planes personalizados ampliados. Está en diseño.'),
    ('¿Ya se puede contratar Nefralis Pro?', 'Todavía no. Ningún plan de pago está a la venta. Lo anunciaremos en esta página antes de que salga.'),
    ('Si termino una suscripción, ¿pierdo mis registros?', 'No. Tu historial es tuyo: si terminas una suscripción, dejas a tu entrenador o cambias de gimnasio, tus registros siguen contigo.'),
    ('¿Cuánto cuesta el plan para entrenadores o para gimnasios?', 'Aún no tienen precio. Los publicaremos antes de que salgan.')])
pagina('planes/', 'planes', 'Planes y precios: Nefralis y Nefralis Pro | Nefralis',
       'Lo que la app de Nefralis hace hoy no tiene ningún pago. Nefralis Pro, en diseño, tendrá un precio previsto de 4,99 € al mes. Y planes para entrenadores y gimnasios.',
       '<section class="s-hero"{FONDO}><div class="s-wrap">{MIGAS}<span class="s-ante">Planes y precios</span><h1>Entrena hoy. <em>Ve más lejos con Pro.</em></h1>'
       '<p class="s-lead">Todo lo que la app hace hoy no tiene ningún pago. Nefralis Pro añadirá lo necesario para ir más allá a un precio pensado para que cualquiera pueda tenerlo. Quien entrena a otros o lleva un gimnasio tendrá su propio plan.</p>'
       '<p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="s-btn" href="{R}#app">Ver la app</a><a class="s-btn sec" href="{R}">Usar la web</a></p></div></section>'
       '<section class="s-sec"><div class="s-wrap"><h2>Los planes</h2><div class="s-tarjetas s-planes">' + ''.join(tarjeta_plan(*x) for x in PLANES_S) + '</div>'
       '<p class="s-nota" style="max-width:70ch;margin-top:16px">Ningún plan de pago está a la venta todavía. 4,99 € al mes es el precio previsto para Nefralis Pro. Los precios para entrenadores y gimnasios se publicarán aquí antes de que salgan.</p>'
       '<h2 style="margin-top:44px">Lo que no cambia con ningún plan</h2><div class="s-tarjetas">' + ''.join(f'<div class="s-tarjeta"><b>{e(a)}</b><p>{e(b)}</p></div>' for a, b in PRINCIPIOS_S) + '</div>'
       '<h2 style="margin-top:44px">Preguntas frecuentes</h2>' + h_pla + '</div></section>',
       [('Planes', 'planes/')], ld=[ld_pla])

# ─────────── v9.3 · Nefralis for Athletes: una página por deporte ───────────
# El mismo cálculo que fuente/js/9zf_atletas.js (planAtleta) con las opciones por defecto: pretemporada, 3 días, intermedio.
ATL = cargar('atletas.json')
EJID = {x['id']: x for x in EJ}
BLQ = {'pot': 'Potencia', 'inf': 'Fuerza', 'sup': 'Tren superior', 'uni': 'Una pierna', 'prev': 'Prevención', 'core': 'Core'}
def plan_atl(dep, temp='pre', dias=3):
    T = ATL['temporadas'][temp]; out = []
    for dd in ATL['dias'][str(dias)]:
        usados, ejs = set(), []
        for slot in dd['s']:
            blq = slot.rstrip('0123456789'); i = int(slot[len(blq):])
            iden = dep[blq][i % len(dep[blq])]
            if iden in usados or iden not in EJID: continue
            usados.add(iden); x = EJID[iden]
            se, r1, r2 = T[blq]
            if x['t0'] == 'ISOMETRICO': r1, r2 = 20, 40
            ejs.append((blq, x, se, r1, r2))
        out.append((dd['n'], ejs))
    return out
for dep in ATL['deportes']:
    plan = plan_atl(dep)
    dias_html = ''
    for n_d, ejs in plan:
        fil = ''.join(f'<tr><td>{BLQ[b]}</td><td><a href="{{R}}ejercicios/{x["s"]}/">{e(x["n"])}</a></td><td>{se} × {r1 if r1 == r2 else f"{r1}–{r2}"}{" s" if x["t0"] == "ISOMETRICO" else ""}</td></tr>' for b, x, se, r1, r2 in ejs)
        dias_html += (f'<div style="margin-top:30px"><h3>{e(n_d)} <span style="color:var(--fg-3);font-weight:600">· {len(ejs)} ejercicios</span></h3>'
                      f'<div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"><thead><tr><th>Bloque</th><th>Ejercicio</th><th>Series × reps</th></tr></thead><tbody>{fil}</tbody></table></div></div>')
    nl = dep['n'].lower()
    fq, fld = faq([
        (f'¿Cuántos días de gimnasio necesito para {nl}?', 'Fuera de temporada y en pretemporada, entre 2 y 4. En temporada basta con 2 sesiones cortas para mantener la fuerza sin llegar cansado a los partidos.'),
        ('¿Qué lesiones previene este plan?', f'Las más típicas de este deporte: {", ".join(l.lower() for l in dep["lesiones"])}. Los ejercicios de prevención las trabajan cada semana.'),
        ('¿Puedo cambiar la temporada, los días o el nivel?', 'Sí. En la web de Nefralis eliges temporada (fuera de temporada, pretemporada o en temporada), de 1 a 4 días y tu nivel, y el plan se ajusta. Lo guardas en tus rutinas o lo pasas a la app.')])
    cuerpo = (f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Nefralis for Athletes</span><h1>Gimnasio para <em>{e(nl)}</em></h1>'
              f'<p class="s-lead">{e(dep["club"])} Este es el plan de pretemporada, 3 días, nivel intermedio.</p>'
              f'<div class="s-chips"><a class="s-btn" href="{{R}}#atletas={dep["id"]}">Ajustar mi plan</a><a class="s-btn sec" href="{{R}}atletas/">Otros deportes</a></div></div></section>'
              f'<section class="s-sec"><div class="s-wrap"><h2>Lo que pide tu deporte</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in dep["pide"])}</ul>'
              f'<h3 style="margin-top:24px">Lesiones que prevenimos</h3><div class="s-chips">{"".join(f"<span class=s-chip>{e(x)}</span>" for x in dep["lesiones"])}</div>'
              f'<h3 style="margin-top:24px">Cómo encaja en tu semana</h3><p>{e(dep["semana"])}</p></div></section>'
              f'<section class="s-sec"><div class="s-wrap"><h2>El plan, día a día</h2><p>{e(ATL["temporadas"]["pre"]["d"])} Termina cada serie con 2 repeticiones en reserva y haz la potencia al principio, fresco.</p>{dias_html}'
              f'<p class="s-nota">Indicaciones generales. Si tienes una lesión o dolor, consulta antes con un profesional.</p></div></section>{ANUNCIO}'
              f'<section class="s-sec"><div class="s-wrap"><h2>Preguntas frecuentes</h2>{fq}</div></section>')
    pagina(f'atletas/{dep["id"]}/', 'atletas', f'Rutina de gimnasio para {nl}: fuerza, potencia y prevención | Nefralis',
           f'Plan de gimnasio para {nl}: lo que pide tu deporte, las lesiones típicas que prevenimos y 3 días de ejercicios con sus series. Ajústalo a tu temporada y nivel.'[:158],
           cuerpo, [('Athletes', 'atletas/'), (dep['n'], f'atletas/{dep["id"]}/')], [fld])
pagina('atletas/', 'atletas', 'Nefralis for Athletes: rutinas de gimnasio para tu deporte | Nefralis',
       f'Planes de gimnasio para {len(ATL["deportes"])} deportes: boxeo, running, fútbol, baloncesto, natación, escalada y más. Fuerza, potencia y prevención de lesiones según tu temporada.',
       f'<section class="s-hero"{{FONDO}}><div class="s-wrap">{{MIGAS}}<span class="s-ante">Nefralis for Athletes</span><h1>Entrena para <em>tu deporte</em></h1>'
       f'<p class="s-lead">Elige tu deporte y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones, ajustadas a tu temporada.</p>'
       f'<div class="s-chips"><a class="s-btn" href="{{R}}#atletas">Crear mi plan</a></div></div></section>'
       f'<section class="s-sec"><div class="s-wrap"><h2>Elige tu deporte</h2><div class="s-tarjetas">'
       + ''.join(f'<a class="s-tarjeta s-atl" href="{{R}}atletas/{d["id"]}/"><img class="s-atl-fig" src="{{R}}assets/atletas/{d["f"]}.webp" alt="" width="64" height="64" loading="lazy"><b>{e(d["n"])}</b><p>{e(" · ".join(d["pide"][:2]))}</p><i>Ver el plan →</i></a>' for d in ATL['deportes'])
       + '</div></div></section>',
       [('Athletes', 'atletas/')])

# ─────────── página no encontrada (GitHub Pages sirve /404.html) ───────────
_n = len(SITEMAP)
pagina('404/', 'calorias', 'Página no encontrada | Nefralis', 'Esta página no existe. Busca un alimento, un ejercicio o una rutina.',
       '<section class="s-hero"{FONDO}><div class="s-wrap">{MIGAS}<span class="s-ante">Error 404</span><h1>Aquí no hay <em>nada</em></h1><p class="s-lead">La dirección no existe o ha cambiado. Prueba por aquí:</p>'
       '<div class="s-chips"><a class="s-btn" href="{R}calorias/">Calorías</a><a class="s-btn sec" href="{R}ejercicios/">Ejercicios</a><a class="s-btn sec" href="{R}rutinas/">Rutinas</a><a class="s-btn sec" href="{R}">Inicio</a></div></div></section>',
       [('No encontrada', '404/')])
del SITEMAP[_n:]
_d = open(os.path.join(web, '404', 'index.html'), encoding='utf8').read().replace('"../', '"' + BASE).replace('data-raiz="' + BASE + '"', 'data-raiz="' + BASE + '"').replace('url(../', 'url(' + BASE)
_d = _d.replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"')
open(os.path.join(web, '404.html'), 'w', encoding='utf8', newline='\n').write(_d)
shutil.rmtree(os.path.join(web, '404'))

# ─────────── sitemap y robots ───────────
urls = [BASE] + SITEMAP
open(os.path.join(web, 'sitemap.xml'), 'w', encoding='utf8', newline='\n').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'<url><loc>{u}</loc><lastmod>{HOY}</lastmod></url>\n' for u in urls) + '</urlset>\n')
open(os.path.join(web, 'robots.txt'), 'w', encoding='utf8', newline='\n').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
print(len(urls), 'direcciones:', len(AL), 'alimentos,', len(RANKINGS), 'clasificaciones,', len(EJ), 'ejercicios,', len(PL), 'rutinas')
