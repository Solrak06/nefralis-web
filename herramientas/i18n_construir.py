"""v9.3 · Monta los diccionarios de idiomas de la web: assets/i18n/<idioma>.json (en, pt, fr, it, de).

Uso:  python herramientas/i18n_construir.py

Claves (textos en español):
  - herramientas/i18n/textos_spa.json, lo que enseña la web (sale de i18n_recoger.py);
  - los textos de datos/*.json (catálogo, alimentos, Aprende, frases, boxeo…) y los módulos que se pintan desde datos.
Traducciones, por orden de preferencia:
  1. herramientas/i18n/traducciones/<idioma>.json, las propias de la web (manda sobre la app si la misma clave está en las dos);
  2. el diccionario de la app (AndroidStudioProjects/Nefralis/herramientas/i18n/tablas/datos_<idioma>.tsv), solo lectura.
Lo que falta queda en herramientas/i18n/pendiente_<idioma>.json para traducirlo.
"""
import os, json, re, glob, sys
d = os.path.dirname(os.path.abspath(__file__))
web = os.path.dirname(d)
APP = r'C:/Users/lanza/AndroidStudioProjects/Nefralis/herramientas/i18n/tablas/datos_{}.tsv'
IDIOMAS = [x for x in sys.argv[1:] if len(x) == 2] or ['en', 'pt', 'fr', 'it', 'de']   # con argumentos, solo esos (se pueden lanzar a la vez)
NUM = re.compile(r'\d+(?:[.,]\d+)*')
LETRA = re.compile(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]')
norm = lambda s: re.sub(r'\s+', ' ', s).strip()

claves = {}
def pon(s, peso=1):
    if not isinstance(s, str): return
    s = norm(s)
    if not s or not LETRA.search(s) or len(s) > 3000 or s.startswith(('http', 'assets/', '#')): return
    claves[s] = claves.get(s, 0) + peso
for k, n in json.load(open(os.path.join(d, 'i18n', 'textos_spa.json'), encoding='utf8')): pon(k, n)
_tp = os.path.join(d, 'i18n', 'textos_paginas.json')   # las páginas sueltas (i18n_recoger_paginas.py)
if os.path.exists(_tp):
    for k, n in json.load(open(_tp, encoding='utf8')): pon(k, n)

# datos: todos los textos de los campos que se enseñan (no ids, ni rutas, ni claves internas en mayúsculas)
NO = {'id', 'fdc', 'usda', 'f', 'b', 'eq', 't', 'u', 'w', 'img', 'slug', 'icono', 'svg', 'url', 'ref', 'tipo'}
def recorre(x, campo=''):
    if isinstance(x, dict):
        for k, v in x.items(): recorre(v, k)
    elif isinstance(x, list):
        for v in x: recorre(v, campo)
    elif isinstance(x, str) and campo not in NO and not re.fullmatch(r'[A-Z0-9_]+', x):
        pon(x)
for f in ('catalogo', 'aprende', 'extra', 'frases', 'atletas'):
    recorre(json.load(open(os.path.join(web, 'datos', f + '.json'), encoding='utf8')))
# las citas de los mentores salen al azar (y su campo se llama «f», que en el catálogo es la familia): todas, sueltas y con su autor
_fr = json.load(open(os.path.join(web, 'datos', 'frases.json'), encoding='utf8'))
for _c in _fr['f']: pon(_c[0]); pon(_c[2] if len(_c) > 2 else None)
# alimentos: nombre y grupo, tal cual y con mayúscula (la web los enseña de las dos formas)
al = json.load(open(os.path.join(web, 'datos', 'alimentos.json'), encoding='utf8'))
ax = json.load(open(os.path.join(web, 'datos', 'alimentos_extra.json'), encoding='utf8'))
ax['nuevos'] = ax.get('nuevos', []) + json.load(open(os.path.join(web, 'datos', 'alimentos_platos.json'), encoding='utf8'))['nuevos'] + json.load(open(os.path.join(web, 'datos', 'alimentos_espana.json'), encoding='utf8'))['nuevos']
USDA = {}
for a in al + ax.get('nuevos', []):
    for n in (a['n'], a['n'][:1].upper() + a['n'][1:]): pon(n)
    pon(a.get('gr'))
    if a.get('usda'): USDA[a['n']] = a['usda']
