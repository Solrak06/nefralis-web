"""Genera las páginas de consulta (una dirección por alimento, ejercicio y plantilla), pensadas para buscadores.

Uso:  python herramientas/generar_paginas.py
Lee datos/alimentos.json, datos/umbrales.json, datos/catalogo.json y datos/extra.json y escribe:
  calorias/…  ejercicios/…  rutinas/…  sitemap.xml  robots.txt  assets/datos/sitio.json
Si la web cambia de dirección (dominio propio), cambia BASE y vuelve a ejecutar.
Para probar un cambio sin esperar a las 1.138: SOLO="calorias/arroz-blanco/ rutinas/" python herramientas/generar_paginas.py
"""
import os, json, re, html, shutil, unicodedata, datetime, functools
from urllib.parse import quote

BASE = 'https://solrak06.github.io/nefralis-web/'
RAIZ = '/' + BASE.split('/', 3)[3]   # /nefralis-web/: la 404 sale en cualquier dirección y sus enlaces no pueden ser relativos
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import hashlib
def _huella(rel):
    # v9.2: versión en la URL para que nadie se quede con el estilo o el código de antes en caché
    with open(os.path.join(web, rel), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:8]
V_CSS, V_JS = _huella('assets/sitio.css'), _huella('assets/sitio.js')
# v9.3: multilenguaje, el mismo traductor que la portada (assets/i18n.js) y su diccionario con huella
V_I18N = _huella('assets/i18n.js')
import glob as _glob
V_DIC = hashlib.sha1(b''.join(open(f, 'rb').read() for f in sorted(_glob.glob(os.path.join(web, 'assets', 'i18n', '*.json'))))).hexdigest()[:8]
# v12.2: el idioma va en línea (antes, assets/idioma.js: una petición que frenaba la primera pintura); la CSP lo autoriza por su huella
import base64 as _b64
IDIOMA_LINEA = re.sub(r'/\*.*?\*/', '', open(os.path.join(web, 'assets', 'idioma.js'), encoding='utf8').read(), flags=re.S).replace('\n', '').strip()
IDIOMA_LINEA = IDIOMA_LINEA.replace('(document.currentScript&&document.currentScript.dataset.v)||""', f'"?v={V_DIC}"')
assert 'currentScript' not in IDIOMA_LINEA
IDIOMA_SHA = "'sha256-" + _b64.b64encode(hashlib.sha256(IDIOMA_LINEA.encode('utf8')).digest()).decode() + "'"
FUENTES = open(os.path.join(web, 'assets', 'fuentes', 'fuentes.css'), encoding='utf8').read().replace('\n', '')
FUENTES = ''.join(f for f in re.findall(r'@font-face\{.*?\}', FUENTES) if 'Roboto' in f or 'Jost' in f)
cargar = lambda n: json.load(open(os.path.join(web, 'datos', n), encoding='utf8'))
HOY = datetime.date.today().isoformat()
e = html.escape

