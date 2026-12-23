"""Más alimentos y raciones reales para la web: platos, cafés, dulces, comida del mundo y recetas caseras.

Uso:  python -I herramientas/ampliar_platos.py CARPETA_SR CARPETA_FNDDS [ver]
  CARPETA_SR    = FoodData_Central_sr_legacy_food_csv_2018-04 descomprimida
  CARPETA_FNDDS = FoodData_Central_survey_food_csv_2024-10-31 descomprimida
  (las dos en https://fdc.nal.usda.gov/download-datasets, dominio público)
Lee alimentos_platos_*.txt (fila exacta del USDA por alimento) y alimentos_recetas.txt (gramos de cada ingrediente) y escribe
datos/alimentos_platos.json: {"nuevos": [...], "micro": {...}, "cambios": {id: {u, ra, gr, "al+", "al-"}}} (retoques de alimentos_ajustes.txt) y las traducciones de los nombres en
herramientas/i18n/nombres_platos.json. u = gramos de una pieza; ra = gramos de la ración habitual.
"""
import csv, sys, os, json, re, unicodedata, glob, collections
csv.field_size_limit(10**7)
aqui = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(aqui)
ver = 'ver' in sys.argv
NUT = {'1008': 'k', '1003': 'p', '1005': 'h', '1004': 'g', '1079': 'fi', '2000': 'az', '1063': 'az', '1258': 'sat', '1093': 'na', '1253': 'col', '1092': 'pot', '1087': 'ca', '1089': 'fe',
       '1090': 'mg', '1162': 'vc', '1051': 'ag', '1018': 'alc'}
MICRO = ('fi', 'az', 'sat', 'na', 'col', 'pot', 'ca', 'fe', 'mg', 'vc', 'ag', 'alc')