# los módulos nuevos que se pintan desde datos propios (Athletes, v9.3)
for f in glob.glob(os.path.join(web, 'datos', 'i18n_extra_*.json')):
    for k in json.load(open(f, encoding='utf8')): pon(k)

EXTRA_CLAVES = []
# nombres que aparecen dentro de frases: ejercicios, músculos, material, alimentos y deportes
cat = json.load(open(os.path.join(web, 'datos', 'catalogo.json'), encoding='utf8'))
ENTIDADES = set()
for e in cat['e']:
    ENTIDADES.update(x for x in (e.get('n'), e.get('m')) if x)
for a in al + ax.get('nuevos', []): ENTIDADES.update((a['n'], a['n'][:1].upper() + a['n'][1:]))
for a in al + ax.get('nuevos', []):
    if a.get('gr'): ENTIDADES.update((a['gr'], a['gr'][:1].upper() + a['gr'][1:], a['gr'].lower()))   # grupos («Dentro de huevos…»)
# lo que solo tiene la web (volcar_web.mjs): ejercicios con su indicación, plantillas y sus días
wb = json.load(open(os.path.join(web, 'datos', 'web.json'), encoding='utf8'))
for e in wb['ej']: pon(e['n']); pon(e['d']); ENTIDADES.add(e['n'])
for p in wb['pl']:
    pon(p['n']); pon(p['d'])
    for x in p['r']: pon(x['n'])
for c in wb['cats']: pon(c)
# la técnica de cada ejercicio (datos/tecnica.txt): cada frase acaba en punto, como la escribe fichaTecnica en 6_ejercicios.js
TECNICA, _antes = set(), set(claves)   # solo salen al abrir un ejercicio: van en <idioma>-tecnica.json, que se baja entonces
for _l in open(os.path.join(web, 'datos', 'tecnica.txt'), encoding='utf8'):
    if '|' in _l and not _l.startswith('#'):
        for _f in re.split(r'[|;]', _l.split('|', 1)[1]):
            _f = _f.strip()
            if _f:
                _f = norm(_f if _f[-1] in '.!?' else _f + '.'); pon(_f)
                TECNICA |= {_f, NUM.sub('{n}', _f)}
ENTIDADES.update(['Goma elástica', 'TRX o anillas', 'Fitball', 'Barra', 'Mancuernas', 'Máquina', 'Polea', 'Kettlebell', 'Peso corporal', 'Multipower', 'Banda elástica', 'Disco', 'Otro'])
for dd in json.load(open(os.path.join(web, 'datos', 'atletas.json'), encoding='utf8'))['deportes']: ENTIDADES.add(dd['n'])
# frases de las fichas de alimentos que combinan partes (generar_paginas.py): todas las combinaciones, aunque la muestra no las vea
for _d in ('muy bajo en calorías', 'bajo en calorías', 'de densidad calórica media', 'muy denso en calorías'):
    for _m in ('la proteína', 'los hidratos', 'la grasa'):
        EXTRA_CLAVES.append(f'Ningún alimento engorda por sí solo: depende de las calorías totales del día. {{x}} es {_d} ({{n}} kcal por {{n}} g) y el {{n}} % de sus calorías viene de {_m}.')
        for _p in ('es una fuente de proteína muy densa', 'es una buena fuente de proteína', 'aporta poca proteína para sus calorías'):
            EXTRA_CLAVES.append(f'<A>{{x}}</A> es {_d} y {_p}: <B>{{n}} g de proteína por cada {{n}} kcal</B>. La mayor parte de su energía viene de {_m} ({{n}} %).')
ENTIDADES.update(m['n'] for m in _fr['m'])   # mentores: «Mentor: Nietzsche. …» también cuando el nombre no cambia
ENTIDADES.update('Iniciado Aprendiz Discípulo Hoplita Legionario Centurión Gladiador Espartano Pretoriano Héroe Semidiós Titán'.split())

ENTIDADES -= {'pasas', 'Pasas'}   # «si pasas el día sentado» no habla de uvas
for _k in EXTRA_CLAVES: claves.setdefault(_k, 1)