@functools.lru_cache(maxsize=None)
def slug(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
may = lambda s: s[:1].upper() + s[1:]
@functools.lru_cache(maxsize=None)
def num(x, d=1):
    x = round(float(x), d)
    t = f'{x:.{d}f}'.rstrip('0').rstrip('.') if d else f'{x:.0f}'
    return t.replace('.', ',')
n0 = lambda x: num(x, 0)

# ─────────── datos ───────────
AL = cargar('alimentos.json'); _X = cargar('alimentos_extra.json'); _P = cargar('alimentos_platos.json'); _E = cargar('alimentos_espana.json'); AL += _X['nuevos'] + _P['nuevos'] + _E['nuevos']; MICRO = _X['micro'] | _P['micro'] | _E['micro']; UM = cargar('umbrales.json'); CAT = cargar('catalogo.json'); EXTRA = cargar('extra.json')
REGRUPO = {'Huevos': 'huevo clara huevo_frito huevo_revuelto',
  'Cereales, pan y féculas': 'avena_cocida pan_centeno tortitas gofre granola tortilla_maiz patata_asada',
  'Verduras': 'coliflor zanahoria_cocida esparragos pimiento_verde espinacas_crudas lechuga_iceberg col remolacha',
  'Pescado y marisco': 'trucha tilapia calamares mejillones pulpo', 'Carnes y aves': 'carne_picada_magra pavo_picado pollo_picado',
  'Lácteos': 'yogur_desnatado kefir parmesano feta queso_cabra queso_crema',
  'Frutos secos y grasas': 'anacardos pistachos chia pipas'}
reg = {i: g for g, ids in REGRUPO.items() for i in ids.split()}
ORDEN_G = ['Carnes y aves', 'Pescado y marisco', 'Huevos', 'Lácteos', 'Cereales, pan y féculas', 'Legumbres', 'Verduras', 'Frutas', 'Frutos secos y grasas',
           'Platos caseros', 'Cocina del mundo', 'Comida rápida y preparados', 'Dulces y postres', 'Bebidas', 'Salsas, especias y otros']
if not os.environ.get('SOLO'): import marcas; marcas.escribir()
CAD = json.load(open(os.path.join(web, 'assets', 'datos', 'cadenas.json'), encoding='utf8'))   # lo escribe herramientas/marcas.py
def retoques(i):   # alimentos_ajustes.txt y, encima, lo que se vende aquí (alimentos_espana.txt)
    x, y = _P['cambios'].get(i, {}), _E['cambios'].get(i, {}); c = x | y
    for q in ('al+', 'al-'):
        if q in x or q in y: c[q] = x.get(q, []) + y.get(q, [])
    c['al+'] = [z for z in c.get('al+', []) if z not in y.get('al-', [])]
    return c
usados = set()
for a in AL:
    c = retoques(a['id'])
    a['gr'] = c.get('gr') or reg.get(a['id'], 'Platos caseros' if a['gr'] == 'Platos' else a['gr'])
    for q in ('u', 'ra', 'fdc', 'usda', 'of', 'k', 'p', 'h', 'g'):
        if q in c: a[q] = c[q]
    a.setdefault('ra', 0)
    # sin pieza ni ración propia: lo que suele servirse de ese grupo
    if a['u'] < 20 and not a['ra'] and a['k'] < 450:
        a['ra'] = {'Carnes y aves': 150, 'Pescado y marisco': 150, 'Verduras': 150, 'Frutas': 150, 'Legumbres': 200, 'Platos caseros': 300, 'Cocina del mundo': 300}.get(a['gr'], 0)
    assert a['gr'] in ORDEN_G, a
    s = slug(a['n']); assert s not in usados, s; usados.add(s); a['s'] = s   # la dirección no cambia aunque cambie el nombre
    if 'n' in c: a['al'] = [a['n']] + a['al']; a['n'] = c['n']
    a['mi'] = c.get('mi') or MICRO.get(a['id'], {})
    a['es'] = a['al'] if a['id'][:2] in ('x_', 'y_') else [x for x in a['al'] if not re.fullmatch(r"[a-z' -]+", x) or x in ('pollo','pavo','ternera','cerdo','bistec','solomillo','entrecot','hamburguesa','contramuslo','beicon','panceta','cordero','bacalao','langostinos','camarones','huevo','huevos','claras','leche','yogur','queso','arroz','espaguetis','macarrones','pan','frijoles','potaje','repollo','lombarda','quinua')]
    a['es'] = [x for x in a['es'] if slug(x) != slug(a['n']) and x not in c.get('al-', [])] + [x for x in c.get('al+', []) if x not in a['es']]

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
    if x['id'] in WEB['fi']: return WEB['fi'][x['id']]
    n = slug(x['n']).replace('-', ' ')
    k = next((k for k in CAT['fi'] if k in n), None) or (FAM_FICHA.get(x['f']) if FAM_FICHA.get(x['f']) in CAT['fi'] else None)
    return CAT['fi'][k] if k else None
PL = EXTRA['pl']
for p in PL: p['s'] = slug(p['n'])
# lo que solo tiene la web (herramientas/volcar_web.mjs): ejercicios de gomas, TRX, estiramientos… y sus plantillas ya hechas
WEB = cargar('web.json')
EQ.update({'BANDA': 'Goma elástica', 'SUSPENSION': 'TRX o anillas', 'FITBALL': 'Fitball', 'CARDIO': 'Máquina de cardio', 'DISCO': 'Disco', 'BALON': 'Balón medicinal', 'SACO': 'Saco de arena', 'DESLIZ': 'Deslizadores', 'STEP': 'Step', 'RODILLO': 'Rodillo de espuma'})
_sin = set(WEB['sin'])
def pag_de(x):
    """en qué página de material sale un ejercicio de la web"""
    if x['id'].startswith(('w_pil_', 'w_yoga_')): return 'pilates-y-yoga'
    if x['f'] == 'estiramiento': return 'estiramientos'
    if x['m'] == 'Cardio' or x['eq'] == 'CARDIO': return 'cardio'
    return {'BANDA': 'con-gomas', 'SUSPENSION': 'con-trx', 'KETTLEBELL': 'con-kettlebell', 'FITBALL': 'con-fitball', 'PESO_CORPORAL': 'sin-material', 'MANCUERNAS': 'con-mancuernas', 'BALON': 'con-balon-medicinal', 'SACO': 'con-saco-de-arena'}.get(x['eq'], 'otro-material')
EX = WEB['ej']
for x in EX: x['s'] = slug(x['n']); x['ruta'] = f'ejercicios/{pag_de(x)}/#{x["s"]}'
ruta_ej = {x['id']: f'ejercicios/{x["s"]}/' for x in EJ} | {x['id']: x['ruta'] for x in EX}
_ya = {p['s'] for p in PL}
for p in WEB['pl']:
    p['s'] = slug(p['n']); assert p['s'] not in _ya, p['s']; _ya.add(p['s'])
porNombreEj = {slug(x['n']): x for x in EJ}
# v6.5 · El mismo resolutor que la web (resolverNombre y ALIAS de fuente/js/3b_formatos.js): las plantillas
#   dicen «Press banca» o «Sentadilla» y el catálogo «Press banca con barra». Sin esto, 70 de sus 92 nombres
#   no enlazaban a su ficha, ni la ficha a sus rutinas. Se lee el ALIAS del propio JS para que no se separen.
_js_fmt = open(os.path.join(web, 'fuente', 'js', '3b_formatos.js'), encoding='utf8').read()
ALIAS_WEB = dict(re.findall(r"'([^']+)':'([^']+)'", re.search(r"const ALIAS=\{(.*?)\};", _js_fmt, re.S).group(1)))
@functools.lru_cache(maxsize=None)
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
@functools.lru_cache(maxsize=None)   # se pregunta lo mismo miles de veces: 90 s sin esto
def resolver_ej(nombre):
    k = re.sub(r'\s+', ' ', norm(nombre)).strip()
    if not k: return None
    if k in _porNorm: return _porNorm[k]
    if k in ALIAS_WEB: return _porIdEj.get(ALIAS_WEB[k])
    c = sorted((x for x in EJ if norm(x['n']).startswith(k + ' ') or norm(x['n']) == k), key=lambda x: (bool(x.get('b')), len(x['n'])))
    return c[0] if c else None

os.makedirs(os.path.join(web, 'assets', 'datos'), exist_ok=True)
json.dump({'esc': ESC, 'top': TOP,
           'al': [{k: a[k] for k in ('id', 's', 'n', 'k', 'p', 'h', 'g', 'u', 'gr')} | {'al': a['es']} | ({'ra': a['ra']} if a['ra'] else {}) for a in AL],
           'ej': [{'id': x['id'], 's': x['s'], 'n': x['n'], 'm': x['m'], 't': x['t0'], 'h': x['uh'], 'f': x['um']} for x in EJ]},
          open(os.path.join(web, 'assets', 'datos', 'sitio.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

# ─────────── plantilla común (v10 · «Luz rasante»: la misma cabecera, barra y pie que la web; estilos en fuente/sitio.css) ───────────
_svg = lambda d, w='1.8': f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
NAV = [('calorias', 'Calorías', 'calorias/', '<path d="M12 3c1.5 4.5 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.5 2-5 3-8 .8 2 2 3 3 3-.8-3-.8-4.5.5-6.5Z"/>'),
       ('ejercicios', 'Ejercicios', 'ejercicios/', '<path d="M6 7v10M3.5 9.5v5M18 7v10M20.5 9.5v5M6 12h12"/>'),
       ('rutinas', 'Rutinas', 'rutinas/', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>'),
       ('atletas', 'Deportes', 'atletas/', '<circle cx="12" cy="14" r="5.5"/><path d="M8.5 9.5 6 3h4l2 5 2-5h4l-2.5 6.5"/>'),
       ('app', 'La app', '#app', '<path d="M8 2.5h8A1.500 1.500 0 0 1 17.500 4v16a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 20V4A1.500 1.500 0 0 1 8 2.500ZM10.500 18.500h3"/>')]
LUPA = _svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', '2')
# solo arriba: en la barra del móvil caben cinco
NAV_MAS = [('entrenadores', 'Entrenadores', 'entrenadores/', ''), ('gimnasios', 'Gimnasios', 'gimnasios/', '')]
PIE = [('#app', 'La app'), ('entrenadores/', 'Entrenadores'), ('gimnasios/', 'Gimnasios'), ('planes/', 'Precios'), ('aprende/', 'Aprende'), ('#taller', 'Taller'), ('#marca', 'La marca'), ('#versiones', 'Versiones'), ('#privacidad', 'Privacidad')]
PIE_G = [('Herramientas', [('calorias/', 'Calorías'), ('ejercicios/', 'Ejercicios'), ('rutinas/', 'Rutinas'), ('atletas/', 'Deportes'), ('aprende/', 'Aprende'), ('#taller', 'Taller')]),
  ('Nefralis', [('#app', 'La app'), ('planes/', 'Precios'), ('entrenadores/', 'Entrenadores'), ('gimnasios/', 'Gimnasios'), ('#marca', 'La marca'), ('#versiones', 'Versiones')]), ('Más', [('#buscar', 'Buscar'), ('#privacidad', 'Privacidad')])]
# nombre corto de cada apartado para la barra que sale al bajar (assets/sitio.js, «El índice»)
CORTOS = [('Valor nutricional', 'Valor nutricional'), (r'Calorías de .* según', 'Por cantidad'), ('Fibra, az', 'Fibra y minerales'), ('¿Cuánto ejercicio', 'Para quemarlas'), (r'.*: comparativa$', 'Comparativa'), ('Técnica de', 'Técnica'), (r'¿Cuánto .* es mucho', 'Niveles'), (r'.*kilos por peso', 'Por peso corporal'), ('Alternativas a', 'Alternativas'), ('Rutinas con', 'Rutinas'), ('Tabla de calorías', 'Alimentos')]
def guia(h2):
    t = re.sub('<[^>]+>', '', h2); return e(next((c for r, c in CORTOS if re.match(r, t)), t)).replace('"', '&quot;')
SITEMAP = []
SOLO = os.environ.get('SOLO', '').split()

# Piezas. {R} es la raíz relativa y {MIGAS} el camino: pagina() los pone al final.
def enlaces(pares, actual=''):
    """lista de enlaces en línea: [(dirección, texto)]"""
    return '<ul class="s-enlaces">' + ''.join(f'<li><a href="{h if h.startswith("#") else "{R}" + h}">{e(t)}</a></li>' for h, t in pares if h != actual) + '</ul>'
def pieza(f, w=1248, h=832):
    """la pieza tallada de cada sección (assets/luz), a la derecha de la cabecera"""
    dos = f' srcset="{{R}}assets/luz/{f}-m.webp 800w,{{R}}assets/luz/{f}.webp 1248w" sizes="(max-width:800px) 260px,1248px"' if w == 1248 else ''   # copia de 800 px para el móvil
    if w == 960:   # las figuras: la copia de 560 px la hace construir.py
        dos = f' srcset="{{R}}assets/luz/{f}-m.webp 560w,{{R}}assets/luz/{f}.webp 960w" sizes="(max-width:800px) 280px,560px"'
    return f'<img class="pieza" src="{{R}}assets/luz/{f}.webp"{dos} alt="" width="{w}" height="{h}" fetchpriority="high" decoding="sync">'
# la pieza de cada grupo de alimentos (la misma de las losas de Calorías: EXPL_GRUPOS en 9y_calorias.js)
# platos con figura propia: por cómo empieza el nombre. Los demás, la de su grupo
PIEZA_NOMBRE = [('taza', r'(café|té|capuchino|cortado|infusi|manzanilla|chocolate caliente|leche con cacao|matcha)\b(?!.*(en polvo|instantáneo|soluble))'), ('helado', r'(helado|sorbete|polo de|granizado|cucurucho|bombón helado|yogur helado|sándwich de helado)'),
  ('bocadillo', r'(bocadillo|s[aá]ndwich|panini|montadito|mollete|perrito|pepito|kebab en|d[uü]r[uü]m|shawarma|gyros)'), ('pizza', r'(pizza|calzone)'),
  ('tarta', r'(tarta|bizcocho|cheesecake|brownie|tiramis|pastel de (?!carne|pollo|ternera|pescado|atún|verdura|patata|cangrejo))'),
  ('cuenco', r'(sopa|crema de (?!cacao|cacahuete|almendra|queso|leche|licor|anacardo|avellana|sésamo|coco|orujo|whisky|cheddar)|puré|gazpacho|salmorejo|ajoblanco|vichy|caldo|consomé|arroz con leche(?! de)|natillas|flan|pud[ií]n|yogur|gelatina|mousse|cuajada|porridge|gachas|muesli|compota|crema catalana|chili\b(?! en polvo))')]
pieza_de = lambda a: next((p for p, r in PIEZA_NOMBRE if re.match(r, a['n'].lower())), PIEZA_GR[a['gr']])
_LOSAS_GR = {g: (c, f) for g, c, f in re.findall(r"\['([^']+)','([^']+)','(\w+)'\]", re.search(r'EXPL_GRUPOS=(.*?);\n', open(os.path.join(web, 'fuente', 'js', '9y_calorias.js'), encoding='utf8').read(), re.S)[1])}; PIEZA_GR = {g: f for g, (c, f) in _LOSAS_GR.items()}
CUERPO = json.loads(open(os.path.join(web, 'fuente', 'js', '5c_cuerpo.js'), encoding='utf8').read().split('const CUERPO=', 1)[1].strip().rstrip(';'))
def estatua(m=''):
    """la estatua, encuadrada en el músculo y con la luz sobre él; sin músculo, el torso apagado"""
    cara = 'espalda' if m == 'Trapecio' else next((c for c in ('frente', 'espalda') if m in CUERPO[c]), '' if m else 'frente')
    if not cara: return pieza('g-boxeo', 960, 960) if m == 'Boxeo' else pieza('entrenar')
    luz = CUERPO[cara][m][1] if m else []
    lado, y0 = 860, 40
    if luz:
        arr, aba = min(i[2] for i in luz), max(i[2] + i[4] for i in luz)
        lado = max(820, min(1024, round((aba - arr) * 1.5))); y0 = max(0, min(1536 - lado, round((arr + aba) / 2 - lado * .48)))
        if aba < 830: y0 = 0; lado = max(820, round(aba) + 90)   # de los hombros a la espalda cabe la cabeza entera; más abajo, el cuello se funde (s-corte)
    # Una sola imagen ya montada por músculo (y otra pequeña para el móvil): antes se bajaba el cuerpo entero y cada músculo aparte.
    n = f"{cara}-{unicodedata.normalize('NFKD', m or 'torso').encode('ascii', 'ignore').decode().lower().replace(' ', '-')}"
    ruta = lambda sufijo: os.path.join(web, 'assets', 'cuerpo', 'r', n + sufijo + '.webp')
    if not os.path.exists(ruta('')) or not os.path.getsize(ruta('')):
        from PIL import Image
        g = lambda a: Image.open(os.path.join(web, 'assets', 'cuerpo', 'g', a + '.webp')).convert('RGBA')
        im = g(cara)
        if im.size != (1024, 1536): im = im.resize((1024, 1536), Image.LANCZOS)
        if luz: im.putalpha(im.getchannel('A').point(lambda v: v // 2))
        for a, x, y, w, h in luz:
            enc = g(a)
            im.alpha_composite(enc if enc.size == (round(w), round(h)) else enc.resize((round(w), round(h)), Image.LANCZOS), (round(x), round(y)))
        im = im.crop((512 - lado // 2, y0, 512 - lado // 2 + lado, y0 + lado))
        os.makedirs(os.path.dirname(ruta('')), exist_ok=True)
        for i, s, q in ((im.resize((560, 560), Image.LANCZOS), '-m', 80), (im, '', 82)):   # la grande, la última: si está, están las dos
            i.save(ruta(s) + '.tmp', 'WEBP', quality=q, method=4); os.replace(ruta(s) + '.tmp', ruta(s))
    r = f'{{R}}assets/cuerpo/r/{n}'
    return (f'<img class="pieza s-est{" s-corte" if y0 > 100 else ""}" src="{r}.webp" srcset="{r}-m.webp 560w,{r}.webp {lado}w" sizes="(max-width:800px) 280px,560px"'
            f' alt="" width="{lado}" height="{lado}" fetchpriority="high" decoding="sync">')
FLECHA_I, FLECHA_D = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="%s"/></svg>' % d for d in ('M15 5l-7 7 7 7', 'M9 5l7 7-7 7'))
def cab(h1, lead='', lado='', mas='', cl='', pz='', junto=''):
    """cabecera con su pieza (pz). Si hay herramienta (lado), va en un panel a la derecha y lo primero que se lee (junto), a su izquierda."""
    txt = f'<h1{f" class={cl}" if cl else ""}>{h1}</h1>' + (f'<p class="s-lead">{lead}</p>' if lead else '') + mas
    return (f'<section class="s-cab sala">{pz}<div class="wrap">{{MIGAS}}<div class="s-tit">{txt}</div></div></section>\n'
            + (f'<div class="wrap s-dos"><aside class="lado">{lado}</aside><div class="s-iz">{junto}</div></div>\n' if lado else ''))
IR = '<button type="button" class="pide-ir" hidden aria-label="Ver el resultado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>'
def plato(cid='', ej=None):
    """El campo de «Qué has comido», ya escrito en la página (el mismo que pinta sitio.js en wPlato). data-ej: lo que se escribe solo."""
    l = ej or ['2 huevos', 'Una hamburguesa', 'Aguacate y pan', 'Un plátano']
    pon = ', '.join(l[:2]) + '…' if ej else '200 g de pollo, 2 huevos…'
    atr = f' data-cadena="{cid}" data-ej="{e("|".join(l))}"' if ej else ''
    return (f'<div class="cm" data-w="plato"{atr}><div class="pide"><label class="s-salto" for="wpB">Qué has comido</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="wpB" type="text" autocomplete="off" autocapitalize="none" enterkeyhint="search" placeholder="{e(pon)}" data-ej="{e("|".join(l))}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="wpS">{IR}<button type="button" class="pide-x" hidden aria-label="Borrar">×</button><div class="w-sug" id="wpS" role="listbox" aria-label="Alimentos" hidden></div></div></div>')


def hall(h1, campo, img, baja, cl=''):
    """la primera pantalla de Calorías, Ejercicios y Rutinas, igual que en la web: el relieve entero, título, un campo y el camino hacia abajo.
    img: nombre del relieve (assets/luz) o '' para las dos estatuas. El camino de migas va al final, en el pie de la tabla"""
    im = f'<img src="{{R}}assets/luz/{img}.webp" alt="" width="1248" height="832"'
    mv = f'<picture><source media="(max-width:800px)" srcset="{{R}}assets/luz/{img}-v.webp" width="728" height="832">'
    fondo = (f'<div class="fondo-h" aria-hidden="true"><div class="lienzo">{mv}{im} fetchpriority="high"></picture>{mv}{im} class="viva"></picture></div></div>' if img else
             '<div class="fondo-h ej-est" aria-hidden="true"><img class="estatua ve" data-cara="frente" src="{R}assets/cuerpo/g/frente.webp" alt="" width="1024" height="1536" fetchpriority="high"><img class="estatua" data-cara="espalda" src="{R}assets/cuerpo/g/espalda.webp" alt="" width="1024" height="1536" loading="lazy"></div>')
    return (f'<header class="hall s-hall{cl}">{fondo}<div class="wrap"><h1>{h1}</h1>{campo}</div>'
            f'<a class="mas-abajo" href="#todos">{baja}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a></header>\n')
def sec(h2, cuerpo, intro='', ident=''):
    return (f'<section class="s-sec" data-guia="{guia(h2)}"{f" id={ident}" if ident else ""}><div class="wrap"><div class="s-par"><header><h2>{h2}</h2>{f"<p>{intro}</p>" if intro else ""}</header>'
            f'<div>{cuerpo}</div></div></div></section>\n')
def ancha(h2, cuerpo, intro='', ident=''):
    return f'<section class="s-sec" data-guia="{guia(h2)}"{f" id={ident}" if ident else ""}><div class="wrap s-ancha"><h2>{h2}</h2>{f"<p>{intro}</p>" if intro else ""}{cuerpo}</div></section>\n'
def tabla(cab_, filas, atr=''):
    return f'<div class="s-tabla-caja" tabindex="0" role="region" aria-label="Tabla"><table class="s-tabla"{atr}><thead><tr>{cab_}</tr></thead><tbody>{filas}</tbody></table></div>'
def filas(items):
    """filas que llevan a otra página: [(dirección, título, texto, dato)]"""
    return '<ul class="s-filas">' + ''.join(f'<li><a href="{{R}}{h}"><b>{e(t)}</b><span>{e(d)}</span>{f"<small>{m}</small>" if m else ""}</a></li>' for h, t, d, m in items) + '</ul>'
def directorio(ident, grupos, vacio, buscar, piezas=None):
    """un grupo cada vez (sitio.js); al escribir en el buscador se mira en todos. grupos: [(id, título, cuántos, extra, html)]"""
    return ((f'<label class="al-busca"><span class="s-salto">{buscar[0]}</span>{LUPA}<input type="search" placeholder="{buscar[1]}" autocomplete="off" data-filtra="{ident}"></label>' if buscar else '')
            + f'<div class="con-indice s-dir{" en-losas" if piezas else ""}" id="{ident}"><div class="indice-t{" metopas losas" if piezas else ""}" role="tablist">' + ''.join(f'<button type="button" role="tab" aria-selected="{str(not i).lower()}" data-grupo="{g[0]}">' + (f'<img src="{{R}}assets/luz/f/{piezas[g[1]][1]}.webp" alt="" width="300" height="300" loading="lazy"><b>{e(piezas[g[1]][0])}</b>' if piezas else e(g[1])) + '</button>' for i, g in enumerate(grupos)) + '</div><div>'
            + ''.join(f'<section class="s-grupo" id="{i}"><h3>{e(t)} <span>{n}</span>{x}</h3><div class="s-rejilla">{h}</div></section>' for i, t, n, x, h in grupos) + f'<p class="al-vacio" hidden>{vacio}</p></div></div>')
# ruta completa y no relativa: un url() dentro de una variable se resuelve desde la hoja de estilos (assets/), no desde la página
macros = lambda p, h, g, nombre: (lambda t, v: f'<div class="macros" role="img" aria-label="Reparto de las calorías de {e(nombre)}: {v[0]} % proteína, {v[1]} % hidratos y {v[2]} % grasa">' + ''.join(f'<i class="{c}" style="flex-grow:{x}"></i>' for c, x in zip('phg', v) if x) + '</div>')(0, [round(x / ((p * 4 + h * 4 + g * 9) or 1) * 100) for x in (p * 4, h * 4, g * 9)])
tallado = lambda ruta: f'<span class="tallado" style="--f:url({RAIZ}{ruta})" aria-hidden="true"></span>'

def nombrar_tablas(h):
    """cada tabla se llama como el título que la precede, o como su primera columna si ese nombre ya está usado en la página"""
    limpio = lambda t: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t)).strip()
    usados = set()
    def pon(m):
        tit = re.findall(r'<h[123][^>]*>(.*?)</h[123]>', h[:m.start()], re.S)
        th = re.search(r'<th[^>]*>(.*?)</th>', h[m.start():], re.S)
        for n in [limpio(re.sub(r'<span>.*?</span>', '', tit[-1])) if tit else 'Tabla', limpio(th.group(1)) if th else 'Tabla']:
            if n and n not in usados: break
        usados.add(n)
        return f'aria-label="{n}"'
    return re.sub('aria-label="Tabla"', pon, h)
def pagina(ruta, sec_, titulo, desc, cuerpo, migas, ld=None):
    """ruta: 'calorias/pollo/' (acaba en /). Escribe ruta/index.html."""
    if SOLO and ruta not in SOLO: return
    r = '../' * ruta.count('/')
    cuerpo = nombrar_tablas(cuerpo)
    url = BASE + ruta
    lds = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + u} for i, (n, u) in enumerate([('Nefralis', '')] + migas)]}] + (ld or [])
    migas_html = '<ol class="s-migas"><li><a href="%s">Nefralis</a></li>%s</ol>' % (r, ''.join(
        f'<li><a href="{r}{u}">{e(n)}</a></li>' if i < len(migas) - 1 else f'<li aria-current="page">{e(n)}</li>' for i, (n, u) in enumerate(migas)))
    nav = lambda icono: ''.join(f'<a href="{r}{u}"{" aria-current=page" if k == sec_ else ""}>{_svg(ic) if icono else ""}{n}</a>' for k, n, u, ic in (NAV if icono else [x for x in NAV if x[0] != 'app'] + NAV_MAS))   # arriba, «La app» va con las acciones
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
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="max-image-preview:large">
<link rel="icon" href="{r}assets/logo64.png">
<script>{IDIOMA_LINEA}</script>
<style>html.i18n-espera body{{visibility:hidden}}</style>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' {IDIOMA_SHA} https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; media-src 'self'; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://www.gstatic.com; frame-src https://nefralis-7e999.firebaseapp.com https://accounts.google.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<link rel="preload" as="font" type="font/woff2" href="{r}assets/fuentes/roboto-normal-4.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="{r}assets/fuentes/jost-normal-6.woff2" crossorigin>
<style>{FUENTES.replace('url(assets/', 'url(' + r + 'assets/')}</style>
<link rel="stylesheet" href="{r}assets/sitio.css?v={V_CSS}">
{''.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) + '</script>' for x in lds)}
</head>
<body data-seccion="{sec_}">
<a class="s-salto" href="#contenido">Saltar al contenido</a>
<header class="topbar nave"><div class="nave-barra">
  <a class="marca nave-marca" href="{r}" aria-label="Nefralis, inicio"><img src="{r}assets/luz/logo.webp" alt="" width="36" height="36"><span>NEFRALIS</span></a>
  <nav class="nav-top" aria-label="Secciones">{nav(False)}</nav>
  <div class="acciones">
    <a class="acc-app" href="{r}#app">La app</a>
    <a class="icon-btn" id="btnBuscar" href="{r}#buscar" aria-label="Buscar">{LUPA}</a>
    <a class="nave-cuenta" href="{r}#cuenta"><span class="nc-avatar" aria-hidden="true">{_svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6.500 8-6.500s7.200 2.500 8 6.500"/>', '1.9')}</span><span class="nc-txt">Entrar</span></a>
    <button type="button" class="icon-btn btn-menu" popovertarget="menuMas" aria-label="Menú"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  </div>
</div>
<nav id="menuMas" class="menu-mas" popover aria-label="Más secciones">{''.join(f'<a href="{r}{u}">{n}</a>' for u, n in PIE if n in ('Entrenadores', 'Gimnasios', 'Precios', 'Aprende', 'Taller', 'La marca'))}</nav>
</header>
<main id="contenido">
{re.sub(r'(?<=[0-9]) (?=%|(?:g|kg|kcal|min|mg)' + chr(92) + 'b)', chr(160), cuerpo).replace('{MIGAS}', migas_html).replace('{R}', r)}
</main>
<footer class="pie"><div class="wrap">
  <a class="marca nave-marca" href="{r}" aria-label="Nefralis, inicio"><img src="{r}assets/luz/logo.webp" alt="" width="36" height="36" loading="lazy"><span>NEFRALIS</span></a>
  <nav aria-label="Pie">{''.join(f'<div class="pie-g"><b>{t}</b>' + ''.join(f'<a href="{r}{u}">{n}</a>' for u, n in l) + '</div>' for t, l in PIE_G)}</nav>
  <p>Nefralis no sustituye el consejo de un profesional sanitario o deportivo.</p>
</div></footer>
<nav class="nav-bajo" aria-label="Secciones">{nav(True)}</nav>
<script src="{r}assets/i18n.js?v={V_I18N}" defer fetchpriority="low"></script>
<script src="{r}assets/sitio.js?v={V_JS}" defer fetchpriority="low"></script>
</body>
</html>
'''
    if SOLO and ruta not in SOLO: return
    d = os.path.join(web, ruta)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf8', newline='\n').write(doc)
    SITEMAP.append(url); HUELLAS[url] = hashlib.sha1(doc[doc.index('<main'):doc.index('</main>')].encode('utf8')).hexdigest()[:10]

def faq(pares):
    """todas las respuestas a la vista: nada plegado"""
    h = '<dl class="preguntas">' + ''.join(f'<div><dt>{e(q)}</dt><dd>{e(a)}</dd></div>' for q, a in pares) + '</dl>'
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in pares]}
    return sec('Preguntas frecuentes', h), ld
HUELLAS = {}
ANUNCIO = '<div class="wrap"><div class="anuncio" data-anuncio></div></div>\n'
for c in ('calorias', 'ejercicios', 'rutinas', 'aprende', 'entrenadores', 'gimnasios', 'planes', 'atletas'):
    if not SOLO: shutil.rmtree(os.path.join(web, c), ignore_errors=True)

# ─────────── CALORÍAS ───────────
def fila_al(a, r='{R}'):
    return f'<a class="s-item" href="{r}calorias/{a["s"]}/" data-q="{e(a["n"] + " " + " ".join(a["es"]))}"><b>{e(may(a["n"]))}</b><span><strong>{n0(a["k"])}</strong> kcal</span></a>'
def tabla_al(lista, extra=None, pos=False, yo=None):
    cab_ = ('<th class="pos">#</th>' if pos else '') + '<th>Alimento</th><th>kcal</th><th>Proteína</th><th>Hidratos</th><th>Grasa</th>' + (f'<th>{extra[0]}</th>' if extra else '')
    fs = ''.join(('<tr class="yo">' if a is yo else '<tr>') + (f'<td class="pos">{i + 1}</td>' if pos else '') + f'<td><a href="{{R}}calorias/{a["s"]}/">{e(may(a["n"]))}</a></td><td>{n0(a["k"])}</td><td>{num(a["p"])} g</td><td>{num(a["h"])} g</td><td>{num(a["g"])} g</td>' + (f'<td>{extra[1](a)}</td>' if extra else '') + '</tr>' for i, a in enumerate(lista))
    return tabla(cab_, fs)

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
 ('alimentos-con-menos-azucar', 'Dulces y bebidas: cuánto azúcar tienen', 'Azúcar de dulces, bebidas y salsas por 100 g', lambda a: -a['mi'].get('az', 0), lambda a: a['gr'] in ('Dulces y postres', 'Bebidas', 'Salsas, especias y otros') and 'az' in a['mi'],
  ('Azúcares', lambda a: num(a['mi']['az']) + ' g'), 'Gramos de azúcares en 100 g de dulces, bebidas y salsas, de más a menos.'),
 ('alimentos-ricos-en-hidratos', 'Alimentos ricos en hidratos', 'Alimentos con más hidratos de carbono por cada 100 g', lambda a: -a['h'], lambda a: a['h'] > 0, None,
  'Ordenados por gramos de hidratos de carbono en 100 g.'),
]
FUENTE = 'Valores por 100 g de alimento tal y como se come. Fuente: USDA FoodData Central, conjuntos SR Legacy y FNDDS (dominio público). Los embutidos, yogures, dulces y conservas de aquí son la mediana de lo que se vende en España, según Open Food Facts (licencia ODbL). Su fibra, sus azúcares y su sal, de la tabla CIQUAL de la Anses (CC BY 4.0) o del USDA. Las recetas caseras se calculan con una receta tipo y son orientativas.'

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
CLASIF = [(f'calorias/{x[0]}/', x[1]) for x in RANKINGS]
# el pan va en rebanadas y el queso o el jamón, en lonchas (igual que unidadDe en sitio.js)
def unidad_de(s):
    if re.match(r'pan-(?!de-pita|de-hamburguesa|bao|naan)', s): return 'rebanada', 'rebanadas'
    return ('loncha', 'lonchas') if re.search(r'lonchas|^jamon-cocido', s) else ('unidad', 'unidades')
POR_N = {a['n']: a for a in AL}
def densidad(k): return 'muy bajo en calorías' if k < 60 else 'bajo en calorías' if k < 150 else 'de densidad calórica media' if k < 300 else 'muy denso en calorías'
for a in AL:
    N = may(a['n']); k, p, h, g, u = a['k'], a['p'], a['h'], a['g'], a['u']; U1, U2 = unidad_de(a['s'])
    tot = (p * 4 + h * 4 + g * 9) or 1
    pct = {'proteína': p * 4 / tot * 100, 'hidratos': h * 4 / tot * 100, 'grasa': g * 9 / tot * 100}
    domina = max(pct, key=pct.get)
    pk = p / k * 100 if k else 0
    prot_txt = ('es una fuente de proteína muy densa' if pk >= 10 else 'es una buena fuente de proteína' if pk >= 5 else 'aporta poca proteína para sus calorías')
    cant = [(f'{c} g', c) for c in (50, 100, 150, 200)] + ([(f'1 {U1} <small>({n0(u)} g)</small>', u), (f'2 {U2} <small>({n0(u * 2)} g)</small>', u * 2)] if u else [(f'1 ración <small>({n0(a["ra"])} g)</small>', a['ra'])] if a['ra'] not in (0, 50, 100, 150, 200) else [])
    cant_filas = ''.join(f'<tr><td>{et}</td><td>{n0(k * c / 100)}</td><td>{num(p * c / 100)} g</td><td>{num(h * c / 100)} g</td><td>{num(g * c / 100)} g</td></tr>' for et, c in cant)
    mi = a['mi']
    FM = [('fi', 'Fibra', 'g', 1), ('az', 'Azúcares', 'g', 1), ('sat', 'Grasas saturadas', 'g', 1), ('col', 'Colesterol', 'mg', 0), ('na', 'Sodio', 'mg', 0),
          ('pot', 'Potasio', 'mg', 0), ('ca', 'Calcio', 'mg', 0), ('fe', 'Hierro', 'mg', 2), ('mg', 'Magnesio', 'mg', 0), ('vc', 'Vitamina C', 'mg', 1), ('ag', 'Agua', 'g', 0)]
    racion = u or 100
    mas = ''
    if mi:
        fm = ''.join(f'<tr><td>{t}</td><td>{num(mi[c], d)} {un}</td>{vr(c, mi[c])}' + (f'<td>{num(mi[c] * u / 100, d)} {un}</td>' if u else '') + '</tr>' for c, t, un, d in FM if c in mi)
        if 'na' in mi: fm += f'<tr><td>Sal (equivalente)</td><td>{num(mi["na"] * 2.5 / 1000, 2)} g</td>{vr("sal", mi["na"] * 2.5 / 1000)}' + (f'<td>{num(mi["na"] * 2.5 / 1000 * u / 100, 2)} g</td>' if u else '') + '</tr>'
        if mi.get('alc'): fm += f'<tr><td>Alcohol</td><td>{num(mi["alc"])} g</td><td></td>' + ('<td></td>' if u else '') + '</tr>'
        mas = sec(f'Fibra, azúcares, sal y minerales de {e(a["n"])}', tabla(f'<th>Nutriente</th><th>Por 100 g</th><th><abbr title="Porcentaje de la ingesta de referencia de un adulto">% VR</abbr></th>{"<th>Por " + U1 + "</th>" if u else ""}', fm) +
               '<p class="nota">% VR: parte de la ingesta diaria de referencia de un adulto que cubren 100 g (Reglamento UE 1169/2011; fibra, 25 g al día según la EFSA). En azúcares, grasas saturadas y sal es un máximo orientativo, no un objetivo.</p>')
    receta = ''
    if a.get('usda', '').startswith('receta tipo: '):
        ing = [x.split(' ', 1) for x in a['usda'][13:].split(' + ')]
        tot_r = sum(float(x) for x, _ in ing)
        receta = sec('Con qué receta está calculado', tabla('<th>Ingrediente</th><th>Gramos</th><th>kcal</th>', ''.join(
            f'<tr><td>{f"""<a href="{{R}}calorias/{POR_N[q]["s"]}/">{e(may(q))}</a>""" if q in POR_N else e(may(q))}</td><td>{num(float(gr))} g</td><td>{n0(POR_N[q]["k"] * float(gr) / 100) if q in POR_N else 0}</td></tr>' for gr, q in ing)
            + f'<tr class="tot"><td>Total</td><td>{num(tot_r)} g</td><td>{n0(k * tot_r / 100)}</td></tr>'))
    kr = k * racion / 100
    rtxt = f'1 {U1} de {a["n"]}' if u else f'100 g de {a["n"]}'
    quemar = ''
    if kr >= 5:
        quemar = sec('¿Cuánto ejercicio hace falta para quemarlas?',
                  f'<div class="s-quemar" data-quemar data-k="{k}" data-u="{u}" data-n="{e(a["n"])}"><p class="s-quemar-t"><b data-q-kcal>{n0(kr)} kcal</b> <span data-q-de>tiene {e(rtxt)}{f" ({n0(u)} g)" if u else ""}. Para gastarlas hacen falta, más o menos:</span></p>'
                  '<div class="s-quemar-f">' + ''.join(f'<div class="s-quemar-a">{_svg(ic, "1.7")}<b data-met="{met}">{mins(kr, met)}</b><span>{act}</span><small>{det}</small></div>' for act, det, met, ic in ACT) + '</div></div>'
                  '<p class="nota">Estimación del gasto total para una persona de <span data-q-pc>70</span> kg, con los valores MET del Compendio de Actividades Físicas.</p>')
    grupo = sorted([b for b in AL if b['gr'] == a['gr']], key=lambda b: b['k'])
    pos = grupo.index(a) + 1
    pares = [(f'¿Cuántas calorías tienen 100 g de {a["n"]}?', f'100 g de {a["n"]} tienen {n0(k)} kcal, con {num(p)} g de proteína, {num(h)} g de hidratos de carbono y {num(g)} g de grasa.')]
    if u:
        pares.append((f'¿Cuántas calorías tiene 1 {U1} de {a["n"]}?', f'Una {U1} de {a["n"]} pesa unos {n0(u)} g y aporta {n0(k * u / 100)} kcal y {num(p * u / 100)} g de proteína. Dos {U2}: {n0(k * u / 50)} kcal.'))
    pares.append((f'¿Cuánta proteína tiene {a["n"]}?', f'{N} tiene {num(p)} g de proteína por cada 100 g, es decir, {num(pk)} g de proteína por cada 100 kcal: {prot_txt}.'))
    if 'fi' in mi and 'az' in mi:
        pares.append((f'¿Cuánta fibra y cuánto azúcar tiene {a["n"]}?', f'Por cada 100 g, {a["n"]} tiene {num(mi["fi"])} g de fibra y {num(mi["az"])} g de azúcares' + (f', además de {n0(mi["na"])} mg de sodio ({num(mi["na"] * 2.5 / 1000, 2)} g de sal).' if 'na' in mi else '.')))
    if kr >= 5:
        pares.append((f'¿Cuánto ejercicio hace falta para quemar {rtxt}?', f'{may(rtxt)} aporta {n0(kr)} kcal. Una persona de 70 kg las gasta con unos {mins(kr, 3.5)} andando, {mins(kr, 9.8)} corriendo o {mins(kr, 6.0)} de pesas a ritmo intenso. Es una estimación con valores MET: depende de tu peso y de la intensidad.'))
    pares.append((f'¿{N} engorda?', f'Ningún alimento engorda por sí solo: depende de las calorías totales del día. {N} es {densidad(k)} ({n0(k)} kcal por 100 g) y el {n0(pct[domina])} % de sus calorías viene de {"la" if domina != "hidratos" else "los"} {domina}.'))
    fq, fld = faq(pares)
    # la comparativa enseña los 11 más cercanos en calorías; el grupo entero está en el índice
    ini = max(0, min(pos - 6, len(grupo) - 11)); cerca = grupo[ini:ini + 11]
    # un plato se busca entero: primero la ración y después los 100 g; un alimento suelto, al revés
    gr1 = u if u >= 20 else a['ra']; de1 = f'por {U1 if u >= 20 else "ración"} de {n0(gr1)} g'
    plato_ = a['gr'] in ('Platos caseros', 'Cocina del mundo', 'Comida rápida y preparados') and gr1 not in (0, 100)
    cuerpo = (cab(f'{e(N)}: <em class="s-kcal">{n0(k * gr1 / 100)} kcal <small>{de1}</small></em>' if plato_ else f'{e(N)}: <em class="s-kcal">{n0(k)} kcal <small>por 100 g</small></em>',
                  (f'Son <b>{n0(k)} kcal</b> por cada 100 g, con ' if plato_ else f'{"Una " + U1 if u >= 20 else "Una ración"} de {n0(gr1)} g tiene <b>{n0(k * gr1 / 100)} kcal</b>.</p><p class="s-lead">' if gr1 not in (0, 100) else '') + ('' if plato_ else f'Por 100 g de <b>{e(a["n"])}</b>: ') + f'<b>{num(p)} g</b> de proteína, <b>{num(h)} g</b> de hidratos y <b>{num(g)} g</b> de grasa.',
                  f'<div data-w="gramos" data-id="{a["id"]}" data-s="{a["s"]}" data-n="{e(a["n"])}" data-k="{k}" data-p="{p}" data-h="{h}" data-g="{g}" data-u="{u}" data-ra="{a["ra"]}"></div>', pz=pieza('g-' + pieza_de(a), 960, 960), cl='s-al', mas=
                  ('<p class="s-alias"><span>También:</span> ' + ', '.join(f'<span>{e(x)}</span>' for x in a["es"][:5]) + '</p>') if a["es"] else '', junto=
        sec('Valor nutricional por 100 g',
            f'<div class="s-nutri">{macros(p, h, g, a["n"])}<div class="s-mac">' + ''.join(f'<div class="{c}"><b>{num(v)} g</b><span>{t}</span><small>{n0(pct[q])} % <span>de las calorías</span></small></div>' for c, v, t, q in (('p', p, 'Proteína', 'proteína'), ('h', h, 'Hidratos', 'hidratos'), ('g', g, 'Grasa', 'grasa'))) + '</div>'
            f'<div class="s-prosa"><p><b>{e(N)}</b> es {densidad(k)} y {prot_txt}: <b>{num(pk)} g de proteína por cada 100 kcal</b>. La mayor parte de su energía viene de {"la" if domina != "hidratos" else "los"} {domina} ({n0(pct[domina])} %).</p></div></div>')
      + sec(f'Calorías de {e(a["n"])} según la cantidad', tabla('<th>Cantidad</th><th>kcal</th><th>Proteína</th><th>Hidratos</th><th>Grasa</th>', cant_filas)
            + f'<p class="nota">{"Valores orientativos calculados con una receta tipo a partir de sus ingredientes (datos del USDA): cada casa lo prepara a su manera." if a["r"] else "Calorías y macros: la mediana de lo que se vende en España, según Open Food Facts (licencia ODbL). Fibra, azúcares, grasas saturadas y sal: tablas del USDA y tabla CIQUAL de la Anses (CC BY 4.0)." if a.get("of") else f"""Valores del alimento tal y como se come. Fuente: <a href="https://fdc.nal.usda.gov/food-details/{a["fdc"]}/nutrients" rel="nofollow noopener" target="_blank">USDA FoodData Central, n.º {a["fdc"]}</a> ({"FNDDS" if a["fdc"] > 2000000 else "SR Legacy"}, dominio público)."""}</p>'))
      + receta + mas + quemar + ANUNCIO
      + sec(f'{e(a["gr"])}: comparativa', tabla_al(cerca, yo=a) + enlaces([(f'calorias/#{slug(a["gr"])}', f'{a["gr"]} ({len(grupo)})')]),
            f'Por 100 g, de menos a más calorías. Ocupa el puesto {pos} de {len(grupo)}.')
      + fq
      + sec('Clasificaciones', enlaces(CLASIF)))
    pagina(f'calorias/{a["s"]}/', 'calorias', f'{N}: calorías y macros por 100 g | Nefralis',
           f'{N}: {n0(k)} kcal por 100 g, {num(p)} g de proteína, {num(h)} g de hidratos y {num(g)} g de grasa. Calcula las calorías de tu ración' + (f' o por {U1} ({n0(k * u / 100)} kcal).' if u else '.'),
           cuerpo, [('Calorías', 'calorias/'), (N, f'calorias/{a["s"]}/')], [fld])

for s, corto, titulo, clave, filtro, extra, intro in RANKINGS:
    lista = sorted([a for a in AL if filtro(a)], key=clave)[:50]
    cuerpo = (cab(e(titulo), e(intro), pz=pieza('bodegon')) + f'<section class="s-sec"><div class="wrap">{tabla_al(lista, extra, True)}<p class="nota">{FUENTE}</p></div></section>\n' + ANUNCIO
              + sec('Clasificaciones', enlaces(CLASIF, f'calorias/{s}/')))
    pagina(f'calorias/{s}/', 'calorias', f'{titulo} (tabla) | Nefralis', f'{titulo}: tabla de {len(lista)} alimentos con sus calorías, proteína, hidratos y grasa. {intro}'[:158],
           cuerpo, [('Calorías', 'calorias/'), (corto, f'calorias/{s}/')])

# ─────────── una página por cadena de restaurantes ───────────
CAD_URL = {v['n']: v['url'] for v in cargar('cadenas.json')['cadenas'].values()}
def cad_de(i): return [dict(zip(('c', 'n', 'k', 'p', 'h', 'g', 'ra', 's', 'x'), a)) for a in CAD['al'] if a[0] == i]
def cad_tipicos(i):
    """tres productos que dicen de qué va la cadena: los primeros de su sección más grande"""
    l = cad_de(i); s = max((x['s'] for x in l), key=lambda q: sum(1 for x in l if x['s'] == q) if CAD['sec'][q] not in ('Bebidas', 'Salsas y extras', 'Postres') else 0)
    return [x for x in l if x['s'] == s][:3]
def un(x, q, d=1):
    v = x[q] * x['ra'] / 100
    return n0(v) if q == 'k' else num(v, d)
for i, (cid, cn, cf, us, cs) in enumerate(CAD['cad']):
    l = cad_de(i); assert cs not in usados, cs
    porS = [(s, [x for x in l if x['s'] == j]) for j, s in enumerate(CAD['sec'])]
    fila_c = lambda x: f'<tr><td translate="no">{e(x["n"])}{"" if x.get("x") else f"<small>{num(x['ra'])} g</small>"}</td><td>{un(x, "k")}</td><td>{un(x, "p")} g</td><td>{un(x, "h")} g</td><td>{un(x, "g")} g</td></tr>'
    CAB_C = '<th>Producto</th><th>kcal</th><th>Proteína</th><th>Hidratos</th><th>Grasa</th>'
    tab = ''.join(ancha(e(s), tabla(CAB_C, ''.join(fila_c(x) for x in q))) for s, q in porS if q)
    prot = max((x for x in l if CAD['sec'][x['s']] not in ('Bebidas', 'Salsas y extras')), key=lambda x: x['p'] * x['ra'])
    nota = (f'Valores por unidad. Fuente: USDA FoodData Central, con las recetas de Estados Unidos: en España pueden cambiar.' if us else f'Valores por unidad, publicados por la cadena en España ({cf[5:7]}/{cf[:4]}). Pueden cambiar con la receta.')
    pagina(f'calorias/{cs}/', 'calorias', f'Calorías de {cn}: {len(l)} productos con sus macros | Nefralis',
           f'Calorías, proteína, hidratos y grasa de {len(l)} productos de {cn}, por unidad. Suma tu pedido y mira cuánto llevas.',
           hall(f'Calorías de <span translate="no">{e(cn)}</span>', plato(cid, [x["n"] for x in cad_tipicos(i)]), 'bodegon', f'Los {len(l)} productos' if len(l) > 9 else 'Todos los productos')
           + '<div id="todos"></div>' + tab
           + f'<div class="wrap"><p class="nota">{nota} <a href="{e(CAD_URL[cn])}" rel="nofollow noopener" target="_blank">Ver la fuente</a></p><p class="nota">Nefralis no tiene relación con esta cadena; la marca es de su propietario.</p></div>\n' + ANUNCIO
           + sec('Otras cadenas', enlaces([(f'calorias/{c[4]}/', c[1]) for c in CAD['cad']], f'calorias/{cs}/').replace('<ul ', '<ul translate="no" ')),
           [('Calorías', 'calorias/'), (cn, f'calorias/{cs}/')])

fq, fld = faq([
 ('¿De dónde salen los datos?', 'Los alimentos, de USDA FoodData Central (conjuntos SR Legacy y FNDDS), la base de datos pública del Departamento de Agricultura de Estados Unidos. Los embutidos, yogures, dulces y conservas de aquí son la mediana de lo que se vende en España, según Open Food Facts (licencia ODbL). Su fibra, sus azúcares y su sal, de la tabla CIQUAL de la Anses (CC BY 4.0) o del USDA. Los de restaurantes, de la información nutricional que publica cada cadena. Los de supermercado, de Open Food Facts, una base abierta que rellenan sus usuarios. Las recetas caseras se calculan sumando sus ingredientes y son orientativas.'),
 ('¿Los valores son en crudo o cocinado?', 'Del alimento tal y como se come: el arroz, la pasta, la carne o las legumbres aparecen ya cocinados, porque es lo que pesas en el plato.'),
 ('¿Cómo se calculan mis calorías diarias?', 'Con la fórmula de Mifflin-St Jeor para el metabolismo basal, multiplicada por tu nivel de actividad. Para perder peso se resta un 15 % y para ganar se suma un 10 %. Es una estimación de partida: ajústala según cómo cambie tu peso.'),
 ('¿Necesito cuenta?', 'No. Todo funciona sin registrarte y lo que apuntas se queda en tu navegador. Si quieres llevar tus comidas cada día, con foto y con tu historial, eso lo hace la app.')])
pagina('calorias/', 'calorias', 'Calorías y macros de los alimentos: tabla y calculadora | Nefralis',
       f'Tabla de calorías de {len(AL)} alimentos y platos con proteína, hidratos y grasa. Suma tu comida, calcula tus calorías diarias y tus macros. Sin cuenta.',
       hall('Calorías y macros de lo que comes', plato(), 'bodegon', 'Todos los alimentos')
       + ancha('Tabla de calorías por alimento', '<div style="margin-top:32px">' + directorio('dirAl', [(slug(g), g, sum(1 for a in AL if a['gr'] == g), '', ''.join(fila_al(a) for a in sorted((a for a in AL if a['gr'] == g), key=lambda a: slug(a['n'])))) for g in ORDEN_G],
               'Ningún alimento coincide.', ('Filtrar alimentos', 'Filtrar la tabla: queso, arroz, lentejas…'), _LOSAS_GR) + f'</div><p class="nota">{FUENTE}</p>', f'{len(AL)} alimentos y platos, en kilocalorías por 100 g.', 'todos')
       + ancha('Restaurantes', filas([(f'calorias/{c[4]}/', c[1], ', '.join(x['n'] for x in cad_tipicos(i)), f'{len(cad_de(i))} productos') for i, c in enumerate(CAD['cad'])]).replace('<b>', '<b translate="no">').replace('<span>', '<span translate="no">'), f'Hamburguesas, pizzas, cafés y bocadillos de {len(CAD["cad"])} cadenas, con las cifras que publica cada una.')
       + ANUNCIO
       + sec('Clasificaciones', '<div class="s-rejilla">' + ''.join(f'<a class="s-item" href="{{R}}{h}"><b>{e(t)}</b></a>' for h, t in CLASIF) + '</div>')
       + fq, [('Calorías', 'calorias/')], [fld])

# ─────────── EJERCICIOS ───────────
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
    fs = ''.join(f'<tr><td><span class="s-esc">{tallado(f"assets/escalones/p/{slug(ESC[i])}.webp")}<b>{ESC[i]}</b></span></td><td>{num(TOP[i], 1)} %</td><td>{num(umbral(x, "h", i, 80))}{" kg" if t == 0 else ""}</td><td>{num(umbral(x, "m", i, 65))}{" kg" if t == 0 else ""}</td><td data-um>{num(umbral(x, "h", i, 80))}</td></tr>' for i in range(12))
    porpeso = ''
    if t == 0:
        NIV = [1, 3, 5, 6, 7]
        def tb(sexo, pesos):
            return tabla(f'<th>{"Hombre" if sexo == "h" else "Mujer"} · peso corporal</th>{"".join(f"<th>{ESC[i]}</th>" for i in NIV)}', ''.join(f'<tr><td><b>{pc} kg</b></td>{"".join(f"<td>{num(umbral(x, sexo, i, pc))} kg</td>" for i in NIV)}</tr>' for pc in pesos), ' data-por-peso')
        porpeso = sec(f'{e(N)}: kilos por peso corporal', tb('h', (60, 70, 80, 90, 100, 110)) + '<div style="margin-top:40px">' + tb('m', (50, 60, 70, 80, 90)) + '</div>',
                      '1RM con el que se entra en cada escalón según lo que pesas. Hoplita es el nivel medio (top 50 %); Gladiador, el 10 % mejor.')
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
    tecnica = ''
    if f:
        col = lambda h, l: f'<div><h3>{h}</h3><ul class="s-lista">{"".join(f"<li>{e(s)}</li>" for s in l)}</ul></div>'
        tecnica = ancha(f'Técnica de {e(n)}', '<div class="s-tres">' + col('Preparación', f[0]) + col('Ejecución', f[1]) + col('Errores frecuentes', f[2]) + '</div>')
    variantes = ''
    rej = lambda l: '<div class="s-rejilla">' + ''.join(f'<a class="s-item" href="{{R}}ejercicios/{y["s"]}/"><b>{e(y["n"])}</b><span>{EQ[y["eq"]]}</span></a>' for y in l) + '</div>'
    if otro_mat or mismo_mat or otro_mov:
        bloques = ''
        if otro_mat:
            bloques += f'<h3>{"El mismo movimiento con material" if x["eq"] in ("PESO_CORPORAL", "OTRO") else "El mismo movimiento con otro material"}</h3>{rej(otro_mat[:12])}'
        if mismo_mat:
            bloques += f'<h3>{"Variantes" if x["eq"] == "OTRO" else "Variantes con " + EQ[x["eq"]].lower()}</h3>{rej(mismo_mat[:12])}'
        if otro_mov:
            bloques += f'<h3>Para {e(x["m"].lower())}, con otro movimiento</h3><p>Cambian el patrón: trabajan el mismo músculo con otro gesto. Su peso no se compara con el de {e(n)}.</p>{rej(otro_mov)}'
        variantes = sec(f'Alternativas a {e(n)}', bloques)
    rutinas_con = sec(f'Rutinas con {e(n)}', filas([(f'rutinas/{q["s"]}/', q['n'], q['d'], f'{len(q["r"])} {"sesión" if len(q["r"]) == 1 else "sesiones"}') for q in en_pl[:6]])) if en_pl else ''
    con_musc = sum(1 for y in EJ if y['m'] == x['m']) >= 3
    datos_ = (f'<ul class="s-datos"><li><a href="{{R}}ejercicios/{"ejercicios-de-" + slug(x["m"]) + "/" if con_musc else "#" + slug(x["m"])}">{e(x["m"])}</a></li><li>{EQ[x["eq"]]}</li><li>{"Peso y repeticiones" if t == 0 else "Repeticiones" if t == 1 else "Tiempo"}</li>'
              + (f'<li><a href="{{R}}ejercicios/{base["s"]}/">Variante de {e(base["n"].lower())}</a></li>' if base else '') + '</ul>')
    cuerpo = (cab(e(N), e(x['d']), f'<div data-w="fuerza" data-id="{x["id"]}"></div>', datos_, pz=estatua(x['m']), junto=
        tecnica
      + sec(f'¿Cuánto {e(n)} es mucho? Niveles por {que}',
            tabla(f'<th>Escalón</th><th>Top</th><th>Hombre{" · 80 kg" if t == 0 else ""}</th><th>Mujer{" · 65 kg" if t == 0 else ""}</th><th>Tú</th>', fs, ' data-tabla-escalones' + (' data-ratio=1' if t == 0 else ''))
            + f'<p class="nota"><span data-tabla-pie>{"La columna «Tú» usa los datos de la calculadora." if t == 0 else ""}</span> <span>Baremo propio de la app Nefralis, pensado para gente que entrena con regularidad: es una referencia orientativa, no un estudio de población. Cada cuerpo progresa a su ritmo.</span></p>',
            f'Los 12 escalones de Nefralis, de Iniciado a Titán. «Top» es el porcentaje de quienes entrenan que alcanza ese escalón.{" Los kilos son de 1RM y cambian con tu peso corporal." if t == 0 else ""}'))
      + porpeso + ANUNCIO + variantes + rutinas_con + fq)
    pagina(f'ejercicios/{x["s"]}/', 'ejercicios', f'{N}: técnica y niveles de fuerza | Nefralis',
           (f'{N}: cuánto deberías levantar según tu peso (nivel medio: {medio} con 80 kg), ' if t == 0 else f'{N}: cuántas {"repeticiones" if t == 1 else "segundos"} son un buen nivel (medio: {medio}), ') + f'{"técnica paso a paso, " if f else ""}músculo trabajado ({x["m"].lower()}) y variantes.',
           cuerpo, [('Ejercicios', 'ejercicios/'), (N, f'ejercicios/{x["s"]}/')], [fld])

MUSCULOS = sorted({x['m'] for x in EJ}, key=lambda m: (-sum(1 for x in EJ if x['m'] == m), m))
fq, fld = faq([
 ('¿Cómo sé si levanto mucho o poco?', 'Compara tu 1RM con tu peso corporal. La calculadora estima tu 1RM a partir del peso y las repeticiones, lo divide entre tu peso y lo sitúa en uno de los 12 escalones de Nefralis, con el porcentaje aproximado de gente que entrena a la que superas.'),
 ('¿Qué son los escalones?', 'El baremo de la app Nefralis: Iniciado, Aprendiz, Discípulo, Hoplita, Legionario, Centurión, Gladiador, Espartano, Pretoriano, Héroe, Semidiós y Titán. Cada uno empieza en un top % de quienes entrenan: Hoplita es la mitad; Gladiador, el 10 %; Titán, el 0,1 %.'),
 ('¿Los niveles valen para cualquier persona?', 'Son una referencia orientativa entre gente que entrena con regularidad, separada por sexo y ajustada a tu peso corporal. No tienen en cuenta edad, altura ni años de entrenamiento.'),
 ('¿Cómo se estima el 1RM?', 'Con la fórmula de Epley: peso × (1 + repeticiones / 30). Es más fiable con series de 1 a 10 repeticiones.')])
# cómo llama la gente a cada zona: «espalda» también son los dorsales
ZONA_DE = {'Dorsales': 'espalda', 'Trapecio': 'espalda', 'Lumbar': 'espalda', 'Cuádriceps': 'pierna piernas', 'Femoral': 'pierna piernas isquios', 'Glúteos': 'pierna culo', 'Gemelos': 'pierna piernas gemelo', 'Aductores': 'pierna piernas',
           'Bíceps': 'brazo brazos', 'Tríceps': 'brazo brazos', 'Antebrazos': 'brazo brazos', 'Abductores': 'pierna gluteo', 'Hombros': 'hombro deltoides', 'Pecho': 'pectoral', 'Abdominales': 'abdomen core abs'}
EXTRA_Q = {'BANDA': ' gomas banda elastica elastico', 'SUSPENSION': ' anillas correas', 'FITBALL': ' pelota', 'PESO_CORPORAL': ' sin material casa'}
def _grupo_m(m):
    l = [x for x in EJ + EX if x['m'] == m]
    return (slug(m), m, len(l), f'<a href="{{R}}ejercicios/ejercicios-de-{slug(m)}/">Ejercicios de {e(m.lower())}</a>' if sum(x['m'] == m for x in EJ) >= 3 else '',
            ''.join(f'<a class="s-item" href="{{R}}{ruta_ej[x["id"]]}" data-q="{e(x["n"] + " " + EQ[x["eq"]] + " " + m + " " + ZONA_DE.get(m, "") + EXTRA_Q.get(x["eq"], "") + (" estirar estiramiento movilidad" if x["f"] == "estiramiento" else ""))}"><b>{e(x["n"])}</b><span>{EQ[x["eq"]]}</span></a>' for x in l))
# ─────────── páginas por material (los de la app enlazan a su ficha; los de la web se explican aquí) ───────────
_mat = lambda eq: (lambda x: x['eq'] == eq and x['f'] != 'estiramiento' and x['m'] != 'Cardio')
ORDEN_M = ['Pecho', 'Dorsales', 'Espalda', 'Hombros', 'Trapecio', 'Bíceps', 'Tríceps', 'Antebrazos', 'Abdominales', 'Lumbar', 'Glúteos', 'Cuádriceps', 'Femoral', 'Gemelos', 'Abductores', 'Aductores', 'Cuello', 'Cardio']
MATS = [
 ('sin-material', 'Sin material', 'Ejercicios en casa <em>sin material</em>', 'Solo tu cuerpo, el suelo y, a ratos, una silla o una pared.', lambda x: x['id'] in _sin, 'sin material'),
 ('con-mancuernas', 'Con mancuernas', 'Ejercicios con <em>mancuernas</em>', 'Un par de mancuernas y, para algunos, un banco.', _mat('MANCUERNAS'), 'en casa con mancuernas'),
 ('con-gomas', 'Con gomas', 'Ejercicios con <em>gomas elásticas</em>', 'Una goma larga, una minibanda y un sitio firme donde engancharla.', _mat('BANDA'), 'en casa con gomas'),
 ('con-trx', 'Con TRX o anillas', 'Ejercicios con <em>TRX y anillas</em>', 'Cuanto más inclinado está el cuerpo, más cuesta. Tú pones la dificultad.', _mat('SUSPENSION'), 'con TRX'),
 ('con-kettlebell', 'Con kettlebell', 'Ejercicios con <em>kettlebell</em>', 'Una sola pesa rusa da para trabajar el cuerpo entero.', _mat('KETTLEBELL'), 'con una kettlebell'),
 ('con-fitball', 'Con fitball', 'Ejercicios con <em>fitball</em>', 'La pelota grande obliga al tronco a trabajar todo el rato.', _mat('FITBALL'), 'con fitball'),
 ('cardio', 'Cardio', 'Ejercicios de <em>cardio</em>', 'En el gimnasio, en la calle o en el salón, con y sin saltos.', lambda x: x['m'] == 'Cardio' or x['eq'] == 'CARDIO', 'cardio'),
 ('estiramientos', 'Estiramientos', 'Estiramientos y <em>movilidad</em>', 'Entre 30 y 60 segundos por lado, sin rebotes y sin llegar al dolor.', lambda x: x['f'] == 'estiramiento' and not x['id'].startswith(('w_pil_', 'w_yoga_')), 'estirar'),
 ('con-balon-medicinal', 'Con balón medicinal', 'Ejercicios con <em>balón medicinal</em>', 'Lanzar, golpear y girar: fuerza rápida con poco peso.', _mat('BALON'), ''),
 ('con-saco-de-arena', 'Con saco de arena', 'Ejercicios con <em>saco de arena</em>', 'Se mueve por dentro y te obliga a sujetarlo con todo el cuerpo.', _mat('SACO'), ''),
 ('pilates-y-yoga', 'Pilates y yoga', 'Ejercicios de <em>pilates y yoga</em>', 'Abdomen, equilibrio y movilidad con una esterilla y sin prisa.', lambda x: x['id'].startswith(('w_pil_', 'w_yoga_')), ''),
 ('otro-material', 'Disco, step y trineo', 'Ejercicios con <em>disco, step y trineo</em>', 'Lo que hay por las esquinas del gimnasio y casi nadie usa.', lambda x: x['eq'] in ('DISCO', 'OTRO', 'DESLIZ', 'STEP') and x['m'] != 'Cardio', '')]
for r, corto, tit, intro, filtro, pide in MATS:
    lista = [x for x in EJ + EX if filtro(x)]
    porM = [(m, [x for x in lista if x['m'] == m]) for m in ORDEN_M]
    li = lambda x: (f'<li id="{x["s"]}"><b>' + (f'<a href="{{R}}ejercicios/{x["s"]}/">{e(x["n"])}</a>' if x['id'] in porId else e(x['n'])) + f'</b><p>{e(x["d"])}</p></li>')
    tl = re.sub(r'</?em>', '', tit)
    pagina(f'ejercicios/{r}/', 'ejercicios', f'{tl}: {len(lista)} ejercicios y cómo se hacen | Nefralis',
           f'{len(lista)} ejercicios, ordenados por músculo, con una explicación corta de cómo se hace cada uno. {intro}'[:158],
           cab(tit, intro, mas=(f'<div class="fila-btns"><a class="btn btn-pri" href="{{R}}#rutinas={quote(pide)}">Hacer una rutina así</a></div>' if pide else ''), pz=pieza('g-running', 960, 960) if r == 'cardio' else estatua() if r in ('sin-material', 'estiramientos') else pieza('entrenar'))
           + ''.join(sec(e(m), f'<ul class="s-ejs">{"".join(li(x) for x in l)}</ul>', ident='m-' + slug(m)) for m, l in porM if l)
           + ANUNCIO + sec('Con otro material', enlaces([(f'ejercicios/{q}/', c) for q, c, *_ in MATS], f'ejercicios/{r}/')),
           [('Ejercicios', 'ejercicios/'), (corto, f'ejercicios/{r}/')])
pagina('ejercicios/', 'ejercicios', 'Ejercicios de gimnasio: técnica y niveles de fuerza por peso | Nefralis',
       f'{len(EJ) + len(EX)} ejercicios de gimnasio y de casa, con cómo se hacen y sus niveles de fuerza. Calcula tu 1RM, descubre en qué escalón estás y a qué porcentaje de quienes entrenan superas.',
       hall('Ejercicios de gimnasio, uno a uno', f'<div class="pide"><label class="s-salto" for="ejQ">Busca un ejercicio, un músculo o un material</label>{LUPA}<input id="ejQ" type="text" placeholder="Press, espalda, mancuernas…" data-ej="Press banca|Dominadas|Espalda|Kettlebell" autocomplete="off" autocapitalize="none" enterkeyhint="search" data-filtra="dirEj">{IR}</div><p class="pide-no" role="status"></p>', '', 'Todos los ejercicios', ' sala-ej')
       + ancha('Por músculo', '<div style="margin-top:32px">' + directorio('dirEj', [_grupo_m(m) for m in MUSCULOS], 'Ningún ejercicio coincide.', None) + '</div>', f'{len(EJ) + len(EX)} ejercicios. Entra en uno para ver cómo se hace.', 'todos')
       + sec('Por material', enlaces([(f'ejercicios/{r}/', c) for r, c, *_ in MATS]))
       + sec('¿Cuánto deberías levantar?', '<div data-w="fuerza"></div>' + enlaces([('ejercicios/calculadora-1rm/', 'Calculadora de 1RM')]), 'Escribe tu marca y mira en qué escalón estás y a cuánta gente superas.')
       + sec('Tus marcas, escalón a escalón', '<div data-w="perfil"></div>', 'Guarda tu marca en varios ejercicios y verás tu escalón en cada uno y tu punto fuerte. Se queda en este navegador: no hace falta cuenta.')
       + ANUNCIO + fq, [('Ejercicios', 'ejercicios/')], [fld])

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
            cab_ = '<th>Ejercicio</th><th>Asaltos</th><th>Trabajo</th><th>Descanso</th>'
            fil = ''.join(f'<tr><td>{e(x["n"])}</td><td>{x.get("s", "")}</td><td>{mmss(x["tr"]) if x.get("tr") else "—"}</td><td>{mmss(x["de"]) if x.get("de") else "—"}</td></tr>' for x in d['ejs'])
        else:
            cab_ = '<th>Ejercicio</th><th>Grupo</th><th>Series</th>'
            fil = ''.join(f'<tr><td>{enlace_ej(x["n"])}</td><td>{e(x.get("cat", ""))}</td><td>{x.get("s", "")}</td></tr>' for x in d['ejs'])
        dias += f'<h3>{e(d["n"])} <span>{len(d["ejs"])} ejercicios</span></h3>' + tabla(cab_, fil)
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
    ficha_pl = f'<dl class="s-ficha"><div><dt>Autor</dt><dd>Nefralis · plantilla de la app</dd></div>{f"<div><dt>Material</dt><dd>{e(_mtxt)}</dd></div>" if _mtxt else ""}<div><dt>Revisión</dt><dd>Indicaciones generales, pendientes de revisión por un profesional cualificado.</dd></div></dl>'
    fq, fld = faq([
        (f'¿Cuántos días tiene la rutina {p["n"]}?', f'{len(p["r"])} {"sesión distinta" if len(p["r"]) == 1 else "sesiones distintas"}, con {total_ej} ejercicios en total. {p["d"]}'),
        ('¿Cuántas repeticiones hago?', 'La plantilla fija los ejercicios y las series. Como referencia general: 5-8 repeticiones para fuerza, 8-12 para ganar músculo y 12-20 en ejercicios de aislamiento, dejando 1-3 repeticiones en reserva.' if not boxeo else 'En las sesiones por tiempos no se cuentan repeticiones: se trabaja durante el asalto y se descansa el tiempo indicado.'),
        ('¿Puedo cambiar ejercicios?', 'Sí. Ábrela en el generador de rutinas de la web para cambiar ejercicios, días y series, y pásala a la app para entrenar con ella.')])
    cuerpo = (cab(e(p['n']), e(p['d']), mas=f'<div class="fila-btns"><a class="btn btn-pri" href="{{R}}#plan=a_{p["id"]}">Abrir en el generador</a><a class="btn btn-sec" href="{{R}}rutinas/">Más rutinas</a></div>', pz=pieza('g-boxeo', 960, 960) if boxeo else pieza('rutinas'))
              + f'<div class="wrap">{ficha_pl}</div>'
              + sec('La rutina, día a día', dias, 'Entra en cada ejercicio para ver qué peso corresponde a tu nivel.' if not boxeo else 'Sesiones por asaltos: trabajo y descanso en minutos.')
              + ANUNCIO + fq)
    pagina(f'rutinas/{p["s"]}/', 'rutinas', f'Rutina {p["n"]}: ejercicios y series día a día | Nefralis',
           f'Rutina {p["n"]}: {len(p["r"])} sesiones y {total_ej} ejercicios con sus series. {p["d"]}'[:158],
           cuerpo, [('Rutinas', 'rutinas/'), (p['n'], f'rutinas/{p["s"]}/')], [fld])

# ─────────── las plantillas de la web, día a día (datos/web.json) ───────────
NIVEL = {'princ': 'Para empezar', 'inter': 'Intermedio', 'avanz': 'Avanzado'}
PIEZA_CAT = {'Cardio': 'running', 'Boxeo': 'boxeo', 'Fuerza': 'fuerza', 'Glúteo y pierna': 'gluteo', 'Perder grasa': 'grasa', 'Casa': 'casa', 'Gomas y TRX': 'goma', 'Kettlebell': 'kettlebell', 'Calistenia': 'anillas', 'Deporte': 'futbol', 'Pilates y yoga': 'fitball', 'Estirar': 'esterilla', 'Salud': 'salud'}
seg_ = lambda s: f'{s} s' if s < 60 or s % 60 and s < 120 else f'{s // 60} min' + (f' {s % 60} s' if s % 60 else '')
def dato_plan(p): return f'{len(p["r"])} {"día" if len(p["r"]) == 1 else "días"} · {p["min"]} min'
for p in WEB['pl']:
    dias = ''
    for d in p['r']:
        ej_ = lambda x: f'<td><a href="{{R}}{ruta_ej[x["id"]]}">{e(x["n"])}</a></td>' if x['id'] in ruta_ej else f'<td>{e(x["n"])}</td>'
        if d['t']:
            t_ = tabla('<th>Ejercicio</th><th>Rondas</th><th>Trabajo</th><th>Descanso</th>', ''.join(f'<tr>{ej_(x)}<td>{x["s"]}</td><td>{seg_(x["tr"])}</td><td>{seg_(x["de"]) if x["s"] > 1 else "—"}</td></tr>' for x in d['ejs']), ' data-dias')
        else:
            t_ = tabla('<th>Ejercicio</th><th>Series</th><th>Repeticiones</th><th>Descanso</th>', ''.join(f'<tr>{ej_(x)}<td>{x["s"]}</td><td>{x["r"][0] if x["r"][0] == x["r"][1] else f"{x["r"][0]}–{x["r"][1]}"}{" s" if x["seg"] else ""}</td><td>{seg_(x["de"])}</td></tr>' for x in d['ejs']), ' data-dias')
        dias += f'<h3>{e(d["n"])} <span>{d["min"]} min</span></h3>{t_}'
    otros = [q for q in WEB['pl'] if q['cat'] == p['cat'] and q is not p]
    i_ = WEB['pl'].index(p); otros = sorted(otros, key=lambda q: abs(WEB['pl'].index(q) - i_))[:6]
    cuerpo = (cab(e(p['n']), e(p['d']), mas=f'<div class="fila-btns"><a class="btn btn-pri" href="{{R}}#plan={p["id"]}">Usar esta rutina</a></div><ul class="s-datos"><li>{dato_plan(p)}</li><li>{NIVEL[p["niv"]]}</li><li>{e("Sin material" if p["mat"] in ([], ["Peso corporal"]) else ", ".join(m for m in p["mat"] if m != "Peso corporal"))}</li></ul>',
                  pz=pieza('g-' + PIEZA_CAT[p['cat']], 960, 960) if p['cat'] in PIEZA_CAT else pieza('rutinas'))
              + sec('Día a día', dias, 'Entra en cada ejercicio para ver cómo se hace. Al usarla puedes cambiar ejercicios, días y series.')
              + ANUNCIO + sec('Parecidas', filas([(f'rutinas/{q["s"]}/', q['n'], q['d'], dato_plan(q)) for q in otros]), f'Más rutinas de {p["cat"].lower()}.' if p['cat'] != 'Gomas y TRX' else 'Más rutinas con gomas y TRX.'))
    pagina(f'rutinas/{p["s"]}/', 'rutinas', f'{p["n"]}: rutina día a día | Nefralis',
           f'{p["d"]} {len(p["r"])} {"sesión" if len(p["r"]) == 1 else "sesiones"} de unos {p["min"]} minutos, con ejercicios, series y descansos.'[:158],
           cuerpo, [('Rutinas', 'rutinas/'), (p['n'], f'rutinas/{p["s"]}/')])

fq, fld = faq([
 ('¿Qué rutina elijo si empiezo?', 'Una de cuerpo completo (full body) tres días por semana: pocos ejercicios, grandes movimientos y tiempo para recuperar. Cuando lleves unos meses, torso-pierna o push/pull/legs.'),
 ('¿Cuántos días hay que entrenar?', 'Con 3 días bien hechos se progresa. Con 4-6 puedes repartir más el volumen. Lo que cuenta es poder mantenerlo semanas seguidas.'),
 ('¿Puedo hacer mi propia rutina?', 'Sí: el generador de la web monta una rutina según tus días, tu objetivo y tu material, y la puedes editar ejercicio a ejercicio. Funciona sin cuenta.')])
_fila_ru = lambda s, n, d, c, dato: f'<a class="s-item s-ru" href="{{R}}rutinas/{s}/" data-q="{e(n + " " + d + " " + c)}"><b>{e(n)}</b><span>{dato}</span></a>'
_por_cat = [(c, [_fila_ru(p['s'], p['n'], p['d'], c, dato_plan(p)) for p in WEB['pl'] if p['cat'] == c]
             + [_fila_ru(p['s'], p['n'], p['d'], c, f'{len(p["r"])} {"día" if len(p["r"]) == 1 else "días"} · {WEB["app"][p["id"]][1]} min') for p in PL if WEB['app'][p['id']][0] == c]) for c in WEB['cats']]
pagina('rutinas/', 'rutinas', 'Rutinas de gimnasio: plantillas y generador | Nefralis',
       f'{len(PL) + len(WEB["pl"])} rutinas listas (gimnasio, en casa, gomas, calistenia, fuerza, correr, estirar, boxeo) con ejercicios y series, y un generador según tus días y tu objetivo.',
       hall('Rutinas de gimnasio y en casa', '<div data-w="rutina"></div>', 'rutinas', 'Plantillas')
       + ancha('Listas para entrenar', '<div style="margin-top:32px">' + directorio('dirRu', [(slug(c), c, len(l), '', ''.join(l)) for c, l in _por_cat], 'Ninguna rutina coincide.', ('Filtrar rutinas', 'Filtrar: glúteo, gomas, correr, 30 minutos…'), {c: ({'Casa': 'En casa'}.get(c, c), PIEZA_CAT.get(c, 'musculo')) for c, _ in _por_cat}) + '</div>', f'{len(PL) + len(WEB["pl"])} rutinas hechas, día a día.', 'todos')
       + ANUNCIO + fq, [('Rutinas', 'rutinas/')], [fld])

# ─────────── páginas por músculo ───────────
CON_PAGINA = {m for m in {x['m'] for x in EJ} if sum(1 for x in EJ if x['m'] == m) >= 3}
for m in sorted(CON_PAGINA):
    lista = [x for x in EJ if x['m'] == m]
    porEq = {}
    for x in lista: porEq.setdefault(EQ[x['eq']], []).append(x)
    def fila(x):
        un = uni(x)
        return f'<tr><td><a href="{{R}}ejercicios/{x["s"]}/">{e(x["n"])}</a></td><td>{num(umbral(x, "h", 3, 80))} {un}</td><td>{num(umbral(x, "m", 3, 65))} {un}</td><td>{num(umbral(x, "h", 6, 80))} {un}</td></tr>'
    tablas = ''.join(f'<h3>Con {eq.lower()} <span>{len(xs)}</span></h3>' + tabla('<th>Ejercicio</th><th>Nivel medio · hombre 80 kg</th><th>Nivel medio · mujer 65 kg</th><th>Nivel alto · hombre 80 kg</th>', ''.join(fila(x) for x in xs)) for eq, xs in sorted(porEq.items(), key=lambda kv: -len(kv[1])))
    ml = m.lower()
    fq, fld = faq([
        (f'¿Cuántos ejercicios de {ml} hay que hacer?', f'Para la mayoría basta con 2 o 3 ejercicios de {ml} por sesión y entre 10 y 20 series a la semana, repartidas en dos días. Aquí tienes {len(lista)} para elegir según tu material.'),
        (f'¿Cuál es el mejor ejercicio de {ml}?', f'El que puedes hacer con buena técnica, cargar cada vez más y repetir semana tras semana. Empieza por un básico pesado y añade uno o dos de aislamiento.'),
        ('¿Qué significa «nivel medio»?', 'Es el escalón Hoplita de Nefralis: la marca que alcanza la mitad de quienes entrenan. En ejercicios con peso es el 1RM; en los de peso corporal, repeticiones seguidas. «Nivel alto» es Gladiador, el 10 % mejor.')])
    pagina(f'ejercicios/ejercicios-de-{slug(m)}/', 'ejercicios', f'Ejercicios de {ml}: {len(lista)} ejercicios con sus niveles de fuerza | Nefralis',
           f'{len(lista)} ejercicios de {ml} con barra, mancuernas, máquina, polea y peso corporal. Cada uno con el peso que marca un nivel medio y un nivel alto.',
           cab(f'Ejercicios de <em>{e(ml)}</em>', f'Todos los ejercicios de {e(ml)} del catálogo de Nefralis, ordenados por material, con la marca que separa un nivel medio de uno alto.', pz=estatua(m))
           + sec(f'Los {len(lista)} ejercicios de {e(ml)}', tablas, 'Nivel medio = escalón Hoplita (top 50 %); nivel alto = Gladiador (top 10 %). Baremo propio de la app Nefralis, orientativo.') + ANUNCIO + fq
           + sec('Todos los ejercicios, por músculo', enlaces([(f'ejercicios/ejercicios-de-{slug(o)}/', o) for o in MUSCULOS if o in CON_PAGINA and o != m])),
           [('Ejercicios', 'ejercicios/'), (f'Ejercicios de {ml}', f'ejercicios/ejercicios-de-{slug(m)}/')], [fld])

# ─────────── calculadoras ───────────
fq, fld = faq([
 ('¿Qué es el 1RM?', 'La repetición máxima: el mayor peso que puedes levantar una sola vez con buena técnica. Se usa para medir tu fuerza y para programar los pesos de entrenamiento como porcentajes.'),
 ('¿Qué fórmula se usa?', 'Epley: peso × (1 + repeticiones / 30), y Brzycki: peso × 36 / (37 − repeticiones). Con pocas repeticiones dan casi lo mismo; la app de Nefralis usa Epley para tus niveles.'),
 ('¿Es fiable?', 'Bastante con series de 1 a 10 repeticiones cerca del fallo. Con series muy largas, la estimación se aleja de la realidad.'),
 ('¿Tengo que probar mi 1RM real?', 'No hace falta. Estimarlo con una serie de 3 a 6 repeticiones es más seguro y suficiente para programar.')])
pagina('ejercicios/calculadora-1rm/', 'ejercicios', 'Calculadora de 1RM: repetición máxima y porcentajes | Nefralis',
       'Calcula tu 1RM (repetición máxima) a partir del peso y las repeticiones con las fórmulas de Epley y Brzycki, y la tabla de porcentajes para programar tus series.',
       cab('Calculadora de <em>1RM</em>', 'Escribe tu mejor serie y te sale tu máximo, con los kilos de cada porcentaje.', '<div data-w="rm"></div>',
           pz=pieza('entrenar'), junto=
         sec('Cómo usar tu 1RM', '<div class="s-prosa"><p><b>Fuerza:</b> series de 1 a 5 repeticiones entre el 85 y el 95 % de tu 1RM, con descansos largos.</p><p><b>Músculo:</b> series de 6 a 12 repeticiones entre el 65 y el 85 %, cerca del fallo.</p><p><b>Resistencia:</b> más de 12 repeticiones por debajo del 65 %.</p><p>Vuelve a calcularlo cada pocas semanas: si con el mismo peso haces más repeticiones, tu 1RM ha subido.</p></div>') + enlaces([('ejercicios/', '¿En qué nivel estoy?'), ('ejercicios/press-banca-con-barra/', 'Niveles de press banca'), ('ejercicios/sentadilla-con-barra/', 'Niveles de sentadilla')]))
       + ANUNCIO + fq,
       [('Ejercicios', 'ejercicios/'), ('Calculadora de 1RM', 'ejercicios/calculadora-1rm/')], [fld])
fq, fld = faq([
 ('¿Cuántas calorías necesito al día?', 'Depende de tu sexo, edad, altura, peso y actividad. La calculadora estima tu metabolismo basal con la fórmula de Mifflin-St Jeor y lo multiplica por tu nivel de actividad.'),
 ('¿Cuántas calorías para adelgazar?', 'Un déficit moderado, en torno al 15 % por debajo de tu gasto, permite perder grasa sin perder mucho músculo ni pasar hambre. La calculadora lo aplica al elegir «Perder».'),
 ('¿Cuánta proteína necesito?', 'Si entrenas fuerza, entre 1,6 y 2,2 g por kilo de peso corporal al día. La calculadora usa 1,6 g/kg para mantener, 1,8 para ganar y 2 para perder.'),
 ('¿Y los hidratos y la grasa?', 'La grasa, alrededor del 25 % de las calorías, con un mínimo de 0,6 g por kilo. Los hidratos, el resto.')])
pagina('calorias/calculadora-calorias-diarias/', 'calorias', 'Calculadora de calorías diarias y macros | Nefralis',
       'Calcula cuántas calorías necesitas al día para perder, mantener o ganar peso, y tu reparto de proteína, hidratos y grasa. Fórmula de Mifflin-St Jeor. Sin cuenta.',
       cab('Calorías diarias y <em>macros</em>', 'Cuánto gastas al día y cuánta proteína, hidratos y grasa te tocan.', '<div data-w="necesidades"></div>',
           pz=pieza('bodegon'), junto=
         sec('Cómo se calcula', '<div class="s-prosa"><p><b>Metabolismo basal (Mifflin-St Jeor):</b> 10 × peso (kg) + 6,25 × altura (cm) − 5 × edad, más 5 en hombres o menos 161 en mujeres.</p><p><b>Gasto diario:</b> el basal multiplicado por tu actividad: 1,2 sedentario, 1,375 ligero, 1,55 moderado, 1,725 alto y 1,9 muy alto.</p><p><b>Objetivo:</b> un 15 % menos para perder y un 10 % más para ganar.</p><p>Es un punto de partida. Pésate varios días por semana y, si en 2-3 semanas el peso no se mueve como esperas, sube o baja 100-200 kcal.</p></div>') + enlaces([('calorias/', 'Analizar una comida'), ('calorias/alimentos-con-mas-proteina-por-caloria/', 'Más proteína por caloría')]))
       + ANUNCIO + fq,
       [('Calorías', 'calorias/'), ('Calculadora de calorías diarias', 'calorias/calculadora-calorias-diarias/')], [fld])

# ─────────── APRENDE: principios, guías, glosario y mitos (textos de la propia web) ───────────
AP = cargar('aprende.json')
for x in AP['PRINCIPIOS']: x['s'] = slug(x['t'])
for x in AP['GUIAS']: x['s'] = slug(x['t'])
_TODO_AP = [(f'aprende/{x["s"]}/', x['t']) for x in AP['PRINCIPIOS'] + AP['GUIAS']] + [('aprende/glosario/', 'Glosario'), ('aprende/mitos/', 'Mitos')]
otros_ap = lambda actual: sec('Principios y guías', enlaces(_TODO_AP, f'aprende/{actual}/'))
for i, x in enumerate(AP['PRINCIPIOS']):
    pagina(f'aprende/{x["s"]}/', 'aprende', f'{x["t"]}: qué es y cómo aplicarlo al entrenar | Nefralis', f'{x["t"]}. {x["r"]} {x["ev"]}'[:157].rsplit(' ', 1)[0] + '…',
           cab(e(x['t']), e(x['r']), pz=pieza('aprende'))
           + sec('Qué dice la evidencia', f'<div class="s-prosa"><p>{e(x["ev"])}</p></div>')
           + sec('Cómo aplicarlo', '<ul class="s-lista">' + ''.join(f'<li>{e(a)}</li>' for a in x['ap']) + '</ul>')
           + (sec('En la app de Nefralis', f'<div class="s-prosa"><p>{e(x["app"])}</p></div>') if x.get('app') else '')
           + ANUNCIO + otros_ap(x['s']),
           [('Aprende', 'aprende/'), (x['t'], f'aprende/{x["s"]}/')])
for x in AP['GUIAS']:
    ld = {'@context': 'https://schema.org', '@type': 'HowTo', 'name': x['t'], 'description': x['r'], 'step': [{'@type': 'HowToStep', 'name': a, 'text': b} for a, b in x['pasos']]}
    pasos = ''.join(f'<li><b>{e(a)}</b><p>{e(b)}</p></li>' for a, b in x['pasos'])
    pagina(f'aprende/{x["s"]}/', 'aprende', f'{x["t"]}: guía paso a paso | Nefralis', (f'{x["t"]}. {x["r"]} ' + ' '.join(a + '.' for a, _ in x['pasos']))[:157].rsplit(' ', 1)[0] + '…',
           cab(e(x['t']), e(x['r']), pz=pieza('aprende')) + sec('Paso a paso', f'<ol class="guia-pasos">{pasos}</ol>') + ANUNCIO + otros_ap(x['s']),
           [('Aprende', 'aprende/'), (x['t'], f'aprende/{x["s"]}/')], [ld])
ld = {'@context': 'https://schema.org', '@type': 'DefinedTermSet', 'name': 'Glosario de entrenamiento de fuerza', 'hasDefinedTerm': [{'@type': 'DefinedTerm', 'name': a, 'description': b} for a, b in AP['GLOSARIO']]}
terminos = ''.join(f'<div class="termino" id="{slug(a)}"><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in AP['GLOSARIO'])
pagina('aprende/glosario/', 'aprende', 'Glosario de gimnasio: 1RM, RIR, RPE, volumen y más | Nefralis',
       f'Glosario de entrenamiento de fuerza: {len(AP["GLOSARIO"])} términos explicados en una frase. Qué es el 1RM, el RIR, el RPE, una serie efectiva, la doble progresión, una descarga…',
       cab('Glosario de <em>gimnasio</em>', 'Las palabras que oyes en la sala, explicadas en una frase.', pz=pieza('aprende'))
       + f'<section class="s-sec"><div class="wrap"><dl class="glosario">{terminos}</dl></div></section>' + ANUNCIO + otros_ap('glosario'),
       [('Aprende', 'aprende/'), ('Glosario', 'aprende/glosario/')], [ld])
mitos = ''.join(f'<div><dt>«{e(m)}»</dt><dd><p>{e(ex)}</p><p><b>Pruébalo:</b> {e(ac)}</p></dd></div>' for c, m, ex, ac in AP['MITOS'])
pagina('aprende/mitos/', 'aprende', 'Mitos del gimnasio: lo que dice la evidencia | Nefralis',
       'Mitos frecuentes del gimnasio y lo que dice la evidencia: entrenar al fallo, las agujetas y más. Cada uno, con algo concreto que puedes probar.',
       cab('Mitos del <em>gimnasio</em>', 'Frases que se repiten en la sala y lo que se sabe de verdad.', pz=pieza('aprende'))
       + f'<section class="s-sec"><div class="wrap"><dl class="preguntas s-mitos">{mitos}</dl></div></section>' + ANUNCIO + otros_ap('mitos'),
       [('Aprende', 'aprende/'), ('Mitos', 'aprende/mitos/')])
pagina('aprende/', 'aprende', 'Aprende a entrenar: principios, guías y glosario | Nefralis',
       f'Los {len(AP["PRINCIPIOS"])} principios del entrenamiento de fuerza, {len(AP["GUIAS"])} guías paso a paso para empezar, un glosario y los mitos más repetidos. Claro y sin ruido.',
       cab('Ciencia <em>sin ruido</em>', 'Lo que de verdad mueve el progreso, explicado corto y con algo que puedes aplicar hoy.', pz=pieza('aprende'))
       + sec(f'Los {len(AP["PRINCIPIOS"])} principios', filas([(f'aprende/{x["s"]}/', x['t'], x['r'], '') for x in AP['PRINCIPIOS']]))
       + sec('Guías paso a paso', filas([(f'aprende/{x["s"]}/', x['t'], x['r'], f'{len(x["pasos"])} pasos') for x in AP['GUIAS']]))
       + sec('Para consultar', filas([('aprende/glosario/', 'Glosario', f'{len(AP["GLOSARIO"])} términos: 1RM, RIR, RPE, serie efectiva, descarga…', ''), ('aprende/mitos/', 'Mitos', 'Lo que se repite en la sala y lo que dice la evidencia.', ''),
                                         ('ejercicios/calculadora-1rm/', 'Calculadora de 1RM', 'Tu repetición máxima y la tabla de porcentajes.', '')])) + ANUNCIO,
       [('Aprende', 'aprende/')])

# ─────────── NEFRALIS FOR TRAINERS Y FOR GYMS ───────────
# Lo mismo que #entrenadores y #gimnasios (9zb_ecosistema.js): los mismos textos, a mano en los dos sitios. Lo que aún no
# existe va aparte y lo dice.
TIKTOK = 'https://www.tiktok.com/@nefralis'
def propuesta(n, f, alt, d, ya, prop, w, h, mh, cta, tya, tprop, no, fig=()):
    l = lambda x: '<ul>' + ''.join(f'<li>{e(a)}</li>' for a in x) + '</ul>'
    return (f'<div class="wrap s-cab">{{MIGAS}}</div><section class="prop-cab {"prop-gimnasio" if fig else "prop-entrenador"}"><picture><source media="(max-width:800px)" srcset="{{R}}assets/luz/{f}-m.webp" width="860" height="{mh}"><img src="{{R}}assets/luz/{f}.webp" alt="{e(alt)}" width="{w}" height="{h}" decoding="async" fetchpriority="high"></picture><div class="wrap"><h1>{n}</h1><p>{e(d)}</p>'
            f'<a class="btn btn-pri" href="{TIKTOK}" target="_blank" rel="noopener">{cta}</a></div></section>'
            + (f'<section class="wrap prop-ya"><h2>{tya}</h2>{l(ya)}</section><section class="wrap prop-friso"><div class="cab-dos"><h2>{tprop}</h2><p>{no}</p></div><ul>'
               + ''.join(f'<li><img src="{{R}}assets/luz/p-{g}.webp" alt="" width="480" height="480" loading="lazy"><span>{e(a)}</span></li>' for a, g in zip(prop, fig)) + '</ul></section>\n' if fig else
               f'<section class="wrap prop-tabla"><div><h2>{tya}</h2>{l(ya)}</div><div><h2>{tprop}</h2><p>{no}</p>{l(prop)}</div></section>\n'))
ENT_PASOS_S = [('Activa el plan', 'En la app: menú → Planes → Entrenador. Tu insignia aparece en tu perfil al momento.'),
               ('Tu alumno te encuentra', 'Le das tu código o te busca, y te pide entrenar contigo. Tú decides si lo aceptas.'),
               ('Empezáis', 'Ves sus sesiones, las comentas y le mandas rutinas y su plan. Tu alumno elige qué te enseña y puede dejarlo cuando quiera.')]
h_ent, ld_ent = faq([
    ('¿Cómo activo el modo entrenador en Nefralis?', 'Desde la próxima versión de la app, en el menú → Planes → Entrenador. Durante la prueba no se cobra. Después, tus alumnos te piden entrenar contigo con tu código o desde tu perfil.'),
    ('¿Qué ve el entrenador de su alumno?', 'Lo que el alumno decide compartir: sus entrenamientos, cuándo está entrenando y su progreso por músculo. Su peso corporal no se comparte salvo que lo active. Lo puede cambiar o retirar cuando quiera desde su móvil.'),
    ('¿Cuánto cuesta el plan para entrenadores?', 'Todavía no está a la venta. El precio previsto es de 14,99 € al mes.'),
    ('¿Qué pasa si mi alumno deja de entrenar conmigo?', 'Puede desvincularte cuando quiera. Dejas de ver lo suyo y él conserva todos sus registros.')])
pagina('entrenadores/', 'entrenadores', 'App para entrenadores personales: tus alumnos y sus series | Nefralis',
       'Nefralis for Trainers: tus alumnos, sus rutinas y su progreso, en un mismo sitio. Lo que hace el modo entrenador de la app y lo que viene después.',
       propuesta('Nefralis for Trainers', 'entrenador', 'Escultura de mármol: un maestro talla con maza y cincel a un atleta que sale del bloque de piedra', 'Para entrenadores personales: tus alumnos, sus rutinas y su progreso, en un mismo sitio.',
                 ['Todo tu equipo en una lista: arriba, quien espera algo de ti.', 'Rutinas para uno o para varios a la vez, nutrición, revisiones y cómo va de fuerza cada alumno.', 'Tu insignia de entrenador, en tu perfil y cuando te buscan.'],
                 ['Un panel en el ordenador con todos tus alumnos a la vez.', 'Programas por semanas que envías a varios alumnos de golpe.', 'Tu nombre y tu logo en las rutinas que mandas.'], 1344, 896, 764, 'Cuéntanos qué te falta', 'Lo que hace la app', 'Lo que viene después', 'Todavía no existe. Dinos qué harías primero.')
       + ancha('Empieza con el modo entrenador', '<ol class="talla3">' + ''.join(f'<li><img src="{{R}}assets/luz/talla-{i}.webp" alt="" width="560" height="640" loading="lazy"><h3>{e(a)}</h3><p>{e(b)}</p></li>' for i, (a, b) in enumerate(ENT_PASOS_S, 1)) + '</ol>', 'El plan llega con la próxima versión de la app.') + h_ent,
       [('Entrenadores', 'entrenadores/')], ld=[ld_ent])
def gimnasios_dir():
    """Los gimnasios comprobados (assets/gimnasios.json), como htmlGimnasios en 9zb_ecosistema.js. Sin ninguno, nada."""
    l = json.load(open(os.path.join(web, 'assets', 'gimnasios.json'), encoding='utf-8'))
    fila = lambda g: ('<li>' + (f'<img src="{{R}}{e(g["l"])}" alt="" width="72" height="72" loading="lazy">' if g.get('l') else f'<span aria-hidden="true">{e(g["n"][0])}</span>')
                      + f'<div><h3>{e(g["n"])}</h3><p>{e(" · ".join(x for x in (g.get("c"), g.get("h")) if x))}</p></div>'
                      + (f'<a class="enlace" href="{e(g["w"])}" target="_blank" rel="noopener nofollow">Su web</a>' if g.get('w') else '') + '</li>')
    return f'<section class="wrap gym-dir"><h2>Gimnasios en Nefralis</h2><ul>{"".join(map(fila, l))}</ul></section>' if l else ''
h_gym, ld_gym = faq([
    ('¿El gimnasio verá mis entrenamientos?', 'No. Ve tu nombre y tu foto, como los demás socios, y cuántos días has entrenado este mes solo si quieres salir en la tabla. Tus sesiones, tus pesos y tus mensajes no.'),
    ('¿Cuánto cuesta el plan para gimnasios?', 'Todavía no está a la venta. El precio previsto es de 59 € al mes por sala.'),
    ('¿Cómo sabéis que el gimnasio es mío?', 'Lo comprobamos antes de recomendarlo, en la app y en esta página. Hasta entonces, tus socios ya pueden elegirlo con tu código.')])
pagina('gimnasios/', 'gimnasios', 'App para gimnasios: muro, retos y tus máquinas | Nefralis for Gyms',
       'Registra tu gimnasio en Nefralis: tus socios ven lo que se puede hacer en tu sala y tienen su muro, sus retos y quién va hoy. En pruebas.',
       propuesta('Nefralis for Gyms', 'gimnasio', 'Fachada de un gimnasio griego de mármol, con un aparato entre cada par de columnas', 'Registra tu sala y dale a tus socios su muro, sus retos y tus máquinas, en la misma app con la que entrenan.',
                 ['En Ejercicios, solo lo que se puede hacer en su sala.', 'Quién está dentro, quién va hoy y a qué horas hay sitio.', 'Un muro con avisos, clases y averías, y las rutinas de la sala.', 'Retos entre todos o para cada uno, que se cuentan solos.', 'Una tabla de constancia y los récords de la sala, solo con quien quiera salir.'],
                 ['Tus máquinas en la app, también las que no están en ningún catálogo.', 'Tu ficha donde cada persona elige gimnasio, y un cartel con tu código para imprimir.', 'Un reto al mes con un toque, sin apuntar nada a mano.', 'Tu gimnasio recomendado en la app y en esta página, cuando comprobamos que es tuyo.'], 1920, 564, 826, 'Quiero registrar mi gimnasio', 'Lo que ganan tus socios', 'Lo que ganas tú', 'Está en pruebas y llega con la próxima versión de la app.', ('maquina', 'empezar', 'fuerza', 'salud'))
       + gimnasios_dir() + h_gym, [('Gimnasios', 'gimnasios/')], ld=[ld_gym])

# ─────────── /planes/: lo mismo que #precios (PLANES_NEF en 9zb_ecosistema.js) ───────────
# Solo información: nada está a la venta. Sin schema Product/Offer, que haría creer que se puede comprar.
PLANES_S = [('Nefralis', 'La app de hoy', 'Sesiones, récords, rutinas, calorías, peso, calendario, los 12 escalones y la comunidad de tu gimnasio.', 'Gratis', '', '#app', 'Conocer la app'),
            ('Nefralis Pro', 'En pruebas', ['Entrenar a la vez con tu gymbro', 'Comidas con IA', 'Un plan para tu deporte, con sus medallas', 'Un informe que ajusta tus próximas sesiones', 'Un plan de nutrición que se ajusta solo', 'Importar rutinas y el vídeo de tu progreso', 'Ninguna promoción'], '4,99 €', 'al mes o 39,99 € al año, precio previsto', '', ''),
            ('Nefralis for Trainers', 'En pruebas', 'Todos tus alumnos en una lista, con sus rutinas, su nutrición y sus revisiones, y tu insignia en el perfil. Pro, incluido.', '14,99 €', 'al mes, precio previsto', 'entrenadores/', 'Ver Trainers'),
            ('Nefralis for Gyms', 'En pruebas', 'Tu catálogo, tus rutinas, tu horario y tus noticias, el muro y los retos, y tu gimnasio recomendado en la app y en la web. Pro, incluido.', '59 €', 'al mes por sala, precio previsto', 'gimnasios/', 'Ver Gyms')]
h_pla, ld_pla = faq([
    ('¿Cuánto cuesta Nefralis?', 'La app es gratis, con todo lo que hace hoy: registro de sesiones, récords, rutinas, calorías, peso, calendario, los 12 escalones y la comunidad. Si más adelante hay planes de pago, lo diremos antes.'),
    ('¿Qué incluirá Nefralis Pro?', 'Entrenar a la vez con tu gymbro, las comidas con IA, Nefralis for Athletes con el plan de gimnasio de tu deporte, el plan de nutrición que se ajusta solo, importar rutinas, el vídeo de tu progreso y ninguna promoción. Está en pruebas.'),
    ('¿Ya se puede contratar Nefralis Pro?', 'Todavía no. Ningún plan de pago está a la venta. Lo anunciaremos en esta página antes de que salga.'),
    ('Si termino una suscripción, ¿pierdo mis registros?', 'No. Tu historial es tuyo: si terminas una suscripción, dejas a tu entrenador o cambias de gimnasio, tus registros siguen contigo.'),
    ('¿Cuánto cuesta el plan para entrenadores o para gimnasios?', 'Los precios previstos son 14,99 € al mes para entrenadores y 59 € al mes por sala para gimnasios. Aún no están a la venta.')])
pagina('planes/', 'planes', 'Planes y precios: Nefralis y Nefralis Pro | Nefralis',
       'La app de Nefralis es gratis. Nefralis Pro, en pruebas, tiene un precio previsto de 4,99 € al mes. Y planes para entrenadores y gimnasios.',
       cab('Planes', 'Ningún plan de pago está a la venta todavía. Estos precios son los previstos y pueden cambiar.', pz=pieza('columnas'))
       + '<section class="wrap"><div class="pre-planes">' + ''.join(f'<article><div><h2>{n}</h2><span>{es_}</span></div>{"<ul>" + "".join(f"<li>{x}</li>" for x in d) + "</ul>" if isinstance(d, list) else f"<p>{d}</p>"}<div class="pre-precio"><b>{p}</b>{f"<span>{per}</span>" if per else ""}</div>' + (f'<a class="enlace" href="{{R}}{u}">{t}</a>' if t else '<span></span>') + '</article>' for n, es_, d, p, per, u, t in PLANES_S)
       + '</div></section>' + h_pla, [('Planes', 'planes/')], ld=[ld_pla])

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
    dias_html = ''.join(f'<article class="atl-dia" data-guia="{e(n_d)}"><h3 aria-level="2">{e(n_d)}</h3><ol>' + ''.join(f'<li><a href="{{R}}ejercicios/{x["s"]}/">{e(x["n"])}</a><span>{BLQ[b]}</span><b>{se} × {r1 if r1 == r2 else f"{r1}–{r2}"}{" s" if x["t0"] == "ISOMETRICO" else ""}</b></li>' for b, x, se, r1, r2 in ejs) + '</ol></article>' for n_d, ejs in plan)
    nl = dep['n'].lower().replace('mma', 'MMA')
    fq, fld = faq([
        (f'¿Cuántos días de gimnasio necesito para {nl}?', 'Fuera de temporada y en pretemporada, entre 2 y 4. En temporada basta con 2 sesiones cortas para mantener la fuerza sin llegar cansado a los partidos.'),
        ('¿Qué lesiones previene este plan?', f'Las más típicas de este deporte: {", ".join(l.lower() for l in dep["lesiones"])}. Los ejercicios de prevención las trabajan cada semana.'),
        ('¿Puedo cambiar la temporada, los días o el nivel?', 'Sí. En la web de Nefralis eliges temporada (fuera de temporada, pretemporada o en temporada), de 1 a 4 días y tu nivel, y el plan se ajusta. Lo guardas en tus rutinas o lo pasas a la app.')])
    li = lambda l: '<ul>' + ''.join(f'<li>{e(z)}</li>' for z in l) + '</ul>'
    cuerpo = (f'<section class="s-cab sala sala-dep">{pieza("g-" + dep["f"], 960, 960)}<div class="wrap">{{MIGAS}}<div class="s-tit"><h1>Gimnasio para <em>{e(nl)}</em></h1><p class="s-lead">{e(dep["club"])} Este es el plan de pretemporada, 3 días, nivel intermedio.</p>'
              f'<div class="fila-btns"><a class="btn btn-pri" href="{{R}}#atletas={dep["id"]}">Ajustar mi plan</a><a class="btn btn-sec" href="{{R}}atletas/">Otros deportes</a></div></div></div></section>\n'
              f'<div class="wrap atl-cuerpo"><div class="atl-dias">{dias_html}<p class="nota">Termina cada serie con 2 repeticiones en reserva y haz la potencia al principio, fresco. Indicaciones generales: si tienes una lesión o dolor, consulta antes con un profesional.</p></div>'
              f'<aside class="lado atl-perfil"><h2>Lo que pide tu deporte</h2>{li(dep["pide"])}<h2>Lesiones que prevenimos</h2>{li(dep["lesiones"])}<h2>Cómo encaja en tu semana</h2><p>{e(dep["semana"])}</p></aside></div>\n' + ANUNCIO + fq)
    pagina(f'atletas/{dep["id"]}/', 'atletas', f'Rutina de gimnasio para {nl}: fuerza, potencia y prevención | Nefralis',
           f'Plan de gimnasio para {nl}: lo que pide tu deporte, las lesiones típicas que prevenimos y 3 días de ejercicios con sus series. Ajústalo a tu temporada y nivel.'[:158],
           cuerpo, [('Deportes', 'atletas/'), (dep['n'], f'atletas/{dep["id"]}/')], [fld])
pagina('atletas/', 'atletas', 'Nefralis for Athletes: rutinas de gimnasio para tu deporte | Nefralis',
       f'Planes de gimnasio para {len(ATL["deportes"])} deportes: boxeo, running, fútbol, baloncesto, natación, escalada y más. Fuerza, potencia y prevención de lesiones según tu temporada.',
       # la misma primera pantalla que en la web: la escena del primero y los doce en la cornisa, aquí como enlaces
       '<header class="hall-atl"><div class="atl-esc" aria-hidden="true"><picture><source media="(max-width:800px),(max-width:1100px) and (orientation:portrait)" srcset="{R}assets/sala/' + ATL['deportes'][0]['f'] + '-m.webp"><img class="ve" src="{R}assets/sala/' + ATL['deportes'][0]['f'] + '.webp" alt="" fetchpriority="high" decoding="sync"></picture></div>'
       + '<div class="wrap"><h1>¿Qué deporte haces?</h1><p>Elígelo y te damos la parte de gimnasio que le falta: fuerza, potencia y prevención de lesiones.</p><a class="btn btn-pri" href="#todos">Ver los 12 deportes</a></div>'
       + '<div class="cornisa"><ul class="cor-l">' + ''.join(f'<li><a href="{{R}}atletas/{d["id"]}/"><img src="{{R}}assets/sala/mini-{d["f"]}.webp" alt="" width="240" height="240"><b>{e(d["n"])}</b></a></li>' for d in ATL['deportes']) + '</ul></div></header>'
       + '<section class="wrap baja" id="todos"><h2>Qué te falta en el gimnasio</h2><ul class="s-filas con-fig">' + ''.join(f'<li><a href="{{R}}atletas/{d["id"]}/"><img src="{{R}}assets/sala/mini-{d["f"]}.webp" alt="" width="240" height="240" loading="lazy"><b>{e(d["n"])}</b><span>{e(". ".join(d["pide"]))}.</span></a></li>' for d in ATL['deportes']) + '</ul><p class="nota">Gratis en la web. Formará parte de <a href="{R}planes/">Nefralis Pro</a>.</p></section>',
       [('Deportes', 'atletas/')])

# ─────────── página no encontrada (GitHub Pages sirve /404.html) ───────────
if SOLO: print('hechas', SITEMAP); raise SystemExit
_n = len(SITEMAP)
pagina('404/', 'nada', 'Página no encontrada | Nefralis', 'Esta página no existe. Busca un alimento, un ejercicio o una rutina.',
       cab('Aquí no hay nada', 'La dirección no existe o ha cambiado. Prueba por aquí:', mas='<div class="fila-btns"><a class="btn btn-pri" href="{R}">Inicio</a><a class="btn btn-sec" href="{R}calorias/">Calorías</a><a class="btn btn-sec" href="{R}ejercicios/">Ejercicios</a><a class="btn btn-sec" href="{R}rutinas/">Rutinas</a></div>', pz=pieza('columnas')),
       [('No encontrada', '404/')])
del SITEMAP[_n:]
_d = open(os.path.join(web, '404', 'index.html'), encoding='utf8').read().replace('"../', '"' + RAIZ).replace('url(../', 'url(' + RAIZ).replace(',../', ',' + RAIZ)
_d = _d.replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"')
open(os.path.join(web, '404.html'), 'w', encoding='utf8', newline='\n').write(_d)
shutil.rmtree(os.path.join(web, '404'))

# ─────────── sitemap y robots ───────────
# La fecha de cada página es la del último día que cambió lo que dice, no la de hoy: si todas dicen «hoy», los buscadores dejan de creerlas.
urls = [BASE] + SITEMAP
_f = os.path.join(web, 'herramientas', 'sitemap_fechas.json')
_antes = json.load(open(_f, encoding='utf8')) if os.path.exists(_f) else {}
_s = open(os.path.join(web, 'index.html'), encoding='utf8').read()
HUELLAS[BASE] = hashlib.sha1(_s[_s.index('<main'):_s.index('</main>')].encode('utf8')).hexdigest()[:10]
FECHAS = {u: [HUELLAS[u], _antes[u][1] if _antes.get(u, [''])[0] == HUELLAS[u] else HOY] for u in urls}
json.dump(FECHAS, open(_f, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=0)
open(os.path.join(web, 'sitemap.xml'), 'w', encoding='utf8', newline='\n').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'<url><loc>{u}</loc><lastmod>{FECHAS[u][1]}</lastmod></url>\n' for u in urls) + '</urlset>\n')
open(os.path.join(web, 'robots.txt'), 'w', encoding='utf8', newline='\n').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
print(len(urls), 'direcciones:', len(AL), 'alimentos,', len(RANKINGS), 'clasificaciones,', len(EJ), 'ejercicios con página y', len(EX), 'en las de material,', len(PL) + len(WEB['pl']), 'rutinas')