def clave(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', '_', s).strip('_')


def leer(carpeta):
    sub = [os.path.join(carpeta, x) for x in os.listdir(carpeta)]
    d = carpeta if os.path.exists(os.path.join(carpeta, 'food.csv')) else next(x for x in sub if os.path.isdir(x))
    r = lambda f: csv.DictReader(open(os.path.join(d, f), encoding='utf-8', errors='replace'))
    # la base de encuestas numera los nutrientes por su «nutrient_nbr» antiguo: se pasa al identificador nuevo
    por_nbr = {}
    for x in r('nutrient.csv'):
        por_nbr.setdefault(x['nutrient_nbr'].split('.')[0], x['id'])
    A = {x['fdc_id']: {'d': x['description'], 'v': {}, 'u': []} for x in r('food.csv')}
    for x in r('food_nutrient.csv'):
        a = A.get(x['fdc_id'])
        if a is None: continue
        k = NUT.get(x['nutrient_id']) or NUT.get(por_nbr.get(x['nutrient_id'], ''))
        if k and (k not in a['v'] or x['nutrient_id'] == '2000'): a['v'][k] = float(x['amount'] or 0)
    for x in r('food_portion.csv'):
        a = A.get(x['fdc_id'])
        if a is not None and x['gram_weight']:
            t = (x.get('portion_description') or '').strip()
            if not t: t = ((x.get('amount') or '1').rstrip('0').rstrip('.') + ' ' + (x.get('modifier') or '')).strip()
            a['u'].append((t, float(x['gram_weight'])))
    return {f: a for f, a in A.items() if all(k in a['v'] for k in 'kpgh')}




def leido(carpeta):
    # leer los CSV tarda; lo ya leído se guarda junto a la descarga
    c = os.path.join(carpeta, '_leido.json')
    if os.path.exists(c): return json.load(open(c, encoding='utf8'))
    r = leer(carpeta); json.dump(r, open(c, 'w', encoding='utf8')); return r


SR, FN = leido(sys.argv[1]), leido(sys.argv[2])
porD = {}
for f, a in list(SR.items()) + list(FN.items()): porD[a['d'].lower()] = (f, a)   # con el mismo nombre manda la base más nueva

PIEZA = re.compile(r'^1 (medium|regular|piece|slice|sandwich|item|cookie|bar|roll|bun|doughnut|muffin|burger|cone|taco|burrito|egg|large|each|miniature|small|any size|average|unit|crepe|croissant|patty|link|frankfurter|hot dog|fruit|tortilla|enchilada|empanada|pizza|cake|leaf|cap|sweet roll|pastry|thigh|strip|pepper|potato|tamale|half|bao|naan|churro|dumpling|pierogi)', re.I)


def pieza(a):
    l = [(t.strip(), g) for t, g in a['u'] if PIEZA.match(t.strip())]
    # el tamaño típico es el que el USDA apunta cuando la persona no dice cuánto: si coincide con una pieza, es esa
    tipico = next((g for t, g in a['u'] if t.strip() == 'Quantity not specified'), None)
    orden = ['regular', 'medium', 'piece', 'slice']
    l.sort(key=lambda x: (0 if x[1] == tipico else 1, next((i for i, w in enumerate(orden) if x[0].lower().startswith('1 ' + w)), 9)))
    return l[0] if l else None


actuales = json.load(open(os.path.join(web, 'datos', 'alimentos.json'), encoding='utf8')) + json.load(open(os.path.join(web, 'datos', 'alimentos_extra.json'), encoding='utf8'))['nuevos']
nombres = {clave(a['n']) for a in actuales}; usados = {str(a['fdc']) for a in actuales if a['fdc']}
porN = {a['n']: a for a in actuales}
nuevos, micro, trad, fallos = [], {}, {}, 0


def alta(nombre, otros, grupo, v, unidad, tr, fdc=0, usda='', receta=False, a=None):
    global fallos
    i = 'y_' + clave(nombre)
    if clave(nombre) in nombres: print('REPETIDO', nombre); fallos += 1; return
    nombres.add(clave(nombre))
    u, ra = 0.0, 0
    if unidad == 'u' and receta: u = float(sum(float(y.split()[0]) for y in usda.split(': ', 1)[1].split(' + ')))
    elif unidad == 'u':
        p = pieza(a)
        if not p: print('SIN PIEZA', nombre, a['u'][:8]); fallos += 1
        else: u = round(p[1], 1)
    elif unidad.startswith('r'): ra = int(unidad[1:])
    elif unidad: u = float(unidad)
    else:
        q = [g for t, g in a['u'] if t.strip() == 'Quantity not specified']
        ra = round(q[0]) if q else 0
    x = dict(id=i, fdc=int(fdc), n=nombre, al=[y.strip() for y in otros.split(',') if y.strip()], k=round(v['k'], 1), p=round(v['p'], 2), h=round(v['h'], 2), g=round(v['g'], 2), u=u, r=receta, gr=grupo, usda=usda)
    if ra: x['ra'] = ra
    nuevos.append(x); porN[nombre] = x
    micro[i] = {k: round(y, 2) for k, y in v.items() if k in MICRO}
    trad[nombre] = tr
    if ver: print(f'{nombre:34}{v["k"]:5.0f} P{v["p"]:5.1f} H{v["h"]:5.1f} G{v["g"]:5.1f} u{u:g} ra{ra} | {usda[:70]}')


def lineas(f):
    grupo = ''
    for n, l in enumerate(open(f, encoding='utf8'), 1):
        l = l.strip()
        if not l or l.startswith('# '): continue
        if l.startswith('## '): grupo = l[3:]; continue
        yield grupo, [x.strip() for x in l.split(' | ')] if ' |  |' not in l else [x.strip() for x in l.split('|')], n


for f in sorted(glob.glob(os.path.join(aqui, 'alimentos_platos_*.txt'))):
    for grupo, c, n in lineas(f):
        c = [x.strip() for x in '|'.join(c).split('|')]
        if len(c) != 9: print('MAL', os.path.basename(f), n, len(c), c[:3]); fallos += 1; continue
        nombre, otros, usda, unidad, *tr = c
        hit = porD.get(usda.lower())
        if not hit: print('FALTA', nombre, '←', usda); fallos += 1; continue
        alta(nombre, otros, grupo, hit[1]['v'], unidad, tr, hit[0], hit[1]['d'], a=hit[1])

# las patatas fritas de la tabla eran de horno (158 kcal): en la web valen las fritas en aceite, que es lo que se entiende
cambios = {}
_f, _p = porD['fast foods, potato, french fried in vegetable oil']
cambios[porN['patatas fritas']['id']] = dict(fdc=int(_f), usda=_p['d'], mi={k: round(y, 2) for k, y in _p['v'].items() if k in MICRO}, **{k: round(_p['v'][k], 2) for k in 'kphg'})
porN['patatas fritas'].update({k: _p['v'][k] for k in 'kphg'})

# recetas caseras: se suman los ingredientes (ya cocinados) y se reparte entre el peso final. El agua entra como peso sin calorías.
fr = os.path.join(aqui, 'alimentos_recetas.txt')
if os.path.exists(fr):
    _base = json.load(open(os.path.join(web, 'datos', 'alimentos_extra.json'), encoding='utf8'))['micro']
    for grupo, c, n in lineas(fr):
        c = [x.strip() for x in '|'.join(c).split('|')]
        if len(c) != 9: print('MAL receta', n, len(c), c[:3]); fallos += 1; continue
        nombre, otros, ing, unidad, *tr = c
        tot, v, mal, mi = 0.0, collections.Counter(), [], collections.Counter()
        for y in ing.split(' + '):
            g, q = re.match(r'([\d.]+) (.+)', y.strip()).groups(); g = float(g); tot += g
            if q == 'agua': continue
            x = porN.get(q)
            if not x: mal.append(q); continue
            for k in 'kphg': v[k] += x[k] * g / 100
            for k, z in (_base.get(x['id']) or micro.get(x['id']) or {}).items(): mi[k] += z * g / 100
        if mal: print('SIN INGREDIENTE', nombre, mal); fallos += 1; continue
        w = {k: v[k] / tot * 100 for k in 'kphg'}; w.update({k: z / tot * 100 for k, z in mi.items()})
        alta(nombre, otros, grupo, w, unidad or f'r{round(tot)}', tr, usda='receta tipo: ' + ing, receta=True)

# retoques: piezas, raciones, grupos y otros nombres
GRUPOS = set()
for n, l in enumerate(open(os.path.join(aqui, 'alimentos_ajustes.txt'), encoding='utf8'), 1):
    l = l.strip()
    if not l or l[0] == '#': continue
    que, valor, quien = [x.strip() for x in l.split(' | ')]
    # un nombre puede llevar coma dentro («batido de avena, plátano y proteína»)
    trozos, i = [x.strip() for x in quien.split(',')], 0
    while i < len(trozos):
        j = next((j for j in range(len(trozos), i, -1) if ', '.join(trozos[i:j]) in porN), None)
        if not j: print('AJUSTE sin alimento', n, trozos[i]); fallos += 1; i += 1; continue
        x = porN[', '.join(trozos[i:j])]; i = j
        c = cambios.setdefault(x['id'], {})
        if que in ('u', 'ra'): c[que] = float(valor) if que == 'u' else int(valor)
        elif que in ('gr', 'n'): c[que] = valor
        else: c.setdefault(que, []).extend(y.strip() for y in valor.split(','))
# los nuevos llevan ya el retoque puesto
for x in nuevos:
    c = cambios.pop(x['id'], None)
    if not c: continue
    for k in ('u', 'ra', 'gr'):
        if k in c: x[k] = c[k]
    x['al'] = [y for y in x['al'] if y not in c.get('al-', [])] + [y for y in c.get('al+', []) if y not in x['al']]

# un «otro nombre» que es el nombre propio de otro alimento sobra: quien lo escribe quiere ese otro
propio = {clave(n): x['id'] for n, x in porN.items()}
for x in nuevos: x['al'] = [y for y in x['al'] if propio.get(clave(y), x['id']) == x['id'] and clave(y) != clave(x['n'])]
for x in actuales:
    q = [y for y in x.get('al', []) + cambios.get(x['id'], {}).get('al+', []) if propio.get(clave(y), x['id']) != x['id']]
    if q: c = cambios.setdefault(x['id'], {}); c['al-'] = c.get('al-', []) + q; c['al+'] = [y for y in c.get('al+', []) if y not in q]
    if q and not c['al+']: del c['al+']

print(len(nuevos), 'nuevos;', fallos, 'avisos;', len(cambios), 'retocados de los de antes')
if ver == False:
    json.dump({'nuevos': nuevos, 'micro': micro, 'cambios': cambios}, open(os.path.join(web, 'datos', 'alimentos_platos.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(trad, open(os.path.join(aqui, 'i18n', 'nombres_platos.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