def tsv(lang):
    t = {}
    p = APP.format(lang)
    if not os.path.exists(p): sys.exit('Falta el diccionario de la app: ' + p + '. Sin él se perderían traducciones; no se ha escrito nada.')
    for line in open(p, encoding='utf8'):
        c = line.rstrip('\n').split('\t')
        if len(c) >= 3 and c[0] == 'E': t[norm(c[1])] = c[2]
    return t

# las fechas no se traducen aquí: las rehace assets/i18n.js en cada idioma
RL = '(?:domingo|lunes|martes|miércoles|jueves|viernes|sábado)'; RD = RL[:-1] + '|dom|lun|mar|mié|jue|vie|sáb)'
RM = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)'
def sin_fecha(t):
    t = t.strip()
    if re.fullmatch(rf'(?:{RL}|{RD}(?= ))(?: \{{n\}})?|{RM}(?: (?:de )?\{{n\}})?', t, re.I): return ''
    t = re.sub(rf'^{RL}, (?=\S)', '', t, flags=re.I) if not re.match(rf'^{RL}, \{{n\}} (?:de )?{RM}', t, re.I) else t
    return re.sub(rf',? ?(?:(?:{RD},? )?\{{n\}} (?:de )?{RM}\.?(?:,? (?:de )?\{{n\}})?|(?<=, ){RL})$', '', t, flags=re.I)

os.makedirs(os.path.join(web, 'assets', 'i18n'), exist_ok=True)
# el diccionario de la app está en portugués europeo y la web habla en el de Brasil: palabras sueltas y su artículo
MASC = {'a': 'o', 'à': 'ao', 'da': 'do', 'na': 'no', 'pela': 'pelo', 'desta': 'deste', 'nesta': 'neste', 'uma': 'um', 'numa': 'num', 'sua': 'seu', 'própria': 'próprio', 'as': 'os', 'das': 'dos', 'nas': 'nos', 'às': 'aos'}
FEM = {v: k for k, v in MASC.items()}
def cambia(v, de, a, gen):
    def r(m):
        art, sp = m.group(1), m.group(2)
        if art:
            n = gen.get(art.lower(), art.lower()); art = n[:1].upper() + n[1:] if art[0].isupper() else n
        w = a[:1].upper() + a[1:] if m.group(3)[0].isupper() else a
        return (art or '') + (sp or '') + w
    arts = '|'.join(sorted(gen, key=len, reverse=True))
    return re.sub(r'\b(?:(' + (arts or '(?!)') + r')( ))?(' + de + r')\b', r, v, flags=re.I)
def americano(v):   # y el inglés, el de Estados Unidos (como las fechas)
    for de, a in (('favourites', 'favorites'), ('favourite', 'favorite'), ('favourable', 'favorable'), ('colours', 'colors'), ('colour', 'color'), ('analyse', 'analyze'), ('analysed', 'analyzed'), ('analysing', 'analyzing'), ('programmes', 'programs'), ('programme', 'program'), ('centre', 'center'), ('practising', 'practicing'), ('prioritise', 'prioritize'), ('prioritises', 'prioritizes'), ('specialisation', 'specialization')): v = cambia(v, de, a, {})
    return v
