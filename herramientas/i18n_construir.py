"""v9.3 · Monta los diccionarios de idiomas de la web: assets/i18n/<idioma>.json (en, pt, fr, it, de).

Uso:  python herramientas/i18n_construir.py

Claves (textos en español):
  - herramientas/i18n/textos_spa.json, lo que enseña la web (sale de i18n_recoger.py);
  - los textos de datos/*.json (catálogo, alimentos, Aprende, frases, boxeo…) y los módulos que se pintan desde datos.
Traducciones, por orden de preferencia:
  1. herramientas/i18n/traducciones/<idioma>.json, las propias de la web (manda sobre la app si la misma clave está en las dos);
  2. el diccionario de la app (AndroidStudioProjects/Nefralis/app/src/main/assets/i18n/datos_<idioma>.tsv), solo lectura.
Lo que falta queda en herramientas/i18n/pendiente_<idioma>.json para traducirlo.
"""
import os, json, re, glob
d = os.path.dirname(os.path.abspath(__file__))
web = os.path.dirname(d)
APP = r'C:/Users/lanza/AndroidStudioProjects/Nefralis/app/src/main/assets/i18n/datos_{}.tsv'
IDIOMAS = ['en', 'pt', 'fr', 'it', 'de']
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
# alimentos: nombre y grupo, tal cual y con mayúscula (la web los enseña de las dos formas)
al = json.load(open(os.path.join(web, 'datos', 'alimentos.json'), encoding='utf8'))
ax = json.load(open(os.path.join(web, 'datos', 'alimentos_extra.json'), encoding='utf8'))
USDA = {}
for a in al + ax.get('nuevos', []):
    for n in (a['n'], a['n'][:1].upper() + a['n'][1:]): pon(n)
    pon(a.get('gr'))
    if a.get('usda'): USDA[a['n']] = a['usda']
# los módulos nuevos que se pintan desde datos propios (Athletes, v9.3)
for f in glob.glob(os.path.join(web, 'datos', 'i18n_extra_*.json')):
    for k in json.load(open(f, encoding='utf8')): pon(k)

# nombres que aparecen dentro de frases: ejercicios, músculos, material, alimentos y deportes
cat = json.load(open(os.path.join(web, 'datos', 'catalogo.json'), encoding='utf8'))
ENTIDADES = set()
for e in cat['e']:
    ENTIDADES.update(x for x in (e.get('n'), e.get('m')) if x)
for a in al + ax.get('nuevos', []): ENTIDADES.update((a['n'], a['n'][:1].upper() + a['n'][1:]))
ENTIDADES.update(['Barra', 'Mancuernas', 'Máquina', 'Polea', 'Kettlebell', 'Peso corporal', 'Multipower', 'Banda elástica', 'Disco', 'Otro'])
for dd in json.load(open(os.path.join(web, 'datos', 'atletas.json'), encoding='utf8'))['deportes']: ENTIDADES.add(dd['n'])

def tsv(lang):
    t = {}
    p = APP.format(lang)
    if not os.path.exists(p): return t
    for line in open(p, encoding='utf8'):
        c = line.rstrip('\n').split('\t')
        if len(c) >= 3 and c[0] == 'E': t[norm(c[1])] = c[2]
    return t

os.makedirs(os.path.join(web, 'assets', 'i18n'), exist_ok=True)
os.makedirs(os.path.join(d, 'i18n', 'traducciones'), exist_ok=True)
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
        if v != k: out[k] = v
    # nombres (ejercicios, alimentos, músculos, material…) ya traducidos: las frases que los llevan dentro se vuelven plantillas
    ENT = sorted({k for k in ENTIDADES if k in out}, key=len, reverse=True)
    def traducible(t):
        t = t.strip(' ·:,.()')
        return (not t) or (not LETRA.search(t)) or t in out or all((p.strip() in out or not LETRA.search(p)) for p in t.split(' · '))
    plant = {}
    for k in list(falta):
        if len(k) <= 2 or k in ('NEFRALIS', 'Nefralis'): falta.pop(k); continue
        if '<A' in k:   # párrafo con etiquetas: si cada trozo se traduce solo, no hace falta la frase entera
            trozos = re.split(r'</?[A-Z]/?>', k)
            if all(traducible(t) for t in trozos): falta.pop(k); continue
        if traducible(k): falta.pop(k); continue
        for e in ENT:
            if len(e) >= 4 and (k.endswith(e) or k.startswith(e)) and k != e:
                t = k.replace(e, '{x}', 1)
                plant.setdefault(t, []).append(k)
                break
    for t, ks in plant.items():
        if len(ks) >= 2:
            for k in ks: falta.pop(k, None)
            if t in propia: out[t] = propia[t]
            else: falta[t] = ''
    # las traducciones propias que no salieron en el recorrido también van (textos de estados raros)
    for k, v in propia.items():
        if k not in out and v != k: out[k] = v
    json.dump(out, open(os.path.join(web, 'assets', 'i18n', lang + '.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(falta, open(os.path.join(d, 'i18n', 'pendiente_' + lang + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    tam = os.path.getsize(os.path.join(web, 'assets', 'i18n', lang + '.json')) // 1024
    print(f'{lang}: {len(out)} traducidos, {len(falta)} pendientes ({sum(len(k) for k in falta)} caracteres), {tam} KB')