def brasil(v, k=''):
    # nombres de ejercicios que la app tiene en portugués europeo
    if re.search('agarre|empuñadura', k, re.I): v = cambia(v, 'pega', 'pegada', {})
    if re.search('dominada', k, re.I):
        v = re.sub(r'\b(das |as |a )?eleva(?:ções|ção)( negativas| assistidas| supinadas| em supinação| explosiva)?\b', lambda m: {'das ': 'da ', 'as ': 'a ', 'a ': 'a '}.get((m.group(1) or '').lower(), '') + ('Barra fixa' if m.group(0)[0].isupper() else 'barra fixa') + {' negativas': ' negativa', ' assistidas': ' assistida', ' supinadas': ' supinada', ' em supinação': ' supinada', ' explosiva': ' explosiva'}.get(m.group(2) or '', ''), v, flags=re.I)
    v = re.sub(r'Elevações de gémeos', 'Elevação de panturrilha', v)
    v = re.sub(r'^Gémeos(?= )', 'Panturrilha', v)
    for de, a, g in (('peso morto', 'levantamento terra', {}), ('gémeos', 'panturrilhas', FEM), ('gémeo', 'panturrilha', FEM), ('em défice', 'com déficit', {}), ('défice', 'déficit', {}), ('intermédio', 'intermediário', {}), ('intermédia', 'intermediária', {}), ('até aos', 'até os', {}), ('até ao', 'até o', {}), ('até às', 'até as', {}), ('até à', 'até a', {})): v = cambia(v, de, a, g)
    for de, a, g in (('app', 'app', MASC), ('ecrã', 'tela', FEM), ('anca', 'quadril', MASC), ('ancas', 'quadris', MASC), ('ginásio', 'academia', FEM), ('ginásios', 'academias', FEM)): v = cambia(v, de, a, g)
    for de, a in (('telemóvel', 'celular'), ('ficheiro', 'arquivo'), ('utilizador', 'usuário'), ('controlo', 'controle'), ('registo', 'registro'), ('registos', 'registros'), ('definições', 'configurações'), ('planeamento', 'planejamento'), ('equipa', 'equipe'), ('descarregar', 'baixar')): v = cambia(v, de, a, {})
    return v.replace('quadril elevada', 'quadril elevado').replace('como se te fosses sentar', 'como se fosse sentar')
os.makedirs(os.path.join(d, 'i18n', 'traducciones'), exist_ok=True)
_claves_ui = {k for k in _antes if len(k) < 40} | {e['d'] for e in wb['ej']}   # indicaciones cortas de las tarjetas: se quedan en el principal
# poda: textos de versiones anteriores que ya no están en ningún sitio (ni recogidos ni en el código) no se mandan
_vivos = ' '
for _f in glob.glob(os.path.join(web, 'fuente', '**', '*.*'), recursive=True) + glob.glob(os.path.join(web, 'datos', '*.*')) + glob.glob(os.path.join(web, 'assets', 'datos', '*.json')) + [os.path.join(web, *p.split('/')) for p in ('herramientas/generar_paginas.py', 'assets/sitio.js', 'assets/app.js', '404.html')]:
    if re.search(r'(super2?|cadenas)\.json$', _f): continue   # 8 MB de nombres de producto, que no se traducen
    try: _vivos += open(_f, encoding='utf8').read() + '\n'
    except (UnicodeDecodeError, OSError): pass
_vivos = (norm(re.sub(r'</?[a-z][^<>\n]{0,300}>|\\n', '', _vivos)) + ' ' + norm(_vivos)).lower()   # sin etiquetas (frases partidas) y con ellas (textos en atributos)
_mano = {norm(k) for f in glob.glob(os.path.join(d, 'i18n', 'traducciones', 'partes', '*_[12][0-9].json')) for k in json.load(open(f, encoding='utf8'))}   # escritos a mano para lo que se arma por trozos
def muerta(k):
    if k in claves or k in _mano: return False
    ps = [t.strip(' .,;%¿?¡!()') for t in re.split(r'\{[nxy]\}|<[^>]*>|[«»“”·:|]|\d+', k)]
    ps = [norm(t).lower() for t in ps if len(t) >= 6]
    return bool(ps) and not any(p in _vivos for p in ps)
for lang in IDIOMAS:
    app = tsv(lang)
    pt = os.path.join(d, 'i18n', 'traducciones', lang + '.json')
    propia = json.load(open(pt, encoding='utf8')) if os.path.exists(pt) else {}
    propia = {norm(k): v for k, v in propia.items()}
    out, falta = {}, {}
    for k in claves:
        v = propia.get(k)
        if v is None: v = app.get(k)
        if v is None and '{n}' in k:   # la app los guarda con el número puesto: se busca su plantilla
            pass
        if v is None and k[:1].isupper() and k[:1].lower() + k[1:] in claves:   # «Pechuga de pollo» sale de «pechuga de pollo»
            b = propia.get(k[:1].lower() + k[1:]) or app.get(k[:1].lower() + k[1:])
            if b: v = b[:1].upper() + b[1:]
            else: continue
        if v is None:
            falta[k] = USDA.get(k, '') if lang == 'en' else ''
            continue
        if v != k or '{x}' in k or '{y}' in k: out[k] = v
        elif k in ENTIDADES: out[k] = v   # nombres que no cambian (kettlebell, brownie): se guardan para las plantillas
    # nombres (ejercicios, alimentos, músculos, material…) ya traducidos: las frases que los llevan dentro se vuelven plantillas
    ENT = {k for k in ENTIDADES if k in out}
    ENT |= {k[:1].lower() + k[1:] for k in ENT}   # en las páginas los nombres van en minúscula («el peso de press banca»)
    ENT = sorted((k for k in ENT if len(k) >= 4), key=len, reverse=True)
    L = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ'
    RE_ENT = re.compile('(?<![' + L + '])(?:' + '|'.join(map(re.escape, ENT)) + ')(?![' + L + '])')
    sabe = lambda t: t in out or t in propia or t == '{x}' or not LETRA.search(re.sub(r'\{[nx]\}|\b(?:kg|kcal|g|min|h|t)\b', '', t))
    def traducible(t):
        """¿lo resuelve ya assets/i18n.js por trozos (fechas, citas, «a · b», nombres entre comillas)?"""
        t = sin_fecha(t)
        if any(sabe(t.strip(c)) for c in (' ', ' ·', ' ·“”', ' ·:,()')): return True
        t = t.strip(' ·:,.()“”')
        return sabe(t) or re.sub('«[^»]+»', '«{x}»', t) in propia or ' · ' in t and all(traducible(p) for p in t.split(' · '))
    plant = {}
    for k in list(falta):
        if len(k) <= 2 and k not in ENTIDADES or k in ('NEFRALIS', 'Nefralis') or re.fullmatch(r'[a-z0-9_]+|[a-z]+[0-9]', k) and ' ' not in k and '_' in k or re.fullmatch(r'(pot|inf|sup|uni|prev|core)\d', k): falta.pop(k); continue
        if '<A' in k:   # párrafo con etiquetas: si cada trozo se traduce solo, no hace falta la frase entera
            trozos = re.split(r'</?[A-Z]/?>', k)
            if all(traducible(t) for t in trozos): falta.pop(k); continue
        if traducible(k): falta.pop(k); continue
        if '{x}' in k: continue
        t = RE_ENT.sub('{x}', k)
        if t != k and all(traducible(z) for z in re.split(r'</?[A-Z]/?>', t)): falta.pop(k); continue
        if t != k and t.strip() != '{x}' and LETRA.search(t.replace('{x}', '')):
            plant.setdefault(t, []).append(k)
    for t, ks in plant.items():   # basta con una: solo se recoge una muestra de las fichas y la plantilla vale para las demás
        for k in ks: falta.pop(k, None)
        t1 = re.sub(r'\{x\}(?:, \{x\})+', '{x}', t)   # el traductor entiende listas dentro de una sola {x}
        if t in propia: out[t] = propia[t]
        elif t1 in propia: out[t1] = propia[t1]
        elif re.fullmatch(r'\{x\}(?: · \{x\})*', t): pass   # «{x} · {x}»: ya se traduce por trozos
        else: falta[t] = ''
    # las traducciones propias que no salieron en el recorrido también van (textos de estados raros)
    for k, v in propia.items():
        if k not in out and (v != k or '{x}' in k or '{y}' in k) and not muerta(k): out[k] = v
    if lang == 'pt': out = {k: brasil(v, k) for k, v in out.items()}
    if lang == 'en': out = {k: americano(v) for k, v in out.items()}
    tec = {k: out.pop(k) for k in list(out) if k in TECNICA and k not in _claves_ui}
    json.dump(tec, open(os.path.join(web, 'assets', 'i18n', lang + '-tecnica.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(out, open(os.path.join(web, 'assets', 'i18n', lang + '.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(falta, open(os.path.join(d, 'i18n', 'pendiente_' + lang + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    tam = os.path.getsize(os.path.join(web, 'assets', 'i18n', lang + '.json')) // 1024
    print(f'{lang}: {len(out)} + {len(tec)} de técnica traducidos, {len(falta)} pendientes ({sum(len(k) for k in falta)} caracteres), {tam} KB')
